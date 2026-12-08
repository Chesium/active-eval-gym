#!/usr/bin/env python3
"""Rows of Appendix E's table "What we tried against forgetting" (standard library only).

Run from any directory:

    python3 ese6180/Evaluation_Guided_Domain_Randomization/final_report/make_recipe_table.py

Writes ``final_report/tables/ppo_recipes.tex``, included in Appendix E with ``\\inputrows``.

Each seed of each continued CartPole/PPO study is classified at the last budget it reaches, up to
256,000 transitions:

- *collapsed*: it accepts no reference cell (the adaptive studies then stop that seed);
- *kept the region*: it survives to 256,000 and still accepts at least half (14) of the 28
  starting cells (the cells the parent accepts);
- *lost the region*: it survives to 256,000 and keeps fewer than 14.

Inputs are retained records only; nothing is trained or evaluated:

- ``midterm_assets/ppo_loop_data.json``: the targeted v5 runs (per-cell recovery counts);
- ``final_report/data/ppo_uniform_long.json``: the uniform arm (v4) and its continuation;
- ``final_report/data/ppo_later_studies.json``: every later study, v7-uniform included.

The classification is asserted against the counts that Appendix E's text relies on, so a change
in the records fails here rather than silently changing the table under the prose.
"""

from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
EGDR = HERE.parent
LOOP_JSON = EGDR / "midterm_assets" / "ppo_loop_data.json"
UNIFORM_LONG_JSON = HERE / "data" / "ppo_uniform_long.json"
LATER_JSON = HERE / "data" / "ppo_later_studies.json"
OUT = HERE / "tables" / "ppo_recipes.tex"

SEEDS = (0, 1, 2)
LAST = 256_000
STARTING = 28
KEEP_MIN = STARTING // 2  # "kept the region": at least half of the starting cells

# Table rows, grouped by how training transitions are allocated. Each row: (label, internal study
# code for messages only, never printed;
# source, expected (kept, lost, collapsed) over seeds 0/1/2).
V4LONG = "cartpole-ppo-boundary-v4-long"
GROUPS = (
    (
        "Length-based controller",
        (
            ("Refreshed frontier (main)", "v5", "v5", (0, 3, 0)),
            ("Uniform (main control)", "v4 + uniform-long", "uniform-long", (0, 3, 0)),
            (r"Fixed frontier, continued$^\ast$", "v4-long", V4LONG, (0, 0, 3)),
            ("Retention frontier", "v6-retention", "cartpole-ppo-boundary-v6-retention", (0, 3, 0)),
        ),
    ),
    (
        "Deficit sampler (shares held on target)",
        (
            ("Refreshed frontier", "v6-deficit", "cartpole-ppo-boundary-v6-deficit", (1, 0, 2)),
            (
                "Retention frontier",
                "v6-deficit-retention",
                "cartpole-ppo-boundary-v6-deficit-retention",
                (0, 0, 3),
            ),
            (
                "Phased returns",
                "v7",
                "cartpole-ppo-boundary-v7-phased",
                (1, 0, 2),
            ),
            (
                r"Phased returns + KL limit$^\dagger$",
                "v8",
                "cartpole-ppo-boundary-v8-kl",
                (2, 0, 1),
            ),
            ("Uniform, phased returns", "v7-uniform", "cartpole-ppo-boundary-v7-uniform", (0, 3, 0)),
        ),
    ),
)


def v5_rows() -> dict:
    """(seed, transitions) -> (accepted, kept) for the targeted v5 runs, from per-cell counts."""
    loop = json.loads(LOOP_JSON.read_text())
    threshold = loop["acceptance_threshold"]

    def accepted(record) -> set:
        n = record["episodes_per_condition"]
        return {c for c, k in record["recovery_counts"].items() if k / n >= threshold}

    parent = accepted(loop["reference"]["cartpole_ppo_nominal_v1"])
    assert len(parent) == STARTING, "the parent accepts 28 reference cells"
    rows = {}
    for name, record in loop["reference"].items():
        if "-adaptive-r" in name:
            seed = int(name.split("-adaptive-r")[1][:3])
            budget = int(name.rsplit("-t", 1)[1])
            cells = accepted(record)
            rows[seed, budget] = (len(cells), len(cells & parent))
    return rows


def uniform_rows() -> dict:
    """The uniform arm: v4 to 102,400 and its continuation to 256,000 (one record, whose first
    102,400 transitions reproduce v4 exactly, gate G2)."""
    record = json.loads(UNIFORM_LONG_JSON.read_text())
    assert record["checks"]["G1_prefix_reproduces_v4"]["passed"]
    rows = {
        (r["replicate"], r["transitions"]): (r["accepted"], r["retained"]) for r in record["rows"]
    }
    reading = record["reading"]
    for seed in SEEDS:  # the record's own reading agrees with its rows
        expected = (reading["accepted_at_256000"][str(seed)], reading["kept_at_256000"][str(seed)])
        assert rows[seed, LAST] == expected
    return rows


def later_rows() -> dict:
    out = {}
    for study in json.loads(LATER_JSON.read_text())["studies"]:
        out[study["study_id"]] = {
            (r["replicate"], r["transitions"]): (r["accepted"], r["kept"]) for r in study["rows"]
        }
    return out


def classify(rows: dict) -> list[tuple[str, int]]:
    """Per seed: (status, kept at the last budget reached, up to 256,000)."""
    out = []
    for seed in SEEDS:
        budgets = sorted(b for s, b in rows if s == seed)
        # A collapse is final in every record: no seed accepts a cell again after accepting none.
        first_zero = next((b for b in budgets if rows[seed, b][0] == 0), None)
        if first_zero is not None:
            assert all(rows[seed, b][0] == 0 for b in budgets if b >= first_zero), (seed, rows)
        last = max(b for b in budgets if b <= LAST)
        accepted, kept = rows[seed, last]
        if accepted == 0:
            out.append(("collapsed", kept))
        else:
            assert last == LAST, f"seed {seed} survives but stops at {last}"
            out.append(("kept" if kept >= KEEP_MIN else "lost", kept))
    return out


def main() -> None:
    sources = {"v5": v5_rows(), "uniform-long": uniform_rows(), **later_rows()}
    # Every later study appears in the table exactly once, as do the main pair.
    shown = {row[2] for _, rows in GROUPS for row in rows}
    assert shown == set(sources), (shown ^ set(sources))
    # v4-long is classified at 256,000; it also accepts no cell at any later checkpoint.
    v4long = sources[V4LONG]
    assert all(v4long[s, b][0] == 0 for s, b in v4long if b >= LAST)
    assert max(b for _, b in v4long) == 1_024_000

    status = {}
    lines = ["% Generated by final_report/make_recipe_table.py; do not edit."]
    for index, (group, rows) in enumerate(GROUPS):
        if index:
            lines.append(r"    \addlinespace")
        lines.append(rf"    \multicolumn{{5}}{{@{{}}l}}{{\emph{{{group}}}}} \\")
        for label, study, source, expected in rows:
            seeds = classify(sources[source])
            status[source] = [s for s, _ in seeds]
            counts = tuple(sum(s == k for s, _ in seeds) for k in ("kept", "lost", "collapsed"))
            assert counts == expected, f"{study}: {counts} != {expected}"
            kept = "/".join(r"$\times$" if s == "collapsed" else str(k) for s, k in seeds)
            lines.append(
                f"    \\quad {label} & {counts[0]} & {counts[1]} & {counts[2]} & {kept} \\\\"
            )

    # Claims in Appendix E's paragraph "What we tried against forgetting".
    length_based = [src for _, _, src, _ in GROUPS[0][1]]
    deficit = [src for _, _, src, _ in GROUPS[1][1]]
    deficit_targeted = [s for s in deficit if s != "cartpole-ppo-boundary-v7-uniform"]
    # No seed under the length-based controller keeps the region.
    assert all(s != "kept" for src in length_based for s in status[src])
    # Every targeted seed that survives the deficit sampler keeps the region ...
    survivors = [s for src in deficit_targeted for s in status[src] if s != "collapsed"]
    assert survivors and all(s == "kept" for s in survivors)
    # ... most targeted seeds under it collapse, at least one in every study ...
    collapsed = sum(s == "collapsed" for src in deficit_targeted for s in status[src])
    assert collapsed > len(survivors) and all("collapsed" in status[src] for src in deficit_targeted)
    # ... and the uniform law under the same sampler survives but loses the region in every seed.
    assert status["cartpole-ppo-boundary-v7-uniform"] == ["lost"] * len(SEEDS)

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n")
    print(f"wrote {OUT.relative_to(EGDR)}")


if __name__ == "__main__":
    main()
