# ESE 6180 final presentation — five-minute script

**When:** 1 or 3 December 2026, in class. Five minutes, then two for questions. The limit is strict.
**Format** (`ese6180/resources/ESE6180-26Fall-Final-Project-Description.txt`, from line 95): about five
slides, one minute each: problem, main result, key ideas, simulations, takeaways.

Slides: `build/main.pdf`. Five numbered frames, then six backup frames and references. Computed
numbers come from `numbers.tex` (written by `make_figures.py`); quoted numbers are in `quoted.tex`.
The reasons behind the structure are in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md). This version follows the
feedback of 29 November; where the outline and this script differ, this script is current.

## Timeline at a glance

| Time | Frame | Words (about 130/min) |
|---|---|---:|
| before 0:00 | Title, while walking up | — |
| 0:00–1:04 | 1 Problem | 138 |
| 1:04–2:24 | 2 Main result | 175 |
| 2:24–3:12 | 3 Key steps | 105 |
| 3:12–4:04 | 4 Beyond the model | 112 |
| 4:04–4:48 | 5 Takeaways and next steps | 95 |
| questions | Backup frames as needed | — |

The narration is 625 words: 4:48 at 130 words per minute and 5:12 at 120. That leaves no
slack, so rehearse with a timer and use the cut order below if it runs past 4:45.

## How the sentences are written

Every sentence is one you can say: a subject, a verb, and one idea. There are no headings read
aloud ("The model: ...") and no lists without verbs. Keep that pattern if you reword anything.

## One word for passing

Say "accepted", "rejected" and "acceptance rate"; do not say "success". Accepted means "counts
toward coverage": a condition in the model, a cell in CartPole. Say "pair" for a plant together
with a start direction, and "targeted" or "reweighted" for sampling pairs by the weight. Inside a
CartPole cell an episode "recovers", and the cell is accepted when its recovery rate is at least
0.9.

## Colours on the slides

The same colour marks the same idea in words, formulas and figures, so you can point at one and name
the other.

| Colour | Idea | Where it appears |
|---|---|---|
| magenta | coverage, accepted | the words, $C(K)$, $\nabla_K C$, accepted cells and regions |
| green | cost | the word and $J$ |
| orange | the frontier and its weight | "near the acceptance boundary", $\omega(p)$ and its formula on frame 2, frontier cells |
| blue dot, orange dot | uniform and targeted sampling | beside each name, and every bar, line and arrow |
| green to yellow to red | cost of one start, on frame 2 only | the dots: green is low, yellow is at the threshold, red is high |
| black | the weight of a pair, on frame 2 | the rays, their dashed outline and the curve under the panels |

## Narration

Lines in *italics* are actions, not speech.

### 0:00 — Frame 1, the problem

*Point at the stack of plants and the single controller. On "for CartPole", move to the sketch at
the bottom; on "accepted", to the magenta cells; on "uniform", to the dots; on "frontier", to the
orange squares.*

We want one policy that is robust, so it should keep the cost low across many conditions. A
condition is a plant together with a random start. For CartPole, it is a pole length and a start
angle. We call a condition accepted when its cost ends below a threshold, and coverage is the
share of conditions accepted. Coverage is always measured on the same fixed set of conditions,
however we train. Training lowers the average cost of the conditions we sample, and the standard
choice is uniform sampling, so every condition is equally likely. Can we do better? We would like
more coverage from each update, without forgetting conditions that are already accepted. Our
intuition is to sample conditions near the acceptance boundary, the frontier, which are neither
easy nor out of reach. Is that intuition right?

### 1:04 — Frame 2, the main result

*Point at the setting block, then at the formula. On "each dot", move to the left panel; on "each
ray", trace one ray; on "86 percent", point at the triangle in the panel and then on the curve.*

We answer in a simple linear setting. There are several plants and one shared feedback gain. The
start is Gaussian, and the cost is the squared norm of the next state. Our main result is about
the gradient of coverage, which is our real measure of robustness. One condition is either
accepted or rejected, so we look at pairs, a plant together with a start direction. If we reweight
these pairs by a function of their acceptance rate, the training gradient becomes exactly the
gradient of coverage. In the figure each dot is a start, and the shaded region is where starts are
accepted. Each ray is one pair, and its length is its weight. The weight is longest at 86 percent
acceptance, and it shrinks for pairs that are almost always accepted or almost never. Curricula in
reinforcement learning pick such tasks of intermediate difficulty by heuristic, and in this model
the weight is derived. We also get an explicit step size below which this reweighting, which we
call targeted sampling, beats uniform sampling.

### 2:24 — Frame 3, the key steps

*The slide has three columns, one per step. Point at the shaded area and the orange dot in column
1, at the blue bar and then the orange bar in column 2, and at the two curves in column 3.*

This paragraph is a draft for the three-column slide of 30 November, not yet in the speaker's own
words. The narration of the other frames is being rewritten in
`discussions/2026-11-30-script-redo.md`.

How do we get there? Three steps. First, look at one ray. Only the start radius changes along
it, so the ray's acceptance rate is the Rayleigh CDF at the boundary, and coverage is the average
of these rates. Second, differentiate. The derivative of the CDF is the density of starts at the
boundary, and it gives the weight. So the coverage gradient sums the same cost gradients as
training, with new weights. With equal weights the largest costs steer, and here coverage drops.
Third, each cost is exactly quadratic in the step, so Taylor's theorem bounds the error and gives
the guaranteed step size.

Optional, if there is time after "coverage drops": "from 52 percent to 51, while the weighted step
of the same length reaches 57."

### 3:12 — Frame 4, beyond the model

*One gesture per rung: the first paragraph, the bar, then the three maps from left to right.*

In the one-step model we prove that the targeted step gains more coverage than the uniform step
below a guaranteed step size, although that bound is rather conservative. With a multi-step cost
we cannot guarantee this at the step size we use, but in simulation targeted training has a
statistical advantage. Of 667 families, it gained more coverage in 303, tied in 259, and lost in
105. For CartPole with PPO we have no theory yet, but frontier training improved robustness in all
three seeds and forgot less, keeping the region the policy could already handle. Uniform sampling
grew coverage about as much but lost a third or more of that region.

### 4:04 — Frame 5, takeaways and next steps

First, coverage moves only at the acceptance boundary. Reweighting plant and direction pairs by
their acceptance rate gives the exact coverage gradient under our Gaussian assumption. Second,
uniform sampling is not neutral: the largest costs steer its step, and it can lower coverage even
when every plant is stabilized. Next, the gradient identity carries over to multi-step costs and
continuous plant families. We would also connect our earlier Lyapunov certificates, which bound
how far a step may go, with the targeted-step guarantee. In deep RL, we would compare different
learners and tweak the curriculum details.

## If a rehearsal runs over

Cut in this order:

1. The counts on frame 4. Stop after "targeted training has a statistical advantage".
2. The last sentence on frame 3, the third step.
3. The two sentences "In the figure each dot ..." and "Each ray is one pair ..." on frame 2, if you
   point at the figure instead of describing it.
4. The sentence "For CartPole, it is a pole length and a start angle" on frame 1, if you point at
   the sketch instead.

Never cut the definition of coverage, the definition of uniform sampling, the sentence on frame 2
that introduces pairs (without it "acceptance rate" has no meaning), the 86 percent sentence, or the
sentence that uniform sampling grew CartPole coverage about as much.

## Questions

Likely questions and the five derivations to know cold are in the outline note, §6. That note
predates the changes of 29 November (the example, the words "accepted" and "pair", the new
slides), so where it differs from the facts below, the facts below are current.
Backup frames, in order: certificates in this project; what each assumption buys; other start
distributions; the numerical check; CartPole with PPO, the whole record; the model and the practice side by side.

Facts to have ready, because the slides state them briefly:

- **Where the certificates went.** They appear in the small "safe step" label on frame 1, in the
  "Stability" next step on frame 5 (one sentence of narration), and in the first backup frame.
  If asked: earlier stages of the project
  learn a Lyapunov function from data, after Boffi et al., which keeps every update provably
  stable. A stable update can still shrink coverage, which is why the choice of training
  conditions matters.
- **The two aims on frame 1.** "More coverage from each update" is what the model shows, at equal
  step length. "Without forgetting" is an aim, not a result: in the example the targeted step costs
  plant B five points, and in CartPole the targeted runs forget less, not nothing. CartPole used the
  same budget for both sampling laws, so do not claim "less data".
- **What an acceptance rate is.** One condition, a plant and a start $x_0$, has cost
  $J=\lVert(A_\theta-K)x_0\rVert^2$ and is accepted when $J\le h$: one step lands in a ball of radius
  $\rho=\sqrt h$. That is a yes or a no. A rate belongs to a pair $z$, a plant and a start
  direction $\hat x$, inside which only the start radius $r$ varies. With
  $g_z=\lVert(A_\theta-K)\hat x\rVert$, the condition is accepted when $r\le\rho/g_z$. For a start
  $N(0,\sigma^2I)$ in the plane, $r$ is Rayleigh and independent of the direction, so
  $p_z=1-e^{-\rho^2/(2\sigma^2g_z^2)}=1-e^{-h/\bar J_z}$, where $\bar J_z=2\sigma^2g_z^2$ is the
  pair's mean cost. A plant's acceptance rate is the average of $p_z$ over directions, and coverage
  is the average over plants. The report writes the same thing with $g_z^2$ and
  $c=\rho^2/(2\sigma^2)$; then $h/\bar J_z=c/g_z^2$.
- **Why pairs, and why the radius needs no weight.** The cost of the start $r\hat x$ is
  $r^2g_z^2$ for every gain, so all starts on one ray have parallel cost gradients. Reweighting
  radii inside a pair could only change that pair's total weight. This needs linear dynamics, a
  linear feedback and a quadratic cost; it fails for CartPole with PPO.
- **Which RL curricula.** Published ones, not our PPO runs. Florensa et al. (2017) train from
  start states the agent solves "sometimes, but not always", with a flat band of success between
  0.1 and 0.9. Rutherford et al. (2024) sample levels the agent "can solve sometimes but [has] not
  yet mastered". Both are empirical and neither uses our curve or a peak at 86%. What we add is a
  derivation of a weight, in the linear model only; it does not prove why those methods work.
- **Why 86% and not the pairs with the most boundary.** With $u=h/\bar J_z$ the weight is
  $u\,e^{-u}\times u$. The first factor is the share of the pair's conditions in a thin band at the
  threshold, and it alone peaks at 63% acceptance. The second factor says how far a boundary
  condition's cost moves when the pair's mean cost drops by one unit; it shifts the peak to 86%.
- **The example.** Two plants with equal weight, current gain zero, target ball of radius
  $0.6\sigma$. One step scales a start by 0.2 to 0.55 for plant A and by 0.5 to 0.8 for plant B,
  depending on the direction, and plant B also flips the sign. Both closed loops contract in every
  direction: the largest one-step gain is 0.80 now and at most 0.92 after either step. Plant A's
  pairs have acceptance rates from 45% to 99% and plant B's from 25% to 51%; targeted sampling
  draws 72% of its pairs from plant A.
- **The step on frame 3.** Both steps have Frobenius length 0.15. Coverage goes from 52% to 51%
  with the uniform step and to 57% with the targeted step. Plant A goes from 69% to 57% or 83%;
  plant B goes from 36% to 44% or 31%. So the targeted step gives up five points on plant B: the
  coverage gradient trades them for fourteen on plant A. The bars show each plant's share of the
  pull along the coverage gradient, not the whole pull, because the gain is a matrix. The dashed
  lines in column 3 are the first-order predictions: coverage changes at a rate of $+0.23$ per unit
  step along the targeted direction and $-0.08$ along the uniform one. In column 1 the ray is
  plant A's pair with the largest weight (the triangle on frame 2), whose boundary sits at
  $2\sigma$.
- **What the hump needs.** A Gaussian start in the plane, more exactly a start radius with a
  Rayleigh law. Slide 2 now states the dimension. The formula and the hump hold for any horizon
  and any $Q$, $R$, because the cost is quadratic in the start. A finite plant family only keeps
  the averages finite sums. Other start laws are the next two answers; the backup frame "other
  start distributions" shows the curves.
- **If asked: what if the state is not two-dimensional?** The gradient argument does not use the
  dimension. A Gaussian start in $n$ dimensions has a chi-distributed radius, which is Rayleigh
  only for $n=2$. Reweighting pairs is still exact and the weight is still a hump, but its peak
  moves: 86% for $n=2$, 80% for $n=4$, 76% for $n=6$ (it sits where the squared threshold radius is
  $(n+2)\sigma^2$). The report avoids the question by assuming a Rayleigh radius in any dimension.
  A draft answer, to rephrase: "The argument does not use the dimension. In more dimensions a
  Gaussian start has a different radius law, and the same chain rule gives an exact weight for
  each pair. It is still a hump, and its peak moves down from 86 percent, to about 80 percent in
  four dimensions."
- **If asked: what if the starts are not Gaussian?** What the argument needs is a density of the
  start radius along each ray. Then the weight of a pair is the share of its starts at the
  acceptance boundary times the response of the boundary start, and reweighting by it is exact. It
  is a function of the acceptance rate alone when the rays share one radius law up to scale. The
  hump is not guaranteed. For a uniform start in a box the weight is proportional to $p^2$ until
  the pair is fully accepted and zero afterwards, so coverage has a kink there. On a finite grid
  of starts, or with a fixed radius, coverage has no gradient; in the general chain a cost band
  around the threshold ascends a ramp-smoothed coverage exactly, and the gap to true coverage is
  the band error. That chain is drafted, not claimed. A draft answer, to rephrase: "We need a
  density along each ray. Then reweighting pairs is still exact, with a different curve. The hump
  is not guaranteed: for uniform starts in a box the weight rises until a pair is fully accepted
  and then drops to zero. On a finite grid coverage has no gradient, and there a band of costs
  around the threshold climbs a smoothed coverage. That part is drafted."
- **What is checked for other start laws.** `make_figures.py` compares the general formula with
  finite differences on 50 random families for each of five laws (Gaussian in 2, 4 and 6
  dimensions, uniform on a disk, uniform in a box, seed 0); the largest relative error is
  $2\times10^{-9}$. Do not extend the step-size guarantee to these laws: it is proved only for
  the Rayleigh radius, and its constants use that law.
- **The example is not typical.** Its uniform step points 111° away from the coverage gradient,
  so it lowers coverage. In the 300 random families the angle has quartiles 22°, 38° and 55°, and
  in 16 of them the uniform step lowers coverage at first order.
- **How conservative the radius is.** The median guaranteed radius is $1.5\times10^{-4}$ of the step
  at which the targeted lead ends (264 of 300 families; in the other 36 the lead lasts past step
  5). In the example it is 0.0015 against 0.93. The research note reports about 3% with sharper
  per-direction constants; that figure is from a scratch check and is not reproduced here.
- **What "targeted" means in CartPole.** Half of the training goes uniformly to the 143 training
  cells and half to the frontier cells, which are refreshed after every 25,600 transitions.
- **What "improved robustness with less forgetting" means.** Coverage grew from the start under
  both sampling laws, by a similar amount. The difference at the matched budget is forgetting: the
  targeted runs keep 24 to 27 of the 28 starting cells and the uniform runs keep 13 to 19. Do not
  say that targeting reached higher coverage than uniform sampling; the slide no longer carries the
  "three development seeds" caveat, so say it aloud if asked.
- **The CartPole numbers.** At 102,400 transitions the targeted runs accept 51/54/45 cells and keep
  27/24/27 of the 28 starting cells; the uniform runs accept 43/40/50 and keep 14/13/19. These are
  three development seeds. The uniform arm comes from the earlier fixed-frontier study, with the
  same parent, seeds, settings and budget; it was not declared in advance as a control for the
  refreshed-frontier runs. A fixed frontier gave 43/44/35.
- **What happens later.** The uniform arm stops at 102,400. The targeted runs continue to 256,000,
  where they accept 61/68/58 cells but have left the starting region (0/0/0 kept). Whether uniform
  sampling drifts the same way is not known. The backup frame shows the whole record.
- **Where the next steps come from.** General LQ: the 27 November note checks that the gradient
  theorem holds unchanged for any horizon, and Theorem P of the 20 November note covers a
  continuous plant family; neither is in the report yet. Stability: for longer horizons the step
  guarantee degrades with the horizon unless the closed loops contract in some norm, and the
  Stage 1 certificate supplies that norm while the Stage 2 safe step keeps its margin (same note,
  section on the certificate norm). Deep RL: the dense replay found the PPO collapses to be short
  bursts of large updates, which points at the learner; no uniform run goes past 102,400
  transitions, which is why the comparison is not yet controlled. "Curriculum details" means, for
  example, how much training stays on already accepted cells (Florensa et al. replay old starts
  for this) and how often the frontier is refreshed.
- **AI assistance.** The slide no longer mentions it; the references slide still discloses it.
- **The general problem.** The drafts are the theorem chain in
  `discussions/2026-11-19-coverage-chain-theorems.md`, the explicit-radius note of 20 November and
  the Stage 3 walkthrough in `atlas-overlay/`. Parts are proved and parts are sketches; none of it
  is claimed in this talk.
