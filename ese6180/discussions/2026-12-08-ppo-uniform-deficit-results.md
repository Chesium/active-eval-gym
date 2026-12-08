# Results: uniform control under v7's settings (deficit-phased controller)

Written 8 December 2026, about 11:50 +08, on chesiumx, by W4, after the run finished.
Pre-registration:
[2026-12-08-ppo-uniform-deficit-preregistration.md](2026-12-08-ppo-uniform-deficit-preregistration.md)
(written about 10:55 +08, before launch; three dated post-launch notes, all written before any
outcome was read).

**Status:** development control with three seeds; every seed and checkpoint reported. All 12
integrity gates pass, and manipulation check M passes. **Reading by the pre-registered rule: D2,
uniform still loses the region under exposure control.** Descriptive, not confirmatory.

## Outcome in one paragraph

The study ran v7's settings: the `transition-deficit-phased-v1` controller, the same PPO settings,
seeds, budget, stop rule and reference evaluation. The only change was uniform target shares on all
143 training cells. The realized exposure tracked the target: cumulative total variation was
0.036 / 0.031 / 0.038, against v7's 0.034 / 0.032 / 0.029. The parent-accepted training cells got
about 10% of transitions over the run, against a 10.5% target. Under the length-based controller
(W1's uniform continuation) they got 4%, and about 1% late. Even so, every uniform seed lost the
whole starting region. Each kept **0 of the 28 starting cells at 256,000**, and none collapsed: the
fewest cells accepted at any checkpoint was 29. v7's single survivor kept 26 of 28. The four
survivors of the targeted deficit-controller studies (v6-deficit, v7, v8) kept 18–26. At 256,000
every cell the uniform seeds accept has a pole half-length of 0.3 m or less, and the nominal cell
(0°, 0.5 m) recovers in 0 of 64 episodes in all three seeds.

## Integrity gates and manipulation check

| Check | Result | What was compared |
|---|---|---|
| G1 pre-registration and tests | pass | The pre-launch text is an unchanged prefix (SHA-256 `aaf6c7ed…adec2`, 12,080 bytes, in `protocol/preregistration.json`). `tests/test_ppo*.py`: 297 passed on the launch commit `41617bb` (`protocol/relaunch.json`). |
| G2 source clean | pass | `source_dirty: false`, no changed paths, commit `41617bb`; the archive hashes match. No `--allow-dirty` (the adaptive runner has none). |
| G3 settings differ from v7 only in the target rule | pass | Equal base spec, base-config file name and SHA-256 (`56956e68…`), runtime packages and every other setting. The differences are `study_id`, `frontier_rule`, `ppo_overrides` (`{}`, new key) and `baseline_study` (calibration location; see G4). |
| G4 calibration equals v7's | pass | The summary SHA-256 is `f17abd67…4d804`, as v7 recorded. All 143 restored raw shards equal both the summary's digests and v4-long's pruning manifest. |
| G5 initial discovery equals v7's | pass | 143 cells × 32 episodes: every per-episode row (trajectory SHA-256 included) and every per-cell metric. |
| G6 parent reference equals v5's and v7's | pass | 273 cells × 64 episodes: every per-episode row (trajectory SHA-256 included) and every per-cell metric. The extractor re-checked the cells against both. |
| G7 reference episode seeds | pass | All 31 reference evaluations use v7's parent seed list. |
| G8 controller state before the first update | pass | Phase, credit, live episodes, length estimates, completed episodes and revision equal v7's in every seed; the round-0 accepted mask too. |
| G9 parent migration | pass | Policy and optimizer hashes equal v7's in every seed. |
| G10 resolved PPO settings and policy seed | pass | Equal to v7's in every seed (`target_kl: null`). |
| G11 first resets and initial policy | pass | The first 8 resets (worker, cell, reset seed, reset state) and the first rollout's policy hash equal v7's in every seed. |
| G12 every target uniform | pass | All 30 round targets are exactly 1/143 per cell. |
| **M** cumulative TV ≤ 0.05 in every seed | **pass** | 0.0361 / 0.0311 / 0.0379. v7's own `verify_arm` function computes it, and also checks the 30 seals, the 30 re-derived targets and the 3 credit ledgers. The extractor recomputed it from `training-complete.json` and got the same values. |

So the uniform runs start from v7's state exactly, and differ from v7 only in the target shares
from the first training transition on.

## Per-seed results, uniform next to v7

Seeds 0/1/2. *Accepted* is of the 273 reference cells. *Gained*, *lost* and *kept* are relative to
the parent's 28 accepted cells (the starting cells). Acceptance: recovery rate ≥ 0.90 over 64
deterministic episodes. "–" means that v7 seed 0 stopped at 230,400 (no accepted discovery cell).

| Transitions | Uniform accepted | gained | lost | **kept** | v7 accepted | v7 **kept** |
|---:|---|---|---|---|---|---|
| 25,600 | 30/29/30 | 2/1/2 | 0/0/0 | **28/28/28** | 27/27/27 | **26/27/26** |
| 51,200 | 31/30/31 | 4/2/5 | 1/0/2 | **27/28/26** | 30/29/28 | **28/28/27** |
| 76,800 | 38/43/42 | 14/19/23 | 4/4/9 | **24/24/19** | 40/35/33 | **25/28/28** |
| 102,400 | 49/44/39 | 30/29/28 | 9/13/17 | **19/15/11** | 44/41/43 | **25/27/27** |
| 128,000 | 45/47/50 | 30/41/43 | 13/22/21 | **15/6/7** | 56/57/53 | **25/27/27** |
| 153,600 | 55/57/60 | 44/55/56 | 17/26/24 | **11/2/4** | 54/58/60 | **22/25/27** |
| 179,200 | 68/51/48 | 61/51/44 | 21/28/24 | **7/0/4** | 66/58/62 | **19/25/27** |
| 204,800 | 51/69/33 | 47/69/33 | 24/28/28 | **4/0/0** | 67/69/66 | **19/21/28** |
| 230,400 | 55/78/72 | 55/75/72 | 28/25/28 | **0/3/0** | 0/73/71 | **0/23/28** |
| 256,000 | 50/79/39 | 50/79/39 | 28/28/28 | **0/0/0** | –/93/0 | **–/26/0** |

Sources: `artifacts/experiments/cartpole-ppo-boundary-v7-uniform/analysis/summary.json` and
`comparison/summary.json`, through `final_report/data/ppo_uniform_deficit.json`. The extractor
recomputed every row from the metric summaries. v7: `cartpole-ppo-boundary-v7-phased`, same
computation.

## Reading by the pre-registered rule

- **Primary outcome per seed:** seed 0 survives, keeping 0/28 (50 accepted); seed 1 survives,
  keeping 0/28 (79 accepted); seed 2 survives, keeping 0/28 (39 accepted). No seed stopped, and no
  checkpoint accepts 0 cells.
- D1 needs every survivor to keep ≥ 18; none does. **D2** needs at least one survivor and every
  survivor ≤ 5; all three keep 0. **D2 holds.** D3 (all collapse) does not hold.
- **Report sentence (D2, as pre-registered, numbers filled):** "Even with exposure held to its
  target (cumulative total variation ≤ 0.038), the uniform law loses the starting region: its three
  surviving seeds keep 0 of 28 at 256,000, while the four surviving targeted seeds under the same
  controllers keep 18–26 (three development seeds per study)."

## Secondary outcomes (descriptive only)

- **Collapse count:** 0 of 3 uniform seeds, against 2 of 3 for v7 and 8 of 12 across the targeted
  deficit-controller studies. These are three seeds, so this is no claim that uniform sampling
  prevents collapse. The uniform runs never stop, but they also never keep the region.
- **Speed of loss.** At 102,400 uniform keeps 19/15/11 and v7 keeps 25/27/27. At 153,600 the
  figures are 11/2/4 and 22/25/27. W1's uniform arm under the length-based controller kept
  14/13/19 at 102,400 and 6/2/8 at 128,000, and 0/0/0 from 153,600. Exposure control slows the
  uniform loss by about one to three checkpoints, and it ends at 0 all the same.
- **Where the accepted set moves.** At 256,000 every accepted uniform cell has half-length ≤ 0.3 m
  (50/79/39 of 50/79/39), and the nominal cell's recovery rate is 0.00 in every seed. v7 seed 1
  keeps the nominal cell at 1.00, with 64 of its 93 accepted cells short.
- **Realized exposure per 25,600 interval** (realized against target, seeds 0/1/2):
  - short poles (77 of 143 cells, target 53.8%): 46–63% in each interval, and 56.2 / 55.5 / 56.1%
    over the run. W1's uniform arm under the length-based controller: 67% over the run, 69–77%
    after 102,400.
  - parent-accepted training cells (15 of 143 cells, target 10.5%): 3.4–17.3% in each interval, and
    10.0 / 10.2 / 9.9% over the run. W1's: 4.0% over the run, 0.6–1.2% after 102,400.
  - v7 targeted the parent cells at 5.2–16.6% per interval and realized 3.3–21.8%.
  - Per-interval total variation is 0.22–0.47 for uniform and 0.17–0.33 for v7. The deficit
    controller corrects across intervals, not within one: credit carries over, at most one episode
    runs per cell, and an episode lasts up to 500 steps. M measures the cumulative tracking.
  - Source: `exposure_per_interval` in the extract.

## What this adds to the record

- With W1's result (R1), the late loss is not specific to targeting under either controller.
- With exposure drift removed, uniform sampling still loses the region. The targeted seeds that
  survive under the same controllers keep most of it.
- The difference shows only among survivors: 4 of 12 targeted seeds survive, and 3 of 3 uniform
  seeds do. So exposure drift does not explain the uniform loss.
- Within this record, keeping the starting region goes with targeting, for the seeds that survive
  the collapse.

## Caveats

- Three development seeds. The control was declared after v5–v8 were seen. It is descriptive, not
  a test.
- The code is v7's source plus the v8 `target_kl` option (a no-op when undeclared; G10) and the
  new target rule. It is not v7's source byte for byte. G5, G6 and G8–G11 show identical behaviour
  up to the first training transition.
- The runner hard-codes `development_record: true` and the protocol comment "historical
  fixed-frontier long run; no new matched control". Both were left unchanged.
- v4-long's calibration shards had been pruned. They were regenerated bit for bit into this
  study's `restored-v4-long-calibration/` and verified against the pruning manifest (G4).
- Under uniform targets the per-round discovery evaluations only serve the stop rule.
- The survivor comparison sets 3 uniform survivors against 4 targeted survivors taken from four
  different studies (v6-deficit, v7, v8; v6-deficit-retention has none). v8 also adds `target_kl`.

## Timings

- First attempt: 02:55:02–02:55:04 UTC. It failed in `prepare` (pruned calibration shards).
- Restore and relaunch preparation: about 5 min.
- Relaunch: 03:00:11 → 03:43:41 UTC, **43.5 min** (runner `elapsed_seconds` 2,602).
  - Initial discovery took until 03:00:34. Training plus per-round discovery for 3 seeds in
    parallel took until 03:09:13; pure training time was 46–48 s per seed. The 31 reference
    evaluations took about 34 min, with 12 workers.
- Disk: 9.5 GB, 12,610 raw evaluation shards, all kept.

## Provenance

- **Branch** `ppo-uniform-deficit` (local, not pushed), in the worktree
  `/home/chesium/active-eval-gym-uniform-deficit`. It starts from `9aee23e`, the tip of
  `ppo-boundary-retention-diagnostics`, whose source is byte-identical to v8-kl's archive.
  - `d623895`: the target rule `uniform-targets-v1` (`select_frontier` and its rule check; 17
    lines), the config, `scripts/analyze_ppo_v7_uniform.py`, 18 tests, and `.gitignore`
    `/artifacts`.
  - `41617bb`: `scripts/restore_v4_long_calibration.py`, the config's `baseline_study`, and gates
    G1, G3 and G4 adapted. `src/` is unchanged. This is the **launch commit**.
  - `0582db0`: the G3 gate fix (the absolute `base_config` path). Analysis script only, committed
    after the run.
  - `f390cbc`: string keys in the analysis summary. Analysis script only.
- Study: `artifacts/experiments/cartpole-ppo-boundary-v7-uniform/`. Records in it:
  - `protocol/` (`adaptive-protocol.json`, the source archive, `preregistration.json`,
    `relaunch.json`);
  - `restored-v4-long-calibration/`;
  - `comparison/integrity.json` and `comparison/summary.json` (this note's numbers);
  - `analysis/summary.json` (the runner's);
  - `logs/` (`run.log`, `run-attempt1-failed.log`, `restore-calibration.log`, and the start and
    finish times).
- Extract: `ese6180/Evaluation_Guided_Domain_Randomization/final_report/data/ppo_uniform_deficit.json`,
  from `final_report/extract_ppo_uniform_deficit.py`. It uses the standard library only, reads only
  JSON, re-derives the rows, M, the reading and exposure, and asserts agreement with the analysis.
