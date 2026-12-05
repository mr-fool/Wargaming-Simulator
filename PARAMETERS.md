# Parameter guide

What every number in the editor means, how the engine uses it, and what values
make sense. All numbers in this project are invented for gameplay; they are
in a believable range but do not describe any real system.

Where a range says "bundled", it comes from the presets and example scenarios
that ship with the app — a good place to start before experimenting.

- [Scenario settings](#scenario-settings)
- [Air and ground units](#air-and-ground-units)
- [Satellites](#satellites)
- [Mission steps](#mission-steps-satellites)
- [Ground stations](#ground-stations-space-scenarios)
- [Things the editor can't change yet](#things-the-editor-cant-change-yet)

---

## How a battle plays out (the mental model)

Every time step (`dt`), each unit does four things in order:

1. **Sense** — each sensor that is due for a scan looks for enemies in range.
2. **Share** — friendly units within comms range of each other swap what they see.
3. **Think** — the unit runs down its list of *behaviours* (engage, retreat,
   pursue, patrol, hold, …) and does the first one that applies.
4. **Move** — it flies or drives toward its destination, burning fuel.

A missile flies for `distance ÷ missile speed` seconds, then rolls the dice
against its *hit probability*. The battle ends when only one side has armed
units left, or when time runs out (then the side that lost fewer units wins).

Because detection and hits are dice rolls, **one run is one possible outcome**.
The app always uses the same dice (seed 7), so the same setup always gives the
same result. Border Patrol, for example, goes roughly 40% red / 40% blue /
20% draw over many seeds.

---

## Scenario settings

| Setting | Unit | What it does | Sensible values |
|---|---|---|---|
| World width / height | km | Size of the battle map. Units can't leave it. | Bundled: 300 × 200 |
| `dt` (time step) | s | How often the simulation updates. Smaller is more accurate but slower. | Air/ground 2; space 10 |
| `end_time` | s | When the run stops if nobody has won. | Air/ground 3600 (1 h); space 7200 (2 h) |

---

## Air and ground units

### Position & movement

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| X, Y | km | Starting position on the map, measured from the map's corner. | Inside the world, e.g. 0–300 × 0–200 |
| Altitude | km | Height the aircraft cruises at. Aircraft never go lower than 0.15 km above the ground. Ground units ignore it. | Drones 0.5–0.6 · jammer 7 · fighters 8–10 · scout 10 |
| Heading | degrees | Which way the unit faces at the start. **0 = toward +X, 90 = toward +Y, counter-clockwise.** Only matters for sensors with a narrow field of view, and only until the unit starts moving (it then turns toward where it is going). | 0 for blue starting on the left, 180 for red starting on the right |
| Speed | km/s | Top speed. 0 means the unit can't move. | Drones 0.05–0.06 · jammer 0.12 · scout 0.15 · fighters 0.28–0.30 (≈ 1,000 km/h) |
| Climb rate | km/s | How fast it can change altitude. | 0.02 (drones) – 0.09 (fighters) |

**Why altitude matters — the radar horizon.** The Earth curves, so a low
target hides below the horizon of a distant radar. The engine uses
`max distance = 130 × (√h₁ + √h₂)` (heights in km, plus a 30 m mast):

| Target altitude | Seen by a ground radar out to |
|---|---|
| 0.15 km (hugging the ground) | ~78 km |
| 0.5 km (drone) | ~117 km |
| 9 km (fighter) | ~413 km |

Hills also block the line of sight, so flying low behind a ridge hides you.

### Unit properties

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| HP (hit points) | — | Damage it can take. Destroyed at 0. Hits needed = HP ÷ weapon damage. Below 30% it heads home. | Aircraft 1 · ground sites 2 |
| Comms range | km | Friendly units closer than the *smaller* of their two comms ranges share everything they see. 0 = no data link. This is how a radar can cue a fighter that can't see the target itself. | Drones 80–100 · fighters 150–160 · ground 200 · relay 400 |
| Signature | × | How visible the unit is. Enemy sensors see it at `sensor range × signature`. 0.5 halves the distance it can be seen from. | Stealthy drone 0.45 · fighter 0.9–1.0 · big scout 1.3 |
| Fuel | units | Size of the tank. Running dry in the air destroys the aircraft. | 500–1200 |
| Fuel burn per km | units/km | Fuel used per km flown. **Range ≈ fuel ÷ burn.** Circling in place burns like flying at half speed; climbing 1 km costs as much as flying 5 km. | 0.3–1.0 (MiG-29: 1100 ÷ 1.0 ≈ 1,100 km of flying) |

An aircraft turns for home automatically when its fuel drops to what it needs
to get back (plus a 30% margin), when it is out of ammunition, or when badly
damaged. If its template has a turnaround time it lands, refuels, rearms and
takes off again.

### Sensors

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| Range | km | How far it can see a target with signature 1. Enemy jammers nearby shrink it. | Seekers 25–30 · nose radar 60–80 · ground search radar 110 · wide-area scout 140 |
| Detection probability | 0–1 | Chance of spotting a target that is in range on each scan. | 0.7–0.9 |
| Field of view | degrees | Width of the cone it looks through, centred on the unit's heading. 360 = all around. | Nose radar 120 · cameras 90 · ground radar 360 |

A sensor also only sees certain *domains* (air, ground) and rescans every few
seconds (`scan_s`, 4–6 s in the presets). A track older than 60 s is
forgotten; a weapon only fires at tracks less than 10 s old.

### Weapons

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| Range | km | Maximum distance it can fire at. | Air-to-air 35–40 · air-to-ground 25–28 · SAM 40 |
| Hit probability | 0–1 | Chance one shot hits. | 0.45–0.7 |
| Ammo | shots | Rounds carried. A unit with no ammo goes home. | 2–6 |
| Damage | HP | HP removed by a hit. | 1 (vs aircraft) – 2 (vs ground sites) |

A unit fires one shot at a target and waits for it to land before firing at
that same target again, so it doesn't waste its magazine.

### Behaviours (listed under "Raw template")

The list is checked top to bottom every step; the first one that applies
decides what the unit does (except `engage`, which fires and lets the unit
keep moving).

| Behaviour | Does |
|---|---|
| `engage` | Fire at the nearest recent enemy track a weapon can reach. |
| `orders` | Follow orders from a human player (command-line play mode). |
| `retreat` | Go home and land when out of ammo, low on fuel or badly hurt. |
| `pursue` | Chase the nearest enemy that a loaded weapon can hit. |
| `escort` | (plug-in) Stay near a named friendly unit. |
| `patrol` | Fly a loop through the unit's waypoints. |
| `one_way_attack` | Kamikaze drone: fly the waypoints once, dive onto a ground target within `seek_km`, explode. |
| `hold` | Stay put. |

---

## Satellites

### Orbit (circular orbits)

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| Altitude | km | Height above the Earth. Higher = slower and longer period. | Low orbit 400–1,400 · navigation ~20,200 · geostationary 35,786 |
| Inclination | degrees | Tilt of the orbit against the equator. 0 = over the equator only; 90 = over both poles; ~98 = sun-synchronous (common for imaging). A satellite never passes over latitudes higher than its inclination (or 180 − inclination, above 90). | Bundled: 53–65 |
| RAAN | degrees | Turns the orbit's plane around the Earth's axis. Use different RAANs to spread satellites into different planes. | 0–360 |
| Anomaly u | degrees | Where along the orbit the satellite starts. Two satellites with the same orbit and different u follow each other; at 800 km, 1° apart ≈ 125 km apart. | 0–360 |

How long one lap takes: 400 km → 93 min · 800 km → 101 min · 1,200 km → 109 min ·
20,200 km → 12 h · 35,786 km → 24 h (stays over one spot).

An orbit whose lowest point drops below **120 km** counts as re-entering the
atmosphere and the satellite is lost.

### Capabilities

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| Δv budget | km/s | The satellite's fuel, measured as the total change in speed it can make. Every manoeuvre spends some (see costs below). | Small satellite 0.05–0.1 · manoeuvring satellite 0.5–1.0 |
| Signature | × | How visible it is to space-watch sensors (range × signature). | 1.0 typical; debris 0.3 |
| Auto-avoid conjunctions | on/off | Every 5 minutes, look 50 minutes ahead; if an enemy or neutral object is predicted to pass within 2 km, make a small (1 m/s) dodge burn. | On for valuable satellites |
| Payload | — | Gives the satellite a job over the ground. Any payload makes it count in the end-of-run **coverage report** (how much of the time each ground target is in view, at least 15° above the horizon). The engine treats ISR and Communications the same way. | ISR for imaging satellites |

### What manoeuvres cost (from this engine)

| Manoeuvre | Δv |
|---|---|
| Raise 800 → 1,200 km | 199 m/s (0.199 km/s) |
| Lower 800 → 400 km | 217 m/s |
| Raise 300 → 850 km | 300 m/s |
| Raise 800 → 2,000 km | 553 m/s |
| Change inclination by 1° (at 800 km, at a node) | 130 m/s |
| Change inclination by 5° | 650 m/s |
| Change inclination by 10° | 1,299 m/s |
| Low orbit 400 km → geostationary altitude | 3,854 m/s |
| Rendezvous in orbital_watch (Prowler → Sentinel, two legs) | 296 m/s |

Plane changes are very expensive — even a few degrees can cost more than a
whole change of altitude. Note: m/s ÷ 1000 = km/s (the budget field is km/s).

---

## Mission steps (satellites)

Each step has an **at (s)** time — when it may start, in seconds from the
beginning of the run — and an optional **then wait for** point on the orbit.
Steps run in time order. Press **Verify Mission** to see each burn's cost and
whether the budget covers it; Run uses exactly the same calculation.

| Step | Parameter | Does | Tips |
|---|---|---|---|
| Hohmann | target altitude (km) | Moves a circular orbit to a new altitude with two burns, half an orbit apart. Works up or down. | The standard way to change altitude. |
| Tangent | far-point altitude (km) | One burn that stretches the orbit so its opposite side reaches that altitude (makes an oval). | Follow with Circularize, waiting for apoapsis (going up) or periapsis (going down). |
| Circularize | — | Makes the orbit round at the current height. | Use "then wait for: apoapsis/periapsis", otherwise it undoes the previous burn. |
| Change Inclination | new inclination (deg) | Tilts the orbit. | Wait for the ascending or descending node — the only places a pure tilt is cheap. Expensive (see above). |
| Prograde Burn | m/s | Speeds up (+) or slows down (−) along the direction of travel. | Small values (1–50 m/s) to adjust timing or nudge the orbit. |
| Rendezvous | target name | Two burns: leave now, arrive behind the target after `tof_s` seconds, then match its orbit `standoff_km` behind it. | Defaults: 3,000 s trip, 20 km behind. Very short trips cost much more fuel; check with Verify. |
| Sequence Marker | — | A label; does nothing. | |

**Then wait for** options: *apoapsis* (highest point), *periapsis* (lowest
point), *ascending / descending node* (where the orbit crosses the equator going
north / south). On a perfectly circular orbit there is no apoapsis or
periapsis, so those waits are skipped.

---

## Ground stations (space scenarios)

| Field | Unit | What it does | Sensible values |
|---|---|---|---|
| Latitude / Longitude | degrees | Where on Earth the site is. | −90…90 / −180…180 |
| Sensor range | km | How far it can see. | Radar 3,500 · optical 40,000 |
| Minimum elevation | degrees | It can't see objects lower than this above its horizon. | 10–15 |
| Position error (`sigma_km`) | km | Noise in each measurement; several sensors combine into a better estimate. | 0.05–0.1 |
| Detection probability | 0–1 | Chance per scan. | 0.7–0.9 |

Optical sites only work when it is dark at the site and the satellite is in
sunlight. Satellites with a `space` sensor can watch other satellites too.

---

## Things the editor can't change yet

These exist in the engine and in the scenario files, and the app now passes
them through untouched, but there is no form field for them yet:

- **Waypoints** for patrols and one-way attack drones. A Geran-4 or Wasp added
  from the Add Asset list has no waypoints, so it waits until it sees a target.
- **Weapon speed and reload time, sensor scan interval, turnaround time.**
- **Rendezvous trip time and standoff distance** (fixed at 3,000 s and 20 km for new steps).
- **Constellations, ground targets, comms links, conjunction settings**
  (`settings` in space scenario files).
- **Plug-ins** (such as `escort`), terrain hills and overhead satellites in
  air/ground scenarios.

To change these, edit the scenario's JSON file in
`mini-services/minisim-api/minisim_pkg/scenarios/` and reload it in the app.
