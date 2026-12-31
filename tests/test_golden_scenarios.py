"""Golden (regression / parity) baselines for the four bundled scenarios.

WHAT THIS IS: a snapshot of what the engine currently produces for each
bundled scenario at seed 7, stored in `tests/golden/<scenario>.json`. It exists
so that a change to `minisim_pkg`, `mission_ext.py` or an entry script that
alters results cannot land unnoticed.

WHAT THIS IS NOT: physical validation. A passing golden test says the output
is unchanged, not that the model is right. See the "Physics Fidelity Findings"
table in the Phase 1 report for what the engine actually models.

If a mismatch is expected (a deliberate, reviewed engine change), regenerate
the baselines with:

    python tests/generate_golden.py

and include the regenerated files in the same commit as the engine change.
"""
import json

import pytest

import _harness


def _baseline(name: str) -> dict:
    path = _harness.GOLDEN_DIR / f"{name}.json"
    if not path.exists():  # pragma: no cover - defensive
        pytest.fail(f"missing golden baseline {path}; run python tests/generate_golden.py")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_golden_output_is_unchanged(name, bundled_runs):
    expected = _baseline(name)
    actual = _harness.summarize(bundled_runs[name])

    differences = _harness.diff(expected["summary"], actual)
    assert not differences, (
        f"{name}: engine output changed since the baseline was recorded.\n"
        + "\n".join(differences)
        + "\nIf the change is intended, regenerate with "
        "`python tests/generate_golden.py` and review the diff."
    )


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_same_seed_gives_the_same_output(name):
    """The engine must be deterministic for a fixed seed: two runs in a row
    produce byte-identical JSON."""
    first = _harness.run_bundled(name)
    second = _harness.run_bundled(name)
    assert _harness.canonical(first) == _harness.canonical(second)


@pytest.mark.parametrize("name", _harness.BUNDLED)
def test_baseline_records_the_seed_and_script(name):
    baseline = _baseline(name)
    assert baseline["scenario"] == name
    assert baseline["seed"] == _harness.SEED
    assert baseline["script"] == "run_scenario.py"
    assert "not physical validation" in baseline["note"]
