+++
summary = "The coverage gradient can be regrouped start by start: each start contributes through its robustness edge, the plants at which it sits exactly at the threshold, and each edge plant is weighted by the joint density divided by how fast the cost changes with the plant. One change of variables per start direction proves it. Plants where the cost is insensitive to the perturbation count more."
prereqs = ["t3-edge", "tool-coarea", "tool-integrals"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: Theorem stage3_edge, edge form with [Edge regular], the 'Edge form' bullet of its proof sketch, and the Interpretation paragraph", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Theorem stage3_edge (eq. stage3_edge), proof sketch 'Edge form', 'Interpretation' and its source note; Remark stage3_scope, 'Fixed reset'; 'Status and evidence', proof bullet (sha256 22ac7cc1)", review = "pending" },
  { text = "Explicit-radius note: Proposition E (the threshold mean is an average over the robustness edge), its two-slicings proof under [Edge regular], and the p = 1 substitution mentioned with the numerical check; Theorem P", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-theorem.md, §4 'Generalization: a continuous plant family', Theorem P and Proposition E; §6 'Continuous plant family' (sha256 f385bce0)", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): [Edge regular] unusable as stated; the direct per-direction coarea proof with replacement hypotheses (C¹ in θ, conic base measure, null critical set); interpretation wording; status wording; the fixed-reset sentence unsupported", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.7, F4 (a)–(e) with the proposed replacement text, F10, F11, traps T3, T13; audit/checks/a/check5_edge_vs_ray.py; Auditor B, audit/links-5-7.md, B12", review = "pending" },
  { text = "The per-direction substitution and the coarea formula as taught in the toolbox", kind = "bridge explanation", locator = "content/20-proof-toolbox/tool-coarea.md, §§'One monotone piece', 'Several pieces', 'More dimensions', 'The substitution behind the edge form', 'What breaks when the function is flat'", review = "pending" },
]
+++

## Textbook

### The question {#question}

[[t3-edge]] computed the coverage gradient by slicing the reference law **along rays**: for each plant $\theta$ and start direction $\hat x$, only the start at the threshold radius $\bar\varsigma$ enters, and
$$\nabla C(K)=-\Big\langle\frac{f(\bar\varsigma)\,\bar\varsigma^{\,3}}{2h}\,\hat g\Big\rangle=-f_J(h)\,\bar g_h .$$
That formula answers "how fast does coverage move?". It does not directly answer a question an evaluator cares about: **which perturbations matter?** If the gain changes a little, at which plants do starts switch between accepted and rejected, and which of those plants pull hardest on the gradient?

The report's edge form answers this by slicing the other way. Hold one start $x$ fixed and slide the plant. The plants at which that start sits exactly at the threshold form its **robustness edge**, $\Gamma_x(h)=\{\theta\in\Theta:J_K(\theta,x)=h\}$. The edge form writes the same gradient as an average, start by start, over these edge plants, each weighted by the density of the condition divided by how fast the cost changes with the plant. The weight says something definite: **plants where the cost is insensitive to the perturbation count more.**

This is an optional branch. The explicit radius of [[t3-radius]] uses only the ray form. The edge form is an interpretation, and this lesson teaches it with a proof that is not the report's: the report's hypothesis [Edge regular] is unusable (audit F4), and Auditor A gave a direct proof under checkable hypotheses. **That proof is from the audit and is not yet in the report.**

### The objects, recalled {#setting}

From [[t3-edge]] and [[t3-acceptance]], with the running example E1:

- **Plants and starts.** $\theta\in\Theta\subset\mathbb R^{d_\theta}$, where $d_\theta$ is the number of perturbation parameters; in E1, $d_\theta=1$ and $\theta$ is the mass, uniform on $\Theta=[0.5,\ 2.5]$. A start is a radius times a direction, $x=\varsigma\hat x$ ([[tool-polar]]); in E1 it is a Gaussian $N(0,I)$ start, so $\hat x$ is uniform on the circle and $\varsigma$ has the Rayleigh density $f(\varsigma)=\varsigma e^{-\varsigma^2/2}$.
- **Cost, unit cost, threshold radius.** $J_K(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$, where the unit cost $\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\hat x>0$. On the ray, the start is accepted exactly when $\varsigma\le\bar\varsigma_\theta(\hat x)=\sqrt{h/\hat J_\theta(\hat x)}$. The gain gradient of the unit cost is $\hat g=\nabla_K\hat J_\theta(\hat x)$, and the gain gradient of the condition $(\theta,\varsigma\hat x)$ is $g=\varsigma^2\hat g$.
- **Two edges, not one** ([[t3-acceptance]]). The **acceptance edge** is the set of conditions exactly at the threshold, $\{z:J_K(z)=h\}$, in condition space. The **robustness edge** $\Gamma_x(h)=\{\theta:J_K(\theta,x)=h\}$ is its slice at one fixed start $x$: a set of plants. Every point $(\theta,x)$ of the acceptance edge has $\theta\in\Gamma_x(h)$.
- **The ray-form result** ([[t3-edge]]). $\nabla C(K)=-\langle f(\bar\varsigma)\bar\varsigma^3\hat g/(2h)\rangle$ and $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$, where $\langle\cdot\rangle$ averages over plants and directions; when $f_J(h)>0$, $\bar g_h$ is their ratio. In E1, $f_J(h)=0.03234$ and $\bar g_h=[1.1308\ \ {-0.2855}]$.
- **The partial derivative in the plant.** For $d_\theta=1$, $\partial_\theta J(\theta,x)$ is the derivative of the cost in the plant parameter with the gain and the start held fixed; on a ray, $\partial_\theta J=\varsigma^2\partial_\theta\hat J_\theta(\hat x)$. For $d_\theta\ge2$ it is the gradient $\nabla_\theta J$, the list of these partial derivatives ([[tool-coarea]], more dimensions). It needs $A$ and $B$ to be differentiable in $\theta$, which the ray form never asked for.

Two new objects describe the reference law in a way that has a density in $\theta$.

- **A conic base measure on starts.** Lengths of sets of starts are measured by $\mathrm{vol}_{\mathcal X}(dx)=\mathrm{vol}_{\mathbb S}(d\hat x)\,\varsigma^k\,d\varsigma$ for $x=\varsigma\hat x$: a finite measure $\mathrm{vol}_{\mathbb S}$ on unit directions times the radial measure $\varsigma^k\,d\varsigma$, for a fixed power $k\ge0$ (a letter local to this page, not the curvature coefficient $k_i$ of [[t3-radius]]). "Conic" means it is built ray by ray in this way, and it does not depend on $\theta$. Ordinary area in the plane is $k=1$ with $\mathrm{vol}_{\mathbb S}$ the arc length on the circle. A finite grid of directions with a radius measured by its length is $k=0$ with $\mathrm{vol}_{\mathbb S}$ counting the directions.
- **The joint density $\rho(\theta,x)$** of the condition with respect to $d\theta\,\mathrm{vol}_{\mathcal X}(dx)$: the probability of a small box of plants and starts is about $\rho$ times the box's size. In terms of the three-stage recipe of [[tool-polar]] (draw the plant, then the direction, then the radius), the triple $(\theta,\hat x,\varsigma)$ has density $\rho(\theta,\varsigma\hat x)\,\varsigma^k$ with respect to $d\theta\,\mathrm{vol}_{\mathbb S}(d\hat x)\,d\varsigma$.
- **E1 in these terms.** Take $\mathrm{vol}_{\mathbb S}$ to be the uniform direction law itself and $k=0$. The plant, the direction and the radius are drawn independently, so $\rho(\theta,\varsigma\hat x)=\tfrac12\,f(\varsigma)$: the plant density $\tfrac12$ on $[0.5,\ 2.5]$ times the Rayleigh density. (With ordinary area instead, $k=1$ and $\rho=\tfrac12\,e^{-\varsigma^2/2}/(2\pi)$; the product $\rho\,\varsigma^k\,\mathrm{vol}_{\mathbb S}$ is the same.)

Do not confuse the three densities ([[t3-edge]]): $f$ is the density of the **radius**, $f_J$ of the **cost**, and $\rho$ of the **condition**.

### Why the statement looks like this {#why}

**Goal.** Write $-\nabla C(K)$ as an integral over starts $x$ of a sum over the robustness edge $\Gamma_x(h)$.

**Obstacle.** The ray form integrates over plants $\theta$, with the radius pinned at the threshold, $\varsigma=\bar\varsigma_\theta(\hat x)$. The edge form integrates over radii $\varsigma$, with the plant pinned at the edge, $\theta=\theta^\ast$. The two integrals run over different variables, and the edge form's integrand has a factor $1/|\partial_\theta J|$ that the ray form does not have.

**Move: one picture per direction, read two ways.** Fix a direction $\hat x$. With $\hat x$ fixed, the threshold radius depends on the plant alone; write it $\bar\varsigma(\theta)=\bar\varsigma_\theta(\hat x)$, as in [[tool-coarea]]. Draw the plane with the plant $\theta$ across and the radius $\varsigma$ up. The curve $\varsigma=\bar\varsigma(\theta)$ is the acceptance edge of this direction: starts below it are accepted, starts above it rejected (figure below).

- **Read by plant** (vertical lines): each plant $\theta$ meets the curve once, at the threshold radius $\bar\varsigma(\theta)$. This is the ray form.
- **Read by start** (horizontal lines): the start $\varsigma\hat x$ meets the curve at the plants $\theta^\ast$ with $\bar\varsigma(\theta^\ast)=\varsigma$. Since $J=\varsigma^2\hat J_\theta$ and $\varsigma>0$, $J(\theta^\ast,\varsigma\hat x)=h$ is the same equation, so these crossings **are** the robustness edge $\Gamma_{\varsigma\hat x}(h)$.

The change of variables $\varsigma=\bar\varsigma(\theta)$ converts one reading into the other ([[tool-coarea]], the substitution behind the edge form). On a stretch of plants where $\bar\varsigma$ is strictly monotone, $d\varsigma=|\bar\varsigma'(\theta)|\,d\theta$, so for any continuous $G$
$$\int G(\theta)\,d\theta=\int\frac{G(\theta^\ast(\varsigma))}{|\bar\varsigma'(\theta^\ast(\varsigma))|}\,d\varsigma ,$$
where $\theta^\ast(\varsigma)$ is the plant on that stretch whose threshold radius is $\varsigma$. Adding the stretches turns the left side into an integral over all plants and the right side into an integral over radii of a **sum over the edge points**.

**What falls out.** Apply this to the ray-form integrand of the direction. Two facts about an edge point $\theta^\ast$ of the start $\varsigma\hat x$ turn $1/|\bar\varsigma'|$ into $1/|\partial_\theta J|$. First, differentiating $\bar\varsigma=h^{1/2}\hat J_\theta^{-1/2}$ in $\theta$ gives $\bar\varsigma'=-\bar\varsigma^3\,\partial_\theta\hat J/(2h)$ ([[tool-coarea]]). Second, at the edge point $\bar\varsigma=\varsigma$ and $\partial_\theta J=\varsigma^2\partial_\theta\hat J$. Together,
$$|\bar\varsigma'(\theta^\ast)|=\frac{\varsigma^3\,|\partial_\theta\hat J|}{2h}=\frac{\varsigma}{2h}\,|\partial_\theta J(\theta^\ast,\varsigma\hat x)| .$$
The factor $\varsigma/(2h)$ is exactly what the ray form's integrand carries, so it cancels (the proof does the bookkeeping), and each edge point is left with the weight
$$\frac{\rho(\theta^\ast,x)}{|\partial_\theta J(\theta^\ast,x)|} .$$
Read it with [[tool-coarea]]: a window of costs of width $d\tau$ around $h$ comes from a window of plants of width about $d\tau/|\partial_\theta J|$, and that window holds probability about $\rho$ times its width. **Where the cost is insensitive to the plant, a small change of cost sweeps a wide range of plants, and so collects more probability.**

**Why a hypothesis is needed.** The substitution sees only the plants where $\bar\varsigma'\ne0$. If $\bar\varsigma$ were flat on a whole stretch of plants, that stretch would sit at a single radius, every plant in it would be an edge point of that one start, and no sum over isolated edge points could count it (\ref{non-example}). So the hypothesis must forbid a set of plants of positive length on which $\bar\varsigma'=0$; a flat stretch is the simplest such set, but not the only one (a set of positive length can contain no interval at all). Critical plants that form a set of length zero are harmless, isolated or not: at each one the weight is infinite, but together they carry no mass.

### Statement {#statement}

::: theorem {#thm-edge-form} The edge form (Theorem `stage3_edge`, edge form, in the version proved by the audit, F4; **proof from the audit, not yet in the report**)
Assume the hypotheses of the ray form ([[t3-edge]]) and, in addition:

- **($C^1$ in the plant)** $\theta\mapsto(A(\theta),B(\theta))$ is continuously differentiable on a neighbourhood of $\Theta\subset\mathbb R^{d_\theta}$;
- **(conic base measure)** the reference law has a continuous joint density $\rho(\theta,x)\ge0$ with respect to $d\theta\,\mathrm{vol}_{\mathcal X}(dx)$, where $\mathrm{vol}_{\mathcal X}(dx)=\mathrm{vol}_{\mathbb S}(d\hat x)\,\varsigma^k\,d\varsigma$ for a finite measure $\mathrm{vol}_{\mathbb S}$ on unit directions and a power $k\ge0$, neither depending on $\theta$ (continuity of $\rho$ is needed, not only convenient: \ref{assumptions});
- **(null critical set)** for $\mathrm{vol}_{\mathbb S}$-almost every direction $\hat x$, the set $\{\theta\in\Theta:\nabla_\theta\hat J_\theta(\hat x)=0\}$ has volume zero (length zero when $d_\theta=1$).

Then, with $g(\theta,x)=\nabla_KJ_K(\theta,x)$ and $\mathcal H^{d_\theta-1}$ the $(d_\theta-1)$-dimensional size of [[tool-coarea]] (counting points when $d_\theta=1$),

$$\begin{aligned}-\nabla C(K)&=\int\mathrm{vol}_{\mathcal X}(dx)\\&\qquad\int_{\Gamma_x(h)}g\,\frac{\rho}{\|\nabla_\theta J\|}\,d\mathcal H^{d_\theta-1}(\theta),\\ f_J(h)&=\int\mathrm{vol}_{\mathcal X}(dx)\\&\qquad\int_{\Gamma_x(h)}\frac{\rho}{\|\nabla_\theta J\|}\,d\mathcal H^{d_\theta-1}(\theta),\end{aligned} \label{edge-form}$$

where $g$, $\rho$ and $\nabla_\theta J$ are evaluated at the condition $(\theta,x)$.

If $f_J(h)>0$, the threshold mean $\bar g_h$ is the ratio of the two: the average of the gradients $g$ over all robustness edges, each edge point weighted by $\rho/\|\nabla_\theta J\|$.

For one scalar parameter ($d_\theta=1$), for almost every start $x$ the edge $\Gamma_x(h)$ is a finite set of edge parameters $\theta^\ast$, and in polar form

$$-\nabla C(K)=\int\mathrm{vol}_{\mathbb S}(d\hat x)\int_0^\infty\varsigma^k\,d\varsigma\sum_{\theta^\ast\in\Gamma_{\varsigma\hat x}(h)}g\,\frac{\rho}{|\partial_\theta J|}\Big|_{(\theta^\ast,\,\varsigma\hat x)} , \label{edge-sum}$$

with the same formula for $f_J(h)$ after replacing $g$ by $1$.
:::

Since $\nabla C=-f_J(h)\,\bar g_h$, the first line is "$f_J(h)\,\bar g_h$ equals the edge integral". It is written with $-\nabla C$ because that form holds even when $f_J(h)=0$ (audit F2): then both sides are $0$, and only the ratio $\bar g_h$ is undefined.

### Proof {#proof}

The proof is Auditor A's (audit F4(e)), written out for one scalar parameter with $\Theta=[\theta_{\rm lo},\theta_{\rm hi}]$ a closed interval. If $\Theta$ is a finite union of closed intervals, apply it to each interval and add; a general compact $\Theta$ is covered by the coarea formula of the several-parameters paragraph below. It never needs a slab around the threshold; it changes variables once per direction. Two letters are local to this proof: $G$ is any integrand (not the closed loop $G_K$ of [[t3-setting]]), as in [[tool-coarea]], and $\ell$ is any function of the plant and the direction.

Steps 3 and 6 are bookkeeping from measure theory. A first reading may take their conclusions on trust: $\Theta$ splits into stretches where $\bar\varsigma$ is strictly monotone plus a leftover of length zero, and almost every radius meets the curve only at finitely many points, all inside those stretches.

::: proof
*Step 1: the ray form in terms of $\rho$.* The ray-form average $\langle f(\bar\varsigma\mid\hat x)\,\ell(\theta,\hat x)\rangle$ weights each plant-and-direction pair by its probability and multiplies by the radial density at the threshold radius. By the recipe, the probability of the pair times the radial density at $\varsigma$ is a density of the triple $(\theta,\hat x,\varsigma)$, and so is $\rho(\theta,\varsigma\hat x)\,\varsigma^k$, both with respect to $d\theta\,\mathrm{vol}_{\mathbb S}(d\hat x)\,d\varsigma$. Two densities of one law can differ on a set of measure zero, and the threshold radius is such a set, so agreement there needs an argument: for almost every pair $(\theta,\hat x)$ the two agree at almost every radius (Fubini), and both are continuous in the radius on the threshold annulus ($f$ by the ray-form hypotheses, $\rho$ by assumption), so they agree at every radius of the annulus, in particular at $\bar\varsigma$ ([[tool-integrals]], two continuous densities of one distribution agree). Evaluated at $\varsigma=\bar\varsigma_\theta(\hat x)$, the ray form of [[t3-edge]] then reads
$$\begin{aligned}-\nabla C(K)&=\int\mathrm{vol}_{\mathbb S}(d\hat x)\,R(\hat x),\\ R(\hat x)&=\int_\Theta\rho\big(\theta,\bar\varsigma\hat x\big)\,\frac{\bar\varsigma^{\,k+3}}{2h}\,\hat g(\theta,\hat x)\,d\theta ,\end{aligned}$$
with $\bar\varsigma=\bar\varsigma_\theta(\hat x)$; and $f_J(h)$ is the same with $\bar\varsigma^{\,k+3}\hat g$ replaced by $\bar\varsigma^{\,k+1}$. $R(\hat x)$ is the ray form of one direction.

*Step 2: one direction.* Fix a direction $\hat x$ for which the critical set has length zero; by hypothesis, the other directions have $\mathrm{vol}_{\mathbb S}$-measure zero. $P_H(K,\theta)$ is built from $A(\theta)$ and $B(\theta)$ by sums and products ([[t3-setting]]), so $\hat J_\theta(\hat x)$ is continuously differentiable in $\theta$, and it is positive. Hence $\bar\varsigma(\theta)=(h/\hat J_\theta(\hat x))^{1/2}$ is continuously differentiable, with $\bar\varsigma'=-\bar\varsigma^3\partial_\theta\hat J/(2h)$ by the chain rule.

*Step 3: cut $\Theta$ into monotone pieces.* The set $U=\{\theta\in(\theta_{\rm lo},\theta_{\rm hi}):\bar\varsigma'(\theta)\ne0\}$ is open, because $\bar\varsigma'$ is continuous. An open set of numbers is a union of countably many disjoint open intervals ("countably many" means they can be listed one after another, $I_1,I_2,\dots$, possibly without end): each point of $U$ lies in a largest open interval inside $U$, two such intervals are equal or disjoint, and each contains a rational number, of which there are countably many. On each $I_j$, $\bar\varsigma'$ is continuous and never $0$, so it keeps one sign (intermediate value theorem), and $\bar\varsigma$ is strictly monotone there. What is left, $\Theta\setminus U$, is the two end points and the points where $\partial_\theta\hat J=0$; by hypothesis it has length zero.

*Step 4: substitute on each piece.* For a nonnegative continuous function $G$ on $\Theta$, the substitution $\varsigma=\bar\varsigma(\theta)$ on $I_j$ gives
$$\int_{I_j}G(\theta)\,d\theta=\int_{\bar\varsigma(I_j)}\frac{G(\theta_j(\varsigma))}{|\bar\varsigma'(\theta_j(\varsigma))|}\,d\varsigma ,$$
where $\theta_j(\varsigma)$ is the one point of $I_j$ with $\bar\varsigma(\theta_j(\varsigma))=\varsigma$ ([[tool-coarea]], one monotone piece).

*Step 5: add the pieces.* Because $\Theta\setminus U$ has length zero, $\int_\Theta G\,d\theta=\sum_j\int_{I_j}G\,d\theta$. Every term is nonnegative, so the sum and the $\varsigma$-integral may be exchanged (Tonelli, [[tool-integrals]]):
$$\int_\Theta G\,d\theta=\int d\varsigma\sum_{j:\ \varsigma\in\bar\varsigma(I_j)}\frac{G(\theta_j(\varsigma))}{|\bar\varsigma'(\theta_j(\varsigma))|} .$$

*Step 6: the sum runs over the whole edge, for almost every radius.* The edge of the start $\varsigma\hat x$ is the set of roots of $\bar\varsigma(\theta)=\varsigma$ in $\Theta$ (\ref{why}). A root outside $U$ would make $\varsigma$ one of the values $\bar\varsigma(\theta)$ with $\theta\in\Theta\setminus U$, and these values form a set of length zero. Indeed, $\bar\varsigma$ is continuously differentiable on the closed interval $\Theta$, so $|\bar\varsigma(\theta)-\bar\varsigma(\theta')|\le L|\theta-\theta'|$ with $L=\max|\bar\varsigma'|$ (mean value theorem); cover $\Theta\setminus U$ by intervals of total length $\varepsilon$, and their images lie in intervals of total length at most $L\varepsilon$. For every other radius, each root lies in exactly one $I_j$, and each $I_j$ holds at most one root, because $\bar\varsigma$ is strictly monotone there. So the sum in Step 5 is the sum over $\Gamma_{\varsigma\hat x}(h)$. It is also finite: infinitely many roots would pile up at some point of the closed interval $\Theta$ ([[tool-compactness]]), which would be a root by continuity and would have $\bar\varsigma'=0$, so it would lie outside $U$. (Rolle's theorem: between two points where a differentiable function takes the same value, its derivative is $0$ somewhere. Between any two nearby roots $\bar\varsigma'$ therefore vanishes, and by continuity of $\bar\varsigma'$ it vanishes at the pile-up point.)

*Step 7: translate the weights.* At an edge point, $\bar\varsigma(\theta^\ast)=\varsigma$, $|\bar\varsigma'(\theta^\ast)|=\varsigma^3|\partial_\theta\hat J|/(2h)$, $\partial_\theta J=\varsigma^2\partial_\theta\hat J$ and $g=\varsigma^2\hat g$. Take $G(\theta)=\rho(\theta,\bar\varsigma\hat x)\,\bar\varsigma^{\,k+3}\,\hat g_{ab}(\theta,\hat x)/(2h)$ for one entry $(a,b)$ of the gradient. Then
$$\begin{aligned}\frac{G(\theta^\ast)}{|\bar\varsigma'(\theta^\ast)|}&=\frac{\rho\,\varsigma^{k+3}\,\hat g_{ab}}{2h}\cdot\frac{2h}{\varsigma^3\,|\partial_\theta\hat J|}=\varsigma^k\,\frac{\rho\,\hat g_{ab}}{|\partial_\theta\hat J|}\\&=\varsigma^k\,\frac{\rho\,\varsigma^2\hat g_{ab}}{\varsigma^2|\partial_\theta\hat J|}=\varsigma^k\,\rho\,\frac{g_{ab}}{|\partial_\theta J|} .\end{aligned}$$
$G$ may change sign, so apply Steps 4–6 to its positive part $\max(G,0)$ and its negative part $\max(-G,0)$, both nonnegative and continuous, and subtract. Both integrals are finite: $G$ is continuous on the closed interval $\Theta$, hence bounded. So $R(\hat x)=\int\varsigma^k\,d\varsigma\sum_{\theta^\ast}g\,\rho/|\partial_\theta J|$, entry by entry. For $f_J(h)$ take $G=\rho\,\bar\varsigma^{\,k+1}/(2h)$; the same computation gives $G/|\bar\varsigma'|=\varsigma^k\rho/(\varsigma^2|\partial_\theta\hat J|)=\varsigma^k\rho/|\partial_\theta J|$.

*Step 8: average over directions.* Integrate $R(\hat x)$ over $\mathrm{vol}_{\mathbb S}(d\hat x)$. The exceptional directions have measure zero and change no integral, and $\mathrm{vol}_{\mathbb S}(d\hat x)\,\varsigma^k\,d\varsigma$ is $\mathrm{vol}_{\mathcal X}(dx)$ in polar form (Fubini–Tonelli, [[tool-integrals]]). This is \ref{edge-sum}, and Step 6 showed that its inner sum is the edge integral of \ref{edge-form} for $d_\theta=1$. (We read \ref{edge-form} as this iterated integral, directions first and then radii; that it can also be written as one integral over starts needs the edge sum to be jointly measurable in $(\hat x,\varsigma)$, which holds but is not shown here. The exceptional directions lie in a measurable set of measure zero.)
:::

**Several parameters.** For $d_\theta\ge2$, the same steps work with the coarea formula of [[tool-coarea]] (more dimensions) in place of Steps 3–6: applied to $\bar\varsigma$ on $\Theta$, it gives $\int_\Theta G\,d\theta=\int d\varsigma\int_{\{\bar\varsigma=\varsigma\}}G/\|\nabla_\theta\bar\varsigma\|\,d\mathcal H^{d_\theta-1}$ on the set where $\nabla_\theta\bar\varsigma\ne0$, and the null-critical-set hypothesis says that nothing else carries volume. The hypothesis is about the critical **plants**, not the critical **values**. The flat stretch of \ref{non-example} has a single critical value, a set of length zero, and still loses mass, because its critical plants have positive volume. (For a $\bar\varsigma$ with $d_\theta$ continuous derivatives the critical values always have length zero, by Sard's theorem; with only one derivative and $d_\theta\ge2$ they need not. The proof uses neither fact: the coarea formula handles critical values by itself.) "Almost every direction" is measured by the base measure $\mathrm{vol}_{\mathbb S}$, which does not depend on $\theta$, not by a direction law that might. The coarea formula is stated in the toolbox, not proved, and no numerical check covers $d_\theta\ge2$ (audit §7), so this case rests on the cited theorem.

**What the proof did not need.** No slab of costs around $h$, no continuity of anything in the level, and no lower bound on $|\partial_\theta J|$. Edge points with $\partial_\theta J=0$ occur, at isolated plants, in most directions of E1; their weight is infinite, but the critical plants form a set of length zero and sit at single radii, and the integral over $\varsigma$ absorbs them ([[tool-coarea]], one direction worked).

### Why not the report's [Edge regular] {#edge-regular}

The report states the edge form under [Edge regular]: on a slab of costs $\{|J-h|<\eta\}$ "inside the interior of $\Theta$", $\nabla_\theta J\ne0$, and the edge integral is continuous in the level. Its proof finds two densities of the gradient-weighted mass of each cost interval, one by slicing along rays and one by slicing in $\theta$, and concludes that they agree at $h$ because both are continuous there ([[tool-integrals]], two continuous densities of one distribution agree). The audit (F4) found three problems.

- **(a) One clause is the conclusion.** The slicing argument shows only that the edge integral equals the ray density for almost every level near $h$. The ray density is continuous, so "the edge integral is continuous at $h$" holds only if the edge integral at $h$ equals the ray density at $h$, which is the statement to be proved. The clause cannot be checked without knowing the answer. The notes' sufficient condition for it is, in their words, "not written out", and the report says so in its status paragraph.
- **(b) The other clause almost never holds.** With a conic base measure, every plant-and-direction pair has a start on the threshold, the one at radius $\bar\varsigma_\theta(\hat x)$, and there $\nabla_\theta J=\bar\varsigma^2\nabla_\theta\hat J$. So "$\nabla_\theta J\ne0$ on the slab" forces $\partial_\theta\hat J_\theta(\hat x)\ne0$ at **every** interior plant in **every** direction. For one parameter and uniform directions on a circle, $\partial_\theta\hat J_\theta(\hat x)=\hat x^\top\partial_\theta P_H\,\hat x$ would then keep one sign on the whole circle, so $\partial_\theta P_H$ would have to be positive definite or negative definite at every plant. Audit check 5 found this possible in only $19$ of $200$ random affine families. **E1 itself fails it:** in $120$ of the engine's $128$ quadrature directions, $\theta\mapsto\hat J_\theta(\hat x)$ has an interior minimum, between $\theta\approx0.52$ and $0.72$ (median $0.70$), and $2$ of them also have an interior maximum at $\theta\approx2.42$ (engine `edgeDirection`). And the clause excludes precisely the insensitive edge points that the report's own Interpretation emphasizes.
- **(c) Two hypotheses were dropped.** The notes' Proposition E assumes $A,B\in C^1$ and a boundary of $\Theta$ of volume zero. The report assumes only continuity in $\theta$, yet writes $\nabla_\theta J$ and uses the coarea formula, which needs $J$ to be Lipschitz in $\theta$.

The replacement keeps the conclusion and trades the hypotheses for three checkable ones. E1 satisfies all three: its plant matrices are smooth in the mass, its Gaussian start has a continuous density on a conic base, and in almost every direction $\partial_\theta\hat J$ vanishes at most at isolated plants. The engine's $128$ directions are only evidence for the last claim; the reason is a standard fact, not proved here. A function is **real-analytic** if near every point it equals its Taylor series, a convergent power series; polynomials, $e^\theta$, $\sin\theta$ and $1/\theta$ for $\theta>0$ are examples, and sums, products and quotients of them are too. $B(\theta)$ is built from $1/\theta$, so $\theta\mapsto\hat J_\theta(\hat x)$ is real-analytic, and the derivative of a real-analytic function on an interval has isolated zeros unless the function is constant there. It is constant only if $\hat x^\top\partial_\theta P_H\,\hat x=0$ for every $\theta$; that this happens in at most a few directions, a set of measure zero, is not shown here.

### Reading the weights: insensitive edge points count more {#interpretation}

The weight $\rho/|\partial_\theta J|$ has two factors. $\rho$ is how likely the condition is. $1/|\partial_\theta J|$ is the width of plants per unit of cost at that edge point: a change of cost $d\tau$ moves the edge by about $d\tau/|\partial_\theta J|$ in $\theta$. **Where the cost hardly depends on the plant, the edge moves far for a small change of cost and sweeps up more perturbation mass.** At a plant where $\partial_\theta J=0$ the weight is infinite, but such plants form a set of length zero and carry no mass of their own (\ref{proof}, last paragraph).

**The same weighting as band selection.** The next station, [[t3-band]], shows that band training selects conditions **by cost**: the band is $\{|J-h|\le w\}$, a window of costs, not of plants or starts. Where the cost is flat in $\theta$, that window is wide in $\theta$, so the band automatically holds more of those conditions. As $w\to0$ with training on the reference law, the band mean tends to the threshold mean ([[t3-band]], part (ii)), and by this theorem the threshold mean is exactly the $\rho/|\partial_\theta J|$-weighted average over robustness edges. "Selecting by cost" and "weighting the robustness edge by $1/|\partial_\theta J|$" are one fact seen from two sides. In this reading, boundary targeting is training at the robustness edges of the perturbation set.

**Over-weighted, not dominant** (audit F10). The report says that insensitive edge points "dominate". The notes' own figure is that the tenth of edge points least sensitive to $\theta$ carries a median $28\%$ of the weight, about three times its share; that scratch check has no script in the repository, so it is not reproducible (F10). The audit's wording, adopted here, is "over-weighted". At the E1 start of the next section, the less sensitive of its two edge plants carries $80\%$ of that start's weight.

### Worked example: one start of E1 {#example}

::: example {#ex-e1-edge} The robustness edge of one start
All numbers are from the engine (`edgeRoots`, `edgeDirection`, `edge` and `coverage` on the pinned example E1), rounded as shown. Take the direction $\hat x=(1,0)$: starts displaced in position, with zero velocity.

- **The threshold curve of this direction.** The unit cost $\hat J_\theta(\hat x)$ is $5.6807$ at $\theta=0.5$, falls to its minimum $5.2724$ at $\theta=0.70802$, and rises to $5.9629$ at $\theta=2.5$. So the threshold radius $\bar\varsigma(\theta)=\sqrt{h/\hat J}$ (with $h=10.161$) rises from $1.33744$ to its maximum $1.38825$ and falls to $1.30540$. The one critical point, $\theta=0.70802$, is a set of length zero.
- **How many edge plants a start has.** A start $\varsigma\hat x$ with $\varsigma<1.30540$ lies below the whole curve: it is accepted for every plant, and its robustness edge is empty. For $1.30540<\varsigma<1.33744$ it has one edge plant, on the heavy side. For $1.33744<\varsigma<1.38825$ it has two, one on each side of the critical point. Above $1.38825$ it is rejected for every plant.
- **The start.** Take $\varsigma=1.37197$: the threshold start of [[t3-edge]]'s worked ray (plant $\theta=0.99310$, unit cost $5.39831$). Read the other way, with the start fixed, its robustness edge has **two** plants: $\Gamma_x(h)=\{0.56387,\ 0.99310\}$.
- **The slopes.** $\partial_\theta J=-4.6272$ at $\theta^\ast=0.56387$ (the cost falls quickly as the mass grows) and $+1.1416$ at $\theta^\ast=0.99310$ (it rises slowly).
- **The weights.** Both edge plants have the same density, $\rho=\tfrac12f(1.37197)=\tfrac12\times0.53531=0.26766$. The weights are $\rho/|\partial_\theta J|=0.26766/4.6272=0.05784$ and $0.26766/1.1416=0.23446$. The insensitive plant carries $80.2\%$ of this start's weight, the sensitive one $19.8\%$. Their sum, $0.29230$, is this start's contribution to the cost density at $h$, per unit of radius.
- **The gradients.** $g=[2.1327\ \ 0.0672]$ at $\theta^\ast=0.56387$ and $g=[1.7075\ \ {-0.9142}]$ at $\theta^\ast=0.99310$ (the second is $1.37197^2$ times the unit gradient $[0.9072\ \ {-0.4857}]$ of [[t3-edge]]'s worked ray). Weighted, $\sum g\,\rho/|\partial_\theta J|=[0.52372\ \ {-0.21046}]$.
- **Closer to the top of the curve, the weights grow.** At $\varsigma=1.385$ the two edge plants are $0.6325$ and $0.8091$, with slopes $-1.4579$ and $0.8103$ and weights $0.18204$ and $0.32752$. The slopes shrink toward the critical point, where the two edge plants meet.
- **This direction alone: edge against ray.** Integrating the edge sum over all radii (\ref{edge-sum}, with $\mathrm{vol}_{\mathbb S}$ a point mass on this direction) gives $0.0359968697$ for the cost density, and the ray form of this direction, $\int\rho\,\bar\varsigma/(2h)\,d\theta$, gives $0.0359968697$: a relative difference of $5\times10^{-13}$. For the gradient, both give $[0.0605331\ \ {-0.0238246}]$.
- **The whole family.** Over E1's $128$ directions, the engine's edge form (`edge()`, adaptive quadrature in the radius, $20{,}416$ edge points, $0$ unconverged panels) gives $f_J(h)=0.032338350302$ and $f_J(h)\,\bar g_h=[0.0365690394\ \ {-0.0092316323}]$; the ray form (`coverage()`) gives the same to a relative $2.4\times10^{-11}$.

**What the example does and does not show.** It checks the identity on one family, one direction and in total; the proof is the theorem's justification. The direction $(1,0)$ was chosen to continue [[t3-edge]]'s worked ray, not for its numbers. E1 was chosen by a declared search for its turn ([[t3-turn]]), not for anything about this theorem.
:::

### See it {#figure}

::: figure {#fig-edge-parameter}
{{edge-parameter}}
One start direction of E1, chosen with the direction slider. **Top:** the plane of plants $\theta$ (across) and radii $\varsigma$ (up). The dark curve is the threshold radius $\bar\varsigma_\theta(\hat x)$; the shaded region under it holds the starts that are accepted, and the region above it the starts that are rejected. The radius axis starts above $0$, at the bottom of the plot, so that the curve's shape is visible. The radius slider picks one start $\varsigma\hat x$, drawn as the dashed horizontal line; its crossings with the curve are its robustness edge, the plants $\theta^\ast$ marked with dots. **Bottom:** at each edge plant, a bar of height $\rho/|\partial_\theta J|$, with its value; a bar that runs off the top is marked with a triangle. Slide the radius toward the top of the curve to see the two edge plants approach each other and their weights grow. **Flat cost** shades the plants where $|\partial_\theta\hat J_\theta(\hat x)|$ is below $10\%$ of its largest value in this direction (an arbitrary cut-off, only for display). The readout lists the edge plants, their slopes and weights, and compares this direction's edge integral with its ray-form value. **E1 with a flat stretch** is the non-example below.
:::

### A non-example: a flat stretch of plants {#non-example}

The null-critical-set hypothesis forbids one thing: a set of critical plants of positive length, in a set of directions of positive measure. A flat stretch, a stretch of plants on which the cost of a direction does not change, is the simplest example. Here is what goes wrong when it is violated.

::: example {#ex-flat} E1 with a flat stretch (built for this lesson)
Keep E1's gain, threshold, weights $Q$ and $R$, horizon and start law, but let the plant's dynamics stop depending on $\theta$ below $1.2$: replace the mass $\theta$ in $A$ and $B$ by $m(\theta)=1.2$ for $\theta\le1.2$ and $m(\theta)=1.2+(\theta-1.2)^2/2.6$ for $\theta\ge1.2$. The function $m$ is continuously differentiable (its slope is $0$ from both sides at $1.2$), so the $C^1$ and conic-base hypotheses still hold. But $\partial_\theta\hat J_\theta(\hat x)=0$ for every $\theta\in[0.5,\ 1.2]$ and **every** direction: the critical set has length $0.7$, and the third hypothesis fails everywhere. (The construction and its numbers are in the figure's source and in the handoff `review/handoffs/W3-B.md`; it was built to break this one hypothesis, not searched.)

- **The picture.** In the direction $(1,0)$ the threshold curve is level at $\varsigma=1.35681$ over $[0.5,\ 1.2]$ and then falls to $1.32555$ at $\theta=2.5$. The start at exactly $\varsigma=1.35681$ has a whole interval of edge plants, which no sum over points can count. For any other radius, the edge plants all lie in $(1.2,\ 2.5]$.
- **The numbers in this direction.** The ray form gives $0.036045$ for the cost density; the edge integral gives only $0.023416$. The missing $0.012629$ is the ray-form share of the plants in $[0.5,\ 1.2]$, computed separately: $0.012629$.
- **Over all directions.** Ray form $f_J(h)=0.032130$, edge form $0.021086$; the missing $0.011044$ equals the share of the flat stretch, $0.011044$, to about $10^{-8}$ (the ray form's quadrature error, caused by the jump in the second derivative of $m$ at $1.2$).
:::

**Which side is right.** The ray form. It never divides by $\partial_\theta\hat J$, and it counts the flat stretch correctly: those plants have a threshold radius like any other, and the radial density there contributes to $f_J(h)$. The edge form loses them because, in the $(\theta,\varsigma)$ plane, the whole stretch projects onto one radius, a set of length zero in $\varsigma$. In the proof, Step 3 assumed that $\Theta\setminus U$ has length zero; here it contains $[0.5,\ 1.2]$, and Step 5 drops $\int_{0.5}^{1.2}G\,d\theta$. ([[tool-coarea]], what breaks when the function is flat, shows the same loss in a one-line example.) This is one more reason Theorem `stage3_radius` uses only the ray form.

### The fixed-reset case is open {#fixed-reset}

The recorded studies draw starts from a fixed-radius grid on a circle. Then the start law has no radial density, the ray form gives no gradient ([[t3-edge]], non-examples), and any smoothness of coverage has to come from the plant parameter alone. Remark `stage3_scope` says that the edge equation "then still gives the gradient". **Both auditors find this unsupported** (audit A, F4; audit B, B12), and this walkthrough presents it as open.

- **The proof above does not apply.** A fixed radius $r_0$ is not a conic base measure: the starts' law is $\mathrm{vol}_{\mathbb S}(d\hat x)$ times a point mass at $r_0$, with no $d\varsigma$ in it. Step 4 has no radius integral to substitute into, so there is nothing to convert.
- **The report's proof does not apply either.** It matched the edge integral with the ray density at $h$, and with a fixed radius there is no ray density. Its slab argument would need the continuity clause of [Edge regular], which is the conclusion (\ref{edge-regular}).
- **What a proof would face.** For a fixed start, coverage of one direction is the plant mass of $\{\theta:\hat J_\theta(\hat x)\le h/r_0^2\}$, whose ends move with the gain. Where every edge plant has $\partial_\theta J\ne0$, the implicit function theorem moves each end smoothly, and differentiating gives a sum of $\rho/|\partial_\theta J|$-weighted gradients over the edge. But a single edge plant with $\partial_\theta J=0$, a stationary perturbation, gives an infinite weight and can make coverage non-differentiable, and with a fixed radius there is no integral over $\varsigma$ to absorb it. On a finite direction grid, "almost every direction" means every direction, so one bad direction is enough.
- **Evidence, not proof.** The engine's fixed-radius edge formula matches finite differences of the exact plant-sliced coverage in the one family its tests check (`tests/engine.test.js`). That is a numerical check of one case.
- **The explicit radius is further away still.** It would need a lower bound on $|\partial_\theta J|$ near the edge and the curvature of $J$ in $\theta$, and both degenerate at stationary perturbations (Remark `stage3_scope`).

### Assumptions and where they enter {#assumptions}

- **The ray-form hypotheses** ([[t3-edge]]). Step 1 starts from the ray form; its continuity on a compact set makes every integral finite (Step 7).
- **$C^1$ in the plant.** Step 2: $\bar\varsigma$ is continuously differentiable, so $\partial_\theta J$ exists, the substitution of Step 4 is legal, and Step 6's Lipschitz bound holds. The ray form needed only continuity.
- **A continuous joint density on a conic base.** Step 1 rewrites the ray form with $\rho$, and Step 8 reassembles $\mathrm{vol}_{\mathcal X}$ from directions and radii. A fixed radius has no such base (\ref{fixed-reset}). **Continuity is needed, not only convenient** (math review M3, EP1). The edge integral reads $\rho$ only on the acceptance edge, which meets each ray in one radius and so has measure zero. A density that is merely measurable can be changed there without changing the reference law: $\rho'=\rho+\mathbf 1\{J=h\}$ is another density of the same $\mu$, the ray form is unchanged, but the edge integral grows by the edge integral of the density $1$, which is positive. So the identity holds for the version of $\rho$ that is continuous in the radius at the threshold, and fails for others; a continuous $\rho$, such as E1's, is that version. (Audit F4's replacement text allows a measurable density; that is corrected in `audit/README.md`.)
- **Null critical set.** Steps 3, 5 and 6: the plants the substitution cannot see must carry no length. A flat stretch violates it (\ref{non-example}). Isolated critical points are allowed, and E1 has them.
- **$f_J(h)>0$** (audit F2) only to divide and get $\bar g_h$; \ref{edge-form} holds without it.
- **Not used:** a slab around $h$, continuity in the level, a lower bound on $|\partial_\theta J|$, anything about training, any finite step.

### Status {#status}

- **Identity proved directly in the audit (F4); the report's version has a gap.** The report's proof is valid relative to [Edge regular], but that hypothesis cannot be checked (its continuity clause is the conclusion), fails for E1 and for $181$ of $200$ random families, and drops two hypotheses of the notes (F4 (a)–(d)). Auditor A's direct proof (F4 (e)), written out above, needs only the three checkable hypotheses. **It is a proof from the audit, not yet in the report.** It is Auditor A's argument, checked by a second agent (math review M3), who found it correct for a continuous $\rho$ and corrected the audit's claim that a measurable density suffices (EP1, \ref{assumptions}); the author has not reviewed it, and nothing here is proof-checked. For $d_\theta\ge2$ it relies on the coarea formula, stated but not proved here.
- **The notes.** Proposition E of the explicit-radius note proves the edge form conditionally on [Edge regular], whose sufficient condition is "not written out". The notes mention the one-parameter substitution only next to their numerical check, not as a proof.
- **Report text pending the author's revision** for F4 (hypotheses and proof), F10 ("over-weighted" instead of "dominate"; the scratch checks have no script) and F11 (status wording), and for the fixed-reset sentence of Remark `stage3_scope`.
- **Checked numerically.** Audit check 5 computes the edge integral literally (edge plants by root finding, weights $\rho/|\partial_\theta J|$, adaptive quadrature over the inverse-square-root singularities) and finds it equal to the ray form to $1.9\times10^{-12}$ in $12$ family-and-density combinations, including $6$ that violate [Edge regular], and per direction to $8.6\times10^{-12}$ over $36$ directions, $13$ of them with critical points. The engine's tests compare `edge()` with `coverage()` for a uniform and a Beta plant density; E1 above agrees to $2.4\times10^{-11}$. Passing checks are evidence, not a proof.
- **Literature.** The edge form resembles known sensitivity formulas for probability functions and level sets; a literature check is pending, and no novelty is claimed.

### Exercises {#exercises}

::: question
**Weights at one start.** At the E1 start $\varsigma\hat x$ with $\varsigma=1.37197$, $\hat x=(1,0)$, the edge plants have $\partial_\theta J=-4.6272$ and $1.1416$, the same density $\rho=0.26766$, and gradients $g=[2.1327\ \ 0.0672]$ and $[1.7075\ \ {-0.9142}]$. Compute the two weights, their shares, and the weighted mean gradient of this start's edge.
---
Weights: $0.26766/4.6272=0.05784$ and $0.26766/1.1416=0.23446$, which sum to $0.29230$; shares $19.8\%$ and $80.2\%$. Weighted sum: $0.05784\times[2.1327\ \ 0.0672]+0.23446\times[1.7075\ \ {-0.9142}]=[0.12336\ \ 0.00389]+[0.40034\ \ {-0.21434}]=[0.52370\ \ {-0.21045}]$. Mean: $[0.52370\ \ {-0.21045}]/0.29230=[1.7917\ \ {-0.7200}]$. It sits much closer to the insensitive plant's gradient $[1.7075\ \ {-0.9142}]$ than the plain average of the two, $[1.9201\ \ {-0.4235}]$, does.
:::

::: question
**Counting edge plants.** In the E1 direction $\hat x=(1,0)$, the threshold radius is $1.33744$ at $\theta=0.5$, has a single maximum $1.38825$ at $\theta=0.70802$, and decreases to $1.30540$ at $\theta=2.5$. How many edge plants do the starts at $\varsigma=1.30$, $1.32$, $1.36$ and $1.40$ have, and for which plants is each start accepted?
---
$\varsigma=1.30$: below the whole curve, accepted for every plant, edge empty. $\varsigma=1.32$: between $1.30540$ and $1.33744$, so the line crosses only the falling branch, once, at a heavy plant (the engine gives $\theta^\ast=2.0159$); the start is accepted for $\theta<2.0159$ and rejected above. $\varsigma=1.36$: between $1.33744$ and $1.38825$, two crossings, one on each side of the maximum (engine: $0.5338$ and $1.1536$); accepted only for plants between them. $\varsigma=1.40$: above the maximum, rejected for every plant, edge empty.
:::

::: question
**From the threshold radius to the cost.** Starting from $\bar\varsigma=h^{1/2}\hat J_\theta^{-1/2}$, show that at an edge point of the start $\varsigma\hat x$, $1/|\bar\varsigma'(\theta^\ast)|=2h/(\varsigma\,|\partial_\theta J|)$. Then show that $G=\rho\,\bar\varsigma^{\,k+1}/(2h)$ gives $G/|\bar\varsigma'|=\varsigma^k\rho/|\partial_\theta J|$.
---
Chain rule: $\bar\varsigma'=-\tfrac12h^{1/2}\hat J^{-3/2}\partial_\theta\hat J=-\bar\varsigma^3\partial_\theta\hat J/(2h)$, using $\hat J^{-3/2}=\bar\varsigma^3h^{-3/2}$. At the edge point $\bar\varsigma=\varsigma$ and $\partial_\theta J=\varsigma^2\partial_\theta\hat J$, so $|\bar\varsigma'|=\varsigma^3|\partial_\theta\hat J|/(2h)=\varsigma|\partial_\theta J|/(2h)$, and $1/|\bar\varsigma'|=2h/(\varsigma|\partial_\theta J|)$. Then $G/|\bar\varsigma'|=\frac{\rho\,\varsigma^{k+1}}{2h}\cdot\frac{2h}{\varsigma\,|\partial_\theta J|}=\varsigma^k\rho/|\partial_\theta J|$.
:::

::: question
**E1 against [Edge regular].** Explain, using the direction $(1,0)$, why E1 violates the gradient clause of the report's [Edge regular] but satisfies the null-critical-set hypothesis.
---
In the direction $(1,0)$, $\hat J_\theta(\hat x)$ has an interior minimum at $\theta=0.70802$, so $\partial_\theta\hat J=0$ there. The threshold start of that plant, at radius $\bar\varsigma=1.38825$, has cost exactly $h$, so it lies in every slab $\{|J-h|<\eta\}$, and there $\nabla_\theta J=\bar\varsigma^2\partial_\theta\hat J=0$: the clause fails. This happens in $120$ of the $128$ quadrature directions. The null-critical-set hypothesis asks only that the plants with $\partial_\theta\hat J=0$ form a set of length zero, and here that set is the single plant $0.70802$, so it holds.
:::

::: question
**The flat stretch.** In the flat-stretch family, the ray form gives $f_J(h)=0.032130$ and the edge form $0.021086$. What fraction of the plant mass lies in the flat stretch $[0.5,\ 1.2]$, and what fraction of the ray-form cost density comes from it? Why does the ray form still count those plants?
---
The plant law is uniform on $[0.5,\ 2.5]$, so the stretch holds $0.7/2=35\%$ of the plants. The missing density is $0.032130-0.021086=0.011044$, which is $34.4\%$ of $0.032130$: those plants contribute a little less than their share, because their threshold radii differ from the others'. The ray form counts them because it integrates over plants at their own threshold radius and never divides by $\partial_\theta\hat J$; a flat stretch is just a set of plants whose threshold radii happen to be equal.
:::

::: question
**Why the fixed reset is different.** With a fixed start radius $r_0$, write the measure on starts in the form $\mathrm{vol}_{\mathbb S}(d\hat x)\times(\text{something in }\varsigma)$. Which step of the proof fails, and what extra condition would a direct argument need?
---
The starts' law is $\mathrm{vol}_{\mathbb S}(d\hat x)$ times a point mass at $\varsigma=r_0$: there is no density $\varsigma^k\,d\varsigma$ in the radius. Step 4 substitutes $\varsigma=\bar\varsigma(\theta)$ inside an integral over $\varsigma$, and here there is none, so the proof has nothing to work with. A direct argument would move the ends of each plant interval $\{\theta:\hat J_\theta(\hat x)\le h/r_0^2\}$ by the implicit function theorem, which needs $\partial_\theta J\ne0$ at every edge plant of every direction with positive mass: no stationary perturbation on the edge. Without it, a weight is infinite and nothing integrates it away.
:::

### Where it is used {#uses}

- [[t3-edge]]: the regrouping that gives the theorem its name, "coverage moves only at the robustness edge".
- [[t3-band]]: band selection by cost carries the same weighting, $1/|\partial_\theta J|$, as the edge form (\ref{interpretation}).
- [[t3-limits]]: the fixed-reset case is open; the recorded studies fall under it.
- Not used by [[t3-radius]] or [[t3-structural]], which need only the ray form.

## Card

### Statement {#statement}

Under the ray-form hypotheses of Theorem `stage3_edge`, plus: $A,B$ continuously differentiable in $\theta\in\Theta\subset\mathbb R^{d_\theta}$; a continuous joint density $\rho$ with respect to $d\theta\,\mathrm{vol}_{\mathcal X}(dx)$ with a conic base $\mathrm{vol}_{\mathcal X}=\mathrm{vol}_{\mathbb S}(d\hat x)\,\varsigma^k\,d\varsigma$ independent of $\theta$; and, for almost every direction, a critical set $\{\theta:\nabla_\theta\hat J_\theta(\hat x)=0\}$ of volume zero. Then

$$-\nabla C(K)=\int\mathrm{vol}_{\mathcal X}(dx)\int_{\Gamma_x(h)}g\,\frac{\rho}{\|\nabla_\theta J\|}\,d\mathcal H^{d_\theta-1},$$

which is $f_J(h)\,\bar g_h$ when $f_J(h)>0$; $f_J(h)$ is the same with $g\to1$, where $\Gamma_x(h)=\{\theta:J_K(\theta,x)=h\}$ is the robustness edge of the start $x$. For $d_\theta=1$ the inner integral is a finite sum over edge plants with weights $\rho/|\partial_\theta J|$. Proof from the audit (F4), not yet in the report; it replaces the report's [Edge regular].

### Intuition and example {#intuition}

- Per direction, the threshold curve $\varsigma=\bar\varsigma(\theta)$ is read by plant (ray form) or by start (edge form); the substitution $\varsigma=\bar\varsigma(\theta)$ converts one into the other.
- $|\bar\varsigma'|=\varsigma|\partial_\theta J|/(2h)$ at an edge point, so the weight is $\rho/|\partial_\theta J|$: a cost window $d\tau$ is a plant window $d\tau/|\partial_\theta J|$. Insensitive plants count more; band selection by cost weights them the same way.
- E1, $\hat x=(1,0)$, $\varsigma=1.37197$: edge plants $0.56387$ and $0.99310$, slopes $-4.627$ and $1.142$, weights $0.0578$ and $0.2345$ ($80\%$ on the insensitive plant). Edge and ray forms agree to $5\times10^{-13}$ in this direction and $2.4\times10^{-11}$ overall.
- A flat stretch of plants (constant cost on $[0.5,\ 1.2]$) is invisible to the edge form, which then misses $0.011044$ of $f_J(h)=0.032130$.

### Assumptions and domain {#assumptions}

- Ray-form hypotheses; $C^1$ in $\theta$; continuous joint density on a conic base; null critical set in almost every direction.
- Continuity of $\rho$ is needed: the edge integral reads $\rho$ on a set of measure zero, and $\rho+\mathbf 1\{J=h\}$, a density of the same law, would break the identity (M3, EP1).
- Not needed: a slab, continuity in the level, a lower bound on $|\partial_\theta J|$. Stationary plants are allowed if they form a set of length zero, isolated or not.
- Fails when the critical plants have positive length, for example on a flat stretch. The fixed-radius case is not covered and is open.
- An interpretation only: [[t3-radius]] and [[t3-structural]] use the ray form.

### Proof sketch {#proof}

1. Rewrite the ray form with $\rho$: $-\nabla C=\int\mathrm{vol}_{\mathbb S}(d\hat x)\int\rho\,\bar\varsigma^{k+3}\hat g/(2h)\,d\theta$.
2. Fix a direction; cut $\Theta$ into countably many intervals where $\bar\varsigma$ is strictly monotone; the rest has length zero.
3. Substitute $\varsigma=\bar\varsigma(\theta)$ on each; add with Tonelli; for almost every $\varsigma$ the roots are exactly the robustness edge, finitely many.
4. $|\bar\varsigma'|=\varsigma|\partial_\theta J|/(2h)$ turns the integrand into $\varsigma^k\rho\,g/|\partial_\theta J|$; integrate over directions. For $d_\theta\ge2$ use the coarea formula (stated, not proved).

Status: identity proved directly in the audit (F4); checked by a second agent (M3), correct for a continuous $\rho$ (the audit's "measurable" corrected, EP1); not reviewed by the author; the report's version has a gap ([Edge regular]); report text pending the author's revision (F4, F10, F11); checked numerically (audit check 5, engine tests, E1). Source review pending.

### Where it is used {#uses}

[[t3-edge]] (the name "robustness edge"), [[t3-band]] (selection by cost has the same weighting), [[t3-limits]] (the open fixed-reset case). Not used by [[t3-radius]] or [[t3-structural]].
