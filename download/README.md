# Wargaming Simulator

An AFSIM-Wizard-style mission-level wargame simulator for air, ground, and space scenarios. Three-panel dark layout, embedded 3D replay viewer (the original minisim Replay engine), orbit + mission-sequence editor with Verify Mission, air/ground asset presets (MiG-29, Geran-4, …), and Run that drives the real Python engine.

## What's new in this version

- **Renamed to "Wargaming Simulator"** (header, page title, viewer title all updated)
- **Embedded the original minisim Replay viewer** — no more flashing earth or empty 3D scene. The center pane now loads the polished standalone viewer (terrain mesh, unit icons, comms links, detections, shots, 4 follow cameras, globe view) and plays back the simulation like a video.
- **New "from scratch" scenario buttons** — create a blank Space or Air/Ground scenario with zero units, then add your own assets from the Add Asset palette.

## Stack

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + shadcn/ui + Zustand
- **3D Viewer**: the original minisim Replay.html, embedded in an iframe and fed replay data via postMessage
- **Backend**: Bun + TypeScript HTTP server wrapping the real minisim Python package
- **Desktop mode**: Electron launcher (`npm run desktop`) — opens a native window like VS Code

## Layout

```
src/
├── app/
│   ├── page.tsx              # main three-panel page (Run, Enter handler, new-scenario)
│   ├── layout.tsx            # dark theme + metadata
│   └── globals.css           # AFSIM dark palette + utility classes
├── components/
│   ├── ProjectTree.tsx       # left: scenarios + new-scenario buttons + unit tree + Add Asset
│   ├── Viewer3D.tsx          # center: iframe embedding /public/viewer.html
│   └── Editor.tsx            # right: space object / station / air-unit forms + Verify Mission
├── lib/
│   ├── api.ts                # client for the backend (supports Caddy + direct modes)
│   ├── store.ts              # Zustand store (units, objects, run state)
│   ├── types.ts              # shared TypeScript types
│   └── scenarioBuilder.ts    # turn editor state into minisim scenario JSON

public/
└── viewer.html               # the original minisim Replay viewer (with postMessage listener)

mini-services/minisim-api/    # the backend that wraps the real minisim engine
├── index.ts                  # Node.js HTTP server on port 3031
├── verify_mission.py         # wraps minisim.space.plan_mission
├── run_scenario.py           # wraps minisim.scenario.load + minisim.space.load_space
└── minisim_pkg/              # the entire minisim Python package (bundled)

electron/
└── main.cjs                  # Electron desktop launcher
```

## Windows quickstart (PowerShell, no Bun required)

### 1. Prerequisites

- **Node.js 20+** — check with `node --version`
- **Python 3.9+** — check with `python --version` (install from python.org if missing, tick "Add to PATH")

### 2. Unzip

Unzip `wargaming-simulator.zip` somewhere, e.g. `C:\Users\hetzer\Videos\wargaming-simulator`.

### 3. Install dependencies (one-time)

```powershell
cd C:\Users\hetzer\Videos\wargaming-simulator
npm install
cd mini-services\minisim-api
npm install
cd ..\..
```

### 4a. Run as a desktop app (recommended — like VS Code)

```powershell
npm run desktop
```

Electron will start the backend + Next.js and open a native window.

### 4b. Run as a web app (alternative)

Create a file `.env.local` in the project root with:
```
NEXT_PUBLIC_API_BASE=http://localhost:3031
```

**Window 1 — backend:**
```powershell
cd mini-services\minisim-api
npm run dev
```

**Window 2 — frontend:**
```powershell
npm run dev
```

Open **http://localhost:3000** in your browser.

## How to use the UI

1. **Pick a scenario** from the left tree (orbital_watch loads by default), OR click **"Space (from scratch)"** / **"Air / Ground (from scratch)"** to start blank
2. **Edit parameters** on the right (orbit, capabilities, mission sequence, or for air-ground: position, altitude, heading, speed)
3. For space objects with a mission sequence, hit **Verify Mission** to check Δv budget
4. Hit **Run** (or press **Enter** when not in a form field) to simulate
5. The center pane shows the 3D replay — terrain, units, comms links, detections, shots, and a globe view for satellite scenarios
6. The embedded viewer has its own timeline scrubber, play/pause, speed control, and 4 follow cameras

## Scenarios bundled

- `orbital_watch` — blue ISR satellites vs red rendezvous inspector; ground radars + optical sites
- `catalogue` — notional satellite catalogue for "add from catalogue"
- `overwatch` — Border Patrol with a blue imaging satellite passing overhead
- `border_patrol` — classic blue-on-red ground/air battle over hilly terrain
- `escort_mission` — plug-in demo (escort Owl with Hawks)
- **Empty space** — blank space scenario (from template)
- **Space (from scratch)** — truly blank space scenario, zero units
- **Air / Ground (from scratch)** — truly blank battle scenario, zero units

## Asset presets

**Air**: MiG-29 Fulcrum, F-16 Fighting Falcon, Geran-4 (one-way attack drone), Wasp scout, High-altitude scout, Crow jammer, Search radar (ground), SAM launcher (ground), Comms relay (ground)

**Space**: LEO surveillance satellite, Geostationary satellite, Ground radar site (space watch), Ground optical site (space watch)

All numbers are invented for gameplay and do not describe any real system.

## Troubleshooting on Windows

| Problem | Fix |
|---|---|
| `'tee' is not recognized` | `package.json` already fixed — `dev` script no longer uses `tee` |
| `Run` button does nothing / fetch error | Start the backend: `cd mini-services\minisim-api ; npm run dev`. Make sure `.env.local` exists with `NEXT_PUBLIC_API_BASE=http://localhost:3031` |
| Backend says `python3: not found` | `index.ts` auto-detects Windows and uses `python` instead of `python3` |
| 3D view shows empty/sample replay | Wait a few seconds after clicking Run — the replay data is posted to the embedded viewer via postMessage |

## Credits

- minisim by [mr-fool](https://github.com/mr-fool/minisim)
- The embedded 3D viewer is the original `minisim Replay.html` with a postMessage listener added
