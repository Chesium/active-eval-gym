# Handoff W4-R: `t3-radius` (Theorem `stage3_radius`, the explicit-radius guarantee)

Writer W4-R, 2026-11-23 and 24 (paused by the author in between). Station `t3-radius` (Part 21) and its two figures.
No git operations. In this repository I wrote only the three owned files. In RL Atlas I wrote only the ignored folder
`browser-check-results/overlay/w4-r/` (check scripts, provenance script, reports, screenshots, and a frozen copy of the
bundle under test).

## Files

Paths are relative to `ese6180/atlas-overlay/`. Hashes were taken after the final build and checks.

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-radius.md` | `7c5721ed66258e7a7063c261b5ff8bed49acbe1c6070a11ab5c60c8ab195f545` |
| `figures/t3-radius.js` (registers `phi-ray`, `radius-race`) | `d7c5f54aa6a0ca88f2f34284565a1849dbc0667e474c4c45987f49769e2d4420` |
| `review/handoffs/W4-R.md` | this file |
| RL Atlas `browser-check-results/overlay/w4-r/w4r-check.js` (browser check) | `f9b1668318a665d09228ae5f7a9d826a66a1e5e52b516de7cb0f78516aee2837` |
| RL Atlas `browser-check-results/overlay/w4-r/w4r-structural.js` (the figure's `structural` and `E1c` arguments) | `5674c91181e5fd0491d24402f287e28bf0398fb83fac67cacaafc1292e7805e4` |
| RL Atlas `browser-check-results/overlay/w4-r/w4r-numbers.js` (recomputes every quoted number) | `df0e581508b9512969a4824fba8697ced28614ccfc2b4f8eaf414b29f6827bb7` |
| RL Atlas `browser-check-results/overlay/w4-r/numbers.txt` (its output) | `17ca74cd50d73819711ec3e0e082bbee9ba47343b3a1d38df1ea0d0f3c7d2541` |
| RL Atlas `browser-check-results/overlay/w4-r/bundle-under-test.html` (the build the checks ran on) | `ff03468af010186682fec498c6e3fab5c4f7c0a1d81aaaf1c7904da5dd0cffe4` |

Engine under test: `lab/coverage.js` sha256 `d4044216e6b344a805b6eab1a06117968d384e93477db5ef2b7d9657e9aec3f0` (it changed after
W4-I's `c522fd42…`; `pinned.test.js` passes and every pinned number is unchanged).

**Front matter.** `kind = "result"` (from `overlay.toml`), `time = "discrete"` (as `t3-turn`),
`prereqs = ["t3-intervals", "t3-edge", "tool-taylor", "tool-polar", "tool-compactness"]`, six `personal note` sources, all
`review = "pending"`.

**Textbook sections.** The question → the objects, recalled (from `t3-intervals`, `t3-edge`, `tool-polar`, `tool-taylor`,
`tool-compactness`, plus the report-symbol dictionary of B1) → why the statement looks like this (goal, obstacle,
moves 1–7, what falls out) → statement (Definition 1: constants; Theorem 1 (i)–(v); changes from the report; remark on
F2) → proof (9 steps) → worked example (one ray by hand; the whole law; E1c) → see it (`radius-race`) → how
conservative → numerical versus rigorous → non-examples → assumptions → status → 7 exercises → uses.
**Card:** `statement`, `intuition`, `assumptions`, `proof`, `uses`.

**Figures.**
- `{{phi-ray}}` after Move 4. One ray of E1 (node slider over the 32 plant nodes, direction slider over the 128
  directions, arm, log-$s$ slider with pills $0.1$, $s_\star$, $s_{\max}$, $2s_{\max}$, and "the ray that sets $s_{\max}$").
  Top: $\varphi(y)$, $\hat J$, the window, the Taylor polynomial of order 1 or 2 with the theorem's remainder band (drawn
  only on the window), the reach bar $\hat J\pm s\Lambda_i$ (red when it leaves the window), and the step's $y^+$, true
  and $y^-$ on the curve. Bottom: a second, linear radius axis with the annulus and the reachable radii. Zoom
  "whole window" / "zoom to the reach". For $s>s_{\max}$ the reach uses the constants at $s$ (what admissibility would need
  with $s_{\max}=s$), and the readout says the theorem does not cover the step.
- `{{quadratic-root}}` (W3-T3's figure, no argument) in Move 6, with a caption that maps $\Delta,\chi,\Xi$ to
  $\Delta\dot c,\chi_2,\Xi_3$ and says the sliders start at the toolbox's numbers.
- `{{radius-race}}` in "See it". Log-$s$ axis; true $\Delta C(s)$, certificate $\underline C_1-\overline C_0$, second-order
  bound, third-order bound (solid to $s_{\max}$, dotted beyond); markers $s_\star$ (labelled "numerical"), $s_{\max}$,
  $s_{\rm cert}$, $s_{\rm end}$; guaranteed range shaded; views "difference ÷ s" (default) and "difference"; E1/E1c
  buttons, with the selection disclosure for each in the readout; a slider reads all four curves at one $s$ and states
  whether bound ≤ certificate ≤ truth. Readout ratios: $s_\star/s_{\rm cert}$, $\min(s_{\max},s_\star)/s_{\rm cert}$,
  $s_\star/s_{\rm end}$, $\min(s_{\max},s_\star)/s_{\rm end}$. Arguments: `E1c` starts on E1c; `structural` adds the
  bound with $\Delta\dot c$ replaced by the rate bound $L$ and its radius $s_\star(L)$, for the `t3-structural` writer.
  The certificate and true curves are computed once per example (`certificate()` on a ratio-1.06 grid from
  $\min(s_{\max},s_\star)/64$, then bisection to $10^{-13}$ for the crossings, as `scan()` does), in chunks of about 25 ms,
  and cached; E1: 100 step lengths, E1c: 180.
- Buttons use `data-arm`, `data-view`, `data-zoom`, `data-ex`, `data-s`, `data-ray`; no `data-mode`. Readouts use
  `.stage3-readout`; numbers carry `data-q`/`data-v`. Narrow layout (host < 520 px) draws 360 units wide.
  DOM-free helpers are exported as `RL.toolbox.radius` (a sub-key).

## Symbols

Walkthrough notation of the route contract throughout: $\omega$, $\hat J$, $\bar\varsigma$, $y$, $\varphi(y)$, $r(y)$,
$\bar\varphi_2$, $\bar\varphi_3$ (per direction) against $\Phi_0,\Phi_1$ (aggregates), $\Lambda_i$, $\Lambda^{\rm sq}_i$,
$\overline Z_H$, $a_i$, $k_i$, $T_i$, $\gamma_i$, $\mathcal K_i$, $\mathcal T_i$, $\Xi_2$, $\chi_2$, $\Xi_3$, $s_{\max}$,
$s_\star$, $\underline C_i$, $\overline C_i$. The station prints the report ↔ walkthrough dictionary once (B1).

New, local to this station (not in the route-contract table):
- $\Delta C(s)=C(K+s\hat D_1)-C(K+s\hat D_0)$ and $\Delta\dot c=\dot c_1-\dot c_0$. The station says that $\Delta$ alone, the
  gain change of `t3-intervals`, does not appear on the page.
- $y_i^\pm$, $\hat y_i$, $e_i=\hat x^\top\overline Z_H\hat x$, $z_i=\hat x^\top Z_H\hat x$ (from `t3-intervals`), $d$ (or
  $d_i$) $=y-\hat J+s\,a_i$, $\zeta\in\{e_i,-e_i,z_i\}$, $\delta_i,\delta'$ (third-order remainders), $R_3$, $\xi$ (the
  Lagrange point), $p(s)$, $\eta$ (the window fraction), $\bar\Lambda$, $\hat J_{\min}$, $s_{\rm cert}$, $s_{\rm end}$.
- $\beta=h/(2\sigma^2)$ and $u=\beta/y$ in the Rayleigh computation. `tool-taylor` calls it $c$; the station renames it,
  with a sentence, because the scoped-symbol rule reserves $c$ for the conflict scalar from `t3-rate` on.
- Figures avoid the glyph `ς̄` in SVG and HTML text: in the page's serif font it renders like `ξ`, which the proof uses
  for the Lagrange point. They write $r(\hat J)$, $r(3\hat J/2)$, $r(\hat J/2)$ instead (KaTeX's $\bar\varsigma$ is fine).

## Audit dispositions, as taught

- **B1.** Notation: see above.
- **B2.** Theorem part (i) (admissible radii exist and form an interval from 0), "fix $s_{\max}$, then evaluate every
  constant at it" in the statement, Move 7 and proof Step 8 (monotonicity plus compactness), and an exercise on the
  balanced $s_{\max}$.
- **B3.** "How conservative" quotes the engine's ratios on E1, E1c and the 20 seeded families, each with its scope; the
  report's figure appears only as "0.19–0.25 on the notes' generator"; the share of the advantage range is called
  generator-dependent; "0 of 57" is attributed to the circle companion (and the [Radial] check) in the non-examples.
- **B4.** Every $s_\star$ is labelled numerical (station, figure marker, readout); "Numerical versus rigorous" separates
  exact-for-the-quadrature-law, estimates for the continuous law, and Auditor B's rigorous Rayleigh route.
- **B5.** The density is defined for every unit direction; admissibility only on the support of $\nu_\theta$.
- **B7.** Move 3 and proof Step 5 attribute $-s^2\omega k_i$ to the linear Taylor term.
- **B8.** Theorem part (iv), proof Step 7, and the sharpness argument in Move 6 and exercise 2.
- **B9.** $s_\star=+\infty$ for $\Xi_3=0\ge\chi_2$; $\Delta\dot c/\chi_2$ for $\Xi_3=0<\chi_2$; stable form per sign.
- **B10.** $\bar\varphi_2,\bar\varphi_3$ are maxima over the window in $y$, equivalently the annulus in $r$.
- **B13.** Not taught separately (it is the tightness remark; `t3-limits` may use it).
- **F2.** A remark shows that $\Delta\dot c>0$ forces $f_J(h)>0$, so the hypothesis is automatic in part (v) and becomes
  explicit in `t3-structural`; an exercise asks for the proof.
- **Toolbox corrections.** The rationalized root avoids cancellation only for $\chi_2\ge0$ (Move 6, exercise 2); Gaussian
  $\varphi$ does not blow up, and the window is for positivity and a compact annulus (Move 4, exercise 1).

## Worked numbers and provenance

Every number in the station is recomputed by `w4r-numbers.js` (output `numbers.txt`) from the engine on the pinned E1
and E1c ($32$ plant nodes $\times$ $128$ directions; `constants()` with the default "largest" $s_{\max}$ and exact Rayleigh
suprema; `radiusCheck()`; `scan()` with cap $100(\|K\|_F+1)$; `quadError()`), or quoted from a source as marked.

- **E1, whole law.** $\dot c_0=0.026420$, $\dot c_1=0.037594$, $\Delta\dot c=0.011174$; $\mathcal K_0=0.008126$,
  $\mathcal K_1=0.020537$; $\mathcal T_0=0.061055$, $\mathcal T_1=0.016793$; $\Phi_0=0.014784$, $\Phi_1=0.013171$;
  $\Xi_2=0.012411+0.024406+0.013978=0.050795$; $\langle\varphi''a_1^2\rangle=0.004985$, $\langle\varphi''a_0^2\rangle=0.002925$,
  $\chi_2=0.011380$; $\Xi_3=0.077847+0.009938+0.010127=0.097913$ (tail $80\%$); root $\sqrt{\cdot}=0.067126$,
  $s_\star=0.2847$ (both forms); $\Delta\dot c/\Xi_2=0.2200$; $s_{\max}=0.3135$; balanced $0.29195$; grid-$\Phi$ $s_\star=0.28455$.
- **E1 binding ray.** Node 1 ($\theta=0.5027$), $101.25^\circ$, arm 0: $\hat J=1.9719$, $a_0=0.6865$, $k_0=0.3762$, $T_0=23.81$,
  $\Lambda_0=3.1448$, $s_{\max}\Lambda_0=0.98593=\hat J/2$, tail term $2.3403$ ($74\%$).
- **E1 one ray.** Node 11 ($\theta=0.9931$), $\hat x=(1,0)$: $\hat J=5.3983$, $\bar\varsigma=1.3720$, $\omega=0.06802$, $a_0=0.5218$,
  $a_1=1.0152$, $k_0=0.1138$, $k_1=0.5174$, $T_0=0.1004$, $T_1=0.0848$, $\|G\|=1.1009$, $\|B\hat D\|=0.2537$, $\gamma=1.1805$,
  $\Lambda_1=1.1858$, $\Lambda_0=0.5674$, $\Lambda^{\rm sq}_1=1.1974$, $\Lambda^{\rm sq}_0=0.1583$, $s_{\max}\Lambda_i=0.3718,0.1779$,
  window $[2.6992,8.0975]$, annulus $[1.1202,1.9403]$, $\beta=5.0806$, $u_0=0.9411$, $u$-window $[0.6274,1.8823]$,
  $u^3(2-u)e^{-u}=0.41994$ at $3-\sqrt3$, $|u^4(u^2-6u+6)|e^{-u}=0.2176,\ 3.3458,\ 0.3793$ (ends, interior critical point),
  $\varphi''(\hat J)=0.01334$, $\bar\varphi_2=0.01627$, $\bar\varphi_3=0.02551$. At $s=0.2$: $y_1^\pm$, true, $\varphi$ values
  $0.622431\le0.622458\le0.622466$; bound pieces $0.035199+0.001810+0.011438=0.048446$, second-order bound $0.621694$;
  $s^2$ coefficient $-0.028323$; $s^3$ error $0.005772+0.007989+0.007089=0.020850$, third-order bound $0.622332$; arm 0:
  $\varphi(y_0^-)=0.616683$, upper bounds $0.616800$, $0.616751$; ray differences $0.005748$ and $0.005581$.
- **E1 checks.** `radiusCheck()` at $s=0.1,0.2,s_\star,s_{\max}$ (all four values per row); beyond: $s=0.8$ certificate
  $-0.0011539$, truth $+0.0015457$; $s=1$ truth $-0.000275$. `scan()`: $s_{\rm cert}=0.7296$, $s_{\rm end}=0.9746$.
  `quadError`: $\Xi_2\pm0.0007$, $\Xi_3\pm0.0011$, $s_{\max}\pm0.0037$, $s_\star\pm0.0013$, rates and $\chi_2$ about $10^{-16}$.
- **E1c.** $\dot c_0=-0.091130$, $\dot c_1=0.086470$, $\Delta\dot c=0.17760$; $\mathcal K$ diff $0.039060$; $\mathcal T_0+\mathcal T_1=1.6299$;
  $\tfrac12(\Phi_0+\Phi_1)=0.14560$; $\Xi_2=0.28761$, $\chi_2=0.033718$, $\Xi_3=2.1264$, $s_\star=0.2812$, $\Delta\dot c/\Xi_2=0.6175$,
  $s_{\max}=0.06317$ (binds); binding ray node 1 ($\theta=0.2551$), $106.875^\circ$, arm 0, $|a_0|=5.40$, $k_0=30.3$, $T_0=1064$,
  $\Lambda_0=11.56$, tail term $4.25$; `radiusCheck()` at $0.03$ and $s_{\max}$; $s_{\rm cert}=0.6997$, $s_{\rm end}=22.90$.
- **Ratios.** E1: $0.390$, $0.292$. E1c: $s_\star/s_{\rm cert}=0.402$, guaranteed $/s_{\rm cert}=0.0903$, $/s_{\rm end}=0.00276$.
- **Seeded families** (new; criterion and cap declared in `w4r-numbers.js` before running): 10 of 20 with $\Delta\dot c>0$;
  $s_{\max}$ binds in none; $s_\star/s_{\rm cert}$ median $0.208$, quartiles $0.177$, $0.225$, range $0.153$–$0.284$;
  $s_\star/s_{\rm end}$ uncensored median $0.49\%$ (9 families), range $0.020\%$–$5.1\%$, one censored family (seed 20261123,
  beyond cap $154$), median $0.34\%$ with it at its bound; $s_{\rm cert}/s_{\rm end}$ median $0.022$.
- **Dense-law admissibility** (new): 201 plants including both ends (trapezoid weights) × 512 directions: largest
  admissible $0.30855$ (E1) and $0.058468$ (E1c); the engine's $s_{\max}$ is not admissible there; dense-law $s_\star$ and
  guarantee $0.28585$ (E1), guarantee $0.058468$ (E1c).
- **Quoted from sources, not recomputed:** the audit's 380 families / about 15,400 step lengths / 40-digit $\chi_2$ check;
  its conservatism table (0.24–0.29, 1.7–5.8%); its shares (tail 46%); the rigorous route's results (1 to $10^{-13}$,
  0.986–0.992, at most 1.5%); the notes' 0.19–0.25 and 0.9–1.4% with 41 of 187 censored; the circle companion's 0 of 57,
  21 and 35; the [Radial] check's 70–100×; the median two-thirds eigenvalue move; E1 and E1c shares 1.1% (17) and 0.2%
  (3) of 1,536 and the search amendment (`examples/pinned.json`); $9.86\times10^{-4}$ and $2.57\times10^{-3}$ from `t3-intervals`.

## Sources

All `kind = "personal note"`, `review = "pending"`:
1. `05b_stage3_boundary_targeting.tex`, per-direction constants, eq. `stage3_admissible`, Theorem `stage3_radius` and its
   sketch, "Status and evidence" (sha256 `22ac7cc1`).
2. `discussions/2026-11-20-explicit-radius-theorem.md`, Lemmas 1–3, Theorem 1, Corollary A, Theorem 2, [Radial],
   Theorem P, §5–6 (sha256 `f385bce0`).
3. `atlas-overlay/audit/links-5-7.md` (B2–B4, B7–B10, B13, §4–6) and `audit/checks/b/` scripts.
4. `atlas-overlay/audit/links-1-4.md`, F2.
5. `discussions/q_and_a_2.md`, "Which result should headline the report?" (sha256 `c275e741`).
6. `discussions/2026-11-20-explicit-radius-circle.md`, archived families and follow-up (sha256 `ed272a99`).

The frozen hashes were re-checked: all match `overlay.toml`; the build reports 13 sources, 0 changed.

## Checks run

- **Build.** `powershell.exe … python build.py --course course/ese6180` (Windows Python) on the shared overlay: 0 warnings,
  0 errors; "4 parts, 23 stations (19 written), 19 scripts, 1 styles, 13 sources (0 changed)". The public
  `rl_atlas.html` contains no `t3-radius` or `phi-ray` (grep count 0).
- **RL Atlas `node --test`** (Windows node): 98/98 pass. **Overlay** `node --test ese6180/atlas-overlay/tests/`: 32/32.
- **Browser**: `w4r-check.js` (playwright-core) in Chrome 158.0.8127.38 and Edge 158.0.4370.33, on the frozen
  bundle above. Textbook and Card × light and dark × 1440 and 390 px = 8 views per browser.
  - `.katex-error` 0, unknown commands 0, page overflow 0, overflowing displays 0, unresolved `\ref` 0, raw list
    markers 0, page and console errors 0, external requests 0. Displays shrunk by the fitter at 390 px: all at ≥ 90%.
    The only wide element is KaTeX's internal √ path (not visible overflow, as W3-T3 and W4-I noted).
  - **Labels:** smallest on-screen SVG text (computed font size × rendered scale, subscripts counted at their own size)
    11.11 px at 390 px and 11.71 px at 1440 px, in all three figures.
  - **Engine agreement:** 622 comparisons per browser of on-screen `data-v` numbers against `RL.coverage` called
    independently in the page (`constants()`, `intervals()`, `phi()`, `certificate()`, `scan()` with cap
    $100(\|K\|_F+1)$), over 9 `phi-ray` states (both arms, both orders, zoom, pills, the binding ray at $s_{\max}$ and
    $2s_{\max}$, node and direction sliders, keyboard) and 6 `radius-race` states (E1, E1c, both views, slider, keyboard,
    a step beyond $s_{\max}$). All agree to $10^{-9}$ relative ($s_{\rm cert}$, $s_{\rm end}$ to $10^{-11}$); 0 failures.
  - **The curves respect the theorem:** for every precomputed step with $s\le\min(s_{\max},s_\star)$ (72 per example
    and width, 288 in all per browser), second- and third-order bound ≤ certificate ≤ truth, both positive; minimum
    slack $3.4\times10^{-10}$ (E1) and $3.8\times10^{-10}$ (E1c). The per-ray order (bounds versus $\varphi(y^\pm)$) held in
    every `phi-ray` state with $s\le s_{\max}$.
  - **Responsiveness:** after the one-time precompute, a slider move redraws in at most 4.4 ms (`radius-race`) and
    2.7 ms (`phi-ray`). The precompute runs in 25 ms chunks: 100 (E1) and 180 (E1c) `certificate()` calls plus bisection.
  - Every interaction changed the readout or the drawing.
  - `w4r-structural.js`: the `structural` argument shows $L=0.0111737$ and $s_\star(L)=0.28466$, equal to the engine;
    the `E1c` argument starts on E1c. No page errors. Both browsers.
  - Screenshots (47 files per browser: 8 full views, figure states at both widths, dark close-ups, 390 px dark) and
    `report.json`, `structural.json`: `C:\C\rl_atlas\browser-check-results\overlay\w4-r\{chrome,msedge}\`.
- **Visual review** (fixed before the final run): a `>` blockquote that rendered literally; straight quotes; five displays
  that shrank below 85% at 390 px (now ≥ 90%); `ς̄` rendering like `ξ` in figure text; `⁺` looking like `⁻` in the readout
  (now `<sup>`); the `x̂` knob label (now "direction"); subscripts of the `radius-race` markers at 8.7 px on a phone
  (now ≥ 11.1 px); two radius-axis labels of `phi-ray` running together at 390 px (the middle one is now on a second row); a readout sentence on $s>s_{\max}$ that read as an assertion; a wrong step number in "Changes from the
  report"; the local symbols $c$, $E_i$ and bare $\epsilon$ renamed ($\beta$, $\delta_i$, $\zeta$).
- **Build interruptions.** During the first session `t3-rate.md` (not mine) broke the shared build; I built once from a
  scratch copy with that one link patched (sources then reported missing). All final checks ran on the shared build.

## Open issues and requested shared changes

1. **Engine (engine engineer): admissibility is checked only at the quadrature nodes, and the $s_{\max}$ error
   estimate is too small.** For `plants.interval` the end plants are not Gauss–Legendre nodes, and admissibility is
   tightest at the light end. Largest admissible radius on a dense finite law with both ends: E1 $0.30855$ against the
   engine's $0.31352$ (difference $0.0050$, estimate $\pm0.0037$); E1c $0.058468$ against $0.063166$ (difference $0.0047$,
   estimate $\pm0.0035$; $7\%$). For E1 the guarantee hardly moves ($s_\star$ binds); for E1c the continuous-law guarantee
   is about $0.0585$, not $0.0632$. Suggest checking admissibility at the interval ends (or a dense θ grid) and reporting
   it next to `sMax`. The station states this in "Numerical versus rigorous".
2. **Coordinator: pinned-value table.** The route contract's E1c row should carry the caveat in item 1 (guaranteed
   $0.0632$ for the $32\times128$ law, about $0.0585$ for the continuous law). `t3-structural` and `t3-limits` writers
   should quote it with that scope.
3. **W3-T3 (tool-taylor owner): an E1 mode for `quadratic-root`.** The figure takes no argument. Requested:
   `{{quadratic-root E1}}` starting at $\Delta=\Delta\dot c=0.011174$, $\chi=\chi_2=0.011380$, $\Xi=\Xi_3=0.097913$ from
   `RL.coverage.constants` on E1, with a range that shows $s_\star=0.2847$. When it exists, change the one line in
   `t3-radius.md`'s Move 6 figure and its caption.
4. **For the `t3-structural` writer.** `{{radius-race structural}}` adds the bound with $\Delta\dot c$ replaced by the rate
   bound $L$, and its radius $s_\star(L)$: on E1, $L=0.0111737$ and $s_\star(L)=0.28466$; on E1c (button), $L=0.094773$ and
   $s_\star(L)=0.20334$, where $s_{\max}=0.0632$ still binds. The argument starts on E1; there is no combined
   `structural` + `E1c` argument. The parent radius (`constants().parent`) is not drawn; ask if it is wanted. Checked by
   `w4r-structural.js`.
5. **New evidence for the author and Auditor B**, computed here, not in the notes or the audit: the dense-law
   admissibility (item 1); the seeded-family ratios; that E1 was ranked by $s_\star/s_{\rm end}$, so its $29\%$ is selected;
   E1's tail share of $\Xi_3$ ($80\%$, driven by $T_0=23.8$ at the lightest node).
6. **Report text pending the author's revision** for B2, B3, B4, B7, B8, B9, B10 (and B5 wording).
7. **Glyph convention (coordinator).** `ς̄` in figure text renders like `ξ` in the page serif font (also in
   `t3-acceptance`'s figure). A shared convention would help.
8. **Planned links** render as planned: `t3-structural`, `t3-limits`.

---

## Round 2 (2026-11-24): the corrected $s_{\max}$

The coordinator's round-2 brief: the engine correction for item 1 has landed (W1-E round 3; `examples/REPRODUCED.md`,
"Correction"; route contract, "Correction applied"). Sections above describe round 1; this section supersedes them
where they differ.

### Hashes after round 2

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-radius.md` | `eaeb0f06d0d1cc54ab1da3495e9cf356f3ad2ec292d92ce8d4d5327da6111d3c` |
| `figures/t3-radius.js` | `68ac6dad43fe1e7065f43b9e3402ec0d0fc5ef2b3091e229bd6fc92ae382a0bd` |
| engine `lab/coverage.js` (not mine; under test) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| `figures/tool-taylor.js` (W3-T3's; `quadratic-root e1`) | `c8caf0af91f77072cd6af0c9714741471927d3dbeb4414ba919704a9a83199cd` |
| RL Atlas `…/w4-r/w4r-check.js` | `d27bd66ecc6b08b74ee0dbb9e5e6029b29a018747de29e6d8f630c49884b4a83` |
| RL Atlas `…/w4-r/w4r-structural.js` (unchanged) | `5674c91181e5fd0491d24402f287e28bf0398fb83fac67cacaafc1292e7805e4` |
| RL Atlas `…/w4-r/w4r-numbers.js` | `a18ce7afe903beafc730b513b7ae3915171d457b54359213c9524d36a129471d` |
| RL Atlas `…/w4-r/numbers.txt` | `31567c97a174a31521f154fe8aa92e7e5da0b6697f77ca9f19266b090b8e5c3a` |
| RL Atlas `…/w4-r/bundle-under-test.html` | `469f76023819a6969b4db81790164d1e6e7e4ec99786f162109a32b0de785590` |

### What changed

1. **Numbers.** `w4r-numbers.js` was rerun against the corrected engine, and every number that depends on $s_{\max}$
   was replaced from its output:
   - the hand-worked ray: $\gamma$, $T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$, $s_{\max}\Lambda_i$, and both bounds at $s=0.2$;
   - E1: $\mathcal T_i$, $\Phi_i$, $\Xi_2=0.04989$, $\Xi_3=0.09650$, the root ($\sqrt{\cdot}=0.066654$, $s_\star=0.2864$),
     $\Delta\dot c/\Xi_2=0.2240$, the `radiusCheck` rows, the quadrature estimates, and the lightest node's $T_0=23.6$;
   - E1c: $\Xi_2=0.27307$, $\Xi_3=2.0587$, $s_\star=0.2856$, $s_{\max}=0.0585$ (binds), its binding ray, and the
     `radiusCheck` rows;
   - the conservatism ratios (E1 $0.393$ and $0.294$; E1c $0.408$, and $0.084$ and $0.0026$ for the guarantee);
   - the seeded-family ratios (range now up to $0.29$ and $5.2\%$; the medians are unchanged);
   - the trap-11 remainders, now on the station's own worked ray ($9.40\times10^{-4}$ against $2.48\times10^{-3}$);
   - the non-example at $s_{\max}$, the grid-$\Phi$ radius ($0.28627$ against $0.28639$), all four exercises that use
     $s_{\max}$-dependent numbers, and the Card.

   Unchanged, as the brief says: the rates, $\chi_2$, $s_{\rm cert}$, $s_{\rm end}$, and the balanced $s_{\max}=0.29195$
   (now a $1.9\%$ gain over $0.28639$).
2. **How $s_{\max}$ is obtained.** "Numerical versus rigorous" has a new subsection. It says that $s_{\max}$ is the
   minimum of the node radius and the engine's dense check over all of $\Theta$: both ends, dense directions,
   golden-section refinement, and grid doubling to $10^{-4}$. It is labelled numerical. The binding ray is at the
   lightest mass for both examples: E1 $\theta=0.5$, $102.59^\circ$, arm 0; E1c $\theta=0.25$, $105.38^\circ$, arm 0. A
   paragraph "A correction, credited" says what was wrong, who found it, how it was fixed, what moved, and that the
   selection criteria still hold. The E1c paragraph names the lightest mass as the binding constraint. The exercise "the
   ray that sets $s_{\max}$" now uses the true binding ray ($\hat J=1.9467$, $a_0=0.6565$, $k_0=0.3656$, $T_0=25.06$,
   $\Lambda_0=3.1546$, tail term $76\%$).
3. **Figures.**
   - The binding ray lies between quadrature nodes, so `phi-ray` now computes every ray from engine primitives
     (`intervals()`, `phi()`, `radial.phiBounds()`, and $T_i$ by the engine's Horner sum). This works for any
     $(\theta,\text{direction})$. At nodes it equals `constants().perPair` to $5\times10^{-15}$.
   - The button "the ray that sets $s_{\max}$" takes the engine's dense binding ray. At $s_{\max}$ its reach fills the
     window exactly, with ratio $1.0000$.
   - `radius-race` shows $s_{\max}=\min$(node radius, dense radius) with both values. It moved `quadError` (about
     0.14 s now) into its one-time precompute.
   - `constants()` (about 40–90 ms with the dense check) is called once per example and cached, so no slider calls
     it. `admissibility: "nodes"` was therefore not needed, and no figure shows the quadrature law's radius as
     $s_{\max}$.
4. **`{{quadratic-root e1}}`** replaces the plain embed in Move 6, with a new caption; it reads $\Delta\dot c$,
   $\chi_2$ and $\Xi_3$ live.

### Dispositions of the math review M4 (`review/math-wave34b.md`, on revision `7c5721ed` / `d7c5f54a`)

- **R1 (moderate), old node-only numbers: resolved.** Every value in M4's old → new list was replaced from the
  rerun of `w4r-numbers.js`, and each one matches M4's new value to the printed rounding. That covers the worked ray,
  the whole law, the four checks, E1c, the conservatism ratios, the seeded ranges, the exercises, the non-example and
  the Card. The 13.5% usage is now printed as 13.5%. Two deliberate differences:
  - The certified ray difference is printed as $0.005747$: $0.6224307-0.6166832=0.0057475$. M4's $0.005748$ comes
    from subtracting rounded values.
  - "Where the slack is" (2) no longer quotes `t3-intervals`' numbers. It uses this station's own worked ray at the
    current $s_{\max}$: $9.40\times10^{-4}$ against $2.48\times10^{-3}$. So it does not depend on that lesson's update.
- **R2 (moderate), "Numerical versus rigorous" described the old engine: resolved.**
  - The new subsection "How $s_{\max}$ is obtained" describes the current engine: the node radius, and the dense check
    with both ends, dense directions, golden-section refinement and doubling to $10^{-4}$, labelled numerical. It
    adds that a rigorous continuous-law radius would need cells in θ.
  - "A correction, credited" records the old radii, the gap and the fix, citing `REPRODUCED.md`, "Correction,
    2026-11-24".
  - The trapezoid-weighted $0.2858$ and "$0.0049$ lower" were removed. The text quotes the engine's $s_\star=0.2864$,
    and the independent 201 × 512 check only for the admissible radii ($0.30855$, $0.058468$), which do not depend
    on weights.
  - The Accuracy paragraph now gives the current `quadError` estimates ($1.5\times10^{-6}$, $2.0\times10^{-6}$,
    $2.4\times10^{-6}$), and says $s_{\max}$ comes from the separate check.
- **R3 (moderate), the binding ray: resolved.**
  - `phi-ray` computes rays from engine primitives at any (θ, direction), and the button takes
    `cs.admissibility.levels.at(-1).binding`: E1 θ = 0.5, $102.59^\circ$, arm 0, ratio $1.0000$.
  - The readout says the ray lies at an end of Θ, between quadrature nodes, and the caption says the sliders reach
    only nodes.
  - The caption's "the bar turns red past $s_{\max}$" now holds on that ray.
  - The exercise uses M4's numbers ($\Lambda_0=3.1546$; M4's $3.1547$ is the same quantity, $3.15462$;
    $s_{\max}\Lambda_0=0.9734=\tfrac12\hat J$; tail $76\%$).
- **R4 (minor), `radius-race` label: resolved.** The readout now reads "s_max = min(node radius at the 32 × 128
  pairs, dense radius on a dense law including both ends of Θ; numerical, dense margin 0)", followed by "admissible at
  every quadrature pair and on that dense law". There is no "±0".
- **R5 (minor), Move 5: resolved.** "for $0<s\le s_{\max}$ with $s<\Delta\dot c/\Xi_2$ (for every $s\le s_{\max}$ if
  $\Xi_2\le0$)".
- **R6 (minor), censoring scope: resolved.** "The $n=2$ share excluded 41 of 187 families … the notes give no
  censoring count for $n=3$."
- **R7 (minor), `fig-root`: resolved.** `{{quadratic-root e1}}`, with a caption that says the sliders start at E1's
  engine values; no hard-coded constants.
- **R8 (minor), ring sizes: resolved** in the caption and the readout: "$y^+$ (solid ring), the true unit cost
  (filled dot), $y^-$ (larger dashed ring)".
- M4's two "no finding" ranges ("a fifth to a quarter"; "1.7–5.8%") are unchanged.
- M4's note on `t3-intervals` is for its owner. This station no longer quotes its $s_{\max}$-dependent numbers.

### Checks, round 2

- **Build** (Windows Python, shared overlay): 0 warnings, 0 errors; "4 parts, 23 stations (19 written), 20 scripts,
  1 styles, 13 sources (0 changed)". The public `rl_atlas.html` contains no overlay ID.
- **Tests:** RL Atlas `node --test` 98/98; overlay `node --test` 39/39.
- **Browser** (`w4r-check.js`, on the frozen bundle; Chrome 158.0.8127.38 and Edge 158.0.4370.33; 8 views each):
  - 0 errors in both browsers: `.katex-error` 0, page errors 0, external requests 0, overflow 0, unresolved refs 0.
  - Labels are at least 11.11 px at 390 px and 11.71 px at 1440 px. Displays are at least 88% at 390 px.
  - 666 engine comparisons per browser, 0 failures. The check computes each `phi-ray` ray from primitives in the
    page, for any θ. Node rays must also equal `perPair` (< 1e-12). The binding-ray states must equal the engine's
    dense binding ray (θ, angle) with ratio 1. `radius-race` now also compares `sMaxNodes` and `sMaxDense`, and
    `{{quadratic-root e1}}` must show the engine's corrected $\Delta\dot c$, $\chi_2$ and $\Xi_3$.
  - Bounds ≤ certificate ≤ truth on all 288 precomputed steps with $s\le\min(s_{\max},s_\star)$; minimum slack
    $3.0\times10^{-10}$.
  - A slider redraw takes at most 3.4 ms. `constants()` and `quadError()` run once per example.
  - `w4r-structural.js`: $s_\star(L)=0.28638$, equal to the engine; the `E1c` argument works; no page errors.
- **Numbers:** `w4r-numbers.js` was rerun against the engine `6729873d…`. Every printed number matches its output
  (`numbers.txt`).

### Open issues, round 2

- Items 1–3 of round 1 are **resolved** by W1-E round 3, the route contract's corrected table, and W3-T3's `e1` mode.
- Item 4 is updated: `{{radius-race structural}}` now gives $L=0.0111737$ and $s_\star(L)=0.28638$ on E1, and
  $s_\star(L)=0.20653$ on E1c, where $s_{\max}=0.0585$ binds.
- Item 5 is updated: E1's tail share of $\Xi_3$ is still $80\%$, with $T_0=23.6$ at the lightest node. The dense-law
  evidence is now in the engine.
- Items 6–8 are unchanged.
- **New (for the author):** "E1 was ranked by $s_\star/s_{\rm end}$" refers to the ranking under the old, node-only
  radius; the station says so. The search was not rerun (`REPRODUCED.md`).

---

## Round 3 (2026-11-24): beginner review R3 and math recheck M4-b

Sources: `review/beginner-wave34.md` (R3; read against round-2 hash `eaeb0f06…`) and `review/math-wave34b.md`,
"Recheck 1" (M4-b: R1–R8 resolved; N1, N3). The edits are kept minimal so that M4-b's results stay attributable.

### Hashes after round 3

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-radius.md` | `249794247d9e36e82c0b58072220ece947457487935197c12ccb2b785dce0295` |
| `figures/t3-radius.js` | `a3f90342374c3e8edc0e169e275126719a1cab5ff3ca2a0742a26ed7587a36eb` |
| engine `lab/coverage.js` (unchanged since round 2) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| RL Atlas `…/w4-r/w4r-check.js` (adds the D6 and D7 overlap checks) | `d3966ae854feaa7404dbb26d98c1b9cbd4293e77fe8afba11f6036f647f2782c` |
| RL Atlas `…/w4-r/bundle-under-test.html` | `8c26d61f612121e08c8394c1d6b2677523c17686269b7bba11d87f076a0542a3` |

`w4r-numbers.js`, `numbers.txt` and `w4r-structural.js` are unchanged since round 2. No number in the station moved; only
the printed digits of some intermediates (N1).

### Dispositions

- **D1 (Δ): resolved.** The sentence now says that $\Delta$ never means the gain change on this page; it appears only
  in $\Delta C$, $\Delta\dot c$, and as one toolbox slider's label, which means $\Delta\dot c$. The recalled root is
  written with $A$, with a note that `tool-taylor` calls it $\Delta$.
- **D2 (β): resolved.** The worked example writes $h/2$ directly: $\varphi(y)=1-e^{-h/(2y)}$, $u=h/(2y)$, and
  $\bar\varphi_2=0.41994/(h/2)^2$, $\bar\varphi_3=3.3458/(h/2)^3$. No $\beta$ remains.
- **D3 (h, f in the midpoint rule): resolved.** "$\Delta\alpha^3/24$ times the largest absolute second derivative of
  the integrand on the cell, where $\Delta\alpha$ is the cell width in the direction angle". No new letter, since
  $g$ is a gradient on this route.
- **D4 (φ‴ not derived): resolved.** Proof Step 4 now derives $\varphi'$, $\varphi''$ and $\varphi'''$ by the chain
  rule with $dr/dy=-r^3/(2h)$, with the two algebra steps for $\varphi'''$ shown.
- **D5 (annulus wording): resolved.** "The domain's threshold annulus was defined to be exactly this image
  ([[t3-acceptance]]), and it is where the domain assumes a $C^2$ density."
- **D6 (`phi-ray` window ticks in the zoomed view): resolved.** The tick marks are always drawn. A label is drawn
  only if it does not run into one already placed, with $\hat J$ first. The check asserts no overlapping tick labels
  in R3's state (binding ray, $2s_{\max}$, zoom to the reach) at both widths.
- **D7 (`radius-race` labels at 390 px): resolved.**
  - The marker labels are stacked above the plot. Rows are assigned by estimated text width, with a 19-unit pitch
    because a lowered subscript makes a label about 17 units tall; the plot's top moves down one row per extra row.
  - The y ticks drop trailing zeros ("0.005"), and on a phone the rotated axis title is omitted, since the view
    buttons name the axis.
  - The check asserts no overlapping or clipped text labels for E1 and E1c at both widths (0 and 0).
- **X2 (letters flagged for this file).**
  - $\beta$: see D2.
  - $e$: the nonnegative half-width $e_i$ is renamed $\bar z_i$ (27 places, by a script file with a regex, then
    reviewed in context). It pairs with the signed error $z_i$ as $\overline Z_H$ pairs with $Z_H$, and the recall
    says that `t3-intervals` writes the signed error as $e$.
  - $h$, $f$: see D3.
  - $c$ was already avoided.
  - I suggest the coordinator add $e$ and $\beta$ to the contract's scoped symbols, as R3 proposes.
- **X3 (two near-identical worked rays): resolved.** One sentence says that `t3-intervals` works $\theta=1$ exactly
  and this station the node $0.9931$, so the digits differ slightly. Another says the example is about the Taylor
  and admissibility steps, and that the bracket ($k_i$, $T_i$, $y_i^\pm$) is built and checked by hand in
  `t3-intervals`.
- **M4-b N1 (last-digit slips): resolved.**
  - The root's intermediates are printed to closing precision in the worked example and the exercise:
    $\chi_2^2=0.00012951$, $4\Xi_3\Delta\dot c=0.00431325$, $\sqrt{0.00444276}=0.066654$,
    $0.0223481/0.0780344=0.2864$, and textbook $0.0552736/0.193003$.
  - The exercise adds that its five-digit inputs give the same four digits.
  - The binding-ray exercise now prints $\hat J=1.94673$, $a_0=0.65653$, $k_0=0.36560$, $T_0=25.0554$ and
    $s_{\max}=0.308548$. With these, $\Lambda_0=0.65653+0.11281+2.38532=3.15466$ and $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$
    close exactly (engine: $3.15466$, $0.973365$).
- **M4-b N3: resolved.** The "admissible radius" line of the worked example now says that $s_{\max}$ "is established by
  a **numerical** check (a refinement, not a proof)".

### Checks, round 3

- **Build** (Windows Python, shared overlay, rerun after the checks): 0 warnings, 0 errors; "4 parts, 23 stations (22
  written), 21 scripts, 1 styles, 13 sources (0 changed)". The public `rl_atlas.html` contains no overlay ID. The
  station and figure hashes are the ones above.
- **Browser** (`w4r-check.js` on the frozen bundle `8c26d61f…`; Chrome 158.0.8127.38 and Edge 158.0.4370.33; 8 views
  each):
  - 0 errors, 0 page errors, 0 external requests and 0 `.katex-error`. The new Step 4 derivation and the renamed
    symbols render.
  - Labels are at least 11.11 px at 390 px and 11.71 px at 1440 px. Displays are at least 88% at 390 px.
  - 714 engine comparisons per browser, 0 failures. This includes the new D6 check (0 overlapping tick labels) and
    D7 checks (0 overlapping and 0 clipped labels, E1 and E1c, both widths).
  - Bounds ≤ certificate ≤ truth on all 288 precomputed steps with $s\le\min(s_{\max},s_\star)$; minimum slack
    $3.0\times10^{-10}$.
  - A slider redraw takes at most 6.0 ms.
  - `w4r-structural.js`: 0 errors in both browsers.

---

## Polish (2026-11-24): beginner recheck R3-b, N2

- **Fix.** `t3-radius` now describes `t3-intervals` correctly. That page runs the bracket recursion by hand at
  θ = 1 with H = 2. At H = 6 it computes $a_1$, $k_1$, $T_1$ term by term, and the half-widths $\bar z_1$ along the
  step, for θ = 1 along (1, 0). This station takes $k_i$, $T_i$ and $y_i^\pm$ as inputs, at the node 0.9931, and
  covers the Taylor and admissibility steps.
- The setting's parenthesis now reads "([[t3-intervals]] uses the same two letters.)". This assumes W4-I's switch
  from $e_i$ to $\bar z_i$ lands; if it does not, the parenthesis is wrong.
- **Hashes.** `t3-radius.md` `99e2dbc62066f8e09e477946421c0775eeb3c067451123fe67f4fcbc15a4d4a1`; `t3-radius.js`
  unchanged (`a3f90342…`); bundle under test `c59d54436690b769aa3fab5773fe19edc6414d15f2e95ebf2ac30eebbabb6a34`.
- **Checks.** The build is green: 0 warnings, 0 errors, 0 sources changed. `w4r-check.js` in Chrome and Edge: 8 views
  each, 0 errors, 0 `.katex-error`, 0 unresolved refs, 714 engine comparisons with 0 failures, and bounds below
  the truth on all checked steps.

---

## Polish 2 (2026-11-24): `radius-race` labels at 390 px (from W5-S)

- **Problem.** The text labels did not overlap one another (the round-3 check confirmed it), but marker **lines** ran
  through other markers' labels. Each line rose to its own label's row, so a line could cross a lower-row label that
  spanned its x. This was most visible in the `structural` mode on E1c ("s⋆ (num.)" and "s⋆ structural"). The new
  check also found the lines showing through the semi-transparent legend.
- **Fix** (`figures/t3-radius.js`):
  - Each label goes right of its line unless that runs past the edge or spans more other lines than the left side.
  - Rows are assigned so that every label sits above every marker line inside its span, with no overlaps in a row.
  - If two labels would span each other's lines (a cycle), the figure falls back to plain rows with lines that stop
    at the plot's top edge.
  - On a phone the structural marker is labelled "s⋆(L)".
  - The legend box is opaque, so lines pass behind it.
- **New check** `w4r-race-labels.js` (sha256 `7638e04b733def833849f122b1b6e7fc7a8c57e057834b12c45792c3448a3aec`): both
  modes (plain on `t3-radius`, `structural` on `t3-structural`) × E1, E1c × both views × light, dark × 390, 1440 px =
  32 states per browser. It finds no overlapping text, no clipped text, no marker line through text (legend text
  excluded, since it sits on the opaque box), and no font below 11.11 px. Result: 0 errors in Chrome and in Edge.
  Screenshots: `w4-r/{chrome,msedge}/race-*.png`.
- **Hashes.** `t3-radius.js` `71fe322c279ddcb1aa9201f3cdf25f7ed2793142fb388b1b1577edcbfb8647bd`; `t3-radius.md`
  unchanged (`99e2dbc6…`); bundle under test `ca28ded4a33b263ad21e175f7627ee823be04c2ff81d1b09cd8e498c50339c55`.
- **Checks.** The build is green (0 warnings, 0 errors). `w4r-check.js` in Chrome and Edge: 8 views each, 0 errors,
  714 engine comparisons with 0 failures, bounds below the truth, labels at least 11.11 px. `w4r-structural.js`: 0
  errors.
