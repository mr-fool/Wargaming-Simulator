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

The project README indicates that the Python engine has no additional package-install step. If that changes, update this section to match the engine's actual dependency manifest.

Check your installed versions:

```bash
node --version
npm --version
python --version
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

The desktop command starts the application components and opens the desktop window.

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

Keep both development processes running while using the browser version.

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
├── electron/                    # Electron desktop integration
├── mini-services/
│   └── minisim-api/              # Backend service project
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

The currently documented environment override is:

| Variable | Purpose | Default |
|---|---|---|
| `PYTHON_BIN` | Executable name/path used when the backend needs to invoke Python. | `python` |

For example, in PowerShell, if your Python executable is exposed as `py`:

```powershell
$env:PYTHON_BIN = "py"
```

Set environment variables in the terminal/session used to start the backend.

## Troubleshooting

| Symptom | Check |
|---|---|
| The interface cannot reach the backend | Confirm the backend is running from `mini-services/minisim-api` with `npm run dev`. |
| The backend reports that Python cannot be started | Run `python --version`. If your executable has a different name, set `PYTHON_BIN` before starting the backend. |
| The page does not load | Confirm the frontend process is running from the repository root and use `http://localhost:3000`. |
| Some map or visual assets are missing | Check whether the asset requires an internet connection. The project README notes that some geographic outlines and fonts are downloaded at runtime. |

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
