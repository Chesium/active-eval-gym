"""Check one-step T3 coverage comparisons on the retained Figure 1(c) families."""

import argparse
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

from active_eval_gym.linear_family_study import _load_family
from active_eval_gym.linear_updates import (
    ConditionGrid,
    LinearFamily,
    cost_gradients,
    cost_matrices,
    policy_actions,
    trajectory_costs,
)


def angular_coverage_gradient(family, gain, horizon, threshold, ids, weights):
    """Gradient of uniform-angle coverage from eigenvalues straddling the threshold."""
    matrices = cost_matrices(family, gain, horizon)
    eigenvalues, vectors = np.linalg.eigh(matrices)
    axes = ConditionGrid(
        np.repeat(np.arange(len(matrices)), 2),
        vectors.transpose(0, 2, 1).reshape(-1, 2),
        np.full(2 * len(matrices), 1 / (2 * len(matrices))),
    )
    _, gradients = cost_gradients(family, axes, gain, horizon)
    result = np.zeros_like(gain)
    for plant, (low, high) in enumerate(eigenvalues):
        if min(abs(threshold - low), abs(high - threshold)) < 1e-10:
            return None  # A critical threshold has no guaranteed angular derivative.
        if low < threshold < high:
            fraction = (threshold - low) / (high - low)
            density = 1.0 / (np.pi * np.sqrt((threshold - low) * (high - threshold)))
            low_gradient, high_gradient = gradients[2 * plant : 2 * plant + 2]
            result -= (
                weights[ids == plant].sum()
                * density
                * ((1 - fraction) * low_gradient + fraction * high_gradient)
            )
    return result


def cost_coefficients(family, gain, delta, horizon):
    """One cost matrix per polynomial degree and plant on the proposed gain ray."""
    loops = family.closed_loops(gain)
    perturbation = -family.b @ delta
    transposed = loops.transpose(0, 2, 1)
    perturbed_t = perturbation.transpose(0, 2, 1)
    linear_weight = gain.T @ family.r @ delta
    weights = (
        family.q + gain.T @ family.r @ gain,
        linear_weight + linear_weight.T,
        delta.T @ family.r @ delta,
    )
    # Coefficient k holds one matrix per plant. The degree grows by two per stage.
    coef = np.zeros((1, *loops.shape))
    for _ in range(horizon):
        count = len(coef)
        new = np.zeros((count + 2, *loops.shape))
        new[:count] = transposed @ coef @ loops
        new[1 : count + 1] += (
            transposed @ coef @ perturbation + perturbed_t @ coef @ loops
        )
        new[2:] += perturbed_t @ coef @ perturbation
        for power, weight in enumerate(weights):
            new[power] += weight
        coef = new
    return coef


def cost_interval(family, grid, gain, delta, horizon, old_costs):
    """Bound the change at t=1 in x' S_H(K+t delta) x around its initial slope."""
    coef = cost_coefficients(family, gain, delta, horizon)
    ids, resets = grid
    slope = np.einsum("zi,zij,zj->z", resets, coef[1, ids], resets)
    tail = np.linalg.norm(coef[2:], ord=2, axis=(-2, -1)).sum(axis=0)
    remainder = tail[ids] * np.einsum("zi,zi->z", resets, resets)
    return old_costs + slope - remainder, old_costs + slope + remainder


def check_family(root, entry):
    raw, runs = _load_family(root, entry)
    family = LinearFamily(raw["a"], raw["b"], raw["q"], raw["r"])
    chosen = {
        row["target"]: row["rounds"][0]
        for row in runs["records"]
        if row["mode"] == "fixed" and row["selector"] == "erm_first"
    }
    gain = raw["gains"][0]
    grid = (raw["plant_ids"], raw["resets"])
    threshold, weights = float(raw["threshold"]), raw["weights"]

    def saved_costs(index):
        states = raw["states"][index]
        actions = policy_actions(raw["gains"][index], states)
        return trajectory_costs(family, states, actions)

    old = saved_costs(0)
    initial = weights @ (old <= threshold)
    horizon = raw["states"].shape[2] - 1
    angular_gradient = angular_coverage_gradient(
        family, gain, horizon, threshold, raw["plant_ids"], weights
    )
    intervals, outcomes, cost_bounds, slopes = {}, {}, {}, {}
    for arm in ("background", "boundary"):
        step = chosen[arm]
        assert step["old_gain"] == 0
        delta = (
            step["step"] * np.asarray(step["direction"])
            if step["step"]
            else np.zeros_like(gain)
        )
        np.testing.assert_allclose(gain + delta, raw["gains"][step["new_gain"]])
        lower, upper = cost_interval(family, grid, gain, delta, horizon, old)
        # Pad outwards for the float64 diagnostic. The theorem uses exact arithmetic.
        pad = 1e-10 * np.maximum(1.0, np.maximum(np.abs(lower), np.abs(upper)))
        lower, upper = lower - pad, upper + pad
        cost_bounds[arm] = (lower, upper)
        radius = np.linalg.norm(delta)
        if radius and angular_gradient is not None:
            slopes[arm] = np.vdot(angular_gradient, delta) / radius
        actual = saved_costs(step["new_gain"])
        if np.any(actual < lower) or np.any(actual > upper):
            raise AssertionError(f"Cost escaped its interval for {entry['family_id']}")
        intervals[arm] = (
            weights @ (upper <= threshold),
            weights @ (lower <= threshold),
        )
        outcomes[arm] = weights @ (actual <= threshold)
    low, high = intervals["boundary"][0], intervals["background"][1]
    targeted, baseline = outcomes["boundary"], outcomes["background"]
    base_low, base_high = cost_bounds["background"]
    tar_low, tar_high = cost_bounds["boundary"]
    movement = np.maximum.reduce(
        [abs(bound - old) for bound in (base_low, base_high, tar_low, tar_high)]
    )
    active = abs(old - threshold) <= movement
    ordered = np.all(tar_high[active] <= base_low[active])
    witness = (old > threshold) & (tar_high <= threshold) & (base_low > threshold)
    retained = np.all(tar_high[old <= threshold] <= threshold)
    return {
        "observed_win": int(targeted > baseline),
        "observed_tie": int(targeted == baseline),
        "observed_loss": int(targeted < baseline),
        "bounded_win": int(low > high),
        "observed_win_and_gain": int(targeted > max(initial, baseline)),
        "bounded_win_and_gain": int(low > max(initial, high)),
        "ordered_win_and_gain": int(ordered and retained and np.any(witness)),
        "slopes_compared": int(len(slopes) == 2),
        "better_unit_slope": int(
            len(slopes) == 2 and slopes["boundary"] > slopes["background"] + 1e-10
        ),
        "inconclusive": int(
            low <= high and intervals["boundary"][1] >= intervals["background"][0]
        ),
        "observed_gap_pp": 100 * (targeted - baseline),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "run", type=Path, nargs="?", default=Path("artifacts/linear-crossed-study-v1")
    )
    root = parser.parse_args().run
    manifest = json.loads((root / "manifest.json").read_text())
    totals = defaultdict(Counter)
    for entry in manifest["families"]:
        result = totals[entry["family_type"]]
        result["families"] += 1
        if entry["status"] == "no_shared_certificate":
            continue
        if entry["status"] != "selected":
            raise ValueError(f"Unexpected status {entry['status']}")
        result["eligible"] += 1
        result.update(check_family(root, entry))
    for kind, result in totals.items():
        result["mean_observed_gap_pp"] = (
            result.pop("observed_gap_pp") / result["eligible"]
        )
        print(kind, json.dumps(dict(result), sort_keys=True))


if __name__ == "__main__":
    main()
