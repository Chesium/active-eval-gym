+++
summary = "On a closed and bounded set, a continuous function attains its maximum and minimum and is uniformly continuous. That is why the radius constants are finite, why the unit cost has a positive floor, why a maximum over a moving window is continuous, and why a small enough admissible radius always exists."
sources = [
  { text = "Bridge explanation written for the Stage 3 walkthrough", kind = "bridge explanation", locator = "this station; the moving-window proof reparametrizes the window to [0, 1]", review = "pending" },
  { text = "Stage 3 report draft: where compactness and Berge's theorem are invoked", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Definition stage3_domain and the proof sketch of Theorem stage3_radius, 'Integrate' (sha256 22ac7cc1)", review = "pending" },
  { text = "Audit of links 5–7 (Auditor B)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, finding B2 (existence of an admissible s_max)", review = "pending" },
  { text = "Rudin, Principles of Mathematical Analysis", kind = "textbook", locator = "3rd edition, 1976, Theorem 4.16 (continuous functions on compact sets attain their extremes)", review = "pending" },
]
prereqs = ["tool-taylor", "tool-matrix-order"]
+++

## Textbook

### Why finiteness needs an argument {#question}

The radius theorem of [[t3-radius]] builds constants for every plant $\theta$ and every direction $\hat x$, such as the curvature bound $\bar\varphi_2(\theta,\hat x)$ and the movement bound $\Lambda_i(\theta,\hat x)$, and then averages them. Three things can go wrong with such a construction:

1. a function can be finite at every point and still be unbounded, so its average may be infinite;
2. a function can be positive at every point and still have no positive lower bound: $1/(1+t^2)$ on the whole line;
3. a maximum over a window that moves with $(\theta,\hat x)$ might jump.

The proof avoids all three with one property of its domain: the set of pairs $(\theta,\hat x)$ is closed and bounded. This station states what that buys, with pictures and counterexamples, and keeps the proofs short.

### Closed and bounded sets {#compact}

A set $S\subset\mathbb R^d$ is **bounded** if it fits inside some ball. It is **closed** if it contains the limit of every convergent sequence of its points; informally, it contains its own edge. A closed and bounded set in $\mathbb R^d$ is called **compact**. (Other books define "compact" differently; for subsets of $\mathbb R^d$, the Heine–Borel theorem says their definition means exactly "closed and bounded".)

Examples used in Stage 3:

- a closed interval such as $[\tfrac12\hat J,\tfrac32\hat J]$, the window of [[tool-taylor]];
- the unit circle $\{\hat x:\|\hat x\|=1\}$ and the unit sphere $\mathbb S^{n-1}$;
- the parameter set $\Theta$, which Definition `stage3_domain` assumes compact;
- the product $\Theta\times\mathbb S^{n-1}$ of plants and directions. A product of closed and bounded sets is closed and bounded.

Non-examples: $(0,1]$ is not closed (the points $1/k$ converge to $0$, which is missing), and $[0,\infty)$ is not bounded.

The property that makes compact sets useful: **every sequence in a compact set has a subsequence that converges to a point of the set** (Bolzano–Weierstrass). A **subsequence** keeps infinitely many of the terms, in their original order, and drops the rest. In one dimension, halve the interval and keep a half that still holds infinitely many terms; repeat. The nested halves shrink to a point. Boundedness means the sequence cannot escape to infinity; closedness means the point it piles up at belongs to the set.

### A continuous function attains its maximum and minimum {#evt}

::: theorem {#thm-evt} Extreme value theorem
Let $S\subset\mathbb R^d$ be nonempty, closed and bounded, and let $g:S\to\mathbb R$ be continuous. Then there are points $p_{\min},p_{\max}\in S$ with $g(p_{\min})\le g(x)\le g(p_{\max})$ for every $x\in S$. In particular, $g$ is bounded on $S$.
:::

Two words used below. The **supremum**, written $\sup$, is the least upper bound of a set of values: the smallest number that no value exceeds ($+\infty$ if there is none). The **infimum**, $\inf$, is the greatest lower bound. They always exist, but they need not be values: on $(0,1)$, $\sup t=1$ although no $t$ equals $1$. When the supremum is attained, it is the maximum. This is the $\sup$ used for the remainder bound in [[tool-taylor]].

::: proof Proof idea
Let $M=\sup_Sg$ be the least upper bound of the values of $g$, allowing $M=+\infty$ for now. Pick points $x_k\in S$ with $g(x_k)\to M$. By Bolzano–Weierstrass a subsequence converges to some $p\in S$. By continuity, $g$ along that subsequence converges to $g(p)$. So $M=g(p)$: it is finite and attained. The minimum is the same argument applied to $-g$.
:::

Each hypothesis matters:

- **Not closed.** On $(0,1)$, $g(t)=t$ has no maximum and no minimum: it approaches $1$ and $0$ without reaching them. On $(0,1]$, $g(t)=1/t$ is unbounded.
- **Not bounded.** On $[0,\infty)$, $g(t)=t$ is unbounded, and $g(t)=1/(1+t^2)$ is positive with infimum $0$, never attained.
- **Not continuous.** On $[0,1]$, the function equal to $t$ for $t<1$ and to $0$ at $t=1$ has no maximum.

### Uniform continuity {#uniform}

Continuity at a point $p$ says: for every tolerance $\varepsilon>0$ there is a $\delta>0$ such that inputs within $\delta$ of $p$ have outputs within $\varepsilon$ of $g(p)$. The $\delta$ may depend on $p$. On a compact set it need not.

::: theorem {#thm-uc} Uniform continuity on compact sets (Heine–Cantor)
Let $S\subset\mathbb R^d$ be closed and bounded, and let $g:S\to\mathbb R$ be continuous. Then $g$ is **uniformly continuous**: for every tolerance $\varepsilon>0$ there is one $\delta>0$ that works at every point at once, in the sense that any two inputs $x,x'\in S$ closer than $\delta$ have outputs closer than $\varepsilon$.
:::

::: proof Proof idea
Suppose not. Then for some $\varepsilon>0$, every candidate $\delta=1/k$ fails somewhere: there are points $x_k,x_k'$ with $\|x_k-x_k'\|<1/k$ but $|g(x_k)-g(x_k')|\ge\varepsilon$. By Bolzano–Weierstrass a subsequence of the $x_k$ converges to some $p\in S$, and the matching $x_k'$, which are within $1/k$ of them, converge to the same $p$. By continuity at $p$, both $g(x_k)$ and $g(x_k')$ approach $g(p)$ along that subsequence, so their difference approaches $0$. That contradicts $|g(x_k)-g(x_k')|\ge\varepsilon$.
:::

Without compactness this fails. On $(0,1]$, $g(t)=1/t$ is continuous, but near $0$ it gets steeper and steeper: for a given $\varepsilon$, the $\delta$ that works at $t$ must shrink to $0$ as $t\to0$, so no single $\delta$ serves every point. A compact set has no far-away region and no missing edge where this can happen.

This is the fact that lets a derivative pass inside an average in [[tool-integrals]]: difference quotients of a function that is continuously differentiable on a compact set converge to the derivative **uniformly**, with one $\delta$ for every plant and direction at once. Berge's theorem below uses it in the same way.

### Why the radius constants are finite {#constants}

The set of plant–direction pairs, $\Theta\times\mathbb S^{n-1}$, is compact. Under Definition `stage3_domain`:

- $A(\theta)$ and $B(\theta)$ are continuous, so the cost matrix $P_H(K,\theta)$, built from them by finitely many sums and products, is continuous in $\theta$;
- so the unit cost $\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\hat x$ and the coefficients $a_i$, $k_i$ (quadratic forms of continuous matrices) are continuous in $(\theta,\hat x)$, and so are $T_i$ and $\Lambda_i$, built from operator norms, sums and products (the operator norm is continuous: $\big|\|A\|_2-\|B\|_2\big|\le\|A-B\|_2$ by norm fact 4 of [[tool-matrix-order]]);
- the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$ is continuous because $\hat J>0$, so the threshold weight $\omega=f(\bar\varsigma)\bar\varsigma^3/(2h)$ is continuous: the radial density is jointly continuous on the threshold annulus;
- $\bar\varphi_2$ and $\bar\varphi_3$ are continuous by Berge's theorem (\ref{berge}).

By the extreme value theorem each of these is bounded on $\Theta\times\mathbb S^{n-1}$. An average of a bounded function over a probability law is bounded by the same constant: $|\langle g\rangle|$ is at most the largest $|g|$ over all pairs. So every aggregate, $\dot c_i$, $\mathcal K_i$, $\mathcal T_i$, $\Phi_i$, $\Xi_2$, $\chi_2$ and $\Xi_3$, is a finite number.

**A positive floor for the unit cost.** $\hat J_\theta(\hat x)$ is continuous on $\Theta\times\mathbb S^{n-1}$, and positive at every point because $P_H(K,\theta)\succ0$ for every $\theta$. It attains its minimum at some pair $(\theta^\ast,\hat x^\ast)$, so

$$\hat J_{\min}=\min_{\theta,\hat x}\hat J_\theta(\hat x)=\hat J_{\theta^\ast}(\hat x^\ast)>0.$$

By the Rayleigh bounds of [[tool-matrix-order]], $\hat J_{\min}=\min_\theta\lambda_{\min}\big(P_H(K,\theta)\big)$. On a set that is not compact, "positive everywhere" would not give a positive floor: $1/(1+t^2)$ again.

### Berge's maximum theorem, in plain words {#berge}

The curvature bound of [[tool-taylor]] is a maximum over a window that moves:

$$\bar\varphi_2(\theta,\hat x)=\max\Big\{|\varphi''_{\theta,\hat x}(y)|:\ \tfrac12\hat J_\theta(\hat x)\le y\le\tfrac32\hat J_\theta(\hat x)\Big\}.$$

Both the window and the function inside it change with $(\theta,\hat x)$. Is $\bar\varphi_2$ continuous?

::: theorem {#thm-berge} Maximum over a moving interval (a case of Berge's theorem)
Let the parameters $p$ range over a closed set $P$, and let $\alpha(p)\le\beta(p)$ be continuous on $P$. Let $g(p,y)$ be jointly continuous on the region $\{(p,y):p\in P,\ \alpha(p)\le y\le\beta(p)\}$; it need not be defined outside the windows. Then

$$M(p)=\max_{\alpha(p)\le y\le\beta(p)}g(p,y)$$

is continuous on $P$.
:::

In words: **if the landscape changes continuously and the window slides and stretches continuously, the height of the highest point changes continuously.** Berge's theorem says the same for windows of any compact shape that move continuously.

::: proof
*Fix the window.* Write $y=\alpha(p)+t\,(\beta(p)-\alpha(p))$ with $t\in[0,1]$. Then $M(p)=\max_{0\le t\le1}G(p,t)$, where $G(p,t)=g\big(p,\alpha(p)+t(\beta(p)-\alpha(p))\big)$ is jointly continuous. The window no longer moves.

*Compare two parameters.* For every $t$, $G(p,t)\le G(p',t)+|G(p,t)-G(p',t)|\le M(p')+\max_s|G(p,s)-G(p',s)|$. Taking the maximum over $t$ on the left, and then swapping $p$ and $p'$:

$$|M(p)-M(p')|\le\max_{0\le t\le1}|G(p,t)-G(p',t)|.$$

*Use compactness once more.* Fix $p$, and take the parameters of $P$ in a closed ball around it. That set, times $[0,1]$, is closed and bounded, because $P$ is closed. There the continuous $G$ is **uniformly** continuous (\ref{thm-uc}): for each $\varepsilon>0$ there is a $\delta>0$ with $|G(p,t)-G(p',t)|<\varepsilon$ for **all** $t$ at once, whenever $\|p-p'\|<\delta$. So $|M(p)-M(p')|<\varepsilon$.
:::

The value is continuous, but **the location of the maximum can jump.** In the figure below, with Gaussian starts and window half-width fraction $\eta=0.5$, move $y_0$ from $0.50$ down to $0.40$. Down to $y_0\approx0.427$, the largest $|\varphi''|$ on the window sits at the interior peak $y=0.394$, with value $1.680$. Just below, the left end of the window, near $y=0.214$, overtakes it. The blue dot jumps, while $M$ passes continuously through $1.680$, reaching $1.902$ at $y_0=0.42$. If instead the window's end jumped, $M$ could jump: the maximum of $g(y)=y$ over $[0,1]$ for $p\le0$ and over $[0,2]$ for $p>0$ jumps from $1$ to $2$.

**In Stage 3.** Take $p=(\theta,\hat x)$ in the closed set $P=\Theta\times\mathbb S^{n-1}$, $g(p,y)=|\varphi''_{\theta,\hat x}(y)|=r^5|rf'(r)+3f(r)|/(4h^2)$ with $r=\sqrt{h/y}$, and the window ends $\alpha=\tfrac12\hat J$, $\beta=\tfrac32\hat J$. The radial density $f$ and its derivative are jointly continuous on the annulus, which is exactly where $r$ lies when $y$ is in the window. The window ends are continuous because $\hat J$ is. So $\bar\varphi_2$ is continuous, and by the same argument with $f''$ so is $\bar\varphi_3$.

::: figure {#fig-berge}
{{taylor-1d}}
The figure of [[tool-taylor]], used here for its lower panel. With "order 1", the lower panel shows $|\varphi''|$ and the blue dot marks its largest value $M$ on the shaded window. Slide $y_0$: the window moves, $M$ changes continuously, and near $y_0\approx0.427$ the dot jumps from the interior peak to the window's left end.
:::

### Small enough $s_{\max}$ always works {#smax}

A radius $s_{\max}$ is **admissible** if $s_{\max}\Lambda_i(\theta,\hat x)\le\tfrac12\hat J_\theta(\hat x)$ for every plant, direction and arm. The condition looks circular, because $\Lambda_i=|a_i|+s_{\max}|k_i|+s_{\max}^2T_i$ depends on $s_{\max}$, and $T_i$ does too, through $\gamma_i=\|G\|_2+s_{\max}\|B\hat D_i\|_2$ and the term $s_{\max}\|V_{j4}\|_2$. Monotonicity breaks the circle (audit B2):

1. $\gamma_i$, $T_i$ and $\Lambda_i$ do not decrease as $s_{\max}$ grows. So for $s_{\max}\le1$, $\Lambda_i$ at $s_{\max}$ is at most $\Lambda_i$ at $1$.
2. $\Lambda_i$ evaluated at $s_{\max}=1$ is continuous on the compact $\Theta\times\mathbb S^{n-1}$, so it has a finite maximum $\bar\Lambda$ over all pairs and both arms.
3. $\hat J_\theta(\hat x)\ge \hat J_{\min}>0$ (\ref{constants}).
4. Put $s_{\max}=\min\{1,\ \hat J_{\min}/(2\bar\Lambda)\}$, or $s_{\max}=1$ if $\bar\Lambda=0$ (then no step moves the unit cost). Then $s_{\max}\Lambda_i\le s_{\max}\bar\Lambda\le\tfrac12\hat J_{\min}\le\tfrac12\hat J_\theta(\hat x)$ everywhere.

Since $s\mapsto s\Lambda_i(s)$ increases, the admissible radii form an interval starting at $0$. The theorem's constants must be **evaluated at the $s_{\max}$ chosen**, and the largest admissible $s_{\max}$ is not always the best choice for the final radius $\min\{s_{\max},s_\star\}$ (audit B2).

::: example {#ex-smax} The recipe on one ray
Take the one-ray example of [[tool-taylor]]: $\hat J=0.5$, $a=1$, $k=0.5$, $T=0$. At $s_{\max}=1$, $\Lambda=1+0.5=1.5$, so the recipe gives $s_{\max}=\min\{1,\ 0.5/(2\cdot1.5)\}=1/6$. Check: $\tfrac16(1+0.5/6)=0.1806\le0.25$. The largest admissible value solves $s(1+0.5s)=0.25$, which is $s=0.2247$. The recipe is conservative, but it always produces an admissible radius.
:::

### Where this is used {#uses}

- **[[t3-radius]], Theorem `stage3_radius`, "Integrate" (plan link 6, move 6).** The per-pair constants are continuous on the compact $\Theta\times\mathbb S^{n-1}$, so the aggregates are finite (\ref{constants}). $\hat J_{\min}>0$ and the monotonicity argument give an admissible $s_{\max}$ (\ref{smax}). Berge's theorem makes $\bar\varphi_2$ and $\bar\varphi_3$ continuous (\ref{berge}).
- **[[t3-edge]], ray form.** Moving the gradient inside the average needs uniform continuity on the same compact set (\ref{uniform}); [[tool-integrals]] develops that step.
- **[[tool-coarea]].** A regular level has finitely many roots, by Bolzano–Weierstrass.

### Exercises {#exercises}

::: question
**Attained or not.** Which of these have a maximum and a minimum? (a) $t^2$ on $[-1,2]$; (b) $t^2$ on $(-1,2)$; (c) $e^{-t}$ on $[0,\infty)$.
---
(a) Closed and bounded: the maximum is $4$ at $t=2$ and the minimum $0$ at $t=0$. (b) Not closed. The minimum $0$ at $t=0$ is still attained, but the values approach $4$ as $t\to2$ without reaching it, so there is no maximum. (c) Not bounded. The maximum is $1$ at $t=0$; the values approach $0$ without reaching it, so there is no minimum. The theorem gives sufficient conditions; (b) shows that one extreme can survive without them.
:::

::: question
**A positive floor.** Let $P_H(K,\theta)=\begin{bmatrix}2+\theta&\theta\\\theta&1\end{bmatrix}$ for $\theta\in[0,1]$. Find $\hat J_{\min}=\min_\theta\lambda_{\min}$, and the recipe's $s_{\max}$ if $\bar\Lambda=2$.
---
With the formulas of [[tool-matrix-order]], $m=(3+\theta)/2$ and $\zeta(\theta)=\sqrt{((1+\theta)/2)^2+\theta^2}$, so $\lambda_{\min}(\theta)=m-\zeta$. At $\theta=0$ it is $1.5-0.5=1$; at $\theta=1$ it is $2-\sqrt2=0.5858$.

*It decreases on $[0,1]$.* Differentiate $\zeta^2=(1+\theta)^2/4+\theta^2$: $2\zeta\zeta'=(1+\theta)/2+2\theta$, so $\zeta'(\theta)=\big((1+\theta)/4+\theta\big)/\zeta=(1+5\theta)/(4\zeta)$, and $\lambda_{\min}'(\theta)=\tfrac12-(1+5\theta)/(4\zeta)$. This is $\le0$ exactly when $2\zeta\le1+5\theta$. Both sides are $\ge0$, so square them: $4\zeta^2=(1+\theta)^2+4\theta^2=1+2\theta+5\theta^2$ against $(1+5\theta)^2=1+10\theta+25\theta^2$. The difference is $8\theta+20\theta^2\ge0$ for $\theta\ge0$, so $\lambda_{\min}'\le0$, with equality only at $\theta=0$. (Check at $\theta=\tfrac12$: $\zeta'=3.5/(4\cdot0.9014)=0.9707$, matching a finite difference.) A table agrees: at $\theta=0,\tfrac14,\tfrac12,\tfrac34,1$, $\lambda_{\min}=1,\ 0.952,\ 0.849,\ 0.723,\ 0.586$.

So $\hat J_{\min}=0.5858$, attained at $\theta=1$. The recipe gives $s_{\max}=\min\{1,\ 0.5858/4\}=0.1464$.
:::

::: question
**A sliding window.** Let $g(y)=y(1-y)$ and the window $[p,p+1]$ for $p\in[-1,1]$. Compute $M(p)=\max_{p\le y\le p+1}g(y)$ and check that it is continuous.
---
$g$ peaks at $y=\tfrac12$ with value $\tfrac14$. If $-\tfrac12\le p\le\tfrac12$, the window contains $\tfrac12$ and $M(p)=\tfrac14$. If $p>\tfrac12$, the window lies right of the peak, $g$ decreases there, and $M(p)=g(p)=p(1-p)$. If $p<-\tfrac12$, the window lies left of the peak and $M(p)=g(p+1)=-p(p+1)$. At $p=\pm\tfrac12$ both outer formulas give $\tfrac14$, so $M$ is continuous, as Berge's theorem promises.
:::

## Card

### The idea {#idea}

A continuous function on a closed and bounded set attains its maximum and minimum, and it is uniformly continuous: one $\delta$ works at every point (Heine–Cantor). So the per-pair constants of the radius theorem are bounded on $\Theta\times\mathbb S^{n-1}$, their averages are finite, and the unit cost has a floor $\hat J_{\min}>0$. A maximum of a function that is jointly continuous on the windows, over a window whose ends move continuously with a parameter in a closed set, is itself continuous (Berge), so $\bar\varphi_2$ and $\bar\varphi_3$ are continuous. With $\bar\Lambda$ the largest $\Lambda_i$ at $s_{\max}=1$, the radius $s_{\max}=\min\{1,\hat J_{\min}/(2\bar\Lambda)\}$ is admissible.

### Intuition {#intuition}

Bounded: values cannot run off to infinity. Closed: a sequence approaching the supremum piles up at a point of the set, where continuity makes the supremum a value. A landscape that changes smoothly, seen through a window that slides smoothly, has a highest point whose height changes smoothly, even when its location jumps.

### Assumptions {#assumptions}

Compactness ($\Theta$ compact, directions on the unit sphere) and continuity (in $\theta$ of $A$, $B$; joint continuity of the radial density and its derivatives on the annulus). Positivity everywhere, $P_H\succ0$, is needed for $\hat J_{\min}>0$. Berge's theorem gives continuity of the value, not of the location of the maximum.

### Pitfalls {#pitfalls}

- "Positive at every point" does not give a positive floor on a set that is not compact: $1/(1+t^2)>0$ on the line, with infimum $0$.
- The hypotheses are sufficient, not necessary: on $(-1,2)$, $t^2$ still attains its minimum.
- The maximum's value is continuous under Berge's theorem, but its location can jump.
- The constants depend on $s_{\max}$. Choose $s_{\max}$ first, then compute them; admissibility is checked at that $s_{\max}$.

### Check yourself {#check}

::: question
Does $g(t)=t\sin(1/t)$, with $g(0)=0$, attain a maximum on $[0,1]$? Does $1/t$ attain a minimum on $(0,1]$, and is it bounded there?
---
$g$ is continuous on $[0,1]$: near $0$, $|g(t)|\le t\to0$. The interval is closed and bounded, so $g$ attains its maximum. $1/t$ on $(0,1]$ attains its minimum $1$ at $t=1$, but it is not bounded above: the interval is not closed, and the missing edge $0$ is where it escapes.
:::

### Where it is used {#uses}

[[t3-radius]] (finite aggregates, existence of an admissible $s_{\max}$, continuity of $\bar\varphi_2$, $\bar\varphi_3$); [[t3-edge]] (moving the gradient inside the average); [[tool-coarea]] (finitely many roots).
