+++
summary = "A symmetric matrix is a quadratic form, and its form on the unit circle is a polar curve. X ⪯ Y means X's curve never leaves Y's. The spectral absolute value brackets a matrix, congruence preserves brackets, and a matrix bracket gives a bracket on every cost and on every acceptable set."
prereqs = ["tool-arrows", "tool-polar"]
sources = [
  { text = "Bridge explanation written for the Stage 3 walkthrough", kind = "bridge explanation", locator = "this station; 2×2 proofs and the worked remainder step are written here", review = "pending" },
  { text = "Stage 3 report draft: the Loewner induction and the norm recursion", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Lemma stage3_intervals and its proof sketch (sha256 22ac7cc1)", review = "pending" },
  { text = "Audit of links 5–7 (Auditor B)", kind = "personal note", locator = "atlas-overlay/audit/links-5-7.md, finding B6 (spectral, not entrywise) and §5, traps 1 and 9", review = "pending" },
  { text = "Horn and Johnson, Matrix Analysis", kind = "textbook", locator = "2nd edition, 2013, Chapter 4 (Hermitian and symmetric matrices, congruence) and Chapter 7 (positive semidefinite matrices); general n×n statements", review = "pending" },
]
+++

## Textbook

### Why matrices need an order {#question}

Lemma `stage3_intervals` in [[t3-intervals]] needs the cost matrix after a step of any length $s$ up to $s_{\max}$, in a form computed once at the parent gain and polynomial in $s$. It keeps the terms of degree at most 2 exactly, and **brackets** the rest: an unknown error matrix $Z_H$ is squeezed between $-\overline Z_H$ and $\overline Z_H$. Then it turns that matrix bracket into a bracket on the cost $x^\top P x$ of every start $x$, and finally into a bracket on coverage. "Between" needs an order on matrices. This station builds that order and the four facts the lemma uses:

1. $-|V|\preceq V\preceq|V|$, for the spectral absolute value $|V|$;
2. congruence $X\mapsto G^\top XG$ preserves $\preceq$;
3. the operator norm satisfies $\|G^\top XG\|_2\le\|G\|_2^2\|X\|_2$;
4. a bracket on a matrix gives a bracket on every quadratic form, hence an inclusion of sublevel sets.

We use matrix multiplication, vectors and the inner product from [[tool-arrows]], and homogeneity from [[tool-polar]]. A square matrix $V$ is **symmetric** if it equals its transpose, $V^\top=V$: its entries mirror across the diagonal. Some public stations use the same ideas. A symmetric $P$ is **positive definite**, $P\succ0$, if $x^\top Px>0$ for every $x\ne0$; [[lyapunov-equation]] bounds $x^\top Px$ by the smallest and largest **eigenvalues** of $P$. And $B\preceq C$ means $v^\top Bv\le v^\top Cv$ for every vector $v$ ([[variational-dynamics]], [[contraction-metrics]]). This station defines eigenvalues (\ref{spectral}), proves these facts for $2\times2$ matrices, and draws them.

### Symmetric matrices as polar curves {#forms}

A $2\times2$ symmetric matrix has three free entries:

$$V=\begin{bmatrix}a&b\\b&c\end{bmatrix},\qquad x^\top Vx=a\,x_1^2+2b\,x_1x_2+c\,x_2^2.$$

The number $x^\top Vx$ is the **quadratic form** of $V$ at $x$. It is homogeneous of degree 2 ([[tool-polar]]): $(\varsigma\hat x)^\top V(\varsigma\hat x)=\varsigma^2\,\hat x^\top V\hat x$. So the values on **unit** vectors determine the form everywhere.

On the unit circle write $\hat x=(\cos\alpha,\sin\alpha)$, where $\alpha$ is the direction's angle, as in [[tool-arrows]] and [[tool-polar]]. The double-angle formulas $\cos^2\alpha=\tfrac12(1+\cos2\alpha)$, $\sin^2\alpha=\tfrac12(1-\cos2\alpha)$ and $2\sin\alpha\cos\alpha=\sin2\alpha$ give

$$\hat x^\top V\hat x=\frac{a+c}{2}+\frac{a-c}{2}\cos2\alpha+b\sin2\alpha.$$

Write $m=\tfrac12(a+c)$ for the mean and $\zeta=\sqrt{\big(\tfrac12(a-c)\big)^2+b^2}$ (zeta) for the amplitude. Pick the angle $\psi$ with $\tfrac12(a-c)=\zeta\cos2\psi$ and $b=\zeta\sin2\psi$: $2\psi$ is the polar angle of the point $\big(\tfrac12(a-c),\,b\big)$, measured from the positive horizontal axis. Take $0^\circ\le2\psi<360^\circ$. Then $0^\circ\le\psi<180^\circ$, so $\sin\psi\ge0$, and when $b\ne0$, $\cos\psi$ has the sign of $b$. When $b=0$, take the $+$ sign: then $2\psi=0^\circ$ (if $a>c$, so $\cos\psi=1$) or $2\psi=180^\circ$ (if $a<c$, so $\cos\psi=0$). If $a=c$ and $b=0$, then $\zeta=0$, $V=mI$, and any $\psi$ works. The half-angle formulas give

$$\begin{aligned}
\sin\psi&=\sqrt{\tfrac12(1-\cos2\psi)},\\
\cos\psi&=\pm\sqrt{\tfrac12(1+\cos2\psi)}\quad(\text{sign of }b;\ +\text{ if }b=0).
\end{aligned}$$

The angle-difference formula $\cos A\cos B+\sin A\sin B=\cos(A-B)$ turns the last two terms into one wave:

$$\hat x^\top V\hat x=m+\zeta\cos\big(2(\alpha-\psi)\big). \label{eq-wave}$$

On the unit circle the form oscillates around its mean $m$ with amplitude $\zeta$. It is largest, $m+\zeta$, at $\alpha=\psi$, and smallest, $m-\zeta$, at the perpendicular angle $\alpha=\psi+90^\circ$. It repeats every half turn, because $\hat x$ and $-\hat x$ give the same value.

**The picture.** At angle $\alpha$, draw a point at distance $r_0+k\,\hat x^\top V\hat x$ from the origin, for a fixed offset $r_0$ and scale $k>0$. The circle of radius $r_0$ marks the value $0$: directions where the form is negative fall inside it, positive ones outside.

### The spectral theorem, proved for 2×2 {#spectral}

::: definition {#def-eigen} Eigenvector and eigenvalue
A nonzero vector $u$ with $Vu=\lambda u$, for some number $\lambda$, is an **eigenvector** of $V$, and $\lambda$ is its **eigenvalue**. $V$ stretches $u$ by the factor $\lambda$ without turning it; a negative $\lambda$ also flips it. In \ref{ex-spectral} below, $Vu_1=2u_1$.
:::

Three pieces of notation. Vectors $u_1,u_2$ are **orthonormal** if each has length 1 and they are perpendicular, $u_1\cdot u_2=0$. For a vector $u$ written as a column, $uu^\top$ is a column times a row: the $2\times2$ matrix with entries $u_iu_j$, which sends $x$ to $u\,(u\cdot x)$. And $\operatorname{diag}(\lambda_1,\lambda_2)$ is the matrix with $\lambda_1,\lambda_2$ on the diagonal and $0$ elsewhere.

::: theorem {#thm-spectral} Spectral theorem (2×2)
Let $V$ be symmetric $2\times2$, with $m$, $\zeta$ and $\psi$ as above. Put $\lambda_1=m+\zeta$, $\lambda_2=m-\zeta$, $u_1=(\cos\psi,\sin\psi)$ and $u_2=(-\sin\psi,\cos\psi)$. Then $Vu_1=\lambda_1u_1$ and $Vu_2=\lambda_2u_2$, the vectors $u_1,u_2$ are orthonormal, and

$$V=\lambda_1u_1u_1^\top+\lambda_2u_2u_2^\top=U\operatorname{diag}(\lambda_1,\lambda_2)\,U^\top,\qquad U=\begin{bmatrix}u_1&u_2\end{bmatrix}.$$
:::

::: proof
Write $d=\tfrac12(a-c)=\zeta\cos2\psi$ and $b=\zeta\sin2\psi$, so $a=m+d$ and $c=m-d$. The first entry of $Vu_1$ is

$$\begin{aligned}
&a\cos\psi+b\sin\psi\\
&=m\cos\psi+\zeta\big(\cos2\psi\cos\psi+\sin2\psi\sin\psi\big)\\
&=(m+\zeta)\cos\psi,
\end{aligned}$$

by the angle-difference formula with $2\psi-\psi=\psi$. The second entry is

$$\begin{aligned}
&b\cos\psi+c\sin\psi\\
&=m\sin\psi+\zeta\big(\sin2\psi\cos\psi-\cos2\psi\sin\psi\big)\\
&=(m+\zeta)\sin\psi.
\end{aligned}$$

So $Vu_1=\lambda_1u_1$. The same computation with $\psi+90^\circ$ in place of $\psi$ flips the signs of $\cos2\psi$ and $\sin2\psi$, and gives $Vu_2=\lambda_2u_2$. Both vectors have length 1, and $u_1\cdot u_2=-\cos\psi\sin\psi+\sin\psi\cos\psi=0$.

For the last formula, apply the right side to $u_1$: $(\lambda_1u_1u_1^\top+\lambda_2u_2u_2^\top)u_1=\lambda_1u_1(u_1\cdot u_1)+\lambda_2u_2(u_2\cdot u_1)=\lambda_1u_1=Vu_1$. Likewise for $u_2$. Every vector $x$ is a combination $x=(u_1\cdot x)\,u_1+(u_2\cdot x)\,u_2$, so the two matrices act the same on every vector, and they are equal.
:::

**Trace and determinant.** For symmetric $V=\begin{bmatrix}a&b\\b&c\end{bmatrix}$, the **trace** is $\operatorname{tr}V=a+c$, the sum of the diagonal ([[tool-arrows]]), and the **determinant** is $\det V=ac-b^2$. From $\lambda_{1,2}=m\pm\zeta$,

$$\begin{aligned}
\lambda_1+\lambda_2&=2m=a+c=\operatorname{tr}V,\\
\lambda_1\lambda_2&=m^2-\zeta^2\\
&=\Big(\tfrac{a+c}{2}\Big)^2-\Big(\tfrac{a-c}{2}\Big)^2-b^2\\
&=ac-b^2=\det V.
\end{aligned}$$

(The middle step uses $(p+q)^2-(p-q)^2=4pq$ with $p=a/2$, $q=c/2$.) Expanding $(t-\lambda_1)(t-\lambda_2)=t^2-(\lambda_1+\lambda_2)t+\lambda_1\lambda_2$ shows that **the eigenvalues are the two roots of** $t^2-(\operatorname{tr}V)\,t+\det V=0$.

The same statement holds for symmetric $n\times n$ matrices: their eigenvalues are ordinary (real) numbers, and there are $n$ orthonormal eigenvectors. The key step generalizes: if $Vu=\lambda u$ and $Vv=\mu v$ with $\lambda\ne\mu$, then $\lambda\,u\cdot v=(Vu)\cdot v=u\cdot(Vv)=\mu\,u\cdot v$ (symmetry moves $V$ across the inner product), so $u\cdot v=0$.

**What carries over to $n\times n$.** Lemma `stage3_intervals` works with $n\times n$ matrices. The $n\times n$ spectral theorem is recalled here, not proved (Horn and Johnson, Chapter 4). Given it, every later proof in this station carries over word for word, because each uses only an expansion $\hat x=\sum_ic_iu_i$ in orthonormal eigenvectors and never the $2\times2$ formulas: the Rayleigh bounds, the bracket $-|V|\preceq V\preceq|V|$, congruence, and norm facts 1–4. Only the wave \ref{eq-wave}, the trace–determinant formulas for the eigenvalues and the $2\times2$ test are special to $2\times2$.

**The Rayleigh bounds.** Expand a unit vector as $\hat x=c_1u_1+c_2u_2$ with $c_1^2+c_2^2=1$. Then $\hat x^\top V\hat x=\lambda_1c_1^2+\lambda_2c_2^2$, a weighted average of the eigenvalues. So $\lambda_2\le\hat x^\top V\hat x\le\lambda_1$, which is the bound recalled from [[lyapunov-equation]] and the range of the wave \ref{eq-wave}.

::: example {#ex-spectral} An indefinite matrix
Let $V=\begin{bmatrix}1&2\\2&-2\end{bmatrix}$. Then $m=-\tfrac12$, $d=\tfrac32$, $b=2$ and $\zeta=\sqrt{9/4+4}=\tfrac52$, so $\lambda_1=2$ and $\lambda_2=-3$. Check with the trace and determinant: $t^2-(-1)t+(-2-4)=t^2+t-6=(t-2)(t+3)$. From $\cos2\psi=d/\zeta=\tfrac35$ and $\sin2\psi=b/\zeta=\tfrac45$, the half-angle formulas give $\sin\psi=\sqrt{(1-3/5)/2}=1/\sqrt5$ and, since $b>0$, $\cos\psi=+\sqrt{(1+3/5)/2}=2/\sqrt5$. So $u_1=(2,1)/\sqrt5$ and $u_2=(-1,2)/\sqrt5$. Check:

$$Vu_1=\tfrac{1}{\sqrt5}(1\cdot2+2\cdot1,\ 2\cdot2-2\cdot1)=\tfrac{1}{\sqrt5}(4,2)=2u_1,\qquad Vu_2=\tfrac{1}{\sqrt5}(3,-6)=-3u_2.$$

The form ranges from $-3$ to $2$ on the unit circle: positive in some directions, negative in others. Such a matrix is **indefinite**.
:::

### The Loewner order {#loewner}

::: definition {#def-loewner} Loewner order
For symmetric $X$ and $Y$ of the same size, $X\preceq Y$ means $\hat x^\top X\hat x\le\hat x^\top Y\hat x$ for every unit vector $\hat x$. We write $M\succeq0$ (read "$M$ is positive semidefinite") for $0\preceq M$, that is, $\hat x^\top M\hat x\ge0$ for every $\hat x$. So $X\preceq Y$ is the same as $Y-X\succeq0$, and also the same as: every eigenvalue of $Y-X$ is $\ge0$.
:::

By homogeneity the inequality then holds for **every** vector $x=\varsigma\hat x$: both sides are multiplied by the same $\varsigma^2\ge0$. The two forms of the definition agree by the Rayleigh bounds applied to $Y-X$: its form on unit vectors has minimum $\lambda_{\min}(Y-X)$. In the picture, with one offset and one scale for both, **$X\preceq Y$ means $X$'s curve never leaves $Y$'s curve.**

Rules that follow directly from the definition, by adding or scaling the inequality at each $\hat x$:

- if $X\preceq Y$ and $X'\preceq Y'$, then $X+X'\preceq Y+Y'$;
- if $X\preceq Y$ and $c\ge0$, then $cX\preceq cY$, and $-Y\preceq-X$;
- if $X\preceq Y$ and $Y\preceq W$, then $X\preceq W$.

Two warnings.

- **The order is partial.** For $X=\operatorname{diag}(1,0)$ and $Y=\operatorname{diag}(0,1)$, the direction $(1,0)$ gives $1>0$ and $(0,1)$ gives $0<1$. Neither $X\preceq Y$ nor $Y\preceq X$ holds: the curves cross.
- **It is not entrywise.** $Y=\begin{bmatrix}1&2\\2&1\end{bmatrix}$ has every entry $\ge0$, but its eigenvalues are $1\pm2$, and at $\hat x=(1,-1)/\sqrt2$ its form is $-1$. So $0\preceq Y$ fails.

**A test for $2\times2$.** A symmetric $2\times2$ matrix $M$ is $\succeq0$ exactly when $\operatorname{tr}M\ge0$ and $\det M\ge0$. Indeed, by \ref{spectral}, $\det M=\lambda_1\lambda_2$ and $\operatorname{tr}M=\lambda_1+\lambda_2$, and two numbers with a nonnegative product and a nonnegative sum are both nonnegative. To find the eigenvalues themselves, solve $t^2-(\operatorname{tr}M)\,t+\det M=0$.

::: figure {#fig-loewner}
{{loewner-polar}}
Quadratic forms as polar curves around the dashed zero circle. Edit the entries of $X$ and $Y$, or load a preset. "Is $X\preceq Y$?" marks in red every direction where $X$'s curve pokes outside $Y$'s, and names the worst direction, the eigenvector of the smallest eigenvalue of $Y-X$; "two-sided" adds $-Y$. "Spectral $|V|$" draws $V=X$ between $-|V|$ and $|V|$, with its eigenvector axes. "Congruence by $G$" draws $G^\top XG$ and $G^\top YG$. Move the angle $\alpha$ to read the forms at one direction.
:::

### The spectral absolute value {#abs}

::: definition {#def-abs} Spectral absolute value
For a symmetric $V=\lambda_1u_1u_1^\top+\lambda_2u_2u_2^\top$, put $|V|=|\lambda_1|\,u_1u_1^\top+|\lambda_2|\,u_2u_2^\top=U\operatorname{diag}(|\lambda_1|,|\lambda_2|)\,U^\top$.
:::

It keeps the eigenvectors and replaces each eigenvalue by its absolute value. So $|V|\succeq0$, and $\|\,|V|\,\|_2=\|V\|_2$ (\ref{norm}).

::: lemma {#lem-abs} The bracket $-|V|\preceq V\preceq|V|$
For every symmetric $V$, $-|V|\preceq V\preceq|V|$.
:::

::: proof
$|V|-V=(|\lambda_1|-\lambda_1)\,u_1u_1^\top+(|\lambda_2|-\lambda_2)\,u_2u_2^\top$. Each coefficient is $\ge0$, and $\hat x^\top uu^\top\hat x=(u\cdot\hat x)^2\ge0$. So $\hat x^\top(|V|-V)\hat x\ge0$ for every $\hat x$. The same argument with $|\lambda_i|+\lambda_i\ge0$ gives $|V|+V\succeq0$, which is $-|V|\preceq V$.
:::

In the picture, $V$'s curve lies between the curves of $-|V|$ and $|V|$. It touches $|V|$ along eigenvectors with $\lambda\ge0$, and $-|V|$ along eigenvectors with $\lambda\le0$.

::: example {#ex-abs} $|V|$ for the indefinite example
For $V=\begin{bmatrix}1&2\\2&-2\end{bmatrix}$, with $\lambda_1=2$, $u_1=(2,1)/\sqrt5$, $\lambda_2=-3$, $u_2=(-1,2)/\sqrt5$:

$$|V|=2\cdot\frac15\begin{bmatrix}4&2\\2&1\end{bmatrix}+3\cdot\frac15\begin{bmatrix}1&-2\\-2&4\end{bmatrix}=\begin{bmatrix}2.2&-0.4\\-0.4&2.8\end{bmatrix}.$$

Then $|V|-V=\begin{bmatrix}1.2&-2.4\\-2.4&4.8\end{bmatrix}=6\,u_2u_2^\top$, with trace $6$ and determinant $0$, so it is $\succeq0$. And $|V|+V=4\,u_1u_1^\top\succeq0$. This pair is the figure's first preset.
:::

**Spectral, not entrywise** (audit B6). Taking the absolute value of each entry does not work. For $V=\begin{bmatrix}0&1\\1&0\end{bmatrix}$ the entrywise absolute value is $V$ itself, and $V+V=\begin{bmatrix}0&2\\2&0\end{bmatrix}$ has the eigenvalue $-2$, so "$-|V|\preceq V$" would fail. The spectral $|V|$ of this matrix is $I$, because its eigenvalues are $\pm1$, and $-I\preceq V\preceq I$ does hold.

### Congruence preserves the order {#congruence}

::: theorem {#thm-congruence} Congruence
If $X\preceq Y$, then $G^\top XG\preceq G^\top YG$ for every matrix $G$ of compatible size. $G$ need not be symmetric, square or invertible.
:::

::: proof
Fix a unit vector $\hat x$ and let $z=G\hat x$, a vector that need not have length 1 and may be $0$. Then

$$\hat x^\top G^\top XG\hat x=(G\hat x)^\top X(G\hat x)=z^\top Xz.$$

The inequality $z^\top Xz\le z^\top Yz$ holds for **every** vector $z$, not only unit ones: if $z=0$ both sides are $0$, and otherwise $z=\|z\|\hat z$ and both sides are $\|z\|^2$ times their values at the unit vector $\hat z$. So $\hat x^\top G^\top XG\hat x\le\hat x^\top G^\top YG\hat x$ for every $\hat x$. Finally, $G^\top XG$ is symmetric: $(G^\top XG)^\top=G^\top X^\top G=G^\top XG$.
:::

In words: $G^\top XG$ evaluated at $\hat x$ reads $X$ in the direction of $G\hat x$, scaled by $\|G\hat x\|^2$. It reads $Y$ in the same direction with the same scale, so the order in that direction carries over. The converse fails. Congruence can create an order that was not there: see the third exercise.

### The operator norm {#norm}

The **operator norm** of a matrix is its largest stretch of a unit vector, $\|X\|_2=\max_{\|\hat x\|=1}\|X\hat x\|$. It is not the Frobenius norm $\|X\|_F$ of [[tool-arrows]], the square root of the sum of squared entries. For $\operatorname{diag}(3,4)$, $\|\cdot\|_2=4$ (the largest stretch, along $(0,1)$) but $\|\cdot\|_F=\sqrt{9+16}=5$.

::: lemma {#lem-norm} Norm facts
1. For symmetric $X$: $\|X\|_2=\max(|\lambda_1|,|\lambda_2|)=\max_{\hat x}|\hat x^\top X\hat x|$. Hence $|z^\top Xz|\le\|X\|_2\|z\|^2$ for every $z$, that is, $-\|X\|_2I\preceq X\preceq\|X\|_2I$.
2. For any $G$: $\|G\|_2^2=\lambda_{\max}(G^\top G)$.
3. For symmetric $X$ and any $G$: $\|G^\top XG\|_2\le\|G\|_2^2\,\|X\|_2$.
4. For any $A$, $B$ of the same shape: $\|A+B\|_2\le\|A\|_2+\|B\|_2$. Consequently $\big|\|A\|_2-\|B\|_2\big|\le\|A-B\|_2$: the operator norm changes continuously with the entries.
:::

::: proof
(1) With $\hat x=c_1u_1+c_2u_2$, $X\hat x=\lambda_1c_1u_1+\lambda_2c_2u_2$, so $\|X\hat x\|^2=\lambda_1^2c_1^2+\lambda_2^2c_2^2\le\max_i\lambda_i^2$. Also $|\hat x^\top X\hat x|=|\lambda_1c_1^2+\lambda_2c_2^2|\le\max_i|\lambda_i|$. Both bounds are attained at the eigenvector with the largest $|\lambda_i|$. The inequality for every $z$ follows by homogeneity.

(2) $\|G\hat x\|^2=\hat x^\top G^\top G\hat x$, and the largest value over unit $\hat x$ is $\lambda_{\max}(G^\top G)$ by the Rayleigh bounds.

(3) By (1), $|\hat x^\top G^\top XG\hat x|=|(G\hat x)^\top X(G\hat x)|\le\|X\|_2\|G\hat x\|^2\le\|X\|_2\|G\|_2^2$. Take the maximum over $\hat x$ and use (1) for the symmetric matrix $G^\top XG$.

(4) For each unit $\hat x$, the triangle inequality for vectors gives $\|(A+B)\hat x\|\le\|A\hat x\|+\|B\hat x\|\le\|A\|_2+\|B\|_2$; take the maximum over $\hat x$. Applied to $A=(A-B)+B$, it gives $\|A\|_2-\|B\|_2\le\|A-B\|_2$, and swapping $A$ and $B$ gives the other side.
:::

### From a matrix bracket to costs and sets {#sets}

Write $P_{\rm lo}$ and $P_{\rm hi}$ for a lower and an upper bracket of a cost matrix $P$. If $P_{\rm lo}\preceq P\preceq P_{\rm hi}$, then for every start $x$ (by homogeneity)

$$x^\top P_{\rm lo}x\le x^\top Px\le x^\top P_{\rm hi}x.$$

Sublevel sets therefore nest **in the reverse order**:

$$\begin{aligned}
\{x:x^\top P_{\rm hi}x\le h\}&\subseteq\{x:x^\top Px\le h\}\\
&\subseteq\{x:x^\top P_{\rm lo}x\le h\}.
\end{aligned}$$

For the first inclusion: if $x^\top P_{\rm hi}x\le h$, then $x^\top Px\le x^\top P_{\rm hi}x\le h$. The second is the same with $P_{\rm lo}$ and $P$. A subset holds no more mass than the set containing it. So, with $\mu$ the reference law of the conditions,

$$\mu\{x^\top P_{\rm hi}x\le h\}\le\mu\{x^\top Px\le h\}\le\mu\{x^\top P_{\rm lo}x\le h\}.$$

**An upper bound on the cost matrix gives a lower bound on coverage** (audit trap 1). In polar terms, the threshold radius along $\hat x$ is $\sqrt{h/\hat x^\top M\hat x}$, which shrinks when $M$'s curve grows. In Lemma `stage3_intervals`, the brackets are $P_{\rm hi},P_{\rm lo}=P+P^{(1)}+P^{(2)}\pm\overline Z_H$. Here $P$ is the cost matrix at the parent gain, and $P^{(1)}$ and $P^{(2)}$ are the terms of first and second order in the step length $s$. The two outer masses are the certificate masses $\underline C_i\le C_J\le\overline C_i$.

### Worked example: one step of the remainder recursion {#worked}

In [[t3-intervals]], the truncation error $Z_j$ and its certificate bound $\overline Z_j$ follow two recursions that start from $Z_0=\overline Z_0=0$:

$$\begin{aligned}
Z_{j+1}&=G_1^\top Z_jG_1+V_{j3}+V_{j4},\\
\overline Z_{j+1}&=G_1^\top\overline Z_jG_1+|V_{j3}|+|V_{j4}|.
\end{aligned}$$

Here $G_1$ is the closed loop after the gain change, and $V_{j3}$, $V_{j4}$ are the symmetric degree-3 and degree-4 terms that the truncation discards at step $j$.

**Claim:** $-\overline Z_j\preceq Z_j\preceq\overline Z_j$ for every $j$. It holds at $j=0$, where all three matrices are $0$. Assume it at step $j$. Then:

1. congruence by $G_1$ gives $-G_1^\top\overline Z_jG_1\preceq G_1^\top Z_jG_1\preceq G_1^\top\overline Z_jG_1$;
2. the spectral bracket gives $-|V_{j3}|\preceq V_{j3}\preceq|V_{j3}|$, and the same for $V_{j4}$;
3. adding the three brackets gives $-\overline Z_{j+1}\preceq Z_{j+1}\preceq\overline Z_{j+1}$.

This uses no smallness: the bracket holds for every gain change, however large (audit trap 9). Only the later norm bound $\|\overline Z_H\|_2\le s^3T_i$ needs $s\le s_{\max}$.

**Numbers.** Take

$$\overline Z_j=\begin{bmatrix}2&0\\0&3\end{bmatrix},\quad Z_j=\begin{bmatrix}1&1\\1&-2\end{bmatrix},\quad G_1=\begin{bmatrix}\tfrac12&\tfrac12\\0&\tfrac12\end{bmatrix}.$$

The step-$j$ bracket holds by the $2\times2$ test: $\overline Z_j-Z_j=\begin{bmatrix}1&-1\\-1&5\end{bmatrix}$ has trace $6$ and determinant $4$; $\overline Z_j+Z_j=\begin{bmatrix}3&1\\1&1\end{bmatrix}$ has trace $4$ and determinant $2$. Take

$$V_{j3}=\begin{bmatrix}0&1\\1&0\end{bmatrix},\quad|V_{j3}|=I;\qquad V_{j4}=\begin{bmatrix}\tfrac14&0\\0&-\tfrac14\end{bmatrix},\quad|V_{j4}|=\tfrac14I.$$

($V_{j3}$ has eigenvalues $\pm1$; $V_{j4}$ is diagonal with entries $\pm\tfrac14$.) Multiplying out, $\overline Z_jG_1=\begin{bmatrix}1&1\\0&3/2\end{bmatrix}$, and

$$G_1^\top\overline Z_jG_1=\begin{bmatrix}\tfrac12&\tfrac12\\\tfrac12&\tfrac54\end{bmatrix},\qquad G_1^\top Z_jG_1=\begin{bmatrix}\tfrac14&\tfrac12\\\tfrac12&\tfrac14\end{bmatrix}.$$

Adding the injected terms:

$$\overline Z_{j+1}=\begin{bmatrix}\tfrac74&\tfrac12\\\tfrac12&\tfrac52\end{bmatrix},\qquad Z_{j+1}=\begin{bmatrix}\tfrac12&\tfrac32\\\tfrac32&0\end{bmatrix}.$$

Check the bracket direction by direction. For a symmetric $M$, the form at $(1,\pm1)/\sqrt2$ is $\tfrac12(m_{11}\pm2m_{12}+m_{22})$.

- $\hat x=(1,0)$: $\hat x^\top Z_{j+1}\hat x=0.5$, inside $[-1.75,\,1.75]$.
- $\hat x=(0,1)$: $0$, inside $[-2.5,\,2.5]$.
- $\hat x=(1,1)/\sqrt2$: $\tfrac12(\tfrac12+3+0)=1.75$, inside $[-2.625,\,2.625]$.
- $\hat x=(1,-1)/\sqrt2$: $\tfrac12(\tfrac12-3+0)=-1.25$, inside $[-1.625,\,1.625]$. This is the closest call.

The whole bracket holds by the $2\times2$ test: $\overline Z_{j+1}-Z_{j+1}=\begin{bmatrix}5/4&-1\\-1&5/2\end{bmatrix}$ has trace $15/4$ and determinant $17/8$, and $\overline Z_{j+1}+Z_{j+1}=\begin{bmatrix}9/4&2\\2&5/2\end{bmatrix}$ has trace $19/4$ and determinant $13/8$. The figure's preset "the worked step" draws $X=Z_{j+1}$ inside $\pm\overline Z_{j+1}$.

**The norm recursion.** $\overline Z_{j+1}$ has trace $17/4$ and determinant $\tfrac74\cdot\tfrac52-\tfrac14=33/8$, so its eigenvalues are the roots of $t^2-\tfrac{17}4t+\tfrac{33}8=0$, namely $11/4$ and $3/2$, and $\|\overline Z_{j+1}\|_2=2.75$. The norm facts bound it without computing it: $G_1^\top G_1=\begin{bmatrix}1/4&1/4\\1/4&1/2\end{bmatrix}$ has $\lambda_{\max}=(3+\sqrt5)/8=0.6545$, so

$$\begin{aligned}
\|\overline Z_{j+1}\|_2&\le\|G_1\|_2^2\|\overline Z_j\|_2+\|V_{j3}\|_2+\|V_{j4}\|_2\\
&=0.6545\cdot3+1+0.25=3.21.
\end{aligned}$$

Applied at every step from $\overline Z_0=0$, with $\|G_1\|_2\le\gamma_i$, this inequality unrolls to $\|\overline Z_H\|_2\le\sum_{j<H}\gamma_i^{2(H-1-j)}\big(\|V_{j3}\|_2+\|V_{j4}\|_2\big)$: the term injected at step $j$ passes through $H-1-j$ later congruences, each costing at most $\gamma_i^2$. Along a step $s\hat D_i$, $V_{j3}$ scales like $s^3$ and $V_{j4}$ like $s^4\le s_{\max}s^3$, which gives the cubic tail $s^3T_i$.

### Where this is used {#uses}

- **[[t3-intervals]], Lemma `stage3_intervals`, "Loewner induction".** $-|V|\preceq V\preceq|V|$ (\ref{abs}), congruence by $G_1$ (\ref{congruence}) and adding brackets give $-\overline Z_j\preceq Z_j\preceq\overline Z_j$ (\ref{worked}).
- **The same lemma, "Cubic tail".** The norm facts (\ref{norm}) give $\|\overline Z_{j+1}\|_2\le\gamma_i^2\|\overline Z_j\|_2+\|V_{j3}\|_2+\|V_{j4}\|_2$. Along $s\hat D_i$ the injected terms are $s^3$ and $s^4\le s_{\max}s^3$ times their values at the unit move, and unrolling gives $s^3T_i$.
- **The same lemma, "Certificate masses".** A matrix bracket gives a cost bracket for every start, hence set inclusions and $\underline C_i\le C_J\le\overline C_i$ (\ref{sets}).
- **[[t3-radius]], "Reduce to rays".** Under admissibility the certificate matrices are positive definite, so each certificate set is star-shaped and its mass is a ray average ([[tool-polar]]).

### Exercises {#exercises}

::: question
**Eigenvalues from the wave.** For $X=\begin{bmatrix}2&1\\1&2\end{bmatrix}$, find $m$, $\zeta$, $\psi$, the eigenvalues and eigenvectors. Decide whether $I\preceq X\preceq3I$.
---
$m=2$, $\tfrac12(a-c)=0$ and $b=1$, so $\zeta=1$. The point $(0,1)$ has polar angle $2\psi=90^\circ$, so $\psi=45^\circ$. So $\lambda_1=3$ along $(1,1)/\sqrt2$ and $\lambda_2=1$ along $(-1,1)/\sqrt2$; check: $t^2-4t+3=(t-3)(t-1)$. The form on the unit circle is $2+\cos(2\alpha-90^\circ)$, which stays in $[1,3]$. So $I\preceq X\preceq3I$: $X-I$ has eigenvalues $2,0$, and $3I-X$ has eigenvalues $0,2$.
:::

::: question
**A spectral absolute value.** Compute $|V|$ for $V=\begin{bmatrix}0&2\\2&3\end{bmatrix}$ and check $-|V|\preceq V\preceq|V|$.
---
$m=\tfrac32$, $\tfrac12(a-c)=-\tfrac32$, $b=2$, so $\zeta=\tfrac52$, with $\lambda_1=4$ and $\lambda_2=-1$ (check: $t^2-3t-4=(t-4)(t+1)$). Next, $\cos2\psi=-\tfrac35$ and $\sin2\psi=\tfrac45$. The half-angle formulas give $\sin\psi=\sqrt{(1+3/5)/2}=2/\sqrt5$, and $\cos\psi=\pm\sqrt{(1-3/5)/2}=\pm1/\sqrt5$. The sign rule settles $\pm$: $b=2>0$, so $\cos\psi=+1/\sqrt5$. (The point $(-\tfrac32,2)$ lies in the upper-left quarter, so $2\psi$ is between $90^\circ$ and $180^\circ$, and $\psi$ is between $45^\circ$ and $90^\circ$, where the cosine is positive. Taking $-1/\sqrt5$ would give $(-1,2)/\sqrt5$, which is not an eigenvector.) So $u_1=(1,2)/\sqrt5$ (check: $Vu_1=(4,8)/\sqrt5=4u_1$) and $u_2=(-2,1)/\sqrt5$ (check: $Vu_2=(2,-1)/\sqrt5=-u_2$). Then
$|V|=\tfrac45\begin{bmatrix}1&2\\2&4\end{bmatrix}+\tfrac15\begin{bmatrix}4&-2\\-2&1\end{bmatrix}=\begin{bmatrix}1.6&1.2\\1.2&3.4\end{bmatrix}$. Next, $|V|-V=\begin{bmatrix}1.6&-0.8\\-0.8&0.4\end{bmatrix}=2u_2u_2^\top$, with trace $2$ and determinant $0$, and $|V|+V=\begin{bmatrix}1.6&3.2\\3.2&6.4\end{bmatrix}=8u_1u_1^\top$, with trace $8$ and determinant $0$. Both are $\succeq0$.
:::

::: question
**Congruence only goes one way.** Let $X=\operatorname{diag}(1,0)$, $Y=\operatorname{diag}(0,1)$ and $G=\begin{bmatrix}0&0\\1&0\end{bmatrix}$. Show that neither $X\preceq Y$ nor $Y\preceq X$, but $G^\top XG\preceq G^\top YG$. Why does the proof of the congruence theorem need the inequality for vectors $z$ that are not unit vectors?
---
At $(1,0)$, $X$ gives $1>0$; at $(0,1)$, $Y$ gives $1>0$. So neither order holds. Next, $XG=0$, so $G^\top XG=0$, while $YG=\begin{bmatrix}0&0\\1&0\end{bmatrix}$ and $G^\top YG=\operatorname{diag}(1,0)\succeq0=G^\top XG$. $G$ sends every vector to a multiple of $(0,1)$, the one direction in which $Y$ beats $X$, so after congruence only that comparison counts. In the proof, $z=G\hat x$ generally has length $\ne1$ (here $\|G\hat x\|=|\cos\alpha|$), so the comparison at $z$ uses homogeneity to reduce to the unit vector $z/\|z\|$, or is trivial when $z=0$.
:::

## Card

### The idea {#idea}

For symmetric $X$, $Y$: $X\preceq Y$ means $\hat x^\top X\hat x\le\hat x^\top Y\hat x$ for every unit $\hat x$, that is, $Y-X\succeq0$: one polar curve inside the other. A symmetric $V=U\operatorname{diag}(\lambda)U^\top$ has $|V|=U\operatorname{diag}(|\lambda|)U^\top$ and $-|V|\preceq V\preceq|V|$. Congruence preserves order: $X\preceq Y\Rightarrow G^\top XG\preceq G^\top YG$. Norms: $\|G^\top XG\|_2\le\|G\|_2^2\|X\|_2$. A bracket $P_{\rm lo}\preceq P\preceq P_{\rm hi}$ gives $\{x^\top P_{\rm hi}x\le h\}\subseteq\{x^\top Px\le h\}\subseteq\{x^\top P_{\rm lo}x\le h\}$.

### Intuition {#intuition}

On the unit circle a $2\times2$ form is a wave $m+\zeta\cos2(\alpha-\psi)$, whose extremes are the eigenvalues, attained along the eigenvectors. Congruence reads both matrices in the same direction $G\hat x$ with the same scale $\|G\hat x\|^2$, so an order survives it. For $V=\begin{bmatrix}1&2\\2&-2\end{bmatrix}$: eigenvalues $2,-3$ and $|V|=\begin{bmatrix}2.2&-0.4\\-0.4&2.8\end{bmatrix}$.

### Assumptions {#assumptions}

The order compares symmetric matrices only. It is partial, and it is not entrywise. $|V|$ is the spectral absolute value; the entrywise one fails the bracket (audit B6). Congruence needs no invertibility, but the converse implication fails. A larger matrix gives a smaller sublevel set, so an upper bound on cost gives a lower bound on coverage.

### Pitfalls {#pitfalls}

- Comparing matrices entry by entry. $\preceq$ compares quadratic forms in every direction; nonnegative entries do not make a matrix $\succeq0$.
- Taking the absolute value of each entry for $|V|$. The bracket needs the spectral $|V|$.
- Picking the wrong sign in the half-angle formula. Take $0^\circ\le2\psi<360^\circ$, so that $\sin\psi\ge0$ and $\cos\psi$ has the sign of $b$, and check $Vu_1=\lambda_1u_1$.
- Confusing $\|X\|_2$ (largest stretch) with $\|X\|_F$ (root sum of squared entries).

### Check yourself {#check}

::: question
Is $X=\begin{bmatrix}1&1\\1&1\end{bmatrix}$ below $Y=\begin{bmatrix}2&0\\0&2\end{bmatrix}$ in the Loewner order? Use the $2\times2$ test.
---
$Y-X=\begin{bmatrix}1&-1\\-1&1\end{bmatrix}$ has trace $2\ge0$ and determinant $1-1=0\ge0$, so $Y-X\succeq0$ and $X\preceq Y$. Its eigenvalues, the roots of $t^2-2t=0$, are $2$ and $0$. The curves touch along the eigenvector of $0$, the direction $(1,1)/\sqrt2$, where both forms equal $2$.
:::

### Where it is used {#uses}

[[t3-intervals]] (Loewner induction for $-\overline Z_j\preceq Z_j\preceq\overline Z_j$, the norm recursion for the cubic tail, certificate masses); [[t3-radius]] (positive definite certificate matrices give star-shaped sets).
