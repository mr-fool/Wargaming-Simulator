/**
 * ai.ts — talks to a local llama.cpp server running your GGUF model.
 *
 * Start the model server first (one terminal, leave it running):
 *
 *   llama-server -m DeepSeek-R1-Distill-Llama-70B-Q4_K_S.gguf --port 8080
 *
 * Download llama.cpp from https://github.com/ggml-org/llama.cpp/releases
 * (or `brew install llama.cpp` / `winget install llama.cpp` if available).
 *
 * Override the address with:  $env:LLAMA_URL = "http://localhost:8080"
 */
export const LLAMA_URL = process.env.LLAMA_URL || "http://localhost:8080";

/** Quick check: is the model server reachable? */
export async function llamaUp(): Promise<boolean> {
  try {
    const r = await fetch(`${LLAMA_URL}/health`);
    return r.ok;
  } catch {
    return false;
  }
}

export interface ChatOpts {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Send a chat request. Returns the model's full raw reply (including the
 * <think>...</think> reasoning block that DeepSeek-R1-style models emit).
 */
export async function chatRaw(opts: ChatOpts): Promise<string> {
  const r = await fetch(`${LLAMA_URL}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
      temperature: opts.temperature ?? 0.3,
      max_tokens: opts.maxTokens ?? 1400,
      stream: false,
    }),
  });
  if (!r.ok) throw new Error(`llama-server returned ${r.status}`);
  const j: any = await r.json();
  return (j.choices?.[0]?.message?.content ?? "").trim();
}

/** Reply with the <think> reasoning stripped out (final answer only). */
export async function chat(opts: ChatOpts): Promise<string> {
  const raw = await chatRaw(opts);
  return raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

/** Pull the first JSON object out of a model reply (fenced or bare). */
export function extractJson(text: string): any {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON object in model output");
  return JSON.parse(candidate.slice(start, end + 1));
}

/**
 * Chat and parse the reply as JSON. Retries once with a stricter instruction
 * if the first reply doesn't parse. Throws if both attempts fail.
 */
export async function chatJson(opts: ChatOpts): Promise<any> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const user =
        attempt === 0
          ? opts.user
          : `${opts.user}\n\nIMPORTANT: your entire reply must be ONE JSON object. No prose, no markdown fences.`;
      return extractJson(await chat({ ...opts, user }));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}
