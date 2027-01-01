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
 * Mark every character that sits inside a JSON string literal, so a tag quoted
 * in data -- {"note":"</think"} -- is never read as a delimiter. A quote only
 * opens a string inside {...} or [...], so quotes in prose are ignored.
 */
function stringMask(text: string): boolean[] {
  const mask = new Array<boolean>(text.length).fill(false);
  let inString = false;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      mask[i] = true;
      if (ch === "\\") {
        if (i + 1 < text.length) {
          mask[i + 1] = true;
          i += 1;
        }
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"' && depth > 0) {
      inString = true;
      mask[i] = true;
      continue;
    }
    if (ch === "{" || ch === "[") depth += 1;
    else if ((ch === "}" || ch === "]") && depth > 0) depth -= 1;
  }
  return mask;
}

function tagIsData(text: string, mask: boolean[], index: number, length: number): boolean {
  for (let i = index; i < index + length; i += 1) {
    if (mask[i]) return true;
  }
  // Also treat a tag wedged between quotes as data.
  let before = index - 1;
  while (before >= 0 && /\s/.test(text[before])) before -= 1;
  let after = index + length;
  while (after < text.length && /\s/.test(text[after])) after += 1;
  return text[before] === '"' || text[after] === '"';
}

/** Every match of a tag that is not quoted data. */
function unquotedTags(pattern: RegExp, text: string, mask: boolean[]): RegExpExecArray[] {
  const found: RegExpExecArray[] = [];
  pattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (!tagIsData(text, mask, match.index, match[0].length)) found.push(match);
  }
  return found;
}

/**
 * Split a raw reply into its reasoning and its answer.
 *
 * DeepSeek-R1-style models either emit complete reasoning blocks, or only the
 * closing tag, because llama.cpp's chat template puts the opening tag in the
 * prompt and the reply starts inside the reasoning. Every complete block is
 * removed from the answer, so repeated blocks cannot leak their text through.
 */
export function splitReasoning(raw: string): { reasoning: string; answer: string } {
  const text = typeof raw === "string" ? raw : "";
  const mask = stringMask(text);
  const opens = unquotedTags(OPEN_TAG, text, mask);
  const closes = unquotedTags(CLOSE_TAG, text, mask);

  const blocks: { start: number; end: number; body: string }[] = [];
  let cursor = 0;
  for (const open of opens) {
    if (open.index < cursor) continue;
    const close = closes.find((candidate) => candidate.index > open.index);
    if (!close) break;
    blocks.push({
      start: open.index,
      end: close.index + close[0].length,
      body: text.slice(open.index + open[0].length, close.index),
    });
    cursor = close.index + close[0].length;
  }

  if (blocks.length > 0) {
    // A block left open after the last complete one is still reasoning, not
    // part of the answer: <think>one</think><think>two must not answer with
    // "<think>two".
    const trailing = opens.find((open) => open.index >= cursor);
    const end = trailing ? trailing.index : text.length;
    let answer = "";
    let at = 0;
    for (const block of blocks) {
      answer += text.slice(at, block.start);
      at = block.end;
    }
    answer += text.slice(at, end);
    const parts = blocks.map((block) => block.body.trim());
    if (trailing) parts.push(text.slice(trailing.index + trailing[0].length).trim());
    const reasoning = parts.filter((body) => body !== "").join("\n");
    return { reasoning: reasoning.trim(), answer: answer.trim() };
  }

  if (closes.length > 0) {
    const close = closes[0];
    return {
      reasoning: text.slice(0, close.index).trim(),
      answer: text.slice(close.index + close[0].length).trim(),
    };
  }
  if (opens.length > 0) {
    const open = opens[0];
    return { reasoning: text.slice(open.index + open[0].length).trim(), answer: "" };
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
