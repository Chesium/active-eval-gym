"""Independent implementation of the Stage 3 explicit-radius pipeline (Auditor B).

Written from the report's statements, not from the project scripts. Notation follows
05b_stage3_boundary_targeting.tex: steps are K + s * Dhat_i, a_i = -xhat' P1(Dhat_i) xhat,
k_i = xhat' P2(Dhat_i) xhat, T_i is the cubic-tail constant, and so on.

Arrays: plants are stacked on the leading axis. A: (P, n, n), B: (P, n, m), K: (m, n).
Directions are angles on [0, pi) in two dimensions (the integrands are pi-periodic).
"""

import numpy as np


def tr(x):
    return np.swapaxes(x, -1, -2)


def sym(x):
    return (x + tr(x)) / 2


def spectral_abs(v):
    """|V|: same eigenvectors, absolute eigenvalues."""
    w, u = np.linalg.eigh(sym(v))
    return (u * np.abs(w)[..., None, :]) @ tr(u)


def opnorm(x):
    return np.linalg.norm(x, ord=2, axis=(-2, -1))


# ---------------------------------------------------------------- cost matrices


def cost_matrix(A, B, K, Qc, Rc, H):
    """P_H(K, theta) = sum_{t<H} (G^t)' W G^t, from the definition (not the recursion)."""
    G = A - B @ K
    W = Qc + K.T @ Rc @ K
    M = np.broadcast_to(np.eye(G.shape[-1]), G.shape).copy()
    P = np.zeros_like(G)
    for _ in range(H):
        P = P + tr(M) @ W @ M
        M = G @ M
    return sym(P)


def t10(A, B, K, Qc, Rc, H, Delta):
    """Degree<=2 coefficients S_{H0}, S_{H1}, S_{H2}, remainder R_H, and the V_{j3}, V_{j4}."""
    G = A - B @ K
    E = -B @ Delta
    G1 = G + E
    W0 = Qc + K.T @ Rc @ K
    W1 = K.T @ Rc @ Delta
    W1 = W1 + W1.T
    W2 = Delta.T @ Rc @ Delta
    S0 = np.zeros_like(G)
    S1 = np.zeros_like(G)
    S2 = np.zeros_like(G)
    Rm = np.zeros_like(G)
    V3s, V4s = [], []
    for _ in range(H):
        V3 = tr(G) @ S2 @ E + tr(E) @ S2 @ G + tr(E) @ S1 @ E
        V4 = tr(E) @ S2 @ E
        V3s.append(V3)
        V4s.append(V4)
        Rm = tr(G1) @ Rm @ G1 + spectral_abs(V3) + spectral_abs(V4)
        S2n = W2 + tr(G) @ S2 @ G + tr(E) @ S1 @ G + tr(G) @ S1 @ E + tr(E) @ S0 @ E
        S1n = W1 + tr(G) @ S1 @ G + tr(E) @ S0 @ G + tr(G) @ S0 @ E
        S0n = W0 + tr(G) @ S0 @ G
        S0, S1, S2 = S0n, S1n, S2n
    return dict(S0=S0, S1=S1, S2=S2, R=sym(Rm), V3=np.stack(V3s), V4=np.stack(V4s))


def poly_coefficients(A, B, K, Qc, Rc, H, Delta):
    """All coefficients of t -> P_H(K + t Delta) by full polynomial arithmetic."""
    G = A - B @ K
    E = -B @ Delta
    W1 = K.T @ Rc @ Delta
    W = [Qc + K.T @ Rc @ K, W1 + W1.T, Delta.T @ Rc @ Delta]
    S = [np.zeros_like(G)]
    for _ in range(H):
        new = [np.zeros_like(G) for _ in range(len(S) + 2)]
        for k, Sk in enumerate(S):
            new[k] = new[k] + tr(G) @ Sk @ G
            new[k + 1] = new[k + 1] + tr(E) @ Sk @ G + tr(G) @ Sk @ E
            new[k + 2] = new[k + 2] + tr(E) @ Sk @ E
        for k in range(3):
            new[k] = new[k] + W[k]
        S = new
    return S


def tail_constant(A, B, K, Qc, Rc, H, Dhat, smax):
    """T_i(theta) = sum_j gamma^{2(H-1-j)} (||V_j3|| + smax ||V_j4||) for the unit move."""
    m = t10(A, B, K, Qc, Rc, H, Dhat)
    G = A - B @ K
    gamma = opnorm(G) + smax * opnorm(B @ Dhat)
    T = np.zeros(A.shape[0])
    for j in range(H):
        T = T + gamma ** (2 * (H - 1 - j)) * (opnorm(m["V3"][j]) + smax * opnorm(m["V4"][j]))
    return T, gamma


def gain_gradient_forms(A, B, K, Qc, Rc, H):
    """S1(E_ab) for every basis matrix E_ab, shape (m, n, P, n, n); x' S1(E_ab) x = d J / d K_ab."""
    mdim, ndim = K.shape
    out = np.zeros((mdim, ndim, A.shape[0], ndim, ndim))
    for a in range(mdim):
        for b in range(ndim):
            E = np.zeros_like(K)
            E[a, b] = 1.0
            out[a, b] = t10(A, B, K, Qc, Rc, H, E)["S1"]
    return out


def quad_form(M, X):
    """x' M x for M (P, n, n) and directions X (N, n) -> (P, N)."""
    return np.einsum("ki,pij,kj->pk", X, M, X)


# ---------------------------------------------------------------- Rayleigh radial law
# Radius density f(r) = (r / sig2) exp(-r^2 / (2 sig2)), CDF 1 - exp(-r^2 / (2 sig2)).
# With c = h / (2 sig2) and u = c / Q:  phi(Q) = F(sqrt(h/Q)) = 1 - exp(-u).


def phi(Q, c):
    Q = np.asarray(Q, dtype=float)
    out = np.ones(np.broadcast(Q, c).shape)
    Qb = np.broadcast_to(Q, out.shape)
    cb = np.broadcast_to(c, out.shape)
    pos = Qb > 0
    out[pos] = -np.expm1(-cb[pos] / Qb[pos])
    return out


def phi_derivs_closed(Q, c):
    """phi', phi'', phi''' of 1 - exp(-c/Q), written in u = c/Q."""
    u = c / Q
    e = np.exp(-u)
    d1 = -(u**2) / c * e
    d2 = u**3 * (2 - u) / c**2 * e
    d3 = -(u**4) * (u**2 - 6 * u + 6) / c**3 * e
    return d1, d2, d3


def rayleigh_f(r, sig2, order=0):
    e = np.exp(-(r**2) / (2 * sig2))
    if order == 0:
        return r / sig2 * e
    if order == 1:
        return (1 - r**2 / sig2) / sig2 * e
    if order == 2:
        return (-3 * r / sig2 + r**3 / sig2**2) / sig2 * e
    raise ValueError


def phi_derivs_report(Q, h, sig2):
    """The report's formulas, evaluated through f, f', f'' at R = sqrt(h/Q)."""
    R = np.sqrt(h / Q)
    f0, f1, f2 = (rayleigh_f(R, sig2, k) for k in range(3))
    d1 = -f0 * R**3 / (2 * h)
    d2 = R**5 * (R * f1 + 3 * f0) / (4 * h**2)
    d3 = -(R**7) * (R**2 * f2 + 9 * R * f1 + 15 * f0) / (8 * h**3)
    return d1, d2, d3


_G2_CRIT = np.array([3 - np.sqrt(3), 3 + np.sqrt(3)])  # roots of u^2 - 6u + 6
_G3_CRIT = np.sort(np.real(np.roots([1, -12, 36, -24])))  # roots of u^3 - 12u^2 + 36u - 24


def _g2(u):
    return u**3 * (2 - u) * np.exp(-u)


def _g3(u):
    return u**4 * (u**2 - 6 * u + 6) * np.exp(-u)


def sup_abs(g, crit, lo, hi):
    """Exact sup of |g| on [lo, hi] when g is smooth and its critical points are `crit`."""
    best = np.maximum(np.abs(g(lo)), np.abs(g(hi)))
    for p in crit:
        inside = (lo < p) & (p < hi)
        best = np.where(inside, np.maximum(best, np.abs(g(p))), best)
    return best


def Phi_exact(q, c, lo_frac=0.5, hi_frac=1.5):
    """Exact sup of |phi''| and |phi'''| over Q in [lo_frac q, hi_frac q] (Rayleigh radius)."""
    u_lo = c / (hi_frac * q)
    u_hi = c / (lo_frac * q)
    P2 = sup_abs(_g2, _G2_CRIT, u_lo, u_hi) / c**2
    P3 = sup_abs(_g3, _G3_CRIT, u_lo, u_hi) / c**3
    return P2, P3


def Phi_grid(q, h, sig2, npts=201, margin=1.01):
    """The scratch-check recipe: 201-point grid in R over the threshold annulus, times 1.01."""
    sbar = np.sqrt(h / q)
    t = np.linspace(0.0, 1.0, npts)
    R = (np.sqrt(2 / 3) + (np.sqrt(2) - np.sqrt(2 / 3)) * t)[:, None, None] * sbar[None]
    Q = h / R**2
    _, d2, d3 = phi_derivs_report(Q, h, sig2[None] if np.ndim(sig2) else sig2)
    return margin * np.abs(d2).max(axis=0), margin * np.abs(d3).max(axis=0)


# ---------------------------------------------------------------- family-level pipeline


class Family:
    """A family: plants with weights, a reference reset law (Rayleigh radius, direction law)."""

    def __init__(self, A, B, K, Qc, Rc, H, wtheta, angles, nu, sig2):
        self.A, self.B, self.K, self.Qc, self.Rc, self.H = A, B, K, Qc, Rc, H
        self.wtheta = wtheta  # (P,)  plant weights (or quadrature weights x density)
        self.angles = angles  # (N,)
        self.X = np.stack([np.cos(angles), np.sin(angles)], axis=1)
        self.nu = nu  # (P, N) direction weights, rows sum to 1
        self.sig2 = sig2  # (P, N) Rayleigh scale^2 given (theta, xhat)
        self.P0 = cost_matrix(A, B, K, Qc, Rc, H)
        self.q = quad_form(self.P0, self.X)

    def avg(self, X):
        return float(np.sum(self.wtheta[:, None] * self.nu * X))

    def c(self, h):
        return h / (2 * self.sig2)

    def coverage_at_gain(self, Kn, h):
        P = cost_matrix(self.A, self.B, Kn, self.Qc, self.Rc, self.H)
        return self.avg(phi(quad_form(P, self.X), self.c(h)))


def per_direction_constants(fam, h, Dhats, smax, phi_mode="exact"):
    """All per-(theta, xhat) constants of the 'Per-direction constants' paragraph."""
    X, q = fam.X, fam.q
    c = fam.c(h)
    ubar = c / q
    w = ubar**2 / c * np.exp(-ubar)  # -phi'(q)
    d1, d2q, _ = phi_derivs_closed(q, c)
    assert np.allclose(-d1, w)
    out = dict(q=q, c=c, w=w, phi2q=d2q)
    if phi_mode == "exact":
        P2, P3 = Phi_exact(q, c)
    else:
        P2, P3 = Phi_grid(q, h, fam.sig2)
    out["Phi2"], out["Phi3"] = P2, P3
    for i, Dh in enumerate(Dhats):
        m = t10(fam.A, fam.B, fam.K, fam.Qc, fam.Rc, fam.H, Dh)
        a = -quad_form(m["S1"], X)
        k = quad_form(m["S2"], X)
        T, gamma = tail_constant(fam.A, fam.B, fam.K, fam.Qc, fam.Rc, fam.H, Dh, smax)
        T = T[:, None] * np.ones_like(a)
        Lam = np.abs(a) + smax * np.abs(k) + smax**2 * T
        varpi = (np.abs(k) + smax * T) * (2 * np.abs(a) + smax * np.abs(k) + smax**2 * T)
        out[f"a{i}"], out[f"k{i}"], out[f"T{i}"] = a, k, T
        out[f"Lam{i}"], out[f"varpi{i}"] = Lam, varpi
    return out


def aggregates(fam, pc):
    A = fam.avg
    w = pc["w"]
    ag = {}
    for i in (0, 1):
        ag[f"cdot{i}"] = A(w * pc[f"a{i}"])
        ag[f"K{i}"] = A(w * pc[f"k{i}"])
        ag[f"T{i}"] = A(w * pc[f"T{i}"])
        ag[f"Phi{i}"] = A(pc["Phi2"] * pc[f"Lam{i}"] ** 2)
    return ag


def radius_constants(fam, pc, smax):
    ag = aggregates(fam, pc)
    A = fam.avg
    Xi2 = ag["K1"] - ag["K0"] + smax * (ag["T0"] + ag["T1"]) + 0.5 * (ag["Phi0"] + ag["Phi1"])
    chi2 = ag["K1"] - ag["K0"] - 0.5 * A(pc["phi2q"] * (pc["a1"] ** 2 - pc["a0"] ** 2))
    Xi3 = (
        ag["T0"]
        + ag["T1"]
        + 0.5 * A(np.abs(pc["phi2q"]) * (pc["varpi0"] + pc["varpi1"]))
        + A(pc["Phi3"] * (pc["Lam0"] ** 3 + pc["Lam1"] ** 3)) / 6
    )
    chi2_par = ag["K1"] - 0.5 * A(pc["phi2q"] * pc["a1"] ** 2)
    Xi3_par = ag["T1"] + 0.5 * A(np.abs(pc["phi2q"]) * pc["varpi1"]) + A(pc["Phi3"] * pc["Lam1"] ** 3) / 6
    ag.update(Xi2=Xi2, chi2=chi2, Xi3=Xi3, chi2_par=chi2_par, Xi3_par=Xi3_par)
    return ag


def s_star(dc, chi2, Xi3):
    """Positive root of Xi3 s^2 + chi2 s - dc = 0 (dc > 0); +inf when Xi3 = 0 and chi2 <= 0."""
    if dc <= 0:
        return 0.0
    den = chi2 + np.sqrt(chi2**2 + 4 * Xi3 * dc)
    return np.inf if den <= 0 else 2 * dc / den


def admissible_smax(fam, Dhats, X_dense=None, fam_dense=None, factor=0.98):
    """Largest s with s * Lambda_i(s) <= q/2 everywhere (bisection), times a safety factor.

    s appears inside T_i and gamma_i, but s * Lambda_i(s) is increasing in s, so bisection is valid.
    """
    fams = [fam] + ([fam_dense] if fam_dense is not None else [])
    data = []
    for f in fams:
        rows = []
        for Dh in Dhats:
            m = t10(f.A, f.B, f.K, f.Qc, f.Rc, f.H, Dh)
            a = -quad_form(m["S1"], f.X)
            k = quad_form(m["S2"], f.X)
            rows.append((a, k, Dh))
        data.append((f, rows))

    def excess(s):
        worst = -np.inf
        for f, rows in data:
            for a, k, Dh in rows:
                T, _ = tail_constant(f.A, f.B, f.K, f.Qc, f.Rc, f.H, Dh, s)
                Lam = np.abs(a) + s * np.abs(k) + s**2 * T[:, None]
                worst = max(worst, float(np.max(s * Lam - f.q / 2)))
        return worst

    hi = 1e-3
    while excess(hi) <= 0 and hi < 1e6:
        hi *= 2
    lo = 0.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if excess(mid) <= 0:
            lo = mid
        else:
            hi = mid
    return factor * lo


def step_quantities(fam, h, Dhats, s):
    """Unit-reset bounds Q_i^+, Q_i^-, the true Q_i, for both arms at step length s."""
    out = {}
    for i, Dh in enumerate(Dhats):
        m = t10(fam.A, fam.B, fam.K, fam.Qc, fam.Rc, fam.H, s * Dh)
        base = fam.q + quad_form(m["S1"] + m["S2"], fam.X)
        d = quad_form(m["R"], fam.X)
        out[f"Qp{i}"] = base + d
        out[f"Qm{i}"] = base - d
        out[f"d{i}"] = d
        out[f"Rnorm{i}"] = opnorm(m["R"])
        Pt = cost_matrix(fam.A, fam.B, fam.K + s * Dh, fam.Qc, fam.Rc, fam.H)
        out[f"Qt{i}"] = quad_form(Pt, fam.X)
    return out
