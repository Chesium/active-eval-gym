"""Compare T3 enclosures on retained, paired first-round proposals."""

import argparse
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from t3_targeting_check import cost_coefficients

from active_eval_gym.linear_family_study import _load_family
from active_eval_gym.linear_updates import (
    LinearFamily,
    UpdateSpec,
    circle_grid,
    policy_actions,
    target_law,
    trajectory_costs,
)


def transpose(matrices):
    return matrices.swapaxes(-1, -2)


def matrix_absolute(matrices):
    """Spectral absolute value, so -|A| <= A <= |A| for symmetric A."""
    values, vectors = np.linalg.eigh((matrices + transpose(matrices)) / 2)
    return (vectors * np.abs(values)[..., None, :]) @ transpose(vectors)


def quadratic_model(family, gain, delta, horizon):
    """Old coefficients through degree two, with a matrix bound on the endpoint tail."""
    g = family.closed_loops(gain)
    e = -family.b @ delta
    moved = g + e
    w0 = family.q + gain.T @ family.r @ gain
    cross = gain.T @ family.r @ delta
    w1, w2 = cross + cross.T, delta.T @ family.r @ delta
    s0, s1, s2, tail = np.zeros((4, *g.shape))
    for _ in range(horizon):
        cross0 = transpose(e) @ s0 @ g
        cross1 = transpose(e) @ s1 @ g
        cross2 = transpose(e) @ s2 @ g
        third = cross2 + transpose(cross2) + transpose(e) @ s1 @ e
        fourth = transpose(e) @ s2 @ e
        tail = (
            transpose(moved) @ tail @ moved
            + matrix_absolute(third)
            + matrix_absolute(fourth)
        )
        s2 = (
            w2
            + transpose(g) @ s2 @ g
            + cross1
            + transpose(cross1)
            + transpose(e) @ s0 @ e
        )
        s1 = w1 + transpose(g) @ s1 @ g + cross0 + transpose(cross0)
        s0 = w0 + transpose(g) @ s0 @ g
    return s1, s2, tail


def arm_models(family, gain, ids, resets, horizon, old, delta):
    coef = cost_coefficients(family, gain, delta, horizon)
    scalar = np.einsum("zi,kzij,zj->kz", resets, coef[:, ids], resets)
    linear = old + scalar[1]
    wide_error = (resets**2).sum(axis=1) * np.linalg.norm(
        coef[2:], ord=2, axis=(-2, -1)
    ).sum(axis=0)[ids]
    row_error = abs(scalar[2:]).sum(axis=0)
    s1, s2, tail = quadratic_model(family, gain, delta, horizon)
    np.testing.assert_allclose([s1, s2], coef[1:3], rtol=1e-10, atol=1e-10)
    projected = np.einsum(
        "zi,kzij,zj->kz", resets, np.stack((s1, s2, tail))[:, ids], resets
    )
    local_linear = old + projected[0]
    quadratic = local_linear + projected[1]
    quad_low, quad_high = quadratic - projected[2], quadratic + projected[2]
    bounds = {
        "original": (linear - wide_error, linear + wide_error),
        "first_order": (linear - row_error, linear + row_error),
        "quadratic": (quad_low, quad_high),
        "linear_to_endpoint": (
            np.minimum(local_linear, quad_low),
            np.maximum(local_linear, quad_high),
        ),
    }
    return scalar, bounds


def pad_interval(low, high):
    pad = 1e-10 * np.maximum(1.0, np.maximum(abs(low), abs(high)))
    return low - pad, high + pad


def tally_comparison(intervals, old, threshold, weights, difference=None):
    (l0, u0), (l1, u1) = intervals
    gain = (u1 <= threshold) & (l0 > threshold)
    loss = (l0 <= threshold) & (u1 > threshold)
    reverse_gain = (u0 <= threshold) & (l1 > threshold)
    reverse_loss = (l1 <= threshold) & (u0 > threshold)
    if difference is not None:
        dl, du = difference  # Target cost minus background cost for the same reset.
        loss &= du > 0
        reverse_loss &= dl < 0
    beats_base = weights @ gain > weights @ loss
    beats_parent = weights @ (u1 <= threshold) > weights @ (old <= threshold)
    movement = np.maximum.reduce([abs(bound - old) for bound in (l0, u0, l1, u1)])
    active = abs(old - threshold) <= movement
    all_ordered = np.all(u1[active] <= l0[active])
    retained = np.all(u1[old <= threshold] <= threshold)
    return {
        "target": int(beats_base),
        "both": int(beats_base and beats_parent),
        "background": int(weights @ reverse_gain > weights @ reverse_loss),
        "ordered_both": int(
            all_ordered and retained and np.any(gain & (old > threshold))
        ),
    }


def matched_radius_check(raw, chosen, scalar, old, study):
    """Compare both directions at the smaller proposed gain displacement."""
    arms = ("background", "boundary")
    steps = [chosen[arm] for arm in arms]
    if any(not step["step"] for step in steps):
        return {"matched_zero": 1}
    norms = [np.linalg.norm(step["direction"]) for step in steps]
    radii = [step["step"] * norm for step, norm in zip(steps, norms, strict=True)]
    radius = min(radii)
    h, weights = float(raw["threshold"]), raw["weights"]
    train = circle_grid(len(raw["a"]), study["directions"])
    stride = study["reference_directions"] // study["directions"]
    np.testing.assert_array_equal(raw["plant_ids"][::stride], train.plant_ids)
    np.testing.assert_allclose(raw["resets"][::stride], train.resets, atol=1e-14)
    matched = []
    passes = []
    for i, arm in enumerate(arms):
        fraction = radius / radii[i]
        powers = fraction ** np.arange(1, len(scalar[i]))
        costs = old + powers @ scalar[i][1:]
        law = target_law(
            old[::stride],
            train.weights,
            h,
            arm,
            width=float(raw["band_width"]),
            mixture=study["mixture"],
        )
        reduction = law.weights @ (old[::stride] - costs[::stride])
        passes.append(reduction >= UpdateSpec().armijo * radius * norms[i])
        matched.append((costs, costs))
    if not all(passes):
        return {"matched_armijo_failed": 1}
    verdict = tally_comparison(matched, old, h, weights)
    near = any(np.any(abs(costs - h) <= 1e-10 * max(1.0, h)) for costs, _ in matched)
    return {
        "matched_pairs": 1,
        "matched_near_threshold": int(near),
        **{f"matched_{k}": v for k, v in verdict.items()},
    }


def check_family(root, entry, disjoint, study):
    raw, runs = _load_family(root, entry)
    family = LinearFamily(raw["a"], raw["b"], raw["q"], raw["r"])
    if disjoint:
        records = [r for r in runs["records"] if r["rule"] == "capacity"]
    else:
        records = [
            r
            for r in runs["records"]
            if r["selector"] == "erm_first" and r["mode"] == "fixed"
        ]
    chosen = {r["target"]: r["rounds"][0] for r in records}

    def saved_costs(index):
        states = raw["states"][index]
        return trajectory_costs(
            family, states, policy_actions(raw["gains"][index], states)
        )

    old = saved_costs(0)
    h, weights = float(raw["threshold"]), raw["weights"]
    horizon = raw["states"].shape[2] - 1
    actual, scalar, bounds = [], [], []
    for arm in ("background", "boundary"):
        step = chosen[arm]
        assert step["old_gain"] == 0
        delta = (
            step["step"] * np.asarray(step["direction"])
            if step["step"]
            else np.zeros_like(raw["gains"][0])
        )
        np.testing.assert_allclose(
            raw["gains"][0] + delta, raw["gains"][step["new_gain"]]
        )
        coefficients, models = arm_models(
            family,
            raw["gains"][0],
            raw["plant_ids"],
            raw["resets"],
            horizon,
            old,
            delta,
        )
        scalar.append(coefficients)
        actual.append(saved_costs(step["new_gain"]))
        bounds.append(
            {name: pad_interval(*interval) for name, interval in models.items()}
        )
        for name, (low, high) in bounds[-1].items():
            if not np.all((low <= actual[-1]) & (actual[-1] <= high)):
                raise ArithmeticError(f"{entry['family_id']}: {arm} escaped {name}")
    observed = tally_comparison([(j, j) for j in actual], old, h, weights)
    report = {f"observed_{label}": value for label, value in observed.items()}
    matched = matched_radius_check(raw, chosen, scalar, old, study)
    report.update(matched)
    report["still_joint_at_matched_radius"] = int(
        observed["both"] and matched.get("matched_both", 0)
    )
    base_win, target_win = (j <= h for j in actual)
    if observed["both"]:
        report["old_loss_among_joint"] = int(np.any((old <= h) & ~target_win))
        report["old_or_baseline_loss_among_joint"] = int(
            np.any(((old <= h) | base_win) & ~target_win)
        )
    diff = scalar[1] - scalar[0]
    diff_error = abs(diff[2:]).sum(axis=0)
    diff_interval = pad_interval(diff[1] - diff_error, diff[1] + diff_error)
    if not np.all(
        (diff_interval[0] <= actual[1] - actual[0])
        & (actual[1] - actual[0] <= diff_interval[1])
    ):
        raise ArithmeticError("Paired cost difference escaped its bounds")
    for method in (*bounds[0], "paired_first_order"):
        name = "first_order" if method == "paired_first_order" else method
        verdict = tally_comparison(
            [b[name] for b in bounds],
            old,
            h,
            weights,
            diff_interval if method == "paired_first_order" else None,
        )
        for label, value in verdict.items():
            if value > observed[label]:
                raise ArithmeticError(
                    f"{entry['family_id']}: {method} incorrect {label} verdict"
                )
            report[f"{method}_{label}"] = value
    if report["quadratic_both"]:
        target_floor = weights @ (bounds[1]["quadratic"][1] <= h)
        base_ceiling = weights @ (bounds[0]["quadratic"][0] <= h)
        report["fallback_lower_pp_sum"] = 100 * (target_floor - base_ceiling)
        report["fallback_actual_pp_sum"] = 100 * (
            weights @ target_win - weights @ base_win
        )
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--disjoint",
        action="store_true",
        help="Use family indices 200–399 and their fixed model-grid certificate.",
    )
    args = parser.parse_args()
    root = Path(
        "artifacts/linear-family-study-v1"
        if args.disjoint
        else "artifacts/linear-crossed-study-v1"
    )
    manifest = json.loads((root / "manifest.json").read_text())
    totals = defaultdict(Counter)
    for entry in manifest["families"]:
        if args.disjoint and (
            entry["family_type"] == "reference" or not 200 <= entry["index"] < 400
        ):
            continue
        tally = totals[entry["family_type"]]
        tally["families"] += 1
        if entry["status"] == "no_shared_certificate":
            continue
        if entry["status"] != "selected":
            raise ValueError(entry["status"])
        tally["eligible"] += 1
        tally.update(check_family(root, entry, args.disjoint, manifest["study_spec"]))
    aggregate = Counter()
    for kind, counts in totals.items():
        aggregate.update(counts)
        print(kind, json.dumps(dict(counts), sort_keys=True))
    print("total", json.dumps(dict(aggregate), sort_keys=True))


if __name__ == "__main__":
    main()
