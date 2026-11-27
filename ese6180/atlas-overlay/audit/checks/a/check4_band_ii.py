"""Check 4: Lemma stage3_band (ii), the level-average claim, with q_base = mu continuous.

Seeds: 20261126 (families), 4242 (Monte Carlo). Reference law ISO of check 2: scalar
theta ~ Beta(3,3) on [-1,1], x ~ N(0, sigma_theta^2 I) with sigma_theta = 1 + 0.2 theta.
Here the band is the continuous set B = {z in Omega : |J - h| <= w}, not a grid subset.

Three computations of the band mean b = E_mu[g | B]:
  RAY  : exact radial integral along each ray (closed form for the Rayleigh radius),
         Gauss-Legendre in theta, trapezoid in angle.
  LEVEL: the lemma's formula  int f_J(tau) gbar_tau dtau / int f_J(tau) dtau,
         with f_J(tau) gbar_tau = <f(s_tau) s_tau^3 ghat / (2 tau)>, s_tau = sqrt(tau/q).
  MC   : 4e6 Monte Carlo draws from mu (independent of both slicings), with standard errors.
Then ||b - gbar_h|| is compared with sup_{|tau-h|<=w} ||gbar_tau - gbar_h||.
"""

import numpy as np

from a_common import (
    beta33_on_pm1,
    gain_grad_from_dP,
    gauss_legendre,
    quad_form,
    random_affine_family,
    unit_vector_grid,
)

N_THETA, N_ALPHA = 96, 512


def ray_setup(fam):
    th, wt = gauss_legendre(N_THETA)
    W = (wt * beta33_on_pm1(th))[:, None] * np.full((1, N_ALPHA), 1.0 / N_ALPHA)
    _, X = unit_vector_grid(N_ALPHA)
    mod = fam.model(th)
    q = np.einsum("ai,tij,aj->ta", X, mod["P"], X)
    ghat = gain_grad_from_dP([d[:, None] for d in mod["dP"]], X[None], fam.m, fam.n)
    sig = (1.0 + 0.2 * th)[:, None]
    return W, q, ghat, sig


def level_density(setup, tau):
    W, q, ghat, sig = setup
    s = np.sqrt(tau / q)
    f = s / sig**2 * np.exp(-(s**2) / (2 * sig**2))
    fJ = np.sum(W * f * s / (2 * tau))
    fg = np.einsum("ta,taij->ij", W * f * s**3 / (2 * tau), ghat)
    return fJ, fg


def band_mean_ray(setup, h, w):
    W, q, ghat, sig = setup
    um = (h - w) / q / (2 * sig**2)
    up = (h + w) / q / (2 * sig**2)
    mass = np.sum(W * (np.exp(-um) - np.exp(-up)))
    # int s^2 f(s) ds over [s-, s+] = 2 sig^2 [ (1+u-) e^{-u-} - (1+u+) e^{-u+} ];  g = s^2 ghat
    rad = 2 * sig**2 * ((1 + um) * np.exp(-um) - (1 + up) * np.exp(-up))
    gb = np.einsum("ta,taij->ij", W * rad, ghat)
    return mass, gb / mass


def band_mean_level(setup, h, w, nodes=64):
    tau, wt = gauss_legendre(nodes, h - w, h + w)
    mass, acc = 0.0, 0.0
    for t, a in zip(tau, wt):
        fJ, fg = level_density(setup, t)
        mass += a * fJ
        acc = acc + a * fg
    return mass, acc / mass


def band_mean_mc(fam, h, ws, N, rng, chunk=1_000_000):
    sums = {w: [0, 0.0, 0.0] for w in ws}  # count, sum g, sum g^2
    for start in range(0, N, chunk):
        k = min(chunk, N - start)
        th = 2 * rng.beta(3, 3, size=k) - 1
        x = rng.normal(size=(k, 2)) * (1.0 + 0.2 * th)[:, None]
        mod = fam.model(th)
        J = quad_form(mod["P"], x)
        g = gain_grad_from_dP(mod["dP"], x, fam.m, fam.n)
        for w in ws:
            sel = np.abs(J - h) <= w
            sums[w][0] += sel.sum()
            sums[w][1] = sums[w][1] + g[sel].sum(axis=0)
            sums[w][2] = sums[w][2] + (g[sel] ** 2).sum(axis=0)
    out = {}
    for w in ws:
        c, s1, s2 = sums[w]
        mean = s1 / c
        se = np.sqrt((s2 / c - mean**2) / c)
        out[w] = (c / N, mean, se)
    return out


def main():
    rng = np.random.default_rng(20261126)
    rng_mc = np.random.default_rng(4242)
    print("Check 4: Lemma stage3_band(ii) with q_base = mu (continuous band)")
    for i in range(3):
        fam = random_affine_family(rng)
        setup = ray_setup(fam)
        # threshold at the mu-median cost
        W, q, ghat, sig = setup
        lo, hi = 1e-3, 1e3
        for _ in range(200):
            mid = np.sqrt(lo * hi)
            C = np.sum(W * (1 - np.exp(-mid / q / (2 * sig**2))))
            lo, hi = (mid, hi) if C < 0.5 else (lo, mid)
        h = np.sqrt(lo * hi)
        fJh, fgh = level_density(setup, h)
        gbar_h = fgh / fJh
        ratios = [0.3, 0.1, 0.03, 0.01]
        ws = [r * h for r in ratios]
        mc = band_mean_mc(fam, h, ws, 4_000_000, rng_mc)
        print("  family %d: h = %.4f, f_J(h) = %.4e, ||gbar_h|| = %.4e" % (i, h, fJh, np.linalg.norm(gbar_h)))
        print("    %-5s %-10s %-10s %-11s %-11s %-9s %-12s %-12s" % ("w/h", "mu(B)", "mu(B) MC", "RAY-LEVEL", "MC z max", "", "||b-gbar_h||", "sup bound"))
        for r, w in zip(ratios, ws):
            mR, bR = band_mean_ray(setup, h, w)
            mL, bL = band_mean_level(setup, h, w)
            pm, bM, se = mc[w]
            z = np.max(np.abs((bM - bR) / se))
            taus = np.linspace(h - w, h + w, 201)
            sup = max(np.linalg.norm(level_density(setup, t)[1] / level_density(setup, t)[0] - gbar_h) for t in taus)
            print("    %-5.2f %-10.5f %-10.5f %-11.2e %-11.2f %-9s %-12.3e %-12.3e"
                  % (r, mR, pm, np.linalg.norm(bR - bL) / np.linalg.norm(bR), z, "", np.linalg.norm(bR - gbar_h), sup))
    print("  RAY-LEVEL: relative difference of the two slicings (should be quadrature-level).")
    print("  MC z max: largest |MC - RAY| / s.e. over the matrix entries (O(1) expected).")


if __name__ == "__main__":
    main()
