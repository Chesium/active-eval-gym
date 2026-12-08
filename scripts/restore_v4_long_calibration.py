"""Rebuild v4-long's pruned calibration shards in a new directory, bit for bit.

v4-long's raw calibration shards were pruned on 3 December 2026 (manifest
`PRUNED-SHARDS-2026-12-03.tsv.gz`). The adaptive runner re-verifies them before
it uses the calibration. This script regenerates each shard with the same code
path as `calibrate_lengths` (same header, action seed and episode seeds), into a
new directory, never into v4-long. It copies v4-long's provenance and calibration
summary byte for byte, and succeeds only if every regenerated shard's SHA-256
equals both the summary's recorded digest and the pruning manifest.
"""

import argparse
import csv
import gzip
import hashlib
import json
import shutil
from pathlib import Path

import torch
from stable_baselines3.common.utils import set_random_seed

from active_eval_gym.config import load_ppo_boundary_study
from active_eval_gym.evaluate import make_artifact_environment
from active_eval_gym.policies.artifacts import load_policy_artifact
from active_eval_gym.ppo_boundary import (
    episode_seed,
    source_state,
    support_conditions,
    verify_parent,
)
from active_eval_gym.rollout import collect_episode
from active_eval_gym.serialization import to_jsonable, write_episode_shard

V4_LONG = Path("artifacts/experiments/cartpole-ppo-boundary-v4-long")
CONFIG = Path("configs/experiments/cartpole_ppo_boundary_v4_long.toml")
MANIFEST = "PRUNED-SHARDS-2026-12-03.tsv.gz"


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def restore(output: Path, artifact_root: Path) -> dict:
    provenance = json.loads((V4_LONG / "protocol/provenance.json").read_text())
    if sha256(CONFIG) != provenance["config_sha256"]:
        raise ValueError("v4-long config differs from its protocol.")
    summary_path = V4_LONG / "sampling-calibration/summary.json"
    summary = json.loads(summary_path.read_text())
    with gzip.open(V4_LONG / MANIFEST, "rt") as file:
        manifest = {
            row["path"]: row["sha256"] for row in csv.DictReader(file, delimiter="\t")
        }
    spec = load_ppo_boundary_study(CONFIG)
    settings = spec.sampling
    verify_parent(spec, artifact_root)
    torch.set_num_threads(spec.continuation.torch_threads)
    policy, metadata = load_policy_artifact(
        artifact_root / spec.parent_policy_id, require_frozen=True
    )
    (output / "protocol").mkdir(parents=True)
    (output / "sampling-calibration/shards").mkdir(parents=True)
    shutil.copyfile(
        V4_LONG / "protocol/provenance.json", output / "protocol/provenance.json"
    )
    shutil.copyfile(summary_path, output / "sampling-calibration/summary.json")
    conditions = support_conditions(spec, "discovery")
    rows = []
    for index, (condition, recorded) in enumerate(
        zip(conditions, summary["shards"], strict=True)
    ):
        if recorded["condition_id"] != condition.condition_id:
            raise ValueError("Calibration condition order differs.")
        action_seed = settings.calibration_action_seed + index
        seeds = [
            episode_seed(
                role=settings.calibration_seed_role,
                episode_index=index * settings.calibration_episodes_per_condition + e,
            )
            for e in range(settings.calibration_episodes_per_condition)
        ]
        if seeds != recorded["episode_seeds"] or action_seed != recorded["action_seed"]:
            raise ValueError("Calibration seeds differ from the recorded summary.")
        header = {
            "study_id": spec.study_id,
            "campaign": "sampling-calibration",
            "checkpoint_id": spec.parent_policy_id,
            "model_sha256": spec.parent_model_sha256,
            "condition_id": condition.condition_id,
            "perturbation": to_jsonable(condition.perturbation),
            "episode_seeds": seeds,
            "action_seed": action_seed,
            "deterministic": False,
        }
        path = output / recorded["path"]
        set_random_seed(action_seed)
        env, resolved = make_artifact_environment(metadata, condition.perturbation)
        try:
            write_episode_shard(
                path,
                header,
                (
                    collect_episode(
                        env,
                        policy,
                        policy_artifact=metadata,
                        nominal_environment=metadata.design_spec.environment,
                        resolved_environment=resolved,
                        episode_seed=seed,
                        deterministic=False,
                    )
                    for seed in seeds
                ),
                compression_level=spec.storage.compression_level,
            )
        finally:
            env.close()
        digest = sha256(path)
        rows.append(
            {
                "path": recorded["path"],
                "sha256": digest,
                "equals_summary": digest == recorded["sha256"],
                "equals_pruning_manifest": digest == manifest.get(recorded["path"]),
            }
        )
    result = {
        "purpose": "bit-identical restoration of v4-long's pruned calibration shards",
        "source_study": str(V4_LONG.resolve()),
        "pruning_manifest": str((V4_LONG / MANIFEST).resolve()),
        "summary_sha256": sha256(output / "sampling-calibration/summary.json"),
        "provenance_sha256": sha256(output / "protocol/provenance.json"),
        "source": source_state(),
        "shards": rows,
        "all_shards_identical": all(
            r["equals_summary"] and r["equals_pruning_manifest"] for r in rows
        ),
    }
    (output / "restoration.json").write_text(json.dumps(result, indent=2) + "\n")
    if not result["all_shards_identical"]:
        raise ValueError("Regenerated calibration shards differ; do not use them.")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument(
        "--artifact-root", type=Path, default=Path("artifacts/policies")
    )
    args = parser.parse_args()
    if args.output.exists():
        raise FileExistsError(args.output)
    result = restore(args.output, args.artifact_root)
    print(
        f"{len(result['shards'])} shards; identical: {result['all_shards_identical']}"
    )


if __name__ == "__main__":
    main()
