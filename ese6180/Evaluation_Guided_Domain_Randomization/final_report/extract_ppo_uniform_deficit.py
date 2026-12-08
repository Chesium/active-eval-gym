"""Extract the compact record of the uniform control under v7's settings.

Study: `artifacts/experiments/cartpole-ppo-boundary-v7-uniform` (deficit-phased controller,
uniform target shares). Comparator: `cartpole-ppo-boundary-v7-phased`. Pre-registration:
`ese6180/discussions/2026-12-08-ppo-uniform-deficit-preregistration.md`.

Reads only JSON records, never evaluation shards or training arrays. It re-derives, independently
of `scripts/analyze_ppo_v7_uniform.py` on branch `ppo-uniform-deficit`:

- accepted and kept cells per checkpoint, from the reference metric summaries;
- the cumulative total variation of manipulation check M, from `training-complete.json`;
- the per-seed primary outcome and the reading D1-D4;
- realized exposure per interval;

and asserts that they equal the analysis script's `comparison/summary.json` and the runner's
`analysis/summary.json`. The integrity gates are taken from `comparison/integrity.json`; the
parent reference evaluation is also re-compared with v5 and v7 here, cell by cell.

Standard library only. Run from the master checkout:

    python3 ese6180/Evaluation_Guided_Domain_Randomization/final_report/extract_ppo_uniform_deficit.py

Writes `final_report/data/ppo_uniform_deficit.json` next to this script.
"""

import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
EXPERIMENTS = ROOT / "artifacts/experiments"
STUDY_ID = "cartpole-ppo-boundary-v7-uniform"
V7_ID = "cartpole-ppo-boundary-v7-phased"
V5_ID = "cartpole-ppo-boundary-v5-adaptive"
PARENT_ID = "cartpole_ppo_nominal_v1"
PREREGISTRATION = "ese6180/discussions/2026-12-08-ppo-uniform-deficit-preregistration.md"
RESULTS_NOTE = "ese6180/discussions/2026-12-08-ppo-uniform-deficit-results.md"
BRANCH = "ppo-uniform-deficit"
REPLICATES = (0, 1, 2)
ROUND = 25_600
BUDGET = 256_000
TAU = 0.9
CELLS = 143
M_LIMIT = 0.05
D1_MIN_KEPT = 18
D2_MAX_KEPT = 5
SHORT_POLE_M = 0.3
CELL_FIELDS = ("episode_count", "recovery_count", "survival_count", "recovery_rate", "aggregate")
READINGS = {
    "D1": "exposure control keeps the region for both laws",
    "D2": "uniform still loses the region under exposure control",
    "D3": "collapse is not specific to targeting",
    "D4": "mixed; no summary claim",
}


class Reader:
    """Read JSON records and remember the SHA-256 of every file read."""

    def __init__(self) -> None:
        self.files_sha256: dict[str, str] = {}

    def __call__(self, path: Path) -> dict:
        content = path.read_bytes()
        self.files_sha256[str(path.relative_to(ROOT))] = hashlib.sha256(content).hexdigest()
        return json.loads(content)


def reference(read: Reader, study: Path, checkpoint: str) -> dict[str, dict]:
    path = study / "evaluations/reference" / checkpoint / "metrics_v1/summary.json"
    return {c["condition_id"]: c for c in read(path)["cells"]}


def accepted(cells: dict[str, dict]) -> set[str]:
    return {cid for cid, c in cells.items() if c["recovery_rate"] >= TAU}


def length(condition_id: str) -> float:
    return float(condition_id.split("length-p")[1].replace("p", "."))


def checkpoint_rows(read: Reader, study: Path, parent: set[str]) -> list[dict]:
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            cells = reference(read, study, Path(record["checkpoint"]).name)
            assert len(cells) == 273 and all(c["episode_count"] == 64 for c in cells.values())
            now = accepted(cells)
            rows.append(
                {
                    "replicate": seed["replicate_id"],
                    "transitions": record["transitions"],
                    "accepted": len(now),
                    "kept": len(now & parent),
                    "gained": len(now - parent),
                    "lost": len(parent - now),
                }
            )
    return rows


def cumulative_tv(seed: dict) -> float:
    """v7's `verify_arm`: |sum of round budget x target - realized|_1 / 2 / realized."""

    earned = [0.0] * CELLS
    realized = [0] * CELLS
    for record in seed["rounds"]:
        for i in range(CELLS):
            earned[i] += ROUND * record["target_transition_shares"][i]
            realized[i] += record["interval_transition_counts"][i]
    return sum(abs(e - r) for e, r in zip(earned, realized, strict=True)) / 2 / sum(realized)


def exposure(read: Reader, study: Path) -> list[dict]:
    initial = read(study / "targets/r000/round-00.json")
    parent = initial["accepted_mask"]
    short = [length(cid) <= SHORT_POLE_M + 1e-12 for cid in initial["condition_ids"]]
    rows = []
    for seed in read(study / "training-complete.json")["seeds"]:
        for record in seed["rounds"]:
            target, actual = record["target_transition_shares"], record["interval_transition_shares"]
            pick = lambda values, mask: sum(v for v, m in zip(values, mask, strict=True) if m)  # noqa: E731
            rows.append(
                {
                    "replicate": seed["replicate_id"],
                    "interval": [record["transitions"] - ROUND, record["transitions"]],
                    "tv": sum(abs(t - a) for t, a in zip(target, actual, strict=True)) / 2,
                    "short_pole_target": pick(target, short),
                    "short_pole_actual": pick(actual, short),
                    "parent_accepted_target": pick(target, parent),
                    "parent_accepted_actual": pick(actual, parent),
                }
            )
    return rows


def classify(seeds: list[dict], rows: list[dict]) -> tuple[dict, str]:
    per_seed = {}
    for seed in seeds:
        mine = [r for r in rows if r["replicate"] == seed["replicate_id"]]
        zero = min((r["accepted"] for r in mine), default=0) == 0
        if seed["stop_reason"] == "no-accepted-conditions" or zero:
            per_seed[seed["replicate_id"]] = {"collapsed": True, "kept_at_256000": None}
        elif seed["stop_reason"] is None and seed["completed_transitions"] == BUDGET:
            final = next(r for r in mine if r["transitions"] == BUDGET)
            per_seed[seed["replicate_id"]] = {"collapsed": False, "kept_at_256000": final["kept"]}
        else:
            per_seed[seed["replicate_id"]] = {
                "collapsed": False,
                "kept_at_256000": None,
                "other_stop": True,
            }
    if any(o.get("other_stop") for o in per_seed.values()):
        return per_seed, "D4"
    survivors = [o["kept_at_256000"] for o in per_seed.values() if not o["collapsed"]]
    if not survivors:
        return per_seed, "D3"
    if all(k >= D1_MIN_KEPT for k in survivors):
        return per_seed, "D1"
    if all(k <= D2_MAX_KEPT for k in survivors):
        return per_seed, "D2"
    return per_seed, "D4"


def same_parent(read: Reader, study: Path, other: Path) -> bool:
    a, b = reference(read, study, PARENT_ID), reference(read, other, PARENT_ID)
    return a.keys() == b.keys() and all(
        a[k][f] == b[k][f] for k in a for f in CELL_FIELDS
    )


def main() -> None:
    read = Reader()
    study, v7, v5 = EXPERIMENTS / STUDY_ID, EXPERIMENTS / V7_ID, EXPERIMENTS / V5_ID
    protocol = read(study / "protocol/adaptive-protocol.json")
    prereg = read(study / "protocol/preregistration.json")
    relaunch = read(study / "protocol/relaunch.json")
    restoration = read(study / "restored-v4-long-calibration/restoration.json")
    integrity = read(study / "comparison/integrity.json")
    comparison = read(study / "comparison/summary.json")
    analysis_path = study / "analysis/summary.json"
    analysis = read(analysis_path)

    parent = accepted(reference(read, study, PARENT_ID))
    assert len(parent) == 28
    rows = checkpoint_rows(read, study, parent)
    v7_rows = checkpoint_rows(read, v7, accepted(reference(read, v7, PARENT_ID)))

    # The runner's analysis rows and the analysis script's outcome rows must agree.
    runner = {(r["replicate_id"], r["transitions"]): r for r in analysis["rows"]}
    script = {
        (r["replicate_id"], r["transitions"]): r
        for r in comparison["outcomes"]
        if r["transitions"] > 0
    }
    assert set(runner) == set(script) == {(r["replicate"], r["transitions"]) for r in rows}
    for r in rows:
        key = (r["replicate"], r["transitions"])
        for source in (runner[key], script[key]):
            assert source["accepted"] == r["accepted"]
            assert source["retained_parent"] == r["kept"]
            assert source["gained_parent"] == r["gained"]
            assert source["lost_parent"] == r["lost"]

    seeds = read(study / "training-complete.json")["seeds"]
    tv = {str(s["replicate_id"]): cumulative_tv(s) for s in seeds}
    for key, value in comparison["manipulation_check"]["cumulative_tv"].items():
        assert abs(tv[str(key)] - value) < 1e-12, (key, tv[str(key)], value)
    manipulation = all(v <= M_LIMIT for v in tv.values())
    assert manipulation == comparison["manipulation_check"]["passes"]

    gates = integrity["gates"]
    parent_checks = {
        "parent_reference_cells_equal_v5": same_parent(read, study, v5),
        "parent_reference_cells_equal_v7": same_parent(read, study, v7),
    }
    gates_pass = integrity["all_pass"] and all(parent_checks.values())
    per_seed, code = classify(seeds, rows)
    assert {str(k): v for k, v in per_seed.items()} == {
        str(k): v for k, v in comparison["primary"].items()
    }
    if not gates_pass:
        reading = {"code": None, "label": "not read: an integrity gate failed"}
    elif not manipulation:
        reading = {"code": None, "label": "uninterpretable: manipulation check M failed"}
    else:
        assert code == comparison["reading"]
        reading = {"code": code, "label": READINGS[code]}

    exposure_rows = exposure(read, study)
    v7_exposure = exposure(read, v7)
    v7_seeds = read(v7 / "training-complete.json")["seeds"]
    v7_comparison = read(v7 / "comparison/summary.json")
    accounting = [
        {
            "replicate_id": s["replicate_id"],
            "completed_transitions": s["completed_transitions"],
            "unrun_transitions": s["unrun_transitions"],
            "stop_reason": s["stop_reason"],
        }
        for s in seeds
    ]
    assert accounting == analysis["seed_accounting"]
    record = {
        "schema_version": 1,
        "generated_utc": datetime.now(UTC).isoformat(timespec="seconds"),
        "status": "development control, three seeds; descriptive, not confirmatory",
        "study_id": STUDY_ID,
        "label": "v7 settings, uniform",
        "kind": "adaptive",
        "source": str(analysis_path.relative_to(ROOT)),
        "source_sha256": read.files_sha256[str(analysis_path.relative_to(ROOT))],
        "note": (
            "rows: kept = starting (parent-accepted) reference cells still accepted, of 28; "
            "accepted of 273; recovery rate >= 0.90 over 64 deterministic episodes"
        ),
        "design": {
            "controller": "transition-deficit-phased-v1",
            "target_rule": "uniform-targets-v1 (1/143 on every discovery cell, every round)",
            "comparator": V7_ID,
            "stop_rule": "stop a seed when discovery accepts no training cell",
            "replicates": list(REPLICATES),
            "rounds": 10,
            "transitions_per_round": ROUND,
        },
        "code": {
            "branch": BRANCH,
            "base_commit": "9aee23e",
            "launch_commit": protocol["source"]["git_commit"],
            "source_dirty": protocol["source"]["source_dirty"],
            "development_record_flag": protocol["development_record"],
            "first_attempt": relaunch["attempt_1"],
            "tests": relaunch["tests"],
        },
        "preregistration": {
            "path": PREREGISTRATION,
            "prefix_sha256": prereg["sha256"],
            "prefix_bytes": prereg["bytes"],
        },
        "calibration": {
            "sha256": protocol["initial_calibration"]["sha256"],
            "restored_shards_identical": restoration["all_shards_identical"],
        },
        "seed_accounting": accounting,
        "checks": {"gates": gates, **parent_checks, "all_pass": gates_pass},
        "manipulation": {
            "rule": f"cumulative_tv <= {M_LIMIT} in every seed (v7's verify_arm computation)",
            "cumulative_tv": tv,
            "passes": manipulation,
            "v7_cumulative_tv": {
                str(r["replicate_id"]): r["cumulative_tv"]
                for r in v7_comparison["exposure"]["Phased deficit (v7)"]
            },
        },
        "primary": {str(k): v for k, v in per_seed.items()},
        "reading": reading,
        "rows": [{k: r[k] for k in ("replicate", "transitions", "accepted", "kept")} for r in rows],
        "rows_detailed": rows,
        "exposure_per_interval": exposure_rows,
        "comparator_v7": {
            "study_id": V7_ID,
            "seed_accounting": [
                {
                    "replicate_id": s["replicate_id"],
                    "completed_transitions": s["completed_transitions"],
                    "stop_reason": s["stop_reason"],
                }
                for s in v7_seeds
            ],
            "primary": {str(k): v for k, v in classify(v7_seeds, v7_rows)[0].items()},
            "rows_detailed": v7_rows,
            "exposure_per_interval": v7_exposure,
        },
        "files_sha256": read.files_sha256,
    }
    output = HERE / "data/ppo_uniform_deficit.json"
    output.write_text(json.dumps(record, indent=1) + "\n")
    print(f"Wrote {output.relative_to(ROOT)}")
    print("gates:", "pass" if gates_pass else "FAIL", "| M:", "pass" if manipulation else "FAIL")
    print("cumulative_tv:", {k: round(v, 4) for k, v in tv.items()})
    print("primary:", record["primary"])
    print("reading:", reading)


if __name__ == "__main__":
    main()
