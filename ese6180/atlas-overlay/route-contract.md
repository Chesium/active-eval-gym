# Route contract: the Stage 3 walkthrough

Coordinator-owned. Writers follow this file and [CONTRACT.md](CONTRACT.md). Change requests go in your handoff.
Status: **draft 1 (2026-11-23)**, written before the Phase 0 audits return. Statements flagged by the audits
are revised here before any writer teaches them.

## Destination and reader

- **Destination station:** `t3-structural`. Route `read-stage3-headline`.
- **Reader:** the author. They know introductory RL and code, and have weak probability, statistics and linear
  algebra. **Assume only:** high-school algebra; derivatives of one-variable functions; vectors as lists of
  numbers; matrix multiplication; "probability = fraction of outcomes" for finite sets. Everything else is
  built in the toolbox (Part 20) or recalled locally with its statement.
- **Tone and form:** RL Atlas Textbook and Card conventions (atlas-writing skill). Every Textbook of a result
  has a section titled **"Why the statement looks like this"**. It follows *goal → obstacle → move → what falls
  out*, using the plan's §2 briefs and the audit reports.

## Notation (walkthrough-local; resolves collisions in the report)

| Walkthrough | Meaning | Report symbol | Notes' symbol |
|---|---|---|---|
| $\theta\in\Theta\subset\mathbb R^{d_\theta}$ | Perturbation parameter | $\theta$, dimension $p$ | $\theta$ |
| $\rho(\theta,x)$ | Joint density in the edge form | $p(\theta,x)$ | — |
| $\mathrm{vol}_{\mathcal X}$ | Base measure on starts | $\lambda_{\mathcal X}$ | — |
| $K\in\mathbb R^{m\times n}$ | Gain, $u=-Kx$ | $K$ | $K$ |
| $Q,R$ | State and input cost weights (only these) | $Q,R$ | $Q,R$ |
| $W_K,\ G_K,\ P_H(K,\theta)$ | Stage weight, closed loop, $H$-step cost matrix | same | same |
| $J(z)=x^\top P_Hx$ | Cost of condition $z=(\theta,x)$ | $J_{H,K}(z)$ | $J_z$ |
| $h$ | Acceptance threshold | $h$ | $h$ |
| **acceptance edge** $\{z:J(z)=h\}$ | All conditions exactly at the threshold, in condition space | (unnamed level set) | threshold surface $\Gamma_\theta(h)$, per plant |
| **robustness edge** $\Gamma_x(h)=\{\theta:J(\theta,x)=h\}$ | For **one start** $x$, the perturbations at which it sits exactly at the threshold | $\Gamma_x(h)$ | — |
| $C(K)$ | Coverage $\mu\{J\le h\}$ | $C_J(K)$ | $C(K)$ |
| $C_\theta(K)$ | Per-plant coverage, $C=\langle C_\theta\rangle$ over plants | — | $\mu(\cdot\mid\theta)$ mass |
| $K_{\rm E1}$ | The running example's parent gain | — | — |
| $\lvert\lambda\rvert_{\max}(G)$ | Spectral radius: the largest eigenvalue magnitude of the closed loop | — | — |
| $x=\varsigma\hat x$ | Start = radius × direction | same | $x=s\hat x$ |
| $\hat J_\theta(\hat x)=\hat x^\top P_H\hat x$ | **Unit cost**: cost of the unit start | $q_\theta(\hat x)$ | $q$ |
| $\hat g=\nabla_K\hat J$ | Gradient of the unit cost | $\hat g$ | $\hat g$ |
| $\bar\varsigma=\sqrt{h/\hat J}$ | Threshold radius | $\bar\varsigma$ | $\bar r$ |
| $F,\ f$ | Radial CDF and density, given $(\theta,\hat x)$ | $F_\theta,\ f_\theta$ | $\rho_\theta$ along rays |
| $f_J(\tau)$ | Density of the cost at level $\tau$ | $f_J$ | $f_J$ |
| $\bar g_\tau$ | Mean gradient on cost level $\tau$; $\bar g_h$ the **threshold mean** | same | $\bar g_\tau$, $b_h$ |
| $q_{\rm base},\ q_{\rm tar},\ q$ | Background, band and mixed training laws | same | $q_0,\ q_B,\ q_1$ |
| $w$ | **Band half-width only** | $w$ (also the threshold weight) | $w$ |
| $\mathcal B$ | Band $\{\lvert J-h\rvert\le w\}$ | $\mathcal B_K(w)$ | $\mathfrak B$ |
| $\lambda$ | **Mixture weight only** | $\lambda$ (also $\lambda_{\mathcal X}$) | $\lambda$ |
| $b$ | Band mean gradient $\mathbb E_{q_{\rm tar}}[g]$ | $b$ | $b$ |
| $D_0,\ D_1$ | Background and targeted **descent** directions | same | $-m_0,\ -m_1$ |
| $\hat D_i$ | Unit directions | same | $-u_i$ |
| $\hat D_1-\hat D_0$ | **The turn** | same | $-(u_1-u_0)$ |
| $M_\lambda$ | Component of $-b$ along the unit turn | $M_\lambda$ | $M_\lambda=2\kappa_\lambda\sin(\varphi/2)$ |
| $\epsilon_B$ | Band error $\lVert b-\bar g_h\rVert_F$ | $\epsilon_B$ | $\varepsilon$ |
| $\dot c(V)$ | First-order coverage rate along unit direction $V$ | same | $\dot c$ (gradient sign convention) |
| $c$ | Conflict $\langle\bar g_h,D_0\rangle_F$ | $c$ | $-\langle\bar g_h,m_0\rangle$ |
| $s$ | Common step length | $s$ | $r$ |
| $\omega(\theta,\hat x)$ | **Threshold weight** $f(\bar\varsigma)\bar\varsigma^3/(2h)$ | $w$ | $w$ |
| $a_i,\ k_i$ | First- and second-order unit-cost coefficients of arm $i$ | same | $\ell_i,\ k_i$ |
| $Z_j,\ \overline Z_j$ | Truncation error and its Loewner bound | $Z_j,\ \mathcal R_j$ | $Z_j,\ D_j$ |
| $T_i,\ \gamma_i$ | Cubic-tail constant and its growth factor | same | $c_{D,i}$ |
| $\Lambda_i$ | Movement bound | $\Lambda_i$ | $\lambda_i$ |
| $\Lambda^{\rm sq}_i$ | Square-correction bound | $\varpi_i$ | — |
| $y,\ \varphi(y)=F(\sqrt{h/y})$ | Bound value at the unit start; coverage along one ray | $Q,\ \varphi(Q)$ | — |
| $r(y)=\sqrt{h/y}$ | Radius at bound value $y$ | $R$ | $R$ |
| $\bar\varphi_2,\ \bar\varphi_3$ | Bounds on $\lvert\varphi''\rvert,\lvert\varphi'''\rvert$ over the annulus | $\Phi_2,\ \Phi_3$ | $\Phi_2$ |
| $\Phi_i$ | Arm aggregate $\langle\bar\varphi_2\Lambda_i^2\rangle$ | $\Phi_i$ | $\Phi_i$ |
| $\mathcal K_i,\ \mathcal T_i,\ \Xi_2,\ \chi_2,\ \Xi_3$ | Aggregates and radius constants | same | $\mathcal K_i,\ E_i,\ \Xi$ |
| $s_{\max},\ s_\star$ | Admissible radius; explicit radius | same | $r_{\max},\ r_\star$ |
| $\langle\cdot\rangle$ | Average over plants and directions | same | same |

**Scoped local symbols** (coordinator decision, 2026-11-23):
- **$\varphi$ without an argument** is the angle between two directions. It appears only in `tool-arrows` and
  `t3-turn`.
- **$\varphi(y)$** is the ray coverage, from `tool-polar` on.
- **$c$** is an arbitrary point in `tool-arrows`'s averaging lemma, and the conflict scalar from `t3-rate` on.
- **$\lambda$**: bare $\lambda$ is the mixture weight. With a subscript or an argument ($\lambda_1$, $\lambda_2$,
  $\lambda(G)$, $|\lambda|_{\max}$), it is an eigenvalue, as in `tool-matrix-order`.
- **$\rho$**: $\rho(\theta,x)$, with arguments, is the joint density in `t3-edge-parameter`. The Stage 2 retained
  margin fraction is written $\rho_{\rm ret}$.
- **$p_k$** are probability weights in `tool-arrows`'s averaging lemma.
- **$\pi$** is a generic probability law on conditions, in general statements such as "for any law $\pi$". Say
  once that it is a law, not a policy. **$\nu_\theta$** is the direction law of the starts, as in the report. Do
  not use bare $\nu$ for a generic law.
- **$e$** is an error vector, as in `tool-arrows`' $\langle e,n\rangle\ge-\|e\|$, and **$n$** is a unit direction.
  In `t3-rate` the unit turn is $n=(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$ and the error is $e=\bar g_h-b$, so
  the lemma applies with the same letters. Never write a cost excess as $e$; write $J-h$.
- **$\beta$** is a local helper only: interval ends, a second angle, a dominating function. It has no Stage 3
  meaning.
- **Turn vocabulary** (coordinator ruling after R4 L-M1):
  - **No turn** means $\hat D_1=\hat D_0$ (E5): the turn is zero and there is no first-order advantage.
  - A **direction reversal** means $\hat D_1=-\hat D_0$, a turn of 180°, with $\|\hat D_1-\hat D_0\|=2$. It **is** a
    turn, and $M_\lambda>0$ (the F5 jump case). E4 is **not** a reversal: there $D_0=0$, so $\hat D_0$ and the
    turn are undefined. E4 is the degenerate limit of the jump case ($D_0=0\cdot b$, $\lambda^\ast=0$), and in a
    scalar gain the step could at most reverse (correction from M5-b).
  - The E3 two-reset example is an **outcome reversal**: background wins. Never call it a "direction reversal".
- No station may use both meanings of a scoped symbol. From `t3-band` on, write the turn's size as
  $\|\hat D_1-\hat D_0\|$, never as an angle.

**For `t3-band`.** `tool-arrows` now proves **both** the finite and the integral versions of the averaging
lemma: $\|\int v\,p-c\|\le\int\|v-c\|\,p\le\sup\|v-c\|$ for probability weights $p$ (W2-T1, patch round 1).
Recall it and link to it; do not re-prove it.

Each station's Textbook recalls the symbols it uses. The `t3-setting` and `t3-limits` stations print the
three-way dictionary (walkthrough ↔ report ↔ notes).

## Audit dispositions (binding for writers)

### Links 1–4 (`audit/links-1-4.md`, Auditor A, 2026-11-23)

There are no critical findings. Every displayed formula, sign and constant was checked numerically. Teach the
**corrected** versions below. Each lesson's status box says "report text pending the author's revision" and
cites the finding number.

- **F1 (`t3-turn`, `t3-arms`).** $M_\lambda$ is the component of **$-b$**, not $b$, along the unit turn. The
  report's gloss is false as written.
- **F2 (`t3-edge`, `t3-band`, `t3-rate`).** Add the hypothesis $f_J(h)>0$: some mass sits at the threshold.
  Without it, $\bar g_h$ and $\epsilon_B$ are undefined and Corollary `stage3_rate` fails. Show this as a
  non-example: a threshold that no start can reach.
- **F3 (`t3-band`).** Part (ii) assumes training on the continuous reference law. State the band, $q_{\rm tar}$
  and $F_q$ for a general law, and add $\mathbb E\|x\|^2<\infty$, which is needed for $D_0$ to exist. Part (i)
  is fine on finite grids.
- **F4 (`t3-edge-parameter`).** Do **not** teach [Edge regular] as the report states it: one clause is the
  conclusion itself, and another fails in 181 of 200 random families. Teach the auditor's direct proof instead:
  - Per direction, substitute $\varsigma=\bar\varsigma_\theta(\hat x)$ (1D coarea).
  - Hypotheses: $A$ and $B$ are $C^1$ in $\theta$; the start's base measure is conic; the set where
    $\nabla_\theta\hat J_\theta(\hat x)=0$ is null.
  - Label it "proof from the audit, not yet in the report".
- **F5 (`t3-turn`).** The monotonicity holds only where $D_\lambda\ne0$. Show the jump case, $D_0$ a positive
  multiple of $b$, as the mechanism behind the Stage 2 counterexample.
- **F6–F13 (minor).** Wording and notation. Use the audit's beginner-trap list (§5) and collision table (§6)
  when drafting.
- **Remark `stage3_scope`, fixed reset.** "The edge equation still gives the gradient" is unsupported, because
  a fixed reset is not a conic base measure. Present the fixed-reset case as open (pending Auditor B).

### Links 5–7 (`audit/links-5-7.md`, Auditor B, 2026-11-23)

There are no critical findings. Auditor B re-derived every formula independently. There were no violations in
380 families (about 15,400 step lengths). The bracket and cubic tail hold, parity with `quadratic_model` is at
the $10^{-16}$ level, and the claim that $-\chi_2$ is the exact second-order coefficient is confirmed.

- **B1 (notation).** The walkthrough notation table above already resolves it: $\omega$ for the threshold
  weight, $\hat J$ for the unit cost, $\bar\varphi_2,\bar\varphi_3$ against $\Phi_i$, and $\Lambda^{\rm sq}_i$.
  Writers must not use the report's $w$, $q_\theta$ or $\Phi_2$ in this sense.
- **B2 (`t3-radius`).** State plainly that every constant is evaluated at $s_{\max}$, and that admissibility is
  a monotone condition, since $s\Lambda_i(s)$ increases in $s$. Teach the existence argument with that step
  included.
- **B3 (`t3-limits`, status boxes).** The evidence numbers move:
  - the conservatism ratio $s_\star/s_{\rm cert}$ is **0.19–0.25**;
  - "1–2% of the length at which the true advantage ends" depends on the family generator: Auditor B's
    families give 1.7–5.8%, and 41 of 187 families were censored by the scan;
  - "0 of 57 / 21 / 35" belongs to the circle companion, not this theorem.

  Quote the engine's own numbers on the pinned and seeded families, each with its scope.
- **B4 (`t3-radius`, `radius-race`).** A computed $s_\star$ is **numerical** unless the rigorous Rayleigh route
  is used (`audit/checks/b/stage3_lib.py`: exact critical-point suprema, interval arithmetic, and a midpoint
  rule with an error term; it costs 0–1.5%). Figures label which one they show.
- **Minor.**
  - $\Xi_3=0$ is an edge case.
  - The domain needs a measurable direction law and a radial density defined for every direction.
  - Corollary `stage3_structural` needs $f_J(h)>0$ (Auditor A's F2) and an explicit radius for the parent
    comparison.
  - Remark `stage3_scope`: the tightness claim is correct; the fixed-reset gradient claim is unproved (both
    auditors agree). Present it as open.

## Shared examples (engine `lab/coverage.js`, pinned in `examples/pinned.json`)

- **E1, the running family.** 2 states, 1 input, so the gain is a plane. A discretized double integrator with an
  uncertain mass $\theta$, isotropic Gaussian starts (Rayleigh radius), $Q=I$, $R>0$, $H\in[4,6]$. Chosen by the
  declared search in `tools/search-example.js`. **E1c** is its conflict variant ($\dot c_0<0<\dot c_1$).
- **E2, three plants.** The 18 Nov example: one state, two inputs, fixed start. Use it for crossing and
  certificate pictures on a finite law. Coverage is piecewise constant here.
- **E3, two-reset reversal.** The 18 Nov "how targeting can lose" example. A failure of the turn hypothesis.
- **E4, the Stage 2 counterexample.** Two scalar plants; safe descent loses coverage. Motivation for `t3-arms`.
- **E5, a symmetric family.** Collinear gradients, so there is no turn (`t3-limits`).

**Pinned values** (engine W1-E, `examples/pinned.json`; ± is the quadrature error):

| | Turn | $M_\lambda$ | $\epsilon_B$ | $\dot c_0$ | $\dot c_1$ | $s_{\max}$ | $s_\star$ | $s_{\rm cert}$ | End of advantage |
|---|---|---|---|---|---|---|---|---|---|
| E1 | 50.1° | 0.821 | 0.413 | 0.0264 | 0.0376 | 0.3135±0.0037 | 0.2847±0.0013 | 0.730 | 0.975 |
| E1c | 145.3° | 4.12 | 1.65 | −0.0911 | 0.0865 | 0.0632±0.0035 (binds) | 0.2812±0.0033 | 0.700 | 22.9 |

For E1c the guaranteed range is $s\le\min(s_{\max},s_\star)=s_{\max}$: admissibility binds, not the root.

**Correction applied (W1-E round 3, 2026-11-24; found by W4-R).** Admissibility is now checked over all of
$\Theta$, including both endpoints, on dense directions, with grid doubling until $s_{\max}$ is stable (labelled
numerical). The table above holds the original pinned values. **Use these corrected values**, recorded in
`examples/REPRODUCED.md`:

| | $s_{\max}$ | $s_\star$ | Guaranteed radius | $s_\star/s_{\rm cert}$ | Guaranteed / end of advantage | Structural $s_\star$ |
|---|---|---|---|---|---|---|
| E1 | **0.3085** | **0.2864** | 0.2864 (root binds) | 0.393 | 0.294 | 0.2864 |
| E1c | **0.0585** | **0.2856** | 0.0585 ($s_{\max}$ binds) | 0.408 | 0.00255 | 0.2065 |

$s_{\rm cert}$, the end of the advantage, the rates and the angles are unchanged. A full `constants()` call now
takes about 40 ms. Slider-rate figures may pass `admissibility: "nodes"` (the quadrature law's radius), but must
label it.
Every $s_\star$ here is **numerical** (B4).

**How typical these are (1,536 searched candidates; disclose in `t3-limits` and wherever E1 is introduced):**

| Criterion | Share of candidates |
|---|---|
| Turn of at least 15° | 9.1% |
| $M_\lambda>\epsilon_B$ | 15.0% |
| $\dot c_1>\dot c_0$ | 52.5% |
| Plottable $s_\star$ | 21.3% |
| Conflict | 0.7% |
| All four main criteria | 1.1% |
| All five | 0.2% |

**The E1c search was amended after the first stage found no candidate meeting every criterion.** The 117
candidates whose advantage outlasted the scan cap were re-scanned with a 25× larger cap. Both stages are
recorded in `pinned.json`. Say plainly that E1 and E1c are **chosen illustrations**.

**Precise shares** (corrected after R2):
- **E1** is one of the **17 candidates (1.1%)** that meet the four main criteria C1–C4.
- **E1c** is one of **3 candidates (0.2%)** that meet all five, and it was found only **after** the search was
  amended.

Every station that shows E1c (figure buttons included) carries that disclosure.

**For `t3-rate` (from R2).** In E1 the rate bound is almost an equality: 0.0111737 against 0.0111741. The band
error happens to point almost exactly against the turn. Say this is a property of E1, and contrast it with E1c
or a seeded family, so the reader does not conclude that the bound is always tight.

Every number in a Textbook, Card or Story comes from the engine, either live or from a fingerprinted value.
Say when an example was chosen by a criterion, and how typical it is (`targeting-odds`).

## Station records

**Columns:**
- *Obj.*: one learning objective;
- *Q*: a question the reader answers afterward;
- *Uses*: consumed concepts, with their supplier;
- *Claims*: report locators, and whether each is derived here (D), recalled (R) or deferred (X);
- *Ex/Fail/Exer*: example, failure case, exercise;
- *Fig*: figures and their teaching job.

### Part 19: the question

**`t3-question`** (Story)
- **Obj.** State the headline precisely, and map each word of the informal goal to a condition.
- **Q.** Which hypothesis makes "better than uniform" true, and for which steps?
- **Uses.** None; this is the entry point.
- **Claims.** Corollary `stage3_structural` (R, statement only); the chain map.
- **Ex/Fail/Exer.** E1; a look ahead to E3; exercise: translate the sentence.
- **Fig.** Story scene `coverage`; a static chain diagram (SVG).

**`t3-setting`**
- **Obj.** Compute $W$, $G$, $P_H$ and $J$ on E1 by the recursion. See that $J$ is quadratic in the start and
  polynomial in the gain.
- **Q.** Why is $J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$?
- **Uses.** `tool-arrows` (matrices), `tool-matrix-gradient`.
- **Claims.** Definitions `stage2_performance` and `stage3_domain` (D).
- **Ex/Fail/Exer.** E1 at one $\theta$, worked for $H=2$ by hand. Exercise: compute $P_2$ for a scalar plant.
- **Fig.** `cov-setting`, which shows how the cost depends on $K$ and $\theta$.

**`t3-acceptance`**
- **Obj.** Define acceptance, the acceptable set, coverage and the edge. Tell apart three boundaries:
  stabilizing gains, the Stage 2 guard, and acceptance.
- **Q.** Can an unstable plant have an accepted start? Can a stable one have a rejected start?
- **Uses.** `t3-setting`, `tool-probability`, `tool-polar`.
- **Claims.** Definition of $C_J$; the threshold radius (D).
- **Ex/Fail/Exer.** E1 ellipses. Failure: a fixed-radius start law makes coverage flat in $K$.
- **Fig.** `ray-cost`, `three-boundaries`.

**`t3-arms`**
- **Obj.** Define the band, $q_{\rm tar}$, the mixture, $D_0$ and $D_1$, and why the arms are compared at
  equal length.
- **Q.** Why would comparing unequal step lengths be unfair?
- **Uses.** `t3-acceptance`, `tool-matrix-gradient`.
- **Claims.** Definition `stage2_training_law`; Proposition `stage3_direction` (R); E4 (R).
- **Ex/Fail/Exer.** E1 training grid; E4. Exercise: compute $D_1$ from $D_0$ and $b$.
- **Fig.** `turn-mixer` (intro mode: arrows only).

### Part 20: toolbox

Each toolbox station gives: the exact statement used later, one picture, one worked case, a "where this is
used" list, and one exercise with its solution. Statements and users are listed in plan §3. Recall the existing
public stations where they exist: Rayleigh quotient (`lyapunov-functions`); $\preceq$ (`variational-dynamics`,
`contraction-metrics`; `lyapunov-equation` uses it without defining it); Cauchy–Schwarz (Part 17).

**Corrections from the toolbox writers, binding for `t3-radius`:**
- The rationalized $s_\star$ formula is valid for either sign of $\chi_2$, but it avoids cancellation only when
  $\chi_2\ge0$. The engine branches on the sign.
- For E1's Gaussian radii, $\varphi(y)$ does **not** blow up as $y\to0$. Admissibility matters because it keeps
  the certificate matrices positive definite (star-shaped sets) and confines the radius to a compact annulus.
  Only heavy-tailed radial laws blow up (`tool-taylor`).

### Part 21: the chain

For each result:
- **Card:** statement, intuition, assumptions, proof, uses.
- **Textbook:** question → objects recalled → why the statement looks like this → statement → worked E1
  example → figure → non-example → assumptions and where they enter → status → exercises.

**`t3-turn`** (pilot)
- **Obj.** Derive $\bar a_1-\bar a_0=M_\lambda\lVert\hat D_1-\hat D_0\rVert$ from linearity and polarization,
  and explain why it is factored that way.
- **Q.** Why is the sign automatic? What does the lemma *not* say about coverage?
- **Uses.** `t3-arms`, `tool-arrows`.
- **Claims.** Lemma `stage3_turn` (D), with the monotone-in-$\lambda$ part (D).
- **Ex/Fail/Exer.** E1 numbers. Failure: E5, no turn. Exercise: verify on E2's three-plant numbers.
- **Fig.** `turn-mixer`, `polarization`.

**`t3-band`**
- **Obj.** Show that band descent is ascent of a ramp-smoothed coverage, and that $b$ averages level means.
- **Q.** Why is the ramp's slope exactly $1/(2w)$ on the band?
- **Uses.** `tool-probability`, `tool-integrals`, `tool-arrows` (convexity).
- **Claims.** Lemma `stage3_band` (i, ii) (D).
- **Ex/Fail/Exer.** E1 for several $w$. Failure: the training law differs from $\mu$, so $\epsilon_B>0$.
- **Fig.** `ramp`, `band-slices`.

**`t3-edge`** (pilot)
- **Obj.** Derive the ray form of $\nabla C$, and read it as "density at $h$ × threshold mean".
- **Q.** Why do starts away from the threshold not enter, to first order?
- **Uses.** `tool-polar`, `tool-integrals`, `t3-acceptance`.
- **Claims.** Theorem `stage3_edge`, ray form (D).
- **Ex/Fail/Exer.** E1: the formula against a finite difference. Failure: a fixed radius gives no gradient.
  Exercise: derive $\nabla\bar\varsigma$.
- **Fig.** `edge-sweep`.

**`t3-edge-parameter`** (optional branch)
- **Obj.** The edge form and the weights $\rho/\lvert\partial_\theta J\rvert$; why insensitive edge points dominate.
- **Uses.** `tool-coarea`, `t3-edge`.
- **Claims.** Theorem `stage3_edge`, edge form (D, with its status gap shown).
- **Fig.** `edge-parameter`, `coarea-1d`.

**`t3-rate`**
- **Obj.** Combine the turn and the edge into $\dot c_1-\dot c_0\ge f_J\lVert\text{turn}\rVert(M_\lambda-\epsilon_B)$,
  and derive the conflict threshold on $\lambda$.
- **Uses.** `t3-turn`, `t3-band`, `t3-edge`, `tool-arrows`.
- **Claims.** Corollary `stage3_rate` (D).
- **Ex/Fail/Exer.** E1 and E1c. Failure: E3, where the band misrepresents the threshold.
- **Fig.** `rate-bound`.

**`t3-intervals`**
- **Obj.** Build the degree-2 recursion and the Loewner bracket, and see why the tail is cubic.
- **Uses.** `tool-matrix-order`, `tool-taylor`, `t3-setting`.
- **Claims.** Lemma `stage3_intervals` (D).
- **Ex/Fail/Exer.** E1 at one $\theta$, $H=2$, by hand. Failure: the absolute-curvature envelope is too loose
  (0 of 201).
- **Fig.** `loewner-polar`, `interval-recursion`, `certificate-ellipses`.

**`t3-radius`**
- **Obj.** Follow the sandwich → rays → Taylor → admissibility → collect → quadratic-root chain. Explain every
  constant.
- **Uses.** `t3-intervals`, `t3-edge`, `tool-taylor`, `tool-polar`, `tool-compactness`.
- **Claims.** Theorem `stage3_radius` and the per-direction constants (D).
- **Ex/Fail/Exer.** E1, with all constants shown. Failure: the archived steps are far beyond $s_\star$.
- **Fig.** `phi-ray`, `radius-race`, `quadratic-root`.

**`t3-structural`** (destination)
- **Obj.** Compose the rate bound with the radius. Beat the parent when $\dot c_1>0$.
- **Uses.** `t3-rate`, `t3-radius`.
- **Claims.** Corollary `stage3_structural` and Remark `stage3_scope` (D).
- **Ex/Fail/Exer.** E1c. Exercise: all eight reader tasks from plan §0.
- **Fig.** `radius-race` (structural mode).

### Part 22: scope

**`t3-limits`**
- **Obj.** Name what is *not* claimed, and the hypothesis each failure violates.
- **Ex.** E3, E5, unequal steps, fixed reset, the 0/57 archived steps, conservatism ratios.
- **Fig.** `failure-gallery`, `targeting-odds`.

**`t3-grid-certificates`** (optional)
- **Obj.** Gained − lost accounting, `COV-NET`, `COV-SELECT` on E2. Results T9–T13 in the chain note.
- **Fig.** `certificate-ellipses` (reused).

## Route links (overlay `routes.toml`, written by the coordinator)

- **Required:**
  - toolbox → consumers, per plan §3;
  - `t3-setting` → `t3-acceptance` → `t3-arms` → `t3-turn`;
  - `t3-acceptance` → `t3-edge`;
  - `t3-turn`, `t3-band`, `t3-edge` → `t3-rate`;
  - `t3-intervals` → `t3-radius`;
  - `t3-rate`, `t3-radius` → `t3-structural`.
- **Optional:** `t3-edge-parameter`, `t3-grid-certificates`.
- **Illustrative:** `t3-limits` → `t3-structural`.
- **Motivation:** public `lyapunov-functions` → `t3-acceptance` (the three boundaries).
