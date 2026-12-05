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
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "minisim_pkg"))

from minisim import scenario as scenario_mod
from minisim import adaptors
from minisim.space import load_space, report as space_report


def run_airground(scn: dict, seed):
    """Write scenario to a temp file, load it with the real minisim loader,
    attach a Replay observer, run, return the replay data."""
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(scn, f)
        path = f.name
    try:
        sim = scenario_mod.load(path, seed=seed, outputs=False)
        # attach replay observer
        rep = adaptors.Replay(every=5.0)
        rep.on_start(sim)
        sim.observers.append(rep)
        sim.run()
        for o in sim.observers:
            o.on_end(sim)
        return {
            "domain": "air-ground",
            "replay": rep.data,
            "report": f"{sim.name}\nwinner: {sim.winner()}\nlosses: {sim.losses()}\n"
                      f"events: {len(sim.events)}",
        }
    finally:
        os.unlink(path)


def run_space(scn: dict, seed):
    """Run a space scenario and serialize frames + objects for the 3D viewer."""
    # Write the scenario into the scenarios dir so relative refs like
    # "catalogue": "catalogue.json" resolve correctly.
    scn_dir = os.path.join(HERE, "minisim_pkg", "scenarios")
    with tempfile.NamedTemporaryFile("w", suffix=".json", dir=scn_dir, delete=False) as f:
        json.dump(scn, f)
        path = f.name
    try:
        sim = load_space(path, seed=seed)
        sim.run()
        # serialize objects, stations, frames
        def orbit_dict(o):
            return {
                "a_km": o.a, "e": o.e,
                "inc_deg": math.degrees(o.inc),
                "raan_deg": math.degrees(o.raan),
                "argp_deg": math.degrees(o.argp),
                "m0_deg": math.degrees(o.m0),
                "period_s": o.period,
                "perigee_alt_km": o.perigee_alt,
                "apogee_alt_km": o.apogee_alt,
            }
        objects_out = []
        for o in sim.objects.values():
            objects_out.append({
                "name": o.name, "side": o.side, "kind": o.kind,
                "alive": o.alive, "signature": o.signature,
                "dv_kms": o.dv, "avoid": o.avoid,
                "orbit": orbit_dict(o.orbit) if o.orbit else None,
                "payload": o.payload,
                "rpo_target": o.rpo_target,
            })
        stations_out = []
        for s in sim.stations.values():
            stations_out.append({
                "name": s.name, "side": s.side, "lat": s.lat, "lon": s.lon,
                "sensors": [{"kind": x.kind, "range_km": x.range_km,
                             "min_elev_deg": getattr(x, "min_elev_deg", 10),
                             "sigma_km": getattr(x, "sigma_km", 0.1),
                             "p_detect": getattr(x, "p_detect", 0.9)} for x in s.sensors],
            })
        # frames: list of {t, states: {name: [x,y,z, vx,vy,vz]}}
        frames = []
        for t, states in sim.history:
            frame = {"t": round(t, 1), "states": {}}
            for n, (r, v) in states.items():
                frame["states"][n] = [round(r[0], 1), round(r[1], 1), round(r[2], 1),
                                      round(v[0], 4), round(v[1], 4), round(v[2], 4)]
            frames.append(frame)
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
        os.unlink(path)


def main():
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
