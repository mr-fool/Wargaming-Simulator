"""Verify an orbital mission sequence and return PASS/FAIL + Delta-V breakdown.

Reads a JSON payload from argv[1]:
  {
    "orbit": { "alt_km": 300, "inc_deg": 60, ... }   # or full elements
    "sequence": [ { "do": "hohmann", "at": 300, "alt_km": 850 }, ... ],
    "dv_kms": 0.5                                     # fuel budget
  }
Writes one JSON object to stdout:
  {
    "ok": true/false,
    "total_dv_kms": 0.123,
    "rows": [ { "step": 0, "at": 0, "label": "...", "dv_kms": 0.001,
                "ok": true, "why": "", "orbit_after": {...} }, ... ],
    "event_types": [ "SEQUENCE", "Hohmann", "Circularize", ... ]
  }
"""
import json
import math
import sys
import os

# Import minisim from the bundled package
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "minisim_pkg"))

from minisim.space import Orbit, plan_mission, ATMOSPHERE_KM, RE


def orbit_to_dict(o: Orbit) -> dict:
    return {
        "a_km": o.a, "e": o.e,
        "inc_deg": math.degrees(o.inc),
        "raan_deg": math.degrees(o.raan),
        "argp_deg": math.degrees(o.argp),
        "m_deg": math.degrees(o.m0),
        "period_s": o.period,
        "perigee_alt_km": o.perigee_alt,
        "apogee_alt_km": o.apogee_alt,
    }


def event_label(step: dict) -> str:
    do = step.get("do", "")
    mapping = {
        "tangent": "TANGENT",
        "circularize": "CIRCULARIZE",
        "change_inclination": "CHANGE_INCLINATION",
        "burn": "BURN",
        "rendezvous": "RENDEZVOUS",
        "hohmann": "HOHMANN",
    }
    return mapping.get(do, do.upper())


def normalize_sequence(seq: list) -> list:
    """Convert user-friendly step names to minisim's step dicts.
    User can write { "do": "hohmann", "alt_km": 850 } — we translate to
    a tangent/circularize pair, the way plan_mission expects.
    """
    out = []
    for s in seq:
        do = s.get("do", "")
        if do == "hohmann":
            alt = float(s.get("alt_km", 1000))
            out.append({"do": "tangent", "apsis_alt_km": alt,
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
            out.append({"do": "circularize",
                        "when": "apoapsis" if alt > 0 else "periapsis",
                        "at": s.get("at", 0)})
        elif do == "sequence":
            continue
        elif do == "tangent":
            out.append({"do": "tangent",
                        "apsis_alt_km": float(s.get("apsis_alt_km", s.get("alt_km", 1000))),
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
        elif do == "circularize":
            out.append({"do": "circularize",
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
        elif do == "change_inclination":
            out.append({"do": "change_inclination",
                        "inc_deg": float(s.get("inc_deg", 0)),
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
        elif do == "burn":
            out.append({"do": "burn",
                        "prograde_ms": float(s.get("prograde_ms", 0)),
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
        elif do == "rendezvous":
            out.append({"do": "rendezvous",
                        "target": s.get("target", ""),
                        "tof_s": float(s.get("tof_s", 3000)),
                        "standoff_km": float(s.get("standoff_km", 20)),
                        "when": s.get("when", "now"), "at": s.get("at", 0)})
        else:
            out.append(s)
    return out


def main():
    with open(sys.argv[1]) as f:
        payload = json.load(f)

    orbit = Orbit.from_spec(payload["orbit"])
    seq = normalize_sequence(payload.get("sequence", []))
    budget = payload.get("dv_kms")

    # Build a target map for any rendezvous steps
    targets = {}
    for s in seq:
        if s.get("do") == "rendezvous":
            tname = s.get("target")
            # caller may pass target_orbits: {name: spec}
            spec = payload.get("target_orbits", {}).get(tname)
            if spec:
                targets[tname] = Orbit.from_spec(spec)

    rows_raw = plan_mission(orbit, seq, t0=0.0, budget_kms=budget, targets=targets)

    event_types = ["SEQUENCE"] + [event_label(s) for s in seq]
    rows_out = []
    total_dv = 0.0
    overall_ok = True
    for r in rows_raw:
        total_dv += r["dv_kms"]
        if not r["ok"]:
            overall_ok = False
        rows_out.append({
            "step": r["step"],
            "at": round(r["at"], 1),
            "label": r["label"],
            "dv_kms": round(r["dv_kms"], 4),
            "dv_ms": round(r["dv_kms"] * 1000, 2),
            "ok": r["ok"],
            "why": r["why"],
            "pos_km": [round(c, 1) for c in r["pos"]],
            "orbit_after": orbit_to_dict(r["orbit"]) if r["orbit"] else None,
        })

    out = {
        "ok": overall_ok,
        "total_dv_kms": round(total_dv, 4),
        "total_dv_ms": round(total_dv * 1000, 2),
        "budget_kms": budget,
        "within_budget": budget is None or total_dv <= budget + 1e-9,
        "rows": rows_out,
        "event_types": event_types,
        "initial_orbit": orbit_to_dict(orbit),
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()
