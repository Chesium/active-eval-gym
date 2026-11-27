# Audit of the Stage 3 draft: summary for the author

**23 November 2026.** Two independent agent audits of
`05b_stage3_boundary_targeting.tex` (sha256 `22ac7cc1…`), each with its own numerical checks:

- [links-1-4.md](links-1-4.md): Auditor A. The domain, Lemma `stage3_turn`, Lemma `stage3_band`, Theorem
  `stage3_edge` and Corollary `stage3_rate`. Checks are in `checks/a/`.
- [links-5-7.md](links-5-7.md): Auditor B. Lemma `stage3_intervals`, the per-direction constants, Theorem
  `stage3_radius`, Corollary `stage3_structural` and Remark `stage3_scope`. Checks are in `checks/b/`.

These are agent reviews, not a human proof check. The report has **not** been edited. Each finding gives its
location and proposed replacement text, and the decision is yours.

## Bottom line

- **No critical findings.** Every displayed formula, sign and constant is correct. Both auditors re-derived
  them and checked them numerically, with no violation of any bound in 380 + 200+ random families.
- **Hypotheses to add.**
  - $f_J(h)>0$ (F2, B11).
  - A general training law, plus $\mathbb E\|x\|^2<\infty$, for Lemma `stage3_band`(ii) (F3).
  - The constants are evaluated at $s_{\max}$, and admissibility is monotone (B2).
- **Replace the edge-form hypothesis.** [Edge regular] cannot be checked and is too strong. Auditor A proves the
  edge identity directly from $C^1$ dependence on $\theta$ and a null critical set, with replacement text (F4).
- **A false sentence.** "$M_\lambda$ is the component of the band mean gradient …" should read "of $-b$" (F1).
- **Notation collisions** make the section hard for a beginner: $w$, $q$, $Q$, $R$, $\lambda$, $p$, $\Phi$,
  $\mathbb S$, $a_i$ and others (F13, B1).
- **The evidence paragraph needs corrections** (B3, B14):
  - the conservatism ratio is 0.19–0.25;
  - "1–2%" depends on the family generator and ignores censored families;
  - the 0/57 numbers come from the circle companion.
- **A computed $s_\star$ is numerical, not rigorous.** It uses grid suprema and quadrature without error bounds.
  A rigorous Rayleigh version exists in `checks/b/stage3_lib.py` and costs 0–1.5% (B4).
- **Remark `stage3_scope`'s fixed-reset gradient claim is unproved.** Both auditors flag it (F4, B12).

## Correction to F4's proposed replacement text (M3, 2026-11-24)

An independent math review (`review/math-wave34a.md`, EP1) re-checked Auditor A's direct proof of the edge
form. **The proof is correct when the joint density $\rho(\theta,x)$ is continuous.** It checked the $C^1$ step,
the power $k$, the Jacobian, Tonelli/Fubini, the boundary points and the finite-sum weights, and confirmed the
result numerically.

However, F4's replacement text says $p\ge0$ **measurable** suffices. **It does not.** The edge integral reads the
density only on the measure-zero set $\{J=h\}$, so changing $\rho$ there leaves the reference law unchanged but
changes the edge side; for example, $\rho'=\rho+\mathbf 1\{J=h\}$. If you adopt F4's text in the report, require
$\rho$ **continuous**, at least near the edge, instead of merely measurable. The walkthrough
(`t3-edge-parameter`) teaches the continuous version.

The same review notes that "the null-critical-set condition forbids flat stretches, and nothing more" is too
strong. A critical set without flat stretches, such as a fat Cantor set of positive measure, also breaks the
identity. The hypothesis to keep is "the critical set has measure zero", as F4 states it.

## Another report point (M5 and W5-S, 2026-11-24)

The "Status and evidence" paragraph says the recorded studies "use a fixed-radius circle grid, which falls under
the open fixed-reset case". The fixed-reset case in Remark `stage3_scope` assumes that smoothness comes from a
**continuous** plant parameter. The recorded studies use **finite** plant families **and** a finite grid of
directions with a fixed radius, so their coverage is piecewise constant in $K$, with no gradient at all. Saying
"neither coordinate is continuous; the first-order theory does not apply" would be more accurate. The walkthrough
(`t3-limits`, `t3-structural` task 8) says it that way.

## Findings index

| ID | Severity | Where | One line |
|---|---|---|---|
| F1 | minor (false sentence) | Notation, l. 71–72 | $M_\lambda$ is a component of $-b$, not $b$ |
| F2 | moderate | Def / Thm edge / Lemma band (ii) / Cor rate | Add $f_J(h)>0$ |
| F3 | moderate | Lemma band (ii) | Band and $q_{\rm tar}$ for a continuous law; $\mathbb E\|x\|^2<\infty$ |
| F4 | moderate | Thm edge, edge form | Replace [Edge regular]; direct proof given |
| F5 | minor | Lemma turn | Monotonicity only where $D_\lambda\ne0$ |
| F6–F13 | minor | various | Wording, interpretation, status, notation |
| B1 | moderate | throughout | Notation collisions |
| B2 | moderate | constants, existence | Constants at $s_{\max}$; monotone admissibility |
| B3 | moderate | Status and evidence | Provenance, censoring, generator dependence |
| B4 | moderate | $s_\star$ | Numerical vs. rigorous; rigorous Rayleigh route |
| B5–B14 | minor | various | Domain generality, Taylor bullet sign, the $\chi_2$ proof line, $\Xi_3=0$, $\Phi$ range variable, Corollary structural, Remark scope, status scope |

The walkthrough teaches the corrected statements. Each affected lesson says that the report text is pending
your revision.
