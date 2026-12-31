/**
 * The route table and the dispatcher. Routes are matched in order, so a literal
 * path can sit next to a pattern without ambiguity.
 */
import type { IncomingMessage, ServerResponse } from "node:http";

import { send } from "../http.js";
import { aiRoutes } from "./ai.js";
import { engineRoutes } from "./engine.js";
import { healthRoutes } from "./health.js";
import { scenarioRoutes } from "./scenarios.js";
import type { RequestContext, Route } from "./types.js";

export const ROUTES: Route[] = [
  ...healthRoutes,
  ...scenarioRoutes,
  ...engineRoutes,
  ...aiRoutes,
];

export type { RequestContext, Route } from "./types.js";

/** Path parameters for one route, or null when the pathname does not match. */
export function matchRoute(route: Route, pathname: string): Record<string, string> | null {
  if (typeof route.path === "string") {
    return route.path === pathname ? {} : null;
  }
  const found = route.path.exec(pathname);
  if (!found) return null;
  const params: Record<string, string> = {};
  (route.params ?? []).forEach((name, i) => {
    params[name] = found[i + 1] ?? "";
  });
  return params;
}

/** Answer one request: 204 for preflight, the first matching route, or a 404. */
export async function dispatch(
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
): Promise<void> {
  if (req.method === "OPTIONS") {
    send(res, 204, {});
    return;
  }

  const pathname = url.pathname;
  for (const route of ROUTES) {
    if (route.method !== req.method) continue;
    const params = matchRoute(route, pathname);
    if (!params) continue;
    const ctx: RequestContext = { req, res, url, params };
    await route.handler(ctx);
    return;
  }

  send(res, 404, { error: "not found", path: pathname, code: "not_found" });
}
