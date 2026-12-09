"""Pre-registered analysis of the target_kl study against v7. Artifact-only.

Applies the declared manipulation check (from the exact replay), collapse
definition, and reading rule. Trains nothing and selects no checkpoint.
"""

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from analyze_ppo_v6_factorial import outcome_rows, reference_cells
from analyze_ppo_v7_phased import gain_rows, verify_arm
from plot_ppo_boundary_shift import (
    INK,
    INK_MUTED,
    INK_SECONDARY,
    SURFACE,
    save,
    style_axis,
)

from active_eval_gym.ppo_adaptive_curriculum import read
from active_eval_gym.serialization import to_jsonable, write_json_new

ROOT = Path("artifacts/experiments")
V5 = ROOT / "cartpole-ppo-boundary-v5-adaptive"
REPLAY = ROOT / "cartpole-ppo-boundary-v8-kl-replay"
PARENT_ID = "cartpole_ppo_nominal_v1"
COLLAPSE_CART_SHARE = 0.70
EPOCHS = 20
MAX_KL = 0.005
EARLY_STOP_RANGE = (0.01, 0.30)
ARMS = {
    "Phased deficit (v7)": (
        "cartpole-ppo-boundary-v7-phased",
        "cartpole_ppo_boundary_v7_phased.toml",
        "#1baf7a",
    ),
    "With target_kl (v8)": (
        "cartpole-ppo-boundary-v8-kl",
        "cartpole_ppo_boundary_v8_kl.toml",
        "#eda100",
    ),
}


def collapses(study):
    """Checkpoints with no accepted cells and mostly cart-limit failures."""

    found = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            cells = reference_cells(study, Path(record["checkpoint"]).name)
            causes = {}
            for cell in cells:
                for name, count in cell["aggregate"]["failure_cause_counts"].items():
                    causes[name] = causes.get(name, 0) + count
            failures = sum(v for k, v in causes.items() if k != "none")
            accepted = sum(c["recovery_rate"] >= 0.9 for c in cells)
            cart = causes.get("cart_limit", 0) / failures if failures else 0.0
            if accepted == 0 and cart > COLLAPSE_CART_SHARE:
                found.append(
                    {
                        "replicate_id": seed["replicate_id"],
                        "transitions": record["transitions"],
                        "cart_share": cart,
                    }
                )
    return found


def manipulation():
    """Early-stop share and largest recorded KL, from the exact replay only."""

    seeds = {}
    for replicate in (0, 1, 2):
        directory = REPLAY / f"r{replicate:03d}"
        if not read(directory / "verification.json")["exact"]:
            raise SystemExit(f"Seed {replicate} replay is not exact; not interpreting.")
        snapshots = read(directory / "updates.json")["snapshots"]
        steps = np.diff([s["optimizer_steps"] for s in snapshots])
        kl = [s["train"]["train/approx_kl"] for s in snapshots[1:]]
        share = float((steps < EPOCHS).mean())
        seeds[str(replicate)] = {
            "updates": int(len(steps)),
            "early_stopped": int((steps < EPOCHS).sum()),
            "early_stop_share": share,
            "mean_optimizer_steps": float(steps.mean()),
            "max_approx_kl": float(max(kl)),
            "passes": EARLY_STOP_RANGE[0] <= share <= EARLY_STOP_RANGE[1]
            and max(kl) <= MAX_KL,
        }
    return {"seeds": seeds, "passes": all(s["passes"] for s in seeds.values())}


def reading(check, found, finals):
    if not check["passes"]:
        return "Uninterpretable: the manipulation check failed"
    if found:
        return "Limiting step size is not sufficient to prevent the collapse"
    if all(r["retained_parent"] >= 27 and r["transitions"] == 256000 for r in finals):
        return "Supports step size as the collapse mechanism; retention follows"
    return "Limiting step size prevents collapse but not slow erosion"


def last_rows(rows):
    finals = {}
    for row in rows:
        current = finals.get(row["replicate_id"])
        if current is None or row["transitions"] > current["transitions"]:
            finals[row["replicate_id"]] = row
    return [finals[k] for k in sorted(finals)]


def figure(outcomes, gains, output):
    figure, axes = plt.subplots(2, 2, figsize=(12, 9), facecolor=SURFACE)
    figure.suptitle(
        "Step-size limit against the phased deficit run, by seed",
        x=0.06,
        ha="left",
        color=INK,
        fontsize=15,
    )
    panels = (
        (axes[0, 0], outcomes, "retained_parent", "Parent kept, of 28"),
        (axes[0, 1], outcomes, "accepted", "Accepted cells, of 273"),
        (axes[1, 0], gains, "kx", "Cart position gain kx"),
        (axes[1, 1], gains, "x_star", "Implied cart resting point x* (m)"),
    )
    for axis, data, key, title in panels:
        for name, rows in data.items():
            for replicate in sorted({r["replicate_id"] for r in rows}):
                seed = [r for r in rows if r["replicate_id"] == replicate]
                ys = [r["k"][0] if key == "kx" else r[key] for r in seed]
                axis.plot(
                    [r["transitions"] for r in seed],
                    ys,
                    color=ARMS[name][2],
                    linewidth=1.6,
                    label=name if replicate == 0 else None,
                )
        axis.set_title(title, loc="left", color=INK_SECONDARY, fontsize=11)
        style_axis(axis)
    axes[1, 1].axhline(2.4, color=INK_MUTED, linestyle="--", linewidth=1)
    axes[0, 0].legend(frameon=False, fontsize=9, labelcolor=INK_SECONDARY)
    figure.tight_layout(rect=(0.03, 0, 1, 0.95))
    save(figure, output)


def analyze(output):
    torch.set_num_threads(1)
    studies = {name: ROOT / values[0] for name, values in ARMS.items()}
    parent_cells = reference_cells(V5, PARENT_ID)
    outcomes = {n: outcome_rows(s, parent_cells) for n, s in studies.items()}
    gains = {n: gain_rows(s) for n, s in studies.items()}
    verified = {n: verify_arm(studies[n], ARMS[n][1]) for n in ARMS}
    found = {n: collapses(s) for n, s in studies.items()}
    check = manipulation()
    new = "With target_kl (v8)"
    result = to_jsonable(
        {
            "label": "pre-registered analysis; three seeds; historical comparator",
            "reading": reading(check, found[new], last_rows(outcomes[new])),
            "manipulation": check,
            "collapses": found,
            "verification": {n: v[0] for n, v in verified.items()},
            "exposure": {n: v[1] for n, v in verified.items()},
            "outcomes": outcomes,
            "gains": gains,
            "stop_reasons": {
                n: [
                    s["stop_reason"]
                    for s in read(st / "training-complete.json")["seeds"]
                ]
                for n, st in studies.items()
            },
        }
    )
    path = output / "summary.json"
    if path.exists():
        if read(path) != json.loads(json.dumps(result)):
            raise ValueError("Saved target_kl analysis differs.")
    else:
        output.mkdir(parents=True, exist_ok=True)
        write_json_new(path, result)
    figure(outcomes, gains, output / "figures/comparison")
    print("Reading:", result["reading"])
    print("Manipulation", json.dumps(check))
    print("Collapses", json.dumps(found))
    print("Verification", json.dumps(result["verification"]))
    print("Stops", json.dumps(result["stop_reasons"]))
    for name in ARMS:
        print(name)
        for seed in range(3):
            rows = [r for r in outcomes[name] if r["replicate_id"] == seed]
            print(
                f"  seed {seed}",
                " ".join(
                    f"{r['transitions'] // 1000}k:"
                    f"{r['accepted']}/{r['retained_parent']}"
                    for r in rows
                ),
            )
            print(
                "    kx",
                " ".join(
                    f"{r['k'][0]:.1f}" for r in gains[name] if r["replicate_id"] == seed
                ),
                "| x*",
                " ".join(
                    f"{r['x_star']:.2f}"
                    for r in gains[name]
                    if r["replicate_id"] == seed
                ),
            )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "cartpole-ppo-boundary-v8-kl/comparison",
    )
    analyze(parser.parse_args().output)


if __name__ == "__main__":
    main()
