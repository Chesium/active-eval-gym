# Handoff W3-B: `t3-rate` and `t3-edge-parameter`

**Writer:** W3-B. **Dates:** 23–24 November 2026 (paused once by the author; resumed). **Status:** done, pending
independent beginner and mathematical reviews. No git commits. I edited only my owned files, plus ignored evidence
under RL Atlas `browser-check-results/overlay/w3-b/`.

**Build incident (my fault, fixed by the coordinator).** A draft of `t3-rate.md` wrote `[Regular](iii)`, which
Markdown read as a link to `iii` and broke the shared course build. The coordinator replaced both occurrences with
"part (iii) of the notes' assumption 'Regular'". I re-read the file, kept that wording, and kept the build green
from then on (every later save was followed by a Windows-Python build with no warnings).

## Files (sha256 at hand-off)

| File | sha256 |
|---|---|
| `content/21-stage3-chain/t3-rate.md` | `3f7d16f509ed3dcb64952543120e0dd87e83c230c6f9f1fdadd379057ac23d5d` |
| `content/21-stage3-chain/t3-edge-parameter.md` | `cb4499e1f34b0893cf3157d37fe82b620254efa3c3078628df49817f148cb6f6` |
| `figures/t3-rate.js` (registers `rate-bound`) | `4f15441afde9b7360f6c58fdc3e59c591ea6f8a4a346e9f072b0d3ae69f06bad` |
| `figures/t3-edge-parameter.js` (registers `edge-parameter`) | `58cb1ead550bc67418a5d9daec2989cbe19f7cfd20335d7ce813ffc402a4b68f` |
| RL Atlas `browser-check-results/overlay/w3-b/w3b-check.js` (evidence, ignored) | `f93f0e3563468f93a4e31e771c0094cf70d34c94bf2188eed19d43c3206e536a` |
| RL Atlas `browser-check-results/overlay/w3-b/numbers/numbers.js` (evidence, ignored) | `d31daf0135dcd0ee8fb8cf2718ffa3d54e17fe1f5c9222bab42f4fb9a0495e5d` |
| RL Atlas `browser-check-results/overlay/w3-b/numbers/tight.js` (evidence, ignored) | `1f6966779f893dc6b26d66697d4591002874f66bffc141b88111d681035c984d` |

Inputs read (hashes at the time of the final check): `t3-turn.md` `c2c2396f…`, `t3-edge.md` `58d40eb9…`,
`t3-band.md` `3bda7b0c…` (W3-A, landed during my work), engine `lab/coverage.js` as loaded by
`tests/` (32/32 pass), report `05b…` `22ac7cc1`.

## What each station teaches

### `t3-rate` (result; Corollary `stage3_rate`)

Textbook order: question → objects recalled → **why the statement looks like this** (goal $\dot c_1>\dot c_0$;
obstacle: [[t3-turn]] knows the turn's shadow on $-b$, not on $-\bar g_h$, shown as two short displays in place of
the q_and_a_2 projection table; move: $\bar g_h=b+(\bar g_h-b)$ plus the Cauchy–Schwarz worst case; what falls
out, factor by factor; part (ii) as a line in $\lambda$ from $-c$ to at least $\beta$) → statement (with **F2**,
$f_J(h)>0$, and **F12**: "it suffices", equality cases, the exact crossing $c/(c+\langle\bar g_h,b\rangle)$) →
full proof (7 + 6 steps) → where F2 enters → E1 → E1c → figure → non-examples (E3; E5 at low $h$; E5 default) →
scope → assumptions → status → 6 exercises → uses → Card.

- **E1 near-equality explained as a property of E1** (route contract, "For `t3-rate`"): cosine of
  $\angle(b-\bar g_h,\text{turn})$ is $-0.99997$; the threshold's pull along the turn ($0.4077$) is the band's
  ($0.8207$) minus almost the whole band error ($0.4130$). Contrast: within E1 at other $\lambda$ (cosine $-0.961$ to
  $-0.997$; bound 97.7–99.7% of the truth), E1c (bound 53% of the truth, cosine $+0.31$), and the whole declared
  search (median 47%; within 1% for only 12 of the 230 candidates with $M_\lambda>\epsilon_B$; E1 is the tightest,
  and it was ranked by turn and radius, not by tightness).
- **E1c** carries the disclosure (3 of 1,536, 0.2%, found after the amendment; conflict alone 0.7%) in the text and
  in the figure's E1c note.
- **E3** non-example: the band holds only the accepted start; the turn lowers the rejected start's cost more slowly
  ($0.9600\to0.7143$); uniform wins at $s=0.05$. Violated hypothesis named twice: formally F2 ($f_J(h)=0$, fixed
  starts, corollary does not apply); substantively $M_\lambda>\epsilon_B$, shown with the algebra of (i) applied to
  the stand-in $v=g_{\rm rej}$: $0.6345<1.5$, bound $-0.2499$, truth $-0.2457$.
- **E5 at low $h$** (engine `examples.collinear`, landed): a failure *inside* the domain, $M_\lambda=0.2230<
  \epsilon_B=0.2696$, $\dot c_1=-0.0154<\dot c_0=0.0154$, bound exact (collinear). E5 default: no turn, (i) is
  $0\ge0$ with equality.
- **Scope:** rates only; leads to `t3-radius` and `t3-structural`; failed sufficient condition ≠ loss (577 of 1,278
  search candidates with $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$; audit: 4 of 6).
- **Status:** proved in the notes (T6, T7); audited by an agent, correct with F2 (F11, F12 wording); report text
  pending; checked numerically (check 6, engine tests, search log).

### `t3-edge-parameter` (result, optional; Theorem `stage3_edge`, edge form)

- **Robustness edge** $\Gamma_x(h)$ (a set of plants at one start) kept distinct from the **acceptance edge**
  $\{J=h\}$, as in `t3-acceptance`/`t3-edge`.
- **F4's direct proof, labelled "proof from the audit, not yet in the report"**, written out for $d_\theta=1$ in 8
  steps: ray form rewritten with $\rho$ (Step 1); per direction, $\bar\varsigma(\theta)$ is $C^1$; the open set
  $\{\bar\varsigma'\ne0\}$ is a countable union of intervals (proved in one line); substitution $\varsigma=
  \bar\varsigma(\theta)$ per piece; Tonelli; for almost every radius the roots are exactly $\Gamma$ and finitely
  many (Lipschitz image of a null set; Rolle); weight translation $|\bar\varsigma'|=\varsigma|\partial_\theta J|/(2h)$;
  positive/negative parts; average over directions. $d_\theta\ge2$ via the coarea formula (stated, not proved; no
  numerical check, audit §7).
- **Hypotheses:** $C^1$ in $\theta$; continuous joint density $\rho$ on a conic base
  $\mathrm{vol}_{\mathcal X}=\mathrm{vol}_{\mathbb S}(d\hat x)\varsigma^kd\varsigma$; null critical **set** (not
  merely null critical values; added after reading math-toolbox C3) for $\mathrm{vol}_{\mathbb S}$-a.e. direction.
  The audit allows measurable $\rho$; I assume continuity to keep the proof elementary (said in the text).
- **Why [Edge regular] is replaced:** (a) the continuity clause is the conclusion; (b) the gradient clause forces
  definiteness of $\partial_\theta P_H$, true in 19/200 random families, and **E1 itself violates it** (120 of 128
  quadrature directions have an interior minimum of $\theta\mapsto\hat J_\theta(\hat x)$ near $\theta\approx0.7$);
  (c) dropped $C^1$ and null boundary.
- **Interpretation** tied to `t3-band`'s "selects by cost"; F10 wording ("over-weighted", not "dominate"; the notes'
  28% is unscripted).
- **E1 worked start:** $\hat x=(1,0)$, $\varsigma=1.37197$ (the threshold start of `t3-edge`'s worked ray, read the
  other way). $\Gamma_x(h)=\{0.56387,\ 0.99310\}$, slopes $-4.6272$, $1.1416$, $\rho=0.26766$, weights $0.05784$,
  $0.23446$ (80.2% on the insensitive plant). Edge vs ray: $5\times10^{-13}$ in this direction, $2.4\times10^{-11}$
  overall.
- **Non-example "E1 with a flat stretch"** (built for the lesson, declared, not searched): mass $m(\theta)=1.2$ for
  $\theta\le1.2$, $1.2+(\theta-1.2)^2/2.6$ above ($C^1$). Only the null-critical-set hypothesis fails. Edge form
  misses exactly the flat stretch's share ($0.011044$ of $f_J(h)=0.032130$).
- **Fixed reset open** (both auditors): not a conic base; the report's route needs the circular clause; a direct
  argument would need no stationary edge plants; the engine's fixed-radius edge formula matches finite differences
  in the one tested family (evidence only).
- **Status:** "identity proved directly in the audit (F4); the report's version has a gap". I added that the F4
  proof is Auditor A's own and has had no second review.

## Symbols

Introduced (local to the station unless noted): $c=\langle\bar g_h,D_0\rangle$ (conflict, route-contract meaning),
$e$ (unit turn direction), $\beta=\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)$, $\lambda^\ast$, $g_{\rm rej}$ (E3 only),
$u$ (a generic arrow in Cauchy–Schwarz; renamed from $e$ so that $e$ has one meaning in `t3-rate`) — all in
`t3-rate`. $d_\theta$, $\Gamma_x(h)$, $\rho(\theta,x)$, $\mathrm{vol}_{\mathcal X}$ (route contract), and the local
$\mathrm{vol}_{\mathbb S}$ (base measure on directions), $k$ (radial power), $\bar\varsigma(\theta)$ (as in
`tool-coarea`), $G$, $U$, $I_j$, $L$, $m(\theta)$ (flat example) — in `t3-edge-parameter`. I avoided $\kappa$ and
$\Phi$ (F4's letters): both collide on the route.

Consumed: $M_\lambda$, $\hat D_i$, turn, $\bar a_i$, $D_0,D_1,b$, $q_{\rm base},q_{\rm tar}$, $\lambda$, $w$
(`t3-turn`, `t3-arms`); $f_J$, $\bar g_h$, $\dot c(V)$, $\omega$, $\hat J$, $\hat g$, $\bar\varsigma$ (`t3-edge`);
$\epsilon_B$ (`t3-band`); Cauchy–Schwarz lower form (`tool-arrows`); substitution, coarea (`tool-coarea`);
Tonelli/Fubini (`tool-integrals`); recipe (`tool-polar`).

## Worked numbers and provenance

All from the engine. Scripts (durable, in the ignored evidence folder; run from WSL `node <path>`):
`browser-check-results/overlay/w3-b/numbers/numbers.js` (output `numbers.out`) and `…/numbers/tight.js` (output
`tight.out`, which recomputes all 1,536 search candidates with the current engine and reproduces the search log
exactly: max deviation 0). The figures recompute everything live and the browser check compares them with these.

- **E1** (`arms()`, 32×128, quadError ≤ 6.3e-16): $f_J=0.03233835$, $\bar g_h=[1.130826,-0.2854701]$,
  $b=[1.179236,-0.6956082]$, $\epsilon_B=0.4129853$, $\|\text{turn}\|=0.8474364$, $M_\lambda=0.8207160$,
  $\dot c_0=0.02642038$, $\dot c_1=0.03759445$, diff $0.01117407$, bound $0.01117374$, gap $3.29\times10^{-7}$,
  cosine $-0.999971$, $\langle-\bar g_h,e\rangle=0.4077428$, $c=-0.8910754$. Other λ: 0.25 → ratio 0.9770, cos
  −0.96095; 0.5 → 0.9940, −0.99208; 0.9 → 0.9967, −0.99735.
- **E1c** (quadError: $\epsilon_B$ 4.8e-7, rates ≤ 2.5e-8): $f_J=0.02010080$, $\bar g_h=[-1.071932,-4.519692]$,
  $\|\bar g_h\|=4.645067$, $b=[-2.399882,-3.545921]$, $\epsilon_B=1.646718$, $D_0=[-0.007461131,-0.5574429]$,
  $c=2.527468$, $\beta=13.92754$, $\lambda^\ast=0.1535987$, $\langle\bar g_h,b\rangle=18.59898$, crossing
  $0.1196352$, $\dot c_0=-0.09112967$, $\dot c_1=0.08646963$, bound $0.09477284$ (ratio 0.534), cosine $+0.3109$;
  $\dot c_1=0.035981$ at λ = 0.15 and $-0.030235$ at 0.10.
- **E3** (`examples.twoReset()`): costs 1.37 / 1.2925, band = accepted start only, $g_{\rm rej}=[-1.2,0]$,
  $b=[0,-0.9]$, $\hat D_0=[0.8,0.6]$, $\hat D_1=[0.5952276,0.8035572]$, $\|\text{turn}\|=0.2887339$ (16.6°),
  $M_\lambda=0.6344993$, $\bar a$ 0.54 / 0.7232, rates on $g_{\rm rej}$ 0.96 / 0.7142731, stand-in bound
  −0.2498994; at $s=0.05$ coverage 1 vs 1/2, rejected cost 1.32382 vs 1.33530.
- **E5** (`examples.collinear`): default λ=0.5: $\dot c_0=\dot c_1=0.03759676$, no turn. Low $h$, λ=0.62:
  $f_J=0.3304175$, $\epsilon_B=0.2695880$, $M_\lambda=0.2229904$, $\dot c_0=\pm0.01539664$, bound = diff
  $=-0.03079328$.
- **Search log** (`tight.js`): 1,508 defined; 0 violations; 230 with $M_\lambda>\epsilon_B$, bound/true min 0.0023,
  q10 0.068, median 0.470, q90 0.957, max 0.999971 (candidate 92 = E1); 12 ≥ 0.99; 577 of 1,278 with
  $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$.
- **Edge form, E1** (`edgeDirection`, `edgeRoots`, `edge`, `coverage`): direction (1,0) pieces θ = 0.5 (Ĵ 5.68067,
  ς̄ 1.33744), 0.708021 (5.27241, 1.38825), 2.5 (5.96291, 1.30540); roots and weights at ς = 1.37197, 1.32, 1.36,
  1.385 as in the text; direction share edge = ray = 0.0359968697243 (rel 4.9e-13); all directions f_J 0.0323383503024
  vs 0.0323383503027, max rel 2.4e-11, 0 unconverged panels, 20,416 roots; 120/128 directions with an interior
  critical point.
- **Flat stretch:** ray $f_J=0.032130014$ (0.032130006 with 4× θ nodes; the kink costs ~1e-8), edge 0.021085985,
  missing 0.011044029, separately computed share 0.011044020; direction (1,0): 0.036045171 vs 0.023415932, missing
  0.012629239, share 0.012629240.

## Sources consulted

Report `05b` (Corollary `stage3_rate`, Theorem `stage3_edge` edge form, Interpretation, Remark `stage3_scope`,
Status); chain note T6, T7, T8 and §9; 18 Nov note "How targeting can lose"; explicit-radius note Proposition E,
Theorem P, §6; `q_and_a_2.md` (turn table; unconditional ordering); audit A §2.7, §2.8, F2, F4, F10, F11, F12,
§5 traps, checks 5 and 6; audit B, B12; route contract; plan §0, §2; pilot reviews (lessons applied: disclosures,
label size ≥ 12 px, every read quantity printed, exercises reproducible from printed digits — where five-digit
inputs cannot resolve a digit, the answer says so —, one meaning per symbol, no "exact" for estimates);
`review/math-toolbox.md` C1–C3 (both satisfied in my station); `t3-turn`, `t3-edge`, `t3-band`, `t3-radius`;
toolbox `tool-arrows`, `tool-coarea`, `tool-integrals`, `tool-polar`, `tool-probability`; engine `API.md`.

## Checks run

- **Build** (Windows Python, `python build.py --course course/ese6180`): no warnings or errors; "4 parts, 23
  stations (19 written), 19 scripts". Run after every save.
- **`node --test`**: RL Atlas 98/98 (Windows node); overlay `tests/` 32/32 (WSL node).
- **Browser** (`w3b-check.js`, playwright-core; Chrome 158.0.8127.38 and Edge 158.0.4370.33): 2 stations ×
  Textbook/Card × light/dark × 1440/390 px = 16 views per browser, and 172 figure checks per browser. Full run on the build before the last one-line text edit: 0 failed checks and 0 errors in both browsers. Quick rerun (390 px, light) on the final build: see the last bullet.
  - Display: 0 `.katex-error`, 0 unknown KaTeX commands, 0 overflowing displays, 0 unresolved refs, 0 unknown
    links, no page overflow, no visible element wider than the viewport (KaTeX's hidden internals excluded), 0 page
    errors or console warnings, 0 external requests.
  - Figures: every readout number against the Node reference (relative 1e-10; edge plants 1e-8; flat-stretch shares
    1e-6) for E1, E1c, E3 and the edge form; the three drops perpendicular to the unit-turn line; E1c's λ ruler
    (λ*, crossing) present and inside the viewport; the slider changes the readout ("not guaranteed by (ii)" at
    λ = 0.14); radius 1.385/1.32/1.30/1.40 gives 2/1/0/0 edge plants; the flat toggle shades; direction 90° updates;
    smallest SVG label ≥ 11 px and no label overlaps, at both widths and both themes, after every interaction.
  - Screenshots: `browser-check-results/overlay/w3-b/chrome/` and `…/msedge/` (views and `fig-*.png`), `report.json`.
  - **Final build** (after renaming the generic Cauchy–Schwarz arrow $e\to u$ in `t3-rate`): build clean; quick
    rerun (`--quick`: 390 px, light, 4 views, 86 figure checks per browser) 0 failed, 0 errors, 0 page errors, in
    Chrome and Edge. The quick run overwrote each folder's `report.json`; the full-run screenshots remain.
- **Visual review** of the 390 px and dark screenshots: fixed the unit-turn line running outside the frame, the
  hand-typed "D̂₀" in the scale note, raw `f_J`/`g_rej` in the E3 note (now KaTeX), the start label colliding with
  a critical-point marker, label overlaps (width-aware placement) and a 10.7 px label (scale now targets 12 px).

## Open issues and requests

1. **Independent reviews needed.** Beginner and mathematical review of both stations. The mathematical reviewer
   should check the F4 proof as written (Steps 1, 6 and 7 especially), since nobody but Auditor A has checked it.
2. **`t3-band` notation (W3-A).** Line 91 writes the report's `p/|∂_θ J|`; the route contract uses $\rho$.
3. **`notation.toml` (coordinator).** Suggested symbols: $\Gamma_x(h)$ and $\rho(\theta,x)$, $\mathrm{vol}_{\mathcal X}$
   (station `t3-edge-parameter`); $c=\langle\bar g_h,D_0\rangle$ and $\lambda^\ast$ (station `t3-rate`).
4. **Engine (optional, W1-E).** The flat-stretch family is built inside `figures/t3-edge-parameter.js` (and in
   `numbers.js`). If `t3-limits` wants it, an `examples.flatStretch()` builder would share it.
5. **Route contract, `t3-edge-parameter` record** lists `coarea-1d` as a figure; I link `tool-coarea` (which embeds
   it) rather than embedding it again.
6. **λ ruler alignment.** The E1c scale under the native range input assumes a 16 px thumb; marks can be off by a
   few pixels. The readout prints λ* and the crossing, so nothing depends on the alignment.
7. **Planned links.** `t3-rate` links `t3-limits` and `t3-structural` (unwritten); both stations reference
   `t3-band`, now written.
8. **Report (author's decision).** Both stations teach the audited versions: F2, F11, F12 for the corollary; F4,
   F10, F11 and the fixed-reset sentence (with B12) for the edge form.

## Patch round 1 (24 November 2026)

Inputs: `review/math-wave34a.md` (M3: `t3-edge-parameter` EP1–EP11, `t3-rate` R1–R3, F4 verdict) and
`review/beginner-wave34.md` (R3: `t3-rate` R1–R5, `t3-edge-parameter` P1–P4, cross-station X1–X2); coordinator's
note on station order (turn → edge → edge-parameter → band → rate) and on scoped letters.

### `t3-edge-parameter`

| Finding | Disposition |
|---|---|
| **EP1 (moderate)** measurable ρ | **Fixed.** The "audit's version allows any measurable ρ" sentence is gone. §Assumptions now says continuity is needed, not only convenient, with the $\rho'=\rho+\mathbf 1\{J=h\}$ example (same law, same ray form, larger edge integral), and points to the correction in `audit/README.md`. The Statement's hypothesis bullet and the Card's assumptions say the same. |
| EP2 Step 1 | **Fixed.** One sentence: the two densities agree for almost every radius (Fubini) and are both continuous on the annulus, so they agree at $\bar\varsigma$ (`tool-integrals`, two continuous densities agree). The proof intro no longer says it "never compares two densities". |
| EP3 "flat stretches and nothing more" | **Fixed** in "Why" (positive-length critical set; a flat stretch is the simplest; a set of positive length can contain no interval; null critical sets are harmless, isolated or not), in the non-example intro, in the interpretation ("form a set of length zero"), in "What the proof did not need" and in the Card. |
| EP4 Sard | **Qualified:** "for a $\bar\varsigma$ with $d_\theta$ continuous derivatives … with only one derivative and $d_\theta\ge2$ they need not. The proof uses neither fact." |
| EP5 (a) | **Fixed:** "holds only if". |
| EP6 compact Θ | **Fixed:** the proof is for a closed interval; a finite union of intervals is done piece by piece; a general compact Θ is covered by the coarea paragraph. |
| EP7 measurability | **Added** the optional sentence after Step 8 (iterated reading; joint measurability holds but is not shown; exceptional directions in a measurable null set). |
| EP8 E1's critical set | **Added** the real-analytic argument (B is built from 1/θ), and said the 128 directions are evidence only. |
| EP9 location of the minima | **Fixed:** "between θ ≈ 0.52 and 0.72 (median 0.70), and 2 of them also have an interior maximum at θ ≈ 2.42". Rechecked with the engine: 120 minima in [0.520, 0.716], median 0.701, 108 in [0.6, 0.8]; maxima at 2.4173 in 2 directions. |
| EP10 Card | **Fixed:** "$-\nabla C(K)=\int\cdots$, which is $f_J(h)\bar g_h$ when $f_J(h)>0$". |
| EP11 status | **Fixed** in the Textbook status and the Card: "checked by a second agent (M3), correct for a continuous ρ, the audit's 'measurable' corrected (EP1); not reviewed by the author; nothing here is proof-checked". Source review stays `pending`. |
| P1 letters | **Fixed:** Θ's ends are now $\theta_{\rm lo},\theta_{\rm hi}$ (no β on this page); Step 1's generic function is $\ell$ (no ψ); one line says $G$ is any integrand, not $G_K$; $k$ is marked local (not $k_i$). |
| P2 readout π | **Fixed:** the readout prints "ρ = plant density 0.50 × f(ς) = …"; no π anywhere on the page. |
| P3 Steps 3 and 6 | **Fixed:** glosses for "countably many" and Rolle's theorem in place, and a note before the proof that Steps 3 and 6 are bookkeeping whose conclusions a first reading may take on trust. |
| P4 figure at 390 px | **Fixed:** left margin 62 → 74 units, rotated title kept inside, θ-axis title moved below the tick labels (viewBox height 430 → 444). |
| Order (edge-parameter now before band) | **Fixed:** the interpretation says "The next station, [[t3-band]], shows …"; nothing else assumed `t3-band` had been read. |

### `t3-rate`

| Finding | Disposition |
|---|---|
| M3 R1 / statement (ii) | **Fixed:** "changes at the weight $c/(c+\langle\bar g_h,b\rangle)\le\lambda^\ast$". |
| M3 R2 = R3 R1 caption rim | **Fixed:** "(By the definition of $\epsilon_B$ it always lies on the rim; what is special to E1 is where on the rim: almost exactly at the worst point, the one farthest back along $e$.)" |
| M3 R3 E5 wording | **Fixed:** "The band holds the two cheapest of the nine training conditions; their mean is $b$ …". |
| R3 R2 band rates | **Fixed:** the turn bullet recalls $\bar a_i=\langle-b,\hat D_i\rangle$ with E1's 0.6449 and 1.3404; the obstacle names them. |
| R3 R3 $M_\lambda$ at zero turn | **Fixed:** the setting recalls the coefficient form of $M_\lambda$ (0 at zero turn) before the identity; Step 7 cites it. $e$ is defined only "when the turn is nonzero". |
| R3 R4 figure | **Fixed:** an "e" label at the positive end of the dashed unit-turn line; the λ ruler has 8 px more headroom (height 46 → 54). |
| R3 R5 the 28 missing candidates | **Fixed:** "In the other 28 the band was empty …; no candidate was dropped for any other reason" (engine recount: all 28 have `bandEmpty: true`). |
| Order (band now just before rate) | **Fixed:** the question lists three earlier lessons, with `t3-band` "just before this lesson" supplying $\epsilon_B$. |

### Letters (X2)

On my pages: $c$ is only the conflict scalar (contract); $\lambda$ only the mixture weight; $\rho$ only the joint
density; no $\pi$, $\nu$, $\psi$ or $\varphi$; $\beta$ appears only in `t3-rate` (the lower bound
$\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)$), and $e$ only in `t3-rate` (the unit turn). **Request (coordinator):** add
$e$ and $\beta$ to the contract's scoped-symbol list, as R3 X2 suggests, since `t3-intervals` and `t3-radius` use
them differently.

### Requests carried forward

- `tool-coarea` (W3-T3): "Sard … automatic" needs $C^{d_\theta}$ (M3 EP4); my page now states it correctly.
- `t3-band` (W3-A): line 91 still writes the report's $p/|\partial_\theta J|$ instead of $\rho$.

### Checks (patch round 1)

- Build (Windows Python): no warnings or errors, "23 stations (22 written), 21 scripts", after every save.
- `node --test`: RL Atlas 98/98; overlay `tests/` 39/39.
- Browser (`w3b-check.js`, unchanged): Chrome 158.0.8127.38 and Edge 158.0.4370.33, 16 views and 172 figure checks
  each, 0 failed, 0 errors, 0 page errors, 0 external requests. Screenshots and `report.json` replaced in
  `browser-check-results/overlay/w3-b/{chrome,msedge}/`. Visual check at 390 px: the "e" label sits at the end of
  the unit-turn line; the edge-parameter axis titles clear their ticks.

### Hashes after patch round 1

- `content/21-stage3-chain/t3-rate.md`: `30b2f25d821a60234d8fdc4742209de7c2db1ae517d8839d53bc934995bc5260`
- `content/21-stage3-chain/t3-edge-parameter.md`: `d3521836023285a5171d163a07db072090b8edac8ec74152941f0ee5bb19fd1f`
- `figures/t3-rate.js`: `b8e1d23f73b873b116334ddfb861eb0c5b413182c362f4d6b191e3f9da674115`
- `figures/t3-edge-parameter.js`: `29d3b0e2c160ee941980e08765f9334efbb6fba10069557d9e8134f1b4b9ad15`

## Round 2 (24 November 2026): route-contract letters $e$, $n$

- **`t3-rate`.** The unit turn is now $n=(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$ everywhere (setting, "Why",
  statement, proof, E1/E1c examples, caption, exercises, Card). The error is $e=\bar g_h-b$, as the contract says,
  with $\epsilon_B=\|e\|$. The split is $-\bar g_h=-b+(-e)$, and `tool-arrows`' $\langle e,n\rangle\ge-\|e\|$ is applied
  to the error $-e$ (same length). The equality case now reads $e=\epsilon_B\,n$, which matches the audit's
  statement. Cosines are now for $\angle(e,n)$, so their signs flipped: E1 $+0.99997$ (and $0.961$, $0.992$, $0.997$
  at other λ); E1c $-0.31$; the worst-case exercise is $e=\epsilon_Bn=[-0.0453\ \ 0.4105]$ against the actual
  $[-0.0484\ \ 0.4101]$. $\beta$ is described as a local helper. The generic pair in part (ii)'s Cauchy–Schwarz
  step is written $\langle a,u\rangle$ with $u=-e$.
- **`figures/t3-rate.js`.** The line label is "n". The readouts print $\langle-\bar g_h,n\rangle$,
  $\langle-g_{\rm rej},n\rangle$ and $\cos\angle(e,n)$ with $e=\bar g_h-b$. The header comment states the letters.
  The code variable `e` still holds the unit turn internally; readers never see it.
- **Checks.** Build (Windows Python) clean, "22 written". Chrome 158.0.8127.38 and Edge 158.0.4370.33: 16 views and
  172 checks each, 0 failed, 0 errors, 0 page errors. Overlay `tests/` 39/39.
- **Hashes.**
  - `content/21-stage3-chain/t3-rate.md`: `18bb1d7584e200e400b5d549dfccf8ec9973d2d248b6a9a17457d316c19a2166`
  - `figures/t3-rate.js`: `72d315efe375670a7944fc6212ca26c4a8a5338740656c0d78681fbc66db663f`
  - `content/21-stage3-chain/t3-edge-parameter.md` (unchanged): `d3521836023285a5171d163a07db072090b8edac8ec74152941f0ee5bb19fd1f`
  - `figures/t3-edge-parameter.js` (unchanged): `29d3b0e2c160ee941980e08765f9334efbb6fba10069557d9e8134f1b4b9ad15`

## Polish (24 November 2026)

- **M3-b N-R1 (`t3-rate`, setting):** the text now says the `tool-arrows` form $\langle e',n\rangle\ge-\|e'\|$ is
  applied to $e'=-e$ (same length $\epsilon_B$), because this page's error term is $\langle-e,n\rangle$.
- **R3-b N4 (`t3-edge-parameter`, EP8 paragraph):** a plain gloss of "real-analytic" is added (equal near every
  point to its Taylor series, a convergent power series; polynomials, $e^\theta$, $\sin\theta$ and $1/\theta$ for
  $\theta>0$ are examples). The isolated-zeros property is labelled "a standard fact, not proved here", and "at most
  a few directions" is marked "not shown here".
- **Checks:** build (Windows Python) clean, "22 written"; quick browser rerun (390 px, light; 4 views, 86 checks
  each) in Chrome 158.0.8127.38 and Edge 158.0.4370.33: 0 failed, 0 errors, 0 page errors. Figures unchanged.
- **Hashes:**
  - `content/21-stage3-chain/t3-rate.md`: `1512f373206beb1b728505c6da51fc0982e992548bad4089513eab2dfd867cc7`
  - `content/21-stage3-chain/t3-edge-parameter.md`: `51ef66dcbbe314b97ed93a715f51d13cc13c62ccdfc8f60b926e0896e3f79472`
  - `figures/t3-rate.js` (unchanged): `72d315efe375670a7944fc6212ca26c4a8a5338740656c0d78681fbc66db663f`
  - `figures/t3-edge-parameter.js` (unchanged): `29d3b0e2c160ee941980e08765f9334efbb6fba10069557d9e8134f1b4b9ad15`

## Polish 2 (24 November 2026; W5-S, M5)

- **E5's start law (`t3-rate`, E5 paragraph):** no longer "Gaussian". The text now says: a one-dimensional start $x=\pm\varsigma$, with an
  equally likely sign and a Rayleigh radius (`examples.collinear`: `directions.sign()` and `radial.rayleigh(1)`),
  so not a one-dimensional Gaussian.
- **Empty band (`t3-rate`):** a new Assumptions bullet says that with no training condition within $w$ of $h$ the
  band law $q_{\rm tar}$ (and $b$, $M_\lambda$, $\epsilon_B$, the bound) is undefined, the corollary says nothing,
  and the engine falls back to $q_{\rm base}$ (so $D_1=D_0$, no turn); 28 of 1,536 search candidates. The Card
  says the same. The search bullet now reads "577 of the 1,278 candidates with a nonempty band and
  $M_\lambda\le\epsilon_B$ … (28 had an empty band)", which matches `t3-limits`.
- **Checks:** build clean ("22 written"). Quick browser recheck in Chrome and Edge: 86 checks each, 0 failed, 0 page
  errors.
- **Hash:** `content/21-stage3-chain/t3-rate.md` `13a8fdad77645494f946c7b71bfac70c5006fbad1ad52292b6b095e2fc87ce1a`
  (other files unchanged).
