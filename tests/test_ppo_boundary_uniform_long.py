"""Uniform-arm control continued to 256,000 transitions, and its prefix checks."""

import json
import runpy
from dataclasses import replace

import pytest

from active_eval_gym.config import load_ppo_boundary_study
from active_eval_gym.ppo_boundary import job_accounting, tier_children
from active_eval_gym.serialization import to_jsonable
from tests.helpers import ROOT

LONG = ROOT / "configs/experiments/cartpole_ppo_boundary_v4_long.toml"
UNIFORM_LONG = ROOT / "configs/experiments/cartpole_ppo_boundary_v4_uniform_long.toml"
SNAPSHOTS = (25600, 51200, 76800, 102400, 128000, 153600, 179200, 204800, 230400)


@pytest.fixture(scope="module")
def analysis():
    with pytest.MonkeyPatch.context() as patch:
        patch.syspath_prepend(str(ROOT / "scripts"))
        return runpy.run_path(str(ROOT / "scripts/analyze_ppo_boundary_long_run.py"))


def test_uniform_long_changes_only_identity_arm_and_budget():
    old = load_ppo_boundary_study(LONG)
    new = load_ppo_boundary_study(UNIFORM_LONG)
    assert new.study_id == "cartpole-ppo-boundary-v4-uniform-long"
    assert replace(new, study_id=old.study_id, tiers=old.tiers) == old
    assert new.tier("smoke") == replace(old.tier("smoke"), arms=("background",))
    assert new.tier("pilot") == replace(
        old.tier("pilot"),
        arms=("background",),
        additional_transitions=256_000,
        snapshot_transitions=SNAPSHOTS,
    )
    assert new.tier("confirmatory") == old.tier("confirmatory")


def test_uniform_long_plans_only_background_jobs():
    spec = load_ppo_boundary_study(UNIFORM_LONG)
    jobs = tier_children(spec, "pilot")
    assert [j["replicate_id"] for j in jobs] == [0, 1, 2]
    assert {j["arm"] for j in jobs} == {"background"}
    accounting = job_accounting(spec)["tiers"]["pilot"]
    assert accounting["training_transitions"] == 768_000
    assert accounting["primary_evaluation"]["jobs"] == 4 * 273
    assert accounting["snapshot_evaluation"]["jobs"] == 27 * 273


def test_cli_defaults_keep_the_v4_long_prefix_check(analysis):
    args = analysis["build_parser"]().parse_args(["--study", "s", "--baseline", "b"])
    assert args.arm == "acceptance_boundary"
    assert args.expected_transitions == 1_024_000
    args = analysis["build_parser"]().parse_args(
        [
            "--study",
            "s",
            "--baseline",
            "b",
            "--arm",
            "background",
            "--expected-transitions",
            "256000",
        ]
    )
    assert (args.arm, args.expected_transitions) == ("background", 256_000)


def test_single_arm_tier_requires_the_declared_arm_and_budget(analysis):
    check = analysis["single_arm_pilot_tier"]
    long = to_jsonable(load_ppo_boundary_study(LONG))
    uniform = to_jsonable(load_ppo_boundary_study(UNIFORM_LONG))
    assert check(long, "acceptance_boundary", 1_024_000)["arms"] == [
        "acceptance_boundary"
    ]
    assert check(uniform, "background", 256_000)["additional_transitions"] == 256_000
    for config, arm, budget in (
        (uniform, "acceptance_boundary", 1_024_000),
        (uniform, "background", 1_024_000),
        (uniform, "acceptance_boundary", 256_000),
        (long, "background", 1_024_000),
    ):
        with pytest.raises(ValueError, match="predeclared single-arm"):
            check(config, arm, budget)


def test_prefix_check_refuses_another_arm_before_reading_data(analysis, tmp_path):
    (tmp_path / "protocol").mkdir()
    (tmp_path / "protocol/resolved-config.json").write_text(
        json.dumps(to_jsonable(load_ppo_boundary_study(UNIFORM_LONG)))
    )
    with pytest.raises(ValueError, match="acceptance_boundary study of 1,024,000"):
        analysis["check_prefix"](tmp_path, tmp_path)
    with pytest.raises(ValueError, match="background study of 1,024,000"):
        analysis["check_prefix"](tmp_path, tmp_path, "background")


def _study(tmp_path, arm):
    """Write a three-replicate study with two snapshots and a final checkpoint."""

    (tmp_path / "protocol").mkdir()
    (tmp_path / "protocol/resolved-config.json").write_text(
        json.dumps(
            {
                "study_id": "study",
                "parent_policy_id": "parent",
                "tiers": [
                    {
                        "name": "pilot",
                        "arms": [arm],
                        "replicate_ids": [0, 1, 2],
                        "additional_transitions": 256_000,
                        "snapshot_transitions": [51_200, 102_400],
                    }
                ],
            }
        )
    )
    points = [(0, 0.5), (10, 0.2), (20, 1.0)]

    def cells(checkpoint, rates):
        return [
            {
                "checkpoint_id": checkpoint,
                "condition_id": f"c{index}",
                "parameters": {"initial_theta_deg": angle, "length": length},
                "recovery_rate": rate,
                "survival_rate": rate,
            }
            for index, ((angle, length), rate) in enumerate(
                zip(points, rates, strict=True)
            )
        ]

    pilot, snapshots = cells("parent", [1, 1, 0]), []
    for replicate in (0, 1, 2):
        child = f"study-pilot-r{replicate:03d}-{arm}"
        pilot += cells(child, [1, 0, 0])
        snapshots += cells(f"{child}-t051200", [1, 1, 1])
        snapshots += cells(f"{child}-t102400", [1, 0, 1])
    for campaign, records in (("pilot", pilot), ("pilot-snapshots", snapshots)):
        directory = tmp_path / "metrics_v1" / campaign
        directory.mkdir(parents=True)
        (directory / "summary.json").write_text(json.dumps({"cells": records}))
    (tmp_path / "sampling-diagnosis").mkdir()
    shares = {"lower": 0.1, "upper": 0.1, "side": 0.1}
    (tmp_path / "sampling-diagnosis/summary.json").write_text(
        json.dumps(
            {
                "arms": {
                    arm: {
                        "groups": {"lower": {"target_transition_share": 0.035}},
                        "intervals": [
                            {"start": a, "stop": b, "transition_shares": shares}
                            for a, b in ((0, 51_200), (51_200, 102_400))
                        ],
                    }
                }
            }
        )
    )
    return tmp_path


def test_summary_and_figure_follow_the_requested_arm(analysis, tmp_path):
    study = _study(tmp_path, "background")
    result = analysis["summarize"](study, "background")
    rows = [
        (r["replicate_id"], r["transitions"], r["accepted"], r["retained_parent"])
        for r in result["rows"]
    ]
    assert rows == [
        (replicate, budget, accepted, retained)
        for replicate in (0, 1, 2)
        for budget, accepted, retained in (
            (51_200, 3, 2),
            (102_400, 2, 1),
            (256_000, 1, 1),
        )
    ]
    analysis["learning_figure"](result, study, "background")
    assert (study / "figures/pilot/long-run-learning-curves.pdf").is_file()
    with pytest.raises(ValueError, match="reference cells differ"):
        analysis["summarize"](study)
