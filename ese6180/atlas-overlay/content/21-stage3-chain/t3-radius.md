+++
summary = "Before either step is scored, the model at the parent gain gives a step length below which the targeted step has strictly larger true coverage than the background step. Sandwich the true difference by the certificate, reduce each certificate mass to an average over rays of one function of one number, and Taylor-expand that function around the parent unit cost. The first-order term is exactly the rate difference; admissibility keeps every bound value in a window where the remainders are controlled; the exact second-order term keeps its sign, and only third-order terms are worst-cased. The radius is the positive root of a quadratic."
prereqs = ["t3-intervals", "t3-edge", "tool-taylor", "tool-polar", "tool-compactness"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: per-direction constants, admissibility, Theorem stage3_radius and its proof sketch, and the status paragraph", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, paragraph 'Per-direction constants', eq. stage3_admissible, Theorem stage3_radius (eqs. stage3_radius_first and stage3_radius_refined) with its proof sketch, 'Status and evidence' (sha256 22ac7cc1)", review = "pending" },
  { text = "Explicit-radius note: Lemmas 1–3, Theorem 1 with Corollary A, Theorem 2 (third-order refinement), the [Radial] generalization, Theorem P, and §5–6", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-theorem.md, §2–4: Lemmas 1–3, Theorem 1, Corollary A, Theorem 2, 'Generalization: only the reset scale needs a density', Theorem P; §5; §6 (sha256 f385bce0)", review = "pending" },
  { text = "Independent agent audit of links 5–7 (Auditor B): correct; fixes B2, B3, B4, B7, B8, B9, B10; no violation in 380 families", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, §0–1, B2, B3, B4, B7, B8, B9, B10, B13, §4, §5, §6; audit/checks/b/stage3_lib.py, b3_radius_theorem.py, b4_rigorous_sstar.py, b5_chi2_highprec.py, b6_constant_shares.py", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): the hypothesis f_J(h) > 0", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, F2", review = "pending" },
  { text = "Q&A part 2: what the headline may and may not claim, and the numerical-integration caveat", kind = "personal note", locator = "discussions/q_and_a_2.md, 'Which result should headline the report?' (sha256 c275e741)", review = "pending" },
  { text = "Circle companion: the archived first-round pairs (0 of 57 a priori, 21 certified, 35 true wins)", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-circle.md, 'Archived Figure 1(c) families' and 'Follow-up: plant splitting, unequal steps and a third-order term' (sha256 ed272a99)", review = "pending" },
]
+++

## Textbook

### The question {#question}

[[t3-edge]] gives the two arms' coverage rates, $\dot c_0$ and $\dot c_1$, and [[t3-rate]] compares them. Rates are derivatives at $s=0$. A training step has a length. If $\dot c_1>\dot c_0$, the targeted step wins for “small enough” steps, but that phrase is only the definition of a derivative. It names no step length, so it cannot be checked.

This station turns “small enough” into a number. **The goal: an explicit range of step lengths, computed at the parent gain $K$ before either step is scored, on which the targeted step has strictly larger true coverage.**

“True” means the coverage $C(K+s\hat D_1)$ of the reference law, not an estimate of it. “Computed at $K$” means from the model, the reference law and the two unit directions, with no rollout after the step.

Theorem `stage3_radius` answers it. The proof has seven moves. Each constant in the statement is what is left over from one of them, and \ref{why} shows which.

### The objects, recalled {#setting}

Fix the parent gain $K$ and the two unit directions $\hat D_0$ (background) and $\hat D_1$ (targeted), with $\|\hat D_i\|_F=1$. Both steps have the same length $s>0$. Write the **true difference** and the **rate difference** as

$$\begin{aligned}\Delta C(s)&=C(K+s\hat D_1)-C(K+s\hat D_0),\\ \Delta\dot c&=\dot c_1-\dot c_0 .\end{aligned}$$

(On this page $\Delta$ never stands for the gain change of [[t3-intervals]]. It appears only in $\Delta C$ and $\Delta\dot c$, and as the label of one slider in a toolbox figure, where it means $\Delta\dot c$.)

**From [[tool-polar]] and [[t3-edge]].** A start is $x=\varsigma\hat x$: a radius times a unit direction. Given the plant $\theta$, the direction has a law $\nu_\theta$, and given the direction, the radius has the distribution function $F_\theta(\cdot\mid\hat x)$ with density $f_\theta(\cdot\mid\hat x)$. The bracket $\langle\cdot\rangle$ averages over the plant and then the direction.

- The **unit cost** of a direction is $\hat J=\hat J_\theta(\hat x)=\hat x^\top P_H(K,\theta)\hat x>0$, and the **threshold radius** is $\bar\varsigma=\sqrt{h/\hat J}$.
- For a number $y>0$, the **ray coverage** is $\varphi(y)=F_\theta\big(r(y)\mid\hat x\big)$ with $r(y)=\sqrt{h/y}$. It is the mass of the starts on the ray that a quadratic form with unit value $y$ accepts. It decreases in $y$: a higher cost means a smaller radius.
- The chain rule gives $\varphi'(y)=-f(r)\,r^3/(2h)$. At the parent, $-\varphi'(\hat J)=\omega$, the **threshold weight** $\omega=f(\bar\varsigma)\bar\varsigma^3/(2h)\ge0$.
- The rate along $\hat D_i$ is $\dot c_i=\langle\omega\,a_i\rangle$, where $a_i=-\langle\hat g,\hat D_i\rangle_F$ is the **alignment** of the unit start: how fast the step lowers its unit cost.

**From [[t3-intervals]].** For each plant and arm, the recursion at $K$ gives matrices $\mathcal U_i(\theta)$ and $\mathcal L_i(\theta)$ with $\mathcal L_i\preceq P_H(K+s\hat D_i,\theta)\preceq\mathcal U_i$. Along a unit direction $\hat x$ they read

$$\begin{aligned}y_i^\pm&=\hat x^\top\mathcal U_i\hat x,\ \hat x^\top\mathcal L_i\hat x\\&=\hat J-s\,a_i+s^2k_i\pm \bar z_i ,\\ 0\le \bar z_i&=\hat x^\top\overline Z_H\hat x\le s^3T_i .\end{aligned}$$

- $k_i=\hat x^\top P^{(2)}(\hat D_i)\hat x$ is the **curvature** coefficient of the unit cost, with its sign.
- $\bar z_i\ge0$ because $\overline Z_H\succeq0$: it is built from $|V|\succeq0$ by congruences, starting from $0$.
- The **tail constant** $T_i(\theta)$, and the factor $\gamma_i$ inside it, are evaluated at a radius $s_{\max}$ chosen in advance. The tail bound holds for $0<s\le s_{\max}$.
- The true unit cost after the step lies between: $\hat x^\top P_H(K+s\hat D_i)\hat x=\hat J-s\,a_i+s^2k_i+z_i$ with $|z_i|\le \bar z_i$. The pair $z_i=\hat x^\top Z_H\hat x$ (signed error) and $\bar z_i=\hat x^\top\overline Z_H\hat x$ (its bound) mirrors the matrices $Z_H$ and $\overline Z_H$. ([[t3-intervals]] uses the same two letters.)
- The **certificate masses** are $\underline C_i(s)=\mu\{x^\top\mathcal U_ix\le h\}$ and $\overline C_i(s)=\mu\{x^\top\mathcal L_ix\le h\}$, and $\underline C_i(s)\le C(K+s\hat D_i)\le\overline C_i(s)$. An **upper** cost bound gives a **lower** coverage bound.

**From [[tool-taylor]] and [[tool-compactness]].**

- Taylor's theorem with Lagrange's remainder: $g(y)=g(\hat J)+g'(\hat J)(y-\hat J)+\tfrac12g''(\xi)(y-\hat J)^2$ for some unknown $\xi$ between $\hat J$ and $y$, and the same one order higher with $\tfrac16g'''(\xi)(y-\hat J)^3$.
- A remainder is bounded by the **largest** derivative over every point the variable can reach.
- A continuous function on a closed and bounded set attains its maximum (extreme value theorem). A maximum over a window whose ends move continuously is continuous (Berge).
- The positive root of $\Xi s^2+\chi s-A$, for $A,\Xi>0$, is $2A/(\chi+\sqrt{\chi^2+4\Xi A})$. ([[tool-taylor]] calls $A$ by the name $\Delta$; here $A$ will be $\Delta\dot c$.)

**Symbols that differ from the report** (audit B1). This page writes $\omega$ for the threshold weight (report $w$, which also names the band half-width), $\hat J$ for the unit cost (report $q_\theta(\hat x)$, unrelated to the training law $q$), $y$ and $r(y)$ for the bound value and its radius (report $Q$ and $R$, which also name the cost weights), $\bar\varphi_2,\bar\varphi_3$ for the curvature bounds (report $\Phi_2,\Phi_3$), $\Lambda^{\rm sq}_i$ for the square-correction bound (report $\varpi_i$) and $\overline Z_H$ for the remainder matrix (report $\mathcal R_H$). **$\bar\varphi_2$ and $\bar\varphi_3$ are per-direction numbers, and $\Phi_0,\Phi_1$ are arm aggregates.** They are not one indexed family.

### Why the statement looks like this {#why}

**Goal.** A number, computed at $K$, below which $\Delta C(s)>0$.

**Obstacle.** We know $\Delta C$ only at $s=0$ (it is $0$) and its slope there ($\Delta\dot c$). A slope says nothing about a particular $s>0$ unless the error after the slope is bounded with explicit constants. Coverage is a mass of a set that moves with $s$, and the true set after the step is not computable at $K$.

**Move 1: sandwich.** [[t3-intervals]] gives sets computable at $K$ that nest inside and outside the true acceptable sets. So

$$\Delta C(s)\ \ge\ \underline C_1(s)-\overline C_0(s). \label{sandwich}$$

It is enough to bound the **certificate difference** from below. Arm 1 enters through its lower mass and arm 0 through its upper mass: a lower bound on a difference needs a lower bound on the first term and an upper bound on the subtracted one. As a bonus, the certificate is itself computable, so the conclusion “the certificate recognizes the win” comes free.

**Move 2: back to rays.** Each certificate mass is the mass of $\{x:x^\top Mx\le h\}$ for a symmetric matrix $M$. If $\hat x^\top M\hat x=y>0$, homogeneity gives $(\varsigma\hat x)^\top M(\varsigma\hat x)=\varsigma^2y$, so the set meets that ray in the segment $[0,r(y)]$, whose mass is $\varphi(y)$. If this holds on every direction of the support, the set is star-shaped, and the polar mass formula of [[tool-polar]] gives

$$\begin{aligned}\underline C_1(s)&=\big\langle\varphi(y_1^+)\big\rangle,\\ \overline C_0(s)&=\big\langle\varphi(y_0^-)\big\rangle,\\ C(K)&=\big\langle\varphi(\hat J)\big\rangle .\end{aligned} \label{rays}$$

The whole problem is now about one function of one number, $\varphi$, evaluated near $\hat J$, ray by ray. The condition $y>0$ is not automatic. If a bound pushed $y\le0$ on some ray, the whole ray would be accepted and $\sqrt{h/y}$ would make no sense ([[tool-polar]], the second failure). Move 4 secures it.

**Move 3: one-variable Taylor, and the first order is free.** Expand $\varphi$ around $\hat J$. The linear Taylor term is $\varphi'(\hat J)(y-\hat J)=-\omega(y-\hat J)$, and $y-\hat J=-s\,a_i+s^2k_i\pm \bar z_i$, so

$$-\omega(y_i^\pm-\hat J)=s\,\omega a_i-s^2\omega k_i\mp\omega \bar z_i .$$

Averaged, the first piece is $s\langle\omega a_i\rangle=s\,\dot c_i$: **exactly the rate of [[t3-edge]]**. The certificate loses nothing at first order, so the whole advantage $s\Delta\dot c$ survives, and every price is paid at order $s^2$ and beyond. Note where $-s^2\omega k_i$ comes from: the *linear* Taylor term acting on the curvature part $s^2k_i$ of the cost, with a minus sign. The report's sketch attributes it to the quadratic term (audit B7).

**Move 4: admissibility, the window and the annulus.** Lagrange's remainder is $\tfrac12\varphi''(\xi)(y-\hat J)^2$ at an unknown $\xi$ between $\hat J$ and $y$. To bound it for every allowed step at once, fix in advance an interval that contains every $y$ any step $0<s\le s_{\max}$ can produce. The triangle inequality, $s^2\le s\,s_{\max}$ and $s^3\le s\,s_{\max}^2$ give

$$\begin{aligned}|y-\hat J|&\le s|a_i|+s^2|k_i|+s^3T_i\\&\le s\big(|a_i|+s_{\max}|k_i|+s_{\max}^2T_i\big)=s\Lambda_i .\end{aligned}$$

$\Lambda_i$ is the **movement bound**. **Admissibility** asks $s_{\max}\Lambda_i\le\tfrac12\hat J$ on every ray and for both arms. Then every bound value lies in the **window** $y\in[\tfrac12\hat J,\tfrac32\hat J]$, for every $0<s\le s_{\max}$. The window does two jobs.

1. **Positivity.** $y\ge\tfrac12\hat J>0$ on every ray, so every certificate form is positive on the support, its set is star-shaped, and Move 2 is legal.
2. **A compact annulus.** Under $r=\sqrt{h/y}$, the window maps onto radii in $[\sqrt{2/3},\sqrt2]\,\bar\varsigma$, the **threshold annulus**. The domain's threshold annulus was defined to be exactly this image ([[t3-acceptance]]), and it is where the domain assumes a $C^2$ density. So $\varphi''$ and $\varphi'''$ exist and are continuous on the window, and their maxima $\bar\varphi_2$, $\bar\varphi_3$ there are finite.

The endpoints come from one line each: $y=\tfrac32\hat J$ gives $r=\sqrt{h/(\tfrac32\hat J)}=\sqrt{2/3}\,\bar\varsigma$, and $y=\tfrac12\hat J$ gives $r=\sqrt2\,\bar\varsigma$. A higher cost means a smaller radius, and the inverse square root makes the annulus lopsided about $\bar\varsigma$: it reaches $18\%$ inward and $41\%$ outward.

**What the window is not for.** For E1's Gaussian starts, $\varphi(y)=1-e^{-h/(2y)}$ is smooth on all of $(0,\infty)$, and its derivatives tend to $0$ as $y\to0$. It does **not** blow up. For E1 the window is needed for positivity, and because the theorem must hold for every radial law the domain allows: those laws are only assumed smooth on the annulus, and heavy tails do blow up near $y=0$ ([[tool-taylor]]).

**Why $\tfrac12\hat J$.** The window is measured relative to each ray's own $\hat J$, so that its image is the same multiple of each ray's own $\bar\varsigma$: one annulus shape for every ray, which is how the density assumption is phrased. The $\tfrac12$ is a convention. Any fraction $\eta\in(0,1)$ works, with admissibility $s_{\max}\Lambda_i\le\eta\hat J$, window $[(1-\eta)\hat J,(1+\eta)\hat J]$ and annulus $[1/\sqrt{1+\eta},\,1/\sqrt{1-\eta}]\,\bar\varsigma$. A larger $\eta$ allows a larger $s_{\max}$ but brings the window closer to $y=0$ and makes $\bar\varphi_2$, $\bar\varphi_3$ larger.

::: figure {#fig-phi-ray}
{{phi-ray}}
One ray of E1: a plant node and a start direction of the engine's $32\times128$ law, or, with the button, the ray that sets $s_{\max}$, which lies at the end $\theta=0.5$ of the plant range, between nodes. **Top:** the ray coverage $\varphi(y)$ (black) against the bound value $y$, with $\hat J$ dotted and the window $[\hat J/2,3\hat J/2]$ shaded. The pink band is a Taylor polynomial at $\hat J$ with the theorem's remainder: order 1 with $\pm\tfrac12\bar\varphi_2(y-\hat J)^2$, or order 2 with $\pm\tfrac16\bar\varphi_3|y-\hat J|^3$. It is drawn only on the window, where those bounds are guaranteed. The bar on the axis is the reach $\hat J\pm s\Lambda_i$ of the chosen step, and the circles mark that step's three bound values: $y^+$ (solid ring), the true unit cost (filled dot) and $y^-$ (larger dashed ring). **Bottom:** the same reach on the radius axis $r(y)=\sqrt{h/y}$, drawn linearly, with the annulus $[\sqrt{2/3},\sqrt2]\,\bar\varsigma$ shaded. Its ticks are $r(3\hat J/2)=\sqrt{2/3}\,\bar\varsigma$, $r(\hat J)=\bar\varsigma$ and $r(\hat J/2)=\sqrt2\,\bar\varsigma$. Push $s$ past $s_{\max}$ and press “the ray that sets $s_{\max}$”: the bar turns red when it leaves the window, which is where the theorem stops.
:::

**Move 5: collect the $s^2$ terms into $\Xi_2$.** On the window, $|\varphi''|\le\bar\varphi_2$, so Lagrange's remainder is at most $\tfrac12\bar\varphi_2(y-\hat J)^2\le\tfrac12\bar\varphi_2\Lambda_i^2s^2$. Bound arm 1 from below and arm 0 from above:

$$\begin{aligned}\varphi(y_1^+)&\ge\varphi(\hat J)+s\,\omega a_1\\&\quad-s^2\big(\omega k_1+s_{\max}\omega T_1+\tfrac12\bar\varphi_2\Lambda_1^2\big),\\ \varphi(y_0^-)&\le\varphi(\hat J)+s\,\omega a_0\\&\quad-s^2\big(\omega k_0-s_{\max}\omega T_0-\tfrac12\bar\varphi_2\Lambda_0^2\big).\end{aligned} \label{ray-second}$$

Read the $s^2$ bracket term by term.

- **$\omega k_i$, signed.** From Move 3: the linear Taylor term on the cost's curvature. It enters both arms with its own sign.
- **The tail, charged at second order.** The term $\mp\omega \bar z_i$ has a known sign, because $\omega\ge0$ and $\bar z_i\ge0$. For arm 1 (bound $y_1^+$) it is $-\omega \bar z_1$, and for arm 0 (bound $y_0^-$) it is $+\omega \bar z_0$. Both hurt. With $\bar z_i\le s^3T_i\le s^2\,s_{\max}T_i$ they become $s^2s_{\max}\omega T_i$.
- **The curvature of $\varphi$.** $\tfrac12\bar\varphi_2\Lambda_i^2$ is a worst case over the whole window, with an absolute value, so it must be charged against each arm in the direction that hurts.

Subtract the two lines and average. The signed terms appear as a difference, $\mathcal K_1-\mathcal K_0$ with $\mathcal K_i=\langle\omega k_i\rangle$. The worst-cased terms **add**, because each was charged in the direction that hurts its own arm. With $\mathcal T_i=\langle\omega T_i\rangle$ and $\Phi_i=\langle\bar\varphi_2\Lambda_i^2\rangle$:

$$\begin{aligned}\underline C_1-\overline C_0&\ge s\Delta\dot c-s^2\,\Xi_2,\\ \Xi_2&=\mathcal K_1-\mathcal K_0+s_{\max}(\mathcal T_0+\mathcal T_1)\\&\quad+\tfrac12(\Phi_0+\Phi_1).\end{aligned}$$

So targeting wins for $0<s\le s_{\max}$ with $s<\Delta\dot c/\Xi_2$ (for every $s\le s_{\max}$ if $\Xi_2\le0$). The weakness is visible: $\tfrac12(\Phi_0+\Phi_1)$ does not shrink when the two arms nearly agree, while $\Delta\dot c$ does.

**Move 6: third order, so that the second order keeps its sign.** Expand one order further:

$$\begin{aligned}\varphi(y)&=\varphi(\hat J)-\omega(y-\hat J)\\&\quad+\tfrac12\varphi''(\hat J)(y-\hat J)^2+R_3,\\ |R_3|&\le\tfrac16\bar\varphi_3|y-\hat J|^3 .\end{aligned}$$

Now $\varphi''(\hat J)$ is a number at $\hat J$, with its sign, not a supremum. But $(y-\hat J)^2$ still contains terms beyond $s^2$. Split $y-\hat J=-s\,a_i+d_i$, where $d_i=s^2k_i\pm \bar z_i$ collects the higher orders. Then $|d_i|\le s^2(|k_i|+s_{\max}T_i)$, and also $|d_i|\le s\,(s_{\max}|k_i|+s_{\max}^2T_i)$. Expanding the square,

$$\begin{aligned}(y-\hat J)^2-s^2a_i^2&=d_i\,(d_i-2s\,a_i),\\ \big|d_i\,(d_i-2s\,a_i)\big|&\le|d_i|\,\big(|d_i|+2s|a_i|\big)\\&\le s^3\,\Lambda^{\rm sq}_i ,\end{aligned}$$

with the **square-correction bound** $\Lambda^{\rm sq}_i=(|k_i|+s_{\max}T_i)(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i)$. (Use the first bound on $|d_i|$ in front and the second inside the bracket.) So on each ray

$$\begin{aligned}\varphi(y_i^\pm)&=\varphi(\hat J)+s\,\omega a_i\\&\quad+s^2\big(\tfrac12\varphi''(\hat J)a_i^2-\omega k_i\big)\\&\quad\mp\omega \bar z_i+\delta_i,\\ |\delta_i|&\le s^3\big(\tfrac12|\varphi''(\hat J)|\Lambda^{\rm sq}_i+\tfrac16\bar\varphi_3\Lambda_i^3\big).\end{aligned} \label{ray-third}$$

The $s^2$ coefficient is exact. Check it with the chain rule: half of $\tfrac{d^2}{ds^2}\varphi(y(s))$ at $0$ is $\tfrac12\big(\varphi''(\hat J)a_i^2+\varphi'(\hat J)\cdot2k_i\big)=\tfrac12\varphi''(\hat J)a_i^2-\omega k_i$. Subtracting the arms and averaging, it becomes $-\chi_2$ with

$$\chi_2=\mathcal K_1-\mathcal K_0-\tfrac12\big\langle\varphi''(\hat J)\,(a_1^2-a_0^2)\big\rangle .$$

**No absolute value appears in $\chi_2$, so the two arms can cancel.** Only the $s^3$ terms are worst-cased. Each is charged in the direction that hurts, so they add up to

$$\begin{aligned}\Xi_3&=\mathcal T_0+\mathcal T_1+\tfrac12\big\langle|\varphi''(\hat J)|\,(\Lambda^{\rm sq}_0+\Lambda^{\rm sq}_1)\big\rangle\\&\quad+\tfrac16\big\langle\bar\varphi_3\,(\Lambda_0^3+\Lambda_1^3)\big\rangle .\end{aligned}$$

Its three parts are the tail ($\omega \bar z_i\le s^3\omega T_i$), the square correction, and the cubic remainder.

The resulting bound is $s\Delta\dot c-s^2\chi_2-s^3\Xi_3=-s\,p(s)$ with $p(s)=\Xi_3s^2+\chi_2s-\Delta\dot c$. It is positive exactly for $0<s<s_\star$, the positive root of $p$ ([[tool-taylor]]):

$$s_\star=\frac{2\Delta\dot c}{\chi_2+\sqrt{\chi_2^2+4\,\Xi_3\,\Delta\dot c}} .$$

- **Why this form.** It is the quadratic formula multiplied above and below by $\chi_2+\sqrt{\cdot}$. It is valid for either sign of $\chi_2$. As $\Xi_3\to0$ with $\chi_2>0$ it tends to $\Delta\dot c/\chi_2$, where the textbook form becomes $0/0$.
- **Which form to compute.** In floating point the rationalized form avoids cancellation when $\chi_2\ge0$. For $\chi_2<0$ its denominator is the near-cancelling subtraction, and the textbook form $(-\chi_2+\sqrt{\cdot})/(2\Xi_3)$ is the accurate one. The engine branches on the sign.
- **Edge cases** (audit B9). $\Xi_3\ge0$ always. If $\Xi_3=0$ and $\chi_2>0$, the formula gives $\Delta\dot c/\chi_2$, which is right. If $\Xi_3=0$ and $\chi_2\le0$, the bound is positive for every $s>0$ and $s_\star=+\infty$.

**Why the refinement is the right one.** The same expansion applies to the *true* unit cost, which differs from $\hat J-s\,a_i+s^2k_i$ by at most $s^3T_i$. It gives $|\Delta C(s)-s\Delta\dot c+s^2\chi_2|\le s^3\Xi_3$ (audit B8). So $-\chi_2$ is the **exact** second-order coefficient of the true difference. No bound of the form $s\Delta\dot c-s^2c-Ms^3$ with $c<\chi_2$ can hold for all small $s$, since it would have to stay below $s\Delta\dot c-s^2\chi_2+s^3\Xi_3$. The radius is sharp at second order and pays only at third.

::: figure {#fig-root}
{{quadratic-root e1}}
The positive root for E1, the figure of [[tool-taylor]] in its E1 mode. Above, $p(s)=\Xi_3s^2+\chi_2s-\Delta\dot c$; below, the bound $s\Delta\dot c-s^2\chi_2-s^3\Xi_3=-s\,p(s)$, positive exactly up to the same root $s_\star$. The sliders start at E1's own $\Delta\dot c$, $\chi_2$ and $\Xi_3$, read live from the engine, and $s_{\max}$ is marked. Move them to see how the root depends on each constant; the button restores the engine's values. \ref{fig-race} draws the same bound against the certificate and the truth.
:::

**Move 7: does an admissible $s_{\max}$ exist?** The condition is circular-looking: $\Lambda_i$ contains $T_i$, and $T_i$ contains $s_{\max}$ through $\gamma_i=\|G\|_2+s_{\max}\|B\hat D_i\|_2$ and through $s_{\max}\|V_{j4}\|_2$. Two facts break the circle (audit B2, [[tool-compactness]]).

1. **Monotonicity.** $\gamma_i$ and $T_i$ do not decrease as $s_{\max}$ grows, so neither does $\Lambda_i$, and $s\mapsto s\Lambda_i(s)$ is nondecreasing. If $s_{\max}$ is admissible, so is every smaller positive radius. The admissible radii form an interval that starts at $0$, and the largest can be found by bisection.
2. **Compactness.** $\Lambda_i$ evaluated at $s_{\max}=1$ is continuous on the closed and bounded set of plants and directions, so it has a finite maximum $\bar\Lambda$. $\hat J$ is continuous and positive there, so it has a positive minimum $\hat J_{\min}=\min_\theta\lambda_{\min}P_H(K,\theta)$. Then $s_{\max}=\min\{1,\ \hat J_{\min}/(2\bar\Lambda)\}$ is admissible: $s_{\max}\Lambda_i(s_{\max})\le s_{\max}\bar\Lambda\le\tfrac12\hat J_{\min}\le\tfrac12\hat J$.

So the order is: **choose an admissible $s_{\max}$ first, then evaluate every constant at it.** $\gamma_i$, $T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$, hence $\mathcal T_i$, $\Phi_i$, $\Xi_2$ and $\Xi_3$, depend on the choice; $\dot c_i$, $\mathcal K_i$ and $\chi_2$ do not. The largest admissible radius is not always the best one. A smaller $s_{\max}$ shrinks $\Xi_3$ and so enlarges $s_\star$, and the guarantee is $\min\{s_{\max},s_\star\}$.

**What falls out.** Two lower bounds on the certificate difference (and so on the true difference), the exact second-order coefficient, and a radius. Every ingredient is computed at $K$: the recursion matrices, the radial law and the unit directions $\hat D_i$. Nothing depends on how either step scores.

### Statement {#statement}

::: definition {#def-constants} Per-direction constants, admissibility and aggregates
Fix $K$, the unit directions $\hat D_0,\hat D_1$ and a radius $s_{\max}>0$. For each plant $\theta$, unit direction $\hat x$ and arm $i\in\{0,1\}$, computed at $K$:

- the unit cost $\hat J$, the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$ and the threshold weight $\omega=f_\theta(\bar\varsigma\mid\hat x)\,\bar\varsigma^3/(2h)$;
- the alignment $a_i=-\hat x^\top P^{(1)}(\hat D_i)\hat x$ and the curvature coefficient $k_i=\hat x^\top P^{(2)}(\hat D_i)\hat x$ ([[t3-intervals]]);
- the tail constant $T_i(\theta)$ of [[t3-intervals]] (iv), with $\gamma_i$ evaluated at $s_{\max}$;
- the movement bound $\Lambda_i=|a_i|+s_{\max}|k_i|+s_{\max}^2T_i$;
- the square-correction bound $\Lambda^{\rm sq}_i=(|k_i|+s_{\max}T_i)(2|a_i|+s_{\max}|k_i|+s_{\max}^2T_i)$;
- the ray coverage $\varphi(y)=F_\theta(r(y)\mid\hat x)$ with $r(y)=\sqrt{h/y}$, and $\varphi''(\hat J)$;
- $\bar\varphi_2$ and $\bar\varphi_3$: the maxima of $|\varphi''(y)|$ and $|\varphi'''(y)|$ over $y\in[\tfrac12\hat J,\tfrac32\hat J]$, that is, over $r(y)$ in the annulus $[\sqrt{2/3},\sqrt2]\,\bar\varsigma$.

With primes on $f$ meaning $\varsigma$-derivatives at $r$,

$$\begin{aligned}\varphi'(y)&=-\frac{r^3f}{2h},\\ \varphi''(y)&=\frac{r^5\,(rf'+3f)}{4h^2},\\ \varphi'''(y)&=-\frac{r^7\,(r^2f''+9rf'+15f)}{8h^3}.\end{aligned}$$

The radius $s_{\max}$ is **admissible** if $s_{\max}\Lambda_i(\theta,\hat x)\le\tfrac12\hat J_\theta(\hat x)$ for every plant $\theta$, every $\hat x$ in the support of $\nu_\theta$, and both arms. The **aggregates** are

$$\begin{aligned}\dot c_i&=\langle\omega a_i\rangle,\quad\mathcal K_i=\langle\omega k_i\rangle,\\ \mathcal T_i&=\langle\omega T_i\rangle,\quad\Phi_i=\langle\bar\varphi_2\Lambda_i^2\rangle,\end{aligned}$$

and

$$\begin{aligned}\Xi_2&=\mathcal K_1-\mathcal K_0+s_{\max}(\mathcal T_0+\mathcal T_1)\\&\quad+\tfrac12(\Phi_0+\Phi_1),\\ \chi_2&=\mathcal K_1-\mathcal K_0\\&\quad-\tfrac12\big\langle\varphi''(\hat J)(a_1^2-a_0^2)\big\rangle,\\ \Xi_3&=\mathcal T_0+\mathcal T_1\\&\quad+\tfrac12\big\langle|\varphi''(\hat J)|(\Lambda^{\rm sq}_0+\Lambda^{\rm sq}_1)\big\rangle\\&\quad+\tfrac16\big\langle\bar\varphi_3(\Lambda_0^3+\Lambda_1^3)\big\rangle .\end{aligned}$$
:::

::: theorem {#thm-radius} Explicit-radius guarantee (Theorem `stage3_radius`, with the audit's fixes B2, B7, B8, B9 and B10)
Assume:

- $\Theta$ is compact, $A(\theta)$ and $B(\theta)$ are continuous, and $P_H(K,\theta)\succ0$ for every $\theta$;
- the start is $x=\varsigma\hat x$, where the direction has a law $\nu_\theta$ that depends measurably on $\theta$, and, given $\hat x$, the radius has a distribution function $F_\theta(\cdot\mid\hat x)$ with a density $f_\theta(\varsigma\mid\hat x)$ on the threshold annulus that is $C^2$ in $\varsigma$, defined for every unit $\hat x$, and jointly continuous with its first two $\varsigma$-derivatives in $(\theta,\hat x,\varsigma)$;
- the start law does not depend on the gain, and $D_0\ne0$, $D_1\ne0$.

Then:

**(i) Admissible radii.** An admissible $s_{\max}>0$ exists, and every smaller positive radius is admissible too.

Fix an admissible $s_{\max}$, and evaluate $\gamma_i$, $T_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$, and hence $\mathcal T_i$, $\Phi_i$, $\Xi_2$ and $\Xi_3$, at it. For every $0<s\le s_{\max}$:

**(ii) Second-order bound.**
$$\begin{aligned}\Delta C(s)&\ge\underline C_1(s)-\overline C_0(s)\\&\ge s\,\Delta\dot c-s^2\,\Xi_2 .\end{aligned}$$

**(iii) Third-order bound.**
$$\underline C_1(s)-\overline C_0(s)\ge s\,\Delta\dot c-s^2\chi_2-s^3\,\Xi_3 .$$

**(iv) Exact second order.**
$$\big|\Delta C(s)-s\,\Delta\dot c+s^2\chi_2\big|\le s^3\,\Xi_3 ,$$
so $-\chi_2$ is the exact second-order coefficient of the true difference.

**(v) The radius.** Suppose $\Delta\dot c>0$. Let $s_\star$ be the positive root of $\Xi_3s^2+\chi_2s-\Delta\dot c=0$,
$$s_\star=\frac{2\Delta\dot c}{\chi_2+\sqrt{\chi_2^2+4\,\Xi_3\,\Delta\dot c}},$$
with $s_\star=+\infty$ when $\Xi_3=0$ and $\chi_2\le0$. Then for every $0<s\le s_{\max}$ with $s<s_\star$,
$$\begin{aligned}C(K+s\hat D_1)&\ge\underline C_1(s)>\overline C_0(s)\\&\ge C(K+s\hat D_0):\end{aligned}$$
the targeted step strictly beats the background step, and the certificate of [[t3-intervals]] recognizes the win.
:::

**Changes from the report** (report text pending the author's revision):

- **B2.** The constants are evaluated at the chosen $s_{\max}$, and admissibility is monotone. Part (i) says so.
- **B9.** The case $\Xi_3=0$, $\chi_2\le0$ is $s_\star=+\infty$.
- **B10.** $\bar\varphi_2$, $\bar\varphi_3$ are maxima over the window in $y$, equivalently the annulus in $r$.
- **B8.** Part (iv) states the two-sided expansion behind the report's sentence “$-\chi_2$ is the exact second-order coefficient”. The proof below gives its missing line.
- **B5.** The density is defined for every unit direction; admissibility is needed only on the support of $\nu_\theta$.
- **B7** concerns the proof sketch. Move 3 above and Step 5 below attribute $-s^2\omega k_i$ to the linear Taylor term.

::: remark
**Where is $f_J(h)>0$?** Auditor A's finding F2 adds the hypothesis $f_J(h)>0$ wherever the threshold mean $\bar g_h$ is used. This theorem never uses $\bar g_h$, and its own hypothesis $\Delta\dot c>0$ already forces $f_J(h)>0$. Recall $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ ([[t3-edge]]) and $\omega=\bar\varsigma^2\cdot f(\bar\varsigma)\bar\varsigma/(2h)$. If $f_J(h)=0$, the nonnegative integrand vanishes on almost every ray, so $\omega=0$ there, every $\dot c_i=\langle\omega a_i\rangle$ is $0$, and $\Delta\dot c=0$. So F2 holds automatically in part (v). It becomes a separate hypothesis in [[t3-structural]], where $\Delta\dot c$ is replaced by a lower bound built from $\bar g_h$.
:::

### Proof {#proof}

::: proof
Fix an admissible $s_{\max}$ (part (i) is Step 8) and $0<s\le s_{\max}$. Fix a plant $\theta$ and a direction $\hat x$ in the support of $\nu_\theta$, and drop them from the notation.

**Step 1: the bound values.** By [[t3-intervals]] (i), (ii) and (iv) at $x=\hat x$, for each arm $i$ the numbers $y_i^\pm=\hat J-s\,a_i+s^2k_i\pm \bar z_i$ and the true unit cost $\hat y_i=\hat J-s\,a_i+s^2k_i+z_i$ satisfy $0\le \bar z_i\le s^3T_i$ and $|z_i|\le \bar z_i$. Write $y$ for any of $y_i^+$, $y_i^-$, $\hat y_i$, and $y-\hat J=-s\,a_i+d$, where $d=s^2k_i+\zeta$ with $\zeta\in\{\bar z_i,-\bar z_i,z_i\}$, so $|\zeta|\le s^3T_i$.

**Step 2: the window.** By the triangle inequality and $s\le s_{\max}$,
$$\begin{aligned}|y-\hat J|&\le s|a_i|+s^2|k_i|+s^3T_i\\&\le s\Lambda_i\le s_{\max}\Lambda_i\le\tfrac12\hat J .\end{aligned}$$
So $y\in[\tfrac12\hat J,\tfrac32\hat J]$, and in particular $y>0$. The same bounds give $|d|\le s^2(|k_i|+s_{\max}T_i)$ and $|d|\le s(s_{\max}|k_i|+s_{\max}^2T_i)$.

**Step 3: masses as averages of $\varphi$.** For $y=y_1^+$ the form is $\mathcal U_1(\theta)$: $(\varsigma\hat x)^\top\mathcal U_1(\varsigma\hat x)=\varsigma^2y_1^+$ with $y_1^+>0$, so the set $\{x^\top\mathcal U_1x\le h\}$ meets the ray in $[0,r(y_1^+)]$. Given $\theta$ and $\hat x$, the probability that the start lies there is $F_\theta(r(y_1^+)\mid\hat x)=\varphi(y_1^+)$. This holds for every direction of the support, and directions outside it carry no mass. The polar mass formula of [[tool-polar]] therefore gives $\underline C_1(s)=\langle\varphi(y_1^+)\rangle$. In the same way $\overline C_0(s)=\langle\varphi(y_0^-)\rangle$, $C(K+s\hat D_i)=\langle\varphi(\hat y_i)\rangle$ and $C(K)=\langle\varphi(\hat J)\rangle$. The start law is the same before and after the step, so $\varphi$ is the same function in all four.

**Step 4: smoothness on the window.** For $y$ in the window, $r(y)$ lies in the annulus, where $F'=f$ is $C^2$. The map $y\mapsto r(y)$ is smooth for $y>0$. So $\varphi$ is three times continuously differentiable on the window, with the derivatives of \ref{def-constants}. They come from the chain rule, used three times. Each $y$-derivative is an $r$-derivative times $dr/dy=-r^3/(2h)$ ([[tool-taylor]]), and primes on $f$ are $r$-derivatives:

$$\begin{aligned}\varphi'&=f\cdot\Big(-\frac{r^3}{2h}\Big)=-\frac{r^3f}{2h},\\ \varphi''&=-\frac{3r^2f+r^3f'}{2h}\cdot\Big(-\frac{r^3}{2h}\Big)\\&=\frac{r^5(rf'+3f)}{4h^2},\\ \varphi'''&=\frac{5r^4(rf'+3f)+r^5(rf''+4f')}{4h^2}\cdot\Big(-\frac{r^3}{2h}\Big)\\&=-\frac{r^7(r^2f''+9rf'+15f)}{8h^3}.\end{aligned}$$

In the last line, $\tfrac{d}{dr}(rf'+3f)=rf''+4f'$, and $5r^4(rf'+3f)+r^5(rf''+4f')=r^4(r^2f''+9rf'+15f)$. In particular $\varphi'(\hat J)=-f(\bar\varsigma)\bar\varsigma^3/(2h)=-\omega$, $|\varphi''|\le\bar\varphi_2$ and $|\varphi'''|\le\bar\varphi_3$ on the window.

**Step 5: second order, part (ii).** By Taylor's theorem with Lagrange's remainder on the window (it contains every point between $\hat J$ and $y$),
$$\begin{aligned}\big|\varphi(y)-\varphi(\hat J)+\omega(y-\hat J)\big|&\le\tfrac12\bar\varphi_2(y-\hat J)^2\\&\le\tfrac12\bar\varphi_2\Lambda_i^2s^2 .\end{aligned}$$
For arm 1 take $y=y_1^+$, so $-\omega(y-\hat J)=s\,\omega a_1-s^2\omega k_1-\omega \bar z_1$. Since $\omega\ge0$ and $0\le \bar z_1\le s^3T_1\le s^2s_{\max}T_1$, this is at least $s\,\omega a_1-s^2\omega k_1-s^2s_{\max}\omega T_1$. Keeping the remainder with the sign that lowers the bound gives the first line of \ref{ray-second}. For arm 0 take $y=y_0^-$, so $-\omega(y-\hat J)=s\,\omega a_0-s^2\omega k_0+\omega \bar z_0\le s\,\omega a_0-s^2\omega k_0+s^2s_{\max}\omega T_0$. Keeping the remainder with the sign that raises the bound gives the second line. Subtract:
$$\begin{aligned}&\varphi(y_1^+)-\varphi(y_0^-)\\&\ge s\,\omega(a_1-a_0)-s^2\Big(\omega(k_1-k_0)\\&\quad+s_{\max}\omega(T_0+T_1)\\&\quad+\tfrac12\bar\varphi_2(\Lambda_0^2+\Lambda_1^2)\Big).\end{aligned}$$
Every term is a continuous, hence bounded, function of $(\theta,\hat x)$ (Step 8). Average over directions given $\theta$, then over $\theta$: positive weights preserve the inequality, and Fubini's theorem allows the order ([[tool-integrals]]). By Step 3 the left side becomes $\underline C_1(s)-\overline C_0(s)$, and the right side becomes $s\Delta\dot c-s^2\Xi_2$. The first inequality of (ii) is \ref{sandwich}.

**Step 6: third order, part (iii).** Taylor's theorem one order higher gives
$$\begin{aligned}&\big|\varphi(y)-\varphi(\hat J)+\omega(y-\hat J)-\tfrac12\varphi''(\hat J)(y-\hat J)^2\big|\\&\le\tfrac16\bar\varphi_3|y-\hat J|^3\le\tfrac16\bar\varphi_3\Lambda_i^3s^3 .\end{aligned}$$
With $y-\hat J=-s\,a_i+d$, $(y-\hat J)^2-s^2a_i^2=d(d-2s\,a_i)$. Using the two bounds of Step 2 on $|d|$,
$$\begin{aligned}|d(d-2s\,a_i)|&\le|d|\,(|d|+2s|a_i|)\\&\le s^2(|k_i|+s_{\max}T_i)\\&\quad\times s\,(s_{\max}|k_i|+s_{\max}^2T_i+2|a_i|)\\&=s^3\Lambda^{\rm sq}_i .\end{aligned}$$
So $\tfrac12\varphi''(\hat J)(y-\hat J)^2=\tfrac12\varphi''(\hat J)s^2a_i^2+\delta'$ with $|\delta'|\le\tfrac12|\varphi''(\hat J)|\Lambda^{\rm sq}_is^3$. The linear term is $s\,\omega a_i-s^2\omega k_i-\omega\zeta$. This is \ref{ray-third}. For arm 1 at $y_1^+$, $\zeta=\bar z_1$ and $-\omega \bar z_1\ge-s^3\omega T_1$; for arm 0 at $y_0^-$, $\zeta=-\bar z_0$ and $+\omega \bar z_0\le s^3\omega T_0$. Bound $\varphi(y_1^+)$ from below and $\varphi(y_0^-)$ from above, charging every $s^3$ term in the direction that hurts. Subtract and average as in Step 5. The $s^2$ terms give $-s^2\big(\mathcal K_1-\mathcal K_0-\tfrac12\langle\varphi''(\hat J)(a_1^2-a_0^2)\rangle\big)=-s^2\chi_2$, and the $s^3$ terms give $-s^3\Xi_3$.

**Step 7: exact second order, part (iv).** Apply Step 6 to the true unit cost $\hat y_i$, where $\zeta=z_i$ with $|\omega z_i|\le s^3\omega T_i$, now with absolute values on both sides:
$$\begin{aligned}&\Big|\varphi(\hat y_i)-\varphi(\hat J)-s\,\omega a_i-s^2\big(\tfrac12\varphi''(\hat J)a_i^2-\omega k_i\big)\Big|\\&\le s^3\big(\omega T_i+\tfrac12|\varphi''(\hat J)|\Lambda^{\rm sq}_i+\tfrac16\bar\varphi_3\Lambda_i^3\big).\end{aligned}$$
Average (Step 3 gives $\langle\varphi(\hat y_i)\rangle=C(K+s\hat D_i)$), subtract the two arms and use the triangle inequality: the two error bounds add up to $s^3\Xi_3$. This is (iv). Dividing by $s^2$ and letting $s\to0$, $(\Delta C(s)-s\Delta\dot c)/s^2\to-\chi_2$.

**Step 8: finite constants and an admissible radius, part (i).** The entries of $P_H(K,\theta)$, $P^{(1)}(\hat D_i)$, $P^{(2)}(\hat D_i)$, $G_K(\theta)$, $V_{j3}$ and $V_{j4}$ are polynomials in the entries of $A(\theta)$ and $B(\theta)$, so they are continuous in $\theta$. Hence $\hat J$, $a_i$, $k_i$ (quadratic forms) and $T_i$ (operator norms, sums and products) are continuous on the compact set $\Theta\times\mathbb S^{n-1}$, and so are $\bar\varsigma$ (because $\hat J>0$), $\omega$ and $\varphi''(\hat J)$ (because $f$, $f'$, $f''$ are jointly continuous on the annulus). $\bar\varphi_2$ and $\bar\varphi_3$ are maxima of jointly continuous functions over windows with continuous ends, so they are continuous by Berge's theorem ([[tool-compactness]]). Every integrand above is therefore bounded and Borel, and every aggregate is finite.

For admissibility: $\gamma_i$ and $T_i$ are nondecreasing in $s_{\max}$, so $\Lambda_i$ is, and if $s_{\max}\Lambda_i(s_{\max})\le\tfrac12\hat J$ then $s'\Lambda_i(s')\le s_{\max}\Lambda_i(s_{\max})\le\tfrac12\hat J$ for $0<s'<s_{\max}$. For existence, let $\bar\Lambda$ be the maximum over $(\theta,\hat x,i)$ of $\Lambda_i$ evaluated at $s_{\max}=1$ (finite by continuity and compactness), and $\hat J_{\min}=\min_{\theta,\hat x}\hat J>0$ (attained, and positive because $P_H\succ0$). If $\bar\Lambda=0$, $s_{\max}=1$ is admissible. Otherwise $s_{\max}=\min\{1,\hat J_{\min}/(2\bar\Lambda)\}$ satisfies $s_{\max}\Lambda_i(s_{\max})\le s_{\max}\bar\Lambda\le\tfrac12\hat J_{\min}\le\tfrac12\hat J$.

**Step 9: the radius, part (v).** Let $\Delta\dot c>0$. If $\Xi_3>0$, $p(s)=\Xi_3s^2+\chi_2s-\Delta\dot c$ is an upward parabola with $p(0)<0$ and roots of product $-\Delta\dot c/\Xi_3<0$, so $p<0$ exactly on $[0,s_\star)$ ([[tool-taylor]]). If $\Xi_3=0$ and $\chi_2>0$, $p(s)<0$ exactly for $s<\Delta\dot c/\chi_2=s_\star$. If $\Xi_3=0$ and $\chi_2\le0$, $p(s)<0$ for every $s\ge0$. In every case, for $0<s\le s_{\max}$ with $s<s_\star$, part (iii) gives $\underline C_1(s)-\overline C_0(s)\ge-s\,p(s)>0$, and the outer inequalities are those of [[t3-intervals]] (v).
:::

### Worked example: E1, with every constant {#example}

All numbers come from the engine `RL.coverage` (`constants()`, `radiusCheck()`, `scan()` and `quadError()` on the pinned E1, $32$ plant nodes $\times$ $128$ directions), rounded as shown. E1 is a chosen illustration: it is one of $17$ of the $1{,}536$ searched candidates ($1.1\%$) that meet the four main criteria of the declared search ([[t3-setting]]).

**Recall.** $K=[2.3689\ \ 3.0373]$, $h=10.161$, $C(K)=0.7000$, $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$. The radius is Rayleigh, $F(r)=1-e^{-r^2/2}$, the same on every ray.

#### One ray by hand

Take the ray of [[t3-edge]]'s worked example: the plant node $\theta=0.9931$ (node 11 of 32) and $\hat x=(1,0)$. The bracket itself is [[t3-intervals]]' subject. That page runs its recursion by hand at the plant $\theta=1$ with $H=2$. At E1's horizon it computes, for $\theta=1$ along $(1,0)$, the coefficients $a_1$ and $k_1$, the tail constant $T_1$ term by term, and the bracket's half-widths $\bar z_1$ along the step. It uses the plant $\theta=1$ exactly; this station uses the nearby quadrature node $0.9931$, so the digits differ slightly. Here $k_i$, $T_i$ and $y_i^\pm$ are inputs, and this example covers the Taylor and admissibility steps. The first line is from [[t3-edge]]; the others come from the recursion of [[t3-intervals]] at this node (engine `constants().perPair` and `perNode`):

- $\hat J=5.3983$, $\bar\varsigma=1.3720$, $\omega=0.06802$;
- $a_0=0.5218$, $a_1=1.0152$, $k_0=0.1138$, $k_1=0.5174$;
- at $s_{\max}=0.3085$: $\gamma=1.1009+0.3085\times0.2537=1.1792$, $T_0=0.0997$ and $T_1=0.0844$.

**Movement bounds.**

$$\begin{aligned}\Lambda_1&=1.0152+0.3085\times0.5174\\&\quad+0.3085^2\times0.0844\\&=1.0152+0.1597+0.0080\\&=1.1829,\\ \Lambda_0&=0.5218+0.0351+0.0095\\&=0.5664 .\end{aligned}$$

**Admissibility on this ray.** $s_{\max}\Lambda_1=0.3650$ and $s_{\max}\Lambda_0=0.1748$, both far below $\tfrac12\hat J=2.6992$. This ray uses only $13.5\%$ of its margin. (An exercise below finds the ray that uses all of it.) Its window is $[2.6992,\ 8.0975]$ and its annulus $[\sqrt{2/3},\sqrt2]\times1.3720=[1.1202,\ 1.9403]$.

**The curvature bounds, exactly.** For the Rayleigh radius with $\sigma=1$, $\varphi(y)=1-e^{-h/(2y)}$, and $h/2=5.0806$. ([[tool-taylor]] names the constant $h/(2\sigma^2)$ with a letter; on this route that letter has other meanings, so the station writes $h/2$.) In $u=h/(2y)$,

$$\begin{aligned}\varphi''&=\frac{u^3(2-u)e^{-u}}{(h/2)^2},\\ \varphi'''&=-\frac{u^4(u^2-6u+6)e^{-u}}{(h/2)^3}.\end{aligned}$$

At the parent, $u_0=h/(2\hat J)=0.9411$, so $\varphi''(\hat J)=0.01334$. The window $y\in[\tfrac12\hat J,\tfrac32\hat J]$ is $u\in[\tfrac23u_0,2u_0]=[0.6274,\ 1.8823]$. A maximum of $|\cdot|$ over an interval sits at an end or at an interior critical point.

- For $\varphi''$ the critical points are $u=3\pm\sqrt3$. Only $u=1.2679$ is inside, where $u^3(2-u)e^{-u}=0.41994$, more than at either end. So $\bar\varphi_2=0.41994/(h/2)^2=0.01627$.
- For $\varphi'''$ the critical points are $0.9358$, $3.3054$ and $7.7588$. Only $0.9358$ is inside, with value $0.3793$, against $0.2176$ at $u=0.6274$ and $3.3458$ at $u=1.8823$. So $\bar\varphi_3=3.3458/(h/2)^3=0.02551$, attained at the window's end $y=\tfrac12\hat J$.

**Square corrections.**

$$\begin{aligned}\Lambda^{\rm sq}_1&=(0.5174+0.3085\times0.0844)\\&\quad\times(2.0304+0.1597+0.0080)\\&=0.5435\times2.1981=1.1946,\\ \Lambda^{\rm sq}_0&=0.1446\times1.0882=0.1574 .\end{aligned}$$

**The ray at $s=0.2$, arm 1.** The engine's bound values are $y_1^+=5.21622$, true $5.21583$ and $y_1^-=5.21572$, so the ray coverages are $\varphi(y_1^+)=0.622431\le0.622458\le0.622466$. Now the proof's lower bounds, from $\varphi(\hat J)=0.609820$ and $s\,\omega a_1=0.013812$:

- second order: the bracket of \ref{ray-second} is $\omega k_1+s_{\max}\omega T_1+\tfrac12\bar\varphi_2\Lambda_1^2=0.035199+0.001770+0.011382=0.048351$, so the bound is $0.609820+0.013812-0.04\times0.048351=0.621697$;
- third order: the exact $s^2$ coefficient is $\tfrac12\varphi''(\hat J)a_1^2-\omega k_1=0.006876-0.035199=-0.028323$, and the $s^3$ error is $\omega T_1+\tfrac12|\varphi''(\hat J)|\Lambda^{\rm sq}_1+\tfrac16\bar\varphi_3\Lambda_1^3=0.005738+0.007970+0.007038=0.020745$, so the bound is $0.623632-0.001133-0.000166=0.622333$.

So $0.621697\le0.622333\le0.622431$: second-order bound, third-order bound, certificate, in that order. For arm 0 at the same step, $\varphi(y_0^-)=0.616683$, below the upper bounds $0.616797$ (second order) and $0.616751$ (third order). On this ray the certified difference is $0.005747$ and the third-order bound keeps $0.005582$ of it.

#### The whole law

**Rates.** $\dot c_0=0.026420$ and $\dot c_1=0.037594$, so $\Delta\dot c=0.011174$.

**The admissible radius.** $s_{\max}=0.3085$, the engine's largest radius that is admissible over all of $\Theta$, ends included. That is established by a **numerical** check (a refinement, not a proof). It is set by the lightest plant, $\theta=0.5$ (\ref{rigor} says how it is found).

**Curvature, tail and remainder aggregates** (at $s_{\max}=0.3085$):

- $\mathcal K_0=0.008126$ and $\mathcal K_1=0.020537$, so $\mathcal K_1-\mathcal K_0=0.012411$;
- $\mathcal T_0=0.060504$ and $\mathcal T_1=0.016657$;
- $\Phi_0=0.014275$ and $\Phi_1=0.013066$.

**$\Xi_2$, term by term** (four significant digits):

$$\begin{aligned}\Xi_2&=0.01241+0.3085\times0.07716\\&\quad+\tfrac12\times0.02734\\&=0.01241+0.02381+0.01367\\&=0.04989 .\end{aligned}$$

The second-order radius is $\Delta\dot c/\Xi_2=0.2240$.

**$\chi_2$.** $\langle\varphi''(\hat J)a_1^2\rangle=0.004985$ and $\langle\varphi''(\hat J)a_0^2\rangle=0.002925$, so

$$\chi_2=0.012411-\tfrac12\times0.002061=0.011380 .$$

**$\Xi_3$, term by term.**

$$\begin{aligned}\Xi_3&=0.07716+0.009686+0.009655\\&=0.09650 .\end{aligned}$$

The tail is $80\%$ of it. Most of that comes from the light plants: at the node $\theta=0.5027$, $T_0=23.6$, against $0.10$ at $\theta=0.9931$.

**The radius.** $\chi_2>0$, so the rationalized form is the stable one:

$$\begin{aligned}\sqrt{\chi_2^2+4\Xi_3\Delta\dot c}&=\sqrt{0.00012951+0.00431325}\\&=\sqrt{0.00444276}=0.066654,\\ s_\star&=\frac{2\times0.0111741}{0.0113804+0.066654}\\&=\frac{0.0223481}{0.0780344}=0.2864 .\end{aligned}$$

The textbook form gives the same digits here. Since $s_\star<s_{\max}=0.3085$, **the guarantee covers $0<s<0.2864$**, and $s_\star$ binds. The refinement pays: $0.2864$ against $0.2240$ from $\Xi_2$.

**Checks at four steps** (`radiusCheck()`: true difference, certificate difference, second-order bound, third-order bound):

- $s=0.1$: $0.0010029$; $0.0009989$; $0.0006185$; $0.0009071$;
- $s=0.2$: $0.0017747$; $0.0017415$; $0.0002393$; $0.0010076$;
- $s=s_\star$: $0.0022536$; $0.0021525$; $-0.0008917$; $0$;
- $s=s_{\max}$: $0.0023482$; $0.0022207$; $-0.0013018$; $-0.0004704$.

Every row is ordered bound $\le$ certificate $\le$ truth, and every bound value stayed in its window (`annulusOK`).

**Beyond the radius.** The scan puts the end of the certificate at $s_{\rm cert}=0.7296$ and the end of the true advantage at $s_{\rm end}=0.9746$.

**Accuracy.** The numbers above are exact, to rounding, for the $32\times128$ quadrature law, which is itself a finite law that the theorem covers. The one exception is $s_{\max}$: it is smaller than that law's own largest admissible radius, because it must also pass a separate check over all of $\Theta$ (\ref{rigor}). As estimates for the continuous law, the engine's refinement estimate (`quadError`) is about $10^{-16}$ for $\dot c_i$, $\mathcal K_i$ and $\chi_2$, $\pm1.5\times10^{-6}$ for $\Xi_2$, $\pm2.0\times10^{-6}$ for $\Xi_3$ and $\pm2.4\times10^{-6}$ for $s_\star$. These are estimates, not bounds. An earlier estimate of this kind, for $s_{\max}$, turned out to be too small (\ref{rigor}).

#### E1c: where $s_{\max}$ binds

E1c is the conflict variant: $\dot c_0=-0.091130<0<\dot c_1=0.086470$, so $\Delta\dot c=0.17760$. It is one of only $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five criteria, and it was found only **after** the search was amended to re-scan candidates whose advantage outlasted the first scan cap.

- $\mathcal K_1-\mathcal K_0=0.16057-0.12151=0.039060$;
- $\mathcal T_0+\mathcal T_1=0.80084+0.79714=1.5980$;
- $\tfrac12(\Phi_0+\Phi_1)=\tfrac12(0.15583+0.12533)=0.14058$.

Then, at $s_{\max}=0.05847$:

$$\begin{aligned}\Xi_2&=0.039060+0.093431+0.14058=0.27307,\\ \chi_2&=0.039060-0.005342=0.033718,\\ \Xi_3&=1.5980+0.25555+0.20512=2.0587,\\ s_\star&=0.2856 .\end{aligned}$$

But $s_{\max}=0.05847<s_\star$, so **admissibility binds**, and the guarantee covers $0<s<0.0585$. The binding ray is at the **lightest mass**, the end $\theta=0.25$ of the plant range, in direction $105.38^\circ$, arm 0. There $|a_0|=6.66$, $k_0=39.5$ and $T_0=1305$ make the unit cost move fast: $\Lambda_0=13.43$, of which the tail term $s_{\max}^2T_0$ is $4.46$. At $s=0.03$ the true difference is $0.0052992$, the certificate $0.0052883$, and the bounds $0.0050822$ and $0.0052420$. At $s=s_{\max}$ they are $0.010280$, $0.010200$, $0.0094504$ and $0.0098571$. The certificate ends at $s_{\rm cert}=0.6997$, and the true advantage lasts until $s_{\rm end}=22.90$.

### See it: the race between the bounds and the truth {#figure}

::: figure {#fig-race}
{{radius-race}}
E1 or E1c, on a log axis in the step length $s$. Green: the true difference $\Delta C(s)$. Black: the certificate difference $\underline C_1-\overline C_0$. Gray dashed: the second-order bound $s\Delta\dot c-s^2\Xi_2$. Pink: the third-order bound $s\Delta\dot c-s^2\chi_2-s^3\Xi_3$. The bounds are solid up to $s_{\max}$ and dotted beyond, where the theorem claims nothing. The shaded range is the guarantee $0<s<\min\{s_{\max},s_\star\}$. With “difference $\div s$” every curve starts at $\Delta\dot c$, so the first-order term is visible as their common starting height. Every $s_\star$ shown is **numerical** (\ref{rigor}). The readout gives the ratios of the radii, and its slider reads all four curves at one $s$. E1c is the conflict example found only after the search was amended (0.2% of candidates).
:::

### How conservative is the radius? {#conservatism}

Two reference lengths measure the radius: $s_{\rm cert}$, the first step at which the certificate itself stops certifying, and $s_{\rm end}$, the first step at which the true advantage ends. These ratios **depend on the family generator**. They are illustrations, not properties of the theorem (audit B3).

**On the pinned examples** (engine):

- **E1:** $s_\star/s_{\rm cert}=0.393$ and $s_\star/s_{\rm end}=0.294$. But E1 was **ranked** by the largest $s_\star/s_{\rm end}$ among the candidates that met the criteria (under the engine's earlier, node-only $s_{\max}$), so its second ratio is selected, not typical.
- **E1c:** $s_\star/s_{\rm cert}=0.408$, but $s_{\max}$ binds. The guarantee is $0.0585$, which is $0.084$ of $s_{\rm cert}$ and $0.0026$ of $s_{\rm end}$.

**On the 20 seeded families of the engine's radius test** (`tests/radius.test.js`, seeds $20261123+k$ for $k=0,\dots,19$; the criterion $\Delta\dot c>0$ and the scan cap $100(\|K\|_F+1)$ were declared before running):

- $10$ families have $\Delta\dot c>0$, and $s_{\max}$ binds in none of them;
- $s_\star/s_{\rm cert}$ has median $0.21$, quartiles $0.18$ and $0.23$, and range $0.15$–$0.29$;
- $s_\star/s_{\rm end}$ ranges from $0.02\%$ to $5.2\%$. One family's advantage outlasted the cap. Its median is $0.49\%$ over the 9 uncensored families, and $0.34\%$ with the censored one counted at its bound.

**From the notes and the audit**, quoted with their scope:

- **On the notes' generator,** $s_\star/s_{\rm cert}$ had median $0.19$–$0.25$, and the radius was a median $0.9$–$1.4\%$ of $s_{\rm end}$. The $n=2$ share excluded 41 of 187 families whose advantage outlasted the scan, which biases it upward; the notes give no censoring count for $n=3$.
- **On the audit's four generators,** $s_\star/s_{\rm cert}$ had median $0.24$–$0.29$, and $s_\star/s_{\rm end}$ had median $1.7$–$5.8\%$.

**Reading.** The ratio to the certificate's own limit is fairly stable, a fifth to a quarter on random families. E1 and E1c sit higher. The share of the advantage range is not stable at all: from $0.02\%$ to $29\%$ across these families. “One to two percent” is a fact about one generator, not about the theorem.

**Where the slack is.**

1. **Inside the certificate.** It stops long before the truth ($s_{\rm cert}/s_{\rm end}$ has median $0.022$ on the seeded families), because the tail of [[t3-intervals]] is an absolute value charged to both arms.
2. **In the crude tail.** The certificate uses the per-direction remainder $\hat x^\top\overline Z_H\hat x$, and the theorem replaces it by $s^3T_i$. On the worked ray above, for arm 1 at $s=s_{\max}$, these are $9.40\times10^{-4}$ and $2.48\times10^{-3}$. In E1 the tail is $80\%$ of $\Xi_3$; the audit's median share was $46\%$.
3. **In the suprema.** $\bar\varphi_2$ and $\bar\varphi_3$ pay for the worst point of the whole window, even when the step stays near $\hat J$.

### Numerical versus rigorous {#rigor}

The theorem is a proof. A **computed** $s_\star$ is a number, and every $s_\star$ shown on this page is **numerical** (audit B4). Three kinds of evidence must stay apart.

**Exact for the quadrature law.** The engine replaces the continuous law (uniform $\theta$ on $[0.5,\ 2.5]$, uniform directions) by $32$ Gauss–Legendre plant nodes times $128$ equally spaced directions. That discrete law is itself allowed by the theorem's domain. For it, every aggregate is a finite sum, $\bar\varphi_2$ and $\bar\varphi_3$ are exact (closed-form critical points, as above), and $s_{\max}$ is admissible at every pair. What is not rigorous even here is the arithmetic: float64, with no interval enclosure.

**How $s_{\max}$ is obtained: admissibility over all of $\Theta$.** Admissibility must hold for every plant in $\Theta$ and every direction of the support, not only at the quadrature nodes. The engine takes $s_{\max}$ as the smaller of two radii:

- the largest radius admissible at the $32\times128$ quadrature pairs, found by bisection: $0.3135$ for E1 and $0.0632$ for E1c;
- the largest radius admissible on a separate dense check: $\theta$ on a uniform grid that includes **both ends** of $\Theta$, and directions on a dense half circle. At each level the worst rays are refined by a golden-section search in $\theta$ and in the direction angle, and both grids are doubled until the radius changes by at most $10^{-4}$ relative. For both examples two levels ($65\times128$ and $129\times256$) agree, and the radius is $0.3085$ for E1 and $0.0585$ for E1c.

The dense check binds in both examples, at the **lightest mass**, the lower end of the plant range: $\theta=0.5$ at $102.59^\circ$ for E1 and $\theta=0.25$ at $105.38^\circ$ for E1c, arm 0 in both. That end plant is not a Gauss–Legendre node, which is why the node radius is too large. The dense check is **numerical**: a refinement, not a proof. A rigorous radius for the continuous law would need cells in $\theta$ with interval enclosures, as in the rigorous route below.

**A correction, credited.** The engine used to check admissibility only at the nodes, and it reported the node radii $0.3135$ and $0.0632$. Those are admissible for the quadrature law but not for the continuous law. Their refinement estimates ($\pm0.0037$ and $\pm0.0035$) were too small to reveal it. The first draft of this station found the gap with an independent check on a denser finite law (201 plants including both ends, times 512 directions), which gave $0.30855$ and $0.058468$. The engine engineer then added the dense check above (engine round 3; `examples/REPRODUCED.md`, "Correction, 2026-11-24"), which reproduces both to six digits. Every constant that depends on $s_{\max}$ was recomputed: $s_\star$ moved from $0.2847$ to $0.2864$ in E1, and E1c's guarantee from $0.0632$ to $0.0585$. The rates, $\chi_2$, $s_{\rm cert}$ and $s_{\rm end}$ do not depend on $s_{\max}$ and did not change. E1 and E1c were selected under the old radii; the selection criteria still hold.

**Estimates for the continuous law.** Apart from $s_{\max}$, the aggregates are quadrature sums with no error bound. `quadError` compares them with a refined quadrature, and the comparison is an estimate: about $\pm2.4\times10^{-6}$ for E1's $s_\star$ and $\pm1.1\times10^{-5}$ for E1c's.

**Rigorous, for Rayleigh radii.** Auditor B implemented a rigorous route (`audit/checks/b/b4_rigorous_sstar.py`, built on `stage3_lib.py`).

- The suprema $\bar\varphi_2$, $\bar\varphi_3$ are exact, from the window ends and the interior critical points.
- $S_{Hk}$, $V_{j3}$, $V_{j4}$, the $2\times2$ operator norms, $\omega$ and $\varphi''(\hat J)$ are enclosed in interval arithmetic (80 bits).
- Direction averages are exact sums for a finite direction law. For uniform directions, the signed integrands of $\Delta\dot c$ and $\chi_2$ use the midpoint rule with its error term: $\Delta\alpha^3/24$ times the largest absolute second derivative of the integrand on the cell, where $\Delta\alpha$ is the cell width in the direction angle. $\Xi_3$ and admissibility use cellwise enclosures.
- Admissibility is verified in intervals.
- The radius is $s_\star^{\rm lo}=s_\star(\Delta\dot c^{\rm lo},\chi_2^{\rm hi},\Xi_3^{\rm hi})$, valid because $s_\star$ increases in $\Delta\dot c$ and decreases in $\chi_2$ and $\Xi_3$.

On a 32-direction grid it matched the float radius to $10^{-13}$, and with uniform directions on 1,024 cells it kept $0.986$–$0.992$ of it, a loss of at most $1.5\%$. A continuous $\theta$ would also need cells in $\theta$, which nobody has implemented. The engine does not implement this route.

**One more numerical path.** For radial laws without closed forms, the suprema come from a 201-point grid with a $1\%$ margin. On E1 that path gives $s_\star=0.28627$ against the exact $0.28639$. The audit found the grid never below the exact supremum on its 380 families, but a density with a sharp feature between grid points can defeat any fixed grid.

### Non-examples {#non-examples}

**A step beyond $s_\star$: the bound gives up, the certificate does not.** In E1 at $s=s_{\max}=0.3085$, just beyond $s_\star=0.2864$, both bounds are negative ($-0.0013018$ and $-0.0004704$), so the theorem guarantees nothing there. Yet the certificate is $+0.0022207$ and the truth $+0.0023482$. Further out, at $s=0.8$, beyond $s_{\rm cert}$, **the certificate fails** ($-0.0011539$) **while the truth still favours targeting** ($+0.0015457$). Only at $s=1$ does targeting lose ($-0.000275$). The radius is a sufficient condition. Failing it is not evidence against targeting.

**The archived steps are far beyond any such radius.** The recorded studies evaluate on a fixed-radius circle grid, which falls outside this theorem's domain (no radial density). Their companion analysis is the circle note's Theorem C, not Theorem `stage3_radius` (audit B3).

- Evaluated at the archived steps, neither the circle analogue of this bound nor the radial-scale version with a lognormal radius was positive in **any of the 57** nonzero first-round pairs.
- Under the continuous circle law, the exact certificate passed in 21 of them, and the true advantage held in 35.
- The steps are not local. Under the circle law they moved an eigenvalue of a plant's cost matrix by a median two thirds of its gap to $h$. In the lognormal version, the worst-case third-order remainder was a median 70–100 times the first-order advantage.

So the theorem describes the mechanism and gives a small-step guarantee. It is not a certificate for the recorded steps.

### Assumptions and where they enter {#assumptions}

- **$P_H(K,\theta)\succ0$ for every plant.** $\hat J>0$, so $\bar\varsigma$ and the window are defined (Step 2), and $\hat J_{\min}>0$ gives an admissible radius (Step 8).
- **$\Theta$ compact; $A$, $B$ continuous.** Every constant is continuous on a compact set, hence finite, and $\bar\Lambda$ and $\hat J_{\min}$ exist (Step 8). On a finite plant set this is automatic.
- **A $C^2$ radial density on the annulus, jointly continuous, defined for every direction.** $\varphi$ is three times continuously differentiable on the window (Step 4); $\omega$, $\varphi''(\hat J)$, $\bar\varphi_2$ and $\bar\varphi_3$ are continuous (Step 8). The first derivative of the density enters $\varphi''$, the second enters $\varphi'''$. Off the annulus the radius law is arbitrary.
- **A measurable direction law.** The averages are defined (Steps 5–7).
- **The start law does not depend on the gain.** $\varphi$ is the same function before and after both steps (Step 3).
- **An admissible $s_{\max}$, chosen first.** The window (Step 2) and every constant that contains $s_{\max}$. The guarantee needs **both** $s\le s_{\max}$ and $s<s_\star$.
- **$D_0\ne0$, $D_1\ne0$.** So that the unit directions exist.
- **Not used.** $M_\lambda>\epsilon_B$ and the threshold mean $\bar g_h$ (they enter only in [[t3-structural]]); $f_J(h)>0$ as a separate hypothesis (it follows from $\Delta\dot c>0$); a density in $\theta$; a lower bound on $|\partial_\theta J|$; anything about how the training law was chosen beyond the two directions it produced.

### Status {#status}

- **Proved in the notes.** The explicit-radius note proves Theorem 1 (second order, with Corollary A), Theorem 2 (third order) and Theorem P (continuous plant laws, including the existence of an admissible radius). The extension to radial-scale laws ([Radial]) is a one-paragraph argument there. The exactness of $-\chi_2$ is one line. The proof above writes every step out.
- **Audited by an agent.** Auditor B (`audit/links-5-7.md`) re-derived every formula and found the theorem **correct**, with fixes B2, B7, B8, B9 and B10, the evidence caveat B3 and the rigour caveat B4. Independent code found no violation in 380 families (about 15,400 step lengths), and a 40-digit check confirmed that $-\chi_2$ is the exact second-order coefficient. This is an independent agent's check, not the author's. The source status stays **pending**.
- **Checked numerically.** The engine's tests check both inequalities on 20 seeded families, with exact and with grid suprema, and $-\chi_2$ by Richardson extrapolation (`tests/radius.test.js`). E1 and E1c above, and the figures' checks. Passing checks are evidence, not a proof.
- **Report text pending the author's revision** for B2, B3, B4, B7, B8, B9 and B10.

### Exercises {#exercises}

::: question
**Reader task 5: the annulus and the half.** (a) Starting from admissibility, show that every bound value lies in $[\tfrac12\hat J,\tfrac32\hat J]$, and derive the radii $\sqrt{2/3}\,\bar\varsigma$ and $\sqrt2\,\bar\varsigma$. (b) Why is the window written relative to $\hat J$, and what would change with $\tfrac14\hat J$ in place of $\tfrac12\hat J$? (c) Name the two jobs of the window, and say which one E1's Gaussian starts do not need.
---
(a) $|y-\hat J|\le s|a_i|+s^2|k_i|+s^3T_i\le s\Lambda_i\le s_{\max}\Lambda_i\le\tfrac12\hat J$, using $s\le s_{\max}$ twice. So $\tfrac12\hat J\le y\le\tfrac32\hat J$. Since $r=\sqrt{h/y}$ decreases in $y$, $y=\tfrac32\hat J$ gives $r=\sqrt{h/\hat J}\sqrt{2/3}=\sqrt{2/3}\,\bar\varsigma$, and $y=\tfrac12\hat J$ gives $\sqrt2\,\bar\varsigma$.

(b) Relative to $\hat J$, the window's image is a fixed multiple of each ray's own $\bar\varsigma$, so one annulus shape serves every ray, which is how the density assumption is phrased. With $\tfrac14\hat J$ ($\eta=\tfrac14$): admissibility $s_{\max}\Lambda_i\le\tfrac14\hat J$, a smaller $s_{\max}$; window $[0.75,1.25]\hat J$; annulus $[1/\sqrt{1.25},1/\sqrt{0.75}]\bar\varsigma=[0.894,1.155]\bar\varsigma$; smaller $\bar\varphi_2,\bar\varphi_3$. Any $\eta\in(0,1)$ gives a valid theorem with different constants.

(c) Positivity ($y>0$, so the certificate sets are star-shaped and the ray formula applies) and a compact annulus (where the density is assumed $C^2$, so $\bar\varphi_2,\bar\varphi_3$ are finite). For Gaussian starts $\varphi$ is smooth on all of $(0,\infty)$ with derivatives tending to $0$ at $0$, so finiteness does not need the window. Positivity still does, and the theorem must also cover laws that are smooth only on the annulus.
:::

::: question
**Reader task 6: signed at second order, worst case at third.** (a) Why does $\chi_2$ contain no absolute value, while $\Xi_2$ contains $\tfrac12(\Phi_0+\Phi_1)$? (b) What does part (iv) say about how much better any bound of this form could be at second order? (c) Why is $s_\star$ written in rationalized form, and when should a program use the other form?
---
(a) In Move 5 the curvature of $\varphi$ enters through a supremum, $\tfrac12\bar\varphi_2\Lambda_i^2$, which has no sign, so it must be charged against each arm in the direction that hurts; after subtracting, the two charges add. In Move 6 the second-order Taylor term is evaluated at $\hat J$, where $\varphi''(\hat J)$ is a signed number, and the $s^2$ part of $(y-\hat J)^2$ is exactly $s^2a_i^2$. So the $s^2$ coefficient of each arm is exact, $\tfrac12\varphi''(\hat J)a_i^2-\omega k_i$, and the arms are subtracted, not added. Only what is left, the tail, the square correction and the cubic remainder, is of order $s^3$ and needs a worst case.

(b) $\Delta C(s)\le s\Delta\dot c-s^2\chi_2+s^3\Xi_3$. A lower bound $s\Delta\dot c-s^2c-Ms^3$ with $c<\chi_2$ would give $(\chi_2-c)s^2\le(M+\Xi_3)s^3$, false for small $s$. So $\chi_2$ cannot be improved; only the $s^3$ constant can.

(c) The quadratic formula $(-\chi_2+\sqrt{\chi_2^2+4\Xi_3\Delta\dot c})/(2\Xi_3)$ multiplied above and below by $\chi_2+\sqrt{\cdot}$ gives $2\Delta\dot c/(\chi_2+\sqrt{\cdot})$, valid for both signs of $\chi_2$, with the right limit $\Delta\dot c/\chi_2$ as $\Xi_3\to0$. In floating point, for $\chi_2\ge0$ the textbook numerator subtracts two nearly equal numbers when $4\Xi_3\Delta\dot c\ll\chi_2^2$, and the rationalized form avoids it. For $\chi_2<0$ the rationalized denominator is the subtraction, and the textbook form is accurate. In E1, $\chi_2=0.01138>0$.
:::

::: question
**E1's radius by hand.** With $\Delta\dot c=0.011174$, $\chi_2=0.011380$, $\Xi_3=0.096501$ and $\Xi_2=0.049889$, compute $s_\star$ by both forms and $\Delta\dot c/\Xi_2$. Then evaluate the third-order bound at $s=0.2$ and compare it with the certificate difference $0.0017415$.
---
$\chi_2^2=0.00012951$ and $4\Xi_3\Delta\dot c=0.00431325$, so the square root is $\sqrt{0.00444276}=0.066654$. Rationalized: $0.0223481/(0.0113804+0.066654)=0.0223481/0.0780344=0.2864$. Textbook: $(0.066654-0.0113804)/0.193003=0.0552736/0.193003=0.2864$. (With the inputs rounded to five digits as in the question, the same steps give $0.2864$ to four digits.) Second order: $0.011174/0.049889=0.2240$. At $s=0.2$: $0.2\times0.011174-0.04\times0.011380-0.008\times0.096501=0.0022348-0.0004552-0.0007720=0.0010076$, below the certificate's $0.0017415$, which is below the truth $0.0017747$.
:::

::: question
**The ray that sets $s_{\max}$.** In E1 the binding ray is the lightest plant $\theta=0.5$ (the end of the range), direction $102.59^\circ$, arm 0, with $\hat J=1.94673$, $a_0=0.65653$, $k_0=0.36560$ and $T_0=25.0554$ at $s_{\max}=0.308548$. Compute $\Lambda_0$ and $s_{\max}\Lambda_0$, compare with $\tfrac12\hat J$, and say which term of $\Lambda_0$ decides $s_{\max}$. What does that say about where the theorem is loose?
---
$\Lambda_0=0.65653+0.308548\times0.36560+0.308548^2\times25.0554=0.65653+0.11281+2.38532=3.15466$, and $s_{\max}\Lambda_0=0.97336=\tfrac12\hat J$: this ray uses all of its margin, which is why $s_{\max}$ is where it is. The tail term $s_{\max}^2T_0=2.39$ is $76\%$ of $\Lambda_0$, against $0.66$ for the first-order movement. $T_0$ is the crude operator-norm tail of [[t3-intervals]], large at light plants because $\gamma^{2(H-1-j)}$ amplifies the injected terms. A tighter tail would raise $s_{\max}$ and shrink $\Xi_3$; in E1, where $s_\star$ binds, the second would matter more.
:::

::: question
**The largest $s_{\max}$ is not the best.** In E1 the engine's “balanced” choice is $s_{\max}=0.29195$, at which $s_\star=0.29195$ too, against $s_\star=0.28639$ at the largest admissible $s_{\max}=0.30855$. Explain why lowering $s_{\max}$ raises $s_\star$, and why the balanced choice maximizes $\min\{s_{\max},s_\star\}$.
---
$\Xi_3$ contains $\mathcal T_i$, $\Lambda^{\rm sq}_i$ and $\Lambda_i^3$, all nondecreasing in $s_{\max}$ (through $\gamma_i$, $T_i$ and the explicit $s_{\max}$), while $\Delta\dot c$ and $\chi_2$ do not depend on it. $s_\star$ decreases in $\Xi_3$, so it increases as $s_{\max}$ decreases. The guarantee $\min\{s_{\max},s_\star(s_{\max})\}$ is then the minimum of an increasing and a decreasing function of $s_{\max}$, largest where they cross: $s_{\max}=s_\star(s_{\max})=0.29195$, a $1.9\%$ gain over $0.28639$. In E1c the largest admissible radius is already below $s_\star$, so the balanced choice is the largest one.
:::

::: question
**Which inequality certifies more?** In E1c, $\Delta\dot c/\Xi_2=0.6504$ while $s_\star=0.2856$. Both inequalities of the theorem hold for $s\le s_{\max}$. What range do they certify together, and why can the “refined” radius be shorter?
---
Each bound is positive on its own range, so together they certify $0<s<\min\{s_{\max},\max(s_\star,\Delta\dot c/\Xi_2)\}$, when $\Xi_2>0$. In E1c both radii exceed $s_{\max}=0.0585$, so the guarantee is still $0.0585$. The refined bound trades the second-order worst case for a third-order one: $\Xi_3=2.06$ multiplies $s^3$, and once $s$ is large enough for $s\,\Xi_3$ to exceed $\Xi_2-\chi_2$, the cubic costs more. In E1, $s_\star=0.2864$ beats $0.2240$.
:::

::: question
**Where F2 hides.** Show that if $f_J(h)=0$, then $\dot c_0=\dot c_1=0$. Which part of the theorem becomes empty, and why does [[t3-structural]] need $f_J(h)>0$ as an explicit hypothesis?
---
$\omega=f(\bar\varsigma)\bar\varsigma^3/(2h)=\bar\varsigma^2\cdot\big(f(\bar\varsigma)\bar\varsigma/(2h)\big)$, and $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ is an average of a nonnegative function. If it is $0$, the function vanishes on almost every ray, so $\omega=0$ there and $\dot c_i=\langle\omega a_i\rangle=0$. Part (v) needs $\Delta\dot c>0$, so it is empty; parts (ii)–(iv) remain true. [[t3-structural]] replaces $\Delta\dot c$ by the lower bound $f_J(h)\|\hat D_1-\hat D_0\|_F(M_\lambda-\epsilon_B)$, which uses $\epsilon_B=\|b-\bar g_h\|_F$, and $\bar g_h$ is defined only when $f_J(h)>0$ ([[t3-edge]]).
:::

### Where it is used {#uses}

- **[[t3-structural]], Corollary `stage3_structural`.** It replaces $\Delta\dot c$ by the structural lower bound of [[t3-rate]]. $s_\star$ increases in $\Delta\dot c$, so the radius stays valid. The parent comparison uses the arm-1 half of Steps 6–7.
- **[[t3-limits]].** The conservatism ratios, the archived steps, and what the theorem does not claim.

## Card

### Statement {#statement}

Domain: compact $\Theta$, continuous $A,B$, $P_H(K,\theta)\succ0$; starts $x=\varsigma\hat x$ with a measurable direction law and, given $\hat x$, a radial density that is $C^2$ and jointly continuous on the threshold annulus; start law independent of $K$; $D_0,D_1\ne0$. Admissible radii $s_{\max}$ ($s_{\max}\Lambda_i\le\tfrac12\hat J$ on every ray of the support, both arms) exist and form an interval starting at $0$. Fix one and evaluate every constant at it. For $0<s\le s_{\max}$:

$$\begin{aligned}\Delta C(s)&\ge\underline C_1-\overline C_0\ge s\Delta\dot c-s^2\Xi_2,\\ \underline C_1-\overline C_0&\ge s\Delta\dot c-s^2\chi_2-s^3\Xi_3,\\ \big|\Delta C(s)&-s\Delta\dot c+s^2\chi_2\big|\le s^3\Xi_3 .\end{aligned}$$

If $\Delta\dot c>0$, the targeted step strictly beats the background step, and the certificate recognizes it, for $0<s\le s_{\max}$ with $s<s_\star=2\Delta\dot c/(\chi_2+\sqrt{\chi_2^2+4\Xi_3\Delta\dot c})$ ($+\infty$ if $\Xi_3=0\ge\chi_2$). The constants are defined in the Textbook's Definition 1.

### Intuition and example {#intuition}

- Sandwich the truth by the certificate; each certificate mass is $\langle\varphi(y)\rangle$, one function of one number per ray.
- First order is free: $-\varphi'(\hat J)=\omega$, so the linear term averages to $s\dot c_i$, the rate of [[t3-edge]].
- Admissibility keeps every $y$ in $[\tfrac12\hat J,\tfrac32\hat J]$, the radii in $[\sqrt{2/3},\sqrt2]\bar\varsigma$: positivity and a compact annulus.
- Second order is exact with its sign ($\chi_2$); only $s^3$ is worst-cased ($\Xi_3$). The radius is a quadratic root.
- E1: $\Delta\dot c=0.01117$, $\chi_2=0.01138$, $\Xi_3=0.0965$, $s_{\max}=0.3085$ (admissible over all of $\Theta$; numerical check), $s_\star=0.2864$ (numerical), $s_{\rm cert}=0.730$, $s_{\rm end}=0.975$. E1c: $s_{\max}=0.0585$ binds, at the lightest mass. E1c is a chosen example: one of $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five criteria, found only after the search was amended.

### Assumptions and domain {#assumptions}

- $P_H\succ0$ and compactness: $\hat J>0$, finite constants, an admissible radius.
- A radial density on the annulus, $C^2$ for the third-order bound; nothing assumed off the annulus.
- Both $s\le s_{\max}$ and $s<s_\star$; constants at the chosen $s_{\max}$ (audit B2).
- Not used: $M_\lambda>\epsilon_B$, $\bar g_h$; $f_J(h)>0$ follows from $\Delta\dot c>0$.
- A computed $s_\star$ is numerical unless the rigorous route is used (audit B4); quadrature errors are estimates.
- Not a certificate for the recorded steps: 0 of 57 archived pairs (circle companion).

### Proof sketch {#proof}

1. Sandwich: $\Delta C\ge\underline C_1-\overline C_0$ ([[t3-intervals]]).
2. Window: $|y-\hat J|\le s\Lambda_i\le\tfrac12\hat J$, so $y>0$ and $r(y)$ is in the annulus.
3. Rays: star-shaped sets, so $\underline C_1=\langle\varphi(y_1^+)\rangle$ and $\overline C_0=\langle\varphi(y_0^-)\rangle$.
4. Taylor at $\hat J$: linear term $s\omega a_i-s^2\omega k_i\mp\omega \bar z_i$; remainder $\le\tfrac12\bar\varphi_2\Lambda_i^2s^2$; arm 1 below, arm 0 above; average: $\Xi_2$.
5. Third order: $(y-\hat J)^2=s^2a_i^2+O(s^3\Lambda^{\rm sq}_i)$; exact $s^2$ coefficient gives $\chi_2$; the rest gives $\Xi_3$; the same for the truth gives part (iv).
6. Existence: $s\Lambda_i(s)$ is nondecreasing; $s_{\max}=\min\{1,\hat J_{\min}/(2\bar\Lambda)\}$.
7. Root of $\Xi_3s^2+\chi_2s-\Delta\dot c$.

Status: proved in the notes (Theorems 1, 2 and P); audited by an agent (correct; fixes B2, B7–B10; no violation in 380 families); checked numerically (engine tests, E1, E1c); report text pending. Source review pending.

### Where it is used {#uses}

[[t3-structural]] (the headline: replace $\Delta\dot c$ by the structural lower bound; the parent comparison), [[t3-limits]] (conservatism, archived steps).
