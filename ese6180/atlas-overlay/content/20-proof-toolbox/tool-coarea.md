+++
summary = "The mass of a thin cost window is a sum, over the points that reach that cost, of density divided by slope. Where the cost is flat, a thin cost window has a wide preimage and holds more mass."
prereqs = ["tool-probability", "tool-matrix-gradient", "tool-polar"]
sources = [
  { text = "Bridge explanation written for the Stage 3 walkthrough", kind = "bridge explanation", locator = "this station; the per-direction substitution (§6) follows audit/links-1-4.md, finding F4(e)", review = "pending" },
  { text = "Stage 3 report draft: where the coarea formula is invoked", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Theorem stage3_edge, edge form and proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Evans and Gariepy, Measure Theory and Fine Properties of Functions", kind = "textbook", locator = "Chapter 3, the area and coarea formulas (general statement only)", review = "pending" },
]
+++

## Textbook

### How much probability sits at one cost level? {#question}

Two Stage 3 lessons ask the same question: how much probability sits near a given cost level? [[t3-edge]] answers it by sliding a start along its ray. The optional branch [[t3-edge-parameter]] answers it by sliding the perturbation $\theta$. Lemma `stage3_band`(ii) in [[t3-band]] cuts the training band into thin slices of cost. All three use one tool, the **coarea formula**. In one dimension it is the change of variables of [[tool-probability]], so we start there. What is new here: decreasing pieces, several points reaching the same cost, means on a level, and the version in more dimensions.

The lesson to carry away fits in one sentence: **insensitive points carry more mass.** Where the cost hardly changes with $\theta$, a thin window of costs comes from a wide window of $\theta$.

We use only what [[tool-probability]] builds. A random number $\theta$ has a **density** $\rho\ge0$ when the probability of an interval is the area under $\rho$:

$$\Pr\{\alpha\le\theta\le\beta\}=\int_\alpha^\beta\rho(\theta)\,d\theta.$$

For a short interval of width $\ell$ around $\theta_0$, with $\rho$ continuous, this area is close to $\rho(\theta_0)\,\ell$.

### One monotone piece {#monotone}

Let $J$ be a differentiable function of $\theta$; think of $J(\theta)$ as a cost. Fix a level $\tau$ and a small width $d\tau>0$. The event we want is "the cost lands in the window":

$$\{\tau\le J(\theta)\le\tau+d\tau\}.$$

**Case 1: $J$ increasing**, with $J'>0$ on an interval. Then $J$ has an inverse function $J^{-1}$ on its range, and an increasing function keeps inequalities in order. So the cost lands in the window exactly when $\theta$ lands between $J^{-1}(\tau)$ and $J^{-1}(\tau+d\tau)$:

$$\Pr\{\tau\le J(\theta)\le\tau+d\tau\}=\int_{J^{-1}(\tau)}^{J^{-1}(\tau+d\tau)}\rho(\theta)\,d\theta.$$

Now substitute $\theta=J^{-1}(t)$. Differentiating $J(J^{-1}(t))=t$ with the chain rule gives $J'(J^{-1}(t))\,(J^{-1})'(t)=1$, so $d\theta=dt/J'(J^{-1}(t))$. The limits become $t=\tau$ and $t=\tau+d\tau$:

$$\Pr\{\tau\le J\le\tau+d\tau\}=\int_\tau^{\tau+d\tau}\frac{\rho(J^{-1}(t))}{J'(J^{-1}(t))}\,dt. \label{eq-monotone}$$

This is exact. When the window is thin, the integrand hardly changes across it, so the integral is close to (integrand at $t=\tau$) × (width $d\tau$). Write $\theta^\ast=J^{-1}(\tau)$, the point where the cost equals $\tau$. Then

$$\Pr\{\tau\le J\le\tau+d\tau\}\approx\frac{\rho(\theta^\ast)}{J'(\theta^\ast)}\,d\tau.$$

Read the right side as (density of $\theta$) × (width of the $\theta$-window). The window of costs has width $d\tau$; the window of $\theta$ that produces it has width about $d\tau/J'(\theta^\ast)$. A steep curve squeezes a cost window into a narrow $\theta$-window. A flat curve stretches it into a wide one.

**Case 2: $J$ decreasing**, with $J'<0$. A decreasing function reverses inequalities, so the $\theta$-window runs from $J^{-1}(\tau+d\tau)$ up to $J^{-1}(\tau)$. The same substitution gives $\rho(\theta^\ast)/(-J'(\theta^\ast))$. Since $-J'=|J'|$ here, both cases are covered by $\rho(\theta^\ast)/|J'(\theta^\ast)|$. The absolute value is how the formula handles decreasing pieces. Forgetting it gives negative "masses".

### Several pieces: a sum over roots {#sum}

A cost that goes up and down can reach the level $\tau$ at several points. Cut the $\theta$-axis into pieces on which $J$ is strictly increasing or strictly decreasing. Each piece whose range contains the window contributes one $\theta$-interval to the preimage. These intervals do not overlap, and probabilities of non-overlapping events add. So every **root** $\theta^\ast$ of $J(\theta)=\tau$ contributes its own term.

::: theorem {#thm-1d} Density of a cost, in one dimension
Let $\rho$ be a continuous density on $[\alpha,\beta]$, and let $J$ be continuously differentiable there. Let $\tau$ be a level whose roots $\theta^\ast$ (the solutions of $J(\theta^\ast)=\tau$) all lie strictly inside $(\alpha,\beta)$ and all have $J'(\theta^\ast)\ne0$. Then there are finitely many roots, and the window's mass is $f_J(\tau)\,d\tau$ plus an error that is small compared with $d\tau$, where

$$f_J(\tau)=\sum_{\theta^\ast:\,J(\theta^\ast)=\tau}\frac{\rho(\theta^\ast)}{|J'(\theta^\ast)|}. \label{eq-sum}$$

The number $f_J(\tau)$ is the **density of the cost at the level $\tau$**: mass per unit of cost, near $\tau$.
:::

::: proof Proof idea
*Finitely many roots.* Near a root, $J(\theta)-\tau\approx J'(\theta^\ast)(\theta-\theta^\ast)$, which is nonzero for $\theta\ne\theta^\ast$ close by; so roots are isolated. If there were infinitely many, they would pile up at some point of $[\alpha,\beta]$ (closed and bounded sets have this property, [[tool-compactness]]). By continuity that point is a root. **Rolle's theorem** says that between two points where a differentiable function takes equal values, its slope is $0$ somewhere. So between any two nearby roots $J'$ vanishes somewhere. These zeros of $J'$ pile up at the same point, and since $J'$ is continuous, $J'=0$ there, which the hypothesis excludes.

*Each root.* Since $J'$ is continuous and $J'(\theta^\ast)\ne0$, $J'$ keeps one sign on a small interval around $\theta^\ast$. On that interval $J$ is strictly monotone, and \ref{eq-monotone} applies.

*Away from the roots.* Outside these small intervals, $|J-\tau|$ is continuous and positive on a closed and bounded set, so it has a positive minimum. A window thinner than that minimum is never reached there.

Adding the contributions of the roots gives \ref{eq-sum}.
:::

::: example {#ex-square} A parabola with a flat bottom
Let $\theta$ be uniform on $[-1,1]$, so $\rho=\tfrac12$, and let $J(\theta)=\theta^2$. For $0<\tau<1$ the roots are $\pm\sqrt\tau$, and $|J'(\pm\sqrt\tau)|=2\sqrt\tau$. By \ref{eq-sum},

$$f_J(\tau)=2\cdot\frac{1/2}{2\sqrt\tau}=\frac{1}{2\sqrt\tau}.$$

Check it directly: $\Pr\{J\le\tau\}=\Pr\{-\sqrt\tau\le\theta\le\sqrt\tau\}=2\sqrt\tau\cdot\tfrac12=\sqrt\tau$, and the derivative of $\sqrt\tau$ is $1/(2\sqrt\tau)$.

Now compare two windows of the same width $0.01$:

- $[0.01,0.02]$, near the flat bottom: exact mass $\sqrt{0.02}-\sqrt{0.01}=0.04142$. The formula at the mid-level $0.015$ gives $0.01/(2\sqrt{0.015})=0.04082$, which is 1.4% low because this window is not thin compared with its distance to the bottom.
- $[0.81,0.82]$, on the steep side: exact mass $\sqrt{0.82}-0.9=0.0055385$. The formula gives the same value to six digits.

Same width in cost, about 7.5 times the mass near the bottom. Near $\theta=0$ the cost barely changes, so many values of $\theta$ produce nearly the same cost.
:::

::: figure {#fig-coarea}
{{coarea-1d}}
A cost $J(\theta)$ with the density $\rho(\theta)=6\theta(1-\theta)$ below it. The window starts near the top of the hump. Drag the shaded cost window (or use the sliders, or focus the plot and use the arrow keys). Its preimage is shaded on the $\theta$-axis, and the short tangents at the roots show the slopes $|J'(\theta^\ast)|$. Near the top of the hump the slope is small and the preimage is wide. The readout compares the exact mass with the sum formula. "A plateau" makes $J$ flat on an interval, the case of \ref{flat}.
:::

### Density and level means as ratios {#ratios}

Stage 3 also needs the **mean of a quantity on one cost level**: the average gradient over the conditions whose cost is exactly the threshold. Let $g(\theta)$ be any continuous quantity. The event $\{J=\tau\}$ has probability zero, so "the mean of $g$ on that event" cannot be computed as (total $g$ on the event) ÷ (its probability); that would be $0/0$. Instead, take the mean over a thin window and let the window shrink:

$$\mathbb E[g\mid\tau\le J\le\tau+d\tau]=\frac{\int_{\text{preimage}}g\,\rho\,d\theta}{\int_{\text{preimage}}\rho\,d\theta}.$$

The denominator is the window's mass, about $\big(\sum\rho/|J'|\big)\,d\tau$. The numerator is the same computation with $\rho$ replaced by $g\rho$, so it is about $\big(\sum g\,\rho/|J'|\big)\,d\tau$. The width $d\tau$ cancels in the ratio:

$$\bar g_\tau=\frac{\sum_{\theta^\ast}g(\theta^\ast)\,\rho(\theta^\ast)/|J'(\theta^\ast)|}{\sum_{\theta^\ast}\rho(\theta^\ast)/|J'(\theta^\ast)|}. \label{eq-level-mean}$$

Three readings:

1. The denominator is the density $f_J(\tau)$ of \ref{eq-sum}.
2. $\bar g_\tau$ is a **weighted average** of the values $g(\theta^\ast)$ at the roots, with weights $\rho/|J'|$. Flat roots get large weights.
3. The numerator alone is $f_J(\tau)\,\bar g_\tau$: (mass per unit cost) × (mean on the level). This is the shape of Theorem `stage3_edge`, $\nabla C_J=-f_J(h)\,\bar g_h$.

The ratio needs $f_J(\tau)>0$: if no condition reaches the level, \ref{eq-level-mean} is $0/0$ and the level mean is undefined. This is the hypothesis $f_J(h)>0$ that the audit adds to Theorem `stage3_edge` (finding F2).

::: example {#ex-weights} A steep side and a flat side
Let $\theta$ be uniform on $[-1,1]$ ($\rho=\tfrac12$), and let $J(\theta)=\theta^2$ for $\theta\ge0$ and $J(\theta)=4\theta^2$ for $\theta<0$. The left side is twice as steep. At the level $\tau=0.25$ the roots are $\theta_+=0.5$ and $\theta_-=-0.25$, with slopes $|J'(\theta_+)|=2\cdot0.5=1$ and $|J'(\theta_-)|=8\cdot0.25=2$. The weights are

$$\frac{\rho(\theta_+)}{|J'(\theta_+)|}=0.5,\qquad\frac{\rho(\theta_-)}{|J'(\theta_-)|}=0.25.$$

So $f_J(0.25)=0.75$. Check: $\Pr\{J\le\tau\}=\Pr\{-\sqrt\tau/2\le\theta\le\sqrt\tau\}=\tfrac34\sqrt\tau$, whose derivative at $0.25$ is $\tfrac38/0.5=0.75$. For $g(\theta)=\theta$,

$$\bar g_{0.25}=\frac{0.5\cdot0.5+0.25\cdot(-0.25)}{0.75}=0.25.$$

The plain average of the two roots is $0.125$. The flat side counts twice as much, and pulls the level mean toward its own value.
:::

### More dimensions: level curves and thickness {#general}

*This section is needed only for the optional branch [[t3-edge-parameter]] with several perturbation parameters. Its general formula is stated, not proved.*

Now let $\theta\in\mathbb R^d$ and $J:\mathbb R^d\to\mathbb R$. The **gradient** $\nabla J(\theta)=\big(\partial J/\partial\theta_1,\dots,\partial J/\partial\theta_d\big)$ lists the slopes of $J$ in each coordinate, each computed with the other coordinates held fixed ([[tool-matrix-gradient]]). For example, $J=\theta_1^2+\theta_2^2$ has $\nabla J=(2\theta_1,2\theta_2)$. The **level set** $\{\theta:J(\theta)=\tau\}$ is a curve when $d=2$ and a surface when $d=3$. Its size is measured by $\mathcal H^{d-1}$, read "length" for $d=2$ and "area" for $d=3$. (The symbol is the $(d-1)$-dimensional Hausdorff measure. For $d=1$ it counts points, which is how the sum over roots reappears.)

Between the levels $\tau$ and $\tau+d\tau$ lies a thin curved strip. How thick is it? At a point of the level set, move perpendicular to the level set, which is the direction of the gradient $\nabla J$ (the gradient is perpendicular to contour lines, [[tool-matrix-gradient]]). Along that direction $J$ grows at rate $\|\nabla J\|$ per unit distance. So the cost rises by $d\tau$ after a distance of about $d\tau/\|\nabla J\|$. The strip's mass is (density) × (thickness) × (length), added up along the level set:

$$\Pr\{\tau\le J\le\tau+d\tau\}\approx d\tau\int_{\{J=\tau\}}\frac{\rho(\theta)}{\|\nabla J(\theta)\|}\,d\mathcal H^{d-1}(\theta). \label{eq-general}$$

For $d=1$, $\|\nabla J\|=|J'|$ and the "integral over the level set" is the sum over roots, so \ref{eq-general} is \ref{eq-sum} again. The weight $\rho/\|\nabla J\|$ is the same lesson: where $J$ changes slowly, level sets are far apart, and the strip is thick.

The rigorous version is the **coarea formula**. If $J$ is Lipschitz (for example, continuously differentiable on a neighbourhood of a closed and bounded set), then for every integrable $G\ge0$

$$\int_{\mathbb R^d}G\,\|\nabla J\|\,d\theta=\int_{\mathbb R}\Big(\int_{\{J=t\}}G\,d\mathcal H^{d-1}\Big)dt.$$

Taking $G=\rho/\|\nabla J\|$ on the window's preimage, and $0$ where $\nabla J=0$, gives \ref{eq-general} as an exact integral over $t\in[\tau,\tau+d\tau]$, **provided the critical set $\{\nabla J=0\}$ carries no probability**. We use this only as a statement; Evans and Gariepy prove it.

::: example {#ex-circle} A circle level set
Let $\theta$ be uniform on the unit disk in $\mathbb R^2$, with density $1/\pi$, and let $J(\theta)=\|\theta\|^2=\theta_1^2+\theta_2^2$. For $0<\tau<1$:

- the level set is the circle of radius $\sqrt\tau$, of length $2\pi\sqrt\tau$;
- $\nabla J=2\theta$, so $\|\nabla J\|=2\sqrt\tau$ at every point of that circle.

By \ref{eq-general},

$$f_J(\tau)=\frac{1}{\pi}\cdot\frac{1}{2\sqrt\tau}\cdot2\pi\sqrt\tau=1.$$

So $\|\theta\|^2$ is uniform on $[0,1]$. Check directly: $\Pr\{\|\theta\|^2\le\tau\}$ is the area of the disk of radius $\sqrt\tau$ divided by $\pi$, which is $\tau$, and its derivative is $1$. The level circles get longer as $\tau$ grows, but the strips get thinner at exactly the same rate.
:::

### The substitution behind the edge form {#edge-substitution}

::: remark Status
This section teaches the proof that Auditor A gave in finding F4 of `audit/links-1-4.md`. It is **a proof from the audit, not yet in the report**; the report's own hypothesis [Edge regular] is not taught. The audit checked the identity numerically to $2\cdot10^{-12}$, including families that violate [Edge regular].
:::

Recall the setting of [[t3-acceptance]] and [[tool-polar]]. A start is $x=\varsigma\hat x$: a radius $\varsigma>0$ times a unit direction $\hat x$. Its cost under the plant $\theta$ is $J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$, where the **unit cost** $\hat J_\theta(\hat x)>0$ is the cost of the unit start. The start is accepted when $J\le h$, that is, when $\varsigma\le\bar\varsigma_\theta(\hat x)=\sqrt{h/\hat J_\theta(\hat x)}$, the **threshold radius**.

Fix one direction $\hat x$, and let $\theta$ be a single number in $\Theta=[\alpha,\beta]$. With $\hat x$ fixed, the threshold radius depends on the plant alone; write it $\bar\varsigma(\theta)=\bar\varsigma_\theta(\hat x)$, a function of one variable. In the $(\theta,\varsigma)$ plane, the curve $\varsigma=\bar\varsigma(\theta)$ separates accepted starts (below it) from rejected ones (above it). Which plants put the start $\varsigma\hat x$ exactly at the threshold? Those with $\varsigma^2\hat J_\theta(\hat x)=h$. Since $\varsigma>0$, this says $\varsigma=\sqrt{h/\hat J_\theta(\hat x)}=\bar\varsigma(\theta)$. So the **robustness edge** of the start $\varsigma\hat x$ is the set of roots of $\bar\varsigma(\theta)=\varsigma$: a level set of $\bar\varsigma$.

The same threshold curve can therefore be read two ways:

- **by plant**, as the ray form of [[t3-edge]] does: for each $\theta$, the threshold is the single radius $\bar\varsigma(\theta)$;
- **by radius**, as the edge form of [[t3-edge-parameter]] does: for each $\varsigma$, the threshold plants are the roots $\theta^\ast$ of $\bar\varsigma(\theta^\ast)=\varsigma$.

**The audit's hypotheses (F4), all three.** The report's Definition `stage3_domain` asks only that $A(\theta)$ and $B(\theta)$ be continuous. The edge form needs more:

1. **$C^1$ dependence.** $A(\theta)$ and $B(\theta)$ are continuously differentiable on a neighbourhood of $\Theta$. Then $\theta\mapsto\hat J_\theta(\hat x)$, and so $\bar\varsigma(\theta)$, is continuously differentiable, and the derivatives $\partial_\theta\hat J$ and $\bar\varsigma'$ used below exist. (Audit F4(c): the report drops this.)
2. **A conic base measure.** The reference law of starts has a density with respect to a base measure on starts that does not depend on $\theta$ and splits along rays: a measure $\kappa$ on directions times $\varsigma^k\,d\varsigma$ in the radius. Area in the plane is $\kappa=$ arc length with $k=1$; a grid of directions with any radius density is $\kappa=$ counting on the grid with $k=0$. This is what lets the edge form be computed one direction at a time, as below.
3. **A null critical set.** For $\kappa$-almost every direction, the set $\{\theta:\partial_\theta\hat J_\theta(\hat x)=0\}$ has length zero. The two terms are defined below.

The one-dimensional formula converts one reading into the other. For every continuous $G$ on $\Theta$,

$$\int\Big(\sum_{\theta^\ast:\,\bar\varsigma(\theta^\ast)=\varsigma}\frac{G(\theta^\ast)}{|\bar\varsigma'(\theta^\ast)|}\Big)d\varsigma=\int_{\{\theta\in\Theta:\,\bar\varsigma'(\theta)\ne0\}}G(\theta)\,d\theta. \label{eq-substitution}$$

The inner sum is taken for every $\varsigma$ that is not a **critical value**, that is, not the value $\bar\varsigma(\theta^\ast)$ at a point where $\bar\varsigma'(\theta^\ast)=0$. At a critical value one root has slope $0$ and the sum is undefined. In one dimension the critical values form a set of length zero (Sard's theorem, which for a function of one variable needs only $C^1$, hypothesis 1), so the outer integral does not see them.

*Why.* On each interval where $\bar\varsigma$ is strictly monotone, substitute $\varsigma=\bar\varsigma(\theta)$, so $d\varsigma=|\bar\varsigma'(\theta)|\,d\theta$. Each root $\theta^\ast(\varsigma)$ then contributes $\int G(\theta)\,d\theta$ over that interval. Adding the intervals covers every $\theta$ with $\bar\varsigma'(\theta)\ne0$, and nothing else.

**Two words from measure theory**, needed for the hypothesis.

- A set of numbers has **length zero** if it can be covered by intervals whose total length is as small as we like. Finitely many points qualify: cover each of $N$ points by an interval of length $\varepsilon/N$, for a total of $\varepsilon$. So does a sequence of points, covered by intervals of lengths $\varepsilon/2,\varepsilon/4,\varepsilon/8,\dots$, whose total is $\varepsilon$. An interval of positive length does not qualify.
- A statement holds for **$\kappa$-almost every direction** if the directions where it fails have $\kappa$-measure zero, measured by the base measure on directions, not by the direction law. On a circle with arc length, a few exceptional directions do not matter. On a finite grid with counting measure, each grid direction counts, so "almost every" simply means "every".

**The hypothesis.** The right side of \ref{eq-substitution} is $\int_\Theta G\,d\theta$, the full ray-form integral, only if the points where $\bar\varsigma'$ vanishes have length zero. Differentiating $\bar\varsigma=h^{1/2}\hat J_\theta^{-1/2}$ gives

$$\bar\varsigma'(\theta)=-\tfrac12h^{1/2}\hat J_\theta^{-3/2}\,\partial_\theta\hat J_\theta(\hat x)=-\frac{\bar\varsigma(\theta)^3}{2h}\,\partial_\theta\hat J_\theta(\hat x).$$

Since $\bar\varsigma>0$, $\bar\varsigma'=0$ exactly where $\partial_\theta\hat J_\theta(\hat x)=0$. That is hypothesis 3: **for $\kappa$-almost every direction $\hat x$, the set $\{\theta:\partial_\theta\hat J_\theta(\hat x)=0\}$ has length zero.** Isolated critical points are allowed; a stretch of plants on which this direction's unit cost does not change is not.

*With several parameters* ($\theta\in\mathbb R^{d_\theta}$, $d_\theta\ge2$), the condition reads: the set where $\nabla_\theta\hat J_\theta(\hat x)=0$ has $d_\theta$-dimensional volume zero, for $\kappa$-almost every direction. This is a condition on the critical *points*, and it is the hypothesis. Do not confuse it with Sard's theorem, which is about critical *values*. For a map from $\mathbb R^{d_\theta}$ to $\mathbb R$ that is $d_\theta$ times continuously differentiable, Sard's theorem says the set of critical values has length zero. ($C^1$ is not enough for this once $d_\theta\ge2$.) That conclusion does not give ours: on a plateau the critical points fill a region of positive volume, while they share a single critical value.

**Where the weights $1/|\partial_\theta J|$ come from.** At an edge point, $\varsigma=\bar\varsigma(\theta^\ast)$ and $\partial_\theta J=\varsigma^2\partial_\theta\hat J$, so

$$|\bar\varsigma'(\theta^\ast)|=\frac{\varsigma^3|\partial_\theta\hat J|}{2h}=\frac{\varsigma}{2h}\,|\partial_\theta J|.$$

The factor $\varsigma/(2h)$ converts radius into cost at the threshold: along a ray $\tau=\varsigma^2\hat J$, so $d\tau/d\varsigma=2\varsigma\hat J=2h/\varsigma$ at $\varsigma=\bar\varsigma$. So the coarea weight $1/|\bar\varsigma'|$ is the edge form's weight $1/|\partial_\theta J|$ written in radius units. [[t3-edge-parameter]] carries out the full bookkeeping, densities included.

::: example {#ex-substitution} One direction, worked
Take $h=1$, $\Theta=[-1,1]$, $\hat J_\theta(\hat x)=1+\theta^2$ and $G\equiv\tfrac12$, so the right side of \ref{eq-substitution} is $\int_{-1}^1\tfrac12\,d\theta=1$.

- $\bar\varsigma(\theta)=1/\sqrt{1+\theta^2}$ takes values in $[1/\sqrt2,1]$.
- $\bar\varsigma'(\theta)=-\theta(1+\theta^2)^{-3/2}=-\theta\,\bar\varsigma^3$ vanishes only at $\theta=0$: a set of length zero, so the hypothesis holds.
- For $1/\sqrt2<\varsigma<1$ the roots of $\bar\varsigma(\theta)=\varsigma$ are $\theta^\ast=\pm\sqrt{1/\varsigma^2-1}=\pm\sqrt{1-\varsigma^2}/\varsigma$, and $|\bar\varsigma'(\theta^\ast)|=|\theta^\ast|\varsigma^3=\varsigma^2\sqrt{1-\varsigma^2}$.

The left side is therefore

$$\int_{1/\sqrt2}^{1}\frac{2\cdot\tfrac12}{\varsigma^2\sqrt{1-\varsigma^2}}\,d\varsigma.$$

Substitute $\varsigma=\sin u$, so $d\varsigma=\cos u\,du$, $\sqrt{1-\varsigma^2}=\cos u$, and $u$ runs from $\pi/4$ to $\pi/2$:

$$\int_{\pi/4}^{\pi/2}\frac{du}{\sin^2u}=\Big[-\cot u\Big]_{\pi/4}^{\pi/2}=0-(-1)=1.$$

Both sides agree. The integrand blows up as $\varsigma\to1$, the level of the critical point $\theta=0$, where $\bar\varsigma$ is flat: a flat point carries much mass per unit of radius. The blow-up is integrable, so nothing is lost.
:::

**The ray form never needs this hypothesis.** Along a ray the cost $J=\varsigma^2\hat J$ has slope $\partial_\varsigma J=2\varsigma\hat J>0$, which never vanishes. Fix a plant and a direction, and draw only the radius, from the radial density $f(\varsigma)$ of [[tool-polar]]. (This $f$ is the radius law used once the plant and the direction have been drawn, step two of the recipe there. It is not event-conditioning in the sense of [[tool-probability]], which would need an event of positive probability.) Apply \ref{eq-sum} in the variable $\varsigma$: the single root of $\varsigma^2\hat J=\tau$ is $\varsigma^\ast=\sqrt{\tau/\hat J}$, so the cost of a start on this one ray has density

$$f_{J,\mathrm{ray}}(\tau)=\frac{f(\varsigma^\ast)}{2\varsigma^\ast\hat J}=\frac{f(\varsigma^\ast)\,\varsigma^\ast}{2\tau}.$$

[[tool-probability]] and [[tool-integrals]] reach the same expression by other routes. At $\tau=h$ this is $f(\bar\varsigma)\,\bar\varsigma/(2h)$, the integrand of $f_J(h)$ in Theorem `stage3_edge`. With Gaussian starts ($\sigma=1$, Rayleigh radius $f(\varsigma)=\varsigma e^{-\varsigma^2/2}$), $h=1$ and $\hat J=0.5$, it equals $\bar\varsigma\,e^{-1}\cdot\bar\varsigma/2=e^{-1}\approx0.3679$ with $\bar\varsigma=\sqrt2$, and a finite difference of $\Pr\{J\le\tau\}$ agrees to nine digits.

### What breaks when the function is flat on an interval {#flat}

**In one dimension.** Suppose $J$ equals a constant $\tau_0$ on a whole interval $I$, and $\theta$ has positive probability $m$ of landing in $I$. Every window that contains $\tau_0$ contains all of $I$ in its preimage, so its mass is at least $m$ however thin it is. Then mass ÷ width grows without bound as the window shrinks: the cost has an **atom** at $\tau_0$ (it equals $\tau_0$ with probability $m$) and **no density** there. The sum formula fails too: $J'=0$ at every point of $I$. In the figure's plateau, $J$ is flat on $[0.45,0.6]$ and $m=\int_{0.45}^{0.6}6\theta(1-\theta)\,d\theta=0.22275$.

**For the edge form.** Suppose that for a set of directions of positive $\kappa$-measure, $\hat J_\theta(\hat x)$ does not change for $\theta$ in an interval $I$: changing the plant there does not change those directions' cost. Then $\bar\varsigma$ is constant on $I$, the right side of \ref{eq-substitution} loses $\int_IG\,d\theta$, and on the left that mass sits at a single radius, where no sum over roots can see it. In the worked example, replacing $1+\theta^2$ by $\hat J_\theta=1+\max(|\theta|-0.2,\,0)^2$, which is still continuously differentiable but constant on $[-0.2,0.2]$, would lose $\int_{-0.2}^{0.2}\tfrac12\,d\theta=0.2$ of the mass. The edge integral would undercount the threshold density, while the ray form, which never divides by $\partial_\theta\hat J$, stays correct. This is one reason Theorem `stage3_radius` uses only the ray form.

### Where this is used {#uses}

- **[[t3-edge]], Theorem `stage3_edge`, ray form.** The density $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ is \ref{eq-sum} applied along each ray, with one root per ray and a slope $2\varsigma\hat J$ that never vanishes (end of \ref{edge-substitution}). The threshold mean $\bar g_h$ is the ratio \ref{eq-level-mean}, and it needs $f_J(h)>0$ (audit F2).
- **[[t3-edge-parameter]], Theorem `stage3_edge`, edge form.** The weights $\rho/|\partial_\theta J|$ and the reading "insensitive edge points dominate" are \ref{eq-monotone} and \ref{eq-level-mean}. The identity is proved per direction by the substitution $\varsigma=\bar\varsigma_\theta(\hat x)$, \ref{eq-substitution}, under the hypothesis that $\{\theta:\partial_\theta\hat J_\theta(\hat x)=0\}$ has length zero for $\kappa$-almost every direction, with $A$, $B$ continuously differentiable in $\theta$ and a conic base measure (audit F4).
- **[[t3-band]], Lemma `stage3_band`(ii).** The band is cut into slices of cost; a slice at level $\tau$ has mass $f_J(\tau)\,d\tau$ and mean $\bar g_\tau$ (\ref{ratios}). Because the band selects by cost, places where the cost is flat automatically hold more of it.
- **Not used by [[t3-radius]].** The explicit radius uses only the ray form, so it needs no condition on $\partial_\theta J$.

### Exercises {#exercises}

::: question
**The arcsine law.** Let $\theta$ be uniform on $[0,1]$ and $J(\theta)=\sin(\pi\theta)$. Find $f_J(\tau)$ for $0<\tau<1$. Then compute the mass of the windows $[0.98,0.99]$ and $[0.10,0.11]$, exactly and with the sum formula at the mid-level.
---
The roots of $\sin(\pi\theta)=\tau$ are $\theta_1=\arcsin(\tau)/\pi$ and $\theta_2=1-\theta_1$. At both, $|J'|=\pi|\cos(\pi\theta^\ast)|=\pi\sqrt{1-\tau^2}$. With $\rho=1$, \ref{eq-sum} gives $f_J(\tau)=2/(\pi\sqrt{1-\tau^2})$. Exactly, $\Pr\{J\le\tau\}=\theta_1+(1-\theta_2)=2\arcsin(\tau)/\pi$.

- $[0.98,0.99]$: exact mass $\tfrac2\pi(\arcsin0.99-\arcsin0.98)=0.03743$; the formula at $0.985$ gives $0.03689$, 1.4% low, because the window is close to the critical level $1$.
- $[0.10,0.11]$: exact mass $0.0064016$; the formula agrees to six digits.

The window near the top of the hump, where $\sin$ is flat, holds about 5.8 times as much mass.
:::

::: question
**Longer circles, same density.** In the circle example, the level circles get longer as $\tau$ grows, yet $f_J(\tau)=1$ for every $\tau$. Explain this with the thickness argument. What changes for $J(\theta)=\theta_1^2+4\theta_2^2$ at the points $(\sqrt\tau,0)$ and $(0,\sqrt\tau/2)$ of its level set? (The gradient is the list of the two one-variable slopes; see \ref{general}.)
---
The length is $2\pi\sqrt\tau$, but the strip's thickness is $d\tau/\|\nabla J\|=d\tau/(2\sqrt\tau)$. Their product, $\pi\,d\tau$, does not depend on $\tau$. For the ellipse, differentiate in $\theta_1$ with $\theta_2$ fixed, then in $\theta_2$ with $\theta_1$ fixed: $\nabla J=(2\theta_1,8\theta_2)$. At $(\sqrt\tau,0)$, $\|\nabla J\|=2\sqrt\tau$; at $(0,\sqrt\tau/2)$, $\|\nabla J\|=4\sqrt\tau$. The weight $\rho/\|\nabla J\|$ at the end of the long axis is twice the weight at the end of the short axis: $J$ grows more slowly along the long axis, so the strip is twice as thick there.
:::

::: question
**One direction, by hand.** Take $h=1$, $\Theta=[0,1]$, $\hat J_\theta(\hat x)=2+\theta$ and $G\equiv1$. Compute $\bar\varsigma$ and $\bar\varsigma'$, check the hypothesis of \ref{edge-substitution}, and verify \ref{eq-substitution}.
---
$\bar\varsigma(\theta)=(2+\theta)^{-1/2}$, with values in $[1/\sqrt3,1/\sqrt2]$, and $\bar\varsigma'(\theta)=-\tfrac12(2+\theta)^{-3/2}$, which never vanishes; the hypothesis holds. The root of $\bar\varsigma(\theta)=\varsigma$ is $\theta^\ast=1/\varsigma^2-2$, and $|\bar\varsigma'(\theta^\ast)|=\tfrac12\varsigma^3$. The left side is $\int_{1/\sqrt3}^{1/\sqrt2}2\varsigma^{-3}\,d\varsigma=\big[-\varsigma^{-2}\big]_{1/\sqrt3}^{1/\sqrt2}=-2+3=1$, which equals $\int_0^1 1\,d\theta$.
:::

## Card

### The idea {#idea}

In one dimension, the probability that a cost $J(\theta)$ lands in a thin window $[\tau,\tau+d\tau]$ is $f_J(\tau)\,d\tau$, with $f_J(\tau)=\sum_{J(\theta^\ast)=\tau}\rho(\theta^\ast)/|J'(\theta^\ast)|$. The mean of $g$ on the level is the weighted average of $g(\theta^\ast)$ with weights $\rho/|J'|$. In $d$ dimensions the sum becomes $\int_{\{J=\tau\}}\rho/\|\nabla J\|\,d\mathcal H^{d-1}$, an integral over the level curve or surface.

### Intuition {#intuition}

A cost window of width $d\tau$ comes from a $\theta$-window of width $d\tau/|J'|$. Where $J$ is flat that window is wide, so insensitive points carry more mass. In more dimensions, the strip between two nearby level sets has thickness $d\tau/\|\nabla J\|$. For $\theta$ uniform on $[-1,1]$ and $J=\theta^2$: $f_J(\tau)=1/(2\sqrt\tau)$, and the window $[0.01,0.02]$ holds about 7.5 times the mass of $[0.81,0.82]$.

### Assumptions {#assumptions}

The level must be regular: every root is interior and has $J'(\theta^\ast)\ne0$. The general formula needs $J$ Lipschitz and the critical set $\{\nabla J=0\}$ to carry no probability. If $J$ is constant on an interval of positive probability, the cost has an atom and no density there. For the edge form, audit F4 needs three hypotheses, not yet in the report:

- $A(\theta)$, $B(\theta)$ continuously differentiable near $\Theta$ (the report assumes only continuity);
- a conic base measure on starts, $\kappa(d\hat x)\,\varsigma^k\,d\varsigma$, independent of $\theta$;
- $\{\theta:\partial_\theta\hat J_\theta(\hat x)=0\}$ of length zero (coverable by intervals of arbitrarily small total length; finitely many points qualify, an interval does not) for $\kappa$-almost every direction (all but a set of directions of $\kappa$-measure $0$). With several parameters: volume zero for the critical points, not merely null critical values.

### Pitfalls {#pitfalls}

- Forgetting the absolute value: on a decreasing piece $J'<0$, and $\rho/J'$ would be a negative "mass".
- Forgetting a root: every point where $J=\tau$ contributes, and a hump can give two or three.
- Reading $\mathbb E[g\mid J=\tau]$ as $\mathbb E[g\,\mathbf 1\{J=\tau\}]/\Pr\{J=\tau\}$, which is $0/0$. It is a ratio of two densities, and needs $f_J(\tau)>0$.
- A cost that is flat on an interval of positive probability has an atom, not a density; the edge form then undercounts.

### Check yourself {#check}

::: question
$\theta$ is uniform on $[0,2]$ and $J(\theta)=(\theta-1)^2$. Find $f_J(\tau)$ for $0<\tau<1$, and the mean of $g(\theta)=\theta$ on the level $\tau$.
---
The roots are $1\pm\sqrt\tau$, both with $|J'|=2\sqrt\tau$, and $\rho=\tfrac12$. So $f_J(\tau)=2\cdot\tfrac12/(2\sqrt\tau)=1/(2\sqrt\tau)$. The two weights are equal, so $\bar g_\tau$ is the plain average of the roots, $\tfrac12\big((1+\sqrt\tau)+(1-\sqrt\tau)\big)=1$.
:::

### Where it is used {#uses}

[[t3-edge]] (ray form: one root per ray, slope $2\varsigma\hat J$); [[t3-edge-parameter]] (edge form, by the substitution $\varsigma=\bar\varsigma_\theta(\hat x)$); [[t3-band]] (slicing the band by cost level).
