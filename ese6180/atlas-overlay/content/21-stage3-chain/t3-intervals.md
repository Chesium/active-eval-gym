+++
summary = "Before either step is scored, the model at the parent gain brackets every new cost. Expand the cost recursion in the step, keep the constant, linear and signed quadratic terms exactly, and squeeze the rest between plus and minus a bound built by the same recursion from the spectral absolute values of the discarded degree-3 and degree-4 products. Along a unit direction the leftover is cubic in the step length, and a matrix bracket gives a bracket on every cost and on coverage."
prereqs = ["t3-setting", "tool-matrix-order", "tool-taylor"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: Lemma stage3_intervals (model-based cost intervals with a cubic tail) and its proof sketch", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Lemma stage3_intervals (sha256 22ac7cc1); notes 2026-11-19 T10; audit links-5-7.md", review = "pending" },
  { text = "Theorem-chain note T10 (COV-QUAD, with the alternative COV-TAIL) and the certificate-strength note (the signed quadratic prediction with a bounded remainder, and its archive counts)", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, §7 T10 and §8 'COV-ENV' (sha256 e6920e03); discussions/2026-11-18-t3-certificate-strength.md, 'A certificate for the net gain' and 'What changed on the archived families' (sha256 ce84c846)", review = "pending" },
  { text = "The motivating failure: the absolute-curvature envelope and its diagnosis", kind = "personal note", locator = "05_theoretical_results.tex, Proposition stage3_envelope and the paragraph after its proof (sha256 e2b6f9b5); q_and_a.md, the two envelope questions and the first-order exactness question (sha256 548640be)", review = "pending" },
  { text = "Independent agent audit of links 5–7 (Auditor B): the lemma is correct; wording fixes B6; the constants depend on s_max (B2)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, §1, B6, B2, §4, §5 traps 1 and 7–11, §6 row 2; audit/checks/b/b2_t10_bracket.py", review = "pending" },
]
+++

## Textbook

### The question {#question}

[[t3-rate]] compares the two arms by their first-order coverage rates $\dot c_0$ and $\dot c_1$. Those are derivatives at $s=0$. A real step has a length, and the explicit-radius theorem of [[t3-radius]] has to say what coverage is **after** a step of length $s$. To do that it needs, for every condition and both arms, an interval that is certain to contain the new cost. The interval must be computed **before** either step is taken, from the model at the parent gain $K$.

This station builds those intervals. Three requirements shape them.

- **Guaranteed.** The true new cost can never leave the interval. An estimate that is usually close is not enough.
- **Computable at $K$.** One pass of a recursion per plant and per arm gives the center of the interval for every step length $s$. The half-width needs a cheap rerun of one matrix recursion for each $s$ (or, more crudely, $s^3T_i$ from the same single pass, for $s\le s_{\max}$). No new rollout is needed.
- **Signed at second order.** The interval is centered on the cost's own second-order Taylor polynomial in $s$, with the actual sign of its curvature. Only what comes after second order is worst-cased.

The third requirement is the lesson of a failure, told in \ref{envelope}.

### The objects, recalled {#setting}

Everything here is about one plant $\theta$ at a time. From [[t3-setting]]:

- The **condition space** is $\Omega=\Theta\times\mathbb R^n$: a condition $z=(\theta,x)$ is a plant together with a start.
- The gain $K$ is an $m\times n$ matrix, the input is $u=-Kx$, and the **closed loop** is $G_K(\theta)=A(\theta)-B(\theta)K$.
- The **stage weight** is $W_K=Q+K^\top RK$, so each step costs $x_t^\top W_Kx_t$.
- The **$H$-step cost matrix** $P_H(K,\theta)$ comes from the recursion \ref{rec} below, and the cost of the condition $z=(\theta,x)$ is $J(z)=x^\top P_H(K,\theta)\,x$.
- **Homogeneity.** For a start $x=\varsigma\hat x$ with $\|\hat x\|=1$, $J=\varsigma^2\hat J_\theta(\hat x)$, where $\hat J_\theta(\hat x)=\hat x^\top P_H\hat x$ is the **unit cost** ([[tool-polar]]).
- The entries of $P_H(K,\theta)$ are **polynomials in the entries of $K$**, of degree at most $2H$.

The recursion, which this whole station expands, is

$$\begin{aligned}S_0&=0,\\ S_{j+1}&=W_K+G_K(\theta)^\top S_j\,G_K(\theta),\\ S_H&=P_H(K,\theta).\end{aligned} \label{rec}$$

From [[tool-matrix-gradient]] and [[t3-turn]]:

- A **gain change** $\Delta$ is an $m\times n$ matrix. The gradient $g_z=\nabla_KJ(z)$ has the same shape, and the rate of change of $J(z)$ along $\Delta$ is $\frac{d}{dt}J_{K+t\Delta}(z)\big|_{t=0}=\langle g_z,\Delta\rangle_F$ (the directional-derivative theorem).
- The two arms step along unit directions: $K+s\hat D_0$ (background) and $K+s\hat D_1$ (targeted), with $\|\hat D_i\|_F=1$ and a common length $s>0$. In E1, $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$.
- The **alignment** of a unit start with arm $i$ is $a_i=-\langle\hat g,\hat D_i\rangle_F$, the rate at which the step lowers its unit cost.

From [[tool-matrix-order]], four facts about symmetric matrices. Each is proved there for $2\times2$ matrices, and carries over to $n\times n$ given the $n\times n$ spectral theorem, which that station recalls but does not prove:

1. $X\preceq Y$ means $v^\top Xv\le v^\top Yv$ for every vector $v$. For the **spectral absolute value** $|V|$ (same eigenvectors, eigenvalues replaced by their absolute values), $-|V|\preceq V\preceq|V|$.
2. **Congruence preserves the order:** if $X\preceq Y$ then $G^\top XG\preceq G^\top YG$ for every matrix $G$.
3. **Operator norm:** $\|G^\top XG\|_2\le\|G\|_2^2\|X\|_2$, $\|A+B\|_2\le\|A\|_2+\|B\|_2$, and $\|\,|V|\,\|_2=\|V\|_2$.
4. **Brackets become set inclusions:** if $\mathcal L\preceq P\preceq\mathcal U$, then $\{x:x^\top\mathcal Ux\le h\}\subseteq\{x:x^\top Px\le h\}\subseteq\{x:x^\top\mathcal Lx\le h\}$.

From [[t3-acceptance]]: a condition is accepted when $J(z)\le h$, the acceptable set is $S_K=\{z:J(z)\le h\}$, and the **coverage** is $C(K)=\mu(S_K)$ under the reference law $\mu$. The report writes $C_J$ and $S^J_K$.

One letter needs a warning. $E$ below is a matrix, the change of the closed loop. It is not an expectation $\mathbb E$ (audit B1).

### What went wrong before: an absolute-curvature envelope {#envelope}

The first attempt at a finite-step guarantee was Proposition `stage3_envelope` (report §5; `COV-ENV` in the chain note). Fix a condition $z$ and a direction $D$, and write $J_z(r)=J_{K+rD}(z)$ for its cost after a step of length $r$. Taylor's formula with an integral remainder ([[tool-taylor]]) gives

$$\begin{aligned}J_z(s)&=J_z(0)-s\,a_z+\int_0^s(s-r)\,J_z''(r)\,dr\\&\le J_z(0)-s\,a_z+\tfrac12\kappa_z\,s^2,\end{aligned}$$

where $a_z=-J_z'(0)$ is the alignment, and the **curvature constant** $\kappa_z$ is any number at least $\sup_r|J_z''(r)|$ over the whole segment. (The report writes $C_z$; this page keeps $C$ for coverage.) The proposition builds $\kappa_z$ from norms of known matrices. A condition counts as a **guaranteed gain** if it is rejected now and its envelope is below $h$, and as a **possible loss** if it is accepted now and its envelope is above $h$. Gains minus losses bound the coverage change from below.

**It certified nothing.** On the 201 primary-family updates of the recorded study the bound was never positive (largest value $-0.156$), although coverage rose by up to $0.203$ on those updates (report §5, after Proposition `stage3_envelope`). The Q&A on the envelope traced it to the constant: on the primary fixture, $\kappa_z$ was a median $186$ times the true curvature, and at the step actually taken, $\tfrac12\kappa_zs^2$ was a median $30$ times the first-order change $|a_z|s$.

There are two separate defects, and only the first is about loose norms.

1. **The constant is a worst case** over directions of the state and over the whole segment $[0,\bar s]$.
2. **The absolute value throws away the sign of the curvature.** Comparing two arms needs an upper bound on the background arm's coverage, that is, a *lower* bound on its costs, $J_z-s\,a_z-\tfrac12\kappa_zs^2$. For a condition whose cost curves upward, with $J_z''(0)=2k>0$, the truth is about $J_z-s\,a_z+ks^2$, so this lower bound misses by about $(k+\tfrac12\kappa_z)s^2\ge2ks^2$. That error is of order $s^2$: the same order as the curvature effects the comparison is trying to see.

The second defect survives even a perfect constant. Give the envelope the best constant it could possibly have: for each ray of E1, the largest $|J''|$ over a grid of the segment. A grid maximum is at most the true supremum, so this idealized envelope is narrower than any valid one. Then compare the certified head-to-head advantage $\underline C_1-\overline C_0$ with the one this lemma gives (engine, 32 plants × 128 directions; the grid suprema are numerical):

- at $s=0.1$: idealized envelope $0.000835$; signed bracket $0.000999$; true advantage $0.001003$;
- at $s=0.2$: $0.001082$; $0.001741$; $0.001775$;
- at $s=s_{\max}=0.3085$: $0.000638$; $0.002221$; $0.002348$.

Here $s_{\max}=0.3085$ is E1's admissible radius from [[t3-radius]], which the engine checks on a dense grid over all of $\Theta$ (a numerical value). **In E1 (one family, at one gain, at the one step $s_{\max}$)**, the idealized envelope keeps $27.2\%$ of the true advantage, and the signed bracket keeps $94.6\%$. Do not read this as typical. E1 was ranked partly for how well these brackets do (\ref{example}). On the 20 seeded families of the engine's tests (`tests/radius.test.js`; each family's own quadrature law, gain and $s_{\max}$), 4 have no turn (the two arms coincide), and of the 16 others the true advantage at $s_{\max}$ is positive in 10. The signed bracket certifies it in 3 of those, keeping $80\%$, $57\%$ and $33\%$ of it. The idealized envelope certifies it in none. What carries over is the ordering: the signed bracket gave the larger lower bound on the advantage in all 16 families with a nonzero turn. In the other 4 the turn is zero, the two arms coincide and the true advantage is exactly $0$, so there is nothing to certify. (Idealized envelope as above, on a 41-point grid per ray; numerical.)

On one ray, the plant $\theta=1$ and the start direction $(1,0)$ under arm 1 at $s=s_{\max}$, the true unit cost is $5.13775$. The idealized envelope gives $[5.03970,\ 5.13825]$, of width $0.0986$. The signed bracket gives $[5.13731,\ 5.13919]$, of width $0.00188$. On this ray the grid maximum of $|J''|$ is attained at $r=0$, so $\kappa=2k_1$. The envelope's lower end, $\hat J-s\,a_1-k_1s^2$, then sits about two curvature terms, $2k_1s^2=0.0985$, below the truth, which is about $\hat J-s\,a_1+k_1s^2$.

On the archived families the same lesson appears in the certificate-strength note. Of 265 observed joint wins, a plant-wide first-order bound recognized 33, a reset-specific first-order bound 62, and the signed quadratic prediction with a bounded remainder, which is this lemma, recognized 182.

So the requirement is: **keep the exact second-order term with its sign, and worst-case only what comes after it.**

### Why the statement looks like this {#why}

**Goal.** For one plant $\theta$ and one gain change $\Delta$, find matrices $\mathcal L\preceq P_H(K+\Delta,\theta)\preceq\mathcal U$, computable at $K$. Their center should be exact through second order in $\Delta$, and $\mathcal U-\mathcal L$ should be of third order.

**Obstacle.** $P_H(K+\Delta,\theta)$ is a polynomial of degree up to $2H$ in the entries of $\Delta$. Expanding it in full means computing and bounding the $2H-1$ coefficients beyond the linear one. That is the alternative `COV-TAIL` of the chain note: write $P_H(K+t\Delta)=\sum_{k=0}^{2H}P^{(k)}t^k$ and bound $\sum_{k\ge2}|x^\top P^{(k)}x|$. It is valid, but it is centered on the linear prediction and charges the quadratic term as an error, and it gives the two weak “first-order” rows in the archive counts above (plant-wide and reset-specific). Taylor along the step instead needs a derivative bound over a segment, which is the envelope's trap.

**Move 1: expand the recursion, not the sum.** Put the step into the recursion \ref{rec} with a variable $t$. Along the gain $K+t\Delta$, the closed loop and the stage weight are

$$\begin{aligned}G_t&=A-B(K+t\Delta)=G+tE,\\ E&=-B(\theta)\Delta,\\ W_t&=Q+(K+t\Delta)^\top R(K+t\Delta)\\&=W+tW^{(1)}+t^2W^{(2)},\end{aligned}$$

with $G=G_K(\theta)$, $W=W_K$, $W^{(1)}=K^\top R\Delta+\Delta^\top RK$ and $W^{(2)}=\Delta^\top R\Delta$. The recursion becomes $S_{j+1}(t)=W_t+G_t^\top S_j(t)G_t$, and $S_H(t)=P_H(K+t\Delta,\theta)$. Every $S_j(t)$ is a polynomial in $t$ with matrix coefficients. Write $S_{jk}$ for the coefficient of $t^k$.

Now expand $G_t^\top S_j(t)G_t=(G^\top+tE^\top)\,S_j(t)\,(G+tE)$ and read off the coefficient of $t^k$. A term picks $G$ or $tE$ on the left, a coefficient $t^\ell S_{j\ell}$ in the middle, and $G$ or $tE$ on the right. Its degree is the number of $E$'s plus $\ell$. So the coefficient of $t^k$ in $S_{j+1}$ is:

- the matching term of $W_t$;
- $G^\top S_{jk}G$: no $E$, degree kept;
- $E^\top S_{j,k-1}G+G^\top S_{j,k-1}E$: one $E$, one degree added;
- $E^\top S_{j,k-2}E$: two $E$'s, two degrees added.

For $k=0,1,2$ this gives three recursions. They are the first three lines of the lemma.

**Why truncating loses nothing up to degree 2.** Multiplying by $G$ or $tE$ never lowers the degree, and $W_t$ has degree 2. So the coefficients of $t^0,t^1,t^2$ in $S_{j+1}$ are fixed by $S_{j0},S_{j1},S_{j2}$ alone. The terms of $S_j$ of degree 3 or more can only produce degree 3 or more. The truncated recursion therefore returns the **exact** coefficients $S_{H0}$, $S_{H1}$, $S_{H2}$ (audit B6 asks for this sentence).

**Move 2: what is thrown away obeys the same recursion.** Push the truncated $S_{j0}+tS_{j1}+t^2S_{j2}$ through one more step. Of the $2\times3\times2=12$ products, the ones of total degree 3 and 4 are the ones the truncation drops:

- degree 3: $E^\top S_{j2}G$ and $G^\top S_{j2}E$ (one $E$ with $S_{j2}$), and $E^\top S_{j1}E$ (two $E$'s with $S_{j1}$);
- degree 4: $E^\top S_{j2}E$;
- nothing of degree 5 or more, because the largest degree is $1+2+1=4$.

Call their sums $V_{j3}$ and $V_{j4}$. The part of $S_j$ that was already discarded, $Z_j(t)$, is carried by $G_t$ on both sides. So the discarded part obeys

$$Z_{j+1}(t)=G_t^\top Z_j(t)\,G_t+t^3V_{j3}+t^4V_{j4},\qquad Z_0=0 .$$

At $t=1$ this is $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$, with $G_1=G+E$. Old errors travel through the **new** closed loop, and new errors are injected at every step. The matrices $V_{j3}$, $V_{j4}$ are computable at $K$. $Z_j$ is not, because it needs the true cost after the step.

**Move 3: bracket without knowing any sign.** The injected $V$'s may be indefinite. The spectral bracket $-|V|\preceq V\preceq|V|$ replaces each one by a sign-free envelope, and congruence by $G_1$ carries a bracket on $Z_j$ to a bracket on $G_1^\top Z_jG_1$. So the matrix

$$\overline Z_{j+1}=G_1^\top\overline Z_jG_1+|V_{j3}|+|V_{j4}|,\qquad\overline Z_0=0,$$

satisfies $-\overline Z_j\preceq Z_j\preceq\overline Z_j$ at every $j$, by induction. It is the same recursion as $Z_j$, with each injected matrix replaced by its absolute value. Nothing here asks $\Delta$ to be small. **The only absolute values in the whole construction are applied at third and fourth order.** The second-order term $S_{H2}$ is kept exactly, with its sign.

::: figure {#fig-loewner-step}
{{loewner-polar step}}
The induction step of Move 3 on the small numbers of [[tool-matrix-order]]. Here $X$ is the new error $Z_{j+1}$ (blue) and $Y$ is its bound $\overline Z_{j+1}$ (orange): $X$'s curve stays between those of $-Y$ and $Y$. The order is read direction by direction, one polar curve inside another.
:::

**Move 4: why the tail is cubic, and why $\gamma_i$ uses $s_{\max}$.** Along an arm, $\Delta=s\hat D_i$. $E$ and $W^{(1)}$ are linear in $\Delta$, and $W^{(2)}$ is quadratic. So every term in the recursion for $S_{j+1,k}$ has degree exactly $k$ in $s$, and by induction $S_{jk}(s\hat D_i)=s^kS_{jk}(\hat D_i)$. Then $V_{j3}$, built from products of degree 3, scales as $s^3$, and $V_{j4}$ as $s^4$. This is why the degree-3 and degree-4 products must be sorted correctly: the tail argument charges $V_{j3}$ as $s^3$ and $V_{j4}$ as $s^4$.

$\overline Z_H(s\hat D_i)$ itself is **not** $s^3$ times a fixed matrix, because the congruence uses $G_1=G+sE(\hat D_i)$, which depends on $s$. So take norms instead. By the norm facts,

$$\begin{aligned}\|\overline Z_{j+1}\|_2&\le\|G_1\|_2^2\,\|\overline Z_j\|_2+s^3\|V_{j3}(\hat D_i)\|_2\\&\quad+s^4\|V_{j4}(\hat D_i)\|_2 .\end{aligned}$$

Two replacements remove every other dependence on $s$, leaving only the factor $s^3$:

- $s^4\le s_{\max}s^3$;
- $\|G_1\|_2\le\|G\|_2+s\|B(\theta)\hat D_i\|_2\le\gamma_i=\|G\|_2+s_{\max}\|B(\theta)\hat D_i\|_2$.

The constant $T_i$ must serve **every** step length up to $s_{\max}$, so the $s$-dependent quantities are replaced by their largest values on that range. That is why $\gamma_i$ is evaluated at $s_{\max}$, not at $s$ (audit B2). The consequence matters in [[t3-radius]]: $T_i$ depends on the radius chosen, so one fixes $s_{\max}$ first and computes the constants after. In E1 at $\theta=1$, arm 1, $T_1=0.0647$, $0.0829$ and $0.1825$ for $s_{\max}=0.1$, $0.3085$ and $1$. It never decreases as $s_{\max}$ grows.

Unrolling from $\overline Z_0=0$, the term injected at step $j$ passes through the $H-1-j$ later congruences, each costing at most $\gamma_i^2$:

$$\begin{aligned}\|\overline Z_H(s\hat D_i)\|_2&\le s^3\,T_i,\\ T_i&=\sum_{j<H}\gamma_i^{2(H-1-j)}\big(\|V_{j3}\|_2+s_{\max}\|V_{j4}\|_2\big),\end{aligned}$$

with the $V$'s of the **unit** move $\hat D_i$ (audit trap 10). The powers of $s$ were pulled out by hand.

**Move 5: from matrices to masses.** A matrix bracket holds in every direction, so it brackets the cost of every start. Bigger cost means fewer accepted starts, so the sublevel sets nest in reverse: the **upper** matrix $\mathcal U_i$ gives a **lower** bound on coverage (audit trap 1). Probability is monotone under inclusion, so the masses are ordered too.

**What falls out: the center is the cost's own Taylor polynomial.** $S_H(t)$ is $P_H(K+t\Delta)$ written as a polynomial, so $P^{(1)}(\Delta)=S_{H1}$ is its $t$-derivative at $0$, and $x^\top P^{(1)}x$ is the directional derivative of the cost: $\langle g_z,\Delta\rangle_F$. Along $s\hat D_i$, the unit cost after the step is therefore bracketed as

$$\begin{aligned}\hat x^\top P_H(K+s\hat D_i)\hat x&=\hat J-s\,a_i+s^2k_i+z_i,\\ |z_i|&\le\bar z_i=\hat x^\top\overline Z_H\hat x\le s^3T_i,\end{aligned}$$

with $a_i$ the alignment recalled in \ref{setting} (the per-direction rate that [[t3-edge]] averages into $\dot c_i$) and $k_i=\hat x^\top P^{(2)}(\hat D_i)\hat x$, half the second derivative, **with its sign**. Here $z_i=\hat x^\top Z_H\hat x$ is the signed truncation error on this ray, and $\bar z_i=\hat x^\top\overline Z_H\hat x\ge0$ is its bound, the half-width the certificate uses: the pair mirrors the matrices $Z_H$ and $\overline Z_H$. [[t3-radius]] uses the same two letters, $z_i$ and $\bar z_i$, in the same meanings. The truncation degree matches what [[t3-radius]] needs: its second-order coefficient $\chi_2$ is exact, and only its third-order terms are worst-cased.

### Statement {#statement}

::: lemma {#lem-intervals} Model-based cost intervals with a cubic tail (Lemma `stage3_intervals`, with the audit's wording fixes B6 and B2)
Fix a plant $\theta$ and a gain change $\Delta\in\mathbb R^{m\times n}$. Write $G=G_K(\theta)$, $W=W_K$, $E=-B(\theta)\Delta$, $G_1=G+E$, $W^{(1)}=K^\top R\Delta+\Delta^\top RK$ and $W^{(2)}=\Delta^\top R\Delta$. Start from $S_{00}=S_{01}=S_{02}=\overline Z_0=0$, and for $j=0,\dots,H-1$ put

$$\begin{aligned}S_{j+1,0}&=W+G^\top S_{j0}G,\\ S_{j+1,1}&=W^{(1)}+G^\top S_{j1}G\\&\quad+E^\top S_{j0}G+G^\top S_{j0}E,\\ S_{j+1,2}&=W^{(2)}+G^\top S_{j2}G\\&\quad+E^\top S_{j1}G+G^\top S_{j1}E\\&\quad+E^\top S_{j0}E,\\ V_{j3}&=G^\top S_{j2}E+E^\top S_{j2}G+E^\top S_{j1}E,\\ V_{j4}&=E^\top S_{j2}E,\\ \overline Z_{j+1}&=G_1^\top\overline Z_jG_1+|V_{j3}|+|V_{j4}|,\end{aligned} \label{lemma-rec}$$

where $|V|$ is the spectral absolute value, not the entrywise one. Write $P^{(1)}(\Delta)=S_{H1}$ and $P^{(2)}(\Delta)=S_{H2}$. Then:

**(i) Bracket.** $S_{H0}=P_H(K,\theta)$, and the truncation error $Z_H=P_H(K+\Delta,\theta)-P_H(K,\theta)-P^{(1)}(\Delta)-P^{(2)}(\Delta)$ satisfies
$$-\overline Z_H\preceq Z_H\preceq\overline Z_H .$$
This holds for every $\Delta$.

**(ii) Linear term.** For every start $x$, $x^\top P^{(1)}(\Delta)\,x=\langle g_{(\theta,x)},\Delta\rangle_F$.

**(iii) Homogeneity.** For every real $s$: $P^{(1)}(s\Delta)=sP^{(1)}(\Delta)$, $P^{(2)}(s\Delta)=s^2P^{(2)}(\Delta)$, $V_{j3}(s\Delta)=s^3V_{j3}(\Delta)$ and $V_{j4}(s\Delta)=s^4V_{j4}(\Delta)$.

**(iv) Cubic tail.** Let $s_{\max}>0$ be arbitrary and $i\in\{0,1\}$. Put $\gamma_i=\|G\|_2+s_{\max}\|B(\theta)\hat D_i\|_2$ and
$$T_i(\theta)=\sum_{j<H}\gamma_i^{2(H-1-j)}\big(\|V_{j3}\|_2+s_{\max}\|V_{j4}\|_2\big),$$
with $V_{j3}$ and $V_{j4}$ evaluated at the unit move $\Delta=\hat D_i$. Then $\|\overline Z_H(s\hat D_i)\|_2\le s^3\,T_i(\theta)$ for $0<s\le s_{\max}$.

**(v) Certificate masses.** For $s>0$, let $\mathcal U_i(\theta)$ and $\mathcal L_i(\theta)$ be $P_H+P^{(1)}+P^{(2)}\pm\overline Z_H$ at $\Delta=s\hat D_i$. The certificate masses
$$\begin{aligned}\underline C_i(s)&=\mu\{(\theta,x):x^\top\mathcal U_i(\theta)x\le h\},\\ \overline C_i(s)&=\mu\{(\theta,x):x^\top\mathcal L_i(\theta)x\le h\}\end{aligned}$$
satisfy $\underline C_i(s)\le C(K+s\hat D_i)\le\overline C_i(s)$.
:::

**Changes from the report's wording** (audit B6, B2; report text pending the author's revision). The report writes $\mathcal R_j$ for $\overline Z_j$ and $C_J$ for $C$. The statement above adds:

- $S_{H0}=P_H(K,\theta)$;
- that the tail uses the unit-move $V$'s;
- that the certificate sets live in $\Omega$, with $\mathcal U_i$, $\mathcal L_i$ depending on $\theta$;
- that homogeneity holds for every real $s$;
- that $s_{\max}$ is arbitrary, and the tail constant depends on it.

### Proof {#proof}

::: proof
Fix $\theta$ and $\Delta$. Every matrix below is symmetric: $W$, $W^{(1)}$, $W^{(2)}$ are, and each recursion adds congruences $X\mapsto M^\top XM$ of symmetric matrices and pairs $N+N^\top$.

**Step 1: the cost along the line.** For a real number $t$, the gain $K+t\Delta$ has closed loop $A-B(K+t\Delta)=G+tE=G_t$. Its stage weight is $Q+(K+t\Delta)^\top R(K+t\Delta)=W+t(K^\top R\Delta+\Delta^\top RK)+t^2\Delta^\top R\Delta=W_t$. The recursion of [[t3-setting]] at that gain is $S_0(t)=0$, $S_{j+1}(t)=W_t+G_t^\top S_j(t)G_t$, and $S_H(t)=P_H(K+t\Delta,\theta)$. Sums and products of polynomials in $t$ are polynomials, so by induction each $S_j(t)$ is a polynomial in $t$ with matrix coefficients. Let $S_{jk}$ be its coefficient of $t^k$, and $Z_j(t)=S_j(t)-S_{j0}-tS_{j1}-t^2S_{j2}$ its part of degree 3 and higher.

**Step 2: the coefficients obey \ref{lemma-rec}.** Substitute $S_j(t)=S_{j0}+tS_{j1}+t^2S_{j2}+Z_j(t)$ into $G_t^\top S_j(t)G_t$:

$$\begin{aligned}G_t^\top S_j(t)G_t&=(G+tE)^\top\big(S_{j0}+tS_{j1}+t^2S_{j2}\big)(G+tE)\\&\quad+G_t^\top Z_j(t)\,G_t .\end{aligned}$$

Every term of $Z_j(t)$ has degree at least 3. Multiplying by $G$ or by $tE$ on either side keeps or raises the degree, so $G_t^\top Z_j(t)G_t$ has only terms of degree 3 and higher. The first product has 12 terms. Sorting them by degree:

- degree 0: $G^\top S_{j0}G$;
- degree 1: $t\,(G^\top S_{j1}G+E^\top S_{j0}G+G^\top S_{j0}E)$;
- degree 2: $t^2(G^\top S_{j2}G+E^\top S_{j1}G+G^\top S_{j1}E+E^\top S_{j0}E)$;
- degree 3: $t^3(G^\top S_{j2}E+E^\top S_{j2}G+E^\top S_{j1}E)=t^3V_{j3}$;
- degree 4: $t^4E^\top S_{j2}E=t^4V_{j4}$.

Add $W_t=W+tW^{(1)}+t^2W^{(2)}$, which has degree 2. The coefficients of $t^0,t^1,t^2$ in $S_{j+1}(t)$ are exactly the right sides of the first three lines of \ref{lemma-rec}. Setting $t=0$ gives $S_j(0)=S_{j0}$, and $S_j(0)$ is the parent recursion \ref{rec}, so $S_{H0}=P_H(K,\theta)$.

**Step 3: the truncation error.** What is left of $S_{j+1}(t)$ after its first three coefficients is
$$Z_{j+1}(t)=G_t^\top Z_j(t)\,G_t+t^3V_{j3}+t^4V_{j4},\qquad Z_0(t)=0 .$$
Write $Z_j=Z_j(1)$. Then $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$, and, since $S_H(1)=P_H(K+\Delta,\theta)$,
$$Z_H=P_H(K+\Delta,\theta)-S_{H0}-S_{H1}-S_{H2},$$
which is the $Z_H$ of part (i).

**Step 4: Loewner induction, part (i).** Claim: $-\overline Z_j\preceq Z_j\preceq\overline Z_j$ for $j=0,\dots,H$. At $j=0$ all three matrices are $0$. Assume the claim at $j$.

1. Congruence by $G_1$ (fact 2) gives $-G_1^\top\overline Z_jG_1\preceq G_1^\top Z_jG_1\preceq G_1^\top\overline Z_jG_1$.
2. The spectral bracket (fact 1) gives $-|V_{j3}|\preceq V_{j3}\preceq|V_{j3}|$ and the same for $V_{j4}$.
3. Brackets add, because the order is defined direction by direction. Adding the three gives $-\overline Z_{j+1}\preceq Z_{j+1}\preceq\overline Z_{j+1}$.

At $j=H$ this is part (i). No step used the size of $\Delta$.

**Step 5: the linear term, part (ii).** Fix $x$. The number $x^\top S_H(t)x=J_{K+t\Delta}(\theta,x)$ is a polynomial in $t$, with coefficient $x^\top S_{H1}x$ in front of $t$. Its derivative at $t=0$ is therefore $x^\top S_{H1}x$. By the directional-derivative theorem of [[tool-matrix-gradient]], the same derivative is $\langle g_{(\theta,x)},\Delta\rangle_F$.

**Step 6: homogeneity, part (iii).** Replace $\Delta$ by $s\Delta$ for a real $s$. Then $E\mapsto sE$, $W^{(1)}\mapsto sW^{(1)}$, $W^{(2)}\mapsto s^2W^{(2)}$, while $G$ and $W$ do not change. Claim: $S_{jk}(s\Delta)=s^kS_{jk}(\Delta)$ for $k=0,1,2$. It holds at $j=0$. In the recursion for $S_{j+1,k}$, every term is either $W^{(k)}$ (degree $k$) or a product whose factors have degrees adding to $k$: for example $E^\top S_{j,k-1}G$ has $1+(k-1)+0=k$. So each term scales as $s^k$, and so does their sum. In the same way, each term of $V_{j3}$ has degree $3$ and the term of $V_{j4}$ has degree $4$. Nothing assumed $s>0$.

**Step 7: the cubic tail, part (iv).** Let $\Delta=s\hat D_i$ with $0<s\le s_{\max}$. By Step 6, $E=sE_1$ with $E_1=-B(\theta)\hat D_i$, so
$$\|G_1\|_2=\|G+sE_1\|_2\le\|G\|_2+s\|B(\theta)\hat D_i\|_2\le\gamma_i .$$
Write $c_j=\|V_{j3}(\hat D_i)\|_2+s_{\max}\|V_{j4}(\hat D_i)\|_2$. Using fact 3, Step 6 and $s^4\le s_{\max}s^3$,
$$\begin{aligned}\|\overline Z_{j+1}\|_2&\le\|G_1\|_2^2\|\overline Z_j\|_2+\|V_{j3}(s\hat D_i)\|_2+\|V_{j4}(s\hat D_i)\|_2\\&\le\gamma_i^2\|\overline Z_j\|_2+s^3c_j .\end{aligned}$$
By induction, $\|\overline Z_j\|_2\le s^3\sum_{l<j}\gamma_i^{2(j-1-l)}c_l$. It holds at $j=0$, where both sides are $0$. If it holds at $j$, then
$$\begin{aligned}\|\overline Z_{j+1}\|_2&\le\gamma_i^2s^3\sum_{l<j}\gamma_i^{2(j-1-l)}c_l+s^3c_j\\&=s^3\sum_{l<j+1}\gamma_i^{2(j-l)}c_l .\end{aligned}$$
At $j=H$ the sum is $T_i(\theta)$.

**Step 8: certificate masses, part (v).** Fix $s>0$ and apply part (i) at each $\theta$ with $\Delta=s\hat D_i$. It reads $\mathcal L_i(\theta)\preceq P_H(K+s\hat D_i,\theta)\preceq\mathcal U_i(\theta)$. By fact 4, for every $\theta$,
$$\begin{aligned}&\{x:x^\top\mathcal U_i(\theta)x\le h\}\\&\subseteq\{x:x^\top P_H(K+s\hat D_i,\theta)x\le h\}\\&\subseteq\{x:x^\top\mathcal L_i(\theta)x\le h\}.\end{aligned}$$
Taking the union over $\theta$, the same inclusions hold for the subsets of $\Omega$, and the middle set is the acceptable set $S_{K+s\hat D_i}$. The three sets are measurable: $\mathcal U_i$ and $\mathcal L_i$ depend continuously on $\theta$, because $A$ and $B$ do and $V\mapsto|V|$ is continuous, so each set is defined by a continuous function of $(\theta,x)$. Probability is monotone under inclusion, so $\underline C_i(s)\le C(K+s\hat D_i)\le\overline C_i(s)$.
:::

### Worked example: E1 at θ = 1 with H = 2, by hand {#worked}

This continues the hand computation of [[t3-setting]]: the plant $\theta=1$, the gain $K_{\rm E1}=[2.3689\ \ 3.0373]$, $R=0.1$, and the shortened horizon $H=2$ so that every matrix fits on a line. For the gain change take the **unit move** of the targeted arm, $\Delta=\hat D_1=[-0.9468\ \ 0.3218]$, the direction computed for E1 (with $H=6$). The lemma holds for any $\Delta$, so this is a legitimate input. All numbers are from the engine (`RL.coverage.intervals` on E1 with $H$ set to 2), rounded. Sums of rounded entries can differ in the last digit.

**The ingredients.** $B(1)=(0.03125,\ 0.25)^\top$, so $E=-B(1)\hat D_1$ is a column times a row. With $G$ and $W$ from [[t3-setting]]:

$$\begin{aligned}E&=\begin{bmatrix}0.0296&-0.0101\\0.2367&-0.0805\end{bmatrix},\\ G&=\begin{bmatrix}0.9260&0.1551\\-0.5922&0.2407\end{bmatrix},\\ G_1&=G+E=\begin{bmatrix}0.9556&0.1450\\-0.3555&0.1602\end{bmatrix},\\ W&=\begin{bmatrix}1.5611&0.7195\\0.7195&1.9225\end{bmatrix}.\end{aligned}$$

$K^\top\hat D_1$ is a column times a row, with entries $k_a(\hat D_1)_b$. With $R=0.1$:

$$\begin{aligned}W^{(1)}&=0.1\,(K^\top\hat D_1+\hat D_1^\top K)=\begin{bmatrix}-0.4486&-0.2113\\-0.2113&0.1955\end{bmatrix},\\ W^{(2)}&=0.1\,\hat D_1^\top\hat D_1=\begin{bmatrix}0.0896&-0.0305\\-0.0305&0.0104\end{bmatrix}.\end{aligned}$$

**Step $j=0\to1$.** All $S_{0k}$ are $0$, so $S_{10}=W$, $S_{11}=W^{(1)}$, $S_{12}=W^{(2)}$, and $V_{03}=V_{04}=0$. Nothing is discarded: $S_1(t)=W_t$ is exactly quadratic in $t$, and $Z_1=\overline Z_1=0$.

**Step $j=1\to2$, degree 0.** $S_{20}=W+G^\top WG$, which is the $P_2(K_{\rm E1},1)$ of [[t3-setting]]:
$$S_{20}=\begin{bmatrix}2.7849&0.7639\\0.7639&2.1251\end{bmatrix}.$$

**Degree 1, term by term.** $S_{21}=W^{(1)}+G^\top W^{(1)}G+(E^\top WG+G^\top WE)$:

$$\begin{aligned}S_{21}&=\begin{bmatrix}-0.4486&-0.2113\\-0.2113&0.1955\end{bmatrix}+\begin{bmatrix}-0.0843&-0.1200\\-0.1200&-0.0152\end{bmatrix}\\&\quad+\begin{bmatrix}-0.1633&0.1760\\0.1760&-0.1008\end{bmatrix}\\&=\begin{bmatrix}-0.6961&-0.1553\\-0.1553&0.0795\end{bmatrix}.\end{aligned}$$

**Degree 2, term by term.** $S_{22}=W^{(2)}+G^\top W^{(2)}G+(E^\top W^{(1)}G+G^\top W^{(1)}E)+E^\top WE$:

$$\begin{aligned}S_{22}&=\begin{bmatrix}0.0896&-0.0305\\-0.0305&0.0104\end{bmatrix}+\begin{bmatrix}0.1139&0.0074\\0.0074&0.0005\end{bmatrix}\\&\quad+\begin{bmatrix}-0.1646&0.0278\\0.0278&0.0001\end{bmatrix}+\begin{bmatrix}0.1192&-0.0405\\-0.0405&0.0138\end{bmatrix}\\&=\begin{bmatrix}0.1581&-0.0358\\-0.0358&0.0247\end{bmatrix}.\end{aligned}$$

**Degrees 3 and 4, the discarded products.** In units of $10^{-3}$, $V_{13}=(G^\top W^{(2)}E+E^\top W^{(2)}G)+E^\top W^{(1)}E$ and $V_{14}=E^\top W^{(2)}E$:

$$\begin{aligned}V_{13}&=\begin{bmatrix}-10.282&1.413\\1.413&0.227\end{bmatrix}+\begin{bmatrix}7.601&-2.584\\-2.584&0.878\end{bmatrix}\\&=\begin{bmatrix}-2.681&-1.170\\-1.170&1.105\end{bmatrix},\\ V_{14}&=\begin{bmatrix}0.232&-0.079\\-0.079&0.027\end{bmatrix}.\end{aligned}$$

**Their absolute values.** $V_{13}$ is indefinite. Its eigenvalues are $1.438$ along $(-0.2733,\ 0.9619)$ and $-3.014$ along $(0.9619,\ 0.2733)$ (units $10^{-3}$). $V_{14}=0.1\,E^\top\hat D_1^\top\hat D_1E$ is a multiple of $vv^\top$ with $v=E^\top\hat D_1^\top$, so it is positive semidefinite with eigenvalues $0.259$ and $0$, and $|V_{14}|=V_{14}$. Keeping the eigenvectors and flipping the negative eigenvalue gives

$$\begin{aligned}|V_{13}|&=\begin{bmatrix}2.896&0.414\\0.414&1.556\end{bmatrix},\\ \overline Z_2&=|V_{13}|+|V_{14}|=\begin{bmatrix}3.128&0.335\\0.335&1.582\end{bmatrix}\end{aligned}$$

(units $10^{-3}$). Because $Z_1=\overline Z_1=0$, the congruence term vanishes at this step.

**The true error.** The exact cost matrix after the move, from the recursion at $K+\hat D_1$, is
$$P_2(K+\hat D_1,1)=\begin{bmatrix}2.2444&0.5716\\0.5716&2.2305\end{bmatrix},$$
and $Z_2=P_2(K+\hat D_1,1)-S_{20}-S_{21}-S_{22}$ equals, in units of $10^{-3}$,
$$Z_2=\begin{bmatrix}-2.449&-1.249\\-1.249&1.132\end{bmatrix}=V_{13}+V_{14},$$
as Step 3 of the proof predicts for $Z_1=0$ (agreement to $2\times10^{-16}$).

**The bracket.** $\overline Z_2+Z_2$ has smallest eigenvalue $3.29\times10^{-4}>0$. $\overline Z_2-Z_2=|V_{13}|-V_{13}=2\times3.014\times10^{-3}\,u_-u_-^\top$, where $u_-=(0.9619,\ 0.2733)$ is the eigenvector of the negative eigenvalue. This matrix is $\succeq0$ with smallest eigenvalue exactly $0$ (engine: $-1.5\times10^{-16}$, rounding). So the bracket **touches** from above along $u_+=(-0.2733,\ 0.9619)$, at the angle $105.9^\circ$. There $\hat x^\top Z_2\hat x=\hat x^\top\overline Z_2\hat x=1.522\times10^{-3}$. At $H=2$ no smaller sign-free bound can work in that direction.

**One start.** For $\hat x=(1,0)$ read the top-left entries. The parent unit cost is $2.7849$. The linear prediction is $2.7849-0.6961=2.0888$, and the quadratic prediction adds $0.1581$ to get $2.2469$. The true value is $2.2444$, inside the bracket $2.2469\pm0.0031=[2.2437,\ 2.2500]$. The linear prediction alone is off by $0.156$, the quadratic by $0.0024$.

**The linear term is the gradient.** The engine's gradient of this condition's cost, $z=(1,(1,0))$ with $H=2$, is $g_z=[0.7193\ \ {-0.0468}]$. Then $\langle g_z,\hat D_1\rangle_F=0.7193\times(-0.9468)+(-0.0468)\times0.3218=-0.6961$, the top-left entry of $S_{21}$, as part (ii) says.

**A shorter step.** For $\Delta=0.3\,\hat D_1$, homogeneity scales $S_{21}$ by $0.3$, $S_{22}$ by $0.09$, $V_{13}$ by $0.027$ and $V_{14}$ by $0.0081$. The engine confirms each to rounding. The tail constant at $H=2$ has one nonzero term, because $V_{03}=V_{04}=0$:
$$\begin{aligned}T&=\|V_{13}\|_2+s_{\max}\|V_{14}\|_2\\&=3.0135\times10^{-3}+0.3085\times0.2588\times10^{-3}\\&=3.0934\times10^{-3},\end{aligned}$$
with E1's $s_{\max}=0.3085$. Then $0.3^3T=8.352\times10^{-5}$, and the engine's $\|\overline Z_2(0.3\hat D_1)\|_2=8.281\times10^{-5}$ is below it, as part (iv) says.

### The same plant at E1's horizon, H = 6 {#example}

Now the real E1 ($H=6$), still at $\theta=1$ and arm 1. This is the plant $\theta=1$ exactly, which lies between quadrature nodes. [[t3-radius]] works the nearby node $\theta=0.9931$ along the same direction, so its digits differ slightly in the third decimal. The two rays do different jobs: here the ray shows the bracket on the **cost** after the step; there it shows how that bracket becomes a bound on **coverage** along the ray. The engine gives, for the unit move,

$$\begin{aligned}P^{(1)}(\hat D_1)&=\begin{bmatrix}-1.0161&-0.2240\\-0.2240&0.0145\end{bmatrix},\\ P^{(2)}(\hat D_1)&=\begin{bmatrix}0.5176&-0.0079\\-0.0079&0.0492\end{bmatrix}.\end{aligned}$$

For the start direction $\hat x=(1,0)$ this gives $\hat J=5.4025$, $a_1=1.0161$ and $k_1=0.5176$: the cost falls along the step and curves upward. (For arm 0, $a_0=0.5217$ and $k_0=0.1132$.)

**The tail constant.** $\|G\|_2=1.0992$ and $\|B(1)\hat D_1\|_2=0.2519$, so $\gamma_1=1.0992+0.3085\times0.2519=1.1769$. (With one input, $B\hat D$ is a column times a unit row, so $\|B\hat D_i\|_2=\|B\|_2$ for both arms.) The injected norms $\|V_{j3}\|_2$, $\|V_{j4}\|_2$ at the unit move are:

- $j=0$: $0$ and $0$;
- $j=1$: $3.01\times10^{-3}$ and $2.59\times10^{-4}$, the same as at $H=2$, since the first steps of the recursion do not depend on $H$;
- $j=2$: $1.14\times10^{-2}$ and $1.14\times10^{-3}$;
- $j=3$: $1.24\times10^{-2}$ and $1.56\times10^{-3}$;
- $j=4$: $5.86\times10^{-3}$ and $2.18\times10^{-3}$;
- $j=5$: $5.55\times10^{-3}$ and $2.94\times10^{-3}$.

The weights $\gamma_1^{2(5-j)}$ run from $3.68$ at $j=1$ down to $1$ at $j=5$, and $T_1(1)=0.08289$. (The engine's per-plant $T_1$ agrees with this sum to all digits at its quadrature nodes.)

**Costs along the step** (unit start $(1,0)$; true value, then the linear and quadratic predictions, the quadratic's error $\hat x^\top Z_H\hat x$, and the bracket half-width $\hat x^\top\overline Z_H\hat x$):

- $s=0.1$: true $5.30605$; linear $5.30089$; quadratic $5.30606$; error $-1.8\times10^{-5}$; half-width $3.0\times10^{-5}$;
- $s=0.2$: $5.21984$; $5.19928$; $5.21998$; $-1.4\times10^{-4}$; $2.5\times10^{-4}$;
- $s=s_{\max}=0.3085$: $5.13775$; $5.08898$; $5.13825$; $-5.0\times10^{-4}$; $9.4\times10^{-4}$;
- $s=0.5$: $5.02184$; $4.89444$; $5.02383$; $-2.0\times10^{-3}$; $4.2\times10^{-3}$;
- $s=1$: $4.89069$; $4.38638$; $4.90395$; $-1.3\times10^{-2}$; $3.8\times10^{-2}$.

At $s=0.1$ the linear prediction is off by $5.2\times10^{-3}$ and the quadratic by $1.8\times10^{-5}$, about 280 times less. At $s_{\max}$ there are three strengths of remainder:

$$\begin{aligned}\hat x^\top\overline Z_H\hat x&=9.39\times10^{-4}\\&\le\|\overline Z_H\|_2=9.55\times10^{-4}\\&\le s^3T_1=2.43\times10^{-3}.\end{aligned}$$

The certificate uses the first, per direction. The radius theorem of [[t3-radius]] uses the last, which is cruder (audit trap 11). Over all 32 plant nodes and both arms, $\|\overline Z_H\|_2/(s_{\max}^3T_i)$ is at most $0.686$.

**Masses for the whole E1 law** (engine `certificate()`, 32 plants × 128 directions; lower $\le$ true $\le$ upper for arm 0, then arm 1; $C(K)=0.7000$):

- $s=0.1$: arm 0: $0.702573\le0.702575\le0.702576$; arm 1: $0.703575\le0.703577\le0.703578$;
- $s=s_{\max}=0.3085$: arm 0: $0.707437\le0.707489\le0.707545$; arm 1: $0.709766\le0.709838\le0.709872$;
- $s=0.5$: arm 0: $0.711186\le0.711416\le0.711686$; arm 1: $0.713789\le0.714105\le0.714271$.

The certified head-to-head advantage $\underline C_1-\overline C_0$ is $0.000999$, $0.002221$ and $0.002103$, against true advantages of $0.001003$, $0.002348$ and $0.002689$. **Quadrature.** These masses are exact for the 32 × 128 discrete law. As estimates for the continuous law, at the three steps listed: doubling the plant nodes moves the certificate masses by at most $9.2\times10^{-8}$ (at $s=0.5$; $2.1\times10^{-8}$ at $s_{\max}$, $7\times10^{-10}$ at $s=0.1$) and the true coverages by at most $5\times10^{-15}$, and doubling the directions moves every mass by at most $1.3\times10^{-14}$. None of this changes a printed digit. The certificate masses converge more slowly in $\theta$ because $|V|$ has kinks where an eigenvalue of $V$ crosses zero.

**How E1 was chosen, and what that means here.** E1 came from a declared search ([[t3-setting]]; `examples/pinned.json`). Only $1.1\%$ of the 1,536 searched candidates met all four main criteria, among them a turn of at least $15^\circ$. Among those, E1 was **ranked first by the largest $s_\star/s_{\rm end}$**: the guaranteed radius of [[t3-radius]] as a share of the step length at which the true advantage ends (preferring candidates with $\dot c_0>0$). $s_\star$ is built from these brackets' tail constants $T_i$, through $\Lambda_i$, $\Lambda^{\rm sq}_i$ and $\Xi_3$. So E1 passed a turn filter and was then selected partly for how well its brackets do. (The ranking used the old $s_{\max}$; every criterion still holds with the corrected one.) The lemma itself holds on every candidate. How much of the advantage the certificate keeps is a property of E1, and the seeded families in \ref{envelope} show it is often much less.

### See it {#figure}

::: figure {#fig-interval-recursion}
{{interval-recursion}}
**Left:** one step of the recursion, drawn as polar curves of quadratic forms around the dashed zero circle, as in [[tool-matrix-order]]. The thick curve is the true truncation error $\hat x^\top Z_j\hat x$, computed as the exact $P_j(K+s\hat D_i)$ minus the degree-2 truncation. The orange curves are $\pm\hat x^\top\overline Z_j\hat x$. A red arc would mark a direction where the bracket fails; none appears. Move $j$ to step through the recursion, and set $\theta=1$, arm 1, $s=1$, $j=2$ to see \ref{worked}, where the error touches the upper curve at $105.9^\circ$. **Right:** for the start direction at angle $\alpha$ (the slider), the unit cost after the step against $s$: true (thick), linear prediction (dashed), quadratic prediction (thin), and the bracket band (shaded). The dotted line marks $s_{\max}=0.3085$, the engine's admissible radius checked densely over all of $\Theta$ (numerical). “errors” switches to the gaps on log–log axes (it also selects “log s”), where the linear error has slope 2 and the quadratic error and the half-width have slope 3, under the line $s^3T_i$ up to $s_{\max}$.
:::

::: figure {#fig-certificate-ellipses}
{{certificate-ellipses}}
The start plane of one plant after a step of length $s$. The solid ellipse is the true new acceptable set. It lies between the inner certificate set $\{x^\top\mathcal U_ix\le h\}$ (shaded, certainly accepted) and the outer one $\{x^\top\mathcal L_ix\le h\}$ (dashed), so the starts between them are undecided. The gaps are tiny for short steps, so by default they are drawn magnified around the true boundary, by the factor shown; “true scale” removes the magnification. The readout gives this plant's three masses and the engine's certificate masses for the whole law.
:::

### Tight only for short steps {#non-example}

The bracket is valid for every gain change, but it is only useful when the step is short. Three things fail as $s$ grows, at different times.

**The width grows like $s^3$ and then faster.** For arm 1 at $\theta=1$, $\hat x=(1,0)$, the half-width $\hat x^\top\overline Z_H\hat x$ is $3.0\times10^{-5}$ at $s=0.1$, $3.8\times10^{-2}$ at $s=1$, $0.38$ at $s=2$ and $1.58$ at $s=3$. Divided by $s^3$ these are $0.030$, $0.038$, $0.048$ and $0.058$. The growth is faster than cubic for two reasons: the degree-4 injections scale as $s^4$, and $G_1=G+sE$ grows with $s$ and carries $\overline Z$ through $H-1$ congruences. At $s=3$ the first effect is the larger. Rerunning the $\overline Z$ recursion with $G$ in place of $G_1$ gives $0.051$ instead of $0.058$; dropping the $|V_{j4}|$ terms gives $0.037$; doing both gives $0.029$, the purely cubic part (at $s=1$: $0.037$, $0.031$, $0.029$). The bracket still holds at $s=3$, where the truth is $6.892$, inside $[5.437,\ 8.588]$, while the linear prediction says $2.354$.

**The masses spread apart.** For the whole E1 law:

- $s=1$: arm 0: $0.716511\le0.718526\le0.721511$; arm 1: $0.715538\le0.718251\le0.720008$;
- $s=2$: arm 0: $0.694465\le0.712205\le0.751686$; arm 1: $0.673994\le0.695501\le0.716212$.

At $s=1$ the certified advantage is $-0.005973$, while the true one is $-0.000275$: the certificate can no longer tell the arms apart. The engine's scan puts the last step at which the certificate still certifies targeting at $s_{\rm cert}=0.7296$, and the true advantage ends at $s_{\rm end}=0.9746$.

**The cubic tail bound stops holding beyond $s_{\max}$.** For arm 0 at $\theta=1$, $T_0=0.09814$ (with $s_{\max}=0.3085$). At $s=3$, $\|\overline Z_H\|_2=2.785$, which exceeds $s^3T_0=2.650$. Nothing is wrong: part (iv) only promises the tail for $s\le s_{\max}$, where $s^4\le s_{\max}s^3$ and $\|G_1\|\le\gamma_0$ hold. The bracket of part (i) still holds there: the smallest eigenvalues of $\overline Z_H\mp Z_H$ are $2.0\times10^{-3}$ and $7.1\times10^{-3}$. This is audit trap 9: the bracket needs no smallness, only the tail bound does.

### Assumptions and where they enter {#assumptions}

- **The model is known.** $A(\theta)$, $B(\theta)$, $Q$, $R$ and $H$ are known, and the plant is linear, so the cost is the polynomial of Step 1. This is used everywhere. The certificate is computed from the model, not from new rollouts.
- **Linear gain change.** The step is $K+\Delta$ with $\Delta$ fixed before scoring, so $G_t$ and $W_t$ are polynomials of degrees 1 and 2 in $t$ (Step 1).
- **Symmetric matrices and the spectral absolute value.** Steps 4 and 7 use $-|V|\preceq V\preceq|V|$ and $\|\,|V|\,\|=\|V\|$. The entrywise absolute value fails the bracket (audit B6: $V=\begin{bmatrix}0&1\\1&0\end{bmatrix}$).
- **Correct sorting by degree.** The bracket would survive any split of the leftover products between $V_{j3}$ and $V_{j4}$, but the tail does not (Step 7 charges $V_{j3}$ as $s^3$ and $V_{j4}$ as $s^4$). Audit check 2b moved $E^\top S_{j1}E$ into $V_{j4}$: the bracket survived, and the tail failed 550 times, by up to a factor of $4.5$.
- **$0<s\le s_{\max}$, for part (iv) only.** It enters through $s^4\le s_{\max}s^3$ and $\|G_1\|\le\gamma_i$. $s_{\max}$ is chosen first, and $T_i$ depends on it (audit B2).
- **For part (v):** $A$, $B$ continuous in $\theta$ (measurability), and coverage judged by $J\le h$ under a fixed reference law $\mu$. No density, no stability, no positive definiteness is needed here. Those enter in [[t3-radius]], where admissibility keeps the certificate matrices positive on the support of the direction law, so that each certificate set is star-shaped.
- **Exact arithmetic.** The matrix inequalities are exact statements. In float64 they hold to rounding. The engine and the audit allow a tolerance relative to the cost scale.

### Status {#status}

- **Proved in the notes.** T10 (`COV-QUAD`) in the theorem-chain note, with the proof in the certificate-strength note. The report's proof sketch compresses it. The proof above adds the degree-sorting argument and the induction for the tail.
- **Audited by an agent.** Auditor B (`audit/links-5-7.md`) re-derived every formula and found the lemma **correct**, with wording fixes (B6) and the $s_{\max}$ caveat (B2). This is an independent agent's check, not the author's. The source status stays **pending**.
- **Checked numerically.** Audit check 2: the truncated coefficients equal the true ones exactly on a rational instance. On 3,000 random instances there were no bracket violations beyond rounding (worst $7.7\,\varepsilon_{\rm mach}$ times the cost scale), and the tail ratio $\|\overline Z_H\|/(s^3T_i)$ was at most $0.9999998$ over 37,219 points. Parity with the reference `quadratic_model` is at the $10^{-16}$ level ($5.6\times10^{-17}$, $1.1\times10^{-16}$, $6.9\times10^{-18}$). Mutations of the recursion (wrong closed loop, dropped or misplaced terms, an index shift) were all detected. The engine's tests check the bracket on 120 random steps, part (ii), the tail and homogeneity (`tests/radius.test.js`). Passing checks are evidence, not a proof.
- **Report text pending the author's revision** for B6 and B2. This lesson teaches the revised wording and the walkthrough's $\overline Z_j$.

### Exercises {#exercises}

::: question
**One recursion step by hand.** A scalar plant $x_{t+1}=1.2\,x_t+u_t$ has $Q=1$, $R=0.5$, gain $k=0.7$ and horizon $H=2$. The gain change is $\delta=-0.1$. Compute $G$, $E$, $W$, $W^{(1)}$, $W^{(2)}$, then $S_{2k}$ for $k=0,1,2$, $V_{13}$, $V_{14}$, $\overline Z_2$, and the true $P_2$ at $k+\delta$. Check the bracket.
---
$G=1.2-0.7=0.5$, $E=-1\times(-0.1)=0.1$, $W=1+0.5\times0.49=1.245$, $W^{(1)}=2\times0.5\times0.7\times(-0.1)=-0.07$ and $W^{(2)}=0.5\times0.01=0.005$. Step $0\to1$ gives $S_{10}=W$, $S_{11}=W^{(1)}$, $S_{12}=W^{(2)}$. In the scalar case $G^\top XG=G^2X$ and $E^\top XG+G^\top XE=2GEX$, so:

- $S_{20}=W(1+G^2)=1.245\times1.25=1.55625$;
- $S_{21}=W^{(1)}(1+G^2)+2GE\,W=-0.0875+0.1245=0.037$;
- $S_{22}=W^{(2)}(1+G^2)+2GE\,W^{(1)}+E^2W=0.00625-0.007+0.01245=0.0117$;
- $V_{13}=2GE\,W^{(2)}+E^2W^{(1)}=0.0005-0.0007=-0.0002$;
- $V_{14}=E^2W^{(2)}=0.00005$.

So $\overline Z_2=|V_{13}|+|V_{14}|=0.00025$, and $Z_2=V_{13}+V_{14}=-0.00015$. At $k+\delta=0.6$: $G=0.6$, $W=1.18$, $P_2=1.18\times1.36=1.6048$. The check: $1.55625+0.037+0.0117=1.60495$, and $1.6048-1.60495=-0.00015=Z_2$, inside $\pm0.00025$. The engine gives the same numbers. In one dimension $|V|$ is the ordinary absolute value, and the negative $V_{13}$ shows why the bracket must be two-sided.
:::

::: question
**The linear coefficient is a directional derivative.** In \ref{worked}, recompute the top-left entry of $S_{21}$ from its three term matrices, and compare it with $\langle g_z,\hat D_1\rangle_F$ for $g_z=[0.7193\ \ {-0.0468}]$. Why must they agree?
---
$-0.4486-0.0843-0.1633=-0.6962$, which is $-0.6961$ before rounding. $\langle g_z,\hat D_1\rangle_F=-0.6810-0.0151=-0.6961$. They agree because $x^\top S_H(t)x$ is the cost after the step $t\hat D_1$, written as a polynomial in $t$. Its $t$-coefficient is its derivative at $0$, and the directional-derivative theorem says that derivative is $\langle g_z,\hat D_1\rangle_F$ (part (ii)).
:::

::: question
**Which products land in $V_{j3}$ and $V_{j4}$?** List the 12 products in $(G+tE)^\top(S_{j0}+tS_{j1}+t^2S_{j2})(G+tE)$ by degree. Why is there no $V_{j5}$? What goes wrong if $E^\top S_{j1}E$ is filed under $V_{j4}$?
---
A product picks $G$ (degree 0) or $tE$ (degree 1) on each side and $t^\ell S_{j\ell}$ in the middle, so its degree is the number of $E$'s plus $\ell$. Degree 0: $GS_0G$. Degree 1: $GS_1G$, $ES_0G$, $GS_0E$. Degree 2: $GS_2G$, $ES_1G$, $GS_1E$, $ES_0E$. Degree 3: $ES_2G$, $GS_2E$, $ES_1E$. Degree 4: $ES_2E$. That is $1+3+4+3+1=12$. The largest degree is $1+2+1=4$, so there is no fifth. Filed under $V_{j4}$, the term $E^\top S_{j1}E$ would still be bracketed by its absolute value, so part (i) survives. But the tail would charge it as $s^4\le s_{\max}s^3$ when it really scales as $s^3$. For $s_{\max}<1$ that undercounts it. Audit check 2b found 550 tail violations this way, by up to a factor of $4.5$.
:::

::: question
**Why is the $H=2$ tail so tight?** In \ref{worked}, $\|\overline Z_2(0.3\hat D_1)\|_2=8.281\times10^{-5}$ against $0.3^3T=8.352\times10^{-5}$. Name the two places where the bound can lose, and say which is active here. At $H=6$ a third place appears. Which?
---
At $H=2$, $\overline Z_2=|V_{13}|+|V_{14}|$ with no congruence. The bound loses (1) in the triangle inequality $\|\,|V_{13}|+|V_{14}|\,\|\le\|V_{13}\|+\|V_{14}\|$, and (2) in $s^4\le s_{\max}s^3$, which charges $V_{14}$ at $0.3085$ instead of $0.3$. Both are small: $V_{14}$ is about a twelfth of $V_{13}$, and $0.3$ is close to $0.3085$. At $H=6$, each earlier injection passes through congruences by $G_1$, and the bound replaces each by the factor $\gamma_1^2\ge\|G_1\|^2$. That ignores the directions in which $G_1$ shrinks vectors, and it uses $s_{\max}$ inside $\gamma_1$. This is why the ratio at $s_{\max}$ is at most $0.686$ there.
:::

::: question
**An upper cost bound is a lower coverage bound.** At $\theta=1$, $\hat x=(1,0)$, arm 1, $s=s_{\max}$, the unit-cost bracket is $[5.137314,\ 5.139191]$ and the truth is $5.137753$, with $h=10.1612$ and Gaussian starts, $F(r)=1-e^{-r^2/2}$. Compute the three threshold radii and the three accepted shares on this ray, and say which bound each one is.
---
The radius is $\sqrt{h/y}$ and the share is $F=1-e^{-h/(2y)}$. For the upper cost $5.139191$: radius $1.406129$, share $0.627903$, the **lower** coverage bound. For the truth $5.137753$: $1.406326$ and $0.628006$. For the lower cost $5.137314$: $1.406386$ and $0.628037$, the **upper** coverage bound. A larger unit cost means a smaller threshold radius and fewer accepted starts. The parent ray had $\hat J=5.402499$, radius $1.371435$ and share $0.609535$, so even the lower bound certifies that this ray gains.
:::

::: question
**Signed versus absolute.** Suppose a ray's unit cost after a step is exactly $\hat J-sa+ks^2$, with $a=1$ and $k=-0.5$. Suppose also that the degree-3 and degree-4 products vanish, as they do for $H=1$, where $P_1=W_K$ is exactly quadratic in $K$. (That one ray's cost is exactly quadratic would not be enough: other directions and the cross terms can still carry $V_{j3}$ and $V_{j4}$.) Give the interval at $s=0.2$ from an absolute-curvature envelope with the best constant $\kappa=\sup|J''|$, and from this lemma. What is each one's width?
---
$J''=2k=-1$, so the best constant is $\kappa=1$. The envelope gives $\hat J-0.2\pm\tfrac12\times1\times0.04=\hat J-0.2\pm0.02$, of width $0.04$. The truth, $\hat J-0.2-0.02$, sits at its lower end. With the degree-3 and degree-4 products zero, $\overline Z=0$, and this lemma gives the single point $\hat J-0.22$, of width $0$. An absolute term of order $s^2$ cannot know which way the cost bends. The signed term does, and only what comes after it needs a bound.
:::

### Where it is used {#uses}

- **[[t3-radius]], Theorem `stage3_radius`.** On each ray, the unit cost after the step is $\hat J-s\,a_i+s^2k_i$ up to $\pm\hat x^\top\overline Z_H\hat x$, and $|\hat x^\top\overline Z_H\hat x|\le s^3T_i$ for $s\le s_{\max}$. The certificate masses of part (v) are the quantities the theorem bounds. The exact second-order term is what makes $\chi_2$ exact. $T_i$ enters $\Lambda_i$, $\mathcal T_i$ and $\Xi_3$.
- **[[t3-grid-certificates]].** On finite grids, the intervals feed the net-coverage certificate (`COV-NET`, T11): target lower mass against background upper mass, with no rates or radii.
- **[[t3-limits]].** How conservative the certificate is: $s_{\rm cert}$ against the end of the true advantage.

## Card

### Statement {#statement}

Fix a plant $\theta$ and a gain change $\Delta$. Put $E=-B\Delta$, $G_1=G+E$, $W^{(1)}=K^\top R\Delta+\Delta^\top RK$ and $W^{(2)}=\Delta^\top R\Delta$. Run the degree-$\le2$ recursions for $S_{j0},S_{j1},S_{j2}$ together with

$$\begin{aligned}V_{j3}&=G^\top S_{j2}E+E^\top S_{j2}G+E^\top S_{j1}E,\\ V_{j4}&=E^\top S_{j2}E,\\ \overline Z_{j+1}&=G_1^\top\overline Z_jG_1+|V_{j3}|+|V_{j4}|,\end{aligned}$$

with $|V|$ spectral. Then $S_{H0}=P_H(K,\theta)$ and $-\overline Z_H\preceq P_H(K+\Delta)-S_{H0}-S_{H1}-S_{H2}\preceq\overline Z_H$ for **every** $\Delta$. Also $x^\top S_{H1}x=\langle g_z,\Delta\rangle_F$, and $S_{Hk}(s\Delta)=s^kS_{Hk}(\Delta)$ for real $s$. For $0<s\le s_{\max}$,

$$\begin{aligned}\|\overline Z_H(s\hat D_i)\|_2&\le s^3T_i,\\ T_i&=\sum_{j<H}\gamma_i^{2(H-1-j)}\big(\|V_{j3}\|+s_{\max}\|V_{j4}\|\big),\end{aligned}$$

with unit-move $V$'s and $\gamma_i=\|G\|+s_{\max}\|B\hat D_i\|$. With $\mathcal U_i,\mathcal L_i=S_{H0}+S_{H1}+S_{H2}\pm\overline Z_H$ at $s\hat D_i$: $\underline C_i(s)=\mu\{x^\top\mathcal U_ix\le h\}\le C(K+s\hat D_i)\le\overline C_i(s)=\mu\{x^\top\mathcal L_ix\le h\}$.

### Intuition and example {#intuition}

- Expand the cost recursion in the step and keep three coefficients. Truncation is exact up to degree 2 because multiplication never lowers the degree.
- What is dropped obeys the same recursion, driven by the degree-3 and degree-4 products. Replace each by $|V|$ and push it through the same congruence.
- The center is the cost's own Taylor polynomial: linear term $=$ gradient, quadratic term $=$ signed curvature. The only absolute values are at third and fourth order.
- The previous envelope put an absolute value at second order and certified nothing (0 of 201 updates).
- E1, $\theta=1$, $\hat x=(1,0)$, arm 1, $s=s_{\max}=0.3085$: true $5.13775$, linear $5.08898$, quadratic $5.13825$, bracket $\pm9.4\times10^{-4}$, $s^3T_1=2.43\times10^{-3}$. Whole law: $\underline C_1-\overline C_0=0.002221$ against the true $0.002348$.

### Assumptions and domain {#assumptions}

- Known linear model, known $Q$, $R$, $H$; a fixed gain change $\Delta$.
- $|V|$ is the spectral absolute value. $V_{j3}$, $V_{j4}$ are sorted by exact degree; the tail needs this, the bracket does not.
- Bracket and masses: any $\Delta$, any length. Cubic tail: $0<s\le s_{\max}$, with $\gamma_i$, $T_i$ computed at the chosen $s_{\max}$ (audit B2).
- No density, stability or positive definiteness is needed here; those enter in [[t3-radius]].

### Proof sketch {#proof}

1. Along $K+t\Delta$: $G_t=G+tE$, $W_t=W+tW^{(1)}+t^2W^{(2)}$, $S_{j+1}(t)=W_t+G_t^\top S_j(t)G_t$.
2. Sort the 12 products by degree. Degrees $\le2$ give the recursions. Degrees 3 and 4 give $V_{j3}$, $V_{j4}$. At $t=1$, $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$.
3. Loewner induction: $-|V|\preceq V\preceq|V|$, congruence preserves $\preceq$, brackets add.
4. Homogeneity: $S_{jk}\propto s^k$, $V_{j3}\propto s^3$, $V_{j4}\propto s^4\le s_{\max}s^3$. With $\|G_1\|\le\gamma_i$, unroll $\|\overline Z_{j+1}\|\le\gamma_i^2\|\overline Z_j\|+s^3c_j$.
5. Bracket → cost bracket for every $x$ → reversed set inclusions → monotone $\mu$.

Status: proved in the notes (T10); audited by an agent (correct; wording fixes B6, caveat B2; bracket checked to machine precision; parity with `quadratic_model` at $10^{-16}$); report text pending the author's revision. Source review pending.

### Where it is used {#uses}

[[t3-radius]] (unit-cost bounds with an exact second-order term and an $s^3T_i$ tail; certificate masses), [[t3-grid-certificates]] (net-coverage certificates on grids), [[t3-limits]] (conservatism of the certificate).
