+++
summary = "A condition is a perturbed plant together with a start. A fixed gain closes the loop, every step costs a quadratic form in the state, and H steps cost a quadratic form whose matrix is built by a one-line recursion. The cost is quadratic in the start and polynomial in the gain. The reference law draws a plant, then a direction, then a radius."
prereqs = ["tool-arrows", "tool-probability", "tool-polar", "tool-matrix-gradient"]
time = "discrete"
sources = [
  { text = "Stage 2/3 report draft: the frozen closed loop, the H-step cost matrix, cost coverage, and the continuous perturbation domain", kind = "personal note", locator = "02_problem_formulation.tex, Definition foundation_experiment and Definition stage2_performance (sha256 45851d96); 05b_stage3_boundary_targeting.tex, Definition stage3_domain (sha256 22ac7cc1)", review = "pending" },
  { text = "Audit of links 1–4 (Auditor A): the domain-definition fixes taught here (measurable direction law, annulus at the parent gain, condition space R^n)", kind = "personal note", locator = "ese6180/atlas-overlay/audit/links-1-4.md, §2.1 and finding F8", review = "pending" },
  { text = "The recursion for the H-step cost matrix, homogeneity of the cost, and the degree of the cost in the gain: standard facts, proved in this lesson", kind = "bridge explanation", locator = "t3-setting Textbook, the recursion lemma and the sections on homogeneity and the polynomial gain dependence", review = "pending" },
  { text = "The running example E1 and its declared selection", kind = "personal note", locator = "ese6180/atlas-overlay/examples/pinned.json (candidate 92, criteria C1–C4) and lab/API.md, Examples", review = "pending" },
]
+++

## Textbook

### What this station sets up {#question}

Stage 3 asks whether training on conditions near the acceptance boundary (the acceptance edge of [[t3-acceptance]]) raises coverage more than uniform training does ([[t3-question]]). Before any training can be discussed, the objects of that question need precise definitions. This station supplies four of them:

- what a **condition** is;
- how a fixed **gain** turns a condition into a trajectory;
- what that trajectory **costs** over $H$ steps;
- how conditions are **drawn at random**.

All four are built on the running example E1, and one cost matrix is computed by hand. The next station, [[t3-acceptance]], turns costs into acceptance and coverage.

After this station you should be able to compute $W_K$, $G_K(\theta)$, $P_H(K,\theta)$ and the cost $J$ on E1 by the recursion. You should also be able to explain why $J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$, while the dependence of $J$ on the gain is a polynomial of higher degree.

**What is assumed.** Matrix multiplication, transposes and inner products ([[tool-arrows]]), probability as mass, with densities, CDFs and the Rayleigh radius of a Gaussian start ([[tool-probability]]), a start as radius times direction ([[tool-polar]]), and gradients with respect to a matrix ([[tool-matrix-gradient]]). Everything here is in **discrete time**: $t=0,1,2,\dots$ counts steps, not seconds.

### Plants, perturbations and starts {#conditions}

A **plant** is a linear system that moves in steps:
$$x_{t+1}=A(\theta)\,x_t+B(\theta)\,u_t,\qquad t=0,1,2,\dots \label{eq-plant}$$
The symbols are:

- $x_t\in\mathbb R^n$, the **state** at step $t$: a column of $n$ numbers;
- $u_t\in\mathbb R^m$, the **input** (the action) at step $t$: a column of $m$ numbers;
- $A(\theta)$, an $n\times n$ matrix: how the state moves when no input is applied;
- $B(\theta)$, an $n\times m$ matrix: how the input pushes the state;
- $\theta\in\Theta\subset\mathbb R^{d_\theta}$, the **perturbation parameter**: an uncertain physical quantity, such as a mass, a length or an actuator strength. Each value of $\theta$ is one plant, and $\Theta$ is the set of plants the evaluation considers. Its dimension $d_\theta$ is the number of uncertain quantities.

A **condition** is a pair $z=(\theta,x)$: a plant together with a **start** (initial state) $x_0=x$. The **condition space** is $\Omega=\Theta\times\mathbb R^n$, the set of all such pairs. The plant is drawn once, at the start, and does not change during the trajectory. This is how domain randomization works: one simulator is drawn per episode.

::: example {#ex-e1} E1: a cart of uncertain mass
The state is $x=(x_1,x_2)$, the position and velocity of a cart. The input $u$ is a force, the mass is $\theta\in[0.5,2.5]$, and one step lasts $\Delta t=0.25$. With a constant force during the step, the acceleration is $u/\theta$. So the velocity grows by $\Delta t\,u/\theta$, and the position by $\Delta t\,x_2+\tfrac12\Delta t^2\,u/\theta$. In matrix form,
$$A=\begin{pmatrix}1&0.25\\0&1\end{pmatrix},\qquad B(\theta)=\frac1\theta\begin{pmatrix}0.03125\\0.25\end{pmatrix},$$
since $\tfrac12\Delta t^2=0.03125$. So $n=2$, $m=1$ and $d_\theta=1$. Only $B$ depends on $\theta$: a heavy cart responds weakly to the same force.

E1 is a **chosen illustration**: only $17$ of $1{,}536$ searched families ($1.1\%$) meet the four display criteria it was picked by. \ref{e1} gives the record.
:::

### Closing the loop with a gain {#closed-loop}

A **gain** $K\in\mathbb R^{m\times n}$ is a linear policy. It sets the input from the current state:
$$u_t=-Kx_t .$$
The minus sign is a convention: with positive entries, the gain pushes the state back toward $0$. Substituting into \ref{eq-plant} gives
$$x_{t+1}=A(\theta)x_t-B(\theta)Kx_t=G_K(\theta)\,x_t,\qquad G_K(\theta)=A(\theta)-B(\theta)K. \label{eq-closed}$$
The $n\times n$ matrix $G_K(\theta)$ is the **closed-loop matrix** of plant $\theta$ under the gain $K$. Once $K$ is fixed, nothing chooses actions any more: the plant moves by itself ([[dynamical-systems]]). Applying \ref{eq-closed} $t$ times gives
$$x_t=G_K(\theta)^t\,x,$$
where $G^t$ is $G$ multiplied by itself $t$ times and $G^0=I$, the identity matrix.

In E1 the gain is a $1\times2$ matrix $K=[k_1\ \ k_2]$, so $u=-k_1x_1-k_2x_2$. Read $k_1$ as a spring that pulls the cart toward position $0$, and $k_2$ as a damper that resists its velocity. A gain is therefore a point $(k_1,k_2)$ in the **gain plane**. The product $B(\theta)K$ is a column times a row:
$$B(\theta)K=\frac1\theta\begin{pmatrix}0.03125\,k_1&0.03125\,k_2\\0.25\,k_1&0.25\,k_2\end{pmatrix}.$$
The gain used throughout the walkthrough is $K_{\rm E1}=[2.3689\ \ 3.0373]$, rounded to four decimals. \ref{e1} says how it was chosen.

### The stage cost and the H-step cost {#cost}

Each step is charged a quadratic **stage cost** $x_t^\top Qx_t+u_t^\top Ru_t$. Its two weights are:

- $Q$, a symmetric $n\times n$ matrix with $Q\succeq0$: it penalizes a state away from $0$;
- $R$, a symmetric $m\times m$ matrix with $R\succeq0$: it penalizes effort.

Here $S\succeq0$ ("positive semidefinite") means that $v^\top Sv\ge0$ for every vector $v$, and $S\succ0$ ("positive definite") means that $v^\top Sv>0$ for every $v\ne0$ ([[tool-polar]]; [[tool-matrix-order]] develops the order $\preceq$ these symbols come from). In E1, $Q=I$ (the $2\times2$ identity) and $R=0.1$.

Under the gain, $u_t=-Kx_t$. The transpose of a product reverses the order, so $u_t^\top=-x_t^\top K^\top$ and $u_t^\top Ru_t=x_t^\top K^\top RKx_t$. The stage cost becomes a single quadratic form in the state:
$$\begin{aligned}x_t^\top Qx_t+u_t^\top Ru_t&=x_t^\top W_Kx_t,\\W_K&=Q+K^\top RK.\end{aligned} \label{eq-W}$$
The $n\times n$ matrix $W_K$ is the **closed-loop stage weight**.

Fix a **horizon**, a whole number $H\ge1$. The **$H$-step cost** of the condition $z=(\theta,x)$ is the sum of its first $H$ stage costs:
$$J(z)=\sum_{t=0}^{H-1}x_t^\top W_Kx_t,\qquad x_t=G_K(\theta)^tx .$$
Substitute $x_t$: each term is $(G^tx)^\top W(G^tx)=x^\top(G^t)^\top WG^tx$. The start $x$ appears on the outside of every term, so it can be pulled out of the sum:
$$J(z)=x^\top P_H(K,\theta)\,x,\qquad P_H(K,\theta)=\sum_{t=0}^{H-1}\big(G_K(\theta)^t\big)^\top W_K\,G_K(\theta)^t. \label{eq-PH}$$
The symmetric $n\times n$ matrix $P_H(K,\theta)$ is the **$H$-step cost matrix**. It holds everything about the plant, the gain and the horizon; the start enters only through the $x$ on each side. E1 uses $H=6$.

Two warnings, both used later:

- $J$ is a **finite-horizon** cost. It adds $H$ stage costs and stops. It is not a stability test, and [[t3-acceptance]] shows that the two can disagree in both directions.
- $P_H$ is **not** the Lyapunov certificate matrix of the Stage 2 guard ([[lyapunov-functions]]). Both are symmetric $n\times n$ matrices, and they do different jobs.

In RL terms, $J$ is the cost of running a fixed policy for $H$ steps: a return made of costs instead of rewards, with no discount. The next section shows that $P_H$ satisfies a Bellman equation ([[bellman]]).

### The recursion {#recursion}

Computing $P_H$ from \ref{eq-PH} needs every power $G^t$. A cheaper route builds it one step at a time:
$$\begin{aligned}S_0&=0,\\S_{j+1}&=W_K+G_K(\theta)^\top S_j\,G_K(\theta),\end{aligned} \label{eq-rec}$$
for $j=0,1,\dots,H-1$.

::: lemma {#lem-rec} The recursion computes the H-step cost matrix
For every $j\ge0$, $S_j=\sum_{t=0}^{j-1}(G^t)^\top WG^t$, where $G=G_K(\theta)$, $W=W_K$, and the empty sum for $j=0$ is the zero matrix. In particular, $S_H=P_H(K,\theta)$.
:::

::: proof
By induction on $j$. For $j=0$ both sides are $0$. Suppose the formula holds for some $j$. The transpose of a product reverses the order, so $G^\top(G^t)^\top=(G^tG)^\top=(G^{t+1})^\top$. Hence
$$\begin{aligned}G^\top S_jG&=\sum_{t=0}^{j-1}G^\top(G^t)^\top W\,G^tG\\&=\sum_{t=0}^{j-1}(G^{t+1})^\top W\,G^{t+1}\\&=\sum_{t=1}^{j}(G^t)^\top WG^t .\end{aligned}$$
Adding $W=(G^0)^\top WG^0$ supplies the missing term $t=0$, so $S_{j+1}=\sum_{t=0}^{j}(G^t)^\top WG^t$. This is the formula for $j+1$.
:::

**Read it as cost-to-go.** The number $x^\top S_jx$ is the cost of $j$ steps from $x$. A run of $j+1$ steps from $x$ pays the first stage cost $x^\top Wx$ and then lands at $Gx$ with $j$ steps left, so
$$x^\top S_{j+1}x=x^\top Wx+(Gx)^\top S_j(Gx).$$
This is \ref{eq-rec} with $x^\top$ on the left and $x$ on the right. It is the finite-horizon Bellman equation of a fixed policy, with costs in place of rewards and no discount ([[bellman]]). The recursion needs two matrix products per step and never forms a power of $G$. The walkthrough's engine computes $P_H$ this way, and checks it against the direct sum \ref{eq-PH}.

### Worked example: E1 at θ = 1 with H = 2 {#worked}

The numbers below are computed by the engine (`RL.coverage.costMatrix`, and the engine's matrix products for the intermediate steps) at full precision, then rounded to four decimals. Recomputing from the rounded entries may change the last digit.

Take the plant $\theta=1$, so $B(1)=(0.03125,\ 0.25)^\top$, and the gain $K_{\rm E1}$.

**Step 1: the closed loop.**
$$B(1)K_{\rm E1}=\begin{pmatrix}0.0740&0.0949\\0.5922&0.7593\end{pmatrix},\qquad G=A-B(1)K_{\rm E1}=\begin{pmatrix}0.9260&0.1551\\-0.5922&0.2407\end{pmatrix}.$$

**Step 2: the stage weight.** $K^\top K$ is $2\times2$, with entry $(i,j)$ equal to $k_ik_j$:
$$K^\top K=\begin{pmatrix}5.6115&7.1949\\7.1949&9.2250\end{pmatrix},\qquad W=I+0.1\,K^\top K=\begin{pmatrix}1.5611&0.7195\\0.7195&1.9225\end{pmatrix}.$$

**Step 3: the recursion.** $S_1=W+G^\top 0\,G=W$. For $S_2=W+G^\top WG$, multiply in two stages:
$$WG=\begin{pmatrix}1.0195&0.4153\\-0.4723&0.5743\end{pmatrix},$$
$$G^\top WG=\begin{pmatrix}1.2237&0.0444\\0.0444&0.2026\end{pmatrix}.$$
So
$$P_2(K_{\rm E1},1)=S_2=\begin{pmatrix}2.7849&0.7639\\0.7639&2.1251\end{pmatrix}.$$
The engine's direct sum \ref{eq-PH} gives the same matrix.

**Step 4: one cost, two ways.** Start the cart at position $1$, at rest: $x=(1,0)$. Then $J=x^\top P_2x$ is the top-left entry, $2.7849$. Check it along the trajectory:

- step $0$ costs $x^\top Wx=W_{11}=1.5611$;
- the next state is $x_1=Gx=(0.9260,\ -0.5922)$, the first column of $G$: the spring has started pulling the cart back;
- step $1$ costs $x_1^\top Wx_1=1.2237$.

The sum is $2.7849$, as it should be.

**On to E1's horizon.** Continuing \ref{eq-rec} to $j=6$, the top-left entry of $S_j$ is $1.5611$, $2.7849$, $3.8565$, $4.6234$, $5.1112$ and $5.4025$ for $j=1,\dots,6$. The increments shrink ($1.22$, $1.07$, $0.77$, $0.49$, $0.29$): they are the stage costs of steps $1$ to $5$ from the start $(1,0)$. This closed loop is stable (its eigenvalues have magnitude at most $0.743$, [[t3-acceptance]]), so the state eventually decays. It need not shrink at every step: here $\|x_1\|=1.0992$ is larger than $\|x_0\|=1$, and the state shrinks only from step $2$ on. Along this trajectory, though, each stage cost is smaller than the last. The cost matrix E1 actually uses at this plant is
$$P_6(K_{\rm E1},1)=\begin{pmatrix}5.4025&1.2924\\1.2924&2.2657\end{pmatrix}.$$

### Homogeneity: size squared times a unit cost {#homogeneity}

Write a nonzero start as $x=\varsigma\hat x$, where $\varsigma=\|x\|>0$ is its **radius** and $\hat x=x/\|x\|$ its **direction**, a unit vector ([[tool-polar]]). Pull the number $\varsigma$ out of both sides of the quadratic form:
$$J(\theta,\varsigma\hat x)=(\varsigma\hat x)^\top P_H(\varsigma\hat x)=\varsigma^2\,\hat x^\top P_H\hat x=\varsigma^2\,\hat J_\theta(\hat x). \label{eq-homog}$$
The number
$$\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\,\hat x$$
is the **unit cost**: the cost of the start of length $1$ in direction $\hat x$. (The report writes it $q_\theta(\hat x)$. The walkthrough reserves $q$ for training laws.)

At $\theta=1$ with $H=6$, the unit costs are $5.4025$ along $(1,0)$, $2.2657$ along $(0,1)$, and $5.1266$ along $(1,1)/\sqrt2$. The start $(2,0)$ is twice the unit start $(1,0)$, so its cost is $4\times5.4025=21.6100$; the engine's direct evaluation gives the same.

So the gain and the plant set one unit cost per direction, and the size of the start scales it by $\varsigma^2$. Along any ray from the origin the cost is a parabola in the radius. This is the fact that lets [[t3-acceptance]] reduce acceptance to one threshold radius per ray.

**Every unit cost is positive.** Each term $(G^t)^\top WG^t$ of \ref{eq-PH} satisfies $v^\top(G^t)^\top WG^tv=(G^tv)^\top W(G^tv)\ge0$, because $W\succeq0$. (And $W\succeq Q$, because $v^\top K^\top RKv=(Kv)^\top R(Kv)\ge0$.) The term $t=0$ is $W$ itself. So $v^\top P_Hv\ge v^\top Qv$ for every $v$. In E1, $Q=I$, so every unit cost is at least $1$, and $P_H\succ0$ for every plant and every gain. On the engine's quadrature law, the smallest unit cost at $K_{\rm E1}$ is $1.6011$.

### The gain enters through a polynomial {#polynomial}

How does $J$ depend on $K$? Each entry of $G_K(\theta)=A(\theta)-B(\theta)K$ is a polynomial of degree at most $1$ in the entries of $K$. A matrix product multiplies and adds entries, so degrees add along products:

- the entries of $G^t$ have degree at most $t$;
- the entries of $W_K=Q+K^\top RK$ have degree at most $2$;
- the entries of $(G^t)^\top W_KG^t$ have degree at most $t+2+t=2t+2$.

The largest $t$ in \ref{eq-PH} is $H-1$, so every entry of $P_H(K,\theta)$, and the cost $J(z)$ of each fixed condition, is a **polynomial in the entries of $K$ of degree at most $2H$**.

Two consequences follow.

- **$J$ is smooth in $K$.** A polynomial has derivatives of every order. The gradient $g_z=\nabla_KJ(z)$ is an $m\times n$ matrix, $1\times2$ in E1, so it is an arrow in the gain plane. The engine computes it exactly by differentiating the recursion ([[tool-matrix-gradient]]).
- **$J$ is in general not quadratic in $K$.** A quadratic function of the gain has degree at most $2$. Whether higher degrees appear, and at which horizon, depends on the input weight $R$, as the next two paragraphs explain.

**With $R\ne0$** (and $B\ne0$), $W_K=Q+K^\top RK$ has degree $2$. Each entry of the term $t=1$ of \ref{eq-PH}, $G^\top W_KG$, is a sum of products of one entry of $W_K$ (degree $2$) with two entries of $G$ (degree $1$ each), so degree $4$ can appear already at $H=2$. For a scalar plant it does, as the example below shows.

**With $R=0$**, $W_K=Q$ does not depend on $K$, and the term $t$ has degree at most $2t$. Then $P_2=Q+G^\top QG$ is exactly quadratic in $K$, and degree $4$ first appears at $H=3$, through $(G^2)^\top QG^2$ (when $B\ne0$). The report's Stage 2 counterexample E4 is such a case: $R=0$ and $H=2$, and its two scalar plants have the costs $1+k^2$ and $1+(1-k)^2$ for the unit start, quadratic in $k$ (the engine's `costMatrix` gives $1.25$ for both at $k=0.5$).

In general, $J$ is a polynomial of degree at most $2H$ in the entries of $K$, and at most $2H-2$ when $R=0$.

**A tiny example ($R\ne0$).** Take the scalar plant ($n=m=1$) $x_{t+1}=x_t+u_t$, so $a=b=1$, with weights $q=0$ and $r=1$, gain $k$ and $H=2$. Then $G=1-k$ and $W=k^2$, so
$$\begin{aligned}P_2=W+G\,W\,G&=k^2+(1-k)^2k^2\\&=2k^2-2k^3+k^4 ,\end{aligned}$$
a polynomial of degree $4$, not $2$. At $k=2$ it is $8$, and at $k=3$ it is $45$ (the engine's `costMatrix` gives the same). For a general scalar plant with weights $q,r$, $G=a-bk$, $W=q+rk^2$ and $P_2=(q+rk^2)\big(1+(a-bk)^2\big)$, whose top term is $rb^2k^4$: degree $4=2H$ whenever $r$ and $b$ are nonzero.

**Not to be confused with homogeneity.** Doubling the start multiplies the cost by exactly $4$, by \ref{eq-homog}: $J$ is homogeneous of degree $2$ in the start. Doubling the gain multiplies it by no fixed factor: at $\theta=1$, the unit cost along $(1,0)$ goes from $5.4025$ at $K_{\rm E1}$ to $8.2253$ at $2K_{\rm E1}$, a factor of $1.52$. That shows only that $J$ is not homogeneous in $K$; the degree count above is what shows it is not quadratic.

In $\theta$ the cost need not be a polynomial: E1's $B(\theta)$ contains $1/\theta$. The main chain of Stage 3 needs only continuity in $\theta$, and $1/\theta$ is continuous on $[0.5,2.5]$ because $\theta>0$ there. The optional edge form of [[t3-edge-parameter]] needs more: $A(\theta)$ and $B(\theta)$ continuously differentiable ($C^1$) in $\theta$ (audit A, F4). E1 has that too, since $1/\theta$ has the continuous derivative $-1/\theta^2$ there.

### How conditions are drawn: the reference law {#laws}

Coverage, defined in [[t3-acceptance]], is a probability, so it needs a law for conditions. Stage 3 draws a condition in three stages.

1. **Plant.** Draw $\theta$ from the **perturbation law** $\mu_\Theta$, a probability law on $\Theta$.
2. **Direction.** Given $\theta$, draw the direction $\hat x$ from a **direction law** $\nu_\theta$ on the unit circle (the unit sphere $\mathbb S^{n-1}$ when $n>2$). It may depend on $\theta$.
3. **Radius.** Given $\theta$ and $\hat x$, draw the radius $\varsigma>0$ from a **radial density** $f(\varsigma)\ge0$, with CDF $F(\varsigma)=\Pr(\text{radius}\le\varsigma)$. Both may depend on $\theta$ and $\hat x$; the notation leaves that out.

The start is $x=\varsigma\hat x$. The second and third stages together form the **start law** $\mu_\theta$ of plant $\theta$, and the whole draw is the **reference law**
$$\mu(d\theta,dx)=\mu_\Theta(d\theta)\,\mu_\theta(dx).$$
Read this as "first $\theta$, then $x$ given $\theta$". Watch the subscripts: $\mu_\Theta$, with a capital, is the law of the plant, and $\mu_\theta$, with a lower-case $\theta$, is the law of the start given the plant. Read aloud, they sound the same.

**E1's laws.**

- $\mu_\Theta$ is uniform on $[0.5,2.5]$: density $\tfrac12$ per unit of mass.
- $\nu_\theta$ is uniform on the circle, for every $\theta$.
- The radius is Rayleigh with $\sigma=1$, for every $\theta$ and $\hat x$, with the density and CDF below.

$$f(\varsigma)=\varsigma\,e^{-\varsigma^2/2},\qquad F(\varsigma)=1-e^{-\varsigma^2/2}\qquad(\varsigma\ge0).$$

Together, the last two laws say that the start is an isotropic Gaussian, $x_1$ and $x_2$ independent standard normals; [[tool-probability]] derives the Rayleigh law from that by the thin-ring argument.

**Averages.** For a quantity $\phi(\theta,\hat x)$ that depends on a plant and a direction, write
$$\langle\phi\rangle=\int_\Theta\mu_\Theta(d\theta)\int\phi(\theta,\hat x)\,\nu_\theta(d\hat x),$$
the average over the plant and then the direction. The radius is handled separately, ray by ray ([[tool-polar]]).

::: definition {#def-domain} Continuous perturbation domain (Definition `stage3_domain`)
- $\Theta\subset\mathbb R^{d_\theta}$ is compact (closed and bounded), and $A(\theta)$ and $B(\theta)$ depend continuously on $\theta$.
- The gain $K$, the horizon $H$, the weights $Q,R\succeq0$ and the threshold $h>0$ of [[t3-acceptance]] are fixed, and $P_H(K,\theta)\succ0$ for every $\theta\in\Theta$ (for example, $Q\succ0$).
- Conditions live in $\Omega=\Theta\times\mathbb R^n$, with the reference law $\mu(d\theta,dx)=\mu_\Theta(d\theta)\,\mu_\theta(dx)$ described above, where:
  - $\mu_\Theta$ is any probability law on $\Theta$;
  - $\nu_\theta$ is a probability law on the unit sphere that depends measurably on $\theta$; uniform directions and finite grids of directions are both allowed;
  - given $\theta$ and $\hat x$, the radius has a density $f(\varsigma)$ that is twice continuously differentiable in $\varsigma$, and continuous together with its first two $\varsigma$-derivatives jointly in $(\theta,\hat x,\varsigma)$, on the **threshold annulus** at the gain $K$, defined in [[t3-acceptance]]. (Preview: on each ray, the radii between $\sqrt{2/3}$ and $\sqrt2$ times that ray's threshold radius $\sqrt{h/\hat J_\theta(\hat x)}$.) Off that annulus the radius law is arbitrary.
- Training may use a finite grid of conditions. Only the reference law must be continuous.
:::

"Depends measurably" is a technical condition that makes the average $\langle\phi\rangle$ well defined. Every law met in this walkthrough satisfies it.

E1 satisfies the definition: $[0.5,2.5]$ is compact; $B(\theta)$ is continuous for $\theta>0$; $Q=I\succ0$; and the Rayleigh density is smooth for $\varsigma>0$.

::: remark Status
The definition above follows the report's Definition `stage3_domain` with Auditor A's fixes from finding F8: a measurable direction law, the annulus taken at the parent gain, and the condition space $\Theta\times\mathbb R^n$ in place of Stage 2's ball of starts and finite set of plants. Auditor B's report asks for the same measurability. **Report text pending the author's revision (audit A, F8).**
:::

**How the engine averages.** For E1, the engine replaces the uniform law of $\theta$ by $32$ Gauss–Legendre nodes (a standard set of weighted sample points, with positive weights, that averages smooth functions of $\theta$ very accurately), and the uniform law of directions by $128$ equally spaced angles. Doubling either changes the coverage of [[t3-acceptance]] by about $6\times10^{-15}$. Each of these node sets is itself a finite law that \ref{def-domain} allows, so every identity holds exactly for the law the engine computes.

### E1, and how it was chosen {#e1}

E1, in one list:

- dynamics: the cart of \ref{ex-e1}, $\Delta t=0.25$, mass $\theta$ uniform on $[0.5,2.5]$, no drag;
- cost: $Q=I$, $R=0.1$, $H=6$;
- starts: isotropic Gaussian, $\sigma=1$;
- gain: $K_{\rm E1}=[2.3689\ \ 3.0373]$;
- threshold: $h=10.161$ (rounded to three decimals), used in [[t3-acceptance]].

**Chosen by declared criteria.** E1 is candidate 92 of $1{,}536$ in a search whose grid, seeds, criteria and ranking were fixed in advance (the engine's `tools/search-example.js`; the record is `examples/pinned.json`). Two choices matter here.

- **The gain.** Each entry was drawn log-uniformly between $0.3$ and $6$ by the engine's seeded generator, with seed $5$.
- **The threshold.** $h$ was set so that the coverage of $K_{\rm E1}$ is exactly $0.7$.

The criteria ask that the effects of later stations are visible. Over the $1{,}536$ candidates, the shares that pass are:

- a turn of at least $15^\circ$ between the two training steps: $9.1\%$;
- $M_\lambda>\epsilon_B$: $15.0\%$;
- $\dot c_1>\dot c_0$: $52.5\%$;
- a plottable explicit radius $s_\star$: $21.3\%$;
- all four: $1.1\%$ ($17$ candidates).

**Ranking.** Among the candidates that meet all four, the declared rule prefers $\dot c_0>0$ (so that E1 and its conflict variant E1c tell different stories), then the largest ratio of $s_\star$ to the step length at which the true advantage ends, then the larger turn. Candidate 92 came first.

**An amendment.** The shares above are from the search's second, amended stage, which re-scanned the candidates whose advantage outlasted the first stage's scan cap. The first stage had $14$ candidates meeting all four instead of $17$. The amendment was made, after the first stage, because no candidate met every criterion for E1c; it did not change E1. Both stages are recorded in `examples/pinned.json`.

These quantities are defined in later stations. The point here is that **E1 is a chosen illustration, not a typical family**. Nothing in this station depends on the selection: the definitions, the recursion and homogeneity hold for every family.

### See it {#figure}

::: figure {#fig-cov-setting}
{{cov-setting}}
E1 seen three ways at once. **Start plane** (left): $400$ starts drawn from the engine's seeded generator (seed $1$), filled when accepted for the selected plant ($J\le h$) and hollow when rejected, and the ellipse $x^\top P_H(K,\theta)\,x=h$ that separates them. When the gain or $H$ differs from E1's, the dashed ellipse shows the same plant at $K_{\rm E1}$ and $H=6$. **Gain plane** (right): drag the gain $K=[k_1\ \ k_2]$, or focus it and use the arrow keys; the cross marks $K_{\rm E1}$. **Parameter strip** (bottom): the density of the plant law, with the selected mass, and the share $C_\theta(K)$ of each plant's starts that are accepted (the plant coverage of [[t3-acceptance]]). The coverage $C(K)$ is its average over the plant law. The read-out shows $G_K(\theta)$, $W_K$ and $P_H(K,\theta)$ rounded to three decimals. Every number comes from the engine; the threshold stays at E1's $h$ for every $H$.
:::

Things to try:

- Press **H = 2** and set $\theta=1$. The read-out shows the $P_2$ of \ref{worked}. Step through $H=1,\dots,6$ and watch the top-left entry grow by the shrinking increments listed there.
- Slide $\theta$ toward $2.5$. A heavy cart responds slowly to the gain, so it stays away from $0$ longer, its costs are larger, and its ellipse shrinks.
- Drag $K$. Every plant's ellipse changes at once, and so does the coverage. The start plane changes only through the matrix $P_H$: the starts themselves never move, because the start law does not depend on the gain.

### The three-way dictionary {#dictionary}

The walkthrough uses its own symbols where the report and the notes collide. Each line reads walkthrough · report · notes.

- Perturbation: $\theta\in\Theta\subset\mathbb R^{d_\theta}$ · $\theta\in\Theta\subset\mathbb R^p$ · $\theta$.
- Plant law: $\mu_\Theta$ · $\mu_\Theta$ · a plant's mass $\mu(\theta)$.
- Start law given the plant: $\mu_\theta$ · $\mu_\theta$ · $\mu(\cdot\mid\theta)$, the reset law.
- Direction law: $\nu_\theta$ · $\nu_\theta$ · not named (the notes use a start density).
- Radial density and CDF: $f$, $F$ · $f_\theta(\varsigma\mid\hat x)$, $F_\theta$ · $\rho_\theta$ along rays.
- Start: $x=\varsigma\hat x$, "start" · $x=\varsigma\hat x$, "initial state" or "reset" · $x=s\hat x$, "reset".
- Condition and condition space: $z=(\theta,x)$, $\Omega=\Theta\times\mathbb R^n$ · the same (Stage 2: $\Theta\times\mathcal X_0$) · $\Omega=\Theta\times\mathcal X_0$.
- Gain, closed loop, stage weight, cost matrix: $K$, $G_K(\theta)$, $W_K$, $P_H(K,\theta)$ · the same · the same.
- Recursion iterates: $S_j$ · $S_j$ (Lemma `stage3_intervals`) · not named.
- Cost: $J(z)$ · $J_{H,K}(z)$ · $J_z$.
- Unit cost: $\hat J_\theta(\hat x)$ · $q_\theta(\hat x)$ · $q$.
- Average over plants and directions: $\langle\cdot\rangle$ · $\langle\cdot\rangle$ · $\langle\cdot\rangle$.

[[t3-acceptance]] adds the threshold, coverage and threshold-radius symbols.

### Exercises {#exercises}

::: question
**$P_2$ for a scalar plant, by hand.** A one-state plant $x_{t+1}=1.2\,x_t+u_t$ (so $a=1.2$, $b=1$) is controlled by $u_t=-0.7\,x_t$, with weights $q=1$ and $r=0.5$. Compute $G$, $W$ and $P_2$ by the recursion, then the cost of the start $x=2$ over $H=2$ steps. Write $P_2$ as a function of the gain $k$, and evaluate it at $k=0$ and $k=1.2$.
---
$G=a-bk=1.2-0.7=0.5$, and $W=q+rk^2=1+0.5\cdot0.49=1.245$. The recursion gives $S_1=W=1.245$ and
$$\begin{aligned}P_2=S_2&=W+G\,S_1\,G\\&=1.245+0.25\cdot1.245\\&=1.55625 .\end{aligned}$$
The cost of $x=2$ is $P_2x^2=4\cdot1.55625=6.225$. Check along the trajectory: step $0$ costs $W\cdot2^2=4.98$; the next state is $Gx=1$, and step $1$ costs $W\cdot1^2=1.245$; the sum is $6.225$. As a function of the gain, $P_2(k)=(1+0.5k^2)\big(1+(1.2-k)^2\big)$, a polynomial of degree $4=2H$. At $k=0$ it is $2.44$: no effort is paid, but the open loop $a=1.2$ grows the state. At $k=1.2$ it is $1.72$: the state is sent to $0$ in one step, and the effort $rk^2=0.72$ is paid. The engine (`RL.coverage.costMatrix` on this scalar family) gives $1.55625$, $6.225$, $2.44$ and $1.72$.
:::

::: question
**Homogeneity and the gain.** With $P_6(K_{\rm E1},1)$ from \ref{worked}, find the cost of the starts $(0,1.5)$ and $(3,0)$ without multiplying out the trajectories. Then explain why doubling the gain does not multiply the cost by a fixed factor.
---
$(0,1.5)=1.5\cdot(0,1)$, so its cost is $1.5^2\cdot2.2657=5.0979$ (the engine gives $5.0979$). $(3,0)=3\cdot(1,0)$, so its cost is $9\cdot5.4025=48.62$. Both use \ref{eq-homog}: the cost is quadratic in the start. The gain enters through $G_K=A-BK$ and $W_K=Q+K^\top RK$, and $P_H$ multiplies up to $H-1$ factors of $G_K$ on each side of $W_K$. So the entries of $P_H$ are polynomials of degree up to $2H=12$ in $(k_1,k_2)$, with terms of many degrees, and no single factor relates $K$ and $2K$. Numerically, $5.4025$ becomes $8.2253$.
:::

::: question
**Which matrix is which?** In one sentence each, say what $G_K(\theta)$, $W_K$ and $P_H(K,\theta)$ do to a start $x$, and give their sizes for E1.
---
$G_K(\theta)$ ($2\times2$) moves the state one step under the gain: $x_1=G_K(\theta)x$. $W_K$ ($2\times2$) prices one step: the stage cost at state $x$ is $x^\top W_Kx$. $P_H(K,\theta)$ ($2\times2$) prices the first $H$ steps from $x$ at once: $J=x^\top P_Hx$. The gain $K$ itself is $1\times2$.
:::

### Where it is used {#uses}

- [[t3-acceptance]]: acceptance $J\le h$, coverage, and the threshold radius $\sqrt{h/\hat J_\theta(\hat x)}$ built from the unit cost.
- [[t3-arms]]: the training objective is an average of costs $J$ over a finite law of conditions, and its gradient is the same average of the $g_z$.
- [[t3-edge]]: homogeneity \ref{eq-homog} reduces coverage to one number per ray.
- [[t3-intervals]]: the recursion \ref{eq-rec} is expanded in the step length to bracket the costs after a finite step.

## Card

### The idea {#idea}

A **condition** $z=(\theta,x)$ is a perturbed plant $x_{t+1}=A(\theta)x_t+B(\theta)u_t$ together with a start $x$. A gain $K$ closes the loop, $u_t=-Kx_t$, so $x_{t+1}=G_K(\theta)x_t$ with $G_K(\theta)=A(\theta)-B(\theta)K$. Each step costs $x_t^\top W_Kx_t$ with $W_K=Q+K^\top RK$, and $H$ steps cost
$$\begin{aligned}J(z)&=x^\top P_H(K,\theta)\,x,\qquad P_H=S_H,\\S_0&=0,\qquad S_{j+1}=W_K+G_K^\top S_jG_K .\end{aligned}$$
Writing $x=\varsigma\hat x$ gives $J=\varsigma^2\hat J_\theta(\hat x)$ with the unit cost $\hat J_\theta(\hat x)=\hat x^\top P_H\hat x$. In $K$, $J$ is a polynomial of degree at most $2H$. The reference law draws $\theta\sim\mu_\Theta$, then a direction $\hat x\sim\nu_\theta$, then a radius with density $f$.

### Worked numbers {#intuition}

E1 (cart, $\Delta t=0.25$, mass $\theta\in[0.5,2.5]$, $Q=I$, $R=0.1$) at $\theta=1$ and $K_{\rm E1}=[2.3689\ \ 3.0373]$, rounded to four decimals:

- $G=\begin{pmatrix}0.9260&0.1551\\-0.5922&0.2407\end{pmatrix}$ and $W=\begin{pmatrix}1.5611&0.7195\\0.7195&1.9225\end{pmatrix}$;
- $P_2=\begin{pmatrix}2.7849&0.7639\\0.7639&2.1251\end{pmatrix}$ and $P_6=\begin{pmatrix}5.4025&1.2924\\1.2924&2.2657\end{pmatrix}$;
- unit costs at $H=6$: $5.4025$ along $(1,0)$ and $2.2657$ along $(0,1)$; the start $(2,0)$ costs $21.6100$.

### Assumptions {#assumptions}

- One fixed gain and one fixed plant per trajectory; $\theta$ is drawn once, at the start.
- $Q,R\succeq0$ symmetric; $P_H(K,\theta)\succ0$ for every plant (automatic when $Q\succ0$).
- Definition `stage3_domain`: $\Theta$ compact, $A,B$ continuous in $\theta$, a measurable direction law, and a radial density that is smooth on the threshold annulus.

### Pitfalls {#pitfalls}

- $J$ is quadratic in the **start**, but in general not in the **gain** (its degree in $K$ can reach $2H$; with $R=0$ and $H=2$ it is quadratic).
- $P_H$ is a cost matrix, not the Stage 2 certificate matrix.
- $\mu_\Theta$ (law of the plant) and $\mu_\theta$ (law of the start given the plant) differ only by the case of the subscript.
- A finite-horizon cost is not a stability test.
- E1 was chosen by declared criteria; it is not a typical family.

### Check yourself {#check}

::: question
Why does the recursion start from $S_0=0$ and not from $S_0=W_K$?
---
$x^\top S_jx$ is the cost of $j$ steps. Zero steps cost nothing, so $S_0=0$, and then $S_1=W_K$ is the cost of one step. Starting from $S_0=W_K$ would count one step too many: $S_H$ would be $P_{H+1}$.
:::

::: question
For a scalar plant with $H=3$, what is the largest possible degree of $J$ as a polynomial in the gain $k$?
---
$2H=6$, when $r\ne0$ and $b\ne0$. The last term of the sum, $t=H-1=2$, is $(G^2)^\top WG^2$: two factors of degree $2$ around one of degree $2$, so degree $6$ in $k$. With $r=0$, $W=q$ is a constant and the largest degree is $4$.
:::

### Where it is used {#uses}

[[t3-acceptance]], [[t3-arms]], [[t3-edge]], [[t3-intervals]].
