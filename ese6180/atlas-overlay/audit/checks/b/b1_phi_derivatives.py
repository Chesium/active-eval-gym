"""B1. Check the report's phi', phi'', phi''' formulas (Per-direction constants paragraph).

(1) Symbolic, for a generic C^2 radial density f (sympy, F' = f).
(2) Symbolic, for the Rayleigh radius: closed form in u = c/Q and its critical points.
(3) Finite differences of phi on random (h, sig2, Q), deterministic seed.
(4) Annulus bookkeeping: Q in [q/2, 3q/2]  <=>  R in [sqrt(2/3), sqrt(2)] * sbar.
Writes out/b1_phi_derivatives.json.
"""

import json
from pathlib import Path

import numpy as np
import sympy as sp

import stage3_lib as L

OUT = Path(__file__).with_name("out")
OUT.mkdir(exist_ok=True)
SEED = 20261123
res = {}

# (1) generic density --------------------------------------------------------
Q, h = sp.symbols("Q h", positive=True)
F = sp.Function("F")
R = sp.sqrt(h / Q)
phi = F(R)
r = sp.symbols("r", positive=True)
f0 = sp.diff(F(r), r)
f1 = sp.diff(F(r), r, 2)
f2 = sp.diff(F(r), r, 3)
rep1 = -f0 * r**3 / (2 * h)
rep2 = r**5 * (r * f1 + 3 * f0) / (4 * h**2)
rep3 = -(r**7) * (r**2 * f2 + 9 * r * f1 + 15 * f0) / (8 * h**3)
generic = {}
for k, rep in ((1, rep1), (2, rep2), (3, rep3)):
    d = sp.diff(phi, Q, k).doit()
    diff = sp.simplify(d - rep.subs(r, R).doit())
    generic[f"phi^({k}) - report"] = str(diff)
res["generic_density_symbolic"] = generic

# (2) Rayleigh closed form ----------------------------------------------------
c, u, s2 = sp.symbols("c u sigma2", positive=True)
phiR = 1 - sp.exp(-c / Q)
closed = {
    1: -(u**2) / c * sp.exp(-u),
    2: u**3 * (2 - u) / c**2 * sp.exp(-u),
    3: -(u**4) * (u**2 - 6 * u + 6) / c**3 * sp.exp(-u),
}
ray = {}
for k in (1, 2, 3):
    d = sp.diff(phiR, Q, k)
    ray[f"phi^({k}) closed form check"] = str(sp.simplify(d - closed[k].subs(u, c / Q)))
# report formulas with f = Rayleigh density, c = h / (2 sigma2)
fR = r / s2 * sp.exp(-(r**2) / (2 * s2))
subs_f = {f0: fR, f1: sp.diff(fR, r), f2: sp.diff(fR, r, 2)}
for k, rep in ((1, rep1), (2, rep2), (3, rep3)):
    expr = rep.subs({f2: subs_f[f2]}).subs({f1: subs_f[f1]}).subs({f0: subs_f[f0]})
    expr = expr.subs(r, sp.sqrt(h / Q))
    target = sp.diff(1 - sp.exp(-h / (2 * s2 * Q)), Q, k)
    ray[f"report phi^({k}) with Rayleigh f minus exact"] = str(sp.simplify(expr - target))
# critical points used for exact suprema
g2 = u**3 * (2 - u) * sp.exp(-u)
g3 = u**4 * (u**2 - 6 * u + 6) * sp.exp(-u)
ray["d/du g2 / exp(-u)"] = str(sp.factor(sp.simplify(sp.diff(g2, u) * sp.exp(u))))
ray["d/du g3 / exp(-u)"] = str(sp.factor(sp.simplify(sp.diff(g3, u) * sp.exp(u))))
ray["g3 critical points (numeric)"] = [float(x) for x in L._G3_CRIT]
ray["global sup_u |g2|"] = float(max(abs(L._g2(L._G2_CRIT))))
ray["global sup_u |g3|"] = float(max(abs(L._g3(np.concatenate([L._G3_CRIT, [0.0]])))))
res["rayleigh_symbolic"] = ray

# (3) numerical differentiation ---------------------------------------------------
# mpmath (40 digits) numerical differentiation of the CDF composition F(sqrt(h/Q)), all three
# orders; independent of both the report's formulas and the closed form.
import mpmath as mp

mp.mp.dps = 40
rng = np.random.default_rng(SEED)
worst = {1: 0.0, 2: 0.0, 3: 0.0}
worst_closed = {1: 0.0, 2: 0.0, 3: 0.0}
for _ in range(500):
    hh = float(np.exp(rng.normal()))
    sg = float(np.exp(rng.normal(scale=0.5)))
    QQ = float(np.exp(rng.normal()))
    cc = hh / (2 * sg)
    Fm = lambda x: 1 - mp.exp(-(mp.sqrt(mp.mpf(hh) / x) ** 2) / (2 * mp.mpf(sg)))  # noqa: E731
    rep = L.phi_derivs_report(np.array(QQ), hh, sg)
    clo = L.phi_derivs_closed(np.array(QQ), cc)
    for k in (1, 2, 3):
        ref = float(mp.diff(Fm, mp.mpf(QQ), k))
        scale = max(abs(ref), 1e-12)
        worst[k] = max(worst[k], abs(float(rep[k - 1]) - ref) / scale)
        worst_closed[k] = max(worst_closed[k], abs(float(clo[k - 1]) - ref) / scale)
res["report_formula_vs_mpmath_diff_max_rel_err"] = worst
res["closed_form_vs_mpmath_diff_max_rel_err"] = worst_closed

# (4) annulus bookkeeping -------------------------------------------------------
qq = 0.7
hh = 1.3
sbar = np.sqrt(hh / qq)
res["annulus"] = {
    "R at Q=3q/2 over sbar": float(np.sqrt(hh / (1.5 * qq)) / sbar),
    "sqrt(2/3)": float(np.sqrt(2 / 3)),
    "R at Q=q/2 over sbar": float(np.sqrt(hh / (0.5 * qq)) / sbar),
    "sqrt(2)": float(np.sqrt(2)),
}

(OUT / "b1_phi_derivatives.json").write_text(json.dumps(res, indent=2))
print(json.dumps(res, indent=2))
