# Wargaming Simulator

A local-first wargaming simulator with an optional AI advisor. The supported
runtime is the Electron desktop app; the same Next.js frontend and Node backend
also run as separate development processes in a browser tab. The simulation
engine is Python; the orchestration layer is a small Node/TypeScript HTTP
service; the AI features talk to any GGUF model through
[llama.cpp](https://github.com/ggerganov/llama.cpp).

## Features

- **Local-first** — no cloud, no accounts, no telemetry. Runs entirely on your machine.
- **Desktop first** — one command opens a native Electron window; a browser workflow exists for frontend development.
- **Pluggable AI advisor** — optional `/ai/debrief` and `/ai/commander` endpoints
  powered by any GGUF model via `llama-server`. Model path is picked through a
  native file dialog and persisted per-user (no hard-coded paths).
- **Stream-ready** — AI model lifecycle is managed from the in-app settings
  panel, so you can start/stop the model live without leaving the app.

## Stack

| Layer | Tech | Port |
| --- | --- | --- |
| Frontend | Next.js (React + TypeScript) | 3000 |
| Backend API | Node/TypeScript (`tsx`) → spawns Python | 3031 |
| Simulation engine | Python 3.9+ | — |
| Desktop shell | Electron | — |
| AI server | `llama-server` (llama.cpp) | 8080 |

## Prerequisites

- **Node.js 20+** and **npm** (CI runs Node 22)
- **Python 3.9+** on your `PATH` (or set `PYTHON_BIN` to override the binary name)
- **Electron** (installed via `npm install` — it's a dev dependency)
- **llama.cpp `llama-server`** on your `PATH` *(only if you want AI features)*

## Quick start

### Browser mode (development)

The desktop app is the supported runtime. Use this path when working on the
frontend: it runs the same code without Electron, so anything that needs the
desktop shell (the model file picker, navigation guards) is unavailable.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. The frontend talks to the backend at
`http://localhost:3031`, which you also need running:

```bash
cd mini-services/minisim-api
npm install
npm run dev
```

### Desktop mode

```bash
npm install
npm run desktop
```

This single command:

1. Spawns the backend on port 3031.
2. Spawns Next.js on port 3000.
3. Waits for both to respond.
4. Opens a native 1600×1000 window pointed at the app.
5. Kills everything cleanly when you close the window.

You do **not** need a browser tab or a `.env.local` file — `NEXT_PUBLIC_API_BASE`
is injected into the Next.js child process automatically.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PYTHON_BIN` | `python` (Windows) / `python3` (Unix) | Python interpreter used by the simulation backend |
| `NEXT_PUBLIC_API_BASE` | `http://localhost:3031` | Backend base URL injected into the frontend |
| `PORT` | `3031` | Backend port (the Host allow-list follows it) |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | UI origins allowed to call the backend |
| `ALLOWED_HOSTS` | loopback names for `PORT` | Override the accepted `Host` values |
| `MAX_CONCURRENT_RUNS` | `2` | Simulations allowed to run at once; the next request gets `429` |
| `RUN_TIMEOUT_MS` | `60000` | Wall clock before a run is killed |
| `LLAMA_URL` | `http://localhost:8080` | Base URL the backend uses for `llama-server` |
| `LLAMA_PORT` *(in code)* | `8080` | Port `llama-server` listens on — edit `electron/main.cjs` if you need to change it |

The constants that are not environment-tunable (body size, captured-output caps,
kill grace) are listed in
[PARAMETERS.md §2](PARAMETERS.md#backend-guards-and-limits). See
[ARCHITECTURE.md §6](ARCHITECTURE.md#6-trust-boundary-and-request-validation)
for what these guards protect against.

## Local AI integration

The backend exposes three AI endpoints that talk to a `llama-server` instance on
`http://localhost:8080`:

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/ai/health` | `GET` | Returns `{ "llama": true \| false }` — whether the model is reachable. |
| `/ai/debrief` | `POST` | Generates a post-battle debrief from the sim's result data. |
| `/ai/commander` | `POST` | Lets the AI act as a commander and issue orders. |

### Tested model

`DeepSeek-R1-Distill-Llama-70B-Q4_K_S.gguf` (~40 GB — needs ~48 GB VRAM or RAM).
Any GGUF model should work; smaller models (e.g. 7B/8B) are much faster to load.

### Setup (desktop app)

1. Launch the desktop app: `npm run desktop`.
2. Open the **AI Settings** panel in the UI.
3. Click **Select…** and pick your `.gguf` file. The path is saved to Electron's
   `userData` directory as `wargaming-ai-settings.json` — you only do this once.
4. Click **Start Server**. The status dot turns green when `llama-server`
   responds on `/health`.
5. The backend's `/ai/*` endpoints are now live.

You can also start the server manually:

```bash
llama-server -m /path/to/model.gguf --port 8080 --host 127.0.0.1
```

### Setup (browser mode)

Native file dialogs are Electron-only. In browser mode, start `llama-server`
manually as shown above and use the AI features directly — the backend will
detect it on `localhost:8080`.

### Architecture

```
┌────────────────────┐   IPC    ┌────────────────────┐
│  AISettings.tsx    │ ───────► │  preload.cjs       │
│  (renderer)        │          │  (contextBridge)   │
└────────────────────┘          └─────────┬──────────┘
                                          │ ipcRenderer.invoke
                                          ▼
                                ┌────────────────────┐
                                │  main.cjs          │
                                │  • file picker     │
                                │  • spawn llama-srv │
                                │  • health polling  │
                                └─────────┬──────────┘
                                          │ HTTP :8080
                                          ▼
                                ┌────────────────────┐
                                │  llama-server      │
                                │  (GGUF model)      │
                                └────────────────────┘

┌────────────────────┐   HTTP   ┌────────────────────┐
│  Sim frontend      │ ───────► │  minisim-api       │
│                    │  :3031   │  • /ai/health      │
│                    │          │  • /ai/debrief     │
│                    │          │  • /ai/commander   │
└────────────────────┘          └─────────┬──────────┘
                                          │ HTTP :8080
                                          ▼
                                ┌────────────────────┐
                                │  llama-server      │
                                └────────────────────┘
```

### Security notes

Desktop shell:

- `contextIsolation` is enabled and `nodeIntegration` is disabled in the
  BrowserWindow.
- The preload script exposes **only** the specific IPC channels listed above —
  no raw `fs` or `child_process` access from the renderer.
- A model path is only accepted if it is an existing `.gguf` file; the main
  process validates it (`electron/validate.cjs`) before spawning anything.
- Navigation away from the app is denied, and new windows are sent to the
  system browser instead of opening inside the app.
- Startup port cleanup only terminates processes whose command line belongs to
  this checkout (`electron/ports.cjs`), so a PostgreSQL or another project's dev
  server on a shared port is left alone.
- The embedded viewer accepts replay messages only from its parent window at
  the same origin, and replies to that origin rather than `"*"`.

Backend:

- Requests are checked for `Host`, `Origin` and `Content-Type` before any route
  runs. CORS headers alone would not stop a request from executing, which is why
  the values are rejected rather than merely not echoed back.
- Every scenario is validated against the versioned schema, and
  `scenario.plugins` is restricted to bundled plug-ins by id — a request cannot
  name an arbitrary Python file or module.
- Python runs are capped: at most `MAX_CONCURRENT_RUNS` at once, a wall-clock
  timeout, a cap on captured output, and a kill on client disconnect.
- No response carries a Python traceback.

The full list, with the reason for each rule, is in
[ARCHITECTURE.md §6](ARCHITECTURE.md#6-trust-boundary-and-request-validation).

## Project structure

```
.
├── electron/
│   ├── main.cjs              # Startup, IPC, llama-server lifecycle
│   ├── preload.cjs           # contextBridge surface for the renderer
│   ├── validate.cjs          # Pure guards (model path, navigation targets)
│   └── ports.cjs             # Port owners, and stopping only our own processes
├── mini-services/
│   └── minisim-api/
│       ├── index.ts          # Server wiring: guards, dispatch, startup sweep
│       ├── config.ts         # Port, hosts/origins, limits, paths, PYTHON_BIN
│       ├── http.ts           # Body reading, headers, error mapping
│       ├── runner.ts         # The Python child process and its limits
│       ├── routes/           # One module per endpoint group
│       ├── schema/           # Scenario validation (versioned, pure)
│       ├── presets.ts        # Editor presets (data only)
│       ├── guard.ts          # Host/Origin/content-type guards
│       ├── ai.ts             # llama.cpp client (/ai/*)
│       ├── minisim_pkg/      # The Python engine + bundled scenarios
│       └── *.py              # Entry scripts (run_scenario, verify_mission)
├── src/
│   ├── app/                  # Next.js app router pages
│   ├── components/
│   │   ├── editor/           # Editor sections (air/, space/, shared ui)
│   │   └── AISettings.tsx    # Model picker + llama-server controls
│   └── lib/                  # Store, API client, scenario shaping, types
├── public/                   # viewer.html and other static assets
├── tests/                    # JS suites, Python suites, golden baselines
└── .github/workflows/        # CI: npm run check
```

How the pieces fit together, and the rules that keep them apart, are in
[ARCHITECTURE.md §3](ARCHITECTURE.md#3-module-layout).

## Testing

One command runs everything CI runs:

```bash
npm run check        # typecheck -> lint -> JS tests -> Python tests
```

| Step | Command | Covers |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | `tsc --noEmit` over the frontend, backend and tests |
| Lint | `npm run lint` | `eslint .`, including `electron/` and `mini-services/` |
| JS tests | `npm run test:js` | Node's test runner over `tests/js/*.test.ts` (with `tsx`): scenario shaping, the schema, the request guards, the Python runner, the backend routes, Electron port handling |
| Python tests | `npm run test:py` | `pytest tests/`: engine invariants, golden baselines, entry scripts |

Python tests need `pytest`:

```bash
python -m pip install -r tests/requirements-dev.txt
```

The engine itself is standard-library only, so nothing else is required.

**Golden baselines.** `tests/golden/*.json` record what the engine produced for
the four bundled scenarios at seed 7. They are regression and parity baselines,
not physical validation: a pass means the output did not move, not that the
physics is right. If you change the engine on purpose, regenerate them
deliberately and say so in the pull request:

```bash
python tests/generate_golden.py
```

## Known limitations

The engine is deliberately abstract in several places: attrition, jamming,
damage and victory are parametric or heuristic rather than physical models, and
a handful of behaviours are known to be approximate or wrong (an armed-vs-unarmed
scenario can end at t = 0; fuel is charged for movement the map clamp cancels;
overhead satellites added in the editor are not passed to the engine). All of
them are listed, with the reason each is parked, in
[ARCHITECTURE.md §7](ARCHITECTURE.md#7-known-open-issues).

## Troubleshooting

**`/ai/health` returns `{ "llama": false }`**
`llama-server` isn't running or isn't on port 8080. Open the AI Settings panel
and check the status dot. If it's red, click **Start Server** and watch the
terminal for `[llama]` output.

**`llama-server` exits immediately after Start**
Usually a bad model path, a corrupt GGUF, or insufficient VRAM/RAM. Run
`llama-server -m <path>` manually in a terminal to see the real error.

**Model takes a long time to load**
70B Q4_K_S can take 30–120 seconds to load, especially from an external drive.
The app waits up to 120s before reporting failure — you'll see the yellow
"Starting" dot during this window.

**`spawn llama-server ENOENT`**
The binary isn't on your `PATH`. Add its directory to `PATH`, or edit
`startLlamaServer()` in `electron/main.cjs` to point at an absolute path.

**Backend fails to start in desktop mode**
Python isn't on `PATH`, or it's named differently. Set `PYTHON_BIN=python3.11`
(or similar) before running `npm run desktop`.

**Port 3000 / 3031 / 8080 already in use**
On startup the desktop app stops only processes whose command line belongs to
this checkout, so a foreign process holding one of these ports is left running
and the app will fail to bind. Stop that process yourself, or edit the port
constants in `electron/main.cjs` and `mini-services/minisim-api/config.ts`.

## Screenshots

<!-- Add screenshots here -->

## License

<!-- Add your license here -->

## Credits

Built with [Next.js](https://nextjs.org/), [Electron](https://www.electronjs.org/),
and [llama.cpp](https://github.com/ggerganov/llama.cpp).