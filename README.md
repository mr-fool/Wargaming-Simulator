# MiniSim

MiniSim is a desktop/web application with a browser-based interface and a Python simulation engine. The repository includes a Next.js/TypeScript frontend, an Electron desktop wrapper, and a separate backend service that launches the Python engine.

> **Scope and limitations:** MiniSim is an experimental, simplified simulation project. Its output should be treated as illustrative software output, not as validated real-world analysis or operational guidance. Do not use it to make real-world safety, security, or operational decisions.

## Contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Run the application](#run-the-application)
- [Application workflow](#application-workflow)
- [Repository layout](#repository-layout)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)

## Requirements

- Node.js 20 or later
- Python 3.9 or later
- npm (included with Node.js)

No Python packages need to be installed. The scripts the backend runs (`run_scenario.py`, `verify_mission.py`, `mission_ext.py`) and the engine modules they load use only the Python standard library. The bundled engine also contains optional chart and GIF export code that needs `numpy` and `matplotlib`, but the application does not call it. If that changes, update this section.

Check your installed versions:

```bash
node --version
npm --version
python --version     # Windows
python3 --version    # macOS / Linux
```

On Windows, make sure Python is added to `PATH` during installation.

## Installation

Run these commands from the repository root:

```bash
npm install
cd mini-services/minisim-api
npm install
cd ../..
```

This installs the root application dependencies and the backend service dependencies.

## Run the application

### Desktop mode

From the repository root:

```bash
npm run desktop
```

The desktop command (`electron/main.cjs`) starts the backend on port 3031 and the frontend on port 3000, waits for both to respond, and then opens the desktop window. If the backend does not respond within 30 seconds, the window still opens, but runs will fail until Python is available.

### Browser mode

Use two terminal windows.

**Terminal 1 — backend service**

```bash
cd mini-services/minisim-api
npm run dev
```

**Terminal 2 — frontend**

From the repository root:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

The backend listens on `http://localhost:3031`. Keep both development processes running while using the browser version.

## Application workflow

At a high level, the application workflow is:

1. Open the application.
2. Choose an available example or create a new workspace.
3. Review and edit the information exposed by the interface.
4. Submit a run request.
5. Review the returned result in the application.

The exact fields and domain-specific behaviour are intentionally not specified in this general software guide. See `PARAMETERS.md` for the supported application/runtime configuration conventions.

## Repository layout

```text
.
├── electron/                    # Electron desktop integration (main.cjs)
├── mini-services/
│   └── minisim-api/              # Backend service project (entry point: index.ts)
├── public/                      # Static frontend assets
├── src/                         # Frontend application source
├── ARCHITECTURE.md              # Software structure and component boundaries
├── PARAMETERS.md                # General application/runtime configuration
├── package.json                 # Root scripts and dependencies
├── package-lock.json            # Root dependency lockfile
├── next.config.ts               # Next.js configuration
├── tsconfig.json                # TypeScript configuration
├── eslint.config.mjs             # ESLint configuration
└── postcss.config.mjs            # PostCSS configuration
```

This is the repository-level map. Consult the source tree for the current implementation-level file names; avoid relying on stale file lists in documentation.

## Configuration

| Variable | Purpose | Default | Defined in |
|---|---|---|---|
| `PYTHON_BIN` | Executable name/path used when the backend needs to invoke Python. | `python` on Windows, `python3` on macOS/Linux | `mini-services/minisim-api/index.ts` (`PYTHON_BIN`) |
| `NEXT_PUBLIC_API_BASE` | Address the frontend uses to reach the backend. | `http://localhost:3031` | `src/lib/api.ts` (`BASE`) |

The ports themselves are fixed in code: the backend uses 3031 (`PORT` in `index.ts`) and the frontend scripts use 3000 (`package.json`). Neither can be changed with an environment variable.

For example, in PowerShell, if your Python executable is exposed as `py`:

```powershell
$env:PYTHON_BIN = "py"
```

Set `PYTHON_BIN` in the terminal/session used to start the backend (or `npm run desktop`). `NEXT_PUBLIC_API_BASE` is read when the frontend starts; set it in that session or in a `.env.local` file at the repository root. Desktop mode sets it automatically.

## Troubleshooting

| Symptom | Check |
|---|---|
| The interface cannot reach the backend | Confirm the backend is running from `mini-services/minisim-api` with `npm run dev`. Opening `http://localhost:3031/health` should return `{"ok": true, ...}`. |
| The backend reports that Python cannot be started | Run `python --version` (Windows) or `python3 --version` (macOS/Linux). If your executable has a different name, set `PYTHON_BIN` before starting the backend. |
| The page does not load | Confirm the frontend process is running from the repository root and use `http://localhost:3000`. |
| Some map or visual assets are missing | Three things are downloaded from the internet: the fonts (Google Fonts, in `src/app/layout.tsx` and `public/viewer.html`) and the two libraries that draw the globe (D3 and TopoJSON from cdnjs, in `public/viewer.html`). The land outline data itself is built into `public/viewer.html`. |

## Documentation

- `ARCHITECTURE.md` — application components, responsibilities, and the high-level request lifecycle.
- `PARAMETERS.md` — general runtime configuration, data conventions, and documentation rules for application fields.

## Contributing to the documentation

When adding or changing a documented setting:

1. Confirm it exists in the current source code.
2. Record its exact name and accepted type.
3. State its default only when the code defines one.
4. State units only when the implementation defines or consistently enforces them.
5. Explain validation and error behaviour.
6. Include a safe, non-operational example where useful.

Do not infer defaults, units, or validation rules from a UI label alone.
