"""Engine input checks and the Verify Mission entry point.

Everything here tests observable behaviour of the engine or of the entry
scripts. There are no checks on source text: a test that greps a file for a
string passes as long as the string survives, whether or not the code works.
"""
import json
import sys

import pytest

import _harness


def _simulation_class():
    """The engine's Simulation class, imported the way run_scenario.py does."""
    sys.path.insert(0, str(_harness.API / "minisim_pkg"))
    from minisim.sim import Simulation

    return Simulation


def test_invalid_dt_is_rejected():
    Simulation = _simulation_class()
    for bad in (0, -1, float("nan"), float("inf"), -float("inf"), True, "2", None):
        with pytest.raises((ValueError, TypeError)):
            Simulation(dt=bad)


def test_valid_dt_is_accepted():
    Simulation = _simulation_class()
    for good in (1, 2, 2.0, 0.5):
        Simulation(dt=good)  # must not raise


def test_run_rejects_invalid_dt_through_the_script():
    """A bad dt must fail the run instead of producing a replay."""
    scenario = {
        "name": "bad-dt",
        "dt": 0,
        "end_time": 60,
        "world": {"width": 300, "height": 200},
        "platforms": [],
    }
    with pytest.raises(_harness.ScriptFailure) as excinfo:
        _harness.run_script("run_scenario.py", {"scenario": scenario, "seed": 7})
    assert "dt must be a positive finite number" in excinfo.value.stderr


def test_duplicate_platform_names_are_rejected():
    scenario = {
        "name": "dupes",
        "dt": 2,
        "end_time": 60,
        "world": {"width": 300, "height": 200},
        "platforms": [
            {"name": "Same", "side": "blue", "pos": [10, 10]},
            {"name": "Same", "side": "red", "pos": [20, 20]},
        ],
    }
    with pytest.raises(_harness.ScriptFailure) as excinfo:
        _harness.run_script("run_scenario.py", {"scenario": scenario, "seed": 7})
    assert "duplicate platform name" in excinfo.value.stderr


def _verify_payload() -> dict:
    return {
        "scenario": {
            "domain": "space",
            "name": "verify",
            "dt": 10,
            "end_time": 10000,
            "objects": [{
                "name": "Sat-1",
                "side": "blue",
                "orbit": {"alt_km": 800, "inc_deg": 53, "raan_deg": 0, "u_deg": 0},
                "dv_kms": 0.5,
                "sequence": [{"at": 0, "do": "circularize"}],
            }],
        },
        "object": "Sat-1",
    }


def test_verify_mission_returns_a_plan_report():
    """Verify Mission must answer with a JSON report for a valid plan.

    This used to skip whenever Python printed a traceback, so a broken verify
    path could pass forever. A traceback is a failure here.
    """
    result = _harness.run_script("verify_mission.py", _verify_payload())

    assert result["ok"] is True
    assert result["total_dv_kms"] == 0.0          # circularizing a circle is free
    assert result["within_budget"] is True
    assert result["budget_kms"] == 0.5
    assert [row["label"] for row in result["rows"]] == ["circularize"]
    assert result["initial_orbit"]["perigee_alt_km"] == pytest.approx(800.0)
    assert result["final_orbit"]["perigee_alt_km"] == pytest.approx(800.0)


def test_verify_mission_reports_an_affordable_plan():
    """A plan that fits the budget reports the burn cost and spends it."""
    payload = _verify_payload()
    payload["scenario"]["objects"][0]["sequence"] = [
        {"at": 0, "do": "change_inclination", "inc_deg": 55}
    ]
    payload["scenario"]["objects"][0]["dv_kms"] = 0.5
    result = _harness.run_script("verify_mission.py", payload)

    assert result["ok"] is True
    assert result["rows"][0]["ok"] is True
    # 2 * v * sin(delta_i / 2) at 800 km for a 2 degree plane change.
    assert result["total_dv_kms"] == pytest.approx(0.26, abs=0.01)
    assert result["total_dv_kms"] <= result["budget_kms"]


def test_verify_mission_reports_an_unaffordable_plan():
    """A burn the budget cannot pay for is reported as a failed row and the
    plan is reported as over budget.

    The engine aborts the burn instead of over-spending, so `total_dv_kms`
    (what was spent) stays 0. `within_budget` answers a different question -
    does the plan fit - and must say no.
    """
    payload = _verify_payload()
    payload["scenario"]["objects"][0]["sequence"] = [
        {"at": 0, "do": "change_inclination", "inc_deg": 90}
    ]
    payload["scenario"]["objects"][0]["dv_kms"] = 0.01
    result = _harness.run_script("verify_mission.py", payload)

    assert result["ok"] is False
    assert result["rows"][0]["ok"] is False
    assert "lacks fuel" in result["rows"][0]["why"]
    assert result["total_dv_kms"] == 0.0
    assert result["rows"][0]["orbit_after"] is None
    assert result["planned_dv_kms"] > result["budget_kms"]
    assert result["within_budget"] is False


def test_verify_mission_rejects_an_unknown_object():
    payload = _verify_payload()
    payload["object"] = "No-Such-Satellite"
    with pytest.raises(_harness.ScriptFailure) as excinfo:
        _harness.run_script("verify_mission.py", payload)
    assert "is not in the scenario" in excinfo.value.stderr


# --- S1: satellites written at the top level reach the overhead model --------

def _satellite_scenario(with_origin=True) -> dict:
    scenario = _harness.bundled_scenario("border_patrol")
    scenario.pop("space", None)
    scenario["satellites"] = [{
        "name": "Argus", "side": "blue",
        "orbit": {"alt_km": 700, "inc_deg": 60, "pass_at_s": 600},
        "sensor": {"min_elev_deg": 40, "domains": ["ground"],
                   "p_detect": 0.7, "scan_s": 10},
    }]
    if with_origin:
        scenario["space"] = {"origin": {"lat": 35.0, "lon": 45.0}}
    return scenario


def test_top_level_satellites_fly_over_an_air_ground_scenario():
    """The editor writes `satellites` at the top level; the engine used to read
    only `space.satellites`, so an editor satellite never did anything."""
    result = _harness.run_script("run_scenario.py",
                                 {"scenario": _satellite_scenario(), "seed": 7})
    events = result["replay"]["events"]
    assert [e for e in events if e[1] == "PASS"], "the satellite never came into view"
    assert [e for e in events if "satellite Argus detects" in e[2]],         "the satellite never reported a detection"
    assert result["replay"]["space"]["satellites"][0]["name"] == "Argus"


def test_satellites_without_a_map_origin_are_rejected_with_a_message():
    scenario = _satellite_scenario(with_origin=False)
    with pytest.raises(_harness.ScriptFailure) as excinfo:
        _harness.run_script("run_scenario.py", {"scenario": scenario, "seed": 7})
    assert 'space.origin' in excinfo.value.stderr
    assert "KeyError" not in excinfo.value.stderr


def test_a_satellite_listed_twice_is_merged_by_name():
    scenario = _satellite_scenario()
    scenario["space"]["satellites"] = [dict(scenario["satellites"][0])]
    result = _harness.run_script("run_scenario.py", {"scenario": scenario, "seed": 7})
    assert len(result["replay"]["space"]["satellites"]) == 1


def test_run_output_is_one_json_object(bundled_runs):
    """The backend parses stdout with JSON.parse, so a run must print exactly
    one JSON object and nothing else."""
    for name, result in bundled_runs.items():
        assert isinstance(result, dict), name
        assert result["domain"] in {"space", "air-ground"}, name
        assert json.dumps(result), name
