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

const OPEN_TAG = /<think\b[^>]*>/gi;
const CLOSE_TAG = /<\/think\s*>/gi;

/**
 * A tag inside a quoted JSON string is data, not a delimiter: a reply like
 * {"note":"</think"} must not be cut in half.
 */
function isQuotedTag(text: string, index: number, length: number): boolean {
  let before = index - 1;
  while (before >= 0 && /\s/.test(text[before])) before -= 1;
  let after = index + length;
  while (after < text.length && /\s/.test(text[after])) after += 1;
  return text[before] === '"' || text[after] === '"';
}

function firstUnquotedTag(pattern: RegExp, text: string): RegExpExecArray | null {
  pattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (!isQuotedTag(text, match.index, match[0].length)) return match;
  }
  return null;
}

/**
 * Split a raw reply into its reasoning and its answer.
 *
 * DeepSeek-R1-style models either emit a complete <think block with its closing
 * tag, or only the closing tag, because llama.cpp's chat template puts the
 * opening tag in the prompt and the reply starts inside the reasoning. Both
 * have to work, and a bare "think" must never match the tail of the closing
 * tag, so every pattern is anchored on the angle bracket.
 *
 * A tag quoted inside a JSON string is data, not a delimiter, so it is
 * skipped rather than ending the reasoning block.
 */
export function splitReasoning(raw: string): { reasoning: string; answer: string } {
  const text = typeof raw === "string" ? raw : "";
  const open = firstUnquotedTag(OPEN_TAG, text);
  const close = firstUnquotedTag(CLOSE_TAG, text);
  if (open && close && (close.index ?? 0) > (open.index ?? 0)) {
    const reasoning = text.slice((open.index ?? 0) + open[0].length, close.index);
    const answer = text.slice((close.index ?? 0) + close[0].length);
    return { reasoning: reasoning.trim(), answer: answer.trim() };
  }
  if (close) {
    const reasoning = text.slice(0, close.index);
    const answer = text.slice((close.index ?? 0) + close[0].length);
    return { reasoning: reasoning.trim(), answer: answer.trim() };
  }
  if (open) {
    // Unterminated: the model never stopped thinking, so there is no answer.
    return { reasoning: text.slice((open.index ?? 0) + open[0].length).trim(), answer: "" };
  }
  return { reasoning: "", answer: text.trim() };
}

/** Reply with the reasoning stripped out (final answer only). */
export async function chat(opts: ChatOpts): Promise<string> {
  return splitReasoning(await chatRaw(opts)).answer;
}

/**
 * Pull the first JSON object out of a model reply (fenced or bare).
 * Reasoning is removed first, so a schema quoted inside a reasoning block can
 * never be mistaken for the answer.
 */
export function extractJson(text: string): any {
  // A whole reply that is already one JSON value needs no reasoning split:
  // it may legitimately contain a reasoning tag inside a string.
  const whole = (typeof text === "string" ? text : "").trim();
  if (whole.startsWith("{")) {
    try {
      return JSON.parse(whole);
    } catch {
      // not a single object: fall through to the slice below
    }
  }
  const answer = splitReasoning(text).answer;
  const fence = answer.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : answer;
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
