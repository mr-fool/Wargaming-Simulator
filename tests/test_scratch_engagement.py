"""End-to-end regression for the scratch editor's default fighter engagement."""
from __future__ import annotations

import _harness


def test_edge_spawned_scratch_fighters_detect_fire_and_resolve():
    fighter = {
        "kind": "fighter",
        "domain": "air",
        "icon": "fighter",
        "max_speed": 0.28,
        "hp": 1,
        "signature": 1,
        "comms_km": 150,
        "altitude": 9,
        "fuel": 1100,
        "burn_per_km": 1,
        "sensors": [{
            "range_km": 70,
            "p_detect": 0.85,
            "scan_s": 4,
            "fov_deg": 120,
            "domains": ["air"],
        }],
        "weapons": [{
            "name": "air missile",
            "range_km": 35,
            "speed_kms": 1,
            "pk": 0.5,
            "damage": 1,
            "ammo": 4,
            "reload_s": 8,
            "domains": ["air"],
        }],
        "behaviors": ["engage", "orders", "retreat", "pursue", "patrol", "hold"],
    }
    faster_fighter = {
        **fighter,
        "max_speed": 0.3,
        "sensors": [{
            "range_km": 80,
            "p_detect": 0.88,
            "scan_s": 4,
            "fov_deg": 120,
            "domains": ["air"],
        }],
    }
    scenario = {
        "domain": "air-ground",
        "name": "scratch-1v1",
        "world": {"width": 300, "height": 200},
        "dt": 2,
        "end_time": 3600,
        "templates": {"mig": fighter, "f16": faster_fighter},
        "platforms": [
            {
                "name": "mig-29-1",
                "template": "mig",
                "side": "blue",
                "pos": [20, 100],
                "heading": 0,
                "waypoints": [[150, 100]],
            },
            {
                "name": "f-16-2",
                "template": "f16",
                "side": "red",
                "pos": [280, 100],
                "heading_deg": 180,
                "waypoints": [[150, 100]],
            },
        ],
    }

    result = _harness.run_script("run_scenario.py", {"scenario": scenario, "seed": 7})
    replay = result["replay"]
    event_types = [event[1] for event in replay["events"]]

    assert event_types.count("DETECT") >= 2
    assert replay["shots"]
    assert "KILL" in event_types
    assert replay["winner"] in ("blue", "red")
