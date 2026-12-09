# Limiting PPO step size with target_kl

Status: pre-registered before collection. Results are appended after the run.
Development study on three seeds; nothing here is confirmatory.

## Question

The dense replay found that both v7 collapses coincide with about nine consecutive
updates with unusually large KL (every update above 0.01 in the run fell inside a
collapse round), and that `kx` fell during them even though those batches favoured
centring. Does capping update size prevent the cart-centring collapse?

## Design

One new arm, `v8-kl`, identical to `v7-phased` except for SB3's `target_kl = 0.002`:
same parent, seeds 0/1/2, phased deficit controller, current frontier, 10 rounds of
25,600 transitions, rewards, PPO settings, tau, and evaluation seeds. The comparator
is v7, historical, with the same seeds.

Each update here is one 256-sample minibatch trained for 20 epochs. SB3 checks KL at
the start of each epoch and stops the remaining epochs once it exceeds 1.5 ×
`target_kl`, here 0.003. In the v7 replay, 95% of updates had mean-over-epochs KL
below 0.0011–0.0019, so about the top 5% should be capped, including most of both
collapse windows. **The threshold was chosen from these seeds' own replay
diagnostics.** Trajectories diverge from v7 at the first capped update, so this is
weak leakage, but these seeds are not an independent test of the threshold.

`target_kl` is set through a narrow `ppo_overrides` field on the adaptive config,
which accepts that key only. Every existing study resolves to `None`, the parent's
saved value, so their behaviour is unchanged. After training, the existing replay
tool records every update exactly, as for v7, and that replay must be exact before
any update-level result is read.

## Outcomes, fixed before collection

Primary, at the fixed 256,000-transition endpoint, per seed: parent cells retained
of 28, and accepted reference cells of 273. Stopped seeds are reported at their last
checkpoint and not imputed.

**Collapse**, now defined directly rather than through x*: a reference checkpoint
with no accepted cells at which cart-limit failures exceed 70% of all failures.
Applied to v7 before launch, it flags exactly v7's two collapses (cart share 77%
and 80%) and never the survivor.

Secondary: `kx`, `kθ̇`, and x* at every checkpoint; accepted cells at every
checkpoint, as the cost of slower learning; `kx` at 204,800 against v7, for the slow
erosion that every v7 seed showed.

**Manipulation check**, from the exact replay: in every seed, between 1% and 30% of
updates stop early (fewer than 20 optimizer steps), and no update records approx
KL above 0.005. If it fails, the study is uninterpretable.

## Reading rule

| Manipulation | Outcome | Reading |
|---|---|---|
| Fails | any | Uninterpretable |
| Passes | Any seed collapses | Limiting step size is not sufficient to prevent the collapse |
| Passes | No collapse, retains in all seeds (≥ 27/28) | Supports step size as the collapse mechanism; retention follows |
| Passes | No collapse, does not retain | Limiting step size prevents collapse but not slow erosion |

With three seeds, "no collapse" is weak evidence. v6 and v7 each had one survivor
in three, so if the collapse rate were unchanged at two in three, all three seeds
surviving would happen by chance about 4% of the time, assuming independent seeds.
No checkpoint selection, retuning of the threshold, restarts, or extra seeds after
seeing results.

## Results

The run exited zero in 39.4 minutes and 8.7 GiB; the exact replay used 112 MiB. No
failed evaluation jobs or retries. Checks passed: 28 checkpoint seals, 28 targets
reconstructed from their bound discovery results, 3 ledgers, source hashes unchanged
since launch, and an exact replay for all three seeds (2,800 per-rollout hashes,
every round checkpoint, every raw column). Before launch, v7 seed 1 was replayed
exactly with the modified code. `target_kl = 0.002` is recorded in every
checkpoint's resolved settings, and all three seeds matched v7 bit for bit through
51,200 transitions, before any update was capped.

### Declared reading: uninterpretable

The manipulation check failed. Early-stop share was 0.9% and 0.6% in seeds 0 and 2,
below the declared 1% minimum; seed 1 passed at 1.75%. Max approx KL passed in every
seed (0.0034–0.0035, against the 0.005 limit). The rule says a failed check makes the
study uninterpretable, so the declared reading is **uninterpretable**, and nothing
below is a test of the hypothesis.

The cause is my calibration. I forecast that about 5% of updates would be capped;
far fewer were. That said, the cap did act on large updates: the largest KL in any
seed is 0.0035, against 0.012–0.018 at the peak of v7's collapse windows.

### Outcomes, descriptive only

| Arm | Parent retained, seeds 0/1/2 | Accepted, seeds 0/1/2 | Completed | Collapses |
|---|---|---|---:|---|
| Phased deficit (v7) | 0 / 26 / 0 | 0 / 93 / 0 | 2/3 | seeds 0, 2 |
| With target_kl (v8) | 23 / 0 / 24 | 90 / 0 / 81 | 2/3 | seed 1 |

Seed 1 stopped at 204,800 with `no-accepted-conditions`, leaving 51,200 transitions
unrun, and is not imputed. Its collapse meets the declared definition (78% cart-limit
failures). It was v7's survivor; v7's two collapsed seeds survived here. No seed
retains. `kx` at 204,800 is 7.4 / 3.7 / 7.9 against v7's 9.4 / 9.6 / 8.4, so the cap
did not slow the erosion.

### Post-hoc: seed 1 collapsed without a large update

Chosen after the declared reading; descriptive. Retained as
`comparison/analyze_seed1_posthoc.py` and
`comparison/analysis-seed1-posthoc.json` in the study directory.

| | v7 collapses | v8 seed 1 collapse |
|---|---|---|
| Round `kx` change | −4.1, −5.6 | −5.64 |
| Updates carrying half the loss | 9, 9 | 22 |
| Largest KL in the window | 0.012, 0.018 | 0.0034 (the cap) |
| Window KL, percentile within the seed | 81–100, 98–100 | mostly 93–100 |
| Centring advantage, where measurable | +0.66 to +2.12 | +0.52 to +2.90 |

The collapse was as large as v7's but spread over more updates, most of them pinned
near the cap. Each batch again favoured centring. This revises the dense replay's
hypothesis: the marker is a sustained run of the seed's largest updates moving `kx`
in one direction, not the size of any single update. Capping the step lengthened
the run without preventing it. Seeds 0 and 2 lost most of their `kx` in round 6,
gradually and with modest KL, and stayed centred (final x* 1.24 and 0.75).

## Interpretation and limits

Across v6, v7, and v8, cart-centring collapse appears in one or two of three seeds
under every deficit variant tried, and which seed collapses changes with small
changes in training. With three seeds per arm, these collapse counts are compatible
with an unchanged underlying rate. What has held in every run is that position
control is poorly supported: `kx` erodes in all seeds, far upright states are rare
in training batches, and batches that do contain them favour centring while `kx`
still falls.

## Figures

- [Comparison by seed](../../artifacts/experiments/cartpole-ppo-boundary-v8-kl/comparison/figures/comparison.png),
  visually inspected, with a PDF alongside.
- Full tables are in `comparison/summary.json` in the study directory.
