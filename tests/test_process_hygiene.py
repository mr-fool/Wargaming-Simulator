"""Process hygiene for the engine entry scripts.

The backend runs `run_scenario.py` as a child process and kills it when a run
exceeds its time budget or the client disconnects. The scenario payload is
staged inside the scenarios directory (so relative "plugins" and "catalogue"
paths resolve), so the kill path has to remove it too — otherwise every
cancelled run leaves a `tmp*.tmp` file behind.
"""
from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import _harness  # noqa: E402

WAIT_S = 30


def _staged() -> set[str]:
    return {p.name for p in _harness.SCENARIO_DIR.glob("*.tmp")}


def test_a_normal_run_leaves_nothing_staged() -> None:
    before = _staged()
    _harness.run_bundled("border_patrol")
    assert _staged() == before


def test_sigterm_removes_the_staged_scenario() -> None:
    payload = {
        "scenario": json.loads((_harness.SCENARIO_DIR / "border_patrol.json").read_text()),
        "seed": _harness.SEED,
    }
    before = _staged()
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(payload, f)
        path = f.name
    try:
        proc = subprocess.Popen(
            [sys.executable, str(_harness.API / "run_scenario.py"), path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        deadline = time.time() + WAIT_S
        while time.time() < deadline and not (_staged() - before):
            if proc.poll() is not None:
                raise AssertionError(
                    f"run_scenario.py exited early ({proc.returncode}): "
                    f"{proc.stderr.read().decode()[-2000:]}"
                )
            time.sleep(0.02)
        assert _staged() - before, "the engine should have staged a payload by now"

        proc.send_signal(signal.SIGTERM)
        proc.wait(timeout=WAIT_S)

        assert proc.returncode != 0, "a killed run must not report success"
        assert _staged() == before, "the staged payload must be removed on SIGTERM"
    finally:
        os.unlink(path)
