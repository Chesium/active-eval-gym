# Phased deficit study

STATUS: COMPLETE. Run, verification, analysis, and reporting finished. No jobs remain.

User approved on 2026-11-05 after the factorial, whose handoff is closed.
Pre-registration: `ese6180/discussions/2026-11-05-cartpole-ppo-phased-deficit.md`.
No commit or push was requested.

## State at launch (2026-11-05T01:52:09Z)

Implementation complete, uncommitted: 411 tests and ruff pass. Analysis dry-run on
v6 data passed. Launched one arm with the v5 worker counts; log artifacts/experiments/cartpole-ppo-boundary-v7-phased/logs/run.log.
Interrupted seeds replay only if src/, scripts/, and configs/ are unchanged.
After completion run:
  .venv/bin/python scripts/analyze_ppo_v7_phased.py
then append results to the report. No retuning, restarts, or extra seeds.

## Outcome

Results are in the report. Burst check passed; declared reading is "bursts are not
sufficient to explain the collapse". Finals: parent 0/26/0, accepted 0/93/0. Seed 0
stopped at 230,400. An abrupt loss of cart position gain remains the main failure
and its cause is unknown. Nothing is committed. A dense-checkpoint replay would
need its own declared plan; do not start it without the user asking.
