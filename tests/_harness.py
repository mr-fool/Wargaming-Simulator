"""Shared helpers for the Python test suite.

The tests drive the engine the same way the Node backend does: write a JSON
payload to a temporary file, run one of the entry scripts in
`mini-services/minisim-api/` with that path, and read the single JSON object it
prints. Nothing here imports the engine directly, so the tests exercise the
real process contract (`run_scenario.py`, `verify_mission.py`) rather than a
re-assembled copy of it.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = ROOT / "mini-services" / "minisim-api"
SCENARIO_DIR = API / "minisim_pkg" / "scenarios"
GOLDEN_DIR = Path(__file__).resolve().parent / "golden"

# Every bundled scenario that can be run with `run_scenario.py`.
BUNDLED = ("border_patrol", "escort_mission", "overwatch", "orbital_watch")

# The seed the frontend always sends (`src/app/page.tsx`).
SEED = 7

TIMEOUT_S = 120


class ScriptFailure(AssertionError):
    """An entry script failed: carries its exit code, stdout and stderr."""

    def __init__(self, script: str, rc: int, stdout: str, stderr: str):
        super().__init__(
            f"{script} exited with {rc}\n--- stdout ---\n{stdout[-2000:]}"
            f"\n--- stderr ---\n{stderr[-2000:]}"
        )
        self.script = script
        self.rc = rc
        self.stdout = stdout
        self.stderr = stderr


def run_script(script: str, payload: dict) -> dict:
    """Run one entry script and return its parsed JSON output.

    Raises ScriptFailure (an AssertionError, so pytest reports it as a test
    failure) when the script exits non-zero or does not print one JSON object.
    """
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(payload, f)
        path = f.name
    try:
        out = subprocess.run(
            [sys.executable, str(API / script), path],
            capture_output=True,
            text=True,
            check=False,
            cwd=str(API),
            timeout=TIMEOUT_S,
        )
    finally:
        os.unlink(path)
    if out.returncode != 0:
        raise ScriptFailure(script, out.returncode, out.stdout, out.stderr)
    try:
        return json.loads(out.stdout)
    except json.JSONDecodeError as exc:  # pragma: no cover - defensive
        raise ScriptFailure(script, 0, out.stdout, out.stderr) from exc


def bundled_scenario(name: str) -> dict:
    """The scenario file as bundled, unchanged."""
    with open(SCENARIO_DIR / f"{name}.json", encoding="utf-8") as f:
        return json.load(f)


def run_bundled(name: str, seed: int = SEED) -> dict:
    """Run one bundled scenario through run_scenario.py."""
    return run_script("run_scenario.py", {"scenario": bundled_scenario(name), "seed": seed})


def canonical(value) -> str:
    """Stable JSON text for hashing and comparisons."""
    return json.dumps(value, sort_keys=True, separators=(",", ":"), default=str)


def digest(value) -> str:
    return hashlib.sha256(canonical(value).encode("utf-8")).hexdigest()


def rounded(value, ndigits: int = 6):
    """Recursively round floats so baselines are not sensitive to the last
    bits of a platform's libm."""
    if isinstance(value, float):
        return round(value, ndigits)
    if isinstance(value, dict):
        return {k: rounded(v, ndigits) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [rounded(v, ndigits) for v in value]
    return value


def frames_of(result: dict) -> list:
    """Position/state frames, whichever domain the result came from."""
    if result.get("domain") == "space":
        return result["frames"]
    return result["replay"]["frames"]


def summarize(result: dict) -> dict:
    """The comparable part of a run result.

    Frames are folded into a digest: they are the bulk of the payload and a
    changed frame shows up as a digest mismatch, while events, shots and final
    state stay readable in the diff.
    """
    frames = frames_of(result)
    frame_times = [f["t"] for f in frames]
    common = {
        "domain": result["domain"],
        "frame_count": len(frames),
        "first_t": frame_times[0] if frame_times else None,
        "last_t": frame_times[-1] if frame_times else None,
        "frame_digest": digest(rounded(frames)),
        "events": rounded(result["events"] if "events" in result
                          else result["replay"]["events"]),
    }

    if result["domain"] == "space":
        objects = []
        for o in result["objects"]:
            first = (o.get("segments") or [None])[0]
            objects.append({
                "name": o["name"],
                "side": o["side"],
                "kind": o["kind"],
                "alive": o["alive"],
                "lost_at": o.get("lost_at"),
                "dv_kms": rounded(o.get("dv_kms")),
                "segment_count": len(o.get("segments") or []),
                "first_orbit": rounded(first),
            })
        return {
            **common,
            "name": result["name"],
            "dt": result["dt"],
            "end_time": result["end_time"],
            "objects": objects,
            "stations": [s["name"] for s in result["stations"]],
            "targets": result["targets"],
        }

    replay = result["replay"]
    platforms = replay["platforms"]
    last_frame = frames[-1]["p"] if frames else []
    return {
        **common,
        "name": replay["name"],
        "width": replay["width"],
        "height": replay["height"],
        "end": replay["end"],
        "winner": replay["winner"],
        "losses": replay["losses"],
        "sides": replay["sides"],
        "platforms": [[p["name"], p["side"], p["kind"], p["domain"]] for p in platforms],
        "shots": rounded(replay["shots"]),
        "final_state": {
            p["name"]: rounded(last_frame[i] if i < len(last_frame) else None)
            for i, p in enumerate(platforms)
        },
    }


def diff(expected, actual, path: str = "", limit: int = 12) -> list[str]:
    """Human-readable differences between two summary dicts."""
    out: list[str] = []

    def walk(a, b, where: str):
        if len(out) >= limit:
            return
        if type(a) is not type(b) and not (isinstance(a, (int, float))
                                           and isinstance(b, (int, float))):
            out.append(f"{where or '<root>'}: type {type(a).__name__} != {type(b).__name__}")
            return
        if isinstance(a, dict):
            for key in sorted(set(a) | set(b)):
                if key not in a:
                    out.append(f"{where}.{key}: unexpected value {b[key]!r}")
                elif key not in b:
                    out.append(f"{where}.{key}: missing (was {a[key]!r})")
                else:
                    walk(a[key], b[key], f"{where}.{key}")
        elif isinstance(a, list):
            if len(a) != len(b):
                out.append(f"{where}: length {len(a)} != {len(b)}")
            for i, (x, y) in enumerate(zip(a, b)):
                walk(x, y, f"{where}[{i}]")
        elif a != b:
            out.append(f"{where}: {a!r} != {b!r}")

    walk(expected, actual, path)
    if len(out) >= limit:
        out.append(f"... (stopped after {limit} differences)")
    return out
