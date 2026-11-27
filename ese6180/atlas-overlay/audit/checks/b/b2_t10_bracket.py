"""B2. Lemma stage3_intervals: coefficients, Loewner bracket, homogeneity, cubic tail, parity.

(1) Exact rational check (sympy) on one small instance: the truncated recursion gives the true
    t^0, t^1, t^2 coefficients of P_H(K + t Delta), and Z_H = P_H(K+Delta) - S0 - S1 - S2 obeys
    Z_{j+1} = G1' Z_j G1 + V_j3 + V_j4.
(2) Random float64 instances (seed 20261123): coefficient match with full polynomial arithmetic,
    Loewner bracket -R_H <= Z_H <= R_H, x' P1 x = <g, Delta> (central differences), homogeneity,
    and the cubic tail ||R_H(s Dhat)|| <= s^3 T(smax) for 0 < s <= smax.
(3) Parity with scripts/t3_targeting_certificate_audit.quadratic_model on one instance.
Writes out/b2_t10_bracket.json.
"""

import json
import sys
from pathlib import Path

import numpy as np
import sympy as sp

import stage3_lib as L

OUT = Path(__file__).with_name("out")
OUT.mkdir(exist_ok=True)
SEED = 20261123
res = {}

# (1) exact rational instance ----------------------------------------------------------
rq = sp.Rational
A = sp.Matrix([[rq(9, 10), rq(1, 5)], [rq(-1, 3), rq(7, 10)]])
B = sp.Matrix([[rq(1, 2)], [rq(1, 1)]])
K = sp.Matrix([[rq(1, 4), rq(-1, 5)]])
D = sp.Matrix([[rq(2, 3), rq(1, 7)]])
Qc = sp.Matrix([[2, rq(1, 3)], [rq(1, 3), 1]])
Rc = sp.Matrix([[rq(3, 2)]])
H = 4
t = sp.symbols("t")


def PH(Kt):
    G = A - B * Kt
    W = Qc + Kt.T * Rc * Kt
    S = sp.zeros(2, 2)
    for _ in range(H):
        S = W + G.T * S * G
    return S.applyfunc(sp.expand)


Pt = PH(K + t * D)
G = A - B * K
E = -B * D
G1 = G + E
W0 = Qc + K.T * Rc * K
W1 = K.T * Rc * D + D.T * Rc * K
W2 = D.T * Rc * D
S0 = S1 = S2 = Z = sp.zeros(2, 2)
for _ in range(H):
    V3 = G.T * S2 * E + E.T * S2 * G + E.T * S1 * E
    V4 = E.T * S2 * E
    Z = G1.T * Z * G1 + V3 + V4
    S0, S1, S2 = (
        W0 + G.T * S0 * G,
        W1 + G.T * S1 * G + E.T * S0 * G + G.T * S0 * E,
        W2 + G.T * S2 * G + E.T * S1 * G + G.T * S1 * E + E.T * S0 * E,
    )
coef_ok = all(
    sp.simplify(Pt.applyfunc(lambda e: e.coeff(t, k)) - Sk) == sp.zeros(2, 2)
    for k, Sk in ((0, S0), (1, S1), (2, S2))
)
z_ok = sp.simplify(PH(K + D) - S0 - S1 - S2 - Z) == sp.zeros(2, 2)
res["exact_rational"] = {"truncated coefficients equal true t^0,t^1,t^2": bool(coef_ok),
                         "Z recursion identity at t=1": bool(z_ok)}

# (2) random float64 instances -----------------------------------------------------------
rng = np.random.default_rng(SEED)


def random_instance(rng):
    n = int(rng.integers(2, 5))
    m = int(rng.integers(1, 3))
    P = int(rng.integers(1, 4))
    H = int(rng.integers(1, 9))
    A = rng.normal(size=(P, n, n)) * 0.5
    B = rng.normal(size=(P, n, m))
    K = rng.normal(size=(m, n)) * 0.5
    Lq = rng.normal(size=(n, n))
    Qc = Lq @ Lq.T / n + 0.1 * np.eye(n)
    Lr = rng.normal(size=(m, m))
    Rc = Lr @ Lr.T / m + 0.1 * np.eye(m)
    return A, B, K, Qc, Rc, H


EPS = np.finfo(float).eps
TOL_EPS_UNITS = 1e3  # declared tolerance: 1000 * eps * cost scale (float64 cancellation in Z)
stats = dict(n_instances=0, coef_rel_err=0.0, sym_rel_err=0.0,
             bracket_worst_violation_in_eps_units=0.0,
             bracket_violations_beyond_tolerance=0,
             bracket_worst_violation_rel_R_when_R_above_1em8_cost=0.0,
             quad_ratio_max=0.0, grad_rel_err=0.0, homog_rel_err=0.0,
             tail_ratio_max=0.0, n_tail_points=0)


def bracket_violation(Rm, Z, scale_p):
    """Largest negative eigenvalue of R -/+ Z, in units of eps * cost scale, per plant."""
    worst = np.zeros(Rm.shape[0])
    for sign in (+1, -1):
        ev = np.linalg.eigvalsh(L.sym(Rm - sign * Z)).min(axis=-1)
        worst = np.maximum(worst, -ev)
    return worst / (EPS * scale_p)


for it in range(3000):
    A, B, K, Qc, Rc, H = random_instance(rng)
    scale = 10 ** rng.uniform(-3, 0.5)
    Delta = rng.normal(size=K.shape)
    Delta *= scale / np.linalg.norm(Delta)
    m = L.t10(A, B, K, Qc, Rc, H, Delta)
    coeffs = L.poly_coefficients(A, B, K, Qc, Rc, H, Delta)
    ref = max(1.0, *(np.abs(c).max() for c in coeffs[:3]))
    stats["coef_rel_err"] = max(stats["coef_rel_err"], max(
        np.abs(m[f"S{k}"] - coeffs[k]).max() / ref for k in range(3)))
    stats["sym_rel_err"] = max(stats["sym_rel_err"], float(np.abs(m["S1"] - L.tr(m["S1"])).max()) / ref,
                               float(np.abs(m["S2"] - L.tr(m["S2"])).max()) / ref)
    Pnew = L.cost_matrix(A, B, K + Delta, Qc, Rc, H)
    Z = Pnew - m["S0"] - m["S1"] - m["S2"]
    Rm = m["R"]
    scale_p = max(L.opnorm(Pnew).max(), *(L.opnorm(m[k]).max() for k in ("S0", "S1", "S2")))
    viol = bracket_violation(Rm, Z, scale_p)
    stats["bracket_worst_violation_in_eps_units"] = max(stats["bracket_worst_violation_in_eps_units"], float(viol.max()))
    stats["bracket_violations_beyond_tolerance"] += int((viol > TOL_EPS_UNITS).sum())
    big = L.opnorm(Rm) > 1e-8 * scale_p
    if big.any():
        rel = viol[big] * EPS * scale_p / L.opnorm(Rm)[big]
        stats["bracket_worst_violation_rel_R_when_R_above_1em8_cost"] = max(
            stats["bracket_worst_violation_rel_R_when_R_above_1em8_cost"], float(rel.max()))
    X = rng.normal(size=(64, A.shape[1]))
    zq = L.quad_form(Z, X)
    rqf = L.quad_form(Rm, X)
    ok = rqf > 1e-8 * scale_p * (X**2).sum(axis=1)[None, :]
    if ok.any():
        stats["quad_ratio_max"] = max(stats["quad_ratio_max"], float(np.max(np.abs(zq[ok]) / rqf[ok])))
    # gradient identity  x' S1(Delta) x = d/dt J(K + t Delta) at 0
    eps = 1e-6
    x = rng.normal(size=A.shape[1])
    Jp = np.einsum("i,pij,j->p", x, L.cost_matrix(A, B, K + eps * Delta, Qc, Rc, H), x)
    Jm = np.einsum("i,pij,j->p", x, L.cost_matrix(A, B, K - eps * Delta, Qc, Rc, H), x)
    fd = (Jp - Jm) / (2 * eps)
    lin = np.einsum("i,pij,j->p", x, m["S1"], x)
    stats["grad_rel_err"] = max(stats["grad_rel_err"], float(np.max(
        np.abs(fd - lin) / (np.abs(lin) + 1e-6 * np.abs(Jp) + 1e-300))))
    # homogeneity along s * Dhat
    Dhat = Delta / np.linalg.norm(Delta)
    mu_ = L.t10(A, B, K, Qc, Rc, H, Dhat)
    s = float(rng.uniform(0.05, 2.0))
    ms = L.t10(A, B, K, Qc, Rc, H, s * Dhat)
    for key, pw in (("S1", 1), ("S2", 2), ("V3", 3), ("V4", 4)):
        den = max(np.abs(s**pw * mu_[key]).max(), 1e-300)
        if np.abs(mu_[key]).max() > 0:
            stats["homog_rel_err"] = max(stats["homog_rel_err"], float(np.abs(ms[key] - s**pw * mu_[key]).max() / den))
    # cubic tail on a grid of s in (0, smax]
    smax = 10 ** rng.uniform(-2, 0.5)
    T, gamma = L.tail_constant(A, B, K, Qc, Rc, H, Dhat, smax)
    for s in smax * np.array([1e-3, 0.01, 0.1, 0.3, 0.6, 0.9, 1.0]):
        Rn = L.opnorm(L.t10(A, B, K, Qc, Rc, H, s * Dhat)["R"])
        good = T > 0
        if good.any():
            stats["tail_ratio_max"] = max(stats["tail_ratio_max"], float(np.max(Rn[good] / (s**3 * T[good]))))
        stats["n_tail_points"] += int(good.sum())
    stats["n_instances"] += 1
res["random_instances"] = {k: (float(v) if not isinstance(v, int) else v) for k, v in stats.items()}
res["random_instances"]["tolerance"] = "violation counted if > 1000 * eps * max(||P_H(K+Delta)||, ||S_Hk||)"


# Mutations: confirm the checks detect wrong indices or wrong term placement ---------------
def t10_mutant(A, B, K, Qc, Rc, H, Delta, mutant):
    G = A - B @ K
    E = -B @ Delta
    G1 = G + E
    if mutant == "G instead of G1 in remainder":
        G1 = G
    W0 = Qc + K.T @ Rc @ K
    W1 = K.T @ Rc @ Delta
    W1 = W1 + W1.T
    W2 = Delta.T @ Rc @ Delta
    S0 = S1 = S2 = Rm = np.zeros_like(G)
    V3s, V4s = [], []
    for _ in range(H):
        V3 = L.tr(G) @ S2 @ E + L.tr(E) @ S2 @ G + L.tr(E) @ S1 @ E
        V4 = L.tr(E) @ S2 @ E
        if mutant == "E'S1E moved from V3 to V4":
            V3 = V3 - L.tr(E) @ S1 @ E
            V4 = V4 + L.tr(E) @ S1 @ E
        if mutant == "drop E'S1E":
            V3 = V3 - L.tr(E) @ S1 @ E
        if mutant == "V3 uses S_{j+1} (index shift)":
            S2n_ = W2 + L.tr(G) @ S2 @ G + L.tr(E) @ S1 @ G + L.tr(G) @ S1 @ E + L.tr(E) @ S0 @ E
            S1n_ = W1 + L.tr(G) @ S1 @ G + L.tr(E) @ S0 @ G + L.tr(G) @ S0 @ E
            V3 = L.tr(G) @ S2n_ @ E + L.tr(E) @ S2n_ @ G + L.tr(E) @ S1n_ @ E
            V4 = L.tr(E) @ S2n_ @ E
        V3s.append(V3)
        V4s.append(V4)
        Rm = L.tr(G1) @ Rm @ G1 + L.spectral_abs(V3) + L.spectral_abs(V4)
        S0, S1, S2 = (
            W0 + L.tr(G) @ S0 @ G,
            W1 + L.tr(G) @ S1 @ G + L.tr(E) @ S0 @ G + L.tr(G) @ S0 @ E,
            W2 + L.tr(G) @ S2 @ G + L.tr(E) @ S1 @ G + L.tr(G) @ S1 @ E + L.tr(E) @ S0 @ E,
        )
    return S0, S1, S2, Rm, V3s, V4s


mut = {}
rng2 = np.random.default_rng(SEED + 1)
names = ("G instead of G1 in remainder", "drop E'S1E", "E'S1E moved from V3 to V4",
         "V3 uses S_{j+1} (index shift)")
for name in names:
    worst_b, count_b, worst_t, count_t = 0.0, 0, 0.0, 0
    for _ in range(400):
        A, B, K, Qc, Rc, H = random_instance(rng2)
        Dhat = rng2.normal(size=K.shape)
        Dhat /= np.linalg.norm(Dhat)
        s_ = 10 ** rng2.uniform(-1, 0.5)
        S0, S1, S2, Rm, _, _ = t10_mutant(A, B, K, Qc, Rc, H, s_ * Dhat, name)
        Pnew = L.cost_matrix(A, B, K + s_ * Dhat, Qc, Rc, H)
        Z = Pnew - S0 - S1 - S2
        scale_p = max(L.opnorm(Pnew).max(), L.opnorm(S0).max())
        viol = bracket_violation(Rm, Z, scale_p)
        worst_b = max(worst_b, float(viol.max()))
        count_b += int((viol > TOL_EPS_UNITS).sum())
        # tail constant built from the mutant's unit-move V terms, checked against the true R_H
        smax = 10 ** rng2.uniform(-2, 0)
        _, _, _, _, V3u, V4u = t10_mutant(A, B, K, Qc, Rc, H, Dhat, name)
        gamma = L.opnorm(A - B @ K) + smax * L.opnorm(B @ Dhat)
        T = sum(gamma ** (2 * (H - 1 - j)) * (L.opnorm(V3u[j]) + smax * L.opnorm(V4u[j])) for j in range(H))
        for s in smax * np.array([0.01, 0.1, 0.5, 1.0]):
            Rn = L.opnorm(L.t10(A, B, K, Qc, Rc, H, s * Dhat)["R"])
            good = T > 0
            r_ = Rn[good] / (s**3 * T[good]) if good.any() else np.array([0.0])
            worst_t = max(worst_t, float(r_.max()))
            count_t += int((r_ > 1 + 1e-9).sum())
    mut[name] = {"bracket: worst violation (eps units)": worst_b,
                 "bracket: violations beyond tolerance (400 instances)": count_b,
                 "tail: max ||R_H||/(s^3 T)": worst_t,
                 "tail: violations": count_t}
res["mutation_sensitivity"] = mut

# (3) parity with the project's quadratic_model ----------------------------------------------
root = Path(__file__).resolve().parents[5]
sys.path.insert(0, str(root / "scripts"))
sys.path.insert(0, str(root / "src"))
try:
    from active_eval_gym.linear_updates import LinearFamily
    from t3_targeting_certificate_audit import quadratic_model

    rng3 = np.random.default_rng(SEED + 2)
    Pn, n, mm, H = 3, 2, 1, 6
    A = rng3.normal(size=(Pn, n, n)) * 0.5
    B = rng3.normal(size=(Pn, n, mm))
    K = rng3.normal(size=(mm, n)) * 0.5
    Qc = np.eye(n)
    Rc = 0.5 * np.eye(mm)
    Delta = 0.3 * rng3.normal(size=(mm, n))
    fam = LinearFamily(A, B, Qc, Rc)
    s1, s2, tail = quadratic_model(fam, K, Delta, H)
    mine = L.t10(A, B, K, Qc, Rc, H, Delta)
    res["parity_quadratic_model"] = {
        "max |S1 - s1|": float(np.abs(mine["S1"] - s1).max()),
        "max |S2 - s2|": float(np.abs(mine["S2"] - s2).max()),
        "max |R_H - tail|": float(np.abs(mine["R"] - tail).max()),
        "scale max|S1|,|S2|,|R|": [float(np.abs(mine[k]).max()) for k in ("S1", "S2", "R")],
    }
except Exception as exc:  # pragma: no cover
    res["parity_quadratic_model"] = {"error": repr(exc)}

(OUT / "b2_t10_bracket.json").write_text(json.dumps(res, indent=2))
print(json.dumps(res, indent=2))
