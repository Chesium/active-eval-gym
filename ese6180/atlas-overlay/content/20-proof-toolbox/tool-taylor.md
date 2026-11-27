+++
summary = "Taylor's formula writes a function as a polynomial plus a remainder. The remainder is bounded by the largest derivative over every point the variable can reach, which is why the radius proof first confines the unit cost to a window. A cubic lower bound is positive up to the positive root of a quadratic."
sources = [
  { text = "Bridge explanation written for the Stage 3 walkthrough", kind = "bridge explanation", locator = "this station; numbers computed for the Rayleigh ray coverage with h = 1, σ = 1", review = "pending" },
  { text = "Stage 3 report draft: where the Taylor expansion and the radius formula are used", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, per-direction constants and Theorem stage3_radius with its proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Audit of links 5–7 (Auditor B)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, findings B2, B4, B7, B9, B10 and §4", review = "pending" },
  { text = "Rudin, Principles of Mathematical Analysis", kind = "textbook", locator = "3rd edition, 1976, Theorem 5.15 (Taylor's theorem, Lagrange form)", review = "pending" },
]
prereqs = ["tool-polar"]
+++

## Textbook

### One number, one ray {#question}

The radius theorem of [[t3-radius]] compares two coverages after a step of length $s$. Its proof reduces everything to one ray at a time. On a ray, the coverage depends on a single number: the unit cost of the start after the step. So the heart of the proof is a question about a function of one variable: if the input moves a little, how much does the output move, **with a guaranteed error**? Taylor's formula with a remainder bound answers it. At the end of the proof, a polynomial inequality in $s$ appears, and solving it gives the explicit radius $s_\star$. This station builds both tools.

Symbols recalled from [[t3-acceptance]] and [[tool-polar]], for one fixed plant $\theta$ and direction $\hat x$:

- $\hat J=\hat J_\theta(\hat x)>0$ is the **unit cost** at the parent gain: the cost of the start $1\cdot\hat x$.
- $F$ is the radial distribution function along the ray: $F(r)$ is the probability that the start's radius is at most $r$.
- If the unit cost is $y$, the threshold radius is $r(y)=\sqrt{h/y}$, and the coverage along the ray is

$$\varphi(y)=F\big(\sqrt{h/y}\big).$$

A larger unit cost means a smaller threshold radius and less coverage, so $\varphi(y)$ decreases as $y$ grows. Its slope comes from the chain rule. With $f=F'$ the radial density and $r(y)=h^{1/2}y^{-1/2}$,

$$r'(y)=-\tfrac12h^{1/2}y^{-3/2}=-\frac{r(y)^3}{2h},\qquad\varphi'(y)=f\big(r(y)\big)\,r'(y)=-\frac{f(r)\,r^3}{2h}.$$

At the parent, $y=\hat J$ and $r=\bar\varsigma$, so $\varphi'(\hat J)=-f(\bar\varsigma)\bar\varsigma^3/(2h)=-\omega$, where $\omega\ge0$ is the **threshold weight** of [[t3-edge]].

### Taylor polynomials {#polynomials}

In the next three sections, $g$ is any function with several continuous derivatives near a point $y_0$. (The letter $f$ stays reserved for the radial density.) Its **Taylor polynomial of order $k$** at $y_0$ is

$$\begin{aligned}
T_k(y)&=g(y_0)+g'(y_0)(y-y_0)\\
&\quad+\frac{g''(y_0)}{2}(y-y_0)^2+\dots\\
&\quad+\frac{g^{(k)}(y_0)}{k!}(y-y_0)^k.
\end{aligned}$$

It is the polynomial of degree $k$ that matches $g$ and its first $k$ derivatives at $y_0$. Differentiate $T_k$ $j$ times and set $y=y_0$: every term vanishes except the $j$-th, which gives $g^{(j)}(y_0)$.

::: example {#ex-reciprocal} The reciprocal near 1
Let $g(y)=1/y$ and $y_0=1$. Then $g'(y)=-y^{-2}$, $g''(y)=2y^{-3}$ and $g'''(y)=-6y^{-4}$, so at $y_0=1$ the derivatives are $1,-1,2,-6$. Dividing by $j!$:

$$T_3(y)=1-(y-1)+(y-1)^2-(y-1)^3.$$

At $y=1.1$: $g=0.90909\ldots$, $T_1=0.9$, $T_2=0.91$, $T_3=0.909$. Each order adds one more correct digit here, because $y-y_0=0.1$.
:::

### Taylor's theorem with a remainder {#theorem}

::: theorem {#thm-taylor} Taylor's theorem
Let $g$ have $k+1$ continuous derivatives on an interval containing $y_0$ and $y$. Then $g(y)=T_k(y)+R_k(y)$, where

$$R_k(y)=\int_{y_0}^{y}\frac{(y-t)^k}{k!}\,g^{(k+1)}(t)\,dt. \label{eq-integral}$$

Equivalently (Lagrange's form), there is a point $t^\ast$ between $y_0$ and $y$ with

$$R_k(y)=\frac{g^{(k+1)}(t^\ast)}{(k+1)!}\,(y-y_0)^{k+1}. \label{eq-lagrange}$$
:::

For $k=1$ this reads $g(y)=g(y_0)+g'(y_0)(y-y_0)+\tfrac12g''(t^\ast)(y-y_0)^2$, and for $k=2$ it adds $\tfrac12g''(y_0)(y-y_0)^2$ and ends with $\tfrac16g'''(t^\ast)(y-y_0)^3$.

::: proof
The proof uses **integration by parts**, the product rule read backwards: $\int_a^bu\,v'\,dt=\big[u\,v\big]_a^b-\int_a^bu'\,v\,dt$.

*Order 1.* The fundamental theorem of calculus gives $g(y)-g(y_0)=\int_{y_0}^yg'(t)\,dt$. Integrate by parts with $u=g'(t)$ and $v=-(y-t)$, whose $t$-derivative is $v'=1$:

$$\int_{y_0}^{y}g'(t)\,dt=\Big[-(y-t)g'(t)\Big]_{t=y_0}^{t=y}+\int_{y_0}^{y}(y-t)g''(t)\,dt.$$

The bracket is $0-\big(-(y-y_0)g'(y_0)\big)=(y-y_0)g'(y_0)$. So $g(y)=g(y_0)+g'(y_0)(y-y_0)+\int_{y_0}^y(y-t)g''(t)\,dt$, which is \ref{eq-integral} with $k=1$.

*Order 2.* Integrate the last integral by parts again, with $u=g''(t)$ and $v=-(y-t)^2/2$, whose $t$-derivative is $(y-t)$:

$$\int_{y_0}^{y}(y-t)g''(t)\,dt=\frac{(y-y_0)^2}{2}g''(y_0)+\int_{y_0}^{y}\frac{(y-t)^2}{2}g'''(t)\,dt.$$

Each further step works the same way.

*Lagrange's form.* Take $y>y_0$ (the other case is the same with signs). The weight $(y-t)^k/k!$ is nonnegative on $[y_0,y]$ and integrates to $(y-y_0)^{k+1}/(k+1)!$. If $m$ and $M$ are the smallest and largest values of $g^{(k+1)}$ on $[y_0,y]$, the integral lies between $m$ and $M$ times that number. A continuous function takes every value between its minimum and maximum, so some $t^\ast$ in $[y_0,y]$ gives exactly \ref{eq-lagrange}.
:::

The point $t^\ast$ is **unknown**. The theorem says only that it lies somewhere between $y_0$ and $y$. That is why a remainder is used through a bound, as follows.

### From the theorem to a bound {#bound}

::: lemma {#lem-bound} Remainder bound
If $|g^{(k+1)}(t)|\le M$ for **every** $t$ between $y_0$ and $y$, then

$$|g(y)-T_k(y)|\le\frac{M}{(k+1)!}\,|y-y_0|^{k+1}.$$
:::

::: proof
In \ref{eq-integral}, replace $|g^{(k+1)}(t)|$ by $M$: $|R_k(y)|\le M\int|y-t|^k/k!\,dt=M|y-y_0|^{k+1}/(k+1)!$.
:::

The hypothesis is the whole point. The integral visits every $t$ between $y_0$ and $y$, and the unknown $t^\ast$ can be anywhere among them. If $y$ itself may be anywhere in an interval $I$ around $y_0$, the safe choice is the largest value over the whole interval. Its symbol is $\sup$, the **supremum**: the least upper bound of a set of values. When the largest value is attained, $\sup$ is that maximum; [[tool-compactness]] shows when it is attained. So

$$M=\sup_{t\in I}|g^{(k+1)}(t)|.$$

Three consequences:

1. **The interval must be fixed before the bound is used.** In the radius proof, the step length $s$ is not known in advance, so the interval must contain every $y$ that any allowed step can produce.
2. **A wider interval gives a larger $M$**, so a looser bound, and possibly an infinite one.
3. **A grid maximum is an estimate of $M$, not a bound.** A function with a sharp peak between grid points defeats any fixed grid. For the Gaussian-start coverage, $M$ can be found exactly from the endpoints and the interior critical points (audit B4).

::: example {#ex-rayleigh} The ray coverage for Gaussian starts
Take isotropic Gaussian starts in the plane with $\sigma=1$. The radius then has the Rayleigh law, $F(r)=1-e^{-r^2/2}$. With $h=1$,

$$\varphi(y)=F\big(\sqrt{1/y}\big)=1-e^{-c/y},\qquad c=\frac{h}{2\sigma^2}=\frac12.$$

Derivatives are easiest in $u=c/y$. Since $du/dy=-c/y^2=-u^2/c$, every $y$-derivative is $-(u^2/c)$ times a $u$-derivative:

$$\begin{aligned}
\varphi'(y)&=-\frac{u^2e^{-u}}{c},\qquad
\varphi''(y)=\frac{u^3(2-u)e^{-u}}{c^2},\\
\varphi'''(y)&=-\frac{u^4(u^2-6u+6)e^{-u}}{c^3}.
\end{aligned}$$

At the parent unit cost $\hat J=y_0=0.5$, $u=1$, and

$$\begin{aligned}
\varphi(0.5)&=0.63212,&\varphi'(0.5)&=-0.73576,\\
\varphi''(0.5)&=1.47152,&\varphi'''(0.5)&=-2.94304.
\end{aligned}$$

So the threshold weight is $\omega=0.73576$.

Take the interval $I=[0.25,0.75]=[\hat J/2,\,3\hat J/2]$, which in $u$ is $[2/3,\,2]$. The $u$-derivative of $u^3(2-u)e^{-u}$ is $u^2(u^2-6u+6)e^{-u}$, which vanishes at $u=3\pm\sqrt3$. Only $u=3-\sqrt3=1.268$ lies in $[2/3,2]$. Comparing it with the two ends ($0.2028$ at $u=2/3$, $0$ at $u=2$, $0.4199$ at $u=1.268$):

$$M_2=\sup_I|\varphi''|=\frac{0.41994}{c^2}=1.67975,$$

attained at $y=c/(3-\sqrt3)=0.3943$. The same method gives $M_3=\sup_I|\varphi'''|=34.646$, attained at the end $y=0.25$.

Now take $y=0.6$, inside $I$:

- **order 1:** $T_1(0.6)=0.63212-0.73576\cdot0.1=0.55854$; the true value is $\varphi(0.6)=0.56540$; the error $0.00686$ is below the bound $\tfrac12M_2(0.1)^2=0.00840$;
- **order 2:** $T_2(0.6)=0.56590$; the error $0.00050$ is below $\tfrac16M_3(0.1)^3=0.00577$.

The order-2 bound is loose because $|\varphi'''|$ is twelve times larger at the left end of $I$ than at $y_0$. The bound must pay for the worst point of the interval, even when $y$ is far from it.
:::

### Why the radius proof confines $y$ to a window {#window}

**What a step does to the unit cost.** The radius proof compares two training steps, **arm 0** (background) and **arm 1** (targeted). Fix one arm $i$ and a step length $s$. [[t3-intervals]] brackets the unit cost after the step between two numbers computed at the parent gain:

$$\begin{aligned}
&\hat J-s\,a_i+s^2k_i-s^3T_i\\
&\quad\le\ \text{unit cost after the step}\\
&\quad\le\ \hat J-s\,a_i+s^2k_i+s^3T_i.
\end{aligned}$$

Here $a_i$ and $k_i$ are numbers fixed by the plant, the direction and the arm: the first- and second-order coefficients of the unit cost in $s$. $T_i\ge0$ bounds the leftover cubic tail. Take this form as given; [[t3-intervals]] derives it. Below, $y$ stands for either end of the bracket, or for the true unit cost between them. In each case

$$y=\hat J+\delta,\qquad\delta=-s\,a_i+s^2k_i+e,\qquad|e|\le s^3T_i.$$

**A bound on the move.** The proof allows every step length up to a cap $s_{\max}$, fixed in advance. For $0<s\le s_{\max}$, the triangle inequality and $s^2\le s\,s_{\max}$, $s^3\le s\,s_{\max}^2$ give

$$|\delta|\le s|a_i|+s^2|k_i|+s^3T_i\le s\big(|a_i|+s_{\max}|k_i|+s_{\max}^2T_i\big)=s\Lambda_i.$$

The number $\Lambda_i$ is the **movement bound**: no allowed step moves the unit cost by more than $s\Lambda_i$.

**Admissibility** requires $s_{\max}\Lambda_i\le\tfrac12\hat J$ for every plant, direction and arm. Then $|\delta|\le\tfrac12\hat J$, so

$$y\in\big[\tfrac12\hat J,\ \tfrac32\hat J\big]\quad\text{for every }0<s\le s_{\max}.$$

This window is fixed before $s$ is chosen, and it contains every $y$ that any allowed step can reach. So the bounds $\bar\varphi_2=\sup|\varphi''|$ and $\bar\varphi_3=\sup|\varphi'''|$ over this window serve every step at once. It does two jobs (audit §4):

1. **It keeps $y>0$.** Then the certificate set on each ray is the segment from $0$ to $\sqrt{h/y}$, and the polar formula of [[tool-polar]] applies.
2. **It keeps $y$ away from $0$.** As $y\to0$, the radius $r=\sqrt{h/y}$ grows without bound. The chain rule gives $\varphi''(y)=r^5\big(rf'(r)+3f(r)\big)/(4h^2)$, where $f=F'$ is the radial density. The factor $r^5$ grows without bound, and whether the product does depends on the density's tail. For Gaussian starts the factor $e^{-r^2/2}$ wins and $\varphi''\to0$. For the heavy tail $\Pr\{\varsigma>r\}=(1+r^2)^{-3/2}$, $\varphi(y)=1-\big(y/(y+h)\big)^{3/2}$, and with $h=1$, $|\varphi''(0.01)|=6.95$ and $|\varphi''(0.001)|=23.5$: it grows like $y^{-1/2}$. The theorem must cover every allowed density, so it keeps $y$ away from $0$.

In the radius variable, the window $y\in[\hat J/2,3\hat J/2]$ is $r\in[\sqrt{2/3},\sqrt2]\,\bar\varsigma$, the **threshold annulus**: since $r=\sqrt{h/y}$, a higher cost means a smaller radius, and the inverse square root makes the annulus asymmetric about $\bar\varsigma$. The $\tfrac12$ is a convention. Any fraction $\eta\in(0,1)$ works, with the window $[(1-\eta)\hat J,(1+\eta)\hat J]$ and the annulus $[1/\sqrt{1+\eta},\,1/\sqrt{1-\eta}]\,\bar\varsigma$.

::: figure {#fig-taylor}
{{taylor-1d}}
The coverage along one ray, $\varphi(y)$ (black), its Taylor polynomial of the chosen order at $y_0$ (blue), and the band $T_k\pm M|y-y_0|^{k+1}/(k+1)!$. Here $M$ is the largest $|\varphi^{(k+1)}|$ on the shaded interval $[(1-\eta)y_0,(1+\eta)y_0]$, shown in the lower panel; the figure takes it on an 801-point grid, so it is a numerical value. The band is solid where it is guaranteed (inside the interval) and dashed outside. Red marks where the curve leaves the band. Set $\eta=0.5$ for the admissible window. Then widen it with "a heavy tail" selected: $M$ explodes as the interval approaches $y=0$.
:::

### Third order, and the exact second-order term {#third-order}

The refined bound of Theorem `stage3_radius` expands to third order:

$$\varphi(\hat J+\delta)=\varphi(\hat J)+\varphi'(\hat J)\,\delta+\tfrac12\varphi''(\hat J)\,\delta^2+R_2,\qquad|R_2|\le\tfrac16\bar\varphi_3|\delta|^3\le\tfrac16\bar\varphi_3s^3\Lambda_i^3.$$

Substitute $\delta=-sa_i+s^2k_i+e$ and sort the terms by powers of $s$.

**The linear Taylor term** is $\varphi'(\hat J)\delta=-\omega\delta=s\,\omega a_i-s^2\omega k_i-\omega e$. So the term $-s^2\omega k_i$, with its minus sign, comes from the *linear* Taylor term applied to the curvature part $s^2k_i$ of the cost (audit B7). The tail contributes at most $\omega|e|\le\omega s^3T_i$.

**The quadratic Taylor term** is $\tfrac12\varphi''(\hat J)\delta^2$. Only its $s^2$ part is kept exactly; the rest is bounded. Write $\delta=-s\,a_i+d$, where $d=s^2k_i+e$ collects the terms of order $s^2$ and higher. Then:

1. $|d|\le s^2|k_i|+s^3T_i\le s^2\big(|k_i|+s_{\max}T_i\big)$, and also $|d|\le s\big(s_{\max}|k_i|+s_{\max}^2T_i\big)$.
2. Expanding the square, $\delta^2-s^2a_i^2=d^2-2s\,a_i\,d=d\,(d-2s\,a_i)$.
3. So $|\delta^2-s^2a_i^2|\le|d|\,\big(|d|+2s|a_i|\big)\le s^2\big(|k_i|+s_{\max}T_i\big)\cdot s\big(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i\big)$.

The last line is $s^3\Lambda_i^{\rm sq}$, which defines the **square-correction bound** $\Lambda_i^{\rm sq}=(|k_i|+s_{\max}T_i)(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i)$. So $\tfrac12\varphi''(\hat J)\delta^2$ is $\tfrac12\varphi''(\hat J)s^2a_i^2$ up to $\tfrac12|\varphi''(\hat J)|\,s^3\Lambda_i^{\rm sq}$.

Collecting,

$$\varphi(y)=\varphi(\hat J)+s\,\omega a_i+s^2\Big(\tfrac12\varphi''(\hat J)a_i^2-\omega k_i\Big)+(\text{error}),$$

$$|\text{error}|\le s^3\Big(\omega T_i+\tfrac12|\varphi''(\hat J)|\Lambda_i^{\rm sq}+\tfrac16\bar\varphi_3\Lambda_i^3\Big).$$

Check the $s^2$ coefficient with the chain rule: $\frac{d^2}{ds^2}\varphi(y(s))\big|_{s=0}=\varphi''(\hat J)\,y'(0)^2+\varphi'(\hat J)\,y''(0)=\varphi''(\hat J)a_i^2-2\omega k_i$, and half of it is the coefficient above. No absolute value enters at order $s^2$. Averaged over plants and directions and subtracted between the arms, it becomes $-\chi_2$, which keeps its sign. Only the $s^3$ terms are worst-cased, and they add up to $\Xi_3$.

::: example {#ex-one-ray} One ray, one arm
Continue the Gaussian-start example ($h=1$, $\sigma=1$, $\hat J=0.5$) with $a=1$, $k=0.5$ and no tail ($T=0$). Take $s_{\max}=0.2$. Then $\Lambda=|a|+s_{\max}|k|=1.1$, and $s_{\max}\Lambda=0.22\le\hat J/2=0.25$, so $s_{\max}$ is admissible. At $s=0.1$, $\delta=-0.1+0.005=-0.095$ and $y=0.405$, inside $[0.25,0.75]$. The true value is $\varphi(0.405)=0.70904$.

- **First order:** the linear Taylor term gives $\varphi(\hat J)-\omega\delta=0.63212+0.06990=0.70202$, with error $0.00702$, below $\tfrac12\bar\varphi_2|\delta|^2\le\tfrac12\bar\varphi_2s^2\Lambda^2=\tfrac12\cdot1.67975\cdot0.01\cdot1.21=0.01016$.
- **Second order:** the $s^2$ coefficient is $\tfrac12\cdot1.47152\cdot1-0.73576\cdot0.5=0.36788$, so the prediction is $0.63212+0.07358+0.00368=0.70938$, with error $0.00034$. With $\Lambda^{\rm sq}=0.5\cdot2.1=1.05$, the bound is $0.001\cdot\big(\tfrac12\cdot1.47152\cdot1.05+\tfrac16\cdot34.646\cdot1.331\big)=0.00846$.

Both bounds hold, and both are conservative: they pay for the worst point of the window.
:::

### A cubic lower bound and the positive root {#quadratic}

The proof ends with a lower bound of the form

$$\Delta s-\chi s^2-\Xi s^3,\qquad\text{with }\Delta>0,\ \Xi>0,\ \chi\text{ of either sign}.$$

In [[t3-radius]], $\Delta=\dot c_1-\dot c_0$ is the first-order advantage, $\chi=\chi_2$ the exact second-order coefficient and $\Xi=\Xi_3$ the worst-case third-order constant. For which $s>0$ is it positive?

Factor out $s$: $\Delta s-\chi s^2-\Xi s^3=-s\,p(s)$ with $p(s)=\Xi s^2+\chi s-\Delta$. For $s>0$ the bound is positive exactly when $p(s)<0$.

- $p(0)=-\Delta<0$.
- $p$ is an upward parabola, because $\Xi>0$.
- Its two roots $s_1,s_2$ are real, because $\chi^2+4\Xi\Delta>0$. Write $p(s)=\Xi(s-s_1)(s-s_2)$ and compare the constant terms: $\Xi s_1s_2=-\Delta$. So the product of the roots is $-\Delta/\Xi<0$: one root is negative and one is positive. Call the positive root $s_\star$.

Between its roots an upward parabola is negative, so $p(s)<0$ for $0\le s<s_\star$ and $p(s)>0$ for $s>s_\star$. **The bound is positive exactly for $0<s<s_\star$.**

The quadratic formula gives $s_\star=(-\chi+\sqrt{\chi^2+4\Xi\Delta})/(2\Xi)$; the plus sign gives the positive root because $\sqrt{\chi^2+4\Xi\Delta}>|\chi|$. Multiply the numerator and the denominator by $\chi+\sqrt{\chi^2+4\Xi\Delta}$. The numerator becomes $(\chi^2+4\Xi\Delta)-\chi^2=4\Xi\Delta$, so

$$s_\star=\frac{2\Delta}{\chi+\sqrt{\chi^2+4\Xi\Delta}}. \label{eq-root}$$

**Why this form is valid for either sign of $\chi$.** The algebra used only $(\chi^2+4\Xi\Delta)-\chi^2=4\Xi\Delta$, which holds for every $\chi$. The denominator is positive, because $\sqrt{\chi^2+4\Xi\Delta}>|\chi|\ge-\chi$. As $\Xi\to0$ with $\chi>0$, \ref{eq-root} tends to $\Delta/\chi$, the root of the quadratic bound $\Delta s-\chi s^2$, while the textbook form becomes $0/0$. With $\Xi=0$ and $\chi\le0$ the bound is positive for every $s>0$, and the intended value is $s_\star=+\infty$ (audit B9).

**Cancellation.** A computer keeps about 16 significant digits. Subtracting two nearly equal numbers keeps only the digits in which they differ. When $\chi>0$ and $4\Xi\Delta$ is tiny compared with $\chi^2$, the textbook numerator $-\chi+\sqrt{\chi^2+4\Xi\Delta}$ is such a subtraction. With $\chi=\Xi=1$ and $\Delta=10^{-12}$, the textbook form gives $9.99978\times10^{-13}$, correct to about four digits, while \ref{eq-root} gives $9.99999999999\times10^{-13}$, correct to all digits. For $\chi<0$ the roles swap: the textbook numerator is a sum, and the denominator of \ref{eq-root} is the subtraction. With $\chi=-1$, $\Xi=1$, $\Delta=10^{-12}$, \ref{eq-root} gives $1.0000221$ instead of $1.000000000001$. So \ref{eq-root} avoids cancellation for $\chi\ge0$, the case in which the second-order term works against the advantage and the radius is small. A careful program chooses the form by the sign of $\chi$; the engine `lab/coverage.js` does.

**The root grows with $\Delta$.** Raising $\Delta$ lowers the whole parabola by the same amount. The parabola crosses zero upward at $s_\star$, so the crossing moves right. In formulas, differentiate $p(s_\star)=0$ with respect to $\Delta$:

$$(2\Xi s_\star+\chi)\frac{ds_\star}{d\Delta}-1=0\quad\Longrightarrow\quad\frac{ds_\star}{d\Delta}=\frac{1}{\sqrt{\chi^2+4\Xi\Delta}}>0,$$

using $2\Xi s_\star+\chi=\sqrt{\chi^2+4\Xi\Delta}$. In the same way, raising $\chi$ or $\Xi$ raises $p$ at every $s>0$, so $s_\star$ decreases in $\chi$ and in $\Xi$.

::: example {#ex-root} Both signs of $\chi$
Take $\Delta=0.02$ and $\Xi=3$, so $\chi^2+4\Xi\Delta=0.25+0.24=0.49$ for $\chi=\pm0.5$, with square root $0.7$.

- $\chi=-0.5$: $s_\star=0.04/(-0.5+0.7)=0.2$. Check: $p(0.2)=3\cdot0.04-0.1-0.02=0$.
- $\chi=+0.5$: $s_\star=0.04/(0.5+0.7)=1/30\approx0.0333$. A second-order term that works against the advantage shrinks the radius sixfold.

In both cases $ds_\star/d\Delta=1/0.7\approx1.43$.
:::

::: figure {#fig-root}
{{quadratic-root}}
Above, $p(s)=\Xi s^2+\chi s-\Delta$; below, the lower bound $\Delta s-\chi s^2-\Xi s^3=-s\,p(s)$, positive (shaded) exactly up to the same root $s_\star$, computed by \ref{eq-root}. Move $\Delta$ and watch $s_\star$ move right. Flip the sign of $\chi$. Set $\Xi=0$. The list under the figure repeats the computation with smaller $\Delta$ in double precision and counts the correct digits of each form.
:::

### Where this is used {#uses}

- **[[t3-radius]], Theorem `stage3_radius`, first-order term.** $\varphi'(\hat J)=-\omega$, so the linear term is $s\,\omega a_i$, which averages to $s\dot c_i$, the rate of [[t3-edge]].
- **The same theorem, remainders.** The Lagrange remainder needs $\bar\varphi_2$, the largest $|\varphi''|$ over every $y$ the step can reach. Admissibility confines $y$ to $[\hat J/2,3\hat J/2]$ (\ref{window}). This gives the theorem's second-order bound, $s\Delta-s^2\Xi_2$ (the report's equation `stage3_radius_first`).
- **The same theorem, refined bound.** In the third-order bound $s\Delta-s^2\chi_2-s^3\Xi_3$ (the report's equation `stage3_radius_refined`), $\chi_2$ is exact and only $\Xi_3$ is worst-cased (\ref{third-order}). The radius $s_\star$ is the positive root \ref{eq-root}.
- **[[t3-intervals]], Lemma `stage3_intervals`.** For a gain direction $V$, expanding the cost matrix $P_H(K+tV)$ in powers of $t$ is a Taylor expansion of a polynomial: exact up to degree 2, with the leftover degree-3 and degree-4 terms bounded separately. The cubic tail $s^3T_i$ uses the same trick as above, $s^4\le s_{\max}s^3$.
- **[[t3-structural]], Corollary `stage3_structural`.** It replaces $\Delta$ by a lower bound. Since $s_\star$ grows with $\Delta$, this gives a smaller radius that is still valid.
- **[[tool-compactness]]** explains why $\bar\varphi_2$ and $\bar\varphi_3$ are finite and continuous.

### Exercises {#exercises}

::: question
**A square root.** Let $g(y)=\sqrt y$ and $y_0=1$, so $T_1(y)=1+(y-1)/2$. Bound $|g(y)-T_1(y)|$ for every $y\in[0.81,1.21]$, and compare the bound with the true error at both ends. Why can this method give no finite bound on $[0,2]$?
---
$g''(y)=-\tfrac14y^{-3/2}$, whose size is largest at the left end: $M=\tfrac14(0.81)^{-3/2}=0.34294$. At $y=1.21$: the true error is $|1.1-1.105|=0.005$, and the bound is $\tfrac12M(0.21)^2=0.00756$. At $y=0.81$: the true error is $|0.9-0.905|=0.005$, and the bound is $\tfrac12M(0.19)^2=0.00619$. On $[0,2]$, $|g''(y)|\to\infty$ as $y\to0$, so no finite $M$ exists. This is the same failure as the coverage $\varphi(y)$ near $y=0$ for a heavy-tailed radius.
:::

::: question
**A radius, and a smaller one.** Compute $s_\star$ for $\Delta=0.01$, $\chi=0.2$, $\Xi=2$, and check $p(s_\star)=0$. Then replace $\Delta$ by the lower bound $0.008$. Which radius may you use, and why?
---
$\chi^2+4\Xi\Delta=0.04+0.08=0.12$, whose square root is $0.34641$. So $s_\star=0.02/(0.2+0.34641)=0.036603$, and $p(s_\star)=2(0.036603)^2+0.2(0.036603)-0.01=0.0026795+0.0073205-0.01=0$. With $\Delta=0.008$: $\sqrt{0.104}=0.32249$ and $s_\star=0.016/0.52249=0.030623$. If only the lower bound $0.008$ is known, use $0.030623$. The true $\Delta\ge0.008$ has a root at least as large, because $s_\star$ grows with $\Delta$. This is how [[t3-structural]] uses the structural lower bound on $\dot c_1-\dot c_0$.
:::

::: question
**The worst point.** In the Gaussian-start example, $|\varphi''(\hat J)|=1.47$, but the first-order bound uses $\bar\varphi_2=1.68$. Why not use $1.47$? What would go wrong for the heavy-tailed radius if admissibility let $y$ come arbitrarily close to $0$?
---
The Lagrange point $t^\ast$ lies somewhere between $\hat J$ and $y$, and is unknown. The bound must hold whatever $t^\ast$ is, so it needs the largest $|\varphi''|$ over every point the step can reach. Here that is $1.68$, attained at $y=0.394$, not at $\hat J$. For the heavy tail, $|\varphi''(y)|$ grows like $y^{-1/2}$ as $y\to0$. The supremum over a window reaching $0$ is infinite, and the bound says nothing.
:::

## Card

### The idea {#idea}

$g(y)=T_k(y)+R_k(y)$, where $T_k$ is the Taylor polynomial of order $k$ at $y_0$ and $R_k=g^{(k+1)}(t^\ast)(y-y_0)^{k+1}/(k+1)!$ for an unknown $t^\ast$ between $y_0$ and $y$. If $|g^{(k+1)}|\le M$ on **every** point $y$ can reach, then $|R_k|\le M|y-y_0|^{k+1}/(k+1)!$. A lower bound $\Delta s-\chi s^2-\Xi s^3$ with $\Delta,\Xi>0$ is positive exactly for $0<s<s_\star=2\Delta/(\chi+\sqrt{\chi^2+4\Xi\Delta})$, and $s_\star$ grows with $\Delta$.

### Intuition {#intuition}

The remainder is an integral that visits every point between $y_0$ and $y$, so its bound pays for the worst of them. That is why the radius proof fixes the window $[\hat J/2,3\hat J/2]$ for the unit cost before choosing $s$, and why the window must stay away from $y=0$, where the threshold radius $\sqrt{h/y}$ blows up. For Gaussian starts with $h=1$, $\sigma=1$, $\hat J=0.5$: $\bar\varphi_2=1.68$ on the window, against $|\varphi''(\hat J)|=1.47$.

### Assumptions {#assumptions}

$g$ has $k+1$ continuous derivatives on an interval that contains every point the variable can reach. For the root: $\Delta>0$ and $\Xi>0$; $\chi$ may have either sign; with $\Xi=0$ and $\chi\le0$, $s_\star=+\infty$. The rationalized form avoids cancellation when $\chi\ge0$; for $\chi<0$ the textbook form is the accurate one.

### Pitfalls {#pitfalls}

- Bounding the remainder by the derivative at $y_0$ alone. The unknown point $t^\ast$ can be anywhere between $y_0$ and $y$, so the bound pays for the worst point of the window.
- Choosing the window after the step. It must contain every $y$ that any allowed step can reach, so it is fixed by $s_{\max}$ first.
- Treating a grid maximum as a bound. It is an estimate; exact suprema need endpoints plus critical points.
- Using the rationalized root blindly for $\chi<0$: there its denominator cancels.

### Check yourself {#check}

::: question
For $g(y)=e^{y}$ at $y_0=0$, bound $|g(0.5)-T_2(0.5)|$ using the window $[0,0.5]$, and compare with the true error.
---
$g'''=e^y$ is at most $e^{0.5}=1.6487$ on the window, so the bound is $1.6487\cdot0.5^3/6=0.03435$. $T_2(0.5)=1+0.5+0.125=1.625$ and $e^{0.5}=1.64872$, so the true error is $0.02372$, below the bound.
:::

### Where it is used {#uses}

[[t3-radius]] (Taylor along each ray, admissibility, $\chi_2$, $\Xi_3$, $s_\star$); [[t3-intervals]] (the truncated expansion and its cubic tail); [[t3-structural]] ($s_\star$ grows with $\Delta$).
