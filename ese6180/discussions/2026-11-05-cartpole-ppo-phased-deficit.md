# Phased deficit controller

Status: pre-registered before collection. Results are appended after the run.
Development study on three seeds; nothing here is confirmatory.

## Question

In the factorial, the deficit controller tracked long-run exposure and delayed
parent loss (at 153,600 transitions, 25/28/28 parent cells against v5's 13/22/22),
then four distinct trajectories lost cart centring in round 7. Every cell had
started with zero credit, so nearly all were visited once early and owed their
debt at the same time: parent cells received almost nothing for several rounds,
then 21–34% in round 7.

Does accurate transition tracking without synchronized bursts retain the parent
region and avoid the cart-centring collapse?

## Design

One new arm, `v7-phased`, compared with v5 and `v6-deficit` on the same parent
and seeds 0/1/2. All other settings match `v6-deficit`: the current frontier, 10
rounds of 25,600 transitions, PPO, rewards, tau, mixture, discovery and reference
seeds. Worker counts return to v5's (4 and 12), which does not change results.

The only change is a phase used to rank cells at reset: a reset goes to the cell
with the largest credit + phase. Each cell starts with phase −500·U, with U uniform
on [0, 1), and each finished episode replaces that cell's phase with (U − 0.5)·L,
where L is the episode's realized length. Draws come from a dedicated generator keyed
on the master seed, a declared tag, and the replicate, so they differ across seeds
and draw nothing from the training streams. A phase is replaced, never accumulated,
and never enters the ledger, so long-run tracking stays bounded. Short episodes
barely move a phase, and no length model is added. The retention target is
deliberately excluded so this asks one question.

**Design changed before launch.** The first version here offset initial credit by
−500·U, and my test of it failed before any collection. Credit is conserved, so cells
settle near the mean offset instead of zero, and about half are served almost at
once. Later rounds were well spread, so the problem was a round-1 spike, not the
repayment burst I had assumed. An idealized simulation compared schemes on the burst
check below, using 15 and 30 long cells over four simulation seeds each:

| Scheme | Max A0 ratio, 15 / 30 long cells | Longest run below 0.25 |
|---|---|---|
| None (v6) | 5.6 / 4.8–5.3 | 3–4 |
| Credit offset | 2.6–3.7 / 2.7–4.1 | 0 |
| Phase after completion only | 5.6 / 4.4–4.8 | 1–2 |
| Credit offset and phase | 2.6–3.7 / 2.7–4.1 | 0 |
| Phase, initial and redrawn (chosen) | 2.1–3.4 / 2.0–2.8 | 0–1 |

No study data informed this choice. The chosen scheme exceeded the ratio threshold in
one of eight idealized runs, so a marginal failure is possible, and the threshold
stays as declared.

The comparators are historical, so this is not a concurrent control. Differences
after round 1 also include chaotic divergence between trajectories.

## Outcomes, fixed before collection

Primary, on the reference grid at the fixed 256,000-transition endpoint, per seed:
parent cells retained of 28, and accepted cells of 273. A stopped seed is reported
at its last checkpoint and is not imputed.

Secondary: nominal recovery, seeds completing all rounds, and parent retained and
accepted at every checkpoint, including the exploratory 153,600 comparison.

Collapse diagnostic, now declared rather than post hoc: at each checkpoint the action
bias, `kx`, `kθ̇`, and x* = −bias / kx, using the factorial's finite-difference probe.
A trajectory has a cart-centring failure if x* exceeds the 2.4 m track limit.

Burst check, per seed, using A0 realized ÷ intended share by round:

- no round above 3;
- no run of three or more consecutive rounds below 0.25.

The check passes only if all three seeds pass. Thresholds are set before collection
because `v6-deficit` fails them. It is applied to `v6-deficit` and v5 for contrast.
Cumulative TV and max |credit| are also reported. Credit can reach further than
v6, by up to the phase range, but stays bounded.

## Reading rule

No significance claims with three seeds. "Retains" means at least 27/28 parent cells
in all three seeds at 256,000.

| Burst check | Collapse or parent loss | Reading |
|---|---|---|
| Fails | any | Phase did not remove bursts; the burst hypothesis is untested |
| Passes | No x* crossing, retains | Supports the burst explanation, on three seeds |
| Passes | No x* crossing, does not retain | Bursts explain the collapse, not forgetting |
| Passes | x* crossing in any seed | Bursts are not sufficient to explain the collapse |

No checkpoint selection, no retuning, and no extra seeds after seeing results. A
stopped seed is not restarted.

Integrity: all seals, targets reconstructed from bound discovery results, ledger
equal to earned target minus realized raw transitions, and source hashes unchanged
since launch.

## Results

The run exited zero in 41.6 minutes and 9.0 GiB, with no failed evaluation jobs or
retries. Checks passed: 29 checkpoint seals, 29 targets reconstructed from their
bound discovery results, 3 ledgers equal to earned target minus raw transitions,
and source hashes unchanged since launch. After the run, one line of
`scripts/analyze_ppo_v7_phased.py` changed because integer seed keys could not be
serialized. It affects derived output only; the launch source remains archived.

### Pre-registered endpoint

| Arm | Parent retained, seeds 0/1/2 | Accepted, seeds 0/1/2 | Completed | Nominal recovery |
|---|---|---|---:|---|
| EMA (v5) | 0 / 0 / 0 | 61 / 68 / 58 | 3/3 | 0 / 0 / 0 |
| Deficit (v6) | 18 / 0 / 0 | 85 / 0 / 0 | 1/3 | 1 / 0 / 0 |
| Phased deficit (v7) | 0 / **26** / 0 | 0 / **93** / 0 | 2/3 | 0 / 1 / 0 |
| Linear law (not learned) | 28 | 138 | fixed | 1 |

Seed 0 stopped at 230,400 with `no-accepted-conditions`, leaving 25,600 transitions
unrun, and is not imputed. Seed 2 completed the budget and is at zero at 256,000.
Under the declared rule, **the arm does not retain**.

### Declared checks and reading

The burst check **passes**. A0 realized ÷ intended peaks at 1.55 / 1.97 / 2.09 with
no round below 0.25, against 3.9–4.8 in v6. Long-run tracking is unchanged: final
cumulative TV is 0.034 / 0.032 / 0.029 (v6: 0.031 / 0.031 / 0.036), and max |credit|
reaches 605 (v6: 373).

x* crosses the track limit in seed 2 (2.44), so the declared reading applies:
**bursts are not sufficient to explain the collapse.**

The x* criterion is only approximate. Seed 0 collapsed at x* = 2.00, below the limit,
with the same failure: 12,772 cart-limit failures of 17,472 episodes, and 13,938 in
seed 2. The factorial's threshold explanation was therefore too tidy; a resting point
well short of the limit can evidently still fail.

### Post-hoc diagnostics

Chosen after seeing outcomes and descriptive only. Retained as
`comparison/analyze_collapse_posthoc.py` and
`comparison/analysis-collapse-posthoc.json` in the study directory.

**Slow forgetting did not appear before collapse.** `kθ̇` stays at 27–38 at every
checkpoint in all three seeds, against a fall to 5–8 in v5, and no phased seed shows
the downward drift to short poles.

| Parent retained | 153,600 | 204,800 | 230,400 |
|---|---|---|---|
| EMA (v5) | 13 / 22 / 22 | 0 / 15 / 9 | 0 / 0 / 0 |
| Phased deficit (v7) | 22 / 25 / 27 | 19 / 21 / 28 | 0 / 23 / 28 |

Seed 2 held 28/28 and 71 accepted cells at 230,400, then lost everything in one round.

**The collapse is abrupt and of similar size each time.** Every `kx` fall of 3.9 or
more across v5, v6, and v7 is listed here. The largest fall in any EMA seed is 3.5.

| Trajectory | Round | `kx` change | Later outcome |
|---|---|---:|---|
| v6 seed 0 | 7 | −4.4 | Survived, 18/28 |
| v6 seed 1 | 7 | −4.3 | Collapsed |
| v6 seed 2 | 7 | −5.6 | Collapsed |
| v7 seed 0 | 9 | −4.1 | Collapsed |
| v7 seed 2 | 10 | −5.6 | Collapsed |

A survivor can also lose `kx` slowly without failing: seed 1 went from 13.2 to 7.3
while the action bias shrank too (−6.6), holding x* near 0.9.

**One hypothesis failed.** I expected deficit control to starve position control of
long episodes. Mean long-episode share is lower than EMA (0.34 against 0.49), but
collapse rounds are not unusually low (seed 0: 0.41; surviving seed 1: 0.31–0.37),
and its correlation with the change in `kx` is weak (0.05–0.25). Time spent far from
centre is elevated in collapse rounds (0.21–0.29) but not in the round before
(0.14–0.21), so it looks like a consequence rather than a cause.

**The loss is not specific to deficit control.** The historical frozen-frontier
endpoints have also lost position control: `kx` is 0.9 / −8.7 / 0.2 with `kθ̇` still
22–27. These are single endpoints, so they show the state and not the mechanism.

## Interpretation and limits

Removing bursts delayed the collapse by two to three rounds but did not reduce how
often it happened: two of three seeds collapsed in both v6 and v7. Accurate, non-bursty exposure appears to stop the slow forgetting
seen in v5, which leaves an abrupt loss of cart position gain as the main remaining
failure. Its cause is unknown, because checkpoints are 25,600 transitions apart and
every collapse happens between two of them.

This is three seeds against historical comparators, with no concurrent control. The
delay could be chance, since trajectories diverge after round 1.

## Figures

- [Comparison by seed](../../artifacts/experiments/cartpole-ppo-boundary-v7-phased/comparison/figures/comparison.png),
  visually inspected, with a PDF alongside. Each line is one seed.
- Full tables are in `comparison/summary.json` in the study directory.
