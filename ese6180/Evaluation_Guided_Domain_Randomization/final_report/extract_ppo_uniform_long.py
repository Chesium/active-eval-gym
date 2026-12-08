"""Extract the compact record of the uniform-arm PPO control to 256,000 transitions.

Reads only derived JSON records, never evaluation shards or training arrays:

- the study `artifacts/experiments/cartpole-ppo-boundary-v4-uniform-long` (protocol records,
  metric summaries, the prefix verification and the long-run summary);
- the v4 study, for gate G2 (metric summaries) and gate G1 (training summaries);
- the v5 adaptive study's analysis summary, as the comparator.

Standard library only. Run from the master checkout:

    python3 ese6180/Evaluation_Guided_Domain_Randomization/final_report/extract_ppo_uniform_long.py

Writes `final_report/data/ppo_uniform_long.json` next to this script.
"""

import argparse
import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
EXPERIMENTS = ROOT / "artifacts/experiments"
STUDY_ID = "cartpole-ppo-boundary-v4-uniform-long"
BASELINE_ID = "cartpole-ppo-boundary-v4"
COMPARATOR_ID = "cartpole-ppo-boundary-v5-adaptive"
ARM = "background"
REPLICATES = (0, 1, 2)
BUDGETS = tuple(range(25_600, 256_001, 25_600))
PREFIX = 102_400
TAU = 0.9
# v4 `background` accepted (of 273) and retained (of 28) for seeds 0/1/2, as pre-registered
# (plan section 5.2, ese6180/discussions/2026-12-08-ppo-uniform-long-preregistration.md).
V4_ROWS = {
    25_600: ((30, 30, 28), (28, 28, 28)),
    51_200: ((33, 34, 33), (27, 25, 27)),
    76_800: ((42, 41, 46), (22, 22, 24)),
    102_400: ((43, 40, 50), (14, 13, 19)),
}
# Fields that must agree cell by cell if the evaluated trajectories are identical.
G2_FIELDS = ("episode_count", "recovery_count", "survival_count", "recovery_rate", "aggregate")


class Reader:
    """Read JSON records and remember the SHA-256 of every file read."""

    def __init__(self) -> None:
        self.files_sha256: dict[str, str] = {}

    def __call__(self, path: Path) -> dict:
        content = path.read_bytes()
        self.files_sha256[str(path.relative_to(EXPERIMENTS))] = hashlib.sha256(
            content
        ).hexdigest()
        return json.loads(content)


def cells_by_checkpoint(*summaries: dict) -> dict[str, dict[str, dict]]:
    cells: dict[str, dict[str, dict]] = {}
    for summary in summaries:
        for cell in summary["cells"]:
            checkpoint = cells.setdefault(cell["checkpoint_id"], {})
            if cell["condition_id"] in checkpoint:
                raise ValueError(f"Duplicate cell: {cell['checkpoint_id']}")
            checkpoint[cell["condition_id"]] = cell
    return cells


def child_id(study: str, replicate: int, transitions: int, final: int) -> str:
    base = f"{study}-pilot-r{replicate:03d}-{ARM}"
    return base if transitions == final else f"{base}-t{transitions:06d}"


def accepted(cells: dict[str, dict]) -> set[str]:
    return {key for key, cell in cells.items() if cell["recovery_rate"] >= TAU}


def check_g1(read: Reader, study: Path, baseline: Path) -> dict:
    record = read(study / "long-run/prefix-verification.json")
    replicates = {r["replicate_id"]: r for r in record["replicates"]}
    hashes_equal = {}
    for replicate in REPLICATES:
        old = read(
            baseline
            / "policies/pilot"
            / child_id(BASELINE_ID, replicate, PREFIX, PREFIX)
            / "training-summary.json"
        )
        snapshot = read(
            study
            / "policies/pilot"
            / child_id(STUDY_ID, replicate, BUDGETS[-1], BUDGETS[-1])
            / "snapshots/t102400/training-summary.json"
        )
        hashes_equal[str(replicate)] = (
            old["final_policy_sha256"]
            == snapshot["final_policy_sha256"]
            == replicates[replicate]["policy_sha256"]
            and old["final_optimizer_sha256"]
            == snapshot["final_optimizer_sha256"]
            == replicates[replicate]["optimizer_sha256"]
        )
    passed = (
        record["prefix_transitions"] == PREFIX
        and record["calibration_reproduced_exactly"] is True
        and record["policy_optimizer_and_all_raw_columns_equal"] is True
        and sorted(replicates) == list(REPLICATES)
        and all(hashes_equal.values())
    )
    return {
        "passed": passed,
        "definition": "at 102,400 the policy and optimizer hashes, the sampler state and every "
        "raw training column equal v4 background (scripts/analyze_ppo_boundary_long_run.py "
        "--check-prefix --arm background --expected-transitions 256000); policy and "
        "optimizer hashes re-read here from both studies' training summaries",
        "prefix_transitions": record["prefix_transitions"],
        "calibration_reproduced_exactly": record["calibration_reproduced_exactly"],
        "policy_optimizer_and_all_raw_columns_equal": record[
            "policy_optimizer_and_all_raw_columns_equal"
        ],
        "verified_raw_columns": {
            str(r["replicate_id"]): r["verified_prefix_columns"] for r in record["replicates"]
        },
        "policy_and_optimizer_hashes_equal_v4": hashes_equal,
    }


def check_g2(cells: dict, old_cells: dict, parent_id: str) -> dict:
    compared = mismatched = 0
    differing = []
    pairs = [(parent_id, parent_id)] + [
        (
            child_id(STUDY_ID, replicate, budget, BUDGETS[-1]),
            child_id(BASELINE_ID, replicate, budget, PREFIX),
        )
        for replicate in REPLICATES
        for budget in BUDGETS
        if budget <= PREFIX
    ]
    for new, old in pairs:
        if cells[new].keys() != old_cells[old].keys():
            raise ValueError(f"Reference cells differ: {new} / {old}")
        for condition, cell in cells[new].items():
            compared += 1
            fields = [f for f in G2_FIELDS if cell[f] != old_cells[old][condition][f]]
            if fields:
                mismatched += 1
                differing.append({"checkpoint": new, "condition": condition, "fields": fields})
    parent_set = accepted(cells[parent_id])
    totals = {}
    totals_equal = True
    for budget, (accepted_v4, retained_v4) in V4_ROWS.items():
        ids = [child_id(STUDY_ID, r, budget, BUDGETS[-1]) for r in REPLICATES]
        got_accepted = tuple(len(accepted(cells[i])) for i in ids)
        got_retained = tuple(len(accepted(cells[i]) & parent_set) for i in ids)
        equal = got_accepted == accepted_v4 and got_retained == retained_v4
        totals_equal &= equal
        totals[str(budget)] = {
            "accepted": list(got_accepted),
            "retained": list(got_retained),
            "v4_accepted": list(accepted_v4),
            "v4_retained": list(retained_v4),
            "equal": equal,
        }
    return {
        "passed": mismatched == 0 and totals_equal,
        "definition": "the evaluations at 25,600-102,400 equal v4 background: every reference "
        "cell's episode, recovery and survival counts and its aggregate episode metrics, for "
        "the parent and the 12 shared child checkpoints, and the pre-registered totals",
        "cells_compared": compared,
        "cells_differing": mismatched,
        "differences": differing[:50],
        "pre_registered_totals": totals,
    }


def reading(rows: list[dict], gates_passed: bool) -> dict:
    final = {r["replicate"]: r for r in rows if r["transitions"] == BUDGETS[-1]}
    kept = {str(k): final[k]["retained"] for k in REPLICATES}
    collapsed = {
        str(k): any(r["accepted"] == 0 for r in rows if r["replicate"] == k)
        for k in REPLICATES
    }
    if not gates_passed:
        outcome = "not read: an integrity gate failed"
    elif all(kept[str(k)] <= 5 or collapsed[str(k)] for k in REPLICATES):
        outcome = "R1"
    elif all(kept[str(k)] >= 20 for k in REPLICATES):
        outcome = "R2"
    else:
        outcome = "R3"
    return {
        "rule": "pre-registered in ese6180/discussions/2026-12-08-ppo-uniform-long-"
        "preregistration.md: R1 if every seed keeps at most 5 of the 28 starting cells at "
        "256,000 or collapses (0 accepted at any checkpoint); R2 if every seed keeps at least "
        "20; R3 otherwise. Read only if G1 and G2 pass.",
        "gates_passed": gates_passed,
        "kept_at_256000": kept,
        "accepted_at_256000": {str(k): final[k]["accepted"] for k in REPLICATES},
        "collapsed": collapsed,
        "outcome": outcome,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--output", type=Path, default=HERE / "data/ppo_uniform_long.json")
    args = parser.parse_args()
    read = Reader()
    study = EXPERIMENTS / STUDY_ID
    baseline = EXPERIMENTS / BASELINE_ID

    provenance = read(study / "protocol/provenance.json")
    config = read(study / "protocol/resolved-config.json")
    tier = next(t for t in config["tiers"] if t["name"] == "pilot")
    declared = (*tier["snapshot_transitions"], tier["additional_transitions"])
    if (
        config["study_id"] != STUDY_ID
        or tier["arms"] != [ARM]
        or tuple(tier["replicate_ids"]) != REPLICATES
        or declared != BUDGETS
    ):
        raise ValueError("The study does not match the pre-registered design.")
    parent_id = config["parent_policy_id"]

    summaries = [
        read(study / "metrics_v1" / campaign / "summary.json")
        for campaign in ("pilot", "pilot-snapshots")
    ]
    metric_versions = {s["metric_version"] for s in summaries}
    cells = cells_by_checkpoint(*summaries)
    old_cells = cells_by_checkpoint(
        *(
            read(baseline / "metrics_v1" / campaign / "summary.json")
            for campaign in ("pilot", "pilot-snapshots")
        )
    )
    conditions = list(cells[parent_id])
    episodes = {c["episode_count"] for checkpoint in cells.values() for c in checkpoint.values()}
    if len(conditions) != 273 or episodes != {64}:
        raise ValueError("Expected 273 reference cells of 64 episodes each.")

    parent_set = accepted(cells[parent_id])
    rows = []
    for replicate in REPLICATES:
        for budget in BUDGETS:
            current = accepted(cells[child_id(STUDY_ID, replicate, budget, BUDGETS[-1])])
            rows.append(
                {
                    "arm": ARM,
                    "replicate": replicate,
                    "transitions": budget,
                    "accepted": len(current),
                    "gained": len(current - parent_set),
                    "lost": len(parent_set - current),
                    "retained": len(current & parent_set),
                }
            )

    long_run = read(study / "long-run/summary.json")
    long_rows = {(r["replicate_id"], r["transitions"]): r for r in long_run["rows"]}
    rows_match = len(long_rows) == len(rows) and all(
        (
            long_rows[(r["replicate"], r["transitions"])]["accepted"],
            long_rows[(r["replicate"], r["transitions"])]["gained_parent"],
            long_rows[(r["replicate"], r["transitions"])]["lost_parent"],
            long_rows[(r["replicate"], r["transitions"])]["retained_parent"],
        )
        == (r["accepted"], r["gained"], r["lost"], r["retained"])
        for r in rows
    )

    g1 = check_g1(read, study, baseline)
    g2 = check_g2(cells, old_cells, parent_id)

    comparator = read(EXPERIMENTS / COMPARATOR_ID / "analysis/summary.json")
    comparator_rows = [
        {
            "arm": "refreshed_frontier",
            "replicate": r["replicate_id"],
            "transitions": r["transitions"],
            "accepted": r["accepted"],
            "gained": r["gained_parent"],
            "lost": r["lost_parent"],
            "retained": r["retained_parent"],
        }
        for r in sorted(comparator["rows"], key=lambda r: (r["replicate_id"], r["transitions"]))
    ]

    reference = {}
    for checkpoint, values in sorted(cells.items()):
        if checkpoint == parent_id:
            replicate, transitions = None, 0
        else:
            replicate = int(checkpoint.split("-pilot-r")[1][:3])
            _, snapshot, label = checkpoint.rpartition(f"{ARM}-t")
            transitions = int(label) if snapshot else BUDGETS[-1]
        reference[checkpoint] = {
            "replicate": replicate,
            "transitions": transitions,
            "episodes_per_condition": 64,
            "recovery_counts": {
                key: cell["recovery_count"]
                for key, cell in values.items()
                if cell["recovery_count"]
            },
        }

    result = {
        "schema_version": 1,
        "study_id": STUDY_ID,
        "status": "development control, three seeds (0/1/2), every seed and checkpoint "
        "retained; descriptive, not confirmatory; declared on 8 Dec 2026, after v5 was seen",
        "source": {
            "location": f"chesiumx, artifacts/experiments/{STUDY_ID}",
            "retrieved": datetime.now(UTC).date().isoformat(),
            "branch": "ppo-uniform-long (local, not pushed)",
            "git_commit": provenance["source"]["git_commit"],
            "source_dirty": provenance["source"]["source_dirty"],
            "development_record": provenance["development_record"],
            "config_sha256": provenance["config_sha256"],
            "metric_version": sorted(metric_versions),
            "files_sha256": dict(sorted(read.files_sha256.items())),
        },
        "checks": {
            "G1_prefix_reproduces_v4": g1,
            "G2_evaluations_reproduce_v4": g2,
            "rows_match_long_run_summary": rows_match,
            "reference_cells_per_checkpoint": len(conditions),
            "checkpoints": len(cells),
        },
        "arms": {
            ARM: "uniform over the 143 discovery conditions, as transition shares "
            "(v4's background arm, continued)"
        },
        "training_support": {
            "note": "the 143 discovery conditions; evaluation uses the 273 reference conditions",
            "initial_theta_deg": config["supports"]["discovery"]["initial_theta_deg"],
            "length": config["supports"]["discovery"]["length"],
        },
        "budgets": list(BUDGETS),
        "acceptance_threshold": TAU,
        "episodes_per_condition": 64,
        "parent": parent_id,
        "parent_accepted": len(parent_set),
        "starting_cells": sorted(parent_set),
        "rows": rows,
        "reading": reading(rows, g1["passed"] and g2["passed"]),
        "comparator": {
            "study_id": COMPARATOR_ID,
            "arm": "refreshed frontier (adaptive runner)",
            "source_sha256": read.files_sha256[f"{COMPARATOR_ID}/analysis/summary.json"],
            "caveats": [
                "this control uses the fixed-arm runner; v5 used the adaptive runner",
                "the control was declared after v5's results were seen",
                "three development seeds, shared with v4 and v5",
            ],
            "rows": comparator_rows,
        },
        "reference_conditions": conditions,
        "reference": reference,
    }
    result["source"]["files_sha256"] = dict(sorted(read.files_sha256.items()))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=1) + "\n")
    print(f"Wrote {args.output}")
    print(f"G1 {g1['passed']}, G2 {g2['passed']}, rows match {rows_match}")
    print(f"Reading: {result['reading']['outcome']}")


if __name__ == "__main__":
    main()
