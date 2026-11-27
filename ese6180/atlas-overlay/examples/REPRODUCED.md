# Pinned examples: reproduction record

`examples/pinned.json` is the record of the search that chose E1 and E1c. Its `meta.engineSha256`
(`6cb32f088ae5dbdd6955da5d8f1f7acbaec904c539e940788c9cf9931f7311f8`) identifies the engine **that ran the search**, hashed
with the `PINNED` block blanked. It is kept as it is.

**Current engine** (`lab/coverage.js`, RL.coverage 1.0.0, after W1-E round 3 on 2026-11-24):

| Hash | Value |
|---|---|
| sha256 of the file | `6729873d05758043a96dd7e31a844b176436f80c7b986f734f33201d1dcdb00b` |

`tests/pinned.test.js` recomputes the 17 recorded quantities of each example at the final quadrature
(32 θ nodes × 128 directions, scan cap $100(\lVert K\rVert_F+1)$), to $10^{-9}$ relative:

- 13 of them against `pinned.json`;
- $s_{\max}$, $s_\star$, $\Xi_2$, $\Xi_3$ against the corrected values below.

It also checks that the old node-only admissibility check (`admissibility: "nodes"`) still reproduces `pinned.json`'s
four values bit for bit. It re-checks the required criteria with the corrected values, and both inequalities of
Theorem `stage3_radius` at five step lengths. To check again: `node --test ese6180/atlas-overlay/tests/pinned.test.js`.

## Correction, 2026-11-24 (W1-E round 3): admissibility on the continuous plant law

**What was wrong.** Admissibility, $s_{\max}\Lambda_i(\theta,\hat x)\le\tfrac12\hat J_\theta(\hat x)$, must hold for
**every** $\theta\in\Theta$ and every direction in the support. The engine checked it only at its quadrature nodes:
32 Gauss–Legendre θ nodes and 128 directions. For both examples it binds at the light end of the mass interval,
$\theta=\Theta$'s lower end, which is not a Gauss–Legendre node. So `pinned.json`'s $s_{\max}$ is admissible for the
32 × 128 quadrature law, but **not** for the continuous law. Its quadrature-error estimate ($\pm0.0037$, $\pm0.0035$)
was too small. Found by W4-R (`review/handoffs/W4-R.md`: 0.30855 and 0.058468 on a 201-plant × 512-direction law).

**The fix.** `constants()` now takes $s_{\max}$ as the minimum of two radii:

- the largest admissible radius at the quadrature nodes, so the theorem holds exactly for the discrete law the
  aggregates use;
- a dense check, kept separate from the quadrature: θ on a uniform grid that includes both ends of $\Theta$, and
  directions on a dense half circle.

The dense check works as follows:

- At each level, golden-section maximization in θ and in the direction angle refines the 6 worst rays.
- The level value is the running minimum over every ray evaluated, since each one bounds the radius from above.
- The grid is doubled until that value changes by at most $10^{-4}$ relative, and the last decrease is subtracted
  as a margin.

For both examples, two levels (65 × 128 and 129 × 256) agree and the margin is 0. The result is labelled
numerical. Binding ray:

- E1: $\theta=0.5$ (the lower end), direction angle 102.59°, arm 0.
- E1c: $\theta=0.25$ (the lower end), 105.38°, arm 0.

Every constant evaluated at $s_{\max}$ was recomputed: $T_i$, $\gamma_i$, $\Lambda_i$, $\Lambda^{\rm sq}_i$, $\Phi_i$,
$\mathcal T_i$, $\Xi_2$, $\Xi_3$, $s_\star$, and the structural and parent radii. The rates, $\chi_2$, $s_{\rm cert}$
and $s_{\rm end}$ do not depend on $s_{\max}$ and are unchanged.

**Selection.** E1 and E1c were chosen under the old $s_{\max}$. With the corrected values every required criterion
still holds; C4 gets easier, because $s_\star$ grows. The search was not rerun, so the ranking is the original one.

**Changed numbers** (old = `pinned.json`; ± is the `quadError` estimate):

| Quantity | E1 old | E1 new | E1c old | E1c new |
|---|---|---|---|---|
| $s_{\max}$ | 0.31352 | **0.30855** | 0.063166 | **0.058468** |
| $s_\star$ | 0.28467 | **0.28639** ± 2.4e-6 | 0.28118 | **0.28564** ± 1.1e-5 |
| guaranteed radius $\min(s_{\max},s_\star)$ | 0.28467 ($s_\star$) | **0.28639** ($s_\star$) | 0.063166 ($s_{\max}$) | **0.058468** ($s_{\max}$) |
| $\Xi_2$ | 0.050795 | 0.049889 | 0.28761 | 0.27307 |
| $\Xi_3$ | 0.097913 | 0.096501 | 2.1264 | 2.0587 |
| $(\dot c_1-\dot c_0)/\Xi_2$ | 0.21999 | 0.22398 | 0.6175 | 0.65039 |
| structural $s_\star(L)$ | 0.28466 | 0.28638 | 0.20334 | 0.20653 |
| parent joint radius | 0.28467 | 0.28639 | 0.063166 | 0.058468 |
| $s_\star/s_{\rm cert}$ | 0.3902 | 0.3926 | 0.4018 | 0.4082 |
| $s_\star/s_{\rm end}$ | 0.2921 | 0.2939 | 0.01228 | 0.01248 |
| guaranteed $/s_{\rm cert}$ | 0.3902 | 0.3926 | 0.0903 | 0.0836 |
| guaranteed $/s_{\rm end}$ | 0.2921 | 0.2939 | 0.00276 | 0.00255 |
| balanced $s_{\max}$ | 0.29195 | 0.29195 (unchanged) | 0.063166 | 0.058468 |

These are unchanged: $s_{\rm cert}$ (0.7296; 0.6997), $s_{\rm end}$ (0.9746; 22.90) and every rate, angle and band
quantity. E1c's $s_{\rm end}$ error estimate is now ±0.18, not ±0.012. That is quadrature sensitivity of a nearly
flat crossing; the scan now starts from the new $\min(s_{\max},s_\star)/64$.

## Earlier record (W1-E round 2, 2026-11-23)

Round 2 made the `intervals().loewner` tolerance relative to the cost scale and added the E5 builder
`examples.collinear`. With that engine (file sha256 `d4044216…`), all 34 pinned values were bit-identical to
`pinned.json`. Round 3 changes $s_{\max}$ and what depends on it, as described above.
