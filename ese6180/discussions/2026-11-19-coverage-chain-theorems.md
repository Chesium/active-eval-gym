# From training gradients to coverage: the theorem chain

**19 November 2026.** This note arranges the results of the
[T2/T3 result map](2026-11-18-t2-t3-result-map.md) into one chain for the storyline

> Under some assumptions, in linear systems, selecting training samples near the
> acceptance boundary (the cost level set) improves coverage more than uniform sampling.

The storyline's chain is

$$
\nabla_K\big(\text{sample-averaged cost}\big)\ \longrightarrow\
\nabla_K\big(\text{average cost on the boundary}\big)\ \longrightarrow\
\nabla_K\,\text{Coverage}\ \longrightarrow\ \text{actual coverage change}.
$$

Each result below has a plain-English meaning, its assumptions, a statement, and a proof
outline naming the techniques used. Where the result map has two versions of a step, the chain
uses the more general one:

- The coverage gradient is stated for **any continuous reset law** (`COV-LEVEL`): Gaussian resets
  in $\mathbb R^n$, resets on a sphere, and so on. Uniform resets on the circle (`COV-POP`) are a
  worked special case.
- The finite-step comparison uses the **net-coverage mass test** (`COV-NET`). It holds for any
  reference measure, including any finite grid, and allows individual losses. The transfer to
  equally spaced circle grids (`COV-GRID`) is left out.

§8 lists the results left out and why. §9 lists where the chain is still conditional.

**Status labels.**

- **Proved:** a complete proof is in the cited note.
- **Proved here:** this note gives a complete argument that the cited note lacked.
- **New composition:** follows in a few lines from earlier links. It is not in the result map.
- **Sketch:** a proof outline exists and some steps are not written out.

## The chain at a glance

```mermaid
flowchart TD
  classDef exact fill:#dff0d8,stroke:#3c763d,color:#111
  classDef first fill:#dbe8f6,stroke:#245a9c,color:#111
  classDef finite fill:#eadcf3,stroke:#6a3d9a,color:#111
  classDef asm fill:#fdf1c7,stroke:#a67c00,color:#111
  classDef goal fill:#ffffff,stroke:#111,stroke-width:2px,color:#111

  subgraph G1["① Training samples"]
    MIX["T1 · COV-MIX<br/>m₁ = (1−λ)m₀ + λb"]
    TURN["T2 · COV-TURN<br/>a₁ − a₀ = κ_λ‖u₁ − u₀‖² ≥ 0"]
  end

  subgraph G2["② Training band → threshold"]
    RAMP["T3 · COV-RAMP<br/>−b ∝ ∇C_w (smoothed coverage)"]
    BAND["L4 · band-average lemma<br/>‖b − ḡ_h‖ ≤ ω(w)"]
    AE{{"[Band≈Threshold]<br/>‖b − ḡ_h‖ ≤ ε"}}
  end

  subgraph G3["③ Threshold → coverage gradient"]
    LEVEL["T5 · COV-LEVEL<br/>∇C = −f_J(h) · ḡ_h"]
  end

  subgraph G4["④ First order: continuous μ, short steps"]
    RATE["T6 · COV-RATE (new)<br/>equal length: ċ₁ > ċ₀ if κ_λ‖u₁ − u₀‖ > ε"]
    POP["T7 · COV-POP, any continuous μ<br/>λ above explicit level ⇒ ċ₁ > 0 > ċ₀"]
    IDEAL["T8 · COV-IDEAL<br/>ε = 0: pure band is steepest ascent"]
  end

  subgraph G5["⑤ Finite steps: any μ, actual moves"]
    ACC["T9 · COV-ACCOUNT<br/>ΔC = gained − lost"]
    QUAD["T10 · COV-QUAD / COV-TAIL<br/>cost intervals from the model"]
    AI{{"[Intervals]<br/>L ≤ new cost ≤ U"}}
    CROSS["T12 · COV-CROSS ⇐ COV-COHERENT<br/>retain all + extra crossings"]
    NET["T11 · COV-NET<br/>ΔC ≥ certain(target) − possible(uniform)"]
    SEL["T13 · COV-SELECT<br/>never worse than uniform"]
    TAN["T14 · COV-TANGENT, adapted<br/>NET is tight to first order"]
  end

  AR{{"[Regular]<br/>continuous resets, regular threshold"}}
  AM{{"[Matched]<br/>training law = reference law"}}
  GOAL(["Storyline: the targeted update raises<br/>coverage more than uniform"])

  MIX --> TURN
  MIX --> POP
  TURN --> RATE
  TURN -- "opens the window" --> CROSS
  AM -.-> RAMP
  AM -.-> BAND
  AR -.-> BAND
  AR -.-> LEVEL
  BAND -- "supplies ε" --> AE
  RAMP -- "w → 0" --> IDEAL
  AE -.-> RATE
  AE -.-> POP
  LEVEL --> RATE
  LEVEL --> POP
  LEVEL --> IDEAL
  QUAD -- "supplies" --> AI
  AI -.-> NET
  AI -.-> CROSS
  ACC --> CROSS
  CROSS -- "same intervals" --> NET
  NET --> SEL
  RATE --> TAN
  POP --> TAN
  QUAD --> TAN
  TAN -- "short steps" --> NET
  RATE -- "first order, equal length" --> GOAL
  POP -- "first order, vs parent" --> GOAL
  SEL -- "actual step, guaranteed" --> GOAL

  class MIX,TURN,RAMP,ACC exact
  class BAND,LEVEL,RATE,POP,IDEAL,TAN first
  class QUAD,CROSS,NET,SEL finite
  class AE,AI,AR,AM asm
  class GOAL goal
```

**How to read the graph.**

- **Colours.** Green nodes are exact identities for any law and any grid. Blue nodes are
  first-order statements for a continuous reset law and short steps. Purple nodes are finite-step
  certificates for any reference measure and the actual proposed moves. Yellow hexagons are
  assumptions. Solid arrows mean "is used to prove"; dotted arrows mean "assumed by".
- **The storyline's three objects.** The sample-averaged cost gradient is $m_0$, $m_1$ and $b$
  (row ①). The boundary average is $\bar g_h$ (row ②). The coverage gradient is $\nabla C$
  (row ③); the coverage change is in rows ④ and ⑤.
- **The second arrow.** Boundary cost to coverage is an **exact identity at first order** (T5).
  The difficulty sits on either side of it. Before it, the training band must represent the
  threshold ([Band≈Threshold]). After it, a finite step must actually push conditions across $h$
  without pushing others out (T9). Row ⑤ handles that second difficulty.
- **Two routes to the goal.** Row ④ gives clean statements for short steps on a continuous law.
  Row ⑤ gives guarantees for the actual steps on any law, at the price of computing intervals.
  T14 says that row ⑤ loses nothing at first order.

## 1. Symbols

Every symbol used later is defined here. Arm $i=0$ is uniform (background) training and arm
$i=1$ is boundary-targeted training.

**Plants, gains and cost matrices**

| Symbol | Meaning |
|---|---|
| $n,\ m$ | State and input dimensions |
| $\Theta,\ \theta$ | Finite family of plants (as in the studies); one plant |
| $A(\theta)\in\mathbb R^{n\times n},\ B(\theta)\in\mathbb R^{n\times m}$ | Known dynamics $x_{t+1}=A(\theta)x_t+B(\theta)u_t$ |
| $K\in\mathbb R^{m\times n}$ | The common parent gain, $u_t=-Kx_t$. $\widetilde K$ denotes a generic gain |
| $G_{\widetilde K}(\theta)=A(\theta)-B(\theta)\widetilde K$ | Closed-loop matrix |
| $Q\succeq0,\ R\succ0$ | State and input cost weights |
| $H$ | Horizon (number of steps) |
| $W_{\widetilde K}=Q+\widetilde K^\top R\widetilde K$ | Closed-loop stage-cost weight |
| $P_H(\widetilde K,\theta)=\sum_{t=0}^{H-1}(G_{\widetilde K}(\theta)^t)^\top W_{\widetilde K}\,G_{\widetilde K}(\theta)^t$ | $H$-step cost matrix. It is not the Lyapunov certificate $P$ of the safety guard |

**Conditions, cost and coverage**

| Symbol | Meaning |
|---|---|
| $\mathcal X_0$ | Reset space: $\mathbb R^n$, or a smooth compact surface without boundary such as the unit sphere $\mathbb S^{n-1}$ |
| $x,\ z=(\theta,x),\ \Omega=\Theta\times\mathcal X_0$ | Reset (initial state); condition; condition space |
| $J_{H,\widetilde K}(z)=x^\top P_H(\widetilde K,\theta)\,x$ | $H$-step LQ cost. Shorthand $J_z=J_{H,K}(z)$ at the parent |
| $h>0$ | Acceptance threshold; $z$ is accepted when its cost is at most $h$ |
| $e_z=J_z-h$ | Signed excess: positive means rejected at the parent |
| $\mu$ | Fixed reference probability measure on $\Omega$; $\mu(\theta)$ is a plant's mass and $\mu(\cdot\mid\theta)$ its reset law |
| $\mathcal S_{\widetilde K}=\{z: J_{H,\widetilde K}(z)\le h\}$ | Acceptable set |
| $C(\widetilde K)=\mu(\mathcal S_{\widetilde K})$ | Coverage ($C_J$ in the report) |

**Training laws, gradients and directions**

| Symbol | Meaning |
|---|---|
| $q_0$ | Background training law ($q_{\rm base}$ in the report; uniform on the training grid in the studies) |
| $w>0,\ \mathfrak B=\{z:\lvert J_z-h\rvert\le w\}$ | Band half-width; band, frozen at $K$ |
| $q_B=q_0(\cdot\mid\mathfrak B)$ | Band law, defined when $q_0(\mathfrak B)>0$ ($q_{\rm tar}$ in the report) |
| $\lambda\in(0,1),\ q_1=(1-\lambda)q_0+\lambda q_B$ | Mixture weight; targeted training law |
| $g_z=\nabla_K J_{H,K}(z)\in\mathbb R^{m\times n}$ | Cost gradient of one condition at the parent |
| $\langle X,Y\rangle_F=\operatorname{tr}(X^\top Y),\ \Vert X\Vert_F$ | Frobenius inner product and norm |
| $m_0,\ b,\ m_1$ | Mean of $g_z$ under $q_0$, $q_B$ and $q_1$ |
| $u_i=m_i/\Vert m_i\Vert_F$ | Unit direction of arm $i$. The update moves along $-u_i$ |
| $\varphi$ | Angle between $u_0$ and $u_1$, so $\Vert u_1-u_0\Vert_F=2\sin(\varphi/2)$ |
| $a_i=\langle b,u_i\rangle_F$ | First-order band cost reduction per unit step along $-u_i$ |
| $\kappa_\lambda=(\Vert m_1\Vert_F+(1-\lambda)\Vert m_0\Vert_F)/(2\lambda)$ | Turn coefficient (T2) |
| $M_\lambda=2\kappa_\lambda\sin(\varphi/2)$ | Band projection on the unit turn direction (as in the 18 Nov note) |

**Threshold quantities (continuous reset law)**

| Symbol | Meaning |
|---|---|
| $\rho_\theta$ | Density of $\mu(\cdot\mid\theta)$ on $\mathcal X_0$ (Lebesgue on $\mathbb R^n$, surface measure on a sphere) |
| $\Gamma_\theta(\tau)=\{x\in\mathcal X_0: J_{H,K}(\theta,x)=\tau\}$ | Cost level set of plant $\theta$. $\Gamma_\theta(h)$ is its threshold surface |
| $\nabla_x,\ \sigma$ | Gradient along $\mathcal X_0$ (tangential on a sphere); surface measure on $\Gamma_\theta(\tau)$ |
| $f_J(\tau)$ | Density of the cost $J_z$ under $\mu$ at level $\tau$ (formula in T5) |
| $\bar g_\tau=\mathbb E_\mu[g_z\mid J_z=\tau]$ | Level-set mean gradient, weighted by $\rho_\theta/\Vert\nabla_xJ\Vert$ (T5). $\bar g_h$ is the **threshold mean**, written $b_h$ in `COV-POP` |
| $\varepsilon$ | Bound on $\Vert b-\bar g_h\Vert_F$ ([Band≈Threshold]) |
| $\psi_w,\ C_w$ | Ramp of half-width $w$; ramp-smoothed coverage (T3) |
| $\dot c(V)$ | One-sided coverage rate $\lim_{r\downarrow0}[C(K-rV)-C(K)]/r$ along direction $-V$. $\dot c_i=\dot c(u_i)$ |

**Finite steps**

| Symbol | Meaning |
|---|---|
| $s_i,\ v_i=s_i m_i,\ r_i=\Vert v_i\Vert_F$ | Step size from arm $i$'s own line search; actual move $K\to K-v_i$; its length |
| $L_{iz},\ U_{iz}$ | Lower and upper bounds on the endpoint cost $J_{H,K-v_i}(z)$ ([Intervals]) |
| $\underline C_1=\mu\{U_{1z}\le h\}$ | Mass certainly accepted after the targeted step ($T$ in the 18 Nov notes) |
| $\overline C_0=\mu\{L_{0z}\le h\}$ | Mass possibly accepted after the uniform step ($B$ in the 18 Nov notes) |
| $p_{iz}=\langle g_z,v_i\rangle_F,\ E_{iz}$ | Predicted cost reduction of $z$ under arm $i$; bound on that prediction's error |
| $\mathcal A,\ \mathcal W,\ \delta$ | Conditions whose status could change; witness set; gradient spread (T12) |
| $\Delta,\ \Delta G=-B(\theta)\Delta$ | A gain change; the closed-loop change it causes (T10) |
| $S_j(t),\ S_{jk},\ V_{j3},\ V_{j4},\ D_j$ | T10's cost recurrence, its $t^k$ coefficients, its degree-3 and degree-4 terms, and its remainder bound |
| $\lvert V\rvert$ | For symmetric $V$: same eigenvectors, eigenvalues replaced by their absolute values |

## 2. Assumptions at a glance

Each theorem below names the assumptions it uses with these tags.

| Tag | Assumption | In plain English | Used by | Checkable? |
|---|---|---|---|---|
| **[Frozen]** | Plant matrices known. $q_0,q_B,q_1$ and the band are fixed at $K$, and gradients are exact. $q_0(\mathfrak B)>0$, $0<\lambda<1$, $m_0\ne0$, $m_1\ne0$ | One update from a common parent, computed exactly from the model | All | Yes |
| **[Regular]** | (i) $\mu(\cdot\mid\theta)$ has a density $\rho_\theta$, continuous near $\Gamma_\theta(h)$. (ii) $h$ is a regular value: $\Gamma_\theta(h)$ is compact and $\nabla_xJ_{H,K}(\theta,\cdot)\ne0$ on it. (iii) $f_J(h)>0$ | The reset law is continuous, the threshold surface is smooth, and some mass sits at it | T5–T8, L4, T14 | Yes. On $\mathbb R^n$ with $P_H(K,\theta)\succ0$, (ii) is automatic. On a sphere, $h$ must avoid every eigenvalue of $P_H(K,\theta)$. **Fails on finite grids** |
| **[Matched]** | $q_0=\mu$ | Training draws from the reference law itself | T3 (for reference coverage), L4, T8 | Design choice. **Violated in the studies** (64 training and 256 reference directions per plant) |
| **[Band≈Threshold]** | $\Vert b-\bar g_h\Vert_F\le\varepsilon$ | The band's mean gradient points nearly where the true threshold mean points | T6, T7 | Computable at $K$ with the model. Implied by [Matched] and [Regular] with $\varepsilon=\omega(w)$ (L4) |
| **[Short]** | The conclusion holds for step lengths below some positive radius that is not given explicitly | First-order statements | T6–T8, T14 | The radius is open (`COV-RADIUS`) |
| **[Intervals]** | $L_{iz}\le J_{H,K-v_i}(z)\le U_{iz}$ for $i=0,1$ and $\mu$-almost every $z$ | Guaranteed brackets on every new cost | T11–T13 | Yes: T10 proves them from the model |
| **[Fixed moves]** | $v_0,v_1$ are chosen without scoring reference outcomes after the step: each arm uses its own training objective for Armijo and the same safety guard | The certificate is not fitted to the outcome | T11–T13 | By procedure |

## 3. Row ①: what the gradient step sees

### T1. The mean gradients mix linearly (`COV-MIX`) · Proved

**In plain English.** Training on the targeted law takes a step whose direction is a weighted
average of the uniform direction and the band direction. Mixing neither loses nor distorts the
band's contribution.

**Assumptions.** **[Frozen]**: the three laws do not move when the gain moves.

**Statement.**

$$
m_1=(1-\lambda)\,m_0+\lambda\,b .
$$

Equivalently, for any condition $z'$, training or reference,
$\langle g_{z'},m_1\rangle_F=(1-\lambda)\langle g_{z'},m_0\rangle_F+\lambda\langle g_{z'},b\rangle_F$.
In matrix form the alignments are $\Gamma q$, with Gram matrix
$\Gamma_{zz'}=\langle g_z,g_{z'}\rangle_F$.

**Proof outline.** Linearity of expectation. $q_1$ is a convex combination of two measures, and
$\nabla_K$ passes through the sum because the weights do not depend on the gain.
[11 Nov §3.3](2026-11-11-t2-t3-coverage-bound-and-targeting.md#33-two-structural-facts)

### T2. A turn toward the band always helps the band (`COV-TURN`) · Proved

**In plain English.** Compare the two updates at the **same step length**. If giving weight to
the band changes the step's direction at all, the targeted direction lowers the band's average
cost faster than the uniform direction, to first order. The gain grows with the square of the
turn. This is a statement about the **training band** only. Whether the gain reaches coverage is
the job of the later links.

**Assumptions.** **[Frozen]**, including $m_0\ne0$, $m_1\ne0$ and $0<\lambda<1$.

**Statement.**

$$
a_1-a_0=\kappa_\lambda\,\|u_1-u_0\|_F^2=4\kappa_\lambda\sin^2(\varphi/2)\ \ge 0,
$$

with equality exactly when $u_1=u_0$. Equivalently $a_1-a_0=M_\lambda\|u_1-u_0\|_F$.

**Corollary (monotone in the weight).** For $0\le\lambda<\lambda'<1$ with nonzero means,
$a_{\lambda'}\ge a_\lambda$, where $a_\lambda=\langle b,m_\lambda\rangle_F/\|m_\lambda\|_F$ and
$m_\lambda=(1-\lambda)m_0+\lambda b$. Adding band weight never slows the band's rate per unit step.

**Proof outline.**

- *Rearrange T1:* $\lambda b=\|m_1\|_F\,u_1-(1-\lambda)\|m_0\|_F\,u_0$.
- *Project onto the change of direction* $u_1-u_0$. The left side becomes $\lambda(a_1-a_0)$.
- *Unit-vector identity (polarization):* expanding the square gives
  $\langle u_1,u_1-u_0\rangle_F=-\langle u_0,u_1-u_0\rangle_F=\tfrac12\|u_1-u_0\|_F^2$. Divide by
  $\lambda$.
- *Corollary:* $m_{\lambda'}=(1-\nu)m_\lambda+\nu b$ with $\nu=(\lambda'-\lambda)/(1-\lambda)$.
  Apply T2 with $m_\lambda$ in the role of the background.

[Result map, `COV-TURN`](2026-11-18-t2-t3-result-map.md#cov-turn-at-equal-step-length)

## 4. Row ②: from the training band to the threshold

### T3. Band training is exact ascent on a smoothed coverage (`COV-RAMP`) · Proved

**In plain English.** Replace the hard pass/fail indicator by a ramp that rises from 0 to 1
across the band. Descending the band's average cost is then **exactly** climbing this smoothed
coverage, up to a positive factor. This holds for every band width, not only in a limit. The band
objective is therefore the gradient of a blurred version of the real metric, not just a
heuristic.

**Assumptions.** **[Frozen]**. **[Matched]** is needed for the smoothed coverage to be the
*reference* one; without it, the identity concerns coverage measured on the training law. The
band edges carry no mass: $q_0\{\lvert J_z-h\rvert=w\}=0$ (for a continuous law, [Regular] at the
levels $h\pm w$).

**Statement.** For a probability law $\nu$ on conditions let

$$
\psi_w(t)=\min\Big\{1,\max\Big\{0,\tfrac{t+w}{2w}\Big\}\Big\},\qquad
C^\nu_w(\widetilde K)=\mathbb E_\nu\big[\psi_w\big(h-J_{H,\widetilde K}(z)\big)\big].
$$

Then $\nabla_KC^\nu_w(K)=-\dfrac{\nu(\mathfrak B)}{2w}\,\mathbb E_\nu[g_z\mid\mathfrak B]$. With
$\nu=q_0$ this reads

$$
-b=\frac{2w}{q_0(\mathfrak B)}\,\nabla_KC^{q_0}_w(K),
$$

and under [Matched] $C^{q_0}_w=C_w$ is the smoothed reference coverage. As $w\downarrow0$ with
$\mu\{J_z=h\}=0$: $C_w\to C$, $\mu(\mathfrak B)/(2w)\to f_J(h)$, and $b\to\bar g_h$ (L4).

**Proof outline.** Chain rule. $\psi_w'=1/(2w)$ inside the band and $0$ outside, and $J$ is a
polynomial in the gain. On a finite grid this is a finite sum of differentiable terms when no
point sits on a band edge. For a continuous law, differentiate under the integral by dominated
convergence; the edges carry no mass.
[11 Nov §3.4](2026-11-11-t2-t3-coverage-bound-and-targeting.md#34-the-first-order-coverage-rate-proposed)

### L4. The band mean averages threshold means over nearby levels · Proved here

**In plain English.** When training draws from the reference law, the band mean gradient $b$ is
a weighted average of the level-set means $\bar g_\tau$ over all cost levels $\tau$ in the band.
So $b$ misses the threshold mean by at most how much $\bar g_\tau$ varies across the band, and a
narrow band makes the error small. This is the one place where [Band≈Threshold] is *derived*
rather than assumed.

**Assumptions.** **[Frozen]**, **[Matched]**, and **[Regular]** at every level
$\tau\in[h-w,h+w]$.

**Statement.**

$$
\mu(\mathfrak B)=\int_{h-w}^{h+w}f_J(\tau)\,d\tau,\qquad
b=\frac{\int_{h-w}^{h+w}f_J(\tau)\,\bar g_\tau\,d\tau}{\int_{h-w}^{h+w}f_J(\tau)\,d\tau},
$$

$$
\|b-\bar g_h\|_F\ \le\ \omega(w):=\sup_{|\tau-h|\le w}\|\bar g_\tau-\bar g_h\|_F
\ \xrightarrow[w\downarrow0]{}\ 0 .
$$

So [Band≈Threshold] holds with $\varepsilon=\omega(w)$.

**Proof outline.**

- *Slice the band by cost level.* Use the coarea formula. In the Euclidean case it is the change
  of variables $r\mapsto\tau=r^2\,\hat x^\top P_H\hat x$ along each ray $x=r\hat x$.
- *Average.* $b$ is an $f_J$-weighted average of $\bar g_\tau$, so convexity of the norm (Jensen)
  bounds its distance to $\bar g_h$ by the largest distance.
- *Continuity of $\tau\mapsto\bar g_\tau$.* The same parametric-integral argument as in T5.

The 18 Nov note states the averaging claim in words
([18 Nov §3](2026-11-18-t3-boundary-targeting.md#3-why-a-narrow-band-is-a-plausible-training-law)).
**Scratch check** (script not in the repository): Gaussian resets with $n=2,3$ and $w=0.1h$.
Monte Carlo band means from 400,000 resets agree with the level integral within sampling error.
$\|b-\bar g_h\|_F$ was below 0.3% of $\|\bar g_h\|_F$.

### The bridge assumption [Band≈Threshold]

$$
\|b-\bar g_h\|_F\le\varepsilon .
$$

**In plain English.** The mean gradient over the *training band* points nearly where the mean
gradient over the *true threshold* points. This is the storyline's "maybe" arrow. It is assumed,
not proved, except under [Matched] (L4). Three things make $\varepsilon$ positive:

- the band has positive width (L4 controls this);
- training and reference laws differ, as with the studies' 64 and 256 directions per plant;
- a coarse grid can leave the band empty or unrepresentative.

$\varepsilon$ is computable at $K$ from the model: $b$ from the training grid and $\bar g_h$ from
T5's formula.

## 5. Row ③: from the threshold to the coverage gradient

### T5. The coverage gradient is the density-weighted threshold mean (`COV-LEVEL`)

**Status.** Proved here for Euclidean reset densities. Proved for uniform circle resets
(`COV-POP`). Sketch for general surfaces.

**In plain English.** For a continuous reset law, the coverage gradient is built **only from
conditions sitting exactly on the threshold**. It points opposite to their average cost gradient,
scaled by how much reset mass sits per unit of cost at $h$. Conditions far inside or far outside
the acceptable set do not enter. To first order, "lower the right average of boundary costs" and
"raise coverage" are the same statement. **At first order the storyline's second arrow is an
identity, not an approximation.**

The average is not a plain average along the threshold surface. Each threshold reset is weighted
by $\rho_\theta/\|\nabla_xJ\|$, its density divided by how steeply the cost rises across the
surface. Where cost rises slowly, a small cost change moves the surface far and sweeps more mass.

**Assumptions.** **[Frozen]**, **[Regular]**.

**Statement.** $C$ is differentiable at $K$ and

$$
\boxed{\ \nabla_KC(K)=-f_J(h)\,\bar g_h\ }
$$

where, for a level $\tau$,

$$
f_J(\tau)=\sum_\theta\mu(\theta)\int_{\Gamma_\theta(\tau)}
\frac{\rho_\theta(x)}{\|\nabla_xJ_{H,K}(\theta,x)\|}\,d\sigma(x),\qquad
\bar g_\tau=\frac{1}{f_J(\tau)}\sum_\theta\mu(\theta)\int_{\Gamma_\theta(\tau)}
g_{(\theta,x)}\,\frac{\rho_\theta(x)}{\|\nabla_xJ_{H,K}(\theta,x)\|}\,d\sigma(x).
$$

$f_J(\tau)$ is the density of $J_z$ under $\mu$, and $\bar g_\tau=\mathbb E_\mu[g_z\mid J_z=\tau]$.
In directional form, for every direction $V$,

$$
\dot c(V)=\frac{d}{ds}C(K-sV)\Big|_{s=0}=f_J(h)\,\langle\bar g_h,V\rangle_F .
$$

**Special case 1: Euclidean resets,** $\mathcal X_0=\mathbb R^n$. If $P_H(K,\theta)\succ0$ (for
example $Q\succ0$), each threshold surface is an ellipsoid and regularity (ii) is automatic. For a
unit vector $\hat x$ let $\bar r_\theta(\hat x)=\sqrt{h/\hat x^\top P_H(K,\theta)\hat x}$ be the
threshold radius in that direction. Then

$$
f_J(h)=\sum_\theta\mu(\theta)\int_{\mathbb S^{n-1}}
\frac{\rho_\theta(\bar r_\theta\hat x)\,\bar r_\theta^{\,n}}{2h}\,d\sigma(\hat x),\qquad
\nabla_KC(K)=-\sum_\theta\mu(\theta)\int_{\mathbb S^{n-1}}
\frac{\rho_\theta(\bar r_\theta\hat x)\,\bar r_\theta^{\,n}}{2h}\,
g_{(\theta,\bar r_\theta\hat x)}\,d\sigma(\hat x).
$$

This covers Gaussian or any other continuous reset density, with no circle needed.

**Special case 2: uniform resets on the unit circle** (`COV-POP`'s formula). Let plant $\theta$
have eigenvalues $\ell_-<h<\ell_+$ of $P_H(K,\theta)$. Its threshold consists of four resets with
equal weight, so

$$
f_\theta=\frac{1}{\pi\sqrt{(h-\ell_-)(\ell_+-h)}},\qquad
\bar g_{h,\theta}=(1-y_\theta)\nabla_K\ell_-+y_\theta\nabla_K\ell_+,\qquad
y_\theta=\frac{h-\ell_-}{\ell_+-\ell_-}.
$$

Plants with $h$ outside $[\ell_-,\ell_+]$ contribute nothing. On the sphere, regularity requires
$h$ to avoid the eigenvalues.

**Proof outline.**

- **Euclidean case (complete).**
  - *Polar coordinates:*
    $C_\theta(K)=\int_{\mathbb S^{n-1}}\int_0^{\bar r_\theta(K,\hat x)}\rho_\theta(r\hat x)\,r^{n-1}\,dr\,d\sigma(\hat x)$.
  - *Smooth radius:* $\bar r_\theta$ is smooth in $K$, because $P_H$ is a polynomial in $K$ and
    positive definite nearby.
  - *Differentiate:* apply the Leibniz rule to the inner integral, then differentiate under the
    outer integral (compact sphere, continuous integrand).
  - *Substitute:* $\nabla_K\bar r=-\bar r\,g/(2h)$, because $g(\bar r\hat x)=\bar r^2\nabla_K(\hat
    x^\top P_H\hat x)$ and $\hat x^\top P_H\hat x=h/\bar r^2$. Differentiating in $h$ instead gives
    $f_J(h)$.
- **Circle case (proved,
  [18 Nov §3](2026-11-18-t3-boundary-targeting.md#3-why-a-narrow-band-is-a-plausible-training-law)).**
  Differentiate the exact arcsine coverage $2\arcsin(\sqrt{y_\theta})/\pi$. First-order eigenvalue
  perturbation (Hellmann–Feynman) makes each eigenvalue gradient the cost gradient at its unit
  eigenvector reset. Averaging the four threshold resets cancels the cross terms.
- **General surfaces (sketch,
  [11 Nov §2.4](2026-11-11-t2-t3-coverage-bound-and-targeting.md#24-the-envelope-is-exact-to-first-order-proposed)).**
  - Expand $J$ to first order in the gain.
  - Use the implicit function theorem, which needs (ii), to write nearby level sets as normal
    graphs over $\Gamma_\theta(h)$.
  - Use the coarea formula to turn the thin gained and lost shells into
    $s\int(\text{rate})_\pm\,\rho/\|\nabla_xJ\|\,d\sigma$.
  - Pass to the limit by dominated convergence.

**Scratch check** of the Euclidean formula (script not in the repository): non-isotropic Gaussian
resets, random plants with $(n,m)\in\{(2,1),(2,2),(3,1)\}$, $H=6$. Central finite differences of
coverage agree with the formula to relative error below $10^{-9}$, and $f_J(h)$ agrees with a
finite difference in $h$.

**What T5 does not cover.** On a finite grid, coverage is piecewise constant in the gain. Its
derivative is zero, or undefined when a condition sits exactly at $h$. Row ⑤ exists for this case.

## 6. Row ④: first-order comparisons

### T6. Matched-length coverage rates (`COV-RATE`) · New composition

**In plain English.** At equal step length, targeted training raises coverage faster than
uniform training, to first order, **whenever its turn toward the band is large compared with the
band's representation error $\varepsilon$**. Both rates may be positive or negative; T6 ranks
them. It is the storyline's whole chain at first order: T2 at the band, [Band≈Threshold] to move
to the threshold, and T5 to reach coverage.

**Assumptions.** **[Frozen]**, **[Regular]**, **[Band≈Threshold]**. The finite-step consequence
also needs **[Short]**.

**Statement.** $\dot c_i=f_J(h)\langle\bar g_h,u_i\rangle_F$ and

$$
\dot c_1-\dot c_0\ \ge\ f_J(h)\,\|u_1-u_0\|_F\big(\kappa_\lambda\|u_1-u_0\|_F-\varepsilon\big)
= f_J(h)\,\|u_1-u_0\|_F\,(M_\lambda-\varepsilon).
$$

If $M_\lambda>\varepsilon$, there is $r_\star>0$ such that $C(K-ru_1)>C(K-ru_0)$ for every
$0<r<r_\star$. When $\varepsilon=0$ the inequality is an equality.

**Proof outline.** Use the directional form of T5. Split $\bar g_h=b+(\bar g_h-b)$. The first
piece gives $\langle b,u_1-u_0\rangle_F=\kappa_\lambda\|u_1-u_0\|_F^2$ by T2. The second is at
least $-\varepsilon\|u_1-u_0\|_F$ by Cauchy–Schwarz. The finite-$r$ claim follows from
$C(K-ru_1)-C(K-ru_0)=r(\dot c_1-\dot c_0)+o(r)$. This is the population analogue of the 18 Nov
structural condition $M_\lambda>\delta$, with $\varepsilon$ in place of the reference-gradient
spread $\delta$.

### T7. A mixture weight that turns a loss into a gain (`COV-POP`, any continuous reset law) · Proved

**In plain English.** Suppose uniform training would **lower** coverage to first order, because
the average gradient over all samples opposes the threshold mean (boundary–bulk conflict). Then
enough band weight reverses the sign: the targeted update raises coverage above the parent while
the uniform update lowers it below. The required weight is explicit and computable at $K$.

**Assumptions.** **[Frozen]**, **[Regular]**, **[Band≈Threshold]** with $\varepsilon<\|\bar
g_h\|_F$, **[Short]**. Write $c=-\langle\bar g_h,m_0\rangle_F$; conflict means $c>0$.

**Statement.** If $c>0$ and

$$
\lambda>\frac{c}{c+\|\bar g_h\|_F\,(\|\bar g_h\|_F-\varepsilon)},
$$

then $\langle\bar g_h,m_1\rangle_F>0>\langle\bar g_h,m_0\rangle_F$. For all sufficiently small
$s_0,s_1>0$, chosen independently so that unequal steps are allowed,

$$
C(K-s_1m_1)>C(K)>C(K-s_0m_0).
$$

If $c\le0$, every $\lambda\in(0,1)$ gives $\langle\bar g_h,m_1\rangle_F>0$.

**Proof outline.**

- *Cauchy–Schwarz:* $\langle\bar g_h,b\rangle_F\ge\|\bar g_h\|_F^2-\|\bar g_h\|_F\varepsilon>0$.
- *T1:* $\langle\bar g_h,m_1\rangle_F=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle_F$ is linear in
  $\lambda$. Solve the linear inequality.
- *T5:* the slope along $-m_i$ is $f_J(h)\langle\bar g_h,m_i\rangle_F$.
- *Definition of the derivative:* a strictly positive or negative slope gives the strict
  inequalities for short steps.

The result map proves this for circle resets. T5 extends it verbatim to any reset law satisfying
[Regular].
[Result map, `COV-POP`](2026-11-18-t2-t3-result-map.md#cov-pop-in-the-reports-notation)

### T8. In the ideal limit, pure band targeting is steepest coverage ascent (`COV-IDEAL`) · Proved at $\varepsilon=0$

**In plain English.** If the band represents the threshold exactly, the pure-band direction
raises coverage faster than any other direction of the same length. Adding band weight never
slows the rate per unit step. Exact representation holds, for example, with matched laws and a
vanishing band. T8 is the benchmark the other results are measured against.

**Assumptions.** **[Frozen]**, **[Regular]**, **[Short]**, and $b=\bar g_h\ne0$. By T3 and L4,
$b=\bar g_h$ is the limit $w\downarrow0$ under [Matched].

**Statement.**

1. **Steepest ascent.** For every unit direction $V$,
   $\dot c(V)\le f_J(h)\|\bar g_h\|_F$, with equality iff $V=\bar g_h/\|\bar g_h\|_F$. The pure
   band, $\lambda\to1$, attains it.
2. **Monotone in $\lambda$.** $\dot c(u_\lambda)=f_J(h)\|\bar g_h\|_F\cos\angle(\bar g_h,m_\lambda)$
   is nondecreasing in $\lambda$ while $m_\lambda\ne0$. It is constant iff $m_0$ is a positive
   multiple of $\bar g_h$.
3. **Sign.** $\dot c(u_\lambda)>0$ iff $\lambda>\lambda^*=c'/(1+c')$, where
   $c'=\max\{0,-\langle\bar g_h,m_0\rangle_F/\|\bar g_h\|_F^2\}$.

**Proof outline.** (1) Cauchy–Schwarz. (2) The corollary of T2 with $b=\bar g_h$. If $m_0$ is a
negative multiple of $\bar g_h$, then $m_\lambda$ passes through $0$ at $\lambda^*$ and the rate
jumps from $-f_J(h)\|\bar g_h\|_F$ to $+f_J(h)\|\bar g_h\|_F$. That is the mechanism of the report's
safe-descent counterexample. (3) A linear inequality in $\lambda$. With $\varepsilon>0$, T7 is
the robust version of (3).
[11 Nov §3.5](2026-11-11-t2-t3-coverage-bound-and-targeting.md#35-comparing-targets-to-first-order-proposed)

## 7. Row ⑤: finite steps on any reference measure

### T9. Coverage change is gained mass minus lost mass (`COV-ACCOUNT`) · Proved

**In plain English.** Lowering costs does not by itself raise coverage. A condition counts only
if it **crosses** the threshold, and one update can push some accepted conditions out while
pulling others in. The coverage change is exactly the mass that crosses in minus the mass that
crosses out. This is the storyline's caveat that "improving the cost doesn't mean it crosses the
threshold". It is why rows ① to ④ do not settle finite steps.

**Assumptions.** $\mu$ is fixed; it can be any probability measure, grid or continuous. The loss
bound also needs the Stage 2 pathwise drift bound
$\lvert J_{H,K^+}(z)-J_{H,K}(z)\rvert\le b_J(\theta;\Delta K)$ for changes within the radius
$\kappa$ (report, `lem:stage2_cost_sensitivity`).

**Statement.** For any new gain $K^+=K+\Delta K$,

$$
C(K^+)-C(K)=\mu(\mathcal S_{K^+}\setminus\mathcal S_K)-\mu(\mathcal S_K\setminus\mathcal S_{K^+})
\ \ge\ -\mu\{z:\ h-b_J(\theta;\Delta K)<J_z\le h\}.
$$

**Proof outline.** Decompose $\mathcal S_{K^+}$ and $\mathcal S_K$ into disjoint pieces around
$\mathcal S_{K^+}\cap\mathcal S_K$ and subtract. By the drift bound, only conditions with slack
below $b_J$ can be lost. (Report, `thm:stage2_cost_regression`.)

### T10. Guaranteed endpoint cost intervals from the model (`COV-QUAD`; alternative `COV-TAIL`) · Proved

**In plain English.** Before either update is scored on the reference conditions, the known
model gives each condition a guaranteed interval for its new cost. The interval is centred on the
linear prediction plus the actual, signed curvature term. A matrix recursion provably bounds
everything left over.

**Assumptions.** **[Frozen]** (known plant matrices) and a proposed gain change $\Delta$; for arm
$i$, $\Delta=-v_i$. The bound is valid for any $\Delta$ and tight only when $\Delta$ is small.

**Statement.** Fix a plant $\theta$. Write $G=G_K(\theta)$, $\Delta G=-B(\theta)\Delta$,
$G_t=G+t\,\Delta G$ and $W_t=Q+(K+t\Delta)^\top R(K+t\Delta)$. Define

$$
S_0(t)=0,\qquad S_{j+1}(t)=W_t+G_t^\top S_j(t)\,G_t ,
$$

so that $S_H(t)=P_H(K+t\Delta,\theta)$. Let $S_{j0},S_{j1},S_{j2}$ be the coefficients of
$1,t,t^2$, computed by multiplying the recurrence through degree two. Set $D_0=0$ and

$$
V_{j3}=G^\top S_{j2}\,\Delta G+\Delta G^\top S_{j2}\,G+\Delta G^\top S_{j1}\,\Delta G,\qquad
V_{j4}=\Delta G^\top S_{j2}\,\Delta G,
$$

$$
D_{j+1}=G_1^\top D_j\,G_1+|V_{j3}|+|V_{j4}| .
$$

Then for every reset $x$,

$$
\big|\,J_{H,K+\Delta}(\theta,x)-x^\top(S_{H0}+S_{H1}+S_{H2})\,x\,\big|\ \le\ x^\top D_H\,x .
$$

Here $x^\top S_{H0}x=J_z$, $x^\top S_{H1}x=\langle g_z,\Delta\rangle_F$ is the linear prediction,
$x^\top S_{H2}x$ is half the directional second derivative, and $D_H=O(\|\Delta\|^3)$. This gives
$L$ and $U$ for [Intervals].

*Alternative (`COV-TAIL`).* Expand exactly:
$P_H(K+t\Delta,\theta)=\sum_{k=0}^{2H}S_{\theta k}t^k$. Then
$\big|J_{H,K+\Delta}(\theta,x)-J_z-x^\top S_{\theta1}x\big|\le\sum_{k\ge2}|x^\top S_{\theta k}x|\le\|x\|^2\sum_{k\ge2}\|S_{\theta k}\|_2$.
The first bound is the reset-specific version and the second the plant-wide one.

**Proof outline.**

- *Polynomial truncation of the cost recurrence.* Let $Z_j$ be the error of the degree-two
  truncation at $t=1$. Collecting the degree-3 and degree-4 products gives
  $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$, with $Z_0=0$.
- *Loewner-order induction.* Spectral decomposition gives $-|V|\preceq V\preceq|V|$. Congruence
  $X\mapsto G_1^\top XG_1$ preserves $\preceq$. Hence $-D_j\preceq Z_j\preceq D_j$ for all $j$.
- *`COV-TAIL`:* the triangle inequality on the exact polynomial.

[Certificate-strength note](2026-11-18-t3-certificate-strength.md#a-certificate-for-the-net-gain)

### T11. Net-coverage certificate (`COV-NET`) · Proved

**In plain English.** With guaranteed cost intervals, count the conditions **certainly**
accepted after the targeted step and those **possibly** accepted after the uniform step. If the
first mass beats the second, targeting wins, however the true costs fall inside their intervals.
Individual conditions may be lost; only the net counts.

**Assumptions.** **[Intervals]**, **[Fixed moves]**. $\mu$ is fixed and arbitrary (a finite grid
is fine). Step sizes are arbitrary.

**Statement.**

$$
C(K-v_1)\ge\underline C_1,\qquad C(K-v_0)\le\overline C_0,
$$

hence

$$
C(K-v_1)-C(K-v_0)\ge\underline C_1-\overline C_0,\qquad
C(K-v_1)-C(K)\ge\underline C_1-C(K).
$$

$\underline C_1>\max\{\overline C_0,C(K)\}$ certifies a **joint win** over both uniform and the
parent.

**Proof outline.** The set inclusions
$\{U_{iz}\le h\}\subseteq\{J_{H,K-v_i}(z)\le h\}\subseteq\{L_{iz}\le h\}$, then monotonicity of
$\mu$.

**Strength on the archives.** With T10 intervals it recognizes 182 of 265 observed joint wins in
Figure 1(c) and 160 of 238 on disjoint plant draws. With plant-wide `COV-TAIL` intervals the
counts are 33 and 35.
[Certificate-strength note](2026-11-18-t3-certificate-strength.md#what-changed-on-the-archived-families)

### T12. Mechanism version: keep every success and add crossings (`COV-CROSS`, with `COV-COHERENT`) · Proved

**In plain English.** This is a stronger certificate that explains *how* a win happens. Targeting
wins if three things hold. Wherever status could change, its guaranteed cost reduction beats
uniform's. It keeps every currently accepted condition. And it pulls in rejected mass that uniform
cannot reach. `COV-COHERENT` says when a turn toward the band delivers this. If the gradients near
the threshold all resemble the band mean, the turn of T2 opens a window of cost excesses that only
targeting crosses.

**Assumptions.** **[Fixed moves]**. Prediction errors are bounded:
$\lvert J_{H,K-v_i}(z)-(J_z-p_{iz})\rvert\le E_{iz}$. This is [Intervals] with intervals centred
on the linear prediction. `COV-COHERENT` additionally assumes equal lengths $r_0=r_1=r$, and
$\|g_z-b\|_F\le\delta$ and $E_{iz}\le E$ on $\mathcal A$.

**Statement (`COV-CROSS`).** Let
$\mathcal A=\{z:\ |e_z|\le\max_{i}(|p_{iz}|+E_{iz})\}$. Suppose:

1. $p_{1z}-p_{0z}\ge E_{1z}+E_{0z}$ for all $z\in\mathcal A$;
2. a set $\mathcal W\subseteq\mathcal A$ with $\mu(\mathcal W)>0$ satisfies
   $0<e_z$ and $p_{0z}+E_{0z}<e_z\le p_{1z}-E_{1z}$ there;
3. every $z\in\mathcal A$ with $e_z\le0$ satisfies $e_z\le p_{1z}-E_{1z}$.

Then $C(K-v_1)-C(K-v_0)\ge\mu(\mathcal W)$ (from checks 1–2) and
$C(K-v_1)-C(K)\ge\mu(\mathcal W)$ (from checks 2–3). With the same intervals, `COV-CROSS` implies
T11.

**Statement (`COV-COHERENT`).** With $a_i=\langle b,u_i\rangle_F$ from T2, suppose positive
$\mu$-mass in $\mathcal A$ has

$$
\max\{0,\ r(a_0+\delta)+E\}<e_z\le r(a_1-\delta)-E .
$$

Then targeting beats both uniform and the parent by at least that mass. The window's width is
$r(\kappa_\lambda\|u_1-u_0\|_F^2-2\delta)-2E$. The turn (T2) opens it; gradient spread $\delta$
and curvature $E$ close it.

**Proof outline.**

- *Outside $\mathcal A$:* no status can change, because $|e_z|$ exceeds the largest possible
  movement.
- *On $\mathcal A$:* check 1 places the targeted upper bound below the uniform lower bound, so
  every uniform success is a targeted success. Check 2 gives a targeted success and a uniform
  failure on $\mathcal W$. Check 3, with T9, means nothing is lost relative to the parent.
- *Strict inequality on the uniform side:* needed because $J=h$ counts as accepted.
- *`COV-COHERENT`:* Cauchy–Schwarz gives $|\langle g_z-b,u_i\rangle_F|\le\delta$, so
  $r(a_i-\delta)\le p_{iz}\le r(a_i+\delta)$. A nonempty window then supplies all three checks.

**Strength on the archives.** Of 265 Figure 1(c) joint wins, 197 lost some condition that
uniform or the parent accepted. Even with exact endpoint costs, only 7 can pass the all-condition
test. `COV-CROSS` explains the mechanism; T11 does the certifying.
[18 Nov §1](2026-11-18-t3-boundary-targeting.md#1-a-finite-step-theorem-for-the-measured-coverage)

### T13. Select targeting only when certified (`COV-SELECT`) · Proved

**In plain English.** An evaluator that computes both proposals and their intervals can take the
targeted update only when T11 certifies a joint win, and the uniform update otherwise. It never
does worse than uniform, and whenever it picks targeting it strictly beats both uniform and the
parent.

**Assumptions.** Those of T11.

**Statement.** Let $K^{\rm sel}=K-v_1$ if $\underline C_1>\max\{\overline C_0,C(K)\}$, and
$K^{\rm sel}=K-v_0$ otherwise. Then $C(K^{\rm sel})\ge C(K-v_0)$ always, and
$C(K^{\rm sel})>\max\{C(K-v_0),C(K)\}$ whenever targeting is selected.

**Proof outline.** A case split, with T11 in the targeting case.

**On the archives.** Across 667 Figure 1(c) families, the certified mean advantage over always
using uniform is at least 1.085 percentage points; the realized advantage is 1.282 points. On the
disjoint draws the figures are 1.075 and 1.264.
[Selection rule](2026-11-18-t3-certificate-strength.md#a-way-to-state-the-final-result)

### T14. The certificate is tight to first order (`COV-TANGENT`, adapted to `COV-NET`) · Sketch

**In plain English.** For a continuous reset law and short equal steps, the net-coverage test
loses nothing at first order. Its certified margin equals the true first-order advantage up to
$o(r)$. So T11 with T10 intervals eventually certifies every strict advantage that T6 or T7
predicts. This links row ④ to row ⑤. It fails on finite grids, where short steps change nothing.

**Assumptions.** **[Frozen]**, **[Regular]**, **[Short]**. Equal moves $v_i=r\,u_i$. Intervals
from T10 or `COV-TAIL`, whose half-widths are $O(r^2)\|x\|^2$. Bounded threshold surfaces, which
is automatic on a sphere or when $P_H(K,\theta)\succ0$.

**Statement.**

$$
\underline C_1-C(K)=r\,\dot c_1+o(r),\qquad
\underline C_1-\overline C_0=r\,(\dot c_1-\dot c_0)+o(r).
$$

Hence if $\dot c_1>\max\{\dot c_0,0\}$, for example from T6 and T7, then
$\underline C_1>\max\{\overline C_0,C(K)\}$ for all sufficiently small $r$.

**Proof outline.**

- Near the threshold the intervals are $J_z-r\langle g_z,u_i\rangle_F\pm O(r^2)$, uniformly.
- Under [Regular] the cost density is bounded near $h$, so shifting the level by $O(r^2)$ changes
  the mass by $O(r^2)$.
- What remains is exactly T5's first-order expansion.

The 11 Nov note sketches the same argument for the original envelope `COV-ENV`.
[11 Nov §2.4](2026-11-11-t2-t3-coverage-bound-and-targeting.md#24-the-envelope-is-exact-to-first-order-proposed)

## 8. Results left out of the chain, and why

| Code | Why it is not on the main chain |
|---|---|
| `COV-POP` (circle form) | Special case of T5 plus T7. Kept as special case 2 under T5 |
| `COV-GRID` | Transfers a circle-coverage gap above $4/N$ to an equally spaced circle grid. It is specific to that grid; T11 handles any finite grid directly |
| `COV-ENV` | The original T2 envelope with an absolute curvature constant. Its intervals are valid, so it can feed T11, but they are loose: zero positive bounds in the report's 201-update diagnostic. T10 replaces it |
| `COV-TANGENT` (original) | Stated for `COV-ENV`. T14 restates it for T11 |
| `COV-RAY` | Concerns step *length* under the safety guard (invariance to rescaling), not direction. It enters only through [Fixed moves] |
| `COV-RADIUS` | Open. It would supply the explicit radius that [Short] leaves unstated |

## 9. Where the chain is still conditional

- **The bridge [Band≈Threshold].** It is proved only under [Matched] and [Regular] (L4). The
  studies violate [Matched]. $\varepsilon$ is computable at $K$ but has not been measured on the
  archives. Measuring it is the most direct next check, since T6 and T7 then become checkable on
  Figure 1(c).
- **Short steps.** Rows ③ and ④ give no explicit radius. Row ⑤ covers the actual steps, but only
  as a sufficient certificate. It recognizes 68.7% of observed joint wins, and uniform still beats
  targeting in 105 of 667 Figure 1(c) families.
- **One update.** Everything compares one step from a common parent. Nothing here predicts
  whether a lead persists; the recorded leads on general and rotated families fade by round 3.
- **Proof status.** T5 for general surfaces and T14 are sketches. T5 is complete for Euclidean
  densities and for the circle.
- **Symmetric families have no turn.** Where gradients are collinear, $u_1=u_0$, and T2 and T6
  give zero advantage. This includes the scalar toy family where the coverage-optimal gain has a
  closed form. Targeting can then only fix the *sign* of the update (T7, T8).
  [Analytic toy family](2026-11-19-analytic-toy-family.md)
