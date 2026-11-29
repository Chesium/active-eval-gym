# Questions and answers, part 3

Short answers to questions raised while reading the discussion notes and report drafts. Earlier parts:
[part 1](q_and_a.md) and [part 2](q_and_a_2.md).

## In the one-step contraction model, what is the intuition behind $\pi(t)$ with a Rayleigh radius?

Asked about [`08_one_step_contraction.tex`](../Evaluation_Guided_Domain_Randomization/Report_Sections/08_one_step_contraction.tex),
Definition `onestep` and Lemma `onestep_closed`. There $\pi(t)=1-e^{-c/t}$, with
$c=\rho^2/(2\sigma^2)$ and $t=g_\theta(\hat x)^2$ the squared one-step gain in direction $\hat x$.

**Short answer:** $\pi(t)$ is the **fraction of random starts in one fixed direction that a single step
puts inside the target ball**, when the closed loop stretches that direction by $\sqrt t$. Rewritten, it
is a race between the start's size and the size this direction can afford:

- **The start's size.** Measure the squared start radius in units of $2\sigma^2$:
  $E=\varsigma^2/(2\sigma^2)$. For a Rayleigh radius, $E$ is a standard exponential random variable.
- **What the direction can afford.** The pair is accepted when $\varsigma^2t\le\rho^2$, that is, when
  $E\le c/t$. The number $c/t$ is the largest start size that still lands in the ball.

So
$$
\pi(t)=\Pr(E\le c/t)=1-e^{-c/t},
$$
the exponential CDF evaluated at the size this direction can afford. A larger gain affords less, so
success is rarer. The rest of this answer gives three pictures of the same fact, then what follows from
them.

### Three pictures of the same number

**1. A threshold radius on a ray.** Fix plant $\theta$ and direction $\hat x$. A start
$x=\varsigma\hat x$ lands at distance $\varsigma g$, so it is accepted exactly when
$\varsigma\le\bar\varsigma=\rho/g$. In the start plane, the accepted set is the ellipse
$G_\theta^{-1}(\text{target ball})$. Along the ray through $\hat x$, that ellipse reaches out to
$\bar\varsigma$. So $\pi$ is the Rayleigh CDF at $\bar\varsigma$:
$\Pr(\varsigma\le\rho/g)=1-e^{-\rho^2/(2\sigma^2g^2)}$.

- Directions that $G_\theta$ stretches have short threshold radii and small $\pi$.
- Directions that it shrinks have long threshold radii and $\pi$ near 1.

**2. A zoomed cloud of landing points.** The step multiplies every start on that ray by $g$. Scaling a
Rayleigh variable scales its parameter, so the landing distance $\varsigma g$ is Rayleigh with scale
$g\sigma$. Then $\pi=\Pr(\text{landing distance}\le\rho)$. The controller zooms the cloud of starts by
$g$, and $\pi$ is the fraction of the zoomed cloud that falls in the target.

**3. A random start size against a fixed allowance.** This is the short answer. $E$ is random, and the
allowance $c/t$ depends only on the controller and the direction. Each picture adds something:

- Picture 1 shows where the boundary sits.
- Picture 2 shows that the controller acts as a zoom.
- Picture 3 shows why the formula is a plain exponential: in two dimensions the squared radius of
  $N(0,\sigma^2I)$ is exponential.

### Only one number matters: $g\sigma/\rho$

$c/t=\tfrac12(\rho/(g\sigma))^2$. So $\pi$ depends only on how large the typical landing distance
$g\sigma$ is compared with the target radius $\rho$. Doubling $\rho$ has the same effect as halving the
gain. Inverting the formula gives a clean statement: $\pi=p$ exactly when the threshold radius $\rho/g$
equals the $p$-quantile of the start radius.

| Success probability $p$ | Allowance $u=c/t$ | $t/c$ | $g\sigma/\rho$ | Remark |
|---:|---:|---:|---:|---|
| 0.99 | 4.61 | 0.22 | 0.33 | |
| 0.90 | 2.30 | 0.43 | 0.47 | |
| 0.86 | 2.00 | 0.50 | 0.50 | peak of the training weight $\omega(p)$ |
| 0.78 | 1.50 | 0.67 | 0.58 | peak of sensitivity to a unit gain step (see below) |
| 0.63 | 1.00 | 1.00 | 0.71 | steepest point in $\log t$ |
| 0.50 | 0.69 | 1.44 | 0.85 | $\rho/g$ equals the Rayleigh median $1.18\sigma$ |
| 0.10 | 0.105 | 9.5 | 2.18 | |
| 0.01 | 0.010 | 99.5 | 7.05 | |

The move from "almost always accepted" to "almost never" is fairly gradual. Going from $p=0.9$ to
$p=0.1$ takes a factor of 22 in $t$, or 4.7 in the gain.

### The two ends behave very differently

- **Small gain ($t\ll c$): failure is a Gaussian tail event.** A start fails only if it is
  exceptionally far out, $E>c/t$. So $1-\pi=e^{-c/t}$, and $\pi$ approaches 1 exponentially fast. At
  $t=0$ the direction is sent straight to the origin and every start is accepted, so $\pi(0)=1$.
- **Large gain ($t\gg c$): success needs a start very near the origin.** Only starts within the small
  disk $\varsigma\le\rho/g$ succeed. Near its center the 2-D Gaussian is almost flat. The disk's mass is
  therefore about its area times the Gaussian's peak density. The circle constants cancel, leaving
  $\bar\varsigma^2/(2\sigma^2)=c/t$. So $\pi(t)\approx c/t$, which is only a **polynomial** decay.

This asymmetry matters for the weights. A strongly expanding direction is never written off completely:
some starts are always small enough to succeed. Yet its weight $\omega(p)$ still tends to zero, because a
small step cannot move much mass across such a tiny disk.

### Why it is smooth, and what other radius laws give

Coverage changes only when a gain change slides a threshold radius $\rho/g$ across start mass. How
smoothly that happens depends on the radius law:

| Radius law | $\pi(t)$ | Shape |
|---|---|---|
| Fixed radius $\varsigma=1$ (the recorded studies' circle) | $\mathbf 1\{t\le\rho^2\}$ | A step: each pair is all-or-nothing, so coverage has no useful gradient |
| Uniform on a disk of radius $r$ | $\min\{1,\rho^2/(r^2t)\}$ | The same $1/t$ tail, but a kink at full acceptance (Remark `onestep_price`) |
| Rayleigh with scale $\sigma$ | $1-e^{-c/t}$ | Smooth everywhere. Its large-$t$ tail $c/t$ is the same small-disk effect as the uniform law's |

On a logarithmic axis the Rayleigh case has a fixed shape. The failure probability
$1-\pi=\exp(-e^{-(\ln t-\ln c)})$ is exactly a standard Gumbel CDF in $\ln t$, centered at $\ln c$.
Changing $\rho$ or $\sigma$ therefore only slides the curve left or right in $\log t$; it never changes
its shape. This is why the derivative bounds on $\pi$ in Theorem `onestep_radius` are universal once $c$
is factored out.

### How $\pi$ becomes the weight $\omega(p)$

**The success rate measures the gain.** The map $p=\pi(t)$ is strictly decreasing and invertible:
$u=c/t=-\ln(1-p)$. So the success rate of a plant–direction pair under the current controller pins down
its gain, $t=c/(-\ln(1-p))$. This is what makes the training law evaluation-guided: measure $p$, and you
know where the pair sits on the curve.

**How sensitive is the pair? It depends on what you hold fixed.**

| Change measured in | Sensitivity of $p$ | Peak at |
|---|---|---|
| absolute $t$ | $c\,\lvert\pi'(t)\rvert=u^2e^{-u}=(1-p)\ln^2(1-p)=\omega(p)$ | $u=2$, $p\approx0.86$ |
| relative $t$ ($\log t$) | $u\,e^{-u}$ | $u=1$, $p\approx0.63$ |
| a unit gain step, in that pair's steepest direction | $\propto u^{3/2}e^{-u}$, because $\lVert\nabla_Kt\rVert_F=2g$ also grows with the gain | $u=3/2$, $p\approx0.78$ |

The 0.86 in Theorem `onestep_gradient` is the weight placed **in front of the training gradient**
$\nabla_Kt$. That gradient is itself larger for high-gain pairs. Measured per unit change in $K$, a single
pair's own sensitivity peaks a little lower, near $p\approx0.78$. Every version vanishes at $p=0$ and
$p=1$, which is the qualitative message: train where success is "sometimes, but not always" achieved.

### Caveats

- **Rayleigh equals Gaussian only in two dimensions.** For $x\sim N(0,\sigma^2I_n)$, $\varsigma^2/\sigma^2$
  is $\chi^2_n$. Then $\pi(t)=P(n/2,\,c/t)$, the regularized lower incomplete gamma function, which reduces
  to $1-e^{-c/t}$ at $n=2$. In higher dimensions, `08`'s Rayleigh radius is a modeling choice, not "a
  Gaussian start".
- **$\pi$ is per direction.** Coverage averages it over directions and plants. The bounds of Proposition
  `onestep_stability`(ii) come from placing every gain between $\sigma_{\min}(G_\theta)$ and
  $\sigma_{\max}(G_\theta)$ and using the fact that $\pi$ is decreasing.
- **The same $\pi$ works at longer horizons.** At $H>1$, $t$ becomes the $H$-step quadratic form
  $q_\theta(\hat x)=\hat x^\top\widetilde P_\theta\hat x$, and $\pi$ itself is unchanged
  ([longer-horizon note](2026-11-27-one-step-model-longer-horizon.md), §3.1).
