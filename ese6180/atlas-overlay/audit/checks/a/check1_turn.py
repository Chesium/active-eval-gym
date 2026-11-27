"""Check 1: Lemma stage3_turn, the M_lambda gloss, and lambda-monotonicity.

Seed 20261123. Random finite training grids with random per-condition gradients g_z
(matrices in R^{m x n}); the identities are algebraic, so the gradients need not come
from a plant.

Checks:
  (a) D_1 = (1 - lam) D_0 - lam b, with D_i = -E_{q_i}[g_z] computed from the laws.
  (b) abar_1 - abar_0 = M_lam * ||Dhat_1 - Dhat_0||  (report, line 78).
  (c) sign of the gloss on line 71-72: <b, e> versus M_lam, e = unit turn direction.
  (d) q_lam( . | band) == q_tar (needed for the monotonicity argument).
  (e) lambda -> abar(lambda) nondecreasing on a fine grid, including a constructed case
      where D_lambda passes through 0.
  (f) q_and_a_2 claim: M_lam -> ||b_perp|| as lam -> 0 (context only).
"""

import numpy as np

from a_common import fro, inner

rng = np.random.default_rng(20261123)
TRIALS = 2000
worst = {"mix": 0.0, "turn": 0.0, "cond": 0.0}
gloss_signs = []
mono_viol = 0
mono_min_step = np.inf

for trial in range(TRIALS):
    m, n = rng.integers(1, 4), rng.integers(1, 4)
    N = int(rng.integers(5, 40))
    g = rng.normal(size=(N, m, n)) * rng.uniform(0.1, 3.0)
    q_base = rng.uniform(0.05, 1.0, size=N)
    q_base /= q_base.sum()
    band = rng.random(N) < 0.4
    if not band.any():
        band[0] = True
    q_tar = np.where(band, q_base, 0.0)
    q_tar /= q_tar.sum()
    lam = rng.uniform(0.02, 0.98)
    q = (1 - lam) * q_base + lam * q_tar

    b = np.einsum("z,zij->ij", q_tar, g)
    D0 = -np.einsum("z,zij->ij", q_base, g)
    D1 = -np.einsum("z,zij->ij", q, g)
    worst["mix"] = max(worst["mix"], fro(D1 - ((1 - lam) * D0 - lam * b)))

    n0, n1 = fro(D0), fro(D1)
    if min(n0, n1) < 1e-9:
        continue
    Dh0, Dh1 = D0 / n0, D1 / n1
    turn = Dh1 - Dh0
    tn = fro(turn)
    # band rates abar_i = E_{q_tar}[ -<g_z, Dhat_i> ]
    abar0 = -np.einsum("z,z->", q_tar, np.einsum("zij,ij->z", g, Dh0))
    abar1 = -np.einsum("z,z->", q_tar, np.einsum("zij,ij->z", g, Dh1))
    M = (n1 + (1 - lam) * n0) / (2 * lam) * tn
    worst["turn"] = max(worst["turn"], abs((abar1 - abar0) - M * tn) / max(1, abs(M * tn)))

    if tn > 1e-6:
        e = turn / tn
        gloss_signs.append((inner(b, e), M))

    # (d) conditioning the mixture on the band returns q_tar
    q_cond = np.where(band, q, 0.0)
    q_cond /= q_cond.sum()
    worst["cond"] = max(worst["cond"], np.abs(q_cond - q_tar).max())

    # (e) monotonicity of abar(lambda)
    lams = np.linspace(0.0, 0.999, 400)
    rates = []
    for L in lams:
        DL = (1 - L) * D0 - L * b
        nl = fro(DL)
        rates.append(np.nan if nl < 1e-12 else -inner(b, DL / nl))
    rates = np.array(rates)
    ok = ~np.isnan(rates)
    steps = np.diff(rates[ok])
    mono_min_step = min(mono_min_step, steps.min())
    mono_viol += int((steps < -1e-12).sum())

gloss = np.array(gloss_signs)
print("Check 1: Lemma stage3_turn (seed 20261123, %d random grids)" % TRIALS)
print("  (a) max ||D1 - ((1-lam)D0 - lam b)||_F             = %.2e" % worst["mix"])
print("  (b) max rel. error of abar1-abar0 = M_lam ||turn||  = %.2e" % worst["turn"])
print("  (c) gloss: <b, unit turn> + M_lam  max |.|          = %.2e" % np.abs(gloss[:, 0] + gloss[:, 1]).max())
print("      gloss: <b, unit turn> - M_lam  min |.|          = %.2e" % np.abs(gloss[:, 0] - gloss[:, 1]).min())
print("      => <b, unit turn> = -M_lam in all %d cases (report's sentence has the wrong sign)" % len(gloss))
print("  (d) max |q_lam(.|band) - q_tar|                     = %.2e" % worst["cond"])
print("  (e) monotonicity of abar(lambda): violations = %d, min consecutive step = %.2e" % (mono_viol, mono_min_step))

# (e') constructed case: D_0 a negative multiple of -b, so D_lambda passes through 0.
b = np.array([[1.0, 2.0]])
D0 = 0.7 * b  # background descent points *along* +b, i.e. away from the band descent -b
lam_star = 0.7 / 1.7
for L in [0.0, 0.2, lam_star - 1e-3, lam_star + 1e-3, 0.6, 0.9]:
    DL = (1 - L) * D0 - L * b
    print("      lambda=%.4f  ||D_lam||=%.4f  abar=%+.4f" % (L, fro(DL), -inner(b, DL / fro(DL))))
print("      (abar jumps from -||b|| to +||b|| = %.4f at lambda*=%.4f; D_lambda* = 0, rate undefined)" % (fro(b), lam_star))

# (f) q_and_a_2 limit M_lam -> ||b_perp|| as lam -> 0
rng2 = np.random.default_rng(7)
errs = []
for _ in range(200):
    m0 = rng2.normal(size=(2, 3))
    bb = rng2.normal(size=(2, 3))
    D0 = -m0
    u0 = m0 / fro(m0)
    bperp = bb - inner(bb, u0) * u0
    lam = 1e-6
    D1 = (1 - lam) * D0 - lam * bb
    tn = fro(D1 / fro(D1) - D0 / fro(D0))
    M = (fro(D1) + (1 - lam) * fro(D0)) / (2 * lam) * tn
    errs.append(abs(M - fro(bperp)) / fro(bperp))
print("  (f) max rel |M_lam - ||b_perp|||  at lam=1e-6, 200 cases = %.2e" % max(errs))
