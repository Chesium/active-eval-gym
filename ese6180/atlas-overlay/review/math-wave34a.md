# Mathematical review M3 (wave 3/4a): `t3-intervals`, `t3-rate`, `t3-edge-parameter`

**Reviewer:** M3, an independent agent. I wrote none of these lessons, did not audit the report, and did not
review the pilot or the toolbox. **Date:** 24 November 2026.

This is an agent review, not a human proof check. I edited no lesson, figure, engine, audit, report or source
file. My scripts are in the session scratchpad
(`/tmp/claude-1000/-home-chesi-active-eval-gym/863cde17-23bf-43ce-9dc3-56648d69b8a9/scratchpad/`: `rate*.js`,
`search.js`, `edge*.js`, `flat.js`, `int*.js`, `env.js`, `grow.js`, `quadm*.js`, `e5.js`).

## Hashes at review time

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `50d608c2ddfcddc50cf4e45b32909c2175164802e1a868e24b20121169647b06` |
| `figures/t3-intervals.js` | `ae135a5ca16afc7dd9f44b33f16a1c5b56a47b3fc9e94d812c8e2d54285db264` |
| `content/21-stage3-chain/t3-rate.md` | `3f7d16f509ed3dcb64952543120e0dd87e83c230c6f9f1fdadd379057ac23d5d` |
| `figures/t3-rate.js` | `4f15441afde9b7360f6c58fdc3e59c591ea6f8a4a346e9f072b0d3ae69f06bad` |
| `content/21-stage3-chain/t3-edge-parameter.md` | `cb4499e1f34b0893cf3157d37fe82b620254efa3c3078628df49817f148cb6f6` |
| `figures/t3-edge-parameter.js` | `58cb1ead550bc67418a5d9daec2989cbe19f7cfd20335d7ce813ffc402a4b68f` |
| `lab/coverage.js` at start → at end | `d4044216…` → `157d9b792084d687b220492f14a0e24eb655296d7615f957cd32e3633f62d292` |
| `examples/pinned.json` | `81b831dc602159e859bd17f405a5aba40a5a6f229ac8e8e4d18e086f0c075b9f` |
| `05b_stage3_boundary_targeting.tex` | `22ac7cc1…c572` (matches the frozen prefix) |
| toolbox: `tool-coarea` / `tool-integrals` / `tool-matrix-order` / `tool-taylor` / `tool-arrows` | `52fc338c…` / `dcd798dd…` / `df4cd2d1…` / `7876c20f…` / `2e31fbef…` |

The six reviewed files did not change during the review. **The engine did.** The coordinator's $s_{\max}$
correction landed during the review: the current engine gives E1 $s_{\max}=0.308548$ (was $0.3135$). I re-ran
every check that does not depend on $s_{\max}$ on the final engine, with identical results. `node --test tests/`
passes 36/36. Numbers that move only because of $s_{\max}$ are marked **pending s_max correction**, not writer
errors (coordinator instruction).

## Read against

- `CONTRACT.md` and `route-contract.md`: notation, scoped symbols, dispositions F1–F13 and B1–B14, pinned values,
  precise shares, and the "For `t3-rate`" note.
- `audit/links-1-4.md` in full (§2.7, §2.8, F2, F4, F10–F12, §5–7); `audit/links-5-7.md` (B1, B2, B6, §4–6);
  `audit/README.md`.
- Report Lemma `stage3_intervals`, Theorem `stage3_edge` edge form, Corollary `stage3_rate`. Chain note T6, T7, T10
  (with `COV-TAIL`); certificate-strength note (archive table); report §5 (envelope numbers); `q_and_a.md` (186×,
  30×).
- Engine `lab/API.md`, `lab/coverage.js`, `examples/pinned.json`, `examples/search-log.json`, `REPRODUCED.md`.
- Handoffs `review/handoffs/W3-B.md` and `W4-I.md`, and the writers' number scripts (read, not run).
- Toolbox stations `tool-coarea`, `tool-integrals`, `tool-matrix-order`, `tool-taylor` and `tool-arrows`, for the
  recalls.
- The rubric: `rewrite-workflow.md`, "Mathematical reviewer", gates 2 and 3, "Lessons from the pilot".

## Method

- I restated every statement with its quantifiers and compared it with the audited, corrected version.
- I recomputed every proof transition by hand. For F4, the derivation is written out in §"F4 verdict".
- I recomputed every number in the three lessons with the engine, loaded as the tests load it.
- For the claims new to these lessons, I also used code paths independent of the writers':
  - the idealized envelope, rebuilt with my own finite differences and mass sums;
  - the per-direction edge sum, with my own root finding and $\sin^2$-substituted quadrature;
  - the flat-stretch family, rebuilt and split at $1.2$ for an exact check;
  - the search-log statistics, recomputed from `search-log.json`.
- I read all three figure modules and checked that each computes what its caption says.

I did not render pages in a browser and did not run the build.

## Summary

| File | Crit. | Mod. | Minor | Pending s_max |
|---|---|---|---|---|
| `t3-edge-parameter.md` | 0 | **1** (EP1) | 10 | 0 |
| `figures/t3-edge-parameter.js` | 0 | 0 | 0 | 0 |
| `t3-rate.md` | 0 | 0 | 3 | 0 |
| `figures/t3-rate.js` | 0 | 0 | 0 (caption point under R2) | 0 |
| `t3-intervals.md` | 0 | 0 | 8 | yes (list in I9) |
| `figures/t3-intervals.js` | 0 | 0 | 0 | live; reads the corrected $s_{\max}$ |

**Every displayed formula, sign, constant and proof step in the three lessons is correct.**

- **Moderate finding (EP1).** One sentence of `t3-edge-parameter` endorses the audit's weaker hypothesis
  ("any measurable $\rho\ge0$"). With that hypothesis **the edge identity is false**, and a counterexample is
  below. The lesson's own continuity assumption is needed, not merely convenient. Auditor A's replacement text for
  the report (F4) has the same defect.
- **Numbers.** Every number not tied to $s_{\max}$ reproduces within its stated rounding. One quadrature claim
  (I3) covers a wider scope than was measured. The new claims all reproduce:
  - 94% against 25% at the old $s_{\max}$; at the corrected $s_{\max}$ they become 94.6% and 27.2%;
  - a median of 47% over 230 candidates;
  - $\lambda^\ast=0.1536$ and a crossing at $0.1196$;
  - 120 of 128 directions.

---

## `t3-edge-parameter.md`

**Checked scope.** All Textbook sections and the Card:

- the statement against F4(e) and its proposed replacement text;
- the proof, Steps 1–8, and the $d_\theta\ge2$ paragraph;
- "Why the statement looks like this";
- "Why not [Edge regular]" (a)–(c), the interpretation, the worked example and the non-example;
- the fixed-reset section, the assumptions, the status and all six exercises;
- the recalls of `tool-coarea` (substitution, coarea, Sard remark, flat case) and `tool-integrals` (Tonelli/Fubini).

### EP1 · moderate · §Assumptions, l. 196 ("The audit's version allows any measurable $\rho\ge0$ with finite integrals; continuity keeps the proof elementary")

**Diagnosis.** The edge integral evaluates $\rho$ only on the acceptance edge $\{(\theta,x):J(\theta,x)=h\}$. That
set is null for $d\theta\,\mathrm{vol}_{\mathcal X}(dx)$: for each $(\theta,\hat x)$ it meets the ray in the single
radius $\bar\varsigma_\theta(\hat x)$. So a merely measurable density is not determined there, and the identity
depends on which version of $\rho$ is used.

**Counterexample.**

- Let $\rho$ be E1's continuous density, and put $\rho'=\rho+\mathbf 1\{J=h\}$.
- Then $\rho'$ is another density of the same $\mu$.
- The ray side (in terms of $f$) is unchanged.
- The edge side grows by $\int\mathrm{vol}_{\mathcal X}(dx)\int_{\Gamma_x(h)}\|\nabla_\theta J\|^{-1}d\mathcal H^{d_\theta-1}$. By the theorem with
  density $1$, this equals $\int\mathrm{vol}_{\mathbb S}(d\hat x)\int_\Theta\bar\varsigma^{\,k+1}/(2h)\,d\theta>0$.

So the identity fails for $\rho'$. The same failure hits Step 1 of the proof, which also reads $\rho$ at
$\varsigma=\bar\varsigma$ (EP2).

**What suffices.** A version of $\rho(\theta,\varsigma\hat x)$ that is continuous in $\varsigma$ at
$\bar\varsigma_\theta(\hat x)$, for almost every $(\theta,\hat x)$. The lesson's "continuous $\rho$" gives it. So does the
canonical version that the ray-form hypotheses already supply:
$$\rho(\theta,\varsigma\hat x)=m(\theta,\hat x)\,f_\theta(\varsigma\mid\hat x)\,\varsigma^{-k},$$
where $m$ is the density of $(\theta,\hat x)$ with respect to $d\theta\,\mathrm{vol}_{\mathbb S}$.

**Repair (lesson).** Replace the sentence with:

> Continuity matters, not only for an elementary proof. The edge integral reads $\rho$ on the acceptance edge,
> a set of measure zero, so a density that is only measurable can be changed there without changing $\mu$, and
> the identity would fail. What is needed is the version of $\rho$ that is continuous in the radius at the
> threshold. A continuous $\rho$ is one, and E1's is continuous.

**Request (coordinator / author).** The F4 replacement text in `audit/links-1-4.md` ("$p\ge0$ measurable") should
add the same condition before it goes into the report. One option: "$p(\theta,\cdot\,\hat x)$ continuous in the
radius on the threshold annulus".

### EP2 · minor · Step 1, l. 97 ("By the recipe, the probability of the pair times the radial density at $\varsigma$ is the density of the triple")

**Diagnosis.** The two descriptions of $\mu$ agree only as measures, so the densities
$\mu_\Theta\nu_\theta f_\theta(\varsigma\mid\hat x)$ and $\rho\,\varsigma^k$ agree only almost everywhere in
$(\theta,\hat x,\varsigma)$. Step 1 evaluates them on the graph $\varsigma=\bar\varsigma_\theta(\hat x)$, a null set. The
step is correct, but it needs the argument:

- for almost every $(\theta,\hat x)$, the two agree for almost every $\varsigma$ (Fubini);
- both are continuous in $\varsigma$ on the annulus: $f$ by the ray-form hypotheses, $\rho$ by assumption;
- so they agree for **every** $\varsigma$ in the annulus, in particular at $\bar\varsigma$;
- pairs with $m(\theta,\hat x)=0$ contribute $0$ to both sides.

**Repair.** Add one sentence: "Both densities are continuous in the radius, so agreeing for almost every radius
means agreeing at every radius, in particular at $\bar\varsigma$ ([[tool-integrals]], two continuous densities
agree)." The toolbox lemma `lem-unique` is exactly the tool.

### EP3 · minor (false sentence; fix before teaching) · l. 64 ("The hypothesis must forbid flat stretches, and nothing more: isolated flat points…"); l. 170 ("forbids exactly one thing: a stretch of plants of positive length"); l. 137 ("such plants are isolated")

**Diagnosis.** The hypothesis is that the critical **set** has length zero. "Stretch" (an interval) and
"isolated" understate it in both directions.

- **A positive-length critical set with no interval also breaks the identity.** Take a fat Cantor set
  $Z\subset\Theta$, of positive length and with no interval, and $\bar\varsigma(\theta)=c+\int_\alpha^\theta
  \mathrm{dist}(t,Z)\,dt$. This is $C^1$ and strictly increasing, with $\bar\varsigma'=0$ exactly on $Z$. The area formula
  gives $|\bar\varsigma(Z)|\le\int_Z|\bar\varsigma'|=0$. So Step 5 drops $\int_ZG\,d\theta>0$, and there is no flat stretch.
- **A null critical set need not be isolated.** A null Cantor set is allowed, and the proof handles it: Step 3 has
  countably many pieces, and Step 6 gives finiteness for almost every radius.

For E1, the critical points are isolated (EP8), so nothing taught about E1 changes.

**Repair.**

- l. 64: "The hypothesis must forbid a set of plants of positive length on which $\bar\varsigma'=0$. A flat stretch
  is the simplest such set. Critical plants that form a set of length zero are harmless, isolated or not."
- l. 170: "forbids one thing: a set of critical plants of positive length, of which a flat stretch is the simplest
  example."
- l. 137: "such plants form a set of length zero".

Note for the coordinator: `tool-coarea` l. "Isolated critical points are allowed; a stretch … is not" is fine as
stated, because it does not claim "only".

### EP4 · minor · l. 121 ("for a smooth $\bar\varsigma$ the radii $\bar\varsigma(\theta)$ at critical plants always form a set of length zero (Sard's theorem)")

**Diagnosis.** For $\bar\varsigma:\mathbb R^{d_\theta}\to\mathbb R$, Sard's theorem needs class $C^{d_\theta}$. Under
the theorem's hypothesis ($C^1$) it can fail for $d_\theta\ge2$: Whitney's example is a $C^1$ function on
$\mathbb R^2$ that is non-constant along an arc of critical points. The proof never uses Sard, because the coarea
formula handles critical values by itself (see the F4 verdict). So this is a precision point only. `tool-coarea`
says Sard is "automatic", which has the same gap.

**Repair.** Write "for a $\bar\varsigma$ with $d_\theta$ continuous derivatives (Sard's theorem; the proof does not need
it)". The same edit applies to `tool-coarea`, §edge-substitution, "with several parameters".

### EP5 · minor · l. 129, (a) ("'the edge integral is continuous at $h$' holds exactly when the edge integral at $h$ equals the ray density at $h$")

**Diagnosis.** Write $\mathcal E$ for the edge integral and $\mathcal T$ for the ray density. From $\mathcal E=\mathcal T$
almost everywhere and $\mathcal T$ continuous, only one direction follows:
"$\mathcal E$ continuous at $h$ $\Rightarrow$ $\mathcal E(h)=\mathcal T(h)$". The converse fails: $\mathcal E$ may
misbehave on null sets of levels that accumulate at $h$. The audit states it carefully: the clause is equivalent to
"$\mathcal E(h)=\mathcal T(h)$ **and** $\mathcal E$ is continuous at $h$". The circularity point stands either way.

**Repair.** "…holds only if the edge integral at $h$ equals the ray density at $h$, which is the statement to be
proved."

### EP6 · minor · Proof, l. 94 ("written out for one scalar parameter, $\Theta=[\alpha,\beta]$") against the statement's general compact $\Theta\subset\mathbb R$

**Diagnosis.** For $d_\theta=1$, the statement allows any compact $\Theta$, but the proof treats an interval. The
statement is still true. One fix applies the proof to $G\,\mathbf 1_\Theta$ on each component interval. Another
uses the area formula, which also gives finiteness of the edge for almost every radius (Banach indicatrix:
$\int\#\big(\Theta\cap U\cap\bar\varsigma^{-1}(\varsigma)\big)\,d\varsigma=\int_{\Theta\cap U}|\bar\varsigma'|<\infty$).

**Repair.** Either state $d_\theta=1$ with $\Theta$ a finite union of closed intervals and add "apply the proof to
each interval", or add one sentence on general $\Theta$.

### EP7 · minor · Step 8, l. 118 (measurability)

**Diagnosis.** Two technical points are left implicit:

- the exceptional directions must form a measurable null set (or lie inside one);
- the single integral $\int\mathrm{vol}_{\mathcal X}(dx)\int_{\Gamma_x(h)}\cdots$ needs the edge sum to be jointly
  measurable in $(\hat x,\varsigma)$.

The iterated, polar form (\ref{edge-sum}) needs only that $\hat x\mapsto R(\hat x)$ is measurable, and it is: its
integrand is continuous. Integrability is fine, since
$\int\mathrm{vol}_{\mathbb S}\int_\Theta|G|\le\mathrm{vol}_{\mathbb S}(\mathbb S)\,|\Theta|\sup|G|<\infty$ (I recomputed this).

**Repair (optional).** One sentence: "We read \ref{edge-form} as the iterated integral \ref{edge-sum}; joint
measurability, needed to write it as one integral over $x$, holds but is not shown here."

### EP8 · minor · l. 133 ("E1 satisfies all three … in each direction $\partial_\theta\hat J$ vanishes at most at isolated plants")

**Diagnosis.** The evidence is engine output on 128 directions. The engine finds one interior minimum in each of
120 directions, plus an interior maximum at $\theta=2.4173$ in 2 of them. The hypothesis concerns almost every
direction of the continuum. There is a short complete argument:

- $B(\theta)$ is real-analytic on $\theta>0$, so $\theta\mapsto\hat J_\theta(\hat x)$ is analytic;
- its critical points are therefore isolated unless it is constant;
- it is constant only if $\hat x^\top\partial_\theta P_H(\theta)\hat x\equiv0$, which confines $\hat x$ to the null
  cone of some nonzero $\partial_\theta P_H(\theta)$, at most four points of the circle.

**Repair.** Add that sentence. It is the argument the audit's replacement text suggests ("real-analytic … not
constant").

### EP9 · minor · l. 130 ("an interior minimum near $\theta\approx0.7$")

**Diagnosis.** The minima lie in $[0.520, 0.716]$, with median $0.701$; 108 of the 120 lie in $[0.6,0.8]$. Two
directions also have an interior maximum at $2.417$. The count of 120 of 128 is exact.

**Repair.** "an interior minimum between $\theta\approx0.52$ and $0.72$ (median $0.70$)".

### EP10 · minor · Card statement, l. 260 ("$-\nabla C(K)=f_J(h)\,\bar g_h=\int\cdots$")

**Diagnosis.** The middle term is undefined when $f_J(h)=0$. The Textbook (l. 90) explains why the identity is
written with $-\nabla C$; the Card drops that.

**Repair.** "$-\nabla C(K)=\int\cdots$ (which is $f_J(h)\,\bar g_h$ when $f_J(h)>0$)".

### EP11 · minor (status) · l. 203 ("no second agent has reviewed it")

After this review, that sentence becomes stale. Suggested wording: "checked by a second agent (M3, this review),
with the continuity correction EP1; the author has not reviewed it". Keep "proof from the audit, not yet in the
report" and the `pending` source status. Nothing should be called proof-checked.

**Verified as correct (no finding):**

- the statement's three hypotheses against F4(e);
- Steps 2–7: the $C^1$ argument, the open-set decomposition, the substitution, Tonelli, the Lipschitz image of a
  null set, the Rolle-based finiteness, and the weight algebra $G/|\bar\varsigma'|=\varsigma^k\rho\,g/|\partial_\theta J|$;
- positive and negative parts, with bounded $G$;
- the $d_\theta\ge2$ coarea paragraph;
- (b) of "Why not [Edge regular]", including definiteness on a connected circle;
- (c);
- the interpretation's arithmetic, including the 80.2% share;
- the fixed-reset section: it correctly presents the case as open, which the engine test of one family does not
  settle;
- every exercise answer.

## `figures/t3-edge-parameter.js`

**Checked.** The curve and the pieces (`edgeDirection`), the roots and the bars (`weightRadial` $=\pi f(\varsigma)/|\partial_\theta J|$,
which matches $\rho$ for $k=0$), and the flat-cost shading at 10% of the direction's maximum $|\partial_\theta\hat J|$.

- The per-direction comparison runs `edge()` and `coverage()` on a one-direction copy of the family, which is
  "this direction's edge integral against its ray-form value".
- The flat-stretch family uses $m(\theta)$ exactly as the lesson states, and $m$ is $C^1$. The plateau share is
  $0.35\times f_J$ of the family restricted to $[0.5,1.2]$.
- The direction slider covers 0–179°. That is enough, because $\hat J_\theta(-\hat x)=\hat J_\theta(\hat x)$.

The caption matches. **No findings.**

---

## `t3-rate.md`

**Checked scope.** All Textbook sections and the Card:

- the statement against §2.8 with F2 and F12;
- both proofs line by line, including both equality cases and the exact crossing;
- "Why", the E1, E1c, E3 and E5 examples, scope, assumptions, status and all six exercises;
- the recall of Cauchy–Schwarz in its lower-bound form and equality case (`tool-arrows` `cs-lower`), and of the
  turn identity.

The mathematics is correct throughout. Every number reproduces (table below), including:

- E1's near-equality, the four cosines and the four ratios at $\lambda=0.25,0.5,0.75,0.9$;
- E1c's $\lambda^\ast=0.15360$, crossing $0.11964$, $\dot c_1(0.15)=0.03598$ and $\dot c_1(0.10)=-0.03023$;
- the search statistics (1,508 defined, 0 violations, 230, median 0.4697, q10 0.0673, 12 at or above 0.99, E1 the
  tightest at 0.99997, and 577 of 1,278);
- E3 and E5.

The scope statements are honest: E1 is called a property of E1, the search claim names the search quadrature
(16 × 64), and the E1c disclosure is present.

### R1 · minor · Statement (ii), l. 83 ("in general the sign of $\dot c_1$ changes at the smaller weight")

It is at most $\lambda^\ast$, with equality in the worst case (Step 6). The Card already says "$\le$".

**Repair.** "…changes at the weight $c/(c+\langle\bar g_h,b\rangle)\le\lambda^\ast$".

### R2 · minor · Figure caption, l. 155 ("the tip of $-\bar g_h$ lies in it (here it lies on its rim)")

Since $\epsilon_B$ is **defined** as $\|b-\bar g_h\|$, the tip of $-\bar g_h$ always lies on the rim. "Here" suggests a
special case.

**Repair.** "…lies in it (by the definition of $\epsilon_B$, on its rim)".

### R3 · minor (nit) · E5 paragraph, l. 173 ("The band's two cheapest conditions have mean $b$")

The band holds exactly two conditions, the two cheapest of the nine (costs 0.6021 and 0.6546).

**Repair.** "The band holds the two cheapest conditions; their mean is $b=[0.2230;\ 0]$".

## `figures/t3-rate.js`

**Checked.**

- $b$, $\bar g_h$, $\epsilon_B$, $f_J$, $\hat D_i$, the turn and $M_\lambda$ come from `arms()` at the slider's
  $\lambda$.
- The three feet sit at $\langle-b,e\rangle=M_\lambda$, at $\langle-\bar g_h,e\rangle$ and at $M_\lambda-\epsilon_B$, from
  $-b-\epsilon_Be$.
- E3's stand-in is the gradient of the out-of-band start, with $\epsilon=\|g_{\rm rej}-b\|$.
- The E1c ruler marks `conflict.lambdaThreshold` and $c/(c+\langle\bar g_h,b\rangle)$.
- The unit circle's enlargement is disclosed in the note.

The code computes what the caption says (caption wording: R2).

---

## `t3-intervals.md`

**Checked scope.** All Textbook sections and the Card:

- the statement against the report lemma with B6 and B2;
- the proof: degree sorting of the 12 products, which products go into $V_{j3}$ and $V_{j4}$, the induction with
  $|V|$ and congruence, homogeneity for real $s$, the norm recursion and its unrolling to $T_i$, $\gamma_i$ at
  $s_{\max}$, the set inclusions, and measurability;
- the envelope section;
- the $H=2$ worked example, every matrix and every term matrix;
- the $H=6$ example, the masses, the non-example, the assumptions, the status and all six exercises;
- the recalls of `tool-matrix-order` facts 1–4 and of `tool-taylor`'s integral remainder.

The lemma and its proof are correct.

### I1 · minor · l. 22 ("One pass of a recursion per plant and per arm gives matrices from which the interval for any $s$ follows")

The centre follows from one pass, since $S_{Hk}(s\hat D_i)=s^kS_{Hk}(\hat D_i)$. The half-width the certificate uses,
$\hat x^\top\overline Z_H(s\hat D_i)\hat x$, does not. As Move 4 itself says (l. 133), $\overline Z_H(s\hat D_i)$ is not $s^3$
times a fixed matrix, so its recursion is rerun for each $s$ (`certificate()` does this, about 1 ms per $s$). Only
the cruder half-width $s^3T_i$ follows from one pass, and only for $s\le s_{\max}$.

**Repair.** "One pass per plant and per arm gives the centre for every $s$. The half-width needs a cheap rerun of
the $\overline Z$ recursion for each $s$ (or, more crudely, $s^3T_i$ from the same pass, for $s\le s_{\max}$). No new
rollout is needed."

### I2 · minor (false attribution) · l. 354 ("The growth is faster than cubic because $G_1=G+sE$ grows with $s$")

The injected $V_{j4}(s\hat D_i)=s^4V_{j4}(\hat D_i)$ also grows faster than cubic, and at $s=3$ it is the main cause.
For $\hat x^\top\overline Z_H\hat x/s^3$ at $\theta=1$, $(1,0)$, arm 1:

| $s$ | Full | $G$ in place of $G_1$ | $V_{j4}$ dropped | Both changes |
|---|---|---|---|---|
| 1 | 0.0380 | 0.0367 | 0.0308 | 0.0294 |
| 3 | 0.0584 | 0.0512 | 0.0366 | 0.0294 |

**Repair.** "…because the degree-4 injections scale as $s^4$, and because $G_1=G+sE$ grows with $s$ and carries
$\overline Z$ through $H-1$ congruences. At $s=3$ the first effect is the larger."

### I3 · minor (scope of a numerical claim) · l. 334 ("doubling the plant nodes moves the certificate masses by at most $2.3\times10^{-8}$ … doubling the directions moves every mass by at most $3.3\times10^{-15}$")

The writer measured this only at $s=s_{\max}$ (`w4i-numbers.js`), but the sentence covers the three listed steps.

- **Plant-node doubling.** At $s=0.5$ the certificate masses move by $9.2\times10^{-8}$.
- **Direction doubling.** At $s=0.1$ the masses move by $1.2\times10^{-14}$.
- **True coverage.** It moves by up to $4.7\times10^{-15}$ under plant-node doubling.

None of this changes a printed (six-decimal) digit.

**Repair.** "…by at most $9.2\times10^{-8}$ (at $s=0.5$; $2.2\times10^{-8}$ at $s_{\max}$) … every mass by at most
$1.3\times10^{-14}$".

### I4 · minor · l. 79 ("The envelope's lower end sits a full curvature term below the truth")

On this ray the grid maximum of $|J''|$ is attained at $r=0$, so $C=2k_1$. The lower end is
$\hat J-sa-k_1s^2$, and the truth is about $\hat J-sa+k_1s^2$. The gap, $0.1012$, is two curvature terms
($k_1s^2=0.0509$), matching l. 71's $(k+\tfrac12C)s^2\ge2ks^2$.

**Repair.** "…sits about two curvature terms ($2k_1s^2$) below the truth".

### I5 · minor · l. 89 ("computing and bounding $2H-2$ higher coefficients")

`COV-TAIL` bounds $\sum_{k\ge2}$, which is the $2H-1$ coefficients $k=2,\dots,2H$.

**Repair.** "$2H-1$ coefficients beyond the linear one".

### I6 · minor · l. 47 ("four facts about symmetric matrices, each proved there")

`tool-matrix-order` proves them for $2\times2$. It carries them to $n\times n$ via the $n\times n$ spectral theorem,
which it recalls but does not prove. The lemma is stated for $n\times n$.

**Repair.** "…each proved there for $2\times2$ matrices, and carried over to $n\times n$ given the spectral theorem".

### I7 · minor · Exercise "Signed versus absolute", l. 423 ("nothing beyond second order … Here the degree-3 and degree-4 products vanish, so $\overline Z=0$")

That one ray's cost is exactly quadratic does not make the matrices $V_{j3}$ and $V_{j4}$ vanish. Other directions,
and the cross terms, can carry them.

**Repair.** State it as an assumption: "Suppose also that the degree-3 and degree-4 products vanish (as they do for
$H=1$, where $P_1=W_K$ is exactly quadratic in $K$)."

### I8 · minor (nits) · l. 124 and l. 156

- l. 124: "The only absolute value … is applied at third order" should read "at third and fourth order".
- l. 156: "$a_i$ the alignment of [[t3-edge]]" points to a different station from the recall at l. 45.

### I9 · pending s_max correction (not writer errors)

These quote E1's old $s_{\max}=0.3135$. The current engine gives $0.308548$ (values below).

- l. 77–79: idealized envelope $0.000599\to0.000638$; signed $0.002234\to0.002221$; true $0.002368\to0.002348$. So
  "a quarter … 94%" becomes **27.2% and 94.6%**. The ray $[5.03306, 5.13480]$, $[5.13382, 5.13579]$ and true
  $5.13428$ need recomputing.
- l. 140–142: "$s_{\max}=0.3135$"; $T_1=0.0834$ at the middle value; l. 303 $\gamma_1=1.1781\to1.1769$; l. 312 weight
  $3.71\to3.68$ and $T_1(1)=0.08337\to0.08289$.
- l. 318: the $s_{\max}$ row becomes true $5.13775$, linear $5.08898$, quadratic $5.13825$, error
  $-5.0\times10^{-4}$, half-width $9.4\times10^{-4}$.
- l. 324: the three strengths become $9.39\times10^{-4}\le9.55\times10^{-4}\le2.43\times10^{-3}$.
- l. 326: "at most $0.68$" becomes $0.686$.
- l. 331, 334: the masses at $s_{\max}$ become arm 0: $0.707437\le0.707489\le0.707545$; arm 1:
  $0.709766\le0.709838\le0.709872$; certified $0.002221$ against true $0.002348$.
- l. 292–293: $T(H{=}2)=3.0946\times10^{-3}\to3.0934\times10^{-3}$; $0.3^3T=8.352\times10^{-5}$, still above
  $8.281\times10^{-5}$.
- l. 363: $T_0=0.09884\to0.09814$, $s^3T_0=2.669\to2.650$, still below $2.785$, so the point stands.
- Exercise l. 417–419: recompute the ray bracket at the new $s_{\max}$.
- Card l. 454.

The live figure reads `constants().sMax` and needs no edit.

**Verified as correct (no finding).**

- Statement (i)–(v): every quantifier, with B6 and B2 applied.
- Steps 1–8, including the degree argument for exact truncation and the measurability of the certificate sets.
- The envelope algebra (l. 62, l. 71).
- Every $H=2$ matrix and term matrix:
  - $Z_2=V_{13}+V_{14}$ to $2\times10^{-16}$;
  - the bracket touches at $105.86^\circ$, where $Z=\overline Z=1.5215\times10^{-3}$;
  - $\lambda_{\min}(\overline Z_2+Z_2)=3.29\times10^{-4}$;
  - $\langle g_z,\hat D_1\rangle=-0.6961$;
  - homogeneity ratios $0.3$, $0.09$, $0.027$, $0.0081$.
- The $H=6$ coefficients, $V$ norms and costs at $s=0.1,0.2,0.5,1,2,3$.
- The masses at $s=0.1,0.5,1,2$.
- $s_{\rm cert}=0.72955$ and $s_{\rm end}=0.97456$.
- The scalar exercise.
- The ray-mass arithmetic.
- The quoted source numbers:
  - 201 updates, largest value $-0.156$, rise up to $0.203$ (report §5, l. 640–642);
  - 186× and 30× (`q_and_a.md` l. 188, 314);
  - 33, 62 and 182 of 265 (certificate-strength note, table).

## `figures/t3-intervals.js`

**Checked.**

- $Z_j$ and $\overline Z_j$ come from `intervals()` on the horizon-$j$ family. That equals the $j$-th iterate,
  because the recursion runs forward from $S_0=0$.
- $T_i$ is computed at `constants().sMax` from the unit-move $V$'s.
- The bracket band uses $\hat x^\top\overline Z_H\hat x$ at each $s$.
- The log–log slopes are 2 for the linear error and 3 for the quadratic error and the half-width.
- The certificate ellipses use $\mathcal U_i$, $P_H(K+s\hat D_i)$ and $\mathcal L_i$, with masses over the
  engine's 128 directions.
- The `loewner-polar step` preset is consistent with `tool-matrix-order`'s worked step: $X=Z_{j+1}$, $Y=\overline Z_{j+1}$.

**No findings.**

---

## F4 verdict: the direct proof of the edge identity

**Verdict: correct, given the lesson's own hypothesis that $\rho$ is continuous.** Two of Auditor A's points need
correcting:

- the claim that "measurable $p$" suffices is false (EP1);
- Step 1's identification of densities on a null set needs one sentence (EP2).

The remaining points (EP4–EP7) are precision fixes. The derivation I checked follows, for one direction $\hat x$.

1. **$C^1$.** $P_H(K,\theta)$ is a polynomial in the entries of $A(\theta)$ and $B(\theta)$, with $K,Q,R$ fixed. So
   $A,B\in C^1$ on a neighbourhood of $\Theta$ gives $\hat J_\theta(\hat x)\in C^1$. The domain gives $P_H\succ0$, hence
   $\hat J>0$, so $\bar\varsigma=(h/\hat J)^{1/2}\in C^1$. Its derivative is
   $\bar\varsigma'=-\tfrac12h^{1/2}\hat J^{-3/2}\partial_\theta\hat J=-\bar\varsigma^3\partial_\theta\hat J/(2h)$, using
   $h^{1/2}\hat J^{-3/2}=\bar\varsigma^3/h$. So $\{\bar\varsigma'=0\}=\{\partial_\theta\hat J=0\}$. **Yes, $C^1$.**
2. **Ray side with the power $k$.** The triple $(\theta,\hat x,\varsigma)$ has density
   $m(\theta,\hat x)f_\theta(\varsigma\mid\hat x)=\rho(\theta,\varsigma\hat x)\varsigma^k$ with respect to
   $d\theta\,\mathrm{vol}_{\mathbb S}\,d\varsigma$, at every $\varsigma$ in the annulus, by EP2's continuity argument. So
   $\langle f(\bar\varsigma)\bar\varsigma^3\hat g/(2h)\rangle=\int\mathrm{vol}_{\mathbb S}(d\hat x)\int_\Theta G\,d\theta$ with
   $G=\rho(\theta,\bar\varsigma\hat x)\bar\varsigma^{\,k+3}\hat g/(2h)$, and with $\bar\varsigma^{\,k+1}$ for $f_J$. **The power is
   $k+3$ (or $k+1$), as written.**
3. **Coarea and its Jacobian.** On each monotone piece, $d\varsigma=|\bar\varsigma'|\,d\theta$. At an edge point,
   $\bar\varsigma=\varsigma$, $|\bar\varsigma'|=\varsigma^3|\partial_\theta\hat J|/(2h)=\varsigma|\partial_\theta J|/(2h)$,
   $g=\varsigma^2\hat g$ and $\partial_\theta J=\varsigma^2\partial_\theta\hat J$. So
   $$\frac{G}{|\bar\varsigma'|}=\frac{\rho\varsigma^{k+3}\hat g}{2h}\cdot\frac{2h}{\varsigma^3|\partial_\theta\hat J|}=\varsigma^k\rho\frac{g}{|\partial_\theta J|},$$
   and the same with $g\to1$ for $f_J$. This agrees with F4(e)'s form
   $\hat g\rho\Phi^{k+3}/(2h\|\nabla\Phi\|)$, through $\|\nabla\Phi\|=\Phi^3\|\nabla_\theta\hat J\|/(2h)$. **Correct, including
   the radial weight $\varsigma^k$, which reassembles $\mathrm{vol}_{\mathcal X}$.**
4. **The null critical set suffices; it is not necessary.**
   - The edge side equals $\int_{\Theta\cap\{\bar\varsigma'\ne0\}}G\,d\theta$, both by the 1D argument (Steps 3–6) and, for
     $d_\theta\ge2$, by coarea applied to $G\,\mathbf 1_{\{\nabla\bar\varsigma\ne0\}}/\|\nabla\bar\varsigma\|$.
   - It misses exactly $\int_ZG\,d\theta$, where $Z$ is the critical set. The hypothesis $|Z|=0$ makes this $0$.
     The weaker condition $G=0$ almost everywhere on $Z$ would also do.
   - Critical values never matter. Coarea with the indicator of $Z$ gives
     $0=\int_Z\|\nabla\bar\varsigma\|=\int d\varsigma\,\mathcal H^{d_\theta-1}(Z\cap\{\bar\varsigma=\varsigma\})$. So, for almost every
     radius, the infinite weights sit on an $\mathcal H^{d_\theta-1}$-null part of the level set, whether or not $Z$ is
     null and with no Sard's theorem needed. This is also why "for almost every $x$ the integrand is finite" holds.
5. **Fubini/Tonelli over directions.**
   - $G$ is continuous on compact $\Theta$, hence bounded, uniformly in $\hat x$: $\rho$ is continuous on the compact set
     $\{(\theta,\bar\varsigma_\theta(\hat x)\hat x)\}$, and $\hat g$ and $\bar\varsigma$ are continuous on
     $\Theta\times\mathbb S$.
   - $\mathrm{vol}_{\mathbb S}$ is finite, so $\int\mathrm{vol}_{\mathbb S}\int_\Theta|G|<\infty$.
   - The edge sum is therefore absolutely integrable over $(\hat x,\varsigma)$: Tonelli on $|G|$ through the per-direction
     identity, then Fubini.
   - Within a direction, Step 5's exchange of the countable sum and the $\varsigma$-integral is monotone convergence
     on nonnegative terms (positive and negative parts). **The sign and integrability conditions are met.**
     Measurability: EP7.
6. **The $p=1$ weight $\rho/|\partial_\theta J|$.** It follows from 3 and Step 6: for almost every radius each root is
   in exactly one monotone piece, each piece holds at most one root, and roots are finitely many by the Rolle and
   accumulation argument. **Correct.**
7. **What else I tested.**
   - **$\theta^\ast$ on $\partial\Theta$.** For $d_\theta=1$ the endpoints give two radii, a null set. For $d_\theta\ge2$
     the coarea formula is applied over $\Theta$ itself, boundary included, so the notes' "null $\partial\Theta$" is not
     needed.
   - **Non-isolated roots.** Allowed: finitely many roots for almost every radius, even when the critical set is an
     uncountable null set.
   - **Directions where $\partial_\theta\hat J$ vanishes on a positive-length set.** Harmless on a
     $\mathrm{vol}_{\mathbb S}$-null set of directions. On a positive-measure set they break the identity (the lesson's
     flat-stretch non-example), unless $\rho=0$ there.
   - **What is missing.** Only the version of $\rho$ (EP1/EP2). The positive-length critical sets without an
     interval (EP3) concern the lesson's wording, not the proof.

**Numerical corroboration (independent code).**

- **Per direction, E1, $\hat x=(1,0)$.** My root finding and quadrature give $f_J$-share $0.0359968704$ and gradient
  $[0.060533054,\ -0.023824602]$. The ray form gives $0.0359968697$ and $[0.0605331,\ -0.0238246]$. The relative
  difference is $2\times10^{-8}$, limited by my finite-difference $\partial_\theta\hat J$.
- **Whole family.** `edge()` against `coverage()`: $f_J$ to $9.6\times10^{-12}$, $f_J\bar g_h$ to $2.4\times10^{-11}$,
  20,416 roots, 0 unconverged panels.
- **Flat stretch.** Splitting the ray form at $\theta=1.2$ gives edge + plateau share $=$ ray to $9.6\times10^{-15}$.
  The theorem's mechanism (exactly $\int_ZG$ is lost) is thus confirmed to rounding.

**Status recommendation.** Keep "proof from the audit, not yet in the report", `review = "pending"`, and "checked
numerically". After EP1 and EP2 are applied, the station may say "checked by a second agent (M3)". It is still not
author-checked and not proof-checked in the contract's sense.

---

## Every number recomputed

✓ means it reproduces within the stated rounding. "P" means pending s_max correction (I9). Engine at `157d9b79…`
unless noted; s_max-independent rows were also run on `d4044216…`, with identical results.

### `t3-rate`

| Claim (line) | Lesson | Recomputed | |
|---|---|---|---|
| E1 $f_J$, $\bar g_h$ (35) | 0.03234, [1.1308 −0.2855] | 0.0323384, [1.130826 −0.285470] | ✓ |
| E1 $b$, $\hat D_0$, $\hat D_1$ (31) | [1.1792 −0.6956], [−0.8539 −0.5205], [−0.9468 0.3218] | [1.179236 −0.695608], [−0.853872 −0.520483], [−0.946793 0.321844] | ✓ |
| Turn, length, angle, $M_\lambda$ (32–34) | [−0.0929 0.8423], 0.8474, 50.1°, 0.8207 | 0.847436, 50.139°, 0.820716 | ✓ |
| $\epsilon_B$; band error (36, 118) | 0.41299; [0.0484 −0.4101] | 0.412985; [0.048410 −0.410138] | ✓ |
| Known part, worst error, bound (119–121) | 0.022491, 0.011318, 0.011174 | 0.0224915, 0.0113176, 0.0111737 | ✓ |
| $\dot c_0$, $\dot c_1$, difference (122) | 0.026420, 0.037594, 0.011174 | 0.0264204, 0.0375944, 0.0111741 | ✓ |
| Full-precision gap (124) | 0.0111741 vs 0.0111737, $3.3\times10^{-7}$ | $3.29\times10^{-7}$ | ✓ |
| quadError (116) | $<10^{-15}$ | cdotDiff $6.3\times10^{-16}$, bound $6.3\times10^{-16}$ | ✓ |
| Unit turn $e$; cosine (126) | [−0.1096 0.9940]; −0.99997 | [−0.109649 0.993970]; −0.999971 | ✓ |
| Threshold pull (126) | 0.4077 | 0.407743 | ✓ |
| Band size "six conditions" (126) | 6 | 6 | ✓ |
| Cosine and ratio at λ = 0.25 / 0.5 / 0.9 (128) | −0.961/97.7%; −0.992/99.4%; −0.997/99.7% | −0.96095/0.9770; −0.99208/0.9940; −0.99735/0.9967 | ✓ |
| Search: 230; median; < 7% for a tenth; 12 (5.2%); E1 tightest (131) | as stated | 230; 0.4697; q10 0.0673 (26 of 230 below 0.07); 12; max 0.999971 = E1's parameters | ✓ |
| Defined 1,508, 0 violations (132) | as stated | 1,508; 0 | ✓ |
| $c$ (37, 134, exercise) | −0.8911 (−0.8910 by hand) | −0.891075 | ✓ |
| $\|\bar g_h\|$ (exercise) | 1.1663 | 1.166302 | ✓ |
| 577 of 1,278 (178) | as stated | 577 / 1,278 | ✓ |
| E1c family, $K$, $h$, $w$, λ (142) | dt 0.5, [0.25, 4], drag 0.5, R 1, H 6, [0.3107 0.3612], 13.93, 1.393, 0.75 | same | ✓ |
| E1c quadrature (142) | $\epsilon_B\le5\times10^{-7}$, rates $\le3\times10^{-8}$ | $4.8\times10^{-7}$; $\le2.5\times10^{-8}$ | ✓ |
| E1c $f_J$, $\bar g_h$, $\|\bar g_h\|$, $b$, $\epsilon_B$, $D_0$, $\|D_0\|$ (144) | 0.020101, [−1.07193 −4.51969], 4.64507, [−2.39988 −3.54592], 1.64672, [−0.00746 −0.55744], 0.55749 | 0.0201008, [−1.071932 −4.519692], 4.645067, [−2.399882 −3.545921], 1.646718, [−0.0074611 −0.5574429], 0.557493 | ✓ |
| E1c $c$, $\dot c_0$ (145) | 2.5275, −0.09113 | 2.527468, −0.0911297 | ✓ |
| E1c β, $\lambda^\ast$, $\dot c_1$ (146) | 13.9275, 0.1536, 0.08647 | 13.92754, 0.153599, 0.0864696 | ✓ |
| E1c $\langle\bar g_h,b\rangle$, crossing (147) | 18.599, 0.1196 | 18.59898, 0.119635 | ✓ |
| E1c $\dot c_1$ at 0.15 / 0.10 (147) | 0.0360 / −0.0302 | 0.035981 / −0.030235 | ✓ |
| E1c turn, length, $M_\lambda$, bound, difference, ratio (148) | 145.3°, 1.9088, 4.1168, 0.09477, 0.17760, 53% | 145.26°, 1.908791, 4.116804, 0.0947728, 0.177599, 0.5336 | ✓ |
| E1c cosine, threshold pull (148) | +0.31, 4.629 | +0.3109, 4.628812 | ✓ |
| E3 costs, band, $b$, $g_{\rm rej}$ (165) | 1.37, 1.2925, {acc}, [0 −0.9], [−1.2 0] | same (band index 1 = accepted) | ✓ |
| E3 $D_0$, $D_1$, $\hat D_i$, turn, $M_\lambda$ (166) | [0.6 0.45], [0.4286 0.5786], [0.8 0.6], [0.5952 0.8036], 16.6°, 0.28873, 0.63450 | same; 16.601°, 0.288734, 0.634499 | ✓ |
| E3 $\bar a_0$, $\bar a_1$ (166) | 0.54, 0.7232 | 0.54, 0.723201 | ✓ |
| E3 rates on $g_{\rm rej}$ (167) | 0.9600, 0.7143 | 0.96, 0.714273 | ✓ |
| E3 at $s=0.05$ (168) | 1.3238 / 1.3353; coverage 1 vs 1/2 | 1.323825 / 1.335305; 1 vs 0.5 | ✓ |
| E3 stand-in bound, truth (171) | −0.2499, −0.2457 | −0.249899, −0.245727 | ✓ |
| E5 low $h$: $\|\text{turn}\|$, $M_\lambda$, $b$, $\bar g_h$, $\epsilon_B$ (173) | 2, 0.2230, [0.2230; 0], [−0.0466; 0], 0.2696 | 2, 0.222990, same, −0.046598, 0.269588 | ✓ |
| E5 low $h$: $\dot c_0$, $\dot c_1$, bound (173) | 0.01540, −0.01540, −0.03079 | ±0.0153966, −0.0307933 (= difference) | ✓ |
| E5 default (173) | $\dot c_0=\dot c_1=0.03760$ | 0.0375968 | ✓ |

### `t3-edge-parameter`

| Claim (line) | Lesson | Recomputed | |
|---|---|---|---|
| E1 $f_J$, $\bar g_h$ (32) | 0.03234, [1.1308 −0.2855] | as above | ✓ |
| $\rho=\tfrac12f$; $k=0$ and $k=1$ equivalence (39) | stated | by hand | ✓ |
| 120 of 128 directions (130, exercise) | 120/128 | 120/128 (minima at 0.520–0.716; 2 directions also have a max at 2.417) | ✓ (EP9) |
| $\hat J$ at 0.5 / 0.70802 / 2.5 (148) | 5.6807 / 5.2724 / 5.9629 | 5.680674 / 5.272412 (θ = 0.708021) / 5.962914 | ✓ |
| $\bar\varsigma$ at the same points (148) | 1.33744 / 1.38825 / 1.30540 | 1.337435 / 1.388251 / 1.305399 | ✓ |
| Edge plants at ς = 1.37197 (150) | {0.56387, 0.99310} | {0.563880, 0.993059} | ✓ |
| Slopes (151) | −4.6272, +1.1416 | −4.626480, 1.141567 | ✓ |
| ρ (152) | 0.5 × 0.53531 = 0.26766 | 0.535313; 0.267657 | ✓ |
| Weights, shares, sum (152) | 0.05784, 0.23446; 19.8/80.2%; 0.29230 | engine 0.057853, 0.234464; 19.79/80.21%; 0.292317 (the lesson's 0.05784 and 0.29230 are hand quotients of the rounded inputs; last-digit nit) | ✓ |
| $g$ at both plants (153) | [2.1327 0.0672], [1.7075 −0.9142] | [2.132647 0.067109], [1.707536 −0.914174] | ✓ |
| Weighted sum (153; exercise) | [0.52372 −0.21046]; [0.52370 −0.21045] | [0.523730 −0.210457] | ✓ |
| Mean (exercise) | [1.7917 −0.7200] | [1.791671 −0.719966] | ✓ |
| ς = 1.385: plants, slopes, weights (154) | 0.6325, 0.8091; −1.4579, 0.8103; 0.18204, 0.32752 | 0.632546, 0.809095; −1.457879, 0.810303; 0.182038, 0.327518 | ✓ |
| ς = 1.32: one plant; ς = 1.36: two (exercise) | 2.0159; 0.5338, 1.1536 | 2.015878; 0.533816, 1.153641 | ✓ |
| Direction (1,0): edge vs ray (155) | 0.0359968697 both, $5\times10^{-13}$ | ray 0.0359968697243 (independent edge 0.03599687041) | ✓ |
| Direction gradient (155) | [0.0605331 −0.0238246] | [0.0605331 −0.0238246] | ✓ |
| Whole family (156) | 0.032338350302, [0.0365690394 −0.0092316323], $2.4\times10^{-11}$, 20,416, 0 | 0.0323383503024, [0.0365690394 −0.0092316323], max relative $2.37\times10^{-11}$, 20,416, 0 | ✓ |
| Flat (1,0): level, end (175) | 1.35681, 1.32555 | 1.356810, 1.325548 | ✓ |
| Flat (1,0): ray, edge, missing, share (176) | 0.036045, 0.023416, 0.012629, 0.012629 | 0.0360452, 0.0234159, 0.0126292, 0.0126292 | ✓ |
| Flat, all directions (177; exercise) | 0.032130, 0.021086, 0.011044 = share to $10^{-8}$; 34.4% | 0.0321300, 0.0210860, 0.0110440 vs 0.0110440 (difference $8.4\times10^{-9}$; split quadrature $10^{-14}$); 34.37% | ✓ |
| Audit check 5 numbers (206) | as in the audit | quoted from audit §7 (not rerun) | — |

### `t3-intervals`

| Claim (line) | Lesson | Recomputed | |
|---|---|---|---|
| Envelope source numbers (66) | 201, −0.156, 0.203; 186×, 30× | report l. 640–642; q_and_a l. 188, 314 | ✓ |
| Idealized envelope / signed / true at $s=0.1$ (75) | 0.000835 / 0.000999 / 0.001003 | 0.000835 / 0.000999 / 0.001003 (independent code) | ✓ |
| Same at $s=0.2$ (76) | 0.001082 / 0.001741 / 0.001775 | 0.001082 / 0.001741 / 0.001775 | ✓ |
| Same at $s_{\max}$ (77) | 0.000599 / 0.002234 / 0.002368 | at 0.3135: same; at 0.308548: 0.000638 / 0.002221 / 0.002348 | P |
| "a quarter … 94%" (79) | 25%, 94% | 25.3%, 94.3% (old); 27.2%, 94.6% (new) | P |
| Ray envelope and bracket (79) | [5.03306, 5.13480], [5.13382, 5.13579], 5.13428 | my code at 0.3135: [5.03308, 5.13481]; truth 5.13429 (rounding of the old $s_{\max}$) | P |
| Archive counts (81) | 33, 62, 182 of 265 | certificate-strength note table | ✓ |
| $T_1$ at $s_{\max}$ = 0.1 / 0.3135 / 1 (142) | 0.0647 / 0.0834 / 0.1825 | 0.064655 / 0.083371 / 0.182482 | ✓ (middle P) |
| $H=2$: $E$, $G$, $G_1$, $W$, $W^{(1)}$, $W^{(2)}$, $K^\top\hat D_1$ (250–254) | as printed | identical to 4 decimals | ✓ |
| $S_{20}$, $S_{21}$, $S_{22}$ and every term matrix (258–267) | as printed | identical | ✓ |
| $V_{13}$ (two terms), $V_{14}$ (269–271) | as printed ($10^{-3}$) | identical | ✓ |
| Eigenvalues and eigenvectors of $V_{13}$; $V_{14}$ (273) | 1.438 (−0.2733, 0.9619); −3.014 (0.9619, 0.2733); 0.259, 0 | 1.43799, −3.01351, same vectors; $\|V_{14}\|$ = 0.25881 | ✓ |
| $\lvert V_{13}\rvert$, $\overline Z_2$, $P_2(K+\hat D_1)$, $Z_2$ (275–282) | as printed | identical | ✓ |
| Bracket: $\lambda_{\min}$, angle, touching value (285) | $3.29\times10^{-4}$; $-1.5\times10^{-16}$; 105.9°; $1.522\times10^{-3}$ | $3.2883\times10^{-4}$; $-1.53\times10^{-16}$; 105.86°; $1.52151\times10^{-3}$ | ✓ |
| One start at $H=2$ (287) | 2.7849, 2.0888, 2.2469, 2.2444, ±0.0031 | same | ✓ |
| $g_z$; $\langle g_z,\hat D_1\rangle$ (289) | [0.7193 −0.0468]; −0.6961 | [0.719319 −0.046759]; −0.6961 | ✓ |
| Homogeneity ratios (291) | 0.3, 0.09, 0.027, 0.0081 | exact to rounding | ✓ |
| $T(H{=}2)$; $0.3^3T$; $\lVert\overline Z_2(0.3\hat D_1)\rVert$ (292–293) | $3.0946\times10^{-3}$; $8.356\times10^{-5}$; $8.281\times10^{-5}$ | $3.09464\times10^{-3}$; $8.3555\times10^{-5}$; $8.2806\times10^{-5}$ | ✓ (P: $T$ becomes $3.0934\times10^{-3}$) |
| $P^{(1)}(\hat D_1)$, $P^{(2)}(\hat D_1)$ at $H=6$ (299) | as printed | identical | ✓ |
| $\hat J$, $a_1$, $k_1$, $a_0$, $k_0$ (301) | 5.4025, 1.0161, 0.5176, 0.5217, 0.1132 | 5.402499, 1.016117, 0.517571, 0.521690, 0.113213 | ✓ |
| $\lVert G\rVert$, $\lVert B\hat D_i\rVert$, $\gamma_1$ (303) | 1.0992, 0.2519, 1.1781 | 1.099157, 0.251946, 1.17811 (old) / 1.17689 (new) | ✓ / P |
| $\lVert V_{j3}\rVert$, $\lVert V_{j4}\rVert$ for $j=0$–5 (305–310) | as printed | identical | ✓ |
| Weight at $j=1$; $T_1(1)$ (312) | 3.71; 0.08337 | 3.7108 / 0.083371 (old); 3.6804 / 0.082886 (new) | P |
| Costs at $s=0.1$, $0.2$, $0.5$, $1$ (316–320) | as printed | identical | ✓ |
| Costs at $s_{\max}$ (318) | 5.13428 / 5.08393 / 5.13480 / $-5.2\times10^{-4}$ / $9.9\times10^{-4}$ | new: 5.13775 / 5.08898 / 5.13825 / $-5.0\times10^{-4}$ / $9.4\times10^{-4}$ | P |
| "about 280 times less" (322) | 280 | 283 | ✓ |
| Three strengths (324) | $9.86\times10^{-4}$, $1.00\times10^{-3}$, $2.57\times10^{-3}$ | old: same; new: $9.39\times10^{-4}$, $9.55\times10^{-4}$, $2.43\times10^{-3}$ | P |
| Ratio over nodes and arms (326) | ≤ 0.68 | 0.684 (old, writer) / 0.686 (new) | P |
| Masses at $s=0.1$ and $0.5$ (330, 332) | as printed | identical | ✓ |
| Masses at $s_{\max}$ (331) | as printed | old: identical; new: see I9 | P |
| Certified / true advantage (334) | 0.000999, 0.002234, 0.002103 / 0.001003, 0.002368, 0.002689 | same (middle values P) | ✓ / P |
| Quadrature (334) | ≤ $2.3\times10^{-8}$; $4\times10^{-15}$; $3.3\times10^{-15}$ | $2.24\times10^{-8}$ at $s_{\max}$ but $9.2\times10^{-8}$ at $s=0.5$; $4.7\times10^{-15}$; $1.2\times10^{-14}$ | **I3** |
| E1 typicality (336) | 1.1% | route contract / pinned.json | ✓ |
| Half-width at $s$ = 0.1, 1, 2, 3, and divided by $s^3$ (354) | $3.0\times10^{-5}$, $3.8\times10^{-2}$, 0.38, 1.58; 0.030, 0.038, 0.048, 0.058 | $3.02\times10^{-5}$, $3.80\times10^{-2}$, 0.381, 1.58; 0.030, 0.038, 0.048, 0.058 | ✓ |
| Truth and bracket at $s=3$; linear (354) | 6.892 in [5.437, 8.588]; 2.354 | 6.89242 in [5.437, 8.588]; 2.35415 | ✓ |
| Masses at $s=1$ and $2$; advantages (358–361) | as printed; −0.005973 / −0.000275 | identical | ✓ |
| $s_{\rm cert}$, $s_{\rm end}$ (361) | 0.7296, 0.9746 | 0.729554, 0.974562 | ✓ |
| $T_0$; $\lVert\overline Z_H\rVert$ at $s=3$; $s^3T_0$ (363) | 0.09884; 2.785; 2.669 | 0.098841 (old) / 0.098136 (new); 2.784684; 2.6687 (old) / 2.6497 (new) | P (conclusion unchanged) |
| $\lambda_{\min}(\overline Z_H\mp Z_H)$ at $s=3$ (363) | $2.0\times10^{-3}$, $7.1\times10^{-3}$ | $2.05\times10^{-3}$, $7.13\times10^{-3}$ | ✓ |
| Scalar exercise (385–395) | as printed | by hand | ✓ |
| Ray-mass exercise: parent ray (419) | 5.402499, 1.371435, 0.609535 | same | ✓ |
| Ray-mass exercise: bracket (419) | at old $s_{\max}$ | arithmetic consistent with the given inputs | P |
| "$V_{14}$ about a twelfth of $V_{13}$" (413) | 1/12 | 0.0859 ≈ 1/11.6 | ✓ |

## Requests to others

1. **Coordinator / author (audit F4 text).** The replacement text in `audit/links-1-4.md`, F4, allows a
   measurable $p$. With that hypothesis the identity is false (EP1 counterexample). Add continuity of $p$ in the
   radius at the threshold before the text goes into the report.
2. **`tool-coarea` owner.** "Sard's theorem … is automatic" needs $C^{d_\theta}$ (EP4). The proof does not use it.
3. **Writer W4-I.** After the $s_{\max}$ correction, update the I9 numbers and recompute the l. 79 ray values and
   the l. 417 exercise.
4. **Writer W3-B.** Status line EP11 after patching EP1–EP3.

---

## Recheck 1 (M3-b, 24 November 2026)

**Inputs:**

- `review/handoffs/W3-B.md`, "Patch round 1" and "Round 2" (the letters $n$ and $e=\bar g_h-b$);
- `review/handoffs/W4-I.md`, "Round 2" ($s_{\max}$ correction and my eight minors) and "Round 3" (beginner
  findings, the 94.6% scope, the 20-family evidence);
- `examples/REPRODUCED.md`;
- `audit/README.md`, "Correction to F4's proposed replacement text".

I edited no lesson.

### Hashes rechecked

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `0508d0d7256686f540b1b962a97cd1f3ac03f8851f7909912c1aac7530531102` |
| `figures/t3-intervals.js` | `a8adb609dd7f9cbedee01091a922190d339222674103cd148d172b93800d4578` |
| `content/21-stage3-chain/t3-rate.md` | `18bb1d7584e200e400b5d549dfccf8ec9973d2d248b6a9a17457d316c19a2166` |
| `figures/t3-rate.js` | `72d315efe375670a7944fc6212ca26c4a8a5338740656c0d78681fbc66db663f` |
| `content/21-stage3-chain/t3-edge-parameter.md` | `d3521836023285a5171d163a07db072090b8edac8ec74152941f0ee5bb19fd1f` |
| `figures/t3-edge-parameter.js` | `29d3b0e2c160ee941980e08765f9334efbb6fba10069557d9e8134f1b4b9ad15` |
| `lab/coverage.js` (= `REPRODUCED.md`'s current engine) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| `examples/REPRODUCED.md` | `5c280208b8aabdb3ee2b866806efa478db8e89769b1e409be0e3115e0bfa3706` |
| `content/20-proof-toolbox/tool-coarea.md` (for EP4's request) | `6dfacd99182c871719b094b4713a65092970698a1a52d8410183d937ba4b44aa` |

All hashes match the writers' "after" hashes. My report's "at end" engine hash (`157d9b79…`) was an intermediate
build. Every number below was recomputed on `6729873d…`. On this engine, E1's $s_{\max}=0.3085482$, equal to the
intermediate value to $2\times10^{-7}$.

### `t3-edge-parameter`

| Finding | Status | Evidence |
|---|---|---|
| **EP1 (moderate)** | **resolved** | l. 72: "continuity of $\rho$ is needed, not only convenient". l. 198 gives the $\rho'=\rho+\mathbf 1\{J=h\}$ counterexample and the correct condition ("the version of $\rho$ that is continuous in the radius at the threshold"). The Card l. 275 keeps "continuous". `audit/README.md` l. 35–50 now records the correction to F4's text, together with the EP3 point. |
| EP2 | resolved | Step 1 (l. 99) has the Fubini-plus-continuity argument and cites `tool-integrals`. The claim "never compares two densities" is gone. |
| EP3 | resolved | l. 64 (positive-length critical set; "a set of positive length can contain no interval"; null sets harmless "isolated or not"); l. 139; l. 172 (also "in a set of directions of positive measure", which is correct); l. 125; Card l. 277. |
| EP4 | resolved | l. 123: Sard needs $d_\theta$ derivatives, "with only one derivative and $d_\theta\ge2$ they need not", and "the proof uses neither fact". `tool-coarea` l. 190 is also fixed ("$C^1$ is not enough … once $d_\theta\ge2$"). |
| EP5 | resolved | l. 131: "holds only if". |
| EP6 | resolved | l. 94: closed interval; finite unions piece by piece; general compact $\Theta$ via the coarea paragraph. |
| EP7 | resolved | l. 120: iterated reading, joint measurability noted as not shown, exceptional directions in a measurable null set. |
| EP8 | resolved | l. 135: real-analytic argument. Checked: $B=(dt^2/2\theta,\ dt/\theta)^\top$ and $A$ is constant (no drag), so $\hat J$ is analytic on $\theta>0$. Its critical points are therefore finite on the compact $\Theta$, unless $\hat x^\top\partial_\theta P_H\hat x\equiv0$, which happens in finitely many directions. The 128 directions are labelled evidence only. |
| EP9 | resolved | l. 132: "between $\theta\approx0.52$ and $0.72$ (median $0.70$) … interior maximum at $\theta\approx2.42$". Matches my recount. |
| EP10 | resolved | Card l. 262–264: "$-\nabla C(K)=\int\cdots$, which is $f_J(h)\bar g_h$ when $f_J(h)>0$". |
| EP11 | resolved | l. 205 and Card l. 288: "checked by a second agent (math review M3) … correct for a continuous $\rho$ … the author has not reviewed it, and nothing here is proof-checked". Sources stay `pending`. |

New text checked: the glosses in Steps 3 and 6 (l. 96, 105, 114: countability, the intermediate value theorem,
Rolle) are correct. The figure's readout change ("plant density × f(ς)") leaves the computed weights unchanged.
Worked numbers unchanged; spot-checked on the corrected engine. **No new findings.**

### `t3-rate`

| Finding | Status | Evidence |
|---|---|---|
| R1 | resolved | l. 87 and Card l. 255: "$c/(c+\langle\bar g_h,b\rangle)\le\lambda^\ast$". |
| R2 | resolved | Caption l. 159: "By the definition of $\epsilon_B$ it always lies on the rim; what is special to E1 is where on the rim". Correct: $-\bar g_h=-b-e$ with $e\approx\epsilon_Bn$. |
| R3 | resolved | l. 177: "the two cheapest of the nine training conditions". Confirmed: costs 0.6021 and 0.6546. |

**The rename ($n$ = unit turn, $e=\bar g_h-b$).** I rechecked every inequality and equality case in the new
letters:

- The split $-\bar g_h=-b+(-e)$ is right.
- Step 4 applies $\langle u,n\rangle\ge-\|u\|$ to $u=-e$, which gives $\langle-e,\text{turn}\rangle\ge-\epsilon_B\|\text{turn}\|$.
- Equality holds iff $-e=-\epsilon_Bn$, that is $e=\epsilon_Bn$. This matches audit §2.8, $\bar g_h-b=\epsilon_B\,\Delta/\|\Delta\|$.
- Part (ii), Step 2 is $\langle\bar g_h,b\rangle=\|\bar g_h\|^2+\langle\bar g_h,-e\rangle\ge\beta$. Step 6's equality case is
  $e=\epsilon_B\bar g_h/\|\bar g_h\|$, $b=\bar g_h-\epsilon_B\bar g_h/\|\bar g_h\|$.
- **Sign flip of the cosines.** $\cos\angle(e,n)=-\cos\angle(b-\bar g_h,n)$. Engine: E1 $+0.999971$; at
  $\lambda=0.25/0.5/0.9$, $+0.96095/+0.99208/+0.99735$; E1c $-0.31093$. All are as printed (l. 130, 132, 152,
  Card l. 262).
- The verbal readings now match the signs:
  - E1: "points nearly straight up it too"; $0.8207-0.99997\times0.4130=0.4077$.
  - E1c: "a negative shadow … so the threshold's pull … is even larger"; $4.117+0.311\times1.647=4.629$.
  - E5: $e=[-0.2696;0]$ is along $n=[-1;0]$, the worst case.
- Exercise l. 214: $e=\epsilon_Bn=[-0.0453\ \ 0.4105]$; cosine $0.412944/0.4130=0.9999$ (four digits), engine
  $0.99997$.
- Exercise l. 238: $0.3-\langle e,n\rangle$ gives $+0.3$ and $-0.2$.
- The figure (l. 282–283) computes $\cos\angle(e,n)$ with `err = ḡ_h − b`; its internal `e` is the unit turn
  (not shown to readers).
- The new "28 candidates" sentence (l. 136) agrees with the search log: 1,536 − 1,508 = 28.

**New finding.**

- **N-R1 · minor · l. 39** ("with the unit turn $n$, these are the letters of the Cauchy–Schwarz form
  $\langle e,n\rangle\ge-\|e\|$ in [[tool-arrows]]"). The proof applies that form to $-e$, not to $e$ (l. 58, 100).
  In `tool-arrows` the rate is "known $+\langle e,n\rangle$"; here it is "known $+\langle-e,n\rangle$". So the
  toolbox's $e$ is this page's $-e$. A reader who matches letters and applies $\langle e,n\rangle\ge-\epsilon_B$ to
  the error term gets the bound that is not needed. Nothing false is stated, because l. 58 says "apply it to $-e$".
  **Repair:** "…the letters of [[tool-arrows]]'s form, which is applied below to $-e$ (same length $\epsilon_B$)".

### `t3-intervals`

| Finding | Status | Evidence |
|---|---|---|
| I1 | resolved | l. 22: centre from one pass; the half-width needs a rerun per $s$, or $s^3T_i$ for $s\le s_{\max}$. |
| I2 | resolved | l. 357: both causes, the $s^4$ injections larger at $s=3$, with the decomposition $0.058/0.051/0.037/0.029$ (and $0.038/0.037/0.031/0.029$ at $s=1$). Matches my `grow.js`. |
| I3 | resolved | l. 337: $9.2\times10^{-8}$ ($s=0.5$), $2.1\times10^{-8}$ ($s_{\max}$), $7\times10^{-10}$ ($s=0.1$); true coverages $\le5\times10^{-15}$ (I measure $5.1\times10^{-15}$ at $s_{\max}$, a rounding-noise quantity); directions $\le1.3\times10^{-14}$. |
| I4 | resolved | l. 82: "about two curvature terms, $2k_1s^2=0.0985$" (engine $0.098548$), with the reason $\kappa=2k_1$. |
| I5 | resolved | l. 92: "$2H-1$ coefficients beyond the linear one". |
| I6 | resolved | l. 48: proved for $2\times2$; $n\times n$ given the recalled spectral theorem. |
| I7 | resolved | l. 426–428: the vanishing of the degree-3 and -4 products is an assumption ($H=1$), and the text says why one quadratic ray is not enough. |
| I8 | resolved | l. 127, 455: "third and fourth order"; l. 159: $a_i$ points to its recall. |
| I9 ($s_{\max}$) | resolved | All recomputed on `6729873d…` (list below). |

**$s_{\max}$-dependent numbers** against the corrected engine ($s_{\max}=0.3085482$). Every one matches:

- l. 78: envelope / signed / true $0.000638/0.002221/0.002348$; l. 80: $27.2\%$, $94.6\%$. My independent code gives
  0.272 and 0.946.
- l. 82: truth $5.13775$; envelope $[5.03970, 5.13825]$, width $0.0986$; signed $[5.13731, 5.13919]$, width
  $0.00188$.
- l. 145: $T_1=0.0647/0.0829/0.1825$.
- l. 295–296: $T=3.0934\times10^{-3}$ (engine $3.09336\times10^{-3}$); $0.3^3T=8.352\times10^{-5}>8.281\times10^{-5}$.
- l. 306: $\gamma_1=1.1769$; l. 315: weight $3.68$ and $T_1(1)=0.08289$.
- l. 321: $5.13775/5.08898/5.13825$, $-5.0\times10^{-4}$, $9.4\times10^{-4}$.
- l. 327: $9.39\times10^{-4}\le9.55\times10^{-4}\le2.43\times10^{-3}$; l. 329: $0.686$ (engine $0.68554$).
- l. 334, 337: the masses at $s_{\max}$, certified $0.002221$ against true $0.002348$.
- l. 366: $T_0=0.09814$, $s^3T_0=2.650<2.785$.
- Exercise l. 420–422: bracket $[5.137314, 5.139191]$, truth $5.137753$; radii $1.406129/1.406326/1.406386$; shares
  $0.627903/0.628006/0.628037$.
- Card l. 457.

The figure reads `constants()` with the default dense check once per page and labels its provenance.

**The new 20-family evidence (l. 80), reproduced independently.** My code (`fam20.js`) uses my own
finite-difference $|J''|$ on a 41-point grid per ray, and my own mass sums; it does not use the writer's
`intervals().P2` route. It covers the 20 declared seeds of `tests/radius.test.js`, each at its own `constants().sMax`.

- The true advantage is positive in **10**.
- The signed bracket certifies **3** of those, keeping $0.797$, $0.573$ and $0.333$ (text: 80%, 57%, 33%).
- The envelope certifies **0**.
- The signed lower bound exceeds the envelope's in **20 of 20**, with no ties.

The claim reproduces exactly.

**New finding.**

- **N-I1 · minor (scope) · l. 80** ("the signed bracket gave the larger lower bound on the advantage in all 20
  families"). In 4 of the 20 (seeds $k=4,9,14,15$) the turn is zero ($\|\hat D_1-\hat D_0\|\le1.2\times10^{-16}$), so
  the two arms coincide and the true advantage is exactly $0$. There the comparison is between two lower bounds on
  zero. The ordering claim is true, but its informative scope is the 16 families with a turn, of which 10 have a
  positive advantage.
  **Repair:** "…in all 20 families (in 4 of them the turn is zero and the arms coincide; the true advantage is
  positive in 10 of the 16 others)".

The scope sentences are otherwise honest: "one family, at one gain, at the one step", "do not read this as
typical", and the selection paragraph (l. 339), which matches `pinned.json`'s ranking by $s_\star/s_{\rm end}$.

### Recheck summary

| File | Resolved | Partly | Not | New |
|---|---|---|---|---|
| `t3-edge-parameter` | EP1–EP11 (11) | 0 | 0 | 0 |
| `t3-rate` | R1–R3 (3) | 0 | 0 | 1 minor (N-R1) |
| `t3-intervals` | I1–I9 (9) | 0 | 0 | 1 minor (N-I1) |

There are no open critical or moderate mathematical findings on these three stations. The two new minors are
wording or scope points, and every number checked reproduces on the corrected engine. Evidence labels stay
separate, and nothing is called proof-checked.
