# Wargaming-Simulator — Agent Handoff

Repo: https://github.com/mr-fool/Wargaming-Simulator (main branch, latest commit pushed)

## Current working state

- Electron desktop app: `electron/main.cjs` + `electron/preload.cjs` (+ `validate.cjs`, `ports.cjs`)
  - Spawns backend on :3031 and Next.js dev on :3000
  - Frees ports 3000/3031/8080 on startup, but **only** for processes whose command line belongs to this checkout (`electron/ports.cjs`); a foreign process holding one of those ports is left alone and the app fails to bind
  - Single-instance lock
  - Manages local `llama-server` on :8080 via IPC exposed as `window.electronAPI`
  - Persists GGUF path in Electron `userData/wargaming-ai-settings.json`; a path is only accepted if it is an existing `.gguf` file (`validate.cjs`)
- UI:
  - `src/components/AISettings.tsx` renders inline in the top bar next to Run and opens a modal to pick the GGUF / start / stop `llama-server`. It is mounted by `src/app/page.tsx` (the header), not by `src/app/layout.tsx`.
  - `src/app/page.tsx` also owns the scenario list, the Run action and the **Spawn dist** field; the logic behind them is in `src/lib/`.
- Backend:
  - `mini-services/minisim-api/index.ts` is the thin entry point; endpoints live in `routes/` (`/presets`, `/scenarios`, `/run`, `/verify-mission`, `/ai/health`, `/ai/debrief`, `/ai/commander`), validation in `schema/`, the Python child process in `runner.ts`, configuration in `config.ts`, request plumbing in `http.ts`, preset data in `presets.ts`
  - Request guards (`guard.ts`) reject a disallowed `Host`/`Origin` and a non-`application/json` POST **before** any route runs; CORS headers alone do not stop a request from executing
  - `scenario.plugins` is restricted to bundled plug-in ids; `/run` and `/verify-mission` cannot be pointed at an arbitrary Python file
  - Limits: `MAX_CONCURRENT_RUNS` (429 beyond), `RUN_TIMEOUT_MS` (504), stdout/stderr caps (502), body cap (413); the child is killed on timeout or client disconnect
  - On startup, `sweepOrphanedArtifacts()` deletes `tmp*.tmp` in `minisim_pkg/scenarios/` and `payload_*.json` in `runs/` older than an hour
  - `mini-services/minisim-api/ai.ts` wraps llama-server `/health` and `/v1/chat/completions`
- Scenario builder:
  - `src/lib/scenarioBuilder.ts` exports `buildCurrentScenario`, `buildCurrentSpaceScenario`, `defaultPassTime`
  - Air-ground mode filters out intercept-only satellites and converts `a_km` -> `alt_km` to prevent `KeyError: 'a_km'`
  - The air-ground builder writes satellites to `space: { origin, satellites }`, which is what the engine reads (`scenario.overhead_spec()`). A top-level `satellites` list (the older shape) is still accepted and merged by name. `OVERHEAD_ORIGIN` (35 N, 45 E) is used unless the loaded scenario sets `space.origin`; the schema requires an origin whenever there are satellites.
  - `spreadOrbit()` in `src/lib/assetFactory.ts` gives the n-th satellite created from one preset its own plane and phase, so a constellation is not a stack of identical orbits.
- Viewer (`src/components/Viewer3D.tsx`):
  - Embeds `public/viewer.html` (served at `/viewer.html`) in an iframe and posts `minisim-replay` messages; it accepts only messages from its parent at the same origin.
  - Builds a **combined** replay shell containing BOTH:
    - `platforms` / `templates` / `frames` / `shots` / `events` for air/ground
    - `space.satellites` and mirrored top-level `sats` for space
  - Reads `spaceObjects`, `spaceStations`, `airUnits`, `scenarioName` from the store in addition to the `result` prop, so previews render before Run.
  - Air/ground units and satellites now render together in the same view (BATTLE AREA + ORBIT VIEW side by side); no tab switching required.
  - `toViewerOrbit` normalizes `alt_km` / `a_km` / missing `e` so globe math cannot NaN.
  - `postReplay` posts the combined shell for both domain results.
- Air/ground asset positioning:
  - Per-unit position is edited in `src/components/editor/air/` (POSITION & MOVEMENT section) → `X (km)` and `Y (km)` (world coordinates; default world is 300 x 200 km). Distance from battlefield center = `hypot(X - width/2, Y - height/2)`.
  - New assets spawn at `spawnDistanceKm` from the battlefield centre (default 80 km) on a random bearing, clamped 2 km inside the map, facing the centre. The calculation is `spawnPoint()` in `src/lib/assetFactory.ts`; the distance is the **Spawn dist** field in the top bar (`src/app/page.tsx`, air-ground only).
  - To change the default, edit the `spawnDistanceKm` initial value in `page.tsx` or the preset `defaults`.

## Constraints / decisions
- The Electron desktop app is the only runtime: it spawns the backend and the Next.js dev server itself. There is no standalone browser workflow and no `dev`/`build`/`start` npm script. Keep Next.js/React as the renderer.
- Local model: `DeepSeek-R1-Distill-Llama-70B-Q4_K_S.gguf` on external drive, served via `llama-server` (winget Vulkan build).
- Do NOT let the LLM perform orbital/radar physics math. Deterministic Python engine stays the calculator/verifier.
- LLM goal: "visual code / brain" compiler:
  - User picks template or types natural language describing an asset (e.g. drone) and custom parameters
  - LLM outputs schema-valid JSON matching the simulator's scenario/asset/mission-sequence format
  - UI previews/applies it; Python verifies/runs deterministically
  - Also supports debrief and commander modes using existing `/ai/*` endpoints

## Commands

| What | Command |
| --- | --- |
| Everything CI runs | `npm run check` (typecheck -> lint -> JS tests -> Python tests) |
| Typecheck only | `npm run typecheck` |
| Lint (includes `electron/` and `mini-services/`) | `npm run lint` |
| JS tests | `npm run test:js` — Node's test runner over `tests/js/*.test.ts`; new test files must be added to the `test:js` script, because Node 20 does not expand globs there |
| Python tests | `npm run test:py` — needs `python -m pip install -r tests/requirements-dev.txt` |
| Regenerate golden baselines | `python tests/generate_golden.py` — only when the engine change is intended; say so in the PR |
| Desktop app | `npm run desktop` |

`tests/golden/*.json` are parity baselines (seed 7, all four bundled scenarios):
a pass means the output did not move, not that the physics is right.

## Known open issues

`F1`-`F11` and `S1` from the Phase 1 physics audit are **fixed**; the table in
[ARCHITECTURE.md §7](ARCHITECTURE.md#7-known-open-issues) says what changed and
which test covers each one. The section is still the first place to look before
touching engine maths, because every one of them moved the golden baselines.
Module boundaries and the reason for each layer are in
[ARCHITECTURE.md §3](ARCHITECTURE.md#3-module-layout); request guards and their
rationale are in §6.

## Next task
Wire the first end-to-end LLM "compile scenario/asset from prompt/template" feature into UI/backend, plus a Generate Debrief button calling `/ai/debrief` and displaying the report. Read current repo files before editing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
