+++
summary = "A number that depends on a gain matrix K has a gradient of the same shape as K. Its inner product with a direction is the rate of change along that direction, its negative points downhill fastest, and gradients obey the chain rule and pass through averages whose weights do not depend on K."
prereqs = ["tool-arrows"]
sources = [
  { text = "Partial derivatives, the gradient with respect to a matrix, directional derivatives, steepest descent, the chain rule and linearity: standard calculus facts, derived in this lesson", kind = "bridge explanation", locator = "tool-matrix-gradient Textbook §§2–6 (the multivariable chain rule behind the directional derivative is checked for polynomials, not proved in general)", review = "pending" },
  { text = "Stage 2/3 report draft: the LQ cost, the frozen training law and the descent directions", kind = "personal note", locator = "02_problem_formulation.tex, Definitions stage2_performance and stage2_training_law (sha256 45851d96); 05b_stage3_boundary_targeting.tex, notation for one update and proof sketches of Lemma stage3_turn, Lemma stage3_band and Theorem stage3_edge (sha256 22ac7cc1)", review = "pending" },
]
+++

## Textbook

### The question {#question}

Training changes a gain. Every Stage 3 quantity is a single number that depends on the gain matrix $K$: the cost $J(z)$ of one condition $z$, the training objective $F_q(K)$, the coverage $C(K)$. To say how such a number changes when $K$ moves, and in which direction it falls fastest, we need derivatives with respect to a matrix. This lesson builds them from one-variable derivatives, in five pieces that the later stations use:

- the gradient, a matrix of partial derivatives (\ref{gradient});
- the rate of change along a direction (\ref{directional});
- why the steepest-descent direction is $-\nabla f$ (\ref{steepest});
- the chain rule (\ref{chain});
- averages with fixed weights (\ref{linearity}).

\ref{lq} then works an LQ cost by hand, for horizons $H=1$ and $H=2$.

Recalled from [[tool-arrows]]: the Frobenius inner product $\langle A,B\rangle_F=\sum_{ij}A_{ij}B_{ij}$ of two matrices of the same shape, the norm $\|A\|_F=\sqrt{\langle A,A\rangle_F}$, unit vectors, projections, and the Cauchy–Schwarz inequality with its equality case. The running example has two states and one input, so the gain $K=[k_1\ \ k_2]$ is a point of a plane, the **gain plane**. Every picture here is drawn in it. In this lesson $f$ is a generic function of the gain and $F$ a training objective. From [[tool-probability]] on, $F$ and $f$ also name a radial CDF and density, which are different objects.

### The gradient is a matrix of partial derivatives {#gradient}

A **partial derivative** differentiates with respect to one entry while every other entry is held fixed, so it is an ordinary one-variable derivative. For $f(K)=k_1^2+k_1k_2+2k_2^2$, holding $k_2$ fixed and differentiating in $k_1$ gives $\partial f/\partial k_1=2k_1+k_2$. Holding $k_1$ fixed gives $\partial f/\partial k_2=k_1+4k_2$.

::: definition {#def-gradient} Gradient with respect to a matrix
Let $f$ assign a number $f(K)$ to every $m\times n$ matrix $K$. Its **gradient** at $K$ is the $m\times n$ matrix of partial derivatives,
$$\big[\nabla_Kf(K)\big]_{ij}=\frac{\partial f}{\partial K_{ij}}(K).$$
:::

The gradient has the same shape as $K$, so it is an arrow in the same space as the gain. For a $1\times2$ gain it is $\nabla_Kf=[\partial f/\partial k_1\ \ \ \partial f/\partial k_2]$, an arrow in the gain plane. For the $f$ above at $K=[1\ \ 1]$: $f(K)=1+1+2=4$ and $\nabla_Kf(K)=[2+1\ \ \ 1+4]=[3\ \ 5]$. We write $\nabla f$ when the variable is clear.

**Two building blocks.** Let $x=(x_1,x_2)^\top$ be a fixed column vector. Then $Kx=k_1x_1+k_2x_2$ is a number, and

$$\nabla_K(Kx)=[x_1\ \ x_2]=x^\top,\qquad\nabla_K(Kx)^2=2(Kx)\,x^\top.$$

The first holds because $\partial(k_1x_1+k_2x_2)/\partial k_1=x_1$, and similarly for $k_2$. The second holds because, by the one-variable chain rule, $\partial(k_1x_1+k_2x_2)^2/\partial k_1=2(k_1x_1+k_2x_2)\,x_1$, and similarly for $k_2$. These two cover the input-cost term $R(Kx)^2$ of an LQ cost (\ref{lq}).

Every cost $J$ in this walkthrough is a **polynomial** in the entries of $K$: the closed loop $G$ and the stage weight $W$ are polynomials in $K$, and $P_H$ is built from them by sums and products (\ref{lq} works one out). So all partial derivatives of $J$ exist and are continuous.

### The rate along a direction {#directional}

Move the gain along a straight line, $K+sV$. Here $V$ is a matrix of the same shape as $K$ (a direction) and $s$ is a number (how far to go). Then $s\mapsto f(K+sV)$ is a function of one variable, and its derivative at $s=0$ is the rate at which $f$ changes when the gain starts to move along $V$.

::: theorem {#thm-directional} Directional derivative
If $f$ has continuous partial derivatives near $K$, then
$$\begin{aligned}&\frac{d}{ds}f(K+sV)\Big|_{s=0}\\&\quad=\sum_{i,j}\frac{\partial f}{\partial K_{ij}}(K)\,V_{ij}\\&\quad=\langle\nabla f(K),V\rangle_F.\end{aligned} \label{directional-formula}$$
:::

The second equality is the definition of the Frobenius product. The first is the multivariable chain rule: each entry $K_{ij}+sV_{ij}$ moves at rate $V_{ij}$, and each contributes its partial derivative times its rate. We do not prove the general statement; it is a standard theorem of multivariable calculus. For polynomials, which is all the costs need, it can be checked by expanding. Here is the check for our $f$, with $V=[v_1\ \ v_2]$:

$$\begin{aligned}f(K+sV)&=(k_1+sv_1)^2+(k_1+sv_1)(k_2+sv_2)\\&\quad+2(k_2+sv_2)^2\\&=f(K)+s\big[(2k_1+k_2)v_1+(k_1+4k_2)v_2\big]\\&\quad+s^2\big(v_1^2+v_1v_2+2v_2^2\big).\end{aligned}$$

Differentiating in $s$ and setting $s=0$ leaves only the coefficient of $s$. That coefficient is $\langle\nabla f(K),V\rangle_F$, with $\nabla f=[2k_1+k_2\ \ \ k_1+4k_2]$. For a general polynomial the same happens term by term. By the product rule, the coefficient of $s$ in a product of entries of $K+sV$ is a sum over its factors: that factor's entry of $V$ times the product of the other factors. This is again $\sum_{ij}(\partial/\partial K_{ij})\,V_{ij}$ applied to the product.

::: example {#ex-directional} A rate, checked by a short step
At $K=[1\ \ 1]$, where $\nabla f=[3\ \ 5]$, take the unit direction $V=[0.6\ \ 0.8]$. Then $\langle\nabla f,V\rangle_F=1.8+4.0=5.8$. The expansion predicts $f(K+sV)=4+5.8s+2.12s^2$, since $v_1^2+v_1v_2+2v_2^2=0.36+0.48+1.28=2.12$. For $s=0.01$: $f([1.006\ \ 1.008])=4.058212$, so the slope over that short step is $(4.058212-4)/0.01=5.8212$. As $s$ shrinks, the slope approaches $5.8$; the excess $2.12s$ is the $s^2$ term divided by $s$.
:::

**Unit directions give rates per unit length.** Doubling $V$ doubles the rate: $\langle\nabla f,2V\rangle_F=2\langle\nabla f,V\rangle_F$. To compare directions fairly we use unit directions, $\|V\|_F=1$. Then $\langle\nabla f,V\rangle_F$ is the change of $f$ per unit of Frobenius distance travelled, which is the projection of $\nabla f$ onto $V$ ([[tool-arrows]]).

### Why the steepest-descent direction is the negative gradient {#steepest}

Which unit direction lowers $f$ fastest? By \ref{directional-formula} we must make $\langle\nabla f,V\rangle_F$ as negative as possible over all $V$ with $\|V\|_F=1$. Cauchy–Schwarz ([[tool-arrows]]) answers this directly:

$$\langle\nabla f,V\rangle_F\ge-\|\nabla f\|_F\,\|V\|_F=-\|\nabla f\|_F,$$

and equality holds exactly when $V$ is a nonnegative multiple of $-\nabla f$. With $\|V\|_F=1$ and $\nabla f\ne0$, that leaves one direction.

::: theorem {#thm-steepest} Steepest descent
If $\nabla f(K)\ne0$, the unit direction along which $f$ decreases fastest is $V^\ast=-\nabla f(K)/\|\nabla f(K)\|_F$, and its rate is $-\|\nabla f(K)\|_F$. Every other unit direction has a larger rate.
:::

Three consequences:

- Along a direction perpendicular to $\nabla f$ the rate is $0$. When $\nabla f(K)\ne0$, such a direction is tangent to the contour line through $K$, the curve on which $f$ keeps the value $f(K)$. So, wherever the gradient is not zero, it is perpendicular to the contour lines. (At a point where $\nabla f=0$ the level set need not be a curve: for the bowl at $K=0$ it is the single point $K=0$.)
- A **steepest-descent step** of length $s$ is $K+sV^\ast$. Stage 3 writes $D=-\nabla F_q(K)$ for the descent direction of a training objective and $\hat D=D/\|D\|_F$ for its unit version, so the step is $K+s\hat D$.
- Ranking directions by their rates only makes sense at **equal length**. Without the condition $\|V\|_F=1$, a longer $V$ would always look "faster". This is why the two Stage 3 arms are compared at one common step length $s$ ([[t3-arms]]).

::: example {#ex-steepest} Ranking directions
For $\nabla f=[3\ \ 5]$: $\|\nabla f\|_F=\sqrt{34}\approx5.831$, and $V^\ast\approx[-0.514\ \ {-0.857}]$ with rate $-5.831$. Some other unit directions:

- $V=[-0.6\ \ {-0.8}]$: rate $-5.8$, close to the best (its angle to $V^\ast$ is about $5.9^\circ$);
- $V=[-1\ \ 0]$: rate $-3$;
- $V\approx[0.857\ \ {-0.514}]$, along the contour: rate $0$;
- $V=[0.6\ \ 0.8]$: rate $+5.8$, uphill.
:::

::: figure {#fig-gradient}
{{gain-gradient}}
Contour lines of a cost over the gain plane. "Bowl" is $f(K)=k_1^2+k_1k_2+2k_2^2$; "LQ, H = 2" is the cost of \ref{lq}; "Mixture" is the average of \ref{linearity}. Drag the gain $K$ and the tip of the unit direction $V$, or focus a handle and use the arrow keys. The gradient arrow is drawn at one fifth of its length, or shorter if it would be longer than 2 gain units (so it can still run past the plot's edge, where it is clipped); the readout gives the factor. The readout compares $\langle\nabla f,V\rangle_F$ with the slope of $f$ over a short step, and with the steepest rate $-\|\nabla f\|_F$.
:::

### The chain rule {#chain}

Later stations apply a one-variable function to a cost, as in $\sqrt{h/J(K)}$ or $\psi(h-J(K))$.

::: theorem {#thm-chain} Chain rule
Let $J$ have partial derivatives at $K$, and let $\psi$ be a function of one variable that is differentiable at the number $J(K)$. Then
$$\nabla_K\,\psi\big(J(K)\big)=\psi'\big(J(K)\big)\,\nabla_KJ(K).$$
:::

::: proof
Fix one entry $(i,j)$ and hold the others fixed. Then $K_{ij}\mapsto\psi(J(K))$ is a composition of two functions of one variable, and the one-variable chain rule gives $\partial\psi(J)/\partial K_{ij}=\psi'(J)\,\partial J/\partial K_{ij}$. Collecting these entries into a matrix gives the statement.
:::

The number $\psi'(J(K))$ only rescales the arrow $\nabla J$. It never turns it, although a negative factor reverses it. Two forms recur:

- **Powers.** $\nabla_K\,J^p=pJ^{p-1}\nabla_KJ$ wherever $J>0$. For the bowl $f$ at $K=[1\ \ 1]$, with $p=\tfrac12$: $\nabla\sqrt f=[3\ \ 5]/(2\sqrt4)=[0.75\ \ 1.25]$. With $p=-\tfrac12$ this gives the gradient of the threshold radius used in [[t3-edge]]. [[tool-integrals]] does it for one gain entry; [[t3-edge]] asks for the matrix version as an exercise.
- **A function of $h-J$.** The inner function $h-J(K)$ has gradient $-\nabla J$, so $\nabla_K\psi(h-J(K))=-\psi'(h-J(K))\,\nabla_KJ(K)$.

::: example {#ex-ramp} The straight part of a ramp
Let $w>0$ and let $\psi(t)=(t+w)/(2w)$ for $-w<t<w$, a straight line of slope $\psi'=1/(2w)$. If $|h-J(K)|<w$, then $\nabla_K\psi(h-J(K))=-\nabla_KJ(K)/(2w)$. For the bowl at $K=[1\ \ 1]$, with $h=4.5$ and $w=1$: $h-f(K)=0.5$ lies between $-1$ and $1$, so the gradient is $-[3\ \ 5]/2=[-1.5\ \ {-2.5}]$. [[t3-band]] builds its smoothed coverage from a ramp whose sloped part is exactly this line. At the two kinks $t=\pm w$ the ramp has no derivative; that station explains why those points do not matter.
:::

### Averages with fixed weights pass through the gradient {#linearity}

A training objective is a weighted sum of costs, $F(K)=\sum_zq(z)J_z(K)$, where the weights $q(z)\ge0$ are **fixed numbers**, chosen before we differentiate.

::: theorem {#thm-linearity} Linearity
If the weights $q(z)$ do not depend on $K$, then
$$\nabla_K\sum_zq(z)J_z(K)=\sum_zq(z)\,\nabla_KJ_z(K).$$
In particular, for two objectives and a fixed weight $\lambda$,
$$\nabla\big((1-\lambda)F_0+\lambda F_1\big)=(1-\lambda)\nabla F_0+\lambda\nabla F_1.$$
:::

::: proof
Take one entry $(i,j)$. The derivative of a sum is the sum of the derivatives, and a constant factor comes out of a derivative: $\partial(q(z)J_z)/\partial K_{ij}=q(z)\,\partial J_z/\partial K_{ij}$, because $q(z)$ is a constant. Collect the entries into a matrix.
:::

In words: the gradient of an average is the average of the gradients, with the same weights.

::: example {#ex-linearity} Two bowls and their mixture
Let $f_0(K)=k_1^2+k_1k_2+2k_2^2$, the bowl above, and $f_1(K)=2(k_1-2)^2+(k_2-1)^2$, so that $\nabla f_1=[4(k_1-2)\ \ \ 2(k_2-1)]$. At $K=[1\ \ 1]$: $\nabla f_0=[3\ \ 5]$ and $\nabla f_1=[-4\ \ 0]$. Put $f_\lambda=(1-\lambda)f_0+\lambda f_1$ with $\lambda=0.25$. The theorem gives
$$\nabla f_\lambda=0.75\,[3\ \ 5]+0.25\,[-4\ \ 0]=[1.25\ \ 3.75].$$
Directly: $\partial f_\lambda/\partial k_1=0.75(2k_1+k_2)+0.25\cdot4(k_1-2)=2.25-1=1.25$, and $\partial f_\lambda/\partial k_2=0.75(k_1+4k_2)+0.25\cdot2(k_2-1)=3.75+0=3.75$.
:::

::: figure {#fig-linearity}
{{gain-gradient mix}}
The mixture $f_\lambda=(1-\lambda)f_0+\lambda f_1$ of \ref{ex-linearity}. The arrows $\nabla f_0$ and $\nabla f_1$ are drawn in the colors of the two Stage 3 arms, and the dashed path adds $(1-\lambda)\nabla f_0$ and $\lambda\nabla f_1$ head to tail; it ends at the tip of $\nabla f_\lambda$. The readout compares this sum with a gradient of $f_\lambda$ computed independently, by finite differences.
:::

**Why "fixed" matters.** If a weight changes with $K$, the product rule adds a term: $\partial(q(K)J)/\partial K_{ij}=q\,\partial J/\partial K_{ij}+J\,\partial q/\partial K_{ij}$. For example, take $F(K)=q(K)f_0(K)+(1-q(K))f_1(K)$ with $q(K)=k_1/2$, which equals $0.5$ at $K=[1\ \ 1]$. Averaging the gradients with the weights frozen at $0.5$ gives $0.5\,[3\ \ 5]+0.5\,[-4\ \ 0]=[-0.5\ \ 2.5]$. The true gradient is $[0.5\ \ 2.5]$. The difference is the extra term $(f_0-f_1)\nabla q=(4-2)\,[0.5\ \ 0]=[1\ \ 0]$.

Stage 3 avoids this on purpose. The training law $q$ is chosen by evaluating the parent gain once (which conditions lie in the band), and is then **frozen**. The descent direction differentiates the costs with $q$ held fixed, not the rule that built $q$ (Definition `stage2_training_law` in the report). A reader of [[value-error]] has seen a similar move: semi-gradient methods treat the bootstrapped target as a fixed number when they differentiate. The difference is that here, holding $q$ fixed is part of the definition of the objective $F_q$, so $D=-\nabla F_q(K)$ is its exact gradient.

**Finite sums and integrals.** The theorem is about finite sums, which covers a finite training grid. For an average over a continuous law, which is an integral, moving $\nabla$ inside needs an extra argument. [[tool-integrals]] supplies it.

### Worked example: an LQ cost with H = 1 and H = 2 {#lq}

We recall from [[t3-setting]] only what is needed here. A plant moves by $x^+=Ax+Bu$, and the controller sets $u=-Kx$, so the closed loop is $x^+=Gx$ with $G=A-BK$. One step from the state $x$ costs $x^\top Qx+u^\top Ru$. Substituting $u=-Kx$ turns this into $x^\top Wx$, with the stage weight $W=Q+K^\top RK$. The $H$-step cost from the start $x$ is $J=x^\top P_Hx$, where

$$P_1=W,\qquad P_2=W+G^\top WG.$$

So the cost with $H=2$ is the cost of the first step from $x$ plus the cost of the second step from $Gx$, because $x^\top G^\top WGx=(Gx)^\top W(Gx)$.

Take a double integrator (position and velocity, time step $1$):

$$A=\begin{pmatrix}1&1\\0&1\end{pmatrix},\qquad B=\begin{pmatrix}0\\1\end{pmatrix},$$

with $Q=I$, $R=1$, the start $x=(1,0)^\top$ and the gain $K=[k_1\ \ k_2]$. Then $Kx=k_1$.

**H = 1.** $J_1(K)=x^\top Qx+R(Kx)^2=1+k_1^2$. By the building block of \ref{gradient}, $\nabla J_1=2R(Kx)\,x^\top=[2k_1\ \ 0]$. At $K=[1\ \ 2]$: $J_1=2$ and $\nabla J_1=[2\ \ 0]$. The velocity gain $k_2$ has no effect, because the start has zero velocity.

**H = 2.** The next state is

$$x^+=Gx=Ax-B(Kx)=\begin{pmatrix}1\\0\end{pmatrix}-\begin{pmatrix}0\\k_1\end{pmatrix}=\begin{pmatrix}1\\-k_1\end{pmatrix}.$$

Its velocity is $-k_1$, so now $k_2$ matters: $Kx^+=k_1-k_1k_2=k_1(1-k_2)$. The second step costs $(x^+)^\top Qx^++R(Kx^+)^2=1+k_1^2+k_1^2(1-k_2)^2$, and adding the first step gives

$$J_2(K)=2+2k_1^2+k_1^2(1-k_2)^2. \label{lq-cost}$$

Each partial derivative is a one-variable derivative with the other gain held fixed:

$$\begin{aligned}\frac{\partial J_2}{\partial k_1}&=4k_1+2k_1(1-k_2)^2,\\\frac{\partial J_2}{\partial k_2}&=-2k_1^2(1-k_2).\end{aligned}$$

At $K=[1\ \ 2]$: $J_2=2+2+1=5$ and $\nabla J_2=[4+2\ \ \ 2]=[6\ \ 2]$.

**Check through the matrices.** At $K=[1\ \ 2]$,

$$G=A-BK=\begin{pmatrix}1&1\\-1&-1\end{pmatrix},\qquad W=I+K^\top K=\begin{pmatrix}2&2\\2&5\end{pmatrix}.$$

Multiplying out, $WG=\begin{pmatrix}0&0\\-3&-3\end{pmatrix}$ and $G^\top WG=\begin{pmatrix}3&3\\3&3\end{pmatrix}$, so

$$P_2=\begin{pmatrix}5&5\\5&8\end{pmatrix},\qquad J_2=x^\top P_2x=5,$$

the top-left entry. The gradient $[6\ \ 2]$ also agrees with the walkthrough's engine (`RL.coverage.gradient`, which differentiates the recursion for $P_H$ exactly).

**Rates.** Along $V=[0.6\ \ 0.8]$ the rate is $\langle[6\ \ 2],V\rangle_F=3.6+1.6=5.2$. Short steps confirm it: the slope $(J_2(K+sV)-J_2(K))/s$ is $5.578$ for $s=0.1$, $5.237$ for $s=0.01$ and $5.204$ for $s=0.001$. The steepest-descent unit direction is $-[6\ \ 2]/\sqrt{40}\approx[-0.949\ \ {-0.316}]$, with rate $-\sqrt{40}\approx-6.325$.

Note the shape: $\nabla_KJ$ is $1\times2$, like $K$, so it is an arrow in the gain plane. Stage 3 writes it $g_z$ for the condition $z$, here one plant and the start $x$. The second exercise repeats the computation for another start, and the third averages the two starts.

### Where these are used {#uses}

- **[[t3-setting]], [[t3-arms]].** The gain gradient $g_z=\nabla_KJ(z)$ of each condition is a matrix with the shape of $K$ (\ref{gradient}, \ref{lq}). The arms are steepest-descent directions $D_i=-\nabla F(K)$ with unit versions $\hat D_i$, compared at one step length $s$ (\ref{steepest}).
- **[[t3-turn]], Lemma `stage3_turn` (link 1).** Linearity (\ref{linearity}) for the frozen mixture $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$ gives $\nabla F_q=(1-\lambda)\nabla F_{q_{\rm base}}+\lambda b$, that is, $D_1=(1-\lambda)D_0-\lambda b$. The same linearity gives the band rate $\bar a_i=\mathbb E_{q_{\rm tar}}[-\langle g_z,\hat D_i\rangle_F]=-\langle b,\hat D_i\rangle_F$.
- **[[t3-band]], Lemma `stage3_band` (i) (link 2).** The chain rule (\ref{chain}) with the ramp $\psi_w$: $\nabla_K\psi_w(h-J)=-\psi_w'(h-J)\,\nabla_KJ$, where $\psi_w'=1/(2w)$ on the band and $0$ off it. Then $\nabla$ passes through the average over the law $\nu$: by \ref{linearity} for a finite law, and by [[tool-integrals]] for a continuous one.
- **[[t3-edge]], Theorem `stage3_edge` (link 3).** The chain rule for a power gives the gradient of the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$. [[tool-integrals]] does it for one gain entry; that station asks for the matrix version as an exercise. The directional derivative (\ref{directional-formula}) turns $\nabla_KC$ into the coverage rate $\dot c(V)=\langle\nabla_KC,V\rangle_F$ along a unit direction $V$.
- **[[t3-rate]], Corollary `stage3_rate` (link 4).** The arm rates $\dot c_i=\dot c(\hat D_i)$ are directional derivatives along the unit steps.

### Exercises {#exercises}

::: question
For $f(K)=(k_1+2k_2)^2-k_2$, find $\nabla f$ at $K=[1\ \ 1]$, the rate along the unit direction $V=[0.8\ \ {-0.6}]$, and the steepest-descent unit direction with its rate.
---
$\partial f/\partial k_1=2(k_1+2k_2)=6$ and $\partial f/\partial k_2=4(k_1+2k_2)-1=11$, so $\nabla f=[6\ \ 11]$. The rate along $V$ is $6\cdot0.8+11\cdot(-0.6)=4.8-6.6=-1.8$: $f$ decreases along $V$, but slowly. Since $\|\nabla f\|_F=\sqrt{36+121}=\sqrt{157}\approx12.53$, the steepest-descent direction is $-[6\ \ 11]/12.53\approx[-0.479\ \ {-0.878}]$, with rate $-12.53$.
:::

::: question
Repeat \ref{lq} with the start $x=(0,1)^\top$. Compute $J_1$, the next state $x^+=Gx$, $J_2$ as a polynomial in $k_1$ and $k_2$, and $\nabla J_2$ at $K=[1\ \ 2]$. Check $J_2$ against $P_2$.
---
Now $Kx=k_2$, so $J_1=1+k_2^2$. Next, $Ax=(1,1)^\top$ and $x^+=Ax-B(Kx)=(1,\ 1-k_2)^\top$, so $Kx^+=k_1+k_2(1-k_2)$. Then
$$\begin{aligned}J_2&=1+k_2^2+1+(1-k_2)^2\\&\quad+(k_1+k_2-k_2^2)^2.\end{aligned}$$
At $K=[1\ \ 2]$: $J_2=1+4+1+1+(1+2-4)^2=8$, the bottom-right entry of $P_2=\begin{pmatrix}5&5\\5&8\end{pmatrix}$. The partial derivatives are $\partial J_2/\partial k_1=2(k_1+k_2-k_2^2)=-2$ and
$$\begin{aligned}\frac{\partial J_2}{\partial k_2}&=2k_2-2(1-k_2)\\&\quad+2(k_1+k_2-k_2^2)(1-2k_2)\\&=4+2+6=12.\end{aligned}$$
So $\nabla J_2=[-2\ \ 12]$.
:::

::: question
A training objective puts the fixed weight $0.7$ on the start $(1,0)^\top$ and $0.3$ on the start $(0,1)^\top$, with the plant and $H=2$ of \ref{lq}: $F(K)=0.7J_a(K)+0.3J_b(K)$. Find $\nabla F$ at $K=[1\ \ 2]$ and the descent direction $D=-\nabla F$. Then suppose the weights were recomputed at every gain instead, for example the weight on the first start being $0.7$ while $J_a(K)\le5.5$ and $0$ otherwise. Why does the formula no longer give the gradient?
---
By linearity, $\nabla F=0.7\,[6\ \ 2]+0.3\,[-2\ \ 12]=[4.2-0.6\ \ \ 1.4+3.6]=[3.6\ \ 5.0]$, so $D=[-3.6\ \ {-5.0}]$. If the weights depend on $K$, the product rule adds the terms $J_z\nabla q(z)$. With a threshold rule it is worse: $q$ jumps where $J_a(K)$ crosses $5.5$, so $F$ itself jumps there and has no gradient at those gains. Stage 3 avoids both problems by choosing $q$ once, at the parent gain, and freezing it.
:::

## Card

### The idea {#idea}

For a number $f(K)$ that depends on a matrix $K$, the gradient $\nabla_Kf$ is the matrix of partial derivatives $\partial f/\partial K_{ij}$. It has the same shape as $K$. Then:

- the rate along $V$ is $\frac{d}{ds}f(K+sV)\big|_{s=0}=\langle\nabla f,V\rangle_F$;
- among unit directions $V$, the rate is smallest at $V=-\nabla f/\|\nabla f\|_F$, where it equals $-\|\nabla f\|_F$ (Cauchy–Schwarz);
- the chain rule: $\nabla\psi(J)=\psi'(J)\nabla J$, so $\nabla\psi(h-J)=-\psi'(h-J)\nabla J$;
- linearity: $\nabla\sum_zq(z)J_z=\sum_zq(z)\nabla J_z$ when the weights do not depend on $K$.

### Intuition and example {#intuition}

- $f=k_1^2+k_1k_2+2k_2^2$ at $K=[1\ \ 1]$: $\nabla f=[3\ \ 5]$. Along $[0.6\ \ 0.8]$ the rate is $5.8$. Steepest descent is $\approx[-0.514\ \ {-0.857}]$, with rate $-\sqrt{34}\approx-5.83$.
- LQ cost of a double integrator, $Q=I$, $R=1$, start $(1,0)^\top$: $J_1=1+k_1^2$ and $J_2=2+2k_1^2+k_1^2(1-k_2)^2$. At $K=[1\ \ 2]$, $J_2=5$ and $\nabla J_2=[6\ \ 2]$.
- Where $\nabla f\ne0$, the gradient is perpendicular to the contour lines, because the rate along a contour is $0$.

### Pitfalls {#pitfalls}

- Compare rates at equal length: $\langle\nabla f,2V\rangle_F=2\langle\nabla f,V\rangle_F$.
- Weights that depend on $K$ add product-rule terms. The Stage 3 training law is frozen at the parent gain.
- The chain rule needs $\psi$ to be differentiable at $J(K)$. A ramp has no derivative at its kinks.
- Moving $\nabla$ inside an integral needs more than linearity ([[tool-integrals]]).

### Check yourself {#check}

::: question
At some gain, $\nabla f=[0\ \ {-2}]$. What is the rate along $V=[1\ \ 0]$, and what is the steepest-descent unit direction?
---
The rate is $0\cdot1+(-2)\cdot0=0$: $V$ runs along the contour. The steepest-descent direction is $-[0\ \ {-2}]/2=[0\ \ 1]$, with rate $-2$.
:::

### Where it is used {#uses}

[[t3-setting]], [[t3-arms]], [[t3-turn]] (linearity), [[t3-band]] (chain rule), [[t3-edge]] (chain rule and the directional rate), [[t3-rate]] (the arm rates).
