"""B4. A rigorous s_star for Rayleigh radii, in interval arithmetic (mpmath.iv).

Every input of s_star is enclosed with outward rounding:
  * S_H0, S_H1(Dhat_i), S_H2(Dhat_i), V_j3, V_j4: polynomial recursions on exact binary inputs;
  * operator norms of 2x2 matrices: closed form  ||M||_2^2 = lambda_max(M M');
  * w, phi''(q): closed forms in u = c/q (c = h / (2 sigma^2));
  * Phi2, Phi3: exact suprema over Q in [q/2, 3q/2], from the endpoints and the critical points
    u = 3 +- sqrt(3) (for phi'') and u = 4 + 4 cos(pi/9 - 2 pi k/3), k = 0, 1, 2 (for phi''');
  * the direction average: a finite direction law is an exact finite sum; uniform directions are
    enclosed cell by cell (each integrand is enclosed over its whole angular cell).
Admissibility s_max Lambda_i <= q/2 is also verified in intervals (on every direction or cell).
Then s_star_lo = s_star(dc_lo, chi2_hi, Xi3_hi), since s_star increases in dc and decreases in
chi2 and Xi3. Families are the first ones of b3's 'grid' and 'iso' streams (same seeds).
Writes out/b4_rigorous_sstar.json.
"""

import json
import sys
from pathlib import Path

import mpmath as mp
import numpy as np
from mpmath import iv

import b3_radius_theorem as B3
import stage3_lib as L

OUT = Path(__file__).with_name("out")
iv.prec = 80
ZERO = iv.mpf(0)


def I(x):
    return iv.mpf(float(x))


def mat(x):
    x = np.atleast_2d(np.asarray(x, dtype=float))
    return [[I(v) for v in row] for row in x]


def mm(X, Y):
    return [[sum((X[i][k] * Y[k][j] for k in range(len(Y))), ZERO) for j in range(len(Y[0]))]
            for i in range(len(X))]


def tp(X):
    return [list(r) for r in zip(*X)]


def add(*Xs):
    return [[sum((X[i][j] for X in Xs), ZERO) for j in range(len(Xs[0][0]))] for i in range(len(Xs[0]))]


def neg(X):
    return [[-v for v in r] for r in X]


def sc(s, X):
    return [[s * v for v in r] for r in X]


def zeros(n):
    return [[ZERO for _ in range(n)] for _ in range(n)]


def isqrt(x):
    """sqrt of an interval that is mathematically nonnegative (clip rounding below 0)."""
    lo = max(x.a, mp.mpf(0))
    return iv.sqrt(iv.mpf([lo, x.b]))


def norm2_sym(V):
    a, d = V[0][0], V[1][1]
    b = (V[0][1] + V[1][0]) / 2
    return abs(a + d) / 2 + isqrt(((a - d) / 2) ** 2 + b**2)


def norm2_gen(G):
    a, b = G[0]
    c, d = G[1]
    p, r, s = a**2 + b**2, c**2 + d**2, a * c + b * d
    return isqrt((p + r) / 2 + isqrt(((p - r) / 2) ** 2 + s**2))


def t10_iv(A, B, K, Qc, Rc, H, D):
    G = add(A, neg(mm(B, K)))
    E = neg(mm(B, D))
    W0 = add(Qc, mm(tp(K), mm(Rc, K)))
    w1 = mm(tp(K), mm(Rc, D))
    W1 = add(w1, tp(w1))
    W2 = mm(tp(D), mm(Rc, D))
    S0, S1, S2 = zeros(2), zeros(2), zeros(2)
    V3s, V4s = [], []
    Gt, Et = tp(G), tp(E)
    for _ in range(H):
        V3s.append(add(mm(Gt, mm(S2, E)), mm(Et, mm(S2, G)), mm(Et, mm(S1, E))))
        V4s.append(mm(Et, mm(S2, E)))
        S0, S1, S2 = (
            add(W0, mm(Gt, mm(S0, G))),
            add(W1, mm(Gt, mm(S1, G)), mm(Et, mm(S0, G)), mm(Gt, mm(S0, E))),
            add(W2, mm(Gt, mm(S2, G)), mm(Et, mm(S1, G)), mm(Gt, mm(S1, E)), mm(Et, mm(S0, E))),
        )
    return G, S0, S1, S2, V3s, V4s


def qform(M, c2, s2):
    """x' M x with x = (cos al, sin al), written with c2 = cos 2al, s2 = sin 2al."""
    m12 = (M[0][1] + M[1][0]) / 2
    return (M[0][0] + M[1][1]) / 2 + (M[0][0] - M[1][1]) / 2 * c2 + m12 * s2


SQ3 = iv.sqrt(iv.mpf(3))
G2_CRIT = [3 - SQ3, 3 + SQ3]
G3_CRIT = [4 + 4 * iv.cos(iv.pi / 9 - 2 * iv.pi * k / 3) for k in range(3)]


def g2(u):
    return u**3 * (2 - u) * iv.exp(-u)


def g3(u):
    return u**4 * (u**2 - 6 * u + 6) * iv.exp(-u)


def sup_abs_iv(g, crit, u_lo, u_hi):
    """Upper bound on sup |g| over [u_lo, u_hi] when the endpoints are intervals."""
    best = max(abs(g(u_lo)).b, abs(g(u_hi)).b)
    for p in crit:
        if p.b > u_lo.a and p.a < u_hi.b:
            best = max(best, abs(g(p)).b)
    return iv.mpf([0, best])



class Jet:
    """Second-order jet (f, f', f'') with interval components, for d/d(alpha)."""

    def __init__(self, v, d1=ZERO, d2=ZERO):
        self.v, self.d1, self.d2 = v, d1, d2

    @staticmethod
    def lift(x):
        return x if isinstance(x, Jet) else Jet(x)

    def __add__(self, o):
        o = Jet.lift(o)
        return Jet(self.v + o.v, self.d1 + o.d1, self.d2 + o.d2)

    __radd__ = __add__

    def __neg__(self):
        return Jet(-self.v, -self.d1, -self.d2)

    def __sub__(self, o):
        return self + (-Jet.lift(o))

    def __rsub__(self, o):
        return Jet.lift(o) - self

    def __mul__(self, o):
        o = Jet.lift(o)
        return Jet(self.v * o.v, self.d1 * o.v + self.v * o.d1,
                   self.d2 * o.v + 2 * self.d1 * o.d1 + self.v * o.d2)

    __rmul__ = __mul__

    def recip(self):
        v = self.v
        return Jet(1 / v, -self.d1 / v**2, 2 * self.d1**2 / v**3 - self.d2 / v**2)

    def __truediv__(self, o):
        return self * Jet.lift(o).recip()


def jexp(f):
    e = iv.exp(f.v)
    return Jet(e, e * f.d1, e * (f.d2 + f.d1**2))


def qform_jet(M, al):
    """x' M x along x = (cos al, sin al) as a jet in al."""
    m12 = (M[0][1] + M[1][0]) / 2
    m0, m1 = (M[0][0] + M[1][1]) / 2, (M[0][0] - M[1][1]) / 2
    c2, s2 = iv.cos(2 * al), iv.sin(2 * al)
    return Jet(m0 + m1 * c2 + m12 * s2, -2 * m1 * s2 + 2 * m12 * c2, -4 * m1 * c2 - 4 * m12 * s2)


def signed_integrands(S0, arms, c, al):
    """Jets of the dc and chi2 integrands (smooth in al: no absolute values)."""
    q = qform_jet(S0, al)
    u = q.recip() * c
    e = jexp(-u)
    w = u * u * e / c
    ph2 = u * u * u * (2 - u) * e / c**2
    a = [-qform_jet(S1, al) for (_, S1, _, _) in arms]
    k = [qform_jet(S2, al) for (_, _, S2, _) in arms]
    dc = w * (a[1] - a[0])
    chi = w * (k[1] - k[0]) - ph2 * (a[1] * a[1] - a[0] * a[0]) / 2
    return dc, chi


def midpoint_enclosure(S0, arms, c, lo, hi):
    """Enclosure of (1/pi) * integral over [lo, hi] of the dc and chi2 integrands.

    Midpoint rule plus the rigorous error bound h^3/24 * sup|f''| over the cell.
    """
    mid = I((lo + hi) / 2)
    cell = iv.mpf([lo, hi])
    hw = iv.mpf(hi) - iv.mpf(lo)
    fm = signed_integrands(S0, arms, c, mid)
    fc = signed_integrands(S0, arms, c, cell)
    out = []
    for jm, jc in zip(fm, fc):
        bound = max(abs(jc.d2.a), abs(jc.d2.b))
        err = hw**3 / 24 * iv.mpf([-bound, bound])
        out.append((hw * jm.v + err) / iv.pi)
    return out


def rigorous(fam, h, Dhats, smax, cells, midpoint=True):
    """Interval enclosures of dc, chi2, Xi3 and a rigorous admissibility check."""
    sm = I(smax)
    hI = I(h)
    K, Qc, Rc = mat(fam.K), mat(fam.Qc), mat(fam.Rc)
    tot = {k: ZERO for k in ("dc", "chi2", "Xi3", "Xi2")}
    adm_ok = True
    adm_worst = -mp.inf
    for p in range(fam.A.shape[0]):
        A, B = mat(fam.A[p]), mat(fam.B[p])
        arms = []
        for Dh in Dhats:
            D = mat(Dh)
            G, S0, S1, S2, V3s, V4s = t10_iv(A, B, K, Qc, Rc, fam.H, D)
            gam = norm2_gen(G) + sm * isqrt(sum((v[0] ** 2 for v in B), ZERO)) * isqrt(sum((v**2 for v in D[0]), ZERO))
            T = sum((gam ** (2 * (fam.H - 1 - j)) * (norm2_sym(V3s[j]) + sm * norm2_sym(V4s[j]))
                     for j in range(fam.H)), ZERO)
            arms.append((S0, S1, S2, T))
        S0 = arms[0][0]
        sig2 = I(fam.sig2[p, 0])
        c = hI / (2 * sig2)
        wp = I(fam.wtheta[p])
        for (lo, hi, weight) in cells:
            al = iv.mpf([lo, hi]) if hi > lo else I(lo)
            c2, s2 = iv.cos(2 * al), iv.sin(2 * al)
            q = qform(S0, c2, s2)
            assert q.a > 0
            ub = c / q
            w = ub**2 / c * iv.exp(-ub)
            ph2 = g2(ub) / c**2
            P2 = sup_abs_iv(g2, G2_CRIT, c / (I(1.5) * q), c / (I(0.5) * q)) / c**2
            P3 = sup_abs_iv(g3, G3_CRIT, c / (I(1.5) * q), c / (I(0.5) * q)) / c**3
            vals = []
            for (_, S1, S2, T) in arms:
                a = -qform(S1, c2, s2)
                k = qform(S2, c2, s2)
                Lam = abs(a) + sm * abs(k) + sm**2 * T
                varpi = (abs(k) + sm * T) * (2 * abs(a) + sm * abs(k) + sm**2 * T)
                ex = (sm * Lam - q / 2).b
                adm_worst = max(adm_worst, ex)
                adm_ok = adm_ok and ex <= 0
                vals.append((a, k, T, Lam, varpi))
            (a0, k0, T0, L0, v0), (a1, k1, T1, L1, v1) = vals
            wt = wp * I(weight)
            if hi > lo and midpoint:
                dcm, chim = midpoint_enclosure(S0, arms, c, lo, hi)
                tot["dc"] += wp * dcm
                tot["chi2"] += wp * chim
            else:
                tot["dc"] += wt * w * (a1 - a0)
                tot["chi2"] += wt * (w * (k1 - k0) - ph2 * (a1**2 - a0**2) / 2)
            tot["Xi3"] += wt * (w * (T0 + T1) + abs(ph2) * (v0 + v1) / 2 + P3 * (L0**3 + L1**3) / 6)
            tot["Xi2"] += wt * (w * (k1 - k0) + sm * w * (T0 + T1) + P2 * (L0**2 + L1**2) / 2)
    return tot, adm_ok, float(adm_worst)


def sstar_lo(dc, chi2, Xi3):
    if dc.a <= 0:
        return 0.0
    d, x, z = iv.mpf(dc.a), iv.mpf(chi2.b), iv.mpf(Xi3.b)
    val = 2 * d / (x + iv.sqrt(x**2 + 4 * z * d))
    return float(val.a)


def main():
    out = {}
    plan = [("grid", 10, None), ("iso", 6, 1024)]
    if len(sys.argv) > 1:
        plan = [(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else None)]
    for variant, nfam, ncells in plan:
        rng = np.random.default_rng(B3.SEEDS[variant])
        rows = []
        for idx in range(nfam):
            fam, dense, train, info = B3.make_family(rng, variant)
            h = B3.median_threshold(fam)
            D0, D1, b, _ = B3.training_directions(rng, fam, train, h, idx)
            Dhats = [D0 / np.linalg.norm(D0), D1 / np.linalg.norm(D1)]
            smax = L.admissible_smax(fam, Dhats, fam_dense=dense)
            pc = L.per_direction_constants(fam, h, Dhats, smax)
            ag = L.radius_constants(fam, pc, smax)
            dc_f = ag["cdot1"] - ag["cdot0"]
            s_f = L.s_star(dc_f, ag["chi2"], ag["Xi3"])
            if ncells is None:  # finite direction law: point directions with weights nu
                cells = [(float(a), float(a), float(nu)) for a, nu in zip(fam.angles, fam.nu[0])]
            else:
                edges = np.pi * np.arange(ncells + 1) / ncells
                cells = [(float(edges[k]), float(edges[k + 1]), 1.0 / ncells) for k in range(ncells)]
            tot, adm_ok, adm_worst = rigorous(fam, h, Dhats, smax, cells)
            s_lo = sstar_lo(tot["dc"], tot["chi2"], tot["Xi3"])
            row = dict(index=idx, dc_float=dc_f, dc_iv=[float(tot["dc"].a), float(tot["dc"].b)],
                       chi2_float=ag["chi2"], chi2_iv=[float(tot["chi2"].a), float(tot["chi2"].b)],
                       Xi3_float=ag["Xi3"], Xi3_iv=[float(tot["Xi3"].a), float(tot["Xi3"].b)],
                       s_star_float=s_f, s_star_rigorous_lower=s_lo,
                       ratio=(s_lo / s_f if s_f > 0 else None), smax=smax,
                       admissibility_verified=adm_ok, admissibility_worst_excess=adm_worst)
            rows.append(row)
            print(variant, idx, json.dumps(row))
        out[variant] = dict(cells=ncells, families=rows)
    name = "b4_rigorous_sstar.json" if len(sys.argv) <= 1 else f"b4_rigorous_{sys.argv[1]}.json"
    (OUT / name).write_text(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
