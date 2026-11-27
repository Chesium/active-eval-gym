# Audit B: links 5–7 of the Stage 3 chain

**Auditor B, 23 November 2026.** This is an independent mathematical review. No git operations were run, and
the report and the notes were not edited.

**Frozen source.** `Report_Sections/05b_stage3_boundary_targeting.tex`, sha256 `22ac7cc1…c572`. Line numbers below
refer to this version.

**Scope.**
- Lemma `stage3_intervals` (lines 256–312);
- the "Per-direction constants" paragraph (314–354);
- Theorem `stage3_radius` (356–410);
- Corollary `stage3_structural` (412–428);
- Remark `stage3_scope` (430–448);
- "Status and evidence" (450–474), for these results only.

**Also read.**
- `02_problem_formulation.tex`: Definitions `stage2_performance` and `stage2_training_law`.
- `05_theoretical_results.tex`: Propositions `stage3_envelope` and `stage3_direction`.
- The notes:
  - `2026-11-20-explicit-radius-theorem.md`: Lemmas 1–3, Theorems 1–2, Corollaries A–D, [Radial] and Theorem P;
  - `2026-11-20-explicit-radius-circle.md`;
  - `2026-11-19-coverage-chain-theorems.md`: T10, T11 and T14;
  - `2026-11-18-t3-certificate-strength.md`.
- The reference code: `scripts/t3_targeting_certificate_audit.py`.

**Evidence labels**, used as in `CONTRACT.md`:
- "re-derived" means that I proved the step myself, independently of the notes;
- "checked numerically" refers to the scripts in `audit/checks/b/`.

---

## 0. Verdict

**Every formula under audit is correct.** I re-derived each one by hand. The checks covered:
- the coefficient recursions, with their indices and which terms go into $V_{j3}$ and $V_{j4}$;
- the Loewner bracket and the norm recursion behind $T_i$;
- $\varphi'$, $\varphi''$ and $\varphi'''$;
- $\Lambda_i$ and $\varpi_i$;
- $\Xi_2$, $\chi_2$ and $\Xi_3$;
- both inequalities of Theorem `stage3_radius` and $s_\star$;
- the exactness of $-\chi_2$;
- the tightness inequality.

Independent code agrees. There were no violations in 380 random families, about 15,400 step lengths in all. A
40-digit check shows that $-\chi_2$ is the exact $s^2$ coefficient. No finding is critical.

The problems are of four kinds:
1. **Notation collisions** that will mislead a beginner: $w$, $q$, $Q$, $R$, and $\Phi_i$ beside $\Phi_2$ (B1).
2. **The order of quantifiers around $s_{\max}$.** The constants depend on $s_{\max}$, and the proof sketch skips
   the monotonicity step that makes "an admissible $s_{\max}$ exists" work (B2).
3. **The evidence paragraph.**
   - It mixes provenance: the "0 of 57" count comes from the circle companion.
   - The scratch scripts are not in the repository.
   - The "1–2%" figure excludes censored families and depends on the family generator (B3).
4. **Any computed $s_\star$ quoted so far is numerical, not rigorous** (B4). For Rayleigh radii a rigorous version
   is easy, and I demonstrate it. It loses 0–1.5% of $s_\star$.

Nothing here blocks teaching the results, provided B1 and B2 are fixed first. A reader taught from the current
notation will confuse the band half-width with the threshold weight, the training law with the unit cost, and the
aggregate $\Phi_1$ with the bound $\Phi_2$.

---

## 1. Summary table

| Statement | Status | Worst severity |
|---|---|---|
| Lemma `stage3_intervals`: degree-≤2 recursions $S_{j+1,k}$ | correct as stated | – |
| Remainder recursion with $\lvert V\rvert$; contents of $V_{j3}$, $V_{j4}$ | correct as stated | – |
| Loewner bracket $-\mathcal R_H\preceq Z_H\preceq\mathcal R_H$ | correct as stated | – |
| $x^\top P_H^{(1)}(\Delta)x=\langle g,\Delta\rangle_F$; homogeneity | correct as stated | – |
| Cubic tail $\lVert\mathcal R_H(s\hat D_i)\rVert_2\le s^3T_i$, with $\gamma_i$ | correct with wording fixes | minor (B6) |
| Certificate masses $\underline C_i\le C_J\le\overline C_i$ | correct with wording fixes | minor (B6) |
| $w$, $a_i$, $k_i$, $\Lambda_i$, $\varpi_i$ | correct as stated (notation needs fixing) | moderate (B1) |
| $\varphi'$, $\varphi''$, $\varphi'''$ | correct as stated | – |
| $\Phi_2$, $\Phi_3$: range of the supremum | correct with wording fixes | minor (B10) |
| Aggregates, $\Xi_2$, $\chi_2$, $\Xi_3$ | correct as stated (notation needs fixing) | moderate (B1) |
| Admissibility (eq. `stage3_admissible`); $Q\in[q/2,3q/2]$; annulus $[\sqrt{2/3},\sqrt2]\bar\varsigma$ | correct with wording fixes | moderate (B2) |
| Thm `stage3_radius`: eq. `stage3_radius_first` | correct as stated | – |
| Thm `stage3_radius`: eq. `stage3_radius_refined` | correct as stated | – |
| Thm `stage3_radius`: existence of an admissible $s_{\max}$ | proof incomplete (gap) in the sketch; complete in the notes (Theorem P, step 2) | moderate (B2) |
| Thm `stage3_radius`: formula for $s_\star$ | correct with wording fixes | minor (B9) |
| Thm `stage3_radius`: "$-\chi_2$ is the exact second-order coefficient" | correct as stated; one proof line missing | minor (B8) |
| Generality of the domain ($\nu_\theta$ times a radial density; compact $\Theta$; any $\mu_\Theta$) | correct but needs an added hypothesis | minor (B5) |
| Cor `stage3_structural`: $\Delta\dot c$ replaced by its structural lower bound | correct but needs an added hypothesis ($f_J(h)>0$) | minor (B11) |
| Cor `stage3_structural`: beating the parent | correct with wording fixes (radius not given) | minor (B11) |
| Remark `stage3_scope`: tightness inequality | correct as stated | minor (B13, optional strengthening) |
| Remark `stage3_scope`: unequal lengths | correct with wording fixes | minor (B12) |
| Remark `stage3_scope`: fixed reset, "eq. `stage3_edge` still gives the gradient" | proof incomplete (gap) | minor (B12) |
| Status: "complete proofs in the notes" | correct with wording fixes | minor (B14) |
| Status: validity checks, conservatism, recorded studies | correct with wording fixes | moderate (B3) |
| Rigor of a computed $s_\star$ (grid suprema with a 1% margin, quadrature) | numerical only, not rigorous | moderate (B4) |

---

## 2. Findings

### B1 · moderate · notation collisions

**Location.**
- Lines 47–48: the band $\mathcal B_K(w)$, with half-width $w$.
- Line 61: the training law $q$.
- Line 137: $q_\theta(\hat x)$.
- Line 33: the cost weights $Q$ and $R$.
- Line 319: the threshold weight $w$.
- Line 325: $\varphi(Q)$ and $R=\sqrt{h/Q}$.
- Line 336: the aggregates $\Phi_i$.
- Lines 331–332 and 457: the bounds $\Phi_2$, $\Phi_3$.
- Line 390: $Q_i^\pm$, and "$q_\theta/2$".

**Evidence.**
- **$w$** is the band half-width in $\mathcal B_K(w)$ (Definition `stage2_training_law`, Lemma `stage3_band`). It is
  also the threshold weight (line 319). Corollary `stage3_structural` uses both: $\epsilon_B$ depends on the band
  half-width, and $\dot c_i=\langle w\,a_i\rangle$ uses the threshold weight.
- **$q$ and $q_\theta(\hat x)$.** $q$ is the training law, and $q_\theta(\hat x)$ is the number
  $\hat x^\top P_H(K,\theta)\hat x$. The window "$[q/2,3q/2]$" in the task, the notes and teaching text drops the
  subscript.
- **$Q$ and $R$** are the cost weights of $J$. In the same section, $Q$ is also the Taylor variable of $\varphi$
  and $R$ is a radius.
- **$\Phi_0,\Phi_1$ against $\Phi_2,\Phi_3$.** $\Phi_0,\Phi_1$ are aggregates, $\langle\Phi_2\Lambda_i^2\rangle$.
  $\Phi_2,\Phi_3$ are per-direction bounds. So $\tfrac12(\Phi_0+\Phi_1)$ sits next to $\Phi_2$, and a reader will
  take $\Phi_k$ to be one indexed family.
- Lesser collisions:
  - $T_i$ (per plant), $\mathcal T_i$ (aggregate) and transposes;
  - $a_i$ (per direction), $\bar a_i$ (band rate) and $a_z(V)$;
  - $p$ (the dimension of $\theta$) and $p(\theta,x)$ (a density);
  - $E=-B\Delta$ and $\mathbb E$.

**Proposed replacement text.**
- Threshold weight $w\to\omega$: "$\omega=f_\theta(\bar\varsigma\mid\hat x)\bar\varsigma^{\,3}/(2h)$". Then
  $\dot c_i=\langle\omega a_i\rangle$, $\mathcal K_i=\langle\omega k_i\rangle$ and
  $\mathcal T_i=\langle\omega T_i\rangle$.
- Taylor variable $Q\to y$ and radius $R\to r$: "Let $\varphi(y)=F_\theta(\hat x,\sqrt{h/y})$ for $y>0$, and
  $r=\sqrt{h/y}$. Then $\varphi'(y)=-f_\theta(r\mid\hat x)r^3/(2h)$, …". Correspondingly $Q_i^\pm\to y_i^\pm$.
- Aggregates $\Phi_i\to\mathcal P_i$: "$\mathcal P_i=\langle\Phi_2\Lambda_i^2\rangle$",
  $\Xi_2=\dots+\tfrac12(\mathcal P_0+\mathcal P_1)$, and the same in Remark `stage3_scope`.
- Always write $q_\theta(\hat x)$ in full, and add after line 137: "($q_\theta(\hat x)$ is a number, the parent
  cost of the unit reset. It is unrelated to the training law $q$.)"

### B2 · moderate · $s_{\max}$ is inside the constants; existence of an admissible $s_{\max}$

**Location.**
- Lemma, lines 277–285: $s_{\max}$ is used before it is defined.
- Lines 348–354: admissibility.
- Theorem, lines 358–360.
- Proof sketch, lines 399–400.

**Evidence.**
- $\gamma_i$, $T_i$, $\Lambda_i$ and $\varpi_i$, and so $\Xi_2$ and $\Xi_3$, all depend on $s_{\max}$.
- Admissibility is the implicit condition $s_{\max}\Lambda_i(s_{\max})\le\tfrac12q_\theta$.
- The theorem says "an admissible $s_{\max}>0$ exists. For every $0<s\le s_{\max}$…". It never says that the
  constants are computed at the $s_{\max}$ chosen.
- The sketch says that the constants are "continuous on a compact set, so … an admissible $s_{\max}>0$ exists".
  That skips the circularity.

The missing step, re-derived:
- $\gamma_i$ and $T_i$ are nondecreasing in $s_{\max}$, so $s\mapsto s\Lambda_i(s)$ is increasing. The admissible
  radii are therefore an interval starting at 0, and the largest one can be found by bisection, as in
  `stage3_lib.admissible_smax`.
- For $s_{\max}\le1$, $\Lambda_i\le\bar\Lambda:=\max_{\theta,\hat x,i}\big(|a_i|+|k_i|+T_i|_{s_{\max}=1}\big)$. The
  maximum is finite by continuity on $\Theta\times\mathbb S^{n-1}$.
- $q_\theta(\hat x)\ge q_{\min}:=\min_\theta\lambda_{\min}P_H(K,\theta)>0$.
- So $s_{\max}=\min\{1,q_{\min}/(2\bar\Lambda)\}$ is admissible.

The notes have this argument in Theorem P, step 2.

The choice of $s_{\max}$ matters in practice. Across my four variants, the per-family best of five fractions of the
largest admissible radius was a median 0.25–0.5. Using it raised the median $s_{\rm eff}/s_{\rm cert}$ from
0.24–0.29 to 0.34–0.39 (`b3_*.json`, key `best-fraction s_eff/s_cert`).

**Proposed replacement text.**
- Lemma, line 278: "For moves $\Delta=s\hat D_i$ with $0<s\le s_{\max}$, where $s_{\max}>0$ is arbitrary:".
- Theorem, lines 358–360: "Assume Definition~\ref{def:stage3_domain}, and that $D_0$ and $D_1$ are nonzero.
  Admissible radii exist, and they form an interval starting at $0$. Fix an admissible $s_{\max}$, and evaluate
  $\gamma_i$, $T_i$, $\Lambda_i$ and $\varpi_i$, and hence $\Xi_2$ and $\Xi_3$, at this $s_{\max}$. Then for every
  $0<s\le s_{\max}$, …"
- Proof sketch, replacing lines 399–400: "\emph{Admissible radii.} $\gamma_i$ and $T_i$ do not decrease as
  $s_{\max}$ grows, so $s_{\max}\Lambda_i$ increases with $s_{\max}$. For $s_{\max}\le1$, continuity on the compact
  set $\Theta\times\mathbb S^{n-1}$ bounds $\Lambda_i$ by a constant $\bar\Lambda$, and [PD] with compactness gives
  $q_\theta(\hat x)\ge q_{\min}>0$. So $s_{\max}=\min\{1,q_{\min}/(2\bar\Lambda)\}$ is admissible. The
  per-$(\theta,\hat x)$ constants are continuous, so the aggregates are finite."

### B3 · moderate · "Status and evidence": provenance, reproducibility, censoring, generator dependence

**Location.** Lines 457–470.

**Evidence.**
- **Reproducibility.** The validity checks and the conservatism figures come from "scratch check, script not in
  the repository". See the explicit-radius note §6 and the circle note. `AGENTS.md` requires recorded seeds and
  reproducibility, and the scripts cannot be rerun.
- **"Median $s_\star/s_{\rm cert}$ is 0.20 to 0.25".** The notes give 0.20 ($n=2$), **0.19** ($n=3$) and 0.25
  (continuous family), so the range is 0.19–0.25.
- **"About 1–2% of the length at which the true advantage ends".**
  - The notes give 0.014 ($n=2$) and 0.009 ($n=3$).
  - The $n=2$ figure excludes 41 of 187 families whose advantage lasted past $50r_{\max}$, and the report does not
    say so.
  - Excluding censored families biases the median ratio upward, because a censored family has a ratio below
    $s_\star/(50s_{\max})$.
- **My independent families** have $n=2$, $m=1$ and Rayleigh radii. Medians, with the interquartile range in
  brackets:

  | Variant | Families with $\Delta\dot c>0$ | $s_\star/s_{\rm cert}$ | $s_\star/s_{\rm true}$, censored excluded | $s_\star/s_{\rm true}$, censored at their bound | Censored |
  |---|---|---|---|---|---|
  | `iso`: finite plants, uniform directions | 116 | 0.25 [0.18, 0.32] | 5.0% | 3.8% | 20 |
  | `cont`: Beta(3,3) $\theta$, 48-node Gauss–Legendre | 55 | 0.27 [0.21, 0.37] | 5.8% | 3.8% | 5 |
  | `aniso`: non-uniform $\nu_\theta$ | 41 | 0.24 [0.17, 0.32] | 3.1% | 1.7% | 7 |
  | `grid`: 32-direction law | 24 | 0.29 [0.25, 0.39] | 5.5% | 5.1% | 1 |

  The ratio to $s_{\rm cert}$ is close to the report's. The ratio to $s_{\rm true}$ is up to 5 times the report's
  "1–2%". **It depends on the family generator, so it is illustrative, not a property of the theorem.**
- **"0 of 57 … exact certificate passed in 21 and the true advantage held in 35"** (lines 469–470).
  - These counts are from the *circle companion's* follow-up (Theorem C variants, continuous circle law). They do
    not come from Theorem `stage3_radius`, which the report says does not cover the circle.
  - The [Radial] check in the explicit-radius note, with lognormal radii, also found 0 of 57. There the certificate
    passed in 18 or 9 pairs, and the true advantage held in 41 or 36 ($\sigma=0.1$ or $0.25$).

**Proposed replacement text.**
- "\emph{Validity checks} (scratch scripts in the discussion notes, not in the repository; numerical, not
  rigorous). The suprema $\Phi_2,\Phi_3$ were taken on a 201-point grid with a 1\% margin, and the direction
  averages by quadrature. There were no violations of \eqref{eq:stage3_radius_first} or
  \eqref{eq:stage3_radius_refined} in 340 families with non-isotropic Gaussian resets and 2--4 plants ($n=2,3$),
  or in 120 families with a continuous scalar perturbation. An independent reimplementation
  (\texttt{atlas-overlay/audit/checks/b}) found none in 380 further families with Rayleigh radii: finite and
  continuous plant laws, non-uniform direction laws and a 32-direction grid."
- "\emph{Conservatism} (depends on the family generator). The median ratio $s_\star/s_{\rm cert}$ was 0.19--0.25
  on the notes' families and 0.24--0.29 on the audit's. The radius was a median 0.9--1.4\% of the length at which
  the true advantage ends on the notes' families, excluding those whose advantage outlasted $50s_{\max}$. On the
  audit's families it was 1.7--5\%, with such families counted at their bound."
- "\emph{The recorded studies.} … Evaluated at the archived steps, neither the circle analogue of this bound nor
  the radial-scale version with a lognormal radius was positive in any of the 57 first-round pairs. Under the
  continuous circle law, the exact certificate passed in 21 pairs and the true advantage held in 35."

### B4 · moderate · a computed $s_\star$ is numerical, not rigorous; a rigorous alternative for Rayleigh radii

**Location.** Line 457 (the grid suprema), and every place the radius is described as "guaranteed" or
"explicit".

**Evidence.** The theorem is rigorous, but a *number* $s_\star$ computed as in the scratch checks is not. Five
ingredients have no error control:
1. $\Phi_2$ and $\Phi_3$ are grid maxima times 1.01. For Rayleigh radii this is harmless in practice:
   - the 201-point grid underestimates the exact supremum by at most a factor of $1.0000775$ in 380 families;
   - the 1% margin was never below the exact value;
   - the resulting $s_\star$ is 0.998 of the exact-$\Phi$ value.

   It is still not a proof. A density with a sharp feature on the annulus can defeat any fixed grid.
2. The direction averages $\Delta\dot c$, $\chi_2$ and $\Xi_3$ are computed by quadrature: 4096 angles, or a
   20,000-point Fibonacci sphere, with no error bound. The notes' remark that "quadrature with positive weights
   cannot turn a violation into a pass" validates the *checks*. It does not make $s_\star$ rigorous for the
   continuous law. More exactly, it makes $s_\star$ the radius of the *quadrature* law, which is itself a finite
   direction law that the Definition allows.
3. The $\theta$ quadrature (Gauss–Legendre) for a continuous plant law has no error bound either.
4. Admissibility is checked only on the quadrature nodes.
5. Floating point, a minor effect. It does matter in degenerate families: in `grid` 8 and `iso` 93,
   $s_\star\,\Delta\dot c<10^{-10}$, below the resolution of float64 masses.

**The rigorous alternative works and is easy** (`b4_rigorous_sstar.py`). Write $u=c/y$ with
$c=h/(2\sigma^2)$. The Rayleigh radius gives
$$
\varphi(y)=1-e^{-u},\qquad
\varphi''(y)=\frac{u^3(2-u)e^{-u}}{c^2},\qquad
\varphi'''(y)=-\frac{u^4(u^2-6u+6)e^{-u}}{c^3}.
$$
The method:
- **$\Phi_2$ and $\Phi_3$ are exact.** Take the maximum of $|\cdot|$ at the window ends,
  $u\in[\tfrac23\bar u,2\bar u]$ with $\bar u=c/q_\theta$, and at the interior critical points.
  - For $\varphi''$ these are $u=3\pm\sqrt3$, the roots of $u^2-6u+6$.
  - For $\varphi'''$ they are $u=4+4\cos(\pi/9-2\pi k/3)$, $k=0,1,2$ (that is, $0.9358$, $3.3054$ and $7.7588$),
    the roots of $u^3-12u^2+36u-24$.
  - Sympy confirms both derivatives (`b1`).
  - Crude global bounds are $\sup_u|u^3(2-u)e^{-u}|=2.54996$ and $\sup_u|u^4(u^2-6u+6)e^{-u}|=30.3985$.
- **The model terms are computed in interval arithmetic** (mpmath `iv`, 80 bits). These are $S_{Hk}$, $V_{j3}$ and
  $V_{j4}$; operator norms of $2\times2$ matrices, from the closed form $\lambda_{\max}(MM^\top)$; $w$; and
  $\varphi''(q)$.
- **The direction average.**
  - For a finite direction law it is an exact finite sum.
  - For uniform directions, use the midpoint rule on $N$ cells for the signed integrands $\Delta\dot c$ and
    $\chi_2$, with the rigorous error $h^3/24\cdot\sup_{\rm cell}|f''|$. Here $f''$ is enclosed by second-order
    interval jets in the angle. For $\Xi_3$ and admissibility, use a cellwise interval enclosure, which needs only
    an upper bound.
- **Admissibility** is verified in intervals.
- **The radius.** Use $s_\star^{\rm lo}=s_\star(\Delta\dot c^{\rm lo},\chi_2^{\rm hi},\Xi_3^{\rm hi})$. This is valid
  because $s_\star$ increases in $\Delta\dot c$ and decreases in $\chi_2$ and $\Xi_3$.

**Result.**
- 32-direction grid, 10 families: $s_\star^{\rm lo}/s_\star^{\rm float}=1$ to $10^{-13}$. The degenerate
  family 8 gives 0.9999.
- Uniform directions with 1,024 cells, 4 families with $\Delta\dot c>0$: 0.986–0.992.
- Admissibility was verified in every case.

A continuous $\theta$ would also need an enclosure in $\theta$, for example cells in $\theta$ with jets in $\theta$.
I did not implement that.

**Proposed replacement text** (new sentence after line 461): "Computed radii in these checks are numerical: the
suprema and the direction and plant averages carry no error bound. For Rayleigh radii the radius can be computed
rigorously, using closed-form suprema, interval arithmetic and either a finite direction law or a midpoint rule
with its $h^3/24$ error term. On test families this loses at most 1.5\% of $s_\star$
(\texttt{atlas-overlay/audit/checks/b/b4\_rigorous\_sstar.py})."

### B5 · minor · Definition `stage3_domain`: what the generality really needs

**Location.** Lines 37–45, and line 188, where $F_\theta$ is defined only inside a proof sketch.

**Evidence.**
- **The notes cover the report's generality.** [Radial] plus Theorem P cover a direction law $\nu_\theta$ (finite
  grids included), a radial density on the annulus that is $C^2$ for the refined bound, a compact $\Theta$ and any
  Borel $\mu_\Theta$.
  - [Radial] is proved by a one-paragraph remark ("hold verbatim"). I re-derived it: Lemma 1 only needs the
    conditional radial distribution function, and Lemma 3 holds with $F=\int f$. The rest is unchanged.
  - Theorem P is proved.
- Three points are implicit:
  1. **$\theta\mapsto\nu_\theta$ must be a measurable kernel** (implicit in $\mu=\mu_\Theta\mu_\theta$). The notes'
     [Plant law] asks for weak continuity of $\theta\mapsto\nu_\theta$, which the radius theorem does not need.
  2. **"Jointly continuous in $(\theta,\hat x,\varsigma)$" needs $f_\theta(\cdot\mid\hat x)$ to be defined for
     every unit $\hat x$.** With a finite grid that varies with $\theta$, it is otherwise defined only on the
     support. Any continuous extension works, or a uniform bound on $f$, $f'$ and $f''$ over the annulus can replace
     continuity.
  3. **$F_\theta(\hat x,R)$, used at line 325, must be defined in the Definition.** The radial law may have mass
     outside the annulus, so the density statement should read "on the annulus".
- **Positive definiteness is needed only on the support.** The polar argument needs
  $\hat x^\top\mathcal U_i\hat x>0$ only on the support of $\nu_\theta$. Requiring admissibility "for all $\hat x$"
  is stronger than needed but harmless.
- **Checked numerically.**
  - The `aniso` variant writes an anisotropic Gaussian exactly as a Rayleigh radius with scale
    $(\hat x^\top\Sigma^{-1}\hat x)^{-1/2}$ and a non-uniform $\nu_\theta\propto1/(\hat x^\top\Sigma^{-1}\hat x)$.
  - The `grid` variant uses a finite direction law.
  - The `cont` variant uses a continuous $\mu_\Theta$.
  - No violations in any of them.

**Proposed replacement text** (lines 37–45): "Under $\mu_\theta$ the initial state is $x=\varsigma\hat x$, where
the direction $\hat x$ has a law $\nu_\theta$ on the unit sphere, measurable in $\theta$ (uniform directions and
finite direction grids are both allowed). Given $\hat x$, the radius $\varsigma>0$ has the conditional distribution
function $F_\theta(\hat x,R)=\Pr(\varsigma\le R\mid\hat x)$. On the \emph{threshold annulus} defined below, $F_\theta$
has a density $f_\theta(\varsigma\mid\hat x)$ that is $C^2$ in $\varsigma$. We take $f_\theta(\varsigma\mid\hat x)$
to be defined for every unit $\hat x$ (only its values on the support of $\nu_\theta$ matter), and jointly
continuous with its first two $\varsigma$-derivatives on the set of $(\theta,\hat x,\varsigma)$ with $\varsigma$ in
the annulus of $(\theta,\hat x)$."

### B6 · minor · Lemma `stage3_intervals`: wording

**Location.** Lines 256–312.

**Evidence.** Each item was re-derived, then checked numerically (`b2`).
- **$S_{H0}=P_H(K,\theta)$** is used in the bracket but never stated.
- **"Uses the unit-move terms"** should say that $V_{j3}$ and $V_{j4}$ are evaluated at $\Delta=\hat D_i$.
- **The certificate sets live in $\Omega$**: $\mathcal U_i$ and $\mathcal L_i$ depend on $\theta$.
- **Homogeneity holds for every real $s$**, not only for $0<s\le s_{\max}$.
- **The Truncation bullet (lines 298–301) omits why the truncated recursion gives the exact $t^0,t^1,t^2$
  coefficients.** Multiplying by $G_t=G+tE$ never lowers the degree, and $W_t$ has degree 2. Sympy confirms this
  on an exact rational instance (`b2`, `exact_rational`).
- **The split of the leftover terms into $V_{j3}$ and $V_{j4}$ does not matter for the bracket.** It matters for
  the cubic tail:
  - moving $E^\top S_{j1}E$ from $V_{j3}$ into $V_{j4}$ leaves the bracket valid (0 violations);
  - but it breaks $\lVert\mathcal R_H\rVert\le s^3T_i$: 550 violations across 400 random instances, by up to a
    factor of 4.5.

  Correct placement by degree is therefore essential, and the report has it right.
- **Spectral, not entrywise.** $\lvert V\rvert$ must be the spectral absolute value. With the entrywise absolute
  value, $V=\begin{psmallmatrix}0&1\\1&0\end{psmallmatrix}$ gives $|V|+V=2V$, which is indefinite.

**Proposed replacement text.**
- After line 272: "Then $S_{H0}=P_H(K,\theta)$; write …".
- Line 283: "where $V_{j3}$ and $V_{j4}$ are evaluated at the unit move $\Delta=\hat D_i$".
- Line 289: "$\underline C_i(s)=\mu\{(\theta,x):x^\top\mathcal U_i(\theta)x\le h\}$".
- Line 299: add "Multiplication by $G_t$ never lowers the degree in $t$, and $W_t$ has degree two, so the
  truncated recursion returns the exact coefficients of $t^0,t^1,t^2$."

### B7 · minor · Theorem proof sketch: the Taylor bullet misattributes a term and drops its sign

**Location.** Lines 395–398.

**Evidence.** "The linear term gives $s\,w\,a_i$, the quadratic term gives $s^2w\,k_i$ and
$\tfrac12\varphi''(q_\theta)s^2a_i^2$" is not right:
- the term $-s^2wk_i$, with a minus sign, comes from the *linear* Taylor term $\varphi'(q)(Q-q)$ applied to the
  curvature part $s^2k_i$ of $Q$;
- only $\tfrac12\varphi''(q)s^2a_i^2$ comes from the quadratic Taylor term.

Re-derived: $\tfrac{d^2}{ds^2}\varphi(Q(s))|_0=\varphi''(q)Q'(0)^2+\varphi'(q)Q''(0)=\varphi''(q)a_i^2-2wk_i$.

**Proposed replacement text.** "The first-order Taylor term $\varphi'(q_\theta)(Q-q_\theta)=-w(Q-q_\theta)$ gives
$s\,w\,a_i-s^2w\,k_i\mp w\,\hat x^\top\mathcal R_H\hat x$. The second-order term gives
$\tfrac12\varphi''(q_\theta)s^2a_i^2$, up to $\tfrac12|\varphi''(q_\theta)|s^3\varpi_i$. The tail is bounded
through $T_i$, and the Lagrange remainders through $\Phi_2\Lambda_i^2$ and $\Phi_3\Lambda_i^3$."

### B8 · minor · "$-\chi_2$ is the exact second-order coefficient": true, but unproved in the sketch

**Location.** Lines 375–376. The proof sketch has no line for it.

**Evidence.**
- **Re-derived as a two-sided bound.** The exact unit cost $\hat x^\top P_H(K+s\hat D_i,\theta)\hat x$ differs
  from $q_\theta-sa_i+s^2k_i$ by at most $s^3T_i$, by the bracket and the tail bound. The same third-order
  expansion then gives
  $\big|C_J(K+s\hat D_1)-C_J(K+s\hat D_0)-s\Delta\dot c+s^2\chi_2\big|\le s^3\Xi_3$ for $0<s\le s_{\max}$. The
  same holds with $\underline C_1-\overline C_0$ on the left.
- **Checked numerically, float64.** Both two-sided bounds held at every step length in 380 families, with slack
  no worse than $-1.6\cdot10^{-15}$, which is rounding. A fit of $(\Delta C-s\Delta\dot c)/s^2$ matches $-\chi_2$
  with median relative error $4\times10^{-7}$ to $1.3\times10^{-6}$ per variant.
- **Checked numerically, 40 digits** (`b5`), on 18 families: the first iso and cont families, every float-fit
  outlier in aniso and grid, and the worst iso outliers. In each, $|f(s)+\chi_2|$ falls by exactly a factor of 10
  per decade from $s=10^{-3}$ to $10^{-10}$. At $s=10^{-10}$ it is at most $2.5\times10^{-8}|\chi_2|$. The float
  outliers are therefore float resolution, not a failure of the claim.

**Proposed replacement text** (lines 375–376): "Moreover, the same expansion applied to the exact unit cost, which
differs from $q_\theta-sa_i+s^2k_i$ by at most $s^3T_i$, gives
$|C_J(K+s\hat D_1)-C_J(K+s\hat D_0)-s(\dot c_1-\dot c_0)+s^2\chi_2|\le s^3\Xi_3$ for $0<s\le s_{\max}$. So
$-\chi_2$ is the exact second-order coefficient of the true coverage difference, and $s_\star$ worst-cases only
third-order terms."

### B9 · minor · the formula for $s_\star$: edge case and the effective radius

**Location.** Lines 372–373 and 404–405.

**Evidence.**
- $\Xi_3\ge0$ always.
- If $\Xi_3>0$, the formula is the rationalized positive root of $\Xi_3s^2+\chi_2s-\Delta\dot c$, and its
  denominator is positive.
- If $\Xi_3=0$ and $\chi_2\le0$, the denominator is $0$, and the intended value is $+\infty$.
- If $\Xi_3=0$ and $\chi_2>0$, the formula gives $\Delta\dot c/\chi_2$, which is correct.
- The guarantee covers $0<s<\min\{s_{\max},s_\star\}$, and the statement already says "$0<s\le s_{\max}$ with
  $s<s_\star$". In my families $s_{\max}$ bound in only 2 of 116 iso families.

**Proposed replacement text** (after line 373): "(the positive root of $\Xi_3s^2+\chi_2s-(\dot c_1-\dot c_0)=0$,
with $s_\star=+\infty$ when $\Xi_3=0$ and $\chi_2\le0$)".

### B10 · minor · $\Phi_2$ and $\Phi_3$: the range is right but described in the wrong variable

**Location.** Lines 331–332.

**Evidence.**
- **The sup is over the right range.** Lagrange's form needs $|\varphi^{(k)}|$ at a point between $q_\theta$ and
  $Q$. Admissibility gives $|Q-q_\theta|\le s\Lambda_i\le\tfrac12q_\theta$, so the point lies in
  $[q_\theta/2,3q_\theta/2]$. Under $r=\sqrt{h/y}$, this window maps exactly onto the threshold annulus
  $[\sqrt{2/3},\sqrt2]\bar\varsigma$ (re-derived; `b1`, `annulus`).
- **The wording is ambiguous.** "On the threshold annulus" describes the radius, while $\varphi$ is a function of
  the cost variable.
- **Optional tightening.** The window can shrink per arm to $|y-q_\theta|\le s_{\max}\Lambda_i$. This gives
  arm-specific $\Phi_{2,i}$ and $\Phi_{3,i}$, and in `b6` it raised $s_\star$ by a median 7%.

**Proposed replacement text.** "$\Phi_2$ and $\Phi_3$ are upper bounds on $|\varphi''(y)|$ and $|\varphi'''(y)|$
for $y\in[q_\theta/2,3q_\theta/2]$, that is, for $r=\sqrt{h/y}$ in the threshold annulus."

### B11 · minor · Corollary `stage3_structural`

**Location.** Lines 412–428.

**Evidence.**
- **An added hypothesis.** The structural lower bound uses $\epsilon_B=\|b-\bar g_h\|_F$, which needs $f_J(h)>0$
  for $\bar g_h$ to be defined. The bound $L=f_J(h)\|\hat D_1-\hat D_0\|_F(M_\lambda-\epsilon_B)$ is then positive.
  Monotonicity of the root (re-derived) gives $s_\star(L)\le s_\star(\Delta\dot c)$.
- **Checked numerically.**
  - $L\le\Delta\dot c$ held in all 380 families.
  - Where $M_\lambda>\epsilon_B$ (90 families), $s_\star(L)/s_\star$ had median 0.80–0.85. This matches the notes'
    0.80.
- **The parent radius is not given.** I re-derived it. With
  $\chi_2^{\rm par}=\mathcal K_1-\tfrac12\langle\varphi''(q_\theta)a_1^2\rangle$ and
  $\Xi_3^{\rm par}=\mathcal T_1+\tfrac12\langle|\varphi''(q_\theta)|\varpi_1\rangle+\tfrac16\langle\Phi_3\Lambda_1^3\rangle$,
  $$
  \underline C_1(s)-C_J(K)\ \ge\ s\dot c_1-s^2\chi_2^{\rm par}-s^3\Xi_3^{\rm par}.
  $$
  - The notes state this "parent version" only as "analogous" (line 435). Their Corollary B has no written proof.
  - My check found 0 violations, and the joint win held at every tested $s<\min\{s_{\max},s_\star,s_\star^{\rm par}\}$.

**Proposed replacement text.**
- "Suppose $f_J(h)>0$, $\hat D_1\ne\hat D_0$ and $M_\lambda>\epsilon_B$. …"
- "If in addition $\dot c_1>0$, let $s_\star^{\rm par}$ be the positive root of
  $\Xi_3^{\rm par}s^2+\chi_2^{\rm par}s-\dot c_1=0$, where $\chi_2^{\rm par}$ and $\Xi_3^{\rm par}$ are the
  arm-1 parts of $\chi_2$ and $\Xi_3$ given above. Then
  $\underline C_1(s)>\max\{\overline C_0(s),C_J(K)\}$ for $0<s\le s_{\max}$ with $s<\min\{s_\star,s_\star^{\rm par}\}$."

### B12 · minor · Remark `stage3_scope`: unequal lengths and the fixed reset

**Location.** Lines 438–447.

**Evidence.**
- **Unequal lengths.** "Each arm's bound holds separately" refers to per-arm bounds that appear only in the notes
  (Theorem 1 and the parent version). The report states only difference bounds. The claim is true (re-derived).
- **Fixed reset.** "Equation `stage3_edge` then still gives the gradient" is unproved.
  - The report proves the edge form by matching it with the ray density at $h$, and in the fixed-reset case there
    is no ray density.
  - The notes say only "by coarea in $\theta$ alone under [Edge regular]", without an argument.
  - Differentiability of $C_J$ also has to come from $\theta$ in that case.

**Proposed replacement text.**
- Unequal lengths: "The proof bounds each arm separately (notes, Theorem~1 and its third-order analogue), so with
  lengths $s_0\ne s_1$ the first-order term becomes $s_1\dot c_1-s_0\dot c_0$. …"
- Fixed reset: "Equation~\eqref{eq:stage3_edge} is then the natural candidate for the gradient (coarea in $\theta$
  alone under [Edge regular]), but this has not been proved."

### B13 · minor (optional) · Remark `stage3_scope`: the tightness inequality

**Location.** Lines 433–437.

**Evidence.** The inequality is correct, re-derived from the second-order expansion with both one-sided bounds. My
check found no violations (`tight`; slack $\ge-7\cdot10^{-20}$).
- The upper side is sharper: only $\tfrac12(\Phi_0+\Phi_1)$ is needed, because the $\mp w d_i$ terms have a fixed
  sign.
- A stronger, second-order tightness also holds and was checked (`cert3`): see B8.

**Proposed replacement text** (added sentence): "At second order the expansion is exact:
$|\underline C_1-\overline C_0-s(\dot c_1-\dot c_0)+s^2\chi_2|\le s^3\Xi_3$."

### B14 · minor · Status: what "complete proofs in the notes" covers

**Location.** Lines 452–456.

**Evidence.** For these results the notes contain:
- T10: a proof outline that omits the exactness of the truncated coefficients (B6);
- Lemma 2: the cubic tail, proved;
- Theorems 1–2: proved;
- [Radial]: a one-paragraph extension ("verbatim");
- Theorem P: proved;
- Corollaries C and D: one-line proofs;
- Corollary B and the parent version: stated without proof.

I re-derived all of them. They are complete in substance. The exactness of $-\chi_2$ and the parent version rest on
one-line arguments.

**Proposed replacement text.** "… have proofs in the project discussion notes. The extension to radial-scale laws
and the parent version used in Corollary~\ref{cor:stage3_structural} are written as short arguments there, and an
independent audit re-derived every step (\texttt{atlas-overlay/audit/links-5-7.md})."

---

## 3. Notation map, notes to report

| Notes (explicit-radius, chain T10) | Report |
|---|---|
| $u_i$; move $K-ru_i$ | $\hat D_i=-u_i$; move $K+s\hat D_i$ |
| $r$, $r_{\max}$ | $s$, $s_{\max}$ |
| $\Delta G$, $D_j$ (T10) | $E$, $\mathcal R_j$ |
| $\ell_i$, $k_i$ | $a_i$, $k_i$ |
| $c_{D,i}$, $\lambda_i$, $\tau_i$ | $T_i$, $\Lambda_i$, $\varpi_i$ |
| $E_i$, $\kappa_2$, $\Xi$ | $\mathcal T_i$, $\chi_2$, $\Xi_2$ |
| $\varrho_\theta(s\mid\hat x)$, $\bar r$, $q$ | $f_\theta(\varsigma\mid\hat x)$, $\bar\varsigma$, $q_\theta(\hat x)$ |
| Theorem 1 with Corollary A | eq. `stage3_radius_first` |
| Theorem 2 | eq. `stage3_radius_refined`, $s_\star$ |
| Corollaries B and C | Corollary `stage3_structural` |
| Corollary D | Remark `stage3_scope`, tightness |
| [Radial] and Theorem P | the generality of Definition `stage3_domain` |

---

## 4. Why each constant has this form

These notes are for writers who will explain the results to a beginner. "Unit reset" means $\hat x$ with
$\|\hat x\|=1$, and the cost of the reset $\varsigma\hat x$ is $\varsigma^2$ times the unit cost.

- **$S_{j0},S_{j1},S_{j2}$ (the degree-≤2 coefficients).**
  - The cost matrix obeys $S_{j+1}(t)=W_t+G_t^\top S_j(t)G_t$ with $G_t=G+tE$ and
    $W_t=W_K+tW^{(1)}+t^2W^{(2)}$.
  - Expand $(G+tE)^\top S_j(G+tE)=G^\top S_jG+t(E^\top S_jG+G^\top S_jE)+t^2E^\top S_jE$, and collect powers of
    $t$.
  - The coefficient of $t^k$ in $S_{j+1}$ is the matching $W$ term, plus $G^\top S_{jk}G$ (degree kept), plus the
    two cross terms $E^\top S_{j,k-1}G+G^\top S_{j,k-1}E$ (one degree added), plus $E^\top S_{j,k-2}E$ (two degrees
    added).
  - Truncating at degree 2 loses nothing for $k\le2$, because multiplication never lowers the degree.
- **$V_{j3}$ and $V_{j4}$.** These are what the truncated $S_j$ produces at degrees 3 and 4 when pushed through one
  more step. Degree 3 is ($S_{j2}$ with one $E$) twice, plus ($S_{j1}$ with two $E$s). Degree 4 is $S_{j2}$ with
  two $E$s. Higher degrees cannot occur, because the truncated $S_j$ has degree at most 2.
- **$\mathcal R_j$ (the remainder).**
  - The discarded part $Z_j=S_j(1)-(S_{j0}+S_{j1}+S_{j2})$ obeys $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$. Old errors
    travel through the *new* closed loop $G_1=G+E$, and new errors are injected.
  - Replacing each injected $V$ by $|V|$ makes a sign-free matrix bound, because $-|V|\preceq V\preceq|V|$.
  - Congruence $X\mapsto G_1^\top XG_1$ preserves $\preceq$, so the bound propagates.
- **$x^\top P_H^{(1)}(\Delta)x=\langle g,\Delta\rangle_F$.** $P_H^{(1)}$ is the $t$-derivative of
  $P_H(K+t\Delta)$ at $t=0$, so its quadratic form is the directional derivative of the cost.
- **Homogeneity.** $E$ and $W^{(1)}$ are linear in $\Delta$ and $W^{(2)}$ is quadratic. So $S_{jk}$ has degree $k$
  in $\Delta$, and $V_{j3}$ and $V_{j4}$ have degrees 3 and 4.
- **$\gamma_i=\|G\|_2+s_{\max}\|B\hat D_i\|_2$.** By the triangle inequality, $\|G+sE\|_2\le\gamma_i$ for every
  $s\le s_{\max}$. One constant must serve every step length up to $s_{\max}$, which is why $s_{\max}$ appears
  here and not $s$.
- **$T_i$.** Take norms in the remainder recursion: $\|\mathcal R_{j+1}\|\le\gamma_i^2\|\mathcal R_j\|+s^3c_j$,
  with $c_j=\|V_{j3}\|+s_{\max}\|V_{j4}\|$, because $s^4\le s^3s_{\max}$. Unroll from $\mathcal R_0=0$. The term
  injected at step $j$ passes through $H-1-j$ later congruences, each costing at most $\gamma_i^2$. Hence the
  weight $\gamma_i^{2(H-1-j)}$.
- **$w=-\varphi'(q_\theta)$.**
  - Along one ray, coverage is $F_\theta(\hat x,\sqrt{h/y})$, a function of the single number $y$, the unit cost.
  - The chain rule gives $\varphi'(y)=f_\theta(r)\cdot dr/dy$, with $dr/dy=-r/(2y)=-r^3/(2h)$.
  - So $w$ is "reset mass lost per unit increase of the unit cost, at the threshold".
  - $w\ge0$, and that is why the tail terms $\mp w\,d_i$ have a known sign.
- **$a_i$ and $k_i$.** The unit cost moves as $q_\theta-sa_i+s^2k_i+O(s^3)$. $a_i$ is the first-order *decrease*
  (the alignment), and $k_i$ the signed curvature coefficient, which is half the second derivative.
- **$\Lambda_i$.** An upper bound on $|y-q_\theta|/s$ for every $y$ in the game: $y_i^\pm$ or the true cost. By the
  triangle inequality, $|{-sa_i}+s^2k_i\pm d_i|\le s|a_i|+s^2|k_i|+s^3T_i\le s\Lambda_i$, using $s\le s_{\max}$.
- **$\varpi_i$.** The third-order step replaces $(y-q)^2$ by $s^2a_i^2$. With $y-q=-sa_i+\eta$ and
  $|\eta|\le s^2(|k_i|+s_{\max}T_i)$,
  $|(y-q)^2-s^2a_i^2|=|\eta|\,|\eta-2sa_i|\le s^3(|k_i|+s_{\max}T_i)(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i)=s^3\varpi_i$.
- **$\varphi''$ and $\varphi'''$.** Differentiate in $r$, then multiply by $dr/dy=-r^3/(2h)$ again. Each derivative
  adds a factor $-r^3/(2h)$, hence the denominators $4h^2$ and $8h^3$. The brackets
  $(rf'+3f)$ and $(r^2f''+9rf'+15f)$ come from the product rule on $r^3f$ and then on $r^6f'+3r^5f$.
- **$\Phi_2$ and $\Phi_3$.** Lagrange's remainder evaluates the derivative at an *unknown* point between $q_\theta$
  and $y$. Bounding it by its supremum over the whole admissible window covers every possible point.
- **Admissibility, $s_{\max}\Lambda_i\le\tfrac12q_\theta$.** It keeps every $y$ within a factor-2 window around
  $q_\theta$. This does two jobs:
  1. $y>0$ on every ray. Each certificate set is then "a segment from 0 out to $\sqrt{h/y}$" (star-shaped), and the
     polar formula applies.
  2. The window stays away from $y=0$, where $r\to\infty$ and the derivatives of $\varphi$ are uncontrolled.

  The $\tfrac12$ is a convention. Any $\eta\in(0,1)$ works, with the annulus
  $[1/\sqrt{1+\eta},1/\sqrt{1-\eta}]\,\bar\varsigma$.
- **The annulus is asymmetric.** $y$ ranges over $[q/2,3q/2]$, so $r=\sqrt{h/y}$ ranges over
  $[\sqrt{h/(1.5q)},\sqrt{h/(0.5q)}]=[\sqrt{2/3},\sqrt2]\,\bar\varsigma$. A *higher* cost means a *smaller* radius.
- **The aggregates.** Each pointwise inequality is integrated over $\nu_\theta$ and $\mu_\Theta$. Positive weights
  preserve inequalities.
- **$\Xi_2$ (second-order bound).** Three sources:
  1. the signed cost curvature, $\mathcal K_1-\mathcal K_0$;
  2. the cubic tail charged at second order, $s^3\le s^2s_{\max}$, giving $s_{\max}(\mathcal T_0+\mathcal T_1)$;
  3. the curvature of $\varphi$, through $\tfrac12\Phi_2\Lambda_i^2$.

  The two arms' curvature errors *add*, because arm 1 is bounded below and arm 0 above. On random families this
  term is a median 65% of the positive part (`b6`).
- **$\chi_2$ (exact second order).** The $s^2$ coefficient of $\varphi(y_i(s))$ is
  $\tfrac12\varphi''(q)a_i^2-wk_i$ (B7). Taking the difference of the arms and negating gives $\chi_2$. No absolute
  values appear, so the two arms can cancel.
- **$\Xi_3$ (third-order bound).** Three sources:
  1. the tail $\mathcal T_0+\mathcal T_1$, a median 46% of $\Xi_3$;
  2. the error of replacing $(y-q)^2$ by $s^2a_i^2$, through $\varpi_i$, a median 20%;
  3. the cubic Lagrange remainder $\tfrac16\Phi_3\Lambda_i^3$, a median 30% (`b6`).
- **$s_\star$.** The positive root of $\Xi_3s^2+\chi_2s-\Delta\dot c=0$. It is written in rationalized form so that
  it stays accurate when $\chi_2>0$ and tends to $\Delta\dot c/\chi_2$ as $\Xi_3\to0$.

---

## 5. Beginner traps

1. **Upper cost bounds give lower coverage bounds.** $\mathcal U_i$ is an upper bound on the cost matrix and gives
   $\underline C_i$, a *lower* bound on coverage. $\mathcal L_i$ gives $\overline C_i$.
2. **$\varphi$ is decreasing.** A larger unit cost means a smaller threshold radius and less mass.
3. **The same letter means different things** (B1): $w$, $q$ and $q_\theta(\hat x)$, $Q$ and $R$, $\Phi_i$ and
   $\Phi_2$, $T_i$ and $\mathcal T_i$, $a_i$ and $\bar a_i$ and $a_z(V)$.
4. **Choose $s_{\max}$ first, then compute the constants** (B2). The largest admissible $s_{\max}$ is not the best
   one. A smaller one often gives a larger $\min\{s_{\max},s_\star\}$.
5. **The guarantee needs both $s\le s_{\max}$ and $s<s_\star$.**
6. **Signs and directions.** The report uses descent directions $\hat D_i$ and steps $K+s\hat D_i$. The notes use
   $u_i=-\hat D_i$ and $K-ru_i$. The alignments agree: $a_i=\ell_i$.
7. **$|V|$ is the spectral absolute value, not the entrywise one** (counterexample in B6).
8. **The bracket holds for any split of the leftover terms; the cubic tail does not.** $T_i$ is correct only if
   $V_{j3}$ holds exactly the degree-3 terms (B6).
9. **The bracket holds for every gain change $\Delta$**, however large. Only the bound
   $\|\mathcal R_H\|\le s^3T_i$ needs $s\le s_{\max}$.
10. **Compute $T_i$ from the unit move**, $\Delta=\hat D_i$, not from $s\hat D_i$. The powers of $s$ are pulled out
    by hand.
11. **Two strengths of remainder.** The certificate uses the per-direction remainder
    $\hat x^\top\mathcal R_H\hat x$, while the theorem bounds it crudely by $\|\mathcal R_H\|_2\le s^3T_i$. That is
    one reason the certificate outlives $s_\star$.
12. **Quadrature does not make a radius rigorous.** Validity checks done direction by direction survive quadrature
    with positive weights. A computed $s_\star$ is still only numerical (B4).
13. **$\chi_2$ can have either sign.** $\Xi_2$ can even be negative. Neither is an error.
14. **"Tight at first order" is not "tight at finite steps".** $s_\star$ was a median 3–6% of the true crossing
    length in my families (B3).
15. **The annulus lives in the radius, the Taylor window in the cost.** They are related by $r=\sqrt{h/y}$, an
    inverse square root, so the annulus is not symmetric about $\bar\varsigma$.
16. **A 2-D isotropic Gaussian reset has a Rayleigh radius.** An anisotropic Gaussian is a Rayleigh radius with a
    direction-dependent scale *and* a non-uniform direction law. This is a useful worked example of $\nu_\theta$.
17. **A degenerate turn defeats floating point** before it defeats the theorem. When $\hat D_1\approx\hat D_0$,
    $s_\star\Delta\dot c$ can fall below float64 resolution, as in `iso` 93 and `grid` 8, while the
    interval-arithmetic radius is still rigorous.

---

## 6. Numerical checks

Run from `/home/chesi/active-eval-gym`, with `uv run python ese6180/atlas-overlay/audit/checks/b/<script>`.

- **Environment.** numpy 2.5.2, scipy 1.18.1, sympy 1.14.0, mpmath (bundled with sympy). `pyproject.toml` was not
  modified.
- **Independence.** `stage3_lib.py` is my own implementation. The only import of project code is the
  `quadratic_model` parity check in `b2`.
- **Outputs.** Results are in `out/`. The first runs had bugs of my own:
  - a Beta density with half its mass, which put $h$ at $e^{20}$;
  - a median bracket too narrow for one very unstable family;
  - comparisons that were not NaN-safe.

  Their results are archived unchanged in `out/v1/`.
- **Criteria added after the first run.** Two were declared after seeing it: the float-resolution flag
  ($\min(s_{\max},s_\star)\,\Delta\dot c<10^{-10}$, 2 families) and extra test points below $s_\star$. Both are
  reported alongside the unfiltered numbers.

| # | Command (script) | Seed(s) | What | Result |
|---|---|---|---|---|
| 1 | `b1_phi_derivatives.py` | 20261123 | $\varphi',\varphi'',\varphi'''$: sympy for a generic $F$ with $F'=f$; Rayleigh closed forms; mpmath numerical differentiation at 500 random points; mapping of the annulus | Symbolic differences are exactly 0 (generic and Rayleigh). The report's formulas against mpmath: max relative error $7\times10^{-15}$, $1.6\times10^{-13}$, $1.8\times10^{-14}$. Window ends map to exactly $\sqrt{2/3}$ and $\sqrt2$ |
| 2 | `b2_t10_bracket.py` | 20261123 (+1, +2) | T10: exact rational instance; 3,000 random instances ($n$ 2–4, $m$ 1–2, $H$ 1–8, $\|\Delta\|$ from $10^{-3}$ to 3.2) | Truncated coefficients equal the true $t^0,t^1,t^2$ coefficients, and the $Z$ identity holds, both exactly. Float coefficient error $2.3\times10^{-15}$. **Loewner bracket: 0 violations** beyond $1000\,\varepsilon_{\rm mach}\times$ cost scale (worst $7.7\,\varepsilon_{\rm mach}$). $|x^\top Zx|/x^\top\mathcal Rx\le1+1.8\times10^{-8}$. $x^\top P^{(1)}x=\langle g,\Delta\rangle$ to $7\times10^{-5}$ (finite differences). Homogeneity to $2.8\times10^{-14}$. **Cubic tail: max $\|\mathcal R_H\|/(s^3T_i)=0.9999998$** over 37,219 points |
| 2b | same script, mutations | 20261124 | Whether the checks can detect index and placement errors | $G$ in place of $G_1$: bracket broken (369). $E^\top S_{j1}E$ dropped: both broken (436, 625). $E^\top S_{j1}E$ moved to $V_{j4}$: bracket intact, tail broken (550, up to $4.5\times$). Index shift $S_j\to S_{j+1}$: bracket broken (12) |
| 2c | same script, parity | 20261125 | Against `quadratic_model` (3 plants, $H=6$) | Max differences $5.6\times10^{-17}$ ($S_{H1}$), $1.1\times10^{-16}$ ($S_{H2}$), $6.9\times10^{-18}$ ($\mathcal R_H$) |
| 3 | `b3_radius_theorem.py iso` | 20261123 | 200 families: 2–4 plants, uniform directions (1,024), Rayleigh $\sigma_\theta$ | **0 violations** of the outer bound, eq. first, eq. refined, their pointwise versions, tightness, the two-sided third-order bounds (true and certificate), the parent bound, the annulus, the tail, and the $s_\star$ and joint-win conclusions. Worst slack $-9.6\times10^{-16}$ (rounding). Of the $\Delta\dot c>0$ families, 1 is not float-resolvable; 35 points below $s_\star$ were not testable in float64 |
| 3 | `b3_radius_theorem.py cont` | 20261125 | 80 families: $\theta\in[-1,1]$, Beta(3,3), 48 Gauss–Legendre nodes, $A$, $B$ affine in $\theta$, $\sigma(\theta)$; admissibility on 201 $\theta$ values × 256 directions | 0 violations; worst slack $-2\times10^{-16}$; $\theta$ weights sum to $1-4\times10^{-15}$ |
| 3 | `b3_radius_theorem.py aniso` | 20261124 | 60 families: anisotropic Gaussian, non-uniform $\nu_\theta$ | 0 violations; worst slack $-2.9\times10^{-16}$ |
| 3 | `b3_radius_theorem.py grid` | 20261126 | 40 families: finite direction law (16 axes) | 0 violations; worst slack $-3.1\times10^{-15}$; 1 family not float-resolvable |
| 3* | same, $\Phi$ recipe | – | 201-point grid with a 1% margin, against the exact supremum | The grid with the margin never fell below the exact value. The grid without the margin underestimated by at most $7.8\times10^{-5}$ relative. $s_\star$ from the grid was 0.998 of the exact value |
| 3* | same, conservatism | – | $s_\star/s_{\rm cert}$, $s_\star/s_{\rm true}$; censored at $50s_{\max}$ | See B3: 0.24–0.29 and 1.7–5.8%. Report: 0.20–0.25 and 1–2% |
| 3* | same, structural | – | $L\le\Delta\dot c$; $s_\star(L)/s_\star$ | 0 violations; median 0.80–0.85 where $M_\lambda>\epsilon_B$ |
| 4 | `b4_rigorous_sstar.py` | streams of `grid` and `iso` | Interval-arithmetic $s_\star$ (B4) | Grid law: matches float to $10^{-13}$. Uniform directions with 1,024 cells: 0.986–0.992 of float. Admissibility verified in all 16 families |
| 5 | `b5_chi2_highprec.py` | streams of all four variants | 40-digit $f(s)=(\Delta C-s\Delta\dot c)/s^2$ against $-\chi_2$, for $s$ from $10^{-3}$ to $10^{-10}$, 18 families | $|f+\chi_2|$ falls by exactly $10\times$ per decade, so it is $O(s)$. At $s=10^{-10}$ it is at most $2.5\times10^{-8}|\chi_2|$ |
| 6 | `b6_constant_shares.py` | 20261123 | Composition of $\Xi_3$ and $\Xi_2$; arm-specific $\Phi$ windows | Shares of $\Xi_3$: tail 46%, $\varpi$ term 20%, $\Phi_3\Lambda^3$ 30%. $\tfrac12(\mathcal P_0+\mathcal P_1)$ is 65% of the positive part of $\Xi_2$. Arm windows raise $s_\star$ by 7% |

**Method notes.**
- **Tolerance.** Violations are counted at an absolute tolerance of $10^{-12}$ on masses. Every pointwise check is
  done direction by direction, before any integration.
- **Step lengths.** Each family is tested at 33 log-spaced lengths in $[10^{-4},1]\,s_{\max}$, plus 12 lengths
  below $\min\{s_{\max},s_\star\}$ when $\Delta\dot c>0$.
- **Training.** Each family trains on 48 resets per training plant, drawn from the reference law in even-numbered
  families and from $N(0,I)$ in odd-numbered ones.
  - The band is $|J-h|\le0.1h$, doubled until it holds at least 4 points. In the final runs it never reached $h$.
  - $\lambda=0.5$, and $h$ is the reference median.
- **$s_{\max}$.** It is $0.98$ times the largest admissible radius, found by bisection.
- **Float fits of $\chi_2$.** The median relative error is $4\times10^{-7}$ to $1.3\times10^{-6}$ per variant. The
  23 fits off by more than 1% all have tiny $|\chi_2|/\Xi_3$, and the 40-digit check (row 5) shows they are float
  resolution.
