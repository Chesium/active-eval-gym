+++
summary = "The headline of Stage 3. Start from one parent gain and take one equal-length step for each arm. If mixing the band into training turns the step, the band's pull along the turn beats the band error, and some reference mass sits at the threshold, then the targeted step has strictly larger true coverage than the background step for every step below an explicit radius computed at the parent. If the targeted rate is also positive, the targeted step beats the parent too, below a second explicit radius. The proof composes the rate bound of t3-rate with the radius of t3-radius: the radius grows with the first-order advantage, so a lower bound on the advantage gives a valid, smaller radius."
prereqs = ["t3-rate", "t3-radius"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: Corollary stage3_structural (from turn structure to a guaranteed finite-step ordering) with its proof sketch, Remark stage3_scope, and the paragraph 'Status and evidence'", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Corollary stage3_structural and its proof sketch, Remark stage3_scope, 'Status and evidence' (sha256 22ac7cc1)", review = "pending" },
  { text = "Explicit-radius note: Corollary C (from turn structure to a guaranteed ordering), Corollary B (joint win against uniform and the parent), the parent version of Theorem 2, Corollaries A′ and D, and 'What the theorem does and does not give'", kind = "personal note", locator = "discussions/2026-11-20-explicit-radius-theorem.md, §4: Corollaries A′, B, C, D and the paragraph after the proof of Theorem 2; §5; §6, 'The structural reading costs little' (sha256 f385bce0)", review = "pending" },
  { text = "Q&A part 2: the headline in one sentence, the informal theorem and its fine print, what not to claim, and why there cannot be an unconditional ordering", kind = "personal note", locator = "discussions/q_and_a_2.md, 'Why there cannot be an unconditional ordering', 'A headline that is easy to state', 'What not to claim' (sha256 c275e741)", review = "pending" },
  { text = "Walkthrough plan: the informal goal, the word-by-word translation table, reader tasks 1–8, and the brief for link 7", kind = "personal note", locator = "discussions/2026-11-23-stage3-walkthrough-plan.md, §0 and §2, link 7", review = "pending" },
  { text = "Independent agent audit of links 5–7 (Auditor B): the corollary needs f_J(h) > 0, and the parent comparison needs an explicit radius, re-derived there (B11); unequal lengths and the open fixed reset (B12); evidence provenance (B3); what 'complete proofs in the notes' covers (B14)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, B3, B11, B12, B14; audit/checks/b/b3_radius_theorem.py", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): the hypothesis f_J(h) > 0 wherever the threshold mean is used (F2); the fixed-reset gradient claim is unsupported (F4)", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, F2, F4", review = "pending" },
  { text = "Engine correction of s_max: admissibility checked on a dense law that includes both ends of the plant range, with the changed E1 and E1c radii", kind = "personal note", locator = "atlas-overlay/examples/REPRODUCED.md, 'Correction' (W1-E round 3, 2026-11-24); lab/API.md, constants()", review = "pending" },
]
+++

## Textbook

### The question {#question}

This is where the walkthrough lands. Its starting point was one informal sentence:

> **Informal goal.** To update the policy gain, select conditions near the acceptance boundary. This raises acceptance coverage more than uniform random selection does.

That sentence is not yet a claim that can be true or false. "Near" in what sense? "Raises" by how much, after how long a step, compared with what? This station states the claim precisely, proves it from the earlier lessons, and shows where each of its hypotheses comes from. It answers one question:

**Under which hypotheses, and for which step lengths, does one targeted training step provably reach higher true coverage than one background step from the same parent gain?**

The answer is Corollary `stage3_structural`. Nothing new is proved from scratch here. The corollary is a **composition**: [[t3-rate]] supplies a lower bound on the first-order advantage, [[t3-radius]] supplies a radius that grows with that advantage, and [[tool-taylor]] supplies the one fact that joins them. A second part repeats one step of [[t3-radius]]'s proof to compare the targeted step with the parent itself.

### The headline, twice {#headline}

**First, in words** (plan §0). Start from one parent gain $K$, and take one steepest-descent step of equal Frobenius length $s$ for each arm. Suppose mixing the band into training turns the step ($\hat D_1\ne\hat D_0$). Suppose also that the band's pull along that turn beats the band's representation error ($M_\lambda>\epsilon_B$), and that some reference mass sits at the threshold ($f_J(h)>0$). Then the targeted step has strictly larger true coverage than the background step, for every $s$ below an explicit radius computed at $K$ from the model.

**Word by word.** Each phrase of the informal goal becomes a definite object or condition. This is the translation table of [[t3-question]], row for row:

- **"conditions"**: pairs $z=(\theta,x)$, a perturbed plant and a start state ([[t3-setting]]).
- **"near the acceptance boundary"**: the band $\mathcal B=\{z:|J_K(z)-h|\le w\}$, frozen at $K$. This is closeness in **cost**, not in $\theta$ or in $x$ ([[t3-arms]]).
- **"select … to update the gain"**: the training law $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, frozen at $K$, and one step along its unit descent direction $\hat D_1$.
- **"uniform random selection"**: the background law $q_{\rm base}$, uniform on the grid in the studies, and one step along $\hat D_0$.
- **"acceptance"**: $J(z)\le h$. Not stability, and not the Stage 2 guard ([[t3-acceptance]]).
- **"coverage"**: $C(K)=\mu\{J\le h\}$ under a **continuous** reference law $\mu$ of plants and starts.
- **"raises … more than"**: $C(K+s\hat D_1)-C(K+s\hat D_0)>0$, the **true** coverage after the targeted step minus after the background step.
- **"better"**: at **equal** step length, for **one** update from a **common** parent, for $0<s\le s_{\max}$ with $s<s_\star^{\rm struct}$, an explicit radius defined below.
- **"under certain assumptions"**: a turn, $\hat D_1\ne\hat D_0$; $M_\lambda>\epsilon_B$; $P_H\succ0$; continuity in $\theta$ on a compact plant set; a smooth radial density near the threshold radii; $f_J(h)>0$. The statement below adds the bookkeeping of [[t3-arms]]: a band frozen at $K$ with $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, and $D_0,D_1\ne0$.

**Second, precisely.** With the rate bound
$$L=f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B),$$
the targeted step strictly beats the background step for every $0<s\le s_{\max}$ with $s<s_\star^{\rm struct}$, where $s_\star^{\rm struct}$ is the explicit radius $s_\star$ of [[t3-radius]] with the rate difference $\Delta\dot c=\dot c_1-\dot c_0$ replaced by $L$. If also $\dot c_1>0$, the targeted step beats the parent too, below a second radius $s_\star^{\rm par}$. \ref{statement} gives the full statement, and \ref{why} shows why it has this shape.

### The objects, recalled {#setting}

Inner products and lengths of gain-shaped matrices are Frobenius ([[tool-arrows]]). The two steps are $K+s\hat D_0$ (background) and $K+s\hat D_1$ (targeted), with $\|\hat D_i\|=1$ and a common length $s>0$. Write $\Delta C(s)=C(K+s\hat D_1)-C(K+s\hat D_0)$ for the true difference and $\Delta\dot c=\dot c_1-\dot c_0$ for the rate difference.

**From [[t3-rate]], Corollary `stage3_rate`(i).** In Lemma `stage3_turn`'s setting (band and weights frozen at $K$, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$), with the ray form of Theorem `stage3_edge` and $f_J(h)>0$:
$$\dot c_1-\dot c_0\ \ge\ f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B). \label{rate-recall}$$
Here $f_J(h)$ is the density of the cost at the threshold, $M_\lambda=\langle-b,(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|\rangle$ is the component of $-b$ along the unit turn ([[t3-turn]]), and $\epsilon_B=\|b-\bar g_h\|$ is the band error ([[t3-band]]). The proof: split $-\bar g_h=-b+(b-\bar g_h)$; the first piece is known exactly, and Cauchy–Schwarz bounds the second by its worst case. **In this station $L$ denotes the right side of \ref{rate-recall}.** (It is a local name, unrelated to the lower certificate matrix $\mathcal L_i$ of [[t3-intervals]].)

**From [[t3-radius]], Theorem `stage3_radius`.** In its domain, an admissible radius $s_{\max}>0$ exists: $s_{\max}\Lambda_i\le\tfrac12\hat J$ on every ray and for both arms. Fix one, and evaluate every constant at it. Then for every $0<s\le s_{\max}$:
$$\begin{aligned}\Delta C(s)&\ge\underline C_1(s)-\overline C_0(s)\\&\ge s\,\Delta\dot c-s^2\chi_2-s^3\,\Xi_3 .\end{aligned} \label{radius-recall}$$
The two constants are
$$\begin{aligned}\chi_2&=\mathcal K_1-\mathcal K_0-\tfrac12\big\langle\varphi''(\hat J)\,(a_1^2-a_0^2)\big\rangle,\\ \Xi_3&=\mathcal T_0+\mathcal T_1+\tfrac12\big\langle|\varphi''(\hat J)|(\Lambda^{\rm sq}_0+\Lambda^{\rm sq}_1)\big\rangle\\&\quad+\tfrac16\big\langle\bar\varphi_3(\Lambda_0^3+\Lambda_1^3)\big\rangle .\end{aligned}$$
Here $\mathcal K_i=\langle\omega k_i\rangle$ and $\mathcal T_i=\langle\omega T_i\rangle$, $\Lambda_i$ is the movement bound and $\Lambda^{\rm sq}_i$ the square-correction bound of [[t3-radius]], and $\bar\varphi_3$ bounds $|\varphi'''|$ on the window. So both constants are built from the per-ray numbers $\omega$, $a_i$, $k_i$, $T_i$, $\varphi''(\hat J)$ and $\bar\varphi_3$, and **neither contains $\Delta\dot c$**. Recall also $\underline C_1(s)=\langle\varphi(y_1^+)\rangle$ and $C(K)=\langle\varphi(\hat J)\rangle$, where $\varphi(y)=F(\sqrt{h/y})$ is the ray coverage and $y_1^+$ is the targeted arm's upper cost bound on the unit start (Step 3 of [[t3-radius]]'s proof).

**From [[tool-taylor]], the positive root.** For a number $\Delta>0$, write $s_\star(\Delta)$ for the positive root of $\Xi_3s^2+\chi_2s-\Delta=0$:
$$s_\star(\Delta)=\frac{2\Delta}{\chi_2+\sqrt{\chi_2^2+4\,\Xi_3\,\Delta}},$$
with $s_\star(\Delta)=+\infty$ when $\Xi_3=0\ge\chi_2$. Two facts are used.

1. **Sign.** For $0<s<s_\star(\Delta)$, the cubic $\Delta s-\chi_2s^2-\Xi_3s^3=-s\,(\Xi_3s^2+\chi_2s-\Delta)$ is positive.
2. **Monotonicity.** $s_\star(\Delta)$ increases with $\Delta$. Raising $\Delta$ lowers the parabola $\Xi_3s^2+\chi_2s-\Delta$ by the same amount at every $s$, so its upward crossing of zero moves right; in formulas, $ds_\star/d\Delta=1/\sqrt{\chi_2^2+4\Xi_3\Delta}>0$.

The radius of [[t3-radius]] is $s_\star=s_\star(\Delta\dot c)$.

### Why the statement looks like this {#why}

**Goal.** A guarantee whose hypothesis speaks about the **mechanism** of boundary targeting, the turn and the band, rather than only about a number. And a guarantee against the parent, not only against the other arm.

**Obstacle 1.** [[t3-radius]] already gives a guarantee, but its hypothesis is $\Delta\dot c>0$ and its radius is built from $\Delta\dot c$ itself. That is a number computed at $K$; it says nothing about **why** the targeted step should be faster. Training sees only the band, through $b$; coverage responds to the threshold mean $\bar g_h$. Which property of the band makes $\Delta\dot c$ positive?

**Move 1: substitute the structural lower bound.** [[t3-rate]] answers it: $\Delta\dot c\ge L$, and $L$ is built only from the turn, the band's pull $M_\lambda$ and the band error $\epsilon_B$. The sign of $L$ is the sign of $M_\lambda-\epsilon_B$, since $f_J(h)>0$ and the turn is nonzero. So "the band's pull along the turn beats the worst case of the band error" makes the first-order advantage positive.

**Obstacle 2.** The radius $s_\star$ was computed with $\Delta\dot c$, not with $L$. Is the radius computed with the smaller number $L$ still a radius on which the targeted step wins? The constant $\Delta\dot c$ sits inside a square root and a fraction, so the answer is not obvious from the formula.

**Move 2: the root grows with the constant term.** It does not need to be read from the formula. In \ref{radius-recall}, $\Delta\dot c$ appears only in the linear term $s\,\Delta\dot c$, and $\chi_2$, $\Xi_3$ do not depend on it. Replacing $\Delta\dot c$ by the smaller $L$ therefore lowers the cubic at every $s>0$:
$$\begin{aligned}&s\,\Delta\dot c-s^2\chi_2-s^3\Xi_3\\&\quad\ge\ s\,L-s^2\chi_2-s^3\Xi_3 .\end{aligned}$$
The right side is positive for $0<s<s_\star(L)$ (fact 1). So on that range the certificate, and with it the true difference, is positive. Fact 2 says the price: $s_\star(L)\le s_\star(\Delta\dot c)$. The structural radius is never longer than the radius of [[t3-radius]].

**What falls out.** $s_\star^{\rm struct}=s_\star(L)$, and the guarantee $0<s\le s_{\max}$, $s<s_\star^{\rm struct}$. Every ingredient is computed at $K$ from the model: the turn and $M_\lambda$ from the training grid, $\epsilon_B$ and $f_J(h)$ from the reference law, and $\chi_2$, $\Xi_3$, $s_{\max}$ from [[t3-radius]]'s constants. The report's sketch says exactly this: "Corollary `stage3_rate`(i) bounds $\dot c_1-\dot c_0$ from below, and $s_\star$ increases with $\dot c_1-\dot c_0$."

**Obstacle 3: the parent.** Beating the background step does not mean improving on $K$. In a conflict ([[t3-rate]], part (ii)) the background step **lowers** coverage, and a targeted step that only loses less would still beat it. To say "the targeted step improves coverage", it must beat $C(K)$ too. But $C(K)$ is not an arm; [[t3-radius]]'s theorem compares two moving masses.

**Move 3: replace the background bound by the parent.** The report's sketch: "repeat the Taylor step of Theorem `stage3_radius` with $Q_0^-$ replaced by $q_\theta$", that is, in this walkthrough's notation, with arm 0's bound value $y_0^-$ replaced by the parent's unit cost $\hat J$. On every ray the parent's coverage is $\varphi(\hat J)$ exactly: no step, no Taylor error, no tail. So only arm 1's terms survive the subtraction. Its first-order term is $s\,\dot c_1$, its exact second-order coefficient is arm 1's half of $\chi_2$, and its worst case is arm 1's half of $\Xi_3$:
$$\begin{aligned}\chi_2^{\rm par}&=\mathcal K_1-\tfrac12\big\langle\varphi''(\hat J)\,a_1^2\big\rangle,\\ \Xi_3^{\rm par}&=\mathcal T_1+\tfrac12\big\langle|\varphi''(\hat J)|\,\Lambda^{\rm sq}_1\big\rangle+\tfrac16\big\langle\bar\varphi_3\Lambda_1^3\big\rangle .\end{aligned}$$
**What falls out:** $\underline C_1(s)-C(K)\ge s\,\dot c_1-s^2\chi_2^{\rm par}-s^3\Xi_3^{\rm par}$, positive below the root $s_\star^{\rm par}$ when $\dot c_1>0$. The explicit-radius note states this bound without proof ("the parent version is analogous", after Theorem 2), and the report only says that a radius exists. Auditor B re-derived the constants, defined the radius $s_\star^{\rm par}$ and checked them (B11, B14).

### Statement {#statement}

::: theorem {#cor-structural} From turn structure to a guaranteed ordering (Corollary `stage3_structural`, with the audit's fixes B11 and F2)
Assume:

- the domain of Theorem `stage3_radius` ([[t3-radius]]): $\Theta$ compact, $A(\theta)$ and $B(\theta)$ continuous, $P_H(K,\theta)\succ0$ for every $\theta$; starts $x=\varsigma\hat x$ with a measurable direction law $\nu_\theta$ and, given $\hat x$, a radial density $f_\theta(\varsigma\mid\hat x)$ on the threshold annulus that is $C^2$ in $\varsigma$, defined for every unit $\hat x$ (B5), and jointly continuous with its first two $\varsigma$-derivatives in $(\theta,\hat x,\varsigma)$; a start law that does not depend on the gain;
- the setting of Corollary `stage3_rate` ([[t3-rate]]): band and weights frozen at $K$, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0\ne0$ and $D_1\ne0$;
- **$f_J(h)>0$**, so that $\bar g_h$ and $\epsilon_B=\|b-\bar g_h\|$ are defined (audit F2, B11).

Fix an admissible $s_{\max}$ and evaluate every constant at it. Suppose $\hat D_1\ne\hat D_0$ and $M_\lambda>\epsilon_B$, and put
$$\begin{aligned}L&=f_J(h)\,\|\hat D_1-\hat D_0\|\,(M_\lambda-\epsilon_B),\\ s_\star^{\rm struct}&=s_\star(L)=\frac{2L}{\chi_2+\sqrt{\chi_2^2+4\,\Xi_3\,L}},\end{aligned}$$
with $s_\star^{\rm struct}=+\infty$ when $\Xi_3=0\ge\chi_2$.

**(i) Against the background step.** $0<L\le\Delta\dot c$ and $s_\star^{\rm struct}\le s_\star$. For every $0<s\le s_{\max}$ with $s<s_\star^{\rm struct}$,
$$\begin{aligned}C(K+s\hat D_1)&\ge\underline C_1(s)>\overline C_0(s)\\&\ge C(K+s\hat D_0).\end{aligned}$$

**(ii) Against the parent.** Suppose also $\dot c_1>0$. Let $s_\star^{\rm par}$ be the positive root of $\Xi_3^{\rm par}s^2+\chi_2^{\rm par}s-\dot c_1=0$, with $\chi_2^{\rm par}$ and $\Xi_3^{\rm par}$ as in \ref{why} ($+\infty$ if $\Xi_3^{\rm par}=0\ge\chi_2^{\rm par}$). For every $0<s\le s_{\max}$,
$$\begin{aligned}&\underline C_1(s)-C(K)\\&\quad\ge\ s\,\dot c_1-s^2\chi_2^{\rm par}-s^3\Xi_3^{\rm par},\end{aligned}$$
and for every $0<s\le s_{\max}$ with $s<\min\{s_\star^{\rm struct},s_\star^{\rm par}\}$,
$$\begin{aligned}C(K+s\hat D_1)&\ge\underline C_1(s)\\&>\overline C_0(s)\ge C(K+s\hat D_0),\\ \underline C_1(s)&>C(K).\end{aligned}$$
The targeted step then beats both the background step and the parent, and the certificate of [[t3-intervals]] recognizes both wins.
:::

Four remarks on the statement.

- **$\hat D_1\ne\hat D_0$ is implied** by $M_\lambda>\epsilon_B$: $\epsilon_B\ge0$, so $M_\lambda>0$, and $M_\lambda=0$ when there is no turn ([[t3-rate]], Step 7). The report states both; so does this page, because the turn is the mechanism.
- **Where $\dot c_1>0$ comes from.** It is computable at $K$. [[t3-rate]] gives two sufficient conditions: in a conflict ($c=\langle\bar g_h,D_0\rangle>0$), part (ii) with $\lambda>\lambda^\ast$; without a conflict, $\epsilon_B<\|\bar g_h\|$ suffices for every $\lambda$ (its exercise *No conflict in E1*).
- **(ii) also holds with $s_\star$ in place of $s_\star^{\rm struct}$**, as Auditor B states it, since $\Delta\dot c>0$ there too. The structural radius is what the structural hypothesis alone delivers.
- **Changes from the report** (report text pending the author's revision): the hypothesis $f_J(h)>0$ is added (F2, B11), and part (ii) gives the parent radius explicitly instead of "the same argument … gives a radius" (B11).

### Proof {#proof}

::: proof
Fix an admissible $s_{\max}$, so that \ref{radius-recall} holds for $0<s\le s_{\max}$ with every constant evaluated at $s_{\max}$.

**Step 1: $L>0$.** By hypothesis $f_J(h)>0$ and $M_\lambda-\epsilon_B>0$. Since $M_\lambda>\epsilon_B\ge0$, $M_\lambda\ne0$, so the turn is nonzero and $\|\hat D_1-\hat D_0\|>0$. A product of three positive numbers is positive.

**Step 2: $L\le\Delta\dot c$.** This is Corollary `stage3_rate`(i), \ref{rate-recall}, whose hypotheses are among ours. Its rates $f_J(h)\langle\bar g_h,-\hat D_i\rangle$ and the radius theorem's rates $\langle\omega a_i\rangle$ are the same numbers, by the ray form of Theorem `stage3_edge` ([[t3-edge]]), so the two rate differences are the same $\Delta\dot c$. In particular $\Delta\dot c\ge L>0$.

**Step 3: the cubic with $L$ is a lower bound.** Let $0<s\le s_{\max}$. By \ref{radius-recall} and Step 2, using $s>0$,
$$\begin{aligned}\underline C_1(s)-\overline C_0(s)&\ge s\,\Delta\dot c-s^2\chi_2-s^3\Xi_3\\&\ge s\,L-s^2\chi_2-s^3\Xi_3 .\end{aligned}$$
The substitution is legal because $\chi_2$ and $\Xi_3$ are aggregates of per-ray numbers that do not involve $\Delta\dot c$ (\ref{setting}).

**Step 4: positivity below $s_\star^{\rm struct}$, part (i).** Write $sL-s^2\chi_2-s^3\Xi_3=-s\,(\Xi_3s^2+\chi_2s-L)$. Since $L>0$, [[tool-taylor]] shows that the quadratic $\Xi_3s^2+\chi_2s-L$ is negative for $0\le s<s_\star(L)$: if $\Xi_3>0$, it is an upward parabola, negative at $0$, with roots of product $-L/\Xi_3<0$; if $\Xi_3=0<\chi_2$, it is negative exactly for $s<L/\chi_2=s_\star(L)$; if $\Xi_3=0\ge\chi_2$, it is negative for every $s\ge0$. So for $0<s\le s_{\max}$ with $s<s_\star^{\rm struct}$, Step 3 gives $\underline C_1(s)-\overline C_0(s)>0$. The outer inequalities $C(K+s\hat D_1)\ge\underline C_1(s)$ and $\overline C_0(s)\ge C(K+s\hat D_0)$ are the certificate brackets of [[t3-intervals]] (v). Finally, $s_\star^{\rm struct}=s_\star(L)\le s_\star(\Delta\dot c)=s_\star$ because the root increases with its constant term ([[tool-taylor]]) and $L\le\Delta\dot c$.

**Step 5: the parent bound.** Fix a plant $\theta$ and a direction $\hat x$ in the support of $\nu_\theta$. Step 6 of [[t3-radius]]'s proof, applied to arm 1 at its upper bound value $y_1^+$ (where $y_1^+-\hat J=-s\,a_1+s^2k_1+e_1$ with $0\le e_1\le s^3T_1$, and $y_1^+$ lies in the window $[\tfrac12\hat J,\tfrac32\hat J]$ by admissibility), gives
$$\begin{aligned}\varphi(y_1^+)&\ge\varphi(\hat J)+s\,\omega a_1\\&\quad+s^2\big(\tfrac12\varphi''(\hat J)a_1^2-\omega k_1\big)\\&\quad-s^3\big(\omega T_1+\tfrac12|\varphi''(\hat J)|\Lambda^{\rm sq}_1+\tfrac16\bar\varphi_3\Lambda_1^3\big).\end{aligned}$$
In words: Taylor's theorem at $\hat J$ to second order with the third-order remainder bounded by $\tfrac16\bar\varphi_3|y_1^+-\hat J|^3\le\tfrac16\bar\varphi_3\Lambda_1^3s^3$; the square correction $(y_1^+-\hat J)^2-s^2a_1^2$ bounded by $s^3\Lambda^{\rm sq}_1$; and the tail $-\omega e_1\ge-s^3\omega T_1$, charged in the direction that lowers the bound. Average over directions and plants. Positive weights preserve the inequality, and by Step 3 of [[t3-radius]]'s proof $\langle\varphi(y_1^+)\rangle=\underline C_1(s)$ and $\langle\varphi(\hat J)\rangle=C(K)$. With $\langle\omega a_1\rangle=\dot c_1$ and $\langle\omega k_1\rangle=\mathcal K_1$:
$$\begin{aligned}&\underline C_1(s)-C(K)\\&\quad\ge\ s\,\dot c_1-s^2\chi_2^{\rm par}-s^3\Xi_3^{\rm par}.\end{aligned}$$
This is the first display of (ii). Compared with the two-arm bound of [[t3-radius]], arm 0's bound value $y_0^-$ has been replaced by $\hat J$. The parent's ray coverage $\varphi(\hat J)$ has no expansion and no error, so arm 0 contributes nothing to $\chi_2^{\rm par}$ or $\Xi_3^{\rm par}$.

**Step 6: the joint win, part (ii).** Let $\dot c_1>0$. The argument of Step 4, with $(\dot c_1,\chi_2^{\rm par},\Xi_3^{\rm par})$ in place of $(L,\chi_2,\Xi_3)$, shows that the right side of Step 5 is positive for $0<s<s_\star^{\rm par}$. So for $0<s\le s_{\max}$ with $s<\min\{s_\star^{\rm struct},s_\star^{\rm par}\}$, both $\underline C_1(s)>\overline C_0(s)$ (Step 4) and $\underline C_1(s)>C(K)$ hold, hence $\underline C_1(s)>\max\{\overline C_0(s),C(K)\}$. The outer inequalities are again the brackets of [[t3-intervals]]: $C(K+s\hat D_1)\ge\underline C_1(s)$, and $\max\{\overline C_0(s),C(K)\}\ge\max\{C(K+s\hat D_0),C(K)\}$.
:::

### The chain, assembled {#chain}

Each lesson of Parts 19–21 supplies one piece. Read from the top: every piece uses only those above it. The hypotheses listed are the ones that piece adds.

1. **[[t3-setting]]**: the cost $J(z)=x^\top P_H(K,\theta)x$ by a recursion, and homogeneity $J(\theta,\varsigma\hat x)=\varsigma^2\hat J_\theta(\hat x)$. *Adds:* linear plants, a fixed horizon $H$, $P_H\succ0$.
2. **[[t3-acceptance]]**: acceptance $J\le h$, coverage $C(K)=\langle F(\bar\varsigma)\rangle$ with the threshold radius $\bar\varsigma=\sqrt{h/\hat J}$, and the cost density $f_J(h)$. *Adds:* a radial density near the threshold radii.
3. **[[t3-arms]]**: the band, $q_{\rm base}$, $q_{\rm tar}$, the mixture, the arms $D_0$ and $D_1=(1-\lambda)D_0-\lambda b$, and equal step lengths. *Adds:* band and weights frozen at $K$; $q_{\rm base}(\mathcal B)>0$; $0<\lambda<1$; $D_0,D_1\ne0$; equal lengths.
4. **[[t3-turn]]**: $\langle-b,\hat D_1-\hat D_0\rangle=M_\lambda\|\hat D_1-\hat D_0\|\ge0$, the known half of the advantage. *Adds:* nothing beyond 3.
5. **[[t3-edge]]**: $\nabla C=-f_J(h)\,\bar g_h$ and the rate $\dot c(V)=f_J(h)\langle\bar g_h,-V\rangle=\langle\omega\,a(V)\rangle$. *Adds:* the domain (compact $\Theta$, continuity, a measurable direction law, a start law independent of $K$); $f_J(h)>0$ for $\bar g_h$.
6. **[[t3-band]]**: why $\epsilon_B$ can be small: band descent ascends a smoothed coverage, and for training on the reference law $\epsilon_B\to0$ as $w\to0$. *Used for interpretation only;* the proof treats $\epsilon_B$ as a given number.
7. **[[t3-rate]]**: $\Delta\dot c\ge L$, and part (ii)'s weight $\lambda^\ast$ for $\dot c_1>0$. *Adds:* $f_J(h)>0$; for (ii), a conflict and $\epsilon_B<\|\bar g_h\|$.
8. **[[t3-intervals]]**: brackets $\mathcal L_i\preceq P_H(K+s\hat D_i)\preceq\mathcal U_i$ computable at $K$, the certificate masses $\underline C_i\le C\le\overline C_i$, and the cubic tail $s^3T_i$. *Adds:* a known model; $s\le s_{\max}$ for the tail.
9. **[[tool-taylor]]**: Taylor's formula with a remainder bound over an interval, and the positive root of a quadratic, its sign and its monotonicity in the constant term.
10. **[[t3-radius]]**: the bound \ref{radius-recall}, admissible radii, and $s_\star$. *Adds:* a $C^2$ radial density on the annulus; an admissible $s_{\max}$, chosen first.
11. **This station**: $s_\star^{\rm struct}=s_\star(L)$, and the parent radius $s_\star^{\rm par}$. *Adds:* $M_\lambda>\epsilon_B$; for (ii), $\dot c_1>0$.

**Off the main line.** [[t3-edge-parameter]] rewrites $\bar g_h$ as an average over the robustness edge in parameter space. It explains which plants dominate the threshold mean, but no step of the proof uses it, and its hypotheses (a continuous joint density, $C^1$ dependence on $\theta$, a null critical set) are not hypotheses of the headline. The toolbox lessons [[tool-arrows]], [[tool-matrix-gradient]], [[tool-probability]], [[tool-polar]], [[tool-integrals]], [[tool-matrix-order]] and [[tool-compactness]] supply the general facts behind items 2–10.

### Worked example: E1 and E1c {#example}

All numbers come from the engine `RL.coverage` (`arms()`, `constants()`, `certificate()` and `scan()` on the pinned examples, $32$ plant nodes $\times$ $128$ directions), with the **corrected** $s_{\max}$: admissibility is now checked on a dense law that includes both ends of the plant range (W1-E round 3, `examples/REPRODUCED.md`). Every radius here is **numerical** ([[t3-radius]], section *Numerical versus rigorous*): float64 arithmetic, quadrature in $\theta$ and in the direction, and a dense but finite admissibility check.

::: example {#ex-e1} E1: the structural radius agrees with $s_\star$ to four digits
E1 is a chosen illustration: one of the $17$ of $1{,}536$ searched candidates ($1.1\%$) that meet the four main criteria, ranked first by $s_\star/s_{\rm end}$ ([[t3-setting]], [[t3-limits]]).

- **The rate bound.** $f_J(h)=0.032338$, $\|\hat D_1-\hat D_0\|=0.84744$, $M_\lambda=0.82072$ and $\epsilon_B=0.41299$, so $L=0.032338\times0.84744\times0.40773=0.0111737$. The rate difference is $\Delta\dot c=0.037594-0.026420=0.0111741$. So $L/\Delta\dot c=0.99997$: in E1 the band error points almost exactly against the turn, and the bound of [[t3-rate]] is nearly an equality there. This is a property of E1 ([[t3-rate]] shows that the bound is a median $47\%$ of the truth over the search).
- **The constants at $s_{\max}$.** $s_{\max}=0.30855$ (it was $0.31352$ before the correction; the binding ray is the end plant $\theta=0.5$). At it, $\chi_2=0.011380$ and $\Xi_3=0.096501$.
- **The structural radius.** $\chi_2^2+4\Xi_3L=0.00012951+0.0043131=0.0044426$, whose square root is $0.066653$. So $s_\star^{\rm struct}=2\times0.0111737/(0.011380+0.066653)=0.0223475/0.078033=0.28638$. With $\Delta\dot c$ in place of $L$, [[t3-radius]] gives $s_\star=0.28639$. Both are below $s_{\max}$, so **the guarantee against the background step is $0<s<0.28638$**, and the root binds.
- **The parent.** $\dot c_1=0.037594>0$. The arm-1 constants are $\chi_2^{\rm par}=0.018044$ and $\Xi_3^{\rm par}=0.022680$. Then $(\chi_2^{\rm par})^2=0.00032559$ and $4\Xi_3^{\rm par}\dot c_1=0.0034105$, whose sum has square root $0.061124$, so $s_\star^{\rm par}=0.075189/0.079168=0.94974$. The joint radius is $\min\{s_{\max},s_\star^{\rm struct},s_\star^{\rm par}\}=0.28638$: the parent comparison costs nothing here.
- **At $s=0.2$.** Against the background step: structural bound $0.2L-0.04\chi_2-0.008\Xi_3=0.0010075$, certificate $\underline C_1-\overline C_0=0.0017415$, truth $\Delta C=0.0017747$. Against the parent: bound $0.0066157$, certificate $\underline C_1-C(K)=0.0067657$, truth $C(K+0.2\hat D_1)-C(K)=0.0067848$. Both rows are ordered bound $\le$ certificate $\le$ truth, as the corollary says.
- **Beyond.** The certificate stops at $s_{\rm cert}=0.7296$ and the true advantage at $s_{\rm end}=0.9746$, so the guarantee is $0.393$ of $s_{\rm cert}$ and $0.294$ of $s_{\rm end}$. The second ratio is **selected**: E1 was ranked by it.

**Accuracy.** The engine's refinement estimates (doubling the plant nodes, then the directions) are $2.4\times10^{-6}$ for $s_\star^{\rm struct}$, $9.1\times10^{-6}$ for $s_\star^{\rm par}$ and $6\times10^{-16}$ for $L$. The dense admissibility check converged with no margin to subtract. These are estimates, not bounds.
:::

::: example {#ex-e1c} E1c: the structural radius is shorter, and admissibility binds anyway
**E1c is a chosen illustration, and a rare one.** It is one of $3$ of the $1{,}536$ searched candidates ($0.2\%$) that meet all five selection criteria, and it was found only **after** the search was amended: a declared second stage rescanned, with a $25\times$ larger cap, the $117$ candidates whose advantage outlasted the first cap (`examples/pinned.json`; [[t3-limits]]).

- **The family.** The same double integrator as E1 with a time step of $0.5$, the mass uniform on $[0.25,\ 4]$, a drag of $0.5$, $R=1$ and $H=6$, at the parent $K=[0.3107\ \ 0.3612]$ ([[t3-rate]]).
- **A conflict.** $\dot c_0=-0.091130<0<\dot c_1=0.086470$: the background step lowers coverage. Beating it is easy, so the parent comparison is the one that matters.
- **The rate bound.** $f_J(h)=0.020101$, $\|\hat D_1-\hat D_0\|=1.9088$, $M_\lambda=4.1168$ and $\epsilon_B=1.6467$ give $L=0.094773$, against $\Delta\dot c=0.17760$: $L/\Delta\dot c=0.534$. Here the band error points partly **along** the turn, and Cauchy–Schwarz charges the full $\epsilon_B$ anyway.
- **The structural radius.** At $s_{\max}=0.058468$: $\chi_2=0.033718$ and $\Xi_3=2.0587$. Then $\sqrt{\chi_2^2+4\Xi_3L}=\sqrt{0.0011369+0.78044}=0.88407$, and $s_\star^{\rm struct}=0.18955/0.91779=0.20653$, against $s_\star=0.28564$: a ratio of $0.723$.
- **The parent.** $\chi_2^{\rm par}=0.14540$, $\Xi_3^{\rm par}=0.98754$ and $s_\star^{\rm par}=0.23131$.
- **Admissibility binds.** $s_{\max}=0.058468$ is below all three roots, so **the guarantee is $0<s\le0.058468$, against both the background step and the parent.** The structural reading costs nothing in the guarantee here, because neither root binds. (The pinned record's $0.0632$ is the radius of the $32\times128$ quadrature law; checked over the whole plant range, $s_{\max}$ is $7\%$ shorter, binding at the end plant $\theta=0.25$.)
- **At $s=0.03$.** Structural bound $0.0027573\le$ certificate $0.0052883\le$ truth $0.0052992$; parent bound $0.0024366\le$ certificate $0.0024577\le$ truth $0.0024649$. **At $s=s_{\max}$:** $0.0050144\le0.0101995\le0.0102804$, and $0.0043613\le0.0045177\le0.0045702$.
- **How small.** The true advantage over the background step lasts until $s_{\rm end}=22.90$; the guarantee is $0.0026$ of it.

Refinement estimates: $8.1\times10^{-6}$ for $s_\star^{\rm struct}$, $2.9\times10^{-6}$ for $s_\star^{\rm par}$, $1.9\times10^{-8}$ for $L$.
:::

### See it {#figure}

::: figure {#fig-race-structural}
{{radius-race structural}}
The figure of [[t3-radius]], with the structural bound added. On a log axis in the step length $s$: green, the true difference $\Delta C(s)$; black, the certificate difference $\underline C_1-\overline C_0$; gray dashed, the second-order bound; pink, the third-order bound $s\,\Delta\dot c-s^2\chi_2-s^3\Xi_3$; orange dotted, the **structural bound** $s\,L-s^2\chi_2-s^3\Xi_3$, with its root marked "s⋆ structural". The bounds are solid up to $s_{\max}$ and dotted beyond, where nothing is claimed. With "difference ÷ s", the pink curve starts at $\Delta\dot c$ and the orange one at $L$. In E1 the two nearly coincide ($L/\Delta\dot c=0.99997$). Press **E1c** to see them separate ($L/\Delta\dot c=0.53$) while $s_{\max}$ still binds; E1c is the conflict example found only after the search was amended ($0.2\%$ of candidates). Every radius shown is numerical, and $s_{\max}$ is the engine's corrected value. The parent bound is not drawn; \ref{example} gives its numbers.
:::

### What the structural reading buys, and what it costs {#reading}

**It is not a stronger guarantee.** Theorem `stage3_radius` already guarantees a win for $s<s_\star$ whenever $\Delta\dot c>0$, and $\Delta\dot c$ is itself computable at $K$ as $\langle\omega(a_1-a_0)\rangle$. The corollary's radius is never longer: $s_\star^{\rm struct}\le s_\star$. Its hypothesis is stronger, not weaker: $M_\lambda>\epsilon_B$ implies $\Delta\dot c>0$, but not conversely: over the declared search, $577$ of the $1{,}278$ candidates with a nonempty band and $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$ ($28$ candidates had an empty band; [[t3-rate]]).

**What it buys is the reading.** The hypothesis names the mechanism: training on the band turns the step, and the turn helps coverage when the band's pull along it beats the worst case of the band's error. Whenever it holds, it explains the win through the band mechanism: "selecting conditions near the boundary" is then why the targeted step is faster. It is sufficient, not necessary: many wins happen without it (see the counts above and [[t3-limits]]). The explicit-radius note says the same: the theorem "does not need [Band≈Threshold] at all, unless one wants Corollary C's structural reading" (§5).

**What it costs is usually little.** Where $M_\lambda>\epsilon_B$, the ratio $s_\star^{\rm struct}/s_\star$ was:

- $0.99998$ in E1 and $0.723$ in E1c (chosen examples);
- a median $0.804$, range $0.199$–$0.999$, over the $27$ of the $100$ seeded random families of [[t3-limits]] in which $M_\lambda>\epsilon_B$ (engine, seeds $20261124$–$20261223$);
- a median $0.80$ on the notes' families and $0.80$–$0.85$ on the audit's (B11).

These ratios depend on the family generator. They describe how much radius the structural reading gives up, not how often its hypothesis holds; [[t3-limits]] gives those odds.

### Assumptions, collected, and where each enters {#assumptions}

- **Linear plants, a known model, a fixed horizon, $P_H(K,\theta)\succ0$.** Every unit cost is positive and every certificate is computable at $K$ ([[t3-setting]], [[t3-intervals]]; Steps 3–5 through \ref{radius-recall}).
- **$\Theta$ compact; $A$, $B$ continuous in $\theta$.** The constants are finite and an admissible $s_{\max}$ exists ([[t3-radius]], Step 8 there). On a finite plant law this is automatic.
- **A start law with a radial density on the threshold annulus: $C^2$ in the radius, defined for every unit direction, and jointly continuous with its first two radial derivatives; a measurable direction law; independent of the gain.** Coverage is differentiable, the rates are $\dot c_i=\langle\omega a_i\rangle$ ([[t3-edge]]), and the Taylor bounds behind \ref{radius-recall} and Step 5 hold. **Fixed-radius starts are excluded**, including finite grids of starts at a fixed radius; a finite grid of **directions** with a random radius is allowed ([[t3-limits]]).
- **$f_J(h)>0$** (F2, B11). It defines $\bar g_h$ and $\epsilon_B$, and makes $L$ positive (Step 1).
- **Band and weights frozen at $K$; $q_{\rm base}(\mathcal B)>0$; $0<\lambda<1$; $D_0,D_1\ne0$.** The turn identity and Move 1 of [[t3-turn]], hence \ref{rate-recall} (Step 2); the unit directions exist.
- **$M_\lambda>\epsilon_B$.** $L>0$ (Step 1); it forces a nonzero turn.
- **An admissible $s_{\max}$, chosen first; every constant at it.** The window behind \ref{radius-recall} and Step 5. The guarantee needs $s\le s_{\max}$ **and** $s<s_\star^{\rm struct}$ (and $s<s_\star^{\rm par}$ for (ii)).
- **$\dot c_1>0$**, for part (ii) only (Step 6).
- **Equal step lengths, one update from a common parent.** Built into the comparison $K+s\hat D_1$ against $K+s\hat D_0$ ([[t3-arms]]).
- **Not used:** the edge form and its hypotheses ([[t3-edge-parameter]]); a density in $\theta$; a lower bound on $|\partial_\theta J|$; $\epsilon_B$ being small (only $\epsilon_B<M_\lambda$); training on the reference law.

### Status {#status}

- **A composition of audited pieces.** Every input is a result whose own station reports its audit: Corollary `stage3_rate` (Auditor A, correct with F2) and Theorem `stage3_radius` (Auditor B, correct with B2, B7–B10). The composition itself is the two-line argument of Steps 1–4.
- **In the notes.** Corollary C of the explicit-radius note is this part (i), for the second-order radius, with a one-line proof. Corollary B (joint win) and the third-order parent version are **stated without proof** there: "the parent version is analogous" (audit B14).
- **Audited by an agent.** Auditor B (`audit/links-5-7.md`, B11) found the corollary correct with $f_J(h)>0$ added, re-derived the parent radius, and checked numerically: $L\le\Delta\dot c$ in all $380$ families, and no violation of the parent bound; the joint win held at every tested $s<\min\{s_{\max},s_\star,s_\star^{\rm par}\}$. This is an independent agent's review, **not** a human proof check. The source status stays **pending**.
- **Report text pending the author's revision** for B11 (and F2).
- **Checked numerically.** The engine computes $L$, $s_\star^{\rm struct}$ and the parent radius (`constants().structural`, `.parent`). The overlay test `tests/limits-odds.test.js` checks, on E1 and E1c, that $s_\star(L)\le s_\star$ and that both lower bounds of the corollary are positive and below the certificate and the truth at three steps inside the joint radius. Passing checks are evidence, not a proof.
- **Not proof-checked.** Nobody has proof-checked the chain end to end.

### The eight reader tasks {#tasks}

The walkthrough is done when these can be completed without help (plan §0). Each has a worked answer, or a pointer to where it is answered in full.

::: question
**Task 1: the headline.** Restate the headline with all its hypotheses, and say which word of the informal goal each hypothesis qualifies.
---
*What a passing answer contains.*

1. **The setting:** one parent gain $K$; one steepest-descent step of equal Frobenius length $s$ per arm, along $\hat D_0$ (background law $q_{\rm base}$) and along $\hat D_1$ (the mixture $q=(1-\lambda)q_{\rm base}+\lambda q_{\rm tar}$, band frozen at $K$).
2. **The conclusion:** $C(K+s\hat D_1)>C(K+s\hat D_0)$ for the true coverage of a continuous reference law.
3. **The range:** every $0<s\le s_{\max}$ with $s<s_\star(L)$, where $L=f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$.
4. **The hypotheses:** a turn, $\hat D_1\ne\hat D_0$; $M_\lambda>\epsilon_B$; $f_J(h)>0$; the domain of [[t3-radius]] ($P_H\succ0$, compact $\Theta$, continuous $A,B$, a smooth radial density near the threshold radii); and the bookkeeping $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$.
5. **The mapping**, as in the translation table ([[t3-question]]; "Word by word" above): the scope words go with **"better"** (equal length, one update, a common parent, the explicit radius), the closeness-in-cost reading goes with **"near the acceptance boundary"**, and the hypotheses of item 4 go with **"under certain assumptions"**. Grouping them that way is a full answer.

Optional: the parent comparison. If also $\dot c_1>0$, the targeted step beats $C(K)$ too, for $0<s\le s_{\max}$ with $s<\min\{s_\star(L),s_\star^{\rm par}\}$.

*Going further* (not required). Several hypotheses can be pinned to a narrower word:
- the domain qualifies **"conditions"** and **"coverage"**: a reference law with a radial density, not a fixed-radius grid;
- $q_{\rm base}(\mathcal B)>0$ qualifies **"near the acceptance boundary"**: the band must hold some training conditions;
- the turn qualifies **"select"**: the selection must change the step's direction, not only its length;
- $P_H\succ0$ qualifies **"acceptance"**: every unit cost is positive, so each ray has a threshold radius;
- $f_J(h)>0$ qualifies **"raises coverage"**: without mass at the threshold no rate moves;
- $M_\lambda>\epsilon_B$ qualifies **"more than"**: the band must represent the threshold well enough along the turn;
- $\dot c_1>0$ is what an unqualified **"raises"** (better than the parent) needs.
:::

::: question
**Task 2: read off E1 and check Corollary `stage3_rate`(i).** From the figures of [[t3-turn]] and [[t3-rate]], read $b$, $D_0$, $D_1$, the turn, $M_\lambda$ and $\epsilon_B$, and check the rate bound by hand.
---
The figures print (engine): $b=[1.1792\ \ {-0.6956}]$, $D_0=[-0.9313\ \ {-0.5677}]$ and $D_1=0.25D_0-0.75b=[-1.1172\ \ 0.3798]$. The unit directions are $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$, so the turn is $[-0.0929\ \ 0.8423]$, of length $0.84744$ ($50.1^\circ$). $M_\lambda=(\|D_1\|+0.25\|D_0\|)\,\|\text{turn}\|/1.5=(1.1800+0.2727)\times0.84744/1.5=0.8207$. With $\bar g_h=[1.1308\ \ {-0.2855}]$ from `rate-bound`'s readout ([[t3-rate]]), $b-\bar g_h=[0.0484\ \ {-0.4101}]$ and $\epsilon_B=0.4130$. The bound is $0.032338\times0.84744\times(0.8207-0.4130)=0.011174$, and the truth is $0.037594-0.026420=0.011174$. To the seven digits the readout prints, $0.0111737\le0.0111741$: the bound holds, and in E1 it is nearly an equality. Worked in full: [[t3-turn]], *The turn in E1*; [[t3-rate]], exercise *Check (i) on E1 by hand*.
:::

::: question
**Task 3: why only the threshold enters.** Explain with the ray picture why only conditions with $J=h$ enter $\nabla_KC$.
---
Along a ray $(\theta,\hat x)$ the cost is $\varsigma^2\hat J$, so the accepted starts form the segment $[0,\bar\varsigma]$, $\bar\varsigma=\sqrt{h/\hat J}$, and coverage is $C(K)=\langle F(\bar\varsigma)\rangle$. Changing the gain changes $\hat J$, hence moves the end $\bar\varsigma$, and nothing else: the radial law does not depend on $K$. The derivative of $F(\bar\varsigma)$ is $f(\bar\varsigma)\,\nabla\bar\varsigma$, the density at the end times how fast the end moves. Starts strictly inside or outside the segment stay where they are to first order; only the mass at the end, the start whose cost is exactly $h$, crosses. Averaging gives $\nabla C=-f_J(h)\,\bar g_h$, built from threshold conditions only. In full: [[t3-edge]], Moves 1–2 and the figure `edge-sweep`.
:::

::: question
**Task 4: the gradient of the threshold radius.** Derive $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$, where $\hat g=\nabla_K\hat J$.
---
$\bar\varsigma=h^{1/2}\hat J^{-1/2}$, and $h$ does not depend on $K$. By the chain rule ([[tool-matrix-gradient]]), $\nabla_K\bar\varsigma=h^{1/2}\cdot(-\tfrac12)\hat J^{-3/2}\,\nabla_K\hat J=-\tfrac12h^{1/2}\hat J^{-3/2}\,\hat g$. Since $\bar\varsigma^3=h^{3/2}\hat J^{-3/2}$, $h^{1/2}\hat J^{-3/2}=\bar\varsigma^3/h$, so $\nabla_K\bar\varsigma=-\bar\varsigma^3\hat g/(2h)$. The sign: a gain change that raises the unit cost ($\langle\hat g,V\rangle>0$) shrinks the accepted segment. In full: [[t3-edge]], exercise *Derive $\nabla\bar\varsigma$*.
:::

::: question
**Task 5: the annulus and the half.** Explain where $\sqrt{2/3}\,\bar\varsigma$ and $\sqrt2\,\bar\varsigma$ come from, and why admissibility uses $\tfrac12\hat J$ (the report's $\tfrac12q_\theta$).
---
Admissibility asks $s_{\max}\Lambda_i\le\tfrac12\hat J$ on every ray and for both arms. Every bound value of a step $0<s\le s_{\max}$ satisfies $|y-\hat J|\le s\Lambda_i\le s_{\max}\Lambda_i\le\tfrac12\hat J$, so $y\in[\tfrac12\hat J,\tfrac32\hat J]$. The radius $r(y)=\sqrt{h/y}$ decreases in $y$: $y=\tfrac32\hat J$ gives $\sqrt{2/3}\,\bar\varsigma$ and $y=\tfrac12\hat J$ gives $\sqrt2\,\bar\varsigma$. The window does two jobs: $y>0$ keeps every certificate set star-shaped, so each mass is $\langle\varphi(y)\rangle$; and the image is a compact annulus, on which the density is assumed $C^2$, so $\bar\varphi_2$ and $\bar\varphi_3$ are finite. The $\tfrac12$ is a convention: any fraction in $(0,1)$ works, with different constants. It is measured relative to each ray's own $\hat J$ so that one annulus shape serves every ray. In full: [[t3-radius]], Move 4 and exercise *Reader task 5*; [[tool-taylor]], the window.
:::

::: question
**Task 6: signed at second order, worst case at third.** Explain why $\chi_2$ keeps its sign while only the $s^3$ terms are worst-cased, and why $s_\star$ is written in rationalized form.
---
The third-order Taylor expansion of $\varphi$ at $\hat J$ has second-order term $\tfrac12\varphi''(\hat J)(y-\hat J)^2$, with $\varphi''(\hat J)$ a signed number at one point, not a supremum. Since $y-\hat J=-s\,a_i+O(s^2)$, the $s^2$ part of $(y-\hat J)^2$ is exactly $s^2a_i^2$, so each arm's $s^2$ coefficient is exactly $\tfrac12\varphi''(\hat J)a_i^2-\omega k_i$, and the arms are **subtracted**: $\chi_2$ can cancel. Only the leftovers, the tail $\omega T_i$, the square correction $\Lambda^{\rm sq}_i$ and the cubic remainder $\bar\varphi_3\Lambda_i^3$, are of order $s^3$ and need worst cases, which **add** into $\Xi_3$. Part (iv) of [[t3-radius]] shows $-\chi_2$ is the exact $s^2$ coefficient of the true difference, so nothing better is possible at second order. The rationalized form $2\Delta/(\chi_2+\sqrt{\chi_2^2+4\Xi_3\Delta})$ is valid for both signs of $\chi_2$, tends to $\Delta/\chi_2$ as $\Xi_3\to0$, and avoids cancellation when $\chi_2\ge0$; for $\chi_2<0$ the textbook form is the accurate one, and the engine branches. In full: [[t3-radius]], Move 6 and exercise *Reader task 6*; [[tool-taylor]].
:::

::: question
**Task 7: the failure examples.** For each failure example, name the hypothesis it violates.
---
- **E5** (collinear gradients): the turn, $\hat D_1\ne\hat D_0$; then $M_\lambda=0$.
- **E5 at the low threshold**, $\lambda>\lambda^\ast$: only $M_\lambda>\epsilon_B$. The step reverses direction, which **is** a turn (of $180^\circ$, $\|\hat D_1-\hat D_0\|=2$, $M_\lambda=\|b\|=0.2230$), but $0.2230<\epsilon_B=0.2696$, and targeting loses.
- **E3** (two resets): in substance $M_\lambda>\epsilon_B$. The band holds only the accepted start, so $b$ points the wrong way ($M_\lambda=0.634<\|g_{\rm rej}-b\|=1.5$, with the rejected start's gradient standing in for $\bar g_h$). Formally $f_J(h)>0$ fails too (fixed starts), so $\epsilon_B$ is undefined ([[t3-rate]]). The outcome: the background step wins, an outcome reversal.
- **E4** (Stage 2 counterexample): $D_0\ne0$ (so $\hat D_0$, and with it the turn, is undefined; a scalar gain could at most reverse the step), the band law (a hand-picked point mass), and $f_J(h)>0$ (a fixed start).
- **Unequal steps:** equal step lengths.
- **Fixed reset:** a radial density on the threshold annulus.
- **Flat stretch:** the null critical set, a hypothesis of the edge form only, not of the headline.

The gallery of [[t3-limits]] shows each one with its numbers.
:::

::: question
**Task 8: the recorded studies.** What does the theorem **not** claim about the recorded studies?
---
Nothing about their steps. The studies evaluate a finite plant family on a **fixed-radius circle grid**. With finite plants and a fixed radius, coverage is piecewise constant in $K$: there is no gradient at all, so the headline's domain excludes them. The open fixed-reset case, a fixed radius with a continuous plant law, would not cover them either. Their steps are also not local: they move a plant's cost eigenvalues by a median two thirds of the gap to $h$. Evaluated at the archived steps, no a priori bound of this kind was positive in **any of the 57** nonzero first-round pairs, whereas under the continuous circle law the exact certificate passed in $21$ and the true advantage held in $35$. These counts belong to the circle companion's Theorem C and its follow-up, not to Theorem `stage3_radius` (audit B3); a lognormal-radius check of the explicit-radius note also found $0$ of $57$. And $\epsilon_B$ has never been measured on the archives. So the headline is the mechanism plus a small-step guarantee, not a certificate for the recorded steps. In full: [[t3-limits]].
:::

### Where it is used {#uses}

- [[t3-limits]]: what the headline does not claim, the non-examples, and how often its hypotheses hold.
- [[t3-question]]: the story that opens the walkthrough states this result first.
- The report's headline (Corollary `stage3_structural`), pending the author's revision for B11.

## Card

### Statement {#statement}

Domain of Theorem `stage3_radius` (compact $\Theta$, continuous $A,B$, $P_H\succ0$, a radial density on the threshold annulus that is $C^2$ in the radius, defined for every direction and jointly continuous with its first two radial derivatives, a start law independent of $K$); setting of Corollary `stage3_rate` (band frozen, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$); **$f_J(h)>0$**. Fix an admissible $s_{\max}$ and evaluate the constants at it. If $\hat D_1\ne\hat D_0$ and $M_\lambda>\epsilon_B$, let $L=f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)>0$ and $s_\star^{\rm struct}=2L/(\chi_2+\sqrt{\chi_2^2+4\Xi_3L})\le s_\star$. Then for $0<s\le s_{\max}$, $s<s_\star^{\rm struct}$:
$$\begin{aligned}C(K+s\hat D_1)&\ge\underline C_1(s)>\overline C_0(s)\\&\ge C(K+s\hat D_0).\end{aligned}$$
If also $\dot c_1>0$: $\underline C_1(s)-C(K)\ge s\dot c_1-s^2\chi_2^{\rm par}-s^3\Xi_3^{\rm par}$ with $\chi_2^{\rm par}=\mathcal K_1-\tfrac12\langle\varphi''(\hat J)a_1^2\rangle$ and $\Xi_3^{\rm par}=\mathcal T_1+\tfrac12\langle|\varphi''(\hat J)|\Lambda^{\rm sq}_1\rangle+\tfrac16\langle\bar\varphi_3\Lambda_1^3\rangle$, and for $s<\min\{s_\star^{\rm struct},s_\star^{\rm par}\}$ the targeted step beats both the background step and $C(K)$.

### Intuition and example {#intuition}

- [[t3-rate]] bounds the advantage below by $L$, built from the turn and the band; [[t3-radius]]'s radius grows with the advantage; so $s_\star(L)$ is a valid, shorter radius.
- The parent: replace arm 0's bound value by $\hat J$; the parent's ray coverage $\varphi(\hat J)$ is exact, so only arm 1's terms remain.
- E1: $L=0.0111737$, $\Delta\dot c=0.0111741$, $s_{\max}=0.30855$, $s_\star^{\rm struct}=0.28638$, $s_\star=0.28639$, $s_\star^{\rm par}=0.94974$; guarantee $0<s<0.28638$ (numerical).
- E1c (chosen; $0.2\%$ of candidates, after an amended search): $L/\Delta\dot c=0.534$, $s_\star^{\rm struct}=0.20653$, $s_\star^{\rm par}=0.23131$, but $s_{\max}=0.058468$ binds.
- Usually cheap: $s_\star^{\rm struct}/s_\star$ has median $0.80$ on seeded families where $M_\lambda>\epsilon_B$.

### Assumptions and domain {#assumptions}

- $f_J(h)>0$ (F2, B11); $M_\lambda>\epsilon_B$ (forces a turn); $\dot c_1>0$ for the parent comparison.
- The domain of [[t3-radius]]; an admissible $s_{\max}$ chosen first; the guarantee needs $s\le s_{\max}$ and $s$ below the root(s).
- Equal step lengths; one update from a common parent; true coverage of a continuous reference law.
- Not a stronger guarantee than [[t3-radius]]: $s_\star^{\rm struct}\le s_\star$, and $M_\lambda>\epsilon_B$ is sufficient, not necessary, for $\Delta\dot c>0$.
- Every computed radius is numerical; fixed-radius starts are excluded, a finite direction grid with a random radius is not ([[t3-limits]]).

### Proof sketch {#proof}

1. $L>0$: $f_J(h)>0$, $M_\lambda>\epsilon_B\ge0$ forces a nonzero turn.
2. $L\le\Delta\dot c$ (Corollary `stage3_rate`(i)).
3. $\underline C_1-\overline C_0\ge s\Delta\dot c-s^2\chi_2-s^3\Xi_3\ge sL-s^2\chi_2-s^3\Xi_3$, since $\chi_2,\Xi_3$ do not contain $\Delta\dot c$.
4. Positive for $s<s_\star(L)$; $s_\star(L)\le s_\star(\Delta\dot c)$ because the root grows with its constant term ([[tool-taylor]]).
5. Parent: arm 1's third-order ray bound, averaged, against $C(K)=\langle\varphi(\hat J)\rangle$; root $s_\star^{\rm par}$.

Status: a composition of audited pieces; the corollary audited by an agent (correct with $f_J(h)>0$; parent radius re-derived, B11); the parent version stated without proof in the notes (B14); report text pending; checked numerically (engine, `tests/limits-odds.test.js`); not proof-checked. Source review pending.

### Where it is used {#uses}

[[t3-limits]] (what is not claimed; non-examples; odds), [[t3-question]] (the story's headline).
