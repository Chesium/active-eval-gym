"""Check 5: Theorem stage3_edge, edge form against ray form, scalar theta (p = 1).

Seeds: 20261127 (random families), 31 (restrictiveness census).

Law: mu = pi(theta) rho_theta(x) dtheta dx on [-1,1] x R^2, with pi = Beta(3,3) on [-1,1]
(pass 1, vanishes at +-1) or pi = uniform (pass 2, positive on the boundary of Theta);
rho_theta = N(0, sigma_theta^2 I), sigma_theta = 1 + 0.2 theta.
So lambda_X = Lebesgue on R^2 and p(theta, x) = pi(theta) rho_theta(x) is continuous on Theta.
QUADPACK IntegrationWarnings (from the 1/sqrt endpoint singularities) are filtered from the
saved output; the agreement columns are the evidence that they are harmless.

Edge points are counted on the open interval (-1,1), as in the notes' Proposition E.

EDGE is computed literally from the right side of (eq:stage3_edge): for each start
x = s * xhat, find every edge parameter theta* in (-1,1) with J(theta*, x) = h by root finding,
weight g p / |d_theta J| there, and integrate over s (adaptive QUADPACK with the integrable
1/sqrt singularities at critical values placed at interval ends) and over the angle
(trapezoid, using xhat -> -xhat symmetry). Polynomial (Chebyshev) representations in theta
are exact because A, B are affine in theta, so P_H is a polynomial of degree 2(H-1).
RAY is the first display of Theorem stage3_edge.

Families:
  MONO   : A = c(theta) A0, B = c(theta) B0, c = 1 + 0.3 theta. Then G = c G0 and
           d_theta P_H > 0 (Loewner), so [Edge regular]'s gradient condition holds.
  RANDOM : random affine families. We record whether [Edge regular] holds, i.e. whether
           d_theta q_theta(xhat) != 0 for every interior theta and every direction.
Census: fraction of 200 random affine families in which [Edge regular] can hold at all
(d_theta P_H(K, theta) definite for all theta in [-1, 1]).
"""

import numpy as np
from numpy.polynomial import chebyshev as Ch
from scipy.integrate import quad
from scipy.optimize import brentq

from a_common import (
    AffineFamily,
    beta33_on_pm1,
    gain_grad_from_dP,
    gauss_legendre,
    random_affine_family,
)

N_ALPHA_HALF = 96  # directions on [0, pi); q is even in xhat
CHEB_DEG = 24
PI = beta33_on_pm1  # parameter density; switched to uniform in a second pass


def uniform_on_pm1(theta):
    return 0.5 * np.ones_like(np.asarray(theta, dtype=float))


def sigma(th):
    return 1.0 + 0.2 * th


def ray_form(fam, h, nth=128, nal=512):
    th, wt = gauss_legendre(nth)
    wt = wt * PI(th)
    al = 2 * np.pi * np.arange(nal) / nal
    X = np.stack([np.cos(al), np.sin(al)], -1)
    mod = fam.model(th)
    q = np.einsum("ai,tij,aj->ta", X, mod["P"], X)
    ghat = gain_grad_from_dP([d[:, None] for d in mod["dP"]], X[None], fam.m, fam.n).reshape(nth, nal, -1)
    sig = sigma(th)[:, None]
    s = np.sqrt(h / q)
    f = s / sig**2 * np.exp(-(s**2) / (2 * sig**2))
    W = wt[:, None] / nal
    fJ = np.sum(W * f * s / (2 * h))
    fg = np.einsum("ta,tak->k", W * f * s**3 / (2 * h), ghat)
    return fJ, fg


def direction_polys(fam, xhat):
    nodes = np.cos(np.pi * (np.arange(60) + 0.5) / 60)
    mod = fam.model(nodes)
    q = np.einsum("i,tij,j->t", xhat, mod["P"], xhat)
    gh = np.stack([np.einsum("i,tij,j->t", xhat, d, xhat) for d in mod["dP"]], -1)
    cq = Ch.chebfit(nodes, q, CHEB_DEG)
    cg = [Ch.chebfit(nodes, gh[:, k], CHEB_DEG) for k in range(gh.shape[1])]
    resid = np.max(np.abs(Ch.chebval(nodes, cq) - q)) / np.max(np.abs(q))
    return cq, cg, resid


def edge_inner(fam, h, xhat):
    """int_0^inf s ds sum_{theta*} ghat(theta*) pi rho / |d_theta q|  (g = s^2 ghat, d_theta J = s^2 d_theta q)."""
    cq, cg, resid = direction_polys(fam, xhat)
    dq = Ch.chebder(cq)
    crit = [r.real for r in Ch.chebroots(dq) if abs(r.imag) < 1e-12 and -1 < r.real < 1]
    brk = np.array(sorted([-1.0] + crit + [1.0]))
    total = np.zeros(1 + len(cg))
    has_crit = len(crit) > 0
    for a, b in zip(brk[:-1], brk[1:]):
        qa, qb = Ch.chebval(a, cq), Ch.chebval(b, cq)
        if abs(qa - qb) < 1e-14:
            continue
        lo, hi = min(qa, qb), max(qa, qb)
        s_lo, s_hi = np.sqrt(h / hi), np.sqrt(h / lo)

        def theta_star(s):
            target = h / s**2
            return brentq(lambda t: Ch.chebval(t, cq) - target, a, b, xtol=1e-15, rtol=1e-15, maxiter=200)

        def integrand(s, k):
            t = theta_star(s)
            sg = sigma(t)
            rho = np.exp(-(s**2) / (2 * sg**2)) / (2 * np.pi * sg**2)
            weight = s * PI(t) * rho / abs(Ch.chebval(t, dq))
            # k = 0: f_J, i.e. g replaced by 1 (not ghat by 1): g = s^2 ghat, so divide by s^2
            return weight / s**2 if k == 0 else weight * Ch.chebval(t, cg[k - 1])

        for k in range(len(total)):
            val, err = quad(integrand, s_lo, s_hi, args=(k,), limit=400, epsabs=1e-12, epsrel=1e-10)
            total[k] += val
    return total, has_crit, resid


def edge_form(fam, h):
    al = np.pi * np.arange(N_ALPHA_HALF) / N_ALPHA_HALF
    acc = 0.0
    ncrit = 0
    worst_resid = 0.0
    for a in al:
        xhat = np.array([np.cos(a), np.sin(a)])
        tot, hc, resid = edge_inner(fam, h, xhat)
        acc = acc + tot
        ncrit += hc
        worst_resid = max(worst_resid, resid)
    acc = acc * (2 * np.pi / N_ALPHA_HALF)  # full circle = 2 x half circle, d alpha = pi/N
    return acc[0], acc[1:], ncrit / N_ALPHA_HALF, worst_resid


def median_h(fam):
    th, wt = gauss_legendre(96)
    wt = wt * PI(th)
    al = 2 * np.pi * np.arange(256) / 256
    X = np.stack([np.cos(al), np.sin(al)], -1)
    q = np.einsum("ai,tij,aj->ta", X, fam.model(th)["P"], X)
    sig = sigma(th)[:, None]
    lo, hi = 1e-3, 1e3
    for _ in range(200):
        mid = np.sqrt(lo * hi)
        C = np.sum(wt[:, None] / 256 * (1 - np.exp(-mid / q / (2 * sig**2))))
        lo, hi = (mid, hi) if C < 0.5 else (lo, mid)
    return np.sqrt(lo * hi)


def edge_regular_holds(fam, nth=401):
    th = np.linspace(-1, 1, nth)
    dP = fam.model(th, want_theta=True)["dP_theta"]
    ev = np.linalg.eigvalsh(dP)
    return bool(np.all(ev > 0) or np.all(ev < 0))


def mono_family(rng):
    fam0 = random_affine_family(rng)
    A0, B0 = fam0.A0, fam0.B0
    return AffineFamily(A0, 0.3 * A0, B0, 0.3 * B0, fam0.K, fam0.Q, fam0.R, fam0.H)


def per_direction(fam, h, xhat, nth=400):
    """Ray-form contribution of one direction: int pi(theta) rho_theta(sbar xhat) sbar^{n-1} sbar^3 ghat/(2h) dtheta."""
    th, wt = gauss_legendre(nth)
    mod = fam.model(th)
    q = np.einsum("i,tij,j->t", xhat, mod["P"], xhat)
    gh = np.stack([np.einsum("i,tij,j->t", xhat, d, xhat) for d in mod["dP"]], -1)
    sb = np.sqrt(h / q)
    sg = sigma(th)
    rho = np.exp(-(sb**2) / (2 * sg**2)) / (2 * np.pi * sg**2)
    base = wt * PI(th) * rho * sb  # polar Jacobian s^{n-1}, n = 2
    return np.concatenate([[np.sum(base * sb / (2 * h))], np.einsum("t,tk->k", base * sb**3 / (2 * h), gh)])


def main():
    global PI
    for pi_name, pi_fn in (("Beta(3,3), vanishes on the boundary", beta33_on_pm1), ("uniform, positive on the boundary", uniform_on_pm1)):
        PI = pi_fn
        run(pi_name)
    # Per-direction identity (covers lambda_X = direction grid x Lebesgue radius): 12 directions
    PI = beta33_on_pm1
    rng3 = np.random.default_rng(20261127)
    fams = [mono_family(rng3), mono_family(rng3)] + [random_affine_family(rng3) for _ in range(4)]
    worst, ncrit = 0.0, 0
    for fam in (fams[0], fams[2], fams[3]):
        h = median_h(fam)
        for a in np.linspace(0, np.pi, 12, endpoint=False) + 0.05:
            xh = np.array([np.cos(a), np.sin(a)])
            e, hc, _ = edge_inner(fam, h, xh)
            r = per_direction(fam, h, xh)
            worst = max(worst, np.max(np.abs(e - r)) / np.max(np.abs(r)))
            ncrit += hc
    print("  per-direction identity, 36 directions (%d with interior critical points): max rel diff %.1e" % (ncrit, worst))

    rng2 = np.random.default_rng(31)
    count = sum(edge_regular_holds(random_affine_family(rng2)) for _ in range(200))
    print("  census: [Edge regular] gradient condition possible in %d of 200 random affine families" % count)
    print("  (with uniform directions it requires d_theta P_H(K,theta) definite for every theta)")


def run(pi_name):
    rng = np.random.default_rng(20261127)
    print("Check 5: edge form vs ray form, scalar theta, Lebesgue resets; parameter density %s" % pi_name)
    print("  %-7s %-3s %-8s %-6s %-14s %-11s %-12s %-12s" % ("family", "#", "h", "EdgeReg", "dirs w/ crit", "f_J(h)", "relerr f_J", "relerr fJ*gbar"))
    fams = [("MONO", mono_family(rng)) for _ in range(2)] + [("RANDOM", random_affine_family(rng)) for _ in range(4)]
    for i, (name, fam) in enumerate(fams):
        h = median_h(fam)
        fJ_r, fg_r = ray_form(fam, h)
        fJ_e, fg_e, crit_frac, resid = edge_form(fam, h)
        er = edge_regular_holds(fam)
        print("  %-7s %-3d %-8.4f %-6s  %-14.2f %-11.4e %-12.2e %-12.2e   (cheb resid %.1e)"
              % (name, i, h, er, crit_frac, fJ_r, abs(fJ_e - fJ_r) / fJ_r,
                 np.linalg.norm(fg_e - fg_r) / np.linalg.norm(fg_r), resid))


if __name__ == "__main__":
    main()
