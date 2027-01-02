/**
 * minisim-api — the HTTP boundary between the web page and the Python engine.
 *
 * This file only wires things together: configuration lives in `config.ts`,
 * request plumbing in `http.ts`, the child process in `runner.ts`, presets in
 * `presets.ts`, validation in `schema.ts`, and the endpoints in `routes/`.
 *
 * Endpoints:
 *   GET  /health                         liveness + schema version
 *   GET  /presets                        unit-template presets (MiG-29, Geran-4, ...)
 *   GET  /scenarios                      list bundled scenarios
 *   GET  /scenarios/:name                full scenario JSON
 *   GET  /catalogue                      notional satellite catalogue
 *   GET  /empty-space                    blank space scenario
 *   POST /verify-mission                 { scenario, object } -> verify one object's mission
 *   POST /run                            { scenario, seed } -> replay data
 *   GET  /ai/health                      is the local LLM server reachable?
 *   POST /ai/debrief                     { result } -> LLM after-action report
 *   POST /ai/commander                   { scenario, detections } -> LLM orders for red
 *
 * Listens on http://localhost:3031 (see src/lib/api.ts on the web side).
 */
import { createServer } from "node:http";

import { ALLOWED_HOSTS, ALLOWED_ORIGINS, HOST, PORT, ensureRunDir } from "./config.js";
import { enforceRequestGuards, loopbackHosts } from "./guard.js";
import { applyCommonHeaders, sendError } from "./http.js";
import { dispatch } from "./routes/index.js";
import { sweepOrphanedArtifacts } from "./runner.js";

export function createApiServer() {
  return createServer(async (req, res) => {
    applyCommonHeaders(res, req.headers.origin, ALLOWED_ORIGINS);

    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    try {
      // Host/Origin/content-type are checked before any route runs: CORS headers
      // alone would still let the request execute.
      enforceRequestGuards(req, {
        allowedOrigins: ALLOWED_ORIGINS,
        allowedHosts: ALLOWED_HOSTS.length > 0 ? ALLOWED_HOSTS : loopbackHosts(PORT),
      });
      await dispatch(req, res, url);
    } catch (error) {
      sendError(res, error);
    }
  });
}

export function start(): void {
  ensureRunDir();
  const swept = sweepOrphanedArtifacts();
  if (swept.length > 0) {
    console.log(`[minisim-api] removed ${swept.length} orphaned run artifact(s)`);
  }
  const server = createApiServer();
  server.on("error", (error: NodeJS.ErrnoException) => {
    console.error(
      `[minisim-api] failed to listen on ${HOST}:${PORT}: ${error.code ?? "ERROR"}: ${error.message}`,
    );
    process.exitCode = 1;
  });
  server.listen(PORT, HOST, () => {
    console.log(`[minisim-api] listening on ${HOST}:${PORT}`);
  });
}

start();
