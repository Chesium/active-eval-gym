# Can the one-step contraction model be extended to horizon $H>1$?

**27 November 2026.** This note checks whether the standalone note
[`one_step_contraction.tex`](../Evaluation_Guided_Domain_Randomization/one_step_contraction.tex),
whose body is [`08_one_step_contraction.tex`](../Evaluation_Guided_Domain_Randomization/Report_Sections/08_one_step_contraction.tex),
still works when acceptance looks $H>1$ steps ahead. It lists what would have to change. No `.tex` file
has been edited. Background: the general Stage 3 chain in
[`05b_stage3_boundary_targeting.tex`](../Evaluation_Guided_Domain_Randomization/Report_Sections/05b_stage3_boundary_targeting.tex),
the [explicit-radius note](2026-11-20-explicit-radius-theorem.md), the [stride-$k$ certificates](2026-11-04-hinge-loss-and-multistep-certificates.md#3-replace-one-step-decrease-by-decrease-over-stride-k)
and the [toy family's finite-horizon pitfall](2026-11-19-analytic-toy-family.md#28-pitfalls).

## Short answer

**Yes, mostly.** Three of the four claims carry over, one of them only after a replacement lemma.
The stability claim needs real rewriting. Below, "claim $k$" is item $k$ of the list at the start of `08`.

| Claim in `08` | At $H>1$ | What changes |
|---|---|---|
| 2. Coverage ascent is reweighted training, with $\omega(p)=(1-p)\ln^2(1-p)$ (Thm `onestep_gradient`) | **Holds verbatim** | $G_\theta\hat x\hat x^\top$ becomes a sum of costate–state outer products along the trajectory. "Least squares" becomes "the $H$-step cost". The weight, its peak at $p=1-e^{-2}$ and steepest ascent are unchanged. |
| 4. Targeting beats uniform below an explicit radius (Thm `onestep_radius`, Cor `onestep_targeting`) | **Holds, with new constants** | The proof is unchanged. $L(s)$ becomes $L_H(s)$, which is explicit. The universal-constant radius shrinks exponentially in $H$. Per-direction constants computed at $K$ keep it at 0.5–4% of the true radius at every $H\le20$ tested, close to the 3% seen at $H=1$. |
| 3. Exact quadratic step, curvature at most 2 (Lemma `onestep_step`) | **False for $H\ge2$** | Replace it with a derivative-bound lemma. The step is a polynomial of degree $2H$ whose curvature can be negative. |
| 1. Stability meaning (Prop `onestep_stability`) | **Needs restating** | The equivalence survives with the $H$-step cost matrix in place of $G^\top G$. It no longer says "$\gamma$-contraction with the common Lyapunov function $\|x\|^2$". What it implies depends on which $H$-step cost is chosen (§3.2). |

Two further points:

- **A definitional fix is needed at any $H$.** Read literally, the one-step cost is not the $H=1$ case of
  Definition `stage2_performance` (§2).
- **Nothing gets better on the open problems.** The Rayleigh radius is still what makes coverage smooth. The
  fixed-radius circle used by the recorded studies stays open. The claims still cover one update with equal
  step lengths, and nothing transfers to PPO.

**Recommendation.** Extend the note to general $H$, using the cumulative cost
$\sum_{t=1}^H\|x_t\|^2$. Keep $H=1$ as the special case in which the stability proposition reads exactly
"one-step contraction". The proofs stay short. The cost of the extension is that "acceptance = contraction"
becomes "acceptance = an $H$-step energy budget".

---

## 1. Where $H=1$ is actually used

Remark `onestep_price` says Lemma `onestep_step` and Theorem `onestep_radius` are where $H=1$ is used.
That list is incomplete:

| Result | Uses $H=1$? | How |
|---|---|---|
| Lemma `onestep_closed` (closed form, $C^\infty$) | No | Uses only that the cost is a quadratic form in $x$, so homogeneous of degree 2 |
| Prop `onestep_stability` (i), (ii) | No | (ii) needs the extreme eigenvalues of the cost matrix |
| Prop `onestep_stability` (iii) | **Yes** | (b)$\Leftrightarrow$(c) and the stability conclusion read $\|G\|_2\le\gamma$ as a one-step contraction |
| Thm `onestep_gradient` | No | Only homogeneity and the Rayleigh law. This is the Rayleigh case of the ray form of Thm `stage3_edge` |
| Lemma `onestep_step` | **Yes** | The exact quadratic, and $0\le k\le1$ |
| Thm `onestep_radius` | **Yes, through constants** | $\lvert Q'\rvert\le2(g_{\max}+t)$ and $0\le Q''\le2$. The global bounds on $\pi'$ and $\pi''$ do not depend on $H$ |
| Cor `onestep_targeting` | No | First-order algebra plus the radius theorem |

The simplification that matters most in `08` is the **Rayleigh radius**, not $H=1$. It gives $\pi$ global
derivative bounds. That is why `08` needs no threshold annulus, no admissibility condition
(eq. `stage3_admissible`) and no model-based cost intervals. All of this survives at any $H$.

## 2. The definitional change: which $H$-step cost?

**The current mismatch.** Definition `onestep` says the acceptance rule is "the threshold rule $J\le h$
for the one-step cost $J=\|x_1\|_2^2$, that is, horizon $H=1$, terminal weight $I$, $R=0$". But
Definition `stage2_performance` defines
$P_H=\sum_{t=0}^{H-1}(G^t)^\top W_KG^t$. That sum has **no terminal term** and **does include $t=0$**. At
$H=1$ it gives $P_1=W_K=Q+K^\top RK$, which does not depend on the plant. With $R=0$ it does not depend on
$K$ either. The [comment-resolving plan](Midterm-Comments-David/comment-resolving-plan.md) records the same
degeneracy. `08` therefore silently uses a terminal-weight extension with $Q=0$, and the text should say
so.

**A family that contains both.** Add a terminal weight $Q_f$:
$$
P_H^{Q_f}(K,\theta)=\sum_{t=0}^{H-1}(G^t)^\top W_KG^t+(G^H)^\top Q_fG^H .
$$
With $H=1$, $Q=0$, $R=0$ and $Q_f=I$, this is `08`. With $B=I$, $R=0$ and unit radius, write
$$
q_\theta(\hat x;K)=\sum_{t=1}^{H}w_t\,\|G_\theta^t\hat x\|_2^2,\qquad
p_\theta(\hat x)=\pi\big(q_\theta(\hat x)\big)=1-e^{-c/q_\theta(\hat x)} .
$$
There are two natural variants. Both reduce to `08` at $H=1$.

- **`cum`**, $w_t=1$ for $t=1,\dots,H$: the stage cost summed over the trajectory. This is $P_H^{Q_f}$ with
  $Q=Q_f=I$ and $R=0$, minus the $t=0$ term; equivalently, Definition `stage2_performance` at horizon $H+1$
  minus its $t=0$ term. Keeping that term only adds
  $\hat x^\top Q\hat x$ to $q$. The term does not depend on $K$, but it caps coverage at $1-e^{-c}$ when
  $Q=I$.
- **`term`**, $w_H=1$ and all other weights zero: contraction into the target ball after $H$ steps. This is
  the stride-$H$ criterion of the [2026-11-04 note](2026-11-04-hinge-loss-and-multistep-certificates.md).

**Recommendation: `cum`.** It is the $J_{H,K}$ used in Definition `stage2_performance`, in the Stage 3 E1
example ($H=6$) and in the linear studies ($H=10$). `term` is useful as a contrast in §3.2.

**Fix the threshold scaling before running anything.** For `cum` at fixed $h$, coverage decreases with
$H$. Comparisons across horizons need a declared rule, for example $h=H\rho^2$ (an average-energy budget).
Another option is to pick $c$ for a target coverage at each $H$, as in the checks of §4.

## 3. Claim by claim

### 3.1 Closed form (Lemma `onestep_closed`): unchanged

$p_\theta(\hat x)=\pi(q_\theta(\hat x))$, and $C(K)=\sum_\theta\mu_\theta\mathbb E_\nu[p_\theta]$.
Here $q$ is a polynomial of degree $2H$ in $K$, so $C$ is still $C^\infty$, and coverage is still a
closed form once $P_H$ is known.

### 3.2 Stability meaning (Prop `onestep_stability`): restate

Let $\widetilde P_\theta=\sum_{t=1}^Hw_t(G_\theta^t)^\top G_\theta^t$, so that
$q_\theta(\hat x)=\hat x^\top\widetilde P_\theta\hat x$.

- **(i) is unchanged:** $p$ strictly decreases in $q$.
- **(ii) becomes** $\sum_\theta\mu_\theta\pi(\lambda_{\max}(\widetilde P_\theta))\le C(K)\le\sum_\theta\mu_\theta\pi(\lambda_{\min}(\widetilde P_\theta))$.
  Coverage now lies between the worst- and best-case **$H$-step energy gains**. Here
  $\lambda_{\max}(\widetilde P_\theta)^{1/2}$ is the $\ell_2$ gain from $x_0$ to the trajectory
  $(x_1,\dots,x_H)$ for `cum`, and to $x_H$ for `term`. At $H=1$ these are the singular values of $G$, as before.
- **(iii) The equivalence survives:**
  (a) $p_\theta(\hat x)\ge\pi(\gamma^2)$ for every unit $\hat x$
  $\Leftrightarrow$ (b) $\lambda_{\max}(\widetilde P_\theta)\le\gamma^2$
  $\Leftrightarrow$ (c) $\sum_tw_t\|x_t\|^2\le\gamma^2\|x_0\|^2$ for all $x_0$.
  **What it implies about stability depends on the variant:**

| Variant and level | Implied stability | Certificate |
|---|---|---|
| `term`, $\gamma<1$ | $\|G^H\|_2\le\gamma$, so $\rho(G)\le\gamma^{1/H}$ and $\|x_t\|\le\max_{j<H}\|G^j\|_2\,\gamma^{\lfloor t/H\rfloor}\|x_0\|$ | $\|x\|^2$ is a **common stride-$H$** certificate. The common one-step certificate is lost. Each plant has its own one-step Lyapunov function $V_\theta(x)=\sum_{j<H}\|G_\theta^jx\|^2$, since $G^\top V_\theta G-V_\theta=(G^H)^\top G^H-I\preceq(\gamma^2-1)I$ |
| `cum`, $\gamma<1$ | $\|G\|_2^2\le\lambda_{\max}(\widetilde P)\le\gamma^2$: a one-step $\gamma$-contraction **plus** a transient budget | $\|x\|^2$ is still common. (b) is now strictly stronger than contraction, because a $\gamma$-contraction only guarantees $\lambda_{\max}(\widetilde P)\le\gamma^2(1-\gamma^{2H})/(1-\gamma^2)$ |
| `cum`, $1\le\gamma^2<H$ | Schur stability. A mode with $\lvert\lambda\rvert\ge1$ and eigenvector $v$ would give $v^*\widetilde Pv\ge H\|v\|^2$ | **None implied.** Proving stability needs a separate Lyapunov solve |
| `cum`, $\gamma^2\ge H$ | Nothing. A finite horizon cannot tell a marginally unstable loop from a stable one | The toy note's "require $h<Hq$" is the scalar case |

**Contrast at $H=2$.** The [2026-11-04 switching pair](2026-11-04-hinge-loss-and-multistep-certificates.md#32-a-stable-family-with-no-common-one-step-certificate)
$G_1=\begin{pmatrix}0&2\\1/4&0\end{pmatrix}$ has $\|G_1\|_2=2$ and $G_1^2=I/2$. The three costs judge it
differently:

- At $H=1$, direction $e_2$ has gain 2, so the plant looks non-contractive.
- `term` at $H=2$ gives $q\equiv1/4$, so every direction is accepted at level $\gamma=1/2$.
- `cum` at $H=2$ gives $\widetilde P=\mathrm{diag}(5/16,\,17/4)$, so it still sees the factor-2 transient.

**What changes in the narrative.** At $H=1$, "acceptance in every direction" and "$\gamma$-contraction with
common $V=\|x\|^2$" were the same statement. At $H>1$, the clean statement is an $H$-step energy budget.
The common-certificate reading survives only for `cum` with $\gamma<1$, and only as a consequence. Partial
coverage says nothing about stability at any $H$, as before.

### 3.3 Coverage gradient (Thm `onestep_gradient`): holds verbatim

The proof uses only $p=\pi(q)$ and the chain rule:
$\nabla_Kp=\pi'(q)\nabla_Kq=-(\omega(p)/c)\nabla_Kq$. With $B=I$ and $R=0$, run the adjoint
(backpropagation-through-time) recursion:
$$
x_t=G^t\hat x,\qquad m_{H+1}=0,\quad m_t=w_tx_t+G^\top m_{t+1},\qquad
\nabla_Kq_\theta(\hat x)=-2\sum_{t=0}^{H-1}m_{t+1}x_t^\top=:-2M_\theta(\hat x).
$$
Then
$$
\nabla_KC(K)=\frac2c\sum_\theta\mu_\theta\,\mathbb E_\nu\big[\omega(p_\theta(\hat x))\,M_\theta(\hat x)\big],
\qquad D_q=-\nabla_KF_q=2\,\mathbb E_q[M_\theta(\hat x)],
$$
so $D_{q_\star}=(c/Z)\nabla_KC$, exactly as before. At $H=1$, $M=G\hat x\hat x^\top$. A general $B$ puts
$B^\top$ in front of $m_{t+1}$. $R>0$ adds the usual input-penalty terms, and the cost stays homogeneous,
so the weight is unchanged. The weight $\omega$, its peak at $p\approx0.86$, the link to Florensa and the
Cauchy–Schwarz maximality all carry over.

**Edits:**

- Rename the theorem to "coverage ascent is reweighted $H$-step-cost descent", or "reweighted policy
  gradient". At $H\ge2$, $F_q$ is a polynomial of degree $2H$ in $K$ and is non-convex, so it is no longer
  least squares.
- Drop any reading that relies on the closed-form weighted least-squares minimizer of $F_q$. `08` does not
  use it, since every claim concerns one gradient step.

### 3.4 Replace Lemma `onestep_step` with derivative bounds

**Why it fails.** At $H\ge2$, $q(K+tV)$ is a polynomial of degree $2H$ in $t$. Its curvature can be
negative. Take $G=\mathrm{diag}(1,-1)$, $V=\begin{pmatrix}0&1\\1&0\end{pmatrix}$ and `term` with $H=2$.
Then $GV+VG=0$ and $V^2=I$, so $(G-tV)^2=(1-t^2)I$ and $q(t)=(1-t^2)^2$, with $q''(0)=-4$.

**Replacement lemma.** Take $\|V\|_F=1$ and $\Gamma\ge\sup_{0\le t\le s}\|G_\theta-tV\|_2$, for example
$\Gamma=g_{\max}+s$. Write $y_j(t)=(G-tV)^j\hat x$. Then
$\|y_j\|\le\Gamma^j$, $\|y_j'\|\le j\Gamma^{j-1}$ and $\|y_j''\|\le j(j-1)\Gamma^{j-2}$. Expanding
$q'=2\sum w_j\langle y_j,y_j'\rangle$ and $q''=2\sum w_j(\|y_j'\|^2+\langle y_j,y_j''\rangle)$ gives
$$
|q'(t)|\le A_H(\Gamma):=2\sum_{j=1}^Hw_j\,j\,\Gamma^{2j-1},\qquad
|q''(t)|\le B_H(\Gamma):=2\sum_{j=1}^Hw_j\,j(2j-1)\,\Gamma^{2j-2}.
$$
At $H=1$ these are $2\Gamma$ and $2$, the constants used in the current proof. For a general $B$, put one
factor $\|B\|_2$ on each $V$.

### 3.5 Explicit radius (Thm `onestep_radius`): same proof, new $L$

The proof bounds $|P''|\le|\pi''(Q)|Q'^2+|\pi'(Q)||Q''|$ using $\sup|\pi'|=4e^{-2}/c$ and
$\sup|\pi''|=\kappa/c^2$. It never needs the sign of $Q''$. So
$$
L_H(s)=\frac{\kappa}{c^2}A_H(g_{\max}+s)^2+\frac{4e^{-2}}{c}B_H(g_{\max}+s),
$$
and the rest is unchanged: the comparison inequality (eq. `onestep_comparison`), the unique root $s_\star$ of $sL_H(s)=\Delta$, and
$s_\star\ge\min\{\bar s,\Delta/L_H(\bar s)\}$ for any $\bar s>0$. At $H=1$ this is the current $L(s)$.
Averaging per-plant constants instead of using $g_{\max}$ is a free sharpening.

**The catch: exponential growth in $H$.** $A_H$ uses $\|G\|_2^j$ where the truth is $\|G^j\|_2$. Stable but
non-normal loops have $\|G\|_2>1$ while $\|G^j\|\to0$. $L_H$ then grows like
$H^2(g_{\max}+s)^{4H}/c^2$, and the radius becomes meaningless (§4). There are two fixes.

1. **A Lyapunov or certificate norm (uniform in $H$).**
   - **Bounds.** Suppose $P_\theta\succ0$ with $\|G_\theta\|_{P_\theta}\le\gamma_\theta<1$, and let
     $\kappa_\theta=\mathrm{cond}(P_\theta)$ and $\Gamma_\theta(s)=\gamma_\theta+s\sqrt{\kappa_\theta}$. Then
     $|q'|\le\kappa_\theta^{3/2}A_H(\Gamma_\theta)$ and $|q''|\le\kappa_\theta^2B_H(\Gamma_\theta)$.
   - **Uniform in $H$.** For `cum` with $\Gamma<1$, these stay below the limits
     $2\kappa^{3/2}\Gamma/(1-\Gamma^2)^2$ and $2\kappa^2(1+3\Gamma^2)/(1-\Gamma^2)^3$, whatever $H$ is.
   - **Link to Stages 1–2.** With the verified common $P$ of Stage 1, $\gamma_\theta^2=1-\eta_\theta/\lambda_{\max}(P)$.
     Inside a Stage-2-admissible step that keeps margin $\rho\eta_\theta$, Lemma `stage2_margin_drift`
     gives $\|G_t\|_P^2\le1-\rho\eta_\theta/\lambda_{\max}(P)$ on the whole segment, with no triangle
     inequality needed.
   - **Use for the story.** The Stage 1 certificate is what keeps the Stage 3 radius from degrading with
     $H$. This is uniformity, not tightness: the $\kappa$ factors keep it loose (§4).
2. **Per-direction polynomial constants (tight).**
   - **What is exact.** For each $(\theta,\hat x)$, $q(t)$ is an exact polynomial of degree $2H$ in $t$.
     Its coefficients $a_k$ come from the model at $K$, with $O(H^2)$ vector products.
   - **The bounds on $[0,s]$.** $|q-a_0|\le\sum_{k\ge1}|a_k|s^k$, and similarly for $q'$ and $q''$. Take
     $\sup|\pi'|$ and $\sup|\pi''|$ only over the reachable range of $Q$. The critical points are $u=c/Q=2$
     and $u=3\pm\sqrt3$.
   - **The direction enters.** The constant depends on $V$, so the comparison uses
     $\tfrac12(L_{V_1}+L_{V_0})$.
   - **Relation to `05b`.** This is the exact-polynomial cousin of Lemma `stage3_intervals`. No truncation
     or cubic tail is needed, because Taylor is applied to $\pi\circ q$ in $t$ directly.

**Cor `onestep_targeting`** carries over unchanged. Its proof uses only $D_\star\parallel\nabla_KC$
(§3.3) and the radius theorem.

## 4. Numerical check (scratch)

**Setup.** Each row uses 120 random families. Each family has $n=2$, five plants and 64 equally spaced
directions, with $B=I$, $R=0$ and $K=0$, so $A_\theta=G_\theta$. Each closed loop is a Gaussian matrix
rescaled to spectral radius $U(0.4,0.95)$, which makes it stable and generically non-normal. $c$ is
$\ln2\times$ (median $q$) $\times\{0.5,1,2\}$, so coverage is moderate at every $H$. The comparison is
$\hat D_\star$ against the **uniform** direction $\hat D_0$. (`08`'s remark compared against a random
direction.)

**Column meanings.**

- $s_{\rm true}$ is the first step length at which targeting stops beating uniform, over the families
  where that happened before $s=5$ (94–119 of 120).
- The next three columns give the median ratio $s_\star/s_{\rm true}$ for three constants: the universal
  spectral-norm one ("crude"), the per-plant Lyapunov-norm one ("P-norm"), and the per-direction
  polynomial one ("poly", with interquartile range).

| Cost | $H$ | median $s_{\rm true}$ | crude | P-norm | poly (IQR) |
|---|---:|---:|---:|---:|---|
| `cum`  | 1  | 0.77 | 4.0e-4 | 9.1e-6 | 0.032 (0.017–0.051) |
| `cum`  | 2  | 0.75 | 6.1e-5 | 4.2e-6 | 0.021 (0.012–0.042) |
| `cum`  | 3  | 1.16 | 6.7e-6 | 1.8e-6 | 0.015 (0.007–0.032) |
| `cum`  | 5  | 1.48 | 2.8e-7 | 5.8e-7 | 0.0099 (0.004–0.023) |
| `cum`  | 10 | 1.56 | 4.1e-11 | 7.1e-8 | 0.0075 (0.003–0.015) |
| `cum`  | 20 | 1.26 | 8e-20 | 1.7e-8 | 0.0051 (0.002–0.010) |
| `term` | 1  | 0.87 | 3.0e-4 | 6.7e-6 | 0.029 (0.014–0.047) |
| `term` | 2  | 0.34 | 1.7e-5 | 2.0e-6 | 0.038 (0.019–0.073) |
| `term` | 3  | 0.35 | 1.2e-6 | 3.2e-7 | 0.038 (0.013–0.075) |
| `term` | 5  | 0.22 | 1.8e-9 | 2.3e-8 | 0.031 (0.007–0.068) |
| `term` | 10 | 0.18 | 5e-18 | 2.6e-11 | 0.026 (0.010–0.048) |
| `term` | 20 | 0.14 | underflow | 4.9e-16 | 0.023 (0.008–0.054) |

**Validity.**

- **Gradient formula (§3.3).** It matched central finite differences to a maximum relative error of
  $1.1\times10^{-7}$ for `cum` at every $H$. For `term` at $H=10$ and $20$, the error at $\varepsilon=10^{-5}$
  was up to $2\times10^{-4}$. It fell as $\varepsilon^2$ in a recheck at $\varepsilon=10^{-3},\dots,10^{-6}$,
  so it is finite-difference truncation error, not a formula error.
- **Remainder inequality.** There were no violations with $L_H$ (the smaller of the crude and P-norm
  constants) or with the per-direction constant, along $\hat D_\star$, $\hat D_0$ and a random direction.
- **Stability.** 20,000 random $2\times2$ matrices with $H\in\{1,\dots,14\}$ gave no case with
  $\lambda_{\max}(\sum_{t<H}(G^t)^\top G^t)<H$ and $\rho(G)\ge1$. This was a sanity check only; §3.2
  proves it.

**Consistency with `08`.** At $H=1$, `cum` and `term` are the same model on different random draws. They
give 4e-4 and 3e-4 (crude) and 0.032 and 0.029 (poly). `08` reports below $10^{-3}$ and 0.029.

**What the numbers say.**

1. **The effect persists.** The true advantage lasts to macroscopic steps at every $H$: about 0.75–1.6 for
   `cum`, and decreasing to about 0.14 for `term`. The decrease is a real effect, since terminal costs
   become more sensitive to $K$ as $H$ grows.
2. **The universal radius does not survive.** It was already symbolic at $H=1$ (about $4\times10^{-4}$ of
   the true radius). It becomes meaningless by $H=5$–$10$. The P-norm version flattens the decline but
   stays loose because of its $\kappa$ factors.
3. **Per-direction constants keep $H=1$-level conservatism.** For `cum`, the ratio is 0.032 at $H=1$ and
   0.005 at $H=20$. For `term`, it stays at 0.02–0.04.

The scripts were scratch work outside the repository, as for `08`'s Remark `onestep_numerics`.

## 5. Why $H>1$ is worth it for the narrative

- **Underactuation.** At $H=1$ with rank-deficient $B$, the component $(I-BB^+)A_\theta\hat x$ of $x_1$
  cannot be changed by $K$. Coverage then has a ceiling that does not depend on $K$, which is why `08`
  needs full actuation. At $H>1$, underactuated plants become meaningful: the double integrator of E1, and
  linearized CartPole.
- **Non-normal stable plants.** At $H=1$ they look bad whenever $\|G\|_2>1$ (§3.2 example).
- **Alignment with the report.** `05b`, E1 and the studies all use the $H$-step $J_{H,K}$. Extended to
  general $H$, `08` becomes the readable special case of `05b`: Rayleigh resets, finite plants and $B=I$.
  Global derivative bounds of $\pi$ replace the threshold annulus, the admissibility condition, the cost
  intervals and the band error. At $H=1$ it reads more like a separate toy.

The trade-off is that $H=1$ has the cleanest stability meaning, while $H>1$ has the honest cost.
Presenting general $H$ with $H=1$ as a corollary keeps both.

## 6. What does not change

- **The radius law is still essential.** With a fixed radius, every $p_\theta(\hat x)\in\{0,1\}$ at any $H$.
  The recorded studies' fixed-radius circle remains the open case of Remark `stage3_scope`.
- **One update, equal step lengths.** The unequal-length caveat is unchanged.
- **No statement about multi-round training or PPO.**
- **The finite-grid caveat in (iii) is unchanged.** Condition (a) on a finite direction grid is necessary
  but not sufficient for (b).

## 7. Edit checklist for `08_one_step_contraction.tex`

1. **Definition `onestep`.**
   - Add $H$ and the weights $w_t$, or $Q,Q_f,R$.
   - Define $q_\theta(\hat x)=\hat x^\top\widetilde P_\theta\hat x$.
   - State the relation to Definition `stage2_performance` correctly: terminal weight, $Q=0$, and the
     dropped $t=0$ term.
   - Declare the threshold-scaling rule in $H$.
2. **List of claims.** Reword claim 1 (energy budget) and claim 3 (derivative bounds). Claims 2 and 4 keep
   their wording.
3. **Prop `onestep_stability`.**
   - Put $\lambda_{\min}$ and $\lambda_{\max}$ of $\widetilde P_\theta$ in (ii).
   - Restate (iii) as in §3.2, with the variant-specific consequences.
   - Keep the $H=1$ contraction reading as a corollary.
4. **Thm `onestep_gradient`.** Replace $G_\theta\hat x\hat x^\top$ by $M_\theta(\hat x)$ from the adjoint
   recursion, and retitle it.
5. **Lemma `onestep_step`.** Replace it with the derivative-bound lemma of §3.4 and add the non-convexity
   example.
6. **Thm `onestep_radius`.**
   - Replace $L$ by $L_H$, and note that $H=1$ gives the current formula.
   - Generalize the closed-form lower bound to $\min\{\bar s,\Delta/L_H(\bar s)\}$.
   - Add a remark on the certificate-norm version and the per-direction polynomial version.
7. **Remark `onestep_removed`.** It stays true. Add that the per-direction version uses the exact step
   polynomial, but no truncation.
8. **Remark `onestep_price`.**
   - Rewrite the horizon bullet. It should say that (iii), the step lemma and the constants are what depend
     on $H$, and that $L_H$ grows exponentially unless the closed loops contract in some norm.
   - Fix the typo "squared gain,, with".
9. **Remark `onestep_numerics`.** Redo it as an $H$-sweep (§4), and compare against the uniform direction,
   not only a random one.
10. **Title.** Rename it to something like "Boundary targeting in a finite-horizon contraction model", or
    keep "one-step" and present $H>1$ as a section. The file name can stay.

The math involved is one short induction (§3.4) and a restated proposition (§3.2). Everything else
substitutes new constants into existing proofs.
