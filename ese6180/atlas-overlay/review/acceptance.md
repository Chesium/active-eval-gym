# Acceptance record F1: final sweep of the Stage 3 overlay

**Checker.** F1, integration checker (final acceptance sweep), an agent. I wrote no lesson, figure, engine, mechanism
or review, and I edited none. This file and the scripts in `C:\C\rl_atlas\browser-check-results\overlay\final\` are
the only files I wrote. No git operation was run in either repository, apart from `status` and `diff`.

**Date.** 2026-11-24, 05:52–06:13 EST.

## Scope: what this record is and is not

- These are **agent checks and agent reviews**. Nothing here is a human study: no person read the walkthrough for this
  record, and the earlier "beginner" reviews (R1–R4) are agents reading *as* the declared reader.
- This is **not a proof check** of the research results. The audits (A, B) and math reviews (M1–M5) are agent reviews;
  every source still says `review = "pending"`, and no station claims "proof-checked".
- This is **not a validation of the report** (`05b_stage3_boundary_targeting.tex`). The report is unchanged, and the
  audit corrections (F1–F13, B1–B14, EP1) still wait for the author.
- What it does establish: the builds, tests, public isolation, browser rendering, the headline numbers against the
  engine, and the evidence labels, at the hashes below.

## Verdict

| Category | Result |
|---|---|
| 1. Tests (RL Atlas `node --test`, overlay `node --test`, Python checks) | **Pass**: 98/98; 43/43; 17 + 4 + 8 Python tests OK |
| 2a. Public build and isolation | **Pass**: `rl_atlas.html` and `app/*.js` byte-identical to the pre-check files; 0 hits for 23 station IDs and 27 figure names |
| 2b. Git status in RL Atlas | **Pass**: only the expected M17, overlay-mechanism and integration files; nothing unexpected |
| 2c. Course build | **Pass**: 0 errors, 0 warnings; overlay summary line below |
| 3. Browser sweep (Chrome 158.0.8127.38, Edge 158.0.4370.33) | **Fail, minor**: 0 KaTeX errors, 0 page or console errors, 0 external requests, no page-level overflow, every figure renders, in 176 + 56 views per browser. **But** SVG text below 11 px at 390 px in 11 figures on 12 stations (F-1), and one display in `t3-band` scrolls inside its box at 390 px (F-3) |
| 3b. Map, route, Symbols, search | **Pass** in both browsers |
| 4. Numbers (14 headline values) | **Pass**: all 14 match the engine and render in the lessons; page engine = Node engine to the last bit printed |
| 5. Evidence integrity | **Pass at station level, with a minor Card gap** (F-2): all 91 sources `pending`; no "proof-checked" claim; every station that shows E1c discloses it in the Textbook, but the `t3-radius` and `t3-rate` Cards quote E1c without the full disclosure |

No critical or moderate failure was found. The three failures are minor (legibility on phones, and Card wording).

## Inputs and hashes

### Overlay (`active-eval-gym/ese6180/atlas-overlay/`)

Hashed before any check and again after the browser sweep (06:11): **identical**. The full list (66 files, `review/`
and `audit/` excluded) is saved as `browser-check-results/overlay/final/overlay-files.sha256`.

- Digest of the 66-line `sha256sum` list: `9ce852586660604038de425ad202d1c0572167a56669b8a9ba050b087d66ebb3`.
- Per folder (sha256 of that folder's lines, first 16 hex): `content` (22 files) `21024ed839f5b3ca`; `figures` (19)
  `17f9a6c21c5d1ef1`; `scenes` (1) `b5836e52eec962ce`; `lab` (2) `3c64b98d801a2e6b`; `css` (1) `8ebc5d2a1a1a8dc6`;
  `examples` (3) `df2a82c047897268`; `tests` (10) `a9d474dad4d7a5cb`; `tools` (2) `3d34a549fd8f4b2d`.
- Engine `lab/coverage.js`: `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b`, the hash recorded in
  `examples/REPRODUCED.md`.
- Manifests: `overlay.toml` `14e73697…`; `routes.toml` `f8fe7baf…`; `notation.toml` `0c263d2d…`; `CONTRACT.md`
  `839efc62…`; `route-contract.md` `b2a234c8…`; `task-ledger.md` `468c125a…`.
- The 13 frozen `[[source]]` files rehash to their recorded values, both in the build log and in my own rehash.

| File | sha256 (prefix) | File | sha256 (prefix) |
|---|---|---|---|
| `content/19-stage3-question/t3-question.md` | `69368de018342f2f` | `figures/t3-acceptance.js` | `cabd3e9d739b62cf` |
| `content/19-stage3-question/t3-setting.md` | `f9d335f62f0090ea` | `figures/t3-arms.js` | `b8ae6023f737cf09` |
| `content/19-stage3-question/t3-acceptance.md` | `bc17741313d6d761` | `figures/t3-band.js` | `3ef8e89f0a5fa2a7` |
| `content/19-stage3-question/t3-arms.md` | `71b54a3a23872ad9` | `figures/t3-edge-parameter.js` | `29d3b0e2c160ee94` |
| `content/20-proof-toolbox/tool-arrows.md` | `2e31fbef18cedd1c` | `figures/t3-edge.js` | `99ebad35bd9edeec` |
| `content/20-proof-toolbox/tool-matrix-gradient.md` | `c2b03c8fcb15ac11` | `figures/t3-intervals.js` | `a8adb609dd7f9cbe` |
| `content/20-proof-toolbox/tool-probability.md` | `7637d2f57020d9f1` | `figures/t3-limits.js` | `df27df3a63f9ab88` |
| `content/20-proof-toolbox/tool-polar.md` | `30e371f68ea8d01e` | `figures/t3-radius.js` | `71fe322c279ddcb1` |
| `content/20-proof-toolbox/tool-integrals.md` | `53de4c394deef980` | `figures/t3-rate.js` | `72d315efe375670a` |
| `content/20-proof-toolbox/tool-coarea.md` | `6dfacd99182c8717` | `figures/t3-setting.js` | `127009ec3bce33d4` |
| `content/20-proof-toolbox/tool-taylor.md` | `7876c20f98822962` | `figures/t3-turn.js` | `0df7a07bfe1df6df` |
| `content/20-proof-toolbox/tool-matrix-order.md` | `df4cd2d1230020ac` | `figures/tool-arrows.js` | `daebbc8047e0f774` |
| `content/20-proof-toolbox/tool-compactness.md` | `13d8967fa8a663f5` | `figures/tool-coarea.js` | `f1c1fdf9997bbe86` |
| `content/21-stage3-chain/t3-turn.md` | `c2c2396f6cabc280` | `figures/tool-integrals.js` | `49fcfdb389566037` |
| `content/21-stage3-chain/t3-edge.md` | `639afc7916be1543` | `figures/tool-matrix-gradient.js` | `8d21f93952a343d7` |
| `content/21-stage3-chain/t3-edge-parameter.md` | `51ef66dcbbe314b9` | `figures/tool-matrix-order.js` | `639f1ad31b0700e8` |
| `content/21-stage3-chain/t3-band.md` | `7ea1b87bd45634a6` | `figures/tool-polar.js` | `7b710db2b454253d` |
| `content/21-stage3-chain/t3-rate.md` | `13a8fdad77645494` | `figures/tool-probability.js` | `a1b9cd3e8b548349` |
| `content/21-stage3-chain/t3-intervals.md` | `93dcc2fef32c5b5f` | `figures/tool-taylor.js` | `6c82a5b1753cf084` |
| `content/21-stage3-chain/t3-radius.md` | `99e2dbc62066f8e0` | `scenes/coverage.js` | `5546e173077a2fa4` |
| `content/21-stage3-chain/t3-structural.md` | `e62423da05caf647` | `css/stage3.css` | `988d660b989abaaa` |
| `content/22-stage3-limits/t3-limits.md` | `09779801737d01fe` | `lab/API.md` | `bde5838c5a579f17` |

### RL Atlas (`C:\C\rl_atlas`)

- HEAD `753c829` ("Complete M16 cross-route integration and acceptance"), plus uncommitted work.
- The 30 changed or untracked files plus `app/*.js` were hashed before the checks and again at 06:11: **identical**.
  Digest of that list: `0bced9d91c2b2e7d749717eeaaaf5da158f38e8fa12ea0ef230a4780f21483ab`. The full list is saved as
  `browser-check-results/overlay/final/rl-atlas-files.sha256`.
- Key files: `build.py` `e635580724e860f4…`; `rl_atlas.html` `32f99b003196b857…`; `app/content.js`
  `2daff605155cbcc0…`; `app/js/map.js` `32e6286476d3c0ee…`; `app/js/math.js` `32bec80f96a3eed5…`;
  `app/css/page.css` `78088a2e548f34f7…`; `tests/overlay_check.py` `4f3842c2f8a3bc63…`.
- Course bundle `course/ese6180/rl_atlas-ese6180.html` after my build:
  `0255597d8d74c7b537c189dd86135648f53be32e0bd6699bf16eff089e5aa41a` (16.9 MB). It equals the "bundle under test"
  in W5-S's last handoff entry, so the course build reproduced byte for byte. The browser sweep ran on a copy,
  `final/bundle-under-test.html`, with the same hash.

## Commands and results

All RL Atlas commands ran through Windows PowerShell, so Windows `node` v26.6.0 and Windows `python` 3.12.12
(`C:\Program Files\Inkscape\bin\python.exe`, the first `python` on the PATH, as in every earlier round).

| # | Command | Result |
|---|---|---|
| 1 | `powershell.exe -NoProfile -Command "Set-Location C:\C\rl_atlas; node --test"` | **98 tests, 98 pass**, 0 fail, 0 skipped (26.1 s). Includes "research overlays: course-only merge, collisions, public links and source hashes" |
| 2 | `node --test ese6180/atlas-overlay/tests/` (WSL node v26.5.0, from `active-eval-gym`) | **43 tests, 43 pass** (18.9 s), including `pinned`, `radius`, `limits-odds`, `story-numbers` |
| 3 | `python tests/course_check.py` (Windows) | **Ran 17 tests, OK**, exit 0 |
| 4 | `python tests/routes_check.py` (Windows) | **Ran 4 tests, OK**, exit 0. Its one printed "link needs a known role" line is the expected message of a negative test |
| 5 | `python tests/overlay_check.py` (Windows) | **Ran 8 tests, OK**, exit 0 |
| 6 | `python build.py` (Windows) | `140 stations, 140 written (37 of 37 algorithms, 97 concepts, 6 results), 63 lab preset(s), 0 warning(s)`; `wrote rl_atlas.html (14.7 MB)`; exit 0. `rl_atlas.html` and `app/*.js` byte-identical to before (CRLF kept) |
| 7 | grep of `rl_atlas.html` + `app/*.js` for each overlay ID and figure name | **0 hits**, see "Public isolation" |
| 8 | `git -c safe.directory='*' status --short` and `git diff --stat` in RL Atlas | Listing below; nothing unexpected |
| 9 | `python build.py --course course/ese6180` (Windows), stdout and stderr captured | `overlay stage3 (\\wsl.localhost\U24A\home\chesi\active-eval-gym\ese6180\atlas-overlay): 4 parts, 23 stations (22 written), 21 scripts, 1 styles, 13 sources (0 changed)`; `course ESE6180: 213 links (104 derives, 109 introduces), 41 stations linked, 0 notes, 0 solutions, 0 presets`; `wrote …\rl_atlas-ese6180.html (16.9 MB)`. **0 errors, 0 warnings** |
| 10 | `node final-check.js chrome` and `node final-check.js msedge` (Windows node, in `browser-check-results\overlay\final\`) | 176 station views + 56 story views each; 0 events (page errors, console errors or warnings, external requests); 47 flagged items each, triaged below |
| 11 | `node final-probe.js chrome`, `final-glyph.js`, `final-band.js`, `final-display.js` | Follow-up probes of the flagged items, below |
| 12 | `node numbers-node.js` (WSL) | Engine values for the number spot-checks |
| 13 | Python: parse every station's front matter; rehash the 13 frozen sources; compute the route's required closure from `routes.toml` and `prereqs` | 91 sources, all with `kind`, `locator` and `review = "pending"`; 13/13 sources unchanged; closure of 18 stations |

## Public isolation

- `python build.py` reproduced `rl_atlas.html` and all five `app/*.js` files **byte for byte** (sha256 equal before and
  after the build).
- In `rl_atlas.html` and `app/*.js`, **0 hits** for each of the 23 overlay station IDs (`t3-question` … `t3-grid-certificates`,
  `tool-arrows` … `tool-compactness`).
- **0 hits** for 26 of the 27 overlay figure names: the 26 registered as `demos["…"]` in `figures/*.js`, plus
  `polarization` (`demos.polarization`), plus `t3-chain` in `scenes/coverage.js`. The 27th, `ramp`, occurs 28 times as
  a word, all of it public text: the public lesson `margin-bounds` has a section with id `"ramp"` ("The ramp loss"),
  and "ramp loss" appears in `boffi-lemma-4-1`. There are **0** figure registrations or embeds of `ramp`
  (`demos["ramp"]`, `demos.ramp`, `{{ramp}}`, `data-demo="ramp"`).
- **0 hits** in the public bundle for "boundary targeting", "atlas-overlay", "ese6180", "ESE6180", "stage3",
  "prooftools", "RL.coverage", "Proof toolbox" and "Research: boundary".
- No overlay figure name collides with a public figure (`app/js`, `lab` scanned), and no public Markdown names an
  overlay ID.
- The `rl_atlas.html` diff against HEAD (157 added and 2 removed lines) is fully explained by the changed sources it
  bundles: `app/js/course.js` 87 lines, `app/css/course.css` 46, `app/js/math.js` 9, `app/css/page.css` 8,
  `app/js/map.js` 4. No added line is unexplained.

## Git status in RL Atlas (06:11, unchanged since the start)

```
 M PLAN.md                      M17 (CONTRACT list)
 M app/css/course.css           M17
 M app/css/page.css             W1-M integration round (Card list numbers, equation tags)
 M app/js/course.js             M17
 M app/js/map.js                W1-M overlay mechanism (fourth row, ribbon)
 M app/js/math.js               W1-M integration round (equation numbers on their own line)
 M build.py                     M17 + W1-M overlay hunks + integration (scene validation)
 M docs/course-packs.md         M17 + W1-M overlay section
 M rl_atlas.html                generated; explained by the five app sources above
 M tests/course_check.py        M17
 M tools/course-import.py       M17
 M tools/guarantees-check.js    W1-M integration round (equation-overlap assertion)
?? docs/m17-review.md           M17
?? tests/course-pack/overlay/   W1-M invented fixture (8 files)
?? tests/course-pack/practice.toml   M17
?? tests/overlay.test.js        W1-M
?? tests/overlay_check.py       W1-M (+ integration scene tests)
?? tools/revision-check.js      M17
```

Diff stat: 12 tracked files, 940 insertions, 43 deletions. Every file is on the contract's M17 list or in the ledger's
W1-M rows (mechanism, and "Public files changed" of the integration round). **Nothing unexpected.** Ignored:
`__pycache__/`, `browser-check-results/`, `course/`, `node_modules/`, `tmp/`.

## Browser sweep

**Setup.** playwright-core with installed Chrome 158.0.8127.38 and Edge 158.0.4370.33, headless, reduced motion, on the
frozen copy of the course bundle. For each of the **22 written stations**: Textbook and Card, at 1440 × 1000 and
390 × 844 px, in light and dark (176 views per browser). Every question was flipped and every `<details>` opened. Each
figure was scrolled into view and its status line allowed to settle, and the whole page was then scrolled once.
The Story of `t3-question` ran at both widths and both themes, scrolling through all 9 steps and, on phones, tapping
through every panel view of each step (56 step views per browser).

**What was measured per view:**
- `.katex-error` and red KaTeX output;
- page errors, console errors and warnings;
- requests to anything but `file:`/`data:`/`blob:`;
- page-level horizontal overflow;
- visible elements past the right edge and not clipped by a scrolling or clipping ancestor;
- display equations that scroll inside their own box;
- for each `.demo`, its rendered content (≥ 5 SVG elements, a canvas, or text);
- the smallest on-screen SVG font size, as computed font size × the element's screen scale (`getScreenCTM`), tspans
  included;
- whether a view that mentions E1c also states its selection share and the search amendment.

**Chrome and Edge gave identical counts in every cell.** The table therefore holds for each browser separately.
Each station has 8 views: 2 modes × 2 widths × 2 themes.

| Station | KaTeX err | Page / console err | External | Page overflow | Figures rendered (per Textbook) | Min SVG text at 390 px | E1c views / with disclosure |
|---|---|---|---|---|---|---|---|
| `t3-question` (+ Story) | 0 | 0 / 0 | 0 | 0 | 1/1 (`t3-chain`) | — (scene: 11.0 px) | 0 / 0 |
| `t3-setting` | 0 | 0 / 0 | 0 | 0 | 1/1 | **7.62 px** | 4 / 0 (mention only; see F-2) |
| `t3-acceptance` | 0 | 0 / 0 | 0 | 0 | 2/2 | **10.0 px** | 0 / 0 |
| `t3-arms` | 0 | 0 / 0 | 0 | 0 | 2/2 | **9.93 px** | 8 / 4 (Card: source locator only) |
| `tool-arrows` | 0 | 0 / 0 | 0 | 0 | 3/3 | **8.0 px** | 0 / 0 |
| `tool-matrix-gradient` | 0 | 0 / 0 | 0 | 0 | 2/2 | **8.38 px** | 0 / 0 |
| `tool-probability` | 0 | 0 / 0 | 0 | 0 | 1/1 | 12.23 px | 0 / 0 |
| `tool-polar` | 0 | 0 / 0 | 0 | 0 | 1/1 | 13.0 px | 0 / 0 |
| `tool-integrals` | 0 | 0 / 0 | 0 | 0 | 1/1 | 12.24 px | 0 / 0 |
| `tool-coarea` | 0 | 0 / 0 | 0 | 0 | 1/1 | 11.56 px | 0 / 0 |
| `tool-taylor` | 0 | 0 / 0 | 0 | 0 | 2/2 | **9.0 px** | 0 / 0 |
| `tool-matrix-order` | 0 | 0 / 0 | 0 | 0 | 1/1 | 11.56 px | 0 / 0 |
| `tool-compactness` | 0 | 0 / 0 | 0 | 0 | 1/1 | **9.0 px** | 0 / 0 |
| `t3-turn` | 0 | 0 / 0 | 0 | 0 | 2/2 | **9.27 px** | 4 / 4 |
| `t3-edge` | 0 | 0 / 0 | 0 | 0 | 1/1 | **9.94 px** | 0 / 0 |
| `t3-edge-parameter` | 0 | 0 / 0 | 0 | 0 | 1/1 | 11.05 px | 0 / 0 |
| `t3-band` | 0 | 0 / 0 | 0 | 0 | 2/2 | **8.65 px** | 0 / 0 |
| `t3-rate` | 0 | 0 / 0 | 0 | 0 | 1/1 | **9.38 px** | 8 / 4 (Card partial; F-2) |
| `t3-intervals` | 0 | 0 / 0 | 0 | 0 | 3/3 | **9.54 px** | 0 / 0 |
| `t3-radius` | 0 | 0 / 0 | 0 | 0 | 3/3 | 11.11 px | 8 / 4 (Card lacks it; F-2) |
| `t3-structural` | 0 | 0 / 0 | 0 | 0 | 1/1 | 11.11 px | 8 / 8 |
| `t3-limits` | 0 | 0 / 0 | 0 | 0 | 2/2 | 11.5 px | 8 / 8 |
| **Total per browser** | **0** | **0 / 0** | **0** | **0** | **35/35 per Textbook view, 140 renders** | 12 stations below 11 px | — |

Cards contain no figures. Console warnings: 0. Visible right-edge overflow was flagged in 4 `t3-band` views per browser;
it is a false positive (see "Flagged but not defects"). Internally scrolling displays: 2 views per browser, both
`t3-band` at 390 px (F-3).

**Story (`t3-question`, scene `coverage`)**, per browser: 56 step views. The intended step was active in 56/56; there
were 0 KaTeX errors, 0 overflow and 0 page errors; the scene was non-empty; the smallest label was **11.0 px** at
390 px ("θ", "E1"), which passes.

**Other pages** (both browsers, identical):
- **Map** (1440 px, light and dark): row titles "Learning with tables", "Learning at scale", "Learning with
  guarantees", **"Research: boundary targeting"**. Hubs 0–22, with **19, 20, 21 and 22 all in the overlay row** (below
  every public row title). All 23 overlay stations are drawn; 0 KaTeX errors; no overflow.
- **Route** `read-stage3-headline`: the named option "Read the Stage 3 headline: boundary targeting beats background
  training" (destination `t3-structural`) draws 80 route edges. The **18 visible stations equal both
  `RL.routes.closure` and my independent closure** from `routes.toml` and the `prereqs`:
  `t3-setting`, `t3-acceptance`, `t3-arms`, `t3-turn`, `t3-edge`, `t3-band`, `t3-rate`, `t3-intervals`, `t3-radius`,
  `t3-structural` and 8 toolbox stations (all but `tool-coarea`). With optional branches opened, 26 stations show,
  equal to the expanded closure: + `t3-edge-parameter`, `t3-grid-certificates`, `t3-limits`, `t3-question`,
  `tool-coarea`, `lyapunov-functions`, `stability`, `dynamical-systems`. "Read the destination" links to
  `#/e/t3-structural/textbook`.
- **Symbols** (1440 and 390 px): all **17/17** `notation.toml` entries are listed, each linked to its station; 0 KaTeX
  errors; no overflow.
- **`Ctrl K` search** "t3-radius": the first hit is "An explicit radius for the advantage"; Enter opens
  `#/e/t3-radius/textbook`.

**Worst offenders** (smallest on-screen SVG text at 390 px; identical in both browsers):

| px | Station | Figure | Text |
|---|---|---|---|
| 7.62 | `t3-setting` | `cov-setting` | θ in "C_θ(K): accepted share of plant" (a 10px tspan) |
| 8.0 | `tool-arrows` | `arrows-projection average` | "max" in "d_max" (a 10px tspan) |
| 8.38 | `tool-matrix-gradient` | `gain-gradient mix` | λ subscript; the tick labels are 9.9 px |
| 8.65 | `t3-band` | `band-slices` | J in "f_J(τ)" |
| 9.0 | `tool-taylor`, `tool-compactness` | `taylor-1d` | exponent "−1/(2y)" |
| 9.27 | `t3-turn` | `turn-mixer` | λ subscripts |
| 9.38 | `t3-rate` | `rate-bound` | λ subscripts |
| 9.54 | `t3-intervals` | `interval-recursion` | j in "Z_j", "max" in "s_max" |
| 9.9 | `tool-matrix-gradient` | `gain-gradient` (both modes) | axis tick labels "−2 … 2" (main text, not subscripts) |
| 9.93 | `t3-arms` | `turn-mixer intro` | λ subscript |
| 9.94 | `t3-edge` | `edge-sweep` | subscripts |
| 10.0 | `t3-acceptance` | `ray-cost` | θ and E1 subscripts (10px tspans) |
| 10.4 | `tool-arrows`, `t3-turn` | `arrows-projection`, `polarization` | "−‖v‖", "+‖v‖", "⟨v, n⟩", "±½ chord", "O" (main text) |

These sizes were measured three ways, with the same result: font size × viewBox scale; font size × `getScreenCTM`; and
the on-screen box height. Element screenshots at 2× are in `final/chrome/glyph/`. The 390 px column draws these
figures 320 px wide, so text set at 13 units in a 400–420-unit viewBox lands at 10–10.4 px.

## Number spot-checks

Engine: `lab/coverage.js` `6729873d…`, `C.constants(C.examples.pinned(ex).family, K)` in WSL Node. The same call inside
the course bundle gave **bit-identical** values in Chrome and in Edge, so there is no cross-runtime difference. The
reference is the corrected table of `examples/REPRODUCED.md` and the route contract. "Rendered" means the text was
found in the rendered Textbook in both browsers (1440 px, light).

| # | Quantity | Engine | Lesson shows | Where (source line) | Rendered | Matches REPRODUCED.md |
|---|---|---|---|---|---|---|
| 1 | E1 $s_{\max}$ | 0.308548 | 0.30855 (0.3085 elsewhere) | `t3-structural.md` l. 175; `t3-radius.md` l. 508 | yes | 0.30855 ✓ |
| 2 | E1 $s_\star$ | 0.286388 | 0.2864 | `t3-question.md` l. 115; `t3-radius.md` l. 445 | yes | 0.28639 ✓ |
| 3 | E1 $\dot c_0$ | 0.0264204 | 0.026420 | `t3-rate.md` l. 126 | yes | unchanged ✓ |
| 4 | E1 $\dot c_1$ | 0.0375944 | 0.037594 | `t3-edge.md` l. 237 | yes | unchanged ✓ |
| 5 | E1 $M_\lambda$ | 0.820716 | 0.82072 (0.8207, 0.821) | `t3-rate.md` l. 122; `t3-turn.md` l. 136 | yes | 0.821 ✓ |
| 6 | E1 $\epsilon_B$ | 0.412985 | 0.413 | `t3-band.md` l. 300; `t3-rate.md` l. 39 | yes | 0.413 ✓ |
| 7 | E1 turn angle | 50.139° | 50.14° (50.1°) | `t3-turn.md` l. 133 | yes | 50.1° ✓ |
| 8 | E1c $s_{\max}$ | 0.0584679 | 0.058468 (0.0585) | `t3-structural.md` l. 190, 192 | yes | 0.058468 ✓ |
| 9 | E1c $s_\star$ | 0.285642 | 0.2856 | `t3-radius.md` l. 514; `t3-structural.md` l. 190 | yes | 0.28564 ✓ |
| 10 | E1c $\dot c_0$ | −0.0911297 | −0.091130 (−0.0911) | `t3-structural.md` l. 188; `t3-radius.md` l. 367 | yes | −0.0911 ✓ |
| 11 | E1c $\dot c_1$ | 0.0864696 | 0.086470 (0.0865) | `t3-structural.md` l. 188 | yes | 0.0865 ✓ |
| 12 | E1c $M_\lambda$ | 4.116804 | 4.1168 (4.117) | `t3-rate.md` l. 152; `t3-structural.md` l. 189 | yes | 4.12 ✓ |
| 13 | E1c $\epsilon_B$ | 1.646718 | 1.6467 | `t3-rate.md` l. 148, 152 | yes | 1.65 ✓ |
| 14 | E1c turn angle | 145.259° | 145.3° | `t3-turn.md` l. 150; `t3-rate.md` l. 152 | yes | 145.3° ✓ |

All values are rounded correctly. The engine labels both $s_\star$ values `rigor: "numerical"`, and the lessons say so.
The pre-correction values (0.3135, 0.0632, 0.2847, 0.2812, 0.31352) occur only where a lesson explains the correction
(`t3-radius` l. 422, 427; `t3-structural` l. 175; `t3-question` l. 218; `t3-limits` l. 50). None is presented as current.

## Evidence integrity

- **Sources.** 91 sources over the 22 stations (74 personal note, 13 bridge explanation, 4 textbook). Each has `kind`,
  `locator` and `review = "pending"`. That includes all 8 result stations (`t3-turn`, `t3-edge`, `t3-edge-parameter`,
  `t3-band`, `t3-rate`, `t3-intervals`, `t3-radius`, `t3-structural`).
- **"Proof-checked".** It appears only in negations: `t3-structural` l. 240 "Not proof-checked. Nobody has proof-checked
  the chain end to end." and l. 357 "… not proof-checked. Source review pending."; `t3-edge-parameter` l. 205
  "… nothing here is proof-checked". There is no such claim in the figures or the scene.
- **E1c disclosure.** Every station that shows E1c values or figure buttons (`t3-turn`, `t3-rate`, `t3-radius`,
  `t3-structural`, `t3-limits`) states in its Textbook that E1c is one of 3 of 1,536 candidates (0.2%), found only
  after the search was amended. The figures with an E1c button (`turn-mixer`, `rate-bound`, `radius-race`) show the
  same disclosure when E1c is selected. Gaps are in two Cards only (F-2).

## Failures

| ID | Severity | Location | Finding | Suggested owner |
|---|---|---|---|---|
| **F-1** | Minor (phone legibility; acceptance criterion "no SVG text < 11 px at 390 px") | **Main labels:** `figures/tool-matrix-gradient.js` (`gain-gradient`, both modes: tick labels 9.9 px, 10–13 items); `figures/tool-arrows.js` (`arrows-projection`, both modes, and `polarization`, also on `t3-turn`: labels 10.4 px; the "max" of $d_{\max}$ 8 px); `figures/t3-setting.js` (`cov-setting`: fixed 10px tspans, θ 7.62 px, E1 10 px); `figures/t3-acceptance.js` (`ray-cost`: θ and E1 tspans 10 px). **Subscripts or exponents only** (main labels ≥ 11 px): `figures/t3-turn.js` (`turn-mixer`, 9.27 px; intro mode on `t3-arms` 9.93 px) and `figures/t3-edge.js` (`edge-sweep`, 9.94 px); `figures/t3-band.js` (`band-slices`, 8.65 px); `figures/t3-rate.js` (`rate-bound`, 9.38 px); `figures/t3-intervals.js` (`interval-recursion`, 9.54 px); `figures/tool-taylor.js` (`taylor-1d`, on `tool-taylor` and `tool-compactness`, 9 px) | 11 figures on 12 stations fall below 11 px on screen at 390 px, in both browsers and both themes. Earlier handoffs report "≥ 11 px" for several of these (W2-T1 X1, W2-P2, W3-A, W3-T3). They appear to have measured the main text, or to have predated later changes; the main-text cases above contradict W2-T1's statement directly. At 1440 px, six figures are also below 11 px (`interval-recursion` 9.66, `edge-sweep` 9.95, `cov-setting` 10.0, `ray-cost` 10.12, `taylor-1d` 10.54, `band-slices` 10.72), which is outside this criterion | W2-T1 (`tool-arrows.js`, `tool-matrix-gradient.js`); W2-P1 (`t3-setting.js`, `t3-acceptance.js`); W2-P2 (`t3-turn.js`, `t3-edge.js`); W3-A (`t3-band.js`); W3-B (`t3-rate.js`); W4-I (`t3-intervals.js`); W3-T3 (`tool-taylor.js`) |
| **F-2** | Minor (evidence wording, Card only) | `content/21-stage3-chain/t3-radius.md`, Card, l. 546 ("E1c: $s_{\max}=0.0585$ binds, at the lightest mass"); `content/21-stage3-chain/t3-rate.md`, Card, l. 264 ("E1c (chosen, $0.2\%$ of candidates)") | The `t3-radius` Card quotes an E1c value with no chosen-example disclosure. The `t3-rate` Card gives the share but not that E1c was found only after the search was amended. Both Textbooks carry the full disclosure, so the station-level rule holds; a reader of the Card alone does not see it | W4-R (`t3-radius`); W3-B (`t3-rate`) |
| **F-3** | Minor (phone layout) | `content/21-stage3-chain/t3-band.md`, worked example "(i) on the training grid", display `-\frac{q_{\rm base}(\mathcal B)}{2w}\,b=-0.054674\times[1.1792\ \ {-0.6956}]=[-0.06447\ \ 0.03803]` | At 390 px the display is shrunk to an 11.4 px font and still scrolls inside its box (335 px of content in 290 px). The result vector is cut off until the reader scrolls sideways (screenshot `final/chrome/t3-band-display-390.png`). There is no page-level overflow. It could be split over two lines, as other displays are | W3-A |

**Informational (not failures):**
- `t3-setting` names E1c in its search paragraph (ranking rule and amendment), without its 0.2% share. It shows no E1c
  values or figure, so it is not counted. `t3-arms`' Card mentions E1c only in a source locator.
- The task ledger has no entry yet for W5-S's polish round (done per `review/handoffs/W5-S.md`, hashes
  `e62423da…`/`09779801…`, matching the files checked here) or for W4-R's "Polish 2" (`t3-radius.js` `71fe322c…`,
  matching). Coordinator (C-0).
- `t3-grid-certificates` (optional) is unwritten and shows as planned, as intended.

## Flagged by the sweep but not defects

- **`band-slices` "visible overflow"** (4 views per browser). In the ×33 zoom panel, a circle of radius 914 units
  (bounding box to x = 1998 px at 1440 and 1170 px at 390) sits inside a group clipped by `clip-path` `w3a-zoom-clip-*`.
  `getBoundingClientRect` ignores `clip-path`, and nothing paints outside the panel: see the viewport screenshots
  `final/chrome/band-slices-viewport-{390,1440}.png`. The page does not scroll horizontally.
- **`failure-gallery` "unfinished"** in `t3-limits` on revisits (1440 dark, and 390 in both themes; 3 views per
  browser). Each mount re-refines panel 6 ("edge-form coverage n of 52…"). The sweep measured before it finished,
  because the status line was still empty when the wait began. A probe (`final-probe.js`) found that it completes
  1.1 s after the figure is in view, with all seven panels filled (`e5`, `e5low`, `e3`, `e4`, `unequal`, `fixed`,
  `flat`). The first visit takes 15 s for both `t3-limits` figures. All 169–187 SVG elements were present in every
  view.
- **E1c "without disclosure"** in `t3-setting` (Textbook) and `t3-arms` (Card): see "Informational".

## Artifacts

All of these are in `C:\C\rl_atlas\browser-check-results\overlay\final\`, a folder git ignores. It holds private
material: keep it local.

- `final-check.js`: the sweep. `final-probe.js`, `final-glyph.js`, `final-band.js`, `final-display.js`: the follow-up probes.
- `chrome/report.json`, `msedge/report.json`: every view's measurements, events and flagged items. `chrome/probe.json` and `chrome/glyph/glyph.json`: the probe data.
- Screenshots in `chrome/` (83 files) and `msedge/` (74 files):
  - map, route (with and without optional branches), search and Symbols;
  - every station's Textbook at 390 px light, and every view that was flagged;
  - the light-theme Story steps;
  - element shots of the small-text figures (in `chrome/glyph/`).
- Inputs: `bundle-under-test.html` (`0255597d…`); `numbers.json` and `numbers-node.js` (engine values); `closure.txt`
  (independent route closure); `symbols.json` (from `notation.toml`). Hash lists: `overlay-files.sha256`,
  `rl-atlas-files.sha256`.

## Fixes (I1)

**Editor.** I1, integration editor, an agent, with temporary ownership of the edits below (assigned by the coordinator).
2026-11-24, 06:15–06:48 EST. Only F-1, F-2 and F-3 were fixed. No git operation was run. No number, engine file, test
or manifest was changed. The only other change since F1's hashes is `task-ledger.md`, which I did not edit.

### Changed files (13)

| File | sha256 | Change |
|---|---|---|
| `figures/t3-setting.js` | `e07bdf024c62a79f017736d47c60daf41eea6a3778316d7228d4b5e54b4c7136` | F-1 (`cov-setting`). The three 10px subscript tspans are now `max(10px, var(--sub-min))`. `subFloor()` sets `--sub-min` on the three SVGs to 11.3 px on screen, at each draw and on resize. On phones the strip's subscript drops `-0.25em` instead of `sub`, so its line box stays as low as before (no new label overlap) |
| `figures/t3-acceptance.js` | `c425674daca6073df82e4e06870b4eccbe5976095ee5b1d5e80ee6dfa3b73ae9` | F-1 (`ray-cost`). The same floor on its four 10px subscript tspans, set on its four SVGs |
| `figures/t3-turn.js` | `a56c7acdd9eea7bd5282e44b719d19381aa3e23ee0573969d5a7886c838ba3b1` | F-1 (`turn-mixer`, both modes). `sub()` is now `max(0.75em, var(--sub-min))`. `draw()` sets `--sub-min` to 11.3 px on screen, next to the existing label scale. Header comment updated |
| `figures/t3-edge.js` | `773348a8a800c88e326d5a155d72002af4bc6c6dbd4f542694d80c93f5058288` | F-1 (`edge-sweep`). The same subscript floor on both panels |
| `figures/t3-band.js` | `6eb8d046f7a31233e49a28d1349a251225fcdb03c8bbbc502212a20b89a7a052` | F-1 (`band-slices`; `ramp` shares the helper). `scaler()` also sets `--sub-min`, and `sub()` and the inline ε<sub>B</sub> use the floor. Header comment updated |
| `figures/t3-rate.js` | `9941aec6fce68dc4506a7f2a63769f901c6935835ce808eff0267b2ab295e381` | F-1 (`rate-bound`). The same floor for `sub()` and the inline g<sub>rej</sub>. Header comment updated |
| `figures/t3-intervals.js` | `911113173fe04afd95425f6bd7a634947bdba9ce215cd0ffa5f2afc25dafd425` | F-1 (`interval-recursion`). `sub()` is `max(0.78em, var(--sub-min))`. `subFloor()` sets the floor on both SVGs, at draw and on resize. `certificate-ellipses` and `loewner-polar` do not set it, so they are unchanged (0.78em) |
| `figures/tool-taylor.js` | `70775a1a25605daf4685ea8f06a246f1b9ef8de376975b2cb821f73bb371e5f4` | F-1 (`taylor-1d`). The raised exponent is `max(0.75em, var(--sub-min))`, set at draw and on resize |
| `figures/tool-arrows.js` | `e7ebfe608c8df2a1fd0d22f194d70137fbc431bd681ae51571c63c84d30ae500` | F-1 (`polarization`, `arrows-projection`). A label scale, as in `turn-mixer`: k = max(1, 11.5·W/(13·px)), with k = 1 at 1440 px. Every SVG label size is multiplied by k. The d<sub>max</sub> subscript is at least 11.3 px. Both figures redraw on width change. Header comment updated |
| `figures/tool-matrix-gradient.js` | `ee81fe70d38cb6ce6251e9978e25a6fb6517e53f9638b44be58faebb2c1c3a02` | F-1 (`gain-gradient`). The same label scale for ticks, axis names and labels. The λ subscript is at least 11.3 px. The tick offsets scale with k, so the corner "−2" labels do not collide at 390 px. Redraws on width change. Header comment updated |
| `content/21-stage3-chain/t3-band.md` | `74797b1184ec2d0e74918df22fe97ec83abbfc6336f26a40f929f07cf6649582` | F-3. The display in example (i) is now `\begin{aligned}…&=-0.054674\times[1.1792\ \ {-0.6956}]\\&=[-0.06447\ \ 0.03803] .\end{aligned}`, with the same mathematics |
| `content/21-stage3-chain/t3-radius.md` | `d19838419c931f6f076ef8a192ab94252c356f51b4c6f176fe3cec4a0ef3252e` | F-2. Card, Intuition, E1 / E1c bullet: "E1c is a chosen example: one of $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five criteria, found only after the search was amended." |
| `content/21-stage3-chain/t3-rate.md` | `406a7c2f9e2c4866dae6ad2a6745bfb9a6cc7fe3b34022b73c88a3104c550b42` | F-2. Card, Intuition, E1c bullet: "E1c is one of $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five criteria, found only after the search was amended." |

**Desktop.** At 1440 px every main label keeps its size and position, because k = 1. The floor changes only subscripts
that were already below 11.3 px at 1440 px: `edge-sweep`, `interval-recursion`, `taylor-1d`, `band-slices`,
`cov-setting` and `ray-cost`. Each now draws them at 11.3 px, from 9.7–10.7 px. The probe found no new overlaps at
1440 px.

### Rerun results

All runs used the course bundle `c7eee20b4acb425ff5447a1898fcb31030e6c86886280095859f3000b09453f5`, frozen as
`i1/sweep/bundle-under-test.html`.

| Check | Result |
|---|---|
| `python build.py --course course/ese6180` (Windows) | 4 parts, 23 stations (22 written), 21 scripts, 1 styles, 13 sources (0 changed); **0 warnings, 0 errors**. RL Atlas `git status` is unchanged |
| `node --test` in RL Atlas (Windows) | **98/98 pass** |
| `node --test ese6180/atlas-overlay/tests/` (WSL) | **43/43 pass**, including the fingerprint and `story-numbers` tests |
| `course_check.py`, `routes_check.py`, `overlay_check.py` (Windows) | 17, 4 and 8 tests, all **OK** |
| F1's sweep (`i1/i1-final-check.js`, the same as `final-check.js` except: the folder; the 13 affected stations; no Story loop, since `t3-question` and its scene are unchanged), Chrome 158.0.8127.38 and Edge 158.0.4370.33, light and dark, 390 and 1440 px, Textbook and Card | **104 views per browser**. Chrome and Edge are identical in every cell. 0 KaTeX errors; 0 page errors, console errors, warnings or external requests; no page overflow; every figure renders; **0 internally scrolling displays** (`t3-band` before: 2) |
| Smallest SVG text at 390 px (sweep measure) | **≥ 11 px on all 13 stations**. Per station, F1 → I1: `t3-setting` 7.62 → 11.0; `t3-acceptance` 10.0 → 11.3; `t3-arms` 9.93 → 11.35; `tool-arrows` 8.0 → 11.36; `tool-matrix-gradient` 8.38 → 11.35; `tool-taylor` and `tool-compactness` 9.0 → 11.38; `t3-turn` 9.27 → 11.35; `t3-edge` 9.94 → 11.38; `t3-band` 8.65 → 11.33; `t3-rate` 9.38 → 11.35; `t3-intervals` 9.54 → 11.39; `t3-radius` 11.11 (unchanged). The 11.0 px are `cov-setting`'s start-plane tick labels, which its writer set to 11 units at scale 1.0. They are unchanged, and they pass with no margin |
| E1c disclosure | The `t3-rate` and `t3-radius` Cards now pass at both widths and in both themes. The checks for the 14 typed numbers on these stations all pass, and the page engine equals the Node engine |
| Sweep failures | **32 of the 44** that F1 flagged on these stations are gone: every F-1 and F-2 item. **The 12 that remain are the items F1 triaged as non-defects:** the E1c mention in the `t3-setting` Textbook and the source locator in the `t3-arms` Card (Informational), and the clip-path false positive in `band-slices`. No new item |
| Labels and overlaps (`i1/i1-probe.js`, the sweep's measure plus the writers' 2 × 2 px text-box overlap test), 17 figure instances, default state and every figure button, 390 and 1440 px, Chrome and Edge, against F1's frozen bundle | Minimum at 390 px over every state: **11.0 px**, before 7.62 px. **0 new overlaps.** The overlaps that were already there are unchanged: `cov-setting` "−1 × −1" and the strip note against "C(K)" at H = 2 and H = 3; `ray-cost` and `three-boundaries` "0 × 0.5"; `taylor-1d` "y × interval"; `gain-gradient` "−2 × −2" at 1440 px. 0 page errors |

**Artifacts** (private; in `C:\C\rl_atlas\browser-check-results\overlay\i1\`):
- `i1-final-check.js` and the reports `sweep/{chrome,msedge}/report.json`, with screenshots;
- `i1-probe.js` and its JSON files: `baseline.json` and `baseline-msedge.json` (F1's bundle), `after2.json` and `after-msedge.json`;
- `after2-*.png`: element shots at 390 px;
- `i1-display.js` and `i1-band-shot.js`, with `t3-band-display-{390,1440}.png`;
- `i1-boxes.js` and `i1-dims.js`, the debug probes.
