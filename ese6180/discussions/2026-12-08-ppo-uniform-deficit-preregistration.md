# Pre-registration: uniform control under v7's settings (deficit-phased controller)

Written 8 December 2026, about 10:55 +08 (02:55 UTC), on chesiumx, by W4, **before any training
or evaluation of this study.** No data of `cartpole-ppo-boundary-v7-uniform` existed when this note
was written. The user approved running this study (brief to W4, 8 December).

Rule for this file: it is not edited after any training or evaluation output of the study has been
seen. A deviation forced by the run is recorded only in a dated "post-launch notes" section appended
at the end. The SHA-256 and byte length of the text above that section are recorded, before
launch, in the study's `protocol/preregistration.json`.

## Question

The report's CartPole runs (v5 targeted and the uniform continuation `v4-uniform-long`) use the
length-based controller `inverse-episode-length-v1`. Its realized training shares drift far from
their targets (cumulative total variation about 0.21; late in training the parent's accepted
training cells get about 1% of transitions), and both laws lose all 28 starting cells by 256,000.

The later targeted studies v6-deficit, v6-deficit-retention, v7-phased and v8-kl use the deficit
controllers, whose realized shares track their targets (total variation about 0.03). Of their 12
seeds, 8 collapse (no accepted cell) and all 4 survivors keep 18–26 of the 28 starting cells.

No uniform arm has run under a deficit controller. This study is that arm: **v7's exact settings
with uniform target shares**, the matched control for v7. It asks whether, with exposure held to its
target, the uniform law (a) also keeps the starting region, (b) still loses it, or (c) collapses
too.

## Design

- **Study id:** `cartpole-ppo-boundary-v7-uniform`; directory
  `artifacts/experiments/cartpole-ppo-boundary-v7-uniform/`.
- **Code.** v7 ran on uncommitted source over `5fd987d` (`source_dirty: true`; archive
  `protocol/source.tar.gz`, SHA-256 `b90b6f21…c499`). I compared every file hash in v7's
  `source-archive.json` (95 files) with the candidate commits:
  - `5fd987d` (`ppo-boundary-s4-s5`): 5 files differ and 9 are missing. Not v7's code.
  - `77d3fcc` and `9aee23e` (`ppo-boundary-retention-diagnostics`): 4 files differ, and v8-kl's
    archive (102 files) matches these commits exactly. The differences from v7 are only the v8
    `target_kl` option: `config.py` (`target_kl` tunable), `ppo_adaptive_curriculum.py` (schema 3,
    `ppo_overrides`), `ppo_boundary_training.py` (passes `target_kl=continuation...get("target_kl")`,
    i.e. `None` when undeclared, and checks it), and one `str(replicate)` key in
    `scripts/analyze_ppo_v7_phased.py`. With no override, the model receives `target_kl=None`,
    which is the parent's value and what v7's records show (`resolved_ppo.target_kl: null`).
  - So no commit equals v7 byte for byte; `9aee23e` equals v7 plus a no-op (when undeclared)
    option. This study uses it.
- **Branch:** local `ppo-uniform-deficit`, from `9aee23e`, in the worktree
  `/home/chesium/active-eval-gym-uniform-deficit` (`PYTHONPATH=$WT/src`, `$WT/artifacts` a symlink
  to the main checkout's `artifacts/`). Commit `d623895`, made before launch, adds:
  - the target rule `uniform-targets-v1` in `select_frontier`
    (`src/active_eval_gym/ppo_adaptive_curriculum.py`): target shares = `construct_arms(...)
    ["background"].probabilities`, which is exactly 1/143 on every discovery cell (v4's background
    arm). The accepted mask, the frontier mask and the stop reason are computed by the same lines
    as for `current-frontier-v1`. The controller, PPO, training environment and evaluation code
    are untouched;
  - `configs/experiments/cartpole_ppo_boundary_v7_uniform.toml`: v7's config with only `study_id`
    (and its comment) and `frontier_rule = "uniform-targets-v1"` changed; schema 2, as v7;
  - `scripts/analyze_ppo_v7_uniform.py`: the gates, M, the primary outcome and the reading below;
  - `tests/test_ppo_adaptive_uniform.py` (18 tests) and `.gitignore` `/artifacts`.
  Nothing is pushed. `--allow-dirty` does not exist in the adaptive runner and is never used; the
  source must be clean at launch.
- **Unchanged from v7** (asserted by the tests and by gate G3):
  - parent `cartpole_ppo_nominal_v1`, model SHA-256 `37c9bac1…56e8`;
  - controller `transition-deficit-phased-v1`, including its random phase
    (`phase_generator(6180, replicate)`);
  - PPO continuation: learning rate 3e-5, clip 0.2, `n_envs` 8, `n_steps` 32, batch 256, 20 epochs,
    gamma 0.98, GAE lambda 0.8, entropy 0, no `target_kl`, CPU, one torch thread, `DummyVecEnv`;
    one live model, optimizer, environment and RNG across rounds;
  - seeds 0/1/2 (SB3 seed `300000 + replicate`, master seed 6180);
  - 10 rounds × 25,600 = 256,000 transitions; discovery on the 143 training cells (32 episodes,
    fresh seeds each round) after each round; initial calibration from v4-long
    (`sampling-calibration/summary.json`, SHA-256 `f17abd67…4d804`);
  - reference evaluation of the parent and of every sealed checkpoint (every 25,600), after all
    training ends, on the 273-cell grid, 64 deterministic episodes per cell, pilot seed role 4,
    the same reset seeds as v5/v7 for every cell and checkpoint; acceptance: recovery rate ≥ 0.90,
    metric `episode-summary-v4`;
  - **stop rule:** a seed stops when discovery accepts no training cell
    (`stop_reason = "no-accepted-conditions"`), as in v7. (The rule's other branch,
    `all-conditions-accepted`, is also unchanged.)
- **Starting cells:** the 28 reference cells the parent accepts. "Kept" = starting cells still
  accepted.
- **Launch:** `scripts/run_ppo_adaptive_curriculum.py --config
  configs/experiments/cartpole_ppo_boundary_v7_uniform.toml` from the worktree, in the background,
  log `logs/run.log` in the study. Raw evaluation shards are kept, not pruned.

## Integrity gates (all must pass before any outcome is read)

Checked by `scripts/analyze_ppo_v7_uniform.py --gates`, which prints only pass/fail.

- **G1** the pre-launch text of this note is unchanged (recorded SHA-256 of its prefix), and the
  test suite passed on the launch commit with 0 failures (`tests/test_ppo*.py`).
- **G2** source clean: the protocol records `source_dirty: false`, no changed paths, a commit, and
  the archive hashes match.
- **G3** settings differ from v7 only in `study_id` and the target rule: base spec, base-config
  hash, every other setting and the runtime packages equal v7's protocol.
- **G4** the initial calibration (path and SHA-256) equals v7's.
- **G5** the parent's initial discovery evaluation (143 cells; per-episode rows including
  trajectory digests, and per-cell metrics) equals v7's.
- **G6** the parent's reference evaluation (273 cells; per-episode rows including trajectory
  digests, and per-cell metrics) equals **v5's** and **v7's**.
- **G7** every reference evaluation uses the same episode-seed list as v7's parent reference.
- **G8** the controller state before the first update equals v7's for every seed (phase, credit,
  live episodes, length estimates, completed episodes, revision; only the target and the target-
  derived record differ), and the round-0 accepted mask equals v7's.
- **G9** the parent migration record (policy and optimizer hashes) equals v7's for every seed.
- **G10** the resolved PPO settings and the policy seed equal v7's for every seed.
- **G11** the first 8 resets (worker, cell, reset seed, reset state) and the initial rollout policy
  hash equal v7's for every seed. (With zero credit, the first resets depend only on the phase and
  the seeds, not on the target.)
- **G12** every recorded round target is exactly 1/143 on every cell.

If a gate fails, outcomes are not read; the failure is reported and explained first.

## Manipulation check M

Cumulative total variation between realized and target transition shares, at each seed's last
checkpoint, computed by v7's own function (`verify_arm` in `scripts/analyze_ppo_v7_phased.py`,
the field `exposure.cumulative_tv` in v7/v8's `comparison/summary.json`):
`|Σ_rounds 25,600·target − realized counts|₁ / 2 / realized total`. **M passes if it is ≤ 0.05 in
every seed.** If M fails, the outcome is uninterpretable and no reading is made. (v7's values:
0.034 / 0.032 / 0.029.) The same function also checks the seals, re-derives every round's target and
checks the credit ledger.

## Primary outcome, per seed

- **Collapsed**: the seed stopped under the stop rule (`no-accepted-conditions`), or any of its
  reference checkpoints accepts 0 of 273 cells.
- Otherwise, if it completed 256,000 transitions: the number of the 28 starting cells kept at
  256,000 (a **survivor**).
- A stop for any other reason (`all-conditions-accepted`) is neither; it forces D4.

## Readings (only if all gates and M pass)

- **D1, exposure control keeps the region for both laws:** at least one uniform seed survives, and
  every survivor keeps ≥ 18 of 28 at 256,000.
- **D2, uniform still loses the region under exposure control:** at least one survives, and every
  survivor keeps ≤ 5.
- **D3, collapse is not specific to targeting:** all three seeds collapse. No claim about retention.
- **D4:** anything else. No summary claim; each seed is reported.

Draft report sentence for each reading (numbers in brackets filled from the data):

- **D1:** "Under the deficit controller, which holds realized exposure to its target (cumulative
  total variation ≤ [x]), the uniform law also keeps most of the starting region: its [n]
  surviving seed(s) keep [k] of the 28 starting cells at 256,000, as the four surviving targeted
  seeds keep 18–26. The late loss in the length-controlled runs therefore follows exposure drift,
  not the sampling law (three development seeds)."
- **D2:** "Even with exposure held to its target (cumulative total variation ≤ [x]), the uniform
  law loses the starting region: its [n] surviving seed(s) keep [k] of 28 at 256,000, while the
  four surviving targeted seeds under the same controllers keep 18–26 (three development seeds per
  arm)."
- **D3:** "Under the deficit controller all three uniform seeds collapse, as 8 of the 12 targeted
  seeds do, so the collapse is not specific to targeting; this control says nothing about
  retention."
- **D4:** "Under the deficit controller the three uniform seeds disagree ([per-seed outcomes]); we
  draw no summary conclusion from this control."

## Secondary outcomes (descriptive only)

- Accepted, gained and lost cells (relative to the 28 starting cells) and kept cells at every
  checkpoint, every seed.
- The collapse count beside v7's 2 of 3 (v7: seed 0 stopped at 230,400; seed 2 accepted 0 cells
  at 256,000; seed 1 kept 26 with 93 accepted).
- Realized exposure per 25,600-transition interval: share of short poles (half-length ≤ 0.3 m;
  77 of 143 cells, target 53.8%) and share of the parent-accepted training cells (15 of 143 cells,
  target 10.5%), next to v7's.
- Seeds: all three at every checkpoint; none added, dropped or selected.

## If something fails

- Crash or out of disk: the adaptive runner replays completed rounds and verifies them on resume;
  resume with the same command. No setting above is changed to make the run go through.
- Any code fix after launch goes in a new commit, is described in a post-launch note before any
  outcome is read, and must not touch `src/` behaviour, the config or the gates.

## Caveats declared now

- The control is declared after v5–v8 were seen; three development seeds; descriptive, not
  confirmatory.
- The code is v7's plus the no-op `target_kl` option and the new target rule, not v7's byte-for-byte
  source (see Code).
- The adaptive runner hard-codes `development_record: true` and the protocol string
  "historical fixed-frontier long run; no new matched control"; both are left unchanged because
  changing them would change the shared runner.
- Under uniform targets the discovery evaluation after each round only serves the stop rule; it
  never changes the targets.

## Post-launch notes

**8 December 2026, 11:00 +08 (03:00 UTC). A missing input, not a design change.**
The first launch (02:55:02 UTC, commit `d623895`, clean) stopped after 2 s in the runner's
`prepare` step, before writing the protocol and before any training or evaluation:
`load_calibration` re-verifies the raw shards of v4-long's calibration
(`sampling-calibration/shards/*.jsonl.gz`), and those shards were pruned on 3 December
(`PRUNED-2026-12-03.md`). Only the traceback was seen; no study data exist. The log is kept as
`logs/run-attempt1-failed.log`.

The fix (`41617bb` on `ppo-uniform-deficit`; `src/` byte-identical to `d623895`):
- `scripts/restore_v4_long_calibration.py` regenerates the 143 calibration shards with the same code
  path as `calibrate_lengths` (same header, action seeds and episode seeds) into
  `artifacts/experiments/cartpole-ppo-boundary-v7-uniform/restored-v4-long-calibration/`, never into
  v4-long. It copies v4-long's `protocol/provenance.json` and `sampling-calibration/summary.json`
  byte for byte. It ran from the clean commit `41617bb`, and **all 143 regenerated shards have the
  SHA-256 recorded both in the calibration summary and in v4-long's pruning manifest**
  (`restoration.json`). So the calibration input is v7's, bit for bit; only its directory differs.
- The config's `baseline_study` now points at that directory. It is used only to locate the
  calibration.
- Gate changes forced by this, and only these:
  - **G3** also excludes `baseline_study` from the settings comparison;
  - **G4** now requires the calibration summary SHA-256 to equal v7's (`f17abd67…4d804`), and every
    restored shard to equal the summary's digest and the pruning manifest, instead of an equal path;
  - **G1** reads the tests from `protocol/relaunch.json`, which records the launch commit `41617bb`:
    297 passed, 0 failed. The pre-launch prefix hash in `protocol/preregistration.json` is unchanged.
- Nothing else changes: no seed, setting, other gate, M, outcome definition or reading rule.

The study is relaunched from `41617bb` with the same command.

**8 December 2026, 11:11 +08 (03:11 UTC). A gate implementation error, found before any outcome
was read.** With training finished and the reference evaluation still running, I ran the gate
functions once without writing any result (they read only protocol, target, migration and
first-round records, and the parent's evaluations). Every gate passed except G3. Its only failing
item: the protocol's `settings.base_config` is an absolute path, which is the worktree's
(`/home/chesium/active-eval-gym-uniform-deficit/configs/...`) here and the main checkout's in v7.
The base config's SHA-256 (`56956e68…372c`) and the resolved base spec are identical, which G3
also checks. So G3 should compare the base config by file name and SHA-256, not by absolute path.
The fix (in `scripts/analyze_ppo_v7_uniform.py` only, committed after the run ends so the running
study's source is not touched mid-run) excludes the absolute `base_config` path and requires the
same file name and SHA-256 instead. No other gate, M, outcome definition or reading changes. No
reference outcome, accepted count, kept count or exposure had been looked at.

**8 December 2026, 11:45 +08 (03:45 UTC). Record of the analysis run.** The run ended at 03:43:41
UTC (exit 0). The G3 fix announced above was committed as `0582db0`, and `--gates` then passed
every gate. The first full analysis run stopped with a serialization error (integer mapping keys)
before printing or writing any outcome. `f390cbc` keys the per-seed values by strings and changes
no logic. The full analysis then ran. No rule was changed after outcomes were seen.
