"""B3. Theorem stage3_radius, Corollary stage3_structural, Remark stage3_scope on random families.

Families: n = 2 states, m = 1 input, Rayleigh radii (isotropic Gaussian resets).
  iso   : finite plant family (2-4 plants), uniform directions          seed 20261123
  cont  : continuous scalar theta in [-1,1], Beta(3,3), Gauss-Legendre  seed 20261125
  aniso : finite family, anisotropic Gaussian = Rayleigh radius with direction-dependent
          scale and a non-uniform direction law nu_theta                seed 20261124
  grid  : finite family, finite direction law (16 axes = 32 directions)  seed 20261126
Training: 48 resets per training plant (reference law in even families, N(0, I) in odd ones),
band |J - h| <= 0.1 h (widened x2 until >= 4 points: declared rule), lambda = 0.5.
h is the reference median cost (C_J(K) = 1/2). s_max is 0.98 x the largest admissible radius.
Phi2, Phi3 are the exact suprema over Q in [q/2, 3q/2] (closed form, see stage3_lib), except where
the scratch recipe (201-point grid in R, 1% margin) is compared explicitly.

Usage: uv run python .../b3_radius_theorem.py [variant] [n_families]
Writes out/b3_<variant>.json (per-family records and a summary).
"""

import json
import sys
import time
from pathlib import Path

import numpy as np
import scipy.linalg as sla

import stage3_lib as L

OUT = Path(__file__).with_name("out")
OUT.mkdir(exist_ok=True)
SEEDS = {"iso": 20261123, "aniso": 20261124, "cont": 20261125, "grid": 20261126}
DEFAULT_N = {"iso": 200, "aniso": 60, "cont": 80, "grid": 40}
TOL = 1e-12  # absolute tolerance on masses (probabilities)
LAM = 0.5
BAND = 0.1
N_TRAIN = 48


# ------------------------------------------------------------------------- generation


def nominal(rng, n=2, m=1):
    while True:
        A0 = rng.normal(size=(n, n)) * 0.6
        A0 *= rng.uniform(0.8, 1.15) / max(abs(np.linalg.eigvals(A0)))
        B0 = rng.normal(size=(n, m))
        try:
            X = sla.solve_discrete_are(A0, B0, np.eye(n), np.eye(m))
        except Exception:
            continue
        K0 = np.linalg.solve(np.eye(m) + B0.T @ X @ B0, B0.T @ X @ A0)
        if np.all(np.isfinite(K0)):
            return A0, B0, K0


def weights_cost(rng, n=2, m=1):
    Lq = rng.normal(size=(n, n))
    Qc = Lq @ Lq.T / 2 + 0.2 * np.eye(n)
    Rc = np.array([[float(np.exp(rng.normal(scale=0.5)))]])
    return Qc, Rc


def random_spd(rng, n=2, spread=0.4):
    ang = rng.uniform(0, np.pi)
    U = np.array([[np.cos(ang), -np.sin(ang)], [np.sin(ang), np.cos(ang)]])
    return U @ np.diag(np.exp(rng.normal(scale=spread, size=n))) @ U.T


def make_family(rng, variant):
    A0, B0, K0 = nominal(rng)
    K = K0 + 0.2 * np.abs(K0) * rng.normal(size=K0.shape) + 0.05 * rng.normal(size=K0.shape)
    Qc, Rc = weights_cost(rng)
    H = int(rng.choice([4, 6]))
    info = dict(H=H)
    if variant == "cont":
        A1 = 0.2 * rng.normal(size=A0.shape)
        B1 = 0.2 * rng.normal(size=B0.shape)
        nodes, wgl = np.polynomial.legendre.leggauss(48)
        dens = 15 / 16 * (1 - nodes**2) ** 2  # Beta(3,3) on [-1, 1] (v1 had 15/32: mass 1/2, bug)
        sig0 = float(np.exp(rng.normal(scale=0.3)))
        mk = lambda th: (A0 + th[:, None, None] * A1, B0 + th[:, None, None] * B1)  # noqa: E731
        A, B = mk(nodes)
        wth = wgl * dens
        info["theta_weight_sum"] = float(wth.sum())
        assert abs(wth.sum() - 1) < 1e-12, wth.sum()
        N = 512
        angles = np.pi * (np.arange(N) + 0.5) / N
        nu = np.full((len(nodes), N), 1.0 / N)
        sig2 = (sig0 * np.exp(0.3 * nodes))[:, None] * np.ones((1, N))
        fam = L.Family(A, B, K, Qc, Rc, H, wth, angles, nu, sig2)
        th_dense = np.linspace(-1, 1, 201)
        Ad, Bd = mk(th_dense)
        angd = np.pi * (np.arange(256) + 0.5) / 256
        dense = L.Family(Ad, Bd, K, Qc, Rc, H, np.full(201, 1 / 201), angd,
                         np.full((201, 256), 1 / 256), np.ones((201, 256)))
        th_tr = np.linspace(-0.9, 0.9, 7)
        Atr, Btr = mk(th_tr)
        sig_tr = sig0 * np.exp(0.3 * th_tr)
        Sig_tr = [s * np.eye(2) for s in sig_tr]
        return fam, dense, (Atr, Btr, Sig_tr), info
    P = int(rng.integers(2, 5))
    A = A0 + 0.15 * rng.normal(size=(P, 2, 2))
    B = B0 + 0.15 * rng.normal(size=(P, 2, 1))
    wth = rng.dirichlet(2 * np.ones(P))
    if variant == "grid":
        N = 16
        angles = np.pi * (np.arange(N) + rng.uniform()) / N
    else:
        N = 1024
        angles = np.pi * (np.arange(N) + 0.5) / N
    X = np.stack([np.cos(angles), np.sin(angles)], axis=1)
    if variant == "aniso":
        Sigs = [random_spd(rng) for _ in range(P)]
        a = np.stack([np.einsum("ki,ij,kj->k", X, np.linalg.inv(S), X) for S in Sigs])
        sig2 = 1.0 / a
        dens = np.stack([1.0 / (np.sqrt(np.linalg.det(S)) * a[p]) for p, S in enumerate(Sigs)])
        nu_raw = dens / N  # exact angular density 1/(2 pi sqrt(det) a) times 2 pi / (2N)
        info["nu_normalisation_max_err"] = float(np.max(np.abs(nu_raw.sum(axis=1) - 1)))
        nu = nu_raw / nu_raw.sum(axis=1, keepdims=True)
    else:
        sigp = np.exp(rng.normal(scale=0.3, size=P))
        Sigs = [s * np.eye(2) for s in sigp]
        sig2 = sigp[:, None] * np.ones((1, N))
        nu = np.full((P, N), 1.0 / N)
    fam = L.Family(A, B, K, Qc, Rc, H, wth, angles, nu, sig2)
    return fam, None, (A, B, Sigs), info


def median_threshold(fam):
    lo, hi = -60.0, 60.0  # v1 used [-20, 20]: too narrow for one very unstable iso family
    for _ in range(200):
        mid = (lo + hi) / 2
        cov = fam.avg(L.phi(fam.q, fam.c(np.exp(mid))))
        lo, hi = (mid, hi) if cov < 0.5 else (lo, mid)
    h = float(np.exp((lo + hi) / 2))
    assert abs(fam.avg(L.phi(fam.q, fam.c(h))) - 0.5) < 1e-9, "median threshold not found"
    assert abs(float(np.sum(fam.wtheta[:, None] * fam.nu)) - 1) < 1e-12
    return h


def training_directions(rng, fam, train, h, fam_index):
    Atr, Btr, Sigs = train
    Ptr = L.cost_matrix(Atr, Btr, fam.K, fam.Qc, fam.Rc, fam.H)
    forms = L.gain_gradient_forms(Atr, Btr, fam.K, fam.Qc, fam.Rc, fam.H)  # (m, n, P, n, n)
    J, g = [], []
    for p in range(Atr.shape[0]):
        cov = Sigs[p] if fam_index % 2 == 0 else np.eye(2)
        x = rng.multivariate_normal(np.zeros(2), cov, size=N_TRAIN)
        J.append(np.einsum("ki,ij,kj->k", x, Ptr[p], x))
        g.append(np.einsum("ki,abij,kj->kab", x, forms[:, :, p], x))
    J = np.concatenate(J)
    g = np.concatenate(g)
    width = BAND
    while np.sum(np.abs(J - h) <= width * h) < 4 and width < 1.0:
        width *= 2
    band = np.abs(J - h) <= width * h
    m0 = g.mean(axis=0)
    b = g[band].mean(axis=0)
    D0 = -m0
    D1 = (1 - LAM) * D0 - LAM * b
    return D0, D1, b, dict(band_width=width, band_points=int(band.sum()), train_points=len(J))


# ------------------------------------------------------------------------- evaluation


def evaluate(fam, h, Dhats, s, pc, ag, smax):
    sq = L.step_quantities(fam, h, Dhats, s)
    c = pc["c"]
    q = fam.q
    ph = lambda Q: L.phi(Q, c)  # noqa: E731
    w = pc["w"]
    out = {}
    out["cert"] = fam.avg(ph(sq["Qp1"]) - ph(sq["Qm0"]))
    out["true"] = fam.avg(ph(sq["Qt1"]) - ph(sq["Qt0"]))
    out["cert1_minus_parent"] = fam.avg(ph(sq["Qp1"]) - ph(q))
    out["true1_minus_parent"] = fam.avg(ph(sq["Qt1"]) - ph(q))
    out["lower1"] = fam.avg(ph(sq["Qp1"]))
    out["upper0"] = fam.avg(ph(sq["Qm0"]))
    out["C1"] = fam.avg(ph(sq["Qt1"]))
    out["C0"] = fam.avg(ph(sq["Qt0"]))
    out["CK"] = fam.avg(ph(q))
    # annulus bookkeeping
    rng_rel = 0.0
    for key in ("Qp0", "Qm0", "Qp1", "Qm1", "Qt0", "Qt1"):
        rng_rel = max(rng_rel, float(np.max(np.abs(sq[key] - q) / (q / 2))))
    out["max |Q-q|/(q/2)"] = rng_rel
    # tail bound per plant
    out["max d/(s^3 T)"] = max(
        float(np.max(sq[f"Rnorm{i}"] / (s**3 * pc[f"T{i}"][:, 0]))) for i in (0, 1))
    if s <= smax * (1 + 1e-12):
        # pointwise (per theta, xhat) versions of both inequalities
        da = pc["a1"] - pc["a0"]
        lhs = ph(sq["Qp1"]) - ph(sq["Qm0"])
        rhs2 = s * w * da - s**2 * (
            w * (pc["k1"] - pc["k0"]) + smax * w * (pc["T0"] + pc["T1"])
            + 0.5 * pc["Phi2"] * (pc["Lam0"] ** 2 + pc["Lam1"] ** 2))
        rhs3 = (s * w * da
                - s**2 * (w * (pc["k1"] - pc["k0"]) - 0.5 * pc["phi2q"] * (pc["a1"] ** 2 - pc["a0"] ** 2))
                - s**3 * (w * (pc["T0"] + pc["T1"]) + 0.5 * np.abs(pc["phi2q"]) * (pc["varpi0"] + pc["varpi1"])
                          + (pc["Phi3"] * (pc["Lam0"] ** 3 + pc["Lam1"] ** 3)) / 6))
        out["pw_slack2"] = float(np.min(lhs - rhs2))
        out["pw_slack3"] = float(np.min(lhs - rhs3))
    dc = ag["cdot1"] - ag["cdot0"]
    dK = ag["K1"] - ag["K0"]
    out["LB2"] = s * dc - s**2 * ag["Xi2"]
    out["LB3"] = s * dc - s**2 * ag["chi2"] - s**3 * ag["Xi3"]
    out["tight_lhs"] = abs(out["cert"] - s * dc + s**2 * dK)
    out["tight_rhs"] = s**2 * (smax * (ag["T0"] + ag["T1"]) + 0.5 * (ag["Phi0"] + ag["Phi1"]))
    out["true3_dev"] = abs(out["true"] - s * dc + s**2 * ag["chi2"])
    out["cert3_dev"] = abs(out["cert"] - s * dc + s**2 * ag["chi2"])
    out["s3Xi3"] = s**3 * ag["Xi3"]
    out["LBpar"] = s * ag["cdot1"] - s**2 * ag["chi2_par"] - s**3 * ag["Xi3_par"]
    return out


def first_failure(fn, s_lo, s_hi, n=200, iters=30):
    """First s in a log scan of [s_lo, s_hi] with fn(s) <= 0, refined by bisection; None if never."""
    grid = np.geomspace(s_lo, s_hi, n)
    prev = None
    for s in grid:
        if fn(s) <= 0:
            if prev is None:
                return float(s)
            a, b = prev, s
            for _ in range(iters):
                mid = np.sqrt(a * b)
                a, b = (mid, b) if fn(mid) > 0 else (a, mid)
            return float(b)
        prev = s
    return None


def structural(fam, h, Dhats, D0, D1, b, pc, ag):
    forms = L.gain_gradient_forms(fam.A, fam.B, fam.K, fam.Qc, fam.Rc, fam.H)
    ghat = np.einsum("ki,abpij,kj->abpk", fam.X, forms, fam.X)  # (m, n, P, N)
    w = pc["w"]
    fJ = fam.avg(w * fam.q / h)
    fJg = np.array([[fam.avg(w * ghat[a_, b_]) for b_ in range(ghat.shape[1])]
                    for a_ in range(ghat.shape[0])])
    gbar = fJg / fJ
    cons = max(abs(ag[f"cdot{i}"] - (-np.sum(fJg * Dhats[i]))) for i in (0, 1))
    epsB = float(np.linalg.norm(b - gbar))
    turn = float(np.linalg.norm(Dhats[1] - Dhats[0]))
    M = (np.linalg.norm(D1) + (1 - LAM) * np.linalg.norm(D0)) / (2 * LAM) * turn
    Lb = fJ * turn * (M - epsB)
    return dict(fJ=fJ, epsB=epsB, M_lambda=float(M), turn=turn, L=float(Lb),
                cdot_consistency=float(cons))


def run_family(rng, variant, idx):
    fam, dense, train, info = make_family(rng, variant)
    h = median_threshold(fam)
    D0, D1, b, tinfo = training_directions(rng, fam, train, h, idx)
    info.update(tinfo)
    Dhats = [D0 / np.linalg.norm(D0), D1 / np.linalg.norm(D1)]
    smax_full = L.admissible_smax(fam, Dhats, fam_dense=dense)
    # an a-priori choice of s_max among fixed fractions (no outcome used)
    best = None
    for frac in (1.0, 0.5, 0.25, 0.125, 0.0625):
        sm = frac * smax_full
        pc_ = L.per_direction_constants(fam, h, Dhats, sm)
        ag_ = L.radius_constants(fam, pc_, sm)
        st_ = L.s_star(ag_["cdot1"] - ag_["cdot0"], ag_["chi2"], ag_["Xi3"])
        eff = min(sm, st_)
        if best is None or eff > best[0]:
            best = (eff, frac, st_)
    smax = smax_full
    pc = L.per_direction_constants(fam, h, Dhats, smax)
    ag = L.radius_constants(fam, pc, smax)
    dc = ag["cdot1"] - ag["cdot0"]
    sst = L.s_star(dc, ag["chi2"], ag["Xi3"])
    # the scratch recipe for Phi2, Phi3 (grid with 1% margin) against the exact suprema
    pcg = L.per_direction_constants(fam, h, Dhats, smax, phi_mode="grid")
    agg = L.radius_constants(fam, pcg, smax)
    sst_grid = L.s_star(dc, agg["chi2"], agg["Xi3"])
    ok2 = pc["Phi2"] > 1e-250
    ok3 = pc["Phi3"] > 1e-250
    phi_cmp = {
        "directions with underflowed exact Phi (excluded)": int((~ok2).sum() + (~ok3).sum()),
        "underflowed exact Phi but grid > 0": int(((~ok2) & (pcg["Phi2"] > 0)).sum() + ((~ok3) & (pcg["Phi3"] > 0)).sum()),
        "min (grid*1.01)/exact Phi2": float(np.min(pcg["Phi2"][ok2] / pc["Phi2"][ok2])),
        "min (grid*1.01)/exact Phi3": float(np.min(pcg["Phi3"][ok3] / pc["Phi3"][ok3])),
        "max exact/(grid without margin) Phi2": float(np.max(pc["Phi2"][ok2] / (pcg["Phi2"][ok2] / 1.01))),
        "max exact/(grid without margin) Phi3": float(np.max(pc["Phi3"][ok3] / (pcg["Phi3"][ok3] / 1.01))),
        "s_star grid / s_star exact": float(sst_grid / sst) if np.isfinite(sst) and sst > 0 else None,
    }
    rec = dict(index=idx, info=info, h=h, smax=smax, dc=dc, chi2=ag["chi2"], Xi2=ag["Xi2"],
               Xi3=ag["Xi3"], cdot0=ag["cdot0"], cdot1=ag["cdot1"], s_star=sst,
               best_smax_fraction=best[1], s_eff_best=best[0], phi_cmp=phi_cmp)
    # ---- inequality checks on a grid of s in (0, s_max]
    viol = dict(outer=0, first=0, refined=0, pw2=0, pw3=0, tight=0, true3=0, cert3=0, parent=0,
                annulus=0, tail=0, star_cert=0, star_true=0, par_joint=0)
    mins = dict(outer=np.inf, first=np.inf, refined=np.inf, pw2=np.inf, pw3=np.inf,
                tight=np.inf, true3=np.inf, cert3=np.inf, parent=np.inf)
    sgrid = smax * np.geomspace(1e-4, 1.0, 33)
    if dc > 0 and np.isfinite(sst):
        sgrid = np.unique(np.concatenate([sgrid, min(smax, sst) * np.geomspace(1e-3, 0.999, 12)]))
    # declared after v1: an advantage s*dc below 1e-12 cannot be resolved by float64 masses
    rec["float_resolvable"] = bool(dc > 0 and min(smax, sst) * dc >= 1e-10)
    viol["star_unresolvable_points"] = 0
    st = structural(fam, h, Dhats, D0, D1, b, pc, ag)
    s_par = L.s_star(ag["cdot1"], ag["chi2_par"], ag["Xi3_par"]) if ag["cdot1"] > 0 else 0.0
    sL = L.s_star(st["L"], ag["chi2"], ag["Xi3"]) if st["L"] > 0 else 0.0
    st.update(s_star_L=sL, s_par=s_par, L_le_dc=bool(st["L"] <= dc + 1e-12))
    rec["structural"] = st
    for s in sgrid:
        e = evaluate(fam, h, Dhats, s, pc, ag, smax)
        checks = {
            "outer": e["true"] - e["cert"],
            "first": e["cert"] - e["LB2"],
            "refined": e["cert"] - e["LB3"],
            "pw2": e["pw_slack2"],
            "pw3": e["pw_slack3"],
            "tight": e["tight_rhs"] - e["tight_lhs"],
            "true3": e["s3Xi3"] - e["true3_dev"],
            "cert3": e["s3Xi3"] - e["cert3_dev"],
            "parent": e["cert1_minus_parent"] - e["LBpar"],
        }
        for k, v in checks.items():
            mins[k] = min(mins[k], v)
            viol[k] += int(v < -TOL)
        viol["annulus"] += int(e["max |Q-q|/(q/2)"] > 1 + 1e-12)
        viol["tail"] += int(e["max d/(s^3 T)"] > 1 + 1e-12)
        if dc > 0 and s < min(smax, sst):
            if s * dc < 1e-12:
                viol["star_unresolvable_points"] += 1
            else:
                viol["star_cert"] += int(not e["cert"] > 0)
                viol["star_true"] += int(not e["true"] > 0)
        if ag["cdot1"] > 0 and dc > 0 and s < min(smax, sst, s_par):
            viol["par_joint"] += int(not (e["lower1"] > max(e["upper0"], e["CK"])))
    rec["violations"] = viol
    rec["min_slack"] = {k: float(v) for k, v in mins.items()}
    # ---- chi2: fit (true(s) - s dc) / s^2 -> -chi2 as s -> 0
    s_ref = min(smax, sst) if (dc > 0 and np.isfinite(sst)) else smax
    if ag["Xi3"] > 0 and ag["chi2"] != 0:
        s_ref = min(s_ref, abs(ag["chi2"]) / ag["Xi3"])
    ss = s_ref * 2.0 ** -np.arange(1, 11)
    ft, fc = [], []
    for s in ss:
        e = evaluate(fam, h, Dhats, s, pc, ag, smax)
        ft.append((e["true"] - s * dc) / s**2)
        fc.append((e["cert"] - s * dc) / s**2)
    # weighted least squares: float64 noise in f(s) is about 1e-15 / s^2, so weight rows by s^2
    V = np.vander(ss, 3, increasing=True)
    wts = ss**2 / ss.max() ** 2
    c_true = np.linalg.lstsq(V * wts[:, None], np.array(ft) * wts, rcond=None)[0][0]
    c_cert = np.linalg.lstsq(V * wts[:, None], np.array(fc) * wts, rcond=None)[0][0]
    scale = max(abs(ag["chi2"]), 1e-3 * abs(dc) / s_ref, 1e-12)
    rec["chi2_fit"] = dict(fit_true=float(c_true), fit_cert=float(c_cert), minus_chi2=-ag["chi2"],
                           rel_err_true=float(abs(c_true + ag["chi2"]) / scale),
                           rel_err_cert=float(abs(c_cert + ag["chi2"]) / scale))
    # ---- conservatism
    if dc > 0:
        s_lo = min(smax, sst) * 1e-2
        cap = 50 * smax
        cert_fn = lambda s: evaluate(fam, h, Dhats, s, pc, ag, smax)["cert"]  # noqa: E731
        true_fn = lambda s: evaluate(fam, h, Dhats, s, pc, ag, smax)["true"]  # noqa: E731
        s_cert = first_failure(cert_fn, s_lo, cap)
        s_true = first_failure(true_fn, s_lo, cap)
        rec.update(s_cert=s_cert, s_true=s_true, cap=cap,
                   smax_binds=bool(smax < sst))
    return rec


def summarise(recs):
    def med(x):
        x = [v for v in x if v is not None and np.isfinite(v)]
        return dict(n=len(x), median=float(np.median(x)) if x else None,
                    q25=float(np.quantile(x, 0.25)) if x else None,
                    q75=float(np.quantile(x, 0.75)) if x else None,
                    max=float(np.max(x)) if x else None)
    S = {"families": len(recs)}
    keys = recs[0]["violations"].keys()
    S["violations_total"] = {k: int(sum(r["violations"][k] for r in recs)) for k in keys}
    S["min_slack_over_families"] = {k: float(min(r["min_slack"][k] for r in recs))
                                    for k in recs[0]["min_slack"]}
    allpos = [r for r in recs if r["dc"] > 0]
    S["families_dc_positive"] = len(allpos)
    S["dc>0 but not float-resolvable (min(s_max,s_star)*dc < 1e-10), excluded below"] = sum(
        1 for r in allpos if not r["float_resolvable"])
    S["ratio medians including unresolvable families: s_star/s_cert"] = med(
        [r["s_star"] / r["s_cert"] for r in allpos if r.get("s_cert")])
    pos = [r for r in allpos if r["float_resolvable"]]
    S["chi2_rel_err_true"] = med([r["chi2_fit"]["rel_err_true"] for r in recs])
    S["chi2_rel_err_cert"] = med([r["chi2_fit"]["rel_err_cert"] for r in recs])
    eff = lambda r: min(r["smax"], r["s_star"])  # noqa: E731
    S["s_star/s_cert (unclipped)"] = med([r["s_star"] / r["s_cert"] for r in pos if r.get("s_cert")])
    S["min(s_star,s_max)/s_cert"] = med([eff(r) / r["s_cert"] for r in pos if r.get("s_cert")])
    S["best-fraction s_eff/s_cert"] = med([r["s_eff_best"] / r["s_cert"] for r in pos if r.get("s_cert")])
    S["s_cert censored (never failed before 50 s_max)"] = sum(1 for r in pos if r.get("s_cert") is None)
    unc = [r["s_star"] / r["s_true"] for r in pos if r.get("s_true")]
    S["s_star/s_true, censored excluded"] = med(unc)
    cens = [r for r in pos if r.get("s_true") is None]
    S["s_true censored (true advantage past 50 s_max)"] = len(cens)
    # censored ratios are < s_star / cap; using that value gives an upper bound on the median
    S["s_star/s_true, censored at upper bound s_star/cap"] = med(unc + [r["s_star"] / r["cap"] for r in cens])
    S["min(s_star,s_max)/s_true, censored excluded"] = med([eff(r) / r["s_true"] for r in pos if r.get("s_true")])
    S["s_cert/s_true"] = med([r["s_cert"] / r["s_true"] for r in pos if r.get("s_true") and r.get("s_cert")])
    S["s_max binds (s_max < s_star)"] = sum(1 for r in pos if r["smax_binds"])
    S["Phi grid*1.01 below exact (count of families)"] = sum(
        1 for r in recs if not min(r["phi_cmp"]["min (grid*1.01)/exact Phi2"], r["phi_cmp"]["min (grid*1.01)/exact Phi3"]) >= 1)
    S["Phi: directions with underflowed exact Phi"] = sum(r["phi_cmp"]["directions with underflowed exact Phi (excluded)"] for r in recs)
    S["Phi: underflowed exact but grid > 0"] = sum(r["phi_cmp"]["underflowed exact Phi but grid > 0"] for r in recs)
    S["band widened to >= 1.0 h (D1 close to D0)"] = sum(1 for r in recs if r["info"]["band_width"] >= 1.0)
    S["theta weight sum (cont)"] = recs[0]["info"].get("theta_weight_sum")
    S["Phi exact/grid(no margin) worst"] = float(max(max(r["phi_cmp"]["max exact/(grid without margin) Phi2"],
                                                          r["phi_cmp"]["max exact/(grid without margin) Phi3"]) for r in recs))
    S["s_star grid/exact"] = med([r["phi_cmp"]["s_star grid / s_star exact"] for r in pos])
    S["structural: M>epsB"] = sum(1 for r in recs if r["structural"]["M_lambda"] > r["structural"]["epsB"])
    S["structural: L <= dc violations"] = sum(1 for r in recs if not r["structural"]["L_le_dc"])
    S["structural: s_star(L)/s_star"] = med([r["structural"]["s_star_L"] / r["s_star"] for r in recs
                                              if r["structural"]["L"] > 0 and r["s_star"] > 0])
    S["structural: cdot consistency max"] = float(max(r["structural"]["cdot_consistency"] for r in recs))
    S["cdot1 > 0 and dc > 0"] = sum(1 for r in recs if r["cdot1"] > 0 and r["dc"] > 0)
    S["median best s_max fraction"] = float(np.median([r["best_smax_fraction"] for r in recs]))
    return S


def main():
    variant = sys.argv[1] if len(sys.argv) > 1 else "iso"
    nfam = int(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_N[variant]
    rng = np.random.default_rng(SEEDS[variant])
    t0 = time.time()
    recs = []
    for idx in range(nfam):
        recs.append(run_family(rng, variant, idx))
    S = summarise(recs)
    S["seconds"] = time.time() - t0
    S["seed"] = SEEDS[variant]
    S["variant"] = variant
    (OUT / f"b3_{variant}.json").write_text(json.dumps(dict(summary=S, families=recs), indent=1, default=float))
    print(json.dumps(S, indent=1, default=float))


if __name__ == "__main__":
    main()
