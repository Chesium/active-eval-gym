"""Duration balancing, raw provenance, and reproducible adaptive PPO collection."""

import json
import shutil
from dataclasses import replace

import numpy as np
import pytest

from active_eval_gym.config import load_ppo_boundary_study
from active_eval_gym.ppo_boundary import child_artifact_dir, prepare_study
from active_eval_gym.ppo_boundary_analysis import analyze_campaign
from active_eval_gym.ppo_boundary_evaluation import collect_campaign
from active_eval_gym.ppo_boundary_targets import build_distributions
from active_eval_gym.ppo_boundary_training import (
    load_distributions,
    plan_training,
    run_training_job,
)
from active_eval_gym.ppo_transition_sampling import (
    InverseLengthSampler,
    TransitionDeficitSampler,
    calibrate_lengths,
    load_calibration,
    phase_generator,
)
from active_eval_gym.serialization import read_transition_shard
from tests.helpers import FRONTIER_RULE_EDIT, ROOT, SMALL_STUDY_GRID, tiny_parent_config
from tests.test_ppo_boundary_training import SMALL_BUDGETS

V4 = ROOT / "configs/experiments/cartpole_ppo_boundary_v4.toml"
SETTINGS = load_ppo_boundary_study(V4).sampling


def test_v4_changes_only_sampling_and_study_identity() -> None:
    v3 = load_ppo_boundary_study(
        ROOT / "configs/experiments/cartpole_ppo_boundary_v3.toml"
    )
    v4 = load_ppo_boundary_study(V4)
    assert replace(v4, study_id=v3.study_id, sampling=None) == v3


def test_inverse_lengths_balance_expected_transition_counts() -> None:
    lengths = np.array([500.0, 42.0, 130.0])
    target = np.array([0.2, 0.3, 0.5])
    sampler = InverseLengthSampler(target, lengths, SETTINGS)
    exposure = sampler.probabilities * lengths
    np.testing.assert_allclose(exposure / exposure.sum(), target)
    rng = np.random.default_rng(6180)
    selected = np.searchsorted(sampler.cdf, rng.random(100_000), side="right")
    observed = np.bincount(selected, minlength=3) * lengths
    np.testing.assert_allclose(observed / observed.sum(), target, atol=0.01)


def test_estimates_update_without_changing_reset_law_until_refresh() -> None:
    sampler = InverseLengthSampler(np.array([0.5, 0.5]), np.array([500, 50]), SETTINGS)
    old = sampler.probabilities.copy()
    sampler.observe_completion(0, 100)
    np.testing.assert_array_equal(sampler.probabilities, old)
    assert sampler.length_estimates[0] == 460
    sampler.refresh()
    assert sampler.probabilities[0] > old[0]
    assert sampler.revision == 1
    assert sampler.completed_episodes.tolist() == [1, 0]


def test_frontier_retarget_preserves_lengths_and_stages_next_reset_law() -> None:
    sampler = InverseLengthSampler(np.array([0.5, 0.5]), np.array([500, 50]), SETTINGS)
    sampler.observe_completion(0, 100)
    old_probabilities = sampler.probabilities.copy()
    sampler.set_target_shares(np.array([0.2, 0.8]))
    np.testing.assert_array_equal(sampler.length_estimates, [460, 50])
    np.testing.assert_array_equal(sampler.completed_episodes, [1, 0])
    np.testing.assert_array_equal(sampler.probabilities, old_probabilities)
    assert sampler.revision == 0
    sampler.refresh()
    exposure = sampler.probabilities * sampler.length_estimates
    np.testing.assert_allclose(exposure / exposure.sum(), [0.2, 0.8])
    assert sampler.revision == 1


@pytest.mark.parametrize("target", [[1], [-0.1, 1.1], [0.2, 0.2], [float("nan"), 0]])
def test_invalid_frontier_retarget_is_atomic(target) -> None:
    sampler = InverseLengthSampler(np.array([0.5, 0.5]), np.array([500, 50]), SETTINGS)
    with pytest.raises(ValueError, match="replacement target"):
        sampler.set_target_shares(np.array(target))
    np.testing.assert_array_equal(sampler.target_shares, [0.5, 0.5])


@pytest.mark.parametrize("length", [0, 501])
def test_invalid_completed_lengths_are_refused(length: int) -> None:
    sampler = InverseLengthSampler(np.array([1.0]), np.array([100.0]), SETTINGS)
    with pytest.raises(ValueError, match="complete, uncensored"):
        sampler.observe_completion(0, length)


@pytest.fixture(scope="module")
def calibrated(tmp_path_factory):
    root = tmp_path_factory.mktemp("transition-sampling")
    config, artifacts = tiny_parent_config(
        root, *SMALL_STUDY_GRID, *SMALL_BUDGETS, FRONTIER_RULE_EDIT
    )
    sampling_text = V4.read_text().split("[sampling]\n", 1)[1].split("[seeds]", 1)[0]
    config.write_text(
        config.read_text()
        + "\n[sampling]\n"
        + sampling_text.replace("= 8\n", "= 2\n").replace(
            "refresh_rollouts = 10", "refresh_rollouts = 1"
        )
    )
    study = root / "study"
    prepare_study(config, artifact_root=artifacts, output_dir=study, allow_dirty=True)
    collect_campaign(
        config,
        study_dir=study,
        campaign="discovery",
        artifact_root=artifacts,
        allow_dirty=True,
    )
    analyze_campaign(config, study_dir=study, campaign="discovery")
    build_distributions(config, study_dir=study, allow_dirty=True)
    calibrate_lengths(
        config, study_dir=study, artifact_root=artifacts, allow_dirty=True
    )
    return config, artifacts, study


def test_calibration_is_stochastic_disjoint_and_has_no_optimizer_updates(calibrated):
    config, _, study = calibrated
    spec = load_ppo_boundary_study(config)
    provenance = json.loads((study / "protocol/provenance.json").read_text())
    result, _ = load_calibration(spec, provenance, study)
    assert result["optimizer_updates"] == 0
    assert result["episodes"] == 8
    for shard in result["shards"]:
        assert all(seed // 10**12 == 6 for seed in shard["episode_seeds"])
        assert shard["action_seed"] >= 730000
    plan = json.loads((study / "sampling-calibration/plan.json").read_text())
    assert plan["deterministic"] is False


def test_calibration_resume_preserves_raw_and_summary(calibrated):
    config, artifacts, study = calibrated
    path = study / "sampling-calibration/summary.json"
    before = path.read_bytes()
    calibrate_lengths(
        config, study_dir=study, artifact_root=artifacts, allow_dirty=True
    )
    assert path.read_bytes() == before


def test_training_refuses_tampered_calibration_raw(calibrated, tmp_path):
    config, _, base = calibrated
    study = tmp_path / "study"
    shutil.copytree(base, study)
    shard = next((study / "sampling-calibration/shards").iterdir())
    shard.write_bytes(shard.read_bytes() + b"tampered")
    spec = load_ppo_boundary_study(config)
    provenance = json.loads((study / "protocol/provenance.json").read_text())
    with pytest.raises(ValueError, match="Calibration raw digest mismatch"):
        load_calibration(spec, provenance, study)


def test_training_refuses_episode_weights_in_transition_study(calibrated, tmp_path):
    config, _, base = calibrated
    study = tmp_path / "study"
    shutil.copytree(base, study)
    path = study / "distributions/distributions.json"
    record = json.loads(path.read_text())
    record["sampling_unit"] = "episode"
    path.write_text(json.dumps(record))
    spec = load_ppo_boundary_study(config)
    provenance = json.loads((study / "protocol/provenance.json").read_text())
    with pytest.raises(ValueError, match="sampling unit"):
        load_distributions(spec, provenance, study, allow_dirty=True)


def test_adaptive_training_is_reproducible_across_snapshot_chunking(
    calibrated, tmp_path
):
    config, artifacts, base = calibrated
    spec = load_ppo_boundary_study(config)
    results = []
    for name, snapshots in (("chunked", None), ("single", ())):
        study = tmp_path / name
        shutil.copytree(base, study)
        job = plan_training(
            spec,
            "pilot",
            config_path=config,
            study_dir=study,
            artifact_root=artifacts,
            development_record=True,
            source={"test": True},
        )[0]
        run_training_job(job, snapshot_transitions=snapshots)
        child = child_artifact_dir(study, "pilot", job.job_id)
        summary = json.loads((child / "training-summary.json").read_text())
        _, raw = read_transition_shard(study / summary["transitions_file"]["path"])
        np.testing.assert_array_equal(
            raw["sampling_transition_count"], [0, 256, 512, 768]
        )
        np.testing.assert_allclose(raw["sampling_probabilities"].sum(axis=1), 1)
        expected = raw["sampling_probabilities"][
            raw["reset_sampling_revision"], raw["reset_condition_index"]
        ]
        np.testing.assert_array_equal(raw["reset_selection_probability"], expected)
        assert summary["sampling"]["revision"] == 3
        assert summary["additional_transitions"] == 1024
        assert summary["budget_accounting"]["rollouts"] == 4
        np.testing.assert_array_equal(
            summary["sampling"]["completed_episodes"],
            summary["realized_sampling"]["episodes_completed"],
        )
        results.append(summary)
    assert results[0]["final_policy_sha256"] == results[1]["final_policy_sha256"]
    assert results[0]["final_optimizer_sha256"] == results[1]["final_optimizer_sha256"]
    assert (
        results[0]["transitions_file"]["content_sha256"]
        == results[1]["transitions_file"]["content_sha256"]
    )


def run_deficit(sampler, true_lengths, steps, *, workers=8, seed=0):
    """Drive the sampler the way sequential vector workers do."""

    rng = np.random.default_rng(seed)
    live = [sampler.select(rng.random())[0] for _ in range(workers)]
    left = [true_lengths[i] for i in live]
    realized = np.zeros(len(true_lengths), dtype=np.int64)
    for step in range(steps):
        worker = step % workers
        cell = live[worker]
        sampler.observe_transition(cell)
        realized[cell] += 1
        left[worker] -= 1
        if left[worker] == 0:
            sampler.observe_completion(cell, true_lengths[cell])
            live[worker], _ = sampler.select(rng.random())
            left[worker] = true_lengths[live[worker]]
    return realized


def test_deficit_tracks_target_when_length_beliefs_are_badly_wrong():
    target = np.array([0.5, 0.3, 0.1, 0.05, 0.05])
    true_lengths = np.array([20, 500, 40, 500, 10])
    sampler = TransitionDeficitSampler(target, np.full(5, 490.0), SETTINGS)
    realized = run_deficit(sampler, true_lengths, 200_000, workers=2)
    assert 0.5 * np.abs(realized / realized.sum() - target).sum() < 0.01


def test_deficit_never_runs_two_episodes_in_one_cell():
    sampler = TransitionDeficitSampler(np.full(10, 0.1), np.full(10, 20.0), SETTINGS)
    picks = [sampler.select(0.5)[0] for _ in range(8)]
    assert len(set(picks)) == 8
    assert sampler.live.max() == 1
    sampler.release(picks[0])
    assert sampler.live[picks[0]] == 0
    with pytest.raises(RuntimeError, match="no live episode"):
        sampler.release(picks[0])


def test_deficit_credit_is_conserved_and_survives_a_target_change():
    sampler = TransitionDeficitSampler(
        np.array([0.5, 0.5]), np.array([10.0, 10.0]), SETTINGS
    )
    for _ in range(100):
        sampler.observe_transition(0)
    before = sampler.credit.copy()
    assert before.sum() == pytest.approx(0.0)
    sampler.set_target_shares(np.array([0.9, 0.1]))
    np.testing.assert_array_equal(sampler.credit, before)
    assert sampler.select(0.0)[0] == 1


def test_deficit_selection_ignores_length_estimates():
    results = []
    for lengths in (np.array([1.0, 500.0, 2.0]), np.array([500.0, 1.0, 400.0])):
        sampler = TransitionDeficitSampler(np.array([0.2, 0.5, 0.3]), lengths, SETTINGS)
        sampler.credit[:] = [0.1, 0.7, -0.8]
        results.append(sampler.select(0.3))
    assert results[0] == results[1] == (1, 1.0)


def test_inverse_length_select_matches_the_original_cdf_lookup():
    sampler = InverseLengthSampler(
        np.array([0.2, 0.5, 0.3]), np.array([10.0, 50.0, 5.0]), SETTINGS
    )
    for draw in (0.0, 0.2, 0.6, 0.999999):
        index, probability = sampler.select(draw)
        assert index == int(np.searchsorted(sampler.cdf, draw, side="right"))
        assert probability == sampler.probabilities[index]
    sampler.observe_transition(0)
    sampler.release(0)


def test_phase_stream_is_reproducible_and_differs_by_seed():
    first = phase_generator(6180, 0).random(143)
    np.testing.assert_array_equal(first, phase_generator(6180, 0).random(143))
    assert not np.array_equal(first, phase_generator(6180, 1).random(143))


def test_phase_stream_leaves_global_numpy_rng_untouched():
    state = np.random.get_state()
    phase_generator(6180, 0).random(143)
    np.testing.assert_array_equal(state[1], np.random.get_state()[1])
    assert state[2] == np.random.get_state()[2]


def test_phase_ranks_cells_but_never_enters_the_ledger():
    sampler = TransitionDeficitSampler(
        np.array([0.5, 0.5]),
        np.array([10.0, 10.0]),
        SETTINGS,
        phase_rng=phase_generator(6180, 0),
    )
    assert np.all((sampler.phase >= -500) & (sampler.phase <= 0))
    sampler.phase[:] = [-100.0, 0.0]
    assert sampler.select(0.0)[0] == 1
    sampler.observe_transition(1)
    np.testing.assert_array_equal(sampler.credit, [0.5, -0.5])
    sampler.observe_completion(1, 200)
    assert -100 <= sampler.phase[1] <= 100
    assert sampler.phase[0] == -100.0


def test_short_episodes_barely_move_a_phase():
    sampler = TransitionDeficitSampler(
        np.array([0.5, 0.5]),
        np.array([10.0, 10.0]),
        SETTINGS,
        phase_rng=phase_generator(6180, 0),
    )
    sampler.select(0.0)
    sampler.live[:] = 1
    sampler.observe_completion(0, 10)
    assert abs(sampler.phase[0]) <= 5


def window_shares(phase_rng):
    """Long-cell share per round, for 15 long cells beside short-episode cells."""

    target = np.full(143, 0.5 / 143)
    target[15:] += 0.5 / 128
    lengths = np.full(143, 20)
    lengths[:15] = 500
    sampler = TransitionDeficitSampler(
        target, np.full(143, 100.0), SETTINGS, phase_rng=phase_rng
    )
    rng = np.random.default_rng(0)
    workers = 8
    live = [sampler.select(rng.random())[0] for _ in range(workers)]
    left = [lengths[i] for i in live]
    long_steps = np.zeros(8)
    for step in range(8 * 25_600):
        worker = step % workers
        cell = live[worker]
        sampler.observe_transition(cell)
        long_steps[step // 25_600] += cell < 15
        left[worker] -= 1
        if left[worker] == 0:
            sampler.observe_completion(cell, int(lengths[cell]))
            live[worker], _ = sampler.select(rng.random())
            left[worker] = lengths[live[worker]]
    return long_steps / 25_600


def longest_low_run(ratios):
    longest = run = 0
    for ratio in ratios:
        run = run + 1 if ratio < 0.25 else 0
        longest = max(longest, run)
    return longest


def test_phase_removes_synchronized_long_episode_bursts():
    intended = 15 * 0.5 / 143
    bursty = window_shares(None) / intended
    phased = window_shares(phase_generator(6180, 0)) / intended
    assert bursty.max() > 3 and longest_low_run(bursty) >= 3
    assert phased.max() < 0.7 * bursty.max()
    assert longest_low_run(phased) < 3
