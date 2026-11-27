+++
summary = "What the Stage 3 headline does not claim. It is about one update from a common parent, at equal step lengths, for a continuous reference law whose start radius has a density; fixed-radius starts and finite grids get no gradient, and the fixed-reset case is open. Its radius is numerical unless computed rigorously, it is small, and the recorded studies' steps lie far beyond it. Each non-example violates a named hypothesis, and the hypotheses hold in a minority of searched or random families."
prereqs = ["t3-structural"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: Remark stage3_scope (tightness, unequal lengths, the fixed reset) and the paragraph 'Status and evidence'", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Remark stage3_scope and 'Status and evidence' (sha256 22ac7cc1)", review = "pending" },
  { text = "Explicit-radius note: 'What the theorem does and does not give', the conservatism of the radius, the lognormal-radius check of the archived steps, and the circle and grid case", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-theorem.md, §4 'Generalization: only the reset scale needs a density' (the archived check), §5, §6 'How conservative the radius is', §7 (sha256 f385bce0)", review = "pending" },
  { text = "Circle companion: Theorem C for uniform unit-circle resets, the archived Figure 1(c) families, and the follow-up at the archived step pairs (0 of 57 a priori, 21 certified, 35 true wins)", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-circle.md, 'Archived Figure 1(c) families' and 'Follow-up: plant splitting, unequal steps and a third-order term' (sha256 ed272a99)", review = "pending" },
  { text = "Q&A part 2: why there cannot be an unconditional ordering, what not to claim, which parts are continuous, and what the earlier numerical tests still show", kind = "personal note", locator = "discussions/q_and_a_2.md, 'Why there cannot be an unconditional ordering', 'What not to claim', 'Does making only the reset continuous make sense?', 'Does this make the earlier numerical tests useless?' (sha256 c275e741)", review = "pending" },
  { text = "Analytic toy family: symmetric families have collinear gradients, so targeting can fix the sign of an update but cannot turn it", kind = "personal note", locator = "discussions/2026-11-19-analytic-toy-family.md, short answer 3 and §2.7 (sha256 98b8652c)", review = "pending" },
  { text = "Independent agent audits: evidence provenance, censoring and generator dependence (B3); numerical versus rigorous radii (B4); unequal lengths and the unproved fixed-reset gradient (B12, F4); the hypothesis f_J(h) > 0 (F2)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, B3, B4, B12; atlas-overlay/audit/links-1-4.md, F2, F4", review = "pending" },
  { text = "The declared example search (1,536 candidates) with its criteria, shares and amendment", kind = "personal note", locator = "atlas-overlay/examples/pinned.json (criteria, fractions, amendment) and examples/search-log.json; route-contract.md, 'How typical these are'", review = "pending" },
  { text = "The seeded random families of the figure targeting-odds (seeds 20261124–20261223) and the gallery's numbers, recomputed by the engine and fingerprinted", kind = "personal note", locator = "atlas-overlay/figures/t3-limits.js (RL.toolbox.limits) and tests/limits-odds.test.js (W5-S)", review = "pending" },
]
+++

## Textbook

### The question {#question}

[[t3-structural]] proved the Stage 3 headline: under stated hypotheses, one targeted training step beats one background step, and possibly the parent, for every step below an explicit radius. A theorem is as useful as its hypotheses are understood. This station asks the opposite question:

**What does the headline not say, and what happens when each of its hypotheses fails?**

The answers matter for the report. The report's own "Status and evidence" paragraph concludes that the result "should be presented as the mechanism, plus an explicit small-step guarantee", and "not as a certificate for the recorded steps". This station explains each part of that sentence, with the numbers behind it. It also gives the odds: how often the hypotheses hold in the declared example search and in seeded random families.

### The headline, recalled {#recall}

From [[t3-structural]]. In the domain of Theorem `stage3_radius` (compact $\Theta$, continuous $A$ and $B$, $P_H\succ0$, starts $x=\varsigma\hat x$ whose radius has a $C^2$ density on the threshold annulus, a start law independent of the gain) and the setting of Corollary `stage3_rate` (band frozen at $K$, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$): if $f_J(h)>0$, $\hat D_1\ne\hat D_0$ and $M_\lambda>\epsilon_B$, then
$$C(K+s\hat D_1)>C(K+s\hat D_0)$$
for every $0<s\le s_{\max}$ with $s<s_\star(L)$, where $L=f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$ and $s_\star(L)$ is the positive root of $\Xi_3s^2+\chi_2s-L$. If also $\dot c_1>0$, the targeted step beats $C(K)$ too, below a second root $s_\star^{\rm par}$.

The symbols: $\hat D_0,\hat D_1$ are the background and targeted unit descent directions, $M_\lambda$ is the component of $-b$ along the unit turn ([[t3-turn]]), $\epsilon_B=\|b-\bar g_h\|$ is the band error ([[t3-band]]), $f_J(h)$ is the density of the cost at the threshold ([[t3-edge]]), and $s_{\max}$, $\chi_2$, $\Xi_3$ are the admissible radius and the constants of [[t3-radius]].

### What the results do not say {#not-said}

**1. Nothing about several rounds.** The statement compares two steps from **one common parent** $K$. After one step the arms sit at different gains, the bands differ, and the next comparison starts from two parents. No result in the chain says that targeting stays ahead over rounds, or that its advantage accumulates.

**2. Equal step lengths only.** Both arms move by the same Frobenius length $s$. In Stage 2 the step length is set by a safety guard, and when the guard binds it depends only on the direction, which motivates the comparison ([[t3-arms]]). But the arms' own line searches can give lengths $s_0\ne s_1$. Each arm's bound holds separately, so the first-order comparison becomes $s_1\dot c_1-s_0\dot c_0$, and **a longer background step can overturn a better direction** (Remark `stage3_scope`; the per-arm bounds appear in the notes, Theorem 1 and its parent version, and the audit re-derived the claim, B12). In E1, $\dot c_1/\dot c_0=1.4229$: a background step only $42\%$ longer cancels the targeted direction's first-order advantage (panel 5 of the gallery).

**3. A continuous reference law, with a density for the start radius.** The coverage gradient, and with it every rate, exists because each ray's threshold radius $\bar\varsigma$ moves continuously with $K$ and the radius has a density there ([[t3-edge]]). Two common designs fall outside.

- **Finite grids and fixed-radius starts.** If the start radius is fixed and the law is finite, coverage is a fraction of finitely many conditions. It is piecewise constant in $K$: its gradient is $0$ between jumps and undefined at them. $f_J(h)=0$, $\bar g_h$ and $\epsilon_B$ do not exist, and the headline does not apply. (Finite **plant** laws are fine, and so is a finite grid of **directions**, as long as the radius is random: [[t3-radius]].)
- **A fixed start radius with a continuous plant law: open.** With a fixed radius, any smoothness has to come from $\theta$. It needs conditions on how the cost depends on $\theta$, and it can fail without them. The nearest proved result, the edge form of [[t3-edge-parameter]], assumes $A$ and $B$ continuously differentiable in $\theta$, a continuous joint density $\rho$ on a **conic** base measure, and, for almost every direction, a critical set $\{\theta:\nabla_\theta\hat J_\theta(\hat x)=0\}$ of volume zero. A fixed radius has no conic base measure, so even those hypotheses do not hold here; Q&A part 2 suggests $\partial_\theta J\ne0$ at the edge as the condition to aim for. A counterexample is the flat-stretch family of panel 7, with the radius fixed at $1.3537$ (panel 6's) and the single direction $(1,0)$. Along that family's own background direction, the direction's coverage drops from $0.350$ to $0$ at $s\approx2.18874$: the whole stretch $[0.5,\ 1.2]$, $35\%$ of the plant mass, crosses the threshold at once (math review M5; rechecked with the engine's `edge().coverage`). So the plants do not supply smoothness automatically. The report's Remark `stage3_scope` says that the edge equation "still gives the gradient". **That claim is unproved.** The report's proof of the edge form matches it to the ray density, and with a fixed radius there is no ray density (audits F4 and B12). An explicit radius would also need a lower bound on $\|\nabla_\theta J\|$ near the edge and the curvature of $J$ in $\theta$, both of which degenerate at stationary perturbations. **This case is open**, and the walkthrough does not attack it.

The recorded studies evaluate on a fixed-radius circle grid, so they fall under the first bullet.

**4. A computed radius is numerical, unless the rigorous route is used.** The theorem is a proof; a number $s_\star$ computed from it is not, unless every ingredient carries an error bound (audit B4). The engine computes the per-ray suprema exactly for Gaussian starts, but averages over plants and directions by quadrature, without an error bound, checks admissibility on a dense but finite set of plants and directions, and uses float64 arithmetic. Strictly, its $s_\star$ is the radius of its quadrature law, which is itself a finite law the theorem covers. Auditor B implemented a rigorous route for Gaussian starts (interval arithmetic, exact suprema, a midpoint rule with its error term); it lost $0$–$1.5\%$ of $s_\star$ on test families, and nobody has extended it to a continuous plant law ([[t3-radius]], numerical versus rigorous).

A concrete case of why the label matters: the engine first checked admissibility only at its $32$ quadrature plants. Admissibility binds at the end of the plant range, which is not a node, so for the continuous law E1c's guaranteed radius is $7\%$ shorter than first computed: $0.0585$, not $0.0632$ (found by the `t3-radius` writer, corrected in the engine on 24 November). The error estimate the engine reported at the time was too small to reveal it.

**5. The radius is small.** Two reference lengths measure it: $s_{\rm cert}$, where the certificate itself stops certifying, and $s_{\rm end}$, where the true advantage ends. The ratios depend on the family generator, so each is quoted with its scope (audit B3).

- **The chosen examples** (engine): E1's guarantee is $0.393$ of $s_{\rm cert}$ and $0.294$ of $s_{\rm end}$, but E1 was **ranked** by the second ratio, so it is selected, not typical. E1c's guarantee, where $s_{\max}$ binds, is $0.084$ of $s_{\rm cert}$ and $0.0026$ of $s_{\rm end}$.
- **The $100$ seeded random families of \ref{odds}** (engine): over the $70$ with $\dot c_1>\dot c_0$, $s_\star/s_{\rm cert}$ has median $0.237$ (quartiles $0.178$ and $0.295$), and $s_\star/s_{\rm end}$ has median $0.80\%$, ranging from $0.0022\%$ to $19\%$; one family's advantage outlasted the scan.
- **The notes' families:** $s_\star/s_{\rm cert}$ a median $0.19$–$0.25$, and $0.9$–$1.4\%$ of $s_{\rm end}$. For $n=2$ ($1.4\%$) the $41$ of $187$ families whose advantage outlasted the scan were left out, which biases that share upward; the notes give no censoring count for $n=3$ ($0.9\%$).
- **The audit's four generators:** $0.24$–$0.29$ of $s_{\rm cert}$; of $s_{\rm end}$, $3.1$–$5.8\%$ with censored families left out and $1.7$–$5.1\%$ with them counted at their bound.

The ratio to the certificate's own limit is fairly stable, about a fifth to a quarter. The share of the advantage's range is not: "one to two percent" is a fact about one generator. Most of the gap lies inside the certificate, which stops long before the truth ($s_{\rm cert}/s_{\rm end}$ has median $0.039$ on the seeded families), because the interval tail of [[t3-intervals]] is an absolute value charged to both arms. What is **not** lost is the first order: the certificate's first-order term is exactly $s\,\Delta\dot c$, the true one (Remark `stage3_scope`, tightness).

**6. The recorded studies' steps lie far beyond any such radius.** These counts come from the **circle companion**, the circle-law analogue of the theorem (its Theorem C and a follow-up), **not** from Theorem `stage3_radius`, which does not cover the circle (audit B3).

- On the $57$ nonzero first-round step pairs of the archived Figure 1(c) families, evaluated at the actual (unequal) step lengths, **no a priori bound of this kind was positive: $0$ of $57$**.
- Under the continuous circle law, the exact model-based certificate passed in $21$ of them, and the true advantage held in $35$.
- The steps are not local: they move an eigenvalue of a plant's cost matrix by a median two thirds of its gap to $h$, and by more than the gap in a quarter of the interior plant–arm pairs.
- The explicit-radius note's own check, with a lognormal start radius in place of the circle, also found $0$ of $57$. There the certificate passed in $18$ or $9$ pairs and the true advantage held in $41$ or $36$ ($\sigma=0.1$ or $0.25$); the worst-case third-order remainder was a median $70$–$100$ times the first-order advantage.

So the archives say something, but not what the headline says. "Targeting often wins" survives a change of reference law ($35$, $41$, $36$ true wins of $57$). That is an empirical pattern, not an instance of the theorem.

**7. $\epsilon_B$ has not been measured on the archives.** The structural hypothesis $M_\lambda>\epsilon_B$ needs the threshold mean $\bar g_h$, which needs a reference law with $f_J(h)>0$. The studies' grid law has none. Nobody has computed $M_\lambda$ and $\epsilon_B$ for the archived updates under a continuous law, so there is no evidence either way that the hypothesis held in the studies.

**8. A failed hypothesis does not mean that targeting loses.** Every hypothesis is sufficient, not necessary. In the seeded families, $43$ of the $70$ families with $\dot c_1>\dot c_0$ have $M_\lambda\le\epsilon_B$. Over the declared search, $577$ of the $1{,}278$ candidates with a nonempty band and $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$ ($28$ had an empty band) ([[t3-rate]]). Beyond the radius, the true advantage often lasts much longer (E1: $s_{\rm end}=0.975$ against a guarantee of $0.286$).

**9. There is no unconditional ordering.** Some hypothesis linking the band to the threshold is unavoidable. The two-reset example E3 has equal step lengths, both arms lower both starts' costs, and the background step still wins, because the band holds only the start that is already accepted (Q&A part 2; panel 3). Any a priori claim needs a hypothesis that E3 fails; $M_\lambda>\epsilon_B$ is one.

### The non-examples {#gallery}

Each panel below is one non-example, computed by the engine, with the hypothesis it violates. Panels 1 and 2 share one picture: the unit directions $\hat D_0$ (gray) and $\hat D_1$ (green) with the turn between them (pink), and two bars on one scale, $M_\lambda$ against $\epsilon_B$.

::: figure {#fig-gallery}
{{failure-gallery}}
Seven non-examples. **1. E5** (three scalar plants, a second input the plants ignore): every gradient lies on the $k_1$ axis, and $D_0$ and $-b$ point the same way, so $\hat D_1=\hat D_0$ for every $\lambda$, and the two steps are the same step. **2. E5 at the low threshold**: the band points against the background mean, so above $\lambda^\ast=0.5945$ the step reverses direction, a $180^\circ$ turn with $M_\lambda=\|b\|=0.2230$; but $\epsilon_B=0.2696$ is larger, and targeting loses, with the rate bound exact. Slide $\lambda$ across $\lambda^\ast$. **3. E3**, an outcome reversal: coverage of both arms against the step length; gray is the background step, green the targeted one. In the shaded window the background step has already accepted the rejected start and the targeted one has not. **4. E4**: the two plants' costs against the scalar gain, with the threshold dashed; filled dots are accepted, hollow rejected. **5. Unequal steps on E1**: the true difference $C(K+s\hat D_1)-C(K+\alpha s\hat D_0)$; dashed, $\alpha=1$; solid, the chosen $\alpha$ (pink once $\alpha>\alpha^\ast$). **6. Fixed start radius**: E1's gain and arms with the radius fixed at the Rayleigh $0.6$-quantile; solid staircases for a finite law of $5$ plants $\times$ $12$ directions, dashed curves for E1's continuous plant law (edge form), smooth for these plants but not by any theorem. **7. A flat stretch**: the unit cost along one direction against the plant, for the family of [[t3-edge-parameter]] (solid) and E1 (dashed); shaded, the stretch where it does not depend on $\theta$.
:::

The same list in words, with the hypothesis each one violates:

- **No turn (E5).** *Violated:* $\hat D_1\ne\hat D_0$. Symmetric families have collinear gradients, so mixing can only keep the step's direction or reverse it, never turn it part of the way (the analytic toy note: targeting can fix the **sign** of an update but cannot **turn** it). In E5 at its default threshold $D_0$ and $-b$ point the same way, although the individual gradients have both signs, so the direction is kept: $M_\lambda=0$, $\dot c_0=\dot c_1=0.0376$.
- **Band error beats the pull (E5, low threshold, $\lambda>\lambda^\ast$).** *Violated:* $M_\lambda>\epsilon_B$, and nothing else: the plants, the starts (a Rayleigh radius with a random sign) and $f_J(h)>0$ are as required. The step reverses direction: a $180^\circ$ turn, $\|\hat D_1-\hat D_0\|=2$, with $M_\lambda=\|b\|=0.2230$, smaller than $\epsilon_B=0.2696$. $\dot c_0=0.0154>\dot c_1=-0.0154$. The only non-example inside the corollary's domain.
- **Two-reset reversal (E3).** *Violated:* in substance $M_\lambda>\epsilon_B$. The band holds only the start that is already accepted, so $b$ points the wrong way: with the rejected start's gradient standing in for $\bar g_h$, the band error is $\|g_{\rm rej}-b\|=1.5$ against $M_\lambda=0.634$. Formally $f_J(h)>0$ fails too (two fixed starts carry no density at the threshold), so $\epsilon_B$ itself is undefined, as [[t3-rate]] explains. The result is an outcome reversal, not a direction reversal: the background step wins. The background step crosses at $s=0.0464$, the targeted one only at $0.0624$ ([[t3-rate]]).
- **Stage 2 counterexample (E4).** *Violated:* $D_0\ne0$ (the two gradients cancel, so $\hat D_0$ and with it the turn are undefined; a scalar gain could at most reverse the step), the band law (the target is a hand-picked point mass), and $f_J(h)>0$ (a fixed start). A safe step serves the target and halves coverage, $1\to\tfrac12$ ([[t3-arms]], [[t3-turn]]).
- **Unequal steps (E1).** *Violated:* equal step lengths. With $s_0=\alpha s_1$, the first-order term is $s_1(\dot c_1-\alpha\dot c_0)$, negative for $\alpha>1.4229$; at $\alpha=1.6$ and $s=0.2$ the true difference is $-0.00096$.
- **Fixed start radius.** *Violated:* a radial density on the threshold annulus. On the finite law coverage moves in steps of $1/60$, with no gradient, and which arm is ahead flips at the grid's resolution; with E1's continuous plant law it is smooth here, but not by any theorem (item 3), and the explicit radius is open. The engine's radius code refuses: "fixed radius: no density on the threshold annulus".
- **Flat stretch.** *Violated:* the null critical set, a hypothesis of the **edge form** ([[t3-edge-parameter]]) only. The edge form's $f_J(h)$ misses $34\%$ of the mass at the threshold, the stretch's share; the ray form, which the headline uses, is unaffected. (In this family $M_\lambda<\epsilon_B$ anyway, so the headline makes no claim for it.)

### How typical the hypotheses are {#odds}

**In the declared example search.** The running examples were chosen by a declared search over a grid of double-integrator families ([[t3-setting]], `examples/pinned.json`): $1{,}536$ candidates (time step, mass range, drag, $R$, $H$, coverage target, $\lambda$ and eight random gains), at $16$ plant nodes $\times$ $64$ directions. The shares of candidates meeting each criterion:

- a turn of at least $15^\circ$: $9.1\%$;
- $M_\lambda>\epsilon_B$: $15.0\%$;
- $\dot c_1>\dot c_0$: $52.5\%$;
- a plottable $s_\star$ ($s_\star\ge0.005\,s_{\rm end}$): $21.3\%$, recorded with the engine's earlier, node-only admissibility check;
- conflict, $\dot c_0<0<\dot c_1$: $0.7\%$;
- the four main criteria together: $1.1\%$ ($17$ candidates; E1 is one);
- all five: $0.2\%$ ($3$ candidates; E1c is one, found only after the search was amended to rescan, with a $25\times$ larger cap, the $117$ candidates whose advantage outlasted the first cap).

**In seeded random families.** A second generator, with nothing chosen: the engine's `randomFamily`, run on every seed from $20261124$ to $20261223$. The sampling unit is one family.

::: figure {#fig-odds}
{{targeting-odds}}
One hundred seeded random families, computed in the page one at a time (about ten seconds; the panels fill in as the families arrive). **Bars:** the share of families meeting each hypothesis. **Histogram:** over the families with $\dot c_1>\dot c_0$, the ratio $s_\star/s_{\rm cert}$; the buttons switch to $s_\star/s_{\rm end}$ (log scale, families whose advantage outlasted the scan counted at the cap) or, over the families with $M_\lambda>\epsilon_B$, to $s_\star(L)/s_\star$, the cost of the structural reading. **Scatter:** each family with $\dot c_1>\dot c_0$ as a point, the end of the true advantage across and $s_\star$ up, both on log scales; dashed lines mark $s_\star=s_{\rm end}$, $10\%$, $1\%$ and $0.1\%$. Filled points have $M_\lambda>\epsilon_B$, hollow ones not; a triangle is a family whose advantage outlasted the cap $100(\|K\|_F+1)$. Click a point for its numbers. Every $s_\star$ is numerical.
:::

The results, once all $100$ families are in (engine; fingerprinted by `tests/limits-odds.test.js`):

- every family is in the domain (band nonempty, $D_0,D_1\ne0$, $f_J(h)>0$);
- a turn of at least $15^\circ$ in $4$; the median turn is only $2.1^\circ$ (largest $54^\circ$);
- $M_\lambda>\epsilon_B$ in $27$; $\dot c_1>\dot c_0$ in $70$; $\dot c_1>0$ in $98$; conflict in $1$;
- among the $70$ with $\dot c_1>\dot c_0$, $43$ have $M_\lambda\le\epsilon_B$, and admissibility binds ($s_{\max}<s_\star$) in none;
- the radius ratios are those of item 5 above; where $M_\lambda>\epsilon_B$, $s_\star(L)/s_\star$ has median $0.804$ (range $0.199$–$0.999$, $27$ families).

**What to take from the two generators.** The structural hypothesis holds in a minority of families: $15\%$ of the search, $27\%$ of the random families. The weaker hypothesis $\dot c_1>\dot c_0$ holds more often, $52.5\%$ and $70\%$. Large turns are rare in both. The numbers differ between generators, as the audit found for the radius ratios, and neither generator is a model of the studies. They show how far the headline's hypotheses are from automatic, not how often they would hold in practice.

### The three-way dictionary {#dictionary}

The walkthrough uses its own symbols where the report and the notes collide. Each line reads **walkthrough · report · notes**. In the notes column, the training laws, the band, the turn, $M_\lambda$, $\varepsilon$ and the threshold mean are the theorem-chain note's symbols; the step, the coefficients, the constants and the radii are the explicit-radius note's; $D_j$ is the chain note's T10.

- Perturbation and its dimension: $\theta\in\Theta\subset\mathbb R^{d_\theta}$ · report: $\theta$, dimension $p$ · notes: $\theta$.
- Joint density, base measure: $\rho(\theta,x)$, $\mathrm{vol}_{\mathcal X}$ · report: $p(\theta,x)$, $\lambda_{\mathcal X}$ · notes: not used.
- Cost of a condition: $J(z)=x^\top P_Hx$ · report: $J_{H,K}(z)$ · notes: $J_z$.
- Start: $x=\varsigma\hat x$ · report: $x=\varsigma\hat x$ · notes: $x=s\hat x$.
- Unit cost and its gradient: $\hat J_\theta(\hat x)$, $\hat g$ · report: $q_\theta(\hat x)$, $\hat g$ · notes: $q$, $\hat g$.
- Threshold radius: $\bar\varsigma$ · report: $\bar\varsigma$ · notes: $\bar r$.
- Radial CDF and density: $F$, $f$ · report: $F_\theta$, $f_\theta$ · notes: $F_\theta(\hat x,R)$, $\varrho_\theta(s\mid\hat x)$ (from the Euclidean density $\rho_\theta$ along rays).
- Coverage: $C(K)$ · report: $C_J(K)$ · notes: $C(K)$.
- Acceptance edge: $\{J=h\}$ · report: an unnamed level set · notes: the threshold surface $\Gamma_\theta(h)$, per plant.
- Robustness edge of a start: $\Gamma_x(h)$ · report: $\Gamma_x(h)$ · notes: not used.
- Cost density and threshold mean: $f_J(h)$, $\bar g_h$ · report: the same · notes: $f_J$, $\bar g_h$ (also $b_h$).
- Training laws: $q_{\rm base}$, $q_{\rm tar}$, $q$ · report: the same · notes: $q_0$, $q_B$, $q_1$.
- Band half-width and band: $w$, $\mathcal B$ · report: $w$ (also the threshold weight), $\mathcal B_K(w)$ · notes: $w$, $\mathfrak B$.
- Mixture weight: $\lambda$ · report: $\lambda$ (also $\lambda_{\mathcal X}$) · notes: $\lambda$.
- Descent directions and unit directions: $D_i$, $\hat D_i$ · report: the same · notes: $-m_i$, $-u_i$ (gradient convention).
- The turn: $\hat D_1-\hat D_0$ · report: the same · notes: $-(u_1-u_0)$.
- Band pull along the turn: $M_\lambda$, the component of $-b$ · report: $M_\lambda$ (its gloss has the wrong sign, F1) · notes: $M_\lambda=2\kappa_\lambda\sin(\varphi/2)$.
- Band error: $\epsilon_B$ · report: $\epsilon_B$ · notes: $\varepsilon$.
- Rates and conflict: $\dot c_i$, $c=\langle\bar g_h,D_0\rangle$ · report: the same · notes: $\dot c_i$, $-\langle\bar g_h,m_0\rangle$.
- Step length: $s$ · report: $s$ · notes: $r$.
- Threshold weight: $\omega$ · report: $w$ · notes: $w$.
- Unit-cost coefficients of arm $i$: $a_i$, $k_i$ · report: the same · notes: $\ell_i$, $k_i$.
- Truncation error and its bound: $Z_j$, $\overline Z_j$ · report: $Z_j$, $\mathcal R_j$ · notes: $Z_j$, $D_j$.
- Tail constant, movement bound, square correction: $T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$ · report: $T_i$, $\Lambda_i$, $\varpi_i$ · notes: $c_{D,i}$, $\lambda_i$, $\tau_i$.
- Bound value, ray coverage, radius: $y$, $\varphi(y)$, $r(y)$ · report: $Q$, $\varphi(Q)$, $R$ · notes: $Q$, $\varphi(Q)$, $R$.
- Curvature suprema (per ray) and arm aggregates: $\bar\varphi_2$, $\bar\varphi_3$; $\Phi_i$ · report: $\Phi_2$, $\Phi_3$; $\Phi_i$ · notes: $\Phi_2$, $\Phi_3$; $\Phi_i$.
- Aggregates and radius constants: $\mathcal K_i$, $\mathcal T_i$, $\Xi_2$, $\chi_2$, $\Xi_3$ · report: the same · notes: $\mathcal K_i$, $E_i$, $\Xi$, $\kappa_2$, $\Xi_3$.
- Radii: $s_{\max}$, $s_\star$ · report: the same · notes: $r_{\max}$, $r_\star^{(3)}$ (Theorem 2).
- Structural and parent radii: $L$, $s_\star(L)$; $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$, $s_\star^{\rm par}$ · report: unnamed ("a radius") · notes: Corollary C's bound; $\Xi_{\rm par}$ (second order) and "the parent version" (third order).

**The results**, station · report label · notes:

- [[t3-turn]] · Lemma `stage3_turn` · chain note T1 (`COV-MIX`) and T2 (`COV-TURN`).
- [[t3-band]] · Lemma `stage3_band` · chain note T3 (`COV-RAMP`) and the bridge [Band≈Threshold].
- [[t3-edge]] · Theorem `stage3_edge`, ray form · chain note T5 (`COV-LEVEL`).
- [[t3-edge-parameter]] · Theorem `stage3_edge`, edge form · explicit-radius note, Proposition E (the station teaches audit A's proof, F4).
- [[t3-rate]] · Corollary `stage3_rate` · chain note T6 (`COV-RATE`) and T7 (`COV-POP`).
- [[t3-intervals]] · Lemma `stage3_intervals` · chain note T10 (`COV-QUAD`); the certificate masses are T11 (`COV-NET`).
- [[t3-radius]] · Theorem `stage3_radius` · explicit-radius note, Theorem 1 with Corollary A, Theorem 2, Theorem P and [Radial].
- [[t3-structural]] · Corollary `stage3_structural` · explicit-radius note, Corollary C (part (i), second order) and Corollary B with the parent version of Theorem 2 (part (ii)).
- This station · Remark `stage3_scope` and "Status and evidence" · explicit-radius note §5–7; the circle companion.

**Collisions to watch for when going back to the report:** $w$ is both the band half-width and the threshold weight; $q_\theta(\hat x)$ is the unit cost, not a training law; $Q$ and $R$ are both cost weights and a bound value and its radius; $\lambda$ is both the mixture weight and the base measure $\lambda_{\mathcal X}$; $\Phi_2$ is a per-ray supremum while $\Phi_i$ is an aggregate.

### Exercises {#exercises}

::: question
**Unequal steps.** In E1, $\dot c_0=0.026420$ and $\dot c_1=0.037594$. The background arm's line search returns a step $1.6$ times as long as the targeted arm's. What does first order predict, and what does panel 5 show at $s=0.2$?
---
The first-order term of $C(K+s\hat D_1)-C(K+1.6s\hat D_0)$ is $s(\dot c_1-1.6\,\dot c_0)=s(0.037594-0.042272)=-0.004678\,s<0$: the background step wins for small $s$. The sign changes at $\alpha^\ast=\dot c_1/\dot c_0=1.4229$. Panel 5 gives the true difference $-0.00096$ at $s=0.2$ (against $+0.00177$ at $\alpha=1$). The better direction was overturned by a $60\%$ longer step.
:::

::: question
**Which hypothesis?** For each situation, name the hypothesis of Corollary `stage3_structural` that fails, or say that none does. (a) The reference law is $256$ directions on the unit circle at radius exactly $1$. (b) All training gradients are parallel. (c) The band error is $\epsilon_B=0.5$ and $M_\lambda=0.3$. (d) $M_\lambda>\epsilon_B$, but the step taken is twice $s_\star(L)$. (e) The plant law is three plants and the start is Gaussian.
---
(a) A radial density: a fixed radius on a finite law gives piecewise-constant coverage and $f_J(h)=0$ (this is the studies' design). (b) Parallel gradients lie on one line, so $D_0$, $-b$ and $D_1=(1-\lambda)D_0-\lambda b$ do too, and mixing can only keep the step's direction or reverse it. If $D_0$ is a positive multiple of $-b$, so is $D_1$: no turn, $\hat D_1=\hat D_0$, $M_\lambda=0$, and the turn hypothesis fails. This happens when every gradient points the same way, but not only then: in E5 at its default threshold the nine gradients have both signs, yet $D_0=[0.327;\ 0]$ and $-b=[0.287;\ 0]$ point the same way. If $D_0$ is a positive multiple of $+b$, the step reverses past $\lambda^\ast$; that **is** a turn, of $180^\circ$, with $M_\lambda=\|b\|>0$, and the hypothesis that can fail is $M_\lambda>\epsilon_B$ (E5 at the low threshold, panel 2: $0.2230<0.2696$). (c) $M_\lambda>\epsilon_B$. The corollary then says nothing; targeting may still win ([[t3-rate]], exercise *A failed condition decides nothing*). (d) None of the hypotheses fails, but the conclusion covers only $s<s_\star(L)$ (and $s\le s_{\max}$); at twice the radius the corollary makes no claim. (e) None: finite plant laws are covered, and the Gaussian radius has a smooth density.
:::

::: question
**Provenance.** A draft sentence reads: "Theorem `stage3_radius` certifies none of the 57 archived steps." What is wrong with it, and how should it read?
---
Theorem `stage3_radius` does not apply to the archived steps at all: the studies' reference law is a fixed-radius circle grid, outside its domain. The count of $0$ of $57$ comes from the circle companion's analogue (its Theorem C and follow-up), evaluated at the actual unequal step pairs under the continuous circle law, and from the explicit-radius note's lognormal-radius check (audit B3). A correct version: "Evaluated at the archived steps, neither the circle analogue of this bound nor the radial-scale version with a lognormal radius was positive in any of the 57 first-round pairs; under the continuous circle law, the exact certificate passed in 21 and the true advantage held in 35."
:::

::: question
**Is a quarter of $s_{\rm cert}$ a property of the theorem?** The seeded families give a median $s_\star/s_{\rm cert}$ of $0.237$, the notes $0.19$–$0.25$, and the audit $0.24$–$0.29$. The share of $s_{\rm end}$ ranges from a median $0.80\%$ to $5.8\%$. Which, if either, could be quoted as a property of the result?
---
Neither, strictly: both are measured on generated families, and both change with the generator. The first is at least stable across the generators tried, a fifth to a quarter, because it compares the radius with the certificate it predicts, and both lose in the same places. The second compares the radius with the true advantage, which depends on how long a family's advantage happens to last; it moves by a factor of seven across generators, and the audit's range alone is $3.1$–$5.8\%$ or $1.7$–$5.1\%$ depending on how censored families are counted. Quote each with its generator and its treatment of censoring, as item 5 does.
:::

::: question
**The fixed reset.** Remark `stage3_scope` says that with a fixed start radius and a continuous plant law, "the edge equation still gives the gradient". Why is this unproved, and what would an explicit radius need?
---
The report proves the edge form by showing that it computes the same cost density at $h$ as the ray form, and the ray form needs a density for the start radius. With a fixed radius there is none, so that proof does not apply; the notes' "coarea in $\theta$ alone" is a pointer, not an argument (audits F4, B12). Differentiability of coverage would also have to come from $\theta$, and it can fail: item 3's flat-stretch counterexample jumps from $0.350$ to $0$. An explicit radius would further need a lower bound on $\|\nabla_\theta J\|$ near the edge and the curvature of $J$ in $\theta$; both degenerate where the cost is stationary in $\theta$, as on the flat stretch of panel 7. The case is open.
:::

### Where it is used {#uses}

- [[t3-structural]]: the scope of the headline, and reader tasks 7 and 8.
- The report's "Status and evidence" and Remark `stage3_scope`, pending the author's revision for B3, B4 and B12.

## Card

### The idea {#idea}

The Stage 3 headline ([[t3-structural]]) is a **mechanism plus a small-step guarantee**, not a certificate for the recorded steps. It covers one update from a common parent, at equal step lengths, for the true coverage of a continuous reference law whose start radius has a density. It does not cover several rounds, unequal steps, finite grids or fixed-radius starts (the fixed-reset case with continuous plants is **open**), or the archived steps, which lie far beyond the radius. Its hypotheses are sufficient, not necessary, and hold in a minority of generated families.

### Worked numbers {#intuition}

- Unequal steps, E1: $\dot c_1/\dot c_0=1.4229$; a background step $42\%$ longer cancels the first-order advantage.
- Conservatism: E1's guarantee is $0.393$ of $s_{\rm cert}$, $0.294$ of $s_{\rm end}$ (selected); $100$ seeded families: $s_\star/s_{\rm cert}$ median $0.237$, $s_\star/s_{\rm end}$ median $0.80\%$; notes $0.19$–$0.25$ and $0.9$–$1.4\%$ (censored families left out); audit $0.24$–$0.29$ and $3.1$–$5.8\%$ (left out) or $1.7$–$5.1\%$ (at their bound).
- Archived steps (circle companion): $0$ of $57$ a priori, $21$ certified, $35$ true wins.
- Odds: $M_\lambda>\epsilon_B$ in $15.0\%$ of the search and $27\%$ of the seeded families; $\dot c_1>\dot c_0$ in $52.5\%$ and $70\%$.
- E5 low threshold: $M_\lambda=0.2230<\epsilon_B=0.2696$, $\dot c_1=-0.0154<\dot c_0=0.0154$.

### Assumptions {#assumptions}

- Every share above depends on its generator and is quoted with it; E1 and E1c are chosen illustrations ($1.1\%$ and $0.2\%$ of the search).
- Every computed radius is numerical unless the rigorous route is used (audit B4).
- The seeded families: seeds $20261124$–$20261223$, all of them, declared in advance; one family per sample.

### Pitfalls {#pitfalls}

- Citing "0 of 57" as a result of Theorem `stage3_radius`: it belongs to the circle companion (B3).
- Reading a failed hypothesis as a loss: $43$ of the $70$ seeded families with $\dot c_1>\dot c_0$ have $M_\lambda\le\epsilon_B$.
- Quoting "1–2% of the advantage" as a property of the theorem: it is one generator's number, with censored families left out.
- Treating the fixed-reset case as settled: the report's gradient claim there is unproved (F4, B12).
- Reading the report's $w$, $q_\theta$, $Q$, $R$ or $\Phi_2$ in the walkthrough's sense: see the dictionary.

### Check yourself {#check}

::: question
Why does the headline not apply to the recorded studies, even before the radius is computed?
---
Their reference law is a fixed-radius circle grid: no density for the start radius, so coverage is piecewise constant, $f_J(h)=0$, and $\bar g_h$, $\epsilon_B$ and the rates do not exist. The headline's domain excludes it; the circle companion's analogue covers the circle, and even it certifies none of the 57 archived steps.
:::

::: question
In which non-example does exactly one hypothesis of the corollary fail, and what happens there?
---
E5 at the low threshold with $\lambda>\lambda^\ast=0.5945$: everything holds except $M_\lambda>\epsilon_B$ ($0.2230<0.2696$). The step reverses direction, a $180^\circ$ turn with $M_\lambda=\|b\|$, and targeting loses: $\dot c_1=-0.0154<\dot c_0=0.0154$.
:::

### Where it is used {#uses}

[[t3-structural]] (scope of the headline; reader tasks 7 and 8).
