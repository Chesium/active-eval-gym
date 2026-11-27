+++
summary = "A matrix can be read as an arrow. The Frobenius inner product gives it a length, angles and projections, and four facts about arrows carry the Stage 3 proofs: Cauchy–Schwarz, polarization for unit vectors, the chord length, and that a weighted average is never farther from a point than the farthest averaged point."
prereqs = []
sources = [
  { text = "Frobenius inner product, projection, Cauchy–Schwarz, polarization for unit vectors, chord length and convexity of the norm: standard facts, each proved in this lesson", kind = "bridge explanation", locator = "tool-arrows Textbook §§2–6 (full proofs, including the integral form of the averaging lemma)", review = "pending" },
  { text = "Stage 3 report draft: the proof steps that use these facts", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, proof sketches of Lemma stage3_turn, Lemma stage3_band (ii) and Corollary stage3_rate (sha256 22ac7cc1)", review = "pending" },
]
+++

## Textbook

### Why matrices become arrows {#question}

The Stage 3 results are about gradients of costs with respect to a gain matrix $K$, and they compare those gradients. "The targeted step turns toward the band." "The band mean is close to the threshold mean." "The unknown error can subtract at most its own length." Each of these sentences is a statement about lengths, angles and projections. For arrows in the plane we can draw such things. This lesson makes them available for matrices.

The move is simple. A matrix is a rectangle of numbers. Read its entries one after another and it becomes a list of numbers, a vector. In the running example of the walkthrough the plant has two states and one input, so the gain is a $1\times2$ matrix $K=[k_1\ \ k_2]$, and every gradient with respect to $K$ is also $1\times2$. A $1\times2$ matrix is a list of two numbers, so it is an arrow in the plane, drawn from the origin to the point $(k_1,k_2)$. All pictures in this lesson live in that plane. All statements hold for matrices of any shape.

We assume vectors as lists of numbers and matrix multiplication. Two more words are needed. The **transpose** $A^\top$ of an $m\times n$ matrix $A$ is the $n\times m$ matrix with entries $(A^\top)_{ji}=A_{ij}$: rows become columns. The **trace** $\operatorname{tr}M$ of a square matrix $M$ is the sum of its diagonal entries.

### The Frobenius inner product {#frobenius}

::: definition {#def-frobenius} Frobenius inner product and norm
For two matrices $A$ and $B$ of the same shape $m\times n$,
$$\begin{aligned}\langle A,B\rangle_F&=\sum_{i=1}^m\sum_{j=1}^nA_{ij}B_{ij},\\\|A\|_F&=\sqrt{\langle A,A\rangle_F}.\end{aligned} \label{frob}$$
:::

Multiply matching entries and add. For $1\times2$ matrices this is the ordinary dot product of the plane, $\langle[a_1\ \ a_2],[b_1\ \ b_2]\rangle_F=a_1b_1+a_2b_2$, and $\|A\|_F$ is the ordinary length of the arrow. For two column vectors $x$ and $y$ it is $x^\top y$.

**The trace form.** Later stations, and the report, also write $\langle A,B\rangle_F=\operatorname{tr}(A^\top B)$. To see that this is the same number, compute the diagonal of the $n\times n$ matrix $A^\top B$. By the rule for multiplying matrices, its $(j,j)$ entry is

$$(A^\top B)_{jj}=\sum_{i=1}^m(A^\top)_{ji}B_{ij}=\sum_{i=1}^mA_{ij}B_{ij}.$$

Adding these diagonal entries over $j$ gives $\sum_j\sum_iA_{ij}B_{ij}$, which is \ref{frob}.

::: example {#ex-frobenius} Two small cases
*A $1\times2$ case.* Take $A=[3\ \ 4]$ and $B=[1\ \ {-2}]$. Then $\langle A,B\rangle_F=3\cdot1+4\cdot(-2)=-5$, $\|A\|_F=\sqrt{9+16}=5$ and $\|B\|_F=\sqrt{1+4}=\sqrt5\approx2.236$. By the trace form: $A^\top$ is the column $(3,4)^\top$, and
$$A^\top B=\begin{pmatrix}3&-6\\4&-8\end{pmatrix},\qquad\operatorname{tr}(A^\top B)=3-8=-5.$$

*A $2\times2$ case.* Take $A=\begin{pmatrix}1&2\\0&-1\end{pmatrix}$ and $B=\begin{pmatrix}3&0\\1&2\end{pmatrix}$. Matching entries give $1\cdot3+2\cdot0+0\cdot1+(-1)\cdot2=1$. By the trace form, $A^\top=\begin{pmatrix}1&0\\2&-1\end{pmatrix}$ and
$$A^\top B=\begin{pmatrix}3&0\\5&-2\end{pmatrix},\qquad\operatorname{tr}(A^\top B)=3-2=1.$$
The norms are $\|A\|_F=\sqrt{1+4+0+1}=\sqrt6$ and $\|B\|_F=\sqrt{9+0+1+4}=\sqrt{14}$.
:::

**Three rules.** Every later step uses only the following facts about the inner product, each read off from the sum in \ref{frob}. Let $A,B,C$ be matrices of one shape and $r,t$ real numbers.

- (I1) Symmetry: $\langle A,B\rangle_F=\langle B,A\rangle_F$.
- (I2) Linearity: $\langle rA+tB,C\rangle_F=r\langle A,C\rangle_F+t\langle B,C\rangle_F$, and by (I1) the same in the second slot.
- (I3) Positivity: $\langle A,A\rangle_F=\sum_{ij}A_{ij}^2\ge0$, and it is $0$ only when every entry of $A$ is $0$.

(I2) holds because $\sum_{ij}(rA_{ij}+tB_{ij})C_{ij}=r\sum_{ij}A_{ij}C_{ij}+t\sum_{ij}B_{ij}C_{ij}$. Two consequences are used constantly. *Scaling:* $\|tA\|_F=\sqrt{t^2\langle A,A\rangle_F}=|t|\,\|A\|_F$ for every number $t$. *Expanding a square:* by (I2) twice and (I1),

$$\begin{aligned}\|A-B\|_F^2&=\|A\|_F^2-2\langle A,B\rangle_F\\&\quad+\|B\|_F^2.\end{aligned} \label{square}$$

This is $(a-b)^2=a^2-2ab+b^2$, with the product $ab$ replaced by the inner product. The same computation with $A+B$ gives $\|A+B\|_F^2=\|A\|_F^2+2\langle A,B\rangle_F+\|B\|_F^2$.

From here to the end of \ref{averages} we drop the subscript and write $\langle A,B\rangle$ and $\|A\|$. The arguments use only (I1)–(I3), so they hold word for word for column vectors with the dot product $x^\top y$, and for matrices with the Frobenius product.

### Length, unit vectors and projection {#projection}

A **unit vector** is one with $\|n\|=1$. (From here on the letter $n$ names a unit vector; the column count $n$ of \ref{frobenius} does not appear again in this lesson.) Any nonzero $v$ gives one, $n=v/\|v\|$, because by the scaling rule $\|v/\|v\|\|=\|v\|/\|v\|=1$. In the plane the unit vectors are the points of the circle of radius $1$: $n=[\cos\alpha\ \ \sin\alpha]$ for an angle $\alpha$.

**Projection.** Fix a unit vector $n$. We want to split any $v$ into a part along $n$ and a part $v_\perp$ (read "$v$ perp") perpendicular to $n$, where "perpendicular" means "inner product $0$":

$$v=t\,n+v_\perp,\qquad\langle v_\perp,n\rangle=0.$$

Take the inner product of both sides with $n$ and use (I2): $\langle v,n\rangle=t\langle n,n\rangle+\langle v_\perp,n\rangle=t\cdot1+0$. So the only possible choice is

$$t=\langle v,n\rangle,\qquad v_\perp=v-\langle v,n\rangle\,n, \label{projection-formula}$$

and this choice works: $\langle v_\perp,n\rangle=\langle v,n\rangle-\langle v,n\rangle\langle n,n\rangle=0$. The number $\langle v,n\rangle$ is the **projection** of $v$ onto $n$: the signed length of the shadow of $v$ on the line through $n$. It is positive when $v$ leans along $n$, negative when $v$ leans against $n$, and zero when $v$ is perpendicular to $n$. Pythagoras' theorem follows from the expansion with a plus sign: $\|v\|^2=\|tn+v_\perp\|^2=t^2\|n\|^2+2t\langle n,v_\perp\rangle+\|v_\perp\|^2=t^2+\|v_\perp\|^2$.

::: example {#ex-projection} Shadows of one arrow
Take $v=[3\ \ 4]$, so $\|v\|=5$.

- $n=[1\ \ 0]$: $\langle v,n\rangle=3$, the first entry.
- $n=[0.8\ \ 0.6]$: $\langle v,n\rangle=2.4+2.4=4.8$ and $v_\perp=v-4.8\,n=[-0.84\ \ 1.12]$. Check: $\langle v_\perp,n\rangle=-0.672+0.672=0$, and $4.8^2+\|v_\perp\|^2=23.04+1.96=25=\|v\|^2$.
- $n=[0.6\ \ 0.8]=v/\|v\|$: $\langle v,n\rangle=1.8+3.2=5=\|v\|$, the largest possible shadow.
- $n=[0.8\ \ {-0.6}]$: $\langle v,n\rangle=2.4-2.4=0$, so $v$ is perpendicular to $n$.
- $n=[-0.6\ \ {-0.8}]$: $\langle v,n\rangle=-5=-\|v\|$, the most negative shadow.
:::

In the plane the projection is the familiar "length times cosine". With $n=[\cos\alpha\ \ \sin\alpha]$ and $v=\|v\|\,[\cos\beta\ \ \sin\beta]$, the angle-difference formula of trigonometry gives

$$\langle v,n\rangle=\|v\|(\cos\beta\cos\alpha+\sin\beta\sin\alpha)=\|v\|\cos(\beta-\alpha).$$

So $\langle v,n\rangle$ is $\|v\|$ times the cosine of the angle from $n$ to $v$.

**Why projections matter here.** A rate along a direction is a projection. In [[tool-matrix-gradient]], the rate at which a cost $f$ changes when the gain moves along a unit direction $V$ is $\langle\nabla f,V\rangle_F$, the shadow of the gradient on $V$. In Stage 3 the *alignment* of a condition $z$ along $V$, $a_z(V)=-\langle g_z,V\rangle_F$, and the coverage rate $\dot c(V)$ are shadows of this kind.

::: figure {#fig-projection}
{{arrows-projection}}
Drag the tip of $v$ and the tip of the unit arrow $n$, or focus a handle and use the arrow keys. The thick segment is the shadow $\langle v,n\rangle\,n$. It never leaves the diameter of the dashed circle of radius $\|v\|$: this is the Cauchy–Schwarz inequality of \ref{cauchy-schwarz}, $-\|v\|\le\langle v,n\rangle\le\|v\|$. Switch to "Weighted average" for the picture of \ref{averages}.
:::

### Cauchy–Schwarz: a shadow is never longer than the arrow {#cauchy-schwarz}

::: theorem {#thm-cs} Cauchy–Schwarz inequality
For any two matrices (or vectors) $u$ and $v$ of the same shape,
$$|\langle u,v\rangle|\le\|u\|\,\|v\|.$$
Equality holds exactly when one of them is a multiple of the other.
:::

::: proof
If $v=0$, both sides are $0$, and $v=0\cdot u$ is a multiple of $u$. So assume $v\ne0$. For every real number $t$, positivity (I3) and \ref{square} give
$$\begin{aligned}0&\le\|u-tv\|^2\\&=\|u\|^2-2t\langle u,v\rangle+t^2\|v\|^2.\end{aligned} \label{cs-quadratic}$$
The right side is a quadratic in $t$ that is never negative. Its derivative in $t$ is $-2\langle u,v\rangle+2t\|v\|^2$, which vanishes at $t^\ast=\langle u,v\rangle/\|v\|^2$, the lowest point of the parabola. Put $t=t^\ast$ in \ref{cs-quadratic}:
$$\begin{aligned}0&\le\|u\|^2-2\frac{\langle u,v\rangle^2}{\|v\|^2}+\frac{\langle u,v\rangle^2}{\|v\|^2}\\&=\|u\|^2-\frac{\langle u,v\rangle^2}{\|v\|^2}.\end{aligned}$$
Multiply by $\|v\|^2>0$: $\langle u,v\rangle^2\le\|u\|^2\|v\|^2$. Both sides are nonnegative, so taking square roots keeps the order, and $\sqrt{a^2}=|a|$ gives the claim.

Equality: if $\langle u,v\rangle^2=\|u\|^2\|v\|^2$, the last display is $0$, so $\|u-t^\ast v\|=0$ and, by (I3), $u=t^\ast v$. Conversely, if $u=tv$, then $|\langle u,v\rangle|=|t|\,\|v\|^2=\|u\|\,\|v\|$.
:::

The choice of $t^\ast$ is not a trick. By \ref{projection-formula} with $n=v/\|v\|$, the vector $t^\ast v=\langle u,n\rangle\,n$ is the shadow of $u$ on the line through $v$. The proof says that the leftover $u-t^\ast v$ has a length that is not negative. Part 17 of the atlas uses this inequality without proof, for example in [[rademacher-complexity]].

**The form used later.** Since $a\ge-|a|$ for every number $a$, the theorem gives a lower bound:

$$\langle a,e\rangle\ge-\|a\|\,\|e\|. \label{cs-lower}$$

Equality holds exactly when $e$ is a nonnegative multiple of $-a$ (or $a=0$): the two point in opposite directions. For a unit vector $n$, \ref{cs-lower} reads

$$\langle e,n\rangle\ge-\|e\|. \label{cs-unit}$$

Read it as a worst case. Suppose a rate along $n$ is a known number plus $\langle e,n\rangle$, where $e$ is an error about which only the length is known. Then the error can lower the rate by at most $\|e\|$, and it does so only when $e=-\|e\|\,n$, pointing straight against $n$. Corollary `stage3_rate` uses exactly this, with the band error $\epsilon_B=\|b-\bar g_h\|_F$ in the role of $\|e\|$ and the unit turn in the role of $n$ (\ref{uses}).

For example, take $e=[1\ \ {-2}]$ and $n=[0.6\ \ 0.8]$. Then $\langle e,n\rangle=0.6-1.6=-1.0$, which is above the bound $-\|e\|=-\sqrt5\approx-2.236$. The bound is not reached because $e$ does not point against $n$. The error of the same length that does, $e'=-\sqrt5\,n\approx[-1.342\ \ {-1.789}]$, gives $\langle e',n\rangle=-\sqrt5$.

**Angles.** For nonzero $u$ and $v$, Cauchy–Schwarz says that $\langle u,v\rangle/(\|u\|\,\|v\|)$ lies between $-1$ and $1$. So there is exactly one angle $\varphi$ between $0$ and $\pi$ (between $0^\circ$ and $180^\circ$) with

$$\cos\varphi=\frac{\langle u,v\rangle}{\|u\|\,\|v\|}. \label{angle}$$

We call $\varphi$ the **angle between $u$ and $v$**. In the plane this is the usual angle, by the cosine computation of \ref{projection}. For matrices it is a definition, and Cauchy–Schwarz is what makes the definition possible. For the $1\times2$ case of \ref{ex-frobenius}, $\cos\varphi=-5/(5\sqrt5)\approx-0.447$, so $\varphi\approx116.6^\circ$.

**The triangle inequality.** Cauchy–Schwarz also bounds the length of a sum:

$$\|u+v\|\le\|u\|+\|v\|. \label{triangle}$$

Expand with the plus sign and bound the middle term by Cauchy–Schwarz:
$$\begin{aligned}\|u+v\|^2&=\|u\|^2+2\langle u,v\rangle+\|v\|^2\\&\le\|u\|^2+2\|u\|\,\|v\|+\|v\|^2\\&=(\|u\|+\|v\|)^2,\end{aligned}$$
then take square roots. Applied repeatedly it covers any number of terms, $\|w_1+\dots+w_N\|\le\|w_1\|+\dots+\|w_N\|$: treat $w_1+\dots+w_{N-1}$ as one vector and add one term at a time.

### Two unit vectors and their chord {#polarization}

Now take two unit vectors $u$ and $v$, $\|u\|=\|v\|=1$, with angle $\varphi$ between them, so that $\langle u,v\rangle=\cos\varphi$ by \ref{angle}. The difference $u-v$ is the arrow from the tip of $v$ to the tip of $u$: the **chord** of the unit circle that joins the two tips. Its squared length follows from \ref{square}:

$$\begin{aligned}\|u-v\|^2&=\|u\|^2-2\langle u,v\rangle+\|v\|^2\\&=2-2\cos\varphi.\end{aligned} \label{chord-square}$$

::: lemma {#lem-polarization} Polarization for unit vectors
If $\|u\|=\|v\|=1$ and $\varphi$ is the angle between $u$ and $v$, then
$$\begin{aligned}\langle u,u-v\rangle&=1-\cos\varphi=\tfrac12\|u-v\|^2,\\ \langle v,u-v\rangle&=-(1-\cos\varphi)=-\tfrac12\|u-v\|^2.\end{aligned}$$
:::

::: proof
By (I2), $\langle u,u-v\rangle=\langle u,u\rangle-\langle u,v\rangle=1-\cos\varphi$, and by \ref{chord-square} this is half of $\|u-v\|^2$. In the same way, $\langle v,u-v\rangle=\langle v,u\rangle-\langle v,v\rangle=\cos\varphi-1$.
:::

The name comes from the general **polarization identity**, which is \ref{square} solved for the inner product:

$$\langle u,v\rangle=\tfrac12\big(\|u\|^2+\|v\|^2-\|u-v\|^2\big).$$

It recovers an inner product from three lengths. For unit vectors it reads $\cos\varphi=1-\tfrac12\|u-v\|^2$, and the lemma is this line rearranged.

**The picture.** Assume $u\ne v$, and let $n=(u-v)/\|u-v\|$ be the unit vector along the chord. Dividing both lines of the lemma by $\|u-v\|$ gives

$$\langle u,n\rangle=\tfrac12\|u-v\|,\qquad\langle v,n\rangle=-\tfrac12\|u-v\|.$$

In words: projected onto the direction of the chord, the tip of $u$ lands half a chord ahead of the origin, and the tip of $v$ half a chord behind it. Here is the same fact in geometry. The origin and the two tips form an **isosceles triangle**, with two sides of length $1$ and the chord as base. The midpoint of the chord is $\tfrac12(u+v)$. The segment from the origin to the midpoint is perpendicular to the chord. To see this, expand by (I2); the two middle terms cancel by (I1), and both vectors have length $1$:

$$\begin{aligned}\langle u+v,u-v\rangle&=\langle u,u\rangle-\langle u,v\rangle\\&\quad+\langle v,u\rangle-\langle v,v\rangle\\&=\|u\|^2-\|v\|^2=1-1=0.\end{aligned}$$

So the midpoint casts no shadow along $n$, and the two tips, $\tfrac12(u+v)\pm\tfrac12(u-v)$, cast shadows of $\pm\tfrac12\|u-v\|$.

**The chord length.** The segment from the origin to the midpoint also cuts the apex angle $\varphi$ in half. In the right triangle formed by the origin, the midpoint and the tip of $u$, the hypotenuse is $1$ and the angle at the origin is $\varphi/2$, so the half chord is $\sin(\varphi/2)$:

$$\|u-v\|=2\sin(\varphi/2). \label{chord}$$

The same result follows from \ref{chord-square} and the double-angle formula $\cos\varphi=1-2\sin^2(\varphi/2)$: then $2-2\cos\varphi=4\sin^2(\varphi/2)$, and $\sin(\varphi/2)\ge0$ for $0\le\varphi\le\pi$.

::: example {#ex-polarization} Numbers on the circle
Take $u=[0.6\ \ 0.8]$ and $v=[1\ \ 0]$. Then $\cos\varphi=\langle u,v\rangle=0.6$, so $\varphi\approx53.13^\circ$. The chord is $u-v=[-0.4\ \ 0.8]$, with $\|u-v\|^2=0.16+0.64=0.8$.

- $\langle u,u-v\rangle=-0.24+0.64=0.4$. This equals $1-\cos\varphi=0.4$ and $\tfrac12\|u-v\|^2=0.4$.
- $\langle v,u-v\rangle=-0.4+0=-0.4=-\tfrac12\|u-v\|^2$.
- $\|u-v\|=\sqrt{0.8}\approx0.894$, and $2\sin(26.57^\circ)\approx2\times0.447=0.894$.

A few angles, with chord $2\sin(\varphi/2)$ and $1-\cos\varphi$ equal to half the squared chord:

- $\varphi=30^\circ$: chord $0.518$, and $1-\cos\varphi=0.134$.
- $\varphi=60^\circ$: chord $1$ (the triangle is equilateral), and $1-\cos\varphi=0.5$.
- $\varphi=90^\circ$: chord $\sqrt2\approx1.414$, and $1-\cos\varphi=1$.
- $\varphi=180^\circ$: chord $2$ (a diameter), and $1-\cos\varphi=2$.
:::

**Small angles: one power versus two.** For a small angle in radians, $\sin(\varphi/2)\approx\varphi/2$, so the chord is about $\varphi$, while the projection $\langle u,u-v\rangle=\tfrac12\|u-v\|^2$ is about $\varphi^2/2$. At $\varphi=0.1$ the chord is $0.09996$ and the projection is $0.0050$. The projection is of *second order* in the turn, the chord of first order. Lemma `stage3_turn` finds a gain in the band rate that is proportional to the squared turn length. It writes the gain as $M_\lambda$ times one power of the turn length because Corollary `stage3_rate` then subtracts an error that is proportional to one power (\ref{uses}).

**Unit length is essential.** Take $u=[2\ \ 0]$ and $v=[1\ \ 0]$, which are not unit vectors. Then $\langle u,u-v\rangle=2$ but $\tfrac12\|u-v\|^2=0.5$, and $\langle v,u-v\rangle=1$ is not even negative. The two equal radii of the isosceles triangle are what make the two shadows symmetric. This is why Lemma `stage3_turn` works with the unit directions $\hat D_0$ and $\hat D_1$ rather than with the steps $D_0$ and $D_1$ themselves.

::: figure {#fig-polarization}
{{polarization}}
Drag the tips of the unit vectors $u$ and $v$ around the circle, or focus one and use the arrow keys. The chord $u-v$ (with its arrowhead at the tip of $u$) and the perpendicular from the origin to its midpoint (the dot) make the isosceles picture. The dashed line through the origin is parallel to the chord: the two tips cast shadows of plus and minus half a chord on it. The readout checks \ref{lem-polarization} and \ref{chord} at the current angle.
:::

### A weighted average is never farther than the farthest point {#averages}

A **weighted average** of arrows $v_1,\dots,v_N$ is $\bar v=\sum_{k=1}^Np_kv_k$, with **probability weights** $p_k\ge0$ that add up to $1$. With equal weights $p_k=1/N$ it is the ordinary mean.

::: lemma {#lem-average} Averages stay within the farthest point
Let $p_1,\dots,p_N\ge0$ with $\sum_kp_k=1$, let $\bar v=\sum_kp_kv_k$, and let $c$ be any point. Then
$$\|\bar v-c\|\le\sum_{k=1}^Np_k\|v_k-c\|\le\max_k\|v_k-c\|.$$
:::

::: proof
*Step 1: move $c$ inside the sum.* Because the weights add up to $1$, $c=\sum_kp_kc$. Hence
$$\bar v-c=\sum_kp_kv_k-\sum_kp_kc=\sum_kp_k(v_k-c).$$
*Step 2: the triangle inequality.* By \ref{triangle} for $N$ terms, and then the scaling rule with $p_k\ge0$,
$$\Big\|\sum_kp_k(v_k-c)\Big\|\le\sum_k\|p_k(v_k-c)\|=\sum_kp_k\|v_k-c\|.$$
*Step 3: replace each distance by the largest.* Write $d_{\max}=\max_k\|v_k-c\|$. Each $\|v_k-c\|\le d_{\max}$ and each $p_k\ge0$, so $\sum_kp_k\|v_k-c\|\le\sum_kp_kd_{\max}=d_{\max}$.
:::

In a picture: all the points $v_k$ lie in the disc (in more dimensions, the ball) of radius $d_{\max}$ around $c$, and then so does every weighted average of them. This property is often called **convexity of the norm**. The notation $v\mapsto\|v-c\|$ names the function that sends each arrow $v$ to the number $\|v-c\|$. A function is **convex** when its value at a weighted average is at most the same weighted average of its values. The first inequality of \ref{lem-average} says exactly this for $v\mapsto\|v-c\|$.

::: example {#ex-average} Three arrows
Take $v_1=[1\ \ 0]$, $v_2=[0\ \ 1]$, $v_3=[-1\ \ 0]$ and weights $p=(0.5,\ 0.3,\ 0.2)$. The average is $\bar v=[0.5-0.2\ \ \ 0.3]=[0.3\ \ 0.3]$. Take $c=[1\ \ 1]$. The distances are $\|v_1-c\|=1$, $\|v_2-c\|=1$ and $\|v_3-c\|=\|[-2\ \ {-1}]\|=\sqrt5\approx2.236$. The chain of the lemma reads
$$\begin{aligned}\|\bar v-c\|&=\|[-0.7\ \ {-0.7}]\|\approx0.990\\&\le0.5+0.3+0.2\sqrt5\approx1.247\\&\le\sqrt5\approx2.236.\end{aligned}$$
:::

**Both conditions on the weights matter.**

- Negative weights extrapolate. Take $v_1=[0\ \ 0]$, $v_2=[1\ \ 0]$, $c=v_1$ and the weights $(-1,\ 2)$, which add up to $1$. The "average" is $[2\ \ 0]$, at distance $2$ from $c$, although both points are within distance $1$. Step 2 fails: $\|p_k(v_k-c)\|=|p_k|\,\|v_k-c\|$, which is not $p_k\|v_k-c\|$ when $p_k<0$.
- Weights that do not add up to $1$ rescale. Take $v_1=v_2=c=[1\ \ 0]$ and the weights $(1,\ 1)$. Every distance is $0$, but $v_1+v_2=[2\ \ 0]$ is at distance $1$ from $c$. Step 1 fails.

**Averages over a continuum.** In Lemma `stage3_band` the average is not a finite sum. The band mean $b$ averages the level means $\bar g_\tau$ over every cost level $\tau$ in an interval, so the sum becomes an integral. Two definitions make this precise.

- A **probability weight** on an interval $I$ is a function $p(\tau)\ge0$ with $\int_Ip(\tau)\,d\tau=1$. It plays the role of the weights $p_k$, and the integral plays the role of the sum.
- The **integral of a matrix-valued function** $v(\tau)$ is taken entry by entry: $\int_Iv(\tau)\,p(\tau)\,d\tau$ is the matrix whose $(i,j)$ entry is the ordinary integral $\int_Iv_{ij}(\tau)\,p(\tau)\,d\tau$. We write $\bar v=\int_Iv\,p\,d\tau$ and call it the weighted average of $v$.

Three facts carry over from sums. Each holds because integrals of numbers have it and everything acts entry by entry.

- *Linearity with a fixed matrix.* For a fixed $u$ of the same shape, $\langle\bar v,u\rangle=\int_I\langle v(\tau),u\rangle\,p(\tau)\,d\tau$. Both sides equal $\sum_{ij}u_{ij}\int_Iv_{ij}\,p\,d\tau$.
- *Constants.* A fixed $c$ averages to itself: $\int_Ic\,p\,d\tau=c\int_Ip\,d\tau=c$.
- *Integrating an inequality.* If $g_1(\tau)\le g_2(\tau)$ at every $\tau$, then $\int_Ig_1\,p\,d\tau\le\int_Ig_2\,p\,d\tau$. The reason: $(g_2-g_1)\,p\ge0$, and the area under a curve that is never negative is not negative.

**The supremum.** The bound below uses $\sup_{\tau\in I}a(\tau)$, the **supremum** of the numbers $a(\tau)$: the smallest number that is at least $a(\tau)$ for every $\tau$, also called their least upper bound. When some $\tau$ attains the largest value, the supremum is that maximum; [[tool-compactness]] explains when a largest value is attained. If the numbers $a(\tau)$ are unbounded, the supremum is $+\infty$, and a bound by it says nothing.

::: lemma {#lem-average-integral} Continuous averages stay within the farthest point
Let $p$ be a probability weight on an interval $I$. Let $v(\tau)$, for $\tau\in I$, be matrices of one shape whose entries are continuous and bounded functions of $\tau$. Let $\bar v=\int_Iv\,p\,d\tau$, and let $c$ be any point. Then
$$\begin{aligned}\|\bar v-c\|&\le\int_I\|v(\tau)-c\|\,p(\tau)\,d\tau\\&\le\sup_{\tau\in I}\|v(\tau)-c\|.\end{aligned}$$
:::

::: proof
If $\bar v=c$, there is nothing to prove. Otherwise let $u=(\bar v-c)/\|\bar v-c\|$, the unit vector pointing from $c$ to $\bar v$.

*Step 1: a length is a projection.* By (I2), $\langle\bar v-c,u\rangle=\|\bar v-c\|^2/\|\bar v-c\|=\|\bar v-c\|$.

*Step 2: move the projection inside the integral.* By the constants fact, $\bar v-c=\int_I(v(\tau)-c)\,p\,d\tau$. By linearity with the fixed matrix $u$,
$$\|\bar v-c\|=\int_I\langle v(\tau)-c,u\rangle\,p(\tau)\,d\tau.$$
*Step 3: Cauchy–Schwarz at each level.* For every $\tau$, \ref{thm-cs} gives $\langle v(\tau)-c,u\rangle\le\|v(\tau)-c\|\,\|u\|=\|v(\tau)-c\|$. Integrating this inequality gives the first bound.

*Step 4: replace each distance by the supremum.* Write $d_{\sup}=\sup_{\tau\in I}\|v(\tau)-c\|$, which is finite because the entries of $v$ are bounded. Integrating $\|v(\tau)-c\|\le d_{\sup}$ gives $\int_I\|v-c\|\,p\,d\tau\le d_{\sup}\int_Ip\,d\tau=d_{\sup}$.
:::

The same four steps, with sums in place of integrals, prove \ref{lem-average} a second time, using Cauchy–Schwarz once instead of the triangle inequality. They work for any average with nonnegative weights of total $1$, because they use only the three facts above.

::: example {#ex-average-integral} A quarter circle of arrows
Take the unit arrows $v(\tau)=[\cos\tau\ \ \sin\tau]$ for $\tau$ in $I=[0,\pi/2]$, with the uniform probability weight $p(\tau)=2/\pi$; its integral over $I$ is $(2/\pi)(\pi/2)=1$. Entry by entry, since $\sin'=\cos$ and $(-\cos)'=\sin$:

- the first entry of $\bar v$ is $\tfrac2\pi\int_0^{\pi/2}\cos\tau\,d\tau=\tfrac2\pi(\sin\tfrac\pi2-\sin0)=\tfrac2\pi$;
- the second is $\tfrac2\pi\int_0^{\pi/2}\sin\tau\,d\tau=\tfrac2\pi(\cos0-\cos\tfrac\pi2)=\tfrac2\pi$.

So $\bar v=\tfrac2\pi[1\ \ 1]\approx[0.637\ \ 0.637]$. Take $c=[1\ \ 0]$, the arrow at $\tau=0$. By \ref{chord}, $\|v(\tau)-c\|=2\sin(\tau/2)$: it is the chord from angle $0$ to angle $\tau$. The three terms of the lemma are
$$\begin{aligned}\|\bar v-c\|&=\|[-0.363\ \ 0.637]\|\approx0.733,\\\int_I2\sin\tfrac\tau2\cdot\tfrac2\pi\,d\tau&=\tfrac8\pi\big(1-\cos\tfrac\pi4\big)\approx0.746,\\\sup_{\tau\in I}2\sin\tfrac\tau2&=2\sin\tfrac\pi4=\sqrt2\approx1.414,\end{aligned}$$
and the chain $0.733\le0.746\le1.414$ holds. The supremum is attained at $\tau=\pi/2$, the far end of the arc. The middle integral uses $\big(-4\cos\tfrac\tau2\big)'=2\sin\tfrac\tau2$.
:::

::: figure {#fig-average}
{{arrows-projection average}}
Three arrows, with weights set by the sliders. Each slider sets a raw weight; the raw weights are divided by their sum, so the weights $p_k$ add up to $1$. Drag the tips and the point $c$. The weighted average $\bar v$ never leaves the dashed circle around $c$ that passes through the farthest tip.
:::

### Where these are used {#uses}

Each fact is used at a named step of the chain. The notation of those stations: $g_z=\nabla_KJ(z)$ is the gain gradient of the cost of condition $z$. $D_0$ and $D_1$ are the background and targeted descent directions, $\hat D_0$ and $\hat D_1$ their unit versions, and $\hat D_1-\hat D_0$ is **the turn**. $b$ is the band mean gradient, $\bar g_h$ the threshold mean, and $\epsilon_B=\|b-\bar g_h\|_F$ the band error.

- **[[t3-turn]], Lemma `stage3_turn`.** The band rate of arm $i$ is $\bar a_i=-\langle b,\hat D_i\rangle_F$ (linearity (I2), applied to the average of [[tool-matrix-gradient]]). So $\bar a_1-\bar a_0=\langle-b,\hat D_1-\hat D_0\rangle_F$. Then \ref{lem-polarization} with $u=\hat D_1$ and $v=\hat D_0$ gives $\langle\hat D_1,\text{turn}\rangle_F=-\langle\hat D_0,\text{turn}\rangle_F=\tfrac12\|\text{turn}\|_F^2$. This makes the sign of $\bar a_1-\bar a_0$ automatic. The chord length \ref{chord} reads the turn as an angle: $\|\hat D_1-\hat D_0\|_F=2\sin(\varphi/2)$, where $\varphi$ is the angle between the two arms.
- **[[t3-band]], Lemma `stage3_band` (ii).** The band mean $b$ is a continuous weighted average of the level means $\bar g_\tau$ over the levels $\tau\in[h-w,h+w]$, with a probability weight proportional to the cost density $f_J(\tau)$. \ref{lem-average-integral} with $v(\tau)=\bar g_\tau$ and $c=\bar g_h$ gives $\|b-\bar g_h\|_F\le\sup_{|\tau-h|\le w}\|\bar g_\tau-\bar g_h\|_F$. [[t3-band]] checks the lemma's hypotheses there: the band has positive mass, and $\tau\mapsto\bar g_\tau$ is continuous.
- **[[t3-rate]], Corollary `stage3_rate` (i).** Split $\bar g_h=b+(\bar g_h-b)$. Link 1 evaluates the piece with $b$. For the other piece, \ref{cs-lower} gives $\langle b-\bar g_h,\text{turn}\rangle_F\ge-\epsilon_B\,\|\text{turn}\|_F$. This is \ref{cs-unit} with $n$ the unit turn, multiplied by $\|\text{turn}\|_F$. The worst case is an error that points straight against the turn.
- **[[t3-rate]], Corollary `stage3_rate` (ii).** Write $\langle\bar g_h,b\rangle_F=\|\bar g_h\|_F^2+\langle\bar g_h,b-\bar g_h\rangle_F$. By \ref{cs-lower} the last term is at least $-\|\bar g_h\|_F\,\epsilon_B$, so $\langle\bar g_h,b\rangle_F\ge\|\bar g_h\|_F(\|\bar g_h\|_F-\epsilon_B)$.
- **[[tool-matrix-gradient]].** Cauchy–Schwarz with its equality case shows that the steepest-descent unit direction is $-\nabla f/\|\nabla f\|_F$.
- **[[t3-setting]].** Every gradient of the running example is a $1\times2$ matrix, so it is drawn as an arrow in the gain plane, with its Frobenius length.

### Exercises {#exercises}

::: question
Take $u=[0.6\ \ 0.8]$ and $v=[-0.6\ \ 0.8]$. Compute $\cos\varphi$, the chord $u-v$ and its length, $\langle u,u-v\rangle$ and $\langle v,u-v\rangle$. Check \ref{lem-polarization} and \ref{chord}.
---
Both are unit vectors, since $0.36+0.64=1$. $\cos\varphi=\langle u,v\rangle=-0.36+0.64=0.28$, so $\varphi\approx73.74^\circ$. The chord is $u-v=[1.2\ \ 0]$, with $\|u-v\|^2=1.44$ and $\|u-v\|=1.2$. Then $\langle u,u-v\rangle=0.6\cdot1.2=0.72$, which equals $1-\cos\varphi=0.72$ and $\tfrac12\cdot1.44=0.72$. Also $\langle v,u-v\rangle=-0.6\cdot1.2=-0.72$. For the chord, $\varphi/2\approx36.87^\circ$ and $\sin36.87^\circ=0.6$ (the right triangle with sides $0.6$, $0.8$ and $1$), so $2\sin(\varphi/2)=1.2$.
:::

::: question
A rate is $r=\langle a,n\rangle$ along the unit vector $n=[0.6\ \ 0.8]$. You know that $a=a_0+e$ with $a_0=[1\ \ 2]$, but about $e$ you know only that $\|e\|\le0.5$. How small can $r$ be, and which $e$ makes it that small? (This is the shape of Corollary `stage3_rate` (i).)
---
By (I2), $r=\langle a_0,n\rangle+\langle e,n\rangle$. The known part is $\langle a_0,n\rangle=0.6+1.6=2.2$. By \ref{cs-unit}, $\langle e,n\rangle\ge-\|e\|\ge-0.5$. So $r\ge2.2-0.5=1.7$ for every allowed $e$. Equality needs $\|e\|=0.5$ and $e$ pointing straight against $n$: $e=-0.5\,n=[-0.3\ \ {-0.4}]$, which gives $\langle e,n\rangle=-0.18-0.32=-0.5$. The guaranteed rate is positive because the known part, $2.2$, beats the worst case of the unknown part, $0.5$. This is the comparison "$M_\lambda>\epsilon_B$" in miniature.
:::

::: question
Let $v_1=[2\ \ 0]$, $v_2=[0\ \ 2]$ and $c=[1\ \ 1]$. For a number $p$, put $\bar v=p v_1+(1-p)v_2$. Compute $\|\bar v-c\|$. For which $p$ does \ref{lem-average} apply, and when is its bound reached? What happens at $p=1.5$?
---
$\bar v=[2p\ \ \ 2-2p]$, so $\bar v-c=[2p-1\ \ \ 1-2p]$ and $\|\bar v-c\|=\sqrt2\,|2p-1|$. Both points are at distance $\sqrt2$ from $c$. The lemma applies for $0\le p\le1$, when both weights $p$ and $1-p$ are nonnegative (they always add up to $1$). Indeed $|2p-1|\le1$ there, so $\|\bar v-c\|\le\sqrt2$. The bound is reached at $p=0$ and $p=1$, and the average equals $c$ at $p=\tfrac12$. At $p=1.5$ the weight $1-p=-0.5$ is negative, and $\|\bar v-c\|=2\sqrt2$, twice the farthest distance.
:::

## Card

### The idea {#idea}

Read a matrix as a list of numbers and it becomes an arrow. The Frobenius inner product $\langle A,B\rangle_F=\sum_{ij}A_{ij}B_{ij}=\operatorname{tr}(A^\top B)$ gives arrows a length $\|A\|_F$, angles, and projections: for a unit vector $n$, $\langle v,n\rangle$ is the signed length of the shadow of $v$ along $n$. Four facts follow, and they carry the Stage 3 proofs.

- Cauchy–Schwarz: $|\langle u,v\rangle|\le\|u\|\,\|v\|$. For a unit vector $n$, $\langle e,n\rangle\ge-\|e\|$.
- Polarization, for unit vectors $u$ and $v$: $\langle u,u-v\rangle=\tfrac12\|u-v\|^2=-\langle v,u-v\rangle$.
- Chord: $\|u-v\|=2\sin(\varphi/2)$, where $\varphi$ is the angle between $u$ and $v$.
- Averages: $\|\sum_kp_kv_k-c\|\le\max_k\|v_k-c\|$ when $p_k\ge0$ and $\sum_kp_k=1$. For a probability weight $p$ (nonnegative, integral $1$), the same holds with integrals: $\|\int v\,p\,d\tau-c\|\le\sup\|v-c\|$.

### Intuition and example {#intuition}

- Cauchy–Schwarz: $0\le\|u-tv\|^2$ for every $t$; put $t=\langle u,v\rangle/\|v\|^2$, the shadow coefficient.
- Polarization is the isosceles triangle. Equal radii make the two tips cast shadows of plus and minus half a chord along the chord.
- $u=[0.6\ \ 0.8]$, $v=[1\ \ 0]$: $\cos\varphi=0.6$, $\|u-v\|^2=0.8$, $\langle u,u-v\rangle=0.4$ and $\langle v,u-v\rangle=-0.4$.
- A weighted average stays in every ball that contains all the averaged points. For integrals, project onto the unit vector from $c$ to the average, apply Cauchy–Schwarz at each level, and integrate.
- A quarter circle of unit arrows with uniform weight averages to $\tfrac2\pi[1\ \ 1]$. Its distance $0.733$ from $c=[1\ \ 0]$ is below the mean chord $0.746$, which is below the farthest chord $\sqrt2$.

### Pitfalls {#pitfalls}

- Polarization needs unit vectors. For $u=[2\ \ 0]$ and $v=[1\ \ 0]$, $\langle u,u-v\rangle=2$ but $\tfrac12\|u-v\|^2=0.5$.
- The averaging bound needs nonnegative weights that add up to $1$. Negative weights extrapolate.
- $\langle e,n\rangle\ge-\|e\|$ is a worst case. It is reached only when $e$ points straight against $n$.
- The two matrices in $\langle A,B\rangle_F$ must have the same shape.
- A bound by a supremum is only as good as the supremum: if the distances are unbounded, it is $+\infty$ and says nothing.

### Check yourself {#check}

::: question
Take $A=[1\ \ 2]$ and $B=[2\ \ {-1}]$. Compute $\langle A,B\rangle_F$ and the angle between $A$ and $B$.
---
$\langle A,B\rangle_F=2-2=0$, so $\cos\varphi=0$ and $\varphi=90^\circ$: the arrows are perpendicular.
:::

::: question
Two unit directions make an angle of $60^\circ$. How long is the chord between their tips, and how large is $\langle u,u-v\rangle$?
---
The chord is $2\sin30^\circ=1$, and $\langle u,u-v\rangle=1-\cos60^\circ=0.5$, half the squared chord.
:::

### Where it is used {#uses}

[[t3-turn]] (polarization and the chord), [[t3-band]] (averages), [[t3-rate]] (the Cauchy–Schwarz worst case), [[tool-matrix-gradient]] (steepest descent).
