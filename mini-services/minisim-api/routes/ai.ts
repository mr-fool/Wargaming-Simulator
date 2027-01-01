/** Local-model endpoints. The model is optional: every route degrades to 503. */
import { chatRaw, extractJson, llamaUp, splitReasoning } from "../ai.js";
import { readBody, send } from "../http.js";
import type { Route } from "./types.js";

const MAX_EVENTS = 80;
const MAX_UNITS = 60;
const MAX_DETECTIONS = 60;
const DEFAULT_WORLD = { width: 300, height: 200 };
const ORDER_ACTIONS = ["engage", "move_to", "retreat", "hold"] as const;
type OrderAction = (typeof ORDER_ACTIONS)[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function asText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function firstArray(...candidates: unknown[]): unknown[] | null {
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
  }
  return null;
}

// ---- debrief ----------------------------------------------------------------

export interface DebriefFacts {
  winner: string | null;
  domain: string | null;
  events: unknown[];
}

/**
 * The three result shapes that reach this route:
 *  - air-ground: `result.replay.{winner, events}`
 *  - space:      `result.{events, domain}`
 *  - legacy:     `{result: {winner, events}}` (the space shape plus a winner)
 * Returns null when no event array can be found, so the caller can answer 400
 * instead of sending the model an empty battle.
 */
export function normalizeDebrief(body: unknown): DebriefFacts | null {
  const outer = isRecord(body) ? body : {};
  const result = isRecord(outer.result) ? outer.result : outer;
  const replay = isRecord(result.replay) ? result.replay : {};
  const events = firstArray(replay.events, result.events, outer.events);
  if (!events) return null;
  return {
    winner: asText(replay.winner) ?? asText(result.winner),
    domain: asText(result.domain) ?? asText(replay.domain),
    events,
  };
}

// ---- commander --------------------------------------------------------------

export interface CommanderUnit {
  callsign: string;
  type: string | null;
  x: number;
  y: number;
  hp: number | null;
}

export interface CommanderContact {
  callsign: string | null;
  type: string | null;
  x: number;
  y: number;
}

export interface CommanderOrder {
  callsign: string;
  action: OrderAction;
  x?: number;
  y?: number;
  target: string | null;
}

export interface DroppedOrder {
  index: number;
  reason: string;
}

export interface CommanderInput {
  units: CommanderUnit[];
  detections: CommanderContact[];
  world: { width: number; height: number };
  droppedUnits: number;
  droppedDetections: number;
}

/** `pos: [x, y, alt]` is what the engine emits; `x`/`y` is the flat form. */
function positionOf(record: Record<string, unknown>): { x: number; y: number } | null {
  const pos = record.pos;
  if (Array.isArray(pos) && isFiniteNumber(pos[0]) && isFiniteNumber(pos[1])) {
    return { x: pos[0], y: pos[1] };
  }
  if (isFiniteNumber(record.x) && isFiniteNumber(record.y)) {
    return { x: record.x, y: record.y };
  }
  return null;
}

/**
 * Pull the red side and the contacts out of a request, in the shapes the
 * engine and the editor actually produce. Nothing is invented: a unit with no
 * usable position is dropped and counted, and a missing hp stays null rather
 * than defaulting to a number the model would believe.
 */
export function normalizeCommander(body: unknown): CommanderInput | null {
  if (!isRecord(body) || !isRecord(body.scenario)) return null;
  const scenario = body.scenario;
  const templates = isRecord(scenario.templates) ? scenario.templates : {};
  const world = isRecord(scenario.world) ? scenario.world : {};
  const width = isFiniteNumber(world.width) && world.width > 0 ? world.width : DEFAULT_WORLD.width;
  const height = isFiniteNumber(world.height) && world.height > 0 ? world.height : DEFAULT_WORLD.height;

  const units: CommanderUnit[] = [];
  let droppedUnits = 0;
  for (const raw of firstArray(scenario.platforms, scenario.units) ?? []) {
    if (!isRecord(raw)) {
      droppedUnits += 1;
      continue;
    }
    if (raw.side !== "red" && raw.side !== "blue") {
      droppedUnits += 1;
      continue;
    }
    if (raw.side !== "red") continue;
    const callsign = asText(raw.name) ?? asText(raw.callsign);
    const at = positionOf(raw);
    if (!callsign || !at || units.length >= MAX_UNITS) {
      droppedUnits += 1;
      continue;
    }
    const templateKey = asText(raw.template);
    const template = templateKey && isRecord(templates[templateKey]) ? templates[templateKey] : {};
    units.push({
      callsign,
      type: asText(raw.kind) ?? asText(raw.type) ?? asText(template.kind) ?? asText(template.type),
      x: at.x,
      y: at.y,
      hp: isFiniteNumber(raw.hp) ? raw.hp : isFiniteNumber(template.hp) ? template.hp : null,
    });
  }

  const detections: CommanderContact[] = [];
  let droppedDetections = 0;
  for (const raw of firstArray(body.detections) ?? []) {
    if (!isRecord(raw)) {
      droppedDetections += 1;
      continue;
    }
    const at = positionOf(raw);
    if (!at || detections.length >= MAX_DETECTIONS) {
      droppedDetections += 1;
      continue;
    }
    detections.push({
      callsign: asText(raw.callsign) ?? asText(raw.name),
      type: asText(raw.type) ?? asText(raw.kind),
      x: at.x,
      y: at.y,
    });
  }

  return { units, detections, world: { width, height }, droppedUnits, droppedDetections };
}

function orderProblem(entry: unknown, names: Set<string>, world: { width: number; height: number }): string | null {
  if (!isRecord(entry)) return "order is not an object";
  const callsign = asText(entry.callsign);
  if (!callsign) return "missing callsign";
  if (!names.has(callsign)) return `unknown callsign "${callsign}"`;
  if (!ORDER_ACTIONS.includes(entry.action as OrderAction)) {
    return `unknown action "${String(entry.action)}"`;
  }
  const hasX = entry.x !== undefined && entry.x !== null;
  const hasY = entry.y !== undefined && entry.y !== null;
  if (hasX !== hasY) return "x and y must be given together";
  if (hasX) {
    if (!isFiniteNumber(entry.x) || !isFiniteNumber(entry.y)) return "x and y must be finite numbers";
    if (entry.x < 0 || entry.x > world.width || entry.y < 0 || entry.y > world.height) {
      return `x/y (${entry.x}, ${entry.y}) is outside the ${world.width}x${world.height} km map`;
    }
  } else if (entry.action === "move_to" || entry.action === "retreat") {
    return `${entry.action} needs x and y`;
  }
  if (entry.target !== undefined && entry.target !== null && typeof entry.target !== "string") {
    return "target must be a string or null";
  }
  return null;
}

/**
 * Model output is untrusted input: an order only survives if it names a unit we
 * command, uses a known action, keeps its coordinates finite and on the map,
 * and carries a string or null target. Rejections are reported, not swallowed.
 */
export function validateOrders(
  raw: unknown,
  input: CommanderInput,
): { orders: CommanderOrder[]; dropped: DroppedOrder[] } {
  const names = new Set(input.units.map((unit) => unit.callsign));
  const orders: CommanderOrder[] = [];
  const dropped: DroppedOrder[] = [];
  const list = Array.isArray(raw) ? raw : [];
  list.forEach((entry, index) => {
    const reason = orderProblem(entry, names, input.world);
    if (reason) {
      dropped.push({ index, reason });
      return;
    }
    const record = entry as Record<string, unknown>;
    const order: CommanderOrder = {
      callsign: (record.callsign as string).trim(),
      action: record.action as OrderAction,
      target: asText(record.target),
    };
    if (isFiniteNumber(record.x) && isFiniteNumber(record.y)) {
      order.x = record.x;
      order.y = record.y;
    }
    orders.push(order);
  });
  return { orders, dropped };
}

// ---- routes -----------------------------------------------------------------

export const aiRoutes: Route[] = [
  {
    method: "GET",
    path: "/ai/health",
    handler: async ({ res }) => {
      const up = await llamaUp();
      send(res, 200, {
        ok: true,
        llama: up,
        model_url: process.env.LLAMA_URL || "http://localhost:8080",
      });
    },
  },
  {
    method: "POST",
    // { result } -> narrative of the battle. Only a trimmed slice of the event
    // log is sent so the prompt stays small (a 70B on CPU is slow).
    path: "/ai/debrief",
    handler: async ({ req, res }) => {
      const facts = normalizeDebrief(await readBody(req));
      if (!facts) {
        return send(res, 400, {
          error: "no event log in the request",
          field: "result.events",
          detail: "send result.replay.events (air-ground), result.events (space) or events",
        });
      }
      if (facts.events.length === 0) {
        return send(res, 400, {
          error: "the event log is empty",
          field: "result.events",
          detail: "a debrief needs at least one event",
        });
      }
      const slice = facts.events.slice(0, MAX_EVENTS);
      const summary = {
        winner: facts.winner,
        domain: facts.domain,
        event_count: facts.events.length,
      };
      const system =
        "You are a wargame analyst writing a short after-action report. Be factual, 3-5 sentences, plain text, no lists.";
      const user =
        `Battle result: ${JSON.stringify(summary)}` +
        `\nEvent log (first ${slice.length} of ${facts.events.length}):\n${JSON.stringify(slice)}` +
        `\nWrite the after-action report.`;
      try {
        const raw = await chatRaw({ system, user, maxTokens: 400 });
        const { reasoning, answer } = splitReasoning(raw);
        const report = answer.trim();
        if (!report) {
          return send(res, 502, {
            error: reasoning
              ? "the model never finished reasoning"
              : "the model returned an empty report",
            reason: "empty_report",
          });
        }
        send(res, 200, { report, ...summary });
      } catch (e: unknown) {
        send(res, 503, { error: "LLM unavailable", detail: (e as Error)?.message });
      }
    },
  },
  {
    method: "POST",
    // { scenario, detections } -> orders for the red side. `detections` are blue
    // contacts, e.g. [{ callsign: "Falcon-1", x: 120, y: 80, type: "fighter" }].
    // Orders are gameplay-level intents; the model's reasoning is returned so a
    // viewer can show it.
    path: "/ai/commander",
    handler: async ({ req, res }) => {
      const input = normalizeCommander(await readBody(req));
      if (!input) {
        return send(res, 400, { error: "missing scenario", field: "scenario" });
      }
      if (input.units.length === 0) {
        return send(res, 400, {
          error: "no red units to command",
          field: "scenario.platforms",
          detail: "a unit needs side \"red\", a name and a position",
        });
      }

      const { width, height } = input.world;
      const system =
        `You are the red-side commander in a 2D air/ground wargame on a ${width}x${height} km map. ` +
        'Reply with one JSON object: {"orders": [{"callsign": string, "action": "engage"|"move_to"|"retreat"|"hold", "x": number, "y": number, "target": string|null}]} ' +
        "Only order the units listed below, give x and y together, and keep them inside the map.";
      const user =
        `Your units:\n${JSON.stringify(input.units)}` +
        `\nDetected enemy contacts:\n${JSON.stringify(input.detections)}` +
        `\nGive your orders as JSON.`;

      try {
        const raw = await chatRaw({ system, user, temperature: 0.6, maxTokens: 1200 });
        const { reasoning } = splitReasoning(raw);
        let reply: unknown;
        try {
          reply = extractJson(raw);
        } catch (e: unknown) {
          return send(res, 502, {
            error: "the model reply was not JSON",
            reason: "invalid_json",
            detail: (e as Error)?.message,
          });
        }
        if (!isRecord(reply) || !Array.isArray(reply.orders)) {
          return send(res, 502, {
            error: "the model reply had no orders array",
            reason: "missing_orders",
          });
        }
        const proposed = reply.orders;
        const { orders, dropped } = validateOrders(proposed, input);
        if (proposed.length === 0) {
          return send(res, 502, {
            error: "the model returned no orders",
            reason: "empty_orders",
          });
        }
        if (orders.length === 0) {
          return send(res, 502, {
            error: "every order the model returned was invalid",
            reason: "all_orders_rejected",
            dropped,
          });
        }

        send(res, 200, {
          reasoning,
          orders,
          dropped: {
            orders: dropped,
            units: input.droppedUnits,
            detections: input.droppedDetections,
          },
        });
      } catch (e: unknown) {
        send(res, 503, { error: "LLM unavailable", detail: (e as Error)?.message });
      }
    },
  },
];
