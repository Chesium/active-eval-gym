# Retention target × closed-loop tracker factorial

Status: pre-registered before collection. Results are appended below after the
run. This is a development study on three seeds; nothing here is confirmatory.

## Question

v5 lost all 28 parent reference cells in all three seeds. Two candidate causes
came out of a post-run read of the v5 artifacts:

1. **Tracker lock-in.** Length estimates for forgotten parent cells stayed near
   400–436 steps while realized episodes lasted about 40–46, so those cells were
   starved (round 10 parent-cell share: 9.8% intended, 0.9% actual).
2. **Target.** The frontier gives lost parent cells mass only when they touch the
   current accepted set, and never gives mass to cells still accepted.

A separate check found a single fixed length-blind linear law that retains the
parent region and covers far more of the grid than any PPO checkpoint, so
retention plus expansion is not excluded by a hard trade-off. That result is
recorded as its own baseline below.

## Design

Two factors, everything else as v5 (same parent, seeds 0/1/2, 10 rounds of 25,600
transitions, PPO settings, rewards, tau 0.9, mixture 0.5, discovery and reference
seeds). The existing v5 study is the EMA × current-frontier cell.

| | Current frontier | Retention frontier |
|---|---|---|
| Inverse-length EMA | v5 (existing) | `v6-retention` |
| Transition deficit | `v6-deficit` | `v6-deficit-retention` |

Retention frontier: `dilate(A0 | A_t) & ~A_t`, where A0 is the parent's accepted
discovery set and A_t the current one. It always contains the v5 frontier, adds
every regressed parent cell, and keeps the parent's outer frontier in view. It
is a superset rule with the same 0.5 mixture, so frontier mass is shared by more
cells. The empty-accepted-set stop still applies, so arms stop on the same event.

Transition-deficit controller: each cell earns its target share of every
transition and pays 1 for each transition it receives. A reset goes to the cell
with the most credit. It uses no length model. Declared details, each fixed
before any run:

- Credit is signed and carried across rounds. Zeroing it would forgive a 500-step
  overshoot each round and bias exposure toward long episodes.
- At most one live episode per cell, otherwise workers resetting together would
  pile onto the same cell before any transition is counted.
- Exactly one condition-RNG draw per reset, used only to break ties.
- New targets apply at the round boundary. Live episodes keep their condition.

Length estimates are still updated under the deficit controller as a diagnostic
only; they do not affect selection. The EMA arms are unchanged.

## Outcomes, fixed before collection

Primary, on the reference grid at the fixed 256,000-transition endpoint, reported
per seed for all four cells:

- parent cells retained, out of 28;
- accepted cells, out of 273.

Secondary: nominal recovery, recovery inside the parent region, cells gained
outside the parent region, and the same quantities at every checkpoint.

Manipulation checks, per round: total-variation distance between target and
realized cell exposure, and realized versus intended share on A0.

Reading rule: with three seeds, no significance claims. "Retains" means at least
27/28 parent cells in all three seeds at 256,000. A factor "helps" only if the
direction holds in all three seeds. If the deficit manipulation check fails (mean
round TV not clearly below v5's 0.255 noise floor), the tracker factor is
uninterpretable and is reported as such rather than as a null. No checkpoint
selection, no retuning, no extra seeds after seeing results.

Integrity: `v6-retention` must reproduce v5 exactly until its first target differs
from v5's, because the rules agree while A0 is contained in A_t and its frontier.
Reference results never enter targeting, and reference evaluation starts only
after the training barrier, as in v5.

## Linear-law baseline

Config `configs/experiments/cartpole_linear_law_baseline_v1.toml`. Two fixed laws
`sign(k·s)` are evaluated through the same sealed-checkpoint path as PPO, with raw
trajectories and the same 64 role-4 reference seeds: the nominal LQR (no search)
and the best of 3,000 random gains. Selection uses only discovery conditions with
a separate fast simulator; the objective is most accepted discovery cells among
laws keeping all 15 parent discovery cells. The candidate was already seen in an
exploratory pass, so this run records the result and does not blindly test it. It
is an existence proof about the policy class, not a PPO result.

## Amendment during collection, before any outcome data

Written 2026-11-04T23:32:13Z, after round 1 of training and before any reference
evaluation. Only first-round exposure records had been read. No configuration or
source changed and the run was not stopped.

**The per-round TV check above is mis-specified.** Round-1 TV is 0.268–0.297 under
the deficit controller against 0.251–0.258 for EMA. This is not a tracking failure:
a background cell's target is about 90 transitions per round, while one surviving
episode is 500 steps, so no controller that keeps whole episodes can match per-round
shares. Max |credit| is exactly 410 (500 − 90) in all three seeds, the theoretical
bound, against 557–1,057 for EMA at the same point. Round TV therefore has a floor,
and the rule "not clearly below 0.255" would likely fire whether or not the
controller works.

Both readings will be reported. The original rule is applied as written, and its
result stated. Added before outcomes: cumulative TV between earned target and
realized transitions at each round, and max |credit|, compared with v5. These
should fall roughly as 1/T for the deficit controller.

**Unanticipated property: synchronized bursts.** Parent discovery cells received
20.5–21.1% against a 5.2% target in round 1, because almost every cell is visited
once early. Those cells then owe about 410 transitions while earning about 90 per
round, so the prediction, stated before seeing it, is near-zero A0 exposure in
rounds 2–5 followed by another burst. Long-run shares remain correct, but the
schedule is bursty, and the debt period overlaps the window where v5 began losing
parent cells. If the deficit arms lose the parent region, this is a confound in how
the controller was specified, and that outcome cannot be read as "accurate tracking
does not help". A desynchronized variant would be a separate declared study.

## Results

All three arms exited zero. Elapsed 73.6–92.3 minutes in parallel; 22.2 GiB plus
0.9 GiB for the linear baseline. No failed evaluation jobs or retries. Checks
passed: 105 checkpoint seals, 105 targets reconstructed from their bound discovery
results, 6 deficit ledgers equal to earned target minus raw transitions, source
hashes unchanged since launch. `v6-retention` reproduces v5 exactly for 3/2/2
rounds in seeds 0/1/2, until its target first differs. 405 tests passed before
launch.

### Pre-registered endpoint

Parent cells retained of 28, and accepted cells of 273, at the last checkpoint.
Stopped seeds are shown at 179,200 and are not imputed to 256,000.

| Arm | Parent retained, seeds 0/1/2 | Accepted, seeds 0/1/2 | Completed | Nominal recovery |
|---|---|---|---:|---|
| EMA × current (v5) | 0 / 0 / 0 | 61 / 68 / 58 | 3/3 | 0 / 0 / 0 |
| EMA × retention | 0 / 0 / 0 | 62 / 49 / 44 | 3/3 | 0 / 0 / 0 |
| Deficit × current | **18** / 0 / 0 | **85** / 0 / 0 | 1/3 | 1 / 0 / 0 |
| Deficit × retention | 0 / 0 / 0 | 0 / 0 / 0 | 0/3 | 0 / 0 / 0 |
| Linear law (not learned) | 28 | 138 | fixed | 1 |
| Nominal LQR (not learned) | 27 | 98 | fixed | 1 |

Under the declared reading rule, **no arm retains** (none has at least 27/28 in
all three seeds) and **neither factor helps** (no direction holds in all three
seeds at the endpoint). Five `no-accepted-conditions` stops occurred, all after
round 7, leaving 76,800 transitions unrun per stopped seed, 384,000 in total.

Deficit × retention seed 1 is byte-identical to deficit × current seed 1 in state,
action, and condition columns, because the retention rule never changed its target.
The five stops are therefore four distinct collapses among five distinct deficit
trajectories.

### Manipulation checks

The original rule does not fire: mean per-round TV is 0.163 and 0.160 for the
deficit arms against 0.375 and 0.377 for EMA, clearly below 0.255. The amendment's
concern that it might fire regardless was wrong, though round TV still has the
floor described there.

| Arm | Final cumulative TV, seeds 0/1/2 | Max abs credit | A0 intended → realized, rounds ≥ 6 |
|---|---|---:|---|
| EMA × current | 0.210 / 0.201 / 0.205 | 4,245 | 14.0% → 2.4% |
| EMA × retention | 0.167 / 0.225 / 0.218 | 3,983 | 17.5% → 3.1% |
| Deficit × current | 0.031 / 0.031 / 0.036 | 410 | 7.8% → 10.7% |
| Deficit × retention | 0.041 / 0.031 / 0.039 | 425 | 8.7% → 15.1% |

The controller tracks long-run shares. The predicted synchronized schedule also
appeared: A0 received 0–3.6% in most of rounds 3–6, then 21–34% in round 7 of
every deficit seed.

**The retention target was not really tested.** In the EMA arm the extra intended
mass never reached the cells (17.5% intended, 3.1% realized). In the deficit arm the
rule barely activated before collapse and never activated in seed 1. These results
do not show that the rule fails.

### Post-hoc diagnostics

Everything in this section was chosen after seeing outcomes, is descriptive, and
is retained as `analyze_posthoc.py`, `analyze_gains.py`, `analysis-posthoc.json`,
and `analysis-gains.json` in the factorial study directory.

Before collapsing, the tracker was retaining the parent. At 153,600 transitions
parent cells retained are 25/28/28 for deficit × current against 13/22/22 for v5
and 27/14/13 for EMA × retention, with similar accepted counts (56/62/63 against
58/70/56). This comparison is exploratory and was not a declared endpoint.

**The two arms fail differently.** Inside the parent region:

| | Dominant failure | Local gains over the run |
|---|---|---|
| EMA arms | Angle limit (1,471–1,532 of 1,792 at the end) | `kθ̇` falls from 32–33 to 5–8; `kx` falls from 13 to 9–12 |
| Deficit collapse | Cart limit (1,747–1,792 of 1,792) | `kθ̇` holds at 27–30; `kx` falls to 3.3–4.8 |

Gains are centred finite differences of the action-logit gap at the origin.

The collapse is a loss of cart centring, not of pole balance. Across the grid
`cart_limit` failures rise from about 8,500 to about 13,200 at collapse, while
`angle_limit` failures fall. Each policy has a constant negative action
bias, and the implied resting position is x* = −bias / kx:

| Trajectory | 128,000 | 153,600 | 179,200 |
|---|---:|---:|---:|
| Deficit × current, seed 0 (survived) | 0.86 | 0.79 | **1.35** |
| Deficit × current, seed 1 | 1.10 | 1.58 | **4.17** |
| Deficit × current, seed 2 | 1.16 | 1.21 | **3.59** |
| Deficit × retention, seed 0 | 0.97 | 1.06 | **3.57** |
| Deficit × retention, seed 2 | 0.88 | 1.02 | **2.79** |

The track limit is 2.4 m. All four distinct collapses cross it, and the survivor
stays below it (peak 1.40). A direct probe agrees: in every collapsed checkpoint the
policy pushes the same way at all tested off-centre positions (0.50 correct), which
requires no linearization. This explains the single-round drop to zero and why the
same burst spared seed 0: `kx` fell by 3.9–6.6 in round 7 in all five trajectories,
and seed 0 started highest.

The largest `kx` fall in each deficit trajectory is in round 7, the burst round,
though it had already started eroding (seed 1 lost 2.8 in round 6). The largest
single-round fall in any EMA seed is 3.5, and those seeds then recover. That is an
association across five trajectories with no non-burst deficit control. It does not
establish that the burst causes the fall.

The `kθ̇` decay in EMA arms is also an association. The fixed linear law retains
the parent with a far smaller `kθ̇/kθ` (0.05) than PPO's decayed value (about 0.07),
so low angular-rate gain alone is not the explanation. The two differ markedly in
cart-velocity gain relative to `kθ̇` (0.08 for the law, about 2–3 for PPO).

## Interpretation and limits

Accurate exposure appears to delay parent loss, but the controller as specified
exchanged slow forgetting for sudden cart-centring failure. This is three
development seeds with one duplicated trajectory, no checkpoint selection, and no
confirmatory claim. The linear baseline was selected with knowledge of an
exploratory pass and is a statement about the policy class, not about PPO.

## Figures

- [Outcomes by arm](../../artifacts/experiments/cartpole-ppo-boundary-v6-factorial/figures/outcomes.png).
- [Exposure tracking](../../artifacts/experiments/cartpole-ppo-boundary-v6-factorial/figures/tracking.png).
- [Final reference maps](../../artifacts/experiments/cartpole-ppo-boundary-v6-factorial/figures/final-maps.png).

PDF versions are alongside. All three PNGs were visually inspected. Full tables
are in `summary.json` in the factorial study directory.
