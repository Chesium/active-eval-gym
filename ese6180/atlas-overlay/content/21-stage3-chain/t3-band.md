+++
summary = "Coverage is the average of a step function, which has no useful gradient on a finite law. Replace the step by a ramp whose sloped part is exactly the band: band descent is then exact steepest ascent of a ramp-smoothed coverage, for every band width. When training on the reference law, the band mean gradient is a density-weighted average of the level means across the band, so it lies within the largest level deviation of the threshold mean. On any other training law the gap is named: the band error."
prereqs = ["t3-arms", "t3-edge", "tool-probability", "tool-arrows"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: the notation for one update and Lemma stage3_band (band training ascends a smoothed coverage) with its proof sketch; the band error", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, paragraph 'Notation for one update', Lemma stage3_band (i)–(ii) and its proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Stage 2 report draft: the boundary band and the frozen finite-sum objective on the condition grid", kind = "personal note", locator = "02_problem_formulation.tex, Definition stage2_training_law (sha256 45851d96)", review = "pending" },
  { text = "Theorem-chain note: T3 (COV-RAMP, proved), L4 (the band mean averages threshold means over nearby levels, proved here for Euclidean densities and finite plant sets under [Matched] and [Regular]) and the bridge assumption [Band≈Threshold]", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, §4, T3, L4 and [Band≈Threshold] (sha256 e6920e03); 2026-11-11 note §3.4 (sha256 6b98561f)", review = "pending" },
  { text = "Q&A: is the intuition that boundary samples give gradients aligned with coverage? (the exact ramp version and its qualifications)", kind = "personal note", locator = "discussions/q_and_a.md, 'Is the intuition behind \"train near the boundary\" …?' (sha256 548640be)", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): (i) correct with wording fixes (F6: the band edges carry no mass, and domination comes from the bounded band); (ii) correct with an added hypothesis: the band, q_tar and F_q for a general law with E‖x‖² < ∞ (F3), f_J(h) > 0 for the threshold mean (F2), w ≤ h/3 for the density-weighted representation (F7)", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.3, §2.4, F2, F3, F6, F7, traps T2, T10, T11, T14; audit/checks/a/check3_band_i.py, check4_band_ii.py", review = "pending" },
]
+++

## Textbook

### The question {#question}

[[t3-turn]] showed that, at equal step length, the targeted direction lowers the **band's** mean cost at least as fast as the background direction. The band's mean cost is a training quantity. Stage 3 is about coverage, and [[t3-edge]] showed that coverage moves only through the conditions exactly at the threshold: $\nabla C(K)=-f_J(h)\,\bar g_h$. (The optional branch [[t3-edge-parameter]] is not needed here.) Two questions connect the two:

1. Is lowering the band's mean cost the same as raising **some** kind of coverage, exactly and not only approximately?
2. How far is the band mean gradient $b$ from the threshold mean $\bar g_h$ that drives the true coverage?

Lemma `stage3_band` answers both. **(i)** The band's steepest-descent direction is exactly the steepest-ascent direction of a **ramp-smoothed coverage** of the training law, for every band width $w$. **(ii)** When training draws from the reference law itself, $b$ is a weighted average of the mean gradients of the cost levels in the band, so it lies within the largest of their distances to $\bar g_h$, and it tends to $\bar g_h$ as the band narrows. When training uses any other law, such as a finite grid, the distance $\epsilon_B=\|b-\bar g_h\|$ gets a name, the **band error**, and the next station must carry it.

### The objects, recalled {#setting}

Inner products and lengths of gain-shaped matrices are Frobenius ([[tool-arrows]]). In E1 the gain is a row $K=[k_1\ \ k_2]$, so every gradient is an arrow in the plane.

- **Conditions and costs** ([[t3-setting]]). A condition is $z=(\theta,x)$; its cost at a gain $\widetilde K$ is $J_{\widetilde K}(z)=x^\top P_H(\widetilde K,\theta)\,x$, and its cost gradient at the parent $K$ is $g_z=\nabla_KJ_K(z)$. The plant set $\Theta$ is compact, $A(\theta)$ and $B(\theta)$ are continuous, and $P_H(K,\theta)\succ0$ for every plant.
- **Coverage of a law.** For a probability law $\pi$ of conditions (the walkthrough writes $\pi$ for a generic law, as [[t3-turn]] and [[t3-edge]] do, where the report writes $\nu$), the coverage of $\pi$ is $\pi\{J_{\widetilde K}\le h\}=\mathbb E_\pi\big[\mathbf 1\{h-J_{\widetilde K}(z)\ge0\}\big]$. For the reference law $\mu$ it is the coverage $C$ of [[t3-acceptance]]; for the training grid it is the grid coverage of [[t3-arms]].
- **The band and the band law** ([[t3-arms]]). The band is $\mathcal B=\{z:|J_K(z)-h|\le w\}$, fixed at $K$. On a grid it is a set of grid conditions; for a law on all of condition space it is a region, for each plant the ring of starts between the ellipses $J=h-w$ and $J=h+w$ (audit F3). If $q_{\rm base}(\mathcal B)>0$, the band law is $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$ and the band mean gradient is
$$b=\mathbb E_{q_{\rm tar}}[g_z]=\frac{\mathbb E_{q_{\rm base}}[\mathbf 1_{\mathcal B}\,g_z]}{q_{\rm base}(\mathcal B)} .$$
- **Rays** ([[tool-polar]], [[t3-edge]]). A start is $x=\varsigma\hat x$, a radius times a direction. On the ray of the plant $\theta$ and direction $\hat x$, the cost is $\varsigma^2\hat J$, with the unit cost $\hat J=\hat J_\theta(\hat x)>0$ and its gradient $\hat g=\nabla_K\hat J$; the radius has the density $f$ near the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$; and $\langle\cdot\rangle$ averages over plants and directions.
- **Levels** ([[t3-edge]] with $h$ replaced by a level $\tau$). On a ray the start of cost exactly $\tau$ has radius $\varsigma_\tau=\sqrt{\tau/\hat J}=\bar\varsigma\sqrt{\tau/h}$. The **density of the cost** at $\tau$ and the **level mean** $\bar g_\tau$ are
$$\begin{aligned}f_J(\tau)&=\Big\langle\frac{f(\varsigma_\tau)\,\varsigma_\tau}{2\tau}\Big\rangle,\\ f_J(\tau)\,\bar g_\tau&=\Big\langle\frac{f(\varsigma_\tau)\,\varsigma_\tau^{\,3}\,\hat g}{2\tau}\Big\rangle .\end{aligned}$$
$\bar g_\tau$ is the mean cost gradient of the conditions whose cost is exactly $\tau$, read as a ratio of two densities, never as $0/0$ (audit F9). It is defined where $f_J(\tau)>0$; the threshold mean $\bar g_h$ needs $f_J(h)>0$ (audit F2).
- **E1** ([[t3-arms]]). $h=10.161$, $w=0.1\,h=1.016$; the band holds $6$ of the $54$ grid conditions, $q_{\rm base}(\mathcal B)=1/9$, and $b=[1.1792\ \ {-0.6956}]$. Under the reference law, $f_J(h)=0.03234$ and $\bar g_h=[1.1308\ \ {-0.2855}]$.

### Why the statement looks like this {#why}

**Goal.** Connect "lower the band's mean cost", which training can do, with coverage, which is what we want.

**Obstacle: coverage is the mean of a step function.** Write $\mathbf 1\{t\ge0\}$ for the step: $1$ for $t\ge0$, $0$ for $t<0$. A condition is accepted exactly when $\mathbf 1\{h-J\ge0\}=1$, so the coverage of a law $\pi$ is $\mathbb E_\pi[\mathbf 1\{h-J_{\widetilde K}(z)\ge0\}]$. On a finite law, such as the training grid, each term is constant in the gain until its cost crosses $h$, and then jumps. So the grid coverage is **piecewise constant**: its gradient is $0$ wherever it exists. In E1, $41$ of the $54$ grid conditions are accepted at $K$, and the grid coverage stays exactly $41/54$ for all nearby gains (the dashed staircase in \ref{fig-ramp}). There is nothing for a gradient step to climb. [[tool-integrals]] shows the same failure on a one-line example: differentiating an indicator inside an average gives $0$.

**Move (i): replace the step by a ramp whose slope is the band.** Define the ramp of half-width $w$,
$$\psi_w(t)=\min\Big\{1,\ \max\Big\{0,\ \frac{t+w}{2w}\Big\}\Big\}, \label{ramp}$$
which is $0$ for $t\le-w$, climbs in a straight line to $1$ at $t=w$, and stays $1$. Two choices fix it:

- **Where it slopes.** It slopes exactly where $|t|<w$. With $t=h-J$, that is $|J-h|<w$: the band. The ramp is **built** so that its sloped part is the band.
- **How steeply.** It must climb from $0$ to $1$ over a width $2w$, so its slope there is $\psi_w'=1/(2w)$.

Put the ramp in place of the step, and define the **smoothed coverage** of a law $\pi$,
$$C^\pi_w(\widetilde K)=\mathbb E_\pi\big[\psi_w\big(h-J_{\widetilde K}(z)\big)\big] .$$
For one condition, the chain rule ([[tool-matrix-gradient]], "the straight part of a ramp") gives
$$\begin{aligned}\nabla_K\,\psi_w\big(h-J_K(z)\big)&=-\psi_w'\big(h-J_K(z)\big)\,g_z\\&=\begin{cases}-g_z/(2w), & z\text{ inside the band},\\ 0, & z\text{ outside the band}.\end{cases}\end{aligned}$$
The minus sign is the inner function $h-J$. Averaging with the fixed weights of $\pi$ (linearity) and then conditioning on the band ([[tool-probability]]),
$$\begin{aligned}\nabla C^\pi_w(K)&=-\frac1{2w}\,\mathbb E_\pi[\mathbf 1_{\mathcal B}\,g_z]\\&=-\frac{\pi(\mathcal B)}{2w}\,\mathbb E_\pi[g_z\mid\mathcal B] .\end{aligned} \label{ramp-gradient}$$
For the training law, $\mathbb E_{q_{\rm base}}[g_z\mid\mathcal B]=b$, so
$$-b=\frac{2w}{q_{\rm base}(\mathcal B)}\,\nabla C^{q_{\rm base}}_w(K) .$$
The band's steepest-descent direction $-b/\|b\|$ **is** the steepest-ascent direction of $C^{q_{\rm base}}_w$. This is exact for every $w>0$, not a limit, because the ramp was chosen with the band as its slope. The chain rule fails only at the two kinks $t=\pm w$, that is, for conditions exactly on the band's edges $|J-h|=w$; hence the hypothesis that the edges carry no mass.

**What falls out: the shape "mass per unit cost × mean gradient".** In \ref{ramp-gradient}, $\pi(\mathcal B)/(2w)$ is the band's mass divided by its width in cost, a **mass per unit cost**, and $\mathbb E_\pi[g\mid\mathcal B]$ is the band's mean gradient. [[t3-edge]] found the same shape for the true coverage: $\nabla C=-f_J(h)\,\bar g_h$, the mass per unit cost at the threshold times the mean gradient at the threshold. Under the reference law the first factors agree in the limit: $\mu(\mathcal B)/(2w)$ is the average of the density $f_J$ over the window $[h-w,h+w]$, so it tends to $f_J(h)$ as $w\to0$ ([[tool-integrals]]). Multiplying an arrow by a positive number changes its length but not its unit direction: $-\nabla C^{q_{\rm base}}_w$ points along $b$, and $-\nabla C$ points along $\bar g_h$. So, to compare **directions**, which is what [[t3-rate]] does, only the two **means** $b$ and $\bar g_h$ need comparing.

Two cautions (audit trap T10). $C^{q_{\rm base}}_w$ smooths the coverage **of the training law**, not the reference coverage $C$. And its positive factor $2w/q_{\rm base}(\mathcal B)$ depends on $w$, as does $C_w$ itself. Part (i) says nothing yet about $C$.

**Obstacle 2.** $b$ averages gradients over a band of costs; $\bar g_h$ averages them over the single cost $h$. How far apart can they be?

**Move (ii): slice the band by cost level.** Train on the reference law, $q_{\rm base}=\mu$. On one ray the cost is $\varsigma^2\hat J$, so the band meets the ray in a window of radii, $[\varsigma_{h-w},\ \varsigma_{h+w}]$. Use the cost $\tau=\varsigma^2\hat J$ instead of the radius as the coordinate on that window ([[tool-probability]], the density of an increasing function): a short radius interval $d\varsigma$ at $\varsigma_\tau$ is a cost interval $d\tau$ with
$$d\varsigma=\frac{\varsigma_\tau}{2\tau}\,d\tau ,$$
because $\tau=\varsigma^2\hat J$ has $d\tau/d\varsigma=2\varsigma\hat J=2\tau/\varsigma$. So the slice of the window at level $\tau$ carries mass $f(\varsigma_\tau)\,\varsigma_\tau\,d\tau/(2\tau)$, and every start in it has gradient $\varsigma_\tau^2\hat g$ (its cost is $\varsigma^2\hat J$ with the start held fixed). Average over rays: the slice of the band at level $\tau$ has mass $f_J(\tau)\,d\tau$ and mean gradient $\bar g_\tau$. Adding up the slices,
$$\mu(\mathcal B)=\int_{h-w}^{h+w}f_J(\tau)\,d\tau,\qquad\mathbb E_\mu[\mathbf 1_{\mathcal B}\,g_z]=\int_{h-w}^{h+w}f_J(\tau)\,\bar g_\tau\,d\tau ,$$
and dividing,
$$b=\int_{h-w}^{h+w}\bar g_\tau\,p(\tau)\,d\tau,\qquad p(\tau)=\frac{f_J(\tau)}{\mu(\mathcal B)} . \label{slices}$$
The weights $p(\tau)$ are nonnegative and integrate to $1$: a probability weight on the band's levels ([[tool-arrows]]). **$b$ is a weighted average of the level means.**

**The averaging lemma finishes it.** A weighted average is never farther from a point than the farthest averaged point. [[tool-arrows]] proves this for averages over an interval with a probability weight ("Continuous averages stay within the farthest point"); Step 13 of the proof checks that it applies. With the point $\bar g_h$,
$$\|b-\bar g_h\|\le\sup_{|\tau-h|\le w,\ f_J(\tau)>0}\|\bar g_\tau-\bar g_h\| .$$
As $w$ shrinks, the levels close in on $h$. If $\tau\mapsto\bar g_\tau$ is continuous at $h$, which needs $f_J(h)>0$, the right side tends to $0$.

**Why $w\le h/3$** (audit F7). The slices use the radial density at the radii $\varsigma_\tau=\bar\varsigma\sqrt{\tau/h}$. Definition `stage3_domain` provides a density only on the threshold annulus $[\sqrt{2/3}\,\bar\varsigma,\ \sqrt2\,\bar\varsigma]$, that is, for $\tau/h\in[2/3,\ 2]$. The band's levels $[h-w,h+w]$ stay inside exactly when $w\le h/3$.

**What falls out: the band error.** When training draws from $\mu$, the band represents the threshold, with an error controlled by the width alone. A finite grid has no density, so there is nothing to slice, and $b$ can be far from $\bar g_h$. The report names the distance for any training law:
$$\epsilon_B=\|b-\bar g_h\| .$$
It is computable at $K$ from the model: $b$ from the training grid, $\bar g_h$ from the formula of [[t3-edge]]. Part (ii) says that $\epsilon_B\to0$ for narrow bands when training on $\mu$; on a grid it is a number to compute, $0.413$ in E1. [[t3-rate]] subtracts it from the turn's pull $M_\lambda$.

**The insight: the band selects by cost.** Each ray's share of a band slice is the start density at the slice's radius times the width of the slice in radius, $d\varsigma=\varsigma_\tau\,d\tau/(2\tau)$. The second factor is larger where the cost grows slowly with the radius, that is, in flat directions with a small unit cost. At E1's plant $\theta=1$ (engine `costMatrix()`):

- along $\hat x=(1,0)$, $\hat J=5.4025$, so the band window in radius is $[1.3011,\ 1.4384]$, of width $0.1373$;
- along $\hat x=(0,1)$, $\hat J=2.2657$, so the window is $[2.0091,\ 2.2211]$, of width $0.2120$, $1.54$ times wider ($=\sqrt{5.4025/2.2657}$).

Per unit of start density, the flatter direction gets $1.54$ times more of the band. (Here the Gaussian density at radius $2.1$ is lower than at $1.4$, so in mass the first ray still wins: $0.0736$ against $0.0480$.) The band does this weighting automatically, because it selects by cost, and it is exactly the weighting in $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ and $\bar g_h$. In parameter space the same weighting reads $\rho/|\partial_\theta J|$, with $\rho(\theta,x)$ the joint density of a condition: points of the edge where the cost hardly depends on $\theta$ are over-weighted ([[t3-edge-parameter]]).

### Statement {#statement}

::: lemma {#lem-band} Band training ascends a smoothed coverage (Lemma `stage3_band`, with the audit's fixes F2, F3, F6 and F7)
Fix the parent gain $K$, the threshold $h>0$ and a band half-width $w>0$. Assume that $\Theta$ is compact, that $A(\theta)$ and $B(\theta)$ are continuous, and that $P_H(K,\theta)\succ0$ for every $\theta$. For a probability law $\pi$ on condition space, let $\psi_w$ be the ramp \ref{ramp}, let $C^\pi_w(\widetilde K)=\mathbb E_\pi[\psi_w(h-J_{\widetilde K}(z))]$, and let $\mathcal B=\{z:|J_K(z)-h|\le w\}$.

**(i)** Suppose $\pi$ puts no mass on the band edges $\{z:|J_K(z)-h|=w\}$. Then $C^\pi_w$ has a gradient at $K$, its rate along every direction $V$ is $\langle\nabla C^\pi_w(K),V\rangle$, and
$$\nabla C^\pi_w(K)=-\frac1{2w}\,\mathbb E_\pi[\mathbf 1_{\mathcal B}\,g_z] .$$
If $\pi(\mathcal B)>0$, this equals $-\frac{\pi(\mathcal B)}{2w}\,\mathbb E_\pi[g_z\mid\mathcal B]$. In particular, for a training law with $q_{\rm base}(\mathcal B)>0$, $-b=\frac{2w}{q_{\rm base}(\mathcal B)}\,\nabla C^{q_{\rm base}}_w(K)$: the band's descent direction is the steepest-ascent direction of the smoothed coverage of the training law, for every $w>0$.

**(ii)** Let $\mu$ be a reference law of Definition `stage3_domain` ([[t3-setting]]), train on it ($q_{\rm base}=\mu$), and let $0<w\le h/3$ with $\mu(\mathcal B)>0$. Then
$$\mu(\mathcal B)=\int_{h-w}^{h+w}f_J(\tau)\,d\tau,\qquad b=\frac{\int_{h-w}^{h+w}f_J(\tau)\,\bar g_\tau\,d\tau}{\int_{h-w}^{h+w}f_J(\tau)\,d\tau},$$
where $f_J(\tau)$ and $f_J(\tau)\bar g_\tau$ are the quantities of Theorem `stage3_edge` with $h$ replaced by $\tau$. If moreover $f_J(h)>0$, then
$$\|b-\bar g_h\|\le\sup\big\{\|\bar g_\tau-\bar g_h\|:\ |\tau-h|\le w,\ f_J(\tau)>0\big\},$$
and the right side tends to $0$ as $w\downarrow0$.

**Band error.** For any training law with $q_{\rm base}(\mathcal B)>0$, and with $f_J(h)>0$, the band error is $\epsilon_B=\|b-\bar g_h\|$. It is computable at $K$ from the model.
:::

Part (ii) concerns $b$ only. Training on $\mu$ also needs the objective $F_\mu$ and the arms of [[t3-arms]], and those need $\mathbb E_\mu\|x\|^2<\infty$ (audit F3). $b$ does not: $P_H(K,\theta)\succeq\ell I$ for some $\ell>0$ over the compact plant set, so a band condition has $\ell\|x\|^2\le J\le h+w$, and the band is bounded in $x$.

### Proof {#proof}

::: proof
**Part (i) on a finite law.**

- *Step 1: the ramp.* For $t\ne\pm w$, $\psi_w$ is differentiable, with $\psi_w'(t)=1/(2w)$ for $|t|<w$ and $\psi_w'(t)=0$ for $|t|>w$.
- *Step 2: one condition.* $J_{\widetilde K}(z)$ is a polynomial in the entries of $\widetilde K$ ([[t3-setting]]). If $|J_K(z)-h|\ne w$, then $t=h-J_K(z)\ne\pm w$, and the chain rule ([[tool-matrix-gradient]]) shows that $\widetilde K\mapsto\psi_w(h-J_{\widetilde K}(z))$ is differentiable at $K$, with gradient $-\psi_w'(h-J_K(z))\,g_z$. This is $-g_z/(2w)$ if $z\in\mathcal B$ (then $|J_K(z)-h|<w$) and $0$ if $z\notin\mathcal B$.
- *Step 3: the average.* For a finite law, $C^\pi_w$ is a sum with fixed weights. No condition with positive weight sits on an edge, so every term with positive weight is differentiable at $K$, and by the sum rule $\nabla C^\pi_w(K)=-\frac1{2w}\sum_{z\in\mathcal B}\pi(z)\,g_z=-\frac1{2w}\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z]$. A differentiable function changes along $V$ at the rate $\langle\nabla C^\pi_w(K),V\rangle$ ([[tool-matrix-gradient]]). If $\pi(\mathcal B)>0$, the product rule of conditioning, $\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z]=\pi(\mathcal B)\,\mathbb E_\pi[g_z\mid\mathcal B]$ ([[tool-probability]]), gives the second form.

**Part (i) for a general law.** Fix a direction $V$ (a matrix of the shape of $K$) and, for $s\ne0$, the difference quotient
$$d_s(z)=\frac{\psi_w\big(h-J_{K+sV}(z)\big)-\psi_w\big(h-J_K(z)\big)}{s} .$$

- *Step 4: the pointwise limit.* For $z$ off the edges, Step 2 along the line $K+sV$ gives $d_s(z)\to-\psi_w'(h-J_K(z))\,\langle g_z,V\rangle$ as $s\to0$.
- *Step 5: a bound that does not depend on $z$ or $s$.* $P_H(\widetilde K,\theta)$ is continuous in $(\widetilde K,\theta)$ and $P_H(K,\theta)\succ0$ on the compact $\Theta$, so there are $s_1>0$ and $\ell>0$ with $P_H(K+sV,\theta)\succeq\ell I$ for all $|s|\le s_1$ and all $\theta$ ([[tool-compactness]], [[tool-matrix-order]]). (If $Q\succ0$, as in E1 with $Q=I$, then $P_H\succeq Q$ for every gain and $\ell=\lambda_{\min}(Q)$ works.) Also $L_P=\max\{\|\tfrac{d}{ds}P_H(K+sV,\theta)\|_2:|s|\le s_1,\ \theta\in\Theta\}$ is finite, by continuity on a compact set; here $\|\cdot\|_2$ is the operator norm of [[tool-matrix-order]], for a symmetric matrix its largest eigenvalue magnitude (not the Frobenius norm $\|\cdot\|$ used elsewhere on this page). Take $0<|s|\le s_1$.
  - If both costs $J_K(z)$ and $J_{K+sV}(z)$ are at least $h+w$, both ramps are $0$ and $d_s(z)=0$.
  - Otherwise the smaller cost is below $h+w$, and $\ell\|x\|^2\le$ that cost gives $\|x\|^2<(h+w)/\ell$.
  - The ramp's slope never exceeds $1/(2w)$, so $|d_s(z)|\le|J_{K+sV}(z)-J_K(z)|/(2w|s|)$. By the mean value theorem in $s$, $J_{K+sV}(z)-J_K(z)=s\,x^\top\dot P\,x$ for the derivative $\dot P$ of $P_H(K+sV,\theta)$ at some point between $0$ and $s$, and $|x^\top\dot P\,x|\le L_P\|x\|^2$.

  Together, $|d_s(z)|\le L_P(h+w)/(2w\ell)$ for every condition $z$.
- *Step 6: pass to the limit.* The quotients converge outside the edges, which carry no mass, and they are bounded by one constant. Dominated convergence with a constant dominating function ([[tool-integrals]]) gives
$$\begin{aligned}\frac{d}{ds}C^\pi_w(K+sV)\Big|_{s=0}&=\lim_{s\to0}\mathbb E_\pi[d_s]\\&=-\frac1{2w}\,\mathbb E_\pi\big[\mathbf 1\{|J_K-h|<w\}\langle g_z,V\rangle\big]\\&=\Big\langle-\frac1{2w}\,\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z],\ V\Big\rangle .\end{aligned}$$
  The average $\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z]$ is finite, because on the band $\|x\|^2\le(h+w)/\ell$ and $g_z$ is bounded there. With $V$ the matrix with a single $1$ in place $(i,j)$, this is the partial derivative in $K_{ij}$; so $-\frac1{2w}\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z]$ is the matrix of partial derivatives, the gradient, and the rate along any $V$ is its inner product with $V$. The conditioned form follows as in Step 3.
- *Step 7: the training law.* With $\pi=q_{\rm base}$, $\mathbb E_{q_{\rm base}}[g_z\mid\mathcal B]=\mathbb E_{q_{\rm tar}}[g_z]=b$ by the definition of $q_{\rm tar}$. Multiply by $-2w/q_{\rm base}(\mathcal B)$.

**Part (ii).** Now $q_{\rm base}=\mu$ and $0<w\le h/3$.

- *Step 8: the band on one ray.* Fix a plant $\theta$ and a direction $\hat x$, with $\hat J>0$. The condition $(\theta,\varsigma\hat x)$ is in $\mathcal B$ exactly when $h-w\le\varsigma^2\hat J\le h+w$, that is, when $\varsigma_{h-w}\le\varsigma\le\varsigma_{h+w}$, with $\varsigma_\tau=\sqrt{\tau/\hat J}=\bar\varsigma\sqrt{\tau/h}$. Since $w\le h/3$, every $\tau\in[h-w,h+w]$ has $\tau/h\in[2/3,\ 4/3]$, so every such $\varsigma_\tau$ lies in the threshold annulus $[\sqrt{2/3}\,\bar\varsigma,\ \sqrt2\,\bar\varsigma]$, where the radius has a continuous density $f$.
- *Step 9: the mass on the ray, by substitution.* The ray's mass in the band is $\int_{\varsigma_{h-w}}^{\varsigma_{h+w}}f(\varsigma)\,d\varsigma$. Substitute $\varsigma=\varsigma_\tau$: since $\varsigma_\tau=(\tau/\hat J)^{1/2}$, $d\varsigma_\tau/d\tau=\tfrac12(\tau/\hat J)^{-1/2}/\hat J=1/(2\varsigma_\tau\hat J)=\varsigma_\tau/(2\tau)$, using $\hat J=\tau/\varsigma_\tau^2$. So the mass is $\int_{h-w}^{h+w}f(\varsigma_\tau)\,\varsigma_\tau/(2\tau)\,d\tau$. The integrand is the cost density on this ray at the level $\tau$ ([[tool-probability]]).
- *Step 10: the gradient-weighted mass on the ray.* The start $\varsigma\hat x$ has cost $\varsigma^2\hat J$, so its gradient is $g=\varsigma^2\hat g$. The same substitution gives $\int_{\varsigma_{h-w}}^{\varsigma_{h+w}}\varsigma^2\hat g\,f(\varsigma)\,d\varsigma=\int_{h-w}^{h+w}f(\varsigma_\tau)\,\varsigma_\tau^{\,3}\,\hat g/(2\tau)\,d\tau$, entry by entry.
- *Step 11: average over rays.* $\mu(\mathcal B)$ and $\mathbb E_\mu[\mathbf 1_{\mathcal B}g_z]$ are the averages $\langle\cdot\rangle$ of Steps 9 and 10. Swap the average and the integral over $\tau$. The mass integrand is nonnegative (Tonelli). The gradient integrand is continuous on the compact set of $(\tau,\theta,\hat x)$ with $\tau\in[h-w,h+w]$, because $f$ is jointly continuous on the annulus, $\varsigma_\tau$ and $\hat g$ are continuous and $\tau\ge2h/3>0$; so it is bounded, and Fubini applies to each entry ([[tool-integrals]]). For finitely many plants and directions the swap is a finite sum moved through an integral. The result is $\mu(\mathcal B)=\int_{h-w}^{h+w}f_J(\tau)\,d\tau$ and $\mathbb E_\mu[\mathbf 1_{\mathcal B}g_z]=\int_{h-w}^{h+w}f_J(\tau)\bar g_\tau\,d\tau$, where $f_J(\tau)\bar g_\tau$ means the average $\langle f(\varsigma_\tau)\varsigma_\tau^3\hat g/(2\tau)\rangle$; it is $0$ wherever $f_J(\tau)=0$, since each entry is at most $\max\|\varsigma_\tau^2\hat g\|$ times $f_J(\tau)$ in size. Dividing gives the formula for $b$.
- *Step 12: a probability weight.* Put $p(\tau)=f_J(\tau)/\mu(\mathcal B)$ on $[h-w,h+w]$. Then $p\ge0$, $\int p\,d\tau=1$, $p=0$ where $f_J=0$, and $b=\int\bar g_\tau\,p(\tau)\,d\tau$, the integral running over the levels with $f_J(\tau)>0$.
- *Step 13: the averaging lemma.* Assume $f_J(h)>0$, so $\bar g_h$ is defined. Apply the integral averaging lemma of [[tool-arrows]] ("Continuous averages stay within the farthest point": for a probability weight $p$ on an interval $I$, $\|\int v\,p\,d\tau-c\|\le\int\|v-c\|\,p\,d\tau\le\sup_I\|v-c\|$) with $I=[h-w,h+w]$, the weight $p$ of Step 12, the point $c=\bar g_h$, and $v(\tau)=\bar g_\tau$ where $f_J(\tau)>0$, $v(\tau)=\bar g_h$ where $f_J(\tau)=0$. Check its hypotheses:
  - $p$ is a probability weight (Step 12), and $\int v\,p\,d\tau=b$, because the levels with $f_J(\tau)=0$ carry no weight.
  - $v$ is bounded: each $\bar g_\tau$ is a weighted average, with nonnegative weights, of the gradients $\varsigma_\tau^2\hat g$, so $\|\bar g_\tau\|\le\max\|\varsigma_\tau^2\hat g\|$, which is finite on the compact set of Step 11.
  - $v$ is continuous where $f_J>0$ (Step 14). Where $f_J=0$, $v$ may jump, but there $p=0$; [[tool-arrows]] notes that its proof uses only linearity, constants and integrating an inequality, so such levels change nothing. (In E1 the Rayleigh density is positive at every radius, so $f_J>0$ on the whole band and $v=\bar g_\tau$ is continuous on all of $I$.)

  The levels with $f_J(\tau)=0$ add $0$ to $\int\|v-\bar g_h\|\,p\,d\tau$, so the lemma gives $\|b-\bar g_h\|\le\sup\{\|\bar g_\tau-\bar g_h\|:|\tau-h|\le w,\ f_J(\tau)>0\}$.
- *Step 14: the limit.* On $[2h/3,\ 4h/3]$, both $f_J(\tau)$ and $f_J(\tau)\bar g_\tau$ are averages over the compact set of plants and directions of functions that are jointly continuous in $(\tau,\theta,\hat x)$, so they are continuous in $\tau$: a continuous function on a compact set is uniformly continuous, so a small change of $\tau$ changes the averaged function by a small amount uniformly in $(\theta,\hat x)$ ([[tool-compactness]]). Since $f_J(h)>0$, $f_J>0$ near $h$, and $\bar g_\tau=(f_J\bar g_\tau)/f_J$ is continuous at $h$. Given a tolerance $\eta>0$, choose $\delta>0$ with $\|\bar g_\tau-\bar g_h\|<\eta$ whenever $|\tau-h|<\delta$. For $w<\delta$ the supremum is at most $\eta$. So it tends to $0$.
:::

The proof of (ii) never used that $w$ is small, only $w\le h/3$; smallness enters only in the limit. If the radius has a density that is jointly continuous in $(\theta,\hat x,\varsigma)$ for every $\varsigma>0$, which is what Steps 11 and 14 use, the restriction $w\le h/3$ can be replaced by $w<h$, which keeps every level positive (audit F7).

### Worked example: E1 {#example}

::: example {#ex-e1} The band, the ramp and the slices in E1
All numbers are computed by the engine `RL.coverage` (`arms()`, `smoothedCoverage()`, `coverage()` with $h$ replaced by a level $\tau$) on the pinned example E1, at $32$ plant nodes $\times$ $128$ directions. $h=10.161$, $\bar g_h=[1.1308\ \ {-0.2855}]$, $f_J(h)=0.03234$.

**(i) on the training grid, $w=1.016$.** The band holds $6$ of the $54$ conditions, so $q_{\rm base}(\mathcal B)/(2w)=0.11111/2.03224=0.054674$, and
$$\begin{aligned}-\frac{q_{\rm base}(\mathcal B)}{2w}\,b&=-0.054674\times[1.1792\ \ {-0.6956}]\\&=[-0.06447\ \ 0.03803] .\end{aligned}$$
Central differences of $C^{q_{\rm base}}_w$ itself (step $10^{-6}$ in each entry of $K$) give $[-0.064474\ \ 0.038032]$: the same. At the parent, $C_w=0.76828$, while the grid coverage is $41/54=0.75926$ and has no gradient.

**(i) at other widths** (grid; $\nabla C_w$ from the engine, equal to the central differences to six digits):

- $w=0.10$: $1$ condition in the band, $\nabla C_w=[-0.07620\ \ 0.01410]$;
- $w=0.25$: $3$ conditions, $\nabla C_w=[-0.14148\ \ 0.08796]$;
- $w=0.50$: the same $3$ conditions, $\nabla C_w=[-0.07074\ \ 0.04398]$, exactly half: the band did not change, only the factor $1/(2w)$;
- $w=1.016$: $6$ conditions, $[-0.06447\ \ 0.03803]$;
- $w=2.0$: $10$ conditions, $[-0.05587\ \ 0.00723]$;
- $w=3.0$: $12$ conditions, $[-0.04732\ \ 0.00383]$.

On a grid the direction of $\nabla C_w$ jumps whenever a condition enters or leaves the band. For comparison, the reference coverage has $\nabla C=[-0.036569\ \ 0.0092316]$ ([[t3-edge]]); the grid's $-b$ and the reference's $-\bar g_h$ are $16.4^\circ$ apart.

**(ii) training on $\mu$.** For several widths, $\mu(\mathcal B)/(2w)$ (against $f_J(h)=0.032338$), the band mean's distance $\|b-\bar g_h\|$, and the bound of (ii), the largest level deviation $\sup\|\bar g_\tau-\bar g_h\|$ (the largest value over $201$ equally spaced levels across the band, ends included; the figure uses a fixed grid of levels and gives the same digits):

- $w/h=0.01$: $0.032339$; distance $5.35\times10^{-5}$; bound $0.0137$;
- $w/h=0.025$: $0.032344$; distance $3.34\times10^{-4}$; bound $0.0343$;
- $w/h=0.05$: $0.032363$; distance $1.34\times10^{-3}$; bound $0.0688$;
- $w/h=0.1$ (E1's $w$): $0.032436$; distance $5.34\times10^{-3}$; bound $0.138$;
- $w/h=0.2$: $0.032732$; distance $2.13\times10^{-2}$; bound $0.278$;
- $w/h=1/3$: $0.033446$; distance $5.86\times10^{-2}$; bound $0.467$.

Each doubling of $w$ doubles the bound but multiplies the actual distance by about $4$: the bound is of order $w$, the distance of order $w^2$. The bound is valid but loose (audit trap T11); the exercise *Why the bound is loose* explains the cancellation. At E1's width the band mean on $\mu$ is $b=[1.12571\ \ {-0.28394}]$.

**The slicing changes nothing.** At $w=1.016$, the band's mass and gradient-weighted mass computed ray by ray in the radius, with no change of variables ($32$ Gauss–Legendre nodes per ray window, over all $4{,}096$ rays), agree with the level integrals $\int f_J$ and $\int f_J\bar g_\tau$ ($24$ nodes in $\tau$) to $2.4\times10^{-16}$, and with $\mu(\mathcal B)=C(h+w)-C(h-w)=0.065919$. Doubling the plant nodes changes $\|b-\bar g_h\|$ by $2.1\times10^{-13}$, and doubling the directions by $1.8\times10^{-13}$ (engine `refine`), so the continuous law gives the same digits, by this refinement estimate.

**Training on the grid: $\epsilon_B$ does not shrink.** For the same widths the grid band error is
$$\epsilon_B=0.335,\ 0.526,\ 0.526,\ 0.413,\ 0.150,\ 1.193$$
($w/h=0.01$, $0.025$, $0.05$, $0.1$, $0.2$, $1/3$). It is erratic and does not tend to $0$. At E1's width it is about $77$ times the distance on $\mu$. The reason is that the grid has no density. As $w$ shrinks, the grid band keeps only the few conditions nearest $h$, and finally none: for $0.040\le w<0.155$ it holds only the heavy cart's start at $60^\circ$ and radius $1.177$, whose single gradient $[0.8230\ \ {-0.1522}]$ is one condition near the threshold, not the density-weighted average over every threshold start; for $w<0.040$ it is empty. The band error measures the training law, not the width.

**What the example does and does not show.** It checks the identities and the bound on one family and one gain, and it shows the size of the band error for E1's grid. The lemma itself is the proof above. E1 was chosen by a declared search for its turn ([[t3-arms]]), not for anything about this lemma.
:::

### See it {#figure}

::: figure {#fig-ramp}
{{ramp}}
E1's training grid. **Top:** the step $\mathbf 1\{t\ge0\}$ (dashed) and the ramp $\psi_w(t)$ (orange), drawn against the cost $J$ with $t=h-J$: the ramp slopes exactly over the band $[h-w,h+w]$ (shaded). It rises with slope $1/(2w)$ in $t$, so against the cost, which runs the other way, it falls with slope $-1/(2w)$. Below, on the same cost axis, the $54$ training costs, one row per plant; the band members are filled. **Bottom:** along the line $K+sV$ through the parent, the smoothed coverage $C_w$ of the training law (orange), the coverage of the training law (a dashed staircase) and the reference coverage $C$ under $\mu$ (thin), with the tangent of $C_w$ at $s=0$. The buttons choose $V$: the band's descent direction $-b/\|b\|$ at the current $w$, or one of the arms. Slide $w$ ($w/h=0.100$ is E1's). The readout compares $\nabla C_w$, by central differences of the engine's $C_w$, with $-\frac{q_{\rm base}(\mathcal B)}{2w}\,b$ from the band, which is part (i).
:::

Things to try:

- At E1's width, the staircase is flat near $s=0$ while $C_w$ climbs, and climbs fastest along $-b/\|b\|$.
- Slide $w$ from $0.025\,h$ to $0.05\,h$: the band keeps the same three conditions, and the slope of $C_w$ halves.
- Slide $w$ down to $0.003\,h$: the band is empty (the nearest grid cost is $0.0398$, or $0.0039\,h$, from $h$), $C_w$ is flat near $K$, and $b$ is undefined.

::: figure {#fig-slices}
{{band-slices}}
E1 under the reference law. **Top:** the cost density $f_J(\tau)$, with the band shaded and seven levels $\tau$ marked across it (lighter for lower $\tau$); the shaded area is $\mu(\mathcal B)$. **Left:** the gain plane, with the level means $\bar g_\tau$ of the seven levels as arrows from the origin, the threshold mean $\bar g_h$ (ring), the dashed disk of radius $\max_\tau\|\bar g_\tau-\bar g_h\|$ around it, and the band mean $b$ when training on $\mu$ (green). **Right:** the same plane magnified around $\bar g_h$ (the window is outlined on the left): the curve of all level means across the band, $\bar g_h$, and $b$ on $\mu$, inside the disk. The toggle switches to training on the E1 grid: it adds the grid's band mean $b$ (square) and the band error $\epsilon_B$. Every number comes from the engine; the readout also checks $\mu(\mathcal B)=\int f_J$.
:::

Notice that the level means lie almost on one ray from the origin. On a ray the start of cost $\tau$ has radius $\bar\varsigma\sqrt{\tau/h}$, so its gradient is $\tau/h$ times that of the threshold start on the same ray. If the weights did not change with the level, $\bar g_\tau$ would be exactly $(\tau/h)\,\bar g_h$. In E1 at $w=0.1\,h$, $\bar g_{h-w}-\bar g_h=[-0.131\ \ 0.038]$ and $\bar g_{h+w}-\bar g_h=[0.133\ \ {-0.038}]$, against $\mp0.1\,\bar g_h=\mp[0.113\ \ {-0.029}]$. The weighted average then lands near $\bar g_h$, slightly on the side of the lower levels, where $f_J$ is larger: the mean level of the band under the weight $p$ is $h-0.042$.

### Non-examples: a band that misses the threshold {#non-example}

**A band centered at the wrong cost.** Lemma `stage3_band` holds for any threshold, so a band $\{|J-h'|\le w\}$ around $h'\ne h$ is exact ascent of a smoothed coverage at the threshold $h'$, and on $\mu$ its mean tends to $\bar g_{h'}$ as $w\to0$. That is the wrong target. In E1 with $h'=h+2=12.161$, the level mean is $\bar g_{h'}=[1.3940\ \ {-0.3602}]$, at distance $0.274$ from $\bar g_h$. A narrow band of half-width $0.1$ around $h'$ has $b=[1.3940\ \ {-0.3602}]$ (at distance $5.2\times10^{-5}$ from $\bar g_{h'}$), still at distance $0.274$ from $\bar g_h$; narrowing it further does not help. (The shift $2$ is an arbitrary illustration; any $h'\ne h$ behaves the same way.) Part (ii) bounds $\|b-\bar g_h\|$ by the deviations of the levels **in the band**, and a band that misses $h$ contains no level near $h$. Selecting "near the boundary" means near the cost $h$ that defines acceptance.

**A threshold that no start can reach** (audit F2). Keep E1's plants, gain and $h$, but draw starts uniformly from the disk of radius $0.5$, as in [[t3-acceptance]]: then the largest cost any start can have is about $1.98$, far below the band $[9.145,\ 11.177]$. Under this law the band holds no mass: $\mu(\mathcal B)=0$, the band law and $b$ are undefined, and $C^\mu_w=1$ for all gains near $K$, so its gradient is $0$. Also $f_J(h)=0$, so $\bar g_h$ is undefined, and so is the band error. The hypotheses $\mu(\mathcal B)>0$ and $f_J(h)>0$ exclude it.

### Assumptions and where they enter {#assumptions}

- **$\Theta$ compact, $A$ and $B$ continuous, $P_H(K,\theta)\succ0$.** Step 5: the band is bounded in $x$ uniformly for nearby gains, and the difference quotients are bounded. Step 8: each ray meets the band in one window. Step 14: continuity of the level quantities.
- **No mass on the band edges** (part (i); audit F6). Steps 3 and 6: the ramp has kinks at $t=\pm w$. A finite law needs no condition with $|J_K(z)-h|=w$ exactly; a law with a density at the levels $h\pm w$ satisfies it automatically.
- **$\pi(\mathcal B)>0$, $q_{\rm base}(\mathcal B)>0$, $\mu(\mathcal B)>0$.** To condition on the band and define $b$.
- **Training on the reference law** (part (ii)). Steps 8–11 slice the band with the radial density. A grid has none, and the band error is then whatever the grid makes it.
- **$w\le h/3$** (part (ii); audit F7). Step 8: every band level's radius stays in the threshold annulus, where Definition `stage3_domain` provides a density.
- **$f_J(h)>0$** (audit F2). Step 13 needs $\bar g_h$; Step 14 needs $f_J>0$ near $h$ for continuity of $\bar g_\tau$; the band error needs $\bar g_h$.
- **$\mathbb E\|x\|^2<\infty$** for a continuous training law (audit F3). Not used for $b$; used for the objective and the arms of [[t3-arms]].
- **Not used:** the mixture weight $\lambda$, the arms, the turn, any finite step.

### Status {#status}

- **Proved in the notes.** T3 (`COV-RAMP`) is marked "Proved", for finite grids and continuous laws, with the 11 November note §3.4. L4 is "proved here" for Euclidean start densities and finite plant sets, under [Matched] (training on $\mu$) and [Regular], as a three-step outline. The report states (ii) for its general domain; the proof above writes the general case out (direction laws, radial densities, continuous plant laws).
- **Audited by an agent.** Auditor A (`audit/links-1-4.md`, §2.3–2.4) re-derived both parts. Part (i) is correct with wording fixes (F6: no mass on the edges; domination comes from the bounded band, not from the cost being a polynomial). Part (ii) is correct with added hypotheses: the band and objective for a general law with $\mathbb E\|x\|^2<\infty$ (F3), $f_J(h)>0$ (F2) and $w\le h/3$ (F7). This lesson teaches the corrected statement. This is an independent agent's check, not the author's; the source status stays **pending**.
- **Report text pending the author's revision** for F2, F3, F6 and F7.
- **Checked numerically.** Audit check 3: $12$ cases, central differences of $C_w$ match (i) to $3.1\times10^{-10}$. Audit check 4: $3$ families $\times$ $4$ widths, the level formula against the ray integral to $3.3\times10^{-14}$, Monte Carlo agreement (largest $|z|=2.35$), and the actual band error of order $w^2$ against a bound of order $w$. The engine's tests check (i) against finite differences on a $3\times3$ grid of gains, for the training and the reference law, and $\int f_J=\mu(\mathcal B)$. E1 above. Passing checks are evidence, not a proof.
- **Literature.** Smoothing an indicator by a ramp is a standard device; the notes remark that the ramp has the shape of the Stage 1 certificate surrogate. A literature check is pending, and no novelty is claimed.

### Exercises {#exercises}

::: question
**Why the slope is $1/(2w)$.** Suppose the ramp climbed from $0$ to $1$ over $[-w,0]$ only, that is, over the costs $[h,h+w]$. What would its gradient formula be, and which conditions would it average?
---
The ramp would slope only for $-w<t<0$, that is, for $h<J<h+w$, with slope $1/w$, since it climbs $1$ over a width $w$. The same chain rule gives $\nabla C^\pi=-\frac1w\mathbb E_\pi[\mathbf 1\{h<J<h+w\}g_z]=-\frac{\pi(\mathcal B_+)}{w}\mathbb E_\pi[g_z\mid\mathcal B_+]$, where $\mathcal B_+$ is the upper half of the band, the conditions just rejected. The slope is always $1/(\text{width})$, and the gradient is the mean over the sloped region. The symmetric ramp is what makes the sloped region the band.
:::

::: question
**Part (i) by hand.** In E1 with $w=0.25$, the band holds three grid conditions, with gradients $[0.82297\ \ {-0.15225}]$, $[1.49727\ \ {-1.19220}]$ and $[1.49970\ \ {-1.03047}]$, each of background weight $1/54$. Compute $b$ and $\nabla C^{q_{\rm base}}_w(K)$.
---
$b=\tfrac13[3.81994\ \ {-2.37492}]=[1.27331\ \ {-0.79164}]$. The factor is $q_{\rm base}(\mathcal B)/(2w)=(3/54)/0.5=0.11111$, so $\nabla C_w=-0.11111\,b=[-0.14148\ \ 0.08796]$. The engine gives $[-0.141479\ \ 0.087960]$, and central differences of $C_w$ agree.
:::

::: question
**A condition on an edge.** In E1 the grid condition with cost $10.2010$ sits at distance $0.0398$ from $h$. Take $w$ equal to that distance, and a direction $V$ with $\langle g_z,V\rangle\ne0$ for this condition $z$. Why does $C^{q_{\rm base}}_w$ have no derivative along $V$ at $K$, and which hypothesis of (i) fails?
---
The condition sits exactly on the upper edge, $J_K(z)=h+w$, that is, at the kink $t=-w$ of the ramp. Moving one way, its cost enters the band and its ramp value starts to rise with slope $1/(2w)$ in $t$; moving the other way, its cost leaves and the ramp stays at $0$. So its term has different one-sided rates, $-\langle g_z,V\rangle/(2w)\cdot\frac1{54}$ on one side and $0$ on the other, while every other term is smooth. The one-sided rates of $C_w$ differ by $\frac1{54}|\langle g_z,V\rangle|/(2w)$. The hypothesis "no mass on the band edges" fails: this condition carries weight $1/54$ on an edge.
:::

::: question
**One ray, by hand.** At E1's plant $\theta=1$, the direction $(1,0)$ has unit cost $\hat J=5.4025$. With $h=10.161$ and $w=1.016$, find the band's window of radii on this ray, and check that its width is close to $2w\cdot\bar\varsigma/(2h)$. (The Rayleigh radius has $F(\varsigma)=1-e^{-\varsigma^2/2}$.) What mass does the window hold?
---
$\varsigma_{h-w}=\sqrt{9.145/5.4025}=1.3011$ and $\varsigma_{h+w}=\sqrt{11.177/5.4025}=1.4384$, a width of $0.1373$. With $\bar\varsigma=\sqrt{10.161/5.4025}=1.3714$, the linear estimate is $2w\,\bar\varsigma/(2h)=2.032\times1.3714/20.322=0.1371$. The mass is $F(1.4384)-F(1.3011)=e^{-0.8464}-e^{-1.0345}=0.4290-0.3554=0.0736$, close to $2w$ times the ray's cost density $f(\bar\varsigma)\bar\varsigma/(2h)=0.03614$, which is $0.0734$.
:::

::: question
**Why the bound is loose.** Suppose $f_J$ is constant on the band and $\bar g_\tau=\bar g_h+(\tau-h)\,v$ for a fixed matrix $v$. Show that $b=\bar g_h$ exactly, although the bound of (ii) is $w\|v\|$. What makes E1's distance nonzero, and why is it of order $w^2$?
---
With constant $f_J$, $p(\tau)=1/(2w)$, so $b=\bar g_h+v\cdot\frac1{2w}\int_{h-w}^{h+w}(\tau-h)\,d\tau=\bar g_h$: the levels above and below $h$ cancel. The bound replaces each distance $|\tau-h|\,\|v\|$ by the largest one, $w\|v\|$, and ignores the cancellation. In E1, $f_J$ decreases in $\tau$, so the lower levels weigh more: the mean level under $p$ is $h-0.042$ at $w=1.016$. That shift is of order $w^2$: write $f_J(\tau)=f_J(h)+(\tau-h)f_J'(h)+\dots$; then $\int_{h-w}^{h+w}(\tau-h)f_J(\tau)\,d\tau=f_J'(h)\cdot\tfrac23w^3+\dots$, because the constant part integrates $(\tau-h)$ to $0$, and dividing by $\int f_J\approx2wf_J(h)$ leaves $\tfrac{w^2}3\,f_J'(h)/f_J(h)$. (In E1, $f_J$ falls from $0.03669$ to $0.02858$ across the band of width $2.032$, so $f_J'(h)\approx-0.00399$, and $\tfrac{1.016^2}{3}\times(-0.00399)/0.03234=-0.042$, matching the engine's shift.) Curvature of $\tau\mapsto\bar g_\tau$ adds another term of order $w^2$. The result is $\|b-\bar g_h\|=0.0053$, against the bound $0.138$.
:::

::: question
**The grid band as $w$ shrinks.** In E1, for $0.040\le w<0.155$ the grid band holds only the condition with gradient $[0.8230\ \ {-0.1522}]$. Compute $\epsilon_B$ there, with $\bar g_h=[1.1308\ \ {-0.2855}]$. Why does no choice of $w$ make the grid's band error tend to $0$?
---
$b$ is that one gradient, so $\epsilon_B=\|[0.8230-1.1308\ \ \ {-0.1522}+0.2855]\|=\|[-0.3078\ \ 0.1333]\|=\sqrt{0.09474+0.01777}=0.3354$ (engine $0.33545$). Below $w=0.040$ the band is empty and $b$ is undefined. A grid has finitely many conditions and no density, so a narrow band holds at most a few of them, and their gradients are particular conditions near $h$, not the density-weighted average $\bar g_h$ over every threshold start. Part (ii) needs training on $\mu$.
:::

### Where it is used {#uses}

- [[t3-rate]]: the band error $\epsilon_B=\|b-\bar g_h\|$ in Corollary `stage3_rate`, and the shape "mass per unit cost × mean", which reduces the coverage comparison to $b$ against $\bar g_h$.
- [[t3-structural]]: the hypothesis $M_\lambda>\epsilon_B$, with $\epsilon_B$ computed at $K$.
- [[t3-limits]]: a training band that misrepresents the threshold (E3), and the grid's band error.

## Card

### Statement {#statement}

Compact $\Theta$, continuous $A$, $B$, $P_H(K,\theta)\succ0$. Ramp $\psi_w(t)=\min\{1,\max\{0,(t+w)/(2w)\}\}$, smoothed coverage $C^\pi_w(\widetilde K)=\mathbb E_\pi[\psi_w(h-J_{\widetilde K})]$, band $\mathcal B=\{|J_K-h|\le w\}$.

- **(i)** If $\pi$ puts no mass on $\{|J_K-h|=w\}$: $\nabla C^\pi_w(K)=-\frac1{2w}\mathbb E_\pi[\mathbf 1_{\mathcal B}g_z]=-\frac{\pi(\mathcal B)}{2w}\mathbb E_\pi[g_z\mid\mathcal B]$. So $-b=\frac{2w}{q_{\rm base}(\mathcal B)}\nabla C^{q_{\rm base}}_w(K)$, for every $w>0$.
- **(ii)** Training on $\mu$, $0<w\le h/3$, $\mu(\mathcal B)>0$: $b=\int f_J(\tau)\bar g_\tau\,d\tau/\int f_J(\tau)\,d\tau$ over $[h-w,h+w]$; if $f_J(h)>0$, $\|b-\bar g_h\|\le\sup\{\|\bar g_\tau-\bar g_h\|:|\tau-h|\le w,\ f_J(\tau)>0\}\to0$ as $w\downarrow0$.
- **Band error** for any training law: $\epsilon_B=\|b-\bar g_h\|$, computable at $K$.

### Intuition and example {#intuition}

- The step has no gradient on a finite law; the ramp slopes exactly over the band, with slope $1/(2w)$, so band descent is smoothed-coverage ascent.
- Shape: (mass per unit cost) × (mean gradient), as for the true coverage, $-f_J(h)\bar g_h$.
- On $\mu$, slicing the band by cost level makes $b$ an $f_J$-weighted average of level means; a weighted average stays within the farthest point.
- The band selects by cost, so flat directions get wider windows: the weighting of $f_J(h)$ and $\bar g_h$.
- E1, $w=1.016$: grid $\nabla C_w=[-0.06447\ \ 0.03803]$ from $6$ conditions; on $\mu$, $\|b-\bar g_h\|=0.0053$ (bound $0.138$); on the grid, $\epsilon_B=0.413$, and it does not shrink with $w$.

### Assumptions and domain {#assumptions}

- (i): no mass on the band edges; $\pi(\mathcal B)>0$ for the conditioned form.
- (ii): training on the reference law; $w\le h/3$ (audit F7); $f_J(h)>0$ (audit F2).
- A continuous training law needs $\mathbb E\|x\|^2<\infty$ for its objective and arms (audit F3), not for $b$.
- $C_w$ smooths the training law's coverage, with a $w$-dependent factor; it is not $C$.

### Proof sketch {#proof}

1. (i) $\psi_w'=1/(2w)$ on the band, $0$ outside; chain rule per condition; linearity on a finite law.
2. (i), general law: quotients vanish unless a cost is below $h+w$, which bounds $\|x\|$; the ramp is $1/(2w)$-Lipschitz; dominated convergence with a constant.
3. (ii) Per ray substitute $\tau=\varsigma^2\hat J$, $d\varsigma=\varsigma_\tau d\tau/(2\tau)$, $g=\varsigma_\tau^2\hat g$; average over rays (Tonelli, Fubini).
4. Averaging lemma: $\|b-\bar g_h\|=\int\langle\bar g_\tau-\bar g_h,u\rangle p\,d\tau\le\sup\|\bar g_\tau-\bar g_h\|$; continuity of $\bar g_\tau$ at $h$ from $f_J(h)>0$.

Status: proved in the notes (T3; L4 for Euclidean densities and finite plant sets); audited by an agent (correct with F2, F3, F6, F7); report text pending the author's revision; checked numerically (audit checks 3 and 4, engine tests). Source review pending.

### Where it is used {#uses}

[[t3-rate]] (the band error $\epsilon_B$ and the comparison of $b$ with $\bar g_h$), [[t3-structural]] (the hypothesis $M_\lambda>\epsilon_B$), [[t3-limits]] (bands that misrepresent the threshold).
