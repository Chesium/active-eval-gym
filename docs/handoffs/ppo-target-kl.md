# target_kl study

STATUS: COMPLETE. Run, exact replay, analysis, and reporting finished. No jobs remain.

User approved on 2026-11-11 after the dense replay, whose handoff is closed.
Pre-registration: `ese6180/discussions/2026-11-11-cartpole-ppo-target-kl.md`.
No commit or push was requested.

## State at launch (2026-11-11T15:38:24Z)

Implementation complete, uncommitted; full suite and ruff pass. v7 seed 1 replayed
exactly with the modified code, so the plumbing change preserves old behaviour.
Analysis written and dry-run on v7 before launch. After training finishes:
  .venv/bin/python scripts/run_ppo_adaptive_replay.py --config configs/experiments/cartpole_ppo_boundary_v8_kl_replay.toml
  .venv/bin/python scripts/analyze_ppo_v8_kl.py
Do not edit src/, scripts/, or configs/ until training-complete.json exists.

## Outcome

Declared reading: uninterpretable (early-stop share below the declared 1% in seeds
0 and 2; my forecast was wrong). Descriptively, seed 1 collapsed with max KL 0.0034,
so large single updates are not required. Nothing is committed. Do not start a
further study without the user asking.
