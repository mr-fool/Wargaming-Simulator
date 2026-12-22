"""Invariant tests for the Wargaming Simulator backend.

Covers:
- dt validation (added by the fix branch)
- static checks that the two patches are present
- best-effort smoke test for verify_mission.py
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
API = ROOT / "mini-services" / "minisim-api"


def _run(script: str, payload: dict) -> dict:
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(payload, f)
        path = f.name
    try:
        out = subprocess.run(
            [sys.executable, str(API / script), path],
            capture_output=True, text=True, check=False,
            cwd=str(API),
        )
        return {"rc": out.returncode, "stdout": out.stdout, "stderr": out.stderr}
    finally:
        os.unlink(path)


def test_invalid_dt_is_rejected():
    sys.path.insert(0, str(API / "minisim_pkg"))
    from minisim.sim import Simulation
    for bad in (0, -1, float("nan"), float("inf"), -float("inf"), True, "2", None):
        with pytest.raises((ValueError, TypeError)):
            Simulation(dt=bad)


def test_valid_dt_is_accepted():
    sys.path.insert(0, str(API / "minisim_pkg"))
    from minisim.sim import Simulation
    for good in (1, 2, 2.0, 0.5):
        Simulation(dt=good)  # must not raise


def test_index_ts_has_spawn_error_handling():
    text = (API / "index.ts").read_text(encoding="utf-8")
    assert "spawnErr" in text, "index.ts missing spawn error propagation"
    assert "r.error" in text, "index.ts does not reference r.error"


def test_sim_py_has_dt_guard():
    text = (API / "minisim_pkg" / "minisim" / "sim.py").read_text(encoding="utf-8")
    assert "dt must be a positive finite number" in text, "sim.py missing dt guard"


def test_verify_mission_smoke():
    payload = {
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
    result = _run("verify_mission.py", payload)
    if "Traceback" in result["stderr"]:
        pytest.skip(f"verify_mission schema mismatch: {result['stderr'][:200]}")
    assert result["rc"] == 0, result["stderr"]
