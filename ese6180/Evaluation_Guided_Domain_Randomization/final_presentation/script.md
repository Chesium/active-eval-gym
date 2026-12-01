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
| 1:03–3:03 | 2 Main result | 260 |
| 3:03–3:50 | 3 Key steps | 103 |
| 3:50–4:27 | 4 Beyond the model | 79 |
| 4:27–5:16 | 5 Takeaways and next steps | 107 |
| questions | Backup frames as needed | — |

The narration is 685 words: 5:16 at 130 words per minute and 5:42 at 120, which is over
the limit. Frame 2 contains one sentence marked "(may be trimmed)", the rationale for rays
(51 words). Without it the talk is 634 words, 4:53 at 130 words per minute. Rehearse with a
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
introduction of the frame 2 figure, and one spoken sentence on RL curricula. Frame 1 now gives
the general definitions first and CartPole as their example, and frame 2 opens by naming the
one-step linear model, so that the two settings are not mixed. Frame 3 is the
speaker's later paragraph, the one the three-column slide was built from; the rewrite file still
holds an older draft for that frame.

### 0:00 — Frame 1, the problem

*Point at the stack of plants and the single controller. On "in CartPole", move to the sketch at
the bottom; on "the pole recovers" and "the pink region", to the magenta cells; on "uniform", to
the dots; on "the frontier", to the orange squares.*

We want to train one controller that stabilizes a whole family of plants. A condition is a plant
together with a random start. We call a condition accepted when the controller brings the state back
near its equilibrium within a finite horizon, so its cost ends below a threshold. Coverage is the
share of conditions accepted. It is a soft, average-case measure of how well we stabilize the
family. For example, in CartPole a condition is a pole length and a start angle, it is accepted when
the pole recovers, and coverage is the "area" of this pink region.

The standard choice of training data is uniform sampling, where every condition is equally likely.
But which data raises coverage the most? Our intuition is to sample conditions near the acceptance
boundary, the frontier. Is that intuition right?

### 1:03 — Frame 2, the main result

*Read the setting block from top to bottom on "a simple one-step linear model". Point at the
formula on "exact gradient of coverage". Trace one ray, grey part included, on "the rays in this
graph"; then a dot, the pink region, and the black part of a line as you name them. On "the weight
is a function", point at the curve under the panels, then at the dashed pattern; on "86%", at the
triangle in the panel and then on the curve.*

We answer this in a simple one-step linear model: several linear plants share one feedback gain, the
starts are Gaussian, and a start is accepted when one step lands in a small ball. Our main result
tells us which data is most influential for raising coverage.

It turns out that by reweighting the training data, we get the exact gradient of this coverage. We are
not reweighting individual conditions, instead we reweight the plant and start-direction pairs, the
rays in this graph. Each dot is a start, its color is the cost, and the pink region is the accepted
starts. Each line is one direction, and the length of its black part is the weight of that ray.

(may be trimmed) The rationale is, the costs of all starts in the same direction with different
radii are just a scalar multiple of each other, so their gradient directions are the same, and what
we care about ultimately is how we can reweight these gradient directions to construct the gradient
of the coverage.

The weight is a function of the ray's acceptance rate, which is the share of its starts that are
accepted. It has a maximum at 86% acceptance rate, and it assigns less weight to rays that are
almost always accepted or almost never. So the intuition holds in this model: the most influential
data are the rays with more conditions near the acceptance boundary.

We call this targeted sampling, and below an explicit step size it actually beats uniform sampling.

### 3:03 — Frame 3, the key steps

*One gesture per column: the shaded area in column 1, the orange strip in column 2, and the
shaded region up to the guaranteed step size in column 3.*

We derive the result in three steps. First, we look at one single ray. Its acceptance rate can be
seen as a measure of how strongly the closed loop system contracts in that start direction, and it has this
closed form, a CDF. Its mean across directions and plants is the coverage.

Second,
differentiating this CDF gives the weight, which lets us reweight the rays to construct the exact
coverage gradient.

Third, because our cost is quadratic in the step size, Taylor's theorem gives us a
step size bound below which the targeted step is guaranteed to improve coverage and to beat the uniform
step.

### 3:50 — Frame 4, beyond the model

*One gesture per rung: the first paragraph, the bar, then the three maps from left to right.*

In the above one-step model we obtain a guaranteed step size.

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
working on the step-size guarantee. We could also try connecting Lyapunov certificates, which
bound how far a step may go, with this kind of targeted-step guarantee. And in deep RL, we could also explore
similar theory and test this boundary-targeting idea on different problems.

## If a rehearsal runs over

Cut in this order:

1. On frame 2, the sentence marked "(may be trimmed)", which starts "The rationale is ...". It is
   the longest sentence of the talk; the questions can carry the reason.
2. On frame 2, the sentence "RL curricula pick such intermediate difficulty by heuristic, and here
   it is derived."
3. On frame 4, the sentence "With a multi-step cost we believe a guaranteed step can also be
   derived."
4. On frame 5, the last sentence, about deep RL.

Never cut the definition of coverage, the definition of uniform sampling, the sentence on frame 2
that introduces plant-direction pairs (without it "acceptance rate" has no meaning), the 86 percent
sentence, or the words "than uniform training" after "forgot less" on frame 4: the comparison
that the CartPole runs support is about forgetting, not about coverage.

## Questions

Likely questions and the five derivations to know cold are in the outline note, §6. That note
predates the changes since 29 November (the example, the words "accepted" and "ray", the current
slides 1 to 5), so where it differs from the facts below, the facts below are current.
Backup frames, in order: certificates in this project; what each assumption buys; other start
distributions; the example step; the guaranteed step size; the numerical check; CartPole with PPO,
the whole record; the model and the practice side by side. The backup frames still print "pair"
where the numbered slides now say "ray". It is the same object, a plant together with a start
direction; say "ray".

The facts below are grouped by the frame they support.

### The whole talk

- **What the talk does not claim.**
  - "Beats uniform sampling" (frames 2 to 4) is a statement about one update, at equal step
    length, below the guaranteed step size, in the one-step model. Nothing is proved about
    repeated rounds, and a longer uniform step can overturn a better direction.
  - "Stabilizes a family" on frame 1 is the goal. Coverage is an average-case proxy for it, not a
    count of stabilized plants (see "Coverage and stability").
  - "A statistical advantage" on frame 4 is a count over simulated families, not a theorem.
    Uniform training gained more in 105 of them.
  - "Less forgetting" means less than uniform training, not none. The targeted CartPole runs keep
    24 to 27 of the 28 starting cells. In the model's example the targeted step itself costs
    plant B five points.
  - CartPole used the same budget for both sampling laws, so do not claim "less data". Do not say
    that targeting reached higher coverage than uniform sampling, and do not call the PPO runs
    stable: the longer runs drift (see "What happens later").
- **Where the certificates are.** In the small "safe step" label on frame 1, in the "Stability"
  next step on frame 5 (one sentence of narration), in the line search of the frame 4 simulation,
  and in the first backup frame. If asked: earlier stages of the project learn a Lyapunov function
  from data, after Boffi et al., which keeps every update provably stable. A stable update can
  still shrink coverage, which is why the choice of training conditions matters.
- **AI assistance.** The numbered slides do not mention it; the references slide discloses it.
- **The general problem.** The drafts are the theorem chain in
  `discussions/2026-11-19-coverage-chain-theorems.md`, the explicit-radius note of 20 November and
  the Stage 3 walkthrough in `atlas-overlay/`. Parts are proved and parts are sketches; none of it
  is claimed in this talk.

### Frame 1, the problem

- **What "accepted" means in each setting.** The slide gives the general form: the loop brings the
  state near the origin in a few steps, $J\le h$. The narration says the same thing as "back near
  its equilibrium within a finite horizon, so its cost ends below a threshold". In the one-step
  model of frame 2 the horizon is one step and the cost is $\lVert x^+\rVert^2$. In CartPole an
  episode recovers when the pole survives 500 steps with a final RMS angle of at most $5^\circ$,
  and a cell is accepted when its recovery rate over 64 episodes is at least 0.9.
- **Coverage and stability.** Frame 1 calls coverage "a soft, average-case proxy for stabilizing
  the family", and frame 3 says a ray's acceptance rate "measures how strongly the loop contracts
  in that direction". Both rest on the stability proposition of the one-step report. The rate
  $p_z=1-e^{-h/\bar J_z}$ is a strictly decreasing function of the one-step gain
  $g_z=\lVert(A_\theta-K)\hat x\rVert$. A plant is a contraction with rate $\gamma$, that is
  $\lVert A_\theta-K\rVert_2\le\gamma$ with the Lyapunov function $\lVert x\rVert^2$, exactly when
  every one of its rays has $p_z\ge1-e^{-h/(2\sigma^2\gamma^2)}$. In the example the threshold for
  $\gamma=1$ is 16%, and every ray is above 25%, so both plants contract. What coverage is not: it
  is not the number of stabilized plants, and it is not the worst case that robust control asks
  for. It averages, so high coverage does not make any single plant stable. In the example the
  targeted step raises coverage from 52% to 57% while the largest one-step gain grows from 0.80
  to 0.92, and the uniform step lowers coverage while every plant stays a contraction. So say "the
  closed loops contract more, on average over plants and directions", not "more plants are
  stabilized". With a multi-step cost, acceptance is an energy budget over the horizon, not
  one-step contraction.
- **"Robust" in the title.** It is the domain-randomization sense: the controller is accepted on
  a large share of a family of plants and starts. It is not worst-case robust control, where every
  plant of an uncertainty set must be stabilized. On frame 4, "improved robustness" means that
  coverage grew from the 28 starting cells.
- **The CartPole card.** 273 cells, each a pole half-length and a start angle. The policy at the
  start accepts 28 of them (magenta). The dots are the 143 training cells, which uniform sampling
  visits equally often. The orange squares are the frontier, the cells at the acceptance boundary:
  15 cells at the start.

### Frame 2, the main result

- **How to read the figure.** One panel per plant of the example: plant A, 69% accepted, and
  plant B, 36%. Each dot is a Gaussian start, coloured by its own cost: green is low, yellow is at
  the threshold, red is high. The pink region is the set of accepted starts, an ellipse. Each line
  is one start direction, so one ray. Its black part has the length of the ray's weight
  $\omega(p_z)$; the grey part runs out to a common radius and only shows that the starts are
  split into directions. The dashed outline joins the ends of the black parts. The panels draw 36
  lines per plant; the model has a continuum of directions. Three rays of plant A carry markers,
  in the panel and on the curve below: the square is its easiest ray (99% accepted), the triangle
  is the ray with the largest weight (86%), and the circle is its hardest ray (45%). The curve
  below is the weight $\omega(p)=(1-p)\ln^2(1-p)$ against the acceptance rate of the ray.
- **What an acceptance rate is.** One condition, a plant and a start $x_0$, has cost
  $J=\lVert(A_\theta-K)x_0\rVert^2$ and is accepted when $J\le h$: one step lands in a ball of
  radius $\rho=\sqrt h$. That is a yes or a no. A rate belongs to a ray $z$, a plant and a start
  direction $\hat x$, along which only the start radius $r$ varies. With
  $g_z=\lVert(A_\theta-K)\hat x\rVert$, the condition is accepted when $r\le\rho/g_z$. For a start
  $N(0,\sigma^2I)$ in the plane, $r$ is Rayleigh and independent of the direction, so
  $p_z=1-e^{-\rho^2/(2\sigma^2g_z^2)}=1-e^{-h/\bar J_z}$, where $\bar J_z=2\sigma^2g_z^2$ is the
  ray's mean cost (the footnote of frame 2). A plant's acceptance rate is the average of $p_z$
  over directions, and coverage is the average over plants. The report writes the same thing with
  $g_z^2$ and $c=\rho^2/(2\sigma^2)$; then $h/\bar J_z=c/g_z^2$.
- **Why rays, and why the radius needs no weight.** This is the sentence marked "(may be
  trimmed)" on frame 2; if it is cut, this is the answer. The cost of the start $r\hat x$ is
  $r^2g_z^2$ for every gain, so all starts on one ray have parallel cost gradients. Reweighting
  radii along a ray could only change that ray's total weight. This needs linear dynamics, a
  linear feedback and a quadratic cost; it fails for CartPole with PPO.
- **"Exact" and "steepest ascent".** The formula is an identity, not an approximation: the mean
  cost gradient with ray weights $\omega(p_z)$ is $-h$ times the coverage gradient. So a plain
  cost-gradient step under targeted sampling points along the coverage gradient, which is the
  direction of steepest ascent of coverage among steps of equal Frobenius length.
- **Why 86% and not the rays with the most boundary.** With $u=h/\bar J_z$ the weight is
  $u\,e^{-u}\times u$. The first factor is the share of the ray's conditions in a thin band at the
  threshold, and it alone peaks at 63% acceptance. The second factor says how far a boundary
  condition's cost moves when the ray's mean cost drops by one unit; it shifts the peak to 86%.
  So "favours the rays with more conditions near the acceptance boundary" on the slide is the
  first factor; the second factor is why the peak is not at 63%.
- **The example.** Two plants with equal weight, current gain zero, target ball of radius
  $0.6\sigma$. One step scales a start by 0.2 to 0.55 for plant A and by 0.5 to 0.8 for plant B,
  depending on the direction, and plant B also flips the sign. Both closed loops contract in every
  direction: the largest one-step gain is 0.80 now and at most 0.92 after either step. Plant A's
  rays have acceptance rates from 45% to 99% and plant B's from 25% to 51%; targeted sampling
  draws 72% of its rays from plant A.
- **If asked how this relates to RL curricula.** The talk no longer mentions them: the footnote
  on frame 2 and the spoken sentence are gone, and only the references slide lists the two
  papers. Florensa et al. (2017) train from start states the agent solves "sometimes, but not
  always", with a flat band of success between 0.1 and 0.9. Rutherford et al. (2024) sample levels
  the agent "can solve sometimes but [has] not yet mastered". Both are empirical and neither uses
  our curve or a peak at 86%. What we add is a derivation of a weight, in the linear model only;
  it does not prove why those methods work.
- **What the hump needs.** A Gaussian start in the plane, more exactly a start radius with a
  Rayleigh law. Frame 2 states the dimension, $x\in\mathbb R^2$. The formula and the hump hold for
  any horizon and any $Q$, $R$, because the cost is quadratic in the start. A finite plant family
  only keeps the averages finite sums. Other start laws are the next two answers; the backup frame
  "other start distributions" shows the curves.
- **If asked: what if the state is not two-dimensional?** The gradient argument does not use the
  dimension. A Gaussian start in $n$ dimensions has a chi-distributed radius, which is Rayleigh
  only for $n=2$. Reweighting rays is still exact and the weight is still a hump, but its peak
  moves: 86% for $n=2$, 80% for $n=4$, 76% for $n=6$ (it sits where the squared threshold radius is
  $(n+2)\sigma^2$). The report avoids the question by assuming a Rayleigh radius in any dimension.
  A draft answer, to rephrase: "The argument does not use the dimension. In more dimensions a
  Gaussian start has a different radius law, and the same chain rule gives an exact weight for
  each ray. It is still a hump, and its peak moves down from 86 percent, to about 80 percent in
  four dimensions."
- **If asked: what if the starts are not Gaussian?** What the argument needs is a density of the
  start radius along each ray. Then the weight of a ray is the share of its starts at the
  acceptance boundary times the response of the boundary start, and reweighting by it is exact. It
  is a function of the acceptance rate alone when the rays share one radius law up to scale. The
  hump is not guaranteed. For a uniform start in a box the weight is proportional to $p^2$ until
  the ray is fully accepted and zero afterwards, so coverage has a kink there. On a finite grid
  of starts, or with a fixed radius, coverage has no gradient; in the general chain a cost band
  around the threshold ascends a ramp-smoothed coverage exactly, and the gap to true coverage is
  the band error. That chain is drafted, not claimed. A draft answer, to rephrase: "We need a
  density along each ray. Then reweighting rays is still exact, with a different curve. The hump
  is not guaranteed: for uniform starts in a box the weight rises until a ray is fully accepted
  and then drops to zero. On a finite grid coverage has no gradient, and there a band of costs
  around the threshold climbs a smoothed coverage. That part is drafted."
- **What is checked for other start laws.** `make_figures.py` compares the general formula with
  finite differences on 50 random families for each of five laws (Gaussian in 2, 4 and 6
  dimensions, uniform on a disk, uniform in a box, seed 0); the largest relative error is
  $2\times10^{-9}$. Do not extend the step-size guarantee to these laws: it is proved only for
  the Rayleigh radius, and its constants use that law.

### Frame 3, the key steps

- **The pictures.** Columns 1 and 2 show one ray, the one with the largest weight on plant A (the
  triangle on frame 2), whose boundary sits at $2\sigma$. In column 1 the shaded area is its
  acceptance rate, 86%; a smaller one-step gain moves the boundary out, since the boundary radius
  is $\rho/g_z$, which is the "stronger contraction" arrow. In column 2 the strip is what the rate
  gains when the boundary moves: the derivative of the rate in the boundary radius is the density
  there. The weight is that density times how far the boundary moves when the ray's cost drops
  (the "leverage" of the ray-reweighting note). Column 3 is the example's lead of the targeted
  step over the uniform step, on a linear axis that runs to 1.6 times the guaranteed step size of
  0.0014. The axes carry no numbers on purpose; the backup frame "the guaranteed step size" has
  them, on log axes. The actual lead looks straight because the step is so small.
- **The dashed line in column 3.** It is a lower bound on the lead, $s\Delta-s^2L(s)$, not an
  approximation of it: the actual lead lies above it at every step length. It is positive up to
  $s_\star$, which is where the shading ends. It is a polynomial of degree four in $s$, because
  $L(s)$ is itself quadratic in $s$; do not call it "the second-order Taylor polynomial".
- **"A CDF".** The slide says "a Rayleigh CDF": $p_z$ is the Rayleigh distribution function of
  the start radius, evaluated at the boundary radius $\rho/g_z$.
- **Why "quadratic in the step" matters.** Along a step $K+sV$ the squared one-step gain of a ray
  is $\lVert(A_\theta-K-sV)\hat x\rVert^2$, an exact quadratic in $s$. So its slope is at most
  $2(g_{\max}+s)$ and its curvature at most 2, for every ray and every unit direction $V$. The
  acceptance rate is a fixed smooth function of that quantity, whose first two derivatives are
  bounded by universal constants ($4e^{-2}/c$ and $\kappa/c^2$). The chain rule combines the two
  into $\lvert p_z''\rvert\le L(s)$. Taylor's theorem then says that coverage differs from its
  first-order prediction by at most $\tfrac12s^2L(s)$, for each of the two steps, which gives the
  lead of at least $s\Delta-s^2L(s)$. Without a quadratic cost there would be no explicit bound on
  the inner slope and curvature.
- **What the guaranteed step size is (backup frame of that name).** Two steps of the same length
  $s$ from the same gain, along the unit targeted and uniform directions. The lead of the targeted
  step is at least $s\Delta-s^2L(s)$, where $\Delta=\langle\nabla C,V_{\mathrm t}-V_{\mathrm
  u}\rangle$ is the first-order lead and $L(s)=\frac{4\kappa}{c^2}(g_{\max}+s)^2+\frac{8e^{-2}}{c}$
  bounds the curvature. The guaranteed step size $s_\star$ solves $s_\star L(s_\star)=\Delta$, and
  $s_\star\ge\min\{g_{\max},\Delta/L(g_{\max})\}$ in closed form. In the example $\Delta=0.31$,
  $g_{\max}=0.80$, $c=0.18$ and $\kappa\approx2.55$, so $s_\star=0.0014$ (rounded down); the
  closed form gives 0.0003.
- **"Guaranteed to improve coverage", not only "to beat uniform".** The report's corollary states
  the comparison. Improvement follows from the same Taylor bound: the targeted step gains at least
  $s\lVert\nabla C\rVert-\tfrac12s^2L(s)$; below $s_\star$ we have $sL(s)<\Delta$, and
  $\Delta\le2\lVert\nabla C\rVert$, so the gain is positive.
- **How conservative the guaranteed step size is.** Frame 4 calls the bound "rather conservative".
  In the example it is 0.0014, and the targeted lead actually lasts to step 0.93. Over 300 random
  families the median guaranteed step size is $1.5\times10^{-4}$ of the step at which the targeted
  lead ends (264 of 300 families; in the other 36 the lead lasts past step 5). The reason: $L$
  bounds every ray by the worst one. The research note reports about 3% with sharper
  per-direction constants; that figure is from a scratch check and is not reproduced here.

### Frame 4, beyond the model

- **Rung 1 and the narration.** The slide says "we prove that targeted beats uniform sampling
  (higher net coverage gain) under a guaranteed step bound"; the narration shortens this to "we
  obtain a guaranteed step size". If asked what is proved, give the slide's sentence.
- **The simulation on rung 2.** "A line-search step size" is Armijo backtracking, limited by our
  Lyapunov certificate. The 667 two-plant families differ from the theorem's setting in more than
  the horizon: the training law is a hard cost band, not the weight, and the starts lie on a
  fixed-radius grid, not a Gaussian. The bar counts which training gained more coverage in the
  first round: targeted in 303 families, a tie in 259, uniform in 105. "Statistical advantage"
  means this count, and a mean advantage of about 1.3 percentage points of coverage; the source
  note reports no significance test, so if pressed say "in more families, and on average". The
  two arms may take steps of different length. At equal length the count is 312, 259 and 86 of
  the 657 families where both arms move. Source: `discussions/2026-11-18-t3-certificate-strength.md`.
  "We believe a guaranteed step can be derived" rests on the longer-horizon note of 27 November,
  where the comparison carries over with new constants for the cost $\sum_t\lVert x_t\rVert^2$;
  it is not in the report.
- **The three maps on rung 3.** Each small square is a cell; its shade says in how many of the 3
  seeds it is accepted, and the black outline is the start region. At the start 28 of 273 cells
  are accepted. After 102,400 more training transitions the targeted runs accept 45 to 54 cells
  and keep 24 to 27 of the 28; the uniform runs accept 40 to 50 and keep 13 to 19.
- **What "targeted" means in CartPole.** Half of the training goes uniformly to the 143 training
  cells and half to the frontier cells, which are refreshed after every 25,600 transitions. The
  narration calls this "a boundary targeting curriculum".
- **What "improved robustness with less forgetting" means.** Coverage grew from the start under
  both sampling laws, by a similar amount. The difference at the matched budget is forgetting: the
  targeted runs keep 24 to 27 of the 28 starting cells and the uniform runs keep 13 to 19. Do not
  say that targeting reached higher coverage than uniform sampling. The slide's legend shows that
  there are 3 seeds, but not that they are development seeds; say it aloud if asked.
- **The CartPole numbers.** At 102,400 transitions the targeted runs accept 51/54/45 cells and keep
  27/24/27 of the 28 starting cells; the uniform runs accept 43/40/50 and keep 14/13/19. These are
  three development seeds. The uniform arm comes from the earlier fixed-frontier study, with the
  same parent, seeds, settings and budget; it was not declared in advance as a control for the
  refreshed-frontier runs. A fixed frontier gave 43/44/35.
- **What happens later.** The uniform arm stops at 102,400. The targeted runs continue to 256,000,
  where they accept 61/68/58 cells but have left the starting region (0/0/0 kept). Whether uniform
  sampling drifts the same way is not known. The backup frame shows the whole record.

### Frame 5, takeaways and next steps

- **Takeaway 1, "coverage only moves at the acceptance boundary".** A condition counts as
  accepted or not. A small change of the controller changes coverage only through the conditions
  whose cost crosses the threshold, so the coverage gradient is a sum over boundary conditions of
  how fast each cost moves. In the model this is the weight: the density of a ray's starts at the
  boundary times how far the boundary moves. "Aligns the cost gradient with the coverage
  gradient" is exact in the model: under targeted sampling the mean cost gradient is a negative
  multiple of the coverage gradient, so a descent step on the cost is an ascent step on coverage.
  Outside the model we expect alignment, not equality.
- **Takeaway 2, "uniform sampling is not neutral".** The uniform step is the plain mean of the
  rays' cost gradients, and $\lVert\nabla_K\bar J_z\rVert_F=4\sigma^2g_z$, which grows with the
  ray's cost (it is $2\sqrt2\,\sigma\sqrt{\bar J_z}$). So the rays with the highest cost pull the
  hardest, and those are mostly rejected rays, far from the boundary, where the weight is small.
  In the example plant B, 36% accepted, gives 57% of the uniform pull, and the uniform step lowers
  coverage from 52% to 51%. "Not neutral" does not mean "harmful": see the next two entries.
- **The example step (backup frame of that name).** Both steps have Frobenius length 0.15. Coverage
  goes from 52% to 51% with the uniform step and to 57% with the targeted step. Plant A goes from
  69% to 57% or 83%; plant B goes from 36% to 44% or 31%. So the targeted step gives up five points
  on plant B: the coverage gradient trades them for fourteen on plant A. The bars show each plant's
  share of the pull along the coverage gradient, not the whole pull, because the gain is a matrix.
  The dashed lines are the first-order predictions: coverage changes at a rate of $+0.23$ per unit
  step along the targeted direction and $-0.08$ along the uniform one. This frame is the only
  place that shows takeaway 2 in numbers.
- **The example is not typical.** Its uniform step points 111° away from the coverage gradient,
  so it lowers coverage. In the 300 random families the angle has quartiles 22°, 38° and 55°, and
  in 16 of them the uniform step lowers coverage at first order. In most families the uniform
  step still raises coverage, only less per unit step than the targeted one.
- **Where the next steps come from.** General LQ: the 27 November note checks that the gradient
  theorem holds unchanged for any horizon, and Theorem P of the 20 November note covers a
  continuous plant family; neither is in the report yet, and the step-size guarantee for the
  multi-step cost is the part in progress. Stability: for longer horizons the step guarantee
  degrades with the horizon unless the closed loops contract in some norm; the Stage 1 certificate
  supplies that norm and the Stage 2 safe step keeps its margin (same note, section on the
  certificate norm). That is the "connecting" of the slide, and it is not done. Deep RL: the dense
  replay found the PPO collapses to be short bursts of large updates, which points at the learner,
  and no uniform run goes past 102,400 transitions, so the CartPole comparison is not yet
  controlled. "Different RL problems" has no chosen list yet.
- **Deep RL, "coverage should still move only at the acceptance boundary".** This holds when the
  conditions have a density and the cost is smooth in the policy; our notes prove the linear case
  and only sketch the general one. That is why the slide says "should".
