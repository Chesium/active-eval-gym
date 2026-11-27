"""Export a parity fixture from the Python reference implementation of Lemma stage3_intervals.

Runs `quadratic_model` from scripts/t3_targeting_certificate_audit.py (the degree-1 and degree-2 coefficients
S_H1, S_H2 of the cost recursion and the remainder matrix R_H) on three pinned instances, and writes their inputs
and outputs to tests/fixtures/parity.json. tests/parity.test.js recomputes the same matrices with lab/coverage.js.

Run from the repository root:

    uv run python ese6180/atlas-overlay/tools/parity.py

The instances are fixed in this file (no randomness except one numpy Generator with a declared seed).
"""

from __future__ import annotations

import hashlib
import json
import sys
from datetime import date
from pathlib import Path

import numpy as np

OVERLAY = Path(__file__).resolve().parents[1]
ROOT = OVERLAY.parents[1]
AUDIT_SCRIPT = ROOT / "scripts" / "t3_targeting_certificate_audit.py"
OUT = OVERLAY / "tests" / "fixtures" / "parity.json"
SEED = 20261123

sys.path.insert(0, str(ROOT / "scripts"))
from t3_targeting_certificate_audit import quadratic_model  # noqa: E402

from active_eval_gym.linear_updates import LinearFamily  # noqa: E402


def double_integrator():
    """Three masses of the discretized double integrator with drag; one input."""
    dt, drag = 0.5, 0.4
    thetas = [0.6, 1.0, 1.7]
    a = np.array([[[1.0, dt], [0.0, 1.0 - drag * dt / th]] for th in thetas])
    b = np.array([[[dt * dt / (2 * th)], [dt / th]] for th in thetas])
    gain = np.array([[0.5, 0.8]])
    direction = np.array([[0.6, -0.8]])
    return {
        "name": "double integrator with drag (n=2, m=1)",
        "a": a, "b": b, "q": np.eye(2), "r": np.array([[0.1]]),
        "gain": gain, "delta": 0.37 * direction, "horizon": 5,
    }


def random_n3_m2():
    """Two random plants with three states and two inputs (numpy Generator, seed SEED)."""
    rng = np.random.default_rng(SEED)
    a = rng.normal(size=(2, 3, 3))
    a /= np.linalg.norm(a, ord=2, axis=(-2, -1))[:, None, None] / 0.9
    b = rng.normal(size=(2, 3, 2))
    lower = rng.normal(size=(3, 3)) * 0.5
    q = np.eye(3) + lower @ lower.T
    r = 0.2 * np.eye(2)
    gain = 0.4 * rng.normal(size=(2, 3))
    delta = rng.normal(size=(2, 3))
    delta *= 0.3 / np.linalg.norm(delta)
    return {"name": "random (n=3, m=2)", "a": a, "b": b, "q": q, "r": r, "gain": gain, "delta": delta, "horizon": 4}


def three_plant():
    """The 18 Nov three-plant fixture (n=1, m=2) at K = 0, moved 0.02 along the targeted unit direction."""
    a = np.array([[[0.6]], [[0.575]], [[0.3]]])
    b = np.array([[[1.0, 0.0]], [[1.0, 0.0]], [[0.0, 6.0]]])
    unit = np.array([[235.0], [144.0]]) / np.sqrt(75961.0)
    return {
        "name": "three-plant fixture (n=1, m=2)",
        "a": a, "b": b, "q": np.eye(1), "r": 0.1 * np.eye(2),
        "gain": np.zeros((2, 1)), "delta": 0.02 * unit, "horizon": 2,
    }


def main() -> None:
    cases = []
    for build in (double_integrator, random_n3_m2, three_plant):
        case = build()
        family = LinearFamily(case["a"], case["b"], case["q"], case["r"])
        s1, s2, tail = quadratic_model(family, case["gain"], case["delta"], case["horizon"])
        cases.append({
            "name": case["name"],
            "inputs": {k: np.asarray(case[k]).tolist() for k in ("a", "b", "q", "r", "gain", "delta")}
            | {"horizon": case["horizon"]},
            "outputs": {"S_H1": s1.tolist(), "S_H2": s2.tolist(), "R_H": tail.tolist()},
        })
    digest = hashlib.sha256(AUDIT_SCRIPT.read_bytes()).hexdigest()
    payload = {
        "generator": "ese6180/atlas-overlay/tools/parity.py",
        "reference": "scripts/t3_targeting_certificate_audit.py::quadratic_model",
        "reference_sha256": digest,
        "numpy": np.__version__,
        "python": sys.version.split()[0],
        "seed": SEED,
        "date": date.today().isoformat(),
        "conventions": "a: (plants, n, n); b: (plants, n, m); gain, delta: (m, n); outputs per plant (n, n)",
        "cases": cases,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=1) + "\n")
    print(f"wrote {OUT.relative_to(ROOT)}: {len(cases)} cases, reference sha256 {digest[:12]}")


if __name__ == "__main__":
    main()
