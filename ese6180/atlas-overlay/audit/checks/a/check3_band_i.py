"""Check 3: Lemma stage3_band (i) on a finite training grid.

Seed 20261125. For random 2-state/1-input and 3-state/2-input affine families, draw a finite
grid of N conditions (theta_k, x_k) with random positive weights nu = q_base. Then compare

    grad_K C^nu_w(K) = -(nu(B) / (2w)) E_nu[g_z | B],     B = {|J_{H,K} - h| <= w},

with central finite differences of the ramp-smoothed coverage
C^nu_w(K~) = sum_k nu_k psi_w(h - J_{H,K~}(z_k)). Also report the positive factor in
-b = (2w / q_base(B)) grad C^{q_base}_w. The finite-difference step is chosen so that no
grid point crosses a band edge (the script asserts this).
"""

import numpy as np

from a_common import basis, gain_grad_from_dP, quad_form, random_affine_family


def psi(t, w):
    return np.clip((t + w) / (2 * w), 0.0, 1.0)


def main():
    rng = np.random.default_rng(20261125)
    print("Check 3: Lemma stage3_band(i), finite grid, central differences")
    print("  %-4s %-6s %-5s %-6s %-9s %-11s %-12s %-12s" % ("case", "(n,m)", "N", "w/h", "nu(B)", "edge gap", "rel err", "factor"))
    worst = 0.0
    case = 0
    for (n, m) in [(2, 1), (3, 2)]:
        for rep in range(6):
            fam = random_affine_family(rng, n=n, m=m)
            N = 300
            th = rng.uniform(-1, 1, size=N)
            x = rng.normal(size=(N, n))
            nu = rng.uniform(0.1, 1.0, size=N)
            nu /= nu.sum()
            mod = fam.model(th)
            J = quad_form(mod["P"], x)
            g = gain_grad_from_dP(mod["dP"], x, m, n)
            h = float(np.median(J))
            w = [0.05, 0.2, 0.5][rep % 3] * h
            band = np.abs(J - h) <= w
            edge_gap = np.min(np.abs(np.abs(J - h) - w))
            nuB = nu[band].sum()
            b_cond = np.einsum("k,kij->ij", nu * band, g) / nuB
            formula = -nuB / (2 * w) * b_cond
            # finite differences with a step small enough that no point crosses an edge
            delta = 1e-6
            fd = np.zeros((m, n))
            for E in basis(m, n):
                Jp = quad_form(fam.model(th, K=fam.K + delta * E)["P"], x)
                Jm = quad_form(fam.model(th, K=fam.K - delta * E)["P"], x)
                for Jx in (Jp, Jm):
                    assert np.array_equal(np.abs(Jx - h) <= w, band), "an edge was crossed"
                Cp = np.sum(nu * psi(h - Jp, w))
                Cm = np.sum(nu * psi(h - Jm, w))
                fd += (Cp - Cm) / (2 * delta) * E
            rel = np.linalg.norm(fd - formula) / np.linalg.norm(formula)
            worst = max(worst, rel)
            factor = 2 * w / nuB  # -b = factor * grad C^{q_base}_w
            chk = np.linalg.norm(-b_cond - factor * formula) / np.linalg.norm(b_cond)
            assert chk < 1e-12
            print("  %-4d (%d,%d)  %-5d %-6.2f %-9.4f %-11.2e %-12.2e %-12.4g" % (case, n, m, N, w / h, nuB, edge_gap, rel, factor))
            case += 1
    print("  worst relative error %.2e; -b = (2w/q_base(B)) grad C_w held exactly in every case" % worst)


if __name__ == "__main__":
    main()
