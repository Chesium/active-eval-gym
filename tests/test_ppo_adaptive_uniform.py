"""The uniform control under v7's settings changes only the target shares."""

import runpy

import numpy as np
import pytest

from active_eval_gym.ppo_adaptive_curriculum import (
    CURRENT_FRONTIER,
    UNIFORM_TARGETS,
    load_adaptive_study,
    make_sampler,
    select_frontier,
)
from active_eval_gym.ppo_boundary_targets import construct_arms
from tests.helpers import ROOT
from tests.test_ppo_adaptive_curriculum import discovery

CONFIGS = ROOT / "configs/experiments"
UNIFORM = CONFIGS / "cartpole_ppo_boundary_v7_uniform.toml"
PHASED = CONFIGS / "cartpole_ppo_boundary_v7_phased.toml"


def count_vectors():
    rng = np.random.default_rng(7)
    parent_like = np.zeros(143, dtype=int)
    parent_like[60:75] = 32
    parent_like[75:80] = 20
    return [parent_like, rng.integers(0, 33, 143), np.full(143, 31)]


def test_uniform_config_differs_from_v7_only_in_the_target_rule():
    settings, base = load_adaptive_study(UNIFORM)
    phased, phased_base = load_adaptive_study(PHASED)
    assert settings.study_id == "cartpole-ppo-boundary-v7-uniform"
    assert settings.frontier_rule == UNIFORM_TARGETS
    assert phased.frontier_rule == CURRENT_FRONTIER
    assert settings.transition_controller == "transition-deficit-phased-v1"
    assert settings.ppo_overrides == {}
    assert "target_kl" not in base.continuation.hyperparameters
    assert base == phased_base
    assert settings.baseline_study.name == "restored-v4-long-calibration"
    assert settings.baseline_study.parent.name == settings.study_id
    assert phased.baseline_study.name == "cartpole-ppo-boundary-v4-long"
    for field in set(vars(settings)) - {"study_id", "frontier_rule", "baseline_study"}:
        assert getattr(settings, field) == getattr(phased, field)


@pytest.mark.parametrize("counts", count_vectors())
def test_uniform_rule_has_equal_shares_and_v7_acceptance_and_stop(counts):
    _, base = load_adaptive_study(UNIFORM)
    summary = discovery(base, counts)
    uniform = select_frontier(base, summary, rule=UNIFORM_TARGETS)
    frontier = select_frontier(base, summary, rule=CURRENT_FRONTIER)
    np.testing.assert_array_equal(
        uniform["target_transition_shares"], np.full(143, 1.0 / 143)
    )
    for key in ("condition_ids", "recovery_counts", "accepted_mask", "frontier_mask"):
        np.testing.assert_array_equal(uniform[key], frontier[key])
    assert uniform["stop_reason"] == frontier["stop_reason"]


def test_uniform_shares_are_the_v4_background_arm():
    _, base = load_adaptive_study(UNIFORM)
    counts = count_vectors()[0]
    background = construct_arms(
        counts, 32, base.acceptance.primary_tau, base.curriculum, grid_shape=(11, 13)
    )["background"].probabilities
    target = select_frontier(base, discovery(base, counts), rule=UNIFORM_TARGETS)
    np.testing.assert_array_equal(target["target_transition_shares"], background)


def test_current_frontier_shares_are_unchanged():
    _, base = load_adaptive_study(PHASED)
    counts = count_vectors()[0]
    boundary = construct_arms(
        counts, 32, base.acceptance.primary_tau, base.curriculum, grid_shape=(11, 13)
    )["acceptance_boundary"].probabilities
    target = select_frontier(base, discovery(base, counts))
    np.testing.assert_array_equal(target["target_transition_shares"], boundary)


@pytest.mark.parametrize(
    ("value", "reason"),
    [(0, "no-accepted-conditions"), (32, "all-conditions-accepted")],
)
def test_uniform_rule_keeps_the_stop_rule(value, reason):
    _, base = load_adaptive_study(UNIFORM)
    target = select_frontier(base, discovery(base, [value] * 143), rule=UNIFORM_TARGETS)
    assert target["stop_reason"] == reason


def test_unknown_target_rule_is_rejected(tmp_path):
    _, base = load_adaptive_study(UNIFORM)
    with pytest.raises(ValueError, match="frontier rule"):
        select_frontier(base, discovery(base, [0] * 143), rule="uniform")
    text = UNIFORM.read_text().replace(UNIFORM_TARGETS, "uniform-targets-v2")
    for key in ("base_config", "baseline_study", "historical_summary"):
        text = text.replace(f'{key} = "', f'{key} = "{CONFIGS}/')
    path = tmp_path / "bad.toml"
    path.write_text(text)
    with pytest.raises(ValueError, match="frontier rule"):
        load_adaptive_study(path)


def test_controller_state_before_any_transition_ignores_the_target():
    settings, base = load_adaptive_study(UNIFORM)
    lengths = np.linspace(8.0, 500.0, 143)
    counts = count_vectors()[0]
    uniform = select_frontier(base, discovery(base, counts), rule=UNIFORM_TARGETS)
    frontier = select_frontier(base, discovery(base, counts))
    for replicate in settings.replicate_ids:
        a = make_sampler(
            settings, base, replicate, uniform["target_transition_shares"], lengths
        )
        b = make_sampler(
            settings, base, replicate, frontier["target_transition_shares"], lengths
        )
        np.testing.assert_array_equal(a.phase, b.phase)
        np.testing.assert_array_equal(a.credit, b.credit)
        assert a.phase.any()
        # With zero credit every reachable cell ranks by phase alone.
        picks = [(a.select(0.5)[0], b.select(0.5)[0]) for _ in range(8)]
        assert all(x == y for x, y in picks)


@pytest.fixture(scope="module")
def analysis(monkeypatch_module):
    monkeypatch_module.syspath_prepend(str(ROOT / "scripts"))
    return runpy.run_path(str(ROOT / "scripts/analyze_ppo_v7_uniform.py"))


@pytest.fixture(scope="module")
def monkeypatch_module():
    with pytest.MonkeyPatch.context() as patch:
        yield patch


def seed(replicate, accepted, kept, stop=None):
    return {
        "replicate_id": replicate,
        "stop_reason": stop,
        "completed_transitions": 25600 * len(accepted),
        "accepted": accepted,
        "kept_final": kept,
    }


FULL = [30] * 10


@pytest.mark.parametrize(
    ("seeds", "reading"),
    [
        (
            [
                seed(0, FULL, 18),
                seed(1, FULL, 26),
                seed(2, [30] * 9, 0, "no-accepted-conditions"),
            ],
            "D1",
        ),
        ([seed(0, FULL, 0), seed(1, FULL, 5), seed(2, FULL[:-1] + [0], 0)], "D2"),
        ([seed(r, [30] * 7, 20, "no-accepted-conditions") for r in range(3)], "D3"),
        ([seed(0, FULL, 18), seed(1, FULL, 5), seed(2, FULL, 20)], "D4"),
        ([seed(0, FULL, 10), seed(1, FULL, 20), seed(2, FULL, 20)], "D4"),
        (
            [
                seed(0, FULL, 20),
                seed(1, FULL[:5], 20, "all-conditions-accepted"),
                seed(2, FULL, 20),
            ],
            "D4",
        ),
    ],
)
def test_reading_rule(analysis, seeds, reading):
    per_seed, result = analysis["classify"](seeds)
    assert result == reading
    assert len(per_seed) == 3


def test_zero_accepted_checkpoint_is_a_collapse_even_without_a_stop(analysis):
    per_seed, _ = analysis["classify"]([seed(0, FULL[:-1] + [0], 0)])
    assert per_seed[0] == {"collapsed": True, "kept_at_256000": None}


def test_short_pole_mask_reads_half_lengths(analysis):
    ids = ["theta-m50_length-p0p3", "theta-p0_length-p0p5", "theta-p0_length-p0p02"]
    assert list(analysis["short_pole_mask"](ids)) == [True, False, True]
