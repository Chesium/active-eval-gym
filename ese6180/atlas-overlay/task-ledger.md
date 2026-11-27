# Task ledger

Coordinator-owned. One row per assignment. Writers and reviewers are distinct agents, and a writer never
accepts their own slice.

| ID | Role | Owned files | Inputs (hashes/revision) | Status | Report | Blocks |
|---|---|---|---|---|---|---|
| W1-A | Auditor A (math, independent) | `audit/links-1-4.md`, `audit/checks/a/` | `overlay.toml` source hashes, 2026-11-23 | **done**: 0 critical, 4 moderate (F2 $f_J(h)>0$; F3 band (ii) setting; F4 edge form re-proved; plus the F1 sign gloss); dispositions in the route contract | `audit/links-1-4.md` | — |
| W1-B | Auditor B (math, independent) | `audit/links-5-7.md`, `audit/checks/b/` | same | **done**: 0 critical; moderate B1 notation (resolved by route-contract notation), B2 constants at $s_{\max}$, B3 evidence numbers, B4 numerical vs. rigorous $s_\star$; dispositions in the route contract; findings B2/B4 relayed to W1-E | `audit/links-5-7.md` | — |
| W1-M | Mechanism engineer | RL Atlas `build.py` (overlay hunks), `app/js/map.js` (if needed), `tests/course-pack/overlay/`, overlay tests, `docs/course-packs.md` (overlay section), `course/ese6180/course.toml` (overlay line) | RL Atlas `753c829` plus uncommitted M17 (backup patch in the session scratchpad) | **done 2026-11-23**: course build reads the overlay; 98/98 tests; public `app/*.js` byte-identical; `rl_atlas.html` changed only by `map.js` (ribbon); Chrome/Edge checks in `browser-check-results/overlay/` | final message (summarized in the coordinator log) | — |
| W1-E | Engine engineer | `lab/coverage.js`, `lab/API.md`, `tests/`, `tools/`, `examples/` | same source hashes | **done**: 30/30 tests (rerun by the coordinator); parity with `quadratic_model` at 7.5e-16; 1.6–3.4 ms per slider update; E1/E1c pinned, with the post-hoc E1c search amendment disclosed in `pinned.json`; $s_\star$ labelled numerical | `lab/API.md`, `examples/pinned.json` | — |
| W2-T1 | Writer (toolbox, algebra) | `content/20-proof-toolbox/tool-arrows.md`, `tool-matrix-gradient.md`, `figures/tool-arrows.js`, `figures/tool-matrix-gradient.js` | route contract draft 1; `css/stage3.css` | running | `review/handoffs/W2-T1.md` | `t3-turn`, `t3-rate` |
| W2-T2 | Writer (toolbox, probability/calculus) | `content/20-proof-toolbox/tool-probability.md`, `tool-polar.md`, `tool-integrals.md`, `figures/tool-probability.js`, `tool-polar.js`, `tool-integrals.js` | same | **done**: clean build; Chrome/Edge 24 views each, 0 KaTeX/page errors; Monte Carlo check recorded; the Heine–Cantor request was relayed to W3-T3; its routes and notation requests are in `routes.toml` and `notation.toml` | `review/handoffs/W2-T2.md` | — |
| W3-T3 | Writer (toolbox, analysis/matrices) | `content/20-proof-toolbox/tool-coarea.md`, `tool-taylor.md`, `tool-matrix-order.md`, `tool-compactness.md`, `figures/tool-coarea.js`, `tool-taylor.js`, `tool-matrix-order.js` | route contract with the link 1–4 dispositions | **done**: clean build; Chrome 32 views, 0 errors; Heine–Cantor added; corrected the plan on $s_\star$ cancellation and on φ blow-up; `data-mode` clash → CONTRACT | `review/handoffs/W3-T3.md` | `t3-edge-parameter`, `t3-intervals`, `t3-radius` |
| W2-P1 | Writer (pilot: setting, acceptance) | `content/19-stage3-question/t3-setting.md`, `t3-acceptance.md`, `figures/t3-setting.js`, `figures/t3-acceptance.js` | route contract with both audits and the pinned values; engine `lab/API.md` | running | `review/handoffs/W2-P1.md` | `t3-arms`, story |
| W2-P2 | Writer (pilot: turn, edge) | `content/21-stage3-chain/t3-turn.md`, `t3-edge.md`, `figures/t3-turn.js`, `figures/t3-edge.js` | same | running | `review/handoffs/W2-P2.md` | `t3-rate`, `t3-band` |
| R1 | Beginner reviewer (toolbox; independent of every writer) | `review/beginner-toolbox.md` | toolbox file hashes at review time | running | `review/beginner-toolbox.md` | Toolbox acceptance |
| W4-I | Writer (`t3-intervals`) | `content/21-stage3-chain/t3-intervals.md`, `figures/t3-intervals.js` | route contract with both audits and the toolbox corrections; engine | running | `review/handoffs/W4-I.md` | `t3-radius` |
| W2-T1 result | — | — | — | **done** (after resuming from the usage limit): clean build; 98/98; Chrome/Edge 16 views each, 40 figure checks; issues dispositioned (scoped $\varphi$/$c$; integral averaging lemma for `t3-band`; `-ink` tokens confirmed in `css/stage3.css`) | `review/handoffs/W2-T1.md` | — |
| C-0 | Coordinator | `overlay.toml`, `CONTRACT.md`, `route-contract.md`, `task-ledger.md`, `routes.toml`, `notation.toml` | — | route contract draft 1 done | — | — |

| W2-P1 result | — | — | — | **done** (after resuming): clean build; 98/98 + 30/30; Chrome/Edge 16 views, 46/46 figure checks against the engine; notation patch $c(\theta)\to C_\theta$ requested | `review/handoffs/W2-P1.md` | — |
| R1 result | — | — | — | **done**: 9 toolbox stations; 0 critical, about 17 moderate; patch round 1 sent to W2-T1, W2-T2 and W3-T3 | `review/beginner-toolbox.md` | Toolbox acceptance after the patches and a recheck |

| W2-P2 result | — | — | — | **done**: clean build; 98/98 + 30/30; Chrome/Edge, figure readouts match the engine to 1e-12; F1/F5/F2/F9 taught; route and notation fixes applied by the coordinator | `review/handoffs/W2-P2.md` | — |
| W2-T1 patch 1 | — | — | — | **done**: all R1 findings on `tool-arrows`/`tool-matrix-gradient` fixed (A1: integral averaging lemma proved); hats typeset with KaTeX; 58/58 figure checks. Its open round-0 items: `data-mode` (figure workaround in CONTRACT), equation-number overlap (integration item), `-ink` tokens (confirmed in `css/stage3.css`) | `review/handoffs/W2-T1.md` | — |
| W2-T2 patch 1 | — | — | — | **done**: P1–P8, Po1–Po9, I1–I7, A1, X1 fixed; smallest label now 12.2 px at 390 px; 20/20 figure checks. G1 decided: §4 becomes the scalar chain-rule example with a pointer to `t3-edge` (small follow-up sent) | `review/handoffs/W2-T2.md` | — |
| W4-I result | — | — | — | **done**: `t3-intervals` + `interval-recursion`, `certificate-ellipses`; 94 numeric comparisons with the engine; truth inside the bracket in every checked state; new E1-only evidence (signed bracket keeps 94% of the advantage at $s_{\max}$, against about 25% for an absolute envelope). It found the engine `loewner.ok` tolerance bug, sent to W1-E round 2 | `review/handoffs/W4-I.md` | Reviews pending |
| W1-E r2 | Engine (round 2) | `lab/coverage.js`, `lab/API.md`, `tests/`, `examples/REPRODUCED.md` | — | **done**: relative Loewner tolerance (430 false failures → 0, regression test over 1,000+ steps); `C.examples.collinear` (E5); `examples/REPRODUCED.md` (engine d4044216…, all 34 pinned values bit-identical); 32/32 tests | final message | — |
| W4-R | Writer (`t3-radius`) | `content/21-stage3-chain/t3-radius.md`, `figures/t3-radius.js` | route contract (B2–B4, toolbox corrections, corrected shares); `t3-intervals`; engine | running | `review/handoffs/W4-R.md` | `t3-structural` |
| W3-T3 patch 1 | — | — | — | **done**: C1, M1, M2, K1, K2, T1, T2 and X1 fixed (labels 12–13 px at 390 px); the generic Ξ/χ/Δ kept in the quadratic section by coordinator decision | `review/handoffs/W3-T3.md` | — |
| R1-b | Beginner recheck (toolbox patches) | append to `review/beginner-toolbox.md` | patched hashes | **done**: 61/65 resolved, 4 partly, 0 unresolved; new moderate N1 (wrong derivative in `tool-compactness` Ex. 2) → W3-T3 round 2; G1 and X2 → W2-T1 round 2 | `review/beginner-toolbox.md` | Toolbox acceptance |
| M2 | Mathematical reviewer (toolbox; independent) | `review/math-toolbox.md` | toolbox hashes at review time | **done**: 0 critical open, 5 moderate (I1 edge-form argument contradicts F4; I2 swap hypothesis; I3 dominated convergence form; C1 $C^1$ missing; P1 grid limit), 20 minor; about 70 numbers recomputed; patch round 3 sent to all three toolbox writers; route label fixed by the coordinator | `review/math-toolbox.md` | Toolbox acceptance |
| W2-P1 patch 1 | — | — | — | **done**: all must-fix and minor findings fixed (degree argument for "not quadratic"; Stage 2 guard self-contained with complex eigenvalues; edge terms; radius-0.5 disk); A5 decided ($\lambda$ subscripted = eigenvalue; $\rho_{\rm ret}$), small follow-up running | `review/handoffs/W2-P1.md` | — |
| W2-P2 patch 1 | — | — | — | **done**: T-1 fixed and measured perpendicular in the browser; λ* = 0.5945; exercise reproducible; E1c disclosed; $D_0$, $b$, $D_1$ printed; edge terms aligned; E5 via `C.examples.collinear`; 32/32 | `review/handoffs/W2-P2.md` | — |
| R2-b / M1-b | Pilot rechecks (beginner, math) | append to `review/beginner-pilot.md` / `review/math-pilot.md` | patched hashes | M1-b **done**: 15/15 resolved; T-1 measured (shadow = $M_\lambda$ within 0.1 px, perpendicular); new N-1 moderate (degree claim needs $R\ne0$) → W2-P1, N-2 → W2-P1, N-3 → W2-P2. R2-b **done**: all 5 moderate resolved; reader task 2 doable from the figure; 22/24 minor resolved; new minor N2–N7 (all `t3-acceptance` and its figures, plus `cov-setting`) → W2-P1 round 2 | — | Pilot acceptance → author reads the pilot |
| (superseded) | Pilot writers | own files | R2 + M1 reports | see the rows above (fix the critical `turn-mixer` shadow, the moderate findings, number mismatches, edge terminology) | own handoffs | Pilot acceptance |
| W3-A | Writer (`t3-arms`, `t3-band`) | `content/19-stage3-question/t3-arms.md`, `content/21-stage3-chain/t3-band.md`, `figures/t3-band.js`, optional `figures/t3-arms.js` | route contract; the pilot reviews' lessons | running | `review/handoffs/W3-A.md` | `t3-rate` |
| W3-B | Writer (`t3-rate`, `t3-edge-parameter`) | `content/21-stage3-chain/t3-rate.md`, `t3-edge-parameter.md`, `figures/t3-rate.js`, `figures/t3-edge-parameter.js` | same | running | `review/handoffs/W3-B.md` | `t3-structural` |
| Toolbox round 2 | W3-T3 / W2-T1 / W2-T2 | own files | Recheck 1 | W3-T3 **done** (N1 fixed: $\zeta'=(1+5\theta)/(4\zeta)$); W2-T1 running (G1/N2, X2/N6); W2-T2 running (N3, N4, N5, N7) | own handoffs | Toolbox acceptance (with M2) |
| R2 | Beginner reviewer (pilot; distinct from R1 and every writer) | `review/beginner-pilot.md` | pilot hashes at review time | **done**: reader tasks 2–4 done (task 2 only with the text: `turn-mixer` doesn't print $b$, $D_0$); 0 critical, 5 moderate, 24 minor; the E1 share was corrected to 1.1% (0.2% is E1c) | `review/beginner-pilot.md` | Pilot acceptance |
| M1 | Mathematical reviewer (pilot; distinct from the auditors and every writer) | `review/math-pilot.md` | same | **done**: 1 critical (the `turn-mixer` shadow drawn at $M_\lambda/\|\text{turn}\|$), 14 minor, 2 number mismatches, about 180 numbers recomputed; the pilot patch round was sent to W2-P1 and W2-P2 | `review/math-pilot.md` | Pilot acceptance |

**Engine hash note.** `examples/pinned.json` records the engine sha256 `6cb32f…` that generated the search. The
engine then changed (B2/B4 fold-ins, field renames) to `c522fd…`. `tests/pinned` still reproduces every pinned
value, and the search record stays as the historical generator record.

- 2026-11-24: W3-T3 round 3 **done**: C1–C4 (`tool-coarea` states all three F4 hypotheses), MO1–MO2, K2–K3 and Q1 (`quadratic-root` shaded at Ξ=0, χ<0); 32 views pass on the shared build.

- 2026-11-24: W2-T2 round 3 **done**: I1, I2, I3, P1 and 9 minor fixed; 24 views and 20/20 figure checks; `t3-edge` Move 4 wording sent to W2-P2.

- 2026-11-24: W2-P1 round 2 **done**: N-1 (degree claim with conditions), N-2, and R2 N2–N7 fixed; 16 views and 46 figure checks in Chrome and Edge. The pilot setting and acceptance stations are complete.

- 2026-11-24: W2-T1 round 3 **done**: A1, G1 and G2 fixed; 98/98; 58/58 figure checks in Chrome and Edge. **All three toolbox patch rounds are closed.** The route-contract note on the integral averaging lemma is updated.

- 2026-11-24: W2-P2 round 2 **done**: N-3 (full differentiability definition), Move 4 aligned with `tool-integrals`, theorem heading "acceptance edge". **The pilot (`t3-setting`, `t3-acceptance`, `t3-turn`, `t3-edge`) passed the beginner and math rechecks and all patch rounds. It is ready for the author to read (Phase 2 gate).**

- 2026-11-24: W3-B **done**: `t3-rate` and `t3-edge-parameter` with `rate-bound` and `edge-parameter`; 172 figure checks in Chrome and Edge; new scoped evidence (the bound is a median 47% of the truth over 230 candidates; E1 violates the report's [Edge regular] in 120 of 128 directions); notation entries added by the coordinator; `p`→ρ note sent to W3-A. **M3** (math review of `t3-intervals`, `t3-rate`, `t3-edge-parameter`, including a second check of the F4 proof) started.
- Integration item: an `examples.flatStretch()` engine builder, if `t3-limits` reuses the flat-stretch non-example.

- 2026-11-24: W4-R **done**: `t3-radius` with `phi-ray` and `radius-race`; 622 numbers per browser match the engine; bounds below the truth at 288 step lengths. **Found that the engine's $s_{\max}$ checks admissibility only at quadrature nodes** (E1c's continuous-law guarantee is about 7% shorter) → W1-E round 3; caveat recorded in the route contract; M3 told. The `quadratic-root` E1 mode was requested from W3-T3 (round 4). **After the engine correction, update the $s_{\max}$-dependent text numbers in `t3-radius` and `t3-intervals`.**

- 2026-11-24: W3-A **done**: `t3-arms` and `t3-band` with `band-grid`, `ramp`, `band-slices`; checks pass in Chrome and Edge. The coordinator split the ε_B symbol entry (→ `t3-band`), added `tool-probability → t3-arms`, and fixed the generic law as π (W2-T2 round 4 sent; band-edge convention added to W1-E round 3). **All chain stations except the destination are written.**
- 2026-11-24 started:
  - **R3:** beginner review of `t3-arms`, `t3-band`, `t3-rate`, `t3-edge-parameter`, `t3-intervals`, `t3-radius` → `review/beginner-wave34.md`;
  - **M4:** math review of `t3-arms`, `t3-band`, `t3-radius` → `review/math-wave34b.md`;
  - **W5-S:** `t3-structural` and `t3-limits`, with `failure-gallery` and `targeting-odds`;
  - **W5-Q:** the `t3-question` story with the `coverage` scene.
  
  Still running: M3 (`math-wave34a`), W1-E round 3 ($s_{\max}$ over all θ; band edge), W3-T3 round 4 (`quadratic-root` E1 mode), W2-T2 round 4 (π). Remaining after these: `t3-grid-certificates` (optional), reviews of W5-S and W5-Q, the $s_{\max}$ text updates, integration (Phase 6).

- 2026-11-24: W3-T3 round 4 **done**: `{{quadratic-root e1}}` reads Δ, χ₂, Ξ₃ live from the engine. W2-T2 round 4 **done** (generic law π). **For W4-R's next round:** embed `{{quadratic-root e1}}` in `t3-radius`, together with the $s_{\max}$ text updates once W1-E round 3 lands.

- 2026-11-24: W1-E round 3 **done**: $s_{\max}$ over all of Θ (E1 0.3085, E1c 0.0585 binding; $s_\star$ 0.2864 / 0.2856); closed band edges consistent; 36/36 tests; `REPRODUCED.md` has the correction. The route-contract table is updated. Round 2 sent to W4-R (`t3-radius` numbers, plus `{{quadratic-root e1}}`) and W4-I (`t3-intervals` numbers). W5-S and W5-Q told. Only `t3-radius` and `t3-intervals` quoted the old values.

- 2026-11-24: M3 **done**: 0 critical; 1 moderate (EP1: the edge form needs continuous ρ, and F4's report text says "measurable", which is wrong; correction added to `audit/README.md`); minor: `t3-edge-parameter` 10, `t3-rate` 3, `t3-intervals` 8. **F4 proof independently verified under continuous ρ.** The `t3-intervals` minors were added to W4-I round 2. The W3-B patch waits for R3, so both reviews go out together.

- 2026-11-24: W4-I round 2 **done**: $s_{\max}$ numbers corrected (94.6% / 27.2% confirmed); all 8 M3 minors fixed; `constants()` cached; 98/98 and 39/39 tests; browser check clean. Still awaits R3's beginner findings.

- 2026-11-24: M4 **done**: 0 critical. `t3-radius` has 3 moderate (R1 stale $s_{\max}$ numbers, R2 the "numerical vs rigorous" text describes the old engine, R3 the `phi-ray` binding ray searched nodes only; all from the correction) and 5 minor → added to W4-R round 2; recheck needed after it. `t3-arms` 3 minor and `t3-band` 5 minor → batch with R3 for W3-A. Verified: the 380-family audit result, B2/B5/B7–B10, χ₂ exactness, $\Delta\dot c>0\Rightarrow f_J(h)>0$, and that `radius-race` plots exactly the theorem's bounds.

- 2026-11-24: W4-R round 2 **done**: corrected $s_{\max}$ numbers; rigour section describes the dense check; `phi-ray` shows the true binding ray (θ = 0.5); `{{quadratic-root e1}}` embedded; R1–R8 resolved → **M4-b recheck** started. Coordinator error found and fixed: the correction note meant for W5-S had gone to M4; it has been resent to W5-S. Agent map: R3 = acdcc6c…, M4 = a02b468…, W5-S = ab6c0fb…, W5-Q = a6a02c9….

- 2026-11-24: R3 **done**: reader tasks 5–7 done without help; all 37 exercises solved; every result's form predictable from its "why" section. 2 moderate: the station order (band before edge; **fixed by the coordinator** in `overlay.toml`: turn → edge → edge-parameter → band → rate → intervals → radius → structural) and the scope of `t3-intervals`' 94.6% claim. Patch rounds sent: W3-A (M4 + R3), W3-B (M3 + R3, including EP1), W4-I round 3, W4-R round 3. Build green with 22 stations written.

- 2026-11-24: M4-b **done**: `t3-radius` R1–R8 resolved; no critical or moderate left. New minor: N1 (digit slips) and N3 → W4-R round 3; N2 (`quadratic-root e1` shades past $s_{\max}$) → W3-T3 round 5. `t3-band` changed after M4 reviewed it; its W3-A patch round is in progress, and the math recheck of `t3-band` stays pending.

- 2026-11-24: W3-A patch 1 **done**: all 19 findings fixed (M4 8, R3 9 plus letters); Step 13 recalls `tool-arrows`; flow adjusted to the new order; 39/39; Chrome/Edge 23/23. W3-T3 round 5 **done** (`quadratic-root e1` shades to $\min(s_{\max},s_\star)$). **Rechecks pending:** once W3-B, W4-I and W4-R land, run the R3 and M3/M4 rechecks for the whole wave together.

- 2026-11-24: W3-B patch 1 **done** (EP1: continuous ρ required; all M3 and R3 minors) → round 2 (unit turn $e\to n$; scoped $e$, $n$, $\beta$ added to the contract). W3-T3 round 6 (Sard qualifier) sent. W4-I round 3 **done**: 94.6% scoped to E1, one gain, one step; new seeded evidence: the advantage is positive in 10 of 20 families, the signed bracket certifies 3 and the absolute envelope 0; the selection sentence matches `pinned.json`.

- W3-T3 round 6 **done** (Sard qualified). W4-R round 3 **done**: R3 minors, letters and M4-b N1/N3; 714 engine comparisons, 0 failures; bounds below the truth.

- W5-S **done**: `t3-structural` (headline stated twice, composition proof with the parent radius, chain map, E1/E1c from the corrected engine, all eight reader tasks) and `t3-limits` (seven-panel `failure-gallery`, `targeting-odds` over seeds 20261124–20261223: 27% meet $M_\lambda>\epsilon_B$, 70% have $\dot c_1>\dot c_0$; the three-way dictionary); 98/98 and 39/39 (new `tests/limits-odds.test.js`); 302 numbers per browser match. Keep `t3-structural` as the prerequisite of `t3-limits`, since limits are read after the headline.

- W5-Q **done**: the `t3-question` story (36 story views per browser; 37 numbers match the corrected engine); it honestly notes that E1's guarantee covers 29% of the true advantage, because E1 was ranked by that ratio, against 0.255% for E1c. **All 23 stations except the optional `t3-grid-certificates` are written.**
- Started: **R4** (beginner review of `t3-question`, `t3-structural`, `t3-limits`, including all eight reader tasks) → `review/beginner-destination.md`; **M5** (math review of the same) → `review/math-destination.md`.
- Integration items:
  - `build.py` does not validate the overlay `[story] scene` name (a typo fails only at runtime);
  - the `t3-chain` figure lives in `scenes/coverage.js` and could move to `figures/`;
  - on phones, story steps 1, 2, 3 and 6 mention panels that are not visible.

- W3-B round 2 **done** (unit turn $n$, error $e=\bar g_h-b$; 172 checks each). **All wave 3–4 patch rounds are closed.** Rechecks started: R3-b (all six, beginner), M3-b (`t3-rate`, `t3-edge-parameter`, `t3-intervals`), M4-c (`t3-arms`, `t3-band`, plus the `t3-radius` round-3 delta).

- M4-c **done**: `t3-arms`, `t3-band` and `t3-radius` have no critical or moderate findings left; new cosmetic N4 (`t3-band` "within 5×10⁻⁵" should be 5.23×10⁻⁵) → final polish batch for W3-A.

- M3-b **done**: all 23 earlier findings resolved (EP1 included); every number matches the corrected engine; W4-I's 20-family claim reproduced independently. No critical or moderate findings left. New minor: N-I1 (`t3-intervals`: the turn is zero in 4 of 20 families, so "larger in all 20" compares bounds on zero) → W4-I; N-R1 (`t3-rate` line 39: the bound is applied to −e) → W3-B. Both go in the final polish batch.

- R3-b **done**: both moderate findings resolved (Next order; 94.6% scope); 31/32 minor resolved; no figure problems left. New minor N1–N4. **Final polish batch sent:** W3-A (M4-c N4, R3-b N1), W3-B (N-R1, R3-b N4), W4-I (N-I1, R3-b N2 $e_i\to\bar z_i$, I4), W4-R (N2 cross-reference), W2-P2 (N3 forward reference). **The six chain stations of waves 3–4 pass the beginner and math gates pending this polish.**

- **Final polish batch done**: W3-A, W3-B, W4-I, W4-R, W2-P2. The bracket symbol is $\bar z_i$ in both `t3-intervals` and `t3-radius` (no $e_i$ left). Build green with 22 stations written. **The toolbox, the pilot and the wave 3–4 chain have passed all review gates.** Pending: R4 and M5 on `t3-question`, `t3-structural`, `t3-limits`; then `t3-grid-certificates` (optional) and Phase 6.

- R4 **done**: **all eight reader tasks completed with the walkthrough's own help; none blocked.** 0 critical, 5 moderate (wording or layout): Q-M1 $s_{\max}$ undefined in the story; Q-M2 step 7 hides the ε_B disk on phones; Q-M3 the status overclaims "every link has a proof in the notes" (B14); S-M1 task 1's answer key mismatches what the lessons teach; L-M1 reversal treated two ways (ruling now in the route contract). The combined patch for W5-Q and W5-S waits for M5.

- M5 **done**: 0 critical; the corollary's proof, including the parent comparison, verified by hand; every number reproduces; 2 moderate in `t3-limits` (L-1: the fixed-radius smoothness claim is false; L-2: reversal $M_\lambda=\|b\|$, not 0). Combined patch round 1 (R4 + M5) sent to W5-S and W5-Q.

- Phase 6 started: W1-M integration round (public equation-tag overlap at 390 px, plus a check; Card "1. •" lists; overlay story-scene validation via `scenes = [...]` in `overlay.toml`).

- W5-Q patch 1 **done**: Q-M1 ($s_{\max}$ defined at step 8), Q-M2 (on phones each step cycles its panels), Q-M3 (status precise: the parent comparison is stated without proof in the notes), all minors; new `tests/story-numbers.test.js` (32 values); 42/42 + 98/98; 56 step views each in Chrome and Edge. Open minor: step 1's "on a narrow screen" sentence shows at every width.

- W5-S patch 1 **done**: S-M1, L-1, L-M1/L-2 and all minors; 302 numbers per browser match. Rechecks started: R4-b and M5-b. Small polish sent: W4-R (`radius-race` label collisions at 390 px), W3-B (E5 starts wording; empty-band note). The report point (recorded studies are not the fixed-reset case) was added to `audit/README.md`.

- M5-b **done**: all 26 findings resolved (L-1, L-2 included); 42/42 tests; both new tests meaningful. 5 new minor (`t3-limits`: edge-form hypotheses misnamed, E5 described as "same direction", 0.350→0 counterexample not fingerprinted; `t3-question`: step 8 says bounds fail past $s_{\max}$, though the brackets hold for any step; the headline box lacks S-3's condition) → final polish for W5-S/W5-Q after R4-b. Route-contract E4 gloss corrected (E4 is the degenerate limit with $D_0=0$, not a reversal). W3-B polish (E5 starts, empty band) **done**.

- R4-b **done**: all 5 moderate resolved; **the walkthrough delivers plan §0's destination** (task 1 gradeable, task 7 without confusion, phone panels reachable). 22 minor resolved; L-m5 partly; S-m8 deferred to W4-R. New minor N1 (gallery panel 3 names an outcome, not a hypothesis), N3, N4, N5. Final polish sent to W5-S and W5-Q (combined with M5-b's minors).

- W5-Q polish **done**: all six items (step 8 precise about $s_{\max}$; the headline condition; the step-1 sentence; the `t3-chain` edge→radius arrow; phone auto-advance slowed to 10 s); 42/42; 0 failures in Chrome and Edge.

- W1-M integration round **done** (public RL Atlas):
  - equation numbers that collide move to their own line (26 public desktop equations affected, all previously overlapping or nearly touching; the rest pixel-identical);
  - Card ordered lists show numbers only;
  - `build.py` validates overlay story scenes against `scenes = [...]`, with fixture tests;
  - `tools/guarantees-check.js` asserts no equation overlap;
  - 98/98; Chrome/Edge: no overlaps on 96 public and 18 overlay Textbooks.
  
  `scenes` is documented in CONTRACT.md. **Public files changed:** `app/js/math.js`, `app/css/page.css`, `build.py`, `tests/overlay_check.py`, `tools/guarantees-check.js`, `docs/course-packs.md`.

- W4-R `radius-race` labels **done**; W5-S polish **done** (43/43). N3 was already consistent in `t3-question`. **All authoring and review is complete; no critical or moderate findings remain anywhere.** The coordinator added a generic, research-free M18 entry to RL Atlas `PLAN.md` (overlay mechanism and shared CSS fixes). **F1** final acceptance sweep started → `review/acceptance.md`. Optional `t3-grid-certificates`: not written; ask the author.

- F1 **done** (`review/acceptance.md`): tests, public isolation (byte-identical; 0 overlay strings), git status, course build, numbers (14/14) and evidence (91 sources pending) all pass; the browser sweep passes except 3 minor failures: F-1 SVG text < 11 px at 390 px in 11 figures (worst 7.62 px); F-2 the `t3-radius` and `t3-rate` Cards lack disclosures; F-3 one `t3-band` display cut off at 390 px. **I1** (integration editor, temporary ownership of these edits) started.

- I1 **done**: F-1 (every overlay SVG text ≥ 11 px at 390 px, measured the sweep's way; desktop main labels unchanged), F-2 (disclosures added to both Cards) and F-3 (the `t3-band` display split into an `aligned` two-liner) fixed; 98/98 and 43/43; the rerun on the 13 affected stations is clean. **The walkthrough is complete: 22 of 23 stations, every review gate passed, acceptance recorded.** Open: the optional `t3-grid-certificates` (author's decision), commits (author), report revisions (author; see `audit/README.md`).

## Resumed after the usage limit

All five stopped agents (W3-B, W4-R, W3-T3, W5-S, W5-Q) were resumed with their next steps.

## Stopped at the usage limit (2026-11-24)

The shared build is **green** (22 of 23 stations written). Every agent is stopped. Resume each by sending it a
message:

| Agent | Assignment | State |
|---|---|---|
| a5bdbc3 (W3-B) | Round 2: unit turn $e\to n$ in `t3-rate` | Failed at the limit, just starting its edits |
| a6aa937 (W4-R) | Round 3 (R3 minors, M4-b N1/N3) | Edits done; was running the full Chrome/Edge checks |
| ae2df09 (W3-T3) | Round 6: Sard qualifier in `tool-coarea` | Just started |
| ab6c0fb (W5-S) | `t3-structural`, `t3-limits` | Written (in the build); was running tests and checks; no handoff yet |
| a6a02c9 (W5-Q) | `t3-question` story and scene | Written (in the build); was fixing label placements; no handoff yet |

**Still to do after these:**
- reviews of `t3-structural`, `t3-limits` and `t3-question`;
- rechecks of the wave 3–4 patches (beginner and math);
- `t3-grid-certificates` (optional);
- Phase 6 integration: the public equation-number and Card-list CSS fixes, a final cross-station notation pass, and a full browser sweep.

## Resumed (2026-11-24)

The coordinator fixed the `t3-rate.md` build break (`[Regular](iii)` became plain text); the shared build is green
again, with 18 stations written. All eight paused agents were resumed with their next steps, as in the table below.

## Paused by the author (2026-11-23)

All agents were stopped on request. Each keeps its transcript and can be resumed with a message. State at the pause:

| Assignment | State at pause | To finish |
|---|---|---|
| W3-B (`t3-rate`, `t3-edge-parameter`) | Drafting. **`t3-rate.md` breaks the shared build**: `[Regular](iii)` is read as a Markdown link. The writer was fixing it | Fix the link first, then finish both stations, figures, checks and handoff |
| W4-R (`t3-radius`) | Station and figures written; its files build cleanly (checked on a scratch copy) | Browser check script, checks, handoff |
| W3-A (`t3-arms`, `t3-band`) | `t3-arms` drafted; `t3-band` not started | `t3-band`, figures, checks, handoff |
| W2-P1 round 2 (N-1 degree claim, N-2 to N-7 minor) | Edits in; verification build blocked by W3-B | Verify, handoff note |
| W2-P2 round 2 (N-3 differentiability definition) | In progress; state unknown | Finish, verify, handoff note |
| W2-T1 / W2-T2 / W3-T3 round 3 (toolbox math review) | Edits in; W3-T3's checks passed on a temporary build; shared-build verification blocked | Verify, handoff notes |
| Not yet started | `t3-structural`, `t3-limits`, `t3-question` story and scene, `t3-grid-certificates`, reviews of waves 3 and 4, integration (Phase 6) | — |

The last good course build, `C:\C\rl_atlas\course\ese6180\rl_atlas-ese6180.html`, predates the build break. A
failed build writes nothing, so that file is still readable.

## Integration items (Phase 6)

- **Equation numbers on phones.** Numbered display equations overlap their "(n)" at 390 px, and no existing check
  catches it (W2-T1). This is a public RL Atlas CSS issue. Fix it in shared CSS and add a check, as a separate
  public change.
- **Card lists.** The public Card style renders numbered lists as "1. •" (W2-P2). Public CSS issue.
- **Engine: no-turn builder.** Add an E5 (collinear-gradient, no-turn) builder to `lab/coverage.js`, so
  `turn-mixer` and `t3-limits` share it. W2-P2 builds E5 inside its figure for now.
- **Textbook citations.** The toolbox's textbook citations (Rudin, Evans–Gariepy, Horn–Johnson) are not checked
  against copies, and Berge's theorem has no source. Keep them `pending` (W3-T3).

## Planned waves

- **Wave 2 (pilot).** Starts after the audits and the engine land.
  - Writer P1: `t3-setting`, `t3-acceptance`, `tool-arrows`.
  - Writer P2: `t3-turn`, `t3-edge`.
  - Figure developer: `cov-setting`, `ray-cost`, `three-boundaries`, `turn-mixer`, `polarization`, `edge-sweep`.
  - Then a beginner reviewer and a mathematical reviewer, as distinct agents.
  - Then the author reads the pilot.
- **Wave 3.** The remaining toolbox; `t3-arms`, `t3-band`, `t3-rate`, `t3-edge-parameter`.
- **Wave 4.** `t3-intervals`, `t3-radius`, `t3-structural`, `t3-limits`, `t3-grid-certificates`.
- **Wave 5.** Story and scene, routes, `targeting-odds`, integration and browser checks.
