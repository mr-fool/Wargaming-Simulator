"""Verify one satellite's mission sequence: PASS/FAIL + Delta-V breakdown.

Verify executes the steps with the same engine code that Run uses
(mission_ext + minisim's SpaceSim), so the two can never disagree about what
a step does. Every object's sequence is executed in time order, which means a
rendezvous aims at where the target really is after its own manoeuvres.
Sensing, conjunction screening and collision-avoidance burns are skipped:
Verify checks the plan, Run plays out the whole scenario.

Reads a JSON payload from argv[1], either
  { "scenario": <space scenario dict>, "object": "Inspector" }        (preferred)
or the older single-object form
  { "orbit": {...}, "sequence": [...], "dv_kms": 0.5,
    "target_orbits": { "Sentinel": {...orbit spec...} } }
Writes one JSON object to stdout (see the "out" dict at the bottom).
"""
import json
import math
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from mission_ext import normalize_scenario, orbit_dict  # noqa: E402
from minisim.space import load_space, ATMOSPHERE_KM  # noqa: E402


def legacy_scenario(payload):
    objects = [{"name": "_verify", "side": "blue", "orbit": payload["orbit"],
                "dv_kms": payload.get("dv_kms") if payload.get("dv_kms") is not None else 1e9,
                "sequence": payload.get("sequence", [])}]
    for name, spec in (payload.get("target_orbits") or {}).items():
        objects.append({"name": name, "side": "none", "orbit": spec})
    return {"domain": "space", "name": "verify", "dt": 10,
            "end_time": payload.get("end_time", 1e9), "objects": objects}, "_verify"


def label_for(item):
    do = item.get("do", "")
    return {"hohmann": "HOHMANN", "tangent": "TANGENT", "circularize": "CIRCULARIZE",
            "change_inclination": "CHANGE_INCLINATION", "burn": "BURN",
            "rendezvous": "RENDEZVOUS", "sequence": "SEQUENCE"}.get(do, do.upper())


def main():
    with open(sys.argv[1]) as f:
        payload = json.load(f)
    if "scenario" in payload:
        scn, name = payload["scenario"], payload["object"]
    else:
        scn, name = legacy_scenario(payload)
    scn = normalize_scenario(dict(scn, domain="space"))
    steps = next((o.get("sequence", []) for o in scn["objects"] if o.get("name") == name), [])

    scn_dir = os.path.join(HERE, "minisim_pkg", "scenarios")
    with tempfile.NamedTemporaryFile("w", suffix=".tmp", dir=scn_dir, delete=False) as f:
        json.dump(scn, f)
        path = f.name
    try:
        sim = load_space(path, seed=0)
    finally:
        os.unlink(path)
    if name not in sim.objects:
        raise SystemExit(f"object {name!r} is not in the scenario")
    obj = sim.objects[name]
    budget = obj.dv
    initial = obj.orbit
    rows = []

    native_burn, native_execute = sim._burn, sim._execute

    def burn(o, at, dv, label):
        n = len(sim.events)
        ok = native_burn(o, at, dv, label)
        if o is obj:
            new_events = sim.events[n:]
            why = ""
            if not ok:
                why = next((t.split(": ", 1)[-1] if ": " in t else t.replace(o.name + " ", "", 1)
                            for _, k, t in new_events if k == "ABORT"), "burn failed")
            elif any(k == "DECAY" for _, k, _ in new_events):
                ok, why = False, "dips into the atmosphere"
            r, _ = o.orbit.state(at)
            rows.append({"step": sim._cur_step[1] if sim._cur_step else None,
                         "at": at, "label": label, "dv_kms": math.sqrt(sum(c * c for c in dv)),
                         "ok": bool(ok), "why": why, "pos": r,
                         "orbit": o.orbit if ok else None})
        return ok

    def execute(o, item):
        n_rows, n_ev = len(rows), len(sim.events)
        native_execute(o, item)
        if o is obj and len(rows) == n_rows:
            aborts = [t for _, k, t in sim.events[n_ev:] if k == "ABORT"]
            if aborts:
                rows.append({"step": item.get("_step"), "at": item["at"],
                             "label": f"{label_for(item).lower()} {item.get('target', '')}".strip(),
                             "dv_kms": 0.0, "ok": False,
                             "why": aborts[0].split(": ", 1)[-1], "pos": o.orbit.state(item["at"])[0],
                             "orbit": None})

    sim._burn, sim._execute = burn, execute
    sim._cur_step = None

    # Execute every object's sequence in time order (no sensing / screening).
    end = sim.end_time
    for _ in range(10000):
        pending = [min(i["at"] for i in o.sequence) for o in sim.alive() if o.sequence]
        if not pending:
            break
        t = min(pending)
        if t > end:
            break
        sim.time = t
        sim._run_sequences()

    for item in (obj.sequence if obj.alive else []):
        rows.append({"step": item.get("_step"), "at": item["at"], "label": label_for(item).lower(),
                     "dv_kms": 0.0, "ok": False,
                     "why": f"not reached before the scenario ends at {end:g} s",
                     "pos": obj.orbit.state(min(item["at"], end))[0], "orbit": None})
    rows.sort(key=lambda r: r["at"])

    total = sum(r["dv_kms"] for r in rows if r["ok"])
    # `total` is what the run actually spent; a burn the budget refused spends
    # nothing. Whether the *plan* fits is a separate question, so compare the
    # dv every step asked for, including the ones that failed.
    planned = sum(r["dv_kms"] for r in rows)
    ok = all(r["ok"] for r in rows) and obj.alive and obj.orbit.perigee_alt >= ATMOSPHERE_KM
    budget_out = None if budget >= 1e8 else budget
    out = {
        "ok": ok,
        "total_dv_kms": round(total, 4),
        "total_dv_ms": round(total * 1000, 2),
        "planned_dv_kms": round(planned, 4),
        "budget_kms": budget_out,
        "within_budget": budget_out is None or planned <= budget_out + 1e-9,
        "rows": [{
            "step": r["step"] if r["step"] is not None else -1,
            "at": round(r["at"], 1),
            "label": r["label"],
            "dv_kms": round(r["dv_kms"], 4),
            "dv_ms": round(r["dv_kms"] * 1000, 2),
            "ok": r["ok"],
            "why": r["why"],
            "pos_km": [round(c, 1) for c in r["pos"]],
            "orbit_after": orbit_dict(r["orbit"]) if r["orbit"] else None,
        } for r in rows],
        "event_types": ["SEQUENCE"] + [label_for(s) for s in steps],
        "initial_orbit": orbit_dict(initial),
        "final_orbit": orbit_dict(obj.orbit),
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()
