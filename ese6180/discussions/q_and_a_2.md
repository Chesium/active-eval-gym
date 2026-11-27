# Questions and answers, part 2

Short answers to questions raised while reading the discussion notes. Part 1 is
[q_and_a.md](q_and_a.md).

## In T5 (`COV-LEVEL`), why does the reset law matter so much, when a condition is a plant *and* a reset?

Asked about [the theorem-chain note](2026-11-19-coverage-chain-theorems.md), T5 and
[Regular].

**Short answer:** because the plant family is finite. The plant coordinate of $z=(\theta,x)$ is
discrete, so it supplies no smoothness. A gain change never moves mass from one plant to another.
It moves each plant's threshold surface through that plant's reset space. So the reset law is the
only place a density can come from, and it decides three things:

- whether coverage has a gradient at all;
- how much mass sits at the threshold;
- which way the gradient points.

The plant family decides which threshold surfaces exist and how much each one counts.

### Coverage is a sum of reset masses, one per plant

Since $\Theta$ is finite and $\mu(\theta)$ does not depend on the gain,

$$
C(K)=\sum_\theta\mu(\theta)\;\mu\big(\{x:\ x^\top P_H(K,\theta)\,x\le h\}\ \big|\ \theta\big).
$$

- **The plant** fixes the matrix $P_H(K,\theta)$, and so the shape of its acceptable reset set:
  an ellipsoid on $\mathbb R^n$ when $P_H\succ0$, a union of arcs on the circle.
- **The gain** reshapes every such set through $P_H(K,\theta)$.
- **The reset law** $\mu(\cdot\mid\theta)$ measures how much mass that reshaping gains or loses.

The weights $\mu(\theta)$ are constants. Differentiating $C$ therefore differentiates only the
inner reset masses. This is why T5 is a sum over $\theta$ with weights $\mu(\theta)$, and each term
is an integral over that plant's threshold surface against that plant's reset density:

$$
\nabla_KC(K)=-\sum_\theta\mu(\theta)\int_{\Gamma_\theta(h)}g_{(\theta,x)}\,
\frac{\rho_\theta(x)}{\|\nabla_xJ_{H,K}(\theta,x)\|}\,d\sigma(x).
$$

### The three things the reset law decides

1. **Whether the gradient exists.** If each plant's reset law is a finite grid, every term in the
   sum is piecewise constant in $K$, and so is $C$, however many plants there are. Its derivative
   is zero, or undefined when a condition sits exactly at $h$. This is why [Regular] (i) is a
   condition on $\mu(\cdot\mid\theta)$, and why row ⑤ exists.
2. **How much mass sits at the threshold.** $f_J(h)$ adds up, plant by plant, the reset density
   on $\Gamma_\theta(h)$ divided by $\|\nabla_xJ\|$. A plant whose threshold surface lies where its
   resets are rare contributes little. On the unit circle, a plant with $h$ outside
   $[\ell_-,\ell_+]$ contributes nothing, because its threshold surface is empty.
3. **Which way the gradient points.** $\bar g_h$ weights each threshold reset by
   $\rho_\theta/\|\nabla_xJ\|$. Keep the plants and the gain but change the reset law, and
   $\bar g_h$ changes, so the coverage-ascent direction changes. For example, a Gaussian stretched
   along one axis puts most of the weight on the threshold points along that axis. The four
   equal-weight threshold points of T5's circle formula are specific to uniform circle resets.

Point 3 is the practical reason for [Matched]. The band gradient $b$ estimates $\bar g_h$ only if
the training resets are distributed like the reference resets.

### Why the note stresses "any continuous reset law"

`COV-POP` proved the formula only for uniform resets on the unit circle, but it already allowed any
finite plant family. T5 therefore generalizes the reset side. The identity
$\nabla_KC=-f_J(h)\,\bar g_h$ needs only a density near each threshold surface and a regular
threshold. It does not need the circle or uniformity. Gaussian resets on $\mathbb R^n$ and uniform
resets on a sphere are both covered.

### Could the plant family supply the smoothness instead?

In principle, yes. Suppose $\theta$ ranged over a continuum with a density, and $J$ varied smoothly
in $\theta$. The coarea formula on the joint space $\Omega$ would then give a formula of the same
shape, with weights $\rho(z)/\|\nabla_zJ\|$. Even a single fixed reset per plant would then give a
differentiable coverage. The note does not state or prove this, because the studies use a finite
family.

In the studies neither coordinate is continuous: the plant family is finite and the reference law
is a grid of 256 directions per plant. T5 describes the uniform-circle limit of that grid, not the
grid itself.

## What does "turn" mean? Is it turning the sample cost gradient toward $\bar g_h$, and do differences like $a_1-a_0$ or $\dot c_1-\dot c_0$ measure it?

Asked about [the theorem-chain note](2026-11-19-coverage-chain-theorems.md), T2, T6 and T12.

**Short answer:** almost. The turn is the change in the *unit step direction* caused by giving
weight $\lambda$ to the band:

$$
\text{turn}=u_1-u_0,\qquad \|u_1-u_0\|_F=2\sin(\varphi/2).
$$

Two corrections to your reading:

1. **It turns toward the band mean $b$, not toward $\bar g_h$.** Training sees only $b$. The
   assumption [Band≈Threshold] is exactly the claim that turning toward $b$ also turns toward
   $\bar g_h$.
2. **The differences measure what the turn buys, not the turn itself.** The turn is one vector.
   $a_1-a_0$ is its projection onto $b$. $\dot c_1-\dot c_0$ is its projection onto $\bar g_h$,
   times $f_J(h)$:

$$
a_1-a_0=\langle b,\ u_1-u_0\rangle_F,\qquad
\dot c_1-\dot c_0=f_J(h)\,\langle\bar g_h,\ u_1-u_0\rangle_F .
$$

The size of the turn itself is $\|u_1-u_0\|_F$, or equivalently the angle $\varphi$. The
subscripts $1-0$ are just the arm comparison, targeted minus uniform, applied to any quantity.

### Where the turn comes from

By T1, $m_1=(1-\lambda)m_0+\lambda b$. The targeted mean is a positive combination of the uniform
mean and the band mean, so it lies between them in the plane they span. Mixing in the band
therefore rotates the step direction from $u_0$ toward $b$. If $m_0$ is already a positive multiple
of $b$, there is nothing to rotate: $u_1=u_0$ and the turn is zero. That is the "symmetric
families have no turn" caveat in §9 of the note.

The comparison is between directions at **equal step length** on purpose. Normalizing to $u_i$
removes the effect of a longer mean gradient travelling further at the same step size. Only the
turn is left, and it is the only thing targeting changes. When the safety guard sets the step
length, only the direction matters anyway (`COV-RAY`).

### What each theorem says about the same turn

| Result | Projected onto | What it says about the turn |
|---|---|---|
| T2 | $b$, the training band | $\langle b,u_1-u_0\rangle_F=\kappa_\lambda\|u_1-u_0\|_F^2\ge0$. Always helps the band, with no further assumption |
| T6 | $\bar g_h$, the threshold | Split $\bar g_h=b+(\bar g_h-b)$. The first piece gives T2's payoff. The second costs at most $\varepsilon\|u_1-u_0\|_F$. So $\dot c_1-\dot c_0\ge f_J(h)\|u_1-u_0\|_F(M_\lambda-\varepsilon)$ |
| T12 (`COV-COHERENT`) | Each reference condition near $h$ | The window of old excesses that only targeting crosses has width $r(\kappa_\lambda\|u_1-u_0\|_F^2-2\delta)-2E$. The turn opens it; gradient spread and curvature close it |

**In angles.** Since $a_i=\|b\|_F\cos\angle(b,u_i)$, $a_1-a_0\ge0$ says the step's angle to $b$
shrinks. Likewise,

$$
\dot c_1-\dot c_0=f_J(h)\,\|\bar g_h\|_F\,\big[\cos\angle(\bar g_h,u_1)-\cos\angle(\bar g_h,u_0)\big]
$$

says whether the angle to the coverage-ascent direction shrinks. T2 guarantees the first. The
second is what we want, and T6 gets it from the first when $M_\lambda>\varepsilon$.

### So is the turned direction "better according to `COV-LEVEL`"?

Only through the bridge. T5, with T8, says $\bar g_h$ is the steepest coverage-ascent direction.
A step at a smaller angle to $\bar g_h$ therefore has a larger first-order coverage rate per unit
length. The turn always reduces the angle to $b$. It reduces the angle to $\bar g_h$ when
$M_\lambda>\varepsilon$.

**What $M_\lambda$ measures.** $M_\lambda=\langle b,\,(u_1-u_0)/\|u_1-u_0\|_F\rangle_F$ is the
component of $b$ along the unit turn direction. It is not small just because the turn is small: as
$\lambda\to0$ it tends to $\|b-\langle b,u_0\rangle_Fu_0\|_F$, the part of $b$ orthogonal to the
uniform direction. (A scratch check with random vectors confirms both this limit and T2's identity.)
So the two parts of T6's bound play different roles:

- **The sign** depends on $M_\lambda-\varepsilon$: does $b$ pull off the uniform direction more
  strongly than the band misrepresents the threshold?
- **The size** scales with the turn length $\|u_1-u_0\|_F$.

## From T10 on, is row ⑤ just "compute model-based bounds and compare them"? Do T12–T14 say when the bounds must come out in targeting's favour?

Asked about [the theorem-chain note](2026-11-19-coverage-chain-theorems.md), §7.

**Short answer:** your reading is right for T11 and T13, and partly right for T12.

- **T11** is a set inclusion plus monotonicity of $\mu$: if targeting's worst case beats uniform's
  best case, targeting wins.
- **T13** is a case split on top of T11.

Neither says *when* the comparison will favour targeting. Computing the intervals decides that.

Two results do give a priori conditions. They are stated in terms of model structure, not the
computed intervals:

- **T14 with T6 or T7 (first order).** Suppose the turn beats the representation error,
  $M_\lambda>\varepsilon$. Then on a continuous reset law the certificate passes for every short
  enough equal step.
- **T12's `COV-COHERENT` (finite step).** Suppose the gradients near the threshold are within
  $\delta$ of $b$, and the turn's payoff beats spread and curvature. Then any reference mass in an
  explicit window of old excesses is a guaranteed win.

Neither is the theorem you are asking for: one that holds at finite steps, is a priori, and is
valid on grids. That theorem is still open (`COV-RADIUS`, and
[11 Nov §3.7](2026-11-11-t2-t3-coverage-bound-and-targeting.md#37-the-open-finite-step-theorem)).

### What is trivial and what is not

| Result | Kind | Where its content is |
|---|---|---|
| T10 | Computation with a real proof | The intervals keep the signed curvature, and what is left over is $O(\|\Delta\|^3)$. Validity alone is cheap: `COV-ENV`'s intervals were valid too, and certified nothing in 201 updates. The content is tightness |
| T11 | Bookkeeping | The inclusion $\{U\le h\}\subseteq\{J\le h\}\subseteq\{L\le h\}$. The useful parts are that it allows individual losses, and that with T10 intervals it recognizes 182 of 265 observed joint wins |
| T12 `COV-CROSS` | Bookkeeping | Checks 1–3 are again conditions on computed $p_{iz}$ and $E_{iz}$. Its role is to name the mechanism: keep every success, then add crossings |
| T12 `COV-COHERENT` | Structural, finite step | See below |
| T13 | Procedure | Safe by construction. It does not claim targeting is better, only that choosing it when certified never hurts |
| T14 | Structural, first order | See below |

### T14: the a priori claim at first order

T14 says the certificate loses nothing at first order:

$$
\underline C_1-\overline C_0=r\,(\dot c_1-\dot c_0)+o(r).
$$

The right side is not computed from intervals. T6 bounds it from below using the turn:

$$
\dot c_1-\dot c_0\ \ge\ f_J(h)\,\|u_1-u_0\|_F\,(M_\lambda-\varepsilon).
$$

So under [Frozen], [Regular] and equal steps, **if $u_1\ne u_0$ and $M_\lambda>\varepsilon$, then
$\underline C_1>\overline C_0$ for every small enough $r$.** Add T7's condition on $\lambda$, which
gives $\dot c_1>0$, and the certificate also beats the parent.

This is the kind of statement you describe: assumptions not derived from the bounds imply an
ordering of the bounds. $M_\lambda$, $\varepsilon$ and $f_J(h)$ are properties of the gradients at
$K$, and the conclusion is about the intervals.

**What T14 adds over T6 alone.** T6 already says $C(K-ru_1)>C(K-ru_0)$ for small $r$. T14 says the
*checkable* certificate sees it too, so the conservatism of the intervals never hides a first-order
advantage. That is not automatic. It needs interval widths of order $r^2$ near the threshold and a
bounded cost density near $h$.

**Limits.**

- **No radius.** "Small enough" is not given, because `COV-RADIUS` is open. For the steps actually
  taken, the claim says nothing.
- **Continuous resets only.** On a finite grid, short steps change nothing, and both sides are
  zero.
- **Equal lengths.** The arms' own line searches give unequal steps.
- **Status.** T14 is a sketch.

### `COV-COHERENT`: the a priori claim at a finite step

Assume equal lengths $r$, $\|g_z-b\|_F\le\delta$ and $E_{iz}\le E$ on the set $\mathcal A$ where
status could change. Every reference condition with old excess in the window

$$
\max\{0,\ r(a_0+\delta)+E\}<e_z\le r(a_1-\delta)-E
$$

is a guaranteed win. The window is nonempty when
$r\,\kappa_\lambda\|u_1-u_0\|_F^2>2r\delta+2E$, provided its upper end is positive. The inputs are
structural: the turn (T2), the gradient spread near the threshold, and the curvature. They are not
the endpoint intervals. Two things are still not a priori:

- **Mass in the window.** The guaranteed gain is the window's $\mu$-mass. On a grid, whether any
  condition falls in the window must be checked. For a continuous law with positive cost density
  near $h$, a nonempty window always carries mass.
- **The spread assumption is strong, and the archives violate it.** With a nonempty window, the
  assumption on all of $\mathcal A$ forces the targeted step to lower the cost of every condition
  near the threshold, so nothing is lost relative to the parent (check 3). In Figure 1(c), 197 of
  265 joint wins lost some condition. The all-condition test that `COV-COHERENT` implies passes on
  only 7 of 265 even with exact endpoint costs. `COV-COHERENT` explains the mechanism on coherent
  families such as the three-plant example. It is not what certifies wins on the archives.

### Why there cannot be an unconditional ordering

The [18 Nov two-reset example](2026-11-18-t3-boundary-targeting.md#2-three-plants-where-targeting-buys-one-additional-success)
("How targeting can lose") has the same step length for both arms, and both arms lower the cost of
both resets. Uniform still wins: it reaches coverage 1, and targeting stays at 1/2.

- Only the accepted reset is in the band, so $b$ is that reset's gradient.
- The turn therefore points toward a condition that is already accepted, and away from the
  rejected one, the only one that can be gained.
- In `COV-COHERENT`'s terms, the spread is at least $\|g_{\rm rejected}-b\|_F=1.5$, against a
  turn payoff of $a_1-a_0\approx0.18$ per unit step.

Any a priori claim needs a hypothesis that this example fails. Turn-versus-spread and
turn-versus-$\varepsilon$ are such hypotheses.

### What a non-trivial finite-step theorem would need

It would need an explicit radius $r_\star$, built from model constants, such that
$M_\lambda>\varepsilon$ implies $\underline C_1>\overline C_0$ for all $r\le r_\star$. The 11 Nov
note sketches the expected form for the older envelope bound. It is the first-order advantage
divided by a constant built from:

- a bound on the cost density near $h$;
- the curvature or remainder coefficient;
- a bound on the alignments;
- how fast the conditional density varies.

T10 already supplies the remainder coefficient explicitly. Still missing are a bound on how $f_J$
and $\bar g_\tau$ vary near $h$, and a version for grids. With these, T6 and T14 would together
say: targeting provably beats uniform for every equal step up to $r_\star$.

**Update (20 November).** This theorem is now proved for Euclidean reset densities, and for any law
whose reset *scale* has a density, with a finite grid of directions allowed. See the
[explicit-radius note](2026-11-20-explicit-radius-theorem.md), Theorem 1 and Corollaries A–D. The
circle case is in the [circle companion](2026-11-20-explicit-radius-circle.md); it needs an
eigenvalue-gap condition. On the archived families the circle radius is about seven times shorter
than the steps actually taken. Randomizing the reset radius does not change that: those steps are
too large for any worst-case remainder.

For the studies as run, the honest framing for the report is still:

- **The superiority claims are first order:** T6 and T7.
- **The finite-step results are a certificate and a selection rule:** T11 and T13. They are worth
  stating because of what they recognize (182 of 265 joint wins), and because T14 says they are
  sharp at first order. Their proofs are not deep, and the report should not present them as
  evidence that targeting is better.

## Which result should headline the report? Should θ and the reset both be continuous, and does that make the earlier numerical tests useless?

Asked about [the explicit-radius note](2026-11-20-explicit-radius-theorem.md).

**Short answer:**

- **Headline.** Use the setting with a continuous perturbation parameter and a random reset, and
  state the guarantee for the *true coverage*. Leave the certificate inside the proof. In words:
  coverage moves only at the robustness edge, so if boundary weighting turns the update toward
  that edge, the targeted step provably beats the uniform step for every step length up to an
  explicit radius.
- **Reset only.** Yes, it makes sense. It is the weakest assumption the proof needs: only the
  reset *scale* of the *reference* law must have a density. Making θ continuous adds the
  parameter-space reading, not validity. The opposite case, θ continuous with a fixed reset, is
  the one we cannot yet prove.
- **Earlier numerics.** They are not useless:
  - results that are exact for any law, T9–T13, keep their numbers;
  - the qualitative finding survives a change of reference law;
  - but the archives cannot validate the headline's *quantitative* claim, because their reference
    law has a fixed radius and their steps exceed the guaranteed radius.

  A rerun with the headline's reference law would make the two match.

### A headline that is easy to state

**One sentence.** Coverage changes only at the robustness edge, so training at the edge is the
right direction; when that reweighting turns the update toward the edge, the targeted update
provably beats uniform for every step up to an explicit length computed from the model.

**Informal theorem.**

*Setting:*

- linear plants $x_{t+1}=A(\theta)x_t+B(\theta)u_t$, with the perturbation parameter $\theta$
  drawn from a law on a compact set;
- a random reset $x=S\hat x$ whose scale $S$ has a smooth law;
- $H$-step LQ cost $J$, acceptance $J\le h$, and coverage $C(K)=\Pr(J\le h)$;
- one gradient step of length $r$ from a common controller $K$, along the uniform direction $u_0$
  or the boundary-targeted direction $u_1$.

*Claims:*

1. **Coverage moves only at the edge** (T5, Proposition E). $\nabla_KC=-f_J(h)\,\bar g_h$, where
   $\bar g_h$ averages the cost gradients over the plant–start pairs exactly at the threshold. For
   each start, these are the parameters at which the controller is just acceptable. They are
   weighted toward parameters where the cost changes slowly with $\theta$.
2. **Targeting turns toward the edge** (T2, T6). If the band's push along the turn beats the
   band's representation error, $M_\lambda>\varepsilon$, the targeted direction is more uphill for
   coverage: $\dot c_1>\dot c_0$.
3. **The advantage is guaranteed at finite steps** (Theorem P with Theorem 2 or Corollary A). If
   $\dot c_1>\dot c_0$, then $C(K-ru_1)>C(K-ru_0)$ for every $0<r<r_\star$, where $r_\star$ is
   computed from model quantities at $K$. The T11 certificate recognizes the win at every such
   $r$.

*Fine print:*

- $P_H(K,\theta)\succ0$ for every $\theta$, for example $Q\succ0$;
- $A$ and $B$ continuous in $\theta$;
- the scale density is smooth near the threshold radii;
- for the parameter-space form of claim 1 only: $\theta$ has a density and
  $\partial_\theta J\ne0$ at the edge.

**Why this, rather than the note's lead statement.** The note leads with the certificate,
$\underline C_1>\overline C_0$, because that is what the proof produces. A reader needs less: one
comparison of true coverages, with no interval machinery. The certificate belongs in the proof and
in a "how to check it" paragraph. In the headline say "an explicit radius"; give Theorem 2's
formula in the body, since it is the sharper one.

**Why it is not trivial.** "A better first-order direction wins for small steps" is just the
definition of a derivative. The content lies elsewhere:

- **Claim 1 says which direction is the right one.** It is built only from the edge, and that is
  the mechanism behind boundary targeting.
- **Claim 3 turns "small" into a number.** That number is computed before either step is scored.

**What not to claim.**

- **That it certifies the studies' actual steps.** On the archives it does not: 0 of 57.
- **That $r_\star$ is tight.** It is a median 0.20–0.25 of the radius at which the certificate
  stops working, and 1–2% of the radius at which the true advantage ends.
- **Anything about several rounds.**
- **That $\varepsilon$ is small in the studies.** It has not been measured on the archives.
- **That the constants are exact.** With continuous $\theta$, coverage and the constants are
  integrals, so the guarantee holds up to the error of the numerical integration, which should be
  reported.

### Does making only the reset continuous make sense?

Yes. There is an asymmetry worth stating plainly.

| What is continuous | Coverage gradient (T5) | Explicit radius (Theorems 1, 2, P) | Edge reading in parameter space |
|---|---|---|---|
| Reset scale only (finite plants; a grid of directions is fine) | Yes | Yes | No; the edge lives in reset space, plant by plant |
| $\theta$ and the reset scale | Yes | Yes (Theorem P) | Yes (Proposition E) |
| $\theta$ only (fixed reset, or a fixed-radius grid) | Yes, if $\partial_\theta J\ne0$ at the edge | Open; constants degenerate at stationary $\theta$ | Yes |
| Neither (the studies' reference law) | No: coverage is piecewise constant | Only via the circle and $4/N$, which is vacuous at $N=256$ | No |

**Why reset-only makes sense:**

- **It is what the proof needs.** Only the reset scale of the reference law must be continuous. A
  random scale is a random threshold, and that smooths coverage the way T3's ramp does. The plant
  law can be finite, continuous or mixed.
- **It is a sensible evaluation design.** "A fixed set of test plants, random start states" is a
  common protocol. Coverage is then the fraction of start states handled, averaged over the test
  plants. The edge is each plant's boundary of acceptable starts, the analogue of a recovery
  region.
- **It concerns the reference law only.** Training can stay on a finite grid; no result assumes
  [Matched].

**Why a continuous $\theta$ is still the better headline:**

- **It contains the reset-only case.** Theorem P allows any plant law, so a finite family is a
  special case.
- **It tells the parameter-space story,** which is the project's framing: environment
  perturbation $X$, policy, coverage over $X$.
- **It costs nothing in the guarantee.** The radius does not depend on how the plant law is
  chosen.

### Does this make the earlier numerical tests useless?

No. They fall into three groups.

1. **Results that hold for any reference law keep their numbers.** T9–T13 are exact on grids.
   The certificate-strength results are statements about the studies' grid law and remain true
   as stated: 182 of 265 joint wins recognized, and a certified mean advantage of 1.085 points
   for the selection rule.
2. **The empirical pattern survives a change of reference law.** On the 57 nonzero archived
   first-round pairs (same families, same steps), targeting beats uniform in true coverage:
   - in 35 under the continuous unit-circle law;
   - in 41 with a lognormal reset scale, $\sigma=0.1$;
   - in 36 with $\sigma=0.25$.

   So "targeting often wins" is not an artefact of the fixed-radius grid. These are scratch
   checks from the explicit-radius work.
3. **The archives cannot validate the headline's quantitative claim.** Their reference law has a
   fixed radius, so Theorems 1, 2 and P do not apply to it literally. Their steps are also longer
   than the guaranteed radius under every law tried. The headline's claims are validated instead
   by the new scratch checks: 340 Euclidean families and 120 continuous-$\theta$ families, with no
   violations.

   The archives still contribute an honest negative result. Real step sizes lie outside the
   guaranteed regime. There the signed second-order prediction tracks the truth, but no
   worst-case bound certifies it.

**The finite plant families are not the problem.** Theorem P covers finite plant laws directly.
The only mismatch is the fixed reset radius. If the headline uses a continuous $\theta$, though,
the handful of plants in a study family is a very coarse sample of the parameter law. Coverage under the
continuous law then needs many $\theta$ draws or dense quadrature in the evaluation, even if
training keeps a few plants.

**What to rerun so that headline and experiments match:**

- Change only the reference law. Keep the training grids. Evaluate coverage with a random reset
  scale, and with dense $\theta$ quadrature if the headline uses a continuous parameter.
- Report the targeting-versus-uniform win counts, $\dot c_1-\dot c_0$, $M_\lambda$ and
  $\varepsilon$, and $r_\star$ against the actual step lengths.
- Keep the old grid results as a separate, labelled design. Under the repository's rules, a new
  metric version must not overwrite them.
