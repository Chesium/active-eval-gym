+++
summary = "One update trains the parent gain on a frozen law over a finite grid of conditions. The background arm uses the background law; the targeted arm mixes in the band law, the background law conditioned on the conditions whose cost is within w of the threshold. Each arm steps along the steepest descent of its own training objective, linearity ties the two directions together, and the arms are compared at equal step length because a guard-limited move depends only on the direction."
prereqs = ["t3-acceptance", "tool-probability", "tool-matrix-gradient"]
time = "discrete"
sources = [
  { text = "Stage 2 report draft: the evaluation-guided training law (condition grid, background law, target law, mixture, boundary band, frozen finite-sum objective and its steepest-descent direction)", kind = "personal note", locator = "02_problem_formulation.tex, Definition stage2_training_law (sha256 45851d96)", review = "pending" },
  { text = "Stage 2 report draft: the counterexample in which a guarded descent step loses coverage (E4), and its proof", kind = "personal note", locator = "02_problem_formulation.tex, Proposition stage2_counterexample (sha256 45851d96); 05_theoretical_results.tex, proof of Proposition stage2_counterexample (sha256 e2b6f9b5)", review = "pending" },
  { text = "Why the arms are compared at equal length: guard-limited updates depend only on direction", kind = "personal note", locator = "05_theoretical_results.tex, Proposition stage3_direction and its proof (sha256 e2b6f9b5); 05b_stage3_boundary_targeting.tex, paragraph 'Notation for one update' and Remark stage3_scope, 'Unequal lengths' (sha256 22ac7cc1)", review = "pending" },
  { text = "Theorem-chain note: the laws q_0, q_B, q_1 and T1 (COV-MIX); Q&A on what the mixture weight does and why it is kept below 1", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, notation table and §3, T1 (sha256 e6920e03); discussions/q_and_a.md, 'What does the mixture weight λ do …?' (sha256 548640be)", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): the band and the objective for a general training law, with the moment condition E‖x‖² < ∞ (F3); the sign of the M_λ gloss (F1)", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.2, F1, F3, traps T1, T14", review = "pending" },
  { text = "The running example E1 and its declared selection", kind = "personal note", locator = "atlas-overlay/examples/pinned.json (candidate 92, criteria C1–C4; E1c candidate 1534, criteria C1–C5, stage 2) and lab/API.md, Examples", review = "pending" },
]
+++

## Textbook

### The question {#question}

Stage 2 trains a gain by one guarded descent step on a frozen training objective, and it guarantees that the step keeps every plant stable. It does **not** guarantee that the step raises coverage, and Proposition `stage2_counterexample` shows a step that is safe, lowers its training objective, and still halves coverage (\ref{motivation}). Stage 3 asks whether choosing the training law more cleverly helps: **if training leans toward the conditions near the acceptance threshold, does one step raise coverage more than a step trained on the plain background law?**

Before that question can be answered, its two sides need exact definitions. This station supplies them:

- the **training grid** and the **background law** $q_{\rm base}$;
- the **band** $\mathcal B$, frozen at the parent gain;
- the **band law** $q_{\rm tar}$, a conditioned law, and its mean gradient $b$;
- the **mixture** $q$ and the **training objective** $F_q$;
- the two **arms**, the descent directions $D_0$ and $D_1$, and the relation $D_1=(1-\lambda)D_0-\lambda b$;
- the reason the arms are compared at **equal step length**.

After this station you should be able to compute $q_{\rm tar}$, $q$, $b$, $D_0$ and $D_1$ on the running example E1 from the training costs and gradients, and explain why comparing steps of different lengths would be unfair.

**What is assumed.** Conditions, costs and the parent gain $K$ ([[t3-setting]]); acceptance, the threshold $h$ and coverage $C(K)$ ([[t3-acceptance]]); conditioning and mixtures of laws ([[tool-probability]]); gradients with respect to a matrix, steepest descent and linearity ([[tool-matrix-gradient]]). Inner products and lengths of gain-shaped matrices are **Frobenius**: $\langle X,Y\rangle=\sum_{ij}X_{ij}Y_{ij}$ and $\|X\|=\sqrt{\langle X,X\rangle}$ ([[tool-arrows]]). In E1 the gain is a row $K=[k_1\ \ k_2]$, so every gain-shaped object is an arrow in the plane and the Frobenius product is the ordinary dot product.

### Why a second training law: the Stage 2 counterexample {#motivation}

Proposition `stage2_counterexample` (the walkthrough's E4) is small enough to compute by hand. Two scalar plants $x^+=\theta x+u$ with $\theta\in\{0,1\}$ share the start $x=1$, the stage cost is $x^2$ ($Q=1$, $R=0$), $H=2$, and the gain is a single number $K$ with $u=-Kx$. The closed loop is $x^+=(\theta-K)x$, so the two-step cost is
$$J_K(\theta)=1+(\theta-K)^2 ,\qquad g(\theta)=\frac{dJ}{dK}=-2(\theta-K).$$
At the parent $K=\tfrac12$ both costs equal $1.25$, which is the threshold $h=\tfrac54$: coverage is $C=1$, with both conditions exactly on the threshold. Their gradients are $g(0)=+1$ and $g(1)=-1$: raising $K$ helps the plant $\theta=1$ and hurts the plant $\theta=0$ by the same amount.

- **Background.** With equal weights, the mean gradient is $\tfrac12(1)+\tfrac12(-1)=0$. The background direction is $0$: there is nothing to descend.
- **A target.** The counterexample picks the point mass on the plant $\theta=1$ as its target law and mixes it in with weight $\tfrac12$. The training weights become $\tfrac14$ and $\tfrac34$, the objective $F_q(K)=\tfrac14J_K(0)+\tfrac34J_K(1)$ has gradient $\tfrac14(1)+\tfrac34(-1)=-\tfrac12$, and the descent direction is $+\tfrac12$.
- **The step.** Stage 2 first tries a declared initial step size, here $\tfrac25$, and shrinks it only if the guard or a sufficient-decrease test (the Armijo test: the objective must fall by at least a fixed fraction of what its slope predicts) fails. With $\tfrac25$ the gain moves to $K^+=\tfrac12+\tfrac25\cdot\tfrac12=\tfrac7{10}$. The training objective falls, from $1.25$ to $\tfrac14(1.49)+\tfrac34(1.09)=1.19$. The Stage 2 guard passes: the smallest certified margin drops from $0.75$ to $0.51$, inside its budget (the report gives the full check).
- **Coverage.** The new costs are $1+(0-0.7)^2=1.49>h$ and $1+(1-0.7)^2=1.09\le h$. Coverage falls from $1$ to $\tfrac12$.

(Engine `examples.stage2Counterexample()` and `arms()`: costs $1.25$, gradients $\pm1$, weights $(0.25,\ 0.75)$, direction $0.5$; `cost()` at $K^+$: $1.49$ and $1.09$.)

**What the example teaches.** A step can be safe and lower its training objective while losing coverage: the training objective is not coverage. What decided coverage here was what the step did to the conditions **at the threshold**. One was pushed out, one was pulled in, and the losing one was not in the training law's favor. This suggests training on the conditions near the threshold, but E4 also warns that "near the threshold" is not automatically enough: its target sat exactly on the threshold and still lost. Two features of E4 are special, and Stage 3 removes both:

- E4's target is a **hand-picked point mass**. The band law defined below would weigh both threshold conditions equally, give mean gradient $0$, and produce no step at all.
- E4 has a **scalar gain**, so every direction is $+1$ or $-1$: a training law can only choose the sign of the step. With a gain plane, as in E1, mixing training laws can **turn** the step ([[t3-turn]]).

The same danger appears in Stage 3 in a milder form. In the conflict variant E1c, the background step itself loses coverage at first order: its coverage rate is $\dot c_0=-0.0911$, while the targeted step's is $\dot c_1=+0.0865$ ([[t3-edge]] defines these rates, and [[t3-rate]] compares them). Descending the mean cost of all training conditions pushes the threshold conditions, on average, the wrong way: the bulk of the training law opposes the threshold. E1c is a **chosen illustration**: it is one of $3$ of the $1{,}536$ searched candidates ($0.2\%$) that meet all five selection criteria, and it was found only after the search was amended with a $25$ times larger scan cap (`examples/pinned.json`; [[t3-limits]]).

### The training grid and the background law {#grid}

::: definition {#def-grid} Training grid and background law
A **training grid** is a finite set $\mathcal Z$ of conditions $z=(\theta,x)$. A **background law** $q_{\rm base}$ gives each grid condition a weight $q_{\rm base}(z)>0$, with total weight $1$.
:::

Training sees only the grid. Coverage is measured under the reference law $\mu$ of [[t3-acceptance]], which in E1 is continuous. The two are different laws, and keeping them apart is half of Stage 3.

**E1's grid** has $54$ conditions, all combinations of:

- three masses $\theta\in\{0.5,\ 1.5,\ 2.5\}$: the two ends and the middle of the plant range $[0.5,2.5]$;
- six start directions at $0^\circ,30^\circ,\dots,150^\circ$. The other half of the circle would add nothing: the cost $J(\theta,x)=x^\top P_Hx$ and its gradient do not change when $x$ is replaced by $-x$, so the start at $180^\circ+\alpha$ duplicates the start at $\alpha$;
- three radii $0.7585$, $1.177$ and $1.665$: the quartiles of the Rayleigh radius of a Gaussian start, so that a quarter, a half and three quarters of the reference starts are shorter ([[tool-probability]]).

$q_{\rm base}$ is uniform: each condition weighs $1/54=0.018519$. At the parent gain $K_{\rm E1}=[2.3689\ \ 3.0373]$ and threshold $h=10.161$, $41$ of the $54$ grid conditions are accepted, so the coverage **of the grid law** is $41/54=0.7593$, while the reference coverage is $C(K_{\rm E1})=0.7000$. Training and evaluation already disagree about how well the parent does.

### The band, frozen at the parent {#band}

::: definition {#def-band} Band
Fix the parent gain $K$, the threshold $h$ and a **band half-width** $w>0$. The **band** is the set of grid conditions whose cost at the parent is within $w$ of the threshold:
$$\mathcal B=\{z\in\mathcal Z:\ |J_K(z)-h|\le w\} .$$
It is computed once, at $K$, and then **frozen**: later gains $\widetilde K$ do not change which conditions belong to it.
:::

The band is a neighborhood of the acceptance edge of [[t3-acceptance]], measured in **cost**. It is not a neighborhood in $\theta$ or in $x$: two band members can be far apart as conditions, as long as their costs are close to $h$.

**E1's band.** The declared search fixed $w=0.1\,h=1.016$, so the band is the cost window $[9.145,\ 11.177]$. It holds $6$ of the $54$ conditions:

- $\theta=0.5$, direction $150^\circ$, radius $1.665$: cost $9.506$;
- $\theta=1.5$, direction $150^\circ$, radius $1.665$: cost $10.006$;
- $\theta=2.5$, direction $30^\circ$, radius $1.177$: cost $10.786$;
- $\theta=2.5$, direction $60^\circ$, radius $1.177$: cost $10.201$;
- $\theta=2.5$, direction $120^\circ$, radius $1.665$: cost $9.155$;
- $\theta=2.5$, direction $150^\circ$, radius $1.665$: cost $10.324$.

Four of the six come from the heavy cart $\theta=2.5$. It responds weakly to the gain, so its costs run highest: $7$ of its $18$ grid conditions are rejected, against $3$ for each lighter cart. None of the shortest starts (radius $0.7585$) is in the band, because their costs are all far below $h$. So $q_{\rm base}(\mathcal B)=6/54=1/9$.

**A finite grid can have an empty band.** The grid cost closest to $h$ is $10.201$, at distance $0.040$. For $w<0.040$ no grid condition is in the band. Then the band law below is undefined; the engine reports an empty band and trains on $q_{\rm base}$ alone.

**For a continuous training law** (audit F3) the same formula defines a region of condition space, $\mathcal B=\{z:|J_K(z)-h|\le w\}$: for each plant, the ring of starts between the ellipses $J=h-w$ and $J=h+w$. [[t3-band]] (ii) trains on the reference law itself and uses this version. Training on a continuous law also needs $\mathbb E\|x\|^2<\infty$, for the reason given in \ref{arms}.

::: figure {#fig-band-grid}
{{band-grid}}
E1's training grid at the parent gain. **Top:** the start planes of the three training plants. The solid curve is the acceptance ellipse $J=h$; the shaded ring between $J=h-w$ and $J=h+w$ is the band. Each dot is a training start: band members are filled with the band color, the other accepted starts gray, the other rejected starts hollow. The area of a dot is proportional to its weight under the chosen law, except that a very light dot is drawn at a small minimum size so that it stays visible (under the mixture this happens only for $\lambda$ above about $0.92$); under $q_{\rm tar}$ the conditions outside the band weigh $0$ and are drawn dashed. In each start plane the horizontal axis is the position $x_1$ and the vertical axis the velocity $x_2$. **Bottom:** the $54$ training costs on one axis, one row per plant, with the band shaded. Slide $w$ to watch conditions enter and leave the band ($w/h=0.100$ is E1's choice), and $\lambda$ to watch the mixture move weight onto the band. Every number comes from the engine (`arms()`).
:::

### The band law: conditioning on the band {#band-law}

::: definition {#def-band-law} Band law and band mean gradient
If $q_{\rm base}(\mathcal B)>0$, the **band law** is the background law conditioned on the band,
$$q_{\rm tar}(z)=q_{\rm base}(z\mid\mathcal B)=\begin{cases}q_{\rm base}(z)/q_{\rm base}(\mathcal B), & z\in\mathcal B,\\ 0, & z\notin\mathcal B,\end{cases}$$
and the **band mean gradient** is the average cost gradient under it,
$$b=\mathbb E_{q_{\rm tar}}[g_z]=\frac{1}{q_{\rm base}(\mathcal B)}\sum_{z\in\mathcal B}q_{\rm base}(z)\,g_z ,\qquad g_z=\nabla_KJ_K(z).$$
:::

This is conditioning as in [[tool-probability]]: discard the weight outside the band and rescale what is left so that it again totals $1$. In E1 every band member gets weight $(1/54)/(1/9)=1/6$, and $b$ is the plain mean of six gradients. From the engine (`arms()`, rounded to five decimals):

- $\theta=0.5$, $150^\circ$: $g=[1.35682\ \ {-0.69016}]$;
- $\theta=1.5$, $150^\circ$: $g=[1.49727\ \ {-1.19220}]$;
- $\theta=2.5$, $30^\circ$: $g=[1.24696\ \ {-0.22639}]$;
- $\theta=2.5$, $60^\circ$: $g=[0.82297\ \ {-0.15225}]$;
- $\theta=2.5$, $120^\circ$: $g=[0.65171\ \ {-0.88218}]$;
- $\theta=2.5$, $150^\circ$: $g=[1.49970\ \ {-1.03047}]$.

The first entries add up to $7.07543$ and the second to $-4.17365$, so
$$b=\tfrac16\,[7.07543\ \ {-4.17365}]=[1.1792\ \ {-0.6956}],\qquad\|b\|=1.3691 .$$
Each $g_z$ points the way that **raises** that condition's cost fastest, so $-b$ is the direction that lowers the band's mean cost fastest: the band's own steepest-descent direction. Note what $b$ is: the mean of the band members' gradients, not the gradient of some "average band condition".

### The mixture and the training objective {#mixture}

::: definition {#def-mixture} Mixture and training objective
For a **mixture weight** $0<\lambda<1$, the training law of the targeted arm is
$$q=(1-\lambda)\,q_{\rm base}+\lambda\,q_{\rm tar} .$$
For any law $\pi$ on the grid, frozen at the parent, the **training objective** is the $\pi$-weighted cost at a gain $\widetilde K$:
$$F_\pi(\widetilde K)=\sum_{z\in\mathcal Z}\pi(z)\,J_{\widetilde K}(z) .$$
:::

The weights of $\pi$ are numbers fixed at the parent. When the gain changes, the costs change and the weights do not.

**E1, $\lambda=0.75$.** Each band member weighs $(1-\lambda)\tfrac1{54}+\lambda\tfrac16=0.00463+0.125=0.12963$, and each other condition weighs $0.25\cdot\tfrac1{54}=0.00463$. The six band members carry $6\times0.12963=0.7778$ of the total weight, which is $(1-\lambda)\,q_{\rm base}(\mathcal B)+\lambda=0.25\cdot\tfrac19+0.75$. Every condition keeps a positive weight, because $\lambda<1$. The three objectives at the parent are

- $F_{q_{\rm base}}(K)=7.378$, the mean cost of the whole grid;
- $F_{q_{\rm tar}}(K)=9.996$, the band's mean cost, close to $h$ as it should be;
- $F_q(K)=9.342=0.25\times7.378+0.75\times9.996$.

**Why keep $\lambda<1$?** The first-order theory does not ask for background weight: the band rate of [[t3-turn]] never decreases as $\lambda$ grows (wherever the mixed direction $D_\lambda=(1-\lambda)D_0-\lambda b$ is nonzero; audit F5), so to first order the band is served best by $\lambda$ close to $1$. The background is kept for reasons outside first order, stated as design choices in the notes: a finite step can lose conditions the band ignores; a band can hold very few conditions; Stage 2's training law requires positive weight everywhere, and an empty band falls back to the background.

### The two arms {#arms}

Each arm takes one steepest-descent step of its own training objective from the same parent gain.

::: definition {#def-arms} The two arms
The **background direction** and the **targeted direction** are
$$D_0=-\nabla F_{q_{\rm base}}(K)=-\mathbb E_{q_{\rm base}}[g_z],\qquad D_1=-\nabla F_q(K)=-\mathbb E_q[g_z],$$
assumed nonzero, with unit directions $\hat D_i=D_i/\|D_i\|$. For a common step length $s>0$, the arms move to the gains $K+s\hat D_0$ and $K+s\hat D_1$.
:::

**Why "steepest descent".** For a unit direction $V$, the objective changes at the rate $\langle\nabla F,V\rangle$ per unit step ([[tool-matrix-gradient]]). By Cauchy–Schwarz this rate is smallest, that is, the decrease is largest, exactly when $V=-\nabla F/\|\nabla F\|$. So $\hat D_0$ is the unit direction that lowers the grid's mean cost fastest, and $\hat D_1$ the one that lowers the mixed objective fastest. Likewise $-b/\|b\|$ lowers the band's mean cost fastest.

**The gradient of a frozen average is the average of the gradients.** $F_\pi$ is a finite sum with fixed weights, so the linearity theorem of [[tool-matrix-gradient]] gives $\nabla F_\pi(K)=\sum_z\pi(z)\,g_z=\mathbb E_\pi[g_z]$. That is the second equality in each definition. If the weights moved with the gain, as they would if the band were recomputed at every $\widetilde K$, the product rule would add a term, and $D_1$ would no longer be the mean of anything.

**Linearity ties the arms together.** The mixture's objective is the same mixture of objectives, at every gain:
$$F_q(\widetilde K)=(1-\lambda)\,F_{q_{\rm base}}(\widetilde K)+\lambda\,F_{q_{\rm tar}}(\widetilde K).$$
Take $-\nabla$ at $K$, using linearity once more and $\nabla F_{q_{\rm tar}}(K)=b$:
$$D_1=(1-\lambda)\,D_0-\lambda\,b=(1-\lambda)\,D_0+\lambda\,(-b). \label{mix}$$
So $D_1$ is a weighted average of the background direction $D_0$ and the band's descent direction $-b$: its tip lies on the segment between their tips, at the fraction $\lambda$ of the way from $D_0$. [[t3-turn]] builds Lemma `stage3_turn` on this one relation.

**E1.** The engine gives $D_0=[-0.9313\ \ {-0.5677}]$, with $\|D_0\|=1.0907$. With $\lambda=0.75$,
$$\begin{aligned}D_1&=0.25\,[-0.9313\ \ {-0.5677}]+0.75\,[-1.1792\ \ 0.6956]\\&=[-0.2328\ \ {-0.1419}]+[-0.8844\ \ 0.5217]\\&=[-1.1172\ \ 0.3798],\end{aligned}$$
with $\|D_1\|=1.1800$. A centered finite difference of $F_q$ itself (step $10^{-6}$ in each entry of $K$, engine `cost()`) gives $-\nabla F_q(K)=[-1.11725\ \ 0.37979]$: the same. The unit directions are $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$, $50.1^\circ$ apart. The background step and the band disagree about the second entry of the gain: $D_0$ lowers $k_2$, $-b$ raises it.

::: figure {#fig-arms}
{{turn-mixer intro}}
The gain plane of one update, centered on the parent gain; the axes $\Delta K_{11}$ and $\Delta K_{12}$ are the changes of $k_1$ and $k_2$. Thin gray arrows are the descent arrows $-g_z$ of the $54$ training conditions and orange arrows those of the band; arrows longer than the frame are cut at its edge and drawn dashed. The gray arrow is $D_0$, the thick orange arrow is $-b$, and the green arrow $D_\lambda=(1-\lambda)D_0-\lambda b$ is the targeted direction for the weight on the slider ($D_1$ at E1's $\lambda=0.75$): its tip slides along the dotted segment from $D_0$ to $-b$ as $\lambda$ moves, which is \ref{mix}. The family buttons switch to other examples. **E1c** is a chosen illustration: one of $3$ of the $1{,}536$ searched candidates ($0.2\%$) that meet all five selection criteria, found only after the search was amended. **E5** has collinear gradients ([[t3-turn]]). [[t3-turn]] adds the unit circle, the turn and the readout.
:::

**A continuous training law** (audit F3). If $q_{\rm base}$ is a law on all of condition space, $F_\pi$ is an integral, and moving $\nabla$ inside it needs a reason. Two bounds do it, both from compactness of the plant set ([[tool-compactness]]).

- *From below.* $P_H(K,\theta)\succeq\ell I$ for some $\ell>0$ and every plant, so $J\ge\ell\|x\|^2$, and $F_\pi$ can be finite only when $\mathbb E_\pi\|x\|^2<\infty$. In E1, $P_H\succeq Q=I$, so $\ell=1$ works.
- *From above.* For gains near $K$, $P_H$ and its derivatives in the gain entries are bounded over the plant set, so $J$ and every entry of $g_z$ are at most a constant times $\|x\|^2$, and so is every difference quotient of $J$ in the gain. With $\mathbb E_\pi\|x\|^2<\infty$, a constant times $\|x\|^2$ is a dominating function with a finite average, and dominated convergence ([[tool-integrals]]) moves the derivative inside: $D_0=-\mathbb E_{q_{\rm base}}[g_z]$ again.

On a finite grid nothing is needed. The band mean $b$ itself never needs the moment condition, because the band is bounded in $x$: a band condition has $\ell\|x\|^2\le J\le h+w$ (in E1, $\|x\|^2\le h+w$).

### Why the arms are compared at equal step length {#equal-length}

**A longer step changes more.** To first order, a step of length $s$ along a unit direction $V$ changes coverage by $s$ times its rate $\dot c(V)$. In E1 the rates of the two arms are $\dot c_0=0.0264$ and $\dot c_1=0.0376$ ([[t3-edge]]), a ratio of $1.42$. A background step $1.42$ times longer than the targeted step would match it to first order, and a still longer one would beat it. Comparing steps of different lengths would measure the lengths, not the directions. So Stage 3 asks the narrower question: **at a common length $s$**, which **direction** raises coverage more?

**Why this is the comparison Stage 2's update actually makes.** In Stage 2 the step size is limited by the guard $\mathcal G$, the set of admissible gain changes around the parent ([[t3-acceptance]], §three boundaries). Write $s^\ast(D)=\max\{s\ge0:\ sD\in\mathcal G\}$ for the step capacity along $D$.

::: theorem {#prop-direction} A guard-limited move depends only on the direction (Proposition `stage3_direction`, recalled)
Fix the parent gain $K$ and a certificate $\cert{P}$ whose retained margins $\eta_\theta$ are all positive, and let $\mathcal G$ be the guard built from them ([[t3-acceptance]]). For every $D\ne0$, the step capacity $s^\ast(D)$ is finite and positive, and $\{s\ge0:\ sD\in\mathcal G\}=[0,s^\ast(D)]$. Moreover, for every $\alpha>0$, $s^\ast(\alpha D)\,\alpha D=s^\ast(D)\,D$.
:::

::: proof
$\mathcal G$ is defined by conditions on the gain change $\Delta K$ alone: $\|\Delta K\|_2\le\kappa$, and each plant's margin consumption at most its budget. Along the ray $s\mapsto sD$ the norm and every margin consumption are continuous and nondecreasing in $s\ge0$ and vanish at $s=0$, where every budget is positive; and $s\|D\|_2$ exceeds $\kappa$ for large $s$. So the ray meets $\mathcal G$ in a closed interval $[0,s^\ast(D)]$ with $0<s^\ast(D)<\infty$ (the report's proof). The gain change $s\,\alpha D$ is in $\mathcal G$ exactly when $s\alpha\le s^\ast(D)$. So $s^\ast(\alpha D)=s^\ast(D)/\alpha$: doubling $D$ halves the capacity, and the full-capacity move $s^\ast(D)\,D$ does not change.
:::

So when the guard sets the step, the actual move depends on $D$ only through $\hat D$, and two arms whose directions differ only in length make the same move. A training law can change the update only by **turning** the direction. That is why Stage 3 studies unit directions. In E1 the guard is a disk of radius $0.0463$ around the parent (one input, $m=1$; [[t3-acceptance]]), so both full-capacity moves have exactly that length: equal length is what the guarded update does. When the gain has several inputs, the guard is not a disk, and the two full-capacity moves can have different lengths; Stage 3 then compares at equal length by choice, and Remark `stage3_scope` shows that unequal lengths can overturn the comparison. The report also notes that when the initial step size or the Armijo test (\ref{motivation}) sets the step instead of the guard, the length of $D$ can matter; Stage 3 leaves that case aside.

**E1 at the guard's length $s=0.0463$** (engine `cost()` and `coverage()` at $K+s\hat D_i$):

- the band's mean cost falls by $0.0294$ along $\hat D_0$ and by $0.0605$ along $\hat D_1$;
- the grid's mean cost falls by $0.0494$ along $\hat D_0$ and by $0.0314$ along $\hat D_1$;
- the reference coverage rises by $0.00121$ along $\hat D_0$ and by $0.00170$ along $\hat D_1$.

Each arm wins on its own objective; that is what steepest descent means. Coverage, which neither arm trains on, is the referee, and here it favors the targeted arm. Whether it must, and for which $s$, is what the rest of the chain decides.

### What comes next {#next}

The two arms are now fixed. The chain compares them in three currencies:

- **the band's mean cost**, per unit step: [[t3-turn]] shows that the targeted direction always lowers it at least as fast, by an exact amount;
- **coverage, to first order**: [[t3-edge]] shows that coverage moves only through the threshold mean $\bar g_h$, [[t3-band]] relates the band mean $b$ to it, and [[t3-rate]] combines them;
- **coverage after a finite step**: [[t3-intervals]] and [[t3-radius]].

### Assumptions and choices {#assumptions}

- **Frozen laws.** The band and all weights are fixed at the parent. Every gradient above differentiates the costs with the weights held fixed.
- **$q_{\rm base}(\mathcal B)>0$.** Otherwise $q_{\rm tar}$ and $b$ are undefined (an empty band).
- **$0<\lambda<1$.** $\lambda>0$ so that the band enters at all, and $\lambda<1$ so that every condition keeps weight.
- **$D_0\ne0$ and $D_1\ne0$.** The unit directions must exist. E4 violates this: its background direction is $0$.
- **A finite grid, or $\mathbb E\|x\|^2<\infty$** for a continuous training law (audit F3).
- **Equal step length** is the comparison Stage 3 makes, justified when the guard sets the step (Proposition `stage3_direction`); unequal lengths are outside its claims.

### How E1 was chosen {#selection}

E1 is a **chosen illustration**, not a typical family: it is one of the $17$ of $1{,}536$ searched candidates ($1.1\%$) that meet four display criteria, among them a turn of at least $15^\circ$ between the two arms ($9.1\%$ of candidates have one). The grid, $w=0.1\,h$ and $\lambda=0.75$ were fixed by the declared search; $\lambda=0.75$ is one of the two mixture weights on its grid ($0.5$ and $0.75$). [[t3-setting]] gives the full record. Nothing in this station's definitions depends on the choice; the size of E1's turn does.

### The dictionary {#dictionary}

Each line reads walkthrough · report · notes.

- Training grid, background law: $\mathcal Z$, $q_{\rm base}$ · $\mathcal Z$, $q_{\rm base}$ · $q_0$.
- Band: $\mathcal B$ · $\mathcal B_K(w)$ (grid), $\mathcal B$ (Lemma `stage3_band`) · $\mathfrak B$.
- Band half-width: $w$ · $w$ (the report also writes $w$ for a threshold weight, which this walkthrough calls $\omega$) · $w$.
- Band law, mixture: $q_{\rm tar}$, $q$ · $q_{\rm tar}$ (in Stage 2, any target law $\mathcal T_{\rm TBD}(\cdot)$), $q$ · $q_B$, $q_1$.
- Mixture weight: $\lambda$ · $\lambda$ (the report also writes $\lambda_{\mathcal X}$ for a base measure) · $\lambda$.
- Training objective: $F_\pi$ · $F_q$ · $F_q$.
- Band mean gradient: $b$ · $b$ · $b$.
- Descent directions: $D_0$, $D_1$, $\hat D_i$ · the same · mean gradients $m_0=-D_0$, $m_1=-D_1$ and $u_i=-\hat D_i$. Every inner product with a direction changes sign between the report and the notes (audit trap T1; it is how the report's sign slip F1 arose, [[t3-turn]]).

### Exercises {#exercises}

::: question
**$D_1$ from $D_0$ and $b$.** In E1, $D_0=[-0.9313\ \ {-0.5677}]$ and $b=[1.1792\ \ {-0.6956}]$. Compute $D_1$ for $\lambda=0.5$, to three decimals, and the weights that $q$ gives to a band member and to any other condition.
---
$D_1=0.5\,D_0-0.5\,b=[-0.46565-0.58960\ \ \ {-0.28385}+0.34780]=[-1.055\ \ 0.064]$. The engine's `arms()` with $\lambda=0.5$ gives $[-1.05526\ \ 0.06397]$. A band member weighs $0.5\cdot\tfrac1{54}+0.5\cdot\tfrac16=0.00926+0.08333=0.09259$, and any other condition $0.5\cdot\tfrac1{54}=0.00926$; the band carries $0.5\cdot\tfrac19+0.5=0.5556$ of the weight. Compared with $\lambda=0.75$ ($[-1.1172\ \ 0.3798]$), the tip of $D_1$ sits closer to $D_0$, and the angle between the arms is smaller: $34.8^\circ$ instead of $50.1^\circ$.
:::

::: question
**Conditioning by hand.** Suppose a background law gave three of E1's band members (the one at $\theta=0.5$, and the two heavy-cart members at $120^\circ$ and $150^\circ$) the weight $\tfrac1{27}$ each, and the other three band members $\tfrac1{54}$ each, with whatever weights outside the band. What are the six weights under $q_{\rm tar}$?
---
$q_{\rm base}(\mathcal B)=3\cdot\tfrac1{27}+3\cdot\tfrac1{54}=\tfrac{6+3}{54}=\tfrac16$. Dividing, the first three get $\tfrac1{27}/\tfrac16=\tfrac29$ and the other three $\tfrac1{54}/\tfrac16=\tfrac19$; the total is $3\cdot\tfrac29+3\cdot\tfrac19=1$. Conditioning keeps the **ratios** of the weights inside the band and only rescales them; it does not make them equal.
:::

::: question
**Why equal length.** In E1, $\dot c_0=0.02642$ and $\dot c_1=0.03759$ are the coverage rates per unit step of the two unit directions. (a) To first order, how long must a background step be to raise coverage as much as a targeted step of length $0.0463$? (b) Why does Proposition `stage3_direction` make that comparison irrelevant when the guard sets the step?
---
(a) $s_0\dot c_0=0.0463\,\dot c_1$ gives $s_0=0.0463\times0.03759/0.02642=0.0659$, about $1.42$ times longer. (b) Under the guard, the move is the full-capacity move $s^\ast(D)\,D$, which depends only on $\hat D$; in E1 the guard is a disk of radius $0.0463$, so both arms move exactly $0.0463$. Neither arm can buy a longer step by having a longer $D$. The arms can differ only in direction.
:::

::: question
**What freezing buys.** Suppose the targeted arm recomputed the band at every gain $\widetilde K$, so that its weights were $q(z;\widetilde K)$. Which step of the derivation of \ref{mix} breaks?
---
The linearity step. With weights that depend on the gain, $\nabla_{\widetilde K}\sum_zq(z;\widetilde K)J_{\widetilde K}(z)=\sum_zq\,g_z+\sum_zJ_{\widetilde K}(z)\nabla q(z;\widetilde K)$, and the second sum is not part of any mean gradient. On a grid, a recomputed band changes only when a cost crosses $h\pm w$, so $q$ jumps and has no derivative there at all. Freezing $q$ at the parent makes $F_q$ a fixed-weight sum, so $\nabla F_q=\mathbb E_q[g_z]$, and \ref{mix} follows. This is how Definition `stage2_training_law` defines the direction: it differentiates the costs with $q$ fixed, not the procedure that built $q$.
:::

::: question
**E4 with the band law.** In the Stage 2 counterexample both conditions sit exactly at $h$. Take any $w>0$. What are $\mathcal B$, $q_{\rm tar}$, $b$ and $D_1$? Which hypothesis of the two arms fails, and why does the counterexample use a point mass instead?
---
Both costs equal $h$, so $\mathcal B$ holds both conditions and $q_{\rm tar}$ gives each $\tfrac12$. Then $b=\tfrac12(1)+\tfrac12(-1)=0$, and with $D_0=0$ also $D_1=(1-\lambda)\cdot0-\lambda\cdot0=0$: there is no step. The hypotheses $D_0\ne0$ and $D_1\ne0$ fail. The counterexample needs a step that is accepted by the guard and lowers the training objective, so it uses a hand-picked target, the point mass on $\theta=1$, which Stage 2's general target map allows.
:::

::: question
**An empty band.** The E1 grid costs nearest to $h=10.161$ are $10.201$, $10.006$ and $10.324$. For which $w$ is the band empty, and for which does it hold exactly one condition? What does the engine do when it is empty?
---
The distances to $h$ are $0.040$, $0.155$ and $0.163$. For $w<0.040$ the band is empty; for $0.040\le w<0.155$ it holds only the condition with cost $10.201$ (the heavy cart, direction $60^\circ$, radius $1.177$), and then $b$ is that one condition's gradient, $[0.8230\ \ {-0.1522}]$. When the band is empty, $q_{\rm tar}$ is undefined; the engine reports `bandEmpty` and trains the targeted arm on $q_{\rm base}$, so $D_1=D_0$.
:::

### Where it is used {#uses}

- [[t3-turn]]: Move 1 is \ref{mix}; the lemma compares the band rates of $\hat D_0$ and $\hat D_1$.
- [[t3-band]]: the band, $q_{\rm tar}$ and $b$, and the band for a general training law.
- [[t3-rate]] and [[t3-structural]]: the arms $\hat D_0$, $\hat D_1$ at equal length $s$.
- [[t3-limits]]: unequal step lengths, and E4's scalar gain.

## Card

### The idea {#idea}

One update from the parent gain $K$. The **training grid** $\mathcal Z$ carries a **background law** $q_{\rm base}$. The **band** $\mathcal B=\{z\in\mathcal Z:|J_K(z)-h|\le w\}$ is fixed at $K$. The **band law** $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$ has mean gradient $b=\mathbb E_{q_{\rm tar}}[g_z]$. The **mixture** is $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, and a law $\pi$ has the frozen objective $F_\pi(\widetilde K)=\sum_z\pi(z)J_{\widetilde K}(z)$. The arms are the steepest-descent directions
$$D_0=-\mathbb E_{q_{\rm base}}[g_z],\qquad D_1=-\mathbb E_q[g_z]=(1-\lambda)D_0-\lambda b ,$$
and they step to $K+s\hat D_i$ with a common length $s$, because a guard-limited move depends only on the direction (Proposition `stage3_direction`).

### Worked numbers {#intuition}

E1 ($h=10.161$, $w=1.016$, $\lambda=0.75$):

- grid of $54$; $41$ accepted at $K$ (grid coverage $0.7593$, reference $C=0.7000$);
- band: $6$ conditions, costs $9.155$ to $10.786$, four of them from $\theta=2.5$; $q_{\rm base}(\mathcal B)=1/9$;
- $b=[1.1792\ \ {-0.6956}]$, $D_0=[-0.9313\ \ {-0.5677}]$, $D_1=[-1.1172\ \ 0.3798]$; arms $50.1^\circ$ apart;
- $F_{q_{\rm base}}(K)=7.378$, $F_{q_{\rm tar}}(K)=9.996$, $F_q(K)=9.342$;
- at $s=0.0463$: coverage $+0.00121$ (background) against $+0.00170$ (targeted).

E4: a safe step lowers $F_q$ from $1.25$ to $1.19$ and halves coverage.

### Assumptions {#assumptions}

- Laws frozen at $K$; $q_{\rm base}(\mathcal B)>0$; $0<\lambda<1$; $D_0,D_1\ne0$.
- A finite grid, or $\mathbb E\|x\|^2<\infty$ for a continuous training law (audit F3).
- Equal step length, justified when the guard sets the step.

### Pitfalls {#pitfalls}

- The band is a window in **cost**, not in $\theta$ or $x$.
- $b$ is a mean of gradients; $-b$, not $b$, is the band's descent direction (audit F1, trap T1).
- The training law is not the reference law: grid coverage $0.7593$ against $C=0.7000$ in E1.
- A finite grid can have an empty band ($w<0.040$ in E1).
- Conditioning keeps weight ratios inside the band; it does not equalize them.

### Check yourself {#check}

::: question
Why is $D_1$ a weighted average of $D_0$ and $-b$, and what would break it?
---
$F_q=(1-\lambda)F_{q_{\rm base}}+\lambda F_{q_{\rm tar}}$ at every gain because the weights are frozen, and the gradient of a fixed-weight sum is the same sum of gradients. Weights that moved with the gain would add a product-rule term.
:::

::: question
In E1 the guard is a disk of radius $0.0463$. How long are the two arms' guard-limited moves?
---
Both $0.0463$: the full-capacity move along $\hat D$ reaches the rim of the disk, whatever the direction (Proposition `stage3_direction`).
:::

### Where it is used {#uses}

[[t3-turn]] (the relation $D_1=(1-\lambda)D_0-\lambda b$), [[t3-band]] (the band and $b$), [[t3-rate]] and [[t3-structural]] (the arms at equal length), [[t3-limits]] (unequal lengths, E4).
