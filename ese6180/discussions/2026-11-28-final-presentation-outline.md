# Final presentation outline: five slides around the one-step model

**28 November 2026.** Status: a planning note. It proposes the content, pictures and spoken notes for
the five-minute final presentation (1 or 3 December), and answers whether to mention the certificate
part. No slide or figure exists yet. Every number is listed with its source and status in §7. The
two-plant example of §2 was computed for this note from the model's closed form; the snippet is at the
end.

**Update, 29 November: the slides were revised after feedback.** The folder below is current; the
plan in §3 to §7 is kept as the record of the first draft. The main changes:

- **Slide 1** states the intuition (practice what you can almost do) and asks whether it is true. It
  defines uniform sampling, shows many plants and random starts, and names Boffi et al. for the
  certificate.
- **Slide 2** states the setting as a special case of the general LQ problem ($H=1$, $Q=R=0$,
  $Q_f=I$), and shows the two-plant example as a coverage curve with both steps on it.
- **Slide 4** drops the finite-difference sentence, says that the multi-step advantage is
  statistical and not guaranteed, and shows CartPole as maps: the targeted and the uniform runs at
  the one budget where both exist. The uniform counts now come from a kept record
  (`final_presentation/data/ppo_v4_pilot.json`), not from a quoted table.
- **Slide 5** leads with the frontier takeaway, drops "evaluation closes the loop", and names the
  general problem (multi-step cost, continuous plants and starts) as the next step.
- **Colours.** Coverage, cost and the frontier weight each keep one colour in words, formulas and
  figures; the arm colours of §1 are unchanged, and success rate is no longer green.
- **Narration.** 625 words, in full spoken sentences.

**Update, 28 November: the slides are drafted.** They are in
[`final_presentation/`](../Evaluation_Guided_Domain_Randomization/final_presentation/README.md), in the
beamer style of the ESE3990 deck. Where that folder and this note differ, the folder is current:

- **Narration.** Its `script.md` replaces the spoken notes of §3. Only the slide 4 wording changed.
- **The one-step check now has a kept script.** `make_figures.py` reruns it on 300 random families
  with seed 0: the gradient formula is within $2\times10^{-9}$ of finite differences, no bound is
  violated, and the median guaranteed radius is $1.5\times10^{-4}$ of the true win range with the
  theorem's constant. These replace the scratch figures quoted in §3 and §7. The "about 3%" figure
  for per-direction constants is still scratch work and is not on the slides.
- **A new number for slide 3.** In those families the uniform step is a median 38° away from the
  coverage gradient (quartiles 22° and 55°), and in 16 of 300 it lowers coverage at first order.
- **Figures.** F2 to F5 of §7 exist. F2 is redrawn from `ppo_loop_data.json`, coloured by recovery
  rate, and is no longer a crop of the midterm figure.

Sources:

- [Course presentation format](../resources/ESE6180-26Fall-Final-Project-Description.txt), from line 95:
  five slides, about one minute each, a strict five-minute limit, and at least one technical question.
- [David's slide suggestions](2026-11-27-david-slides-suggestions.md).
- [One-step contraction model](../Evaluation_Guided_Domain_Randomization/Report_Sections/08_one_step_contraction.tex),
  its [longer-horizon check](2026-11-27-one-step-model-longer-horizon.md), and the
  [intuition for $\pi$ and $\omega$](q_and_a_3.md).
- [Midterm report](../Evaluation_Guided_Domain_Randomization/midterm_report.tex) for Stages 1–2 and the
  loop, and the [Stage 3 draft](../Evaluation_Guided_Domain_Randomization/Report_Sections/05b_stage3_boundary_targeting.tex).
- [Certificate-strength audit](2026-11-18-t3-certificate-strength.md) for the linear archive counts, and
  the [todo list, §3.2](2026-11-11-post-midterm-todo.md) for the PPO numbers.
- [Narrative regression checking](narrative-regression-checking.md) and the professor's midterm
  feedback quoted in the todo list.

## Short answers

- **One idea.** Where the training data come from decides whether an update grows robustness.
  Sampling at the frontier, where the controller succeeds sometimes but not always, makes the training
  gradient point along the coverage gradient. Each slide serves this sentence.
- **The one-step model carries slides 2 and 3.** It is the only setting in the project where each
  claim has a formula, a plain sentence and a picture that all say the same thing.
- **The two juxtapositions become layout, not extra content.** Every slide has the same three lanes
  (picture, sentence, formula) and the same bottom strip (in the model / in practice). §1.
- **Certificates: mention them, in about 15 seconds, and give them no slide.** They enter as the
  motivation on slide 1 and as a next step on slide 5, with one backup slide for questions. §4.
- **PPO gets one row on slide 4, stated as it is.** The mechanism is proved in the model. It is not
  confirmed on CartPole: with three development seeds, uniform sampling grew the accepted set about
  as much.

## 1. The spine

### 1.1 The one sentence, at three lengths

| Length | Wording |
|---|---|
| Title | Where should a robust controller practice? |
| One breath | Training at the frontier of success aligns the training gradient with the coverage gradient, so each update gains more coverage. |
| With its limits | In a linear one-step model, sampling each condition with weight $\omega(p)=(1-p)\ln^2(1-p)$ of its success rate $p$ makes the training step the steepest-ascent step for coverage. For every step length below an explicit radius it gains more coverage than uniform sampling. This is one update, compared at equal step length. |

This is David's sample idea ("Targeted data collection can provably accelerate policy robustness
(technical reason: by aligning coverage gradient)") with one change. Say "more coverage per update",
not "faster convergence": the result covers one update, and nothing is proved about repeated rounds.

David's three technical needs map onto the slides as follows.

| Need | Answer in one line | Slide |
|---|---|---|
| What does coverage mean? | The probability that a random condition (plant and start state) is handled successfully | 1 |
| What is gradient alignment? | The angle $\phi$ between the training step and the coverage gradient. Coverage gained per unit step is $\lVert\nabla C\rVert\cos\phi$ | 3 |
| Better gradients mean… | More coverage from a step of the same size, guaranteed for every step length below $s_\star$ | 2, 4 |

### 1.2 Three realms as a fixed slide grammar

Use the same positions on every slide, so the audience learns where to look.

| Lane | Position | Budget | Job |
|---|---|---|---|
| **Picture** (expository, visual) | Left, about 55% of the slide | One figure | Carries the idea for someone who reads nothing |
| **Sentence** (expository, textual) | Top right, large type | At most 25 words | Says what the picture means |
| **Formula** (technical) | Bottom right, boxed, smaller | One display, plus one line of assumptions | Shows that the sentence is exact |
| **Strip** (theoretic / pragmatic) | Bottom edge, two cells | One line each | "In the model" on the left, "In practice" on the right |

Colours stay fixed across slides:

- **Conditions:** green for mastered ($p\approx1$), amber for the frontier, red for out of reach
  ($p\approx0$).
- **Arms:** blue for uniform sampling, orange for boundary-targeted sampling. The midterm figure already
  uses blue and red, so recolour its crop or state the mapping.

### 1.3 Theory and practice: one dictionary

Each strip takes one row of this table. The table itself can be backup slide B4.

| | One-step linear model (what we prove) | CartPole with PPO (what we observe) |
|---|---|---|
| Policy | One shared gain $K$, $u=-Kx$ | One neural policy, Stable-Baselines3 PPO |
| Condition | Plant $A_\theta$ and start direction $\hat x$ | Pole half-length and initial angle |
| Randomness inside a condition | Start radius (Rayleigh) | Small random cart position and velocities |
| Success | One closed-loop step lands in a ball of radius $\rho$ | Recovery: survive 500 steps with final RMS angle at most $5^\circ$ |
| Success rate $p$ | Closed form, $1-e^{-c/g^2}$ | Estimated from 64 episodes per grid cell |
| Coverage | Mean success rate $C(K)$, exact | Reported as the number of 273 cells with rate at least 0.9 |
| Training signal | The squared distance after one step, which also defines success | $+1$ per surviving step, which is not the success metric |
| Targeting | Sample with weight $\omega(p)$ | Sample cells in a band on the acceptance frontier |
| One update | One gradient step of length $s$ | 25,600 PPO transitions |
| Status | Theorem | Three development seeds, no theorem |

Two rows deserve care if asked. The model's coverage is a mean success rate, while the PPO count
thresholds each cell at 0.9. And the model trains on the same quantity that defines success, which PPO
does not (§3, slide 3).

## 2. A running example that can be checked by hand

One small example can carry the pictures on slides 2, 3 and 4. It is optional, but it gives the
audience numbers to hold and gives the presenter something that can be recomputed on a whiteboard.

**Setting.** Two-dimensional state, Gaussian starts $N(0,\sigma^2I)$, target radius $\rho=\sigma$, so
$c=\rho^2/(2\sigma^2)=1/2$. Two equally likely plants $A_\theta=a_\theta I$ with $a=0.5$ and $a=-3$, and
the gain $K=kI$ starts at $k=0$. Every direction then has one-step gain $|a_\theta-k|$, the success rate
is $p_\theta=1-e^{-c/(a_\theta-k)^2}$, and both training steps move the single number $k$.

| At $k=0$ | Frontier plant, $a=0.5$ | Far plant, $a=-3$ |
|---|---:|---:|
| Success rate $p$ | 0.865 | 0.054 |
| Coverage weight $\omega(p)$ | 0.541 (the peak) | 0.0029 |
| Pull on $k$ under uniform sampling, $a-k$ | $+0.5$ | $-3$ |
| Pull under the coverage weights, $\omega(p)(a-k)$ | $+0.271$ | $-0.0088$ |

- **Uniform sampling listens to the wrong plant.** The far plant pulls six times harder, so $k$ moves
  down, away from the frontier plant.
- **The coverage weights reverse it.** The frontier plant now pulls 31 times harder, so $k$ moves up.
- **One step of size 0.2.** Coverage starts at 0.459. The uniform step gives 0.351 (down 10.9 points).
  The targeted step gives 0.522 (up 6.2 points).
- **The landscape.** $C(k)$ has two peaks of about 0.523, near $k=0.24$ and $k=-2.74$; each serves one
  plant. The minimizer of the uniform training cost, $k=-1.25$, lies in the valley between them, with
  coverage 0.151.
- **Guarantee against truth.** Theorem `onestep_radius` guarantees the targeted win for $|\Delta k|<0.0014$.
  The win actually lasts until $|\Delta k|\approx1.64$, where the uniform move has crossed the valley.

Two cautions:

- **It is the extreme case.** The uniform step points exactly against the coverage gradient
  ($\cos\phi=-1$). Say so. In random families the angle lies in between.
- **It is new.** These numbers are not in the report. Add the example to `08` or keep the snippet with
  the slide sources before presenting it.

## 3. Slide by slide

Spoken notes are written to be read aloud. They total 613 words: 4:43 at 130 words per minute, and
5:06 at 120. §5 gives the time budget and the cut order.

### Slide 1 · Problem: where should a robust controller practice? (55 s)

**The audience should leave with:** coverage is what we want, average cost is what we train, and the
outer loop chooses the training conditions.

| Lane | Content |
|---|---|
| Picture | Left: two nested loops. Inner: plant and controller $K$. Outer: evaluate $K$ → success rates → choose training conditions → update $K$. Right: a *condition map*, one cell per condition, coloured by success rate, with the frontier outlined |
| Sentence | One controller, many conditions. We want **coverage**, the fraction of conditions it handles. Training lowers **average cost**. Which training conditions make an update grow coverage? |
| Formula | $C(K)=\Pr_{(\theta,x_0)\sim\mu}[\text{success under }K]$ against $F_q(K)=\mathbb E_{(\theta,x_0)\sim q}[\text{cost}]$, with "we choose $q$" marked on $q$ |
| Strip | Model: linear plants $x^+=A_\theta x+u$, random start. Practice: CartPole, pole length × initial angle, with the parent panel of the midterm PPO figure (the accepted set and its frontier ring) |

**Notes.**

> We train one controller to work across many conditions: different plants, different starting states.
> That is domain randomization. There are two feedback loops. Inside, the controller acts on the state.
> Outside, we evaluate the controller, choose which conditions to train on next, and update it. This
> talk is about that outer choice. The usual choice is uniform sampling. But training lowers the
> average cost, while what we care about is coverage: the fraction of conditions the controller
> handles. Earlier in the project we made each update provably safe with a Lyapunov certificate, and
> found that a safe, cost-lowering update can still shrink coverage. So the question is: which
> training conditions make an update grow coverage? I will answer it in a linear model where
> everything is exact.

**Cautions.**

- **Define the boundary with the picture.** The professor's midterm feedback was "I have no idea …
  what an acceptance boundary is". The frontier is the edge of the green region on the condition
  map. Point at it once.
- **Use only the parent panel of the PPO figure.** It shows a real accepted set and its frontier
  without implying a result. The later panels are the favourable stretch of a run that afterwards
  lost the parent region.
- **Both loops must be named**, because the course asks where the feedback is. The outer loop is
  feedback and not a fixed curriculum because the frontier moves after every update.

### Slide 2 · Main result: train at the frontier, with an explicit weight (65 s)

**The audience should leave with:** the hump. Only conditions passed sometimes count, and the weight
is a formula.

| Lane | Content |
|---|---|
| Picture | The curve $\omega(p)$ over $p\in[0,1]$, with the three colour zones under it: out of reach, frontier, mastered. The two plants of §2 sit on it as dots, at $p=0.05$ and $p=0.86$. Below the axis, two rows of sampling dots: uniform (evenly spread) and targeted (crowded under the hump) |
| Sentence | Sample each condition by the hump weight of its success rate. The ordinary training step then becomes the steepest-ascent step for coverage, and below an explicit step size it beats uniform sampling. |
| Formula | $\nabla_KC(K)=\tfrac1c\,\mathbb E_{z\sim\mu}\big[\omega(p_z)\,(-\nabla_KJ_z)\big]$ with $\omega(p)=(1-p)\ln^2(1-p)$, and $C(K+s\hat D_{\rm tar})>C(K+s\hat D_{\rm unif})$ for $0<s<s_\star$. Fine print: linear, fully actuated plants; one-step cost; random start radius (Rayleigh, which is a Gaussian start in two dimensions); one update at equal step length |
| Strip | Model: the weight is derived. Practice: curricula assume it, by training where success is "sometimes, but not always" achieved (Florensa et al. 2017, as cited in `08`) |

Here $z$ is a condition (a plant and a start direction), $J_z$ its one-step cost at unit radius and
$p_z$ its success rate.

**Notes.**

> The model: linear plants, one shared gain, a Gaussian start, and success means one closed-loop step
> lands in a target ball. The result: the gradient of coverage is a training gradient with a specific
> weight on each condition. The weight depends only on that condition's current success rate, and it
> is this hump. It is zero for conditions we always pass: nothing to gain. It is zero for conditions
> we never pass: a small update cannot rescue them. It peaks near 86 percent success. So if we sample
> conditions with this weight, the ordinary training step is the steepest-ascent step for coverage.
> And below an explicit step size, it gains more coverage than the uniform step. In this two-plant
> example, one uniform step loses eleven points of coverage; the targeted step gains six.

**Cautions.**

- **Say the assumptions aloud once**, in the first sentence. The fine print on the slide covers the rest.
- **"Strictly more" has a condition.** The win is strict unless uniform sampling already points along
  the coverage gradient. Corollary `onestep_targeting` gives the first-order advantage as
  $\lVert\nabla C\rVert(1-\cos\phi_0)$, where $\phi_0$ is the uniform step's angle.
- **The peak at 0.86 belongs to this model.** Other start laws give other weights. What carries over is
  that the weight vanishes at both ends.

### Slide 3 · Key idea: the same gradients, different weights (65 s)

**The audience should leave with:** alignment is an angle, and uniform sampling gets it wrong because
large costs pull hardest.

| Lane | Content |
|---|---|
| Picture | A tug-of-war on the gain axis for the §2 example, in three rows. Row 1, uniform weights: the far plant's arrow is six times longer, and the net arrow points left. Row 2, hump weights: the frontier plant's arrow dominates, and the net arrow points right. Row 3: the coverage gradient, equal to row 2. Inset: two arrows in a plane with the angle $\phi$ and the label "coverage per unit step $=\lVert\nabla C\rVert\cos\phi$" |
| Sentence | Uniform sampling lets the largest costs pull hardest, even from conditions a small step cannot rescue. Coverage listens to the conditions closest to tipping. |
| Formula | Training step $D_q=\mathbb E_{z\sim q}[-\nabla_KJ_z]$ beside $\nabla_KC=\tfrac1c\mathbb E_{z\sim\mu}[\omega(p_z)(-\nabla_KJ_z)]$. Choosing $q\propto\mu\,\omega(p)$ makes them parallel |
| Strip | Model: success is a threshold on the trained cost, so reweighting is enough. Practice: PPO trains on survival reward and is judged on recovery |

The three steps, as small numbered text under the formula:

1. **Closed form.** A random start radius makes each success rate smooth: $p_z=1-e^{-c/J_z}$.
2. **Chain rule.** $\nabla_Kp_z=\tfrac{\omega(p_z)}{c}\,(-\nabla_KJ_z)$, so coverage and training sum the
   same vectors with different weights.
3. **From direction to step.** $J_z(K+sV)$ is an exact quadratic in $s$, so Taylor's theorem gives
   $C(K+sV_1)-C(K+sV_0)\ge s\Delta-s^2L(s)$, and the radius $s_\star$ solves $sL(s)=\Delta$.

**Notes.**

> Why does it work? Three steps. First, because the start radius is random, each condition's success
> rate is a smooth, closed-form function of its cost. Second, the chain rule: the gradient of a
> success rate is that condition's cost gradient times the hump weight. So the coverage gradient and
> the training step add up the same vectors with different weights. Under uniform sampling, the
> largest costs pull hardest. Here the plant we cannot save pulls six times harder than the one we
> almost have, so the step points the wrong way. With the hump weights the two are parallel: that is
> gradient alignment. Third, a step changes each cost by an exact quadratic, so a Taylor bound turns
> the better direction into a better finite step.

**Cautions.**

- **The strip is an interpretation.** That the reward and metric mismatch explains the PPO outcome is
  our reading. It has not been tested, so present it as a hypothesis.
- **Mixtures.** If asked about mixing uniform and targeted sampling: the coverage rate is nondecreasing
  in the mixing weight $\lambda$ (Corollary `onestep_targeting`(i)). In the §2 example the step only
  turns around once $\lambda>0.72$.

### Slide 4 · Does it hold up? A ladder from proof to practice (65 s)

**The audience should leave with:** proved in the model, visible in linear simulation, open in deep RL.

| Lane | Content |
|---|---|
| Picture | Left: coverage change against step size for the §2 example, one curve per arm, with $s_\star$ and the true crossover marked. Right: a three-rung ladder, realism increasing upward and rigour decreasing |
| Sentence | The mechanism is proved in the one-step model, visible in multi-step linear simulations when plants disagree, and not yet confirmed in deep RL. |
| Formula | None. The ladder table below replaces it |
| Strip | The ladder is the strip on this slide |

| Rung | Setting | Evidence | Status |
|---|---|---|---|
| 1 | One-step linear model | Theorem. On 300 random families the gradient formula matches finite differences to $3\times10^{-8}$ and the comparison inequality is never violated. The guaranteed radius is below 0.1% of the true win range with the theorem's constant, and about 3% with per-direction constants | Proved; conservative |
| 2 | Multi-step LQ cost, hard boundary band, certificate-limited steps | First round on 667 two-plant families: targeted wins 303, ties 259, uniform wins 105. Almost no effect when the plants have the same shape | Simulated |
| 3 | CartPole with PPO | Three development seeds at 102,400 transitions, from a parent that accepts 28 of 273 cells. Accepted: 43/44/35 targeted, 43/40/50 uniform. Parent cells lost: 3/4/1 targeted, 14/15/9 uniform | Not confirmed |

**Notes.**

> Does it hold up? In the one-step model, yes: on random families the gradient formula matches finite
> differences and the inequality is never violated. But the guaranteed step size is conservative, at
> best a few percent of the range where targeting really wins. One rung up, multi-step costs with
> certificate-limited updates: in our earlier simulations targeting wins in 303 of 667 families, ties
> in 259, and loses in 105. It helps when the plants disagree. Top rung, CartPole with PPO: three
> development seeds, no theorem. At a matched budget, uniform sampling grew the accepted set about as
> much; targeting mainly kept more of what the policy could already do, and longer runs were unstable
> in every arm. So: proved in the model, visible in linear simulation, open in deep RL.

**Cautions.**

- **Rung 2 is a different setting from rung 1.** It uses a hard band, a multi-step cost, a fixed-radius
  reset grid and steps limited by the certificate. The one-step theorem does not cover those steps.
- **Rung 3 is not evidence for the claim.** Never call the PPO comparison confirmatory or the training
  stable. No uniform arm runs past 102,400 transitions, and every continued arm later collapses or
  loses the parent region.
- **The rung 1 check is scratch work.** Its script is not in the repository (Remark
  `onestep_numerics`). Rerun it from a kept script with recorded seeds before the numbers go on a
  slide.

### Slide 5 · Takeaways and next steps (40 s)

**The audience should leave with:** uniform sampling is a choice, and the frontier is where coverage
moves.

| Lane | Content |
|---|---|
| Picture | The hump again, small, beside the ladder with its open rungs marked "?" |
| Sentence | Three takeaways, numbered, each under ten words (below) |
| Formula | None |
| Strip | Model: longer horizons, repeated rounds. Practice: estimated success rates, PPO |

1. **Sampling has a direction.** Uniform is not neutral: it follows the largest costs.
2. **Coverage moves only at the frontier.** Weighting the frontier aligns training with coverage. In a
   one-step linear model this is a theorem.
3. **Evaluation closes the loop.** The weights need only measured success rates, so nothing
   differentiates a pass-or-fail metric.

Next steps, as one line each:

- **Longer horizons.** The gradient formula holds for any horizon. The guaranteed radius shrinks with
  the horizon unless the closed loops contract in a certified Lyapunov norm.
- **Repeated rounds.** Does iterating the targeted step converge, and to which peak?
- **Estimated success rates.** The weights come from finite rollouts, so they are noisy.
- **Deep RL.** Why PPO did not show the gain.

**Notes.**

> Three takeaways. One: where you sample is a design choice with a direction; uniform is not neutral.
> Two: coverage moves only at the frontier, and weighting the frontier aligns training with coverage.
> In a one-step linear model that is a theorem. Three: the weights come from measured success rates,
> so the outer loop never differentiates a pass-or-fail metric. Next: longer horizons, where the
> gradient formula still holds but the guarantee needs closed loops that contract in a certified
> Lyapunov norm, which is where our certificates return; repeated rounds; and understanding why PPO
> did not show the gain.

## 4. The certificate part: whether and how

**Recommendation: mention it, in about 15 seconds, as the brake and the motivation. Do not present it
as a result, and do not give it a slide.**

### Why mention it at all

- **It is where the question comes from.** Stage 2 shows that a safe update which lowers the training
  cost can still reduce coverage (the [two-plant example](2026-11-04-safe-descent-coverage-example.md):
  coverage falls from 1 to ½ while both stability margins stay positive). "Safe is not the same as
  useful" motivates the main result in one sentence.
- **The audience has seen the earlier framing.** The proposal and midterm titles name certificates,
  and the professor asked whether the goal was gradient descent "subject to explicit (learned)
  Lyapunov fcn bounds". A talk that never says "certificate" leaves that open, and it would probably
  become the technical question.
- **Technical depth is graded.** The generalization bound, the verification test and the safe update
  are part of the project's depth. One sentence and a backup slide let the questions draw them out.

### Why not more

- **One idea per talk.** Certificates are a second idea with their own vocabulary: margin, retention
  set, step capacity. That is the vocabulary the midterm reader found undefined.
- **The one-step model does not use a learned certificate.** Its Lyapunov function is fixed,
  $V(x)=\lVert x\rVert_2^2$. Showing the learning bound next to the theorem would suggest a dependence
  that the proof does not have.
- **Time.** A certificate slide costs a fifth of the talk.

### How: three touches

| Where | Form | Wording | Time |
|---|---|---|---|
| Slide 1 | Spoken, plus a small grey tag on the outer loop: "safety brake: verified Lyapunov certificate (Stages 1–2)" | "Earlier in the project we made each update provably safe with a Lyapunov certificate, and found that a safe, cost-lowering update can still shrink coverage." | 9 s |
| Slide 5 | One next-step line | "…the guarantee needs closed loops that contract in a certified Lyapunov norm, which is where our certificates return." | 6 s |
| Backup B1 | One slide, shown only if asked | §6 | — |

**The line to use if asked how the two parts fit:** the certificate is the brake and the sampling law
is the steering wheel.

- The certificate bounds how far a step may go while every plant provably stays stable. That is the
  step length $s$.
- The sampling law decides where the step points. That is the direction $V$.
- The theorem compares two directions at the same length, so it is a statement about steering. This
  matches the midterm's finding that when the safety test sets the step, a target acts only by
  turning the direction.

**The link inside the one-step model** (Proposition `onestep_stability`(iii)), for the question "is
one-step success meaningful for control?": a plant succeeds in every direction with probability at
least $\pi(\gamma^2)$ exactly when $\lVert G_\theta\rVert_2\le\gamma$, that is, when $\lVert x\rVert_2^2$
decreases by the factor $\gamma^2$ each step. With $\gamma<1$ that is a common Lyapunov function. So
coverage is a graded, probabilistic version of a Lyapunov certificate.

### Alternatives

- **Backup only.** Choose this if a timed rehearsal runs past 5:00. Then the deck title must not
  promise certificates.
- **A dedicated slide.** Not recommended, for the three reasons above.

### What to avoid

- Defining $\eta$, $\gamma$, the retention set or step capacity on a main slide.
- Showing the uniform bound. It answers a question this talk does not ask.
- Suggesting that the certificate raises coverage. In the midterm study, refitting it barely moved
  coverage.
- Calling the longer-horizon link a result. It is worked out in the
  [longer-horizon note](2026-11-27-one-step-model-longer-horizon.md) (§3.5), where the certificate norm
  makes the constants uniform in the horizon but still loose.

### Deck title

Use the question as the title and the project name as the subtitle: **"Where should a robust
controller practice?"** over "Evaluation-guided domain randomization". The report can keep its own
title.

## 5. Time budget and cut order

| Slide | Target | Words in the notes |
|---|---:|---:|
| 1. Problem | 55 s | 127 |
| 2. Main result | 65 s | 133 |
| 3. Key idea | 65 s | 126 |
| 4. Ladder | 65 s | 130 |
| 5. Takeaways | 40 s | 97 |
| **Total** | **4:50** | **613** |

The targets assume about 127 words per minute, with nothing spare for pointing at a picture. The
limit is strict, so rehearse to 4:45 with a timer. If a rehearsal runs over, cut in this order:

1. The counts on slide 4's middle rung. Say only "it helps when the plants disagree".
2. Step three on slide 3. Say only "a Taylor bound turns the better direction into a better step".
3. The next-steps list on slide 5, down to longer horizons and deep RL.
4. The certificate sentence on slide 1. The slide 5 line stays.

Never cut the definition of coverage, the hump, the spoken assumptions, or the PPO sentence.

## 6. Backup slides and likely questions

**Backup slides** (four at most; they are for the two minutes of questions):

- **B1 · Certificates in this project.**
  - Stage 1: fit $V_P(x)=x^\top Px$ from trajectories, with a uniform bound of order $1/\sqrt N$ on the
    violation risk for a frozen controller.
  - A deterministic test verifies the decrease margin on each known plant.
  - Stage 2: a step passes the safety test if it uses at most a fixed share of that margin, so the same
    $P$ stays verified.
  - Finding: safe descent does not imply coverage growth. Hence the direction question.
- **B2 · What each assumption buys.** One-step cost: the step is an exact quadratic. Full actuation:
  every gain direction is reachable. Rayleigh radius: coverage is smooth, with universal derivative
  bounds. One update at equal length: a clean comparison. Source: Remark `onestep_price`.
- **B3 · Longer horizons.** The first table of the [longer-horizon note](2026-11-27-one-step-model-longer-horizon.md):
  what holds verbatim, what changes, what fails.
- **B4 · The model-to-PPO dictionary** (§1.3) with the PPO table from the todo list.

**Likely questions.**

| Question | Short answer |
|---|---|
| Why one step? Is that control? | Success is a contraction test, equivalent to a Lyapunov decrease for $\lVert x\rVert^2$ (§4). The gradient theorem holds at any horizon, because it uses only that the cost is quadratic in the start state. One step is what makes the finite-step lemma exact |
| Why a Rayleigh radius? | A fixed radius makes every condition pass or fail outright, so coverage has no useful gradient. A random radius smooths it. In two dimensions a Rayleigh radius is a Gaussian start |
| Is targeting always better? | To first order it is never worse, and it is strictly better unless uniform is already aligned. For finite steps only below $s_\star$, which is conservative. With unequal step lengths a longer uniform step can win |
| How conservative is the radius? | With the theorem's universal constant, below 0.1% of the true win range. With per-direction constants computed at $K$, about 3%. In the §2 example, 0.0014 against 1.64 |
| How does this differ from known curricula? | Starting-state curricula choose the "sometimes succeeds" band by hand. Here the weight is derived, with its peak, and the reason is stated: it is the weight that makes training ascend coverage |
| Why not maximize coverage directly? | In the model that is what the weighted law does, through sampling alone. In practice coverage is a pass-or-fail statistic from rollouts, so reweighting the ordinary training data is the usable form |
| What happened to the certificates? | The brake and steering answer of §4, then B1 |
| Does this hold for PPO? | No theorem, and three seeds. Uniform grew coverage about as much; targeting lost fewer parent cells. The per-condition link between the trained reward and success is assumed in the model and absent in that setup |
| Where is the feedback, and why is this L4DC? | The controller generates the data that judge and retrain it. The weights depend on the current controller through its success rates, so they must be re-evaluated every round |

**Derivations to know cold**, since at least one technical question is guaranteed:

1. $p=1-e^{-c/g^2}$ from the Rayleigh distribution function (Lemma `onestep_closed`).
2. $\omega(p)$ from the chain rule with $u=c/g^2=-\ln(1-p)$, and its maximum at $u=2$.
3. $D_q=2\,\mathbb E_q[G_\theta\hat x\hat x^\top]$ and why $D_{q_\star}$ is parallel to $\nabla_KC$.
4. Why the coverage rate is nondecreasing in the mixing weight (the cotangent argument).
5. The remainder bound: $\lvert P''\rvert\le\lvert\pi''\rvert Q'^2+\lvert\pi'\rvert Q''$ with
   $\sup\lvert\pi'\rvert=4e^{-2}/c$ and $\sup\lvert\pi''\rvert=\kappa/c^2$.

## 7. Figures to make and where the numbers come from

| Figure | Slide | Content | Source | State |
|---|---|---|---|---|
| F1 | 1 | Two nested loops | The loop display in the midterm report, redrawn | To draw |
| F2 | 1 | Condition map with frontier, PPO twin | Parent panel of `midterm_assets/ppo_loop.pdf` (`scripts/make_midterm_figures.py`) | Exists; crop and recolour |
| F3 | 2 | The hump $\omega(p)$ with zones and dots | Closed form | To make |
| F4 | 3 | Tug-of-war arrows and the angle inset | §2 example | To make |
| F5 | 4 | Coverage change against step size, two arms | §2 example | To make |
| F6 | 4, 5 | The ladder | Table in §3 | To draw |

F3 to F5 should come from one kept script with fixed parameters, in line with the repository's rule
that figures are reproducible.

| Number | Slide | Source | Status |
|---|---|---|---|
| Weight peak at $p=1-e^{-2}\approx0.86$, maximum $4e^{-2}$ | 2 | Theorem `onestep_gradient` | Proved |
| §2 example: 0.865, 0.054, 6 to 1, 31 to 1, 0.459 → 0.351 and 0.522, radius 0.0014 against 1.64 | 2, 3, 4 | Snippet below | Closed form; computed for this note |
| 300 families, $3\times10^{-8}$, no violations, radius below $10^{-3}$ (universal) and 0.029 (per direction) of the true range | 4 | Remark `onestep_numerics` | Scratch; script not in the repository |
| 667 families: 303 / 259 / 105 | 4 | [Certificate-strength audit](2026-11-18-t3-certificate-strength.md), `scripts/t3_targeting_certificate_audit.py` | Reproducible; first round only |
| At equal step length: 312 / 259 / 86 of 657 | Backup | Same audit | Reproducible |
| PPO: 43/44/35 against 43/40/50 of 273, parent 28; lost 3/4/1 against 14/15/9 | 4 | [Todo list §3.2](2026-11-11-post-midterm-todo.md), read from the PPO machine on 11 November | Three development seeds |

**PPO status rechecked on 28 November.** The newest experiment directory on the PPO machine is the
`target_kl` study (v8) of 12 November, which was declared uninterpretable by its own pre-registered
rule. There is still no uniform arm past 102,400 transitions. The slide 4 wording therefore stands.

## 8. Before the slides are final

- [ ] **Decide on the §2 example** with David. Its script is now kept (`final_presentation/make_figures.py`);
  if it stays, also add it to `08`.
- [x] **Keep a script for the rung 1 check**, so its numbers have provenance. Done in
  `final_presentation/make_figures.py`.
- [ ] **Run the narrative regression test** after slide 1 and after the example
  ([questions 1 and 4](narrative-regression-checking.md)). After slide 1, a listener should be able to
  say: "they ask which training conditions make one update of a shared controller raise the fraction
  of conditions that succeed."
- [ ] **Rehearse with a timer** to 4:45, then apply the cut order of §5.
- [ ] **Check the vocabulary** on the main slides:

  | Avoid | Use |
  |---|---|
  | Acceptance boundary, band | Frontier: conditions passed sometimes but not always |
  | Retention set, margin, step capacity | Backup slide only |
  | Toy model | One-step linear model (David's advice against devaluing a result) |
  | Accelerates convergence | More coverage per update |
  | PPO confirms, PPO is stable | Three development seeds; not confirmed |

## Reproduce the running example

Standard library only. Run with `python3`.

```python
from math import exp, log, sqrt

c = 0.5                      # rho = sigma, so c = rho^2 / (2 sigma^2)
plants = [0.5, -3.0]         # A = a * I for each plant, equal weights
kappa = (3 + sqrt(3)) ** 3 * (1 + sqrt(3)) * exp(-(3 + sqrt(3)))


def success(a, k):
    gain_sq = (a - k) ** 2
    return 1.0 if gain_sq == 0 else 1 - exp(-c / gain_sq)


def coverage(k):
    return sum(success(a, k) for a in plants) / len(plants)


def weight(p):
    return (1 - p) * log(1 - p) ** 2 if p < 1 else 0.0


p0 = [success(a, 0.0) for a in plants]
w0 = [weight(p) for p in p0]
print("success rates", p0)                                   # 0.8647, 0.0540
print("weights", w0)                                         # 0.5413, 0.0029
print("uniform pulls", [a for a in plants])                  # +0.5, -3
print("weighted pulls", [w * a for w, a in zip(w0, plants)]) # +0.2707, -0.0088
print("coverage at k = 0, -0.2, +0.2",
      coverage(0.0), coverage(-0.2), coverage(0.2))          # 0.4594, 0.3507, 0.5219
print("coverage at the least-squares optimum k = -1.25", coverage(-1.25))  # 0.1506

# First move size at which the uniform arm catches up with the targeted arm.
lo, hi = 1.0, 2.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if coverage(mid) > coverage(-mid) else (lo, mid)
print("true win range in k", lo)                             # 1.6430

# Theorem onestep_radius. K = k I in two dimensions, so the unit directions are
# +I/sqrt(2) and -I/sqrt(2), and a Frobenius step s moves k by s / sqrt(2).
grad_norm = sqrt(2) / c * abs(sum(w * a for w, a in zip(w0, plants))) / len(plants)
delta = 2 * grad_norm
g_max = max(abs(a) for a in plants)
lo, hi = 0.0, 1.0
for _ in range(80):
    mid = (lo + hi) / 2
    bound = mid * (4 * kappa / c ** 2 * (g_max + mid) ** 2 + 8 * exp(-2) / c)
    lo, hi = (mid, hi) if bound < delta else (lo, mid)
print("guaranteed radius: Frobenius", lo, "in k", lo / sqrt(2))  # 0.0020, 0.0014
```
