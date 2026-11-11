"""Recording every update must leave training bit-for-bit unchanged."""

from dataclasses import replace

import numpy as np
import pytest
import torch
from stable_baselines3.common.callbacks import CallbackList

from active_eval_gym.config import load_ppo_boundary_study
from active_eval_gym.policies.artifacts import load_policy_artifact
from active_eval_gym.ppo_adaptive_curriculum import (
    AdaptiveCapture,
    load_adaptive_study,
    make_sampler,
)
from active_eval_gym.ppo_adaptive_replay import (
    UpdateRecorder,
    load_replay_spec,
)
from active_eval_gym.ppo_boundary_training import (
    make_training_environment,
    migrate_parent,
    state_sha256,
)
from tests.helpers import FRONTIER_RULE_EDIT, ROOT, tiny_parent_config

CONFIG = ROOT / "configs/experiments/cartpole_ppo_boundary_v7_phased.toml"
REPLAY = ROOT / "configs/experiments/cartpole_ppo_boundary_v7_phased_replay.toml"


@pytest.fixture(scope="module")
def parent_artifact(tmp_path_factory):
    root = tmp_path_factory.mktemp("replay-parent")
    config, artifacts = tiny_parent_config(root, FRONTIER_RULE_EDIT)
    return artifacts / "tiny_parent", load_ppo_boundary_study(config)


def train(parent, *, record):
    settings, base = load_adaptive_study(CONFIG)
    base = replace(base, sampling=replace(base.sampling, refresh_rollouts=1))
    torch.set_num_threads(1)
    _, metadata = load_policy_artifact(parent, require_frozen=True)
    target = np.full(143, 1 / 143)
    sampler = make_sampler(settings, base, 0, target, np.full(143, 100.0))
    env = make_training_environment(
        base, metadata, sampler.probabilities, replicate_id=0, sampling=sampler
    )
    try:
        model, _ = migrate_parent(parent / "model.zip", env, base.continuation, 300000)
        capture = AdaptiveCapture(512, sampler)
        recorder = UpdateRecorder()
        callbacks = CallbackList([capture, recorder]) if record else capture
        for _ in range(2):
            model.learn(256, callback=callbacks, reset_num_timesteps=False)
        return capture.tables(), state_sha256(model.policy.state_dict()), recorder
    finally:
        env.close()


def test_recording_leaves_training_identical(parent_artifact):
    parent, _ = parent_artifact
    plain, plain_policy, _ = train(parent, record=False)
    recorded, recorded_policy, recorder = train(parent, record=True)
    assert plain_policy == recorded_policy
    assert plain.keys() == recorded.keys()
    for key in plain:
        np.testing.assert_array_equal(plain[key], recorded[key], err_msg=key)
    # One snapshot per rollout plus the policy after the last update.
    rollouts = len(recorded["rollout_policy_sha256"])
    assert len(recorder.snapshots) == rollouts + 1
    assert [s["policy_sha256"] for s in recorder.snapshots[:rollouts]] == list(
        recorded["rollout_policy_sha256"]
    )
    assert recorder.snapshots[-1]["policy_sha256"] == recorded_policy
    assert len(recorder.batches["advantages"]) == rollouts
    # Adam's count continues from the parent, so only the differences matter.
    steps = np.array([s["optimizer_steps"] for s in recorder.snapshots])
    assert np.all(np.diff(steps) == 20)
    assert recorder.batches["observations"][0].shape[0] == 32


def test_replay_config_points_at_the_phased_study():
    spec = load_replay_spec(REPLAY)
    assert spec.source_config == CONFIG
    assert spec.replicate_ids == (0, 1, 2)
    assert spec.source_study.name == "cartpole-ppo-boundary-v7-phased"
