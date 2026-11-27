+++
summary = "At equal step length, targeting raises coverage faster than background training whenever the band's pull along the turn beats the band error. The proof splits the threshold mean into the band mean, which the turn lemma evaluates exactly, plus an error whose worst case Cauchy–Schwarz bounds. In a boundary–bulk conflict, enough band weight turns a coverage loss into a gain, with an explicit sufficient weight. Rates only: nothing yet about a finite step."
prereqs = ["t3-turn", "t3-band", "t3-edge", "tool-arrows"]
time = "discrete"
sources = [
  { text = "Stage 3 report draft: Corollary stage3_rate (first-order advantage of targeting), parts (i) and (ii), with its proof sketch", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Corollary stage3_rate and its proof sketch; the paragraph after it (sha256 22ac7cc1)", review = "pending" },
  { text = "Theorem-chain note: T6 (COV-RATE, matched-length coverage rates) and T7 (COV-POP, a mixture weight that turns a loss into a gain), in the gradient convention u_i = -D̂_i; T8 (COV-IDEAL) for the ideal limit", kind = "personal note", locator = "discussions/2026-11-19-coverage-chain-theorems.md, §6, T6–T8 (sha256 e6920e03)", review = "pending" },
  { text = "Q&A part 2: what the turn buys, projected onto b and onto the threshold mean; why there cannot be an unconditional ordering (the two-reset reversal E3)", kind = "personal note", locator = "discussions/q_and_a_2.md, 'What does turn mean?' (table 'What each theorem says about the same turn') and 'Why there cannot be an unconditional ordering' (sha256 c275e741); discussions/2026-11-18-t3-boundary-targeting.md, 'How targeting can lose' (sha256 1cddf335)", review = "pending" },
  { text = "Independent agent audit of links 1–4 (Auditor A): Corollary stage3_rate correct with the added hypothesis f_J(h) > 0 (F2); the λ threshold is sufficient, not sharp (F12); status wording (F11)", kind = "personal note", locator = "atlas-overlay/audit/links-1-4.md, §2.8, F2, F11, F12, traps T1, T8, T11, T12; audit/checks/a/check6_rate.py", review = "pending" },
  { text = "How tight the bound is over the declared example search: the rate bound against the true rate difference for all 1,536 candidates", kind = "personal note", locator = "atlas-overlay/examples/search-log.json (fields cdot0, cdot1, rateBound, M, epsB; search quadrature 16 θ nodes × 64 directions), recomputed with the current engine in review/handoffs/W3-B.md", review = "pending" },
]
+++

## Textbook

### The question {#question}

Three earlier lessons each did part of the work.

- [[t3-turn]] compared the two training steps on the **band**: per unit of step length, the targeted direction $\hat D_1$ lowers the band's mean cost faster than the background direction $\hat D_0$, by exactly $M_\lambda\|\hat D_1-\hat D_0\|\ge0$.
- [[t3-edge]] computed what a step does to **coverage**: along a unit direction $V$, coverage changes at the rate $\dot c(V)=f_J(h)\,\langle\bar g_h,-V\rangle$, which involves the threshold mean $\bar g_h$, not the band mean $b$.
- [[t3-band]], just before this lesson, measured the gap between the two means, the band error $\epsilon_B=\|b-\bar g_h\|$.

The question of this lesson joins them: **at equal step length, does the targeted step raise coverage faster than the background step, $\dot c_1>\dot c_0$?** Corollary `stage3_rate`(i) gives a sufficient condition, $M_\lambda>\epsilon_B$: the band's pull along the turn beats the band error. Part (ii) answers a sharper question for the case where background training actually *lowers* coverage: how much band weight $\lambda$ makes the targeted step raise it?

Both answers are about **rates**, derivatives at step length $s=0$. What they say about a step of a given length is the subject of [[t3-radius]] and [[t3-structural]] (\ref{scope}).

### The objects, recalled {#setting}

Inner products and lengths of gain-shaped matrices are Frobenius ([[tool-arrows]]). In the running example E1 the gain is a $1\times2$ matrix $K=[k_1\ \ k_2]$, so every gain-shaped object below is an arrow in a plane and the inner product is the ordinary dot product. The numbers are E1's at its parent gain $K=[2.3689\ \ 3.0373]$, $h=10.161$, $w=1.016$ and $\lambda=0.75$ (engine `arms()`; the worked example below gives more digits).

- **The two steps** ([[t3-turn]]). The background law $q_{\rm base}$ is uniform on E1's $54$-point training grid, and the band law $q_{\rm tar}$ is $q_{\rm base}$ restricted to the band $\mathcal B=\{z:|J_K(z)-h|\le w\}$ and rescaled. Their descent directions are $D_0=-\mathbb E_{q_{\rm base}}[g_z]$ and $D_1=(1-\lambda)D_0-\lambda b$, where $b=\mathbb E_{q_{\rm tar}}[g_z]$ is the **band mean gradient**. Their unit directions are $\hat D_i=D_i/\|D_i\|$. In E1, $b=[1.1792\ \ {-0.6956}]$, $\hat D_0=[-0.8539\ \ {-0.5205}]$ and $\hat D_1=[-0.9468\ \ 0.3218]$.
- **The turn and $M_\lambda$** ([[t3-turn]]). The turn is $\hat D_1-\hat D_0$; in E1 it is $[-0.0929\ \ 0.8423]$, of length $\|\hat D_1-\hat D_0\|=0.8474$ (an angle of $50.1^\circ$). When the turn is nonzero, its unit direction is $n=(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$. The **band rates** $\bar a_i=\langle-b,\hat D_i\rangle$ are the rates at which a unit step along $\hat D_i$ lowers the band's mean cost; in E1, $\bar a_0=0.6449$ and $\bar a_1=1.3404$. The lemma defines
  $$M_\lambda=\frac{\|D_1\|+(1-\lambda)\|D_0\|}{2\lambda}\,\|\hat D_1-\hat D_0\| ,$$
  which is $0$ when the turn is zero, and proves
  $$\bar a_1-\bar a_0=\langle-b,\ \hat D_1-\hat D_0\rangle=M_\lambda\,\|\hat D_1-\hat D_0\|\ \ge0. \label{turn-recall}$$
  So, when the turn is nonzero, $M_\lambda=\langle-b,n\rangle$ is the component of $-b$ along the unit turn: the band's pull along the turn. In E1, $M_\lambda=0.8207$.
- **The coverage rate** ([[t3-edge]]). Coverage is $C(K)=\mu\{z:J_K(z)\le h\}$ under the continuous reference law $\mu$ (in E1: mass uniform on $[0.5,\ 2.5]$ and a Gaussian start). $f_J(h)$ is the density of the cost at the threshold, and, when $f_J(h)>0$, $\bar g_h$ is the **threshold mean**: the density-weighted mean cost gradient over the conditions whose cost is exactly $h$. The rate along a unit direction $V$ is $\dot c(V)=f_J(h)\langle\bar g_h,-V\rangle$. We write $\dot c_i=\dot c(\hat D_i)$ for the two arms. In E1, $f_J(h)=0.03234$ and $\bar g_h=[1.1308\ \ {-0.2855}]$.
- **The band error** ([[t3-band]]). $\epsilon_B=\|b-\bar g_h\|$ is the distance between the band mean, which training sees, and the threshold mean, which coverage responds to. It is computable at $K$ from the model. On this page the **error vector** is $e=\bar g_h-b$, the threshold mean minus the band mean, so $\epsilon_B=\|e\|$. With the unit turn $n$, these are the letters of [[tool-arrows]]'s Cauchy–Schwarz form $\langle e',n\rangle\ge-\|e'\|$ (written with $e$ there), but below it is applied to $e'=-e$, which has the same length $\epsilon_B$: the error term of this page is $\langle-e,n\rangle$, not $\langle e,n\rangle$. [[t3-band]] shows that it shrinks to $0$ as the band narrows when training draws from the reference law itself. E1 trains on a $54$-point grid instead, so its band error is not small: $\epsilon_B=0.4130$, about half of $M_\lambda$.
- **The conflict scalar.** On this page $c$ denotes $c=\langle\bar g_h,D_0\rangle$. Since $\dot c_0=f_J(h)\langle\bar g_h,-D_0\rangle/\|D_0\|=-f_J(h)\,c/\|D_0\|$, the condition $c>0$ says that **background training lowers coverage**, to first order. The notes call this a boundary–bulk conflict: the average over all training conditions pulls against the conditions at the threshold. E1 has no conflict ($c=-0.8911$); its variant E1c does.

All gradients are in the same units, so $M_\lambda$, $\epsilon_B$, $\|b\|$ and $\|\bar g_h\|$ can be compared directly. The sign conventions follow the report's descent directions; the notes' $u_i=-\hat D_i$ flip every inner product with the turn ([[t3-turn]], the dictionary).

### Why the statement looks like this {#why}

**Goal.** Show $\dot c_1>\dot c_0$. Subtract the two rates; the inner product is linear, so the difference is one inner product with the turn:
$$\begin{aligned}\dot c_1-\dot c_0&=f_J(h)\langle\bar g_h,-\hat D_1\rangle-f_J(h)\langle\bar g_h,-\hat D_0\rangle\\&=f_J(h)\,\langle-\bar g_h,\ \hat D_1-\hat D_0\rangle .\end{aligned} \label{goal}$$
Since $f_J(h)>0$, the sign is the sign of $\langle-\bar g_h,\hat D_1-\hat D_0\rangle$: the shadow of the threshold's descent direction on the turn.

**Obstacle.** [[t3-turn]] evaluated a shadow on the same turn exactly, but the shadow of the **band's** descent direction $-b$, not of $-\bar g_h$. The turn is one arrow, and the two differences measure it against two different arrows. Seen by the band, through the band rates $\bar a_i$, which [[t3-turn]] proved always nonnegative:
$$\bar a_1-\bar a_0=\langle-b,\ \hat D_1-\hat D_0\rangle .$$
Seen by the threshold, which is what we want:
$$\frac{\dot c_1-\dot c_0}{f_J(h)}=\langle-\bar g_h,\ \hat D_1-\hat D_0\rangle .$$
Training sees only the band, so the turn always points toward $-b$. Whether it also points toward $-\bar g_h$ depends on how well $b$ represents $\bar g_h$, and nothing about the threshold mean is known except how far it is from $b$.

**Move: split the unknown arrow into a known arrow plus an error.** Write $\bar g_h=b+e$ with the error vector $e=\bar g_h-b$, so that $-\bar g_h=-b+(-e)$, and use linearity:
$$\langle-\bar g_h,\ \hat D_1-\hat D_0\rangle=\underbrace{\langle-b,\ \hat D_1-\hat D_0\rangle}_{\text{known: }M_\lambda\|\hat D_1-\hat D_0\|}+\underbrace{\langle -e,\ \hat D_1-\hat D_0\rangle}_{\text{error term}} .$$
The first piece is \ref{turn-recall}. For the second, only the length of the error is known, $\|e\|=\epsilon_B$, not its direction. [[tool-arrows]] gives the worst case of a shadow whose arrow is known only by its length: for an error vector $e$ and a unit vector $n$, $\langle e,n\rangle\ge-\|e\|$, with equality exactly when $e$ points straight against $n$ (Cauchy–Schwarz, in the lower-bound form used there). Apply it to $-e$, which has the same length $\epsilon_B$, and to the unit turn $n$: since the error term is $\|\hat D_1-\hat D_0\|\,\langle-e,n\rangle$,
$$\langle -e,\ \hat D_1-\hat D_0\rangle\ \ge\ -\epsilon_B\,\|\hat D_1-\hat D_0\| ,$$
with equality exactly when $-e$ points straight against $n$, that is, when $e=\epsilon_B\,n$: the threshold mean exceeds the band mean by the whole band error, straight along the turn. (If the turn is zero, both sides are $0$.)

**What falls out.** Adding the two pieces and multiplying by $f_J(h)$:
$$\dot c_1-\dot c_0\ \ge\ f_J(h)\,\|\hat D_1-\hat D_0\|\,\big(M_\lambda-\epsilon_B\big).$$
Every factor has a job.

- $f_J(h)$ converts a gradient shadow into a coverage rate: how much reference mass sits at the threshold, per unit of cost.
- $\|\hat D_1-\hat D_0\|$ sets the **size**: no turn, no advantage. This is why [[t3-turn]] moved exactly one power of the turn length into $M_\lambda$. The error term is proportional to one power of the turn, so after factoring, the known part and the error compare like with like.
- $M_\lambda-\epsilon_B$ sets the **sign**. $M_\lambda>\epsilon_B$ reads: **the known good part beats the worst case of the unknown part.** It is the same comparison as the "known part beats the worst error" exercise of [[tool-arrows]], with the unit turn in the role of the unit arrow.

The bound is sharp only in the worst case, when the error $e=\bar g_h-b$ points straight along the turn. Otherwise the true difference is larger, and a failed condition $M_\lambda\le\epsilon_B$ does not mean that targeting loses (\ref{scope}).

**Part (ii): a sign flip that is linear in $\lambda$.** Now suppose background training lowers coverage, $c=\langle\bar g_h,D_0\rangle>0$, so $\dot c_0<0$. The question is no longer which arm is faster but whether the targeted arm raises coverage at all. Its rate has the sign of $\langle\bar g_h,-D_1\rangle$ (dividing by $\|D_1\|>0$ does not change a sign), and Move 1 of [[t3-turn]], $D_1=(1-\lambda)D_0-\lambda b$, makes this **linear in $\lambda$**:
$$\langle\bar g_h,-D_1\rangle=-(1-\lambda)\,c+\lambda\,\langle\bar g_h,b\rangle .$$
At $\lambda=0$ it is $-c<0$. At $\lambda=1$ it is $\langle\bar g_h,b\rangle$, how much the band agrees with the threshold, again unknown. The same split bounds it from below: $\langle\bar g_h,b\rangle=\|\bar g_h\|^2+\langle\bar g_h,b-\bar g_h\rangle\ge\|\bar g_h\|^2-\|\bar g_h\|\epsilon_B$. If $\epsilon_B<\|\bar g_h\|$, this lower bound $\beta=\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)$ is positive. A line that starts at $-c$ and ends at least at $\beta>0$ crosses zero once, and solving $-(1-\lambda)c+\lambda\beta=0$ gives the weight $\lambda^\ast=c/(c+\beta)$ in the statement. The condition $\epsilon_B<\|\bar g_h\|$ says that the band error is smaller than the threshold mean itself, so the band cannot point against the threshold.

### Statement {#statement}

::: theorem {#cor-rate} First-order advantage of targeting (Corollary `stage3_rate`, with the audit's added hypothesis F2 and wording fix F12)
Assume the setting of Lemma `stage3_turn` ([[t3-turn]]: the band and weights frozen at $K$, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0\ne0$, $D_1\ne0$), the hypotheses of Theorem `stage3_edge` in ray form ([[t3-edge]]), and **$f_J(h)>0$**, so that $\bar g_h$ and $\epsilon_B=\|b-\bar g_h\|$ are defined. Let $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$.

**(i)** The coverage rates satisfy
$$\dot c_1-\dot c_0\ \ge\ f_J(h)\,\|\hat D_1-\hat D_0\|\,\big(M_\lambda-\epsilon_B\big). \label{rate-bound}$$
Equality holds exactly when the turn is zero or the error points straight along the unit turn, $e=\bar g_h-b=\epsilon_B\,n$ with $n=(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$. In particular, if $M_\lambda>\epsilon_B$, then $\dot c_1>\dot c_0$.

**(ii)** Suppose $c=\langle\bar g_h,D_0\rangle>0$ and $\epsilon_B<\|\bar g_h\|$, and put
$$\lambda^\ast=\frac{c}{c+\|\bar g_h\|\,\big(\|\bar g_h\|-\epsilon_B\big)} . \label{lambda-star}$$
Then $0<\lambda^\ast<1$, and **it suffices** that $\lambda>\lambda^\ast$ for $\dot c_1>0>\dot c_0$. The threshold is attained only in the worst case $b=\bar g_h-\epsilon_B\,\bar g_h/\|\bar g_h\|$; in general the sign of $\dot c_1$ changes at the weight $c/(c+\langle\bar g_h,b\rangle)\le\lambda^\ast$.
:::

The two parts answer different questions. Part (i) compares the arms; both rates may be positive (E1) or of opposite signs (E1c). Part (ii) is about the sign of the targeted rate alone, and it needs no turn identity, only Move 1.

### Proof {#proof}

::: proof
**Part (i).** Write $\text{turn}=\hat D_1-\hat D_0$.

- *Step 1: one inner product.* By the definition of $\dot c_i$ and linearity of the inner product, $\dot c_1-\dot c_0=f_J(h)\langle-\bar g_h,\text{turn}\rangle$, which is \ref{goal}.
- *Step 2: split.* $-\bar g_h=-b+(-e)$ with $e=\bar g_h-b$, so $\langle-\bar g_h,\text{turn}\rangle=\langle-b,\text{turn}\rangle+\langle-e,\text{turn}\rangle$.
- *Step 3: the known piece.* Lemma `stage3_turn`(ii), recalled in \ref{turn-recall}: $\langle-b,\text{turn}\rangle=M_\lambda\|\text{turn}\|$.
- *Step 4: the error piece.* If the turn is zero, $\langle-e,\text{turn}\rangle=0$. Otherwise $\text{turn}=\|\text{turn}\|\,n$ with the unit turn $n$, and Cauchy–Schwarz in the form $\langle e,n\rangle\ge-\|e\|$ ([[tool-arrows]]), applied to the error $-e$ of length $\epsilon_B$, gives $\langle-e,\text{turn}\rangle=\|\text{turn}\|\langle-e,n\rangle\ge-\epsilon_B\|\text{turn}\|$.
- *Step 5: add and multiply.* $\langle-\bar g_h,\text{turn}\rangle\ge\|\text{turn}\|(M_\lambda-\epsilon_B)$. Multiplying by $f_J(h)>0$ keeps the direction of the inequality, and Step 1 gives \ref{rate-bound}.
- *Step 6: equality.* Steps 1–3 are identities, so equality in \ref{rate-bound} is equality in Step 4. By the equality case of Cauchy–Schwarz, that happens exactly when $\text{turn}=0$ or $-e$ points straight against $n$; its length is $\epsilon_B$, so $e=\epsilon_B\,n$.
- *Step 7: the strict conclusion.* If $M_\lambda>\epsilon_B$, then $M_\lambda>0$. By its definition (recalled in \ref{setting}), $M_\lambda$ is a nonnegative coefficient times $\|\hat D_1-\hat D_0\|$, so it is $0$ when the turn is zero; hence the turn is nonzero, so $\|\text{turn}\|>0$. With $f_J(h)>0$ the right side of \ref{rate-bound} is positive, and so is $\dot c_1-\dot c_0$.

**Part (ii).**

- *Step 1: the background rate.* $\dot c_0=f_J(h)\langle\bar g_h,-D_0\rangle/\|D_0\|=-f_J(h)\,c/\|D_0\|<0$, because $f_J(h)>0$ and $c>0$.
- *Step 2: the band's agreement with the threshold.* Since $b=\bar g_h-e$, $\langle\bar g_h,b\rangle=\langle\bar g_h,\bar g_h\rangle+\langle\bar g_h,-e\rangle\ge\|\bar g_h\|^2-\|\bar g_h\|\,\epsilon_B=\beta$, by Cauchy–Schwarz in the form $\langle a,u\rangle\ge-\|a\|\,\|u\|$ with $a=\bar g_h$ and $u=-e$. Here $\beta$ is a helper name local to this proof and the examples. $\beta=\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)>0$ because $\epsilon_B<\|\bar g_h\|$.
- *Step 3: linear in $\lambda$.* Lemma `stage3_turn`(i), $D_1=(1-\lambda)D_0-\lambda b$, gives $\langle\bar g_h,-D_1\rangle=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle\ge-(1-\lambda)c+\lambda\beta$, because $\lambda>0$.
- *Step 4: solve.* $-(1-\lambda)c+\lambda\beta>0$ exactly when $\lambda(c+\beta)>c$, that is, $\lambda>\lambda^\ast=c/(c+\beta)$. Since $c>0$ and $\beta>0$, $0<\lambda^\ast<1$.
- *Step 5: the targeted rate.* For $\lambda>\lambda^\ast$, $\langle\bar g_h,-D_1\rangle>0$. In particular $D_1\ne0$, and $\dot c_1=f_J(h)\langle\bar g_h,-D_1\rangle/\|D_1\|>0$. With Step 1, $\dot c_1>0>\dot c_0$.
- *Step 6: when the threshold is exact.* Without the lower bound of Step 2, Step 3 is an equality, $\langle\bar g_h,-D_1\rangle=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle$, which changes sign exactly at $\lambda=c/(c+\langle\bar g_h,b\rangle)$. This is at most $\lambda^\ast$, since $\langle\bar g_h,b\rangle\ge\beta$, and it equals $\lambda^\ast$ exactly when Step 2 is an equality: $-e$ is a nonnegative multiple of $-\bar g_h$ of length $\epsilon_B$, that is, $e=\epsilon_B\,\bar g_h/\|\bar g_h\|$ and $b=\bar g_h-\epsilon_B\,\bar g_h/\|\bar g_h\|$.
:::

**Where $f_J(h)>0$ enters** (audit F2). It defines $\bar g_h$ and $\epsilon_B$, it keeps the direction of the inequality in Step 5 of (i), and it makes both strict conclusions strict. If no reference mass sits at the threshold, every rate is $0$: [[t3-edge]]'s non-example of an unreachable threshold has $\dot c_0=\dot c_1=0$, so "targeting has the larger rate" and "$\dot c_1>0>\dot c_0$" are both false there. The report's statement omits the hypothesis; part (iii) of the notes' assumption "Regular" contains it.

### Worked example: E1, where the bound is almost an equality {#example}

::: example {#ex-e1} The rate bound on E1
All numbers are from the engine (`arms()` on the pinned example E1, at $32$ θ nodes $\times$ $128$ directions), rounded as shown. Doubling the nodes or the directions changes $\dot c_1-\dot c_0$ and the bound by less than $10^{-15}$ (engine `quadError`).

- **The ingredients.** $f_J(h)=0.032338$, $\|\hat D_1-\hat D_0\|=0.84744$, $M_\lambda=0.82072$. The error is $e=\bar g_h-b=[-0.0484\ \ 0.4101]$, of length $\epsilon_B=0.41299$.
- **The known part.** $f_J(h)\,M_\lambda\|\text{turn}\|=0.032338\times0.82072\times0.84744=0.022491$.
- **The worst case of the error.** $f_J(h)\,\epsilon_B\|\text{turn}\|=0.032338\times0.41299\times0.84744=0.011318$.
- **The bound** is their difference. Computed in one product, $f_J(h)\|\text{turn}\|(M_\lambda-\epsilon_B)=0.032338\times0.84744\times0.40773=0.011174$. (Subtracting the two rounded parts gives $0.011173$; the last digit is rounding.)
- **The truth.** From [[t3-edge]], $\dot c_0=0.026420$ and $\dot c_1=0.037594$, so $\dot c_1-\dot c_0=0.011174$.

To the digits printed, the bound **is** the true difference. At full precision the engine gives $0.0111741$ against the bound $0.0111737$: a gap of $3.3\times10^{-7}$, which no hand computation from four- or five-digit inputs can resolve.

**Why the bound is nearly exact here.** By the equality case, the bound is exact when the error $e=\bar g_h-b$ points straight along the turn. In E1 it almost does. The unit turn is $n=[-0.1096\ \ 0.9940]$, nearly straight up the second gain axis, and the error $e=\bar g_h-b=[-0.0484\ \ 0.4101]$ points nearly straight up it too: the cosine of the angle between them is $0.99997$. In words, the band's six conditions exaggerate exactly the component of the gradient, in the second entry of the gain, along which the band turns the step. The band's pull along the turn is $M_\lambda=\langle-b,n\rangle=0.8207$; the threshold's pull along the turn is $\langle-\bar g_h,n\rangle=0.4077$, smaller by almost the whole band error, $0.4130$.

**This is a property of E1, not of the bound.** Nothing forces the error to point along the turn. The error $e$ does not depend on $\lambda$, but the turn does, so even within E1 the coincidence loosens as $\lambda$ moves away from $0.75$: the cosine of the angle between $e$ and $n$ is $0.961$, $0.992$ and $0.997$ at $\lambda=0.25$, $0.5$ and $0.9$, and the bound is $97.7\%$, $99.4\%$ and $99.7\%$ of the true difference. Across families it is usually far from tight:

- In the conflict variant E1c (\ref{conflict}), the bound is only $53\%$ of the true difference, and the error $e$ even points partly **against** the turn.
- Over the declared example search (`examples/search-log.json`; $1{,}536$ candidates at the search quadrature of $16$ θ nodes $\times$ $64$ directions), $230$ candidates have $M_\lambda>\epsilon_B$. Among them, the bound is a median $47\%$ of the true difference, below $7\%$ for a tenth of them, and within $1\%$ for only $12$ ($5.2\%$). E1 is the tightest of the $230$. It was not chosen for tightness: the search ranked candidates by their turn and their explicit radius ([[t3-turn]], [[t3-limits]]).
- The bound held in all $1{,}508$ candidates where it is defined, as the proof says it must. In the other $28$ the band was empty (no training condition within $w$ of $h$), so $q_{\rm tar}$, $b$, $\epsilon_B$ and the bound do not exist; no candidate was dropped for any other reason (\ref{assumptions}, the empty band).

**What E1 shows.** $M_\lambda=0.8207$ is about twice $\epsilon_B=0.4130$, so (i) predicts $\dot c_1>\dot c_0$, and the targeted step does raise coverage faster. Both rates are positive: E1 has no conflict, since $c=\langle\bar g_h,D_0\rangle=-0.8911<0$. Part (ii) does not apply, and the targeted rate is positive for every $\lambda$ (exercise *No conflict in E1*).

**How typical E1 is.** E1 was chosen by a declared search that required, among other things, $M_\lambda>\epsilon_B$; only $15.0\%$ of the $1{,}536$ candidates met that, and E1 is one of $17$ ($1.1\%$) that met all four main criteria ([[t3-setting]]). The inequality holds for every candidate; its hypothesis $M_\lambda>\epsilon_B$ usually does not.
:::

### Worked example: E1c, a conflict {#conflict}

::: example {#ex-e1c} The conflict variant E1c
**E1c is a chosen illustration, and a rare one.** It is one of $3$ of the $1{,}536$ searched candidates ($0.2\%$) that meet all five selection criteria, and it was found only after the search was amended (a declared second stage that rescanned with a $25\times$ larger cap; `examples/pinned.json` records both stages). Conflict alone, $\dot c_0<0<\dot c_1$, occurred in $0.7\%$ of the candidates. Its family is the double integrator with time step $0.5$, mass uniform on $[0.25,\ 4]$, drag $0.5$, $R=1$ and $H=6$, at the parent $K=[0.3107\ \ 0.3612]$, $h=13.93$, $w=1.393$ and $\lambda=0.75$ (engine `arms()`; quadrature error at most $5\times10^{-7}$ on $\epsilon_B$ and $3\times10^{-8}$ on the rates).

- **The ingredients.** $f_J(h)=0.020101$; $\bar g_h=[-1.07193\ \ {-4.51969}]$, $\|\bar g_h\|=4.64507$; $b=[-2.39988\ \ {-3.54592}]$; $\epsilon_B=1.64672$; $D_0=[-0.00746\ \ {-0.55744}]$, $\|D_0\|=0.55749$.
- **Conflict.** $c=\langle\bar g_h,D_0\rangle=2.5275>0$, so $\dot c_0=-f_J(h)\,c/\|D_0\|=-0.020101\times2.5275/0.55749=-0.09113$: the background step **lowers** coverage.
- **Part (ii).** $\beta=\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)=4.64507\times2.99835=13.9275$, so $\lambda^\ast=2.5275/(2.5275+13.9275)=0.1536$. At $\lambda=0.75>\lambda^\ast$ the corollary guarantees $\dot c_1>0$, and indeed $\dot c_1=0.08647$.
- **The threshold is sufficient, not sharp** (audit F12). The band agrees with the threshold more than the worst case allows: $\langle\bar g_h,b\rangle=18.599$, against the guaranteed $\beta=13.93$. So the targeted rate actually changes sign at $\lambda=2.5275/(2.5275+18.599)=0.1196$. Between $0.1196$ and $0.1536$ the targeted step already raises coverage ($\dot c_1=0.0360$ at $\lambda=0.15$) without the corollary saying so; at $\lambda=0.10$, $\dot c_1=-0.0302$.
- **Part (i).** The turn is large, $145.3^\circ$, with $\|\text{turn}\|=1.9088$ and $M_\lambda=4.1168>\epsilon_B$. The bound is $0.020101\times1.9088\times(4.1168-1.6467)=0.09477$, while $\dot c_1-\dot c_0=0.08647+0.09113=0.17760$. The bound holds with room to spare: it is $53\%$ of the truth. Here the error $e=\bar g_h-b$ has a negative shadow on the unit turn (cosine $-0.31$), so the threshold's pull along the turn, $\langle-\bar g_h,n\rangle=4.629$, is even larger than the band's, $M_\lambda=4.117$. Cauchy–Schwarz cannot know that and charges the full $\epsilon_B$.
:::

### See it {#figure}

::: figure {#fig-rate-bound}
{{rate-bound}}
The gain plane at the parent, with the origin at the parent gain. The thick orange arrow is the band's descent direction $-b$, and the dark arrow is the threshold's descent direction $-\bar g_h$. The shaded disk around the tip of $-b$ has radius $\epsilon_B$: the corollary knows only that the tip of $-\bar g_h$ lies in it. (By the definition of $\epsilon_B$ it always lies on the rim; what is special to E1 is where on the rim: almost exactly at the worst point, the one farthest back along $n$.) On the unit circle, the gray and green dots are $\hat D_0$ and $\hat D_1$, and the pink chord between them is the turn; the dashed pink line through the origin is the unit turn direction $n$. Dotted lines drop perpendicularly onto it from the tip of $-b$ (foot at $M_\lambda$), from the tip of $-\bar g_h$ (foot at $\langle-\bar g_h,n\rangle$, the truth) and from the disk's worst point $-b-\epsilon_B n$, the one farthest back along $n$ (foot at $M_\lambda-\epsilon_B$, the bound). The truth can never fall behind the bound, because the whole disk lies ahead of its worst point. The readout prints the two rates, their difference, the bound and the gap; move $\lambda$ to see the turn and $M_\lambda$ change while $b$, $\bar g_h$ and $\epsilon_B$ stay fixed. **E1c** is the conflict variant (selecting it shows its selection disclosure); the scale under the slider marks the sufficient weight $\lambda^\ast$ and the weight where $\dot c_1$ actually changes sign. Its gradients are long, so the unit circle is drawn larger than the gradient scale, and the note under the plot says by how much. **E3** is the non-example below, with the rejected start's gradient standing in for $\bar g_h$.
:::

### A non-example: the two-reset reversal (E3) {#non-example}

Without some hypothesis linking the band to the threshold, there is no ordering at all. The two-reset example of 18 November shows it with the same step length for both arms, and with both arms lowering the cost of both starts.

::: example {#ex-e3} E3: the band holds only the start that is already accepted
One plant, $A=\begin{pmatrix}0.6&0.45\\0.1&0.3\end{pmatrix}$, $B=\begin{pmatrix}1\\0\end{pmatrix}$, $Q=I$, $R=0.1$, $H=2$, parent $K=[0\ \ 0]$, and two equally likely fixed starts, $(1,0)$ and $(0,1)$. The threshold is $h=1.327$, the band half-width $w=0.036$ and $\lambda=2/7$ (engine `examples.twoReset()`, `arms()`).

- **The band.** The costs are $1.37$ for the start $(1,0)$, which is **rejected**, and $1.2925$ for $(0,1)$, which is **accepted**. Only the accepted start is within $w$ of $h$ ($|1.2925-1.327|=0.0345$), so the band holds it alone, and $b$ is its gradient: $b=g_{\rm acc}=[0\ \ {-0.9}]$. The rejected start has $g_{\rm rej}=[-1.2\ \ 0]$.
- **The steps.** $D_0=-\tfrac12(g_{\rm rej}+g_{\rm acc})=[0.6\ \ 0.45]$, and $D_1=\tfrac57D_0-\tfrac27b=[0.4286\ \ 0.5786]$. The unit directions are $\hat D_0=[0.8\ \ 0.6]$ and $\hat D_1=[0.5952\ \ 0.8036]$, a turn of $16.6^\circ$ with $\|\text{turn}\|=0.28873$ and $M_\lambda=0.63450$. The band rates are $\bar a_0=0.54$ and $\bar a_1=0.7232$: as [[t3-turn]] promises, the targeted step serves the band better.
- **The turn points the wrong way.** The only start that can change status is the rejected one. Per unit step, the background direction lowers its cost at the rate $\langle-g_{\rm rej},\hat D_0\rangle=0.9600$, the targeted direction at only $\langle-g_{\rm rej},\hat D_1\rangle=0.7143$. The turn moves the step toward the start that is already accepted and away from the one that could be gained.
- **The outcome.** After a step of length $0.05$ along each unit direction, the rejected start's cost is $1.3238<h$ under the background step, which brings coverage from $1/2$ to $1$, and $1.3353>h$ under the targeted step, which leaves coverage at $1/2$.
:::

**Which hypothesis fails.** Formally, the corollary does not apply at all: E3's reference law is two fixed starts, so no reference mass has a cost density at $h$, $f_J(h)=0$, and $\bar g_h$ and $\epsilon_B$ are undefined (audit F2; [[t3-edge]], fixed radius). But the mechanism is exactly the one that $M_\lambda>\epsilon_B$ guards against. Part (i)'s inequality is pure algebra once $\dot c_i$ is replaced by $\langle v,-\hat D_i\rangle$ for **any** arrow $v$: $\langle-v,\text{turn}\rangle\ge\|\text{turn}\|(M_\lambda-\|b-v\|)$. In E3 the arrow that matters is $v=g_{\rm rej}$, the gradient of the only condition that can cross, and the band represents it badly: $\|g_{\rm rej}-b\|=\|[-1.2\ \ 0.9]\|=1.5$, more than twice $M_\lambda=0.6345$. The algebra then gives $\langle-g_{\rm rej},\text{turn}\rangle\ge0.28873\times(0.6345-1.5)=-0.2499$, a negative bound, and the truth is $-0.2457$. In the notes' words, the turn payoff ($\bar a_1-\bar a_0\approx0.18$ per unit step) loses to the spread between the band and the conditions that can change status. Any a priori claim that targeting wins needs a hypothesis that E3 fails; "$M_\lambda>\epsilon_B$" is such a hypothesis.

**A failure inside the corollary's domain: E5 at a low threshold.** E5 of [[t3-turn]] has three scalar plants, and its one-dimensional start is $x=\pm\varsigma$: an equally likely sign times a radius with the Rayleigh density $f(\varsigma)=\varsigma e^{-\varsigma^2/2}$ (engine `examples.collinear`: the sign directions and the Rayleigh radius of E1, so not a one-dimensional Gaussian). The radius has a density, so $f_J(h)>0$ and everything is defined. At $h=0.6$, $w=0.15$ and $\lambda=0.62$, just past the jump of [[t3-turn]], the targeted step reverses the background step: $\|\text{turn}\|=2$ and $M_\lambda=\|b\|=0.2230$. The band holds the two cheapest of the nine training conditions; their mean is $b=[0.2230;\ 0]$, while the threshold mean is $\bar g_h=[-0.0466;\ 0]$, pointing the other way, so $\epsilon_B=0.2696>M_\lambda$. The engine gives $\dot c_0=0.01540$ and $\dot c_1=-0.01540$: **targeting loses**, and the bound $f_J(h)\cdot2\cdot(0.2230-0.2696)=-0.03079$ equals the true difference, because every gradient in E5 lies on one axis, so the error $e=\bar g_h-b$ cannot help pointing straight along the turn. At E5's default threshold $h=1.9$ there is no turn at all, and (i) reads $\dot c_1-\dot c_0\ge0$ with equality: $\dot c_0=\dot c_1=0.03760$.

### What the corollary does not say {#scope}

- **Nothing about a particular step length.** $\dot c_i$ is a derivative at $s=0$. $\dot c_1>\dot c_0$ implies $C(K+s\hat D_1)>C(K+s\hat D_0)$ for all small enough $s$, but not for which $s$. In E3 the reversal is already visible at $s=0.05$; in E1 the true advantage of the targeted step ends near $s=0.975$ ([[t3-radius]]). An explicit length is the job of [[t3-radius]], and [[t3-structural]] composes it with this corollary.
- **Nothing when $M_\lambda\le\epsilon_B$.** The condition is sufficient. Over the example search, $577$ of the $1{,}278$ candidates with a nonempty band and $M_\lambda\le\epsilon_B$ still had $\dot c_1>\dot c_0$ ($28$ had an empty band), and the audit's end-to-end check found the same in $4$ of $6$ such families. A failed sufficient condition is not a proof that targeting loses (trap T11); E5 at a low threshold shows that it can lose.
- **Nothing about unequal step lengths.** With lengths $s_0\ne s_1$, the first-order comparison is $s_1\dot c_1-s_0\dot c_0$, and a longer background step can overturn a better direction (Remark `stage3_scope`; [[t3-turn]], \ref{question} there).
- **Nothing about the recorded studies.** They use a fixed-radius circle grid, which has no cost density at $h$; the corollary's hypotheses fail there, and [[t3-limits]] records what the studies do and do not show.
- **Nothing about several rounds.** One update from one parent.

### Assumptions and where they enter {#assumptions}

- **Lemma `stage3_turn`'s setting** (frozen band and weights, $q_{\rm base}(\mathcal B)>0$, $0<\lambda<1$, $D_0,D_1\ne0$). Step 3 of (i) uses the turn identity; Step 3 of (ii) uses Move 1, $D_1=(1-\lambda)D_0-\lambda b$.
- **A nonempty band, $q_{\rm base}(\mathcal B)>0$.** If no training condition lies within $w$ of $h$ (a finite grid can have an empty band, [[t3-arms]]), the band law $q_{\rm tar}$ is undefined, and so are $b$, $M_\lambda$, $\epsilon_B$ and the bound: the corollary says nothing. The engine then reports an empty band and falls back to training on $q_{\rm base}$ alone, so $D_1=D_0$ and there is no turn ([[t3-turn]]). Over the example search, $28$ of the $1{,}536$ candidates had an empty band.
- **Theorem `stage3_edge`, ray form.** It makes $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$ the actual first-order coverage rates, two-sided directional derivatives of $C$ ([[t3-edge]]). Without it, (i) is still an inequality between numbers, but not about coverage.
- **$f_J(h)>0$** (audit F2). It defines $\bar g_h$ and $\epsilon_B$, keeps the inequality's direction when multiplying, and makes the conclusions strict.
- **One inner product throughout.** Unit directions, the turn's length, $M_\lambda$, $\epsilon_B$ and Cauchy–Schwarz are all Frobenius. Measuring the band error in another norm would break Step 4.
- **For (ii): $c>0$ and $\epsilon_B<\|\bar g_h\|$.** The first is what "conflict" means; without it, every $\lambda$ already gives $\dot c_1>0$ when $\epsilon_B<\|\bar g_h\|$ (exercise *No conflict in E1*). The second makes $\beta>0$; without it the band could point against the threshold, and no weight would be guaranteed to help.
- **Not used:** the size of $w$, the band lemma's limit $w\to0$, any finite step, and the second derivatives of the radial density. [[t3-band]] is needed only to understand why $\epsilon_B$ can be small; the proof uses $\epsilon_B$ as a given number.

### Status {#status}

- **Proved in the notes.** The theorem-chain note proves T6 (`COV-RATE`, "new composition") and T7 (`COV-POP`, "proved"), in the gradient convention $u_i=-\hat D_i$, given the ray form T5. The thresholds agree: the notes' $c=-\langle\bar g_h,m_0\rangle$ is this page's $\langle\bar g_h,D_0\rangle$. The proof above is that proof in the descent convention, with the equality cases and the exact crossing written out.
- **Audited by an agent; correct with F2.** Auditor A (`audit/links-1-4.md`, §2.8) re-derived both parts and found them correct with the added hypothesis $f_J(h)>0$ (F2), which part (iii) of the notes' assumption "Regular" contains and the report dropped. F12: the $\lambda$ threshold is sufficient, attained only in the worst case. F11: the report's "complete proofs in the notes" holds given T5 in the report's generality, which the ray-form sketch of [[t3-edge]] supplies. This is an independent agent's check, not the author's; the source status stays **pending**.
- **Report text pending the author's revision** for F2, F11 and F12.
- **Checked numerically.** Audit check 6: on $20{,}000$ abstract instances the smallest normalized slack in (i) is $-5.9\times10^{-16}$ (rounding), and the equality case is attained to $10^{-15}$; part (ii) has $0$ violations in $65{,}900$ pairs, and the threshold is tight in the worst case in $6{,}590$ of $6{,}590$ instances; end to end on $10$ families, the rates match finite differences of coverage to $1.2\times10^{-9}$ and the bound holds in all $10$. The engine's tests check (i) and (ii); the example search shows no violation in $1{,}508$ candidates. Passing checks are evidence, not a proof.

### Exercises {#exercises}

::: question
**Check (i) on E1 by hand.** With $f_J(h)=0.032338$, $\|\hat D_1-\hat D_0\|=0.84744$, $M_\lambda=0.82072$, $\epsilon_B=0.41299$, $\dot c_0=0.026420$ and $\dot c_1=0.037594$, compute the bound and the true difference. Does $M_\lambda>\epsilon_B$ hold, and what does (i) then promise?
---
$M_\lambda-\epsilon_B=0.40773$, and $0.84744\times0.40773=0.34553$, so the bound is $0.032338\times0.34553=0.011174$. The true difference is $0.037594-0.026420=0.011174$. They agree to the five digits printed; the engine's full-precision gap is $3.3\times10^{-7}$. $M_\lambda=0.82072>0.41299=\epsilon_B$, so (i) promises $\dot c_1>\dot c_0$: per unit of step length, the targeted step raises coverage faster.
:::

::: question
**The worst-case error.** In E1 the unit turn is $n=[-0.1096\ \ 0.9940]$ and $\epsilon_B=0.4130$. Which error $e=\bar g_h-b$ of this length would make (i) an equality? Compare it with E1's actual error $e=[-0.0484\ \ 0.4101]$.
---
Equality needs $e=\epsilon_B\,n=0.4130\times[-0.1096\ \ 0.9940]=[-0.0453\ \ 0.4105]$. The actual error $[-0.0484\ \ 0.4101]$ differs from it by $0.0031$ in the first entry and $0.0004$ in the second, so it points almost exactly along the turn. The cosine of the angle between the actual error and $n$ is $\big((-0.0484)\times(-0.1096)+0.4101\times0.9940\big)/0.4130=(0.00530+0.40764)/0.4130=0.9999$ to four digits. The engine's full-precision value is $0.99997$; four-digit inputs cannot resolve the fifth digit.
:::

::: question
**The conflict weight in E1c.** E1c has $c=2.5275$, $\|\bar g_h\|=4.6451$, $\epsilon_B=1.6467$ and $\langle\bar g_h,b\rangle=18.599$. Compute $\lambda^\ast$ and the weight at which $\dot c_1$ actually changes sign. Which one does the corollary need, and why can it not use the other?
---
$\beta=4.6451\times(4.6451-1.6467)=4.6451\times2.9984=13.928$, so $\lambda^\ast=2.5275/(2.5275+13.928)=2.5275/16.456=0.1536$. The true crossing is $2.5275/(2.5275+18.599)=2.5275/21.127=0.1196$. The corollary uses $\lambda^\ast$, because it knows $b$ only through $\epsilon_B$ and must allow the worst $b$ in the disk, for which $\langle\bar g_h,b\rangle=\beta$. The true crossing uses $\langle\bar g_h,b\rangle$ itself. Both are computable at $K$ from the model, but only the first is a statement that holds for every band with this band error.
:::

::: question
**No conflict in E1.** In E1, $\bar g_h=[1.1308\ \ {-0.2855}]$ and $D_0=[-0.9313\ \ {-0.5677}]$. Compute $c$. Show that when $c\le0$ and $\epsilon_B<\|\bar g_h\|$, every $\lambda\in(0,1)$ gives $\dot c_1>0$.
---
$c=1.1308\times(-0.9313)+(-0.2855)\times(-0.5677)=-1.0531+0.1621=-0.8910$ (engine $-0.8911$). By Step 3 of (ii), $\langle\bar g_h,-D_1\rangle\ge-(1-\lambda)c+\lambda\beta$. With $c\le0$ the first term is $\ge0$, and with $\lambda>0$, $\beta>0$ the second is $>0$, so the sum is positive and $\dot c_1>0$. In E1, $\|\bar g_h\|=1.1663>\epsilon_B=0.4130$, so this applies. This is the last clause of the notes' T7.
:::

::: question
**E3 by hand.** In E3, $g_{\rm rej}=[-1.2\ \ 0]$, $b=[0\ \ {-0.9}]$ and $\lambda=2/7$. Compute $D_0$, $D_1$, $\hat D_0$, $\hat D_1$, and the rates $\langle-g_{\rm rej},\hat D_i\rangle$. Then evaluate $\|\text{turn}\|(M_\lambda-\|g_{\rm rej}-b\|)$ with $M_\lambda=0.6345$.
---
$D_0=-\tfrac12([-1.2\ \ 0]+[0\ \ {-0.9}])=[0.6\ \ 0.45]$, $\|D_0\|=0.75$, $\hat D_0=[0.8\ \ 0.6]$. $D_1=\tfrac57[0.6\ \ 0.45]-\tfrac27[0\ \ {-0.9}]=[3/7\ \ 4.05/7]=[0.42857\ \ 0.57857]$, $\|D_1\|=0.72001$, $\hat D_1=[0.59523\ \ 0.80356]$. The turn is $[-0.20477\ \ 0.20356]$, of length $0.28873$. Rates: $\langle-g_{\rm rej},\hat D_0\rangle=1.2\times0.8=0.96$ and $\langle-g_{\rm rej},\hat D_1\rangle=1.2\times0.59523=0.71427$, a difference of $-0.24573$. $\|g_{\rm rej}-b\|=\sqrt{1.44+0.81}=1.5$, so the algebraic bound is $0.28873\times(0.6345-1.5)=-0.2499$. The bound is negative and the truth, $-0.2457$, is negative too: the turn costs the one start that could be gained.
:::

::: question
**A failed condition decides nothing.** Take $f_J(h)=1$, a turn of length $1$ along $n=[0\ \ 1]$, $M_\lambda=0.3$ and $\epsilon_B=0.5$. Give an error $e=\bar g_h-b$ of length $0.5$ for which $\dot c_1>\dot c_0$, and one for which $\dot c_1<\dot c_0$.
---
$\dot c_1-\dot c_0=\langle-\bar g_h,\text{turn}\rangle=M_\lambda\|\text{turn}\|+\langle-e,\text{turn}\rangle=0.3-\langle e,n\rangle$. With $e=[0.5\ \ 0]$, perpendicular to the turn, the difference is $0.3>0$. With $e=[0\ \ 0.5]$, straight along the turn, it is $0.3-0.5=-0.2<0$. Both errors have length $0.5$, so (i), which knows only the length, can promise neither sign: its bound is $1\times(0.3-0.5)=-0.2$.
:::

### Where it is used {#uses}

- [[t3-structural]], Corollary `stage3_structural`: the hypothesis $M_\lambda>\epsilon_B$ gives $\dot c_1-\dot c_0>0$, the first-order term that the explicit radius of [[t3-radius]] protects up to a computed step length; with $\dot c_1>0$ it also gives a win over the parent.
- [[t3-radius]]: the first-order term $s(\dot c_1-\dot c_0)$ of the certificate difference is the quantity bounded here.
- [[t3-limits]]: E3 (no ordering without a hypothesis), E5 (no turn, and a loss when $M_\lambda<\epsilon_B$), and the recorded studies, where the hypotheses fail.

## Card

### Statement {#statement}

One update from a parent $K$, in Lemma `stage3_turn`'s setting, with the ray-form hypotheses of Theorem `stage3_edge` and **$f_J(h)>0$** (audit F2). With $\dot c_i=f_J(h)\langle\bar g_h,-\hat D_i\rangle$, the unit turn $n=(\hat D_1-\hat D_0)/\|\hat D_1-\hat D_0\|$, the error $e=\bar g_h-b$ with $\epsilon_B=\|e\|$, and $M_\lambda=\langle-b,n\rangle$:

**(i)** $\dot c_1-\dot c_0\ge f_J(h)\|\hat D_1-\hat D_0\|(M_\lambda-\epsilon_B)$, with equality iff the turn is $0$ or $e=\epsilon_B\,n$. If $M_\lambda>\epsilon_B$, then $\dot c_1>\dot c_0$.

**(ii)** If $c=\langle\bar g_h,D_0\rangle>0$ and $\epsilon_B<\|\bar g_h\|$, it suffices that $\lambda>\lambda^\ast=c/(c+\|\bar g_h\|(\|\bar g_h\|-\epsilon_B))\in(0,1)$ for $\dot c_1>0>\dot c_0$. The sign of $\dot c_1$ actually changes at $c/(c+\langle\bar g_h,b\rangle)\le\lambda^\ast$ (audit F12).

### Intuition and example {#intuition}

- The coverage advantage is the turn projected onto $-\bar g_h$; the turn lemma knows its projection onto $-b$.
- Split $-\bar g_h=-b-e$ with $e=\bar g_h-b$: a known part, $M_\lambda\|\text{turn}\|$, plus an error whose worst case is $-\epsilon_B\|\text{turn}\|$. "Known good part beats worst unknown part."
- (ii): $\langle\bar g_h,-D_1\rangle$ is linear in $\lambda$, negative at $0$ under conflict and at least $\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)$ at $1$.
- E1 ($\lambda=0.75$): bound $0.0111737$, truth $0.0111741$. Nearly exact only because E1's error $e$ points along the turn (cosine $0.99997$); over the search, the bound is a median $47\%$ of the truth.
- E1c (chosen, $0.2\%$ of candidates): $\dot c_0=-0.0911<0<\dot c_1=0.0865$; $\lambda^\ast=0.154$, true crossing $0.120$; bound $0.095$ against truth $0.178$. E1c is one of $3$ of the $1{,}536$ candidates ($0.2\%$) that meet all five criteria, found only after the search was amended.
- E3: the band holds only the accepted start; the turn lowers the rejected start's cost more slowly, and uniform wins at $s=0.05$.

### Assumptions and domain {#assumptions}

- Lemma `stage3_turn`'s setting, including a nonempty band (if it is empty, $b$ and $\epsilon_B$ are undefined and the engine falls back to $q_{\rm base}$); ray form of Theorem `stage3_edge`; $f_J(h)>0$.
- Frobenius geometry throughout (unit directions, $M_\lambda$, $\epsilon_B$, Cauchy–Schwarz).
- (ii) also needs $c>0$ (conflict) and $\epsilon_B<\|\bar g_h\|$.
- Rates at $s=0$ only; equal step lengths; one update. Fails on fixed starts (E3: $f_J(h)=0$); $M_\lambda\le\epsilon_B$ decides nothing.

### Proof sketch {#proof}

1. $\dot c_1-\dot c_0=f_J(h)\langle-\bar g_h,\text{turn}\rangle$ (linearity).
2. $\langle-\bar g_h,\text{turn}\rangle=\langle-b,\text{turn}\rangle+\langle-e,\text{turn}\rangle$; the first is $M_\lambda\|\text{turn}\|$ (turn lemma), the second is $\|\text{turn}\|\langle-e,n\rangle\ge-\epsilon_B\|\text{turn}\|$ (Cauchy–Schwarz, $\langle e,n\rangle\ge-\|e\|$ applied to $-e$).
3. (ii): $\langle\bar g_h,b\rangle\ge\|\bar g_h\|(\|\bar g_h\|-\epsilon_B)$; $\langle\bar g_h,-D_1\rangle=-(1-\lambda)c+\lambda\langle\bar g_h,b\rangle$ is linear in $\lambda$; solve.

Status: proved in the notes (T6, T7); audited by an agent (correct with F2; F11, F12 wording); report text pending the author's revision; checked numerically (audit check 6, engine tests, the example search). Source review pending.

### Where it is used {#uses}

[[t3-structural]] (the hypothesis $M_\lambda>\epsilon_B$ and the first-order term), [[t3-radius]] (the first-order term $s(\dot c_1-\dot c_0)$), [[t3-limits]] (E3, E5, the recorded studies).
