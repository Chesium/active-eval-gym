# Beginner review R2: Stage 3 pilot (`t3-setting`, `t3-acceptance`, `t3-turn`, `t3-edge`)

**Reviewer.** R2, beginner reviewer (pilot). I wrote none of these lessons and did not review the toolbox.
This is an agent's reading, not evidence from a human beginner.

**Reading as.** I read as the declared reader: high-school algebra, one-variable calculus, vectors as lists,
matrix multiplication, finite probability, plus the toolbox stations (`content/20-proof-toolbox/`) as
prerequisites. I attempted every reader task and exercise before reading its answer. Every worked number I
recomputed by hand is marked "checked".

**Date.** 2026-11-23. Review window 13:39–13:50 EST.

**Rubric.** `rl_atlas/.agents/skills/atlas-writing/references/rewrite-workflow.md`, "Beginner reviewer" and
acceptance gate 1. The plan is at §0 (reader tasks) and §2 (links 1 and 3); the route contract has the station
records and notation.

## File hashes (sha256)

The hashes are identical at the start (13:39) and the end (13:50) of the review. No edit landed while I worked.
The notation patch $c(\theta)\to C_\theta$ was **already present** in both `t3-setting` and `t3-acceptance` at
the first hash. Plant coverage is written $C_\theta(K)$ throughout, in the lesson text and in the figure
read-outs.

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-setting.md` | `2f342f1c59d5f53a000b4051f935bf2b27ecbb2fd1bd62920df09633f6cade4b` |
| `content/19-stage3-question/t3-acceptance.md` | `defa827a595066d0a7fa77179c977dcc9bee53633c44bc041e61309e8922532e` |
| `content/21-stage3-chain/t3-turn.md` | `ddfe97abb2b52c39dedcd6982ba404dfe56df58c94093ed849bfb64a1b58e190` |
| `content/21-stage3-chain/t3-edge.md` | `91d4284dee920f6081a898f3236db05a000a8f672dfc829e2585f0b3af3c863c` |
| `figures/t3-setting.js` | `fa41ddb3ad240e27f367f48a20b2f860153baed73dcfce269072fc3ada8499a3` |
| `figures/t3-acceptance.js` | `602e32ac1350b018cbd1a4e1c793fd4ffcd07fdcccf795f7992e97c539dac0d1` |
| `figures/t3-turn.js` | `e7eb65c97a29eb7c7541cb08d741c06d93d07d66a7386ee636c7eac0dc02c43f` |
| `figures/t3-edge.js` | `8e4709fce2804b16e5c90a5ff07ef24820b2acf9ed35052a1eabfa18f927bb31` |
| `figures/tool-arrows.js` (`polarization turn`) | `1e35ca6cc1dda45d54445a9aa5b2b0fcd6b6b3c7b0a22f3a674d47607016c46f` |

## Build and rendering evidence

- **Build.** `python build.py --course course/ese6180` with Windows Python, at about 13:42.
  - Log: "overlay stage3 … 4 parts, 23 stations (14 written), 14 scripts, 1 styles, 13 sources (0 changed)".
  - It wrote `C:\C\rl_atlas\course\ese6180\rl_atlas-ese6180.html` (15.9 MB).
- **Copy under test.** I copied the output to my scratchpad (sha256 prefix `bbabe7a4cf294931`) so that other
  agents' rebuilds could not change it mid-review.
- **My figure script.** `r2-figs.js`, run with Windows Node, playwright-core and installed Chrome (headless).
  - Each of the five pilot figures, plus the `polarization turn` reuse, was captured at 1440 px (light and dark)
    and at 390 px (light).
  - For each one it records the rendered height of every SVG label, the control inventory and the read-outs, and
    it clicks every preset button in `turn-mixer` and `edge-sweep`.
  - There were no page errors and no figure overflowed its column.
  - Script, screenshots and JSON are in
    `/tmp/claude-1000/-home-chesi-active-eval-gym/863cde17-23bf-43ce-9dc3-56648d69b8a9/scratchpad/` (`r2-figs.js`,
    and `shots/*.png` plus `shots/r2-figs.json` for my own files). That `shots/` folder also holds files from
    another session (`tool-*.png`, `report.json`, `zoom-rayleigh.png`). They are not mine and I did not use them.
- **Writers' checks (not rerun).** The writers' reports show 0 view errors and 0 figure-check failures
  (`w2-p1/report-chrome.json`, `w2-p2/chrome/report.json`). I relied on them for KaTeX and overflow errors, and
  looked only at the pilot Cards they captured.

**Smallest rendered SVG label** (glyph box height in CSS px, from `getBoundingClientRect`):

| Figure | 1440 px | 390 px | Note |
|---|---|---|---|
| `cov-setting` | 16 | 11 | Strip labels shrink: the 420-unit viewBox is drawn 320 px wide |
| `ray-cost` | 15 | 15 | |
| `three-boundaries` | 16 | 16 | |
| `turn-mixer` | 20 | **9** | The 440-unit viewBox is drawn 320 px wide; $D_\lambda$, $\hat D_\lambda$ and $-b$ collide |
| `polarization turn` | 23 | 11 | |
| `edge-sweep` | **12** | **12** | Fonts of 11.5–12 units in a 360-unit viewBox render at about 10.4–11 px, at both widths |

## Summary

| Station | Critical | Moderate | Minor |
|---|---|---|---|
| `t3-setting` | 0 | 1 | 5 |
| `t3-acceptance` | 0 | 1 | 6 |
| `t3-turn` | 0 | 2 | 8 |
| `t3-edge` | 0 | 1 | 5 |

**Reader tasks** (plan §0):

| Task | Outcome |
|---|---|
| 2: on E1, read off $b$, $D_0$, $D_1$, the turn and $M_\lambda$, and verify $\bar a_1-\bar a_0=M_\lambda\lVert\hat D_1-\hat D_0\rVert$ by hand | **Done.** Help came from the text, not the figure: the read-out of `turn-mixer` lacks the components of $b$ and $D_0$, which are given only in the worked example. Hand result: $0.69552$ against $0.9685\times0.84744^2=0.69550$, with $M_\lambda=0.82071$. The plan's full Task 2 (also $\epsilon_B$ and Corollary `stage3_rate`(i)) is outside the pilot. Using $\bar g_h$ from `t3-edge`, I got $\epsilon_B=0.4130$ and the rate bound; see the cross-station note on its tightness. |
| 3: explain with the ray picture why only conditions with $J=h$ enter $\nabla_KC$ | **Done without help.** `t3-edge` Moves 1–2, the "slivers" section and $\bar\varsigma^2\hat g=g$ at the threshold start carry it. `tool-integrals`' strip example and `tool-probability` §"A set whose edge moves" prepare it. |
| 4: derive $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$ | **Done without help** (power rule and entry-wise chain rule). Checked on the worked ray: $[-0.1153\ \ 0.0617]$. |

---

## `t3-setting`

**Hash:** `2f342f1c…cade4b` (unchanged).

### Reader-task and exercise outcomes

- **Worked example (checked).** I rebuilt $B(1)K$, $G$, $W$, $WG$, $G^\top WG$ and $P_2$ by hand from the
  rounded entries. All agree to the last digit or within the stated rounding: $K^\top K$ gives $5.6117$ from
  the rounded $K$ against the printed $5.6115$, and the lesson warns about this.
- **Exercise "$P_2$ for a scalar plant": done.** $G=0.5$, $W=1.245$, $P_2=1.55625$, cost $6.225$, and
  $P_2(0)=2.44$, $P_2(1.2)=1.72$.
- **Exercise "Homogeneity and the gain": done.** $2.25\times2.2657=5.0978$, against the engine's $5.0979$
  (a rounding difference), and $9\times5.4025=48.62$. The explanation matches the answer.
- **Exercise "Which matrix is which?": done.**
- **Check yourself 1 ($S_0=0$) and 2 (degree $6$): done.**

### Findings

**S1. Moderate.** §"The gain enters through a polynomial", second bullet: "**$J$ is not quadratic in $K$.**
Doubling the start multiplies the cost by $4$. Doubling the gain does not … a factor of $1.52$."
- *Diagnosis.* For this reader "quadratic" means degree 2, as in $ak^2+bk+c$. Such a function does not scale by
  $4$ when $k$ doubles either. The argument shows that $J$ is not **homogeneous** of degree 2 in $K$, which is
  a different property from "not quadratic". This is the station's stated objective, and the one numerical
  demonstration of "not quadratic" teaches an invalid test. The scalar line that follows (degree $4=2H$) is
  the correct evidence.
- *Repair.* Rewrite the bullet: "$J$ is not a quadratic form in $K$: doubling the gain does not multiply the
  cost by $4$ (factor $1.52$). In fact its degree in $K$ can reach $2H$, as the scalar case shows." Keep the
  exercise, which is correctly about homogeneity.

**S2. Minor (honesty placement).** Example box `ex-e1` ("E1: a cart of uncertain mass") introduces E1 without
saying it was chosen. The pointer comes 15 lines later ("\ref{e1} says how it was chosen"), and the disclosure
itself is at the end of the station.
- *Diagnosis.* The disclosure is correct and plain. Its numbers match `pinned.json`, and E1 was candidate 92 in
  both search stages; see "Honesty" below. But it is not at the point of introduction. Also:
  - the ranking rule that picked candidate 92 out of the 17 is not stated ("prefer $\dot c_0>0$; largest
    $s_\star/s_{\rm end}$");
  - the quoted shares are the stage-2 values, after the amendment, and the amendment is not mentioned (stage 1
    had 14, not 17, candidates for C1–C4).
- *Repair.*
  - Add to the box: "A chosen illustration: 17 of 1,536 searched candidates (1.1%) meet the four display
    criteria; see \ref{e1}."
  - In §e1, add the ranking rule, and one clause saying the shares are from the amended second stage, which did
    not change E1.

**S3. Minor.** §"How the engine averages": "$32$ **Gauss–Legendre** nodes". The phrase recurs in `t3-edge`
§setting.
- *Diagnosis.* An unexplained term; the toolbox never defines it.
- *Repair.* "32 Gauss–Legendre nodes (a standard set of weighted sample points that integrates smooth
  functions of $\theta$ very accurately)".

**S4. Minor.** §"The stage cost …": "$S\succeq0$ … and $S\succ0$ … ([[tool-polar]])".
- *Diagnosis.*
  - `tool-polar` defines only $\succ$; $\succeq$ and the order are in `tool-matrix-order`.
  - The front matter `prereqs = ["tool-arrows","tool-probability"]` and `routes.toml` give no arrow from
    `tool-polar` or `tool-matrix-gradient` into `t3-setting`. Yet the station uses polar form (§homogeneity) and
    $g_z=\nabla_KJ$ (§polynomial). The route contract lists `tool-matrix-gradient` under Uses.
- *Repair.* Cite `tool-matrix-order` for $\succeq$, and add `tool-polar` and `tool-matrix-gradient` to the
  prerequisites or routes.

**S5. Minor.** Definition `def-domain`: "… on the **threshold annulus** at the gain $K$, defined in
[[t3-acceptance]]", and "the threshold $h>0$ of [[t3-acceptance]]".
- *Diagnosis.* The definition depends on a term from the next station. It is signposted, so the reader is not
  stuck, but the clause cannot be pictured yet.
- *Repair.* Add a parenthetical preview: "(the radii between $\sqrt{2/3}$ and $\sqrt2$ times each ray's
  threshold radius $\sqrt{h/\hat J}$)".

**S6. Minor (figure `cov-setting`).**
- *Diagnosis.*
  - The start plane has no tick marks or scale. The reader cannot check that the ellipse crosses the $x_1$-axis
    at $\bar\varsigma=1.371$, or relate it to the Rayleigh radii.
  - The gain plane shows only the $K_{\rm E1}$ ring and a label, and nothing hints that it is draggable without
    the caption.
  - In dark theme, filled and hollow starts are hard to tell apart.
  - At 390 px the strip labels are about 11 px.
- *Repair.*
  - Add ticks at $\pm1,\pm2,\pm3$, or the faint radius circles that `edge-sweep` uses.
  - Draw the $C(K)=0.7$ contour, or a "drag me" cue, in the gain plane.
  - Use a stronger fill and outline contrast in dark theme.
  - Raise the strip font at narrow widths.
- The figure otherwise does its job. **H = 2** reproduces the worked $P_2$, and the θ slider shows the heavy
  cart's ellipse shrinking.

---

## `t3-acceptance`

**Hash:** `defa827a…22532e` (unchanged).

### Reader-task and exercise outcomes

- **Checked by hand:**
  - the three E1 rays ($\bar\varsigma=1.3714,\ 1.4079,\ 2.1177$; $F$ values);
  - the annulus $[1.1198,1.9395]$;
  - the eigenvalues at $\theta=1$ (trace $1.1667$, determinant $0.3147$, roots $0.7432$ and $0.4235$);
  - the Rayleigh median $\sqrt{2\ln2}=1.1774$.
- **Exercise "Read acceptance off the cost matrix": done.** $5.098\le h$; $J(1,1)=10.253>h$; $1.4142>1.4079$.
- **Exercise "An unstable plant with a finite horizon": done.** $17.991$, $0.7455$, $4.498$; $3338.1$,
  $0.0547$, $834.5$; $1.333$, $2.7389$.
- **Exercise "Why a fixed radius has no gradient": done.**
- **Exercise "Which boundary?": done.**
- **Check yourself 1 ($2$, $0.8647$) and 2: done.**
- **Station question** (unstable-accepted, stable-rejected): answerable from §two-questions and the figure.

### Findings

**A1. Moderate.** §"Three boundaries", item 2, "The Stage 2 guard". This passage is not self-contained for the
declared reader.
- *Diagnosis.* Two paragraphs introduce a certificate and its decrease, $\lambda_{\min}$, the "Rayleigh bound",
  the operator norm $\|M\|_2$, the margin $\eta_\theta$, the margin-drop bound
  $c_\theta(\Delta K)=2\|G^\top P\|_2d_\theta+\|P\|_2d_\theta^2$, admissibility, $\kappa$ and $\rho$.
  - These are recalled from [[lyapunov-functions]], which is a *motivation* link, not a prerequisite.
  - The toolbox teaches $\lambda_{\min}$, the Rayleigh bounds and the operator norm in [[tool-matrix-order]],
    which is not cited.
  - "the margin can drop by at most …" is asserted with no derivation and no "recalled without proof" label.
  - Stability uses eigenvalues of a **non-symmetric** $G$, which can be complex. The toolbox only treats
    symmetric matrices with real eigenvalues, and $|\lambda|$ for a complex $\lambda$ is never explained.
- *Effect on the reader.* I could extract the station's point (the guard is a set of *steps* around a parent,
  and in E1 it is a disk). But I had to take the formula on trust and could not have rederived the disk radius
  $0.0463$.
- *Repair.*
  - Cite `tool-matrix-order` for $\lambda_{\min}$, Rayleigh and $\|\cdot\|_2$.
  - Label the $c_\theta$ bound "recalled from Stage 2 (report, Definition `stage2_admissibility`); not used again
    in Stage 3".
  - Fold the formulas into a collapsible "details" block, keeping the one-sentence role and the E1 disk.
  - Add one sentence: "the eigenvalues of $G$ may be complex numbers; $|\lambda|$ is then their size
    $\sqrt{(\mathrm{Re})^2+(\mathrm{Im})^2}$. At $\theta=1$ in E1 both are real."

**A2. Minor.** The same station uses $C_\theta(K)$ for plant coverage (§threshold-radius) and $c_\theta(\Delta K)$
for margin consumption (§three-boundaries).
- *Diagnosis.* The two symbols differ only by case, in one station. The setting station's own pitfall warns
  about exactly this ($\mu_\Theta$ against $\mu_\theta$). The dictionary also says "(Not $c$ …)" about plant
  coverage.
- *Repair.* Give margin consumption a walkthrough symbol, such as $\delta_\theta(\Delta K)$, and keep the
  report's $c_\theta$ in the dictionary only.

**A3. Minor.** §"The threshold annulus": "The odd constants come from the explicit-radius theorem, which keeps
every certified unit cost between $\tfrac12\hat J$ and $\tfrac32\hat J$."
- *Diagnosis.* The step from a unit-cost range to the radius range $[\sqrt{2/3}\,\bar\varsigma,\sqrt2\,\bar\varsigma]$
  is left to the reader. It is easy, but this is plan Task 5's material.
- *Repair.* Add: "because $\sqrt{h/y}$ falls as $y$ grows, unit costs $y\in[\tfrac12\hat J,\tfrac32\hat J]$ give
  threshold radii between $\sqrt{h/(\tfrac32\hat J)}=\sqrt{2/3}\,\bar\varsigma$ and
  $\sqrt{h/(\tfrac12\hat J)}=\sqrt2\,\bar\varsigma$."

**A4. Minor.** §"One threshold radius per ray": "heavier carts are handled less well", stated right after
$C_{0.5}=0.7290<C_1=0.7481$.
- *Diagnosis.* The quoted numbers contradict "monotone in mass". The figure strip also peaks near $\theta\approx0.7$.
- *Repair.* "above $\theta\approx0.7$, heavier carts are handled less well".

**A5. Minor (notation contract).**
- *Diagnosis.*
  - $\lambda$ is used for eigenvalues ("every eigenvalue $\lambda$", $\lambda_{\min}$), while the route
    contract's table reserves $\lambda$ for the mixture weight only. The contract's own row $|\lambda|_{\max}$
    already breaks that rule.
  - $\rho$ is the retained fraction here, while the contract reserves $\rho(\theta,x)$ for the joint density of
    the edge form. `t3-edge` sensibly uses $p(\theta,x)$ instead.
- *Repair.* This is a coordinator change. Amend the contract to allow $\lambda$ for eigenvalues in
  `t3-acceptance` only, and replace $\rho(\theta,x)$ with $p(\theta,x)$ in the table.

**A6. Minor (figure `three-boundaries`).**
- *Diagnosis.*
  - The guard disk is drawn to scale with radius $0.046$, which is about 2 px. It sits under the $K$ marker and
    cannot be seen. The caption asks the reader to "watch the guard disk".
  - The layer buttons ("stabilizing", "guard", "coverage") show no on/off state.
  - The "0.4" contour label overlaps the stability boundary.
- *Repair.* Add a magnified inset or a leader line labelled "guard (radius 0.046)", show a pressed state on the
  toggles, and nudge the label.
- The left panel does its job: the presets put the "unstable, accepted" dot in the hatched stretch.

**A7. Minor (figure `ray-cost`).**
- *Diagnosis.*
  - "area F(ς̄) = 0.6095" is written on the baseline, across the axis.
  - The dashed average line runs through the "C(K_E1) = 0.7000" label.
  - Clicking the right-hand panels is a control that only the caption mentions.
- *Repair.* Move the two labels, and add a small "click to choose" hint in each clickable panel.
- The four-panel decomposition, from ray to density to directions to plants, is the clearest picture of
  $C=\langle F(\bar\varsigma)\rangle$ on the route.

---

## `t3-turn`

**Hash:** `ddfe97ab…e190` (unchanged).

### Reader-task and exercise outcomes

- **Task 2: done (checked).**
  - Inputs from the text: $D_0=[-0.9313\ \ -0.5677]$ and $b=[1.1792\ \ -0.6956]$.
  - Move 1: $D_1=[-1.1172\ \ 0.3798]$, with $\|D_1\|=1.1800$.
  - Unit directions and turn: $\hat D_0=[-0.8539\ \ -0.5205]$, $\hat D_1=[-0.9468\ \ 0.3218]$, turn
    $[-0.0929\ \ 0.8423]$ of length $0.84744$.
  - Band rates: $\bar a_0=0.64482$ and $\bar a_1=1.34034$, a difference of $0.69552$.
  - Factored form: coefficient $0.96845$, $M_\lambda=0.82071$, and $M_\lambda\|\text{turn}\|=0.69550$.
  - The figure read-out confirms $D_1$, the norms, the turn, $\bar a_0$, $\bar a_1$ and $M_\lambda$. It does not
    print $b$ or $D_0$; see T10.
- **Exercise "E2, by hand": done (checked).** $\|D_0\|=1.43304$, $D_1=[0.97917;\ 0.6]$, turn length
  $0.43912$, $\bar a_0=0.64228$, $\bar a_1=1.00188$, coefficient $1.86489$, $M_\lambda=0.81891$.
- **Exercise "Why is the sign automatic?": done.**
- **Exercise "Polarization needs unit length": done (checked).** $0.5676$, $-0.3648$, $0.4662$. I also checked
  that the asymmetry is $\|D_1\|^2-\|D_0\|^2$.
- **Exercise "The price of the turn": done (checked).** $0.6990$, difference $0.3916$.
- **Exercise "The jump": done.** $\lambda^\ast=0.5944$.
- **Exercise "$M_\lambda$ does not vanish with the turn": done with help.**
  - I had to accept the step "$\hat D_\lambda$ moves away from $\hat D_0$ along the part of $-\lambda(D_0+b)$
    perpendicular to $\hat D_0$". The toolbox does not show how normalizing a vector changes its direction.
  - $\|b_\perp\|=1.2077$ (checked).
- **Station questions.**
  - "Why is the sign automatic?" Answered by the "What falls out" paragraph and the exercise.
  - "What does the lemma not say about coverage?" Answered by §scope, which is exemplary.

### "Why the statement looks like this"

**It reads as a derivation, not an assertion.**
- Goal, obstacle (three unrelated arrows), Move 1 (linearity relates them), solving for $b$, obstacle 2,
  Move 2 (isosceles triangle): the coefficient $(\|D_1\|+(1-\lambda)\|D_0\|)/(2\lambda)$ is visibly the
  leftover of the substitution. The cancellation of the two minus signs is named as the content of "turning
  toward the band helps the band".
- The factoring into $M_\lambda\|\text{turn}\|$ is justified by what link 4 does. I could verify it with
  Cauchy–Schwarz: $\langle b-\bar g_h,\text{turn}\rangle\ge-\epsilon_B\|\text{turn}\|$.
- "Size and sign come from different places" is a valuable extra.
- Two small things weaken the "derived" feel (T4, T5).

### Findings

**T1. Moderate (honesty).** E1c appears in the worked example ("The conflict variant E1c turns by $145.3^\circ$ …")
and as the **E1c** button of `turn-mixer`, with no selection disclosure. The figure caption does not mention
the button at all.
- *Diagnosis.* This is E1c's first appearance on the pilot route. The route contract requires saying that it is
  a chosen illustration and that its search was amended. Per `pinned.json`, E1c is one of **3 of 1,536
  candidates (0.2%)** that meet all five criteria. It was found only in the second stage, which used a 25×
  larger scan cap; the stage-1 choice was a declared fallback.
- *Repair.* After the E1c sentence, add: "E1c is also a chosen illustration: 3 of the 1,536 candidates (0.2%)
  meet all five criteria, found after a declared amendment of the search ([[t3-limits]])." Mention the E1c
  button in the caption.

**T2. Moderate (figure readability).** `turn-mixer` at 390 px.
- *Diagnosis.* The SVG labels scale with the 440-unit viewBox to about 9–13 px. Among the roughly 60 training
  arrows, the labels $D_\lambda$, $\hat D_\lambda$ and $-b$ overlap one another. This is the figure for Task 2.
  At 1440 px it is clear: the dotted mixing segment, the pink chord and the thick $M_\lambda$ shadow all read
  well.
- *Repair.* Set label font sizes in viewBox units divided by the rendered scale, so they keep at least 12 px.
  On narrow screens, either dim or drop the condition arrows, or add a toggle such as "condition arrows:
  on/off".

**T3. Minor (notation overloads).**
- *Diagnosis.*
  - $F_\nu$, $F_q$ for the training objective, while three adjacent stations use $F$ for the radial CDF. The
    route contract's table does not list the objective symbol.
  - $\nu$ is "a law" in §setting ("For a law $\nu$, the training objective is $F_\nu$") and a **weight** in the
    proof of (iii) ("$\nu=(\lambda'-\lambda)/(1-\lambda)$ … mixing … at weight $\nu$"). The direction law
    $\nu_\theta$ is a third meaning on the route.
  - $c$ is a positive multiple ($D_0=c\,b$). From `t3-rate` on it is the conflict scalar.
- *Repair.*
  - Write the objective as $L_\nu$ (or keep $F_q$, add it to the notation table, and flag it against the
    radial CDF).
  - Rename the weight in (iii) to $\beta$.
  - Write $D_0=\gamma b$.

**T4. Minor.** §"The objects, recalled", last lines: "Finally, the lemma names one number … $M_\lambda=\dots$".
- *Diagnosis.* $M_\lambda$'s formula is printed before the derivation, so the reader first meets it as a
  definition to accept. The "why" section then recovers it.
- *Repair.* Move the definition to after "What falls out". Or add "(the next section shows where this
  expression comes from)".

**T5. Minor.** §why, "Why the lemma writes this as …": "Coverage responds not to $b$ but to the threshold mean
$\bar g_h$ ([[t3-edge]])".
- *Diagnosis.* On the route, $\bar g_h$ is defined only in `t3-edge`, which comes later.
- *Repair.* Gloss it in place: "the mean cost gradient over the conditions whose cost is exactly $h$".

**T6. Minor.** §question, "Per unit of step length": "… the actual move $s^\ast(\alpha D)\,\alpha D=s^\ast(D)\,D$
is unchanged. So the arms differ … only in direction. Comparing their unit directions at a common length $s$
isolates that difference." `t3-acceptance` ends with the same compressed reasoning ("That is why Stage 3
compares … at equal length").
- *Diagnosis.* A guard-limited move depends only on the direction. Its *length*, however, generally differs
  between the two directions. It is equal only when the guard is a disk, as in E1, where $m=1$
  (`t3-acceptance` §three-boundaries). A careful reader asks why equal length is then the right comparison.
- *Repair.* Add one sentence: "When the guard is a disk (one input, as in E1), the two full-capacity moves have
  the same length. In general, equal length is the comparison this lemma chooses, and unequal lengths are
  treated in Remark `stage3_scope`."

**T7. Minor.** §non-example, "The same mechanism in the Stage 2 counterexample": the plants, start, $H$, $K$
and $h$ are given, but not the weights.
- *Diagnosis.* I could only reproduce $1.25\to1.09$ and $1.49$ after guessing $q=1$, $r=0$.
- *Repair.* Add "(stage cost $x^2$: $Q=1$, $R=0$)".

**T8. Minor.** §setting, the E1 training grid.
- *Diagnosis.* Three choices are unexplained:
  - why directions run only over $0^\circ$–$150^\circ$ (opposite directions have equal cost);
  - where $w=1.016$ comes from ($0.1h$, `wRel` in `pinned.json`);
  - where $\lambda=0.75$ comes from (a value on the search grid).
- *Repair.* Add one clause for each.

**T9. Minor.** Exercise "$M_\lambda$ does not vanish with the turn".
- *Diagnosis.* The normalization step, quoted under the exercise outcomes above, is asserted.
- *Repair.* Add one line. To first order in $\lambda$, $D_\lambda=D_0-\lambda(D_0+b)$. Normalizing removes any
  change along $\hat D_0$, so only the perpendicular part, $-\lambda b_\perp$, turns the direction. A sketch
  helps.

**T10. Minor (figures `turn-mixer`, `polarization turn`).**
- *Diagnosis.*
  - The `turn-mixer` read-out prints $D_1$ and the norms but not the components of $b$ and $D_0$, so Task 2 needs
    the text.
  - The **E5, low h: jump** preset opens at $\lambda=0.50$, below the jump, and the read-out then says
    "no turn". A reader who just pressed "jump" sees none.
  - `polarization turn` opens at $53.1^\circ$ rather than E1's $50.1^\circ$, and its read-out uses $n$, which
    only `tool-arrows` defines.
- *Repair.*
  - Print $b$ and $D_0$ in the read-out.
  - Open that preset at $\lambda=0.62$, or add "drag $\lambda$ past $0.594$".
  - Default the polarization figure to E1's unit directions, and write "unit chord direction" instead of $n$.

---

## `t3-edge`

**Hash:** `91d4284d…c863c` (unchanged).

### Reader-task and exercise outcomes

- **Task 3: done without help.**
  - On each ray the accepted set is $[0,\bar\varsigma]$, and the gain moves only $\bar\varsigma$.
  - By Leibniz, $\nabla F(\bar\varsigma)=f(\bar\varsigma)\nabla\bar\varsigma$: only the density at the edge enters.
  - $\bar\varsigma^2\hat g$ is the gradient of the threshold start, whose cost is $h$.
  - The sliver numbers make it concrete: gained $0.003712$, lost $0.000134$ at $s=0.1$.
- **Task 4: done without help.** Hand result on the worked ray: $\bar\varsigma^3/(2h)=0.12708$ and
  $\nabla\bar\varsigma=[-0.1153\ \ 0.0617]$.
- **Worked numbers checked by hand.**
  - The worked ray: $\bar\varsigma=1.3720$, $f=0.5353$, $\omega=0.06803$, $a_0=0.5218$, $a_1=1.0152$,
    $\omega a_1=0.0691$.
  - $\nabla C=-f_J\bar g_h=[-0.03657\ \ 0.00923]$.
  - $\dot c_0=0.02642$ and $\dot c_1=0.03759$, from the unit directions of `t3-turn`.
- **Exercise "Derive $\nabla\bar\varsigma$": done.** See E5 on what it tests.
- **Exercise "The cost density on one ray": done (checked).** $0.03614$.
- **Exercise "Why only the edge?": done.** The second Leibniz term is stated in `tool-integrals`.
- **Exercise "From the gradient to the rose": done.**
- **Exercise "How fast the quotient converges": done (checked).** $-0.0182$, $-0.0180$, $-0.0180$.
- **Exercise "The unreachable threshold": done.**
- **Station question** ("Why do starts away from the threshold not enter, to first order?"): answered by Move 2
  and §slivers.

### "Why the statement looks like this"

**Derived.**
- Moves 1–4 produce the raw formula $-\langle\omega\hat g\rangle$.
- Move 5 then *earns* $f_J(h)$: the same computation in $h$ instead of $K$ yields
  $\langle f\bar\varsigma/(2h)\rangle$, which is the density of the cost because $C(h)$ is the cost's CDF.
- The split $\omega\hat g=\big(f\bar\varsigma/(2h)\big)\cdot\big(\bar\varsigma^2\hat g\big)$ shows exactly why
  $f_J(h)$ is pulled out and why the rest is a mean of threshold gradients.
- "Why this shape" ties the result to the band lemma. That is a forward reference on this route, but it is
  honest motivation.

### Findings

**E1. Moderate (terminology).** "Robustness edge" is defined two ways on the route.
- *Diagnosis.*
  - `t3-acceptance` §edge and its dictionary: "The report calls the slice of the edge at one fixed start the
    **robustness edge** $\Gamma_x(h)$: the plants at which that start sits exactly at the threshold."
  - `t3-edge`, after the Statement: "The name: the **robustness edge** is the set of conditions sitting exactly
    at the threshold, $J_K(z)=h$."
  - `t3-edge` §parameter then returns to "the robustness edge of that start … $\Gamma_x(h)$".
  - The theorem's title, the station title and the Card's hero all use the term. The reader is left unsure
    whether it is the whole set $\{J=h\}$ (a set of conditions) or a set of plants.
- *Repair.* Use "the edge" for $\{J=h\}$, as `t3-acceptance` does. Rewrite the "The name" paragraph:
  "The report's name refers to this edge. Its slice at a fixed start, $\Gamma_x(h)$, is what the report calls
  the robustness edge; in ray form the edge is one threshold start per ray."

**E2. Minor.** §setting, Threshold radius: "The threshold annulus is $\sqrt{2/3}\,\bar\varsigma\le\varsigma\le\sqrt2\,\bar\varsigma$,
the **radii whose unit cost** is between $\hat J/2$ and $3\hat J/2$."
- *Diagnosis.* A radius does not have a unit cost; a direction does.
- *Repair.* "the threshold radii $\sqrt{h/y}$ obtained when the unit cost $y$ ranges between $\hat J/2$ and
  $3\hat J/2$". This is the same one-liner as A3.

**E3. Minor.** Move 2: "write the accepted mass as a fixed part plus the area … $F(\varsigma_{\rm in})+\int_{\varsigma_{\rm in}}^{\bar\varsigma}f$".
- *Diagnosis.* The text does not say why the split is at $\varsigma_{\rm in}$. The reason is that the density is
  assumed continuous only on the annulus, while `tool-integrals`' Leibniz rule needs continuity on the whole
  interval. Step 4 of the proof uses the split but does not explain it either.
- *Repair.* Add one clause: "split there because the density is only assumed continuous on the annulus".

**E4. Minor.** The Statement says "$C$ is differentiable at $K$". Proof Step 6: "A function whose partial
derivatives exist and are continuous near a point is differentiable there".
- *Diagnosis.* Multivariable differentiability is never defined for this reader. `tool-matrix-gradient` gives
  the directional-derivative formula under continuous partials, but never uses the word.
- *Repair.* Add one sentence: "differentiable at $K$: for every direction $V$, $C(K+sV)=C(K)+s\langle\nabla C,V\rangle$
  plus a remainder that is small compared with $s$; continuous partials guarantee it ([[tool-matrix-gradient]])."

**E5. Minor.** Exercise "Derive $\nabla\bar\varsigma$".
- *Diagnosis.* The derivation is printed in full in `tool-integrals` §radius-gradient, in Move 3 and in proof
  Step 5. The exercise tests recall.
- *Repair.* Keep the numerical check, and swap the derivation for a variant: derive $\partial\bar\varsigma/\partial h$,
  or the gradient of the accepted mass $F(\bar\varsigma)$ for the uniform-disk radius of the non-example.

**E6. Minor (figure `edge-sweep`).**
- *Diagnosis.*
  - Labels render at about 10.4–11 px even at 1440 px, because two 324 px panels are drawn from a 360-unit
    viewBox.
  - At large $s$ with ×10, for example $s=0.5$ and $\theta=0.503$, the drawn "after" edge becomes a peanut
    shape. The true acceptable set is still an ellipse; the per-ray ×10 exaggeration distorts it.
  - The read-out's "(ratio 0.952)" is unexplained.
  - "this plant's rate $\langle\omega a_1\rangle$" uses $\langle\cdot\rangle$ for an average over directions
    only, while the station defines it over plants and directions.
  - The button label "true" is cryptic without the caption.
- *Repair.*
  - Raise the label font.
  - Default to "true" widths above some $s$, or print "(shape exaggerated)" on the panel.
  - Write "ratio = quotient / $\dot c_1$".
  - Write "this plant's average over directions".
  - Label the button "true widths".
- The slivers are the best picture of Task 3 on the route. Sliding $s$ down and watching the quotient approach
  $\dot c_1$ is effective.

---

## Honesty check

- **The E1 disclosure is correct, and the 0.2% in the review brief is not E1's share.**
  - `pinned.json` records that E1 required C1–C4: 17 of 1,536 candidates, 1.1%. It was candidate 92 in both
    stage 1 and stage 2.
  - 0.2% (3 candidates) is the C1–C5 share, which applies to **E1c**.
  - `t3-setting` quotes 1.1% (17) and says plainly "E1 is a chosen illustration, not a typical family", and that
    nothing in that station depends on the choice.
  - `t3-acceptance` points back to that section.
  - `t3-turn` gives the 9.1% turn share and says that the identity holds for every candidate while a large turn
    does not.
  - `t3-edge` says that E1 was chosen for its turn and not for that theorem.
  - Placement is imperfect (S2). E1c lacks a disclosure (T1).
- **Audit corrections and status are clearly labelled.**
  - F8 in `t3-setting`; F2 in `t3-acceptance` and `t3-edge`; F1 and F5 in `t3-turn`, with a dedicated remark,
    E1's $-0.8207$, and the jump non-example; F9 in `t3-edge`; F3 noted; F4 deferred to `t3-edge-parameter`.
  - The fixed-reset gradient is presented as open in both places it arises.
  - Status sections separate "proved in the notes", "audited by an agent (not the author)", "report text pending
    the author's revision" and "checked numerically (evidence, not proof)". Source review stays `pending`.
  - `t3-edge` states that a literature check is pending and claims no novelty.

## Cross-station continuity (setting → acceptance → turn → edge)

- **setting → acceptance: smooth.** `t3-acceptance` recalls exactly what it uses. The ray picture
  ($J=\varsigma^2\hat J$, then $\bar\varsigma$, then $F(\bar\varsigma)$, then $C_\theta$, then $C$) builds in the
  order `t3-edge` later differentiates. $f_J(h)$ and the $f_J(h)>0$ non-example arrive before they are needed.
- **acceptance → turn: a gap, because `t3-arms` is unwritten.**
  - The route jumps from coverage under the reference law to training on a 54-point grid. The band, $q_{\rm base}$,
    $q_{\rm tar}$, $\lambda$, $w$, $D_0$ and $D_1$ are met for the first time in `t3-turn`'s recall section.
  - That section is good enough for Task 2, and `tool-matrix-gradient` supplies steepest descent. But the change
    of subject is abrupt, and the "equal length" rationale is compressed in both stations (T6).
  - `t3-arms` should exist before rollout.
- **turn → edge: good.** `t3-edge` reuses $\hat D_0$ and $\hat D_1$ for $\dot c_i$, and its $\bar g_h$ is what
  `t3-turn`'s "why factored" promised. In the built atlas, however, `t3-edge`'s Previous link is `t3-band`
  ("Band training ascends a smoothed coverage"), which is unwritten. `t3-edge`'s "Why this shape" leans on it.
- **Notation.** It is consistent along the route, except for these points:
  - "robustness edge" (E1);
  - $C_\theta$ against $c_\theta$ (A2);
  - $F$, $\nu$ and $c$ (T3);
  - $\lambda$ and $\rho$ against the contract (A5).
- **Duplication.** The $\nabla\bar\varsigma$ derivation appears four times (`tool-integrals`, Move 3, proof
  Step 5, and the exercise). Polarization is re-proved in `t3-turn`, which is a helpful local recall. The rest
  is acceptable.
- **Note for the `t3-rate` writer (outside this pilot, from the engine).** In E1 at $\lambda=0.75$, the band
  error $b-\bar g_h$ is almost exactly opposite to the turn: $\cos=-0.99997$.
  - So Corollary `stage3_rate`(i) holds with near-equality: the bound $f_J\|\text{turn}\|(M_\lambda-\epsilon_B)=0.0111737$
    against the true $\dot c_1-\dot c_0=0.0111741$.
  - At $\lambda=0.25$, $0.5$ and $0.9$ the cosine is $-0.961$, $-0.992$ and $-0.997$.
  - A reader doing the full Task 2 on E1 may conclude that the bound is always tight. Say that it is near-tight
    for E1 and why (the band error happens to point against the turn).

## What worked

- **Order and rigour of the derivations.** Every station proves what it uses, or labels what it does not (the
  stability converse is "used without proof"). The isosceles-triangle explanation of polarization, with the
  `polarization turn` figure, makes the automatic sign feel inevitable.
- **The "Why the statement looks like this" sections** in `t3-turn` and `t3-edge` meet the plan's goal: $M_\lambda$'s
  coefficient and $f_J(h)$ both appear as leftovers of a derivation, and each factoring has a stated purpose.
- **Worked numbers reproduce by hand.** Every worked number I recomputed agreed, and every exercise has a
  solution with engine values.
- **Non-examples are well chosen.**
  - The unreachable threshold, in two stations, makes F2 concrete.
  - E5's two thresholds show "no turn" and "the jump".
  - The fixed-radius staircase, with its jump list, shows why a density is needed.
  - The E4 recall shows that targeting can serve the band and lose coverage.
- **The scope sections**, especially `t3-turn` §"What the lemma does not say", tell the reader exactly what is
  *not* claimed.
- **Figures.**
  - `ray-cost` and `edge-sweep` (slivers plus the convergence read-out) are the strongest teaching pictures.
  - `three-boundaries`' presets answer the station's two questions directly.
  - Every read-out matches the text's numbers.
- **The Cards** are compact and distinct from the Textbooks.

---

## Recheck 1 (R2-b, 2026-11-23, 14:12–14:18 EST)

**Scope.**
- The same weak-background reader re-read all four patched lessons in full against W2-P1's "Patch round 1" and
  "ρ → ρ_ret" notes and W2-P2's "Patch round 1".
- I re-attempted reader task 2 and every changed exercise.
- I rebuilt with Windows Python. The log reported 14 stations written, 16 scripts and 0 changed sources; the
  output (16.1 MB) is copied to the scratchpad with sha256 prefix `7caaeaf1134c045e`.
- I drove the copy with my own script in Chrome, headless:
  `/tmp/claude-1000/-home-chesi-active-eval-gym/863cde17-23bf-43ce-9dc3-56648d69b8a9/scratchpad/r2b/r2b-figs.js`
  and `r2b/clip.js`; screenshots and JSON are in `r2b/shots/`.
- It covered all five pilot figures plus `polarization turn`, at 1440 px (light and dark) and 390 px (light). It
  measured label sizes, label overlaps and labels clipped outside their SVG, clicked every `turn-mixer` family at
  both widths, and measured the drawn $M_\lambda$ shadow against the unit circle.
- No page errors and no figure overflow.

### Hashes rechecked (sha256)

They are identical at 14:12 and at 14:18, and match both handoffs.

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-setting.md` | `3f35c1147c8b412f8e87fab06e7ac7640303535f98804658bbc4407b52256bd4` |
| `content/19-stage3-question/t3-acceptance.md` | `7bf22bf8004b8dfdeca3f151929907075c27c270e159508b93ba2d6a1880d08b` |
| `content/21-stage3-chain/t3-turn.md` | `c2c2396f6cabc280f7c988d25998320a3b8e6caab9e92b8d8534a87895296eca` |
| `content/21-stage3-chain/t3-edge.md` | `22896f62ff2d6f14bfe564bac60e5b273515efbb4c2e015f1cf878c3a86779ff` |
| `figures/t3-setting.js` | `81bc97845dec3c9ee8b75b7b06fefd39dfd670829a72de0c832b9ce9f76dfacb` |
| `figures/t3-acceptance.js` | `5f25e34e829a861c4c4b058a683b815eeda9eb21e3fab58afa07b0005cf77abc` |
| `figures/t3-turn.js` | `0df7a07bfe1df6df5c8b7bdc0d02b6ffe173c36f05eb249f5797249150fc8d23` |
| `figures/t3-edge.js` | `99ebad35bd9edeec90888117aff4c6b0a459540f5385dbd2b6f02be31b53c151` |
| `figures/tool-arrows.js` | `daebbc8047e0f774ab3374849641b41b7b1032093cb5a2203f5c6b0f0bb94be6` (changed since review 1; W2-T1's file) |

### An error in my first review

My first pass called the `turn-mixer` $M_\lambda$ shadow "thick and reading well". The math reviewer's M1 T-1
(critical) found it drawn at length $M_\lambda/\|\text{turn}\|$, which is $0.9685$ of the radius in E1 instead of
$0.8207$. I had compared read-outs, not geometry. **Recheck:** I measured the drawn shadow divided by the circle
radius at both widths:
- E1: $0.820$ (read-out $M_\lambda=0.8207$);
- E1c: $4.117$ ($4.1168$);
- E5, low h: $0.223$ ($0.2230$).

The dotted perpendicular drop from the tip of $-b$ is visible. **Resolved.**

### Requested checks

**Reader task 2 from the figure alone: done.**
- The `turn-mixer` read-out now prints $D_0=[-0.9313\ \ -0.5677]$, $b=[1.1792\ \ -0.6956]$, $\|D_0\|$, $\|b\|$
  and $D_1=[-1.1172\ \ 0.3798]$ with $\|D_1\|$.
- From these alone I formed $\hat D_0$ and $\hat D_1$, the turn ($0.84744$), $\bar a_0=0.64482$ and
  $\bar a_1=1.34034$.
- I verified $0.69552$ against $0.96845\times0.71816=0.69550=M_\lambda\|\text{turn}\|$.
- No text was needed.

**E1c disclosure: resolved.** It appears in three places:
- the worked example: "one of 3 of the 1,536 candidates (0.2%) that meet all five selection criteria … found
  only after the search was amended";
- the caption;
- the figure, which shows the same sentence whenever **E1c** is selected (checked in the DOM at both widths).

**`turn-mixer` labels at 390 px: resolved.**
- The smallest label is 12 px at 390 (20 px at 1440).
- There are **no overlapping labels** for E1, E1c, E5 and E5 low h, at both widths.
- The plot is still busy at 390, but $D_\lambda$, $\hat D_\lambda$, $-b$, turn, $M_\lambda$, $\hat D_0$ and
  $D_0$ are all legible.

**Edge terminology across the four stations: consistent.**
- "Acceptance edge" means $\{J=h\}$ in `t3-acceptance` (intro, §edge, the three boundaries, Uses, Card and
  dictionary) and in `t3-edge` (§setting bullet, "The name", §slivers heading).
- "Robustness edge" appears **only** for $\Gamma_x(h)$, a set of plants. It is used in `t3-acceptance` §edge
  and its dictionary, in `t3-edge` §setting, "The name" and §parameter, and in the report's quoted theorem
  title.
- The rendered map title is "Coverage moves only at the acceptance edge". `t3-edge-parameter` is titled
  "The robustness edge in parameter space", which is consistent.
- Bare "the edge" in `t3-edge` Moves 2–3, Steps 3–5 and §slivers means the per-ray threshold point. That reads
  naturally after the §setting bullet.
- `t3-turn` and `t3-setting` use neither term. Two nits are noted as N7.

### Original findings

| Finding | Severity | Status | Note |
|---|---|---|---|
| S1 "not quadratic" from doubling | moderate | **Resolved**, with a new minor N1 | The degree argument is now made, and doubling is presented as non-homogeneity. I checked the tiny example: $2k^2-2k^3+k^4$ is $8$ at $k=2$ and $45$ at $k=3$. |
| S2 E1 disclosure placement | minor | Resolved | Example box: 17 of 1,536 (1.1%). §e1 gives the ranking rule and the amendment (14 → 17, E1 unchanged), checked against `pinned.json`. |
| S3 Gauss–Legendre | minor | Resolved | Glossed in `t3-setting`. `t3-edge` §setting keeps the bare term, which is acceptable once glossed upstream. |
| S4 ⪰ source; prerequisites | minor | Resolved | `tool-matrix-order` cited; prerequisites now include `tool-polar` and `tool-matrix-gradient`. |
| S5 annulus before its definition | minor | Resolved | Preview parenthetical. |
| S6 `cov-setting` | minor | Resolved, with a new minor N6 | Ticks at ±1…±3, "drag K" cue, filled and hollow starts clear in dark theme, strip readable at 390. |
| A1 guard not self-contained | moderate | **Resolved** | `tool-matrix-order` recalled. The margin-drop bound is now derived; I followed the expansion and both Cauchy–Schwarz bounds. Complex eigenvalues and $\sqrt{\det G}$ are explained. "Stage 3 never uses $\delta_\theta$ again." The section is longer, but each step is checkable. See N2–N4. |
| A2 $C_\theta$ vs $c_\theta$ | minor | Resolved (N3 is a leftover) | $\delta_\theta(\Delta K)$, with the report's $c_\theta$ in the dictionary. |
| A3 annulus one-liner | minor | Resolved | |
| A4 "heavier carts" | minor | Resolved | Peak at θ ≈ 0.7 (0.7660), not monotone. |
| A5 λ and ρ vs the contract | minor | Resolved | Coordinator amended the contract (λ allowed for eigenvalues, $\rho_{\rm ret}$ for the retained fraction); `t3-edge` uses $\rho(\theta,x)$ for the density. |
| A6 `three-boundaries` | minor | Resolved | A ×9 inset shows the guard disk (radius 0.046); toggles show ✓ and ○ (checked by DOM); contour labels moved. |
| A7 `ray-cost` | minor | Resolved, with a new minor N5 | Labels moved, and "(click: pick)" added to the panel titles. |
| T1 E1c disclosure | moderate | **Resolved** | See above. |
| T2 `turn-mixer` at 390 px | moderate | **Resolved** | See above. |
| T3 $F$, $\nu$, $c$ overloads | minor | Resolved | Generic law $\pi$; local $\beta$ and $\gamma$; $F_\pi$ flagged against the radial CDF. |
| T4 $M_\lambda$ before its derivation | minor | Resolved | "for now, read it as a name". |
| T5 $\bar g_h$ forward reference | minor | Resolved | Glossed in place. |
| T6 equal-length rationale | minor | Resolved | `t3-turn` says equal length is automatic for a disk guard and a chosen comparison otherwise. `t3-acceptance`'s new "Why the guard makes only the direction matter" is consistent with it. |
| T7 E4 weights | minor | Resolved | $Q=1$, $R=0$. I reproduced $1.25\to1.09$ and $1.49$. |
| T8 grid choices | minor | Resolved | Half circle, $w=0.1h$, λ on the search grid. |
| T9 normalization step | minor | Resolved | Exercise outcome upgraded to **done without help**: $\hat D_\lambda\approx\hat D_0-\lambda b_\perp/\|D_0\|$ is now spelled out. |
| T10 figure read-out and presets | minor | **Partly** | The `turn-mixer` parts are fixed: $D_0$ and $b$ printed, and E5 low h opens at λ = 0.62 with a note (λ\* = 0.5945). The `polarization turn` parts are unchanged: it still opens at 53.1° rather than E1's 50.1°, and its read-out still uses $n$. Both belong to W2-T1's `tool-arrows.js`, which W2-P2 deferred. |
| E1 "robustness edge" two ways | moderate | **Resolved** | See above. |
| E2 "radii whose unit cost" | minor | Resolved | |
| E3 why split at $\varsigma_{\rm in}$ | minor | Resolved | |
| E4 "differentiable" undefined | minor | Resolved | A one-paragraph definition sits next to the statement. |
| E5 derivation exercise tests recall | minor | Partly (accepted) | (a) is kept, with "without looking at Move 3" (the coordinator's brief requires it). New part (b), $\partial\bar\varsigma/\partial h$: **done**, $0.06751$ and $0.03614$. |
| E6 `edge-sweep` | minor | Resolved | Labels at least 14 px at both widths with no overlaps; "edge shift drawn ×10: shape exaggerated" printed on the panel; "ratio = quotient / $\dot c_i$"; the per-plant rate is explained; the button reads "true widths". |

**Changed exercises re-attempted.** All done:
- `t3-edge` (b), above;
- the quotient exercise with its 8-decimal inputs: $-0.01820$, $-0.01806$, $-0.01805$;
- the `t3-setting` tiny example;
- E4 in `t3-turn`.

### New findings

**N1. Minor.** `t3-setting` §polynomial: "**$J$ is not quadratic in $K$ once $H\ge2$.** … each entry of … $G^\top W_KG$ … has terms of degree $4$."
- *Diagnosis.* This is false when $R=0$, because then $W_K=Q$ has degree 0.
- The walkthrough's own E4 in `t3-turn` ($Q=1$, $R=0$, $H=2$) has $P_2=1+(\theta-k)^2$, which is quadratic
  in $k$. A reader who checks E4 against this bullet will be confused.
- The tiny example's last sentence states the right condition ("whenever $r$ and $b$ are nonzero").
- *Repair.* Write "once $H\ge2$ and $R\succ0$ with $B(\theta)\ne0$, as in E1".

**N2. Minor.** `t3-acceptance` §three-boundaries, item 2: the decrease display ends in a trailing comma
("…$G_K(\theta)\big)$,") and is followed by a new paragraph, "Three facts from [[tool-matrix-order]] are recalled here".
- *Diagnosis.* The sentence never completes.
- *Repair.* End the display with a full stop, or write "…, where three facts from [[tool-matrix-order]] …".

**N3. Minor.** `t3-acceptance` exercise "Why a fixed radius has no gradient", answer: "As $K$ moves $\bar\varsigma$ by a small amount $\delta$ …".
- *Diagnosis.* $\delta$ is now the margin consumption $\delta_\theta(\Delta K)$ in the same station. The edge
  section was moved to $\Delta h$ for exactly this reason, and this sentence was missed.
- *Repair.* Write $\Delta\varsigma$.

**N4. Minor.** `t3-acceptance` "Eigenvalues may be complex": "its trajectory is $x_t=\mathrm{Re}(\lambda^tv)$, which also fails to tend to $0$ when $|\lambda|\ge1$".
- *Diagnosis.* Asserted. The reader cannot see why the real part cannot shrink while $\lambda^tv$ does not.
- *Repair.* Add one clause: write $\lambda=|\lambda|e^{i\omega}$; then
  $\mathrm{Re}(\lambda^tv)=|\lambda|^t(\cos(t\omega)\,\mathrm{Re}\,v-\sin(t\omega)\,\mathrm{Im}\,v)$, and $\mathrm{Re}\,v$
  and $\mathrm{Im}\,v$ are not parallel, so this vector does not shrink to 0. Or label the sentence "(without proof)".

**N5. Minor (`ray-cost`).** The top-right panel title "F(ς̄) on each direction of plant θ = 1.00 (click: pick)"
runs about 29 px past the right edge of its SVG at both 1440 and 390 px, so it reads "… (click:".
- *Diagnosis.* Measured with `r2b/clip.js`; it is the only clipped label in the five figures. The patch
  introduced it.
- *Repair.* Shorten it, for example "F(ς̄) per direction, θ = 1.00 (click: pick)", or wrap it.

**N6. Minor (`cov-setting`).**
- *Diagnosis.* The strip's larger fonts (16–17 units) make the end tick "2.5" overlap the axis label "θ": 14×7 px
  at 1440 and 8×5 at 390. The corner ticks "0" and "0.5" touch (6×10 px). At 1440 the strip's tick labels are
  also noticeably larger than the two panels above.
- *Repair.* Move "θ" below or right of the last tick, and scale the strip font up only at narrow widths.

**N7. Nit (terminology).**
- `t3-setting`'s first sentence says "near the **acceptance boundary**". That is the plan's informal wording, a
  third name for the same set.
- `t3-edge`'s theorem box says "Coverage moves only at **the edge**", while the station title says "the
  acceptance edge".
- *Repair.* Add "(the acceptance edge of [[t3-acceptance]])" to the first, and "acceptance" to the box heading.

### Still open (not in these writers' files)

- **The acceptance → turn gap.** `t3-arms` is still unwritten.
- **The t3-band link.** `t3-edge`'s Previous link is the unwritten `t3-band`.
- **The `t3-rate` near-tightness note.** In E1, $\cos(b-\bar g_h,\text{turn})=-0.99997$.

### Recheck verdict

- All 5 moderate findings are resolved: S1, A1, T1, T2 and E1. The math reviewer's critical $M_\lambda$-shadow
  error, which I missed, is also verified fixed.
- Of the 24 minor findings, 22 are resolved and 2 are partly resolved: T10 (the `polarization` defaults, owned
  by W2-T1) and E5 (accepted as is).
- The patches introduced 6 new minor findings (N1–N6) and 1 terminology nit (N7). None is critical or moderate.
- Reader tasks 2, 3 and 4 are all done. Task 2 now works from the figure alone.

### Addendum: edits that landed during this recheck (14:19–14:22 EST)

Three lessons were edited at 14:19:24–14:19:39, after my 14:18 snapshot. These edits apply the math reviewer's
Recheck 1 items N-1, N-2 and N-3; no handoff note yet. Hashes at 14:21:54, stable since 14:19:39:

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-setting.md` | `b8fe5e0668f965836eb30d442e1c96865b21e7b4be8a3ffb45909a70838e9ddc` |
| `content/19-stage3-question/t3-acceptance.md` | `d9f7fc92469b7760ee04d260383c71390743c937bf504cd05817f887f08d2958` |
| `content/21-stage3-chain/t3-edge.md` | `c2376b4dac9954d5d2f5ba4c93e900d881451532abac4c819b36bf7a0443e90e` |
| `t3-turn.md` and all four figure modules | unchanged from the table above |

I re-read the changed passages as the same reader:

- **`t3-setting` §polynomial: N1 resolved.**
  - The bullet now reads "**$J$ is in general not quadratic in $K$**".
  - It splits into $R\ne0$ (degree 4 can appear at $H=2$) and $R=0$ ($P_2=Q+G^\top QG$ is exactly quadratic;
    degree 4 first appears at $H=3$).
  - It cites E4 as the $R=0$ case. I checked $1+k^2$ and $1+(1-k)^2$, which give $1.25$ at $k=0.5$.
  - The general bound $2H-2$ for $R=0$ follows from the degree count.
- **`t3-edge`, "Differentiable at $K$": rewritten. E4 stays resolved.**
  - The definition is now $C(K+\Delta)=C(K)+\langle\nabla C,\Delta\rangle+o(\|\Delta\|)$, with $o(\cdot)$
    explained in words in the same sentence.
  - Directional rates are derived from it, with the remark that the converse is weaker.
  - The standard theorem is labelled "not proved here", and proof Step 6 now points back to it.
  - Denser than before, but self-contained for this reader. No new finding.
- **`t3-acceptance`, `three-boundaries` caption:** "about $3.5$ drawing units across (the figure is $320$ units
  wide)". The claim is correct per the math review, and it is understandable. No finding.
- **N2–N7 are unchanged** in the latest text:
  - N2: the trailing comma after the decrease display;
  - N3: "a small amount $\delta$";
  - N4: the bare assertion about $\mathrm{Re}(\lambda^tv)$;
  - N5 and N6: figures not touched;
  - N7: "acceptance boundary" and the "at the edge" theorem box.
- **Not rendered.** A rebuild at 14:21 failed with "`overlay/content/21-stage3-chain/t3-rate.md`: unknown link
  target 'iii'" (2 errors; nothing written). That file belongs to another writer and is in progress. The
  rendered checks above therefore cover the 14:12 text, and the 14:19 edits are checked as source text only.
  Rebuild once `t3-rate.md` builds.

**Updated verdict.**
- All 5 moderate findings are resolved, and the missed critical $M_\lambda$ shadow is verified fixed.
- Minor findings: 22 resolved, 2 partly resolved (T10 `polarization`, owned by W2-T1; E5, accepted).
- New since patch round 1: N1 resolved, N2–N6 open (minor), N7 a nit.
- Reader tasks 2, 3 and 4 are done, and task 2 now works from the figure alone.
