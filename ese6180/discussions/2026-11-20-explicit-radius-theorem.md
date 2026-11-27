# An explicit step radius for the net-coverage certificate

**20 November 2026.** The [theorem chain](2026-11-19-coverage-chain-theorems.md) has two routes to
"targeting beats uniform":

- **Row ④ (T6, T7)** gives structural first-order conditions, but only for steps below an
  unstated radius ([Short]).
- **Row ⑤ (T11, T13)** gives finite-step guarantees, but only after the intervals are computed
  and happen to come out in targeting's favour.

[Q&A part 2](q_and_a_2.md) noted that no result says *in advance* that the bounds will be
ordered for the steps actually taken. This note proves such a result for Euclidean reset laws
with a density:

> If the targeted direction has a larger first-order coverage rate than the uniform one,
> $\dot c_1>\dot c_0$, then the T11 certificate certifies that targeting beats uniform for
> **every** equal step length $r$ up to an explicit radius
> $r_\star=\min\{r_{\max},\ (\dot c_1-\dot c_0)/\Xi\}$. Every constant in $r_\star$ is computed
> at the parent gain from the model and the reset density. Theorem 2 gives a sharper radius,
> $r_\star^{(3)}$, which is a median 16 times larger on random families.

With T6, the hypothesis $\dot c_1>\dot c_0$ follows from the structural condition
$M_\lambda>\varepsilon$. The theorem therefore turns "the turn beats the representation error" into
a guaranteed finite-step ordering of the certificate bounds, and of the true coverages.

It also completes two items marked open or sketched in the chain:

- **T14** (`COV-TANGENT` for `COV-NET`) was a sketch. It is proved here for Euclidean densities,
  with an explicit $O(r^2)$ remainder in place of $o(r)$.
- **`COV-RADIUS`** was open. The radius $r_\star$ below is that radius for this setting.

**Status:**

- **Proved** for Euclidean reset densities, and for any reset law whose *scale* has a density,
  with a finite grid of directions allowed ([Radial], §4).
- **Continuous plant families** (Theorem P, §4): the same radius holds for any plant law on a
  compact parameter set. When the parameter has a density, Proposition E rewrites the threshold
  mean as an average over the robustness edge in parameter space.
- **Checked numerically** on 340 random families with no violations (§6).
- **Circle and grid case:** §7 and the [circle companion](2026-11-20-explicit-radius-circle.md).

**Limitation for the studies.** They use fixed-radius circle grids. There the theorem is valid,
but its radius is shorter than the steps actually taken (§7).

## 1. Plain-English summary

Write a reset as a direction times a distance, $x=s\hat x$. The cost is quadratic in the reset, so
along each direction it is $s^2$ times a number. Every set the certificate counts, "certainly
accepted after the targeted step" and "possibly accepted after the uniform step", is therefore
star-shaped. Along each direction it is a segment from the origin out to a threshold distance.

The certificate compares two masses. Along each direction, that comparison is just a comparison
of two threshold distances, weighted by how much reset mass lies near them. Each threshold
distance is a known function of one number: the T10 cost bound along that direction. Each such
number is the parent cost plus a first-order term, a second-order term and a cubic remainder.

A second-order Taylor bound on this one-variable function does the rest:

- the first-order part of the mass difference is exactly $r(\dot c_1-\dot c_0)$;
- the rest is at most $r^2\,\Xi$, with $\Xi$ explicit.

No coarea formula or implicit function theorem is needed. Homogeneity replaces both.

## 2. Setting and assumptions

Symbols are as in [§1 of the chain note](2026-11-19-coverage-chain-theorems.md#1-symbols), with
these additions.

| Tag | Assumption |
|---|---|
| **[Frozen]** | As in the chain. Plant matrices known; one update from a common parent $K$ |
| **[Euclid]** | $\mathcal X_0=\mathbb R^n$. Each reset law $\mu(\cdot\mid\theta)$ has a density $\rho_\theta$ |
| **[PD]** | $P_\theta:=P_H(K,\theta)\succ0$ for every $\theta$ (for example $Q\succ0$) |
| **[Smooth ray]** | For each $\theta$ and unit $\hat x$, $s\mapsto\rho_\theta(s\hat x)$ is $C^1$ on the threshold annulus $s\in[\sqrt{2/3}\,\bar r_\theta(\hat x),\ \sqrt2\,\bar r_\theta(\hat x)]$, uniformly in $\hat x$ |
| **[Directions]** | Two unit gain directions $u_0,u_1$, fixed at $K$, for example $u_i=m_i/\Vert m_i\Vert_F$. Arm $i$ moves $K\to K-r_iu_i$ with $0<r_i\le r_{\max}$ |

[Smooth ray] holds for any Gaussian or other smooth density. A density with a jump, such as a
uniform ball, needs the jump to stay out of the threshold annulus. Lipschitz continuity along rays
is enough: §4 uses only a Lipschitz constant of $\varphi'$.

Neither [Matched] nor [Band≈Threshold] is assumed. They enter only through Corollary C, as a
sufficient condition for the hypothesis $\dot c_1>\dot c_0$.

### Per-direction quantities

Fix a plant $\theta$ and a unit vector $\hat x\in\mathbb S^{n-1}$. All of the following are
computed at $K$. The T10 matrices are taken for the unit move $\Delta=-u_i$, so that for the move
$\Delta=-ru_i$ they scale as $S_{H1}(-ru_i)=rS_{H1}(-u_i)$ and $S_{H2}(-ru_i)=r^2S_{H2}(-u_i)$.

| Symbol | Definition | Meaning |
|---|---|---|
| $q$ | $\hat x^\top P_\theta\hat x>0$ | Parent cost of the unit reset |
| $\bar r$ | $\sqrt{h/q}$ | Threshold distance along $\hat x$ |
| $w$ | $\rho_\theta(\bar r\hat x)\,\bar r^{\,n+2}/(2h)$ | Weight of direction $\hat x$ at the threshold |
| $\ell_i$ | $-\hat x^\top S_{H1}(-u_i)\hat x=\langle\hat g,u_i\rangle_F$ | First-order cost decrease of the unit reset per unit step; $\hat g$ is the cost gradient at the unit reset |
| $k_i$ | $\hat x^\top S_{H2}(-u_i)\hat x$ | Signed second-order coefficient |
| $c_{D,i}$ | See Lemma 2 (one constant per plant and arm) | Cubic coefficient of the T10 tail |
| $\lambda_i$ | $\lvert\ell_i\rvert+r_{\max}\lvert k_i\rvert+r_{\max}^2c_{D,i}$ | Bound on how fast the bound moves |
| $\Phi_2$ | $\sup_{R}\dfrac{R^{n+4}}{4h^2}\,\big\lvert R\,\partial_R\rho_\theta(R\hat x)+(n+2)\rho_\theta(R\hat x)\big\rvert$, over $R\in[\sqrt{2/3}\,\bar r,\sqrt2\,\bar r]$ | Bound on the second derivative of the per-direction coverage |

For a centred Gaussian $N(0,\Sigma_\theta)$ and $a=\hat x^\top\Sigma_\theta^{-1}\hat x$,
$R\,\partial_R\rho+(n+2)\rho=\rho\,(n+2-aR^2)$.

**Aggregates.** Write $\langle f\rangle=\sum_\theta\mu(\theta)\int_{\mathbb S^{n-1}}f\,d\sigma$.
Then

$$
\dot c_i=\langle w\,\ell_i\rangle,\qquad
\mathcal K_i=\langle w\,k_i\rangle,\qquad
E_i=\langle w\,c_{D,i}\rangle,\qquad
\Phi_i=\langle\Phi_2\,\lambda_i^2\rangle .
$$

$\dot c_i$ is the first-order coverage rate along $-u_i$. This agrees with T5's Euclidean special
case, since $g_{(\theta,\bar r\hat x)}=\bar r^2\hat g$, and Theorem 1 re-proves it.

**Admissible radius.** $r_{\max}>0$ is admissible if

$$
r_{\max}\,\lambda_i(\theta,\hat x)\ \le\ \tfrac12\,q(\theta,\hat x)\qquad\text{for all }\theta,\ \hat x,\ i\in\{0,1\}.
\tag{R}
$$

The left side increases with $r_{\max}$, so the admissible radii form an interval $(0,\bar r_{\max}]$,
and $\bar r_{\max}>0$ because $q$ is bounded below on the sphere. Condition (R) is what keeps
every certificate matrix positive definite (Lemma 1).

## 3. Three lemmas

### Lemma 1. The certificate sets are star-shaped

Let $M$ be symmetric with $\hat x^\top M\hat x>0$ for every unit $\hat x$, so $M\succ0$. For a
plant $\theta$,

$$
\mu\big(\{x:\ x^\top Mx\le h\}\ \big|\ \theta\big)=\int_{\mathbb S^{n-1}}F_\theta\Big(\hat x,\
\sqrt{h/\hat x^\top M\hat x}\Big)\,d\sigma(\hat x),\qquad
F_\theta(\hat x,R)=\int_0^R\rho_\theta(s\hat x)\,s^{n-1}\,ds .
$$

*Proof.* Polar coordinates $x=s\hat x$. For fixed $\hat x$,
$\{s\ge0:\ s^2\hat x^\top M\hat x\le h\}=[0,\sqrt{h/\hat x^\top M\hat x}]$. $\square$

Apply this to the T10 bounds for arm $i$:

$$
\mathcal U_i=P_\theta+S_{H1}(-ru_i)+S_{H2}(-ru_i)+D_H(-ru_i),\qquad
\mathcal L_i=P_\theta+S_{H1}(-ru_i)+S_{H2}(-ru_i)-D_H(-ru_i).
$$

T10 gives $\mathcal L_i\preceq P_H(K-ru_i,\theta)\preceq\mathcal U_i$, so $U_{iz}=x^\top\mathcal U_ix$
and $L_{iz}=x^\top\mathcal L_ix$ are valid [Intervals]. Along $\hat x$ their unit values are

$$
Q_i^{+}(r)=q-r\ell_i+r^2k_i+d_i(r),\qquad Q_i^{-}(r)=q-r\ell_i+r^2k_i-d_i(r),\qquad
d_i(r)=\hat x^\top D_H(-ru_i)\hat x\ \ge0 .
$$

Write $\underline C_i(r)=\mu\{U_{iz}\le h\}$ and $\overline C_i(r)=\mu\{L_{iz}\le h\}$. T11 uses
$\underline C_1$ and $\overline C_0$.

### Lemma 2. The T10 tail is cubic, with an explicit constant

Fix $\theta$ and arm $i$. Let $V_{j3},V_{j4}$ be T10's degree-3 and degree-4 terms for the unit move
$\Delta=-u_i$, and let $G=G_K(\theta)$. Put $\gamma_i=\|G\|_2+r_{\max}\|B(\theta)u_i\|_2$ and

$$
c_{D,i}=\sum_{j=0}^{H-1}\gamma_i^{\,2(H-1-j)}\big(\|V_{j3}\|_2+r_{\max}\|V_{j4}\|_2\big).
$$

Then $0\le d_i(r)\le\|D_H(-ru_i)\|_2\le r^3c_{D,i}$ for every $0<r\le r_{\max}$.

*Proof.* For the move $-ru_i$, every T10 term is homogeneous in $r$: $\Delta G=rB(\theta)u_i$,
$S_{j1}\propto r$ and $S_{j2}\propto r^2$. So the degree-3 and degree-4 terms are $r^3V_{j3}$ and
$r^4V_{j4}$. The recursion reads
$D_{j+1}=G_1^\top D_jG_1+r^3\lvert V_{j3}\rvert+r^4\lvert V_{j4}\rvert$ with
$G_1=G+rB(\theta)u_i$, and $D_j\succeq0$ by induction.

Take operator norms. Use $\|\lvert V\rvert\|_2=\|V\|_2$ and
$\|G_1\|_2\le\gamma_i$ for $r\le r_{\max}$. Then
$\|D_{j+1}\|_2\le\gamma_i^2\|D_j\|_2+r^3(\|V_{j3}\|_2+r_{\max}\|V_{j4}\|_2)$. Unroll from
$D_0=0$, and finish with $\hat x^\top D\hat x\le\|D\|_2$ for unit $\hat x$. $\square$

This constant is crude: it uses operator norms and an increasing power of $\gamma_i$. It enters only
at third order, through $r_{\max}E_i$.

### Lemma 3. Coverage along one direction is a smooth function of one number

Fix $\theta,\hat x$ and let $\varphi(Q)=F_\theta(\hat x,\sqrt{h/Q})$ for $Q>0$. Writing
$R=\sqrt{h/Q}$,

$$
\varphi'(Q)=-\frac{\rho_\theta(R\hat x)\,R^{n+2}}{2h},\qquad
\varphi''(Q)=\frac{R^{n+4}}{4h^2}\Big(R\,\partial_R\rho_\theta(R\hat x)+(n+2)\rho_\theta(R\hat x)\Big).
$$

In particular $-\varphi'(q)=w$. On $Q\in[q/2,\,3q/2]$, where $R\in[\sqrt{2/3}\,\bar r,\sqrt2\,\bar r]$,
we have $\lvert\varphi''\rvert\le\Phi_2$. So for $Q$ in that interval,

$$
\big\lvert\varphi(Q)-\varphi(q)+w\,(Q-q)\big\rvert\ \le\ \tfrac12\,\Phi_2\,(Q-q)^2 .
$$

*Proof.*
- *First derivative.* $\partial_RF_\theta=\rho_\theta(R\hat x)R^{n-1}$ and
  $dR/dQ=-R/(2Q)=-R^3/(2h)$; multiply.
- *Second derivative.* Differentiate $-\rho_\theta(R\hat x)R^{n+2}/(2h)$ in $R$, and multiply by
  $dR/dQ$ again.
- *Range of $R$.* $Q=h/R^2$, so $Q\in[q/2,3q/2]$ gives $R^2\in[\tfrac23\bar r^2,2\bar r^2]$.
- *Last display.* Taylor's theorem with Lagrange remainder. [Smooth ray] makes $\varphi$ of class
  $C^2$ there. If $\rho$ is only Lipschitz along rays, use the integral remainder with
  $\Phi_2$ a Lipschitz constant of $\varphi'$. $\square$

## 4. Main result

### Theorem 1 (two-sided certificate expansion)

Assume [Frozen], [Euclid], [PD], [Smooth ray] and [Directions], and let $r_{\max}$ satisfy (R). For
each arm $i$ and every $0<r\le r_{\max}$,

$$
\underline C_i(r)\ \ge\ C(K)+r\,\dot c_i-r^2\big(\mathcal K_i+r_{\max}E_i+\tfrac12\Phi_i\big),
$$

$$
\overline C_i(r)\ \le\ C(K)+r\,\dot c_i-r^2\big(\mathcal K_i-r_{\max}E_i-\tfrac12\Phi_i\big).
$$

The reverse inequalities, $\underline C_i(r)\le C(K)+r\dot c_i-r^2(\mathcal K_i-r_{\max}E_i-\tfrac12\Phi_i)$
and $\overline C_i(r)\ge C(K)+r\dot c_i-r^2(\mathcal K_i+r_{\max}E_i+\tfrac12\Phi_i)$, hold as well. Since
$\underline C_i(r)\le C(K-ru_i)\le\overline C_i(r)$, the true coverage satisfies

$$
\big\lvert C(K-ru_i)-C(K)-r\,\dot c_i+r^2\mathcal K_i\big\rvert\ \le\ r^2\big(r_{\max}E_i+\tfrac12\Phi_i\big).
$$

*Proof.* Fix $\theta$ and $\hat x$.

1. **Range.** By Lemma 2 and (R),
   $\lvert Q_i^\pm(r)-q\rvert\le r\lvert\ell_i\rvert+r^2\lvert k_i\rvert+r^3c_{D,i}\le r\lambda_i\le\tfrac12q$.
   So $Q_i^\pm\in[q/2,3q/2]$. In particular every $\mathcal U_i$ and $\mathcal L_i$ is positive
   definite, and Lemma 1 applies.
2. **Taylor along the direction.** Lemma 3 at $Q=Q_i^\pm$, with
   $q-Q_i^\pm=r\ell_i-r^2k_i\mp d_i$, gives
   $$
   \varphi(Q_i^\pm)\ \gtrless\ \varphi(q)+w\big(r\ell_i-r^2k_i\mp d_i\big)\mp\tfrac12\Phi_2\,r^2\lambda_i^2 .
   $$
   Use the lower bound for $Q_i^+$ and the upper bound for $Q_i^-$, together with
   $0\le d_i\le r^3c_{D,i}\le r^2r_{\max}c_{D,i}$.
3. **Integrate.** Apply $\sum_\theta\mu(\theta)\int d\sigma$. By Lemma 1, the integrals of
   $\varphi(Q_i^+)$, $\varphi(Q_i^-)$ and $\varphi(q)$ are $\underline C_i$, $\overline C_i$ and
   $C(K)$.

The reverse inequalities come from the other side of Lemma 3. Letting $r\downarrow0$ in the
true-coverage bound shows that $\dot c_i=\langle w\ell_i\rangle$ is the one-sided derivative of
$C$ along $-u_i$, which re-proves T5's Euclidean case. $\square$

### Corollary A (explicit radius against uniform)

Let

$$
\Xi=\mathcal K_1-\mathcal K_0+r_{\max}(E_0+E_1)+\tfrac12(\Phi_0+\Phi_1).
$$

For every $0<r\le r_{\max}$,

$$
\boxed{\ \underline C_1(r)-\overline C_0(r)\ \ge\ r\,(\dot c_1-\dot c_0)-r^2\,\Xi\ }
$$

So if $\dot c_1>\dot c_0$, then for every $0<r\le r_{\max}$ with $r\,\Xi<\dot c_1-\dot c_0$,

$$
C(K-ru_1)\ \ge\ \underline C_1(r)\ >\ \overline C_0(r)\ \ge\ C(K-ru_0).
$$

Targeting beats uniform, and the T11 certificate with T10 intervals recognizes it. The admissible
lengths include $(0,r_\star)$ with $r_\star=\min\{r_{\max},(\dot c_1-\dot c_0)/\Xi\}$ when $\Xi>0$,
and all of $(0,r_{\max}]$ when $\Xi\le0$.

*Proof.* Subtract the second inequality of Theorem 1 (arm 0) from the first (arm 1). $C(K)$
cancels. The outer inequalities are T11's set inclusions. $\square$

### Corollary A′ (difference form: a constant that scales with the turn)

$\Xi$ adds the two arms' second-order errors, $\tfrac12(\Phi_0+\Phi_1)$. That sum does not shrink
as $u_1\to u_0$, while $\dot c_1-\dot c_0$ does, so $r_\star\to0$ for small turns. Expanding the
*difference* of the two arms avoids this; the circle companion found the same trick. Let
$\bar\lambda=\max\{\lambda_0,\lambda_1\}$ and

$$
\Xi_{\rm diff}=\mathcal K_1-\mathcal K_0+r_{\max}(E_0+E_1)
+\Big\langle\Phi_2\,\bar\lambda\,\big(\lvert\ell_1-\ell_0\rvert+r_{\max}\lvert k_1-k_0\rvert+r_{\max}^2(c_{D,0}+c_{D,1})\big)\Big\rangle .
$$

Then $\underline C_1(r)-\overline C_0(r)\ge r(\dot c_1-\dot c_0)-r^2\,\Xi_{\rm diff}$ for
$0<r\le r_{\max}$. Both bounds hold, so Corollary A applies with $\min\{\Xi,\Xi_{\rm diff}\}$.

*Proof.* Per direction, write $Q_1=Q_1^+$, $Q_0=Q_0^-$ and $Q_t=Q_0+t(Q_1-Q_0)$. By (R), both
$Q_0,Q_1\in[q/2,3q/2]$. Then

$$
\varphi(Q_1)-\varphi(Q_0)=(Q_1-Q_0)\int_0^1\varphi'(Q_t)\,dt,
\qquad \lvert\varphi'(Q_t)-\varphi'(q)\rvert\le\Phi_2\lvert Q_t-q\rvert\le\Phi_2\,r\bar\lambda ,
$$

so $\varphi(Q_1)-\varphi(Q_0)\ge-w(Q_1-Q_0)-\Phi_2r\bar\lambda\lvert Q_1-Q_0\rvert$. Insert

$$
Q_1-Q_0=-r(\ell_1-\ell_0)+r^2(k_1-k_0)+d_1+d_0,
$$

bound $0\le d_i\le r^2r_{\max}c_{D,i}$, and integrate. $\square$

**Why it scales.** $\ell_1-\ell_0=\langle\hat g,u_1-u_0\rangle_F$. Also
$S_{H2}(u_1)-S_{H2}(u_0)$ is the symmetric bilinear form of $S_{H2}$ evaluated at
$(u_1-u_0,\,u_1+u_0)$. So every term except the third-order tail $r_{\max}(E_0+E_1)$ is
proportional to $\|u_1-u_0\|_F$, like $\dot c_1-\dot c_0$.

The same proof also gives the sharper bound

$$
r\,\Delta\dot c-r^2\big(\Xi_{\rm diff}-r_{\max}(E_0+E_1)\big)-r^3(E_0+E_1),
$$

since $d_i\le r^3c_{D,i}$. The tail is not proportional to the turn, so for small turns the
certified radius shrinks like $\sqrt{(\dot c_1-\dot c_0)/(E_0+E_1)}$, rather than linearly in the
turn.

### Corollary B (joint win, and when T13 picks targeting)

Let $\Xi_{\rm par}=\mathcal K_1+r_{\max}E_1+\tfrac12\Phi_1$. Then
$\underline C_1(r)-C(K)\ge r\dot c_1-r^2\Xi_{\rm par}$. Suppose
$\dot c_1>\max\{\dot c_0,0\}$. For every $0<r\le r_{\max}$ with $r\,\Xi<\dot c_1-\dot c_0$ and
$r\,\Xi_{\rm par}<\dot c_1$:

- $\underline C_1(r)>\max\{\overline C_0(r),C(K)\}$, so the selection rule T13 picks targeting;
- targeting strictly beats both uniform and the parent.

### Corollary C (from turn structure to a guaranteed ordering)

Assume in addition [Regular] at $h$ and [Band≈Threshold] with error $\varepsilon$. If
$u_1\ne u_0$ and $M_\lambda>\varepsilon$, the conclusion of Corollary A holds for every
$0<r\le r_{\max}$ with

$$
r\ <\ \frac{f_J(h)\,\|u_1-u_0\|_F\,(M_\lambda-\varepsilon)}{\Xi}.
$$

*Proof.* T6 gives $\dot c_1-\dot c_0\ge f_J(h)\|u_1-u_0\|_F(M_\lambda-\varepsilon)>0$. $\square$

This is the statement [Q&A part 2](q_and_a_2.md) asked for:

- **Hypotheses:** properties of the gradients at $K$, namely the turn, the band's representation
  error, and the density at the threshold.
- **Conclusion:** the targeted certificate bound exceeds the uniform one, for every step up to an
  explicit length.

### Corollary D (T14, completed with an explicit remainder)

For every $0<r\le r_{\max}$,

$$
\Big\lvert\,\underline C_1(r)-\overline C_0(r)-r(\dot c_1-\dot c_0)+r^2(\mathcal K_1-\mathcal K_0)\Big\rvert\
\le\ r^2\Big(r_{\max}(E_0+E_1)+\tfrac12(\Phi_0+\Phi_1)\Big),
$$

and the same holds with $C(K)$ in place of $\overline C_0$, dropping arm 0's terms. This is T14's
$\underline C_1-\overline C_0=r(\dot c_1-\dot c_0)+o(r)$, with $o(r)$ replaced by $O(r^2)$ and an
explicit constant.

*Proof.* Combine the inequalities and reverse inequalities of Theorem 1. $\square$

### Theorem 2 (third-order refinement: a nearly sharp radius)

Theorem 1 takes absolute values at second order. So $\Xi$ adds the two arms' curvature errors
even where they would cancel. Keeping the second-order term signed and exact, and pushing the
worst case to third order, gives a radius that is sharp to second order.

**Extra assumption.** [Smooth ray] with $C^2$ in place of $C^1$.

**Extra quantities.** Per direction, with $\rho_R=\partial_R\rho_\theta(R\hat x)$:

| Symbol | Definition |
|---|---|
| $\varphi''(q)$ | $\dfrac{\bar r^{\,n+4}}{4h^2}\big(\bar r\rho_R+(n+2)\rho\big)$ at $R=\bar r$. Signed; Lemma 3's formula evaluated at $q$ |
| $\Phi_3$ | $\sup_R\dfrac{R^{n+6}}{8h^3}\big\lvert R^2\rho_{RR}+(2n+7)R\rho_R+(n+2)(n+4)\rho\big\rvert$ over the annulus, which bounds $\lvert\varphi'''\rvert$ there. For $N(0,\Sigma_\theta)$ the bracket is $\rho\,[a^2R^4-(2n+8)aR^2+(n+2)(n+4)]$ |
| $\tau_i$ | $(\lvert k_i\rvert+r_{\max}c_{D,i})\,(2\lvert\ell_i\rvert+r_{\max}\lvert k_i\rvert+r_{\max}^2c_{D,i})$ |

**Aggregates.**

$$
\kappa_2=(\mathcal K_1-\mathcal K_0)-\tfrac12\big\langle\varphi''(q)\,(\ell_1^2-\ell_0^2)\big\rangle,\qquad
\Xi_3=E_0+E_1+\tfrac12\big\langle\lvert\varphi''(q)\rvert(\tau_0+\tau_1)\big\rangle
+\tfrac16\big\langle\Phi_3(\lambda_0^3+\lambda_1^3)\big\rangle .
$$

**Statement.** For every $0<r\le r_{\max}$,

$$
\underline C_1(r)-\overline C_0(r)\ \ge\ r\,(\dot c_1-\dot c_0)-r^2\kappa_2-r^3\,\Xi_3 .
$$

The same expansion for the exact cost shows that
$C(K-ru_1)-C(K-ru_0)=r(\dot c_1-\dot c_0)-r^2\kappa_2+O(r^3)$. So $-\kappa_2$ is the **exact**
second-order coefficient of the true coverage difference, and only third-order terms are
worst-cased. If $\dot c_1>\dot c_0$, the certificate passes for every $0<r\le r_{\max}$ with
$r<r_\star^{(3)}$, where

$$
r_\star^{(3)}=\frac{2(\dot c_1-\dot c_0)}{\kappa_2+\sqrt{\kappa_2^2+4\,\Xi_3\,(\dot c_1-\dot c_0)}}
$$

is the positive root of $\Xi_3r^2+\kappa_2r-(\dot c_1-\dot c_0)=0$. It is $+\infty$ if $\Xi_3=0$
and $\kappa_2\le0$. As $\Xi_3\to0$ it tends to the crossing radius predicted at second order.

*Proof.* Taylor to third order in Lemma 3 gives, for $Q\in[q/2,3q/2]$,

$$
\big\lvert\varphi(Q)-\varphi(q)+w(Q-q)-\tfrac12\varphi''(q)(Q-q)^2\big\rvert\le\tfrac16\Phi_3\lvert Q-q\rvert^3 .
$$

For $Q=Q_i^\pm$, write $Q-q=-r\ell_i+\eta$ with $\eta=r^2k_i\pm d_i$. Then
$\lvert\eta\rvert\le r^2\beta_i$, where $\beta_i=\lvert k_i\rvert+r_{\max}c_{D,i}$, using Lemma 2. Hence

$$
\lvert(Q-q)^2-r^2\ell_i^2\rvert=\lvert\eta\rvert\,\lvert\eta-2r\ell_i\rvert\le r^3\tau_i,
\qquad \lvert Q-q\rvert^3\le r^3\lambda_i^3 .
$$

Bound $\varphi(Q_1^+)$ from below and $\varphi(Q_0^-)$ from above. The terms $\mp w\,d_i$ cost at
most $r^3w\,c_{D,i}$. Integrate with $\langle\cdot\rangle$ and subtract. $\square$

The parent version is analogous:
$\underline C_1(r)-C(K)\ge r\dot c_1-r^2\big(\mathcal K_1-\tfrac12\langle\varphi''(q)\ell_1^2\rangle\big)-r^3\big(E_1+\tfrac12\langle\lvert\varphi''(q)\rvert\tau_1\rangle+\tfrac16\langle\Phi_3\lambda_1^3\rangle\big)$.

### Remark (unequal step lengths)

The arms' own line searches give lengths $r_0\ne r_1$. Theorem 1 holds for each arm separately, so
for $0<r_0,r_1\le r_{\max}$,

$$
\underline C_1(r_1)-\overline C_0(r_0)\ \ge\ r_1\dot c_1-r_0\dot c_0
-r_1^2\big(\mathcal K_1+r_{\max}E_1+\tfrac12\Phi_1\big)-r_0^2\big(-\mathcal K_0+r_{\max}E_0+\tfrac12\Phi_0\big).
$$

The first-order term now compares $r_1\dot c_1$ with $r_0\dot c_0$. A longer uniform step can
overturn a better direction, as the chain note's discussion of step length warns.

### Generalization: only the reset *scale* needs a density

The proofs use the density only along rays. Replace [Euclid] by:

**[Radial]** Each reset is $x=S\hat X$. The direction $\hat X$ has any law $\nu_\theta$ on the unit
sphere, and a **finite grid of directions is allowed**. Given $\hat X=\hat x$, the scale $S$ has a
density $\varrho_\theta(s\mid\hat x)$, $C^1$ (for Theorem 2, $C^2$) on the threshold annulus.

Then Lemma 1 holds with $F_\theta(\hat x,R)=\int_0^R\varrho_\theta(s\mid\hat x)\,ds$. Theorems 1
and 2 and all corollaries hold verbatim, with these changes:

- $\langle f\rangle=\sum_\theta\mu(\theta)\int f\,d\nu_\theta$;
- $w=\varrho(\bar r\mid\hat x)\,\bar r^{\,3}/(2h)$;
- $\varphi''(Q)=R^5\big(R\varrho'+3\varrho\big)/(4h^2)$. $\Phi_2$ and $\Phi_3$ bound
  $\lvert\varphi''\rvert$ and $\lvert\varphi'''\rvert$ on the annulus, as before;
- (R) and [PD] are needed only on the support of $\nu_\theta$.

The Euclidean case is $\nu_\theta=$ surface measure and
$\varrho_\theta(s\mid\hat x)\propto\rho_\theta(s\hat x)s^{n-1}$. T5's identity
$\nabla_KC=-f_J(h)\,\bar g_h$ holds under [Radial] as well.

**Why this works: a random scale is a random threshold.** Since $J=S^2\,\hat x^\top P\hat x$,

$$
J\le h\iff \hat x^\top P\hat x\le h/S^2 .
$$

So coverage under [Radial] is unit-sphere coverage averaged over a random threshold $h/S^2$. This
is a genuine coverage of a genuine reference law, and it is smooth in $K$ for the same reason
T3's ramp-smoothed coverage is: the hard indicator is averaged over a continuous kernel. Here the
kernel is the law of $S$.

**Scratch check** (script not in the repository). Three plants, a grid of 16 directions on the
circle, and a lognormal scale with $\log S\sim N(0,0.25^2)$:

- the first-order coefficient of $C(K-ru)-C(K)$ matches $\langle w\ell\rangle$;
- the second-order coefficient converges to the predicted
  $-(\langle wk\rangle-\tfrac12\langle\varphi''(q)\ell^2\rangle)$:
  $-0.3975$, $-0.3954$, $-0.3944$ at $r=10^{-2}$, $5\cdot10^{-3}$, $2.5\cdot10^{-3}$, against
  $-0.3933$.

**Consequence for the studies, tested.** The studies evaluate on 256 directions at radius exactly
1, where coverage is piecewise constant and Theorems 1–2 do not apply. Drawing the reset radius
from a smooth law, keeping the direction grid and the finite plant family, brings the evaluation
under Theorems 1–2 without the $4/N$ loss of §7. This changes the metric to coverage averaged over
thresholds $h/S^2$, so it would have to be a declared design choice.

It does **not** make the archived steps certifiable a priori. A scratch check (script not in the
repository) used the 60 archived Figure 1(c) families, first round, with 57 nonzero move pairs and
the actual unequal step lengths in the unequal-length form of Theorem 2.

| $\sigma$ in $\log S\sim N(0,\sigma^2)$ | (R) holds | A priori bound $>0$ | Actual T11 certificate $>0$ | True win | Exact first + second order $>0$ |
|---|---|---|---|---|---|
| 0.1 | 48 | **0** | 18 | 41 | 39 |
| 0.25 | 48 | **0** | 9 | 36 | 35 |

- **Validity.** The bound never exceeded the actual certificate.
- **The steps are large.** They change unit-direction costs by a median 28%, close to the limit
  of (R).
- **The worst-case third-order remainder swamps the gain.** It is a median 70–100 times the
  first-order advantage. Widening $\sigma$ to 0.5 or 1 does not help.
- **The signed second-order prediction tracks the truth in count.** It is positive in 39 and 35
  families, against 41 and 36 true wins. Their overlap was not checked, and it is not a
  certificate.

So, at the steps the studies take, the obstacle is not the grid. The steps lie outside the regime
where any worst-case Taylor remainder is small. Even the exact T11 certificate, which is the
ceiling for any a priori bound on it, recognizes fewer than half the true wins.

### Generalization: a continuous plant family

So far $\Theta$ was finite. Physical perturbations such as pole length or mass are continuous,
and coverage is then naturally "the fraction of perturbation parameters handled".

**[Plant law].**

- $\Theta$ is a compact metric space, for example a compact box of physical parameters in
  $\mathbb R^p$.
- $\mu_\Theta$ is any Borel probability law on $\Theta$: finite, continuous or mixed.
- $\theta\mapsto(A(\theta),B(\theta))$ is continuous, and [PD] holds for every $\theta$.
- Resets satisfy [Euclid], and $\rho_\theta(s\hat x)$ and its $s$-derivatives are jointly continuous
  in $(\theta,s,\hat x)$ on the threshold annuli. (Or [Radial], with $\theta\mapsto\nu_\theta$ weakly
  continuous and $\varrho_\theta(s\mid\hat x)$ jointly continuous with its $s$-derivatives.)

#### Theorem P (continuous plant family)

Under [Plant law], Theorems 1 and 2, Corollaries A–D and the unequal-length remark hold with

$$
\langle f\rangle=\int_\Theta\mu_\Theta(d\theta)\int_{\mathbb S^{n-1}}f\,d\sigma ,
$$

and an admissible $r_{\max}>0$ exists. Nothing about how the cost depends on $\theta$ is needed
beyond continuity: no density for $\theta$, no condition on $\nabla_\theta J$, and no gap.

*Proof.*

1. **The constants are finite.** $P_H(K,\theta)$, $S_{H1}$, $S_{H2}$, $G_K(\theta)$, $V_{j3}$ and
   $V_{j4}$ are polynomials in the entries of $A(\theta)$ and $B(\theta)$, so they are continuous in
   $\theta$. Hence $q$, $w$, $\ell_i$, $k_i$, $c_{D,i}$, $\lambda_i$ and $\tau_i$ are continuous on the
   compact set $\Theta\times\mathbb S^{n-1}$. $\Phi_2$ and $\Phi_3$ are maxima of jointly continuous
   functions over intervals with continuous endpoints, so they are continuous by Berge's maximum
   theorem. Every integrand is bounded and Borel.
2. **An admissible radius exists.** By continuity, compactness and [PD],
   $q\ge q_{\min}:=\min_\theta\lambda_{\min}(P_H(K,\theta))>0$. For $r_{\max}\le1$, $\lambda_i$ is
   bounded by some $\bar\lambda<\infty$, because $c_{D,i}$ increases in $r_{\max}$. So
   $r_{\max}=\min\{1,\,q_{\min}/(2\bar\lambda)\}$ satisfies (R).
3. **Integrate the pointwise bounds.** Steps 1–2 in the proofs of Theorem 1, Theorem 2 and
   Corollary A′ are inequalities for each fixed $(\theta,\hat x)$. Integrate over $\hat x$
   (Lemma 1, one plant at a time), then against $\mu_\Theta$ (Tonelli). By definition of the joint
   law, $C(\widetilde K)=\int\mu_\Theta(d\theta)\,\mu(\mathcal S_{\widetilde K}\mid\theta)$.
   $\square$

So the explicit radius does not care whether the plant family is finite or continuous. The
smoothness comes from the reset scale.

#### Proposition E (the threshold mean is an average over the robustness edge)

Theorem 1 computes $f_J(h)\,\bar g_h=\langle w\hat g\rangle$ by slicing along rays. When $\theta$
also has a density, the same vector can be computed by slicing along the parameter. That second
form is the interpretation.

**Extra assumptions.** Besides [Plant law] with [Euclid]:

- $\Theta\subset\mathbb R^p$, with Lebesgue-null boundary, and $\mu_\Theta$ has a continuous
  density $\pi$;
- $A$ and $B$ are $C^1$, so $J(\theta,x)=x^\top P_H(K,\theta)x$ is $C^1$ in $\theta$;
- **[Edge regular]** for some $\eta>0$: $\nabla_\theta J\ne0$ on the slab
  $\{(\theta,x):\theta\in\operatorname{int}\Theta,\ \lvert J(\theta,x)-h\rvert<\eta\}$, and the edge
  density $\mathcal E(\tau)$ below is continuous at $\tau=h$. A sufficient condition is that
  $\lVert\nabla_\theta J\rVert/\lVert x\rVert^2$ is bounded away from 0 on the slab, and that the
  edge sets stay inside $\operatorname{int}\Theta$, or $\pi$ vanishes on $\partial\Theta$. This
  sufficient condition follows from the implicit function theorem; the argument is not written
  out.

Write $p(\theta,x)=\pi(\theta)\rho_\theta(x)$ for the joint density. For each reset $x$, the
**robustness edge** is

$$
\Gamma_x(\tau)=\{\theta\in\operatorname{int}\Theta:\ J(\theta,x)=\tau\},
$$

the set of plant parameters at which that start has cost exactly $\tau$.

**Statement.**

$$
f_J(h)\,\bar g_h=\int_{\mathbb R^n}\int_{\Gamma_x(h)}g(\theta,x)\,
\frac{p(\theta,x)}{\lVert\nabla_\theta J(\theta,x)\rVert}\,d\mathcal H^{p-1}(\theta)\,dx,
$$

and the same holds with $g$ replaced by $1$ for $f_J(h)$. For **one scalar parameter** ($p=1$),
$\Gamma_x(h)$ is a finite set of edge parameters $\theta^\ast$, and

$$
\bar g_h=\frac{1}{f_J(h)}\int_{\mathbb R^n}\sum_{\theta^\ast\in\Gamma_x(h)}
g(\theta^\ast,x)\,\frac{\pi(\theta^\ast)\,\rho_{\theta^\ast}(x)}{\lvert\partial_\theta J(\theta^\ast,x)\rvert}\,dx .
$$

*Proof: two slicings of one measure.* Let $\mathfrak m$ be the matrix-valued measure on
$\mathbb R$ defined by
$\mathfrak m(I)=\iint\mathbf 1\{J(\theta,x)\in I\}\,g(\theta,x)\,p(\theta,x)\,d\theta\,dx$. This is
the pushforward of $g\,\mu$ by the cost.

1. **Ray slicing.** Fix $\theta$ and $\hat x$, and change variables along the ray by $\tau=s^2q$,
   so $ds=s\,d\tau/(2\tau)$. With $g(\theta,s\hat x)=s^2\hat g$, $\mathfrak m$ has density
   $\mathcal T(\tau)=\big\langle\rho_\theta(r_\tau\hat x)\,r_\tau^{\,n+2}\,\hat g/(2\tau)\big\rangle$,
   where $r_\tau=\sqrt{\tau/q}$. By dominated convergence, $\mathcal T$ is continuous near $h$, and
   $\mathcal T(h)=\langle w\hat g\rangle$.
2. **Edge slicing.** Fix $x$. For $\varphi$ supported in $(h-\eta,h+\eta)$, the coarea formula in
   $\theta$ on the open set where $\nabla_\theta J\ne0$ gives
   $\int\varphi(J)\,g\,p\,d\theta=\int\varphi(\tau)\int_{\Gamma_x(\tau)}g\,p/\lVert\nabla_\theta J\rVert\,d\mathcal H^{p-1}\,d\tau$.
   Integrating over $x$ (Fubini) shows that $\mathfrak m$ has density
   $\mathcal E(\tau)=\int dx\int_{\Gamma_x(\tau)}g\,p/\lVert\nabla_\theta J\rVert\,d\mathcal H^{p-1}$
   on $(h-\eta,h+\eta)$.
3. **Uniqueness.** $\mathcal T$ and $\mathcal E$ are densities of the same measure, so they agree
   almost everywhere. Both are continuous at $h$, so averaging over $[h-\delta,h+\delta]$ and
   letting $\delta\to0$ gives $\mathcal T(h)=\mathcal E(h)$. Replace $g$ by $1$ for $f_J$. $\square$

**Reading.**

- **Coverage moves only at the robustness edge.** The coverage gradient
  $\nabla_KC=-f_J(h)\,\bar g_h$ points against the average gain gradient over the robustness edge:
  for each start, the plant parameters where the policy is exactly at the acceptance threshold.
- **Which edge points count most.** Each edge point is weighted by $\pi/\lVert\nabla_\theta J\rVert$:
  parameter density divided by how fast the cost changes with the parameter there. Where the cost
  is insensitive to the parameter, a small cost change moves the edge far in parameter space and
  sweeps up more parameter mass.
- **Boundary targeting** is, in this reading, training at the robustness edge of the perturbation
  parameters.
- **The two slicings divide the work.** The explicit radius comes from ray slicing (Theorem P),
  which needs no lower bound on $\lVert\nabla_\theta J\rVert$. Edge slicing is needed only for the
  interpretation, and only it uses [Edge regular].

**What is not covered.** If the reset is fixed, so that smoothness comes from $\theta$ alone,
Proposition E's formula still gives T5, by coarea in $\theta$ alone under [Edge regular]. An
explicit radius would then need a lower bound on $\lVert\nabla_\theta J\rVert$ near the edge and
the curvature of $J$ in $\theta$. Both degenerate at stationary parameter values, as the
eigenvalue gap does on the circle. That case is not done.

## 5. What the theorem does and does not give

**What is new.**

- **The ordering is predicted, not observed.** Corollaries A–C state that the T11 bounds *will* be
  ordered, from quantities fixed before either step is scored. That answers the objection that row
  ⑤ only compares numbers after computing them.
- **The radius is explicit.** It replaces [Short] in this setting. The hypothesis
  $\dot c_1>\dot c_0$ is itself computable at $K$, as $\langle w(\ell_1-\ell_0)\rangle$. So the
  theorem does not need [Band≈Threshold] at all, unless one wants Corollary C's structural reading.
- **T14 becomes a theorem** with an $O(r^2)$ remainder, and T5's Euclidean case gets a quantitative
  remainder.
- **The proof is elementary.** Homogeneity of the cost in the reset replaces the coarea formula
  and the implicit function theorem.
- **Continuous perturbation parameters cost nothing** (Theorem P). With a parameter density, the
  coverage gradient is an average over the robustness edge in parameter space (Proposition E).
  That supports reading boundary targeting as "train at the edge of the perturbation parameters
  the policy handles".

**What it does not give.**

- **Grids.** On a finite reference grid with a fixed radius, coverage is piecewise constant, and
  Theorem 1 does not apply. A grid of *directions* is fine if the radius is random ([Radial]). §7
  treats equally spaced circle grids at a fixed radius, at the price of a $4/N$ term.
- **Looseness.** The constants are worst cases: operator norms in $c_{D,i}$, and suprema over an
  annulus in $\Phi_2$ and $\Phi_3$. On random families Theorem 2's radius is a median 0.20 of the
  radius at which the certificate itself stops working (§6).
- **The steps actually taken.** The studies use fixed-radius circle grids. On the archived
  families, the circle version's radius is about seven times shorter than the actual steps (§7).
- **One update.** As before, nothing here is about later rounds.

## 6. Numerical check

Scratch check, script not in the repository; seeds 20261120 for n = 2 and 777 for n = 3.

**Setup.**

- **Families.** 240 random families with $n=2$ and 100 with $n=3$; 2–4 plants; $m\in\{1,2\}$,
  $H\in\{4,6\}$; random $Q\succ0$, $R\succ0$ and parent $K$.
- **Resets.** Centred non-isotropic Gaussians, one per plant.
- **Threshold and training.** $h$ at the $\mu$-median cost. 128 training resets per plant: drawn
  from the reference law in even families, from $N(0,I)$ in odd ones, so [Matched] fails there.
  Band $w=0.1h$, $\lambda=0.5$, $u_i=m_i/\|m_i\|_F$.
- **Computation.** T10 matrices from `quadratic_model` in
  `scripts/t3_targeting_certificate_audit.py`. Exact radial mass via the regularized incomplete
  gamma function. Angular quadrature with 4096 angles ($n=2$) or a 20,000-point Fibonacci sphere
  ($n=3$).
- **One non-rigorous step.** The suprema $\Phi_2$ and $\Phi_3$ are taken on a 201-point grid over the
  annulus, with a 1% margin.

Every bound holds direction by direction before integration. Quadrature with positive weights
therefore cannot turn a violation into a pass.

| Check | $n=2$ | $n=3$ |
|---|---|---|
| $\dot c_i=\langle w\ell_i\rangle$ against a finite difference of true coverage (max relative error) | $8\cdot10^{-9}$ | $7\cdot10^{-10}$ |
| Lemma 2 tail majorant, max of $\|D_H\|_2/(r^3c_{D,i})$ (must be $\le1$) | 0.988 | 0.955 |
| Corollary A ($\Xi$): violations; min slack | 0; $+1.1\cdot10^{-9}$ | 0; $+7.0\cdot10^{-10}$ |
| Corollary B ($\Xi_{\rm par}$): violations | 0 | 0 |
| Corollary A′ ($\Xi_{\rm diff}$): violations | 0 | not run |
| Theorem 2 ($\kappa_2,\Xi_3$): violations; min slack | 0; $+3\cdot10^{-13}$ | 0; $+1.9\cdot10^{-13}$ |
| $-\kappa_2$ against the true $r^2$ coefficient (median relative error) | $2.7\cdot10^{-6}$ | $1.1\cdot10^{-6}$ |
| T6 inequality behind Corollary C | 240/240 | 100/100 |
| $\dot c_1>\dot c_0$ | 187/240 | 81/100 |
| $M_\lambda>\varepsilon$ | 107/240 | 47/100 |

### How conservative the radius is

Two reference radii:

- $r_{\rm cert}$: the first $r$ at which $\underline C_1-\overline C_0\le0$, where the T11
  certificate itself stops working;
- $r_{\rm true}$: the first $r$ at which $C(K-ru_1)\le C(K-ru_0)$.

Medians over families with $\dot c_1>\dot c_0$, for $n=2$:

| Radius | $r_\star/r_{\rm cert}$ | $r_\star/r_{\rm true}$ |
|---|---|---|
| Corollary A, $\Delta\dot c/\Xi$ | 0.012 | 0.0010 |
| Corollary A′, $\Delta\dot c/\Xi_{\rm diff}$ | 0.058 | 0.0043 |
| Theorem 2, $r_\star^{(3)}$ | **0.20** (IQR 0.15–0.26) | 0.014 |

For $n=3$, Theorem 2 gives 0.19 and 0.009. No ratio exceeds 1. $r_{\max}$ never binds for
Corollary A or Theorem 2, and binds once for A′. In 41 of the $n=2$ families the true advantage
lasted past $50\,r_{\max}$; they are left out of the $r_{\rm true}$ column.

**Where the slack is.**

- **Corollary A loses on curvature.** $\tfrac12(\Phi_0+\Phi_1)$ is a median 91% of $\Xi$. It bounds
  a *difference* of two nearly equal second-order terms by their *sum*. Theorem 2 keeps the term
  signed, so the arms cancel, and its radius is a median 16 times larger.
- **Corollary A′ loses on the tail.** $\Xi_{\rm diff}$ is a median 0.26 of $\Xi$. But the T10 tails
  of the two arms do not cancel: $r_{\max}(E_0+E_1)$ alone is 39% of $\Xi_{\rm diff}$.
- **The certificate itself loses.** $r_{\rm cert}/r_{\rm true}$ has median 0.066 ($n=2$) and 0.052
  ($n=3$). T11 with T10 intervals stops certifying long before the true advantage ends, because
  T10's absolute-value tail grows like $r^3$ and is charged to both arms.
- **The structural reading costs little.** Where $M_\lambda>\varepsilon$, using T6's lower bound
  $f_J(h)\|u_1-u_0\|_F(M_\lambda-\varepsilon)$ in place of $\Delta\dot c$ gives a median 0.80 of the
  Theorem 2 radius.

**Reading.** Theorem 2's radius is a fifth of the radius at which the certificate itself stops
working. It is about 1–2% of the radius at which the true advantage ends. The theorem is valid
and quantitatively meaningful relative to the certificate it predicts. Most of the remaining
distance to the true advantage is lost inside T11 with T10 intervals, not in the a priori step.

### Continuous plant family (Theorem P, Proposition E)

Scratch check, script not in the repository. One scalar parameter $\theta\in[-1,1]$ with a
Beta(3,3) density, $A(\theta)$ and $B(\theta)$ affine, $n=2$, Gaussian resets with either fixed
$\Sigma$ or $\Sigma(\theta)$.

**Proposition E** (20 families). Ray slicing is the formula Theorem 1 uses.

| Comparison | Median error | Max error |
|---|---|---|
| Ray slicing vs a finite difference of true coverage | $10^{-10}$ | $6\cdot10^{-10}$ |
| Kernel Monte Carlo (8M joint samples, uses neither slicing) vs ray: $f_J$, $\bar g_h$ | 0.17%, 0.16% | 0.6%, 1.7% |
| Edge slicing (512 directions × 500 radii) vs ray: $f_J$, $\bar g_h$ | 0.37%, 0.56% | 5.1%, 2.6% |

- **The edge-slicing errors are quadrature, not the formula.** Where $J$ is nearly flat in
  $\theta$, the edge parameter sweeps the whole range over a tiny interval of radii, so the
  integrand is a spike. The worst family's error falls from 17% to 0.02% when the radial grid goes
  from 2,000 to 20,000 points.
- **A direct proof for one parameter.** Along each direction, the substitution $s=\bar r(\theta)$
  maps the edge integrand exactly onto the ray integrand. This gives a second proof of
  Proposition E for $p=1$.
- **Insensitive plants dominate the edge.** The decile of edge points with the smallest
  $\lvert\partial_\theta J\rvert$ carries a median 28% (max 40%) of the weight in $f_J$ and
  $\bar g_h$, about three times its mass share.

**Theorem P** (120 families, $\theta$ integrated with 64 Gauss–Legendre nodes):

- no violations of Corollaries A, A′, B or Theorem 2; minimum slack $3\cdot10^{-9}$ for A and
  $7.5\cdot10^{-13}$ for Theorem 2;
- $\Delta\dot c>0$ in 86 families;
- median $r_\star/r_{\rm cert}$ is 0.008 for A, 0.031 for A′ and **0.25** (IQR 0.19–0.32) for
  Theorem 2;
- fixed and $\theta$-dependent $\Sigma$ behave alike.

## 7. The unit circle and equally spaced grids

The studies use uniform resets on the unit circle, where there is no radial variable. The
[circle companion](2026-11-20-explicit-radius-circle.md) proves the analogue, **Theorem C**, from
the explicit arcsine coverage $\Psi$ of a $2\times2$ form.

**Statement.** Fix $\eta\in(0,1)$. Let $\gamma_\theta$ be the distance from $h$ to the eigenvalues
of $P_H(K,\theta)$. Suppose $r_{\max}$ keeps every T10 perturbation within $\eta\gamma_\theta$ in
operator norm. Then for $0<r\le r_{\max}$,

$$
C(K-ru_1)-C(K-ru_0)\ \ge\ \underline C_1-\overline C_0\ \ge\ r(\dot c_1-\dot c_0)-r^2\,\Xi_{\rm circ},
$$

with $\Xi_{\rm circ}$ explicit. Its main term is a Hessian bound for $\Psi$,
$\|D^2\Psi\|\le\Lambda/(\pi(AB)^{3/2})$, multiplied by the size of the turn.

**Proof ingredients.**

- *Weyl's inequality* keeps each plant's eigenvalues on their side of $h$.
- *A sharp Hessian lemma.* The constant 2 follows from $(u-1)^2(u^2-3)\le0$.
- *Expanding the difference of the two arms' remainders,* not each arm separately. This makes
  $\Xi_{\rm circ}$ scale with the turn, as $\dot c_1-\dot c_0$ does. On random families it raised
  the median $r_\star/r_{\rm true}$ from 0.001 to 0.10.

The same argument bounds the remainder from both sides, which proves T14 on the circle.

**The gap cannot be avoided.** Near $h=\ell_\pm$, circle coverage is only $\tfrac12$-Hölder in the
gain. So no $r^2$ remainder can hold uniformly as a gap closes, and one near-critical plant limits
the radius for the whole family. This is the circle form of the [Regular] caveat. The Euclidean
case has no such gap, because homogeneity spreads each threshold over a range of radii.

**Grids (Corollary G).** On $N$ equally spaced directions, each certificate set is two antipodal
arcs. Each grid fraction is therefore within $2/N$ of $\Psi$, and the grid certificate passes for
steps in a window $(r_{\rm lo},r_{\rm hi})$:

- $r_{\rm lo}\approx4/(N\Delta\dot c)$: the step must beat the grid resolution;
- $r_{\rm hi}\approx\Delta\dot c/\Xi_{\rm circ}$: curvature must not eat the gain.

The window is nonempty only when $N>16\,\Xi_{\rm circ}/\Delta\dot c^2$.

**Numerics** (200 random families, 2D, 3–8 plants):

- no violations of any bound;
- $\Delta\dot c>0$ in 176 families;
- median $r_\star/r_{\rm true}=0.10$, quartiles 0.044–0.17.

At $N=256$ the grid corollary is **vacuous**: the median guaranteed gain is $2.7\cdot10^{-5}$,
against $4/N=0.0156$.

**Archives** (60 Figure 1(c) families, first round):

- $r_\star$ is a median 0.13 of the shorter actual step;
- it covers that step in **1 of 54** families;
- the gap condition alone limits it to a median 0.17 of the step.

A follow-up evaluated the bound at the actual unequal step pairs, with near-critical plants handled
by a monotone bound and an optional third-order term. It is positive in **0 of 57** families,
against 21 for the actual T11 certificate and 35 true wins. The archived steps move eigenvalues by
a median two-thirds of their gap to $h$, so they are not local. Details are in the circle
companion's follow-up section.

So Theorem C is valid, but on the archives it is about seven times too short to certify the steps
actually taken. For the studies' fixed-radius grid, the theorem is a structural statement, not a
practical certificate. [Radial] (§4) removes both the gap and the $4/N$ loss. At the archived step
sizes, though, it still certifies nothing a priori, because those steps are too large for any
worst-case remainder (§4).
