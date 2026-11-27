# Audit of links 1–4 of the Stage 3 chain (Auditor A)

**Date:** 23 November 2026. **Auditor:** A (independent; no part in writing the draft).

**Under audit:** `05b_stage3_boundary_targeting.tex` (sha256 `22ac7cc1`): Definition `stage3_domain`; the
paragraph "Notation for one update"; Lemma `stage3_turn`; Lemma `stage3_band` (i) and (ii); the threshold
radius and annulus definitions; Theorem `stage3_edge` (ray form and edge form, including [Edge regular]);
Corollary `stage3_rate` (i) and (ii); and what the "Status and evidence" paragraph says about these results.

**Read against:** `02_problem_formulation.tex` (`45851d96`), `05_theoretical_results.tex` (`e2b6f9b5`), the
chain note `2026-11-19-coverage-chain-theorems.md` (`e6920e03`), the explicit-radius note
`2026-11-20-explicit-radius-theorem.md` (`f385bce0`), the result map (`36062978`), the 11 Nov note (`6b98561f`),
`q_and_a.md` and `q_and_a_2.md`. The hashes match `overlay.toml`.

**Method:**

- I restated each result with all of its quantifiers.
- I re-derived every proof step myself, both from the `.tex` sketch and from the notes.
- I compared the hypotheses with what each step actually uses.
- I wrote six seeded numerical checks in `audit/checks/a/` (§7).

I edited nothing outside `audit/links-1-4.md` and `audit/checks/a/`.

**Convention map (report ↔ notes).** The report uses descent directions. The notes use gradient means.

| Report | Notes | Relation |
|---|---|---|
| $D_0,\ D_1$ | $m_0,\ m_1$ | $D_i=-m_i$ |
| $\hat D_i$ | $u_i$ | $\hat D_i=-u_i$, so the turns satisfy $\hat D_1-\hat D_0=-(u_1-u_0)$ |
| $\bar a_i$ (band rate) | $a_i=\langle b,u_i\rangle_F$ | $\bar a_i=-\langle b,\hat D_i\rangle_F=a_i$ |
| $a_i$ (per-direction alignment, line 320) | $\ell_i$ | Different objects with the same letter (trap T9) |
| $\dot c(V)$: rate along $+V$ | $\dot c(V)$: rate along $-V$ | $\dot c^{\rm rep}(\hat D_i)=\dot c^{\rm notes}(u_i)$ |
| $\varsigma$ (radius), $s$ (step) | $s$ or $r$ (radius), $r$ (step) | Letters swapped (trap T6) |

---

## 1. Summary

| Statement | Status | Worst finding |
|---|---|---|
| Definition `stage3_domain` (l. 30–51) | correct with wording fixes | minor (F8) |
| "Notation for one update" (l. 53–72) | correct with wording fixes. The $M_\lambda$ gloss has the wrong sign | minor (F1), but the sentence is false as written |
| Lemma `stage3_turn` (l. 74–94) | identity correct as stated; the monotonicity clause needs wording fixes | minor (F5) |
| Lemma `stage3_band`(i) (l. 99–113) | correct with wording fixes | minor (F6) |
| Lemma `stage3_band`(ii) (l. 114–121) | correct but needs an added hypothesis | **moderate** (F3, F2; minor F7) |
| Threshold radius and annulus (l. 136–143) | correct as stated | minor (notation only, F13) |
| Theorem `stage3_edge`, ray form (l. 145–161) | correct but needs an added hypothesis ($f_J(h)>0$ for $\bar g_h$) | **moderate** (F2; minor F9) |
| Theorem `stage3_edge`, edge form (l. 163–180, 193–199) | proof incomplete (gap). The identity itself is true under weaker, checkable hypotheses (F4 gives a proof) | **moderate** (F4) |
| Corollary `stage3_rate`(i) (l. 225–228) | correct but needs an added hypothesis ($f_J(h)>0$) | **moderate** (F2) |
| Corollary `stage3_rate`(ii) (l. 229–235) | correct but needs an added hypothesis ($f_J(h)>0$) | **moderate** (F2; minor F12) |
| Interpretation and source note (l. 203–219) | correct with wording fixes | minor (F10) |
| "Status and evidence", proof bullet (l. 452–456) | correct with wording fixes | minor (F11) |

**No critical findings.**

- Every displayed formula in links 1–4 is right: every sign, every constant, and the factors $1/(2w)$,
  $\bar\varsigma^3/(2h)$ and $f_J(h)$. Checks 1–6 agree with them to $10^{-10}$ or better.
- The problems are in five places:
  - a missing positivity hypothesis, $f_J(h)>0$;
  - a band and objective that the report defines only on a finite grid but uses for a continuous law;
  - a false gloss on $M_\lambda$;
  - an edge-form hypothesis that cannot be checked;
  - notation.

**The coordinator's suspicions:**

- **(a) Confirmed.** Under the descent convention, $M_\lambda$ is the component of $-b$ along the unit turn,
  not of $b$. In 1,826 of 1,826 random cases, $\langle b,\text{unit turn}\rangle_F=-M_\lambda$ (check 1(c)). See F1.
- **(b) Confirmed, and wider than suspected.** Further collisions:
  - $\mathbb S^n$ is the symmetric matrices in the Preliminaries but $\mathbb S^{n-1}$ is the unit sphere at line 192;
  - $\Gamma$ has opposite slicing roles in the report and the notes;
  - $\mu_\Theta$ and $\mu_\theta$ differ only in the case of the subscript;
  - $\nu$ and $\nu_\theta$;
  - $\varphi$ is both a generic integrand and the ray coverage;
  - $a_i$ means different things in the report and the notes;
  - $\eta$, $\kappa$, $F$ and $f$, and $\mathcal R$.

  See §6.
- **(c) Confirmed, and sharpened.** [Edge regular] has three problems:
  - its level-continuity clause is, up to null sets, equivalent to the conclusion;
  - its gradient clause holds in only 19 of 200 random affine families (check 5);
  - two hypotheses of the notes' Proposition E were dropped.

  The edge identity is nevertheless **true without [Edge regular]**. It follows from one coarea formula per
  direction, applied to the map $\theta\mapsto\bar\varsigma_\theta(\hat x)$. It holds to $2\cdot10^{-12}$ in
  families that violate [Edge regular] (check 5). See F4 for replacement text.

---

## 2. Precise restatements and step-by-step check

Notation throughout:

- $\langle\cdot,\cdot\rangle$ and $\|\cdot\|$ are Frobenius on $\mathbb R^{m\times n}$;
- $\Delta:=\hat D_1-\hat D_0$ is the turn;
- $q_\theta(\hat x)=\hat x^\top P_H(K,\theta)\hat x$, $\bar\varsigma=\sqrt{h/q_\theta(\hat x)}$ and
  $\hat g=\nabla_Kq_\theta(\hat x)$, all at the parent gain $K$.

### 2.1 Definition `stage3_domain` (as I read it, with the fixes of F8)

**Plants and costs.**

- $\Theta\subset\mathbb R^p$ is compact, and $\theta\mapsto(A(\theta),B(\theta))$ is continuous.
- $K$, $H$, symmetric $Q,R\succeq0$ and $h>0$ are fixed, and $P_H(K,\theta)\succ0$ for every $\theta\in\Theta$.
  By compactness, $P_H(K,\theta)\succeq c_0I$ with $c_0>0$.
- $\Omega=\Theta\times\mathbb R^n$. This replaces Stage 2's $\Theta\times\mathcal X_0$, where $\Theta$ was finite
  and $\mathcal X_0$ was a ball.

**Reference law.** $\mu(d\theta,dx)=\mu_\Theta(d\theta)\,\mu_\theta(dx)$, where:

- $\mu_\Theta$ is a Borel probability law on $\Theta$;
- $\theta\mapsto\nu_\theta$ is a probability kernel to $\mathbb S^{n-1}$ (**measurability is not stated**);
- under $\mu_\theta$, $x=\varsigma\hat x$ with $\hat x\sim\nu_\theta$;
- given $\hat x$, $\varsigma$ has, on $A_\theta(\hat x)=[\sqrt{2/3}\,\bar\varsigma,\sqrt2\,\bar\varsigma]$, a density
  $f_\theta(\cdot\mid\hat x)$ such that $(\theta,\hat x,\varsigma)\mapsto f_\theta,\partial_\varsigma f_\theta,
  \partial_\varsigma^2f_\theta$ are continuous on the compact set
  $\{(\theta,\hat x,\varsigma):\varsigma\in A_\theta(\hat x)\}$.

Whether $\varsigma$ may have atoms outside $A_\theta(\hat x)$ is ambiguous; see F7 and F8.

**Check.** The definition is consistent, and it is what the ray-form proof uses. It does **not** imply
$f_J(h)>0$ (F2) or $\mathbb E_\mu\|x\|^2<\infty$ (F3), and Theorem `stage3_edge`'s edge form needs more (F4).

### 2.2 "Notation for one update" and Lemma `stage3_turn`

**Statement (precise).**

*Laws and directions.*

- $q_{\rm base}$ is a probability law on the training conditions, with $q_{\rm base}(\mathcal B)>0$.
- $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$ and $b=\mathbb E_{q_{\rm tar}}[g_z]$.
- $0<\lambda<1$ and $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$.
- $D_0=-\mathbb E_{q_{\rm base}}[g_z]\ne0$, $D_1=-\mathbb E_q[g_z]\ne0$ and $\bar a_i=-\langle b,\hat D_i\rangle$.

*Conclusions.*

1. $D_1=(1-\lambda)D_0-\lambda b$.
2. $\bar a_1-\bar a_0=\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\|\Delta\|^2=M_\lambda\|\Delta\|\ge0$. Equality holds iff
   $\Delta=0$.
3. Put $D_\lambda=(1-\lambda)D_0-\lambda b$ and $\bar a(\lambda)=-\langle b,D_\lambda/\|D_\lambda\|\rangle$. Then
   $\bar a(\lambda)\le\bar a(\lambda')$ for all $0\le\lambda<\lambda'<1$ with $D_\lambda,D_{\lambda'}\ne0$.

**Step check.**

- (1) Linearity of $\mathbb E$ in the law, together with $\nabla_K$ commuting with the finite sum. ✓ For a
  continuous $q_{\rm base}$ this needs a moment condition (F3).
- (2) Write $\lambda b=(1-\lambda)\|D_0\|\hat D_0-\|D_1\|\hat D_1$ ✓ (l. 88).
  - Pair with $-\Delta$. The left side is $-\lambda\langle b,\Delta\rangle=\lambda(\bar a_1-\bar a_0)$ ✓.
  - For unit vectors, $\langle\hat D_1,\Delta\rangle=1-\langle\hat D_0,\hat D_1\rangle=\tfrac12\|\Delta\|^2$ and
    $\langle\hat D_0,\Delta\rangle=-\tfrac12\|\Delta\|^2$ ✓.
  - So the right side is $\tfrac12(\|D_1\|+(1-\lambda)\|D_0\|)\|\Delta\|^2$ ✓.
  - The coefficient is $>0$ because $D_1\ne0$, which gives the equality case ✓.
- (3) $D_{\lambda'}=(1-\nu)D_\lambda-\nu b$ with $\nu=(\lambda'-\lambda)/(1-\lambda)\in(0,1)$ ✓. Apply (2) with
  $D_\lambda$ as background.
  - This is legitimate because conditioning the mixture on the band returns the band law,
    $q_\lambda(\cdot\mid\mathcal B)=q_{\rm tar}$ (check 1(d), to $10^{-16}$). The sketch does not say so.
  - Only the two endpoints need to be nonzero. If $D_0$ is a positive multiple of $b$, then $D_\lambda$ vanishes
    at $\lambda^*$ and $\bar a$ jumps from $-\|b\|$ to $+\|b\|$ (check 1(e′)). The clause stays true there, but
    "nondecreasing in $\lambda$" needs the qualifier (F5).

**The notes.** Chain-note T2 and its corollary, and result map `COV-TURN`, give a complete proof in the
$u$-convention. It covers the report's statement through the convention map.

**Numerics.** Check 1: the identity holds to $1.4\cdot10^{-15}$ (relative) on 2,000 random grids, and
monotonicity shows 0 violations.

### 2.3 Lemma `stage3_band`(i)

**Statement (precise).** Let $w>0$, and let $\nu$ be a probability law on $\Omega$ with
$\nu\{|J_{H,K}-h|=w\}=0$. Then:

- $C^\nu_w$ is differentiable at $K$, with $\nabla C^\nu_w(K)=-\tfrac1{2w}\mathbb E_\nu[\mathbf 1_{\mathcal B}g_z]$;
- if $\nu(\mathcal B)>0$, this equals $-\tfrac{\nu(\mathcal B)}{2w}\mathbb E_\nu[g_z\mid\mathcal B]$;
- with $\nu=q_{\rm base}$ and $q_{\rm base}(\mathcal B)>0$: $-b=\tfrac{2w}{q_{\rm base}(\mathcal B)}\nabla
  C^{q_{\rm base}}_w(K)$.

**Step check.**

- **Slope.** $\psi_w'(t)=1/(2w)$ for $|t|<w$ and $0$ for $|t|>w$. With $t=h-J$, $\partial_K\psi_w(h-J)=-\psi_w'\,g$.
  The sign and the factor $1/(2w)$ are correct ✓.
- **Interchange of derivative and expectation.**
  - $\psi_w$ is $1/(2w)$-Lipschitz and constant outside the band.
  - For $\widetilde K$ near $K$, the difference quotient is nonzero only where $J_{H,K}$ or $J_{H,\widetilde K}$
    lies in $[h-w,h+w]$. That set lies in $\{\|x\|^2\le(h+w)/c_0'\}$, because $P_H\succeq c_0'I$ near $K$
    uniformly on compact $\Theta$.
  - The quotient is therefore bounded by a constant on a bounded set, and dominated convergence applies.
  - The sketch cites "the cost is a polynomial in the gain". That fact alone does not give domination; the
    bounded band does (F6, minor).
- **Edges.** Because they carry no mass, the a.e. derivative is $-\mathbf 1_{\mathcal B}g_z/(2w)$ ✓.

**The notes.** T3 (`COV-RAMP`) and the 11 Nov note §3.4 are complete.

**Numerics.** Check 3: 12 cases with $(n,m)\in\{(2,1),(3,2)\}$ and $w/h\in\{0.05,0.2,0.5\}$. Central finite
differences match to $\le3.1\cdot10^{-10}$, and the identity $-b=(2w/q_{\rm base}(\mathcal B))\nabla C_w$ holds
exactly in every case.

### 2.4 Lemma `stage3_band`(ii)

**Statement (precise, with the fixes of F3/F7).**

- Let $q_{\rm base}=\mu$, with $\mathcal B=\{z\in\Omega:|J_{H,K}(z)-h|\le w\}$ (a *continuous* band) and
  $0<w\le h/3$.
- For $\tau>0$ put $\varsigma_\tau=\sqrt{\tau/q_\theta(\hat x)}$, and define
  $$f_J(\tau)=\big\langle f_\theta(\varsigma_\tau\mid\hat x)\,\varsigma_\tau/(2\tau)\big\rangle,\qquad
  f_J(\tau)\,\bar g_\tau=\big\langle f_\theta(\varsigma_\tau\mid\hat x)\,\varsigma_\tau^3\,\hat g/(2\tau)\big\rangle.$$
- Then $\mu(\mathcal B)=\int_{h-w}^{h+w}f_J$ and $b=\int_{h-w}^{h+w}f_J(\tau)\bar g_\tau\,d\tau\big/\int_{h-w}^{h+w}
  f_J(\tau)\,d\tau$.
- So $\|b-\bar g_h\|\le\sup\{\|\bar g_\tau-\bar g_h\|:|\tau-h|\le w,\ f_J(\tau)>0\}$, and this tends to 0 as
  $w\downarrow0$, provided $f_J(h)>0$.

**Step check.**

- **Change of variables.** Along each ray, $\tau=\varsigma^2q$ gives $d\varsigma=\varsigma\,d\tau/(2\tau)$ and
  $g=\varsigma^2\hat g$. Then Tonelli/Fubini on the bounded band ✓.
- **Averaging.** $b-\bar g_h$ is an $f_J$-weighted average of $\bar g_\tau-\bar g_h$. The triangle inequality for
  integrals bounds its norm by the sup ✓. The sketch calls this "Jensen".
- **Limit.** The limit needs continuity of $\tau\mapsto f_J(\tau)$ and $\tau\mapsto f_J(\tau)\bar g_\tau$ at $h$
  (dominated convergence on the compact annulus set ✓), **and $f_J(h)>0$**, which is not assumed (F2).
- **The bound $w\le h/3$.** It keeps every band level on the annulus, where the definition gives a density. For
  wider bands the "$f_J$-weighted" representation can fail if the radius has atoms off the annulus. The
  sup bound survives as an essential sup of conditional means (F7, minor).
- **Definitions.** The **statement uses a band and an objective that the report never defines for a continuous
  law** (F3, moderate).

**The notes.** L4 is "proved here" under [Matched] and [Regular], for Euclidean densities and a finite
$\Theta$. The report's general domain follows by the same substitution. I re-derived it above and checked it
numerically.

**Numerics.** Check 4: 3 families × 4 widths.

- The ray integral and the level formula agree to $\le3.3\cdot10^{-14}$.
- Monte Carlo ($4\cdot10^6$ draws per family) agrees, with the largest $|z|$ equal to 2.35 over 24 matrix entries.
- $\|b-\bar g_h\|$ is $O(w^2)$, while the sup bound is $O(w)$. For example, at $w=0.1h$ in family 0 they are
  $1.0\cdot10^{-2}$ and $4.0\cdot10^{-1}$. The bound is valid but loose (trap T11).

### 2.5 Threshold radius and annulus (l. 136–143)

$J_{H,K}(\theta,\varsigma\hat x)=\varsigma^2q_\theta(\hat x)$, so a start is accepted iff $\varsigma\le\bar\varsigma$ ✓.

- The annulus $[\sqrt{2/3}\,\bar\varsigma,\sqrt2\,\bar\varsigma]$ corresponds to unit costs $Q=h/\varsigma^2\in[q/2,\,3q/2]$ ✓.
  This is what the admissibility condition (Auditor B) uses.
- The annulus is defined at the *parent* $K$ and threshold $h$. Saying so helps readers (F8).

### 2.6 Theorem `stage3_edge`, ray form

**Statement (precise).** Under 2.1:

- $C_J$ is $C^1$ near $K$, with $\nabla C_J(K)=-\langle f_\theta(\bar\varsigma\mid\hat x)\bar\varsigma^3\hat g/(2h)\rangle$;
- $\partial_hC_J=f_J(h):=\langle f_\theta(\bar\varsigma\mid\hat x)\bar\varsigma/(2h)\rangle$;
- **if $f_J(h)>0$**, then $\bar g_h:=\langle f\bar\varsigma^3\hat g/(2h)\rangle/f_J(h)$ is the continuous version, at
  level $h$, of $\tau\mapsto\mathbb E_\mu[g_z\mid J=\tau]$, and $\nabla C_J(K)=-f_J(h)\bar g_h$;
- for unit $V$, $\dot c(V)=\langle\nabla C_J(K),V\rangle$, and this is a two-sided directional derivative.

**Step check.**

- $C_J=\langle F_\theta(\hat x,\bar\varsigma)\rangle$, with $F_\theta$ the radial CDF ✓.
- $\nabla_K\bar\varsigma=-\tfrac12h^{1/2}q^{-3/2}\hat g=-\bar\varsigma^3\hat g/(2h)$ ✓. Finite differences agree to
  $2.4\cdot10^{-10}$ (check 2).
- $\partial_h\bar\varsigma=\bar\varsigma/(2h)$ ✓.
- **Leibniz.** $\partial F_\theta/\partial\bar\varsigma=f_\theta(\bar\varsigma\mid\hat x)$ on the annulus ✓.
- **Interchange.** For $K'$ in a small closed ball, the three steps below give a uniform $o(\|K'-K\|)$ remainder,
  so $C_J$ is Fréchet differentiable, and its gradient is continuous.
  1. $\bar\varsigma(K')$ stays in the open annulus, uniformly in $(\theta,\hat x)$ (compactness).
  2. The derivative $f(\bar\varsigma(K'))\nabla\bar\varsigma(K')$ is jointly continuous on a compact set.
  3. The mean value theorem plus uniform continuity complete the argument.
- "This is the same expression with $g=\bar\varsigma^2\hat g$ replaced by 1" ✓.
- The only gap is the meaning of $\bar g_h$ when $f_J(h)=0$ (F2), plus conditioning on a null event (F9).

**The notes.**

- T5 is complete for Euclidean densities and finite $\Theta$.
- The [Radial] and continuous-$\Theta$ extension (explicit-radius note §4, Theorem P) is asserted ("T5's identity
  holds under [Radial] as well").
- Theorem 1's $r\downarrow0$ limit there gives the one-sided directional derivatives. That is all the Corollary needs.
- The report's own sketch is complete enough to stand as the proof.

**Numerics.** Check 2: 8 random families × 3 reset laws.

- The laws:
  - **ISO:** isotropic Gaussian, Rayleigh radius;
  - **GRID:** 7-direction grid with $\theta$-dependent weights, log-normal radius, and a mixed $\mu_\Theta$ with
    atoms;
  - **ANISO:** $\theta$-dependent anisotropic Gaussian.
- Central differences match the gradient to $\le4.6\cdot10^{-10}$ and $f_J$ to $\le3.3\cdot10^{-11}$ (relative).
- Quadrature error (refinement from 96×512 to 160×1024 nodes): $\le10^{-14}$.
- Monte Carlo coverage at $2\cdot10^6$ draws: $z=1.17$.

### 2.7 Theorem `stage3_edge`, edge form

**Statement as written.** In addition:

- $\mu=p(\theta,x)\,d\theta\,\lambda_{\mathcal X}(dx)$, with $p$ continuous and $\lambda_{\mathcal X}$ independent
  of $\theta$;
- [Edge regular]: there is $\eta>0$ such that $\nabla_\theta J\ne0$ on $\{|J-h|<\eta\}$ "inside the interior of
  $\Theta$", and $\mathcal E(\tau):=\int\lambda_{\mathcal X}(dx)\int_{\Gamma_x(\tau)}g\,p/\|\nabla_\theta J\|\,
  d\mathcal H^{p-1}$ is continuous in $\tau$ at $h$.

Then $f_J(h)\bar g_h=\mathcal E(h)$. For $p=1$, the inner integral is a finite sum.

**Step check.**

- Ray slicing gives a density $\mathcal T$ of $\mathfrak m(I)=\mathbb E_\mu[\mathbf 1\{J\in I\}g]$, and $\mathcal T$
  is continuous near $h$ ✓.
- Coarea in $\theta$ on the slab, then Fubini, gives $\mathfrak m(I)=\int_I\mathcal E$ for $I\subset(h-\eta,h+\eta)$ ✓.
  This needs $J(\cdot,x)$ Lipschitz, i.e. $A,B\in C^1$, **not assumed** (F4c).
- Hence $\mathcal E=\mathcal T$ almost everywhere ✓. "Both continuous at $h$, so equal at $h$" ✓, *given* the
  continuity clause.
- **The proof is valid relative to its hypothesis.** The hypothesis is the problem (F4):
  1. Given $\mathcal E=\mathcal T$ a.e. and $\mathcal T$ continuous, the continuity clause is equivalent to
     "$\mathcal E(h)=\mathcal T(h)$ and $\mathcal E$ is continuous at $h$", which is essentially the conclusion.
     The notes' sufficient condition is "not written out" (explicit-radius note l. 580–584), and the report
     says so (l. 455–456).
  2. The gradient clause is very strong, because the slab contains a start on the threshold for **every**
     $(\theta,\hat x)$.
  3. Two hypotheses of the notes' Proposition E were dropped: $C^1$ dependence, and a Lebesgue-null boundary.
- **The identity is nonetheless true under much weaker, checkable hypotheses.** F4 gives a direct proof.

**Numerics.** Check 5 compares the literal edge integral with the ray form.

- **The literal edge integral.** Root-find every edge parameter $\theta^\ast$ for each start, weight by
  $p/|\partial_\theta J|$, and integrate with adaptive quadrature over the $1/\sqrt{\cdot}$ singularities.
- **Agreement.** It matches the ray form to $\le1.9\cdot10^{-12}$ for both $f_J$ and $f_J\bar g_h$ in 12
  family/density combinations.
- **Coverage of the hypothesis.**
  - 6 of the 12 combinations violate [Edge regular], with interior critical points in 10–94% of directions.
  - Both a parameter density vanishing on $\partial\Theta$ and a uniform one are covered.
  - Per direction, which covers "direction grid × Lebesgue radius": $\le8.6\cdot10^{-12}$ over 36 directions,
    13 of them with interior critical points.

### 2.8 Corollary `stage3_rate`

**Statement (precise).** Assume Lemma `stage3_turn`'s setting, Theorem `stage3_edge`'s ray form, **and
$f_J(h)>0$**. Let $\epsilon_B=\|b-\bar g_h\|$ and $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$.

- **(i)** $\dot c_1-\dot c_0\ge f_J(h)\|\Delta\|(M_\lambda-\epsilon_B)$. Equality holds iff
  $\bar g_h-b=\epsilon_B\Delta/\|\Delta\|$ (or $\Delta=0$). If $M_\lambda>\epsilon_B$, then $\dot c_1>\dot c_0$.
- **(ii)** Suppose $c:=\langle\bar g_h,D_0\rangle>0$ and $\epsilon_B<\|\bar g_h\|$, and let
  $\lambda^*:=c/(c+\|\bar g_h\|(\|\bar g_h\|-\epsilon_B))$. Then $\lambda^*\in(0,1)$, and every
  $\lambda\in(\lambda^*,1)$ gives $\dot c_1>0>\dot c_0$. The threshold is attained when
  $b=\bar g_h-\epsilon_B\bar g_h/\|\bar g_h\|$.

**Step check.**

- (i) $\dot c_1-\dot c_0=-f_J\langle\bar g_h,\Delta\rangle=-f_J\langle b,\Delta\rangle-f_J\langle\bar g_h-b,\Delta\rangle$.
  - The first term is $f_J(\bar a_1-\bar a_0)=f_JM_\lambda\|\Delta\|$ by the lemma ✓.
  - The second is at least $-f_J\epsilon_B\|\Delta\|$ by Cauchy–Schwarz ✓.
  - The strict conclusion needs $f_J(h)>0$ (F2). If $M_\lambda>\epsilon_B\ge0$, then $\Delta\ne0$ automatically ✓.
- (ii) $\langle\bar g_h,b\rangle=\|\bar g_h\|^2+\langle\bar g_h,b-\bar g_h\rangle\ge\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)
  =:\beta>0$ ✓.
  - $-\langle\bar g_h,D_1\rangle=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle\ge-(1-\lambda)c+\lambda\beta$, which is
    $>0$ iff $\lambda>c/(c+\beta)$ ✓.
  - Then $D_1\ne0$, and $\dot c_1=f_J\langle\bar g_h,-D_1\rangle/\|D_1\|>0$.
  - $\dot c_0=-f_Jc/\|D_0\|<0$ ✓, again only if $f_J(h)>0$.

**The notes.** T6 ("new composition") and T7 ("proved"; result map `COV-POP` for the circle, "T5 extends it
verbatim") are complete given T5. The thresholds agree, since $c^{\rm notes}=-\langle\bar g_h,m_0\rangle=
\langle\bar g_h,D_0\rangle=c^{\rm rep}$. The notes' [Regular](iii) contains $f_J(h)>0$; the report dropped it.

**Numerics.** Check 6.

- **(i)** 20,000 abstract instances: minimum normalized slack $-5.9\cdot10^{-16}$, and the equality case attains
  it to $10^{-15}$.
- **(ii)** 65,900 pairs with $\lambda>\lambda^*$: 0 violations. In the worst-case $b$, $\dot c_1\le0$ just below
  $\lambda^*$ in 6,590 of 6,590 instances.
- **End-to-end.** 10 families, reference ISO, training on a finite mismatched grid:
  - $f_J\langle\bar g_h,-\hat D_i\rangle$ matches central differences of $C_J$ along $\hat D_i$ to $\le1.2\cdot10^{-9}$;
  - the bound in (i) holds in all 10;
  - it is positive ($M_\lambda>\epsilon_B$) in 4.

---

## 3. Findings

### F1 · minor (a false sentence; fix before teaching) · "Notation for one update", l. 71–72

**Claim.** "$M_\lambda$ is the component of the band mean gradient along the unit turn direction."

**Evidence.** With $e=\Delta/\|\Delta\|$, Lemma `stage3_turn` gives
$\langle b,e\rangle=-(\bar a_1-\bar a_0)/\|\Delta\|=-M_\lambda$. The sentence is the notes' statement
$M_\lambda=\langle b,(u_1-u_0)/\|u_1-u_0\|\rangle$ (`q_and_a_2.md` l. 149), carried over without the sign flip
$\hat D_i=-u_i$. Check 1(c) gives $\langle b,e\rangle=-M_\lambda$ in 1,826 of 1,826 cases (largest deviation
$6.9\cdot10^{-14}$). $M_\lambda$ is undefined as a component when $\Delta=0$; the formula then gives $0$.

**Proposed replacement (l. 71–72):**

> We call $\hat D_1-\hat D_0$ the \emph{turn}. When the turn is nonzero, $M_\lambda$ is the component of the pure
> band descent direction $-b$ along the unit turn direction
> $(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|_F$; equivalently,
> $\bar a_1-\bar a_0=\langle -b,\hat D_1-\hat D_0\rangle_F$. When the turn is zero, $M_\lambda=0$.

### F2 · moderate · Def `stage3_domain` (l. 30–51); Thm `stage3_edge` l. 158–159; Lemma `stage3_band`(ii) l. 117; Cor `stage3_rate` l. 221–235

**Missing hypothesis: $f_J(h)>0$.**

**Evidence.**

- The definition allows $f_\theta(\cdot\mid\hat x)\equiv0$ on the annulus. Example: $\varsigma$ uniform on
  $[0,r_0]$ with $r_0<\sqrt{2/3}\,\min_{\theta,\hat x}\bar\varsigma$. The density is $0$ on every annulus, so it is
  $C^2$ there.
- Then $f_J(h)=0$, $C_J\equiv1$ near $K$, and $\nabla C_J=0$.
- The theorem's formula $\nabla C_J=-\langle\cdots\rangle$ stays correct, but:
  - $\bar g_h=\mathbb E_\mu[g_z\mid J=h]$ is $0/0$;
  - $\epsilon_B$ is undefined;
  - Cor (i)'s "targeting has the larger coverage rate" is false, since $\dot c_1=\dot c_0=0$;
  - Cor (ii)'s "$\dot c_1>0>\dot c_0$" is false;
  - Lemma (ii)'s "$\to0$" needs continuity of $\bar g_\tau$ at $h$, which needs $f_J(h)>0$.
- The notes assume it: [Regular](iii) in the chain note, §2.

**Proposed fix.**

- Def `stage3_domain`, add after the bullets:

  > We also assume that reference mass sits at the threshold, $f_J(h)>0$, with $f_J$ as in
  > Theorem~\ref{thm:stage3_edge}. This holds, for example, when $f_\theta(\bar\varsigma_\theta(\hat x)\mid\hat x)>0$
  > on a set of positive $\mu_\Theta\otimes\nu_\theta$ mass.

- Theorem, replace l. 158–159 ("It is the density … $J_{H,K}(z)=h]$.") with:

  > It equals $\partial_hC_J$, the density of the cost $J_{H,K}(z)$ under $\mu$ at $h$. When $f_J(h)>0$, $\bar g_h$
  > is defined by dividing~\eqref{eq:stage3_gradient} by $f_J(h)$. It is the continuous version, at level $h$, of the
  > conditional mean $\tau\mapsto\mathbb E_\mu[g_z\mid J_{H,K}(z)=\tau]$.

- Corollary, first line:

  > Assume $f_J(h)>0$, and let $\dot c_i=\dot c(\hat D_i)$.

### F3 · moderate · Lemma `stage3_band`(ii), l. 114–119; Def `stage3_domain` l. 47–50; "Notation for one update" l. 54–56

**The continuous band is used but not defined.**

**Evidence.**

- Def `stage2_training_law` defines $\mathcal B_K(w)=\{z\in\mathcal Z:\dots\}$ on a **finite grid** $\mathcal Z$
  and $F_q$ as a **finite sum**. Def `stage3_domain` imports exactly these (l. 47–48).
- With $q_{\rm base}=\mu$ continuous, $\mu(\mathcal Z)=0$. So $q_{\rm tar}=\mu(\cdot\mid\mathcal B_K(w))$ conditions on
  a null set, and $b$ is undefined.
- (ii) silently switches to the continuous band $\mathcal B$ of part (i).
- Likewise, $D_0=-\nabla F_\mu(K)=-\mathbb E_\mu[g_z]$ needs $F_\mu(K)=\mathbb E_\mu[J]<\infty$, i.e.
  $\mathbb E_\mu\|x\|^2<\infty$ (since $J\ge c_0\|x\|^2$), together with dominated convergence. The definition
  constrains the radial law only on the annulus. A radial tail $f\sim\varsigma^{-3}$ satisfies the definition and
  gives $F_\mu=\infty$.

**Proposed fix.**

- Add to "Notation for one update", after l. 56:

  > Here $q_{\mathrm{base}}$ is either the grid law of Definition~\ref{def:stage2_training_law} or any probability
  > law on $\Omega$ with $\mathbb E_{q_{\mathrm{base}}}\|x\|_2^2<\infty$. For a general law the band is
  > $\mathcal B=\{z\in\Omega:|J_{H,K}(z)-h|\le w\}$ (on a grid, $\mathcal B=\mathcal B_K(w)$), we assume
  > $q_{\mathrm{base}}(\mathcal B)>0$, and $F_q(\widetilde K)=\mathbb E_q[J_{H,\widetilde K}(z)]$. The moment
  > condition lets $\nabla_K$ pass under $\mathbb E_q$, so $\nabla_KF_q(K)=\mathbb E_q[g_z]$.

- In Def `stage3_domain`, replace l. 49–50 with:

  > Training may stay on a finite grid; only the reference law needs to be continuous.
  > Lemma~\ref{lem:stage3_band}(ii) is the exception: it trains on $\mu$ itself, with the general-law band defined
  > below.

### F4 · moderate · Theorem `stage3_edge`, edge form and [Edge regular], l. 163–180, proof l. 193–199; Status l. 455–456

**[Edge regular] cannot be checked, is far too strong, and drops hypotheses. The identity holds anyway.**

**Evidence.**

- **(a) The continuity clause is the conclusion, up to null sets.**
  - The coarea and Fubini step proves only $\mathcal E(\tau)=\mathcal T(\tau)$ for almost every $\tau$ near $h$.
  - Since $\mathcal T$ is continuous, "$\mathcal E$ continuous at $h$" holds iff $\mathcal E(h)=\mathcal T(h)$
    (and $\mathcal E$ is continuous there). Checking it requires the conclusion.
  - The notes' sufficient condition ("$\|\nabla_\theta J\|/\|x\|^2$ bounded away from 0 … follows from the
    implicit function theorem; the argument is not written out", explicit-radius note l. 580–584) is unproved.
    The report says so (l. 455–456). Suspicion (c) is confirmed.
- **(b) The gradient clause is far stronger than it reads.**
  - Under either example base measure (Lebesgue, or direction grid × Lebesgue radius), every pair
    $(\theta,\hat x)$ has a start on the threshold, namely $x=\bar\varsigma_\theta(\hat x)\hat x$. There,
    $\nabla_\theta J=\bar\varsigma^2\nabla_\theta q_\theta(\hat x)$.
  - So the clause forces $\nabla_\theta q_\theta(\hat x)\ne0$ for **every** interior $\theta$ and every direction in
    the support.
  - For $p=1$ and uniform directions ($n\ge2$, a connected sphere), it forces $\partial_\theta P_H(K,\theta)$ to
    be Loewner-definite on all of $\Theta$. Only **19 of 200** random affine families satisfy this (check 5
    census).
  - It excludes the low-$|\partial_\theta J|$ edge points that the Interpretation paragraph emphasizes.
- **(c) Two dropped hypotheses.** The notes' Proposition E assumes $A,B\in C^1$ and a Lebesgue-null
  $\partial\Theta$. The report assumes only continuity, yet writes $\nabla_\theta J$ and uses coarea, which needs
  $J(\cdot,x)$ Lipschitz.
- **(d) "Inside the interior of $\Theta$" (l. 168) is ambiguous.** The literal reading, "the slab lies in
  $\operatorname{int}\Theta$", is impossible for these base measures, because $J(\theta,\cdot)$ takes the value $h$
  at every $\theta$.
- **(e) The identity is true without [Edge regular].**
  - **Direct proof.** Fix $\hat x$ and let $\Phi(\theta)=\bar\varsigma_\theta(\hat x)$, which is $C^1$ if $A,B$ are,
    with $\nabla\Phi=-\Phi^3\nabla_\theta q/(2h)$. On the ray, $\Gamma_{\varsigma\hat x}(h)=\Phi^{-1}(\varsigma)\cap\Theta$,
    $g=\varsigma^2\hat g$ and $\nabla_\theta J=\varsigma^2\nabla_\theta q$.
  - With $\lambda_{\mathcal X}(dx)=\kappa(d\hat x)\,\varsigma^k\,d\varsigma$, the right side of (eq:stage3_edge)
    on this ray is
    $\int d\varsigma\int_{\Phi^{-1}(\varsigma)\cap\Theta}\hat g\,p\,\Phi^{k+3}/(2h\|\nabla\Phi\|)\,d\mathcal H^{p-1}$.
  - The coarea formula for $\Phi$ turns this into
    $\int_{\Theta\cap\{\nabla\Phi\ne0\}}\hat g\,p(\theta,\bar\varsigma\hat x)\,\bar\varsigma^{k+3}/(2h)\,d\theta$. This
    is exactly the ray-form integrand for that direction, once the critical set is Lebesgue-null.
  - Integrate over $\kappa$ (Tonelli on positive and negative parts). No slab, no level continuity, and no lower
    bound on $|\partial_\theta J|$ is needed. For $p=1$ this is the substitution $\varsigma=\bar\varsigma_\theta$
    that the notes mention (l. 774–776) but do not state as a proof.
  - Check 5 confirms it to $\le2\cdot10^{-12}$, including the families that violate [Edge regular].

**Proposed replacement for l. 163–171:**

> Suppose in addition that $\theta\mapsto(A(\theta),B(\theta))$ is $C^1$ on a neighbourhood of $\Theta$, and that
> $\mu=p(\theta,x)\,d\theta\,\lambda_{\mathcal X}(dx)$ with $p\ge0$ measurable and a conic base measure
> $\lambda_{\mathcal X}(dx)=\kappa(d\hat x)\,\varsigma^k\,d\varsigma$ that does not depend on $\theta$. Here $x=\varsigma\hat x$,
> $\kappa$ is a measure on the unit sphere, and $k\ge0$. Lebesgue measure is $k=n-1$ with $\kappa$ the surface
> measure; a direction grid times Lebesgue measure in the radius is $k=0$ with $\kappa$ the counting measure.
> Suppose also that \emph{[Edge regular]} holds: for $\kappa$-almost every $\hat x$, the set
> $\{\theta\in\Theta:\nabla_\theta q_\theta(\hat x)=0\}$ has Lebesgue measure zero. This holds, for example, when $A$
> and $B$ are real-analytic in $\theta$ on a connected neighbourhood of $\Theta$ and $\theta\mapsto q_\theta(\hat x)$ is
> not constant. For each initial state $x$, the \emph{robustness edge} $\Gamma_x(h)=\{\theta\in\Theta:J_{H,K}(\theta,x)=h\}$
> is the set of perturbations at which that start is exactly at the threshold. Then
> [display (eq:stage3_edge) unchanged],
> where for $\lambda_{\mathcal X}$-almost every $x$ the integrand is finite $\mathcal H^{p-1}$-almost everywhere on
> $\Gamma_x(h)$. For one scalar perturbation ($p=1$), and for $\lambda_{\mathcal X}$-almost every $x$, the inner
> integral is a finite sum over the edge parameters $\theta^\ast$, with weights
> $p(\theta^\ast,x)/|\partial_\theta J_{H,K}(\theta^\ast,x)|$.

**Proposed replacement for the "Edge form" bullet of the proof (l. 193–199):**

> \item \emph{Edge form.} Fix a direction $\hat x$ and put $\Phi(\theta)=\bar\varsigma_\theta(\hat x)$, so
> $\nabla_\theta\Phi=-\Phi^3\nabla_\theta q_\theta(\hat x)/(2h)$. On the ray through $\hat x$, the edge of the start
> $\varsigma\hat x$ is the level set $\Phi^{-1}(\varsigma)\cap\Theta$, with $g=\varsigma^2\hat g$ and
> $\nabla_\theta J=\varsigma^2\nabla_\theta q$. So the right side of~\eqref{eq:stage3_edge}, restricted to this ray, is
> $\int d\varsigma\int_{\Phi^{-1}(\varsigma)\cap\Theta}\hat g\,p\,\Phi^{k+3}/(2h\|\nabla\Phi\|)\,d\mathcal H^{p-1}$. The
> coarea formula for $\Phi$ turns it into $\int_\Theta\hat g\,p(\theta,\bar\varsigma\hat x)\,\bar\varsigma^{k+3}/(2h)\,d\theta$,
> because the critical set of $\Phi$ is null. That is the ray-form integrand of this direction. Integrating over
> $\kappa$ gives~\eqref{eq:stage3_edge}. For $p=1$ the coarea formula is the substitution
> $\varsigma=\bar\varsigma_\theta(\hat x)$ on each interval where $q_\theta(\hat x)$ is monotone.

**Also update:**

- Status (l. 455–456): see F11.
- The interpretation sentence (l. 210–212): see F10.
- Remark `stage3_scope` "Fixed reset" (l. 444–446, Auditor B's scope) says "Equation (eq:stage3_edge) then still
  gives the gradient". A fixed reset is *not* a conic base measure. That case still needs the old slab and
  level-continuity argument, so the sentence is unsupported as written. Over to Auditor B or the coordinator.

### F5 · minor · Lemma `stage3_turn`, l. 80–81 and l. 92–93

**Evidence.** "The band rate of the $\lambda$-mixture direction is nondecreasing in $\lambda$" is undefined where
$D_\lambda=0$. That happens at $\lambda^*=c/(1+c)$ when $D_0=cb$ with $c>0$. Check 1(e′) shows the jump from
$-\|b\|$ to $+\|b\|$. The proof also uses $q_\lambda(\cdot\mid\mathcal B)=q_{\rm tar}$ without saying so.

**Proposed replacement (l. 80–81):**

> Moreover, let $D_\lambda=(1-\lambda)D_0-\lambda b$ and $\bar a(\lambda)=-\langle b,D_\lambda/\|D_\lambda\|_F\rangle_F$.
> Then $\bar a(\lambda)\le\bar a(\lambda')$ whenever $0\le\lambda<\lambda'<1$ and $D_\lambda,D_{\lambda'}\ne0$.

**Proposed replacement (l. 92–93):**

> For monotonicity, note that $D_{\lambda'}=(1-\nu)D_\lambda-\nu b$ with $\nu=(\lambda'-\lambda)/(1-\lambda)$. Note also
> that conditioning $q_\lambda$ on the band returns $q_{\mathrm{tar}}$. So the identity applies with $D_\lambda$ in
> the role of $D_0$.

### F6 · minor · Lemma `stage3_band`(i), l. 109–113 and proof l. 126–128

**Evidence.**

- $\mathbb E_\nu[g_z\mid\mathcal B]$ needs $\nu(\mathcal B)>0$.
- "Positive multiple" needs $q_{\rm base}(\mathcal B)>0$.
- The domination argument rests on the band being bounded in $x$, not on the cost being a polynomial (§2.3).

**Proposed replacement for the proof of (i):**

> (i) $\psi_w$ is $1/(2w)$-Lipschitz, with slope $1/(2w)$ on the band and $0$ outside it. For gains near $K$,
> a difference quotient can be nonzero only where the old or new cost lies in $[h-w,h+w]$. That region is bounded
> in $x$, because $P_H\succeq cI$ uniformly on the compact $\Theta$. So the quotients are bounded on a bounded set,
> and dominated convergence applies. The edges carry no mass, so the almost-everywhere derivative is
> $-\mathbf 1_{\mathcal B}\,g_z/(2w)$.

In the statement, after "where $\mathcal B=\{\dots\}$", add "and $\nu(\mathcal B)>0$".

### F7 · minor · Lemma `stage3_band`(ii), l. 114–118

**Evidence.**

- $\bar g_\tau$ "of Theorem `stage3_edge`" is defined there only at $\tau=h$.
- The $f_J$-weighted representation evaluates the radial density at $\bar\varsigma\sqrt{\tau/h}$. That radius lies
  in the threshold annulus iff $\tau/h\in[2/3,2]$, which holds for the whole band iff $w\le h/3$.
- If the radius has atoms off the annulus, which Def l. 42–44 does not exclude, a wider band picks up mass that no
  $f_J(\tau)\,d\tau$ represents.
- The sup bound survives as an essential sup of conditional means.
- The bound is $O(w)$, while the true error is $O(w^2)$ (check 4).

**Proposed replacement (l. 114–117):**

> \item[(ii)] If $q_{\mathrm{base}}=\mu$ and $0<w\le h/3$, the band mean is an $f_J$-weighted average of the level
> means $\bar g_\tau$ over $\tau\in[h-w,h+w]$. Here $\bar g_\tau$ and $f_J(\tau)$ are the quantities of
> Theorem~\ref{thm:stage3_edge} with $h$ replaced by $\tau$. Hence
> $\|b-\bar g_h\|_F\le\sup\{\|\bar g_\tau-\bar g_h\|_F:|\tau-h|\le w,\ f_J(\tau)>0\}$, which tends to $0$ as
> $w\downarrow0$ when $f_J(h)>0$. (The restriction $w\le h/3$ keeps every band level on the threshold annulus. It
> can be dropped if the radius has a continuous density on all of $(0,\infty)$.)

### F8 · minor · Def `stage3_domain`, l. 30–51

**Evidence.**

- $\langle\cdot\rangle$ needs $\theta\mapsto\nu_\theta$ to be a probability kernel. The notes' Theorem P asks for
  weak continuity; measurability suffices here.
- "has a density … on the threshold annulus" is ambiguous: a global density smooth on the annulus, or a density on
  the annulus only?
- The annulus depends on the parent $K$ and on $h$.
- $\Omega=\Theta\times\mathbb R^n$ silently overrides Def `stage2_performance`'s $\Omega=\Theta\times\mathcal X_0$. There
  $\mathcal X_0$ is a ball and $\Theta$ is finite (Def `foundation_experiment`). The Preliminaries' discrete
  $\sigma$-algebra on $\Theta$ must also become the Borel $\sigma$-algebra.

**Proposed replacement (l. 35–45):**

> The reference law on $\Omega=\Theta\times\mathbb R^n$ (this replaces the ball $\mathcal X_0$ and the finite $\Theta$
> of Section~\ref{subsec:linear_case}; $\Theta$ carries its Borel $\sigma$-algebra) is
> $\mu(d\theta,dx)=\mu_\Theta(d\theta)\,\mu_\theta(dx)$, where $\mu_\Theta$ is any Borel probability law on
> $\Theta$. Under $\mu_\theta$ the initial state is $x=\varsigma\hat x$, where:
>
> - the direction $\hat x$ has a law $\nu_\theta$ on the unit sphere, measurable in $\theta$; uniform directions and
>   finite direction grids are both allowed;
> - given $\hat x$, the radius $\varsigma>0$ has, on the threshold annulus at the parent gain $K$ (defined below), a
>   density $f_\theta(\varsigma\mid\hat x)$ that is $C^2$ in $\varsigma$ and jointly continuous with its first two
>   derivatives in $(\theta,\hat x,\varsigma)$. Off the annulus the radius law is arbitrary.

### F9 · minor · Theorem `stage3_edge`, l. 159

$\mathbb E_\mu[g_z\mid J=h]$ conditions on an event of probability zero. It is meaningful only as the continuous
version of the regular conditional mean, which is the ratio of the two densities. The F2 replacement text already
says this. Beginners will otherwise try to compute $\mathbb P(J=h)$ (trap T2).

### F10 · minor · Interpretation and source note, l. 207–219

**Evidence.**

- "Edge points where the cost is insensitive to $\theta$ therefore dominate." The notes' own figure is that the
  least sensitive decile carries a median 28% of the weight (explicit-radius note l. 777–779). That is about three
  times its share, not dominance.
- Under the report's [Edge regular], interior points with $\partial_\theta J=0$ are excluded altogether.
- The scratch checks (l. 215–219) have no script in the repository (notes l. 684 and l. 758). Under `AGENTS.md`
  they are not reproducible. "Matches finite differences to $10^{-10}$" understates the notes' maximum,
  $6\cdot10^{-10}$.

**Proposed replacement (l. 207–208):**

> Edge points where the cost is insensitive to $\theta$ are therefore over-weighted: a small cost change moves the
> edge far in parameter space and sweeps up more perturbation mass.

**Proposed replacement (l. 210–212):**

> The explicit radius below uses only the ray form, so it needs no condition on $\nabla_\theta J$. The edge form,
> and the [Edge regular] condition it needs, serve only this interpretation.

**Source note.** Cite `audit/checks/a/check5_edge_vs_ray.py`. The edge and ray forms agree to $2\cdot10^{-12}$ in
12 scalar-parameter cases, including 6 that violate the old [Edge regular]. Alternatively, commit the scratch
scripts.

### F11 · minor · "Status and evidence", proof bullet, l. 452–456

**Evidence.**

- The bullet omits Lemma `stage3_band` and the ray form of Theorem `stage3_edge`.
- "Complete proofs in the notes" for Corollary `stage3_rate` holds only given T5 in the report's generality. The
  notes prove T5 for Euclidean densities and finite $\Theta$, and assert [Radial] and Theorem P. The report's
  ray-form sketch closes this.
- The Corollary also needs $f_J(h)>0$ (F2).

**Proposed replacement (l. 452–456):**

> \item \emph{Proofs.} Lemma~\ref{lem:stage3_turn}, Lemma~\ref{lem:stage3_band}(i),
> Lemma~\ref{lem:stage3_intervals}, Corollary~\ref{cor:stage3_rate} and Theorem~\ref{thm:stage3_radius} have complete
> proofs in the project discussion notes. The notes prove Lemma~\ref{lem:stage3_band}(ii) and the ray form of
> Theorem~\ref{thm:stage3_edge} for Euclidean reset densities and finite plant sets. The sketches above extend them
> to direction laws, radial densities and continuous plant laws. The edge form follows from one coarea formula per
> direction (sketch above). An independent audit (Auditor A, 23 Nov 2026) checked links 1--4 and added the
> hypothesis $f_J(h)>0$.

(Adjust the Auditor B items to match Auditor B's audit.)

### F12 · minor · Corollary `stage3_rate`(ii), l. 231–235

The threshold on $\lambda$ is **sufficient**. It is attained only in the worst case
$b-\bar g_h=-\epsilon_B\bar g_h/\|\bar g_h\|$ (check 6(ii)). Say "it suffices that $\lambda>\dots$". Similarly, (i) is
an equality iff $\bar g_h-b=\epsilon_B$ times the unit turn. A positive gap $\dot c_1-\dot c_0$ with
$M_\lambda\le\epsilon_B$ is common: 4 of the 6 end-to-end families in check 6 Part B with $M_\lambda\le\epsilon_B$ still
had $\dot c_1>\dot c_0$.

### F13 · minor · Notation collisions across the section

See §6 for the list and proposed renamings.

---

## 4. What the notes do and do not cover (task item 5)

| Report statement | Notes' proof | Covers the report's statement? |
|---|---|---|
| Lemma `stage3_turn` | Chain-note T2 plus corollary; result map `COV-TURN` | **Yes**, via $\hat D_i=-u_i$. The notes do not mention $q_\lambda(\cdot\mid\mathcal B)=q_{\rm tar}$ |
| Lemma `stage3_band`(i) | T3; 11 Nov §3.4 | **Yes** |
| Lemma `stage3_band`(ii) | L4 ("proved here"; three-bullet outline) | **Partly**: Euclidean densities, finite $\Theta$, [Matched] and [Regular]. The general domain follows by the same substitution (§2.4, check 4). The continuous band and $F_\mu$ are not defined in the report (F3) |
| Thm `stage3_edge`, ray form | T5 Euclidean case (complete); [Radial] and Theorem P (asserted, "verbatim"); explicit-radius Theorem 1's $r\downarrow0$ limit | **Yes for directional derivatives**, given the report's own sketch. $f_J(h)>0$ is in the notes' [Regular] but not in the report |
| Thm `stage3_edge`, edge form | Proposition E: proof given conditional on [Edge regular], whose sufficient condition is "not written out" | **No.** The hypothesis in the notes is stronger than the report's ($C^1$ and a null boundary were dropped), and both are unverifiable (F4). The $p=1$ substitution is mentioned in the numerics only. F4 gives a complete replacement |
| Cor `stage3_rate`(i) | T6, "new composition" | **Yes**, given T5 and $f_J(h)>0$ |
| Cor `stage3_rate`(ii) | T7; result map `COV-POP` (circle) | **Yes**, given T5 and $f_J(h)>0$ |

---

## 5. Beginner traps (for later writers)

- **T1 · Descent vs gradient.** The report's $\hat D_i$ are minus the notes' $u_i$. Every inner product with the
  turn flips sign between the two. This is exactly how F1 arose.
  - Keep one convention per page.
  - When quoting the notes, rewrite $\langle b,u_1-u_0\rangle$ as $\langle-b,\hat D_1-\hat D_0\rangle$.
- **T2 · Conditioning on a probability-zero event.** $\bar g_h=\mathbb E[g\mid J=h]$ is not "$\mathbb E[g\,\mathbf
  1\{J=h\}]/\mathbb P(J=h)$", which is $0/0$.
  - It is a ratio of two densities at $h$: (density of the $g$-weighted measure) / (density of $J$).
  - Teach it as the $w\to0$ limit of the band mean, which is exactly Lemma `stage3_band`(ii).
- **T3 · Three densities.**
  - $f_\theta(\varsigma\mid\hat x)$: the density of the reset *radius*.
  - $f_J(\tau)$: the density of the *cost*.
  - $p(\theta,x)$ (and the notes' $\rho_\theta(x)$): the density of the *condition*.

  The factor $\bar\varsigma/(2h)$ converts the first into the second.
- **T4 · Only the boundary moves.** In $C_J=\langle\int_0^{\bar\varsigma(K)}f\rangle$ the integrand does not depend on
  $K$. The Leibniz rule therefore has a single term, $f(\bar\varsigma)\nabla\bar\varsigma$. This one fact is "coverage
  moves only at the threshold".
- **T5 · $\mu_\Theta$ vs $\mu_\theta$.** They differ only in the case of the subscript: the plant marginal vs the
  reset law given a plant. Read aloud, they sound the same.
- **T6 · Letters for radius and step.**
  - The report uses $\varsigma$ for the radius and $s$ for the step.
  - The explicit-radius note uses $s$ (or $S$, $r$) for the radius and $r$ for the step.
  - Beginners cross-reading will substitute the wrong one.
- **T7 · Polarization needs unit length.** $\langle u,u-v\rangle=\tfrac12\|u-v\|^2$ holds only when
  $\|u\|=\|v\|=1$. It fails for $D_0,D_1$ themselves. That is why the lemma normalizes.
- **T8 · The turn is a chord, not an angle.** $\|\hat D_1-\hat D_0\|=2\sin(\varphi/2)$.
  - $M_\lambda$ does not vanish as $\lambda\to0$. It tends to the part of $b$ orthogonal to $\hat D_0$ (check 1(f)).
  - The size of the advantage comes from $\|\Delta\|$; its sign comes from $M_\lambda-\epsilon_B$.
- **T9 · $a_i$ means two things.**
  - Report l. 320: $a_i$ is the alignment of one *unit reset*, called $\ell_i$ in the notes.
  - Notes: $a_i=\langle b,u_i\rangle$ is the *band* rate, called $\bar a_i$ in the report.
  - The report's $a_z(V)$ also differs from Prop `stage3_envelope`'s $a_z$, which uses the unnormalized $D$.
- **T10 · "Positive multiple" hides a $w$-dependent factor.** $-b=(2w/q_{\rm base}(\mathcal B))\nabla C_w$. The
  direction is right for every $w$, but $C_w$ itself depends on $w$. "Steepest ascent of *a* smoothed coverage" is
  not ascent of $C_J$.
- **T11 · Bounds are not sizes.** $\sup_\tau\|\bar g_\tau-\bar g_h\|$ is $O(w)$, while the actual band error is
  $O(w^2)$ (check 4). The $\lambda$-threshold in Cor (ii) and the bound in Cor (i) are sufficient, not sharp
  (F12). Do not read a failed sufficient condition as "targeting loses".
- **T12 · Rates are derivatives at $s=0$.** Corollary `stage3_rate` says nothing about any finite step. Link 6
  does that.
- **T13 · Coarea in one dimension** is just $d\theta=d\tau/|\partial_\theta J|$, summed over *all* roots. A
  beginner will forget the absolute value or the extra roots. Check 5's random families have up to several edge
  points per start.
- **T14 · Grids vs continuous laws.**
  - The training band $\mathcal B_K(w)$ is a finite set of grid points; the band $\mathcal B$ in Lemma
    `stage3_band` is a region of $\Omega$.
  - $q_{\rm base}=\mu$ needs the second kind (F3).
  - On a fixed-radius grid, coverage is piecewise constant and has no useful gradient.
- **T15 · The Frobenius geometry.** "Unit direction" means unit Frobenius norm, and "steepest" is with respect to
  that norm. $\langle g,V\rangle_F=\operatorname{tr}(g^\top V)$ is the entrywise sum. The gradient of a scalar
  function of $K\in\mathbb R^{m\times n}$ is itself an $m\times n$ matrix.

---

## 6. Notation collisions

| Symbol | Meanings in the report (and notes) | Location | Suggested fix |
|---|---|---|---|
| $w$ | band half-width; threshold weight $f\bar\varsigma^3/(2h)$; envelope constants $w_0,w_1,w_2$ | l. 102–113; l. 319; `05_theoretical` l. 580 | rename the threshold weight $\omega_\theta(\hat x)$ |
| $R$ | input-cost weight; radius $\sqrt{h/Q}$; remainder $\mathcal R_j$; possible losses $\mathcal R(s)$ | l. 33; l. 325; l. 267; `05_theoretical` | rename the radius $\varrho$ (or $\varsigma_Q$) |
| $Q$ | state-cost weight; scalar argument of $\varphi$; $Q_i^\pm$ | l. 33; l. 325–331; l. 389 | rename the argument $u$ and the bounds $u_i^\pm$ |
| $q$ | training law $q$, $q_{\rm base}$, $q_{\rm tar}$; unit cost $q_\theta(\hat x)$; notes' $q_0,q_B,q_1$ | l. 56–61; l. 137 | rename the unit cost $\kappa_\theta(\hat x)$ or $c_\theta(\hat x)$ |
| $p$ | parameter dimension; joint density $p(\theta,x)$, both inside one display with $\mathcal H^{p-1}$ | l. 32; l. 163–179 | rename the dimension $d_\Theta$, or the density $\pi(\theta,x)$ |
| $\lambda$ | mixture weight; base measure $\lambda_{\mathcal X}$; $\lambda_{\min},\lambda_{\max}$ | l. 61; l. 163; Preliminaries fact (F2) | write $\mathrm{Leb}$, or $\beta(dx)$, for the base measure |
| $\Phi$, $\varphi$ | $\Phi_2,\Phi_3$ (pointwise suprema) vs $\Phi_0,\Phi_1$ (arm aggregates $\Phi_i$); $\varphi$ is a generic integrand in $\langle\varphi\rangle$ (l. 143) and the ray coverage $\varphi(Q)$ (l. 325); Stage 1's $\phi$; the notes' angle $\varphi$ | l. 331, 336; l. 143, 325 | rename the aggregates $\Psi_i$; write $\langle F\rangle$ for the generic bracket |
| $b$ | band mean gradient; Stage 1 candidate upper bound $b$ ($aI\preceq P\preceq bI$); $B(\theta)$; $\mathcal B$ (band); the notes' drift bound $b_J$ | l. 56; `02` l. 74 | keep $b$, rename Stage 1's to $\bar\beta$, or write $\bar g_{\mathcal B}$ |
| $M$ | $M_\lambda$; $M_K$ (dynamics bound); $\overline M_\theta$ | l. 69; `02` l. 59 | rename to $T_\lambda$ ("turn gain") |
| $\mathbb S$ | $\mathbb S^n$ = symmetric $n\times n$ matrices (Prelims) vs $\mathbb S^{n-1}$ = unit sphere | `05_theoretical` l. 31; 05b l. 192 | write $\mathrm{Sym}_n$ for the matrices |
| $\Gamma$ | report: edge $\Gamma_x(h)$, a set of $\theta$ at fixed $x$; notes: level set $\Gamma_\theta(\tau)$, a set of $x$ at fixed $\theta$; notes: Gram matrix $\Gamma$ | l. 170 | opposite slicing roles with the same letter. Write $\mathcal E_x(h)$ for the edge |
| $\nu$ | direction law $\nu_\theta$; generic law $\nu$ in Lemma `stage3_band`; the notes' $\nu=(\lambda'-\lambda)/(1-\lambda)$ | l. 40; l. 101–110 | write $\pi$ or $\xi$ for the generic law |
| $\mu_\Theta,\mu_\theta$ | marginal vs conditional | l. 36–37 | write $\mu(\cdot\mid\theta)$ for the conditional |
| $F,f$ | $F_q$ (training objective) vs $F_\theta$ (radial CDF); $f_\theta$ (radial density), $f_J$ (cost density), $f(x,u;\theta)$ (dynamics) | l. 48, 188; `02` l. 8 | write $\Pi_\theta$ for the radial CDF |
| $c$ | $c:=\langle\bar g_h,D_0\rangle$; $\dot c(V)$; $c_\theta(\Delta K)$ margin consumption | l. 230; `02` l. 436 | rename the conflict $\gamma_0$ or $c_{\rm conf}$ |
| $\eta$ | slab width; Stage 1 decrease coefficient $\eta$; retained margins $\eta_\theta$ | l. 168; `02` l. 74, 429 | moot if F4 is adopted, since the slab disappears |
| $s$ | step length; Stage 1 score $s_P$; initial step $s_0$; step capacity $s^\ast(D)$ | l. 64 | acceptable, but flag it |
| $T$ | tail constant $T_i$; aggregate $\mathcal T_i$; Stage 1 count $T(\tau)$; target map $\mathcal T_{\rm TBD}$ | l. 283, 336 | Auditor B's scope |
| $a$ | $a_z(V)$, per-direction $a_i$, band rate $\bar a_i$; Stage 1 lower bound $a$; the notes' $a_i$ = the report's $\bar a_i$ | l. 66–67, 320 | see T9 |
| $\kappa$ | Stage 2 gain-change radius $\kappa$; the notes' turn coefficient $\kappa_\lambda$ | `02` l. 432 | only if $\kappa_\lambda$ is imported |
| $\rho$ | Stage 2 margin retention $\rho$; the notes' reset density $\rho_\theta$ | `02` l. 432 | only if notes are quoted |
| $H$ | horizon $H$; Hausdorff measure $\mathcal H^{p-1}$ | l. 175 | acceptable |

---

## 7. Numerical checks

All checks live in `ese6180/atlas-overlay/audit/checks/a/`. Outputs are saved next to the scripts as `*.out`.

- **How to run.** From the repository root, `uv run python ese6180/atlas-overlay/audit/checks/a/<script>.py`.
  numpy 2.5.2 and scipy 1.18.1 were already in the environment, so no `--with` was needed.
- **Shared helpers.** `a_common.py` has the batched $P_H$ recursion with exact directional derivatives in $K$ and
  $\theta$, and affine scalar-parameter families. It was written independently of `scripts/t3_targeting_*.py`.
- **Seeds.** Every seed is fixed in the script and listed below. No seed was chosen by outcome.
- **Integration error.** I report it wherever a computed quantity is compared with something.

| # | Command (`uv run python ese6180/atlas-overlay/audit/checks/a/…`) | Seeds | What it checks | Result |
|---|---|---|---|---|
| 1 | `check1_turn.py` | 20261123; 7 | Lemma `stage3_turn`: mixing identity, turn identity, sign of the $M_\lambda$ gloss, $q_\lambda(\cdot\mid\mathcal B)=q_{\rm tar}$, $\lambda$-monotonicity (including a zero-crossing case), $M_\lambda\to\|b_\perp\|$ | Identities to $\le1.9\cdot10^{-15}$; $\langle b,\text{unit turn}\rangle=-M_\lambda$ in 1,826/1,826 (**F1 confirmed**); 0 monotonicity violations; zero-crossing jump $-\|b\|\to+\|b\|$ reproduced |
| 2 | `check2_ray_gradient.py` | 20261124; 99 (MC); 5; 123 | Ray-form $\nabla C_J$ and $f_J(h)$ vs central finite differences; 2-state/1-input, scalar $\theta$ (96-node Gauss–Legendre); laws ISO (Rayleigh), GRID (7 directions, $\theta$-dependent $\nu_\theta$, log-normal radius, mixed $\mu_\Theta$ with atoms) and ANISO | 24 cases: gradient rel. err. $\le4.6\cdot10^{-10}$, $f_J$ $\le3.3\cdot10^{-11}$; $\nabla_K\bar\varsigma$ formula $2.4\cdot10^{-10}$; quadrature refinement $\le10^{-14}$; MC coverage $z=1.17$ |
| 3 | `check3_band_i.py` | 20261125 | Lemma `stage3_band`(i) on finite grids ($N=300$; $(n,m)=(2,1),(3,2)$; $w/h\in\{0.05,0.2,0.5\}$) vs finite differences of the ramp-smoothed coverage | 12 cases, rel. err. $\le3.1\cdot10^{-10}$; no edge crossed (asserted); $-b=(2w/q_{\rm base}(\mathcal B))\nabla C_w$ exact |
| 4 | `check4_band_ii.py` | 20261126; 4242 (MC) | Lemma `stage3_band`(ii) with $q_{\rm base}=\mu$ (continuous band): exact ray integral vs the level-average formula vs $4\cdot10^6$-draw Monte Carlo; error vs sup bound | Ray vs level $\le3.3\cdot10^{-14}$; MC max $|z|=2.35$ over 24 entries; $\|b-\bar g_h\|=O(w^2)$, bound $O(w)$, always valid |
| 5 | `check5_edge_vs_ray.py` | 20261127; 31 (census) | Edge form computed literally (roots $\theta^\ast$, weights $p/|\partial_\theta J|$, adaptive quadrature) vs ray form, scalar $\theta$, Lebesgue resets; $\pi$ Beta(3,3) and uniform; per-direction identity; census of [Edge regular] | 12 cases $\le1.9\cdot10^{-12}$, **including 6 that violate [Edge regular]**; per direction $\le8.6\cdot10^{-12}$ (36 directions, 13 with critical points); [Edge regular] possible in only **19/200** random affine families. QUADPACK warnings from the $1/\sqrt{\cdot}$ endpoints are filtered from the `.out`; the agreement shows they are harmless |
| 6 | `check6_rate.py` | 20261128; 1; 20261129 | Corollary `stage3_rate`(i), (ii) on abstract instances, equality and worst cases, $\lambda$-threshold; end-to-end on 10 families with a mismatched finite training grid | (i) min slack $-5.9\cdot10^{-16}$; equality attained to $10^{-15}$; (ii) 0/65,900 violations, threshold tight in the worst case 6,590/6,590; end-to-end rate vs finite differences $\le1.2\cdot10^{-9}$, bound holds 10/10 |

**Not covered numerically:**

- $p\ge2$ for the edge form. The proof in F4 is dimension-free, and check 5 is scalar.
- The F2 and F3 counterexamples are derivations only. They are short enough to verify by hand.
