# ESE 6180 final presentation — five-minute script

**When:** 1 or 3 December 2026, in class. Five minutes, then two for questions. The limit is strict.
**Format** (`ese6180/resources/ESE6180-26Fall-Final-Project-Description.txt`, from line 95): about five
slides, one minute each: problem, main result, key ideas, simulations, takeaways.

Slides: `build/main.pdf`. Five numbered frames, then eight backup frames and references. Computed
numbers come from `numbers.tex` (written by `make_figures.py`); quoted numbers are in `quoted.tex`.
The reasons behind the structure are in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md). This version follows the
feedback of 29 and 30 November; where the outline and this script differ, this script is current.

## Timeline at a glance

| Time | Frame | Words (about 130/min) |
|---|---|---:|
| before 0:00 | Title, while walking up | — |
| 0:00–1:03 | 1 Problem | 136 |
| 1:03–3:00 | 2 Main result | 253 |
| 3:00–3:47 | 3 Key steps | 103 |
| 3:47–4:27 | 4 Beyond the model | 87 |
| 4:27–5:17 | 5 Takeaways and next steps | 107 |
| questions | Backup frames as needed | — |

The narration is 686 words: 5:17 at 130 words per minute and 5:43 at 120, which is over
the limit. Frame 2 contains one sentence marked "(may be trimmed)", the rationale for rays
(51 words). Without it the talk is 635 words, 4:53 at 130 words per minute. Rehearse with a
timer and use the cut order below.

## How the sentences are written

The narration is in the speaker's own words. Keep every sentence one you can say: a subject, a
verb, and one idea, with no headings read aloud and no lists without verbs.

## One word for passing

Say "accepted", "rejected" and "acceptance rate"; do not say "success". Accepted means "counts
toward coverage": a condition in the model, a cell in CartPole. Say "pair" once, for a plant together
with a start direction, and "ray" afterwards, as frame 2 does, and "targeted" or "reweighted" for sampling pairs by the weight. Inside a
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
| black | the weight of a ray, on frame 2 | each ray from the origin to the dashed outline, the outline itself, and the curve under the panels |
| grey | the rest of each ray, on frame 2 | from the dashed outline out to a common radius: the starts split into directions |

## Narration

Lines in *italics* are actions, not speech. The spoken text was ported from the speaker's own
rewrite, `discussions/2026-11-30-script-redo.md`, with spelling and grammar fixed and
one word changed on frame 5 ("stabilized" for "improved", to match the slide). Frames 4 and 5
were later rewritten to follow the speaker's new slide text for those frames. Frames 1 and 2
were then revised to match the slides and the feedback of 30 November: coverage as a soft proxy
for stabilizing the family, the slide's question "which data raises coverage the most", an
introduction of the frame 2 figure, and one spoken sentence on RL curricula. Frame 3 is the
speaker's later paragraph, the one the three-column slide was built from; the rewrite file still
holds an older draft for that frame.

### 0:00 — Frame 1, the problem

*Point at the stack of plants and the single controller. On "in CartPole", move to the sketch at
the bottom; on "accepted" and "the pink region", to the magenta cells; on "uniform", to the dots;
on "the frontier", to the orange squares.*

We want to train one controller that stabilizes a whole family of plants. A condition is a plant
together with a random start. For example, in CartPole it is a pole length and a start angle. We
call a condition accepted when the closed loop brings the state near the origin in a few steps, so
its cost ends below a threshold. Coverage is the share of conditions accepted. Here it is the "area"
of the pink region. It is a soft, average-case measure of how well we stabilize the family.

The standard choice of training data is uniform sampling, where every condition is equally likely.
Which data raises coverage the most? Our intuition is to sample conditions near the acceptance
boundary, the frontier, which are neither too easy nor too difficult. Is that intuition right?

### 1:03 — Frame 2, the main result

*Point at the formula on "exact gradient of coverage". Trace one ray, grey part included, on "the
rays in this graph"; then a dot, the pink region, and the black part of a line as you name them. On
"the function is shown here", point at the curve under the panels, then at the dashed pattern; on
"86%", at the triangle in the panel and then on the curve.*

Our main result is about the gradient of coverage. It tells us which data is the most influential
for raising coverage.

It turns out that by reweighting the training data, we get the exact gradient of coverage. We are
not reweighting individual conditions, instead we reweight the plant and start-direction pairs, the
rays in this graph. Each dot is a start, its color is the cost, and the pink region is the accepted
starts. Each line is one direction, and the length of its black part is the weight of that ray.

(may be trimmed) The rationale is, the costs of all starts in the same direction with different
radii are just a scalar multiple of each other, so their gradient directions are the same, and what
we care about ultimately is how we can reweight these gradient directions to construct the gradient
of the coverage.

The weight is a function of the ray's acceptance rate, which is the share of its starts that are
accepted. The function is shown here, and you can see the weight for different directions on this
black pattern. It has a maximum at 86% acceptance rate, and it assigns less weight to rays that are
almost always accepted or almost never. So the intuition holds in this model: the most influential
data are the rays with more conditions near the acceptance boundary. RL curricula pick such
intermediate difficulty by heuristic, and here it is derived.

We call this targeted sampling, and below an explicit step size it beats uniform sampling.

### 3:00 — Frame 3, the key steps

*One gesture per column: the shaded area in column 1, the orange strip in column 2, and the
shaded region up to the guaranteed step size in column 3.*

We derive the result in three steps. First, we look at one single ray. Its acceptance rate can be
seen as a measure of how strongly the closed loop contracts in that start direction, and it has this
closed form, a Rayleigh CDF. Its mean across directions and plants is the coverage. Second,
differentiating this CDF gives the weight, which lets us reweight the rays to construct the exact
coverage gradient. Third, because our cost is quadratic in the step, Taylor's theorem gives us a
step size below which the targeted step is guaranteed to improve coverage and to beat the uniform
step.

The slide shows no numbers for the example. The outcome of the example step (coverage 52% to 51%
with uniform sampling, 57% with targeted sampling) is on the backup frame "the example step".

### 3:47 — Frame 4, beyond the model

*One gesture per rung: the first paragraph, the bar, then the three maps from left to right.*

In the above one-step model we prove that the targeted step gains more coverage than the uniform
step below a guaranteed step size. Simulation shows that this bound is rather conservative.

With a multi-step cost we believe a guaranteed step can also be derived. And in simulation, with a
standard line-search step size, targeted training has a statistical advantage. We also tested
CartPole with PPO using a boundary targeting curriculum. We have no theory yet, but empirically it
improved robustness, and it forgot less than uniform training.

### 4:27 — Frame 5, takeaways and next steps

Finally for takeaways. First, as coverage only moves at the acceptance boundary, reweighting samples
towards this boundary aligns the cost gradient with the coverage gradient. Second, uniform sampling
is not neutral: because our cost is quadratic, the hardest conditions also have the largest
gradients, so they steer the step.

Next, we will expand the theory to multi-step costs and continuous plant families, where we are
working on the step-size guarantee. We would also connect our earlier Lyapunov certificates, which
bound how far a step may go, with the targeted-step guarantee. And in deep RL, we would explore
similar theory and test this boundary-targeting idea on different problems.

## If a rehearsal runs over

Cut in this order:

1. On frame 2, the sentence marked "(may be trimmed)", which starts "The rationale is ...". It is
   the longest sentence of the talk; the questions can carry the reason.
2. On frame 2, the sentence "The function is shown here ..." if you point at the curve instead.
3. On frame 4, the sentence "With a multi-step cost we believe a guaranteed step can also be
   derived."
4. On frame 1, the sentence "For example in CartPole ..." if you point at the sketch instead.
5. On frame 5, the last sentence, about deep RL.

Never cut the definition of coverage, the definition of uniform sampling, the sentence on frame 2
that introduces plant-direction pairs (without it "acceptance rate" has no meaning), the 86 percent
sentence, or the words "than uniform training" after "forgot less" on frame 4: the comparison
that the CartPole runs support is about forgetting, not about coverage.

## Questions

Likely questions and the five derivations to know cold are in the outline note, §6. That note
predates the changes of 29 November (the example, the words "accepted" and "pair", the new
slides), so where it differs from the facts below, the facts below are current.
Backup frames, in order: certificates in this project; what each assumption buys; other start
distributions; the example step; the guaranteed step size; the numerical check; CartPole with PPO,
the whole record; the model and the practice side by side.

Facts to have ready, because the slides state them briefly:

- **Where the certificates went.** They appear in the small "safe step" label on frame 1, in the
  "Stability" next step on frame 5 (one sentence of narration), and in the first backup frame.
  If asked: earlier stages of the project
  learn a Lyapunov function from data, after Boffi et al., which keeps every update provably
  stable. A stable update can still shrink coverage, which is why the choice of training
  conditions matters.
- **What the talk does not claim.** The narration no longer states aims on frame 1. If asked:
  "more coverage from each update" is what the model shows, at equal step length. "Without
  forgetting" is an aim, not a result: in the example the targeted step costs
  plant B five points, and in CartPole the targeted runs forget less, not nothing. CartPole used the
  same budget for both sampling laws, so do not claim "less data".
- **Coverage and stability (frames 1 and 3, after the feedback of 30 November).** Frame 1 calls
  coverage "a soft, average-case proxy for stabilizing the family", and frame 3 says a ray's
  acceptance rate "tells how much the loop contracts in that direction". Both rest on the
  stability proposition of the one-step report. The rate $p_z=1-e^{-h/\bar J_z}$ is a strictly
  decreasing function of the one-step gain $g_z=\lVert(A_\theta-K)\hat x\rVert$. A plant is a
  contraction with rate $\gamma$, that is $\lVert A_\theta-K\rVert_2\le\gamma$ with the Lyapunov
  function $\lVert x\rVert^2$, exactly when every one of its rays has
  $p_z\ge1-e^{-h/(2\sigma^2\gamma^2)}$. In the example the threshold for $\gamma=1$ is 16%, and
  every ray is above 25%, so both plants contract. What coverage is not: it is not the number of
  stabilized plants, and it is not the worst case that robust control asks for. It averages, so
  high coverage does not make any single plant stable. In the example the targeted step raises
  coverage from 52% to 57% while the largest one-step gain grows from 0.80 to 0.92, and the
  uniform step lowers coverage while every plant stays a contraction. So say "the closed loops
  contract more, on average over plants and directions", not "more plants are stabilized". With
  a multi-step cost, acceptance is an energy budget over the horizon, not one-step contraction;
  in CartPole it is "the pole recovers".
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
- **The pictures on frame 3.** Columns 1 and 2 show one ray, plant A's pair with the largest
  weight (the triangle on frame 2), whose boundary sits at $2\sigma$. In column 1 the shaded area
  is its acceptance rate; a smaller one-step gain moves the boundary out, since the boundary radius
  is $\rho/g_z$. In column 2 the strip is what the rate gains when the boundary moves: the
  derivative of the rate in the boundary radius is the density there. The weight is that density
  times how far the boundary moves when the pair's cost drops (the "leverage" of the
  pair-reweighting note). Column 3 is the example's lead of the targeted step over the uniform
  step, on a linear axis that runs to 1.6 times the guaranteed step size of 0.0014. The axes carry
  no numbers on purpose; the backup frame "the guaranteed step size" has them, on log axes. The
  actual lead looks straight because the step is so small.
- **"Guaranteed to improve coverage", not only "to beat uniform".** The report's corollary states
  the comparison. Improvement follows from the same Taylor bound: the targeted step gains at least
  $s\lVert\nabla C\rVert-\tfrac12s^2L(s)$; below $s_\star$ we have $sL(s)<\Delta$, and
  $\Delta\le2\lVert\nabla C\rVert$, so the gain is positive.
- **The example step (backup frame of that name).** Both steps have Frobenius length 0.15. Coverage goes from 52% to 51%
  with the uniform step and to 57% with the targeted step. Plant A goes from 69% to 57% or 83%;
  plant B goes from 36% to 44% or 31%. So the targeted step gives up five points on plant B: the
  coverage gradient trades them for fourteen on plant A. The bars show each plant's share of the
  pull along the coverage gradient, not the whole pull, because the gain is a matrix. The dashed
  lines are the first-order predictions: coverage changes at a rate of $+0.23$ per unit step along
  the targeted direction and $-0.08$ along the uniform one. This frame is the only place that
  shows the second takeaway of frame 5, that a uniform step can lower coverage.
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
- **The simulation on frame 4.** "A standard line-search step size" is Armijo backtracking,
  limited by our Lyapunov certificate. The 667 families differ from the theorem's setting in more
  than the horizon: the training law is a hard cost band, not the weight, and the starts lie on a
  fixed-radius grid, not a Gaussian. "We believe a guaranteed step can be derived" rests on the
  longer-horizon note of 27 November, where the comparison carries over with new constants for the
  cost $\sum_t\lVert x_t\rVert^2$; it is not in the report.
- **Deep RL on frame 5.** "Coverage should still move only at the acceptance boundary" holds when
  the conditions have a density and the cost is smooth in the policy; our notes prove the linear
  case and only sketch the general one. That is why the slide says "should".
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
