# `RL.coverage`: the Stage 3 engine

A DOM-free, deterministic JavaScript engine for every quantity in the Stage 3 section of the report,
`05b_stage3_boundary_targeting.tex` (draft of 20 November 2026). Figures, the story and the worked numbers read their
numbers from here. This page is the reference for figure writers.

- **Source:** `lab/coverage.js`, one IIFE that sets `RL.coverage`. No dependencies.
- **Tests:** `node --test ese6180/atlas-overlay/tests/` (or `node --test ese6180/atlas-overlay/tests/*.test.js`).
- **Tools:** `tools/parity.py` (Python cross-check), `tools/search-example.js` (pinned examples).
- **Pinned examples:** `examples/pinned.json` (choices, criteria, ranking, pass fractions) and
  `examples/search-log.json` (every candidate).

Contents: [Loading](#loading) · [Conventions](#conventions) · [Building a family](#building-a-family) ·
[Functions](#functions) · [Accuracy labels](#accuracy-labels) · [Examples](#examples) ·
[Notes on the report](#notes-on-the-report) · [Performance](#performance) · [Tests and tools](#tests-and-tools)

## Loading

In the atlas course bundle, `overlay.toml` loads `lab/coverage.js` before the figures, so a figure can write

```js
const C = RL.coverage;
```

In Node:

```js
globalThis.RL = {};
require("./ese6180/atlas-overlay/lab/coverage.js");
const C = RL.coverage;
```

## Conventions

| Object | Representation |
|---|---|
| Matrix | Array of rows, e.g. `[[1, 0.5], [0, 1]]`. Every returned matrix is a fresh plain array. |
| Gain $K$ | $m\times n$ matrix. With $n=2,m=1$ it is `[[k1, k2]]`, a point in the gain plane. |
| Gradient $g_z=\nabla_KJ$, $b$, $m_0$, $D_i$, $\hat D_i$, $\bar g_h$ | $m\times n$ matrices, compared with the Frobenius product. |
| Arms | `0` = background (uniform) arm, `1` = targeted arm. Steps are $K+s\hat D_i$. |
| Conditions | $z=(\theta,x)$ with $x=\varsigma\hat x$. A unit reset is a direction $\hat x$. |
| Pair index | Per-pair arrays are indexed `p = k*nd + d`: plant node `k` (θ-major), direction `d`. |
| Reference average $\langle\cdot\rangle$ | $\sum_k\text{weight}_k\sum_d\nu_d(\cdot)$ over plant nodes and directions. |

### Field names and notation

Field names follow the walkthrough notation of `route-contract.md` where it differs from the report (the report
uses $w$ for two things and $\mathcal R$ next to the weight $R$):

| Field | Walkthrough | Report | Notes |
|---|---|---|---|
| `w` (in `arms`) | band half-width $w$ | $w$ | $w$ |
| `omega` | threshold weight $\omega=f(\bar\varsigma)\bar\varsigma^3/(2h)$ | $w$ (per-direction constants) | $w$ |
| `Jhat` | unit cost $\hat J_\theta(\hat x)=\hat x^\top P_H\hat x$ | $q_\theta(\hat x)$ | $q$ |
| `sigmaBar` | threshold radius $\bar\varsigma=\sqrt{h/\hat J}$ | $\bar\varsigma$ | $\bar r$ |
| `ZBar`, `Z` | remainder bound $\overline Z_H$; truncation error $Z_H$ | $\mathcal R_H$; $Z_H$ | $D_H$; — |
| `phiBar2`, `phiBar3` | pointwise suprema $\bar\varphi_2,\bar\varphi_3$ of $\lvert\varphi''\rvert,\lvert\varphi'''\rvert$ | $\Phi_2,\Phi_3$ | $\Phi_2$ |
| `Phi0`, `Phi1` | arm aggregates $\Phi_i=\langle\bar\varphi_2\Lambda_i^2\rangle$ | $\Phi_i$ | $\Phi_i$ |
| `Lambda0`, `Lambda1` | movement bounds $\Lambda_i$ | $\Lambda_i$ | $\lambda_i$ |
| `LambdaSq0`, `LambdaSq1` | square-correction bounds $\Lambda^{\rm sq}_i$ | $\varpi_i$ | — |
| `Kcal`, `Tcal` | $[\mathcal K_0,\mathcal K_1]$, $[\mathcal T_0,\mathcal T_1]$ | same | $\mathcal K_i$, $E_i$ |
| `y`, `r` (in `phi`) | bound value $y$ and radius $r(y)=\sqrt{h/y}$ | $Q$, $R$ | $Q$, $R$ |
| `a0`, `a1`, `k0`, `k1` | $a_i$, $k_i$ | same | $\ell_i$, $k_i$ |
| `T0`, `T1`, `gamma0`, `gamma1` | $T_i$, $\gamma_i$ | same | $c_{D,i}$ |

**Every function takes `(family, K, opts)` and returns a plain object.** `opts` may override `h`, `w`, `lambda`
and `grid` without rebuilding the family. Results that depend only on $K$ (the per-node $P_H$ and gradient
coefficients, the per-pair $q$ and $\hat g$) are cached by $K$ (least recently used, 24 gains), so moving a slider
recomputes only what changed. Results are memoized per gain and option set.

**Determinism.** No call uses `Math.random`. Seeded randomness uses `C.rng(seed)` (the atlas's mulberry32).
The same parameters give bit-identical numbers (tested).

## Building a family

```js
const fam = C.family({
  name: "my family",
  n: 2, m: 1,                       // state and input dimensions (optimized for n = 2, m = 1; n ≤ 3, m ≤ 2 tested)
  A: (th) => [[1, 0.5], [0, 1]],    // A(θ), n×n
  B: (th) => [[0.125 / th], [0.5 / th]], // B(θ), n×m
  dA: (th) => [[0, 0], [0, 0]],     // ∂θ A, optional; needed only for the edge form
  dB: (th) => [[-0.125 / th ** 2], [-0.5 / th ** 2]],
  Q: [[1, 0], [0, 1]], R: [[0.1]], H: 5, h: 4.6,
  plant: C.plants.interval({ lo: 0.5, hi: 2, N: 32 }),               // reference law of θ
  reset: { directions: C.directions.circle(128), radial: C.radial.rayleigh(1) },
  train: { grid: C.trainingGrid({ thetas: [0.5, 1.25, 2], directions: [0, Math.PI / 6, Math.PI / 3], radii: [0.76, 1.18, 1.67] }), w: 0.46, lambda: 0.5 },
});
```

### Laws

| Constructor | Meaning | Quadrature error |
|---|---|---|
| `C.plants.finite([{theta, weight}, …])` | A finite plant family. `theta` may be any label passed to `A`, `B`. Weights are normalized. | none (exact) |
| `C.plants.interval({lo, hi, N = 32, density?})` | Continuous scalar θ on `[lo, hi]` with a density (uniform if omitted), by `N`-node Gauss–Legendre. | `quadError` compares `N` and `2N` |
| `C.directions.circle(N = 128, {phase})` | Uniform directions on the circle, `N` equally spaced angles (the trapezoid rule). | compares `N` and `2N` |
| `C.directions.sign()` | `n = 1`: the directions ±1, equal mass. | none |
| `C.directions.sphere(N = 256)` | `n = 3`: Fibonacci lattice for the uniform law. | compares `N` and `2N` |
| `C.directions.list(vectors, weights?)` | A finite direction law (this *is* the law). | none |
| `C.radial.rayleigh(sigma)` | Radius of $N(0,\sigma^2I_2)$: $F=1-e^{-\varsigma^2/2\sigma^2}$, closed-form $f,f',f''$. | — |
| `C.radial.fixed(r0)` | Fixed radius: the "no gradient" case (Remark `stage3_scope`). | — |
| `C.radial.custom({F, f, df, d2f, sample?})` | Any $C^2$ radial law. $\Phi_2,\Phi_3$ then use the numerical grid. | — |

Each law has `describe`, `sample(rng)` (for Monte Carlo) and `refine(f)`.

### Training grid

`C.trainingGrid({thetas, directions, radii, qBase = "uniform"})` is the product grid
$\mathcal Z$ = thetas × directions × radii. Directions are angles (for $n=2$) or vectors. `qBase` is `"uniform"`, an
array or a function `(point, i) => weight`; it is normalized and must be positive everywhere.
`C.trainingGrid({points: [{theta, x, weight?}, …]})` gives an explicit grid. The result has `points`, `size`, `key`.

The family's `train` is `{grid, w, lambda, qTar?}`. `qTar` (optional array) overrides the band law; it is used only
for the Stage 2 counterexample, whose target is a hand-picked point mass.

### Utilities

- `C.withParams(fam, {h, train, …})`: a copy with some parameters replaced. Changing only `h`, `train` or `name`
  keeps the per-$K$ cache.
- `C.refine(fam, {theta: 2, dirs: 2})`: the same family with more nodes (used by `quadError`).
- `C.describe(fam)`: a plain provenance record (dimensions, laws, $H$, $h$, training grid).
- `C.thresholdForCoverage(fam, K, target)`: the $h$ at which $C_J(K)=$ `target` (bisection; coverage is
  nondecreasing in $h$).
- `C.stepGain(K, D, s)`: $K+sD$.
- `C.rng(seed)`, `C.gaussLegendre(N, a, b)`, `C.linalg` (small dense helpers: `mul`, `transpose`, `eigSym`,
  `absSym`, `norm2`, `normSym`, `minEigSym`, `quadForm`, `dotF`, `normF`, …).

## Functions

Report labels refer to `05b_stage3_boundary_targeting.tex` unless stated.

### Cost (Definition `stage2_performance`)

| Call | Returns |
|---|---|
| `C.costMatrix(fam, K, θ)` | $P_H(K,\theta)$ by the recursion $S_{j+1}=W_K+G_K^\top S_jG_K$, $S_0=0$. |
| `C.costMatrixDirect(fam, K, θ)` | $\sum_{t<H}(G^t)^\top W G^t$ (for checks). |
| `C.cost(fam, K, θ, x)` | $J=x^\top P_Hx$. |
| `C.gradient(fam, K, θ, x)` | $g_z=\nabla_KJ$, exact: entry $(a,b)$ is $x^\top S_{H1}(E_{ab})x$, the first-order coefficient of the recursion along the basis direction $E_{ab}$. |
| `C.nodes(fam, K)` | Per plant node: `{theta, weight, P, G, W}`. |
| `C.plantData(fam, K, θ, withTheta)` | Internals for one plant: `P`, `dP` (the $S_{H1}(E_l)$), and `dPtheta` $=\partial_\theta P_H$ when `withTheta`. |

### Coverage and its gradient (Theorem `stage3_edge`)

**`C.coverage(fam, K, {h})`**, ray form:

| Field | Meaning |
|---|---|
| `value` | $C_J(K)=\langle F(\bar\varsigma)\rangle$, $\bar\varsigma=\sqrt{h/q_\theta(\hat x)}$ |
| `fJ` | $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$, the density of the cost at $h$ |
| `fJgbar` | $f_J(h)\bar g_h=\langle f(\bar\varsigma)\bar\varsigma^3\hat g/(2h)\rangle$ |
| `gbar`, `gbarNorm` | $\bar g_h=\mathbb E_\mu[g_z\mid J=h]$ and its norm |
| `grad` | $\nabla_KC_J=-f_J(h)\bar g_h$ |
| `smooth` | `false` for a fixed radius: then `fJ`, `gbar`, `grad` are `null` and `note` says why |

If $f_J(h)=0$ (no reference mass at the threshold; audit A, F2), `gbar` and `gbarNorm` are `null`, never `NaN`.

**`C.edge(fam, K, {h, thetaGrid = 256, radialNodes = 16, tol = 1e-7, maxDepth = 14})`**, edge form for scalar θ
(needs `plants.interval` and `dA`, `dB`). Fields `fJ`, `fJgbar`, `gbar`, `grad`, and `coverage` (fixed radius only).
For each direction it splits θ into monotone pieces (the ends and the extrema of $\theta\mapsto q_\theta(\hat x)$),
finds the edge points $\theta^\ast$ with $J(\theta^\ast,x)=h$ by bracketing plus bisection (Newton-accelerated,
bracket kept), and weights them by $p/|\partial_\theta J|$:

- smooth radius: $f_J\bar g_h=\sum_d\nu_d\int d\varsigma\,f(\varsigma)\sum_{\theta^\ast}\pi(\theta^\ast)\hat g/|\partial_\theta q|$,
  with the radial integral split at the radii of the extrema and ends, substituted $\varsigma=a+(b-a)\sin^2\phi$
  (which removes the inverse-square-root singularities at stationary edge points), and integrated with adaptive
  Gauss–Legendre panels in $\phi$ (`adaptive.unconverged` counts panels that hit `maxDepth`);
- fixed radius $r_0$: $f_J\bar g_h=\sum_d\nu_d\sum_{\theta^\ast}\pi(\theta^\ast)\hat g/|\partial_\theta q|$, and the
  coverage $\sum_d\nu_d\,\Pi\{\theta:q_\theta(\hat x)\le h/r_0^2\}$ computed from the roots. **For a fixed radius
  with continuous θ, use `edge().coverage`:** the ray form then integrates a step function with Gauss–Legendre nodes
  and is only accurate to about $1/N$.

Cost: about 0.1–0.2 s for 32 directions. Not for slider-rate updates.

**`C.edgeRoots(fam, K, x, {h})`**: the robustness edge $\Gamma_x(h)$ for one start $x$:
`[{theta, J, dJdtheta, density, weight = density/|∂θJ|, g}]`.

**`C.edgeDirection(fam, K, xhat, {h, radii, thetaGrid})`**: one direction of the edge form, for figures. This is
the per-direction substitution $\varsigma=\bar\varsigma_\theta(\hat x)$ on each monotone piece (audit A, F4, the
1D coarea formula). Returns:

| Field | Meaning |
|---|---|
| `direction` | the unit direction $\hat x$ |
| `thetaGrid`, `Jhat`, `sigmaBar` | θ grid, $\hat J_\theta(\hat x)$ and $\bar\varsigma_\theta(\hat x)$ on it (the curve to draw) |
| `pieces` | breakpoints `{theta, Jhat, sigmaBar}`: the ends of $\Theta$ and the θ-extrema; $\hat J$ is monotone between them |
| `radiusRange` | the radii $\varsigma$ whose start $\varsigma\hat x$ has a nonempty edge |
| `rays[]` | for each radius (default: 9 Gauss–Legendre points of `radiusRange`): `{radius, level = h/ς², roots}` |
| `roots[]` | `{theta, Jhat, dJdtheta = ς²∂θĴ, density π(θ*), weight = π/\|∂θJ\|, weightRadial = π f(ς)/\|∂θJ\|, g = ς²ĝ}` |

Integrating `weightRadial·g` over the radius and averaging over directions gives `edge().fJgbar`.

**`C.smoothedCoverage(fam, K, {w, h, law = "train" | "reference"})`**: the ramp-smoothed coverage $C^\nu_w$ of
Lemma `stage3_band`. `law: "train"` uses $\nu=q_{\rm base}$ on the training grid; `"reference"` uses $\mu$ via
$\psi_w(h-J)=\frac1{2w}\int_{h-w}^{h+w}\mathbf 1\{J\le\tau\}d\tau$ and 24-node Gauss–Legendre in $\tau$. Fields:
`value`, `grad` $=-\frac{\nu(\mathcal B)}{2w}\mathbb E_\nu[g\mid\mathcal B]$, `bandMass` $\nu(\mathcal B)$, `bandMean`.

**Band convention.** The band is **closed**, $\mathcal B=\{\lvert J-h\rvert\le w\}$, as in the report, in both
`arms()` and `smoothedCoverage()` (W3-A; tested with a condition exactly on the edge). At an edge point the ramp
$\psi_w$ has a kink. The `grad` returned uses the closed band, so it is the directional derivative along directions
that move the edge condition into the band. Lemma `stage3_band`(i) assumes no mass on the edges.

**`C.monteCarloCoverage(fam, K, {samples, seed, h})`**: seeded Monte Carlo from the continuous laws:
`{estimate, stderr, samples, seed}`.

### The update (Lemma `stage3_turn`, Lemma `stage3_band`, Corollary `stage3_rate`)

**`C.arms(fam, K, {h, w, lambda, grid, qTar})`**:

| Field | Meaning |
|---|---|
| `costs`, `grads` | $J_z$ and $g_z$ on the training grid |
| `inBand`, `band`, `bandMass`, `bandEmpty` | $\mathcal B_K(w)=\{z:\lvert J_z-h\rvert\le w\}$, its indices and $q_{\rm base}$-mass |
| `qBase`, `qTar`, `q` | $q_{\rm base}$, $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$, $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$ |
| `m0`, `b`, `m1` | mean gradients under $q_{\rm base}$, $q_{\rm tar}$, $q$ ($m_0=\nabla F_{q_{\rm base}}$) |
| `D0`, `D1`, `D0hat`, `D1hat`, `normD0`, `normD1` | $D_0=-m_0$, $D_1=(1-\lambda)D_0-\lambda b$, unit directions, norms |
| `D1check` | $\max\lvert D_1+m_1\rvert$: $D_1$ against $-\nabla F_q$ computed from the mixed law |
| `turn`, `turnNorm`, `turnAngleDeg` | $\hat D_1-\hat D_0$, its norm, and the angle $2\arcsin(\lVert\cdot\rVert/2)$ |
| `M` | $M_\lambda=\frac{\lVert D_1\rVert+(1-\lambda)\lVert D_0\rVert}{2\lambda}\lVert\hat D_1-\hat D_0\rVert$ |
| `abar0`, `abar1`, `turnIdentityResidual` | $\bar a_i=-\langle b,\hat D_i\rangle$ and $(\bar a_1-\bar a_0)-M_\lambda\lVert\hat D_1-\hat D_0\rVert$ |
| `coverage`, `fJ`, `gbar` | from `coverage` at the same $h$ |
| `epsB` | $\epsilon_B=\lVert b-\bar g_h\rVert_F$ |
| `cdot0`, `cdot1`, `cdotDiff` | $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$ |
| `rateBound` | Corollary `stage3_rate`(i): $f_J(h)\lVert\hat D_1-\hat D_0\rVert(M_\lambda-\epsilon_B)\le\dot c_1-\dot c_0$ |
| `conflict` | Corollary `stage3_rate`(ii): `{c = ⟨ḡ_h, D₀⟩, gbarNorm, inConflict: c > 0, applicable: c > 0 and ε_B < ‖ḡ_h‖, lambdaThreshold, lambdaAboveThreshold, signs}` |

Reference-side fields are `null` for a fixed radius. An empty band sets `bandEmpty: true` and falls back to
$q=q_{\rm base}$ (so $D_1=D_0$). A zero $D_0$ or $D_1$ gives `null` unit directions, turn and $M_\lambda$. If
$f_J(h)=0$, then `gbar`, `epsB`, `rateBound` and `conflict` are `null` and `cdot0 = cdot1 = 0`.

**`C.bandRate(fam, K, λ')`**: $-\langle b,\hat D(\lambda')\rangle$ for $D(\lambda')=(1-\lambda')D_0-\lambda'b$; the
last claim of Lemma `stage3_turn` says this is nondecreasing in $\lambda'$. Returns `null` where $D(\lambda')=0$,
where the unit direction, and so the monotonicity claim, is undefined (audit A).

### Finite steps (Lemma `stage3_intervals`)

**`C.intervals(fam, K, θ, Δ)`** at one plant and gain change $\Delta$:

| Field | Meaning |
|---|---|
| `G`, `E`, `G1` | $G=G_K(\theta)$, $E=-B(\theta)\Delta$, $G_1=G+E$ |
| `P`, `P1`, `P2` | $S_{H0}=P_H(K,\theta)$, $P^{(1)}_H(\Delta)=S_{H1}$, $P^{(2)}_H(\Delta)=S_{H2}$ |
| `ZBar` | $\overline Z_H$ (report $\mathcal R_H$), with $\lvert V\rvert$ the spectral absolute value (closed form for 2×2, Jacobi otherwise) |
| `steps[j]` | `{S0, S1, S2, V3, V4, normV3, normV4, ZBar}` before step $j\to j+1$ |
| `U`, `L` | $\mathcal U,\mathcal L=P_H+P^{(1)}+P^{(2)}\pm\overline Z_H$ |
| `Pnew`, `Z` | the exact $P_H(K+\Delta,\theta)$ and $Z_H=P_H(K+\Delta)-P_H-P^{(1)}-P^{(2)}$ |
| `loewner` | `{minEigZBarMinusZ, minEigZBarPlusZ, scale, tol, ok}`: the bracket $-\overline Z_H\preceq Z_H\preceq\overline Z_H$, with `ok` when both smallest eigenvalues are $\ge-$`tol` |

**Loewner tolerance.** $Z_H$ is a difference of matrices of size $\lVert P_H\rVert$, so its rounding error is about
$\varepsilon\lVert P_H\rVert$ even when $Z_H$ itself is tiny. The check therefore uses
`tol = 1e-10 · scale` with `scale = max(1, ‖P_H‖, ‖P_H(K+Δ)‖, ‖Z̄_H‖)` (spectral norms). Before W1-E round 2 the
tolerance was $10^{-12}(\lVert\overline Z_H\rVert+\lVert Z_H\rVert)$, which reported false failures at short steps
(W4-I: E1, $H=2$, $\theta=1$, $s=0.3$). Exact brackets that touch (eigenvalue $\approx\pm10^{-16}$) now pass.

**`C.certificate(fam, K, s, {want: "all" | "cert" | "true", annulus})`**: `lower[i]` $=\underline C_i(s)$,
`upper[i]` $=\overline C_i(s)$, `true[i]` $=C_J(K+s\hat D_i)$, `certDiff` $=\underline C_1-\overline C_0$,
`trueDiff` $=\Delta(s)$, `bracketOK`, and with `annulus: true` whether every $Q_i^\pm$ stayed in $[q/2,3q/2]$.
About 1 ms per $s$ at 32 × 128.

**`C.difference(fam, K, sList)`**: `[{s, C0, C1, diff}]`, the true $\Delta(s)$ along a list.

### The explicit radius (per-direction constants, Theorem `stage3_radius`, Corollary `stage3_structural`)

**`C.phi(fam, y, {h})`**: $\varphi(y)=F(\sqrt{h/y})$ and $\varphi',\varphi'',\varphi'''$ (the report's generic
formulas): `{y, r, value, d1, d2, d3}`.

**`C.sStarRoot(Δ, χ₂, Ξ₃)`**: the positive root of $\Xi_3s^2+\chi_2s-\Delta=0$, as used for $s_\star$ (for the
`quadratic-root` figure). It returns `0` when $\Delta\le0$ (no guarantee), $\Delta/\chi_2$ when $\Xi_3=0<\chi_2$,
and `Infinity` when $\Xi_3=0$ and $\chi_2\le0$ (audit B, B9). `JSON.stringify` writes `Infinity` as `null`.

**How $s_{\max}$ enters (audit B, B2).** $\gamma_i$, $T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$, hence $\Phi_i$, $\mathcal T_i$,
$\Xi_2$, $\Xi_3$ and $s_\star$, are all evaluated at the chosen $s_{\max}$; $\chi_2$ and $\dot c_i$ do not depend on
it. Because $\gamma_i$ and $T_i$ do not decrease as $s_{\max}$ grows, $s\Lambda_i(s)$ is increasing, so the
admissible radii form an interval $(0,\bar s]$. On any finite set of rays the engine finds $\bar s$ by bisection on
$\max_{\theta,\hat x,i}\,[s\Lambda_i(s)-\hat J/2]/(\hat J/2)$: it starts from $\min \hat J/(2\lvert a_i\rvert)$, doubles
or halves to bracket the sign change, then bisects to relative width $10^{-15}$. Only pairs that violate the
condition at the current upper end are re-tested (a pair admissible there is admissible below it). The constants are
then recomputed at the chosen $s_{\max}$. The largest admissible radius is not always the best one: `"balanced"`
trades it against $s_\star$.

**Which rays (W1-E round 3, after W4-R).** Admissibility must hold for every $\theta\in\Theta$ and every direction in
the support, not only at the quadrature nodes. For E1 and E1c it binds at the light end of the mass interval, which
is not a Gauss–Legendre node. So by default (`admissibility: "dense"`):

$$s_{\max}^{\rm largest}=\min\big(\bar s_{\rm nodes},\ \bar s_{\rm dense}\big).$$

- $\bar s_{\rm nodes}$ is the radius at the quadrature pairs, so the theorem holds exactly for the discrete law that
  the aggregates use.
- $\bar s_{\rm dense}$ is a separate dense check: θ on a uniform grid with **both ends** of $\Theta$
  (`admThetaIntervals = 64` intervals at level 0), and directions on a dense half circle (`admDirections = 128`
  at level 0; a Fibonacci sphere for $n=3$; the exact law if it is finite).
- At each level, the 6 worst rays are refined by golden-section maximization in θ and in the direction angle, each
  within about one grid cell. For $n=2$, $\hat J$, $a_i$ and $k_i$ are degree-2 trigonometric polynomials of the
  angle; for $n=3$ the search is coordinate ascent in the two spherical angles.
- The level value is the running minimum over every ray evaluated so far, since each ray's radius bounds the true one
  from above.
- Levels double both grids until the value changes by at most `admTol = 1e-4` relative (at most `admMaxLevels = 4`
  levels). The last decrease is subtracted as a margin.

This is **numerical**: a refinement check, not a proof. A finite law (`plants.finite` with `directions.list` or
`sign`) is checked exactly. `admissibility: "nodes"` skips the dense check: it is fast, for slider-rate updates, but
it is admissible only for the discrete law. It reproduces the values recorded in `examples/pinned.json` (see
`examples/REPRODUCED.md`).

**`C.constants(fam, K, opts)`**. Options: `sMax` = `"largest"` (default) | `"balanced"` | a number; `phiMethod` =
`"exact"` (default for Rayleigh) | `"grid"`; `phiGrid = 201`, `phiMargin = 0.01`; `perPair = true`;
`admissibility` = `"dense"` (default) | `"nodes"`, with `admTol`, `admMaxLevels`, `admThetaIntervals`,
`admDirections`; plus `h`, `w`, `lambda`.

| Field | Meaning |
|---|---|
| `applicable`, `reason` | `false` for a fixed radius or a zero arm |
| `phiMethod` | "rigorous: …" or "numerical: …" for $\bar\varphi_2,\bar\varphi_3$ (see [Accuracy labels](#accuracy-labels)) |
| `rigor`, `rigorDetail` | always `"numerical"` for the computed radius (audit B, B4); `rigorDetail` says why: `{phiBar, law, admissibility, arithmetic, rigorousRoute}` |
| `sMax`, `sMaxLargest`, `sMaxMode`, `admissible` | the radius used; the largest admissible radius of eq. `stage3_admissible` (above); whether `sMax` passes both checks |
| `admissibility` | `{method, rigor, sMaxNodes, bindingNodes, sMaxDense, sMaxDenseGrid, margin, levels, converged, tol}`; each `levels[]` entry is `{thetaPoints, directions, sMaxGrid, sMaxRefined, sMax, binding: {theta, direction, arm}}`. The binding ray of the last level is "the ray that sets $s_{\max}$" |
| `cdot`, `cdotDiff`, `cdotFromArms` | $\dot c_i=\langle wa_i\rangle$ (equals `arms().cdot*`, tested) |
| `Kcal`, `Tcal`, `Phi0`, `Phi1` | $\mathcal K_i=\langle\omega k_i\rangle$, $\mathcal T_i=\langle\omega T_i\rangle$, $\Phi_i=\langle\bar\varphi_2\Lambda_i^2\rangle$ |
| `Xi2`, `chi2`, `Xi3` | $\Xi_2$, $\chi_2$, $\Xi_3$ |
| `sStar` | $s_\star$, the positive root of $\Xi_3s^2+\chi_2s-(\dot c_1-\dot c_0)=0$ (0 if $\dot c_1\le\dot c_0$; `Infinity` if $\Xi_3=0\ge\chi_2$) |
| `sStar2` | $(\dot c_1-\dot c_0)/\Xi_2$, the radius from inequality `stage3_radius_first` alone |
| `sGuaranteed` | $\min(s_{\max},s_\star)$: targeting wins and is certified for $0<s<$ this |
| `structural` | Corollary `stage3_structural`: `{cdotDiffLow = rateBound, sStar, sGuaranteed}` |
| `parent` | the parent version: `{cdot1, chi2, Xi3, sStar, sJoint}`; $\underline C_1>\max(\overline C_0,C_J(K))$ for $s<$ `sJoint` |
| `perNode[k]` | `{theta, weight, T0, T1, normG, normBD0, normBD1, gamma0, gamma1}` ($T_i$, $\gamma_i$ at `sMax`) |
| `perPair` | arrays over pairs: `weight`, `Jhat`, `sigmaBar`, `omega`, `a0`, `a1`, `k0`, `k1`, `Lambda0`, `Lambda1`, `LambdaSq0`, `LambdaSq1`, `phi1` ($=-\omega$), `phi2`, `phi3` ($\varphi',\varphi'',\varphi'''$ at $\hat J$), `phiBar2`, `phiBar3` |
| `arms` | the `arms()` result used |

`s_star` is computed in the rationalized form $2\Delta/(\chi_2+\sqrt{\chi_2^2+4\Xi_3\Delta})$ when $\chi_2\ge0$, and in
the algebraically identical form $(-\chi_2+\sqrt{\cdot})/(2\Xi_3)$ when $\chi_2<0$, which avoids cancellation.
`"balanced"` picks the largest $s_{\max}$ with $s_{\max}\le s_\star(s_{\max})$ (since $s_\star$ decreases in
$s_{\max}$), which maximizes `sGuaranteed`.

**`C.radiusCheck(fam, K, sList, {tol})`**: both inequalities of Theorem `stage3_radius` at each $s$:
`rows[] = {s, certDiff, trueDiff, boundFirst, boundRefined, slackFirst, slackRefined, slackOuter, okFirst, okRefined, okOuter, bracketOK, annulusOK}` and `ok`.

**`C.scan(fam, K, {sMin, ratio = 1.03, sCap})`**: `sCert`, the first $s$ with $\underline C_1-\overline C_0\le0$, and
`sEnd`, the first $s$ with $\Delta(s)\le0$ (the end of the true advantage). Geometric scan from
`sMin = min(s_max, s_⋆)/64` to `sCap = 4(‖K‖_F + 1)`, then bisection to 1e-13. A crossing between scan points that
reverses within 3% of $s$ could be missed; `sEnd = null` with `sEndBeyondCap: true` means no crossing below the cap.
About 0.5 s at 32 × 128.

### Errors and summaries

**`C.quadError(fam, K, {scans})`**: for `coverage, fJ, gbarNorm, cdot0, cdot1, cdotDiff, epsB, rateBound, chi2, Xi2,
Xi3, sMax, sStar` (and `sCert, sEnd` with `scans: true`), the error estimate
$\lvert X(N_\theta,N_d)-X(2N_\theta,N_d)\rvert+\lvert X(N_\theta,N_d)-X(N_\theta,2N_d)\rvert$.
Finite laws contribute 0. For `sMax` the dense admissibility check's margin is added. Since that check is independent
of the quadrature, `sMax`'s estimate is 0 when the check converged with zero margin; it is still numerical.
Returns `{values, errors, refinedTheta, refinedDirections, nodes, method}`.

**`C.summary(fam, K, {scans})`**: the same scalar values in one flat object.

## Accuracy labels

Keep three kinds of evidence apart, as the contract asks.

- **Exact for the discrete law.** Every quantity is computed exactly (to rounding) for the discrete reference law
  (plant nodes × directions × radial law). The theorem's inequalities hold pointwise for each $(\theta,\hat x)$ and
  are integrated with positive weights, so they hold exactly for the discrete law. The radius tests check this.
- **Quadrature error for the continuous law.** When the discrete law approximates a continuous one, report
  `quadError` next to every "guaranteed" number. The admissibility radius is the exception: it is checked on the
  quadrature pairs (exact for the discrete law) and on a separate dense law with both ends of $\Theta$ (numerical,
  refined until stable; see "Which rays"). Before 2026-11-24 only the quadrature pairs were checked, which
  overstated $s_{\max}$ by 1.6% (E1) and 7.4% (E1c).
- **A computed $s_\star$ is numerical** (`constants().rigor === "numerical"`; audit B, B4). Even with exact
  $\bar\varphi_2,\bar\varphi_3$, the engine uses float64 without interval enclosure, and for a continuous law the
  averages and the admissibility check use quadrature nodes with an error *estimate*, not a bound. Strictly, the
  computed $s_\star$ is the radius of the quadrature law, which is itself a finite law that Definition
  `stage3_domain` allows. **The rigorous route** (implemented by auditor B in
  `audit/checks/b/b4_rigorous_sstar.py`, Python with mpmath intervals): enclose $S_{Hk}$, $V_{j3}$, $V_{j4}$, the
  2×2 operator norms, $\omega$ and $\varphi''(\hat J)$ in interval arithmetic; use the exact suprema below; average
  exactly over a finite direction law, or for uniform directions use the midpoint rule with its error
  $h^3/24\cdot\sup_{\rm cell}\lvert f''\rvert$ for the signed integrands ($\Delta\dot c$, $\chi_2$) and cellwise
  enclosures for $\Xi_3$ and admissibility; then take
  $s_\star^{\rm lo}=s_\star(\Delta\dot c^{\rm lo},\chi_2^{\rm hi},\Xi_3^{\rm hi})$, valid because $s_\star$
  increases in $\Delta\dot c$ and decreases in $\chi_2$ and $\Xi_3$. Auditor B found it costs 0–1.5% of $s_\star$. A
  continuous θ would also need cells in θ (not implemented anywhere yet). The engine does not implement this route.
- **$\bar\varphi_2,\bar\varphi_3$** (report $\Phi_2,\Phi_3$). For Rayleigh radii they are **rigorous**: in $u=c/y$ with $c=h/(2\sigma^2)$,
  $\varphi''=u^3(2-u)e^{-u}/c^2$ and $\varphi'''=-u^4(u^2-6u+6)e^{-u}/c^3$, so the supremum over the annulus
  $u\in[2u_0/3,2u_0]$ is attained at an end or at an interior critical point ($u=3\pm\sqrt3$, and the three roots
  $4+4\cos(\pi/9-2\pi k/3)$ of $u^3-12u^2+36u-24$). For other radial laws, or with `phiMethod: "grid"`, they are
  **numerical**: the maximum over a 201-point grid in the radius, times 1.01.
- **Scans.** `sCert` and `sEnd` come from a declared geometric scan plus bisection (above).
- **Edge form.** Adaptive quadrature with tolerance `tol` (default 1e-7, relative per panel); about 1e-9 relative
  agreement with the ray form in the tests.

## Examples

| Builder | Example (route contract) |
|---|---|
| `C.examples.pinned("E1")`, `C.examples.pinned("E1c")` | E1 and its conflict variant E1c, chosen by `tools/search-example.js`. Returns `{family, K, meta}`. |
| `C.examples.doubleIntegrator(params)` | The E1 family: `{dt, massLo, massHi, drag, R, H, sigma, K, coverageTarget or h, wRel or w, lambda, N, directions, trainThetas, trainAngles, trainQuantiles}`. $A=\begin{pmatrix}1&dt\\0&1-\text{drag}\,dt/\theta\end{pmatrix}$, $B=\begin{pmatrix}dt^2/2\theta\\dt/\theta\end{pmatrix}$, $Q=I$. |
| `C.examples.threePlant()` | E2, the 18 Nov three-plant fixture ($n=1$, $m=2$, $K=0$, fixed start). |
| `C.examples.twoReset()` | E3, the 18 Nov two-reset reversal. |
| `C.examples.stage2Counterexample()` | E4, Proposition `stage2_counterexample` ($q_{\rm tar}$ is a point mass, set by `train.qTar`). |
| `C.examples.collinear({h = 1.9, w = 0.5, lambda = 0.5})` | E5, no turn: three scalar plants $x^+=\theta x+u_1$ ($\theta\in\{0.3,0.7,1.1\}$), an ignored second input with $R=0.1I$, $Q=1$, $H=3$, $K=[0.6;0]$. Every gradient lies on the $k_1$ axis (exactly), so $\hat D_1=\hat D_0$ for every λ. `{h: 0.6, w: 0.15}` is "E5, low h": $D_0=c\,b$ with $c\approx1.466$, so $D_\lambda=0$ at $\lambda^\ast\approx0.5945$ and $\hat D_\lambda$ flips. Identical to the construction in `figures/t3-turn.js` (W2-P2), which can now call this builder. |
| `C.examples.randomFamily(seed, {n, m, N, directions, coverageTarget, wRel, lambda})` | Seeded random family for odds figures and tests: $A(\theta)=A_0+\theta A_1$, $B(\theta)=B_0+\theta B_1$, θ uniform on $[-1,1]$, $h$ at the median cost. |

`C.examples.PINNED` holds the pinned parameters. `examples/pinned.json` has the declared criteria, ranking,
pass fractions over the searched grid, and the key numbers with their quadrature errors. Its engine hash is that of
the engine that ran the search. `examples/REPRODUCED.md` gives the current engine hash and records that
`tests/pinned.test.js` reproduces every pinned value with it.

**The pinned examples** (final quadrature: 32 θ nodes × 128 directions; ± is the `quadError` estimate, shown where
it exceeds 1e-6):

| | E1 (candidate 92) | E1c (candidate 1534) |
|---|---|---|
| Family | $dt=0.25$, $\theta\sim U[0.5,2.5]$, no drag, $R=0.1$, $H=6$ | $dt=0.5$, $\theta\sim U[0.25,4]$, drag 0.5, $R=1$, $H=6$ |
| Gain (seed) | $K=[[2.3689, 3.0373]]$ (5) | $K=[[0.3107, 0.3612]]$ (7) |
| $h$ ($C_J(K)=0.7$), $w=0.1h$, $\lambda$ | 10.161, 1.016, 0.75 | 13.93, 1.393, 0.75 |
| Turn angle, $M_\lambda$, $\epsilon_B$ | 50.1°, 0.821, 0.413 | 145.3°, 4.12, 1.65 |
| $\dot c_0$, $\dot c_1$ | 0.02642, 0.03759 | −0.0911, 0.0865 (conflict; λ threshold 0.154) |
| $s_{\max}$, $s_\star$ (corrected 2026-11-24) | 0.30855, 0.28639 ± 2.4e-6 | 0.058468, 0.28564 ± 1.1e-5 |
| Guaranteed radius $\min(s_{\max},s_\star)$ | 0.28639 ($s_\star$ binds) | 0.058468 ($s_{\max}$ binds) |
| Ray that sets $s_{\max}$ | $\theta=0.5$ (lower end), 102.59°, arm 0 | $\theta=0.25$ (lower end), 105.38°, arm 0 |
| $s_{\rm cert}$, $s_{\rm end}$ | 0.7296, 0.9746 | 0.6997, 22.90 ± 0.18 |

`pinned.json` records the earlier node-only $s_{\max}$ (0.3135, 0.0632) and $s_\star$ (0.2847, 0.2812). See
`examples/REPRODUCED.md`, "Correction, 2026-11-24", for the full old → new table.

How typical they are, over the 1,536 searched candidates (stage 2): turn ≥ 15° in 9.1%; $M_\lambda>\epsilon_B$ in
15.0%; $\dot c_1>\dot c_0$ in 52.5%; plottable $s_\star$ in 21.3%; conflict in 0.7%; all of C1–C4 in 1.1% (17);
all five in 0.2% (3). The pinned examples are therefore chosen, not typical; say so when using them.

**Search amendment.** The declared stage 1 capped the scan for $s_{\rm end}$ at $4(\lVert K\rVert_F+1)$. No candidate
met all five criteria, and the declared fallback gave an E1c (candidate 1486) that failed the turn and
$M_\lambda>\epsilon_B$ criteria. Three conflict candidates failed only because their advantage outlasted the cap. A
documented stage 2 (decided after inspecting stage 1) re-scanned the 117 capped candidates with the cap
$100(\lVert K\rVert_F+1)$; E1 did not change. Both stages are in `examples/pinned.json` and the log.

A typical figure:

```js
const { family, K } = RL.coverage.examples.pinned("E1");
const cs = RL.coverage.constants(family, K);        // arms, constants, s_max, s_⋆, per-pair arrays
const a = cs.arms;                                   // D̂₀, D̂₁, the turn, M_λ, ε_B, ċ_i
// slider: K2 = [[k1, k2]] → RL.coverage.constants(family, K2) (cached by gain)
```

## Notes on the report

The engine implements the formulas as written; all were confirmed numerically (see the tests), and both audits
(`audit/links-1-4.md`, `audit/links-5-7.md`) found every formula of links 1–7 correct. Points worth the author's
attention, found independently by the engine work and cross-referenced to the audits:

1. **Sign in the prose after the definition of $M_\lambda$** (= audit A, F1). The report says "$M_\lambda$ is the
   component of the band mean gradient along the unit turn direction". With the turn defined as $\hat D_1-\hat D_0$
   (descent directions), $\langle b,(\hat D_1-\hat D_0)/\lVert\cdot\rVert\rangle=-M_\lambda$. So $M_\lambda$ is the
   component of $-b$ (the band's descent direction) along the unit turn, or of $b$ along the unit turn of the mean
   gradients $m_i/\lVert m_i\rVert$, as in the 18 Nov note. The formula and Lemma `stage3_turn` are correct.
2. **Numerical form of $s_\star$** (related: audit B, B9). The rationalized form is exact but cancels when
   $\chi_2<0$ and $\chi_2^2\gg4\Xi_3(\dot c_1-\dot c_0)$, and is $0/0$-like when $\Xi_3=0\ge\chi_2$ (intended value
   $+\infty$). The engine switches to the other form when $\chi_2<0$ and returns `Infinity` in the edge case.
3. **"Every certificate matrix is positive definite"** (proof of Theorem `stage3_radius`). Admissibility gives
   $\hat x^\top\mathcal U_i\hat x,\hat x^\top\mathcal L_i\hat x\ge q_\theta(\hat x)/2>0$ only on the support of
   $\nu_\theta$. For a finite direction grid that is positivity along the grid directions, which is all the proof
   uses; the matrices themselves need not be positive definite.
4. **Lemma `stage3_band`(ii) assumes $q_{\rm base}=\mu$.** $q_{\rm base}$ lives on the finite grid $\mathcal Z$, so this
   is the population limit of the band. The engine's `smoothedCoverage(law: "reference")` computes that population
   band mean; the training band $b$ is the finite-grid one.

5. **$f_J(h)>0$ is needed** for $\bar g_h$, $\epsilon_B$ and Corollary `stage3_rate` (audit A, F2). The engine
   returns `null` for those when $f_J(h)=0$.
6. **The constants depend on $s_{\max}$** (audit B, B2), and a computed $s_\star$ is numerical (audit B, B4). Both
   are handled and labelled above.

No formula was found to be wrong.

## Performance

Measured on the development machine (WSL, Node 26), $n=2$, $H=6$, 32 θ nodes, 128 directions, a new gain each call
(min over batches): `coverage` 0.8 ms, `arms` 0.8 ms, `constants` with per-pair arrays and `admissibility: "nodes"`
about 2–4 ms (the target was about 5 ms), `constants` with the default dense admissibility check about 35–100 ms
(once per family or gain; cached by gain), `certificate` at one $s$ about 1.2 ms, `scan` about 0.5 s, `edge`
0.1–0.2 s for 32 directions. For slider updates over $K$, use `admissibility: "nodes"` and say that the radius is
the quadrature law's. The engine test file prints both times.

## Tests and tools

`node --test ese6180/atlas-overlay/tests/` runs:

| File | Checks |
|---|---|
| `engine.test.js` | $P_H$ recursion vs direct sum; $g_z$ vs central differences; $\nabla C_J$ (in $K$) and $f_J$ (in $h$) vs finite differences; $C_J$ vs seeded Monte Carlo (4 standard errors + quadrature error); edge form vs ray form (uniform and Beta densities) and the fixed-radius edge gradient vs finite differences; Lemma `stage3_turn` identities to 1e-12 and monotonicity in $\lambda$; Corollary `stage3_rate` (i) and (ii); Lemma `stage3_band`(i) vs finite differences on a 3×3 grid of gains (training and reference laws) and $\int f_J=\mu(\mathcal B)$; Rayleigh closed forms vs the generic formulas and finite differences; rigorous $\bar\varphi_2,\bar\varphi_3$ vs a 20,001-point grid; eigen, $\lvert V\rvert$, Gauss–Legendre exactness; determinism; slider timing; the $s_\star$ root and its $\Xi_3=0$ cases; $f_J(h)=0$ gives `null`s and no `NaN`; `edgeDirection` roots and weights |
| `radius.test.js` | Lemma `stage3_intervals` Loewner bracket on 120 random steps ($n\in\{1,2,3\}$, $m\in\{1,2\}$), $x^\top P^{(1)}x=\langle g,\Delta\rangle$, $\lVert\mathcal R_H(s\hat D_i)\rVert\le s^3T_i$ and homogeneity; both inequalities of Theorem `stage3_radius` on 20 seeded families at sampled $s\le\min(s_{\max},s_\star)$ and $s\le s_{\max}$ (exact and numerical $\Phi$); largest admissible $s_{\max}$; $-\chi_2$ as the second-order coefficient (Richardson); balanced $s_{\max}$; dense admissibility (W4-R's radii, convergence on all 20 families, an independent 4,096-direction check at both ends of $\Theta$, the old node radius violating at the light end, finite laws exact); Loewner regression at W4-I's point and over more than 1,000 short and long steps ($s$ from $10^{-4}$ to 1, $H\in\{2,4,6\}$) |
| `fixtures.test.js` | E2 three plants (costs, gradients, band, $b$, unit movements, coverage 2/3 → 1); E3 two-reset reversal; E4 Stage 2 counterexample; E5 collinear family (no turn for any λ; the low-h jump at $\lambda^\ast$, with W2-P2's numbers); a training condition exactly on the band edge is in the band for both `arms()` and `smoothedCoverage()` |
| `parity.test.js` | $S_{H1}$, $S_{H2}$, $\mathcal R_H$ against `scripts/t3_targeting_certificate_audit.py::quadratic_model` on `tests/fixtures/parity.json` |
| `pinned.test.js` | The `PINNED` block equals `examples/pinned.json`; fingerprints of the pinned numbers: 13 against `pinned.json`, and the corrected $s_{\max}$, $s_\star$, $\Xi_2$, $\Xi_3$ (2026-11-24); the node-only check reproduces `pinned.json` exactly; criteria and Theorem `stage3_radius` with the corrected values |

Tools:

- `uv run python ese6180/atlas-overlay/tools/parity.py` (from the repository root) rewrites
  `tests/fixtures/parity.json` from the Python reference, recording the reference script's sha256 and numpy version.
- `node ese6180/atlas-overlay/tools/search-example.js` reruns the declared search and rewrites `examples/` and the
  `PINNED` block. The grid, seeds, criteria, ranking and fallbacks are fixed in that file.
