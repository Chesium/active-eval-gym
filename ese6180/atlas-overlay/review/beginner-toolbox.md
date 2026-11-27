# Beginner review R1: proof toolbox (Part 20)

Reviewer: **R1 (toolbox), beginner reviewer**, an agent. I wrote none of these lessons. Date: 2026-11-23.
This is an agent's perspective, not evidence from a real student.

**Read as:** the declared reader of `route-contract.md`, with high-school algebra, one-variable derivatives and
integrals, vectors as lists, matrix multiplication, and "probability = fraction of outcomes". Where I stumbled, I
recorded it rather than filling the gap from my own knowledge.

**Inputs read first:**

- `CONTRACT.md`;
- `route-contract.md` (draft 1);
- the atlas rubric (`rewrite-workflow.md`: Beginner reviewer, assignment packet, gate 1 "Teaching");
- plan §0, §2 and §3;
- `overlay.toml` (station order) and `notation.toml`;
- the writers' handoffs W2-T1, W2-T2 and W3-T3, read **after** my own pass, only to avoid re-reporting known
  limits as discoveries.

## Scope and file hashes

All nine stations were reviewed. The W2-T1 handoff existed, so `tool-arrows` and `tool-matrix-gradient` are
included. The hashes below were taken at 13:19 and again at 13:24 and 13:33 EST; they did not change during the
review.

| Station | Writer | sha256 |
|---|---|---|
| `tool-arrows` | W2-T1 | `cc959f3d6697b7a947b09e373e1c5bf0da6e731466fb2b40b59d432dc74957f1` |
| `tool-matrix-gradient` | W2-T1 | `11abdec639273f4753bca7795ab010b4981b25d93f8863e9fa4ee02366af5c5d` |
| `tool-probability` | W2-T2 | `c786eb1b418752c57ec210900d7d153ab922e2fda66638c41d762f46a6f837a3` |
| `tool-polar` | W2-T2 | `85fca92f00d263f6578f9a1c318152c4277226709d5dac379dee61651347d7db` |
| `tool-integrals` | W2-T2 | `ee08dcbd0a7eb4451262666ac0052887c746ed599175d04acc0bfa576df42fa1` |
| `tool-coarea` | W3-T3 | `088324d3d6b89c1b9feab1799b8f1888e878d9b6eef6ab9f12fb71121d04955a` |
| `tool-taylor` | W3-T3 | `3ef683b86b9a2a2d1e1cfd22f4c63d2a9e283079eb72b30e890bf79cba2da194` |
| `tool-matrix-order` | W3-T3 | `d07aa1bfa7b9b7e732c34db2d317b3f77123072e74f0050d229bf816b4df43c3` |
| `tool-compactness` | W3-T3 | `5d2bc19d1a9cbe128c60b16360e6d1f4b65d7286ae80b150f25283dd7e8d983f` |

**Reading order.** The stations were reviewed in the order the assignment gave (probability → compactness), then
arrows and matrix-gradient. In `overlay.toml`, arrows and matrix-gradient come **first** in Part 20. Several
findings below (∂, ∇_K) disappear for a reader who follows the manifest order. I note where this matters.

## Rendered checks actually run

- **Build.** `python build.py --course course/ese6180` with Windows Python. The log reported: "overlay stage3: 4
  parts, 23 stations (13 written), 13 scripts, 1 styles, 13 sources (0 changed)", and the course HTML was written.
- **Browser.** Chrome 158.0.8127.36 (headless, playwright-core from RL Atlas), driven by my own script, which wrote
  only into my session scratchpad.
  - Views: every Textbook at 1440 and 390 px, light and dark; every Card in light. Each figure was screenshotted.
  - Measured: SVG label heights in each figure, KaTeX errors, page overflow and page errors.
  - Results: **0 KaTeX errors, 0 page errors, no page overflow** in any view.
  - Edge was not checked. The screenshots live in the scratchpad and are not durable; the script and the numbers
    below are enough to repeat the check.
- **Numbers.** Every computed value I could not do by hand was recomputed in Python, and all agree with the text:
  - the ellipse mass 0.590095 and the uniform-direction value 0.5562 (`tool-polar`);
  - the window mean 1.4358 (`tool-probability`);
  - M₂ = 1.67975 and M₃ = 34.646, φ(0.6) and φ(0.405), the heavy-tail |φ''| values 6.95 and 23.5, and both
    cancellation examples (`tool-taylor`);
  - the jump of the maximizer at y₀ ≈ 0.4273 and M = 1.902 at y₀ = 0.42 (`tool-compactness`);
  - the λ_min values in the compactness exercise.

**Label size in figures** (smallest glyph box, then the median; light theme):

| Figure | 1440 px | 390 px | Readable at 390? |
|---|---|---|---|
| `arrows-projection`, `polarization` | 23–26 px | 11–12 px | yes |
| `gain-gradient` (both modes) | 23 / 25 px | 11 / 12 px | yes |
| `polar-mass` | 15 / 16 px | 15 / 16 px (panels stack) | yes |
| `loewner-polar` | 17 px | 12 px | yes |
| `mass-line` | 15 / 17 px | **7 / 8 px** | **no** |
| `moving-edge` | 16 / 17 px | **8 / 8 px** | **no** |
| `coarea-1d` | 15 / 16 px | **8 / 8 px** | **no** |
| `taylor-1d` (taylor and compactness) | 15 / 16 px | **7 / 8 px** | **no** |
| `quadratic-root` | 15 / 16 px | **7 / 8 px** | **no** |

In those five figures at 390 px, the sliders and the HTML readouts below the plots stay full size, but the axis
ticks, panel titles and curve labels cannot be read (see X1).

---

## tool-probability

**Hash** `c786eb1b…37a3`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, band averages and a mixture | **Solved** before reading the answer | The answer matched (0.75, 0.5, 2, 2.25, 2.1875). The four-point example and the definitions were enough. |
| Ex. 2, the cost along a ray | **Solved** | The step "τ ≤ t exactly when ς ≤ √(t/Ĵ)" came easily from the worked case. |
| Ex. 3, conditional averages of a mixture | **Solved** | The paragraph "Conditional averages do not mix with the same weights" was exactly what I needed. |
| Card check (f = 2t) | **Solved** | — |

### Findings

**P1 · moderate.**
- *Location:* §"A worked law: the size of a Gaussian start", "For independent coordinates, the mass near a point
  of the plane is the product of the two coordinates' masses, so the start has a density per unit **area**".
- *Diagnosis:* Two new ideas arrive in one clause, and neither is defined. Independence has not been defined
  anywhere. A density was defined only on a line, as mass per unit length. I could follow the formula, but I could
  not say why the product is right, and so I could not check the Rayleigh derivation that every later station uses.
- *Repair:* Add a short paragraph:
  - "Independent" means the mass of a rectangle [a,b]×[c,d] is Pr(a≤x₁≤b)·Pr(c≤x₂≤d).
  - So a small square of side Δ near (x₁,x₂) holds mass ≈ f(x₁)Δ·f(x₂)Δ, that is, f(x₁)f(x₂) per unit area.
  - "Density per unit area" is the 2-D version of mass per unit length.

**P2 · moderate.**
- *Location:* §"The density of a function of a random number", "From one ray to all of them": "The start law is a
  mixture, over directions and plants, of these one-ray laws. By \ref{eq-mixture-mean} applied to masses, the
  density of the cost is the same mixture…", giving f_J(h) = ⟨f(ς̄)ς̄/(2h)⟩.
- *Diagnosis:* A mixture was defined only for **two** laws with a weight λ. Here it has infinitely many
  components, the plant θ is random although its law is never named, and ⟨·⟩ is defined only as "averages over the
  plant and the direction", without saying with which weights. This is the density factor of Theorem
  `stage3_edge`, and I had to take it on trust.
- *Repair:* Do the finite case explicitly:
  - k directions and m plants with weights ν_j·μ_i give a mixture of k·m ray laws, so f_J(h) = Σ_ij μ_iν_j·(one-ray
    density).
  - Then say that the continuous case replaces the sum by the average ⟨·⟩ defined in `tool-polar` §mass, and link
    that section by anchor.

**P3 · minor.**
- *Location:* §"Notation" and §rayleigh.
- *Diagnosis:* The glyph ς is never named. In the rendered formulas (checked at 1440 px) it sits next to σ, and
  "dς" reads like "dc". A reader who sounds symbols out has no name for it.
- *Repair:* On first use, write: "ς (read 'varsigma', a variant of the Greek letter sigma; in this walkthrough
  always a radius)". Mention that σ is a different letter, the spread.

**P4 · minor.**
- *Location:* §change, "When the map is not increasing… Stage 3 assumes $P_H\succ0$".
- *Diagnosis:* The symbol ≻ is used here before `tool-polar` defines it.
- *Repair:* Gloss it inline: "(positive definite: xᵀP_Hx > 0 for every x ≠ 0)".

**P5 · minor.**
- *Location:* the proof of \ref{thm-change}, "The inverse of the map is differentiable with derivative 1/τ′, so
  $F_\tau=F_\varsigma\circ\tau^{-1}$…".
- *Diagnosis:* The inverse-derivative rule is asserted, and the composition symbol ∘ is new. `tool-coarea` §monotone
  derives the same rule in one line with the chain rule.
- *Repair:* Use that line here, and write F_τ(t) = F_ς(τ⁻¹(t)) without ∘.

**P6 · minor.**
- *Location:* after the proof, "…only near the threshold radii, on the *threshold annulus* of [[tool-polar]]".
- *Diagnosis:* This is a forward reference to a term that is defined two sections into the next station.
- *Repair:* Add "(the ring of radii between √(2/3)·ς̄ and √2·ς̄)".

**P7 · minor.**
- *Location:* §conditioning, "In Stage 3": the notation "$q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$", and "As $w$
  shrinks, it tends to the density of the cost at $h$".
- *Diagnosis:* The dot-and-bar notation is never explained. The limit is true, and §mass already gives the reason
  ("an interval of length Δ holds mass about f(t)Δ"), but the text does not point back to it.
- *Repair:* Say "(·∣𝓑) means 'conditioned on 𝓑', applied to every set". Add: "because a window of width 2w holds
  mass ≈ f_J(h)·2w".

**P8 · minor.**
- *Location:* §mixtures, "Splitting on the coin gives $\Pr(A)=(1-\lambda)q_0(A)+\lambda q_1(A)$".
- *Diagnosis:* The step uses Pr(E and A) = Pr(E)·Pr(A∣E), which is never stated. `tool-polar` uses it again in the
  grid proof ("so the j-th event has probability ν_j F(…)").
- *Repair:* State the rule once, right after \ref{eq-conditional}: "multiplying by Pr(E) gives Pr(A∩E) =
  Pr(E)·Pr(A∣E)".

**Card.** It is distinct from the Textbook: a summary with its own worked numbers. "Where this is used" is clear
and specific.

**Figure** `mass-line`. It helps: the window's area equals the CDF rise, and the λ slider shows means mixing
linearly. It is readable at 1440 px but **not at 390 px** (X1).

---

## tool-polar

**Hash** `85fca92f…d7db`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, a ray coverage | **Solved** (0.3935, 0.7769, 0.5852) | The last sentence's uniform-direction value 0.5562 needs numerical integration. I could not produce it by hand, and checked it in Python. The point (a different law gives a different answer) came through. |
| Ex. 2, when the reduction breaks | **Solved after a stumble** | Because §star lists the indefinite form under "Two failures", I first answered "not star-shaped". The answer corrected me (it *is* star-shaped; only √(h/Ĵ) fails). |
| Card check | **Solved** | — |

### Findings

**Po1 · moderate.**
- *Location:* §mass, "then a radius ς from a density $f(\cdot\mid\hat x)$ that may depend on the direction, with CDF
  $F(\cdot\mid\hat x)$".
- *Diagnosis:* The bar reads as conditioning. But `tool-probability` defined conditioning only for Pr(E) > 0, and its
  Card lists "Conditioning needs Pr(E)>0" as an assumption. Under uniform directions each x̂ has probability 0. I
  was misled into thinking a rule was being broken. The same notation recurs as $f_J(\tau\mid\theta,\hat x)$ in
  `tool-coarea` §edge-substitution.
- *Repair:* Add one sentence: "Here the bar names the radial law used once the direction x̂ has been drawn. It is
  part of the two-stage recipe, not the event-conditioning of `tool-probability`, which would need Pr > 0."

**Po2 · moderate.**
- *Location:* the proof of \ref{thm-polar-mass}, uniform case: "The pair (angle, radius) now has the joint density
  … Its mass is the integral of the joint density over that region, which may be computed ray by ray".
- *Diagnosis:* Joint densities and integrals over a 2-D region are outside the declared background, and the
  permission to integrate in this order (Tonelli) is deferred to the next station. I accepted the formula; I could
  not reproduce the proof.
- *Repair:* Give a wedge argument that needs only one-variable integrals:
  1. Cut the circle into k equal wedges. Each holds direction mass 1/k and, for thin wedges, accepted mass
     ≈ (1/k)·F(ς̄(α_j)∣α_j).
  2. Summing gives a Riemann sum that tends to (1/2π)∫F dα.

  This also explains the 4/8/16-ray table in §worked.

**Po3 · moderate.**
- *Location:* Card, "The idea", $\Pr(J\le h)=\int F(\bar\varsigma(\hat x)\mid\hat x)\,\nu(d\hat x)$.
- *Diagnosis:* The notation ν(dx̂), an integral against a law, appears nowhere in the Textbook. I confirmed this in
  the rendered Card at 390 px. A Card should not introduce notation.
- *Repair:* Use ⟨F(ς̄(x̂)∣x̂)⟩, or the two formulas of the theorem.

**Po4 · minor.**
- *Location:* §question, "when $P$ is positive definite, the accepted starts fill an ellipse".
- *Diagnosis:* "Positive definite" is used here and defined only in §homogeneity. "Symmetric" (§notation) is never
  defined in this station.
- *Repair:* Move the positive-definite paragraph up, and gloss symmetric (Pᵀ = P).

**Po5 · minor.**
- *Location:* §homogeneity, "This holds, for example, when $Q\succ0$, because the first term of $P_H$ is
  $W_K=Q+K^\top RK$".
- *Diagnosis:* I cannot check the "because". It needs the structure of P_H and the fact that the later terms are
  ⪰ 0.
- *Repair:* Drop the sentence, or add "(each later term GᵀSG is ⪰ 0, and adding ⪰0 matrices to a ≻0 one keeps it
  ≻0; see `tool-matrix-order`)".

**Po6 · minor.**
- *Location:* §star, "Two failures", second bullet: "negative for $45^\circ<\alpha<135^\circ$".
- *Diagnosis:* The form is also negative on 225°–315°. The bullet's placement under "failures" right after the
  definition of star-shaped suggests the set is not star-shaped, which caused my Ex. 2 stumble.
- *Repair:* Write "…and 225°<α<315°. The set is still star-shaped; what fails is the formula √(h/Ĵ)."

**Po7 · minor.**
- *Location:* §star, "For the closed sets used here"; §worked, "they are the trapezoid rule… converge fast".
- *Diagnosis:* "Closed" is defined only in `tool-compactness`, and the trapezoid rule is not recalled.
- *Repair:* Gloss closed as "contains its edge", and call the trapezoid rule "the equal-weight average of equally
  spaced samples".

**Po8 · minor.**
- *Location:* §why, "The threshold annulus".
- *Diagnosis:* The word "annulus" is not glossed.
- *Repair:* Add "(a ring between two circles)".

**Po9 · minor.**
- *Location:* the figure caption ("adjustable semi-axes and tilt") and "Things to try" ("Make the ellipse a circle
  ($A=B$)").
- *Diagnosis:* The sliders are labelled A and B, but the caption never says that these are the semi-axes.
- *Repair:* Write "semi-axes $A$, $B$" in the caption.

**Card.** It is distinct from the Textbook (apart from Po3).

**Figure** `polar-mass`. It works very well. The ray picture, the shaded radial area and the per-ray bars make
the theorem visible. It is readable at both widths, because the panels stack at 390 px.

---

## tool-integrals

**Hash** `ee08dcbd…2fa1`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, a ray coverage rate | **Solved** (−0.5, −0.3033) | The direct check needed F = 1 − e^{−h/(2Ĵ)}, which I derived from the Rayleigh CDF. |
| Ex. 2, a swap that fails | **Solved** | \ref{ex-fail} was a perfect template. |
| Ex. 3, which density value? | **Mostly solved** | I answered "the lemma does not apply at ½ because f₂ is not continuous". The answer's reading, "every density of this law that is continuous at ½ equals 1 there", is a corollary rather than the lemma as stated; it was clear once read. |
| Card check | **Solved** | — |

### Findings

**I1 · moderate.**
- *Location:* §swap, "In Stage 3": "for gains near $K$ every threshold radius stays inside that annulus (by the same
  uniform continuity)", and "The partial derivatives found this way are continuous in $K$, which is what makes $C_J$
  differentiable at $K$".
- *Diagnosis:* This is the justification for the ray form of Theorem `stage3_edge`, and two of its steps are
  asserted:
  - The first needs: ς̄ has a positive minimum over a compact set, plus uniform continuity in (K, θ, x̂) jointly.
    Neither is set up.
  - The second uses an unnamed theorem (continuous partial derivatives imply differentiability). The reader does
    not know how "differentiable" in a matrix differs from "has partial derivatives".

  Also, \ref{thm-swap} is stated for one scalar k. Applying it "entry by entry" while the other entries vary
  deserves one sentence.
- *Repair:*
  - Spell out the annulus step in two lines: the minimum ς̄_min > 0 on the compact set, then uniform continuity
    gives a neighbourhood of K in which |ς̄(K′) − ς̄(K)| < (1 − √(2/3))·ς̄_min.
  - Either state the multivariable fact with its meaning ("then the directional-derivative formula of
    `tool-matrix-gradient` holds for C_J"), or say plainly that this step is recalled, not proved.

**I2 · moderate.**
- *Location:* the proof of \ref{thm-swap}: "By the mean value theorem, for each ξ there is a k′…", and the ε–δ
  argument ending "converge … **uniformly** in ξ".
- *Diagnosis:* The mean value theorem is named but its statement is not recalled. The ε–δ machinery appears here
  for the first time; `tool-compactness`, later in the route, is where ε–δ is explained. I could follow the
  failure example (the strip −1/Δ) much better than the proof.
- *Repair:*
  - State the mean value theorem in one line: "some point between k and k+Δ has tangent slope equal to the secant
    slope". The `moving-edge` figure already draws both slopes; point to it.
  - Add: "ε–δ continuity is explained in [[tool-compactness]] §uniform".

**I3 · minor.**
- *Location:* front matter, `prereqs = ["tool-probability"]`.
- *Diagnosis:* The station uses ∂, ∇_K and ĝ (`tool-matrix-gradient`) and the ray formula of `tool-polar`. For a
  reader who starts the toolbox at probability, ∂ is undefined in §leibniz and §radius-gradient.
- *Repair:* Add both stations to the prereqs.

**I4 · minor.**
- *Location:* §question, "This lesson proves each fact in the form used, except the two measure-theory theorems".
- *Diagnosis:* Heine–Cantor is also not proved here (it is proved in `tool-compactness`). The front-matter source
  record says so; the text does not.
- *Repair:* Add "…and Heine–Cantor, proved in [[tool-compactness]]".

**I5 · minor.**
- *Location:* the proof of \ref{thm-ftc}, "its lowest value $m_\Delta$ and its highest value $M_\Delta$ there".
- *Diagnosis:* The existence of these values is the extreme value theorem.
- *Repair:* Add the pointer "(they exist: [[tool-compactness]])".

**I6 · minor.**
- *Location:* §densities, "Where it is used": "the density of one distribution, the gradient-weighted mass
  $\mathfrak m(I)=\mathbb E[\mathbf 1\{J\in I\}g]$".
- *Diagnosis:* This "distribution" is signed and matrix-valued, unlike the laws of `tool-probability` (mass ≥ 0,
  total 1). I wondered whether the lemma still applies.
- *Repair:* Add: "the lemma never used positivity or total mass 1, so it applies to each entry".

**I7 · minor.**
- *Location:* §fubini, "both equal the integral over the pair".
- *Diagnosis:* An integral over a pair (a double integral) is not defined in the toolbox.
- *Repair:* Add "(the average under the joint law of $(\theta,\hat x)$)".

**Card.** It is distinct from the Textbook.

**Figure** `moving-edge`. It helps the FTC and Leibniz point: the sliver against the rectangle, and the secant
slope approaching the tangent slope. It is readable at 1440 px but **not at 390 px** (X1).

---

## tool-coarea

**Hash** `088324d3…955a`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, the arcsine law | **Solved**, with a calculator for arcsin | The answer matched (0.03743 against 0.0064016, ratio about 5.8). |
| Ex. 2, longer circles, same density | **Solved with outside help** | It needs the gradient of θ₁² + 4θ₂², which this station neither teaches nor lists as a prerequisite. I used `tool-matrix-gradient`. |
| Ex. 3, one direction, by hand | **Solved** | — |

### Findings

**C1 · moderate.**
- *Location:* §edge-substitution, "The hypothesis": "**for almost every direction $\hat x$, the set
  $\{\theta:\partial_\theta\hat J_\theta(\hat x)=0\}$ has length zero.**" This is repeated in "Where this is used"
  and in the Card.
- *Diagnosis:* "Almost every" is measure-theory language and is undefined. "Length zero", for a set that need not
  be an interval, is also undefined. This is the stated hypothesis of the audit's proof (F4), and I could not say
  what it allows. The sentence "isolated critical points are allowed" helped only partly.
- *Repair:* Gloss both terms:
  - "almost every direction: every direction except a set of directions of total probability 0";
  - "length zero: it can be covered by intervals whose total length is as small as we like; finitely many points
    qualify, an interval does not".

**C2 · minor.**
- *Location:* §question, "In one dimension it is nothing more than a change of variables"; and §monotone.
- *Diagnosis:* This re-derives `tool-probability` \ref{thm-change} with new letters (ρ/|J′| in place of
  f_ς/τ′) without linking to it. I wondered whether it was a new fact.
- *Repair:* Add: "This is the change of variables of [[tool-probability]]. What is new here: decreasing pieces,
  several roots, and level means."

**C3 · minor.**
- *Location:* §general: ∇J, ‖∇J‖, "the gradient is perpendicular to level sets, as in [[lyapunov-functions]]",
  "Lipschitz", "neighbourhood", "integrable", ∫ over ℝ^d.
- *Diagnosis:* All of these are outside the background. That is acceptable for a section labelled "only as a
  statement" and needed only by the optional branch. However, `tool-matrix-gradient` §steepest already shows that
  the gradient is perpendicular to contour lines, and it should be the link, not a public station the reader may
  not have read.
- *Repair:* Link `tool-matrix-gradient`, add it to the prereqs, and mark the section as optional.

**C4 · minor.**
- *Location:* \ref{thm-1d}, "the cost $J(\theta)$ has a density at $\tau$".
- *Diagnosis:* `tool-probability` defined a density as a function on the whole line; "a density at a point" is new.
  The next sentence explains it.
- *Repair:* Lead with that sentence: "the window's mass is $f_J(\tau)\,d\tau$ plus an error that is small compared
  with $d\tau$".

**C5 · minor.**
- *Location:* the proof idea of \ref{thm-1d}, "(Rolle's theorem), so $J'=0$ at the pile-up point".
- *Diagnosis:* Rolle's theorem is named but not stated. The pile-up step also uses the continuity of J′ silently.
- *Repair:* State Rolle's theorem in one line ("between two points with equal values, the slope is 0 somewhere"),
  and add "and $J'$ is continuous".

**C6 · minor.**
- *Location:* §edge-substitution, "$\Phi(\theta)=\bar\varsigma_\theta(\hat x)$".
- *Diagnosis:* Φ collides with the route table's Φ_i (arm aggregate) and sounds like φ(y) (ray coverage). See X2.
- *Repair:* Write $\bar\varsigma(\theta)$; no new letter is needed.

**C7 · minor.**
- *Location:* the figure default (τ = 0.62).
- *Diagnosis:* At the default, both roots have similar slopes. The caption's main point, "Near the top of the hump
  the slope is small and the preimage is wide", is visible only after dragging.
- *Repair:* Start with τ near 0.85, or add a preset "near the top".

**Card.** It is distinct from the Textbook, but it has no Pitfalls and no Check yourself (X7).

**Figure** `coarea-1d`. It helps once the window is dragged near the hump; the plateau mode shows the atom well.
It is **not readable at 390 px** (X1).

---

## tool-taylor

**Hash** `3ef683b8…a194`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, a square root | **Solved** (M = 0.34294; bounds 0.00756 and 0.00619 against true errors 0.005) | — |
| Ex. 2, a radius and a smaller one | **Solved** (0.036603; 0.030623) | — |
| Ex. 3, the worst point | **Solved** (conceptual) | — |

### Findings

**T1 · moderate.**
- *Location:* §window, "After a step of length $s$ along arm $i$, the bound on the unit cost along the ray is
  $y=\hat J+\delta,\ \delta=-s\,a_i+s^2k_i\pm e,\ |e|\le s^3T_i$".
- *Diagnosis:* Six walkthrough objects arrive at once, with forward references only: arm i, a_i, k_i, the tail e
  (from "the cubic tail of [[t3-intervals]]"), s_max and Λ_i. I could do the algebra, but I could not tell whether
  y is the true unit cost or one of two certificate bounds (the ± suggests two), or why δ has this form.
- *Repair:* Add two sentences:
  - "[[t3-intervals]] brackets the unit cost after the step between Ĵ − s a_i + s²k_i − s³T_i and the same
    expression with + s³T_i. Here y stands for either bracket; take its form as given."
  - "Arm i is 0 (background) or 1 (targeted)."

**T2 · moderate.**
- *Location:* §third-order, "Here $\delta^2=s^2a_i^2$ plus an error at most $s^3\Lambda_i^{\rm sq}$, where
  $\Lambda_i^{\rm sq}=(|k_i|+s_{\max}T_i)(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i)$".
- *Diagnosis:* This constant of the radius theorem is stated, not derived. The route contract asks `t3-radius` to
  "explain every constant", and the toolbox is where the reader meets it. I needed scratch work to reproduce it.
- *Repair:* Show the three lines:
  1. Write δ = −s a_i + η, with |η| ≤ s²(|k_i| + s_max T_i).
  2. Then δ² − s²a_i² = η(η − 2s a_i).
  3. So |δ² − s²a_i²| ≤ s²(|k_i| + s_max T_i)·s(2|a_i| + s_max|k_i| + s_max²T_i).

**T3 · minor.**
- *Location:* §question, "Its slope at the parent is $\varphi'(\hat J)=-\omega$, where $\omega\ge0$ is the threshold
  weight of [[t3-edge]]".
- *Diagnosis:* This is asserted through a forward reference. It is one line from `tool-integrals`.
- *Repair:* Show it: φ′(y) = f(r)·r′(y) with r′ = −r³/(2h), which gives −f(ς̄)ς̄³/(2h) = −ω.

**T4 · minor.**
- *Location:* §theorem (η is the unknown Lagrange point) and §window ("Any fraction $\eta\in(0,1)$ works"). The
  figure's slider for the same fraction is called ρ.
- *Diagnosis:* One letter has two meanings in one station, and the figure and the text disagree.
- *Repair:* Pick one letter for the fraction, and use it in both the text and the slider.

**T5 · minor.**
- *Location:* §polynomials, "(In this section and the next two, $f$ is any such function. From \ref{window} on, $f$
  is again the radial density…)". Ex. 1 then uses f(y) = √y.
- *Diagnosis:* The flag is honest, but I had to keep track of which f was meant in each section.
- *Repair:* Name the generic function u or g in §§2–4 and in Ex. 1.

**T6 · minor.**
- *Location:* §quadratic, "The product of its two roots is $-\Delta/\Xi<0$".
- *Diagnosis:* Vieta's relation is not recalled.
- *Repair:* Add "(write p(s) = Ξ(s − s₁)(s − s₂) and compare constant terms)".

**T7 · minor.**
- *Location:* the proof of \ref{thm-taylor}, "Integrate by parts".
- *Diagnosis:* The rule is not recalled.
- *Repair:* Add one line: ∫u v′ = [u v] − ∫u′ v.

**T8 · minor.**
- *Location:* "Where this is used", "Expanding $P_H(K+t\Delta)$…" and "eq. `stage3_radius_first`",
  "eq. `stage3_radius_refined`".
- *Diagnosis:* Here Δ is a matrix direction, whereas in this station Δ is the first-order advantage. The equation
  names are report labels that mean nothing to the reader.
- *Repair:* Write $K+tV$, and name the equations in words.

**T9 · minor.**
- *Location:* the `taylor-1d` figure.
- *Diagnosis:*
  - The title writes "1 − e^(−1/(2y))" in caret notation.
  - The lower panel's |φ″| is clipped flat at the top left of the window ("the curve runs off this scale"), which
    at first looks like a real plateau.
- *Repair:* Use a superscript in the title, and draw an arrow or "↑ off scale" mark at the clip.

**Card.** It is distinct from the Textbook. It has no Pitfalls and no Check yourself (X7), and the front matter has
no `prereqs` (X6).

**Figures.**
- `taylor-1d` shows "the bound pays for the worst point" well, especially with the heavy tail.
- `quadratic-root` shows the root and the cancellation list clearly.
- Both are **unreadable at 390 px** (X1).

---

## tool-matrix-order

**Hash** `d07aa1bf…43c3`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, eigenvalues from the wave | **Solved** | — |
| Ex. 2, a spectral absolute value | **Solved after a stumble** | From cos 2ψ = −3/5 I first took cos ψ = −1/√5. The resulting u₁ = (−1,2)/√5 is not an eigenvector. The station gives no rule for the signs in the half-angle formulas (M3). The answer resolved it. |
| Ex. 3, congruence only goes one way | **Solved** | — |

### Findings

**M1 · moderate.**
- *Location:* §question, "its smallest and largest eigenvalues bound its form"; \ref{def-loewner}, "every
  eigenvalue of $Y-X$ is $\ge0$".
- *Diagnosis:* "Eigenvalue" and "eigenvector" are used from the first section onward but never defined in words.
  The reader first meets $Vu=\lambda u$ inside the spectral theorem's statement, as an output rather than as a
  definition. Eigenvalues are not in the declared background.
- *Repair:* Add a definition block before \ref{thm-spectral}: "a nonzero u with Vu = λu is an **eigenvector**,
  and λ is its **eigenvalue**: V stretches u by λ without turning it". Point to the example, where Vu₁ = 2u₁.

**M2 · moderate.**
- *Location:* §loewner, "A test for $2\times2$": "Indeed $\det M=\lambda_1\lambda_2$ and
  $\operatorname{tr}M=\lambda_1+\lambda_2$". Also §worked, "trace 17/4 and determinant 33/8, so its eigenvalues are
  11/4 and 3/2".
- *Diagnosis:*
  - The determinant is never defined (`tool-arrows` defines only the trace).
  - Both identities are asserted.
  - Recovering eigenvalues from the trace and determinant needs the quadratic t² − (tr)t + det = 0, which is never
    shown.

  The test is used in every worked check and in two exercise answers, so I had to trust it throughout.
- *Repair:* Derive it from the wave, which is already in the station:
  - λ₁ + λ₂ = 2m = a + c, the trace;
  - λ₁λ₂ = m² − ρ² = ac − b², which defines det for a symmetric 2×2 matrix;
  - so the eigenvalues are the roots of t² − (a+c)t + (ac − b²).

**M3 · minor.**
- *Location:* §forms, "pick the angle ψ with ½(a−c) = ρcos2ψ and b = ρsin2ψ"; \ref{ex-spectral}, "the half-angle
  formulas give $\cos\psi=2/\sqrt5$…".
- *Diagnosis:* The text does not say how to pick ψ, or which signs to take. This caused my Ex. 2 stumble.
- *Repair:* Add: "2ψ is the polar angle of the point (½(a−c), b). Take 0 ≤ 2ψ < 360°; then sin ψ ≥ 0, and cos ψ
  has the sign of b."

**M4 · minor.**
- *Location:* §spectral and §norm.
- *Diagnosis:* Several words are used without a gloss: "orthonormal", $u u^\top$ (a column times a row),
  "diag", "basis", "**real** eigenvalues" (which hints at non-real ones the reader has never met), "invertible"
  and ⪰0. Also "symmetric" is used in §question before §forms defines it.
- *Repair:* Add one short gloss for each, at first use.

**M5 · minor.**
- *Location:* §sets, "Probability is monotone under inclusion ([[tool-probability]])", and μ.
- *Diagnosis:* `tool-probability` never states monotonicity, and μ is not defined in this station.
- *Repair:* Say "(a subset holds no more mass)", and gloss μ as the reference law.

**M6 · minor.**
- *Location:* §spectral, $U=[u_1\ u_2]$, and §sets, "$L\preceq P\preceq U$"; "$P+P^{(1)}+P^{(2)}\pm\overline Z_H$".
- *Diagnosis:* U means two things in one station, and $P^{(1)}$, $P^{(2)}$ are undefined.
- *Repair:* Rename the bracket matrices (for example $P_{\rm lo}$, $P_{\rm hi}$), and gloss $P^{(1)}$, $P^{(2)}$ as
  the first- and second-order terms in $s$.

**M7 · minor.**
- *Location:* §norm, "$\|X\|_2$".
- *Diagnosis:* The reader now has three norms: ‖x‖ (vector length), ‖A‖_F (`tool-arrows`) and ‖X‖₂. They are not
  contrasted.
- *Repair:* Add one sentence: "‖X‖₂ is not the Frobenius norm. For diag(3,4), ‖·‖₂ = 4 but ‖·‖_F = 5."

**M8 · minor.**
- *Location:* the `loewner-polar` figure.
- *Diagnosis:* The ray label renders as "x ˆ", with a detached hat. The slider and readout print φ, the loopy form
  that the walkthrough uses for ray coverage, while the text uses ϕ for this angle (X2).
- *Repair:* Fix the hat glyph, and align the angle letter with the text.

**Card.** It is distinct from the Textbook. It has no Pitfalls and no Check yourself (X7).

**Figure** `loewner-polar`. It is the right picture for "one curve inside the other", and the presets match the
worked examples. It is readable at both widths.

---

## tool-compactness

**Hash** `5d2bc19d…983f`

### Reader-task outcomes

| Task | Outcome | Notes |
|---|---|---|
| Ex. 1, attained or not | **Solved after correction** | For (b) I first said "not closed, so neither". The answer shows that the minimum survives, which is a good lesson that the conditions are sufficient, not necessary. |
| Ex. 2, a positive floor | **Solved with a check the answer skips** | The answer says "It decreases on [0,1]" without showing it. I tabulated λ_min(θ) = 1, 0.952, 0.849, 0.723, 0.586 at θ = 0, ¼, ½, ¾, 1; the derivative is 0 at θ = 0. |
| Ex. 3, a sliding window | **Solved** | — |

### Findings

**K1 · moderate.**
- *Location:* §constants: "Write $\mathcal K=\Theta\times\mathbb S^{n-1}$…" and, in the same paragraph, "every
  aggregate, $\dot c_i$, $\mathcal K_i$, $\mathcal T_i$, …".
- *Diagnosis:* 𝒦 names the compact set, and two sentences later 𝒦_i (route table: an aggregate) appears. K is
  also the gain. I read "𝒦_i" as "a piece of the compact set".
- *Repair:* Rename the compact set (for example 𝒟), or write Θ×𝕊^{n−1} each time.

**K2 · moderate.**
- *Location:* §constants, "A positive floor for the unit cost", $q_{\min}=\min_{\mathcal K}\hat J_\theta(\hat x)$,
  and §smax.
- *Diagnosis:*
  - q is the **report's** letter for the unit cost, which route-contract B1 forbids writers to use in that sense.
  - In the walkthrough, $q$, $q_{\rm base}$ and $q_{\rm tar}$ are training laws, so "q_min" suggests "the smallest
    training weight".
- *Repair:* Write $\hat J_{\min}$.

**K3 · minor.**
- *Location:* §compact, "(the Heine–Borel theorem says the two descriptions agree)".
- *Diagnosis:* Only one description of compactness has been given, "closed and bounded", so "the two descriptions"
  is opaque.
- *Repair:* Drop the parenthesis, or say "other books define compact differently; for subsets of ℝ^d,
  Heine–Borel says it means closed and bounded".

**K4 · minor.**
- *Location:* §evt, "least upper bound"; the non-examples, "infimum 0"; the Card, "supremum"; also
  "subsequence".
- *Diagnosis:* These words are used, but the symbol sup, already used in `tool-taylor` and `tool-arrows`, is never
  tied to them. "Infimum" and "subsequence" are not glossed.
- *Repair:* Add: "the least upper bound is written sup (supremum); the greatest lower bound inf". Gloss
  subsequence as "infinitely many of the terms, kept in order". See X3.

**K5 · minor.**
- *Location:* §constants, "and so are $T_i$ and $\Lambda_i$ (built from norms, sums and products)".
- *Diagnosis:* The continuity of the operator norm is assumed silently.
- *Repair:* Add: "(the operator norm is continuous: by norm fact 4 of [[tool-matrix-order]], $\big|\|A\|_2-\|B\|_2\big|\le\|A-B\|_2$)".

**K6 · minor.**
- *Location:* Ex. 2, the answer, "It decreases on $[0,1]$".
- *Diagnosis:* The claim is not shown.
- *Repair:* Add the derivative check or a short table.

**Card.** It is distinct from the Textbook. It has no Pitfalls and no Check yourself (X7), and the front matter
has no `prereqs` (X6).

**Figure** (reuses `taylor-1d`). It demonstrates Berge's point, a continuous value with a jumping location, but
only after sliding y₀ to about 0.427. It is **unreadable at 390 px** (X1).

---

## tool-arrows

**Hash** `cc959f3d…57f1`

### Reader-task outcomes

| Task | Outcome |
|---|---|
| Ex. 1, polarization and chord for (0.6, 0.8), (−0.6, 0.8) | **Solved** |
| Ex. 2, the worst-case rate | **Solved** (1.7, with e = [−0.3 −0.4]) |
| Ex. 3, weights outside [0, 1] | **Solved** (√2·\|2α−1\|; 2√2 at α = 1.5) |
| Card checks (×2) | **Solved** |

### Findings

**A1 · moderate.**
- *Location:* §averages, "Averages over a continuum": "the inequality survives the limit. This lesson does not
  prove that limit step. [[tool-integrals]] is the station on integrals."
- *Diagnosis:* `tool-integrals` does not cover this. It has no "limit of weighted averages" and no
  ‖∫v‖ ≤ ∫‖v‖. Lemma `stage3_band` (ii) needs exactly this continuum form, so a mainline step is proved nowhere
  in the toolbox, and the pointer leads nowhere. (W2-T1's handoff flags this as open item 5; I confirm the gap from
  the reader's side.)
- *Repair:* Give a three-line proof that uses only tools already taught. Put u = b − c, and take u ≠ 0. Then

  ‖u‖² = ⟨∫α(τ)(ḡ_τ − c)dτ, u⟩ = ∫α(τ)⟨ḡ_τ − c, u⟩dτ ≤ ∫α(τ)‖ḡ_τ − c‖·‖u‖dτ ≤ sup_τ‖ḡ_τ − c‖·‖u‖.

  The steps use, in order, linearity, Cauchy–Schwarz together with "integrating an inequality" from
  `tool-integrals`, and the fact that the weights integrate to 1. Divide by ‖u‖. This could go here or in
  `tool-integrals`; either way, make the link resolve.

**A2 · minor.**
- *Location:* §polarization, "because $\langle u+v,u-v\rangle=\|u\|^2-\|v\|^2=0$".
- *Diagnosis:* The cancellation of the cross terms by (I1) is skipped.
- *Repair:* Show the one-line expansion.

**A3 · minor.**
- *Location:* after \ref{lem-average}, "**convexity of the norm**: the function $v\mapsto\|v-c\|$ is convex".
- *Diagnosis:* "Convex" and ↦ are named but not defined.
- *Repair:* Define both in a clause ("convex: its value at a weighted average is at most the weighted average of
  its values"), or drop the name.

**Card.** It is distinct from the Textbook, with Pitfalls and two checks.

**Figures** `arrows-projection` and `polarization`. Both are excellent and readable at both widths.

---

## tool-matrix-gradient

**Hash** `11abdec6…5c5d`

### Reader-task outcomes

| Task | Outcome |
|---|---|
| Ex. 1, gradient, rate and steepest descent for (k₁+2k₂)² − k₂ | **Solved** ([6 11]; −1.8; −12.53) |
| Ex. 2, the LQ cost from start (0, 1) | **Solved** (J₂ = 8, ∇J₂ = [−2 12]); long but mechanical |
| Ex. 3, the fixed-weight objective | **Solved** ([3.6 5.0]) |
| Card check | **Solved** |

### Findings

**G1 · minor.**
- *Location:* "Where these are used", [[t3-edge]]: "The chain rule for a power gives the gradient of the threshold
  radius … (that station's exercise)".
- *Diagnosis:* `tool-integrals` §radius-gradient already derives ∇_Kς̄ = −ς̄³ĝ/(2h) in full. Plan §0's reader
  task 4 is therefore answered in the toolbox before `t3-edge` asks it, and this pointer sends the reader to an
  exercise they have already seen worked.
- *Repair:* The coordinator decides between two options:
  - `tool-integrals` keeps only the scalar steps 1–2 and leaves step 3 as the `t3-edge` exercise; or
  - this pointer and the `t3-edge` exercise cite `tool-integrals` §radius-gradient.

**Card.** It is distinct from the Textbook.

**Figure** `gain-gradient`. It helps (the gradient is perpendicular to the contours; rates against finite-step
slopes) and is readable at both widths.

---

## Cross-station issues

**X1 · moderate: five figures are unreadable at 390 px.**
- *Figures:* `mass-line`, `moving-edge`, `coarea-1d`, `taylor-1d` (used twice) and `quadratic-root`.
- *Diagnosis:* Their SVG labels render with 7–8 px glyph boxes on a phone (table above). On a phone the figure
  cannot do its teaching job; only the readouts below it survive. By contrast, `polar-mass`, `loewner-polar` and
  W2-T1's figures stay at 11 px or more.
- *Repair:* W2-T2's handoff already proposes a shared `css/stage3.css` rule that raises `.fig text` under
  `max-width: 480px`. Alternatively, stack the panels as `polar-mass` does. This is the coordinator's decision.

**X2 · moderate: one letter, many meanings.**
- *Diagnosis:* A reader who sounds symbols out hears "phi" with four meanings and "rho" with three:
  - **φ / ϕ:**
    - the angle between arrows (`tool-arrows`);
    - the ray coverage φ(y) (`tool-polar`, `tool-taylor`, `tool-compactness`);
    - the direction angle ϕ (`tool-matrix-order`, while `tool-polar` uses α for the same thing);
    - and the `loewner-polar` slider, which prints φ.
  - **Φ:** the threshold radius as a function of θ (`tool-coarea`) and the arm aggregate Φ_i (route table).
  - **ρ:**
    - the density of θ (`tool-coarea`, and the route table's ρ(θ,x));
    - the wave amplitude (`tool-matrix-order`);
    - the window fraction in the `taylor-1d` slider (the text calls it η).
  - **Ξ:** a compact set (`tool-integrals`) and the cubic constant Ξ = Ξ₃ (`tool-taylor`).
  - **η:** the Lagrange point and the window fraction (`tool-taylor`), and a half-width (`tool-integrals`).
  - **𝒦:** see K1. **q_min:** see K2.
  - **F, f:**
    - the radial CDF and density;
    - the training objective F_q and a generic "bowl" f (`tool-matrix-gradient`);
    - the generic f of `tool-taylor`.
  - **y:** the next state (`tool-matrix-gradient`) and a unit-cost value (`tool-polar`, `tool-taylor`).
- *Repair:* Have the coordinator add a toolbox notation decision to `route-contract.md` and `notation.toml`.
  Suggested rules:
  - α for direction angles everywhere;
  - φ only for the ray coverage;
  - a different letter for the angle between arrows (the turn angle);
  - ρ only for densities;
  - Ξ only with a subscript.

  W2-T1 (item 4) and W3-T3 (items 5–6) both ask for such a decision.

**X3 · minor: "sup" is never defined.**
- *Diagnosis:* The symbol is used in `tool-arrows` (the continuum lemma) and in `tool-taylor` (M = sup, and hence
  $\bar\varphi_2$, $\bar\varphi_3$). `tool-compactness` uses the words "least upper bound", "supremum" and
  "infimum", but never the symbol.
- *Repair:* Define it once at its first use in route order, with back-links.

**X4 · minor: the conditional bar on events of probability zero.**
- *Diagnosis:* $F(\cdot\mid\hat x)$ (`tool-polar`) and $f_J(\tau\mid\theta,\hat x)$ (`tool-coarea`) condition on a
  single direction, which has probability zero, while `tool-probability` teaches the bar only for Pr(E) > 0.
- *Repair:* The fix is Po1. Apply the same wording in `tool-coarea`.

**X5 · minor: duplicated derivations without cross-links.**
- *Diagnosis:*
  - The 1-D change of variables is taught twice (`tool-probability` §change and `tool-coarea` §monotone).
  - The ray density f(ς̄)ς̄/(2h) is derived three times (probability, integrals, coarea), each time without
    linking the others.
  - The threshold-annulus explanation appears in `tool-polar` and in `tool-taylor`. The two are consistent, which
    is good.
  - ∇ς̄ is derived in `tool-integrals` but announced as a later exercise (G1).
- *Repair:* Keep one derivation of each and link to it from the other stations.

**X6 · minor: `prereqs` metadata is incomplete.**
- *Diagnosis:* `prereqs` generate the map's arrows, so these dependencies are invisible on the map.
  - `tool-taylor` and `tool-compactness` have no `prereqs`.
  - `tool-integrals` and `tool-coarea` omit `tool-matrix-gradient` (∂, ∇), and `tool-integrals` also omits
    `tool-polar`.
  - `tool-matrix-order` omits `tool-polar` (homogeneity).
- *Repair:* Complete the lists. Keep the manifest order arrows → matrix-gradient → probability, because the later
  stations need ∂ and ∇_K.

**X7 · minor: the Card sections differ between writers.**
- *Diagnosis:* arrows, matrix-gradient, probability, polar and integrals have Pitfalls and Check yourself;
  coarea, taylor, matrix-order and compactness have neither.
- *Repair:* Add one pitfall list and one check question to each of the four. Candidates are already in the
  Textbooks: the atom of a flat cost; "the remainder pays for the worst point"; "not entrywise"; "the location of
  the maximum can jump".

## What worked well (keep these)

- **Failure first.** Several sections lead with the failure and then show the cure:
  - `tool-integrals`' \ref{ex-fail} (the −1/Δ strip);
  - `tool-polar`'s indefinite form;
  - `tool-compactness`' "each hypothesis matters" list;
  - `tool-matrix-order`'s "not entrywise" and "spectral, not entrywise" examples;
  - `tool-arrows`' negative weights.

  These were the passages I understood fastest.
- **Every worked example has numbers that can be checked.** Every number I recomputed agreed with the text.
- **Exercise shapes match their later use.** `tool-arrows` Ex. 2 is "M_λ > ε_B in miniature", and `tool-taylor`
  Ex. 2 is the structural-corollary move.
- **Proofs from first principles where the reader can follow them:** Cauchy–Schwarz via ‖u − tv‖² ≥ 0; the 2×2
  spectral theorem from the wave; Taylor by integration by parts; Berge by reparametrizing the window.
- **Honest status labels.** Examples: "a proof from the audit, not yet in the report" (`tool-coarea`), "checked for
  polynomials only" (`tool-matrix-gradient`), and "numerical, 801-point grid" (the `taylor-1d` caption).
- **Strong figures.** `polar-mass`, `polarization`, `loewner-polar` and `gain-gradient` make their station's main
  statement visible, and stay readable on a phone.
- **"Where this is used".** Every station names the exact later step that consumes each fact.

## Count

| Station | critical | moderate | minor |
|---|---|---|---|
| `tool-probability` | 0 | 2 (P1, P2) | 6 |
| `tool-polar` | 0 | 3 (Po1–Po3) | 6 |
| `tool-integrals` | 0 | 2 (I1, I2) | 5 |
| `tool-coarea` | 0 | 1 (C1) | 6 |
| `tool-taylor` | 0 | 2 (T1, T2) | 7 |
| `tool-matrix-order` | 0 | 2 (M1, M2) | 6 |
| `tool-compactness` | 0 | 2 (K1, K2) | 4 |
| `tool-arrows` | 0 | 1 (A1) | 2 |
| `tool-matrix-gradient` | 0 | 0 | 1 |
| Cross-station | 0 | 2 (X1, X2) | 5 |

**No exercise was left unsolved.** Help was needed in five cases:
- `tool-polar` Ex. 1: the uniform-direction value needs numerical integration;
- `tool-coarea` Ex. 2: it needs the gradient of a two-variable function, from `tool-matrix-gradient`;
- `tool-matrix-order` Ex. 2: no sign rule for the half-angle formulas;
- `tool-compactness` Ex. 2: the monotonicity claim had to be checked by hand;
- `tool-integrals` Ex. 3: the lemma had to be read as a corollary.

**Disposition and recheck.** Every finding is open. Writers patch; the reviewer rechecks the affected passages
against new file hashes.

---

# Recheck 1 (assignment R1-b, 2026-11-23)

Reviewer: **R1**, the same agent and the same weak-background reading as above. I read the "Patch round 1" sections
of the handoffs W2-T1, W2-T2 (including its G1 addendum) and W3-T3, then reread every patched passage. No lesson
was edited.

## Hashes rechecked

They were taken at 13:55 EST and match the latest values in the handoffs. `tool-integrals` is at its post-G1 hash.

| Station | sha256 |
|---|---|
| `tool-arrows` | `ccf166472f447d968ebbf407fba8bd92449624e382757da42aa38a7c65ec459c` |
| `tool-matrix-gradient` | `8d1070cb79594f6d69f2e75455faa6f90658b1bf69f0bbd69d91c1451613c7cd` |
| `tool-probability` | `2efaba846351e415b1d6c1a1a968aac25c7f2f21fc009445199babdab5bfbac3` |
| `tool-polar` | `36544f311aa6e7565e1c9aed89557bf4a8a54b42aeb08b3caab30493e8989e5e` |
| `tool-integrals` | `af171813add19f54aeb5490dff4e7f751089a0e0734e0cca95d552978d34643f` |
| `tool-coarea` | `419514e78f47c6ff9e35a9861a71d1b461475fd132746bcc04d9e0cdd2b7316a` |
| `tool-taylor` | `7876c20f988229622a1754a341af33801ab3c3be74660ca19e1e08f7ecc2b99e` |
| `tool-matrix-order` | `423dc7710c3c1ed786bed5e0946f10ae25bce9aeff21723e04698c8f62453e41` |
| `tool-compactness` | `9df73a78cb99e43a6e00c6d1f6531794ff76637d9df837574b5b60eb066e37f4` |

## Checks run

- **Build.** Course build with Windows Python: "23 stations (14 written), 14 scripts", no warnings.
- **Browser.** Chrome 158.0.8127.36 with my own script, writing only to the session scratchpad. Views: all nine
  Textbooks at 1440 and 390 px, light and dark.
  - Results: 0 KaTeX errors, 0 page errors, no page or figure overflow.
- **Figure labels at 390 px (X1).** Smallest glyph box, then the median:

  | Figure | 390 px |
  |---|---|
  | `mass-line` | 13 / 14 px (was 7 / 8) |
  | `moving-edge` | 14 / 14 px (was 8 / 8) |
  | `coarea-1d` | 12 / 13 px (was 8 / 8) |
  | `taylor-1d` (taylor and compactness) | 12 / 13 px (was 7 / 8) |
  | `quadratic-root` | 12 / 13 px (was 7 / 8) |
  | `loewner-polar` | 12 / 13 px |
  | `polar-mass` | 15 / 16 px |
  | W2-T1's figures | 11–12 px, unchanged |

  I looked at every 390 px screenshot; all labels can be read. An apparent clipped title on `quadratic-root` was the
  sticky header in the element screenshot: on the live page the title sits 5 px below the figure's top.
- **Numbers.** I recomputed every new hand value:
  - `tool-polar` Ex. 1: 0.5852 and 0.5564;
  - the `tool-arrows` quarter-circle chain: 0.733 ≤ 0.746 ≤ 1.414;
  - the new Card checks of coarea, taylor, matrix-order and compactness;
  - the `tool-taylor` Λ_i^sq derivation, line by line;
  - the `tool-compactness` Ex. 2 derivative, which is wrong (N1).

## The five exercises that needed help

| Exercise | Now | Note |
|---|---|---|
| `tool-polar` Ex. 1 | **Solved by hand, no help** | The new part (c) gives Ĵ = 2 on the axes, F = 0.5276 and 8-direction coverage 0.5564. The uniform value 0.5562 is now given as data, not asked for. |
| `tool-coarea` Ex. 2 | **Solved from this station** | §general now defines the gradient ("each slope with the other coordinates held fixed"), and the exercise points there. |
| `tool-matrix-order` Ex. 2 | **Solved, no stumble** | The sign rule (2ψ is the polar angle of (−3/2, 2), in the second quadrant, so cos ψ has the sign of b > 0) gave u₁ = (1,2)/√5 at once. |
| `tool-integrals` Ex. 3 | **Solved** | The answer now applies the lemma literally (to f₁ and any f₃ continuous at ½), which matches my reading. |
| `tool-compactness` Ex. 2 | **Stuck at one step** | Redoing the new monotonicity proof, I get ζ′ = (1+5θ)/(4ζ), not the printed (1+9θ)/(4ζ). See N1. The conclusion and the table are right. |

## Dispositions

**Probability.**

| ID | Recheck | Note |
|---|---|---|
| P1 | **Resolved** | "Mass in the plane" and "Independence" (rectangle product, dice example, small-square argument) come before the Gaussian; the product density is now derived. |
| P2 | **Resolved** | "Many components" (\ref{eq-many}), then a finite m·k plant–direction mixture with the double-sum f_J(h). ⟨·⟩ is defined (direction, then plant), with a link to `tool-polar` §5. See N5 for one small residue. |
| P3 | **Resolved** | ς is named "varsigma" and contrasted with σ. |
| P4 | **Resolved** | ≻ is glossed at first use. |
| P5 | **Resolved** | The inverse map ς(t) is introduced, its derivative 1/τ′ comes from the chain rule, and ∘ is gone. |
| P6 | **Resolved** | The annulus is glossed inline. |
| P7 | **Resolved** | The dot-slot meaning is explained, and the limit cites "a window of width 2w holds ≈ f_J(h)·2w". |
| P8 | **Resolved** | The product rule Pr(A∩E) = Pr(E)Pr(A∣E) is stated and used in the coin argument. |

**Polar.**

| ID | Recheck | Note |
|---|---|---|
| Po1 | **Resolved** | "What the bar means here" is clear, and the grid case is reconciled with event conditioning. The Card repeats it. |
| Po2 | **Resolved** | The wedge argument uses only one-variable sums and integrals, and ties the 4/8/16-ray table to the wedge sums. Tonelli is now only the general permission. |
| Po3 | **Resolved** | The Card shows the theorem's two formulas and ⟨·⟩; ν(dx̂) is gone. |
| Po4 | **Resolved** | "Positive definite" (§1) and "symmetric" (Notation) are glossed. |
| Po5 | **Resolved** | The reason is now given. A small residue is noted as N4. |
| Po6 | **Resolved** | "Two different failures": the second range of angles is added, and "still star-shaped" is said. |
| Po7 | **Resolved** | — |
| Po8 | **Resolved** | — |
| Po9 | **Resolved** | — |

**Integrals.**

| ID | Recheck | Note |
|---|---|---|
| I1 | **Resolved** | Three numbered steps. One entry at a time via K + tE_ij; a positive minimum ς̄_min from the extreme value theorem; a margin of (1−√(2/3))ς̄_min keeps radii inside (√(2/3), 2−√(2/3)) ⊂ (√(2/3), √2). "Continuous partials ⇒ differentiable" is stated with its meaning and labelled recalled. I could follow every step. |
| I2 | **Resolved** | The mean value theorem is stated, with a pointer to the secant and tangent in `moving-edge`; ε and δ are glossed, with a link to `tool-compactness`. |
| I3 | **Resolved** | `prereqs = ["tool-probability", "tool-polar", "tool-matrix-gradient"]`. |
| I4 | **Resolved** | But see N3: the count of recalled facts is off by one. |
| I5 | **Resolved** | The bounds are renamed $\underline f_\Delta,\overline f_\Delta$ and the extreme value theorem is cited. |
| I6 | **Resolved** | — |
| I7 | **Resolved** | — |

**Coarea.**

| ID | Recheck | Note |
|---|---|---|
| C1 | **Resolved** | "Two words from measure theory" defines length zero (with finite-set and sequence coverings, and an interval as the non-example) and almost every (exceptions of probability 0; "every" on a grid). The Card repeats both glosses. |
| C2 | **Resolved** | §1 links `tool-probability` and lists what is new. |
| C3 | **Resolved** | §general is marked optional, the gradient is defined locally, and `tool-matrix-gradient` is linked. |
| C4 | **Resolved** | — |
| C5 | **Resolved** | Rolle's theorem is stated, and the continuity of J′ is used explicitly. |
| C6 | **Resolved** | Φ is replaced by ς̄(θ) throughout. |
| C7 | **Resolved** | The figure opens at τ = 0.87, with two preimages about 0.017 wide; the caption says so. |

**Taylor.**

| ID | Recheck | Note |
|---|---|---|
| T1 | **Resolved** | Arms first, then the bracket from `t3-intervals` displayed and "taken as given", then a_i, k_i and T_i glossed; y is "either end of the bracket, or the true unit cost". s_max and Λ_i are introduced where used. I could now say what y is. |
| T2 | **Resolved** | The three numbered lines with d = s²k_i + e reproduce Λ_i^sq. I checked them. |
| T3 | **Resolved** | — |
| T4 | **Resolved** | t\* for the Lagrange point; η for the fraction in both the text and the slider. |
| T5 | **Resolved** | The generic function is g; f is only the density. |
| T6 | **Resolved** | — |
| T7 | **Resolved** | — |
| T8 | **Resolved** | — |
| T9 | **Resolved** | The title has a raised exponent, and "↑ off scale" marks the clipped stretch (seen at both widths). |

**Matrix order.**

| ID | Recheck | Note |
|---|---|---|
| M1 | **Resolved** | `def-eigen` comes before the spectral theorem, with "stretches without turning". |
| M2 | **Resolved** | tr and det are defined; λ₁+λ₂ = tr and λ₁λ₂ = det are derived from the wave (with the (p+q)²−(p−q)² step); eigenvalues are the roots of t² − (tr)t + det. The examples and exercises use it. |
| M3 | **Resolved** | — |
| M4 | **Resolved** | — |
| M5 | **Resolved** | — |
| M6 | **Resolved** | $P_{\rm lo}$ and $P_{\rm hi}$; $P^{(1)}$ and $P^{(2)}$ glossed. |
| M7 | **Resolved** | diag(3,4): 4 against 5. |
| M8 | **Resolved** | The hat on x̂ is drawn correctly; α is used in the text, slider and readout. |

**Compactness.**

| ID | Recheck | Note |
|---|---|---|
| K1 | **Resolved** | 𝒦 is gone; Θ×𝕊^{n−1} is written out. 𝒦_i now means only the aggregate. |
| K2 | **Resolved** | $\hat J_{\min}$ throughout. |
| K3 | **Resolved** | — |
| K4 | **Resolved** | sup, inf and subsequence are defined, with a link from `tool-taylor`. |
| K5 | **Resolved** | Norm fact 4 now gives $\big|\|A\|_2-\|B\|_2\big|\le\|A-B\|_2$. |
| K6 | **Partly** | Monotonicity is now shown, but the derivative is wrong (N1). |

**Arrows and matrix gradient.**

| ID | Recheck | Note |
|---|---|---|
| A1 | **Resolved** | `lem-average-integral` defines a probability weight and the entrywise integral, and proves three facts (linearity with a fixed matrix, constants, integrating an inequality). The four-step proof is followed by the quarter-circle example (0.733 ≤ 0.746 ≤ 1.414, checked). `tool-integrals` §6 now points to it. The `t3-band` bullet names the hypotheses to check. |
| A2 | **Resolved** | — |
| A3 | **Resolved** | — |
| G1 | **Partly** | The coordinator's later decision left `tool-integrals` with only the one-entry derivative, but `tool-matrix-gradient` still says `tool-integrals` "works that case out in full" (N2). |

**Cross-station.**

| ID | Recheck | Note |
|---|---|---|
| X1 | **Resolved** | See the measurements above. |
| X2 | **Partly** | Resolved:<br>• φ without an argument appears only in `tool-arrows`, per the scoped rule; elsewhere φ(y) always carries its argument;<br>• α is the direction angle in polar and matrix-order;<br>• ρ is only a density (wave amplitude ζ, window fraction η);<br>• Φ, 𝒦, q_min, the Ξ of `tool-integrals` (now 𝒱), its η (now δ₀) and the y of `tool-matrix-gradient` (now x⁺) are gone.<br><br>Left:<br>• the generic Ξ, χ and Δ of `tool-taylor` §quadratic, which await the coordinator's decision (W3-T3);<br>• α as both an angle and weights in `tool-arrows` (N6). |
| X3 | **Resolved** | sup is defined in `tool-arrows` (first in route order), at first use in `tool-taylor`, and in `tool-compactness`. |
| X4 | **Resolved** | `tool-polar` "What the bar means here"; `tool-coarea` now writes $f_{J,\mathrm{ray}}$ with the same wording. |
| X5 | **Partly** | The derivations are now cross-linked (probability ↔ coarea ↔ integrals). The ray density is still derived three times. This is acceptable to me as reinforcement now that the links exist. |
| X6 | **Resolved** | Every station has `prereqs`; the build reports no cycles. |
| X7 | **Resolved** | All four Cards now have Pitfalls and a worked Check yourself. I solved all four checks. |

**Totals over the 65 original findings:** 61 resolved, 4 partly (K6, G1, X2, X5), 0 not. Of the 17 original critical
and moderate findings, 16 are resolved and 1 is partly resolved (X2, the remaining symbols await coordinator
decisions).

## New findings

**N1 · moderate.** `tool-compactness`, Exercise 2 ("A positive floor"), the answer's paragraph "It decreases on [0,1]".
- *Text:* "$\zeta'(\theta)=\big((1+\theta)/4+2\theta\big)/\zeta=(1+9\theta)/(4\zeta)$", and later "The difference is
  $16\theta+76\theta^2$".
- *Diagnosis:* The derivative is wrong.
  - From ζ² = (1+θ)²/4 + θ², we get 2ζζ′ = (1+θ)/2 + 2θ, so ζ′ = (1+5θ)/(4ζ).
  - Numerically, at θ = ½: a finite difference gives 0.9707; (1+5θ)/(4ζ) gives 0.9707; the printed formula gives 1.525.
  - The comparison is then (1+5θ)² − (1+2θ+5θ²) = 8θ + 20θ².
  - The conclusion (decreasing, with equality only at θ = 0) and the table are still right.
  - A reader who redoes the step, as this exercise invites, gets a different line from the printed one and cannot
    tell who is wrong.
- *Repair:* Replace the derivative by $\zeta'=\big((1+\theta)/4+\theta\big)/\zeta=(1+5\theta)/(4\zeta)$, the
  condition by $2\zeta\le1+5\theta$, and the difference by $8\theta+20\theta^2$.

**N2 · minor.** `tool-matrix-gradient` §chain, "Powers": "[[tool-integrals]] works that case out in full"; and the
"Where these are used" bullet for [[t3-edge]]: "worked out in [[tool-integrals]]".
- *Diagnosis:* After the coordinator's G1 decision, `tool-integrals` §4 does only the one-entry derivative, and says
  the matrix gradient ∇_Kς̄ is `t3-edge`'s exercise. The two stations now give opposite pointers.
- *Repair:* Write "[[tool-integrals]] does it for one gain entry; [[t3-edge]] asks for the matrix version as an
  exercise".

**N3 · minor.** `tool-integrals` §question: "…and three facts it recalls: the extreme value theorem and the
Heine–Cantor theorem… and the mean value theorem".
- *Diagnosis:* §swap also recalls a fourth fact, "continuous partial derivatives imply differentiability". The source
  locator already lists it.
- *Repair:* Say "four", and add it to the list.

**N4 · minor.** `tool-polar` §homogeneity, the Po5 fix: "each later term $G^\top S\,G$ has $x^\top G^\top SGx=(Gx)^\top S(Gx)\ge0$".
- *Diagnosis:* The matrix S is not defined in this station, and the reader cannot see why (Gx)ᵀS(Gx) ≥ 0. Also,
  "W_K … is ≻0 because Q is" skips that KᵀRK adds (Kx)ᵀR(Kx) ≥ 0.
- *Repair:* Add "(S is the cost matrix of the remaining steps, itself a sum of such terms, so yᵀSy ≥ 0 for every y)"
  and "(KᵀRK adds (Kx)ᵀR(Kx) ≥ 0, since R ≻ 0)".

**N5 · minor.** `tool-probability` §change, "From one ray to all of them: the finite case": "drawing plant $i$ and
direction $j$, with probability $\mu_i\nu_j$".
- *Diagnosis:* This makes the direction weights the same for every plant. `tool-polar` ("Plants too") allows the
  direction law ν_θ to depend on the plant. A careful reader sees two different set-ups.
- *Repair:* Write the weight as $\mu_i\nu_{j\mid i}$, or add "(ν_j may depend on the plant i; then use ν_{ij})".

**N6 · minor.** `tool-arrows`: α is the angle of a unit vector in §projection ("$n=[\cos\alpha\ \ \sin\alpha]$"), and
the averaging weights in §averages ($\alpha_k$, $\alpha(\tau)$).
- *Diagnosis:* `tool-matrix-order` now says "α is the direction's angle, as in [[tool-arrows]]", so the double use is
  more visible. This was there before the patch round; I missed it in round 0.
- *Repair:* Rename the weights, for example $p_k$ and $p(\tau)$, matching the finite-law weights of `tool-probability`.

**N7 · minor.** The `mass-line` figure at 390 px.
- *Diagnosis:* The q₁ label at the top of the green bump sits on the window's right edge line and is partly hidden.
- *Repair:* Nudge the label left, or place it beside the curve.

## Recheck verdict

The toolbox now passes gate 1 ("Teaching") from this reader's side for every station except `tool-compactness`,
where N1 must be fixed first. N2–N7 and the open X2 symbol decisions can be closed by the writers and coordinator
without another full pass. A recheck of N1 needs only the one paragraph and its new hash.
