"""Artifact-only analysis of the uniform control under v7's settings.

`--gates` checks the pre-registered integrity gates and prints only pass/fail.
The default run requires the gates, then applies manipulation check M (the same
`cumulative_tv` computation as v7's comparison), the primary outcome and the
pre-registered reading. It trains nothing, selects no checkpoint and imputes no
stopped round.
"""

import argparse
import csv
import gzip
import hashlib
import json
from pathlib import Path

import numpy as np
import torch
from analyze_ppo_v6_factorial import outcome_rows, reference_cells, tracking_rows
from analyze_ppo_v7_phased import verify_arm

from active_eval_gym.ppo_adaptive_curriculum import (
    UNIFORM_TARGETS,
    load_adaptive_study,
    read,
)
from active_eval_gym.serialization import (
    read_transition_shard,
    to_jsonable,
    write_json_new,
)

ROOT = Path("artifacts/experiments")
CONFIGS = Path("configs/experiments")
STUDY_ID = "cartpole-ppo-boundary-v7-uniform"
CONFIG_NAME = "cartpole_ppo_boundary_v7_uniform.toml"
V7 = ROOT / "cartpole-ppo-boundary-v7-phased"
V5 = ROOT / "cartpole-ppo-boundary-v5-adaptive"
V4_LONG = ROOT / "cartpole-ppo-boundary-v4-long"
PARENT_ID = "cartpole_ppo_nominal_v1"
CALIBRATION_SHA256 = "f17abd6737847cd12998ed799324b8e83b84be100351392b39bc25674a14d804"
CELLS = 143
BUDGET = 256000
M_LIMIT = 0.05
SHORT_POLE_M = 0.3
D1_MIN_KEPT = 18
D2_MAX_KEPT = 5
# Fields of the controller state set by the target rather than by the controller.
TARGET_FIELDS = {"target_transition_shares", "current_reset_probabilities"}
# Shard digests include the study id in their header; all else must match.
STUDY_SPECIFIC_CELL_FIELDS = {"shard_sha256"}


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def episode_rows(study, support, checkpoint):
    path = study / "evaluations" / support / checkpoint / "metrics_v1"
    with gzip.open(path / "episode-metrics.jsonl.gz", "rt") as file:
        return [json.loads(line) for line in file]


def comparable_cells(study, support, checkpoint):
    cells = read(
        study / "evaluations" / support / checkpoint / "metrics_v1/summary.json"
    )
    return [
        {k: v for k, v in c.items() if k not in STUDY_SPECIFIC_CELL_FIELDS}
        for c in cells["cells"]
    ]


def same_evaluation(study, other, support, checkpoint):
    """Equal per-episode rows (trajectory digests included) and per-cell metrics."""

    return episode_rows(study, support, checkpoint) == episode_rows(
        other, support, checkpoint
    ) and comparable_cells(study, support, checkpoint) == comparable_cells(
        other, support, checkpoint
    )


def plan_seeds(study, support, checkpoint):
    plan = read(study / "evaluations" / support / checkpoint / "evaluation-plan.json")
    return {json.dumps(job["header"]["episode_seeds"]) for job in plan["jobs"]}


def first_checkpoint(study, replicate):
    return read(study / f"training/r{replicate:03d}.json")["checkpoints"][0]


def preregistration_intact(study, launch_commit):
    """The pre-launch text is an unchanged prefix; appended notes are allowed.

    The tests must have passed on the commit that the protocol records.
    """

    record = read(study / "protocol/preregistration.json")
    relaunch = read(study / "protocol/relaunch.json")
    data = Path(record["path"]).read_bytes()
    prefix = data[: record["bytes"]]
    tests = relaunch["tests"]
    return (
        hashlib.sha256(prefix).hexdigest() == record["sha256"]
        and launch_commit.startswith(tests["commit"])
        and tests["failed"] == 0
        and tests["passed"] > 0
    )


def restored_calibration_identical(baseline):
    """v4-long's calibration, its pruned raw shards regenerated bit for bit."""

    summary = read(baseline / "sampling-calibration/summary.json")
    with gzip.open(V4_LONG / "PRUNED-SHARDS-2026-12-03.tsv.gz", "rt") as file:
        manifest = {
            row["path"]: row["sha256"] for row in csv.DictReader(file, delimiter="\t")
        }
    return (
        baseline.name == "restored-v4-long-calibration"
        and sha256(baseline / "sampling-calibration/summary.json")
        == sha256(V4_LONG / "sampling-calibration/summary.json")
        and sha256(baseline / "protocol/provenance.json")
        == sha256(V4_LONG / "protocol/provenance.json")
        and len(summary["shards"]) == CELLS
        and all(
            sha256(baseline / shard["path"])
            == shard["sha256"]
            == manifest[shard["path"]]
            for shard in summary["shards"]
        )
    )


def gates(study):
    """Return each pre-registered integrity gate as pass/fail."""

    settings, base = load_adaptive_study(CONFIGS / CONFIG_NAME)
    v7_settings, v7_base = load_adaptive_study(
        CONFIGS / "cartpole_ppo_boundary_v7_phased.toml"
    )
    protocol = read(study / "protocol/adaptive-protocol.json")
    v7_protocol = read(V7 / "protocol/adaptive-protocol.json")
    archive = read(study / "protocol/source-archive.json")
    replicates = settings.replicate_ids
    result = {}

    result["preregistration_recorded_and_tests_passed"] = preregistration_intact(
        study, protocol["source"]["git_commit"]
    )
    result["source_clean"] = (
        protocol["source"]["source_dirty"] is False
        and protocol["source"]["changed_paths"] == []
        and bool(protocol["source"]["git_commit"])
        and archive["source_sha256"] == protocol["source_sha256"]
        and archive["archive_sha256"] == sha256(study / "protocol/source.tar.gz")
    )
    # baseline_study only locates the calibration; G4 checks that it is v4-long's.
    declared = {"study_id", "frontier_rule", "ppo_overrides", "baseline_study"}
    # base_config is an absolute path (the worktree's here); compare name and digest.
    located = declared | {"base_config"}
    result["settings_differ_from_v7_only_in_target_rule"] = (
        settings.frontier_rule == UNIFORM_TARGETS
        and settings.ppo_overrides == {}
        and base == v7_base
        and all(
            getattr(settings, f) == getattr(v7_settings, f)
            for f in set(vars(settings)) - declared
        )
        and protocol["base_spec"] == v7_protocol["base_spec"]
        and protocol["base_config_sha256"] == v7_protocol["base_config_sha256"]
        and protocol["runtime_packages"] == v7_protocol["runtime_packages"]
        and {k: v for k, v in protocol["settings"].items() if k not in located}
        == {k: v for k, v in v7_protocol["settings"].items() if k not in located}
        and Path(protocol["settings"]["base_config"]).name
        == Path(v7_protocol["settings"]["base_config"]).name
        and sha256(protocol["settings"]["base_config"])
        == v7_protocol["base_config_sha256"]
    )
    calibration = Path(protocol["initial_calibration"]["summary_path"])
    result["calibration_equals_v7"] = (
        protocol["initial_calibration"]["sha256"]
        == v7_protocol["initial_calibration"]["sha256"]
        == CALIBRATION_SHA256
        and sha256(calibration) == CALIBRATION_SHA256
        and calibration.parent.parent == settings.baseline_study
        and restored_calibration_identical(settings.baseline_study)
    )
    result["initial_discovery_equals_v7"] = same_evaluation(
        study, V7, "discovery", PARENT_ID
    ) and [
        {k: v for k, v in c.items() if k not in STUDY_SPECIFIC_CELL_FIELDS}
        for c in read(study / "initial-discovery/summary.json")["cells"]
    ] == [
        {k: v for k, v in c.items() if k not in STUDY_SPECIFIC_CELL_FIELDS}
        for c in read(V7 / "initial-discovery/summary.json")["cells"]
    ]
    result["parent_reference_equals_v5"] = same_evaluation(
        study, V5, "reference", PARENT_ID
    )
    result["parent_reference_equals_v7"] = same_evaluation(
        study, V7, "reference", PARENT_ID
    )
    v7_seeds = plan_seeds(V7, "reference", PARENT_ID)
    reference_dirs = sorted((study / "evaluations/reference").iterdir())
    result["reference_episode_seeds_equal_v7"] = len(v7_seeds) == 1 and all(
        plan_seeds(study, "reference", d.name) == v7_seeds for d in reference_dirs
    )

    controller = migration = resets = policy = True
    for replicate in replicates:
        name = f"targets/r{replicate:03d}/round-00.json"
        new, old = read(study / name), read(V7 / name)
        strip = lambda state: {k: v for k, v in state.items() if k not in TARGET_FIELDS}  # noqa: E731
        controller &= strip(new["sampling_before"]) == strip(old["sampling_before"])
        controller &= new["accepted_mask"] == old["accepted_mask"]
        new_run = read(study / f"training/r{replicate:03d}.json")
        old_run = read(V7 / f"training/r{replicate:03d}.json")
        migration &= new_run["migration"] == old_run["migration"]
        new_first = study / first_checkpoint(study, replicate)
        old_first = V7 / first_checkpoint(V7, replicate)
        new_summary = read(new_first / "training-summary.json")
        old_summary = read(old_first / "training-summary.json")
        policy &= new_summary["resolved_ppo"] == old_summary["resolved_ppo"]
        policy &= new_summary["policy_seed"] == old_summary["policy_seed"]
        _, a = read_transition_shard(new_first / "training-transitions.npz")
        _, b = read_transition_shard(old_first / "training-transitions.npz")
        workers = base.continuation.hyperparameters["n_envs"]
        for key in (
            "reset_worker",
            "reset_condition_index",
            "reset_reset_seed",
            "reset_state",
        ):
            resets &= np.array_equal(a[key][:workers], b[key][:workers])
        resets &= a["rollout_policy_sha256"][0] == b["rollout_policy_sha256"][0]
    result["controller_state_before_first_update_equals_v7"] = bool(controller)
    result["parent_migration_equals_v7"] = bool(migration)
    result["resolved_ppo_and_policy_seed_equal_v7"] = bool(policy)
    result["first_resets_and_initial_policy_equal_v7"] = bool(resets)

    uniform = np.full(CELLS, 1.0 / CELLS)
    targets = sorted((study / "targets").glob("r*/round-*.json"))
    result["every_target_is_uniform"] = bool(targets) and all(
        np.array_equal(np.array(read(path)["target_transition_shares"]), uniform)
        for path in targets
    )
    return result


def short_pole_mask(condition_ids):
    lengths = [
        float(cid.split("length-p")[1].replace("p", ".")) for cid in condition_ids
    ]
    return np.array(lengths) <= SHORT_POLE_M + 1e-12


def exposure_rows(study):
    """Realized and target shares per training interval (descriptive)."""

    initial = read(study / "targets/r000/round-00.json")
    parent = np.array(initial["accepted_mask"], dtype=bool)
    short = short_pole_mask(initial["condition_ids"])
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            target = np.array(record["target_transition_shares"])
            actual = np.array(record["interval_transition_shares"])
            rows.append(
                {
                    "replicate_id": seed["replicate_id"],
                    "interval": [
                        record["transitions"] - 25600,
                        record["transitions"],
                    ],
                    "interval_tv": float(np.abs(target - actual).sum() / 2),
                    "short_pole_target": float(target[short].sum()),
                    "short_pole_actual": float(actual[short].sum()),
                    "parent_accepted_target": float(target[parent].sum()),
                    "parent_accepted_actual": float(actual[parent].sum()),
                }
            )
    return rows, int(parent.sum()), int(short.sum())


def classify(seeds):
    """Pre-registered primary outcome per seed, and the reading D1-D4."""

    per_seed = {}
    for seed in seeds:
        stopped = seed["stop_reason"] == "no-accepted-conditions"
        zero = min(seed["accepted"], default=0) == 0
        if stopped or zero:
            outcome = {"collapsed": True, "kept_at_256000": None}
        elif seed["stop_reason"] is None and seed["completed_transitions"] == BUDGET:
            outcome = {"collapsed": False, "kept_at_256000": seed["kept_final"]}
        else:
            outcome = {"collapsed": False, "kept_at_256000": None, "other_stop": True}
        per_seed[seed["replicate_id"]] = outcome
    if any(o.get("other_stop") for o in per_seed.values()):
        return per_seed, "D4"
    survivors = [o["kept_at_256000"] for o in per_seed.values() if not o["collapsed"]]
    if not survivors:
        return per_seed, "D3"
    if all(k >= D1_MIN_KEPT for k in survivors):
        return per_seed, "D1"
    if all(k <= D2_MAX_KEPT for k in survivors):
        return per_seed, "D2"
    return per_seed, "D4"


def seed_summaries(study, outcomes):
    seeds = []
    for seed in read(study / "training-complete.json")["seeds"]:
        rows = [r for r in outcomes if r["replicate_id"] == seed["replicate_id"]]
        children = [r for r in rows if r["transitions"] > 0]
        final = max(children, key=lambda r: r["transitions"]) if children else None
        seeds.append(
            {
                "replicate_id": seed["replicate_id"],
                "stop_reason": seed["stop_reason"],
                "completed_transitions": seed["completed_transitions"],
                "accepted": [r["accepted"] for r in children],
                "kept_final": final["retained_parent"] if final else None,
            }
        )
    return seeds


def write_or_match(path, result):
    if path.exists():
        if read(path) != json.loads(json.dumps(result)):
            raise ValueError(f"Saved {path.name} differs from this analysis.")
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        write_json_new(path, result)


def analyze(study, gates_only):
    checked = gates(study)
    passed = all(checked.values())
    write_or_match(
        study / "comparison/integrity.json",
        {"study_id": STUDY_ID, "gates": checked, "all_pass": passed},
    )
    for name, value in checked.items():
        print(f"gate {name}: {'pass' if value else 'FAIL'}")
    if gates_only or not passed:
        if not passed:
            print("Integrity gates failed: outcomes are not read.")
        return
    verification, exposure = verify_arm(study, CONFIG_NAME)
    tv = {str(r["replicate_id"]): r["cumulative_tv"] for r in exposure}
    manipulation = all(value <= M_LIMIT for value in tv.values())
    parent_cells = reference_cells(V5, PARENT_ID)
    parent_mask = np.array(read(V5 / "targets/r000/round-00.json")["accepted_mask"])
    outcomes = outcome_rows(study, parent_cells)
    seeds = seed_summaries(study, outcomes)
    per_seed, reading = classify(seeds)
    intervals, parent_cells_trained, short_cells = exposure_rows(study)
    v7_intervals, _, _ = exposure_rows(V7)
    result = to_jsonable(
        {
            "study_id": STUDY_ID,
            "label": "development control; three seeds; v7 settings, uniform targets",
            "integrity": {"gates": checked, "all_pass": passed},
            "manipulation_check": {
                "rule": f"cumulative_tv <= {M_LIMIT} in every seed",
                "cumulative_tv": tv,
                "passes": manipulation,
                "verification": verification,
                "exposure": exposure,
            },
            "reading": reading if manipulation else "uninterpretable (M failed)",
            "primary": {str(k): v for k, v in per_seed.items()},
            "seeds": seeds,
            "outcomes": outcomes,
            "tracking": tracking_rows(study, parent_mask),
            "exposure_per_interval": intervals,
            "v7_exposure_per_interval": v7_intervals,
            "parent_accepted_training_cells": parent_cells_trained,
            "short_pole_training_cells": short_cells,
        }
    )
    write_or_match(study / "comparison/summary.json", result)
    print("M:", "pass" if manipulation else "FAIL", json.dumps(tv))
    print("Reading:", result["reading"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--study", type=Path, default=ROOT / STUDY_ID)
    parser.add_argument("--gates", action="store_true")
    args = parser.parse_args()
    torch.set_num_threads(1)
    analyze(args.study, args.gates)


if __name__ == "__main__":
    main()
