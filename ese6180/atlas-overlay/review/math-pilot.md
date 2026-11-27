# Mathematical review M1 (pilot): t3-setting, t3-acceptance, t3-turn, t3-edge

**Reviewer:** M1, independent agent (I wrote none of these lessons and did not audit the report). **Date:** 23 November 2026.
This is an agent review, not a human proof check. I edited no lesson, figure, engine or source file.

**Read against:**

- `05b_stage3_boundary_targeting.tex` (sha256 `22ac7cc1`);
- `02_problem_formulation.tex` (`45851d96`): Definitions `stage2_performance`, `stage2_training_law`,
  `stage2_admissibility`, Theorem `foundation_verification`, Lemma `stage2_margin_drift`, Proposition
  `stage2_counterexample`;
- `05_theoretical_results.tex` (`e2b6f9b5`): Proposition `stage3_direction`;
- the chain note `2026-11-19-coverage-chain-theorems.md` (`e6920e03`): T1, T2 and its corollary, T5;
- `audit/links-1-4.md` (all), `audit/README.md`, `route-contract.md`, `CONTRACT.md`;
- the engine `lab/coverage.js` (`c522fd42`), `lab/API.md`, `examples/pinned.json` (`81b831dc`);
- the toolbox statements the lessons quote: `tool-integrals` (Leibniz rule, swap theorem), `tool-probability`
  (one-ray cost density), `tool-arrows` (polarization, chord).

**Method.**

- I restated each claim with its quantifiers and compared it with the report and with the audit's corrected version.
- I recomputed every proof transition by hand.
- I read each figure module and reproduced its numerical core in Node.
- I recomputed every engine number in the text. The engine was loaded as the tests load it, and
  `node --test ese6180/atlas-overlay/tests/` passes (30/30).
- One cross-check is fully independent of the engine: the Stage 2 guard numbers, with my own Kronecker-product
  Lyapunov solve and closed-form 2×2 norms.

I did not render the pages in a browser.

All commands below run from the repository root (`/home/chesi/active-eval-gym`). They use the prefix
`globalThis.RL={};require("./ese6180/atlas-overlay/lab/coverage.js");const C=RL.coverage;`, written `<load>` below.

## Summary

| File | sha256 (at start and at report time; unchanged) | Critical | Moderate | Minor |
|---|---|---|---|---|
| `content/19-stage3-question/t3-setting.md` | `2f342f1c59d5f53a000b4051f935bf2b27ecbb2fd1bd62920df09633f6cade4b` | 0 | 0 | 2 |
| `content/19-stage3-question/t3-acceptance.md` | `defa827a595066d0a7fa77179c977dcc9bee53633c44bc041e61309e8922532e` | 0 | 0 | 4 |
| `content/21-stage3-chain/t3-turn.md` | `ddfe97abb2b52c39dedcd6982ba404dfe56df58c94093ed849bfb64a1b58e190` | 0 | 0 | 4 |
| `content/21-stage3-chain/t3-edge.md` | `91d4284dee920f6081a898f3236db05a000a8f672dfc829e2585f0b3af3c863c` | 0 | 0 | 4 |
| `figures/t3-setting.js` | `fa41ddb3ad240e27f367f48a20b2f860153baed73dcfce269072fc3ada8499a3` | 0 | 0 | 0 |
| `figures/t3-acceptance.js` | `602e32ac1350b018cbd1a4e1c793fd4ffcd07fdcccf795f7992e97c539dac0d1` | 0 | 0 | 0 |
| `figures/t3-turn.js` | `e7eb65c97a29eb7c7541cb08d741c06d93d07d66a7386ee636c7eac0dc02c43f` | **1** | 0 | 0 |
| `figures/t3-edge.js` | `8e4709fce2804b16e5c90a5ff07ef24820b2acf9ed35052a1eabfa18f927bb31` | 0 | 0 | 0 |

**Notation patch.** The announced $c(\theta)\to C_\theta$ patch had already been applied when I started. Both
lessons use $C_\theta(K)$ throughout, and neither file changed during the review. Only a code comment in
`figures/t3-acceptance.js` (line 10, "average of c") still uses the old letter; readers never see it.

**Headline.**

- The mathematics of all four lessons is correct and faithful to the audited statements: F1, F2, F5, F8 and F9
  are taught correctly.
- Every proof transition I recomputed holds:
  - the recursion lemma;
  - linearity and polarization;
  - the reparametrization in part (iii) and the conditioning identity;
  - $\nabla\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$;
  - the Leibniz step;
  - the annulus and compactness interchange;
  - the $h$-derivative.
- I recomputed 180 or so engine numbers. Only two last-digit roundings disagree.
- **One critical figure bug:** `turn-mixer` draws the shadow of $-b$ with length $M_\lambda/\|\text{turn}\|$
  instead of $M_\lambda$ (finding T-1).

---

## 1. `content/19-stage3-question/t3-setting.md`

**Hash:** `2f342f1c59d5f53a000b4051f935bf2b27ecbb2fd1bd62920df09633f6cade4b`.

**Checked scope (all passages):**

- the plant, condition and E1 matrices ($B(\theta)$ with $\tfrac12\Delta t^2=0.03125$);
- the closed loop $G_K=A-BK$;
- the stage weight $W_K=Q+K^\top RK$, including the transpose step;
- $P_H$ as the sum and the recursion lemma: the induction step $G^\top(G^t)^\top=(G^{t+1})^\top$, and the
  cost-to-go reading;
- the worked $H=2$ example and the $H=6$ continuation;
- homogeneity, and the positivity $v^\top P_Hv\ge v^\top Qv$ (with $W\succeq Q$ because $R\succeq0$);
- the degree count $2t+2\le2H$ and the scalar $P_2$;
- the three-stage reference law, the Rayleigh density and CDF, and $\langle\cdot\rangle$;
- Definition `stage3_domain` against the report and F8: measurable $\nu_\theta$, the annulus at the parent gain,
  $\Theta\times\mathbb R^n$, "off the annulus arbitrary";
- the claim that E1 satisfies the definition;
- the quadrature claim (a 32-node Gauss–Legendre law × 128 equal-weight directions is itself an admissible finite
  law; the Gauss–Legendre weights are positive);
- the E1 selection record (seed 5, gain rule $0.3\cdot20^U$, i.e. log-uniform on $[0.3,6]$; $h$ set to coverage
  0.7; the five shares and the 17 candidates) against `examples/pinned.json`;
- the dictionary, all three exercises and both check-yourself answers;
- the status box.

**Status labels.** Correct. Only "Report text pending the author's revision (audit A, F8)" is claimed, and nothing
is called proof-checked.

**Findings.**

**S-1 · minor · "On to E1's horizon" (l. 137).**

- **Claim.** "The increments shrink …, because this closed loop is stable: the state shrinks, and its stage cost
  with it."
- **Problem.** The state does not shrink at the first step: $\|x_1\|=\|(0.9260,-0.5922)\|=1.0992>1=\|x_0\|$.
  Stability (largest eigenvalue magnitude 0.7432) guarantees eventual geometric decay, not a monotone decrease.
  The stage costs happen to decrease along this particular trajectory.
- **Evidence.** `node -e '<load> const L=C.linalg;const{family:f,K}=C.examples.pinned("E1");const G=L.sub(f.A(1),L.mul(f.B(1),K));console.log(Math.hypot(G[0][0],G[1][0]).toFixed(4))'`
  gives `1.0992`.
- **Repair.** "The increments shrink …: this closed loop is stable (its eigenvalues have magnitude at most 0.743),
  so the state eventually decays, and along this trajectory each stage cost is smaller than the last."

**S-2 · minor · "The gain enters through a polynomial", last paragraph (l. 171).**

- **Claim.** "What the theory needs in $\theta$ is only continuity, which holds because $\theta\ge0.5$ keeps
  $1/\theta$ bounded."
- **Problem 1.** This is true for the main chain, but the optional edge form (`t3-edge-parameter`, audit F4) needs
  $A,B\in C^1$ in $\theta$.
- **Problem 2.** Continuity of $1/\theta$ follows from $\theta>0$; boundedness is beside the point.
- **Repair.** "The main chain needs only continuity in $\theta$, and $1/\theta$ is continuous on $[0.5,2.5]$. The
  optional edge form of [[t3-edge-parameter]] needs $C^1$ dependence (audit F4), which E1 also has."

**Not findings (checked).**

- The definition box omits $f_J(h)>0$. The audit's F2 proposes adding it to Definition `stage3_domain`, but the
  walkthrough introduces it in `t3-acceptance` and states it in `t3-edge`, and the status box here claims only F8.
  This is consistent.
- "Slide θ toward 2.5 … its ellipse shrinks" holds: $\lambda_{\min}(P_6(2.5)-P_6(1))=0.153>0$.

---

## 2. `content/19-stage3-question/t3-acceptance.md`

**Hash:** `defa827a595066d0a7fa77179c977dcc9bee53633c44bc041e61309e8922532e`.

**Checked scope (all passages):**

- Acceptance, $S_K$ and $C(K)$ against Definition `stage2_performance` ($C_J$, $S^J_K$).
- The threshold-radius equivalence: division by $\hat J>0$ and the square root of nonnegative sides.
- Star-shapedness and the ellipse.
- The ray formula, plant coverage and $C=\int C_\theta\,d\mu_\Theta$.
- The annulus: $y\in[\hat J/2,3\hat J/2]\Leftrightarrow\varsigma\in[\sqrt{2/3}\,\bar\varsigma,\sqrt2\,\bar\varsigma]$.
- The edge, the robustness-edge gloss, and $f_J(h)$ as $\partial_hC$.
- The F2 non-example. The uniform-disk CDF $\varsigma^2/0.25$ is correct; the radial density vanishes on every
  annulus, for the continuous law too (smallest continuous threshold radius 1.1326 at $\theta=2.5$); the report's
  definition holds; $f_J=0$; the engine returns `null`.
- **The three boundaries:**
  - the eigenvalue test, $|\lambda|_{\max}$, and the $2\times2$ characteristic polynomial;
  - the discrete decrease and the Rayleigh bound;
  - $\eta_\theta$ and $c_\theta(\Delta K)$ against Definition `stage2_admissibility` and
    Theorem `foundation_verification`; "keeps the fraction $\rho$" against Lemma `stage2_margin_drift`
    ($\preceq-\rho\eta_\theta I$);
  - the rank-one norm $\|uv^\top\|_2=\|u\|\|v\|$ with its Cauchy–Schwarz proof, and the disk shape;
  - Proposition `stage3_direction`.
- **The "unstable but accepted / stable but rejected" section:**
  - the eigenvalues of $K'$ at $\theta=0.5$ are real, $0.883$ and $-1.531$, so "oscillate with growing amplitude"
    is right;
  - $k_1=0$ gives the upper-triangular $G$ with eigenvalue 1;
  - $\det G_K(\theta)=1+(0.03125k_1-0.25k_2)/\theta$.
- The fixed-radius section, the claim of jumps in pairs, and the continuous-$\theta$ caution (consistent with the
  route contract: open).
- The dictionary, against the notes ($\mathcal S_K$, $\bar r_\theta$, $\Gamma_\theta(h)$) and the report
  ($M_K=\max\|G_K\|_2$).
- All exercises and check-yourself answers, and the status box.

**Status labels.** Correct. Only "Report text pending the author's revision (audit A, F2)" is claimed.

**Findings.**

**A-1 · minor · "1. Gains that stabilize every plant" (l. 124).**

- **Claim.** "If $Gv=\lambda v$ for some vector $v\ne0$, then the start $v$ gives $x_t=\lambda^tv$, which tends to
  $0$ only if $|\lambda|<1$."
- **Problem.** For a non-real eigenvalue, $v$ is complex and is not a start. The step needs one more line.
  For a real $2\times2$ matrix with $\lambda=re^{i\phi}$ and $v=a+ib$, the vectors $a$ and $b$ are linearly
  independent. The real start $a$ gives $x_t=\mathrm{Re}(\lambda^tv)=r^t(a\cos t\phi-b\sin t\phi)$, whose norm is
  at least $r^t$ times a positive constant, so $x_t\not\to0$ when $r\ge1$.
- **Repair.** Add: "(For a complex eigenvalue, use the real start $\mathrm{Re}\,v$: its trajectory
  $\mathrm{Re}(\lambda^tv)$ does not tend to 0 either when $|\lambda|\ge1$.)"

**A-2 · minor · "E1 at θ = 1" paragraph (l. 67).**

- **Claim.** "Heavier carts are handled less well."
- **Problem.** Plant coverage is not monotone in the mass. It peaks near $\theta\approx0.75$:
  $C_{0.5}=0.7290$, $C_{0.75}=0.7651$, $C_1=0.7481$, $C_{1.5}=0.7018$, $C_{2.5}=0.6184$. The lesson's own numbers
  show $C_{0.5}<C_1$.
- **Evidence.** `node -e '<load> const L=C.linalg;const{family:f,K}=C.examples.pinned("E1");const pc=t=>{const P=C.costMatrix(f,K,t);let c=0;f.dirs.vectors.forEach((u,d)=>c+=f.dirs.weights[d]*f.radial.F(Math.sqrt(f.h/L.quadForm(P,u))));return c};console.log([0.5,0.75,1,1.5,2.5].map(t=>t+":"+pc(t).toFixed(4)).join(" "))'`
  gives `0.5:0.7290 0.75:0.7651 1:0.7481 1.5:0.7018 2.5:0.6184`.
- **Repair.** "Above $\theta\approx0.75$, heavier carts are handled less well; the lightest carts also do a little
  worse than $\theta=1$."

**A-3 · minor · "2. The Stage 2 guard", last paragraph (l. 148).**

- **Claim.** "Because the guard depends only on the length of the step in each direction, the longest admissible
  step … depends only on $D/\|D\|_F$."
- **Problem.** The stated reason is muddled.
  - Proposition `stage3_direction` holds because the guard $\mathcal G$ is a fixed set of gain changes, defined by
    conditions on $\Delta K$ alone, and it meets every ray from the parent in a segment $[0,s^*(D)]$. Scaling $D$
    by $\alpha$ scales $s^*$ by $1/\alpha$.
  - That E1's guard is a disk is a special feature of $m=1$, not the reason.
- **Repair.** "Because the guard is a fixed set of gain changes that meets every ray from the parent in a segment,
  the longest admissible step along $D$ lands at $s^*(D)D$, which depends only on $D/\|D\|_F$ (Proposition
  `stage3_direction`): doubling $D$ halves $s^*$."

**A-4 · minor (consistency across stations) · "A threshold that no start can reach" (l. 105).**

- **Problem.** This lesson uses a uniform disk of radius 0.5; `t3-edge` uses the same non-example with radius 0.9.
  Both are valid. For the continuous law, 0.9 still clears the smallest annulus inner radius, 0.9248. A reader
  will wonder whether they are different examples.
- **Repair.** Use one radius in both stations; 0.5 has the larger margin.

**Figures (`ray-cost`, `three-boundaries`): no findings.**

- `eigMax` is correct for real $2\times2$ matrices: the largest of $|t/2\pm\sqrt{t^2/4-\det}|$ when the
  discriminant is nonnegative, and $\sqrt{\det}$ for a complex pair.
- `dlyap` doubling gives $P=\sum_{t<2^{40}}(G^t)^\top G^t$, which solves $G^\top PG-P=-I$.
- `guardAt` matches the declared guard:
  - $\eta_\theta=\lambda_{\min}(P-G^\top PG)$ on the 201 retained plants;
  - $d_\theta=\|B(\theta)\|\,\|\Delta K\|$;
  - $r_\theta=2c_0/(a_1+\sqrt{a_1^2+4a_2c_0})$ is the positive root of $a_2r^2+a_1r=(1-\rho)\eta_\theta$, with
    $a_1=2\|G^\top P\|_2\|B\|$ and $a_2=\|P\|_2\|B\|^2$;
  - $\kappa$ does not bind, and no disk is drawn if plant 2.5 is unstable or some $\eta_\theta\le0$.
- The hatching uses $|\lambda|_{\max}\ge1$ on 201 plants and the shading $|\lambda|_{\max}<1$ on 41 plants at grid
  step 0.05; the coverage contours use a step-0.25 grid. All of this matches the caption.
- The readout phrase "the plants with θ ≤ x are unstable" assumes the unstable plants form a prefix of
  $[0.5,2.5]$. On a 0.05 scan of the gain plane this fails only on the line $k_2=k_1/8$, where $\det G=1$ for every
  plant and floating-point noise decides. No action needed.

---

## 3. `content/21-stage3-chain/t3-turn.md` and `figures/t3-turn.js`

**Hashes:** lesson `ddfe97abb2b52c39dedcd6982ba404dfe56df58c94093ed849bfb64a1b58e190`; figure
`e7eb65c97a29eb7c7541cb08d741c06d93d07d66a7386ee636c7eac0dc02c43f`.

**Checked scope (all passages):**

- The question, including the equal-length argument against Proposition `stage3_direction`, which the lesson
  states correctly as conditional on the guard binding.
- The recalled objects: the E1 grid, the band, $q_{\rm tar}$, $b$, the mixture, $D_i$, the band rates, and the
  chord $2\sin(\varphi/2)$.
- The goal identity $\bar a_1-\bar a_0=\langle-b,\hat D_1-\hat D_0\rangle$.
- The sign dictionary: the notes' $u_i=-\hat D_i$, $\kappa_\lambda$, and T2's
  $a_1-a_0=\kappa_\lambda\|u_1-u_0\|^2$.
- "Why the statement looks like this": Move 1 (linearity with frozen weights), the solve for $-\lambda b$, Move 2
  (polarization and the isosceles picture), the sign cancellation, the reason for factoring one power into
  $M_\lambda$ (the Corollary `stage3_rate` split and Cauchy–Schwarz), $M_\lambda$ as the component of $-b$, and the
  limit $\|b_\perp\|$.
- The statement (i)–(iii) against the report and against F1 and F5.
- The proof, steps 1–7, and part (iii):
  - $(1-\nu)(1-\lambda)=1-\lambda'$ and $(1-\nu)\lambda+\nu=\lambda'$;
  - $q_\lambda(A\cap\mathcal B)=q_{\rm base}(A\cap\mathcal B)(1-\lambda+\lambda/q_{\rm base}(\mathcal B))$, hence
    $q_\lambda(\cdot\mid\mathcal B)=q_{\rm tar}$;
  - $(1-\nu)q_\lambda+\nu q_{\rm tar}=q_{\lambda'}$.
- The F5 jump analysis ($D_\lambda=0$ only if $D_0=cb$ with $c>0$, since $b=0$ gives $D_\lambda=(1-\lambda)D_0\ne0$).
- The worked E1 example and the other weights.
- E5: I recomputed the nine gradients by hand from $P_3=W(1+G^2+G^4)$ and confirmed both thresholds.
- E4, against Proposition `stage2_counterexample`: $P_2=5/4$ for both plants, gradients $\pm1$,
  $\nabla F_q=-\lambda$ for the point-mass target, costs $1.09$ and $1.49$ at $K^+=7/10$.
- "What the lemma does not say" (the price of the turn is $\tfrac12\|D_0\|\|\text{turn}\|^2$), the assumptions
  list, the status, all six exercises and the Card.

**Statement fidelity.**

- (i) and (ii) match Lemma `stage3_turn`. The added hypothesis $q_{\rm base}(\mathcal B)>0$ and the explicit
  $D_0,D_1\ne0$ match the audit's §2.2 restatement.
- The F1 gloss is taught correctly: "component of $-b$ (not of $b$)", and $M_\lambda=0$ when the turn is zero.
- (iii) is the F5 replacement verbatim in content.
- The report's sketch writes $\lambda b=-\|D_1\|\hat D_1+(1-\lambda)\|D_0\|\hat D_0$ and pairs it with
  $-(\hat D_1-\hat D_0)$. The lesson pairs $-\lambda b$ with $+$turn, which is the same step.

**Status labels.** "Proved in the notes" (T1, T2, with "Proved" in the note), "Audited by an agent", "Report text
pending" and "Checked numerically" are kept separate. "Passing tests are evidence, not a proof." Nothing is called
proof-checked, and the sources stay `pending`.

**Findings.**

**T-1 · critical · `figures/t3-turn.js` l. 180 (`turn-mixer`, the shadow of $-b$).**

- **Claim (caption, l. 155).** "The dashed pink line is the unit turn direction, and the thick pink segment on it is
  the shadow of $-b$, of length $M_\lambda$."
- **Code.** `const e = [T[0] / tn, T[1] / tn], M = a.M / tn;` then `foot = [M * e[0], M * e[1]]`.
  - `a.M` is $M_\lambda$ itself (API.md; engine output 0.8207 for E1).
  - The drawn segment therefore has length $M_\lambda/\|\text{turn}\|=(\|D_1\|+(1-\lambda)\|D_0\|)/(2\lambda)$, the
    notes' $\kappa_\lambda$, not $M_\lambda$.
  - The dashed connector from the tip of $-b$ to the foot is not perpendicular to the turn line, so the picture
    contradicts the projection it claims to show. This is the lesson's central F1 point.
- **Size of the error.**
  - E1 ($\lambda=0.75$): drawn 0.9685 against $M_\lambda=0.8207$, 18% too long.
  - E1c: drawn 2.157 against 4.117, about half.
  - E5, low $h$, above $\lambda^\ast$: drawn 0.1115 against 0.2230, half.
  - The readout computes $\langle-b,\text{turn}/\|\text{turn}\|\rangle$ correctly, so the figure's picture and its
    own readout disagree.
- **Evidence.**
  `node -e '<load> for(const id of ["E1","E1c"]){const{family,K}=C.examples.pinned(id);const a=C.arms(family,K);const T=a.turn.flat(),tn=Math.hypot(...T),e=T.map(v=>v/tn),mb=a.b.flat().map(v=>-v),Mfig=a.M/tn,foot=e.map(v=>Mfig*v);console.log(id,"M_lambda",a.M.toFixed(4),"<-b,e>",(mb[0]*e[0]+mb[1]*e[1]).toFixed(4),"drawn",Mfig.toFixed(4),"(-b-foot).e",((mb[0]-foot[0])*e[0]+(mb[1]-foot[1])*e[1]).toFixed(4))}'`
  gives:

  ```
  E1 M_lambda 0.8207 <-b,e> 0.8207 drawn 0.9685 (-b-foot).e -0.1478
  E1c M_lambda 4.1168 <-b,e> 4.1168 drawn 2.1568 (-b-foot).e 1.9600
  ```

  For a true projection, `(-b-foot).e` would be 0.
- **Repair.** Replace `M = a.M / tn` with `M = a.M`, or with `M = -dot(flat(a.b), e)`, which is the same number.
  Add a figure test that checks $\langle -b-\text{foot},e\rangle=0$.

**T-2 · minor · Statement (l. 85) against the setting (l. 34) and the assumptions (l. 195).**

- **Problem.** The lemma assumes "a finite mean gradient". The setting defines $D_0=-\nabla F_{q_{\rm base}}(K)=
  -\mathbb E_{q_{\rm base}}[g_z]$. For a continuous training law, the second equality needs
  $\mathbb E\|x\|^2<\infty$ (F3). The assumptions section says so, but the statement does not.
- **Scope.** The identity itself is pure algebra once $D_i:=-\mathbb E[g_z]$, so finite means suffice for (i)–(iii)
  read that way. The problem is a hypothesis stated in two different ways, not a false claim.
- **Repair.** Either state "$\mathbb E_{q_{\rm base}}\|x\|^2<\infty$ (automatic on a finite grid), so that
  $D_i=-\nabla F=-\mathbb E[g_z]$", or define $D_i:=-\mathbb E[g_z]$ in the statement and keep the interchange
  remark in the assumptions.

**T-3 · minor · "The same mechanism in the Stage 2 counterexample" (l. 178).**

- **Claim.** "The step to $K^+=7/10$ lowers the target's cost from 1.25 to 1.09, exactly what this lemma promises for
  the band."
- **Problem.** The lemma does not apply to E4, and the paragraph itself says why: $D_0=0$, and the target is a point
  mass, not $q_{\rm base}(\cdot\mid\mathcal B)$. The lemma also promises a first-order rate comparison, not a
  finite-step decrease.
- **Repair.** "… lowers the target's cost from 1.25 to 1.09: the step serves the target, the mechanism this lemma
  describes for the band, while it raises the other plant's cost to $1.49>h$."

**T-4 · minor (number) · E5 jump (l. 175) and exercise "The jump" (l. 236).**

- **Problem.** $\lambda^\ast=c/(1+c)$ is printed as 0.5944. The engine gives 0.594452, and the exercise's own
  arithmetic gives $1.466/2.466=0.59448$. Both round to 0.5945.
- **Evidence.** The E5 low-$h$ family built as in `figures/t3-turn.js` gives `c 1.46580 lambda* 0.594452`.
- **Repair.** Print 0.5945, or 0.594.

**T-5 · minor (notation, gate 4) · l. 34, 98, 119, 282.**

- **Problem 1.** $\nu$ denotes a generic law ($F_\nu$, l. 34) and the reweighting $(\lambda'-\lambda)/(1-\lambda)$
  (l. 119, 282) in the same station, and it is the direction law $\nu_\theta$ elsewhere.
- **Problem 2.** $c$ denotes the multiple in $D_0=cb$, while the route contract reserves $c$ for the conflict scalar
  from `t3-rate` on.
- **Repair.** Use $\pi$ for the generic law, $t$ (or $\iota$) for the reweighting, and $D_0=\gamma b$ for the
  multiple.

**Figure `turn-mixer`, otherwise.**

- `arms(…, {lambda})` gives $D_\lambda$ with its tip on the segment from $D_0$ to $-b$.
- The chord is drawn between $\hat D_0$ and $\hat D_\lambda$.
- Clipped descent arrows are drawn dashed, as the caption says.
- Every readout identity is computed separately from the others.
- The E5 builder matches the lesson's parameters.
- In the `intro` mode, the turn, circle and readout are hidden.

---

## 4. `content/21-stage3-chain/t3-edge.md` and `figures/t3-edge.js`

**Hashes:** lesson `91d4284dee920f6081a898f3236db05a000a8f672dfc829e2585f0b3af3c863c`; figure
`8e4709fce2804b16e5c90a5ff07ef24820b2acf9ed35052a1eabfa18f927bb31`.

**Checked scope (all passages):**

- The question and the failure of differentiating indicators, as in `tool-integrals`.
- The recalled setting, the three-densities warning, and the E1 threshold-radius range (1.1330–2.5192).
- "Why the statement looks like this":
  - Move 1 (ray coverage);
  - Move 2 (the Leibniz rule, with the fixed inner radius $\varsigma_{\rm in}=\sqrt{2/3}\,\bar\varsigma(K)$);
  - Move 3: $d\bar\varsigma/d\hat J=-\tfrac12h^{1/2}\hat J^{-3/2}=-\bar\varsigma^3/(2h)$, with the sign;
  - Move 4: the swap theorem as quoted, which matches `tool-integrals` l. 113 exactly;
  - Move 5: $\partial_h\bar\varsigma=\bar\varsigma/(2h)$; $f_J$ as a density; the split
    $f\bar\varsigma^3\hat g/(2h)=[f\bar\varsigma/(2h)]\cdot[\bar\varsigma^2\hat g]$ with
    $g_{(\theta,\bar\varsigma\hat x)}=\bar\varsigma^2\hat g$;
  - "Why this shape" against Lemma `stage3_band`(i): $\nu(\mathcal B)/(2w)$ is the mass per unit cost of a band of
    cost width $2w$;
  - Move 6 ($\dot c(V)=\langle\omega a(V)\rangle$).
- The statement against the report's ray form and the audit's §2.6 restatement.
- The F9 remark (a ratio of densities, or the $w\to0$ band limit).
- Proof steps 1–9:
  - continuity of the polynomial-in-$K$ coefficients in $\theta$;
  - the uniform lower bound $c_0/2$ on a ball;
  - the annulus ratio kept strictly between $\sqrt{2/3}$ and $\sqrt2$;
  - the Leibniz step on the annulus;
  - joint continuity for the swap;
  - continuous partials imply differentiability;
  - the $h$-derivative.
- "The proof never used $C^2$".
- The sliver picture: $\langle\nabla\bar\varsigma,V\rangle=\frac{\bar\varsigma^3}{2h}a(V)$ and sliver mass
  $s\,\omega\,a(V)$.
- The worked example and the accuracy claims.
- The figure caption.
- Both non-examples: E2 coverage is locally constant because no cost sits exactly at $h$ (costs 1.36, 1.3306 and
  1.09 against $h=1.3425$); the disk.
- The parameter-space paragraph (it says "over-weighted", which follows F10, and it defers F4 correctly).
- Assumptions, status, all six exercises, uses (I checked $\omega=-\varphi'(\hat J)$ from $\varphi(y)=F(\sqrt{h/y})$),
  and the Card.

**Statement fidelity.**

- The hypotheses are the report's Definition `stage3_domain` with F8: measurable $\nu_\theta$; a $C^2$, jointly
  continuous density on the parent annulus.
- The lesson adds that the start law does not depend on $K$, which the report leaves implicit.
- The conclusion "differentiable at $K$" matches the report; the proof gives $C^1$ near $K$, as the audit notes.
- F2 is applied correctly. The averaged formula and $\partial_hC=f_J(h)$ are stated without it, and $\bar g_h$, the
  factored form and the middle expression for $\dot c$ need it.
- The directional-rate statement is a genuine two-sided limit, as the audit's restatement says. In the report it is
  a definition.
- It agrees with notes T5 (Euclidean case): $\nabla\bar r=-\bar r\,g/(2h)$ with $g=\bar r^2\hat g$.

**Status labels.** Correct and separate:

- proved in the notes (T5 for Euclidean densities and finite plant sets; general case asserted);
- audited by an agent (the sketch "complete enough to stand as the proof", audit l. 327);
- report text pending (F2, F9);
- checked numerically ("evidence, not a proof");
- a literature check pending, with no novelty claimed.

**Findings.**

**E-1 · minor · Recalled setting, "Threshold radius" bullet (l. 32).**

- **Claim.** The annulus is "the radii whose unit cost is between $\hat J/2$ and $3\hat J/2$".
- **Problem.** A radius has no unit cost, since the unit cost belongs to a direction.
- **Repair.** "the radii $\varsigma$ for which $y=h/\varsigma^2$ lies between $\hat J/2$ and $3\hat J/2$, that is,
  the threshold radii of unit costs within 50% of $\hat J$", as `t3-acceptance` phrases it.

**E-2 · minor (exercise arithmetic) · "How fast the quotient converges" (l. 227–229).**

- **Problem.** The question prints six-digit quotients, from which
  $(0.037414-0.037594)/0.01=-0.0180$. The solution writes $-0.0181$, which is the full-precision value $-0.018060$.
  A reader following the question cannot reproduce it.
- **Evidence.** The forward quotients along $\hat D_1$ give `(quot-cdot1)/s` = `-0.018200`, `-0.018060` and
  `-0.018046` at $s=0.1$, $0.01$ and $0.001$.
- **Repair.** Print the quotients to 8 digits (0.03577441, 0.03741385, 0.03757640, and $\dot c_1=0.03759445$), or
  give $-0.0180$ in the solution.

**E-3 · minor (evidence wording, gate 3) · "Accuracy" (l. 160).**

- **Claim.** "… so the continuous law gives the same digits."
- **Problem.** `quadError` is a refinement estimate, not a bound (API.md, "Accuracy labels").
- **Repair.** "so, by this refinement estimate, the continuous law gives the same digits."

**E-4 · minor (notation, gate 4) · l. 76 and l. 229.**

- **Problem.** $\nu(\mathcal B)$ (a generic law) appears on a page where $\nu_\theta$ is the direction law, and
  $\kappa\approx-0.018$ reuses the Stage 2 radius $\kappa$ of `t3-acceptance` and the notes' $\kappa_\lambda$
  quoted in `t3-turn`.
- **Repair.** Use $\pi(\mathcal B)$ and, for example, $\beta$ for the quadratic coefficient.

(The disk radius 0.9 against 0.5 is finding A-4.)

**Figure `edge-sweep`: no findings.**

- The difference quotient uses the true coverage `C.coverage(family, K + sD̂ᵢ).value − C(K)` on the engine's
  quadrature law, not a linearization.
- The sliver masses use $F(\sqrt{h/\hat J})$ at both gains on the 128 directions.
- The rose is $\sum_k\mu_k\,\omega a_i$ per direction (`perPair.weight/ν_d` $=\mu_k$), and its direction mean is
  $\dot c_i$. Negative entries are marked; there are none in E1.
- The magnification affects only the drawn edge, and the readout uses the true step.
- The caption's "light plants lose starts in many directions" holds: $a_1<0$ in 58 of 128 directions at
  $\theta=0.503$, 28 at $0.837$, and 0 for $\theta\ge1.26$.

---

## 5. Every number recomputed

"✓" means equal within the stated rounding. Engine values are from `RL.coverage` at 32 θ nodes × 128 directions
unless stated. The scratch scripts are not kept in the repository; each value can be regenerated with one-liners
as above.

### t3-setting

| Text value | Engine value | Verdict |
|---|---|---|
| $K_{\rm E1}=[2.3689\ 3.0373]$ | [2.368858, 3.037270] | ✓ |
| $B(1)K$ = [[0.0740, 0.0949], [0.5922, 0.7593]] | [[0.074027, 0.094915], [0.592215, 0.759318]] | ✓ |
| $G$ = [[0.9260, 0.1551], [−0.5922, 0.2407]] | [[0.925973, 0.155085], [−0.592215, 0.240682]] | ✓ |
| $K^\top K$ = [[5.6115, 7.1949], [7.1949, 9.2250]] | [[5.611490, 7.194863], [·, 9.225010]] | ✓ |
| $W$ = [[1.5611, 0.7195], [0.7195, 1.9225]] | [[1.561149, 0.719486], [·, 1.922501]] | ✓ |
| $WG$ = [[1.0195, 0.4153], [−0.4723, 0.5743]] | [[1.019492, 0.415279], [−0.472308, 0.574294]] | ✓ |
| $G^\top WG$ = [[1.2237, 0.0444], [0.0444, 0.2026]] | [[1.223730, 0.044432], [·, 0.202626]] | ✓ |
| $P_2$ = [[2.7849, 0.7639], [0.7639, 2.1251]]; direct sum the same | same; recursion − direct = 0 | ✓ |
| $x_1=(0.9260,-0.5922)$; step-1 cost 1.2237; sum 2.7849 | same | ✓ |
| top-left $S_j$: 1.5611, 2.7849, 3.8565, 4.6234, 5.1112, 5.4025 | same | ✓ |
| increments 1.22, 1.07, 0.77, 0.49, 0.29 | 1.2238, 1.0716, 0.7669, 0.4878, 0.2913 | ✓ |
| $P_6$ = [[5.4025, 1.2924], [1.2924, 2.2657]] | same | ✓ |
| unit costs 5.4025, 2.2657, 5.1266; cost of $(2,0)$ 21.6100 | 5.402499, 2.265716, 5.126551; 21.609998 | ✓ |
| smallest unit cost (quadrature law) 1.6011 | 1.601061 (continuous min 1.5982, not claimed) | ✓ |
| unit cost at $2K_{\rm E1}$ 8.2253; factor 1.52 | 8.225309; 1.5225 | ✓ |
| Exercise: $G=0.5$, $W=1.245$, $P_2=1.55625$, cost 6.225, $P_2(0)=2.44$, $P_2(1.2)=1.72$ | 1.55625, (6.225), 2.44, 1.72 | ✓ |
| Exercise: $(0,1.5)$ costs 5.0979; $(3,0)$ costs 48.62 | 5.097862; 48.622495 | ✓ |
| doubling θ nodes or directions changes $C$ by about $6\cdot10^{-15}$ | quadError(coverage) $5.9\cdot10^{-15}$ | ✓ |
| $h=10.161$ | 10.161207 | ✓ |
| shares 9.1%, 15.0%, 52.5%, 21.3%, 1.1% (17) | 140, 230, 807, 327, 17 of 1,536 (stage 2) | ✓ |
| candidate 92, gain seed 5, log-uniform on $[0.3,6]$ | pinned.json: index 92, gainSeed 5, rule $0.3\cdot20^U$ | ✓ |

### t3-acceptance

| Text value | Engine value | Verdict |
|---|---|---|
| $C(K_{\rm E1})=0.7000$; refinement about $6\cdot10^{-15}$ | 0.7000000; $5.9\cdot10^{-15}$ | ✓ |
| Monte Carlo 0.70086, standard error 0.00102, 0.8 standard errors | 0.700855, 0.0010239, $z=0.835$ | ✓ |
| $(1,0)$: $\hat J$ 5.4025, $\bar\varsigma$ 1.3714, $F$ 0.6095 | same | ✓ |
| $(1,1)/\sqrt2$: 5.1266, 1.4079, 0.6288 | same | ✓ |
| $(0,1)$: 2.2657, 2.1177, 0.8938 | same | ✓ |
| $C_1$ 0.7481; $C_{0.5}$ 0.7290; $C_{1.5}$ 0.7018; $C_2$ 0.6575; $C_{2.5}$ 0.6184 | same | ✓ |
| annulus at $\theta=1$, $(1,0)$: [1.1198, 1.9395] | [1.119772, 1.939502] | ✓ |
| $f_J(h)=0.03234$ | 0.03233835 | ✓ |
| $C(h+0.1)-C(h)=0.003214$, slope 0.03214 | 0.0032140, 0.032140 | ✓ |
| disk 0.5: smallest $\bar\varsigma$ 1.1330; largest cost 1.979; annulus inner 0.9251 | 1.132991 (continuous 1.132627); 1.9789; 0.92509 | ✓ |
| disk: $C=1$, $f_J=0$, threshold mean `null` | $C=1.0000000$, fJ 0, gbar null, grad [0, 0] | ✓ |
| $\theta=1$: trace 1.1667, det 0.3147, eigenvalues 0.7432 and 0.4234 | 1.166656, 0.314709, 0.743209, 0.423446 | ✓ |
| $|\lambda|_{\max}$ from 0.647 (θ = 1.18) to 0.852 (θ = 2.5) | 0.647491 at 1.18; 0.851988 at 2.5 | ✓ |
| guard: smallest margin 0.3909 at θ = 0.5 | 0.390915 at 0.5 (independent solve) | ✓ |
| guard disk 0.0463, bound by θ = 0.5 | 0.046305 at 0.5 | ✓ |
| rim $|\lambda|_{\max}\le0.855$ | 0.85472 (360 rim points × 201 plants) | ✓ |
| P of plants 0.5 and 1 fail to certify some plant | margin $-0.0046$ at θ = 2.15; $-0.0029$ at 2.04 | ✓ |
| (P of plant 1.5 certifies, smaller min margin) | 0.07390 at 2.5 | ✓ |
| start $(2,0)$: $J=21.61>h$ | 21.610 | ✓ |
| $K'$: unstable for θ ≤ 0.625 | stability boundary 0.62500 | ✓ |
| $K'$: $|\lambda|_{\max}(0.5)=1.531$; unit cost 110.64; $\bar\varsigma$ 0.3031; $J(0.2,0)=4.43$ | 1.531064; 110.6405; 0.303051; 4.4256 | ✓ |
| $C_{0.5}(K')=0.0864$; $C(K')=0.6306$ | 0.086434; 0.630587 | ✓ |
| $K''$: $|\lambda|_{\max}$ 1.038–1.041; $C=0.6572$ | 1.037712–1.041387; 0.657180 | ✓ |
| $[0\ 3]$: $|\lambda|_{\max}=1$; $C=0.6901$ | 1.0000000; 0.690140 | ✓ |
| fixed radius $r_0=1.1774$; 22/24 accepted, $C=0.9167$ | 1.177410; 22/24 | ✓ |
| plateau $1.4677<k_2<3.3558$ | jumps at 1.4677 and 3.3558 (bisection) | ✓ |
| drops at 3.3558 (→20), 3.6923 (→18), 3.7188 (→16) | same (further drops at 4.3981 and 6.5797, not claimed) | ✓ |
| jumps below at 1.4677, 1.1936, 0.8668, 0.6660, 0.6634, 0.5641, 0.5099, 0.3948 down to 6/24 | same | ✓ |
| Rayleigh on 3 × 8: $C=0.6837$, gradient [−0.0386 −0.0292], finite difference in $k_2$ −0.0292 | 0.683672; [−0.038576, −0.029150]; −0.029150 | ✓ |
| Exercise: $J(0,1.5)=5.0979$; $J(1,1)=10.2531$; 1.4079 against $\sqrt2=1.4142$ | 5.097862; 10.253101 | ✓ |
| Exercise: $P_6=17.9911$, $\bar\varsigma=0.7455$, $J=4.4978$ | 17.991137, 0.745540, 4.497784 | ✓ |
| Exercise: $P_{20}=3338.1172$, 0.0547, 834.5293 | 3338.117200, 0.054733, 834.529300 | ✓ |
| Exercise: stable $P_6=1.3330$, $\bar\varsigma=2.7389$ | 1.333008, 2.738947 | ✓ |
| Check yourself: $\bar\varsigma=2$, $F(2)=0.8647$ | $1-e^{-2}=0.864665$ | ✓ |

### t3-turn

| Text value | Engine value | Verdict |
|---|---|---|
| 54 conditions; θ ∈ {0.5, 1.5, 2.5}; angles 0°–150°; radii 0.7585, 1.177, 1.665 | same | ✓ |
| band: 6 conditions with costs 9.155, 9.506, 10.006, 10.201, 10.324, 10.786; mass 1/9; $w=1.016$ | same; 0.111111; 1.016121 | ✓ |
| $b=[1.1792\ -0.6956]$, $\|b\|=1.3691$ | [1.179236, −0.695608], 1.369112 | ✓ |
| $D_0=[-0.9313\ -0.5677]$, $\|D_0\|=1.0907$ | [−0.931293, −0.567675], 1.090670 | ✓ |
| $D_1=[-1.1172\ 0.3798]$, $\|D_1\|=1.1800$; agreement $6\cdot10^{-17}$ | [−1.117250, 0.379787], 1.180036; D1check $5.6\cdot10^{-17}$ | ✓ |
| $\hat D_0=[-0.8539\ -0.5205]$, $\hat D_1=[-0.9468\ 0.3218]$ | [−0.853872, −0.520483], [−0.946793, 0.321844] | ✓ |
| turn [−0.0929 0.8423], length 0.8474; angle 50.14°, cos 0.6409 | [−0.092921, 0.842327], 0.847436; 50.1391°, 0.640926 | ✓ |
| $\langle\hat D_1,\text{turn}\rangle=0.3591=-\langle\hat D_0,\text{turn}\rangle=\tfrac12(0.7181)$ | 0.359074 (all three) | ✓ |
| coefficient 0.9685; $\bar a_1-\bar a_0=0.6955$; $\bar a_0=0.6449$, $\bar a_1=1.3404$; residual $-1.1\cdot10^{-16}$ | 0.968469; 0.695505; 0.644865, 1.340369; $-1.1\cdot10^{-16}$ | ✓ |
| $M_\lambda=0.8207$; shadow of $b$ −0.8207 | 0.820716; −0.820716 | ✓ |
| λ = 0.25: 17.1°, 0.2980, 1.098, 0.3272 | 17.14°, 0.2980, 1.0982, 0.3272 | ✓ |
| λ = 0.5: 34.8°, 0.5986, 0.9593, 0.5743 | 34.83°, 0.5986, 0.95934, 0.5743 | ✓ |
| λ = 0.9: 57.6°, 0.9637, 0.7475, 0.7204 | 57.61°, 0.9637, 0.74754, 0.7204 | ✓ |
| $\bar a(\lambda)$: 0.6449, 0.9721, 1.219, 1.340, 1.369 (λ = 0.99) | bandRate: 0.644865, 0.972096, 1.219163, 1.340369, 1.369078 | ✓ |
| $\|b_\perp\|=1.2077$; $M_\lambda$ = 1.169, 1.204, 1.2077 at λ = 0.1, 0.01, $10^{-4}$ | 1.207732; 1.1687, 1.2041, 1.2077 | ✓ |
| turn length 0.298, 0.115, 0.0111, 0.00011 | 0.2980, 0.1149, 0.01112, 0.0001107 | ✓ |
| E1c: 145.3°, $M_\lambda=4.117$, $\bar a_0=-3.578$, $\bar a_1=4.280$ | 145.259°, 4.116804, −3.577722, 4.280395 | ✓ |
| E5 gradients 0.4978, 1.200, 2.399 / −0.0519, −0.1249, −0.2499 / −0.8035, −1.936, −3.872; mean −0.3269 | same (also by hand); −0.326859 | ✓ |
| E5, $h=1.9$: band costs 1.451, 1.577, 1.885; $b=-0.2871$; $\bar a_i=0.2871$; turn 0 | 1.4507, 1.5771, 1.8850; −0.287135; 0.287135; 0 | ✓ |
| E5, $h=0.6$: $b=0.2230$; $c=1.466$; $\bar a_0=-0.2230$ | 0.222990; 1.465797; −0.222990 | ✓ |
| E5, $h=0.6$: $\lambda^\ast=0.5944$ (twice) | 0.594452 | **✗ (rounds to 0.5945; T-4)** |
| E5 above $\lambda^\ast$: turn 2, $M_\lambda=0.2230$, difference 0.4460 | 2, 0.222990, 0.445981 | ✓ |
| $D_\lambda$ at λ = 0.59: 0.0024; at λ = 0.60: −0.0031 | 0.002448; −0.003051 | ✓ |
| E4: costs 1.25, gradients ±1, $D_0=0$; at 7/10: 1.09 and 1.49; $C$: 1 → 1/2 | same (fixtures test) | ✓ |
| E2: $D_0=[0.7833; 1.2]$, 1.4330; $b=[-1.175; 0]$ | [0.783333, 1.2], 1.433043; [−1.175, 0] | ✓ |
| E2: $D_1=[0.9792; 0.6]$, 1.1484 | [0.979167, 0.6], 1.148376 | ✓ |
| E2: $\hat D_0=[0.5466; 0.8374]$, $\hat D_1=[0.8527; 0.5225]$ | [0.546623, 0.837379], [0.852653, 0.522477] | ✓ |
| E2: turn [0.3060; −0.3149], 0.4391, 25.4° | [0.306031, −0.314902], 0.439111, 25.366° | ✓ |
| E2: $\bar a_0=0.6423$, $\bar a_1=1.0019$, difference 0.3596; coefficient 1.8649; $M_\lambda=0.8189$; residual $-1.1\cdot10^{-16}$ | 0.642281, 1.001868, 0.359586; 1.864905; 0.818897; $-1.1\cdot10^{-16}$ | ✓ |
| Polarization exercise: $D_1-D_0=[-0.1860\ 0.9475]$; 0.5676; −0.3647; 0.4661 | [−0.185957, 0.947462]; 0.567595; −0.364670; 0.466132 | ✓ |
| Price exercise: 1.0907; 0.6990; 0.3916 | 1.090670; 0.699038; 0.391631 | ✓ |

### t3-edge

| Text value | Engine value | Verdict |
|---|---|---|
| threshold radius range 1.133 to 2.519 | 1.132991 to 2.519235 | ✓ |
| $C=0.7000$; $f_J=0.03234$; $\bar g_h=[1.1308\ -0.2855]$, norm 1.166 | 0.7000000; 0.03233835; [1.130826, −0.285470], 1.166302 | ✓ |
| $\nabla C=[-0.036569\ 0.0092316]$ | [−0.0365690394, 0.0092316323] | ✓ |
| finite differences in $K$ (±$10^{-4}$): the same to 8 digits | [−0.0365690393, 0.0092316323] | ✓ |
| finite difference in $h$ ($10^{-3}$): 0.03233835 | 0.0323383504 | ✓ |
| $\dot c_0=0.026420$, $\dot c_1=0.037594$ (three ways agree) | 0.02642038, 0.03759445 (arms, gradient · D̂, constants) | ✓ |
| forward quotients along $\hat D_1$: 0.01825, 0.03577, 0.03741, 0.03758 | 0.018251, 0.035774, 0.037414, 0.037576 | ✓ |
| forward quotients along $\hat D_0$: 0.01853, 0.02575, 0.02635, 0.02641 | 0.018526, 0.025745, 0.026354, 0.026414 | ✓ |
| ray θ = 0.9931, $(1,0)$: $\hat J$ 5.398, $\bar\varsigma$ 1.3720, $f$ 0.5353, $\omega$ 0.06802 | 5.398313, 1.371967, 0.535314, 0.068024 | ✓ |
| same ray: $\hat g=[0.9072\ -0.4857]$; $a_0=0.5218$, $a_1=1.0152$; $\omega a_1=0.0691$ | [0.907157, −0.485675]; 0.521810, 1.015201; 0.069058 | ✓ |
| quadrature: $C<6\cdot10^{-15}$, $f_J$ $3\cdot10^{-16}$, $\dot c_i<10^{-15}$ | 5.9e−15, 3.3e−16, 8.4e−16 and 2.3e−16 | ✓ |
| slivers along $\hat D_1$, $s=0.1$: gained 0.003712, lost 0.000134, net 0.003577, net/s 0.03577 | 0.0037119, 0.0001344, 0.0035774, 0.035774 | ✓ |
| slivers along $\hat D_1$, $s=0.01$: 0.0003866, 0.0000125; net/s 0.03741 | 0.00038663, 0.00001249; 0.037414 | ✓ |
| slivers along $\hat D_0$, $s=0.1$: 0.002583, 0.0000089; net/s 0.02575 | 0.0025834, 0.0000089; 0.025745 | ✓ |
| disk 0.9: smallest $\bar\varsigma$ 1.133; inner radius 0.925 > 0.9 | 1.132991 (continuous 1.132627); 0.92509 (continuous 0.92479) | ✓ |
| disk 0.9: $C=1$ before and after a 0.1 step along $\hat D_1$; $f_J=0$; $\bar g_h$ null | same | ✓ |
| E2: $C=2/3$; 0.02 step along the targeted direction gives 1, background stays 2/3 | same (fixtures test) | ✓ |
| Exercise: $\bar\varsigma^3/(2h)=0.12708$; $\nabla\bar\varsigma=[-0.1153\ 0.0617]$; finite difference [−0.11528 0.06172] | 0.127074; [−0.115276, 0.061717]; FD [−0.115276, 0.061717] | ✓ |
| Exercise: one-ray cost density 0.03614 ($e^{-0.9412}=0.3902$) | 0.036139 (both forms) | ✓ |
| Exercise: θ = 0.837, 28 of 128 directions with $a_1<0$ | node 8 (0.836956): 28 | ✓ |
| Exercise: $-0.0182$, $-0.0181$, $-0.0180$; $\kappa\approx-0.018$ | −0.018200, −0.018060, −0.018046 | ✓ at full precision; see E-2 |
| Exercise: centered quotient at $s=0.01$ is 0.0375943 | 0.03759429 | ✓ |
| caption: light plants lose in many directions, heavy plants gain | $a_1<0$: 58/128 at 0.503 … 0 for θ ≥ 1.26 | ✓ |

**Mismatches:**

- $\lambda^\ast=0.5944$ in `t3-turn` (twice) should be 0.5945 (T-4).
- The convergence exercise's $-0.0181$ cannot be reproduced from the digits printed in its question (E-2).

No other number disagrees with the engine.

## 6. Not checked, or checked only partly

- **Rendering.** I read the figure modules and reproduced their numerical cores in Node. I did not render them in a
  browser or test interaction (gate 5 belongs to the coordinator).
- **Toolbox stations.** I checked only the statements quoted by these four lessons.
- **The audit's own numerical checks** (`audit/checks/a/*.py`). I cite their reported results as the lessons do,
  without rerunning them.

---

## Recheck 1 (assignment M1-b, 23 November 2026)

**Read:** "Patch round 1" and the later notes in `review/handoffs/W2-P1.md` (including the notation patch and the
ρ → ρ_ret patch) and `review/handoffs/W2-P2.md`. I edited no lesson, figure or engine file.

### Hashes rechecked

All eight files match the hashes the writers report in their handoffs. The built course bundle
`C:\C\rl_atlas\course\ese6180\rl_atlas-ese6180.html` (built 14:09:28, after every patch) contains the current text
of `lab/coverage.js` and all four figure modules, checked byte for byte after CRLF normalization.

| File | sha256 at recheck |
|---|---|
| `content/19-stage3-question/t3-setting.md` | `3f35c1147c8b412f8e87fab06e7ac7640303535f98804658bbc4407b52256bd4` |
| `content/19-stage3-question/t3-acceptance.md` | `7bf22bf8004b8dfdeca3f151929907075c27c270e159508b93ba2d6a1880d08b` |
| `content/21-stage3-chain/t3-turn.md` | `c2c2396f6cabc280f7c988d25998320a3b8e6caab9e92b8d8534a87895296eca` |
| `content/21-stage3-chain/t3-edge.md` | `22896f62ff2d6f14bfe564bac60e5b273515efbb4c2e015f1cf878c3a86779ff` |
| `figures/t3-setting.js` | `81bc97845dec3c9ee8b75b7b06fefd39dfd670829a72de0c832b9ce9f76dfacb` |
| `figures/t3-acceptance.js` | `5f25e34e829a861c4c4b058a683b815eeda9eb21e3fab58afa07b0005cf77abc` |
| `figures/t3-turn.js` | `0df7a07bfe1df6df5c8b7bdc0d02b6ffe173c36f05eb249f5797249150fc8d23` |
| `figures/t3-edge.js` | `99ebad35bd9edeec90888117aff4c6b0a459540f5385dbd2b6f02be31b53c151` |
| `lab/coverage.js` (adds `examples.collinear`) | `d4044216e6b344a805b6eab1a06117968d384e93477db5ef2b7d9657e9aec3f0` |

**Engine.**

- `node --test ese6180/atlas-overlay/tests/` passes 32/32.
- The pinned E1 and E1c values are unchanged under the new engine: $C$, $f_J$, $M_\lambda$, $\epsilon_B$, $\dot c_i$ and the
  turn agree to all printed digits with the tables in §5.

### T-1 (critical): resolved

**Code.** `figures/t3-turn.js` l. 193 now reads `M = a.M`. The foot is $M_\lambda e$, which is $\langle-b,e\rangle e$,
the orthogonal projection of $-b$ onto the unit turn direction $e$.

**Rendered figure.** I wrote my own Playwright script, independent of the writer's check, and ran it on installed
Chrome against the built bundle at 1440 px.

- *What it reads:* the drawn `shadow`, `drop` and `turn-line` SVG segments of `turn-mixer`.
- *Scale:* taken from the drawn drop line's start, which is the tip of $-b$.
- *What it measures:*
  - the shadow's length in gain units;
  - $|\cos|$ of the angle between the drop and the turn line;
  - the alignment of the turn line with the engine's unit turn;
  - the sign of the shadow along $e$.

| Family | λ | $M_\lambda$ (engine) | drawn shadow length | $|\cos(\text{drop},\text{turn line})|$ |
|---|---|---|---|---|
| E1 | 0.10 / 0.25 / 0.50 / 0.75 / 0.95 | 1.1687 / 1.0982 / 0.9593 / 0.8207 / 0.7253 | 1.1682 / 1.0979 / 0.9594 / 0.8203 / 0.7249 | ≤ 0.0009 |
| E1c | 0.10 / 0.25 / 0.50 / 0.75 / 0.95 | 3.8010 / 4.2418 / 4.1478 / 4.1168 / 4.1043 | 3.7988 / 4.2386 / 4.1451 / 4.1148 / 4.1011 | ≤ 0.0055 |
| E5, low h | 0.62 / 0.75 / 0.95 | 0.2230 | 0.2230 | 0 (−b lies on the turn line) |

How to read the table:

- The differences are at most 0.1 px on screen; SVG coordinates are written to 0.1 px.
- The turn line agrees with the engine's $e$ to $|\cos|\ge1-6\cdot10^{-8}$.
- The shadow points along $+e$ in every case.
- E5 (no turn) and E5-low-h below $\lambda^\ast$ draw no shadow, which is correct.
- The page logged no page errors.
- A screenshot of E1c (`m1-turn-E1c.png` in my scratchpad, not kept) shows the dotted drop meeting the dashed turn
  line at a right angle, with the shaded segment from the origin to the foot.

### Earlier findings

| Finding | Status | Evidence |
|---|---|---|
| S-1 ("the state shrinks") | **Resolved** | l. 139 now says that stability gives eventual decay and that $\|x_1\|=1.0992>1$. Engine: norms 1.0000, 1.0992, 1.0312, 0.8638, 0.6842, …, strictly decreasing from $t=1$ (checked to $t=40$); stage costs 1.5611, 1.2237, 1.0716, 0.7670, 0.4878, 0.2913, all decreasing. The increments are the stage costs of steps 1–5, since $e_1^\top(S_{j+1}-S_j)e_1=(G^je_1)^\top W(G^je_1)$. |
| S-2 (continuity; $C^1$) | **Resolved** | l. 177. The derivative $-1/\theta^2$ is continuous on $[0.5,2.5]$. |
| A-1 (complex eigenvalues) | **Resolved** | New paragraph: $\lvert\lambda\rvert=\sqrt{a^2+b^2}$, $\lvert\lambda^t\rvert=\lvert\lambda\rvert^t$, $\sqrt{\det G}$ for a complex pair of a real 2×2 matrix, and the real start $\mathrm{Re}\,v$ with $x_t=G^t\,\mathrm{Re}\,v=\mathrm{Re}(\lambda^tv)$ ($G$ real). All correct. Optional: "also fails to tend to 0" is asserted without its one-line reason ($\mathrm{Re}\,v$, $\mathrm{Im}\,v$ independent, so $\|\mathrm{Re}(\lambda^tv)\|\ge c\lvert\lambda\rvert^t$ with $c>0$). This matches the repair I proposed, so no new finding. |
| A-2 ("heavier carts") | **Resolved** | Engine: peak at θ = 0.697 with $C_\theta=0.7660$; $C_{0.70}=0.7660$, $C_{0.75}=0.7651$. The text matches. |
| A-3 (reason for Proposition `stage3_direction`) | **Resolved** | New paragraph: one fixed set of gain changes; the segment $\{s:sD\in\mathcal G\}=[0,s^*(D)]$; $s^*(2D)=s^*(D)/2$; the disk is special to $m=1$. This matches the proposition and its proof. |
| A-4 (disk radius) | **Resolved** | Both stations use radius 0.5 and say it is the same example; `t3-edge` gives 0.925 > 0.5. |
| T-1 | **Resolved** | Above. |
| T-2 (hypothesis stated two ways) | **Resolved** | The statement, the assumptions and the Card now say $\mathbb E_{q_{\rm base}}\|x\|^2<\infty$. This covers every mixture, since $q_{\rm tar}\le q_{\rm base}/q_{\rm base}(\mathcal B)$. "Part (i) uses this; (ii) and (iii) are then algebra" is correct. |
| T-3 (E4 overclaim) | **Resolved** | "The lemma does not apply to E4, but E4 shows the same mechanism." Costs 1.25 → 1.09 and 1.49 are unchanged and correct. |
| T-4 ($\lambda^\ast$) | **Resolved** | 0.5945 in the example, the exercise, the caption and the figure note. Engine 0.594452; $1.466/2.466=0.59448$. |
| T-5 (ν, c) | **Resolved** | $\pi$ (generic law), $\beta$ (reweighting; the algebra rechecked: $(1-\beta)(1-\lambda)=1-\lambda'$, $(1-\beta)\lambda+\beta=\lambda'$), $\gamma$ ($D_0=\gamma b$). $\kappa_\lambda$ appears only as a flagged notes symbol. |
| E-1 ("radii whose unit cost") | **Resolved** | l. 32. |
| E-2 (convergence exercise) | **Resolved** | The question prints 8 decimals. Recomputed: $(0.03577441-0.03759445)/0.1=-0.018200$, $(0.03741385-0.03759445)/0.01=-0.018060$, $(0.03757640-0.03759445)/0.001=-0.018050$, matching −0.01820, −0.01806, −0.01805. Engine (full precision): −0.018200, −0.018060, −0.018046. |
| E-3 ("same digits") | **Resolved** | "a refinement estimate, not a bound". |
| E-4 ($\nu(\mathcal B)$, $\kappa$) | **Resolved** | $\pi(\mathcal B)$; the coefficient is written as −0.018. |

### New material: first math review

**`t3-setting`: the degree argument and $P_2=2k^2-2k^3+k^4$.**

The tiny example is correct:

- $q=0$, $r=1$, $a=b=1$, $H=2$;
- $G=1-k$, $W=k^2$, so $P_2=k^2+(1-k)^2k^2=2k^2-2k^3+k^4$;
- $P_2(2)=8$ and $P_2(3)=45$ (engine `costMatrix`: 8, 45);
- for general weights, $P_2=(q+rk^2)(1+(a-bk)^2)$ has top term $rb^2k^4$.

The separation of non-homogeneity (doubling the gain) from non-quadraticity (the degree count) is correct and
well put. One problem remains in the bullet above the example (finding N-1).

**N-1 · moderate (missing hypothesis, unjustified step) · `t3-setting` l. 169.**

- **Claim.** "**$J$ is not quadratic in $K$ once $H\ge2$.** … each entry of $G^\top W_KG$ is a sum of products of one
  entry of $W_K$ (degree 2) with two entries of $G$ (degree 1 each), so it has terms of degree 4."
- **Problem 1: the step is unjustified.** The degree count gives only an upper bound (at most 4). A sum of such
  products can lose its degree-4 part. The part is absent when $R=0$, since then $W_K=Q$ has degree 0, and
  when $B(\theta)=0$.
- **Problem 2: the claim is false without a hypothesis.** The report's own Proposition `stage2_counterexample`
  (E4, taught in `t3-turn`) has $Q=1$, $R=0$, $H=2$. There $P_2=1+(\theta-k)^2$ is exactly quadratic in $k$.
- **Evidence.** The scalar family $a=b=1$, $q=1$, $r=0$, $H=2$, evaluated at $k=0,0.5,\dots,2.5$, gives
  `[2, 1.25, 1, 1.25, 2, 3.25]`. Its second differences are constant (0.5), so the cost is quadratic.
- **Scope.** The example's own last sentence states the right condition ("whenever $r$ and $b$ are nonzero"). For E1
  ($R=0.1$, $B\ne0$) the claim holds.
- **Repair.** Replace the bullet with:

  > **$J$ is in general not quadratic in $K$ once $H\ge2$.** The degree-4 part of $G^\top W_KG$ is
  > $(BK)^\top K^\top RK\,(BK)$, whose quadratic form is $x^\top(\cdot)x=(KBKx)^\top R\,(KBKx)$. When $R\succ0$ and
  > $B(\theta)\ne0$ it is not the zero polynomial; for one input it equals $R\,(KB)^2K^\top K$. With $R=0$ and $H=2$, as
  > in Proposition `stage2_counterexample`, $J$ is quadratic in $K$.

**`t3-acceptance`: the Stage 2 guard passage. Correct; one cosmetic slip in the figure caption.**

- *The recalled facts.* $\lambda_{\min}$, the Rayleigh bound and operator-norm submultiplicativity are stated
  correctly.
- *The recalled Lemma `stage2_margin_drift` derivation, step by step:*
  - the expansion of $x^\top(G+E)^\top\cert P(G+E)x$;
  - "the two cross terms are the same number", which holds because $\cert P$ is symmetric;
  - $|x^\top G^\top\cert PEx|\le\|x\|\,\|G^\top\cert P\|_2\|E\|_2\|x\|$, by Cauchy–Schwarz and the stretch bound;
  - $(Ex)^\top\cert P(Ex)\le\|\cert P\|_2\|E\|_2^2\|x\|^2$;
  - $\|E\|_2=d_\theta$;
  - hence $x^\top(\cert P-(G+E)^\top\cert P(G+E))x\ge(\eta_\theta-\delta_\theta)\|x\|^2$, and by Rayleigh the new margin is
    at least $\eta_\theta-\delta_\theta$.

  This matches the report's (eq. `stage2_drift_bound`).
- *Numerical check of the bound.* I drew 20,000 random pairs (θ ∈ [0.5, 2.5], ‖ΔK‖ ≤ 0.3) with E1's certificate
  from plant 2.5. The smallest slack $\eta_{\rm new}-(\eta_\theta-\delta_\theta)$ was $+2.1\cdot10^{-5}$, so the bound
  was never violated.
- *Admissibility.* "$\eta_\theta-\delta_\theta\ge\rho_{\rm ret}\eta_\theta>0$" is the admissibility condition
  rearranged; it matches Definition `stage2_admissibility` and the lemma's last line.
- *Renaming.* $\delta_\theta$ (report $c_\theta$) and $\rho_{\rm ret}$ (report $\rho$) are disclosed in the text and the
  dictionary, with no leftover $c_\theta$ or bare $\rho$ in this role.
- *Guard code.* The figure's guard computation (`guardAt`, `dlyap`, `eigMax`) is unchanged, so every guard number
  in §5 still holds.

**N-2 · minor (figure caption) · `t3-acceptance` caption of `three-boundaries`.**

- **Claim.** "At the plot's scale the disk is about 2 px across" (and the code comment at `figures/t3-acceptance.js`
  l. 533).
- **Problem.** At the plot's scale (37.7 viewBox units per gain unit) the disk of radius 0.0463 is
  $2\times0.0463\times37.7=3.5$ units across, a radius of about 1.75.
- **Repair.** "about 2 px in radius", or "a few px across".
- **Not affected.** The inset zoom is $350/37.7=9.3$, so "magnified about nine times" and "×9" are right.

**`turn-mixer`: the switch to `C.examples.collinear` (E5) and the λ = 0.62 jump preset. Correct.**

- *The builder.* `collinear({h, w, lambda})` in `lab/coverage.js` is the same family as the old figure-local `e5`:
  same $A$, $B$, $Q$, $R$, $H$, plant law, reset law, training grid and $K=[0.6;0]$. The figure passes `lambda: 0.5`.
- *The numbers (engine).*
  - $h=1.9$: $D_0=0.326859$, $b=-0.287135$, band costs 1.451, 1.577, 1.885, turn 0, $\bar a_0=\bar a_1=0.2871$.
  - $h=0.6$, $w=0.15$: $b=0.222990$, $\gamma=1.465797$, $\lambda^\ast=0.594452$, $\bar a_0=-0.2230$.
  - $D_\lambda$ is $0.002448$ at λ = 0.59, $-0.003051$ at λ = 0.60, and $-0.014048$ at λ = 0.62.
  - Above $\lambda^\ast$: turn 2, $M_\lambda=0.222990$, $\bar a_1-\bar a_0=0.445981$.
  - All of these match the lesson.
- *The preset.* It opens at λ = 0.62 (confirmed in the rendered page), past $\lambda^\ast=0.5945$, where the turn is a
  diameter and the shadow equals $\|b\|$, as the note says.
- *The E1c disclosure* ("one of 3 of 1,536 (0.2%), found after the amended search with a 25× larger cap") matches
  `pinned.json` (stage-2 C1–C5 count 3; cap $4\to100$). E1's "17 (1.1%)" also matches.

**Other new passages checked (no findings):**

- `t3-setting`:
  - the annulus preview;
  - the Gauss–Legendre gloss;
  - the ranking rule against `pinned.json` (prefer $\dot c_0>0$, then the largest $s_\star/s_{\rm end}$, then the larger
    turn; candidate 92 first);
  - the stage-1 count of 14 (`fractions.stage1["C1-C4"]`), and the claim that the amendment left E1 unchanged
    (`stage1Choice.E1` = 92).
- `t3-acceptance`: the annulus derivation $\sqrt{h/(\tfrac32\hat J)}=\sqrt{2/3}\,\bar\varsigma$; "acceptance edge"
  against "robustness edge"; $[h,h+\Delta h]$.
- `t3-turn`:
  - the equal-length parenthetical: every $m=1$ guard is a disk centered at the parent, because
    $\|B(\theta)\Delta K\|_2=\|B(\theta)\|\|\Delta K\|$;
  - the small-λ normalization step, $\hat D_\lambda\approx\hat D_0-\lambda b_\perp/\|D_0\|$ to first order, since
    $d(v/\|v\|)=(I-\hat v\hat v^\top)dv/\|v\|$.
- `t3-edge`:
  - "The name": the acceptance edge equals $\{(\theta,x):\theta\in\Gamma_x(h)\}$;
  - why the split sits at $\varsigma_{\rm in}$;
  - exercise (b): $\bar\varsigma/(2h)=1.3720/20.322=0.06751$, and $0.5353\times0.06751=0.03614$, against the engine's
    0.036139.
- `edge-sweep`: the core formulas (rose weights, sliver masses, true-coverage quotient) are unchanged; only labels
  changed.

**N-3 · minor · `t3-edge` l. 102, the new definition of "differentiable at $K$".**

- **Claim.** "There is one matrix $\nabla C(K)$ such that, for every direction $V$, $C(K+sV)=C(K)+s\langle\nabla
  C(K),V\rangle$ plus a remainder that is small compared with $s$."
- **Problem.** This is the directional (Gateaux) version: the remainder may depend on $V$. Differentiability proper
  asks the remainder to be $o(\|\Delta K\|)$ uniformly over directions, and the two are not equivalent in general.
- **Scope.** The proof's continuous partial derivatives give the stronger version, and the walkthrough only uses
  directional rates. Nothing downstream is wrong.
- **Repair.** Add "uniformly in the unit direction $V$", or add "(this directional form is all the walkthrough uses;
  the proof gives the stronger, uniform version)".

### Changed numbers recomputed

| Station | Text value | Engine value | Verdict |
|---|---|---|---|
| t3-setting | $P_2=2k^2-2k^3+k^4$: 8 at $k=2$, 45 at $k=3$ | 8, 45 | ✓ |
| t3-setting | $\|x_1\|=1.0992$; shrinks from step 2; eigenvalue magnitude ≤ 0.743 | 1.0992; monotone for $t\ge1$; 0.7432 | ✓ |
| t3-setting | stage-1 C1–C4 count 14, stage-2 count 17; candidate 92 first | 14; 17; index 92 | ✓ |
| t3-acceptance | peak near θ = 0.7 at 0.7660; $C_{0.75}=0.7651$ | 0.697, 0.7660; 0.7651 | ✓ |
| t3-acceptance | inset "about nine times" | 9.28 | ✓ |
| t3-acceptance | disk "about 2 px across" | 3.5 units across | ✗ (N-2, cosmetic) |
| t3-turn | $\lambda^\ast=0.5945$ (four places) | 0.594452 | ✓ |
| t3-turn | E5 (both thresholds), $D_\lambda$ at 0.59 and 0.60 | as above | ✓ |
| t3-turn | E1c: 3 of 1,536 (0.2%), 25× cap; E1: 17 (1.1%) | pinned.json | ✓ |
| t3-turn | rendered shadow length $=M_\lambda$; drop ⟂ turn | table above | ✓ |
| t3-edge | 0.03577441, 0.03741385, 0.03757640, $\dot c_1=0.03759445$ | same | ✓ |
| t3-edge | −0.01820, −0.01806, −0.01805 | from printed digits: −0.018200, −0.018060, −0.018050 | ✓ |
| t3-edge | $\bar\varsigma/(2h)=0.06751$; one-ray density 0.03614 | 0.067513; 0.036139 | ✓ |
| t3-edge | disk 0.5: inner annulus radius 0.925 > 0.5; $C=1$, $f_J=0$, $\bar g_h$ null | same | ✓ |

### Recheck verdict

- **Resolved:** all 15 earlier findings, including the critical T-1, which I confirmed in the code and in the
  rendered figure for E1, E1c and E5-low-h.
- **New:**
  - N-1, **moderate** (`t3-setting`: "not quadratic once $H\ge2$" needs $R\ne0$ and $B\ne0$; E4 is a counterexample);
  - N-2, minor (caption, disk size);
  - N-3, minor (the "differentiable" definition is the directional version).
- **Number mismatches:** only N-2's cosmetic pixel size.
