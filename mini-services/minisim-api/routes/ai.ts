/** Local-model endpoints. The model is optional: every route degrades to 503. */
import { chat, chatRaw, llamaUp } from "../ai.js";
import { readBody, send } from "../http.js";
import type { Route } from "./types.js";

/** Pull the first JSON object out of a model reply (fenced or bare). */
function extractJsonSafe(text: string): unknown {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON object in model output");
  return JSON.parse(candidate.slice(start, end + 1));
}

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
      const body = (await readBody(req)) as { result?: { events?: unknown[]; winner?: unknown } };
      const events = Array.isArray(body?.result?.events) ? body.result.events : [];
      const slice = events.slice(0, 80);
      const system =
        "You are a wargame analyst writing a short after-action report. Be factual, 3-5 sentences, plain text, no lists.";
      const user =
        `Battle result: ${JSON.stringify({ winner: body?.result?.winner, event_count: events.length })}` +
        `\nEvent log (first 80):\n${JSON.stringify(slice)}\nWrite the after-action report.`;
      try {
        const report = await chat({ system, user, maxTokens: 400 });
        send(res, 200, { report });
      } catch (e: unknown) {
        send(res, 503, { error: "LLM unavailable", detail: (e as Error)?.message });
      }
    },
  },
  {
    method: "POST",
    // { scenario, detections } -> orders for the red side. `detections` are blue
    // contacts, e.g. [{ callsign: "Falcon-1", x: 120, y: 80, type: "fighter" }].
    // Orders are gameplay-level intents; DeepSeek-R1's  thinking block is passed
    // through untouched so a viewer can show the model reasoning.
    path: "/ai/commander",
    handler: async ({ req, res }) => {
      const body = (await readBody(req)) as {
        scenario?: { platforms?: Record<string, unknown>[]; units?: Record<string, unknown>[] };
        detections?: unknown[];
      };
      const scenario = body?.scenario;
      if (!scenario) return send(res, 400, { error: "missing scenario" });
      const detections = Array.isArray(body?.detections) ? body.detections : [];

      const redUnits = (scenario.platforms || scenario.units || [])
        .filter((u) => u.side === "red")
        .map((u) => ({
          callsign: u.name as string,
          type: u.kind,
          x: u.x,
          y: u.y,
          hp: u.hp,
        }));

      const system =
        'You are the red-side commander in a 2D air/ground wargame on a 300x200 km map. Reply with a JSON object: {"orders": [{"callsign": string, "action": "engage"|"move_to"|"retreat"|"hold", "x": number, "y": number, "target": string|null}]} Only order units listed below. Coordinates must be inside the map.';
      const user = `Your units:\n${JSON.stringify(redUnits)}\nDetected enemy contacts:\n${JSON.stringify(detections)}\nGive your orders as JSON.`;

      try {
        const raw = await chatRaw({ system, user, temperature: 0.6, maxTokens: 1200 });
        const think = (raw.match(/ thinking([\s\S]*?)<\/think>/)?.[1] || "").trim();
        let parsed: { orders?: unknown[] } | null = null;
        try {
          parsed = extractJsonSafe(raw) as { orders?: unknown[] };
        } catch {
          /* orders stay empty */
        }
        const orders = Array.isArray(parsed?.orders)
          ? (parsed.orders as Record<string, unknown>[])
          : [];
        const validNames = new Set(redUnits.map((u) => u.callsign));
        const clean = orders.filter((o) => validNames.has(o.callsign as string));
        send(res, 200, { reasoning: think, orders: clean });
      } catch (e: unknown) {
        send(res, 503, { error: "LLM unavailable", detail: (e as Error)?.message });
      }
    },
  },
];
