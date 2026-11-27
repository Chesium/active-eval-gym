# How much of the one-step targeting effect can we certify?

**18 November 2026.** The original first-order bound recognized 33 of 265 first-round updates in which boundary targeting beat both uniform training and the starting controller. That gives it limited value as an empirical predictor. The [turn toward the band](2026-11-18-t3-boundary-targeting.md) is still an exact identity. Its explanation is most useful when paired with a guarantee for **net coverage**, which allows targeting to lose some conditions while gaining others.

A **joint win** below means strict improvement over both uniform and the common parent on the fixed reference grid. Every comparison uses the same two training proposals as the original study. The theoretical lower bound uses the old model and the two proposed moves. Saved endpoint trajectories supply the observed answers only for checking it.

## What the stronger hypothesis rules out

Among the 265 joint wins, **197** lost at least one reference condition that uniform or the parent accepted. Of these, **108** lost a parent success. Every one of the **83 mirrored-family joint wins** lost a condition accepted by at least one comparator. Any guarantee demanding complete retention of both acceptance sets is structurally incapable of describing those outcomes. The three-plant construction remains a way to explain how a turn causes a crossing. For the family study, gains minus losses is the appropriate quantity.

We also gave the original all-condition test perfect endpoint information. Use the exact observed movement for its screening radius, require target cost at most uniform cost on every potentially changing condition, and check its retention and strict-crossing requirements. Only **7 of 265** joint wins pass, versus 0 with the original bounds and 3 with the quadratic intervals below. This is an empirical ceiling for that particular test. Every valid cost interval contains the endpoint, so its maximum possible distance from the old cost is at least the observed distance. Its screen must therefore check at least the same conditions. On the disjoint indices the corresponding ceiling is 6 of 238. This isolates a weak hypothesis even after removing approximation error.

The second limitation is numerical. The old proof approximates cost by a straight line and assigns every unit reset on the same plant the worst error in any direction. A reset near the threshold can have much smaller error. The curvature on that particular reset can also bend its cost consistently upward or downward.

## A certificate for the net gain

For each reference condition $z$ and proposed gain change $\Delta_i$, compute an interval $[L_{iz},U_{iz}]$ for its endpoint cost. Arm 0 is uniform and arm 1 is targeted. With threshold $h$ and reference measure $\mu$, set
$$
T=\mu\{U_1\le h\},\qquad B=\mu\{L_0\le h\}.
$$
The target succeeds on at least mass $T$, and the background succeeds on at most mass $B$. Thus **$T>\max(B,C(K))$ suffices for a joint win**. The lower bound on the advantage over uniform is $T-B$. The improvement here comes from getting sharper, signed intervals into this same mass theorem.

For finite-horizon linear-quadratic cost, let $G=A-B_\theta K$, $E=-B_\theta\Delta$, and $G_t=G+tE$ for one plant and one proposed move. Let
$$
S_0(t)=0,\qquad
S_{j+1}(t)=Q+(K+t\Delta)^\top R(K+t\Delta)+G_t^\top S_j(t)G_t .
$$
Write $S_{jk}$ for the coefficient of $t^k$ at the old controller. Keep only $S_{j0},S_{j1},S_{j2}$ by multiplying the displayed recurrence through degree two. Given reset $x$, the cost prediction is the old cost plus $x^\top S_{H1}x+x^\top S_{H2}x$. The last term is half the directional second derivative and retains its sign.

**Remainder guarantee.** Define $D_0=0$ and
$$
V_{j3}=G^\top S_{j2}E+E^\top S_{j2}G+E^\top S_{j1}E,\qquad
V_{j4}=E^\top S_{j2}E,
$$
$$
D_{j+1}=G_1^\top D_jG_1+|V_{j3}|+|V_{j4}|.
$$
For a symmetric matrix $V$, $|V|$ replaces its eigenvalues by their absolute values in the same eigenbasis. Then $x^\top D_Hx$ bounds the **absolute** prediction error for every reset. To prove it, subtract the degree-two prediction from $S_j(1)$ and call the error $Z_j$. Polynomial multiplication gives $Z_{j+1}=G_1^\top Z_jG_1+V_{j3}+V_{j4}$. Since $-|V|\preceq V\preceq|V|$ and congruence preserves the matrix order, induction gives $-D_j\preceq Z_j\preceq D_j$. This gives both endpoint intervals before scoring the updated controllers. At fixed horizon the remainder is $O(\|\Delta\|^3)$. The calculation propagates a fixed number of matrices per stage and can be more expensive than direct evaluation when the plants are known. Its scientific use is to quantify how much the old slope and curvature explain.

## What changed on the archived families

The Figure 1(c) column uses all eligible first rounds with the figure's fixed certificate and `erm_first` selector, indices 0–199 per family type. The second column uses all eligible families at indices 200–399 per type in the earlier family archive. These are disjoint plant draws from the same generators and master seed. The second archive uses its own fixed `model_grid` certificate and capacity step. Both are retrospective checks. The same inequalities, numerical padding, band rule, horizon and evaluation grid were used in both. [Crossed-study design](../../docs/linear-crossed-study.md) · [Family-study design](../../docs/linear-family-study.md)

| First-round comparison | Figure 1(c) | Disjoint plant indices |
|---|---:|---:|
| Families with a shared certificate / families examined | 667 / 800 | 664 / 800 |
| Observed target wins over uniform / ties / uniform wins | 303 / 259 / 105 | 284 / 238 / 142 |
| Observed joint wins | 265 | 238 |
| Original plant-wide first-order bound recognizes | 33 / 265 (12.5%) | 35 / 238 (14.7%) |
| Reset-specific first-order bound recognizes | 62 / 265 (23.4%) | 59 / 238 (24.8%) |
| Signed quadratic prediction with bounded remainder recognizes | **182 / 265 (68.7%)** | **160 / 238 (67.2%)** |
| Joint wins robust from the linear prediction through the endpoint cost | 109 / 265 (41.1%) | 94 / 238 (39.5%) |

The reset-specific first-order comparison uses $\sum_{k\ge2}|x^\top S_{Hk}x|$ for that reset's error in place of $\|x\|^2\sum_{k\ge2}\|S_{Hk}\|_2$. An additional check bounded the difference between the two arms on the same reset using coefficient differences. It yielded one more certified head-to-head target win in Figure 1(c) and added zero joint wins in either archive. Using the sign of curvature and bounding the higher-order error produced the larger improvement.

The last row addresses a different scientific question. Take the smallest interval containing both the linear cost prediction and the quadratic model's entire endpoint interval. Run the mass test with these wider intervals. A pass proves that the relative and absolute coverage gains survive **any interpolation between the linear prediction and the true endpoint cost**, independently for each condition and arm. This lets us attribute a favorable ordering to the first-order prediction at the proposed steps in 109 of the original cases. The interpolation is in cost values at the proposed displacements. It makes no assertion about intermediate gain values in a line search.

| Figure 1(c) family | Observed joint wins | Recognized, original | Recognized, quadratic |
|---|---:|---:|---:|
| Same-shape | 31 | 0 | 3 |
| General | 71 | 13 | 56 |
| Rotated actuator | 80 | 12 | 51 |
| Mirrored | 83 | 8 | 72 |

The quadratic calculation also certifies strict head-to-head wins for targeting in 214 of 303 and for uniform in 22 of 105. Many small differences still fall inside the uncertainty intervals, especially on same-shape plants, where the original mean target advantage was only 0.057 percentage points. All strict verdicts agreed with the measured costs. The matrix inequalities are exact-arithmetic results. The archive counts use float64 with outward cost padding of $10^{-10}\max(1,|L|,|U|)$ and a direct check of every cost enclosure against saved trajectories.

## Did the direction matter, or did targeting just move farther?

For each pair of nonzero moves, keep the two original directions and give both the smaller of their two Frobenius lengths. Shortening along a safe ray preserves the margin and radius tests. The diagnostic separately rechecks Armijo for each frozen training objective at that length, then evaluates the two known cost polynomials on the original reference grid. All 657 nonzero pairs in Figure 1(c) and all 664 in the disjoint set passed Armijo. The other 10 original pairs have a zero move and remain in the main counts. No matched endpoint cost was within $10^{-10}\max(1,h)$ of the threshold.

Of the **265 original joint wins, 252 remained joint wins at equal length**. On the disjoint indices, 228 of 238 remained. Across *all* 657 comparable Figure 1(c) pairs at equal length there were 312 target wins, 259 ties and 86 uniform wins; 271 target wins also beat the parent. These figures answer different questions: the first counts persistence of the original wins, while the second includes wins introduced by matching. This isolates the effect of the chosen directions at one common feasible budget. The families still include cases where the uniform direction is better.

## A way to state the final result

For one update on a known family, the evaluator can propose both moves, compute the cost bounds, and choose targeting only when its lower coverage bound beats the parent's coverage and uniform's upper bound. Otherwise it can take the uniform proposal. On the fixed reference grid this rule does at least as well as uniform for each family and strictly better whenever it selects targeting. The theorem follows directly from the mass bound; it does not require all boundary conditions to favor the same direction.

On Figure 1(c), selecting this way yields a mean **lower bound of 1.085 percentage points** above always using uniform across all 667 families. The realized mean advantage was **1.282 points**. Always targeting had a similar mean advantage of 1.277 points in this archive, including 105 losses to uniform. The selection rule's contribution is the per-family guarantee. On the disjoint indices the corresponding lower bound and realized mean advantage over uniform were 1.075 and 1.264 points. Neither one-step claim extends to later controllers or PPO.

The audit checks both study archives with the same code. The original study's seeds, target laws, thresholds, line searches and saved outcomes are retained throughout. [Reproducible diagnostic](../../scripts/t3_targeting_certificate_audit.py)

```sh
uv run python scripts/t3_targeting_certificate_audit.py
uv run python scripts/t3_targeting_certificate_audit.py --disjoint
```
