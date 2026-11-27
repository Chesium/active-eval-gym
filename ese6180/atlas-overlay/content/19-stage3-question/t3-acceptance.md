+++
summary = "A condition is accepted when its H-step cost is at most a threshold. Coverage is the probability of acceptance. Along each ray a start is accepted exactly up to one threshold radius, so coverage is an average of one radial CDF value per ray. Acceptance is a third boundary, distinct from stability of the plants and from the Stage 2 certificate guard."
prereqs = ["t3-setting", "tool-polar", "tool-probability"]
time = "discrete"
sources = [
  { text = "Stage 2/3 report draft: acceptability, the acceptable set and cost coverage; the threshold radius and annulus; the density of the cost at the threshold", kind = "personal note", locator = "02_problem_formulation.tex, Definition stage2_performance (sha256 45851d96); 05b_stage3_boundary_targeting.tex, Definition stage3_domain, the threshold-radius paragraph and Theorem stage3_edge (sha256 22ac7cc1)", review = "pending" },
  { text = "Stage 1/2 report draft: verified decrease margins, the admissible gain change (the Stage 2 guard), and guard-limited steps", kind = "personal note", locator = "02_problem_formulation.tex, Theorem foundation_verification and Definition stage2_admissibility (sha256 45851d96); 05_theoretical_results.tex, Proposition stage3_direction (sha256 e2b6f9b5)", review = "pending" },
  { text = "Audit of links 1–4 (Auditor A): the missing hypothesis that some reference mass sits at the threshold, and the fixed-radius trap", kind = "personal note", locator = "ese6180/atlas-overlay/audit/links-1-4.md, finding F2 and beginner trap T14", review = "pending" },
  { text = "Eigenvalue test for stability of a linear map, operator norm of a rank-one matrix, and the piecewise-constant coverage of a finite law: standard facts, stated or proved in this lesson", kind = "bridge explanation", locator = "t3-acceptance Textbook, sections on the three boundaries and on the fixed radius", review = "pending" },
]
+++

## Textbook

### Which conditions does a gain handle? {#question}

[[t3-setting]] gave every condition $z=(\theta,x)$, a perturbed plant with a start, a cost $J(z)$ for running the gain $K$ for $H$ steps. A designer cares less about the cost of one condition than about **how many conditions the gain handles well enough**. This station makes that precise:

- **acceptance**: a condition is acceptable when its cost is at most a threshold;
- **coverage**: the probability that a randomly drawn condition is acceptable;
- **the acceptance edge**: the conditions exactly at the threshold, where coverage can change.

It then separates acceptance from two other boundaries that also limit a gain: stability of the plants, and the certificate guard of Stage 2. Two questions run through the station:

- Can an **unstable** plant have an **accepted** start?
- Can a **stable** plant have a **rejected** start?

On E1 the answer to both is yes, and \ref{two-questions} shows why: the horizon $H$ is finite, and acceptance depends on the size of the start.

**Recalled from [[t3-setting]].** The cost is $J(z)=x^\top P_H(K,\theta)\,x$, where $P_H$ is the $H$-step cost matrix. A start is $x=\varsigma\hat x$, a radius $\varsigma>0$ times a unit direction $\hat x$, and $J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$, where $\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\,\hat x$ is the unit cost. Conditions are drawn from the reference law $\mu$: a plant from $\mu_\Theta$, a direction from $\nu_\theta$, then a radius with density $f$ and CDF $F$. E1 is the cart of uncertain mass $\theta\in[0.5,2.5]$, with gain $K_{\rm E1}=[2.3689\ \ 3.0373]$, $H=6$ and isotropic Gaussian starts.

### Acceptance and coverage {#acceptance}

Fix a **threshold** $h>0$, a number in the units of cost.

::: definition {#def-coverage} Acceptance, acceptable set, coverage
A condition $z$ is **accepted** by the gain $K$ when $J(z)\le h$, and **rejected** otherwise. The **acceptable set** of $K$ is
$$S_K=\{z\in\Omega:\ J(z)\le h\},$$
and the **coverage** of $K$ is its probability under the reference law:
$$C(K)=\mu(S_K)=\mathbb E_\mu\big[\mathbf 1\{J(z)\le h\}\big]. \label{eq-cov}$$
:::

The indicator $\mathbf 1\{J\le h\}$ is $1$ on accepted conditions and $0$ on rejected ones, and the average of an indicator is the probability of its event ([[tool-probability]]). The report writes $C_J(K)$ and $S^J_K$; the subscript $J$ records that acceptance is judged by the cost, not by a certificate.

Three things stay fixed while $K$ varies: the threshold $h$, the horizon $H$ and the reference law $\mu$. Only the costs move. In particular, the reference law never depends on the gain or on training.

**E1.** The threshold is $h=10.161$, chosen so that $C(K_{\rm E1})=0.7000$ (see "E1, and how it was chosen" in [[t3-setting]]). The engine computes this from $32$ plants $\times$ $128$ directions; refining either changes it by about $6\times10^{-15}$. As an independent check, $200{,}000$ conditions drawn from the continuous law with the engine's seeded generator (seed $1$) are accepted at the rate $0.70086$, with standard error $0.00102$: $0.8$ standard errors from $0.7000$.

### One threshold radius per ray {#threshold-radius}

Fix a plant $\theta$ and a direction $\hat x$. Along that ray, homogeneity turns acceptance into a condition on the radius alone:
$$J(\theta,\varsigma\hat x)\le h\iff\varsigma^2\hat J_\theta(\hat x)\le h\iff\varsigma\le\bar\varsigma_\theta(\hat x),\qquad\bar\varsigma_\theta(\hat x)=\sqrt{\frac{h}{\hat J_\theta(\hat x)}} .$$
Dividing by $\hat J_\theta(\hat x)$ keeps the inequality because the unit cost is positive ($P_H\succ0$), and taking the square root keeps it because both sides are nonnegative. The number $\bar\varsigma_\theta(\hat x)$ is the **threshold radius** of the ray: starts closer to the origin than $\bar\varsigma$ are accepted, starts farther out are rejected. Each ray meets the acceptable set in one segment $[0,\bar\varsigma]$, so the acceptable set of each plant is **star-shaped** ([[tool-polar]]). In the plane it is the ellipse $x^\top P_Hx\le h$.

On one ray, the accepted share of starts is the probability that the radius is at most $\bar\varsigma$, that is, $F(\bar\varsigma)$. Averaging over directions, then plants, gives the coverage. This is the mass formula of [[tool-polar]]:
$$C(K)=\big\langle F\big(\bar\varsigma_\theta(\hat x)\big)\big\rangle. \label{eq-ray-cov}$$
Here $\langle\cdot\rangle$ averages over $\theta\sim\mu_\Theta$ and $\hat x\sim\nu_\theta$. It helps to name the middle step: the **plant coverage**
$$C_\theta(K)=\int F\big(\bar\varsigma_\theta(\hat x)\big)\,\nu_\theta(d\hat x)$$
is the share of plant $\theta$'s starts that are accepted, and the coverage is its average over the plants, $C(K)=\int_\Theta C_\theta(K)\,\mu_\Theta(d\theta)$.

**E1 at $\theta=1$** (gain $K_{\rm E1}$, $H=6$; four decimals; $F(\varsigma)=1-e^{-\varsigma^2/2}$):

- direction $(1,0)$: $\hat J=5.4025$, $\bar\varsigma=\sqrt{10.161/5.4025}=1.3714$, $F(\bar\varsigma)=0.6095$;
- direction $(1,1)/\sqrt2$: $\hat J=5.1266$, $\bar\varsigma=1.4079$, $F(\bar\varsigma)=0.6288$;
- direction $(0,1)$: $\hat J=2.2657$, $\bar\varsigma=2.1177$, $F(\bar\varsigma)=0.8938$.

Pushing the cart sideways from rest (direction $(1,0)$) is expensive for this gain, and a pure velocity kick (direction $(0,1)$) is cheap. Averaged over the $128$ directions, $C_1(K_{\rm E1})=0.7481$. Other plants give $C_{0.5}(K_{\rm E1})=0.7290$, $C_{1.5}(K_{\rm E1})=0.7018$, $C_2(K_{\rm E1})=0.6575$ and $C_{2.5}(K_{\rm E1})=0.6184$. The plant coverage is not monotone in the mass: it peaks near $\theta=0.7$ (at $0.7660$; $C_{0.75}(K_{\rm E1})=0.7651$), and above that heavier carts are handled less well. The lightest carts also do a little worse than those near the peak. Their average over the uniform mass law is $C(K_{\rm E1})=0.7000$.

**The gain enters through one number per ray.** In \ref{eq-ray-cov} the start law does not depend on $K$. The gain changes $P_H$, hence each unit cost, hence each threshold radius, and nothing else. This is the fact that [[t3-edge]] differentiates.

**The threshold annulus.** For each ray, the interval of radii
$$\Big[\sqrt{2/3}\;\bar\varsigma_\theta(\hat x),\ \sqrt2\;\bar\varsigma_\theta(\hat x)\Big],$$
computed at the parent gain $K$, is the **threshold annulus** of Definition `stage3_domain` ([[t3-setting]]). It is the only place where that definition asks the radial density to be smooth. The proofs never look elsewhere, because a small change of gain moves each threshold radius only a little. The odd constants come from the explicit-radius theorem, which keeps every certified unit cost $y$ between $\tfrac12\hat J$ and $\tfrac32\hat J$ ([[t3-radius]]). Because the radius $\sqrt{h/y}$ falls as $y$ grows, those unit costs give radii between $\sqrt{h/(\tfrac32\hat J)}=\sqrt{2/3}\,\bar\varsigma$ and $\sqrt{h/(\tfrac12\hat J)}=\sqrt2\,\bar\varsigma$. For E1 at $\theta=1$ along $(1,0)$, the annulus is $[1.1198,\ 1.9395]$.

### See one ray, then the average {#ray-figure}

::: figure {#fig-ray-cost}
{{ray-cost}}
Coverage built ray by ray, for E1 at $K_{\rm E1}$. **Top left:** the cost along the selected ray, $J=\varsigma^2\hat J_\theta(\hat x)$, a parabola in the radius $\varsigma$; it crosses the line $J=h$ at the threshold radius $\bar\varsigma$, and the accepted segment $[0,\bar\varsigma]$ is drawn on the axis. **Bottom left:** the Rayleigh density of the radius, shaded up to $\bar\varsigma$; the shaded area is $F(\bar\varsigma)$, the accepted share of this ray. **Top right:** $F(\bar\varsigma)$ for each of the engine's $128$ directions of the selected plant, and their average $C_\theta(K_{\rm E1})$. **Bottom right:** the plant coverage $C_\theta(K_{\rm E1})$ for each plant, with dots at the engine's $32$ quadrature plants; their weighted average is the coverage $C(K_{\rm E1})=0.7000$. Click the right-hand panels, or use the sliders, to choose the direction and the plant.
:::

Things to try:

- Turn the direction from $0^\circ$ to $90^\circ$ at $\theta=1$. The unit cost falls from $5.40$ to $2.27$, the parabola flattens, $\bar\varsigma$ moves out from $1.37$ to $2.12$, and the shaded area grows from $0.61$ to $0.89$.
- Directions $180^\circ$ apart give the same values: $\hat J_\theta(-\hat x)=\hat J_\theta(\hat x)$, so the top-right curve repeats after $180^\circ$.
- Move $\theta$ to $2.5$: the whole top-right curve drops, and $C_{2.5}(K_{\rm E1})=0.6184$.

### The acceptance edge, and the mass sitting at it {#edge}

The **acceptance edge** of the gain $K$ is the set of conditions exactly at the threshold,
$$\{z\in\Omega:\ J(z)=h\}.$$
On each ray it is the single point at radius $\bar\varsigma_\theta(\hat x)$, the **threshold start** of that ray. For one fixed direction, it is the curve $\varsigma=\bar\varsigma_\theta(\hat x)$ in the plane of $(\theta,\varsigma)$; the left panel of \ref{fig-three} draws it.

The report also slices this set the other way. For one fixed start $x$, the **robustness edge** $\Gamma_x(h)=\{\theta:J(\theta,x)=h\}$ is the set of perturbations at which that start sits exactly at the threshold. The walkthrough keeps the name "robustness edge" for this set of plants only ([[t3-edge-parameter]]), and says "acceptance edge" for the whole set $\{J=h\}$ of conditions.

A change of gain moves every threshold radius a little, so the acceptance edge moves, and coverage changes by the mass it sweeps over: starts just inside become rejected, or starts just outside become accepted. Mass far from the acceptance edge does not change status. [[tool-probability]] calls this "a set whose edge moves"; [[t3-edge]] turns it into the coverage gradient.

How much mass sits near the acceptance edge is measured by the **density of the cost at $h$**. In [[tool-probability]] the density of the cost along one ray at the level $h$ is $f(\bar\varsigma)\,\bar\varsigma/(2h)$. Averaged over rays,
$$f_J(h)=\Big\langle\frac{f(\bar\varsigma)\,\bar\varsigma}{2h}\Big\rangle$$
is the mass per unit of cost at the threshold: a thin window of costs $[h,h+\Delta h]$ holds mass about $f_J(h)\,\Delta h$. Since $C$, as a function of $h$, is the CDF of the cost, $f_J(h)$ is also its slope in $h$.

**E1.** $f_J(h)=0.03234$. Raising the threshold from $h$ to $h+0.1$ raises the coverage by $0.003214$, a slope of $0.03214$ over that window, close to $f_J(h)$.

**Hypothesis: some mass sits at the threshold, $f_J(h)>0$.** In words: the reference law puts a positive density of conditions at cost exactly $h$, so the acceptance edge carries mass and moving it changes coverage at a nonzero rate. Later stations divide by $f_J(h)$ to average the cost gradient over the acceptance edge, so they need it to be positive.

::: example {#ex-no-mass} A threshold that no start can reach
Keep E1's plants, gain and threshold, but draw the start **uniformly in the disk of radius $0.5$**: a uniform direction, and the radius with $F(\varsigma)=\varsigma^2/0.25$ on $[0,0.5]$. At $K_{\rm E1}$, the smallest threshold radius over the engine's $32\times128$ plants and directions is $1.1330$. So every start is far inside every ellipse: the largest cost any start can have is $1.979$, well below $h=10.161$. Then:

- $C(K)=1$ for $K_{\rm E1}$ and for every nearby gain, so the coverage gradient is $0$;
- the radial density is $0$ on every threshold annulus, which starts at $\sqrt{2/3}\cdot1.1330=0.9251>0.5$. So the density is (trivially) smooth there, and Definition `stage3_domain` holds as the report states it;
- but $f_J(h)=0$: no mass sits at the threshold, and "the average gradient at the acceptance edge" is $0/0$. The engine returns $f_J(h)=0$ and an undefined ($\texttt{null}$) threshold mean.

Nothing is wrong with coverage here. What fails is every later statement that compares rates at the acceptance edge, because there is nothing there to compare. Hence the extra hypothesis. ([[t3-edge]] uses the same non-example, with the same disk of radius $0.5$.)
:::

For E1 itself the hypothesis holds: the Rayleigh density is positive at every radius, so every ray contributes a positive amount to $f_J(h)$.

::: remark Status
The hypothesis $f_J(h)>0$ is missing from the report's Definition `stage3_domain` and the statements that use it; Auditor A's finding F2 adds it. **Report text pending the author's revision (audit A, F2).**
:::

### Three boundaries {#three-boundaries}

Three different boundaries limit a gain in this project. They are easy to confuse, because each can be described as "the gain is good enough". They are sets of different things.

**1. Gains that stabilize every plant.** The closed loop $x_{t+1}=G_K(\theta)\,x_t$ of one plant is **asymptotically stable** when every trajectory tends to $0$ ([[stability]]). For a linear map this happens exactly when every eigenvalue $\lambda$ of $G_K(\theta)$ has $|\lambda|<1$.

**Eigenvalues may be complex.** An eigenvalue is a number $\lambda$ with $Gv=\lambda v$ for some vector $v\ne0$ ([[tool-matrix-order]] defines them for symmetric matrices, where they are real). $G_K(\theta)$ is not symmetric, and its eigenvalues can be complex numbers $\lambda=a+ib$, with $i^2=-1$; the eigenvector $v$ then has complex entries too. The **size** of a complex number is $|\lambda|=\sqrt{a^2+b^2}$, its distance from $0$ in the plane of $(a,b)$, and sizes multiply: $|\lambda^t|=|\lambda|^t$. A complex pair rotates the state as well as scaling it, which is why a closed loop can spiral in or out. For a real $2\times2$ matrix with a complex pair, both eigenvalues have size $\sqrt{\det G}$. At $\theta=1$ in E1 both eigenvalues are real.

One direction of the eigenvalue test is easy to see. If $Gv=\lambda v$ with a real $v\ne0$, the start $v$ gives $x_t=\lambda^tv$, which tends to $0$ only if $|\lambda|<1$. For a complex $\lambda$, split the eigenvector into real and imaginary parts, $v=p+iq$, and use the real start $x=p$. Because $G$ has real entries, $Gp$ is the real part of $Gv=\lambda v$, and repeating this gives $x_t=G^tp=\mathrm{Re}(\lambda^tv)$. Write $\lambda=|\lambda|(\cos\omega+i\sin\omega)$, so that $\lambda^t=|\lambda|^t(\cos t\omega+i\sin t\omega)$. Multiplying out and keeping the real part,
$$x_t=|\lambda|^t\big(\cos(t\omega)\,p-\sin(t\omega)\,q\big).$$
The vectors $p$ and $q$ are not parallel: if $q$ were a multiple $cp$ (or $p=0$), $v$ would be a complex number times a real vector, and $G$ would map that real vector to $\lambda$ times itself, which is impossible for a non-real $\lambda$. So the bracket is never the zero vector. Its length is a continuous, positive function of the angle $t\omega$, and it repeats every full turn, so it has a positive smallest value $m$. Hence $\|x_t\|\ge m\,|\lambda|^t\ge m$ when $|\lambda|\ge1$, and $x_t$ does not tend to $0$. The other direction, that $|\lambda|<1$ for every eigenvalue forces every trajectory to $0$, we use without proof. Write
$$|\lambda|_{\max}(G)=\max_i|\lambda_i(G)|$$
for the **largest eigenvalue magnitude**, the largest size among the eigenvalues. (Textbooks call it the spectral radius and often write $\rho(G)$; the walkthrough keeps $\rho$ for a density, in [[t3-edge-parameter]].) For a $2\times2$ matrix the eigenvalues solve $\lambda^2-(\operatorname{tr}G)\,\lambda+\det G=0$ ([[lyapunov-functions]]).

The gains that stabilize every plant form the set
$$\mathcal K_{\rm stab}=\big\{K:\ |\lambda|_{\max}(G_K(\theta))<1\ \text{ for every }\theta\in\Theta\big\}.$$
It is a set of **gains**. It concerns infinitely many steps, and it ignores the threshold and the size of the start.

*E1.* At $\theta=1$ and $K_{\rm E1}$, $G$ has trace $1.1667$ and determinant $0.3147$, so its eigenvalues are $0.7432$ and $0.4234$: stable. Over $201$ plants evenly spaced in $[0.5,2.5]$, $|\lambda|_{\max}$ ranges from $0.647$ (at $\theta=1.18$) to $0.852$ (at $\theta=2.5$), so $K_{\rm E1}$ stabilizes every plant.

**2. The Stage 2 guard.** Stage 2 holds a quadratic **certificate** $\cert{V}(x)=x^\top\cert{P}x$ fixed, with a symmetric $\cert{P}\succ0$ verified at a parent gain $K$ ([[lyapunov-functions]]; $\cert{P}$ is not the cost matrix $P_H$). In discrete time, decrease means that one step lowers $V$:
$$\begin{aligned}V(Gx)-V(x)&=-x^\top\big(\cert{P}-G^\top\cert{P}G\big)\,x\le-\eta_\theta\|x\|^2,\\\eta_\theta&=\lambda_{\min}\big(\cert{P}-G_K(\theta)^\top\cert{P}\,G_K(\theta)\big).\end{aligned}$$
Three facts from [[tool-matrix-order]] are recalled here, for a symmetric matrix $S$ and any matrix $M$:

- $\lambda_{\min}(S)$ is the smallest eigenvalue of $S$ (a real number, since $S$ is symmetric);
- the **Rayleigh bound** $x^\top Sx\ge\lambda_{\min}(S)\|x\|^2$ for every $x$ gives the inequality above;
- the **operator norm** $\|M\|_2=\max_{\|\hat x\|=1}\|M\hat x\|$ is the largest factor by which $M$ stretches a vector, so $\|My\|\le\|M\|_2\|y\|$ for every $y$, and $\|M_1M_2\|_2\le\|M_1\|_2\|M_2\|_2$.

If the **margin** $\eta_\theta$ is positive, $V$ falls by at least $\eta_\theta\|x\|^2$ every step and plant $\theta$ is stable (Theorem `foundation_verification` in the report; [[lyapunov-functions]] gives the discrete-time decrease test).

When the gain changes from $K$ to $K+\Delta K$, the closed loop changes from $G$ to $G+E$, with $E=-B(\theta)\Delta K$. The report's Lemma `stage2_margin_drift`, recalled here, bounds how much the margin can drop:
$$\begin{aligned}\delta_\theta(\Delta K)&=2\,\|G_K(\theta)^\top\cert{P}\|_2\,d_\theta+\|\cert{P}\|_2\,d_\theta^2,\\d_\theta&=\|B(\theta)\Delta K\|_2 .\end{aligned}$$
The reason, in short: expanding gives
$$\begin{aligned}x^\top(G+E)^\top\cert{P}(G+E)x&=x^\top G^\top\cert{P}Gx\\&\quad+2\,x^\top G^\top\cert{P}Ex+(Ex)^\top\cert{P}(Ex),\end{aligned}$$
because the two cross terms are the same number (each is the transpose of the other). By Cauchy–Schwarz ([[tool-arrows]]) and the stretch bounds, $|x^\top G^\top\cert{P}Ex|\le\|x\|\,\|G^\top\cert{P}\|_2\|E\|_2\|x\|$ and $(Ex)^\top\cert{P}(Ex)\le\|\cert{P}\|_2\|E\|_2^2\|x\|^2$. Since $\|E\|_2=d_\theta$, the last two terms add at most $\delta_\theta(\Delta K)\|x\|^2$, so the new margin is at least $\eta_\theta-\delta_\theta(\Delta K)$. (The report writes $c_\theta$ for $\delta_\theta$; the walkthrough keeps $C_\theta$ for plant coverage.)

A change is **admissible**, inside the guard, when $\|\Delta K\|_2\le\kappa$ and
$$\delta_\theta(\Delta K)\le(1-\rho_{\rm ret})\,\eta_\theta\quad\text{for every retained plant }\theta,$$
for a declared radius $\kappa>0$ and retained fraction $\rho_{\rm ret}\in(0,1)$ (Definition `stage2_admissibility`; the report writes $\rho$). Then every retained plant keeps at least the fraction $\rho_{\rm ret}$ of its margin, $\eta_\theta-\delta_\theta\ge\rho_{\rm ret}\,\eta_\theta>0$, and stays stable. Stage 3 never uses $\delta_\theta$ again; it is here only to show what kind of set the guard is.

The guard is a set of **gain changes around one parent gain**. It is a sufficient condition for keeping the certificate. It ignores the costs and the threshold.

*E1.* Here $m=1$, so $B(\theta)\Delta K$ is a column times a row, and its operator norm is $\|B(\theta)\|\,\|\Delta K\|$: for $(uv^\top)y=u\,(v^\top y)$, Cauchy–Schwarz gives $|v^\top y|\le\|v\|\,\|y\|$, with equality at $y=v$ ([[tool-arrows]]). So every $\delta_\theta$ depends on $\Delta K$ only through its length, and the guard is a **disk** around the parent gain. For the figure we declare: $\cert{P}$ is the solution of $G^\top\cert{P}G-\cert{P}=-I$ for the plant $\theta=2.5$ at $K_{\rm E1}$, the retained plants are the $201$ evenly spaced ones, $\rho_{\rm ret}=\tfrac12$, and $\kappa$ does not bind. This $\cert{P}$ certifies every retained plant, with smallest margin $0.3909$ at $\theta=0.5$. (It was picked among the same construction for the plants $0.5$, $1$, $1.5$ and $2.5$ as the one with the largest smallest margin; the solutions for $0.5$ and $1$ fail to certify some plant.) The guard is then the disk $\|\Delta K\|\le0.0463$, limited by the plant $\theta=0.5$; every gain on its rim stabilizes every plant ($|\lambda|_{\max}\le0.855$). The disk is tiny next to $\mathcal K_{\rm stab}$: the guard is safe and conservative.

**Why the guard makes only the direction matter.** The guard is one fixed set of gain changes, defined by conditions on $\Delta K$ alone, and along every direction $D$ from the parent it allows exactly a segment of steps $s D$ with $0\le s\le s^*(D)$. If $D$ is doubled, the same segment of gains is reached with half the multiplier: $s^*(2D)=s^*(D)/2$. So the longest admissible step, $s^*(D)\,D$, depends only on the direction $D/\|D\|_F$, not on the length of $D$ (Proposition `stage3_direction`). A training rule can therefore change a guard-limited update only by turning $D$. That is why Stage 3 compares the two training steps by their directions, at **equal length** ([[t3-arms]]). This holds for every guard of this form; that E1's guard is a disk is a special feature of $m=1$.

**3. The acceptance edge.** For one gain $K$, the acceptance edge $\{z:J(z)=h\}$ of \ref{edge} separates accepted from rejected **conditions**. It concerns $H$ steps only, it depends on the threshold, and it depends on the size of the start. Its inside has mass $C(K)$.

In short:

- stabilizing gains: a set of **gains**, about the long run of every plant, for every start;
- the guard: a set of **steps** from a parent gain, about keeping a verified certificate;
- acceptance: a set of **conditions** for one gain, about the first $H$ costs against $h$; coverage is its probability.

### Unstable but accepted, stable but rejected {#two-questions}

**A stable plant can reject a start.** At $K_{\rm E1}$ every plant is stable, yet $30\%$ of conditions are rejected. Take $\theta=1$, whose eigenvalues have magnitude at most $0.7432$, and the start $(2,0)$. Along $(1,0)$ the threshold radius is $1.3714<2$, and indeed $J=4\times5.4025=21.61>h=10.161$. The trajectory does decay, but its first six stage costs already exceed the budget, because a large start costs a lot before it has time to decay.

**An unstable plant can accept a start.** Raise the velocity gain to $K'=[2.3689\ \ 5]$. The light carts now overshoot and oscillate with growing amplitude: the plants with $\theta\le0.625$ are unstable, and the plant $\theta=0.5$ has $|\lambda|_{\max}=1.531$. Its cost matrix is large, with unit cost $110.64$ along $(1,0)$, so its threshold radius there is only $0.3031$. Still, the start $(0.2,0)$ costs $0.04\times110.64=4.43\le h$: it is accepted. Over all directions, $8.6\%$ of this unstable plant's starts are accepted ($C_{0.5}(K')=0.0864$), and the coverage of $K'$ is $0.6306$.

The effect can be much stronger. The gain $K''=[-0.5\ \ 3]$ pushes the cart **away** from position $0$, and every plant is unstable ($|\lambda|_{\max}$ between $1.038$ and $1.041$). Its coverage is $0.6572$, close to the $0.7000$ of the stabilizing gain $K_{\rm E1}$. On the line $k_1=0$ the position is never corrected ($|\lambda|_{\max}=1$ exactly), and the coverage of $[0\ \ 3]$ is $0.6901$.

**Why both answers are yes.**

- **$H$ is finite.** $J$ adds only the first $H$ stage costs. An unstable loop grows, but over $6$ steps a slow growth costs little, and $J$ stays finite for every start.
- **Acceptance depends on the size of the start.** $J=\varsigma^2\hat J_\theta(\hat x)$, so on every ray of every plant, stable or not, starts with $\varsigma\le\bar\varsigma$ are accepted and starts with $\varsigma>\bar\varsigma$ are rejected. Since $0<\bar\varsigma<\infty$ on every ray, every plant has both kinds.

So coverage is not a stability measure, and stability is not a coverage measure. Which one matters depends on the question: coverage asks about the first $H$ steps of the conditions the reference law draws; stability asks about the long run of every start.

### See the three boundaries {#boundaries-figure}

::: figure {#fig-three}
{{three-boundaries}}
**Left:** for one direction of the start, the plane of the plant $\theta$ and the start radius $\varsigma$. Starts below the curve $\varsigma=\bar\varsigma_\theta(\hat x)$ are accepted (shaded); hatched plants have an unstable closed loop ($|\lambda|_{\max}\ge1$, checked on $201$ plants). A filled dot marks an unstable-but-accepted start, at half the threshold radius in the middle of the first unstable stretch; a ring marks a stable-but-rejected start, at $1.5$ times the threshold radius. **Right:** the gain plane. Shaded: the gains that stabilize every plant (largest eigenvalue magnitude below $1$ for $41$ plants, on a grid of step $0.05$). Lines: coverage contours $C(K)=0.4,0.5,0.6,0.7$ (engine, on a grid of step $0.25$, computed when the figure first comes into view; the solid one, $0.7$, passes through the cross at $K_{\rm E1}$). Around the draggable gain: the Stage 2 guard disk, with the declared choices of \ref{three-boundaries} recomputed at that gain (when plant $2.5$ is unstable, or its certificate fails for some plant, there is no disk). At the plot's scale the disk is about $3.5$ drawing units across (the figure is $320$ units wide), smaller than the gain marker, so the inset in the top-left corner shows it magnified about nine times. Buttons choose preset gains and toggle the layers; a check mark shows which layers are on.
:::

Things to try:

- Press **k₂ = 5**. The light carts (left of the plot) become unstable and their threshold radii collapse, but they stay positive: the filled dot sits in the hatched stretch, below the curve.
- Press **k₁ = −0.5, k₂ = 3**. Every plant is unstable, yet the coverage contours show this gain is almost as good as $K_{\rm E1}$.
- Drag the gain slowly out of the shaded region. Coverage changes smoothly across the stability boundary: acceptance does not notice it.
- Watch the guard inset as you drag: the disk is always far smaller than the shaded region, and it vanishes where the certificate of plant $2.5$ stops working.

### When coverage has no gradient: a fixed radius {#fixed-radius}

The ray formula \ref{eq-ray-cov} needs a radial **density**. What happens without one?

Take E1's dynamics and gain, but a **finite law**: the three plants $\theta\in\{0.5,1.5,2.5\}$ with equal weights, the eight directions at multiples of $45^\circ$ with equal weights, and every start at the same radius $r_0=1.1774$ (the Rayleigh median). There are $24$ conditions, each with mass $\tfrac1{24}$. Along each ray $F$ is now a step: $F(\bar\varsigma)=1$ if $\bar\varsigma\ge r_0$ and $0$ otherwise. So
$$C(K)=\frac1{24}\,\#\{\text{conditions with }\bar\varsigma_\theta(\hat x)\ge r_0\}.$$
At $K_{\rm E1}$, $22$ of the $24$ are accepted, so $C=0.9167$. Hold $k_1=2.3689$ and move $k_2$ (engine, with jump points located by bisection):

- for $1.4677<k_2<3.3558$, which includes $K_{\rm E1}$, the coverage stays exactly $22/24$;
- at $k_2=3.3558$ it drops to $20/24$, at $3.6923$ to $18/24$, at $3.7188$ to $16/24$;
- below $1.4677$ it steps down through $20/24,\dots,6/24$, with jumps at $k_2=1.4677$, $1.1936$, $0.8668$, $0.6660$, $0.6634$, $0.5641$, $0.5099$ and $0.3948$.

Coverage is **piecewise constant** in the gain. Its derivative is $0$ wherever it exists, and it does not exist at the jumps. A gradient carries no information about which way to move the gain. (The jumps come in steps of $2/24$ because opposite directions have the same unit cost.)

Replace the fixed radius by the Rayleigh radius on the same $3\times8$ law of plants and directions. Now each ray contributes $F(\bar\varsigma)$, a smooth function of $\bar\varsigma$, and the coverage $0.6837$ has gradient $[-0.0386\ \ -0.0292]$; a finite difference in $k_2$ gives $-0.0292$. The radial density turns jumps into slopes. This is why Definition `stage3_domain` asks for a radial density near the threshold radii, and it previews [[t3-edge]].

A caution for later: with a **continuous** plant law, a fixed radius can still give a coverage that varies smoothly in $K$, because the plant density smooths the jumps. The report claims a gradient formula for that case, but neither audit could support the claim; it is presented as open in [[t3-limits]].

### The dictionary, continued {#dictionary}

Each line reads walkthrough · report · notes. The earlier symbols are in [[t3-setting]].

- Threshold: $h$ · $h$ · $h$.
- Acceptable set: $S_K$ · $S^J_K$ · $\mathcal S_K$.
- Coverage: $C(K)$ · $C_J(K)$ · $C(K)$.
- Plant coverage: $C_\theta(K)$ · not named · not named. (Not $c$, which from [[t3-rate]] on is the conflict scalar.)
- Threshold radius: $\bar\varsigma_\theta(\hat x)$ · $\bar\varsigma_\theta(\hat x)$ · $\bar r_\theta(\hat x)$.
- Acceptance edge: $\{z:J(z)=h\}$ · not named as a whole · its slice at a fixed plant, $\Gamma_\theta(h)$, the threshold surface.
- Robustness edge of a start $x$: $\Gamma_x(h)=\{\theta:J(\theta,x)=h\}$, a set of plants · $\Gamma_x(h)$, the robustness edge · not used.
- Density of the cost at $h$: $f_J(h)$ · $f_J(h)$ · $f_J(h)$.
- Largest eigenvalue magnitude: $|\lambda|_{\max}(G)$ · not used (the report bounds $\|G\|_2$) · not used.
- Certificate, margin, margin consumption, retained fraction, step radius: $\cert{P}$, $\eta_\theta$, $\delta_\theta(\Delta K)$, $\rho_{\rm ret}$, $\kappa$ · $P$, $\eta_\theta$, $c_\theta(\Delta K)$, $\rho$, $\kappa$ · not used.

### Exercises {#exercises}

::: question
**Read acceptance off the cost matrix.** At $\theta=1$ and $K_{\rm E1}$, $P_6=\begin{pmatrix}5.4025&1.2924\\1.2924&2.2657\end{pmatrix}$ and $h=10.161$. Which of the starts $(0,1.5)$ and $(1,1)$ are accepted? Confirm the second answer with the threshold radius along $(1,1)/\sqrt2$, whose unit cost is $5.1266$.
---
$J(0,1.5)=1.5^2\cdot2.2657=5.098\le h$: accepted. $J(1,1)=5.4025+2\cdot1.2924+2.2657=10.253>h$: rejected, by less than $1\%$. Along $(1,1)/\sqrt2$ the threshold radius is $\sqrt{10.161/5.1266}=1.4079$, and the start $(1,1)$ has radius $\sqrt2=1.4142>1.4079$: rejected, consistently. The engine gives $J=5.0979$ and $10.2531$.
:::

::: question
**An unstable plant with a finite horizon.** The scalar plant $x_{t+1}=1.2\,x_t$ runs with no control ($k=0$), stage cost $x_t^2$ ($q=1$, $r=0$) and threshold $h=10$. Compute $P_6$ and the threshold radius, and decide whether the start $x=0.5$ is accepted. Then redo it with $H=20$. What happens as $H$ grows? Compare with the stable plant $x_{t+1}=0.5\,x_t$ at $H=6$.
---
$P_H=\sum_{t=0}^{H-1}1.44^t=(1.44^H-1)/0.44$. For $H=6$: $P_6=17.991$, $\bar\varsigma=\sqrt{10/17.991}=0.7455$, and $J(0.5)=0.25\cdot17.991=4.498\le10$: accepted, although the plant is unstable. For $H=20$: $P_{20}=3338.1$, $\bar\varsigma=0.0547$, and $J(0.5)=834.5$: rejected. As $H$ grows, the unstable plant's threshold radius shrinks toward $0$, but it stays positive for every finite $H$, so some starts are always accepted. The stable plant has $P_6=\sum_{t<6}0.25^t=1.333$ and $\bar\varsigma=2.7389$: every start larger than $2.74$ is rejected, however stable the plant. (Engine values: $17.9911$, $0.7455$, $4.4978$; $3338.1172$, $0.0547$, $834.5293$; $1.3330$, $2.7389$.)
:::

::: question
**Why a fixed radius has no gradient.** For a finite law of $N$ conditions with a fixed radius, explain why $C(K)$ can take only the values $0,\tfrac1N,\dots,1$, and what its derivative is between jumps. Then explain what a radial density changes, using one ray.
---
Each condition is accepted or not, so $C(K)$ is a sum of $N$ indicators with weight $\tfrac1N$, and only the listed values are possible. Each threshold radius $\bar\varsigma_\theta(\hat x)$ depends continuously on $K$, so the status of a condition changes only when its $\bar\varsigma$ crosses $r_0$. Between such crossings $C$ is constant, with derivative $0$, and at a crossing it jumps. With a density, one ray contributes $F(\bar\varsigma)$ instead of a $0/1$ value. As $K$ moves $\bar\varsigma$ by a small amount $\Delta\varsigma$, the contribution changes by about $f(\bar\varsigma)\,\Delta\varsigma$, so the coverage has a slope wherever $f(\bar\varsigma)>0$.
:::

::: question
**Which boundary?** Classify each statement as being about stabilizing gains, the Stage 2 guard, or acceptance. (a) "Every plant in the family returns to rest from every start." (b) "The cart of mass 1, pushed to position 2, costs more than $h$ over six steps." (c) "This step of the gain keeps at least half of each certified decrease margin."
---
(a) Stabilizing gains: a property of the gain, for every plant and every start, over infinitely many steps. (b) Acceptance: a property of one condition (plant $1$, start $(2,0)$) for one gain, over $H$ steps against $h$. (c) The guard: a property of a gain change from a parent gain at which a certificate was verified.
:::

### Where it is used {#uses}

- [[t3-arms]]: the training band is the set of grid conditions whose cost is within $w$ of $h$, a neighborhood of the acceptance edge measured in cost.
- [[t3-edge]]: differentiates \ref{eq-ray-cov}; only the threshold radii move, so the gradient lives on the acceptance edge and carries the factor $f_J(h)$.
- [[t3-band]] and [[t3-rate]]: need $f_J(h)>0$.
- [[t3-radius]]: uses the threshold annulus.

## Card

### The idea {#idea}

A condition $z=(\theta,x)$ is **accepted** by the gain $K$ when $J(z)\le h$. The **coverage** is $C(K)=\mu\{J\le h\}=\mathbb E_\mu[\mathbf 1\{J\le h\}]$. Along the ray $(\theta,\hat x)$ the cost is $\varsigma^2\hat J_\theta(\hat x)$, so a start is accepted exactly when $\varsigma\le\bar\varsigma_\theta(\hat x)=\sqrt{h/\hat J_\theta(\hat x)}$, the **threshold radius**, and
$$C(K)=\big\langle F\big(\bar\varsigma_\theta(\hat x)\big)\big\rangle .$$
The **acceptance edge** $\{J=h\}$ is one point per ray; the gain moves coverage only by moving it. Its mass per unit cost is $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$, assumed positive later.

### Worked numbers {#intuition}

E1 at $K_{\rm E1}=[2.3689\ \ 3.0373]$, $h=10.161$:

- $C(K_{\rm E1})=0.7000$ (Monte Carlo: $0.70086\pm0.00102$); $f_J(h)=0.03234$;
- plant $\theta=1$, direction $(1,0)$: $\hat J=5.4025$, $\bar\varsigma=1.3714$, $F(\bar\varsigma)=0.6095$; plant coverage $C_1(K_{\rm E1})=0.7481$;
- every plant stable ($|\lambda|_{\max}\le0.852$), yet $30\%$ of conditions rejected;
- $K'=[2.3689\ \ 5]$: plant $0.5$ unstable ($|\lambda|_{\max}=1.531$), yet $8.6\%$ of its starts accepted;
- $K''=[-0.5\ \ 3]$: every plant unstable, coverage $0.6572$.

### Assumptions {#assumptions}

- $P_H(K,\theta)\succ0$, so every unit cost is positive and every threshold radius finite.
- A radial density near the threshold radii (Definition `stage3_domain`); without it coverage can be piecewise constant in $K$.
- For the later rate statements: $f_J(h)>0$ (audit A, F2).

### Pitfalls {#pitfalls}

- Acceptance is not stability: unstable plants accept small starts, and stable plants reject large ones, because $H$ is finite and $J$ scales with $\varsigma^2$.
- Three boundaries are sets of different things: gains (stabilizing), steps (guard), conditions (acceptance).
- A fixed radius on a finite law gives a coverage with no useful gradient.
- $f_J(h)$ is the density of the **cost**, not of the radius; the factor $\bar\varsigma/(2h)$ converts one into the other.

### Check yourself {#check}

::: question
Along a ray with unit cost $\hat J=2.5$ and threshold $h=10$, with a Rayleigh radius ($\sigma=1$), what are the threshold radius and the accepted share of the ray?
---
$\bar\varsigma=\sqrt{10/2.5}=2$ and $F(2)=1-e^{-2}=0.8647$.
:::

::: question
Can a gain with coverage $0.99$ leave some plant unstable?
---
Yes. Coverage concerns the first $H$ costs of the conditions the reference law draws. An unstable plant with small mass under $\mu_\Theta$, or a slowly growing loop, can still have most of its starts accepted. E1's gain $[-0.5\ \ 3]$ destabilizes every plant and still has coverage $0.6572$.
:::

### Where it is used {#uses}

[[t3-arms]], [[t3-edge]], [[t3-band]], [[t3-rate]], [[t3-radius]].
