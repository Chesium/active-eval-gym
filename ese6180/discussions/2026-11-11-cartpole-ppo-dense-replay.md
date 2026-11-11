# Dense-checkpoint replay of the position-gain collapse

Status: pre-registered before collection. Results are appended after the run.
Descriptive diagnostic; no new training design and nothing confirmatory.

## Question

In v6 and v7, cart position gain `kx` fell by 4–6 between two checkpoints 25,600
transitions apart, and the cart then ran off the track. Saved checkpoints cannot
show whether that happens in one PPO update or gradually, or what the training
batch contained when it happened.

## Design

Replay all three v7 seeds exactly from the nominal parent, reusing v7's saved
per-round targets instead of rerunning discovery. Discovery never touched training
state in v7 (its RNG and weight checks passed), so training should reproduce
bit for bit. Seed 1 survived and is the control. Seeds 0 and 2 collapsed, in
rounds 9 and 10.

A recording callback, added beside the original capture, saves after every PPO
update:

- the policy parameters (all 1,000 updates per completed seed);
- SB3's `train/` statistics for that update (approx KL, clip fraction, losses,
  entropy, explained variance);
- the rollout buffer PPO trained on: observations, actions, old log-probabilities,
  values, returns, and advantages as computed before normalization.

It only copies state and draws no random numbers.

**Exactness is required before any result is read.** Every per-rollout policy hash
must match the hashes v7 recorded, the policy and optimizer must match each saved
round checkpoint, and every raw training column must be identical. If any check
fails, the replay is reported as failed and not interpreted.

Outputs go to `artifacts/experiments/cartpole-ppo-boundary-v7-phased-replay`; v7
itself is read only.

## Measures, fixed before collection

From each saved update, using the factorial's probe: action bias, `kx`, `kθ̇`,
x* = −bias/kx, and the share of off-centre positions where the action pushes back
toward centre.

**Centring advantage**, per batch: among transitions with |x| > 1 m and
|θ| < 0.05 rad, the mean advantage of actions toward centre minus the mean advantage
of actions away from it. If it is negative, that update's gradient favours pushing
outward. Batches with fewer than 20 such transitions on either side are reported
as missing.

## Questions and reading

1. **Abrupt or gradual?** For each collapse round, find the fewest consecutive
   updates that account for at least half of the round's net `kx` loss. "Abrupt"
   means three updates or fewer; "gradual" means more than twenty.
2. **What marks those updates?** Rank their approx KL and clip fraction, and the
   batch's centring advantage, cart-limit failures, and far-from-centre share,
   against all other updates of the same seed. Reported as percentiles.
3. **Control:** the same quantities for seed 1's rounds 9–10, which lost `kx` slowly
   without collapsing.

Everything here is descriptive. Three seeds, with two collapses, cannot establish a
mechanism. A pattern seen in both collapses but not the control is a hypothesis for
a declared intervention, not a finding.

## Results

### Exactness

The replay is exact for all three seeds: 2,900 per-rollout policy hashes, 29 round
checkpoints (policy, optimizer, and sampler state), and all 29 raw training columns
match v7. Training took about 33 seconds per seed without discovery; recordings
occupy 116 MiB. A test, run before launch, confirmed that the recording callback
leaves training bit-for-bit unchanged. After the run, the analysis script needed
the same integer-key serialization fix as v7's; that affects derived output only.

### Pre-registered questions

**Q1. Abrupt or gradual? Neither: a short episode of several updates.** In both
collapses, nine consecutive updates out of the round's 100 account for half the
round's `kx` loss, each losing 0.1–0.6. That is about 2,300 transitions, so
"intermediate" under the declared rule.

| Collapse | Round net `kx` change | Window | Window change |
|---|---:|---|---:|
| Seed 0, round 9 | −4.10 | updates 854–862 | −2.12 |
| Seed 2, round 10 | −5.61 | updates 930–938 | −2.93 |

**Q2. What marks those updates? Large policy steps.** Percentiles are against all
other updates of the same seed.

| Measure | Seed 0 window | Seed 2 window |
|---|---|---|
| Approx KL, percentile | 81–100 | 98–100 |
| Approx KL, value | 0.0004–0.012 | 0.0026–0.018 |
| Clip fraction, percentile | 0–100, mostly ≥ 99 | 87–100 |
| Centring advantage | +0.66 to +2.12 (8 of 9 measurable) | +2.11 (1 of 9 measurable) |
| Cart failures, percentile | 0–55 | 41–72 |
| Far-from-centre share, percentile | 1–100, inconsistent | 27–69 |

Centring advantage is positive wherever it can be measured: in those batches,
actions toward centre did better than actions away from it. `kx` fell anyway, so
the loss does not come from batches rewarding outward pushes.

**Q3. Control.** Seed 1's slower losses in rounds 9 and 10 (−1.21 and −1.07) also
concentrate in short windows (6 and 4 updates), but with tiny steps: KL at most
0.0018, against 0.012–0.018 at the peak of the collapse windows.

### Post-hoc diagnostics

Chosen after the pre-registered results; descriptive. Retained as
`analysis/analyze_kl_posthoc.py` and `analysis/analysis-kl-posthoc.json`.

**There are two processes.** All three seeds, including the survivor, lose `kx`
slowly from about update 400, from 13 to 8–9 by round 8, without large updates.
The collapsed seeds then have one episode of large updates on top. Every update
with KL above 0.01 in all three runs falls inside a collapse round: two in seed 0,
three in seed 2, and none in seed 1, whose maximum is about 0.0098.

**Large updates are not sufficient to cut `kx`.** KL predicts the size of a `kx`
change in every seed (correlation with |Δkx| 0.49–0.63), but not its direction.

| Seed | Top 5% of updates by KL, share with falling `kx` | Their summed `kx` change | Whole-run change |
|---|---:|---:|---:|
| 0 (collapsed) | 62% | −1.72 | −7.80 |
| 1 (survived) | 46% | **+1.02** | −5.79 |
| 2 (collapsed) | 72% | −5.74 | −9.78 |

Large updates also move the action bias 2.5–4× more than other updates. They look
like broad shifts of the network rather than learning about position.

**Other markers shared by both collapse windows but not the control:** high policy
entropy on the batch (entropy-loss percentiles 0–6, meaning the policy was unusually
uncertain), and a well-fit value function (value loss 2.7–5.8 against 11–13 for
other updates; explained variance 0.96–0.99). Whether the entropy rise is a cause
or an early symptom cannot be told from these data.

**Not shared:** parent-cell share was high in seed 0's window (0.28 against 0.13)
but zero in seed 2's.

**Position-relevant data are rare throughout.** Batches with at least 20 far,
upright transitions on each side number 72 of 900, 27 of 1,000, and 6 of 1,000 for
seeds 0, 1, and 2, and none appear before update 635. The survivor had the fewest,
so rarity alone does not predict collapse.

## Interpretation and limits

The collapse is a short run of large PPO updates, taken on batches where the policy
was uncertain and the value function fit well, during which position gain falls
although those batches favoured centring. It sits on top of a slower erosion shared
by all seeds. The most direct hypothesis is collateral change: large updates move
the whole network, position control is barely represented in the data, and nothing
holds `kx` in place.

This is one replay of three trajectories, with two collapses. It identifies
markers, not a mechanism. In this repository, v2 also collapsed at a learning rate
of 3e-4, which is consistent with step size mattering, but that was a different
setting.

## Figures

- [Every PPO update by seed](../../artifacts/experiments/cartpole-ppo-boundary-v7-phased-replay/analysis/figures/updates.png),
  visually inspected, with a PDF alongside.
- Full per-update tables are in `analysis/summary.json` in the replay directory.
