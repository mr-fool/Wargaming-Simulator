"""Mission-step support shared by run_scenario.py and verify_mission.py.

The editor writes every satellite's steps into the time-tagged "sequence"
list ({"do": ..., "at": seconds, ...}). minisim's runtime only executes
hohmann / burn / rendezvous there; tangent, circularize and
change_inclination exist only in the separate condition-based planner
(plan_mission). This module teaches the runtime the missing steps, reusing
plan_mission's own maths, so that:

  * every step the editor offers actually runs, and
  * Verify Mission and Run go through exactly the same code.

It patches SpaceSim at import time instead of editing the bundled package.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "minisim_pkg"))

from minisim import space as _space  # noqa: E402
from minisim.space import SpaceSim, plan_mission, time_to, WHEN  # noqa: E402

_NATIVE_EXECUTE = SpaceSim._execute
_PLANNED = ("tangent", "circularize", "change_inclination")


def normalize_step(step):
    """Fill defaults and convert editor units to engine units."""
    s = dict(step)
    do = s.get("do", "")
    s.setdefault("at", 0.0)
    s["at"] = float(s["at"] or 0.0)
    when = s.get("when", "now")
    s["when"] = when if when in WHEN else "now"
    if do == "burn" and "prograde_ms" in s and "prograde" not in s:
        s["prograde"] = float(s["prograde_ms"]) / 1000.0      # m/s -> km/s
    if do == "tangent":
        s["apsis_alt_km"] = float(s.get("apsis_alt_km", s.get("alt_km", 1000)))
    if do == "hohmann":
        s["alt_km"] = float(s.get("alt_km", 1000))
    if do == "change_inclination":
        s["inc_deg"] = float(s.get("inc_deg", 0))
    if do == "rendezvous":
        s["tof_s"] = float(s.get("tof_s", 3000))
        s["standoff_km"] = float(s.get("standoff_km", 20))
    return s


def normalize_scenario(scn):
    """Normalize every object's sequence in a scenario dict (in place copy)."""
    out = dict(scn)
    objs = []
    for o in scn.get("objects", []):
        o = dict(o)
        if o.get("sequence"):
            o["sequence"] = [dict(normalize_step(s), _step=i)
                             for i, s in enumerate(o["sequence"])]
        objs.append(o)
    out["objects"] = objs
    return out


def _execute(self, obj, item):
    do = item.get("do")
    step_id = item.get("_step")
    self._cur_step = (obj.name, step_id)
    when = item.get("when", "now")

    # Wait for an orbital point ("apoapsis", "ascending_node", ...) first.
    if when != "now" and do != "sequence":
        wait = time_to(obj.orbit, item["at"], when)
        obj.sequence.append(dict(item, at=item["at"] + wait, when="now"))
        return

    if do == "sequence":                       # marker only
        return
    if do in _PLANNED:
        step = {k: v for k, v in item.items() if k not in ("at", "when", "_step")}
        rows = plan_mission(obj.orbit, [dict(step, when="now")], t0=item["at"])
        if rows:
            self._burn(obj, item["at"], tuple(rows[0]["dv"]), rows[0]["label"])
        return

    before = len(obj.sequence)
    _NATIVE_EXECUTE(self, obj, item)
    # Follow-up burns the engine schedules (Hohmann circularise, rendezvous
    # match) belong to the same editor step.
    for follow in obj.sequence[before:]:
        follow.setdefault("_step", step_id)


SpaceSim._execute = _execute


def orbit_dict(o):
    return {
        "a_km": o.a, "e": o.e,
        "inc_deg": math.degrees(o.inc),
        "raan_deg": math.degrees(o.raan),
        "argp_deg": math.degrees(o.argp),
        "m0_deg": math.degrees(o.m0),
        "epoch_s": o.epoch,
        "period_s": o.period,
        "perigee_alt_km": o.perigee_alt,
        "apogee_alt_km": o.apogee_alt,
    }


__all__ = ["normalize_step", "normalize_scenario", "orbit_dict", "SpaceSim", "_space"]
