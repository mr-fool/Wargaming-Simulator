// Unit tests for the boundary guards: the HTTP request guards used by the
// backend and the pure guards used by the Electron main process.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { HttpError, enforceRequestGuards, loopbackHosts } from "../../mini-services/minisim-api/guard.js";

const require = createRequire(import.meta.url);
const electronGuards = require("../../electron/validate.cjs");

const CONFIG = {
  allowedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"],
  allowedHosts: loopbackHosts(3031),
};

function guard(req: { method?: string; headers?: Record<string, unknown> }): HttpError | null {
  try {
    enforceRequestGuards({ method: req.method ?? "GET", headers: req.headers ?? {} }, CONFIG);
    return null;
  } catch (error) {
    assert.ok(error instanceof HttpError);
    return error as HttpError;
  }
}

// ---- HTTP request guards -----------------------------------------------------

test("loopback hosts are the only accepted Host values", () => {
  assert.deepEqual(loopbackHosts(3031), [
    "127.0.0.1:3031",
    "localhost:3031",
    "[::1]:3031",
  ]);
  assert.equal(guard({ headers: { host: "127.0.0.1:3031" } }), null);
  assert.equal(guard({ headers: { host: "LOCALHOST:3031" } }), null);
});

test("a missing or foreign Host is a 403 bad_host", () => {
  const missing = guard({ headers: {} });
  assert.ok(missing);
  assert.equal(missing.status, 403);
  assert.equal(missing.code, "bad_host");

  for (const host of ["attacker.example", "attacker.example:3031", "127.0.0.1:9999", "10.0.0.5:3031"]) {
    const error = guard({ headers: { host } });
    assert.ok(error, host);
    assert.equal(error.status, 403, host);
    assert.equal(error.code, "bad_host", host);
  }
});

test("Origin is only checked when a browser sends one", () => {
  assert.equal(guard({ headers: { host: "127.0.0.1:3031" } }), null);
  assert.equal(
    guard({ headers: { host: "127.0.0.1:3031", origin: "http://localhost:3000" } }),
    null,
  );
  // Trailing slash and case are normalised away.
  assert.equal(
    guard({ headers: { host: "127.0.0.1:3031", origin: "http://LOCALHOST:3000/" } }),
    null,
  );

  for (const origin of ["http://attacker.example", "null", "http://localhost:3001", "file://"]) {
    const error = guard({ headers: { host: "127.0.0.1:3031", origin } });
    assert.ok(error, origin);
    assert.equal(error.status, 403, origin);
    assert.equal(error.code, "bad_origin", origin);
  }
});

test("JSON methods require an application/json body", () => {
  for (const method of ["POST", "PUT", "PATCH"]) {
    for (const contentType of [undefined, "text/plain", "application/x-www-form-urlencoded", ""]) {
      const error = guard({
        method,
        headers: contentType === undefined ? { host: "127.0.0.1:3031" } : { host: "127.0.0.1:3031", "content-type": contentType },
      });
      assert.ok(error, `${method} ${contentType}`);
      assert.equal(error.status, 415, `${method} ${contentType}`);
      assert.equal(error.code, "unsupported_media_type", `${method} ${contentType}`);
    }
    assert.equal(
      guard({
        method,
        headers: { host: "127.0.0.1:3031", "content-type": "application/json; charset=utf-8" },
      }),
      null,
      method,
    );
  }
});

test("GET and OPTIONS need no content type", () => {
  assert.equal(guard({ method: "GET", headers: { host: "127.0.0.1:3031" } }), null);
  assert.equal(guard({ method: "OPTIONS", headers: { host: "127.0.0.1:3031" } }), null);
});

test("HttpError carries a status, a code and optional issues", () => {
  const plain = new HttpError(404, "gone");
  assert.equal(plain.status, 404);
  assert.equal(plain.code, "not_found");

  const detailed = new HttpError(400, "bad", { code: "invalid_scenario", issues: [{ path: "a" }] });
  assert.equal(detailed.code, "invalid_scenario");
  assert.deepEqual(detailed.issues, [{ path: "a" }]);
});

// ---- Electron guards ---------------------------------------------------------

test("a model path must be an absolute existing .gguf file", () => {
  const dir = mkdtempSync(join(tmpdir(), "gguf-"));
  try {
    const good = join(dir, "model.gguf");
    writeFileSync(good, "not really a model");

    const accepted = electronGuards.validateModelPath(good);
    assert.equal(accepted.ok, true);
    assert.equal(accepted.path, good);

    const rejects: Array<[unknown, RegExp]> = [
      [42, /must be a string/],
      ["", /empty/],
      ["   ", /empty/],
      ["relative/model.gguf", /absolute/],
      [join(dir, "missing.gguf"), /not found/],
      [dir, /\.gguf/],
      [join(dir, "model.bin"), /\.gguf/],
      [`${good}\0`, /NUL/],
      ["/".repeat(5000) + ".gguf", /longer than/],
    ];
    for (const [candidate, message] of rejects) {
      const result = electronGuards.validateModelPath(candidate);
      assert.equal(result.ok, false, String(candidate).slice(0, 40));
      assert.match(result.message, message, String(candidate).slice(0, 40));
    }

    // A directory named like a model is still refused.
    const dirLikeModel = join(dir, "folder.gguf");
    mkdirSync(dirLikeModel);
    const asDirectory = electronGuards.validateModelPath(dirLikeModel);
    assert.equal(asDirectory.ok, false);
    assert.match(asDirectory.message, /must be a file/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("only processes from this checkout are considered ours", () => {
  const root = "/home/user/Wargaming-Simulator";
  assert.equal(electronGuards.isOurProcess(`node ${root}/mini-services/minisim-api/index.ts`, root), true);
  assert.equal(electronGuards.isOurProcess("node /srv/Wargaming-Simulator/node_modules/next/dist/bin/next dev", root), true);
  assert.equal(electronGuards.isOurProcess("node /somewhere/minisim-api/index.ts", root), true);

  assert.equal(electronGuards.isOurProcess("postgres -D /var/lib/postgres", root), false);
  assert.equal(electronGuards.isOurProcess("node /srv/other-app/server.js", root), false);
  assert.equal(electronGuards.isOurProcess("", root), false);
  assert.equal(electronGuards.isOurProcess(undefined, root), false);
});

test("the window may only navigate to the app origin", () => {
  const origins = ["http://localhost:3000"];
  assert.equal(electronGuards.isAllowedNavigationUrl("http://localhost:3000/", origins), true);
  assert.equal(electronGuards.isAllowedNavigationUrl("http://localhost:3000/scenario/1", origins), true);
  assert.equal(electronGuards.isAllowedNavigationUrl("http://localhost:3001/", origins), false);
  assert.equal(electronGuards.isAllowedNavigationUrl("https://localhost:3000/", origins), false);
  assert.equal(electronGuards.isAllowedNavigationUrl("file:///etc/passwd", origins), false);
  assert.equal(electronGuards.isAllowedNavigationUrl("javascript:alert(1)", origins), false);
  assert.equal(electronGuards.isAllowedNavigationUrl("not a url", origins), false);
});

test("only http(s) links are handed to the browser", () => {
  assert.equal(electronGuards.isExternalLink("https://example.com"), true);
  assert.equal(electronGuards.isExternalLink("http://example.com"), true);
  assert.equal(electronGuards.isExternalLink("javascript:alert(1)"), false);
  assert.equal(electronGuards.isExternalLink("file:///etc/passwd"), false);
  assert.equal(electronGuards.isExternalLink("smb://host/share"), false);
  assert.equal(electronGuards.isExternalLink("nonsense"), false);
});
