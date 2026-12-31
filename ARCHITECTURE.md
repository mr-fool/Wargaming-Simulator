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
| `electron/` | Desktop integration | `main.cjs` (startup, IPC, llama-server lifecycle), `validate.cjs` (pure guards), `ports.cjs` (listeners on a port, and stopping only the ones that belong to this checkout). |
| `src/components/Editor.tsx` | Editor panel entry | Chooses the domain section; the sections themselves live in `src/components/editor/` (`space/`, `air/`, and shared `ui.tsx`). |
| `src/lib/scenarioImport.ts` | Scenario file → editor state | Pure mapping used by `page.tsx` when a scenario is loaded, including catalogue references and preset identity. |
| `src/lib/assetFactory.ts` | Preset → new asset | Pure creation of a unit/satellite/station from a preset, including spawn geometry. |
| `mini-services/minisim-api/` | Backend service | Separate Node.js project; coordinates requests that require the Python engine. Entry point: `index.ts`. |
| `mini-services/minisim-api/index.ts` | Server wiring | Creates the HTTP server, applies the request guards, dispatches to a route, sweeps orphaned run artifacts at startup. No endpoint logic lives here. |
| `mini-services/minisim-api/config.ts` | Configuration | Port, bind address, allowed origins/hosts, engine limits, `PYTHON_BIN`, and every path derived from the service directory. |
| `mini-services/minisim-api/http.ts` | HTTP plumbing | `send`, `readBody` (size-capped), CORS/hardening headers, and the single error-to-response mapping. |
| `mini-services/minisim-api/runner.ts` | Python child process | Spawns the engine with a staged payload, enforces the concurrency cap, timeout, output limits and client-disconnect kill; classifies failures. Also owns the startup sweep for artifacts left by a hard kill. |
| `mini-services/minisim-api/routes/` | Endpoints | `health.ts`, `scenarios.ts`, `engine.ts`, `ai.ts` plus the route table and dispatcher in `index.ts`. Routes stay thin: read body, validate, call the runner. |
| `mini-services/minisim-api/presets.ts` | Editor presets | The unit/satellite templates the sidebar offers. Data only; the engine never reads it. |
| `mini-services/minisim-api/guard.ts` | Request guards | Host, Origin and content-type checks that run before any route. |
| `mini-services/minisim-api/ai.ts` | Local model client | llama.cpp `/health` and `/v1/chat/completions` wrapper. |
| `mini-services/minisim-api/schema.ts` | Scenario schema (import point) | Barrel that re-exports the versioned schema from `schema/`. |
| `mini-services/minisim-api/schema/` | Scenario schema (implementation) | `checker.ts` primitives, `limits.ts` bounds, `vocabulary.ts` names, `plugins.ts` allow-list, `units.ts`, `shared.ts`, `airGround.ts`, `space.ts`, `index.ts` request entry points. Pure functions; no I/O. |
| `mini-services/minisim-api/*.py` | Python entry scripts | `run_scenario.py` (runs), `verify_mission.py` (mission checks), `mission_ext.py` (shared engine extension used by both). |
| `mini-services/minisim-api/minisim_pkg/` | Python engine | Bundled copy of the minisim engine, plus bundled scenario files in `scenarios/`. |
| `tests/` | Test suites | `js/` (Node's test runner over TypeScript), `test_golden_scenarios.py` + `golden/` (parity baselines), `test_physics_invariants.py` (non-mutating engine checks), `test_invariants.py` (entry scripts, process hygiene), `_harness.py` (shared subprocess helper). `tests/requirements-dev.txt` declares `pytest`; the engine stays stdlib-only. |
| `tests/golden/` | Parity baselines | A digest of what the engine produced for the four bundled scenarios at seed 7. A pass means "the output did not move", not "the physics is right". Regenerate deliberately with `python tests/generate_golden.py`. |
| `.github/workflows/check.yml` | CI | Node 22 + Python 3.12, `npm ci` in both package roots, then `npm run check`. |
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

## 3. Module layout

The backend is layered so that each concern has one home. Requests flow down
this list and never skip a layer:

```text
index.ts        server, guards, dispatch, startup sweep
  routes/       one file per endpoint group; thin handlers
    schema.ts   validation of everything a client sends (pure)
    runner.ts   the only place a Python process is spawned
      *.py      run_scenario.py / verify_mission.py
        minisim_pkg/   the engine: the only simulation authority
```

Rules that keep the layers honest:

- `schema/` is pure. It inspects a parsed JSON value and returns issues with
  field paths. It never touches the filesystem, spawns a process, or rewrites
  a value it was given (the single exception is mapping allow-listed plug-in
  IDs onto their bundled paths).
- `runner.ts` is the only module that spawns Python, and it owns the limits
  (concurrency, timeout, output size) rather than the routes.
- Routes contain no simulation logic and no Python knowledge: they read a body,
  validate it, and hand it to the runner.
- `minisim_pkg/` is never imported by the TypeScript layer. It is a separate
  Python package, driven only through the two entry scripts.
- `minisim_pkg/plugins.py` stays generic on purpose: the plug-in allow-list is
  enforced at the API boundary (`schema/plugins.ts`), so bundling a new
  user-authored plug-in does not require changing the loader.

### The two `viewer.html` files

`public/viewer.html` and `mini-services/minisim-api/minisim_pkg/minisim/viewer.html`
are separate copies, and they are expected to differ:

- `public/viewer.html` is served by Next.js and embedded by
  `src/components/Viewer3D.tsx`. It is the app's viewer and receives
  `minisim-replay-1` messages from the parent window.
- `minisim_pkg/minisim/viewer.html` belongs to the bundled Python package and is
  opened by `minisim/gui.py` and `python -m minisim --replay` (its "Studio"
  link points at the package's own pages).

They share a common origin but have diverged deliberately (branding, navigation,
and the parent-message contract). Changing the replay payload format means
changing both; a change to one alone is a bug.

## 4. Runtime modes

### Browser development mode

This is a development workflow, not a supported runtime: it skips the Electron
shell, so the model file picker and the navigation guards do not exist. The
browser workflow uses two independently started processes:

1. The backend development process runs from `mini-services/minisim-api`.
2. The frontend development process runs from the repository root.
3. The user opens the frontend at `http://localhost:3000`.
4. The frontend communicates with the backend for work that requires the Python engine.

Both processes must remain available during a browser session.

### Desktop mode

The root `npm run desktop` command runs `electron electron/main.cjs`. It first
takes a single-instance lock and frees ports 3000, 3031 and 8080 — but only for
processes whose command line belongs to this checkout (`ports.cjs`). A foreign
process on one of those ports is left running, and the app reports the bind
failure instead of killing someone else's server. Then it:

1. Starts the backend (`npx tsx index.ts` in `mini-services/minisim-api`) on port 3031, passing `PYTHON_BIN` through (`startBackend()`).
2. Starts the frontend (`npx next dev -p 3000`) with `NEXT_PUBLIC_API_BASE=http://localhost:3031` (`startNext()`).
3. Waits up to 30 seconds for the backend's `/health` endpoint. If it does not answer, startup continues; runs will fail until the backend is available.
4. Waits up to 90 seconds for the frontend. If it does not answer, the application quits.
5. Opens the window at `http://localhost:3000` (`createWindow()`).

Both child processes are stopped when the application exits. Consult `electron/main.cjs` before changing startup behaviour.

## 5. High-level request lifecycle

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

## 6. Trust boundary and request validation

The backend listens on `127.0.0.1:3031` only and has no authentication. Its
threat model is therefore "another page in the user's browser, or another local
process, is talking to it" — not a remote attacker.

Request guards (`mini-services/minisim-api/guard.ts`) run before any route:

| Guard | Rejects | Why |
| --- | --- | --- |
| `Host` must be a loopback name for the configured port | 403 `bad_host` | Blocks DNS rebinding: a hostile page resolving its own domain to `127.0.0.1` still sends its own name in `Host`. |
| `Origin`, when present, must be an allowed UI origin | 403 `bad_origin` | CORS headers only hide the *response*; the request would still spawn Python. |
| `POST`/`PUT`/`PATCH` require `Content-Type: application/json` | 415 `unsupported_media_type` | A cross-site form or `text/plain` fetch cannot reach the JSON routes. |

Requests without an `Origin` (curl, Node, the Electron main process) are
accepted: they are not browser-driven and cannot be triggered by a web page.

The scenario schema (`mini-services/minisim-api/schema.ts`, version `1`,
reported by `/health`) is the single definition of what `/run` and
`/verify-mission` accept. `schema.ts` is the import point; the checks live in
`schema/`, split by concern. It checks types, finite numbers, ranges, unit counts,
duplicate names, known behaviors, template references, mission steps and the
`end_time / dt` budget. Rejections are structured:

```json
{ "error": "scenario failed validation", "code": "invalid_scenario",
  "issues": [{ "path": "scenario.platforms[1].pos[0]", "code": "type",
               "message": "must be a finite number" }] }
```

`scenario.plugins` is an allow-list. A scenario may name a bundled plug-in by ID
(`"escort_mission"`) or by its bundled path (`"../plugins/escort.py"`); the ID is
rewritten to the canonical path before Python sees it, and every other value —
absolute paths, traversal, module names — is refused. Behaviors and output types
introduced by a plug-in are only accepted when that plug-in is listed. Without
this, `/run` would execute any Python file the client named.

Process limits keep one request from pinning the machine: at most
`MAX_CONCURRENT_RUNS` Python processes (the next request gets a 429), a
`RUN_TIMEOUT_MS` wall clock, and caps on captured stdout/stderr. A run is killed
when it times out or when the client disconnects; the engine's staged payload is
removed on `SIGTERM` (`run_scenario.py`). A hard `SIGKILL` cannot be caught, so
`runner.ts` also sweeps leftover `tmp*.tmp` (staged scenarios) and
`payload_*.json` (staged requests) older than an hour when the service starts.

Python tracebacks are never returned to a client. Failures are logged server
side; the response carries at most a one-line `SomeError: message`.

On the desktop side (`electron/validate.cjs`, `electron/ports.cjs`): the model path must be an
absolute, existing `.gguf` file, the window may only navigate to the app origin,
new windows are denied (external links go to the browser), and startup port
cleanup only terminates processes whose command line belongs to this checkout.
The embedded viewer (`public/viewer.html`) only accepts replay messages from its
parent window at the same origin, and replies to that origin rather than `"*"`.

## 7. Known open issues

Reported during the Phase 1 physics audit and the Phase 3 structure review.
**None of these are fixed**: each one changes simulation output, the scenario
contract, or both, so they wait for a decision rather than riding along with a
refactor. They are listed here so nobody re-discovers them, and so any of them
can be cited as a deliberate limitation instead of a surprise.

Where a mechanism is described as heuristic, see the fidelity table in the
Phase 1 pull request for the classification of every physics, combat and sensor
mechanism (physics-based / reduced-order / heuristic).

### Engine behaviour

| ID | Issue | Effect |
| --- | --- | --- |
| F1 | `Simulation.winner()` counts *armed* units only, and decides at once when one side has none. | A scenario with armed units on one side (or none at all) ends at t = 0 with a winner or a draw. Bundled scenarios are unaffected; a hand-built one can "finish" before it starts. |
| F2 | `verify_mission` reports `within_budget: true` for a plan it could not afford. | `within_budget` is computed from fuel actually spent and the engine aborts unaffordable burns, so it is `true` even when the plan failed. `ok: false` is the reliable signal. Pinned by `test_verify_mission_reports_an_unaffordable_plan`. |
| F4 | Fuel is charged for movement the map clamp cancels. | A unit pinned on the world boundary keeps burning at cruise rate. Reproduced with a drone ordered outside the map: it sat at x = 300 and lost fuel for four intervals. |
| F5 | The remainder of a step after reaching a waypoint is not billed as loiter. | Slightly optimistic fuel use at the end of a leg. |
| F6 | Scheduled shots resolve after `time += dt`. | The hit is applied and logged at the end of the step, while `tof` was computed from the track position at fire time: a hit is not a true lead solution. Matches what PARAMETERS.md says, so it is documented rather than wrong. |
| F7 | Overhead satellite tracks ignore comms range. | A track goes to every friendly unit with `comms_km > 0`, unlike the air/ground comms rule which checks the distance. |
| F8 | Conjunction screening only sees pairs within `16*dt + 2 km` of each other at some step. | With `dt = 10` that is a ~170 km window, so a fast high-crossing pair can slip through between steps. |
| F9 | Debris fragments are not momentum-conserving. | Eight fragments get a random dV (sigma 0.15 km/s) instead of an ejecta model. |
| F11 | `Simulation.history` grows every step for every platform and is never read by the run path. | Memory growth only; nothing is exposed in the replay. Do not delete it: `render.py` (the plotting module) does read it. |

### Frontend behaviour

| ID | Issue | Effect |
| --- | --- | --- |
| F3 | `scenarioBuilder.spaceOrbit()` drops `e`, `argp_deg` and `m_deg` when the orbit is given as an element set (`a_km`). | An eccentric orbit silently becomes circular on its way to Python. Pinned as-is by the frontend test and flagged rather than changed. |
| F10 | Template de-duplication skips existing keys. | A third unit whose template matches `mig-29-2` still gets `mig-29-3`; the payload only grows. |

### Multi-domain link

| ID | Issue | Effect |
| --- | --- | --- |
| S1 | The editor writes satellites to the top level of an air-ground scenario (`satellites`, `stations`), but the engine reads them from `space.satellites` (`scenario.py` line 76 -> `Overhead(data["space"], sim)` -> `overhead.py`). | Satellites added in the UI are not seen by the engine: they do not fly over, scan, or report. A scenario file that already carries a `space` block keeps working (the block survives the merge), but the editor's satellite list is not written into it. The overhead path also requires `space.origin`; without it `overhead.py` raises `KeyError: 'origin'`. |

### How to use this list

- If you want the simulator to stay a fast, abstract wargame, label these as
  intended and keep the docs saying so.
- If you want physical credibility, F1, F4, F6 and S1 change results and need
  golden baselines regenerated; F9 and F11 need new models, not fixes.
- Anything here that gets fixed must update `tests/golden/` in the same commit
  and say so in the pull request.
