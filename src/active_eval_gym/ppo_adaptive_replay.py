"""Exact replay of an adaptive study's training, recording every PPO update.

The replay reuses the source study's saved per-round targets, so no discovery runs.
It must reproduce every per-rollout policy hash, every round checkpoint, and every
raw column of the source run; otherwise nothing it records is meaningful.
"""

import json
import time
import tomllib
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import torch
from stable_baselines3.common.callbacks import BaseCallback, CallbackList

from active_eval_gym.policies.artifacts import load_policy_artifact
from active_eval_gym.ppo_adaptive_curriculum import (
    AdaptiveCapture,
    load_adaptive_study,
    make_sampler,
    read,
    sampler_state,
    select_frontier,
    sha256,
)
from active_eval_gym.ppo_boundary import (
    source_hashes,
    source_state,
    training_policy_seed,
)
from active_eval_gym.ppo_boundary_training import (
    OptimizerStepRecorder,
    make_training_environment,
    migrate_parent,
    state_sha256,
)
from active_eval_gym.serialization import (
    read_transition_shard,
    to_jsonable,
    write_json_new,
)

BUFFER_FIELDS = (
    "observations",
    "actions",
    "log_probs",
    "values",
    "returns",
    "advantages",
    "episode_starts",
)


@dataclass(frozen=True)
class ReplaySpec:
    study_id: str
    source_config: Path
    source_study: Path
    replicate_ids: tuple[int, ...]


def load_replay_spec(path: Path) -> ReplaySpec:
    data = tomllib.loads(path.read_text())
    if data.pop("schema_version", None) != 1:
        raise ValueError("Unsupported replay schema.")
    for key in ("source_config", "source_study"):
        data[key] = (path.resolve().parent / data[key]).resolve()
    data["replicate_ids"] = tuple(data["replicate_ids"])
    return ReplaySpec(**data)


class UpdateRecorder(BaseCallback):
    """Copy policy parameters, update statistics, and each training batch.

    Copies only; it draws no random numbers and changes no state. A snapshot taken
    at rollout start is the policy after the previous update, which is also what
    the source study hashed at that point.
    """

    def __init__(self) -> None:
        super().__init__(verbose=0)
        self.parameters: list[np.ndarray] = []
        self.snapshots: list[dict] = []
        self.batches: dict[str, list[np.ndarray]] = {k: [] for k in BUFFER_FIELDS}
        self.parameter_layout: list[tuple[str, tuple[int, ...]]] | None = None

    def _snapshot(self) -> None:
        if self.snapshots and self.snapshots[-1]["num_timesteps"] == (
            self.model.num_timesteps
        ):
            return
        state = self.model.policy.state_dict()
        if self.parameter_layout is None:
            self.parameter_layout = [(k, tuple(v.shape)) for k, v in state.items()]
        self.parameters.append(
            np.concatenate([v.detach().cpu().numpy().ravel() for v in state.values()])
        )
        logged = self.logger.name_to_value
        optimizer = self.model.policy.optimizer
        first = optimizer.param_groups[0]["params"][0]
        steps = optimizer.state.get(first, {}).get("step", 0)
        self.snapshots.append(
            {
                "num_timesteps": self.model.num_timesteps,
                "n_updates": self.model._n_updates,
                # Adam's own count, so an early-stopped update is detected exactly.
                "optimizer_steps": int(steps),
                "policy_sha256": state_sha256(state),
                "train": {
                    k: float(v) for k, v in logged.items() if k.startswith("train/")
                },
            }
        )

    def _on_training_start(self) -> None:
        self._snapshot()

    def _on_rollout_start(self) -> None:
        self._snapshot()

    def _on_rollout_end(self) -> None:
        buffer = self.model.rollout_buffer
        for name in BUFFER_FIELDS:
            self.batches[name].append(np.array(getattr(buffer, name), copy=True))

    def _on_training_end(self) -> None:
        self._snapshot()

    def _on_step(self) -> bool:
        return True


def replay_seed(config_path: str, output_path: str, replicate: int) -> dict:
    spec = load_replay_spec(Path(config_path))
    settings, base = load_adaptive_study(spec.source_config)
    source, output = spec.source_study, Path(output_path)
    protocol = read(source / "protocol/adaptive-protocol.json")
    seed_record = next(
        s
        for s in read(source / "training-complete.json")["seeds"]
        if s["replicate_id"] == replicate
    )
    torch.set_num_threads(base.continuation.torch_threads)
    initial = read(source / "initial-discovery/summary.json")
    reference = select_frontier(base, initial)["accepted_mask"]
    targets = []
    for record in seed_record["rounds"]:
        target = read(source / record["target_record"])
        summary = source / target["selection_summary"]
        if sha256(summary) != target["selection_summary_sha256"]:
            raise ValueError("A source discovery result changed after its target.")
        redo = select_frontier(
            base, read(summary), rule=settings.frontier_rule, reference=reference
        )
        np.testing.assert_array_equal(
            redo["target_transition_shares"], target["target_transition_shares"]
        )
        targets.append(np.array(target["target_transition_shares"]))
    calibration = read(Path(protocol["initial_calibration"]["summary_path"]))
    sampling = make_sampler(
        settings,
        base,
        replicate,
        targets[0],
        np.array(calibration["initial_mean_lengths"]),
    )
    parent_dir = Path(protocol["parent_artifact_dir"])
    _, parent = load_policy_artifact(parent_dir, require_frozen=True)
    environment = make_training_environment(
        base, parent, sampling.probabilities, replicate_id=replicate, sampling=sampling
    )
    started = time.perf_counter()
    rounds = []
    try:
        model, _ = migrate_parent(
            parent_dir / "model.zip",
            environment,
            base.continuation,
            training_policy_seed(base, replicate_id=replicate),
        )
        capture = AdaptiveCapture(settings.total_transitions, sampling)
        recorder = UpdateRecorder()
        optimizer_steps = OptimizerStepRecorder(model.policy.optimizer)
        for phase, target in enumerate(targets):
            sampling.set_target_shares(target)
            model.learn(
                settings.transitions_per_round,
                callback=CallbackList([capture, recorder]),
                reset_num_timesteps=False,
            )
            saved = read(
                source
                / seed_record["rounds"][phase]["checkpoint"]
                / "training-summary.json"
            )
            rounds.append(
                {
                    "round": phase + 1,
                    "policy_matches": saved["final_policy_sha256"]
                    == state_sha256(model.policy.state_dict()),
                    "optimizer_matches": saved["final_optimizer_sha256"]
                    == state_sha256(model.policy.optimizer.state_dict()),
                    "sampler_matches": saved["sampling"]
                    == json.loads(json.dumps(to_jsonable(sampler_state(sampling)))),
                }
            )
        optimizer_steps.close()
        tables = capture.tables()
    finally:
        environment.close()
    _, original = read_transition_shard(
        source / seed_record["checkpoints"][-1] / "training-transitions.npz"
    )
    columns = {
        key: bool(np.array_equal(original[key], tables[key]))
        for key in original
        if key in tables
    }
    recorded = [s["policy_sha256"] for s in recorder.snapshots]
    expected = list(original["rollout_policy_sha256"])
    # The source hashed each rollout's behaviour policy; the final snapshot is the
    # policy after the last update, which the source checks as a round checkpoint.
    hashes_match = recorded[: len(expected)] == expected
    verification = {
        "replicate_id": replicate,
        "rollout_hashes_checked": len(expected),
        "rollout_hashes_match": hashes_match,
        "rounds": rounds,
        "raw_columns_identical": columns,
        "missing_columns": sorted(set(original) - set(tables)),
        "exact": hashes_match
        and all(
            r["policy_matches"] and r["optimizer_matches"] and r["sampler_matches"]
            for r in rounds
        )
        and all(columns.values())
        and not set(original) - set(tables),
        "elapsed_seconds": time.perf_counter() - started,
    }
    directory = output / f"r{replicate:03d}"
    directory.mkdir(parents=True, exist_ok=False)
    np.savez_compressed(
        directory / "updates.npz",
        parameters=np.stack(recorder.parameters),
        **{name: np.stack(rows) for name, rows in recorder.batches.items()},
    )
    write_json_new(
        directory / "updates.json",
        to_jsonable(
            {
                "replicate_id": replicate,
                "parameter_layout": recorder.parameter_layout,
                "snapshots": recorder.snapshots,
                "buffer_fields": BUFFER_FIELDS,
                "note": "snapshot i is the policy before rollout i; batch i trained it",
            }
        ),
    )
    write_json_new(directory / "verification.json", to_jsonable(verification))
    return to_jsonable(verification)


def prepare_replay(config: Path, output: Path) -> None:
    spec = load_replay_spec(config)
    output.mkdir(parents=True, exist_ok=True)
    record = {
        "spec": {k: str(v) for k, v in vars(spec).items()},
        "config_sha256": sha256(config),
        "source": source_state(),
        "source_sha256": source_hashes(),
    }
    path = output / "protocol.json"
    if path.exists():
        raise FileExistsError("Replay output already exists; refusing to overwrite.")
    write_json_new(path, to_jsonable(record))
