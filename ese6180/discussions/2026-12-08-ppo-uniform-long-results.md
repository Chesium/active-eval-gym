# Results: uniform-arm PPO control to 256,000 transitions (C013)

Written 8 December 2026, 09:55 +08, on chesiumx, after the run finished. Pre-registration:
[2026-12-08-ppo-uniform-long-preregistration.md](2026-12-08-ppo-uniform-long-preregistration.md)
(written 09:20 +08, before launch; one dated post-launch note about a runner bug).

**Status:** development control with three seeds, every seed and checkpoint reported. Both
integrity gates pass. **Reading by the pre-registered rule: R1** (the drift is not specific to
targeting). Descriptive, not confirmatory.

## Outcome in one paragraph

Continued under the same PPO settings, the uniform (`background`) arm loses all 28 starting cells
in every seed: it keeps 6/2/8 at 128,000 and 0/0/0 at 153,600 and every later checkpoint. No
seed collapses. Accepted cells keep rising and end at 62/55/68 at 256,000, against v5's 61/68/58.
From 153,600 on, every accepted cell has a pole half-length of 0.3 m or less, and the nominal cell
(0°, 0.5 m) recovers in 0 of 64 episodes. The refreshed frontier (v5) loses the starting region
more slowly. It keeps 23/19/25 at 128,000 and 13/22/22 at 153,600, and reaches 0/0/0 only at
230,400.

## Integrity gates

| Gate | Result | Evidence |
|---|---|---|
| G1: the 102,400 prefix reproduces v4 `background` | **pass** | `long-run/prefix-verification.json`: for seeds 0/1/2 the policy and optimizer SHA-256, the sampler state and all 28 raw training columns are equal; the calibration is reproduced exactly. The extractor re-reads the policy and optimizer hashes from both studies' training summaries; they are equal. |
| G2: the evaluations at 25,600–102,400 equal v4 | **pass** | 3,549 cells (the parent plus 12 shared checkpoints × 273): episode, recovery and survival counts and every aggregate episode metric are identical to v4's; 0 differ. The accepted / retained totals equal the pre-registered table. |

Also checked:
- The runner confirmed that every arm's target vector equals v4's.
- The per-cell rows computed from the metric summaries equal `long-run/summary.json`.
- Each of the 31 checkpoints has 273 cells of 64 episodes.

So the uniform rows up to 102,400 are v4's `background` rows, and the later rows continue the
same training runs.

## Per-seed results, uniform next to v5

Seeds 0/1/2. *Accepted* is of the 273 reference cells. *Gained*, *lost* and *kept* are relative to
the parent's 28 accepted cells (the starting cells). The acceptance threshold is a recovery rate of
at least 0.90 over 64 episodes.

| Transitions | Uniform accepted | gained | lost | **kept** | v5 accepted | gained | lost | **kept** |
|---:|---|---|---|---|---|---|---|---|
| 25,600 | 30/30/28 | 2/2/0 | 0/0/0 | **28/28/28** | 30/27/29 | 2/0/1 | 0/1/0 | **28/27/28** |
| 51,200 | 33/34/33 | 6/9/6 | 1/3/1 | **27/25/27** | 29/31/29 | 1/5/2 | 0/2/1 | **28/26/27** |
| 76,800 | 42/41/46 | 20/19/22 | 6/6/4 | **22/22/24** | 39/38/36 | 12/11/9 | 1/1/1 | **27/27/27** |
| 102,400 | 43/40/50 | 29/27/31 | 14/15/9 | **14/13/19** | 51/54/45 | 24/30/18 | 1/4/1 | **27/24/27** |
| 128,000 | 48/42/52 | 42/40/44 | 22/26/20 | **6/2/8** | 54/50/56 | 31/31/31 | 5/9/3 | **23/19/25** |
| 153,600 | 52/55/52 | 52/55/52 | 28/28/28 | **0/0/0** | 58/70/56 | 45/48/34 | 15/6/6 | **13/22/22** |
| 179,200 | 63/49/68 | 63/49/68 | 28/28/28 | **0/0/0** | 60/72/65 | 57/50/48 | 25/6/11 | **3/22/17** |
| 204,800 | 53/49/54 | 53/49/54 | 28/28/28 | **0/0/0** | 68/80/71 | 68/65/62 | 28/13/19 | **0/15/9** |
| 230,400 | 62/52/59 | 62/52/59 | 28/28/28 | **0/0/0** | 59/75/82 | 59/75/82 | 28/28/28 | **0/0/0** |
| 256,000 | 62/55/68 | 62/55/68 | 28/28/28 | **0/0/0** | 61/68/58 | 61/68/58 | 28/28/28 | **0/0/0** |

Sources:
- Uniform: `artifacts/experiments/cartpole-ppo-boundary-v4-uniform-long/metrics_v1/{pilot,pilot-snapshots}/summary.json`, through `final_report/data/ppo_uniform_long.json`.
- v5: `artifacts/experiments/cartpole-ppo-boundary-v5-adaptive/analysis/summary.json`.

The parent accepts 28 cells.

## Reading by the pre-registered rule

- **Primary outcome**, starting cells kept at 256,000: **0/0/0**.
- **Collapse** (0 accepted at any checkpoint): none. The lowest count at any checkpoint is 28.
- **R1** needs every seed to keep at most 5 at 256,000, or to collapse. All three keep 0, so
  **R1 holds**. R2 (every seed keeps at least 20) does not.
- **Pre-registered report for R1:** "under continued PPO both laws lose the starting region, and
  targeting loses it more slowly up to about 150,000."
  - In these numbers, the refreshed frontier keeps more starting cells than uniform:
    - at every checkpoint from 76,800 to 179,200, in every seed;
    - at 204,800 in seeds 1 and 2; seed 0 has 0 in both arms there.
  - At 153,600 it keeps 13/22/22, against 0/0/0.
  - The gap lasts past 150,000: until 179,200 in seed 0 and until 204,800 in seeds 1 and 2.
  - Both laws keep 0 from 230,400.

## Descriptive observations (not pre-registered outcomes)

- **Where the accepted set moves.**
  - Uniform, accepted cells with half-length ≤ 0.3 m, mean of seeds: 28.3 at 102,400, 42.0 at
    128,000, 53.0 at 153,600, 61.7 at 256,000.
  - At the parent's lengths (0.5 m, and 0.75 m or more), uniform keeps 0 accepted cells from
    153,600 in every seed.
  - The nominal cell (0°, 0.5 m) recovers at a rate of 0.00 at every checkpoint from 153,600,
    in every uniform seed.
    For v5 the rate is 1.00 at 153,600 and 0.00 at 256,000.
- **Exposure drifts from uniform.** Same controller and audit as v4:
  `analyze_ppo_boundary_sampling.py`, `sampling-diagnosis/summary.json`.
  - The arm's *target* is uniform transition shares over the 143 discovery conditions.
  - The *realized* shares drift as training goes on:
    - short poles (≤ 0.3 m): 67.4% over 0–256,000, against a 53.8% target, and 69–77% (mean
      over seeds) in each 25,600 interval after 102,400;
    - the parent's 28 accepted conditions: 4.0%, against 10.5%, and 0.6–1.2% (mean over seeds)
      in each interval after 102,400;
    - long poles (> 0.5 m): 27.6%, against 38.5%.
  - Mean total variation from the target: 0.21, against 0.16 for v4's `background` over its
    first 102,400.
  - So "uniform" means uniform *target* shares under the duration-correcting controller. The
    late training data are increasingly short-pole data. This holds for both laws and is part of
    what the comparison measures. It is not a failure of this run.
- **Turnover.** Jaccard similarity of each accepted set to the previous checkpoint's, at
  204,800 / 230,400 / 256,000:
  - seed 0: 0.84 / 0.85 / 1.00;
  - seed 1: 1.00 / 0.94 / 0.95;
  - seed 2: 0.79 / 0.92 / 0.87.

  At 179,200 the values are 0.37–0.49. The set turns over less late, but this is no claim of
  convergence.

## Timings

The stages followed v4-long's order through `scripts/run_ppo_transition_balanced_pilot.py
--uniform-long`. Times are from the study's `run-timing.json`.

| Stage | Seconds |
|---|---:|
| prepare | 3.8 |
| discovery evaluate / analyze | 16.5 / 6.0 |
| targets | 1.8 |
| calibrate | 23.5 |
| smoke train / evaluate / analyze | 6.8 / 7.9 / 5.2 |
| pilot train (`--workers 3`) | 39.9 |
| prefix check (first attempt, argument error; see below) | 1.8 (failed) |
| prefix check | 2.2 |
| exposure audit | 2.3 |
| pilot evaluate / analyze (`--workers 12`) | 208.7 / 20.3 |
| pilot-snapshots evaluate / analyze (`--workers 12`) | 1317.3 / 100.7 |
| figures | 2.7 |
| long-run outcomes | 2.5 |
| **Sum of completed stages** | **1768 s ≈ 29.5 min** |

- **Wall clock:** 09:20:11 to 09:50:44 +08, 30.5 min. This includes about 1 min stopped while
  the runner bug was fixed.
- **Comparison with v4-long:** v4-long took about 13 min for 18 checkpoints. This run evaluated
  30 child checkpoints, and the snapshot stage took most of the time.
- **Disk:** the study occupies 7.1 GB, with 8,775 raw evaluation shards, all kept.

## Provenance

- **Branch** `ppo-uniform-long` (local, not pushed), from `ppo-boundary-s4-s5` (5fd987d):
  - `075db1c`: the config, the prefix-check generalization (`--arm`, `--expected-transitions`),
    the runner's `--uniform-long` mode, and the tests.
  - `c3ab88a`: the runner bug fix only.
- **Commits by stage.** Every stage ran with `source_dirty: false`, and the protocol records
  `development_record: false`. No `--allow-dirty` was passed.
  - `075db1c`: prepare, discovery, targets, calibration, smoke, and pilot training.
  - `c3ab88a`: the prefix check onwards (pilot and snapshot evaluations).
  - `src/` and the config are byte-identical in the two commits.
- **Runner bug.** The first prefix-check attempt failed with an argument error before reading any
  data. The new `arm` flag list was shadowed by the runner's `for arm in ...` loop. It is recorded
  as `failed` in `run-timing.json` and in the pre-registration's post-launch note.
- **Packages:** gymnasium 1.3.0, stable-baselines3 2.9.0, torch 2.14.0, numpy 2.5.2.
- **SHA-256 of study files:**
  - `long-run/summary.json`: `31981ef2c1cefaa4f0299be829a9812e5bb34db84a9e0d655d54b5ca6d7d228c`;
  - `long-run/prefix-verification.json`: `31af5005b9b26cfec071b1b918c9a0580da383226725bf68fe814bdb1458e48a`.

  The extract lists the hash of every file it read.

## Caveats (keep in the report)

- **Different runner from v5.** This control uses the fixed-arm runner (`train` per tier); v5 used
  the adaptive runner. Both use the same parent, seeds, PPO settings, transition-share controller,
  reference grid, episodes and threshold.
- **Declared after v5 was seen.** The control and its reading rule were fixed on 8 December, after
  v5's results were known.
- **Three development seeds** (0/1/2, the same as v4 and v5). The outcome is descriptive, and no
  test is reported.
- **Realized exposure is not uniform late in training** (see above).
- **Not run:** more seeds, a uniform arm under `target_kl`, more targeted variants, a nominal-only
  continuation, and the confirmatory tier.

## Files

- Study: `artifacts/experiments/cartpole-ppo-boundary-v4-uniform-long/`. Figures are in
  `figures/pilot/`, including `long-run-learning-curves.pdf`.
- Compact record:
  `ese6180/Evaluation_Guided_Domain_Randomization/final_report/data/ppo_uniform_long.json`.
  - It holds the rows, the per-cell recovery counts at every checkpoint, the gates, the reading
    and the v5 comparator rows.
  - It is written by `.../final_report/extract_ppo_uniform_long.py` (standard library, reads
    summary JSONs only).
