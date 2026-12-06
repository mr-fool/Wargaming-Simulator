# Architecture

This document describes the software architecture of Wargaming Simulator at the repository level. It focuses on application boundaries and developer orientation rather than domain-specific simulation algorithms.

## 1. System overview

The repository is organised as a multi-part application:

- **Frontend:** a Next.js/TypeScript application under `src/`.
- **Backend service:** a separate Node.js project under `mini-services/minisim-api/`.
- **Python engine:** bundled under `mini-services/minisim-api/minisim_pkg/`; the backend invokes it through the scripts `run_scenario.py` and `verify_mission.py`.
- **Desktop shell:** Electron integration under `electron/`.
- **Static assets:** files served by the frontend from `public/`.

The browser and desktop experiences share the frontend application. Desktop mode adds the Electron shell; browser mode runs the frontend and backend as separate development processes.

## 2. Repository map

| Path | Responsibility | Notes |
|---|---|---|
| `src/` | Frontend application source | Next.js/TypeScript application code. Inspect this directory for current route, component, and library names. |
| `public/` | Static assets | Frontend-served assets such as images and other public files. |
| `electron/` | Desktop integration | Electron-related startup and packaging code. |
| `mini-services/minisim-api/` | Backend service | Separate Node.js project; coordinates requests that require the Python engine. Entry point: `index.ts`. |
| `mini-services/minisim-api/*.py` | Python entry scripts | `run_scenario.py` (runs), `verify_mission.py` (mission checks), `mission_ext.py` (shared engine extension used by both). |
| `mini-services/minisim-api/minisim_pkg/` | Python engine | Bundled copy of the minisim engine, plus bundled scenario files in `scenarios/`. |
| `package.json` | Root project manifest | Root scripts and dependencies. |
| `package-lock.json` | Root dependency lock | Reproducible npm dependency resolution for the root project. |
| `next.config.ts` | Next.js configuration | Framework configuration. |
| `tsconfig.json` | TypeScript configuration | TypeScript compiler settings. |
| `eslint.config.mjs` | Lint configuration | ESLint rules/configuration. |
| `postcss.config.mjs` | CSS processing configuration | PostCSS setup. |
| `ARCHITECTURE.md` | This document | High-level software map. |
| `PARAMETERS.md` | Configuration reference | Runtime settings, ports, backend endpoints, the Python process contract, and every scenario parameter set in the editor. |
| `README.md` | Getting started | Requirements, installation, running and troubleshooting. |

The file names in this table were checked against the source. Re-check them when the layout changes.

## 3. Runtime modes

### Browser development mode

The browser workflow uses two independently started processes:

1. The backend development process runs from `mini-services/minisim-api`.
2. The frontend development process runs from the repository root.
3. The user opens the frontend at `http://localhost:3000`.
4. The frontend communicates with the backend for work that requires the Python engine.

Both processes must remain available during a browser session.

### Desktop mode

The root `npm run desktop` command runs `electron electron/main.cjs`, which:

1. Starts the backend (`npx tsx index.ts` in `mini-services/minisim-api`) on port 3031, passing `PYTHON_BIN` through (`startBackend()`).
2. Starts the frontend (`npx next dev -p 3000`) with `NEXT_PUBLIC_API_BASE=http://localhost:3031` (`startNext()`).
3. Waits up to 30 seconds for the backend's `/health` endpoint. If it does not answer, startup continues; runs will fail until the backend is available.
4. Waits up to 90 seconds for the frontend. If it does not answer, the application quits.
5. Opens the window at `http://localhost:3000` (`createWindow()`).

Both child processes are stopped when the application exits. Consult `electron/main.cjs` before changing startup behaviour.

## 4. High-level request lifecycle

The documented application boundary can be represented as:

```text
User
  |
  v
Frontend (Next.js / TypeScript, src/)
  |
  v
Backend service (mini-services/minisim-api/)
  |
  v
Python engine
  |
  v
Backend response
  |
  v
Frontend presentation
```

Transport details, verified in source:

- Frontend → backend: HTTP with JSON bodies (`src/lib/api.ts`). The endpoint list is in `PARAMETERS.md`.
- Backend → Python: the request body is written to a temporary JSON file and the script is started with that file's path; the script prints one JSON object to standard output (`runPython()` in `index.ts`).
- Frontend → result display: the frontend passes results to the replay viewer (`public/viewer.html`, loaded in an iframe by `src/components/Viewer3D.tsx`) with `postMessage`.

Internal engine algorithms are outside the scope of this document.

## 5. Component responsibilities

### Frontend — `src/`

The frontend is responsible for the user-facing application: presenting screens, collecting user input, initiating application actions, and displaying returned information.

Main files: `src/app/page.tsx` (main screen and run/load actions), `src/components/` (`ProjectTree.tsx`, `Editor.tsx`, `Viewer3D.tsx`), `src/lib/` (`api.ts` backend calls, `store.ts` application state with Zustand, `scenarioBuilder.ts` request payload construction, `types.ts` shared types).

Loading and error states: the status line in the page header shows progress and errors. Backend errors are shown using the last part of the backend's `error` message.

When documenting individual frontend files, record:
- the route or UI area the file belongs to;
- whether it is a page, reusable component, hook, utility, or type definition;
- the data it receives and emits at the application boundary;
- any user-visible loading and error states.

### Backend — `mini-services/minisim-api/`

The backend is a separate Node.js service (entry point `index.ts`, started with `npm run dev`, which runs `tsx`). It listens on port 3031, locates Python through `PYTHON_BIN`, runs one Python process per `/run` or `/verify-mission` request, and returns failures as HTTP `500` with `{"error": ...}`. See `PARAMETERS.md` for endpoints and the process contract.

Current limitations, verified in source: request bodies are not validated before being passed to Python; Python's error output is returned to the frontend unchanged; responses allow requests from any origin (`Access-Control-Allow-Origin: *`) and there is no authentication, so the service should only be run on a trusted local machine; Python runs synchronously, so one request is handled at a time.

When documenting backend files, record:
- the service entry point;
- how it is started;
- how it locates the Python executable;
- how it reports process failures;
- the frontend-facing API contract, based on the actual route and validation code.

Do not document an endpoint, port, or payload shape unless it has been verified in source code.

### Python engine

The Python engine performs the computation delegated by the backend. Keep its software integration contract separate from domain-specific model details.

Verified integration facts: Python 3.9+, standard library only (no packages to install); executable selected by `PYTHON_BIN` (default `python` on Windows, `python3` elsewhere); JSON in (file path argument) and JSON out (standard output); a non-zero exit code is reported as a failure; 60-second time limit per request.

Useful general integration documentation includes:
- supported Python version;
- how the executable is selected (`PYTHON_BIN`);
- input/output serialization format, if verified;
- process exit and error handling;
- dependency installation requirements.

### Electron — `electron/`

Electron provides the desktop application integration (`electron/main.cjs`). The window runs with `contextIsolation: true` and `nodeIntegration: false`, and links that would open a new window to an `http`/`https` address are opened in the system browser instead. There is no packaging configuration yet; the desktop app runs from the source tree. Keep desktop-specific lifecycle, window configuration, and packaging instructions in this area of the documentation.

### Static assets — `public/`

The `public/` directory contains assets made available to the frontend, including `viewer.html` (the replay viewer, derived from the minisim engine's own viewer) and `logo.svg`. Document asset ownership and licensing when adding files.

## 6. Development commands

From the repository root:

```bash
npm install
npm run dev
```

For the backend, from `mini-services/minisim-api`:

```bash
npm install
npm run dev
```

For the desktop entry point, from the repository root:

```bash
npm run desktop
```

The root and backend are separate npm projects, so install dependencies in both locations.

## 7. Error boundaries and diagnostics

For maintainability, errors should be distinguishable by layer:

- **Frontend errors:** input/display issues and failed backend communication.
- **Backend errors:** request validation, process startup, and service-level failures.
- **Python process errors:** missing executable, non-zero exit, or invalid output.
- **Desktop errors:** Electron startup and window lifecycle problems.

Log enough information to diagnose a failure, but avoid logging secrets, personal data, or unnecessarily sensitive user input.

## 8. Safe documentation maintenance

When the implementation changes:

1. Verify directory and file names against the current branch.
2. Confirm the actual startup commands in `package.json` files.
3. Confirm environment-variable names and defaults in code.
4. Confirm API contracts from route handlers and their tests (there are no automated tests yet).
5. Keep software integration documentation separate from domain-model documentation.
6. Do not invent units, defaults, constraints, or behaviour that are not enforced by the implementation.
