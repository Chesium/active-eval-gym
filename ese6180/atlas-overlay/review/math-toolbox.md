# Mathematical review M2 (toolbox): Part 20, nine lessons and their figures

**Reviewer:** M2, independent agent. I wrote none of these lessons. I did not review the pilot and did not audit the
report. **Date:** 23 November 2026.

This is an agent review, not a human proof check. I edited no lesson, figure, engine, report or source file.

**Read against:**

- `CONTRACT.md` and `route-contract.md` (notation, scoped symbols, Part 20 rules, toolbox corrections);
- plan `2026-11-23-stage3-walkthrough-plan.md` §2 and §3;
- `05b_stage3_boundary_targeting.tex` (sha256 `22ac7cc1…`, matches the frozen prefix);
- `02_problem_formulation.tex` (`45851d96…`, matches the locator in `tool-matrix-gradient`);
- `audit/links-1-4.md` (all, F4 in detail) and `audit/links-5-7.md` (B2, B4, B6, B7, B9, B10, §4, §5);
- the rubric: `rewrite-workflow.md`, "Mathematical reviewer", gates 2 and 3, "Lessons from the pilot";
- to judge fitness for use, the consumers that already exist: `t3-edge.md`, `t3-intervals.md`, `t3-turn.md`.

**Method.**

- I restated every theorem and lemma with its quantifiers, and compared the stated form with its use in plan §2, in
  the report, and in the audits' corrected versions.
- I recomputed every proof transition by hand.
- I recomputed every worked number and exercise answer in Python (NumPy and SciPy `quad`), in
  `…/scratchpad/m2/nums.py`.
- I loaded the figure modules in Node with the atlas's `lab/core.js`, and reproduced their numerical cores in
  `…/scratchpad/m2/figs.js`: the coarea sums against a 2·10⁶-point brute-force integral, the Taylor grid suprema, the
  root branches, `|V|`, congruence, the eigen-solver residuals, and the seeded Monte Carlo counts.
- I checked that every textbook locator is real and plausible, and that every `review` status is still `pending`.

I did not render the pages in a browser, and did not rerun the build or the browser checks.

## Files changed during the review

Eight files were patched while I was reviewing: patch round 2 of W2-T1, W2-T2 and W3-T3, in answer to "Recheck 1" of
`review/beginner-toolbox.md`. I read each handoff's round-2 list and re-read every changed passage at its final hash.

- `tool-arrows.md` and `figures/tool-arrows.js`: renames only (weights α→p, scalars α,β→r,t, r→v⊥, p→a₀). I re-read
  the whole averaging section, both lemmas, Exercises 2–3 and the Card. The math is intact, and there are no fused TeX
  commands or control characters.
- `tool-matrix-gradient.md`: pointer wording only (§chain "Powers", §uses).
- `tool-probability.md`: the finite mixture now uses ν_{j|i}. Checked; correct.
- `tool-polar.md`: a new argument for "Q ≻ 0 gives P_H ≻ 0". Checked; correct (one minor notation point, Po3).
- `tool-integrals.md`: the intro now lists four recalled facts. This resolves one of my minor items.
- `figures/tool-probability.js`: the position of the q₁ label only.
- `tool-compactness.md`: the derivative error I had found (K1) was fixed as beginner N1. I verified the fix.

Findings below refer to the **final** hashes. Line numbers are those of the final files.

## Summary

| File | sha256 at start → at report time | Crit. | Mod. | Minor |
|---|---|---|---|---|
| `tool-arrows.md` | `ccf16647…` → `e53d865e1d524037a64f986744f6c5bb401e2356e7d5ac2f3c2f6b03218e574b` | 0 | 0 | 1 |
| `figures/tool-arrows.js` | `1e35ca6c…` → `daebbc8047e0f774ab3374849641b41b7b1032093cb5a2203f5c6b0f0bb94be6` | 0 | 0 | 0 |
| `tool-matrix-gradient.md` | `8d1070cb…` → `1cc3b7d67d89d5c999a91181f046118fba2a64137373b9c4859e17ea73ab9e4a` | 0 | 0 | 1 |
| `figures/tool-matrix-gradient.js` | `8d21f93952a343d73555c8fd18d859ab2f7ae0267973c6bf47194532a4bed7ec` (unchanged) | 0 | 0 | 1 |
| `tool-probability.md` | `2efaba84…` → `14f51d6126b975b3c513b097f35cdf6941bf9fb3bf6009f55776ae41f2cf5001` | 0 | **1** | 2 |
| `figures/tool-probability.js` | `f26725ef…` → `a1b9cd3e8b5483499517d73bd29b71d1a47080a972770c850b6a47861d6b153e` | 0 | 0 | 1 |
| `tool-polar.md` | `36544f31…` → `39f69614cfcb52910aec501ac8ac417ea2ff3f4b4f7f80f5fba4cfb7ee2a72fb` | 0 | 0 | 4 |
| `figures/tool-polar.js` | `7b710db2b454253d3768bd59e412bd26b3a915a9b49d9e853f99755c75b7e7e4` (unchanged) | 0 | 0 | 0 |
| `tool-integrals.md` | `af171813…` → `736f7eb16c1cd32280e9b34dba17c893f5da2821db86d68a0e3e2e6ebb344635` | 0 | **3** | 2 |
| `figures/tool-integrals.js` | `49fcfdb3895660375819190c055034ac1a7602e1c6d4866f13df50ea1496fefb` (unchanged) | 0 | 0 | 0 |
| `tool-coarea.md` | `419514e78f47c6ff9e35a9861a71d1b461475fd132746bcc04d9e0cdd2b7316a` (unchanged) | 0 | **1** | 3 |
| `figures/tool-coarea.js` | `f1c1fdf9997bbe86eabf27cb05b15b1ccbf2e5bfdfcff43411532797b69a8473` (unchanged) | 0 | 0 | 0 |
| `tool-taylor.md` | `7876c20f988229622a1754a341af33801ab3c3be74660ca19e1e08f7ecc2b99e` (unchanged) | 0 | 0 | 0 |
| `figures/tool-taylor.js` | `49230eae6d6b76838c3478a73c373e8777d3f7c2c2f2b7fd682a44b99bd19c3f` (unchanged) | 0 | 0 | 1 |
| `tool-matrix-order.md` | `423dc7710c3c1ed786bed5e0946f10ae25bce9aeff21723e04698c8f62453e41` (unchanged) | 0 | 0 | 2 |
| `figures/tool-matrix-order.js` | `639f1ad31b0700e8c8edbd2c18cf55de36c1332ab15d546640f1496b4f461e3b` (unchanged) | 0 | 0 | 0 |
| `tool-compactness.md` | `9df73a78…` → `8ecad025d819da35771e280a90b594d10a4980bc30134cea1013a422e29e579a` | 0 (1 fixed) | 0 | 2 |

**Open findings: 0 critical, 5 moderate, 20 minor.** One critical item (K1) existed at the start hash and is already
fixed.

**Headline.**

- Every worked number and exercise answer is correct to the digits shown, apart from two roundings (A1, Po4); the
  table is in §10.
- The seeded Monte Carlo counts reproduce exactly: 0.39655, and 11 861 of 20 000.
- Every figure computes what its caption says, with two small display or wording issues.
- All four textbook locators are real and plausible. Every `review` status is `pending`.
- The five moderate findings all concern **fitness for use**, not arithmetic.
  - `tool-integrals` states three tools in a form that does not match how the chain uses them (I1–I3).
  - `tool-coarea` omits the C¹ hypothesis that F4 needs (C1).
  - `tool-probability` states a limit for a general law that holds only for the continuous reference law (P1).
- `tool-taylor`, the most important lesson for link 6, is clean. The Lagrange remainder over the reachable window,
  the admissibility window, the third-order collection (which reproduces ϖ_i and Ξ₃), and the root (validity,
  stability by sign of χ, monotonicity in Δ, Ξ = 0) are all correct and in the form `t3-radius` needs.

---

## 1. `tool-arrows.md` and `figures/tool-arrows.js`

**Checked scope.**

- Definitions: the Frobenius product and the trace form; rules (I1)–(I3); scaling; the expanded square.
- Projection: the derivation of the unique split, Pythagoras, and length times cosine.
- Cauchy–Schwarz: the proof and the equality case, including the zero case and the converse. The lower form
  ⟨a,e⟩ ≥ −‖a‖‖e‖ and its exact equality condition ("e a nonnegative multiple of −a, or a = 0").
- The angle definition and the triangle inequality, including the N-term induction.
- Polarization for unit vectors, both lines. The isosceles-midpoint orthogonality ⟨u+v,u−v⟩ = 0. The chord
  2 sin(φ/2) by both routes. The small-angle orders.
- The finite averaging lemma (all three steps) and both counterexamples.
- The integral averaging lemma: the entry-wise integral, the three carried-over facts, and the four-step proof. This
  is exactly the route-contract one-liner, and its hypotheses are sufficient.
- The quarter-circle example.
- Fitness: the "Where used" bullets match link 1 (ā₁ − ā₀ = ⟨−b, turn⟩, with F1's sign), link 2(ii) and
  link 4(i)/(ii) of plan §2 and the report.
- Every number, all three exercises and both Card checks (§10).
- Figure: `polarization` computes the chord, both shadows (±½ chord along the unit chord) and both sides of each
  identity independently from the on-screen vectors. `arrows-projection` computes the shadow, v⊥ and the
  Cauchy–Schwarz bound, then the normalized weights p_k, v̄, d_max and the chain ‖v̄−c‖ ≤ Σp_k‖v_k−c‖ ≤ d_max. Both
  are correct.

**Findings.**

- **A1 · minor · l. 193.** "At φ = 0.1 the chord is 0.0999." 2 sin(0.05) = 0.099958, which rounds to 0.1000 (or
  0.09996). The text truncated it. *Repair:* write 0.09996.
- **Integration note, not a finding against the lesson.** `route-contract.md`, "For `t3-band` (from W2-T1)", still
  says that `tool-arrows` proves the averaging lemma for finite weights only. The integral version
  (`lem-average-integral`) is now proved here. The coordinator may update the contract, and `t3-band` can cite the
  lemma instead of proving it locally.

## 2. `tool-matrix-gradient.md` and `figures/tool-matrix-gradient.js`

**Checked scope.**

- The definition of the gradient.
- The building blocks ∇(Kx) = xᵀ and ∇(Kx)² = 2(Kx)xᵀ.
- The directional derivative. The general statement is honestly labelled "not proved", and the polynomial check by
  expansion (product rule, term by term) is right.
- Steepest descent via the Cauchy–Schwarz equality case.
- The chain rule at the partial-derivative level. Its hypotheses ("partials at K, ψ differentiable at J(K)") are
  exactly what the one-entry proof needs.
- Powers, the ramp example, linearity, and the "weights depend on K" counterexample: an extra term (f₀−f₁)∇q = [1 0].
- The LQ worked example: J₁, x⁺, J₂ as a polynomial, its partials, and G, W, WG, GᵀWG and P₂ multiplied out.
- All three exercises and the Card check.
- Fitness: linearity with frozen weights gives D₁ = (1−λ)D₀ − λb (link 1). The chain rule with ψ_w gives link 2(i).
  The directional rate gives ċ(V).
- Figure: the gradient formulas of all three modes are correct. The contour levels of the mixture use the right
  minimizer of f_λ (H k = λ(8, 2)). The readout compares ⟨∇f,V⟩ with a forward difference at s = 0.01, and the
  mixture sum with central differences, as the captions say.

**Findings.**

- **G1 · minor · l. 80.** "Along a direction perpendicular to ∇f the rate is 0. Such a direction runs along the
  contour line through K." This needs ∇f(K) ≠ 0. At a critical point the level set need not be a curve through K;
  for the bowl at K = 0 it is a single point. *Repair:* "When ∇f(K) ≠ 0, such a direction is tangent to the contour
  through K."
- **G2 · minor · `figures/tool-matrix-gradient.js`, caption l. 95.** "The gradient arrow is drawn at one fifth of
  its length, or shorter where it would leave the picture." The code caps the drawn length at 2 gain units
  (`MAXLEN`), not at the plot boundary, so an arrow can still be clipped. The readout's factor is correct.
  *Repair:* "or shorter if it would be longer than 2 gain units".

## 3. `tool-probability.md` and `figures/tool-probability.js`

**Checked scope.**

- The finite law, density, CDF and staircase. f = F′ where f is continuous.
- Expectation, linearity, and indicators.
- Independence, and the product density from small squares.
- The isotropic Gaussian and its Rayleigh radius: F(0), F(∞) and F′ = f. The uniform direction, independent of the
  radius.
- Conditioning and the product rule.
- Mixtures, many components, and the conditional-average weights (1−λ)q₀(E)/q(E) and λq₁(E)/q(E). The derivation in
  words is correct.
- The density of an increasing function: the proof by the inverse map.
- The one-ray cost density f(ς̄)ς̄/(2h), and the Rayleigh-to-exponential case.
- The finite mixture f_J(h) = Σ μ_i ν_{j|i} f_{ij}ς̄_{ij}/(2h), new in round 2 and correct.
- The moving sliver.
- Every number, all three exercises and the Card check.
- Figure: q₀ is Gamma(2, 1.2), with its CDF and partial mean M(t) = 2S − S e^{−t/S}((t/S)² + 2t/S + 2) checked by
  differentiation. q₁ is normal, with partial mean μF − σ²f. The conditional mean is (M(b) − M(a))/mass.

**Findings.**

- **P1 · moderate · l. 124** ("In Stage 3", the band prefactor). "For a law ν of conditions, Lemma `stage3_band`
  writes the gradient … as −ν(𝓑)/(2w) E_ν[g | 𝓑]. … As w shrinks, it tends to the density f_J(h) of the cost at h."
  - This is stated for a general ν, and is false for the finite training laws that Stage 3 actually uses. On a grid,
    ν(𝓑)/(2w) is 0 once the band holds no grid point, and it blows up if a point sits at h.
  - The limit holds when ν is the continuous reference law μ (or any law whose cost has a density continuous at h).
    `tool-integrals` l. 181 says so correctly.
  - This is the distinction of audit F3 and beginner trap T14, which the route contract makes binding for `t3-band`.
  - *Repair:* "When ν is the continuous reference law μ and f_J is continuous at h, it tends to the density f_J(h)
    … On a finite training law it does not."
- **P2 · minor · `thm-change`, l. 154–164.** The hypothesis is "τ differentiable with τ′ > 0". The proof concludes
  "This derivative is continuous, so it is the density", but F_τ′(t) = f_ς(ς(t))/τ′(ς(t)) is continuous only if τ′
  is. *Repair:* assume τ continuously differentiable with τ′ > 0. Every use here, τ = ς²Ĵ, is smooth.
- **P3 · minor · l. 97–99** (thin ring). "Both approximations become exact as dς → 0" is asserted. The source locator
  says the radius law is "derived by the thin-ring argument and checked numerically", which is honest. *Optional
  repair* that turns it into a proof in one line: the ring's mass lies between (min density on the ring) × (exact
  ring area π((ς+dς)² − ς²)) and the same with the max. Divide by dς and let dς → 0.
- **P4 · minor · `figures/tool-probability.js`, caption l. 196.** "Every value is an exact formula, not a sample."
  The normal CDF uses Abramowitz–Stegun 7.1.26 (absolute error below 1.5·10⁻⁷), as the code comment says.
  *Repair:* "closed-form values (the normal CDF to 1.5·10⁻⁷), not samples".

## 4. `tool-polar.md` and `figures/tool-polar.js`

**Checked scope.**

- Radius and direction. Homogeneity.
- Positive definiteness, and the new round-2 argument that Q ≻ 0 gives P_H ≻ 0: W_K ≻ 0, P_H = W_K + GᵀP_{H−1}G,
  and P_{H−1} ⪰ 0 by the same argument on one step fewer. Correct.
- Star-shaped sets, and the sublevel-set lemma with ς̄ = √(h/Ĵ).
- Both failures: the ring, and the indefinite P. I checked the angle ranges and that the indefinite case is still
  star-shaped.
- The meaning of the bar in F(·|x̂).
- The polar mass theorem: the finite case (exact), and the wedge squeeze for uniform directions.
- The Gaussian box in polar coordinates.
- Coverage C_J = ⟨F_θ(ς̄|x̂)⟩, and φ(y), r(y).
- The ellipse example on 4, 8 and 16 rays and the whole circle, by two independent quadratures. The Monte Carlo
  check. The circle check.
- The threshold annulus [√(2/3), √2]ς̄ ↔ y ∈ [Ĵ/2, 3Ĵ/2].
- Both exercises and the Card check.
- Figure: the unit cost under rotation, cos²(α−tilt)/A² + sin²(α−tilt)/B²; the k-ray average; the 2048-ray whole
  circle; Monte Carlo with `RL.lab.rng(1)`. I reproduced the 11 861 count.

**Findings.**

- **Po1 · minor · l. 92** (wedge proof). "Whichever angle α inside the wedge is drawn, the start on that ray is
  accepted with probability acc(α) … A mixture of such numbers stays between them."
  - For uniform directions this is itself a continuum mixture, that is, the defining property of the two-stage law.
  - For a radial law that does not depend on the direction (the Gaussian case) a fully elementary sandwich exists:
    {ς ≤ min_W ς̄} ⊂ S ∩ W ⊂ {ς ≤ max_W ς̄}, with the radius independent of the wedge, gives mass between F(min)/k and
    F(max)/k.
  - *Repair:* add that sentence, and say that for direction-dependent radial laws the step is the definition of the
    two-stage law, made rigorous by Tonelli. The lesson already says Tonelli removes continuity.
- **Po2 · minor · l. 158** ("Things to try"). "The Monte Carlo fraction moves only within its standard error, since
  the same starts are reused." This is not guaranteed; tilting changes which starts are inside. *Repair:* "typically
  moves by less than about one standard error".
- **Po4 · minor · l. 130** (Monte Carlo). "That is 0.9 standard errors from 0.590095." The miss is
  0.59305 − 0.590095 = 0.002955, and 0.002955/0.003478 = 0.85 (0.84 with the rounded SE 0.0035). That rounds to 0.8,
  not 0.9. *Repair:* "about 0.85 standard errors". The Card (l. 192) gives no z, so it needs no change.
- **Po3 · minor · l. 42 against l. 109–111** (scoped symbols). The round-2 text uses y as a vector ("y⊤Sy ≥ 0 for
  every y"), and §5 of the same station defines y > 0 as a unit cost in φ(y) and r(y). The route contract reserves y
  for the bound value. *Repair:* use z for the vector.

## 5. `tool-integrals.md` and `figures/tool-integrals.js`

**Checked scope.**

- The FTC proof (sliver between rectangles), and the Leibniz rule via the chain rule.
- The threshold-radius derivative −ς̄³Ĵ′/(2h) in three steps, ∂_h ς̄ = ς̄/(2h), and the toy example.
- The failure example, both the indicator case and the strip.
- Heine–Cantor and the mean value theorem as recalled facts.
- `thm-swap` and its proof: uniform continuity of ∂_kℓ on [k−r, k+r] × 𝒱, and the MVT point within δ.
- The three-step Stage 3 check: one entry at a time, the positive minimum of Ĵ, and the annulus margin
  2 − √(2/3) < √2.
- The DCT paragraph and the non-integrable lower bound 1/|1−k−ξ| in the failure example.
- The infinite-grid counterexample to Fubini.
- The Tonelli and Fubini statements, including the kernel remark for ν_θ.
- Integrating inequalities.
- `lem-unique` and its matrix-valued extension.
- Every number, all three exercises and the Card check.
- Fitness against plan §2 links 2, 3 and 6, the report, F4, and the existing `t3-edge`.
- Figure: A(b) = 1 − e^{−b²/2} is exact. The readout lists ΔA/Δb for Δb = 1, 0.1, 0.01 and 0.001, as the caption
  and header say.

**Findings.**

- **I1 · moderate · l. 181** ("Where it is used" for `lem-unique`); also l. 21 and l. 206. The text teaches the
  pre-F4 route for the edge form.
  - It says the edge form computes the density of 𝔪 "in two ways: along rays and along the edge in θ … Both results
    are continuous at h, so they agree at h". The uses list adds "Fubini, and `lem-unique` to identify the two
    densities".
  - This is the report's [Edge regular] argument. Audit F4(a) shows its continuity clause is the conclusion: the
    edge-side density is known to equal the ray density only for almost every level, and its continuity at h cannot
    be checked without the result.
  - The binding disposition (route contract, F4) is to teach the auditor's direct proof instead. That proof is a
    per-direction exact identity at level h (coarea for Φ(θ) = ς̄_θ(x̂), then Tonelli over κ). It needs neither
    `lem-unique` nor any continuity in the level. `tool-coarea` §6 teaches it correctly, so the two lessons now
    contradict each other.
  - *Repair:* point `lem-unique` at its legitimate uses. These are identifying ⟨fς̄/(2h)⟩ and ḡ_h as the values at h
    of the continuous density and level mean (ray form, F2/T2), and the band prefactor's limit (Lemma `stage3_band`).
    Describe the edge form as "per-direction coarea plus Tonelli; see `tool-coarea` §6", and remove "Both results are
    continuous at h".
- **I2 · moderate · `thm-swap`, l. 117, and its Stage 3 check, l. 130–137.**
  - The theorem assumes "ℓ(k,ξ) is continuous on I × 𝒱". The proof never uses it. It needs only that ℓ(k,·) is
    integrable (for example bounded and measurable) for each k, that ℓ is differentiable in k, and that ∂_kℓ is
    jointly continuous.
  - In Stage 3, ℓ = F_θ(ς̄_{K+tE}|x̂). Definition `stage3_domain` makes the radial density continuous only on the
    threshold annulus, so ℓ need not be continuous in (θ, x̂). Example: move a fixed mass from radii below
    √(2/3)ς̄ to radii above √2 ς̄ only for directions with cos α > 0. The density stays C² and jointly continuous on
    the annulus, yet F(ς̄|x̂) jumps across α = ±90°.
  - The three-step check verifies only the continuity of ∂ℓ, and never this hypothesis. `t3-edge` already works
    around it: Move 2 and Step 6 subtract the constant part F(√(2/3)ς̄).
  - *Repair, either:* (a) weaken the hypothesis to "ℓ(k,·) bounded and measurable for each k" (the proof is
    unchanged); or (b) apply the theorem to F(ς̄_{K'}) − F(√(2/3)ς̄_K), as `t3-edge` does.
- **I3 · moderate · DCT paragraph, l. 142, against its declared consumer, l. 207** ("[[t3-band]]: … dominated
  convergence for a continuous law").
  - The stated form requires the difference quotients to converge "at each ξ". Its recipe for a dominating function
    goes through the MVT, which needs ∂_kℓ to exist near k.
  - In Lemma `stage3_band`(i) the integrand ψ_w(h − J) is not differentiable on the band edges {J = h ± w}. There
    the quotients need not converge and the MVT does not apply.
  - What the lemma needs:
    - convergence for ν-almost every ξ, which is the report's hypothesis that ν puts no mass on the band edges;
    - domination through the Lipschitz bound |ψ_w(a) − ψ_w(b)| ≤ |a − b|/(2w), together with
      |J_{K+tE}(z) − J_K(z)| ≤ |t|·C‖x‖² near K, which is integrable exactly when E‖x‖² < ∞ (audit F3).
  - *Repair:* state DCT with "for almost every ξ", and add the Lipschitz route to a dominating function. The same
    "no mass on the edges" condition covers the finite-grid case.
- **I4 · minor · Leibniz rule and FTC, l. 59 (and `thm-ftc`).** These assume f continuous everywhere. The proofs use
  continuity only on a neighbourhood of the edge b(k) (and integrability on [0, b]). The Stage 3 density is
  continuous only on the annulus. The Card already says "continuous at the edge", and `t3-edge` compensates by
  splitting at √(2/3)ς̄. *Repair:* state the local form in the Textbook.
- **I5 · minor · `lem-unique` proof, l. 176.** "Each average lies between the lowest and highest values of its
  function on [h−δ, h+δ]." Only continuity at h is assumed, so those extremes need not be attained. *Repair:*
  |avg − f(h)| ≤ sup_{|t−h|≤δ} |f(t) − f(h)| → 0, by continuity at h.

## 6. `tool-coarea.md` and `figures/tool-coarea.js`

**Checked scope.**

- The monotone piece: the substitution, and the absolute value for decreasing pieces.
- `thm-1d` and its proof idea: roots isolated, no accumulation (Rolle plus continuity of J′), the positive gap away
  from the roots.
- The parabola example. The level mean as a ratio of densities, with F2.
- The steep/flat example.
- The general coarea formula. With G = ρ/‖∇J‖ off the critical set, the window mass is exact "provided the critical
  set carries no probability". This is correct, and it is not confused with Sard's null critical *values*.
- The circle example.
- The per-direction substitution: the formula for ς̄′, ς̄′ = 0 ⇔ ∂_θĴ = 0, and the weight identity
  |ς̄′(θ*)| = (ς/(2h))|∂_θJ|.
- The worked one-direction example: roots, slopes, and ∫ du/sin²u = 1.
- "The ray form never needs this hypothesis", and its Rayleigh number.
- The plateau atom and the edge-form undercount.
- All three exercises, the Card check, and the Evans–Gariepy locator.
- Figure: `rho`, `cdf`, both curves and their J′. Direct mass from the bisection preimage matches a 2·10⁶-point brute
  force to ≤ 1.1·10⁻⁵ over a scan of 4 widths × 199 positions × 2 curves (the gap is the brute-force grid error). The
  sum formula at the mid-level is within 1.4% at the default window.
  - The window [0.87, 0.88] sits 0.02 below the hump's peak value J = 0.890.
  - The plateau mass is 0.22275.
  - One edge case I looked at and dismissed: the 1600-point grid can step over a window 0.002 wide only near θ = 0
    on the plateau curve, and the τ step of 0.005 never places a window there.

**What "null critical set" must mean for F4, and what the lesson says.** For F4 the condition is that
{θ ∈ Θ : ∇_θ Ĵ_θ(x̂) = 0} has **p-dimensional Lebesgue measure zero** for κ-almost every direction, where κ is the
base measure of the conic λ_𝒳. It is not that the critical values are null (that is automatic by Sard), and not a
condition on each level set. For p = 1 the lesson states exactly this ("length zero", l. 176–180), with the correct
consequence that ∫_{ς̄′≠0} G = ∫_Θ G. See C3 for p ≥ 2.

**Findings.**

- **C1 · moderate · l. 165–180** (`eq-substitution`, "The hypothesis"; Card "Assumptions" l. 262).
  - The substitution uses ς̄′ and "intervals where ς̄ is strictly monotone", so it needs θ ↦ Ĵ_θ(x̂), and hence ς̄,
    to be **continuously differentiable** on Θ.
  - F4(c) lists this as a dropped hypothesis: A, B ∈ C¹ in θ. The route contract's F4 bullet lists "A and B are C¹
    in θ" first.
  - Definition `stage3_domain` gives only continuity, and the lesson never states the C¹ requirement. It writes
    ∂_θĴ as if it existed.
  - *Repair:* before `eq-substitution`, add "Assume A(θ), B(θ) are C¹ near Θ, so θ ↦ ς̄_θ(x̂) is C¹ (audit F4(c);
    the report assumes only continuity)". Repeat it in the Card's Assumptions.
- **C2 · minor · l. 167.** The left side of `eq-substitution` sums G/|ς̄′| over all roots, including critical roots,
  where it is undefined. The identity holds for every ς that is not a critical value. In 1D the critical values form
  a set of length zero, so the outer integral does not see them. The worked example already shows the blow-up at
  ς = 1. *Repair:* "the sum over roots, for every ς that is not a critical value (all but a set of length zero)".
- **C3 · minor · §6 (l. 174–180) and Card.** For the optional branch with several parameters, the lesson states
  only the p = 1 hypothesis. *Repair:* one sentence: "For p ≥ 2 the condition is that the set where ∇_θĴ_θ(x̂) = 0
  has p-dimensional volume zero, for almost every direction. That null critical values (Sard) is not enough." Also,
  "almost every direction" should be taken with respect to F4's base measure κ (surface measure, or counting measure
  on a grid), not "the direction law", which may depend on θ. The two examples given coincide with κ.
- **C4 · minor · §flat, l. 216.** "Making Ĵ_θ = 1 on [−0.2, 0.2]" in the example Ĵ = 1 + θ² creates a jump at
  ±0.2 (from 1 to 1.04). *Repair:* use Ĵ_θ = 1 + max(|θ| − 0.2, 0)². It is constant on the interval, C¹, and still
  loses 0.2.

## 7. `tool-taylor.md` and `figures/tool-taylor.js`

**Checked scope.**

- Taylor polynomials, and the reciprocal example.
- `thm-taylor`: the integral remainder by integration by parts (orders 1 and 2, signs checked), and the Lagrange form
  via the integral mean value theorem and the IVT.
- The remainder-bound lemma, and the three consequences: fix the interval first; a wider interval gives a larger M;
  a grid maximum is not a bound (B4).
- The Rayleigh ray coverage:
  - φ′, φ″, φ‴ in u = c/y, re-derived;
  - the critical points u = 3 ± √3;
  - M₂ = 1.67975 at y = 0.3943;
  - M₃ = 34.646 at y = 0.25, after checking the interior critical point of φ‴ (u ≈ 0.93, value 3.03).
- The admissibility window:
  - the bracket y = Ĵ + δ with |e| ≤ s³T_i, which covers the report's Q^± since |x̂ᵀ𝓡_Hx̂| ≤ s³T_i;
  - Λ_i, and y ∈ [Ĵ/2, 3Ĵ/2];
  - both jobs, positivity and distance from 0 (route-contract correction; the Gaussian φ″ → 0, the heavy tail grows
    like y^{−1/2});
  - the η-generalization of the annulus.
- The third-order collection:
  - d = s²k + e, and δ² − s²a² = d(d − 2sa);
  - Λ^sq equals the report's ϖ_i;
  - the s² coefficient ½φ″a² − ωk, confirmed by the chain rule;
  - the arm difference gives −χ₂;
  - the s³ terms give exactly Ξ₃'s three pieces.
- The root:
  - real roots and the sign of their product;
  - the rationalized form valid for every χ, with a positive denominator;
  - Ξ → 0 gives Δ/χ; Ξ = 0 with χ ≤ 0 gives +∞ (B9);
  - cancellation by sign, matching the route-contract correction;
  - ds⋆/dΔ = 1/√(χ² + 4ΞΔ) > 0, and the decrease in χ and Ξ;
  - the use in `t3-structural` (a lower bound on Δ gives a smaller valid radius).
- All three exercises and the Card check. The Rudin 5.15 locator (Taylor's theorem, Lagrange form, 3rd ed.).
- Figure `taylor-1d`: the Rayleigh derivatives to order 4 and the heavy-tail derivatives by Leibniz's rule, checked
  against finite differences at y = 0.3. The grid M is labelled numerical in both caption and readout. The band is
  solid only inside the interval. The red marks use the same remainder.

**Findings for `tool-taylor.md`: none.**

**Finding for `figures/tool-taylor.js`.**

- **Q1 · minor · `quadratic-root`, `roots()` l. 201–206.**
  - With Ξ = 0 and χ < 0, `stable` is the textbook form, which is `NaN`. Then `sEnd = min(0.5, NaN)` is `NaN` and the
    guaranteed range is not shaded, although the bound Δs − χs² is positive for every s. The label correctly shows
    "s⋆ = ∞ →".
  - This is exactly what the caption's instruction "Set Ξ = 0" produces from the default χ = −0.5.
  - *Repair:* `stable = Xi > 0 ? (chi >= 0 ? rationalized : textbook) : rationalized`. The rationalized branch already
    returns `Infinity` for χ ≤ 0.

## 8. `tool-matrix-order.md` and `figures/tool-matrix-order.js`

**Checked scope.**

- The wave form m + ζcos 2(α−ψ). The half-angle sign convention.
- The 2×2 spectral theorem: both eigen-equations by angle differences, orthonormality, and the outer-product formula.
- Trace and determinant. Eigenvalue orthogonality for n×n. The Rayleigh bounds.
- The indefinite example. The Loewner definition and both of its equivalent forms. The three rules. Both warnings.
- The 2×2 test (tr ≥ 0 and det ≥ 0).
- |V| and the bracket lemma. The |V| example. The entrywise counterexample (B6).
- Congruence: the proof, including z = 0 and non-unit z.
- The operator norm, and norm facts (1)–(4). Fact (4) gives ‖G₁‖₂ ≤ γ_i in the report.
- Sets and coverage brackets, in reverse order (trap 1).
- The worked remainder step, every matrix multiplied out: the bracket at j and at j+1 by the 2×2 test, the four
  directions, the eigenvalues 11/4 and 3/2, the bound 3.21, and the unrolled norm recursion against the report's
  T_i.
- All three exercises and the Card check. The Horn–Johnson chapters (2nd ed.: Ch. 4, Hermitian and symmetric
  matrices and congruences; Ch. 7, positive semidefinite matrices).
- Figure: `eig` (residual ≤ 1.1·10⁻¹⁵ on 1000 random matrices), `absm`, `cong` (= GᵀMG, entry by entry), `opnorm`,
  the order test (smallest eigenvalue of Y−X, worst direction its eigenvector), the two-sided test (eig(X+Y)), and the
  red arc. The presets match the text: |V| of the example, and the worked step.

**Findings.**

- **MO1 · minor · l. 37–42.** The rule "cos ψ has the sign of b" is undefined when b = 0. If a > c, then 2ψ = 0 and
  cos ψ = +1, but the displayed formula gives "±1". *Repair:* "(sign of b; take + when b = 0)".
- **MO2 · minor · scope, l. 23 and l. 99.** The lemma, norm facts (1)–(3) and the Rayleigh bounds are proved for 2×2.
  Lemma `stage3_intervals` uses them for n×n, and the n×n spectral theorem is cited (Horn–Johnson), not proved. The
  congruence and |V| arguments are dimension-free once the spectral decomposition is granted. *Repair:* one sentence
  saying which proofs carry over verbatim given the n×n spectral theorem, and that this theorem is recalled.

## 9. `tool-compactness.md` (figure: `taylor-1d`, reused)

**Checked scope.**

- Closed, bounded and compact; Bolzano–Weierstrass.
- The EVT proof (which allows M = +∞ at first) and the three non-examples.
- The Heine–Cantor proof.
- Finiteness of the radius constants: continuity of P_H, a_i, k_i, T_i and Λ_i (operator norm continuous by norm
  fact 4), of ω, and of φ̄₂ and φ̄₃.
- The positive floor Ĵ_min = min_θ λ_min.
- `thm-berge`: reparametrization to [0, 1], |M(p) − M(p′)| ≤ max_t |G(p,t) − G(p′,t)|, and uniform continuity. The
  general Berge theorem in words (continuous objective, compact window moving continuously) is the form the radius
  proof uses.
- The jump of the maximizer. I recomputed the crossover at y₀ = 0.4273 with left end 0.2137; M(0.42) = 1.9017; the
  interior peak 1.67975 at 0.3943. The 801-point grid gives the same within 10⁻⁶.
- The Stage 3 application of Berge to φ̄₂ and φ̄₃.
- The s_max recipe and its monotonicity (B2). Admissible radii form an interval.
- The one-ray example. All three exercises and the Card check.
- The Rudin 4.16 locator (continuous functions on compact sets attain their extremes, 3rd ed.).

**Findings.**

- **K1 · critical, already fixed · Exercise 2 (l. 161 at `9df73a78`).** The answer stated
  ζ′(θ) = ((1+θ)/4 + 2θ)/ζ = (1+9θ)/(4ζ). The correct value is ((1+θ)/4 + θ)/ζ = (1+5θ)/(4ζ). A central difference at
  θ = 0.5 gives 0.97073, against 1.5254 claimed. The conclusion and every number were unaffected. **Fixed in
  `8ecad025`** (W3-T3 round 2, beginner N1). I re-checked the new text: 2ζ ≤ 1+5θ, difference 8θ + 20θ² ≥ 0, and the
  check value 0.9707 are all correct. No action left.
- **K2 · minor · `thm-berge`, l. 98–115.** The statement says "g(p,y) jointly continuous" without a domain.
  - In Stage 3, φ″_{θ,x̂}(y) is defined and continuous only for y in the window, because the density is continuous
    only on the annulus. So g is continuous only on the region {(p,y) : α(p) ≤ y ≤ β(p)}.
  - The proof uses only that region, and needs p to range over a closed set (here the compact Θ × 𝕊ⁿ⁻¹) for
    "closed ball × [0, 1]" to be compact.
  - *Repair:* "Let g be continuous on {(p,y) : p ∈ P, α(p) ≤ y ≤ β(p)}, with P closed."
- **K3 · minor · l. 134.** s_max = min{1, Ĵ_min/(2Λ̄)} divides by Λ̄. If Λ̄ = 0, take s_max = 1. Trivial edge case.

---

## 10. Numbers recomputed

Values are the lesson's (the final hash where it changed). "OK" means agreement to every digit shown. Tools: Python
3 with NumPy and SciPy `quad` (`nums.py`), and Node with the figure modules (`figs.js`).

| Lesson | Quantity | Lesson | Recomputed | |
|---|---|---|---|---|
| arrows | angle of [3 4], [1 −2] | 116.6° | 116.565° | OK |
| arrows | chord at φ = 0.1 | 0.0999 | 0.099958 | A1 |
| arrows | 1 − cos 0.1 | 0.0050 | 0.0049958 | OK |
| arrows | chords at 30°, 60°, 90°, 180° | 0.518, 1, 1.414, 2 | 0.5176, 1, 1.4142, 2 | OK |
| arrows | averaging chain (three arrows) | 0.990 ≤ 1.247 ≤ 2.236 | 0.98995, 1.24721, 2.23607 | OK |
| arrows | quarter-circle chain | 0.733 ≤ 0.746 ≤ 1.414 | 0.73303, 0.74585, 1.41421 | OK |
| arrows | Ex. 1: cos φ, φ, chord, projections | 0.28, 73.74°, 1.2, ±0.72 | 0.28, 73.740°, 1.2, ±0.72 | OK |
| arrows | Ex. 2: r_min, worst e | 1.7, [−0.3 −0.4] | 1.7, [−0.3 −0.4] | OK |
| arrows | Ex. 3 at p = 1.5 | 2√2 | 2√2 | OK |
| matrix-gradient | f(1.006, 1.008), slope | 4.058212, 5.8212 | 4.058212, 5.8212 | OK |
| matrix-gradient | V*, angle to [−0.6 −0.8] | [−0.514 −0.857], 5.9° | [−0.5145 −0.8575], 5.906° | OK |
| matrix-gradient | ∇f_λ (λ = 0.25); frozen vs true | [1.25 3.75]; [−0.5 2.5] vs [0.5 2.5] | same | OK |
| matrix-gradient | P₂, J₂, ∇J₂ at [1 2] | [[5,5],[5,8]], 5, [6 2] | same | OK |
| matrix-gradient | J₂ slopes at s = 0.1, 0.01, 0.001 | 5.578, 5.237, 5.204 | 5.5777, 5.2365, 5.2036 | OK |
| matrix-gradient | steepest direction, rate | [−0.949 −0.316], −6.325 | [−0.9487 −0.3162], −6.3246 | OK |
| matrix-gradient | Ex. 1: ∇f, rate, √157, direction | [6 11], −1.8, 12.53, [−0.479 −0.878] | same | OK |
| matrix-gradient | Ex. 2: J₂, ∇J₂ | 8, [−2 12] | 8, [−2.000 12.000] (finite differences) | OK |
| matrix-gradient | Ex. 3: ∇F | [3.6 5.0] | [3.6 5.0] | OK |
| probability | E[J], E[g], band b | 2.5, 1.3, 2.25 | same | OK |
| probability | F(1), median, mean (σ = 1) | 0.3935, 1.1774, 1.2533 | 0.393469, 1.177410, 1.253314 | OK |
| probability | seeded fraction r ≤ 1, standard error, z | 0.39655, 0.0035, 0.9 | 0.39655 (`RL.lab.rng(1)`), 0.003454, 0.89 | OK |
| probability | window [1, 2]: mass, conditional mean | 0.4712, 1.4358 | 0.471195, 1.435761 | OK |
| probability | mixture weights, mean | 0.2, 0.1, 0.525, 0.175; 1.775 | same | OK |
| probability | Ĵ = 2, h = 3: ς̄, Pr, f_τ(3) | 1.2247, 0.5276, 0.1181 | 1.224745, 0.527633, 0.118092 (finite difference agrees) | OK |
| probability | Ex. 1: coverage, band, b, means | 0.75, 0.5, 2, 2.25, 2.1875 | same | OK |
| probability | Ex. 2: Pr, f_τ(3) | 0.7769, 0.1116 | 0.776870, 0.111565 | OK |
| probability | Ex. 3: conditional means | 1.8333, 2.25, 2.0938 (not 2.0417) | 1.83333, 2.25, 2.09375, 2.04167 | OK |
| probability | Card check | 1/4, 1/3 | 1/4, 1/3 | OK |
| polar | ray values at 0°, 45°, 90° | 0.8647, 0.5507, 0.3935 | 0.864665, 0.550671, 0.393469 | OK |
| polar | 4, 8, 16 rays | 0.6291, 0.5899, 0.590076 | 0.629067, 0.589869, 0.590076 | OK |
| polar | whole circle (two routes) | 0.590095, ten digits agree | 0.5900953294 by both quadratures | OK |
| polar | Monte Carlo count, fraction, z | 11 861, 0.59305, 0.9 | 11 861, 0.59305, 0.85 | count OK; z is Po4 |
| polar | Ex. 1: 4-dir, 8-dir, uniform | 0.5852, 0.5564, 0.5562 | 0.585170, 0.556402, 0.556200 | OK |
| integrals | f(1.5); ΔA/Δ at Δ = 1, 0.5, 0.1, 0.01, 0.001 | 0.4870; 0.2807, 0.3786, 0.4662, 0.4849, 0.4868 | 0.486979; 0.28072, 0.37863, 0.46615, 0.48494, 0.48678 | OK |
| integrals | ½ f′(1.5) | −0.20 | −0.2029 | OK |
| integrals | toy: ς̄, dς̄/dk, F, f, rate | 1.1547, −0.25660, 0.4866, 0.5928, −0.15212 | 1.154701, −0.256600 (finite difference −0.256600), 0.486583, 0.592843, −0.152124 (direct −0.152124) | OK |
| integrals | Rayleigh averages at δ = 0.5, 0.1, 0.01 | 0.5578, 0.6045, 0.6065 | 0.557844, 0.604512, 0.606510 | OK |
| integrals | Ex. 1 rate | −0.3033 | −0.303265 (both routes) | OK |
| integrals | grid sums | 20 = 20 | 20 = 20 | OK |
| coarea | window [0.01, 0.02]: exact, formula, gap | 0.04142, 0.04082, 1.4% | 0.041421, 0.040825, 1.44% | OK |
| coarea | window [0.81, 0.82]: exact, formula | 0.0055385, six digits | 0.00553851, 0.00553849 | OK |
| coarea | mass ratio of the two windows | about 7.5 | 7.479 | OK |
| coarea | steep/flat: weights, f_J, ḡ | 0.5, 0.25, 0.75, 0.25 | same | OK |
| coarea | substitution example | 1 = 1 | 0.99999999999818 (`quad`) | OK |
| coarea | ray density at Ĵ = 0.5, h = 1 | e⁻¹ = 0.3679 | 0.367879 (finite difference agrees) | OK |
| coarea | plateau mass | 0.22275 | 0.22275 | OK |
| coarea | arcsine windows: exact, formula, gap, ratio | 0.03743, 0.03689, 1.4%; 0.0064016, six digits; 5.8 | 0.037430, 0.036894, 1.43%; 0.00640161, 0.00640158; 5.85 | OK |
| coarea | Ex. 3 | 1 | 1.0000000 | OK |
| taylor | reciprocal T₁, T₂, T₃ at 1.1 | 0.9, 0.91, 0.909 | same | OK |
| taylor | φ, φ′, φ″, φ‴ at 0.5 | 0.63212, −0.73576, 1.47152, −2.94304 | 0.632121, −0.735759, 1.471518, −2.943036 | OK |
| taylor | values at u = 2/3 and 1.268; M₂ and its location | 0.2028, 0.4199; 1.67975 at 0.3943 | 0.202831, 0.419936; 1.679745 at 0.394338 | OK |
| taylor | M₃ and its location | 34.646 at 0.25 | 34.6458 at 0.25 (grid of 20 001 points; interior critical value 3.03) | OK |
| taylor | y = 0.6: φ, T₁, error, bound; T₂, error, bound | 0.56540, 0.55854, 0.00686, 0.00840; 0.56590, 0.00050, 0.00577 | 0.565402, 0.558545, 0.006857, 0.008399; 0.565902, 0.000500, 0.005774 | OK |
| taylor | ratio M₃/abs φ‴(Ĵ) | about 12 | 11.77 | OK |
| taylor | heavy tail: abs φ″ at 0.01 and 0.001 | 6.95, 23.5 | 6.9536, 23.540 (Leibniz-rule code and finite differences) | OK |
| taylor | one ray: φ(0.405), first order and error, bound | 0.70904, 0.70202, 0.00702, 0.01016 | 0.709040, 0.702018, 0.007022, 0.010162 | OK |
| taylor | one ray: s² coefficient, prediction, error, bound | 0.36788, 0.70938, 0.00034, 0.00846 | 0.367879, 0.709375, 0.000336, 0.008458 | OK |
| taylor | cancellation, χ = 1 (textbook vs rationalized) | 9.99978e−13 vs 9.99999999999e−13 | 9.999778783e−13, 9.99999999999e−13 | OK |
| taylor | cancellation, χ = −1 (rationalized vs textbook) | 1.0000221 vs 1.000000000001 | 1.0000221222, 1.000000000001 | OK |
| taylor | both-signs example | 0.2, 1/30, 1.43 | 0.2, 0.033333, 1.4286 (engine branches agree) | OK |
| taylor | Ex. 1: M, bounds | 0.34294, 0.00756, 0.00619 | 0.342936, 0.007562, 0.006190 | OK |
| taylor | Ex. 2: s⋆ (Δ = 0.01), s⋆ (Δ = 0.008) | 0.036603, 0.030623 | 0.0366025, 0.0306226 | OK |
| taylor | Card check: bound, error | 0.03435, 0.02372 | 0.034348, 0.023721 | OK |
| matrix-order | eigenvalues and eigenvectors of [[1,2],[2,−2]]; abs V | 2, −3; [[2.2,−0.4],[−0.4,2.8]] | same (`absm`) | OK |
| matrix-order | GᵀZ̄G, GᵀZG, Z̄_{j+1}, Z_{j+1} | as printed | same (`cong`) | OK |
| matrix-order | traces and determinants of the brackets at j and j+1 | 6, 4; 4, 2; 15/4, 17/8; 19/4, 13/8 | same; eigenvalues all positive | OK |
| matrix-order | eigenvalues of Z̄_{j+1}; λ_max(G₁ᵀG₁); bound | 11/4, 3/2; 0.6545; 3.21 | 2.75, 1.5; 0.654508; 3.2135 | OK |
| matrix-order | Ex. 2: abs V, its eigen-pairs | [[1.6,1.2],[1.2,3.4]] | same | OK |
| matrix-order | Ex. 3: GᵀXG, GᵀYG | 0, diag(1,0) | same | OK |
| compactness | λ_min at θ = 0, 1/4, 1/2, 3/4, 1 | 1, 0.952, 0.849, 0.723, 0.586 | 1, 0.95185, 0.84861, 0.72256, 0.58579 | OK |
| compactness | ζ′(1/2) | 0.9707 (final hash; 1.525 at start) | 0.970725 | K1 (fixed) |
| compactness | recipe s_max (Ex. 2) | 0.1464 | 0.146447 | OK |
| compactness | one ray: recipe, check, largest admissible | 1/6, 0.1806, 0.2247 | 0.166667, 0.180556, 0.224745 | OK |
| compactness | Berge: crossover, left end, M(0.42) | about 0.427, about 0.214, 1.902 | 0.42731, 0.21366, 1.90173 | OK |

## 11. Not checked, or checked only partly

- **Not rendered.** I did not render pages or figures, and did not rerun the build, `node --test` or the browser
  checks. Layout, KaTeX and the 390 px overflow are the writers' checks (see their handoffs).
- **Figure interactions.** These were read in code, not exercised: dragging, keyboard, and resize.
- **Textbook page numbers.** I verified chapter and theorem numbers from knowledge of the editions, not from the
  books. All four locators (Evans–Gariepy Ch. 3; Rudin 4.16 and 5.15; Horn–Johnson 2nd ed. Ch. 4 and 7) name the
  right result, and none cites a page. Their `review = "pending"` status is correct and should stay.
- **The general theorems the lessons state without proof.** I checked the statements and hypotheses, not proofs:
  Tonelli and Fubini, dominated convergence, the coarea formula, the n×n spectral theorem, the multivariable chain
  rule, and "continuous partials imply differentiable". Each lesson labels them as stated or recalled.
- **Consumers not yet written.** The fitness findings I3 (`t3-band`) and C1 and C3 (`t3-edge-parameter`) are judged
  against the plan, the report and the audits. When those stations exist, their reviewers should check that the
  repaired statements are the ones cited.
