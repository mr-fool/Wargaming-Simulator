#!/usr/bin/env python3
"""Apply backend security fixes to index.ts. Idempotent."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "mini-services" / "minisim-api" / "index.ts"


class PatchError(Exception):
    pass


def replace_once(text, old, new, label):
    n = text.count(old)
    if n != 1:
        raise PatchError(f"{label}: expected 1 match, found {n}")
    return text.replace(old, new, 1)


def patch_index():
    t = INDEX.read_text(encoding="utf-8")
    if "MAX_BODY_BYTES" in t:
        print("[index.ts] already patched, skipping")
        return

    t = replace_once(
        t,
        'import { spawn, spawnSync } from "node:child_process";',
        'import { spawn } from "node:child_process";',
        "import",
    )

    t = replace_once(
        t,
        "const PORT = 3031;",
        'const PORT = 3031;\n'
        'const HOST = "127.0.0.1";\n'
        "const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MiB\n"
        "const ALLOWED_ORIGINS = (\n"
        '  process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000"\n'
        ")\n"
        '  .split(",")\n'
        "  .map((s) => s.trim())\n"
        "  .filter(Boolean);",
        "constants",
    )

    t = replace_once(
        t,
        '    "Content-Type": "application/json",\n'
        '    "Access-Control-Allow-Origin": "*",\n'
        '    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",\n'
        '    "Access-Control-Allow-Headers": "Content-Type",\n'
        "    ...headers,",
        '    "Content-Type": "application/json",\n'
        "    ...headers,",
        "send CORS",
    )

    old_read = (
        "function readBody(req): Promise<any> {\n"
        "  return new Promise((resolve, reject) => {\n"
        '    let buf = "";\n'
        '    req.on("data", (c) => (buf += c));\n'
        '    req.on("end", () => {\n'
        "      try { resolve(buf ? JSON.parse(buf) : {}); }\n"
        "      catch (e) { reject(e); }\n"
        "    });\n"
        '    req.on("error", reject);\n'
        "  });\n"
        "}"
    )
    new_read = (
        "class HttpError extends Error {\n"
        "  status: number;\n"
        "  constructor(status: number, message: string) {\n"
        "    super(message);\n"
        "    this.status = status;\n"
        "  }\n"
        "}\n"
        "\n"
        "function readBody(req): Promise<any> {\n"
        "  return new Promise((resolve, reject) => {\n"
        "    const chunks: Buffer[] = [];\n"
        "    let total = 0;\n"
        "    let settled = false;\n"
        "\n"
        "    const fail = (status: number, message: string) => {\n"
        "      if (settled) return;\n"
        "      settled = true;\n"
        "      reject(new HttpError(status, message));\n"
        "    };\n"
        "\n"
        '    req.on("data", (chunk: Buffer) => {\n'
        "      if (settled) return;\n"
        "      total += chunk.length;\n"
        "      if (total > MAX_BODY_BYTES) {\n"
        "        fail(413, `request body exceeds ${MAX_BODY_BYTES} bytes`);\n"
        "        req.resume();\n"
        "        return;\n"
        "      }\n"
        "      chunks.push(chunk);\n"
        "    });\n"
        "\n"
        '    req.on("end", () => {\n'
        "      if (settled) return;\n"
        "      settled = true;\n"
        '      const buf = Buffer.concat(chunks).toString("utf8");\n'
        "      try {\n"
        "        resolve(buf ? JSON.parse(buf) : {});\n"
        "      } catch {\n"
        '        reject(new HttpError(400, "invalid JSON body"));\n'
        "      }\n"
        "    });\n"
        "\n"
        '    req.on("error", (err) => {\n'
        "      if (settled) return;\n"
        "      settled = true;\n"
        "      reject(err);\n"
        "    });\n"
        "  });\n"
        "}"
    )
    t = replace_once(t, old_read, new_read, "readBody")

    old_run = (
        "function runPython(scriptPath: string, payload: any): { ok: boolean; stdout: string; stderr: string } {\n"
        "  const tmp = join(RUN_DIR, `payload_${Date.now()}_${Math.random().toString(36).slice(2)}.json`);\n"
        "  writeFileSync(tmp, JSON.stringify(payload));\n"
        '  const r = spawnSync(PYTHON_BIN, [scriptPath, tmp], { encoding: "utf8", timeout: 60000 });\n'
        "  try { unlinkSync(tmp); } catch { /* already gone */ }\n"
        '  const spawnErr = r.error ? `${r.error.name}: ${r.error.message}` : "";\n'
        "  return {\n"
        "    ok: r.status === 0,\n"
        '    stdout: r.stdout || "",\n'
        "    stderr: r.stderr || spawnErr,\n"
        "  };\n"
        "}"
    )
    new_run = (
        "type RunResult = { ok: boolean; stdout: string; stderr: string };\n"
        "\n"
        "async function runPython(scriptPath: string, payload: any): Promise<RunResult> {\n"
        "  const tmp = join(RUN_DIR, `payload_${Date.now()}_${Math.random().toString(36).slice(2)}.json`);\n"
        "  writeFileSync(tmp, JSON.stringify(payload));\n"
        "\n"
        "  return await new Promise<RunResult>((resolve) => {\n"
        '    let stdout = "";\n'
        '    let stderr = "";\n'
        "    let settled = false;\n"
        "    let timer: NodeJS.Timeout;\n"
        "\n"
        "    const finish = (result: RunResult) => {\n"
        "      if (settled) return;\n"
        "      settled = true;\n"
        "      clearTimeout(timer);\n"
        "      try { unlinkSync(tmp); } catch { /* already gone */ }\n"
        "      resolve(result);\n"
        "    };\n"
        "\n"
        "    const child = spawn(PYTHON_BIN, [scriptPath, tmp], {\n"
        '      stdio: ["ignore", "pipe", "pipe"],\n'
        "      windowsHide: true,\n"
        "    });\n"
        "\n"
        "    timer = setTimeout(() => {\n"
        "      try { child.kill(); } catch { /* already dead */ }\n"
        '      finish({ ok: false, stdout, stderr: stderr || "python timed out after 60000ms" });\n'
        "    }, 60000);\n"
        "\n"
        '    child.stdout?.on("data", (d: Buffer) => { stdout += d.toString("utf8"); });\n'
        '    child.stderr?.on("data", (d: Buffer) => { stderr += d.toString("utf8"); });\n'
        "\n"
        '    child.on("error", (err) => {\n'
        "      finish({ ok: false, stdout, stderr: stderr || `${err.name}: ${err.message}` });\n"
        "    });\n"
        "\n"
        '    child.on("close", (code) => {\n'
        "      finish({ ok: code === 0, stdout, stderr });\n"
        "    });\n"
        "  });\n"
        "}"
    )
    t = replace_once(t, old_run, new_run, "runPython")

    t = replace_once(
        t,
        'const server = createServer(async (req, res) => {\n'
        '  const url = new URL(req.url || "/", `http://localhost:${PORT}`);',
        'const server = createServer(async (req, res) => {\n'
        "  const origin = req.headers.origin;\n"
        "  if (origin && ALLOWED_ORIGINS.includes(origin)) {\n"
        '    res.setHeader("Access-Control-Allow-Origin", origin);\n'
        '    res.setHeader("Vary", "Origin");\n'
        "  }\n"
        '  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");\n'
        '  res.setHeader("Access-Control-Allow-Headers", "Content-Type");\n'
        "\n"
        '  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);',
        "CORS handler",
    )

    t = replace_once(
        t,
        'const r = runPython(join(__dirname, "verify_mission.py"), body);',
        'const r = await runPython(join(__dirname, "verify_mission.py"), body);',
        "await verify",
    )
    t = replace_once(
        t,
        'const r = runPython(join(__dirname, "run_scenario.py"), body);',
        'const r = await runPython(join(__dirname, "run_scenario.py"), body);',
        "await run",
    )

    t = replace_once(
        t,
        "  } catch (e: any) {\n"
        "    return send(res, 500, { error: e?.message || String(e) });\n"
        "  }\n"
        "});",
        "  } catch (e: any) {\n"
        "    if (e instanceof HttpError) return send(res, e.status, { error: e.message });\n"
        "    return send(res, 500, { error: e?.message || String(e) });\n"
        "  }\n"
        "});",
        "outer catch",
    )

    t = replace_once(
        t,
        "server.listen(PORT, () => {\n"
        "  console.log(`[minisim-api] listening on :${PORT}`);\n"
        "});",
        "server.listen(PORT, HOST, () => {\n"
        "  console.log(`[minisim-api] listening on ${HOST}:${PORT}`);\n"
        "});",
        "listen",
    )

    INDEX.write_text(t, encoding="utf-8")
    print("[index.ts] patched")


def main():
    if not INDEX.exists():
        sys.exit(f"ERROR: {INDEX} not found")
    try:
        patch_index()
    except PatchError as e:
        print(f"ERROR: {e}")
        print("index.ts was not modified.")
        return 1
    print("\nDone.")
    return 0


if __name__ == "__main__":
    sys.exit(main())