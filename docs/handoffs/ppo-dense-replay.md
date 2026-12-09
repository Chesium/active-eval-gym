# Dense-checkpoint replay

STATUS: COMPLETE. Replay exact; analysis and report finished. No jobs remain.

User approved on 2026-11-11 after the phased deficit study, whose handoff is closed.
Pre-registration: `ese6180/discussions/2026-11-11-cartpole-ppo-dense-replay.md`.
No commit or push was requested.

## State at launch (2026-11-11T15:22:56Z)

Implementation complete, uncommitted; full suite passes. Replay writes only to
artifacts/experiments/cartpole-ppo-boundary-v7-phased-replay and reads v7. The
analysis script is written during the run, before any recordings are read.

## Outcome

Results are in the report. Collapse = about 9 consecutive large-KL updates on
high-entropy, well-fit batches, on top of slow erosion in all seeds. Large updates
are not sufficient on their own. Nothing is committed. A step-size intervention
(for example SB3 target_kl or fewer epochs) would need its own declared study.
