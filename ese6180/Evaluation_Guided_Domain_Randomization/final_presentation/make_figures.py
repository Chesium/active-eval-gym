"""Figures and numbers for the ESE 6180 final presentation.

    uv run --frozen --no-sync python \
        ese6180/Evaluation_Guided_Domain_Randomization/final_presentation/make_figures.py

Writes ``figs/*.pdf`` and ``numbers.tex`` (LaTeX macros for every computed
number on the slides). Nothing is trained or rolled out. The sources are:

* closed forms of the one-step contraction model
  (``Report_Sections/08_one_step_contraction.tex``), for the two-plant example;
* one seeded numerical check of that model on random plant families;
* the retained PPO record ``midterm_assets/ppo_loop_data.json``, for the map of
  the parent policy.

Numbers quoted from earlier studies are not computed here; they live in
``quoted.tex`` with their sources.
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
from matplotlib.colors import LinearSegmentedColormap  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402
from matplotlib.patches import Circle, PathPatch, Rectangle  # noqa: E402
from matplotlib.path import Path as MplPath  # noqa: E402

HERE = Path(__file__).resolve().parent
FIGS = HERE / "figs"
PPO_DATA = HERE.parent / "midterm_assets" / "ppo_loop_data.json"
PPO_PARENT = "cartpole_ppo_nominal_v1"

# One colour per training arm, on every slide and figure (main.tex uses the
# same hex values). Success rate is always the one-hue green ramp.
UNIFORM, TARGETED = "#2A78D6", "#EB6834"
SUCCESS_RAMP = ["#EEF5EE", "#B9DFB9", "#74C274", "#2F9E2F", "#007000", "#004D00"]
SUCCESS = "#007000"
INK, INK2, MUTED = "#0B0B0B", "#52514E", "#898781"
GRID, AXIS, FAIL_DOT = "#E1E0D9", "#C3C2B7", "#C3C2B7"
SUCCESS_MAP = LinearSegmentedColormap.from_list("success", SUCCESS_RAMP)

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


def success(family: Family, K: np.ndarray) -> np.ndarray:
    """Success rate of every plant-direction pair (Lemma onestep_closed)."""
    q = squared_gains(family, K)
    with np.errstate(divide="ignore"):
        return np.where(q > 0, -np.expm1(-family.c / np.maximum(q, 1e-300)), 1.0)


def weights(family: Family, K: np.ndarray) -> np.ndarray:
    """omega(p) = u^2 exp(-u) with u = c / gain^2 = -ln(1 - p)."""
    q = squared_gains(family, K)
    u = family.c / np.maximum(q, 1e-300)
    return np.where(q > 0, u * u * np.exp(-u), 0.0)


def coverage(family: Family, K: np.ndarray) -> float:
    return float(family.mu @ success(family, K).mean(axis=1))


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
    p = success(family, K)[:, 0]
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
# Figures
# ----------------------------------------------------------------------------
def figure_starts(example: dict) -> None:
    """Slide 1, model: Gaussian starts and each plant's accepted disc."""
    rng = np.random.default_rng(1)
    starts = rng.standard_normal((350, 2))  # in units of sigma
    radii = np.sqrt(2 * EXAMPLE_C) / np.abs(np.array(EXAMPLE_PLANTS))  # rho / gain
    width, height, side = 4.9, 2.9, 2.05
    fig = new_figure(width, height)
    for i, radius in enumerate(radii):
        ax = fig.add_axes([0.04 + 0.5 * i, 0.16, side / width, side / height])
        inside = np.hypot(*starts.T) <= radius
        ax.scatter(*starts[~inside].T, s=1.6, color=FAIL_DOT, linewidths=0)
        ax.add_patch(Circle((0, 0), radius, facecolor=SUCCESS, alpha=0.10, lw=0))
        ax.add_patch(
            Circle((0, 0), radius, facecolor="none", edgecolor=SUCCESS, lw=0.8)
        )
        ax.scatter(*starts[inside].T, s=1.6, color=SUCCESS, linewidths=0)
        ax.set_xlim(-3.3, 3.3)
        ax.set_ylim(-3.3, 3.3)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.text(
            0.5,
            1.02,
            f"plant {i + 1}",
            transform=ax.transAxes,
            ha="center",
            va="bottom",
            fontsize=6.5,
            color=INK2,
        )
        ax.text(
            0.5,
            -0.03,
            f"{100 * example['p'][i]:.0f}% succeed",
            transform=ax.transAxes,
            ha="center",
            va="top",
            fontsize=6.5,
        )
    save(fig, "starts")


def parse_condition(condition: str) -> tuple[int, float]:
    match = re.fullmatch(r"theta-([mp])(\d+)_length-p(\d+)(?:p(\d+))?", condition)
    if match is None:
        raise ValueError(f"Unrecognized condition: {condition}")
    sign, angle, whole, fraction = match.groups()
    return (-1 if sign == "m" else 1) * int(angle), float(f"{whole}.{fraction or 0}")


def ppo_parent() -> dict:
    """Recovery rate of the frozen parent policy on the 273-cell reference grid,
    and the cells its first training round targets (seed 0; the three seeds
    start from the same frontier)."""
    data = json.loads(PPO_DATA.read_text())
    reference = [parse_condition(c) for c in data["reference_conditions"]]
    angles = sorted({angle for angle, _ in reference})
    lengths = sorted({length for _, length in reference})
    record = data["reference"][PPO_PARENT]
    rate = np.zeros((len(lengths), len(angles)))
    for condition, count in record["recovery_counts"].items():
        angle, length = parse_condition(condition)
        rate[lengths.index(length), angles.index(angle)] = (
            count / record["episodes_per_condition"]
        )
    frontier = [parse_condition(c) for c in data["targets"]["0/0"]["frontier"]]
    return {
        "angles": angles,
        "lengths": lengths,
        "rate": rate,
        "accepted": rate >= data["acceptance_threshold"],
        "frontier": frontier,
        "episodes": record["episodes_per_condition"],
    }


def figure_ppo_map(parent: dict) -> None:
    """Slide 1, practice: what the parent PPO policy handles, and its frontier."""
    angles, lengths, rate = parent["angles"], parent["lengths"], parent["rate"]
    step = angles[1] - angles[0]
    x_edges = np.append(np.array(angles) - step / 2, angles[-1] + step / 2)
    y_edges = np.arange(len(lengths) + 1) - 0.5
    fig = new_figure(4.8, 2.9)
    ax = fig.add_axes([0.20, 0.25, 0.56, 0.60])
    mesh = ax.pcolormesh(
        x_edges,
        y_edges,
        rate,
        cmap=SUCCESS_MAP,
        vmin=0,
        vmax=1,
        edgecolors="white",
        linewidth=0.3,
    )
    padded = np.pad(parent["accepted"], 1)
    for row, column in np.argwhere(padded[:-1, :] != padded[1:, :]):
        ax.plot(x_edges[[column - 1, column]], [y_edges[row]] * 2, color=INK, lw=0.7)
    for row, column in np.argwhere(padded[:, :-1] != padded[:, 1:]):
        ax.plot([x_edges[column]] * 2, y_edges[[row - 1, row]], color=INK, lw=0.7)
    for angle, length in parent["frontier"]:
        row = lengths.index(length)
        ax.add_patch(
            Rectangle(
                (angle - step / 2, row - 0.5),
                step,
                1,
                facecolor="none",
                edgecolor=TARGETED,
                lw=1.1,
                zorder=4,
            )
        )
    ax.set_xlim(x_edges[0], x_edges[-1])
    ax.set_ylim(y_edges[0], y_edges[-1])
    ax.set_xticks([-50, 0, 50])
    shown = [0.02, 0.1, 0.5, 3.0]
    ax.set_yticks([lengths.index(v) for v in shown], [f"{v:g}" for v in shown])
    ax.set_xlabel("initial angle (deg)", labelpad=1)
    ax.set_ylabel("pole half-length (m)", labelpad=2)
    ax.tick_params(length=0)
    for spine in ax.spines.values():
        spine.set_visible(False)
    bar = fig.add_axes([0.80, 0.25, 0.03, 0.60])
    fig.colorbar(mesh, cax=bar, ticks=[0, 1])
    bar.set_yticklabels(["0%", "100%"])
    bar.tick_params(length=0, pad=1.5)
    fig.text(
        0.99, 0.99, "recovery rate", ha="right", va="top", fontsize=6.5, color=INK2
    )
    for spine in bar.spines.values():
        spine.set_visible(False)
    save(fig, "ppo_map")


def figure_hump(example: dict) -> None:
    """Slide 2: the coverage weight omega(p) of a condition's success rate."""
    p = np.linspace(0, 1, 2001)
    with np.errstate(divide="ignore", invalid="ignore"):
        omega = np.where(p < 1, (1 - p) * np.log1p(-np.minimum(p, 1 - 1e-12)) ** 2, 0)
    fig = new_figure(7.4, 5.0)
    left, right = 0.135, 0.955
    ax = fig.add_axes([left, 0.37, right - left, 0.61])
    ax.fill_between(p, omega, color=TARGETED, alpha=0.10, lw=0)
    ax.plot(p, omega, color=TARGETED, lw=1.5, solid_capstyle="round")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 0.76)
    ax.set_yticks([0, 0.2, 0.4, 0.6])
    ax.set_xticks([0, 0.25, 0.5, 0.75, 1], ["0%", "25%", "50%", "75%", "100%"])
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    ax.set_ylabel("weight on the condition", labelpad=3)
    ax.tick_params(axis="x", pad=6)
    for k in (1, 0):  # plant 2 (far) first, at the left
        dot(ax, example["p"][k], example["w"][k], TARGETED)
    ax.annotate(
        f"plant 1: succeeds {100 * example['p'][0]:.0f}% of the time\n"
        f"weight {example['w'][0]:.2f}, the peak",
        (example["p"][0], example["w"][0]),
        xytext=(-6, 6),
        textcoords="offset points",
        ha="right",
        va="bottom",
        fontsize=6.5,
    )
    ax.annotate(
        f"plant 2: succeeds {100 * example['p'][1]:.0f}%\nweight {example['w'][1]:.3f}",
        (example["p"][1], example["w"][1]),
        xytext=(7, 16),
        textcoords="offset points",
        ha="left",
        va="bottom",
        fontsize=6.5,
        arrowprops={"arrowstyle": "-", "color": MUTED, "lw": 0.5, "shrinkB": 3},
    )
    # The success-rate strip: the same ramp as the maps on slide 1.
    strip = fig.add_axes([left, 0.338, right - left, 0.022])
    strip.imshow(
        np.linspace(0, 1, 256)[None, :],
        aspect="auto",
        cmap=SUCCESS_MAP,
        extent=(0, 1, 0, 1),
    )
    strip.axis("off")
    fig.text(
        (left + right) / 2,
        0.205,
        "success rate of the condition",
        ha="center",
        color=INK2,
    )
    for x, align, text in (
        (left, "left", "never succeeds:\na small step cannot rescue it"),
        (right, "right", "always succeeds:\nnothing left to gain"),
    ):
        fig.text(x, 0.015, text, ha=align, va="bottom", fontsize=6.5, color=INK)
    save(fig, "hump")


def figure_tug(example: dict) -> None:
    """Slide 3: each plant's share of the pull on the gain, per sampling law."""
    rows = (
        ("Uniform sampling", example["pulls_uniform"], UNIFORM),
        ("Hump weights = coverage gradient", example["pulls_weighted"], TARGETED),
    )
    fig = new_figure(7.4, 3.9)
    ax = fig.add_axes([0.01, 0.11, 0.98, 0.87])
    ax.set_xlim(-1.85, 1.85)
    ax.set_ylim(-0.25, 2.55)
    ax.axis("off")
    ax.plot([0, 0], [-0.12, 2.02], color=AXIS, lw=0.6)
    half = 0.17
    for row, (label, pulls, color) in enumerate(rows):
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
        for share, plant in zip(shares, (1, 2), strict=True):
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
                "color": INK,
                "lw": 0.9,
                "mutation_scale": 6,
            },
        )
        ax.text(
            net + np.sign(net) * 0.03,
            y - 0.36,
            "net step",
            ha="left" if net > 0 else "right",
            va="center",
            fontsize=6.5,
            color=INK2,
        )
    fig.text(
        0.02, 0.02, "← gain moves toward plant 2", ha="left", fontsize=6.5, color=INK2
    )
    fig.text(
        0.98, 0.02, "gain moves toward plant 1 →", ha="right", fontsize=6.5, color=INK2
    )
    save(fig, "tug")


def figure_step(example: dict) -> None:
    """Slide 4: coverage after a move of the gain, for both arms."""
    family, eye = example_family(), np.eye(2)
    sign = example["sign_targeted"]
    moves = np.linspace(0, 2.0, 401)
    targeted = np.array([coverage(family, sign * m * eye) for m in moves])
    uniform = np.array([coverage(family, -sign * m * eye) for m in moves])
    fig = new_figure(6.9, 4.6)
    ax = fig.add_axes([0.155, 0.185, 0.815, 0.70])
    ax.axhline(100 * example["start"], color=AXIS, lw=0.6)
    ax.plot(moves, 100 * uniform, color=UNIFORM, lw=1.5, solid_capstyle="round")
    ax.plot(moves, 100 * targeted, color=TARGETED, lw=1.5, solid_capstyle="round")
    ax.set_xlim(0, 2.0)
    ax.set_ylim(0, 60)
    ax.set_yticks([0, 20, 40, 60], ["0%", "20%", "40%", "60%"])
    ax.set_xticks([0, 0.5, 1.0, 1.5, 2.0])
    ax.grid(axis="y")
    ax.set_axisbelow(True)
    ax.set_xlabel("size of the move of the gain", labelpad=2)
    ax.set_ylabel("coverage after the move", labelpad=2)
    for value, color, text, offset in (
        (example["targeted"], TARGETED, f"{100 * example['targeted']:.0f}%", (0, 6)),
        (example["uniform"], UNIFORM, f"{100 * example['uniform']:.0f}%", (0, -6)),
    ):
        dot(ax, EXAMPLE_MOVE, 100 * value, color)
        ax.annotate(
            text,
            (EXAMPLE_MOVE, 100 * value),
            xytext=offset,
            textcoords="offset points",
            ha="center",
            va="bottom" if offset[1] > 0 else "top",
            fontsize=6.5,
        )
    crossing = example["range_k"]
    level = 100 * coverage(family, sign * crossing * eye)
    dot(ax, crossing, level, INK2, size=4.5)
    ax.annotate(
        f"uniform catches up\nat {crossing:.2f}",
        (crossing, level),
        xytext=(0, 9),
        textcoords="offset points",
        ha="center",
        va="bottom",
        fontsize=6.5,
    )
    ax.annotate(
        f"start: {100 * example['start']:.0f}%",
        (2.0, 100 * example["start"]),
        xytext=(-2, 2),
        textcoords="offset points",
        ha="right",
        va="bottom",
        fontsize=6.5,
        color=INK2,
    )
    ax.annotate(
        f"theorem guarantees\nmoves below {example['radius_k']:.4f}",
        (0, 100 * example["start"]),
        xytext=(6, -57),
        textcoords="offset points",
        ha="left",
        va="center",
        fontsize=6.5,
        arrowprops={
            "arrowstyle": "-",
            "color": MUTED,
            "lw": 0.5,
            "shrinkB": 2,
            "relpos": (0.0, 1.0),
        },
    )
    fig.legend(
        handles=[
            Line2D([], [], color=TARGETED, lw=1.5, label="boundary-targeted step"),
            Line2D([], [], color=UNIFORM, lw=1.5, label="uniform step"),
        ],
        loc="upper left",
        bbox_to_anchor=(0.15, 1.0),
        ncols=2,
        frameon=False,
        handlelength=1.4,
        columnspacing=1.4,
        handletextpad=0.5,
        borderaxespad=0,
    )
    save(fig, "step")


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


def write_numbers(example: dict, check: dict, parent: dict) -> None:
    pulls_u = np.abs(example["pulls_uniform"])
    pulls_w = np.abs(example["pulls_weighted"])
    q25, q50, q75 = check["angle_quartiles"]
    macros = {
        # two-plant example
        "exPlantOne": f"{EXAMPLE_PLANTS[0]:g}",
        "exPlantTwo": f"{EXAMPLE_PLANTS[1]:g}",
        "exMove": f"{EXAMPLE_MOVE:g}",
        "exSuccessOne": f"{100 * example['p'][0]:.0f}",
        "exSuccessTwo": f"{100 * example['p'][1]:.0f}",
        "exWeightOne": f"{example['w'][0]:.2f}",
        "exWeightTwo": f"{example['w'][1]:.3f}",
        "exPullUniform": f"{pulls_u[1] / pulls_u[0]:.0f}",
        "exPullWeighted": f"{pulls_w[0] / pulls_w[1]:.0f}",
        "exCovStart": f"{100 * example['start']:.0f}",
        "exCovUniform": f"{100 * example['uniform']:.0f}",
        "exCovTargeted": f"{100 * example['targeted']:.0f}",
        "exDropPoints": f"{100 * (example['start'] - example['uniform']):.0f}",
        "exGainPoints": f"{100 * (example['targeted'] - example['start']):.0f}",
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
        # parent PPO policy (midterm_assets/ppo_loop_data.json)
        "ppoCells": f"{parent['rate'].size}",
        "ppoParentCells": f"{int(parent['accepted'].sum())}",
        "ppoFrontierCells": f"{len(parent['frontier'])}",
        "ppoEpisodes": f"{parent['episodes']}",
    }
    lines = ["% Generated by make_figures.py; do not edit."]
    lines += [rf"\newcommand{{\{name}}}{{{value}}}" for name, value in macros.items()]
    (HERE / "numbers.tex").write_text("\n".join(lines) + "\n")


def main() -> None:
    style()
    example, parent = example_numbers(), ppo_parent()
    assert abs(example["cosine"] + 1) < 1e-9, "the example is the anti-aligned case"
    check = run_check()
    figure_starts(example)
    figure_ppo_map(parent)
    figure_hump(example)
    figure_tug(example)
    figure_step(example)
    figure_angles(check)
    write_numbers(example, check, parent)
    print(f"wrote {FIGS.relative_to(HERE)}/ and numbers.tex")
    print(
        f"check: {CHECK_FAMILIES} families, "
        f"gradient error {check['gradient_error']:.1e}, "
        f"{check['violations']} violations, {check['ended']} wins ended before "
        f"{CHECK_MAX_STEP:g}, median radius/range {check['ratio_median']:.1e}, "
        f"angle quartiles {np.round(check['angle_quartiles'], 1)}"
    )


if __name__ == "__main__":
    main()
