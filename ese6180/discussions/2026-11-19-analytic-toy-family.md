# An exactly solvable family for boundary targeting

**19 November 2026.** This note answers two questions. How do the 18 November results fit the storyline below? Can David's suggested toy family give an analytic coverage-optimal gain?

> **Storyline.** Under stated assumptions on known linear systems, training on conditions near the acceptance boundary (the $Q,R$ cost level set $J=h$) improves coverage more than uniform training does. The intended chain is
> $\nabla_K(\text{training-sample cost})\to\nabla_K(\text{mean cost on the boundary})\to\nabla_K C$.
> The second arrow is not obvious, because lowering a cost does not mean it crosses the threshold.

## Short answers

1. **Storyline.** The 18 November results make the middle arrow an identity at the population level: $\nabla_KC=-f\,b_h$. Here $b_h$ is the mean cost gradient at the threshold, weighted by cost density (`COV-POP`). The first arrow is exact algebra (`COV-MIX`, `COV-TURN`) plus one approximation assumption, $\|b-b_h\|_F\le\epsilon$. The worry that a lower cost need not cross the threshold is justified, but it belongs to a further arrow: from the slope to the change after a finite step on a finite grid. There the results are sufficient certificates rather than a theorem that targeting always wins. `COV-NET` with `COV-QUAD` certifies 182 of 265 observed joint wins. The two-reset reversal shows that no such theorem holds without assumptions. Every result is for one update from a common parent.
2. **David's idea.** Yes, provided the perturbations commute with the gain. Take $B=I$ and the infinite-horizon cost. A plant is then accepted exactly when its closed-loop pole lies in a disc of radius $\gamma(K)=\sqrt{1-W_K/h}<1$. This disc sits inside the stability disc and shrinks as control effort grows, which is the link between stabilizability and the $Q,R$ level set. For a scalar pole shift, the coverage-maximizing gain is $k^\star=\sqrt{h(h-q)/(r(r+h))}$, under a checkable condition on the lowest plant. In two worked examples, uniform training settles at a gain with 7.8 and 31.3 points less coverage. As the band narrows, the narrow-band fixed point approaches $k^\star$ (within $10^{-5}$ at half-width $0.01$). For a general spectral-norm ball of $\Delta A$, only two bounds remain: a stabilizability criterion and a two-sided bound on acceptance. A spectral-radius bound on $\Delta A$ controls neither stability nor cost.
3. **The main tension.** The symmetry that makes $K^\star$ analytic also makes all population gradients collinear. Targeting can then fix the *sign* of the update but cannot *turn* it. Most of Figure 1(c)'s gain comes from turning. Two decoupled, heterogeneous modes keep a closed form for each mode and restore the turn.

Labels follow the [11 November note](2026-11-11-t2-t3-coverage-bound-and-targeting.md). **Proposed** means derived here with the proof given. **Scratch check** means numbers from throwaway scripts run on 19 November. Those scripts are not in the repository, and the numbers must be redone as a declared check before they go into the report.

---

## 1. The 18 November results against the storyline

### 1.1 The chain has four arrows

Take a common parent $K$ and training band $|J_{H,K}(z)-h|\le w$. The notation follows the [result map](2026-11-18-t2-t3-result-map.md).

$$
m_1=(1-\lambda)m_0+\lambda b
\ \xrightarrow{\ \text{(a)}\ }\ b
\ \xrightarrow{\ \text{(b)}\ }\ b_h
\ \xrightarrow{\ \text{(c)}\ }\ \nabla_KC=-f\,b_h
\ \xrightarrow{\ \text{(d)}\ }\ C(K^+)-C(K).
$$

- **(a) From the training gradient to the band mean.** This arrow is exact. `COV-MIX` is linearity of the mean. `COV-TURN` holds at equal step length: any turn toward the band raises the band's first-order cost reduction by exactly $\frac{\|m_1\|_F+(1-\lambda)\|m_0\|_F}{2\lambda}\|u_1-u_0\|_F^2$. This is the storyline's first arrow. Its target is $b$, the mean over the *training* band at finite width, not the boundary itself.
- **(b) From the band mean to the threshold mean.** `COV-POP` assumes this ($\|b-b_h\|_F\le\epsilon$), and `COV-IDEAL` obtains it in the limit $w\downarrow0$ with matched laws. $b_h$ is not the plain boundary average. Plant $\theta$ gets weight $\pi_\theta f_\theta$ with $f_\theta=1/(\pi\sqrt{(h-\ell_-)(\ell_+-h)})$, so plants whose threshold lies near an eigenvalue of $P_H$ dominate. "Real average cost on the boundary" should mean this density-weighted average.
- **(c) From the boundary gradient to the coverage gradient.** This is an identity, not an approximation, for a continuous reference law and a regular threshold. It is proved for circle resets (`COV-POP`) and sketched in general with the coarea formula (`COV-LEVEL`). `COV-RAMP` is a shortcut when training and evaluation laws match: pure-band descent is *exactly* ascent on ramp-smoothed coverage for every $w$. So (b) and (c) hold exactly for the smoothed metric.
- **(d) From the slope to a finite change.** Here a lower cost may fail to cross the threshold. On a finite grid, small steps change nothing, so any claim needs a crossing at the actual step. The available tools are `COV-CROSS` (every condition), `COV-NET` (net mass, using intervals from `COV-TAIL` or `COV-QUAD`), the selection rule `COV-SELECT`, and the circle-to-grid transfer `COV-GRID`, which needs a gap above $4/N$.

The second arrow is therefore hard for a different reason than expected. To first order, lowering the correctly weighted boundary cost *is* raising coverage. The difficulty lies in two gaps. One is between the training band and the threshold. The other is between the first-order slope and a finite step on a finite grid.

### 1.2 What the archive says about each arrow

These are retrospective numbers from the [boundary-targeting note](2026-11-18-t3-boundary-targeting.md#4-check-against-figure-1c) and the [certificate-strength note](2026-11-18-t3-certificate-strength.md). They cover the first round of Figure 1(c), 667 eligible families; figures in parentheses are for the disjoint draws.

| Arrow | Evidence | Reading |
|---|---|---|
| (a) | 252 of 265 joint wins survive when both moves get the same length (228 of 238) | The win comes from the direction, not from a longer step |
| (a), (c) | The targeted population slope per unit step is larger in 594 of 657 comparable pairs | The first-order picture holds broadly |
| (d) | Target wins, ties and losses against uniform: 303, 259 and 105; 265 joint wins | Targeting usually helps, but not always |
| (d) | `COV-NET` with `COV-QUAD` certifies 182 of 265 joint wins (160 of 238). The all-condition `COV-CROSS` can certify at most 7, even with exact endpoint costs | The right finite-step quantity is net mass. 197 joint wins lose at least one condition |
| (d) | `COV-SELECT` guarantees a mean of at least 1.085 points over uniform; the realized mean is 1.282 | A selection rule has a guarantee for each family |
| Counterexamples | The two-reset reversal; same-shape families (+0.057 points, mostly ties) | Targeting does not always win, and without a turn it gains nothing |

### 1.3 What the storyline still lacks

1. **The theorem is conditional.** The reversal example rules out "targeting always beats uniform". The defensible form is "targeting beats uniform whenever a checkable condition holds". The recurring condition is **boundary–bulk conflict**: the uniform direction is misaligned with $b_h$. In the strongest case $\langle b_h,m_0\rangle_F<0$, and `COV-POP` then requires a weight $\lambda>c/(c+\|b_h\|_F(\|b_h\|_F-\epsilon))$.
2. **There is only one update.** The 4.09-point third-round lead on mirrored families compares controllers that already differ. Nothing yet explains how gains accumulate.
3. **There is no reference optimum.** We can say targeting raises coverage more than uniform, but not how far either is from the best attainable coverage.
4. **Finite families and grids make (b) and (d) fragile.** The grid resolution is $4/N$, and bands can be empty or unrepresentative.

David's toy addresses items 2–4 directly. It also makes item 1 concrete: the conflict set becomes an explicit interval.

---

## 2. Can a toy family give an analytic coverage optimum?

### 2.1 What a closed form needs

Coverage is the probability, over plants and resets, of a sublevel set of $x^\top P(K,\theta)x$. A closed-form maximizer needs two things. First, the acceptance set must have simple geometry in plant space. Second, the plant law must give that set an explicit mass. The first holds when the closed loop is normal and the stage weight is a multiple of the identity, because $P$ then depends on the closed loop only through its singular values. With $B=I$ the gain sets the closed loop directly: $G=A_c+\Delta-K$. The statements below use the infinite-horizon cost $P_\infty=\sum_{t\ge0}(G^t)^\top W_KG^t$, where $W_K=Q+K^\top RK$, because it links acceptance to stability. §2.8 returns to finite $H$.

### 2.2 `TOY-STAB`: when a norm ball has a common stabilizer (proposed)

**Lemma.** Let $B=I$ and $\mathcal A=\{A_c+\Delta:\|\Delta\|_2\le\bar\delta\}$. For every gain $K$,

$$
\max_{\|\Delta\|_2\le\bar\delta}\rho(A_c+\Delta-K)\ \ge\ \bar\delta,
$$

with equality at $K=A_c$. Hence a common stabilizing gain exists if and only if $\bar\delta<1$. The gain $K=A_c$, deadbeat on the centre plant, minimizes the worst-case spectral radius.

*Proof.* Put $F=A_c-K$ and let $\mu=\alpha+i\beta$ be an eigenvalue of $F$. Both $\pm\bar\delta I$ lie in the ball, and $F\pm\bar\delta I$ has eigenvalue $\mu\pm\bar\delta$. Since $|\mu\pm\bar\delta|^2=|\mu|^2+\bar\delta^2\pm2\alpha\bar\delta$, choosing the sign of $\alpha$ gives at least $|\mu|^2+\bar\delta^2\ge\bar\delta^2$. At $K=A_c$ the loop is $\Delta$, and $\rho(\Delta)\le\|\Delta\|_2\le\bar\delta$. ∎

**Why a spectral-radius bound on $\Delta A$ is not enough.** The set $\{\rho(\Delta)\le\bar\delta\}$ contains $\Delta=\begin{pmatrix}0&d\\0&0\end{pmatrix}$ for every $d$. At $K=A_c$ the loop is stable, but the cost from $e_2$ is $W_{22}+d^2W_{11}$, which is unbounded in $d$. Away from $K=A_c$, stability also fails: with $F=\begin{pmatrix}0&c\\0&0\end{pmatrix}$ and $\Delta=\begin{pmatrix}0&0\\d&0\end{pmatrix}$, the eigenvalues of $F+\Delta$ are $\pm\sqrt{cd}$. Bound the spectral norm instead, or restrict $\Delta$ to a commuting class in which the two bounds agree (§2.6).

### 2.3 `TOY-LEVEL`: the cost level set is a shrunken stability region (proposed)

Call a plant *fully accepted* by $K$ if $J_\infty(x)\le h\|x\|^2$ for every reset, that is, $\lambda_{\max}(P_\infty)\le h$. With $G=A-K$ and $W=W_K\succ0$,

$$
\|G\|_2^2\le1-\frac{\lambda_{\max}(W)}h
\ \Longrightarrow\ \text{fully accepted}
\ \Longrightarrow\ \rho(G)^2\le1-\frac{\lambda_{\min}(W)}h .
$$

If $G$ is normal and $W=wI$, then $P_\infty=w(I-G^\top G)^{-1}$ and all three conditions coincide. The plant is then fully accepted if and only if $\|G\|_2\le\gamma(K):=\sqrt{1-w/h}$.

*Proof.* For the first implication, $x^\top P_\infty x\le\lambda_{\max}(W)\sum_t\|G\|_2^{2t}\|x\|^2$. For the second, take $Gv=\mu v$. Because $G$ and $W$ are real, $J_\infty(\operatorname{Re}v)+J_\infty(\operatorname{Im}v)=\sum_t(G^tv)^*W(G^tv)$. If $|\mu|\ge1$ this sum is infinite, so one of the two resets is rejected. Otherwise it equals $v^*Wv/(1-|\mu|^2)\ge\lambda_{\min}(W)\|v\|^2/(1-|\mu|^2)$, and full acceptance bounds it by $h\|v\|^2$. In the normal case, $(G^t)^\top G^t=(G^\top G)^t$. ∎

Scratch check: neither implication failed in 11,412 random cases. Each case used a stable, non-normal $3\times3$ closed loop, a random gain, and one of the thresholds $h\in\{3,6,12\}$.

**Reading.** Stability requires the closed-loop poles to lie inside the unit disc. Acceptance at threshold $h$ requires a contraction margin: the poles must lie within radius $\gamma(K)<1$, and that radius *shrinks with control effort* through $W_K$. In the commuting case, $\gamma\to1$ as $h\to\infty$ and coverage tends to the probability of stabilization. At finite $h$, the most robustly stabilizing gain and the coverage-optimal gain differ, because centring the loop costs effort and effort shrinks the acceptance disc. This is the requested relation between stabilizability and the $Q,R$ cost level set.

### 2.4 `TOY-OPT`: a scalar pole shift with a closed-form optimum (proposed)

Take $n=m=1$ and $B=1$. The plant pole is $\alpha=a+\delta$, with $a>0$ and $\delta$ having density $p$ on $[-\bar\delta,\bar\delta]$. Take weights $q,r>0$, a threshold $h>q$, a reset with $|x_0|=1$, and $H=\infty$. With $W_k=q+rk^2$ and $|\alpha-k|<1$,

$$
J(k,\alpha)=\frac{W_k}{1-(\alpha-k)^2},\qquad
\text{accept}\iff\alpha\in[\alpha_-(k),\alpha_+(k)]=[k-\gamma(k),\,k+\gamma(k)],\qquad
\gamma(k)=\sqrt{1-W_k/h},
$$

for $|k|\le k_{\max}=\sqrt{(h-q)/r}$. Nothing is accepted for larger $|k|$. Coverage is $C(k)=\Pr\{\alpha_-(k)\le\alpha\le\alpha_+(k)\}$.

**Proposition.** Let

$$
k^\star=\sqrt{\frac{h(h-q)}{r(r+h)}},\qquad
\alpha_+^\star=\alpha_+(k^\star)=\sqrt{\frac{(h-q)(h+r)}{hr}},\qquad
\gamma(k^\star)=\frac{rk^\star}{h}.
$$

1. The upper acceptance edge $\alpha_+$ is strictly concave on $[-k_{\max},k_{\max}]$, with unique maximizer $k^\star$.
2. Suppose no plant lies below the lower acceptance edge at $k^\star$, that is, $k^\star(1-r/h)\le a-\bar\delta$. Then $k^\star$ maximizes coverage and $C(k^\star)=\Pr\{\alpha\le\alpha_+^\star\}$. If also $\alpha_+^\star<a+\bar\delta$ and $p>0$ just to the left of $\alpha_+^\star$, the maximizer is unique.

*Proof.* (1) $\gamma$ is the square root of a strictly concave quadratic, so it is strictly concave. Its derivative gives $\alpha_+'=1-rk/(h\gamma)$, which vanishes if and only if $h\gamma=rk$. Squaring gives $k^\star$. (2) For every $k$,
$C(k)\le\Pr\{\alpha\le\alpha_+(k)\}\le\Pr\{\alpha\le\alpha_+^\star\}=C(k^\star)$.
The last equality holds because no plant lies below $\alpha_-(k^\star)$. For $k\ne k^\star$, $\alpha_+(k)<\alpha_+^\star$, and positive density just below $\alpha_+^\star$ makes the second inequality strict. ∎

**Reading.** Under the lower-edge condition, every rejected plant lies on the unstable side. The coverage-optimal gain is the one that accepts the most unstable plant possible. $k^\star$ depends only on $(q,r,h)$, not on $a$, $\bar\delta$ or the shape of $p$. Three gains are now distinct and explicit.

- The **centring** gain $k=a$ minimizes the worst closed-loop pole, $|a-k|+\bar\delta$ (`TOY-STAB`).
- The **coverage** gain is $k^\star$.
- The **mean-cost** gain $k_{\rm ERM}$ is the root of the derivative of $\mathbb EJ$. For uniform $p$, when $|a\pm\bar\delta-k|<1$, $\ \mathbb EJ(k)=W_k\,[\operatorname{artanh}(a+\bar\delta-k)-\operatorname{artanh}(a-\bar\delta-k)]/(2\bar\delta)$. Otherwise $\mathbb EJ(k)$ is infinite.

$\mathbb EJ$ is finite for some $k$ if and only if $\bar\delta<1$, which is `TOY-STAB`'s condition. Stabilizability of the family is what makes uniform training on the infinite-horizon cost well defined. Coverage measures acceptance.

**The family must be hard but stabilizable.** Full coverage is attainable if and only if $\max_k[\gamma(k)-|k-a|]\ge\bar\delta$. In that case the maximizers form an interval, and there is no single optimum. Choose $\max_k[\gamma(k)-|k-a|]<\bar\delta<1$.

**Two worked examples (scratch check).** Take $q=r=1$ and $h=4$. Then $k^\star=1.5492$, $\alpha_+^\star=1.9365$ and $\alpha_-(k^\star)=1.1619$.

- **Case A:** $a=1.6$ and $\bar\delta=0.4$. The plants lie on $[1.2,2.0]$ and are all open-loop unstable. The common stabilizers are $k\in(1.0,2.2)$. The hardness margin is $0.337<0.4$.
- **Case B:** $a=1.85$ and $\bar\delta=0.65$. The plants lie on $[1.2,2.5]$, and the common stabilizers are $k\in(1.5,2.2)$. The hardness margin is $0.087<0.65$.

| Gain | Case A: $k$ | $C$ | $\mathbb EJ$ | Case B: $k$ | $C$ | $\mathbb EJ$ |
|---|---:|---:|---:|---:|---:|---:|
| Centring, $k=a$ | 1.600 | 0.829 | 3.771 | 1.850 | 0.000 | 5.275 |
| Mean cost, $k_{\rm ERM}$ | 1.303 | 0.842 | 3.254 | 1.700 | 0.254 | 4.931 |
| Coverage, $k^\star$ | 1.549 | **0.921** | 3.614 | 1.549 | **0.567** | 5.766 |

Both cases satisfy the lower-edge condition, since $1.1619\le1.2$. A grid search over $k$ reproduces $k^\star$ to within $3\times10^{-6}$. In Case B, effort alone rejects every plant at $k=a$, since $W_a=4.42>h$.

The mean cost errs in *both* directions. In Case A the effort term dominates, and uniform training under-actuates ($k_{\rm ERM}<k^\star$). In Case B, plants near $\alpha=2.5$ dominate the mean through $1/(1-g^2)$, although no admissible gain can accept them. Uniform training over-actuates to stabilize them ($k_{\rm ERM}>k^\star$). Case B is a clean instance of the bulk pulling against the boundary.

### 2.5 `TOY-CONFLICT` and `TOY-FIX`: where the two trainings disagree and where they end (proposed; scratch check)

**With one gain dimension, targeting can only fix the sign.** Suppose the gain is one-dimensional and training uses the same continuous law as evaluation. Then `COV-LEVEL` says the narrow-band mean has the sign of $-C'(k)$ at every regular $k$. Compare the two moves at equal step length $s$. To first order, the narrow-band move changes coverage by $s|C'(k)|$ and the uniform move by $-s\operatorname{sign}(m_0)\,C'(k)$. Targeting is never worse to first order. It is strictly better exactly on the **conflict set** $\{k:m_0(k)C'(k)>0\}$, where the uniform move lowers coverage. In one dimension, targeting cannot turn the update. It can only fix its sign.

**In the toy, the conflict set is an explicit interval.** Differentiating $J(k,\alpha_+(k))=h$ in $k$ gives $\partial_kJ=-\partial_\alpha J\,\alpha_+'(k)$ at the upper edge, with $\partial_\alpha J>0$. So for $k<k^\star$ every near-threshold plant needs a larger gain, and for $k>k^\star$ a smaller one. In both cases $\mathbb EJ$ is strictly convex on the stabilizing interval (scratch check), so $m_0$ changes sign only at $k_{\rm ERM}$. The conflict interval is $(k_{\rm ERM},k^\star)=(1.303,1.549)$ in Case A and $(k^\star,k_{\rm ERM})=(1.549,1.700)$ in Case B.

**Arrow (d) becomes exact.** Take uniform $p$. While the lower edge stays below the support and $\alpha_+(k)$ lies inside it, $C(k)=(\alpha_+(k)-a+\bar\delta)/(2\bar\delta)$. In Case A, take a parent $k\in(k_{\rm ERM},k^\star)$ and a step $0<s\le k^\star-k$. The targeted move to $k+s$ changes coverage by $[\alpha_+(k+s)-\alpha_+(k)]/(2\bar\delta)>0$. The uniform move to $k-s$ changes it by $[\alpha_+(k-s)-\alpha_+(k)]/(2\bar\delta)<0$, clipped so that coverage stays nonnegative. This compares one finite step exactly, with no curvature bound or certificate.

**Where repeated training ends (Case A).** Each scheme settles at a zero of its own direction. The fixed points below are the roots of each direction, computed with band half-width $w=0.02$ and with training law equal to evaluation law.

| Training | Fixed point | Coverage |
|---|---:|---:|
| Uniform ($\lambda=0$) | $k_{\rm ERM}=1.303$ | 0.842 |
| Mixture, $\lambda=0.25$ | 1.359 | 0.870 |
| Mixture, $\lambda=0.5$ | 1.423 | 0.896 |
| Mixture, $\lambda=0.75$ | 1.488 | 0.914 |
| Mixture, $\lambda=0.9$ | 1.525 | 0.920 |
| Pure band | $k_w\to k^\star=1.549$ | 0.921 |

For the pure band, $k^\star-k_w$ is $4.2\times10^{-2}$, $1.1\times10^{-2}$, $1.2\times10^{-3}$, $3\times10^{-4}$, $5\times10^{-5}$ and $1\times10^{-5}$ at $w=0.4$, $0.2$, $0.1$, $0.05$, $0.02$ and $0.01$. This is the `COV-RAMP` bias: the pure band ascends ramp-smoothed coverage, whose maximizer approaches $k^\star$ as $w\downarrow0$. Separate runs took 400 rounds of equal-length steps of 0.01, recomputing a band of half-width $0.2$ at each parent. Starting from $k=1.2$, $1.55$ and $1.75$, every scheme ended within 0.01 of its fixed point.

**Reading.** Uniform training converges to a controller with 7.8 points less coverage than the analytic optimum in Case A. In Case B the gap between the two fixed points is 31.3 points; the training dynamics were not run for Case B. In Case A, raising $\lambda$ moves the fixed point monotonically toward $k^\star$. This monotonicity is observed, not proved. The gap is a *fixed-point* statement and the project's first claim about more than one round. It holds in exact arithmetic for the toy.

### 2.6 `TOY-ROT`: David's 2×2 version with scaled rotations (proposed)

Identify $c=\alpha+i\beta\in\mathbb C$ with $M(c)=\alpha I+\beta J$, where $J=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$. These matrices commute, $M(c)M(c')=M(cc')$, and $M(c)^\top M(c)=|c|^2I$.

Take $B=I$ and plants $A=M(z)$ with random $z=a_c+\delta e^{i\phi}$. Then $\Delta A=\delta R_\phi$, where $R_\phi$ is the rotation by $\phi$, and $\|\Delta A\|_2=\rho(\Delta A)=|\delta|$. In this class David's spectral-radius bound means something. Take $Q=qI$, $R=rI$ and gains $K=M(\kappa)$. Then $G=M(z-\kappa)$ is normal and $W=(q+r|\kappa|^2)I$, so `TOY-LEVEL` gives

$$
P_\infty=\frac{q+r|\kappa|^2}{1-|z-\kappa|^2}\,I,\qquad
\text{accept}\iff|z-\kappa|\le\gamma(|\kappa|)=\sqrt{1-\frac{q+r|\kappa|^2}{h}} .
$$

The cost is the same for every reset on the circle. A plant is accepted if and only if its open-loop pole lies in a disc centred at the gain. That disc is concentric with the stability disc $|z-\kappa|<1$ and lies inside it. Scratch check: the formula matches a discrete Lyapunov solve to within $2\times10^{-11}$.

- **The problem reduces to the scalar case.** Suppose the law of $z$ has a density that is radially nonincreasing about some $c$, such as a uniform disc or a Gaussian. Then some maximizer lies on the segment $[0,c]$. Projecting $\kappa$ onto the line through $0$ and $c$ does not increase $|\kappa|$, so the acceptance disc does not shrink. It does not increase $|\kappa-c|$ either. For such laws, a disc of fixed radius loses mass as its centre moves away from $c$ (Anderson's inequality). On that line, the segment's endpoints dominate the points beyond them for the same two reasons. Along the segment the problem is `TOY-OPT` with a two-dimensional plant density.
- **Training stays in the family.** Rotations commute with every plant and gain in the family, and $J(UKU^\top,Ux)=J(K,x)$ for every rotation $U$. Average over a rotation-invariant reset law. The averaged gradient at $M(\kappa)$ then commutes with every rotation, so it has the form $M(\cdot)$. Single-reset gradients do not have this form. Scratch check: the commutator with $J$ is 0.98 for one reset and $3\times10^{-12}$ for the mean over 64 angles. Because the cost does not depend on the reset, the band selects whole plants and keeps the symmetry.

### 2.7 Symmetry against the turn, and `TOY-MODES` (proposed)

The symmetry that yields an analytic optimum also forces collinearity. On the symmetry axis, every symmetric training law has its mean gradient along that axis. The axis is the segment in §2.6 and the whole gain line in §2.4. This is the same-shape regime. There `COV-TURN` predicts no turn, and Figure 1(c) shows a mean of +0.057 points with mostly ties. The toy therefore isolates the **sign** mechanism: on the conflict set, uniform training pushes the wrong way. Most of Figure 1(c)'s first-round gain comes from the **turn** instead. Decoupling two heterogeneous modes keeps a closed form and restores the turn.

Take $A=\operatorname{diag}(a_1+\delta_1,a_2+\delta_2)$, $B=I$, diagonal $Q$ and $R$, and resets $\pm e_1,\pm e_2$ with equal mass. Conjugation by $D=\operatorname{diag}(1,-1)$ fixes the plants, the weights and the reset set, and it flips the signs of the off-diagonal gain entries. Each condition's cost is therefore even in those entries, and its gradient at a diagonal $K$ is diagonal. Scratch check: the off-diagonal partial derivatives are exactly zero. Training that starts at a diagonal gain stays diagonal, and

$$
C(K)=\tfrac12\big[C_1(k_1)+C_2(k_2)\big],\qquad
\mathbb EJ=\tfrac12\big[\mathbb EJ_1(k_1)+\mathbb EJ_2(k_2)\big],
$$

where each term is a copy of `TOY-OPT`. $K^\star$ follows one mode at a time. A deterministic mode that is fully accepted has an interval of optimal gains.

Make mode 2 deterministic, comfortably accepted, and far from its own cost minimizer, so that its mean-cost gradient is large. This is the role of plant 3 in the [three-plant example](2026-11-18-t3-boundary-targeting.md#2-three-plants-where-targeting-buys-one-additional-success). Uniform training spends much of its step on mode 2, where no coverage is at stake. The band contains only mode-1 conditions, so targeting turns the step onto mode 1. The gradients live in $\mathbb R^2$, so both `COV-TURN` and the `COV-POP` weight threshold apply, and $K^\star$ serves as the reference.

With circle resets instead, $J=c_1\cos^2\varphi+c_2\sin^2\varphi$. The modes then couple through `COV-POP`'s arcsine formula with a continuous plant law, and $K^\star$ needs a two-dimensional root solve.

### 2.8 Pitfalls

1. **The constraint on $\Delta A$.** Use a spectral-norm bound or a commuting class, not a spectral-radius bound (§2.2).
2. **Hard but stabilizable.** The family needs $\max_k[\gamma(k)-|k-a|]<\bar\delta<1$. If the left inequality fails, the family is too easy and the optimum is an interval. If the right one fails, the mean cost is infinite for every gain.
3. **Kinks.** With uniform $p$, coverage has a kink wherever an acceptance edge meets a support edge. In Case A this happens at $k_0=1.568$, where the lower edge reaches $1.2$. `COV-LEVEL`'s regularity assumption fails at a kink, but $k^\star$ sits at a smooth point. A smooth untruncated density removes kinks but puts positive density at the lower edge. The first-order condition then becomes $p(\alpha_+)\alpha_+'=p(\alpha_-)\alpha_-'$, and $k^\star$ is only approximate. A truncated law whose support starts above $\alpha_-(k^\star)$ keeps the closed form.
4. **Finite horizon.** $S_H(g)=\sum_{t<H}g^{2t}$ increases in $|g|$. Acceptance is therefore still $|\alpha-k|\le\gamma_H(k)$, where $S_H(\gamma_H)=h/W_k$. The proof of part 2 of `TOY-OPT` carries over with $\alpha_+=k+\gamma_H$. Scratch check for $q=r=1$ and $h=4$: the maximizer of $\alpha_+$ is $1.5485$, $1.5493$ and $1.5493$ for $H=5$, $10$ and $50$, and $\alpha_+$ is concave on the grid. So the closed form is accurate at the study's horizons. However, finite-horizon acceptance no longer implies stability once $h\ge HW_k$, because then $\gamma_H\ge1$. At $H=2$ the maximizer moves to $k=1$ with $\gamma_2=1$, which accepts a marginally stable loop. To keep the stability link, require $h<Hq$.
5. **Safety guard.** With $B=I$ and $P=I$, the verified margin of a scalar plant is $1-g^2$. The retention set must contain only plants that the parent stabilizes. The guard limits step length but does not move the fixed points of small-step training.
6. **Matched laws.** The clean statements use the same continuous law for training and evaluation. A finite training grid brings back arrow (b) and `COV-GRID`.
7. **Scope.** The results cover known linear models in one family class. Nothing transfers to PPO.

---

## 3. Recommendation

- **Add the toy as a theory subsection after `COV-POP`.** In the toy, arrows (b)–(d) are exact, because the law is continuous and coverage after a finite step has a formula. The toy also supplies what the report lacks: a ground-truth optimum $K^\star$ and the fixed-point gap. This fits the report's emphasis on theory.
- **A possible report statement.** *Proposition (an exactly solvable family).* Take the scalar pole-shift family with $B=1$, $H=\infty$ and the lower-edge condition.
  1. $k^\star$ is the closed-form coverage maximizer.
  2. On the interval between $k_{\rm ERM}$ and $k^\star$, every equal-length uniform step loses coverage and every narrow-band step gains it, exactly and at finite step.
  3. Small-step uniform training can stop only at $k_{\rm ERM}$, while narrow-band training stops at $k_w\to k^\star$.

  Part 3 needs a short argument that small-step descent converges to the unique zero of a one-dimensional function, which is elementary.
- **Use `TOY-MODES` for the turn,** and `TOY-ROT` to answer David's "identity $B$, $A_{\rm center}$, bounded $\Delta A$" literally.
- **For a general norm ball,** report only `TOY-STAB` and the two `TOY-LEVEL` bounds. State that an exact optimum is specific to commuting families.

**Questions for David**

1. Is a commuting family (scalar shift, scaled rotations or decoupled modes) acceptable? Or does he want a non-commuting $\Delta A$, for which only bounds are available?
2. Should the toy use the infinite horizon, with finite $H$ as a remark, or the study's finite $H$ throughout?
3. Is a fixed-point claim about many rounds in scope, given that the main results concern one update?

**Next steps**

1. Write the `TOY-OPT` and `TOY-CONFLICT` proofs into the report.
2. Turn the scratch checks into a declared script with fixed parameters.
3. Build a quantitative `TOY-MODES` example in which the uniform direction is diluted and targeting's turn wins at equal length.
