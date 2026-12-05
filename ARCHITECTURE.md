# How the code fits together

The app has three parts that talk to each other in a line:

```
 web page (src/)  ──HTTP──>  backend (mini-services/minisim-api/)  ──runs──>  Python engine (minisim_pkg/)
   React, port 3000            Node, port 3031                              minisim, the simulation
        │
        └── shows results in public/viewer.html (the 3D replay, inside an iframe)
```

`electron/main.cjs` is only a launcher: it starts the backend and the web
page and opens them in a desktop window.

## Every file, and when you would touch it

```
README.md, PARAMETERS.md, ARCHITECTURE.md   documentation

src/                                  THE WEB PAGE (Next.js + React + TypeScript)
  app/page.tsx                        the main screen: three panels, Run button, loading scenarios
  app/layout.tsx                      page shell: title, fonts, dark theme
  app/globals.css                     colours and a few shared styles
  components/ProjectTree.tsx          left panel: scenario list, unit tree, Add Asset
  components/Editor.tsx               right panel: forms for units, satellites, stations, Verify Mission
  components/Viewer3D.tsx             middle panel: hands results to the 3D viewer
  lib/store.ts                        all editor state in one place (Zustand)
  lib/scenarioBuilder.ts              editor state -> scenario JSON for the engine
  lib/api.ts                          the calls to the backend
  lib/types.ts                        shapes of the data passed around

public/viewer.html                    the 3D replay viewer (minisim's own, plus a message listener)

mini-services/minisim-api/            THE BACKEND
  index.ts                            HTTP server: lists scenarios, presets (MiG-29, ...), /run, /verify-mission
  run_scenario.py                     runs one scenario and returns the replay
  verify_mission.py                   checks one satellite's mission steps
  mission_ext.py                      teaches the engine the editor's extra mission steps (shared by both)
  minisim_pkg/                        the minisim engine, bundled — treat as read-only
    minisim/sim.py                    air/ground: units, sensors, weapons, the main loop
    minisim/behaviors.py              unit "brains": engage, retreat, pursue, patrol, ...
    minisim/space.py                  orbits, manoeuvres, space surveillance
    minisim/scenario.py               reads an air/ground scenario file
    scenarios/*.json                  the bundled scenarios (+ catalogue.json of satellites)

electron/main.cjs                     desktop launcher
```

Config files at the top (`package.json`, `tsconfig.json`, `next.config.ts`,
`postcss.config.mjs`, `eslint.config.mjs`) are standard for a Next.js app.

## What happens when you press Run

1. **`page.tsx`** calls `buildCurrentScenario()` in **`scenarioBuilder.ts`**.
   It starts from the scenario file exactly as it was loaded (kept in the store
   as `baseScenario`) and overwrites only what the editor manages — so things
   the editor has no fields for (terrain, plug-ins, constellations, targets)
   still reach the engine.
2. **`api.ts`** sends that JSON to the backend: `POST /run`.
3. **`index.ts`** saves it to a temporary file and starts
   `python run_scenario.py <file>`.
4. **`run_scenario.py`** loads the scenario with minisim, runs it, and prints
   the result as JSON:
   - air/ground: minisim's replay (unit positions every 5 s, detections,
     shots, events);
   - space: every satellite's orbit at the start and after each burn, plus
     events and a text report.
5. The result comes back to **`page.tsx`**, which stores it; **`Viewer3D.tsx`**
   passes it into **`viewer.html`**, which draws it.

**Verify Mission** is the same trip with `POST /verify-mission`:
`verify_mission.py` executes the satellite's steps with the same engine code
Run uses (that is what `mission_ext.py` is for) and lists each burn.

## Common changes

**Add a new aircraft or ground unit to *Add Asset*.** Open
`mini-services/minisim-api/index.ts`, find `PRESETS`, copy an entry such as
`"mig-29"` and change the values. Restart the backend. See PARAMETERS.md for
what each value means.

**Add a field to the unit editor.** In `src/components/Editor.tsx`, find
`AirUnitForm` and add a `<Field>`; save the value with
`updateTemplate("field_name", value)`. The whole template is sent to the
engine, so nothing else needs to change. The field names the engine reads are
listed in `minisim_pkg/minisim/scenario.py` (`PLATFORM_KEYS`) and in the
`Sensor` / `Weapon` classes in `sim.py`.

**Make a new scenario.** Copy a file in `minisim_pkg/scenarios/`, change it,
and restart the backend; it appears in the list.

**Change colours.** `src/app/globals.css` for the panels; `public/viewer.html`
(`lidarColor`, `sideColor`) for the 3D view.

## Things worth knowing

- The page and the 3D viewer are separate: the viewer is a standalone HTML
  file inside an iframe, and receives results with `postMessage`.
- The backend runs Python once per request and waits for it (up to 60 s);
  while it runs, other requests wait.
- Every Run uses the same random seed (7), so the same setup always gives the
  same result. The engine can also run many seeds and report win rates
  (`python -m minisim scenarios/border_patrol.json --runs 300` inside
  `minisim_pkg/`).
- `minisim_pkg/` is a copy of the minisim repository. Changes to the engine's
  behaviour for this app live in `mission_ext.py` instead, so the copy can be
  updated from minisim without losing them.
