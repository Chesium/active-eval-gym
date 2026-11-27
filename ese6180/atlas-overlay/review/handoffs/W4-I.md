# Handoff W4-I: `t3-intervals` (Lemma `stage3_intervals`)

Writer W4-I, 2026-11-23. Station `t3-intervals` (Part 21) and its two figures. No git operations. No file outside the
owned list was edited in this repository. In RL Atlas I wrote only the ignored folder
`browser-check-results/overlay/w4-i/` (check script, provenance script, reports, screenshots).

## Files

Paths are relative to `ese6180/atlas-overlay/`. Hashes were taken after the final build and check.

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `50d608c2ddfcddc50cf4e45b32909c2175164802e1a868e24b20121169647b06` |
| `figures/t3-intervals.js` (registers `interval-recursion`, `certificate-ellipses`) | `ae135a5ca16afc7dd9f44b33f16a1c5b56a47b3fc9e94d812c8e2d54285db264` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-check.js` (browser check; evidence) | `c8d994f22e71898bb00ac98d461ec800cec2297af3b11810209814c95d92fa67` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-numbers.js` (recomputes every quoted number) | `acda9bc615e9d24950743c4dfcfe7cf9e6d868766d0c46a1459f2666dea28cbb` |
| RL Atlas `browser-check-results/overlay/w4-i/numbers.txt` (its output) | `9655d07c4c2b23b40a75abd74a007de5d9ead171f77351efef4057842933caa2` |

**Front matter.** `kind = "result"` (from `overlay.toml`), `time = "discrete"` (as `t3-turn`, `t3-edge`),
`prereqs = ["t3-setting", "tool-matrix-order", "tool-taylor"]`, four `personal note` sources, all `review = "pending"`.

**Textbook sections.** The question → objects recalled → what went wrong before (the envelope) → why the statement
looks like this (goal, obstacle, moves 1–5, what falls out) → statement → proof (8 steps) → worked example $H=2$ by
hand → $H=6$ numbers and masses → figures → non-example (tight only for short steps) → assumptions → status →
6 exercises with worked answers → uses. **Card:** `statement`, `intuition`, `assumptions`, `proof`, `uses`.

**Figures.**
- `{{loewner-polar step}}` (W3-T3's figure, reused with its "worked step" preset) in Move 3.
- `{{interval-recursion}}`: left, polar curves of $\hat x^\top Z_j\hat x$ and $\pm\hat x^\top\overline Z_j\hat x$ for
  $j=0\dots H$ (zero circle, scale circles, red violation arc, probe direction, as in `loewner-polar`); right, the unit
  cost along $s$ (true, linear, quadratic, bracket band; `s_max` and current $s$ marked) with a **costs/errors** toggle
  (errors: log–log gaps and the line $s^3T_i$, solid up to $s_{\max}$, dotted beyond) and a **linear s / log s** toggle.
  Controls: arm, $j$, log-$s$ slider plus pills ($0.1$, $0.2$, $s_{\max}$, $0.5$, $1$, $2$), continuous $\theta$, $\phi$.
  $Z_j$ is "true minus truncation": `intervals()` on the family with horizon $j$ (`withParams(…, {H: j})`).
- `{{certificate-ellipses}}`: start plane of one plant node; true acceptable ellipse, inner set $\{x^\top\mathcal U_ix\le
  h\}$ (shaded, certainly accepted), outer set (dash-dot), undecided ring (gray), parent ellipse (dotted). Gaps are
  magnified about the true boundary by a 1-2-5 factor (shown on the figure) or drawn at true scale. Toggle arm 0/1
  (`--arm0`, `--arm1`). Readouts: this plant's three masses on the engine's 128 directions, and `certificate()` for the
  whole law with $\underline C_1-\overline C_0$ and the true difference.
- Buttons use `data-arm`, `data-view`, `data-scale`, `data-s`; no `data-mode`. Readouts use `.stage3-readout`; numbers
  carry `data-q`/`data-v` for checks. DOM-free helpers are exported as `RL.toolbox.intervals` (a sub-key; the
  `RL.toolbox` object is not overwritten).

## Symbols

Walkthrough notation of the route contract throughout: $\overline Z_j$ (report $\mathcal R_j$), $Z_j$, $\hat J$,
$\gamma_i$, $T_i$, $s_{\max}$, $C(K)$ (report $C_J$), $S_K$, $a_i$, $k_i$, $\hat D_i$. New in this station (not in the
route-contract table): $V_{j3}$, $V_{j4}$, $S_{jk}$, $P^{(1)}$, $P^{(2)}$, $W^{(1)}$, $W^{(2)}$, $E=-B\Delta$, $G_1$, $G_t$,
$W_t$, and the certificate matrices $\mathcal U_i(\theta)$, $\mathcal L_i(\theta)$ (report symbols). The station warns
once that $E$ is not $\mathbb E$ (B1). The old envelope's cost along a ray is written $J_z(r)$, not $\varphi$, because
$\varphi$ is reserved for coverage along a ray in `t3-radius`.

## B6 and B2 wording, as taught

The statement adds: $S_{H0}=P_H(K,\theta)$; the tail uses the unit-move $V$'s; the certificate sets live in $\Omega$
with $\mathcal U_i(\theta)$, $\mathcal L_i(\theta)$; homogeneity for every real $s$; $s_{\max}$ arbitrary, constants
depend on it. The "multiplication never lowers the degree" sentence is in Move 1 and proof Step 2. Spectral, not
entrywise, is in the statement and assumptions. Trap 8 (degree sorting matters for the tail, not the bracket) is an
exercise with the audit's 550 / 4.5× numbers. Traps 1, 9, 10, 11 are each taught where they arise.

## Worked numbers and provenance

All from the engine `lab/coverage.js` (sha256 `c522fd42…`) on the pinned E1 ($K=[2.3689\ 3.0373]$, $h=10.161$,
$H=6$, 32 θ nodes × 128 directions, $s_{\max}=0.3135$ "largest" from `constants()`), recomputed by
`w4i-numbers.js` (output `numbers.txt`).

- **$H=2$, $\theta=1$, unit move $\hat D_1$** (`intervals()` on `withParams(E1, {H: 2})`): $E$, $G$, $G_1$, $W$,
  $K^\top\hat D_1$, $W^{(1)}$, $W^{(2)}$; $S_{20}$ (equals `t3-setting`'s $P_2$), $S_{21}$ and $S_{22}$ with each term
  matrix; $V_{13}$ (two terms), $V_{14}$; eigenvalues $1.438$, $-3.014$ ($10^{-3}$); $|V_{13}|$, $\overline Z_2$, $Z_2$
  ($=V_{13}+V_{14}$ to $1.6\times10^{-16}$); $P_2(K+\hat D_1)$; $\lambda_{\min}(\overline Z_2-Z_2)=-1.5\times10^{-16}$ (exactly
  $0$: the bracket touches at $105.86^\circ$, where $Z=\overline Z=1.522\times10^{-3}$), $\lambda_{\min}(\overline Z_2+Z_2)=3.29\times10^{-4}$;
  at $(1,0)$: $2.7849$, $2.0888$, $2.2469$, true $2.2444$, half-width $0.00313$; $g_z=[0.7193\ {-0.0468}]$,
  $\langle g_z,\hat D_1\rangle=-0.6961$; $T(H{=}2)=3.0946\times10^{-3}$, $0.3^3T=8.356\times10^{-5}\ge\|\overline Z_2(0.3\hat D_1)\|=8.281\times10^{-5}$.
- **$H=6$, $\theta=1$**: $P^{(1)}(\hat D_1)$, $P^{(2)}(\hat D_1)$; $(1,0)$: $\hat J=5.4025$, $a_1=1.0161$, $k_1=0.5176$,
  $a_0=0.5217$, $k_0=0.1132$; $\|G\|=1.0992$, $\|B\hat D_i\|=0.2519$, $\gamma=1.1781$; per-step $\|V_{j3}\|$, $\|V_{j4}\|$;
  $T_1=0.08337$, $T_0=0.09884$; $T_1=0.0647/0.0834/0.1825$ at $s_{\max}=0.1/0.3135/1$; costs along $s$ at
  $0.1,0.2,s_{\max},0.5,1,2,3$; $\|\overline Z_H\|/(s_{\max}^3T_i)\le0.684$ over all nodes and arms. My sum for $T_i$
  equals `constants().perNode` to $5.9\times10^{-16}$ (relative) at every node and arm; the figure uses the same sum
  at continuous θ.
- **Masses** (`certificate()`) at $s=0.1,0.2,s_{\max},0.5,1,2$; `scan()`: $s_{\rm cert}=0.7296$, $s_{\rm end}=0.9746$.
  **Quadrature:** doubling θ nodes moves certificate masses by $\le2.2\times10^{-8}$ and true coverages by
  $3.9\times10^{-15}$; doubling directions by $\le3.3\times10^{-15}$.
- **Ray masses** ($\theta=1$, $(1,0)$, arm 1, $s_{\max}$): radii and $F$ for $\mathcal U$, true, $\mathcal L$, parent.
- **Idealized absolute-curvature envelope (new evidence, numerical).** Per ray, $C$ = max of $|J''(r)|=|2\hat x^\top
  P^{(2)}(K+r\hat D_i;\hat D_i)\hat x|$ on a 41-point grid of $[0,s]$ (201 points for the single ray). A grid maximum
  is $\le$ the supremum, so this envelope is narrower than any valid one. Certified $\underline C_1-\overline C_0$:
  $0.000835/0.001082/0.000599$ at $s=0.1/0.2/s_{\max}$, against signed $0.000999/0.001741/0.002234$ and true
  $0.001003/0.001775/0.002368$. Ray: envelope $[5.03306,5.13480]$, signed $[5.13382,5.13579]$, true $5.13428$.
- **Exercise 1** (scalar, $a=1.2$, $b=1$, $k=0.7$, $\delta=-0.1$, $R=0.5$, $H=2$): engine `intervals()` gives
  $1.55625$, $0.037$, $0.0117$, $-0.0002$, $0.00005$, $\overline Z=0.00025$, $Z=-0.00015$, $P_2=1.6048$, as by hand.
- **Quoted from sources, not recomputed:** 0 of 201 updates, largest $-0.156$, rise up to $0.203$ (05, after
  Proposition `stage3_envelope`); median 186× and 30× (q_and_a.md, envelope Q&A); 33/62/182 of 265 (certificate-
  strength note); audit check-2 numbers (3,000 instances, $7.7\varepsilon_{\rm mach}$, 0.9999998 over 37,219 points,
  parity $5.6\times10^{-17}$, $1.1\times10^{-16}$, $6.9\times10^{-18}$, mutations 550 and 4.5×); E1 typicality 1.1%.

## Sources

All `kind = "personal note"`, `review = "pending"`:
1. `05b_stage3_boundary_targeting.tex, Lemma stage3_intervals (sha256 22ac7cc1); notes 2026-11-19 T10; audit links-5-7.md` (the locator given in the brief).
2. Chain note §7 T10 and §8 `COV-ENV` (sha256 `e6920e03`); certificate-strength note (sha256 `ce84c846`).
3. `05_theoretical_results.tex`, Proposition `stage3_envelope` (sha256 `e2b6f9b5`); `q_and_a.md` (sha256 `548640be`).
4. `audit/links-5-7.md` (B6, B2, §4, traps, §6 row 2) and `audit/checks/b/b2_t10_bracket.py`.

Frozen hashes were re-checked: all five source files match.

## Checks run

- **Build.** `powershell.exe … python build.py --course course/ese6180` (Windows Python): 0 warnings, 0 errors;
  "4 parts, 23 stations (14 written), 14 scripts, 1 styles, 13 sources (0 changed)". The public `rl_atlas.html`
  contains no overlay ID (grep count 0).
- **RL Atlas `node --test`** (Windows node): 98/98 pass. **Overlay** `node --test ese6180/atlas-overlay/tests/`: 30/30.
- **Browser** (`w4i-check.js`, playwright-core, Chrome 158.0.8127.36): Textbook and Card × light and dark × 1440 and
  390 px = 8 views.
  - `.katex-error` 0, unknown commands 0, page overflow 0, overflowing displays 0, unresolved `\ref` 0, raw list
    markers 0, page errors and console errors 0, external requests 0. The only "wide element" is KaTeX's internal √
    SVG path (not visible overflow, as W3-T3 noted). Displays shrunk by the atlas's fitter at 390 px: all at ≥ 79%.
  - **Engine agreement:** 94 comparisons of on-screen `data-v` numbers against `RL.coverage` called independently in
    the page (`intervals()` at the figure's θ, arm, $s$, φ; `certificate()` at the figure's $s$ and arm; the node's
    θ). All agree to $10^{-9}$ relative; most are identical.
  - **The bracket contains the truth:** no red violation arc in any `interval-recursion` state (7 states per width,
    including $s=2>s_{\max}$, θ = 2.2, arm 0, $j=0,1,2,3,6$); the band's ends bracket the true value in every
    checked state; `certificate-ellipses` reports "between the certificate boundaries in all 128 directions" in all 5
    states per width, and the plant masses are ordered.
  - Every interaction changed the readout (arm, $j$, pills, slider by keyboard, θ, φ, views, scale, node).
  - Screenshots (29 PNG) and `report.json`: `C:\C\rl_atlas\browser-check-results\overlay\w4-i\`. Edge was not run.
- **Visual review.** Fixed after review: a list item containing a display (the atlas list parser needs one line per
  item), a wide statement line that let the equation number overlap at 390 px, three wide displays (now `aligned`),
  the certificate legend overlapping the ellipse (moved below), too-faint magnification (target gap 16 px), straight
  quotes, and a plain-text `Z̄_H` in the summary.

## Open issues and requested shared changes

1. **Engine: `intervals().loewner.ok` gives false negatives at short steps** (Engine engineer). Its tolerance is
   $10^{-12}(\|\overline Z_H\|+\|Z_H\|)$, but $Z_H$ is a difference of $O(\|P\|)$ matrices, so rounding is
   $O(10^{-16}\|P\|)$. Example: E1, θ = 1, $H=2$, $\Delta=0.3\hat D_1$: $\lambda_{\min}(\overline Z-Z)=-2.26\times10^{-16}$
   against a tolerance of $1.6\times10^{-16}$, so `ok: false`, although the bracket is exact (it touches; see the
   worked example). Suggest a tolerance relative to $\|P\|+\|P_{\rm new}\|$ (as auditor B's "1000 ε × cost scale").
   My figures do not use `loewner.ok`; they use $10^{-12}(1+\|P\|+\|P_{\rm new}\|)$.
2. **New evidence for the author and Auditor B.** The idealized-envelope comparison (a quarter of the true advantage
   at $s_{\max}$, against 94% for the signed bracket) is computed here, not taken from the notes or the audit. It is
   numerical (grid suprema) and on E1 only, and the station says both.
3. **Card styling** (mechanism owner): an ordered list in a Card shows both the number and a bullet ("1. •"). The
   same happens in `t3-turn`'s Card. It looks like a shared CSS rule, not content.
4. **Glyph:** "D̂₀" with a combining circumflex renders with the hat offset in Chrome's UI font, in my buttons and
   in `t3-edge`'s. A shared convention (for example `D̂<sub>0</sub>` in an italic serif span) would fix all figures.
5. **Notation table** (coordinator): consider adding $\mathcal U_i,\mathcal L_i$ (certificate matrices) and $V_{j3},V_{j4}$
   to `notation.toml` / the route contract; the station defines them locally.
6. **Planned links** render as planned: `t3-rate`, `t3-radius`, `t3-grid-certificates`, `t3-limits`.
7. **For the `t3-radius` writer:** the station hands over $\hat x^\top P_H(K+s\hat D_i)\hat x=\hat J-sa_i+s^2k_i+e$ with
   $|e|\le\hat x^\top\overline Z_H\hat x\le s^3T_i$, and the E1 numbers at θ = 1 (above). Trap 11 (per-direction
   remainder vs $s^3T_i$) is illustrated with $9.86\times10^{-4}\le1.00\times10^{-3}\le2.57\times10^{-3}$.
8. **Engine hash drift (informational):** `examples/pinned.json` records engine sha256 `6cb32f08…`; the current
   `lab/coverage.js` is `c522fd42…`. `pinned.test.js` still passes, so the pinned numbers are unchanged.

---

## Round 2 (2026-11-24): the $s_{\max}$ correction and math review M3

Round 1 numbers above are kept as a record; where they differ, **this section supersedes them**.

### Hashes after round 2

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `7cb22186d4a8f0d8eceb4fe84a0fcd6adb31c5595e9b01271ac157c890965898` |
| `figures/t3-intervals.js` | `d590b639d4625ef3f5c9bef0a518af4ecc49795a773eb5c3f5f4d2951afc8b22` |
| `lab/coverage.js` (engine used; not edited) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-check.js` | `6f960264c6213c4fbc8a1425962d192fae2c4330ba257c08d58030dd6f493759` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-numbers.js` | `de1b3d814bcbbfaa5d7219c68e6679c5a7b8ddb2f65b208520b6b96bc5e82306` |
| RL Atlas `browser-check-results/overlay/w4-i/numbers.txt` | `6f42eb99e3cdbbfaa07a264dcdda834b62cdd7b53d2e9d71b0473fbfa60511a5` |

### 1. The $s_{\max}$ correction (W1-E round 3)

`w4i-numbers.js` was rerun on the corrected engine: E1 $s_{\max}=0.308548$ (dense admissibility check, numerical).
Every text number evaluated at $s_{\max}$ was updated, and the station now says once where $s_{\max}$ comes from:

- envelope section: $0.000638 / 0.002221 / 0.002348$; ray $[5.03970, 5.13825]$ (width $0.0986$), $[5.13731, 5.13919]$
  (width $0.00188$), truth $5.13775$;
- **the share claim, confirmed by my own rerun at full precision:** signed bracket $0.94570$ → **94.6%**, idealized
  envelope $0.27151$ → **27.2%** of the true advantage (matches the reviewer);
- Move 4: $T_1=0.0647/0.0829/0.1825$ at $s_{\max}=0.1/0.3085/1$;
- $H=2$: $T=3.0934\times10^{-3}$, $0.3^3T=8.352\times10^{-5}\ge8.281\times10^{-5}$ (unchanged);
- $H=6$: $\gamma_1=1.1769$, weight $3.68$, $T_1(1)=0.08289$; the $s_{\max}$ row $5.13775/5.08898/5.13825$,
  $-5.0\times10^{-4}$, $9.4\times10^{-4}$; three strengths $9.39\times10^{-4}\le9.55\times10^{-4}\le2.43\times10^{-3}$;
  ratio at most $0.686$;
- masses at $s_{\max}$: arm 0 $0.707437\le0.707489\le0.707545$, arm 1 $0.709766\le0.709838\le0.709872$;
  certified $0.002221$, true $0.002348$;
- non-example: $T_0=0.09814$, $s^3T_0=2.650<2.785$ (the point stands);
- exercise 5: bracket $[5.137314, 5.139191]$, truth $5.137753$; radii $1.406129/1.406326/1.406386$, shares
  $0.627903/0.628006/0.628037$;
- Card: the same $s_{\max}$ numbers.

Unchanged and re-verified: every $H=2$ matrix, the costs at $s\ne s_{\max}$, masses at $s=0.1,0.2,0.5,1,2$,
$s_{\rm cert}=0.7296$, $s_{\rm end}=0.9746$, the $H=6$ coefficients and $V$ norms. For item 7 above, the
`t3-radius` handover numbers are now $9.39\times10^{-4}\le9.55\times10^{-4}\le2.43\times10^{-3}$.

**Slider cost.** The figures call `constants()` **once per page** (in the shared `setup()`, cached); no slider calls
it. It uses the default dense check, so the figures show the corrected $s_{\max}$ (0.3085). The readouts label it
"admissibility checked densely over all of Θ; numerical" (they would say "admissible at the quadrature nodes only"
if the engine fell back to nodes). The `interval-recursion` caption states $s_{\max}=0.3085$ and its provenance.
Per-slider engine calls remain `intervals()` and `certificate()` (about 1 ms each).

### 2. Math review M3 (`review/math-wave34a.md`), all 8 minor findings fixed

- **I1** (one pass gives the interval for any $s$): now "one pass gives the center for every $s$; the half-width
  needs a cheap rerun of the $\overline Z$ recursion per $s$ (or $s^3T_i$ from the same pass, for $s\le s_{\max}$)".
- **I2** (growth blamed on $G_1$ alone): now names both causes, says the $s^4$ injections dominate at $s=3$, and
  gives the decomposition, **confirmed by my own rerun** (`numbers.txt`, "round 2"): $\hat x^\top\overline Z_H\hat x/s^3$
  at $s=3$ is $0.058$ full, $0.051$ with $G$ for $G_1$, $0.037$ without $|V_{j4}|$, $0.029$ both; at $s=1$:
  $0.038/0.037/0.031/0.029$.
- **I3** (quadrature scope): now stated for the three listed steps, **measured** at each: plant-node doubling moves
  certificate masses by $7.1\times10^{-10}$ ($s=0.1$), $2.1\times10^{-8}$ ($s_{\max}$), $9.2\times10^{-8}$ ($s=0.5$);
  true coverages by $\le4.7\times10^{-15}$; direction doubling moves every mass by $\le1.2\times10^{-14}$ (text:
  $1.3\times10^{-14}$ as an upper figure). No printed digit changes.
- **I4**: "about two curvature terms, $2k_1s^2=0.0985$", with the reason ($C=2k_1$ on this ray).
- **I5**: "$2H-1$ coefficients beyond the linear one".
- **I6**: the four facts are proved for $2\times2$ in `tool-matrix-order` and carry over to $n\times n$ given the
  spectral theorem, which that station recalls but does not prove.
- **I7**: the exercise now assumes the degree-3 and degree-4 products vanish (as for $H=1$), and says why one exactly
  quadratic ray is not enough.
- **I8**: "absolute values at third and fourth order" (Move 3 and the Card; also "worst-case only what comes after
  it" in the envelope section); $a_i$ now points to the recall in §2, with [[t3-edge]] as the station that averages it.
- **I9**: the $s_{\max}$ items, done in part 1.

### Checks run (round 2)

- Build (Windows Python): 0 warnings, 0 errors; "4 parts, 23 stations (19 written), 20 scripts, 1 styles,
  13 sources (0 changed)".
- RL Atlas `node --test` (Windows node): 98/98. Overlay `node --test`: 39/39.
- Browser check (Chrome 158.0.8127.36): 8 views, 0 errors, 0 page errors, 0 external requests; **106** engine
  comparisons (now including the displayed $s_{\max}$ against an in-page `constants()`), all agree; no red arc in
  any state; the truth lies between the certificate boundaries in all states; every interaction changed the readout;
  displays shrunk to at least 79% at 390 px. 29 screenshots and `report.json` refreshed in
  `C:\C\rl_atlas\browser-check-results\overlay\w4-i\`.

### Still open

Items 1 (engine `loewner.ok` tolerance), 3 (Card list styling), 4 (D̂ glyph) and 5 (notation table) above. Item 8
is moot: the engine changed again with the correction.

---

## Round 3 (2026-11-24): beginner review R3 (`review/beginner-wave34.md`)

All 1 moderate and 7 minor findings on `t3-intervals` fixed, plus the cross-station letters and X3. Round-2 text
is superseded where it differs.

### Hashes after round 3

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `0508d0d7256686f540b1b962a97cd1f3ac03f8851f7909912c1aac7530531102` |
| `figures/t3-intervals.js` | `a8adb609dd7f9cbedee01091a922190d339222674103cd148d172b93800d4578` |
| `lab/coverage.js` (engine used; not edited) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-check.js` | `c4136a03fd15003137a94b6dcb15fceb3f9b4c68872103b17e8ea272fb26dd3d` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-numbers.js` | `74572ac5d6cebf7e310580695e128b29ccad8323c944b7c82e5157c0d867124b` |
| RL Atlas `browser-check-results/overlay/w4-i/numbers.txt` | `5dde86401d1a6d2053d1b21e8af457f55c74f10d3c6114b7dafc367c3d192889` |

### Moderate (I1): scope of the evidence and the selection sentence

- **94.6% scoped.** The sentence now reads "In E1 (one family, at one gain, at the one step $s_{\max}$) …", says
  not to read it as typical, and points to the selection paragraph.
- **New evidence, computed for this round** (`w4i-numbers.js`, "round 3"; the 20 declared seeded families of
  `tests/radius.test.js`, each at its own quadrature law, gain and dense $s_{\max}$). At $s_{\max}$:
  - the true advantage is positive in 10 of 20;
  - the signed bracket certifies it in 3 of those, keeping 79.7%, 57.3% and 33.3%;
  - the idealized envelope (41-point grid suprema; numerical) certifies it in none;
  - the signed bracket's lower bound exceeds the envelope's in 20 of 20.

  The station states this. A median is not given, because 7 of the 10 shares are negative.
- **Selection sentence replaced.** It now matches `examples/pinned.json` and `t3-radius`. E1 passed the criteria,
  including the turn of at least 15°, and was **ranked first by the largest $s_\star/s_{\rm end}$** (preferring
  $\dot c_0>0$). $s_\star$ is built from these brackets' $T_i$ (through $\Lambda_i$, $\Lambda^{\rm sq}_i$ and $\Xi_3$),
  so E1 was selected partly for how well its brackets do. The ranking used the old $s_{\max}$, and every criterion
  still holds. "How much of the advantage the certificate keeps is a property of E1."

### Minor

- **I2:** the direction angle is $\alpha$ in the figure (slider, readouts, probe label) and in the caption; φ is
  reserved for ray coverage.
- **I3:** $\Omega=\Theta\times\mathbb R^n$ recalled in §2.
- **I4:** the signed error is now $z_i$ and the half-width $e_i=\hat x^\top\overline Z_H\hat x$, matching `t3-radius`,
  with one sentence saying so.
- **I5 (figure labels).**
  - SVG text is at least 13 user units, in viewBoxes resized to 340 and 360. The measured minimum rendered size is
    12.2 px (`interval-recursion`) and 11.6 px (`certificate-ellipses`) at 390 px, and ≥ 12.4 px at 1440 px. The
    browser check now fails on any SVG label under 11 px, in every interaction state.
  - There are no raw underscores and no combining accents in SVG text (also checked). Subscripts are tspans, and
    Z̄ is an overlined tspan. Hats in buttons and readouts are typeset by the page's KaTeX.
  - The corner y-tick label next to the first $s$ tick is no longer drawn.
- **I6:** "errors" now also selects "log s", and the caption says so.
- **I7:** the envelope constant is $\kappa_z$, noting that the report writes $C_z$; this also applies to the ray
  ($\kappa=2k_1$) and the exercise. The full-expansion coefficients are $P^{(k)}$, not $S_{\theta k}$.
- **I8:** the certificate legend moved below the plane with 17-unit rows (no overlap at 1440). It is 13 units, which
  renders at ≥ 11.6 px at 390. Its rows were reworded without formulas.
- **X3 (two rays):** kept, and cross-linked. §example says this is θ = 1 exactly, while `t3-radius` uses the node
  θ = 0.9931, "so its digits differ slightly". It also names the two jobs: the bracket on the **cost** here, and its
  conversion to a bound on **coverage** along the ray there.
- **Cross-station letters:** $e$ (I4), φ (I2) and $C$ (I7) resolved on this page. I suggest the coordinator add
  $e$ (half-width) and $z_i$ (signed error) to the contract's scoped symbols.

### Checks run (round 3)

- Build (Windows Python): 0 warnings, 0 errors; "4 parts, 23 stations (22 written), 21 scripts, 1 styles,
  13 sources (0 changed)".
- RL Atlas `node --test`: 98/98. Overlay `node --test`: 39/39.
- Browser check (Chrome 158): 8 views and 26 interaction states, 0 errors, 0 page errors, 0 external requests.
  - 106 engine comparisons, all agreeing.
  - No red arc in any state; the truth lies between the certificate boundaries in all states.
  - Every interaction changed the readout.
  - Every SVG label renders at ≥ 11 px; no raw markup in SVG.
  - 29 screenshots refreshed.

### Still open

Unchanged from round 2: engine `loewner.ok` tolerance, the Card ordered-list styling, and the notation-table
suggestion. The D̂ glyph issue is resolved in this station by KaTeX.

---

## Polish (2026-11-24): rechecks M3-b and R3-b

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-intervals.md` | `93dcc2fef32c5b5fe2ae5f6cc8c236818e09d180c6ef5fdc70d91b9a95a6ed26` |
| `figures/t3-intervals.js` (unchanged since round 3) | `a8adb609dd7f9cbedee01091a922190d339222674103cd148d172b93800d4578` |
| RL Atlas `browser-check-results/overlay/w4-i/w4i-numbers.js` | `7d02e9a3ba00b157e55beef83bddc8e6dd1c91fd1038874e591dab0234fd2d1b` |
| RL Atlas `browser-check-results/overlay/w4-i/numbers.txt` | `c7e5b3fd2e32c2628e147f40853db01e10057db0fc47c50ea9d292e20923de37` |

- **M3-b N-I1.** The ordering claim now reads "larger … in all 16 families with a nonzero turn; in the other 4 the
  turn is zero, the two arms coincide and the true advantage is exactly 0, so there is nothing to certify". The
  count sentence adds "4 have no turn, and of the 16 others the true advantage at $s_{\max}$ is positive in 10".
  Verified in `w4i-numbers.js` ("polish"): zero turns at $k=4,9,14,15$ ($\lVert\text{turn}\rVert\le1.1\times10^{-16}$,
  true advantage $0$); 10 of the 16 others are positive.
- **R3-b N2 and I4.** The half-width is now $\bar z_i=\hat x^\top\overline Z_H\hat x$, which is $e_i$ nowhere on the page.
  The cross-reference now says that `t3-radius` uses the same two letters, $z_i$ and $\bar z_i$, in the same meanings, and
  that the pair mirrors $Z_H$ and $\overline Z_H$. `t3-radius` l. 49 still says "[[t3-intervals]] writes the signed
  error as $e$"; W4-R is fixing that side.
- **Checks.** Build (Windows Python): 0 warnings, 0 errors. Overlay `node --test`: 39/39. Browser check: 8 views,
  0 errors, 106 engine comparisons agree, every SVG label ≥ 11 px, all interactions change the readout.
