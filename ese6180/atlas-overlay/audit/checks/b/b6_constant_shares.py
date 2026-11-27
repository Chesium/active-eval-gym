"""B6. Where the slack is: shares of the terms in Xi2 and Xi3 (iso stream, first 60 families).

Xi3 = [T0 + T1]  +  [1/2 <|phi''(q)| (varpi0 + varpi1)>]  +  [1/6 <Phi3 (Lam0^3 + Lam1^3)>]
Xi2 = [K1 - K0]  +  [s_max (T0 + T1)]  +  [1/2 (Phi0 + Phi1)]
Also: s_star with the Phi windows shrunk to the arm-specific range |Q - q| <= s_max Lambda_i
(an optional tightening; the report's window [q/2, 3q/2] is valid but wider).
Writes out/b6_constant_shares.json.
"""

import json
from pathlib import Path

import numpy as np

import b3_radius_theorem as B3
import stage3_lib as L

OUT = Path(__file__).with_name("out")


def main(nfam=60):
    rng = np.random.default_rng(B3.SEEDS["iso"])
    rows = []
    for idx in range(nfam):
        fam, dense, train, info = B3.make_family(rng, "iso")
        h = B3.median_threshold(fam)
        D0, D1, b, _ = B3.training_directions(rng, fam, train, h, idx)
        Dh = [D0 / np.linalg.norm(D0), D1 / np.linalg.norm(D1)]
        smax = L.admissible_smax(fam, Dh)
        pc = L.per_direction_constants(fam, h, Dh, smax)
        ag = L.radius_constants(fam, pc, smax)
        A = fam.avg
        x3 = [ag["T0"] + ag["T1"],
              0.5 * A(np.abs(pc["phi2q"]) * (pc["varpi0"] + pc["varpi1"])),
              A(pc["Phi3"] * (pc["Lam0"] ** 3 + pc["Lam1"] ** 3)) / 6]
        x2 = [ag["K1"] - ag["K0"], smax * (ag["T0"] + ag["T1"]), 0.5 * (ag["Phi0"] + ag["Phi1"])]
        dc = ag["cdot1"] - ag["cdot0"]
        sst = L.s_star(dc, ag["chi2"], ag["Xi3"])
        # arm-specific Phi windows: Q in [q - s_max Lam_i, q + s_max Lam_i] (within [q/2, 3q/2])
        P3 = []
        for i in (0, 1):
            frac = smax * pc[f"Lam{i}"] / fam.q
            lo, hi = 1 - frac, 1 + frac
            _, P3i = L.Phi_exact(fam.q, pc["c"], lo_frac=lo, hi_frac=hi)
            P3.append(P3i)
        x3b = x3[:2] + [A(P3[0] * pc["Lam0"] ** 3 + P3[1] * pc["Lam1"] ** 3) / 6]
        sst_b = L.s_star(dc, ag["chi2"], sum(x3b))
        rows.append(dict(index=idx, dc=dc, Xi3_shares=[v / sum(x3) for v in x3],
                         Xi2_terms=x2, s_star=sst, s_star_armwindow=sst_b))
    pos = [r for r in rows if r["dc"] > 0]
    med = lambda v: float(np.median(v))  # noqa: E731
    S = {
        "families": nfam, "dc>0": len(pos),
        "median share of Xi3: tail T": med([r["Xi3_shares"][0] for r in rows]),
        "median share of Xi3: varpi term": med([r["Xi3_shares"][1] for r in rows]),
        "median share of Xi3: Phi3 Lambda^3 term": med([r["Xi3_shares"][2] for r in rows]),
        "median share of positive part of Xi2 from 1/2(Phi0+Phi1)": med(
            [r["Xi2_terms"][2] / (r["Xi2_terms"][1] + r["Xi2_terms"][2]) for r in rows]),
        "median s_star(arm window)/s_star": med([r["s_star_armwindow"] / r["s_star"] for r in pos]),
    }
    (OUT / "b6_constant_shares.json").write_text(json.dumps(dict(summary=S, families=rows), indent=1))
    print(json.dumps(S, indent=1))


if __name__ == "__main__":
    main()
