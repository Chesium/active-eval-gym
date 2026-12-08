"""Figures and numbers for the ESE 6180 final presentation.

    uv run --frozen --no-sync python \
        ese6180/Evaluation_Guided_Domain_Randomization/final_presentation/make_figures.py

Writes ``figs/*.pdf`` and ``numbers.tex`` (LaTeX macros for every computed
number on the slides). Nothing is trained or rolled out. The sources are:

* closed forms of the one-step contraction model
  (``Report_Sections/08_one_step_contraction.tex``), for the two-plant example
  of slides 2-3;
* one seeded numerical check of that model on random plant families;
* one seeded check of the same gradient formula for other start laws (a
  Gaussian start in more dimensions, a uniform start), for the backup frame;
* two retained PPO records, both development pilots with three seeds:
  ``midterm_assets/ppo_loop_data.json`` (the adaptive frontier curriculum and
  the parent policy) and ``data/ppo_v4_pilot.json`` (the uniform arm and the
  other arms of the fixed-frontier study). Every arm and seed is reported.

Numbers quoted from the linear archive are not computed here; they live in
``quoted.tex`` with their source.
"""

from __future__ import annotations

import json
import os
import re
import tempfile
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

os.environ.setdefault(
    "MPLCONFIGDIR", str(Path(tempfile.gettempdir()) / "active-eval-gym-matplotlib")
)

import matplotlib  # noqa: E402

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.colors import LinearSegmentedColormap, ListedColormap  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402
from matplotlib.patches import (  # noqa: E402
    Arc,
    Circle,
    FancyBboxPatch,
    PathPatch,
    Rectangle,
)
from matplotlib.path import Path as MplPath  # noqa: E402
from scipy import stats  # noqa: E402

HERE = Path(__file__).resolve().parent
FIGS = HERE / "figs"
PPO_LOOP = HERE.parent / "midterm_assets" / "ppo_loop_data.json"
PPO_PILOT = HERE / "data" / "ppo_v4_pilot.json"
PPO_PARENT = "cartpole_ppo_nominal_v1"
PPO_MATCHED = 102_400  # the only budget at which a uniform arm was run
PPO_SEEDS = (0, 1, 2)

# One colour per idea, on every slide and figure (main.tex uses the same hex
# values): the two sampling laws, coverage (and the acceptance rates it averages),
# and cost. The frontier weight shares the targeted colour, because targeted
# sampling is sampling by that weight.
UNIFORM, TARGETED = "#2A78D6", "#EB6834"
COVERAGE, COST = "#C2188B", "#1F9D1F"
TARGETED_TEXT = "#C8501E"  # the targeted colour, darkened so that text stays legible
COST_RAMP = ["#D9F2D9", "#A8E0A8", "#66C766", "#1F9D1F", "#0F6B0F", "#063F06"]
SEED_STEPS = ["#F3BFDF", "#DC63AE", "#C2188B"]  # accepted in 1, 2, 3 seeds
ACCEPTED_FILL = "#F3BFDF"
INK, INK2, MUTED = "#0B0B0B", "#52514E", "#898781"
GRID, AXIS, CELL = "#E1E0D9", "#C3C2B7", "#EFEEE9"
COST_MAP = LinearSegmentedColormap.from_list("cost", COST_RAMP)

# Figure labels that the final report changes; final_report/make_report_figures.py
# overrides them and writes its own copies. The defaults keep the slides unchanged.
LENGTH_LABEL = "pole length (m)"
LENGTH_ARROW = "pole length →"
PAIR_RATE_LABEL = "acceptance rate of a pair"
EXAMPLE_STEP_LABEL = "step on slide 3"
ANGLES_LABEL = "uniform step: angle from the coverage gradient"

CM = 1 / 2.54
PT = 1 / 72

# --- Two-plant example of slides 2-3. Both closed loops contract in every
#     direction, at the current gain and after either step, and the uniform
#     step still lowers coverage (feedback of 29 November,
#     discussions/2026-11-29-david-slides-feedback.md). Units: sigma = 1. The
#     current gain is K = 0, so a plant's closed loop is its matrix A. One step
#     multiplies a start by ``easy`` along the direction at ``angle_deg`` and by
#     ``hard`` across it; plant B also flips the sign, which puts the two plants
#     on opposite sides of the gain.
EXAMPLE_RHO = 0.6  # radius of the target ball; the threshold is h = rho^2
EXAMPLE_PLANTS = (
    {"name": "A", "easy": 0.2, "hard": 0.55, "angle_deg": 25.0, "sign": 1.0},
    {"name": "B", "easy": 0.5, "hard": 0.8, "angle_deg": 60.0, "sign": -1.0},
)
EXAMPLE_STEP = 0.15  # Frobenius length of the one step that is compared
EXAMPLE_STEP_MAX = 0.2  # longest step drawn; both loops still contract there
EXAMPLE_DIRECTIONS = 1440  # start directions per plant, equally spaced
OMEGA_MAX = 4 * np.exp(-2)  # the largest weight, at acceptance rate 1 - exp(-2)
BOUND_STEPS = (1e-4, 2.0)  # step lengths of the backup figure on the guaranteed step

# --- Numerical check on random families. Protocol of the longer-horizon note
#     (discussions/2026-11-27-one-step-model-longer-horizon.md, section 4) at
#     H = 1. Fixed before any result was read; every family is reported.
CHECK_SEED = 0
CHECK_FAMILIES = 300
CHECK_PLANTS = 5
CHECK_DIRECTIONS = 64
CHECK_MULTIPLIERS = (0.5, 1.0, 2.0)  # c = ln 2 * median squared gain * multiplier
CHECK_RADIUS_RANGE = (0.4, 0.95)  # spectral radius of each closed loop
CHECK_MAX_STEP = 5.0

KAPPA = (3 + np.sqrt(3)) ** 3 * (1 + np.sqrt(3)) * np.exp(-(3 + np.sqrt(3)))

# --- Other start laws (backup frame). The gradient formula with the general
#     pair weight is compared with finite differences on random families, for
#     each law below. Fixed before any result was read; every family is reported.
LAW_SEED = 0
LAW_FAMILIES = 50  # per start law
LAW_PLANTS = 3
LAW_DIRECTIONS = 96
LAW_DIMENSIONS = (2, 4, 6)  # Gaussian starts; 2 is the case of the slides
LAW_GAIN_SCALE = 0.1  # entries of the current gain are N(0, scale^2)
LAW_SHADES = ("#EB6834", "#B8481A", "#7A2E0E")  # the weight's orange, darker with n


# ----------------------------------------------------------------------------
# One-step contraction model
# ----------------------------------------------------------------------------
# Notation. The report works with the squared one-step gain g^2 of a
# plant-direction pair and c = rho^2 / (2 sigma^2). The slides call the pair a
# "group" z and use its mean cost over the start radius, J_bar_z = 2 sigma^2 g^2,
# with the threshold h = rho^2. Then h / J_bar_z = c / g^2, so the acceptance rate
# 1 - exp(-c / g^2) is 1 - exp(-h / J_bar_z), and (1/c) grad g^2 = (1/h) grad
# J_bar_z: every direction and every number below is the same in both notations.
@dataclass(frozen=True)
class Family:
    """Plants ``A`` (m, n, n) with weights ``mu``, unit directions and ``c``."""

    A: np.ndarray
    mu: np.ndarray
    dirs: np.ndarray
    c: float


def directions(count: int) -> np.ndarray:
    angles = 2 * np.pi * np.arange(count) / count
    return np.stack([np.cos(angles), np.sin(angles)], axis=1)


def squared_gains(family: Family, K: np.ndarray) -> np.ndarray:
    """``||(A_theta - K) x||^2`` for every plant and direction, shape (m, N)."""
    y = np.einsum("mij,dj->mdi", family.A - K, family.dirs)
    return (y**2).sum(axis=-1)


def acceptance_rate(family: Family, K: np.ndarray) -> np.ndarray:
    """Acceptance rate of every plant-direction pair (the report's "success
    probability", Lemma onestep_closed): the
    probability over the Rayleigh start radius that one step lands in the ball."""
    q = squared_gains(family, K)
    with np.errstate(divide="ignore"):
        return np.where(q > 0, -np.expm1(-family.c / np.maximum(q, 1e-300)), 1.0)


def weights(family: Family, K: np.ndarray) -> np.ndarray:
    """omega(p) = u^2 exp(-u) with u = c / gain^2 = -ln(1 - p)."""
    q = squared_gains(family, K)
    u = family.c / np.maximum(q, 1e-300)
    return np.where(q > 0, u * u * np.exp(-u), 0.0)


def coverage(family: Family, K: np.ndarray) -> float:
    return float(family.mu @ acceptance_rate(family, K).mean(axis=1))


def weighted_outer(family: Family, K: np.ndarray, w: np.ndarray) -> np.ndarray:
    """sum_theta mu_theta E_x[ w * G x x^T ]."""
    y = np.einsum("mij,dj->mdi", family.A - K, family.dirs)
    return np.einsum("m,md,mdi,dj->ij", family.mu, w, y, family.dirs) / len(family.dirs)


def coverage_gradient(family: Family, K: np.ndarray) -> np.ndarray:
    """Theorem onestep_gradient."""
    return 2 / family.c * weighted_outer(family, K, weights(family, K))


def uniform_direction(family: Family, K: np.ndarray) -> np.ndarray:
    """D_q = -grad F_q for the reference law mu x nu."""
    return 2 * weighted_outer(family, K, np.ones((len(family.mu), len(family.dirs))))


def unit(V: np.ndarray) -> np.ndarray:
    return V / np.linalg.norm(V)


def curvature_bound(family: Family, K: np.ndarray, s: float) -> float:
    """L(s) of Theorem onestep_radius."""
    g_max = max(np.linalg.norm(G, 2) for G in family.A - K)
    return 4 * KAPPA / family.c**2 * (g_max + s) ** 2 + 8 * np.exp(-2) / family.c


def guaranteed_radius(family: Family, K: np.ndarray, delta: float) -> float:
    """The unique positive root of s L(s) = delta."""
    lo, hi = 0.0, 1.0
    while hi * curvature_bound(family, K, hi) < delta:
        hi *= 2
    for _ in range(200):
        mid = (lo + hi) / 2
        if mid * curvature_bound(family, K, mid) < delta:
            lo = mid
        else:
            hi = mid
    return lo


def win_range(family, K, v_targeted, v_uniform, max_step, points=2001):
    """First step length at which the targeted arm stops beating the uniform
    arm, or ``None`` if it leads on the whole grid up to ``max_step``."""

    def lead(s: float) -> float:
        return coverage(family, K + s * v_targeted) - coverage(
            family, K + s * v_uniform
        )

    grid = np.linspace(0, max_step, points)[1:]
    previous = 0.0
    for s in grid:
        if lead(s) <= 0:
            lo, hi = previous, s
            for _ in range(80):
                mid = (lo + hi) / 2
                lo, hi = (mid, hi) if lead(mid) > 0 else (lo, mid)
            return hi
        previous = s
    return None


# ----------------------------------------------------------------------------
# The two-plant example
# ----------------------------------------------------------------------------
def example_family() -> Family:
    def matrix(plant: dict) -> np.ndarray:
        a = np.deg2rad(plant["angle_deg"])
        R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
        return plant["sign"] * R @ np.diag([plant["easy"], plant["hard"]]) @ R.T

    return Family(
        A=np.stack([matrix(plant) for plant in EXAMPLE_PLANTS]),
        mu=np.full(len(EXAMPLE_PLANTS), 1 / len(EXAMPLE_PLANTS)),
        dirs=directions(EXAMPLE_DIRECTIONS),
        c=EXAMPLE_RHO**2 / 2,
    )


def largest_gain(family: Family, K: np.ndarray) -> float:
    """The largest one-step gain of any plant in any direction."""
    return max(float(np.linalg.norm(A - K, 2)) for A in family.A)


def example_numbers() -> dict:
    family, K = example_family(), np.zeros((2, 2))
    p, w = acceptance_rate(family, K), weights(family, K)
    gradient = coverage_gradient(family, K)
    v_targeted, v_uniform = unit(gradient), unit(uniform_direction(family, K))
    cosine = float(np.sum(v_targeted * v_uniform))

    def after(gain: np.ndarray) -> dict:
        return {
            "coverage": coverage(family, gain),
            "plants": acceptance_rate(family, gain).mean(axis=1),
            "largest_gain": largest_gain(family, gain),
        }

    # Each plant's contribution to the two steps, as its component along the
    # coverage gradient: positive raises coverage at first order. The gain is
    # a matrix, so this is one component of the contribution, not all of it.
    y = np.einsum("mij,dj->mdi", family.A - K, family.dirs)
    outer = np.einsum("mdi,dj->mdij", y, family.dirs)
    mass = family.mu[:, None, None]
    per_plant_uniform = 2 * mass * outer.mean(axis=1)
    per_plant_weighted = (
        2 / family.c * mass * (w[:, :, None, None] * outer).mean(axis=1)
    )
    assert np.allclose(per_plant_weighted.sum(axis=0), gradient)
    assert np.allclose(per_plant_uniform.sum(axis=0), uniform_direction(family, K))

    steps = np.linspace(0, EXAMPLE_STEP_MAX, 81)
    arms = (("uniform", v_uniform), ("targeted", v_targeted))
    # The explicit-radius theorem on this example: the first-order lead of the
    # targeted step, the true lead and its guaranteed lower bound.
    delta = float(np.sum(gradient * (v_targeted - v_uniform)))
    g_max = largest_gain(family, K)
    lead_steps = np.geomspace(*BOUND_STEPS, 600)
    radius = guaranteed_radius(family, K, delta)
    zoom_steps = np.linspace(0, ZOOM_STEPS * radius, 161)
    return {
        "delta": delta,
        # First-order rate of coverage along each unit step.
        "rates": {
            "uniform": float(np.sum(gradient * v_uniform)),
            "targeted": float(np.sum(gradient * v_targeted)),
        },
        "radius_closed": min(g_max, delta / curvature_bound(family, K, g_max)),
        "lead_steps": lead_steps,
        "lead": np.array(
            [
                coverage(family, K + s * v_targeted)
                - coverage(family, K + s * v_uniform)
                for s in lead_steps
            ]
        ),
        "lead_bound": np.array(
            [s * delta - s * s * curvature_bound(family, K, s) for s in lead_steps]
        ),
        "family": family,
        "p": p,
        "w": w,
        "now": after(K),
        "uniform": after(K + EXAMPLE_STEP * v_uniform),
        "targeted": after(K + EXAMPLE_STEP * v_targeted),
        "angle_deg": float(np.degrees(np.arccos(cosine))),
        "pulls_uniform": np.einsum("mij,ij->m", per_plant_uniform, v_targeted),
        "pulls_weighted": np.einsum("mij,ij->m", per_plant_weighted, v_targeted),
        "targeted_share": w.mean(axis=1) / w.mean(axis=1).sum(),
        "steps": steps,
        "curve": {
            name: np.array([coverage(family, K + s * v) for s in steps])
            for name, v in arms
        },
        "largest_gain_on_curve": max(
            largest_gain(family, K + s * v) for s in steps for _, v in arms
        ),
        "radius": radius,
        # The same lead and bound at small steps, for the third panel of slide 3.
        "zoom_steps": zoom_steps,
        "zoom": np.array(
            [
                coverage(family, K + s * v_targeted)
                - coverage(family, K + s * v_uniform)
                for s in zoom_steps
            ]
        ),
        "zoom_bound": np.array(
            [s * delta - s * s * curvature_bound(family, K, s) for s in zoom_steps]
        ),
        "range": win_range(family, K, v_targeted, v_uniform, CHECK_MAX_STEP),
    }


# ----------------------------------------------------------------------------
# Numerical check on random families
# ----------------------------------------------------------------------------
def random_family(rng: np.random.Generator, multiplier: float) -> Family:
    A = rng.standard_normal((CHECK_PLANTS, 2, 2))
    for i in range(CHECK_PLANTS):
        target = rng.uniform(*CHECK_RADIUS_RANGE)
        A[i] *= target / np.abs(np.linalg.eigvals(A[i])).max()
    dirs = directions(CHECK_DIRECTIONS)
    mu = np.full(CHECK_PLANTS, 1 / CHECK_PLANTS)
    probe = Family(A, mu, dirs, 1.0)
    c = float(
        np.log(2) * np.median(squared_gains(probe, np.zeros((2, 2)))) * multiplier
    )
    return Family(A, mu, dirs, c)


def check_family(family: Family) -> dict:
    K = np.zeros((2, 2))
    gradient = coverage_gradient(family, K)
    eps, finite = 1e-6, np.zeros((2, 2))
    for i in range(2):
        for j in range(2):
            E = np.zeros((2, 2))
            E[i, j] = eps
            finite[i, j] = (coverage(family, K + E) - coverage(family, K - E)) / (
                2 * eps
            )
    v_targeted, v_uniform = unit(gradient), unit(uniform_direction(family, K))
    cosine = float(np.clip(np.sum(v_targeted * v_uniform), -1, 1))
    delta = float(np.sum(gradient * (v_targeted - v_uniform)))
    base, violations = coverage(family, K), 0
    for s in np.geomspace(1e-4, CHECK_MAX_STEP, 80):
        bound = curvature_bound(family, K, s)
        after = {
            name: coverage(family, K + s * v)
            for name, v in (("targeted", v_targeted), ("uniform", v_uniform))
        }
        for name, v in (("targeted", v_targeted), ("uniform", v_uniform)):
            remainder = after[name] - base - s * float(np.sum(gradient * v))
            violations += abs(remainder) > 0.5 * s * s * bound + 1e-12
        lead = after["targeted"] - after["uniform"]
        violations += lead < s * delta - s * s * bound - 1e-12
    crossing = win_range(family, K, v_targeted, v_uniform, CHECK_MAX_STEP)
    return {
        "gradient_error": float(
            np.linalg.norm(gradient - finite) / np.linalg.norm(finite)
        ),
        "angle": float(np.degrees(np.arccos(cosine))),
        "delta": delta,
        "violations": int(violations),
        "radius": guaranteed_radius(family, K, delta) if delta > 0 else 0.0,
        "range": crossing,
    }


def run_check() -> dict:
    rng = np.random.default_rng(CHECK_SEED)
    rows = [
        check_family(random_family(rng, CHECK_MULTIPLIERS[i % len(CHECK_MULTIPLIERS)]))
        for i in range(CHECK_FAMILIES)
    ]
    ended = [r for r in rows if r["range"] is not None]
    ratios = np.array([r["radius"] / r["range"] for r in ended])
    angles = np.array([r["angle"] for r in rows])
    return {
        "angles": angles,
        "ratios": ratios,
        "gradient_error": max(r["gradient_error"] for r in rows),
        "violations": sum(r["violations"] for r in rows),
        "ended": len(ended),
        "ratio_median": float(np.median(ratios)),
        "range_median": float(np.median([r["range"] for r in ended])),
        "angle_quartiles": np.percentile(angles, [25, 50, 75]),
        "over_ninety": int((angles > 90).sum()),
    }


# ----------------------------------------------------------------------------
# Other start laws
# ----------------------------------------------------------------------------
# On the ray of a pair z the start radius has density f0(r / s_z) / s_z, with
# the same f0 on every ray and a scale s_z that may differ between rays. The
# pair is accepted up to the radius sqrt(h / J_hat_z), which is t_z = that / s_z
# in units of the scale, so p_z = F0(t_z). With the pair's mean cost
# J_bar_z = m0 s_z^2 J_hat_z (m0 is the second moment of f0), the chain rule gives
#
#     grad p_z = W(p_z) (-grad J_bar_z) / h,   W = t^3 f0(t) / (2 m0),  t = F0^{-1}(p).
#
# For the Rayleigh law W is omega(p) = (1 - p) ln^2(1 - p). W depends on the
# acceptance rate alone because the rays share f0 up to scale. The algebra is in
# discussions/2026-11-30-why-reweight-pairs.md; run_law_check tests it.
@dataclass(frozen=True)
class RadiusLaw:
    """Law of the start radius on a ray, at unit scale."""

    name: str
    pdf: Callable[[np.ndarray], np.ndarray]
    cdf: Callable[[np.ndarray], np.ndarray]
    ppf: Callable[[np.ndarray], np.ndarray]
    second_moment: float


@dataclass(frozen=True)
class RayModel:
    """Plants ``A`` (m, n, n) with weights ``mu``; unit directions ``dirs``
    (N, n) with weights ``nu`` and radius scales ``scale``; threshold ``h``."""

    A: np.ndarray
    mu: np.ndarray
    dirs: np.ndarray
    nu: np.ndarray
    scale: np.ndarray
    law: RadiusLaw
    h: float


def gaussian_radius(n: int) -> RadiusLaw:
    """Radius of N(0, I) in n dimensions: the chi law (Rayleigh for n = 2)."""
    chi = stats.chi(n)
    return RadiusLaw(f"gaussian{n}", chi.pdf, chi.cdf, chi.ppf, float(n))


def uniform_radius() -> RadiusLaw:
    """Radius on a ray of a uniform start in the plane; the ray ends at 1."""
    return RadiusLaw(
        "uniform",
        lambda t: np.where(t <= 1, 2 * t, 0.0),
        lambda t: np.minimum(t, 1.0) ** 2,
        np.sqrt,
        0.5,
    )


def pair_weight(law: RadiusLaw, t: np.ndarray) -> np.ndarray:
    """W above: the weight on -grad J_bar / h of a pair whose threshold radius
    is ``t`` scales."""
    return t**3 * law.pdf(t) / (2 * law.second_moment)


def ray_unit_costs(model: RayModel, K: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    y = np.einsum("mij,dj->mdi", model.A - K, model.dirs)
    return y, (y**2).sum(axis=-1)


def ray_coverage(model: RayModel, K: np.ndarray) -> float:
    _, unit_cost = ray_unit_costs(model, K)
    t = np.sqrt(model.h / unit_cost) / model.scale
    return float(model.mu @ (model.law.cdf(t) @ model.nu))


def ray_gradient(model: RayModel, K: np.ndarray) -> np.ndarray:
    """E_z[ W(p_z) (-grad J_bar_z) ] / h, with -grad J_hat_z = 2 G x x^T."""
    y, unit_cost = ray_unit_costs(model, K)
    t = np.sqrt(model.h / unit_cost) / model.scale
    mean_cost_factor = 2 * model.law.second_moment * model.scale**2
    w = pair_weight(model.law, t) * mean_cost_factor / model.h
    return np.einsum("m,d,md,mdi,dj->ij", model.mu, model.nu, w, y, model.dirs)


def random_ray_model(rng: np.random.Generator, kind: str, multiplier: float):
    """A random family with the start law ``kind``, and a random current gain.

    ``gaussian<n>``: N(0, I) in n dimensions, with random directions of equal
    weight. ``disk``: uniform on the unit disk. ``box``: uniform on the square
    [-1, 1]^2, whose ray at angle phi ends at R = 1 / max(|cos|, |sin|) and
    carries the share R^2 of the directions.
    """
    if kind.startswith("gaussian"):
        n = int(kind.removeprefix("gaussian"))
        law = gaussian_radius(n)
        dirs = rng.standard_normal((LAW_DIRECTIONS, n))
        dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
        scale = np.ones(LAW_DIRECTIONS)
    else:
        n, law = 2, uniform_radius()
        angles = 2 * np.pi * (np.arange(LAW_DIRECTIONS) + 0.5) / LAW_DIRECTIONS
        dirs = np.stack([np.cos(angles), np.sin(angles)], axis=1)
        scale = (
            1 / np.abs(dirs).max(axis=1) if kind == "box" else np.ones(LAW_DIRECTIONS)
        )
    nu = scale**2 / (scale**2).sum()  # equal weights unless the rays differ (box)
    A = rng.standard_normal((LAW_PLANTS, n, n))
    for i in range(LAW_PLANTS):
        target = rng.uniform(*CHECK_RADIUS_RANGE)
        A[i] *= target / np.abs(np.linalg.eigvals(A[i])).max()
    K = LAW_GAIN_SCALE * rng.standard_normal((n, n))
    mu = np.full(LAW_PLANTS, 1 / LAW_PLANTS)
    probe = RayModel(A, mu, dirs, nu, scale, law, 1.0)
    _, unit_cost = ray_unit_costs(probe, K)
    # The pair with the median unit cost is accepted half of the time at multiplier 1.
    h = float(np.median(unit_cost * scale**2) * law.ppf(0.5) ** 2 * multiplier)
    return RayModel(A, mu, dirs, nu, scale, law, h), K


def law_gradient_error(model: RayModel, K: np.ndarray) -> float:
    eps, finite = 1e-6, np.zeros_like(K)
    for index in np.ndindex(*K.shape):
        E = np.zeros_like(K)
        E[index] = eps
        finite[index] = (ray_coverage(model, K + E) - ray_coverage(model, K - E)) / (
            2 * eps
        )
    return float(
        np.linalg.norm(ray_gradient(model, K) - finite) / np.linalg.norm(finite)
    )


def weight_curve(law: RadiusLaw, points: int = 4001) -> tuple[np.ndarray, np.ndarray]:
    """Acceptance rates strictly inside (0, 1) and the weight W there."""
    p = np.linspace(0, 1, points + 2)[1:-1]
    return p, pair_weight(law, law.ppf(p))


def run_law_check() -> dict:
    rng = np.random.default_rng(LAW_SEED)
    kinds = [f"gaussian{n}" for n in LAW_DIMENSIONS] + ["disk", "box"]
    errors, full, partial = {}, 0, 0
    for kind in kinds:
        rows = []
        for i in range(LAW_FAMILIES):
            multiplier = CHECK_MULTIPLIERS[i % len(CHECK_MULTIPLIERS)]
            model, K = random_ray_model(rng, kind, multiplier)
            rows.append(law_gradient_error(model, K))
            if not kind.startswith("gaussian"):
                _, unit_cost = ray_unit_costs(model, K)
                accepted_fully = np.sqrt(model.h / unit_cost) / model.scale >= 1
                full += int(accepted_fully.sum())
                partial += int((~accepted_fully).sum())
        errors[kind] = max(rows)
    # The uniform laws are tested on both sides of the kink at full acceptance.
    assert full > 0 and partial > 0
    curves, peaks = {}, {}
    for n in LAW_DIMENSIONS:
        law = gaussian_radius(n)
        p, w = weight_curve(law)
        curves[law.name] = (p, w / w.max())
        peaks[n] = float(p[np.argmax(w)])
        # The weight is largest where t^2 = n + 2.
        assert abs(peaks[n] - law.cdf(np.sqrt(n + 2))) < 1e-3
    assert abs(peaks[2] + np.expm1(-2)) < 1e-3  # the hump of the slides
    p, w = weight_curve(uniform_radius())
    curves["uniform"] = (p, w / w.max())
    return {"errors": errors, "peaks": peaks, "curves": curves}


# ----------------------------------------------------------------------------
# Drawing helpers
# ----------------------------------------------------------------------------
def style() -> None:
    plt.rcParams.update(
        {
            "font.family": "sans-serif",
            "font.size": 7,
            "axes.labelsize": 7,
            "axes.labelcolor": INK2,
            "axes.edgecolor": AXIS,
            "axes.linewidth": 0.6,
            "axes.spines.top": False,
            "axes.spines.right": False,
            "xtick.labelsize": 6.5,
            "ytick.labelsize": 6.5,
            "xtick.color": MUTED,
            "ytick.color": MUTED,
            "xtick.major.width": 0.6,
            "ytick.major.width": 0.6,
            "xtick.major.size": 2.5,
            "ytick.major.size": 2.5,
            "text.color": INK,
            "grid.color": GRID,
            "grid.linewidth": 0.6,
            "legend.fontsize": 6.5,
            "pdf.fonttype": 42,
            "savefig.transparent": True,
        }
    )


def new_figure(width_cm: float, height_cm: float):
    return plt.figure(figsize=(width_cm * CM, height_cm * CM))


def save(fig, name: str) -> None:
    FIGS.mkdir(exist_ok=True)
    fig.savefig(
        FIGS / f"{name}.pdf",
        metadata={"Author": "Shimin Chen", "CreationDate": None, "ModDate": None},
    )
    plt.close(fig)


def rounded_bar(ax, start, end, low, high, color, horizontal=True, radius_pt=3.0):
    """A bar from the baseline ``start`` to its data end ``end``: square at the
    baseline, rounded at the data end."""
    fig = ax.get_figure()
    box = ax.get_position()
    width_pt = fig.get_figwidth() * 72 * box.width
    height_pt = fig.get_figheight() * 72 * box.height
    x_span = abs(np.diff(ax.get_xlim())[0])
    y_span = abs(np.diff(ax.get_ylim())[0])
    rx, ry = radius_pt * x_span / width_pt, radius_pt * y_span / height_pt
    if horizontal:
        length, thickness = abs(end - start), high - low
        rx, ry = min(rx, length), min(ry, thickness / 2)
        d = 1.0 if end >= start else -1.0
        k = 0.5523
        verts = [
            (start, low),
            (end - d * rx, low),
            (end - d * rx * (1 - k), low),
            (end, low + ry * (1 - k)),
            (end, low + ry),
            (end, high - ry),
            (end, high - ry * (1 - k)),
            (end - d * rx * (1 - k), high),
            (end - d * rx, high),
            (start, high),
            (start, low),
        ]
    else:
        length, thickness = abs(end - start), high - low
        ry, rx = min(ry, length), min(rx, thickness / 2)
        k = 0.5523
        verts = [
            (low, start),
            (low, end - ry),
            (low, end - ry * (1 - k)),
            (low + rx * (1 - k), end),
            (low + rx, end),
            (high - rx, end),
            (high - rx * (1 - k), end),
            (high, end - ry * (1 - k)),
            (high, end - ry),
            (high, start),
            (low, start),
        ]
    codes = [
        MplPath.MOVETO,
        MplPath.LINETO,
        MplPath.CURVE4,
        MplPath.CURVE4,
        MplPath.CURVE4,
        MplPath.LINETO,
        MplPath.CURVE4,
        MplPath.CURVE4,
        MplPath.CURVE4,
        MplPath.LINETO,
        MplPath.CLOSEPOLY,
    ]
    ax.add_patch(PathPatch(MplPath(verts, codes), facecolor=color, edgecolor="none"))


def dot(ax, x, y, color, size=5.5, zorder=5):
    """A marker with the white surface ring."""
    ax.plot(
        [x],
        [y],
        "o",
        markersize=size,
        markerfacecolor=color,
        markeredgecolor="white",
        markeredgewidth=1.2,
        zorder=zorder,
        clip_on=False,
    )


# ----------------------------------------------------------------------------
# PPO records
# ----------------------------------------------------------------------------
def parse_condition(condition: str) -> tuple[int, float]:
    match = re.fullmatch(r"theta-([mp])(\d+)_length-p(\d+)(?:p(\d+))?", condition)
    if match is None:
        raise ValueError(f"Unrecognized condition: {condition}")
    sign, angle, whole, fraction = match.groups()
    return (-1 if sign == "m" else 1) * int(angle), float(f"{whole}.{fraction or 0}")


def ppo_records() -> dict:
    """Accepted cells on the 273-cell reference grid: the frozen parent, the
    adaptive frontier curriculum at every budget, and every arm of the
    fixed-frontier study at its final budget. A cell is accepted when its
    recovery rate over 64 episodes is at least the threshold."""
    loop = json.loads(PPO_LOOP.read_text())
    pilot = json.loads(PPO_PILOT.read_text())
    threshold = loop["acceptance_threshold"]
    assert threshold == pilot["acceptance_threshold"]

    def accepted(counts: dict, episodes: int) -> frozenset:
        return frozenset(
            parse_condition(c) for c, k in counts.items() if k / episodes >= threshold
        )

    reference = [parse_condition(c) for c in loop["reference_conditions"]]
    parent_record = loop["reference"][PPO_PARENT]
    assert (
        parent_record["recovery_counts"] == pilot["final_recovery_counts"][PPO_PARENT]
    ), "the two records start from different parents"
    parent = accepted(
        parent_record["recovery_counts"], parent_record["episodes_per_condition"]
    )

    frontier = {}
    for name, record in loop["reference"].items():
        match = re.fullmatch(r".*-adaptive-r(\d+)-t(\d+)", name)
        if match:
            frontier[int(match[1]), int(match[2])] = accepted(
                record["recovery_counts"], record["episodes_per_condition"]
            )
    budgets = sorted({budget for _, budget in frontier})
    assert set(frontier) == {(s, b) for s in PPO_SEEDS for b in budgets}

    pilot_final = {
        (arm, seed): accepted(
            pilot["final_recovery_counts"][
                f"{pilot['study_id']}-pilot-r{seed:03d}-{arm}"
            ],
            pilot["episodes_per_condition"],
        )
        for arm in pilot["arms"]
        for seed in PPO_SEEDS
    }
    rows = {(r["arm"], r["replicate"], r["transitions"]): r for r in pilot["rows"]}
    for (arm, seed), cells in pilot_final.items():
        row = rows[arm, seed, PPO_MATCHED]
        assert (len(cells), len(cells & parent)) == (row["accepted"], row["retained"])

    support = pilot["training_support"]
    return {
        "angles": sorted({angle for angle, _ in reference}),
        "lengths": sorted({length for _, length in reference}),
        "cells": len(reference),
        "parent": parent,
        "first_frontier": [
            parse_condition(c) for c in loop["targets"]["0/0"]["frontier"]
        ],
        "training_cells": [
            (angle, length)
            for angle in support["initial_theta_deg"]
            for length in support["length"]
        ],
        "frontier": frontier,
        "budgets": budgets,
        "pilot_final": pilot_final,
        "pilot_rows": rows,
        "pilot_budgets": sorted({r["transitions"] for r in pilot["rows"]}),
        "episodes": parent_record["episodes_per_condition"],
    }


def per_seed(values) -> str:
    return "/".join(f"{v}" for v in values)


def seed_range(values) -> str:
    """Smallest and largest value over the seeds."""
    return f"{min(values)}–{max(values)}"


def ppo_counts(records: dict) -> dict:
    """Accepted cells, and starting cells kept, per arm and seed."""
    parent, matched = records["parent"], PPO_MATCHED
    frontier, final = records["frontier"], records["pilot_final"]
    last = records["budgets"][-1]

    def pair(cells_by_seed):
        return (
            [len(c) for c in cells_by_seed],
            [len(c & parent) for c in cells_by_seed],
        )

    counts = {
        "frontier": pair([frontier[s, matched] for s in PPO_SEEDS]),
        "frontier_last": pair([frontier[s, last] for s in PPO_SEEDS]),
        "uniform": pair([final["background", s] for s in PPO_SEEDS]),
        "fixed": pair([final["acceptance_boundary", s] for s in PPO_SEEDS]),
        "intermediate": pair([final["intermediate", s] for s in PPO_SEEDS]),
    }
    counts["last_budget"] = last
    return counts


# ----------------------------------------------------------------------------
# Figures
# ----------------------------------------------------------------------------
def cell_edges(records: dict) -> tuple[np.ndarray, np.ndarray]:
    angles = np.array(records["angles"], dtype=float)
    step = angles[1] - angles[0]
    x_edges = np.append(angles - step / 2, angles[-1] + step / 2)
    y_edges = np.arange(len(records["lengths"]) + 1) - 0.5
    return x_edges, y_edges


def cell_grid(records: dict, cells) -> np.ndarray:
    grid = np.zeros((len(records["lengths"]), len(records["angles"])), dtype=bool)
    for angle, length in cells:
        grid[records["lengths"].index(length), records["angles"].index(angle)] = True
    return grid


def draw_cells(ax, records: dict, levels: np.ndarray, colors: list[str]) -> None:
    """Grid cells at integer ``levels``: 0 is empty, k takes ``colors[k - 1]``."""
    x_edges, y_edges = cell_edges(records)
    ax.pcolormesh(
        x_edges,
        y_edges,
        levels,
        cmap=ListedColormap([CELL, *colors]),
        vmin=-0.5,
        vmax=len(colors) + 0.5,
        edgecolors="white",
        linewidth=0.25,
    )
    ax.set_xlim(x_edges[0], x_edges[-1])
    ax.set_ylim(y_edges[0], y_edges[-1])
    ax.tick_params(length=0)
    for spine in ax.spines.values():
        spine.set_visible(False)


def draw_outline(ax, records: dict, mask: np.ndarray, color: str, lw: float) -> None:
    x_edges, y_edges = cell_edges(records)
    padded = np.pad(mask, 1)
    for row, column in np.argwhere(padded[:-1, :] != padded[1:, :]):
        ax.plot(
            x_edges[[column - 1, column]],
            [y_edges[row]] * 2,
            color=color,
            lw=lw,
            solid_capstyle="projecting",
        )
    for row, column in np.argwhere(padded[:, :-1] != padded[:, 1:]):
        ax.plot(
            [x_edges[column]] * 2,
            y_edges[[row - 1, row]],
            color=color,
            lw=lw,
            solid_capstyle="projecting",
        )


def figure_ppo_grid(records: dict) -> None:
    """Slide 1: the cells the starting policy is accepted on, the training cells
    of uniform sampling, and the first frontier."""
    angles, lengths = records["angles"], records["lengths"]
    step = angles[1] - angles[0]
    parent = cell_grid(records, records["parent"])
    fig = new_figure(3.4, 2.75)
    ax = fig.add_axes([0.275, 0.225, 0.665, 0.755])
    draw_cells(ax, records, parent.astype(int), [ACCEPTED_FILL])
    draw_outline(ax, records, parent, COVERAGE, 0.9)
    ax.scatter(
        [angle for angle, _ in records["training_cells"]],
        [lengths.index(length) for _, length in records["training_cells"]],
        s=1.7,
        color=UNIFORM,
        linewidths=0,
        zorder=3,
    )
    for angle, length in records["first_frontier"]:
        ax.add_patch(
            Rectangle(
                (angle - step / 2, lengths.index(length) - 0.5),
                step,
                1,
                facecolor="none",
                edgecolor=TARGETED,
                lw=1.0,
                zorder=4,
            )
        )
    ax.set_xticks([-50, 0, 50], ["−50°", "0°", "50°"])
    shown = [0.02, 0.1, 0.5, 3.0]
    ax.set_yticks([lengths.index(v) for v in shown], [f"{v:g}" for v in shown])
    ax.set_xlabel("start angle", labelpad=1)
    ax.set_ylabel(LENGTH_LABEL, labelpad=2)
    save(fig, "ppo_grid")


# --- Slide 2: the weight of every plant-direction pair
PAIR_STARTS = 700  # dots per plant
PAIR_SEED = 1
PAIR_SCALE = 3.0  # drawn length, in sigma, of the largest possible weight
PAIR_LIMIT = 3.4  # half-width of each panel, in sigma
PAIR_REACH = 3.3  # radius, in sigma, to which every ray is extended in grey
PAIR_RAYS = 36  # rays drawn per plant (the pattern itself is continuous)
PAIR_LINE = 0.45  # line width of a ray, black and grey parts alike
PAIR_GREY = "#A3A29B"
PAIR_DASH = (0, (3.2, 1.8))
# Dots on slide 2: low cost, cost at the threshold, high cost. The ramp is
# S-shaped in the log cost, so the hue changes fastest at the threshold.
TRAFFIC_MAP = LinearSegmentedColormap.from_list(
    "cost_traffic", ["#1F9D1F", "#F2C200", "#D7261E"]
)
TRAFFIC_SPAN = 1.5  # colour range: cost within 10^(+-span) of the threshold
TRAFFIC_STEEPNESS = 2.0  # per decade of cost
# Rays of plant A marked in the panel and on the hump: (marker, which ray).
PAIR_MARKED = (("s", "easy"), ("^", "peak"), ("o", "hard"))


def cost_shade(level: np.ndarray) -> np.ndarray:
    """Position on ``TRAFFIC_MAP``, in [0, 1], of a cost ``10**level`` times
    the threshold."""
    level = np.clip(level, -TRAFFIC_SPAN, TRAFFIC_SPAN)
    return 0.5 + 0.5 * np.tanh(TRAFFIC_STEEPNESS * level) / np.tanh(
        TRAFFIC_STEEPNESS * TRAFFIC_SPAN
    )


def open_marker(ax, x, y, shape, size=4.4, zorder=6):
    ax.plot(
        [x],
        [y],
        shape,
        markersize=size,
        markerfacecolor="white",
        markeredgecolor=INK,
        markeredgewidth=0.9,
        zorder=zorder,
        clip_on=False,
    )


def figure_pair_weight(example: dict) -> None:
    """Slide 2. One panel per plant, from bottom to top: one line per ray
    (plant, start direction), black from the origin to the ray's weight
    ``omega(p)`` and grey from there to a common radius, so that the lines
    also show the starts split into directions; the dashed envelope of the
    weights; Gaussian starts coloured by their own cost; the accepted region.
    Both panels share one scale: the largest possible weight has length
    ``PAIR_SCALE``. The strip underneath is the key: the hump converts a ray's
    acceptance rate into the length of its black part. Three rays of plant A
    carry the same markers in the panel and on the hump."""
    family = example["family"]
    threshold = EXAMPLE_RHO**2
    rng = np.random.default_rng(PAIR_SEED)
    width, height = 8.0, 7.35
    side, gap, left, bottom = 3.85, 0.2, 0.05, 3.1
    fig = new_figure(width, height)
    count = len(family.dirs)
    closed = np.r_[np.arange(count), 0]

    # the easiest ray of plant A, its hardest ray, and the heaviest one between
    first = EXAMPLE_PLANTS[0]
    easy = int(round(first["angle_deg"] * count / 360)) % count
    hard = int(round((first["angle_deg"] + 90) * count / 360)) % count
    between = np.arange(easy, hard + 1)
    marks = {
        "easy": easy,
        "hard": hard,
        "peak": int(between[example["w"][0][between].argmax()]),
    }

    for i, plant in enumerate(EXAMPLE_PLANTS):
        G, dirs = family.A[i], family.dirs
        x0 = left + i * (side + gap)
        ax = fig.add_axes([x0 / width, bottom / height, side / width, side / height])
        pattern = dirs * (PAIR_SCALE * example["w"][i] / OMEGA_MAX)[:, None]
        for k in range(0, count, count // PAIR_RAYS):
            tip, end = pattern[k], PAIR_REACH * dirs[k]
            ax.plot(
                [tip[0], end[0]],
                [tip[1], end[1]],
                color=PAIR_GREY,
                lw=PAIR_LINE,
                zorder=1,
            )
            ax.plot(
                [0, tip[0]],
                [0, tip[1]],
                color=INK,
                lw=PAIR_LINE,
                solid_capstyle="round",
                zorder=1,
            )
        ax.plot(*pattern[closed].T, color=INK, lw=1.0, ls=PAIR_DASH, zorder=2)
        starts = rng.standard_normal((PAIR_STARTS, 2))
        cost = ((starts @ G.T) ** 2).sum(axis=1)
        ax.scatter(
            *starts.T,
            c=cost_shade(np.log10(cost / threshold)),
            cmap=TRAFFIC_MAP,
            vmin=0,
            vmax=1,
            s=3.0,
            alpha=0.7,
            linewidths=0,
            zorder=3,
        )
        radius = np.sqrt(threshold / ((dirs @ G.T) ** 2).sum(axis=1))
        ax.fill(*(dirs * radius[:, None]).T, color=COVERAGE, alpha=0.26, lw=0, zorder=4)
        if i == 0:
            for shape, which in PAIR_MARKED:
                open_marker(ax, *pattern[marks[which]], shape)
        ax.set_xlim(-PAIR_LIMIT, PAIR_LIMIT)
        ax.set_ylim(-PAIR_LIMIT, PAIR_LIMIT)
        ax.set_aspect("equal")
        ax.axis("off")
        fig.text(
            (x0 + side / 2) / width,
            (bottom + side + 0.02) / height,
            f"plant {plant['name']}: {100 * example['now']['plants'][i]:.0f}% accepted",
            ha="center",
            va="bottom",
            fontsize=7,
            fontweight="bold",
        )

    fig.text(
        0.5,
        2.72 / height,
        r"weight of a ray:  $\omega(p)=(1-p)\,\ln^2(1-p)$",
        ha="center",
        va="center",
        fontsize=7.5,
        color=TARGETED_TEXT,
    )

    # key, left: the hump, from a ray's acceptance rate to its length
    hump = fig.add_axes([0.8 / width, 0.82 / height, 3.5 / width, 1.3 / height])
    rate = np.linspace(0, 1, 1001)
    with np.errstate(divide="ignore", invalid="ignore"):
        omega = np.where(
            rate < 1, (1 - rate) * np.log1p(-np.minimum(rate, 1 - 1e-12)) ** 2, 0
        )
    hump.plot(rate, omega, color=INK, lw=1.0, ls=PAIR_DASH, clip_on=False)
    peak_rate = -np.expm1(-2)
    hump.plot([peak_rate] * 2, [0, OMEGA_MAX], color=AXIS, lw=0.6, zorder=0)
    hump.text(
        peak_rate - 0.14,
        OMEGA_MAX + 0.02,
        f"longest at {100 * peak_rate:.0f}%",
        ha="right",
        va="bottom",
        fontsize=6.5,
    )
    for shape, which in PAIR_MARKED:
        k = marks[which]
        open_marker(hump, example["p"][0][k], example["w"][0][k], shape)
    hump.set_xlim(0, 1)
    hump.set_ylim(0, 0.62)
    hump.set_xticks([0, 0.5, 1], ["0%", "50%", "100%"])
    hump.set_yticks([])
    hump.spines["left"].set_visible(False)
    hump.set_xlabel("acceptance rate of the ray", labelpad=1.5)
    hump.set_ylabel("black part\n= weight", labelpad=3)

    # key, right: the dots and the accepted region
    key_left, key_width = 4.95, 2.95

    def key_text(x_cm, y_cm, text, ha="left", va="top", color=INK):
        fig.text(
            (key_left + x_cm) / width,
            y_cm / height,
            text,
            ha=ha,
            va=va,
            fontsize=6.5,
            color=color,
        )

    key_text(0, 2.08, "dots: starts, by cost")
    bar = fig.add_axes(
        [key_left / width, 1.6 / height, key_width / width, 0.085 / height]
    )
    bar.imshow(
        cost_shade(np.linspace(-TRAFFIC_SPAN, TRAFFIC_SPAN, 256))[None, :],
        aspect="auto",
        cmap=TRAFFIC_MAP,
        vmin=0,
        vmax=1,
        extent=(-TRAFFIC_SPAN, TRAFFIC_SPAN, 0, 1),
    )
    bar.axvline(0, color=COVERAGE, lw=1.2)
    bar.axis("off")
    for x, align, text, color in (
        (0, "left", "low", INK2),
        (key_width / 2, "center", "threshold", COVERAGE),
        (key_width, "right", "high", INK2),
    ):
        key_text(x, 1.55, text, ha=align, color=color)
    patch = fig.add_axes([key_left / width, 0.8 / height, 0.42 / width, 0.26 / height])
    patch.fill([0, 1, 1, 0], [0, 0, 1, 1], color=COVERAGE, alpha=0.26, lw=0)
    patch.set_xlim(0, 1)
    patch.set_ylim(0, 1)
    patch.axis("off")
    key_text(0.55, 0.93, "accepted starts", va="center")
    key_text(0, 0.5, "rays: one per direction", va="center")
    save(fig, "pair_weight")


# --- Slide 3: one uniform step against one targeted step
STEP_FIGURE = (4.7, 3.3)  # each of the three panels of slide 3, in cm
RAY_STARTS = 28  # starts drawn on the ray: equally spaced quantiles of its radius
RAY_STRIP = 0.16  # width, in sigma, of the strip that shows a moved boundary
TARGETED_TINT = "#FBDCCB"  # the targeted colour, lightened for a filled region
ZOOM_STEPS = 1.6  # the guarantee panel runs to this multiple of the guaranteed step


def rayleigh_density(r):
    """Density of the start radius on a ray, in units of sigma."""
    return r * np.exp(-(r**2) / 2)


def draw_ray(ax, example: dict) -> tuple[float, float]:
    """One ray of the example: the density of its start radius, the accepted
    part shaded, and the starts as dots. The ray is plant A's pair with the
    largest weight. Returns its acceptance rate and its boundary radius."""
    p = float(example["p"][0][example["w"][0].argmax()])
    boundary = float(np.sqrt(-2 * np.log1p(-p)))  # in units of sigma
    ax.set_xlim(0, 3.75)
    ax.set_ylim(-0.17, 0.80)
    radius = np.linspace(0, 3.75, 400)
    inside = radius <= boundary
    ax.fill_between(
        radius[inside], rayleigh_density(radius[inside]), color=ACCEPTED_FILL, lw=0
    )
    ax.plot(radius, rayleigh_density(radius), color=INK2, lw=1.0)
    ax.plot([boundary, boundary], [-0.15, 0.78], color=COVERAGE, lw=0.9)
    # The starts on the ray, as equally spaced quantiles of the Rayleigh radius.
    quantile = (np.arange(RAY_STARTS) + 0.5) / RAY_STARTS
    starts = np.sqrt(-2 * np.log1p(-quantile))
    starts = starts[starts < 3.7]
    ax.scatter(
        starts,
        np.full(len(starts), -0.085),
        s=5,
        c=[COVERAGE if r <= boundary else MUTED for r in starts],
        linewidths=0,
        zorder=4,
        clip_on=False,
    )
    ax.spines["left"].set_visible(False)
    ax.set_yticks([])
    ax.spines["bottom"].set_position(("data", -0.17))
    ax.set_xticks([0, 1, 2, 3], ["0", "σ", "2σ", "3σ"])
    ax.set_xlabel("start radius on one ray", labelpad=1.5)
    return p, boundary


def figure_step_ray(example: dict) -> None:
    """Slide 3, step 1: on one ray a start is accepted when its radius is below
    the boundary, so the acceptance rate is the Rayleigh distribution function
    there. A smaller one-step gain puts the boundary further out."""
    fig = new_figure(*STEP_FIGURE)
    ax = fig.add_axes([0.05, 0.215, 0.91, 0.765])
    p, boundary = draw_ray(ax, example)
    ax.text(
        boundary + 0.09,
        0.78,
        "acceptance\nboundary",
        ha="left",
        va="top",
        fontsize=6.3,
        color=COVERAGE,
    )
    ax.text(
        0.98,
        0.21,
        f"accepted:\n$p_z$ = {100 * p:.0f}%",
        ha="center",
        va="center",
        fontsize=6.5,
        color=COVERAGE,
        linespacing=1.1,
    )
    ax.annotate(
        "",
        xy=(boundary + 0.95, 0.47),
        xytext=(boundary + 0.06, 0.47),
        arrowprops={"arrowstyle": "-|>", "color": INK2, "lw": 0.9, "mutation_scale": 6},
    )
    ax.text(
        boundary + 0.12,
        0.43,
        "stronger\ncontraction",
        ha="left",
        va="top",
        fontsize=6.3,
        color=INK2,
        linespacing=1.1,
    )
    save(fig, "step_ray")


def figure_step_weight(example: dict) -> None:
    """Slide 3, step 2: moving the boundary changes the acceptance rate by a thin
    strip under the density, so the derivative of the rate is the density at
    the boundary. That density sets the weight."""
    fig = new_figure(*STEP_FIGURE)
    ax = fig.add_axes([0.05, 0.215, 0.91, 0.765])
    _, boundary = draw_ray(ax, example)
    strip = np.linspace(boundary, boundary + RAY_STRIP, 20)
    ax.fill_between(strip, rayleigh_density(strip), color=TARGETED, lw=0, zorder=3)
    ax.annotate(
        "",
        xy=(boundary + 0.62, 0.75),
        xytext=(boundary + 0.04, 0.75),
        arrowprops={
            "arrowstyle": "-|>",
            "color": COVERAGE,
            "lw": 0.9,
            "mutation_scale": 6,
        },
    )
    ax.text(
        boundary + 0.7,
        0.75,
        "move the\nboundary",
        ha="left",
        va="center",
        linespacing=1.05,
        fontsize=6.3,
        color=COVERAGE,
    )
    ax.annotate(
        "the rate changes\nby this strip:\nthe weight",
        xy=(boundary + RAY_STRIP / 2, 0.6 * rayleigh_density(boundary)),
        xytext=(boundary + 0.2, 0.29),
        ha="left",
        va="bottom",
        fontsize=6.0,
        color=TARGETED_TEXT,
        linespacing=1.1,
        arrowprops={
            "arrowstyle": "-",
            "color": TARGETED_TEXT,
            "lw": 0.6,
            "shrinkA": 1,
            "shrinkB": 1,
        },
    )
    save(fig, "step_weight")


def figure_step_guarantee(example: dict) -> None:
    """Slide 3, step 3: the lead of the targeted step over the uniform step in
    the example, at small step lengths. The guaranteed lead of Theorem
    onestep_radius is positive up to the guaranteed step size. The axes carry
    no numbers; the backup frame on the guaranteed step size has them."""
    steps, lead, bound = (example[key] for key in ("zoom_steps", "zoom", "zoom_bound"))
    radius = example["radius"]
    fig = new_figure(*STEP_FIGURE)
    ax = fig.add_axes([0.17, 0.215, 0.79, 0.745])
    top = float(lead.max())
    ax.set_xlim(0, steps[-1])
    ax.set_ylim(-0.2 * top, 1.05 * top)
    ax.axhline(0, color=AXIS, lw=0.6, zorder=1)
    inside = steps <= radius
    ax.fill_between(steps[inside], bound[inside], color=TARGETED_TINT, lw=0, zorder=2)
    ax.plot(steps, lead, color=TARGETED, lw=1.5, solid_capstyle="round", zorder=4)
    ax.plot(steps, bound, color=INK, lw=1.0, ls=(0, (2.4, 1.6)), zorder=5)
    ax.plot([radius, radius], [-0.2 * top, 0], color=AXIS, lw=0.6, zorder=1)
    ax.text(
        0.62 * steps[-1],
        0.72 * top,
        "actual lead",
        ha="right",
        va="bottom",
        fontsize=6.3,
        color=TARGETED_TEXT,
    )
    ax.annotate(
        "guaranteed lead",
        xy=(0.5 * radius, 0.55 * float(bound.max())),
        xytext=(0.72 * radius, 0.22 * top),
        ha="left",
        va="bottom",
        fontsize=6.3,
        color=INK,
        arrowprops={"arrowstyle": "-", "color": INK2, "lw": 0.6, "shrinkB": 1},
    )
    ax.spines["bottom"].set_position(("data", -0.2 * top))
    ax.set_xticks([0, radius], ["0", "$s_\\star$"])
    ax.set_yticks([0], ["0"])
    ax.set_xlabel("step length", labelpad=1.5)
    ax.set_ylabel("targeted lead", labelpad=1.5)
    save(fig, "step_guarantee")


def figure_step_tug(example: dict) -> None:
    """Slide 3, step 2: each plant's share of the pull on the gain under the two
    sampling laws, measured along the coverage gradient."""
    rows = (
        ("Uniform sampling", example["pulls_uniform"], UNIFORM, UNIFORM, "net step"),
        (
            "Targeted sampling",
            example["pulls_weighted"],
            TARGETED,
            COVERAGE,
            "net step: coverage\ngradient",
        ),
    )
    fig = new_figure(*STEP_FIGURE)
    ax = fig.add_axes([0.0, 0.0, 1.0, 1.0])
    ax.set_xlim(-1.85, 1.85)
    ax.set_ylim(-0.78, 2.5)
    ax.axis("off")
    ax.plot([0, 0], [-0.22, 2.02], color=AXIS, lw=0.6)
    half = 0.17
    for row, (label, pulls, color, net_color, net_label) in enumerate(rows):
        y = 1.62 - 1.32 * row
        shares = pulls / np.abs(pulls).sum()
        ax.text(
            0,
            y + 0.33,
            label,
            ha="center",
            va="bottom",
            fontsize=7,
            bbox={"facecolor": "white", "edgecolor": "none", "pad": 1.5},
        )
        for share, plant in zip(shares, EXAMPLE_PLANTS, strict=True):
            rounded_bar(ax, 0, share, y - half, y + half, color)
            side = 1 if share > 0 else -1
            ax.text(
                share + side * 0.04,
                y,
                f"plant {plant['name']}: {100 * abs(share):.0f}%",
                ha="left" if side > 0 else "right",
                va="center",
                fontsize=6.0,
            )
        net = shares.sum()
        ax.annotate(
            "",
            xy=(net, y - 0.46),
            xytext=(0, y - 0.46),
            arrowprops={
                "arrowstyle": "-|>",
                "color": net_color,
                "lw": 1.0,
                "mutation_scale": 6,
            },
        )
        # Both labels sit left of the centre line, where there is room.
        ax.text(
            min(net, 0) - 0.06,
            y - 0.46,
            net_label,
            ha="right",
            va="center",
            fontsize=6.0,
            color=INK2 if net_color == UNIFORM else net_color,
            linespacing=1.05,
        )
    ax.text(-1.8, -0.74, "← lowers coverage", ha="left", fontsize=6.0, color=INK2)
    ax.text(1.8, -0.74, "raises coverage →", ha="right", fontsize=6.0, color=INK2)
    save(fig, "step_tug")


def figure_step_curve(example: dict) -> None:
    """Slide 3, step 3: coverage after a step of the same Frobenius length along
    each direction (solid), and its first-order prediction (dashed)."""
    steps = example["steps"]
    now = 100 * example["now"]["coverage"]
    series = (
        ("uniform", "uniform", UNIFORM, UNIFORM),
        ("targeted", "targeted", TARGETED, TARGETED_TEXT),
    )
    fig = new_figure(*STEP_FIGURE)
    ax = fig.add_axes([0.245, 0.215, 0.695, 0.745])
    for name, label, color, text_color in series:
        ax.plot(
            steps,
            now + 100 * example["rates"][name] * steps,
            color=color,
            lw=0.8,
            ls=(0, (2.2, 1.6)),
        )
        ax.plot(
            steps,
            100 * example["curve"][name],
            color=color,
            lw=1.5,
            solid_capstyle="round",
        )
        after = 100 * example[name]["coverage"]
        dot(ax, EXAMPLE_STEP, after, color, size=4.6)
        ax.annotate(
            f"{label}: {after:.0f}%",
            (EXAMPLE_STEP, after),
            xytext=(-3, 6 if name == "targeted" else -6),
            textcoords="offset points",
            ha="right",
            va="bottom" if name == "targeted" else "top",
            fontsize=6.3,
            color=text_color,
        )
    dot(ax, 0, now, INK, size=4.6)
    ax.annotate(
        f"now: {now:.0f}%",
        (0, now),
        xytext=(5, 9),
        textcoords="offset points",
        ha="left",
        va="bottom",
        fontsize=6.3,
    )
    ax.axvline(EXAMPLE_STEP, color=AXIS, lw=0.6, zorder=0)
    ax.set_xlim(0, EXAMPLE_STEP_MAX)
    low = 100 * min(curve.min() for curve in example["curve"].values())
    high = 100 * max(curve.max() for curve in example["curve"].values())
    bottom, top = np.floor(low / 2) * 2 - 2, np.ceil(high / 2) * 2 + 2
    ax.set_ylim(bottom, top)
    ax.set_yticks(np.arange(bottom, top + 1, 4))
    ax.set_xticks([0, 0.05, 0.1, 0.15, 0.2], ["0", "0.05", "0.1", "0.15", "0.2"])
    ax.yaxis.set_major_formatter(lambda value, _: f"{value:.0f}%")
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    ax.text(
        0.006,
        top - 0.5,
        "dashed: first-order prediction",
        ha="left",
        va="top",
        fontsize=6.0,
        color=INK2,
    )
    ax.set_xlabel("step length (same for both)", labelpad=1.5)
    ax.set_ylabel("coverage", labelpad=1.5)
    save(fig, "step_curve")


def draw_cartpole(ax, angle_deg: float = 24.0) -> None:
    """A cart, a pole and the two quantities that make a cell of the grid."""
    ax.set_xlim(-1.2, 1.2)
    ax.set_ylim(-0.3, 2.45)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.plot([-1.1, 1.1], [0, 0], color=AXIS, lw=0.8, solid_capstyle="round")
    ax.add_patch(
        FancyBboxPatch(
            (-0.42, 0.1),
            0.84,
            0.34,
            boxstyle="round,pad=0,rounding_size=0.07",
            facecolor="#DFE3E9",
            edgecolor=INK2,
            lw=0.7,
        )
    )
    for x in (-0.24, 0.24):
        ax.add_patch(Circle((x, 0.085), 0.075, facecolor=INK2, edgecolor="none"))
    pivot, length = np.array([0.0, 0.44]), 1.5
    angle = np.radians(angle_deg)
    tip = pivot + length * np.array([np.sin(angle), np.cos(angle)])
    ax.plot([pivot[0], pivot[0]], [pivot[1], 2.12], color=MUTED, lw=0.5, ls=(0, (2, 2)))
    ax.plot(*zip(pivot, tip, strict=True), color=INK2, lw=2.4, solid_capstyle="round")
    ax.add_patch(Circle(pivot, 0.05, facecolor="white", edgecolor=INK2, lw=0.6))
    ax.add_patch(
        Arc(pivot, 2.0, 2.0, theta1=90 - angle_deg, theta2=90, color=INK, lw=0.7)
    )
    ax.text(-0.1, 1.5, "start\nangle", ha="right", va="center", fontsize=6.5, color=INK)
    normal = 0.17 * np.array([np.cos(angle), -np.sin(angle)])
    ax.annotate(
        "",
        xy=tip + normal,
        xytext=pivot + normal,
        arrowprops={"arrowstyle": "<->", "color": INK, "lw": 0.6, "mutation_scale": 5},
    )
    ax.text(0.6, 0.8, "pole\nlength", ha="left", va="center", fontsize=6.5, color=INK)


def figure_cartpole_sketch() -> None:
    """Slide 1: a cart and a pole, with the two quantities that make a condition."""
    width, height = 2.8, 2.3
    fig = new_figure(width, height)
    draw_cartpole(fig.add_axes([0.0, 0.0, 2.0 / width, 1.0]))  # labels overhang
    save(fig, "cartpole_sketch")


def figure_cartpole(records: dict, counts: dict) -> None:
    """Slide 4: the accepted region at the start and after the matched budget
    under each sampling law (all three seeds)."""
    width, height = 7.3, 3.62
    fig = new_figure(width, height)
    parent = cell_grid(records, records["parent"])
    frontier, final = records["frontier"], records["pilot_final"]
    panels = (
        ("at the start", None, parent.astype(int) * 3, None),
        (
            "targeted",
            TARGETED,
            sum(cell_grid(records, frontier[s, PPO_MATCHED]) for s in PPO_SEEDS),
            counts["frontier"],
        ),
        (
            "uniform",
            UNIFORM,
            sum(cell_grid(records, final["background", s]) for s in PPO_SEEDS),
            counts["uniform"],
        ),
    )
    map_width, map_height, bottom, pitch, first = 2.05, 1.9, 1.0, 2.42, 0.3
    x_edges, y_edges = cell_edges(records)
    centres = []
    for i, (title, color, levels, pair) in enumerate(panels):
        x0 = first + i * pitch
        ax = fig.add_axes(
            [x0 / width, bottom / height, map_width / width, map_height / height]
        )
        draw_cells(ax, records, levels, SEED_STEPS)
        draw_outline(ax, records, parent, INK, 0.7)
        ax.set_xticks([])
        ax.set_yticks([])
        if i == 0:
            ax.text(
                (x_edges[0] + x_edges[-1]) / 2,
                y_edges[0] + 0.25,
                "start angle →",
                ha="center",
                va="bottom",
                fontsize=6,
                color=INK2,
            )
            ax.text(
                x_edges[0] + 1.5,
                (y_edges[0] + y_edges[-1]) / 2,
                LENGTH_ARROW,
                ha="left",
                va="center",
                rotation=90,
                fontsize=6,
                color=INK2,
            )
        centre = (x0 + map_width / 2) / width
        centres.append(centre)
        label = fig.text(
            centre + (0.012 if color else 0),
            (bottom + map_height + 0.07) / height,
            title,
            ha="center",
            va="bottom",
            fontsize=6.8,
        )
        if color:
            fig.canvas.draw()
            box = label.get_window_extent().transformed(fig.transFigure.inverted())
            fig.add_artist(
                Line2D(
                    [box.x0 - 0.014],
                    [(box.y0 + box.y1) / 2],
                    marker="o",
                    markersize=3.6,
                    markerfacecolor=color,
                    markeredgecolor="none",
                    transform=fig.transFigure,
                )
            )
        if pair is None:
            lines = (f"{len(records['parent'])} of {records['cells']} accepted",)
        else:
            lines = (
                f"{seed_range(pair[0])} accepted",
                f"{seed_range(pair[1])} of {len(records['parent'])} kept",
            )
        for row, text in enumerate(lines):
            fig.text(
                centre,
                (bottom - 0.09 - 0.27 * row) / height,
                text,
                ha="center",
                va="top",
                fontsize=6.5,
            )
    fig.text(
        (centres[1] + centres[2]) / 2,
        (bottom + map_height + 0.42) / height,
        f"after {PPO_MATCHED:,} more training transitions",
        ha="center",
        va="bottom",
        fontsize=6.5,
        color=INK2,
    )
    # Key: how many of the three seeds accept a cell, and the starting region.
    key_y, size = 0.1 / height, 0.13
    x = first / width
    for color in SEED_STEPS:
        fig.add_artist(
            Rectangle(
                (x, key_y),
                size / width,
                size / height,
                facecolor=color,
                edgecolor="none",
                transform=fig.transFigure,
            )
        )
        x += (size + 0.03) / width
    middle = key_y + size / height / 2
    fig.text(
        x + 0.05 / width,
        middle,
        "accepted in 1, 2, 3 of the 3 seeds",
        ha="left",
        va="center",
        fontsize=6.5,
        color=INK2,
    )
    x_line = (first + 4.95) / width
    fig.add_artist(
        Line2D(
            [x_line, x_line + 0.28 / width],
            [middle] * 2,
            color=INK,
            lw=0.8,
            transform=fig.transFigure,
        )
    )
    fig.text(
        x_line + 0.36 / width,
        middle,
        "start region",
        ha="left",
        va="center",
        fontsize=6.5,
        color=INK2,
    )
    save(fig, "cartpole")


def figure_ppo_run(records: dict) -> None:
    """Backup: the whole record. Accepted cells, and starting cells kept, per
    seed: the frontier curriculum to its last budget, the uniform arm to its."""
    parent, rows = records["parent"], records["pilot_rows"]
    budgets, pilot_budgets = records["budgets"], records["pilot_budgets"]
    series = {
        "frontier": (
            [0, *budgets],
            lambda s: [len(parent)] + [len(records["frontier"][s, b]) for b in budgets],
            lambda s: (
                [len(parent)]
                + [len(records["frontier"][s, b] & parent) for b in budgets]
            ),
            TARGETED,
        ),
        "uniform": (
            [0, *pilot_budgets],
            lambda s: (
                [len(parent)]
                + [rows["background", s, b]["accepted"] for b in pilot_budgets]
            ),
            lambda s: (
                [len(parent)]
                + [rows["background", s, b]["retained"] for b in pilot_budgets]
            ),
            UNIFORM,
        ),
    }
    fig = new_figure(10.6, 4.3)
    panels = (
        ("cells accepted (of 273)", 1, [0, 30, 60, 90], 0.085),
        ("starting cells kept (of 28)", 2, [0, 10, 20, 28], 0.59),
    )
    for ylabel, index, ticks, x0 in panels:
        ax = fig.add_axes([x0, 0.20, 0.385, 0.64])
        for xs, *getters, color in series.values():
            for seed in PPO_SEEDS:
                ax.plot(
                    np.array(xs) / 1000,
                    getters[index - 1](seed),
                    color=color,
                    lw=1.1,
                    marker="o",
                    markersize=2.6,
                    markeredgecolor="white",
                    markeredgewidth=0.5,
                    solid_capstyle="round",
                    clip_on=False,
                )
        ax.set_xlim(0, budgets[-1] / 1000)
        ax.set_ylim(0, ticks[-1] * 1.04)
        ax.set_yticks(ticks)
        ax.set_xticks([0, 51.2, 102.4, 153.6, 204.8, 256.0])
        ax.set_xticklabels(["0", "51", "102", "154", "205", "256"])
        ax.grid(axis="y")
        ax.set_axisbelow(True)
        ax.set_xlabel("training transitions (thousands)", labelpad=2)
        ax.set_ylabel(ylabel, labelpad=2)
    fig.legend(
        handles=[
            Line2D(
                [], [], color=TARGETED, lw=1.3, label="targeted (refreshed frontier)"
            ),
            Line2D(
                [], [], color=UNIFORM, lw=1.3, label="uniform sampling (run to 102)"
            ),
        ],
        loc="upper left",
        bbox_to_anchor=(0.085, 1.0),
        ncols=2,
        frameon=False,
        handlelength=1.4,
        columnspacing=1.6,
        handletextpad=0.5,
        borderaxespad=0,
    )
    fig.text(
        0.98,
        0.985,
        "one line per seed",
        ha="right",
        va="top",
        fontsize=6.5,
        color=INK2,
    )
    save(fig, "ppo_run")


def figure_angles(
    check: dict,
    size: tuple[float, float] = (7.4, 4.3),
    rect: tuple[float, float, float, float] = (0.115, 0.20, 0.84, 0.72),
) -> None:
    """Backup: how far the uniform step points from the coverage gradient.

    ``size`` (cm) and ``rect`` (axes, figure fractions) default to the slide; the final
    report draws a smaller copy so that its fonts print at the slide's size."""
    edges = np.arange(0, 181, 15)
    counts, _ = np.histogram(check["angles"], bins=edges)
    fig = new_figure(*size)
    ax = fig.add_axes(list(rect))
    ax.set_xlim(0, 180)
    ax.set_ylim(0, max(counts) * 1.18)
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    for left, count in zip(edges[:-1], counts, strict=True):
        if count:
            rounded_bar(
                ax, 0, count, left + 1.2, left + 13.8, UNIFORM, horizontal=False
            )
    ax.set_xticks(np.arange(0, 181, 30), [f"{v}°" for v in range(0, 181, 30)])
    ax.set_xlabel(ANGLES_LABEL, labelpad=2)
    ax.set_ylabel("random families", labelpad=2)
    median = check["angle_quartiles"][1]
    ax.axvline(median, color=INK, lw=0.7)
    ax.text(
        median + 3,
        max(counts) * 1.13,
        f"median {median:.0f}°",
        ha="left",
        va="center",
        fontsize=6.5,
    )
    save(fig, "angles")


def figure_step_bound(example: dict) -> None:
    """Backup: the true lead of the targeted step over the uniform step in the
    example, and the lower bound of Theorem onestep_radius, against the step
    length. Both axes are logarithmic, so each curve is drawn while it is positive."""
    low = 1e-5
    fig = new_figure(6.3, 4.9)
    ax = fig.add_axes([0.205, 0.185, 0.765, 0.63])
    ax.set_xscale("log")
    ax.set_yscale("log")
    ax.set_xlim(*BOUND_STEPS)
    ax.set_ylim(low, 0.5)
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    steps = example["lead_steps"]
    ends = (
        ("lead", example["range"], TARGETED, 1.7, "-"),
        ("lead_bound", example["radius"], INK, 1.0, (0, (2.4, 1.6))),
    )
    for key, end, color, lw, ls in ends:
        keep = steps < end
        # The curve reaches zero at ``end``: draw it down to the bottom of the axes.
        x = np.append(steps[keep], end)
        y = np.append(example[key][keep], low)
        assert (y > 0).all()
        ax.plot(x, y, color=color, lw=lw, ls=ls, zorder=4 if key == "lead" else 5)
    ax.plot(
        EXAMPLE_STEP,
        example["targeted"]["coverage"] - example["uniform"]["coverage"],
        "o",
        ms=3.6,
        mfc=TARGETED,
        mec="white",
        mew=0.7,
        zorder=6,
    )
    ax.annotate(
        EXAMPLE_STEP_LABEL,
        (
            EXAMPLE_STEP,
            example["targeted"]["coverage"] - example["uniform"]["coverage"],
        ),
        xytext=(-4, 4),
        textcoords="offset points",
        ha="right",
        va="bottom",
        fontsize=6.3,
        color=INK2,
    )
    notes = (
        (
            example["radius"],
            f"guaranteed\nbelow {floor_at(example['radius'], 4)}",
            "left",
        ),
        (example["range"], f"lead ends\nat {example['range']:.2f}", "right"),
    )
    for x, text, side in notes:
        shift = 1.25 if side == "left" else 1 / 1.25
        ax.text(
            x * shift,
            2.0 * low,
            text,
            ha=side,
            va="bottom",
            fontsize=6.3,
            color=INK2,
            linespacing=1.05,
        )
    fig.legend(
        handles=[
            Line2D([], [], color=TARGETED, lw=1.7, label="true lead"),
            Line2D(
                [], [], color=INK, lw=1.0, ls=(0, (2.4, 1.6)), label="guaranteed lead"
            ),
        ],
        loc="upper left",
        bbox_to_anchor=(0.18, 1.0),
        ncols=2,
        frameon=False,
        handlelength=1.6,
        handletextpad=0.45,
        columnspacing=1.2,
        borderaxespad=0.2,
        labelcolor=INK,
    )
    ax.set_xlabel("step length $s$", labelpad=2)
    ax.set_ylabel("lead in coverage", labelpad=2)
    save(fig, "step_bound")


def figure_start_laws(laws: dict) -> None:
    """Backup: the weight of a pair against its acceptance rate, for other start
    laws. Each curve is divided by its largest value, which leaves the sampling
    law unchanged."""
    fig = new_figure(7.4, 5.0)
    ax = fig.add_axes([0.125, 0.175, 0.845, 0.615])
    ax.set_xlim(0, 103)
    ax.set_ylim(0, 1.09)
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    handles = []
    for n, color, lw in zip(LAW_DIMENSIONS, LAW_SHADES, (1.7, 1.2, 1.2), strict=True):
        p, w = laws["curves"][f"gaussian{n}"]
        ax.plot(100 * p, w, color=color, lw=lw, solid_capstyle="round", zorder=4)
        peak = 100 * laws["peaks"][n]
        ax.plot(peak, 1, "o", ms=3.4, mfc=color, mec="white", mew=0.7, zorder=5)
        label = f"Gaussian, {n}-D: peak {peak:.0f}%"
        handles.append(Line2D([], [], color=color, lw=lw, label=label))
    p, w = laws["curves"]["uniform"]
    ax.plot(100 * p, w, color=INK2, lw=1.2, solid_capstyle="round", zorder=3)
    # At full acceptance the uniform weight drops from its largest value to zero.
    ax.plot([100, 100], [0, 1], color=INK2, lw=0.7, ls=(0, (1.5, 1.5)), zorder=3)
    ax.plot(100, 1, "o", ms=3.4, mfc="white", mec=INK2, mew=0.8, zorder=5)
    ax.plot(
        100, 0, "o", ms=3.4, mfc=INK2, mec="white", mew=0.7, zorder=5, clip_on=False
    )
    handles.append(Line2D([], [], color=INK2, lw=1.2, label="uniform box: no peak"))
    fig.legend(
        handles=handles,
        loc="upper left",
        bbox_to_anchor=(0.005, 1.0),
        ncols=2,
        frameon=False,
        handlelength=1.3,
        handletextpad=0.45,
        labelspacing=0.3,
        columnspacing=1.4,
        borderaxespad=0.2,
        labelcolor=INK,
    )
    ax.set_xticks(np.arange(0, 101, 25), [f"{v}%" for v in range(0, 101, 25)])
    ax.set_yticks([0, 0.5, 1], ["0", "0.5", "1"])
    ax.set_xlabel(PAIR_RATE_LABEL, labelpad=2)
    ax.set_ylabel("weight (largest = 1)", labelpad=2)
    save(fig, "start_laws")


# ----------------------------------------------------------------------------
# numbers.tex
# ----------------------------------------------------------------------------
def power_of_ten(value: float, digits: int | None = None) -> str:
    """``m x 10^e``: rounded up to one digit (an error bound), or to ``digits``
    decimals (a reported value)."""
    exponent = int(np.floor(np.log10(value)))
    if digits is None:
        mantissa = int(np.ceil(value / 10**exponent))
        if mantissa == 10:
            mantissa, exponent = 1, exponent + 1
        return rf"{mantissa}\times10^{{{exponent}}}"
    return rf"{value / 10**exponent:.{digits}f}\times10^{{{exponent}}}"


def tex_range(values) -> str:
    return seed_range(values).replace("–", "--")


def floor_at(value: float, decimals: int) -> str:
    """Rounded down: for a guaranteed bound, rounding up would overstate it."""
    return f"{np.floor(value * 10**decimals) / 10**decimals:.{decimals}f}"


def percent(value: float) -> str:
    """An acceptance rate in percent; values that would round to 100 keep a digit."""
    return f"{100 * value:.1f}" if 0.995 <= value < 1 else f"{100 * value:.0f}"


def write_numbers(
    example: dict, check: dict, laws: dict, records: dict, counts: dict
) -> None:
    pulls_u = np.abs(example["pulls_uniform"])
    pulls_w = np.abs(example["pulls_weighted"])
    gain_after = max(example[arm]["largest_gain"] for arm in ("uniform", "targeted"))
    q25, q50, q75 = check["angle_quartiles"]
    macros = {
        # two-plant example
        "exRho": f"{EXAMPLE_RHO:g}",
        "exStep": f"{EXAMPLE_STEP:g}",
        "exAngle": f"{example['angle_deg']:.0f}",
        "exGainLowOne": f"{EXAMPLE_PLANTS[0]['easy']:g}",
        "exGainHighOne": f"{EXAMPLE_PLANTS[0]['hard']:g}",
        "exGainLowTwo": f"{EXAMPLE_PLANTS[1]['easy']:g}",
        "exGainHighTwo": f"{EXAMPLE_PLANTS[1]['hard']:g}",
        "exAcceptedOne": percent(example["now"]["plants"][0]),
        "exAcceptedTwo": percent(example["now"]["plants"][1]),
        "exUniAcceptedOne": percent(example["uniform"]["plants"][0]),
        "exUniAcceptedTwo": percent(example["uniform"]["plants"][1]),
        "exTarAcceptedOne": percent(example["targeted"]["plants"][0]),
        "exTarAcceptedTwo": percent(example["targeted"]["plants"][1]),
        "exRateLowOne": percent(example["p"][0].min()),
        "exRateHighOne": percent(example["p"][0].max()),
        "exRateLowTwo": percent(example["p"][1].min()),
        "exRateHighTwo": percent(example["p"][1].max()),
        "exShareOne": f"{100 * example['targeted_share'][0]:.0f}",
        "exShareTwo": f"{100 * example['targeted_share'][1]:.0f}",
        "exPullUniOne": f"{100 * pulls_u[0] / pulls_u.sum():.0f}",
        "exPullUniTwo": f"{100 * pulls_u[1] / pulls_u.sum():.0f}",
        "exPullTarOne": f"{100 * pulls_w[0] / pulls_w.sum():.0f}",
        "exPullTarTwo": f"{100 * pulls_w[1] / pulls_w.sum():.0f}",
        "exCovStart": f"{100 * example['now']['coverage']:.0f}",
        "exCovUniform": f"{100 * example['uniform']['coverage']:.0f}",
        "exCovTargeted": f"{100 * example['targeted']['coverage']:.0f}",
        "exPeakRate": f"{100 * -np.expm1(-2):.0f}",
        "exGainNow": f"{example['now']['largest_gain']:.2f}",
        "exGainAfter": f"{gain_after:.2f}",
        "exRadius": floor_at(example["radius"], 4),
        "exRadiusClosed": floor_at(example["radius_closed"], 4),
        "exDelta": f"{example['delta']:.2f}",
        "exThreshold": f"{example['family'].c:g}",
        "exKappa": f"{KAPPA:.2f}",
        "exRange": f"{example['range']:.2f}",
        # numerical check on random families
        "chkFamilies": f"{CHECK_FAMILIES}",
        "chkSeed": f"{CHECK_SEED}",
        "chkGradError": power_of_ten(check["gradient_error"]),
        "chkViolations": f"{check['violations']}",
        "chkEnded": f"{check['ended']}",
        "chkRatio": power_of_ten(check["ratio_median"], digits=1),
        "chkRangeMedian": f"{check['range_median']:.2f}",
        "chkAngleLow": f"{q25:.0f}",
        "chkAngleMedian": f"{q50:.0f}",
        "chkAngleHigh": f"{q75:.0f}",
        "chkOverNinety": f"{check['over_ninety']}",
        # other start laws (backup frame)
        "lawFamilies": f"{LAW_FAMILIES}",
        "lawSeed": f"{LAW_SEED}",
        "lawGradError": power_of_ten(max(laws["errors"].values())),
        "lawPeakFour": f"{100 * laws['peaks'][4]:.0f}",
        "lawPeakSix": f"{100 * laws['peaks'][6]:.0f}",
        # CartPole with PPO: accepted cells and starting cells kept, seeds 0/1/2
        "ppoCells": f"{records['cells']}",
        "ppoParentCells": f"{len(records['parent'])}",
        "ppoTrainCells": f"{len(records['training_cells'])}",
        "ppoFrontierCells": f"{len(records['first_frontier'])}",
        "ppoEpisodes": f"{records['episodes']}",
        "ppoBudget": f"{PPO_MATCHED:,}".replace(",", "{,}"),
        "ppoLastBudget": f"{counts['last_budget']:,}".replace(",", "{,}"),
        "ppoTarRange": tex_range(counts["frontier"][0]),
        "ppoTarKeptRange": tex_range(counts["frontier"][1]),
        "ppoUniRange": tex_range(counts["uniform"][0]),
        "ppoUniKeptRange": tex_range(counts["uniform"][1]),
        "ppoTarAccepted": per_seed(counts["frontier"][0]),
        "ppoTarKept": per_seed(counts["frontier"][1]),
        "ppoTarMean": f"{np.mean(counts['frontier'][0]):.0f}",
        "ppoUniAccepted": per_seed(counts["uniform"][0]),
        "ppoUniKept": per_seed(counts["uniform"][1]),
        "ppoUniMean": f"{np.mean(counts['uniform'][0]):.0f}",
        "ppoFixAccepted": per_seed(counts["fixed"][0]),
        "ppoFixKept": per_seed(counts["fixed"][1]),
        "ppoMidAccepted": per_seed(counts["intermediate"][0]),
        "ppoMidKept": per_seed(counts["intermediate"][1]),
        "ppoTarLastAccepted": per_seed(counts["frontier_last"][0]),
        "ppoTarLastKept": per_seed(counts["frontier_last"][1]),
    }
    lines = ["% Generated by make_figures.py; do not edit."]
    lines += [rf"\newcommand{{\{name}}}{{{value}}}" for name, value in macros.items()]
    (HERE / "numbers.tex").write_text("\n".join(lines) + "\n")


def main() -> None:
    style()
    example, records = example_numbers(), ppo_records()
    assert max(example["now"]["largest_gain"], example["largest_gain_on_curve"]) < 1, (
        "a closed loop of the example stops contracting"
    )
    assert example["uniform"]["coverage"] < example["now"]["coverage"]
    assert example["targeted"]["coverage"] > example["now"]["coverage"]
    counts = ppo_counts(records)
    check, laws = run_check(), run_law_check()
    figure_cartpole_sketch()
    figure_ppo_grid(records)
    figure_pair_weight(example)
    figure_step_ray(example)
    figure_step_weight(example)
    figure_step_guarantee(example)
    figure_step_tug(example)
    figure_step_curve(example)
    figure_cartpole(records, counts)
    figure_ppo_run(records)
    figure_angles(check)
    figure_step_bound(example)
    figure_start_laws(laws)
    write_numbers(example, check, laws, records, counts)
    print(f"wrote {FIGS.relative_to(HERE)}/ and numbers.tex")
    print(
        f"check: {CHECK_FAMILIES} families, "
        f"gradient error {check['gradient_error']:.1e}, "
        f"{check['violations']} violations, {check['ended']} wins ended before "
        f"{CHECK_MAX_STEP:g}, median radius/range {check['ratio_median']:.1e}, "
        f"angle quartiles {np.round(check['angle_quartiles'], 1)}"
    )
    print(
        f"start laws: {LAW_FAMILIES} families each, largest gradient error "
        + ", ".join(f"{kind} {error:.1e}" for kind, error in laws["errors"].items())
    )
    print(
        f"ppo at {PPO_MATCHED:,}: frontier {counts['frontier']}, "
        f"uniform {counts['uniform']}"
    )


if __name__ == "__main__":
    main()
