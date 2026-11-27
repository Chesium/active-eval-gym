# Beginner review R4: entry and destination (`t3-question`, `t3-structural`, `t3-limits`)

**Reviewer.** R4, beginner reviewer (entry and destination), an agent. I wrote none of these lessons and reviewed
no earlier slice. This is an agent's reading, not evidence from a human beginner, and not evidence of what the
author will learn.

**Reading as.** The declared reader of `route-contract.md`: high-school algebra, one-variable calculus, vectors as
lists, matrix multiplication, and finite probability. Declared material: the toolbox (`content/20-proof-toolbox/`)
and the other chain lessons. I attempted every reader task before reading its answer. I used only the walkthrough
for help and recorded what I used.

**Inputs read first.** `CONTRACT.md`; `route-contract.md`, including the corrected $s_{\max}$ values and the precise
example shares; plan §0 (the informal goal, the translation table, tasks 1–8) and §7 (the story outline); the
rubric (`rewrite-workflow.md`, "Beginner reviewer" and gate 1). I did not read the W5-Q or W5-S handoffs. I saw
only the task-ledger summary lines before starting.

**Date.** 2026-11-24, about 04:40–05:15 EST.

## File hashes (sha256; unchanged from the first read to the last check, 05:13)

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-question.md` | `ec105db518a45db405c872bdd9db5d49849ac5c50ca0828de05ec6269b7a7bc4` |
| `content/21-stage3-chain/t3-structural.md` | `5e26e7a871c2d7bf2040601c6a253aa8ccb30cb39ccee94538a063e28e32b710` |
| `content/22-stage3-limits/t3-limits.md` | `2cea03aa756ba5ffd403e60d0f92d174b17592598a1996cc66fe38cdb3b1c795` |
| `scenes/coverage.js` (story scene and `t3-chain`) | `15c468fdb9086e18870120243beb5b69bb3cdcd32cc4b85a4dd8b766b49dd4e8` |
| `figures/t3-limits.js` (`failure-gallery`, `targeting-odds`) | `ba26ca9e2efe884a0281be0b29d3b5b5c6b12888fc4e10a87dd75646b355afbc` |
| `figures/t3-radius.js` (`radius-race structural`) | `a3f90342374c3e8edc0e169e275126719a1cab5ff3ca2a0742a26ed7587a36eb` |
| `figures/t3-turn.js` (`turn-mixer`, used for task 2) | `0df7a07bfe1df6df5c8b7bdc0d02b6ffe173c36f05eb249f5797249150fc8d23` |
| `figures/t3-rate.js` (`rate-bound`, used for task 2) | `72d315efe375670a7944fc6212ca26c4a8a5338740656c0d78681fbc66db663f` |
| `lab/coverage.js` (engine) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |

## Build and rendering evidence

- **Build.** `python build.py --course course/ese6180` (Windows Python) was green: 4 parts, 23 stations (22
  written), 21 scripts, 0 changed sources. Bundle sha256 `69a4b85a5bf150143151a35e7c2f2e54537766cdc322de85bdb3c0e57bdadf15`.
- **Browser.** Installed Chrome through `playwright-core`, light theme, with my own scripts, which are kept in the
  session scratchpad and not in the repository.
  - Every story step was captured at 1440 × 1000 and at 390 × 844, with the step scrolled to the active line. I
    recorded which scene panel was visible at each step.
  - The `t3-chain` figure was captured at both widths, and `radius-race structural` in its E1, E1c and
    "difference ÷ s" views. Both `failure-gallery` and `targeting-odds` were captured after all 100 families
    loaded, with all three histogram toggles.
  - I also captured `turn-mixer` and `rate-bound` at 1440 px for task 2.
- **DOM checks.** I checked the Textbook and Card of all three stations at 390 and 1440 px:
  - **KaTeX errors:** 0.
  - **Displays wider than their box:** 0.
  - **Page overflow:** none. The only "wide" elements were KaTeX square-root glyph paths in `t3-structural`, which
    are clipped and do not overflow the page.
  - **Page errors:** 0.
  - **Smallest figure labels:** 12.5 px in `failure-gallery` at 390 px, and 11.1 px in `radius-race` at 390 px
    ("s⋆ structural").
- **Numbers recomputed.**
  - **Engine.** E1 and E1c radii: E1 $s_\star=0.286388$ and $s_\star(L)=0.286383$ (ratio $0.99998$); E1c
    $s_\star(L)=0.206528$, $s_\max=0.058468$ and $s_\star^{\rm par}=0.231309$.
  - **By hand, at 4–5 digits:** E5 at the low threshold ($M_\lambda=0.22299$, $\epsilon_B=0.26959$, turn length
    2); the rose values in step 7 (no negative direction, so the clipping in the scene code never acts on E1);
    every arithmetic line of `t3-structural`'s E1 example; and task 2.
  - **Search shares.** These come from `examples/pinned.json` (see S-m3).

## Summary

| Station | Critical | Moderate | Minor |
|---|---|---|---|
| `t3-question` (story, Textbook, Card) | 0 | 3 | 13 |
| `t3-structural` | 0 | 1 | 8 |
| `t3-limits` | 0 | 1 | 5 |

**The eight reader tasks.** All are done with help from the walkthrough's own lessons. None is blocked.

| Task | Outcome | What helped |
|---|---|---|
| 1. Restate the headline; which word each hypothesis qualifies | Done with help; my mapping differed from the answer key | `t3-question` table; `t3-structural` "The headline, twice" (see S-M1) |
| 2. Read $b$, $D_0$, $D_1$, turn, $M_\lambda$, $\epsilon_B$; check `stage3_rate`(i) | Done with help | `turn-mixer` readout ($b$, $D_0$, $D_1$, turn, $M_\lambda$); `rate-bound` readout ($f_J(h)$, $\bar g_h$, $\epsilon_B$, $\dot c_i$) |
| 3. Why only $J=h$ enters $\nabla_KC$ (ray picture) | Done with help | `t3-edge` Moves 1–2; story step 6 (slivers) |
| 4. Derive $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$ | Done with help | Power rule (own); entrywise chain rule from `tool-matrix-gradient`; checked against `t3-edge` Move 3 |
| 5. $\sqrt{2/3}\,\bar\varsigma$, $\sqrt2\,\bar\varsigma$, and the $\tfrac12\hat J$ | Done with help | `t3-radius` Move 4 and "Why $\tfrac12\hat J$"; `tool-taylor` window |
| 6. Signed $\chi_2$, worst case at $s^3$; rationalized $s_\star$ | Done with help | `t3-radius` Moves 5–6 and "Which form to compute"; `tool-taylor` cancellation |
| 7. Name the violated hypothesis for each failure example | Done with help; confused once (E4) | `t3-limits` gallery and list; `t3-rate` E3 section (see L-M1) |
| 8. What the theorem does not claim about the recorded studies | Done with help | `t3-limits` items 3, 6 and 7; `t3-question` status |

**Judgment in one line.** The walkthrough delivers plan §0's destination as I experienced it. The five moderate
findings should be closed before acceptance. Two of them (S-M1, L-M1) bear directly on acceptance tests 1
and 7.

---

## `t3-question` (entry: story, Textbook, Card)

### Story, read as a first-time reader

**Does it make the question and the mechanism intuitive before any proof?** Yes, on a wide screen. The arc
follows plan §7 and builds the mechanism step by step:

1. coverage as accepted conditions;
2. one plant's ellipse, which is not a stability boundary;
3. the band chosen by **cost**, a horizontal stripe in the strip and a ring in the start plane;
4. the two disagreeing means as arrows;
5. the turn as a chord on the unit circle;
6. the slivers, with only the two ringed starts changing status;
7. the rose and the $\epsilon_B$ disk;
8. the race;
9. a loss on E5.

Each step adds one idea and one number line. The most effective steps for me were steps 3 ("the band selects by
cost, not by mass and not by distance from the origin"), 5 and 6.

**Does each step's picture show what its text says?** At 1440 px, yes in every step. I matched every
picture-referring sentence. Examples:

- the dotted segment from $D_0$ to $-b$ (step 5);
- the ringed starts (step 6, two of them);
- the dashed arrows cut at the frame (step 4);
- "$\theta=0.5$ dips to $-0.0195$" (step 6 strip);
- $-\bar g_h$ on the rim of the $\epsilon_B$ disk (step 7);
- the shaded range ending at $s_\star$ (step 8).

The small mismatches are listed as minor findings below.

**Is every quantity named before it is used?** All but one. $s_{\max}$ first appears in step 8 ("for every $s$
below $\min(s_{\max},s_\star)$"), in the race panel and in formula piece 4, without a gloss (Q-M1).

**Is the chosen-example disclosure visible?** Yes, and it is done well:

- step 1's text: "only 17 of the 1,536 candidates … (1.1%)";
- a persistent scene note under the formula at both widths: "E1 is chosen: 17 of 1,536 candidates (1.1%)
  qualify";
- step 8: "E1 was **ranked** by this very ratio", and E1c "found only after the search was amended";
- step 9's note: "E5 was built by hand … not found by a search".

**Phones (390 px): how much the one-panel layout hurts.** I recorded the visible panel per step: start, start,
strip, gain, gain, start, start, gain, gain. Each step's harm:

| Step | Text refers to a hidden panel | Harm |
|---|---|---|
| 1 | "(the cross in the gain plane)" | Low: $K_{\rm E1}$ is not needed until step 4 |
| 2 | "drawn as a curve in the plant strip" | Low: the number line prints $C_1(K)=0.748$ |
| 3 | "a ring around the acceptance edge" (start plane) | Low to medium: the strip carries the main point, selection by cost |
| 6 | "The plant strip compares the arms plant by plant. The lightest plants accept more after the background step …" | Medium: a separate claim (a plant-level trade-off that averages to a win), with no number in the line |
| **7** (not in the ledger's list) | "so $-\bar g_h$ lies on the rim of the disk of radius $\epsilon_B$ around $-b$" (gain plane) | **High**: the only picture of the band error, and so of the hypothesis $M_\lambda>\epsilon_B$, in the story. Phone readers see only the rose |
| 9 | "The band holds the two cheapest conditions" (start panel) | Low |

### Textbook and Card

The Textbook does what its objective asks:

- the precise headline (`#headline`);
- a word-to-condition table that matches plan §0 row for row, plus a "coverage" row;
- three readings, with "the band is a set of training samples" the most useful;
- the chain map and the route;
- an honest status.

The "How the story's numbers were made" section declares every choice and seed. The Card is a genuine summary
and is distinct from the Textbook. The three exercises have answers and test the objective.

### Exercise outcomes

- *Translate the sentence*: done, from the table.
- *The station's question*: done.
- *Which hypothesis fails in step 9?*: done ($M_\lambda>\epsilon_B$; the turn exists).

### Findings

**Q-M1 (moderate). Story step 8, "So for every $s$ below $\min(s_{\max},s_\star)$, the shaded range".**
- **Diagnosis.** $s_{\max}$ is never named in the story. The race panel marks it, formula piece 4 uses it, and the
  number line prints $s_{\max}=0.3085$. A first-time reader cannot tell what limits the guarantee besides $s_\star$,
  or why the range is a minimum of two radii. This is the one checklist item the story fails ("every quantity
  named before it is used").
- **Repair.** Add one sentence. For example: "$s_{\max}$, the **admissible radius**, is the longest step for which
  the model's cost bounds stay within half of each start's parent cost, so the Taylor argument of [[t3-radius]]
  applies. In E1 it is $0.3085$, just beyond $s_\star$, so $s_\star$ ends the range."

**Q-M2 (moderate). Phone layout, story step 7 (and step 6).**
- **Diagnosis.** At 390 px step 7 shows only the rose. The paragraph on $\bar g_h$, $b$ and $\epsilon_B$
  describes the gain-plane disk. That disk is the story's only picture of the band error, the quantity the
  headline's key hypothesis compares against. Step 6's plant-by-plant comparison is also invisible on phones, and
  its claim has no number in the line. The ledger lists steps 1, 2, 3 and 6, but not step 7.
- **Repair.** Do one of these:
  - on narrow screens, show the gain panel in step 7 (the rose is the secondary picture there);
  - split step 7 into 7a (rose) and 7b (disk);
  - add a narrow-only line, for example "on a wide screen, the gain plane shows $-\bar g_h$ on the rim of the
    $\epsilon_B$ disk".

  For step 6, add the per-plant extremes (for example "$\theta=0.5$: $-0.0195$") to the narrow number line.

**Q-M3 (moderate). Status, "Every link of the required route has a proof in the author's notes … each lesson
writes the proof out in full".**
- **Diagnosis.** This contradicts the destination's own status. `t3-structural` §Status says that Corollary B (the
  joint win) and the third-order parent version are "**stated without proof**" in the notes (audit B14), and that
  Corollary C is the **second-order** version of part (i). The entry therefore over-states the provenance of the
  headline's part (ii). Evidence labels must agree across stations (gate 3).
- **Repair.** "… has a proof in the author's notes, except the headline's parent comparison: the notes state it
  without proof, and the audit derived its radius (B11, B14). The notes prove part (i) for the second-order
  radius; the third-order version follows by the same one-line argument ([[t3-structural]])."

**Q-m1 (minor). Story step 1, the strip title "$C_\theta(K)$: accepted share of plant $\theta$'s starts", its rug,
and the dotted circle in the start plane.**
- **Diagnosis.** $C_\theta$ is introduced only in step 2. The rug of plant ticks and the dotted circle are never
  explained, and the story never says the starts are Gaussian.
- **Repair.** In step 1, add "the strip at the top shows each plant's own accepted share (step 2); its ticks are
  the 400 draws' plants". In the Textbook or step 1, say "random start: a standard Gaussian in the plane".

**Q-m2 (minor). Story step 7, "Each start direction contributes the coverage that its sliver gains per unit step".**
- **Diagnosis.** The rose is averaged over all plants. Step 6 just showed one plant ($\theta=1$) with red
  **losing** directions, so a reader expects negative petals and finds none. I checked: averaged over plants, no
  E1 direction is negative.
- **Repair.** "Each start direction contributes, averaged over plants, …".

**Q-m3 (minor). Story step 8.**
- **Diagnosis.** The start plane and the strip silently change to $s=0.286$, and the text does not mention them.
- **Repair.** Add one clause: "the start plane and strip now show the step at the end of the guaranteed range".

**Q-m4 (minor). Formula piece 4 and step 8 use $s_\star$; the Textbook headline uses $s_\star(L)$.**
- **Diagnosis.** The story states the conclusion of Theorem `stage3_radius`, whose hypothesis is
  $\dot c_1>\dot c_0$, under the headline's name. The Textbook explains that the two radii agree to four decimals
  in E1, but the story never says there are two.
- **Repair.** In step 8, add: "with the rate bound $L$ of step 7 in place of $\dot c_1-\dot c_0$ the radius is
  $s_\star(L)$, the same to four decimals here ([[t3-structural]])".

**Q-m5 (minor). $\le$ against $<$ at $s_{\max}$.**
- **Diagnosis.** The headline and Card say "$0<s\le s_{\max}$ and $s<s_\star(L)$", while the story formula and
  step 8 say "$0<s<\min(s_{\max},s_\star)$". A careful reader asks whether $s=s_{\max}$ is covered.
- **Repair.** Use one form everywhere, or note once that the endpoint does not matter.

**Q-m6 (minor). Chain order, "[[t3-turn]], [[t3-band]], [[t3-edge]] → [[t3-rate]]" (Required route) and the
chain-list order turn, band, edge, edge-parameter.**
- **Diagnosis.** `t3-structural`'s "chain, assembled" and the manifest order (coordinator fix after R3) use turn,
  edge, edge-parameter, band. The `t3-chain` figure's middle row also reads turn + band + edge.
- **Repair.** Reorder the list, the route line and the figure row to turn, edge, band.

**Q-m7 (minor). `t3-chain` box names.**
- **Diagnosis.** "Rate comparison", "Cost intervals" and "From turn to guarantee" differ from the station titles
  that the story's links render ("First-order advantage of targeting", "Model-based cost intervals with a cubic
  tail", "From turn structure to a guaranteed ordering"). A beginner has to guess that they match.
- **Repair.** Use the titles, or a short form that starts with the same words.

**Q-m8 (minor). Headline (`#headline`): "threshold annulus", "admissible radius", $\Xi_3$, $\chi_2$.**
- **Diagnosis.** These are used without a gloss. That is acceptable in an entry station, but the reader should
  be told they are defined later.
- **Repair.** Add "(constants defined in [[t3-radius]]; the threshold annulus in [[t3-acceptance]])".

**Q-m9 (minor). The headline's hypotheses here differ from `t3-structural`'s statement.**
- **Diagnosis.** This page omits the `stage3_rate` setting ($q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$,
  $D_0,D_1\ne0$) and "jointly continuous". The translation row "under certain assumptions" also omits them.
- **Repair.** Add them, or say "(and the training setting of [[t3-rate]])".

**Q-m10 (minor). Story step 9, "The band holds the two cheapest conditions".**
- **Diagnosis.** The reason (the threshold is low, so the conditions near it are the cheapest) is left to the
  reader.
- **Repair.** Add "because the threshold is low".

**Q-m11 (minor). Translation table at 390 px.**
- **Diagnosis.** Opening quotes render as closing quotes: ”uniform random selection”, ”acceptance”.
- **Repair.** Use typographic opening quotes in the source.

**Q-m12 (minor). Status "Open", "The recorded steps … ([[t3-radius]])".**
- **Diagnosis.** The full account is in `t3-limits` item 6.
- **Repair.** Link [[t3-limits]].

**Q-m13 (minor). Phone steps 1, 2, 3 and 9.**
- **Diagnosis.** The low-harm cases in the phone table above.
- **Repair.** A short narrow-only parenthesis, or nothing.

---

## `t3-structural` (destination)

### Reader-task outcomes (all eight, attempted before reading each answer)

I covered the answers and worked each task from the walkthrough. Then I compared my answer with the key.

1. **The headline: done with help.**
   - *What I did.* I restated the statement in full from "The headline, twice" and the Statement, and mapped the
     hypotheses with `t3-question`'s table. Most hypotheses (the domain, $f_J(h)>0$ and $M_\lambda>\epsilon_B$)
     went under "under certain assumptions", as both the plan table and this station's "Word by word" list do.
   - *What the key does.* It assigns each hypothesis to a different word: the domain to "conditions",
     $P_H\succ0$ to "acceptance", $f_J(h)>0$ to "raises coverage", and $M_\lambda>\epsilon_B$ to "more than
     uniform". It also adds two attributions the lesson never mentions, "'raises' without qualification → the
     parent" and an implicit "for the steps taken". I could not tell whether my answer counted (S-M1).
2. **Read off E1 and check `stage3_rate`(i): done with help.**
   - *Read.* From `turn-mixer`: $D_0=[-0.9313\ {-0.5677}]$, $b=[1.1792\ {-0.6956}]$, $D_1=[-1.1172\ 0.3798]$,
     turn $[-0.0929\ 0.8423]$ ($50.1^\circ$, length $0.8474$), $M_\lambda=0.8207$. From `rate-bound`:
     $f_J(h)=0.032338$, $\bar g_h=[1.1308\ {-0.2855}]$, $\epsilon_B=0.41299$, $\dot c_0=0.0264204$,
     $\dot c_1=0.0375944$.
   - *Checked by hand.*
     - $D_1=0.25D_0-0.75b=[-1.11723\ 0.37978]$.
     - $\hat D_0=[-0.85386\ {-0.52049}]$ and $\hat D_1=[-0.94680\ 0.32185]$.
     - Unit turn $n=[-0.10967\ 0.99397]$.
     - $M_\lambda=\langle-b,n\rangle=0.12932+0.69141=0.82073$.
     - $b-\bar g_h=[0.0484\ {-0.4101}]$, so $\epsilon_B=0.4129$.
     - Bound $=0.032338\times0.84744\times0.40773=0.011174\le0.0111741$.
     - As a cross-check, $\dot c_0=f_J\langle-\bar g_h,\hat D_0\rangle=0.032338\times0.81695=0.026418$.
   - *Help.* Every vector is printed in the two readouts. I needed no help beyond them.
3. **Why only the threshold enters: done with help.** Along a ray, the accepted set is $[0,\bar\varsigma]$, and
   $C=\langle F(\bar\varsigma)\rangle$. $K$ moves only the end. The Leibniz rule gives $f(\bar\varsigma)\nabla\bar\varsigma$:
   the mass at the end times the speed of the end. Mass inside or outside does not move to first order. *Help:*
   `t3-edge` Moves 1–2, and story step 6's slivers. My answer matched the key.
4. **$\nabla_K\bar\varsigma$: done with help.** $\bar\varsigma=h^{1/2}\hat J^{-1/2}$, so the power rule gives
   $-\tfrac12h^{1/2}\hat J^{-3/2}$. I rewrote $h^{1/2}\hat J^{-3/2}=\bar\varsigma^3/h$ myself. *Help:* the
   entry-by-entry chain rule for a function of a matrix (`tool-matrix-gradient`). It matched the key.
5. **The annulus and the half: done with help.** $|y-\hat J|\le s\Lambda_i\le\tfrac12\hat J$ gives
   $y\in[\tfrac12\hat J,\tfrac32\hat J]$, and $r=\sqrt{h/y}$ maps the window to $[\sqrt{2/3},\sqrt2]\,\bar\varsigma$.
   The window does two jobs: positivity (star-shaped sets) and a compact annulus, where the density is $C^2$. The
   $\tfrac12$ is a convention. *Help:* `t3-radius` Move 4 and "Why $\tfrac12\hat J$". It matched the key.
6. **Signed second order, rationalized root: done with help.**
   - *Second order.* $\varphi''(\hat J)$ is a value at one point, not a supremum, and the $s^2$ part of
     $(y-\hat J)^2$ is exactly $s^2a_i^2$. So the $s^2$ coefficients are exact and subtract between the arms.
     Only the $s^3$ leftovers are worst-cased, and they add.
   - *Root.* The rationalized form avoids cancellation when $\chi_2\ge0$ and has the right limit as $\Xi_3\to0$.
     For $\chi_2<0$, the textbook form is the accurate one.
   - *Help:* `t3-radius` Moves 5–6 and "Which form to compute", and `tool-taylor` (cancellation). It matched the
     key.
7. **Failure examples: done with help, confused once.** From the `t3-limits` list and gallery:
   - E5: the turn;
   - E5 at the low threshold: $M_\lambda>\epsilon_B$ only;
   - E3: $f_J(h)>0$ formally, while its mechanism is the one $M_\lambda>\epsilon_B$ excludes;
   - E4: $D_0\ne0$, the band law and $f_J(h)>0$;
   - unequal steps: equal lengths;
   - fixed reset: a radial density;
   - flat stretch: the null critical set (edge form only).

   E4's listed "a turn (one scalar gain can only reverse)" contradicted what I had learned in story step 9 and
   gallery panel 2, that a reversal **is** a turn (L-M1). Otherwise my answer matched the key.
8. **The recorded studies: done with help.** The studies use a fixed-radius circle grid, which is outside the
   domain, and the fixed-reset case is open. "0 of 57" belongs to the circle companion, not to Theorem
   `stage3_radius`. $\epsilon_B$ was never measured on the archives. The steps are not local. *Help:*
   `t3-limits` items 3, 6 and 7. It matched the key.

**Is the headline understandable as a precise version of the author's sentence?** Yes. "The headline, twice"
gives the sentence, a word-by-word translation, then the formula, in that order. "What the structural reading
buys" is the clearest passage in the walkthrough on *why* $M_\lambda>\epsilon_B$ is the hypothesis worth stating
even though it gives a shorter radius than Theorem `stage3_radius`. It says this is "not a stronger guarantee",
because $577$ candidates with $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$.

**Is the composition argument clear?** Yes. Obstacle 2 / Move 2 makes the key point without the formula:
$\Delta\dot c$ enters only the linear term, so lowering it lowers the cubic at every $s>0$. Fact 2 then gives
the price, $s_\star(L)\le s_\star$. Obstacle 3 / Move 3 explains the parent case in one idea: the parent's ray
coverage $\varphi(\hat J)$ is exact, so arm 0 contributes nothing. I recomputed every arithmetic line of the E1
example (both radii, the parent radius $0.94974$, and the $s=0.2$ rows). All match, and every row is ordered
bound $\le$ certificate $\le$ truth.

### Findings

**S-M1 (moderate). "Word by word" (§The headline, twice) against the Task 1 answer.**
- **Diagnosis.**
  - Task 1 asks "which word of the informal goal each hypothesis qualifies". The lesson's own model (this list
    and `t3-question`'s table, both after plan §0) puts the domain, $D_0,D_1\ne0$, $f_J(h)>0$ and
    $M_\lambda>\epsilon_B$ together under "under certain assumptions". It does not attribute them word by word.
  - The answer key attributes them one by one, differently, and adds two attributions taught nowhere ("raises"
    without qualification → $\dot c_1>0$; an implicit "for the steps taken").
  - The three mappings do not contradict each other outright. But a reader who follows the lesson writes a
    different answer and cannot tell whether it passes. This is acceptance test 1.
- **Repair.** Rewrite "Word by word" (and `t3-question`'s table row "under certain assumptions") as one line per
  hypothesis, naming the word it qualifies, using the Task 1 answer's attribution. Keep one mapping in all three
  places. Alternatively, say in the Task 1 answer that the attribution is partly a matter of reading, and accept
  the lumped form.

**S-m1 (minor). "The objects, recalled", "They are built from the per-ray numbers $\omega$, $a_i$, $k_i$, $T_i$,
$\varphi''(\hat J)$ and $\bar\varphi_3$".**
- **Diagnosis.** The displayed $\chi_2$ and $\Xi_3$ also use $\mathcal K_i$, $\mathcal T_i$, $\Lambda_i$ and
  $\Lambda^{\rm sq}_i$. $\mathcal K_i=\langle\omega k_i\rangle$ appears only in Step 5, later. $\mathcal T_i$,
  $\Lambda_i$ and $\Lambda^{\rm sq}_i$ are never recalled.
- **Repair.** Add one line: "$\mathcal K_i=\langle\omega k_i\rangle$, $\mathcal T_i=\langle\omega T_i\rangle$;
  $\Lambda_i$ the movement bound and $\Lambda^{\rm sq}_i$ the square-correction bound of [[t3-radius]]".

**S-m2 (minor). E1c example, "binding at the end plant $\theta=0.25$".**
- **Diagnosis.** E1's mass range is $[0.5,2.5]$, and no lesson states E1c's family. Per `pinned.json`, it is
  $\Delta t=0.5$, mass $[0.25,4]$, drag $0.5$ and $R=1$. The reader meets "$\theta=0.25$" with no context.
- **Repair.** Add one line to the E1c example (and wherever E1c is first shown) describing its family.

**S-m3 (minor). "What the structural reading buys", "$577$ of the $1{,}278$ candidates with $M_\lambda\le\epsilon_B$".**
- **Diagnosis.** With $15.0\%$ (230) meeting $M_\lambda>\epsilon_B$, the reader expects $1{,}536-230=1{,}306$. The
  missing 28 are the band-empty candidates (`pinned.json`, `bandEmpty`), which are excluded without comment. The
  same sentence is in `t3-rate` and `t3-limits` item 8.
- **Repair.** "… of the $1{,}278$ candidates with a nonempty band and $M_\lambda\le\epsilon_B$ (28 had an empty
  band)".

**S-m4 (minor). Task 2 answer, "With $\bar g_h=[1.1308\ {-0.2855}]$ from [[t3-edge]]".**
- **Diagnosis.** The task says to read from the figures of `t3-turn` and `t3-rate`. `rate-bound`'s readout
  prints $\bar g_h$. The answer also rounds the bound and the truth both to $0.011174$, so the "$\le$" being
  checked is invisible.
- **Repair.** Write "from `rate-bound`'s readout", and quote $0.0111737\le0.0111741$ as the figure does.

**S-m5 (minor). Task 1 answer, "the targeted step beats $C(K)$ too, for $s<\min\{s_\star(L),s_\star^{\rm par}\}$".**
- **Diagnosis.** It omits "$s\le s_{\max}$".
- **Repair.** Add it.

**S-m6 (minor). Example heading "E1: the structural radius equals $s_\star$ to five digits".**
- **Diagnosis.** The two values are printed as $0.28638$ and $0.28639$, and `t3-question` says "agrees to four
  decimals".
- **Repair.** Use "four decimals" in both places, or print both radii to six digits.

**S-m7 (minor). Proof Step 4, "$p_L(s)=\Xi_3s^2+\chi_2s-L$".**
- **Diagnosis.** $p$ is scoped to probability weights (`tool-arrows`). The local use is harmless, but avoidable.
- **Repair.** Rename it ($Q_L$, or "the quadratic $\Xi_3s^2+\chi_2s-L$").

**S-m8 (minor). `radius-race structural` at 390 px, E1c view.**
- **Diagnosis.** The top labels "s⋆ (num.)", "s⋆ structural" and "s_cert" collide, and the $s_{\rm cert}$ line
  runs through "s⋆ (num.)". They are readable at 1440 px.
- **Repair.** Stagger the label heights on narrow screens.

---

## `t3-limits`

### Outcomes

**Is it clear what is not claimed?** Yes. Items 1–9 are each one idea with its number:

- several rounds;
- unequal steps ($\alpha^\ast=1.4229$);
- the continuous law and the open fixed-reset case;
- numerical against rigorous radii, with the $7\%$ $s_{\max}$ story as a concrete reason;
- a small radius, with each ratio quoted with its generator;
- the archives and their provenance;
- $\epsilon_B$ unmeasured;
- "a failed hypothesis does not mean that targeting loses";
- no unconditional ordering.

The Card's "Pitfalls" turns these into a review list. I found nothing claimed that the earlier stations do not
support.

**Can I name the violated hypothesis for each non-example?** Yes, for all seven panels. E3 is handled honestly:
formally it violates $f_J(h)>0$, while its mechanism is what $M_\lambda>\epsilon_B$ excludes, with a stand-in
comparison. The one stumble is E4's "turn" entry (L-M1).

**Is the "how typical" figure readable and honest?** Yes.

- **Sampling unit and seeds.** The figure header states the sampling unit ("one random family"), the seeds
  ($20261124$–$20261223$, "all 100, fixed before any share was computed") and the generator's defaults. Each bar
  prints its share, and the counts are printed together.
- **Histograms.** The three histograms say which families they cover ("families with $\dot c_1>\dot c_0$" and
  "families with $M_\lambda>\epsilon_B$"). The $s_\star/s_{\rm end}$ view explains its log axis ("$-2=1\%$,
  $-1=10\%$") and counts censored families at the cap.
- **Scatter.** It separates filled points from hollow ones and marks the censored triangle.
- **Search shares.** The text gives them with the node-only caveat on C4.

The figure fills in progressively, in about ten seconds, and every panel was complete on my run.

**Does the dictionary help me go back to the report?** For symbols, yes. The collision list at the end is the
most useful part (the report's $w$, $q_\theta$, $Q$, $R$ and $\Phi_2$). For results, no (L-m1).

### Exercise outcomes

All five were attempted before reading the answers.

| Exercise | Outcome |
|---|---|
| *Unequal steps* | Done: $s(0.037594-0.042272)=-0.004678\,s$; panel 5 gives $-9.56\times10^{-4}$ at $s=0.2$ |
| *Which hypothesis?* | (a), (c), (d) and (e) done. For (b) I answered "the turn, or, for a reversal, $M_\lambda>\epsilon_B$", which disagrees with the key (L-M1) |
| *Provenance* | Done |
| *Is a quarter of $s_{\rm cert}$ a property?* | Done: neither ratio is a property of the theorem; the first is stable across generators |
| *The fixed reset* | Done with help (item 3 and panel 7) |

### Findings

**L-M1 (moderate). Reversals are treated two ways.**
- **Locations.** Gallery panel 4 ("Violated: … a turn (one scalar gain can only reverse)"); the list entry "Stage
  2 counterexample (E4)"; exercise *Which hypothesis?* (b) ("parallel gradients give $\hat D_1=\hat D_0$ (or a
  reversal), so $M_\lambda=0$"). The same reading appears in `t3-structural`'s Task 7 answer ("a turn (a scalar
  gain)").
- **Diagnosis.** Story step 9 ("A reversal is the largest possible turn"), gallery panel 2 (labelled "turn",
  $\|\hat D_1-\hat D_0\|=2$), `t3-turn` ("the only possible turn is a full reversal") and `t3-rate`
  ($M_\lambda=\|b\|=0.2230$ at the reversal) all count a reversal as a turn with $M_\lambda>0$. Exercise (b)'s
  "so $M_\lambda=0$" is false for a reversal: E5 at the low threshold has $M_\lambda=0.2230$. E4 does violate the
  turn hypothesis, but because $D_0=0$ leaves $\hat D_0$ undefined, not because a scalar gain "can only reverse".
  Task 7 is acceptance test 7, and a reader who learned the story's lesson is marked wrong here.
- **Repair.**
  - **E4:** "a turn: $D_0=0$, so $\hat D_0$ and the turn are undefined (a scalar gain could at most reverse)".
  - **(b):** "Parallel gradients: either no turn ($\hat D_1=\hat D_0$, $M_\lambda=0$), or a reversal (turn length
    2, $M_\lambda=\|b\|$), in which case the hypothesis that can fail is $M_\lambda>\epsilon_B$, as in E5 at the
    low threshold".
  - Align `t3-structural`'s Task 7 bullet.

**L-m1 (minor). The three-way dictionary has no rows for results.**
- **Diagnosis.** Going back to the report and the notes needs the result names, but none are mapped. For example:
  - `t3-radius` ↔ Theorem `stage3_radius` ↔ explicit-radius note Theorem 2;
  - `t3-structural` ↔ Corollary `stage3_structural` ↔ Corollaries C and B;
  - `t3-intervals` ↔ Lemma `stage3_intervals` ↔ chain note T10 (COV-QUAD).

  `t3-question`'s chain list covers stations ↔ report labels only. The "notes" column also mixes the
  explicit-radius note and the theorem-chain note without saying which symbol comes from which.
- **Repair.** Add a "Results" block (station · report label · note and result number), and tag note symbols with
  their note where the two differ.

**L-m2 (minor). Dictionary at 390 px.**
- **Diagnosis.** Lines whose entries contain commas parse ambiguously with "·" separators. Example: "Band
  half-width and band: $w$, $\mathcal B$ · $w$ (also the threshold weight), $\mathcal B_K(w)$ · $w$, $\mathfrak B$".
- **Repair.** Prefix the second and third entries with "report:" and "notes:".

**L-m3 (minor). Item 8, "$577$ of the $1{,}278$ candidates".**
- **Diagnosis.** The same as S-m3.
- **Repair.** The same as S-m3.

**L-m4 (minor). Gallery panel 7 title "(7) A flat stretch (t3-edge-parameter)".**
- **Diagnosis.** The title shows a raw station ID.
- **Repair.** Use "(optional branch: the edge form)" or the station title.

**L-m5 (minor). Gallery bars, the label "εB" in SVG text.**
- **Diagnosis.** At both widths it renders with a small raised epsilon ("ᵋB = 0.0880"), unlike the KaTeX
  $\epsilon_B$ beside it.
- **Repair.** Use the same glyph as the other figures' SVG labels.

---

## General checks

- **Symbols before use.**
  - In `t3-structural` and `t3-limits`, every symbol is recalled or linked, except the S-m1 aggregates.
  - In the story, every symbol is named before use except $s_{\max}$ (Q-M1).
  - The scoped symbols follow the contract: $c$ is the conflict, $e,n$ appear only in `rate-bound`'s readout,
    and $\varphi(y)$ is the ray coverage.
- **Consistency with earlier lessons.**
  - The numbers agree across the story, the Textbooks and the figures: $0.2864$, $0.3085$, $0.9746$, $0.0585$,
    $22.90$, $0.2230$/$0.2696$, and the shares $1.1\%$/$0.2\%$/$15.0\%$.
  - The exceptions are the chain order (Q-m6), the reversal (L-M1) and the provenance line (Q-M3).
  - The turn-mixer axes $\Delta K_{11},\Delta K_{12}$ differ from the story's $k_1,k_2$, but `t3-arms`' caption
    bridges them.
- **Cards against Textbooks.** All three Cards are short summaries, distinct from their Textbooks.
  `t3-structural`'s Card has the five result sections.
- **Figure labels at 390 px.** All are at least 11.1 px; the only collision is S-m8.
- **Controls.** The controls are understandable:
  - the race figure's E1/E1c buttons and "difference ÷ s / difference" toggle (explained in its caption) and its
    $s$ slider;
  - the gallery's $\lambda$ slider (panel 2) and $\alpha$ slider (panel 5);
  - the odds figure's three histogram toggles and "Click a point".
- **Honesty.** Every station that shows E1c carries the amended-search disclosure, including the race readout.
  E1's ranking by $s_\star/s_{\rm end}$ is disclosed in the story, the race readout and `t3-structural`'s example.
  Every radius is labelled numerical.

## Summary judgment

**Does the walkthrough, as I experienced it, deliver plan §0's destination?** Yes, subject to the five moderate
findings.

- **Entry.** The story builds the question and the mechanism before any proof: selection by cost, the turn,
  slivers at the edge, the band error and the short guaranteed range. Its numbers come from the engine, and its
  disclosures are visible at both widths.
- **Destination.** The headline is plainly a precise version of the author's sentence. The composition proof is
  short, its one non-obvious step (the root grows with its constant term) is explained without the formula, and
  the parent comparison is explicit.
- **Limits.** `t3-limits` says clearly what is not claimed, names a violated hypothesis for every non-example,
  and quotes every typicality number with its generator, seeds and sampling unit.
- **Tasks.** I completed all eight reader tasks from the walkthrough's own material, none blocked. Every
  "help" was the walkthrough's own lessons, as plan §0 intends.

**Before acceptance, close these:**

- **Two that touch the acceptance tests directly.**
  - **S-M1:** task 1's answer key uses a word-to-hypothesis mapping the lessons do not teach.
  - **L-M1:** reversals count as a turn in the story and `t3-turn`, but as no turn in `t3-limits` panel 4,
    exercise (b) and the task 7 answer.
- **Three in the entry station.**
  - **Q-M1:** $s_{\max}$ is unnamed in the story.
  - **Q-M2:** on phones, step 7 hides the only picture of the band error.
  - **Q-M3:** the entry's provenance line over-states what the notes prove.

None needs new mathematics. All are wording or layout. As always, this is an agent's reading. Whether the author,
reading alone, can do tasks 1–8 "without help" is the Phase 2 test, and this review cannot settle it.

---

## Recheck 1 (R4-b, 2026-11-24, 05:35–05:42 EST)

**Scope.** I rechecked the "Patch round 1" sections of `review/handoffs/W5-S.md` and `review/handoffs/W5-Q.md`,
and the route contract's new "Turn vocabulary" ruling. I read as the same weak-background reader and did not edit
any lesson. I re-read all three patched stations in full. Tasks 1 and 7 were redone against the revised keys. Every
phone view of every story step was tapped through. The automatic move and the screen-dependent sentence were
checked.

### Hashes rechecked (sha256; stable from 05:35 to the end of the recheck)

| File | sha256 |
|---|---|
| `content/19-stage3-question/t3-question.md` | `07c47972b6bfafd9d8f365442d4ba68c46f462ef284a79c4a5d157790d0517fa` |
| `content/21-stage3-chain/t3-structural.md` | `5d7442b80267e66452647aa4173621179bf655a5f54242617bb63c8905b01b14` |
| `content/22-stage3-limits/t3-limits.md` | `5b74303d0f85452d53597a835461a9c0ac3a5c8709d02a3ab345e3e614740e58` |
| `scenes/coverage.js` | `067e8bf248d9592b68ce0da559e6b87eeb63d75b2195731007a8cf2e0acd4cce` |
| `figures/t3-limits.js` | `cf057ee8a3431565a68301a7a581d75e94754b72761ba82d23939d77a572d611` |
| `figures/t3-radius.js` (unchanged) | `a3f90342374c3e8edc0e169e275126719a1cab5ff3ca2a0742a26ed7587a36eb` |
| `lab/coverage.js` (unchanged) | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |

The handoffs list the same hashes.

### Build and browser

- **Build.** The course build (Windows Python) was green: 23 stations (22 written), 0 changed sources. Bundle
  sha256 `9ed8b63faeb7ea6ea3a241c53c0e4538beb4922c9476c65f44a9d65a21154cb7`.
- **Browser.** Installed Chrome, light theme, with my own scripts in the session scratchpad. Captured:
  - every phone view of the 9 story steps at 390 × 844 (19 views), plus one extra tap per step to check the
    wrap-around;
  - the automatic move;
  - all 9 desktop steps at 1440 px;
  - `t3-chain` and `failure-gallery` at both widths, `targeting-odds` at 1440 px, and the dictionary at 390 px.
- **DOM checks.** On the Textbook and Card of all three stations at 390 and 1440 px: 0 KaTeX errors, 0 displays
  wider than their box, no page overflow and 0 page errors. No opening quote renders as a closing quote.

### The story on phones (390 px)

| Step | Views, in tap order | What the text refers to, now reachable |
|---|---|---|
| 1 | start → strip → gain | the cross in the gain plane (view 3) |
| 2 | start → strip | the $C_\theta$ curve (view 2) |
| 3 | strip → start | the band ring (view 2) |
| 4, 5 | gain only (no pager) | — |
| 6 | start → strip → gain | the per-plant comparison (view 2), now also on the number line ("$\theta=0.5$: $-0.0195$") |
| 7 | start (rose) → gain | **the $\epsilon_B$ disk with $-\bar g_h$ on its rim (view 2)** |
| 8 | gain (race) → start → strip | $s=0.286$ slivers and strip (views 2–3) |
| 9 | gain → start | the band's two cheapest conditions (view 2) |

- **Tapping.** Every tap advanced one view and wrapped around to the first.
- **Pager.** The pager ("●○○ tap ›") is legible and overlaps no label.
- **Stage height.** It stayed at 441–443 px, so the page does not jump between views.
- **Automatic move.** With no tap, step 7 went "1/2: start" → "2/2: gain" after 5.2 s, and back to "1/2: start"
  after 9.9 s.
- **Panels.** Every panel a step's text names is now reachable in that step.

### Reader tasks redone

**Task 1: gradeable now.** The key now lists "what a passing answer contains":

- the setting;
- the conclusion, for the true coverage of a continuous law;
- the range;
- the hypotheses, including the bookkeeping;
- the coarse mapping, which "is a full answer".

The finer attribution is moved to "Going further (not required)". My first-pass answer contains all five items, so
it passes. "Word by word" in `t3-structural` now matches `t3-question`'s table row for row, including the training
setting under "under certain assumptions". The lesson and the key now teach the same mapping. **Outcome: done with
help (the translation table), and gradeable.**

**Task 7: done with help, no confusion.** I redid it from the patched `t3-limits` list and gallery, with the
Turn-vocabulary ruling.

| Example | My answer | Matches key |
|---|---|---|
| E5 | No turn ($\hat D_1=\hat D_0$, $M_\lambda=0$): the turn hypothesis | yes |
| E5, low threshold, $\lambda>\lambda^\ast$ | A direction reversal is a $180^\circ$ turn with $M_\lambda=\|b\|=0.2230$; only $M_\lambda>\epsilon_B$ fails ($0.2230<0.2696$) | yes |
| E3 | An outcome reversal; formally $f_J(h)>0$; its mechanism is what $M_\lambda>\epsilon_B$ excludes | yes |
| E4 | $D_0\ne0$ ($D_0=0$, so $\hat D_0$ and the turn are undefined), the band law, $f_J(h)>0$ | yes |
| Unequal steps / fixed reset / flat stretch | Equal lengths / a radial density / the null critical set (edge form only) | yes |

The treatment of reversals now agrees everywhere I looked:

- story step 9 and its exercise;
- gallery panels 2 and 4;
- the list;
- exercise (b), whose rewritten answer is correct for both cases;
- "Check yourself";
- the Task 7 key;
- `t3-turn` and `t3-rate`.

One wording slip remains in panel 3 (N1).

### Original findings

**Moderate: all five resolved.**

| ID | Status | Evidence |
|---|---|---|
| Q-M1 | Resolved | Step 8 defines $s_{\max}$ as the "admissible step length … every bounded cost stays within half of its parent value", and says it ends just beyond $s_\star$ in E1 |
| Q-M2 | Resolved | Phone table above. The $\epsilon_B$ disk is step 7's view 2. Step 6's plant-level claim has a number on the phone line |
| Q-M3 | Resolved | Status: "Proved in the notes, with one exception". The parent comparison is "only stated in the notes … the audit derived its radius (B11, B14)". This now agrees with `t3-structural` |
| S-M1 | Resolved | See task 1 above |
| L-M1 | Resolved, with one minor slip (N1) | See task 7 above |

**Minor.**

| ID | Status | Note |
|---|---|---|
| Q-m1 | Resolved | Step 1 explains the strip, its ticks, the Gaussian starts, and the dotted circles (radii 1 and 2) |
| Q-m2 | Resolved | "averaged over the plants … no direction loses, although single plants do, as in step 6" |
| Q-m3 | Resolved | Step 8 names $s=0.2864$ for the start plane and strip |
| Q-m4 | Resolved | Step 8 introduces $s_\star(L)$, "agrees with $s_\star$ to four decimals here" |
| Q-m5 | Resolved | A note after the headline on the endpoint $s=s_{\max}$ |
| Q-m6 | Resolved | Turn, edge, band in the list, the route line and `t3-chain` |
| Q-m7 | Resolved | `t3-chain` boxes show station titles at both widths |
| Q-m8 | Resolved | The headline names where the annulus, $s_{\max}$, $\chi_2$ and $\Xi_3$ are defined |
| Q-m9 | Resolved | The training setting and joint continuity are in the box and the table row |
| Q-m10 | Resolved | "Because the threshold is low, the conditions near it are the cheapest" |
| Q-m11 | Resolved | Typographic quotes (DOM check: no closing quote before a word) |
| Q-m12 | Resolved | Links `t3-limits` |
| Q-m13 | Resolved | By the phone views |
| S-m1 | Resolved | $\mathcal K_i$, $\mathcal T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$ and $\bar\varphi_3$ are recalled before use |
| S-m2 | Resolved | E1c's family is stated (time step 0.5, mass $[0.25,4]$, drag 0.5, $R=1$, $H=6$, $K$) |
| S-m3 / L-m3 | Resolved | "with a nonempty band … (28 had an empty band)" here, in `t3-limits` item 8 and in `t3-rate` |
| S-m4 | Resolved | $\bar g_h$ is read from `rate-bound`; "$0.0111737\le0.0111741$" is quoted |
| S-m5 | Resolved | The parent clause has $0<s\le s_{\max}$ |
| S-m6 | Resolved | "agrees with $s_\star$ to four digits" |
| S-m7 | Resolved | "the quadratic $\Xi_3s^2+\chi_2s-L$" |
| S-m8 | **Not resolved (deferred)** | `figures/t3-radius.js` is unchanged; the request is with W4-R. The E1c labels still collide at 390 px |
| L-m1 | Resolved | A "results" block (station · report label · note result) and a note saying which note each symbol comes from. This makes going back to the report practical |
| L-m2 | Resolved | Dictionary lines read "walkthrough · report: … · notes: …" and parse cleanly at 390 px |
| L-m4 | Resolved | "(7) A flat stretch (the edge form's non-example)" |
| L-m5 | **Partly** | See below |

**L-m5 in detail.** The italic, larger $\epsilon$ helps. But in the gallery's bar labels the text after the
subscript stays on the subscript's lowered baseline. In "$\epsilon_{\rm B}$ = 0.0880" and "$M_\lambda>\epsilon_{\rm B}$
fails", the "B = 0.0880" and "B fails" sit below the $\epsilon$, so the $\epsilon$ still reads as raised ("ᵋB").
"$M_\lambda$ = 0" returns to the baseline correctly. Repair: end the subscript `tspan` with a baseline reset (as
the $M_\lambda$ label does), or draw the rest of the label in its own `tspan`.

### New findings

**N1 (minor). `failure-gallery` panel 3, "Violated: an outcome reversal. Formally $f_J(h)>0$ …"
(`figures/t3-limits.js`, E3 `fails`).**
- **Diagnosis.** The word after "Violated:" is the outcome, not a hypothesis. On task 7, the panel reads as if "an
  outcome reversal" were the violated hypothesis. The list and the Task 7 key word it correctly ("an outcome
  reversal … *Violated:* $f_J(h)>0$").
- **Repair.** "Violated: $f_J(h)>0$ (two fixed starts carry no density at the threshold) … The result is an outcome
  reversal: the background step wins." Or move "an outcome reversal" into the panel title.

**N2 (minor). Story step 1, "On a narrow screen the picture shows one panel at a time … tap it to move on" (the
known leftover).**
- **Diagnosis.** At 1440 px all three panels are in view, so a desktop reader is told how to use a control that is
  not there. It is harmless but slightly puzzling, and it sits between the start-plane explanation and the E1
  disclosure.
- **Repair.** Show it only below 520 px (a narrow-only class or a scene-inserted note under the pager). If the
  Markdown cannot do that, make it width-neutral: "On a phone, the picture shows one panel at a time …".

**N3 (minor). Story step 8 and the Card's Limits, "typically about one percent of the advantage or less: a median
under one percent on the engine's seeded families, and about one to six percent on other generators".**
- **Diagnosis.** The elaboration contradicts its lead: "one to six percent" is not "about one percent or less".
  `t3-limits` item 5 has the audit's generators at 1.7–5.8%.
- **Repair.** "typically a few percent of the advantage or less: a median under one percent on the engine's seeded
  families, and about one to six percent on other generators".

**N4 (minor). `t3-chain`, caption "The finite-step column uses the edge's rates but not the rate comparison".**
- **Diagnosis.** The figure draws no link from "Coverage moves only at the acceptance edge" to the finite-step
  column. A reader who trusts the picture misses a dependency that the caption states (the route has
  `t3-edge` → `t3-radius`).
- **Repair.** Add a small "rates →" connector from the edge box to the radius box, or a box note "uses the edge's
  rates".

**N5 (minor). Phone automatic move.**
- **Diagnosis.** In 3-view steps (1, 6, 8) the picture changes every 4.5 s while the reader is still on a paragraph
  that names one panel. A tap stops the cycle only by also advancing, so a reader who wants to stay on view 1 has to
  tap all the way round. This is not a comprehension blocker, since the pager shows where one is.
- **Repair.** Do one of these:
  - let the first tap on a cycling step only stop the cycle, and later taps advance;
  - lengthen the hold for 3-view steps;
  - start cycling only after the first view has been shown for the hold time.

### Updated judgment

No critical or moderate finding remains open in the three stations. The minor findings still open:

- S-m8 (deferred to W4-R);
- L-m5 (partly resolved);
- N1–N5.

All eight reader tasks remain done with help from the walkthrough's own lessons, none blocked. Task 1 is now
gradeable against an explicit key. Task 7 no longer contradicts the story. On phones every panel a step's text
uses can now be reached. **As I experienced it, the walkthrough delivers plan §0's destination.** N1 should be
fixed before the author's Phase 2 read, because it touches acceptance test 7. The other minor findings can be
batched. This remains an agent's reading, not the author's own Phase 2 test.
