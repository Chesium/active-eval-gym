# Beginner review R3: the chain, waves 3–4 (`t3-arms`, `t3-band`, `t3-rate`, `t3-edge-parameter`, `t3-intervals`, `t3-radius`)

**Reviewer.** R3, beginner reviewer (the chain: waves 3–4), an agent. I wrote none of these lessons and did not
review the toolbox or the pilot. This is an agent's reading, not evidence from a human beginner.

**Reading as.** The declared reader of `route-contract.md`: high-school algebra, one-variable calculus, vectors as
lists, matrix multiplication, finite probability, plus the toolbox (`content/20-proof-toolbox/`) and the pilot
lessons (`t3-setting`, `t3-acceptance`, `t3-turn`, `t3-edge`) as declared prerequisites. I attempted every
reader task and exercise before reading its answer. Where I stumbled, I recorded it rather than filling the gap
from my own knowledge. Every worked number marked "checked" I recomputed by hand or with a calculator.

**Inputs read first.** `CONTRACT.md`; `route-contract.md`, including the binding notation and scoped-symbol rules
and the $s_{\max}$ correction (now "Correction applied", 03:29); plan §0 (reader tasks) and §2 (links 1, 2, 4, 5
and 6); the rubric (`rewrite-workflow.md`, "Beginner reviewer" and gate 1); and `review/beginner-pilot.md` and
`review/beginner-toolbox.md`, to calibrate the bar. I did not read the writers' handoffs before my own pass.

**Date.** 2026-11-24, 03:19–03:41 EST.

## File hashes (sha256)

The four lessons of waves 3A/3B were stable for the whole review. `t3-intervals` and `t3-radius` were edited
during it, by the $s_{\max}$ correction (W4-I/W4-R, 03:31–03:40). I reviewed them in full at the first hash, then
re-checked every finding below against the last hash. Findings that the edits resolved are dropped or marked as
such, and every finding listed still holds at the last hash.

| File | sha256 at 03:19 (read in full) | sha256 at 03:40 (findings re-checked) |
|---|---|---|
| `content/19-stage3-question/t3-arms.md` | `330eb1f67982d962b8ff3a7403c83203d620c680890425e4db96cf1a67fc8b76` | unchanged |
| `content/21-stage3-chain/t3-band.md` | `96f2194efcb9bd5767b245f1578422f47a4aa2176d6c4d607295df20c3fc3756` | unchanged |
| `content/21-stage3-chain/t3-rate.md` | `3f7d16f509ed3dcb64952543120e0dd87e83c230c6f9f1fdadd379057ac23d5d` | unchanged |
| `content/21-stage3-chain/t3-edge-parameter.md` | `cb4499e1f34b0893cf3157d37fe82b620254efa3c3078628df49817f148cb6f6` | unchanged |
| `content/21-stage3-chain/t3-intervals.md` | `50d608c2ddfcddc50cf4e45b32909c2175164802e1a868e24b20121169647b06` | `7cb22186d4a8f0d8eceb4fe84a0fcd6adb31c5595e9b01271ac157c890965898` |
| `content/21-stage3-chain/t3-radius.md` | `7c5721ed66258e7a7063c261b5ff8bed49acbe1c6070a11ab5c60c8ab195f545` | `eaeb0f06d0d1cc54ab1da3495e9cf356f3ad2ec292d92ce8d4d5327da6111d3c` |
| `figures/t3-arms.js` | `4c39811bd0c1aca8da0906af41d2cc118f35b0fee18247702d9cc929560070dc` | unchanged |
| `figures/t3-turn.js` (`turn-mixer intro`) | `0df7a07bfe1df6df5c8b7bdc0d02b6ffe173c36f05eb249f5797249150fc8d23` | unchanged |
| `figures/t3-band.js` | `7f2a12bc5d41cc80c80e4d313ad663d4d549932341b5c9943a1c709e8ceb7e3c` | unchanged |
| `figures/t3-rate.js` | `4f15441afde9b7360f6c58fdc3e59c591ea6f8a4a346e9f072b0d3ae69f06bad` | unchanged |
| `figures/t3-edge-parameter.js` | `58cb1ead550bc67418a5d9daec2989cbe19f7cfd20335d7ce813ffc402a4b68f` | unchanged |
| `figures/t3-intervals.js` | `ae135a5ca16afc7dd9f44b33f16a1c5b56a47b3fc9e94d812c8e2d54285db264` | `d590b639d4625ef3f5c9bef0a518af4ecc49795a773eb5c3f5f4d2951afc8b22` |
| `figures/t3-radius.js` | `d7c5f54aa6a0ca88f2f34284565a1849dbc0667e474c4c45987f49769e2d4420` | `68ac6dad43fe1e7065f43b9e3402ec0d0fc5ef2b3091e229bd6fc92ae382a0bd` |

Per the brief, I report no numeric differences caused by the $s_{\max}$ correction. At 03:19 the figures already
showed the corrected $s_{\max}=0.3085$ while the two lessons still printed $0.3135$. By 03:40 both texts used the
corrected values, and t3-radius credits the correction and labels it numerical (\ref{rigor}).

## Build and rendering evidence

- **Builds.** `python build.py --course course/ese6180`, with Windows Python, twice:
  - at 03:20: "4 parts, 23 stations (19 written), 19 scripts, 1 styles, 13 sources (0 changed)";
  - at 03:38: 20 scripts, otherwise the same.
- **Copies under test.** Each build's HTML (16.6 MB) was copied to my scratchpad before testing, so that other
  agents' rebuilds could not change it: sha256 prefixes `526d22ddb2b0e668` and `5b573d2a695f37b5`.
- **Scripts.** Windows Node 26.6, playwright-core from RL Atlas, installed Chrome 158.0.8127.38, headless. All in
  `/tmp/claude-1000/-home-chesi-active-eval-gym/863cde17-23bf-43ce-9dc3-56648d69b8a9/scratchpad/r3/`:
  - `r3-figs.js`: all six stations, run on the first copy. Results are in `shots/` (`shots/r3-figs.json` plus
    element screenshots).
  - `r3-figs2.js`: `t3-intervals` and `t3-radius` only, run on the second copy. Results are in `shots2/`.
  - `r3-labels.js` and `r3-defnum.js`: targeted label and numbering probes.
- **What the scripts covered.**
  - Views: Textbook and Card of every station at 1440 px (light and dark) and 390 px (light). In each view they
    counted KaTeX errors, page overflow and unresolved `\ref`s (`??`).
  - Figures: every figure host. Each scan measured SVG label font size (font-size × viewBox scale), label overlaps
    and labels clipped outside their SVG, and recorded controls and readouts. Every figure button was clicked
    once, in DOM order, at both widths, with a screenshot after each click.
- **Results.** In 48 page views: 0 KaTeX errors, 0 page errors, 0 overflow, 0 unresolved references. No figure
  is wider than its column. Edge was not checked. The screenshots are not durable; the scripts are enough to
  repeat the check.

**Smallest SVG label (font px), light theme; dark gives the same sizes:**

| Figure | 1440 px | 390 px | Problems seen |
|---|---|---|---|
| `band-grid` | 16 | 11.5 | none |
| `turn-mixer intro` | 19.7 | 11.5 | none |
| `ramp` | 16.6 | 11.5 | none |
| `band-slices` | 11.5 | 11.5 | 390: "cost level τ" clipped by 4 px |
| `rate-bound` | 18.9 | 12 | E1c at 1440: "ċ₁ > 0 for λ > 0.120" clipped by 2 px |
| `edge-parameter` | 18.2 | 11.1 | 390: tick "1.5" overlaps "plant θ (mass)"; "radius ς" clipped by 2 px |
| `loewner-polar step` | 14.2 | 11.6 | none |
| `interval-recursion` | **8.9** | **8.8** | legend, axis titles and ticks at 8.9–10.8 px at **both** widths; log axes: corner ticks touch |
| `certificate-ellipses` | 12.7 | **9.3** | 1440: two legend rows overlap by 3 px; 390: legend and titles at 9.3–10.5 px |
| `phi-ray` | 13 | 11.1 | "zoom to the reach" with $s>s_{\max}$ on the binding ray: the three window ticks overlap (47×16 px) |
| `quadratic-root` | 13.5 | 11.6 | none |
| `radius-race` | glyph boxes ≥ 15 | glyph boxes ≥ 12 | 390: "s_cert" overlaps "s_end"; "−0.0050" clipped by 1 px |

## Summary

| Station | Critical | Moderate | Minor |
|---|---|---|---|
| `t3-arms` | 0 | 0 | 3 |
| `t3-band` | 0 | 1 | 6 |
| `t3-rate` | 0 | 0 | 5 |
| `t3-edge-parameter` (optional) | 0 | 0 | 4 |
| `t3-intervals` | 0 | 1 | 7 |
| `t3-radius` | 0 | 0 | 7 |
| Cross-station | 0 | 0 (X1 is B1) | 3 |

**Reader tasks (plan §0):**

| Task | Outcome |
|---|---|
| **5.** Where $\sqrt{2/3}\,\bar\varsigma$ and $\sqrt2\,\bar\varsigma$ come from, and why admissibility uses $\tfrac12\hat J$ | **Done without help.** `t3-radius` Move 4 says it in one line each: $y=\tfrac32\hat J\Rightarrow r=\sqrt{2/3}\,\bar\varsigma$ and $y=\tfrac12\hat J\Rightarrow r=\sqrt2\,\bar\varsigma$. "Why $\tfrac12\hat J$" explains both jobs of the window: positivity, hence star-shaped sets, and a compact annulus for finite $\bar\varphi_2,\bar\varphi_3$. It also says that the fraction is relative to each ray's own $\hat J$, so one annulus shape serves every ray, and that $\tfrac12$ is a convention (general $\eta$). The `phi-ray` figure shows the window mapping onto the annulus. `t3-acceptance` had previewed it. Exercise (b) with $\eta=\tfrac14$: annulus $[0.894,\ 1.155]\,\bar\varsigma$, checked. |
| **6.** Why $\chi_2$ keeps its sign while only the $s^3$ terms are worst-cased; why $s_\star$ is written as it is | **Done without help.** Move 5 shows the supremum $\tfrac12\bar\varphi_2\Lambda_i^2$ being charged against both arms, so the charges add. Move 6 evaluates $\varphi''(\hat J)$ at a point, and the $s^2$ part of $(y-\hat J)^2$ is exactly $s^2a_i^2$; I checked the coefficient with the chain rule. Part (iv) shows $\chi_2$ cannot be improved. "Why this form" gives both reasons: the limit $\Delta\dot c/\chi_2$ as $\Xi_3\to0$, and floating-point cancellation, with the branch on the sign of $\chi_2$. |
| **7** (partly). Name the violated hypothesis for the non-examples of `t3-rate` and `t3-band` | **Done.** `t3-rate`: E3 formally has $f_J(h)=0$, two fixed starts. Its mechanism is $\lVert g_{\rm rej}-b\rVert=1.5>M_\lambda=0.6345$, the analogue of $M_\lambda\le\epsilon_B$. E5 at low $h$ has $\epsilon_B=0.2696>M_\lambda=0.2230$ inside the domain. The unreachable threshold has $f_J(h)=0$. `t3-band`: the off-center band violates "band centered at $h$"; part (ii) bounds by levels inside the band only. The unreachable threshold violates $\mu(\mathcal B)>0$ and $f_J(h)>0$. The grid band violates "training on $\mu$". The edge-condition exercise violates "no mass on the band edges". Also: `t3-edge-parameter`'s flat stretch violates the null critical set; the fixed reset has no conic base. |
| **"Why the statement looks like this"**: could I have predicted each statement's form? | **Yes, in every result station.** The ramp's slope $1/(2w)$ ("climb 1 over width $2w$") and "sloped part = band" (`t3-band`). $M_\lambda$ against $\epsilon_B$, from splitting $\bar g_h=b+(\bar g_h-b)$ and one power of the turn (`t3-rate`). Which products land in $V_{j3}$ and $V_{j4}$ (degree sorting), and why $\gamma_i$ uses $s_{\max}$ (`t3-intervals`). Every term of $\Xi_2$, $\chi_2$ and $\Xi_3$, each the leftover of one move (`t3-radius`). The weight $\rho/\lvert\partial_\theta J\rvert$ from one substitution (`t3-edge-parameter`). `t3-arms` is a definitions station and has no such section. |

---

## `t3-arms`

**Hash** `330eb1f6…8b76` (unchanged).

### Reader-task and exercise outcomes

- **Station objective: done.** I computed $b$ from the six listed gradients: sums $7.07543$ and $-4.17365$, so
  $b=[1.1792\ \ {-0.6956}]$, $\lVert b\rVert=1.3691$. Then $D_1=0.25D_0-0.75b=[-1.1172\ \ 0.3798]$. Both checked.
- **Question "why would unequal lengths be unfair?": done.** I answered it from §equal-length before reading the
  exercise.
- **Exercises, all done before reading the answers:**
  - $D_1$ at $\lambda=0.5$: $[-1.055\ \ 0.064]$, band weight $0.09259$, angle $34.8^\circ$ (checked);
  - conditioning by hand: $\tfrac29$ and $\tfrac19$;
  - why equal length: $s_0=0.0659$;
  - what freezing buys;
  - E4 with the band law;
  - the empty band: $w<0.040$, and $0.040\le w<0.155$ for one condition.
- **Card "Check yourself": both done.**
- **Figures.**
  - `band-grid` shows its point: the band ring on each start plane, and the 54 costs on one axis, with dot area
    following the law. Readable at both widths.
  - `turn-mixer intro`: the tip of $D_\lambda$ slides along the segment, which is \ref{mix}. Selecting E1c shows
    its disclosure in the figure (checked in the DOM).

### Findings

**A1 · minor.** §band-law, "A continuous training law": "Since $P_H(K,\theta)\succeq c\,I$ for some $c>0$ uniformly … $F_\pi$ is finite only when $\mathbb E_\pi\|x\|^2<\infty$; with this moment condition the derivative passes inside by dominated convergence".
- *Diagnosis.* The paragraph proves only necessity ($J\ge c\lVert x\rVert^2$). The dominated-convergence step needs
  an upper bound, and none is named. The reader cannot tell what dominates. Also:
  - $c$ here is a new constant, but from `t3-rate` on, $c$ is the conflict scalar.
  - "the band is bounded in $x$" is asserted without its one-line reason.
- *Repair.* Write: "$P_H$ and its gain derivative are bounded on the compact plant set, so $|J|$ and $\lVert g_z\rVert$
  are at most a constant times $\lVert x\rVert^2$, and $\mathbb E\lVert x\rVert^2<\infty$ gives the dominating
  function. In E1, $P_H\succeq Q=I$, so $J\ge\lVert x\rVert^2$, and on the band $\lVert x\rVert^2\le h+w$." Rename
  $c$ to $\ell$, as `t3-band` Step 5 does.

**A2 · minor.** §motivation: "With the initial step size $\tfrac25$ …", and §equal-length: "when the initial step size or the Armijo test sets the step".
- *Diagnosis.* "Initial step size" and "Armijo test" are not introduced anywhere on the route (grep of Part 19 and
  `t3-turn`). The reader cannot tell where $\tfrac25$ comes from, or what else could set a step.
- *Repair.* Add one clause: "Stage 2 tries the step size $\tfrac25$ first, and shrinks it only if the guard or a
  sufficient-decrease test (Armijo) fails."

**A3 · minor (figures).** `turn-mixer intro` labels its axes ΔK₁₁ and ΔK₁₂, while the lesson names the gain entries $k_1,k_2$ ("$D_0$ lowers $k_2$, $-b$ raises it"). The start planes of `band-grid` have no axis labels.
- *Diagnosis.* The reader has to guess that ΔK₁₂ is the change of $k_2$, and which start coordinate is position
  and which is velocity. `t3-edge-parameter` later says that $(1,0)$ is "displaced in position, with zero
  velocity".
- *Repair.* Caption: "ΔK₁₁, ΔK₁₂ are the changes of $k_1$, $k_2$". Label the start-plane axes $x_1$ (position)
  and $x_2$ (velocity), or say so in the caption.

---

## `t3-band`

**Hash** `96f2194e…3756` (unchanged).

### Reader-task and exercise outcomes

- **Station question "why is the ramp's slope exactly $1/(2w)$?": done without help** from "Two choices fix it".
- **Exercises, all attempted first:**
  - why the slope: $1/w$ on $[h,h+w]$, averaging the just-rejected conditions. **Done.**
  - part (i) by hand: $b=[1.27331\ \ {-0.79164}]$, factor $0.11111$, $\nabla C_w=[-0.14148\ \ 0.08796]$.
    **Done**, checked.
  - a condition on an edge. **Done.**
  - one ray by hand: window $[1.3011,\ 1.4384]$; linear estimate $0.1371$; mass $0.0736$, against $0.0734$.
    **Done**, checked, using $f=\varsigma e^{-\varsigma^2/2}$ from `tool-probability`.
  - why the bound is loose. **Done, with one step on trust:** that the shift of the window's mean level is
    "of order $w^2$" is asserted parenthetically.
  - the grid band: $\epsilon_B=0.3354$. **Done**, checked.
- **Worked numbers checked:**
  - the six $\nabla C_w$ values (e.g. $w=0.10$: $0.092593\times g$);
  - $\epsilon_B=0.41295$ from $b$ and $\bar g_h$;
  - the $16.4^\circ$ between $-b$ and $-\bar g_h$;
  - the 77× ratio;
  - "each doubling multiplies the distance by about 4" ($3.34\times10^{-4}\to1.34\times10^{-3}\to5.34\times10^{-3}$).
- **Figures.**
  - `ramp` makes "exact for every $w$" visible: $C_w$ climbs through the flat staircase, and the readout's two
    gradients agree to six digits.
  - `band-slices` shows $b$ inside the disk on $\mu$. The grid toggle adds the $\epsilon_B$ segment to a square
    far outside it, which is the station's failure case in one click.

### Findings

**B1 · moderate (continuity; also cross-station X1).** Station order: in the built atlas, `t3-band` comes **before** `t3-edge`: Previous is `t3-turn`, Next is `t3-edge` (checked in the DOM; `overlay.toml` lists turn, band, edge, edge-parameter, rate).
- *Diagnosis.* `t3-band` declares `t3-edge` as a prerequisite and builds on it throughout:
  - the question opens with "[[t3-edge]] showed … $\nabla C(K)=-f_J(h)\,\bar g_h$";
  - "Levels" recalls $f_J(\tau)$ and $f_J(\tau)\bar g_\tau$ as "[[t3-edge]] with $h$ replaced by $\tau$";
  - "What falls out" compares with "the same shape" in `t3-edge`;
  - statement (ii) uses "the quantities of Theorem `stage3_edge`".

  A reader who follows Next meets these formulas cold. I could follow only because I read `t3-edge` first (it is
  a declared prerequisite). The prose itself flows well from `t3-arms` and `t3-turn`.
- *Repair (coordinator, `overlay.toml`).* Put `t3-edge` before `t3-band`, giving turn → edge → band →
  (edge-parameter) → rate, which matches every station's prereqs. Alternatively, make `t3-band`'s recall
  self-contained for $\nabla C=-f_J(h)\bar g_h$ and the level formulas.

**B2 · minor.** Statement (ii): "Let $\mu$ be a reference law of Definition `stage3_domain` ([[t3-edge]])".
- *Diagnosis.* The definition is in [[t3-setting]] (`#def-domain`). Following the link does not find it.
- *Repair.* Link [[t3-setting]].

**B3 · minor (figure).** `ramp`, top panel: the label "slope 1/(2w) = 0.492" sits on a line that visibly **falls**.
- *Diagnosis.* The ramp is drawn against the cost $J$, where its slope is $-1/(2w)$. The text says the ramp
  "climbs … with slope $1/(2w)$" in $t$. A beginner sees a contradiction.
- *Repair.* Label "slope $-1/(2w)$ in $J$ (that is, $1/(2w)$ in $t=h-J$)", or add a $t$ axis.

**B4 · minor.** "What falls out", "Directions do not see positive factors".
- *Diagnosis.* This is compressed. The reader has to supply "multiplying an arrow by a positive number does not
  change its unit direction", which is why only the means $b$ and $\bar g_h$ need comparing.
- *Repair.* Write that clause out.

**B5 · minor.** Non-example, the band at $h'=h+3$: "$\bar g_{h'}$ … at distance $0.413$ from $\bar g_h$".
- *Diagnosis.* These are the same three digits as E1's grid band error $\epsilon_B=0.413$, quoted three paragraphs
  earlier. (I get $0.41266$ against $0.41299$.) A reader will suspect a link that does not exist, or a choice
  that is not disclosed.
- *Repair.* Either say "$h'$ was chosen so that the distance matches E1's grid band error", or pick an $h'$ whose
  distance is visibly different.

**B6 · minor.** Proof Step 5: "here $\|\cdot\|$ is the operator norm of a symmetric matrix, its largest eigenvalue magnitude".
- *Diagnosis.* The station's setting fixes $\|\cdot\|$ as the Frobenius norm, and here the same symbol switches
  meaning inside one proof. `tool-matrix-order` writes the operator norm $\|\cdot\|_2$.
- *Repair.* Write $\|\cdot\|_2$ in Step 5.

**B7 · minor (figure).** `band-slices`, left panel.
- *Diagnosis.*
  - The gain-plane axes are unlabeled; only "0" marks the origin.
  - The labels "τ = h − w" and "τ = h + w" sit on the level dots and the dashed disk.
  - At 390 px the axis title "cost level τ" is clipped by 4 px.
- *Repair.* Add ΔK₁₁ and ΔK₁₂, as in `turn-mixer`. Offset the two τ labels outside the disk, and pad the bottom
  margin.

---

## `t3-rate`

**Hash** `3f7d16f5…d23d` (unchanged).

### Reader-task and exercise outcomes

- **Plan task 2, the rate part: done.** From the recalled numbers, $f_J\lVert\text{turn}\rVert(M_\lambda-\epsilon_B)=0.032338\times0.84744\times0.40773=0.011174$,
  against $\dot c_1-\dot c_0=0.011174$. Checked.
- **Exercises, all done before reading the answers:**
  - (i) on E1;
  - the worst-case error: $[0.0453\ \ {-0.4105}]$, cosine $-0.9999$;
  - the conflict weight in E1c: $\lambda^\ast=0.1536$, crossing $0.1196$;
  - no conflict in E1: $c=-0.8910$, with the proof;
  - E3 by hand: $D_1=[0.42857\ \ 0.57857]$, turn $0.28873$, $M_\lambda=0.63449$, bound $-0.2499$; I also checked
    E3's costs, $P_2=I+A^\top A$, giving $1.37$ and $1.2925$;
  - a failed condition decides nothing.

  All checked.
- **E1c numbers checked:** $\dot c_0=-0.09113$, bound $0.09477$ ($53\%$).
- **Figure.** `rate-bound` is the best teaching figure of this wave. It shows:
  - the $\epsilon_B$ disk;
  - the three feet on the unit turn ($M_\lambda$, the truth, the bound);
  - why the truth can never fall behind the bound.

  E1c and E3 each show their disclosure. E3 relabels its stand-in honestly ("$f_J(h)=0$ … the corollary does not
  apply").

### Findings

**R1 · minor (caption).** "The shaded disk around the tip of $-b$ has radius $\epsilon_B$: the corollary knows only that the tip of $-\bar g_h$ lies in it (here it lies on its rim)."
- *Diagnosis.* By the definition $\epsilon_B=\lVert b-\bar g_h\rVert$, the tip of $-\bar g_h$ **always** lies on
  the rim. "(here …)" suggests that this is special to E1. What is special to E1 is **where** on the rim it lies:
  almost exactly at the worst point.
- *Repair.* "(it always lies on the rim; in E1 it sits almost at the worst point, farthest back along $e$)".

**R2 · minor.** "Obstacle": "Seen by the band, which [[t3-turn]] proved always nonnegative: $\bar a_1-\bar a_0=\langle-b,\hat D_1-\hat D_0\rangle$".
- *Diagnosis.* The band rates $\bar a_i$ are not recalled in "The objects, recalled". The question section
  describes them only in words.
- *Repair.* Add "$\bar a_i=\langle-b,\hat D_i\rangle$, the band rates" to the turn bullet.

**R3 · minor.** Proof (i), Step 7: "Since $M_\lambda=0$ when the turn is zero ([[t3-turn]])".
- *Diagnosis.* This page defines $M_\lambda=\langle-b,e\rangle$ with $e=\text{turn}/\lVert\text{turn}\rVert$, which
  is undefined when the turn is zero. The convention lives in `t3-turn` (the coefficient form), and it is not
  recalled here.
- *Repair.* Recall the coefficient form $M_\lambda=\frac{\lVert D_1\rVert+(1-\lambda)\lVert D_0\rVert}{2\lambda}\lVert\hat D_1-\hat D_0\rVert$,
  which is $0$ at zero turn.

**R4 · minor (figure).** `rate-bound`.
- *Diagnosis.*
  - The dashed unit-turn line is not labelled $e$, although the readout and the text use $e$.
  - With E1c selected at 1440 px, the scale label "ċ₁ > 0 for λ > 0.120" is clipped by 2 px.
- *Repair.* Put an "$e$" at the end of the dashed line, and pad the scale.

**R5 · minor (honesty detail).** "The bound held in all $1{,}508$ candidates where it is defined".
- *Diagnosis.* The page does not say why 28 of the 1,536 candidates have no bound ($f_J(h)=0$, an empty band,
  or $D_i=0$?). Without the reason, the reader cannot judge whether the exclusions could hide failures.
- *Repair.* Add the reason in a parenthesis.

---

## `t3-edge-parameter` (optional branch)

**Hash** `cb4499e1…f6` (unchanged).

### Reader-task and exercise outcomes

- **Exercises:**
  - weights at one start: $0.05784$ and $0.23446$; shares $19.8\%$ and $80.2\%$; mean $[1.7917\ \ {-0.7200}]$.
    **Done**, checked.
  - counting edge plants. **Done** for the counts and the accepted ranges; the exact roots need a root finder,
    and the answer supplies the engine's.
  - from the threshold radius to the cost. **Done.**
  - E1 against [Edge regular]. **Done.**
  - the flat stretch: $34.4\%$ against $35\%$. **Done**, checked.
  - the fixed reset. **Done.**
- **The "E1 in these terms" check (k = 0 against k = 1): done.** The products agree.
- **Figure.** `edge-parameter` shows its point. The dashed start crosses the threshold curve at its robustness
  edge, the bars show $\rho/\lvert\partial_\theta J\rvert$, and sliding toward the top makes the weights grow.
  "E1 with a flat stretch" shows the missing share in the readout.
- **Honesty.** "Proof from the audit, not yet in the report" appears in the question, the statement, the status
  and the Card. "Over-weighted, not dominant" follows F10, and the fixed reset is presented as open.

### Findings

**P1 · minor (letters).** These letters already have route meanings, and this page reuses them:
- $G$ is a generic integrand in "for any continuous $G$" and Steps 4–7; on the route it is the closed loop $G_K$.
- $\psi$ is a generic function in Step 1; in `t3-band` it is the ramp $\psi_w$.
- $\beta$ is the right end of $\Theta=[\alpha,\beta]$; in `t3-rate` it is the lower bound.
- $k$ is the conic power; $k_i$ is the curvature coefficient in waves 4–5.
- *Diagnosis.* None is fatal on an optional page. $G$ is the worst, because Step 2 mentions $P_H$ "built from $A$
  and $B$", right next to the closed loop. `tool-coarea` already uses $G$ for the integrand, so do keep it.
- *Repair.* Add one line, "$G$ here is any integrand, not the closed loop", and use $\ell$ for Step 1's generic
  function (as `tool-integrals` does).

**P2 · minor (figure readout).** `edge-parameter` prints "$\rho=\pi(\theta^\ast)f(\varsigma)=0.50\times0.53531$".
- *Diagnosis.* $\pi$ is reserved for a generic law on conditions (route contract, scoped symbols). The text writes
  $\rho=\tfrac12f(\varsigma)$.
- *Repair.* Print "$\rho$ = plant density $\tfrac12$ × $f(\varsigma)$".

**P3 · minor.** Proof Steps 3 and 6.
- *Diagnosis.* They use several facts beyond the declared background, none recalled:
  - "a union of countably many disjoint open intervals … each contains a rational number";
  - Rolle's theorem;
  - "the image of a length-zero set under a Lipschitz map has length zero".

  `tool-coarea` defines "length zero", but not the others. On an optional page this is acceptable, but I had to
  take these steps on trust.
- *Repair.* Add a one-line gloss for "countably many (listable as $I_1,I_2,\dots$)" and for Rolle. Or say
  plainly that Steps 3 and 6 are measure-theory bookkeeping that may be skipped.

**P4 · minor (figure, 390 px).**
- *Diagnosis.* The tick "1.5" overlaps the axis title "plant θ (mass)" (15×2 px), and "radius ς" is clipped by
  2 px.
- *Repair.* Lower the axis title, and widen the left margin.

---

## `t3-intervals`

**Hash** read in full at `50d608c2…7b06`; findings re-checked at `7cb22186…5898`. Between the two, the correction
updated the $s_{\max}$-dependent numbers. It also rewrote one passage: "the alignment recalled in \ref{setting} (the
per-direction rate that [[t3-edge]] averages into $\dot c_i$)". That resolved a minor inconsistency I had noted
(the alignment credited to `t3-turn` in one place and to `t3-edge` in another), so I dropped it.

### Reader-task and exercise outcomes

- **Station objective: done.** Moves 1–3 let me predict the three recursions and the exact list in
  $V_{j3}$/$V_{j4}$. Move 4 explains why $\gamma_i$ is evaluated at $s_{\max}$.
- **Worked numbers checked:**
  - at $H=2$, one start: $2.7849-0.6961+0.1581=2.2469$, bracket $[2.2437,\ 2.2500]$;
  - the scalar tail $T$;
  - $\gamma_1=1.1782$;
  - $T_1(1)$ re-summed from the six listed norms: $0.0833$, against the printed $0.08337$, a rounding
    difference.
- **Exercises, all done before reading the answers:**
  - one recursion step by hand, for the scalar plant: every value, including $Z_2=-0.00015$ inside $\pm0.00025$;
  - the linear coefficient: $-0.6961$ two ways;
  - which products land where;
  - why the $H=2$ tail is tight;
  - upper cost to lower coverage: radius $1.406594$, share $0.628146$;
  - signed against absolute.

  All checked.
- **Figures.**
  - `interval-recursion` shows the bracket holding step by step. "Errors" with "log s" shows slope 2 against
    slope 3.
  - `certificate-ellipses` shows the true boundary between the two certificate sets, magnified.
  - Both read-outs match the text.

### Findings

**I1 · moderate (honesty: scope of new evidence).** Two passages.
- The 94.6% claim, in §envelope: "At $s_{\max}$ the idealized envelope keeps $27.2\%$ of the true advantage, and
  the signed bracket keeps $94.6\%$" (previously "a quarter" and "94%").
- The selection claim, at the end of §example: "What is special about E1 is its large turn, not its brackets."
- *Diagnosis.*
  - The 94.6% is **one family, one gain, one step**, and the sentence does not say so. It is the lesson's
    headline evidence for the signed bracket, so a reader will generalize it.
  - The closing sentence is contradicted by the declared search. `examples/pinned.json` ranks E1 by its score,
    "largest $s_\star/s_{\rm end}$ (most plottable guaranteed radius)". $s_\star$ and $s_{\max}$ are computed from
    these brackets' tail constants $T_i$ (through $\Lambda_i$, $\Lambda^{\rm sq}_i$ and $\Xi_3$). So E1 was chosen
    partly for how well its brackets do, after the turn filter.
  - `t3-radius` states the ranking correctly ("E1 was **ranked** by the largest $s_\star/s_{\rm end}$ … so its
    second ratio is selected"). The two consecutive stations disagree.
- *Repair.*
  - Scope the 94.6%: "In E1 (one family, at one gain) …". If a number over the seeded families of
    `tests/radius.test.js` is available, add its median.
  - Replace the closing sentence: "E1 passed a turn filter and was then ranked by the largest $s_\star/s_{\rm end}$,
    which depends on these brackets' tail constants. The lemma itself holds on every candidate; how much of the
    advantage the certificate keeps is a property of E1."

**I2 · minor (contract notation).** `interval-recursion` uses $\phi$ for the start-direction angle: a slider labelled "φ", the readout "At φ = 0°", and the caption "for the start direction $\phi$".
- *Diagnosis.* The route contract allows $\varphi$/$\phi$ without an argument only in `tool-arrows` and `t3-turn`.
  The very next station uses $\varphi(y)$ for ray coverage, as its central object. Meeting a φ slider just before
  $\varphi(y)$ costs the reader a double-take.
- *Repair.* Use $\alpha$, as `loewner-polar` does on the same page ("Angle alpha of the unit direction"), or
  "direction angle".

**I3 · minor.** "Changes from the report's wording": "the certificate sets live in $\Omega$"; Step 8: "the same inclusions hold for the subsets of $\Omega$".
- *Diagnosis.* $\Omega$ is never recalled on this page. It was defined in `t3-setting`, four stations earlier.
- *Repair.* Add "$\Omega=\Theta\times\mathbb R^n$, the condition space ([[t3-setting]])" to "The objects,
  recalled".

**I4 · minor (letters).** "What falls out": $\hat x^\top P_H(K+s\hat D_i)\hat x=\hat J-s\,a_i+s^2k_i+e$, $|e|\le\hat x^\top\overline Z_H\hat x$.
- *Diagnosis.* Here $e$ is the **signed** true error. In `t3-radius`, the next station, $e_i$ is the
  **nonnegative** half-width $\hat x^\top\overline Z_H\hat x$, and the signed error is $z_i$. In `t3-rate`, $e$ is
  the unit turn. Read in sequence, $e$ changes meaning twice.
- *Repair.* Write $z$ here, matching `t3-radius`.

**I5 · minor (figure labels).** `interval-recursion`.
- *Diagnosis.*
  - Sizes: the legend, axis titles and tick labels are 8.9–10.8 px at **both** 1440 and 390 px. The right
    panel's legend ("true / quadratic / linear / bracket band") is the smallest, at about 9 px. The caption names
    the line styles, which compensates in part.
  - Raw markup: several SVG labels show underscores ("x̂ᵀZ̄_Hx̂", "s ≤ s_max").
  - Hats: they are detached in the buttons and labels ("D ̂ 0", "x ̂").
  - On log axes the corner ticks "10⁻⁸" and "0.01" touch.
  - The beginner bar the toolbox review applied was 11 px.
- *Repair.* Scale the fonts so that the smallest label is at least 11 px. Use Unicode subscripts, or the KaTeX
  labels the other figures use. Drop or offset the corner tick.

**I6 · minor (caption).** "“errors” switches to the gaps on log–log axes, where the linear error has slope 2 …"
- *Diagnosis.* Pressing "errors" switches only the $y$ axis to log. The $s$ axis stays linear until "log s" is
  also pressed (checked by clicking). On linear $s$ the slopes 2 and 3 cannot be seen.
- *Repair.* Either make "errors" select "log s", or write "“errors”, then “log s”".

**I7 · minor (letters).** The capital C names two things on one page, and the coefficient notation is reused.
- *Diagnosis.*
  - In §envelope, "$C_z$" and "$C=2k_1$" are the curvature constant, while $C$ is coverage on the same page.
  - "Obstacle" writes $S_{\theta k}$ for the coefficients of the full expansion, next to the recursion's
    $S_{jk}$.
- *Repair.* Write the envelope constant as $\kappa_z$ (or $M_z$), and the full-expansion coefficients as
  $P^{(k)}$.

**I8 · minor (figure).** `certificate-ellipses`.
- *Diagnosis.*
  - At 1440 px the legend rows "true boundary …" and "inner …" overlap by 3 px.
  - At 390 px the legend and panel titles are 9.3–10.5 px.

  The picture itself shows its point: in magnified mode the true boundary sits between the two certificate sets,
  and "true scale" shows how thin the gaps are.
- *Repair.* Add more line spacing in the legend, and raise the narrow-width font scale.

---

## `t3-radius`

**Hash** read in full at `7c5721ed…f545`; findings re-checked at `eaeb0f06…1d3c`. The correction rewrote the
following, and each passage reads correctly at the last hash:
- the worked constants, at $s_{\max}=0.3085$;
- the E1c paragraph, now binding at the end plant $\theta=0.25$;
- the binding-ray exercise, now $\theta=0.5$ at $102.59^\circ$;
- §rigor, with the new "How $s_{\max}$ is obtained" and "A correction, credited".

### Reader-task and exercise outcomes

- **Tasks 5 and 6: done without help** (summary table).
- **One ray by hand, checked at the first hash:**
  - $\Lambda_1=1.18574$, $\Lambda_0=0.56734$, a 14% use of the margin;
  - the annulus $[1.1202,\ 1.9403]$;
  - $u_0=0.94115$, $\varphi''(\hat J)=0.013342$;
  - the critical points $3\pm\sqrt3$, and the value $0.41993$ at $u=1.2679$, so $\bar\varphi_2=0.016269$;
  - $|u^4(u^2-6u+6)e^{-u}|=3.346$ at $u=1.8823$, so $\bar\varphi_3=0.025513$;
  - $\Lambda^{\rm sq}_1=1.19728$;
  - both per-ray lower bounds at $s=0.2$: $0.621694$ and $0.622332$.

  I also derived the general $\varphi''$ from $dr/dy=-r^3/(2h)$, and checked the Rayleigh form against it.
- **Whole law, checked:**
  - at the first hash: $\Xi_2=0.050794$, $\chi_2=0.011381$, $\Xi_3=0.097912$, the tail's 80% share, and E1c's
    $\Xi_2$, $\Xi_3$ and $s_\star=0.28118$;
  - at the last hash: $s_\star=0.022348/0.078034=0.28639$.
- **Exercises, all done before reading the answers:**
  - task 5 (a)–(c);
  - task 6 (a)–(c);
  - E1's radius by hand, at the last hash: $0.2864$ both ways, and $\Delta\dot c/\Xi_2$;
  - the binding ray, at the last hash: $\Lambda_0=3.1543$, $s_{\max}\Lambda_0=0.9731\approx\tfrac12\hat J=0.97335$,
    tail $76\%$;
  - the largest $s_{\max}$ is not the best;
  - which inequality certifies more: in E1c the crossover is at $s=(\Xi_2-\chi_2)/\Xi_3\approx0.12$;
  - where F2 hides.

  All done.
- **The Card's "Definition 1" reference resolves.** The rendered Textbook numbers the constants definition
  "Definition 1" (checked in the DOM).
- **Figures.**
  - `phi-ray`, in its default "whole window" view, is the clearest picture of task 5. The window $[\hat J/2,3\hat J/2]$
    maps to the annulus on the lower axis, and the reach bar turns red and leaves both at $2s_{\max}$ on the
    binding ray, as the caption promises.
  - `radius-race` shows bound ≤ certificate ≤ truth, the guarantee range, and the "numerical" label on
    $s_\star$, with selection disclosures for E1 and E1c.

### Findings

**D1 · minor.** §setting: "(The letter $\Delta$ alone, the gain change of [[t3-intervals]], does not appear on this page.)"
- *Diagnosis.* It does: the next block recalls "The positive root of $\Xi s^2+\chi s-\Delta$, for $\Delta,\Xi>0$",
  and the `quadratic-root` caption says "In this station $\Delta=\Delta\dot c$". A careful reader is told one
  thing and shown another.
- *Repair.* Write the recalled root as $2A/(\chi+\sqrt{\chi^2+4\Xi A})$ for $A,\Xi>0$, or soften the sentence
  to "does not appear as a gain change".

**D2 · minor (letters).** Worked example: "$\beta=h/2$ … ([[tool-taylor]] calls this constant $c$; on this route $c$ is the conflict scalar of [[t3-rate]], so it is renamed here.)"
- *Diagnosis.* The renaming fixes one collision by creating another: in `t3-rate`, $\beta$ is the lower bound
  $\lVert\bar g_h\rVert(\lVert\bar g_h\rVert-\epsilon_B)$, and `t3-structural` will consume both stations.
- *Repair.* Write $h/2$ directly ($\varphi(y)=1-e^{-h/(2y)}$, $u=h/(2y)$), or use a letter unused on the route.

**D3 · minor (letters).** §rigor, rigorous route: "the midpoint rule with its error term $h^3/24\cdot\sup_{\rm cell}|f''|$".
- *Diagnosis.* On this page $h$ is the acceptance threshold and $f$ the radial density. Here they mean the cell
  width and the integrand. The reader will plug in $h=10.161$.
- *Repair.* Write "$\Delta\alpha^3/24\cdot\sup_{\rm cell}|(\text{integrand})''|$, with $\Delta\alpha$ the cell
  width".

**D4 · minor.** Definition 1: "$\varphi'''(y)=-\frac{r^7(r^2f''+9rf'+15f)}{8h^3}$".
- *Diagnosis.* No step on the route derives $\varphi'''$:
  - `tool-taylor` states $\varphi''$ ("the chain rule gives"), but never $\varphi'''$;
  - Step 4 says only "chain rule".

  I could derive $\varphi''$. $\varphi'''$ is long, and I took it on trust. It matters: it sets $\bar\varphi_3$,
  the bound that is attained at the window's end in E1.
- *Repair.* Add a short derivation in a fold, using $dr/dy=-r^3/(2h)$ twice. Or add an exercise "derive
  $\varphi''$ from $\varphi'$", and state that $\varphi'''$ follows the same way.

**D5 · minor (wording).** Move 4, job 2: "That is exactly where the domain assumes a $C^2$ density."
- *Diagnosis.* It reads as a lucky coincidence, or as circular. The reader learned in `t3-acceptance` that "the
  odd constants come from the explicit-radius theorem": the domain's annulus was **designed** to be this window's
  image.
- *Repair.* "The domain's threshold annulus was defined to be exactly this image ([[t3-acceptance]])."

**D6 · minor (figure).** `phi-ray`, in the state "zoom to the reach" with $s>s_{\max}$, on "the ray that sets $s_{\max}$".
- *Diagnosis.* The three window ticks, "Ĵ/2 = 0.9734", "Ĵ = 1.947" and "3Ĵ/2 = 2.920", collapse into one
  unreadable cluster (overlaps up to 47×16 px at 1440 px, and at 390 px). The default "whole window" view of the
  same state is clear.
- *Repair.* Hide or stagger the window ticks when the window is narrower than about 120 px. Or switch to "whole
  window" automatically when the reach leaves the window.

**D7 · minor (figure, 390 px).** `radius-race`.
- *Diagnosis.* The vertical-line labels crowd: "s_cert" overlaps "s_end" (8×2 px), "s⋆ (num.)" and "s_max" sit
  on their lines, and the tick "−0.0050" is clipped by 1 px.
- *Repair.* Stagger the four line labels vertically at narrow widths.

---

## Honesty check

- **Chosen examples are disclosed wherever they appear.**
  - E1 is "one of the 17 … (1.1%)" in `t3-arms` §selection, `t3-rate`, `t3-intervals`, `t3-radius` and the
    `radius-race` readout.
  - E1c is "one of 3 … (0.2%) … found only after the search was amended", in the text of `t3-arms`, `t3-rate`
    and `t3-radius`, and in the figures (`turn-mixer intro`, `rate-bound` and `radius-race` all show it when E1c
    is selected; checked in the DOM).
  - The flat-stretch family is "built for this lesson … not searched".
  - The exception is the selection statement in `t3-intervals` (I1).
- **New evidence is scoped.**
  - "Median 47% over 230 candidates": `t3-rate` gives the population (the 230 with $M_\lambda>\epsilon_B$ among
    1,536), the quadrature ($16\times64$), the spread (below 7% for a tenth; within 1% for 12) and "E1 is the
    tightest of the 230. It was not chosen for tightness". It contrasts E1 with E1c (53%) and with E1 at other
    $\lambda$. This is exemplary.
  - "94.6% at $s_{\max}$" is unscoped (I1).
  - The conservatism ratios in `t3-radius` are given per source (pinned examples, 20 declared seeds, the notes'
    generator, the audit's generators), with censoring stated. The text says "‘one to two percent’ is a fact
    about one generator".
- **Numerical and rigorous $s_\star$ are kept apart** (`t3-radius` §rigor). There are three tiers: exact for the
  quadrature law, estimates for the continuous law, and the audit's rigorous route. Every $s_\star$ is labelled
  "numerical", and the figures do the same. The $s_{\max}$ correction is credited and dated, and the dense check is
  labelled "a refinement, not a proof". The note "E1 and E1c were selected under the old radii; the selection
  criteria still hold" was added.
- **Audit corrections are labelled throughout.**
  - Status boxes name F2, F3, F6, F7, F10, F11 and F12, and B2–B10.
  - "Proof from the audit, not yet in the report" (F4) appears four times in `t3-edge-parameter`.
  - The fixed-reset case is open in `t3-edge-parameter` and in `t3-rate` §scope.
  - Source review stays "pending" everywhere. "Proved in the notes", "audited by an agent", "report text pending"
    and "checked numerically (evidence, not proof)" are kept separate in every status box.
- **"0 of 57"** is attributed to the circle companion, not to this theorem (`t3-radius` §non-examples), as B3
  requires.

## Cross-station issues

**X1 · moderate: `t3-band` is reached before `t3-edge`.** This is finding B1. In addition, on the linear
Previous/Next path:
- `t3-arms`'s Next is `tool-arrows` (the toolbox part), not `t3-turn`;
- `t3-rate`'s Previous is the optional `t3-edge-parameter`.

These two are tolerable, if the route view is the intended way through. The band/edge inversion is not: it is a
content dependency.

**X2 · minor: letters that change meaning between consecutive stations.** The contract's scoped-symbol rule
covers φ, c, λ, ρ, $p_k$ and π. The following reuses are outside it:

| Letter | Meanings along arms → radius | Where |
|---|---|---|
| $e$ | unit turn; signed true error; nonnegative half-width | `t3-rate`; `t3-intervals` (I4); `t3-radius` |
| $\beta$ | rate lower bound; end of $\Theta$; $h/2$ | `t3-rate`; `t3-edge-parameter` (P1); `t3-radius` (D2) |
| $c$ | the constant in $P_H\succeq cI$; conflict scalar | `t3-arms` (A1); `t3-rate` on |
| $\phi$ / $\varphi$ | direction angle; ray coverage | `t3-intervals` figure (I2); `t3-radius` |
| $G$, $\psi$ | closed loop / integrand; ramp / generic function | `t3-edge-parameter` (P1) |
| $\pi$ | generic law; plant density | `edge-parameter` readout (P2) |
| $\lVert\cdot\rVert$ | Frobenius; operator norm | `t3-band` Step 5 (B6) |
| $h$, $f$ | threshold, radial density; cell width, integrand | `t3-radius` §rigor (D3) |
| $C$ | coverage; curvature constant | `t3-intervals` §envelope (I7) |

*Repair.* Add the safe renames suggested in each finding, and extend the contract's scoped-symbol list with $e$
and $\beta$.

**X3 · minor: two worked rays that look the same.** `t3-intervals` works the ray $\theta=1$, $(1,0)$, with
$\hat J=5.4025$, $a_1=1.0161$, $k_1=0.5176$. `t3-radius` (like `t3-edge`) works the node $\theta=0.9931$,
$(1,0)$, with $\hat J=5.3983$, $a_1=1.0152$, $k_1=0.5174$.
- *Diagnosis.*
  - Neither page says that these are two different rays. A reader who compares digits sees them disagree in the
    third decimal, and suspects an error. At $s_{\max}$, `t3-intervals` gives $\hat x^\top\overline Z_H\hat x=9.39\times10^{-4}$
    and $s^3T_1=2.43\times10^{-3}$; `t3-radius` §conservatism item 2 gives $9.40\times10^{-4}$ and
    $2.48\times10^{-3}$.
  - At the first hash, that item attributed its numbers to "the worked ray of [[t3-intervals]]", which made the
    mismatch look like an error. At the last hash it says "the worked ray above", which removes the
    mis-attribution but not the unexplained near-duplicate.
- *Repair.* Add one sentence in `t3-radius`: "(`t3-intervals` used the plant $\theta=1$ exactly; this station uses
  the nearby quadrature node $0.9931$, so the digits differ slightly.)"

**Continuity, otherwise.**
- **arms → (turn) → band → rate flows well in content.**
  - `t3-arms` ends with "the chain compares them in three currencies", which is exactly the plan of the next four
    stations.
  - `t3-band` reuses `t3-arms`' grid numbers verbatim.
  - `t3-rate` recalls everything it uses, with E1's numbers, and its "every factor has a job" closes the loop that
    `t3-turn`'s "why factored" opened.
- **intervals → radius reads very well.**
  - `t3-radius`'s recall of $y_i^\pm$, $e_i$, $T_i$, $k_i$, $\mathcal U_i$ and $\mathcal L_i$ is exactly what
    `t3-intervals` built.
  - The envelope failure in `t3-intervals` motivates "signed at second order", and `t3-radius` Move 6 cashes it in.
  - The worked numbers carry over (certificate difference $0.002221$ at $s_{\max}$ in both).
  - The only friction is X3 and the letter $e$ (I4).

## What worked

- **"Why the statement looks like this" is genuinely predictive in every result station.** I could write down
  each statement before reading it: the ramp's $1/(2w)$, $M_\lambda$ against $\epsilon_B$, the degree sorting, the
  three parts of $\Xi_3$, the weight $\rho/\lvert\partial_\theta J\rvert$. `t3-radius`'s seven moves, each leaving
  one constant behind, are the best example on the route so far.
- **Exercises test the objectives and have checkable solutions.** All 37 exercises in the six stations, plus the
  Card checks, were solvable from the declared material. Every number I recomputed agreed, apart from rounding
  the lessons themselves flag.
- **Failure cases are concrete and correctly diagnosed.**
  - In `t3-band`, the off-center band, the unreachable threshold and the shrinking grid band.
  - In `t3-rate`, E3 with its stand-in algebra, and E5 at low $h$, a loss inside the domain.
  - In `t3-edge-parameter`, the flat stretch.
  - In `t3-intervals`, the idealized envelope, the entrywise $|V|$ and the mis-sorted degree.
  - In `t3-radius`, beyond $s_\star$ and the archived steps.
- **Evidence discipline** (see the honesty check). The tightness contrast in `t3-rate`, and the three tiers of
  numerical against rigorous in `t3-radius`, are what an author needs before quoting a number.
- **Figures that teach.**
  - `rate-bound` shows why the truth cannot fall behind the bound.
  - `phi-ray` (whole window) shows task 5 in one picture.
  - `band-slices` with the grid toggle shows the band error at a glance.
  - `edge-parameter` turns the edge form into "count the crossings, weight by flatness".
- **The Cards are compact and distinct from the Textbooks** in all six stations: statement, intuition with E1
  numbers, assumptions, proof sketch, uses, status.

---

## Recheck 1 (R3-b, 2026-11-24, 04:58–05:06 EST)

**Scope.**
- I re-read the patch sections of four handoffs:
  - W3-A "Patch round 1";
  - W3-B "Patch round 1" and "Round 2";
  - W4-I "Round 2" and "Round 3";
  - W4-R "Round 2" and "Round 3".
- I re-read every passage behind my findings, as the same weak-background reader, plus the text around each
  patch. I re-read `t3-rate` in full, because its letters changed throughout ($n$ for the unit turn,
  $e=\bar g_h-b$).
- I checked the new letters against the route contract's updated scoped symbols. They now include $e$ (an error
  vector, never a cost excess) and $\beta$ (a local helper only).
- I re-did every changed exercise and derivation.

**Build and browser.**
- Windows Python build at 04:59: "4 parts, 23 stations (22 written), 21 scripts, 1 styles, 13 sources (0 changed)".
  The HTML was frozen in my scratchpad, sha256 prefix `69a4b85a5bf15014`.
- Chrome 158.0.8127.38, headless, running two scripts from
  `/tmp/claude-1000/-home-chesi-active-eval-gym/863cde17-23bf-43ce-9dc3-56648d69b8a9/scratchpad/r3/`:
  - `r3b-figs.js`: all six stations, the Textbook and the Card, at 1440 px (light and dark) and 390 px. It
    clicks every figure button and reads Previous/Next on nine stations.
  - `r3b-probe.js`: `radius-race` (E1, E1c) and R3's `phi-ray` state, at both widths.
- Results are in `recheck/shots/`. In 36 views: 0 KaTeX errors, 0 page errors, 0 overflow, 0 unresolved
  references.

### Hashes rechecked (sha256; stable from 04:58 to 05:05)

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-arms.md` | `71b54a3a23872ad94df1dfcb2ce67e5c13aa5482f8c38e3a0267c06894f5d2e3` |
| `content/21-stage3-chain/t3-band.md` | `ef35a15097a2b03b126030ec05562861b885698db1ae2563b97efeeac2455219` |
| `content/21-stage3-chain/t3-rate.md` | `18bb1d7584e200e400b5d549dfccf8ec9973d2d248b6a9a17457d316c19a2166` |
| `content/21-stage3-chain/t3-edge-parameter.md` | `d3521836023285a5171d163a07db072090b8edac8ec74152941f0ee5bb19fd1f` |
| `content/21-stage3-chain/t3-intervals.md` | `0508d0d7256686f540b1b962a97cd1f3ac03f8851f7909912c1aac7530531102` |
| `content/21-stage3-chain/t3-radius.md` | `249794247d9e36e82c0b58072220ece947457487935197c12ccb2b785dce0295` |
| `content/21-stage3-chain/t3-edge.md` (for the Next flow only) | `58d40eb9093a996021818a2e5db99a3cea249c53422da68f3d1adb56cad93422` |
| `figures/t3-arms.js` | `b8ae6023f737cf09f4858954b1bd3fec74e5f83227babc86809b853036f8ec61` |
| `figures/t3-band.js` | `5929df7ed65ffdcecfb7ea21e2dacfe80306614264e37bae4e98bcf4546a3344` |
| `figures/t3-rate.js` | `72d315efe375670a7944fc6212ca26c4a8a5338740656c0d78681fbc66db663f` |
| `figures/t3-edge-parameter.js` | `29d3b0e2c160ee941980e08765f9334efbb6fba10069557d9e8134f1b4b9ad15` |
| `figures/t3-intervals.js` | `a8adb609dd7f9cbedee01091a922190d339222674103cd148d172b93800d4578` |
| `figures/t3-radius.js` | `a3f90342374c3e8edc0e169e275126719a1cab5ff3ca2a0742a26ed7587a36eb` |
| `overlay.toml` | `1f2cfbcb2c1a4cd6394f0bf1c78bd75014c8568a47d4a6a5306ceda33b0f2fdd` |

All six station hashes match the handoffs' final hashes.

### Moderate findings

| Finding | Status | Evidence |
|---|---|---|
| **B1 / X1**: `t3-band` reached before `t3-edge` | **Resolved** | `overlay.toml` and the rendered Previous/Next now run turn → edge → edge-parameter → band → rate → intervals → radius → structural (DOM, every link checked). `t3-band` says the optional `t3-edge-parameter` (now its Previous) is not needed. `t3-arms`' "What comes next" lists edge before band. `t3-rate` says `t3-band` comes "just before this lesson". See N3 for one leftover in `t3-edge`. |
| **I1**: the 94.6% unscoped; "special … not its brackets" | **Resolved** | The figure now reads "In E1 (one family, at one gain, at the one step $s_{\max}$)", with "Do not read this as typical". The new evidence comes from the 20 declared seeded families: the true advantage is positive in 10, and the signed bracket certifies it in 3, keeping 80%, 57% and 33%. The envelope certifies none, and the bracket gives the larger lower bound in 20 of 20. The selection paragraph now matches `pinned.json`: "ranked first by the largest $s_\star/s_{\rm end}$ … selected partly for how well its brackets do". It agrees with `t3-radius`. |

### Minor findings

**`t3-arms`.**
- **A1: resolved.**
  - Bounds from below ($J\ge\ell\lVert x\rVert^2$, with $\ell=1$ in E1) and from above (the dominating function
    is a constant times $\lVert x\rVert^2$).
  - The band's boundedness now has its one-line reason, and $c$ is renamed $\ell$.
  - The recalled Proposition `stage3_direction` now uses $\cert{P}$, $\eta_\theta$ and $\kappa$; all are defined
    in `t3-acceptance` §three boundaries, and render.
- **A2: resolved.** "Initial step size" and the Armijo test each get a clause.
- **A3: resolved, in the captions.** ΔK₁₁ and ΔK₁₂ are the changes of $k_1$ and $k_2$; the start planes show
  $x_1$ (position) and $x_2$ (velocity).

**`t3-band`.**
- **B2: resolved.** Links to `t3-setting`.
- **B3: resolved at 1440 px.**
  - The label reads "slope in J: −1/(2w) = −0.492", and the readout and caption explain both signs.
  - At 390 px the new, longer label is clipped (N1).
- **B4: resolved.** "Changes its length but not its unit direction" is written out.
- **B5: resolved.** $h'=h+2$, distance $0.274$ (checked: $\lVert[0.2632\ \ {-0.0747}]\rVert=0.2736$), "an
  arbitrary illustration".
- **B6: resolved.** $\lVert\cdot\rVert_2$ in Step 5, flagged as not the page's Frobenius norm.
- **B7: resolved.**
  - Axis labels "k₁ entry" and "k₂ entry"; the τ labels are outside the disk.
  - "cost level τ" is no longer clipped at 390 px.
  - In the grid view at 390 px, the dashed $\epsilon_B$ segment crosses "τ = h + w", which stays readable.
- **"Why the bound is loose" (on trust before): resolved.** The added expansion
  $\int(\tau-h)f_J=\tfrac23w^3f_J'(h)+\dots$ gives $\tfrac{w^2}3f_J'(h)/f_J(h)$. I checked it: $-0.00399$, then
  $-0.042$.

**`t3-rate`.** R1–R5 are all **resolved**.
- R1: the caption now says the tip "always lies on the rim; what is special to E1 is where on the rim".
- R2: $\bar a_i$ recalled, with E1's $0.6449$ and $1.3404$.
- R3: the coefficient form of $M_\lambda$ is recalled ("$0$ when the turn is zero"), and Step 7 uses it.
- R4: an "n" label on the unit-turn line (DOM and screenshot), and the λ ruler has headroom; nothing clipped with
  E1c.
- R5: "In the other 28 the band was empty … no candidate was dropped for any other reason."

The Round 2 relettering reads consistently:
- $e=\bar g_h-b$ and $n$ match the contract and `tool-arrows`' $\langle e,n\rangle\ge-\lVert e\rVert$, applied
  to $-e$;
- the equality case is $e=\epsilon_Bn$;
- E1's cosine is now $+0.99997$ and E1c's $-0.31$, both consistent with the new sign;
- I redid the worst-case exercise: $(0.00530+0.40764)/0.4130=0.9999$;
- $\beta$ is declared a local helper, as the contract allows.

One nit: the Card still writes $M_\lambda=\langle-b,n\rangle$ without the zero-turn convention, which the
Textbook now states.

**`t3-edge-parameter`.** P1–P4 are all **resolved**.
- P1: Θ's ends are $\theta_{\rm lo}$ and $\theta_{\rm hi}$; $\ell$ replaces ψ; "$G$ is any integrand (not the
  closed loop $G_K$)"; $k$ is marked local. There is no $\beta$ or $\psi$ left, and the only $\pi$ is the number
  $2\pi$.
- P2: the readout prints "ρ = plant density 0.50 × f(ς)".
- P3: glosses for "countably many" and Rolle, and a note that Steps 3 and 6 may be taken on trust.
- P4: 390 px shows no overlap and no clip.

The patch adds the real-analytic argument (N4).

**`t3-intervals`.**
- **I2: resolved.** α in the slider, readouts and caption; the figure module's header reserves φ for ray coverage.
- **I3: resolved.** $\Omega=\Theta\times\mathbb R^n$ is recalled.
- **I4: partly.** The signed error is now $z_i$, as in `t3-radius`. But the half-width is $e_i$ here and
  $\bar z_i$ in `t3-radius`, and each page misdescribes the other (N2).
- **I5: resolved.** The smallest SVG label is 12.4 px at 1440 px and 12.2 px at 390 px. No raw underscores, and
  KaTeX hats ($\hat D_1$, $\hat x$) render correctly.
- **I6: resolved.** Pressing "errors" also selects "log s" (screenshot), as the caption now says.
- **I7: resolved.** $\kappa_z$ for the envelope constant, $P^{(k)}$ for the full expansion.
- **I8: resolved.** The legend sits below the plane, with no overlap; smallest label 15.9 px at 1440 and 11.6 px
  at 390.

**`t3-radius`.**
- **D1: resolved.** "Δ never stands for the gain change"; the recalled root is written with $A$.
- **D2: resolved.** $h/2$ is written directly, and no $\beta$ remains.
- **D3: resolved.** "$\Delta\alpha^3/24$ times the largest absolute second derivative of the integrand on the
  cell".
- **D4: resolved.** Step 4 now derives $\varphi'$, $\varphi''$ and $\varphi'''$. I followed it:
  $\tfrac{d}{dr}(rf'+3f)=rf''+4f'$, and $5r^4(rf'+3f)+r^5(rf''+4f')=r^4(r^2f''+9rf'+15f)$.
- **D5: resolved.** "The domain's threshold annulus was defined to be exactly this image."
- **D6: resolved.** In the state "zoom to the reach" with $2s_{\max}$ on the binding ray: 0 overlapping and 0
  clipped labels at both widths (`r3b-probe.js`).
- **D7: resolved.** `radius-race`, E1 and E1c: 0 overlapping and 0 clipped labels at both widths. The marker
  labels stack above the plot, and the smallest label is 11.1 px at 390.
- **X3: resolved.** One sentence explains $\theta=1$ in `t3-intervals` against the node $0.9931$ here.

### Cross-station letters, against the contract's scoped symbols

| Letter | Status |
|---|---|
| $e$ | `t3-rate`: the error vector $\bar g_h-b$, which complies with the contract. `t3-radius`: no $e$. `t3-intervals`: $e_i$ is the nonnegative half-width, which is not an error vector and clashes with `t3-radius`' $\bar z_i$ (N2). |
| $\beta$ | Only in `t3-rate`, declared a local helper, which complies. Removed from `t3-edge-parameter` and `t3-radius`. |
| $c$ | $\ell$ in `t3-arms`. In `t3-band` Step 13, $c$ is the averaging lemma's point, the use the contract allows before `t3-rate`. The conflict scalar from `t3-rate` on. |
| $\varphi$/$\phi$ | Only the ray coverage $\varphi(y)$ in these six stations; the direction angle is $\alpha$. |
| $\pi$ | A generic law in `t3-arms` and `t3-band`, as allowed. Gone from the `edge-parameter` readout. |
| $G$, $\psi$, $\lVert\cdot\rVert$, $h$, $f$, $C$ | Resolved: P1, P1, B6, D3, D3 and I7. |

### Next flow in the new order

The Next links read correctly through Part 21. The prose agrees with the order in `t3-band`, `t3-rate`,
`t3-edge-parameter` ("The next station, [[t3-band]] …") and `t3-arms`. Two remaining points:
- `t3-edge`, now read before `t3-band`, still states `t3-band`'s result as already known (N3).
- `t3-arms`' Next is still `tool-arrows`, and `t3-turn`'s Previous is `tool-compactness`, because the toolbox
  part sits between Parts 19 and 21. That is by design of the map, and the route view orders the stations
  correctly. I record it and do not count it.

### The $s_{\max}$ corrections

No new problems.
- The old node radii ($0.3135$, $0.0632$) appear only where they are explained: `t3-radius` §rigor and the
  `radius-race` readout ("$s_{\max}=0.3085=\min(0.3135$ at the quadrature pairs, $0.3085$ on a dense law …)").
- Every other $s_{\max}$-dependent number uses $0.3085$ or $0.0585$, and the text and the figures agree.
- The binding-ray exercise closes with the printed inputs:
  $0.65653+0.11281+2.38532=3.15466$, and $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$.

### New findings

**N1 · minor (`ramp`, 390 px).** The new top-panel label "slope in J: −1/(2w) = −0.492" runs 10 px past the right
edge of its SVG. A phone shows "… = −0.49".
- *Repair.* At narrow widths, anchor the label at its end, or break it after "J:".

**N2 · minor (`t3-intervals` ↔ `t3-radius`, letters and cross-references).**
- *Location.*
  - `t3-intervals` "What falls out": "$|z_i|\le e_i=\hat x^\top\overline Z_H\hat x$ … Here $z_i$ is the signed
    truncation error on this ray, and $e_i\ge0$ is the half-width the certificate uses; [[t3-radius]] uses the
    same two letters."
  - `t3-radius` §setting: "$\bar z_i=\hat x^\top\overline Z_H\hat x$ … ([[t3-intervals]] writes the signed error
    as $e$; this page keeps the letter $e$ out of it.)"
- *Diagnosis.* The two writers fixed I4 in opposite directions. Now both cross-references are false.
  `t3-radius` writes the half-width $\bar z_i$, not $e_i$, and `t3-intervals` writes the signed error $z_i$, not
  $e$. A reader moving from intervals to radius is told that the letters match, and then reads that they do not.
  Also, the contract reserves $e$ for an error vector, and $e_i$ here is a nonnegative bound.
- *Repair.* In `t3-intervals`, rename $e_i$ to $\bar z_i$, which pairs with $Z_H$ and $\overline Z_H$ as
  `t3-radius` explains. Then change `t3-radius`' parenthesis to "([[t3-intervals]] uses the same two letters.)"

**N3 · minor (Next flow; `t3-edge`, W2-P2's file, unchanged).** `t3-edge` "Why this shape": "[[t3-band]] finds
that band training climbs a ramp-smoothed coverage whose gradient is $-\frac{\pi(\mathcal B)}{2w}\mathbb E_\pi[g\mid\mathcal B]$
…".
- *Diagnosis.* In the new order, `t3-edge` comes before `t3-band`. The sentence states a result the reader has
  not met yet, as if it were known. The ramp and $\pi(\mathcal B)/(2w)$ appear here for the first time, with no
  derivation.
- *Repair.* Mark it as a preview: "[[t3-band]], two stations on, will show that …"

**N4 · minor (`t3-edge-parameter`, optional; new text from math review EP8).** "Why not the report's [Edge regular]", last paragraph: "$B(\theta)$ is built from $1/\theta$, which is real-analytic for $\theta>0$, so … the zeros of the derivative of a real-analytic function on an interval are isolated unless the function is constant. It is constant only if … which happens in at most a few directions".
- *Diagnosis.* "Real-analytic" is beyond the declared background and not glossed. The fact about isolated zeros
  is recalled without a pointer. "At most a few directions" is asserted.
- *Repair.* Gloss "real-analytic (equal to its Taylor series near every point)". Label the zeros fact "a standard
  fact, not proved here". Give the reason for "a few directions", or write "(not shown here)".

### Recheck verdict

- **Both moderate findings are resolved:** B1/X1 (station order) and I1 (scope of the evidence).
- **Minor findings:** of the 32, 31 are resolved and 1 is partly resolved (I4, now N2). X2 is resolved apart from
  N2, and X3 is resolved.
- **New:** 4 minor findings (N1–N4), and one Card nit in `t3-rate`. None is critical or moderate.
- **Reader tasks 5 and 6:** still done without help on the patched `t3-radius`. Step 4 now also lets me check
  $\varphi'''$ instead of taking it on trust.
