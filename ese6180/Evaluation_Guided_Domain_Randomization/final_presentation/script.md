# ESE 6180 final presentation — five-minute script

**When:** 1 or 3 December 2026, in class. Five minutes, then two for questions. The limit is strict.
**Format** (`ese6180/resources/ESE6180-26Fall-Final-Project-Description.txt`, from line 95): about five
slides, one minute each: problem, main result, key ideas, simulations, takeaways.

Slides: `build/main.pdf`. Five numbered frames, then five backup frames and references. Computed
numbers come from `numbers.tex` (written by `make_figures.py`); quoted numbers are in `quoted.tex`.
The reasons behind the structure are in the
[outline note](../../discussions/2026-11-28-final-presentation-outline.md). This version follows the
feedback of 29 November; where the outline and this script differ, this script is current.

## Timeline at a glance

| Time | Frame | Words (about 130/min) |
|---|---|---:|
| before 0:00 | Title, while walking up | — |
| 0:00–1:05 | 1 Problem | 141 |
| 1:05–2:26 | 2 Main result | 176 |
| 2:26–3:14 | 3 Key idea | 103 |
| 3:14–4:05 | 4 Beyond the model | 110 |
| 4:05–4:48 | 5 Takeaways and next steps | 95 |
| questions | Backup frames as needed | — |

The narration is 625 words: 4:48 at 130 words per minute and 5:12 at 120. That leaves no
slack, so rehearse with a timer and use the cut order below if it runs past 4:45.

## How the sentences are written

Every sentence is one you can say: a subject, a verb, and one idea. There are no headings read
aloud ("The model: ...") and no lists without verbs. Keep that pattern if you reword anything.

## Colours on the slides

The same colour marks the same idea in words, formulas and figures, so you can point at one and name
the other.

| Colour | Idea | Where it appears |
|---|---|---|
| magenta | coverage | the word, $C(K)$, $\nabla_K C$, the acceptance ring, accepted cells |
| olive | cost | the word, $J$, $F_q$, $\nabla_K J$, the colour of the dots on frame 1 |
| orange | the frontier and its weight | "near the threshold", $\omega(p)$, the hump, frontier cells |
| blue dot, orange dot | uniform and targeted sampling | beside each name, and every bar, line and arrow |

## Narration

Lines in *italics* are actions, not speech.

### 0:00 — Frame 1, the problem

*Point at the stack of plants, then at the single controller, then along the bottom row.*

> We want one controller that works across many conditions. A condition is a plant drawn from a
> family, together with a random starting state. Training lowers the average cost of the conditions
> we sample, and the standard recipe, domain randomization, samples them uniformly, so every
> condition is equally likely. But what we care about is coverage, the fraction of conditions whose
> cost ends below a threshold. Earlier in this project we followed Boffi and co-authors and learned
> a Lyapunov function from data, which keeps every update provably stable. Even so, a stable update
> can shrink coverage. So where should it practice? People practice what they can almost do, not
> what is already easy and not what is still out of reach. For a controller, that means conditions
> whose cost is near the threshold. This talk asks whether that intuition is true.

*On "coverage", point at the two rings in the left card: dots inside a ring are accepted. On
"uniformly", point at the blue dots in the right card; on "near the threshold", at the orange
squares.*

### 1:05 — Frame 2, the main result

*Point at the setting block, then at the formula, then trace the hump, then the two arrows on the
coverage curve.*

> We answer in a linear-quadratic setting. In general it has a family of linear plants, one shared
> gain, and a cost with weights Q and R. We take finitely many plants, a Gaussian start, and a cost
> that looks one step ahead. Our main result is about the gradient of coverage, which is our real
> measure of robustness. That gradient is a sum of the cost gradients, one per condition,
> each multiplied by a weight. The weight depends only on how often that condition succeeds now, and
> it is this hump. A condition that always succeeds has nothing left to teach, and one that never
> succeeds is out of reach of a small step. The exact shape comes from the Gaussian start. So if we
> sample in proportion to the hump, the usual training step is the steepest climb in coverage, and
> below an explicit step size it beats the uniform step. In this two-plant example, one uniform step
> takes coverage from 46 percent down to 35, and one targeted step takes it up to 52.

### 2:26 — Frame 3, the key idea

*Point at the blue bar, then the orange bar, then the angle.*

> Because the start radius is random, each condition's success rate is a smooth function of its
> cost. By the chain rule, its gradient is that condition's cost gradient times the hump weight. So
> the coverage gradient and the training step add up the same vectors, with different weights.
> Uniform sampling lets the largest costs pull hardest. Here the plant we cannot save pulls six
> times harder than the plant we almost have, so the step goes the wrong way. With the hump weights
> the step is parallel to the coverage gradient, and a Taylor bound turns the better direction into
> a better step.

### 3:14 — Frame 4, beyond the model

*One gesture per rung: the histogram, the bar, then the three maps from left to right.*

> How far does this hold? In the one-step model it is a theorem, although its guaranteed step
> size is very conservative, far less than a thousandth of the range where targeting really wins. With multi-step costs the advantage cannot be guaranteed without further assumptions, but in
> simulation it shows statistically. Of 667 families, targeting gained more coverage in 303, tied in
> 259, and lost in 105. CartPole with PPO has no theory at all. There, training at the frontier grew
> coverage in all three seeds and kept the region the policy could already handle. Uniform sampling
> grew coverage about as much but lost a third or more of that region.

### 4:05 — Frame 5, takeaways and next steps

> First, coverage changes only at the frontier, and weighting training toward the frontier aligns
> the cost gradient with the coverage gradient. In our one-step model that is a theorem. Second,
> uniform sampling is not neutral, because the largest costs steer the update, even from conditions
> no small step can rescue. Third, beyond the model the advantage is only statistical so far. The
> next step is the general problem, with multi-step costs and continuous families of plants and
> starts. AI agents have drafted results for it with us, and verifying them needs heavier
> probability and analysis.

## If a rehearsal runs over

Cut in this order:

1. The counts on frame 4. Say only "in simulation it shows statistically".
2. The last clause on frame 3, about the Taylor bound.
3. The sentence "The exact shape comes from the Gaussian start" on frame 2. It stays on the slide.
4. The two Boffi sentences on frame 1. The certificate then appears only in the diagram and in
   the next steps.

Never cut the definition of coverage, the definition of uniform sampling, the hump, or the sentence
that uniform sampling grew CartPole coverage about as much.

## Questions

Likely questions, short answers and the five derivations to know cold are in the outline note, §6.
Backup frames, in order: certificates in this project; what each assumption buys; the numerical
check; CartPole with PPO, the whole record; the model and the practice side by side.

Facts to have ready, because the slides state them briefly:

- **What the hump needs.** Only the Gaussian start, more exactly a start radius with a Rayleigh
  law. The formula and the hump hold for any horizon and any $Q$, $R$, because the cost is
  quadratic in the start. A finite plant family only keeps the averages finite sums. Another radius
  law gives another weight curve, and a fixed radius gives no smooth weight at all.
- **The example is the extreme case.** Its uniform step points exactly against the coverage
  gradient. In the 300 random families the angle has quartiles 22°, 38° and 55°, and in 16 of them
  the uniform step lowers coverage at first order.
- **How conservative the radius is.** The median guaranteed radius is $1.5\times10^{-4}$ of the step
  at which the targeted lead ends (264 of 300 families; in the other 36 the lead lasts past step
  5). In the example it is 0.0014 against 1.64. The research note reports about 3% with sharper
  per-direction constants; that figure is from a scratch check and is not reproduced here.
- **What "targeted" means in CartPole.** Half of the training goes uniformly to the 143 training
  cells and half to the frontier cells, which are refreshed after every 25,600 transitions.
- **The CartPole numbers.** At 102,400 transitions the targeted runs accept 51/54/45 cells and keep
  27/24/27 of the 28 starting cells; the uniform runs accept 43/40/50 and keep 14/13/19. These are
  three development seeds. The uniform arm comes from the earlier fixed-frontier study, with the
  same parent, seeds, settings and budget; it was not declared in advance as a control for the
  refreshed-frontier runs. A fixed frontier gave 43/44/35.
- **What happens later.** The uniform arm stops at 102,400. The targeted runs continue to 256,000,
  where they accept 61/68/58 cells but have left the starting region (0/0/0 kept). Whether uniform
  sampling drifts the same way is not known. The backup frame shows the whole record.
- **The general problem.** The drafts are the theorem chain in
  `discussions/2026-11-19-coverage-chain-theorems.md`, the explicit-radius note of 20 November and
  the Stage 3 walkthrough in `atlas-overlay/`. Parts are proved and parts are sketches; none of it
  is claimed in this talk.
