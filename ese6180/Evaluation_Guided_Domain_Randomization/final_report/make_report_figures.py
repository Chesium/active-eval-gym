#!/usr/bin/env python3
"""Figures, tables and numbers that only the final report uses.

Run with the repository's uv environment, from any directory:

    uv run python ese6180/Evaluation_Guided_Domain_Randomization/final_report/make_report_figures.py

It writes, all under ``final_report/``:

- ``figs/ppo_grid.pdf``, ``figs/step_bound.pdf``, ``figs/start_laws.pdf``: the presentation's
  figures with report wording (pole half-length; "ray" for "pair"; no slide reference).
  ``\\graphicspath`` in final_report.tex searches ``final_report/figs/`` first.
- ``figs/ppo_record.pdf``: Figure 4, the whole CartPole record of both sampling laws.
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
from matplotlib.lines import Line2D  # noqa: E402

FIGS = HERE / "figs"
TABLES = HERE / "tables"
LATER_JSON = HERE / "data" / "ppo_later_studies.json"
UNIFORM_LONG_JSON = HERE / "data" / "ppo_uniform_long.json"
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

    fig = mf.new_figure(14.0, 4.6)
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
        ax = fig.add_axes([x0, 0.17, 0.405, 0.64])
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
                label="uniform, continued (declared later)",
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


def table_later_rows(later: list[dict]) -> str:
    """Rows of the later-studies table: every seed at every checkpoint."""
    lines = []
    for index, study in enumerate(later):
        rows = {(r["replicate"], r["transitions"]): r for r in study["rows"]}
        missing = r"$\cdot$" if study["kind"] == "fixed" else "---"
        if index:
            lines.append(r"    \addlinespace")
        for seed in mf.PPO_SEEDS:
            entries = []
            for budget in BUDGETS:
                r = rows.get((seed, budget))
                entries.append(missing if r is None else f"{r['accepted']}/{r['kept']}")
            label = study["label"] if seed == mf.PPO_SEEDS[0] else ""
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


def write_numbers(macros: dict) -> None:
    lines = ["% Generated by final_report/make_report_figures.py; do not edit."]
    lines += [rf"\newcommand{{\{name}}}{{{value}}}" for name, value in macros.items()]
    (HERE / "numbers_report.tex").write_text("\n".join(lines) + "\n")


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
    mf.figure_step_bound(example)
    mf.figure_start_laws(laws)

    uniform_long = load_uniform_long()
    counts = arm_counts(records, uniform_long)
    later = load_later()
    figure_ppo_record(records, counts, uniform_long is not None)

    TABLES.mkdir(exist_ok=True)
    (TABLES / "ppo_record_rows.tex").write_text(
        table_record_rows(counts, later, uniform_long is not None)
    )
    (TABLES / "ppo_later_rows.tex").write_text(table_later_rows(later))
    write_numbers(report_numbers(records, counts, uniform_long))
    print(
        "wrote figs/{ppo_grid,step_bound,start_laws,ppo_record}.pdf, "
        "tables/ppo_{record,later}_rows.tex, numbers_report.tex"
        + ("" if uniform_long else " (no uniform continuation yet)")
    )


if __name__ == "__main__":
    main()
