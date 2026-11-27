+++
summary = "Stage 3 asks whether training one update on conditions near the acceptance boundary raises coverage more than uniform training does. The story builds the whole answer on one running example, with every number computed: one plant's acceptable ellipse, the training band, the turn that mixing gives the step, the rates at the acceptance edge, and the short range of step lengths where the gain is guaranteed. The Textbook turns each word of the question into a hypothesis and maps the chain of lessons that proves it."
time = "discrete"
sources = [
  { text = "Stage 3 report draft: the question, Corollary stage3_structural (statement only), and the results it composes", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Corollary stage3_structural and Remark stage3_scope; Lemma stage3_turn, Lemma stage3_band, Theorem stage3_edge, Corollary stage3_rate, Lemma stage3_intervals, Theorem stage3_radius (sha256 22ac7cc1)", review = "pending" },
  { text = "Walkthrough plan: the informal goal, its translation table, the chain briefs and the story outline", kind = "personal note", locator = "discussions/2026-11-23-stage3-walkthrough-plan.md, §0, §2 and §7", review = "pending" },
  { text = "Independent agent audits of links 1–4 and 5–7: the corrections the chain map reports", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, F1–F5; atlas-overlay/audit/links-5-7.md, B2–B4", review = "pending" },
  { text = "The running example E1, its declared selection, and the corrected admissible radius", kind = "personal note", locator = "atlas-overlay/examples/pinned.json (candidate 92, criteria C1–C4, stage-2 shares, ranking); atlas-overlay/examples/REPRODUCED.md, 'Correction' (W1-E round 3)", review = "pending" },
  { text = "E5 at a low threshold, the reversal of step 9", kind = "personal note", locator = "atlas-overlay/lab/coverage.js, examples.collinear with h = 0.6, w = 0.15, λ = 0.62; t3-rate, 'A failure inside the corollary's domain'", review = "pending" },
]

[story]
scene = "coverage"
cloud = 400
seed_starts = 1
seed_plants = 2
s_step = 0.2
# formula_narrow: the same pieces in three rows, used by the scene on narrow screens
formula_narrow = '\begin{gathered}\step{1}{C(K)=\mu\{J\le h\}}\quad\step{2}{D_1=(1-\lambda)D_0-\lambda b}\\[2pt] \step{3}{\dot c_1-\dot c_0\ge f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B)}\\[2pt] \step{4}{\Delta C(s)>0\ \ \text{for}\ \ 0<s<\min(s_{\max},s_\star)}\end{gathered}'
formula = '\step{1}{C(K)=\mu\{J\le h\}} \step{2}{\qquad D_1=(1-\lambda)D_0-\lambda b} \step{3}{\qquad \dot c_1-\dot c_0\ \ge\ f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B)} \step{4}{\qquad C(K+s\hat D_1)>C(K+s\hat D_0)\ \ \text{for}\ \ 0<s<\min(s_{\max},s_\star)}'

[story.numbers]
cov = 'C(K_{\rm E1})=@cov@;\quad\text{draws: }@acc@\text{ of }@n@\text{ accepted}'
plant = 'C_{\theta=1}(K)=@covPlant@;\quad |\lambda|_{\max}\le @rhoMax@<1\ \text{for every plant}'
band = '@band@\ \text{of}\ @grid@\ \text{in the band};\quad w=@w@,\ h=@h@'
means = '\|D_0\|=@nD0@,\qquad \|b\|=@nb@'
turn = '\text{turn}\ @turn@^\circ,\quad \|\hat D_1-\hat D_0\|=@turnNorm@,\quad M_\lambda=@M@'
step = 's=@s@:\quad C(K+s\hat D_1)-C(K+s\hat D_0)=@dC@'
rate = '\dot c_0=@c0@,\ \ \dot c_1=@c1@;\ \ \dot c_1-\dot c_0=@dc@\ \ge\ @rb@'
race = 's_\star=@sStar@,\quad s_{\max}=@sMax@,\quad s_{\rm end}=@sEnd@'
e5 = '\text{E5: } M_\lambda=@M5@<\epsilon_B=@eps5@;\quad \dot c_1=@c15@<\dot c_0=@c05@'

# shorter lines for narrow screens (the scene uses them below 520 px); the values left out are in the step's text
[story.numbers_narrow]
step = 's=@s@:\ \ \Delta C=@dC@;\ \ \theta=0.5:\ @dipStep@'
rate = '\dot c_1-\dot c_0=@dc@\ \ge\ @rb@'
e5 = 'M_\lambda=@M5@<\epsilon_B=@eps5@,\quad \dot c_1<\dot c_0'
plant = 'C_{\theta=1}(K)=@covPlant@;\quad |\lambda|_{\max}\le @rhoMax@<1'
+++

## Story

::: step {strip = "coverage", start = "cloud", gain = "point", rug = true, views = ["start", "strip", "gain"], formula = 1, numbers = "cov", aria = "Four hundred random conditions in the start plane, filled when accepted and hollow when rejected; the plant strip shows the accepted share of each plant; the gain plane marks the one gain"}
**One controller, many plants.** A cart of uncertain mass $\theta$ is steered by one fixed linear controller, $u=-Kx$, with one gain $K_{\rm E1}$ (the cross in the gain plane). Every mass in $[0.5,\ 2.5]$ is equally likely.

A **condition** is a plant $\theta$ together with a random start $x$ (position and velocity). The closed loop runs for $H=6$ steps and costs $J$, a sum of squared states and inputs ([[t3-setting]]). The condition is **accepted** when $J\le h$. **Coverage** $C(K)$ is the probability that a random condition is accepted.

The start plane shows 400 random conditions, each with its own plant: filled when accepted, hollow when rejected. Each start is a standard Gaussian draw in the plane; the dotted circles mark radii 1 and 2. The plant strip shows each plant's own accepted share (step 2), and its ticks mark the plants of the 400 draws. The threshold $h$ was set so that this gain accepts 70%, and the engine's coverage is $0.700$.

On a phone, the picture shows one panel at a time and moves slowly through the panels each step's text uses; the dots in its corner say which, and a tap moves on and stops the automatic moves.

This is **E1**, the running example. It is a **chosen** example: only 17 of the 1,536 candidates in a declared search (1.1%) meet the four criteria the walkthrough needs.
:::

::: step {strip = "coverage", start = "plant", gain = "point", theta = 1, views = ["start", "strip"], formula = 1, numbers = "plant", aria = "One plant: the accepted ellipse of the plant with mass 1, with the same starts judged by that plant alone"}
**One plant's acceptable set.** Fix the mass at $\theta=1$, and judge the same starts by this plant alone. The cost is a quadratic form in the start, so the accepted starts fill an **ellipse**: $J\le h$ inside, $J>h$ outside. Its boundary, where $J=h$, is the **acceptance edge** ([[t3-acceptance]]).

The acceptance edge is **not** a stability boundary. Every plant in the family is stable under $K_{\rm E1}$: all closed-loop eigenvalues have magnitude at most $0.852$. Yet every start outside the ellipse is rejected. Its state still goes to zero, but too expensively.

Each plant accepts its own share $C_\theta(K)$ of the starts, drawn as a curve in the plant strip; plant $\theta=1$ accepts $0.748$. Coverage is the average of these shares over all plants.
:::

::: step {strip = "costs", start = "train", gain = "point", theta = 2.5, views = ["strip", "start"], formula = 1, numbers = "band", aria = "The training grid: costs of the 54 training conditions against the band, and the band ring of the heaviest training plant"}
**Training samples: background and band.** Training never sees the full random law. It sees a fixed grid of 54 **training conditions**: three plants ($\theta=0.5,\ 1.5,\ 2.5$) times six directions times three radii. The **background law** weighs them all equally. This is the "uniform selection" of the question.

The **band** holds the training conditions whose cost is within $w=1.016$ of the threshold, $|J-h|\le w$. In the strip, each dot is one condition's cost, and the band is a horizontal stripe. So the band selects by **cost**, not by mass and not by distance from the origin. In the start plane of the heaviest training plant it is a ring around the acceptance edge.

Six of the 54 conditions fall in the band. The **band law** weighs those six equally ([[t3-arms]]).
:::

::: step {strip = "costs", start = "train", gain = "arrows", theta = 2.5, views = ["gain"], formula = 1, numbers = "means", aria = "The gain plane: the descent arrows of the 54 training conditions, their mean D0 and the band's mean descent direction minus b"}
**Gradients as arrows.** Each training condition $z$ has a cost gradient $g_z=\nabla_KJ(z)$, which says how its cost changes when the gain moves. Its negative, $-g_z$, points the way that makes this condition cheaper. The gain plane draws all 54 of these descent arrows from $K_{\rm E1}$. Band arrows are orange, and an arrow too long for the frame is cut at the edge and drawn dashed.

Two averages matter:

- the **background step** $D_0$, the mean of all 54 arrows;
- the band's own descent direction $-b$, the mean of its six arrows.

They disagree. $D_0$ lowers the velocity gain $k_2$, and $-b$ raises it.
:::

::: step {strip = "costs", start = "train", gain = "turn", theta = 2.5, views = ["gain"], formula = 2, numbers = "turn", aria = "Mixing: the targeted step D1 on the segment from D0 to minus b, the unit circle with the two unit directions and the turn between them"}
**Mixing turns the step.** The targeted arm trains on a mixture: weight $1-\lambda$ on the background law and $\lambda=0.75$ on the band law. The gradient of an average is the average of the gradients, so
$$D_1=(1-\lambda)D_0-\lambda b.$$
The tip of $D_1$ lies on the dotted segment from $D_0$ to $-b$.

The two arms are compared at **equal step length**, so only their directions count. These are the unit directions $\hat D_0$ and $\hat D_1$ on the circle. Mixing turns the step by $50.1^\circ$ toward the band. The pink chord $\hat D_1-\hat D_0$ is **the turn**.

[[t3-turn]] proves that a turned step always lowers the band's mean cost faster. The gain is exactly $M_\lambda$ times the length of the chord, where $M_\lambda$ is the pull of $-b$ along the turn. Here $M_\lambda=0.821$.
:::

::: step {strip = "diff", start = "step", gain = "steps", theta = 1, s = 0.2, views = ["start", "strip", "gain"], formula = 2, numbers = "step", aria = "A step of length 0.2 each way: the gain plane shows the two short steps; the start plane shows the slivers that change status for plant 1; the strip shows the difference between the arms plant by plant"}
**A small step each way.** From $K_{\rm E1}$, take one step of length $s=0.2$ along each unit direction. Every plant's ellipse moves a little.

The start plane shows plant $\theta=1$ again, with the edge's movement drawn ten times larger. The targeted step moves the edge outward in some directions: green, starts **gained**. It moves it inward in others: red, starts **lost**. The dashed gray curve is where the background step moves the edge.

Starts away from the edge keep their status. Only the thin slivers at the acceptance edge change, and of the 400 starts only the ringed ones change status under the targeted step. This is why only conditions **at** the threshold enter the coverage gradient ([[t3-edge]]).

The plant strip compares the arms plant by plant. The lightest plants accept more after the background step: for the lightest, $\theta=0.5$, the background step is ahead by $0.0195$ of that plant's starts. The heavier plants accept more after the targeted step. Averaged over all plants, the targeted step is ahead by $0.001775$.
:::

::: step {strip = "rate", start = "rose", gain = "rates", views = ["start", "gain"], formula = 3, numbers = "rate", aria = "Rates: the rose of edge contributions per start direction for both arms, the per-plant rates, and the threshold mean with its shadows on the two unit directions"}
**Rates.** For very short steps, each arm changes coverage at a rate. It is $\dot c_0=0.02642$ for the background direction and $\dot c_1=0.03759$ for the targeted one. The rose in the start plane shows where a rate comes from. Each start direction contributes, averaged over the plants, the coverage that its sliver gains per unit step, and the dotted circles are the averages over directions. Averaged over the plants, no direction loses, although single plants do, as in step 6.

[[t3-edge]] shows that each rate is $f_J(h)$, the density of conditions at the threshold, times the shadow of $-\bar g_h$ on the step's direction. The **threshold mean** $\bar g_h$ is the average gradient of the conditions exactly at $J=h$. Training never sees $\bar g_h$; it sees $b$. Their distance $\epsilon_B=\|b-\bar g_h\|=0.413$ is the **band error**. In the gain plane, $-\bar g_h$ lies on the rim of the disk of radius $\epsilon_B$ around $-b$.

[[t3-rate]] combines the turn with this error. Whenever $M_\lambda>\epsilon_B$ (here $0.821>0.413$), the targeted rate is larger, by at least the bound in the formula. In E1 the bound is almost an equality. That is a property of this example, not of the corollary.
:::

::: step {strip = "diff", start = "step", gain = "race", theta = 1, s = "guaranteed", views = ["gain", "start", "strip"], formula = 4, numbers = "race", aria = "The race: the true coverage difference between the arms against the step length, with the guaranteed range, the third-order bound, and the markers s star, s max and s end"}
**Finite steps: the race.** A rate describes only very short steps. The race plots the true difference $\Delta C(s)=C(K+s\hat D_1)-C(K+s\hat D_0)$ against the step length $s$ (green). [[t3-intervals]] and [[t3-radius]] build a lower bound for it from the model at $K_{\rm E1}$ alone (pink). The bound stays positive up to $s_\star$. So for every $s$ below $\min(s_{\max},s_\star)$, the shaded range, the targeted step **provably** has larger true coverage ([[t3-radius]]).

Here $s_{\max}$ is the **admissible step length**. The cost brackets of [[t3-intervals]] hold for any step; what needs $s_{\max}$ is the radius argument built on them. It reduces each certificate to one number per ray, which needs the certificate matrices to stay positive along every direction (star-shaped sets), and it bounds a Taylor remainder over the threshold annulus. Both hold while every bounded unit cost stays within half of its parent value, and the tail constant is evaluated at $s_{\max}$ ([[t3-radius]]). In E1 it is $0.3085$, just beyond $s_\star$, so $s_\star$ ends the range. The headline uses the rate bound $L$ of step 7 in place of $\dot c_1-\dot c_0$; its radius $s_\star(L)$ agrees with $s_\star$ to four decimals here ([[t3-structural]]). The start plane and the strip now show the step at the end of the guaranteed range, $s=0.2864$.

In E1 the guaranteed range ends at $s_\star=0.2864$, and the true advantage lasts until $s_{\rm end}=0.9746$. The guarantee covers $29\%$ of the advantage. This is the friendliest case on purpose: E1 was **ranked** by this very ratio among the 17 candidates. On E1c, a conflict example that is one of only 3 candidates (0.2%) and was found only after the search was amended, the guarantee stops at $0.0585$ while the advantage lasts until $22.90$, a quarter of a percent. On random families the guarantee is typically a few percent of the advantage or less: a median under one percent on the engine's seeded families, and about one to six percent on other generators ([[t3-radius]], [[t3-limits]]).

The computed $s_\star$ is numerical: floating point on the engine's quadrature law, without interval bounds.
:::

::: step {strip = "e5", start = "e5", gain = "e5", views = ["gain", "start"], formula = 4, numbers = "e5", aria = "E5 at a low threshold: three plants, intervals of accepted starts, and a gain plane where every arrow lies on one axis and the targeted direction is the reverse of the background direction"}
**Where it breaks.** The headline needs its hypotheses. E5 is a small family built by hand. It has three scalar plants, a gain with two entries, and a low threshold. Every gradient lies on one axis, so mixing cannot turn the step sideways. It can only shorten the step or reverse its direction. At $\lambda=0.62$ the direction reverses: $\hat D_1=-\hat D_0$.

A **direction reversal** is a turn of $180^\circ$, the largest possible, with $\|\hat D_1-\hat D_0\|=2$. But here it turns the wrong way. Because the threshold is low, the conditions near it are the cheapest: the band holds the two cheapest conditions, and their mean $b$ points away from the threshold mean. So $M_\lambda=0.2230<\epsilon_B=0.2696$, the hypothesis fails, and targeting **loses**: $\dot c_1=-0.01540<\dot c_0=0.01540$.

At E5's default threshold there is no turn at all, and the two rates tie. In the two-reset example E3 the **outcome** reverses: the step does turn, yet the background step wins ([[t3-rate]]). [[t3-limits]] collects what the results do not claim.
:::

## Textbook

### The question {#question}

**In the author's words.** To update the policy gain, select conditions near the acceptance boundary. This raises acceptance coverage more than uniform random selection does.

That sentence is a hope, not yet a statement. “Near”, “raises” and “more than” each need a precise meaning, and the walkthrough's job is to supply them, then prove the result one link at a time. The story above runs the whole chain once on the running example E1. This Textbook states the precise headline, maps every word of the sentence to a hypothesis, and gives the route through the lessons.

**The precise headline** (Corollary `stage3_structural`, built on Theorem `stage3_radius`; recalled here, proved in [[t3-structural]]).

::: theorem {#headline} Boundary targeting beats background training for short equal steps
Start from one parent gain $K$, and make **one** update. Each arm takes one steepest-descent step of the **same** Frobenius length $s$: the background arm along $\hat D_0$, the targeted arm along $\hat D_1$. Suppose

- mixing the band into training turns the step, $\hat D_1\ne\hat D_0$;
- the band's pull along the turn beats the band error, $M_\lambda>\epsilon_B$;
- the training setting of [[t3-arms]] and [[t3-rate]] holds: the band and the weights are frozen at $K$, the band is not empty ($q_{\rm base}(\mathcal B)>0$), $0<\lambda<1$, and $D_0\ne0$, $D_1\ne0$;
- the domain assumptions hold: $P_H(K,\theta)\succ0$ for every plant; the plant set is compact and the plant matrices depend continuously on $\theta$; the start law does not depend on the gain, its directions have a measurable law, and its radius has a density on the threshold annulus that is $C^2$ in the radius, defined for every direction, and jointly continuous together with its first two radial derivatives; and some mass sits at the threshold, $f_J(h)>0$.

Let $L=f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B)$, a lower bound on $\dot c_1-\dot c_0$ ([[t3-rate]]). Then
$$C(K+s\hat D_1)>C(K+s\hat D_0)\qquad\text{for every } s \text{ with } 0<s\le s_{\max}\text{ and } s<s_\star(L),$$
where $s_{\max}$ is an admissible step length and $s_\star(L)$ is the positive root of $\Xi_3s^2+\chi_2s-L=0$. Both are computed at $K$ from the model. (The threshold annulus is defined in [[t3-acceptance]]; $s_{\max}$ and the constants $\chi_2$ and $\Xi_3$ in [[t3-radius]].) If also $\dot c_1>0$, the targeted step beats the parent gain as well, below a radius of the same kind.
:::

On E1 the engine gives $s_\star(L)=0.2864$ and $s_{\max}=0.3085$, so the guaranteed range is $0<s<0.2864$. The radius computed from the true rate difference, $s_\star=0.2864$, agrees to four decimals, because in E1 the rate bound is almost an equality ([[t3-rate]]). Both radii are numerical (audit B4). The story writes the range as $0<s<\min(s_{\max},s_\star)$; the statement also covers the single endpoint $s=s_{\max}$ when $s_{\max}<s_\star(L)$, which changes nothing in practice.

**The station's question.** Which hypothesis makes “better than uniform” true, and for which steps? Answer it after reading the next section; the exercise at the end checks the answer.

### From words to hypotheses {#translation}

Each word of the informal sentence becomes a condition in the headline. The notation is the walkthrough's ([[t3-setting]] prints the dictionary to the report and the notes).

| Word in the question | What the headline means by it |
| --- | --- |
| “conditions” | Pairs $z=(\theta,x)$: a perturbed plant and a start state |
| “near the acceptance boundary” | Cost close to the threshold, $\lvert J(z)-h\rvert\le w$. This is closeness in **cost**, not in $\theta$ or $x$ |
| “select … to update the gain” | The training law $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, frozen at $K$, and one step along $\hat D_1$ |
| “uniform random selection” | The background law $q_{\rm base}$, uniform on the training grid, and one step along $\hat D_0$ |
| “acceptance” | $J(z)\le h$. This is **not** stability, and **not** the Stage 2 certificate guard ([[t3-acceptance]]) |
| “coverage” | $C(K)=\mu\{J\le h\}$ under a **continuous** reference law $\mu$ of plants and starts |
| “raises … more than” | $C(K+s\hat D_1)-C(K+s\hat D_0)>0$: true coverage after the targeted step minus after the background step |
| “better” | At **equal** step length, for **one** update from a **common** parent, for $0<s\le s_{\max}$ and $s<s_\star(L)$ |
| “under certain assumptions” | A turn $\hat D_1\ne\hat D_0$; $M_\lambda>\epsilon_B$; the training setting (band frozen at $K$ and not empty, $0<\lambda<1$, $D_0,D_1\ne0$); $P_H\succ0$; continuity in $\theta$ on a compact plant set; a smooth radial density near the threshold radii; $f_J(h)>0$ |

Three readings follow from the table.

- **The band is a set of training samples.** Coverage is measured on a different law, the reference law $\mu$. The hypothesis $M_\lambda>\epsilon_B$ is what ties the two together: the band's mean gradient $b$ must be close enough to the threshold mean $\bar g_h$, the average gradient of the conditions that can actually change status.
- **The claim is local.** It covers short steps, one update, and equal lengths. It says nothing about a step chosen by a line search, several rounds of training, or the recorded studies.
- **The hypotheses are not typical.** In the declared example search, only 9.1% of the candidates had a turn of at least $15^\circ$, and 15.0% had $M_\lambda>\epsilon_B$. E1 meets all four of the walkthrough's criteria, as only 1.1% of the candidates do (`examples/pinned.json`, stage 2).

### The chain, link by link {#chain}

The headline is the last link of a chain. Read it in this order. Each lesson's first section says what it needs, and its status box says what is proved and what was corrected.

::: figure {#fig-chain}
{{t3-chain}}
The proof chain in route order. Each box opens its lesson. In the first-order column, the turn, the edge and the band each feed the rate comparison. The finite-step column uses the edge's rates but not the rate comparison; the rate bound and the radius meet only in the headline.
:::

- [[t3-setting]]: the objects. A plant, a gain, a start, and the $H$-step cost, built by a one-line recursion. The cost is the start's radius squared times a unit cost.
- [[t3-acceptance]]: acceptance, coverage and the acceptance edge. Along each ray a start is accepted up to one threshold radius, so coverage is an average of one CDF value per ray. Three different boundaries are told apart.
- [[t3-arms]]: the two training laws and the two steps. The band, the mixture, $D_0$ and $D_1=(1-\lambda)D_0-\lambda b$, and why the arms are compared at equal length.
- [[t3-turn]] (Lemma `stage3_turn`): the turned step lowers the band's mean cost faster, by exactly $M_\lambda\|\hat D_1-\hat D_0\|$. This is about the band, not yet about coverage.
- [[t3-edge]] (Theorem `stage3_edge`): the coverage gradient is $-f_J(h)\,\bar g_h$. Only conditions at the threshold enter.
- [[t3-edge-parameter]] (optional): the same gradient, grouped start by start through the robustness edge in parameter space.
- [[t3-band]] (Lemma `stage3_band`): band training is steepest ascent of a ramp-smoothed coverage, and on the reference law $b$ averages the level means across the band. This is why $b$ can be close to $\bar g_h$.
- [[t3-rate]] (Corollary `stage3_rate`): turn plus edge give $\dot c_1-\dot c_0\ge f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$, and a threshold on $\lambda$ in a boundary–bulk conflict. Rates only.
- [[t3-intervals]] (Lemma `stage3_intervals`): brackets on every cost after a finite step, computed at $K$, with a signed second-order term and a cubic tail.
- [[t3-radius]] (Theorem `stage3_radius`): a step length $s_\star$ below which the targeted step has larger true coverage, the root of a quadratic.
- [[t3-structural]] (Corollary `stage3_structural`): the rate bound inside the radius. This is the headline.
- [[t3-limits]]: what the results do not claim, and which hypothesis each failure violates.
- [[t3-grid-certificates]] (optional): on finite grids, certificates of net coverage instead of rates.

### What is proved, what was corrected, what is open {#status}

**Proved in the notes, with one exception.** Links 1–6 have proofs in the author's notes: the theorem-chain note for links 1–4 and the explicit-radius note for links 5–6. For the headline (link 7) the notes prove the comparison with the background step, for the second-order radius, in one line; the third-order version follows by the same argument. The headline's **comparison with the parent** is only stated in the notes (“the parent version is analogous”), without proof: the audit derived its radius (B11, B14), and [[t3-structural]] writes it out. The report draft compresses the notes into proof sketches, and each lesson writes the proof out in full. The optional edge form in parameter space is taught with the audit's own proof instead (F4 below).

**Audited by agents, with corrections.** Two independent agent audits re-derived every formula. Neither found a critical error, and both found statements that need repair. The lessons teach the corrected versions:

- **F1.** $M_\lambda$ is the component of $-b$, not $b$, along the unit turn ([[t3-turn]]).
- **F2.** The hypothesis $f_J(h)>0$ is added: some mass must sit at the threshold ([[t3-acceptance]], [[t3-edge]], [[t3-rate]]).
- **F3.** The band lemma's second part assumes training on the reference law, and a moment condition is added ([[t3-band]], [[t3-arms]]).
- **F4.** The edge form in parameter space is proved directly; the report's regularity assumption is not taught ([[t3-edge-parameter]]).
- **F5.** The monotonicity in $\lambda$ holds only where $D_\lambda\ne0$ ([[t3-turn]]).
- **B2.** Every constant of the radius is evaluated at $s_{\max}$ ([[t3-radius]]).
- **B3.** The evidence numbers of the report move ([[t3-radius]], [[t3-limits]]).
- **B4.** A computed $s_\star$ is numerical unless a rigorous interval route is used ([[t3-radius]]).
- **B11.** The headline needs $f_J(h)>0$, and its parent comparison gets an explicit radius ([[t3-structural]]).
- **B12** (with F4). The report's fixed-reset gradient claim is unproved; see “Open” below ([[t3-limits]]).
- **B14.** “Complete proofs in the notes” does not cover the parent comparison (above).

A later engine check found that $s_{\max}$ had been checked only at quadrature nodes, missing the ends of the plant range. The corrected values are used here: for E1, $s_{\max}=0.3085$ instead of $0.3135$. The audits are agents' checks, not the author's. Every source of this walkthrough stays **pending**, and the report text awaits the author's revision.

**Open.**

- **The fixed reset.** The recorded studies evaluate finitely many plants on a fixed-radius circle of starts. That start law has no radial density, so the rate and radius results do not apply, and with finite plants coverage has no gradient at all. On finite grids, certificates of net coverage replace rates ([[t3-grid-certificates]]). A separate case is open: a fixed radius with a **continuous** plant law, where the report's claim that the edge equation still gives a gradient is unproved (B12; [[t3-edge-parameter]], [[t3-limits]]). Settling it would not cover the studies.
- **The recorded steps.** At the archived steps, the circle companion's analogue of the bound was positive in none of the 57 first-round pairs ([[t3-limits]], [[t3-radius]]).
- **Beyond one step.** Several rounds, unequal step lengths and line-searched steps are not covered.
- **A rigorous radius for a continuous plant law.** It would need interval cells in $\theta$, which nobody has implemented yet.

### How to read the walkthrough {#reading}

- **Toolbox first, or on demand.** The proof toolbox (Part 20) holds every mathematical tool the proofs use. Each tool comes with a picture, the exact statement, a worked case and an exercise. A reader who is unsure of matrices, probability or Taylor's formula can work through it first: [[tool-arrows]], [[tool-matrix-gradient]], [[tool-probability]], [[tool-polar]], [[tool-integrals]], [[tool-coarea]], [[tool-taylor]], [[tool-matrix-order]], [[tool-compactness]]. Otherwise, follow the links where a lesson names a tool.
- **Required route.** [[t3-setting]] → [[t3-acceptance]] → [[t3-arms]] → [[t3-turn]], [[t3-edge]], [[t3-band]] → [[t3-rate]]; then [[t3-intervals]] → [[t3-radius]]; then [[t3-structural]].
- **Optional branches.** [[t3-edge-parameter]] (the gradient in parameter space) and [[t3-grid-certificates]] (finite grids). The headline does not need either.
- **Each result lesson** runs: the question, the objects recalled, why the statement looks like this, the statement, the proof, a worked E1 example, a figure, a non-example, the assumptions, the status and exercises. Its Card is a one-page summary for review.

### How the story's numbers were made {#numbers}

Every number in the story was computed by the engine (`lab/coverage.js`). The lines under the formula and the pictures are computed live in the page when the story opens. The numbers in the text are typed, and the overlay test `tests/story-numbers.test.js` recomputes each of them with the engine, so an engine change that moves one fails the test.

- **E1.** A discretized double integrator: time step $0.25$, mass $\theta$ uniform on $[0.5,\ 2.5]$, $R=0.1$, $H=6$, Gaussian starts with standard deviation 1 (a standard Gaussian in the plane, so the radius is Rayleigh). The threshold $h=10.161$ gives $C(K_{\rm E1})=0.700$, the band half-width is $w=0.1h$, and $\lambda=0.75$. Coverage uses 32 plant nodes (Gauss–Legendre: weighted sample points that integrate smooth functions of $\theta$ very accurately) times 128 directions.
- **The random conditions** of step 1 are 400 seeded draws. The starts use the engine's generator with seed 1, as in [[t3-setting]]'s figure, and the plants use seed 2. They are an illustration: 290 of the 400 are accepted, within about one standard error of the exact $0.700$.
- **Declared choices.** Plant $\theta=1$ for the ellipse, as in [[t3-setting]]; the training plant $\theta=2.5$ for the band ring, because it has the most band conditions; step length $s=0.2$ for step 6, inside the guaranteed range. The edge movement in step 6 is drawn ten times larger; the masses and the ringed starts use the true step.
- **The race.** The true difference on 120 step lengths, the bound with the constants at $s_{\max}$, and $s_{\rm end}$ from the engine's scan with the search's declared cap.
- **E5** is the engine's `examples.collinear` at $h=0.6$, $w=0.15$, $\lambda=0.62$. It was built by hand to show this failure, not found by a search.

### Exercises {#exercises}

::: question
**Translate the sentence.** For each word below, say which condition of the headline gives it meaning: "near the boundary", "uniform", "raises coverage more", "better".

---

"Near the boundary" is $|J(z)-h|\le w$, closeness in cost. "Uniform" is the background law $q_{\rm base}$ on the training grid and the step along $\hat D_0$. "Raises coverage more" is $C(K+s\hat D_1)-C(K+s\hat D_0)>0$ under the reference law. "Better" carries the scope: equal step lengths, one update from a common parent, and $0<s\le s_{\max}$ with $s<s_\star(L)$.
:::

::: question
**The station's question.** Which hypothesis makes "better than uniform" true, and for which steps?

---

Two hypotheses together: a turn, $\hat D_1\ne\hat D_0$, and $M_\lambda>\epsilon_B$, the band's pull along the turn beating the band error. With the domain assumptions they give $\dot c_1>\dot c_0$ ([[t3-rate]]), and the radius turns that rate into a guarantee for $0<s\le s_{\max}$ and $s<s_\star(L)$ ([[t3-radius]], [[t3-structural]]). In E1 that is $0<s<0.2864$.
:::

::: question
**Which hypothesis fails in step 9?** E5 at a low threshold has a direction reversal, a turn of $180^\circ$, the largest possible. Why does targeting still lose?

---

The turn exists ($\hat D_1=-\hat D_0$), but $M_\lambda>\epsilon_B$ fails: $M_\lambda=0.2230<\epsilon_B=0.2696$. The band's mean gradient $b$ points away from the threshold mean $\bar g_h$, so turning toward the band turns away from the conditions that can change status.
:::

## Card

### The question {#idea}

Train one update of the gain on conditions near the acceptance boundary. Does coverage rise more than with uniform training?

### The headline {#headline}

If mixing the band into training turns the step and $M_\lambda>\epsilon_B$, with some mass at the threshold ($f_J(h)>0$) and the domain and training setting of [[t3-radius]] and [[t3-rate]], then for one update with equal steps from one parent, the targeted step has strictly larger true coverage for every $0<s\le s_{\max}$ with $s<s_\star(L)$, a radius computed from the model at the parent ([[t3-structural]]).

### The chain in five lines {#chain}

- **Objects.** Acceptance is $J\le h$, and coverage is its probability; the band is $|J-h|\le w$ ([[t3-acceptance]], [[t3-arms]]).
- **Turn.** $D_1=(1-\lambda)D_0-\lambda b$, so mixing turns the step toward the band ([[t3-turn]]).
- **Edge.** Coverage moves only at the threshold: $\nabla C=-f_J(h)\,\bar g_h$, and the band mean $b$ approximates $\bar g_h$ ([[t3-edge]], [[t3-band]]).
- **Rate.** $\dot c_1-\dot c_0\ge f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$ ([[t3-rate]]).
- **Radius.** Model brackets turn the rate into a guarantee for $s<\min(s_{\max},s_\star)$ ([[t3-intervals]], [[t3-radius]]).

### Limits {#limits}

- **Local.** One update, equal lengths, short steps: in E1, 29% of the true advantage (E1 was ranked by this ratio); on random families, usually a few percent or less.
- **Not typical.** $M_\lambda>\epsilon_B$ held for 15.0% of the searched candidates, and E1 is chosen (1.1% meet all four criteria). E5 shows a loss when $M_\lambda\le\epsilon_B$.
- **Not the studies.** The recorded fixed-radius evaluations have no gradient in this sense, and at none of the 57 archived first-round steps was the circle companion's bound positive ([[t3-limits]]).
