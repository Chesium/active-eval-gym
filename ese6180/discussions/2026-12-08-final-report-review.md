# Review of the Final Report Draft (`final_report.tex`)

**Reviewed:** 8 December 2026
**Target:** `ese6180/Evaluation_Guided_Domain_Randomization/final_report.tex` (compiled `build/w3/final_report.pdf`, 9 main-text pages of the 10-page L4DC limit; 27 pages including references and Appendices A–F).
**Context:** Cross-checked against course requirements (`ese6180/resources/ESE6180-26Fall-Final-Project-Description.txt`), David Snyder's midterm and slide feedback (`Midterm-Comments-David/comments-2026-11-05.md`, `2026-11-29-david-slides-feedback.md`), and the retained data artifacts (`final_report/data/ppo_uniform_long.json`, `midterm_assets/ppo_loop_data.json`, `artifacts/linear-crossed-study-v1-report/summary.json`).

---

## 1. Executive Summary

### What is already strong (keep intact)
- **The core theory (§§4–5, Appendix A) is crisp, rigorous, and memorable.** Theorem 4 ($\nabla_K C(K) = \frac{1}{h}\E[\omega(p_z)(-\nabla_K \bar J_z)]$ with $\omega(p) = (1-p)\ln^2(1-p)$), its *boundary share $\times$ leverage* decomposition ($u e^{-u} \cdot u$, peaking at $63\%$ vs. $86\%$), and the finite-step explicit-radius comparison (Theorem 6 and Corollary 7) carry genuine L4DC technical depth.
- **The two conceptual takeaways are sharp:** (1) coverage moves only at the acceptance boundary, and (2) uniform sampling is *not* neutral because cost gradients scale with cost norm, allowing far-off rejected rays to hijack the update.
- **Reproducibility and provenance hygiene are rock solid.** Every number is macro-backed, the uniform PPO continuation passed gates G1/G2, and Appendices A–F document the full record honestly.
- **Page-budget headroom:** The main body currently ends ~85% down page 9 (out of 10 allowed pages), leaving **~1.1–1.2 pages** available for stronger visualizations and smoother prose without risking a page-limit overflow.

### The four issues holding the draft back
1. **Stitched, checklist-driven narrative:** Because `tmp/final-report-plan.md` split drafting across three parallel writers (W2a/W2b/W2c) following rigid slide-deck rules, the paper reads like assembled modules rather than one continuous argument. Forward references are tangled (CartPole appears in Fig. 1 on p. 3 and disappears until p. 8; Plants A and B are discussed on pp. 4–5 before being defined on p. 7), and §6 is framed as "three steps of weakening status" instead of a coherent sequence of assumption relaxations.
2. **Number overload drowning qualitative claims:** Raw per-seed triples (`51/54/45`, `27/24/27`, `13/22/22`, `62/55/68`), exact transition multiples (`76,800`, `102,400`, `153,600`, `179,200`, `230,400`), and lists of example constants (`c = 0.18`, `g_max = 0.80`, `0.0003`, `0.92`) clog the main text, forcing the reader to parse numbers before understanding the qualitative story.
3. **Hyper-defensive, AI-slop-like meta-commentary:** The draft leaks internal agent-workflow scaffolding (`"Contributions, each marked with its status"`, `"drafted, not claimed"`, `"our notes"`, `"Status."`, `"uniform, continued (declared later)"` inside a plot legend) and repeats the exact same caveats 4–6 times across 9 pages. Scientific honesty requires stating scope and caveats *clearly once*, not apologizing in every paragraph.
4. **Underpowered visualizations (and two stale appendix captions):**
   - **CartPole (§6.3)** only shows scalar spaghetti curves (`ppo_record.pdf`), which completely hide *how* Uniform and Targeted reshape the 2D `(start angle, pole half-length)` acceptance region—even though all per-cell data for both arms already sit in `ppo_uniform_long.json` and `ppo_loop_data.json`.
   - **Multi-step LQ (§6.2)** has *no figure at all* and drops the midterm's key finding that targeting helps specifically when plants conflict.
   - **Figure placement/sizing:** `ppo_record.pdf` floats onto page 9 *inside Section 7*; `pair_weight.pdf` is squeezed to `0.56\linewidth`; and Appendices B and C have stale captions that contradict the regenerated figures (`"pair"` and `"step on slide 3"`).

---

## 2. Narrative Flow & Coherence (Section-by-Section)

### Abstract (`00_abstract.tex`)
- **What feels unnatural:** Jumps abruptly from the theorem (`"beats a uniform step of equal length"`) into bare raw counts (`"303 of 667 families and less in 105"`) and a parenthetical caveat (`"(three development seeds)"`), ending on a flat note (`"with further training both lost it, uniform training sooner"`).
- **How to improve:** Thread the causal narrative:
  1. *Tension:* Uniform domain randomization lets high-cost, rejected conditions dominate the training gradient; RL curricula heuristically favor intermediate difficulty.
  2. *Theory:* In a one-step linear model with Gaussian starts, we prove that the coverage gradient is an exact reweighting of the cost gradient by $\omega(p)=(1-p)\ln^2(1-p)$ (peaking at $p \approx 86\%$), and prove a finite-step guarantee that targeted updates raise coverage and beat equal-length uniform updates.
  3. *Stress tests:* Beyond the model, boundary targeting outperforms uniform sampling in multi-step LQ simulations—especially when plants conflict—and in a CartPole PPO pilot it retains the starting operating region substantially longer than uniform training, though both eventually drift toward shorter poles under continued PPO.
  *(Save exact counts like `303/667` and `three development seeds` for the body.)*

### Section 1: Introduction (`01_introduction.tex`)
- **What feels unnatural:**
  - The opening two paragraphs are telegraphic (`"Domain randomization trains... The default training distribution samples... We measure a controller by its coverage..."`), lacking a natural motivating hook explaining *why* uniform sampling can go wrong.
  - `"Contributions, each marked with its status: 1. Proved ... 2. Simulated ... 3. Observed ..."` reads like an internal grading rubric or agent ledger, not an L4DC paper.
  - Contribution 3 (lines 41–47) dumps **10 raw numbers** into a single bullet (`102,400`, `45–54`, `40–50`, `273`, `28`, `24–27`, `13–19`, `153,600`, `230,400`).
- **How to improve:**
  - Open with the conceptual conflict: when one controller must handle diverse plants, uniform sampling can be steered by the hardest, unsolvable conditions, whereas RL curricula focus on intermediate difficulty without theoretical backing. Ask: *what training distribution actually maximizes coverage?*
  - Keep **Two feedback loops** and **Why this is an L4DC problem** (both are course requirements and are already clear!), tightening the transition into the certificate role.
  - Replace the `"each marked with its status"` list with clean, natural academic prose (or an unmarked contribution list where verbs carry epistemic weight naturally: *"We prove..."*, *"We validate in multi-step LQ simulations..."*, *"We test in a CartPole PPO pilot..."*) using **qualitative** claims, not raw counts.

### Section 2: Related Work (`02_related_work.tex`)
- **What feels unnatural:**
  - Lines 21–23: `"These rules are empirical. We derive a weight on the acceptance rate, with its peak at 86%, in a linear model only; this does not explain why those methods work."` This directly undercuts one of the paper's strongest hooks! Recall David Snyder's slide feedback (`2026-11-29-david-slides-feedback.md`): *"explaining theoretically why a common RL practice is effective is a super interesting thing to note!"*
- **How to improve:** Reframe positively while staying accurate: *"These curricula are designed empirically. In our tractable linear setting, an analogous intermediate-difficulty weighting emerges directly from the coverage gradient—offering a theoretical counterpart to these heuristics, though nonlinear RL introduces dynamics beyond our model."*

### Section 3: Problem Formulation (`03_problem.tex`)
- **What feels unnatural:**
  - **The stranded CartPole figure:** Figure 1 pairs the general loop schematic with `ppo_grid.pdf` (`"the running CartPole example"`), even though §3 is exclusively linear-systems notation ($x_{t+1} = A_\theta x_t + B_\theta u_t$, rays $z=(\theta,\hat x)$) and CartPole is never mentioned again until §6.3 on page 8.
  - **Cryptic certificate counterexample (lines 64–66):** `"in a two-plant example with hand-set training weights, a certified step lowers the training cost, yet coverage falls from 1 to 1/2."` Without one sentence explaining *why* (safe descent preserves stability of both plants, not the cost threshold on each plant individually, so misaligned weights can trade one plant's acceptance for the other's), this drops like trivia.
  - **Double definition of rays:** `ray` is defined in §3 (line 36) and re-introduced with almost identical phrasing in §4 (line 47).
- **How to improve:**
  - Either move `ppo_grid.pdf` into §6.3 (letting Figure 1 focus cleanly on the two feedback loops + a conceptual schematic of rays/acceptance boundary), or—if keeping CartPole in Fig. 1 as a motivating anchor—add a brief 2-sentence conceptual bridge in §3 explaining how the CartPole `(angle, pole length)` grid mirrors the abstract condition space.
  - Give the Lyapunov-certificate bridge one extra sentence of intuition (stability $\neq$ coverage, so the certificate governs step *length* while the sampling law governs step *direction*).

### Section 4: Main Result (`04_main_result.tex`) & Section 5: Finite Steps (`05_finite_steps.tex`)
- **What feels unnatural:**
  - **Broken reading order around the two-plant example:**
    - Page 4: Figure 2 (`pair_weight.pdf`) appears *before* Definition 1 and references *"Theorem 4 in the two-plant example of Section 5"*.
    - Page 5: `"How to read Theorem 4"` refers to *"the example"* (`"plant B (36% accepted) gives 57% of the uniform pull... 111° from ∇C (Figure 3)"`).
    - Page 7: `"The example"` is finally defined—three pages after its first appearance!
  - **Number dump in §5 ("The example", lines 69–79):** Packs 17 numbers into 5 sentences instead of explaining the tug-of-war mechanism cleanly.
  - **Abrupt non-sequitur in §4 (line 111):** `"it fails for CartPole with PPO."` feels dropped out of nowhere mid-theory. Better: *"When dynamics are nonlinear or the training objective differs from the acceptance metric, reweighting rays no longer yields the exact coverage gradient."*
  - **Repetitive scope disclaimer in §5 (lines 65–67):** `"The scope is narrow on purpose. 'Targeted beats uniform' means one update, at equal step length, below s_*, in this model..."`—immediately repeated again in §7 Limitations.
- **How to improve:**
  - **Introduce the two-plant running example briefly *once*, right before or alongside Figure 2** (just the qualitative setup: two contracting 2D plants—Plant A mostly accepted near the boundary, Plant B mostly rejected with larger gain and opposite sign—so when Figure 2 and Figure 3 appear, the reader immediately knows who Plant A and Plant B are!). Move the exact numerical parameters (`ρ = 0.6σ`, `c = 0.18`, `g_max = 0.80`, singular-value ranges, closed-form `0.0003`) into Appendix C (or a compact parameter note).
  - Float Figure 2 *after* Theorem 4 (top of page 5 instead of top of page 4), so the reader sees $\omega(p) = (1-p)\ln^2(1-p)$ *before* reading a plot of $\omega(p)$.
  - In §5 `"How typical is this?"`, highlight the qualitative story cleanly: *the two-plant example is deliberately sharp (uniform actually lowers coverage); across 300 random families, uniform usually still improves coverage, just more slowly—and the theoretical radius $s_\star$, while conservative by several orders of magnitude due to worst-case curvature bounds, never fails.*

### Section 6: Beyond the Model (`06_beyond.tex`)
- **What feels unnatural:**
  - **Defeatist framing (lines 5–7):** `"Here we leave it in three steps of weakening status: other start laws (the gradient identity is proved; the step guarantee is not extended), a multi-step LQ simulation (simulated) and CartPole with PPO (observed)."` That tells the reader the paper is going downhill!
  - **§6.2 (Multi-step LQ)** strips out the best scientific finding of the entire study: the midterm showed that targeting's benefit *depends directly on plant conflict* (no gain on same-shape families, modest gain on random/rotated, largest gain on mirrored families—confirming the exact tug-of-war mechanism predicted by §§4–5!). Instead, §6.2 only recites raw counts (`303, 259, 105`, `1.3 percentage points`, `312, 259, 86 of 657`) and ends defensively (`"This is a statistical advantage only in the sense of these counts: there is no significance test, and nothing is proved in this setting"`).
  - **§6.3 (CartPole with PPO)** is split into 5 staccato mini-paragraphs (`Setup.`, `At the matched budget.`, `The whole record.`, `The uniform control.`, `Status.`), packed with raw per-seed triples (`51/54/45`, `43/40/50`, `27/24/27`, `14/13/19`, `61/68/58`, `13/22/22`, `62/55/68`), and spends an entire paragraph (`Status.`) repeating caveats that also appear in Fig. 4's legend, Fig. 4's caption, §7, and Appendix E.
- **How to improve:**
  - **Reframe §6 as systematic stress-testing:** *"Sections 4–5 rely on four strong idealizations: a Rayleigh start radius, a one-step quadratic cost with $B_\theta=I$, equal-length gradient steps, and a training objective aligned with the acceptance metric. We now relax these assumptions one by one to see what transfers and where the picture changes."*
  - **In §6.2:** Lead with the qualitative insight—*even with a 10-step LQ cost, a hard boundary band instead of $\omega$, fixed-radius starts, and certificate-capped Armijo steps, targeting outperforms uniform far more often than it loses, and the advantage concentrates in plant families whose gradients conflict*—supported by a compact breakdown figure (see §5 below) and a clean one-sentence summary of the overall win/loss ratio (`303` vs. `105`; `312` vs. `86` at equal step length). Drop the self-retracting `"statistical advantage only in the sense of these counts"` sentence.
  - **In §6.3:** Tell the geometric story smoothly in 3 coherent paragraphs (not 5 chopped stubs):
    1. *Setup:* CartPole `(angle, pole half-length)` grid, recovery criterion, uniform vs. refreshed-frontier PPO from the same parent.
    2. *What happens—early retention vs. late drift:* Pair the narrative directly with the **new 2D coverage-shape comparison figure** and the cleaned-up learning curves. Explain qualitatively: at the matched budget (~100k transitions), both arms accept roughly the same total number of cells, *but their accepted sets have very different shapes*—targeting expands outward while keeping nearly the entire starting region, whereas uniform has already begun eroding the longer-pole starting cells. Continued to ~250k transitions, both arms ultimately drift into the same disjoint short-pole band and abandon the nominal cell; targeting simply delays this drift substantially (retaining starting cells past 150k, after uniform has lost all of them).
    3. *Why this happens & scope (one concise paragraph, NOT titled "Status."):* Connect back to the theory's broken assumptions—PPO optimizes survival reward ($+1$/step) rather than the acceptance criterion, has no step-size certificate, and suffers realized exposure drift toward short poles in both arms—and state the pilot scope cleanly once (3 seeds, 64-episode point estimates, uniform continuation run post hoc using the fixed-arm runner, full record and v6–v8 variants in Appendix E).

### Section 7: Discussion and Conclusion (`07_discussion.tex`)
- **What feels unnatural:**
  - **Limitations** repeats verbatim almost every disclaimer already stated in §§4, 5, 6.1, 6.2, and 6.3 (`H=1, B=I...`, `s_* = 0.0014 vs 0.93`, `counts without a significance test`, `three-seed development pilot`, `not declared in advance`).
  - **Next steps (line 28):** `"Our notes extend the gradient identity to horizons H > 1 and to continuous plant families; both are drafted, not claimed, and the step guarantee for a multi-step cost is in progress."` Pure internal-memo / AI-slop language.
  - **Conclusion (lines 36–39):** Ends flatly (`"lost the starting region later than uniform training, but lost it too"`).
- **How to improve:**
  - Make **Two takeaways** punchy and conceptual (already good; remove the redundant `16 of 300` re-citation if already covered in §5).
  - Tighten **Limitations** into 3 concise thematic points (*model scope*, *bound conservatism*, *deep-RL mismatch*) instead of re-listing every single caveat from earlier sections.
  - Rewrite **Next steps** in forward-looking research voice (per David's slide advice: focus on what *passes through* and what the key open technical problem is—e.g., per-ray quadratic scaling carries over to $H>1$ and continuous families, while controlling horizon growth of curvature constants naturally calls for a Lyapunov-certificate norm; in deep RL, aligning reward, controlling realized exposure, and running a pre-registered multi-seed comparison are the natural next experiments). Never mention `"our notes"` or `"drafted, not claimed"`.
  - End **Conclusion** with a strong synthesis: *boundary weighting gives domain randomization a principled direction when plants compete, while the CartPole pilot underscores that direction alone is not enough—without reward alignment, exposure control, and step-size discipline, prolonged RL training drifts regardless of the sampling law.*

---

## 3. Number Overload Audit (Before $\to$ After Examples)

The draft currently repeats exact numbers in places where qualitative claims belong, and forces readers to parse slash-triples (`51/54/45`) in body prose even though Appendix E already holds the full tables.

| Location | Current text (number-heavy) | Suggested qualitative-first rewrite |
|---|---|---|
| **Intro, Contrib. 3** (`01_introduction.tex:41–47`) | *"In CartPole with PPO, three development seeds, at a matched budget of 102,400 transitions both laws accept a similar number of cells (45–54 targeted, 40–50 uniform, of 273), and the targeted runs keep more of the 28 starting cells (24–27 against 13–19). With further training both laws lose the starting region: the uniform runs keep none from 153,600 transitions on, the targeted runs none from 230,400."* | *"In a CartPole PPO pilot, frontier targeting and uniform sampling accept a comparable number of conditions at a matched budget, but targeting preserves far more of the starting operating region. Under prolonged training, both laws eventually drift toward short poles and abandon the starting region, with targeting delaying that loss."* |
| **§5 The example** (`05_finite_steps.tex:69–79`) | *"Two plants of equal weight, $K=0$, $\rho=0.6\sigma$. One step scales a start by 0.2–0.55 (plant A) or 0.5–0.8 (plant B, which also flips its sign)... (largest one-step gain 0.80, then at most 0.92)... At step length 0.15, coverage goes from 52% to 51% (uniform) or 57% (targeted); the targeted step trades plant B (36% to 31%) for plant A (69% to 83%). With $\Delta=0.31$, $g_{\max}=0.80$ and $c=0.18$, Theorem 6 gives $s_\star=0.0014$ (closed form $0.0003$), yet the actual lead lasts to step $0.93$."* | *"In the two-plant example (exact parameters in Appendix C), both closed loops contract before and after either step, but Plant B is farther from the threshold and pulls against Plant A. Under uniform sampling, Plant B's larger cost gradients dominate and slightly reduce total coverage (52% to 51% at step $s=0.15$), whereas targeted sampling shifts weight onto Plant A and raises coverage to 57% (Figure 3). Here Theorem 6 guarantees a lead up to $s_\star = 0.0014$, while the actual lead persists to $s = 0.93$."* |
| **§6.3 CartPole** (`06_beyond.tex:57–78`) | *"After 102,400 transitions the arms accept a similar number of cells, 51/54/45 targeted and 43/40/50 uniform (seeds 0/1/2), but differ in what they forget: the targeted runs keep 27/24/27 of the 28 starting cells and the uniform runs keep 14/13/19. The targeted runs continued to 256,000 transitions... accept 61/68/58... keep 13/22/22 at 153,600... none from 230,400... half-length of at most 0.2 m... [uniform] none from 153,600... at most 0.3 m... 62/55/68... from 76,800 to 179,200..."* | *"At the matched budget (~102k transitions), both arms accept roughly 45–50 cells overall, but their coverage shapes diverge (Figures 4–5): targeted runs retain nearly all of the 28 starting cells while expanding outward, whereas uniform runs have already lost roughly a third to half of the starting region. Continued to 256k transitions, both arms end with similar total acceptance (~60 cells) and zero collapse, yet both migrate completely onto short poles ($\le 0.3\text{ m}$), losing the nominal cell $(0^\circ, 0.5\text{ m})$. The difference is timing: uniform training abandons the entire starting region by ~154k transitions, whereas targeting still retains roughly half to three-quarters of it there and only loses it by ~230k (full per-seed counts in Appendix E)."* |

**Rule of thumb for the revision:** Keep **at most 2–3 anchor numbers per paragraph** in the main text (e.g., `86%`, `52% → 57% vs. 51%`, `303 vs. 105`, `~102k / ~154k / ~230k`). Put every slash-triple (`51/54/45`), intermediate constant (`c=0.18`, `0.0003`), and per-checkpoint table in **Appendices C, D, and E** (or a single clean summary table if needed).

---

## 4. Defensive / AI-Slop Phrase Audit

Many phrases in the current draft are artifacts of `tmp/final-report-plan.md`'s safety checklist rather than natural scientific writing. Below is an inventory of the specific offenders and how to fix them without sacrificing a shred of scientific honesty.

| File & Line | Exact current phrasing | Why it reads like AI-slop / defensive boilerplate | Natural academic replacement |
|---|---|---|---|
| `01_introduction.tex:28–41` | `"Contributions, each marked with its status: 1. Proved ... 2. Simulated ... 3. Observed ..."` | Reads like an automated rubric tagger or project-management table. | Use natural verbs: `"Our main contributions are threefold: (1) We prove... (2) In multi-step LQ simulations, we find... (3) In a CartPole PPO pilot, we observe..."` |
| `02_related_work.tex:21–23` | `"We derive a weight on the acceptance rate, with its peak at 86%, in a linear model only; this does not explain why those methods work."` | Over-apologetic self-dismissal; undercuts the paper's motivation. | `"In our linear model, an analogous intermediate-difficulty weight (peaking at 86%) arises directly from the coverage gradient, offering a theoretical counterpart to these empirical rules."` |
| `04_main_result.tex:111` | `"...it fails for CartPole with PPO."` | Abrupt, oddly specific aside mid-theorem-discussion. | `"...it does not hold exactly under nonlinear dynamics or misaligned RL rewards."` |
| `05_finite_steps.tex:65–67` | `"The scope is narrow on purpose. 'Targeted beats uniform' means one update, at equal step length, below s_*, in this model."` | Defensive phrasing (`"narrow on purpose"`) repeated verbatim in §7 and App. A. | Fold cleanly into one brief remark: `"Corollary 7 compares a single equal-length update from a shared gain; multi-round dynamics and unequal step lengths lie outside the one-step guarantee (Section 7)."` |
| `06_beyond.tex:5–7` | `"Here we leave it in three steps of weakening status: other start laws (the gradient identity is proved; the step guarantee is not extended)..."` | Meta-commentary that frames the second half of the paper as weak. | `"We now relax the one-step model's assumptions in three stages—first the start distribution, then multi-step LQ dynamics and line search, and finally nonlinear CartPole with PPO—to test what carries over."` |
| `06_beyond.tex:39–40` | `"This is a statistical advantage only in the sense of these counts: there is no significance test, and nothing is proved in this setting."` | Retracts its own phrase (`"statistical advantage"`), then repeated in §7 and App. D. | Delete the phrase `"statistical advantage"` altogether; write `"Across the 667 families, targeting outperformed uniform roughly three times as often as it lost, with the largest gains on conflicting plant families."` |
| `06_beyond.tex:80` | `"\textbf{Status.} These are development pilots with three seeds, which we describe without inference."` | A main-text paragraph titled **Status.** reads like a lab audit log. | Rename to **`\textbf{Why both arms drift, and scope.}`** Lead with the mechanism (reward mismatch, uncertified steps, realized exposure drift), then state the 3-seed / post-hoc control scope in 2 clean sentences. |
| `figs/ppo_record.pdf` legend (`make_report_figures.py:248`) | `"uniform, continued (declared later)"` | Process-provenance caveat jammed into a figure legend. | `"uniform (continued)"` in the legend; note once in §6.3 and Appendix E that the continuation was run after observing the targeted trajectory. |
| `07_discussion.tex:28` | `"Our notes extend the gradient identity to horizons H > 1 and to continuous plant families; both are drafted, not claimed, and the step guarantee for a multi-step cost is in progress."` | Classic AI-agent workflow artifact (`"our notes"`, `"drafted, not claimed"`). Readers cannot see your notes. | `"Extending the gradient identity to multi-step horizons (H > 1) and continuous plant families is straightforward in principle because per-ray quadratic scaling still holds; the open theoretical challenge is establishing a finite-step guarantee whose curvature constants do not blow up with H."` |
| `appendix/B_start_laws.tex:11,91` | `"only drafted"`, `"drafted in our notes and not claimed here"` | Same internal-memo leakage. | `"Developing a smoothed cost-band surrogate for discrete start grids is left for future work."` |
| `appendix/D_multistep.tex:120` | `"\textbf{What is not claimed.}"` | Defensive boilerplate heading. | Fold into a brief `"Scope."` sentence or keep concise without checklist phrasing. |

### The "State Each Caveat Once" Consolidation Rule
Currently, the same disclaimers are repeated everywhere across 9 pages:
- `"three development seeds"` appears **6 times** in the main text (Abstract, Intro, §6.3, Fig. 4 caption, §7 Limitations, §7 Conclusion).
- `"not declared in advance / declared later"` appears **5 times** in the main text (§6.3 text twice, Fig. 4 legend, Fig. 4 caption, §7 Limitations, §7 Next steps).
- `"one update, equal step length, nothing proved about repeated rounds"` appears **3 times** (§5, §7, App. A).

**Fix:** State each caveat **once, cleanly and prominently**, in its home section (one-step scope in §5/§7; multi-step protocol caveats in §6.2/App. D; CartPole pilot/post-hoc control caveats in §6.3/App. E), and do not echo it in the Abstract, Introduction, plot legends, and Conclusion.

---

## 5. Visualization & Layout Review

### 5.1 High-Priority Addition: CartPole Coverage-Shape Comparison (Uniform vs. Targeted)

**Why the current Figure 4 (`ppo_record.pdf`) is insufficient:**
- Line charts of `cells accepted` and `starting cells kept` hide the *spatial geometry* of the controller's competence. Looking only at `ppo_record.pdf`, a reader sees both arms accepting ~60 cells at 256k while `kept` drops to 0, and cannot visually grasp that the accepted set has **detached from the starting region and slid completely into a disjoint short-pole band** ($\le 0.2\text{--}0.3\text{ m}$), leaving the nominal CartPole cell $(0^\circ, 0.5\text{ m})$ dead.
- By contrast, the midterm's `midterm_assets/ppo_loop.pdf` (built from `scripts/extract_ppo_loop_data.py` and `scripts/make_midterm_figures.py`) was the single most praised figure in David Snyder's midterm review (`C013`: *"This is actually a very interesting result! ... Can we run PPO with uniform data allocation and see how the policy robustness evolves over training iterations?"*).

**Good news — all required data are already on disk (zero new experiments needed):**
- `final_report/data/ppo_uniform_long.json` contains all **31 reference checkpoints** (parent + 3 seeds $\times$ 10 budgets from 25.6k to 256k) with full per-cell recovery counts on the 273-cell grid.
- `midterm_assets/ppo_loop_data.json` contains the exact matching **31 reference checkpoints** (plus the 30 discovery frontiers) for the targeted refreshed-frontier arm (`v5-adaptive`).

**What the data actually show (verified from both JSONs):**
- **Parent (0k):** 28 accepted cells concentrated at medium-to-long poles (`0.5–1.5 m`), moderate angles (`±20°`).
- **51k:** Both arms expand modestly around the parent contour.
- **102k (matched budget):**
  - **Targeted:** Expands *outward* around the parent outline, retaining nearly all starting cells (`24–27/28`, spanning `0.2–1.0 m`).
  - **Uniform:** Already eroding from the top of the parent outline (`13–19/28` kept; `1.0–1.5 m` largely gone) as the blob slides downward.
- **154k:**
  - **Uniform:** Completely detached from the parent outline (`0/28` kept; strictly $\le 0.3\text{ m}$, disjoint band).
  - **Targeted:** Still spans both the parent outline and shorter poles (`13–22/28` kept; up to `0.75–1.0 m`).
- **205k:** Uniform has compressed into ultra-short poles (`0.04–0.1 m`); Targeted still retains part of the parent region in 2 of 3 seeds (`0.075–0.75 m` and `0.075–0.5 m`).
- **256k:** Both arms occupy essentially the same ultra-short-pole band (`0.04–0.2 m`), completely disjoint from the parent outline.

**Concrete blueprint for the new figure (`figs/ppo_shapes.pdf`, main text §6.3):**
- **Grid:** **6 columns** at key budgets: `Parent (0k)`, `51k`, `102k (matched)`, `154k`, `205k`, `256k` (fewer columns than the midterm's 13-column strip so each cell heatmap is **more than 2× wider and immediately readable**).
- **Rows:** Two visually grouped blocks separated by a small vertical gap:
  - **Top block (3 thin rows): Uniform** (Seeds 0, 1, 2) in report blue (`#2A78D6`).
  - **Bottom block (3 thin rows): Targeted (refreshed frontier)** (Seeds 0, 1, 2) in report orange (`#EB6834`).
  - *(Alternative if space is tight: 2 rows showing seed-agreement heatmaps—light/medium/dark shading for 1/2/3 seeds accepting each cell—with the full 3-seed $\times$ 10-round + frontier version in Appendix E. Between the two, the **6-row per-seed grid** is strongly recommended for the main text because 6 thin rows $\times$ 6 columns only takes ~2.4–2.8 inches of vertical height—almost identical to `ppo_loop.pdf`—and preserves full per-seed honesty without averaging away seed 0 vs. seeds 1–2 at 205k.)*
- **Essential visual cues (improving on `midterm_assets/ppo_loop.pdf`):**
  1. **Black parent contour** overlaid on every panel (same `outline()` helper as `make_midterm_figures.py`), so retention vs. detachment is visible in half a second.
  2. **Nominal cell marker** (tiny white/black `+` or star at $(0^\circ, 0.5\text{ m})$) so the loss of nominal recovery is visually unmistakable.
  3. **Explicit axis labels and ticks on outer panels!** (`midterm_assets/ppo_loop.pdf` had *no ticks at all*, making it hard to tell which end was short poles.) Put `pole half-length (m)` with clean log-spaced ticks (`0.04`, `0.2`, `0.5`, `1.5`) on the left column and `start angle` (`-50°`, `0°`, `50°`) on the bottom row.
  4. **Tiny corner counts** (`accepted` and `kept`, e.g., `51 (27)` or just `kept/28` in subtle text) inside each panel—or keep only the clean shapes if `ppo_record.pdf` sits directly above/below it.
  5. **Appendix E companion figure:** An extended version interleaving the **refreshed discovery frontier** (exact `ppo_loop.pdf` style) through the full 256k budget so the reader can also see the frontier itself marching downward toward shorter poles!

### 5.2 High-Priority Addition: Multi-Step LQ Targeting Advantage by Family Type (§6.2)
- Section 6.2 currently has **zero figures**, reducing 667 simulated two-plant families to a string of counts.
- **Recommendation:** Add a compact, single-row figure (height ~1.6–1.8 inches, using the existing data in `artifacts/linear-crossed-study-v1-report/summary.json`, adapted from `midterm_assets/linear_results.pdf` panel (c) plus win/tie/loss bars by family type) showing **Round 1 targeting minus uniform coverage** across the four family types (`Same shape` $\to$ `Random` $\to$ `Rotated` $\to$ `Mirrored`).
- **Why this pays huge narrative dividends:** It visually links §§4–5 to §6.2—showing that targeting makes almost no difference when plants agree (`Same shape`) and grows largest precisely when plants pull in opposite directions (`Mirrored`), mirroring the two-plant tug-of-war in Figure 3!

### 5.3 Polish Existing Figures & Fix Stale Captions

| Figure | Current issue | Concrete fix |
|---|---|---|
| **Fig. 1** (`fig1_loop.tex` + `ppo_grid.pdf`, p. 3) | CartPole grid sits in §3 and then vanishes for 5 pages; `ppo_grid.pdf` has no inline legend and oversized slide-style axis fonts next to tiny TikZ text; bottom TikZ labels feel slightly cramped. | Move `ppo_grid.pdf` to §6.3 (or pair it as panel (a) of the CartPole setup), OR add a compact legend + downscale its fonts to match PMLR 8pt style and explicitly introduce it in §3. Give the TikZ bottom annotations 2–3 mm more breathing room. |
| **Fig. 2** (`pair_weight.pdf`, p. 4) | Floats *before* Definition 1 and Theorem 4; squeezed into `0.56\linewidth` next to a narrow caption column, making the scatter points and circle/triangle/square markers small and cramped; caption forward-references Plants A/B before they are defined. | Place Fig. 2 *after* Theorem 4 (top of p. 5) at **`0.75\text{--}0.80\linewidth`** with a clean caption below it, and introduce Plants A and B qualitatively in §4 before referencing them. |
| **Fig. 3** (`step_tug.pdf` + `step_curve.pdf`, p. 6) | Slide-deck fonts look oversized next to 10pt Times body text; the 300-family check (`angles.pdf`) is buried in Appendix C instead of shown alongside the atypical example. | Harmonize font sizes in `make_report_figures.py` (regenerate at ~7–8pt PMLR scale). Consider making Fig. 3 a **3-panel row** (`step_tug`, `step_curve`, and `angles.pdf` from Appendix C) so the reader immediately sees both the mechanism *and* how typical the angle mismatch is across 300 random families! |
| **Fig. 4** (`ppo_record.pdf`, p. 9) | Floats onto p. 9 *after Section 7 starts*; legend says `"uniform, continued (declared later)"`; 6 tangled lines in the left panel; rounded x-ticks (`51, 102, 154, 205, 256`) look arbitrary without noting `25.6k`/round. | Clean legend to `"targeted (refreshed frontier)"`, `"uniform"`, `"uniform (continued)"`. Use subtle alpha or distinct line/marker styling (or shaded seed-range + thin seed lines) to untangle the left panel. Place cleanly within §6.3 alongside the new `ppo_shapes.pdf` (either stacked as one combined full-width figure or as Fig. 4 + Fig. 5). |
| **Appendix B Fig.** (`B_start_laws.tex:106–107`) | **Factual caption bug:** says `"The legend's 'pair' is a ray."` — `start_laws.pdf` was already regenerated to say `"acceptance rate of a ray"` and never uses `"pair"`. | Delete that sentence from the caption. |
| **Appendix C Fig.** (`C_numerical_check.tex:50–51`) | **Factual caption bug / slide leakage:** says `"(labelled 'step on slide 3' in the plot)"` — `step_bound.pdf` was already regenerated to say `"example step (Fig. 3)"`. | Delete the parenthetical `(labelled ...)` clause from the caption. |
| **LaTeX layout** (`build/w3/pdflatex-3.log`) | Three `[h]` float specifier warnings (in Appendices D, E, F) and one minor `0.16pt` overfull `\hbox` in Appendix E. | Change `[h]` to `[htbp]` in Appendices D–F and slightly tweak spacing/wording on the overfull line in Appendix E. |

---

## 6. Page-Budget Check & Recommended Revision Plan

### Page budget (10-page main-text limit)
- **Current main body:** ~8.85 pages (ends low on p. 9) $\implies$ **~1.15 pages of headroom**.
- **Space saved by tightening:** Removing redundant caveats, trimming number-heavy prose, and cutting the `"Status."` stub saves **~0.4–0.5 pages**.
- **Space needed for new/enlarged figures:**
  - Enlarging Fig. 2 (`pair_weight.pdf`) to `0.78\linewidth`: **+0.15 page**
  - Adding the compact §6.2 Multi-step LQ by-family-type figure: **+0.25 page**
  - Adding the new §6.3 CartPole coverage-shape comparison figure (`ppo_shapes.pdf`): **+0.45–0.55 page**
  - Optional 3rd panel (`angles.pdf`) in Fig. 3: **0 extra pages** (fits in the same row!)
- **Projected total:** **~9.3–9.6 pages**—comfortably inside the 10-page L4DC limit with zero crowding and clean float placement (no figures spilling into §7).

### Recommended order of edits
1. **Generate the new & refreshed figures first** (extend `final_report/make_report_figures.py`):
   - Add `figure_ppo_shapes()` reading `final_report/data/ppo_uniform_long.json` and `midterm_assets/ppo_loop_data.json` $\to$ `figs/ppo_shapes.pdf` (plus optional full-10-round + frontier version for Appendix E).
   - Add `figure_lq_families()` reading `artifacts/linear-crossed-study-v1-report/summary.json` $\to$ `figs/lq_families.pdf`.
   - Clean `figure_ppo_record()` legend (remove `(declared later)`) and harmonize typography across report figures.
2. **Fix structural flow & forward references:**
   - Decide placement of `ppo_grid.pdf` (recommended: move to §6.3, or keep as a small visual anchor in §1/§3 with proper introduction).
   - Introduce the two-plant running example qualitatively in §4 before Figure 2; move exact example numbers to Appendix C.
   - Reframe §6 around relaxing assumptions one by one, and integrate the new §6.2 and §6.3 figures directly into the prose.
3. **Run a dedicated narrative & tone pass (de-number + de-hedge):**
   - Rewrite Abstract, §1 Contributions, §2 Curricula paragraph, §5 Example, §6.2, §6.3, and §7 Next steps + Conclusion using qualitative-first claims.
   - Apply the "State Each Caveat Once" rule and purge all `"drafted, not claimed"`, `"our notes"`, `"each marked with its status"`, and `"Status."` phrasing.
   - Fix the two stale appendix captions (`B_start_laws.tex:107`, `C_numerical_check.tex:50–51`) and `[h]` float specifiers.
4. **Compile & visually inspect every page** (`python3 ese6180/build_report.py --target final`), confirming:
   - Main text ends cleanly on page 9 or 10 (`final_body_end` $\le 10$).
   - Every figure sits in or adjacent to the section that discusses it (especially Fig. 4/5 inside §6.3, not §7).
   - Zero undefined references, zero overfull boxes, and consistent font sizes across plots.
