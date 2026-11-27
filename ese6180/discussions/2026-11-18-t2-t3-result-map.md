# T2 and T3 results and their dependencies

18 November 2026.

**`COV-POP` is the standalone population result for the next report addition.** It
uses the existing finite-horizon cost matrix, a continuous circle reference law,
and the training-gradient mixture. Its proof differentiates exact angular coverage.
The original T2 envelope and the November 18 finite-grid certificates can be
developed separately. The codes below identify results across the notes and the
report's Stage 2 and Stage 3 sections. [November 18 population result][circle]

## Results from the report and November 11 note

| Code | Result | Inputs and status | Source |
|---|---|---|---|
| `COV-ACCOUNT` | Gains minus losses | For a fixed reference law, the coverage change equals gained mass minus lost mass. The Stage 2 drift bound also confines losses to a band. The identity is the part used by the directional envelope. | [Stage 2 in the report][formulation] |
| `COV-ENV` | Original T2 directional envelope | Bounds the absolute directional second derivative along a proposed ray. The upper cost envelope certifies gains and bounds possible losses relative to the parent, using `COV-ACCOUNT`. Solving its inequalities gives the crossing and retention windows. A certified gain requires the step to lie between both crossing roots. This is the draft `prop:stage3_envelope` in the report. | [11 Nov §2][envelope] · [Theory section][theory] |
| `COV-MIX` | Training-gradient mixture | The targeted mean is $m_1=(1-\lambda)m_0+\lambda b$, where $m_0$ is the uniform mean and $b$ is the mean over the training band. Writing the condition-wise alignments as $a=\Gamma q$ is the Gram-matrix form of the same linearity. | [11 Nov §3.3][structure] |
| `COV-RAY` | Guard-limited rescaling | The maximal move allowed by the stability guard is invariant to positive rescaling of the search direction. This concerns the full-capacity step. The initial cap and Armijo can affect the move actually taken. This is `prop:stage3_direction` in the report. | [Theory section][theory] |
| `COV-LEVEL` | General continuous coverage derivative | The November 11 coarea sketch expresses the true coverage slope as a density-weighted average of cost alignment over the threshold level set under its regularity assumptions. `COV-POP` proves the circle case directly. | [11 Nov §2.4][first-order] · [11 Nov §3.4][rate] |
| `COV-TANGENT` | First-order tightness of the T2 bound | The proposed equality of the derivatives of the true coverage change and the `COV-ENV` lower bound, under a regular continuous law and bounded curvature. This part of the November 11 sketch uses the envelope. | [11 Nov §2.4][first-order] |
| `COV-IDEAL` | Ideal narrow-band comparison | With matching training and evaluation laws and the band shrinking to a regular threshold, the pure-band direction approaches steepest first-order coverage ascent. The mixture analysis uses `COV-LEVEL` and `COV-MIX`. The positive switching weight is for a strictly opposing uniform gradient. | [11 Nov §3.5][ideal] · [18 Nov corrections][nov11] |
| `COV-RAMP` | Ramp-smoothed coverage identity | When the training band is the reference law conditioned on the band, the pure-band descent direction is proportional to the ascent gradient of ramp-smoothed coverage away from the ramp's kinks. This is an identity for the smoothed metric. | [11 Nov §3.4][rate] |
| `COV-RADIUS` | Explicit radius for a positive envelope | The November 11 note proposes a computable interval of step sizes with a positive `COV-ENV` bound under a positive continuous slope. The proposed radius formula remains an open calculation in that note. | [11 Nov §3.7][radius] |

## Results from November 18

| Code | Result | Inputs and status | Source |
|---|---|---|---|
| `COV-POP` | Circle coverage gradient and sufficient mixture weight | Differentiate exact angular coverage and use `COV-MIX` with a bound on how well the actual training band represents the threshold gradient. This gives a local population comparison for sufficiently short positive steps. The theorem and proof below use the report's notation. | [18 Nov §3][circle] |
| `COV-TURN` | Better band alignment at matched length | `COV-MIX` implies that any change in the normalized direction strictly increases predicted mean cost reduction in the training band, at equal step length. The mean in this identity is the training-band mean $b$. | [Definition and proof below](#cov-turn-at-equal-step-length) · [18 Nov §1][finite] |
| `COV-CROSS` | Finite-step comparison by retention and extra crossings | Given endpoint cost error bounds, check cost ordering where status could change, retention of parent successes, and positive mass of targeted-only crossings. This proves a finite-grid advantage over both the parent and uniform. | [18 Nov §1][finite] |
| `COV-COHERENT` | Coherent-gradient corollary | Given two band projections, gradient agreement near the threshold and bounded prediction error yield a window of old cost margins that meets `COV-CROSS` when it contains positive reference mass. `COV-TURN` explains why reweighting can open that window. | [18 Nov §1][finite] |
| `COV-NET` | Net-coverage comparison | For any valid endpoint cost intervals, the guaranteed targeted coverage minus the maximum possible uniform coverage is a lower bound on the advantage. Comparing the same guaranteed targeted coverage to the parent certifies a joint win. This allows losses of individual successes. | [Certificate-strength note][net] |
| `COV-TAIL` | First-order cost intervals from polynomial coefficients | Bounds error around the linear prediction by the higher-order coefficients along the proposed step. The audit uses plant-wide and reset-specific versions. These supply intervals for `COV-NET` independently of the original T2 sensitivity recursion. | [18 Nov §4][figure-check] · [Interval audit][audit] |
| `COV-QUAD` | Signed quadratic cost intervals | Retains the actual quadratic term and bounds the remaining error by a matrix recurrence. This supplies another set of intervals for `COV-NET`. It uses the finite-horizon cost recurrence directly. | [Signed remainder proof][net] |
| `COV-SELECT` | Select targeting when its joint win is certified | Apply `COV-NET` and otherwise take the uniform proposal. This guarantees at least uniform's coverage for each pair and a strict gain over both comparators whenever targeting is selected. | [Selection rule][selection] |
| `COV-GRID` | Transfer a finite circle-coverage gap to the angle grid | With $N$ evenly spaced angles per plant and even $N$, the discrepancy is at most $2/N$ per controller. An actual or certified finite circle-coverage gap above $4/N$ implies a grid win. The optional linearized-cost version also needs a matrix remainder bound for the proposed steps. | [18 Nov §3, finite-metric connection][circle] |

## How the results fit together

- **Against the parent.** `COV-ACCOUNT` and the directional cost estimate give
  `COV-ENV`. That proof bounds the *absolute* second derivative, so it can also
  supply two-sided cost intervals. The stated T2 coverage lower bound alone is
  insufficient to compare two updates. [11 Nov §2][envelope] · [18 Nov §1][finite]
- **Between finite proposals.** `COV-CROSS` and `COV-NET` are two sufficient
  comparisons. `COV-COHERENT` gives conditions for `COV-CROSS`. With the same
  intervals, `COV-CROSS` implies `COV-NET` because it guarantees all possible
  uniform successes and strictly more. `COV-NET` accepts any valid cost intervals,
  so `COV-ENV`'s curvature estimate, `COV-TAIL`, and `COV-QUAD` are alternative
  ways to supply them. `COV-SELECT` uses `COV-NET` to make a decision. `COV-RAY`
  concerns how the safety guard determines the proposed move. The finite
  comparisons take the two proposed moves as inputs. [18 Nov §1][finite] · [Certificate-strength note][net]
- **For the population slope.** `COV-POP` takes the exact circle formula and
  `COV-MIX` as inputs. `COV-LEVEL` is the older, more general sketch of the slope.
  `COV-TANGENT` links that slope to the T2 envelope. On the circle, a positive
  slope and an $O(s^2)$ cost remainder give a positive continuous-coverage bound
  for sufficiently short steps. `COV-GRID` starts with a *finite* gap, so the sign
  of a derivative alone is insufficient to use it. [11 Nov §2.4][first-order] · [18 Nov §3][circle]

The three-plant win and two-reset reversal illustrate what can happen at matched
step length. The archive audit measures how often the finite tests certify an
observed win. On Figure 1(c), the strict `COV-CROSS` test can account for only
7 of 265 joint wins even with exact endpoint costs. For the same 265 joint wins,
`COV-NET` certifies 33 with plant-wide `COV-TAIL` intervals and 182 with `COV-QUAD`.
The corresponding counts on the disjoint draws are 35 and 160 of 238. In the
report's older 201-update diagnostic, `COV-ENV` gave zero positive bounds against
the parent. The audit reports the population-slope comparison separately from the
certificate counts. [Examples][examples] · [Slope comparison][figure-check] · [Certificate audit][audit] · [Older diagnostic][theory]

## `COV-POP` in the report's notation

Use $P_H(K,\theta)$ from `eq:stage2_cost_matrix` and the fixed cost threshold
$h$ from `def:stage2_performance`. Denote coverage under the population law by
$C_{\mathrm{circle}}$. Its reference law draws a plant from a fixed finite family
with masses $\pi_\theta$ and draws the reset uniformly on the unit circle in
$\mathbb R^2$. Evaluate all gradients at the common parent $K$. The proof uses
the cost matrix $P_H$ and frozen training-gradient means. The Lyapunov certificate
$P$ and the choice of line search enter separately when specifying a safe
implementation. [Problem formulation][formulation] · [Circle proof][circle]

### Coverage gradient

For every positive-mass plant let $\ell_-\le\ell_+$ be the eigenvalues of
$P_H(K,\theta)$. Assume $h$ differs from these eigenvalues, with at least one
positive-mass plant satisfying $\ell_-<h<\ell_+$. The plants that straddle $h$
are called active here. For an active plant define

$$
y_\theta=\frac{h-\ell_-}{\ell_+-\ell_-},\qquad
f_\theta=\frac{1}{\pi\sqrt{(h-\ell_-)(\ell_+-h)}},\qquad
b_\theta=(1-y_\theta)\nabla_K\ell_-+y_\theta\nabla_K\ell_+.
$$

In the eigenbasis, the cost is $\ell_-+(\ell_+-\ell_-)\sin^2\alpha$. Uniform
angles give coverage $2\arcsin(\sqrt{y_\theta})/\pi$ on that plant. The derivative
with respect to $h$ is the cost density $f_\theta$. The gradient with respect to
$K$ is $-f_\theta b_\theta$. The other positive-mass plants have locally constant
coverage. Summing over active plants gives

$$
f=\sum_{\theta\ \mathrm{active}}\pi_\theta f_\theta>0,\qquad
b_h=\frac{\sum_{\theta\ \mathrm{active}}\pi_\theta f_\theta b_\theta}{f},\qquad
\nabla_K C_{\mathrm{circle}}(K)=-f b_h.
$$

On an active plant each eigenvalue gradient equals the cost gradient at the
corresponding unit eigenvector reset. Averaging the four threshold resets cancels
the mixed terms and gives $b_\theta$. Thus $b_h$ is the threshold mean
with each plant weighted by its cost density at $h$. When training uses the same
continuous law as evaluation, the mean gradient in a shrinking band converges to
$b_h$. For a finite training grid, use the actual band mean and the approximation
error in the next part. [Circle proof][circle]

### Sufficient mixture weight and conclusion

Let $b$ be the mean cost gradient of the background training law conditioned on
the nonempty band $|J_{H,K}(z)-h|\le w$, and $m_0$ the unconditional background
mean. Freeze $m_1=(1-\lambda)m_0+\lambda b$ for $0\le\lambda<1$. Assume
$c=-\langle b_h,m_0\rangle_F>0$ and
$\|b-b_h\|_F\le\epsilon<\|b_h\|_F$. It suffices to take

$$
\lambda>\frac{c}{c+\|b_h\|_F(\|b_h\|_F-\epsilon)}.
$$

Indeed $\langle b_h,b\rangle_F\ge\|b_h\|_F(\|b_h\|_F-\epsilon)$, so
$\langle b_h,m_1\rangle_F>0$ while $\langle b_h,m_0\rangle_F<0$. The derivative
of $C_{\mathrm{circle}}(K-s m_i)$ at $s=0$ is $f\langle b_h,m_i\rangle_F$.
Differentiability gives, for independently sufficiently small positive $s_0$ and
$s_1$,

$$
C_{\mathrm{circle}}(K-s_1m_1)>C_{\mathrm{circle}}(K)>
C_{\mathrm{circle}}(K-s_0m_0).
$$

This is a one-step result at the common parent. On a fixed finite grid, both small
steps can leave every acceptance status unchanged. A claim for the experimental
step requires a finite-step comparison such as `COV-GRID` or `COV-NET`. [Mixture-weight condition and grid connection][circle]

## `COV-TURN` at equal step length

Start uniform training and boundary-targeted training at the same controller.
Give both proposals the same step length. If adding weight to the band changes
the direction of the step, the targeted direction gives a better first-order
rate of cost reduction **on the training band**. [Original turn identity][finite]

### Definitions

- **Controller and cost.** $K$ is the parent controller gain. A training
  condition $z=(\theta,x)$ specifies a plant $\theta$ and an initial state $x$.
  $J_{H,K}(z)$ is its cost over $H$ time steps at $K$, and
  $g_z=\nabla_K J_{H,K}(z)$ is that cost's gradient with respect to the gain.
- **Band and training laws.** $h$ is the acceptance threshold and $w>0$ is the
  band half-width. Let $q_0$ be the background training law, uniform in the
  archived study. Assume the set of conditions with $|J_{H,K}(z)-h|\le w$
  has positive $q_0$ mass. Let $q_B$ be $q_0$ conditioned on that band and
  $q_1=(1-\lambda)q_0+\lambda q_B$ the targeted law. The weight $0<\lambda<1$
  sets how much of the targeted law comes from the band. The band and all three
  laws are frozen at $K$.
- **Mean gradients.** $m_0$ is the average of $g_z$ under $q_0$, $b$ is its
  average under $q_B$, and $m_1$ is its average under $q_1$. Taking the average
  with the mixture weights gives $m_1=(1-\lambda)m_0+\lambda b$ (`COV-MIX`).
- **Directions and step length.** Write $\langle\cdot,\cdot\rangle_F$ for the
  Frobenius inner product, the sum of entrywise products, and $\|\cdot\|_F$ for
  its norm. Assume both $m_0$ and $m_1$ are nonzero. For proposal index $i$,
  with $i=0$ for background and $i=1$ for targeted training, set
  $u_i=m_i/\|m_i\|_F$. The descent direction is $-u_i$, since the update aims
  to lower cost. Both proposed gains $K-r u_i$ are a distance $r>0$ from $K$.

### What the result compares

Let $F_B(\widetilde K)$ be the mean cost $J_{H,\widetilde K}(z)$ under the
frozen band law $q_B$, evaluated at a generic controller gain $\widetilde K$.
The gradient of $F_B$ at $K$ is $b$, so the derivative of $F_B(K-r u_i)$ at
$r=0$ is $-\langle b,u_i\rangle_F$. Define $a_i=\langle b,u_i\rangle_F$ as the
**first-order band cost reduction per unit step** for proposal $i$. The linear
prediction for the cost drop at length $r$ is $r a_i$. A negative $a_i$ means
the band's cost initially rises along that direction.

The improvement in that rate is exactly

$$
a_1-a_0=
\frac{\|m_1\|_F+(1-\lambda)\|m_0\|_F}{2\lambda}
\|u_1-u_0\|_F^2.
$$

The coefficient is positive. The rate improves strictly when $u_1\ne u_0$ and
stays the same when the two unit directions coincide.

### Proof

Rearrange the mixture of the two gradients to express the band mean in terms
of the two unit directions.

$$
\lambda b=m_1-(1-\lambda)m_0
=\|m_1\|_F u_1-(1-\lambda)\|m_0\|_F u_0.
$$

Take the inner product with $u_1-u_0$, the change in unit direction. The left
side is $\lambda(a_1-a_0)$. Both unit directions have norm one, so

$$
\langle u_1,u_1-u_0\rangle_F
=-\langle u_0,u_1-u_0\rangle_F
=1-\langle u_0,u_1\rangle_F
=\tfrac12\|u_1-u_0\|_F^2.
$$

The two terms on the right of the mixture therefore contribute the same
squared-distance factor, multiplied by $\|m_1\|_F$ and
$(1-\lambda)\|m_0\|_F$, respectively. Dividing by $\lambda$ gives the claimed
rate improvement. [Original turn identity][finite]

For a two-coordinate example, take $m_0=(1,0)$, $b=(0,1)$, and $\lambda=1/2$.
The background direction has zero projection onto the band gradient, so
$a_0=0$. The mixture gives $m_1=(1/2,1/2)$ and $a_1=1/\sqrt{2}$. At the same
step length, part of the targeted move now points down the band's mean cost.

This identity also applies on a finite training grid. Its alignment is with
$b$, the mean on the training band. For population coverage, `COV-POP` uses
$b_h$, the density-weighted mean cost gradient at the threshold. For actual
finite reference steps, `COV-COHERENT` combines the band projections with cost
margins and a prediction error bound to certify extra crossings.

[nov11]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md
[envelope]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#2-t2-a-coverage-lower-bound-computable-before-the-update
[first-order]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#24-the-envelope-is-exact-to-first-order-proposed
[structure]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#33-two-structural-facts
[rate]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#34-the-first-order-coverage-rate-proposed
[ideal]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#35-comparing-targets-to-first-order-proposed
[radius]: 2026-11-11-t2-t3-coverage-bound-and-targeting.md#37-the-open-finite-step-theorem
[finite]: 2026-11-18-t3-boundary-targeting.md#1-a-finite-step-theorem-for-the-measured-coverage
[examples]: 2026-11-18-t3-boundary-targeting.md#2-three-plants-where-targeting-buys-one-additional-success
[circle]: 2026-11-18-t3-boundary-targeting.md#3-why-a-narrow-band-is-a-plausible-training-law
[figure-check]: 2026-11-18-t3-boundary-targeting.md#4-check-against-figure-1c
[net]: 2026-11-18-t3-certificate-strength.md#a-certificate-for-the-net-gain
[audit]: 2026-11-18-t3-certificate-strength.md#what-changed-on-the-archived-families
[selection]: 2026-11-18-t3-certificate-strength.md#a-way-to-state-the-final-result
[theory]: ../Evaluation_Guided_Domain_Randomization/Report_Sections/05_theoretical_results.tex
[formulation]: ../Evaluation_Guided_Domain_Randomization/Report_Sections/02_problem_formulation.tex
