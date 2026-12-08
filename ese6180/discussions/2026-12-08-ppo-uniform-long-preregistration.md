# Pre-registration: uniform-arm PPO control to 256,000 transitions (C013)

Written 8 December 2026, 09:20 +08 (01:20 UTC), on chesiumx, **before any training or evaluation
of this study.** No data of `cartpole-ppo-boundary-v4-uniform-long` existed when this note was
written. The reading rule below was confirmed by the user on 8 December
(`tmp/final-report-plan.md` §8, decision 1).

Rule for this file: it is not edited after any training or evaluation output of the study has been
seen. A deviation forced by the run is recorded only in a dated "post-launch notes" section appended
at the end.

## Question

The refreshed-frontier run (v5) and every other targeted run continued past 102,400 transitions
lose all 28 starting cells. No uniform arm was ever continued past 102,400, so the record cannot
say whether that late drift is caused by targeting or by continued PPO alone (M11 / C013 in
`2026-11-11-post-midterm-todo.md`). This study continues v4's uniform (`background`) arm to
256,000 transitions under the same settings and answers that question descriptively.

## Design

- **Study id:** `cartpole-ppo-boundary-v4-uniform-long`.
- **Study directory:** `artifacts/experiments/cartpole-ppo-boundary-v4-uniform-long/`.
- **Code:** local branch `ppo-uniform-long`, created from `ppo-boundary-s4-s5` (5fd987d), in the
  worktree `/home/chesium/active-eval-gym-uniform-long`. The config, the prefix-check change, a
  runner mode and their tests are committed on that branch before launch; the launch commit is the
  `git_commit` in the study's `protocol/provenance.json`, which must record
  `development_record: false`. Nothing is pushed. `ppo-boundary-retention-diagnostics` is not used.
- **Config:** `configs/experiments/cartpole_ppo_boundary_v4_uniform_long.toml`, a copy of
  `cartpole_ppo_boundary_v4_long.toml` with these changes only:
  - `study_id`;
  - smoke and pilot tiers: `arms = ["background"]`;
  - pilot: `additional_transitions = 256000`;
  - pilot: `snapshot_transitions = [25600, 51200, 76800, 102400, 128000, 153600, 179200, 204800, 230400]`.

  The confirmatory tier is left as in v4-long and is not run.
- **Unchanged from v4 / v4-long:**
  - parent `cartpole_ppo_nominal_v1`, model SHA-256
    `37c9bac10919b2d6bdc833fd5a3a920460d4b80f09392ef7fb758e4777a856e8`;
  - pilot replicates (training seeds) 0, 1, 2: SB3 seed `300000 + replicate`, master seed 6180,
    condition-stream tag 10;
  - PPO continuation: learning rate 3e-5, clip 0.2, `n_envs` 8, `n_steps` 32, batch 256,
    20 epochs, gamma 0.98, GAE lambda 0.8, entropy coefficient 0, CPU, one torch thread,
    `DummyVecEnv`, final fixed-budget checkpoint (no checkpoint selection);
  - training reward `gymnasium-survival-plus-one`;
  - sampling `inverse-episode-length-v1`: the arm's mixture specifies transition shares,
    calibrated on the frozen parent (8 episodes per condition, seed role 6, action seed 730000),
    length EMA 0.1, refresh every 10 rollouts;
  - `background` arm: uniform over the 143 discovery conditions (11 angles × 13 half-lengths),
    as transition shares;
  - evaluation: the 273-cell reference grid (21 initial angles −50°…50° in 5° steps × 13 pole
    half-lengths 0.02–3.00 m), 64 deterministic episodes per cell, pilot seed role 4, the same
    reset seeds for every cell and checkpoint;
  - acceptance: recovery rate ≥ 0.90 (recovery: final 100 steps with RMS angle ≤ 5°), metric
    version `episode-summary-v4`, threshold angle 90°.
- **Starting cells:** the 28 reference cells the parent accepts.
- **Checkpoints:** 25,600, 51,200, …, 230,400 (snapshots) and 256,000 (final), for every seed;
  30 evaluated child checkpoints plus the parent.
- **Why the first 102,400 transitions should reproduce v4 exactly:** the SB3 seed is shared across
  arms within a replicate (`training_policy_seed`), and the condition streams omit the arm
  (`condition_seed_sequence`, `src/active_eval_gym/ppo_boundary.py`). Evaluation reset seeds are
  shared by every condition and checkpoint (`evaluation_episode_seeds`).

## Procedure

Run from the worktree with `PYTHONPATH=$WT/src` (import check: `active_eval_gym.__file__` lies in
the worktree), `$WT/artifacts` linked to the main checkout's `artifacts/`, and the shared `.venv`
(gymnasium 1.3.0, SB3 2.9.0, torch 2.14.0, numpy 2.5.2). The stages follow v4-long's
`run-timing.json` in order, through `scripts/run_ppo_transition_balanced_pilot.py --uniform-long`,
which records each stage's command and time in the study's `run-timing.json` and passes no
`--allow-dirty`:

1. prepare;
2. discovery evaluate and analyze;
3. targets (the runner also checks every arm vector equals v4's);
4. calibrate;
5. smoke train, evaluate and analyze;
6. pilot train (`--workers 3`);
7. prefix check: `analyze_ppo_boundary_long_run.py --check-prefix --arm background
   --expected-transitions 256000`, baseline `artifacts/experiments/cartpole-ppo-boundary-v4`;
8. exposure audit;
9. pilot evaluate and analyze;
10. pilot-snapshots evaluate and analyze;
11. figures;
12. long-run outcomes (`--arm background`).

Evaluation uses `--workers 12`. Raw evaluation shards of this study are kept, not pruned.

## Integrity gates (must pass before any outcome is read)

- **G1:** at 102,400 the prefix check passes: policy and optimizer hashes, and every raw column,
  equal v4 `background`.
- **G2:** the evaluations at 25,600–102,400 equal v4's rows:

  v4 `background`, accepted / retained (of 273 / of 28), seeds 0/1/2:

  | Transitions | Accepted | Retained |
  |---|---|---|
  | 25,600 | 30/30/28 | 28/28/28 |
  | 51,200 | 33/34/33 | 27/25/27 |
  | 76,800 | 42/41/46 | 22/22/24 |
  | 102,400 | 43/40/50 | 14/13/19 |

## Reading rule (verbatim from `tmp/final-report-plan.md` §5.4, as confirmed)

> - **Integrity gates**, which must pass before any outcome is read:
>   - G1: at 102,400 the prefix check passes: policy and optimizer hashes, and every raw column,
>     equal v4 `background`.
>   - G2: the evaluations at 25,600–102,400 equal v4's rows in §5.2.
> - **Primary outcome:** starting cells kept (of 28) per seed at 256,000.
> - **Secondary outcomes:** accepted, gained and lost cells at every checkpoint. A collapse means 0
>   cells accepted at any checkpoint.
> - **R1, drift is not specific to targeting:** every uniform seed keeps at most 5 of the 28 at
>   256,000, or collapses. Report: under continued PPO both laws lose the starting region, and
>   targeting loses it more slowly up to about 150,000.
> - **R2, late forgetting is specific to targeting:** every uniform seed keeps at least 20 of the 28
>   at 256,000. Report: targeting forgets less early and more late, and "less forgetting" becomes a
>   statement about a limited budget.
> - **R3, anything else:** mixed. Report each seed's curves without a summary claim.
> - **Comparator:** v5 refreshed frontier (kept 0/0/0, accepted 61/68/58 at 256,000). Caveats that
>   stay in the report:
>   - this run uses the fixed-arm runner and v5 used the adaptive one;
>   - the control is declared now, after v5 was seen.
> - **Seeds:** all three seeds at every checkpoint; none added or dropped.

## If something fails (from §5.6)

- **G1 fails:** stop reading outcomes. The run may finish, but it is labelled a fresh uniform run,
  not a continuation of v4, and the mismatch is reported. It is never substituted silently.
- **G2 fails, G1 passes:** an evaluation difference; report it and do not read the outcome until
  it is explained.
- **Crash or out of disk:** resume the stage if the CLI supports it; otherwise report the stage and
  the error. No setting above is changed to make the run go through.

## Caveats declared now

- Different runner from v5: this study uses the fixed-arm runner; v5 used the adaptive one.
- The control is declared after v5's results were seen.
- Three development seeds (0, 1, 2), the same as v4 and v5; this is a descriptive development
  comparison, not a confirmatory test.

## Not run

More seeds, a uniform arm under `target_kl` (v8 failed its manipulation check), more targeted
variants, a nominal-only continuation, and the confirmatory tier (plan §5.8).

## Post-launch notes

**8 December 2026, 09:22 +08 (01:22 UTC).** A runner bug, not a design change. Launched at
09:20 +08 from commit `075db1c` (clean, `development_record: false`). The stages prepare through
pilot training completed. The prefix-check stage then exited with an argument error before reading
any data: in `scripts/run_ppo_transition_balanced_pilot.py`, the target-vector check loops
`for arm in baseline["arms"]`, which rebound the new `arm` flag list to the string
`"intermediate"`, so the prefix check received its letters as arguments. Up to this point only
stage names, exit codes and times had been seen; no training or evaluation outcome had been
read. The fix (`c3ab88a`, on `ppo-uniform-long`) renames the flag lists and changes nothing else:
`src/`, the config and the analysis scripts are byte-identical to `075db1c`. The runner is resumed
from the prefix check, so the stages from the prefix check on record `c3ab88a` as their source
commit. The failed attempt stays in the study's `run-timing.json` as a `failed` record. No design
setting, seed, gate or reading rule changes.
