"""Run a minisim scenario (space or air-ground) and return replay/state data.

Reads a JSON payload from argv[1]:
  { "scenario": <full scenario dict>, "seed": 7 }
Writes one JSON object to stdout:
  - For air-ground:  { "domain": "air-ground", "replay": <minisim-replay-1>, "report": "..." }
  - For space:       { "domain": "space", "frames": [...], "events": [...], "objects": [...],
                       "stations": [...], "targets": [...], "report": "..." }
"""
import json
import sys
import os
import math
import signal
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "minisim_pkg"))

import mission_ext  # noqa: F401  (teaches the space runtime every editor step)
from mission_ext import normalize_scenario, orbit_dict, SpaceSim
from minisim import scenario as scenario_mod
from minisim import adaptors
from minisim.space import load_space, report as space_report


# Scenario payloads are staged inside the scenarios directory so relative
# "plugins" and "catalogue" paths resolve. The backend kills this process when a
# run times out or the client disconnects, so the staged file has to be removed
# from a signal handler too, not only from the normal `finally` path.
_STAGED = set()


def _unlink_staged(path):
    _STAGED.discard(path)
    try:
        os.unlink(path)
    except OSError:
        pass


def _install_cleanup_handlers():
    def _handler(signum, _frame):
        for path in list(_STAGED):
            _unlink_staged(path)
        raise SystemExit(128 + signum)

    for sig in (signal.SIGTERM, signal.SIGINT):
        try:
            signal.signal(sig, _handler)
        except (ValueError, OSError):
            pass


def _stage(scn):
    """Write the scenario next to the bundled ones and return its path."""
    scn_dir = os.path.join(HERE, "minisim_pkg", "scenarios")
    # ".tmp" (not ".json") so a run in progress never shows up in /scenarios.
    with tempfile.NamedTemporaryFile("w", suffix=".tmp", dir=scn_dir, delete=False) as f:
        json.dump(scn, f)
        path = f.name
    _STAGED.add(path)
    return path


def fit_overhead_orbits(scn: dict) -> dict:
    """minisim's overhead model flies each satellite with "pass_at_s" directly
    over the map centre. A satellite whose inclination is lower than the
    centre's latitude can never get there, and the engine raises
    "inclination too low to reach that latitude". For those, build an orbit
    that passes as close as the inclination allows (the furthest north or
    south point of the orbit, at the map centre's longitude) at that time."""
    import math
    from minisim.space import circular_through, ground_eci, MU, Orbit
    space = scn.get("space")
    if not space:
        return scn
    lat0, lon0 = space["origin"]["lat"], space["origin"]["lon"]
    sats = []
    for sat in space.get("satellites", []):
        o = sat.get("orbit", {})
        if "pass_at_s" not in o:
            sats.append(sat)
            continue
        inc = float(o.get("inc_deg", 0))
        reach = inc if inc <= 90 else 180 - inc          # highest latitude reached
        if abs(lat0) <= reach:
            sats.append(sat)
            continue
        t = float(o["pass_at_s"])
        lat = math.copysign(max(reach - 1e-6, 0.0), lat0)
        point = ground_eci(lat, lon0, t, float(o["alt_km"]))
        if reach < 1e-6:                                 # equatorial orbit
            r = math.sqrt(sum(c * c for c in point))
            orbit = Orbit(r, 0.0, 0.0, 0.0, 0.0, math.atan2(point[1], point[0]), t)
        else:
            orbit = circular_through(point, t, inc)
        n = math.sqrt(MU / orbit.a ** 3)
        m_at_zero = (orbit.m0 - n * t) % (2 * math.pi)   # elements below are at epoch 0
        sats.append(dict(sat, orbit={
            "a_km": orbit.a, "e": 0.0, "inc_deg": inc,
            "raan_deg": math.degrees(orbit.raan), "argp_deg": 0.0,
            "m_deg": math.degrees(m_at_zero)}))
    return dict(scn, space=dict(space, satellites=sats))


def run_airground(scn: dict, seed):
    scn = fit_overhead_orbits(scn)
    """Write scenario to a temp file, load it with the real minisim loader,
    attach a Replay observer, run, return the replay data."""
    # Write next to the bundled scenarios so relative "plugins" paths resolve.
    path = _stage(scn)
    try:
        sim = scenario_mod.load(path, seed=seed, outputs=False)
        # The replay is built from the platforms' own state, so the per-step
        # position history would only cost memory. render.py still asks for it.
        sim.record_history = False
        # minisim's loader has no "heading" key; apply the editor's value
        # (degrees, 0 = +x, counter-clockwise, as in sim.bearing).
        for spec in scn.get("platforms", []):
            if "heading" in spec and spec.get("name") in sim.platforms:
                sim.platforms[spec["name"]].heading = float(spec["heading"])
        # attach replay observer (Simulation.step calls on_start on the first step)
        rep = adaptors.Replay(every=5.0)
        sim.observers.append(rep)
        sim.run()
        if not sim._started:              # decided before the first step
            sim._started = True
            for o in sim.observers:
                o.on_start(sim)
        sim.finish()
        return {
            "domain": "air-ground",
            "replay": rep.data,
            "report": f"{sim.name}\nwinner: {sim.winner()}\nlosses: {sim.losses()}\n"
                      f"events: {len(sim.events)}",
        }
    finally:
        _unlink_staged(path)


def run_space(scn: dict, seed):
    """Run a space scenario and return everything the viewer needs, including
    each object's orbit after every burn so manoeuvres replay correctly."""
    scn = normalize_scenario(scn)
    path = _stage(scn)
    try:
        sim = load_space(path, seed=seed)
        # Record every orbit change (mission burns, collision-avoidance burns)
        # and when each object is lost, by watching the objects step by step.
        segments, lost_at, last = {}, {}, {}

        def watch():
            for n, o in sim.objects.items():
                if o.kind == "debris" or not o.orbit:
                    continue
                if last.get(n) is not o.orbit:
                    last[n] = o.orbit
                    segments.setdefault(n, []).append(orbit_dict(o.orbit))
                if not o.alive and n not in lost_at:
                    lost_at[n] = sim.time

        native_step = sim.step

        def step():
            native_step()
            watch()

        watch()
        sim.step = step
        sim.run()

        objects_out = []
        for o in sim.objects.values():
            if not o.orbit or o.name not in segments:
                continue
            objects_out.append({
                "name": o.name, "side": o.side, "kind": o.kind,
                "alive": o.alive, "signature": o.signature,
                "dv_kms": o.dv, "avoid": o.avoid,
                "orbit": segments.get(o.name, [orbit_dict(o.orbit)])[0],
                "segments": segments.get(o.name, []),
                "lost_at": lost_at.get(o.name),
                "payload": o.payload,
                "rpo_target": o.rpo_target,
            })
        stations_out = [{
            "name": st.name, "side": st.side, "lat": st.lat, "lon": st.lon,
            "sensors": [{"kind": x.kind, "range_km": x.range_km,
                         "min_elev_deg": getattr(x, "min_elev_deg", 10),
                         "sigma_km": getattr(x, "sigma_km", 0.1),
                         "p_detect": getattr(x, "p_detect", 0.9)} for x in st.sensors],
        } for st in sim.stations.values()]
        frames = []
        for t, states in sim.history:
            frames.append({"t": round(t, 1), "states": {
                n: [round(r[0], 1), round(r[1], 1), round(r[2], 1),
                    round(v[0], 4), round(v[1], 4), round(v[2], 4)]
                for n, (r, v) in states.items()}})
        return {
            "domain": "space",
            "name": sim.name,
            "end_time": sim.end_time,
            "dt": sim.dt,
            "objects": objects_out,
            "stations": stations_out,
            "targets": getattr(sim, "targets", []),
            "frames": frames,
            "events": [[round(t, 1), kind, text] for t, kind, text in sim.events],
            "report": space_report(sim),
        }
    finally:
        _unlink_staged(path)


def main():
    _install_cleanup_handlers()
    with open(sys.argv[1]) as f:
        payload = json.load(f)
    scn = payload["scenario"]
    seed = payload.get("seed")
    if scn.get("domain") == "space":
        out = run_space(scn, seed)
    else:
        out = run_airground(scn, seed)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
