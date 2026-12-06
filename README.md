# Wargaming Simulator

Wargaming Simulator is a desktop/web application with a browser-based interface and a Python simulation engine. The repository includes a Next.js/TypeScript frontend, an Electron desktop wrapper, and a separate backend service that launches the Python engine.

The simulation engine is [minisim](https://github.com/mr-fool/minisim), bundled in `mini-services/minisim-api/minisim_pkg/`. That is why some folder and file names contain `minisim`.

> **Scope and limitations:** Wargaming Simulator is an experimental, simplified simulation project. Its output should be treated as illustrative software output, not as validated real-world analysis or operational guidance. Do not use it to make real-world safety, security, or operational decisions.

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

No Python packages need to be installed. The scripts the backend runs (`run_scenario.py`, `verify_mission.py`, `mission_ext.py`) and the engine modules they load use only the Python standard library. The bundled engine also contains optional chart and GIF export code that needs `numpy` and `matplotlib`, but the application does not call it. If that changes, update this section.

Check your installed versions:

```bash
node --version
npm --version
python --version     # Windows
python3 --version    # macOS / Linux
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

The desktop command (`electron/main.cjs`) starts the backend on port 3031 and the frontend on port 3000, waits for both to respond, and then opens the desktop window. If the backend does not respond within 30 seconds, the window still opens, but runs will fail until Python is available.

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

The backend listens on `http://localhost:3031`. Keep both development processes running while using the browser version.

## Application workflow

The screen has three panels: the **project tree** on the left (scenarios, units, *Add Asset*), the **viewer** in the middle (3D replay), and the **editor** on the right (fields for whatever is selected). The status line at the top shows progress and errors.

### Your first run (no editing)

1. Start the application (see above).
2. On the left, choose the **Air / Ground** tab and click `border_patrol`.
3. Press **Run** (or Enter). The status line shows the winner and the number of events.
4. The replay plays in the viewer. Use **Pause**, the speed selector and the timeline under it to control playback.

### Setting up an air/ground scenario

1. **Start from something.** Click a bundled scenario to modify it, or *Air / Ground (from scratch)* for an empty 300 × 200 km map.
2. **Add units.** Under *Add Asset*, click a type (for example `mig-29` or `radar`). It appears in the tree and is selected.
3. **Set the basics** in the editor on the right:
   - **Callsign**: must be unique; two units with the same name stop the run with a `duplicate platform name` error.
   - **Side**: `blue` or `red`. A battle needs at least one unit with weapons on each side; if only one side has any, that side wins at once (if neither does, it is a draw).
   - **X / Y (km)**: position on the map, between 0 and the map width/height. Put the sides some distance apart (in the bundled scenarios blue starts at X 15–40 and red at X 225–280).
4. **Adjust capabilities** if you want (speed, sensors, weapons, …). Each field is explained in `PARAMETERS.md`, section 4, with the preset values as a starting point.
5. **Run**, watch the replay, then change **one value at a time** and run again to see its effect. Every run uses the same random seed (7), so any difference in the result comes from your change.

Example: select a blue fighter and lower **Signature** from `1.0` to `0.5`. Red's 110 km search radar now detects it only at 55 km, so blue gets closer before red can react.

### Setting up a space scenario

1. Choose the **Space** tab, then a bundled scenario (`orbital_watch`) or *Space (from scratch)*.
2. Add a satellite (`leo-sat` or `geo-sat`) or a ground station from *Add Asset*.
3. Set the **orbit**: altitude, inclination, RAAN and starting position (*Anomaly u*). See `PARAMETERS.md`, section 4.3.
4. Give it a **Δv budget** (its fuel) if it should manoeuvre.
5. Add **mission steps** (Hohmann, Tangent, Circularize, …) with the time each may start.
6. Press **Verify Mission**. It lists every burn, what it costs, and PASS/FAIL against the budget. Fix any failing step before running.
7. Press **Run** and watch the satellites on the globe.

The globe is shown whenever the run includes satellites, including air/ground battles with satellites (see below).

### Adding satellites to a battle

1. Set up the battle on the **Air / Ground** tab.
2. Switch to the **Space** tab and add a satellite (`leo-sat`). Set its side, altitude and inclination.
3. Set **Passes over the battle at (s)** to when it should fly over. Leave it empty for 5 minutes (10 for the second satellite, and so on). Make sure the battle is still going at that time; a battle that ends after one minute never sees a satellite that passes at five.
4. Press **Run**. The globe appears beside the battle area and shows the satellite's pass.

**What Run simulates:** if you have added any aircraft or ground units, Run simulates a battle with your satellites flying over it, whichever tab is open. With only satellites and ground stations, it simulates space only (orbits, mission steps and space surveillance). Ground stations are not used in a battle.

### What the editor cannot set yet

Some settings exist only in the scenario files: waypoints, weapon speed and reload time, sensor scan interval, unit behaviours, terrain, constellations, ground targets and conjunction settings. To change them, edit the JSON file in `mini-services/minisim-api/minisim_pkg/scenarios/`, restart the backend, and reload the scenario. The application passes these settings to the engine unchanged.

## Repository layout

```text
.
├── electron/                    # Electron desktop integration (main.cjs)
├── mini-services/
│   └── minisim-api/              # Backend service project (entry point: index.ts)
├── public/                      # Static frontend assets
├── src/                         # Frontend application source
├── ARCHITECTURE.md              # Software structure and component boundaries
├── PARAMETERS.md                # Runtime configuration and scenario parameters
├── package.json                 # Root scripts and dependencies
├── package-lock.json            # Root dependency lockfile
├── next.config.ts               # Next.js configuration
├── tsconfig.json                # TypeScript configuration
├── eslint.config.mjs             # ESLint configuration
└── postcss.config.mjs            # PostCSS configuration
```

This is the repository-level map. Consult the source tree for the current implementation-level file names; avoid relying on stale file lists in documentation.

## Configuration

| Variable | Purpose | Default | Defined in |
|---|---|---|---|
| `PYTHON_BIN` | Executable name/path used when the backend needs to invoke Python. | `python` on Windows, `python3` on macOS/Linux | `mini-services/minisim-api/index.ts` (`PYTHON_BIN`) |
| `NEXT_PUBLIC_API_BASE` | Address the frontend uses to reach the backend. | `http://localhost:3031` | `src/lib/api.ts` (`BASE`) |

The ports themselves are fixed in code: the backend uses 3031 (`PORT` in `index.ts`) and the frontend scripts use 3000 (`package.json`). Neither can be changed with an environment variable.

For example, in PowerShell, if your Python executable is exposed as `py`:

```powershell
$env:PYTHON_BIN = "py"
```

Set `PYTHON_BIN` in the terminal/session used to start the backend (or `npm run desktop`). `NEXT_PUBLIC_API_BASE` is read when the frontend starts; set it in that session or in a `.env.local` file at the repository root. Desktop mode sets it automatically.

## Troubleshooting

| Symptom | Check |
|---|---|
| The interface cannot reach the backend | Confirm the backend is running from `mini-services/minisim-api` with `npm run dev`. Opening `http://localhost:3031/health` should return `{"ok": true, ...}`. |
| The backend reports that Python cannot be started | Run `python --version` (Windows) or `python3 --version` (macOS/Linux). If your executable has a different name, set `PYTHON_BIN` before starting the backend. |
| The page does not load | Confirm the frontend process is running from the repository root and use `http://localhost:3000`. |
| Some map or visual assets are missing | Three things are downloaded from the internet: the fonts (Google Fonts, in `src/app/layout.tsx` and `public/viewer.html`) and the two libraries that draw the globe (D3 and TopoJSON from cdnjs, in `public/viewer.html`). The land outline data itself is built into `public/viewer.html`. |

## Documentation

- `ARCHITECTURE.md` — application components, responsibilities, and the high-level request lifecycle.
- `PARAMETERS.md` — runtime configuration, every editor field (what it does, unit, default, starting values), and documentation rules.

## Contributing to the documentation

When adding or changing a documented setting:

1. Confirm it exists in the current source code.
2. Record its exact name and accepted type.
3. State its default only when the code defines one.
4. State units only when the implementation defines or consistently enforces them.
5. Explain validation and error behaviour.
6. Include a safe, non-operational example where useful.

Do not infer defaults, units, or validation rules from a UI label alone.
