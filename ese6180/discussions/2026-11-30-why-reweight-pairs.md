# Why we reweight plant–direction pairs (rays), not individual conditions

**30 November 2026.** This note collects the reasoning behind one choice in the one-step model and on
slide 2 of the final presentation: targeted sampling reweights **pairs** $z=(\theta,\hat x)$, a plant
together with a start direction, and leaves the start radius alone. It answers three questions that came
up while preparing the slides:

1. Why is a weight per pair enough to build the exact coverage gradient?
2. How does a pair weight connect to the goal of "training near the acceptance boundary"?
3. Which assumptions does this rest on, and where does it stop holding?

Sources: Theorem `onestep_gradient` in
[`08_one_step_contraction.tex`](../Evaluation_Guided_Domain_Randomization/Report_Sections/08_one_step_contraction.tex),
Theorem `stage3_edge` (ray form) as walked through in
[`t3-edge.md`](../atlas-overlay/content/21-stage3-chain/t3-edge.md), T5 (`COV-LEVEL`) in the
[theorem-chain note](2026-11-19-coverage-chain-theorems.md), and the
[longer-horizon note](2026-11-27-one-step-model-longer-horizon.md). Nothing here is a new result; the
algebra in §3 and §4 only rearranges those statements.

## Short answer

- **All conditions on one ray pull the controller in the same direction.** The cost of the start
  $r\hat x$ is $r^2$ times the cost of the unit start $\hat x$, for every gain $K$. So the cost
  gradients of all conditions in a pair are parallel. A training law can change *how hard* a pair pulls,
  but not *where* it pulls, by moving samples along the ray. One number per pair is all the freedom
  there is.
- **The coverage gradient is also a sum of one term per pair.** On each ray the accepted conditions
  form one segment from the origin to a threshold radius. A change of $K$ only moves that end point, and
  the condition at the end point has the same gradient direction as the rest of the ray.
- **So matching the pair weights gives the exact gradient.** With a Rayleigh start radius, which is
  a Gaussian start in the plane, the weight is a function of the pair's acceptance rate alone,
  $\omega(p)=(1-p)\ln^2(1-p)$. Other start laws give other weight curves (§7).
- **Yes, this is boundary targeting.** The weight is (the share of the pair's conditions near the
  acceptance boundary) times (how far out the boundary sits on that ray). Sampling conditions in a thin
  cost band at the threshold gives the same pair weights. The pair form is the same idea with the radius
  integrated out.
- **It relies on scale invariance**: linear dynamics, linear feedback, quadratic cost. It holds for any
  horizon, any $Q$, $R$, $Q_f$, and for continuous plant families. It does not hold for CartPole with
  PPO.

## 1. Notation

| Object | Slides | Report (`08`) |
|---|---|---|
| condition | plant $\theta$ and start $x=r\hat x$ | plant–state pair $(\theta,\varsigma\hat x)$ |
| pair (ray) | $z=(\theta,\hat x)$ | plant–direction pair $(\theta,\hat x)$ |
| unit cost of a pair | $\hat J_z=\lVert(A_\theta-K)\hat x\rVert^2$ | $g_\theta(\hat x)^2$ |
| mean cost of a pair | $\bar J_z=2\sigma^2\hat J_z$ | $2\sigma^2g^2$ |
| threshold | $h$ | $\rho^2$, with $c=\rho^2/(2\sigma^2)$ |
| acceptance rate of a pair | $p_z=1-e^{-h/\bar J_z}$ | $\pi(g^2)=1-e^{-c/g^2}$ |

A condition is accepted or rejected; it has no rate. A rate belongs to a pair, as the probability over
the Rayleigh radius $r$. Coverage is the mean of $p_z$ over the reference law of pairs. Throughout,
$u_z=h/\bar J_z=-\ln(1-p_z)$.

## 2. Why one weight per pair is all a training law can choose

Take any training law $q$ on *conditions*. Its objective is the mean cost, and on the ray of pair $z$
the cost is $r^2\hat J_z$:

$$
F_q(K)=\mathbb E_q\big[r^2\hat J_z\big]=\sum_z q(z)\,m_z\,\hat J_z ,\qquad m_z=\mathbb E_q[r^2\mid z],
$$

$$
-\nabla_KF_q(K)=\sum_z\underbrace{q(z)\,m_z}_{\text{effective weight of pair }z}\big(-\nabla_K\hat J_z\big).
$$

The radial part of $q$ enters only through the scalar $m_z$. Two condition-level laws with the same
products $q(z)\,m_z$ give the same training step. This is the sentence "training pairs at other radii
only rescale the weights" in `08`.

Two consequences:

- **Reweighting conditions inside a pair is redundant.** It can only change $m_z$, and the same
  effect is obtained by changing how often the pair is drawn.
- **Drawing the radius from the reference law is the clean choice.** Then $m_z=2\sigma^2$ for every
  pair, the effective weight is the sampling frequency $q(z)$, and the objective is
  $\sum_zq(z)\bar J_z$. This is why the slides write the gradient with $\bar J_z$.

## 3. Why the coverage gradient has the same form

On the ray of pair $z$ a start is accepted exactly when $r^2\hat J_z\le h$, that is, when
$r\le\bar r_z=\sqrt{h/\hat J_z}$. So

$$
p_z=\Pr(r\le\bar r_z)=1-e^{-h/\bar J_z}.
$$

$K$ enters only through $\bar J_z$. The indicator of acceptance has no useful derivative, but $p_z$
is smooth, and the chain rule gives

$$
\nabla_Kp_z=\frac{1}{h}\,u_z^2e^{-u_z}\,\big(-\nabla_K\bar J_z\big)
=\frac1h\,\omega(p_z)\,\big(-\nabla_K\bar J_z\big),
\qquad\omega(p)=(1-p)\ln^2(1-p).
$$

Averaging over pairs:

$$
\nabla_KC(K)=\frac1h\,\mathbb E_z\Big[\omega(p_z)\,\big(-\nabla_K\bar J_z\big)\Big].
$$

This is Theorem `onestep_gradient` in the slides' notation. The report writes each term as
$(2/c)\,\omega\,G_\theta\hat x\hat x^\top$; since $\nabla_K\hat J_z=-2G_\theta\hat x\hat x^\top$ and
$c=h/(2\sigma^2)$, that equals $(1/h)\,\omega\,(-\nabla_K\bar J_z)$.

Compare with §2. Both the training step and the coverage gradient are weighted sums of the *same*
per-pair directions $-\nabla_K\bar J_z$. Drawing pairs with frequency proportional to
$\mu(z)\,\omega(p_z)$, with Rayleigh radii inside each pair, makes the two sums proportional. That law is
$q_\star$ in the theorem, and its step is steepest ascent of coverage.

## 4. How the pair weight is boundary targeting

The general result (T5, `COV-LEVEL`, and the ray form of Theorem `stage3_edge`) says that coverage
moves only through the conditions exactly at the threshold: $\nabla C=-f_J(h)\,\bar g_h$, the density of
the cost at $h$ times the mean cost gradient over the threshold conditions. On a ray there is exactly one
threshold condition, the start at radius $\bar r_z$. The pair weight is what that statement becomes after
the radius is integrated out. It factors as

$$
\omega(p_z)=\underbrace{u_ze^{-u_z}}_{\text{boundary share}}\times\underbrace{u_z}_{\text{leverage}} .
$$

- **Boundary share.** The density of the cost on this ray at $h$ is $u_ze^{-u_z}/h$. So the share of the pair's conditions
  whose cost lies within a small fraction $\varepsilon$ above the threshold is
  $\varepsilon\,u_ze^{-u_z}$. It is largest at $u=1$, acceptance rate $1-e^{-1}\approx63\%$.
- **Leverage.** The threshold condition sits at $\bar r_z^2=u_z\cdot2\sigma^2$, so its cost gradient is
  $u_z\nabla_K\bar J_z$: $u_z$ times the gradient of the pair's mean cost. When the boundary is far out
  on the ray, a small change of the pair's cost moves it a long way.

The product peaks at $u=2$, acceptance rate $1-e^{-2}\approx86\%$.

| acceptance rate $p$ | 25% | 45% | 51% | 63% | 86% | 99% |
|---|---|---|---|---|---|---|
| boundary share $ue^{-u}$ | 0.22 | 0.33 | 0.35 | 0.37 | 0.27 | 0.05 |
| leverage $u$ | 0.29 | 0.60 | 0.71 | 1.00 | 2.00 | 4.61 |
| weight $\omega(p)$ | 0.06 | 0.20 | 0.25 | 0.37 | 0.54 | 0.21 |

So the phrase on slide 2, "favours the rays with more conditions near the acceptance boundary", is
right up to the leverage factor. A more exact sentence: *the weight of a ray is how many of its
conditions sit at the boundary, times how strongly the boundary condition responds.*

**The condition-level view gives the same law.** Sample conditions from the reference law restricted to
a thin cost band $[h,h+dh]$. Pair $z$ then receives mass proportional to $\mu(z)\,u_ze^{-u_z}$, and
its samples sit at $r^2=\bar r_z^2=u_z\cdot2\sigma^2$, so by §2 its effective weight is proportional to
$\mu(z)\,u_ze^{-u_z}\cdot u_z=\mu(z)\,\omega(p_z)$. Sampling conditions at the boundary and
reweighting pairs by $\omega$ are the same training step. A band of finite width is an approximation of
it; `08` says "a hard cost band is an approximation of $q_\star$", and the general chain names the gap
the band error.

**Why we state it per pair anyway.**

- The weight needs one number per pair, the acceptance rate under the current controller. That is what
  evaluation measures. No individual cost has to be located relative to $h$.
- It has no band-width parameter and is exact, not a limit.
- Conditions exactly at the boundary have probability zero, so "reweight the boundary conditions" is not
  a sampling law until a width is chosen. A pair has positive probability.

**In the deck's example.** Plant A's pairs have acceptance rates from 45% to 99% and plant B's from 25%
to 51%. The weight is longest at 86%, which only plant A reaches, so targeted sampling draws 72% of its
pairs from plant A and 28% from plant B.

## 5. Why the radius needs no weight: scale invariance

Three properties are used together:

1. the dynamics are linear in the state;
2. the feedback is linear in the state;
3. the cost is quadratic in the trajectory.

Then the trajectory from $r\hat x$ is $r$ times the trajectory from $\hat x$, its cost is $r^2$ times
as large, and so is its cost gradient, for every $K$. The conditions on a ray are copies of one
condition at different scales. Two things follow, and both are needed:

- the accepted part of a ray is one segment $[0,\bar r_z]$, so the acceptance boundary meets each ray
  in a single point;
- the gradient at that point is parallel to the gradient at every other point of the ray.

This does **not** say that the radius distribution is irrelevant. The reference radial law sets $p_z$
and the shape of $\omega$. What is irrelevant, up to the scalar $m_z$, is where along the ray the
*training* samples are placed.

## 6. What carries over and what does not

| Change | Pair reweighting still exact? | Note |
|---|---|---|
| Horizon $H>1$, any $Q$, $R$, $Q_f$ | Yes | The three properties still hold: $J=r^2\,\hat x^\top P_H(K,\theta)\hat x$. $\hat J_z$ becomes that unit cost, and its gradient is no longer $-2G\hat x\hat x^\top$. Weight and peak unchanged ([27 Nov note](2026-11-27-one-step-model-longer-horizon.md)). Only the gradient identity is this general; the step-size comparison is checked there for $\sum_t\lVert x_t\rVert^2$ only. |
| Process noise, a setpoint, linear cost terms, affine feedback, input saturation | No | Each breaks the $r^2$ scaling. With additive noise the expected cost is $r^2\hat J+d(K)$, and the gradients along a ray are no longer parallel. |
| Continuous plant family | Yes | The average over pairs becomes an integral over $\theta$ and $\hat x$ (ray form of `stage3_edge`). `t3-edge-parameter` regroups the same gradient by start instead of by ray. |
| Another radial density $f$, including a Gaussian start in $n\ne2$ dimensions | Yes, with a different weight | The weight is $f(\bar r_z)\,\bar r_z^3/(2h)$ on the unit-cost gradient; $(1-p)\ln^2(1-p)$ is the Rayleigh case. See §7. |
| Fixed start radius (the circle of the recorded studies) | No | Every $p_z$ is 0 or 1 and the gradient formula has no density to use. "The random radius is what makes coverage smooth." |
| Nonlinear dynamics or policy (CartPole, PPO) | No | The cost is not $r^2$ times a unit cost. Gradients along a ray are not parallel, and a ray can cross the boundary more than once. |

In the nonlinear case the general statement is still the natural guide, under its regularity
assumptions: coverage moves only through conditions at the acceptance boundary. But the shortcut is
gone. Sampling must then find the boundary conditions themselves, and a weight per direction cannot
stand in for that. In the CartPole experiment the unit is a cell of the reference grid, accepted when
its recovery rate is at least 0.9, and the curriculum samples frontier cells. We have no theorem there.

## 7. Other start laws

This section was added after the questions "what if the state is not two-dimensional" and "what if
the starts are not Gaussian". The algebra is the chain rule of §3 with a general radius law. It is
checked numerically (end of this section) but is not in the report, except for the uniform disk, which
is in Remark `onestep_price` of `08`.

**General weight.** Let the start radius on the ray of pair $z$ have density $f_0(r/s_z)/s_z$: one
shape $f_0$ on every ray, with distribution function $F_0$ and second moment $m_0$, and a scale $s_z$
that may differ between rays. Write $t_z=\bar r_z/s_z$ for the threshold radius in units of the scale.
Then $p_z=F_0(t_z)$, the pair's mean cost is $\bar J_z=m_0s_z^2\hat J_z$, and

$$
\nabla_KC(K)=\frac1h\,\mathbb E_z\Big[W(p_z)\,\big(-\nabla_K\bar J_z\big)\Big],
\qquad W(p)=\frac{t^3f_0(t)}{2m_0}\ \text{ at }\ t=F_0^{-1}(p).
$$

It factors as in §4: $W=\tfrac12t\,f_0(t)\times t^2/m_0$, the share of the pair's starts at the boundary
(per unit of relative cost) times the leverage of the boundary start. For the Rayleigh law,
$f_0(t)=te^{-t^2/2}$, $m_0=2$ and $t^2=2u$ give $W=u^2e^{-u}=\omega(p)$.

**What each property of the weight needs.**

| Property | Requirement on the start law |
|---|---|
| Pair reweighting gives the exact gradient | The radius has a density that is continuous at the threshold radii. $W\ge0$ always, so the reweighted law is a valid sampling law. |
| $W$ depends on the acceptance rate alone | The rays share one radius law up to scale. True for every Gaussian centred at the origin and for the uniform law on a box or disk that contains the origin. Otherwise the weight is still one number per pair, but it depends on the ray as well. |
| $W\to0$ as $p\to0$ | Automatic when the start density is bounded at the origin. |
| $W\to0$ as $p\to1$ | $r^3f(r)\to0$ at the outer end of the support: a finite second moment (with a regular tail) for an unbounded law, a density that tapers to zero at the edge for a bounded one. |
| Where the peak is | Where the radial density locally falls like $r^{-3}$, that is $d\ln f_0/d\ln t=-3$. |

**Examples.**

| Start law | $W(p)$ | Shape |
|---|---|---|
| Gaussian in the plane (Rayleigh radius) | $(1-p)\ln^2(1-p)$ | hump, peak at 86% |
| Gaussian in $n$ dimensions (chi radius) | $\propto t^{n+2}e^{-t^2/2}$ | hump, peak at $t^2=n+2$: 80% for $n=4$, 76% for $n=6$, moving toward 50% as $n$ grows |
| Uniform on a disk or a box in the plane | $2p^2$ for $p<1$, $0$ at $p=1$ | rises, then drops to zero at full acceptance; no interior peak |
| Radial tail with an infinite second moment | grows as $p\to1$ | no hump; the mean cost is undefined |
| Fixed radius, or a finite grid of starts | none | every $p_z$ is 0 or 1 |

So the 86% belongs to the Rayleigh radius. The report assumes that radius in any dimension, which is
why its theorem is stated for $A_\theta\in\mathbb R^{n\times n}$; it equals a Gaussian start only for
$n=2$. Slide 2 of the presentation states $x\in\mathbb R^2$ for this reason.

For the uniform start the reweighting is still exact and still targets the boundary: only pairs whose
boundary point lies inside the support get weight. But the rule is "favour the pairs closest to full
acceptance and drop them once they reach it", not "intermediate difficulty", and $C$ has a kink where a
pair becomes fully accepted. The step-size theorem uses the smoothness of $p$ in the cost, so it does
not carry over as written. Its constants are also specific to the Rayleigh law, so nothing about step
sizes is claimed for any law in the table except the first.

**No density: the band route.** With a fixed radius or a finite grid, coverage is a step function of
$K$ and no reweighting can produce its gradient. The general chain takes a different route there:

| Piece | General chain | One-step model |
|---|---|---|
| True coverage gradient | Edge theorem, $\nabla C=-f_J(h)\,\bar g_h$ (needs a density) | The same formula in closed form |
| Training law | A hard cost band around $h$, mixed with background training | The pair weight |
| What that law ascends | A ramp-smoothed coverage, exactly, for every band width (Lemma `stage3_band`) | True coverage, exactly |
| Gap to the true gradient | The band error $\epsilon_B$; it tends to 0 with the band width when training on the reference law | Zero by construction |
| Guarantee | Needs the band's pull to exceed the band error | No such hypothesis |

The band is therefore not needed for exactness when a density exists. It is the surrogate when none
exists, and it is the rule that needs only each sampled condition's cost relative to $h$.

**Numerical check.** `make_figures.py` in the final-presentation folder (`run_law_check`) compares the
formula above with central finite differences on 50 random families for each of five laws: Gaussian in
2, 4 and 6 dimensions, uniform on the unit disk, and uniform on a square. Seed 0, every family reported.
The largest relative error is $2\times10^{-9}$. The uniform families include pairs on both sides of the
kink. Separately, in a scratch run, the ray model matched the existing Rayleigh closed form to machine
precision and matched direct sampling of the square and of a four-dimensional Gaussian to about
$10^{-3}$ or better.

## 8. Short versions

These are drafts in my wording, for the talk's questions; rephrase before use.

- *Why pairs?* "In this model every start on one ray pulls the controller in the same direction, only
  with a different strength. So all a sampling law can choose is how much each ray counts."
- *Is that still boundary targeting?* "Yes. A ray's weight is the share of its starts that sit at the
  acceptance boundary, times how strongly the boundary start responds. Sampling starts at the boundary
  directly gives the same step."
- *Why not reweight the radius?* "Because the model is scale invariant: doubling the start doubles the
  whole trajectory. That is special to linear dynamics with a quadratic cost, and it is the first thing
  we lose in CartPole."
- *Not two-dimensional, or not Gaussian?* The two draft answers are in the questions section of the
  presentation's `script.md`.
