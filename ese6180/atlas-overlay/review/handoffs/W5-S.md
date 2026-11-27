# Handoff W5-S: `t3-structural` (the destination) and `t3-limits`

Writer W5-S, 2026-11-24. Stations `t3-structural` (Part 21, `kind = "result"`) and `t3-limits` (Part 22, concept), with
the figures `failure-gallery` and `targeting-odds`. No git operations. In this repository I wrote only the files below.
In RL Atlas I wrote only the ignored folder `browser-check-results/overlay/w5-s/` (check script, numbers scripts and
their output, reports, screenshots, and a frozen copy of the bundle under test).

## Files

Paths are relative to `ese6180/atlas-overlay/`. Hashes were taken after the final build and checks.

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-structural.md` | `5e26e7a871c2d7bf2040601c6a253aa8ccb30cb39ccee94538a063e28e32b710` |
| `content/22-stage3-limits/t3-limits.md` (new folder) | `2cea03aa756ba5ffd403e60d0f92d174b17592598a1996cc66fe38cdb3b1c795` |
| `figures/t3-limits.js` (registers `failure-gallery`, `targeting-odds`; exports `RL.toolbox.limits`) | `ba26ca9e2efe884a0281be0b29d3b5b5c6b12888fc4e10a87dd75646b355afbc` |
| `tests/limits-odds.test.js` (new; I own it) | `434d7c63027ce2c9f539a8d6adc14eead227b23da9177b6db1460732a29830bd` |
| `review/handoffs/W5-S.md` | this file |
| RL Atlas `browser-check-results/overlay/w5-s/w5s-check.js` | see "Checks run" |
| RL Atlas `browser-check-results/overlay/w5-s/numbers/numbers.js` → `numbers.txt` | `646e5691…` → `707b5f85…` |
| RL Atlas `browser-check-results/overlay/w5-s/numbers/odds.js` → `odds.txt`, `odds-recs.json` | `96da914f…` → `df931e19…`, `d0a9efe8…` |
| RL Atlas `browser-check-results/overlay/w5-s/bundle-under-test.html` | `95d872a226a5a9832a663f2b6fa67c5b21923ad255b6b0ee5cce420c1fdc4c0c` |

Engine under test: `lab/coverage.js` sha256 `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b`, the engine
**after** W1-E round 3 (dense admissibility). Every number below is from it.

## What the stations contain

**`t3-structural`** (`kind = "result"`, `time = "discrete"`, `prereqs = ["t3-rate", "t3-radius"]`, seven `personal note`
sources, all `review = "pending"`: report sha256 `22ac7cc1`, explicit-radius note `f385bce0`, Q&A 2 `c275e741`, the
walkthrough plan, audit B (B3, B11, B12, B14), audit A (F2, F4), `examples/REPRODUCED.md`).

Textbook: the question → **the headline, twice** (the author's informal sentence; a word-by-word translation list,
written as a list so it reads at 390 px; then the precise version) → the objects, recalled (Corollary `stage3_rate`(i);
Theorem `stage3_radius` with $\chi_2$, $\Xi_3$ written out and the remark that neither contains $\Delta\dot c$; the
positive root and its two facts from `tool-taylor`) → **why the statement looks like this** (goal; obstacle 1 →
substitute the rate bound; obstacle 2 → the root grows with its constant term; obstacle 3, the parent → replace
arm 0's bound value by $\hat J$) → statement (Corollary with B11 and F2; four remarks, including "changes from the
report") → **full proof** (6 steps; the parent bound proved from Step 6 of `t3-radius`'s proof) → **the chain,
assembled** (11-item structured list: lesson → piece → added hypotheses; off-line branches) → E1 and E1c worked
(corrected engine; E1c disclosure) → `{{radius-race structural}}` → what the structural reading buys and costs →
assumptions, collected, and where each enters → status → **all eight reader tasks** as `::: question` blocks with
worked answers and pointers → uses. Card: `statement`, `intuition`, `assumptions`, `proof`, `uses`.

**`t3-limits`** (concept, `time = "discrete"`, `prereqs = ["t3-structural"]`, eight `personal note` sources).
Textbook: the question → the headline, recalled → **what the results do not say** (nine numbered items: one update;
equal lengths, with E1's $\alpha^\ast$; continuous law with a radial density, finite grids, and the **open** fixed
reset with the report's unsupported gradient claim (F4, B12); numerical versus rigorous radii (B4) with the
$s_{\max}$ correction as a concrete case; the radius is small, each ratio with its generator (B3); the 0 of 57,
attributed to the circle companion (B3) and the lognormal check; $\epsilon_B$ unmeasured on the archives; failed
hypotheses are not losses; no unconditional ordering, E3) → the non-examples (`failure-gallery` and a list naming each
violated hypothesis) → how typical the hypotheses are (search shares with scope; `targeting-odds` with seeds,
generator and sampling unit; the seeded results) → **three-way dictionary** (walkthrough · report · notes, 30 lines,
plus the report's collisions) → 5 exercises → uses. Card: `idea`, `intuition`, `assumptions`, `pitfalls`, `check`,
`uses`.

## Figures

- **`failure-gallery`** (no argument). Seven panels in a CSS grid (`minmax(min(100%, 300px), 1fr)`: two columns at
  1440 px, one at 390 px). Each panel: a small SVG, a **"Violated:"** line, and a readout with `data-q`/`data-v`.
  1. E5 (`examples.collinear()`): unit circle, $\hat D_0=\hat D_1$, bars $M_\lambda$ against $\epsilon_B$.
  2. E5 low $h$ (`collinear({h: 0.6, w: 0.15})`), **λ slider**: no turn below $\lambda^\ast=0.5945$, a reversal above;
     the only non-example inside the corollary's domain.
  3. E3 (`twoReset()`): both arms' coverage staircases in $s$, jump points by bisection, the background-wins window
     shaded.
  4. E4 (`stage2Counterexample()`): the two plants' costs against the gain, $h$, $K$ and $K^+$.
  5. Unequal steps on E1, **α slider**: $C(K+s\hat D_1)-C(K+\alpha s\hat D_0)$ against $s$, with $\alpha=1$ for reference.
  6. Fixed radius (Rayleigh 0.6-quantile): staircases for a finite law (5 plants × 12 directions) and the
     continuous-θ coverage from `edge().coverage`, computed in 25 ms timer chunks.
  7. Flat stretch: the family of `t3-edge-parameter` (built in my file exactly as in `figures/t3-edge-parameter.js`,
     credited), unit cost against θ, and $f_J(h)$ by the ray form against the edge form (34% missing).
  Panels are drawn one per timer task when the figure first scrolls into view. On a phone each panel's viewBox follows
  its rendered width (240–320 units), so labels keep their size.
- **`targeting-odds`** (no argument). Seeds `20261124`–`20261223` (all 100, declared in `ODDS` before any share was
  computed), `C.examples.randomFamily(seed)` with its defaults, scan cap $100(\|K\|_F+1)$. One family per two timer
  tasks (constants, then the scan), shared across instances on a page; about 13 s in the browser, panels filling in as
  families arrive. HTML bars (shares of six hypotheses), a histogram with three views (`data-view`: $s_\star/s_{\rm cert}$,
  $s_\star/s_{\rm end}$ in log, $s_\star(L)/s_\star$), a log-log scatter of $s_\star$ against $s_{\rm end}$ (filled =
  $M_\lambda>\epsilon_B$, hollow otherwise, triangle = censored; click a point for its family), and a readout. The sampling
  unit, seeds and generator are printed above the figure.
- Buttons and knobs use `data-view`, `data-k`, `data-pt`; never `data-mode`. Readouts use `.stage3-readout`.
- `{{radius-race structural}}` (W4-R's) is embedded in `t3-structural`; its readout already prints the corrected
  $s_{\max}$ as the minimum of the node and dense checks.

## Symbols

Walkthrough notation of the route contract throughout. New, local to `t3-structural` (suggested for `notation.toml`,
station `t3-structural`):

- $L=f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$, the rate bound. The station says it is unrelated to the matrix
  $\mathcal L_i$ of `t3-intervals`.
- $s_\star(\Delta)$, the positive root of $\Xi_3s^2+\chi_2s-\Delta$; $s_\star^{\rm struct}=s_\star(L)$.
- $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$, $s_\star^{\rm par}$ (Auditor B's names, B11).
- $\Delta C(s)$, $\Delta\dot c$, as in `t3-radius`; $p_L(s)$ in the proof.

`t3-limits`: $\alpha$ (step-length ratio), $\alpha^\ast=\dot c_1/\dot c_0$, $s_{\rm cert}$, $s_{\rm end}$ as in `t3-radius`.
No scoped symbol is used in both meanings; bare $\varphi$ does not appear.

## Audit dispositions, as taught

- **B11 / F2.** $f_J(h)>0$ added to the statement; the parent radius written out ($\chi_2^{\rm par}$, $\Xi_3^{\rm par}$,
  $s_\star^{\rm par}$) and proved (proof Steps 5–6); "(ii) also holds with $s_\star$ in place of $s_\star^{\rm struct}$".
- **B12 / F4.** Unequal lengths: Remark `stage3_scope`, with the per-arm bounds of the notes and E1's $\alpha^\ast$. Fixed
  reset: **open**; the report's "the edge equation still gives the gradient" is called unproved, with the reason.
- **B3.** The ratios are quoted with their generators (engine seeded families; notes; audit); "1–2%" is called one
  generator's number with censoring left out; "0 of 57 / 21 / 35" is attributed to the circle companion, and the
  lognormal check (0 of 57; 18/9 certified; 41/36 true wins) to the explicit-radius note.
- **B4.** Every radius is labelled numerical; the rigorous route is described in `t3-limits` item 4.
- **B14.** Status says the parent version and Corollary B are stated without proof in the notes.

## Numbers and their provenance

All from the corrected engine (`numbers/numbers.txt`, `numbers/odds.txt`), at the pinned quadrature (32 θ × 128
directions), unless marked as quoted.

**E1.** $f_J(h)=0.032338$, $\|\hat D_1-\hat D_0\|=0.84744$, $M_\lambda=0.82072$, $\epsilon_B=0.41299$, $L=0.0111737$,
$\Delta\dot c=0.0111741$ ($L/\Delta\dot c=0.99997$); $s_{\max}=0.30855$ (nodes 0.31352; binding at θ = 0.5); $\chi_2=0.011380$,
$\Xi_3=0.096501$; $s_\star^{\rm struct}=0.28638$, $s_\star=0.28639$; parent $\chi_2^{\rm par}=0.018044$, $\Xi_3^{\rm par}=0.022680$,
$s_\star^{\rm par}=0.94974$; joint 0.28638. At $s=0.2$: structural bound 0.0010075 ≤ certificate 0.0017415 ≤ truth
0.0017747; parent bound 0.0066157 ≤ 0.0067657 ≤ 0.0067848. $s_{\rm cert}=0.7296$, $s_{\rm end}=0.9746$; guarantee/$s_{\rm cert}$
0.393, /$s_{\rm end}$ 0.294 (selected). Refinement estimates: $s_\star^{\rm struct}$ 2.4e-6, $s_\star^{\rm par}$ 9.1e-6, $L$ 6e-16.

**E1c.** $f_J=0.020101$, turn 1.9088, $M_\lambda=4.1168$, $\epsilon_B=1.6467$, $L=0.094773$, $\Delta\dot c=0.17760$ (0.534);
$\dot c_0=-0.091130$, $\dot c_1=0.086470$; $s_{\max}=0.058468$ (binds; θ = 0.25); $\chi_2=0.033718$, $\Xi_3=2.0587$;
$s_\star^{\rm struct}=0.20653$, $s_\star=0.28564$ (ratio 0.723); $\chi_2^{\rm par}=0.14540$, $\Xi_3^{\rm par}=0.98754$,
$s_\star^{\rm par}=0.23131$; joint 0.058468. Checks at $s=0.03$ and $s_{\max}$ as printed. $s_{\rm end}=22.90$ (guarantee 0.0026
of it). Estimates: 8.1e-6, 2.9e-6, 1.9e-8.

**Gallery.** E5: $M_\lambda=0$, $\epsilon_B=0.08795$, $\dot c_0=\dot c_1=0.03760$. E5 low ($\lambda=0.62$): $M_\lambda=0.2230$,
$\epsilon_B=0.2696$, $\dot c_0=0.01540=-\dot c_1$, bound $-0.03079$ = truth, $\lambda^\ast=0.5945$. E3: jumps at $s=0.04643$
(background) and 0.06242 (targeted), $M_\lambda=0.6345$, $\|g_{\rm rej}-b\|=1.5$. E4: coverage 1 → 0.5, costs 1.49 and 1.09 at
$K^+=0.7$. Unequal: $\alpha^\ast=1.4229$; $\alpha=1.6$: first-order coefficient −0.00468, difference at $s=0.2$ −0.00096. Fixed:
radius 1.3537, 60 starts, engine "fixed radius: no density on the threshold annulus". Flat: $f_J$ ray 0.03213, edge
0.02109 (34% missing); $M_\lambda=0.159<\epsilon_B=0.286$.

**Odds** (100 seeded families; fingerprinted): domain 100; turn ≥ 15° 4 (median turn 2.13°, max 54.4°); $M_\lambda>\epsilon_B$
27; $\dot c_1>\dot c_0$ 70; $\dot c_1>0$ 98; conflict 1; among the 70: $M_\lambda\le\epsilon_B$ in 43, $s_{\max}$ binds in 0;
$s_\star/s_{\rm cert}$ median 0.237 (quartiles 0.178, 0.295; range 0.100–0.433); $s_\star/s_{\rm end}$ median 0.80% over 69
uncensored (range 0.0022%–19.4%), 1 censored, 0.80% at the cap; $s_{\rm cert}/s_{\rm end}$ median 0.039; $s_\star(L)/s_\star$ median
0.804 (0.199–0.999; 27 families). Node: 12.6 s for all 100.

**Quoted, not recomputed:** the search shares (`examples/pinned.json`: 9.1, 15.0, 52.5, 21.3 (C4 with the old node-only
$s_{\max}$), 0.7, 1.1 (17), 0.2 (3); amendment, 117 rescanned); 577 of 1,278 and the median 47% (`t3-rate`, search log);
the audit's 380 families, $L\le\Delta\dot c$ in all, $s_\star(L)/s_\star$ 0.80–0.85, ratios 0.24–0.29 and 1.7–5.8%; the
notes' 0.19–0.25, 0.9–1.4%, 41 of 187 censored, 0.80; the circle companion's 0/57, 21, 35, median two-thirds eigenvalue
move, a quarter beyond the gap; the lognormal check's 0/57, 18/9, 41/36, 70–100×; the rigorous route's 0–1.5%; E1's old
$s_{\max}$ 0.31352 and E1c's 0.0632 (`examples/REPRODUCED.md`).

## Checks run

- **Build.** `powershell.exe … python build.py --course course/ese6180` (Windows Python): 0 warnings, 0 errors;
  "4 parts, 23 stations (22 written), 21 scripts, 1 styles, 13 sources (0 changed)". I first built both stations from
  a scratch copy of the overlay (`--overlay`, nothing written on error) and installed them only once that build was
  clean, so the shared build was never broken. The public `rl_atlas.html` contains no `t3-limits` or `failure-gallery`
  (grep count 0).
- **Node.** RL Atlas `node --test` (Windows node): 98/98. Overlay `node --test tests/`: 39/39, including my three
  `limits-odds` tests (odds fingerprint over all 100 seeds; Corollary `stage3_structural` on E1 and E1c, with
  $s_\star(L)\le s_\star$ and both lower bounds positive and below the certificate and the truth at three steps inside the
  joint radius; the gallery's printed numbers).
- **Browser.** `w5s-check.js` (sha256 `a5c87a2b…`, playwright-core) on the frozen bundle `95d872a2…`, in Chrome
  158.0.8127.38 and Edge 158.0.4370.33. Both stations × Textbook and Card × light and dark × 1440 and 390 px = 16
  views per browser.
  - `.katex-error` 0, unknown commands 0, page overflow 0, overflowing math 0, unresolved `\ref` 0, unknown or planned
    links 0, raw list markers or Markdown 0, page and console errors 0, external requests 0. Displays shrunk by the
    fitter: all at ≥ 96%. (The only "wide" elements are KaTeX's internal √ paths, as other writers noted.)
  - **Labels:** smallest on-screen SVG text 11.5 px (`failure-gallery`, `targeting-odds`) and 11.11 px (`radius-race`,
    W4-R's) at 390 px; 11.5–11.97 px at 1440 px. HTML text in the figures ≥ 12.5 px.
  - **Engine agreement:** 302 comparisons per browser, 0 failures. The gallery's `data-v` values against `RL.coverage`
    called directly in the page (not through my helpers, except the flat-stretch family) in 5 states (default, λ = 0.50,
    α = 1.20, λ = 0.80 with α = 2.20, keyboard α), relative 1e-9 (edge-form $f_J$ 1e-6). `targeting-odds`: the six
    shares against an independent in-page recomputation from `arms()` over the same seeds, and every printed statistic
    against the Node fingerprint (1e-7); a clicked point's $s_\star$ against `constants()`. `radius-race structural`:
    $L$, $s_\star(L)$, $s_{\max}$, $s_\star$ for E1 and E1c.
  - **Text against the engine:** 16 numbers of `t3-structural` (both examples' $L$, $s_\star(L)$, $s_\star^{\rm par}$,
    $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$, $s_{\max}$, $\Xi_3$, $s_\star$), rounded as printed, found in the rendered text: 16/16.
  - **Responsiveness:** every interaction changed the drawing or the readout. Five α moves plus a frame: 34–50 ms.
    `targeting-odds` finished its 100 families in 21 s (Chrome) and 26 s (Edge), with another writer's browser check
    running at the same time; the page stayed interactive (one family per two timer tasks).
  - Screenshots and `report.json`, `summary.json`: `C:\C\rl_atlas\browser-check-results\overlay\w5-s\{chrome,msedge}\`
    (60 files each: 16 full views, figure states, each gallery panel at both widths, dark close-ups).
- **Visual review** (fixed before the final run): a display inside a list item turned the list into raw text; two
  wide displays (now two-line `aligned`, ≥ 96%); one unbreakable inline √; gallery panel titles read as list markers;
  gallery and odds labels at 10.2–10.7 px on a phone (viewBox now follows the rendered width); the scatter legend
  covered points (now HTML below the plot); overlapping labels in panels 3, 4 and 6; a two-knob update that dropped
  the second knob; badly placed combining hats in two axis labels.

## Open issues and requests

1. **Report text pending the author's revision** for B11 (add $f_J(h)>0$; state the parent radius), B12 (fixed reset
   open), B3 (provenance of 0/57; ratios with scope), B4 and B14.
2. **Engine (optional, W1-E).** An `examples.flatStretch()` builder would remove the duplicate flat-stretch family in
   `figures/t3-edge-parameter.js` and `figures/t3-limits.js` (identical code, credited).
3. **Routes (coordinator).** `t3-limits` has `prereqs = ["t3-structural"]`, which adds a required arrow
   `t3-structural → t3-limits` beside the illustrative `t3-limits → t3-structural`. The build accepts it; drop the prereq
   if the map should show only the illustrative link.
4. **`notation.toml` (coordinator):** $L$, $s_\star^{\rm struct}$, $\chi_2^{\rm par}$, $\Xi_3^{\rm par}$, $s_\star^{\rm par}$ (station
   `t3-structural`).
5. **`tests/limits-odds.test.js`** takes about 13 s (100 scans). If an engine change moves a quoted number it fails;
   then update both stations' text and its `FP` block together (`numbers/numbers.js`, `numbers/odds.js` regenerate them).
6. **`radius-race` (W4-R)** does not draw the parent bound; `t3-structural` gives its numbers in the text instead.
7. **Reproducibility of quoted evidence (B3).** The circle-companion and lognormal checks are scratch scripts, not in
   the repository; the stations attribute but cannot rerun them.
8. **Reviews.** Independent beginner and mathematical review of both stations, including the parent-bound proof
   (Steps 5–6), which only Auditor B has checked.

## Patch round 1 (2026-11-24)

Inputs: `review/beginner-destination.md` (R4) and `review/math-destination.md` (M5), on the hashes listed in the
"Files" table above; the route contract's new "Turn vocabulary" ruling. Engine unchanged (`6729873d…`).

### New hashes

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-structural.md` | `5d7442b80267e66452647aa4173621179bf655a5f54242617bb63c8905b01b14` |
| `content/22-stage3-limits/t3-limits.md` | `5b74303d0f85452d53597a835461a9c0ac3a5c8709d02a3ab345e3e614740e58` |
| `figures/t3-limits.js` | `cf057ee8a3431565a68301a7a581d75e94754b72761ba82d23939d77a572d611` |
| `tests/limits-odds.test.js` | `4bc14f5eea44a331713072f9510651a55a23c254f448879eb0e7e148ce638152` |
| RL Atlas `browser-check-results/overlay/w5-s/bundle-under-test.html` | `361a594f2eb92546b24dc3455bd0d6a249e60570f624aa4203be2d2b5f0d2b8d` |
| RL Atlas `browser-check-results/overlay/w5-s/numbers/numbers.txt` | `4ad28a08dc0ef048bf07b390ff739f91557402172d793067655ca13d92941227` |

### Dispositions

**Moderate.**

| ID | Disposition |
|---|---|
| S-M1 (R4) | **Fixed.** "Word by word" now follows `t3-question`'s translation table row for row ("conditions", "near the acceptance boundary", "select", "uniform random selection", "acceptance", "coverage", "raises … more than", "better", "under certain assumptions"), plus one sentence for the bookkeeping hypotheses. The Task 1 answer is now gradeable: "What a passing answer contains" (setting, conclusion, range, hypotheses, and the coarse mapping, which is stated to be a full answer), the parent comparison as optional, and the finer word-by-word attribution under "Going further (not required)". |
| L-1 (M5) | **Fixed.** Item 3: with a fixed radius, smoothness can only come from $\theta$; it needs conditions such as a continuous θ density and $\partial_\theta J\ne0$ at the edge, and it can fail. The counterexample is quoted and rechecked with the engine: the flat-stretch family, radius 1.3537, direction (1, 0), along that family's own $\hat D_0$ the coverage drops 0.350 → 0 at $s\approx2.18874$ (M5 quoted 0.352; the left limit is the stretch's mass, 0.7/2). The explicit radius stays **open**. Panel 6's caption and "Violated" line now say that E1's plants happen to give a smooth curve, not by any theorem; the fixed-reset exercise answer cites the counterexample. |
| L-M1 (R4) / L-2 (M5) | **Fixed, per "Turn vocabulary".** A direction reversal is a 180° turn with $\|\hat D_1-\hat D_0\|=2$ and $M_\lambda=\|b\|$. Exercise (b) is rewritten: all gradients pointing the same way give no turn and $M_\lambda=0$ (E5); merely collinear gradients can reverse the step, which is a turn with $M_\lambda=\|b\|$, and then $M_\lambda>\epsilon_B$ is what can fail (panel 2: 0.2230 < 0.2696). E4 (panel 4, the list, Task 7) now reads: $D_0=0$, so $\hat D_0$ and the turn are undefined (a scalar gain could at most reverse). E5 at the low threshold is called a 180° turn in the caption, the list, the panel readout, Task 7 and "Check yourself". E3 is called an **outcome** reversal in the caption, the list, the panel's "Violated" line and Task 7. |

**Minor, `t3-structural`.**

| ID | Disposition |
|---|---|
| S-1 / S-m6 | Fixed: "agrees with $s_\star$ to four digits". |
| S-2 | Fixed: the explicit-radius note states the parent bound without proof ("analogous"); the report only says a radius exists; Auditor B re-derived the constants, defined $s_\star^{\rm par}$ and checked them (B11, B14). |
| S-3 | Fixed in the statement, "Assumptions, collected" and the Card: $C^2$ in the radius, defined for every unit direction (B5), jointly continuous with the first two radial derivatives. |
| S-4 | Fixed: "a continuous joint density". |
| S-5 | Fixed: proof Step 2 now states that $\langle\omega a_i\rangle=f_J(h)\langle\bar g_h,-\hat D_i\rangle$ by the ray form, so the two rate differences are the same $\Delta\dot c$. |
| S-6 | Fixed: fixed-radius starts are excluded, including finite grids of starts at a fixed radius; finite direction grids with a random radius are allowed (assumptions and Card). |
| S-7 | Fixed: the hypothesis explains the win through the band mechanism whenever it holds; sufficient, not necessary. |
| S-8 | Fixed: Task 8 now says that finite plants with a fixed radius give piecewise-constant coverage and no gradient, and that the open fixed-reset case (continuous plants) would not cover the studies either. The report's Status sentence has the same conflation; left for the author. |
| Chain order (M5 note) | Fixed: `tool-taylor` is now item 9, before `t3-radius` (item 10). |
| S-m1 | Fixed: $\mathcal K_i$, $\mathcal T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$ and $\bar\varphi_3$ recalled before $\chi_2$ and $\Xi_3$ are used. |
| S-m2 | Fixed: E1c's family stated in its example (time step 0.5, mass on [0.25, 4], drag 0.5, $R=1$, $H=6$, its $K$). |
| S-m3 | Fixed: "577 of the 1,278 candidates with a nonempty band … (28 had an empty band)", here and in `t3-limits` item 8 (L-m3). `t3-rate` has the same sentence (not my file). |
| S-m4 | Fixed: $\bar g_h$ from `rate-bound`'s readout; the check quoted as 0.0111737 ≤ 0.0111741. |
| S-m5 | Fixed: the parent sentence has $0<s\le s_{\max}$. |
| S-m7 | Fixed: no local $p_L$; the proof speaks of "the quadratic $\Xi_3s^2+\chi_2s-L$". |
| S-m8 | **Not mine:** `radius-race`'s marker labels collide at 390 px on E1c. Request to W4-R (stagger the label rows on narrow screens). |

**Minor, `t3-limits`, figure and test.**

| ID | Disposition |
|---|---|
| L-3 | Fixed: the quotation is credited to the report's "Status and evidence" paragraph. |
| L-4 | Fixed: E5's starts are "a Rayleigh radius with a random sign". `t3-rate` l. 177 has the same slip (not my file; W3-B). |
| L-5 | Fixed: notes' radial law $F_\theta(\hat x,R)$, $\varrho_\theta(s\mid\hat x)$, from the Euclidean $\rho_\theta$ along rays. |
| L-6 | Fixed: 41 of 187 is the $n=2$ count; no count is given for $n=3$. |
| L-7 | Fixed (item 5, the exercise answer and the Card): the audit's share is 3.1–5.8% with censored families left out and 1.7–5.1% counted at their bound. |
| L-8 | Fixed: the test checks $s_\star(L)$ and $s_\star^{\rm par}$ against the textbook root formula; rebuilds $\chi_2^{\rm par}$ and $\Xi_3^{\rm par}$ from `perPair` and `perNode` by their formulas (and arm 0 + arm 1 = $\chi_2$, $\Xi_3$); fingerprints every worked step printed in `t3-structural` (E1 at $s=0.2$; E1c at 0.03 and $s_{\max}$), $s_{\rm cert}$, $s_{\rm end}$ and the refinement estimates. Runtime about 9 s plus 0.7 s. |
| L-m1 | Fixed: a "results" block in the dictionary (station · report label · note and result number), and a sentence saying which note column symbol comes from which note. |
| L-m2 | Fixed: dictionary lines now read "walkthrough · report: … · notes: …". |
| L-m4 | Fixed: panel 7 is titled "A flat stretch (the edge form's non-example)". |
| L-m5 | Fixed: the glyph itself was fine (U+03B5, KaTeX_Main); next to a nearly full-height subscript B (0.92em, kept for the 11 px label rule) the x-height ε read as small and raised. The bar and verdict labels now draw an italic ε at 1.18em and an italic $M$ (`glyph/glyph.png` shows the variants tested). |

### Checks after the patch

- **Build** (Windows Python): 0 warnings, 0 errors; 22 stations written. A rebuild at 05:29 failed on
  `t3-question`'s story scene ("neither a public scene nor in the overlay's scenes") while `build.py` and
  `overlay.toml` were being edited by others (scene declarations). It passed again unchanged a minute later; my files
  were not involved. Every patch was compiled from a scratch copy of the overlay (`--overlay`) as well.
- **Node:** overlay `node --test tests/` 39/39; `limits-odds` 3/3 with the new checks. RL Atlas 98/98 (run before the
  patch; no RL Atlas file changed since).
- **Browser** (`w5s-check.js`, Chrome 158.0.8127.38 and Edge 158.0.4370.33, frozen bundle `361a594f…`): 16 views each,
  0 errors, 0 page errors, 0 external requests; 302 engine comparisons each, 0 failures; 16/16 text numbers of
  `t3-structural` match the corrected engine; every interaction changes the figure; smallest SVG label 11.11 px
  (`radius-race`), 11.5 px in my figures; displays at ≥ 96%. Screenshots replaced in `w5-s/{chrome,msedge}/`.

### Requests from this round (not my files)

1. **W4-R:** stagger `radius-race`'s marker labels on narrow screens (R4 S-m8).
2. **W3-B:** `t3-rate` l. 177 calls E5's starts Gaussian (they are a Rayleigh radius with a random sign; M5 L-4), and its
   "577 of the 1,278" sentence needs "with a nonempty band (28 had an empty band)" (R4 S-m3).
3. **Author:** the report's "Status and evidence" places the studies under the open fixed-reset case; with finite plants
   and a fixed radius their coverage is piecewise constant, a different case (M5 S-8).


## Polish (2026-11-24, from Recheck 1: M5-b and R4-b)

| ID | Disposition |
|---|---|
| R4-b N1 | Fixed. Gallery panel 3, the list and `t3-structural`'s Task 7 now name the hypothesis: **in substance $M_\lambda>\epsilon_B$** (the band holds only the accepted start, so $b$ points the wrong way; stand-in $\|g_{\rm rej}-b\|=1.5>M_\lambda=0.634$), and **formally $f_J(h)>0$ too**, so $\epsilon_B$ is undefined, following `t3-rate`'s treatment (read, not edited). "Outcome reversal" now describes the result, after the violated hypothesis. |
| M5-b N-1 | Fixed. Item 3 quotes the edge form's exact hypotheses from `t3-edge-parameter`: $A,B$ $C^1$ in $\theta$, a continuous joint density $\rho$ on a conic base measure, and a null critical set for almost every direction. It adds that a fixed radius has no conic base, and that Q&A part 2's $\partial_\theta J\ne0$ is the condition to aim for. |
| M5-b N-2 | Fixed. Exercise (b) separates the cases by whether $D_0$ is a positive multiple of $-b$ or of $+b$. E5 at its default threshold is described correctly: its gradients have both signs, yet $D_0$ and $-b$ point the same way. The E5 list entry and the gallery caption now say the same. |
| M5-b N-5 | Fixed. A new test in `tests/limits-odds.test.js` fingerprints the counterexample: coverage within 0.02 of 0.35 at $s=2.1887$, 0 at 2.1888, and the jump at $s=2.18874314$ by bisection. |
| R4-b L-m5 | Fixed. The subscript helper now puts the text after a subscript in its own `dy="-3"` tspan; an empty tspan carries no characters, so its shift never applied. Bar labels, the verdict line and the scatter's axis label go through it. Checked in screenshots at 390 px. |
| R4-b N3 | **Not in my files.** The sentence ("about one percent or less … one to six percent") is in `t3-question` (story step 8 and Card, W5-Q). My stations state each share with its generator (`t3-limits` item 5). |

**Hashes after the polish:** `t3-structural.md` `e62423da05caf647476e3be95b1976730b0373529eb7ba17192b75835e11cc3f`;
`t3-limits.md` `09779801737d01fee17dfbacd9cea509446b7c3a787d074e0531581df5b9aa2c`; `figures/t3-limits.js`
`df27df3a63f9ab88a2e20884d87f052fd1fa54c13ba5fbd36d0284b10db2f5c0`; `tests/limits-odds.test.js`
`68f2c98ee50ae4975310d0395f6cf55c9787e01a081d3dee1960e2a48d1478c3`; bundle under test
`0255597d8d74c7b537c189dd86135648f53be32e0bd6699bf16eff089e5aa41a`.

**Checks:** scratch-copy build, then the shared build (Windows Python): green, 0 warnings, 22 stations written.
Overlay `node --test tests/` 43/43 (my file 4/4). Chrome 158.0.8127.38 and Edge 158.0.4370.33: 16 views each, 0 errors,
0 page errors, 302 engine comparisons each with 0 failures, 16/16 text numbers, every interaction changes the figure,
smallest label 11.11 px, displays ≥ 96%.
