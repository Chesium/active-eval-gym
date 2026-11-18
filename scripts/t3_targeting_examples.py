"""Reproduce the T3 one-step coverage gain and its reverse example."""

import numpy as np

from active_eval_gym.linear_updates import (
    ConditionGrid,
    LinearFamily,
    UpdateSpec,
    capacity_step,
    cost_gradients,
    curvature_bound,
    target_law,
)


def check_example(
    name, family, grid, spec, width, mixture, expected_band, old_mask, new_masks
):
    gain = np.zeros((family.b.shape[2], family.b.shape[1]))
    certificate = np.eye(family.b.shape[1])
    old, gradients = cost_gradients(family, grid, gain, spec.horizon)
    np.testing.assert_array_equal(old <= spec.threshold, old_mask)
    print(f"{name}, initial coverage {grid.weights @ old_mask:.6f}")

    for arm, expected in zip(("background", "boundary"), new_masks, strict=True):
        law = target_law(
            old, grid.weights, spec.threshold, arm, width=width, mixture=mixture
        )
        if arm == "boundary":
            assert not law.fallback
            np.testing.assert_array_equal(law.selected, expected_band)

        result = capacity_step(
            family, grid, gain, certificate, law.weights, spec, cap=spec.initial_step
        )
        assert result.status == "accepted" and len(result.trials) == 1
        trial = result.trials[0]
        assert trial.radius_ok and trial.margin_ok and trial.armijo_ok

        delta = result.gain - gain
        radius = np.linalg.norm(delta)
        # capacity_step places the first trial just inside the analytical radius.
        np.testing.assert_allclose(radius, spec.kappa * (1 - 1e-9), rtol=1e-12, atol=0)
        unit = delta / radius
        slope = np.einsum("zij,ij->z", gradients, unit)
        curvature = curvature_bound(family, grid, gain, unit, spec)
        center = old + radius * slope
        remainder = curvature * radius**2 / 2
        np.testing.assert_array_equal(center + remainder <= spec.threshold, expected)
        np.testing.assert_array_equal(center - remainder <= spec.threshold, expected)

        costs, _ = cost_gradients(family, grid, result.gain, spec.horizon)
        np.testing.assert_array_equal(costs <= spec.threshold, expected)
        print(
            f"  {arm:10s} radius={radius:.10f}  coverage={grid.weights @ expected:.6f}"
            f"  costs={np.array2string(costs, precision=8)}"
        )


def main():
    check_example(
        "Two-sided band on three plants",
        LinearFamily(
            np.array([0.6, 0.575, 0.3]).reshape(3, 1, 1),
            np.array([[1, 0], [1, 0], [0, 6]]).reshape(3, 1, 2),
            np.eye(1),
            np.eye(2) / 10,
        ),
        ConditionGrid(np.arange(3), np.ones((3, 1)), np.full(3, 1 / 3)),
        UpdateSpec(horizon=2, threshold=1.3425, kappa=0.02),
        width=0.02,
        mixture=0.5,
        expected_band=[True, True, False],
        old_mask=[False, True, True],
        new_masks=([False, True, True], [True, True, True]),
    )
    check_example(
        "Accepted-only band on two resets",
        LinearFamily(
            np.array([[[0.6, 0.45], [0.1, 0.3]]]),
            np.array([[[1], [0]]]),
            np.eye(2),
            np.eye(1) / 10,
        ),
        ConditionGrid(np.zeros(2, dtype=int), np.eye(2), np.full(2, 0.5)),
        UpdateSpec(horizon=2, threshold=1.327, kappa=0.05),
        width=0.036,
        mixture=2 / 7,
        expected_band=[False, True],
        old_mask=[False, True],
        new_masks=([True, True], [False, True]),
    )


if __name__ == "__main__":
    main()
