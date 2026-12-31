import type { IncomingMessage, ServerResponse } from "node:http";

/** Everything a route needs: the raw request/response, the parsed URL and any path captures. */
export interface RequestContext {
  req: IncomingMessage;
  res: ServerResponse;
  url: URL;
  params: Record<string, string>;
}

/**
 * One endpoint. A string path matches exactly; a RegExp path matches the
 * pathname, and its capture groups are named by `params` in order.
 */
export interface Route {
  method: "GET" | "POST";
  path: string | RegExp;
  params?: readonly string[];
  handler(ctx: RequestContext): Promise<void> | void;
}
