/**
 * Request guards and the shared HTTP error type.
 *
 * CORS headers alone do not stop a request from running: a browser blocks the
 * *response*, but a cross-site `POST` with a simple content type still reaches
 * the server and still spawns Python. These guards reject the request before
 * any work happens:
 *
 *   - `Host` must be one of the loopback names this server listens on, which
 *     blocks DNS-rebinding (a hostile page resolving its own domain to
 *     127.0.0.1 sends its own name in `Host`).
 *   - `Origin`, when present, must be an allowed UI origin. Requests with no
 *     `Origin` (curl, Node, the Electron main process) are not browser-driven
 *     and are allowed through.
 *   - `POST` bodies must be `application/json`, so a cross-site form or
 *     `text/plain` fetch cannot reach the JSON routes.
 */

export interface HttpErrorOptions {
  code?: string;
  issues?: unknown[];
  headers?: Record<string, string>;
}

export class HttpError extends Error {
  status: number;
  code: string;
  issues?: unknown[];
  headers?: Record<string, string>;

  constructor(status: number, message: string, options: HttpErrorOptions = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = options.code ?? defaultCode(status);
    this.issues = options.issues;
    this.headers = options.headers;
  }
}

function defaultCode(status: number): string {
  switch (status) {
    case 400:
      return "bad_request";
    case 403:
      return "forbidden";
    case 404:
      return "not_found";
    case 413:
      return "payload_too_large";
    case 415:
      return "unsupported_media_type";
    case 429:
      return "too_many_requests";
    case 504:
      return "timeout";
    default:
      return status >= 500 ? "internal_error" : "error";
  }
}

export interface GuardConfig {
  /** UI origins allowed to call the API from a browser. */
  allowedOrigins: readonly string[];
  /** `Host` values accepted; anything else is a rebinding attempt. */
  allowedHosts: readonly string[];
  /** Methods that must carry a JSON body. */
  jsonMethods?: readonly string[];
}

const JSON_METHODS = ["POST", "PUT", "PATCH"] as const;

function header(req: { headers: Record<string, unknown> }, name: string): string | undefined {
  const value = req.headers[name];
  return typeof value === "string" ? value : undefined;
}

function normalise(value: string): string {
  return value.trim().toLowerCase().replace(/\/$/, "");
}

/** Throws HttpError when the request must not be served. */
export function enforceRequestGuards(
  req: { method?: string; headers: Record<string, unknown> },
  config: GuardConfig,
): void {
  const host = header(req, "host");
  if (!host) {
    throw new HttpError(403, "missing Host header", { code: "bad_host" });
  }
  const allowedHosts = config.allowedHosts.map(normalise);
  if (!allowedHosts.includes(normalise(host))) {
    throw new HttpError(403, `Host "${host}" is not allowed`, { code: "bad_host" });
  }

  const origin = header(req, "origin");
  if (origin !== undefined && origin !== "") {
    const allowedOrigins = config.allowedOrigins.map(normalise);
    if (!allowedOrigins.includes(normalise(origin))) {
      throw new HttpError(403, `Origin "${origin}" is not allowed`, { code: "bad_origin" });
    }
  }

  const method = (req.method ?? "GET").toUpperCase();
  const jsonMethods = config.jsonMethods ?? JSON_METHODS;
  if (jsonMethods.includes(method)) {
    const type = header(req, "content-type");
    const media = (type ?? "").split(";")[0].trim().toLowerCase();
    if (media !== "application/json") {
      throw new HttpError(
        415,
        `Content-Type must be application/json (got "${type ?? "none"}")`,
        { code: "unsupported_media_type" },
      );
    }
  }
}

/** Build the loopback host allow-list for a port. */
export function loopbackHosts(port: number): string[] {
  return [`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`];
}
