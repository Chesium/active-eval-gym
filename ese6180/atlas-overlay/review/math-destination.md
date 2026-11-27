# Math review M5: the entry and the destination

Reviewer: mathematical reviewer M5, 2026-11-24. I am independent: I wrote none of these lessons, did not audit the
report, and reviewed no earlier slice. I made no commits and did not edit any lesson. This file is the only file I
wrote in the overlay. My scratch scripts are in the session scratchpad and are not part of the overlay.

## Files under review

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-structural.md` | `5e26e7a871c2d7bf2040601c6a253aa8ccb30cb39ccee94538a063e28e32b710` |
| `content/22-stage3-limits/t3-limits.md` | `2cea03aa756ba5ffd403e60d0f92d174b17592598a1996cc66fe38cdb3b1c795` |
| `figures/t3-limits.js` | `ba26ca9e2efe884a0281be0b29d3b5b5c6b12888fc4e10a87dd75646b355afbc` |
| `content/19-stage3-question/t3-question.md` | `ec105db518a45db405c872bdd9db5d49849ac5c50ca0828de05ec6269b7a7bc4` |
| `scenes/coverage.js` (scene `coverage` and figure `t3-chain`) | `15c468fdb9086e18870120243beb5b69bb3cdcd32cc4b85a4dd8b766b49dd4e8` |
| `tests/limits-odds.test.js` | `434d7c63027ce2c9f539a8d6adc14eead227b23da9177b6db1460732a29830bd` |

**References:**

- the engine, `lab/coverage.js`, sha256 `6729873d…1f8` (W1-E round 3, matching `examples/REPRODUCED.md`);
- the report, `05b_stage3_boundary_targeting.tex`, `22ac7cc1…c572`;
- `2026-11-20-explicit-radius-theorem.md`, `f385bce0…`;
- `2026-11-20-explicit-radius-circle.md`, `ed272a99…`;
- `q_and_a_2.md`, `c275e741…`;
- `2026-11-19-analytic-toy-family.md`, `98b8652c…`.

## Method

- **Read.** `CONTRACT.md`, `route-contract.md` (including "Correction applied"), `audit/README.md` (including M3's
  correction to F4) and both audits, especially B3, B4, B5, B11, B12 and B14. Also the report's Corollary
  `stage3_structural`, Remark `stage3_scope` and "Status and evidence", the notes (Theorem 2, Corollaries A′–D, the
  parent version, §5–7), the circle companion's archive sections, and Q&A part 2. Upstream lessons were consulted
  for recalled statements and cross-references.
- **Re-derived by hand.** The parent comparison (the Taylor step with the parent's cost), the monotonicity of the
  root and its derivative, the case analysis for $\Xi_3=0$, the "no conflict ⇒ $\dot c_1>0$" claim, and E5's reversal
  algebra.
- **Recomputed in Node.** I loaded the IIFE as `tests/_load.js` does, using my own scripts and not the station's
  helpers where possible.
  - All of t3-structural's E1 and E1c numbers. $\chi_2^{\rm par}$ and $\Xi_3^{\rm par}$ were reconstructed
    independently from `constants().perPair`, and match the engine's `parent` block to every digit.
  - The 100 seeded `targeting-odds` families, in a separate loop that does not use `RL.toolbox.limits`.
  - The gallery claims that the test does not fingerprint.
  - The search-log shares.
  - Every slot of the story scene, plus the typed story numbers and the drawing claims.
- **Ran** `node --test tests/limits-odds.test.js`: 3/3 pass in 10.6 s on engine `6729873d`.

## Summary

| File | Critical | Moderate | Minor |
|---|---|---|---|
| `t3-structural.md` | 0 | 0 | 8 |
| `t3-limits.md` + `figures/t3-limits.js` + `tests/limits-odds.test.js` | 0 | 2 | 6 |
| `t3-question.md` + `scenes/coverage.js` | 0 | 0 | 9 |

- **Every number** in the three lessons reproduces within its stated rounding (table at the end).
- **The corollary is correct as taught**, including the parent comparison: I re-derived it, and the engine's parent
  constants match an independent reconstruction.
- **Status labels.** Nothing is called proof-checked, and the audit corrections that are used are labelled.

**The two moderate findings, both in `t3-limits`:**

1. **L-1.** Item 3 asserts that coverage is smooth in $K$ for a fixed radius with a continuous plant law. This is false
   in general: a flat stretch with a finite direction law makes coverage jump, 0.352 → 0 for one direction. It also
   contradicts B12.
2. **L-2.** Exercise "Which hypothesis?" (b) says that a reversal gives $M_\lambda=0$. In fact $M_\lambda=\|b\|$, as
   the station's own panel 2 shows: 0.2230.

---

## 1. `content/21-stage3-chain/t3-structural.md`

**Checked.**

- **Statement against B11 and F2.**
  - $f_J(h)>0$ is present, the explicit parent radius is given, and the domain matches Theorem `stage3_radius`.
  - (i) and (ii) agree with B11's proposed text. (ii) uses $\min\{s_\star^{\rm struct},s_\star^{\rm par}\}$ in place
    of B11's $s_\star$, and the remark at l. 122 covers the difference correctly.
- **The composition proof**, Steps 1–4.
  - $ds_\star/d\Delta=1/(2\Xi_3s_\star+\chi_2)=1/\sqrt{\chi_2^2+4\Xi_3\Delta}$ is correct.
  - The three-case sign analysis is correct.
  - So are the substitution $L\le\Delta\dot c$ (legal, because $\chi_2$ and $\Xi_3$ do not contain $\Delta\dot c$)
    and $s_\star(L)\le s_\star(\Delta\dot c)$.
- **The parent comparison**, Step 5, repeated independently.
  - The pieces: $y_1^+-\hat J=-sa_1+s^2k_1+e_1$ with $0\le e_1\le s^3T_1$; the linear term $-\omega(y-\hat J)$; the
    square correction $|\eta||\eta-2sa_1|\le s^3\Lambda^{\rm sq}_1$ (using $s\le s_{\max}$); and the cubic remainder
    $\le\frac16\bar\varphi_3(s\Lambda_1)^3$, with $\xi$ in the window by admissibility.
  - Averaging gives exactly $\chi_2^{\rm par}=\mathcal K_1-\frac12\langle\varphi''(\hat J)a_1^2\rangle$ and
    $\Xi_3^{\rm par}=\mathcal T_1+\frac12\langle|\varphi''|\Lambda^{\rm sq}_1\rangle+\frac16\langle\bar\varphi_3\Lambda_1^3\rangle$,
    as in B11 and in the notes' "parent version" line. These are consistent with $\chi_2$ and $\Xi_3$: arm 0's half
    plus arm 1's half reproduces both to every digit on E1 and E1c.
  - Step 6 (the joint win and the outer brackets) is correct.
- **Hypotheses.** Each one is collected in "Assumptions, collected" with the place where it enters. These places are
  correct. One link is implicit (S-5).
- **Reader tasks 1–8.**
  - They match plan §0 one to one.
  - Task 2's vectors, Task 4's derivation, Task 5's annulus, Task 6's rationalized form and its branch, and Task 7's
    hypothesis per failure (checked against the engine) are correct.
  - Task 8's provenance follows B3. One scope nuance is S-8.
- **"No conflict ⇒ $\dot c_1>0$ for every λ when $\epsilon_B<\|\bar g_h\|$"** (l. 121). Re-derived:
  $-\langle\bar g_h,D_1\rangle=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle>0$. Correct.
- **The `radius-race structural` caption** (l. 202) against `figures/t3-radius.js` l. 336–460:
  - the curves, colors and dash styles match the caption;
  - so do the "s⋆ structural" marker, the solid-to-$s_{\max}$-then-dotted rule, the ÷ s view starting at $\Delta\dot c$
    and $L$, and the E1c button with its disclosure.
- **Status** (l. 232–239). Nothing is called proof-checked. B11, F2 and B14 are labelled, and the test claim matches
  what `limits-odds.test.js` does.
- **The E1c disclosures:** 3 candidates, 0.2%, after the amendment. Present at l. 185, 202 and 330.

**Findings.**

| ID | Location | Severity | Evidence | Repair |
|---|---|---|---|---|
| S-1 | l. 171, example title "the structural radius equals $s_\star$ to five digits" | minor | $s_\star^{\rm struct}=0.286383$ and $s_\star=0.286388$, which print as 0.28638 and 0.28639 at five digits (l. 176 itself). They agree to four digits (ratio 0.99998). `t3-question` l. 145 correctly says "agrees to four decimals". | "…agrees with $s_\star$ to four digits". |
| S-2 | l. 93, "The report states only that such a radius exists; Auditor B wrote these constants out and checked them (B11)" | minor | The notes already print this inequality with these constants: explicit-radius note, end of Theorem 2, "The parent version is analogous: $\underline C_1(r)-C(K)\ge r\dot c_1-r^2(\mathcal K_1-\frac12\langle\varphi''\ell_1^2\rangle)-r^3(E_1+\dots)$". What the notes lack is a proof and the radius $s_\star^{\rm par}$. The Status bullet (l. 235) has this right. | "The notes state this bound without proof ('analogous'); the report only says a radius exists. Auditor B re-derived the constants, defined $s_\star^{\rm par}$ and checked them (B11, B14)." |
| S-3 | l. 100 (statement, domain bullet); also l. 223 and the Card l. 321 | minor | "a radial density that is $C^2$ and jointly continuous on the threshold annulus" drops two parts of the domain. (a) Joint continuity **with its first two ς-derivatives** is what Step 8 of `t3-radius` uses for $\varphi''(\hat J)$, $\bar\varphi_2$ and $\bar\varphi_3$ (Berge). (b) The density must be **defined for every unit $\hat x$** (B5). `t3-radius`'s statement has both. | Copy `t3-radius`'s wording, or write "…with $f,f',f''$ jointly continuous in $(\theta,\hat x,\varsigma)$, defined for every unit $\hat x$ (B5)". |
| S-4 | l. 165, "its hypotheses (a joint density, $C^1$ dependence on θ, a null critical set)" | minor | M3's correction to F4 (`audit/README.md`): the edge identity needs the joint density $\rho$ **continuous**, at least near the edge, not merely to exist. `t3-edge-parameter` teaches the continuous version. | "(a continuous joint density, …)". |
| S-5 | l. 132, proof Step 2 | minor | Corollary `stage3_rate` bounds $f_J(h)\langle\bar g_h,\hat D_0-\hat D_1\rangle$. Step 3 substitutes into the radius bound, whose $\Delta\dot c$ is $\langle\omega(a_1-a_0)\rangle$. The identity $\langle\omega a_i\rangle=f_J(h)\langle\bar g_h,-\hat D_i\rangle$ (Theorem `stage3_edge`, ray form) joins the two. It is stated in the chain list (item 5) and in the assumptions, but not in the proof. | Add to Step 2: "…and the two rate differences are the same number, $\langle\omega a_i\rangle=f_J(h)\langle\bar g_h,-\hat D_i\rangle$ ([[t3-edge]])". |
| S-6 | l. 223 and Card l. 339, "Fixed-radius starts and finite grids are excluded" | minor | The domain explicitly allows finite **direction** grids with a random radius, and l. 43 of `t3-limits` stresses this. "Finite grids" reads as excluding them. | "Fixed-radius starts (including finite grids of starts at a fixed radius) are excluded; finite direction grids with a random radius are allowed". |
| S-7 | l. 209, "That is the sense in which 'selecting conditions near the boundary' is the cause of the win, and not merely correlated with it" | minor | The corollary shows that the band mechanism is **sufficient** for the win. It does not show that it is the cause of wins in general: in 43 of the 70 seeded families with $\dot c_1>\dot c_0$, $M_\lambda\le\epsilon_B$ (`t3-limits`), so those wins are not explained by it. | "…the hypothesis explains the win through the band mechanism whenever it holds; it is sufficient, not necessary". |
| S-8 | l. 308 (Task 8): "…so the headline's domain excludes them; the fixed-reset case is open" | minor | The studies use a finite plant family **and** a fixed-radius grid. Their coverage is piecewise constant, so they belong to Q&A part 2's "Neither" row ("No: coverage is piecewise constant"), not to the open "θ only" row. `t3-limits` item 3 places them correctly, under "the first bullet". Juxtaposed with the open case, Task 8 suggests that settling the fixed reset would reach the studies. The report's Status sentence ("falls under the open fixed-reset case") has the same conflation, for the author to decide. | "…the headline's domain excludes them (finite plants and a fixed radius: coverage is piecewise constant). The open fixed-reset case, a fixed radius with continuous plants, would not cover them either." |

**Also noted** (no finding): "Read from the top: every piece uses only those above it" (l. 151) puts
[[tool-taylor]] at item 10, after `t3-radius` (item 9), which already uses its root facts. You may want to move item
10 above item 9.

---

## 2. `content/22-stage3-limits/t3-limits.md`, `figures/t3-limits.js`, `tests/limits-odds.test.js`

**Checked.**

- **The nine "not said" items.**
  - Items 1, 2, 4, 5 (apart from L-6 and L-7), 6, 7, 8 and 9 are accurate.
  - Item 2's E1 ratio, 1.4229, and the claim that each arm's bound holds separately (B12, the notes' Remark on
    unequal lengths) are correct.
  - Item 4 agrees with B4 and the W4-R correction. W4-R is the `t3-radius` writer, as the lesson says.
  - Item 6 has the right provenance for each count. **Circle companion:** 0/57 a priori, 21 certificate, 35 true wins,
    0.67 of the gap, 25% of pairs. **Explicit-radius note:** lognormal 18/9 and 41/36, 70–100×. Both separations
    follow B3.
  - Item 7 follows Q&A ("not measured on the archives").
  - Item 9 follows Q&A: E3 has equal steps, both arms lower both costs (checked: $J$ falls for both starts under both
    arms), and the background step wins.
- **The gallery.** Each non-example violates the hypothesis named. Verified in the engine beyond the fingerprints:
  - **E4:** $D_0=0$, from gradients $+1$ and $-1$.
  - **E5 low:** the band holds the two cheapest of the nine conditions, $\langle b,\bar g_h\rangle<0$, and the rate
    bound equals the true difference ($-0.030793$ both).
  - **Flat family:** $M_\lambda=0.159<\epsilon_B=0.286$.
  - **Fixed finite law:** $C_1-C_0$ changes sign 9 times on $s\in[0,0.5]$, so "flips at the grid's resolution" holds.
  - **The engine's refusal string** matches the quote.
  - **E5 low is "the only non-example inside the domain"**: true. The domain conditions hold there (finite plants,
    a Rayleigh radius on $n=1$, $f_J(h)>0$, a band, $0<\lambda<1$, $D_0,D_1\ne0$ at $\lambda=0.62\ne\lambda^\ast$).
- **`targeting-odds`.**
  - The declared generator string matches `randomFamily`'s defaults line by line (n, m, $A_0+\theta A_1$, the
    $[-1,1]$ law with 16 nodes, 64 directions, Rayleigh(1), $Q=I+LL^\top$, $R=rI$, $H\in\{4,5,6\}$, median $h$,
    $w=0.25h$, λ 0.5, the 3 × 6 × 3 grid).
  - The seeds, 20261124–20261223 with all 100 used, and the sampling unit, one family, are printed above the figure.
  - Every share and statistic reproduces in my independent loop: **27%** meet $M_\lambda>\epsilon_B$, **70%** have
    $\dot c_1>\dot c_0$, plus all the others (table).
  - Admissibility binds in none of the 70, so $s_\star$ equals the guaranteed radius in every ratio quoted.
- **The test** passes. Its fingerprints are meaningful: it recomputes every count and statistic through the figure's
  DOM-free helpers, so a change to the engine or to the figure logic fails it (gaps: L-8).
- **The three-way dictionary**, checked against the route-contract table, audit B §3 and the notes themselves. These
  pairs are correct, among others: $\tau_i$, $c_{D,i}$, $\lambda_i$, $E_i$, $\kappa_2$, $\Xi$, $\Xi_3$,
  $r_\star^{(3)}$, Lemma 3's $Q$, $\varphi(Q)$, $R$, $\Xi_{\rm par}$, and "the parent version". One entry is L-5.
- **The collisions paragraph** is accurate.

**Findings.**

| ID | Location | Severity | Evidence | Repair |
|---|---|---|---|---|
| **L-1** | l. 44, "A fixed start radius with a continuous plant law: open. **Here coverage is smooth in $K$, because the plants supply the smoothness.**" | **moderate** | The station states this as fact. B12 says the opposite ("Differentiability of $C_J$ also has to come from θ in that case"), and so does this station's own exercise answer (l. 189). It is false in general. In the station's own panel-7 family (the flat stretch), take the start radius fixed at the panel-6 radius $r_0=1.3537$ and the direction $(1,0)$. That direction's coverage under uniform θ jumps from 0.352 to 0 at $s\approx2.18874$ along $\hat D_0$, because the whole stretch $[0.5,1.2]$ crosses $h/r_0^2$ at once. So with a finite direction law, which is the studies' design, coverage can be discontinuous in $K$. A θ density plus a null critical set (the conditions of `t3-edge-parameter`) is what one would need, and even then it is unproved. (Panel 6's "it is smooth in s" describes E1's plants, where it is an observation; that is fine.) | "Here coverage *can* be smooth in $K$, with the plants supplying the smoothness, for example with a continuous θ density and no flat stretches; that, too, is unproved (B12). The report's Remark says the edge equation 'still gives the gradient'…" |
| **L-2** | l. 171, exercise "Which hypothesis?" (b), answer "The turn: parallel gradients give $\hat D_1=\hat D_0$ (or a reversal), so $M_\lambda=0$." | **moderate** | In a reversal, $\hat D_1=-\hat D_0$, so the turn has length 2. With $\hat D_0=\hat b$, $M_\lambda=\langle-b,-\hat b\rangle=\|b\|>0$. The station's panel 2 shows exactly this: $M_\lambda=0.2230=\|b\|$. If "parallel" means the same orientation, $D_0$, $-b$ and $D_1$ all point the same way, so no reversal can occur. The parenthetical is false in both readings. | "(b) If every training gradient points the same way, $D_1$ is a positive multiple of $D_0$: no turn, $M_\lambda=0$. If they are only collinear, mixing can reverse the step; then the turn exists, $M_\lambda=\|b\|$, and the corollary applies only if $\|b\|>\epsilon_B$ (panel 2: it fails)." |
| L-3 | l. 25, "The notes conclude that the result 'should be presented as the mechanism, plus an explicit small-step guarantee', and 'not as a certificate for the recorded steps'" | minor | These words are the report's ("Status and evidence", 05b l. 472–474). They do not appear in the notes; I grepped the discussion folder. The notes' nearest text is Q&A's "What not to claim". | "The report's Status paragraph concludes…". |
| L-4 | l. 88, "the plants, the **Gaussian starts** and $f_J(h)>0$ are as required" | minor | E5 (`examples.collinear`) has $n=1$, directions ±1 and a **Rayleigh(1)** radius. The start density is $\propto|x|e^{-x^2/2}$, which is not Gaussian. The domain claim stands, since the Rayleigh radius has a $C^2$ density. Inherited from `t3-rate` l. 177. | "…the starts (a Rayleigh radius with random sign)…"; fix `t3-rate` l. 177 too. |
| L-5 | l. 134, dictionary "Radial CDF and density: $F$, $f$ · $F_\theta$, $f_\theta$ · $\rho_\theta$ along rays" | minor | The notes' radial density is $\varrho_\theta(s\mid\hat x)$, with CDF $F_\theta(\hat x,R)=\int_0^R\varrho_\theta$ (explicit-radius note, [Radial]; audit B §3). $\rho_\theta$ is the Euclidean density of [Euclid], and $\varrho_\theta\propto\rho_\theta(s\hat x)s^{n-1}$. The entry follows the route contract, which has the same simplification. | "…· $F_\theta(\hat x,R)$, $\varrho_\theta(s\mid\hat x)$ (from the Euclidean $\rho_\theta$ along rays)". |
| L-6 | l. 56, "The notes' families: … $0.9$–$1.4\%$ of $s_{\rm end}$, after leaving out the $41$ of $187$ families…" | minor | The 41 of 187 is the $n=2$ count (1.4%). The notes give no censoring count for $n=3$ (0.9%). `t3-radius` l. 403 says this correctly. | "…($n=2$: 41 of 187 censored families left out; no count is given for $n=3$)". |
| L-7 | l. 57 (and Card l. 206), "The audit's four generators: … $1.7$–$5.8\%$ of $s_{\rm end}$" | minor | The range spans **two censoring treatments**: censored families excluded give 3.1–5.8%, counted at their bound 1.7–5.1% (B3 table). The station's exercise answer (l. 183) asks for each share to be quoted "with its treatment of censoring, as item 5 does". Item 5 does that for its own families but not for the audit's. `t3-radius` l. 404 has the same mix. | "…3.1–5.8% excluding censored families, 1.7–5.1% counting them at their bound". |
| L-8 | `tests/limits-odds.test.js` | minor | (a) `close(C.sStarRoot(rateBound, chi2, Xi3), structural.sStar)` compares the engine with itself. (b) The parent constants are only compared with stored values, never rebuilt from their formula. (c) t3-structural's printed worked values are not fingerprinted: the bounds, certificates and truths at $s=0.2$, $0.03$ and $s_{\max}$, the $s_{\rm cert}$ and $s_{\rm end}$ ratios, and the refinement estimates. The header says the test fingerprints "the numbers quoted in t3-structural.md". | Rebuild $\chi_2^{\rm par}$ and $\Xi_3^{\rm par}$ from `perPair` (`Kcal[1]-½Σw·phi2·a1²`, `Tcal[1]+Σw(½|phi2|LambdaSq1+⅙phiBar3·Lambda1³)`) and compare. Add the worked $s$-values to `FP.structural`. |

---

## 3. `content/19-stage3-question/t3-question.md` and `scenes/coverage.js`

**Checked.**

- **Every factual claim in the nine story steps**, against the engine. Highlights:
  - **Step 2:** every plant is stable, with $\max|\lambda|=0.85199$ at θ = 2.5 on a 200,001-point grid; "at most
    0.852" holds.
  - **Step 3:** training plants θ ∈ {0.5, 1.5, 2.5}, 6 directions and 3 radii. Band counts per plant are 1, 1 and 4,
    so θ = 2.5 does have the most.
  - **Step 4:** $D_0$ lowers $k_2$ and $-b$ raises it.
  - **Step 6:** the per-plant difference is negative at the light end and positive from about θ = 0.8 on, with one
    crossing. For θ = 1 the targeted edge moves outward in 298 of 360 directions and inward in 62. Two cloud starts
    flip.
  - **Step 7:** $-\bar g_h$ lies on the $\epsilon_B$ circle around $-b$.
  - **Step 8:** the race is bounded below by the theorem's cubic; it is solid to $s_{\max}$ and dotted beyond; the
    shading runs to $\min(s_{\max},s_\star)$.
  - **Step 9:** $\hat D_1=-\hat D_0$, the band holds the two cheapest conditions, and $b$ points against $\bar g_h$.
- **The 37 typed numbers** and all 30 slots of `slots()` reproduce (table).
- **The scene draws what the text says.**
  - **Slivers:** green or red by the sign of the targeted step's radius change, ×10, with the true step used for the
    rings and masses.
  - **Arrows:** all 54, band ones orange, cut and dashed at the frame.
  - **Turn:** a chord on the unit circle.
  - **Race:** the curves listed above.
  - **The rose:** no negative per-direction contributions in E1, so the clipping at 0 (l. 449) hides nothing, and
    the dotted circles are the exact averages $\dot c_i$.
- **The honesty claims.**
  - "The guarantee covers 29% … E1 was ranked by this very ratio among the 17": correct. E1 has the largest
    $s_\star/s_{\rm end}$ of all 17 eligible candidates in `search-log.json` (0.287 at search quadrature; the next is
    0.219).
  - "E1c … a quarter of a percent": correct, 0.255%.
  - Both are scoped, with E1c's disclosure in the text.
- **Status labels.** Nothing is called proof-checked. F1–F5, B2–B4 and the $s_{\max}$ correction are labelled, and the
  sources stay pending.
- **The `t3-chain` figure:** 10 boxes in route order, with links. Planned stations are marked.

**Findings.**

| ID | Location | Severity | Evidence | Repair |
|---|---|---|---|---|
| Q-1 | l. 196, "**Proved in the notes.** Every link of the required route has a proof in the author's notes…" | minor | Per B14, Corollary B (the joint win) and the third-order parent version are **stated without proof** in the notes ("analogous"). The headline box (l. 142) includes the parent comparison. `t3-structural` l. 235 says this correctly, so the two stations disagree. | "…has a proof in the notes, except the parent comparison of the headline, which the notes state without proof (audit B14); the audit re-derived it and `t3-structural` writes it out." |
| Q-2 | l. 133–142 (headline box), l. 163 (table row "under certain assumptions"), Card l. 269 | minor | The box and table omit the arms' setting: band and weights frozen at $K$, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$. Without $D_1\ne0$, $\hat D_1$ is undefined. The Card's headline also omits $f_J(h)>0$ and the domain, although F2 is binding. | Add one bullet to the box ("the setting of [[t3-arms]]: band frozen at $K$ and nonempty, $0<\lambda<1$, $D_0,D_1\ne0$"). Add "$f_J(h)>0$, in the domain of [[t3-radius]]" to the Card. |
| Q-3 | l. 198–207, the list of audit corrections | minor | The headline box is B11's corrected statement ($f_J(h)>0$ added to Corollary `stage3_structural`; the parent radius made explicit), but B11 is not listed. B12, the fixed reset, is used under "Open" without its label. | Add "**B11.** The headline needs $f_J(h)>0$, and its parent comparison gets an explicit radius ([[t3-structural]])" and "**B12** (with F4)" on the fixed-reset bullet. |
| Q-4 | l. 213, "Open. The fixed reset. The recorded studies evaluate on a fixed-radius circle of starts… The report's claim that the edge equation still gives a gradient **there** is unproved…" | minor | Same scope point as S-8. The studies have finite plants and a fixed radius, so their coverage has no gradient at all (Q&A "Neither" row). The open case, fixed radius with continuous plants, is a different setting, and settling it would not cover the studies. `t3-limits` item 3 gets this right. | "…so the rate and radius results do not apply, and with finite plants there is no gradient at all. A separate case is open: a fixed radius with a continuous plant law, where the report's gradient claim is unproved (B12)." |
| Q-5 | l. 227, "Every number in the story comes from the engine…, computed in the page when the story opens." | minor | The prose numbers of the steps are **typed**: 0.852, 0.748, 0.001775, 0.02642, 29%, 22.90 and others. They were checked once, by an external script (RL Atlas `browser-check-results/overlay/w5-q/w5q-numbers.js`, per `review/handoffs/W5-Q.md`). No overlay test fingerprints them, so an engine change would not flag them. The route contract requires "live or from a fingerprinted value". `RL.scenes.coverage.slots` is already exported for this. | Reword ("Every number was computed by the engine; the lines under the formula are filled live, and the numbers in the text are fingerprinted by `tests/…`"). Add a small Node test over `slots()` plus the typed values (E1c's $0.0585/22.90$, $\max|\lambda|$, 290/400). |
| Q-6 | l. 110, "On random families the guarantee is typically a few percent of the advantage or less ([[t3-radius]])" | minor | The cited station gives medians of 0.49%, or 0.34% with the censored family at its bound, on 20 seeded families. `t3-limits` gives 0.80% on 100. The notes give 0.9–1.4%, and only the audit's generators reach 1.7–5.8%. "A few percent or less" is technically inclusive, but it overstates the typical share on the engine's own generators. | "…typically about one percent of the advantage or less (medians 0.3–0.8% on the engine's seeded families; 1–6% on other generators)". |
| Q-7 | front matter l. 24 and 37, slot line "$C_1(K)=0.748$" | minor | The subscript 1 is the plant θ = 1. Elsewhere in the walkthrough subscript 1 means the targeted arm ($\underline C_1$, $\dot c_1$, $\hat D_1$). The step text says $C_\theta(K)$ with θ = 1, but the number line alone reads as arm 1. | `C_{\theta=1}(K)=@covPlant@`. |
| Q-8 | `scenes/coverage.js` l. 603–604 (`drawGainE5`) | minor | The dots and labels for $\hat D_0$ and $\hat D_1$ are hard-coded at $(+1,0)$ and $(-1,0)$ instead of being read from `a.D0hat` and `a.D1hat`. They are correct for the declared λ = 0.62 (engine: $\hat D_0=[1;0]$, $\hat D_1=[-1;0]$). With $\lambda<\lambda^\ast=0.5945$ the panel would still draw a reversal that is not there. | Use `v.flat(a.D0hat)` and `v.flat(a.D1hat)`, as `drawGain` does. |
| Q-9 | `scenes/coverage.js` l. 733–765 (`t3-chain`): the "↓" between the first-order lane and the finite-step lane | minor | The caption (`t3-question` l. 177) says correctly that the rate and the radius together give the headline. But a vertical arrow from "Rate comparison" into "Cost intervals" reads as a dependency. `t3-intervals` and `t3-radius` use [[t3-setting]] and the toolbox, not the rate lesson. | Draw the two middle lanes side by side, or label the arrow "then read", or point both lanes' arrows at the headline lane. |

---

## 4. Numbers recomputed

Engine `6729873d`, 32 θ nodes × 128 directions, default dense admissibility, scan cap $100(\|K\|_F+1)$. "✓" means
equal at the printed rounding.

### `t3-structural`: E1

| Quantity | Printed | Recomputed | |
|---|---|---|---|
| $f_J(h)$, $\lVert\hat D_1-\hat D_0\rVert$, $M_\lambda$, $\epsilon_B$ | 0.032338, 0.84744, 0.82072, 0.41299 | 0.0323384, 0.847436, 0.820716, 0.412985 | ✓ |
| $L=f_J\lVert\cdot\rVert(M_\lambda-\epsilon_B)$; $\Delta\dot c$; ratio | 0.0111737; 0.0111741; 0.99997 | 0.01117374 (also rebuilt from its factors); 0.01117407; 0.999971 | ✓ |
| $s_{\max}$ (old) | 0.30855 (0.31352) | 0.308548 (node radius 0.313515); binding θ = 0.5, arm 0; margin 0 | ✓ |
| $\chi_2$, $\Xi_3$ | 0.011380, 0.096501 | 0.0113804, 0.0965013 | ✓ |
| $\chi_2^2$; $4\Xi_3L$; sum; root | 0.00012951; 0.0043131; 0.0044426; 0.066653 | 0.000129513; 0.00431312; 0.00444263; 0.0666531 | ✓ |
| $s_\star^{\rm struct}$; $s_\star$; ratio | 0.28638; 0.28639; 0.99998 | 0.286383; 0.286388; 0.999983 | ✓ (S-1) |
| $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$ | 0.018044, 0.022680 | 0.0180441, 0.0226799 (independent per-pair rebuild = engine) | ✓ |
| $(\chi_2^{\rm par})^2$; $4\Xi_3^{\rm par}\dot c_1$; root | 0.00032559; 0.0034105; 0.061124 | 0.000325588; 0.00341056; 0.0611240 | ✓ (0.0034105 follows from the printed 0.022680) |
| $s_\star^{\rm par}$; joint radius | 0.94974; 0.28638 | 0.949737; 0.286383 | ✓ |
| $s=0.2$: structural bound, certificate, truth | 0.0010075, 0.0017415, 0.0017747 | 0.00100752, 0.00174145, 0.00177468 | ✓ |
| $s=0.2$: parent bound, certificate, truth | 0.0066157, 0.0067657, 0.0067848 | 0.00661569, 0.00676570, 0.00678484 | ✓ |
| $s_{\rm cert}$, $s_{\rm end}$; guarantee / each | 0.7296, 0.9746; 0.393, 0.294 | 0.729554, 0.974562; 0.39255, 0.29386 | ✓ |
| Refinement: $s_\star^{\rm struct}$, $s_\star^{\rm par}$, $L$ | 2.4e-6, 9.1e-6, 6e-16 | 2.449e-6, 9.109e-6, 6.3e-16 | ✓ |
| Task 2: $b$, $D_0$, $D_1$, $\hat D_0$, $\hat D_1$, turn | as printed | [1.1792, −0.6956], [−0.9313, −0.5677], [−1.1172, 0.3798], [−0.8539, −0.5205], [−0.9468, 0.3218], [−0.0929, 0.8423] | ✓ |
| Task 2: $\lVert D_1\rVert$, $0.25\lVert D_0\rVert$, $M_\lambda$; $\bar g_h$; $b-\bar g_h$ | 1.1800, 0.2727, 0.8207; [1.1308, −0.2855]; [0.0484, −0.4101] | 1.18004, 0.27267, 0.82072; same; same | ✓ |
| $c=\langle\bar g_h,D_0\rangle$ (no conflict) | (cited) | −0.8911; $\lVert\bar g_h\rVert=1.1663>\epsilon_B$ | ✓ |

### `t3-structural`: E1c

| Quantity | Printed | Recomputed | |
|---|---|---|---|
| $\dot c_0$, $\dot c_1$ | −0.091130, 0.086470 | −0.0911297, 0.0864696 | ✓ |
| $f_J$, $\lVert\text{turn}\rVert$, $M_\lambda$, $\epsilon_B$, $L$, $\Delta\dot c$, ratio | 0.020101, 1.9088, 4.1168, 1.6467, 0.094773, 0.17760, 0.534 | 0.0201008, 1.90879, 4.11680, 1.64672, 0.0947728, 0.177599, 0.53363 | ✓ |
| $s_{\max}$; vs node radius | 0.058468; "7% shorter" | 0.0584679; 0.0631665 (7.4% shorter), binding θ = 0.25 | ✓ |
| $\chi_2$, $\Xi_3$ | 0.033718, 2.0587 | 0.0337181, 2.05866 | ✓ |
| $\chi_2^2$; $4\Xi_3L$; root; denominator | 0.0011369; 0.78044; 0.88407; 0.91779 | 0.00113691; 0.780418; 0.884056; 0.917774 | ✓ within the printed inputs ($4\times2.0587\times0.094773=0.78044$); final value exact |
| $s_\star^{\rm struct}$; $s_\star$; ratio | 0.20653; 0.28564; 0.723 | 0.206528; 0.285642; 0.72303 | ✓ |
| $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$, $s_\star^{\rm par}$ | 0.14540, 0.98754, 0.23131 | 0.145401, 0.987535, 0.231309 (independent rebuild = engine) | ✓ |
| $s=0.03$: bound, certificate, truth (two arms; parent) | 0.0027573, 0.0052883, 0.0052992; 0.0024366, 0.0024577, 0.0024649 | 0.00275726, 0.00528834, 0.00529919; 0.00243656, 0.00245774, 0.00246490 | ✓ |
| $s=s_{\max}$: the same | 0.0050144, 0.0101995, 0.0102804; 0.0043613, 0.0045177, 0.0045702 | 0.00501443, 0.0101995, 0.0102804; 0.00436126, 0.00451767, 0.00457016 | ✓ |
| $s_{\rm end}$; guarantee / $s_{\rm end}$ | 22.90; 0.0026 | 22.8961; 0.002554 | ✓ |
| Refinement: $s_\star^{\rm struct}$, $s_\star^{\rm par}$, $L$ | 8.1e-6, 2.9e-6, 1.9e-8 | 8.06e-6, 2.85e-6, 1.91e-8 | ✓ |
| $c$; λ threshold | (conflict) | 2.527 > 0; 0.1536 | ✓ |

### `t3-limits`

| Quantity | Printed | Recomputed (independent loop) | |
|---|---|---|---|
| Domain; turn ≥ 15°; median, max turn | 100; 4; 2.1°, 54° | 100; 4; 2.134°, 54.43° | ✓ |
| $M_\lambda>\epsilon_B$; $\dot c_1>\dot c_0$; $\dot c_1>0$; conflict | 27; 70; 98; 1 | 27; 70; 98; 1 | ✓ |
| $\dot c_1>\dot c_0$ with $M_\lambda\le\epsilon_B$; binds; censored | 43; 0; 1 | 43; 0; 1 | ✓ |
| $s_\star/s_{\rm cert}$ median, quartiles | 0.237 (0.178, 0.295) | 0.23748 (0.17796, 0.29526) | ✓ |
| $s_\star/s_{\rm end}$ median, range | 0.80%, 0.0022%–19% | 0.7996%, 0.00222%–19.38% (at bound 0.7964%) | ✓ |
| $s_{\rm cert}/s_{\rm end}$ median | 0.039 | 0.03943 | ✓ |
| $s_\star(L)/s_\star$: median, range, n | 0.804, 0.199–0.999, 27 | 0.80411, 0.19945–0.99940, 27 | ✓ |
| Search shares (pinned.json, stage 2) | 9.1, 15.0, 52.5, 21.3, 0.7%; 17 (1.1%); 3 (0.2%) | 140, 230, 807, 327, 11 of 1,536; 17; 3 | ✓ |
| $M_\lambda\le\epsilon_B$ yet $\dot c_1>\dot c_0$ (search) | 577 of 1,278 | 577 of 1,278 (1,508 with nonempty band, minus 230) | ✓ |
| Rate bound / truth, median over the search (cited) | 47% | 46.9–47.0% | ✓ |
| E1: $\dot c_1/\dot c_0$; $\Delta C$ at α = 1.6, $s=0.2$; first-order term | 1.4229; −0.00096; −0.004678 s | 1.42293; −0.000956; −0.004678 s | ✓ |
| E5: $M_\lambda$, $\epsilon_B$, $\dot c_i$ | 0, 0.0880, 0.0376 | 0, 0.08795, 0.037597 | ✓ |
| E5 low: $M_\lambda$, $\epsilon_B$, $\dot c_0$, $\dot c_1$, λ* | 0.2230, 0.2696, 0.0154, −0.0154, 0.5945 | 0.22299, 0.26959, 0.015397, −0.015397, 0.59445 | ✓ |
| E3: crossings; spread; $M_\lambda$ | 0.0464, 0.0624; 1.5; 0.634 | 0.046431, 0.062421; 1.5; 0.63450 | ✓ |
| E4: $D_0$; coverage | 0; 1 → ½ | gradients +1 and −1, $D_0=0$; 1 → 0.5 | ✓ |
| Fixed: radius; step | 1.3537; 1/60 | 1.35373; 60 conditions; 9 sign changes of $C_1-C_0$ | ✓ |
| Flat: share missed; $M_\lambda$ vs $\epsilon_B$ | 34%; $M_\lambda<\epsilon_B$ | 34.37%; 0.159 < 0.286 | ✓ |
| E1 and E1c ratios | 0.393, 0.294; 0.084, 0.0026 | 0.3926, 0.2939; 0.0836, 0.00255 | ✓ |
| Archive and notes counts | 0/57, 21, 35; 18/9, 41/36; two thirds; a quarter; 70–100× | as in the circle companion and the explicit-radius note | ✓ |
| Notes' and audit's ratios | 0.19–0.25, 0.9–1.4%; 0.24–0.29, 1.7–5.8% | as in the sources | ✓ values (scope: L-6, L-7) |

### `t3-question`: typed numbers and scene slots

| Quantity | Printed | Recomputed | |
|---|---|---|---|
| $C(K_{\rm E1})$; draws | 0.700; 290 of 400, "within about one standard error" | 0.70000; 290; $z=1.09$ | ✓ |
| $C_{\theta=1}(K)$; $\max\lvert\lambda\rvert$ | 0.748; 0.852 | 0.748; 0.85199 at θ = 2.5 (201-point slot grid and a 200,001-point check) | ✓ |
| Grid, band, $w$, $h$, λ | 54, 6, 1.016, 10.161, 0.75 | 54, 6, 1.0161, 10.1612, 0.75 | ✓ |
| Turn, $\lVert\text{turn}\rVert$, $M_\lambda$, $\epsilon_B$ | 50.1°, 0.847, 0.821, 0.413 | 50.139°, 0.84744, 0.82072, 0.41299 | ✓ |
| $\Delta C(0.2)$ | 0.001775 | 0.0017747 | ✓ |
| $\dot c_0$, $\dot c_1$; difference ≥ bound | 0.02642, 0.03759; 0.0111741 ≥ 0.0111737 | 0.026420, 0.037594; same | ✓ |
| $s_\star$, $s_\star(L)$, $s_{\max}$ (old) | 0.2864, 0.2864, 0.3085 (0.3135) | 0.286388, 0.286383, 0.308548 (0.313515) | ✓ |
| $s_{\rm end}$; share | 0.9746; 29% | 0.974562; 29.39% | ✓ |
| E1c guarantee; $s_{\rm end}$; share | 0.0585; 22.90; "a quarter of a percent" | 0.058468; 22.8961; 0.255% | ✓ |
| E5 low (scene slots) | 0.2230 < 0.2696; −0.01540 < 0.01540 | 0.22299, 0.26959, ±0.015397 | ✓ |
| Search shares; E1 rank | 17/1,536 (1.1%), 3 (0.2%), 9.1%, 15.0%; ranked first by $s_\star/s_{\rm end}$ | pinned.json; E1 has the top score of the 17 (0.287 against 0.219) | ✓ |
| E1 parameters | dt 0.25, θ ∈ [0.5, 2.5], R 0.1, H 6, σ 1, w = 0.1h, 32 × 128, 120 race points, seeds 1 and 2 | `PINNED.E1`, scene code | ✓ |

## 5. Items checked with no finding

- **The headline matches the report's Corollary `stage3_structural` with B11 and F2 applied.** It needs no hypothesis
  beyond the audit's.
- **No status label overclaims.**
  - "Audited by an agent … not a human proof check" and "Not proof-checked" are present.
  - Every computed radius is labelled numerical, as B4 requires. The engine's `rigor` field is `"numerical"` for E1
    and E1c.
- **Evidence provenance follows B3 throughout.**
  - 0/57 is attributed to the circle companion, and the lognormal check to the explicit-radius note.
  - The conservatism ratios are quoted with their generators, apart from the two scope details L-6 and L-7.
- **The E1 and E1c disclosures** (17 candidates or 1.1%; 3 or 0.2% after the amendment) appear wherever these examples
  are shown, in the scene foot, the text and the figure readouts.
- **The pinned values and the correction.** Every $s_{\max}$-dependent number uses the corrected values of
  `REPRODUCED.md`, and the old values are named only as "before the correction".

---

## Recheck 1 (M5-b, 2026-11-24)

**Inputs.**

- The "Patch round 1" sections of `review/handoffs/W5-S.md` and `review/handoffs/W5-Q.md`.
- The route contract's "Turn vocabulary" (`route-contract.md` sha256 `fc399a0d…`).
- The engine is unchanged (`6729873d…`).

`node --test tests/` passes **42/42**, including the new `story-numbers.test.js` (3 tests) and the updated
`limits-odds.test.js` (3 tests). I recomputed every changed or new number independently (scratch scripts, not the
stations' helpers).

**Hashes rechecked.**

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-structural.md` | `5d7442b80267e66452647aa4173621179bf655a5f54242617bb63c8905b01b14` |
| `content/22-stage3-limits/t3-limits.md` | `5b74303d0f85452d53597a835461a9c0ac3a5c8709d02a3ab345e3e614740e58` |
| `figures/t3-limits.js` | `cf057ee8a3431565a68301a7a581d75e94754b72761ba82d23939d77a572d611` |
| `content/19-stage3-question/t3-question.md` | `07c47972b6bfafd9d8f365442d4ba68c46f462ef284a79c4a5d157790d0517fa` |
| `scenes/coverage.js` | `067e8bf248d9592b68ce0da559e6b87eeb63d75b2195731007a8cf2e0acd4cce` |
| `tests/limits-odds.test.js` | `4bc14f5eea44a331713072f9510651a55a23c254f448879eb0e7e148ce638152` |
| `tests/story-numbers.test.js` (new) | `0b6545d32b18d69a7cffda658ca1ea2e381d6649e533e12ee0078be4cc612263` |

### Dispositions of the round-0 findings

| ID | Status | Evidence |
|---|---|---|
| **L-1** (moderate) | **resolved** | Item 3 (l. 44) now says that with a fixed radius smoothness has to come from θ, needs conditions, and can fail; it quotes the counterexample, and the explicit radius stays open (B12, F4). Panel 6's caption, its "Violated" line (`t3-limits.js` l. 292) and the fixed-reset exercise agree. **The counterexample rechecked:** the stretch's cost crosses $h/r_0^2$ at $s=2.1887431$. `edge().coverage` on the one-direction law gives 0.36311 at $s=2.1887$, 0.35354 at 2.18874, and 0 at 2.1888. The left limit is the stretch's mass, $0.7/2=0.350$, as the patch says; my 0.352 was a value taken at a finite distance. Residual wording: N-1. |
| **L-2** (moderate) | **resolved** | Exercise (b) (l. 183) now separates the cases. Gradients that all point one way give no turn and $M_\lambda=0$; gradients that are merely collinear can reverse the step, which is a 180° turn with $M_\lambda=\lVert b\rVert>0$, and then $M_\lambda>\epsilon_B$ is the hypothesis that can fail. The station uses the Turn vocabulary consistently: panel 2 and the list (E5 low, $M_\lambda=\lVert b\rVert=0.2230$), E3 as an outcome reversal, E4 with the turn undefined because $D_0=0$. Engine: E5 low, $b=[0.22299,0]$, $\lVert\hat D_1-\hat D_0\rVert=2$. Residual example mismatch: N-2. |
| L-3 | resolved | The quote is credited to the report's "Status and evidence". |
| L-4 | resolved in `t3-limits` | "A Rayleigh radius with a random sign". `t3-rate` l. 177 still says "Gaussian starts"; the request to W3-B is recorded. |
| L-5 | resolved | $F_\theta(\hat x,R)$, $\varrho_\theta(s\mid\hat x)$. |
| L-6 | resolved | The 41 of 187 applies to $n=2$ only; no count is given for $n=3$. |
| L-7 | resolved | Item 5, the exercise and the Card all give 3.1–5.8% (censored left out) and 1.7–5.1% (at their bound), matching the B3 table. |
| L-8 | resolved | See "New tests" below. |
| S-1 | resolved | "agrees with $s_\star$ to four digits". |
| S-2 | resolved | The bound is stated without proof in the notes; Auditor B re-derived it and defined $s_\star^{\rm par}$ (B11, B14). |
| S-3 | resolved in `t3-structural` | Statement, assumptions and Card: $C^2$ in ς, defined for every unit $\hat x$ (B5), jointly continuous with the first two derivatives. The same gap remains in `t3-question`'s box: N-4. |
| S-4 | resolved | "a continuous joint density". |
| S-5 | resolved | Step 2 now cites the ray-form identity $\langle\omega a_i\rangle=f_J(h)\langle\bar g_h,-\hat D_i\rangle$. |
| S-6 | resolved | Fixed-radius starts are excluded, including finite grids of starts at a fixed radius; finite direction grids with a random radius are allowed (l. 224 and the Card, l. 347). |
| S-7 | resolved | "explains the win … whenever it holds … sufficient, not necessary". |
| S-8 | resolved | Task 8 says finite plants with a fixed radius give no gradient at all, and the open case would not cover the studies. The report's own sentence is left for the author (W5-S request 3). |
| Chain order (note) | resolved | `tool-taylor` is now item 9, before `t3-radius`. |
| Q-1 | resolved | "Proved in the notes, with one exception". The notes prove links 1–6 and the second-order background comparison of link 7 in one line; the parent comparison is stated without proof (B11, B14). This now agrees with `t3-structural`'s Status. |
| Q-2 | resolved | The box and table add the training setting. The Card adds $f_J(h)>0$, the domain and setting, and "one update". |
| Q-3 | resolved | B11, B12 (with F4) and B14 are in the corrections list. |
| Q-4 | resolved | Under "Open": finite plants give no gradient at all; the open case is a fixed radius with continuous plants (B12), and settling it would not cover the studies. |
| Q-5 | resolved | `tests/story-numbers.test.js`; the numbers section names it. |
| Q-6 | resolved | "typically about one percent of the advantage or less: a median under one percent on the engine's seeded families, and about one to six percent on other generators". This is consistent with 0.80% (`t3-limits`), 0.49% and 0.34% (`t3-radius`), 0.9–1.4% (notes) and 1.7–5.8% (audit). |
| Q-7 | resolved | $C_{\theta=1}(K)$ in both number lines. |
| Q-8 | resolved | `drawGainE5` (l. 615–637) reads $\hat D_0$ and $\hat D_1$ from `arms()` on `C.examples.collinear`. It names the case from $\lVert\hat D_1-\hat D_0\rVert$ (reversal at $2-10^{-9}$, none below $10^{-9}$, otherwise the angle) and handles undefined directions. Engine at λ = 0.62: $\hat D_0=[1;0]$, $\hat D_1=[-1;0]$, turn 2. |
| Q-9 | resolved | Two side-by-side columns, each with "↓ feeds the headline". The caption says the radius uses the edge's rates but not the rate comparison; this matches the route contract's "Uses" for `t3-radius`. |

### New material checked

- **Task 1's answer key** (`t3-structural`).
  - It is correct and gradeable. The pieces are the setting, conclusion, range and hypotheses; the coarse mapping
    (scope → "better", closeness in cost → "near the boundary", hypotheses → "under certain assumptions") is declared
    a full answer, and the parent comparison is optional.
  - Every finer attribution under "Going further" is accurate. $P_H\succ0$ gives every ray a threshold radius. With
    $f_J(h)=0$ every rate is 0. The turn requires a change of direction, and a reversal counts, consistently with the
    Turn vocabulary.
- **The rest of `t3-structural`'s new text.**
  - The "Word by word" list matches `t3-question`'s table row for row.
  - E1c's family matches `PINNED.E1c` (dt 0.5, mass on [0.25, 4], drag 0.5, $R=1$, $H=6$, $K=[0.3107\ \ 0.3612]$).
  - "577 of the 1,278 candidates with a nonempty band": search-log, 1,508 nonempty, 28 empty.
  - Task 2's "0.0111737 ≤ 0.0111741" is correct.
- **The story's phone panel cycling** (code only, `scenes/coverage.js` l. 240–262, 670–700, 745–768). No finding.
  - `viewsOf` falls back to the old `focus`.
  - `nextView` only acts on narrow screens with two or more views, and a tap stops the timer.
  - `apply` resets the view index, and starts the 4.5 s interval only on narrow screens without reduced motion.
  - `destroy` clears the interval.
  - Drawing a view changes no number: the slots come from `slots()`, independently of the view.
  - The step texts name only panels in their `views` lists.
- **New and changed story numbers.**
  - **The dip.** $\theta=0.5$, "background ahead by 0.0195": my own per-plant coverage on the engine's direction law
    gives $-0.0194573$, and the slot `dipStep` gives $-0.0195$. Correct.
  - **Step 7's "single plants do" lose.** 452 (arm 1) and 172 (arm 0) of the 4,096 plant–direction pairs have a
    negative rate contribution $\omega a_i$, while every direction averaged over the plants is positive. Correct.
  - **Step 8's $s_{\max}=0.3085$** and $s_\star(L)$ agreeing with $s_\star$ to four decimals: correct.
  - **Step 9's band:** the two cheapest conditions, 0.602 and 0.655, lie in $[0.45,0.75]$; the next is 0.782. Correct.
- **New tests: meaningful.**
  - **`limits-odds.test.js`.** The parent constants are now **rebuilt from their formulas** out of `perPair` and
    `perNode`, with the correct pair index $k=\lfloor p/n_d\rfloor$. I checked `perPair.nd = 128`. The halves must
    sum to $\chi_2$ and $\Xi_3$. The radii are checked with the textbook root formula, which is independent of the
    engine's rationalized branch. All six worked values at each printed $s$, the scan ends and the three refinement
    estimates are fingerprinted, and the bound ≤ certificate ≤ truth checks at three steps remain. This closes L-8.
  - **`story-numbers.test.js`.** The 32 rows compare the printed string with the engine's value, formatted the same
    way, and check that the string occurs in the `.md`, so editing either side fails the test. It also checks the
    worded claims (a quarter of a percent, $\lvert z\rvert<1.5$, four decimals, E5's band and reversal, "numerical")
    and that every template slot exists. The "ranked by this very ratio" check tests only the declared rule string and
    candidate 92, not the ratios themselves. I confirmed separately that E1 tops all 17 eligible candidates (0.287
    against 0.219).

### New findings (no critical, no moderate)

| ID | Location | Severity | Evidence | Repair |
|---|---|---|---|---|
| N-1 | `t3-limits` l. 44: "such as a continuous density for θ and $\partial_\theta J\ne0$ at the edge (**the hypotheses of the edge form**, [[t3-edge-parameter]])" | minor | The audited edge form (F4 with M3's correction) assumes a **null critical set**, which is weaker than $\partial_\theta J\ne0$ at the edge, plus a **conic base measure** and a continuous joint density. $\partial_\theta J\ne0$ is Q&A part 2's condition. The conic base is exactly what a fixed radius lacks, so the edge form's hypotheses cannot hold as stated in this case. The parenthetical therefore misattributes. | "…such as a continuous density for θ and a θ-critical set of measure zero (the θ-conditions of the edge form; its conic base measure is what a fixed radius lacks)…" |
| N-2 | `t3-limits` l. 183, exercise (b): "If every training gradient points the same way … the turn hypothesis fails (**E5**)" | minor | E5's training gradients do **not** point the same way. Their $k_1$ components have both signs: 0.498, 1.200, 2.399, −0.052, −0.125, −0.250, −0.804, −1.936, −3.872. E5 has no turn because $D_0=[0.327;0]$ happens to be a positive multiple of $-b=[0.287;0]$, so it is an instance of the second, "only collinear" case, at a λ range where no reversal occurs. | Drop "(E5)" from the first case, and say in the second: "(E5: at its default threshold $D_0$ is a positive multiple of $-b$, so no turn for any λ; at the low threshold it is a positive multiple of $b$, so the step reverses past $\lambda^\ast$)". |
| N-3 | `t3-question` l. 113: "$s_{\max}$ is the admissible step length: the longest step for which **every bound of the model stays valid**, because every bounded cost stays within half of its parent value" | minor | The cost brackets of `t3-intervals` hold for **every** step, however long (audit B, beginner trap 9). Beyond $s_{\max}$ what fails is the radius theorem's use of them: the Taylor window, and the tail constant $T_i$ evaluated at $s_{\max}$. The "because" clause states the right criterion. | "…the longest step for which the radius theorem's bounds apply: every bounded unit cost stays within half of its parent value…" |
| N-4 | `t3-question` l. 144, headline box: "its radius has a density that is twice continuously differentiable and jointly continuous on the threshold annulus" | minor | This is S-3's gap, now fixed in `t3-structural` and present in `t3-radius`, but not here. The joint continuity of the **first two derivatives** is what makes $\varphi''(\hat J)$, $\bar\varphi_2$ and $\bar\varphi_3$ continuous and finite, and B5 adds "defined for every unit direction". | "…a density on the threshold annulus that is $C^2$ in the radius, defined for every direction, and jointly continuous with its first two radial derivatives". |
| N-5 | `tests/limits-odds.test.js` | minor | The station's new numbers for the L-1 counterexample (radius 1.3537, the drop 0.350 → 0 at $s\approx2.18874$, 35% of the mass) are not fingerprinted. An engine change to `edge()` or the flat family would not flag them. | Add a gallery check: on the one-direction fixed-radius law, `edge().coverage` at $s=2.1887$ is within 0.02 of 0.35, and is 0 at $s=2.1888$. |

**Observation for the coordinator** (route contract, not a lesson). "Turn vocabulary" glosses the direction reversal
as "(the F5 jump case; E4's mechanism in a 1D gain)". In E4, $D_0=0$, so $\hat D_0$ and the turn are undefined. E4
is the degenerate limit $D_0=0\cdot b$, $\lambda^\ast=0$, of the jump case, not a reversal. The stations handle this
correctly ("a scalar gain could at most reverse the step"). The contract's gloss could say "E4 is its degenerate limit,
$D_0=0$".

### Recheck 1 summary

| File | Round-0 findings | Resolved | Partly | Not | New |
|---|---|---|---|---|---|
| `t3-structural.md` | 8 minor + 1 note | 9 | 0 | 0 | 0 |
| `t3-limits.md`, figure, test | 2 moderate + 6 minor | 8 (L-4: `t3-rate` copy pending elsewhere) | 0 | 0 | 3 minor (N-1, N-2, N-5) |
| `t3-question.md`, scene | 9 minor | 9 | 0 | 0 | 2 minor (N-3, N-4) |

Every printed number, old and new, reproduces with engine `6729873d`. Nothing is called proof-checked.
