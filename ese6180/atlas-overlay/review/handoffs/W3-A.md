# Handoff W3-A: `t3-arms` and `t3-band`

Writer W3-A, 2026-11-23/24. No commits. Nothing outside the owned files was edited (the browser-check script and its
evidence live under `C:\C\rl_atlas\browser-check-results\overlay\w3-a\`, which is ignored evidence).

## Files

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-arms.md` (concept) | `330eb1f67982d962b8ff3a7403c83203d620c680890425e4db96cf1a67fc8b76` |
| `content/21-stage3-chain/t3-band.md` (`kind = "result"`) | `96f2194efcb9bd5767b245f1578422f47a4aa2176d6c4d607295df20c3fc3756` |
| `figures/t3-band.js` (registers `ramp`, `band-slices`) | `7f2a12bc5d41cc80c80e4d313ad663d4d549932341b5c9943a1c709e8ceb7e3c` |
| `figures/t3-arms.js` (registers `band-grid`, optional) | `4c39811bd0c1aca8da0906af41d2cc118f35b0fee18247702d9cc929560070dc` |
| `review/handoffs/W3-A.md` | this file |

Read, not edited (hash prefixes at the last check): engine `lab/coverage.js` `d4044216…`, `examples/pinned.json`
`81b831dc…`, `route-contract.md` `96012719…`; pilots `t3-setting.md` `f9d335f6…`, `t3-acceptance.md` `bc177413…`,
`t3-turn.md` `c2c2396f…`, `t3-edge.md` `58d40eb9…`, `figures/t3-turn.js` `0df7a07b…`; `t3-rate.md` `3f7d16f5…`,
`t3-edge-parameter.md` `cb4499e1…`. Frozen sources unchanged: 05b `22ac7cc1`, 05 `e2b6f9b5`, 02 `45851d96`, chain
note `e6920e03`, `q_and_a.md` `548640be`.

## What each station does

**`t3-arms`** (concept; `prereqs = t3-acceptance, tool-probability, tool-matrix-gradient`; `time = "discrete"`).
Question → E4 as motivation (worked by hand: costs, gradients ±1, D₀ = 0, point-mass target, step to 7/10, guard
passes, F_q 1.25 → 1.19, coverage 1 → 1/2; why the band law would give no step; why a scalar gain cannot turn; E1c as
the Stage 3 form of "the bulk opposes the threshold", with its disclosure) → training grid and q_base (why only
0°–150°, why quartile radii; grid coverage 0.7593 vs C = 0.7000) → the band, frozen (E1's six members, empty band below
w = 0.040, the general-law band of F3) → `{{band-grid}}` → the band law as conditioning, b from six printed gradients
(reproducible from the printed digits) → mixture and objective F_π (weights, F values, why λ < 1) → the arms, steepest
descent, linearity, D₁ = (1−λ)D₀ − λb, finite-difference cross-check, `{{turn-mixer intro}}` (caption carries the E1c
disclosure, since the intro mode still shows the E1c button) → the F3 moment condition → **why equal length**
(first-order lengths argument; Proposition `stage3_direction` recalled with proof; E1's guard is a disk of radius 0.0463
so both guarded moves have equal length; the m > 1 caveat and Remark `stage3_scope`; Armijo/s₀ caveat; E1 numbers at
s = 0.0463) → what comes next → assumptions → selection disclosure → dictionary → 6 exercises with answers → uses.
Card: idea, worked numbers, assumptions, pitfalls, check yourself, uses.

**`t3-band`** (result; `prereqs = t3-arms, t3-edge, tool-probability, tool-arrows`; `time = "discrete"`).
Question → objects recalled (general-law band per F3; level quantities f_J(τ), ḡ_τ; F2, F9) → **Why the statement looks
like this**: obstacle (coverage of a finite law is piecewise constant) → move (i) (the ramp is chosen so its slope is
the band; slope 1/(2w); chain rule; conditioning) → what falls out (mass per unit cost × mean, same shape as
`t3-edge`; trap T10 caution) → obstacle 2 → move (ii) (slice the band by cost level along rays: dς = ς_τ dτ/(2τ),
g = ς_τ²ĝ; b is a p(τ)-weighted average of level means) → averaging lemma → why w ≤ h/3 (F7) → the band error ε_B →
insight (the band selects by cost; E1 two-ray window widths; ρ/|∂_θ J| in parameter space) → statement (F2, F3, F6,
F7 wording) → full proof (14 steps: finite law; general law by a bounded-quotient argument and dominated convergence
with a constant; slicing with Tonelli/Fubini; the integral averaging lemma proved in place, per the route contract;
continuity at h) → worked E1 example → `{{ramp}}`, `{{band-slices}}` → non-examples (a band centered at h + 3; the
unreachable threshold, F2) → assumptions and where they enter → status → 6 exercises with answers → uses.
Card: statement, intuition, assumptions, proof, uses.

## Audit dispositions applied

- **F1** (`t3-arms`): −b, not b, is the band's descent direction; the dictionary flags the sign flip with the notes (T1).
- **F2** (`t3-band`): f_J(h) > 0 wherever ḡ_h or ε_B appears; non-example "a threshold that no start can reach".
- **F3** (both): the band, q_tar and F for a general law; E‖x‖² < ∞ for the objective and the arms, not needed for b.
- **F6** (`t3-band`): (i) stated with "no mass on the band edges" and ν(B) > 0; the general-law proof gets its
  domination from the bounded band (not from the polynomial).
- **F7** (`t3-band`): (ii) with 0 < w ≤ h/3 and the sup over levels with f_J(τ) > 0; the remark on dropping w ≤ h/3.
- **F9**, traps **T2, T10, T11, T14** taught where they arise.
- Status boxes keep "proved in the notes" (T3; L4 for Euclidean densities and finite plant sets), "audited by an agent",
  "report text pending" and "checked numerically" separate; sources stay `pending`; no novelty claimed.

## Symbols

Walkthrough notation of the route contract throughout: w (band half-width only), λ (mixture weight only; λ_min is an
eigenvalue, allowed by the scoped rule), ω not used, ε_B, ḡ_τ, ḡ_h, f_J, q_base, q_tar, q, b, D_i, D̂_i, s (step / line
parameter), ρ(θ, x) (joint density, one mention in `t3-band`). No angle φ is used (`t3-arms` says "50.1° apart" in
words).

Introduced locally:

- `t3-arms`: 𝒵 (training grid), F_π (training objective of a law π; π for a generic law, as in the patched `t3-turn`
  and `t3-edge`), s*(D) (step capacity), 𝒢 (the guard, recalled).
- `t3-band`: π (generic law), ψ_w (ramp), C^π_w (smoothed coverage), ς_τ = √(τ/Ĵ), p(τ) = f_J(τ)/μ(𝓑) (a probability
  weight, the scoped meaning of p from `tool-arrows`), d_s(z) (difference quotient), ℓ, L_P (eigenvalue lower bound and
  derivative bound, proof only), s₁ (proof only), u (unit vector, proof only), η (tolerance, proof only), h′ (shifted
  threshold, non-example only).

Changed during the session: the generic law was ν in my first drafts; renamed to π in both stations after the pilots
adopted π (M1 finding T-5/E-4). The parameter-space weight is ρ/|∂_θ J| (coordinator note from W3-B; it was p).

## Worked numbers and their provenance

All from `RL.coverage` (WSL Node v26.5.0; the browser engine reproduces them, see Checks), pinned E1
(`C.examples.pinned("E1")`, 32 θ nodes × 128 directions). Scratch scripts: `nums.js`, `nums2.js`, `probe1–5.js` in the
session scratchpad (`…/scratchpad/w3a/`, not durable); each row is one or two engine calls as listed.

### `t3-arms`

| Number(s) | Source call |
|---|---|
| grid: θ ∈ {0.5, 1.5, 2.5}, 0°…150°, radii 0.7585, 1.177, 1.665; 54; q_base = 1/54 = 0.018519 | `family.train.grid.points` |
| 41 of 54 accepted, grid coverage 0.7593; C(K) = 0.7000 | `arms().costs` ≤ h; `coverage().value` |
| h = 10.161, w = 1.016 (0.1h), band [9.145, 11.177], 6 members with θ, direction, radius, cost (9.506, 10.006, 10.786, 10.201, 9.155, 10.324) | `arms()` `band`, `costs`; grid points |
| 7 / 3 / 3 rejected per plant (accepted 11, 15, 15) | `arms().costs` by plant |
| nearest costs 10.201 (0.0398), 10.006 (0.1553), 10.324 (0.1632); band empty for w < 0.040 | sorted `|costs − h|` |
| six gradients to 5 decimals; sums 7.07543, −4.17365; b = [1.1792 −0.6956], ‖b‖ = 1.3691 | `arms().grads[band]`, `arms().b` (printed digits reproduce b) |
| q weights 0.12963 / 0.00463; band total 0.7778 | `arms().q` |
| F_qbase = 7.378, F_qtar = 9.996, F_q = 9.342 | Σ q(z) `cost()` |
| D₀ = [−0.9313 −0.5677], ‖D₀‖ = 1.0907; D₁ = [−1.1172 0.3798], ‖D₁‖ = 1.1800; FD of F_q [−1.11725 0.37979] (step 1e-6); D̂₀, D̂₁; 50.1° | `arms()`; central differences of Σ q `cost()` |
| λ = 0.5: D₁ = [−1.05526 0.06397], 34.8°, weights 0.09259 / 0.00926, band total 0.5556 | `arms(…, {lambda: 0.5})` |
| ċ₀ = 0.0264, ċ₁ = 0.0376, ratio 1.42; s₀ = 0.0659 in the exercise | `arms().cdot0/1` |
| at s = 0.0463: band mean cost −0.0294 / −0.0605, grid mean cost −0.0494 / −0.0314, coverage +0.00121 / +0.00170 | `cost()`, `coverage()` at `stepGain(K, D̂ᵢ, 0.0463)` |
| guard disk radius 0.0463 | recalled from `t3-acceptance` (its figure; independently re-solved by review M1) |
| E4: costs 1.25, gradients ±1, D₀ = 0, q = (0.25, 0.75), direction 0.5; costs at 7/10: 1.49, 1.09; F_q 1.25 → 1.19; coverage 1 → 0.5 | `examples.stage2Counterexample()`, `arms()`, `cost()`, `coverage()`; guard margins 0.75 → 0.51 from the report |
| E1c: ċ₀ = −0.0911, ċ₁ = 0.0865; 3 of 1,536 (0.2%), amended search | `arms()` on `pinned("E1c")`; `pinned.json` |
| E1 selection: 17 of 1,536 (1.1%), turn ≥ 15° in 9.1%; λ grid {0.5, 0.75}; wRel 0.1 | `pinned.json` (`fractions.stage2`, `grid`, `fixed`) |

### `t3-band`

| Number(s) | Source call |
|---|---|
| f_J(h) = 0.032338, ḡ_h = [1.1308 −0.2855], ∇C = [−0.036569 0.0092316] | `coverage()` |
| grid, w = 1.016: q(B)/(2w) = 0.054674; −q(B)/(2w)·b = [−0.064474 0.038032]; FD of C_w the same (step 1e-6); C_w(K) = 0.76828; grid coverage 0.75926 | `smoothedCoverage(…, {law: "train"})`, `arms()` |
| grid ∇C_w at w = 0.10, 0.25, 0.50, 1.016, 2.0, 3.0 (1, 3, 3, 6, 10, 12 conditions) | `smoothedCoverage(train, {w})`, FD; `arms({w}).band` |
| angle between b and ḡ_h: 16.4° | from `arms().b`, `coverage().gbar` |
| on μ, w/h = 0.01 … 1/3: μ(B)/(2w), ‖b − ḡ_h‖ (5.35e-5 … 5.86e-2), sup bound (0.0137 … 0.467); b on μ at E1 = [1.12571 −0.28394] | `smoothedCoverage(…, {law: "reference", w})` (`bandMass`, `bandMean`); sup over `coverage({h: τ}).gbar` on 201 levels per band + ends |
| direct ray integrals vs level integrals: agree to 2.4e-16; μ(B) = 0.065919 | 32-node GL per ray window with `gradient()` and `perPair.Jhat` vs 24-node GL in τ of `coverage({h: τ}).fJ, fJgbar`; `C(h+w) − C(h−w)` |
| refinement changes ‖b − ḡ_h‖ by 2.1e-13 (θ nodes doubled) and 1.8e-13 (directions doubled) (patch round 1; was "1.4e-13", both doubled) | `C.refine(family, {theta: 2})`, `C.refine(family, {dirs: 2})` (scratch `nums3.js`) |
| mean level under p: h − 0.0423 | 24-node GL of τ f_J(τ) |
| ḡ_{h∓w} − ḡ_h = [−0.131 0.038], [0.133 −0.038] vs ∓0.1ḡ_h | `coverage({h: h ± w}).gbar` |
| grid ε_B at w/h = 0.01 … 1/3: 0.335, 0.526, 0.526, 0.413, 0.150, 1.193; single-condition ε_B = 0.3354 | `arms({w}).epsB` |
| two rays at θ = 1: Ĵ 5.4025 / 2.2657, windows [1.3011, 1.4384] / [2.0091, 2.2211], widths 0.1373 / 0.2120 (×1.54), masses 0.0736 / 0.0480; ray cost density 0.03614 | `costMatrix(family, K, 1)`, `family.radial.F`, `.f` |
| shifted band h′ = h + 2 = 12.161 (patch round 1; was h + 3, whose 0.413 coincided with ε_B): ḡ_h′ = [1.3940 −0.3602], distance 0.274; b (w = 0.1) within 5.2e-5 of ḡ_h′ | `coverage({h: h′})`, `smoothedCoverage({h: h′, w: 0.1, law: "reference"})` (scratch `nums3.js`) |
| mean-level shift by hand: f_J 0.03669 → 0.02858 across the band, f_J′ ≈ −0.00399, (w²/3)·f_J′/f_J(h) = −0.042 | `coverage({h: h ± w}).fJ` (endpoints of the band) |
| disk non-example: largest cost about 1.98 (1.9790 at the quadrature nodes, 1.9802 over the continuous range, per M4) | recalled from `t3-acceptance`; M4 B4 |
| audit checks 3 and 4 numbers; engine-test scope | `audit/links-1-4.md` §2.3–2.4; `lab/API.md` |

## Figures

- **`ramp`** (t3-band): step vs ramp on the cost axis with the band shaded; the 54 costs in three rows; the line
  K + sV (V ∈ {−b/‖b‖, D̂₁, D̂₀}) with C_w of the training law, the grid staircase and C under μ, plus the tangent at
  s = 0; w slider (w/h, 0.002–0.333). Readout: ∇C_w by central differences of the engine's C_w, against −q(B)/(2w)·b from
  `arms()`; slope along V and ⟨∇C_w, V⟩; C_w(K), grid coverage, C(K). Empty band handled (falls back to D̂₀ for "−b").
- **`band-slices`** (t3-band): f_J(τ) with the band shaded and seven levels; the gain plane (arrows ḡ_τ from the origin,
  ḡ_h, the disk of the largest level deviation, b on μ); a magnified panel around ḡ_h (×33–×45 at E1's w); toggle to
  the grid law (b and ε_B). Readout: μ(B) = C(h+w) − C(h−w) against ∫f_J (24-node GL), μ(B)/(2w) against f_J(h), b on
  μ, ‖b − ḡ_h‖ and the bound, grid b and ε_B.
- **`band-grid`** (t3-arms, optional): the three training plants' start planes with J = h, the band ring and the 18
  starts (dot area ∝ weight under q_base, q_tar or q), and the 54 costs on one axis; λ and w sliders. Readout: band
  per plant, q_base(B), one band and one other weight, the band's total weight, F(K) of the chosen law.
- `{{turn-mixer intro}}` embedded in t3-arms (W2-P2's figure, not edited).
- Buttons use `data-view`; readouts use `.stage3-readout`; labels are raised to ≥ 11.5 px on screen; the figures
  redraw on width changes; slider events are coalesced per frame.

## Checks run

- **Course build** (Windows Python, `python build.py --course course/ese6180`), after every save that touched
  `content/` or `figures/`: no warnings, no errors. Last log: "overlay stage3 … 4 parts, 23 stations (19 written),
  19 scripts, 1 styles, 13 sources (0 changed)".
- **`node --test ese6180/atlas-overlay/tests/`** (WSL Node 26.5): 32/32 pass. **`node --test` in RL Atlas** (Windows
  Node): 98/98 pass.
- **Browser check** `C:\C\rl_atlas\browser-check-results\overlay\w3-a\w3a-check.js`, playwright-core with installed
  **Chrome and Edge** (both pass, 23 checks each; `chrome/` and `edge/` hold `report.json` and screenshots):
  - both stations, Textbook and Card, light and dark, 1440 and 390 px: 0 `.katex-error`, no page overflow, no
    unresolved `\ref`; every figure drawn, no figure wider than its column;
  - smallest SVG label on screen ≥ 11.48 px (ramp 11.53, band-slices 11.48, band-grid 11.53, turn-mixer 11.49 at
    390 px); no overlapping SVG labels (after one fix to the ramp's axis label);
  - `band-grid`: 3 laws × 6 (w, λ) settings, band size, q_base(B), weights and F(K) equal in-page `arms()` to 1e-12;
    E1's 6, 0.12963, 0.00463, 9.3417 on screen;
  - `ramp`: 3 directions × 7 widths, FD gradient equals the engine's ∇C_w (2e-7) and −q(B)/(2w)·b, slope along V equals
    ⟨∇C_w, V⟩, empty band at w/h = 0.003; along −b̂ the slope equals ‖∇C_w‖ (steepest); E1 values equal Node to 1e-14;
  - `band-slices`: 2 laws × 7 widths, b on μ, μ(B), ∫f_J = μ(B) (1e-9 relative), ḡ_h, f_J(h), ‖b − ḡ_h‖ ≤ bound, grid
    ε_B and b equal the engine; E1 values equal Node to 1e-14; "0.00534", "0.138", "0.4130" on screen;
  - `turn-mixer intro` in t3-arms: arrows only, no readout; browser D₁ equals Node;
  - no page errors, no console errors, no unknown demos.
- Visual review of the screenshots (both themes, both widths).

## Open issues and requested shared changes

1. **`notation.toml` (coordinator).** `M_λ, ε_B` is attached to station `t3-turn`; ε_B is defined in `t3-band`. Consider
   splitting it, and adding `\psi_w,\ C^\pi_w` ("the ramp of half-width w and the smoothed coverage of a law π",
   station `t3-band`).
2. **`tool-probability` (toolbox writer).** Its "In Stage 3" paragraph still writes the generic law as ν
   ("−ν(𝓑)/(2w) 𝔼_ν[g | 𝓑]"); `t3-turn`, `t3-edge` and both my stations now use π. Suggest π there too.
3. **Routes (coordinator).** `t3-arms` has `tool-probability` in its prereqs (conditioning and mixtures are used), which
   generates a required arrow `tool-probability → t3-arms`; add a `routes.toml` link with a locator if wanted
   ("The band law is a conditioned law; the mixture"). `t3-band`'s prereqs duplicate existing route links.
4. **Engine (W1-E), minor.** `smoothedCoverage(law: "train")` puts a condition in the band when |J − h| < w, while
   `arms()` uses ≤ w. They differ only for a condition exactly on an edge, which the lemma excludes; worth one line in
   `lab/API.md`. The engine has no guard function; `t3-arms` quotes the guard radius 0.0463 from `t3-acceptance`.
5. **Report (author).** F2, F3, F6, F7 remain "report text pending" in both stations.
6. **Not done by me:** the independent beginner and mathematical reviews of these two stations.

## Patch round 1 (2026-11-24)

Reviews: `review/math-wave34b.md` (M4) and `review/beginner-wave34.md` (R3), both read against the hashes
`330eb1f6…` (t3-arms), `96f2194e…` (t3-band), `4c39811b…` (t3-arms.js), `7f2a12bc…` (t3-band.js).

### Dispositions

| Finding | Disposition |
|---|---|
| M4 A1 (`t3-arms`, the recalled Proposition `stage3_direction` drops its hypotheses) | Fixed. The box now fixes $K$ and a certificate with positive retained margins, states that $s^\ast(D)$ is finite and positive with feasible set $[0,s^\ast(D)]$, then the scaling identity. The proof sketches why the feasible set is a closed interval (monotone, continuous constraints, positive budgets, the norm cap). |
| M4 A2 (`t3-arms`, λ-monotonicity without F5's qualifier) | Fixed: "(wherever the mixed direction $D_\lambda$ is nonzero; audit F5)". |
| M4 A3 (`band-grid`, the dot floor breaks "area ∝ weight") | Fixed in the figure and the caption. The floor is now radius 0.6 (was 1.2), so area ∝ weight holds exactly under the mixture for λ ≤ 0.92 (it was off by 1.27× already at E1's λ = 0.75), and the caption says that very light dots get a minimum size. |
| M4 B1 (`t3-band` Card, the sup drops $f_J(\tau)>0$) | Fixed: the Card's sup now runs over $\{|\tau-h|\le w,\ f_J(\tau)>0\}$, and so does the display in "Why the statement looks like this". |
| M4 B2 (`t3-band`, Step 13 re-proves the averaging lemma) | Fixed. Step 13 now recalls `tool-arrows`'s integral lemma with its statement and checks the hypotheses: $p$ is a probability weight; $v=\bar g_\tau$ where $f_J>0$ and $v=\bar g_h$ elsewhere, so $\int vp=b$; $v$ is bounded by $\max\|\varsigma_\tau^2\hat g\|$; $v$ is continuous where $f_J>0$, and levels with $p=0$ change nothing (using `tool-arrows`'s own remark that the proof only uses linearity, constants and integrating an inequality). It notes that in E1, $f_J>0$ on the whole band. The "Why" section points to `tool-arrows` instead of "proved in the proof". |
| M4 B3 (`t3-band`, the "$w<h$" aside needs joint continuity) | Fixed: "a density that is jointly continuous in $(\theta,\hat x,\varsigma)$ for every $\varsigma>0$, which is what Steps 11 and 14 use … $w<h$, which keeps every level positive". |
| M4 B4 (largest disk-start cost 1.979) | Fixed: "about 1.98". |
| M4 B5 (refinement change 1.4e-13) | Fixed: "doubling the plant nodes … $2.1\times10^{-13}$, doubling the directions … $1.8\times10^{-13}$" (recomputed, `nums3.js`). |
| R3 A1 (`t3-arms`, the F3 paragraph names no dominating function; the letter $c$) | Fixed. Two bullets: from below ($P_H\succeq\ell I$, so $J\ge\ell\|x\|^2$; in E1 $\ell=1$ since $P_H\succeq Q=I$) and from above ($P_H$ and its gain derivatives bounded, so $J$, $g_z$ and the difference quotients are at most a constant times $\|x\|^2$, the dominating function). The band's boundedness is given its one-line reason. $c$ renamed $\ell$, as in `t3-band` Step 5. |
| R3 A2 (`t3-arms`, "initial step size" and "Armijo test" undefined) | Fixed: one clause in §motivation ("Stage 2 first tries a declared initial step size, here 2/5, and shrinks it only if the guard or a sufficient-decrease test (the Armijo test …) fails"); §equal-length refers back to it. |
| R3 A3 (figure axes: ΔK₁₁/ΔK₁₂; start-plane axes) | Fixed in captions: the `turn-mixer intro` caption says ΔK₁₁, ΔK₁₂ are the changes of $k_1$, $k_2$; the `band-grid` caption says the start planes show position $x_1$ (horizontal) and velocity $x_2$ (vertical). (`turn-mixer` itself is W2-P2's file, not edited.) |
| R3 B1 (moderate; `t3-band` before `t3-edge`) | Fixed by the coordinator in `overlay.toml` (turn → edge → edge-parameter → band → rate). My side: `t3-band`'s question says the optional `t3-edge-parameter` (now its Previous) is not needed; `t3-arms`' "What comes next" now lists `t3-edge` before `t3-band`. The recall sections already assumed `t3-edge`. |
| R3 B2 (`t3-band`, Definition `stage3_domain` linked to `t3-edge`) | Fixed: links `t3-setting`. |
| R3 B3 (`ramp`, "slope 1/(2w)" on a falling line) | Fixed: the SVG label reads "slope in J: −1/(2w) = −0.492"; the readout says "ramp slope in $t=h-J$: $1/(2w)$ … (so $-1/(2w)$ against the cost)"; the caption explains both signs. |
| R3 B4 (`t3-band`, "Directions do not see positive factors") | Fixed: written out (a positive factor changes length, not unit direction; $-\nabla C_w$ points along $b$, $-\nabla C$ along $\bar g_h$). |
| R3 B5 (`t3-band`, the $h'=h+3$ distance 0.413 equals E1's $\epsilon_B$) | Fixed: $h'=h+2=12.161$, $\bar g_{h'}=[1.3940\ -0.3602]$, distance 0.274, with "the shift 2 is an arbitrary illustration". |
| R3 B6 (`t3-band` Step 5, $\|\cdot\|$ switches to the operator norm) | Fixed: $\|\cdot\|_2$ (operator norm, `tool-matrix-order`), with a note that it is not the page's Frobenius $\|\cdot\|$. |
| R3 B7 (`band-slices`: axes unlabeled; τ labels on the dots and disk; "cost level τ" clipped at 390 px) | Fixed: axis labels "k₁ entry", "k₂ entry" (the plane shows gradients, so the axes are the gradient's entries, not gain changes); the two τ labels now sit beyond the disk along the ray and below the arrows, kept inside the frame; the density panel's bottom margin is now 12 + 2.6 label heights. |
| R3, "why the bound is loose" (the $O(w^2)$ step taken on trust) | Added the one-line expansion: $\int(\tau-h)f_J\,d\tau=f_J'(h)\cdot\tfrac23w^3+\dots$, so the mean level shifts by $\tfrac{w^2}3f_J'(h)/f_J(h)$; E1: $-0.042$, matching the engine. |
| R3 X2 (letters) | In my files: $c$ → $\ell$ (A1) and $\|\cdot\|_2$ (B6). The other rows of X2 are in other writers' files. |

No finding was declined.

### New hashes

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-arms.md` | `71b54a3a23872ad94df1dfcb2ce67e5c13aa5482f8c38e3a0267c06894f5d2e3` |
| `content/21-stage3-chain/t3-band.md` | `ef35a15097a2b03b126030ec05562861b885698db1ae2563b97efeeac2455219` |
| `figures/t3-arms.js` | `b8ae6023f737cf09f4858954b1bd3fec74e5f83227babc86809b853036f8ec61` |
| `figures/t3-band.js` | `5929df7ed65ffdcecfb7ea21e2dacfe80306614264e37bae4e98bcf4546a3344` |

### Checks rerun

- **Course build** (Windows Python, `--course course/ese6180`): no warnings, no errors ("4 parts, 23 stations (22
  written), 21 scripts, 1 styles, 13 sources (0 changed)").
- **`node --test` overlay `tests/`**: 39/39 pass. RL Atlas `node --test` was not rerun in this round: only overlay
  files changed (98/98 in round 0).
- **Browser check** `w3a-check.js`, Chrome and Edge: 23/23 checks each, 0 `.katex-error`, no overflow, no unresolved
  `\ref`, no page or console errors, no overlapping SVG labels, smallest label 11.48 px; readouts equal the in-page
  engine and the Node values as before. Screenshots in `browser-check-results/overlay/w3-a/{chrome,edge}/` were
  overwritten with the patched versions.
- Visual check at 390 px: `band-slices` axis labels present, τ labels outside the disk, "cost level τ" no longer
  clipped. In the grid view the "τ = h + w" label is pushed inward by the frame and sits next to the dashed ε_B
  segment; it stays readable.

## Polish (2026-11-24)

- **M4-c N4** (`t3-band`, non-example): "within 5×10⁻⁵ of ḡ_h′" → "at distance 5.2×10⁻⁵ from ḡ_h′" (engine 5.23×10⁻⁵).
- **R3-b N1** (`ramp`, "−0.492" clipped to "−0.49" at 390 px): the slope label is now two short lines ("slope in J:" /
  "−1/(2w) = −0.492"), placed right of the band when it fits, else left, and clamped inside the frame. The browser check
  now also asserts that no SVG label of my figures extends outside its figure.
- Build (Windows Python): no warnings or errors. Browser check, Chrome and Edge: 23/23 each, no overlaps, no clipped
  labels, smallest label 11.48 px.

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-band.md` | `7ea1b87bd45634a6a840e4e53442db15c4160b51307aa1a4ab59f759fec067f8` |
| `figures/t3-band.js` | `3ef8e89f0a5fa2a7d26e997170643c0da3860f23df6d4ba3c3ee96c8416e18a9` |

`t3-arms.md` (`71b54a3a…`) and `figures/t3-arms.js` (`b8ae6023…`) are unchanged since patch round 1.
