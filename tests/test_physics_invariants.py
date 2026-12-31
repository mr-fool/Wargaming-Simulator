"""Physics invariant checks for the four bundled scenarios.

NON-MUTATING: every check runs the engine in a subprocess through
`run_scenario.py` and inspects the JSON it prints. Nothing here edits
`minisim_pkg`, reorders its random draws, or changes a result. The golden
baselines in `test_golden_scenarios.py` pin those results.

What these tests establish is self-consistency: finite numbers, time that only
moves forward, units inside the world, altitude above the terrain, speed caps,
headings that agree with travel, and orbits that agree with the elements the
engine reports for them. They do NOT establish that the models are physically
right. Which mechanism is physics-based, reduced-order or a stand-in is
recorded in the "Physics Fidelity Findings" table of the Phase 1 report.
"""
import hashlib
import math

import pytest

import _harness

CLEARANCE_KM = 0.15        # sim.CLEARANCE_KM
ATMOSPHERE_KM = 120.0      # space.ATMOSPHERE_KM
MU = 398600.4418           # space.MU

# Positions in a replay frame are rounded to 0.01 km and altitudes to 0.001 km,
# so every tolerance below leaves room for that rounding.
POSITION_TOL_KM = 0.05
ALTITUDE_TOL_KM = 0.01
HEADING_TOL_DEG = 3.0
ORBIT_TOL_KM = 2.0
VIS_VIVA_TOL_KMS = 0.01


def _terrain_height(hills, x, y):
    """The engine's terrain model, re-implemented to check its output."""
    total = 0.0
    for h in hills:
        d2 = (x - h["x"]) ** 2 + (y - h["y"]) ** 2
        radius = h["radius_km"]
        if d2 < 9 * radius * radius:
            total += h["height_km"] * math.exp(-d2 / (2 * radius * radius))
    return total


def _max_speeds(scenario):
    """Platform name -> max_speed, after template merge (scenario.load order)."""
    templates = scenario.get("templates", {})
    speeds = {}
    for spec in scenario["platforms"]:
        merged = dict(templates.get(spec.get("template"), {}))
        merged.update(spec)
        speeds[merged["name"]] = float(merged.get("max_speed", 0.0))
    return speeds


def _all_numbers(value):
    if isinstance(value, bool):
        return
    if isinstance(value, (int, float)):
        yield value
    elif isinstance(value, dict):
        for v in value.values():
            yield from _all_numbers(v)
    elif isinstance(value, list):
        for v in value:
            yield from _all_numbers(v)


def _airground(result):
    return result["replay"]


def _frames(result):
    return _harness.frames_of(result)


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_output_contains_only_finite_numbers(name, bundled_runs):
    bad = [v for v in _all_numbers(bundled_runs[name]) if not math.isfinite(v)]
    assert not bad, f"{name}: non-finite values in output: {bad[:5]}"


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_frame_times_only_move_forward(name, bundled_runs):
    times = [frame["t"] for frame in _frames(bundled_runs[name])]
    assert times, f"{name}: no frames"
    assert times[0] == 0.0, f"{name}: first frame is at t={times[0]}"
    for previous, current in zip(times, times[1:]):
        assert current > previous, f"{name}: frame time went {previous} -> {current}"


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_seed_seven_is_deterministic(name):
    """Same scenario and seed, same bytes out - for every bundled scenario."""
    first = _harness.run_bundled(name, seed=7)
    second = _harness.run_bundled(name, seed=7)
    assert _harness.canonical(first) == _harness.canonical(second)


def test_a_different_seed_changes_the_random_draws():
    """Proves the seed reaches the engine's RNG instead of being ignored."""
    same = [
        _harness.canonical(_harness.run_bundled(name, seed=7))
        == _harness.canonical(_harness.run_bundled(name, seed=8))
        for name in _harness.BUNDLED
    ]
    assert not all(same), "changing the seed changed nothing in any scenario"


@pytest.mark.parametrize("name", [n for n in _harness.BUNDLED if n != "orbital_watch"])
def test_airground_units_stay_inside_the_world(name, bundled_runs):
    replay = _airground(bundled_runs[name])
    width, height = replay["width"], replay["height"]
    for frame in replay["frames"]:
        for index, platform in enumerate(replay["platforms"]):
            x, y = frame["p"][index][0], frame["p"][index][1]
            assert -POSITION_TOL_KM <= x <= width + POSITION_TOL_KM, (
                f"{name}: {platform['name']} left the world at x={x} (t={frame['t']})"
            )
            assert -POSITION_TOL_KM <= y <= height + POSITION_TOL_KM, (
                f"{name}: {platform['name']} left the world at y={y} (t={frame['t']})"
            )


@pytest.mark.parametrize("name", [n for n in _harness.BUNDLED if n != "orbital_watch"])
def test_airground_altitude_stays_above_the_terrain(name, bundled_runs):
    replay = _airground(bundled_runs[name])
    hills = replay["terrain"]["hills"]
    for frame in replay["frames"]:
        for index, platform in enumerate(replay["platforms"]):
            x, y, z = frame["p"][index][:3]
            ground = _terrain_height(hills, x, y)
            if platform["domain"] == "air":
                assert z >= ground + CLEARANCE_KM - ALTITUDE_TOL_KM, (
                    f"{name}: {platform['name']} at {z} km is inside terrain "
                    f"{ground:.3f} km (t={frame['t']})"
                )
            else:
                assert abs(z - ground) <= ALTITUDE_TOL_KM, (
                    f"{name}: {platform['name']} is not on the ground at "
                    f"t={frame['t']} (z={z}, ground={ground:.3f})"
                )


@pytest.mark.parametrize("name", [n for n in _harness.BUNDLED if n != "orbital_watch"])
def test_airground_hp_and_fuel_stay_in_range(name, bundled_runs):
    replay = _airground(bundled_runs[name])
    for index, platform in enumerate(replay["platforms"]):
        start_hp = replay["frames"][0]["p"][index][6]
        for frame in replay["frames"]:
            hp, fuel = frame["p"][index][6], frame["p"][index][7]
            assert hp >= 0, f"{name}: {platform['name']} has negative hp at t={frame['t']}"
            assert hp <= start_hp, f"{name}: {platform['name']} gained hp at t={frame['t']}"
            # -1 means unlimited fuel
            assert fuel == -1 or 0 <= fuel <= 1, (
                f"{name}: {platform['name']} fuel fraction {fuel} at t={frame['t']}"
            )


@pytest.mark.parametrize("name", [n for n in _harness.BUNDLED if n != "orbital_watch"])
def test_airground_units_respect_their_speed_cap(name, bundled_runs):
    replay = _airground(bundled_runs[name])
    speeds = _max_speeds(_harness.bundled_scenario(name))
    for before, after in zip(replay["frames"], replay["frames"][1:]):
        span = after["t"] - before["t"]
        for index, platform in enumerate(replay["platforms"]):
            moved = math.dist(before["p"][index][:2], after["p"][index][:2])
            cap = speeds[platform["name"]] * span
            assert moved <= cap + POSITION_TOL_KM, (
                f"{name}: {platform['name']} covered {moved:.3f} km in {span:g} s "
                f"at a {speeds[platform['name']]:g} km/s cap"
            )


@pytest.mark.parametrize("name", [n for n in _harness.BUNDLED if n != "orbital_watch"])
def test_airground_heading_matches_direction_of_travel(name, bundled_runs):
    """Between two frames the engine steers along the bearing to its
    destination, so a constant heading must match the displacement.

    Replay frames are 5 s apart while the engine steps in 2 s, so a unit can
    turn and come back inside one interval; the chord then points somewhere
    else. An interval is only checked when the heading is identical across the
    two intervals around it (so no turn happened in between) and the chord is
    long enough for the 0.01 km position rounding to stay inside the
    tolerance.
    """
    replay = _airground(bundled_runs[name])
    frames = replay["frames"]
    checked = 0
    for i in range(1, len(frames) - 2):
        before, after = frames[i], frames[i + 1]
        for index, platform in enumerate(replay["platforms"]):
            headings = [f["p"][index][3] for f in frames[i - 1:i + 3]]
            if len(set(headings)) != 1:
                continue
            x0, y0 = before["p"][index][:2]
            x1, y1 = after["p"][index][:2]
            dx, dy = x1 - x0, y1 - y0
            if math.hypot(dx, dy) <= 1.5:
                continue
            checked += 1
            bearing = math.degrees(math.atan2(dy, dx))
            deviation = abs((bearing - headings[0] + 180.0) % 360.0 - 180.0)
            assert deviation <= HEADING_TOL_DEG, (
                f"{name}: {platform['name']} moved on bearing {bearing:.1f} deg "
                f"with heading {headings[0]:.1f} deg at t={after['t']}"
            )
    assert checked > 0, f"{name}: no straight-line movement to check"


def test_space_objects_follow_the_orbits_the_engine_reports(bundled_runs):
    """Every recorded position must lie inside its current orbit's apsis band
    and satisfy vis-viva for that orbit's semi-major axis."""
    result = bundled_runs["orbital_watch"]
    checked = 0
    for obj in result["objects"]:
        segments = sorted(obj.get("segments") or [], key=lambda s: s["epoch_s"])
        if not segments:
            continue
        for frame in result["frames"]:
            state = frame["states"].get(obj["name"])
            if state is None:
                continue
            active = [s for s in segments if s["epoch_s"] <= frame["t"]]
            if not active:
                continue          # object inserted after this frame
            orbit = active[-1]
            radius = math.sqrt(sum(c * c for c in state[:3]))
            speed = math.sqrt(sum(c * c for c in state[3:]))
            low = orbit["a_km"] * (1 - orbit["e"]) - ORBIT_TOL_KM
            high = orbit["a_km"] * (1 + orbit["e"]) + ORBIT_TOL_KM
            assert low <= radius <= high, (
                f"{obj['name']} at r={radius:.2f} km outside "
                f"[{low:.2f}, {high:.2f}] at t={frame['t']}"
            )
            expected_speed = math.sqrt(MU * (2.0 / radius - 1.0 / orbit["a_km"]))
            assert abs(speed - expected_speed) <= VIS_VIVA_TOL_KMS, (
                f"{obj['name']} at |v|={speed:.4f} km/s, vis-viva says "
                f"{expected_speed:.4f} at t={frame['t']}"
            )
            checked += 1
    assert checked > 0, "no orbit states were checked"


def test_space_objects_are_alive_or_recorded_as_lost(bundled_runs):
    result = bundled_runs["orbital_watch"]
    for obj in result["objects"]:
        segments = obj.get("segments") or []
        if obj["alive"]:
            assert obj.get("lost_at") is None, f"{obj['name']} is alive but has lost_at"
            assert segments, f"{obj['name']} is alive but has no orbit"
            assert segments[-1]["perigee_alt_km"] >= ATMOSPHERE_KM - 1e-6, (
                f"{obj['name']} is alive with perigee "
                f"{segments[-1]['perigee_alt_km']:.1f} km"
            )
        else:
            assert obj.get("lost_at") is not None, (
                f"{obj['name']} is dead but the run never recorded when"
            )


def test_running_a_scenario_leaves_the_scenario_directory_unchanged():
    """Runs stage their payload in minisim_pkg/scenarios; it must be cleaned up
    and the bundled files must not be touched."""
    def snapshot():
        return {
            path.name: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in sorted(_harness.SCENARIO_DIR.iterdir())
        }

    before = snapshot()
    _harness.run_bundled("border_patrol")
    after = snapshot()
    assert after == before
    assert not [name for name in after if name.endswith(".tmp")]
