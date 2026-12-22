/**
 * Electron main process — turns Wargaming Simulator into a desktop app.
 *
 * Run with:  npm run desktop
 *
 * What it does (in order):
 *   1. Spawns the Python-backed minisim-api server on port 3031
 *   2. Spawns the Next.js dev server on port 3000
 *   3. Waits for Next.js to respond
 *   4. Opens a native OS window (1600x1000) pointed at http://localhost:3000
 *   5. When you close the window, both child processes (and llama-server,
 *      if running) are killed cleanly
 *
 * AI integration:
 *   - Native file picker for selecting a GGUF model (via IPC, exposed by
 *     preload.cjs to the renderer as window.electronAPI).
 *   - Manages a llama-server child process on port 8080.
 *   - Model path is persisted to userData/wargaming-ai-settings.json.
 *
 * No browser tab needed — this is a real desktop app, like VS Code.
 *
 * Notes:
 *   - The env var NEXT_PUBLIC_API_BASE=http://localhost:3031 is set on the
 *     Next.js child process automatically, so you don't need .env.local.
 *   - On Windows the spawned shell uses cmd.exe; on macOS/Linux /bin/sh.
 *   - Python 3.9+ still needs to be on PATH for the backend to work.
 *   - llama-server (from llama.cpp) needs to be on PATH for AI features.
 */
const { app, BrowserWindow, shell, dialog, ipcMain } = require('electron');
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'mini-services', 'minisim-api');
const NEXT_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:3031/health';

// ---- llama-server / AI config ----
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
// On Windows, npx lives as `npx.cmd`; on Unix it's just `npx`.
const npxCmd = isWin ? 'npx.cmd' : 'npx';

function log(line) {
  // Tag every line so you can tell which child process produced it.
  console.log(`[wargaming-sim] ${line}`);
}

// Strip non-ASCII characters (Unicode box-drawing, checkmarks, arrows) from
// child process output so the terminal shows clean ASCII on Windows consoles
// that default to CP437/CP1252 instead of UTF-8.
function stripNonAscii(buf) {
  return buf.toString('utf8').replace(/[^\x20-\x7E\n\r\t]/g, '').replace(/\r\n/g, '\n');
}

/**
 * Resolve the llama-server binary.
 * On Windows, if Electron inherited a stale PATH, try the winget Links folder
 * directly before falling back to the bare executable name.
 */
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
    // If the spawned process exited early (bad model path, OOM, missing DLL),
    // stop waiting immediately instead of burning the full timeout.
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

  // Reuse an externally started llama-server if it's already healthy on 8080.
  if (await checkLlamaHealth()) {
    return { ok: true, message: 'llama-server is already running externally' };
  }

  const settings = readSettings();
  const modelPath = settings.llamaModelPath;

  if (!modelPath) {
    return { ok: false, message: 'No GGUF model file selected' };
  }
  if (!fs.existsSync(modelPath)) {
    return { ok: false, message: `Model file not found: ${modelPath}` };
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
      // Do NOT use shell: true here — Node will quote arguments containing
      // spaces correctly, and winget links are real executables/symlinks.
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
      message:
        'llama-server did not become healthy within 120s. Check terminal output for errors.',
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
    // Tell the frontend to talk directly to the local backend (no Caddy needed).
    // FORCE_COLOR=0 and NO_COLOR=1 make Next.js use plain ASCII in its output.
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

function waitFor(url, { timeoutMs = 60000, label = 'service' } = {}) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const tryReq = () => {
      const req = http.get(url, (res) => {
        // Drain so the socket frees.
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

  // Open external links (http/https) in the user's default browser, not in-app.
  mainWindow.webContents.setWindowOpenHandler(({ url: u }) => {
    if (u.startsWith('http://') || u.startsWith('https://')) {
      shell.openExternal(u);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  await mainWindow.loadURL(NEXT_URL);
  log('window ready');
}

function killAll() {
  shuttingDown = true;

  // Stop llama-server first (separate process, not part of the Next.js tree).
  stopLlamaServer();

  for (const proc of [nextProc, backendProc]) {
    if (!proc || proc.exitCode !== null) continue;
    try {
      if (isWin) {
        // On Windows, kill the whole process tree (children of the spawned shell).
        spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
          shell: true,
          windowsHide: true,
        });
      } else {
        proc.kill('SIGTERM');
        // Force-kill after 2s if it didn't die.
        setTimeout(() => {
          if (proc.exitCode === null) {
            try { proc.kill('SIGKILL'); } catch {}
          }
        }, 2000);
      }
    } catch {}
  }
}

// ---------- IPC handlers (exposed to renderer via preload.cjs) ----------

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
    const settings = readSettings();
    settings.llamaModelPath = selected;
    writeSettings(settings);
    log(`model file selected: ${selected}`);
    return selected;
  });

  ipcMain.handle('get-model-path', () => {
    return readSettings().llamaModelPath || null;
  });

  ipcMain.handle('set-model-path', (_event, modelPath) => {
    const settings = readSettings();
    settings.llamaModelPath = modelPath;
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
    const healthy = running ? await checkLlamaHealth() : await checkLlamaHealth();
    return { running, healthy, url: LLAMA_URL };
  });
}

// ---------- App lifecycle ----------

app.whenReady().then(async () => {
  registerIpcHandlers();

  startBackend();
  startNext();

  try {
    log('waiting for backend ...');
    await waitFor(BACKEND_URL, { timeoutMs: 30000, label: 'backend' });
    log('backend is up');
  } catch (e) {
    log(`backend failed to start: ${e.message}`);
    log('continuing anyway — Run will fail until Python is on PATH');
  }

  try {
    log('waiting for Next.js ...');
    await waitFor(NEXT_URL, { timeoutMs: 90000, label: 'Next.js' });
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

// Prevent the app from staying alive after the window closes on macOS.
app.on('activate', () => {
  if (mainWindow === null) createWindow();
});