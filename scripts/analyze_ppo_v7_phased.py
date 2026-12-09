"""Artifact-only comparison of the phased deficit study with v5 and v6-deficit.

Applies the declared burst check, collapse diagnostic, and reading rule. It trains
nothing, selects no checkpoint, and imputes no stopped round.
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from analyze_ppo_v6_factorial import outcome_rows, reference_cells, tracking_rows
from plot_ppo_boundary_shift import (
    INK,
    INK_MUTED,
    INK_SECONDARY,
    SURFACE,
    save,
    style_axis,
)
from stable_baselines3 import PPO

from active_eval_gym.policies.artifacts import verify_evaluation_seal
from active_eval_gym.ppo_adaptive_curriculum import (
    DEFICIT_CONTROLLER,
    PHASED_DEFICIT_CONTROLLER,
    load_adaptive_study,
    read,
    select_frontier,
)
from active_eval_gym.serialization import (
    read_transition_shard,
    to_jsonable,
    write_json_new,
)

ROOT = Path("artifacts/experiments")
CONFIGS = Path("configs/experiments")
PARENT_ID = "cartpole_ppo_nominal_v1"
TRACK_LIMIT = 2.4
PROBE_STEP = np.array([0.05, 0.05, 0.005, 0.05])
ARMS = {
    "EMA (v5)": (
        "cartpole-ppo-boundary-v5-adaptive",
        "cartpole_ppo_boundary_v5_adaptive.toml",
        "#2a78d6",
    ),
    "Deficit (v6)": (
        "cartpole-ppo-boundary-v6-deficit",
        "cartpole_ppo_boundary_v6_deficit.toml",
        "#eb6834",
    ),
    "Phased deficit (v7)": (
        "cartpole-ppo-boundary-v7-phased",
        "cartpole_ppo_boundary_v7_phased.toml",
        "#1baf7a",
    ),
}


def verify_arm(study, config_name):
    """Check seals, recorded targets, and the credit ledger for one arm."""

    settings, base = load_adaptive_study(CONFIGS / config_name)
    closed_loop = settings.transition_controller in {
        DEFICIT_CONTROLLER,
        PHASED_DEFICIT_CONTROLLER,
    }
    checks = {"seals": 0, "targets": 0, "ledgers": 0}
    reference = select_frontier(base, read(study / "initial-discovery/summary.json"))[
        "accepted_mask"
    ]
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        earned = np.zeros(143)
        for checkpoint in seed["checkpoints"]:
            verify_evaluation_seal(study / checkpoint)
            checks["seals"] += 1
        for record in seed["rounds"]:
            target = read(study / record["target_record"])
            redo = select_frontier(
                base,
                read(study / target["selection_summary"]),
                rule=settings.frontier_rule,
                reference=reference,
            )
            np.testing.assert_array_equal(
                np.array(target["target_transition_shares"]),
                redo["target_transition_shares"],
            )
            checks["targets"] += 1
            earned += settings.transitions_per_round * np.array(
                target["target_transition_shares"]
            )
        final = study / seed["checkpoints"][-1]
        _, raw = read_transition_shard(final / "training-transitions.npz")
        realized = np.bincount(raw["condition_index"], minlength=143)
        relative = earned - realized
        if closed_loop:
            state = read(final / "training-summary.json")["sampling"]
            np.testing.assert_allclose(
                np.array(state["transition_credit"]),
                relative,
                rtol=0,
                atol=1e-6,
            )
            checks["ledgers"] += 1
        rows.append(
            {
                "replicate_id": seed["replicate_id"],
                "cumulative_tv": float(np.abs(relative).sum() / 2 / realized.sum()),
                "max_abs_relative_credit": float(np.abs(relative).max()),
            }
        )
    return checks, rows


def probe(path):
    """Read action bias and local feedback gains from a saved checkpoint."""

    model = PPO.load(path, device="cpu")

    def gap(states):
        observation = torch.as_tensor(np.asarray(states, dtype=np.float32))
        with torch.no_grad():
            logits = model.policy.get_distribution(observation).distribution.logits
        return (logits[:, 1] - logits[:, 0]).numpy()

    bias = float(gap(np.zeros((1, 4)))[0])
    steps = np.diag(PROBE_STEP)
    gains = (gap(steps) - gap(-steps)) / (2 * PROBE_STEP)
    return {
        "bias": bias,
        "k": gains,
        "x_star": -bias / gains[0],
    }


def gain_rows(study):
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            rows.append(
                {
                    "replicate_id": seed["replicate_id"],
                    "transitions": record["transitions"],
                    **probe(study / record["checkpoint"] / "model.zip"),
                }
            )
    return rows


def burst_check(rows):
    """Apply the declared per-seed thresholds to A0 realized ÷ intended share."""

    seeds = {}
    for replicate in sorted({r["replicate_id"] for r in rows}):
        ratios = [
            r["parent_actual"] / r["parent_target"]
            for r in rows
            if r["replicate_id"] == replicate
        ]
        longest = run = 0
        for ratio in ratios:
            run = run + 1 if ratio < 0.25 else 0
            longest = max(longest, run)
        seeds[str(replicate)] = {
            "ratios": ratios,
            "max_ratio": max(ratios),
            "longest_low_run": longest,
            "passes": max(ratios) <= 3 and longest < 3,
        }
    return {"seeds": seeds, "passes": all(s["passes"] for s in seeds.values())}


def reading(burst, outcomes, gains):
    """Return the row of the declared reading table for the new arm."""

    finals = {}
    for row in outcomes:
        current = finals.get(row["replicate_id"])
        if current is None or row["transitions"] > current["transitions"]:
            finals[row["replicate_id"]] = row
    crossed = any(abs(r["x_star"]) > TRACK_LIMIT for r in gains)
    retains = all(
        r["retained_parent"] >= 27 and r["transitions"] == 256000
        for r in finals.values()
    )
    if not burst["passes"]:
        return "Phase did not remove bursts; the burst hypothesis is untested"
    if crossed:
        return "Bursts are not sufficient to explain the collapse"
    if retains:
        return "Supports the burst explanation, on three seeds"
    return "Bursts explain the collapse, not forgetting"


def seed_lines(axis, rows, key, x, color, label):
    for replicate in sorted({r["replicate_id"] for r in rows}):
        seed = [r for r in rows if r["replicate_id"] == replicate]
        axis.plot(
            [r[x] for r in seed],
            [r[key] for r in seed],
            color=color,
            linewidth=1.6,
            label=label if replicate == 0 else None,
        )
    style_axis(axis)


def comparison_figure(outcomes, tracking, gains, output):
    figure, axes = plt.subplots(2, 2, figsize=(12, 9), facecolor=SURFACE)
    figure.suptitle(
        "Phased deficit against its comparators, by seed",
        x=0.06,
        ha="left",
        color=INK,
        fontsize=15,
    )
    panels = (
        (
            axes[0, 0],
            outcomes,
            "retained_parent",
            "transitions",
            "Parent cells kept, of 28",
        ),
        (axes[0, 1], outcomes, "accepted", "transitions", "Accepted cells, of 273"),
        (axes[1, 0], tracking, "ratio", "round", "Realized ÷ intended share on A0"),
        (
            axes[1, 1],
            gains,
            "x_star",
            "transitions",
            "Implied cart resting point x* (m)",
        ),
    )
    for axis, data, key, x, title in panels:
        for name, rows in data.items():
            if key == "ratio":
                rows = [
                    {**r, "ratio": r["parent_actual"] / r["parent_target"]}
                    for r in rows
                ]
            seed_lines(axis, rows, key, x, ARMS[name][2], name)
        axis.set_title(title, loc="left", color=INK_SECONDARY, fontsize=11)
    axes[1, 0].axhline(3, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[1, 0].axhline(0.25, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[1, 1].axhline(TRACK_LIMIT, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[1, 1].annotate(
        "Track limit",
        (0, TRACK_LIMIT),
        xytext=(4, 4),
        textcoords="offset points",
        color=INK_SECONDARY,
        fontsize=9,
    )
    axes[0, 0].legend(frameon=False, fontsize=9, labelcolor=INK_SECONDARY)
    figure.tight_layout(rect=(0.03, 0, 1, 0.95))
    save(figure, output)


def analyze(output):
    studies = {name: ROOT / values[0] for name, values in ARMS.items()}
    parent_cells = reference_cells(studies["EMA (v5)"], PARENT_ID)
    parent_mask = np.array(
        read(studies["EMA (v5)"] / "targets/r000/round-00.json")["accepted_mask"]
    )
    outcomes = {n: outcome_rows(s, parent_cells) for n, s in studies.items()}
    tracking = {n: tracking_rows(s, parent_mask) for n, s in studies.items()}
    gains = {n: gain_rows(s) for n, s in studies.items()}
    verified = {n: verify_arm(studies[n], ARMS[n][1]) for n in ARMS}
    bursts = {n: burst_check(rows) for n, rows in tracking.items()}
    new = "Phased deficit (v7)"
    result = to_jsonable(
        {
            "label": "development comparison; three seeds; historical comparators",
            "reading": reading(bursts[new], outcomes[new], gains[new]),
            "verification": {n: v[0] for n, v in verified.items()},
            "exposure": {n: v[1] for n, v in verified.items()},
            "bursts": bursts,
            "outcomes": outcomes,
            "tracking": tracking,
            "gains": gains,
            "stop_reasons": {
                n: [
                    s["stop_reason"]
                    for s in read(study / "training-complete.json")["seeds"]
                ]
                for n, study in studies.items()
            },
        }
    )
    path = output / "summary.json"
    if path.exists():
        if read(path) != json.loads(json.dumps(result)):
            raise ValueError("Saved comparison differs from this analysis.")
    else:
        output.mkdir(parents=True, exist_ok=True)
        write_json_new(path, result)
    comparison_figure(outcomes, tracking, gains, output / "figures/comparison")
    print("Reading:", result["reading"])
    print("Verification", json.dumps(result["verification"]))
    print("Stops", json.dumps(result["stop_reasons"]))
    for name in ARMS:
        print(name)
        print("  exposure", json.dumps(result["exposure"][name]))
        print(
            "  burst",
            bursts[name]["passes"],
            {
                k: (round(v["max_ratio"], 2), v["longest_low_run"])
                for k, v in bursts[name]["seeds"].items()
            },
        )
        for seed in range(3):
            row = [r for r in outcomes[name] if r["replicate_id"] == seed]
            print(
                f"  seed {seed}",
                " ".join(
                    f"{r['transitions'] // 1000}k:"
                    f"{r['accepted']}/{r['retained_parent']}"
                    for r in row
                ),
            )
            print(
                "    x*",
                " ".join(
                    f"{r['x_star']:.2f}"
                    for r in gains[name]
                    if r["replicate_id"] == seed
                ),
                "kx",
                " ".join(
                    f"{r['k'][0]:.1f}" for r in gains[name] if r["replicate_id"] == seed
                ),
                "kthd",
                " ".join(
                    f"{r['k'][3]:.0f}" for r in gains[name] if r["replicate_id"] == seed
                ),
            )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "cartpole-ppo-boundary-v7-phased/comparison",
    )
    torch.set_num_threads(1)
    analyze(parser.parse_args().output)


if __name__ == "__main__":
    main()
