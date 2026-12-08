#!/usr/bin/env python3
"""Figures, tables and numbers that only the final report uses.

Run with the repository's uv environment, from any directory:

    uv run python ese6180/Evaluation_Guided_Domain_Randomization/final_report/make_report_figures.py

It writes, all under ``final_report/``:

- ``figs/ppo_grid.pdf``, ``figs/step_bound.pdf``, ``figs/start_laws.pdf``: the presentation's
  figures with report wording (pole half-length; "ray" for "pair"; no slide reference).
  ``\\graphicspath`` in final_report.tex searches ``final_report/figs/`` first.
- ``figs/ppo_record.pdf``: CartPole learning curves (accepted cells and starting cells kept).
- ``figs/ppo_shapes.pdf``: CartPole 2D coverage-shape comparison (uniform vs. targeted across
  key budgets, all three seeds, with the parent contour and nominal cell marked).
- ``figs/ppo_loop_full.pdf``: Appendix E interleaved targeted loop (accepted sets and refreshed
  frontiers across all ten rounds to 256,000 transitions).
- ``figs/lq_families.pdf``: Multi-step LQ targeting advantage by plant-family type (from
  ``midterm_assets/figure_provenance.json``).
- ``tables/ppo_record_rows.tex``, ``tables/ppo_later_rows.tex``: the rows of the two tables in
  Appendix E.
- ``numbers_report.tex``: report-only numbers, as LaTeX macros.

Inputs are the retained records only. It trains nothing and collects no rollouts:

- ``final_presentation/data/ppo_v4_pilot.json`` and ``midterm_assets/ppo_loop_data.json``
  (the v4 arms to 102,400 and the targeted v5 runs to 256,000), read through make_figures.py;
- ``data/ppo_later_studies.json``: compact rows of the later targeted studies. Rebuild it from
  the study summaries on the PPO machine with ``--extract-later``;
- ``data/ppo_uniform_long.json`` (optional): the uniform continuation to 256,000. Without it the
  uniform arm stops at 102,400 in the figure and the table.

The presentation's figure code is reused unchanged: this script imports make_figures.py and
overrides only its output folder and its four label constants.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
EGDR = HERE.parent
REPO = EGDR.parents[1]
sys.path.insert(0, str(EGDR / "final_presentation"))

import make_figures as mf  # noqa: E402
from matplotlib.colors import ListedColormap  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402
from matplotlib.patches import Patch  # noqa: E402

FIGS = HERE / "figs"
TABLES = HERE / "tables"
LATER_JSON = HERE / "data" / "ppo_later_studies.json"
UNIFORM_LONG_JSON = HERE / "data" / "ppo_uniform_long.json"
UNIFORM_DEFICIT_JSON = HERE / "data" / "ppo_uniform_deficit.json"
MIDTERM_PROVENANCE_JSON = EGDR / "midterm_assets" / "figure_provenance.json"
ARTIFACTS = REPO / "artifacts" / "experiments"

BUDGETS = tuple(25_600 * k for k in range(1, 11))  # every checkpoint, to 256,000
NOMINAL_CELL = (0, 0.5)  # start angle (degrees), pole half-length (m)

# Later targeted studies, in the order of the Appendix E table: (study id, row label, kind).
# "fixed": evaluated only at some budgets (missing = not evaluated); "adaptive": every budget
# until a seed collapses and stops (missing = not run).
LATER_STUDIES = (
    ("cartpole-ppo-boundary-v4-long", "v4-long, fixed frontier", "fixed"),
    ("cartpole-ppo-boundary-v6-deficit", "v6, deficit", "adaptive"),
    ("cartpole-ppo-boundary-v6-retention", "v6, retention", "adaptive"),
    ("cartpole-ppo-boundary-v6-deficit-retention", "v6, deficit + retention", "adaptive"),
    ("cartpole-ppo-boundary-v7-phased", "v7, phased deficit", "adaptive"),
    ("cartpole-ppo-boundary-v8-kl", r"v8, \texttt{target\_kl}", "adaptive"),
    ("cartpole-ppo-boundary-v7-uniform", "v7 settings, uniform", "adaptive"),
)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def thousands(n: int) -> str:
    """A transition count as LaTeX, e.g. 153{,}600."""
    return f"{n:,}".replace(",", "{,}")


def per_seed(values) -> str:
    return "/".join(str(v) for v in values)


# ----------------------------------------------------------------------------
# Later studies: extraction (PPO machine) and loading (anywhere)
# ----------------------------------------------------------------------------
def extract_later() -> None:
    """Write data/ppo_later_studies.json from the studies' summary files."""
    studies = []
    for study_id, label, kind in LATER_STUDIES:
        if kind == "fixed":
            path = ARTIFACTS / study_id / "long-run" / "summary.json"
        else:
            path = ARTIFACTS / study_id / "analysis" / "summary.json"
        summary = json.loads(path.read_text())
        rows = [
            {
                "replicate": r["replicate_id"],
                "transitions": r["transitions"],
                "accepted": r["accepted"],
                "kept": r["retained_parent"],
            }
            for r in summary["rows"]
        ]
        studies.append(
            {
                "study_id": study_id,
                "label": label,
                "kind": kind,
                "source": str(path.relative_to(REPO)),
                "source_sha256": sha256(path),
                "rows": rows,
                "seed_accounting": summary.get("seed_accounting"),
            }
        )
    record = {
        "schema_version": 1,
        "status": "development pilots, three seeds each; descriptive, not confirmatory",
        "note": "rows copied from each study's summary; kept = starting (parent) cells still accepted",
        "studies": studies,
    }
    LATER_JSON.parent.mkdir(exist_ok=True)
    LATER_JSON.write_text(json.dumps(record, indent=1) + "\n")
    print(f"wrote {LATER_JSON.relative_to(EGDR)}")


def load_later() -> list[dict]:
    return json.loads(LATER_JSON.read_text())["studies"]


def load_uniform_long():
    """Rows of the uniform continuation, keyed (seed, transitions) -> (accepted, kept), or
    None when the study has not been extracted. Only rows past the matched budget are used;
    the earlier ones must equal v4's (gate G2), which is asserted here."""
    if not UNIFORM_LONG_JSON.exists():
        return None
    record = json.loads(UNIFORM_LONG_JSON.read_text())
    rows = {}
    for r in record["rows"]:
        seed = r.get("replicate", r.get("replicate_id"))
        kept = r.get("kept", r.get("retained", r.get("retained_parent")))
        rows[seed, r["transitions"]] = (r["accepted"], kept)
    return {"rows": rows, "record": record}


# ----------------------------------------------------------------------------
# Counts per arm, seed and budget
# ----------------------------------------------------------------------------
def arm_counts(records: dict, uniform_long) -> dict:
    """(arm, seed, transitions) -> (accepted, kept) for every arm in the record."""
    parent, rows = records["parent"], records["pilot_rows"]
    counts = {}
    for (arm, seed, budget), row in rows.items():
        counts[arm, seed, budget] = (row["accepted"], row["retained"])
    for (seed, budget), cells in records["frontier"].items():
        counts["targeted", seed, budget] = (len(cells), len(cells & parent))
    if uniform_long is not None:
        for (seed, budget), value in uniform_long["rows"].items():
            if budget <= mf.PPO_MATCHED:
                assert counts["background", seed, budget] == tuple(value), (
                    f"uniform-long does not reproduce v4 at seed {seed}, {budget} (gate G2)"
                )
            else:
                counts["uniform_long", seed, budget] = tuple(value)
    return counts


# ----------------------------------------------------------------------------
# Figure 4
# ----------------------------------------------------------------------------
def figure_ppo_record(records: dict, counts: dict, has_long: bool) -> None:
    """Accepted cells, and starting cells kept, per seed against transitions: the targeted
    runs to 256,000; the uniform runs to 102,400, and their continuation, dashed, if run."""
    seeds, parent = mf.PPO_SEEDS, len(records["parent"])
    v4_budgets = [b for b in records["pilot_budgets"]]
    tar_budgets = records["budgets"]
    long_budgets = [b for b in BUDGETS if b > mf.PPO_MATCHED]

    def series(arm, budgets, index, seed, start=True):
        values = [counts[arm, seed, b][index] for b in budgets]
        return ([0, *budgets], [parent, *values]) if start else (budgets, values)

    fig = mf.new_figure(14.0, 3.85)
    panels = (
        ("cells accepted (of 273)", 0, [0, 30, 60, 90], 0.065),
        ("starting cells kept (of 28)", 1, [0, 10, 20, 28], 0.565),
    )
    style = dict(
        lw=1.1,
        marker="o",
        markersize=2.6,
        markeredgecolor="white",
        markeredgewidth=0.5,
        solid_capstyle="round",
        clip_on=False,
    )
    for ylabel, index, ticks, x0 in panels:
        ax = fig.add_axes([x0, 0.21, 0.405, 0.58])
        ax.axvline(mf.PPO_MATCHED / 1000, color=mf.AXIS, lw=0.6, zorder=0)
        for seed in seeds:
            xs, ys = series("targeted", tar_budgets, index, seed)
            ax.plot(np.array(xs) / 1000, ys, color=mf.TARGETED, **style)
            xs, ys = series("background", v4_budgets, index, seed)
            ax.plot(np.array(xs) / 1000, ys, color=mf.UNIFORM, **style)
            if has_long:
                budgets = [mf.PPO_MATCHED, *long_budgets]
                ys = [counts["background", seed, mf.PPO_MATCHED][index]] + [
                    counts["uniform_long", seed, b][index] for b in long_budgets
                ]
                ax.plot(
                    np.array(budgets) / 1000,
                    ys,
                    color=mf.UNIFORM,
                    linestyle=(0, (3, 1.6)),
                    **{**style, "marker": "o"},
                )
        ax.set_xlim(0, BUDGETS[-1] / 1000)
        ax.set_ylim(0, ticks[-1] * 1.04)
        ax.set_yticks(ticks)
        ax.set_xticks([0, 51.2, 102.4, 153.6, 204.8, 256.0])
        ax.set_xticklabels(["0", "51", "102", "154", "205", "256"])
        ax.grid(axis="y")
        ax.set_axisbelow(True)
        ax.set_xlabel("additional PPO transitions (thousands)", labelpad=2)
        ax.set_ylabel(ylabel, labelpad=2)
        ax.text(
            mf.PPO_MATCHED / 1000,
            ticks[-1] * 1.06,
            "matched budget",
            fontsize=6,
            color=mf.MUTED,
            ha="center",
            va="bottom",
            clip_on=False,
        )
    handles = [
        Line2D([], [], color=mf.TARGETED, lw=1.3, label="targeted (refreshed frontier)"),
        Line2D([], [], color=mf.UNIFORM, lw=1.3, label="uniform"),
    ]
    if has_long:
        handles.append(
            Line2D(
                [],
                [],
                color=mf.UNIFORM,
                lw=1.3,
                linestyle=(0, (3, 1.6)),
                label="uniform (continued)",
            )
        )
    fig.legend(
        handles=handles,
        loc="upper left",
        bbox_to_anchor=(0.065, 0.995),
        ncols=len(handles),
        frameon=False,
        handlelength=2.0,
        columnspacing=1.8,
        handletextpad=0.5,
        borderaxespad=0,
    )
    mf.save(fig, "ppo_record")


# ----------------------------------------------------------------------------
# CartPole 2D coverage-shape figures (Uniform vs. Targeted, and full targeted loop)
# ----------------------------------------------------------------------------
def _grid_geometry(conditions: list[str]):
    parsed = [mf.parse_condition(c) for c in conditions]
    angles = sorted({a for a, _ in parsed})
    lengths = sorted({l for _, l in parsed})
    step = angles[1] - angles[0]
    x_edges = np.append(np.array(angles) - step / 2, angles[-1] + step / 2)
    y_edges = np.arange(len(lengths) + 1) - 0.5
    return angles, lengths, x_edges, y_edges


def _cells_to_mask(cells, angles: list[int], lengths: list[float]) -> np.ndarray:
    mask = np.zeros((len(lengths), len(angles)), dtype=bool)
    for c in cells:
        angle, length = mf.parse_condition(c) if isinstance(c, str) else c
        mask[lengths.index(length), angles.index(angle)] = True
    return mask


def _draw_outline(
    ax, mask: np.ndarray, x_edges: np.ndarray, y_edges: np.ndarray, color: str, lw: float = 0.75
) -> None:
    padded = np.pad(mask, 1)
    for row, col in np.argwhere(padded[:-1, :] != padded[1:, :]):
        y = y_edges[row]
        ax.plot(
            x_edges[[col - 1, col]],
            [y, y],
            color=color,
            lw=lw,
            solid_capstyle="projecting",
            zorder=4,
        )
    for row, col in np.argwhere(padded[:, :-1] != padded[:, 1:]):
        x = x_edges[col]
        ax.plot(
            [x, x],
            y_edges[[row - 1, row]],
            color=color,
            lw=lw,
            solid_capstyle="projecting",
            zorder=4,
        )


def _draw_nominal_marker(ax, lengths: list[float]) -> None:
    nom_y = lengths.index(NOMINAL_CELL[1])
    nom_x = NOMINAL_CELL[0]
    ax.plot(
        nom_x,
        nom_y,
        marker="+",
        markersize=3.6,
        markeredgewidth=1.15,
        color="white",
        zorder=5,
    )
    ax.plot(
        nom_x,
        nom_y,
        marker="+",
        markersize=3.2,
        markeredgewidth=0.65,
        color=mf.INK,
        zorder=6,
    )


def _uniform_accepted_sets(uniform_long: dict) -> dict[tuple[int, int], set[tuple[int, float]]]:
    out = {}
    for entry in uniform_long["record"]["reference"].values():
        rep = entry.get("replicate")
        budget = entry.get("transitions")
        if rep is None:
            continue
        need = 0.9 * entry["episodes_per_condition"]
        out[rep, budget] = {
            mf.parse_condition(c) for c, n in entry["recovery_counts"].items() if n >= need
        }
    return out


def figure_ppo_shapes(records: dict, uniform_long: dict | None) -> None:
    """Compare 2D CartPole accepted regions (Uniform vs. Targeted) across key budgets."""
    if uniform_long is None:
        return
    seeds = mf.PPO_SEEDS
    angles, lengths, x_edges, y_edges = _grid_geometry(
        uniform_long["record"]["reference_conditions"]
    )
    parent_cells = records["parent"]
    parent_mask = _cells_to_mask(parent_cells, angles, lengths)
    uni_sets = _uniform_accepted_sets(uniform_long)
    tar_sets = records["frontier"]

    # Six key checkpoints spanning parent -> matched budget -> late drift.
    show_budgets = (0, 51_200, 102_400, 153_600, 204_800, 256_000)
    col_titles = ("Parent (0k)", "51k", "102k (matched)", "154k", "205k", "256k")

    parent_cmap = ListedColormap([mf.CELL, mf.COVERAGE])
    uni_cmap = ListedColormap([mf.CELL, mf.UNIFORM])
    tar_cmap = ListedColormap([mf.CELL, mf.TARGETED])

    fig = mf.new_figure(14.6, 7.1)
    # 6 rows (3 Uniform, gap, 3 Targeted) x 6 columns.
    left, right = 0.115, 0.992
    top, bottom = 0.912, 0.135
    col_gap = 0.011
    row_gap = 0.011
    block_gap = 0.038
    n_cols = len(show_budgets)
    col_w = (right - left - (n_cols - 1) * col_gap) / n_cols
    row_h = (top - bottom - 4 * row_gap - block_gap) / 6.0

    y_tick_vals = [0.02, 0.5, 3.0]
    y_tick_pos = [lengths.index(v) for v in y_tick_vals]
    y_tick_lbl = ["0.02", "0.5", "3"]

    def row_y(block: int, s_idx: int) -> float:
        # block 0 = Uniform (top), block 1 = Targeted (bottom)
        if block == 0:
            return top - (s_idx + 1) * row_h - s_idx * row_gap
        return top - (3 + s_idx + 1) * row_h - (2 + s_idx) * row_gap - block_gap

    for block, (arm_label, arm_color, cmap, lookup) in enumerate(
        (
            ("Uniform", mf.UNIFORM, uni_cmap, uni_sets),
            ("Targeted", mf.TARGETED_TEXT, tar_cmap, tar_sets),
        )
    ):
        # Group label on the far left.
        y_top_block = row_y(block, 0) + row_h
        y_bot_block = row_y(block, 2)
        fig.text(
            0.014,
            0.5 * (y_top_block + y_bot_block),
            arm_label,
            rotation=90,
            va="center",
            ha="center",
            fontsize=7.5,
            fontweight="bold",
            color=arm_color,
        )
        for s_idx, seed in enumerate(seeds):
            y0 = row_y(block, s_idx)
            for c_idx, budget in enumerate(show_budgets):
                x0 = left + c_idx * (col_w + col_gap)
                ax = fig.add_axes([x0, y0, col_w, row_h])
                if budget == 0:
                    cells = parent_cells
                    this_cmap = parent_cmap
                else:
                    cells = lookup[seed, budget]
                    this_cmap = cmap
                mask = _cells_to_mask(cells, angles, lengths)
                ax.pcolormesh(
                    x_edges,
                    y_edges,
                    mask,
                    cmap=this_cmap,
                    vmin=0,
                    vmax=1,
                    rasterized=True,
                )
                _draw_outline(ax, parent_mask, x_edges, y_edges, color=mf.INK, lw=0.65)
                _draw_nominal_marker(ax, lengths)
                acc = len(cells)
                kept = len(cells & parent_cells)
                ax.text(
                    0.035,
                    0.955,
                    f"{acc} ({kept})",
                    transform=ax.transAxes,
                    ha="left",
                    va="top",
                    fontsize=5.3,
                    color=mf.INK,
                )
                ax.set_xlim(x_edges[0], x_edges[-1])
                ax.set_ylim(-0.5, len(lengths) - 0.5)
                for spine in ax.spines.values():
                    spine.set_visible(False)
                # Column titles on top row only.
                if block == 0 and s_idx == 0:
                    is_matched = budget == mf.PPO_MATCHED
                    ax.set_title(
                        col_titles[c_idx],
                        fontsize=6.5,
                        pad=3.5,
                        fontweight="bold" if is_matched else "normal",
                        color=mf.INK if is_matched else mf.INK2,
                    )
                # Y ticks on leftmost column only.
                if c_idx == 0:
                    ax.set_yticks(y_tick_pos)
                    ax.set_yticklabels(y_tick_lbl, fontsize=5.2, color=mf.INK2)
                    ax.tick_params(axis="y", length=1.8, pad=1.5, width=0.4)
                    ax.text(
                        -0.27,
                        0.5,
                        f"s{seed}",
                        transform=ax.transAxes,
                        ha="right",
                        va="center",
                        fontsize=5.6,
                        color=mf.MUTED,
                    )
                else:
                    ax.set_yticks([])
                # X ticks on bottom row only (align outer labels inside column bounds).
                if block == 1 and s_idx == 2:
                    ax.set_xticks([-50, 0, 50])
                    ax.set_xticklabels(["$-50^\\circ$", "$0^\\circ$", "$50^\\circ$"], fontsize=5.2, color=mf.INK2)
                    ax.tick_params(axis="x", length=1.8, pad=1.5, width=0.4)
                    tick_labels = ax.get_xticklabels()
                    tick_labels[0].set_ha("left")
                    tick_labels[2].set_ha("right")
                else:
                    ax.set_xticks([])

    # Shared axis titles.
    fig.text(
        0.5 * (left + right),
        0.068,
        "start angle (horizontal)  ·  pole half-length in m (vertical);  corner numbers: accepted (starting cells kept)",
        ha="center",
        va="center",
        fontsize=6.2,
        color=mf.INK2,
    )
    handles = [
        Patch(color=mf.COVERAGE, label="parent accepted"),
        Patch(color=mf.UNIFORM, label="uniform accepted"),
        Patch(color=mf.TARGETED, label="targeted accepted"),
        Line2D([], [], color=mf.INK, lw=0.8, label="parent outline (28 cells)"),
        Line2D(
            [],
            [],
            color=mf.INK,
            marker="+",
            markersize=4.2,
            lw=0,
            markeredgewidth=0.8,
            label=r"nominal ($0^\circ$, 0.5 m)",
        ),
    ]
    fig.legend(
        handles=handles,
        loc="lower center",
        bbox_to_anchor=(0.5 * (left + right), 0.004),
        ncols=5,
        frameon=False,
        fontsize=6.0,
        handlelength=1.2,
        columnspacing=1.1,
        handletextpad=0.35,
        borderaxespad=0,
    )
    mf.save(fig, "ppo_shapes")


def _tint(hex_color: str, strength: float) -> tuple[float, float, float]:
    """The colour mixed with white: strength 1 is the colour itself."""
    rgb = np.array([int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)])
    return tuple(1 - strength * (1 - rgb))


def figure_ppo_summary(records: dict, counts: dict, uniform_long: dict | None, later: list) -> None:
    """Fig 4 of the report. Left: accepted regions of both laws at three budgets, each cell shaded
    by how many of the three seeds accept it, over the parent's outline. Right: starting cells
    kept per seed under the length-based controller (the main runs) and with shares held on
    target (v7 and its uniform control); a cross marks a collapse (no accepted cell)."""
    studies = {st["study_id"]: st for st in later}
    if uniform_long is None or "cartpole-ppo-boundary-v7-uniform" not in studies:
        return
    seeds = mf.PPO_SEEDS
    angles, lengths, x_edges, y_edges = _grid_geometry(
        uniform_long["record"]["reference_conditions"]
    )
    parent = records["parent"]
    parent_mask = _cells_to_mask(parent, angles, lengths)
    sets = {"uniform": _uniform_accepted_sets(uniform_long), "targeted": records["frontier"]}
    show = (mf.PPO_MATCHED, 153_600, BUDGETS[-1])
    titles = ("102k (matched)", "154k", "256k")

    fig = mf.new_figure(14.6, 5.2)
    left, col_gap, col_w = 0.105, 0.016, 0.128
    row_h, row_gap, top = 0.275, 0.035, 0.835
    for r, (arm, color, label_color) in enumerate(
        (("uniform", mf.UNIFORM, mf.UNIFORM), ("targeted", mf.TARGETED, mf.TARGETED_TEXT))
    ):
        y0 = top - (r + 1) * row_h - r * row_gap
        cmap = ListedColormap([mf.CELL, _tint(color, 0.33), _tint(color, 0.62), _tint(color, 1.0)])
        fig.text(0.012, y0 + row_h / 2, arm.capitalize(), rotation=90, ha="center", va="center",
                 fontsize=7.5, fontweight="bold", color=label_color)
        for c, budget in enumerate(show):
            ax = fig.add_axes([left + c * (col_w + col_gap), y0, col_w, row_h])
            seen = sum(_cells_to_mask(sets[arm][s, budget], angles, lengths).astype(int) for s in seeds)
            ax.pcolormesh(x_edges, y_edges, seen, cmap=cmap, vmin=-0.5, vmax=3.5, rasterized=True)
            _draw_outline(ax, parent_mask, x_edges, y_edges, color=mf.INK, lw=0.65)
            _draw_nominal_marker(ax, lengths)
            ax.set_xlim(x_edges[0], x_edges[-1])
            ax.set_ylim(-0.5, len(lengths) - 0.5)
            for spine in ax.spines.values():
                spine.set_visible(False)
            ax.tick_params(length=0, pad=1.5, labelsize=5.8)
            if c == 0:
                ax.set_yticks([lengths.index(v) for v in (0.02, 0.5, 3.0)], ["0.02", "0.5", "3"])
            else:
                ax.set_yticks([])
            if r == 1:
                ax.set_xticks([-50, 0, 50], ["−50°", "0°", "50°"])
                labels = ax.get_xticklabels()
                labels[0].set_horizontalalignment("left")
                labels[-1].set_horizontalalignment("right")
            else:
                ax.set_xticks([])
                ax.set_title(titles[c], fontsize=6.5, pad=3,
                             fontweight="bold" if budget == mf.PPO_MATCHED else "normal",
                             color=mf.INK if budget == mf.PPO_MATCHED else mf.INK2)
    maps_mid = top - row_h - row_gap / 2
    fig.text(0.052, maps_mid, "half-length (m)", rotation=90, ha="center", va="center",
             fontsize=6.3, color=mf.INK2)
    fig.text(left + 1.5 * col_w + col_gap, 0.185, "start angle", ha="center", va="top",
             fontsize=6.3, color=mf.INK2)
    # Shading key, one line under the maps.
    fig.text(left, 0.06, "accepted by", fontsize=5.8, va="center", color=mf.INK2)
    for k in (1, 2, 3):
        x = left + 0.098 + (k - 1) * 0.06
        for j, color in enumerate((mf.UNIFORM, mf.TARGETED)):
            fig.patches.append(plt_rect(fig, x + j * 0.013, 0.042, 0.012, 0.036,
                                        _tint(color, (0.33, 0.62, 1.0)[k - 1])))
        fig.text(x + 0.03, 0.06, f"{k}" + (" seeds" if k == 3 else ""), fontsize=5.8,
                 va="center", color=mf.INK2)

    # Right: starting cells kept.
    def main_series(arm, seed):
        if arm == "targeted":
            return [counts["targeted", seed, b] for b in BUDGETS]
        return [counts["uniform_long" if b > mf.PPO_MATCHED else "background", seed, b] for b in BUDGETS]

    def study_series(study_id, seed):
        rows = {r["transitions"]: r for r in studies[study_id]["rows"] if r["replicate"] == seed}
        return [(rows[b]["accepted"], rows[b]["kept"]) for b in BUDGETS if b in rows]

    panels = (
        ("main runs", lambda a, s: main_series(a, s)),
        ("shares held on target",
         lambda a, s: study_series("cartpole-ppo-boundary-v7-phased" if a == "targeted"
                                   else "cartpole-ppo-boundary-v7-uniform", s)),
    )
    px0, pw, pgap = 0.61, 0.17, 0.04
    for i, (title, series) in enumerate(panels):
        ax = fig.add_axes([px0 + i * (pw + pgap), 0.2, pw, 0.635])
        for arm, color in (("uniform", mf.UNIFORM), ("targeted", mf.TARGETED)):
            for seed in seeds:
                points = series(arm, seed)
                xs = [0] + [b / 1000 for b in BUDGETS[: len(points)]]
                ys = [len(parent)] + [kept for _, kept in points]
                ax.plot(xs, ys, color=color, lw=1.0, solid_capstyle="round", clip_on=False)
                for x, (accepted, _) in zip(xs[1:], points):
                    if accepted == 0:
                        ax.plot(x, 0, marker="x", markersize=4.2, markeredgewidth=1.1,
                                color=color, clip_on=False, zorder=5)
        ax.axvline(mf.PPO_MATCHED / 1000, color=mf.AXIS, lw=0.6, zorder=0)
        ax.set_xlim(0, BUDGETS[-1] / 1000)
        ax.set_ylim(0, len(parent) * 1.04)
        ax.set_xticks([0, 102.4, 256], ["0", "102", "256"])
        ax.set_yticks([0, 14, 28])
        ax.grid(axis="y")
        ax.set_axisbelow(True)
        ax.tick_params(labelsize=5.8)
        ax.set_title(title, fontsize=6.3, pad=3, color=mf.INK2)
        ax.set_xlabel("transitions (thousands)", fontsize=6.3, labelpad=1.5)
        if i == 0:
            ax.set_ylabel("starting cells kept", fontsize=6.3, labelpad=1.5)
    handles = [
        Line2D([], [], color=mf.UNIFORM, lw=1.2, label="uniform"),
        Line2D([], [], color=mf.TARGETED, lw=1.2, label="targeted"),
        Line2D([], [], color=mf.INK2, lw=0, marker="x", markersize=4, markeredgewidth=1.0,
               label="collapse"),
    ]
    fig.legend(handles=handles, loc="upper center", bbox_to_anchor=(px0 + pw + pgap / 2, 1.0), ncols=3,
               frameon=False, fontsize=6.0, handlelength=1.6, columnspacing=1.2, handletextpad=0.4,
               borderaxespad=0)
    mf.save(fig, "ppo_summary")


def plt_rect(fig, x, y, w, h, color):
    from matplotlib.patches import Rectangle

    return Rectangle((x, y), w, h, transform=fig.transFigure, facecolor=color, edgecolor="none")


def figure_ppo_loop_full(records: dict) -> None:
    """Appendix E: full 10-round targeted loop showing accepted sets and next-round frontiers."""
    loop_data = json.loads(mf.PPO_LOOP.read_text())
    angles, lengths, x_edges, y_edges = _grid_geometry(loop_data["reference_conditions"])
    target_angles = angles[::2]
    step_t = target_angles[1] - target_angles[0]
    t_edges = np.clip(
        np.append(np.array(target_angles) - step_t / 2, target_angles[-1] + step_t / 2),
        x_edges[0],
        x_edges[-1],
    )

    parent_cells = records["parent"]
    parent_mask = _cells_to_mask(parent_cells, angles, lengths)
    tar_sets = records["frontier"]
    seeds = mf.PPO_SEEDS
    all_budgets = (0, *BUDGETS)  # 11 columns: Parent, 25.6k, ..., 256k

    parent_cmap = ListedColormap([mf.CELL, mf.COVERAGE])
    tar_cmap = ListedColormap([mf.CELL, mf.TARGETED])

    fig = mf.new_figure(15.2, 4.7)
    left, right = 0.092, 0.994
    top, bottom = 0.875, 0.19
    col_gap = 0.006
    row_gap = 0.018
    n_cols = len(all_budgets)
    col_w = (right - left - (n_cols - 1) * col_gap) / n_cols
    row_h = (top - bottom - 2 * row_gap) / 3.0

    y_tick_vals = [0.02, 0.5, 3.0]
    y_tick_pos = [lengths.index(v) for v in y_tick_vals]
    y_tick_lbl = ["0.02", "0.5", "3"]

    for s_idx, seed in enumerate(seeds):
        y0 = top - (s_idx + 1) * row_h - s_idx * row_gap
        for c_idx, budget in enumerate(all_budgets):
            x0 = left + c_idx * (col_w + col_gap)
            ax = fig.add_axes([x0, y0, col_w, row_h])
            cells = parent_cells if budget == 0 else tar_sets[seed, budget]
            mask = _cells_to_mask(cells, angles, lengths)
            ax.pcolormesh(
                x_edges,
                y_edges,
                mask,
                cmap=parent_cmap if budget == 0 else tar_cmap,
                vmin=0,
                vmax=1,
                rasterized=True,
            )
            _draw_outline(ax, parent_mask, x_edges, y_edges, color=mf.INK, lw=0.55)
            # Overlay the discovery frontier that trains the next round (rounds 0..9).
            if c_idx < 10:
                frontier_ids = loop_data["targets"][f"{seed}/{c_idx}"]["frontier"]
                f_mask = _cells_to_mask(frontier_ids, target_angles, lengths)
                _draw_outline(ax, f_mask, t_edges, y_edges, color="#8A1C00", lw=0.75)
            _draw_nominal_marker(ax, lengths)
            ax.text(
                0.04,
                0.95,
                str(len(cells)),
                transform=ax.transAxes,
                ha="left",
                va="top",
                fontsize=4.8,
                color=mf.INK,
            )
            ax.set_xlim(x_edges[0], x_edges[-1])
            ax.set_ylim(-0.5, len(lengths) - 0.5)
            for spine in ax.spines.values():
                spine.set_visible(False)
            if s_idx == 0:
                title = "0k" if budget == 0 else f"{round(budget / 1000)}k"
                ax.set_title(title, fontsize=5.8, pad=2.5, color=mf.INK2)
            if c_idx == 0:
                ax.set_yticks(y_tick_pos)
                ax.set_yticklabels(y_tick_lbl, fontsize=4.8, color=mf.INK2)
                ax.tick_params(axis="y", length=1.5, pad=1.2, width=0.4)
                ax.text(
                    -0.44,
                    0.5,
                    f"Seed {seed}",
                    transform=ax.transAxes,
                    ha="right",
                    va="center",
                    fontsize=5.4,
                    color=mf.INK2,
                )
            else:
                ax.set_yticks([])
            ax.set_xticks([])

    handles = [
        Patch(color=mf.COVERAGE, label="parent accepted"),
        Patch(color=mf.TARGETED, label="targeted accepted"),
        Line2D([], [], color=mf.INK, lw=0.65, label="parent outline"),
        Line2D([], [], color="#8A1C00", lw=0.85, label="next-round frontier"),
        Line2D(
            [],
            [],
            color=mf.INK,
            marker="+",
            markersize=3.8,
            lw=0,
            markeredgewidth=0.75,
            label=r"nominal ($0^\circ$, 0.5 m)",
        ),
    ]
    fig.legend(
        handles=handles,
        loc="lower center",
        bbox_to_anchor=(0.5 * (left + right), 0.02),
        ncols=5,
        frameon=False,
        fontsize=5.8,
        handlelength=1.2,
        columnspacing=1.0,
        handletextpad=0.35,
        borderaxespad=0,
    )
    mf.save(fig, "ppo_loop_full")


# ----------------------------------------------------------------------------
# Multi-step LQ targeting advantage by plant-conflict family type (Section 6.2)
# ----------------------------------------------------------------------------
def figure_lq_families() -> None:
    """Boundary targeting minus uniform coverage by plant-family type (667 families)."""
    prov = json.loads(MIDTERM_PROVENANCE_JSON.read_text())["crossed_study"]
    gaps = prov["panel_c_boundary_minus_background_fixed_p"]
    counts = prov["families_with_shared_certificate"]

    order = (
        ("same_shape", "Same shape"),
        ("general", "Random"),
        ("rotated_actuator", "Rotated actuator"),
        ("mirrored", "Mirrored"),
    )
    fig = mf.new_figure(13.6, 3.55)
    ax = fig.add_axes([0.275, 0.25, 0.70, 0.55])
    ax.axvline(0.0, color=mf.UNIFORM, lw=1.1, zorder=1)

    for row, (key, label) in enumerate(order):
        for moment, offset, filled in (("first", -0.14, True), ("last", 0.14, False)):
            pt = gaps[key][moment]
            y = row + offset
            ax.plot(pt["ci95"], [y, y], color=mf.TARGETED, lw=1.2, solid_capstyle="round", zorder=2)
            ax.plot(
                pt["mean"],
                y,
                "o",
                markersize=4.2,
                markeredgecolor=mf.TARGETED,
                markeredgewidth=1.0,
                markerfacecolor=mf.TARGETED if filled else "white",
                zorder=3,
            )

    ax.set_yticks(range(len(order)))
    ax.set_yticklabels([f"{label} ($n={counts[key]}$)" for key, label in order])
    ax.set_ylim(len(order) - 0.45, -0.55)
    ax.set_xlim(-1.1, 5.2)
    ax.set_xticks([-1, 0, 1, 2, 3, 4, 5])
    ax.grid(axis="x")
    ax.set_axisbelow(True)
    ax.set_xlabel("targeted minus uniform coverage (percentage points)", labelpad=3)
    ax.text(
        0.10,
        -0.52,
        "targeted wins →",
        fontsize=6.0,
        color=mf.TARGETED_TEXT,
        ha="left",
        va="bottom",
    )
    ax.text(
        -0.10,
        -0.52,
        "← uniform wins",
        fontsize=6.0,
        color=mf.UNIFORM,
        ha="right",
        va="bottom",
    )

    handles = [
        Line2D([], [], color=mf.UNIFORM, lw=1.1, label="uniform (0)"),
        Line2D(
            [],
            [],
            color=mf.TARGETED,
            marker="o",
            markersize=4.0,
            lw=1.1,
            markerfacecolor=mf.TARGETED,
            label="round 1 (mean, 95% CI)",
        ),
        Line2D(
            [],
            [],
            color=mf.TARGETED,
            marker="o",
            markersize=4.0,
            lw=1.1,
            markerfacecolor="white",
            label="round 3 (mean, 95% CI)",
        ),
    ]
    fig.legend(
        handles=handles,
        loc="upper center",
        bbox_to_anchor=(0.60, 0.99),
        ncols=3,
        frameon=False,
        fontsize=6.0,
        handlelength=1.4,
        columnspacing=1.3,
        handletextpad=0.4,
        borderaxespad=0,
    )
    mf.save(fig, "lq_families")


# ----------------------------------------------------------------------------
# Appendix E tables
# ----------------------------------------------------------------------------
def table_record_rows(counts: dict, later: list[dict], has_long: bool) -> str:
    """Rows of the full-record table: every v4 and v5 arm at every budget."""
    v4long = next(s for s in later if s["study_id"] == "cartpole-ppo-boundary-v4-long")
    v4long_rows = {(r["replicate"], r["transitions"]): r for r in v4long["rows"]}
    seeds = mf.PPO_SEEDS

    def cell(arm, budget, mark=""):
        if all((arm, s, budget) in counts for s in seeds):
            accepted = per_seed(counts[arm, s, budget][0] for s in seeds)
            kept = per_seed(counts[arm, s, budget][1] for s in seeds)
            return f"{accepted}{mark} & {kept}{mark}"
        return "--- & ---"

    lines = []
    for budget in BUDGETS:
        if budget <= mf.PPO_MATCHED:
            uniform = cell("background", budget)
        elif has_long:
            uniform = cell("uniform_long", budget, "$^\\ddagger$")
        else:
            uniform = "--- & ---"
        fixed = cell("acceptance_boundary", budget)
        if budget > mf.PPO_MATCHED and all((s, budget) in v4long_rows for s in seeds):
            accepted = per_seed(v4long_rows[s, budget]["accepted"] for s in seeds)
            kept = per_seed(v4long_rows[s, budget]["kept"] for s in seeds)
            fixed = f"{accepted}$^\\dagger$ & {kept}$^\\dagger$"
        row = [
            f"{budget / 1000:5.1f}",
            uniform,
            fixed,
            cell("intermediate", budget),
            cell("targeted", budget),
        ]
        lines.append("    " + " & ".join(row) + r" \\")
    header = "% Generated by final_report/make_report_figures.py; do not edit.\n"
    return header + "\n".join(lines) + "\n"


# Printed names of the later studies in Table 6, grouped as in Table 5 (make_recipe_table.py).
# The report never prints the internal study codes.
LATER_DISPLAY = (
    (
        "Length-based controller",
        (
            ("cartpole-ppo-boundary-v4-long", "Fixed frontier, continued"),
            ("cartpole-ppo-boundary-v6-retention", "Retention frontier"),
        ),
    ),
    (
        "Deficit sampler (shares held on target)",
        (
            ("cartpole-ppo-boundary-v6-deficit", "Refreshed frontier"),
            ("cartpole-ppo-boundary-v6-deficit-retention", "Retention frontier"),
            ("cartpole-ppo-boundary-v7-phased", "Phased returns"),
            ("cartpole-ppo-boundary-v8-kl", "Phased returns + KL limit"),
            ("cartpole-ppo-boundary-v7-uniform", "Uniform, phased returns"),
        ),
    ),
)


def table_later_rows(later: list[dict]) -> str:
    """Rows of the later-studies table: every seed at every checkpoint."""
    by_id = {study["study_id"]: study for study in later}
    shown = [sid for _, studies in LATER_DISPLAY for sid, _ in studies]
    assert sorted(shown) == sorted(by_id), "every later study is shown exactly once"
    lines = []
    for index, (group, studies) in enumerate(LATER_DISPLAY):
        if index:
            lines.append(r"    \addlinespace")
        lines.append(rf"    \multicolumn{{12}}{{@{{}}l}}{{\emph{{{group}}}}} \\")
        for sid, name in studies:
            study = by_id[sid]
            rows = {(r["replicate"], r["transitions"]): r for r in study["rows"]}
            missing = r"$\cdot$" if study["kind"] == "fixed" else "---"
            for seed in mf.PPO_SEEDS:
                entries = []
                for budget in BUDGETS:
                    r = rows.get((seed, budget))
                    entries.append(missing if r is None else f"{r['accepted']}/{r['kept']}")
                label = rf"\quad {name}" if seed == mf.PPO_SEEDS[0] else ""
                lines.append(f"    {label} & {seed} & " + " & ".join(entries) + r" \\")
    header = "% Generated by final_report/make_report_figures.py; do not edit.\n"
    return header + "\n".join(lines) + "\n"


# ----------------------------------------------------------------------------
# Numbers
# ----------------------------------------------------------------------------
def report_numbers(records: dict, counts: dict, uniform_long) -> dict:
    parent, frontier, seeds = records["parent"], records["frontier"], mf.PPO_SEEDS
    budgets, last = records["budgets"], records["budgets"][-1]
    mid = 153_600

    # First budget from which every targeted seed keeps no starting cell, for good.
    zero = next(
        b
        for b in budgets
        if all(len(frontier[s, c] & parent) == 0 for s in seeds for c in budgets if c >= b)
    )
    lengths_last = {length for s in seeds for _, length in frontier[s, last]}
    lengths_zero = {length for s in seeds for _, length in frontier[s, zero]}
    # Guards for sentences in Section 6.3 and Appendix E.
    assert all(NOMINAL_CELL in frontier[s, mid] for s in seeds), "nominal cell at 153,600"
    assert all(NOMINAL_CELL not in frontier[s, b] for s in seeds for b in budgets if b >= zero)

    macros = {
        "exBoundaryPeak": f"{100 * (1 - np.exp(-1)):.0f}",
        "chkMaxStep": f"{mf.CHECK_MAX_STEP:g}",
        "ppoRound": thousands(25_600),
        "ppoMidBudget": thousands(mid),
        "ppoTarMidKept": per_seed(len(frontier[s, mid] & parent) for s in seeds),
        "ppoTarZeroBudget": thousands(zero),
        "ppoTarZeroMaxLength": f"{max(lengths_zero):g}",
        "ppoTarLastMaxLength": f"{max(lengths_last):g}",
    }
    if uniform_long is not None:
        long = {k[1:]: v for k, v in counts.items() if k[0] == "uniform_long"}
        macros |= {
            "uniLongAccepted": per_seed(long[s, last][0] for s in seeds),
            "uniLongKept": per_seed(long[s, last][1] for s in seeds),
            "uniLongMidAccepted": per_seed(long[s, mid][0] for s in seeds),
            "uniLongMidKept": per_seed(long[s, mid][1] for s in seeds),
            "uniLongMinAccepted": f"{min(v[0] for v in long.values())}",
            "uniLongZeroBudget": thousands(
                next(
                    b
                    for b in BUDGETS
                    if all(
                        counts[arm, s, c][1] == 0
                        for s in seeds
                        for c in BUDGETS
                        if c >= b
                        for arm in (["uniform_long"] if c > mf.PPO_MATCHED else ["background"])
                    )
                )
            ),
        }
        # Where the uniform continuation's accepted cells are, from its per-cell counts.
        def accepted_lengths(seed, budget):
            for entry in uniform_long["record"]["reference"].values():
                if entry.get("replicate") == seed and entry.get("transitions") == budget:
                    need = 0.9 * entry["episodes_per_condition"]
                    cells = {c for c, n in entry["recovery_counts"].items() if n >= need}
                    return {mf.parse_condition(c)[1] for c in cells}, (
                        mf.parse_condition("theta-p0_length-p0p5") in map(mf.parse_condition, cells)
                    )
            raise KeyError((seed, budget))

        later_budgets = [b for b in BUDGETS if b >= mid]
        found = {(s, b): accepted_lengths(s, b) for s in seeds for b in later_budgets}
        mid_max = max(max(found[s, mid][0]) for s in seeds)
        assert all(max(found[k][0]) <= mid_max for k in found), "uniform: longer pole after 153,600"
        assert not any(found[k][1] for k in found), "uniform: nominal cell accepted after 153,600"
        macros["uniLongMidMaxLength"] = f"{mid_max:g}"

        # Budgets at which the targeted runs keep more starting cells than the uniform runs
        # in every seed; the report quotes the first and last of one unbroken stretch.
        def uniform_kept(s, b):
            arm = "uniform_long" if b > mf.PPO_MATCHED else "background"
            return counts[arm, s, b][1]

        lead = [
            b
            for b in BUDGETS
            if all(len(frontier[s, b] & parent) > uniform_kept(s, b) for s in seeds)
        ]
        assert lead == [b for b in BUDGETS if lead[0] <= b <= lead[-1]], "lead is not unbroken"
        macros |= {
            "ppoKeptLeadFrom": thousands(lead[0]),
            "ppoKeptLeadTo": thousands(lead[-1]),
        }
    return macros


def uniform_deficit_numbers(later: list[dict]) -> dict:
    """The uniform arm under v7's settings (deficit-phased controller) beside v7's targeted runs,
    at the last budget. Empty if that study has not been extracted."""
    if not UNIFORM_DEFICIT_JSON.exists():
        return {}
    record = json.loads(UNIFORM_DEFICIT_JSON.read_text())
    assert record["reading"]["code"] == "D2" and record["manipulation"]["passes"]
    checks = record["checks"]
    assert checks["all_pass"] and all(checks["gates"].values()), "integrity checks of v7-uniform"
    seeds, last = mf.PPO_SEEDS, BUDGETS[-1]

    def final(study_id):
        study = next(s for s in later if s["study_id"] == study_id)
        rows = {(r["replicate"], r["transitions"]): r for r in study["rows"]}
        out = {}
        for seed in seeds:
            reached = max(b for (s, b) in rows if s == seed)
            r = rows[seed, reached]
            out[seed] = (reached, r["accepted"], r["kept"])
        return out, rows

    uniform, uniform_rows = final("cartpole-ppo-boundary-v7-uniform")
    targeted, _ = final("cartpole-ppo-boundary-v7-phased")
    assert all(uniform[s][0] == last for s in seeds), "a uniform seed stopped early"
    survivors = [s for s in seeds if targeted[s][1] > 0]
    assert len(survivors) == 1, "the sentence in Section 6.3 assumes one targeted survivor"
    return {
        "uniDefKept": per_seed(uniform[s][2] for s in seeds),
        "uniDefAccepted": per_seed(uniform[s][1] for s in seeds),
        "uniDefMinAccepted": f"{min(r['accepted'] for r in uniform_rows.values())}",
        "uniDefMaxTV": f"{max(record['manipulation']['cumulative_tv'].values()):.3f}",
        "tarDefSurvivorKept": f"{targeted[survivors[0]][2]}",
    }


def peak_numbers(counts: dict, later: list[dict]) -> dict:
    """Post-hoc summary: each seed's largest number of accepted cells over all checkpoints, for
    the main pair (v5 targeted against the uniform arm and its continuation) and, if extracted,
    for v7 against its uniform control. Collapsed checkpoints count as 0."""
    seeds = mf.PPO_SEEDS

    def uniform(seed, budget):
        arm = "uniform_long" if budget > mf.PPO_MATCHED else "background"
        return counts[arm, seed, budget][0]

    tar = [max(counts["targeted", s, b][0] for b in BUDGETS) for s in seeds]
    uni = [max(uniform(s, b) for b in BUDGETS) for s in seeds]
    assert all(t > u for t, u in zip(tar, uni)), "Section 6.3 says 'in every seed'"
    macros = {"ppoTarPeak": per_seed(tar), "ppoUniPeak": per_seed(uni)}
    studies = {st["study_id"]: st for st in later}
    if "cartpole-ppo-boundary-v7-uniform" in studies:
        def peaks(study_id):
            rows = studies[study_id]["rows"]
            return [max(r["accepted"] for r in rows if r["replicate"] == s) for s in seeds]
        macros |= {
            "defTarPeak": per_seed(peaks("cartpole-ppo-boundary-v7-phased")),
            "defUniPeak": per_seed(peaks("cartpole-ppo-boundary-v7-uniform")),
        }
    return macros


def write_numbers(macros: dict) -> None:
    lines = ["% Generated by final_report/make_report_figures.py; do not edit."]
    lines += [rf"\newcommand{{\{name}}}{{{value}}}" for name, value in macros.items()]
    (HERE / "numbers_report.tex").write_text("\n".join(lines) + "\n")

def figure_pair_weight_wide(example: dict) -> None:
    """Fig 2 for the report: the slide's ``pair_weight`` laid out in one row at the text width
    (15.2 cm), so that the caption can sit underneath. Left: one disk per plant, as on the slide.
    Right: the weight formula, the hump (a ray's acceptance rate -> the length of its black part)
    and the key. Drawing and data are the slide's (``mf.figure_pair_weight``); only the layout
    differs, and the slide figure itself is unchanged."""
    family = example["family"]
    threshold = mf.EXAMPLE_RHO**2
    rng = np.random.default_rng(mf.PAIR_SEED)
    width, height = 15.2, 4.1
    side, gap, left, bottom = 3.65, 0.15, 0.3, 0.05
    fig = mf.new_figure(width, height)
    count = len(family.dirs)
    closed = np.r_[np.arange(count), 0]

    first = mf.EXAMPLE_PLANTS[0]
    easy = int(round(first["angle_deg"] * count / 360)) % count
    hard = int(round((first["angle_deg"] + 90) * count / 360)) % count
    between = np.arange(easy, hard + 1)
    marks = {
        "easy": easy,
        "hard": hard,
        "peak": int(between[example["w"][0][between].argmax()]),
    }

    for i, plant in enumerate(mf.EXAMPLE_PLANTS):
        G, dirs = family.A[i], family.dirs
        x0 = left + i * (side + gap)
        ax = fig.add_axes([x0 / width, bottom / height, side / width, side / height])
        pattern = dirs * (mf.PAIR_SCALE * example["w"][i] / mf.OMEGA_MAX)[:, None]
        for k in range(0, count, count // mf.PAIR_RAYS):
            tip, end = pattern[k], mf.PAIR_REACH * dirs[k]
            ax.plot([tip[0], end[0]], [tip[1], end[1]], color=mf.PAIR_GREY, lw=mf.PAIR_LINE,
                    zorder=1)
            ax.plot([0, tip[0]], [0, tip[1]], color=mf.INK, lw=mf.PAIR_LINE,
                    solid_capstyle="round", zorder=1)
        ax.plot(*pattern[closed].T, color=mf.INK, lw=1.0, ls=mf.PAIR_DASH, zorder=2)
        starts = rng.standard_normal((mf.PAIR_STARTS, 2))
        cost = ((starts @ G.T) ** 2).sum(axis=1)
        ax.scatter(*starts.T, c=mf.cost_shade(np.log10(cost / threshold)), cmap=mf.TRAFFIC_MAP,
                   vmin=0, vmax=1, s=3.0, alpha=0.7, linewidths=0, zorder=3)
        radius = np.sqrt(threshold / ((dirs @ G.T) ** 2).sum(axis=1))
        ax.fill(*(dirs * radius[:, None]).T, color=mf.COVERAGE, alpha=0.26, lw=0, zorder=4)
        if i == 0:
            for shape, which in mf.PAIR_MARKED:
                mf.open_marker(ax, *pattern[marks[which]], shape)
        ax.set_xlim(-mf.PAIR_LIMIT, mf.PAIR_LIMIT)
        ax.set_ylim(-mf.PAIR_LIMIT, mf.PAIR_LIMIT)
        ax.set_aspect("equal")
        ax.axis("off")
        fig.text((x0 + side / 2) / width, (bottom + side + 0.02) / height,
                 f"plant {plant['name']}: {100 * example['now']['plants'][i]:.0f}% accepted",
                 ha="center", va="bottom", fontsize=7, fontweight="bold")

    # Right block: formula, hump, key.
    block_left, block_width = 8.6, 6.6
    fig.text((block_left + block_width / 2) / width, 3.88 / height,
             r"weight of a ray:  $\omega(p)=(1-p)\,\ln^2(1-p)$", ha="center", va="center",
             fontsize=7.5, color=mf.TARGETED_TEXT)
    hump = fig.add_axes([(block_left + 0.75) / width, 1.95 / height, 5.0 / width, 1.3 / height])
    rate = np.linspace(0, 1, 1001)
    with np.errstate(divide="ignore", invalid="ignore"):
        omega = np.where(rate < 1, (1 - rate) * np.log1p(-np.minimum(rate, 1 - 1e-12)) ** 2, 0)
    hump.plot(rate, omega, color=mf.INK, lw=1.0, ls=mf.PAIR_DASH, clip_on=False)
    peak_rate = -np.expm1(-2)
    hump.plot([peak_rate] * 2, [0, mf.OMEGA_MAX], color=mf.AXIS, lw=0.6, zorder=0)
    hump.text(peak_rate - 0.12, mf.OMEGA_MAX + 0.02, f"longest at {100 * peak_rate:.0f}%",
              ha="right", va="bottom", fontsize=6.5)
    for shape, which in mf.PAIR_MARKED:
        k = marks[which]
        mf.open_marker(hump, example["p"][0][k], example["w"][0][k], shape)
    hump.set_xlim(0, 1)
    hump.set_ylim(0, 0.62)
    hump.set_xticks([0, 0.5, 1], ["0%", "50%", "100%"])
    hump.set_yticks([])
    hump.spines["left"].set_visible(False)
    hump.set_xlabel("acceptance rate of the ray", labelpad=1.5)
    hump.set_ylabel("black part\n= weight", labelpad=3)

    def key_text(x_cm, y_cm, text, ha="left", va="top", color=mf.INK):
        fig.text(x_cm / width, y_cm / height, text, ha=ha, va=va, fontsize=6.5, color=color)

    # Key, left column: the dots.
    bar_left, bar_width = block_left + 0.1, 2.9
    key_text(bar_left, 0.92, "dots: starts, by cost")
    bar = fig.add_axes([bar_left / width, 0.46 / height, bar_width / width, 0.085 / height])
    bar.imshow(mf.cost_shade(np.linspace(-mf.TRAFFIC_SPAN, mf.TRAFFIC_SPAN, 256))[None, :],
               aspect="auto", cmap=mf.TRAFFIC_MAP, vmin=0, vmax=1,
               extent=(-mf.TRAFFIC_SPAN, mf.TRAFFIC_SPAN, 0, 1))
    bar.axvline(0, color=mf.COVERAGE, lw=1.2)
    bar.axis("off")
    for x, align, text, color in ((0, "left", "low", mf.INK2),
                                  (bar_width / 2, "center", "threshold", mf.COVERAGE),
                                  (bar_width, "right", "high", mf.INK2)):
        key_text(bar_left + x, 0.4, text, ha=align, color=color)
    # Key, right column: the accepted region and the rays.
    col = bar_left + bar_width + 0.45
    patch = fig.add_axes([col / width, 0.6 / height, 0.42 / width, 0.26 / height])
    patch.fill([0, 1, 1, 0], [0, 0, 1, 1], color=mf.COVERAGE, alpha=0.26, lw=0)
    patch.set_xlim(0, 1)
    patch.set_ylim(0, 1)
    patch.axis("off")
    key_text(col + 0.55, 0.73, "accepted starts", va="center")
    key_text(col, 0.25, "rays: one per direction", va="center")
    mf.save(fig, "pair_weight_wide")


# ----------------------------------------------------------------------------
def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument(
        "--extract-later",
        action="store_true",
        help="rebuild data/ppo_later_studies.json from artifacts/experiments first",
    )
    args = parser.parse_args()
    if args.extract_later or not LATER_JSON.exists():
        extract_later()

    mf.FIGS = FIGS
    mf.LENGTH_LABEL = "half-length (m)"
    mf.LENGTH_ARROW = "pole half-length →"
    mf.PAIR_RATE_LABEL = "acceptance rate of a ray"
    mf.EXAMPLE_STEP_LABEL = "example step (Fig. 3)"
    mf.style()

    records = mf.ppo_records()
    example, laws = mf.example_numbers(), mf.run_law_check()
    mf.figure_ppo_grid(records)
    figure_pair_weight_wide(example)
    mf.figure_step_bound(example)
    mf.figure_start_laws(laws)
    # Fig 3's right panel prints at about 0.34 of the text width: draw it at that size (cm), with
    # the slide's margins in cm, so its fonts match the two step panels beside it.
    mf.ANGLES_LABEL = r"uniform step's angle from $\nabla C$"
    width, height = 5.2, 3.3
    left, bottom, right, top = 0.85, 0.86, 0.45, 0.34
    mf.figure_angles(
        mf.run_check(),
        size=(width, height),
        rect=(left / width, bottom / height, 1 - (left + right) / width, 1 - (bottom + top) / height),
    )

    uniform_long = load_uniform_long()
    counts = arm_counts(records, uniform_long)
    later = load_later()
    figure_ppo_record(records, counts, uniform_long is not None)
    figure_ppo_shapes(records, uniform_long)
    figure_ppo_loop_full(records)
    figure_ppo_summary(records, counts, uniform_long, later)
    figure_lq_families()

    TABLES.mkdir(exist_ok=True)
    (TABLES / "ppo_record_rows.tex").write_text(
        table_record_rows(counts, later, uniform_long is not None)
    )
    (TABLES / "ppo_later_rows.tex").write_text(table_later_rows(later))
    write_numbers(
        report_numbers(records, counts, uniform_long)
        | uniform_deficit_numbers(later)
        | (peak_numbers(counts, later) if uniform_long is not None else {})
    )
    print(
        "wrote figs/{ppo_grid,step_bound,start_laws,angles,ppo_record,ppo_shapes,ppo_loop_full,ppo_summary,lq_families}.pdf, "
        "tables/ppo_{record,later}_rows.tex, numbers_report.tex"
        + ("" if uniform_long else " (no uniform continuation yet)")
    )


if __name__ == "__main__":
    main()
