"""Check 2: Theorem stage3_edge, ray form, against central finite differences.

Seed 20261124 (families) and 99 (Monte Carlo sanity check). n = 2 states, m = 1 input,
H = 6, scalar theta in [-1, 1] integrated by Gauss-Legendre quadrature; directions by
the periodic trapezoid rule (spectrally accurate for these smooth periodic integrands).

Reset laws (all satisfy Definition stage3_domain):
  ISO  : x ~ N(0, sigma_theta^2 I), sigma_theta = 1 + 0.2 theta. Direction uniform,
         radius Rayleigh f(s) = s/sig^2 exp(-s^2 / 2 sig^2). mu_Theta = Beta(3,3) on [-1,1].
  GRID : 7 fixed directions with theta-dependent weights nu_theta(k) ~ exp(c_k + d_k theta),
         log-normal radius with theta- and direction-dependent location.
         mu_Theta = 0.6 Beta(3,3) + atoms 0.25 at -0.3 and 0.15 at 0.55 (mixed law).
  ANISO: x ~ N(0, Sigma_theta) with theta-dependent anisotropic Sigma; the direction law is
         the angular central Gaussian and the radius given the direction is Rayleigh with
         scale a^{-1/2}, a = xhat^T Sigma^{-1} xhat.

For each: C_J(K) = <F(sbar)>, grad formula -<f(sbar) sbar^3 ghat / (2h)>,
f_J(h) = <f(sbar) sbar / (2h)>, compared with central differences in K and in h.
"""

import numpy as np
from scipy.special import ndtr

from a_common import (
    beta33_on_pm1,
    gauss_legendre,
    gain_grad_from_dP,
    quad_form,
    random_affine_family,
    unit_vector_grid,
    basis,
)

N_THETA, N_ALPHA = 96, 512


class Law:
    """theta nodes/weights, directions/weights per theta, radial pdf/cdf per (theta, dir)."""


def iso_law():
    L = Law()
    th, wt = gauss_legendre(N_THETA)
    L.theta, L.wtheta = th, wt * beta33_on_pm1(th)
    al, X = unit_vector_grid(N_ALPHA)
    L.X = X
    L.wdir = np.full((len(th), N_ALPHA), 1.0 / N_ALPHA)
    sig = (1.0 + 0.2 * th)[:, None] * np.ones((1, N_ALPHA))
    L.pdf = lambda s: s / sig**2 * np.exp(-(s**2) / (2 * sig**2))
    L.cdf = lambda s: 1.0 - np.exp(-(s**2) / (2 * sig**2))
    return L


def grid_law(rng):
    L = Law()
    th_c, wt_c = gauss_legendre(N_THETA)
    th = np.concatenate([th_c, [-0.3, 0.55]])
    wt = np.concatenate([0.6 * wt_c * beta33_on_pm1(th_c), [0.25, 0.15]])
    L.theta, L.wtheta = th, wt
    k = 7
    al = np.sort(rng.uniform(0, 2 * np.pi, size=k))
    L.X = np.stack([np.cos(al), np.sin(al)], axis=-1)
    c, d = rng.normal(size=k), rng.normal(size=k)
    logits = c[None, :] + d[None, :] * th[:, None]
    wdir = np.exp(logits)
    L.wdir = wdir / wdir.sum(axis=1, keepdims=True)
    loc = 0.1 * rng.normal(size=k)[None, :] + 0.2 * th[:, None] * np.cos(np.arange(k))[None, :]
    s_ln = 0.35
    L.pdf = lambda s: np.exp(-((np.log(s) - loc) ** 2) / (2 * s_ln**2)) / (s * s_ln * np.sqrt(2 * np.pi))
    L.cdf = lambda s: ndtr((np.log(s) - loc) / s_ln)
    return L


def aniso_law():
    L = Law()
    th, wt = gauss_legendre(N_THETA)
    L.theta, L.wtheta = th, wt * beta33_on_pm1(th)
    al, X = unit_vector_grid(N_ALPHA)
    L.X = X
    # Sigma_theta = R(phi) diag(s1^2, s2^2) R(phi)^T, theta-dependent
    phi = 0.4 + 0.5 * th
    s1, s2 = 1.3 + 0.2 * th, 0.6 - 0.1 * th
    c, s = np.cos(phi), np.sin(phi)
    Rm = np.stack([np.stack([c, -s], -1), np.stack([s, c], -1)], -2)
    Sig = Rm @ (np.stack([s1**2, s2**2], -1)[..., None] * np.eye(2)) @ np.swapaxes(Rm, -1, -2)
    Sinv = np.linalg.inv(Sig)
    a = np.einsum("ai,tij,aj->ta", X, Sinv, X)
    detS = np.linalg.det(Sig)
    dens_dir = 1.0 / (2 * np.pi * np.sqrt(detS)[:, None] * a)  # density in angle
    L.wdir = dens_dir * (2 * np.pi / N_ALPHA)
    L.pdf = lambda r: a * r * np.exp(-a * r**2 / 2)
    L.cdf = lambda r: 1.0 - np.exp(-a * r**2 / 2)
    return L


def coverage_and_formula(fam, L, h, K=None, Q=None, want_formula=True):
    mod = fam.model(L.theta, K=K, Q=Q)
    P = mod["P"]  # (T, n, n)
    q = np.einsum("ai,tij,aj->ta", L.X, P, L.X)  # (T, A)
    sbar = np.sqrt(h / q)
    W = L.wtheta[:, None] * L.wdir
    C = np.sum(W * L.cdf(sbar))
    if not want_formula:
        return C
    ghat = gain_grad_from_dP([d[:, None] for d in mod["dP"]], L.X[None], fam.m, fam.n)  # (T,A,m,n)
    f = L.pdf(sbar)
    grad = -np.einsum("ta,taij->ij", W * f * sbar**3 / (2 * h), ghat)
    fJ = np.sum(W * f * sbar / (2 * h))
    return C, grad, fJ


def median_threshold(fam, L):
    lo, hi = 1e-3, 1e3
    for _ in range(200):
        mid = np.sqrt(lo * hi)
        if coverage_and_formula(fam, L, mid, want_formula=False) < 0.5:
            lo = mid
        else:
            hi = mid
    return np.sqrt(lo * hi)


def fd_check(fam, L, h, delta=1e-5):
    C, grad, fJ = coverage_and_formula(fam, L, h)
    fd = np.zeros_like(grad)
    for E in basis(fam.m, fam.n):
        cp = coverage_and_formula(fam, L, h, K=fam.K + delta * E, want_formula=False)
        cm = coverage_and_formula(fam, L, h, K=fam.K - delta * E, want_formula=False)
        fd += (cp - cm) / (2 * delta) * E
    dh = 1e-5 * h
    fJ_fd = (
        coverage_and_formula(fam, L, h + dh, want_formula=False)
        - coverage_and_formula(fam, L, h - dh, want_formula=False)
    ) / (2 * dh)
    rel_g = np.linalg.norm(fd - grad) / np.linalg.norm(grad)
    rel_f = abs(fJ_fd - fJ) / fJ
    return C, grad, fJ, rel_g, rel_f


def mc_coverage_iso(fam, h, N, rng):
    """Monte Carlo of C_J under the ISO law (independent of the polar formula)."""
    u = rng.beta(3, 3, size=N)
    th = 2 * u - 1
    sig = 1.0 + 0.2 * th
    x = rng.normal(size=(N, 2)) * sig[:, None]
    A, B = fam.mats(th)
    G = A - B @ fam.K
    Wm = fam.Q + fam.K.T @ fam.R @ fam.K
    S = np.zeros((N, 2, 2))
    for _ in range(fam.H):
        S = Wm + np.swapaxes(G, -1, -2) @ S @ G
    J = quad_form(S, x)
    hit = J <= h
    return hit.mean(), hit.std() / np.sqrt(N)


def main():
    global N_THETA, N_ALPHA
    rng = np.random.default_rng(20261124)
    print("Check 2: ray form of Theorem stage3_edge vs central finite differences")
    print("  quadrature: %d Gauss-Legendre nodes in theta, %d trapezoid nodes in angle" % (N_THETA, N_ALPHA))
    print("  %-6s %-3s %8s %8s %10s %12s %12s" % ("law", "fam", "h", "C_J(K)", "f_J(h)", "relerr grad", "relerr f_J"))
    worst_g, worst_f = 0.0, 0.0
    for i in range(8):
        fam = random_affine_family(rng)
        for name, L in (("ISO", iso_law()), ("GRID", grid_law(rng)), ("ANISO", aniso_law())):
            h = median_threshold(fam, L)
            C, grad, fJ, rg, rf = fd_check(fam, L, h)
            worst_g, worst_f = max(worst_g, rg), max(worst_f, rf)
            print("  %-6s %-3d %8.4f %8.4f %10.4e %12.2e %12.2e" % (name, i, h, C, fJ, rg, rf))
            if i == 0 and name == "ISO":
                rngmc = np.random.default_rng(99)
                Cmc, se = mc_coverage_iso(fam, h, 2_000_000, rngmc)
                print("         MC sanity (2e6 samples, seed 99): C_MC=%.5f +- %.5f vs quadrature %.5f  (z=%.2f)"
                      % (Cmc, se, C, (Cmc - C) / se))
    print("  worst relative error: gradient %.2e, f_J %.2e" % (worst_g, worst_f))

    # Threshold-radius derivative grad_K sbar = -sbar^3 ghat / (2h) at one (theta, xhat)
    fam = random_affine_family(np.random.default_rng(5))
    th = np.array([0.3])
    xh = np.array([0.6, 0.8])
    h = 2.0
    mod = fam.model(th)
    q = quad_form(mod["P"][0], xh)
    ghat = gain_grad_from_dP([d[0] for d in mod["dP"]], xh, fam.m, fam.n)
    sbar = np.sqrt(h / q)
    formula = -(sbar**3) * ghat / (2 * h)
    fd = np.zeros_like(formula)
    for E in basis(fam.m, fam.n):
        sp = np.sqrt(h / quad_form(fam.model(th, K=fam.K + 1e-6 * E)["P"][0], xh))
        sm = np.sqrt(h / quad_form(fam.model(th, K=fam.K - 1e-6 * E)["P"][0], xh))
        fd += (sp - sm) / 2e-6 * E
    print("  grad_K sbar = -sbar^3 ghat/(2h): rel err %.2e" % (np.linalg.norm(fd - formula) / np.linalg.norm(formula)))

    # Quadrature (integration) error: the FD comparison above shares one quadrature, so it
    # tests the derivative formula, not the integration. Refine the rules and compare.
    fam = random_affine_family(np.random.default_rng(20261124))
    for name, make in (("ISO", lambda: iso_law()), ("GRID", lambda: grid_law(np.random.default_rng(123))), ("ANISO", lambda: aniso_law())):
        N_THETA, N_ALPHA = 96, 512
        L0 = make()
        h = median_threshold(fam, L0)
        C0, g0, f0 = coverage_and_formula(fam, L0, h)
        N_THETA, N_ALPHA = 160, 1024
        C1, g1, f1 = coverage_and_formula(fam, make(), h)
        print("  quadrature refinement (96,512)->(160,1024), %-5s: |dC|=%.1e  rel dgrad=%.1e  rel df_J=%.1e"
              % (name, abs(C1 - C0), np.linalg.norm(g1 - g0) / np.linalg.norm(g0), abs(f1 - f0) / f0))


if __name__ == "__main__":
    main()
