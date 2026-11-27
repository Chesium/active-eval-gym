"""Check 6: Corollary stage3_rate (i) and (ii).

Seeds: 20261128 (abstract instances), 20261129 (end-to-end families and training grids).

Part A, abstract: random gbar_h, b, D_0 in R^{m x n}, lambda in (0,1), f_J > 0.
  (i)  cdot_1 - cdot_0 >= f_J ||turn|| (M_lam - eps_B), equality when gbar_h - b = eps * unit turn.
  (ii) with c = <gbar_h, D_0> > 0 and eps_B < ||gbar_h||, every lambda above
       lambda* = c / (c + ||gbar_h|| (||gbar_h|| - eps_B)) gives cdot_1 > 0 > cdot_0;
       the threshold is attained in the worst case b = gbar_h - eps_B gbar_h/||gbar_h||.
Part B, end-to-end: the ISO reference law of check 2 (continuous theta, Gaussian resets) and a
  finite training grid drawn from a different law (so eps_B > 0). The true one-sided rates
  d/ds C_J(K + s Dhat_i) at s = 0 are central finite differences of the quadrature coverage.
"""

import numpy as np

from a_common import (
    beta33_on_pm1,
    fro,
    gain_grad_from_dP,
    gauss_legendre,
    inner,
    quad_form,
    random_affine_family,
    unit_vector_grid,
)


def rates(gbar, b, D0, lam, fJ):
    D1 = (1 - lam) * D0 - lam * b
    Dh0, Dh1 = D0 / fro(D0), D1 / fro(D1)
    turn = Dh1 - Dh0
    M = (fro(D1) + (1 - lam) * fro(D0)) / (2 * lam) * fro(turn)
    eps = fro(b - gbar)
    c0 = fJ * inner(gbar, -Dh0)
    c1 = fJ * inner(gbar, -Dh1)
    return c0, c1, M, eps, turn, D1


def part_a():
    rng = np.random.default_rng(20261128)
    worst_slack = np.inf
    n_ii, viol_ii, tight = 0, 0, []
    for _ in range(20000):
        m, n = rng.integers(1, 4), rng.integers(1, 4)
        gbar = rng.normal(size=(m, n))
        b = gbar + rng.normal(size=(m, n)) * rng.uniform(0, 1.5)
        D0 = rng.normal(size=(m, n)) * rng.uniform(0.2, 3)
        lam = rng.uniform(0.01, 0.99)
        fJ = rng.uniform(0.01, 2)
        c0, c1, M, eps, turn, D1 = rates(gbar, b, D0, lam, fJ)
        slack = (c1 - c0) - fJ * fro(turn) * (M - eps)
        worst_slack = min(worst_slack, slack / max(1.0, abs(c1 - c0)))
        # (ii)
        c = inner(gbar, D0)
        if c > 0 and eps < fro(gbar):
            lam_star = c / (c + fro(gbar) * (fro(gbar) - eps))
            for L in np.linspace(lam_star, 1, 12)[1:-1]:
                n_ii += 1
                c0L, c1L, *_ = rates(gbar, b, D0, L, fJ)
                if not (c1L > 0 > c0L):
                    viol_ii += 1
            # worst-case b with the same eps: the threshold is attained
            bw = gbar - eps * gbar / fro(gbar)
            _, c1s, *_ = rates(gbar, bw, D0, lam_star * (1 - 1e-9) if lam_star < 1 else 0.5, fJ)
            _, c1p, *_ = rates(gbar, bw, D0, min(lam_star * (1 + 1e-6), 0.999999), fJ)
            tight.append((c1s <= 1e-12, c1p > 0))
    tight = np.array(tight)
    print("Part A (abstract, seed 20261128, 20000 instances)")
    print("  (i)  min normalized slack of the inequality = %.2e (>= -1e-15 means it holds)" % worst_slack)
    # equality case
    rng2 = np.random.default_rng(1)
    errs = []
    for _ in range(200):
        gbar, D0 = rng2.normal(size=(2, 3)), rng2.normal(size=(2, 3))
        bt = rng2.normal(size=(2, 3))
        lam, fJ, eps = 0.4, 0.7, 0.3
        _, _, _, _, turn, _ = rates(gbar, bt, D0, lam, fJ)
        b = gbar - eps * turn / fro(turn)  # then gbar - b = eps * unit turn ... but turn depends on b
        # iterate to a fixed point so that gbar - b is aligned with the turn of b itself
        for _ in range(200):
            _, _, _, _, turn, _ = rates(gbar, b, D0, lam, fJ)
            b = gbar - eps * turn / fro(turn)
        c0, c1, M, e, turn, _ = rates(gbar, b, D0, lam, fJ)
        errs.append(abs((c1 - c0) - fJ * fro(turn) * (M - e)))
    print("       equality case gbar_h - b = eps_B * unit turn: max |gap| = %.2e" % max(errs))
    print("  (ii) %d (instance, lambda > lambda*) pairs: violations of cdot_1 > 0 > cdot_0 = %d" % (n_ii, viol_ii))
    print("       worst-case b: cdot_1 <= 0 just below lambda* in %d/%d, > 0 just above in %d/%d"
          % (tight[:, 0].sum(), len(tight), tight[:, 1].sum(), len(tight)))


def part_b():
    rng = np.random.default_rng(20261129)
    th, wt = gauss_legendre(96)
    wt = wt * beta33_on_pm1(th)
    NA = 512
    _, X = unit_vector_grid(NA)
    W = wt[:, None] / NA
    sig = (1.0 + 0.2 * th)[:, None]

    def coverage(fam, K, h):
        q = np.einsum("ai,tij,aj->ta", X, fam.model(th, K=K)["P"], X)
        return np.sum(W * (1 - np.exp(-h / q / (2 * sig**2))))

    print("Part B (end-to-end, seed 20261129): reference = ISO law, training = finite grid from N(0, 1.5^2 I), uniform theta")
    print("  %-3s %-9s %-9s %-9s %-9s %-11s %-11s %-11s %-11s %-6s" % ("#", "f_J(h)", "M_lam", "eps_B", "||turn||", "cdot1-cdot0", "lower bnd", "FD err c0", "FD err c1", "(ii)?"))
    for i in range(10):
        fam = random_affine_family(rng)
        mod = fam.model(th)
        q = np.einsum("ai,tij,aj->ta", X, mod["P"], X)
        ghat = gain_grad_from_dP([d[:, None] for d in mod["dP"]], X[None], fam.m, fam.n)
        lo, hi = 1e-3, 1e3
        for _ in range(200):
            mid = np.sqrt(lo * hi)
            lo, hi = (mid, hi) if np.sum(W * (1 - np.exp(-mid / q / (2 * sig**2)))) < 0.5 else (lo, mid)
        h = np.sqrt(lo * hi)
        s = np.sqrt(h / q)
        f = s / sig**2 * np.exp(-(s**2) / (2 * sig**2))
        fJ = np.sum(W * f * s / (2 * h))
        gbar = np.einsum("ta,taij->ij", W * f * s**3 / (2 * h), ghat) / fJ
        # finite training grid
        N = 400
        tk = rng.uniform(-1, 1, size=N)
        xk = rng.normal(size=(N, 2)) * 1.5
        mk = fam.model(tk)
        Jk = quad_form(mk["P"], xk)
        gk = gain_grad_from_dP(mk["dP"], xk, fam.m, fam.n)
        qb = np.full(N, 1.0 / N)
        band = np.abs(Jk - h) <= 0.1 * h
        if band.sum() < 3:
            continue
        b = np.einsum("k,kij->ij", qb * band, gk) / qb[band].sum()
        D0 = -np.einsum("k,kij->ij", qb, gk)
        lam = 0.5
        c0, c1, M, eps, turn, D1 = rates(gbar, b, D0, lam, fJ)
        fd = []
        for D, cf in ((D0, c0), (D1, c1)):
            Dh = D / fro(D)
            dlt = 1e-5
            fdv = (coverage(fam, fam.K + dlt * Dh, h) - coverage(fam, fam.K - dlt * Dh, h)) / (2 * dlt)
            fd.append(abs(fdv - cf) / max(abs(cf), 1e-12))
        lower = fJ * fro(turn) * (M - eps)
        assert c1 - c0 >= lower - 1e-12
        cc = inner(gbar, D0)
        tag = "c>0" if cc > 0 else "c<=0"
        print("  %-3d %-9.3e %-9.3e %-9.3e %-9.3e %-+11.3e %-+11.3e %-11.1e %-11.1e %-6s" % (i, fJ, M, eps, fro(turn), c1 - c0, lower, fd[0], fd[1], tag))
    print("  FD err: relative error of f_J <gbar_h, -Dhat_i> against central differences of C_J along Dhat_i.")


if __name__ == "__main__":
    part_a()
    part_b()
