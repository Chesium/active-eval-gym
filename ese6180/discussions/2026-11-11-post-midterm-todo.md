# Post-midterm todo list

Date: 11 November 2026. Section 3.2 updated from chesiumx at 23:30 (+08) the same day.

Status: a planning note. It collects the open work from the midterm hand-in, David's Overleaf
review, and the 4-5 November discussion notes. Nothing below is proved or run unless it says so.
Items marked **proposed** are routes worked out for this list. They still need a proof or a check.

Sources:

- [Midterm report](../Evaluation_Guided_Domain_Randomization/midterm_report.tex), "Challenges and
  remaining work" from line 279.
- [Comment tracker](Midterm-Comments-David/comment-resolving-plan.md), items M01-M14.
- [Research note, problem formulation](../Evaluation_Guided_Domain_Randomization/Report_Sections/02_problem_formulation.tex)
  and [theoretical results](../Evaluation_Guided_Domain_Randomization/Report_Sections/05_theoretical_results.tex),
  especially `subsec:stage2_proofs` and `subsec:stage3_envelope`.
- [Safe descent example](2026-11-04-safe-descent-coverage-example.md) and
  [hinge-loss and stride note](2026-11-04-hinge-loss-and-multistep-certificates.md).
- [PPO plan](2026-11-04-post-midterm-cartpole-ppo-plan.md). This list overrides its priorities (see
  below).
- PPO notes in `~/active-eval-gym/ese6180/discussions` on chesiumx, from 4, 5 and 11 November.
  They are not in this repository yet. The remote copy of the PPO plan has also grown, from 36 KB
  to 88 KB, with a new §13 staged execution plan.
- [Course project description](../resources/ESE6180-26Fall-Final-Project-Description.txt).

## Midterm report feedback

From the professor, logged 17 November 2026.

> Problem formulation: i don't see, neither in this doc or the project proposal, a clear statement of what it is that you are trying to prove. Is the goal to show convergence of gradient descent for domain randomized LQR subject to explicit (learned) Lyapunov fcn bounds?
>
> Solution approach: why the convoluted epsilon-net approach to uniform convergence?
>
> "For a declared non-empty retention set" what is this? not defined anywhere, not explained.
>
> I have no idea what it is you're trying to prove, or what an "acceptance boundary is".

## Dates and constraints

| Date | Item |
| --- | --- |
| 24 Nov, 1 Dec, 3 Dec | Final presentations, in person; attend all three |
| 25 Nov | Midterm report due (the course calls this tentative) |
| 9 Dec | Final report due: 10 pages, plus references and supplementary material |

- **Split:** the final report is 70-80% theory and 20-30% numerics. About 10% of the numerics is
  linear checks; the rest is CartPole with PPO and no certificate. PPO is not the priority, despite
  what the 4 November PPO plan says.
- **Technical depth:** the course trades theory against implementation. PPO comes from
  Stable-Baselines3, so the theory has to carry most of the ambition.
- **Required framing:** the final report must state the feedback loop and what makes the work an
  L4DC problem. Also include a contribution statement and an AI-use disclosure.

## Notation

These are the midterm's symbols, so the formulas below stand alone.

$$
G=G_K(\theta)=A(\theta)-B(\theta)K,\qquad E=-B(\theta)\Delta K,\qquad d_\theta=\|E\|_2,
$$

$$
\eta_\theta(P)=\lambda_{\min}(P-G^\top PG),\qquad
c_\theta(\Delta K)=2\|G^\top P\|_2d_\theta+\|P\|_2d_\theta^2,
$$

$$
J_{H,K}(z)=\sum_{t=0}^{H-1}(x_t^\top Qx_t+u_t^\top Ru_t),\qquad
C_J(K)=\mu\{z:J_{H,K}(z)\le h\},\qquad
F_q(K)=\sum_z q(z)J_{H,K}(z),\qquad D=-\nabla_KF_q(K).
$$

Safety test: $c_\theta(\Delta K)\le(1-\rho)\eta_\theta(P)$ on $\Theta_{\rm ret}$ and
$\|\Delta K\|_2\le\kappa$. Step capacity: $s^*(D)=\max\{s\ge0:sD\text{ passes the test}\}$.

---

## 1. Close out the midterm (before 25 Nov)

- [ ] **Sync Overleaf.** Copy the applied edits to Overleaf: M01 title and abstract, M02, M03,
  M06, M07 and M12. Check that Overleaf matches commit `871720e`.
- [ ] **M13 Appendix (C014).** Add the proofs and the original proposal.
  - Decide which proposal is the original. `ese6180/proposal/latex/proposal.tex` and
    `Evaluation_Guided_Domain_Randomization/proposal.tex` differ.
  - Decide where the Appendix goes, given the four-page check in `build_report.py`. References
    currently start on page 5.
  - Prove the $R=0.1$ example, not the research note's $R=0$ one. With $x_0=1$, $H=2$ and
    $A(\theta)=\theta-\tfrac12$:
    $$J_{H,K}(\theta)=(1+RK^2)(1+(A(\theta)-K)^2),\qquad K=0\to K^+=0.2,$$
    $$F_q:\ \tfrac54\to1.19476\le\tfrac65,\qquad C_J:\ 1\to\tfrac12,\qquad
    \min_\theta\eta_\theta:\ 0.75\to0.51,\qquad c_\theta=0.24\le0.375.$$
  - Once the Appendix exists, replace "our research note" at line 61.
- [ ] **Line 62.** This line says the cost-drift and small-step proofs "are in draft". Update it
  if T1 finishes before submission.
- [ ] **M14 (optional).** Add some of the proposal's introduction and motivation. Page 4 is full,
  so every added line needs a matching cut.
- [ ] **M11 / C013.** Reply to David about falsifying the PPO result. The midterm has no room for
  new text, so this is a reply plus final-report work. The existing data already answer part of his
  question (Section 3.2):
  - **Uniform also grows the set.** v4's uniform `background` arm takes the accepted set from 28 to
    a mean of 44.3 at 102,400 transitions. The fixed boundary frontier reaches 40.7 and Figure 2's
    adaptive frontier 50.0. Growth alone is therefore not evidence for targeting.
  - **Targeting's visible effect is retention.** At that budget the boundary arms lose 1-4 parent
    cells, against 9-15 for uniform.
  - **Past 102,400 there is no uniform arm.** Every targeted arm run that long eventually loses the
    parent region.
  - **Next steps:** a step-size cap (v8) and a longer uniform control.
- [ ] **Questions for David:** see Section 5.

---

## 2. Theory (the main deliverable)

T1-T4 follow the midterm's "Remaining work" items (1)-(4).

### T1. Finish the update proofs

The drafts are in `05_theoretical_results.tex`, `subsec:stage2_proofs`, and are marked "awaiting
author review". Check each one line by line.

- [ ] **Margin drift** (`lem:stage2_margin_drift`).
  $$(G+E)^\top P(G+E)-P=(G^\top PG-P)+T,\qquad T=G^\top PE+E^\top PG+E^\top PE\preceq c_\theta(\Delta K)I,$$
  so the safety test gives $\eta_\theta^+(P)\ge\eta_\theta(P)-c_\theta\ge\rho\,\eta_\theta(P)$.
- [ ] **Certified descent** (`thm:stage2_certified_descent`).
  - *Accepted steps:* Armijo gives $F_q(K^+)<F_q(K)$, and exponential stability holds with
    $\underline\eta=\rho\min_\theta\eta_\theta$.
  - *Small steps:* $\varphi(s)=F_q(K+sD)$ is a polynomial with $\varphi'(0)=-\|D\|_F^2$. So Armijo
    holds on some $(0,s_A]$, and an uncapped search succeeds.
  - *Starting point:* starting at $\bar s=\min\{s_0,s^*(D)\}$ leaves both arguments unchanged.
- [ ] **Cost sensitivity** (`lem:stage2_cost_sensitivity`).
  $$\overline M_\theta=\max\{1,\|G\|_2+\|B(\theta)\|_2\kappa\},\qquad
  \mathcal L_H=2\|W_K\|_2\|B\|_2\sum_{t=1}^{H-1}t\overline M_\theta^{\,2t-1}
  +\|R\|_2(2\|K\|_2+\kappa)\sum_{t=0}^{H-1}\overline M_\theta^{\,2t},$$
  $$|J_{H,K^+}(z)-J_{H,K}(z)|\le b_J(\theta;\Delta K)=r_0^2\,\mathcal L_H\,\|\Delta K\|_2.$$
- [ ] **Cost regression** (`thm:stage2_cost_regression`).
  $$C_J(K^+)-C_J(K)=\mu(\text{gained})-\mu(\text{lost})\ \ge\ -\mu\{z:h-b_J<J_{H,K}(z)\le h\}.$$
- [ ] **Several rounds with a fixed $P$** (state and prove). From M07, after $T$ rounds without a
  refit, $\eta_\theta\ge\rho^T\eta_\theta^{(0)}$. Keeping the desired decrease $\eta$ therefore
  allows at most
  $$T\le\frac{\log(\eta_\theta^{(0)}/\eta)}{\log(1/\rho)}$$
  rounds. This gives a concrete reason to refit.
- [ ] **Generalization across rounds** (state). Each $K_k$ depends on earlier data, but fresh
  trajectories from $\mathcal D_{\rm cert}$ give the bound conditional on that history. A union
  bound with $\sum_k\delta_k\le\delta$ makes it hold for all rounds at once.
- [ ] Use one name for the reset radius: the research note's $r$ or the midterm's $r_0$.

### T2. A coverage lower bound computable before the update

The full story for T2 and T3, with scratch checks, is in
[2026-11-11-t2-t3-coverage-bound-and-targeting.md](2026-11-11-t2-t3-coverage-bound-and-targeting.md).

This is draft `prop:stage3_envelope`. Its ingredients are the alignment and the upper envelope:

$$
a_z=-\langle\nabla_KJ_{H,K}(z),D\rangle_F,\qquad
\mathcal U_z(s)=J_{H,K}(z)-s\,a_z+\tfrac12C_zs^2\ \ge\ J_{H,K+sD}(z)\quad(0\le s\le\kappa/\|D\|_2),
$$

$$
C_J(K+sD)-C_J(K)\ \ge\ \mu(\mathcal A(s))-\mu(\mathcal R(s)),\qquad
\mathcal A(s)=\{z\notin S_K^J:\mathcal U_z(s)\le h\},\quad
\mathcal R(s)=\{z\in S_K^J:\mathcal U_z(s)>h\}.
$$

The windows for a single condition follow from solving the quadratic. Write $e_z=J-h>0$ for a
rejected condition and $\sigma_z=h-J\ge0$ for an accepted one.

$$
z\in\mathcal A(s)\iff a_z>0,\ a_z^2\ge2C_ze_z,\ s\in\Big[\tfrac{a_z-\sqrt{a_z^2-2C_ze_z}}{C_z},\tfrac{a_z+\sqrt{a_z^2-2C_ze_z}}{C_z}\Big],
\qquad
z\notin\mathcal R(s)\iff s\le\tfrac{a_z+\sqrt{a_z^2+2C_z\sigma_z}}{C_z}.
$$

Status: the bound is never positive on the 201 primary updates (largest $-0.156$), although
coverage rose by up to $0.203$ on them. It is positive, and tight at $0.25$, only on the designed
one-plant fixture, and there it is a step-size effect.

- [ ] Review the proof.
- [ ] Tighten $C_z$. The recursions use $\overline M_\theta\ge1$, so nothing decays with $t$; the
  T4b bound applies here too.
- [ ] Decide how to present it. With known plants, $J_{H,K+sD}(z)$ is an exact polynomial in $s$ of
  degree at most $2H$, so the envelope is not needed for computation. Its value is that it states
  conditions in terms of $(a_z,C_z,e_z,\sigma_z)$, which is the input T3 needs. It is also the
  route to the later model-free version.

### T3. Conditions that make the bound positive (main open theorem)

**18 November outcome.** The [one-step targeting theorem, proof, and checks](2026-11-18-t3-boundary-targeting.md)
give sufficient conditions for a finite step to beat both uniform training and the parent in actual
reference-grid coverage. A three-plant example passes the existing safety and Armijo tests at
matched length. A second example reverses the ranking. The round-one check uses every Figure 1(c)
family and reports where the conditions are inconclusive. This is the proposed closing result for
the final report. The following bullets record the original formulation.

These ingredients are already in hand:

1. **Alignment is linear in $q$** (proposed; it follows from the definitions). Let
   $\Gamma_{zz'}=\langle\nabla_KJ_z,\nabla_KJ_{z'}\rangle_F$ be the Gram matrix of cost gradients.
   $$a=\Gamma q,\qquad a_z=(1-\lambda)(\Gamma q_{\rm base})_z+\lambda(\Gamma q_{\rm tar})_z.$$
   - For a condition $z$ in the band, $(\Gamma q_{\rm tar})_z$ contains the self term
     $q_{\rm tar}(z)\|\nabla_KJ_z\|_F^2>0$. Boundary targeting therefore adds positive
     self-alignment, and conflict, meaning negative off-diagonal $\Gamma$, works against it.
   - In the counterexample, $\Gamma=\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$. Uniform
     $q$ gives $a=0$ and $D=0$. The hand-set $q=(\tfrac14,\tfrac34)$ gives $a=(-\tfrac12,\tfrac12)$.
     The first condition sits on the boundary ($\sigma=0$) with $a<0$, so its keep window is
     $s\le0$, and it is lost.
2. **Only the direction matters** (`prop:stage3_direction`). Since $s^*(\alpha D)\,\alpha D=s^*(D)\,D$,
   a binding safety test gives $\Delta K=s^*(\hat D)\hat D$ with $\hat D=D/\|D\|_F$. A target can
   change the update only by turning $D$.
3. **Corollary for same-shape families** (proposed; easy). Suppose every $\nabla_KJ_z$ is a
   positive multiple of one matrix $g$. Then every $q$ gives the same $\hat D$, so whenever the
   safety test binds, targeting has no effect. This matches Figure 1(c).

The theorem to aim for:

> **Shape.** Let $\bar s=\min\{s_0,s^*(D),\text{Armijo}\}$. Assume (H1) no conflict at the
> boundary: $a_z\ge0$ for accepted $z$ with $\sigma_z\le\bar\sigma$. Assume (H2) reachable
> rejected mass: $\mu\{z\notin S:a_z^2\ge2C_ze_z,\ s_z^-\le\bar s\}>\mu\{z\in S:\text{keep window}<\bar s\}$.
> Then $C_J(K+\bar sD)>C_J(K)$. Then find conditions on $\Gamma$, the band, and $\lambda$ under
> which boundary targeting meets (H1)-(H2) and the uniform background does not.

- [x] Turn (H1)-(H2) into checkable conditions on $\Gamma$. Mirrored families ($G_2\approx-G_1$)
  are the motivating case.
- [x] Check the one-step prediction against Figure 1(c). The 18 November note reports round-one
  slopes, wins, ties, losses, and certified gains for all four family types. The fading general
  and rotated leads and the roughly four-point mirrored lead at round three remain descriptive.
- [x] Keep the claim narrow. The safe descent example shows that stability plus descent does not
  imply coverage. Any positive result needs hypotheses on alignment.

### T4. Make the bounds less conservative

**(a) A sign-aware safety test.** Along the ray $E=sE_1$ with $E_1=-B(\theta)D$, the exact margin is

$$
\eta_\theta^+(s)=\lambda_{\min}\big(M-sT_1-s^2T_2\big),\qquad
M=P-G^\top PG,\quad T_1=G^\top PE_1+E_1^\top PG,\quad T_2=E_1^\top PE_1\succeq0.
$$

- **Proposed:** each $y^\top(\cdot)y$ is concave in $s$ because $y^\top T_2y\ge0$, so
  $\eta_\theta^+(s)$ is concave. The feasible set $\{s\ge0:\eta_\theta^+(s)\ge\rho\eta_\theta\}$ is
  therefore an interval $[0,s_\theta^{\rm exact}]$, which bisection can find.
- When $\lambda_{\min}(M)$ is simple, the slope at $0$ is $-y_{\min}^\top T_1y_{\min}$. It can be
  positive, which is the "update raises the margin" case that the sign-blind test charges for.
- The T1 proofs use only $\eta^+\ge\rho\eta$ and continuity at $0$, so swapping in the exact test
  should cost little.
- A middle option keeps a closed form:
  $\eta^+\ge\eta_\theta-s\,\lambda_{\max}(T_1)-s^2\|T_2\|_2$, where $\lambda_{\max}(T_1)$ may be
  negative.
- Evidence so far: on random stable families, the exact stable step had a median of about 7 times
  the $c_\theta$ capacity (10th-90th percentile 2.7-33). The script was not kept; see 3.1.

**(b) A tighter cost-drift bound.** For the first update, $b_J$ is 49.8 and 67.3 on the two
plants, against a largest actual change of 1.00. The constant $\overline M_\theta\ge1$ prevents any
decay with $t$.

- **Proposed:** the safety test holds on the whole segment $[0,\bar s]$, by (a) or by
  `prop:stage3_direction`. With $q_\theta=1-\rho\eta_\theta/b$, every intermediate closed loop
  $G_r$ therefore satisfies
  $$G_r^\top PG_r\preceq q_\theta P\ \Rightarrow\ \|G_r^t\|_2\le\sqrt{b/a}\;q_\theta^{t/2},\qquad
  \|(G^+)^t-G^t\|_2\le t\,(b/a)\,q_\theta^{(t-1)/2}\|E\|_2.$$
- Replacing $\overline M_\theta^{\,2t}$ by these geometric terms bounds $\mathcal L_H$ uniformly in
  $H$, because $\sum_tt\,q^t\le q/(1-q)^2$. Prove this, then compare the new $b_J$ with the 49.8
  and 1.00 above.

**(c) Refitting acts only through step capacity.** $D=-\nabla_KF_q(K)$ does not depend on $P$. A
refit $P\to P'$ changes only $s^*_{P'}(D)$, through $\eta_\theta(P')$, $\|G^\top P'\|_2$ and
$\|P'\|_2$.

- **To prove:** when neither $s_0$ nor Armijo binds,
  $\Delta K_{\rm refit}=\big(s^*_{P'}(D)/s^*_P(D)\big)\,\Delta K_{\rm fixed}$, a rescaling along the
  same direction.
- This should explain Figure 1(b), where final coverage barely moves. The recorded max-capacity
  refit step limits are 0.003-0.009, and the accepted steps are 0.002-0.008.

**(d) Optional, only if time allows.** The 4 November note's two extensions:

- *Hinge loss:* a convex SDP fit could replace the 874-matrix grid search and would help T4c. It has
  range constant $B_\ell=\max\{1,1+(bM_K^2-a+\eta)/\gamma\}$, and $t_N$ picks up a factor $B_\ell$.
- *Stride-$k$ certificates:* the pair $G_1=\begin{pmatrix}0&2\\1/4&0\end{pmatrix}$,
  $G_2=\begin{pmatrix}0&1/4\\2&0\end{pmatrix}$ has no common one-step certificate, but
  $P=I$ works at stride 2.

Neither is on the critical path.

### T5. Clean up the research note before reusing it

- [ ] Remove "guard" and "guarded" at `02_problem_formulation.tex:504`,
  `05_theoretical_results.tex:518`, the title of `prop:stage3_direction` (line 647), and
  `README.md` lines 7 and 79.
- [ ] Change $R\succeq0$ to $R\succ0$ at `02_problem_formulation.tex:309` and `:342`. Move
  `prop:stage2_counterexample` (lines 625-643) and its proof in `05` to the $R=0.1$ version.
- [ ] The one-plant fixture at `05_theoretical_results.tex:640` uses $R=0$. Switch it to $A=0.6$,
  $K=0$, $R=0.1$, which keeps boundary $0.75\to1$ and leaves background unchanged, and recompute the
  quoted $0.25$.
- [ ] `linear_study.py` (`_scalar_studies`) and `tests/test_linear_updates.py` pin $R=0$. Add
  $R=0.1$ cases beside them; do not overwrite the recorded fixtures.
- [ ] `Report_Sections/06_numerical_results.tex` and `07_discussion_and_conclusion.tex` are empty.
  The AI disclosure there names Codex only, while the midterm names Codex and Claude.

---

## 3. Numerics (20-30%)

### 3.1 Linear checks (about 10%)

Each check tests one theory item. A linear run writes about 2.9 GB, and `df` in WSL overstates
free space, so check the Windows drive first.

- [ ] Plot the envelope bound against the actual coverage change for every update (T2, T3).
- [ ] Compare sign-blind, sign-aware and exact step capacity on declared families (T4a), as a kept
  script with recorded seeds.
- [ ] Compare the old $b_J$, the tightened $b_J$ and the actual cost change (T4b).
- [ ] For refit against fixed $P$, confirm the direction is the same and report the step-length
  ratio (T4c).
- [ ] Report $\Gamma$ and alignment per family type to test T3. Expect same-shape families to give
  rank-1 $\Gamma$ and mirrored families to show conflict.
- [ ] Add the $R=0.1$ fixtures (T5).
- [ ] If Figure 1 stays in the final report, explain what each panel shows and how it fits the
  story (David's C012).

### 3.2 CartPole with PPO (the rest of the numerics; no certificate)

**Machine state** (checked 11 November, 23:30 +08):

- Branch `ppo-boundary-s4-s5`. The last commit is `5fd987d` from 5 November.
- Everything since then is uncommitted: v6, v7, the replay, the v8 preparation, and
  `linear_law_baseline.py`, `ppo_adaptive_replay.py` with their tests and analysis scripts. That is
  about 40 files.
- No job is running.
- The disk has 73 GB free (92% used); `artifacts/experiments` holds 78 GB.

**Accepted reference cells**, out of 273 (the parent accepts 28). Seeds are listed as 0/1/2.

| Arm | 102,400 | 153,600 | Last checkpoint, up to 256,000 | Parent cells lost at 102,400 |
| --- | --- | --- | --- | --- |
| v4 uniform `background` | 43 / 40 / 50 | not run | not run | 14 / 15 / 9 |
| v4 fixed boundary frontier | 43 / 44 / 35 | not run | 0 / 0 / 0 (v4-long, at 256,000) | 3 / 4 / 1 |
| v5 adaptive frontier (Figure 2) | 51 / 54 / 45 | 58 / 70 / 56 | 61 / 68 / 58, all 28 parent cells lost | 1 / 4 / 1 |
| v6 deficit | | | 85 / 0 / 0; seeds 1-2 stopped | |
| v7 phased deficit | | | 0 / 93 / 0; seeds 0 and 2 collapsed | |
| Fixed linear law (not learned) | 138 at any budget, all 28 parent cells kept | | | 0 |

**Two readings of the table.**

- **The midterm plotted the best stretch.** Figure 2 stops at 153,600, but v5 ran to 256,000 and
  had lost every parent cell by 230,400. The final report must show the whole run.
- **The collapse may be a PPO continuation effect, not a targeting effect.** Every continued arm
  collapses or loses the parent region by about 256,000, including the fixed frontier, and no
  uniform arm has run that long.

**Dense replay of the v7 collapse (done today).** The replay was exact: 2,900 policy hashes, 29
checkpoints, and every training column. All of this is descriptive, from three seeds with two
collapses.

- **The collapse is a short burst of large updates.** In each collapse, 9 consecutive PPO updates
  out of the round's 100 account for half of the round's $k_x$ loss. Their approximate KL is at
  or above the 81st percentile of that seed's updates in seed 0, and the 98th in seed 2. Every update with KL above $0.01$ falls inside a
  collapse round.
- **The bursts are not driven by the data.** Those batches favoured centring, with a positive
  centring advantage, yet $k_x$ still fell.
- **A slower erosion affects every seed.** All three seeds, including the survivor, slowly lose
  $k_x$, from 13 to 8-9 by round 8. Large updates predict the size of a $k_x$ change
  (correlation 0.49-0.63) but not its direction.
- **Working hypothesis:** large updates move the whole network, and nothing holds position control
  in place, because data that inform position are rare.

**v8 target-KL study.** It was pre-registered and approved on 11 November, and is now being
implemented; it has not launched. It matches v7 except for SB3's `target_kl = 0.002`, which stops
the remaining epochs once KL exceeds $1.5\times0.002=0.003$.

- **Caveat:** the threshold came from these same seeds' replay, so v8 is not an independent test of
  it.
- **Manipulation check:** 1-30% of updates stop early, and no update exceeds KL $0.005$.
- **Reading rule:**
  - any seed collapses → a KL cap is not sufficient;
  - no collapse, and at least 27/28 parent cells kept in every seed → supports step size;
  - no collapse but the parent region is lost → the cap stops the collapse but not the erosion.
- **Strength of a pass:** at the v6/v7 collapse rate of 2 in 3, all three seeds would survive by
  chance with probability $(1/3)^3\approx4\%$.

Todo:

- [ ] **v8.** Finish the implementation, launch, run the exact replay, check the manipulation, and
  read the result by the declared rule. v7 took about 42 minutes and 9 GiB.
- [ ] **C013 uniform control past 102,400.** Pre-register it as its own study, since v8's
  pre-registration names one arm.
  - Same parent, seeds 0/1/2, the 256,000-transition budget with v5-v7's checkpoints, the same
    reference grid, and uniform allocation through the same transition-tracking controller.
  - Report accepted, gained and lost cells, and parent cells retained, at every checkpoint.
  - **Recommended:** launch it now under v7's settings, because it compares directly with v5-v7
    and answers whether uniform also collapses. If v8 prevents the collapse, add a uniform arm under
    v8's settings.
  - Each run costs about 9 GiB of the 73 GB free.
- [ ] **Commit the remote work.** About 40 files are uncommitted, including code and tests that the
  results depend on. Then copy the PPO notes here, plus the newer PPO plan, so the final figures
  have provenance.
- [ ] **Figure for the final report.** Show v5 through 256,000 next to the uniform control and
  v8, with gained and lost cells, not only accepted counts. Report the linear law as a reference
  for what the policy class can do.
- [ ] **Statistics.** Figure 2's rule of at least 58/64 has an exact one-sided 95% lower limit of
  $0.823$. With $n/n$ successes and a Bonferroni split over $m$ cells, the lower limit is
  $$\underline p=(\alpha/m)^{1/n}.$$
  At $m=5{,}187$ and $n=64$ this is $0.835$. Clearing $0.9$ needs
  $n\ge\log(\alpha/m)/\log0.9\approx110$ episodes per cell. Either label the sets as point
  estimates, or use at least 110 episodes on a coarser reference set.
- [ ] Never call PPO stable or the comparison confirmatory. These are three development seeds.

---

## 4. Final report and presentation

- [ ] Before finalizing the slides, rehearse the opening and the two-plant example using [Narrative regression checking](narrative-regression-checking.md).
- [ ] Before submitting the final report, read the abstract, problem statement, and first use of each term against [Narrative regression checking](narrative-regression-checking.md).
- [ ] **Slides.** The presentation may be as early as 24 November. Cover the loop diagram, the
  three results (the bound holds; the safe update preserves verification; the effect of targeting
  depends on plant disagreement), the open T3 theorem, and the PPO pilot with its control.
- [ ] **Base text.** Decide whether to extend the midterm or cut down `main_report.tex`, the
  research note with full proofs. Put long proofs in the supplementary material.
- [ ] **Page budget** (suggested, about 7.5 of 10 pages for theory):

  | Section | Pages |
  | --- | --- |
  | Loop and setting | 1.5 |
  | Stage 1 bound | 1.5 |
  | Safe update (T1, T4) | 2 |
  | Coverage and targeting (T2, T3) | 2.5 |
  | Numerics | 2 |
  | Discussion | 0.5 |

- [ ] **References.** Add the ones flagged in M12: Fujinami 2026 (its $a=\pm1.1$ example motivates
  the retention set), Kenanian et al. 2019 (common quadratic Lyapunov functions from data), and
  Mohammadi et al. (stability-limited backtracking for LQR).
- [ ] State the feedback loop, what makes it an L4DC problem, the contribution statement, and the
  AI disclosure.

## 5. Questions for David

1. Does C009's "only finite-horizon cost realizations" mean a later model-free version? The
   current update computes $\eta_\theta$, $c_\theta$ and $D$ from the known plants; only fitting
   $P$ uses data.
2. The uniform-bound paragraph does not use C007's "method of Boffi" wording. Explain why: the
   bound is cover plus Hoeffding, not Boffi's fast rate, which needs a feasible certificate.
3. Can the Appendix go beyond the four pages, and which proposal version should it include?
4. How should the PPO part be framed? At 102,400 transitions, uniform allocation grows coverage
   about as much as targeting; targeting mainly reduces losses of parent cells. Every arm later
   collapses under continued PPO. Is "targeting changes what is lost, not how much is gained" an
   acceptable reading for a 20-30% numerics share?

## Suggested order

| Dates | Work |
| --- | --- |
| 11-17 Nov | Section 1, T1, T5. On chesiumx: commit the work, launch v8, and launch the uniform control under v7's settings, about 40 minutes each |
| 18-23 Nov | T4a-c with their linear checks; slides |
| 24 Nov-3 Dec | Presentation; T2 and T3 |
| 4-9 Dec | Write the final report |
