# T2 and T3: a coverage bound before the update, and when boundary targeting helps

Date: 11 November 2026.

**18 November follow-up.** The [finite-step T3 theorem and Figure 1(c) check](2026-11-18-t3-boundary-targeting.md)
address the open comparison in §3.7. Three qualifications apply to the sketches below. A rejected
condition needs the proposed step inside both ends of its T2 crossing window. At a grid atom with
zero alignment, higher derivatives can decide its status. In §3.5 item 3, a background with
$\langle\bar g_h,\bar g_{\rm base}\rangle>0$ already has a positive rate at $\lambda=0$.
The follow-up uses a strictly opposing background when stating a positive switching weight.

Status: a discussion note for items T2 and T3 of the
[post-midterm todo list](2026-11-11-post-midterm-todo.md). It sets out the question, the method,
the sources, the assumptions and the limits of each item. Every result carries one of three labels:

- **Draft proof:** stated in the research note with a proof awaiting author review.
- **Proposed:** derived for this note, with a proof sketch only.
- **Scratch check:** numbers from throwaway scripts run on 11 November. They used the repository's
  update code and the family study's plant generators, first round only. They are not a recorded
  study, their scripts are not kept in the repository, and they need to be redone as a declared
  check before any of them goes into a report.

Everything here is about the exact, finite, known-plant linear setting of the midterm. Nothing
transfers to CartPole or PPO.

Sources:

- [Midterm report](../Evaluation_Guided_Domain_Randomization/midterm_report.tex), Sections 2 and 4.
- [Problem formulation](../Evaluation_Guided_Domain_Randomization/Report_Sections/02_problem_formulation.tex):
  `def:stage2_performance`, `def:stage2_training_law`, `def:stage2_admissibility`,
  `thm:stage2_cost_regression`, `prop:stage2_counterexample`.
- [Theoretical results](../Evaluation_Guided_Domain_Randomization/Report_Sections/05_theoretical_results.tex):
  `prop:stage3_envelope`, `prop:stage3_direction`.
- `src/active_eval_gym/linear_updates.py`: `curvature_bound`, `coverage_accounting`,
  `directional_derivatives`, `step_capacity`.
- [Family study design](../../docs/linear-family-study.md) and its retained report
  `artifacts/linear-family-study-v1-report/`.
- [Safe descent example](2026-11-04-safe-descent-coverage-example.md).

---

## 0. The story

Stage 2 shows that the safe Armijo update keeps the certificate verified and lowers the training
objective $F_q$. The safe descent example shows that this does not protect coverage: an accepted
step can halve it. The only coverage statement Stage 2 makes is one-sided. Losses are confined to
a band below the threshold, and on the recorded study that band is vacuous.

**T2** makes the accounting two-sided and directional. From the old costs, each condition's
gradient alignment with the step direction $D$, and a curvature bound, it gives a lower bound on
the coverage change that is computable before the new costs are seen. The draft bound has the
right structure but its curvature constant is about 186 times too large. With a tighter
constant, it nearly matches the observed change.

**T3** asks when that bound is positive, and when boundary targeting makes it larger than the
background. The proposed answer has three parts:

1. For small steps, only conditions on the acceptance boundary can change status. Coverage's
   first-order rate is therefore the boundary-averaged alignment.
2. The boundary target's direction maximizes that rate.
3. The background fails exactly when the bulk gradient opposes the boundary gradient.

T2's curvature term decides how far this first-order picture holds for an actual step. That
finite-step theorem is the open part.

| Piece | Label | Section |
| --- | --- | --- |
| Envelope lower bound | Draft proof | 2.3 |
| The envelope is exact to first order | Proposed | 2.4 |
| Why the bound is never positive, and tighter curvature | Proposed, scratch check | 2.5 |
| Alignment is linear in $q$: $a=\Gamma q$ | Follows from definitions; scratch check | 3.3 |
| A target acts only by turning $D$ | Draft proof | 3.3 |
| First-order coverage rate and target comparison | Proposed, scratch check | 3.4-3.5 |
| Band training is gradient ascent on a ramp-smoothed coverage | Proposed; follows from definitions | 3.4 |
| Finite-step coverage theorem | Open | 3.7 |

---

## 1. Setting and notation

This recaps the midterm's notation.

- **Conditions:** $z=(\theta,x)$ pairs a plant from a finite family $\Theta$ with a reset
  $x\in\mathcal X_0$. The closed loop is $G_K(\theta)=A(\theta)-B(\theta)K$.
- **Cost and coverage:** $J_z=J_{H,K}(z)$ is the $H$-step LQ cost and $h$ the threshold.
  $S=S_K^J=\{J_z\le h\}$ and $C_J(K)=\mu(S)$, with $\mu$ fixed.
- **Training law:** $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, where $q_{\rm tar}$ is
  $q_{\rm base}$ restricted to the band $|J_z-h|\le w$ and renormalized.
- **Direction:** with $g_z=\nabla_KJ_z\in\mathbb R^{m\times n}$, the step direction is
  $$D=-\nabla_KF_q(K)=-\sum_zq(z)\,g_z.$$
- **Step:** $\Delta K=sD$ with $s\le\bar s=\min\{s_0,s^*(D),\text{Armijo}\}$, where $s^*(D)$ is
  the step capacity of the safety test.
- **Distance to the threshold:** a rejected condition has excess $e_z=J_z-h>0$; an accepted one
  has slack $\sigma_z=h-J_z\ge0$.
- **Alignment:**
  $$a_z=-\langle g_z,D\rangle_F.$$
  It is the rate at which $z$'s cost falls along $D$. When $a_z>0$, the step helps $z$ to first
  order.

---

## 2. T2: a coverage lower bound computable before the update

### 2.1 What we want

Given $K$, a verified $P$, a direction $D$, and only the old evaluation, can we certify that a
step raises coverage? We want a function $L(s)$ with

$$
L(s)\le C_J(K+sD)-C_J(K)\qquad(0\le s\le\bar s),
$$

built from quantities known before the step. There are three reasons to want it:

1. **A criterion beyond descent.** The loop needs a test for coverage, because descent of $F_q$
   does not imply coverage.
2. **Ingredients for T3.** T3 needs gains and losses expressed through interpretable quantities
   for each condition: $a_z$, a curvature, and $e_z$ or $\sigma_z$.
3. **A route to model-free updates.** $a_z$ is a first-order quantity, the kind of thing finite
   trajectories can eventually estimate.

With known linear plants, exact new costs are cheap. $J_{H,K+sD}(z)$ is a polynomial in $s$ of
degree at most $2H$. The bound is therefore not needed for computation; its value lies in the
statements it supports. We should say this plainly in the report.

### 2.2 What it builds on

- **The cost-regression theorem.** `thm:stage2_cost_regression` supplies the exact identity
  $$C_J(K^+)-C_J(K)=\mu(\text{gained})-\mu(\text{lost}),$$
  and the one-sided bound that losses lie in $h-b_J<J_z\le h$. That bound uses only
  $\|\Delta K\|_2$, never the direction, and it is vacuous in practice:
  - for the first update, $b_J$ is 49.8 and 67.3 on the two plants, while the largest actual
    change is 1.00;
  - the loss band covers every accepted condition in all 201 recorded primary updates
    (`update_diagnostics.json`, `loss_band_covers_all_acceptable`);
  - those same 201 updates lost no mass at all.
- **A quadratic upper bound along a line,** the same device as the descent lemma behind Armijo's
  condition.
- **Forward sensitivity recursions** for $x_t$ and its derivatives along the ray, already
  implemented in `directional_derivatives` and `curvature_bound`.

### 2.3 The envelope bound (draft proof, `prop:stage3_envelope`)

Fix $K$, $D\ne0$ and $\bar s=\kappa/\|D\|_2$. For each plant set

$$
\overline M_\theta=\max\{1,\|G_K(\theta)\|_2+\|B(\theta)\|_2\kappa\},\quad
\beta_\theta=\|B(\theta)D\|_2,\quad
\bar k=\|K\|_2+\kappa,
$$

$$
w_0=\|Q\|_2+\|R\|_2\bar k^2,\quad w_1=2\|R\|_2\bar k\|D\|_2,\quad w_2=2\|R\|_2\|D\|_2^2.
$$

With $X_0=\|x\|_2$ and $U_0=V_0=0$, define

$$
X_{t+1}=\overline M_\theta X_t,\quad
U_{t+1}=\overline M_\theta U_t+\beta_\theta X_t,\quad
V_{t+1}=\overline M_\theta V_t+2\beta_\theta U_t,
$$

$$
C_z=\sum_{t=0}^{H-1}\big(2w_0(U_t^2+X_tV_t)+4w_1X_tU_t+w_2X_t^2\big).
$$

**Statement.** For $s\in[0,\bar s]$,

$$
J_{H,K+sD}(z)\le\mathcal U_z(s):=J_z-s\,a_z+\tfrac12C_zs^2,
$$

$$
C_J(K+sD)-C_J(K)\ \ge\ L(s):=\mu(\mathcal A(s))-\mu(\mathcal R(s)),
$$

$$
\mathcal A(s)=\{z\notin S:\mathcal U_z(s)\le h\}\ (\text{guaranteed gains}),\qquad
\mathcal R(s)=\{z\in S:\mathcal U_z(s)>h\}\ (\text{possible losses}).
$$

**Proof idea.**

- Let $\phi(r)=J_{H,K+rD}(z)$. Then $\phi'(0)=-a_z$.
- Differentiating $x_{t+1}=G_rx_t$ along the ray gives $x'_{t+1}=G_rx'_t-BDx_t$ and
  $x''_{t+1}=G_rx''_t-2BDx'_t$. By induction, $X_t$, $U_t$ and $V_t$ bound $\|x_t\|$,
  $\|x_t'\|$ and $\|x_t''\|$ on the whole segment.
- With $W_r=Q+K_r^\top RK_r$, this gives $|\phi''|\le C_z$. Taylor's formula with integral
  remainder then gives $\phi(s)\le\mathcal U_z(s)$.
- So the gained set contains $\mathcal A(s)$ and the lost set is contained in $\mathcal R(s)$.
  The bound follows from the identity in 2.2.

**Windows for one condition.** These come from solving the quadratic
$\tfrac12C_zs^2-a_zs\pm\cdot\le0$.

- *A rejected $z$ is gained* iff $a_z>0$, $a_z^2\ge2C_ze_z$, and
  $$s\in[s_z^-,s_z^+],\qquad s_z^\pm=\frac{a_z\pm\sqrt{a_z^2-2C_ze_z}}{C_z}.$$
  The condition $e_z\le a_z^2/(2C_z)$ is a **curvature-limited reach**: the step can carry $z$
  across $h$ only if it starts close enough. For small $e_z$ the first crossing is
  $s_z^-\approx e_z/a_z$.
- *An accepted $z$ is kept* iff
  $$s\le s_z^{\rm keep}=\frac{a_z+\sqrt{a_z^2+2C_z\sigma_z}}{C_z}.$$
  When $a_z\ge0$, $s_z^{\rm keep}\ge2a_z/C_z$.
- *Conflict on the boundary.* If $\sigma_z=0$ and $a_z<0$, then $s_z^{\rm keep}=0$. This is not
  an artifact of the envelope: $\phi'(0)>0$, so the true cost rises above $h$ for every small
  step.

### 2.4 The envelope is exact to first order (proposed)

**Assumption (R), regularity:**

- $\mu(\cdot\mid\theta)$ has a density $\rho_\theta$ on $\mathcal X_0$, continuous near the level
  set $\Gamma_\theta=\{x\in\mathcal X_0:J_{H,K}(\theta,x)=h\}$.
- $h$ is a regular value of $x\mapsto J_{H,K}(\theta,x)$ on $\mathcal X_0$, so the gradient
  along $\mathcal X_0$ does not vanish on $\Gamma_\theta$.
- $C_z$ is bounded near $\Gamma_\theta$.

On the unit circle used in the studies, the critical values of $x^\top P_H(\theta)x$ are the
eigenvalues of $P_H(\theta)$, so (R) asks that $h$ avoid them.

**Claim.** Under (R),

$$
\lim_{s\downarrow0}\frac{C_J(K+sD)-C_J(K)}{s}
=\lim_{s\downarrow0}\frac{L(s)}{s}
=\dot c(D):=\sum_\theta\mu(\theta)\int_{\Gamma_\theta}
\frac{a(\theta,x)\,\rho_\theta(x)}{\|\nabla_{\mathcal X_0}J_{H,K}(\theta,x)\|}\,d\sigma(x).
$$

Equivalently, $\dot c(D)=f_J(h)\,\mathbb E_\mu[a_z\mid J_z=h]$, where $f_J$ is the density of
$J_z$ under $\mu$.

**Proof sketch.**

1. *True change.* For small $s$, $J_{H,K+sD}(z)=J_z-sa_z+O(s^2)$. So the gained mass is
   $\mu\{0<e_z\le sa_z\}+O(s^2)$ and the lost mass is $\mu\{0\le\sigma_z<-sa_z\}+O(s^2)$. Under
   (R), the coarea formula turns these into $s\int(a)_+$ and $s\int(a)_-$ over the level set.
2. *The bound.* $L(s)$ uses the same windows, shifted by $\tfrac12C_zs^2$. With bounded density
   and bounded $C_z$, the shift moves both masses by $O(s^2)$.
3. *Leftover conditions.* Conditions with $0<a_z<C_zs/2$ and $\sigma_z<C_zs^2/2$ have mass
   $O(s^2)$.

**What it means.** For small steps, the envelope never fails to certify a gain because of
curvature; it fails because of the first-order sign. The curvature constant decides only how
large a step stays certified. This is what links T2 to T3.

**Finite grids and atoms on the threshold.** The studies use finite grids, where coverage is
piecewise constant in $s$.

- *No condition at $h$.* Nothing changes until the first crossing, and to first order a gain
  comes first iff
  $$\min_{z\notin S,\ a_z>0}\frac{e_z}{a_z}<\min_{z\in S,\ a_z<0}\frac{\sigma_z}{|a_z|}.$$
- *Conditions exactly at $h$.* Then $C_J(K+sD)-C_J(K)\to-\mu\{J_z=h,\ a_z<0\}$ as $s\downarrow0$,
  an immediate loss. This is the safe descent example's mechanism: both conditions sit at $h$, and
  the hand-set $q$ gives $a=(-\tfrac12,\tfrac12)$, so half the mass is lost at once.

### 2.5 Why the bound is never positive, and how to tighten it

**Recorded.** On the 201 primary updates the bound is never positive; its largest value is
$-0.156$, although coverage rose by up to $0.203$. It is positive, and tight at $0.25$, only on
the designed one-plant fixture, and there it is a step-size effect.

**Scratch check on the primary fixture.** The fixture uses the original pair, $K_0=I$, $H=10$, the
known $P=\mathrm{diag}(0.6,1.6)$ and the capacity step, over one round. Both targets give the same
numbers here, because their directions agree to cosine 0.9999.

| Curvature in the envelope | Median ratio to the true segment curvature | $L(s)$ | Actual change |
| --- | ---: | ---: | ---: |
| $C_z$ as implemented | 186 | $-0.539$ | $+0.090$ |
| Step radius in place of $\kappa$, $\|BD\|$ in place of $\|B\|\|D\|$, no floor at 1 | 13.4 | $-0.117$ | |
| Same recursion in the $P$-norm, using the certified margin | 11.2 | $-0.074$ | |
| Exact $\phi''(0)$ plus a bounded third-order term (route c below) | — | $+0.063$ | |
| Largest $\lvert\phi''\rvert$ on the segment (a diagnostic, not a bound) | 1 | $+0.086$ | |

- **Tolerance.** The bound stays positive while the curvature bound exceeds the true segment
  curvature by less than about 6 times. A factor of 4 gives $+0.027$, 6 gives $0$, and 8 gives
  $-0.027$.
- **Diagnosis.** At the accepted step, $\tfrac12C_zs^2$ is a median 30 times $|a_z|s$. Every
  accepted condition is flagged as a possible loss.
- **The structure is fine.** Even under the $P$-norm variant, all 38 flagged conditions have
  $a_z\ge125$, so the step helps them. The failure is the constant, not the structure of the
  bound.

**Why $C_z$ is loose:**

1. $\overline M_\theta$ uses the radius $\kappa=0.25$, but the actual step has $s\|D\|_2\approx0.03$.
   It also uses $\|B\|_2\|D\|_2$ where $\|BD\|_2$ would do.
2. The floor at 1, and powers of a norm, allow no decay even though the loop is stable. With
   $\overline M_\theta\approx1.26$ and $H=10$, $\overline M_\theta^{2t}$ reaches about 100.
3. The triangle inequalities on $x_t$, $x_t'$ and $x_t''$ discard all directional structure.

**Routes** (proposed):

- **(a) Segment radius.** The bound is needed only on $[0,s]$, so use
  $\overline M_\theta(s)=\|G_K(\theta)\|_2+s\|B(\theta)D\|_2$. The recursion needs no floor.
- **(b) $P$-norm recursion.** Along the safe segment,
  $G_r^\top PG_r\preceq(1-\eta^{\rm seg}_\theta/\lambda_{\max}(P))P$, so $\|G_r\|_P<1$.
  - Run the recursion in $\|\cdot\|_P$, with $\beta^P_\theta=\|P^{1/2}B(\theta)DP^{-1/2}\|_2$.
    Convert at the end with $\|x\|_2^2\le\|P^{-1}\|_2\|x\|_P^2$.
  - This needs the margin along the whole segment. The concavity of the exact margin in $s$
    (todo T4a) gives it as the smaller of the endpoint margins.
  - This is where the certificate pays for itself in T2: it supplies the decay.
- **(c) Exact second order, bounded third order.** Use
  $$\mathcal U_z(s)=J_z-sa_z+\tfrac12\phi''(0)s^2+\tfrac16C^{(3)}_zs^3.$$
  - $\phi''(0)$ is exact and already computed by `directional_derivatives`.
  - $C^{(3)}_z$ bounds $|\phi'''|$ on the segment through one more recursion,
    $x'''_{t+1}=G_rx'''_t-3BDx''_t$, together with $W'''=0$.
  - Steps are tiny, so the cubic term is small.
  - In the scratch check this route gives $+0.063$ on the fixture. It is positive in 57% of
    same-shape families, but only 3-23% of the conflicting ones. Routes (a)-(b) at third order
    should help further.

**Assumptions of T2:**

- known plants;
- $D$ and $q$ frozen before the step;
- $s\le\kappa/\|D\|_2$;
- exact float64 evaluation, which is not interval arithmetic;
- $\mu$ either a fixed grid or, for 2.4, satisfying (R).

**Limits of T2:**

- *Scope.* One step and one direction; the bound says nothing about which direction to choose.
- *Gains or losses alone.* It can certify that some conditions are lost or gained. It cannot
  certify that none are lost; for that, use $\mathcal R(s)=\varnothing$.
- *Grids versus continuous domains.* Grid coverage is not continuous-domain coverage, and 2.4
  needs (R).
- *Known model.* $a_z$ and $C_z$ need the model. A model-free version needs estimated gradients
  and a curvature bound that holds with high probability.

---

## 3. T3: when the bound is positive, and when boundary targeting helps

### 3.1 What we want

This is the midterm's main open question in a precise form. Under the safe update with a fixed
evaluation law $\mu$:

1. When is $L(\bar s)>0$, a certified increase in coverage?
2. When is the boundary target's coverage change larger than the background's, and why?

The answer should predict the recorded pattern. In the family study (three rounds, capacity rule,
means over the families with a shared certificate: 400, 272, 274 and 385 of 400 per type), the mean
boundary-minus-background gap after round 1 and round 3 is:

| Family type | After round 1 | After round 3 |
| --- | ---: | ---: |
| Same-shape | $+0.03$ points | $0.00$ |
| General | $+2.11$ | $+0.73$ |
| Rotated actuator | $+1.84$ | $-0.14$ |
| Mirrored | $+1.60$ | $+4.39$ |

These are family-study numbers computed from the retained `family_metrics.csv`. The midterm's
Figure 1(c) uses the crossed study, so its values differ slightly.

### 3.2 What it builds on

- **`prop:stage3_direction` (draft proof).** When the safety test sets the step, the update depends
  on $D$ only through $\hat D=D/\|D\|_F$. A target can act only by turning $D$.
- **The safe descent example and `prop:stage2_counterexample`.** These show cancellation: opposite
  gradients on the boundary give $D=0$ under uniform weights, and a loss under the hand-set
  weights.
- **Fujinami et al.**
  - The CDC 2025 paper analyses uniform plant weights. It tests high-cost (entropic-risk) weights
    only numerically: "We lack theoretical convergence guarantees for this approach."
  - The L4DC 2025 paper notes that "it remains poorly understood how to select the randomization
    distribution".
- **Florensa et al. (2017) and Rutherford et al. (2024).** Both motivate training where the agent
  "can solve sometimes but [has] not yet mastered". T3 gives that heuristic a first-order reason in
  this setting.
- **Gotovos et al. (2013), level-set estimation.** They choose where to *evaluate* by closeness to a
  threshold; here the question is where to *train*. This is a related idea, not a source for the
  result.
- **Not in the local literature; verify before citing:**
  - *Gradient conflict in multi-task learning,* the idea that negative inner products between task
    gradients cause interference (e.g. PCGrad, Yu et al., 2020).
  - *Derivatives of probability functions,* which give the rate of change of a sublevel-set measure
    (e.g. Uryasev, 1995). Section 3.4 rests on this standard coarea / transport fact.

### 3.3 Two structural facts

**Alignment is linear in $q$** (follows from the definitions). Let
$\Gamma_{zz'}=\langle g_z,g_{z'}\rangle_F$ be the Gram matrix of cost gradients. Then

$$
a=\Gamma q,\qquad a_z=(1-\lambda)(\Gamma q_{\rm base})_z+\lambda(\Gamma q_{\rm tar})_z.
$$

- **Scratch check:** this holds to $2\times10^{-13}$ on the primary fixture.
- **Conflict** means negative entries of $\Gamma$.
- For a band condition, $(\Gamma q_{\rm tar})_z$ contains the self term
  $q_{\rm tar}(z)\|g_z\|_F^2>0$, while the cross terms can have either sign.

**Only the direction matters when the safety test binds** (draft proof). Because
$s^*(\alpha D)\,\alpha D=s^*(D)\,D$, the update is $\Delta K=s^*(\hat D)\hat D$. This fails when
$s_0$ or Armijo binds. In the family study, Armijo limits 733 of the boundary arm's 1,155 accepted
updates on mirrored plants over three rounds. In the scratch check's first round, the safety test
binds in 72-76% of mirrored families and in every same-shape and general family checked; rotated
families were not checked.

### 3.4 The first-order coverage rate (proposed)

Combine 2.4 with $a=\Gamma q$. Define the **boundary mean gradient**, the mean of $g_z$ over the
level set with the coarea weights of 2.4, and the mean gradient of any training law $\nu$:

$$
\bar g_h=\mathbb E_\mu[g_z\mid J_z=h],\qquad \bar g_\nu=\mathbb E_\nu[g_z].
$$

Then $D=-\bar g_q$ with $\bar g_q=(1-\lambda)\bar g_{\rm base}+\lambda\bar g_{\rm tar}$, and

$$
\dot c(D)=f_J(h)\,\langle\bar g_h,\bar g_q\rangle_F.
$$

Coverage grows to first order exactly when the training direction descends the *boundary* mean
cost. Conditions away from the boundary do not enter the rate at all.

**Assumption (B), background matches the evaluation law:** $q_{\rm base}$ is proportional to
$\mu$ on a common support. As the band shrinks ($w\to0$), $\bar g_{\rm tar}\to\bar g_h$, because
the band-restricted law converges to the level-set law of 2.4.

**The coverage gradient.** Since $\dot c(D)=-f_J(h)\langle\bar g_h,D\rangle_F$ is linear in $D$,
coverage behaves to first order like a smooth function of $K$ with gradient

$$
\nabla_KC_J(K)=-f_J(h)\,\bar g_h .
$$

Under (R), $\dot c(-D)=-\dot c(D)$, so this is a two-sided derivative. The gradient of the real
objective, coverage, is built only from conditions on the threshold.

**An exact identity: band training ascends a smoothed coverage** (proposed; follows from the
definitions). Replace the indicator $\mathbf 1\{J\le h\}$ by a clipped ramp of half-width $w>0$:

$$
\psi_w(t)=\min\Big\{1,\max\Big\{0,\frac{t+w}{2w}\Big\}\Big\},\qquad
C_w(K)=\mathbb E_\mu\big[\psi_w\big(h-J_{H,K}(z)\big)\big].
$$

$\psi_w$ rises linearly from 0 at $t=-w$ to 1 at $t=+w$, so its slope is $1/(2w)$ inside the band
and 0 outside. Differentiating (away from the two kinks $|J_z-h|=w$, which carry no mass under
(R) and are generically empty on a grid):

$$
\nabla_KC_w(K)=-\frac{1}{2w}\,\mathbb E_\mu\big[\mathbf 1\{|J_z-h|<w\}\,\nabla_KJ_z\big]
=-\frac{\mu(\text{band})}{2w}\,\bar g_{\rm band}.
$$

Under (B), $q_{\rm tar}$ is $\mu$ restricted to the band and renormalized, so
$\nabla_KF_{q_{\rm tar}}=\bar g_{\rm band}$. Hence

$$
D_{\rm tar}=-\nabla_KF_{q_{\rm tar}}(K)=\frac{2w}{\mu(\text{band})}\,\nabla_KC_w(K).
$$

**What the identity says:**

- **Exact, for every $w$.** Descending the band-weighted cost is exactly gradient ascent on the
  ramp-smoothed coverage $C_w$, up to a positive factor. No limit is needed. The identity holds
  exactly on a grid whenever training and evaluation share the grid with $q_{\rm base}\propto\mu$.
  In the studies they do not: the training grid has 128 conditions and the reference grid 512.
- **Consistent with the limit.** As $w\to0$, $C_w\to C_J$ (when $\mu\{J=h\}=0$),
  $\mu(\text{band})/(2w)\to f_J(h)$ and $\bar g_{\rm band}\to\bar g_h$. So $\nabla C_w$ tends to
  the coverage gradient above.
- **The mixture blends two objectives.** $D_q=(1-\lambda)D_{\rm base}+\lambda\,D_{\rm tar}$ mixes
  descent on the mean cost with ascent on smoothed coverage. Items 3 and 4 of 3.5 describe how
  this blend's first-order coverage rate depends on $\lambda$.
- **The width trades bias against variance.** A wider band smooths more, so $C_w$ is further from
  $C_J$. A narrower one uses fewer conditions, which matters once gradients are estimated rather
  than exact.
- **Link to Stage 1.** $\psi_w$ has the same clipped-ramp shape as the certificate surrogate
  $\ell_P$: both replace an indicator by a bounded, Lipschitz ramp.

### 3.5 Comparing targets to first order (proposed)

Assume (R), (B) and $\bar g_h\ne0$, and take the limit $w\to0$.

1. **Rate.**
   $$\dot c(D_q)=f_J(h)\big[(1-\lambda)\langle\bar g_h,\bar g_{\rm base}\rangle+\lambda\|\bar g_h\|_F^2\big].$$
   *Proof:* linearity.
2. **Steepest ascent.** Over unit directions, $\dot c(\hat D)\le f_J(h)\|\bar g_h\|_F$, with
   equality iff $\hat D=-\bar g_h/\|\bar g_h\|_F$. The pure boundary target ($\lambda\to1$)
   attains it. *Proof:* Cauchy-Schwarz.
3. **Sign and the mixture weight.** $\dot c(D_q)>0$ iff
   $$\lambda>\lambda^*:=\frac{c}{1+c},\qquad c=\max\Big\{0,-\frac{\langle\bar g_h,\bar g_{\rm base}\rangle}{\|\bar g_h\|_F^2}\Big\}.$$
   The background ($\lambda=0$) has $\dot c<0$ iff $\langle\bar g_h,\bar g_{\rm base}\rangle<0$.
   This is **boundary-bulk conflict**: the average gradient of all conditions opposes the average
   gradient on the boundary.
4. **Monotone in $\lambda$ per unit step.** The rate per unit step,
   $$f_J(h)\langle\bar g_h,\bar g_q\rangle/\|\bar g_q\|_F=f_J(h)\|\bar g_h\|\cos\angle(\bar g_h,\bar g_q),$$
   is nondecreasing in $\lambda$. It is constant iff $\bar g_{\rm base}$ is a positive multiple of
   $\bar g_h$.
   - *Proof:* $\bar g_q$ moves along the segment from $\bar g_{\rm base}$ to $\bar g_h$, in the
     plane they span. A line that misses the origin is crossed by each ray at most once, so the
     direction of $\bar g_q$ turns monotonically toward $\bar g_h$, through less than $\pi$.
   - If the segment passes through 0 ($\bar g_{\rm base}$ a negative multiple of $\bar g_h$), the
     rate jumps from $-\|\bar g_h\|$ to $+\|\bar g_h\|$ at $\lambda^*$, with $D=0$ there. That
     is the cancellation in the safe descent example.
5. **Corollary for same-shape families.** If $\bar g_{\rm base}$ is a positive multiple of
   $\bar g_h$, targeting does not change $\hat D$ to first order. When the safety test binds, the
   update is then the same for every $\lambda$. This matches the zero gap on same-shape families.

**Combining with step capacity.** When the safety test binds, a step changes coverage by about
$s^*(\hat D)\,\dot c(\hat D)$. Fact 4 ranks the targets per unit step; the actual ranking also
depends on the ratio of capacities. In the scratch check, the median capacity ratio of boundary to
background was 1.00-1.02, so the direction dominated.

**Scratch check of 3.5.** The check covers the first round on the first 40 indices of each type,
keeping only families with a shared certificate (40, 25, 22 and 38). It uses band width $0.1h$,
$\lambda=0.5$ and the capacity rule. "Rate" means $\langle-\bar g_h,\hat D\rangle/\|\bar g_h\|$,
with $\bar g_h$ taken over the reference band.

| Type | Background rate, median (share negative) | Boundary rate, median (share negative) | Boundary $\ge$ background | $\lambda^*>0.5$ | Predicted sign of the difference matches actual |
| --- | --- | --- | ---: | ---: | --- |
| Same-shape | $+0.995$ (0%) | $+0.998$ (0%) | 97% | 0% | 8 of 12 |
| General | $+0.811$ (16%) | $+0.945$ (8%) | 100% | 12% | 18 of 19 |
| Rotated actuator | $+0.900$ (9%) | $+0.974$ (5%) | 95% | 0% | 16 of 20 |
| Mirrored | $-0.703$ (76%) | $+0.395$ (26%) | 97% | 34% | 25 of 32 |

On the same families (first 30 indices per type), the share of band mass that is **at risk**
(accepted, $a_z<0$) and **reachable** (rejected, $a_z>0$) also moves as predicted:

| Type | At risk: background / boundary | Reachable: background / boundary | Lost mass: background / boundary | Actual change: background / boundary |
| --- | --- | --- | --- | --- |
| Same-shape | 0.000 / 0.000 | 0.544 / 0.544 | 0 / 0 | $+0.165$ / $+0.165$ |
| General | 0.141 / 0.081 | 0.370 / 0.459 | 0.014 / 0.006 | $+0.092$ / $+0.124$ |
| Mirrored | 0.291 / 0.217 | 0.184 / 0.265 | 0.055 / 0.026 | $+0.001$ / $+0.016$ |

**Reading the checks:**

- On mirrored plants the background's first-order rate is negative in three quarters of families.
  The boundary mixture fixes most of them, but at $\lambda=0.5$ it remains below $\lambda^*$ in
  about a third.
- The 0-5% of exceptions to "boundary $\ge$ background" are consistent with assumption (B) failing
  slightly. The target band lives on the 128-condition training grid and $\bar g_h$ on the
  512-condition reference grid, and a band of width $0.1h$ is not a level set.

### 3.6 Assumptions of T3

| Label | Assumption | Used by |
| --- | --- | --- |
| A1 | Finite known linear family; $P$ verified; the safety test as in the midterm | All |
| A2 | $q$ frozen before the step; exact gradients | All |
| A3 | Regularity (R): density near the level set, $h$ a regular value, bounded $C_z$ | 2.4, 3.4, 3.5 |
| A4 | (B): $q_{\rm base}\propto\mu$, and the band narrow enough that $\bar g_{\rm tar}\approx\bar g_h$ | 3.5 items 1, 3 and 4 |
| A5 | The safety test sets the step for every target compared | 3.5 item 5, capacity comparison |
| A6 | Small steps: rates are limits as $s\downarrow0$ | 3.4, 3.5 |

### 3.7 The open finite-step theorem

**Target statement.** Under A1-A3, suppose $\dot c(D)>0$. Then $L(s)>0$ for all
$0<s\le s_+$, with an explicit $s_+$. The form we expect, not yet derived, is

$$
s_+\ \gtrsim\ \frac{\dot c(D)}{c_1\big(\bar f\,\bar C+\mathrm{Lip}\cdot\bar a^2\big)},
$$

where:

- $\bar f$ bounds the cost density near $h$;
- $\bar C$ bounds $C_z$ on the band;
- $\bar a$ bounds $|a_z|$;
- $\mathrm{Lip}$ is a Lipschitz constant of the conditional density;
- $c_1$ is a universal constant.

Combined with 3.5, this would give: **if $\lambda>\lambda^*$, the boundary update certifiably
raises coverage for all steps up to $\min\{\bar s,s_+\}$.** It would also give a sufficient
condition on boundary-bulk conflict under which the background certifiably does not.

**Ingredients still missing:**

- a curvature bound that is not about 186 times loose (2.5);
- a finite-grid version, stated through the first crossing condition of 2.4;
- a statement for the regime where Armijo binds, which A5 excludes and which mirrored plants hit
  most;
- a bound that accounts for the training grid and reference grid differing (A4).

### 3.8 Limits of T3

- **First order.** The ranking holds for small steps. Actual steps are small here
  ($s\|D\|_2\approx0.03$ against $\kappa=0.25$), but certification still needs 3.7.
- **One round.** Round bounds telescope,
  $C_J(K_T)-C_J(K_0)\ge\sum_kL_k$, with fresh evaluations each round. But nothing here predicts
  whether a lead persists; the recorded leads on general and rotated families fade by round 3.
  Plausible reasons are the band moving and saturation, but this is not shown.
- **A net rate, not freedom from losses.** A positive $\dot c$ can coexist with losses: on mirrored
  plants the boundary arm still loses 2.6% in round 1.
- **Atoms.** On grids with conditions exactly at $h$, immediate losses
  $\mu\{J_z=h,a_z<0\}$ add to the rate. The safe descent example consists entirely of this term.
- **Geometry.** "Steepest" is in the Frobenius geometry at a fixed step norm. Under the safety test
  the true optimum maximizes $s^*(\hat D)\,\dot c(\hat D)$, which can differ when capacity depends
  strongly on direction (todo T4).
- **Model knowledge.** $f_J(h)$ is common to all targets, so the ranking does not need it, but
  $\bar g_h$ and $\Gamma$ need gradients, and so the model or estimates of it.
- **Novelty.** "Steepest first-order coverage ascent" is close to known sensitivity results for
  probability functions and level sets. Claim it narrowly, as a statement about this update and
  this coverage, after a literature check.
- **Transfer.** None to CartPole or PPO. The v4 PPO boundary arm lost fewer parent cells than
  uniform (1-4 against 9-15), which agrees in spirit with targeting lowering the at-risk share. No
  gradient structure has been shown there, so this is an analogy only.

---

## 4. What the final report could claim, and what remains to do

**Claims if the proofs go through:**

1. *The envelope lower bound* (T2), stated with a curvature constant, together with first-order
   exactness: small steps fail to certify a gain only through the boundary sign.
2. *A first-order coverage rate* equal to the boundary mean alignment, and with it:
   - the boundary target is the steepest first-order coverage ascent direction;
   - the threshold $\lambda^*$ for a nonnegative rate;
   - background failure under boundary-bulk conflict;
   - monotonicity in $\lambda$ per unit step, and the same-shape corollary.
3. *Evidence* that these predictions match the family study's pattern, from a declared and recorded
   version of the scratch checks.

**Not claimed:**

- that boundary targeting always helps;
- anything about several rounds;
- anything about finite steps, unless 3.7 is proved;
- anything about PPO.

**Todo:**

- [ ] Review the draft proof of `prop:stage3_envelope`, then write proofs of 2.4 and 3.5,
  including the coarea step and the finite-grid and atom statements.
- [ ] Implement routes (a)-(c) of 2.5 as functions beside `curvature_bound`, without changing it,
  and test that they upper-bound sampled segments. Report the ratio to the true curvature.
- [ ] Attempt 3.7, first for a single plant on the unit circle, where the level set and $f_J$ are
  explicit.
- [ ] Turn the scratch checks into a declared script with a manifest. Run it over all 400 families
  per type and all three rounds, and record the rate, $\lambda^*$, the at-risk and reachable
  shares, the capacity ratio, and the binding constraint.
- [ ] Add a $\lambda$ sweep (0, 0.25, 0.5, 0.75, 0.9) on mirrored plants to test
  $\lambda^*$ directly. This is a prediction made before the run.
- [ ] Check the literature on derivatives of probability functions and on gradient conflict before
  citing either.
