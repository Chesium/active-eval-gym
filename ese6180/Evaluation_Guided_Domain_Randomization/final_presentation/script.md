# ESE 6180 final presentation — five-minute script

**When:** 1 or 3 December 2026, in class. Five minutes, then two for questions. The limit is strict.
**Format** (`ese6180/resources/ESE6180-26Fall-Final-Project-Description.txt`, from line 95): about five
slides, one minute each: problem, main result, key ideas, simulations, takeaways.

Slides: `build/main.pdf`. Five numbered frames, then four backup frames and references. Computed
numbers come from `numbers.tex` (written by `make_figures.py`); quoted numbers are in `quoted.tex`.
The reasons behind the structure are in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md).

## Timeline at a glance

| Time | Frame | Words (about 130/min) |
|---|---|---:|
| before 0:00 | Title, while walking up | — |
| 0:00–0:55 | 1 Problem | 127 |
| 0:55–2:00 | 2 Main result | 133 |
| 2:00–3:05 | 3 Key idea | 126 |
| 3:05–4:10 | 4 Ladder from proof to practice | 133 |
| 4:10–4:50 | 5 Takeaways and next steps | 97 |
| questions | Backup frames as needed | — |

The narration is 616 words: 4:44 at 130 words per minute and 5:08 at 120. Rehearse with a timer to
4:45, and use the cut order below if it runs over.

## Narration

Lines in *italics* are actions, not speech.

### 0:00 — Frame 1, the problem

*Point at the two loops: first the top pair, then the bottom row.*

> We train one controller to work across many conditions: different plants, different starting states.
> That is domain randomization. There are two feedback loops. Inside, the controller acts on the state.
> Outside, we evaluate the controller, choose which conditions to train on next, and update it. This
> talk is about that outer choice. The usual choice is uniform sampling. But training lowers the
> average cost, while what we care about is coverage: the fraction of conditions the controller
> handles. Earlier in the project we made each update provably safe with a Lyapunov certificate, and
> found that a safe, cost-lowering update can still shrink coverage. So the question is: which
> training conditions make an update grow coverage? I will answer it in a linear model where
> everything is exact.

*On "coverage", point at the two maps at the bottom: the green region is what the controller handles,
and the orange squares are its frontier.*

### 0:55 — Frame 2, the main result

*Trace the hump from left to right while naming its two ends.*

> The model: linear plants, one shared gain, a Gaussian start, and success means one closed-loop step
> lands in a target ball. The result: the gradient of coverage is a training gradient with a specific
> weight on each condition. The weight depends only on that condition's current success rate, and it
> is this hump. It is zero for conditions we always pass: nothing to gain. It is zero for conditions
> we never pass: a small update cannot rescue them. It peaks near 86 percent success. So if we sample
> conditions with this weight, the ordinary training step is the steepest-ascent step for coverage.
> And below an explicit step size, it gains more coverage than the uniform step. In this two-plant
> example, one uniform step loses eleven points of coverage; the targeted step gains six.

### 2:00 — Frame 3, the key idea

*Point at the blue bar, then the orange bar, then the angle.*

> Why does it work? Three steps. First, because the start radius is random, each condition's success
> rate is a smooth, closed-form function of its cost. Second, the chain rule: the gradient of a
> success rate is that condition's cost gradient times the hump weight. So the coverage gradient and
> the training step add up the same vectors with different weights. Under uniform sampling, the
> largest costs pull hardest. Here the plant we cannot save pulls six times harder than the one we
> almost have, so the step points the wrong way. With the hump weights the two are parallel: that is
> gradient alignment. Third, a step changes each cost by an exact quadratic, so a Taylor bound turns
> the better direction into a better finite step.

### 3:05 — Frame 4, does it hold up?

*Read the table from top to bottom; the figure needs one gesture, at the gap between the two curves.*

> Does it hold up? In the one-step model, yes: on three hundred random families the gradient formula
> matches finite differences and the bound is never violated. But the guaranteed step size is very
> conservative: far less than a thousandth of the range where targeting really wins. One rung up,
> multi-step costs with certificate-limited updates: in our earlier simulations targeting wins in 303
> of 667 families, ties in 259, and loses in 105. It helps when the plants disagree. Top rung,
> CartPole with PPO: three development seeds, no theorem. At a matched budget, uniform sampling grew
> the accepted set about as much; targeting mainly kept more of what the policy could already do, and
> longer runs were unstable in every arm. So: proved in the model, visible in linear simulation, open
> in deep RL.

### 4:10 — Frame 5, takeaways and next steps

> Three takeaways. One: where you sample is a design choice with a direction; uniform is not neutral.
> Two: coverage moves only at the frontier, and weighting the frontier aligns training with coverage.
> In a one-step linear model that is a theorem. Three: the weights come from measured success rates,
> so the outer loop never differentiates a pass-or-fail metric. Next: longer horizons, where the
> gradient formula still holds but the guarantee needs closed loops that contract in a certified
> Lyapunov norm, which is where our certificates return; repeated rounds; and understanding why PPO
> did not show the gain.

## If a rehearsal runs over

Cut in this order:

1. The counts on frame 4's middle row. Say only "it helps when the plants disagree".
2. Step three on frame 3. Say only "a Taylor bound turns the better direction into a better step".
3. The next-steps list on frame 5, down to longer horizons and deep RL.
4. The certificate sentence on frame 1. The frame 5 line stays.

Never cut the definition of coverage, the hump, the spoken assumptions, or the PPO sentence.

## Questions

Likely questions, short answers and the five derivations to know cold are in the outline note, §6.
Backup frames, in order: certificates in this project; the numerical check; what each assumption
buys; the model and the practice side by side.

Three facts to have ready, because the slides state them briefly:

- **The example is the extreme case.** Its uniform step points exactly against the coverage
  gradient. In the 300 random families the angle has quartiles 22°, 38° and 55°, and in 16 of them
  the uniform step lowers coverage at first order.
- **How conservative the radius is.** With the theorem's constant, the median guaranteed radius is
  $1.5\times10^{-4}$ of the step at which the targeted lead ends (264 of 300 families; in the other 36
  the lead lasts past step 5). In the example it is 0.0014 against 1.64. The research note's remark
  reports about 3% with sharper per-direction constants; that figure is from a scratch check and is
  not reproduced by `make_figures.py`.
- **The PPO row is three development seeds.** No uniform arm runs past 102,400 transitions, and
  every continued arm later collapses or loses the parent region. The reading that reward and
  metric differ is a hypothesis and has not been tested.
