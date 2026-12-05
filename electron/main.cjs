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
 *   5. When you close the window, both child processes are killed cleanly
 *
 * No browser tab needed — this is a real desktop app, like VS Code.
 *
 * Notes:
 *   - The env var NEXT_PUBLIC_API_BASE=http://localhost:3031 is set on the
 *     Next.js child process automatically, so you don't need .env.local.
 *   - On Windows the spawned shell uses cmd.exe; on macOS/Linux /bin/sh.
 *   - Python 3.9+ still needs to be on PATH for the backend to work.
 */
const { app, BrowserWindow, shell } = require('electron');
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.join(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'mini-services', 'minisim-api');
const NEXT_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:3031/health';

let backendProc = null;
let nextProc = null;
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

function startBackend() {
  log('starting backend on port 3031 ...');
  backendProc = spawn(npxCmd, ['tsx', 'index.ts'], {
    cwd: BACKEND_DIR,
    shell: true,
    env: { ...process.env, PYTHON_BIN: process.env.PYTHON_BIN || (isWin ? 'python' : 'python3'), FORCE_COLOR: '0', NO_COLOR: '1' },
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
    env: { ...process.env, NEXT_PUBLIC_API_BASE: 'http://localhost:3031', FORCE_COLOR: '0', NO_COLOR: '1' },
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
  for (const proc of [nextProc, backendProc]) {
    if (!proc || proc.exitCode !== null) continue;
    try {
      if (isWin) {
        // On Windows, kill the whole process tree (children of the spawned shell).
        spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { shell: true });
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

app.whenReady().then(async () => {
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
