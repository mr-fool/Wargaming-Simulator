# Wargaming Simulator

A local-first wargaming simulator with an optional AI advisor. Runs as a Next.js
web app in your browser, or as a native desktop app via Electron. The simulation
engine is Python; the orchestration layer is a small Node/TypeScript HTTP
service; the AI features talk to any GGUF model through
[llama.cpp](https://github.com/ggerganov/llama.cpp).

## Features

- **Local-first** — no cloud, no accounts, no telemetry. Runs entirely on your machine.
- **Desktop or browser** — one command for a native Electron window, one for a browser tab.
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

- **Node.js 18+** and **npm**
- **Python 3.9+** on your `PATH` (or set `PYTHON_BIN` to override the binary name)
- **Electron** (installed via `npm install` — it's a dev dependency)
- **llama.cpp `llama-server`** on your `PATH` *(only if you want AI features)*

## Quick start

### Browser mode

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
| `LLAMA_PORT` *(in code)* | `8080` | Port `llama-server` listens on — edit `electron/main.cjs` if you need to change it |

See [ARCHITECTURE.md](ARCHITECTURE.md#5-trust-boundary-and-request-validation)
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

- `contextIsolation` is enabled and `nodeIntegration` is disabled in the
  BrowserWindow.
- The preload script exposes **only** the specific IPC channels listed above —
  no raw `fs` or `child_process` access from the renderer.
- Model paths are read from disk in the main process, never trusted from the
  renderer without validation (`fs.existsSync` check before spawn).

## Project structure

```
.
├── electron/
│   ├── main.cjs              # Electron main process (spawns backend + Next + llama)
│   └── preload.cjs           # contextBridge surface for the renderer
├── mini-services/
│   └── minisim-api/
│       ├── index.ts          # Node/TS HTTP server entry (port 3031)
│       ├── config.ts         # Ports, limits, paths, PYTHON_BIN
│       ├── http.ts           # Body reading, headers, error mapping
│       ├── runner.ts         # The Python child process and its limits
│       ├── routes/           # One module per endpoint group
│       ├── schema/           # Scenario validation (versioned)
│       ├── presets.ts        # Editor presets (data only)
│       ├── guard.ts          # Host/Origin/content-type guards
│       ├── ai.ts             # llama.cpp client (/ai/*)
│       └── ...               # Python simulation plumbing
├── src/
│   ├── app/                  # Next.js app router pages
│   └── components/
│       └── AISettings.tsx    # Model picker + llama-server controls
├── package.json
└── README.md
```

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
Kill the stray process, or edit the port constants in `electron/main.cjs` and
`mini-services/minisim-api/config.ts`.

## Screenshots

<!-- Add screenshots here -->

## License

<!-- Add your license here -->

## Credits

Built with [Next.js](https://nextjs.org/), [Electron](https://www.electronjs.org/),
and [llama.cpp](https://github.com/ggerganov/llama.cpp).