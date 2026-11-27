"""B5. '-chi2 is the exact second-order coefficient of the true coverage difference', in 40 digits.

For selected families of b3's streams (replayed with the same seeds; the same directions, direction
weights nu, Rayleigh scales and plant weights as b3), compute in mpmath
  f(s) = [C_J(K + s Dhat_1) - C_J(K + s Dhat_0) - s * dc] / s^2
for s = 10^-3 ... 10^-10 and compare with -chi2 from the report's formula (same quadrature).
The prediction is |f(s) + chi2| = O(s). Writes out/b5_chi2_highprec.json.
"""

import json
from pathlib import Path

import mpmath as mp
import numpy as np

import b3_radius_theorem as B3

OUT = Path(__file__).with_name("out")
mp.mp.dps = 40
# first families of iso/cont; every aniso/grid family whose float64 chi2 fit was off by > 1%;
# in iso, the five worst such fits and the one float-unresolvable family (93)
PLAN = {"iso": [0, 1, 2, 3, 48, 93, 101, 108, 111, 129], "cont": [0, 1], "aniso": [5, 17, 51],
        "grid": [8, 26, 30]}


def M(x):
    return mp.matrix(np.atleast_2d(np.asarray(x, dtype=float)).tolist())


def cost(A, B, K, Qc, Rc, H):
    G = A - B * K
    W = Qc + K.T * Rc * K
    S = mp.zeros(2, 2)
    for _ in range(H):
        S = W + G.T * S * G
    return S


def coeffs(A, B, K, Qc, Rc, H, D):
    G = A - B * K
    E = -(B * D)
    W0 = Qc + K.T * Rc * K
    W1 = K.T * Rc * D + D.T * Rc * K
    W2 = D.T * Rc * D
    S0, S1, S2 = mp.zeros(2, 2), mp.zeros(2, 2), mp.zeros(2, 2)
    for _ in range(H):
        S0, S1, S2 = (W0 + G.T * S0 * G,
                      W1 + G.T * S1 * G + E.T * S0 * G + G.T * S0 * E,
                      W2 + G.T * S2 * G + E.T * S1 * G + G.T * S1 * E + E.T * S0 * E)
    return S0, S1, S2


def qf(Mx, x):
    return (x.T * Mx * x)[0]


def main():
    out = {}
    for variant, wanted in PLAN.items():
        rng = np.random.default_rng(B3.SEEDS[variant])
        rows = []
        for idx in range(max(wanted) + 1):
            fam, dense, train, info = B3.make_family(rng, variant)
            h = B3.median_threshold(fam)
            D0, D1, b, _ = B3.training_directions(rng, fam, train, h, idx)
            if idx not in wanted:
                continue
            Dh = [M(D0 / np.linalg.norm(D0)), M(D1 / np.linalg.norm(D1))]
            K, Qc, Rc, H = M(fam.K), M(fam.Qc), M(fam.Rc), fam.H
            hh = mp.mpf(h)
            X = [mp.matrix([[mp.cos(mp.mpf(float(a)))], [mp.sin(mp.mpf(float(a)))]]) for a in fam.angles]
            plants = []
            for p in range(fam.A.shape[0]):
                A, B = M(fam.A[p]), M(fam.B[p])
                cs = [hh / (2 * mp.mpf(float(v))) for v in fam.sig2[p]]
                nus = [mp.mpf(float(v)) for v in fam.nu[p]]
                S = [coeffs(A, B, K, Qc, Rc, H, D) for D in Dh]
                plants.append((A, B, cs, nus, mp.mpf(float(fam.wtheta[p])), S))
            dc = chi2 = mp.mpf(0)
            for (A, B, cs, nus, wp, S) in plants:
                for x, c, nu in zip(X, cs, nus):
                    q = qf(S[0][0], x)
                    u = c / q
                    w = u**2 / c * mp.exp(-u)
                    ph2 = u**3 * (2 - u) / c**2 * mp.exp(-u)
                    a = [-qf(S[i][1], x) for i in (0, 1)]
                    k = [qf(S[i][2], x) for i in (0, 1)]
                    dc += wp * nu * w * (a[1] - a[0])
                    chi2 += wp * nu * (w * (k[1] - k[0]) - ph2 * (a[1] ** 2 - a[0] ** 2) / 2)

            def cov_diff(s):
                tot = mp.mpf(0)
                for (A, B, cs, nus, wp, S) in plants:
                    P = [cost(A, B, K + s * Dh[i], Qc, Rc, H) for i in (0, 1)]
                    for x, c, nu in zip(X, cs, nus):
                        Q1, Q0 = qf(P[1], x), qf(P[0], x)
                        tot += wp * nu * (mp.exp(-c / Q0) - mp.exp(-c / Q1))
                return tot

            fs = {}
            for e in range(3, 11):
                s = mp.mpf(10) ** (-e)
                f = (cov_diff(s) - s * dc) / s**2
                fs[f"1e-{e}"] = float(f + chi2)
            rows.append(dict(index=idx, dc=float(dc), chi2=float(chi2),
                             f_plus_chi2_by_s=fs,
                             ratio_last_two=float(fs["1e-9"] / fs["1e-10"]) if fs["1e-10"] != 0 else None))
            print(variant, idx, rows[-1])
        out[variant] = rows
    (OUT / "b5_chi2_highprec.json").write_text(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
