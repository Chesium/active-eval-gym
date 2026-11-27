# Mathematical review M4: `t3-arms`, `t3-band`, `t3-radius`

**Reviewer:** M4 (independent agent). I wrote none of these lessons. I did not audit the report, and I did not
review the pilot, the toolbox or the other chain lessons. **Date:** 24 November 2026. **Edits:** this file only. No
git operations.

**Rubric:** `rewrite-workflow.md`, "Mathematical reviewer", gates 2 (mathematics) and 3 (evidence), and "Lessons
from the pilot".

## Files and hashes

| File | sha256 at review |
|---|---|
| `content/19-stage3-question/t3-arms.md` | `330eb1f67982d962b8ff3a7403c83203d620c680890425e4db96cf1a67fc8b76` |
| `figures/t3-arms.js` | `4c39811bd0c1aca8da0906af41d2cc118f35b0fee18247702d9cc929560070dc` |
| `content/21-stage3-chain/t3-band.md` | `96f2194efcb9bd5767b245f1578422f47a4aa2176d6c4d607295df20c3fc3756` |
| `figures/t3-band.js` | `7f2a12bc5d41cc80c80e4d313ad663d4d549932341b5c9943a1c709e8ceb7e3c` |
| `content/21-stage3-chain/t3-radius.md` | `7c5721ed66258e7a7063c261b5ff8bed49acbe1c6070a11ab5c60c8ab195f545` |
| `figures/t3-radius.js` | `d7c5f54aa6a0ca88f2f34284565a1849dbc0667e474c4c45987f49769e2d4420` |

I hashed the six files at 03:20. At the end of the review the four `t3-arms` and `t3-band` files were unchanged, but
**`t3-radius` had been revised during the review**:
- `t3-radius.md` (03:34) is now `f15ebc21f620c9b840ef0f91896579a9bd4fd410bb4a6f4e9a71694be7f2c9c8`;
- `t3-radius.js` (03:31) is now `4edfeaa84127aa88c77a52c4fea645bed794813f33050faba08b3421c6035c74`.

**This report covers `7c5721ed…` and `d7c5f54a…` only.** A brief look shows that the new revision acts on R1–R3:
- it quotes $0.3085$, $0.0585$ and $0.2864$, and keeps $0.3135$ and $0.0632$ only as the old node radii, l. 418–423;
- `bindingRay()` now reads the engine's dense binding ray.

I have **not** reviewed the new revision. R1–R3 need a re-check against it, as does any proof text that changed.

**The engine changed under me.** At the start, `lab/coverage.js` was `d56d0c31…`: the dense-admissibility fix,
partly landed. The final engine, which every number below comes from, is `6729873d05758043…`. That is W1-E round 3,
recorded in `examples/REPRODUCED.md` (`5c280208…`). `route-contract.md` was `23cc70d1…` at the end.

**Sources read in full:**
- `CONTRACT.md` and `route-contract.md`;
- `audit/links-1-4.md` and `audit/links-5-7.md`;
- in `02_problem_formulation.tex` (`45851d96`): Definition `stage2_training_law` and Proposition
  `stage2_counterexample`;
- in `05_theoretical_results.tex` (`e2b6f9b5`): the counterexample's proof and Proposition `stage3_direction`;
- `05b_stage3_boundary_targeting.tex` (`22ac7cc1`);
- in the chain note: T3 and L4;
- in the explicit-radius note: §2–4, Lemmas 1–3, Theorems 1, 2 and P, and Corollary A;
- the toolbox statements that these lessons recall: polar mass, Taylor and its remainder bound, Berge, the
  positive-root form, the integral averaging lemma, dominated convergence and Fubini–Tonelli;
- `lab/API.md`, `examples/pinned.json` and `examples/REPRODUCED.md`.

**Method:**
- I re-derived every proof step by hand.
- I recomputed every number in the three lesson texts with the engine in Node, loaded as `tests/_load.js` does.
  The calls were `constants`, `arms`, `coverage`, `smoothedCoverage`, `intervals`, `certificate`, `radiusCheck`,
  `scan` (with cap $100(\lVert K\rVert_F+1)$), `quadError`, `refine` and `withParams`.
- I computed the guard disk independently in Python (scipy's discrete Lyapunov solver).
- I read the figure code line by line against each caption.
- The scratch scripts are in my session scratchpad, not in the repository.

## Verdict

**No critical findings.** Every proof transition in the three lessons is correct, and so is every displayed
formula, sign and constant. The statements carry the audited fixes:
- **`t3-band`:** F2, F3, F6 and F7.
- **`t3-radius`:** B2, B5, B7, B8, B9 and B10. B4 is in the labels.

Status labels keep "proved in the notes", "audited by an agent" and "checked numerically" apart. Nothing is called
proof-checked, and every source stays `pending`.

The three moderate findings are all in `t3-radius`. They come from the $s_{\max}$ correction, which landed during
this review:
1. the worked numbers are those of the old node-only check;
2. the "Numerical versus rigorous" narrative describes the old engine;
3. `phi-ray`'s "the ray that sets $s_{\max}$" now picks the wrong ray.

| File | Critical | Moderate | Minor |
|---|---|---|---|
| `t3-arms` (+ `band-grid`) | 0 | 0 | 3 |
| `t3-band` (+ `ramp`, `band-slices`) | 0 | 0 | 5 |
| `t3-radius` (+ `phi-ray`, `radius-race`), revision `7c5721ed`/`d7c5f54a` | 0 | 3 | 5 |

**About the $s_{\max}$ correction.** My assignment said to flag such mismatches as "pending $s_{\max}$
correction". The coordinator then said the correction had landed, and that every number must come from the engine
as it is now. So I report these mismatches as **moderate**, labelled **"$s_{\max}$ correction (landed)"**. No such
mismatch occurs in `t3-arms` or `t3-band`.

---

## `t3-arms` (`330eb1f6…`; figure `band-grid` in `t3-arms.js`, `4c39811b…`)

### Checked scope

**E4, the Stage 2 counterexample.**
- $J_K(\theta)=1+(\theta-K)^2$ and $g=\mp1$.
- Weights $(\tfrac14,\tfrac34)$, gradient $-\tfrac12$, step to $K^+=\tfrac7{10}$.
- $F_q$ from $1.25$ to $1.19$, and costs $1.49$ and $1.09$.
- The engine's `stage2Counterexample()` agrees.

**The E1 grid.**
- 54 conditions.
- The Rayleigh quartiles $0.7585$, $1.1774$ and $1.6651$.
- 41 accepted: grid coverage $0.7593$, against $C=0.7000$.

**The band.**
- The band window $[9.145,\ 11.177]$.
- The six band members: costs and gradients to five decimals.
- Rejections per plant: 3, 3 and 7.
- No shortest start is in the band (largest cost $4.476$).
- Nearest grid costs: $0.0398$, $0.1553$ and $0.1632$ from $h$.

**Conditioning, mixture and objectives.**
- Conditioning, and the exercise's $\tfrac29$ and $\tfrac19$.
- $b=[1.1792\ \ {-0.6956}]$ and $\lVert b\rVert=1.3691$.
- Mixture weights $0.12963$ and $0.00463$; the band carries $0.7778$.
- $F$ values $7.378$, $9.996$ and $9.342$.

**The arms and their relation.**
- Linearity: $\nabla F_\pi=\mathbb E_\pi g$, and $D_1=(1-\lambda)D_0-\lambda b$.
- `D1check` $=5.6\times10^{-17}$; my central difference of $F_q$ gives $[-1.11725\ \ 0.37979]$.
- $\hat D_i$ and the $50.14^\circ$ turn.
- At $\lambda=0.5$: $D_1=[-1.05526\ \ 0.06397]$ and $34.83^\circ$.

**Proposition `stage3_direction` and the guard.**
- The proof is correct.
- The guard is a disk: for $m=1$, $\lVert B\Delta K\rVert_2=\lVert B\rVert_2\lVert\Delta K\rVert_F$.
- My independent computation gives radius $0.046305$, limited by $\theta=0.5$, smallest margin $0.39092$ and
  largest $|\lambda|$ on the rim $0.8547$. All agree with `t3-acceptance` and with the lesson.

**At $s=0.0463$, and the remaining exercises.**
- Band cost falls $0.0294$ and $0.0605$; grid cost falls $0.0494$ and $0.0314$; coverage rises $0.00121$ and
  $0.00170$.
- Rate ratio $1.4229$, and $s_0=0.0659$.
- The empty-band exercise.
- The F3 paragraph: a continuous law needs $\mathbb E\lVert x\rVert^2<\infty$, and $b$ does not because the band is
  bounded.

**Disclosures.**
- E1 is one of 17 candidates (1.1%), and $\lambda=0.75$ is one of two weights.
- E1c is one of 3 (0.2%), found after the amendment, with a 25× cap.

**Figure `band-grid`.** The legend, the classes (band, accepted, rejected), the band ring and the readout match the
caption.

### Findings

**A1 · minor · `#equal-length`, theorem box "A guard-limited move depends only on the direction".**
- **Evidence.** The box states only $s^\ast(\alpha D)\,\alpha D=s^\ast(D)\,D$. It drops the proposition's
  hypotheses: fixed $K$, and a certificate $P$ with **positive retained margins** $\eta_\theta$. It also drops
  the conclusion that $s^\ast(D)$ is finite and positive, with feasible set $[0,s^\ast(D)]$, which is what makes the
  max exist. The proof cites the segment as "the report shows".
- **Repair.** Prefix the box with: "Fix $K$ and a certificate $P$ with positive retained margins. For $D\ne0$,
  $s^\ast(D)$ is finite and positive, and $\{s\ge0:sD\in\mathcal G\}=[0,s^\ast(D)]$. Moreover…"

**A2 · minor · `#mixture`, "Why keep $\lambda<1$?".**
- **Evidence.** "The band rate of [[t3-turn]] never decreases as $\lambda$ grows" omits audit F5's qualifier.
  Monotonicity holds only between weights where $D_\lambda\ne0$. In E5 at a low $h$, $\hat D_\lambda$ jumps (API,
  `examples.collinear`).
- **Repair.** Add "(wherever $D_\lambda\ne0$; audit F5)".

**A3 · minor · figure `band-grid`, caption "The area of a dot is proportional to its weight".**
- **Evidence.** `r = Math.max(1.2, R0*Math.sqrt(q/qRef))` puts a floor under the dot radius. Under the mixture at
  $\lambda=0.75$, a non-band condition (weight $0.00463$) should have $r=1.07$ but is drawn at $1.2$. The drawn area
  ratio band : non-band is then $22.1$ instead of $28.0$. Near $\lambda=0.99$ the distortion is about 30×.
- **Repair.** Say "proportional to its weight (with a minimum dot size)", or lower the floor and keep it only for
  visibility.

`t3-arms` has no number that depends on $s_{\max}$.

---

## `t3-band` (`96f2194e…`; figures `ramp` and `band-slices` in `t3-band.js`, `7f2a12bc…`)

### Checked scope: proofs

**Part (i).**
- **Steps 1–3, the ramp chain rule.** $\psi_w'=1/(2w)$ on $|t|<w$, the factor $-g_z$ from $t=h-J$, the finite sum,
  and the conditioned form.
- **Steps 4–6, a general law.**
  - The pointwise limit holds off the edges.
  - The domination is correct, with no moment condition. If both costs are at least $h+w$, then $d_s=0$. Otherwise
    $\ell\lVert x\rVert^2<h+w$, the ramp is $1/(2w)$-Lipschitz, and the mean value theorem gives $|d_s|\le
    L_P(h+w)/(2w\ell)$.
  - $\ell=\lambda_{\min}(Q)$ when $Q\succ0$, since $P_H\succeq W_K\succeq Q$.
  - Replacing $\mathbf 1\{<w\}$ by $\mathbf 1_{\mathcal B}$ uses the edge-mass hypothesis.
- **What Step 6 proves.** It proves Gateaux differentiability with a linear derivative. That is exactly what the
  statement claims ("has a gradient; the rate along every $V$ is $\langle\nabla C,V\rangle$").

**Part (ii).**
- **Step 8.** $w\le h/3$ gives $\tau/h\in[2/3,4/3]\subset[2/3,2]$.
- **Steps 9–10, the change of variables along rays.** $d\varsigma_\tau/d\tau=\varsigma_\tau/(2\tau)$ and
  $g=\varsigma_\tau^2\hat g$.
- **Step 11.** Tonelli for the mass and Fubini for the bounded continuous gradient integrand. The claim $f_J\bar
  g_\tau=0$ where $f_J=0$ holds, by the bound $\max\varsigma_\tau^2\lVert\hat g\rVert\cdot f_J$.
- **Steps 12–13.** $p$ is a probability weight. The integral averaging argument is correct.
- **Step 14.** Uniform continuity on the compact set gives continuity of $f_J$ and $f_J\bar g_\tau$ on
  $[2h/3,4h/3]$. With $f_J(h)>0$, $\bar g_\tau$ is continuous at $h$, and the $\eta$–$\delta$ argument is right.

**Statement against the audit.**
- F3: the band is defined for a general law, and the moment condition is separated out (needed for $F_\mu$ and the
  arms, not for $b$).
- F2: $f_J(h)>0$ for the sup bound, the limit and the band error.
- F6: no mass on the edges, and domination comes from the bounded band.
- F7: $w\le h/3$, and $f_J(\tau)$, $\bar g_\tau$ "with $h$ replaced by $\tau$".

**The $w^2$ claim.** It is correctly scoped. It is shown on E1, where each doubling multiplies the distance by
$3.99$–$4.01$, and the exercise gives the mechanism: a mean-level shift of order $w^2$ plus curvature. The lesson does
not attribute it to the lemma.

**"Why the statement looks like this".** Goal, obstacle (the step has no gradient on a finite law), the moves and
"what falls out" are all accurate. The cautions (trap T10) are present. The "flat directions get wider windows" claim
is correct: the widths $0.1373$ and $0.2120$ differ by the ratio $1.544$, the masses are $0.0736$ and $0.0480$, and the
trade-off is stated.

### Checked scope: numbers and figures

**Numbers.** Every worked number reproduces; see the table. That covers:
- $f_J(h)$, $\bar g_h$, $\nabla C$ and $16.37^\circ$;
- the six widths of part (i): band counts, $\nabla C_w$ against central differences to six digits, $C_w(K)=0.76828$;
- the six widths of part (ii): $\mu(\mathcal B)/(2w)$, the distance, the sup over 201 levels, and the grid
  $\epsilon_B$;
- the band mean on $\mu$, $\mu(\mathcal B)=0.065919$, the mean level $h-0.0423$, and the end deviations;
- the $h'=h+3$ non-example;
- the rays at $\theta=1$, and the exercises.

**Figures.**
- **`ramp`:**
  - The step, the ramp and the band shading match the caption.
  - The staircase sums `p.weight`, which is $1/54$ per point: checked.
  - The tangent uses central differences.
  - The readout compares `gradFD` with $-\tfrac{q_{\rm base}(\mathcal B)}{2w}b$.
  - The line cache keys on $w$ for the $-b$ and $\hat D_1$ views.
  - "Things to try" holds: three conditions for $0.163\le w<0.625$, and an empty band below $0.0039h$.
- **`band-slices`:**
  - $f_J(\tau)$ on 241 levels over $[2h/3,4h/3]$, with seven marked levels.
  - The disk radius is the maximum over the in-band level grid plus both ends.
  - $b$ on $\mu$ comes from `smoothedCoverage(law: "reference")`.
  - The readout checks $\mu(\mathcal B)=\int f_J$ with 24-node Gauss–Legendre.
  - The grid toggle adds $b$ and $\epsilon_B$.
  - It all matches the caption. The file's header comment still describes an older "zoom with inset" layout, but
    the caption is right.

### Findings

**B1 · minor · Card, Statement (ii).**
- **Evidence.** The Card writes $\sup_{|\tau-h|\le w}\lVert\bar g_\tau-\bar g_h\rVert$. The Textbook statement
  correctly restricts the sup to levels with $f_J(\tau)>0$, because $\bar g_\tau$ is undefined where
  $f_J(\tau)=0$ (F2).
- **Repair.** Add ", $f_J(\tau)>0$" under the sup in the Card.

**B2 · minor · Proof Step 13, and `#why` ("the integral version is proved in \ref{proof}").**
- **Evidence.** The route contract says of the integral averaging lemma: "Recall it and link to it; do not
  re-prove it" (`tool-arrows` `#lem-average-integral`). Step 13 re-proves it in full.
- **A mathematical caveat if it is replaced by a recall.** `tool-arrows`'s version assumes $v(\tau)$ continuous and
  bounded on all of $I$. Here $\bar g_\tau$ is defined only where $f_J>0$. It is bounded there by
  $\max\varsigma_\tau^2\lVert\hat g\rVert$ and continuous on that open set.
- **Repair.** Recall the lemma, applied on $\{\tau\in[h-w,h+w]:f_J(\tau)>0\}$ with the weight $p$, which vanishes
  elsewhere. Add that one-line hypothesis check, and point `#why` to `tool-arrows`.

**B3 · minor · After the proof: "If the radius has a continuous density on all of $(0,\infty)$, the restriction
$w\le h/3$ can be replaced by $w<h$ (audit F7)".**
- **Evidence.** The claim is fine, and safer than the audit's "dropped". But Steps 11 and 14 need the density
  **jointly** continuous in $(\theta,\hat x,\varsigma)$ for $\varsigma>0$, not only "a continuous density".
- **Repair.** Write "a density jointly continuous in $(\theta,\hat x,\varsigma)$ for every $\varsigma>0$", and keep
  $w<h$ so that every level stays positive.

**B4 · minor · `#non-example`, "the largest cost any start can have is $1.979$".**
- **Evidence.** $1.9790$ is the maximum over the 32 quadrature nodes. Over the continuous plant range it is $1.9802$,
  at $\theta=0.5$. The conclusion, far below $9.145$, is unaffected.
- **Repair.** Write "about $1.98$".

**B5 · minor · `#example`, "Refining the plant nodes and directions changes $\lVert b-\bar g_h\rVert$ by
$1.4\times10^{-13}$".**
- **Evidence.** `refine` with θ doubled changes it by $2.1\times10^{-13}$, and with directions doubled by
  $1.8\times10^{-13}$. The order of magnitude and the conclusion stand.
- **Repair.** Write "about $2\times10^{-13}$", or name the exact refinement used.

`t3-band` has no number that depends on $s_{\max}$.

---

## `t3-radius` (`7c5721ed…`; figures `phi-ray` and `radius-race` in `t3-radius.js`, `d7c5f54a…`; `quadratic-root` from `tool-taylor.js`)

### Checked scope: proofs

**Moves 1–2 and Steps 1–3.**
- The sandwich gives arm 1 a lower mass and arm 0 an upper mass.
- **Lemma 1, star shape.** Admissibility gives $y\ge\tfrac12\hat J>0$ on every ray of the support, so each
  certificate set meets each ray in $[0,r(y)]$.
- The polar formula holds for a general measurable $\nu_\theta$ by Tonelli (`tool-integrals`). The same argument
  covers the true unit cost, since $|z_i|\le e_i$, so $C(K+s\hat D_i)=\langle\varphi(\hat y_i)\rangle$.

**Derivatives.** I recomputed $\varphi'=-r^3f/(2h)$, $\varphi''=r^5(rf'+3f)/(4h^2)$ and
$\varphi'''=-r^7(r^2f''+9rf'+15f)/(8h^3)$, using $dr/dy=-r^3/(2h)$. So did the Rayleigh forms in $u=\beta/y$ with
$\beta=h/2$ (σ = 1), and the critical points:
- $3\pm\sqrt3$;
- the roots of $u^3-12u^2+36u-24$ (sum 12, product 24).

**Moves 3–5 and Step 5, Taylor bookkeeping.**
- The linear term is $s\omega a_i-s^2\omega k_i\mp\omega e_i$. The B7 attribution is right.
- The signs are right: arm 1 is bounded below at $y_1^+$ and arm 0 above at $y_0^-$. Both tail terms hurt, and
  $e_i\le s^3T_i\le s^2s_{\max}T_i$.
- The $\Xi_2$ formula is correct.

**Move 6 and Step 6.**
- $|d|\le s^2(|k_i|+s_{\max}T_i)$ and $|d|\le s(s_{\max}|k_i|+s_{\max}^2T_i)$.
- $(y-\hat J)^2-s^2a_i^2=d(d-2sa_i)$, which is at most $s^3\Lambda^{\rm sq}_i$ in absolute value. The product is
  exactly the report's $\varpi_i$.
- The $|R_3|$ bound uses $\Lambda_i^3$.
- The chain-rule check: $\tfrac12\varphi''a_i^2-\omega k_i$.
- $\chi_2$ (signed, exact) and $\Xi_3$ (three parts) are correct.

**Step 7, part (iv).** $|\Delta C-s\Delta\dot c+s^2\chi_2|\le s^3\Xi_3$ is proved correctly, so $-\chi_2$ is the
exact second-order coefficient (B8). The claim that $\chi_2$ cannot be improved is correct, as a lower bound on
$\Delta C$: $(\chi_2-c)\le s(M+\Xi_3)\to0$.

**Step 9, the root.**
- The product of the roots is $-\Delta\dot c/\Xi_3<0$.
- The edge cases $\Xi_3=0$ with $\chi_2>0$, and with $\chi_2\le0$ ($+\infty$), follow B9.
- The rationalized form is valid for both signs. It avoids cancellation only when $\chi_2\ge0$ (toolbox
  correction).

**Move 7 and Step 8, existence.**
- $\gamma_i$ and $T_i$ do not decrease, so $s\Lambda_i(s)$ is monotone and admissible radii form an interval from
  0 (B2).
- $\bar\Lambda$ at $s_{\max}=1$ and $\hat J_{\min}>0$ by compactness. The $\bar\Lambda=0$ case is handled.
- Berge gives continuity of $\bar\varphi_2$ and $\bar\varphi_3$.
- The order "choose $s_{\max}$, then the constants" is right.

**Statement and remarks.**
- **Hypotheses (B5):** a measurable direction law, a density defined for every $\hat x$ and jointly $C^2$ on the
  annulus, a start law independent of $K$.
- **Admissibility:** the Definition and Move 4 require it "for every plant $\theta$, every $\hat x$ in the support
  of $\nu_\theta$, and both arms". B5 allows the support.
- **$\Delta\dot c>0\Rightarrow f_J(h)>0$:** correct. $\omega=\bar\varsigma^2\cdot(\text{the nonnegative }f_J
  \text{ integrand})$, so $f_J(h)=0$ forces $\omega=0$ almost everywhere and $\dot c_i=0$.
- **"What the window is not for":** consistent with the toolbox correction. Rayleigh does not blow up, and the window
  serves positivity and the annulus assumption for general laws.
- **The $\eta$ generalization:** the annulus $[1/\sqrt{1+\eta},1/\sqrt{1-\eta}]$ is right.

**"Why the statement looks like this".** Each constant is traced to its move with no false motivation. The one
imprecision is R5.

### Checked scope: numbers and figures

**Numbers.** I recomputed every text number. In node mode (`admissibility: "nodes"`), each one reproduces to the
printed rounding. That covers:
- the ray at node 11, the window, the annulus and the 14% usage;
- the exact suprema ($0.41994$, $3.3458$);
- the s = 0.2 arm-1 and arm-0 bounds, and $0.005748$ against $0.005581$;
- every aggregate, $\Xi_2$, $\chi_2$, $\Xi_3$ and the 80% tail share;
- $s_\star$ by both forms;
- the four radiusCheck rows;
- the scans;
- every E1c number;
- the binding rays;
- balanced $s_{\max}$, and the grid-$\Phi$ path;
- the non-example at $s=0.8$ and $s=1$;
- the 20-seed conservatism figures (seeds $20261123+k$, the test's shape cycle);
- the archived-step claims: 0 of 57, 21, 35, the median 0.67 of the gap, and 70–100×.

The current engine (dense admissibility by default) changes every $s_{\max}$-dependent number: see R1. The rates,
$\chi_2$, $\mathcal K_i$, the certificate values, $s_{\rm cert}$ and $s_{\rm end}$ are unchanged.

**Figures.**
- **`radius-race`:**
  - The bounds are exactly the theorem's: `b2 = sΔċ − s²Ξ₂` and `b3 = sΔċ − s²χ₂ − s³Ξ₃`, with `cs` constants at
    $s_{\max}$.
  - They are solid for $s\le s_{\max}$ and dotted beyond.
  - The shading is $\min(s_{\max},s_\star)$.
  - "÷ s" divides every curve.
  - $s_\star$ is labelled "numerical".
  - The structural bound replaces $\Delta\dot c$ by `structural.cdotDiffLow`.
  - The disclosures for E1 and E1c are present.
  - The crossings are found by bisection on a ratio-1.06 grid. That is coarser than the engine's 1.03, but fine for
    E1 and E1c.
- **`phi-ray`:**
  - The Taylor bands are order 1 with $\pm\tfrac12\bar\varphi_2(y-\hat J)^2$ and order 2 with
    $\pm\tfrac16\bar\varphi_3|y-\hat J|^3$, drawn only on the window.
  - The reach is $s\Lambda_i(\max(s,s_{\max}))$, as the header says.
  - The per-ray bounds use $s_{\max}$.
  - The radius axis is linear, with the annulus ticks.
  - See R3 and R8 for its two problems.
- **Speed.** `constants` takes about 80 ms and `quadError` about 150 ms, once per example. That is acceptable.

### Findings

**R1 · moderate · $s_{\max}$ correction (landed) · `#example`, `#conservatism`, `#rigor`, `#non-examples`,
exercises, Card, `fig-root` caption.**

*Evidence.* The worked numbers are those of the node-only check: $s_{\max}=0.3135$ (E1) and $0.06317$ (E1c).
`constants()` now returns $0.30855$ and $0.058468$, and the live figures show these. The text contradicts its own
figures and the route contract ("Use these corrected values"). Each item below gives the lesson's value, then the
current engine value.

E1, one ray (node 11, $\hat x=(1,0)$):
- at $s_{\max}$: $\gamma$ $1.1805\to1.1792$, $T_0$ $0.1004\to0.0997$, $T_1$ $0.0848\to0.0844$;
- movement bounds: $\Lambda_1$ $1.1858\to1.1829$, $\Lambda_0$ $0.5674\to0.5664$;
- admissibility use $14\%\to13.5\%$;
- square corrections: $\Lambda^{\rm sq}_1$ $1.1974\to1.1946$, $\Lambda^{\rm sq}_0$ $0.1583\to0.1574$;
- s = 0.2, arm 1: second-order bracket $0.048446\to0.048351$, bound $0.621694\to0.621697$; $s^3$ error
  $0.020850\to0.020745$, third-order bound $0.622332\to0.622333$;
- s = 0.2, arm 0: upper bounds $0.616800\to0.616797$ and $0.616751$ (unchanged);
- the $\varphi(y)$ values and the certified difference $0.005748$ are unchanged.

E1, the whole law:
- $\mathcal T_0,\mathcal T_1$: $0.061055,0.016793\to0.060504,0.016657$;
- $\Phi_0,\Phi_1$: $0.014784,0.013171\to0.014275,0.013066$;
- $\Xi_2$ terms: $0.024406\to0.023808$ and $0.013978\to0.013671$, so $\Xi_2$ $0.050795\to0.049889$;
- $\Delta\dot c/\Xi_2$ $0.2200\to0.2240$;
- $\Xi_3$ terms: $0.077847+0.009938+0.010127\to0.077161+0.009686+0.009655$, so $\Xi_3$ $0.097913\to0.096501$; the
  tail is still 80%;
- $T_0$ at $\theta=0.5027$: $23.8\to23.6$;
- the square root: $0.067126\to0.066654$, and $4\Xi_3\Delta\dot c$ $0.0043763\to0.0043132$;
- $s_\star$ $0.2847\to0.2864$, the guarantee $0.2847\to0.2864$, and "$s_\star<s_{\max}=0.3135$" → $0.3085$.

E1, checks at four steps:

| Step | Second-order bound | Third-order bound |
|---|---|---|
| $s=0.1$ | $0.0006095\to0.0006185$ | $0.0009057\to0.0009071$ |
| $s=0.2$ | $0.0002030\to0.0002393$ | $0.0009963\to0.0010076$ |
| $s=s_\star$ ($0.28639$) | $-0.0009353\to-0.0008917$ | $0$ |
| $s=s_{\max}$ ($0.30855$) | $-0.0014895\to-0.0013018$ | $-0.0006326\to-0.0004704$ |

- The true and certificate columns change only at the moved steps $s_\star$ and $s_{\max}$: $0.0022536$ and
  $0.0021525$ at $s_\star$; $0.0023482$ and $0.0022207$ at $s_{\max}$.

E1, accuracy:
- `quadError` estimates: $\pm0.0007$, $\pm0.0011$, $\pm0.0037$, $\pm0.0013$ → $1.5\times10^{-6}$ ($\Xi_2$),
  $2.0\times10^{-6}$ ($\Xi_3$), $0$ ($s_{\max}$, the dense margin) and $2.4\times10^{-6}$ ($s_\star$).

E1c:
- $\mathcal T_0+\mathcal T_1$ $1.6299\to1.5980$; $\tfrac12(\Phi_0+\Phi_1)$ $0.14560\to0.14058$;
- at $s_{\max}=0.058468$: $\Xi_2$ terms $0.10295\to0.093431$, so $\Xi_2$ $0.28761\to0.27307$;
- $\Xi_3$ terms: $1.6299+0.27396+0.22256\to1.5980+0.25555+0.20512$, so $\Xi_3$ $2.1264\to2.0587$;
- $s_\star$ $0.2812\to0.2856$; the guarantee $0.0632\to0.0585$;
- the binding ray moves from node $\theta=0.2551$ at $106.9^\circ$ to $\theta=0.25$ (the lower end, not a node) at
  $105.38^\circ$, arm 0: $\hat J=1.5710$, $|a_0|=6.663$, $k_0=39.49$, $T_0=1305$, $\Lambda_0=13.43$, tail term
  $4.46$;
- at $s=0.03$: bounds $0.0050691,0.0052402\to0.0050822,0.0052420$;
- at $s=s_{\max}$: true $0.010280$, certificate $0.010200$, bounds $0.0094504$ and $0.0098571$ (was $0.011099$,
  $0.010997$, $0.010071$, $0.010548$ at $0.06317$).

Conservatism:
- E1: $s_\star/s_{\rm cert}$ $0.390\to0.393$, $s_\star/s_{\rm end}$ $0.292\to0.294$;
- E1c: $s_\star/s_{\rm cert}$ $0.402\to0.408$; the guarantee as a share of $s_{\rm cert}$ $0.090\to0.084$, of
  $s_{\rm end}$ $0.0028\to0.0026$ ($0.00255$);
- the 20 seeded families: $s_\star/s_{\rm cert}$ range $0.15$–$0.28\to0.15$–$0.29$, and the top of the
  $s_\star/s_{\rm end}$ range $5.1\%\to5.2\%$; the medians are unchanged;
- "from $0.02\%$ to $29\%$" holds.

Exercises:
- "E1's radius by hand": new inputs $\Xi_3=0.096501$ and $\Xi_2=0.049889$; new answers $0.2864$ and $0.2240$, and
  third-order bound $0.0010076$ at $s=0.2$;
- "The ray that sets $s_{\max}$": see R3;
- "balanced": $0.29195$ is unchanged, but the gain is now $1.9\%$ over $0.28639$, not $2.6\%$ over $0.28467$;
- "Which inequality certifies more?": E1c $\Delta\dot c/\Xi_2$ $0.6175\to0.6504$, $s_\star$ $0.2812\to0.2856$,
  $s_{\max}$ $0.0632\to0.0585$;
- "One more numerical path": grid $s_\star$ $0.28455\to0.28627$ against exact $0.28639$.

Elsewhere:
- **Non-example:** "at $s=s_{\max}=0.3135$, just beyond $s_\star=0.2847$" → $0.3085$ and $0.2864$, bounds
  $-0.0013018$ and $-0.0004704$, certificate $0.0022207$, truth $0.0023482$.
- **Card:** $\Xi_3=0.0979\to0.0965$, $s_{\max}=0.3135\to0.3085$, $s_\star=0.2847\to0.2864$, and E1c
  $0.0632\to0.0585$.
- **`fig-root` caption:** $\Xi_3=0.0979\to0.0965$. Better: embed `{{quadratic-root e1}}`, which reads the engine
  live (`tool-taylor.js` l. 213–231).
- **`#conservatism` "Where the slack is" (2):** $9.86\times10^{-4}$ and $2.57\times10^{-3}$ are `t3-intervals`'
  numbers at the old $s_{\max}$. Quote them as updated there.

*Repair.* Recompute the whole worked example, the E1c block, the exercises, the Card and the captions from
`constants()` with its default (dense) admissibility. Alternatively, keep node-mode values only where they are
explicitly labelled "for the 32 × 128 quadrature law" and paired with the continuous-law values.

The numbers are correct for the quadrature law, and `#rigor` already discloses the continuous-law radii. That is why
R1 is moderate, not critical.

**R2 · moderate · $s_{\max}$ correction (landed) · `#rigor`, "Estimates for the continuous law", and `#example`,
"Accuracy".**

*Evidence.* These paragraphs describe the old engine as current, and several claims are now false:
- "Admissibility in particular is checked only at the nodes." `constants()` now also runs a dense check: θ on a
  uniform grid that includes both ends, dense directions, golden-section refinement, grid doubling until stable, and
  a margin. `rigorDetail.admissibility` says so.
- "(This check was run for this station; it is not in the notes or the audit.)" It is now the engine's method, and
  `REPRODUCED.md` records it.
- The Accuracy paragraph's $\pm0.0037$ for $s_{\max}$ and $\pm0.0013$ for $s_\star$, the latter "shown too small".
  These were node-mode estimates. The current estimates are $0$ (the dense margin) and $2.4\times10^{-6}$.
- "On the dense law the guarantee is $0.2858$." I reproduce this only with **trapezoid** weights on 201 equally
  spaced plants × 512 directions ($0.28585$). The engine's continuous-law estimate is $0.2864$, from 32-node
  Gauss–Legendre aggregates at the dense $s_{\max}$. The unstated weights make the number unreproducible from the
  text.
- "$0.0049$ lower": $0.313515-0.308548=0.00497$, which rounds to $0.0050$.

*Repair.* Rewrite the paragraph as a record:
- the node-only check gave $0.3135$ and $0.0632$, and missed the end plants;
- the engine now checks a dense law that includes both ends of $\Theta$ (numerical: two levels agree and the margin
  is 0) and takes the minimum with the node radius, giving $0.3085$ and $0.0585$;
- the dense check is still an estimate, not a bound, so a rigorous continuous-law radius needs cells in θ.

Keep the key lesson: the quadrature-law radius is exact for the quadrature law, and the continuous law needs the
ends. Replace the Accuracy figures with the current `quadError`. Cite `REPRODUCED.md`, "Correction, 2026-11-24".

**R3 · moderate · figure `phi-ray` ("the ray that sets $s_{\max}$") and the exercise "The ray that sets
$s_{\max}$".**

*Evidence.*
- `bindingRay(d)` maximizes $s_{\max}\Lambda_i/(\hat J/2)$ over the **quadrature pairs only**. With the corrected
  $s_{\max}$, the binding ray is the end plant, which is not a pair: $\theta=0.5$ at $102.59^\circ$ (E1) and
  $\theta=0.25$ at $105.38^\circ$ (E1c).
- The button now selects node $\theta=0.5027$ at $101.25^\circ$, and the readout prints "the ray that sets
  $s_{\max}$ … has ratio 0.9540" (E1c: $0.8572$). The ratio contradicts the label.
- The caption's "Push $s$ past $s_{\max}$ and press 'the ray that sets $s_{\max}$': the bar turns red when it leaves
  the window, which is where the theorem stops" fails on that ray. For E1 the bar stays inside the window for
  $s\in(0.3085,\ \approx0.3135)$.
- The exercise's data are node-mode: $\theta=0.5027$, $101.25^\circ$, $\hat J=1.9719$, $T_0=23.81$ and
  $s_{\max}\Lambda_0=\tfrac12\hat J$ at $0.3135$. At the current $s_{\max}$ that ray no longer uses all of its
  margin.

*Repair.*
- **Figure.** Take the binding $(\theta,\hat x,i)$ from `cs.admissibility.levels.at(-1).binding`. Compute its
  $\hat J$, $a_i$, $k_i$ and $T_i$ with `intervals()` at that θ, as `unit()` and `tailAt()` already do. The ray is
  off the quadrature law, so the node and direction sliders cannot reach it; label it so. Otherwise, rename the
  button "the tightest quadrature ray" and print its ratio.
- **Exercise.** Use the current binding ray:
  - E1: $\theta=0.5$, $102.59^\circ$, arm 0, $\hat J=1.9467$, $a_0=0.6565$, $k_0=0.3656$, $T_0=25.06$.
  - Then $\Lambda_0=3.1547$ and $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$.
  - The tail term $2.385$ is $76\%$ of $\Lambda_0$.

**R4 · minor · figure `radius-race`, readout "s_max = … (admissible for the 32 × 128 quadrature law; refinement
estimate ±…)".**
- **Evidence.** With the default engine, $s_{\max}$ is the minimum of the node radius and the dense-law radius, and
  `quadError.sMax` is $0$. The label understates what was checked, and "±0" invites a reading as exact.
- **Repair.** Write "admissible at every quadrature pair and on a dense law including both ends of Θ (numerical)".
  Show the dense margin rather than "±0".

**R5 · minor · `#why`, Move 5: "So targeting wins for $s<\Delta\dot c/\Xi_2$ (if $\Xi_2>0$)".**
- **Evidence.** It omits $s\le s_{\max}$, the range of validity of the bound. Part (ii) states it correctly.
- **Repair.** Write "for $0<s\le s_{\max}$ with $s<\Delta\dot c/\Xi_2$ (every $s\le s_{\max}$ if $\Xi_2\le0$)".

**R6 · minor · `#conservatism`, "From the notes": "That share excluded the 41 of 187 families whose advantage
outlasted the scan".**
- **Evidence.** Per B3, the exclusion applies to the notes' $n=2$ figure ($0.014$). The $n=3$ figure ($0.009$) has
  no stated censoring count.
- **Repair.** Write "The $n=2$ share excluded 41 of 187 families…".

**R7 · minor · `#figure` caption of `fig-root`.**
- **Evidence.** The caption hard-codes E1's cubic while the figure starts from the toolbox defaults. The numbers go
  stale under any engine change (R1).
- **Repair.** Use `{{quadratic-root e1}}`, and say "the sliders start at E1's engine values".

**R8 · minor · `phi-ray` caption and readout: "$y^+$ (large), the true unit cost (filled) and $y^-$ (dashed)".**
- **Evidence.** In the code the $y^-$ ring is the larger one (`r = 8.5`, dashed), against `6.5` for $y^+$.
- **Repair.** Write "$y^+$ (solid ring), the true unit cost (filled dot), $y^-$ (larger dashed ring)".

Two quoted ranges are imprecise but match the route contract and B3, so I raise no finding on them:
- "a fifth to a quarter", against the audit's 0.24–0.29;
- "1.7–5.8%", which mixes B3's two columns.

---

## Numbers recomputed

The engine is `6729873d…`, final quadrature 32 × 128. "Old" means node-only admissibility, which reproduces
`pinned.json`. A ✓ marks agreement to the lesson's rounding. "R1" marks a value that changed under the landed
$s_{\max}$ correction.

### `t3-arms`

| Quantity | Lesson | Recomputed | |
|---|---|---|---|
| E4 costs, gradients, $q$, $D_1$ | 1.25, ±1, (0.25, 0.75), 0.5 | same; `arms()` | ✓ |
| E4 $F_q(K^+)$, new costs | 1.19; 1.49, 1.09 | same | ✓ |
| Rayleigh quartiles | 0.7585, 1.177, 1.665 | 0.75853, 1.17741, 1.66511 | ✓ |
| accepted / grid coverage / $C(K)$ | 41, 0.7593, 0.7000 | 41, 0.759259, 0.700000 | ✓ |
| band window | [9.145, 11.177] | [9.14509, 11.17733] | ✓ |
| band costs | 9.506, 10.006, 10.786, 10.201, 9.155, 10.324 | same | ✓ |
| band gradients (6 × 2) | e.g. [1.35682 −0.69016] | same, all 12 entries | ✓ |
| rejected per plant | 3, 3, 7 | 3, 3, 7 | ✓ |
| nearest grid distances | 0.040, 0.155, 0.163 | 0.03982, 0.15533, 0.16320 | ✓ |
| $b$, $\lVert b\rVert$ | [1.1792 −0.6956], 1.3691 | [1.179236 −0.695608], 1.369112 | ✓ |
| weights under $q$ | 0.12963, 0.00463, 0.7778 | 0.129630, 0.004630, 0.777778 | ✓ |
| $F_{q_{\rm base}}$, $F_{q_{\rm tar}}$, $F_q$ | 7.378, 9.996, 9.342 | 7.37775, 9.99629, 9.34165 | ✓ |
| $D_0$, $\lVert D_0\rVert$ | [−0.9313 −0.5677], 1.0907 | [−0.931293 −0.567675], 1.090670 | ✓ |
| $D_1$, $\lVert D_1\rVert$ | [−1.1172 0.3798], 1.1800 | [−1.117250 0.379787], 1.180036 | ✓ |
| finite difference of $-\nabla F_q$ | [−1.11725 0.37979] | [−1.117250 0.379787] | ✓ |
| $\hat D_0$, $\hat D_1$, angle | [−0.8539 −0.5205], [−0.9468 0.3218], 50.1° | same, 50.139° | ✓ |
| guard radius, binding plant, margin, $|\lambda|$ on rim | 0.0463, θ = 0.5, 0.3909, 0.855 | 0.046305, 0.5, 0.390915, 0.8547 (independent, scipy) | ✓ |
| at $s=0.0463$: band, grid, coverage changes | 0.0294/0.0605, 0.0494/0.0314, 0.00121/0.00170 | same | ✓ |
| $\dot c_0$, $\dot c_1$, ratio | 0.02642, 0.03759, 1.42 | 0.026420, 0.037594, 1.4229 | ✓ |
| $s_0$ (exercise) | 0.0659 | 0.06587 | ✓ |
| $\lambda=0.5$: $D_1$, angle | [−1.05526 0.06397], 34.8° | same, 34.833° | ✓ |
| single-condition band $b$ | [0.8230 −0.1522] | [0.822967 −0.152250] | ✓ |

### `t3-band`

| Quantity | Lesson | Recomputed | |
|---|---|---|---|
| $f_J(h)$, $\bar g_h$ | 0.03234, [1.1308 −0.2855] | 0.0323384, [1.130826 −0.285470] | ✓ |
| $\nabla C$ | [−0.036569 0.0092316] | [−0.0365690 0.0092316] | ✓ |
| angle between $-b$ and $-\bar g_h$ | 16.4° | 16.368° | ✓ |
| (i) factor at E1's $w$, $\nabla C_w$, finite difference | 0.054674, [−0.06447 0.03803], [−0.064474 0.038032] | same | ✓ |
| (i) $C_w(K)$ | 0.76828 | 0.76828 | ✓ |
| (i) $w=0.1$, 0.25, 0.5, 2, 3: counts and $\nabla C_w$ | 1, 3, 3, 10, 12; e.g. [−0.14148 0.08796] | same; finite differences agree to 6 digits | ✓ |
| (ii) $\mu(\mathcal B)/(2w)$ at six widths | 0.032339 … 0.033446 | 0.032339, 0.032344, 0.032363, 0.032436, 0.032732, 0.033446 | ✓ |
| (ii) distance at six widths | 5.35e−5 … 5.86e−2 | 5.346e−5, 3.341e−4, 1.336e−3, 5.339e−3, 2.128e−2, 5.861e−2 | ✓ |
| (ii) sup bound, 201 levels | 0.0137 … 0.467 | 0.0137, 0.0343, 0.0688, 0.138, 0.278, 0.467 | ✓ |
| grid $\epsilon_B$ at six widths | 0.335, 0.526, 0.526, 0.413, 0.150, 1.193 | same | ✓ |
| $b$ on $\mu$ at E1's $w$ | [1.12571 −0.28394] | [1.12571 −0.28394] | ✓ |
| $\mu(\mathcal B)$, $\int f_J$ | 0.065919 | 0.0659185 (both) | ✓ |
| refinement change of the distance | 1.4e−13 | 2.1e−13 (θ), 1.8e−13 (directions) | B5 |
| ratio of grid $\epsilon_B$ to distance on $\mu$ | about 77 | 77.4 | ✓ |
| $\bar g_{h\mp w}-\bar g_h$; $0.1\bar g_h$ | [−0.131 0.038], [0.133 −0.038]; [0.113 −0.029] | [−0.1306 0.0377], [0.1328 −0.0380]; [0.11308 −0.02855] | ✓ |
| mean level under $p$ | h − 0.042 | h − 0.04230 | ✓ |
| $h'=h+3$: $\bar g_{h'}$, distance; $b$ at $w=0.1$ | [1.5280 −0.3974], 0.413; same | [1.52802 −0.39739], 0.4127; [1.52797 −0.39737], 0.4126 | ✓ |
| θ = 1 rays: $\hat J$ | 5.4025, 2.2657 | 5.40250, 2.26572 | ✓ |
| θ = 1 rays: windows | [1.3011, 1.4384], [2.0091, 2.2211] | same | ✓ |
| θ = 1 rays: masses | 0.0736, 0.0480 | 0.07355, 0.04803 | ✓ |
| ray exercise: $\bar\varsigma$, cost density, mass | 1.3714, 0.03614, 0.0736 | 1.37144, 0.036137, 0.073548 | ✓ |
| largest cost, disk of radius 0.5 | 1.979 | 1.9790 (nodes), 1.9802 (continuous θ) | B4 |

### `t3-radius`

| Quantity | Lesson | Old (nodes) | Current engine | |
|---|---|---|---|---|
| node 11 θ, $\hat J$, $\bar\varsigma$, $\omega$ | 0.9931, 5.3983, 1.3720, 0.06802 | same | same | ✓ |
| $a_0$, $a_1$, $k_0$, $k_1$ | 0.5218, 1.0152, 0.1138, 0.5174 | same | same | ✓ |
| $\gamma$, $T_0$, $T_1$ | 1.1805, 0.1004, 0.0848 | same | 1.1792, 0.0997, 0.0844 | R1 |
| $\Lambda_1$, $\Lambda_0$ | 1.1858, 0.5674 | same | 1.1829, 0.5664 | R1 |
| $\Lambda^{\rm sq}_1$, $\Lambda^{\rm sq}_0$ | 1.1974, 0.1583 | same | 1.1946, 0.1574 | R1 |
| $u_0$, $\varphi''(\hat J)$, $\bar\varphi_2$, $\bar\varphi_3$ | 0.9411, 0.01334, 0.01627, 0.02551 | same | same | ✓ |
| suprema 0.41994, 3.3458, 0.3793, 0.2176 | as stated | same (by hand) | same | ✓ |
| $s=0.2$: $y_1^\pm$, true | 5.21622, 5.21583, 5.21572 | same | same | ✓ |
| $s=0.2$: $\varphi(y_1^+)$, true, $\varphi(y_1^-)$ | 0.622431, 0.622458, 0.622466 | same | same | ✓ |
| $s=0.2$, arm 1: bounds (2nd, 3rd) | 0.621694, 0.622332 | same | 0.621697, 0.622333 | R1 |
| $s=0.2$, arm 0: $\varphi(y_0^-)$; bounds (2nd, 3rd) | 0.616683; 0.616800, 0.616751 | same | 0.616683; 0.616797, 0.616751 | R1 |
| $s=0.2$: certified, kept by 3rd order | 0.005748, 0.005581 | same | 0.005748, 0.005582 | R1 (last digit) |
| $\dot c_0$, $\dot c_1$, $\Delta\dot c$ | 0.026420, 0.037594, 0.011174 | same | same | ✓ |
| $\mathcal K_0$, $\mathcal K_1$ | 0.008126, 0.020537 | same | same | ✓ |
| $\mathcal T_0$, $\mathcal T_1$ | 0.061055, 0.016793 | same | 0.060504, 0.016657 | R1 |
| $\Phi_0$, $\Phi_1$ | 0.014784, 0.013171 | same | 0.014275, 0.013066 | R1 |
| $\Xi_2$; $\Delta\dot c/\Xi_2$ | 0.050795; 0.2200 | same | 0.049889; 0.2240 | R1 |
| $\langle\varphi''a_1^2\rangle$, $\langle\varphi''a_0^2\rangle$, $\chi_2$ | 0.004985, 0.002925, 0.011380 | same | same | ✓ |
| $\Xi_3$ terms; $\Xi_3$; tail share | 0.077847 + 0.009938 + 0.010127; 0.097913; 80% | same | 0.077161 + 0.009686 + 0.009655; 0.096501; 80.0% | R1 |
| $T_0$ at θ = 0.5027 | 23.8 | 23.81 | 23.59 | R1 |
| $s_\star$; guarantee | 0.2847; 0.2847 | 0.28467 | 0.28639; 0.28639 | R1 |
| $s_{\max}$ | 0.3135 | 0.313515 | 0.308548 | R1 |
| radiusCheck true/certificate at $s=0.1$, $0.2$ | 0.0010029/0.0009989, 0.0017747/0.0017415 | same | same | ✓ |
| radiusCheck bounds at $s=0.1$, $0.2$ | 0.0006095/0.0009057, 0.0002030/0.0009963 | same | 0.0006185/0.0009071, 0.0002393/0.0010076 | R1 |
| radiusCheck at $s_\star$ | 0.0022457/0.0021466/−0.0009353/0 | same | 0.0022536/0.0021525/−0.0008917/0 | R1 |
| radiusCheck at $s_{\max}$ | 0.0023679/0.0022339/−0.0014895/−0.0006326 | same | 0.0023482/0.0022207/−0.0013018/−0.0004704 | R1 |
| $s_{\rm cert}$, $s_{\rm end}$ (E1) | 0.7296, 0.9746 | 0.729554, 0.974562 | same | ✓ |
| `quadError`: $\dot c_i$, $\chi_2$ | about 1e−16 | 2–8e−16 | same | ✓ |
| `quadError`: $\Xi_2$, $\Xi_3$, $s_{\max}$, $s_\star$ | 7e−4, 1.1e−3, 3.7e−3, 1.3e−3 | 6.8e−4, 1.06e−3, 3.71e−3, 1.29e−3 | 1.5e−6, 2.0e−6, 0, 2.4e−6 | R2 |
| E1c $\dot c_0$, $\dot c_1$, $\Delta\dot c$ | −0.091130, 0.086470, 0.17760 | same | same | ✓ |
| E1c $\mathcal K_1-\mathcal K_0$, $\chi_2$ | 0.039060, 0.033718 | same | same | ✓ |
| E1c $\mathcal T_0+\mathcal T_1$, $\tfrac12\sum\Phi$ | 1.6299, 0.14560 | same | 1.5980, 0.14058 | R1 |
| E1c $\Xi_2$, $\Xi_3$, $s_\star$ | 0.28761, 2.1264, 0.2812 | same | 0.27307, 2.0587, 0.28564 | R1 |
| E1c $s_{\max}$; guarantee | 0.06317; 0.0632 | 0.063166 | 0.058468; 0.0585 | R1 |
| E1c binding ray | θ 0.2551, 106.9°, $|a_0|$ 5.40, $k_0$ 30.3, $T_0$ 1064, $\Lambda_0$ 11.56, tail 4.25 | same | θ 0.25, 105.38°, 6.663, 39.49, 1305, 13.43, 4.46 | R1 |
| E1c rows at $s=0.03$ | 0.0052992/0.0052883/0.0050691/0.0052402 | same | …/0.0050822/0.0052420 | R1 |
| E1c rows at $s_{\max}$ | 0.011099/0.010997/0.010071/0.010548 | same | 0.010280/0.010200/0.0094504/0.0098571 | R1 |
| E1c $s_{\rm cert}$, $s_{\rm end}$ | 0.6997, 22.90 | 0.69973, 22.896 | same | ✓ |
| E1c $\Delta\dot c/\Xi_2$ | 0.6175 | 0.61750 | 0.65039 | R1 |
| E1 binding ray (exercise) | θ 0.5027, 101.25°, $\hat J$ 1.9719, $a_0$ 0.6865, $k_0$ 0.3762, $T_0$ 23.81, $\Lambda_0$ 3.1448 | same | θ 0.5, 102.59°, 1.9467, 0.6565, 0.3656, 25.06, 3.1547 | R3 |
| balanced $s_{\max}$, gain | 0.29195, 2.6% | 0.29195, 2.56% | 0.29195, 1.94% | R1 |
| grid-$\Phi$ $s_\star$ | 0.28455 vs 0.28467 | same | 0.28627 vs 0.28639 | R1 |
| dense law: $s_{\max}$, guarantee | 0.3085, 0.2858 | 0.308548; 0.28585 (201-point **trapezoid** × 512) | engine 0.28639 | R2 |
| ratios, E1 | 0.390, 0.292 | 0.3902, 0.2921 | 0.3926, 0.2939 | R1 |
| ratios, E1c | 0.402; 0.090, 0.0028 | 0.4018; 0.0903, 0.00276 | 0.4082; 0.0836, 0.00255 | R1 |
| seeded: number with $\Delta\dot c>0$; $s_{\max}$ binds | 10; none | 10; 0 | 10; 0 | ✓ |
| seeded: $s_\star/s_{\rm cert}$ median, quartiles | 0.21, 0.18/0.23 | 0.2076, 0.177/0.225 | 0.2083, 0.177/0.226 | ✓ |
| seeded: $s_\star/s_{\rm cert}$ range | 0.15–0.28 | 0.153–0.284 | 0.153–0.286 | R1 |
| seeded: $s_\star/s_{\rm end}$ range, censored count | 0.02%–5.1%, 1 censored | 0.0197%–5.14%, 1 | 0.0199%–5.15% | R1 (top) |
| seeded: $s_\star/s_{\rm end}$ medians | 0.49% (9), 0.34% (10) | 0.492%, 0.344% | 0.493%, 0.344% | ✓ |
| seeded: $s_{\rm cert}/s_{\rm end}$ median | 0.022 | 0.0222 | 0.0222 | ✓ |
| non-example at $s=0.8$, $1$ | cert −0.0011539, true +0.0015457; true −0.000275 | same | same | ✓ |
| archived steps (circle note) | 0/57, 21, 35, median 0.67 of the gap, 70–100× | same (circle note l. 309–322; explicit-radius note §4) | — | ✓ |

## Items outside my files (for the coordinator)

- **`t3-intervals`.** It quotes $s_{\max}=0.3135$ in several places: $T_1$ values, the worked ray at $s_{\max}$,
  $9.86\times10^{-4}$ and $2.57\times10^{-3}$, and the whole-law $0.002234$ against $0.002368$. `t3-radius` R1 cites
  those numbers, so the two lessons should be updated together.
- **`lab/API.md`.** The "pinned examples" table and the "Accuracy labels" bullet ("the admissibility condition is
  checked only at the quadrature pairs") predated round 3 when I read them. The file changed on disk during the
  review, and I did not re-check it.

---

## Recheck 1 (assignment M4-b, 24 November 2026): `t3-radius` round 2

**Scope.** I rechecked the current `t3-radius.md` and `t3-radius.js` against R1–R8, read their new material,
including the embedded `{{quadratic-root e1}}`, and recomputed with the current engine. I read the writer's note
`review/handoffs/W4-R.md`, "Round 2". The misrouted message "W5-S: s_max correction landed" is ignored, as the
coordinator instructed.

**Hashes rechecked:**

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-radius.md` | `eaeb0f06d0d1cc54ab1da3495e9cf356f3ad2ec292d92ce8d4d5327da6111d3c` |
| `figures/t3-radius.js` | `68ac6dad43fe1e7065f43b9e3402ec0d0fc5ef2b3091e229bd6fc92ae382a0bd` |
| `figures/tool-taylor.js` (`quadratic-root e1`) | `c8caf0af91f77072cd6af0c9714741471927d3dbeb4414ba919704a9a83199cd` |
| `lab/coverage.js` (engine) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| `examples/REPRODUCED.md` | `5c280208b8aabdb3ee2b866806efa478db8e89769b1e409be0e3115e0bfa3706` |

These hashes match the writer's round-2 table.

**Outside this recheck:**
- `t3-band.md` has changed since my review: it is now `03946b0a…`, against `96f2194e…` reviewed. I have not
  rechecked it.
- `t3-arms.md`, `t3-arms.js` and `t3-band.js` are unchanged.

**Method.**
- **Text.** I compared every text number with the current engine (`constants()` with default dense admissibility,
  `radiusCheck`, `scan` with cap $100(\lVert K\rVert_F+1)$, and `quadError`).
- **Figure helpers.** I loaded `t3-radius.js` headless in Node and called its own helpers (`RL.toolbox.radius`:
  `example`, `ray`, `bindingRay`) against the engine.
- **Embedded root figure.** I read the e1 code path of `tool-taylor.js`.
- **Proofs.** The Definition, the Theorem (i)–(v), the remark on F2 and the proof (Steps 1–9) are unchanged from the
  reviewed revision. My first-round verdict on them stands.

### Disposition of the first-round findings

| Finding | Status | Evidence |
|---|---|---|
| **R1** (moderate): old node-only numbers | **resolved** | See "R1 in detail" below. Two last-digit items remain (N1). |
| **R2** (moderate): rigour section described the old engine | **resolved** | See "R2 in detail" below. |
| **R3** (moderate): `phi-ray` binding ray | **resolved** | See "R3 in detail" below. |
| **R4** (minor): `radius-race` $s_{\max}$ label | **resolved** | See "R4–R8 in detail" below. |
| **R5** (minor): Move 5 omitted $s\le s_{\max}$ | **resolved** | See "R4–R8 in detail" below. |
| **R6** (minor): censoring scope | **resolved** | See "R4–R8 in detail" below. |
| **R7** (minor): `fig-root` hard-coded E1 numbers | **resolved** | See "R4–R8 in detail" below. One new figure point (N2). |
| **R8** (minor): ring sizes | **resolved** | See "R4–R8 in detail" below. |

**R1 in detail.** Every number I listed now matches the engine to its printed rounding:
- the worked ray: $\gamma=1.1792$, $T_i=0.0997$ and $0.0844$, $\Lambda_i=1.1829$ and $0.5664$, $\Lambda^{\rm sq}_i=1.1946$ and
  $0.1574$, $13.5\%$, and the bounds $0.621697$, $0.622333$, $0.616797$, $0.616751$;
- $\mathcal T_i$, $\Phi_i$, $\Xi_2=0.04989$, $\Xi_3=0.09650$ (tail $80\%$), $s_\star=0.2864$ and $\Delta\dot c/\Xi_2=0.2240$;
- the four `radiusCheck` rows;
- the `quadError` estimates;
- E1c: $\Xi_2=0.27307$, $\Xi_3=2.0587$, $s_\star=0.2856$, guarantee $0.0585$, the binding ray, and both rows;
- the conservatism ratios ($0.393$, $0.294$, $0.408$, $0.084$, $0.0026$);
- the seeded ranges ($0.29$, $5.2\%$);
- the non-example, the exercises and the Card.

The writer prints the certified ray difference as $0.005747$. That is right: $0.62243070-0.61668322=0.00574748$. My
$0.005748$ came from subtracting rounded values, so I withdraw it.

**R2 in detail.**
- **The new subsection "How $s_{\max}$ is obtained"** matches the engine: the minimum of the node radius ($0.3135$,
  $0.0632$) and the dense radius ($0.3085$, $0.0585$), with both ends of Θ, golden-section refinement, doubling to
  $10^{-4}$, and two agreeing levels. The binding rays are E1 $\theta=0.5$ at $102.59^\circ$ and E1c $\theta=0.25$ at
  $105.38^\circ$, arm 0. The check is labelled numerical, and the text says a rigorous route needs cells in θ.
- **"A correction, credited"** is accurate and cites `REPRODUCED.md`.
- **The trapezoid figure $0.2858$ and "0.0049" are gone.**
- **Accuracy** is now $1.5\times10^{-6}$, $2.0\times10^{-6}$ and $2.4\times10^{-6}$, and E1c's $s_\star$ estimate is $1.1\times10^{-5}$.

**R3 in detail.**
- **The binding ray.** `bindingRay()` takes `cs.admissibility.levels.at(-1).binding` whenever the dense radius does
  not exceed the node radius. Headless, it returns E1 $\theta=0.5$, $102.59^\circ$, arm 0, ratio $1.0000$, and E1c
  $\theta=0.25$, $105.38^\circ$, ratio $1.0000$.
- **Rays from primitives.** `ray()` now builds each ray from `intervals()`, `phi()` and `radial.phiBounds()`. At 25
  sampled node pairs it equals `perPair` to $\le7.6\times10^{-15}$ (relative).
- **The red bar.** On the binding ray the reach is exactly $\tfrac12\hat J$ at $s_{\max}$, and $1.006\times$ (E1) or
  $1.004\times$ (E1c) at $1.002\,s_{\max}$. So the caption's "the bar turns red past $s_{\max}$" now holds.
- **The readout and caption** say the ray lies at an end of Θ, between nodes.
- **The exercise** now uses this ray. See N1 for one hand-arithmetic slip.

**R4–R8 in detail.**
- **R4.** The readout now reads "$s_{\max}$ = min(node radius at the 32 × 128 pairs, dense radius …; numerical,
  dense margin 0)". The E1c margin of $6.9\times10^{-18}$ prints as 0, correctly. There is no "±0".
- **R5.** l. 119: "for $0<s\le s_{\max}$ with $s<\Delta\dot c/\Xi_2$ (for every $s\le s_{\max}$ if $\Xi_2\le0$)".
- **R6.** l. 399: "The $n=2$ share excluded 41 of 187 … no censoring count for $n=3$".
- **R7.** It is now `{{quadratic-root e1}}`. The code reads $\Delta\dot c$, $\chi_2$, $\Xi_3$, $s_{\max}$ and $s_\star$
  from `constants()` (default, dense) and prints them with six decimals ($0.011174$, $0.011380$, $0.096501$). The
  caption no longer hard-codes numbers.
- **R8.** Fixed in the caption (l. 102) and the readout ("solid ring, filled dot, larger dashed ring").

### New findings

**N1 · minor · last-digit slips in two hand computations.**
- **"The radius" (l. 344) and the exercise "E1's radius by hand".**
  - The text prints $4\Xi_3\Delta\dot c=0.0043131$ and, in the exercise, $\sqrt{0.0044426}$. The engine gives
    $0.00431325$, and $\chi_2^2+4\Xi_3\Delta\dot c=0.00444276$.
  - $\sqrt{0.0044426}=0.066653$, so the printed intermediate does not reproduce the printed root $0.066654$, although
    the root and $s_\star=0.2864$ are right.
  - **Repair:** print $0.0043133$ and $\sqrt{0.0044428}$.
- **The exercise "The ray that sets $s_{\max}$".**
  - It gives $s_{\max}=0.3085$ and $T_0=25.06$, then writes $0.3085^2\times25.06=2.3853$ and $\Lambda_0=3.1546$.
  - With the printed inputs the term is $2.3850$, so $\Lambda_0=3.1543$, and $s_{\max}\Lambda_0=0.9731$ against
    $\tfrac12\hat J=0.9734$. A reader working by hand will not close the equality the exercise asks for.
  - The engine gives $\Lambda_0=3.15466$, which rounds to $3.1547$, not $3.1546$.
  - **Repair:** give $s_{\max}=0.30855$ and $T_0=25.055$ in the question, and print $\Lambda_0=3.1547$ and
    $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$.

**N2 · minor · embedded `{{quadratic-root e1}}` (owned by `tool-taylor.js`), the shaded range.**
- **Evidence.** In e1 mode the figure marks $s_{\max}$, and its code comment calls the shading "the guaranteed range".
  But it shades $0<s<\min(s_{\rm plot},s_\star)$, not $\min(s_{\max},s_\star)$. At the engine values this makes no
  difference, since $s_\star=0.2864<s_{\max}=0.3085$. If a reader lowers $\Xi_3$ with the slider, the shading extends
  past the $s_{\max}$ marker, beyond the theorem's range.
- **What already holds.** The readout's sentence "The guarantee covers $0<s<\min(s_{\max},s_\star)$" uses the engine
  values and is correct. The station caption only says that the bound is positive up to $s_\star$, which is also
  correct.
- **Repair.** In e1 mode, either shade to $\min(s_{\max},s_\star)$, or relabel the shading as "where the bound is
  positive". This is for `tool-taylor`'s owner.

**N3 · minor · l. 318, "$s_{\max}=0.3085$, the engine's largest radius that is admissible over all of $\Theta$, ends
included".**
- **Evidence.** This states admissibility over all of Θ as a fact. The dense check behind it is numerical, as
  `#rigor` and the Card say ("numerical check"): a grid with refinement, which could in principle miss a binding ray.
- **Repair.** Write "…admissible over all of Θ according to the engine's dense numerical check (\ref{rigor})".

### Verdict of the recheck

R1–R3 are resolved, so no moderate or critical finding remains in `t3-radius` as of `eaeb0f06` and `68ac6dad`. All
five first-round minor findings are resolved. Three new minor findings are open: N1 and N3 in the lesson, and N2 in
the embedded `tool-taylor` figure.

---

## Recheck 2 (assignment M4-c, 24 November 2026): `t3-arms` and `t3-band` patch round 1; `t3-radius` round 3

**Scope:**
- my eight first-round minor findings on `t3-arms` and `t3-band` (A1–A3, B1–B5);
- the new material in both lessons: Step 13's recall of `tool-arrows`' integral averaging lemma, the shifted band at
  $h'=h+2$, the flow notes for the new station order, the Step 5 norm, the $O(w^2)$ expansion, and the F3 paragraph;
- in `t3-radius` round 3: N1, N3, and whether round 3 introduced any new mathematical problem. That covers the
  Step 4 derivation, the $e_i\to\bar z_i$ rename, the $h/2$ rewrite, the recalled root with $A$, and the annulus and
  midpoint-rule wording.

**Read:** `review/handoffs/W3-A.md` ("Patch round 1") and `review/handoffs/W4-R.md` ("Round 3").
**Engine:** `6729873d…`, unchanged.

**Hashes rechecked:**

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-arms.md` | `71b54a3a23872ad94df1dfcb2ce67e5c13aa5482f8c38e3a0267c06894f5d2e3` |
| `figures/t3-arms.js` | `b8ae6023f737cf09f4858954b1bd3fec74e5f83227babc86809b853036f8ec61` |
| `content/21-stage3-chain/t3-band.md` | `ef35a15097a2b03b126030ec05562861b885698db1ae2563b97efeeac2455219` |
| `figures/t3-band.js` | `5929df7ed65ffdcecfb7ea21e2dacfe80306614264e37bae4e98bcf4546a3344` |
| `content/21-stage3-chain/t3-radius.md` | `249794247d9e36e82c0b58072220ece947457487935197c12ccb2b785dce0295` |
| `figures/t3-radius.js` | `a3f90342374c3e8edc0e169e275126719a1cab5ff3ca2a0742a26ed7587a36eb` |
| `figures/tool-taylor.js` (`quadratic-root e1`) | `6c82a5b1753cf084b51fa20a9bffd41e9d315a75f436acf16dcdbcfa2724781f` |
| `content/20-proof-toolbox/tool-arrows.md` (cited by Step 13) | `2e31fbef18cedd1c…` |

The lesson and figure hashes match both writers' handoff tables.

### `t3-arms`

| Finding | Status | Evidence |
|---|---|---|
| **A1** (recalled Proposition `stage3_direction` lacked hypotheses) | **resolved** | See "A1 in detail" below. |
| **A2** (λ-monotonicity without F5) | **resolved** | "(wherever the mixed direction $D_\lambda=(1-\lambda)D_0-\lambda b$ is nonzero; audit F5)". |
| **A3** (`band-grid` dot floor) | **resolved** | See "A3 in detail" below. |

**A1 in detail.**
- **The box** now fixes $K$ and a certificate with all retained margins positive. It states that $s^\ast(D)$ is
  finite and positive and that the feasible set is $[0,s^\ast(D)]$, then the scaling identity.
- **The proof sketch** matches the report's proof: monotone, continuous constraints that vanish at $s=0$, positive
  budgets, and the norm cap.
- **An observation, not a finding.** Positivity of $s^\ast$ uses finitely many retained plants, as in the report's
  Stage 2 (finite $\Theta$) and in E1's 201-plant guard.

**A3 in detail.**
- The radius floor is now $0.6$. Under the mixture, a non-band dot has $r=2.133\sqrt{1-\lambda}$, which is at least
  $0.6$ iff $\lambda\le0.921$. That confirms "above about $0.92$".
- The caption states the minimum size.
- At $\lambda=0.75$ the old floor distorted the area by exactly $(1.2/1.0667)^2=1.27$, as the writer says.

**New material, checked:**
- **The F3 paragraph.**
  - From below: $P_H\succeq\ell I$, so $J\ge\ell\lVert x\rVert^2$, and in E1 $\ell=1$ since $P_H\succeq Q=I$.
  - From above: $P_H$ and its gain derivatives are bounded near $K$ on compact $\Theta$, so $J$, $g_z$ and the
    difference quotients are at most a constant times $\lVert x\rVert^2$. That is the dominating function under
    $\mathbb E\lVert x\rVert^2<\infty$.
  - Band boundedness: $\ell\lVert x\rVert^2\le J\le h+w$.
  - All correct.
- **The Armijo clause** in §motivation is accurate: $s_0=\tfrac25$, and the step shrinks only if the guard or the
  sufficient-decrease test fails.
- **The start-plane axes** are position $x_1$ and velocity $x_2$, correct for the double integrator.
- **"What comes next"** now lists `t3-edge` before `t3-band`.

There are no new findings in `t3-arms`.

### `t3-band`

| Finding | Status | Evidence |
|---|---|---|
| **B1** (Card sup without $f_J(\tau)>0$) | **resolved** | The Card's (ii) and the "Why" display (l. 77) both run the sup over $\{\lvert\tau-h\rvert\le w,\ f_J(\tau)>0\}$. |
| **B2** (Step 13 re-proved the averaging lemma) | **resolved** | See "B2 in detail" below. |
| **B3** (the $w<h$ aside needed joint continuity) | **resolved** | "a density that is jointly continuous in $(\theta,\hat x,\varsigma)$ for every $\varsigma>0$, which is what Steps 11 and 14 use … $w<h$, which keeps every level positive". |
| **B4** (1.979) | **resolved** | "about $1.98$". |
| **B5** (1.4e−13) | **resolved** | "$2.1\times10^{-13}$" (θ doubled) and "$1.8\times10^{-13}$" (directions doubled). These are my values. |

**B2 in detail.** Step 13 now recalls `tool-arrows` `#lem-average-integral` with $c=\bar g_h$, setting
$v=\bar g_\tau$ where $f_J>0$ and $v=\bar g_h$ elsewhere. It checks the hypotheses:
- $p$ is a probability weight, and $\int vp=b$ because levels with $p=0$ carry no weight.
- $\lVert\bar g_\tau\rVert\le\max\lVert\varsigma_\tau^2\hat g\rVert$, by convexity: a nonnegative-weight average.
- $v$ is continuous where $f_J>0$, by Step 14.
- At levels with $f_J=0$, $v$ may jump, but there $p=0$. Step 13 justifies this by `tool-arrows`' own remark that
  the proof "use[s] only the three facts above" (linearity, constants, integrating an inequality; `tool-arrows.md`
  l. 236–240 and l. 261). I confirmed that the remark exists and that it covers this use.
- The conclusion, with the sup over levels where $f_J>0$, follows. The "Why" section now points to `tool-arrows`.

**New material, checked:**
- **Step 5 norm.** $\lVert\cdot\rVert_2$ is the operator norm, distinguished from the page's Frobenius norm.
  $|x^\top\dot Px|\le L_P\lVert x\rVert^2$ holds with it.
- **"Directions do not see positive factors", written out.** $-\nabla C_w^{q_{\rm base}}=\tfrac{q_{\rm base}(\mathcal
  B)}{2w}b$, and $-\nabla C=f_J(h)\bar g_h$ with $f_J(h)>0$. Correct.
- **The $O(w^2)$ expansion** in "Why the bound is loose":
  - $\int_{h-w}^{h+w}(\tau-h)f_J\,d\tau=f_J'(h)\tfrac23w^3+\dots$, so the shift is $\tfrac{w^2}3f_J'(h)/f_J(h)$. Correct.
  - Engine: $f_J(h-w)=0.036690$ and $f_J(h+w)=0.028575$, which the text prints as $0.03669$ and $0.02858$.
  - The secant slope is $-0.003993$. The true $f_J'(h)$, by central difference in $h$, is $-0.003977$.
  - The predicted shift is $-0.0425$ (secant) or $-0.0423$ (true $f_J'$). The engine's mean level is $h-0.04230$. The
    text's "$\approx-0.00399$" and "$-0.042$" are right.
- **The shifted band, $h'=h+2=12.161$.**
  - $\bar g_{h'}=[1.394011\ \ {-0.360197}]$, at distance $0.27359$ from $\bar g_h$: text $[1.3940\ \ {-0.3602}]$
    and $0.274$.
  - The band of half-width $0.1$ on $\mu$ has $b=[1.393961\ \ {-0.360182}]$, at distance $0.27354$.
  - $\lVert b-\bar g_{h'}\rVert=5.23\times10^{-5}$. See N4.
- **Flow notes.** The question says the optional `t3-edge-parameter` is not needed, the prerequisites include
  `t3-edge`, and "the next station" is now `t3-rate`. All consistent with turn → edge → edge-parameter → band →
  rate.
- **`ramp` label.** "slope in J: −1/(2w)", with the caption explaining both signs. Correct.
- **`band-slices` axes.** "k₁ entry" and "k₂ entry" correctly name the gradient's entries.

**N4 · minor (cosmetic) · `#non-example`, "within $5\times10^{-5}$ of $\bar g_{h'}$".**
- **Evidence.** The engine distance is $5.23\times10^{-5}$, slightly above $5\times10^{-5}$.
- **Repair.** Write "within about $5\times10^{-5}$", or "$5.2\times10^{-5}$".

### `t3-radius` round 3

| Finding | Status | Evidence |
|---|---|---|
| **N1** (last-digit slips) | **resolved** | See "N1 in detail" below. |
| **N2** (`quadratic-root e1` shading; `tool-taylor`'s file) | **resolved** | `sEnd = Math.min(SMAX, s0, ref ? ref.sMax : Infinity)`: the e1 mode now shades only to $\min(s_{\max},s_\star)$. |
| **N3** (numerical $s_{\max}$ stated as fact) | **resolved** | l. 322: "That is established by a **numerical** check (a refinement, not a proof)." |

**N1 in detail.**
- **The root (l. 348 and the exercise).**
  - $0.00012951+0.00431325=0.00444276$, and the square root is $0.066654$.
  - $0.0223481/0.0780344=0.28639$.
  - Textbook form: $0.0552736/0.193003=0.28639$.
  - The added sentence, "five-digit inputs give $0.2864$", checks: $\sqrt{0.0044427}=0.066654$, and
    $0.022348/0.078034=0.28639$.
- **The binding-ray exercise.** With the printed inputs ($\hat J=1.94673$, $a_0=0.65653$, $k_0=0.36560$,
  $T_0=25.0554$, $s_{\max}=0.308548$):
  - $0.308548\times0.36560=0.11281$ and $0.308548^2\times25.0554=2.38532$;
  - so $\Lambda_0=3.15466$, and $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$ ($0.973365$);
  - this matches the engine (`ray()` at the dense binding ray: $3.1546606$ and $0.9733649$).

**New material, checked:**
- **Step 4** now derives $\varphi'$, $\varphi''$ and $\varphi'''$ by the chain rule with $dr/dy=-r^3/(2h)$. I
  recomputed it:
  - $\tfrac{d}{dr}\big(r^5(rf'+3f)\big)=5r^4(rf'+3f)+r^5(rf''+4f')=r^4(r^2f''+9rf'+15f)$;
  - times $-r^3/(2h)$ and divided by $4h^2$, this gives $-r^7(\dots)/(8h^3)$. Correct.
- **The $e_i\to\bar z_i$ rename.** All 15 lines that contain $\bar z$ read correctly:
  - $y_i^\pm=\hat J-sa_i+s^2k_i\pm\bar z_i$, $0\le\bar z_i\le s^3T_i$ and $|z_i|\le\bar z_i$;
  - the tail terms $\mp\omega\bar z_i$, with $-\omega\bar z_1$ (arm 1) and $+\omega\bar z_0$ (arm 0);
  - $d_i=s^2k_i\pm\bar z_i$, $\zeta\in\{\bar z_i,-\bar z_i,z_i\}$, and the Card's proof sketch.

  No $e_i$ is left. The exponentials ($e^{-h/(2y)}$, $e^{-r^2/2}$, $e^{-u}$) are intact. The recall states the
  $z_i$ / $\bar z_i$ pairing, and notes that `t3-intervals` writes the signed error as $e$.
- **The $h/2$ rewrite.** $u=h/(2y)$, $\bar\varphi_2=0.41994/(h/2)^2=0.01627$ and $\bar\varphi_3=3.3458/(h/2)^3=0.02551$.
  Unchanged values. Correct.
- **The recalled root with $A$.** $2A/(\chi+\sqrt{\chi^2+4\Xi A})$, for $A,\Xi>0$. Correct, with the `tool-taylor`
  dictionary note.
- **"On this page $\Delta$ never stands for the gain change"** is accurate.
- **The annulus wording.** "The domain's threshold annulus was defined to be exactly this image". The sets agree
  (report l. 140), so this is accurate.
- **The midpoint rule.** The error is $\Delta\alpha^3/24$ times the largest $|f''|$ on the cell, per cell, as in
  audit B4. Correct.
- **Figures.** D6 and D7 are layout changes only. The headless rerun of `RL.toolbox.radius` with the current
  `t3-radius.js` gives the same results as Recheck 1:
  - binding ray E1 $\theta=0.5$, $102.59^\circ$, and E1c $\theta=0.25$, $105.38^\circ$, both with ratio
    $1.0000$;
  - the bar leaves the window at $1.002\,s_{\max}$;
  - `ray()` against `perPair` to $\le7.6\times10^{-15}$.

  `bounds()` is unchanged: `b2 = sΔċ − s²Ξ₂` and `b3 = sΔċ − s²χ₂ − s³Ξ₃`.

Round 3 introduced no new mathematical problem.

### Verdict of recheck 2

All eight first-round minor findings on `t3-arms` and `t3-band` are resolved, and so are N1, N2 and N3 in
`t3-radius`. One new cosmetic minor finding is open, N4 in `t3-band`. None of the three lessons has a critical or
moderate finding at the hashes above.
