"""The fast selection simulator must agree with the environment it stands in for."""

from math import radians

import gymnasium as gym
import numpy as np

from active_eval_gym.config import load_ppo_boundary_study
from active_eval_gym.envs.perturbations import CartPoleRecoveryTask
from active_eval_gym.linear_law_baseline import (
    load_linear_law_spec,
    simulate_final_states,
)
from tests.helpers import ROOT

CONFIG = ROOT / "configs/experiments/cartpole_linear_law_baseline_v1.toml"


def test_batch_dynamics_match_gymnasium():
    spec = load_linear_law_spec(CONFIG)
    base = load_ppo_boundary_study(spec.base_config)
    parameters = base.parent_design.environment.parameters
    gain = np.array([2.5, 0.2, 48.0, 2.3])
    angle, length = radians(20), 0.3
    _, states = simulate_final_states(
        gain,
        np.array([angle]),
        np.array([length]),
        parameters,
        7,
        threshold=radians(90),
        steps=120,
    )
    start = np.random.default_rng(7).uniform(-0.05, 0.05, (1, 4))[0]
    start[2] = angle
    env = gym.make("CartPole-v1").unwrapped
    CartPoleRecoveryTask(angle, length, radians(90)).apply_plant(env)
    env.reset(seed=0)
    env.state = start.copy()
    for _ in range(120):
        env.step(1 if float(gain @ np.asarray(env.state)) >= 0 else 0)
    np.testing.assert_allclose(states[0], np.asarray(env.state), rtol=0, atol=1e-9)
    env.close()
