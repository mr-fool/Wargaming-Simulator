// Tests for the desktop shell's port cleanup.
//
// The rule that matters: only processes belonging to this checkout may be
// stopped, and anything else is reported and left running. These drive the real
// code path — a real child process is started and really signalled.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { freePort, listListeners, windowsListenerCommand } = require("../../electron/ports.cjs");

/** Fake `execSync` that reports one listener on any port. */
function fakeExec(pid: number, cmdline: string) {
  return (command: string) => {
    if (command.includes("lsof")) return `${pid}\n`;
    return "";
  };
}

test("a port with no listener is left alone", () => {
  const result = freePort(1, { root: "/tmp", isOurProcess: () => true, exec: () => "" });
  assert.deepEqual(result, { freed: [], skipped: [] });
});

test("a listener that is not ours is reported, not killed", () => {
  const messages: string[] = [];
  const result = freePort(3000, {
    root: "/tmp/checkout",
    isOurProcess: () => false,
    log: (line: string) => messages.push(line),
    exec: fakeExec(process.pid, "somebody-elses-server"),
  });

  assert.deepEqual(result.freed, []);
  assert.equal(result.skipped.length, 1);
  assert.equal(result.skipped[0].pid, process.pid);
  assert.match(messages.join("\n"), /leaving it alone/);
  // The process is still alive, which is the point.
  assert.doesNotThrow(() => process.kill(process.pid, 0));
});

test("a stale listener that is ours is stopped", async () => {
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
    stdio: "ignore",
  });
  await new Promise((resolve) => child.once("spawn", resolve));

  const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));

  const result = freePort(3031, {
    root: "/tmp/checkout",
    isOurProcess: () => true,
    log: () => {},
    exec: fakeExec(child.pid as number, "node mini-services/minisim-api"),
  });

  assert.deepEqual(result.freed, [child.pid]);
  assert.deepEqual(result.skipped, []);
  await exited;
  assert.equal(child.exitCode === null && child.signalCode === null, false);
});

test("listing a port with no listener yields an empty list", () => {
  const listeners = listListeners(1, { exec: () => "" });
  assert.deepEqual(listeners, []);
});

test("listing tolerates a failing lsof", () => {
  const listeners = listListeners(1, {
    exec: () => {
      throw new Error("lsof: not found");
    },
  });
  assert.deepEqual(listeners, []);
});

test("port cleanup reports listener inspection failures instead of hiding them", () => {
  const messages: string[] = [];
  const result = freePort(3031, {
    root: "/tmp/checkout",
    isOurProcess: () => true,
    log: (line: string) => messages.push(line),
    exec: () => {
      throw new Error("PowerShell failed");
    },
  });

  assert.deepEqual(result, { freed: [], skipped: [] });
  assert.match(messages.join("\n"), /could not inspect listeners on port 3031: PowerShell failed/);
});

test("Windows port inspection avoids shell-sensitive PowerShell quoting", () => {
  const command = windowsListenerCommand(3031);
  const encoded = command.split(" ").at(-1);
  assert.ok(encoded);
  const script = Buffer.from(encoded, "base64").toString("utf16le");

  assert.match(command, /^powershell -NoProfile -EncodedCommand /);
  assert.match(script, /Get-NetTCPConnection -LocalPort 3031 -State Listen/);
  assert.match(script, /Get-CimInstance Win32_Process -Filter \("ProcessId=" \+ \$_\)/);
  assert.match(script, /CommandLine/);
});
