+++
summary = "A probability law is one unit of mass spread over the outcomes. Densities, CDFs, averages, conditioning on a band, mixtures and changes of variable are ways of locating, weighing or moving that mass."
prereqs = []
sources = [
  { text = "Finite laws, densities and CDFs, expectation and its linearity, conditioning on an event, mixtures, the Rayleigh radius of an isotropic Gaussian, and the density of an increasing function of a random number: standard facts, derived in this lesson", kind = "bridge explanation", locator = "tool-probability Textbook §§2–9 (the radius law is derived by the thin-ring argument and checked numerically; the fundamental theorem of calculus is proved in tool-integrals)", review = "pending" },
  { text = "Stage 3 report draft: the definitions and proof steps that use these facts", kind = "personal note", locator = "05b_stage3_boundary_targeting.tex, Definition stage3_domain, proof sketches of Lemma stage3_turn, Lemma stage3_band (i)–(ii) and Theorem stage3_edge (sha256 22ac7cc1)", review = "pending" },
]
+++

## Textbook

### What this lesson is for {#question}

Stage 3 is about one number, the **coverage** of a gain $K$: the probability that a randomly drawn condition, a perturbed plant together with a random start state, is accepted. Its proofs take that probability apart in several ways. They average a gradient over the conditions whose cost is near the threshold. They mix two training laws. They change variables from the size of a start to its cost. And they differentiate the probability of a set whose edge moves when the gain moves.

This lesson builds the probability those steps need, starting from “probability is the fraction of outcomes”. One picture carries all of it: **a probability law is one unit of mass spread over the possible outcomes.** The probability of a set of outcomes is the mass sitting on that set. Everything below is a way of locating, weighing or moving that mass.

**Notation.** Here $X$ is a random number, a quantity whose value is decided by chance, and $t$ is a point of the number line. ($X$ is not the start state $x$ of later stations.) An **event** $E$ is a set of possible outcomes, such as $\{X\le3\}$, and $\Pr(E)$ is its probability. In later stations the random numbers are the size $\varsigma$ of a start and its cost $J$. The letter $\varsigma$ is read “varsigma”; it is a variant form of the Greek letter sigma, and in this walkthrough it is always a radius. The ordinary sigma, $\sigma$, is a different letter: below it is the spread of a Gaussian law.

### Laws as mass {#mass}

**Finite laws.** Roll a fair die. “Probability $=$ fraction of outcomes” gives $\Pr(\text{even})=3/6$. In the mass picture, each face carries mass $1/6$, and the event “even” carries the mass of its three faces. Nothing requires the masses to be equal.

::: definition {#def-finite} Finite law
A **finite law** is a list of outcomes $t_1,\dots,t_N$ with weights $p_1,\dots,p_N\ge0$ that add up to $1$. The probability of a set $A$ is the total weight of the outcomes in it:
$$\Pr(X\in A)=\sum_{i:\,t_i\in A}p_i .$$
:::

The weights $p_i$ are local to this lesson. The outcomes need not be numbers: the training laws of Stage 3 are finite laws on a grid of conditions $z=(\theta,x)$, each a plant paired with a start ([[t3-arms]]).

::: example {#ex-four} Four conditions
Four conditions carry these weights, costs $J$ and cost gradients $g$, where $g$ is the derivative of the cost with respect to a scalar gain $k$:

- $z_1$: weight $0.4$, cost $1$, gradient $0.5$;
- $z_2$: weight $0.2$, cost $2$, gradient $1$;
- $z_3$: weight $0.3$, cost $4$, gradient $2$;
- $z_4$: weight $0.1$, cost $5$, gradient $3$.

With threshold $h=4.5$, the accepted conditions ($J\le h$) are $z_1,z_2,z_3$, so the coverage is $0.4+0.2+0.3=0.9$. The **band** of half-width $w=1$ is the event $\mathcal B=\{|J-h|\le w\}$, the conditions whose cost is within $1$ of the threshold. It holds $z_3$ and $z_4$, so $\Pr(\mathcal B)=0.3+0.1=0.4$.
:::

**Continuous laws.** The size of a random start can be any positive number. The chance of hitting one exact value, say $1.2345\ldots$, is zero, so the mass cannot sit on single points. It is spread out like sand along the line, and what matters is how thick the layer is at each place.

::: definition {#def-density} Density
A **density** is a function $f(t)\ge0$ whose total area is $\int_{-\infty}^{\infty}f(t)\,dt=1$. A random number $X$ has density $f$ when the mass in every interval is the area under $f$ over it:
$$\Pr(a\le X\le b)=\int_a^bf(t)\,dt .$$
:::

Read $f(t)$ as **mass per unit length** near $t$: a short interval of length $\Delta$ around $t$ holds mass about $f(t)\,\Delta$. A density can exceed $1$, because it is not itself a probability; only areas under it are. A single point has no width and so no mass, which is why $\le$ and $<$ give the same probabilities for a law with a density.

### The CDF and the density {#cdf}

::: definition {#def-cdf} Distribution function
The **cumulative distribution function** (CDF) of $X$ is the mass at or to the left of $t$:
$$F(t)=\Pr(X\le t).$$
:::

$F$ rises from $0$ far to the left to $1$ far to the right, and it never decreases, because moving $t$ to the right can only take in more mass. The mass between two points is a difference of two values: $\Pr(a<X\le b)=F(b)-F(a)$. For a finite law, $F$ is a staircase that jumps by $p_i$ at each $t_i$. In \ref{ex-four}, the CDF of the cost is $0.4$ on $[1,2)$, $0.6$ on $[2,4)$, $0.9$ on $[4,5)$ and $1$ from $5$ on.

For a law with a density, $F(t)=\int_{-\infty}^tf(u)\,du$ is the area to the left of $t$. Where $f$ is continuous, the rate at which this area grows is the height of the curve:
$$f(t)=F'(t). \label{eq-f-is-Fprime}$$
This is the fundamental theorem of calculus, proved with a picture in [[tool-integrals]]. So one law has two descriptions: the CDF says how much mass lies to the left, and the density says how thick the mass is. Either determines the other.

### Averages: expectation {#expectation}

::: definition {#def-expectation} Expectation
The **expectation** of a function $g(X)$ is its mass-weighted average: for a finite law (first line) and for a law with a density (second line),
$$\begin{aligned}\mathbb E[g(X)]&=\sum_ip_i\,g(t_i)\\\mathbb E[g(X)]&=\int g(t)\,f(t)\,dt .\end{aligned}$$
:::

The finite formula is the familiar average: with $N$ equally likely outcomes, every $p_i=1/N$. The integral is its continuous version: the thin slice near $t$ has mass $f(t)\,dt$ and contributes $g(t)$ times that mass. In \ref{ex-four}, the mean cost is $\mathbb E[J]=0.4\cdot1+0.2\cdot2+0.3\cdot4+0.1\cdot5=2.5$, and the mean gradient is
$$\mathbb E[g]=0.4\cdot0.5+0.2\cdot1+0.3\cdot2+0.1\cdot3=1.3 .$$

Two facts follow directly from the formulas, because sums and integrals have them.

- **Linearity.** For functions $g_1,g_2$ and a constant number $\kappa$: $\mathbb E[g_1+g_2]=\mathbb E[g_1]+\mathbb E[g_2]$ and $\mathbb E[\kappa\,g_1]=\kappa\,\mathbb E[g_1]$.
- **Probabilities are averages.** The **indicator** $\mathbf 1_E$ of an event is $1$ on the event and $0$ off it, and its average is the mass of the event: $\mathbb E[\mathbf 1_E]=\Pr(E)$.

The second fact turns coverage into an average, $C=\Pr(J\le h)=\mathbb E\big[\mathbf 1\{J\le h\}\big]$. Linearity covers gradients. The Stage 3 training objective is the average cost $\sum_zq(z)J_K(z)$ over a finite law $q$ whose weights do not depend on the gain $K$, so its gradient is the same average of the cost gradients ([[tool-matrix-gradient]]).

### A worked law: the size of a Gaussian start {#rayleigh}

The running example of Stage 3 draws its start states from an **isotropic Gaussian** law in the plane. This section works out the law of the start's size, which every later computation uses.

**The normal density.** A normal (Gaussian) random number with mean $0$ and spread $\sigma>0$ has the bell-shaped density $\frac{1}{\sigma\sqrt{2\pi}}e^{-t^2/(2\sigma^2)}$. The constant in front makes the total area $1$; the computation below confirms it.

**Mass in the plane.** A start in the plane is a pair of numbers $(x_1,x_2)$, and a law of starts spreads its unit of mass over the plane instead of a line. Its density is a mass per unit **area**, the two-dimensional version of mass per unit length: a small square of side $\Delta$ near a point holds mass about (density at the point)$\,\times\Delta^2$.

**Independence.** Two random numbers $x_1$ and $x_2$ are **independent** when the mass of every rectangle is the product of the two one-coordinate masses:
$$\begin{aligned}&\Pr(a\le x_1\le b\ \text{and}\ c\le x_2\le d)\\&\quad=\Pr(a\le x_1\le b)\cdot\Pr(c\le x_2\le d).\end{aligned}$$
In words, knowing where one coordinate landed does not change the chances of the other. Two fair dice are the finite example: a six on the first and an even number on the second has probability $\tfrac16\cdot\tfrac12=\tfrac1{12}$. For independent coordinates with densities, a small square of side $\Delta$ near $(x_1,x_2)$ is such a rectangle, so its mass is about (first density at $x_1$)$\,\Delta$ times (second density at $x_2$)$\,\Delta$. The density per unit area is therefore the product of the two one-coordinate densities.

**The start.** Draw the two coordinates $x_1,x_2$ of the start independently, each normal with mean $0$ and spread $\sigma$. By the product rule just shown, the start has the density per unit area
$$\begin{aligned}&\frac{1}{\sigma\sqrt{2\pi}}e^{-x_1^2/(2\sigma^2)}\cdot\frac{1}{\sigma\sqrt{2\pi}}e^{-x_2^2/(2\sigma^2)}\\&\quad=\frac{1}{2\pi\sigma^2}\,e^{-(x_1^2+x_2^2)/(2\sigma^2)} .\end{aligned}$$
It depends on the point only through its distance $\sqrt{x_1^2+x_2^2}$ from the origin. The mass looks the same in every direction, which is what *isotropic* means.

**The radius.** Write the start as $x=\varsigma\hat x$: its radius $\varsigma=\|x\|$ times a unit vector $\hat x$, its direction ([[tool-polar]]). The starts whose radius lies between $\varsigma$ and $\varsigma+d\varsigma$ fill a thin ring of circumference $2\pi\varsigma$ and thickness $d\varsigma$, so of area about $2\pi\varsigma\,d\varsigma$. On the ring the density is about $e^{-\varsigma^2/(2\sigma^2)}/(2\pi\sigma^2)$. Mass is density times area, so the ring holds mass about
$$\frac{e^{-\varsigma^2/(2\sigma^2)}}{2\pi\sigma^2}\cdot2\pi\varsigma\,d\varsigma=\frac{\varsigma}{\sigma^2}\,e^{-\varsigma^2/(2\sigma^2)}\,d\varsigma .$$
Both approximations become exact as $d\varsigma\to0$. To see it, use the exact area of the ring, $\pi\big((\varsigma+d\varsigma)^2-\varsigma^2\big)=\pi(2\varsigma+d\varsigma)\,d\varsigma$. The ring's mass lies between that area times the smallest density on the ring and that area times the largest. Divide by $d\varsigma$ and let $d\varsigma\to0$: the area factor tends to $2\pi\varsigma$, and both densities tend to $e^{-\varsigma^2/(2\sigma^2)}/(2\pi\sigma^2)$, because the density is continuous. [[tool-polar]] gives the same computation in polar coordinates. So the radius has the density $f$ and the CDF $F$ below, for $\varsigma\ge0$; this is the **Rayleigh law**:
$$\begin{aligned}f(\varsigma)&=\frac{\varsigma}{\sigma^2}\,e^{-\varsigma^2/(2\sigma^2)}\\F(\varsigma)&=1-e^{-\varsigma^2/(2\sigma^2)} .\end{aligned} \label{eq-rayleigh}$$
Check: $F(0)=0$; $F(\varsigma)\to1$ as $\varsigma\to\infty$, so the total mass is $1$, which confirms the constant; and differentiating $F$ by the chain rule gives $f$, as \ref{eq-f-is-Fprime} requires.

**The direction.** On each ring the density is the same at every point, so the mass of any arc of the ring is proportional to its length. The direction $\hat x$ is therefore uniform on the circle, whatever the radius: knowing the radius says nothing about the direction. Stage 3's start laws have exactly this shape, “a direction law, then a radial density given the direction” (Definition `stage3_domain`, [[t3-setting]]).

**Numbers ($\sigma=1$).** $F(1)=1-e^{-1/2}=0.3935$: about $39\%$ of starts lie within distance $1$ of the origin. The median radius solves $F(\varsigma)=\tfrac12$, so it is $\sqrt{2\ln2}=1.1774$; the mean radius $\int_0^\infty\varsigma f(\varsigma)\,d\varsigma$ is $1.2533$ (numerically, and exactly $\sqrt{\pi/2}$). As a check, $20\,000$ starts drawn with the atlas's seeded generator (seed $1$, two standard normals per start) put a fraction $0.39655$ of them within distance $1$. A fraction of $N$ independent draws typically misses its probability $p$ by about $\sqrt{p(1-p)/N}$, its **standard error**, here $0.0035$; the miss of $0.0031$ is about $0.9$ standard errors ([[concentration]] explains why such errors shrink like $1/\sqrt N$).

### Conditioning: the average over the band {#conditioning}

Often we want the average of $g$ over the outcomes in an event $E$ only, for example the mean gradient of the conditions in the band. With equally likely outcomes, that is the sum of $g$ over the outcomes in $E$, divided by their number. In mass terms: discard the mass outside $E$, and rescale what is left so that it again totals $1$.

::: definition {#def-conditional} Conditioning on an event
If $\Pr(E)>0$, the law **given** $E$ puts mass $\Pr(A\cap E)/\Pr(E)$ on each set $A$. Its average is
$$\mathbb E[g\mid E]=\frac{\mathbb E[g\,\mathbf 1_E]}{\Pr(E)} . \label{eq-conditional}$$
:::

Read \ref{eq-conditional} as “average over the band”. The numerator adds up $g$ times mass over the outcomes in $E$ only, because the indicator switches the others off; the denominator is the mass that was kept. Multiplying the definition by $\Pr(E)$ gives the **product rule**
$$\Pr(A\cap E)=\Pr(E)\cdot\Pr(A\mid E),$$
where $\Pr(A\mid E)$ is the mass the law given $E$ puts on $A$: the chance of both is the chance of $E$ times the chance of $A$ once $E$ is known. The mixtures below and the direction grids of [[tool-polar]] use it. In \ref{ex-four}, $\mathbb E[g\,\mathbf 1_{\mathcal B}]=0.3\cdot2+0.1\cdot3=0.9$ and $\Pr(\mathcal B)=0.4$, so the band's mean gradient is $0.9/0.4=2.25$, well above the overall mean $1.3$. Conditioning on $\mathcal B$ keeps the weights $0.3$ and $0.1$ and rescales them to $0.75$ and $0.25$.

**A continuous example.** For the Rayleigh radius with $\sigma=1$, the window $[1,2]$ holds mass $F(2)-F(1)=e^{-1/2}-e^{-2}=0.4712$. The mean radius given the window is $\int_1^2\varsigma f(\varsigma)\,d\varsigma\big/0.4712=1.4358$ (numerical integration), against the overall mean $1.2533$.

**In Stage 3.** The band law is a conditioned law, $q_{\rm tar}=q_{\rm base}(\cdot\mid\mathcal B)$: the background law restricted to the band and rescaled ([[t3-arms]]). The notation $q(\cdot\mid\mathcal B)$ means “the law $q$ conditioned on $\mathcal B$”; the dot is a slot for any set $A$, which then gets mass $q(A\cap\mathcal B)/q(\mathcal B)$. Its mean gradient is
$$b=\mathbb E_{q_{\rm tar}}[g]=\frac{\mathbb E_{q_{\rm base}}[g\,\mathbf 1_{\mathcal B}]}{q_{\rm base}(\mathcal B)} ,$$
where $q(\mathcal B)$ is the mass a law $q$ puts on $\mathcal B$. For a law $\pi$ of conditions ($\pi$ here names a probability law, not a policy), Lemma `stage3_band` ([[t3-band]]) writes the gradient of a smoothed coverage as $-\frac{\pi(\mathcal B)}{2w}\,\mathbb E_\pi[g\mid\mathcal B]$: the band's mass divided by the band's width $2w$, times the band average. The first factor is the band's **mass per unit of cost**. When $\pi$ is the continuous reference law $\mu$, and the cost has a density $f_J$ that is continuous at $h$, this factor tends to $f_J(h)$ as $w$ shrinks. The reason is that a short window of width $2w$ around $h$ holds mass about $f_J(h)\cdot2w$ (\ref{mass}; [[tool-integrals]] proves the limit). That density is the factor that reappears in the true coverage gradient.

**Not on a finite law.** The training laws of Stage 3 live on a finite grid, and there the limit fails. In \ref{ex-four}, with $h=4.5$, the factor is $0.4/2=0.2$ for $w=1$ and $0.4/1=0.4$ for $w=0.5$. For every $w<0.5$ the band holds no condition, so the factor is $0$. Had a condition sat exactly at $h$ with weight $p_i$, the factor would be at least $p_i/(2w)$, which grows without bound. A finite band is a fixed window, not a density, and comparing it with $f_J(h)$ needs the continuous reference law ([[t3-band]]).

### Mixtures {#mixtures}

::: definition {#def-mixture} Mixture
For two laws $q_0,q_1$ and a weight $0\le\lambda\le1$, the **mixture** $q=(1-\lambda)q_0+\lambda q_1$ puts mass $(1-\lambda)q_0(A)+\lambda q_1(A)$ on each set $A$.
:::

One way to draw from $q$: toss a coin that lands heads with probability $\lambda$; on heads draw from $q_1$, on tails from $q_0$. The event $A$ happens either with heads or with tails, so by the product rule $\Pr(A)=\Pr(\text{tails})\Pr(A\mid\text{tails})+\Pr(\text{heads})\Pr(A\mid\text{heads})=(1-\lambda)q_0(A)+\lambda q_1(A)$. Because masses mix with the weights $1-\lambda$ and $\lambda$, so does everything built from masses: CDFs, densities and averages. For averages,
$$\mathbb E_q[g]=(1-\lambda)\,\mathbb E_{q_0}[g]+\lambda\,\mathbb E_{q_1}[g]. \label{eq-mixture-mean}$$
For finite laws this is one line: $\sum_i\big((1-\lambda)p^0_i+\lambda p^1_i\big)g(t_i)$ splits into two sums. For densities, the same split works with integrals.

**Many components.** Nothing changes with more than two laws. Pick a component $c$ from a finite law with weights $p_1,\dots,p_N$ (a die in place of the coin), then draw from the law $q_c$. The result, $q=\sum_cp_c\,q_c$, puts mass $\sum_cp_c\,q_c(A)$ on each set $A$, and its densities and averages mix with the same weights:
$$\mathbb E_q[g]=\sum_cp_c\,\mathbb E_{q_c}[g] . \label{eq-many}$$
The two-law mixture is the case $N=2$, with weights $1-\lambda$ and $\lambda$. Stage 3 uses many components when it splits a start law into one law per direction and plant (\ref{change}).

::: example {#ex-mix} Mixing in the band
In \ref{ex-four}, let $q_0$ be the four-point law (the background $q_{\rm base}$), let $q_1$ be its band law ($q_{\rm tar}$, with weights $0,0,0.75,0.25$), and take $\lambda=0.5$. The mixture has weights $0.2,\ 0.1,\ 0.525,\ 0.175$, and its mean gradient is
$$\begin{aligned}\mathbb E_q[g]&=0.2\cdot0.5+0.1\cdot1\\&\quad+0.525\cdot2+0.175\cdot3\\&=1.775=0.5\cdot1.3+0.5\cdot2.25 .\end{aligned}$$
The Stage 3 descent directions are minus mean gradients: $D_0=-1.3$ for the background and $D_1=-1.775$ for the mixture. Then \ref{eq-mixture-mean} is exactly the first step of Lemma `stage3_turn`, $D_1=(1-\lambda)D_0-\lambda b$, with $b=2.25$ the band's mean gradient ([[t3-turn]]).
:::

**Conditional averages do not mix with the same weights.** \ref{eq-mixture-mean} is about plain averages. The mixture's average over an event $E$ is still a weighted average of the two conditional averages, but with weights $(1-\lambda)q_0(E)/q(E)$ and $\lambda q_1(E)/q(E)$, which favor the law that puts more mass on $E$. To see it, write $\mathbb E_q[g\,\mathbf 1_E]$ with \ref{eq-mixture-mean}, replace each $\mathbb E_{q_i}[g\,\mathbf 1_E]$ by $q_i(E)\,\mathbb E_{q_i}[g\mid E]$, and divide by $q(E)$. The last exercise below has numbers.

### The density of a function of a random number {#change}

Stage 3 needs the law of a start's **cost**, not of its size. Along one ray, that is for one fixed direction $\hat x$ and plant $\theta$, the cost is $\tau=\varsigma^2\hat J$, where $\hat J>0$ is the cost of the start of length $1$ in that direction ([[tool-polar]]). So the question is: if $\varsigma$ has density $f_\varsigma$, what is the density of $\tau$?

Renaming outcomes neither creates nor destroys mass. The mass in a short interval $[\varsigma,\varsigma+d\varsigma]$ is about $f_\varsigma(\varsigma)\,d\varsigma$. An increasing map sends that interval to an interval of length about $\tau'(\varsigma)\,d\varsigma$. The same mass now covers a length $\tau'(\varsigma)$ times larger, so the mass per unit length is divided by $\tau'(\varsigma)$.

::: theorem {#thm-change} Density of an increasing function
Let $\varsigma$ be a random number with values in an interval $I$ and a density $f_\varsigma$ that is continuous on $I$. Let $\tau=\tau(\varsigma)$ be continuously differentiable (its derivative exists and is continuous) with $\tau'(\varsigma)>0$ on $I$. Then $\tau$ has a density $f_\tau$, and for every $\varsigma\in I$,
$$f_\tau\big(\tau(\varsigma)\big)=\frac{f_\varsigma(\varsigma)}{\tau'(\varsigma)} . \label{eq-change}$$
:::

::: proof
For a level $t$ that the map reaches, write $\varsigma(t)$ for the radius with $\tau(\varsigma(t))=t$ (the inverse map). Because $\tau$ is increasing, $\tau\le t$ happens exactly when $\varsigma\le\varsigma(t)$, so the two CDFs agree along the map:
$$F_\tau(t)=F_\varsigma\big(\varsigma(t)\big).$$
An increasing differentiable map with $\tau'>0$ has a differentiable inverse; differentiating $\tau(\varsigma(t))=t$ with the chain rule gives $\tau'(\varsigma(t))\,\varsigma'(t)=1$, so $\varsigma'(t)=1/\tau'(\varsigma(t))$. Now differentiate $F_\tau(t)=F_\varsigma(\varsigma(t))$ with the chain rule and \ref{eq-f-is-Fprime}:
$$F_\tau'(t)=f_\varsigma\big(\varsigma(t)\big)\,\varsigma'(t)=\frac{f_\varsigma\big(\varsigma(t)\big)}{\tau'\big(\varsigma(t)\big)} .$$
This derivative is continuous, because $f_\varsigma$, $\tau'$ and the inverse map are, so it is the density of $\tau$ (\ref{cdf}). Writing $\varsigma$ for $\varsigma(t)$ and $\tau(\varsigma)$ for $t$ gives \ref{eq-change}.
:::

The proof is local in one respect: the formula at a level needs the density to be continuous only near the matching radius. This is one reason Definition `stage3_domain` can ask for a smooth radial density only near the threshold radii, on the *threshold annulus* of [[tool-polar]] (the ring of radii between $\sqrt{2/3}\,\bar\varsigma$ and $\sqrt2\,\bar\varsigma$); the radius theorem's Taylor expansions are the other. [[tool-coarea]] uses the same rule for the plant parameter instead of the radius.

**Worked case: the cost along one ray.** Take $\tau=\varsigma^2\hat J$ with $\hat J>0$ and $\varsigma>0$. Then $\tau'(\varsigma)=2\varsigma\hat J>0$, and \ref{eq-change} gives
$$f_\tau(\tau)=\frac{f_\varsigma(\varsigma)}{2\varsigma\hat J}\qquad\text{at the radius }\varsigma=\sqrt{\tau/\hat J} .$$
At the threshold $\tau=h$, the radius is the **threshold radius** $\bar\varsigma=\sqrt{h/\hat J}$. Since $\hat J=h/\bar\varsigma^2$, the denominator is $2\bar\varsigma\hat J=2h/\bar\varsigma$, so the density of the cost at the threshold, along this ray, is
$$f_\tau(h)=\frac{f_\varsigma(\bar\varsigma)\,\bar\varsigma}{2h} . \label{eq-ray-density}$$

For the Rayleigh radius, $f_\tau(\tau)=\frac{1}{2\sigma^2\hat J}e^{-\tau/(2\sigma^2\hat J)}$: along one ray, the cost of a Gaussian start is **exponential** with mean $2\sigma^2\hat J$. With $\sigma=1$, $\hat J=2$ and $h=3$: $\bar\varsigma=\sqrt{1.5}=1.2247$, $\Pr(\tau\le3)=F(\bar\varsigma)=1-e^{-0.75}=0.5276$, and $f_\tau(3)=\tfrac14e^{-0.75}=0.1181$. A centered finite difference of $\Pr(\tau\le t)$ at $t=3$ gives the same $0.1181$.

**From one ray to all of them: the finite case.** Suppose there are $m$ plants $\theta_1,\dots,\theta_m$, drawn with weights $\mu_1,\dots,\mu_m$ (the plant law), and $k$ directions $\hat x_1,\dots,\hat x_k$. The direction weights may depend on the plant, as they may in Stage 3: once plant $i$ is drawn, direction $j$ is drawn with weight $\nu_{j\mid i}$, and these add up to $1$ for each $i$. A start is made by drawing plant $i$, then direction $j$, then a radius from that ray's radial law. By the product rule, the pair $(i,j)$ is drawn with probability $\mu_i\nu_{j\mid i}$. So the start law is a mixture of $k\cdot m$ one-ray laws, with weights $\mu_i\nu_{j\mid i}$. Densities mix with the same weights (\ref{eq-many}), so the density of the cost at $h$ is the same weighted sum of the one-ray densities \ref{eq-ray-density}:
$$f_J(h)=\sum_{i=1}^m\sum_{j=1}^k\mu_i\nu_{j\mid i}\,\frac{f_{ij}(\bar\varsigma_{ij})\,\bar\varsigma_{ij}}{2h} ,$$
where $f_{ij}$ is the radial density and $\bar\varsigma_{ij}$ the threshold radius on the ray of plant $i$ and direction $j$.

**The general case.** With a continuum of plants or directions, the weighted sum becomes an average. Stage 3 writes it $\langle\cdot\rangle$: first average over the direction, drawn from its direction law, then over the plant, drawn from the plant law. For a finite grid this is exactly the double sum above. [[tool-polar]] (§5, the mass of a star-shaped set) builds this average for uniform directions as a limit of finer and finer grids. In that notation,
$$f_J(h)=\Big\langle\frac{f(\bar\varsigma)\,\bar\varsigma}{2h}\Big\rangle ,$$
where both $f$ and $\bar\varsigma$ depend on the plant and the direction. This is the density factor of Theorem `stage3_edge` ([[t3-edge]]).

**When the map is not increasing.** If $\hat J\le0$, the cost does not grow with the radius and \ref{thm-change} does not apply; the whole ray may then be accepted. Stage 3 assumes $P_H\succ0$ (*positive definite*: $x^\top P_Hx>0$ for every start $x\ne0$), which makes $\hat J>0$ on every ray ([[tool-polar]]).

### A set whose edge moves {#moving}

Along one ray, a start is accepted exactly when its radius is at most $\bar\varsigma$, so the accepted mass on that ray is $F(\bar\varsigma)$. The threshold radius depends on the gain $K$ through $\hat J$. When $K$ changes, the edge of the accepted segment slides, and the accepted mass changes only through the thin sliver that the edge sweeps over: about $f(\bar\varsigma)$ times the distance the edge moves. Mass far from the edge stays accepted, or stays rejected.

This is why coverage can have a nonzero derivative even though each indicator $\mathbf 1\{J\le h\}$ only ever jumps. On a finite law the sliver usually holds no mass, so coverage is flat in $K$ between jumps. With a density, the sliver's mass is proportional to how far the edge moves. [[tool-integrals]] turns this into the rule $\nabla_KF(\bar\varsigma)=f(\bar\varsigma)\,\nabla_K\bar\varsigma$, and [[t3-edge]] averages it over rays.

### See it {#figure}

::: figure {#fig-mass-line}
{{mass-line}}
Mass on a line. Top: the density of the mixture $q=(1-\lambda)q_0+\lambda q_1$ (solid), where $q_0$ is a skewed law with density $te^{-t/1.2}/1.44$ and mean $2.4$, and $q_1$ is a normal bump with mean $7$ and spread $0.7$ (both dashed). Bottom: the CDF of $q$. Drag the shaded window or its edges, or use the sliders: the window's mass is the shaded area on top and the rise $F(b)-F(a)$ below. “Given the window” rescales the kept mass to total $1$ (dotted) and marks the mean given the window. The readout shows masses and means mixing with the weights $1-\lambda$ and $\lambda$. Every value comes from a closed-form formula, not from samples; the normal CDF is evaluated to within $1.5\times10^{-7}$.
:::

Things to try:

- Set $\lambda=0$ and slide a window of width $1$ from left to right. Its mass is largest where the density is highest, and it always equals the rise of the CDF across the window.
- Choose “Given the window” and narrow the window around $7$. The mean given the window approaches the window's center.
- Move $\lambda$. The mean of $q$ moves along a straight line from $2.4$ to $7$, as \ref{eq-mixture-mean} says, and so does the window's mass.

### Exercises {#exercises}

::: question
**Band averages and a mixture.** Four equally likely conditions have costs $1,3,4,6$ and gradients $1,2,2,4$. With $h=4$ and $w=1$, find the coverage, the band's mass, the band's mean gradient $b$, the overall mean gradient, and the mean gradient of the mixture with $\lambda=0.25$.
---
Accepted: costs $1,3,4$, so the coverage is $0.75$. The band $\{|J-4|\le1\}$ holds the costs $3$ and $4$, so its mass is $0.5$. $\mathbb E[g\,\mathbf 1_{\mathcal B}]=0.25\cdot2+0.25\cdot2=1$, so $b=1/0.5=2$. The overall mean is $0.25(1+2+2+4)=2.25$. By \ref{eq-mixture-mean}, the mixture's mean is $0.75\cdot2.25+0.25\cdot2=2.1875$. Here the band's mean is below the overall mean, so mixing in the band shortens the descent direction: $D_1=-2.1875$ against $D_0=-2.25$.
:::

::: question
**The cost along a ray.** Let the radius be Rayleigh with spread $\sigma$, and $\tau=\varsigma^2\hat J$ with $\hat J>0$ fixed. Show that $\Pr(\tau\le t)=1-e^{-t/(2\sigma^2\hat J)}$. Then, for $\sigma=1$, $\hat J=1$ and $h=3$, find $\bar\varsigma$, $\Pr(\tau\le h)$ and $f_\tau(h)$, and check $f_\tau(h)$ against \ref{eq-ray-density}.
---
$\tau\le t$ exactly when $\varsigma\le\sqrt{t/\hat J}$, so $\Pr(\tau\le t)=F(\sqrt{t/\hat J})=1-e^{-t/(2\sigma^2\hat J)}$. Its derivative, the density, is $e^{-t/(2\sigma^2\hat J)}/(2\sigma^2\hat J)$: an exponential law with mean $2\sigma^2\hat J$. With the numbers: $\bar\varsigma=\sqrt3=1.7321$, $\Pr(\tau\le3)=1-e^{-1.5}=0.7769$ and $f_\tau(3)=\tfrac12e^{-1.5}=0.1116$. By \ref{eq-ray-density}: $f(\sqrt3)\sqrt3/6=\sqrt3e^{-1.5}\cdot\sqrt3/6=\tfrac12e^{-1.5}$, the same.
:::

::: question
**Conditional averages of a mixture.** In \ref{ex-mix} ($\lambda=0.5$), let $E=\{J\ge2\}$. Compute $\mathbb E_{q_0}[g\mid E]$, $\mathbb E_{q_1}[g\mid E]$ and $\mathbb E_q[g\mid E]$. Is the last one $0.5$ times the first plus $0.5$ times the second?
---
Under $q_0$, $E$ holds $z_2,z_3,z_4$ with mass $0.6$, and $\mathbb E_{q_0}[g\,\mathbf 1_E]=0.2+0.6+0.3=1.1$, so $\mathbb E_{q_0}[g\mid E]=1.8333$. Under $q_1$, $E$ has mass $1$ and $\mathbb E_{q_1}[g\mid E]=2.25$. Under $q$, $q(E)=0.1+0.525+0.175=0.8$ and $\mathbb E_q[g\,\mathbf 1_E]=0.1+1.05+0.525=1.675$, so $\mathbb E_q[g\mid E]=2.0938$. The equal-weight average would be $2.0417$, which is wrong. The correct weights are $0.5\cdot0.6/0.8=0.375$ and $0.5\cdot1/0.8=0.625$, and $0.375\cdot1.8333+0.625\cdot2.25=2.0938$.
:::

### Where this is used {#uses}

- [[t3-turn]], Lemma `stage3_turn`: mixtures (\ref{eq-mixture-mean}) give $D_1=(1-\lambda)D_0-\lambda b$.
- [[t3-band]], Lemma `stage3_band`: conditioning (\ref{eq-conditional}) defines $q_{\rm tar}$ and $b$, and part (i) has the factor $\pi(\mathcal B)/(2w)$ times a band average. Part (ii) slices the band by cost level with \ref{thm-change}.
- [[t3-edge]], Theorem `stage3_edge`: coverage is the mass $\mu\{J\le h\}$; on each ray it is the radial CDF at $\bar\varsigma$; the density factor $f_J(h)=\langle f(\bar\varsigma)\bar\varsigma/(2h)\rangle$ comes from \ref{eq-ray-density}.
- [[t3-setting]] and [[t3-acceptance]]: the running example's start law is the isotropic Gaussian of \ref{rayleigh}, with a Rayleigh radius and a uniform direction.
- [[tool-polar]] and [[tool-integrals]] build on all of this.

## Card

### The idea {#idea}

A probability law is one unit of mass spread over the outcomes, and $\Pr(A)$ is the mass on $A$.

- Finite law: outcomes $t_i$ with weights $p_i$; $\Pr(A)=\sum_{t_i\in A}p_i$.
- Density $f$: $\Pr(a\le X\le b)=\int_a^bf$. CDF: $F(t)=\Pr(X\le t)$, and $f=F'$ where $f$ is continuous.
- Expectation: $\mathbb E[g]=\sum_ip_ig(t_i)$ or $\int gf$. It is linear, and $\mathbb E[\mathbf 1_E]=\Pr(E)$.
- Conditioning: $\mathbb E[g\mid E]=\mathbb E[g\,\mathbf 1_E]/\Pr(E)$, the average over the event.
- Mixture: $q=(1-\lambda)q_0+\lambda q_1$ mixes masses, CDFs, densities and averages with the same weights.
- Change of variables: if $\tau(\varsigma)$ is increasing, $f_\tau(\tau(\varsigma))=f_\varsigma(\varsigma)/\tau'(\varsigma)$.

### Worked numbers {#intuition}

- Isotropic Gaussian start in the plane with spread $\sigma$: the radius is Rayleigh, $F(\varsigma)=1-e^{-\varsigma^2/(2\sigma^2)}$ and $f(\varsigma)=(\varsigma/\sigma^2)e^{-\varsigma^2/(2\sigma^2)}$; the direction is uniform and independent of the radius. For $\sigma=1$, $F(1)=0.3935$; a seeded check gives $0.39655$ ($N=20\,000$, seed $1$).
- Along one ray, $\tau=\varsigma^2\hat J$ has density $f(\varsigma)/(2\varsigma\hat J)$; at $h$ it is $f(\bar\varsigma)\bar\varsigma/(2h)$, with $\bar\varsigma=\sqrt{h/\hat J}$. For a Gaussian start the cost on a ray is exponential with mean $2\sigma^2\hat J$.
- Four conditions with weights $0.4,0.2,0.3,0.1$ and gradients $0.5,1,2,3$, band $\{z_3,z_4\}$: $\mathbb E[g]=1.3$, $b=2.25$, and the $\lambda=0.5$ mixture has mean $1.775=0.5\cdot1.3+0.5\cdot2.25$.

### Assumptions {#assumptions}

- Conditioning needs $\Pr(E)>0$.
- The change of variables needs a differentiable map with $\tau'>0$ and a density that is continuous where it is used. Along a ray this means $\hat J>0$.
- Averages mix linearly with fixed weights. In Stage 3 the mixture weights are frozen at the parent gain, so the gradient of the mixed objective is the mixture of the gradients.

### Pitfalls {#pitfalls}

- A density is not a probability and can exceed $1$; only areas under it are probabilities.
- A mixture's conditional averages use the weights $(1-\lambda)q_0(E)/q(E)$ and $\lambda q_1(E)/q(E)$, not $1-\lambda$ and $\lambda$.
- On a finite law single outcomes carry mass, so $\Pr(X\le t)$ and $\Pr(X<t)$ differ at the outcomes; with a density they agree.
- $X$ in this lesson is a generic random number, not the start state $x$.

### Check yourself {#check}

::: question
A law has density $f(t)=2t$ on $[0,1]$ (and $0$ elsewhere). Find $F(t)$, $\Pr(X\le1/2)$ and $\mathbb E[X\mid X\le1/2]$.
---
$F(t)=t^2$ on $[0,1]$, so $\Pr(X\le1/2)=1/4$. Next, $\mathbb E[X\,\mathbf 1\{X\le1/2\}]=\int_0^{1/2}t\cdot2t\,dt=\tfrac23\cdot\tfrac18=\tfrac1{12}$, so $\mathbb E[X\mid X\le1/2]=\tfrac{1/12}{1/4}=\tfrac13$.
:::

### Where it is used {#uses}

[[t3-turn]] (mixtures), [[t3-band]] (conditioning, change of variables), [[t3-edge]] (radial CDFs, the density $f_J(h)$), [[tool-polar]], [[tool-integrals]].
