# Wargaming-Simulator — Agent Handoff

Repo: https://github.com/mr-fool/Wargaming-Simulator (main branch, latest commit pushed)

## Current working state

- Electron desktop app: `electron/main.cjs` + `electron/preload.cjs`
  - Spawns backend on :3031 and Next.js dev on :3000
  - Cleans ports 3000/3031/8080 on startup
  - Single-instance lock
  - Manages local `llama-server` on :8080 via IPC exposed as `window.electronAPI`
  - Persists GGUF path in Electron `userData/wargaming-ai-settings.json`
- UI:
  - `src/components/AISettings.tsx` renders inline in top bar next to Run, opens a modal to pick GGUF / start / stop llama-server
  - `src/app/page.tsx` imports AISettings default export and mounts it in header
  - `src/app/layout.tsx` no longer mounts AISettings
  - Header no longer shows the yellow "W" badge icon (removed from `page.tsx`)
- Backend:
  - `mini-services/minisim-api/index.ts` is the thin entry point; endpoints live in `routes/` (`/presets`, `/scenarios`, `/run`, `/verify-mission`, `/ai/health`, `/ai/debrief`, `/ai/commander`), validation in `schema/`, the Python child process in `runner.ts`
  - `mini-services/minisim-api/ai.ts` wraps llama-server `/health` and `/v1/chat/completions`
- Scenario builder:
  - `src/lib/scenarioBuilder.ts` exports `buildCurrentScenario`, `buildCurrentSpaceScenario`, `defaultPassTime`
  - Air-ground mode filters out intercept-only satellites and converts `a_km` -> `alt_km` to prevent `KeyError: 'a_km'`
- Viewer (`src/components/Viewer3D.tsx`):
  - Embeds `/public/viewer.html` in an iframe and posts `minisim-replay` messages.
  - Builds a **combined** replay shell containing BOTH:
    - `platforms` / `templates` / `frames` / `shots` / `events` for air/ground
    - `space.satellites` and mirrored top-level `sats` for space
  - Reads `spaceObjects`, `spaceStations`, `airUnits`, `scenarioName` from the store in addition to the `result` prop, so previews render before Run.
  - Air/ground units and satellites now render together in the same view (BATTLE AREA + ORBIT VIEW side by side); no tab switching required.
  - `toViewerOrbit` normalizes `alt_km` / `a_km` / missing `e` so globe math cannot NaN.
  - `postReplay` posts the combined shell for both domain results.
- Air/ground asset positioning:
  - Per-unit position is edited in `Editor.tsx` → POSITION & MOVEMENT → `X (km)` and `Y (km)` (world coordinates; default world is 300 x 200 km). Distance from battlefield center = `hypot(X - width/2, Y - height/2)`.
  - Default spawn position for a new asset added from the sidebar is hardcoded in `src/app/page.tsx` inside `addAsset`:
    `pos: [50 + Math.random() * 50, 30 + Math.random() * 30]`
  - To change default spawn distance from the battlefield, edit that `pos` calculation or move it into preset `defaults`.

## Constraints / decisions
- Electron-only supported runtime (browser mode deprecated), but keep Next.js/React as renderer.
- Local model: `DeepSeek-R1-Distill-Llama-70B-Q4_K_S.gguf` on external drive, served via `llama-server` (winget Vulkan build).
- Do NOT let the LLM perform orbital/radar physics math. Deterministic Python engine stays the calculator/verifier.
- LLM goal: "visual code / brain" compiler:
  - User picks template or types natural language describing an asset (e.g. drone) and custom parameters
  - LLM outputs schema-valid JSON matching the simulator's scenario/asset/mission-sequence format
  - UI previews/applies it; Python verifies/runs deterministically
  - Also supports debrief and commander modes using existing `/ai/*` endpoints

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
