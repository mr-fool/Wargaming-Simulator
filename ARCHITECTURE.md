# Architecture

This document describes the software architecture of Wargaming Simulator at the repository level. It focuses on application boundaries and developer orientation rather than domain-specific simulation algorithms.

## 1. System overview

The repository is organised as a multi-part application:

- **Frontend:** a Next.js/TypeScript application under `src/`.
- **Backend service:** a separate Node.js project under `mini-services/minisim-api/`.
- **Python engine:** bundled under `mini-services/minisim-api/minisim_pkg/`; the backend invokes it through the scripts `run_scenario.py` and `verify_mission.py`.
- **Desktop shell:** Electron integration under `electron/`.
- **Static assets:** files served by the frontend from `public/`.

The Electron desktop shell is the only runtime. It starts the backend and the Next.js dev server as child processes and loads the renderer in a BrowserWindow, so there is no standalone browser workflow to keep in step.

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

## 4. Runtime mode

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
Every issue from that audit, including S1, was fixed in the physics and
satellite passes (see "Fixed" below). The list stays so nobody re-discovers
them, and so any of them can be cited as a deliberate limitation instead of a
surprise.

Where a mechanism is described as heuristic, see the fidelity table in the
Phase 1 pull request for the classification of every physics, combat and sensor
mechanism (physics-based / reduced-order / heuristic).

### Fixed in the physics pass

| ID | Was | Now |
| --- | --- | --- |
| F1 | `winner()` counted *armed* units only and decided at once when one side had none, so a hand-built scenario could "finish" at t = 0. | A side wins only by destroying the armed strength of an opponent that had some; a one-sided scenario plays out to `end_time` and is decided on losses (`test_engine_models.py`). |
| F2 | `verify_mission` reported `within_budget: true` for a plan it could not afford, because it compared the budget with the dv *actually spent* (0 for an aborted burn). | `within_budget` compares the budget with `planned_dv_kms`, the dv every step asked for; `total_dv_kms` still reports what was spent. |
| F3 | `scenarioBuilder.spaceOrbit()` dropped `e`, `argp_deg` and `m_deg`, so an eccentric element set arrived in Python as a circle. | The `a_km` branch passes the whole element set through (`u_deg` is mapped to `m_deg` when the anomaly is missing). |
| F4 | Fuel was charged for movement the map clamp cancelled: a unit pinned on the world edge kept burning at cruise rate. | Fuel is charged for the ground distance actually covered; a pinned unit burns the loiter rate. |
| F5 | The remainder of a step after reaching a waypoint was not billed at all. | It is billed at the loiter rate. |
| F6 | Shots were a timer: `tof` came from the track position at fire time and resolution happened after `time += dt`, so a hit was not a lead solution and a moving target could not escape. | Rounds are `Missile` objects with lead-pursuit guidance, a proximity fuse and a finite motor time; they resolve when they arrive, and can miss because the target moved or outran them. |
| F7 | Overhead satellite tracks ignored comms range and went to every friendly unit with `comms_km > 0`. | A track is delivered only to friendly units within their own `comms_km` of the point under the satellite; with no listener the report is not passed on. |
| F8 | Conjunction screening only looked at pairs within a fixed `16 * dt + 2` km window, so a fast crossing pair could slip between steps. | The window is `relative speed × dt + conjunction_km`, the exact bound for the linear model `closest_approach()` assumes. |
| F9 | Debris fragments got independent random kicks, so the cloud carried momentum the collision never gave it. | Ejecta directions have their mean removed and are rescaled, so the fragments carry no net momentum and the requested RMS spread. |
| F10 | Template de-duplication only compared keys, so a third identical unit minted `mig-29-3` and the payload grew with every duplicate. | A template with identical content is reused wherever it already exists. |
| F11 | `Simulation.history` grew every step for every platform and the run path never read it. | Recording is behind `Simulation.record_history`; `run_scenario.py` turns it off. `render.py` (the plotting module) still gets it by default. |
| S1 | The editor wrote satellites to the top level of an air-ground scenario, but the engine read only `space.satellites`, so editor satellites never flew over, scanned or reported. The overhead model also raised `KeyError: 'origin'` when the block had no origin. | `scenario.overhead_spec()` merges a top-level `satellites` list into `space.satellites` by name and validates `space.origin` with a clear error. The editor now writes `space: {origin, satellites}`, keeping a loaded origin, and satellites created from one preset get their own plane and phase (`spreadOrbit()`). |

### Still open

Nothing from the Phase 1 audit. New issues found since are listed here as they
are found.

### How to use this list

- Anything here that gets fixed must update `tests/golden/` in the same commit
  and say so in the pull request.
