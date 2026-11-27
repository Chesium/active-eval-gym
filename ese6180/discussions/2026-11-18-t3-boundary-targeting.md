# When does training near the acceptance threshold improve coverage?

**Proposed final result for T3 · 18 November 2026.** Start two updates from the same controller. One trains on the background distribution. The other gives extra weight to plant/reset pairs whose current cost is close to the performance threshold. Evaluate both on the same reference conditions. When does the second update bring more of them under the threshold?

At a fixed step length, shifting weight to the band **always improves the band's mean first-order cost reduction if it turns the update**. For that turn to improve coverage, it must help reference conditions close enough to change status. The theorem below measures the agreement of their gradients with the training band, the cost reduction needed to cross, and the error made by using a first-order prediction. An exact three-plant example increases coverage from $2/3$ to $1$ under targeting while uniform training stays at $2/3$. A second example gives the opposite outcome.

For the final report, lead with the finite-grid guarantee for **net coverage** and use the three-plant example to explain how a change in direction buys a crossing. A follow-up check found that only 7 of 265 observed joint wins could satisfy the all-condition test even with perfect endpoint information. The net-coverage test with signed curvature recognized 182 of those wins, compared with 33 using the original bound. The continuous-circle result explains why a narrow band is a natural choice. The comparison is **one update from a common parent**. [Strength of the certificate, proof, and disjoint-family check](2026-11-18-t3-certificate-strength.md)

## 1. A finite-step theorem for the measured coverage

A condition $z=(\theta,x_0)$ specifies a known plant and a reset. Write $J_z=J_{H,K}(z)$ for the old finite-horizon cost, $h$ for the fixed threshold, $e_z=J_z-h$ for its signed excess, and $g_z=\nabla_KJ_{H,K}(z)$. The evaluation law $\mu$ is fixed. Coverage $C(K)=\mu\{e_z\le0\}$ counts equality as success.

On the **training** grid, let $q_0$ be the background law and $q_B$ its conditional law on the band $|e_z|\le w$, assumed to have positive $q_0$-mass. The study uses uniform $q_0$. Fix $0<\lambda<1$ and freeze $q_1=(1-\lambda)q_0+\lambda q_B$ for this update. Write $m_0,b,m_1$ for the mean cost gradients under $q_0,q_B,q_1$, respectively. Thus $m_1=(1-\lambda)m_0+\lambda b$. If the band is empty the implemented targeting rule falls back to $q_0$.

Write the actual update proposals as $K-v_i$, with $v_i=s_i m_i$, $r_i=\|v_i\|_F$, and $i=0,1$. Initially the gain and verified Lyapunov matrix are common. Each arm uses its own frozen objective for Armijo and the same safety rule. All inner products below are Frobenius. For a **reference** condition compute
$$
p_{iz}=\langle g_z,v_i\rangle
=s_i\sum_{j\in\mathrm{train}}q_i(j)\langle g_z,g_j\rangle,
\qquad
\left|J_{H,K-v_i}(z)-(J_z-p_{iz})\right|\le E_{iz}.
$$
Here $p_{iz}$ is the predicted cost reduction. One choice of error is $E_{iz}=s_i^2 C_z(-m_i)/2$ from the absolute directional curvature bound in T2. The training and reference grids can differ. The cross-grid inner products are the required rows of the gradient Gram matrix.

**Theorem (when a turn toward the band buys coverage).** Define the potentially changing reference conditions by
$$
A=\{z: |e_z|\le\max_{i=0,1}(|p_{iz}|+E_{iz})\}.
$$
The following three old-controller checks suffice.

1. On $A$, the extra predicted reduction under targeting covers both errors:
   $p_{1z}-p_{0z}\ge E_{1z}+E_{0z}$.
2. A set $W$ of positive evaluation mass is currently rejected and lies in the reach of targeting alone:
   $p_{0z}+E_{0z}< e_z\le p_{1z}-E_{1z}$.
3. Each currently accepted condition in $A$ satisfies $e_z\le p_{1z}-E_{1z}$.

Then $C(K-v_1)-C(K-v_0)\ge\mu(W)$ and $C(K-v_1)-C(K)\ge\mu(W)$. The first conclusion uses checks 1 and 2 alone. Checks 2 and 3 suffice for the second, including a positive T2 lower bound when the stated $E_{1z}$ comes from T2.

**Proof.** Outside $A$ neither proposal can change the old status. On $A$, check 1 puts the target's cost upper bound below or at the background's cost lower bound. Hence every background success is a target success. Check 2 gives a target success and a background failure at each point of $W$. Check 3 keeps all old successes in $A$. Taking $\mu$-masses proves both conclusions. The strict inequality on the background side of the window is needed because $J=h$ is accepted. This proof covers atoms and finite steps.

**Why the training band can deliver check 1.** Suppose $r_0=r_1=r>0$ and both means are nonzero. Put $u_i=m_i/\|m_i\|_F$. If the directions turn through $\phi>0$, let $n=(u_1-u_0)/\|u_1-u_0\|_F$. Then
$$
\langle b,n\rangle =
\frac{\|m_1\|_F+(1-\lambda)\|m_0\|_F}{\lambda}\sin(\phi/2)=:M_\lambda>0.
$$
Indeed $\langle u_1,n\rangle=\sin(\phi/2)$ and $\langle u_0,n\rangle=-\sin(\phi/2)$. Substitute into $\lambda b=m_1-(1-\lambda)m_0$. This proves the opening claim about the band's mean predicted reduction per unit step.

If the gradients of the potentially changing reference conditions are within $\delta$ of $b$, every such condition gains at least $r\|u_1-u_0\|_F(M_\lambda-\delta)$ in predicted reduction over background. A **structural sufficient condition** for check 1 is therefore
$$
r\|u_1-u_0\|_F(M_\lambda-\delta)\ \ge\ \max_{z\in A}(E_{1z}+E_{0z}).
$$
Only the component $\langle b-g_z,n\rangle\le\delta$ is needed. The two arms may both help every plant. A negative off-diagonal Gram entry is unnecessary. The witness window in check 2 specifies how much of the improved alignment actually buys a crossing. For unequal radii, replace the left side by $\langle b,v_1-v_0\rangle-\delta\|v_1-v_0\|_F$ using the norm bound. This charges targeting for any physical step it loses to the safety test or Armijo.

**Corollary for coherent gradients (one interval of old costs).** At matched radius $r$, suppose $\|g_z-b\|_F\le\delta$ and $E_{iz}\le E$ throughout $A$. Compute just two band averages $a_i=\langle b,u_i\rangle$. If positive reference mass in $A$ has old cost excess in
$$
\boxed{\quad \max\{0,\ r(a_0+\delta)+E\}< e_z\le r(a_1-\delta)-E,\quad}
$$
then targeting beats both background and the parent by at least that mass. Indeed every active row has $p_{0z}+E_{0z}\le r(a_0+\delta)+E$ and $p_{1z}-E_{1z}\ge r(a_1-\delta)-E$. A nonempty interval makes the second bound strictly larger than the first and positive, which supplies all three checks. The turn identity gives $a_1-a_0=\|u_1-u_0\|_F M_\lambda$. A larger turn toward the band can therefore open this interval; gradient disagreement and curvature narrow it. For unequal nonzero steps the same proof uses $r_0$ in the lower endpoint and $r_1$ in the upper endpoint. This version uses the two mean projections, uniform error bounds, and the old distribution of cost margins on $A$.

**Allowing losses.** Several boundary conditions may prefer background. There is a less restrictive mass test using the same old quantities. With $L_i=J-p_i-E_i$ and $U_i=J-p_i+E_i$ interpreted pointwise, define
$$
T=\mu\{U_1\le h\},\qquad B=\mu\{L_0\le h\}.
$$
Then $C(K-v_1)-C(K-v_0)\ge T-B$ and $C(K-v_1)-C(K)\ge T-C(K)$. Thus **$T>\max\{B,C(K)\}$ certifies both claims**, even if some old successes are lost. The proof is the inclusion $\{U_i\le h\}\subseteq\{J_{H,K-v_i}\le h\}\subseteq\{L_i\le h\}$. Two lower bounds alone cannot rank the actual coverages. The theorem's all-row condition explains a mechanism. This mass test is easier to satisfy on heterogeneous families.

**Which step is being certified?** The radii can be read from the training-only line searches before new reference outcomes are scored. For a guarantee before either search, one can verify both first trials. A safe candidate on a nonzero gradient ray passes Armijo with coefficient $c_A$ if $r_i L_i^F/2\le(1-c_A)\|m_i\|_F$, where $L_i^F$ bounds the absolute second derivative of its training cost along the unit ray. This follows from Taylor's inequality and the initial unit-ray slope $-\|m_i\|_F$. Alternatively, check all trial pairs that the two searches can return. A shared binding safety rule makes positive rescalings of one ray equivalent. Different rays can have different capacities. A zero move is handled by $p_i=E_i=0$ in the mass test. If both physical moves coincide, both coverages coincide.

## 2. Three plants where targeting buys one additional success

Use scalar states, two control inputs, one reset $x_0=1$ per plant, and equal training and evaluation masses. The horizon is 2, $K=0$, $P=Q=1$, and $R=0.1I_2$. Require stability on all three plants. Use $h=1.3425$, $w=0.02$, $\lambda=1/2$, radius cap $\kappa=0.02$, retained margin fraction $\rho=1/2$, initial scalar cap 1, and Armijo coefficient $c_A=0.1$. The costs and gradients follow by differentiating
$$
J_i(k)=(1+0.1\|k\|^2)\big[1+(A_i-B_i k)^2\big].
$$

| Plant | $A_i$ | $B_i$ | Old cost | Old cost gradient | In training band? |
|---|---:|---|---:|---|---|
| 1 | .600 | $(1,0)$ | 1.360000 | $(-1.20,0)$ | Yes, rejected |
| 2 | .575 | $(1,0)$ | 1.330625 | $(-1.15,0)$ | Yes, accepted |
| 3 | .300 | $(0,6)$ | 1.090000 | $(0,-3.60)$ | No, accepted |

Plant 3 has the largest cost gradient and ample performance slack. Uniform training spends much of its step on the second input. The two near-threshold plants both benefit from the first input. Their band mean is $b=(-1.175,0)$. The unit **gain movements** $-u_i$ are $(47,72)/\sqrt{7393}$ for uniform and $(235,144)/\sqrt{75961}$ for targeting. Every pairwise Gram entry is nonnegative.

Here are bounds sufficient to verify the theorem in exact arithmetic.

- **Safety and length.** For any $\|k\|\le.02$, set $d=.02\|B_i\|$. The margin charge is at most $2|A_i|d+d^2$. This is at most .0244 on plants 1 and 2, against a budget of at least .32. On plant 3 it is at most .0864, against .455. Both arms therefore reach the radius cap.
- **Curvature and Armijo.** Let $b_i=\|B_i\|$ and $a=|A_i|+.02b_i$. The product rule gives the Hessian norm bound $.2(1+a^2)+.8(.02)ab_i+2(1+.1(.02)^2)b_i^2$ on this ball. The first two plants admit $L=2.29$ and the third $L=72.3$. Both gradient means have norm above $1.14$, hence $.02(72.3)/2=.723<.9(1.14)$. Both first trials pass Armijo. The exact physical length is $.02$ in each arm. The implementation multiplies both by $1-10^{-9}$.
- **Ordering and crossing.** With $E_{iz}=L_zr^2/2$, plant 3 stays accepted since $.02(3.6)+72.3(.02)^2/2<.2525$, its old slack. On plants 1 and 2, $\|g_z-b\|=.025$, $M_\lambda>.81$ and $\|u_1-u_0\|>.35$. The guaranteed extra reduction is greater than $.02(.35)(.81-.025)>.0054$, above the combined error $.000916$. For plant 1 the normalized cost reductions are between .6559 and .6560 for uniform and between 1.0231 and 1.0233 for targeting. Its excess $.0175$ exceeds $.02(.6560)+.000458$ and is below $.02(1.0231)-.000458$. Plant 2's target projection is positive and its old slack exceeds $.000458$. These strict inequalities cover the implementation's safety slack as well.

The boxed corollary alone also decides this example. Its projected band means are $a_0\approx.64228$ and $a_1\approx1.00187$. With $\delta=.025$ and $E=.000458$, its interval runs from approximately $.013804$ to $.019079$ and contains plant 1's old excess $.0175$. Coverage therefore stays at $2/3$ for uniform training and reaches $1$ for targeting. The sharper row-wise calculations give the same strict comparison throughout $1.3401\le h\le1.3464$ at the stated step size and band width. The actual cost vectors rounded to five decimals are $(1.34705,1.31822,1.03985)$ and $(1.33988,1.31136,1.05635)$, respectively.

**How targeting can lose.** A two-reset example reverses the comparison. Take $A=((.6,.45),(.1,.3))$ (rows shown), $B=(1,0)^\top$, $P=Q=I_2$, $R=.1$, $K=0$, $H=2$, and equal mass on the coordinate resets. Put $h=1.327$, $w=.036$, $\lambda=2/7$, $\kappa=.05$ and keep the preceding safety and Armijo coefficients. The old costs are $(1.37,1.2925)$, so only the accepted reset enters the band. The unit gain movements are $(4,3)/5$ and $(20,27)/\sqrt{1129}$. Both arms reach the radius cap on their first trial. Indeed $\|A\|_2\le\|A\|_F<.82$, so the margin charge is at most $.0845<(1-.82^2)/2$. For these unit resets and unit rays the two stages of the T2 curvature recursion contribute $.2$ and $2.2405$, respectively. The Armijo sufficient check holds since $.05(2.4405)/2<.9(.7)$ and both mean gradients have norm above $.7$. Substitution into $J_x(k)=\|x\|^2+.1(kx)^2+\|(A-Bk)x\|^2+.1[k(A-Bk)x]^2$ gives costs in $(1.3238,1.3239)$ and $(1.3353,1.3354)$ on the rejected reset, respectively. Both keep the other reset. Uniform goes from $1/2$ to $1$ while targeting stays at $1/2$. Boundary proximity and even descent on both conditions leave open which arm wins. [Executable checks of both examples](../../scripts/t3_targeting_examples.py)

## 3. Why a narrow band is a plausible training law

The reference grids in the family study discretize a circle. There is an elementary population theorem for uniform reset angles in two dimensions. It explains which gradient a narrow, representative band estimates and gives an explicit sufficient mixture weight when background training moves coverage downhill.

For plant $\theta$ write $J=x^\top S_\theta(K)x$. Assume $h$ differs from both eigenvalues of every $S_\theta(K)$, and at least one plant has $\ell_-<h<\ell_+$. For each such plant define
$$
y_\theta=\frac{h-\ell_-}{\ell_+-\ell_-},\quad
f_\theta=\frac1{\pi\sqrt{(h-\ell_-)(\ell_+-h)}},\quad
b_\theta=(1-y_\theta)\nabla_K\ell_-+y_\theta\nabla_K\ell_+ .
$$
In an eigenbasis the cost is $\ell_-+(\ell_+-\ell_-)\sin^2\alpha$, so the plant's success probability is $2\arcsin(\sqrt{y_\theta})/\pi$. Differentiating this formula gives $-f_\theta b_\theta$. Inactive plants have locally constant coverage. The eigenvalue gradients on active plants are just the cost gradients at their unit eigenvector resets. With fixed plant masses $\pi_\theta$, sum over active plants to get $f=\sum_\theta\pi_\theta f_\theta>0$ and $b_h=\sum_\theta\pi_\theta f_\theta b_\theta/f$. Thus $\nabla_K C_{\mathrm{circle}}=-f b_h$. Averaging the four threshold resets in each active plant cancels cross terms and gives $b_\theta$; the density weights combine these boundary gradients across plants.

**A mixture weight that reverses a loss.** Suppose $b_h\ne0$, the background opposes the threshold gradient by $c=-\langle b_h,m_0\rangle>0$, and the actual training-band mean satisfies $\|b-b_h\|_F\le\epsilon<\|b_h\|_F$. All three quantities can be computed at the old controller. If
$$
\lambda>\frac{c}{c+\|b_h\|_F(\|b_h\|_F-\epsilon)},
$$
then $\langle b_h,m_1\rangle\ge-(1-\lambda)c+\lambda\|b_h\|_F(\|b_h\|_F-\epsilon)>0$. The population coverage slopes along the two unit gain movements are $f\langle b_h,u_i\rangle$. They have opposite signs. Differentiability therefore gives **target coverage above the parent's and background coverage below it for all sufficiently short positive steps**, including unequal lengths. This claim accommodates a nonzero band width and different training and evaluation grids through $\epsilon$. For matching population laws, the band mean is the density-weighted average of $b_h$ at levels in $[h-w,h+w]$ and tends to $b_h$ as $w\downarrow0$ away from critical levels. A coarse training grid can have an empty or unrepresentative band.

**Connection to the finite metric.** On a fixed finite grid with no atom at $h$, sufficiently small steps leave coverage constant. At an atom, a zero directional derivative can leave the sign to higher orders. For the specific equally spaced circle grid one can also transfer a *finite* population advantage. One plant's accepted angles form one interval modulo $\pi$, possibly empty, full, or a singleton. With $N$ even, there are $N/2$ distinct equally weighted angles modulo $\pi$. The count in a closed proper interval differs from its length fraction times $N/2$ by at most one, including endpoints. Averaging over plants gives $|C_N(K)-C_{\mathrm{circle}}(K)|\le 2/N$ uniformly in $K$. A two-policy population gap strictly above $4/N$ therefore gives a strict grid win. At $N=256$ per plant the sufficient gap is **1.5625 percentage points**. The finite-grid theorem in section 1 can certify smaller gaps directly.

For a computable comparison at specified steps, let $\Phi(S,h)$ denote the one-plant angular coverage from the arcsine formula, including values zero and one outside the eigenvalue interval (use the constant cost directly for $S=\ell I$). On arm $i$, linearize the cost matrix at $K$ to $S_{\theta i}^{\rm lin}=S_\theta(K)+\mathrm d S_\theta(K)[-v_i]$ and bound the matrix remainder in spectral norm by $d_{\theta i}$. The unit-reset cost lies between $x^\top S_{\theta i}^{\rm lin}x\pm d_{\theta i}$. Thus the computable difference
$$
\sum_\theta\pi_\theta\big[\Phi(S_{\theta 1}^{\rm lin},h-d_{\theta 1})-
\Phi(S_{\theta 0}^{\rm lin},h+d_{\theta 0})\big]>4/N
$$
suffices for grid superiority. A remainder $d_{\theta i}=O(r_i^2)$ exists by polynomiality. At a regular level the upper-cost and lower-cost angular coverages both have the true first derivative, since an $O(r_i^2)$ threshold shift has zero first derivative in the smooth arcsine formula. Thus the positive target slope also gives a positive continuous-law T2 bound for sufficiently short steps when using a plantwise quadratic remainder. On the finite grid, use the crossing test at the actual step.

## 4. Check against Figure 1(c)

I used every family in the original crossed-study manifest (200 per type, master seed 6180), the figure's fixed-$P$ arm with selector `erm_first`, and round one, when both arms start at the same gain. The training grid has 64 directions per plant and the reference grid 256. Of 800 families, 667 had a verified candidate in the study's common-certificate screen. Halts under the figure's selected rule count at the gain actually reached. The old-cost bounds use the recorded training-only steps for each arm. Actual coverages are independently recomputed from the saved reference trajectories. This is a retrospective diagnostic. [Figure provenance](../Evaluation_Guided_Domain_Randomization/midterm_assets/figure_provenance.json) · [Study design](../../docs/linear-crossed-study.md) · [Diagnostic script](../../scripts/t3_targeting_check.py)

| Plant family | Eligible / 200 | Better population slope per unit step / comparable | Target wins / ties / loses on grid | Wins that also beat parent | Wins over both certified by mass test | Mean target lead, pp |
|---|---:|---:|---:|---:|---:|---:|
| Same-shape | 200 | 167 / 200 | 31 / 153 / 16 | 31 | 0 | 0.057 |
| General | 129 | 117 / 123 | 73 / 41 / 15 | 71 | 13 | 2.374 |
| Rotated actuator | 142 | 132 / 140 | 84 / 24 / 34 | 80 | 12 | 1.689 |
| Mirrored | 196 | 178 / 194 | 115 / 41 / 40 | 83 | 8 | 1.503 |

The slope column uses the old **population** derivative evaluated in each actual unit direction, with a $10^{-10}$ strict-comparison tolerance. It requires two nonzero moves and a regular threshold. A larger slope can still be negative. The strict all-row theorem in section 1 did not fire on any of the 667 pairs with the bounds below. The mass test certified all 33 indicated wins as improvements over the parent too. It certified two wins for uniform in the reverse comparison and left 632 relative rankings unresolved. The table includes all ties and losses. A zero in the certificate column records the limits of the test.

For the bound, expand the finite-horizon cost matrix on the proposed segment $K+t\Delta_i$ as $S_\theta(t)=\sum_{k=0}^{2H}S_{\theta k}t^k$. With $G_t=A-B(K+t\Delta_i)$ and $W_t=Q+(K+t\Delta_i)^\top R(K+t\Delta_i)$, repeated coefficient multiplication in $S_{j+1}(t)=W_t+G_t^\top S_j(t)G_t$, $S_0=0$, uses the known model. At $t=1$ the scalar remainder is at most $\|x\|^2\sum_{k\ge2}\|S_{\theta k}\|_2$. This bounds each first-order prediction without using the endpoint trajectory. It costs more than direct endpoint evaluation in this known-model study. Its purpose here is to test the assumptions about margins and gradients. The script checks the stored input hashes and the interval against every measured endpoint. Its outward padding is a float64 diagnostic safeguard. The analytic theorem and examples supply the mathematical guarantees.

The same-shape result that follows exactly from the theory is conditional: if every training gradient is a positive multiple of one matrix, both nonzero directions coincide. At equal length, or along this common ray under a binding safety cap alone, the moves coincide. The study's same-shape generator samples triangular plants and does not impose this algebraic condition. Its observed small first-round mean and many ties are consistent with little benefit from turning. The larger first-round gaps on the other families coexist with real losses. Figure 1(c)'s 4.09-point third-round mean on mirrored families compares already different controllers. The one-round result cannot explain that accumulated lead.

To reproduce from the repository root (the second command reads the retained `artifacts/linear-crossed-study-v1`):

```sh
uv run python scripts/t3_targeting_examples.py
uv run python scripts/t3_targeting_check.py
```

## 5. Placement in the final project

Three parallel investigations informed the choice. The finite-grid proof supplied the turn identity and crossing window. The population proof supplied an explicit weight threshold and the circle-grid resolution limit. The independent LQR construction tested whether the actual safety and Armijo rules could realize both a win and a reversal. The archive check then tested how often the sufficient conditions held on the original experiment.

For the main text, follow the safe-descent counterexample with the net-coverage guarantee. State when the evaluator can select a targeted proposal with a guaranteed advantage over uniform. Use the turn identity and three-plant example to explain the mechanism, and the two-reset reversal to motivate the reachable-mass assumption. Report the first-order and signed-curvature results together. The population calculation and remainder proof fit in the supplement. Evaluation finds a cost band, the band changes training weights, and the next evaluation counts which conditions crossed. The stability certificate limits the feasible move. The gradient and margin conditions govern its performance consequences. The derivation covers known finite-horizon linear systems and one update. PPO and multi-round learning remain empirical here. [Quantitative comparison and selection rule](2026-11-18-t3-certificate-strength.md)

Chapter 3 provides the quadratic Lyapunov test behind the admissible step. Chapter 8, Proposition 8.3, gives a methodological parallel: a derivative and a curvature bound turn local information into a guarantee over a neighborhood. TaSIL applies this argument to imitation errors around expert states. Here the derivative is with respect to the feedback gain and the quantity being bounded is a thresholded cost. [Chapter 3](<../resources/ch3 Dynamics, Stability, and Basic Lyapunov Theory-1.pdf>) · [Chapter 8](<../resources/ch8 Taylor Series Imitation Learning.pdf>) · [Pfrommer et al., TaSIL](https://proceedings.neurips.cc/paper_files/paper/2022/hash/7f10c3d66c3b7863a9cda255dcac5bb7-Abstract-Conference.html)
