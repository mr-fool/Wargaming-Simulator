/**
 * Electron main process — turns Wargaming Simulator into a desktop app.
 *
 * Run with:  npm run desktop
 */
const { app, BrowserWindow, shell, dialog, ipcMain } = require('electron');
const { spawn, execSync } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');
const {
  validateModelPath,
  isOurProcess,
  isAllowedNavigationUrl,
  isExternalLink,
} = require('./validate.cjs');

const ROOT = path.join(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'mini-services', 'minisim-api');
const NEXT_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:3031/health';
const ALLOWED_APP_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000'];

const LLAMA_PORT = 8080;
const LLAMA_URL = `http://localhost:${LLAMA_PORT}`;
const SETTINGS_FILE = path.join(app.getPath('userData'), 'wargaming-ai-settings.json');

let backendProc = null;
let nextProc = null;
let llamaProc = null;
let llamaStarting = false;
let mainWindow = null;
let shuttingDown = false;

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

// Single-instance lock — prevents overlapping `npm run desktop` runs
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

function log(line) {
  console.log(`[wargaming-sim] ${line}`);
}

function stripNonAscii(buf) {
  return buf.toString('utf8').replace(/[^\x20-\x7E\n\r\t]/g, '').replace(/\r\n/g, '\n');
}

function getLlamaBinary() {
  if (!isWin) return 'llama-server';
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const wingetLink = path.join(
      localAppData,
      'Microsoft',
      'WinGet',
      'Links',
      'llama-server.exe'
    );
    if (fs.existsSync(wingetLink)) return wingetLink;
  }
  return 'llama-server.exe';
}

// ---------- Port cleanup ----------
//
// Never kill blindly: a port may be held by something the user cares about.
// List the listeners, inspect each command line, and only terminate the ones
// that belong to this checkout.

function listListeners(port) {
  const found = [];
  try {
    if (isWin) {
      const ps =
        `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | ` +
        'Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { ' +
        `$p = Get-CimInstance Win32_Process -Filter "ProcessId=$_" -ErrorAction SilentlyContinue; ` +
        'if ($p) { "$($p.ProcessId)`t$($p.CommandLine)" } }';
      const out = execSync(`powershell -NoProfile -Command "${ps}"`, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      for (const line of out.split(/\r?\n/)) {
        const [pid, ...rest] = line.split('\t');
        const n = Number(pid);
        if (Number.isInteger(n) && n > 0) found.push({ pid: n, cmdline: rest.join('\t') });
      }
    } else {
      const out = execSync(`lsof -ti tcp:${port} -sTCP:LISTEN`, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      for (const pid of out.split('\n').filter(Boolean)) {
        const n = Number(pid);
        if (!Number.isInteger(n) || n <= 0) continue;
        let cmdline = '';
        try {
          cmdline = fs.readFileSync(`/proc/${n}/cmdline`, 'utf8').split('\0').join(' ');
        } catch {
          try {
            cmdline = execSync(`ps -o command= -p ${n}`, {
              encoding: 'utf8',
              stdio: ['ignore', 'pipe', 'ignore'],
            }).trim();
          } catch {
            cmdline = '';
          }
        }
        found.push({ pid: n, cmdline });
      }
    }
  } catch {
    // nothing listening
  }
  return found;
}

function freePort(port) {
  const listeners = listListeners(port);
  if (listeners.length === 0) return { freed: [], skipped: [] };

  const freed = [];
  const skipped = [];
  for (const listener of listeners) {
    if (!isOurProcess(listener.cmdline, ROOT)) {
      skipped.push(listener);
      log(
        `port ${port} is held by PID ${listener.pid}, which is not part of this app ` +
          `(${listener.cmdline || 'command line unavailable'}) — leaving it alone`,
      );
      continue;
    }
    try {
      if (isWin) {
        execSync(`taskkill /PID ${listener.pid} /T /F`, { stdio: 'ignore' });
      } else {
        process.kill(listener.pid, 'SIGTERM');
      }
      freed.push(listener.pid);
    } catch (e) {
      log(`could not stop our stale process ${listener.pid} on port ${port}: ${e.message}`);
    }
  }
  return { freed, skipped };
}

// ---------- Settings persistence ----------

function readSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    }
  } catch (e) {
    log(`failed to read settings: ${e.message}`);
  }
  return {};
}

function writeSettings(settings) {
  try {
    fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  } catch (e) {
    log(`failed to write settings: ${e.message}`);
  }
}

// ---------- llama-server lifecycle ----------

function isLlamaRunning() {
  return llamaProc !== null && llamaProc.exitCode === null;
}

function checkLlamaHealth() {
  return new Promise((resolve) => {
    const req = http.get(`${LLAMA_URL}/health`, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(2000, () => { req.destroy(); resolve(false); });
  });
}

async function waitForLlamaHealth(timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await checkLlamaHealth()) return true;
    if (llamaProc === null) return false;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function startLlamaServer() {
  if (isLlamaRunning()) {
    return { ok: true, message: 'llama-server is already running' };
  }
  if (llamaStarting) {
    return { ok: false, message: 'llama-server is already starting' };
  }

  if (await checkLlamaHealth()) {
    return { ok: true, message: 'llama-server is already running externally' };
  }

  const settings = readSettings();
  const modelPath = settings.llamaModelPath;

  if (!modelPath) {
    return { ok: false, message: 'No GGUF model file selected' };
  }
  // Re-check on every start: the settings file can be edited by hand, and the
  // file may have moved since it was chosen.
  const validated = validateModelPath(modelPath);
  if (!validated.ok) {
    return { ok: false, message: `Model file rejected: ${validated.message}` };
  }

  llamaStarting = true;
  const llamaBinary = getLlamaBinary();
  log(`starting llama-server (${llamaBinary}) with model: ${modelPath}`);

  try {
    llamaProc = spawn(llamaBinary, [
      '-m', modelPath,
      '--port', String(LLAMA_PORT),
      '--host', '127.0.0.1',
    ], {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
      windowsHide: true,
    });
  } catch (e) {
    llamaStarting = false;
    llamaProc = null;
    return { ok: false, message: `Failed to spawn llama-server: ${e.message}` };
  }

  llamaProc.stdout.on('data', (d) => process.stdout.write(`[llama] ${stripNonAscii(d)}`));
  llamaProc.stderr.on('data', (d) => process.stderr.write(`[llama] ${stripNonAscii(d)}`));

  llamaProc.on('error', (err) => {
    log(`llama-server spawn error: ${err.message}`);
    llamaProc = null;
    llamaStarting = false;
  });

  llamaProc.on('exit', (code) => {
    log(`llama-server exited with code ${code}`);
    llamaProc = null;
    llamaStarting = false;
  });

  const healthy = await waitForLlamaHealth(120000);
  llamaStarting = false;

  if (!healthy) {
    return {
      ok: false,
      message: 'llama-server did not become healthy within 120s. Check terminal output for errors.',
    };
  }
  return { ok: true, message: 'llama-server started' };
}

function stopLlamaServer() {
  if (!isLlamaRunning()) {
    return { ok: true, message: 'llama-server is not running' };
  }
  try {
    if (isWin) {
      spawn('taskkill', ['/PID', String(llamaProc.pid), '/T', '/F'], {
        windowsHide: true,
        shell: false,
      });
    } else {
      llamaProc.kill('SIGTERM');
      setTimeout(() => {
        if (llamaProc && llamaProc.exitCode === null) {
          try { llamaProc.kill('SIGKILL'); } catch {}
        }
      }, 2000);
    }
    return { ok: true, message: 'llama-server stopped' };
  } catch (e) {
    return { ok: false, message: e.message };
  }
}

// ---------- Backend / Next.js lifecycle ----------

function startBackend() {
  log('starting backend on port 3031 ...');
  backendProc = spawn(npxCmd, ['tsx', 'index.ts'], {
    cwd: BACKEND_DIR,
    shell: true,
    env: {
      ...process.env,
      PYTHON_BIN: process.env.PYTHON_BIN || (isWin ? 'python' : 'python3'),
      FORCE_COLOR: '0',
      NO_COLOR: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  backendProc.stdout.on('data', (d) => process.stdout.write(`[api] ${stripNonAscii(d)}`));
  backendProc.stderr.on('data', (d) => process.stderr.write(`[api] ${stripNonAscii(d)}`));
  backendProc.on('exit', (code) => {
    if (!shuttingDown) log(`backend exited with code ${code}`);
  });
}

function startNext() {
  log('starting Next.js on port 3000 ...');
  nextProc = spawn(npxCmd, ['next', 'dev', '-p', '3000'], {
    cwd: ROOT,
    shell: true,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_BASE: 'http://localhost:3031',
      FORCE_COLOR: '0',
      NO_COLOR: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  nextProc.stdout.on('data', (d) => process.stdout.write(`[web] ${stripNonAscii(d)}`));
  nextProc.stderr.on('data', (d) => process.stderr.write(`[web] ${stripNonAscii(d)}`));
  nextProc.on('exit', (code) => {
    if (!shuttingDown) log(`Next.js exited with code ${code}`);
  });
}

function waitFor(url, { timeoutMs = 60000, label = 'service', child = null } = {}) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const tryReq = () => {
      // If the child process already crashed, don't wait on a stale listener
      if (child && child.exitCode !== null) {
        reject(new Error(`${label} process exited with code ${child.exitCode}`));
        return;
      }
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode >= 200 && res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });
      req.on('error', retry);
      req.setTimeout(2000, () => { req.destroy(); retry(); });
    };
    const retry = () => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`${label} did not come up at ${url} within ${timeoutMs / 1000}s`));
        return;
      }
      setTimeout(tryReq, 800);
    };
    tryReq();
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1100,
    minHeight: 700,
    title: 'Wargaming Simulator',
    backgroundColor: '#0b0f1a',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // The window is a local app shell: it may only ever show our own UI. Links
  // to the outside world go to the user's browser, never into this window.
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (isAllowedNavigationUrl(targetUrl, ALLOWED_APP_ORIGINS)) return;
    event.preventDefault();
    log(`blocked navigation to ${targetUrl}`);
    if (isExternalLink(targetUrl)) shell.openExternal(targetUrl);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalLink(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-attach-webview', (event) => {
    event.preventDefault();
    log('blocked a webview attachment');
  });

  await mainWindow.loadURL(NEXT_URL);
  log('window ready');
}

function killAll() {
  shuttingDown = true;
  stopLlamaServer();

  for (const proc of [nextProc, backendProc]) {
    if (!proc || proc.exitCode !== null) continue;
    try {
      if (isWin) {
        spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
          shell: true,
          windowsHide: true,
        });
      } else {
        proc.kill('SIGTERM');
        setTimeout(() => {
          if (proc.exitCode === null) {
            try { proc.kill('SIGKILL'); } catch {}
          }
        }, 2000);
      }
    } catch {}
  }
}

// ---------- IPC handlers ----------

function registerIpcHandlers() {
  ipcMain.handle('select-model-file', async () => {
    const opts = {
      title: 'Select GGUF Model File',
      properties: ['openFile'],
      filters: [{ name: 'GGUF Models', extensions: ['gguf'] }],
    };
    const result = mainWindow
      ? await dialog.showOpenDialog(mainWindow, opts)
      : await dialog.showOpenDialog(opts);

    if (result.canceled || result.filePaths.length === 0) return null;

    const selected = result.filePaths[0];
    const validated = validateModelPath(selected);
    if (!validated.ok) {
      log(`model file rejected: ${validated.message}`);
      return null;
    }
    const settings = readSettings();
    settings.llamaModelPath = validated.path;
    writeSettings(settings);
    log(`model file selected: ${validated.path}`);
    return validated.path;
  });

  ipcMain.handle('get-model-path', () => {
    return readSettings().llamaModelPath || null;
  });

  ipcMain.handle('set-model-path', (_event, modelPath) => {
    const validated = validateModelPath(modelPath);
    if (!validated.ok) {
      log(`set-model-path rejected: ${validated.message}`);
      throw new Error(validated.message);
    }
    const settings = readSettings();
    settings.llamaModelPath = validated.path;
    writeSettings(settings);
    return true;
  });

  ipcMain.handle('start-llama-server', async () => {
    return await startLlamaServer();
  });

  ipcMain.handle('stop-llama-server', () => {
    return stopLlamaServer();
  });

  ipcMain.handle('get-llama-status', async () => {
    const running = isLlamaRunning();
    const healthy = await checkLlamaHealth();
    return { running, healthy, url: LLAMA_URL };
  });
}

// ---------- App lifecycle ----------

app.whenReady().then(async () => {
  registerIpcHandlers();

  // Free stale ports from previous runs before spawning new servers. Only
  // processes that belong to this checkout are stopped; anything else is
  // reported and left running, and the wait below then fails with a clear log.
  log('checking ports 3000, 3031, 8080 ...');
  freePort(3000);
  freePort(3031);
  freePort(8080);

  // Give Windows a moment to release sockets after taskkill
  await new Promise((r) => setTimeout(r, 400));

  startBackend();
  startNext();

  try {
    log('waiting for backend ...');
    await waitFor(BACKEND_URL, {
      timeoutMs: 30000,
      label: 'backend',
      child: backendProc,
    });
    log('backend is up');
  } catch (e) {
    log(`backend failed to start: ${e.message}`);
    log('continuing anyway — Run will fail until Python is on PATH');
  }

  try {
    log('waiting for Next.js ...');
    await waitFor(NEXT_URL, {
      timeoutMs: 90000,
      label: 'Next.js',
      child: nextProc,
    });
    log('Next.js is up');
  } catch (e) {
    log(`Next.js failed to start: ${e.message}`);
    app.quit();
    return;
  }

  await createWindow();
});

app.on('window-all-closed', () => {
  killAll();
  app.quit();
});

app.on('before-quit', killAll);

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});