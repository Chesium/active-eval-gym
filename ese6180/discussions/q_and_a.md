# Questions and answers

Short answers to questions raised while reading the discussion notes.

## Why is Stage 2's coverage statement "one-sided"?

Asked about [the T2/T3 note](2026-11-11-t2-t3-coverage-bound-and-targeting.md), Section 0.

**Short answer:** it counts only losses. It bounds how much coverage the update can lose, but it
never credits any gain. So it can show that coverage did not fall by much, but it can never show
that coverage rose.

**Detail.** `thm:stage2_cost_regression` starts from an exact identity with two terms:

$$
C_J(K^+)-C_J(K)=\underbrace{\mu(S_{K^+}^J\setminus S_K^J)}_{\text{gained}}
-\underbrace{\mu(S_K^J\setminus S_{K^+}^J)}_{\text{lost}}.
$$

The theorem then drops the gained term, which is at least zero, and bounds the lost term by the
loss band:

$$
C_J(K^+)-C_J(K)\ \ge\ -\mu\{z:\ h-b_J(\theta;\Delta K)<J_{H,K}(z)\le h\}.
$$

The right side is never positive. The best this bound can report is "no loss", never "a gain".
It also cannot use the step direction, because $b_J$ depends only on $\|\Delta K\|_2$.

In practice the bound is also vacuous:

- **Too loose:** $b_J$ is about 50 times the actual cost change.
- **Covers everything:** in all 201 recorded updates the band contains every accepted condition,
  so the bound is $-C_J(K)$.

**How T2 differs.** T2's envelope bound keeps both terms. It subtracts the possible losses
$\mu(\mathcal R(s))$ and adds the guaranteed gains $\mu(\mathcal A(s))$. Both depend on the
direction through the alignment $a_z$, so the bound can come out positive.

## What is "alignment" for, and why define it with a Frobenius inner product?

Asked about [the T2/T3 note](2026-11-11-t2-t3-coverage-bound-and-targeting.md), Section 1.

**Short answer:** the alignment $a_z=-\langle\nabla_KJ_z,D\rangle_F$ is how fast condition $z$'s
cost falls when the gain moves along $D$. Its sign says whether the update helps or hurts $z$, and
its size says how fast. The Frobenius inner product is the ordinary dot product on gain matrices,
the one the gradient is defined with.

**Why define it.** Along the ray $K+sD$, a first-order expansion gives

$$
J_{H,K+sD}(z)=J_z+s\,\langle\nabla_KJ_z,D\rangle_F+O(s^2)=J_z-s\,a_z+O(s^2).
$$

This turns a matrix question, "does this gain change help $z$?", into one number per condition.
That number is what decides threshold crossings for small steps:

- a rejected $z$ with excess $e_z$ is gained after about $e_z/a_z$, if $a_z>0$;
- an accepted $z$ with slack $\sigma_z$ is lost after about $\sigma_z/|a_z|$, if $a_z<0$.

It also shows exactly what descent of $F_q$ promises. Since $D=-\sum_zq(z)\nabla_KJ_z$,

$$
\sum_zq(z)\,a_z=\langle D,D\rangle_F=\|D\|_F^2\ \ge0.
$$

The update helps on average under the training law $q$. Individual $a_z$ can still be negative,
which is conflict, and nothing is promised on average under the evaluation law $\mu$.

**Why the Frobenius inner product.**

- **It is the plain dot product.** $\langle A,B\rangle_F=\operatorname{tr}(A^\top B)=\sum_{ij}A_{ij}B_{ij}$
  is the Euclidean dot product once the $m\times n$ gain is flattened into $\mathbb R^{mn}$. It is
  the inner product in $J(K+\Delta)=J(K)+\langle\nabla_KJ,\Delta\rangle_F+o(\|\Delta\|)$, so it
  is what makes $\nabla_KJ$ a gradient. It also makes $D=-\nabla F_q$ the steepest-descent
  direction in $\|\cdot\|_F$, and it puts $\|D\|_F^2$ into the Armijo condition.
- **It gives angles.** Write $a_z=\|\nabla_KJ_z\|_F\|D\|_F\cos\angle(-\nabla_KJ_z,D)$. The angle
  compares the direction $z$ "wants" with the direction the update takes, and $a_z>0$ exactly when
  that angle is below $90^\circ$. In the same way, the Gram entries
  $\Gamma_{zz'}=\langle\nabla J_z,\nabla J_{z'}\rangle_F$ measure how much two conditions agree.
- **The operator norm cannot do this.** It does not come from an inner product, so it gives no
  angles. The safety test uses $\|\cdot\|_2$ for a different job: bounding $\|B\Delta Kx\|$ for
  every state.

**What the geometry does and does not affect.** For a fixed $D$, $a_z$ is just the derivative of
$J_z$ along $D$, and it is the same in any inner product. The Frobenius choice enters through how
$D$ is computed, and through the cosines and $\Gamma$ used in T3. Under a weighted inner product,
the gradient, $D$, and "steepest" would all change.

## What are the upper envelope $\mathcal U_z(s)$ and $C_z$ for, and why are they defined that way?

Asked about `prop:stage3_envelope` in the research note and
[the T2/T3 note](2026-11-11-t2-t3-coverage-bound-and-targeting.md), Section 2.3.

**Short answer:** we want to know, *before* taking a step, whether each condition will be
acceptable after it. The envelope is a guaranteed upper bound on a condition's new cost, valid for
every step size up to $\bar s$. It is built from three pieces: the old cost, the old slope $-a_z$,
and a worst-case bend $C_z$. $C_z$ bounds the second derivative of that cost along $D$, using only
norms of known matrices.

### Why an *upper* bound on the new cost

Acceptability is a sublevel set, $J\le h$. An upper bound $\mathcal U_z(s)\ge J_{H,K+sD}(z)$ gives
a certain answer in one direction only:

- if $\mathcal U_z(s)\le h$, then $z$ is certainly acceptable after the step. For a rejected $z$
  this is a **guaranteed gain**, $\mathcal A(s)$;
- if $\mathcal U_z(s)>h$ for an accepted $z$, a loss cannot be ruled out. This is a **possible
  loss**, $\mathcal R(s)$.

Guaranteed gains minus possible losses is a lower bound on the coverage change, which is what is
needed to certify that coverage rises. A lower envelope would do the reverse: it would give
certain losses and possible gains, hence an upper bound on the change. That could show a target
*fails*, but it cannot certify improvement.

The first-order prediction $J_z-sa_z$ is not enough on its own. It is an estimate that can err in
either direction, not a guarantee.

### Why a quadratic in $s$

Write $\phi(r)=J_{H,K+rD}(z)$ for the cost along the ray. Taylor's formula with integral remainder
gives

$$
\phi(s)=\underbrace{\phi(0)}_{J_z}+s\underbrace{\phi'(0)}_{-a_z}+\int_0^s(s-r)\,\phi''(r)\,dr
\ \le\ J_z-s\,a_z+\tfrac12s^2\sup_{0\le r\le s}|\phi''(r)|.
$$

$J_z$ and $a_z$ are known from the old rollout and gradient. The only unknown is how much the
cost curve bends between $0$ and $s$. $C_z$ is a bound on that bend, valid over the whole segment
$[0,\bar s]$:

$$
\mathcal U_z(s)=J_z-s\,a_z+\tfrac12C_zs^2.
$$

It is called an *envelope* because the parabola lies above the true cost curve along the whole
segment, touching it at $s=0$ with the same slope. This is the descent-lemma idea, applied to one
condition and one direction rather than as one smoothness constant for the whole objective. A
separate constant for each condition matters because each condition has its own threshold crossing,
and a single global constant would be set by the worst condition.

**What the shape tells us.** The parabola is lowest at $s=a_z/C_z$, with value
$J_z-a_z^2/(2C_z)$. With slope $a_z$ and bend $C_z$, the guaranteed decrease of a condition's cost
is therefore at most $a_z^2/(2C_z)$. This gives the reach condition $e_z\le a_z^2/(2C_z)$ for a
guaranteed gain, and the crossing windows $s_z^\pm$ are where the parabola meets $h$.

### Why $C_z$ is defined by those recursions

We need $\sup_r|\phi''(r)|$ without new rollouts, so every piece of $\phi''$ is bounded by a norm.

1. **Differentiate the cost.** With $x_t=G_r^tx$ and $W_r=Q+K_r^\top RK_r$, the cost is
   $\phi(r)=\sum_tx_t^\top W_rx_t$. The product rule gives
   $$
   (x_t^\top W_rx_t)''=2x_t'^\top W_rx_t'+2x_t^\top W_rx_t''+4x_t^\top W_r'x_t'+x_t^\top W_r''x_t.
   $$
   This is why $C_z$ has the terms $2w_0(U_t^2+X_tV_t)+4w_1X_tU_t+w_2X_t^2$: each one replaces a
   vector by its bound and a matrix by its norm.
2. **Differentiate the dynamics.** $G_r=G_K-rBD$, so
   $$
   x_{t+1}=G_rx_t,\qquad x_{t+1}'=G_rx_t'-BD\,x_t,\qquad x_{t+1}''=G_rx_t''-2BD\,x_t'.
   $$
   Taking norms, with $\|G_r\|_2\le\overline M_\theta$ and $\|BD\|_2=\beta_\theta$, gives the
   recursions for $X_t$, $U_t$ and $V_t$. They start from $U_0=V_0=0$ because the reset does not
   depend on $K$.
   - $X_t$ bounds the size of the state.
   - $U_t$ bounds how far the state moves per unit step. The perturbation $BD$ injects
     $\beta_\theta X_t$ at each time step, and the loop carries earlier injections forward with
     factor $\overline M_\theta$.
   - $V_t$ bounds how that sensitivity itself changes, which is the curvature of the trajectory.
3. **Bound the weights.** $W_r'=D^\top RK_r+K_r^\top RD$ and $W_r''=2D^\top RD$, which give $w_1$
   and $w_2$. $w_0$ bounds $W_r$ itself.
4. **Make it uniform over the segment.** For $r\le\bar s=\kappa/\|D\|_2$ we have
   $\|rD\|_2\le\kappa$. This is why $\kappa$ appears in
   $\overline M_\theta=\max\{1,\|G_K\|_2+\|B\|_2\kappa\}$ and in $\bar k=\|K\|_2+\kappa$. The floor
   at 1 only keeps powers increasing; the recursion does not need it.

**Why not use the exact curvature?** The exact $\phi''(0)$ is computable from the old trajectory,
but the envelope needs a bound over the *whole* segment. The recursion gives one in closed form,
with explicit constants, so theorem conditions such as $a_z^2\ge2C_ze_z$ can be checked.

**Cost of this choice:** every inequality is worst case. Several things inflate $C_z$:

- it ignores the directions of vectors and matrices;
- it uses $\kappa$ instead of the actual step radius;
- the norm powers $\overline M_\theta^t$ never decay, even for a stable loop.

On the primary fixture this makes $C_z$ a median 186 times the true curvature, and the bound
becomes vacuous. Tighter versions are in the T2/T3 note, Section 2.5.

## Is the envelope a second-degree Taylor polynomial in $s$, with $a_z$ and $C_z$ coming from differentiating the cost along the trajectory?

Asked as a follow-up to the previous entry.

**Short answer:** almost, with two corrections.

1. **It is a bound, not an approximation.** $\mathcal U_z(s)$ is the first-order Taylor polynomial
   plus a worst-case bound on the remainder. Its first two coefficients are exact Taylor
   coefficients at $s=0$. The third is not.
2. **$a_z$ is an exact derivative; $C_z$ is a bound.** $a_z$ is the exact first derivative at
   $s=0$. $C_z$ is not the second derivative at $s=0$. It bounds the second derivative over the
   whole segment $[0,\bar s]$.

**Correction 1 in detail.** Compare the second-degree Taylor polynomial with the envelope:

$$
T_2(s)=J_z-s\,a_z+\tfrac12\phi''(0)\,s^2,
\qquad
\mathcal U_z(s)=J_z-s\,a_z+\tfrac12C_z\,s^2,
\qquad
C_z\ \ge\ \sup_{0\le r\le\bar s}|\phi''(r)|.
$$

Here $\phi(s)=J_{H,K+sD}(z)$.

- $T_2$ is the better approximation, but it can fall below the true cost. It would then certify a
  gain that does not happen.
- $\mathcal U_z$ is never below the true cost on the segment, because Taylor's remainder satisfies
  $\int_0^s(s-r)\phi''(r)\,dr\le\tfrac12s^2\sup|\phi''|$. That guarantee is what lets a "guaranteed
  gain" mean guaranteed.
- $\phi$ is in fact a polynomial of degree at most $2H$ in $s$. Its Taylor series is finite but has
  nonzero higher terms; $C_z$ absorbs all of them into one worst-case quadratic.

**Correction 2 in detail.** Both quantities come from differentiating the cost through the
trajectory, but they are used differently.

- **$a_z=-\phi'(0)$, an exact value.** The chain rule goes through every state $x_t$, which
  depends on $K$ through the closed loop, and through every input $u_t=-Kx_t$. This is the forward
  sensitivity computed in `cost_gradients`, evaluated on the old trajectory.
- **$C_z$, a norm bound.** $\phi''$ is differentiated symbolically: the product rule on
  $x_t^\top W_rx_t$, plus the derivative recursions for $x_t'$ and $x_t''$. Then every vector and
  matrix is replaced by a norm bound that holds at every $r$ in the segment. It is never evaluated
  at a point. The exact value $\phi''(0)$ is available from `directional_derivatives`, but it alone
  does not bound the remainder.

**A middle option.** Use the exact $\phi''(0)$ in the quadratic term, and put the worst case one
order higher:

$$
\mathcal U^{(3)}_z(s)=J_z-s\,a_z+\tfrac12\phi''(0)\,s^2+\tfrac16C^{(3)}_z\,s^3.
$$

This keeps the guarantee and makes the Taylor part exact to second order. This is route (c) in
Section 2.5 of the T2/T3 note.

## What does the first-order exactness claim (T2/T3 note, Section 2.4) actually prove, and how does it relate to $C_z$?

**Short answer:** it compares two curves as the step size $s$ shrinks to 0: the true coverage
change $\Delta C(s)=C_J(K+sD)-C_J(K)$, and our lower bound $L(s)$. Both go to 0. The claim is that
they go to 0 **at the same rate**, so the bound is wrong only by a term of order $s^2$. $C_z$
affects only that $s^2$ term.

- **What it means:** for small enough steps, a loose $C_z$ can never be the reason the bound fails
  to certify a gain.
- **What $C_z$ does decide:** how small "small enough" is.

### The picture

Line up all conditions by their old cost, and mark the threshold $h$. A step of size $s$ moves each
condition's cost by about $-s\,a_z$. Only conditions within about $s|a_z|$ of $h$ can change status:

- a rejected condition just above $h$ with $a_z>0$ drops below $h$, and is **gained**;
- an accepted condition just below $h$ with $a_z<0$ rises above $h$, and is **lost**.

Everything else keeps its status. So for small $s$ the coverage change is decided entirely by
conditions near the threshold.

### Statement 1: the true change is $s$ times a rate

The mass of conditions inside a thin strip of cost width $\delta$ around $h$ is about
$f_J(h)\,\delta$, where $f_J(h)$ is the density of costs at $h$: how many conditions sit at the
threshold per unit of cost. Each such condition crosses if it lies within $s|a_z|$ of $h$, on the
side its alignment pushes it across. Adding up gains minus losses,

$$
\Delta C(s)\approx s\cdot\underbrace{f_J(h)\;\mathbb E_\mu[a_z\mid J_z=h]}_{\dot c(D)}.
$$

In words: the rate is the density of conditions on the threshold times their average alignment.
Conditions away from the threshold do not enter at all. This is the part T3 builds on.

### Statement 2: the bound has the same rate

The bound uses the same crossing rule, but with the pessimistic cost $\mathcal U_z(s)$ in place of
the true new cost:

| | Counted as gained if | Counted as lost if |
| --- | --- | --- |
| True change (to first order) | $e_z\le s\,a_z$ | $\sigma_z<-s\,a_z$ |
| Bound $L(s)$ | $e_z\le s\,a_z-\tfrac12C_zs^2$ | $\sigma_z<-s\,a_z+\tfrac12C_zs^2$ |

The only difference is the extra margin $\tfrac12C_zs^2$. The bound demands that a gained condition
clear $h$ by that much more, and it counts a condition as possibly lost if it is within that much
more of $h$.

**This is where $C_z$ enters.** The conditions the bound misclassifies lie in a strip of cost width
$\tfrac12C_zs^2$ around $h$. Their mass is about $f_J(h)\cdot\tfrac12C_zs^2$, which is of order
$s^2$. Dividing by $s$ and letting $s\to0$, that error disappears:

$$
\frac{L(s)}{s}=\dot c(D)-O\big(f_J(h)\,C_z\,s\big)\ \longrightarrow\ \dot c(D).
$$

The only property of $C_z$ the proof uses is that it is **finite near the threshold**. It does not
matter how loose it is. A constant 186 times too large is still a constant, so its error is still
of order $s^2$.

### What it does *not* say: the step size at which the bound works

The bound is useful only while the first-order term beats the curvature penalty. Roughly, the gain
term $s\,a_z$ must outweigh $\tfrac12C_zs^2$, so $s$ must be below about $2a_z/C_z$. A looser
$C_z$ shrinks this range. On the primary fixture:

- **With the implemented $C_z$:** at the step actually taken, $\tfrac12C_zs^2$ is a median 30 times
  $|a_z|s$. The step is far outside the range, and the bound is $-0.539$.
- **With the true curvature:** the ratio is about $30/186\approx0.16$. The step is inside the range,
  and the bound is $+0.086$, against an actual $+0.090$.

So Statement 2 says the *structure* of the bound is right. Tightening $C_z$ is what makes it
work at the step sizes we actually take.

### Why the assumptions

Here $\mathcal X_0$ is the set of resets: the ball of radius $r_0$ in the midterm, and the unit
circle in the studies. Statement 1 needs "mass in a strip of width $\delta$ is about
$f_J(h)\delta$". That holds when, for each plant, the reset distribution has a density on
$\mathcal X_0$ and the cost $x\mapsto J_{H,K}(\theta,x)$ is not flat at level $h$. That is
assumption (R).

On a finite grid it fails. There are no conditions strictly between grid points, so the coverage
change jumps rather than growing like $s$, and the rate is replaced by "which crossing happens
first". If some conditions sit exactly at $h$ with $a_z<0$, they are lost immediately, and
$\Delta C(s)$ does not even tend to 0. That is the safe descent example.

## What does the mixture weight $\lambda$ do in the background-versus-boundary comparison? Is it needed?

**Short answer:** it encodes the original idea: shift the training law *toward* the boundary
without dropping everything else. It is not excessive, for two reasons.

- **The arms are already mixtures.** The "boundary" arm in every study is not pure boundary. It is
  $\lambda=0.5$, compared against pure background, $\lambda=0$. The arms are two points on one
  curve.
- **The theory needs $\lambda$.** T3 makes predictions about $\lambda$ itself: a threshold
  $\lambda^*$, and monotonicity in $\lambda$. Comparing only the two endpoints cannot test either.

### What $\lambda$ is

$$
q=(1-\lambda)\,q_{\rm base}+\lambda\,q_{\rm tar},\qquad 0\le\lambda<1,
$$

so the training direction is

$$
D=-\big[(1-\lambda)\bar g_{\rm base}+\lambda\,\bar g_{\rm tar}\big],
$$

where $\bar g$ denotes the mean cost gradient under each law. Raising $\lambda$ turns $D$ away from
the bulk's preferred direction and toward the boundary's. When the safety test sets the step, only
this turn matters (`prop:stage3_direction`). When Armijo or $s_0$ sets it, the length of $D$, which
$\lambda$ also changes, matters too.

### What the first-order theory says about it (T2/T3 note, Section 3.5)

- **Per-unit-step rate.** The first-order coverage rate per unit step is nondecreasing in
  $\lambda$, and pure boundary ($\lambda\to1$) is the first-order optimum.
- **A threshold.** The rate is positive iff $\lambda>\lambda^*=c/(1+c)$, where $c$ measures how much
  the bulk gradient opposes the boundary gradient. Without conflict, $\lambda^*=0$ and any mixture
  works. With strong conflict, $\lambda^*$ approaches 1.
- **Evidence.** In the scratch check on mirrored plants, $\lambda^*>0.5$ in about a third of
  families, and those are roughly the families where the $\lambda=0.5$ "boundary" arm still has a
  negative rate. Pure boundary would fix them to first order. Pure background cannot reveal this,
  and neither can the endpoint comparison.

So the theory turns "how much should we shift toward the boundary?" into a question with an answer,
$\lambda^*$. That is part of the contribution.

### Why not just use $\lambda=1$, then?

The first-order theory does **not** justify keeping background weight. That is a design choice for
effects outside first order, and we should say so. The reasons:

1. **Finite steps.** At an actual step, conditions within about $\tfrac12C_zs^2$ of $h$ can still be
   lost, and so can conditions beyond first-order reach. Pure boundary training ignores their
   gradients completely.
2. **Small bands.** The band can hold very few conditions; on the primary fixture it held 12 of
   128. A direction set by a handful of conditions is fragile, and the background regularizes it.
3. **Full support.** `def:stage2_training_law` and `target_law` require a background with positive
   mass everywhere, which needs $\lambda<1$. Every condition keeps some weight, and an empty band
   falls back to the background.
4. **Forgetting in PPO.** In the PPO studies, frontier-heavy training repeatedly lost the parent's
   accepted region. v5 used the same 50:50 background-to-frontier mixture for this reason, the
   analogue of catastrophic forgetting. There is no linear theorem for this; it is the practical
   motive.

### How to use this in the comparison

- Report the existing arms as $\lambda=0$ against $\lambda=0.5$, not "background against
  boundary".
- Add the $\lambda$ sweep already in the T2/T3 note's todo, at 0, 0.25, 0.5, 0.75 and 0.9 on
  mirrored plants. The first-order theory predicts:
  - the rate rises with $\lambda$;
  - the coverage change turns positive once $\lambda$ passes each family's $\lambda^*$.

  If large $\lambda$ does worse at real step sizes, that measures the finite-step effects in
  reasons 1-2, and is a finding in itself.

## What is the coarea formula, and what are the "coarea weights" in Sections 2.4 and 3.4?

**Short answer:** the coarea formula integrates over a domain by slicing it along the level sets of
a function, rather than along coordinate planes. Each slice needs a thickness correction,
$1/\|\nabla u\|$, because level sets are packed closely where the function is steep and spread out
where it is flat.

The coarea weight of a point on the level set $\{J=h\}$ is that correction times the reset density,
$\rho/\|\nabla_xJ\|$. It says how many resets per unit of cost sit at that point. Averaging
"over the conditions on the threshold" means averaging with these weights.

### The formula

Let $u:\mathcal X_0\to\mathbb R$ be smooth with nonzero gradient, and let $\rho$ be a density on
$\mathcal X_0$. For any integrable $\varphi$,

$$
\int_{\mathcal X_0}\varphi(x)\rho(x)\,dx
=\int_{-\infty}^{\infty}\Big(\int_{\{u=t\}}\varphi(x)\,\frac{\rho(x)}{\|\nabla u(x)\|}\,d\sigma(x)\Big)dt .
$$

Here $d\sigma$ is the length or area measure on the level set, and the gradient is taken along
$\mathcal X_0$. This is Fubini's theorem with curved slices. The factor $1/\|\nabla u\|$ is the
thickness of the slab between levels $t$ and $t+dt$: at a point $x$, that slab has width
$dt/\|\nabla u(x)\|$.

**Two consequences, with $u=J_{H,K}(\theta,\cdot)$ and $X\sim\rho$:**

- **The density of the cost** is
  $$f_J(h)=\int_{\{J=h\}}\frac{\rho}{\|\nabla_xJ\|}\,d\sigma.$$
  So the mass of resets with cost in $(h,h+\delta]$ is about $f_J(h)\,\delta$.
- **Conditional averages on the level set** use the normalized weights:
  $$\mathbb E[\varphi\mid J=h]=\frac{1}{f_J(h)}\int_{\{J=h\}}\varphi\,\frac{\rho}{\|\nabla_xJ\|}\,d\sigma .$$

These are the **coarea weights**, $w(x)\propto\rho(x)/\|\nabla_xJ(x)\|$. A point on the threshold
gets more weight in two cases:

- *many resets nearby* (large $\rho$);
- *cost flat in the reset* (small $\|\nabla_xJ\|$). A thin cost band then contains a wide strip of
  resets.

With several plants, sum over $\theta$ with weights $\mu(\theta)$.

### Where they enter

- **Section 2.4.** A step moves condition $z$'s cost by about $-s\,a_z$. On the threshold, a strip of
  cost width $s|a_z|$ crosses, and by the formula above its mass is about
  $s|a_z|\cdot\rho/\|\nabla_xJ\|$ per unit of level-set length. Summing gains minus losses gives
  $$\dot c(D)=\int_{\{J=h\}}a\,\frac{\rho}{\|\nabla_xJ\|}\,d\sigma=f_J(h)\,\mathbb E_\mu[a_z\mid J_z=h].$$
  The "average alignment on the threshold" is the coarea-weighted average.
- **Section 3.4.** The boundary mean gradient is defined the same way:
  $$\bar g_h=\mathbb E_\mu[\nabla_KJ_z\mid J_z=h].$$
  It is the coarea-weighted average of the gain gradients over the threshold.

**Do not mix up the two gradients.**

- $\nabla_xJ$, the gradient with respect to the *reset*, only sets the weights: how thick the
  threshold strip is at each point.
- $\nabla_KJ$, the gradient with respect to the *gain*, is the quantity being averaged.

### A concrete case: the unit circle used in the studies

In 2D, write a reset as $x=(\cos\alpha,\sin\alpha)$ with a uniform angle. The cost
$J(\alpha)=x^\top P_H(\theta)x$ is a function of one variable. The level set $\{J=h\}$ is a
finite set of angles $\alpha_1,\dots,\alpha_k$, and the coarea formula reduces to the familiar
change-of-variables rule for densities:

$$
f_J(h)=\sum_i\frac{\rho(\alpha_i)}{|J'(\alpha_i)|},\qquad
\mathbb E[\varphi\mid J=h]=\sum_i\varphi(\alpha_i)\,
\frac{\rho(\alpha_i)/|J'(\alpha_i)|}{f_J(h)} .
$$

$J'(\alpha)=0$ exactly at the eigenvector directions of $P_H(\theta)$, where $J$ takes the
eigenvalue values. There the weights blow up and $f_J$ is infinite. This is why assumption (R)
requires that $h$ not be an eigenvalue of $P_H(\theta)$.

### Why the experiments need none of this explicitly

The boundary band on a grid, $|J_z-h|\le w$ with grid weights proportional to $\mu$, applies the
coarea weights automatically. A uniform grid puts more points into the band wherever $J$ is flat
in the reset. So the band mean $\bar g_{\rm tar}$ tends to $\bar g_h$ as $w\to0$, without
computing $\nabla_xJ$. This is why assumption (B), that $q_{\rm base}$ is proportional to $\mu$,
suffices in Section 3.5.

## What does Section 3.5 establish about "boundary beats background"? What do items 3 and 4 say, under which assumptions, and why do some numerical checks fail?

**Short answer:** Section 3.5 compares *directions*, not finished updates. It shows, to first order
and per unit of step length:

- the boundary target is never worse than the background, and is strictly better unless the bulk
  and the boundary already want the same direction;
- the pure boundary direction is the best possible one;
- the background can *shrink* coverage when the bulk opposes the boundary, while a large enough
  boundary weight $\lambda$ makes the rate positive.

It says nothing about real step sizes, several rounds, or $\lambda=0.5$ specifically. All of it is
proposed, with proof sketches only.

### What items 3 and 4 say, precisely

Your reading is right, with one distinction: item 3 is about the *sign* of the rate, item 4 about
its *size per unit step*.

- **Item 3 (sign).** $\dot c(D_q)>0$ iff $\lambda>\lambda^*$. Positivity is monotone: once
  $\lambda$ passes $\lambda^*$, every larger $\lambda$ also gives a positive rate. The background
  ($\lambda=0$) is positive iff $\langle\bar g_h,\bar g_{\rm base}\rangle>0$. Dividing by
  $\|D\|$ does not change the sign, so item 3 holds both per unit step and unnormalized.
- **Item 4 (size).** The rate *per unit step*,
  $$f_J(h)\,\|\bar g_h\|\cos\angle(\bar g_h,\bar g_q),$$
  is nondecreasing in $\lambda$: "better with larger $\lambda$" in the sense of a better direction.

**Why per unit step.** The unnormalized rate
$$\dot c(D_q)=f_J(h)\big[(1-\lambda)\langle\bar g_h,\bar g_{\rm base}\rangle+\lambda\|\bar g_h\|^2\big]$$
is linear in $\lambda$. It *decreases* in $\lambda$ when $\bar g_{\rm base}$ is long and
well aligned, because a longer $D$ moves further at the same $s$. That gain comes from step length,
not from the target. Normalizing isolates the target's effect. The actual first-order change is
then about (step length) × (rate per unit step). When the safety test sets the step, the step
length is the capacity $s^*(\hat D)$, which depends on the direction. Item 4 ranks real updates only
when the capacities are about equal; in the checks the median ratio was 1.00-1.02.

### Assumptions

| Label | Assumption | Needed for |
| --- | --- | --- |
| A1 | Known finite linear family, verified $P$, safety test | Everything |
| A2 | $q$ frozen before the step; exact gradients | Everything |
| (R) | $\mu$ has a density near $\{J=h\}$; $h$ a regular value of the cost; $C_z$ bounded | The rate formula (2.4), and so items 1-4 |
| (B) | $q_{\rm base}\propto\mu$ on the same support, and band width $w\to0$, so that $\bar g_{\rm tar}=\bar g_h$ | Items 1, 3 and 4 in the stated form |
| | $\bar g_h\ne0$ | Items 2-4 (otherwise the rate is 0 for every $\lambda$) |
| A5 | The safety test sets the step, with similar capacities across targets | Turning item 4 into a ranking of real updates |
| A6 | Small steps: the rate is a limit as $s\to0$ | Turning rates into coverage changes |

### Which checks failed, and which assumptions were violated

These come from the scratch check on the first round at $\lambda=0.5$ (T2/T3 note, Section 3.5).

| Check | Theory predicts | Result | Assumptions violated in the check |
| --- | --- | --- | --- |
| Boundary rate per unit step $\ge$ background | Always (item 4) | Fails in 1 of 40 same-shape, 0 of 25 general, 1 of 22 rotated, 1 of 38 mirrored | (B), (R) |
| Boundary rate negative exactly when $\lambda^*>0.5$ | Always (item 3) | $\lambda^*>0.5$ in 3 general families against 2 negative; 0 rotated against 1; 13 mirrored against 10 | (B), (R) |
| Sign of (boundary − background) predicts the actual coverage difference | Only to first order | Matches in 8 of 12 same-shape, 18 of 19 general, 16 of 20 rotated, 25 of 32 mirrored | (B), (R), A5, A6 |

**How each assumption is violated:**

- **(B), the band is not the level set.**
  - *What the check did:* the target band lives on the 128-condition training grid, with width
    $w=0.1h$, not $w\to0$. $\bar g_h$ and $\lambda^*$ were computed from the 512-condition
    reference band.
  - *Consequence:* raising $\lambda$ turns $D$ toward $\bar g_{\rm tar}$, not exactly toward
    $\bar g_h$. Item 4's proof needs $\bar g_{\rm tar}=\bar g_h$, so the angle to $\bar g_h$ can
    grow slightly, and $\lambda^*$ is computed against the wrong vector.
  - *Status:* this explains the first two rows in principle. It was **not checked family by
    family**.
- **(R), the evaluation law is a grid.** Coverage counts 512 points, so it moves in jumps, and a
  "rate" exists only approximately. Same-shape differences between targets are only one or two
  grid points, so 8 of 12 there is close to noise.
- **A6, real steps are finite.** The third row compares coverage after the actual step. There,
  curvature and conditions that are not on the threshold also count.
- **A5, the step is not always set by the safety test.** On mirrored plants the safety test sets
  the first step in only 72-76% of families; Armijo sets the rest. The step length then depends on
  $\|D\|$, which $\lambda$ also changes.

### What has not been tested

The check used only $\lambda=0$ and $\lambda=0.5$. Items 3 and 4 are claims about how the rate
depends on $\lambda$, so the direct test is the $\lambda$ sweep in the todo (0, 0.25, 0.5, 0.75,
0.9). Pairing it with a narrower band, or with the target band on the reference grid, would remove
the (B) violation and show whether the remaining failures disappear.

## Is the intuition behind "train near the boundary" that those samples give gain gradients aligned with the gradient of the real objective, coverage?

**Short answer:** yes, and more strongly than "aligned". The coverage gradient is built *only* from
conditions on the threshold:

$$
\nabla_KC_J(K)=-f_J(h)\,\bar g_h,\qquad \bar g_h=\mathbb E_\mu[\nabla_KJ_z\mid J_z=h].
$$

So the training gradient from near-boundary samples is an estimate of that same vector, and in the
thin-band limit it equals it up to a positive factor. Conditions far from $h$ contribute to the
gradient of $F_q$, but not to coverage's gradient, because a small step cannot flip their status.
Background training mixes their gradients in, which can pull the direction away from coverage's
gradient. That is conflict.

**An exact version** (now in the T2/T3 note, Section 3.4). Smooth the indicator into a clipped ramp
of half-width $w$:

$$
C_w(K)=\mathbb E_\mu\big[\psi_w(h-J_{H,K}(z))\big],\qquad
\psi_w(t)=\min\{1,\max\{0,(t+w)/(2w)\}\}.
$$

Its gradient is $-\tfrac{1}{2w}\mathbb E_\mu[\mathbf 1\{|J_z-h|<w\}\nabla_KJ_z]$, a positive
multiple of minus the band mean gradient. With $q_{\rm tar}=\mu$ restricted to the band
(assumption (B)),

$$
D_{\rm tar}=-\nabla_KF_{q_{\rm tar}}=\frac{2w}{\mu(\text{band})}\,\nabla_KC_w .
$$

**Training on the band is exactly gradient ascent on a ramp-smoothed coverage, for any $w>0$.** As
$w\to0$, $C_w$ tends to the true coverage. The ramp has the same shape as the certificate surrogate
$\ell_P$ from Stage 1.

**Qualifications:**

1. **First order only.** Aligned gradients pick the best direction for small steps. Whether a real
   step gains coverage depends on curvature (T2).
2. **The mixture dilutes it.** With $\lambda<1$ the training gradient is a blend; the alignment
   improves monotonically with $\lambda$ (Section 3.5, item 4).
3. **The gradient can vanish.** If boundary gradients cancel ($\bar g_h\approx0$), coverage has no
   first-order ascent direction. Boundary training then gives $D\approx0$, as in the safe descent
   example.
4. **Bias, not information.** Gradients here are exact, so the argument is about *which objective
   you descend*, not sample efficiency. With noisy gradients, as in PPO, a narrow band has few
   samples and high variance. The band width and the background weight then trade bias against
   variance, which is another reason for $w>0$ and $\lambda<1$.
5. **No automatic transfer to PPO.** The intuition matches Florensa et al.'s "train where success
   is sometimes, but not always, achieved" (next entry), but the PPO objective is not $J$ and its
   gradients are noisy.

## How does Florensa et al. (2017), *Reverse Curriculum Generation for Reinforcement Learning*, relate to our project?

Read from `ese6180/proposal/literature/florensa17a.pdf` (CoRL 2017).

### What the paper does

- **Problem.** Goal-reaching tasks with a sparse reward $r(s_t)=\mathbf 1\{s_t\in S^g\}$. The return
  from a start state, $R(\pi,s_0)$, is then the probability of reaching the goal from $s_0$. The aim
  is high success over a target start distribution $\rho_0=\mathrm{Unif}(S^0)$ (Section 3.2).
- **Idea.** Train on a changing start distribution
  $\rho_i=\mathrm{Unif}(S_i^0)$, where
  $S_i^0=\{s_0:R_{\min}<R(\pi_i,s_0)<R_{\max}\}$ are the "good starts": states from which the agent
  reaches the goal "sometimes, but not always" (Section 4.1). They use $R_{\min}=0.1$ and
  $R_{\max}=0.9$ (Appendix A.1).
- **How.**
  - Sampling from $S_i^0$ directly is intractable. New candidates are generated by short
    random-action ("Brownian motion") rollouts from previous good starts (Procedure 2).
  - Success is estimated from the training rollouts themselves, and only candidates inside
    $[R_{\min},R_{\max}]$ are kept.
  - Each iteration mixes 200 new starts with 100 replayed old good starts. The replay buffer "is an
    important feature to avoid catastrophic forgetting" (Section 4.3).
  - The learner is TRPO; learning progress is always evaluated on the original $\rho_0$.
- **Assumptions.**
  1. The system can be reset to any state.
  2. One goal state is given.
  3. Random actions connect all relevant start states and the goal.
- **Results.** These are empirical only, with no theorem: 5 seeds on two mazes, ring-on-peg and key
  insertion.
  - Their method beats uniform start sampling.
  - Restricting to good starts beats Brownian expansion from all starts.
  - An exhaustive "oracle" rejection sampler of $S_i^0$ does better still. It is an upper bound,
    too expensive to use in practice.
- **Justification.** A strong learning signal exists only where success is intermediate. Where the
  agent always fails or always succeeds, a sparse reward gives little to learn from.

### How it maps onto our project

| Florensa et al. | Our linear theory | Our CartPole/PPO study |
| --- | --- | --- |
| Start state $s_0$ | Condition $z=(\theta,x_0)$: plant **and** reset | Cell (initial angle, pole length) |
| Success probability $R(\pi,s_0)$ | Cost $J_z$ against threshold $h$ | Recovery rate, accepted if at least 0.9 |
| Good starts, $0.1<R<0.9$ | Boundary band $\lvert J_z-h\rvert\le w$ | Frontier cells next to the accepted set |
| 200 new + 100 replayed starts | $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$ | 50:50 background:frontier mixture |
| Replay to avoid forgetting | Background weight, $\lambda<1$ | Parent-cell losses; the retention frontier (v6) |
| Evaluate on fixed $\rho_0$ | Evaluate on fixed $\mu$ | Fixed held-out reference grid |
| Learner: TRPO | Exact gradient with the safe Armijo update | Stable-Baselines3 PPO |
| No stability guarantee | Certificate $P$ and the safety test | None |
| No theory | T2/T3: envelope bound, first-order coverage rate | None |

### What we take from it

1. **The principle.** Train where the current policy has "some ability but not mastery". This is
   the motivation the midterm cites for boundary targeting, alongside Rutherford et al. (2024).
2. **Separating the evaluation law from the training law.** They judge progress on the fixed
   $\rho_0$ while changing $\rho_i$, as we keep $\mu$ fixed and adapt $q$.
3. **Keeping old data in the mix.** Their replay buffer is the counterpart of our background weight,
   and it addresses the same failure: forgetting what was already solved. Our PPO studies hit
   exactly this, losing parent cells.
4. **Refreshing the curriculum as performance changes,** as in our round-by-round loop and v5's
   adaptive frontier.

### Where we differ

- **Why train at the boundary.** Their reason is *signal strength*: sparse rewards give no
  gradient where success is 0 or 1. Ours (T3) is *relevance to the metric*: for a threshold metric,
  only threshold conditions carry the metric's gradient, and band training is exactly ascent on a
  smoothed coverage. The two arguments lead to the same rule for different reasons. T3 can be read
  as a formal, deterministic counterpart of their heuristic, in a setting where every condition
  gives a gradient.
- **Where the band sits.** Their band, success between 0.1 and 0.9, is centred on intermediate
  success. Our CartPole acceptance threshold is 0.9, so our frontier sits at "almost mastered",
  not "sometimes". Their rule is closer to the PPO plan's *intermediate* arm, which weights by
  $\hat p(1-\hat p)$ and peaks at $1/2$, than to its boundary arm. The proposal already notes that
  $1/2$ need not equal the acceptance level.
- **What the curriculum ranges over.** Theirs covers start states only and grows outward from the
  goal. Ours also covers dynamics parameters $\theta$, which is domain randomization, and starts
  from a trained controller's accepted set rather than from the goal.
- **Accounting for losses.** They report success on $\rho_0$, and replay is their only guard
  against forgetting. We count lost conditions explicitly ($\Delta C$ = gained − lost) and add
  stability guarantees on retained plants through the certificate.
- **Evaluation.** They estimate success from training rollouts to save samples. We keep separate
  held-out evaluations, as the repository's reproducibility rules require.

### How to cite it

Cite it as the motivation for performance-adaptive start-state curricula and for "sometimes, but
not always" (Section 4.1), not as a source of any guarantee. It also rules out claiming
"performance-adaptive targeting" as our novelty. M12 already narrowed the claim to *boundary
targeting under a certificate*, and T3's first-order coverage result is the part with no
counterpart in their paper.
