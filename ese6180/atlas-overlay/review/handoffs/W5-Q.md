# Handoff W5-Q: `t3-question` (the entry Story) and the scene `coverage`

Writer W5-Q, 2026-11-24 (one pause for a usage limit). No git operations. In this repository I wrote only the three
owned files. In RL Atlas I wrote only the ignored folder `browser-check-results/overlay/w5-q/`.

## Files

Paths are relative to `ese6180/atlas-overlay/`. Hashes were taken after the final build and checks.

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-question.md` | `ec105db518a45db405c872bdd9db5d49849ac5c50ca0828de05ec6269b7a7bc4` |
| `scenes/coverage.js` (registers `RL.scenes.coverage` and the Textbook figure `t3-chain`) | `15c468fdb9086e18870120243beb5b69bb3cdcd32cc4b85a4dd8b766b49dd4e8` |
| `review/handoffs/W5-Q.md` | this file |
| Engine under test, `lab/coverage.js` (W1-E round 3, corrected $s_{\max}$) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |
| RL Atlas `browser-check-results/overlay/w5-q/w5q-check.js` (Chrome/Edge check) | `d15adce9b80073c287113e110789e8ed0bd3c58c191023995254e47b9ca1ae1c` |
| RL Atlas `…/w5-q/w5q-numbers.js` (recomputes every typed number) | `9a1e0e920e98f9ae32264303af86d4d3e4b85e7505c31ce0711c468e17f652de` |
| RL Atlas `…/w5-q/numbers.txt` (its output) | `07565574215eb354f641ee4919402139f846b120ce8f0d9d4a5dff6fb33de91c` |
| RL Atlas `…/w5-q/w5q-measure.js` (public stories' phone stage heights, for calibration) | `229458567b8d88c8a965cecd714e1bb404c0561a9a00c599fee32e8eb2567542` |
| RL Atlas `…/w5-q/bundle-under-test.html` (the build the checks ran on) | `69a4b85a5bf150143151a35e7c2f2e54537766cdc322de85bdb3c0e57bdadf15` |

## The station

- **Front matter.** A concept station (no `kind` in `overlay.toml`). It has `summary`, `time = "discrete"` and five
  `personal note` sources, all `review = "pending"`; the report locator carries sha256 `22ac7cc1`. There are no
  `prereqs`: it is the entry point, and `routes.toml` already has `t3-question → t3-setting` (motivation).
- **`[story]`.**
  - `scene = "coverage"`, with the declared settings `cloud = 400`, `seed_starts = 1`, `seed_plants = 2` and
    `s_step = 0.2`.
  - `formula` has four `\step` pieces:
    - $C=\mu\{J\le h\}$;
    - $D_1=(1-\lambda)D_0-\lambda b$;
    - the rate bound;
    - $C(K+s\hat D_1)>C(K+s\hat D_0)$ for $0<s<\min(s_{\max},s_\star)$.
  - `formula_narrow` holds the same pieces in three rows, for screens below 520 px.
  - `[story.numbers]` holds nine line templates with `@slot@` placeholders. `[story.numbers_narrow]` has shorter
    versions of three of them.
- **Story: nine steps, as plan §7.**
  1. Cloud of 400 random conditions; coverage.
  2. Plant θ = 1: the ellipse and the acceptance edge, which is not stability (every plant is stable, $|\lambda|_{\max}\le0.852$).
  3. The training grid; the band as a stripe in cost and as a ring in the start plane.
  4. The 54 descent arrows, $D_0$ and $-b$.
  5. Mixing, $D_1$, the unit circle and the turn.
  6. Steps of length $s=0.2$: the slivers (×10), the ringed starts that flip, and the per-plant difference.
  7. The rates, the rose, the per-plant rates, and the shadows of $-\bar g_h$ with the $\epsilon_B$ disk.
  8. The race, with $s_\star$, $s_{\max}$, $s_{\rm end}$ and the guaranteed range shaded.
  9. E5 at a low threshold: a reversal, and targeting loses.
- **Textbook.**
  - The question: the author's words, then the precise headline as a theorem box. It uses $s_\star(L)$, F2 and the
    domain assumptions of `t3-radius`.
  - The translation table from plan §0, with three readings.
  - The chain, link by link: figure `{{t3-chain}}` plus one sentence per lesson, in route order.
  - Proved / corrected (F1–F5, B2–B4, the $s_{\max}$ correction) / open.
  - How to read the walkthrough.
  - How the story's numbers were made.
  - Three exercises, including "translate the sentence" and the station question.
- **Card.** `idea` (the question), `headline` (one sentence), `chain` (five bullets) and `limits` (three bullets).
  There are no numbered lists, to avoid the public "1. •" issue.

## Scene `coverage` (how it works)

- **One SVG** whose viewBox width is its drawn width in CSS px, so a 12-unit label is 12 px at every width. It is laid
  out again on resize.
- **Wide screens (≥ 520 px of card): three panels.** The parameter strip is on top; the start plane and the gain plane
  are below. In step 8 the gain plane gives way to the race.
- **Narrow screens: one panel per step**, named by the step's `focus`. On phones the strip becomes a full panel, in
  step 3. This keeps the sticky stage at 441–443 px at 390 × 844; public stories measure 168–515 px (`w5q-measure.js`).
- **Numbers.**
  - Every number on the stage comes from the engine in the page.
  - The `@slot@` templates are filled by `slots()`. That function is exported as `RL.scenes.coverage.slots` for Node
    checks.
  - `constants()`, `scan()` (with the search's declared cap, $100(\lVert K\rVert_F+1)$) and the race curve (120
    `difference()` points) are computed once, in background slices after the first steps are drawn, and cached.
    About 40 ms at creation; about 0.6 s in the background.
  - A step that needs one of them before it is ready draws a "working out…" note and redraws when it is ready.
- **The gain plane** is drawn relative to $K_{\rm E1}$. Arrows are drawn from $K_{\rm E1}$ to scale; the circle has
  radius 1; long arrows are cut and dashed. The panel is clipped.
- **Number lines** shrink to fit, but never below 11 px.
- **No `button[data-mode]`.** The scene has no buttons.

## Numbers and their provenance

`w5q-numbers.js` (WSL Node) recomputes all **37** numbers typed in the station from the engine and from
`examples/pinned.json`, and checks that each one appears in the text: **0 mismatches** (`numbers.txt`).

| Quantity | Value | Source |
|---|---|---|
| $C(K_{\rm E1})$ | 0.700 | `arms().coverage` ($h$ set so that it is 0.7) |
| The 400 draws | 290 accepted, 1.09 standard errors above 0.700 | seeds 1 (starts) and 2 (plants) |
| $C_1(K)$; $\max|\lambda|$ over 201 plants | 0.748; 0.852 | `costMatrix`, scene |
| Grid; band; $w$; $h$; $\lambda$ | 54; 6; 1.016; 10.161; 0.75 | `arms()`, family |
| Turn; $\lVert\text{turn}\rVert$; $M_\lambda$; $\epsilon_B$ | 50.1°; 0.847; 0.821; 0.413 | `arms()` |
| $\Delta C(0.2)$ | 0.001775 | `coverage()` at both steps |
| $\dot c_0$, $\dot c_1$; difference vs bound | 0.02642, 0.03759; 0.0111741 ≥ 0.0111737 | `arms()` |
| $s_\star$; $s_\star(L)$; $s_{\max}$ | 0.2864; 0.2864; 0.3085 (old 0.3135) | `constants()`, round 3; numerical (B4) |
| $s_{\rm end}$; guarantee / $s_{\rm end}$ | 0.9746; 29% | `scan()` |
| E1c: guarantee; $s_{\rm end}$; ratio | 0.0585; 22.90; 0.255% ("a quarter of a percent") | `constants()`, `scan(sCap)` |
| E5 ($h=0.6$, $w=0.15$, $\lambda=0.62$) | $M_\lambda=0.2230<\epsilon_B=0.2696$; $\dot c_1=-0.01540<\dot c_0=0.01540$ | `examples.collinear` |
| Shares | 17/1,536 (1.1%), 3 (0.2%), 9.1%, 15.0% | `pinned.json` stage 2 |

Every E1 view carries the disclosure "E1 is a chosen example: 17 of 1,536 … (1.1%)" in the stage foot. Step 8 shows
E1c, and its text carries the disclosure (3 candidates, 0.2%, found after the amendment). The text also says that E1
was **ranked** by $s_\star/s_{\rm end}$, so its 29% is the friendliest case.

## Checks

- **Build.** `python build.py --course course/ese6180` (Windows Python) after every save into `content/` and
  `scenes/`. It stayed green with no warnings ("23 stations (22 written), 21 scripts"). A broken scene script affects
  only its own `<script>` tag, and every save was syntax-checked with `node --check` first.
- **Tests.**
  - The overlay's `node --test`: 39/39.
  - RL Atlas `node --test`: 98/98.
- **Browser check** (`w5q-check.js`, playwright-core). Chrome 158.0.8127.38 and Edge 158.0.4370.33; 1440 × 1000 and
  390 × 844; light and dark.
  - **Story.** The check scrolls to each step and waits for it to become active: 36 step views per browser.
    - **0 failures and 0 page or console errors** in both browsers.
    - No KaTeX errors and no horizontal overflow.
    - Every label lies inside its own panel; the smallest SVG label is 11.5 px.
    - The smallest number line is 13.8 px, and no formula or number line scrolls.
    - The formula shows the number of pieces each step asks for.
    - The number line equals the filled template in **36/36** views, and the page's slots equal the Node values.
    - The stage height is constant: within 2 px across the steps of each view.
  - **Textbook and Card.** 4 views each per browser: no math overflow, no KaTeX errors, no unknown stations, and the
    chain map shows its 10 boxes.
  - **Screenshots.** `w5-q/chrome/` and `w5-q/msedge/` hold 44 screenshots each (36 story steps, 4 Textbook and 4 Card
    views), plus `report.json`. I reviewed every screenshot visually in Chrome and spot-checked Edge.

## Open issues and requests

1. **The build does not validate `[story] scene`.** `build.py` passes the story config through unchecked, so an
   overlay scene name is accepted, and so is a typo. A misspelled scene fails only at run time, with
   `RL.warn("unknown story scene")` and an empty stage. Suggested for W1-M: in a course build, warn when the scene is
   neither public nor registered by an overlay script. This needs a static scan for `RL.scenes.<name>`.
2. **The figure `t3-chain` lives in `scenes/coverage.js`,** because this station owns no figure file. The coordinator
   may move it to `figures/t3-question.js` unchanged.
3. **Phone layout.** Below 520 px the stage shows one panel per step, so a few sentences refer to a panel a phone does
   not show at that step: "the cross in the gain plane" (step 1), "the plant strip" (steps 2 and 6) and "the start plane
   of the heaviest training plant" (step 3). They read correctly on desktop.
4. **The assignment's "the guarantee is tiny".** On E1 that is not true: the guarantee covers 29% of the advantage,
   because E1 was ranked by that ratio. The story says so, and contrasts E1c (0.255%) and random families ("a few
   percent or less", per `t3-radius` §conservatism). If `t3-radius`'s seeded-family percentages are updated after the
   $s_{\max}$ correction, nothing here needs to change, because no seeded-family number is quoted.
5. **Not yet reviewed.** Beginner and math reviews of this station are pending, as in the task ledger.
6. **New story-config keys.** `formula_narrow` and `[story.numbers_narrow]` are scene-specific config keys. The public
   story code ignores them.

## Patch round 1 (2026-11-24): R4 (`review/beginner-destination.md`) and M5 (`review/math-destination.md`)

The reviewed hashes were `ec105db5…` (station) and `15c468fd…` (scene). Both files were unchanged before this round
began.

| File | sha256 after the round |
|---|---|
| `content/19-stage3-question/t3-question.md` | `07c47972b6bfafd9d8f365442d4ba68c46f462ef284a79c4a5d157790d0517fa` |
| `scenes/coverage.js` | `067e8bf248d9592b68ce0da559e6b87eeb63d75b2195731007a8cf2e0acd4cce` |
| `tests/story-numbers.test.js` (new, owned by W5-Q) | `0b6545d32b18d69a7cffda658ca1ea2e381d6649e533e12ee0078be4cc612263` |
| RL Atlas `…/w5-q/w5q-check.js` (now also checks every phone view, the pager and the automatic move) | `418e1b6a23837fb74c0f38b0f606e7e3a7935cc3b77b124d83f03f70c48c4584` |
| RL Atlas `…/w5-q/bundle-under-test.html` | `b0613843f89bc4f756d19c0607f2009b80e30d83c511010ffbf708d829dfd2cf` |

### Moderate findings

- **Q-M1 ($s_{\max}$ was not defined in the story).** Step 8 now defines it: "the **admissible step length**: the
  longest step for which every bound of the model stays valid, because every bounded cost stays within half of its
  parent value ([[t3-radius]]). In E1 it is 0.3085, just beyond $s_\star$, so $s_\star$ ends the range."
- **Q-M2 (on phones the step's panel was hidden).** Narrow screens no longer show one fixed panel. Each step lists
  the panels its text uses (`views`), and the picture moves through them:
  - every 4.5 s, unless reduced motion is on;
  - on a tap or a key press, which stops the automatic moves for that step;
  - a pager in the panel corner shows "○●○ tap ›", and step 1's text explains it.

  The views by step:

  | Step | Views |
  |---|---|
  | 1 | start, strip, gain |
  | 2 | start, strip |
  | 3 | strip, start |
  | 4, 5 | gain |
  | 6 | start, strip, gain |
  | 7 | start, gain (the $\epsilon_B$ disk) |
  | 8 | gain, start, strip |
  | 9 | gain, start |

  - The stage height stays constant at 441–443 px at 390 × 844.
  - Short panel titles on phones leave room for the pager.
  - Step 6's claim now has a number in the text and in the phone number line ($\theta=0.5$: the background step is
    ahead by $0.0195$).
  - This also resolves Q-m13.
- **Q-M3 / M5 Q-1 (status over-stated the proofs).** The status now reads "Proved in the notes, with one
  exception". Links 1–6 are proved there. For the headline, the notes prove the background comparison for the
  second-order radius in one line, and the third-order version follows the same way. The parent comparison is stated
  in the notes without proof; the audit derived its radius (B11, B14), and `t3-structural` writes it out.

### Minor findings, R4

| Finding | Fix |
|---|---|
| Q-m1 | Step 1 explains the strip, its tick marks, the standard Gaussian starts and the dotted circles |
| Q-m2 | The rose is "averaged over the plants"; averaged that way, no direction loses, although single plants do |
| Q-m3 | Step 8 says the start plane and the strip now show $s=0.2864$ |
| Q-m4 | Step 8 explains $L$ and $s_\star(L)$, which agrees with $s_\star$ to four decimals here |
| Q-m5 | A note after the headline on $\le$ against $<$ at $s_{\max}$ |
| Q-m6 | The order is now turn, edge, band in the list, in the route line and in the figure |
| Q-m7 | The `t3-chain` boxes show the stations' own titles, read from `RL.station` |
| Q-m8 | The headline gives the threshold annulus, $s_{\max}$, $\chi_2$ and $\Xi_3$ with the stations that define them |
| Q-m9 / M5 Q-2 | The headline box and the table row add the training setting: frozen band, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$; plus joint continuity |
| Q-m10 | Step 9: "because the threshold is low" |
| Q-m11 | Typographic opening quotes in the table and the text |
| Q-m12 | The recorded-steps item now also links `t3-limits` |

### Minor findings, M5

| Finding | Fix |
|---|---|
| Q-2 | The Card headline adds $f_J(h)>0$, the domain and setting, and "one update"; the box adds "one update" too |
| Q-3 | B11, B12 (with F4) and B14 added to the corrections list |
| Q-4 | Fixed reset: the studies have finite plants, so there is no gradient at all; the open case, a fixed radius with continuous plants, is labelled B12 and does not cover the studies |
| Q-5 | New `tests/story-numbers.test.js` (3 tests) recomputes the 32 typed values (shares, $\max|\lambda|$, 290/400, E1c 0.0585/22.90, E5, the dip and others), the worded claims (a quarter of a percent, one standard error, four decimals, E1's rank, the E5 band and its direction reversal, "numerical") and every slot. The numbers section now names the test |
| Q-6 | "typically about one percent of the advantage or less: a median under one percent on the engine's seeded families, and about one to six percent on other generators ([[t3-radius]], [[t3-limits]])"; the Card was updated to match |
| Q-7 | Number line $C_{\theta=1}(K)$ |
| Q-8 | The E5 panel reads $\hat D_0,\hat D_1$ from `arms()`. It names the case from the turn's size: a direction reversal (180°), no turn, or an angle |
| Q-9 | `t3-chain` puts the first-order column and the finite-step column side by side, each with "↓ feeds the headline", and the question lane above them says "both columns use these". The caption says the radius uses the edge's rates but not the rate comparison |

### Turn vocabulary (route contract)

- Step 9 and exercise 3 call E5's case a **direction reversal** ($\hat D_1=-\hat D_0$, a turn of 180°,
  $\|\hat D_1-\hat D_0\|=2$).
- E3 is an **outcome** reversal: "the step does turn, yet the background step wins".

### Checks, round 1

- **Build.** The course build (Windows Python) stayed green with no warnings after every save.
- **Tests.**
  - Overlay `node --test`: 42/42, including the new test.
  - RL Atlas `node --test`: 98/98.
  - `w5q-numbers.js`: 0 mismatches.
- **Browsers.** Chrome 158.0.8127.38 and Edge 158.0.4370.33 at 1440 and 390 px, light and dark: 56 step views each,
  counting every phone view.
  - 0 failures and 0 page errors.
  - Number lines match the engine in 56/56 views.
  - The smallest label is 11.5 px and the smallest number line 13.8 px.
  - No label leaves its panel, and the pager overlaps no label (new check).
  - The automatic move works: step 7 goes from "1/2: start" to "2/2: gain" after 5.2 s.
  - Textbook and Card are clean, with 10 chain boxes.
  - Screenshots: 64 per browser in `w5-q/chrome/` and `w5-q/msedge/`.

### Still open

- Items 1, 2 and 6 of "Open issues" above:
  - the build does not validate overlay scene names;
  - `t3-chain` lives in the scene file;
  - the config keys `formula_narrow`, `[story.numbers_narrow]` and `views` are scene-specific.
- **One sentence still depends on the screen.** "On a narrow screen the picture shows one panel at a time … tap it
  to move on" (step 1) is printed at every width.

## Polish (2026-11-24): M5-b and R4-b rechecks

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-question.md` | `69368de018342f2f63ef38c8fb2dfde161114c4bcd02f43e0f0b3468e1b6dd12` |
| `scenes/coverage.js` | `5546e173077a2fa4d39177419b6ec2431ade1c0057d9008dab9e3dc9299f2b28` |
| `tests/story-numbers.test.js` (unchanged) | `0b6545d32b18d69a7cffda658ca1ea2e381d6649e533e12ee0078be4cc612263` |
| RL Atlas `…/w5-q/w5q-check.js` | `3aaa0b93e0b83ad217ac6b11b3a1ea36433dd453745f825b3b02b8520a80fe51` |
| RL Atlas `…/w5-q/bundle-under-test.html` | `c7213f1035d74cdac2b264746b191def5df1a5e7b1113ac8d028ef4a916fb89f` |

### Fixes

| Finding | Fix |
|---|---|
| M5 N-3 | Step 8 now says what needs $s_{\max}$. The cost brackets of `t3-intervals` hold for any step. $s_{\max}$ is needed by the reduction to rays (certificate matrices positive along every direction, star-shaped sets), by the Taylor remainder over the threshold annulus, and by the tail constant, which is evaluated at $s_{\max}$. All three hold while every bounded unit cost stays within half of its parent value |
| M5 N-4 | The headline's density hypothesis now matches `t3-structural`: $C^2$ in the radius, defined for every direction, and jointly continuous together with its first two radial derivatives |
| R4 N2 | Step 1's sentence is width-neutral: "On a phone, the picture shows one panel at a time…" |
| R4 N3 | "typically **a few percent** of the advantage or less", in step 8 and in the Card |
| R4 N4 | `t3-chain` draws an arrow from the edge box to the radius box when the columns stand side by side. It is redrawn on resize; the check finds it at 1440 px. Both boxes also say it in words ("its rates also feed the radius →", "its first-order term is the edge's rate ←"), which covers the one-column layout |
| R4 N5 | The automatic move between phone views is now 10 s, up from 4.5 s. A tap still moves on and stops it for that step |

### Checks

- **Build.** The course build (Windows Python) is green, with no warnings.
- **Tests.**
  - Overlay `node --test`: 42/42.
  - `w5q-numbers.js`: 0 mismatches.
- **Browsers.** Chrome 158.0.8127.38 and Edge 158.0.4370.33 at 1440 and 390 px, light and dark: 56 step views each.
  - 0 failures and 0 page errors.
  - Number lines match the engine in 56/56 views.
  - The automatic move works: step 7 goes from view 1/2 to 2/2 after 10.6 s.
  - Textbook and Card are clean: 10 chain boxes, and the edge → radius arrow at 1440 px.
