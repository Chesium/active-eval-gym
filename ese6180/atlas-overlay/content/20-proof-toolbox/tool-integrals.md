+++
summary = "How fast an area grows when its edge moves, when a derivative may pass inside an average, when a double sum or integral may be taken in either order, and why two continuous densities of one distribution agree."
prereqs = ["tool-probability", "tool-polar", "tool-matrix-gradient"]
sources = [
  { text = "The fundamental theorem of calculus, the Leibniz rule for a moving upper limit, differentiation under an average on a compact set, and uniqueness of continuous densities: standard facts, proved in this lesson", kind = "bridge explanation", locator = "tool-integrals Textbook §§2–5 and §7 (the extreme value theorem and Heine–Cantor are recalled from tool-compactness; the mean value theorem and 'continuous partial derivatives imply differentiability' are recalled, not proved)", review = "pending" },
  { text = "Dominated convergence and the Fubini–Tonelli theorems: standard measure-theory results, stated in words in this lesson and not proved", kind = "bridge explanation", locator = "tool-integrals Textbook §§5–6 (statements and one counterexample each)", review = "pending" },
  { text = "Stage 3 report draft: the proof steps that use these facts", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, proof sketches of Lemma stage3_band (i), Theorem stage3_edge (ray and edge forms) and Theorem stage3_radius (Integrate) (sha256 22ac7cc1)", review = "pending" },
]
+++

## Textbook

### The question: differentiating a probability {#question}

On one ray, the accepted mass is $F(\bar\varsigma)=\int_0^{\bar\varsigma}f(t)\,dt$: an area under the radial density $f$, whose right edge, the threshold radius $\bar\varsigma$, depends on the gain $K$ ([[tool-polar]]). Coverage averages this area over directions and plants. To find the gradient of coverage, the ray form of Theorem `stage3_edge` needs three facts:

1. how fast an area grows when its edge moves (the Leibniz rule);
2. how fast the edge moves when one entry $k$ of the gain moves, $\frac{d}{dk}\sqrt{h/\hat J(k)}=-\bar\varsigma^3\hat J'(k)/(2h)$;
3. permission to move the gradient inside the average over directions and plants.

Three more facts are used elsewhere. Fubini and Tonelli say when a double integral may be computed in either order: the edge form of the same theorem uses them to integrate an exact per-direction identity over directions, and Theorem `stage3_radius` uses them to integrate pointwise inequalities. Dominated convergence, in a form that allows kinks, differentiates the band lemma's ramp. And two densities of one distribution that are continuous at a point agree there, which is how a density is identified from its masses. This lesson proves each fact in the form used, except the two measure-theory theorems, which it states, and four facts it recalls: the extreme value theorem and the Heine–Cantor theorem, both proved in [[tool-compactness]], the mean value theorem of one-variable calculus, and the multivariable fact that continuous partial derivatives make a function differentiable (§5). It also shows a case where the third step goes wrong, because that failure is the obstacle Stage 3 has to get around.

**Notation.** $f$ is a function of one variable, $k$ a scalar parameter (a stand-in for one entry of the gain), and $b(k)$ a moving edge. $\hat J$ and $\bar\varsigma=\sqrt{h/\hat J}$ are the unit cost and the threshold radius of [[tool-polar]]; here $\hat J(k)$ depends on one gain entry $k$.

### How fast an area grows {#ftc}

Let $f$ be a function whose areas exist, for example a bounded, piecewise continuous one such as a density, and let $A(b)=\int_0^bf(t)\,dt$ be the area under $f$ between $0$ and $b$.

::: theorem {#thm-ftc} Fundamental theorem of calculus, local form
If $f$ is continuous at the point $b$, then $A$ is differentiable at $b$ and $A'(b)=f(b)$.
:::

::: proof
Move the edge from $b$ to $b+\Delta$ with $\Delta>0$. The area gained is the sliver $A(b+\Delta)-A(b)=\int_b^{b+\Delta}f(t)\,dt$. Let $\mathrm{gap}_\Delta$ be a bound on $|f(t)-f(b)|$ for all $t$ in $[b,b+\Delta]$; continuity at $b$ means such bounds can be chosen to shrink to $0$ as $\Delta\to0$. On the sliver the curve stays between the heights $f(b)-\mathrm{gap}_\Delta$ and $f(b)+\mathrm{gap}_\Delta$, so the sliver lies between the rectangles of width $\Delta$ with those heights:
$$f(b)-\mathrm{gap}_\Delta\le\frac{A(b+\Delta)-A(b)}{\Delta}\le f(b)+\mathrm{gap}_\Delta .$$
As $\Delta\to0$, $\mathrm{gap}_\Delta\to0$ squeezes the ratio to $f(b)$. A negative $\Delta$ is handled the same way, with the sliver on the left of $b$.
:::

Only continuity **at the edge** was used: $f$ may be rough away from $b$. This matters in Stage 3, where the radial density is assumed continuous only on the threshold annulus around the edge.

Read the proof as a picture: **the sliver is almost a rectangle of height $f(b)$**, and the difference is a thin wedge whose area shrinks faster than $\Delta$. In probability terms, if $f$ is a density then $A$ is its CDF, and the theorem is the statement $f=F'$ of [[tool-probability]].

**Worked numbers.** Take the Rayleigh density $f(t)=te^{-t^2/2}$, whose area function is $A(b)=1-e^{-b^2/2}$. At $b=1.5$, the height is $f(1.5)=0.4870$, and the ratio $\Delta A/\Delta$ is:

- $0.2807$ for $\Delta=1$;
- $0.3786$ for $\Delta=0.5$;
- $0.4662$ for $\Delta=0.1$;
- $0.4849$ for $\Delta=0.01$;
- $0.4868$ for $\Delta=0.001$.

For small $\Delta$ the error is about $-0.20\,\Delta$, that is, half the slope $f'(1.5)=-0.406$ times $\Delta$: the wedge is nearly a triangle.

::: figure {#fig-moving-edge}
{{moving-edge}}
A moving edge. Top: the area under the Rayleigh density $f(t)=te^{-t^2/2}$ from $0$ to the edge $b$ (shaded), the sliver added when the edge moves to $b+\Delta b$ (highlighted), and the rectangle of height $f(b)$ over the same step (dashed). Bottom: the area $A(t)$ as a function of the edge, with the secant over $[b,b+\Delta b]$ (dashed, slope $\Delta A/\Delta b$) and the tangent at $b$ (solid, slope $f(b)$). Drag the edge or use the slider, and shrink $\Delta b$: the readout shows the ratio $\Delta A/\Delta b$ approaching $f(b)$.
:::

### A moving upper limit: the Leibniz rule {#leibniz}

::: theorem {#thm-leibniz} Leibniz rule for a moving upper limit
Let $f$ have areas as above, let $b(k)$ be differentiable at $k$, and let $f$ be continuous at the edge $b(k)$. Then, at that $k$,
$$\frac{d}{dk}\int_0^{b(k)}f(t)\,dt=f\big(b(k)\big)\,b'(k). \label{eq-leibniz}$$
:::

::: proof
The left side is the derivative of $A(b(k))$, a composition. By the chain rule and \ref{thm-ftc}, it is $A'(b(k))\,b'(k)=f(b(k))\,b'(k)$.
:::

The two factors say: **how much mass sits at the edge** ($f(b)$, mass per unit length) times **how fast the edge moves** ($b'(k)$). Mass away from the edge does not enter. In Stage 3, $f$ is the radial density, which does not depend on the gain, so only the limit moves. If the integrand also depended on $k$, a second term $\int_0^{b(k)}\partial_kf(t,k)\,dt$ would appear; it is absent because the start law is fixed.

### The derivative of the threshold radius {#radius-gradient}

On one ray, the edge is $\bar\varsigma=\sqrt{h/\hat J}$, and the unit cost depends on the gain. Take one entry of the gain as a single number $k$ and hold the other entries fixed. The unit cost is then a one-variable function $\hat J(k)$, with derivative $\hat J'(k)$.

*Step 1: as a function of $\hat J$.* Write $\bar\varsigma=h^{1/2}\hat J^{-1/2}$. The power rule gives
$$\frac{d\bar\varsigma}{d\hat J}=-\tfrac12\,h^{1/2}\hat J^{-3/2} .$$

*Step 2: in terms of $\bar\varsigma$.* From $\hat J=h/\bar\varsigma^2$ we get $\hat J^{-3/2}=\bar\varsigma^3/h^{3/2}$, so
$$\frac{d\bar\varsigma}{d\hat J}=-\tfrac12\,h^{1/2}\cdot\frac{\bar\varsigma^3}{h^{3/2}}=-\frac{\bar\varsigma^3}{2h} .$$

*Step 3: the chain rule in $k$.* The radius depends on $k$ only through $\hat J(k)$, so
$$\frac{d}{dk}\sqrt{h/\hat J(k)}=\frac{d\bar\varsigma}{d\hat J}\cdot\hat J'(k)=-\frac{\bar\varsigma^3}{2h}\,\hat J'(k) . \label{eq-radius-gradient}$$

With the Leibniz rule \ref{eq-leibniz}, the accepted mass on one ray, $F(\bar\varsigma(k))=\int_0^{\bar\varsigma(k)}f(t)\,dt$, changes at the rate
$$\begin{aligned}\frac{d}{dk}F\big(\bar\varsigma(k)\big)&=f(\bar\varsigma)\,\frac{d\bar\varsigma}{dk}\\&=-\frac{f(\bar\varsigma)\,\bar\varsigma}{2h}\cdot\bar\varsigma^2\hat J'(k) .\end{aligned} \label{eq-ray-gradient}$$
Both factors have a meaning. $f(\bar\varsigma)\bar\varsigma/(2h)$ is the density of the cost at the threshold along this ray ([[tool-probability]]). $\bar\varsigma^2\hat J'(k)$ is the derivative in $k$ of the cost of the threshold start $\bar\varsigma\hat x$, because $J(\bar\varsigma\hat x)=\bar\varsigma^2\hat J(k)$ and the start is held fixed.

**The matrix version is done in [[t3-edge]].** Inside the proof of Theorem `stage3_edge`, that station repeats this computation for every entry of the gain at once. It uses the matrix chain rule of [[tool-matrix-gradient]], and the unit-cost gradient $\hat g=\nabla_K\hat J$ takes the place of $\hat J'(k)$. Deriving that gradient is its exercise; the scalar steps above are all it needs.

Differentiating in $h$ instead of $k$ gives $d\bar\varsigma/dh=\bar\varsigma/(2h)$, so $\partial_hF(\bar\varsigma)=f(\bar\varsigma)\bar\varsigma/(2h)$: the derivative of $\Pr(J\le h)$ in $h$ is the density of $J$ at $h$, as it should be.

::: example {#ex-toy} A one-step scalar cost
A scalar plant over one step ($H=1$) with $Q=2$ and $R=1$ has the cost matrix $W=Q+k^2R$, so its unit cost is $\hat J(k)=2+k^2$ and $\hat J'(k)=2k$. (In one dimension, a direction is $\pm1$ and $\hat J(\pm1)=W$.) Take $h=3$ and $k=0.5$, and give the radius a Rayleigh law with $\sigma=1$ as a toy. Then $\hat J=2.25$ and $\bar\varsigma=\sqrt{3/2.25}=1.1547$, and \ref{eq-radius-gradient} gives
$$\frac{d\bar\varsigma}{dk}=-\frac{1.1547^3}{2\cdot3}\cdot(2\cdot0.5)=-0.25660 .$$
A centered finite difference with step $10^{-3}$ gives $-0.25660$ as well. The accepted mass $F(\bar\varsigma)=0.4866$ changes at the rate $f(\bar\varsigma)\,d\bar\varsigma/dk=0.5928\cdot(-0.25660)=-0.15212$, which matches differentiating $F(\bar\varsigma(k))=1-e^{-h/(2\hat J(k))}$ directly.
:::

### Moving a derivative inside an average {#swap}

Coverage is an average of $F(\bar\varsigma)$ over directions and plants. Write such an average as $L(k)=\mathbb E[\ell(k,\xi)]$, where $\xi$ is a random point (in Stage 3, a plant and a direction) and $\ell(k,\xi)$ is the quantity averaged. We want $L'(k)=\mathbb E[\partial_k\ell(k,\xi)]$: the derivative of the average is the average of the derivatives.

**Finite sums: always.** If $\xi$ takes finitely many values $\xi_j$ with weights $p_j$, then $L(k)=\sum_jp_j\,\ell(k,\xi_j)$, and the derivative of a sum is the sum of the derivatives. A grid of directions and a finite set of plants are covered by this line.

**Continuous laws: an obstacle.** An integral is a limit of sums, and limits do not always commute with derivatives. Here is the failure that Stage 3 must avoid.

::: example {#ex-fail} Differentiating an indicator inside an average
Let $\xi$ be uniform on $[0,1]$ (density $1$), let the cost be $J(k,\xi)=\xi+k$, and let $h=1$. The coverage is $C(k)=\Pr(\xi+k\le1)=1-k$ for $0\le k\le1$, so $C'(k)=-1$. Inside the average, $\ell(k,\xi)=\mathbf 1\{\xi+k\le1\}$ is constant in $k$ except where it jumps, so $\partial_k\ell=0$ for every $\xi\ne1-k$, and $\mathbb E[\partial_k\ell]=0\ne-1$.
:::

What went wrong: the difference quotient $\big(\ell(k+\Delta,\xi)-\ell(k,\xi)\big)/\Delta$ is $-1/\Delta$ on the strip $1-k-\Delta<\xi\le1-k$ that the edge sweeps over, and $0$ elsewhere. Its average is $-1$ for every $\Delta$, but at each fixed $\xi$ it tends to $0$: all of the change sits in a strip that gets thinner and taller. The Leibniz rule gets it right: $C(k)=\int_0^{1-k}1\,d\xi$, so $C'(k)=1\cdot(-1)$, the density at the edge times the edge's speed. This is exactly the obstacle in Lemma `stage3_band` and Theorem `stage3_edge`. Their cures are a ramp in place of the step ([[t3-band]]), and the ray form $F(\bar\varsigma)$, which depends smoothly on $K$ ([[t3-edge]]).

**A sufficient condition: continuity on a compact set.** A set is **compact** if it is closed and bounded, like the circle of directions, a closed interval of plant parameters, or the product of the two ([[tool-compactness]]). One fact about such sets does the work. A continuous function on a compact set is **uniformly continuous** (the Heine–Cantor theorem): for every tolerance $\varepsilon>0$ there is one $\delta>0$ that works at every point at once, in the sense that inputs closer than $\delta$ have outputs closer than $\varepsilon$. Here $\varepsilon$ (epsilon) and $\delta$ (delta) are just two small positive numbers: $\varepsilon$ says how close the outputs must be, and $\delta$ how close the inputs must be to guarantee it. [[tool-compactness]] (§uniform continuity) explains this language and proves the theorem. Informally, a compact set has no far-away region, and no edge left out, where the function could get steeper and steeper; on an open interval, $1/t$ is continuous but not uniformly so near $0$.

**The mean value theorem.** One more fact from one-variable calculus is recalled, not proved. If a function is differentiable between $k$ and $k+\Delta$, then at some point $k'$ in between its tangent slope equals the secant slope:
$$\frac{\ell(k+\Delta)-\ell(k)}{\Delta}=\ell'(k') .$$
In the lower panel of \ref{fig-moving-edge}, the dashed secant over $[b,b+\Delta b]$ is parallel to the tangent at some point between $b$ and $b+\Delta b$.

::: theorem {#thm-swap} Differentiation under the average
Let $\mathcal V$ be a compact set, let $\xi$ be a random point of $\mathcal V$, and let $I$ be an open interval. Suppose that:

- for each $k$ in $I$, the average $L(k)=\mathbb E[\ell(k,\xi)]$ exists (for example, $\ell(k,\cdot)$ is bounded; in measure-theory terms, bounded and measurable);
- for each $\xi$, $\ell(k,\xi)$ is differentiable in $k$;
- the derivative $\partial_k\ell$ is continuous on $I\times\mathcal V$, jointly in $k$ and $\xi$.

Then $L$ is differentiable on $I$, and $L'(k)=\mathbb E[\partial_k\ell(k,\xi)]$.
:::

The function $\ell$ itself need not be continuous in $\xi$; only its derivative in $k$ must be. The proof uses $\ell$ only through its averages.

::: proof
Fix $k\in I$ and a closed interval $[k-r,k+r]\subset I$. The set $[k-r,k+r]\times\mathcal V$ is compact, so $\partial_k\ell$ is uniformly continuous on it: for every $\varepsilon>0$ there is a $\delta>0$ with $|\partial_k\ell(k',\xi)-\partial_k\ell(k,\xi)|<\varepsilon$ whenever $|k'-k|<\delta$, the **same** $\delta$ for every $\xi$. Take $0<|\Delta|<\min(\delta,r)$. By the mean value theorem, for each $\xi$ there is a $k'$ between $k$ and $k+\Delta$ with
$$\frac{\ell(k+\Delta,\xi)-\ell(k,\xi)}{\Delta}=\partial_k\ell(k',\xi) ,$$
and this is within $\varepsilon$ of $\partial_k\ell(k,\xi)$. So the difference quotients converge to $\partial_k\ell(k,\xi)$ **uniformly** in $\xi$. Averaging, with total mass $1$,
$$\Big|\frac{L(k+\Delta)-L(k)}{\Delta}-\mathbb E[\partial_k\ell(k,\xi)]\Big|\le\varepsilon .$$
Since $\varepsilon$ was arbitrary, $L'(k)=\mathbb E[\partial_k\ell(k,\xi)]$.
:::

The uniformity is the whole point. In \ref{ex-fail} the quotient converges at each $\xi$, but not uniformly: next to the edge it is $-1/\Delta$, however small $\Delta$ is.

**In Stage 3.** Take $\xi=(\theta,\hat x)$ in $\Theta\times\mathbb S^{n-1}$, which is compact because $\Theta$ is compact and the sphere is closed and bounded. The function to average is $F_\theta(\bar\varsigma\mid\hat x)$, the accepted mass on one ray, and its derivative is \ref{eq-ray-gradient}. It is a probability, between $0$ and $1$, so its averages exist. It need not be continuous in the direction: Definition `stage3_domain` controls the radial density only on the threshold annulus, so the mass at radii below $\sqrt{2/3}\,\bar\varsigma$ may jump from one direction to the next. \ref{thm-swap} allows that, because it asks for continuity of the derivative only. ([[t3-edge]] reaches the same result another way: it subtracts that constant part, $F(\sqrt{2/3}\,\bar\varsigma)$, whose derivative in the gain is $0$.) Three steps check the hypotheses on the derivative.

1. *One entry at a time.* Fix every entry of the gain except one, $K_{ij}$, and let it move: the gain is $K+tE_{ij}$, where $E_{ij}$ is the matrix with a $1$ in place $(i,j)$ and zeros elsewhere. Then $t$ is a single number, as \ref{thm-swap} requires, and its derivative at $t=0$ is the partial derivative $\partial/\partial K_{ij}$.
2. *Continuity.* $P_H$ is continuous in $\theta$ and polynomial in $K$, so $\hat J$ and its derivative in each gain entry are continuous in the gain, the plant and the direction together. At the gain $K$, $\hat J$ is positive on the compact set, so it has a positive minimum (the extreme value theorem), and the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$ is continuous with a positive minimum $\bar\varsigma_{\min}$.
3. *The radii stay in the annulus.* The radial density is jointly continuous only on the threshold annulus $[\sqrt{2/3}\,\bar\varsigma,\sqrt2\,\bar\varsigma]$ around each threshold radius at $K$. By uniform continuity of $\bar\varsigma$ on a small closed ball of gains around $K$ times $\Theta\times\mathbb S^{n-1}$, there is a distance $\delta$ such that every gain $K'$ within $\delta$ of $K$ moves every threshold radius by less than $(1-\sqrt{2/3})\,\bar\varsigma_{\min}$, which is at most $(1-\sqrt{2/3})$ times that radius. A radius that moves by less than that stays above $\sqrt{2/3}$ times, and below $2-\sqrt{2/3}<\sqrt2$ times, its value at $K$, so it stays in the annulus, where the density is continuous. (The same uniform continuity keeps $\hat J$ positive for those gains.)

So \ref{eq-ray-gradient} is jointly continuous for gains near $K$, and \ref{thm-swap} gives each partial derivative of coverage as the average of the one-ray derivatives:
$$\frac{\partial C_J}{\partial K_{ij}}(K)=\Big\langle\frac{\partial}{\partial K_{ij}}F_\theta(\bar\varsigma\mid\hat x)\Big\rangle .$$
[[t3-edge]] collects these partial derivatives into the matrix $\nabla_KC_J(K)$, which is the ray form of Theorem `stage3_edge`.

One step is recalled rather than proved. By the same argument, these partial derivatives are continuous in the gain near $K$. A standard theorem of multivariable calculus says that a function whose partial derivatives exist and are continuous near $K$ is **differentiable** at $K$: for every direction $V$, its rate of change along $V$ is $\langle\nabla_KC_J(K),V\rangle_F$. That is the directional-derivative formula of [[tool-matrix-gradient]], and it is what the later stations use.

**The general tool: dominated convergence.** In words: suppose the difference quotients converge for **almost every** $\xi$, that is, for all $\xi$ except a set that carries no mass. Suppose also that they are all bounded in size by one fixed function $\beta(\xi)$ that has a finite average and does not depend on $\Delta$ (a **dominating** function). Then their averages converge to the average of the limit. There are two common ways to find $\beta$.

- *Through the mean value theorem*, when $\ell$ is differentiable in $k$ near $k$ for every $\xi$: any bound $|\partial_k\ell(k',\xi)|\le\beta(\xi)$, valid for all $k'$ near $k$, works. \ref{thm-swap} is the special case in which $\beta$ is a constant, since a continuous function on a compact set is bounded.
- *Through a Lipschitz bound*, when $\ell$ has kinks: if $|\ell(k',\xi)-\ell(k,\xi)|\le\beta(\xi)\,|k'-k|$ for all $k'$ near $k$, then every difference quotient is at most $\beta(\xi)$ in size, kinks or not.

Lemma `stage3_band` (i) needs the second route. Its integrand is the ramp $\psi_w(h-J_K(z))$, which has kinks where the cost is at a band edge, $J=h\pm w$. There the quotients may fail to converge. The lemma assumes that the law of conditions puts **no mass on the band edges**, so they converge for almost every condition. The ramp's slope is at most $1/(2w)$, so it changes by at most $1/(2w)$ times the change of its input. The cost $J_{K'}(z)=x^\top P_H(K',\theta)x$ moves by at most $|t|\,c_0\|x\|^2$ when one gain entry moves by $t$ near $K$, for some constant $c_0$, because $P_H$ is polynomial in the gain and $\Theta$ is compact. So $\beta(z)=c_0\|x\|^2/(2w)$ dominates, and its average is finite exactly when the starts have $\mathbb E\|x\|^2<\infty$. For a continuous law this moment condition must be assumed. Audit finding F3 adds it to the band lemma; the report's draft does not state it. On a finite grid of conditions the average is a finite sum, and only the no-mass-on-the-edges condition matters: no grid point may sit exactly at $h\pm w$.

In \ref{ex-fail} no dominating function exists: for $\xi$ at distance $d$ below the edge $1-k$, some quotient equals $-1/\Delta$ with $\Delta$ just above $d$, so any $\beta$ must be at least $1/|1-k-\xi|$, whose average over $[0,1]$ is infinite.

### Summing in either order: Fubini and Tonelli {#fubini}

A grid of numbers can be totaled by rows or by columns:
$$\begin{pmatrix}1&2&0&3\\4&1&2&1\\0&3&1&2\end{pmatrix}\qquad\begin{aligned}&\text{rows: }6+8+6=20\\&\text{columns: }5+6+3+6=20\end{aligned}$$
For a finite grid this is only regrouping the same terms. For an infinite grid it can fail. Put $1$ on the diagonal and $-1$ just right of it: $a_{ii}=1$ and $a_{i,i+1}=-1$ for $i=1,2,\dots$, and every other entry is $0$. Every row sums to $1-1=0$, so the row totals add up to $0$. The first column sums to $1$, and every other column to $-1+1=0$, so the column totals add up to $1$. The positive terms and the negative terms are each infinite in total, and regrouping them changes the answer.

Integrals behave the same way. For a function $\ell(\theta,\hat x)$ of two variables, integrated over $\theta$ against one law and over $\hat x$ against another:

- **Tonelli.** If $\ell\ge0$, the two iterated integrals (first over $\hat x$ and then over $\theta$, or the other way round) are equal, finite or not, and both equal the integral over the pair, that is, the average of $\ell$ under the joint law of $(\theta,\hat x)$.
- **Fubini.** If $\ell$ may change sign but the integral of $|\ell|$ is finite (for example, $\ell$ is bounded), the same conclusion holds.

When the law of $\hat x$ depends on $\theta$, as $\nu_\theta$ does in Stage 3, integrating first over $\hat x$ given $\theta$ and then over $\theta$ is, by construction, the integral over the joint law of the pair. These are standard theorems of measure theory, stated here without proof. Stage 3 uses them in three places:

- the polar mass formula of [[tool-polar]] computes the mass of a star-shaped set ray by ray (Tonelli: the density is nonnegative; [[tool-polar]] also gives a wedge argument for continuous cases that needs only one-variable integrals);
- the edge form of Theorem `stage3_edge` first makes an exact substitution on each direction (the coarea rule in the plant parameter, [[tool-coarea]] §6), and then integrates that per-direction identity over directions (Tonelli; [[t3-edge-parameter]]);
- the “Integrate” step of Theorem `stage3_radius` integrates a pointwise inequality over directions and then over plants ([[t3-radius]]).

**Integrating an inequality.** That last step also needs a fact that is elementary. If $\ell_1(\xi)\le\ell_2(\xi)$ at every $\xi$ and both have finite averages, then $\mathbb E[\ell_1]\le\mathbb E[\ell_2]$, because the average of the nonnegative function $\ell_2-\ell_1$ is nonnegative. In Theorem `stage3_radius` the bounds are continuous functions on the compact set $\Theta\times\mathbb S^{n-1}$, hence bounded, so every average involved is finite and Fubini applies.

The same two facts, linearity and integrating an inequality, together with Cauchy–Schwarz, prove the continuum form of the averaging lemma that Lemma `stage3_band` (ii) needs: an average of vectors $v$ with nonnegative weights of total mass $1$ is no farther from a point than the farthest $v$. That proof is in [[tool-arrows]].

### Two continuous densities of one distribution agree {#densities}

A density is pinned down by the masses it gives to intervals, but only up to changes that carry no area. Changing $f$ at a single point changes no area, so masses alone do not fix the value of a density at a point. Continuity does.

::: lemma {#lem-unique} Uniqueness of continuous densities
Let $f_1$ and $f_2$ satisfy $\int_If_1=\int_If_2$ for every interval $I$ inside $(h-\delta_0,h+\delta_0)$, for some $\delta_0>0$. If both are continuous at $h$, then $f_1(h)=f_2(h)$.
:::

::: proof
For $0<\delta<\delta_0$, the averages over $[h-\delta,h+\delta]$ are equal:
$$\frac1{2\delta}\int_{h-\delta}^{h+\delta}f_1(t)\,dt=\frac1{2\delta}\int_{h-\delta}^{h+\delta}f_2(t)\,dt .$$
As in \ref{thm-ftc}, let $\mathrm{gap}_\delta$ bound $|f_1(t)-f_1(h)|$ for $|t-h|\le\delta$. Then the average of $f_1$ over the interval is within $\mathrm{gap}_\delta$ of $f_1(h)$, and continuity at $h$ lets $\mathrm{gap}_\delta\to0$ as $\delta\to0$. So the left side tends to $f_1(h)$, and in the same way the right side tends to $f_2(h)$. Equal numbers have equal limits, so $f_1(h)=f_2(h)$.
:::

For the Rayleigh density at $h=1$, the averages over $[1-\delta,1+\delta]$ are $0.5578$, $0.6045$ and $0.6065$ for $\delta=0.5$, $0.1$ and $0.01$, approaching $f(1)=0.6065$.

**Where it is used.** Stage 3 needs the density of the cost, and the mean gradient on a cost level, at the **single level** $h$. Masses alone do not fix a density's value at one point. The lemma does, once a formula that is continuous at $h$ is in hand.

- *The ray form supplies such formulas.* Along rays, the mass of a short cost interval near a level $\tau$ is about $\big\langle f(\bar\varsigma_\tau)\bar\varsigma_\tau/(2\tau)\big\rangle$ times its length, where $\bar\varsigma_\tau=\sqrt{\tau/\hat J}$ is the radius at which the cost reaches $\tau$. This formula is continuous in $\tau$ near $h$, and so is the same formula with the gradient as an extra weight. So $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ and the threshold mean $\bar g_h$ are the values at $h$ of continuous densities, and no other value is possible ([[t3-edge]]).
- *Signed and matrix-valued masses are fine.* The gradient-weighted mass $\mathfrak m(I)=\mathbb E\big[\mathbf 1\{J\in I\}\,g\big]$ is matrix-valued and can be negative, unlike the laws of [[tool-probability]]. The proof of the lemma never used positivity or a total mass of $1$, only equal integrals and continuity, so it applies to each entry of the matrix.
- *The band prefactor.* The averaging step of the proof gives the limit in Lemma `stage3_band`. There the conditions are drawn from a law $\pi$ ($\pi$ here names a probability law, not a policy), and the prefactor is $\pi(\mathcal B)/(2w)$. When $\pi$ is the continuous reference law and $f_J$ is continuous at $h$, $\pi(\mathcal B)/(2w)$ is the average of $f_J$ over $[h-w,h+w]$, so it tends to $f_J(h)$ as $w\to0$. On a finite grid it does not ([[tool-probability]] §6).

**Where it is not used: the edge form.** The edge form of Theorem `stage3_edge` does not rest on this lemma. Comparing a ray density with an edge density “because both are continuous at $h$” would assume what is to be proved: the edge-side formula is known to be continuous at $h$ only once the identity holds. The walkthrough proves the edge form directly. It makes an exact substitution on each direction (the coarea rule for the threshold radius as a function of the plant parameter, [[tool-coarea]] §6), then integrates over directions by Tonelli ([[t3-edge-parameter]]).

### Exercises {#exercises}

::: question
**A ray coverage rate.** Let $\hat J(k)=1+k^2$, $h=2$, $k=1$, and a Rayleigh radius with $\sigma=1$. Find $\bar\varsigma$ and $d\bar\varsigma/dk$ from \ref{eq-radius-gradient}, and the rate of change of the accepted mass $F(\bar\varsigma)$. Check the rate by differentiating $1-e^{-h/(2\hat J(k))}$ directly.
---
$\hat J(1)=2$, so $\bar\varsigma=\sqrt{2/2}=1$, and $\hat J'(1)=2$. Then $d\bar\varsigma/dk=-\tfrac{1^3}{2\cdot2}\cdot2=-0.5$. The rate is $f(1)\cdot(-0.5)=e^{-1/2}\cdot(-0.5)=-0.3033$. Directly: $F=1-e^{-1/(1+k^2)}$ has derivative $-e^{-1/(1+k^2)}\cdot\frac{2k}{(1+k^2)^2}$, which at $k=1$ is $-e^{-1/2}\cdot\tfrac24=-0.3033$.
:::

::: question
**A swap that fails.** Let $\xi$ be uniform on $[0,1]$, $J(k,\xi)=2\xi+k$ and $h=1$, for $0\le k\le1$. Compute the coverage $C(k)$, its derivative, the average of $\partial_k\mathbf 1\{J\le h\}$, and $C'(k)$ from the Leibniz rule.
---
$J\le1$ means $\xi\le(1-k)/2$, so $C(k)=(1-k)/2$ and $C'(k)=-\tfrac12$. The indicator is constant in $k$ except at $\xi=(1-k)/2$, so its derivative averages to $0$: the swap gives the wrong answer. Leibniz: $C(k)=\int_0^{b(k)}1\,d\xi$ with $b(k)=(1-k)/2$, so $C'(k)=1\cdot b'(k)=-\tfrac12$, the density at the edge times the edge's speed. The swap fails because the indicator jumps, and no dominating function exists.
:::

::: question
**Which density value?** Let $f_1(t)=2t$ on $[0,1]$ and $0$ elsewhere, and let $f_2$ equal $f_1$ except that $f_2(1/2)=5$. Do they give the same masses? What does \ref{lem-unique} say about the density at $t=1/2$, and at $t=1$?
---
Yes: one point carries no area, so every interval has the same mass under both. The lemma needs both functions to be continuous at the point. At $1/2$, $f_2$ is not, so the lemma says nothing about $f_2(1/2)=5$. Apply it instead to $f_1$ and any other density $f_3$ of this law that is continuous at $1/2$: both are continuous there and give the same masses, so $f_3(1/2)=f_1(1/2)=1$. So $1$ is the only value a density continuous at $1/2$ can take. At $t=1$, $f_1$ jumps from $2$ to $0$, so no density is continuous there and masses do not fix a value. The averages over $[1-\delta,1+\delta]$ equal $1-\delta/2$ and tend to $1$, which is neither one-sided value.
:::

### Where this is used {#uses}

- [[t3-edge]], Theorem `stage3_edge` (ray form): \ref{eq-leibniz}, the scalar \ref{eq-radius-gradient} (that station does the matrix version), \ref{thm-swap}, and \ref{lem-unique} to read $f_J(h)$ and $\bar g_h$ as values at $h$ of continuous densities.
- [[t3-edge-parameter]] (edge form): Tonelli, to integrate the exact per-direction identity of [[tool-coarea]] §6 over directions. It does not use \ref{lem-unique}.
- [[t3-band]], Lemma `stage3_band`: differentiating the ramp under the average. On a grid this is a finite sum (no grid point on a band edge); for a continuous law it is dominated convergence in its almost-everywhere, Lipschitz form, with $\mathbb E\|x\|^2<\infty$. Also $\pi(\mathcal B)/(2w)\to f_J(h)$, for the continuous reference law only.
- [[t3-radius]], Theorem `stage3_radius` (“Integrate”): integrating pointwise inequalities over directions and plants (Fubini–Tonelli and monotonicity).
- [[tool-polar]]: Tonelli for the polar mass formula.

## Card

### The idea {#idea}

- Fundamental theorem: $\frac{d}{db}\int_0^bf=f(b)$ where $f$ is continuous.
- Leibniz rule for a moving upper limit: $\frac{d}{dk}\int_0^{b(k)}f(t)\,dt=f(b(k))\,b'(k)$, the mass at the edge times the edge's speed.
- Threshold radius, one gain entry $k$: $\frac{d}{dk}\sqrt{h/\hat J(k)}=-\bar\varsigma^3\hat J'(k)/(2h)$. The matrix version is in [[t3-edge]].
- Derivative inside an average: always for finite sums; on a compact set when $\partial_k\ell$ is jointly continuous; in general under a dominating function (dominated convergence).
- Fubini–Tonelli: iterated integrals agree in either order for nonnegative or absolutely integrable integrands.
- Two densities of one distribution that are both continuous at $h$ agree at $h$.

### Worked numbers {#intuition}

- Rayleigh density at $b=1.5$: $\Delta A/\Delta b=0.3786$, $0.4662$, $0.4849$, $0.4868$ for $\Delta b=0.5$, $0.1$, $0.01$, $0.001$, tending to $f(1.5)=0.4870$.
- $\hat J(k)=2+k^2$, $h=3$, $k=0.5$: $\bar\varsigma=1.1547$ and $d\bar\varsigma/dk=-0.25660$ (a finite difference agrees); the ray coverage changes at the rate $-0.15212$.
- An indicator inside an average: $C(k)=1-k$, but $\mathbb E[\partial_k\mathbf 1\{\xi+k\le1\}]=0$.

### Assumptions {#assumptions}

- Leibniz: an integrand continuous at the edge (it may be rough elsewhere) that does not depend on $k$ (otherwise there is an extra term).
- Swap: a compact domain, averages that exist, and a jointly continuous derivative; or, in general, convergence for almost every point plus a dominating function (through the mean value theorem, or a Lipschitz bound when there are kinks).
- Fubini: $\int|\ell|<\infty$. Tonelli: $\ell\ge0$.
- Uniqueness: both densities continuous at the point.

### Pitfalls {#pitfalls}

- Differentiating an indicator inside an average gives $0$; the change sits in a sliver at the edge.
- Infinite sums whose positive and negative parts are both infinite can change with the order of summation.
- Where a density jumps, masses do not determine its value.

### Check yourself {#check}

::: question
Why does $\frac{d}{dk}\int_0^{b(k)}f(t)\,dt$ not depend on the values of $f$ away from $b(k)$?
---
Moving the edge from $b$ to $b+\Delta b$ changes the area only by the sliver $\int_b^{b+\Delta b}f\approx f(b)\,\Delta b$; the rest of the area is unchanged. Dividing by $\Delta k$ and letting it go to zero leaves $f(b(k))\,b'(k)$.
:::

### Where it is used {#uses}

[[t3-edge]], [[t3-edge-parameter]], [[t3-band]], [[t3-radius]], [[tool-polar]].
