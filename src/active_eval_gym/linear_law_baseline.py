"""Evaluate fixed length-blind linear laws through the PPO evaluation path.

A law picks the cart force from `sign(gain @ state)` and never sees pole length.
The result is an existence proof about what that policy class can cover, not a
learned policy. Selection uses a fast batch simulator on discovery conditions
only; the sealed laws are then measured by the ordinary real-environment path.
"""

import tomllib
from dataclasses import dataclass, replace
from functools import partial
from math import radians
from multiprocessing import get_context
from pathlib import Path
from types import SimpleNamespace

import numpy as np

from active_eval_gym.config import load_policy_design, load_ppo_boundary_study
from active_eval_gym.metrics import RECOVERY_RMS_ANGLE_RADIANS
from active_eval_gym.policies.artifacts import (
    write_evaluation_seal,
    write_fixed_gain_artifact,
)
from active_eval_gym.policies.lqr import design_cartpole_lqr
from active_eval_gym.ppo_adaptive_curriculum import (
    collect_and_analyze,
    read,
    select_frontier,
    sha256,
)
from active_eval_gym.ppo_boundary import source_hashes, source_state, support_conditions
from active_eval_gym.ppo_boundary_evaluation import write_or_match_json
from active_eval_gym.serialization import to_jsonable, write_json_new

EPISODE_STEPS = 500
TAIL_STEPS = 100
CART_LIMIT = 2.4
LQR_POLICY_ID = "cartpole-linear-law-lqr-nominal"
SELECTED_POLICY_ID = "cartpole-linear-law-selected"


@dataclass(frozen=True)
class LinearLawSpec:
    study_id: str
    base_config: Path
    parent_discovery_summary: Path
    lqr_design: Path
    candidates: int
    search_seed: int
    simulator_seed: int
    selection_episodes_per_condition: int
    workers: int
    gain_log10_low: tuple[float, ...]
    gain_log10_high: tuple[float, ...]


def load_linear_law_spec(path: Path) -> LinearLawSpec:
    data = tomllib.loads(path.read_text())
    if data.pop("schema_version", None) != 1:
        raise ValueError("Unsupported linear-law schema.")
    for key in ("base_config", "parent_discovery_summary", "lqr_design"):
        data[key] = (path.resolve().parent / data[key]).resolve()
    for key in ("gain_log10_low", "gain_log10_high"):
        data[key] = tuple(data[key])
    spec = LinearLawSpec(**data)
    if len(spec.gain_log10_low) != 4 or len(spec.gain_log10_high) != 4:
        raise ValueError("A cart-pole law has exactly four gains.")
    return spec


def simulate_final_states(
    gain, angles, lengths, parameters, seed, *, threshold, steps=EPISODE_STEPS
):
    """Advance Gymnasium's explicit-Euler dynamics for one batch of episodes.

    Returns the recovery flags and the final states, which tests compare with the
    real environment. Recovery matches the study: survive every step and keep the
    RMS angle of the final hundred states within the band.
    """

    state = np.random.default_rng(seed).uniform(-0.05, 0.05, (len(angles), 4))
    state[:, 2] = angles
    x, x_dot, theta, theta_dot = state.T.copy()
    masspole = parameters["masspole"]
    total_mass = parameters["masscart"] + masspole
    tau = parameters["tau"]
    alive = np.ones(len(angles), dtype=bool)
    tail = np.zeros(len(angles))
    for step in range(steps):
        command = gain[0] * x + gain[1] * x_dot + gain[2] * theta + gain[3] * theta_dot
        force = np.where(
            command >= 0, parameters["force_mag"], -parameters["force_mag"]
        )
        cos, sin = np.cos(theta), np.sin(theta)
        moment = masspole * lengths
        temp = (force + moment * theta_dot**2 * sin) / total_mass
        theta_acc = (parameters["gravity"] * sin - cos * temp) / (
            lengths * (4.0 / 3.0 - masspole * cos**2 / total_mass)
        )
        x_acc = temp - moment * theta_acc * cos / total_mass
        x, x_dot = x + tau * x_dot, x_dot + tau * x_acc
        theta, theta_dot = theta + tau * theta_dot, theta_dot + tau * theta_acc
        alive &= (np.abs(x) <= CART_LIMIT) & (np.abs(theta) <= threshold)
        if step >= steps - TAIL_STEPS:
            tail += theta**2
    recovered = alive & (np.sqrt(tail / TAIL_STEPS) <= RECOVERY_RMS_ANGLE_RADIANS)
    return recovered, np.stack((x, x_dot, theta, theta_dot), axis=1)


def _candidate_gains(spec: LinearLawSpec) -> np.ndarray:
    rng = np.random.default_rng(spec.search_seed)
    return 10.0 ** rng.uniform(
        spec.gain_log10_low, spec.gain_log10_high, (spec.candidates, 4)
    )


def _score(gain, angles, lengths, parameters, spec, threshold, tau):
    episodes = spec.selection_episodes_per_condition
    recovered, _ = simulate_final_states(
        gain,
        np.repeat(angles, episodes),
        np.repeat(lengths, episodes),
        parameters,
        spec.simulator_seed,
        threshold=threshold,
    )
    return recovered.reshape(-1, episodes).mean(axis=1) >= tau


def select_law(spec, base, parent_accepted):
    """Pick the widest discovery coverage among laws keeping every parent cell."""

    grid = [
        (c.perturbation.parameters["initial_theta_deg"], c.perturbation.parameters)
        for c in support_conditions(base, "discovery")
    ]
    angles = np.array([radians(angle) for angle, _ in grid])
    lengths = np.array([parameters["length"] for _, parameters in grid])
    gains = _candidate_gains(spec)
    score = partial(
        _score,
        angles=angles,
        lengths=lengths,
        parameters=base.parent_design.environment.parameters,
        spec=spec,
        threshold=radians(base.theta_threshold_deg),
        tau=base.acceptance.primary_tau,
    )
    with get_context("spawn").Pool(spec.workers) as pool:
        accepted = np.array(pool.map(score, gains, chunksize=20))
    totals = accepted.sum(axis=1)
    retained = accepted[:, parent_accepted].sum(axis=1)
    eligible = retained == parent_accepted.sum()
    if not eligible.any():
        raise ValueError("No candidate keeps every parent discovery cell.")
    # argmax takes the lowest index, a fixed tie rule that ignores reference data.
    selected = int(np.argmax(np.where(eligible, totals, -1)))
    return {
        "selected_index": selected,
        "selected_gain": gains[selected],
        "selected_discovery_accepted": int(totals[selected]),
        "candidates": len(gains),
        "candidates_keeping_parent": int(eligible.sum()),
        "best_accepted_any_candidate": int(totals.max()),
    }


def seal_law(base, study, policy_id, gain, summary):
    """Store `sign(gain @ state)` as a sealed checkpoint with its provenance."""

    design = replace(
        base.parent_design,
        design_id=f"{policy_id}-design",
        policy_id=policy_id,
        policy_type="fixed_linear_law",
        algorithm="fixed-gain",
        algorithm_library="numpy",
        training_seed=None,
        training_steps=None,
        device=None,
        hyperparameters={"gain": np.asarray(gain).tolist()},
    )
    directory = study / "policies" / policy_id
    # The loader's quantized policy applies force -K @ state, so K = -gain.
    write_fixed_gain_artifact(
        design, directory, -np.asarray(gain).reshape(1, 4), summary
    )
    write_evaluation_seal(directory, {"study_id": study.name, **summary})
    return directory


def run_linear_law_baseline(config: Path, study: Path) -> dict:
    spec = load_linear_law_spec(config)
    base = load_ppo_boundary_study(spec.base_config)
    if (study / "summary.json").exists():
        return read(study / "summary.json")
    parent_accepted = np.array(
        select_frontier(base, read(spec.parent_discovery_summary))["accepted_mask"]
    )
    selection = select_law(spec, base, parent_accepted)
    lqr_model, _ = design_cartpole_lqr(load_policy_design(spec.lqr_design))
    laws = {
        LQR_POLICY_ID: -np.asarray(lqr_model.k)[0],
        SELECTED_POLICY_ID: selection["selected_gain"],
    }
    write_or_match_json(
        study / "protocol.json",
        {
            "spec": {k: str(v) for k, v in vars(spec).items()},
            "config_sha256": sha256(config),
            "source": source_state(),
            "source_sha256": source_hashes(),
            "selection": selection,
            "laws": laws,
        },
    )
    evaluation = SimpleNamespace(study_id=spec.study_id, replicate_ids=(0,), rounds=1)
    results = {}
    for policy_id, gain in laws.items():
        directory = study / "policies" / policy_id
        if not directory.exists():
            seal_law(base, study, policy_id, gain, {"law": "sign(gain @ state)"})
        summary, _ = collect_and_analyze(
            evaluation,
            base,
            study,
            directory,
            support="reference",
            round_index=0,
            workers=spec.workers,
        )
        results[policy_id] = accepted_ids(summary["cells"])
    result = to_jsonable(
        {
            "study_id": spec.study_id,
            "label": "fixed-law existence baseline; not a learned policy",
            "selection": selection,
            "laws": {
                policy_id: {
                    "gain": laws[policy_id],
                    "accepted": len(ids),
                    "accepted_condition_ids": sorted(ids),
                }
                for policy_id, ids in results.items()
            },
        }
    )
    write_json_new(study / "summary.json", result)
    return result


def accepted_ids(cells, tau: float = 0.9) -> set[str]:
    return {c["condition_id"] for c in cells if c["recovery_rate"] >= tau}
