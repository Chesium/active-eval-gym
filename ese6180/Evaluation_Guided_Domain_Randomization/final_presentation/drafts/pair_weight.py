"""Draft figure, not used by the slides: the weight of each plant-direction pair.

    uv run --frozen --no-sync python \
        ese6180/Evaluation_Guided_Domain_Randomization/final_presentation/drafts/pair_weight.py

Writes ``drafts/pair_weight.pdf`` and prints the numbers behind it. Nothing is
trained or rolled out; everything is the closed form of the one-step
contraction model (``Report_Sections/08_one_step_contraction.tex``).

Two plants whose one-step gain depends on the start direction. For each plant:

* a cloud of Gaussian starts ``N(0, sigma^2 I)``, the start law that defines
  coverage, each coloured by the cost of that single condition,
  ``J = ||G x0||^2``;
* the accepted region ``J <= h`` (a filled ellipse, drawn over the dots);
* a polar "antenna pattern", drawn under the dots as rays from the origin
  with a dashed envelope: the ray in the direction ``x_hat`` has the length
  of the weight ``omega(p)`` of the pair (plant, ``x_hat``), where ``p`` is
  the pair's acceptance rate. Up to one constant, that length is how often
  the targeted law ``q_star`` samples the pair.

Both patterns use one scale: the largest possible weight, ``4 exp(-2)``, has
length ``PATTERN_SCALE`` (in sigma). A pair has that weight exactly when its
boundary sits at radius ``2 sigma``.

The dots use a red-yellow-green ramp (high cost, threshold, low cost), which
is specific to this draft; the deck's own figures colour cost in green. The
ramp is S-shaped in the log cost (``cost_shade``): the hue changes fastest at
the threshold. Draw order, bottom to top: rays and envelope, dots, accepted
region.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import make_figures as mf  # noqa: E402
from matplotlib.colors import LinearSegmentedColormap  # noqa: E402

# Units: sigma = 1. As in the deck's example rho = sigma, so h = rho^2 = 1 and
# c = rho^2 / (2 sigma^2) = 0.5.
THRESHOLD = 1.0
C = THRESHOLD / 2
# Closed loop G = A - K at the current gain: one step multiplies the start by
# ``easy`` along the direction at ``angle_deg`` and by ``hard`` across it.
PLANTS = (
    {
        "name": "A",
        "easy": 0.3,
        "hard": 0.9,
        "angle_deg": 25.0,
        "note": "Most weight in between: little\n"
        "along the long axis, where\n"
        "almost every start is accepted.",
    },
    {
        "name": "B",
        "easy": 0.7,
        "hard": 1.3,
        "angle_deg": -35.0,
        "note": "A harder plant: less weight,\n"
        "most of it on the directions\n"
        "it can almost handle.",
    },
)
STARTS = 700  # dots per plant
SEED = 1
OMEGA_MAX = 4 * np.exp(-2)  # the largest value of omega, at p = 1 - exp(-2)
PATTERN_SCALE = 2.5  # drawn length, in sigma, of the largest possible weight
LIMIT = 3.75  # half-width of each panel, in sigma
RAYS = 36  # rays drawn per plant (the pattern itself is continuous)
ACCEPTED_ALPHA = 0.26
PATTERN_COLOR = mf.INK  # rays and dashed envelope of the weight pattern
DOT_ALPHA = 0.7  # so that the rays underneath show through the dots
SPAN = 1.5  # colour range: cost within 10^(+-SPAN) of the threshold
STEEPNESS = 2.0  # of the S-shaped colour ramp, per decade of cost
# Low cost, cost at the threshold, high cost.
COST_MAP = LinearSegmentedColormap.from_list(
    "cost_traffic", ["#1F9D1F", "#F2C200", "#D7261E"]
)


def cost_shade(level: np.ndarray) -> np.ndarray:
    """Position on the colour ramp, in [0, 1], of a cost ``10**level`` times the
    threshold. S-shaped in the log cost: the hue changes fastest at the
    threshold (0.5, yellow), and costs well below or above it stay green or red.
    """
    level = np.clip(level, -SPAN, SPAN)
    return 0.5 + 0.5 * np.tanh(STEEPNESS * level) / np.tanh(STEEPNESS * SPAN)


def closed_loop(plant: dict) -> np.ndarray:
    a = np.deg2rad(plant["angle_deg"])
    R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
    return R @ np.diag([plant["easy"], plant["hard"]]) @ R.T


def pair_quantities(G: np.ndarray, angles: np.ndarray) -> dict:
    """Per direction: squared gain, acceptance rate, weight, threshold radius."""
    dirs = np.stack([np.cos(angles), np.sin(angles)], axis=1)
    gain2 = ((dirs @ G.T) ** 2).sum(axis=1)
    u = C / gain2
    return {
        "dirs": dirs,
        "p": -np.expm1(-u),
        "omega": u * u * np.exp(-u),
        "radius": np.sqrt(THRESHOLD / gain2),
    }


def main() -> None:
    mf.style()
    rng = np.random.default_rng(SEED)
    angles = np.linspace(0, 2 * np.pi, 1441)
    width, height = 12.6, 6.1
    side, gap, left, bottom = 4.3, 0.3, 0.1, 1.0
    key_left = left + 2 * side + gap + 0.25  # the key column, right of the panels
    fig = mf.new_figure(width, height)
    shares = []
    for i, plant in enumerate(PLANTS):
        G = closed_loop(plant)
        q = pair_quantities(G, angles)
        shares.append(q["omega"][:-1].mean())
        x0 = left + i * (side + gap)
        ax = fig.add_axes([x0 / width, bottom / height, side / width, side / height])

        # 1. the starts that define coverage, coloured by their own cost
        starts = rng.standard_normal((STARTS, 2))
        cost = ((starts @ G.T) ** 2).sum(axis=1)
        level = np.log10(cost / THRESHOLD)
        ax.scatter(
            *starts.T,
            c=cost_shade(level),
            cmap=COST_MAP,
            vmin=0,
            vmax=1,
            s=3.2,
            alpha=DOT_ALPHA,
            linewidths=0,
            zorder=3,
        )

        # 2. the accepted region J <= h
        boundary = q["dirs"] * q["radius"][:, None]
        ax.fill(*boundary.T, color=mf.COVERAGE, alpha=ACCEPTED_ALPHA, lw=0, zorder=4)

        # 3. the antenna pattern: one ray per pair (plant, direction), as long
        #    as the pair's weight, and the dashed envelope of all of them
        pattern = q["dirs"] * (PATTERN_SCALE * q["omega"] / OMEGA_MAX)[:, None]
        step = (len(angles) - 1) // RAYS
        for tip in pattern[:-1:step]:
            ax.plot(
                [0, tip[0]],
                [0, tip[1]],
                color=PATTERN_COLOR,
                lw=0.45,
                solid_capstyle="round",
                zorder=1,
            )
        ax.plot(
            *pattern.T,
            color=PATTERN_COLOR,
            lw=1.0,
            ls=(0, (3.2, 1.8)),
            zorder=2,
        )

        ax.set_xlim(-LIMIT, LIMIT)
        ax.set_ylim(-LIMIT, LIMIT)
        ax.set_aspect("equal")
        ax.axis("off")

        centre = (x0 + side / 2) / width
        accepted = 100 * q["p"][:-1].mean()
        fig.text(
            centre,
            (bottom + side + 0.33) / height,
            f"plant {plant['name']}: {accepted:.0f}% accepted",
            ha="center",
            va="bottom",
            fontsize=7.5,
            fontweight="bold",
        )
        fig.text(
            centre,
            (bottom + side + 0.02) / height,
            f"one-step gain: {plant['easy']:g} to {plant['hard']:g}, by direction",
            ha="center",
            va="bottom",
            fontsize=6.5,
            color=mf.INK2,
        )
        fig.text(
            centre,
            (bottom - 0.02) / height,
            plant["note"],
            ha="center",
            va="top",
            fontsize=6.5,
            linespacing=1.25,
        )

        low, high = q["p"].min(), q["p"].max()
        print(
            f"plant {plant['name']}: accepted {accepted:.1f}%, pair acceptance rate "
            f"{100 * low:.1f}% to {100 * high:.1f}%, weight "
            f"{q['omega'].min():.4f} to {q['omega'].max():.4f} (largest possible "
            f"{OMEGA_MAX:.4f}), boundary radius {q['radius'].min():.2f} to "
            f"{q['radius'].max():.2f} sigma"
        )

    total = sum(shares)
    for plant, share in zip(PLANTS, shares, strict=True):
        print(
            f"plant {plant['name']}: {100 * share / total:.1f}% of the targeted samples"
        )

    # key column
    def key_text(y_cm: float, text: str, x_cm: float = 0.55, **kwargs) -> None:
        fig.text(
            (key_left + x_cm) / width,
            y_cm / height,
            text,
            ha="left",
            va="top",
            fontsize=6.5,
            linespacing=1.25,
            **kwargs,
        )

    def key_axes(y_cm: float, height_cm: float = 0.3):
        ax = fig.add_axes(
            [
                key_left / width,
                (y_cm - height_cm) / height,
                0.42 / width,
                height_cm / height,
            ]
        )
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.axis("off")
        return ax

    top = bottom + side
    key_text(top, "Dots: Gaussian starts,\ncoloured by their cost", x_cm=0)
    bar_width = 2.6
    bar = fig.add_axes(
        [key_left / width, (top - 0.95) / height, bar_width / width, 0.085 / height]
    )
    bar.imshow(
        cost_shade(np.linspace(-SPAN, SPAN, 256))[None, :],
        aspect="auto",
        cmap=COST_MAP,
        vmin=0,
        vmax=1,
        extent=(-SPAN, SPAN, 0, 1),
    )
    bar.axvline(0, color=mf.COVERAGE, lw=1.2)
    bar.axis("off")
    for x, align, text, color in (
        (0, "left", "low", mf.INK2),
        (bar_width / 2, "center", "threshold", mf.COVERAGE),
        (bar_width, "right", "high", mf.INK2),
    ):
        fig.text(
            (key_left + x) / width,
            (top - 1.0) / height,
            text,
            ha=align,
            va="top",
            fontsize=6.5,
            color=color,
        )

    y = top - 1.75
    key_axes(y).fill(
        [0.05, 0.95, 0.95, 0.05],
        [0.1, 0.1, 0.9, 0.9],
        color=mf.COVERAGE,
        alpha=ACCEPTED_ALPHA,
        lw=0,
    )
    key_text(y, "Accepted starts: cost\nbelow the threshold")

    y = top - 2.65
    ax = key_axes(y, height_cm=0.42)
    fan = np.deg2rad(np.linspace(8, 82, 5))
    tips = np.stack([0.95 * np.cos(fan), 0.95 * np.sin(fan)], axis=1)
    for tip in tips:
        ax.plot([0.03, tip[0]], [0.03, tip[1]], color=PATTERN_COLOR, lw=0.35)
    arc = np.deg2rad(np.linspace(0, 90, 40))
    ax.plot(
        0.95 * np.cos(arc),
        0.95 * np.sin(arc),
        color=PATTERN_COLOR,
        lw=1.0,
        ls=(0, (3.2, 1.8)),
    )
    key_text(
        y,
        "Each ray: one pair\n(plant, direction).\n"
        "Its length: the pair's\nweight, how often\n"
        "targeted training\nsamples it. Same\nscale for both plants.",
    )

    out = HERE / "pair_weight.pdf"
    fig.savefig(
        out,
        metadata={"Author": "Shimin Chen", "CreationDate": None, "ModDate": None},
    )
    print(f"wrote {out.relative_to(HERE.parent)}")


if __name__ == "__main__":
    main()
