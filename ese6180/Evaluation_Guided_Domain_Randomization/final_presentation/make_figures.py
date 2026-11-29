"""Figures and numbers for the ESE 6180 final presentation.

    uv run --frozen --no-sync python \
        ese6180/Evaluation_Guided_Domain_Randomization/final_presentation/make_figures.py

Writes ``figs/*.pdf`` and ``numbers.tex`` (LaTeX macros for every computed
number on the slides). Nothing is trained or rolled out. The sources are:

* closed forms of the one-step contraction model
  (``Report_Sections/08_one_step_contraction.tex``), for the two-plant example;
* one seeded numerical check of that model on random plant families;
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

CM = 1 / 2.54
PT = 1 / 72

# --- Two-plant example (section 2 of the outline note,
#     discussions/2026-11-28-final-presentation-outline.md)
EXAMPLE_PLANTS = (0.5, -3.0)  # A = a * I for each plant, equal weights
EXAMPLE_C = 0.5  # rho = sigma, so c = rho^2 / (2 sigma^2)
EXAMPLE_MOVE = 0.2  # the move of the gain k quoted on the slides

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
    a = np.array(EXAMPLE_PLANTS)
    return Family(
        A=a[:, None, None] * np.eye(2),
        mu=np.full(len(a), 1 / len(a)),
        dirs=directions(64),
        c=EXAMPLE_C,
    )


def example_numbers() -> dict:
    """K = k I throughout, so a Frobenius step s moves k by s / sqrt(2)."""
    family, K = example_family(), np.zeros((2, 2))
    a, eye = np.array(EXAMPLE_PLANTS), np.eye(2)
    p = acceptance_rate(family, K)[:, 0]
    w = weights(family, K)[:, 0]
    gradient = coverage_gradient(family, K)
    v_targeted, v_uniform = unit(gradient), unit(uniform_direction(family, K))
    cosine = float(np.sum(v_targeted * v_uniform))
    delta = float(np.sum(gradient * (v_targeted - v_uniform)))
    pulls_uniform = family.mu * a
    pulls_weighted = family.mu * w * a
    q_star = family.mu * w / (family.mu * w).sum()
    d_uniform, d_star = float(family.mu @ a), float(q_star @ a)
    crossing = win_range(family, K, v_targeted, v_uniform, CHECK_MAX_STEP)
    return {
        "p": p,
        "w": w,
        "cosine": cosine,
        "pulls_uniform": pulls_uniform,
        "pulls_weighted": pulls_weighted,
        "start": coverage(family, K),
        "uniform": coverage(family, K - EXAMPLE_MOVE * eye),
        "targeted": coverage(family, K + EXAMPLE_MOVE * eye),
        "p_uniform": acceptance_rate(family, K - EXAMPLE_MOVE * eye)[:, 0],
        "p_targeted": acceptance_rate(family, K + EXAMPLE_MOVE * eye)[:, 0],
        "gain_least_squares": d_uniform,
        "least_squares": coverage(family, d_uniform * eye),
        "radius_k": guaranteed_radius(family, K, delta) / np.sqrt(2),
        "range_k": crossing / np.sqrt(2),
        "lambda_flip": -d_uniform / (d_star - d_uniform),
        "sign_targeted": float(np.sign(np.trace(v_targeted))),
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
def figure_conditions(example: dict) -> None:
    """Slide 1, model: every dot is a condition (a plant and a random start),
    coloured by its cost; the ring is the acceptance threshold."""
    rng = np.random.default_rng(1)
    gains = np.abs(np.array(EXAMPLE_PLANTS))
    threshold = 2 * EXAMPLE_C  # rho^2, in units of sigma^2
    span = 1.5  # colour range: cost within 10^(+-span) of the threshold
    width, height, side, gap, left = 4.3, 2.75, 1.78, 0.42, 0.1
    fig = new_figure(width, height)
    for i, (gain, name) in enumerate(zip(gains, "AB", strict=True)):
        starts = rng.standard_normal((320, 2))  # in units of sigma
        cost = (gain * np.hypot(*starts.T)) ** 2
        level = np.clip(np.log10(cost / threshold), -span, span)
        x0 = left + i * (side + gap)
        ax = fig.add_axes([x0 / width, 0.66 / height, side / width, side / height])
        ax.scatter(
            *starts.T,
            c=level,
            cmap=COST_MAP,
            vmin=-span,
            vmax=span,
            s=2.4,
            linewidths=0,
        )
        ax.add_patch(
            Circle(
                (0, 0),
                np.sqrt(threshold) / gain,
                facecolor="none",
                edgecolor=COVERAGE,
                lw=1.0,
            )
        )
        ax.set_xlim(-3.3, 3.3)
        ax.set_ylim(-3.3, 3.3)
        ax.set_aspect("equal")
        ax.axis("off")
        centre = (x0 + side / 2) / width
        fig.text(
            centre,
            (0.66 + side + 0.04) / height,
            f"plant {name}",
            ha="center",
            va="bottom",
            fontsize=6.5,
            color=INK2,
        )
        fig.text(
            centre,
            0.62 / height,
            f"{100 * example['p'][i]:.0f}% accepted",
            ha="center",
            va="top",
            fontsize=6.5,
        )
    bar_left, bar_width = left / width, (2 * side + gap) / width
    bar = fig.add_axes([bar_left, 0.27 / height, bar_width, 0.075 / height])
    bar.imshow(
        np.linspace(-span, span, 256)[None, :],
        aspect="auto",
        cmap=COST_MAP,
        extent=(-span, span, 0, 1),
    )
    bar.axvline(0, color=COVERAGE, lw=1.2)
    bar.axis("off")
    for x, align, text, color in (
        (bar_left, "left", "low cost", INK2),
        (bar_left + bar_width / 2, "center", "threshold", COVERAGE),
        (bar_left + bar_width, "right", "high cost", INK2),
    ):
        fig.text(x, 0.22 / height, text, ha=align, va="top", fontsize=6.5, color=color)
    save(fig, "conditions")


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
    """Slide 1, practice: what the parent policy handles, and where each
    sampling law trains."""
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
    ax.set_ylabel("pole length (m)", labelpad=2)
    save(fig, "ppo_grid")


def figure_hump(example: dict) -> None:
    """Slide 2: the weight omega(p) on a group (a plant and a start direction),
    against its acceptance rate."""
    p = np.linspace(0, 1, 2001)
    with np.errstate(divide="ignore", invalid="ignore"):
        omega = np.where(p < 1, (1 - p) * np.log1p(-np.minimum(p, 1 - 1e-12)) ** 2, 0)
    fig = new_figure(6.95, 2.55)
    left, right = 0.115, 0.96
    ax = fig.add_axes([left, 0.40, right - left, 0.575])
    ax.fill_between(p, omega, color=TARGETED, alpha=0.10, lw=0)
    ax.plot(p, omega, color=TARGETED, lw=1.5, solid_capstyle="round")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 0.8)
    ax.set_yticks([0, 0.25, 0.5], ["0", "0.25", "0.5"])
    ax.set_xticks([0, 0.25, 0.5, 0.75, 1], ["0%", "25%", "50%", "75%", "100%"])
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    ax.text(
        0.02,
        0.50,
        r"weight  $\omega(p)=(1-p)\,\ln^2(1-p)$",
        ha="left",
        va="center",
        fontsize=7,
        color=TARGETED_TEXT,
    )
    for k in (1, 0):
        dot(ax, example["p"][k], example["w"][k], TARGETED)
    ax.annotate(
        f"plant A, {100 * example['p'][0]:.0f}%: almost there, practice here",
        (example["p"][0], example["w"][0]),
        xytext=(4, 5),
        textcoords="offset points",
        ha="right",
        va="bottom",
        fontsize=6.5,
    )
    ax.annotate(
        f"plant B, {100 * example['p'][1]:.0f}%",
        (example["p"][1], example["w"][1]),
        xytext=(6, 6),
        textcoords="offset points",
        ha="left",
        va="bottom",
        fontsize=6.5,
        arrowprops={"arrowstyle": "-", "color": MUTED, "lw": 0.5, "shrinkB": 3},
    )
    for x, align, text, color in (
        (0.02, "left", "never accepted:\nout of reach", INK),
        ((left + right) / 2, "center", "acceptance rate\nof the group, $p_z$", INK2),
        (0.985, "right", "always accepted:\nnothing to learn", INK),
    ):
        fig.text(x, 0.012, text, ha=align, va="bottom", fontsize=6.5, color=color)
    save(fig, "hump")


def figure_landscape(example: dict) -> None:
    """Slide 2: coverage of the two-plant family against the shared gain, with
    one uniform step and one targeted step from the same start."""
    family, eye = example_family(), np.eye(2)
    gains = np.linspace(-3.75, 1.3, 600)
    curve = np.array([100 * coverage(family, k * eye) for k in gains])
    sign = example["sign_targeted"]
    fig = new_figure(7.3, 2.5)
    ax = fig.add_axes([0.105, 0.30, 0.875, 0.67])
    ax.plot(gains, curve, color=COVERAGE, lw=1.5, solid_capstyle="round")
    ax.set_xlim(gains[0], gains[-1])
    ax.set_ylim(0, 68)
    ax.set_yticks([0, 20, 40, 60], ["0%", "20%", "40%", "60%"])
    ax.set_xticks([-3, -2, -1, 0, 1])
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    ax.set_xlabel("shared gain $k$  (the controller is $u=-kx$)", labelpad=1)
    ax.set_ylabel("coverage", labelpad=2, color=COVERAGE)
    start, lowest = 100 * example["start"], 100 * example["least_squares"]
    ends = (
        (sign * EXAMPLE_MOVE, 100 * example["targeted"], TARGETED),
        (-sign * EXAMPLE_MOVE, 100 * example["uniform"], UNIFORM),
    )
    for x, y, color in ends:
        ax.annotate(
            "",
            xy=(x, y),
            xytext=(0, start),
            arrowprops={
                "arrowstyle": "-",
                "color": color,
                "lw": 1.2,
                "shrinkA": 0,
                "shrinkB": 0,
            },
        )
    dot(ax, 0, start, INK, size=4.6)
    for x, y, color in ends:
        dot(ax, x, y, color, size=5.2, zorder=6)
    ax.annotate(
        f"targeted: {100 * example['targeted']:.0f}%",
        ends[0][:2],
        xytext=(-5, 5),
        textcoords="offset points",
        ha="right",
        va="bottom",
        fontsize=6.5,
        color=TARGETED_TEXT,
    )
    ax.annotate(
        f"uniform: {100 * example['uniform']:.0f}%",
        ends[1][:2],
        xytext=(6, -1),
        textcoords="offset points",
        ha="left",
        va="top",
        fontsize=6.5,
        color=UNIFORM,
    )
    ax.annotate(
        f"now: {start:.0f}%",
        (0, start),
        xytext=(-7, -1),
        textcoords="offset points",
        ha="right",
        va="center",
        fontsize=6.5,
        color=INK,
    )
    k_low = example["gain_least_squares"]
    dot(ax, k_low, lowest, COST, size=4.6)
    ax.annotate(
        f"lowest average cost: coverage {lowest:.0f}%",
        (k_low, lowest),
        xytext=(0, -6),
        textcoords="offset points",
        ha="center",
        va="top",
        fontsize=6.5,
        color=COST,
    )
    for x, name in ((EXAMPLE_PLANTS[1], "B"), (EXAMPLE_PLANTS[0] + 0.28, "A")):
        ax.text(
            x,
            57,
            f"suits plant {name}",
            ha="center",
            va="bottom",
            fontsize=6.5,
            color=COVERAGE,
            linespacing=1.05,
        )
    save(fig, "landscape")


def figure_tug(example: dict) -> None:
    """Slide 3: each plant's share of the pull on the gain, per sampling law."""
    rows = (
        ("Uniform sampling", example["pulls_uniform"], UNIFORM, INK, "net step"),
        (
            "Frontier-weighted sampling",
            example["pulls_weighted"],
            TARGETED,
            COVERAGE,
            "the coverage\ngradient",
        ),
    )
    fig = new_figure(7.4, 3.9)
    ax = fig.add_axes([0.01, 0.11, 0.98, 0.87])
    ax.set_xlim(-1.85, 1.85)
    ax.set_ylim(-0.25, 2.55)
    ax.axis("off")
    ax.plot([0, 0], [-0.12, 2.02], color=AXIS, lw=0.6)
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
            color=INK,
            bbox={"facecolor": "white", "edgecolor": "none", "pad": 1.5},
        )
        for share, plant in zip(shares, "AB", strict=True):
            if abs(share) > 0.004:
                rounded_bar(ax, 0, share, y - half, y + half, color)
            side = 1 if share > 0 else -1
            ax.text(
                share + side * 0.03,
                y,
                f"plant {plant}: {100 * abs(share):.0f}%",
                ha="left" if side > 0 else "right",
                va="center",
                fontsize=6.5,
            )
        net = shares.sum()
        ax.annotate(
            "",
            xy=(net, y - 0.36),
            xytext=(0, y - 0.36),
            arrowprops={
                "arrowstyle": "-|>",
                "color": net_color,
                "lw": 1.0,
                "mutation_scale": 6,
            },
        )
        ax.text(
            net + np.sign(net) * 0.03,
            y - 0.36,
            net_label,
            ha="left" if net > 0 else "right",
            va="center",
            fontsize=6.5,
            color=net_color if net_color != INK else INK2,
        )
    fig.text(
        0.02, 0.02, "← gain moves toward plant B", ha="left", fontsize=6.5, color=INK2
    )
    fig.text(
        0.98, 0.02, "gain moves toward plant A →", ha="right", fontsize=6.5, color=INK2
    )
    save(fig, "tug")


def figure_radius(check: dict) -> None:
    """Slide 4: how short the guaranteed step is, on the random families."""
    logs = np.log10(check["ratios"])
    low, high = int(np.floor(logs.min())), int(np.ceil(logs.max()))
    edges = np.arange(low, high + 1e-9, 0.25)
    counts, _ = np.histogram(logs, bins=edges)
    fig = new_figure(5.5, 2.1)
    ax = fig.add_axes([0.15, 0.39, 0.805, 0.55])
    ax.set_xlim(low, high)
    ax.set_ylim(0, counts.max() * 1.3)
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    for left, count in zip(edges[:-1], counts, strict=True):
        if count:
            rounded_bar(
                ax,
                0,
                count,
                left + 0.02,
                left + 0.23,
                MUTED,
                horizontal=False,
                radius_pt=1.5,
            )
    ax.set_xticks(
        range(low, high + 1), [rf"$10^{{{v}}}$" for v in range(low, high + 1)]
    )
    ax.set_xlabel("guaranteed step ÷ true winning range", labelpad=1.5)
    ax.set_ylabel("families", labelpad=2)
    median = np.log10(check["ratio_median"])
    ax.axvline(median, color=INK, lw=0.7)
    ax.text(
        median + 0.08,
        counts.max() * 1.22,
        "median: " + f"${power_of_ten(check['ratio_median'], digits=1)}$",
        ha="left",
        va="center",
        fontsize=6.5,
    )
    save(fig, "radius")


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


def figure_cartpole(records: dict, counts: dict) -> None:
    """Slide 4: one cell, and the accepted region at the start and after
    the matched budget under each sampling law (all three seeds)."""
    width, height = 9.0, 4.15
    fig = new_figure(width, height)
    draw_cartpole(fig.add_axes([0.0, 1.15 / height, 2.0 / width, 2.3 / height]))
    fig.text(
        1.05 / width,
        0.72 / height,
        "one cell:\na pole length and\na start angle",
        ha="center",
        va="center",
        fontsize=6.5,
        color=INK2,
        linespacing=1.1,
    )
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
    map_width, map_height, bottom, pitch, first = 1.85, 2.35, 1.08, 2.2, 2.5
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
                "pole length →",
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
    x_line = 7.3 / width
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


def figure_angles(check: dict) -> None:
    """Backup: how far the uniform step points from the coverage gradient."""
    edges = np.arange(0, 181, 15)
    counts, _ = np.histogram(check["angles"], bins=edges)
    fig = new_figure(7.4, 4.3)
    ax = fig.add_axes([0.115, 0.20, 0.84, 0.72])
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
    ax.set_xlabel("uniform step: angle from the coverage gradient", labelpad=2)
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


def percent(value: float) -> str:
    """An acceptance rate in percent; values that would round to 100 keep a digit."""
    return f"{100 * value:.1f}" if 0.995 <= value < 1 else f"{100 * value:.0f}"


def write_numbers(example: dict, check: dict, records: dict, counts: dict) -> None:
    pulls_u = np.abs(example["pulls_uniform"])
    pulls_w = np.abs(example["pulls_weighted"])
    q25, q50, q75 = check["angle_quartiles"]
    macros = {
        # two-plant example
        "exPlantOne": f"{EXAMPLE_PLANTS[0]:g}",
        "exPlantTwo": f"{EXAMPLE_PLANTS[1]:g}",
        "exMove": f"{EXAMPLE_MOVE:g}",
        "exAcceptedOne": percent(example["p"][0]),
        "exAcceptedTwo": percent(example["p"][1]),
        "exUniAcceptedOne": percent(example["p_uniform"][0]),
        "exUniAcceptedTwo": percent(example["p_uniform"][1]),
        "exTarAcceptedOne": percent(example["p_targeted"][0]),
        "exTarAcceptedTwo": percent(example["p_targeted"][1]),
        "exWeightOne": f"{example['w'][0]:.2f}",
        "exWeightTwo": f"{example['w'][1]:.3f}",
        "exPullUniform": f"{pulls_u[1] / pulls_u[0]:.0f}",
        "exPullWeighted": f"{pulls_w[0] / pulls_w[1]:.0f}",
        "exCovStart": f"{100 * example['start']:.0f}",
        "exCovUniform": f"{100 * example['uniform']:.0f}",
        "exCovTargeted": f"{100 * example['targeted']:.0f}",
        "exDropPoints": f"{100 * (example['start'] - example['uniform']):.0f}",
        "exGainPoints": f"{100 * (example['targeted'] - example['start']):.0f}",
        "exGainLeastSquares": f"{example['gain_least_squares']:g}",
        "exCovLeastSquares": f"{100 * example['least_squares']:.0f}",
        "exRadius": f"{example['radius_k']:.4f}",
        "exRange": f"{example['range_k']:.2f}",
        "exLambdaFlip": f"{example['lambda_flip']:.2f}",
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
    assert abs(example["cosine"] + 1) < 1e-9, "the example is the anti-aligned case"
    counts = ppo_counts(records)
    check = run_check()
    figure_conditions(example)
    figure_ppo_grid(records)
    figure_hump(example)
    figure_landscape(example)
    figure_tug(example)
    figure_radius(check)
    figure_cartpole(records, counts)
    figure_ppo_run(records)
    figure_angles(check)
    write_numbers(example, check, records, counts)
    print(f"wrote {FIGS.relative_to(HERE)}/ and numbers.tex")
    print(
        f"check: {CHECK_FAMILIES} families, "
        f"gradient error {check['gradient_error']:.1e}, "
        f"{check['violations']} violations, {check['ended']} wins ended before "
        f"{CHECK_MAX_STEP:g}, median radius/range {check['ratio_median']:.1e}, "
        f"angle quartiles {np.round(check['angle_quartiles'], 1)}"
    )
    print(
        f"ppo at {PPO_MATCHED:,}: frontier {counts['frontier']}, "
        f"uniform {counts['uniform']}"
    )


if __name__ == "__main__":
    main()
