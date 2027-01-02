/**
 * Port cleanup for the desktop shell.
 *
 * Never kill blindly: a port may be held by something the user cares about.
 * List the listeners, inspect each command line, and only terminate the ones
 * that belong to this checkout. The ownership rule itself lives in
 * validate.cjs (`isOurProcess`) so there is one definition of "ours".
 */
const { execSync } = require('node:child_process');
const fs = require('node:fs');

const isWin = process.platform === 'win32';

function windowsListenerCommand(port) {
  const script =
    `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | ` +
    'Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { ' +
    '$p = Get-CimInstance Win32_Process -Filter ("ProcessId=" + $_) ' +
    '-ErrorAction SilentlyContinue; ' +
    'if ($p) { "$($p.ProcessId)`t$($p.CommandLine)" } }';
  return `powershell -NoProfile -EncodedCommand ${Buffer.from(script, 'utf16le').toString('base64')}`;
}

function listListeners(port, { exec = execSync, onError = () => {} } = {}) {
  const found = [];
  try {
    if (isWin) {
      const out = exec(windowsListenerCommand(port), {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      for (const line of out.split(/\r?\n/)) {
        const [pid, ...rest] = line.split('\t');
        const n = Number(pid);
        if (Number.isInteger(n) && n > 0) found.push({ pid: n, cmdline: rest.join('\t') });
      }
    } else {
      const out = exec(`lsof -ti tcp:${port} -sTCP:LISTEN`, {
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
            cmdline = exec(`ps -o command= -p ${n}`, {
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
  } catch (error) {
    onError(`could not inspect listeners on port ${port}: ${error.message}`);
  }
  return found;
}

/**
 * Stop the listeners on `port` that belong to `root`.
 * Returns which PIDs were freed and which were deliberately left alone.
 */
function freePort(port, { root, isOurProcess, log = () => {}, exec = execSync } = {}) {
  const listeners = listListeners(port, { exec, onError: log });
  if (listeners.length === 0) return { freed: [], skipped: [] };

  const freed = [];
  const skipped = [];
  for (const listener of listeners) {
    if (!isOurProcess(listener.cmdline, root)) {
      skipped.push(listener);
      log(
        `port ${port} is held by PID ${listener.pid}, which is not part of this app ` +
          `(${listener.cmdline || 'command line unavailable'}) — leaving it alone`,
      );
      continue;
    }
    try {
      if (isWin) {
        exec(`taskkill /PID ${listener.pid} /T /F`, { stdio: 'ignore' });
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

module.exports = { listListeners, freePort, windowsListenerCommand };
