# Plan: an illustrated, interactive walkthrough of the Stage 3 proofs in RL Atlas

**23 November 2026. Plan only.** No atlas content, code or report text has been changed. The plan covers:

- the report draft [05b_stage3_boundary_targeting.tex](../Evaluation_Guided_Domain_Randomization/Report_Sections/05b_stage3_boundary_targeting.tex);
- the notes it compresses: the [theorem chain](2026-11-19-coverage-chain-theorems.md), the
  [explicit-radius note](2026-11-20-explicit-radius-theorem.md) with its
  [circle companion](2026-11-20-explicit-radius-circle.md), the [result map](2026-11-18-t2-t3-result-map.md),
  and Q&A [part 1](q_and_a.md) and [part 2](q_and_a_2.md);
- the atlas at `C:\C\rl_atlas` (commit `753c829`, plus the uncommitted M17 work).

## 0. What the walkthrough is for

**Reader.** The author. They know introductory RL and can read code. Their probability, statistics and linear
algebra are weak. **No result is assumed known.** Every tool that a proof uses gets a short lesson with:

- a picture;
- the exact statement used;
- one worked case;
- an exercise.

Linking to a named theorem is never enough on its own.

**Destination.** Understand the Stage 3 claim and be able to re-derive it. The walkthrough opens by turning the
informal goal into the precise statement.

> **Informal goal.** To update the policy gain, select conditions near the acceptance boundary. This raises
> acceptance coverage more than uniform random selection does.
>
> **What Stage 3 proves** (Corollary `stage3_structural`, built on Theorem `stage3_radius`). Start from one
> parent gain $K$, and take one steepest-descent step of equal Frobenius length $s$ for each arm. Suppose
> mixing the band into training turns the step ($\hat D_1\ne\hat D_0$). Suppose also that the band's pull
> along that turn beats the band's representation error ($M_\lambda>\epsilon_B$). Then the targeted step has
> strictly larger true coverage than the background step, for every $s$ below an explicit radius that is
> computed at $K$ from the model.

| Word in the informal goal | What the theorem means by it |
|---|---|
| "conditions" | Pairs $z=(\theta,x)$: a perturbed plant and a start state |
| "near the acceptance boundary" | Cost close to the threshold, $\lvert J_{H,K}(z)-h\rvert\le w$. This is closeness in **cost**, not in $\theta$ or $x$ |
| "select … to update the gain" | Training law $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, frozen at $K$; one step along $\hat D_1$ |
| "uniform random selection" | The background law $q_{\rm base}$, which is uniform in the studies; step along $\hat D_0$ |
| "acceptance" | $J_{H,K}(z)\le h$. This is **not** stability, and **not** the Stage 2 Lyapunov guard (station `t3-acceptance`) |
| "coverage gain" | $C_J(K+s\hat D_1)-C_J(K+s\hat D_0)>0$ under a **continuous** reference law $\mu$ |
| "better" | At equal step length, for one update from a common parent, for $s<\min(s_{\max},s_\star)$ |
| "under certain assumptions" | $P_H\succ0$; continuous dependence on $\theta$; a smooth radial density near the threshold radii; $M_\lambda>\epsilon_B$ |

**Done when** the reader can complete these tasks without help (they are also the acceptance tests):

1. Restate the headline with all its hypotheses, and say which word of the informal goal each hypothesis qualifies.
2. On the running example, read off $b$, $D_0$, $D_1$, the turn, $M_\lambda$ and $\epsilon_B$ from the figures,
   and check Corollary `stage3_rate`(i) by hand.
3. Explain with the ray picture why only conditions with $J=h$ enter $\nabla_KC_J$.
4. Derive $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$.
5. Explain where $\sqrt{2/3}\,\bar\varsigma$ and $\sqrt2\,\bar\varsigma$ come from, and why admissibility uses $\tfrac12q_\theta$.
6. Explain why $\chi_2$ keeps its sign while only the $s^3$ terms are worst-cased, and why $s_\star$ is written
   in rationalized form.
7. For each failure example, name the hypothesis it violates.
8. Say what the theorem does **not** claim about the recorded studies (0 of 57 archived steps).

## 1. Decisions to confirm before work starts

1. **Where the content lives.** The atlas is a public guide (`github.com/Chesium/rl_atlas`), and Stage 3 is
   unpublished, unreviewed research with a literature check still pending. **Recommendation:** add a small
   *research overlay* mechanism to the atlas (§8). The mechanism is generic and public. The Stage 3 stations,
   figures and engine stay private, outside the public build.
   - Keep the overlay in **this** repository, `ese6180/atlas-overlay/`, so that it is under version control.
     `course/ese6180/` is gitignored and has no history.
   - The ESE6180 course build reads the overlay. The public build never sees it.
   - Alternative: a public Part 19. This is simpler, but it publishes the research and stretches the atlas's
     scope beyond Sutton & Barto and Boffi.
2. **Freeze the source.** `05b_stage3_boundary_targeting.tex` and six of the notes above are **uncommitted**.
   Commit them first, then record the commit and the SHA-256 hashes. Every station cites report labels and note
   sections at that commit. The overlay build warns when a frozen hash changes.
3. **Scope.**
   - Required route: link 1 to link 7 in §2.
   - Optional branches: the parameter-space edge form, and the finite-grid certificate route T9–T13 (`COV-NET`,
     `COV-SELECT`), as "what you can still do on grids".
   - Out of scope: several rounds, PPO and CartPole, nonlinear plants, and the open fixed-reset case. The fixed-reset
     case is explained as open, not attacked.
4. **Notation.** Follow the report's descent-direction notation ($D_i$, $\hat D_i$), and give a dictionary to the
   notes' gradient notation ($m_i=-D_i$, $u_i=-\hat D_i$, $\kappa_\lambda$). Resolve the symbol collisions listed
   in §9 with symbols local to the walkthrough, and send the fixes back to the report.

## 2. The chain, and why each statement has its shape

Each result's Textbook gets a section called **"Why the statement looks like this"**. It runs
*goal → obstacle → move → what falls out*, so that every expression in the theorem appears as the leftover of a
derivation step. The briefs below are the writers' spine. Link numbers match the station list in §4.

### Link 1 · Lemma `stage3_turn`: mixing turns the step toward the band

- **Goal.** Training sees only training samples. The modest question is whether, at equal length, the
  targeted step lowers the **band's** mean cost faster.
- **Why equal length.** A longer step trivially changes more. Proposition `stage3_direction` shows that the
  guard's full-capacity move depends only on the direction. So compare unit directions at a common $s$.
  Remark `stage3_scope` shows how unequal lengths can overturn the result.
- **Move 1: linearity.** The weights of $q$ do not depend on $K$, so $D_1=(1-\lambda)D_0-\lambda b$.
- **The quantity wanted.** $\bar a_1-\bar a_0=\langle -b,\hat D_1-\hat D_0\rangle_F$. Solve move 1 for $b$:
  $\lambda b=(1-\lambda)\|D_0\|\hat D_0-\|D_1\|\hat D_1$. This needs $\langle\hat D_i,\hat D_1-\hat D_0\rangle$.
- **Move 2: polarization for unit vectors.** $\langle\hat D_1,\text{turn}\rangle=-\langle\hat D_0,\text{turn}\rangle
  =\tfrac12\|\text{turn}\|^2$. In a picture, two equal radii and their chord form an isosceles triangle.
- **What falls out.** $\bar a_1-\bar a_0=\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\|\text{turn}\|^2\ge0$. The sign
  is automatic.
- **Why the lemma writes this as $M_\lambda\|\text{turn}\|$.** Link 4 subtracts an error that Cauchy–Schwarz
  makes proportional to $\|\text{turn}\|$, not to its square. Factoring out one power turns the comparison into
  "$M_\lambda$ versus $\epsilon_B$".
- **Non-example.** Collinear gradients give no turn and no advantage (the symmetric families).

### Link 2 · Lemma `stage3_band`: band training ascends a smoothed coverage

- **Goal.** Connect "lower the band's mean cost" to coverage.
- **Obstacle.** Coverage is the mean of a step function $\mathbf 1\{J\le h\}$. On a finite law its derivative
  is zero almost everywhere.
- **Move (i).** Replace the step by a ramp $\psi_w$ that climbs from 0 to 1 across $[h-w,h+w]$. By the chain
  rule, $\psi_w'=1/(2w)$ on the band and $0$ elsewhere, so the gradient is $-\frac{\nu(\mathcal B)}{2w}\mathbb E[g\mid\mathcal B]$.
  The ramp is **chosen** so that its sloped part is exactly the band. That is why band training *is*
  smoothed-coverage ascent for every $w$, not only in a limit.
- **Move (ii).** Slice the band by cost level $\tau$. Each slice has mass $f_J(\tau)\,d\tau$ and mean
  $\bar g_\tau$, so $b$ is a weighted average of the $\bar g_\tau$. A weighted average is never farther from
  $\bar g_h$ than the farthest slice (convexity of the norm).
- **What falls out.** The shape "(mass per unit cost) × (mean gradient at a level)". Link 3 finds the same
  shape, so link 4 only has to compare two means, $b$ and $\bar g_h$. $\epsilon_B$ names their distance when
  training and reference laws differ.
- **Insight to draw.** The band selects by **cost**. Where cost is flat, a cost window is wide in $\theta$ and
  $x$, so it automatically holds more samples. This is the same weighting the edge form shows in link 3.

### Link 3 · Theorem `stage3_edge`: coverage moves only at the robustness edge

- **Goal.** The true derivative of $C_J(K)=\mu\{J\le h\}$.
- **Obstacle.** $K$ moves the boundary of the set being measured.
- **Move 1: homogeneity.** $J(\theta,\varsigma\hat x)=\varsigma^2q_\theta(\hat x)$. Each ray meets the
  acceptable set in a segment $[0,\bar\varsigma]$, with $\bar\varsigma=\sqrt{h/q}$. So
  $C_J=\langle F_\theta(\hat x,\bar\varsigma)\rangle$, and $K$ enters only through $\bar\varsigma$.
- **Move 2: differentiate.** For the derivative of $\int_0^{\bar\varsigma}f$, use the Leibniz rule, then
  $\bar\varsigma=h^{1/2}q^{-1/2}$. Moving $\nabla$ inside $\langle\cdot\rangle$ is legal because everything is
  continuous on a compact set.
- **Move 3: rewrite to read it.** Factor out $f_J(h)=\langle f\bar\varsigma/(2h)\rangle$, which is the same
  computation with $\partial_h$. The rest is an average of threshold gradients $g=\bar\varsigma^2\hat g$. This
  is why the theorem states "density at $h$ × threshold mean": it puts link 2 and link 3 in the same shape.
- **Edge form (optional branch).** Compute the same density by sliding $\theta$ instead of $\varsigma$. In one
  dimension, a cost window $d\tau$ is a $\theta$-window of width $d\tau/\lvert\partial_\theta J\rvert$, which
  gives the weights $p/\lvert\partial_\theta J\rvert$. Two formulas for the density of one measure, both
  continuous at $h$, must agree. This form needs a density in $\theta$ and $\partial_\theta J\ne0$. The radius
  in link 6 does not use it.

### Link 4 · Corollary `stage3_rate`: first-order advantage

- **Goal.** $\dot c_1>\dot c_0$. Link 1 gives $\langle-b,\text{turn}\rangle$ exactly; what is needed is
  $\langle-\bar g_h,\text{turn}\rangle$.
- **Move.** Write $\bar g_h=b+(\bar g_h-b)$. The first piece is known. Cauchy–Schwarz bounds the second below
  by $-\epsilon_B\|\text{turn}\|$; this is the worst case, with the error pointing straight against the turn.
- **What falls out.** $f_J(h)\|\text{turn}\|(M_\lambda-\epsilon_B)$. The condition $M_\lambda>\epsilon_B$ reads
  "the known good part beats the worst case of the unknown part".
- **(ii).** The sign flip is linear in $\lambda$. Bound $\langle\bar g_h,b\rangle$ below with Cauchy–Schwarz and
  solve for $\lambda$.
- **Scope.** This is a statement about **rates**. It says nothing about any particular $s$.

### Link 5 · Lemma `stage3_intervals`: model-based cost brackets

- **Goal.** Brackets on every cost after a finite step, computable at $K$, that keep the **signed**
  second-order term. The older absolute-curvature envelope certified nothing (0 of 201 updates).
- **Move 1.** $P_H$ is built by $S_{j+1}=W+G^\top S_jG$. Substitute $G+tE$ and collect powers of $t$. This gives
  exact recursions for $S_{j0}$, $S_{j1}$ and $S_{j2}$.
- **Move 2.** The discarded part $Z_j$ follows the same recursion, driven by $V_{j3}+V_{j4}$ (the products of
  total degree 3 and 4). Bracket it using $-|V|\preceq V\preceq|V|$, and the fact that congruence preserves
  $\preceq$.
- **Move 3.** Along $s\hat D_i$, $V_3\propto s^3$ and $V_4\propto s^4\le s_{\max}s^3$. The norm recursion
  $\|G^\top XG\|\le\|G\|^2\|X\|$ then gives $s^3T_i$.
- **Move 4.** A matrix bracket gives a cost bracket for every $x$. That gives set inclusions, and the set
  inclusions give mass brackets $\underline C_i\le C_J\le\overline C_i$.

### Link 6 · Theorem `stage3_radius`: explicit-radius guarantee

- **Goal.** An explicit range of $s$ on which the targeted step wins.
- **Strategy.** Sandwich: true difference $\ge\underline C_1-\overline C_0$ (link 5). Then bound that
  difference below by a polynomial in $s$.
- **Move 1: back to rays.** Under admissibility, the certificate matrices are positive definite, so their sets
  are star-shaped. Each mass is then $\langle\varphi(Q)\rangle$, where $\varphi(Q)=F(\sqrt{h/Q})$ and
  $Q=q-sa_i+s^2k_i\pm\text{tail}$.
- **Move 2: one-variable Taylor.** $-\varphi'(q)=w$, so the first-order term is $s\,w\,a_i$, which aggregates
  to $s\dot c_i$. This is the same rate as link 3: the certificate loses nothing at first order.
- **Move 3: why admissibility, and why the odd annulus.** The Lagrange remainder needs a bound on $\varphi''$
  over every $Q$ the step can reach, and $|Q-q|\le s\Lambda_i$. Requiring $s_{\max}\Lambda_i\le q/2$ keeps
  $Q\in[q/2,3q/2]$. That does two things:
  - **It keeps every certificate matrix positive definite.** The sets stay star-shaped, so move 1 applies.
  - **It confines $R=\sqrt{h/Q}$ to the compact annulus $[\sqrt{2/3},\sqrt2]\,\bar\varsigma$.** The suprema of
    $|\varphi''|$ and $|\varphi'''|$ are then finite.

  For Gaussian (Rayleigh) radii, $\varphi$ does **not** blow up as $Q\to0$. Only heavy-tailed radial laws need
  this for the bound (correction from W3-T3). The ½ is a convenience: any fixed fraction below 1 works, with
  different constants.
- **Move 4: collect the $s^2$ terms.** They are $w\,k_i$ (signed), the tail $w\,T_is^3\le s^2s_{\max}T_i$, and
  the remainder $\tfrac12\Phi_2\Lambda_i^2s^2$. Subtracting the arms with worst-case signs gives $\Xi_2$, and
  $s<(\dot c_1-\dot c_0)/\Xi_2$.
- **Move 5: refinement.** Expand to third order so that the exact second-order coefficient $\chi_2$ keeps its
  sign, and worst-case only the $s^3$ terms ($\Xi_3$). $s_\star$ is the positive root of a quadratic, written as
  $2\Delta/(\chi_2+\sqrt{\chi_2^2+4\Xi_3\Delta})$. This form is **valid** for either sign of $\chi_2$, but it
  avoids cancellation only when $\chi_2\ge0$. For $\chi_2<0$ the textbook form
  $(-\chi_2+\sqrt{\cdot})/(2\Xi_3)$ is the accurate one, and the engine branches on the sign (correction from
  W3-T3).
- **Move 6: existence.** Continuous functions on the compact set $\Theta\times\mathbb S^{n-1}$ give finite
  constants and $q$ bounded below, so an admissible $s_{\max}>0$ exists. Berge's maximum theorem makes the
  suprema $\Phi_2$ and $\Phi_3$ continuous. Tonelli's theorem integrates the pointwise bounds.
- **Honest numbers.** $s_\star$ is a median 0.20–0.25 of the certificate's own limit, and 1–2% of the length at
  which the true advantage ends.

### Link 7 · Corollary `stage3_structural`: the headline

Compose link 4, a lower bound on $\Delta=\dot c_1-\dot c_0$, with link 6, where $s_\star$ increases in
$\Delta$. If also $\dot c_1>0$ (link 4(ii)), the targeted step beats the parent as well.

## 3. Toolbox lessons

Each lesson covers only the tool's use here. Where an existing station already teaches a tool, the lesson
recalls the statement and links to it: Rayleigh quotient in `lyapunov-functions`, $\preceq$ in
`lyapunov-equation` and `contraction-metrics`, Cauchy–Schwarz in Part 17. The atlas has **no** lesson on
dominated convergence, Fubini/Tonelli, coarea, polar coordinates, the Leibniz rule, Lagrange remainders or the
spectral absolute value.

| Station | Exact content used | Picture | Used by |
|---|---|---|---|
| `tool-arrows` | Matrices as arrows; Frobenius inner product and norm; projection; Cauchy–Schwarz; polarization for unit vectors; chord $=2\sin(\varphi/2)$; a weighted average is no farther than the farthest point | Two draggable unit vectors, their chord and projections | Links 1, 2, 4 |
| `tool-matrix-gradient` | Gradient with respect to a matrix; directional derivative; chain rule; gradient of a fixed-weight sum | Cost surface over the gain plane, with its gradient arrow | Links 1, 2, 3 |
| `tool-probability` | Law as mass; CDF and density; expectation; conditioning on an event; mixtures; density of a function of a random variable (1D change of variables) | Mass on a line, its CDF, sliding a window | Links 2, 3 |
| `tool-polar` | Rays and homogeneity; star-shaped sets; mass of a star-shaped set = average over directions of the radial CDF | Ellipse cut into rays, each with a radial density | Links 3, 6 |
| `tool-integrals` | Leibniz rule for a moving upper limit; when $\nabla$ passes inside an integral (continuity on a compact set; dominated convergence as the general version); Fubini/Tonelli; two continuous densities of one measure are equal | Area under a curve with a moving edge | Links 2, 3, 6 |
| `tool-coarea` | 1D: mass in a cost window = sum over roots of density/$\lvert J'\rvert$; general form with level-set "area" (Hausdorff measure) | A curve $J(\theta)$, a window $[\tau,\tau+d\tau]$ and its preimages | Link 3 (edge form) |
| `tool-taylor` | Taylor polynomial with Lagrange remainder; a derivative bound **over an interval**; why the interval matters; the root of a quadratic is monotone in its constant term | Function, its Taylor polynomials, the remainder band | Links 5, 6, 7 |
| `tool-matrix-order` | Symmetric matrices; spectral theorem; quadratic forms drawn as polar curves $\hat x^\top M\hat x$; Loewner order ("one curve below the other at every angle"); $\lvert V\rvert$; congruence preserves order; operator norm | Polar curves of 2×2 symmetric matrices | Link 5 |
| `tool-compactness` | Continuous functions on compact sets attain their extremes; Berge's maximum theorem in plain words | A moving interval and its maximum | Link 6 |

## 4. Stations and route

`kind = "result"` stations carry the Card schema (statement, intuition, assumptions, proof, uses) and the
sources `kind = "personal note"`, `review = "pending"`, with locators pointing to the report label and the note
section.

| # | Station | Kind | Teaches | Figures |
|---|---|---|---|---|
| A1 | `t3-question` | concept, **Story** | The question, the precise headline, the chain map, what is proved and what is sketched | Story scene `coverage` |
| A2 | `t3-setting` | concept | Plants, gain, start; $W$, $P_H$ by recursion; $J=x^\top P_Hx$ on the running example | `cov-setting` |
| A3 | `t3-acceptance` | concept | Acceptable set, coverage, the edge; three different boundaries: stabilizing gains, the Stage 2 guard, acceptance | `ray-cost`, `three-boundaries` |
| A4 | `t3-arms` | concept | Background and band laws; the two arms; why equal length; the Stage 2 counterexample as motivation | `turn-mixer` (intro mode) |
| B | the nine `tool-*` stations | concept | §3 | as listed in §3 |
| L1 | `t3-turn` | result | Link 1 | `turn-mixer`, `polarization` |
| L2 | `t3-band` | result | Link 2 | `ramp`, `band-slices` |
| L3 | `t3-edge` | result | Link 3, ray form | `edge-sweep` |
| L3b | `t3-edge-parameter` | result, optional | Edge form; flat edge points dominate; marked as a sketch | `edge-parameter`, `coarea-1d` |
| L4 | `t3-rate` | result | Link 4 (i) and (ii) | `rate-bound` |
| L5 | `t3-intervals` | result | Link 5 | `loewner-polar`, `interval-recursion`, `certificate-ellipses` |
| L6 | `t3-radius` | result | Link 6, including the per-direction constants | `phi-ray`, `radius-race`, `quadratic-root` |
| L7 | `t3-structural` | result, **destination** | Link 7 and Remark `stage3_scope` | `radius-race` (structural mode) |
| D1 | `t3-limits` | concept | Non-examples and what is not claimed: no turn, the two-reset reversal, unequal steps, fixed reset/grids, archived steps, conservatism | `failure-gallery`, `targeting-odds` |
| D2 | `t3-grid-certificates` | concept, optional | T9–T13 on finite grids; 182 of 265 joint wins recognized | reuse `certificate-ellipses` |

**Route.** Add a destination `read-stage3-headline` → `t3-structural` in an overlay `routes.toml`, with
`required` links along links 1–7 and the toolbox. L3b and D2 are `optional`, and D1 is `illustrative`.
Where it fits, link into the public Part 15 stations as `motivation`, e.g. Lyapunov functions for the guard.

**Each result's Textbook follows the atlas-writing sequence:**

1. The question.
2. Objects, recalled.
3. Why the statement looks like this (§2).
4. Statement.
5. Worked example on the pinned family.
6. Interactive figure.
7. A non-example.
8. Assumptions and where they enter.
9. Status: proved in a note / sketch / checked numerically. These are kept separate, as the atlas does.
10. Exercises with worked answers.

## 5. Running example and engine

**Choice of example.** Use $n=2$ states and $m=1$ input, so the gain $K\in\mathbb R^{1\times2}$ is a **plane**.
Then every gradient $g_z$, the means $b$, $D_0$, $D_1$, $\bar g_h$, and the turn are drawable arrows, and every
acceptable set is an ellipse in the reset plane.

- **Plant.** A scalar perturbation $\theta$ (for example, the mass of a discretized double integrator,
  $\theta$ uniform on an interval), so the edge form is a finite sum.
- **Costs.** $Q=I$, $R>0$, $H\approx4$–6.
- **Start states.** An isotropic Gaussian, so the radius is Rayleigh with
  $F(\varsigma)=1-e^{-\varsigma^2/2\sigma^2}$, and $f$, $f'$, $f''$ are in closed form. Coverage per plant is
  then $\langle1-\exp(-h/(2\sigma^2q_\theta(\hat x)))\rangle$, which needs only 2D quadrature over $(\theta,\text{angle})$.

Pin the parameters by a search with **declared criteria**: a visible turn (≥15°), $M_\lambda>\epsilon_B$, a
plottable $s_\star$, and a variant with boundary–bulk conflict ($\dot c_0<0$). Record those criteria. This is
the atlas's "story shows a clear run, the Lab shows the odds". To show the odds, `targeting-odds` reports the
same quantities over 20 seeded random families, and states how often the hypotheses hold.

**Secondary fixtures:**

- the 18 Nov three-plant example ($K\in\mathbb R^{2}$ again);
- the two-reset reversal;
- the Stage 2 counterexample.

**Engine `coverage.js`.** DOM-free and deterministic, loadable in Node for tests. It computes:

- $P_H$, $g_z$ (exactly, through $S_{j1}$ along the basis directions);
- coverage, $f_J(h)$, $\bar g_h$ (ray form) and the edge-form roots;
- the band, $b$, $D_i$, $M_\lambda$, $\epsilon_B$ and $\dot c_i$;
- the link 5 recursion, with the 2×2 spectral absolute value in closed form;
- all per-direction constants, $\Xi_2$, $\chi_2$, $\Xi_3$, $s_{\max}$ and $s_\star$;
- the true coverage difference along $s$.

**Tests:**

- $\nabla C$ and $f_J(h)$ against central finite differences;
- coverage against seeded Monte Carlo, with a confidence interval;
- edge form against ray form;
- the turn identity to $10^{-12}$;
- the link 5 bracket on random $\Delta$, using the eigenvalues of $\mathcal R\mp Z$;
- link 6's inequalities at sampled $s\le\min(s_{\max},s_\star)$ on the pinned and the 20 seeded families;
- parity with `scripts/t3_targeting_certificate_audit.py::quadratic_model` on an exported fixture.

**Report the quadrature error** next to every "guaranteed" number.

## 6. Figures

About 20 `{{demo}}` modules, all reading the engine, so that every number in the walkthrough is computed rather
than typed.

**Shared visual vocabulary:**

- one color for the background arm and one for the targeted arm;
- a band color and an edge color;
- accepted and rejected marks.

Add these as tokens in `app/css/tokens.css` (via the overlay CSS), and run the palette validator for both themes.

| Figure | You can | It shows |
|---|---|---|
| `cov-setting` | Drag $K$ in the gain plane; slide $\theta$ | Ellipses morph, starts change status, coverage updates |
| `ray-cost` | Pick a direction | $J=\varsigma^2q$, the threshold radius, the radial density, and coverage along one ray |
| `three-boundaries` | Toggle the layers | Stabilizing gains vs. the guard vs. acceptance; accepted-but-unstable and stable-but-rejected cases |
| `turn-mixer` | Slide $\lambda$ | Sample gradients, $D_0$, $-b$, $D_\lambda$ moving between them, unit circle, chord, $\bar a_1-\bar a_0=M_\lambda\lVert\text{turn}\rVert$ |
| `polarization` | Drag two unit vectors | Both projections onto the chord are $\pm\tfrac12$ chord² |
| `ramp` | Slide $w$ | Step vs. ramp, $\psi'_w=1/(2w)$ on the band, which samples contribute |
| `band-slices` | Slide $w$ | $f_J$, the band, the level means $\bar g_\tau$, their average $b$, $\bar g_h$, $\epsilon_B$ |
| `edge-sweep` | Shrink $s$ | Gained and lost slivers at the boundary; $\Delta C/s\to\dot c$; a polar "rose" of per-direction $w\,a$ |
| `edge-parameter` | Pick a start | The $(\theta,\varsigma)$ plane, edge points, weights $p/\lvert\partial_\theta J\rvert$; flat cost dominates |
| `coarea-1d` | Move a cost window | Its preimage widths $d\tau/\lvert J'\rvert$ |
| `rate-bound` | Slide $\lambda$ | $\bar g_h$, $b$ with the $\epsilon_B$ disk, the bound, the conflict threshold |
| `taylor-1d` | Change the order and interval | Taylor polynomials, the Lagrange remainder band |
| `loewner-polar` | Edit 2×2 matrices | Polar curves, order, $\lvert V\rvert$, congruence |
| `interval-recursion` | Step $j=0\ldots H$; change $s$ | $Z_j$ between $\pm\mathcal R_j$; true cost vs. linear vs. quadratic vs. bracket |
| `certificate-ellipses` | Change $s$ | The true new ellipse between the $\mathcal U$ and $\mathcal L$ ellipses; the masses |
| `phi-ray` | Change $s$ | $\varphi(Q)$, the reachable $Q$ range, the annulus, the remainder bound |
| `radius-race` | Change $\lambda$, $w$, family | True difference, certificate difference, 2nd- and 3rd-order bounds on a log $s$ axis; $s_\star$, $s_{\max}$, $s_{\rm cert}$, end of the true advantage |
| `quadratic-root` | Change $\Delta$ | The parabola $\Xi_3s^2+\chi_2s-\Delta$ and its root |
| `targeting-odds` | Change the seed range | Over 20 families: how often $M_\lambda>\epsilon_B$, $s_\star/s_{\rm cert}$, $s_\star$ vs. the end of the advantage |
| `failure-gallery` | Pick a case | No turn, reversal, unequal steps, fixed reset (coverage flat in $K$) |

## 7. Story

The story belongs to `t3-question`. Its scene, `coverage`, has three panels: a parameter strip, the reset plane,
and the gain plane. Every number comes from the pinned example.

1. One controller, a family of perturbed plants, random starts; the coverage number.
2. One plant's acceptable ellipse; its boundary is the acceptance edge, which is not stability.
3. Training samples: background vs. the band.
4. Their gradients as arrows in the gain plane; the two means.
5. Mixing: $D_1$ lies between $D_0$ and $-b$; the turn.
6. A small step each way: only boundary slivers change status.
7. Rates: $\dot c_0$, $\dot c_1$; the rose of edge contributions.
8. Finite steps: the race plot, with $s_\star$ marked.
9. Where it breaks: switch to the reversal or no-turn family.

## 8. How it plugs into rl_atlas

**Reused unchanged:**

- the Markdown/TOML entry compiler (`compile_entry`);
- Textbook numbering, `\ref`, `::: theorem/lemma/proof/example/question` blocks;
- `{{demo}}` lines;
- result-card validation and provenance chips;
- routes and the route view;
- hover terms, the Symbols page and `Ctrl K` search;
- the proof-progress checkbox;
- the course build and its private/public separation;
- KaTeX.

**New, generic and public** (small; with invented fixtures, as M17 did):

- **`build.py` overlay.** `--course DIR` reads an optional `overlay` path from `course.toml`, or `--overlay PATH`.
  The overlay supplies:
  - extra `[[part]]` and `rows` entries;
  - stations (`*.md`);
  - `routes.toml` and `notation.toml` additions;
  - `figures/*.js`, `scenes/*.js`, `lab/*.js` and `css/*.css`, injected after the public scripts, in the
    course bundle only.
- **Validation:**
  - no ID collisions with public stations;
  - public content may not reference overlay IDs;
  - the overlay's frozen source hashes are checked;
  - the public `rl_atlas.html` must contain no overlay string.
- **Map.** Check whether `map.js` handles a fourth row. If not, show the part in the course view and the route
  view only.
- **Browser check.** Extend `tools/control-course-check.js`, or add `tools/overlay-check.js`. Cover both themes,
  mobile and desktop, math rendering, figures without page errors, and exact agreement between the Node and
  browser engines.

**Private, in `ese6180/atlas-overlay/` (this repository):** the stations, the Stage 3 figures and scene,
`coverage.js` and its tests, the pinned-example fingerprints, the source snapshot, and the review evidence.

**Building on Windows.** The documented commands run in PowerShell. Either pass the overlay as a
`\\wsl.localhost\…` path, or run `python3 build.py --course …` inside WSL. Standard-library Python works on
both; Node 22 or later is needed for the tests.

## 9. Audit items found while reading (resolve in Phase 0)

1. **Sign in the wording.** "$M_\lambda$ is the component of the band mean gradient along the unit turn
   direction" should say $-b$: with descent directions, $\bar a_1-\bar a_0=\langle-b,\hat D_1-\hat D_0\rangle$.
   The notes use gradient directions, where it is $\langle b,n\rangle$. The formulas are correct; only the
   sentence is off.
2. **Symbol collisions** that will confuse a beginner:
   - $w$: band half-width vs. threshold weight;
   - $R$: input weight vs. the radius $\sqrt{h/Q}$, vs. $\mathcal R$;
   - $\lambda$: mixture weight vs. $\lambda_{\mathcal X}$;
   - $q$: training law vs. $q_\theta(\hat x)$;
   - $Q$: state weight vs. the argument of $\varphi$;
   - $p$: parameter dimension vs. density;
   - $\Phi_0,\Phi_1$ (arm aggregates) vs. $\Phi_2,\Phi_3$ (pointwise suprema);
   - $b$: band mean vs. Stage 1's $b$ and $b_J$;
   - $M_\lambda$ vs. $M_K$;
   - $s$ vs. $s_P$ and $s_0$;
   - $c$ vs. $c_\theta$ and $c_A$;
   - $T_i$ vs. $\mathcal T_i$.
3. **The band's domain.** Definition `stage2_training_law` puts $\mathcal B_K(w)$ on a finite grid. Lemma
   `stage3_band`(ii) uses $q_{\rm base}=\mu$, which is continuous. State the band for a general law.
4. **Proof status.**
   - The report says links 1, 4, 5 and 6 have complete proofs in the notes. No one has independently checked
     them; that check is Phase 0.
   - The edge form has an unwritten sufficient condition for [Edge regular].
   - The report's domain uses a direction law and a radial density, which is more general than the notes'
     Euclidean densities. Confirm that the "[Radial]" generalization in the explicit-radius note §4 covers
     direction grids.
5. **"$-\chi_2$ is the exact second-order coefficient."** Check the sign, and locate its proof (explicit-radius
   note, Theorem 2).
6. **$\Phi_2$ and $\Phi_3$ are grid suprema with a 1% margin.** The computed $s_\star$ is therefore numerical,
   not rigorous. Either bound the suprema rigorously (for the Rayleigh case, possibly in closed form) or label
   the number as numerical everywhere.
7. **$s_{\max}$ appears on both sides of admissibility,** through $T_i$ and $\gamma_i$. Explain the
   monotonicity that makes the admissible set an interval.
8. **Literature check.** The ray and edge forms resemble known gradient formulas for probability functions.
   Candidates to check: Uryasev's work on derivatives of probability functions, and Kibzun & Kan. The
   walkthrough claims no novelty until this check is done.

## 10. Phases and acceptance

This follows the atlas-writing skill and its multi-agent workflow, with one change to the audience: the skill
assumes elementary probability, and here even that is refreshed from scratch. An independent mathematical
review matters most, because the reader cannot yet check the proofs themselves.

| Phase | Work | Gate |
|---|---|---|
| 0 | Decisions (§1); commit and hash the sources; audit every statement against its proof (§9); route contract: stations, objectives, reader tasks, notation dictionary, pinned-example criteria | No station may teach a statement that has an open critical audit finding |
| 1 | Overlay mechanism and its fixture tests; `coverage.js` and its tests; pinned-example search with recorded criteria | Public build unchanged apart from the mechanism code; all engine checks pass |
| 2 | **Pilot:** `t3-setting`, `t3-acceptance`, `tool-arrows`, `t3-turn`, `t3-edge` and their figures; beginner review and mathematical review; **the author reads the pilot** | Reader tasks 2–4 completed by the author; findings folded back into the workflow |
| 3 | The remaining toolbox; `t3-band`, `t3-rate`, `t3-edge-parameter` | Both reviews pass |
| 4 | `t3-intervals`, `t3-radius`, `t3-structural`, `t3-limits`, optional `t3-grid-certificates` | Reader tasks 5–8; engine reproduces the report's validity checks |
| 5 | Story, destination route, `targeting-odds` | Story numbers match the engine fingerprints |
| 6 | Integration: public and course builds, `node --test`, the overlay browser check in Chrome and Edge (both themes, both sizes); evidence in `atlas-overlay/review.md` | Every task in §0 passes; limits recorded |

**Evidence stays separate.** Agent review is not a study with readers. A passing test is not a proof check.
"Proved in the notes" is not "proof-checked".

## 11. Risks

- **Teaching unverified mathematics.** Mitigated by Phase 0, status chips and `review = "pending"`.
- **A cherry-picked example.** Mitigated by declared selection criteria, `targeting-odds` over seeded families,
  and reporting how often the hypotheses fail.
- **Numerical "guarantees".** Mitigated by reported quadrature error and labelled numerical suprema (§9.6).
- **Drift as the report changes.** Mitigated by frozen hashes and a build warning.
- **Infrastructure creep.** Keep the overlay to the list in §8. Add a full Targeting Lab page only if the
  figures leave a real gap.
