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

**Single source of truth for simulation:** the Python engine under `mini-services/minisim-api/minisim_pkg/` is the only authoritative simulation. Frontend TypeScript code does request shaping (`scenarioBuilder.ts`) and preview/demo stand-ins (`engagementSim.ts`, `defaultAirDemo.ts`), never physics or engagement resolution that user-visible results depend on.

## 2. Repository map

| Path | Responsibility | Notes |
|---|---|---|
| `src/` | Frontend application source | Next.js/TypeScript application code. Inspect this directory for current route, component, and library names. |
| `src/lib/scenarioBuilder.ts` | Request shaping for `/run` and `/verify-mission` | Builds the scenario JSON from editor store state (domain selection, orbit normalization, template backfill). **Not simulation.** |
| `src/lib/engagementSim.ts` | Preview-only demo stand-in | Fake engagement used by `Viewer3D` only when a scenario has no air/ground units. Not authoritative. See top-of-file note. |
| `src/lib/defaultAirDemo.ts` | Preview-only default Overwatch demo data | Scenario data + frames for the demo above. Not authoritative. See top-of-file note. |
| `src/components/Viewer3D.tsx` | Replay viewer wrapper | Embeds `public/viewer.html` in an iframe, builds combined `minisim-replay-1` payloads for air/ground + space satellites, normalizes orbital elements, injects the default air demo when a space scenario has no air/ground units. |
| `public/` | Static assets | Frontend-served assets such as `viewer.html` and `logo.svg`. |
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