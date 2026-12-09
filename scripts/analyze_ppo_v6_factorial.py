"""Artifact-only analysis of the retention × tracker factorial, with v5 as a cell.

Reads saved studies, verifies them, and writes tables and figures to a separate
directory. It trains nothing, selects no checkpoint, and imputes no stopped round.
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from analyze_ppo_adaptive_curriculum import add_map, cell_statistics, rates
from matplotlib.colors import LinearSegmentedColormap
from plot_ppo_boundary_shift import (
    BLUE_RAMP,
    GRID,
    INK,
    INK_MUTED,
    INK_SECONDARY,
    SURFACE,
    outline,
    save,
    style_axis,
)

from active_eval_gym.policies.artifacts import verify_evaluation_seal
from active_eval_gym.ppo_adaptive_curriculum import (
    DEFICIT_CONTROLLER,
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
# Fixed order; each hue follows its arm in every figure.
ARMS = {
    "EMA × current (v5)": (
        "cartpole-ppo-boundary-v5-adaptive",
        "cartpole_ppo_boundary_v5_adaptive.toml",
        "#2a78d6",
    ),
    "Deficit × current": (
        "cartpole-ppo-boundary-v6-deficit",
        "cartpole_ppo_boundary_v6_deficit.toml",
        "#eb6834",
    ),
    "EMA × retention": (
        "cartpole-ppo-boundary-v6-retention",
        "cartpole_ppo_boundary_v6_retention.toml",
        "#1baf7a",
    ),
    "Deficit × retention": (
        "cartpole-ppo-boundary-v6-deficit-retention",
        "cartpole_ppo_boundary_v6_deficit_retention.toml",
        "#eda100",
    ),
}
ANGLES = list(range(-50, 51, 5))
LENGTHS = [0.02, 0.04, 0.05, 0.075, 0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3]


def reference_cells(study, checkpoint):
    return read(
        study / "evaluations/reference" / checkpoint / "metrics_v1/summary.json"
    )["cells"]


def verify_arm(study, config_name):
    """Check seals, recorded targets, and the deficit ledger for one arm."""

    settings, base = load_adaptive_study(CONFIGS / config_name)
    initial = read(study / "initial-discovery/summary.json")
    reference = select_frontier(base, initial)["accepted_mask"]
    checks = {"seals": 0, "targets": 0, "ledgers": 0}
    for seed in read(study / "training-complete.json")["seeds"]:
        replicate = seed["replicate_id"]
        for checkpoint in seed["checkpoints"]:
            verify_evaluation_seal(study / checkpoint)
            checks["seals"] += 1
        earned = np.zeros(143)
        for record in seed["rounds"]:
            target = read(study / record["target_record"])
            redo = select_frontier(
                base,
                read(study / target["selection_summary"]),
                rule=settings.frontier_rule,
                reference=reference,
            )
            np.testing.assert_array_equal(
                np.array(target["frontier_mask"]), redo["frontier_mask"]
            )
            np.testing.assert_array_equal(
                np.array(target["target_transition_shares"]),
                redo["target_transition_shares"],
            )
            checks["targets"] += 1
            earned += settings.transitions_per_round * np.array(
                target["target_transition_shares"]
            )
        if settings.transition_controller == DEFICIT_CONTROLLER and seed["checkpoints"]:
            final = study / seed["checkpoints"][-1]
            _, raw = read_transition_shard(final / "training-transitions.npz")
            state = read(final / "training-summary.json")["sampling"]
            realized = np.bincount(raw["condition_index"], minlength=143)
            np.testing.assert_allclose(
                np.array(state["transition_credit"]),
                earned - realized,
                rtol=0,
                atol=1e-6,
                err_msg=f"Deficit ledger, seed {replicate}",
            )
            checks["ledgers"] += 1
    return checks


def verify_retention_replays_v5():
    """EMA × retention must equal v5 until the first round its target differs."""

    v5 = ROOT / ARMS["EMA × current (v5)"][0]
    arm = ROOT / ARMS["EMA × retention"][0]
    report = []
    seeds = read(arm / "training-complete.json")["seeds"]
    for seed in seeds:
        replicate = seed["replicate_id"]
        first_difference = None
        for index in range(len(seed["rounds"])):
            mine = read(arm / f"targets/r{replicate:03d}/round-{index:02d}.json")
            theirs = read(v5 / f"targets/r{replicate:03d}/round-{index:02d}.json")
            if mine["target_transition_shares"] != theirs["target_transition_shares"]:
                first_difference = index
                break
        rounds = first_difference if first_difference is not None else 10
        prefix = rounds * 25600
        _, mine = read_transition_shard(
            arm / seed["checkpoints"][-1] / "training-transitions.npz"
        )
        _, theirs = read_transition_shard(
            v5 / f"policies/{v5.name}-r{replicate:03d}-t256000/training-transitions.npz"
        )
        for column in ("state", "action", "condition_index", "reset_seed"):
            np.testing.assert_array_equal(
                mine[column][:prefix],
                theirs[column][:prefix],
                err_msg=f"Replay prefix, seed {replicate}, {column}",
            )
        report.append(
            {
                "replicate_id": replicate,
                "identical_rounds": rounds,
                "identical_transitions": prefix,
            }
        )
    return report


def tracking_rows(study, parent_mask):
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            target = np.array(record["target_transition_shares"])
            actual = np.array(record["interval_transition_shares"])
            rows.append(
                {
                    "replicate_id": seed["replicate_id"],
                    "round": record["round_index"] + 1,
                    "tv": float(np.abs(target - actual).sum() / 2),
                    "parent_target": float(target[parent_mask].sum()),
                    "parent_actual": float(actual[parent_mask].sum()),
                }
            )
    return rows


def outcome_rows(study, parent_cells):
    parent_ids = {c["condition_id"] for c in parent_cells if c["recovery_rate"] >= 0.9}
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for transitions, checkpoint in [
            (0, PARENT_ID),
            *[(r["transitions"], Path(r["checkpoint"]).name) for r in seed["rounds"]],
        ]:
            cells = reference_cells(study, checkpoint)
            rows.append(
                {
                    "replicate_id": seed["replicate_id"],
                    "transitions": transitions,
                    **cell_statistics(cells, parent_cells),
                    "parent_region_recovery_count": sum(
                        c["recovery_count"]
                        for c in cells
                        if c["condition_id"] in parent_ids
                    ),
                }
            )
    return rows


def linear_baseline(parent_cells):
    path = ROOT / "cartpole-linear-law-baseline-v1/summary.json"
    if not path.exists():
        return None
    parent_ids = {c["condition_id"] for c in parent_cells if c["recovery_rate"] >= 0.9}
    summary = read(path)
    return {
        policy: {
            "gain": law["gain"],
            "accepted": law["accepted"],
            "parent_retained": len(parent_ids & set(law["accepted_condition_ids"])),
        }
        for policy, law in summary["laws"].items()
    }


def series(rows, key, x):
    values = sorted({r[x] for r in rows})
    # A mean is drawn only where every seed has data; nothing is imputed.
    seeds = {r["replicate_id"] for r in rows}
    mean = [
        (v, float(np.mean([r[key] for r in rows if r[x] == v])))
        for v in values
        if sum(r[x] == v for r in rows) == len(seeds)
    ]
    return np.array(mean).T


def draw_lines(axis, data, key, x, table):
    for name, rows in data.items():
        color = ARMS[name][2]
        for replicate in sorted({r["replicate_id"] for r in rows}):
            seed = [r for r in rows if r["replicate_id"] == replicate]
            axis.plot(
                [r[x] for r in seed],
                [table(r) if table else r[key] for r in seed],
                color=color,
                linewidth=0.7,
                alpha=0.4,
            )
        if table:
            rows = [{**r, key: table(r)} for r in rows]
        xs, ys = series(rows, key, x)
        axis.plot(xs, ys, color=color, linewidth=2.2, label=name)
    style_axis(axis)


def outcomes_figure(data, baseline, output):
    figure, axes = plt.subplots(1, 2, figsize=(12, 5.2), facecolor=SURFACE)
    figure.suptitle(
        "Retained and accepted reference cells by training arm",
        x=0.06,
        ha="left",
        color=INK,
        fontsize=15,
    )
    for axis, key, title in (
        (axes[0], "accepted", "Accepted cells, of 273"),
        (axes[1], "retained_parent", "Parent cells retained, of 28"),
    ):
        draw_lines(axis, data, key, "transitions", None)
        axis.set_title(title, loc="left", color=INK_SECONDARY, fontsize=11)
        axis.set_xlabel("Additional transitions", color=INK_SECONDARY)
    if baseline:
        for policy, law in baseline.items():
            if "selected" in policy:
                axes[0].axhline(
                    law["accepted"], color=INK_MUTED, linestyle="--", linewidth=1
                )
                axes[0].annotate(
                    f"Fixed linear law: {law['accepted']}",
                    (0, law["accepted"]),
                    xytext=(4, -12),
                    textcoords="offset points",
                    color=INK_SECONDARY,
                    fontsize=9,
                )
    axes[1].legend(frameon=False, fontsize=9, labelcolor=INK_SECONDARY)
    figure.text(
        0.06,
        0.01,
        "Thick: mean of seeds 0, 1, 2. Thin: individual seeds.",
        color=INK_MUTED,
        fontsize=9,
    )
    figure.tight_layout(rect=(0.03, 0.04, 1, 0.95))
    save(figure, output)


def tracking_figure(data, output):
    figure, axes = plt.subplots(1, 2, figsize=(12, 5), facecolor=SURFACE)
    figure.suptitle(
        "Did training receive the exposure it asked for?",
        x=0.06,
        ha="left",
        color=INK,
        fontsize=15,
    )
    draw_lines(axes[0], data, "tv", "round", None)
    axes[0].set_title(
        "Target versus realized cell exposure (TV)",
        loc="left",
        color=INK_SECONDARY,
        fontsize=11,
    )
    draw_lines(
        axes[1],
        data,
        "parent_ratio",
        "round",
        lambda r: r["parent_actual"] / r["parent_target"],
    )
    axes[1].axhline(1, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[1].set_title(
        "Realized ÷ intended share on parent discovery cells",
        loc="left",
        color=INK_SECONDARY,
        fontsize=11,
    )
    for axis in axes:
        axis.set_xlabel("Training round", color=INK_SECONDARY)
    axes[0].legend(frameon=False, fontsize=9, labelcolor=INK_SECONDARY)
    figure.tight_layout(rect=(0.03, 0, 1, 0.94))
    save(figure, output)


def maps_figure(studies, parent_cells, output):
    parent = {
        (c["parameters"]["initial_theta_deg"], c["parameters"]["length"])
        for c in parent_cells
        if c["recovery_rate"] >= 0.9
    }
    cmap = LinearSegmentedColormap.from_list("recovery", BLUE_RAMP)
    figure, axes = plt.subplots(
        len(studies), 3, figsize=(10, 10.5), sharex=True, sharey=True, facecolor=SURFACE
    )
    figure.suptitle(
        "Reference recovery at the final checkpoint",
        x=0.08,
        ha="left",
        color=INK,
        fontsize=15,
    )
    for row, (name, study) in enumerate(studies.items()):
        for replicate in range(3):
            axis = axes[row, replicate]
            seed = read(study / f"training/r{replicate:03d}.json")
            checkpoint = (
                Path(seed["checkpoints"][-1]).name if seed["checkpoints"] else PARENT_ID
            )
            handle = add_map(
                axis,
                rates(reference_cells(study, checkpoint)),
                ANGLES,
                LENGTHS,
                cmap=cmap,
            )
            outline(axis, parent, ANGLES, LENGTHS, 5)
            axis.grid(False)
            if row == 0:
                axis.set_title(f"Seed {replicate}", color=INK_SECONDARY, fontsize=11)
            if replicate == 0:
                axis.set_ylabel(f"{name}\nhalf-length (m)", color=INK_SECONDARY)
            if row == len(studies) - 1:
                axis.set_xlabel("Initial angle (deg)", color=INK_SECONDARY)
    colorbar = figure.colorbar(handle, ax=axes, fraction=0.02, pad=0.02)
    colorbar.set_label("Recovery rate", color=INK_SECONDARY)
    colorbar.outline.set_edgecolor(GRID)
    save(figure, output)


def endpoint_table(data):
    table = {}
    for name, rows in data.items():
        finals = {}
        for row in rows:
            current = finals.get(row["replicate_id"])
            if current is None or row["transitions"] > current["transitions"]:
                finals[row["replicate_id"]] = row
        table[name] = [finals[seed] for seed in sorted(finals)]
    return table


def analyze(output):
    studies = {name: ROOT / values[0] for name, values in ARMS.items()}
    parent_cells = reference_cells(studies["EMA × current (v5)"], PARENT_ID)
    v5, _ = ARMS["EMA × current (v5)"][:2]
    parent_mask = np.array(
        read(ROOT / v5 / "targets/r000/round-00.json")["accepted_mask"]
    )
    outcomes = {
        name: outcome_rows(study, parent_cells) for name, study in studies.items()
    }
    tracking = {
        name: tracking_rows(study, parent_mask) for name, study in studies.items()
    }
    baseline = linear_baseline(parent_cells)
    result = to_jsonable(
        {
            "label": "development factorial; three seeds; no checkpoint selection",
            "verification": {
                name: verify_arm(studies[name], ARMS[name][1]) for name in ARMS
            },
            "retention_replay_of_v5": verify_retention_replays_v5(),
            "outcomes": outcomes,
            "tracking": tracking,
            "linear_baseline": baseline,
            "stop_reasons": {
                name: [
                    s["stop_reason"]
                    for s in read(study / "training-complete.json")["seeds"]
                ]
                for name, study in studies.items()
            },
        }
    )
    path = output / "summary.json"
    if path.exists():
        if read(path) != json.loads(json.dumps(result)):
            raise ValueError("Saved factorial summary differs from this analysis.")
    else:
        output.mkdir(parents=True, exist_ok=True)
        write_json_new(path, result)
    outcomes_figure(outcomes, baseline, output / "figures/outcomes")
    tracking_figure(tracking, output / "figures/tracking")
    maps_figure(studies, parent_cells, output / "figures/final-maps")
    for name, finals in endpoint_table(outcomes).items():
        print(
            f"{name:24s} accepted {[r['accepted'] for r in finals]} "
            f"parent kept {[r['retained_parent'] for r in finals]} "
            f"nominal {[r['nominal_recovery'] for r in finals]} "
            f"last {[r['transitions'] for r in finals]}"
        )
    for name, rows in tracking.items():
        print(
            f"{name:24s} mean TV {np.mean([r['tv'] for r in rows]):.3f} "
            f"round 10 TV "
            f"{np.mean([r['tv'] for r in rows if r['round'] == 10] or [np.nan]):.3f}"
        )
    print("Verification", json.dumps(result["verification"]))
    print("Replay", json.dumps(result["retention_replay_of_v5"]))
    print("Stops", json.dumps(result["stop_reasons"]))
    print("Linear", json.dumps(baseline))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "cartpole-ppo-boundary-v6-factorial",
    )
    analyze(parser.parse_args().output)


if __name__ == "__main__":
    main()
