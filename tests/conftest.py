"""pytest configuration: make `_harness` importable and share expensive runs.

Each bundled scenario is executed at most once per test session; the run takes
under a second, but the golden and invariant suites both need the same seed-7
output.
"""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

import _harness  # noqa: E402


@pytest.fixture(scope="session")
def bundled_runs() -> dict:
    """seed-7 output of every bundled scenario, keyed by scenario name."""
    return {name: _harness.run_bundled(name) for name in _harness.BUNDLED}
