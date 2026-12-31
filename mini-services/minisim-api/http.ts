/**
 * HTTP plumbing shared by every route: responses, body reading, CORS headers and
 * the one place that turns a thrown error into a client-safe payload.
 */
import type { IncomingMessage, ServerResponse } from "node:http";

import { MAX_BODY_BYTES } from "./config.js";
import { HttpError } from "./guard.js";

export function send(
  res: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): void {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(JSON.stringify(body));
}

/** Read the request body as JSON, refusing anything larger than MAX_BODY_BYTES. */
export function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const fail = (status: number, message: string) => {
      if (settled) return;
      settled = true;
      reject(new HttpError(status, message));
    };

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        fail(413, `request body exceeds ${MAX_BODY_BYTES} bytes`);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      const buf = Buffer.concat(chunks).toString("utf8");
      try {
        resolve(buf ? JSON.parse(buf) : {});
      } catch {
        reject(new HttpError(400, "invalid JSON body"));
      }
    });

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

/**
 * CORS and hardening headers. CORS is advertisement only — the request is
 * already allowed to execute by the time these are set, which is why
 * `enforceRequestGuards` runs too.
 */
export function applyCommonHeaders(
  res: ServerResponse,
  origin: string | undefined,
  allowedOrigins: readonly string[],
): void {
  if (typeof origin === "string" && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

/** Turn a thrown value into a response. Never echoes a stack trace. */
export function sendError(res: ServerResponse, error: unknown): void {
  if (error instanceof HttpError) {
    // 499: the client is gone, so there is nobody to answer.
    if (error.status === 499) {
      res.destroy();
      return;
    }
    const payload: Record<string, unknown> = { error: error.message, code: error.code };
    if (error.issues) payload.issues = error.issues;
    send(res, error.status, payload, error.headers ?? {});
    return;
  }
  console.error("[minisim-api] unhandled error", error);
  send(res, 500, { error: "internal error", code: "internal_error" });
}
