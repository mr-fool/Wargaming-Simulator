# Parameters and Configuration

This document covers Wargaming Simulator's runtime configuration (sections 1–3), the parameters you set in the editor to build a scenario (section 4), and conventions for documenting fields (sections 5 onward).

The guiding rule is simple: document only what the current implementation defines. A UI label is not enough to establish a field's type, unit, default, valid range, or behaviour.

## 1. Runtime requirements

| Setting | Type | Required value | Notes |
|---|---|---|---|
| Node.js runtime | Runtime version | `20+` | Used by the frontend and Node.js backend projects. |
| Python runtime | Runtime version | `3.9+` | Used by the Python engine integration. Standard library only; no packages to install (see README). |
| npm | Package manager | Version bundled with the installed Node.js release | Install dependencies separately at the repository root and in `mini-services/minisim-api/`. |

## 2. Environment variables

### `PYTHON_BIN`

| Attribute | Value |
|---|---|
| Name | `PYTHON_BIN` |
| Purpose | Selects the Python executable name/path used by the backend integration. |
| Type | String |
| Default | `python` on Windows, `python3` on macOS/Linux |
| Example override | `py` (PowerShell on some Windows installations) |
| Scope | Environment of the backend process (also passed through by `npm run desktop`) |
| Defined in | `mini-services/minisim-api/config.ts`, constant `PYTHON_BIN`; same rule in `electron/main.cjs`, `startBackend()` |

PowerShell example, before starting the desktop app:

```powershell
$env:PYTHON_BIN = "py"
npm run desktop
```

If the variable is not set, the backend uses `python` on Windows and `python3` on other platforms. The value is not validated; if it cannot be started, the run request fails and the error is returned to the frontend.

### Backend guards and limits

The backend reads these at startup. They are the knobs behind the behaviour in
§3; the constants that are not environment-tunable are marked "constant".

| Name | Default | Purpose |
|---|---|---|
| `PORT` | `3031` | Backend port. The `Host` allow-list follows it unless `ALLOWED_HOSTS` is set. |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated list of UI origins allowed to call the API. A request with any other `Origin` is rejected with `403 bad_origin` before the route runs. An empty value falls back to the default rather than allowing none. |
| `ALLOWED_HOSTS` | loopback names for `PORT` | Comma-separated `Host` allow-list. Any other `Host` is rejected with `403 bad_host`. Empty means "accept `localhost`, `127.0.0.1` and `[::1]` on `PORT`". |
| `MAX_CONCURRENT_RUNS` | `2` | Simulations allowed in flight at once; the next request gets `429 run_busy`. |
| `RUN_TIMEOUT_MS` | `60000` | Wall clock before the child process is killed. |
| `LLAMA_URL` | `http://localhost:8080` | Base URL of the local `llama-server` used by `/ai/*`. |
| `MAX_BODY_BYTES` | 5 MiB (constant) | Largest accepted request body. |
| `MAX_STDOUT_BYTES` / `MAX_STDERR_BYTES` | 8 MiB / 64 KiB (constant) | Caps on captured child output. |
| `KILL_GRACE_MS` | 2000 (constant) | Grace between `SIGTERM` and `SIGKILL`. |

Defined in `mini-services/minisim-api/config.ts` (`LLAMA_URL` in `ai.ts`).

### `NEXT_PUBLIC_API_BASE`

| Attribute | Value |
|---|---|
| Name | `NEXT_PUBLIC_API_BASE` |
| Purpose | Base address the frontend uses for all backend requests. |
| Type | String (URL, no trailing slash) |
| Default | `http://localhost:3031` |
| Scope | Environment of the frontend process; read when the frontend starts. `npm run desktop` sets it to `http://localhost:3031`. |
| Defined in | `src/lib/api.ts`, constant `BASE`; set in `electron/main.cjs`, `startNext()` |

## 3. Application endpoints and ports

| Component | Address | Configurable? | Defined in |
|---|---|---|---|
| Frontend development server | `http://localhost:3000` | No (fixed in scripts) | `package.json` (`dev`, `start`), `electron/main.cjs` (`NEXT_URL`) |
| Backend service | `http://localhost:3031` | No (constant) | `mini-services/minisim-api/config.ts` (`PORT`); also `electron/main.cjs` (`BACKEND_URL`) and `src/lib/api.ts` (`BASE`) |

If the backend port changes, update all three locations above, the README, and this table together.

### Backend endpoints

All responses are JSON. Errors are returned as `{"error": "<message>", "code": "<machine_code>"}`, plus an `issues` array of `{path, code, message}` for validation failures. No response ever carries a Python traceback.

| Method | Path | Purpose | Calls Python? |
|---|---|---|---|
| GET | `/health` | Liveness check; returns `{"ok": true, "port": 3031, "ts": <time>, "schema_version": 1}` | No |
| GET | `/presets` | Unit and satellite templates offered by the editor | No |
| GET | `/scenarios` | List of bundled scenario files (excluding `catalogue.json`) | No |
| GET | `/scenarios/<name>` | One scenario file; `<name>` may contain letters, digits, `_` and `-` | No |
| GET | `/catalogue` | The satellite catalogue (`catalogue.json`) | No |
| GET | `/empty-space` | A blank space scenario | No |
| POST | `/run` | Runs a scenario; body `{"scenario": {...}, "seed": <number, optional>}`. The frontend always sends `seed: 7` (`src/app/page.tsx`). | `run_scenario.py` |
| POST | `/verify-mission` | Checks one object's mission steps; body `{"scenario": {...}, "object": "<name>"}` | `verify_mission.py` |

Defined in `mini-services/minisim-api/routes/` (one module per endpoint group, dispatched by
`index.ts`). What each guard rejects, and why, is in
[ARCHITECTURE.md §6](ARCHITECTURE.md#6-trust-boundary-and-request-validation);
the behaviour the engine does not model correctly yet is in
[§7](ARCHITECTURE.md#7-known-open-issues).

### Python process contract

The backend writes the request body to a temporary JSON file, runs `<PYTHON_BIN> <script> <file>`, and deletes the file afterwards (`runPython()` in `runner.ts`). The script prints one JSON object to standard output.

Requests are validated against the versioned scenario schema before Python is
started (`schema.ts`), and `scenario.plugins` is restricted to bundled plug-ins.
See [ARCHITECTURE.md §6](ARCHITECTURE.md#6-trust-boundary-and-request-validation).

| Outcome | Backend response |
|---|---|
| Request fails a guard (Host, Origin, content type) | `403`/`415` with `code` |
| Request fails schema validation | `400` `invalid_scenario` with `issues[]` carrying field paths |
| Exit code 0 and valid JSON output | `200` with the script's JSON |
| Non-zero exit code | `500` `run_failed`; `error` is at most the engine's last `SomeError: message` line, never a traceback |
| Exit code 0 but output is not JSON | `500` `run_bad_output` |
| Process exceeds `RUN_TIMEOUT_MS` | Process is killed; `504` `run_timeout` |
| Client disconnects mid-run | Process is killed; nothing is written back (`499 client_closed_request` if a status can still be sent) |
| `PYTHON_BIN` cannot be started | `500 python_unavailable` with the spawn message, no traceback |
| More than `MAX_CONCURRENT_RUNS` in flight | `429` `run_busy` with `Retry-After` |
| Captured output exceeds the cap | Process is killed; `502` `run_output_limit` |

### Concurrency, limits and cleanup

| Limit | Value | Defined in | Behaviour when hit |
|---|---|---|---|
| `MAX_CONCURRENT_RUNS` | `2` (env) | `config.ts` | Further requests are refused at once with `429 run_busy` and `Retry-After: 1`. Nothing is queued, so the client decides when to retry. |
| `RUN_TIMEOUT_MS` | `60000` (env) | `config.ts` | The child is killed (`SIGTERM`, then `SIGKILL` after `KILL_GRACE_MS` = 2000 ms); the client gets `504 run_timeout`. |
| `MAX_STDOUT_BYTES` | 8 MiB (constant) | `config.ts` | Captured output stops being buffered; the child is killed and the client gets `502 run_output_limit`. |
| `MAX_STDERR_BYTES` | 64 KiB (constant) | `config.ts` | Stderr is truncated. Only the last `SomeError: message` line is ever surfaced, so a long stderr cannot become the response. |
| `MAX_BODY_BYTES` | 5 MiB (constant) | `config.ts` | `413 payload_too_large` before the body is parsed. |

Each request owns its own child process, so up to `MAX_CONCURRENT_RUNS` Python
processes can run at once. A request that disconnects while its child is running
kills that child and writes nothing back.

On startup the backend sweeps artifacts left behind by a hard kill: files
matching `tmp*.tmp` in `minisim_pkg/scenarios/` and `payload_*.json` in `runs/`
that are older than one hour (`sweepOrphanedArtifacts()` in `runner.ts`). The age
check is what keeps it from deleting a file another instance is using right now.
The sweep runs once, at boot; it does not touch scenario files or golden data.

## 4. Scenario parameters (editor fields)

This section explains every field in the editor: what it does, its key and unit in the scenario data, the engine's default, and a starting value. Use it to set up scenarios.

**How to read the tables**

- **Key** is the name in the scenario JSON. **Unit** comes from the engine's field names and code comments (`_km`, `_s`, `_deg`, "km/s").
- **Engine default** is what the engine uses when the key is missing (source given for each table). Units added from *Add Asset* do not use these defaults: they start with the preset's values.
- **Starting values** are the values in the bundled presets (`PRESETS` in `mini-services/minisim-api/presets.ts`) and example scenarios. They are illustrative gameplay values, not real-world specifications. Begin with them and change one value at a time.
- **Validation:** the backend checks every scenario at the API boundary before Python starts: types, finite numbers, ranges, list lengths, unique names, known behaviour names, and an `end_time / dt` budget. A request that fails gets `400 invalid_scenario` with one `{path, code, message}` entry per problem, and no run happens. The bounds live in `mini-services/minisim-api/schema/limits.ts` (`LIMITS`), which is the source of truth; the tables below give the ones that matter in the editor. Beyond those bounds the engine accepts any number: where it clamps or rejects a value, the table says so. Probabilities above 1 behave like 1, and below 0 like 0 (they are compared with a random number between 0 and 1).

### 4.1 Scenario settings

| Setting | Key | Unit | Default | Starting values | What it does |
|---|---|---|---|---|---|
| Map size | `world.width`, `world.height` | km | 300 × 200 | 300 × 200 | Size of the map. Units cannot move outside it. |
| Time step | `dt` | s | 2 (air/ground), 10 (space) | same | How often the simulation updates. Smaller is slower to run. Accepted range: 0.1 to 3600. |
| Duration | `end_time` | s | 3600 (air/ground), 7200 (space) | same | When the run stops if no side has won. Maximum 30 days, and `end_time / dt` may not exceed 200,000 steps. |

Defaults: `Simulation.__init__` in `sim.py`; blank-scenario values in `src/app/page.tsx` (`newScenario`). These settings are taken from the loaded scenario and are not shown in the editor.

**How a run ends (air/ground):** a side wins when every armed unit of an opponent that *had* armed units is destroyed. When only one side ever fielded armed units there is no attrition victory to win, so the run plays out to `end_time` and the side with fewer losses wins (a tie is a draw). Source: `Simulation.winner()` in `sim.py`.

### 4.2 Air and ground units

Source: `Platform.__init__`, `Sensor` and `Weapon` in `mini-services/minisim-api/minisim_pkg/minisim/sim.py`.

**Identity and position**

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| Callsign | `name` | — | required | — | Unit name. Must be unique: a duplicate stops the run with `duplicate platform name`. |
| Side | `side` | — | required | `blue` / `red` | Which side the unit fights for. |
| X, Y | `pos` | km | (0, 0) | blue X 15–40, red X 225–280 (bundled) | Starting position. Movement is clamped to the map. |
| Altitude | `altitude` | km | none (ground level) | drones 0.5–0.6 · jammer 7 · fighters 9–10 · scout 10 | Cruise height for air units. Ignored for ground units. Air units never fly lower than 0.15 km above the ground (`CLEARANCE_KM`). |
| Heading | `heading` | degrees, 0 = +X, counter-clockwise | 0 | 0 faces +X, 180 faces −X | Initial facing. Only affects sensors with a field of view below 360°, until the unit first moves. Applied by `run_scenario.py`. |
| Speed | `max_speed` | km/s | 0 (cannot move) | drones 0.05–0.06 · jammer 0.12 · scout 0.15 · fighters 0.28–0.30 | Top speed over the ground. |
| Climb rate | `climb_rate` | km/s | 0.05 | 0.02–0.09 | How fast it changes altitude. |

**Unit properties**

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| HP | `hp` | hit points | 1 | aircraft 1 · ground sites 1–2 | Destroyed at 0. Below 30% of starting HP, the unit returns home. |
| Comms range | `comms_km` | km | 0 (no data link) | drones 80–100 · fighters 150–160 · ground 200 · relay 400 | Friendly units within the *smaller* of their two comms ranges share what they detect. |
| Signature | `signature` | multiplier | 1.0 | drones 0.45–0.5 · SAM 0.6 · fighters 0.9–1.0 · scout 1.3 | Enemy sensors detect the unit at `sensor range × signature`. |
| Fuel | `fuel` | fuel units | none (unlimited) | 500–1200 | Tank size. An aircraft that runs out is lost. |
| Fuel burn per km | `burn_per_km` | fuel units per km | 0 | 0.3–1.0 | Fuel used per km flown. Approximate range = `fuel ÷ burn_per_km`. |

**Sensors** (each unit can have several)

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| Range | `range_km` | km | 50 | seekers 25–30 · nose radar 70–80 · ground radar 110 · scout 140 | Detection range against a target with signature 1. Reduced by enemy jammers. |
| Detection probability | `p_detect` | 0–1 | 0.9 | 0.7–0.9 | Chance per scan of detecting a target in range. |
| Field of view | `fov_deg` | degrees | 360 | nose radar 120 · drone cameras 90 · ground 360 | Width of the cone the sensor covers, centred on the unit's heading. |
| *(file only)* Scan interval | `scan_s` | s | 4 | 4–6 | Time between scans. |

**Weapons** (each unit can have several)

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| Range | `range_km` | km | 20 | air-to-air 35–40 · air-to-ground 25–28 · SAM 40 | Maximum firing distance. |
| Hit probability | `pk` | 0–1 | 0.5 | 0.45–0.7 | Chance one shot hits. |
| Ammo | `ammo` | shots | 4 | 2–6 | Shots carried. A unit with no ammo returns home. |
| Damage | `damage` | hit points | 1 | 1 (air-to-air) · 2 (air-to-ground) | HP removed by a hit. |
| *(file only)* Weapon speed | `speed_kms` | km/s | 1.0 | air-to-air 1.0 · air-to-ground 0.3 | Speed of the round in flight. Must be greater than 0: the time of flight and the guidance both divide by it. |
| *(file only)* Minimum range | `min_range_km` | km | 0 | — | A round cannot be launched closer than this. |
| *(file only)* Fuse radius | `kill_km` | km | 0.25 | — | The round counts as arriving when it is this close to the target. |
| *(file only)* Motor time | `ttl_s` | s | 2 × range ÷ speed | — | How long the round can fly. Once it has flown this long it is out of energy and misses, even if it arrives in the same step. |
| *(file only)* Reload | `reload_s` | s | 10 | — | Time between shots. |

A weapon fires only at targets detected in the last 10 seconds (`FRESH_S` in `behaviors.py`), and only inside its launch envelope: `min_range_km ≤ distance ≤ range_km`, target alive, ammo left, reload finished (`Simulation.fire()`).

**How a shot resolves.** The round is a missile in flight, not an instant roll:

1. **Launch.** It leaves the shooter's position and is recorded in `sim.shots` with a predicted arrival time.
2. **Guidance.** Every step it re-aims at the target's *predicted* position after the round's own time of flight (two refinement passes, `Simulation._lead_point()`), so a crossing target is led rather than chased to where it was seen.
3. **Arrival.** When it comes within `kill_km` of the live target, `pk` is rolled once and `damage` is applied.
4. **Failure modes.** A round whose target is destroyed first, or that has used its whole motor time (`ttl_s`, the target outran it), is logged as a `MISS` and never rolls `pk`. Burnout is checked before the fuse, so a round with no motor time left does not detonate.

Consequences worth knowing: flight time is real (a 25 km air-to-ground shot at 0.3 km/s takes ~83 s), a unit waits for its round to land before firing at the same target again, and a fast target can outrun a slow round. Lethality itself (`pk`, `damage`) is still a parametric model, not a computed probability of kill.

**How the values interact**

- **Detection range** = sensor range × target signature × jamming factor. Example: a 110 km radar detects a signature-0.5 drone at 55 km.
- **Radar horizon:** a target hides below the curve of the Earth. Two units can only see each other within `130 × (√(h₁ + 0.03) + √(h₂ + 0.03))` km, with heights in km and 0.03 km of antenna height added to each end (`HORIZON_K`, `MAST_KM`). For a ground radar this is about 78 km against a target at 0.15 km, 117 km at 0.5 km and 413 km at 9 km. Source: `sim.py`.
- **Hits needed** = HP ÷ weapon damage.
- **When aircraft return home:** out of ammo, below 30% HP, or when the fuel left is about what is needed to fly home plus a 30% margin. Source: `Retreat` in `behaviors.py`, `Platform.bingo()` in `sim.py`.

### 4.3 Satellites

Source: `Orbit.from_spec()` and `_object()` in `mini-services/minisim-api/minisim_pkg/minisim/space.py`.

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| Name, Side | `name`, `side` | — | side `none` | — | Name and side (`blue`, `red` or `none`). |
| Altitude | `orbit.alt_km` | km | required for a circular orbit | 400–1400 (low orbit) · 35786 (geostationary) | Height of a circular orbit. An orbit dipping below 120 km counts as re-entered and the object is lost (`ATMOSPHERE_KM`). |
| Inclination | `orbit.inc_deg` | degrees | 0 | 53–65 (bundled) · 0 (geostationary) | Tilt against the equator. 0 = equatorial, 90 = polar. |
| RAAN | `orbit.raan_deg` | degrees | 0 | 0–360 | Rotates the orbit's plane around the Earth's axis. Use different values to put satellites in different planes. |
| Anomaly u | `orbit.u_deg` | degrees | 0 | 0–360 | Starting position along the orbit. At 800 km, 1° ≈ 125 km. |
| Δv budget | `dv_kms` | km/s | 0 (cannot manoeuvre) | 0.05 (`leo-sat`) · 0.5 (`geo-sat`) · 1.0 (Prowler in `orbital_watch`) | Fuel, as total change of speed. Each manoeuvre spends some; a burn that exceeds what is left is aborted. |
| Signature | `signature` | multiplier | 1.0 | 1.0–1.2 | Scales the range at which sensors detect it. |
| Auto-avoid conjunctions | `avoid` | true/false | false | — | Looks 3000 s ahead every 300 s; if a non-friendly object will pass within 2 km, makes a 1 m/s dodge burn. |
| Payload | `payload` | `{type, min_elev_deg}` | none | `{"type": "isr", "min_elev_deg": 15}` | Any payload makes the satellite count in the ground-coverage report. The engine does not use `type`. |

**Satellites in a battle.** If the scenario also has aircraft or ground units, the satellites fly over the battle instead of running a separate space simulation (`overhead.py`; built by `overheadSatellite()` in `src/lib/scenarioBuilder.ts`):

| Label | Key | Unit | Default | What it does |
|---|---|---|---|---|
| Passes over the battle at | `orbit.pass_at_s` | s | 300 × the satellite's position in the list (5 min, 10 min, …) | Puts the satellite on an orbit that passes over the centre of the map at this time. Altitude and inclination are used; RAAN and anomaly are not. |

While the satellite is at least the payload's minimum elevation above an enemy **ground** unit (default 30° without a payload), it can detect it each 10-second scan with the sensor's detection probability (default 0.8). Each detection is passed to the friendly units that are within their own `comms_km` of the point under the satellite - the downlink - and to nobody else. Satellites do not detect aircraft, and mission steps are not used in a battle. A satellite whose inclination is lower than the map's latitude (35° by default) cannot pass directly overhead; it is placed at the furthest point north (or south) its orbit reaches, at the map's longitude, at the pass time (`fit_overhead_orbits()` in `run_scenario.py`). A geostationary satellite (altitude 35786 km, inclination 0) then stays in view the whole time, about 49° above the horizon; a low-orbit satellite with a small inclination may only just come into view, or not at all. The map centre is placed at `space.origin`. The editor writes latitude 35, longitude 45 (`OVERHEAD_ORIGIN` in `src/lib/scenarioBuilder.ts`); a loaded scenario's own `space.origin` wins. Satellites are written under `space.satellites`, and a top-level `satellites` list (the older editor shape) is merged into it by name (`overhead_spec()` in `scenario.py`). A scenario with satellites but no valid `space.origin` is rejected with a message instead of raising `KeyError`.

Time for one orbit: 400 km ≈ 93 min, 800 km ≈ 101 min, 1200 km ≈ 109 min, 35786 km ≈ 24 h.

### 4.4 Satellite mission steps

Each step runs at or after **at** (`at`, seconds from the start). **Then wait for** (`when`) delays it further until the satellite reaches a point on its orbit: `apoapsis` (highest), `periapsis` (lowest), `ascending_node` or `descending_node` (crossing the equator going north or south). Default `now`. Source: `mission_ext.py`; maths in `plan_mission()` and `SpaceSim._execute()` in `space.py`.

| Step | Key (`do`) | Parameter key | Unit | What it does |
|---|---|---|---|---|
| Hohmann | `hohmann` | `alt_km` | km | Moves a circular orbit to a new altitude with two burns half an orbit apart. Works upward and downward. |
| Tangent | `tangent` | `apsis_alt_km` | km | One burn that raises or lowers the opposite side of the orbit. Follow with Circularize. |
| Circularize | `circularize` | — | — | Makes the orbit round at the current height. Set **then wait for** to apoapsis (after raising) or periapsis (after lowering). |
| Change Inclination | `change_inclination` | `inc_deg` | degrees | Tilts the orbit. Cheapest at a node, which is the default when added from the editor. |
| Prograde Burn | `burn` | `prograde_ms` | m/s | Speeds up (positive) or slows down (negative) along the direction of travel. |
| Rendezvous | `rendezvous` | `target` (+ `tof_s` s, `standoff_km` km) | — | Flies to another object and matches its orbit `standoff_km` behind it, arriving after `tof_s`. Defaults 3000 s and 20 km. |
| Sequence Marker | `sequence` | — | — | A label only. |

**Typical costs** (computed with the engine; circular orbits at 53° inclination):

| Manoeuvre | Δv |
|---|---|
| Raise 800 → 1200 km | 0.199 km/s |
| Lower 800 → 400 km | 0.217 km/s |
| Raise 800 → 2000 km | 0.553 km/s |
| Change inclination by 1° / 5° / 10° (at 800 km) | 0.130 / 0.650 / 1.299 km/s |
| Rendezvous in `orbital_watch` (Prowler → Sentinel) | 0.297 km/s |

Changing inclination is expensive. Always press **Verify Mission** to see the exact cost and whether the budget covers it.

### 4.5 Ground stations (space scenarios)

| Label | Key | Unit | Engine default | Starting values | What it does |
|---|---|---|---|---|---|
| Name, Side | `name`, `side` | — | — | — | Station name and side. |
| Latitude | `lat` | degrees (−90 to 90) | required | — | Location. |
| Longitude | `lon` | degrees (−180 to 180) | required | — | Location. |
| *(file only)* Sensor range | `sensors[].range_km` | km | 3000 | radar 3500 · optical 40000 | How far the station can see. |
| *(file only)* Minimum elevation | `sensors[].min_elev_deg` | degrees | 10 | 10–15 | Cannot see objects lower than this above the horizon. |
| *(file only)* Position error | `sensors[].sigma_km` | km | 0.1 | 0.05–0.1 | Measurement noise. |
| *(file only)* Detection probability | `sensors[].p_detect` | 0–1 | 0.9 | 0.7–0.9 | Chance per scan. |

Source: `SpaceSensor` in `space.py`. Optical sensors only work when the station is in darkness and the target is in sunlight.

### 4.6 Settings that exist only in scenario files

Waypoints (`waypoints`, list of `[x, y]` or `[x, y, altitude]` in km), unit behaviours (`behaviors`), jammers (`jammers`), turnaround time (`turnaround_s`), terrain hills, constellations, ground targets, comms links, and space settings (`settings`: `conjunction_km` 10, `collision_km` 0.1, `debris_per_object` 8, `avoid_km` 2, `avoid_dv_kms` 0.001). Edit them in the JSON files in `mini-services/minisim-api/minisim_pkg/scenarios/`. The editor passes them to the engine unchanged.

Note: a `geran-4` or `wasp` added from *Add Asset* has no waypoints, so it stays where it is until it detects a target.

## 5. General field documentation standard

For each user-facing application field that is safe and appropriate to document, use this template:

| Attribute | What to record |
|---|---|
| Field name | Exact key/property name used by the application. |
| Display label | Text shown in the interface, if different from the key. |
| Description | Plain-language explanation of the field's purpose. |
| Data type | String, number, integer, boolean, enum, array, object, or other actual type. |
| Required? | Whether omission is rejected, accepted, or replaced with a default. |
| Default | Exact default from source code or schema; write “none” if no default exists. |
| Units | Exact unit, if defined by the implementation. Otherwise write “not specified”. |
| Allowed values/range | Actual validation constraints, not guessed recommendations. |
| Validation | What the application checks and what happens when validation fails. |
| Example | A minimal, non-sensitive example that matches the schema. |
| Source | File and symbol that define or validate the field. |

Do not fill in a value merely to make the table look complete. Use “not defined in code” or “not verified” when appropriate.

## 6. Types, units, and defaults

### Numeric values

For every numeric field, distinguish:
- integer from floating-point;
- whether zero is valid;
- whether negative values are accepted;
- whether the field is optional;
- whether the code applies a default;
- whether the field has a unit.

A numeric value does not imply a unit. Never infer metres, kilometres, seconds, degrees, percentages, or any other unit from the field name alone.

### Enumerated values

List only values accepted by the current schema or validation logic. Include the behaviour for an unknown value.

### Booleans

State the actual default. Do not assume an omitted boolean is equivalent to `false` unless the implementation does so.

### Arrays and objects

Document the expected shape, whether an empty collection is accepted, and whether nested properties are required. Use the schema or validation code as the source of truth.

## 7. Validation and error handling

Validation happens in three places, and only the second one is a boundary:

| Layer | What it checks | Source | Test |
|---|---|---|---|
| Editor (frontend) | Input widgets keep a value in a sane range. Convenience only, not a boundary: the API is reachable directly. | `src/components/editor/` | `tests/js/scenarioBuilder.test.ts` |
| Backend boundary | Host, Origin and content type; body size; JSON syntax; the whole scenario against the versioned schema (types, finite numbers, ranges, list lengths, unique names, known behaviours, `end_time / dt` budget); `plugins` against the bundled allow-list | `guard.ts`, `http.ts`, `schema/` | `tests/js/guards.test.ts`, `tests/js/schema.test.ts`, `tests/js/security.test.ts` |
| Engine | Its own defensive clamps and rejects (e.g. `dt <= 0`). A failure here is a bug, not user input. | `minisim_pkg/` | `tests/test_physics_invariants.py` |

Rules the backend follows:

- A rejected request produces a structured `4xx` and never reaches Python.
- The error body is `{error, code}` plus, for validation, `issues[]` of
  `{path, code, message}` where `path` is a JSON path such as
  `platforms[2].weapons[0].pk`.
- A Python traceback is never sent to the client. A non-zero exit returns `500
  run_failed` with the engine's last `SomeError: message` line only.
- Model output (once AI features land) must pass the same schema as user input;
  the schema is the single contract.

See [ARCHITECTURE.md §6](ARCHITECTURE.md#6-trust-boundary-and-request-validation)
for what each guard protects against, and
[§7](ARCHITECTURE.md#7-known-open-issues) for engine behaviour that is
documented but known to be approximate or wrong.

## 8. Recommended configuration table for future additions

Use this format when adding a verified general application setting:

| Name | Type | Default | Units | Allowed values | Description | Defined in |
|---|---|---|---|---|---|---|
| `PYTHON_BIN` | String | `python` (Windows), `python3` (macOS/Linux) | N/A | Executable name or path; not validated at startup, but a bad value produces a clean `500 python_unavailable` instead of a crash | Python executable used by the backend integration | `mini-services/minisim-api/config.ts` (`PYTHON_BIN`) |
| `NEXT_PUBLIC_API_BASE` | String | `http://localhost:3031` | N/A | URL; not validated | Backend address used by the frontend | `src/lib/api.ts` (`BASE`) |

## 9. Keeping this document accurate

Before adding a parameter:

1. Find its definition in source code or a schema.
2. Find where it is validated and where its default is applied.
3. Check the tests for edge cases (`tests/js/schema.test.ts` for validation, `tests/test_physics_invariants.py` for engine behaviour).
4. Confirm the unit from implementation or an authoritative project specification.
5. Record the source location.
6. Update this document whenever the implementation changes.

If a field's unit, default, or accepted range cannot be confirmed, say so explicitly rather than supplying a plausible-sounding value.
