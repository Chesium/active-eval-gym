+++
summary = "Write a start as radius times direction. A quadratic cost grows like the radius squared, its sublevel sets meet every ray in a segment from the origin, and their mass is an average over directions of one radial CDF value per ray."
prereqs = ["tool-probability"]
sources = [
  { text = "Homogeneity of quadratic forms, star-shaped sublevel sets, and the mass of a star-shaped set as an average over directions of the radial CDF: standard facts, proved in this lesson", kind = "bridge explanation", locator = "tool-polar Textbook §§2–6 (the uniform-direction case uses Tonelli's theorem, stated in tool-integrals; the Gaussian-in-an-ellipse value is computed and checked numerically)", review = "pending" },
  { text = "Stage 3 report draft: the steps that reduce coverage and certificate masses to rays", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Definition stage3_domain, Theorem stage3_edge (ray form) and Theorem stage3_radius (reduce to rays) (sha256 22ac7cc1)", review = "pending" },
]
+++

## Textbook

### The question: the mass of an ellipse {#question}

Fix a plant $\theta$ and a gain $K$. A start $x\in\mathbb R^n$ is accepted when its cost $J(x)=x^\top Px$ is at most the threshold $h$, where $P=P_H(K,\theta)$ is the $H$-step cost matrix ([[t3-setting]]). In the plane ($n=2$), and when $P$ is positive definite ($x^\top Px>0$ for every $x\ne0$; see \ref{homogeneity}), the accepted starts fill an ellipse centered at the origin. Coverage asks for the **probability** that a random start lands in it.

The area of an ellipse is easy. Its probability under a Gaussian start is not: no elementary formula gives it, and the ellipse changes shape whenever $K$ changes. This lesson describes each start by its distance from the origin and its direction, and finds that the question splits into **one number per direction**. The proofs of Theorems `stage3_edge` and `stage3_radius` rest on this move.

**Notation.** $\varsigma\ge0$ is a radius, $\hat x$ a unit vector (a direction) and $\alpha$ an angle. $P$ is a symmetric $n\times n$ matrix (symmetric: $P^\top=P$, that is, $P_{ij}=P_{ji}$), and $x^\top Px=\sum_{i,j}P_{ij}x_ix_j$ is a number ([[tool-arrows]]). Laws, CDFs and densities are as in [[tool-probability]].

### Radius and direction {#rays}

Every nonzero $x$ is a length times a direction:
$$x=\varsigma\hat x\qquad\varsigma=\|x\|\qquad\hat x=x/\|x\| ,$$
where $\|x\|=\sqrt{x_1^2+\dots+x_n^2}$ is the length of $x$. The direction $\hat x$ lies on the unit circle (for $n=2$), or on the unit sphere $\mathbb S^{n-1}$ of vectors of length $1$. In the plane, $\hat x=(\cos\alpha,\sin\alpha)$ for an angle $\alpha\in[0,2\pi)$. The **ray** in direction $\hat x$ is the half-line $\{\varsigma\hat x:\varsigma\ge0\}$. Each nonzero point lies on exactly one ray, at exactly one radius, so the rays cut the plane into half-lines that do not overlap.

### Homogeneity: the cost along a ray {#homogeneity}

::: lemma {#lem-homog} Homogeneity of a quadratic form
For every matrix $P$, direction $\hat x$ and radius $\varsigma\ge0$,
$$J(\varsigma\hat x)=(\varsigma\hat x)^\top P(\varsigma\hat x)=\varsigma^2\,\hat x^\top P\hat x=\varsigma^2\hat J(\hat x) .$$
:::

::: proof
The number $\varsigma$ can be pulled out of both factors of the matrix product, once from each side.
:::

The number $\hat J(\hat x)=\hat x^\top P\hat x$ is the **unit cost**: the cost of the start of length $1$ in direction $\hat x$. Along a ray, the cost is the unit cost times the radius squared; doubling a start quadruples its cost. In Stage 3 the matrix depends on the plant and the gain, $P=P_H(K,\theta)$, so
$$J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)\qquad\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\,\hat x .$$

**Example.** For $P=\begin{pmatrix}1/4&0\\0&1\end{pmatrix}$, the unit cost at angle $\alpha$ is $\hat J(\alpha)=\tfrac14\cos^2\alpha+\sin^2\alpha$. It is $0.25$ along the $x_1$-axis ($\alpha=0$), $0.625$ on the diagonal ($\alpha=45^\circ$) and $1$ along the $x_2$-axis ($\alpha=90^\circ$).

**Positive definite.** $P$ is **positive definite**, written $P\succ0$, when $x^\top Px>0$ for every $x\ne0$; equivalently, $\hat J(\hat x)>0$ in every direction. [[lyapunov-functions]] meets the same condition for certificates. Definition `stage3_domain` assumes $P_H(K,\theta)\succ0$ for every plant. This holds, for example, when $Q\succ0$. The first term of $P_H$ is $W_K=Q+K^\top RK$, and $x^\top W_Kx=x^\top Qx+(Kx)^\top R(Kx)$. The first part is positive for $x\ne0$, and the second is never negative, because the input cost $u^\top Ru$ of the input $u=Kx$ is never negative ($R\succeq0$ in the report). The remaining terms together are $G^\top S\,G$, where $G$ is the closed-loop matrix and $S=P_{H-1}$ is the cost matrix for one step fewer, built the same way. By the same argument for the shorter horizon, $v^\top Sv\ge0$ for every vector $v$, so $x^\top G^\top SG\,x=(Gx)^\top S(Gx)\ge0$. Adding a part that is never negative to one that is always positive keeps the sum positive ([[tool-matrix-order]] develops this order on matrices).

### Star-shaped sets {#star}

::: definition {#def-star} Star-shaped set
A set $S$ is **star-shaped** about the origin if, with every point $x$, it contains the whole segment from $0$ to $x$. Then each ray meets $S$ in a segment that starts at $0$. For the closed sets used here (closed: the set contains its own edge), that segment is $[0,\bar\varsigma(\hat x)]$ for a **cut-off radius** $\bar\varsigma(\hat x)\in[0,\infty]$: the point $\varsigma\hat x$ is in $S$ exactly when $\varsigma\le\bar\varsigma(\hat x)$.
:::

::: lemma {#lem-sublevel} Sublevel sets of a positive definite form
If $P\succ0$ and $h>0$, the set $S_h=\{x:x^\top Px\le h\}$ is star-shaped, and the ray in direction $\hat x$ meets it in $[0,\bar\varsigma(\hat x)]$ with
$$\bar\varsigma(\hat x)=\sqrt{h/\hat J(\hat x)} .$$
:::

::: proof
By \ref{lem-homog}, $\varsigma\hat x\in S_h$ means $\varsigma^2\hat J(\hat x)\le h$. Since $\hat J(\hat x)>0$, divide by it: $\varsigma^2\le h/\hat J(\hat x)$, that is, $\varsigma\le\sqrt{h/\hat J(\hat x)}$ for $\varsigma\ge0$. If $x\in S_h$, every point $tx$ with $0\le t\le1$ has cost $t^2J(x)\le h$, so the segment from $0$ to $x$ lies in $S_h$.
:::

In Stage 3 this cut-off is the **threshold radius** $\bar\varsigma_\theta(\hat x)=\sqrt{h/\hat J_\theta(\hat x)}$: along that ray, a start is accepted exactly when its radius is at most $\bar\varsigma$. In the example above with $h=1$, the cut-offs are $2$ at $\alpha=0$, $1/\sqrt{0.625}=1.2649$ at $45^\circ$ and $1$ at $90^\circ$, and $S_1$ is the ellipse $x_1^2/4+x_2^2\le1$ with semi-axes $2$ and $1$.

**Two different failures.** The first breaks star-shapedness; the second keeps it and breaks only the formula for the cut-off.

- *A set that is not star-shaped.* The ring $1\le\|x\|\le2$ meets each ray in $[1,2]$, a segment that does not start at $0$. Its mass needs two radii per ray, not one.
- *A form that is not positive definite.* For $P=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$, the unit cost is $\hat J(\alpha)=\cos^2\alpha-\sin^2\alpha=\cos2\alpha$, negative for $45^\circ<\alpha<135^\circ$ and for $225^\circ<\alpha<315^\circ$. On those rays $J(\varsigma\hat x)=\varsigma^2\cos2\alpha\le h$ for every radius: the whole ray is accepted and $\bar\varsigma=\infty$. The set $\{J\le h\}$ is still star-shaped, since each ray meets it in a segment from $0$. What fails is the formula $\sqrt{h/\hat J}$, which makes no sense when $\hat J\le0$.

The second failure is why Stage 3 assumes $P_H\succ0$, and why its explicit-radius theorem keeps every certificate's unit cost at least half the true one ([[t3-radius]]).

### The mass of a star-shaped set {#mass}

Stage 3 draws a start in two stages: first a direction $\hat x$ from a **direction law** $\nu$, then a radius $\varsigma$ from a density $f(\cdot\mid\hat x)$ that may depend on the direction, with CDF $F(\cdot\mid\hat x)$.

**What the bar means here.** The recipe attaches one radial law to each direction, and $f(\cdot\mid\hat x)$ names the law attached to $\hat x$: once the direction has been drawn, the radius is drawn from it. This is not the conditioning of [[tool-probability]], which divides by the probability of an event. Under uniform directions, the event “the direction is exactly $\hat x$” has probability $0$, and nothing is divided by it. For a finite grid of directions the two readings agree: then $F(\cdot\mid\hat x_j)$ is the radial law given the event “direction $j$ was drawn”, which has probability $\nu_j>0$.

Definition `stage3_domain` allows two kinds of direction law:

- a **finite grid** of directions $\hat x_1,\dots,\hat x_k$ with weights $\nu_1,\dots,\nu_k$ that add up to $1$;
- the **uniform** law on the circle, with angle density $1/(2\pi)$ on $[0,2\pi)$ (or the uniform law on the sphere, in more dimensions).

The isotropic Gaussian start of [[tool-probability]] has this form: a uniform direction, then a Rayleigh radius, the same radial law in every direction.

::: theorem {#thm-polar-mass} Mass of a star-shaped set
Let $S$ be star-shaped with cut-off radius $\bar\varsigma(\hat x)$, let the start be drawn as above, and set $F(\infty\mid\hat x)=1$. For a finite grid of directions,
$$\Pr(x\in S)=\sum_{j=1}^k\nu_j\,F\big(\bar\varsigma(\hat x_j)\mid\hat x_j\big) ,$$
and for uniform directions in the plane,
$$\Pr(x\in S)=\frac1{2\pi}\int_0^{2\pi}F\big(\bar\varsigma(\alpha)\mid\alpha\big)\,d\alpha .$$
In words: **the mass of a star-shaped set is the average over directions of the radial CDF at the cut-off radius.**
:::

::: proof
*Finite grid.* Split on the direction drawn. The event “$x\in S$” is the union of the non-overlapping events “direction $j$ is drawn and $\varsigma\hat x_j\in S$”, for $j=1,\dots,k$, so its probability is the sum of theirs. Given direction $j$, the start is in $S$ exactly when $\varsigma\le\bar\varsigma(\hat x_j)$, which has probability $F(\bar\varsigma(\hat x_j)\mid\hat x_j)$. So the $j$-th event has probability $\nu_j\,F(\bar\varsigma(\hat x_j)\mid\hat x_j)$.

*Uniform directions, by wedges.* Write $\mathrm{acc}(\alpha)=F\big(\bar\varsigma(\alpha)\mid\alpha\big)$ for the accepted mass on the ray at angle $\alpha$, and suppose first that $\mathrm{acc}$ is continuous, as it is for the Gaussian start and a positive definite $P$. Cut the circle into $k$ equal wedges of angle $2\pi/k$. The direction lands in each wedge with probability $1/k$. Whichever angle $\alpha$ inside the wedge is drawn, the start on that ray is accepted with probability $\mathrm{acc}(\alpha)$, a number between the smallest and the largest value of $\mathrm{acc}$ on the wedge. When the radial law is the same in every direction, as for the Gaussian start, this needs nothing more. Inside the wedge, the starts with radius at most the smallest cut-off are all in $S$, and $S$ holds no start with radius above the largest cut-off. The radius is drawn independently of the wedge, so the wedge's share of $S$ lies between $\frac1k F(\text{smallest cut-off})$ and $\frac1k F(\text{largest cut-off})$. When the radial law depends on the direction, the same statement, that a mixture of such numbers stays between them, is the definition of the two-stage law, made rigorous by Tonelli's theorem below. Either way, the mass of $S$ inside wedge $j$ lies between
$$\frac1k\cdot(\text{smallest acc on wedge }j)\qquad\text{and}\qquad\frac1k\cdot(\text{largest acc on wedge }j).$$
Add over the wedges. Since $1/k=(2\pi/k)/(2\pi)$, $\Pr(x\in S)$ lies between a lower and an upper sum of rectangles of width $2\pi/k$ under the curve $\mathrm{acc}$, divided by $2\pi$. Both sums squeeze to the area $\int_0^{2\pi}\mathrm{acc}(\alpha)\,d\alpha$ as $k\to\infty$, by the same squeeze that proves the fundamental theorem of calculus ([[tool-integrals]]). So
$$\Pr(x\in S)=\frac1{2\pi}\int_0^{2\pi}\mathrm{acc}(\alpha)\,d\alpha .$$
Only one-variable integrals were used. In the language of double integrals, this computes the mass of $S$ ray by ray, first over the radius and then over the angle. Tonelli's theorem ([[tool-integrals]]) is the general permission for that order, and it removes the continuity assumption.
:::

The wedge sums are also what the grid values below compute. Sampling $\mathrm{acc}$ once per wedge, at the wedge's first angle, gives exactly the equal-weight average over $k$ equally spaced rays.

**The Gaussian in polar coordinates.** A small polar box, angles $[\alpha,\alpha+d\alpha]$ and radii $[\varsigma,\varsigma+d\varsigma]$, is an arc of length $\varsigma\,d\alpha$ times a thickness $d\varsigma$, so its area is about $\varsigma\,d\varsigma\,d\alpha$. The isotropic Gaussian has density $e^{-\varsigma^2/(2\sigma^2)}/(2\pi\sigma^2)$ per unit area, so the box holds mass about
$$\frac{e^{-\varsigma^2/(2\sigma^2)}}{2\pi\sigma^2}\,\varsigma\,d\varsigma\,d\alpha=\frac{1}{2\pi}\cdot\frac{\varsigma}{\sigma^2}e^{-\varsigma^2/(2\sigma^2)}\,d\varsigma\,d\alpha .$$
The first factor is the uniform angle density $1/(2\pi)$, and the second is the Rayleigh density, whatever the angle. So the Gaussian start is exactly the two-stage recipe: a uniform direction, then a Rayleigh radius. This is the thin-ring computation of [[tool-probability]] with the angle kept.

**Plants too.** Stage 3 also draws the plant $\theta$ from a law $\mu_\Theta$, and the direction law $\nu_\theta$ and the radial CDF $F_\theta$ may depend on it. Averaging once more over $\theta$ gives the coverage
$$C_J(K)=\big\langle F_\theta\big(\bar\varsigma_\theta(\hat x)\mid\hat x\big)\big\rangle ,$$
where $\langle\cdot\rangle$ averages over the plant $\theta$ drawn from $\mu_\Theta$ and then the direction $\hat x$ drawn from $\nu_\theta$. This is the first move of Theorem `stage3_edge` ([[t3-edge]]).

**One number per ray.** On a ray, the accepted mass depends on the gain only through the unit cost. Name that dependence: for a unit cost $y>0$, let
$$r(y)=\sqrt{h/y}\qquad\varphi(y)=F\big(r(y)\big) ,$$
the cut-off radius and the accepted mass on a ray whose unit cost is $y$. ($\varphi(y)$ also depends on the plant and the direction through $F$; the notation leaves that out.) Then $C_J=\langle\varphi(\hat J_\theta(\hat x))\rangle$. The walkthrough keeps this meaning of $\varphi(y)$ and $r(y)$, always written with an argument; the radius theorem evaluates $\varphi(y)$ at certificate bounds $y$ in place of $\hat J$.

### Worked example: a Gaussian start in an ellipse {#worked}

Take the isotropic Gaussian start with $\sigma=1$ and the ellipse $x_1^2/4+x_2^2\le1$ (so $P=\mathrm{diag}(1/4,1)$ and $h=1$). The radial CDF is the same on every ray, $F(\varsigma)=1-e^{-\varsigma^2/2}$, so by \ref{thm-polar-mass}
$$\Pr(x\in S)=\frac1{2\pi}\int_0^{2\pi}\Big(1-e^{-\bar\varsigma(\alpha)^2/2}\Big)\,d\alpha\qquad\bar\varsigma(\alpha)^2=\frac{1}{\tfrac14\cos^2\alpha+\sin^2\alpha} .$$

The accepted mass on the rays every $45^\circ$:

- $\alpha=0^\circ$ or $180^\circ$: $\bar\varsigma=2$, so $F=1-e^{-2}=0.8647$;
- $\alpha=45^\circ$, $135^\circ$, $225^\circ$ or $315^\circ$: $\bar\varsigma^2=1.6$, so $F=1-e^{-0.8}=0.5507$;
- $\alpha=90^\circ$ or $270^\circ$: $\bar\varsigma=1$, so $F=1-e^{-1/2}=0.3935$.

Averages:

- **4 directions** ($0^\circ,90^\circ,180^\circ,270^\circ$, equal weights): $\tfrac14(2\cdot0.8647+2\cdot0.3935)=0.6291$.
- **8 directions** (every $45^\circ$): $\tfrac18(2\cdot0.8647+4\cdot0.5507+2\cdot0.3935)=0.5899$.
- **16 directions**: $0.590076$.
- **The whole circle**: $0.590095$, by numerical integration over $\alpha$. An independent route, integrating over $x_2\in[-1,1]$ the normal density of $x_2$ times $\Pr(|x_1|\le2\sqrt{1-x_2^2})$, gives the same ten digits.
- **Monte Carlo**: of $20\,000$ starts drawn with the atlas's seeded generator (seed $1$), $11\,861$ land in the ellipse, a fraction $0.59305$ with standard error $0.0035$. That is about $0.85$ standard errors from $0.590095$.

Two readings of these numbers.

- Each grid value is **exact** for a different law: the start whose direction is drawn from that grid. Definition `stage3_domain` allows such grid laws, and the formula needs no approximation for them.
- For uniform directions, the grid values approximate the integral. They are the wedge sums of the proof above, that is, the equal-weight average of equally spaced samples (for a periodic function this is the trapezoid rule). The integrand is smooth and periodic in $\alpha$, so they converge fast: $16$ directions are already within $2\times10^{-5}$ of the whole-circle value.

**Check with a circle.** If both semi-axes equal $a$, every cut-off is $a$, and the formula gives $1-e^{-a^2/(2\sigma^2)}$, the Rayleigh CDF of [[tool-probability]], as it must.

### Why this is the key move {#why}

The polar formula replaces a question about a two-dimensional set by a family of one-dimensional questions, one per ray, each answered by one number $F(\bar\varsigma)$. That is what makes the Stage 3 proofs work.

- **The gain enters through one number per ray.** $K$ changes $P_H(K,\theta)$, hence each unit cost $\hat J_\theta(\hat x)$, hence each cut-off $\bar\varsigma$. Nothing else moves, because the start law does not depend on $K$. Differentiating coverage reduces to differentiating $F(\bar\varsigma)$ on each ray, then averaging ([[tool-integrals]], [[t3-edge]]).
- **Only the edge matters.** On each ray, $F(\bar\varsigma)$ changes only through the radial density at the cut-off, $f(\bar\varsigma)$. Starts far inside or far outside the ellipse do not enter the first-order change.
- **Certificates have the same shape.** Theorem `stage3_radius` brackets the costs after a finite step by matrices that stay positive definite, so their sublevel sets are star-shaped too. Each certificate mass is then $\langle\varphi(y)\rangle$, with $y$ a bound on the unit cost, and a one-variable Taylor expansion of $\varphi(y)$ in $y$ on each ray does the rest ([[t3-radius]]).
- **The threshold annulus.** Keeping every bound $y$ between $\tfrac12\hat J$ and $\tfrac32\hat J$ keeps every cut-off $r(y)$ between $r(\tfrac32\hat J)=\sqrt{2/3}\,\bar\varsigma$ and $r(\tfrac12\hat J)=\sqrt2\,\bar\varsigma$. This is the threshold annulus (an annulus is a ring between two circles) on which Definition `stage3_domain` asks the radial density to be smooth.

### See it {#figure}

::: figure {#fig-polar-mass}
{{polar-mass}}
The ray picture of a probability. Left: the ellipse $x^\top Px\le1$ with semi-axes $A$ and $B$ and a tilt, all set by the sliders, the first $400$ of $20\,000$ seeded Gaussian starts (filled dots inside, rings outside), and $k$ equally spaced rays; the dark part of each ray is its accepted segment $[0,\bar\varsigma]$. Right, top: the radial density along the selected ray, shaded up to the cut-off; the shaded area is $F(\bar\varsigma)$. Right, bottom: $F(\bar\varsigma)$ for each ray, and their average. The readout compares the $k$-ray average, the whole-circle value and the Monte Carlo fraction of all $20\,000$ starts. Click a ray or a bar to select it.
:::

Things to try:

- With $4$ rays the average is visibly off the whole-circle value; with $16$ it agrees to four decimals.
- Tilt the ellipse. The whole-circle value does not change, because the Gaussian looks the same in every direction. The Monte Carlo fraction typically moves by less than about one standard error: the same starts are reused, but tilting changes which of them fall inside. A coarse grid's average does change.
- Make the ellipse a circle ($A=B$): every bar has the same height.

### Exercises {#exercises}

::: question
**A ray coverage.** Let $P=\begin{pmatrix}2&1\\1&2\end{pmatrix}$, $h=3$, and an isotropic Gaussian start with $\sigma=1$. Compute the unit cost, threshold radius and accepted mass along the rays $\hat x=(1,1)/\sqrt2$ and $\hat x=(1,-1)/\sqrt2$. What is the coverage under the law whose direction is one of $\pm(1,1)/\sqrt2$ and $\pm(1,-1)/\sqrt2$, each with weight $1/4$? Then add the four axis directions $\pm(1,0)$ and $\pm(0,1)$, giving eight directions with weight $1/8$ each: what is the coverage now? Compare both with the coverage under uniform directions, which is $0.5562$ (given; it needs a numerical integral over the angle).
---
$\hat J=\hat x^\top P\hat x$. For $(1,1)/\sqrt2$: $\hat J=\tfrac12(2+1+1+2)=3$, so $\bar\varsigma=\sqrt{3/3}=1$ and $F=1-e^{-1/2}=0.3935$. For $(1,-1)/\sqrt2$: $\hat J=\tfrac12(2-1-1+2)=1$, so $\bar\varsigma=\sqrt3$ and $F=1-e^{-3/2}=0.7769$. Opposite directions have the same unit cost, because $\hat J(-\hat x)=\hat J(\hat x)$, so the four-direction law has coverage $\tfrac12(0.3935+0.7769)=0.5852$. On the axes, $\hat J=P_{11}=P_{22}=2$, so $\bar\varsigma=\sqrt{1.5}$ and $F=1-e^{-0.75}=0.5276$. The eight-direction law has coverage $\tfrac18(2\cdot0.3935+2\cdot0.7769+4\cdot0.5276)=0.5564$. Each grid law is a different law with its own exact answer. As the grid of equally spaced directions gets finer, the answers approach the uniform-direction value $0.5562$ (the wedge sums of \ref{thm-polar-mass}).
:::

::: question
**When the reduction breaks.** For $P=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ and $h=1$, which rays have a finite cut-off radius? Is $\{x:x^\top Px\le1\}$ star-shaped? Can its Gaussian mass be computed with $\sqrt{h/\hat J}$ on every ray?
---
$\hat J(\alpha)=\cos2\alpha$. Where $\cos2\alpha>0$ (within $45^\circ$ of the $x_1$-axis) the cut-off is $1/\sqrt{\cos2\alpha}$. Where $\cos2\alpha\le0$ the cost is never positive, so the whole ray is accepted and $\bar\varsigma=\infty$. The set is still star-shaped (each ray meets it in a segment from $0$, sometimes the whole ray), and \ref{thm-polar-mass} still holds with $F(\infty)=1$. But $\sqrt{h/\hat J}$ is undefined on half the rays, and the set is unbounded: under uniform directions its mass is at least $\tfrac12$, the mass of the directions with $\cos2\alpha\le0$, whatever $h$ is. Positive definiteness keeps every cut-off finite, and smooth in the gain.
:::

### Where this is used {#uses}

- [[t3-acceptance]]: the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$ and the accepted segment on each ray.
- [[t3-edge]], Theorem `stage3_edge` (ray form): $C_J=\langle F_\theta(\bar\varsigma\mid\hat x)\rangle$, so the gain enters only through $\bar\varsigma$.
- [[t3-band]], Lemma `stage3_band` (ii): slicing the band along rays by the cost $\tau=\varsigma^2\hat J$.
- [[t3-radius]], Theorem `stage3_radius` (“reduce to rays”): certificate masses $\langle\varphi(y)\rangle$, admissibility, and the threshold annulus.

## Card

### The idea {#idea}

Write a start as $x=\varsigma\hat x$. For a quadratic cost, $J(\varsigma\hat x)=\varsigma^2\hat J(\hat x)$, with unit cost $\hat J(\hat x)=\hat x^\top P\hat x$. If $P\succ0$, the set $\{J\le h\}$ meets each ray in $[0,\bar\varsigma]$, with $\bar\varsigma=\sqrt{h/\hat J}$. If the start is drawn as “a direction, then a radius with the CDF $F(\cdot\mid\hat x)$ attached to that direction”, the mass of the set is the average over directions of the radial CDF at the cut-off. For a grid of directions with weights $\nu_j$, and for uniform directions in the plane,
$$\begin{aligned}\Pr(J\le h)&=\sum_j\nu_j\,F\big(\bar\varsigma(\hat x_j)\mid\hat x_j\big)\\\Pr(J\le h)&=\frac1{2\pi}\int_0^{2\pi}F\big(\bar\varsigma(\alpha)\mid\alpha\big)\,d\alpha .\end{aligned}$$
With plants as well, $C_J=\langle F_\theta(\bar\varsigma\mid\hat x)\rangle=\langle\varphi(\hat J_\theta(\hat x))\rangle$, with $\varphi(y)=F(\sqrt{h/y})$.

### Worked numbers {#intuition}

Standard Gaussian start and the ellipse $x_1^2/4+x_2^2\le1$: the rays at $0^\circ$, $45^\circ$ and $90^\circ$ carry $0.8647$, $0.5507$ and $0.3935$. The averages are $0.6291$ over $4$ rays, $0.5899$ over $8$ and $0.590095$ over the whole circle. Monte Carlo (seed $1$, $N=20\,000$): $0.59305\pm0.0035$.

### Assumptions {#assumptions}

- $P\succ0$: every unit cost is positive, so every cut-off is finite and $\sqrt{h/\hat J}$ is defined.
- The start law is “a direction law, then the radial law attached to the drawn direction”; the radial CDF may depend on the direction and the plant. The bar in $F(\cdot\mid\hat x)$ names that attached law; it does not divide by the probability of a single direction, which is $0$ for uniform directions.
- The set is star-shaped: one segment from $0$ per ray.

### Pitfalls {#pitfalls}

- A grid average is exact for the grid law and an approximation for the uniform law; do not mix the two.
- Sets that are not star-shaped, such as rings or offset blobs, need more than one radius per ray.
- An indefinite $P$ accepts whole rays, and $\sqrt{h/\hat J}$ fails there.

### Check yourself {#check}

::: question
Along a ray with unit cost $\hat J=0.5$, threshold $h=2$ and a Rayleigh radius with $\sigma=1$, what is the accepted mass?
---
$\bar\varsigma=\sqrt{2/0.5}=2$, so the accepted mass is $F(2)=1-e^{-2}=0.8647$.
:::

### Where it is used {#uses}

[[t3-acceptance]], [[t3-edge]], [[t3-band]], [[t3-radius]].
