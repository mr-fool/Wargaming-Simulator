"""Regenerate the golden (regression / parity) baselines in tests/golden/.

Run this only when an engine change is intended and reviewed:

    python tests/generate_golden.py

The script prints the scenarios it rewrote. Review the resulting JSON diff
before committing it: the baseline exists to make engine changes visible, so a
regenerated baseline without a reviewed engine change defeats its purpose.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import _harness  # noqa: E402

NOTE = (
    "Regression/parity baseline, not physical validation. Records what "
    "run_scenario.py returned for this bundled scenario at seed 7."
)


def main() -> int:
    _harness.GOLDEN_DIR.mkdir(exist_ok=True)
    for name in _harness.BUNDLED:
        result = _harness.run_bundled(name)
        baseline = {
            "note": NOTE,
            "scenario": name,
            "seed": _harness.SEED,
            "script": "run_scenario.py",
            "summary": _harness.summarize(result),
        }
        path = _harness.GOLDEN_DIR / f"{name}.json"
        with open(path, "w", encoding="utf-8") as f:
            json.dump(baseline, f, indent=2, sort_keys=True)
            f.write("\n")
        print(f"wrote {path.relative_to(_harness.ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
