# Explicit-radius theorem for uniform unit-circle resets

**20 November 2026.** This is the circle companion to the
[explicit-radius theorem](2026-11-20-explicit-radius-theorem.md), which treats Euclidean reset
densities. It uses the circle setting of `COV-POP` and the studies. Notation follows the
[theorem chain](2026-11-19-coverage-chain-theorems.md).

On the circle there is no radial variable, so the Euclidean note's homogeneity argument does not
apply. The proof uses the explicit arcsine coverage of a $2\times2$ form instead. The price is a
dependence on how far $h$ is from the eigenvalues of each $P_H(K,\theta)$.

**Status:** proved, and checked numerically. The scripts are scratch checks, not in the
repository.

## Setting

- $n=2$, finite plant family $\Theta$ with weights $\mu(\theta)$, and for every plant the uniform
  law on the unit circle. Coverage is $C(\widetilde K)=\sum_\theta\mu(\theta)\,\Psi(P_H(\widetilde K,\theta))$.
- **Circle coverage of a form.** For symmetric $M$ with eigenvalues $\ell_-(M)\le\ell_+(M)$, let
  $\Psi(M)$ be the fraction of the circle with $\hat x^\top M\hat x\le h$. Writing
  $M=\begin{pmatrix}a+c&s\\ s&a-c\end{pmatrix}$, $\rho=\sqrt{c^2+s^2}$, gives
  $\hat x(\alpha)^\top M\hat x(\alpha)=a+\rho\cos(2\alpha-\beta)$, so
  $$
  \Psi(M)=\tfrac1\pi\arccos\tfrac{a-h}{\rho}=\tfrac2\pi\arcsin\sqrt{\tfrac{h-\ell_-}{\ell_+-\ell_-}}
  \quad(\ell_-<h<\ell_+),
  $$
  with $\Psi=0$ if $h<\ell_-$ and $\Psi=1$ if $h\ge\ell_+$.
- **Equal moves** $v_i=r\,u_i$, $i=0$ uniform, $i=1$ targeted.
- **T10 matrices.** For $\Delta=-ru$ the T10 coefficients are homogeneous:
  $S_{H0}=P:=P_H(K,\theta)$, $S_{H1}(-ru)=-r\,S_1(u)$, $S_{H2}(-ru)=r^2S_2(u)$, and the tail
  $D(-ru)\succeq0$. Set
  $$
  \mathcal U_1(r)=P-rS_1(u_1)+r^2S_2(u_1)+D(-ru_1),\qquad
  \mathcal L_0(r)=P-rS_1(u_0)+r^2S_2(u_0)-D(-ru_0),
  $$
  $$
  \underline C_1(r)=\sum_\theta\mu(\theta)\Psi(\mathcal U_1(r)),\qquad
  \overline C_0(r)=\sum_\theta\mu(\theta)\Psi(\mathcal L_0(r)).
  $$
  By T10, $\hat x^\top\mathcal L_0(r)\hat x\le J_{H,K-ru_0}(\theta,\hat x)$ and
  $J_{H,K-ru_1}(\theta,\hat x)\le\hat x^\top\mathcal U_1(r)\hat x$ for every $\hat x$, so T11 gives
  $C(K-ru_1)\ge\underline C_1(r)$ and $C(K-ru_0)\le\overline C_0(r)$.
- **Parent data per plant.** Eigenvalues $\ell_\pm$, unit eigenvectors $v_\pm$, gap
  $\gamma_\theta=\min|\ell_\pm-h|>0$ ([Regular]: $h$ is not an eigenvalue). Interior plants
  $I=\{\theta:\ell_-<h<\ell_+\}$; for them $A_\theta=h-\ell_-$, $B_\theta=\ell_+-h$,
  $\Lambda_\theta=A_\theta+B_\theta$, $y_\theta=A_\theta/\Lambda_\theta$,
  $f_\theta=1/(\pi\sqrt{A_\theta B_\theta})$.
- **Directional derivative.** For $\theta\in I$ and symmetric $E$,
  $D\Psi(P)[E]=-f_\theta\big[(1-y_\theta)\,v_-^\top Ev_-+y_\theta\,v_+^\top Ev_+\big]$
  (Hellmann–Feynman with $\partial\Psi/\partial\ell_-=-f(1-y)$, $\partial\Psi/\partial\ell_+=-fy$);
  $D\Psi(P)=0$ for $\theta\notin I$.
- **Rates.** $\dot c_i=\sum_\theta\mu(\theta)\,D\Psi(P)[-S_1(u_i)]$. Since
  $v_\pm^\top S_1(u)v_\pm=\langle g_{(\theta,v_\pm)},u\rangle_F$, this is
  $\sum_\theta\mu(\theta)f_\theta\langle\bar g_{h,\theta},u_i\rangle_F$, T5 special case 2.
- **Norms.** $\|\cdot\|_2$ operator norm; $|||E|||=\|E\|_F/\sqrt2$, the Euclidean norm of
  $(\delta a,\delta c,\delta s)$. For symmetric $2\times2$ matrices $|||E|||\le\|E\|_2\le\sqrt2|||E|||$.
- **Tail constant.** For $r\le r_{\max}$, $\|D(-ru_i)\|_2\le r^3c_{D,i}$ with the computable
  $$
  c_{D,i}=\sum_{j=0}^{H-1}\big(\|G\|_2+r_{\max}\|Bu_i\|_2\big)^{2(H-1-j)}
  \big(\|\hat V_{j3}(u_i)\|_2+r_{\max}\|\hat V_{j4}(u_i)\|_2\big),
  $$
  where $\hat V_{j3},\hat V_{j4}$ are T10's degree-3 and degree-4 terms evaluated at $\Delta=u_i$.
  Proof: unroll $D_{j+1}=G_1^\top D_jG_1+|V_{j3}|+|V_{j4}|$ in norm, with
  $\|G_1\|_2\le\|G\|_2+r\|Bu\|_2$ and homogeneity $V_{j3}(-ru)=-r^3\hat V_{j3}(u)$,
  $V_{j4}(-ru)=r^4\hat V_{j4}(u)$. (All per plant.)

## Theorem C (circle explicit radius)

Fix $\eta\in(0,1)$. Let $r_{\max}>0$ satisfy, for every plant $\theta$ and $i\in\{0,1\}$,

$$
\textbf{(R)}\qquad r_{\max}\big(\|S_1(u_i)\|_2+r_{\max}\|S_2(u_i)\|_2+r_{\max}^2c_{D,i}\big)\le\eta\,\gamma_\theta .
$$

For $\theta\in I$ define

$$
\bar H_\theta=\frac{\Lambda_\theta-2\eta\gamma_\theta}{\pi\big((A_\theta-\eta\gamma_\theta)(B_\theta-\eta\gamma_\theta)\big)^{3/2}},\qquad
\kappa_\theta=D\Psi(P)\big[S_2(u_1)-S_2(u_0)\big],
$$
$$
\sigma_\theta=\max_i\big(|||S_1(u_i)|||+r_{\max}|||S_2(u_i)|||+r_{\max}^2c_{D,i}\big),
$$
$$
\tau_\theta=|||S_1(u_1-u_0)|||+r_{\max}|||S_2(u_1)-S_2(u_0)|||+r_{\max}^2(c_{D,0}+c_{D,1}),
$$
$$
\boxed{\ \Xi_{\rm circ}=\sum_{\theta\in I}\mu(\theta)\Big[-\kappa_\theta+f_\theta\,r_{\max}(c_{D,0}+c_{D,1})+\bar H_\theta\,\sigma_\theta\,\tau_\theta\Big].\ }
$$

Then for every $0<r\le r_{\max}$,

$$
C(K-ru_1)-C(K-ru_0)\ \ge\ \underline C_1(r)-\overline C_0(r)\ \ge\ r\,(\dot c_1-\dot c_0)-r^2\,\Xi_{\rm circ}.
$$

**Consequence.** If $\dot c_1>\dot c_0$, the certificate passes, and targeting's actual coverage
strictly exceeds uniform's, for every $0<r<r_\star$, where
$r_\star=\min\{r_{\max},(\dot c_1-\dot c_0)/\Xi_{\rm circ}\}$ if $\Xi_{\rm circ}>0$, and
$r_\star=r_{\max}$ (closed at $r_{\max}$) otherwise. Since every $\eta$ gives a valid statement, one
may take the best $r_\star$ over finitely many $\eta$.

**Parent version.** With $\kappa'_\theta=D\Psi(P)[S_2(u_1)]$ and
$\sigma_{1,\theta}=|||S_1(u_1)|||+r_{\max}|||S_2(u_1)|||+r_{\max}^2c_{D,1}$,
$$
\Xi'_{\rm circ}=\sum_{\theta\in I}\mu(\theta)\Big[-\kappa'_\theta+f_\theta r_{\max}c_{D,1}+\tfrac12\bar H_\theta\sigma_{1,\theta}^2\Big],
\qquad
C(K-ru_1)-C(K)\ge\underline C_1(r)-C(K)\ge r\,\dot c_1-r^2\,\Xi'_{\rm circ}.
$$
So $\dot c_1>\max\{\dot c_0,0\}$ gives a certified joint win for
$r<\min\{r_{\max},(\dot c_1-\dot c_0)/\Xi_{\rm circ},\dot c_1/\Xi'_{\rm circ}\}$.

**Structural corollary (with T6).** Under [Band≈Threshold] for the circle law,
$\dot c_1-\dot c_0\ge f_J(h)\|u_1-u_0\|_F(M_\lambda-\varepsilon)$ with $f_J(h)=\sum_{\theta\in I}\mu(\theta)f_\theta$.
Hence $M_\lambda>\varepsilon$ implies the certificate passes for all
$r<\min\{r_{\max},\,f_J(h)\|u_1-u_0\|_F(M_\lambda-\varepsilon)/\Xi_{\rm circ}\}$. Every input is
computed at $K$ from the model; nothing after the step is used.

## Proof

**Step 1: eigenvalues stay on their side of $h$.** Write $E_1=\mathcal U_1(r)-P$ and
$E_0=\mathcal L_0(r)-P$. For $r\le r_{\max}$, $\|E_i\|_2\le r(\|S_1(u_i)\|_2+r\|S_2(u_i)\|_2+r^2c_{D,i})\le\eta\gamma_\theta$
by (R), since the left side increases in $r$. By Weyl's inequality every $P+F$ with
$\|F\|_2\le\eta\gamma_\theta$ has $|\ell_\pm(P+F)-\ell_\pm(P)|\le\eta\gamma_\theta<\gamma_\theta$.

- For $\theta\notin I$, $h$ stays strictly outside $[\ell_-,\ell_+]$ on that ball, so $\Psi$ is
  constant there. The plant contributes $0$ to $\underline C_1-\overline C_0$ and to $\dot c_i$.
- For $\theta\in I$, $A(P+F)\ge A_\theta-\eta\gamma_\theta>0$ and $B(P+F)\ge B_\theta-\eta\gamma_\theta>0$, so
  $\Psi$ is smooth on the ball.

**Step 2: a Hessian bound (Lemma H).** In coordinates $(a,c,s)$, which are Euclidean for
$|||\cdot|||$, put $m=a-h$, $W=\rho^2-m^2=AB$, $t=m/\rho\in(-1,1)$ and $n=(c,s)/\rho$. Direct
differentiation of $\psi(a,\rho)=\frac1\pi\arccos(m/\rho)$ and $\rho=\|(c,s)\|$ shows that the
Hessian of $\Psi$ in the orthonormal basis $\{e_a,n,n_\perp\}$ is block diagonal:
$$
\frac{\rho}{\pi W^{3/2}}\left[\begin{pmatrix}-t&1\\1&-t(2-t^2)\end{pmatrix}\ \oplus\ \big(t(1-t^2)\big)\right].
$$
(The entries are $\psi_{aa}=-m/(\pi W^{3/2})$, $\psi_{a\rho}=\rho/(\pi W^{3/2})$,
$\psi_{\rho\rho}=-m(1+W/\rho^2)/(\pi W^{3/2})$ and the curvature term $\psi_\rho/\rho=mW/(\pi\rho^2W^{3/2})$;
checked against finite differences to relative error $3\times10^{-5}$.)

The $2\times2$ block has trace $T=-t(3-t^2)$ and determinant $-(1-t^2)^2$, so its spectral radius
is $\frac12\big(|T|+\sqrt{T^2+4(1-t^2)^2}\big)$. This is at most 2 if and only if, with $u=|t|$,
$(1-u^2)^2+2u(3-u^2)\le4$, i.e. $(u-1)^2(u^2-3)\le0$, which holds on $[0,1]$. Also
$|t(1-t^2)|\le2/(3\sqrt3)<2$. Hence
$$
\|D^2\Psi(M)\|\le\frac{2\rho}{\pi W^{3/2}}=\frac{\Lambda(M)}{\pi\big(A(M)B(M)\big)^{3/2}},
$$
in the operator norm induced by $|||\cdot|||$. The constant is attained as $|t|\to1$ (numerically,
max ratio 0.667 to the earlier constant $3/2$). Because $(A+B)/(AB)^{3/2}$ decreases in each of
$A$ and $B$, Step 1 gives $\|D^2\Psi(P+F)\|\le\bar H_\theta$ on the ball $\|F\|_2\le\eta\gamma_\theta$.

**Step 3: expand the difference, not each arm.** For $\theta\in I$ let
$R(E)=\Psi(P+E)-\Psi(P)-D\Psi(P)[E]$. With $F_s=E_0+s(E_1-E_0)$,
$$
R(E_1)-R(E_0)=\int_0^1\!\!\int_0^1D^2\Psi(P+\tau F_s)\big[F_s,\,E_1-E_0\big]\,d\tau\,ds .
$$
Every $\tau F_s$ lies in the ball, since $\|F_s\|_2\le\max_i\|E_i\|_2$. So
$$
|R(E_1)-R(E_0)|\le\bar H_\theta\,\max_i|||E_i|||\;|||E_1-E_0|||\le\bar H_\theta\,(r\sigma_\theta)(r\tau_\theta),
$$
using $E_1-E_0=-rS_1(u_1-u_0)+r^2(S_2(u_1)-S_2(u_0))+D(-ru_1)+D(-ru_0)$ ($S_1$ is linear),
$|||D|||\le\|D\|_2\le r^3c_D$, and monotonicity of $\sigma,\tau$ in $r$.

**Step 4: the linear part.**
$$
D\Psi(P)[E_1-E_0]=r(\dot c_{1,\theta}-\dot c_{0,\theta})+r^2\kappa_\theta+D\Psi(P)\big[D(-ru_1)+D(-ru_0)\big].
$$
The last term lies in $[-f_\theta\|D_1+D_0\|_2,\,0]$, because $D_i\succeq0$ and the weights
$(1-y),y\ge0$ sum to 1. It is therefore at least $-f_\theta r^3(c_{D,0}+c_{D,1})\ge-f_\theta r^2r_{\max}(c_{D,0}+c_{D,1})$.

**Step 5.** Add Steps 3 and 4, multiply by $\mu(\theta)$, sum over $I$ (plants outside $I$ give
zero by Step 1), and combine with T11. The parent version is the same with $E_0$ replaced by $0$ and
Taylor's remainder $|R(E_1)|\le\frac12\bar H_\theta|||E_1|||^2$. $\square$

**Remarks.**

- *Why expand the difference.* Bounding each arm's remainder separately costs
  $\bar H(\sigma_0^2+\sigma_1^2)$, which does not shrink with the turn, while
  $\dot c_1-\dot c_0\propto\|u_1-u_0\|_F$. Step 3 makes the remainder proportional to
  $\tau\approx|||S_1(u_1-u_0)|||$, so for small turns $\Xi$ (apart from the tail term, which is
  $O(r_{\max})$) also scales with the turn. In the numerics this raised the median
  $r_\star/r_{\rm true}$ from 0.001 to 0.10.
- *Quantitative T14 on the circle.* Steps 3–4 bound $|R(E_1)-R(E_0)|$ two-sidedly, so the same
  argument gives $\underline C_1-\overline C_0\le r(\dot c_1-\dot c_0)+r^2\big(\sum\mu|\kappa_\theta|+\sum\mu\bar H\sigma\tau\big)$.
  Together: $\underline C_1-\overline C_0=r(\dot c_1-\dot c_0)+O(r^2)$ with an explicit constant,
  a complete proof of T14 in this setting.
- *The gap is unavoidable.* $r_\star\le r_{\max}=O(\min_\theta\gamma_\theta)$, and $\bar H_\theta$ grows like
  $\gamma_\theta^{-3/2}\Lambda_\theta^{-1/2}$. Near $h=\ell_\pm$ the circle coverage is only
  $\tfrac12$-Hölder in the gain, so no $r^2$ remainder can hold uniformly as a gap closes. One
  plant with $h$ close to an eigenvalue limits the radius for the whole family. This is the
  circle form of the [Regular] caveat.

## Grid corollary

Let each plant's reference law be $N$ equally spaced directions, with any rotation offset (the
studies use $N=256$, offset 0). For any symmetric $M$ the set $\{\hat x^\top M\hat x\le h\}$ is the
whole circle, the empty set, or two antipodal closed arcs of length $\pi\Psi(M)$ each. A closed arc
of length $L$ contains $k$ grid points with $|k-NL/2\pi|\le1$, so the grid fraction differs from
$\Psi(M)$ by at most $2/N$. With $\underline C_1^N,\overline C_0^N$ the grid versions of the
certificate masses (T11 applied to the grid measure),
$$
\underline C_1^N-\overline C_0^N\ \ge\ \underline C_1-\overline C_0-\frac4N\ \ge\ r(\dot c_1-\dot c_0)-r^2\Xi_{\rm circ}-\frac4N .
$$
**Corollary G.** If $\dot c_1>\dot c_0$, $\Xi_{\rm circ}>0$ and $N>16\,\Xi_{\rm circ}/(\dot c_1-\dot c_0)^2$, the grid
certificate passes, and so $C^N(K-ru_1)>C^N(K-ru_0)$, for every $r\in(r_{\rm lo},r_{\rm hi})\cap(0,r_{\max}]$, where
$$
r_{\rm lo,hi}=\frac{(\dot c_1-\dot c_0)\mp\sqrt{(\dot c_1-\dot c_0)^2-16\,\Xi_{\rm circ}/N}}{2\,\Xi_{\rm circ}}.
$$
For large $N$, $r_{\rm lo}\approx4/(N(\dot c_1-\dot c_0))$ and $r_{\rm hi}\approx(\dot c_1-\dot c_0)/\Xi_{\rm circ}$. A step
must be long enough for the gain to beat the grid resolution and short enough for curvature not
to eat it. (If $\Xi_{\rm circ}\le0$ the window is $(4/(N(\dot c_1-\dot c_0)),r_{\max}]$.) The $4/N$
is worst case; it does not improve for the difference of two nearby sets, because each of the four
arc endpoints can still gain or lose one grid point.

## Numerical check

Scratch check (script not in the repository; seed 20261120). An earlier version that bounded each
arm's remainder separately is reported for comparison.

**Setup.** 200 random families. $n=2$, $m\in\{1,2\}$, $H\in\{4,5,6\}$, 3–8 plants. Plants are
perturbations of a random nominal plant whose spectral radius is 0.9–1.15; $K$ is the nominal LQR
gain; $Q=I$, $R\in\{0.1I,I\}$. Training uses 64 directions per plant (half-step offset from the
reference grid); $h$ is a random 30–70% quantile of training costs; the band is
$|J-h|\le0.1h$; $\lambda=0.5$; $u_i=m_i/\|m_i\|_F$ as in the studies. Each family is scanned over
260 values of $r$ from $10^{-4}r_{\max}$ to $10^4r_{\max}$ with exact $\Psi$, and for
$\eta\in\{0.2,0.35,0.5,0.7,0.9\}$.

| Check | Result |
|---|---|
| Theorem C inequality, all $\eta$, all $r\le r_{\max}$ | 0 violations; smallest slack $2.5\times10^{-14}$ |
| Parent version | 0 violations |
| Grid inequality with $4/N$, $N=256$ | 0 violations |
| Tail bound $\|D(-ru)\|_2\le r^3c_D$ | 0 violations |
| Lemma H remainder-difference bound (20,000 random $P,E_0,E_1$) | worst ratio 0.80 |
| Hellmann–Feynman $\dot c_i$ vs finite differences | agree (max rel. error $2\times10^{-7}$ in run 1; 0.016 in run 2, one family with a near-critical plant) |

**Conservatism.** $\dot c_1>\dot c_0$ in 176 of 200 families. In one, the certificate never
failed in the scan. In the other 175, compare $r_\star$ with $r_{\rm true}$, the first scanned
$r$ at which $\underline C_1-\overline C_0\le0$:

- $r_\star/r_{\rm true}$: median 0.10, quartiles 0.044–0.17, range $5\times10^{-4}$–0.46.
  Bounding each arm separately (run 1) gave a median of 0.001.
- $r_\star=r_{\max}$ (the gap binds) in 46 of 176; $\eta=0.2$ is best in 120.
- $\Xi_{\rm circ}$ is dominated by the Hessian term (median share 85%), then the tail (8%), then
  $-\kappa$ (4%).
- The median smallest relative gap $\min_\theta\gamma_\theta/h$ is 0.064.

**Grid corollary at $N=256$: vacuous on these families.** The largest guaranteed continuous
advantage $\max_{r\le r_\star}(r\Delta\dot c-r^2\Xi)$ has median $2.7\times10^{-5}$ (maximum
$3.0\times10^{-3}$), against $4/N=0.0156$. The $N$ needed for a nonempty window has median
$1.4\times10^5$ (minimum 1,344). So Theorem C proves the claim for the circle law, but at the
studies' grid resolution its guaranteed gain is far below the grid error.

## Gaps and assumptions not removed

- **Equal step lengths** ($v_i=ru_i$). Unequal lengths need $\langle\cdot,v_1-v_0\rangle$ in place of
  $r(u_1-u_0)$; the same proof works with $E_i$ built from $v_i$, but $\Delta\dot c$ then mixes
  length and direction.
- **The minimum gap controls everything.** One near-critical plant shrinks $r_{\max}$ and inflates
  $\bar H$. A plant-splitting variant (Hölder bound for near-critical plants) would give a window
  rather than an $r^2$ law; not done.
- **The Hessian bound is worst case over directions.** The 10× gap to $r_{\rm true}$ is mostly the
  Hessian term. Using the exact second-order coefficient $\tfrac12(D^2\Psi[S_1u_1]-D^2\Psi[S_1u_0])$
  with a third-derivative remainder would make the $r^2$ term exact; not done.
- **Grid transfer is worst case.** It is valid, but at $N=256$ it is not useful.
- **Archived families.** See the next section: about 7 times too short for the steps taken.

## Archived Figure 1(c) families

Scratch check, script not in the repository.

The first 15 selected families of each type in `artifacts/linear-crossed-study-v1` (60 in all),
first round. $u_i$ is the arm's archived unit move direction, and $r_i$ is its archived step length.
The theorem is evaluated for the continuous uniform circle law per plant, with plant weights from
the reference weights.

- Zero moves: 3 pairs, excluded. $\dot c_1>\dot c_0$ in 54 of the remaining 57.
- $r_\star/\min(r_0,r_1)$: median 0.13 (quartiles 0.06–0.19, maximum 1.26). By type, the medians are
  0.08 same-shape, 0.10 general, 0.10 rotated, 0.19 mirrored.
- The radius covers the shorter actual step in **1 of 54** families.
- The gap condition alone ($r_{\max}$) is already 0.17 of the shorter step (median). The median
  smallest relative gap is $0.18h$.

So on the archives, Theorem C is valid but about 7 times too short to cover the steps actually
taken. Even at matched length, it would need a sharper second-order term and a gentler gap
condition. (This compares with the shorter of two unequal archived steps; the theorem itself is for
equal steps.)

## Follow-up: plant splitting, unequal steps and a third-order term

This follow-up (scratch check, script not in the repository) tried to make the circle bound apply
at the archived steps. It added three ingredients, all computed from model data at $K$ only.

- **Unequal lengths and an adaptive ball.** Theorem C at the actual pair $(r_0,r_1)$, with the
  ball radius set to the actual operator-norm bound $\rho_b=\max_ie_i$ in place of
  $\eta\gamma_\theta$, where $e_i=r_i\|S_1u_i\|_2+r_i^2\|S_2u_i\|_2+r_i^3c_{D,i}$.
- **Plant splitting.** Plants whose ball reaches an eigenvalue use a monotone bound instead of
  Taylor. If $M\preceq M'$, the acceptable set shrinks, so $\Psi(M')\le\Psi(M)$. With
  $-e_iI\preceq E_i\preceq e_iI$ this gives
  $\Psi(P+E_1)\ge\Psi_{\rm eig}(\ell_-+e_1,\ell_++e_1)$ and
  $\Psi(P+E_0)\le\Psi_{\rm eig}(\ell_--e_0,\ell_+-e_0)$. Clipping is automatic, because $\Psi$
  depends only on the eigenvalues. Each plant takes the larger of the two valid bounds.
- **A third-order term.** Exact signed second order, with the proven remainder
  $\lvert g'''\rvert\le\tfrac{39}{2\pi}\,\Lambda^2(AB)^{-5/2}|||E|||^3$ along interior segments.
  Proof: bound the first three derivatives of $m/\rho$ by $(2,5,24)\,\epsilon^k/\rho^k$, then apply
  Faà di Bruno. It is valid but loose: the worst observed ratio is 0.107.

**Archives** (57 nonzero pairs, first round):

| Bound | Families with a positive bound |
|---|---|
| A priori, with or without the third-order term | **0** |
| Oracle with zero second-order penalty | 7 |
| Third-order term plus a semi-monotone fallback that keeps the known linear and quadratic parts | 11 |
| Actual T11 certificate | 21 |
| True coverage difference | 35 |

No bound exceeded the certificate.

**Why the archived steps are out of reach.** They are not local. An actual step moves an
eigenvalue by a median 0.67 of its gap to $h$, and by more than the gap in 25% of interior
plant-arm pairs. Only 45% of interior plants admit any Taylor bound. The monotone fallback for the
rest costs about $-0.36$ per family, against first-order gains of order $10^{-2}$.

**Random families** (100, equal steps), median $r_\star/r_{\rm cert}$:

- Theorem C: 0.127;
- plant split with the adaptive ball: 0.212;
- third-order version: 0.089, worse because its constant is loose and its remainder does not
  scale with the turn.
