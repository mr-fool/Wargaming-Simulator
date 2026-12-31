/**
 * Pure guards for the Electron main process.
 *
 * Kept free of `require('electron')` so they can be unit-tested with plain
 * `node --test` (see tests/js/electronGuards.test.ts).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MAX_PATH_LENGTH = 4096;

/**
 * A model path must be an existing, absolute `.gguf` file.
 *
 * The renderer is the only caller, but it runs web content: anything that can
 * execute script in the page could otherwise point llama-server at an
 * arbitrary file.
 */
function validateModelPath(candidate, deps = {}) {
  const fsImpl = deps.fs || fs;

  if (typeof candidate !== 'string') {
    return { ok: false, message: 'model path must be a string' };
  }
  const value = candidate.trim();
  if (!value) return { ok: false, message: 'model path is empty' };
  if (value.length > MAX_PATH_LENGTH) {
    return { ok: false, message: `model path is longer than ${MAX_PATH_LENGTH} characters` };
  }
  if (value.includes('\0')) {
    return { ok: false, message: 'model path contains a NUL byte' };
  }
  if (!path.isAbsolute(value)) {
    return { ok: false, message: 'model path must be absolute' };
  }
  if (path.extname(value).toLowerCase() !== '.gguf') {
    return { ok: false, message: 'model file must end in .gguf' };
  }

  let real;
  try {
    real = fsImpl.realpathSync(value);
  } catch {
    return { ok: false, message: `model file not found: ${value}` };
  }

  let stat;
  try {
    stat = fsImpl.statSync(real);
  } catch {
    return { ok: false, message: `model file not found: ${value}` };
  }
  if (!stat.isFile()) {
    return { ok: false, message: 'model path must be a file, not a directory' };
  }

  return { ok: true, path: real };
}

/**
 * Does this process command line belong to this checkout?
 *
 * Used before terminating whatever holds one of our ports: a blind kill can
 * take down an unrelated server the user is running.
 */
function isOurProcess(cmdline, root) {
  if (typeof cmdline !== 'string' || cmdline.trim() === '') return false;
  const haystack = cmdline.toLowerCase();
  const markers = [];
  if (typeof root === 'string' && root) {
    markers.push(path.resolve(root).toLowerCase());
    markers.push(path.basename(path.resolve(root)).toLowerCase());
  }
  markers.push('minisim-api');
  return markers.some((marker) => marker.length > 2 && haystack.includes(marker));
}

/** Origins the window may navigate to (the local Next.js dev server). */
function isAllowedNavigationUrl(target, allowedOrigins) {
  let parsed;
  try {
    parsed = new URL(String(target));
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  return (allowedOrigins || []).some((origin) => {
    try {
      const allowed = new URL(origin);
      return allowed.protocol === parsed.protocol && allowed.host === parsed.host;
    } catch {
      return false;
    }
  });
}

/** Only http(s) links are handed to the user's browser. */
function isExternalLink(target) {
  try {
    const parsed = new URL(String(target));
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

module.exports = {
  MAX_PATH_LENGTH,
  validateModelPath,
  isOurProcess,
  isAllowedNavigationUrl,
  isExternalLink,
};
