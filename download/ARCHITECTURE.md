# Wargaming Simulator — Code Guide

This guide explains where everything lives and how the pieces connect, so you can maintain and extend the codebase with confidence.

## The 30-second mental model

```
User clicks Run
       |
       v
  page.tsx  ──builds JSON──>  scenarioBuilder.ts
       |                            |
       |  fetch POST /run           |
       v                            v
  api.ts  ──HTTP──>  Backend (mini-services/minisim-api/index.ts :3031)
                          |
                          |  spawnSync("python", run_scenario.py)
                          v
                     minisim Python engine (minisim_pkg/)
                          |
                          |  returns replay JSON
                          v
                     Backend sends JSON back
       |
       v
  page.tsx stores result in Zustand store
       |
       v
  Viewer3D.tsx  ──postMessage──>  public/viewer.html (iframe)
                                     |
                                     v
                                Original minisim Replay engine
                                renders terrain + units + globe
```

## File-by-file guide

### Frontend (Next.js + React + TypeScript)

All under `src/`:

| File | What it does | When to edit |
|---|---|---|
| `app/page.tsx` | **Main page.** Three-panel layout, Run button, Enter key handler, scenario loading, new-scenario button. | Change layout, add toolbar buttons, change default scenario. |
| `app/layout.tsx` | HTML shell, dark theme, page title. | Change title or global fonts. |
| `app/globals.css` | AFSIM dark color palette, utility classes (`.input-dark`, `.grid-bg`, `.scroll-thin`). | Change colors or add global styles. |
| `lib/store.ts` | **Zustand store.** Holds all editor state: units, satellites, stations, selected item, run result. | Add new state fields (e.g. a new unit type). |
| `lib/api.ts` | HTTP client. Talks to the backend on port 3031. Supports both Caddy (sandbox) and direct (local) modes. | Change API endpoints or error handling. |
| `lib/types.ts` | Shared TypeScript types. | Add new types when adding features. |
| `lib/scenarioBuilder.ts` | Converts editor state → minisim scenario JSON. **This is what the backend actually runs.** | Change how units are serialized. |
| `components/ProjectTree.tsx` | Left panel: scenario list, unit tree, Add Asset buttons, New Scenario buttons. | Add presets, change tree layout. |
| `components/Editor.tsx` | Right panel: forms for editing units/satellites/stations. Includes Verify Mission. | Add editable fields, change form layout. |
| `components/Viewer3D.tsx` | Center panel: iframe that loads `/viewer.html` and sends it replay data via postMessage. | Change how replay data is fed to the viewer. |

### The 3D Viewer (public/viewer.html)

This is the **original minisim Replay.html** from the GitHub repo, with two small additions:
1. A `postMessage` listener at the bottom (listens for `{type: "minisim-replay", data: ...}`)
2. A terrain style dropdown (LiDAR / Natural / Wireframe) in the legend

**Do not rewrite this file.** It's 900 lines of self-contained JavaScript that works. If you need to change the 3D rendering, search for:
- `buildMesh` — terrain grid generation and coloring (line ~449)
- `drawTerrain` — renders the terrain cells (line ~485)
- `drawUnit` — renders a single unit icon (line ~510)
- `drawActivity` — draws comms links, detections, shots (line ~540)
- `drawGlobe` — renders the orbit view (line ~630)
- `lidarColor` — the LiDAR elevation gradient function (line ~432)

### Backend (mini-services/minisim-api/)

| File | What it does |
|---|---|
| `index.ts` | Bun/Node HTTP server on port 3031. Routes: `/scenarios`, `/presets`, `/run`, `/verify-mission`, `/health`. Shells out to Python for simulation. |
| `verify_mission.py` | Wraps `minisim.space.plan_mission`. Returns PASS/FAIL + delta-V breakdown. |
| `run_scenario.py` | Wraps `minisim.scenario.load` (air-ground) and `minisim.space.load_space` (space). Returns replay JSON. |
| `minisim_pkg/` | The entire minisim Python package, bundled. **Do not edit.** |

### Desktop Launcher (electron/main.cjs)

Starts the backend + Next.js as child processes, waits for both to be ready, then opens a native window. If you need to change the window size or startup behavior, edit this file.

### Presets (unit templates)

Defined in `mini-services/minisim-api/index.ts` as the `PRESETS` constant. Each preset has:
- `label` — display name (e.g. "MiG-29 Fulcrum")
- `type` — "air", "ground", "space", or "space-ground"
- `template` — the minisim JSON template (sensors, weapons, comms_km, hp, etc.)
- `defaults` — initial values when a unit is added (speed, altitude, heading, etc.)

To add a new unit type (e.g. "Su-35"), add a new entry to `PRESETS` in `index.ts`. The frontend will automatically pick it up from the `/presets` API call.

## How to make common changes

### "I want to add a new aircraft type"

1. Open `mini-services/minisim-api/index.ts`
2. Find the `PRESETS` object
3. Add a new entry (copy the `mig-29` entry and change the values)
4. Restart the backend — the new preset appears in the Add Asset list automatically

### "I want to change the terrain colors"

Open `public/viewer.html` and find the `lidarColor` function (line ~432). Edit the `stops` array to change the color gradient. The 7 stops go from lowest elevation to highest.

### "I want to change the default replay speed"

Open `public/viewer.html`, find the `<select id="speed">` (line ~149). Change which `<option>` has `selected`.

### "I want to add a new editable parameter to units"

1. Open `src/components/Editor.tsx`
2. Find the `AirUnitForm` function
3. Add a new `<Field>` in the appropriate `<Group>`
4. Use `updateTemplate("field_name", value)` to save changes
5. The `scenarioBuilder.ts` already sends the full template to the backend, so no other changes needed

### "I want to change the AFSIM dark colors"

Open `src/app/globals.css` and find the `.dark` block (line ~81). Edit the CSS variables:
- `--background` — main background
- `--card` — panel background
- `--primary` — amber accent (buttons, highlights)
- `--accent` — teal (Run button)

### "Verify Mission doesn't work"

Check that:
1. The backend is running on port 3031
2. Python is on PATH (`python --version` should work)
3. The orbit has `alt_km` set (not just `a_km`)
4. The mission sequence steps have all required fields (e.g. `change_inclination` needs `inc_deg`)

The error will show in the backend terminal window. Look for the `[api]` prefix.

### "Run does nothing"

Check the status bar at the top of the window. If it says "Cannot reach backend", the backend isn't running. Start it:
```powershell
cd mini-services\minisim-api
npm run dev
```

If it says a Python error, check that Python 3.9+ is installed and on PATH.

## The data flow in detail

1. **User adds a MiG-29** → `page.tsx` calls `addAsset("mig-29")` → store adds an `AirUnitEntry` with the preset's template copied in
2. **User edits sensor range to 80 km** → `Editor.tsx` calls `updateTemplate("sensors.0.range_km", 80)` → store updates `unit.template.sensors[0].range_km`
3. **User clicks Run** → `page.tsx` calls `runScenario()` → `scenarioBuilder.ts` builds a JSON scenario where each unit gets its own template (so the edited sensor range is included) → `api.ts` POSTs it to `/run`
4. **Backend receives it** → `index.ts` writes the JSON to a temp file → spawns `python3 run_scenario.py <tempfile>` → Python loads the scenario with `minisim.scenario.load()`, runs the simulation, returns replay JSON
5. **Frontend receives replay** → `page.tsx` stores it in the Zustand store → `Viewer3D.tsx` sees the new result → sends it to the iframe via `postMessage` → `viewer.html` renders the 3D replay

## Key insight

The backend (`mini-services/minisim-api/`) is just a thin wrapper around the real minisim Python engine. All the simulation logic lives in `minisim_pkg/minisim/`. If you want to understand how sensors, weapons, orbits, or behaviors work, read the Python code there — especially:
- `minisim_pkg/minisim/sim.py` — core simulation loop, Platform, Sensor, Weapon classes
- `minisim_pkg/minisim/space.py` — orbits, mission planning, space surveillance
- `minisim_pkg/minisim/behaviors.py` — AI behaviors (Engage, Retreat, Patrol, etc.)
- `minisim_pkg/minisim/scenario.py` — how JSON scenarios are loaded
