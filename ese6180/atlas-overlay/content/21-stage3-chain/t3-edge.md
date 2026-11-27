+++
summary = "For a start law with a radial density, coverage is an average over rays of the radial CDF at the threshold radius, so the gain moves coverage only by moving that edge. Its gradient is minus the density of the cost at the threshold times the threshold mean gradient, the same shape as the band lemma."
prereqs = ["t3-acceptance", "tool-polar", "tool-integrals"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: threshold radius and annulus, and Theorem stage3_edge (ray form) with its proof sketch", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Definition stage3_domain, the threshold-radius paragraph, Theorem stage3_edge (ray form, eq. stage3_gradient) and the 'Ray form' bullet of its proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Theorem-chain note: T5 (COV-LEVEL), the Euclidean-density case with its complete proof outline", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, §5, T5 'Special case 1: Euclidean resets' and 'Proof outline, Euclidean case' (sha256 e6920e03)", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): ray form correct; added hypothesis f_J(h) > 0 (F2); conditioning wording (F9); edge-form findings (F4) deferred to t3-edge-parameter", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.5, §2.6, F2, F4, F9, traps T2–T4, T9; audit/checks/a/check2_ray_gradient.py", review = "pending" },
]
+++

## Textbook

### The question {#question}

Coverage is the probability that a random condition is accepted: draw a plant $\theta$ and a start $x$ from the reference law $\mu$, run the closed loop with gain $K$ for $H$ steps, and accept if the cost is at most $h$:
$$C(K)=\mu\{z:\ J_K(z)\le h\}.$$
Stage 3 needs to know how $C$ changes when $K$ changes: its gradient $\nabla C(K)$, and its rate $\dot c(V)$ along a unit direction $V$. Those are what decide whether one training step raises coverage faster than another ([[t3-rate]]).

The difficulty is that $K$ moves the **boundary of the set being measured**. Each condition contributes an indicator $\mathbf 1\{J_K(z)\le h\}$, which is $1$ or $0$. As $K$ changes, a condition's indicator stays constant until its cost crosses $h$, and then it jumps. So the derivative of every single indicator is $0$ wherever it exists, yet their average changes. [[tool-integrals]] shows the same failure on a one-line example: moving the derivative inside the average of a step function gives $0$, while the true derivative is not $0$. The change lives entirely at the moving edge.

Theorem `stage3_edge` (ray form) computes the derivative anyway. The answer: **only conditions exactly at the threshold enter.** The gradient is minus the density of the cost at $h$ times the mean cost gradient over the threshold, $\nabla C(K)=-f_J(h)\,\bar g_h$.

### The setting, recalled {#setting}

These objects are defined in [[t3-setting]] and [[t3-acceptance]]; here they are recalled with the running example E1. Inner products and lengths of gain-shaped matrices are Frobenius ([[tool-arrows]]).

- **Plants.** $\theta$ ranges over a compact set $\Theta$ with a law $\mu_\Theta$, and the plant matrices $A(\theta)$, $B(\theta)$ depend continuously on $\theta$. E1 is a discretized double integrator (position and velocity, time step $0.25$) whose mass $\theta$ is uniform on $[0.5,\ 2.5]$, with $Q=I$, $R=0.1$ and $H=6$.
- **Starts.** A start is a radius times a direction, $x=\varsigma\hat x$ ([[tool-polar]]). Given the plant, the direction $\hat x$ has a law $\nu_\theta$ on the unit circle (or sphere), and given the direction, the radius has a density $f_\theta(\varsigma\mid\hat x)$ with distribution function $F_\theta(\varsigma\mid\hat x)=\Pr(\text{radius}\le\varsigma)$ ([[tool-probability]]). In E1 the start is an isotropic Gaussian $N(0,I)$: a uniform direction and the Rayleigh radius, $f(\varsigma)=\varsigma e^{-\varsigma^2/2}$ and $F(\varsigma)=1-e^{-\varsigma^2/2}$, the same for every plant and direction. The start law does not depend on $K$.
- **Average over rays.** $\langle\,\cdot\,\rangle$ averages over the plant $\theta\sim\mu_\Theta$ and then the direction $\hat x\sim\nu_\theta$. The engine evaluates it on $32$ Gauss–Legendre nodes in $\theta$ times $128$ equally spaced directions.
- **Cost and unit cost.** $J_K(\theta,x)=x^\top P_H(K,\theta)\,x$, with $P_H(K,\theta)\succ0$ for every plant ($Q\succ0$ is enough). The **unit cost** $\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\hat x>0$ is the cost of the start of length $1$ in direction $\hat x$, and $\hat g=\nabla_K\hat J_\theta(\hat x)$ is its gain gradient, a matrix of the same shape as $K$ ([[tool-matrix-gradient]]).
- **Threshold radius.** On the ray in direction $\hat x$ the cost is $\varsigma^2\hat J$, so the start is accepted exactly when $\varsigma\le\bar\varsigma$, with $\bar\varsigma=\sqrt{h/\hat J}$ ([[tool-polar]], [[t3-acceptance]]). The **threshold annulus** is $\sqrt{2/3}\,\bar\varsigma\le\varsigma\le\sqrt2\,\bar\varsigma$: the threshold radii $\sqrt{h/y}$ obtained when the unit cost $y$ ranges between $\hat J/2$ and $3\hat J/2$. The theorem needs a smooth radial density only there; the width is chosen for the radius theorem ([[t3-radius]]).
- **The acceptance edge and the robustness edge.** As in [[t3-acceptance]], the **acceptance edge** is the set of conditions exactly at the threshold, $\{z:J_K(z)=h\}$. On each ray it is a single start, the one at the threshold radius. The **robustness edge** $\Gamma_x(h)=\{\theta:J_K(\theta,x)=h\}$ is the report's slice of it at one fixed start $x$: the set of plants $\theta$ at which that start sits exactly at the threshold.
- **E1 at its parent.** $K=[2.3689\ \ 3.0373]$ and $h=10.161$, chosen so that $C(K)=0.700$. Over the quadrature rays, the threshold radius ranges from $1.133$ to $2.519$.

Three densities appear below, and they are easy to confuse. $f_\theta(\varsigma\mid\hat x)$ is the density of the **radius** of a start. $f_J(\tau)$ is the density of the **cost** $J$ of a random condition, at the level $\tau$. In [[t3-edge-parameter]], $\rho(\theta,x)$ (the report's $p$) is the density of the **condition** itself. The factor $\bar\varsigma/(2h)$ converts the first into the second (Move 5).

### Why the statement looks like this {#why}

**Goal.** The derivative of $C(K)=\mu\{J_K\le h\}$ with respect to $K$.

**Obstacle.** $C$ is an average of indicators that only jump. Differentiating inside the average gives $0$ (\ref{question}).

**Move 1: homogeneity turns the set into rays.** The cost is quadratic in the start, so along a ray it is the radius squared times the unit cost: $J_K(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$. Each ray therefore meets the acceptable set in one segment from the origin, $[0,\bar\varsigma]$, and the accepted mass on that ray is the probability that the radius is at most $\bar\varsigma$, which is $F_\theta(\bar\varsigma\mid\hat x)$. Averaging over rays ([[tool-polar]], mass of a star-shaped set):
$$C(K)=\big\langle F_\theta\big(\bar\varsigma_\theta(\hat x)\mid\hat x\big)\big\rangle,\qquad\bar\varsigma_\theta(\hat x)=\sqrt{h/\hat J_\theta(\hat x)} . \label{ray-coverage}$$
The indicator has disappeared. What remains is a smooth function of the cut-off radius.

**$K$ enters only through $\bar\varsigma$.** $F$ is the distribution of the start law, and the start law does not depend on the gain. The gain changes only $\hat J$, hence only the cut-off radius: on each ray, the accepted segment $[0,\bar\varsigma]$ gets longer or shorter, and nothing else moves.

**Move 2: the Leibniz rule.** Near the threshold radius, write the accepted mass as a fixed part plus the area under the density up to the moving edge: $F(\bar\varsigma)=F(\varsigma_{\rm in})+\int_{\varsigma_{\rm in}}^{\bar\varsigma}f(t)\,dt$, where $\varsigma_{\rm in}=\sqrt{2/3}\,\bar\varsigma$ is the inner radius of the annulus at the parent, a fixed number. The split is placed there because the density is assumed continuous only on the annulus, and the Leibniz rule below needs a continuous integrand on the whole interval of integration. [[tool-integrals]] proves the rule for a moving upper limit: if $f$ is continuous and $b(k)$ is differentiable, then $\frac{d}{dk}\int_0^{b(k)}f(t)\,dt=f\big(b(k)\big)\,b'(k)$. Mass per unit length at the edge, times the speed of the edge. Applied to each entry $K_{ij}$ of the gain:
$$\frac{\partial}{\partial K_{ij}}F(\bar\varsigma)=f(\bar\varsigma)\,\frac{\partial\bar\varsigma}{\partial K_{ij}} .$$
Mass away from the edge does not enter. That is the precise sense of "coverage moves only at the edge".

**Move 3: how fast the edge moves.** $\bar\varsigma$ depends on $K$ only through $\hat J$, so the chain rule finishes the job in three steps.

- *As a function of $\hat J$.* $\bar\varsigma=h^{1/2}\hat J^{-1/2}$, so the power rule gives $d\bar\varsigma/d\hat J=-\tfrac12h^{1/2}\hat J^{-3/2}$.
- *In terms of $\bar\varsigma$.* From $\hat J=h/\bar\varsigma^2$, $\hat J^{-3/2}=\bar\varsigma^3/h^{3/2}$, so $d\bar\varsigma/d\hat J=-\tfrac12h^{1/2}\bar\varsigma^3/h^{3/2}=-\bar\varsigma^3/(2h)$.
- *Entry by entry.* $\partial\bar\varsigma/\partial K_{ij}=(d\bar\varsigma/d\hat J)\,\partial\hat J/\partial K_{ij}$. Collected into a matrix of the shape of $K$, with $\hat g=\nabla_K\hat J$:

$$\nabla_K\bar\varsigma=-\frac{\bar\varsigma^{\,3}}{2h}\,\hat g . \label{radius-gradient}$$

The sign is right: if the unit cost rises along a direction $V$ ($\langle\hat g,V\rangle>0$), the edge retreats. Combining with Move 2, each ray contributes
$$\nabla_KF(\bar\varsigma)=-\frac{f(\bar\varsigma)\,\bar\varsigma^{\,3}}{2h}\,\hat g=-\omega\,\hat g,\qquad\omega=\frac{f(\bar\varsigma)\,\bar\varsigma^{\,3}}{2h} . \label{ray-gradient}$$
The **threshold weight** $\omega$ collects everything about the ray except the gradient: the density at the edge ($f(\bar\varsigma)$) and how far a change of unit cost moves the edge ($\bar\varsigma^3/(2h)$).

**Move 4: the derivative passes inside the average.** We want $\nabla C=\langle\nabla F(\bar\varsigma)\rangle$, the derivative of an average as the average of derivatives. For a finite average (a finite plant set and a finite direction grid, or the engine's quadrature law) that is the sum rule and needs nothing. For a continuum, [[tool-integrals]] proves this sufficient condition, for a random point $\xi$ of a compact set $\mathcal V$ and a number $k$ in an open interval $I$: *if, for each $k$, the average $\mathbb E[\ell(k,\xi)]$ exists (for example, $\ell$ is bounded), if $\ell(k,\xi)$ is differentiable in $k$ for each $\xi$, and if the derivative $\partial_k\ell$ is continuous on $I\times\mathcal V$ jointly in $k$ and $\xi$, then $\frac{d}{dk}\mathbb E[\ell(k,\xi)]=\mathbb E[\partial_k\ell(k,\xi)]$.* Only the derivative has to be continuous, not $\ell$ itself. Here $\xi=(\theta,\hat x)$ ranges over $\Theta$ times the unit sphere, which is compact; $k$ is one entry of the gain; $\ell=F_\theta(\bar\varsigma\mid\hat x)$ is a probability, so it is bounded and its averages exist; and its derivative \ref{ray-gradient} is jointly continuous when $f$ is continuous near the threshold radii (the proof checks the details). So
$$\nabla C(K)=-\Big\langle\frac{f(\bar\varsigma)\,\bar\varsigma^{\,3}}{2h}\,\hat g\Big\rangle=-\langle\omega\,\hat g\rangle .$$

**Move 5: read it as "density at the threshold × threshold mean".** This formula is correct but does not yet say what it means. Do the same computation in $h$ instead of $K$. Since $\bar\varsigma=h^{1/2}\hat J^{-1/2}$, $\partial\bar\varsigma/\partial h=\tfrac12h^{-1/2}\hat J^{-1/2}=\bar\varsigma/(2h)$, and Moves 2 and 4 give
$$\frac{\partial C}{\partial h}=\Big\langle\frac{f(\bar\varsigma)\,\bar\varsigma}{2h}\Big\rangle=:f_J(h) .$$
As a function of $h$, $C=\Pr(J\le h)$ is the distribution function of the random cost $J$, so its derivative $f_J(h)$ is the **density of the cost at the threshold**. ([[tool-probability]] derives the one-ray version: along a ray the cost $\varsigma^2\hat J$ has density $f(\bar\varsigma)\bar\varsigma/(2h)$ at $h$.) Now split the integrand of $\nabla C$ into that density times something:
$$\frac{f(\bar\varsigma)\,\bar\varsigma^{\,3}}{2h}\,\hat g=\underbrace{\frac{f(\bar\varsigma)\,\bar\varsigma}{2h}}_{\text{cost density on this ray}}\cdot\underbrace{\bar\varsigma^{\,2}\hat g}_{g\text{ at the threshold start}} .$$
The second factor is the cost gradient $g_z$ of the **threshold start** $z=(\theta,\bar\varsigma\hat x)$, whose cost is exactly $h$: its cost is $\bar\varsigma^2\hat J$ with the start held fixed, so its gain gradient is $\bar\varsigma^2\hat g$. Dividing by $f_J(h)$, when it is positive, turns the ray weights into shares that add up to $1$:
$$\nabla C(K)=-f_J(h)\,\bar g_h,\qquad\bar g_h=\frac{\langle f(\bar\varsigma)\bar\varsigma^{\,3}\hat g/(2h)\rangle}{f_J(h)} ,$$
a weighted average of the threshold starts' cost gradients, each weighted by its ray's share of the cost density at $h$.

**Why this shape (a preview).** [[t3-band]], two stations on, will show that training on the band is steepest ascent of a smoothed version of coverage, whose gradient has the same shape: (mass per unit cost in the band) times (mean gradient over the band). Nothing on this page depends on that result. Once both are in this shape, [[t3-rate]] only has to compare two **means**, the band mean $b$ and the threshold mean $\bar g_h$; their distance is the band error $\epsilon_B$.

**Move 6: the rate along a direction.** For a unit direction $V$, the directional derivative is the inner product with the gradient ([[tool-matrix-gradient]]):
$$\dot c(V)=\langle\nabla C(K),V\rangle=f_J(h)\,\langle\bar g_h,-V\rangle=\big\langle\omega\,a(V)\big\rangle,\qquad a(V)=-\langle\hat g,V\rangle .$$
$a(V)$ is the **alignment** of the unit start: the rate at which a step along $V$ lowers its unit cost. The last form says that each ray contributes its threshold weight times its alignment; [[t3-radius]] uses exactly this form. (Do not confuse $a_i=a(\hat D_i)$, one ray's alignment, with the band rate $\bar a_i$ of [[t3-turn]], an average over the training band.)

### Statement {#statement}

::: theorem {#thm-edge} Coverage moves only at the acceptance edge (report: Theorem `stage3_edge`, ray form; with the audit's added hypothesis F2)
Assume:

- $\Theta$ is compact, $A(\theta)$ and $B(\theta)$ are continuous, and $P_H(K,\theta)\succ0$ for every $\theta\in\Theta$;
- the start is $x=\varsigma\hat x$, where $\hat x$ has a law $\nu_\theta$ on the unit sphere that depends measurably on $\theta$, and, given $\hat x$, the radius has on the threshold annulus a density $f_\theta(\varsigma\mid\hat x)$ that is $C^2$ in $\varsigma$ and jointly continuous with its first two derivatives in $(\theta,\hat x,\varsigma)$; the start law does not depend on $K$.

Then $C$ is differentiable at $K$, and

$$\begin{aligned}\nabla C(K)&=-\Big\langle\frac{f_\theta(\bar\varsigma\mid\hat x)\,\bar\varsigma^{\,3}}{2h}\,\hat g\Big\rangle,\\ \frac{\partial C}{\partial h}&=f_J(h)=\Big\langle\frac{f_\theta(\bar\varsigma\mid\hat x)\,\bar\varsigma}{2h}\Big\rangle .\end{aligned} \label{edge-gradient}$$

If in addition $f_J(h)>0$, put $\bar g_h=\langle f_\theta(\bar\varsigma\mid\hat x)\bar\varsigma^3\hat g/(2h)\rangle/f_J(h)$. Then $\nabla C(K)=-f_J(h)\,\bar g_h$, and for every unit direction $V$

$$\begin{aligned}\dot c(V)&=\lim_{s\to0}\frac{C(K+sV)-C(K)}{s}\\&=f_J(h)\,\langle\bar g_h,-V\rangle=\langle\omega\,a(V)\rangle .\end{aligned}$$
:::

**The name.** The first-order change of coverage is built from the **acceptance edge** alone, the conditions with $J_K(z)=h$; in ray form these are the threshold starts $\bar\varsigma\hat x$, one per ray. The report's title says "robustness edge" because the same average can be regrouped start by start: each start $x$ contributes through its robustness edge $\Gamma_x(h)$, the plants at which $x$ sits exactly at the threshold. That regrouping is the parameter-space form ([[t3-edge-parameter]], \ref{parameter}). The acceptance edge is made of all the pairs $(\theta,x)$ with $\theta$ in the robustness edge $\Gamma_x(h)$ of $x$.

**"Differentiable at $K$"** means that one matrix $\nabla C(K)$ gives a good linear prediction for **every** small change of gain at once:

$$C(K+\Delta)=C(K)+\langle\nabla C(K),\Delta\rangle+o(\|\Delta\|),$$

where $o(\|\Delta\|)$ stands for a remainder that, divided by $\|\Delta\|$, tends to $0$ as $\Delta\to0$, whichever way $\Delta$ shrinks. In words: the error of the linear prediction is small compared with the size of the change, with one bound that serves all directions together. The directional rates follow by taking $\Delta=sV$ with a unit $V$: then $\|\Delta\|=s$, and dividing by $s$ gives $\dot c(V)=\lim_{s\to0}[C(K+sV)-C(K)]/s=\langle\nabla C(K),V\rangle$, the rate of [[tool-matrix-gradient]]'s directional-derivative theorem. The converse is weaker: a rate along each line separately does not by itself give one bound for all directions. The walkthrough only uses the directional rates, but the proof gives the stronger statement: it shows that the partial derivatives of $C$ exist and are continuous near $K$, and a standard theorem of multivariable calculus (not proved here) says that continuous partial derivatives imply differentiability in this sense.

::: remark
**What $\bar g_h$ means, and what it does not.** The report writes $\bar g_h=\mathbb E_\mu[g_z\mid J=h]$. The event $J=h$ has probability $0$, so this is **not** "$\mathbb E[g\,\mathbf 1\{J=h\}]$ divided by $\Pr(J=h)$", which is $0/0$. It is a ratio of two densities at the level $h$: the density of the $g$-weighted mass divided by the density $f_J(h)$ of the cost. Equivalently, it is the limit of the mean gradient over the thin band $|J-h|\le w$ as $w\to0$, which is what [[t3-band]] (ii), later on the route, studies (audit F9, trap T2). It needs $f_J(h)>0$ (audit F2); without that, $\bar g_h$ is undefined, and so is the band error $\epsilon_B$ of [[t3-rate]].
:::

### Proof {#proof}

::: proof
Fix the parent gain $K$. All averages $\langle\cdot\rangle$ are over $(\theta,\hat x)\in\Theta\times\mathbb S^{n-1}$, which is compact.

*Step 1: rays.* For each $(\theta,\hat x)$, $J_{K'}(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x;K')$ for every gain $K'$ ([[tool-polar]], homogeneity). Since $P_H(K',\theta)\succ0$, $\hat J>0$, and the start is accepted exactly when $\varsigma\le\bar\varsigma(K')=\sqrt{h/\hat J(K')}$. Given $(\theta,\hat x)$, the probability of that is $F_\theta(\bar\varsigma(K')\mid\hat x)$. Averaging over $(\theta,\hat x)$ gives \ref{ray-coverage} at every gain $K'$ for which $P_H(K',\theta)\succ0$.

*Step 2: smoothness in the gain.* $P_H(K',\theta)$ is built by the recursion $S_{j+1}=W_{K'}+G_{K'}^\top S_jG_{K'}$ from $W_{K'}=Q+K'^\top RK'$ and $G_{K'}=A(\theta)-B(\theta)K'$, so its entries are polynomials in the entries of $K'$ whose coefficients are continuous in $\theta$. Hence $\hat J(K';\theta,\hat x)$ and all its derivatives in $K'$ are continuous in $(K',\theta,\hat x)$. At $K'=K$, $\hat J$ is continuous and positive on the compact set $\Theta\times\mathbb S^{n-1}$, so it is at least some $c_0>0$; by uniform continuity it stays above $c_0/2$ for all $K'$ in a small closed ball $\mathcal K$ around $K$. On $\mathcal K$, $\bar\varsigma=\sqrt{h/\hat J}$ is therefore a smooth function of $K'$, jointly continuous with its gain derivatives in $(K',\theta,\hat x)$.

*Step 3: the edge stays in the annulus.* The ratio $\bar\varsigma(K')/\bar\varsigma(K)$ is continuous on the compact set $\mathcal K\times\Theta\times\mathbb S^{n-1}$ and equals $1$ at $K'=K$. By uniform continuity, after shrinking $\mathcal K$, it stays strictly between $\sqrt{2/3}$ and $\sqrt2$. So for every gain in $\mathcal K$, every cut-off radius lies inside the annulus of the parent, where the density is continuous.

*Step 4: Leibniz on each ray.* With $\varsigma_{\rm in}=\sqrt{2/3}\,\bar\varsigma(K)$, fixed for each ray, $F(\bar\varsigma(K'))=F(\varsigma_{\rm in})+\int_{\varsigma_{\rm in}}^{\bar\varsigma(K')}f(t)\,dt$ for $K'\in\mathcal K$. The first term does not depend on $K'$. By the Leibniz rule and the chain rule, the second has partial derivatives $f(\bar\varsigma(K'))\,\partial\bar\varsigma/\partial K'_{ij}$.

*Step 5: the radius gradient.* As in Move 3, $d\bar\varsigma/d\hat J=-\tfrac12h^{1/2}\hat J^{-3/2}=-\bar\varsigma^3/(2h)$, so $\nabla_{K'}\bar\varsigma=-\bar\varsigma^3\hat g(K')/(2h)$, \ref{radius-gradient}. Each ray's accepted mass has the gradient $-f(\bar\varsigma)\bar\varsigma^3\hat g/(2h)$, \ref{ray-gradient}, at every $K'\in\mathcal K$.

*Step 6: swap the derivative and the average.* Fix an entry $(i,j)$ and move only $K'_{ij}$. Check the three hypotheses of the differentiation-under-the-average theorem of [[tool-integrals]] (recalled in Move 4), with $\mathcal V=\Theta\times\mathbb S^{n-1}$. The ray's accepted mass $F(\bar\varsigma(K'))$ is a probability, so it is bounded and its averages exist. By Steps 4 and 5 it is differentiable in $K'_{ij}$ for every ray. Its derivative $-f(\bar\varsigma)\bar\varsigma^3\hat g_{ij}/(2h)$ is jointly continuous in $(K'_{ij},\theta,\hat x)$, because $f$ is jointly continuous on the annulus (where Step 3 keeps $\bar\varsigma$) and $\bar\varsigma$, $\hat g$ are continuous (Step 2). The accepted mass itself need not be continuous in the direction, since the radius law off the annulus is arbitrary; the theorem does not ask for that. It gives $\partial C/\partial K'_{ij}=\langle-f(\bar\varsigma)\bar\varsigma^3\hat g_{ij}/(2h)\rangle$ throughout $\mathcal K$. The same joint continuity, averaged over a compact set, makes these partial derivatives continuous in $K'$. A function whose partial derivatives exist and are continuous near a point is differentiable there in the sense defined after the statement, $C(K+\Delta)=C(K)+\langle\nabla C(K),\Delta\rangle+o(\|\Delta\|)$, with the gradient made of those partials (the standard theorem recalled there). This is the first line of \ref{edge-gradient}.

*Step 7: the derivative in $h$.* Repeat Steps 4–6 with $h$ in place of $K'_{ij}$: $\partial\bar\varsigma/\partial h=\bar\varsigma/(2h)$, so $\partial C/\partial h=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$. Since $h\mapsto C=\Pr(J\le h)$ is the distribution function of $J$, this is the density $f_J(h)$ of $J$ at $h$. This is the second line of \ref{edge-gradient}.

*Step 8: the factored form.* If $f_J(h)>0$, the definition of $\bar g_h$ gives $\langle f\bar\varsigma^3\hat g/(2h)\rangle=f_J(h)\,\bar g_h$, hence $\nabla C(K)=-f_J(h)\bar g_h$.

*Step 9: the directional rate.* $C$ is differentiable at $K$, so $s\mapsto C(K+sV)$ has derivative $\langle\nabla C(K),V\rangle$ at $s=0$ ([[tool-matrix-gradient]], directional derivative); the limit exists from both sides. Then $\langle\nabla C,V\rangle=-f_J(h)\langle\bar g_h,V\rangle=f_J(h)\langle\bar g_h,-V\rangle$, and also $\langle\nabla C,V\rangle=\langle-\omega\langle\hat g,V\rangle\rangle=\langle\omega\,a(V)\rangle$.
:::

The proof never used $C^2$: continuity of the density near the threshold radii is enough here. The second derivatives are needed only by the explicit radius ([[t3-radius]]), which is why Definition `stage3_domain` asks for them.

### Coverage moves only at the acceptance edge: the slivers {#slivers}

Here is the same theorem as a picture, for one step $K\to K+sV$ of small length $s$. On each ray, the cut-off radius moves from $\bar\varsigma$ to about $\bar\varsigma+s\,\langle\nabla\bar\varsigma,V\rangle=\bar\varsigma+s\,\frac{\bar\varsigma^3}{2h}\,a(V)$, by \ref{radius-gradient}. Starts well inside the old segment stay accepted, and starts well outside stay rejected. Only the starts in the thin **sliver** between the old and new radius change status.

- Where $a(V)>0$ (the step lowers the unit cost of this ray), the edge moves outward, and the sliver is **gained**: those starts become accepted.
- Where $a(V)<0$, the edge moves inward, and the sliver is **lost**.

The sliver's mass is about the density at the edge times its width, $f(\bar\varsigma)\cdot s\frac{\bar\varsigma^3}{2h}a(V)=s\,\omega\,a(V)$. Adding over rays, gained minus lost is about $s\langle\omega\,a(V)\rangle=s\,\dot c(V)$. The rate is the net sliver mass per unit step. Both the width and the mass are proportional to $s$, which is why the ratio has a limit.

In E1, for a step along the targeted direction $\hat D_1$ ([[t3-turn]]), the engine gives:

- $s=0.1$: gained mass $0.003712$, lost mass $0.000134$, net $0.003577$; net$/s=0.03577$.
- $s=0.01$: gained $0.0003866$, lost $0.0000125$; net$/s=0.03741$.
- The limit is $\dot c_1=0.03759$.

Along the background direction $\hat D_0$, at $s=0.1$, gained $0.002583$ and lost $0.0000089$: net$/s=0.02575$, against $\dot c_0=0.02642$. Most rays gain under both steps in E1; the losses sit on particular plants and directions, which the figure below lets you find.

### Worked example: the formula against a finite difference {#example}

::: example {#ex-e1} E1 at its parent gain
All numbers are computed by the engine `RL.coverage` (`coverage()` and `arms()` on the pinned example E1, at $32$ θ-nodes $\times$ $128$ directions), rounded as shown.

- **The theorem's quantities.** $C(K)=0.7000$, $f_J(h)=0.03234$, $\bar g_h=[1.1308\ \ {-0.2855}]$ with $\|\bar g_h\|=1.166$, so $\nabla C(K)=-f_J(h)\bar g_h=[-0.036569\ \ 0.0092316]$.
- **Against finite differences in $K$.** Changing one entry of $K$ by $\pm10^{-4}$ and taking the centered difference of $C$ gives $[-0.036569\ \ 0.0092316]$: the same to all eight digits shown.
- **Against a finite difference in $h$.** The centered difference of $C$ in $h$ with step $10^{-3}$ is $0.03233835$, equal to $f_J(h)=0.03233835$.
- **Directional rates.** With the unit directions of [[t3-turn]], $\dot c_0=\langle\nabla C,\hat D_0\rangle=0.026420$ and $\dot c_1=\langle\nabla C,\hat D_1\rangle=0.037594$. Equivalently, $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$, or the average $\langle\omega a_i\rangle$ over all $4{,}096$ rays; all three agree.
- **The forward quotient $[C(K+s\hat D_1)-C(K)]/s$.** $0.01825$ at $s=1$, $0.03577$ at $s=0.1$, $0.03741$ at $s=0.01$ and $0.03758$ at $s=0.001$, approaching $\dot c_1=0.03759$. For $\hat D_0$: $0.01853$, $0.02575$, $0.02635$ and $0.02641$, approaching $\dot c_0=0.02642$. Each tenfold smaller step makes the gap about ten times smaller: the error is of first order in $s$.
- **One ray by hand.** Take the plant node $\theta=0.9931$ and $\hat x=(1,0)$. The engine gives $\hat J=5.398$, so $\bar\varsigma=\sqrt{10.161/5.398}=1.3720$, $f(\bar\varsigma)=1.3720\,e^{-1.3720^2/2}=0.5353$ and $\omega=0.5353\times1.3720^3/(2\times10.161)=0.06802$. Its unit-cost gradient is $\hat g=[0.9072\ \ {-0.4857}]$, so its alignments are $a_0=-\langle\hat g,\hat D_0\rangle=0.5218$ and $a_1=-\langle\hat g,\hat D_1\rangle=1.0152$. This ray contributes $\omega a_1=0.0691$ to the average that makes $\dot c_1$.

**Accuracy.** These numbers are exact (to rounding) for the quadrature law, which is itself a finite law that the theorem covers. Doubling the θ-nodes or the directions changes $C$ by less than $6\times10^{-15}$, $f_J(h)$ by $3\times10^{-16}$ and $\dot c_i$ by less than $10^{-15}$ (engine `quadError`). That is a refinement estimate, not a bound; by this estimate, the continuous law gives the same digits.

**What the example does and does not show.** It checks the arithmetic of the formula on one family and one gain; the theorem itself is the proof above. E1 was chosen by a declared search for its turn ([[t3-turn]]), not for anything about this theorem, which holds for every family in its domain.
:::

### See it {#figure}

::: figure {#fig-edge-sweep}
{{edge-sweep}}
E1. **Left:** the start plane of one plant (choose it with the θ slider). The solid curve is the parent's acceptable ellipse $\{x:x^\top P_H(K,\theta)x\le h\}$; the dashed curve is the edge after the step $K+s\hat D_i$. Between them, green slivers are gained starts and red, dash-outlined slivers are lost starts; faint circles mark radii $1$, $2$ and $3$ of the Gaussian start. The slivers are thin, so by default each ray's edge shift is drawn ten times wider than it is (the buttons switch to **true widths** or ×100). The magnified curve is then no longer an ellipse, and at large $s$ its shape is exaggerated; every number in the readout uses the true step. **Right:** the rose of the per-direction contribution $\omega\,a_i$, averaged over plants, drawn as a radius in each start direction; the dashed circle is its mean over directions, which is $\dot c_i$, and the faint curve is the other arm's rose. Slide $s$ down (it is logarithmic) and watch the quotient $[C(K+s\hat D_i)-C(K)]/s$ approach $\dot c_i$ in the readout (the "ratio" is the quotient divided by $\dot c_i$), while the slivers thin out. The readout's per-plant rate is that plant's average of $\omega\,a_i$ over directions only. Light plants (θ near $0.5$) lose starts under the targeted step in many directions; heavy plants gain.
:::

### Non-examples {#non-examples}

**A fixed start radius: no density, no gradient.** The ray form needs a radial density at the threshold radius. If the radius is fixed, the accepted mass on a ray is $0$ or $1$: a step function of $K$ again. On a finite law, coverage is then piecewise constant. The three-plant example E2 of [[t3-turn]] has a fixed start $x=1$ and three plants. At $K=0$ its coverage is $2/3$, and it stays $2/3$ for all nearby gains, so its derivative is $0$. Yet a step of length $0.02$ along E2's targeted direction gives coverage $1$, while the background step of the same length stays at $2/3$ (engine fixture test). The first-order theory sees nothing here; finite-step certificates are needed ([[t3-grid-certificates]]). With a fixed radius but a **continuous** plant law, coverage can still change smoothly through $\theta$. The ray-form proof does not cover that case, and whether the report's edge formula gives its gradient is open (Remark `stage3_scope`; both auditors).

**A threshold that no start can reach: $f_J(h)=0$.** This is the example of [[t3-acceptance]]. Keep E1's plants, gain and $h$, but draw starts uniformly from the disk of radius $0.5$. On E1's quadrature rays the smallest threshold radius at $K$ is $1.133$, so every start is accepted: $C(K)=1$, and $C=1$ still after a step of $0.1$ along $\hat D_1$ (engine). The radius density is $0$ on every threshold annulus (its inner radius is at least $\sqrt{2/3}\times1.133=0.925>0.5$), which is smooth, so the theorem's hypotheses hold and \ref{edge-gradient} correctly gives $\nabla C(K)=0$ and $f_J(h)=0$. But now $\bar g_h$ would be $0/0$: there is no threshold mean, no band error $\epsilon_B$, and the strict conclusions of [[t3-rate]] ("targeting has the larger rate", "$\dot c_1>0>\dot c_0$") are false, since every rate is $0$. This is why the audit adds the hypothesis $f_J(h)>0$ wherever $\bar g_h$ is used (F2).

### The edge in parameter space (optional branch) {#parameter}

The same density can be computed the other way round: hold a start $x$ fixed and slide the plant parameter. The **robustness edge** of that start is the set of plants at which it sits exactly on the threshold, $\Gamma_x(h)=\{\theta:J_K(\theta,x)=h\}$. For a scalar $\theta$ with joint density $\rho(\theta,x)$, a cost window of width $d\tau$ is a θ-window of width $d\tau/|\partial_\theta J|$, so each edge point carries the weight $\rho/|\partial_\theta J|$, and edge points where the cost hardly depends on $\theta$ are over-weighted. [[t3-edge-parameter]] develops this form. It does **not** teach the report's [Edge regular] hypothesis, which the audit found unusable (F4); it teaches the audit's direct proof, one one-dimensional change of variables per direction, labelled as a proof from the audit that is not yet in the report. The explicit radius uses only the ray form on this page.

### Assumptions and where they enter {#assumptions}

- **$P_H(K,\theta)\succ0$ for every plant.** Move 1 and Step 1: each ray meets the acceptable set in one segment $[0,\bar\varsigma]$ with $\bar\varsigma$ finite. Step 2: $\hat J>0$ makes $\bar\varsigma=\sqrt{h/\hat J}$ smooth.
- **$\Theta$ compact; $A$, $B$ continuous.** Steps 2, 3 and 6: uniform continuity on $\Theta\times\mathbb S^{n-1}$ keeps the edge inside the annulus for nearby gains and lets the derivative pass inside the average. On a finite plant set it is automatic.
- **A radial density near the threshold radii, jointly continuous.** Moves 2 and 4, Steps 4 and 6. Only continuity is used here; the $C^2$ part serves [[t3-radius]]. Off the annulus the radius law is arbitrary.
- **The start law does not depend on $K$.** Move 2: the Leibniz rule has a single term. If the start density moved with the gain, a second term $\int\partial_Kf$ would appear.
- **A measurable direction law.** So that $\langle\cdot\rangle$ is an average at all (audit F8).
- **$f_J(h)>0$** (audit F2). Only to define $\bar g_h$ and the factored form; the first line of \ref{edge-gradient} holds without it.
- **Not used:** a density in $\theta$, a lower bound on $|\partial_\theta J|$ (both only for the parameter-space form), anything about training, and any finite step. The theorem is a statement about the derivative at $K$.

### Status {#status}

- **Proved in the notes.** The theorem-chain note T5 gives the complete proof for Euclidean start densities and finite plant sets: polar coordinates, the Leibniz rule, and differentiation under the integral over the compact sphere. The report's domain is more general (direction laws, radial densities, continuous plant laws); its ray-form sketch covers it, and the proof above writes that sketch out. The notes assert the general case (explicit-radius note, §4) without a separate proof.
- **Audited by an agent.** Auditor A (`audit/links-1-4.md`, §2.6) re-derived the ray form and found it correct, with an added hypothesis: $f_J(h)>0$ wherever $\bar g_h$ is used (F2), and the conditioning wording (F9). The audit judged the report's sketch complete enough to stand as the proof. This is an agent's check, not the author's; the source status stays **pending**.
- **Report text pending the author's revision** for F2 and F9.
- **Checked numerically.** Audit check 2: $24$ cases over three start laws (isotropic Gaussian; a $7$-direction grid with θ-dependent weights, a log-normal radius and a plant law with atoms; an anisotropic Gaussian), gradient against finite differences to $4.6\times10^{-10}$ and $f_J(h)$ to $3.3\times10^{-11}$ (relative). The engine's tests check $\nabla C$ in $K$ and $f_J$ in $h$ against finite differences. E1 above. Passing checks are evidence, not a proof.
- **Literature.** The ray and edge forms resemble known sensitivity formulas for probability functions (for example, work by Uryasev, and by Kibzun and Kan). A literature check is pending, and no novelty is claimed.

### Exercises {#exercises}

::: question
**Derive $\nabla\bar\varsigma$, then $\partial\bar\varsigma/\partial h$.** (a) Starting from $\bar\varsigma=\sqrt{h/\hat J}$, derive $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$ without looking at Move 3, saying which rule each step uses, and check it on the E1 ray of the worked example: $h=10.161$, $\bar\varsigma=1.3720$, $\hat g=[0.9072\ \ {-0.4857}]$. (b) Derive $\partial\bar\varsigma/\partial h$ in the same way, and use it to show that the accepted mass on one ray grows with $h$ at the rate $f(\bar\varsigma)\bar\varsigma/(2h)$.
---
(b) first, since it is shorter: $\bar\varsigma=h^{1/2}\hat J^{-1/2}$ with $\hat J$ held fixed, so $\partial\bar\varsigma/\partial h=\tfrac12h^{-1/2}\hat J^{-1/2}=\bar\varsigma/(2h)$, and by the Leibniz rule $\partial_hF(\bar\varsigma)=f(\bar\varsigma)\,\bar\varsigma/(2h)$, the one-ray cost density of Move 5. On the worked ray, $\bar\varsigma/(2h)=1.3720/20.322=0.06751$ and $f(\bar\varsigma)\bar\varsigma/(2h)=0.5353\times0.06751=0.03614$.

(a)
Power rule: $\bar\varsigma=h^{1/2}\hat J^{-1/2}$, so $d\bar\varsigma/d\hat J=-\tfrac12h^{1/2}\hat J^{-3/2}$. Substitute $\hat J=h/\bar\varsigma^2$, so $\hat J^{-3/2}=\bar\varsigma^3h^{-3/2}$ and $d\bar\varsigma/d\hat J=-\bar\varsigma^3/(2h)$. Chain rule in each entry: $\partial\bar\varsigma/\partial K_{ij}=(d\bar\varsigma/d\hat J)(\partial\hat J/\partial K_{ij})$; collect the entries into a matrix to get $-\bar\varsigma^3\hat g/(2h)$. On the ray: $\bar\varsigma^3/(2h)=2.5825/20.322=0.12708$, so $\nabla\bar\varsigma=-0.12708\times[0.9072\ \ {-0.4857}]=[-0.1153\ \ 0.0617]$. A centered finite difference of $\sqrt{h/\hat J}$ in each entry of $K$ (step $10^{-6}$, engine `cost()`) gives $[-0.11528\ \ 0.06172]$.
:::

::: question
**The cost density on one ray.** For the Rayleigh radius, show that the density at $h$ of the cost $\varsigma^2\hat J$ along one ray, $f(\bar\varsigma)\bar\varsigma/(2h)$, equals $e^{-h/(2\hat J)}/(2\hat J)$. Evaluate it for the worked-example ray ($\hat J=5.398$).
---
$f(\bar\varsigma)\bar\varsigma=\bar\varsigma^2e^{-\bar\varsigma^2/2}$ and $\bar\varsigma^2=h/\hat J$, so $f(\bar\varsigma)\bar\varsigma/(2h)=\frac{h/\hat J}{2h}e^{-h/(2\hat J)}=e^{-h/(2\hat J)}/(2\hat J)$: along one ray the cost of a Gaussian start is exponential with mean $2\hat J$. For $\hat J=5.398$: $e^{-10.161/10.797}/10.797=0.3902/10.797=0.03614$, and the engine's $f(\bar\varsigma)\bar\varsigma/(2h)$ is $0.03614$. Averaging this over all rays gives $f_J(h)=0.03234$.
:::

::: question
**Why only the edge?** Suppose the start density depended on the gain, $f(\varsigma;K)$. What extra term would the derivative of $F(\bar\varsigma)$ have, and what would it mean?
---
By the Leibniz rule with a moving integrand, $\partial_K\int_0^{\bar\varsigma(K)}f(t;K)\,dt=f(\bar\varsigma;K)\,\nabla_K\bar\varsigma+\int_0^{\bar\varsigma}\nabla_Kf(t;K)\,dt$. The second term collects changes of the start law everywhere inside the accepted segment, not only at its edge. In Stage 3 the start law is part of the evaluation protocol and does not depend on the controller, so the term is zero, and only the edge moves coverage.
:::

::: question
**From the gradient to the rose.** Show that $\dot c(V)=\langle\omega\,a(V)\rangle$ follows from $\nabla C=-\langle\omega\hat g\rangle$. In the figure, which rays of the selected plant are lost, and what is the sign of their alignment?
---
$\dot c(V)=\langle\nabla C,V\rangle=\langle-\omega\langle\hat g,V\rangle\rangle=\langle\omega(-\langle\hat g,V\rangle)\rangle=\langle\omega\,a(V)\rangle$, using linearity of the average and of the inner product. A ray loses starts when its edge moves inward, $\langle\nabla\bar\varsigma,V\rangle=\frac{\bar\varsigma^3}{2h}a(V)<0$, that is, when $a(V)<0$: the step raises that ray's unit cost. Since $\omega>0$ wherever the density is positive, such rays contribute negatively to $\dot c(V)$. In E1, for the light plant $\theta=0.837$, $28$ of the $128$ directions have $a_1<0$ (engine `constants().perPair`), and the figure shades their slivers red.
:::

::: question
**How fast the quotient converges.** In E1 along $\hat D_1$, the forward quotients are $0.03577441$, $0.03741385$ and $0.03757640$ at $s=0.1$, $0.01$ and $0.001$, and $\dot c_1=0.03759445$ (engine, 8 decimals). Compute (quotient $-\dot c_1$)$/s$ at each $s$. What does its near-constancy say about $C(K+s\hat D_1)$?
---
$(0.03577441-0.03759445)/0.1=-0.01820$, $(0.03741385-0.03759445)/0.01=-0.01806$ and $(0.03757640-0.03759445)/0.001=-0.01805$. A nearly constant value means that $C(K+s\hat D_1)\approx C(K)+s\dot c_1-0.018\,s^2$, where $-0.018$ is half the second derivative of $C$ along $\hat D_1$: the quotient is about $\dot c_1-0.018\,s$, so its error shrinks like $s$. A centered quotient cancels the $s^2$ term; at $s=0.01$ it gives $0.0375943$. The second-order terms are what [[t3-radius]] must control to turn a rate into a guarantee for a finite step.
:::

::: question
**The unreachable threshold.** In the uniform-disk example above, what does each of $\nabla C(K)$, $f_J(h)$, $\bar g_h$ and $\dot c(V)$ equal? Which conclusion of [[t3-rate]] fails, and which hypothesis rules the example out?
---
Every start is accepted at every gain near $K$, so $C\equiv1$ there: $\nabla C(K)=0$, $f_J(h)=0$ and $\dot c(V)=0$ for every $V$, all as \ref{edge-gradient} says. $\bar g_h=0/0$ is undefined (the engine returns `null` for it). Corollary `stage3_rate` claims $\dot c_1>\dot c_0$ when $M_\lambda>\epsilon_B$, but $\epsilon_B=\|b-\bar g_h\|$ is undefined and $\dot c_1=\dot c_0=0$. The hypothesis $f_J(h)>0$ (audit F2) excludes the example.
:::

### Where it is used {#uses}

- [[t3-rate]]: $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$, compared through $\bar g_h=b+(\bar g_h-b)$ with the turn lemma.
- [[t3-band]]: the same shape, (mass per unit cost) × (mean gradient), and the level means $\bar g_\tau$ obtained by replacing $h$ with $\tau$.
- [[t3-radius]]: the reduction to rays \ref{ray-coverage}, and the first-order term $s\langle\omega a_i\rangle=s\dot c_i$ with $\omega=-\varphi'(\hat J)$.
- [[t3-edge-parameter]]: the same density computed by sliding $\theta$.

## Card

### Statement {#statement}

Compact $\Theta$, continuous $A$, $B$, $P_H(K,\theta)\succ0$; starts $x=\varsigma\hat x$ with a measurable direction law and, given $\hat x$, a radial density $f$ that is $C^2$ and jointly continuous on the threshold annulus; start law independent of $K$. With $\bar\varsigma=\sqrt{h/\hat J}$ and $\hat g=\nabla_K\hat J$, $C$ is differentiable at $K$ and

$$\nabla C(K)=-\Big\langle\tfrac{f(\bar\varsigma)\bar\varsigma^3}{2h}\hat g\Big\rangle,\qquad f_J(h)=\partial_hC=\Big\langle\tfrac{f(\bar\varsigma)\bar\varsigma}{2h}\Big\rangle .$$

If $f_J(h)>0$ (audit F2): $\nabla C=-f_J(h)\bar g_h$ with $\bar g_h$ the density-weighted mean gradient of the threshold starts, and $\dot c(V)=f_J(h)\langle\bar g_h,-V\rangle=\langle\omega\,a(V)\rangle$ with $\omega=f(\bar\varsigma)\bar\varsigma^3/(2h)$ and $a(V)=-\langle\hat g,V\rangle$.

### Intuition and example {#intuition}

- Each ray meets the acceptable set in $[0,\bar\varsigma]$, so coverage is $\langle F(\bar\varsigma)\rangle$, and the gain only moves the edge.
- A step gains a thin sliver where it lowers a ray's unit cost and loses one where it raises it; net sliver mass per unit step is $\dot c(V)$.
- "Density at the threshold × threshold mean": the same shape as the band lemma, so link 4 compares two means.
- E1: $C=0.700$, $f_J(h)=0.03234$, $\bar g_h=[1.1308\ \ {-0.2855}]$, $\dot c_0=0.02642$, $\dot c_1=0.03759$; $[C(K+s\hat D_1)-C(K)]/s=0.03577$, $0.03741$, $0.03758$ at $s=0.1$, $0.01$, $0.001$.

### Assumptions and domain {#assumptions}

- $P_H\succ0$ (rays meet the set in one segment); compact $\Theta$ and continuity (swap of derivative and average).
- A radial density near the threshold radii (only continuity used here; $C^2$ for the radius theorem); start law independent of $K$.
- $f_J(h)>0$ for $\bar g_h$ (audit F2).
- Fails for a fixed radius (no density; coverage piecewise constant on a finite law); the fixed-radius, continuous-θ case is open.
- A first-order statement at $K$; nothing about a finite step.

### Proof sketch {#proof}

1. Homogeneity: $J=\varsigma^2\hat J$, so $C=\langle F(\bar\varsigma)\rangle$.
2. Leibniz: $\nabla F(\bar\varsigma)=f(\bar\varsigma)\nabla\bar\varsigma$; chain rule: $\nabla\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$.
3. Continuity on the compact $\Theta\times\mathbb S^{n-1}$ keeps the edge in the annulus and lets $\nabla$ pass inside $\langle\cdot\rangle$.
4. The same computation in $h$ gives $f_J(h)$; factor it out to get $\bar g_h$.

Status: proved in the notes for Euclidean densities (T5), the general sketch written out here; audited by an agent (correct, with F2 and F9); report text pending the author's revision; checked numerically (audit check 2, engine tests). Source review pending.

### Where it is used {#uses}

[[t3-rate]] (rates $\dot c_i$), [[t3-band]] (same shape), [[t3-radius]] (ray reduction and first-order term), [[t3-edge-parameter]] (the θ form).
