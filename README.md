# Wargaming Simulator

A mission-level wargame simulator for air, ground and space scenarios, in the
style of AFSIM but much simpler. You place aircraft, ground sites and
satellites, give satellites a sequence of manoeuvres, press **Run**, and watch
a 3D replay of what happened.

The simulation itself is [minisim](https://github.com/mr-fool/minisim), a
small Python engine. This app is a desktop/web front end for it.

- **New to the numbers?** Read [PARAMETERS.md](PARAMETERS.md): what every
  field means and what values make sense.
- **Want to understand or change the code?** Read
  [ARCHITECTURE.md](ARCHITECTURE.md): a map of the code and how a Run travels
  through it.

All numbers are invented for gameplay and do not describe any real system.

## What you need

- **Node.js 20+** — check with `node --version`
- **Python 3.9+** — check with `python --version` (on Windows, tick
  "Add to PATH" when installing). The engine needs nothing else.

## Install (once)

```powershell
npm install
cd mini-services\minisim-api
npm install
cd ..\..
```

## Run it

**As a desktop app** (starts everything and opens a window):

```powershell
npm run desktop
```

**In a browser** (two terminal windows):

```powershell
# window 1: the backend that runs Python
cd mini-services\minisim-api
npm run dev

# window 2: the web page
npm run dev
```

Then open http://localhost:3000.

## Using it

1. **Pick a scenario** on the left (Space or Air / Ground tab), or start a
   blank one with *Space (from scratch)* / *Air / Ground (from scratch)*.
2. **Select a unit or satellite** to edit it on the right, or add one from
   *Add Asset*.
3. For satellites, add **mission steps** and press **Verify Mission** to see
   what each burn costs and whether the fuel budget covers it.
4. Press **Run** (or Enter) to simulate.
5. The middle pane replays the result: battle area, satellites on the globe,
   and four follow cameras. Use the timeline at the bottom to scrub.

## Bundled scenarios

| Scenario | What it shows |
|---|---|
| `border_patrol` | Blue aircraft and drones against red fighters, a radar and SAM sites, over hills. |
| `overwatch` | Border Patrol plus a blue imaging satellite passing overhead. |
| `escort_mission` | Uses a plug-in behaviour: two fighters escort the scout aircraft. |
| `orbital_watch` | Satellites, a 12-satellite constellation, ground radars and a red satellite that sneaks up on a blue one. |

## Troubleshooting

| Problem | Fix |
|---|---|
| Status bar says *Cannot reach the backend* | Start it: `cd mini-services\minisim-api` then `npm run dev`. |
| Run shows a Python error | Check `python --version` works. If your Python has another name, set `PYTHON_BIN` (for example `$env:PYTHON_BIN="py"`). |
| The globe has no land outlines / default fonts | Those download from the internet; everything else works offline. |

## Credits

- Simulation engine: [minisim](https://github.com/mr-fool/minisim) by mr-fool
- The 3D viewer is minisim's own replay viewer, embedded in the page.
