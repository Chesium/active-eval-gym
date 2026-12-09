# Retention × tracker factorial

STATUS: COMPLETE. All arms, verification, analysis, and reporting finished. No jobs remain.

User approved on 2026-11-05: implement the 2×2 and record the linear-law baseline.
Pre-registration: `ese6180/discussions/2026-11-05-cartpole-ppo-retention-tracker-factorial.md`.
No commit or push was requested.

## State at launch (2026-11-04T23:29:36Z)

Implementation complete, uncommitted: 405 tests and ruff pass. Linear baseline
recorded at artifacts/experiments/cartpole-linear-law-baseline-v1 (138/273, parent
28/28, LQR 98/273). Three arms launched in parallel; logs in artifacts/experiments/cartpole-ppo-boundary-v6-factorial/logs.
Interrupted seeds replay and verify from the parent, but only if scripts/, src/
and configs/ are unchanged: do not edit those until training-complete.json exists
for every arm. After completion run:
  .venv/bin/python scripts/analyze_ppo_v6_factorial.py
then append results to the pre-registration report. Do not retune or add seeds.

Round-1 check: no crashes; deficit ledger at its theoretical bound. Amendment on
per-round TV and synchronized A0 bursts is in the report. Run left going unchanged.
Post-hoc cumulative tracking analysis belongs in the factorial study directory,
not scripts/, so hash-guarded source stays unchanged.

## Outcome

Results are in the report. No arm retains. Deficit × current seed 0 ended 18/28
and 85/273; four distinct collapses share a cart-centring failure (x* past 2.4 m).
The retention target was not effectively tested. Nothing is committed. A follow-up
such as a desynchronized deficit controller needs its own declared comparison;
do not start one without the user asking.
