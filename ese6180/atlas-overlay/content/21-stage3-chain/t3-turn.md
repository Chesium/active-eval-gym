+++
summary = "Mixing band samples into the training law can only turn the unit step toward the band's own descent direction. At equal step length the turned step lowers the band's mean cost faster, by exactly the band's pull along the turn times the turn's length. This is a statement about the training band, not yet about coverage."
prereqs = ["t3-arms", "tool-arrows"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: notation for one update and Lemma stage3_turn (mixing turns the step toward the band)", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, paragraph 'Notation for one update' and Lemma stage3_turn with its proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Theorem-chain note: T1 (COV-MIX), T2 (COV-TURN) and its corollary, in the gradient convention u_i = -D̂_i", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, §3, T1–T2 (sha256 e6920e03); q_and_a_2.md, 'What does turn mean?' (sha256 c275e741)", review = "pending" },
  { text = "Why the arms are compared at equal length: Proposition stage3_direction (guard-limited updates depend only on direction)", kind = "personal note", locator = "05_theoretical_results.tex, Proposition stage3_direction (sha256 e2b6f9b5); 05b, Remark stage3_scope, 'Unequal lengths'", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): identity correct; wording fixes F1 (sign of the M_λ gloss) and F5 (monotonicity only where D_λ ≠ 0)", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.2, F1, F5, traps T1, T7, T8; audit/checks/a/check1_turn.py", review = "pending" },
]
+++

## Textbook

### The question {#question}

Stage 3 compares two ways of taking **one** training step from the same parent gain $K$. The background arm trains on the training law $q_{\rm base}$ (uniform on a grid of conditions in the studies). The targeted arm trains on a mixture that also puts weight $\lambda$ on the **band**, the training conditions whose cost is close to the acceptance threshold $h$. Both arms take a steepest-descent step of their own training objective. The hope is that the targeted step raises coverage more.

Before coverage can enter, there is a more modest question that the training data alone can answer. Training sees only training samples, and the band is a set of training samples. So ask: **per unit of step length, does the targeted direction lower the band's mean cost faster than the background direction, and by how much?** Lemma `stage3_turn` answers this exactly. The answer is "yes, always, unless the two directions coincide", and the amount has a closed form.

Two words in that question need a reason.

- **"Per unit of step length."** A longer step changes everything more, so comparing a long background step with a short targeted one (or the reverse) would measure step length, not direction. In Stage 2 the step length is set by a safety guard, and Proposition `stage3_direction` shows that when the guard limits the move, the move depends on the direction $D$ only through the unit direction $D/\|D\|$: scaling $D$ up by a factor $\alpha$ scales the admissible step size down by the same factor, so the actual move $s^\ast(\alpha D)\,\alpha D=s^\ast(D)\,D$ is unchanged. So the arms differ, in the cases Stage 3 is about, only in direction. Comparing their **unit** directions at a common length $s$ isolates that difference. (A guard-limited move need not have the same length in every direction. It does when the guard is a disk, as with one input, as in E1 ([[t3-acceptance]]). In general, equal length is the comparison this lemma chooses.) With unequal lengths $s_0\ne s_1$ the first-order comparison becomes $s_1\dot c_1-s_0\dot c_0$, and a longer background step can overturn a better direction (Remark `stage3_scope`).
- **"The band's mean cost."** It is the training objective of the band alone. Whether lowering it raises coverage is a separate question, answered by [[t3-band]], [[t3-edge]] and [[t3-rate]]. This lemma is the first link of that chain and says nothing about coverage by itself (\ref{scope}).

### The objects, recalled {#setting}

This section recalls what [[t3-arms]] defines, with the numbers of the running example E1 ([[t3-setting]]), so that the lesson can be read on its own. Inner products and lengths are **Frobenius** throughout: for two matrices of the same shape, $\langle X,Y\rangle=\sum_{ij}X_{ij}Y_{ij}$ and $\|X\|=\sqrt{\langle X,X\rangle}$ ([[tool-arrows]]). In E1 the gain is a $1\times2$ matrix $K=[k_1\ \ k_2]$, so every gain-shaped object below is an arrow in a plane, and the Frobenius product is the ordinary dot product of two-entry arrows.

- **Conditions and costs.** A condition is a pair $z=(\theta,x)$: a plant parameter and a start state. Its $H$-step cost under the gain $\widetilde K$ is $J_{\widetilde K}(z)=x^\top P_H(\widetilde K,\theta)\,x$. Its **cost gradient** at the parent is $g_z=\nabla_KJ_K(z)$, a matrix of the same shape as $K$ ([[tool-matrix-gradient]]). For a short step $K+sV$ along a unit direction $V$, the cost changes at the rate $\frac{d}{ds}J_{K+sV}(z)\big|_{s=0}=\langle g_z,V\rangle$. We call $a_z(V)=-\langle g_z,V\rangle$ the **alignment** of $z$ with $V$: the rate at which the step lowers the cost of $z$.
- **The training law and the band.** The training grid in E1 has $54$ conditions: three masses $\theta\in\{0.5,\ 1.5,\ 2.5\}$, six start directions at $0^\circ,30^\circ,\dots,150^\circ$ (half a circle is enough, because a start and its opposite have the same cost), and three radii $0.7585$, $1.177$ and $1.665$ (the quartiles of the start radius). $q_{\rm base}$ gives each condition weight $1/54$. The **band** is $\mathcal B=\{z:|J_K(z)-h|\le w\}$, with half-width $w$, computed once at the parent and then frozen. In E1, $h=10.161$ (chosen so that the coverage at $K$ is $0.700$) and $w=1.016$ (the search fixes $w=0.1\,h$), and the band holds $6$ of the $54$ conditions, with costs $9.155$, $9.506$, $10.006$, $10.201$, $10.324$ and $10.786$. So $q_{\rm base}(\mathcal B)=6/54=1/9$.
- **The band law and the band mean.** $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$ is $q_{\rm base}$ restricted to the band and rescaled to total mass $1$; it needs $q_{\rm base}(\mathcal B)>0$ ([[tool-probability]]). In E1 it gives each band condition weight $1/6$. The **band mean gradient** is $b=\mathbb E_{q_{\rm tar}}[g_z]$; in E1, $b=[1.1792\ \ {-0.6956}]$, with $\|b\|=1.3691$.
- **The mixture.** For $0<\lambda<1$, $q=(1-\lambda)\,q_{\rm base}+\lambda\,q_{\rm tar}$. E1 uses $\lambda=0.75$, one of the two weights on the search grid.
- **Objectives and descent directions.** For a training law $\pi$, the training objective is $F_\pi(\widetilde K)=\mathbb E_\pi[J_{\widetilde K}(z)]$, with the weights of $\pi$ held fixed. (An $F$ with a law as its subscript is this objective, as in the report; the plain $F$ of [[t3-edge]] is the distribution function of the start radius.) The two arms are the steepest-descent directions $D_0=-\nabla F_{q_{\rm base}}(K)=-\mathbb E_{q_{\rm base}}[g_z]$ and $D_1=-\nabla F_q(K)=-\mathbb E_q[g_z]$, assumed nonzero, with unit directions $\hat D_i=D_i/\|D_i\|$. Both arms step to $K+s\hat D_i$ with the same $s>0$. In E1, $D_0=[-0.9313\ \ {-0.5677}]$, with $\|D_0\|=1.0907$.
- **Band rates.** The band's mean cost is $F_{q_{\rm tar}}$. Its rate of decrease per unit step along arm $i$ is the **band rate** $\bar a_i=\mathbb E_{q_{\rm tar}}[a_z(\hat D_i)]$. Averages and inner products are both linear, so the average can move inside: $\bar a_i=-\langle\mathbb E_{q_{\rm tar}}[g_z],\hat D_i\rangle=-\langle b,\hat D_i\rangle$.
- **The turn.** The **turn** is $\hat D_1-\hat D_0$, the chord between the tips of the two unit directions on the unit circle. If $\varphi$ is the angle between the arms, its length is $\|\hat D_1-\hat D_0\|=2\sin(\varphi/2)$ ([[tool-arrows]]).

Finally, the lemma names one number built from the lengths of the two steps and the turn (\ref{why} shows where this expression comes from; for now, read it as a name):
$$M_\lambda=\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\,\|\hat D_1-\hat D_0\| .$$

The question of the lesson is now one formula. The two band rates differ by
$$\bar a_1-\bar a_0=-\langle b,\hat D_1\rangle+\langle b,\hat D_0\rangle=\langle-b,\ \hat D_1-\hat D_0\rangle , \label{goal}$$
the shadow of the band's descent direction $-b$ on the turn. We want its value and its sign.

**A dictionary, because the sources disagree in sign.** The report uses descent directions $D_i$, as here. The theorem-chain notes use the mean gradients $m_i=-D_i$ and their unit directions $u_i=m_i/\|m_i\|=-\hat D_i$. Every inner product with the turn flips sign between the two: the notes' $\langle b,u_1-u_0\rangle$ is this lesson's $\langle-b,\hat D_1-\hat D_0\rangle$, and the notes' $\kappa_\lambda$ is the coefficient $(\|D_1\|+(1-\lambda)\|D_0\|)/(2\lambda)$ (a symbol of the notes only, unrelated to the Stage 2 guard radius $\kappa$). This page keeps the descent convention throughout and writes the coefficient out instead of naming it.

### Why the statement looks like this {#why}

**Goal.** Evaluate $\langle-b,\hat D_1-\hat D_0\rangle$ and show it is never negative.

**Obstacle.** Three arrows are involved: $b$, $\hat D_0$ and $\hat D_1$. Nothing has been said yet about how they relate, and without a relation the shadow of one on the difference of the other two could have either sign.

**Move 1: linearity gives the relation.** The weights of $q$ were fixed at the parent (the band is frozen), so they do not change when the gain changes. The training objective of a mixture is then the same mixture of objectives, at every gain $\widetilde K$:
$$F_q(\widetilde K)=(1-\lambda)\,F_{q_{\rm base}}(\widetilde K)+\lambda\,F_{q_{\rm tar}}(\widetilde K).$$
The gradient of a sum with fixed weights is the same sum of gradients ([[tool-matrix-gradient]], linearity). Taking $-\nabla$ at $K$ gives
$$D_1=(1-\lambda)\,D_0-\lambda\,b=(1-\lambda)\,D_0+\lambda\,(-b). \label{mix}$$
Read as a picture: $D_1$ is a weighted average of the arrows $D_0$ and $-b$, so its tip lies on the segment between their tips. As $\lambda$ grows from $0$ to $1$, the tip slides from $D_0$ to $-b$, and the direction of the step rotates from $\hat D_0$ toward the direction of $-b$. This rotation is the turn.

**The quantity wanted needs $b$ alone.** In \ref{goal}, $b$ appears by itself, so solve \ref{mix} for it. Write each step as its length times its unit direction, $D_i=\|D_i\|\,\hat D_i$:
$$-\lambda\,b=\|D_1\|\,\hat D_1-(1-\lambda)\,\|D_0\|\,\hat D_0 .$$
Now take the inner product of both sides with the turn. The left side becomes $\lambda\langle-b,\hat D_1-\hat D_0\rangle$, which is $\lambda$ times the quantity wanted. The right side becomes
$$\|D_1\|\,\langle\hat D_1,\hat D_1-\hat D_0\rangle-(1-\lambda)\,\|D_0\|\,\langle\hat D_0,\hat D_1-\hat D_0\rangle .$$

**Obstacle 2.** We now need the shadow of each unit direction on the chord between them.

**Move 2: polarization for unit vectors.** [[tool-arrows]] proves this for any two unit vectors $u$ and $v$ with angle $\varphi$:
$$\begin{aligned}\langle u,u-v\rangle&=1-\cos\varphi=\tfrac12\|u-v\|^2,\\ \langle v,u-v\rangle&=\cos\varphi-1=-\tfrac12\|u-v\|^2 .\end{aligned}$$
The proof is one line: $\langle u,u-v\rangle=\langle u,u\rangle-\langle u,v\rangle=1-\cos\varphi$, and $\|u-v\|^2=\|u\|^2-2\langle u,v\rangle+\|v\|^2=2-2\cos\varphi$. The picture is an isosceles triangle: the origin and the two tips, with two sides of length $1$ and the chord as base. Because the two sides are equal, the two tips cast shadows of exactly plus and minus half a chord along the chord's direction. With $u=\hat D_1$ and $v=\hat D_0$, the two shadows needed are $+\tfrac12\|\hat D_1-\hat D_0\|^2$ and $-\tfrac12\|\hat D_1-\hat D_0\|^2$. This is where unit length matters: for the steps $D_0$ and $D_1$ themselves the two sides are not equal, and the shadows are not symmetric (see the exercise *Polarization needs unit length*).

**What falls out.** Substituting the two shadows, both terms on the right have the same sign:
$$\lambda\,\langle-b,\hat D_1-\hat D_0\rangle=\tfrac12\big(\|D_1\|+(1-\lambda)\|D_0\|\big)\,\|\hat D_1-\hat D_0\|^2 .$$
Divide by $\lambda>0$. Every factor on the right is nonnegative, so **the sign is automatic**: no assumption about the plants, the costs or the band was used. The minus sign in front of $(1-\lambda)\|D_0\|$ and the minus sign of the second shadow cancel. That cancellation is the whole content of "turning toward the band always helps the band".

**Why the lemma writes this as $M_\lambda\|\text{turn}\|$.** The result is a coefficient times the **square** of the turn length. The lemma moves one power into $M_\lambda$:
$$\bar a_1-\bar a_0=\underbrace{\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\,\|\hat D_1-\hat D_0\|}_{M_\lambda}\ \cdot\ \|\hat D_1-\hat D_0\| .$$
The reason is what link 4 does with it ([[t3-rate]]). Coverage responds not to $b$ but to the **threshold mean** $\bar g_h$, the mean cost gradient over the conditions whose cost is exactly $h$ ([[t3-edge]] defines it and proves this), and the coverage advantage is $f_J(h)$ times $\langle-\bar g_h,\text{turn}\rangle$. Link 4 splits $-\bar g_h=-b+(b-\bar g_h)$. The first piece is this lemma. The second is unknown, but Cauchy–Schwarz bounds it below by $-\epsilon_B\|\text{turn}\|$, where $\epsilon_B=\|b-\bar g_h\|$ is the band error: **one** power of the turn. Factoring one power out of both pieces gives $\|\text{turn}\|\,(M_\lambda-\epsilon_B)$. The comparison "$M_\lambda$ versus $\epsilon_B$" then compares like with like. Dividing \ref{goal} by $\|\text{turn}\|$ shows what $M_\lambda$ is:
$$M_\lambda=\Big\langle-b,\ \frac{\hat D_1-\hat D_0}{\|\hat D_1-\hat D_0\|}\Big\rangle ,$$
the **component of $-b$ along the unit turn direction**, the band's pull along the turn. $\epsilon_B$ is the largest shadow the error $b-\bar g_h$ can cast on any unit direction. Both are lengths of shadows, in the same units.

**Size and sign come from different places.** The chord shrinks as the turn shrinks, but $M_\lambda$ does not: as $\lambda\to0$ the unit turn direction tends to the direction of the part of $-b$ perpendicular to $\hat D_0$, so $M_\lambda$ tends to the length of that part, $\|b-\langle b,\hat D_0\rangle\hat D_0\|$ (see the exercise *$M_\lambda$ does not vanish with the turn*; $1.2077$ in E1). So the **size** of the advantage scales with $\|\text{turn}\|$, and its **sign**, once link 4 subtracts $\epsilon_B$, depends on $M_\lambda-\epsilon_B$.

### Statement {#statement}

::: lemma {#lem-turn} Mixing turns the step toward the band (Lemma `stage3_turn`, with the audit's wording fixes F1 and F5)
Let $q_{\rm base}$ be a training law with $q_{\rm base}(\mathcal B)>0$ and $\mathbb E_{q_{\rm base}}\|x\|^2<\infty$ (automatic on a finite grid), so that for every mixture of $q_{\rm base}$ and $q_{\rm tar}$ the descent direction is minus the mean gradient, $D=-\nabla F=-\mathbb E[g_z]$. Let $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$, $b=\mathbb E_{q_{\rm tar}}[g_z]$ and $0<\lambda<1$, and suppose $D_0\ne0$ and $D_1\ne0$. Then:

**(i)** $D_1=(1-\lambda)\,D_0-\lambda\,b$.

**(ii)** The band rates $\bar a_i=-\langle b,\hat D_i\rangle$ satisfy

$$\begin{aligned}\bar a_1-\bar a_0&=\langle-b,\ \hat D_1-\hat D_0\rangle\\&=\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\,\|\hat D_1-\hat D_0\|^2\\&=M_\lambda\,\|\hat D_1-\hat D_0\|\ \ge\ 0 ,\end{aligned} \label{turn-identity}$$

with equality exactly when $\hat D_1=\hat D_0$. When the turn is nonzero, $M_\lambda$ is the component of $-b$ (not of $b$) along the unit turn direction; when it is zero, $M_\lambda=0$.

**(iii)** Put $D_\lambda=(1-\lambda)D_0-\lambda b$ for $0\le\lambda<1$, and, where $D_\lambda\ne0$, $\bar a(\lambda)=-\langle b,D_\lambda/\|D_\lambda\|\rangle$. Then $\bar a(\lambda)\le\bar a(\lambda')$ whenever $0\le\lambda<\lambda'<1$ and both $D_\lambda\ne0$ and $D_{\lambda'}\ne0$.
:::

Part (iii) says that more band weight never slows the band rate. The qualifier matters. $D_\lambda$ can vanish only if $D_0$ is a positive multiple of $b$, $D_0=\gamma\,b$ with $\gamma>0$ (a local name for the multiple): then $D_\lambda=\big((1-\lambda)\gamma-\lambda\big)\,b$ is zero at $\lambda^\ast=\gamma/(1+\gamma)$. Below $\lambda^\ast$ the step points along $+b$, so $\bar a=-\|b\|$: the step **raises** the band's mean cost. Above $\lambda^\ast$ it points along $-b$, so $\bar a=+\|b\|$. At $\lambda^\ast$ there is no direction at all, and the band rate jumps. The report's phrase "nondecreasing in $\lambda$" is true only away from such a point (audit F5); the non-example below shows it.

::: remark
**The report's gloss has the wrong sign (audit F1).** The report says "$M_\lambda$ is the component of the band mean gradient along the unit turn direction". With descent directions, the component of $b$ along $(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$ is $-M_\lambda$; in E1 it is $-0.8207$. The sentence was carried over from the notes, where the unit directions are $u_i=-\hat D_i$ and $M_\lambda=\langle b,(u_1-u_0)/\|u_1-u_0\|\rangle$ is correct. The formulas in the report are right; only the sentence is off. The author has not yet revised the report text.
:::

### Proof {#proof}

::: proof
**Part (i).** On a finite grid, $F_q(\widetilde K)=\sum_zq(z)\,J_{\widetilde K}(z)$, and $q(z)=(1-\lambda)q_{\rm base}(z)+\lambda q_{\rm tar}(z)$ with weights that do not depend on $\widetilde K$. Splitting the sum, $F_q(\widetilde K)=(1-\lambda)F_{q_{\rm base}}(\widetilde K)+\lambda F_{q_{\rm tar}}(\widetilde K)$ for every gain $\widetilde K$. The gradient of a fixed-weight sum is the same sum of gradients, so $\nabla F_q(K)=(1-\lambda)\nabla F_{q_{\rm base}}(K)+\lambda\,b=-(1-\lambda)D_0+\lambda b$. Multiply by $-1$. (For a continuous training law the sum is an integral, and passing $\nabla$ through it needs $\mathbb E\|x\|^2<\infty$; audit F3.)

**Part (ii).** Write $\text{turn}=\hat D_1-\hat D_0$.

- *Step 1: the band rates.* $\bar a_i=\mathbb E_{q_{\rm tar}}[-\langle g_z,\hat D_i\rangle]=-\langle b,\hat D_i\rangle$, by linearity of the average and of the inner product. Hence $\bar a_1-\bar a_0=\langle-b,\text{turn}\rangle$.
- *Step 2: solve for $b$.* With $D_i=\|D_i\|\hat D_i$, part (i) reads $\|D_1\|\hat D_1=(1-\lambda)\|D_0\|\hat D_0-\lambda b$, that is, $-\lambda b=\|D_1\|\hat D_1-(1-\lambda)\|D_0\|\hat D_0$.
- *Step 3: pair with the turn.* Taking the inner product of both sides with $\text{turn}$ and using linearity, $\lambda\langle-b,\text{turn}\rangle=\|D_1\|\langle\hat D_1,\text{turn}\rangle-(1-\lambda)\|D_0\|\langle\hat D_0,\text{turn}\rangle$.
- *Step 4: polarization.* $\hat D_0$ and $\hat D_1$ are unit vectors, so $\langle\hat D_1,\text{turn}\rangle=\tfrac12\|\text{turn}\|^2$ and $\langle\hat D_0,\text{turn}\rangle=-\tfrac12\|\text{turn}\|^2$.
- *Step 5: substitute and divide.* $\lambda\langle-b,\text{turn}\rangle=\tfrac12\big(\|D_1\|+(1-\lambda)\|D_0\|\big)\|\text{turn}\|^2$. Divide by $\lambda>0$ and use step 1. This is the second line of \ref{turn-identity}.
- *Step 6: sign and equality.* $\|D_1\|>0$ because $D_1\ne0$; $(1-\lambda)\|D_0\|\ge0$ because $\lambda<1$; $\lambda>0$; and $\|\text{turn}\|^2\ge0$. So the right side is $\ge0$, and it is $0$ exactly when $\|\text{turn}\|=0$, that is, when $\hat D_1=\hat D_0$.
- *Step 7: the factored form.* The third line of \ref{turn-identity} is the definition of $M_\lambda$. If $\text{turn}\ne0$, dividing $\langle-b,\text{turn}\rangle=M_\lambda\|\text{turn}\|$ by $\|\text{turn}\|$ gives $M_\lambda=\langle-b,\text{turn}/\|\text{turn}\|\rangle$.

**Part (iii).** Fix $0\le\lambda<\lambda'<1$ with $D_\lambda\ne0$ and $D_{\lambda'}\ne0$, and put $\beta=(\lambda'-\lambda)/(1-\lambda)$ (a local name for the extra weight), which lies in $(0,1)$. Then
$$\begin{aligned}(1-\beta)D_\lambda-\beta b&=(1-\beta)(1-\lambda)D_0-\big((1-\beta)\lambda+\beta\big)b\\&=(1-\lambda')D_0-\lambda'b=D_{\lambda'},\end{aligned}$$
because $(1-\beta)(1-\lambda)=(1-\lambda)-(\lambda'-\lambda)=1-\lambda'$ and $(1-\beta)\lambda+\beta=\lambda+\beta(1-\lambda)=\lambda'$. So the pair $(D_\lambda,D_{\lambda'})$ satisfies part (i) with $\beta$ in place of $\lambda$. Steps 2–6 used only that relation, the fact that both steps are nonzero, the same $b$ in the band rates, and $0<\beta<1$. They give
$$\bar a(\lambda')-\bar a(\lambda)=\frac{\|D_{\lambda'}\|+(1-\beta)\|D_\lambda\|}{2\beta}\,\Big\|\frac{D_{\lambda'}}{\|D_{\lambda'}\|}-\frac{D_\lambda}{\|D_\lambda\|}\Big\|^2\ \ge0 .$$
This is also the honest reading of "the band rate of the $\lambda$-mixture". $D_\lambda=-\nabla F_{q_\lambda}(K)$ for $q_\lambda=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, by part (i). Conditioning $q_\lambda$ on the band gives back $q_{\rm tar}$: for any set $A$ of conditions, $q_\lambda(A\cap\mathcal B)=q_{\rm base}(A\cap\mathcal B)\big(1-\lambda+\lambda/q_{\rm base}(\mathcal B)\big)$, and dividing by the same expression with $A$ replaced by $\mathcal B$ leaves $q_{\rm base}(A\cap\mathcal B)/q_{\rm base}(\mathcal B)=q_{\rm tar}(A)$. So every mixture has the same band law and the same $b$, and mixing $q_\lambda$ with $q_{\rm tar}$ at weight $\beta$ gives $q_{\lambda'}$. The audit noticed that the report's sketch uses this without saying so.
:::

### Worked example: the running family E1 {#example}

::: example {#ex-e1} The turn in E1
All numbers are computed by the engine `RL.coverage` (`arms()` on the pinned example E1) and rounded to four significant digits. The parent gain is $K=[2.3689\ \ 3.0373]$, $h=10.161$, $w=1.016$ and $\lambda=0.75$.

- **The ingredients.** $D_0=[-0.9313\ \ {-0.5677}]$ with $\|D_0\|=1.0907$, and $b=[1.1792\ \ {-0.6956}]$ with $\|b\|=1.3691$. The band's descent direction $-b=[-1.1792\ \ 0.6956]$ points up and to the left, while $D_0$ points down and to the left: the background step and the band disagree about the second entry of the gain.
- **Move 1.** $D_1=0.25\,D_0-0.75\,b=[-0.2328\ \ {-0.1419}]+[-0.8844\ \ 0.5217]=[-1.1172\ \ 0.3798]$, with $\|D_1\|=1.1800$. The engine's $D_1$, computed directly as $-\mathbb E_q[g_z]$ from the mixed law, agrees to $6\times10^{-17}$.
- **Unit directions and the turn.** $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$. The turn is $\hat D_1-\hat D_0=[-0.0929\ \ 0.8423]$, with length $0.8474$. The angle between the arms is $\varphi=50.14^\circ$ ($\cos\varphi=0.6409$), and indeed $2\sin(25.07^\circ)=0.8474$.
- **Move 2.** $\langle\hat D_1,\text{turn}\rangle=0.3591$ and $\langle\hat D_0,\text{turn}\rangle=-0.3591$, and $\tfrac12\|\text{turn}\|^2=\tfrac12(0.7181)=0.3591$.
- **What falls out.** The coefficient is $(1.1800+0.25\times1.0907)/(2\times0.75)=0.9685$, so $\bar a_1-\bar a_0=0.9685\times0.7181=0.6955$. Directly from the band rates, $\bar a_0=-\langle b,\hat D_0\rangle=0.6449$ and $\bar a_1=-\langle b,\hat D_1\rangle=1.3404$, whose difference is $0.6955$. The engine's residual $(\bar a_1-\bar a_0)-M_\lambda\|\text{turn}\|$ is $-1.1\times10^{-16}$.
- **The factored form.** $M_\lambda=0.9685\times0.8474=0.8207$, and $M_\lambda\|\text{turn}\|=0.8207\times0.8474=0.6955$. The shadow of $-b$ on the unit turn direction is $\langle-b,\text{turn}/\|\text{turn}\|\rangle=0.8207=M_\lambda$, while the shadow of $b$ is $-0.8207$ (F1).

**Reading.** Per unit of step length, the background direction lowers the band's mean cost at the rate $0.645$ and the targeted direction at $1.340$, about twice as fast, while turning the step by $50^\circ$.

**Other weights.** The same family at other $\lambda$ (engine, `arms()` with `lambda` overridden):

- $\lambda=0.25$: turn $17.1^\circ$, $\|\text{turn}\|=0.2980$, $M_\lambda=1.098$, $\bar a_1-\bar a_0=0.3272$;
- $\lambda=0.5$: turn $34.8^\circ$, $\|\text{turn}\|=0.5986$, $M_\lambda=0.9593$, $\bar a_1-\bar a_0=0.5743$;
- $\lambda=0.9$: turn $57.6^\circ$, $\|\text{turn}\|=0.9637$, $M_\lambda=0.7475$, $\bar a_1-\bar a_0=0.7204$.

The band rate $\bar a(\lambda)$ of part (iii) rises from $0.6449$ at $\lambda=0$ through $0.9721$, $1.219$ and $1.340$ at $\lambda=0.25,\ 0.5,\ 0.75$ to $1.369$ at $\lambda=0.99$, approaching $\|b\|=1.3691$, the band rate of the pure band direction $-b/\|b\|$. As $\lambda$ falls, $M_\lambda$ grows toward $1.2077$, the length of the part of $b$ perpendicular to $\hat D_0$, while the turn shrinks to $0$.

**How typical this is.** E1 was chosen by a declared search (`examples/pinned.json`) that required, among other things, a turn of at least $15^\circ$. Over the $1{,}536$ searched candidates only $9.1\%$ had such a turn. The identity holds for every candidate; a large turn does not. E1 is one of the $17$ candidates ($1.1\%$) that met all four main selection criteria.

The conflict variant E1c turns by $145.3^\circ$ with $M_\lambda=4.117$; there $\bar a_0=-3.578<0$, so the background step raises the band's mean cost, and the targeted step lowers it at the rate $\bar a_1=4.280$. **E1c is also a chosen illustration, and a rarer one:** it is one of $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five selection criteria, and it was found only after the search was amended (a declared second stage that rescanned with a $25\times$ larger cap; [[t3-limits]] and `examples/pinned.json` record both stages).
:::

### See it {#figure}

::: figure {#fig-turn-mixer}
{{turn-mixer}}
The gain plane of one update, centered on the parent gain. Thin gray arrows are the descent arrows $-g_z$ of the training conditions, and orange arrows those of the band; arrows longer than the frame are cut at its edge and drawn dashed. The gray arrow is $D_0$, the thick orange arrow is the band's descent direction $-b$, and the green arrow is the mixed step $D_\lambda$, whose tip slides along the dotted segment from $D_0$ to $-b$ as $\lambda$ moves (Move 1). On the unit circle, the gray and green dots are $\hat D_0$ and $\hat D_\lambda$, and the pink arrow between them is the turn. The dashed pink line is the unit turn direction. The dotted line drops perpendicularly from the tip of $-b$ onto it, and the thick pink segment from the origin to the foot is the shadow of $-b$, of length $M_\lambda$. The readout prints $D_0$, $b$ and $D_1$, so the identity can be checked by hand, and computes each side of \ref{turn-identity} separately. **E1c** is the conflict variant; selecting it shows its selection disclosure (one of $3$ of $1{,}536$ candidates, found after the search was amended). **E5** shows collinear gradients with no turn. **E5, low h** opens at $\lambda=0.62$, just past the jump of part (iii) at $\lambda^\ast=0.5945$; slide $\lambda$ below it to see the step point the other way.
:::

The isosceles picture of Move 2, with the arrows renamed for this lesson:

::: figure {#fig-polarization}
{{polarization turn}}
Drag the two unit directions $\hat D_0$ and $\hat D_1$ around the circle. The chord between them is the turn; the two tips cast shadows of plus and minus half a chord along it, whatever the angle. This is the only property of unit vectors the proof uses.
:::

### A non-example: collinear gradients give no turn {#non-example}

The identity is always true; the advantage it describes needs a turn. If every training gradient lies on one line, so do $D_0$ and $b$, and then $D_1$, a weighted average of $D_0$ and $-b$, lies on that line too. Mixing can then **only** keep the direction or reverse it.

::: example {#ex-e5} E5: a mirror-symmetric family
This family was built for this lesson; the engine provides it as `examples.collinear()`. It was chosen by hand to show both cases below, not found by a search. Three scalar plants $x^+=\theta x+u_1$ with $\theta\in\{0.3,\ 0.7,\ 1.1\}$; a second input $u_2$ that the plant ignores but that costs effort like the first ($R=0.1\,I$); $Q=1$ and $H=3$. The gain is a $2\times1$ matrix $K=[k_1;\ k_2]$ with $u=-Kx$, and the parent is $K=[0.6;\ 0]$. The cost depends on $k_2$ only through the effort term, which is even in $k_2$, so at $k_2=0$ its slope in $k_2$ is zero: **every gradient lies on the $k_1$ axis.** This mirror symmetry, $k_2\mapsto-k_2$, is what "symmetric families" means in the notes.

The training grid is the three plants, the start $+1$, and the same three radii as E1. The nine first entries of $g_z$, by plant, are $0.4978,\ 1.200,\ 2.399$ ($\theta=0.3$), $-0.0519,\ -0.1249,\ -0.2499$ ($\theta=0.7$) and $-0.8035,\ -1.936,\ -3.872$ ($\theta=1.1$). Their mean is $-0.3269$, so $D_0=[0.3269;\ 0]$.

- **No turn ($h=1.9$, $w=0.5$).** The band holds the three conditions with costs $1.451$, $1.577$ and $1.885$, one per plant. Its gradients point both ways along the axis ($-0.1249$, $1.200$, $-1.936$), but their mean is $b=[-0.2871;\ 0]$, so $-b$ points the same way as $D_0$. Then $D_1=(1-\lambda)D_0-\lambda b$ is a positive multiple of $D_0$ for every $\lambda$: $\hat D_1=\hat D_0$, the turn is $0$, $M_\lambda=0$, and $\bar a_1=\bar a_0=0.2871$. Targeting changes the step's length but not its direction, and at equal length it changes nothing at all.
- **The jump ($h=0.6$, $w=0.15$).** Now the band holds the two cheapest conditions, with gradients $0.4978$ and $-0.0519$, so $b=[0.2230;\ 0]$ and $D_0=\gamma\,b$ with $\gamma=0.3269/0.2230=1.466$. The background step points along $+b$: it raises the band's mean cost, $\bar a_0=-0.2230$. For $\lambda<\lambda^\ast=\gamma/(1+\gamma)=0.5945$ the targeted step still points the same way, so there is no turn. At $\lambda^\ast$, $D_\lambda=0$. Above it the step reverses: the turn is a diameter, $\|\text{turn}\|=2$, $M_\lambda=\|b\|=0.2230$, and $\bar a_1-\bar a_0=0.4460=M_\lambda\times2$. At $\lambda=0.59$ the engine gives $D_\lambda=[0.0024;\ 0]$ and at $\lambda=0.60$ it gives $[-0.0031;\ 0]$.
:::

**The same mechanism in the Stage 2 counterexample.** Proposition `stage2_counterexample` (E4) has one scalar gain, so every direction is $\pm1$ and the only possible turn is a full reversal. Its two plants $x^+=\theta x+u$ with $\theta\in\{0,1\}$, the start $x=1$, stage cost $x^2$ ($Q=1$, $R=0$), $H=2$ and $K=1/2$ both sit exactly on the threshold $h=5/4$, and their gradients $+1$ and $-1$ cancel, so $D_0=0$: the jump sits at $\lambda^\ast=0$, and the lemma's hypothesis $D_0\ne0$ fails. The counterexample's target is a hand-picked point mass on the plant $\theta=1$ (the band law $q_{\rm base}(\cdot\mid\mathcal B)$ would weigh both plants and give $b=0$). For every $\lambda>0$ the step then points straight down that plant's gradient. So the lemma does not apply to E4, but E4 shows the same mechanism. The step to $K^+=7/10$ lowers the target's cost from $1.25$ to $1.09$: the step serves the target, as this lemma describes for the band. It also raises the other plant's cost to $1.49>h$, and coverage falls from $1$ to $1/2$. In one dimension, targeting cannot turn the step; it can only decide its sign, and serving the target can cost everything else.

### What the lemma does not say {#scope}

- **Nothing about coverage.** $\bar a_i$ is the rate of the band's **training** objective. The band is a set of training samples, which may differ from the reference law that defines coverage; E4 shows a target's cost falling while coverage falls. Coverage enters through [[t3-band]] (the band mean approximates the threshold mean), [[t3-edge]] (the coverage gradient is built from the threshold mean) and [[t3-rate]] (the combination, with the band error $\epsilon_B$).
- **Nothing about a finite step.** $\bar a_i$ is a derivative at $s=0$. The band's mean cost after a step of length $s$ is $F_{q_{\rm tar}}(K)-s\bar a_i$ plus terms of order $s^2$, and those terms can differ between the arms. Finite steps are the subject of [[t3-intervals]] and [[t3-radius]].
- **Nothing about unequal lengths**, for the reason given in \ref{question}.
- **Nothing about how large the turn is.** The identity holds whenever its hypotheses do. Whether the turn is visible depends on the family: $9.1\%$ of the searched candidates had a turn of $15^\circ$ or more, and collinear families have none (\ref{non-example}).
- **It is not a free lunch for the background objective.** By the same polarization step, the background objective's rate along $\hat D_1$ is smaller than along $\hat D_0$ by exactly $\tfrac12\|D_0\|\,\|\text{turn}\|^2$ (see the exercise *The price of the turn*). The turn trades background progress for band progress.

### Assumptions and where they enter {#assumptions}

- **The band and the weights are frozen at the parent.** This is Move 1: without it, $F_q$ would not be the fixed mixture of $F_{q_{\rm base}}$ and $F_{q_{\rm tar}}$ at every gain, and its gradient would pick up terms from moving weights.
- **$q_{\rm base}(\mathcal B)>0$.** Otherwise $q_{\rm tar}$ and $b$ are undefined (the engine then reports an empty band and falls back to $q=q_{\rm base}$).
- **$0<\lambda<1$.** $\lambda>0$ is divided by in step 5. $\lambda<1$ makes $(1-\lambda)\|D_0\|\ge0$ in step 6; for $\lambda>1$ the coefficient $\|D_1\|+(1-\lambda)\|D_0\|$ can be negative, and the sign is no longer automatic.
- **$D_0\ne0$ and $D_1\ne0$.** The unit directions must exist, and $\|D_1\|>0$ gives the equality case. In part (iii) this becomes $D_\lambda\ne0$, and it fails exactly at the jump.
- **Unit directions in one fixed inner product.** Polarization needs $\|\hat D_0\|=\|\hat D_1\|=1$ in the inner product used for the shadows. Steepest descent, unit length and the shadows are all Frobenius here.
- **$\mathbb E_{q_{\rm base}}\|x\|^2<\infty$.** Automatic on a finite grid. For a continuous training law it is what lets $\nabla_K$ pass through the average, so that each descent direction is minus a mean gradient, $D=-\nabla F=-\mathbb E[g_z]$ (audit F3). Part (i) uses this; parts (ii) and (iii) are then algebra.
- **Exact gradients from the model.** The training means are computed, not estimated from samples.

Nothing about the reference law, the start distribution, the threshold's coverage meaning or the size of $w$ is used. The identity is pure algebra on three arrows linked by \ref{mix}.

### Status {#status}

- **Proved in the notes.** The theorem-chain note proves T1 (`COV-MIX`) and T2 (`COV-TURN`) with its monotonicity corollary, in the gradient convention $u_i=-\hat D_i$. The result map has the same proof. The proof above is that proof, rewritten in the descent convention, with the conditioning step of part (iii) added.
- **Audited by an agent.** Auditor A (`audit/links-1-4.md`, §2.2) re-derived every step and found the identity correct as stated, with two wording fixes: F1 (the gloss on $M_\lambda$ has the wrong sign) and F5 (monotonicity only where $D_\lambda\ne0$). This is an independent agent's check, not the author's; the source status stays **pending**.
- **Report text pending the author's revision** for F1 and F5. This lesson teaches the corrected versions.
- **Checked numerically.** The engine's tests check the turn identity to $10^{-12}$ and the monotonicity in $\lambda$ (`tests/engine.test.js`); audit check 1 found the identity to $1.4\times10^{-15}$ (relative) on $2{,}000$ random grids, $\langle b,\text{unit turn}\rangle=-M_\lambda$ in all $1{,}826$ cases with a turn, and no monotonicity violation. Passing tests are evidence, not a proof.

### Exercises {#exercises}

::: question
**E2, by hand.** The three-plant example of 18 November (E2) has one state and two inputs, so the gain $K=[k_1;\ k_2]$ is again a plane, and its start is fixed at $x=1$. At $K=0$ the three training gradients are $g_1=[-1.2;\ 0]$, $g_2=[-1.15;\ 0]$ and $g_3=[0;\ -3.6]$, with $q_{\rm base}$ uniform. The band holds conditions 1 and 2, and $\lambda=0.5$. Compute $D_0$, $b$, $D_1$, the unit directions, the turn, $\bar a_0$, $\bar a_1$ and $M_\lambda$, and check \ref{turn-identity}.
---
$D_0=-\tfrac13(g_1+g_2+g_3)=[0.7833;\ 1.2]=\tfrac1{60}[47;\ 72]$, so $\|D_0\|=\sqrt{7393}/60=1.4330$. The band mean is $b=\tfrac12(g_1+g_2)=[-1.175;\ 0]$. Move 1: $D_1=0.5\,D_0-0.5\,b=[0.3917+0.5875;\ 0.6]=[0.9792;\ 0.6]=\tfrac1{240}[235;\ 144]$, with $\|D_1\|=\sqrt{75961}/240=1.1484$. Unit directions: $\hat D_0=[47;\ 72]/\sqrt{7393}=[0.5466;\ 0.8374]$ and $\hat D_1=[235;\ 144]/\sqrt{75961}=[0.8527;\ 0.5225]$. The turn is $[0.3060;\ -0.3149]$, with length $0.4391$ (an angle of $25.4^\circ$). Band rates: $\bar a_0=1.175\times0.5466=0.6423$ and $\bar a_1=1.175\times0.8527=1.0019$, so $\bar a_1-\bar a_0=0.3596$. The coefficient is $(1.1484+0.5\times1.4330)/1=1.8649$, so $1.8649\times0.4391^2=0.3596$ and $M_\lambda=1.8649\times0.4391=0.8189$. (Engine: `examples.threePlant()`, `arms()`; the same numbers, with residual $-1.1\times10^{-16}$.) Note that E2 has a fixed start, so it has no coverage gradient ([[t3-edge]]); the lemma does not need one.
:::

::: question
**Why is the sign automatic?** List each factor of $(\|D_1\|+(1-\lambda)\|D_0\|)\,\|\text{turn}\|^2/(2\lambda)$ with the reason it is nonnegative. Which hypothesis would you drop to make the sign fail?
---
$\|D_1\|>0$ because $D_1\ne0$. $(1-\lambda)\|D_0\|\ge0$ because $\lambda\le1$ and a length is nonnegative. $2\lambda>0$ because $\lambda>0$. $\|\text{turn}\|^2\ge0$ as a square. Drop $\lambda\le1$: with $\lambda>1$ the "mixture" puts negative weight on the background, and $\|D_1\|+(1-\lambda)\|D_0\|$ can be negative. The sign also relies on the two shadows in Move 2 having opposite signs, which needs unit vectors (next exercise).
:::

::: question
**Polarization needs unit length.** In E1, compute $\langle D_1,D_1-D_0\rangle$, $\langle D_0,D_1-D_0\rangle$ and $\tfrac12\|D_1-D_0\|^2$ with the steps themselves, not their unit directions. What goes wrong?
---
$D_1-D_0=[-0.1860\ \ 0.9475]$. Then $\langle D_1,D_1-D_0\rangle=0.2078+0.3598=0.5676$, $\langle D_0,D_1-D_0\rangle=0.1732-0.5379=-0.3647$, and $\tfrac12\|D_1-D_0\|^2=\tfrac12(0.0346+0.8977)=0.4661$. The two shadows are not plus and minus the same number: the triangle with sides $\|D_0\|=1.091$ and $\|D_1\|=1.180$ is not isosceles. The identity would pick up a term proportional to $\|D_1\|^2-\|D_0\|^2$, whose sign is not controlled. Normalizing to unit directions is what makes the triangle isosceles.
:::

::: question
**The price of the turn.** The background objective $F_{q_{\rm base}}$ falls at the rate $\langle D_0,V\rangle$ per unit step along a unit direction $V$. Show that its rate along $\hat D_1$ is smaller than along $\hat D_0$ by exactly $\tfrac12\|D_0\|\,\|\text{turn}\|^2$, and evaluate both in E1.
---
The rate is $-\frac{d}{ds}F_{q_{\rm base}}(K+sV)|_{s=0}=-\langle\nabla F_{q_{\rm base}},V\rangle=\langle D_0,V\rangle=\|D_0\|\langle\hat D_0,V\rangle$. Along $\hat D_0$ it is $\|D_0\|$; along $\hat D_1$ it is $\|D_0\|\langle\hat D_0,\hat D_1\rangle$. The difference is $\|D_0\|(1-\langle\hat D_0,\hat D_1\rangle)=-\|D_0\|\langle\hat D_0,\text{turn}\rangle=\tfrac12\|D_0\|\|\text{turn}\|^2$, by Move 2. In E1: $1.0907$ along $\hat D_0$ and $1.0907\times0.6409=0.6990$ along $\hat D_1$, a difference of $0.3916=\tfrac12\times1.0907\times0.7181$. The band gains $0.6955$ per unit step; the background loses $0.3916$.
:::

::: question
**The jump.** Suppose $D_0=\gamma\,b$ with $\gamma>0$. Find $\lambda^\ast$ where $D_\lambda=0$, and the band rate on each side. Check with E5 at the low threshold, where $\gamma=1.466$.
---
$D_\lambda=(1-\lambda)\gamma\,b-\lambda b=\big((1-\lambda)\gamma-\lambda\big)b$, which vanishes when $(1-\lambda)\gamma=\lambda$, that is, $\lambda^\ast=\gamma/(1+\gamma)$. For $\lambda<\lambda^\ast$ the coefficient is positive, $\hat D_\lambda=b/\|b\|$ and $\bar a(\lambda)=-\|b\|$. For $\lambda>\lambda^\ast$ it is negative, $\hat D_\lambda=-b/\|b\|$ and $\bar a(\lambda)=+\|b\|$. With $\gamma=1.466$, $\lambda^\ast=1.466/2.466=0.5945$, and $\|b\|=0.2230$: the band rate jumps from $-0.2230$ to $+0.2230$. The two arms satisfy part (iii) on each side, but no single "direction at $\lambda^\ast$" exists.
:::

::: question
**$M_\lambda$ does not vanish with the turn.** Show that as $\lambda\to0$, $M_\lambda$ tends to $\|b_\perp\|$, where $b_\perp=b-\langle b,\hat D_0\rangle\hat D_0$ is the part of $b$ perpendicular to $\hat D_0$ (assume $b_\perp\ne0$). Compare with the E1 numbers.
---
For small $\lambda$, $D_\lambda=D_0-\lambda(D_0+b)$. Split the change $-\lambda(D_0+b)$ into a part along $\hat D_0$ and a part perpendicular to it. The part of $D_0$ perpendicular to $\hat D_0$ is $0$, so the perpendicular part of the change is $-\lambda b_\perp$. The part along $\hat D_0$ only makes the arrow longer or shorter, and normalizing to unit length removes it. So, to first order in $\lambda$, $\hat D_\lambda\approx\hat D_0-\lambda b_\perp/\|D_0\|$ (draw $D_0$, add a short perpendicular arrow at its tip, and rescale to length $1$). So the chord $\hat D_\lambda-\hat D_0$ points, in the limit, along $-b_\perp$, and the unit turn direction tends to $-b_\perp/\|b_\perp\|$. Then $M_\lambda=\langle-b,\text{unit turn}\rangle\to\langle b,b_\perp\rangle/\|b_\perp\|=\|b_\perp\|^2/\|b_\perp\|=\|b_\perp\|$, because $\langle\hat D_0,b_\perp\rangle=0$. In E1, $\|b_\perp\|=1.2077$, and the engine gives $M_\lambda=1.098$, $1.169$, $1.204$ and $1.2077$ at $\lambda=0.25$, $0.1$, $0.01$ and $10^{-4}$, while the turn length is $0.298$, $0.115$, $0.0111$ and $0.00011$. (Audit check 1(f) confirms the limit on $200$ random cases.)
:::

### Where it is used {#uses}

- [[t3-rate]], Corollary `stage3_rate` (i): the known piece $\langle-b,\text{turn}\rangle=M_\lambda\|\text{turn}\|$ of the coverage advantage; (ii): Move 1, $D_1=(1-\lambda)D_0-\lambda b$, makes $\langle\bar g_h,D_1\rangle$ linear in $\lambda$.
- [[t3-structural]], through [[t3-rate]]: the hypothesis $M_\lambda>\epsilon_B$.
- [[t3-limits]]: collinear families (E5) and the reversal of E4.
- [[t3-arms]] shows Move 1 as a picture (the figure's arrows-only mode).

## Card

### Statement {#statement}

One update from a parent gain $K$; band $\mathcal B$ frozen at $K$ with $q_{\rm base}(\mathcal B)>0$; $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$, $b=\mathbb E_{q_{\rm tar}}[g_z]$; $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$ with $0<\lambda<1$; descent directions $D_0=-\mathbb E_{q_{\rm base}}[g_z]\ne0$ and $D_1=-\mathbb E_q[g_z]\ne0$. Then $D_1=(1-\lambda)D_0-\lambda b$ and, with band rates $\bar a_i=-\langle b,\hat D_i\rangle$,

$$\begin{aligned}\bar a_1-\bar a_0&=\langle-b,\hat D_1-\hat D_0\rangle\\&=\tfrac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\|\hat D_1-\hat D_0\|^2\\&=M_\lambda\|\hat D_1-\hat D_0\|\ge0,\end{aligned}$$

with equality iff $\hat D_1=\hat D_0$. $M_\lambda$ is the component of $-b$ (not $b$) along the unit turn. The band rate of $D_\lambda=(1-\lambda)D_0-\lambda b$ is nondecreasing in $\lambda$ where $D_\lambda\ne0$; if $D_0=\gamma b$ with $\gamma>0$ it jumps from $-\|b\|$ to $\|b\|$ at $\lambda^\ast=\gamma/(1+\gamma)$.

### Intuition and example {#intuition}

- Mixing makes $D_1$ a weighted average of $D_0$ and $-b$, so the step rotates toward $-b$.
- Two unit arrows and their chord form an isosceles triangle: the tips cast shadows $\pm\tfrac12\|\text{chord}\|^2$ on the chord, and the signs line up.
- One power of the turn goes into $M_\lambda$ because link 4 subtracts an error proportional to one power.
- E1 ($\lambda=0.75$): turn $50.1^\circ$, $\|\text{turn}\|=0.8474$, $\bar a_0=0.6449$, $\bar a_1=1.3404$, $M_\lambda=0.8207$, $M_\lambda\|\text{turn}\|=0.6955$.
- E5: collinear gradients, no turn. E4: a scalar gain can only reverse.

### Assumptions and domain {#assumptions}

- Band and weights frozen at $K$ (linearity, Move 1).
- $q_{\rm base}(\mathcal B)>0$; $0<\lambda<1$; $D_0,D_1\ne0$ (or $D_\lambda\ne0$ for monotonicity).
- Unit directions and shadows in one inner product (Frobenius); $\mathbb E_{q_{\rm base}}\|x\|^2<\infty$, so that $D=-\mathbb E[g_z]$ (automatic on a finite grid).
- About the training band only: no reference law, no coverage, no finite step, equal step lengths.

### Proof sketch {#proof}

1. Linearity with frozen weights: $\nabla F_q=(1-\lambda)\nabla F_{q_{\rm base}}+\lambda b$, so $D_1=(1-\lambda)D_0-\lambda b$.
2. $\bar a_1-\bar a_0=\langle-b,\text{turn}\rangle$; solve 1 for $-\lambda b=\|D_1\|\hat D_1-(1-\lambda)\|D_0\|\hat D_0$ and pair with the turn.
3. Polarization for unit vectors: $\langle\hat D_1,\text{turn}\rangle=-\langle\hat D_0,\text{turn}\rangle=\tfrac12\|\text{turn}\|^2$. Divide by $\lambda$.
4. Monotonicity: $D_{\lambda'}=(1-\beta)D_\lambda-\beta b$ with $\beta=(\lambda'-\lambda)/(1-\lambda)$; every mixture has band law $q_{\rm tar}$.

Status: proved in the notes (T1, T2); audited by an agent (correct; wording fixes F1, F5); report text pending the author's revision; checked numerically (engine tests, audit check 1). Source review pending.

### Where it is used {#uses}

[[t3-rate]] (the known piece $M_\lambda\|\text{turn}\|$, and linearity in $\lambda$), [[t3-structural]] (hypothesis $M_\lambda>\epsilon_B$), [[t3-limits]] (no turn, reversal), [[t3-arms]] (the mixing picture).
