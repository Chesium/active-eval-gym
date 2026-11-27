/* Fingerprints of the numbers quoted in t3-structural.md and t3-limits.md (W5-S). The figures compute them live in
   the page (figures/t3-limits.js, figures/t3-radius.js); this test recomputes them with the engine and the figure's
   DOM-free helpers (RL.toolbox.limits) and compares them with the values printed in the stations.

   - targeting-odds: all ODDS.count seeded random families, seeds ODDS.first … ODDS.first + ODDS.count − 1, declared
     before any share was computed (C.examples.randomFamily(seed) with its defaults; scan cap 100(‖K‖_F + 1)).
   - failure-gallery: E5, E5 at the low threshold, E3, E4, unequal steps on E1, the fixed reset, the flat stretch;
     and item 3's counterexample (a fixed radius on the flat-stretch family: coverage drops 0.35 → 0).
   - Corollary stage3_structural on E1 and E1c: the rate bound L, the structural radius s⋆(L) (checked against an
     independent root formula), the parent constants (rebuilt here from the per-pair arrays by their formulas), the
     parent and joint radii, the worked steps printed in the station (bounds, certificates and truths at s = 0.2 for
     E1, s = 0.03 and s_max for E1c), the scan ends s_cert and s_end with the guarantee ratios, and the refinement
     estimates of s⋆(L), s⋆^par and L; all with the engine's corrected s_max (W1-E round 3).
   If an engine change moves one of these numbers, this test fails: update the stations' text and FP together.
   Runtime: about 10 s (the 100 scans). */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const C = require("./_load.js");
require(path.join(__dirname, "..", "figures", "t3-limits.js"));
const L = globalThis.RL.toolbox.limits;

const close = (got, want, rel = 1e-7, abs = 1e-12) =>
  assert.ok(got === want || Math.abs(got - want) <= Math.max(abs, rel * Math.abs(want)), `got ${got}, want ${want}`);

// Values as printed (or more digits) in the two stations; regenerate with the W5-S numbers script.
const FP = {
  odds: {
    counts: { domain: 100, turn15: 4, MgtE: 27, dcPos: 70, c1Pos: 98, conflict: 1 },
    dcPosButMle: 43, binds: 0, censored: 1,
    cert: { n: 70, median: 0.23748419534123621, q1: 0.17795671787114498, q3: 0.2952641902627339, min: 0.09996803375332884, max: 0.43335893740911746 },
    endUncensored: { n: 69, median: 0.00799639120687963, min: 0.00002216347842492457, max: 0.19384937245636924 },
    endAtBound: { median: 0.007963943388445312 },
    certOverEnd: { median: 0.03943380117542553 },
    structural: { n: 27, median: 0.8041063079587114, min: 0.19944616443500615, max: 0.9993952850029298 },
    turn: { median: 2.134115031357035, max: 54.43047687541674 },
  },
  structural: {
    E1: { L: 0.011173737482089573, dc: 0.011174066045466873, sMax: 0.30854821359098455, sStar: 0.2863881437364848, sStarL: 0.28638321431703406, parChi2: 0.01804406570431904, parXi3: 0.022679946571385917, sPar: 0.9497371448576246,
      steps: { 0.2: [0.001007521902365809, 0.0017414546665404096, 0.0017746765123616282, 0.006615686972102009, 0.0067657028630031535, 0.006784842837342153] },
      sCert: 0.7295544854891474, sEnd: 0.9745623939776753, err: { struct: 0.0000024494336161584584, par: 0.00000910898465245058, L: 6.29704621779581e-16 } },
    E1c: { L: 0.09477283547578536, dc: 0.17759930108493738, sMax: 0.0584678768680195, sStar: 0.2856416110167202, sStarL: 0.20652755354652205, parChi2: 0.14540099406115942, parXi3: 0.9875351932747565, sPar: 0.2313092205890871,
      steps: { 0.03: [0.002757255105919309, 0.005288340870574948, 0.005299189664274562, 0.0024365645453460812, 0.002457739890378785, 0.002464899097323059],
        sMax: [0.005014433922643775, 0.010199537450853668, 0.010280441992048472, 0.004361262794694099, 0.004517672294796493, 0.004570164747733085] },
      sCert: 0.6997266692811914, sEnd: 22.896099695814385, err: { struct: 0.000008062254506280286, par: 0.0000028507397868693385, L: 1.9122307223784496e-8 } },
  },
  gallery: {
    e5: { M: 0, epsB: 0.08795432910232112, cdot: 0.03759676196771512 },
    e5low: { M: 0.2229904294554041, epsB: 0.2695879520110272, cdot0: 0.015396638589860519, lambdaStar: 0.5944516397409212 },
    e3: { jump0: 0.046431095956904755, jump1: 0.06242116187240754, spread: 1.5, M: 0.634499273774183 },
    e4: { before: 1, after: 0.5 },
    unequal: { alphaStar: 1.422933588469156, d16at02: -0.0009557786982528071 },
    fixed: { r0: 1.353728726055671, size: 60 },
    flat: { ray: 0.03213001412252068, edge: 0.021085985283145946 },
  },
};

test("targeting-odds: shares and distributions over the declared seeds", () => {
  const recs = [];
  for (let k = 0; k < L.ODDS.count; k++) recs.push(L.oddsFamily(L.ODDS.first + k));
  const S = L.oddsSummary(recs), f = FP.odds;
  assert.equal(S.n, L.ODDS.count);
  for (const r of S.rows) assert.equal(r.count, f.counts[r.key], `count ${r.key}`);
  assert.equal(S.dcPosButMle, f.dcPosButMle);
  assert.equal(S.binds, f.binds);
  assert.equal(S.censored, f.censored);
  for (const grp of ["cert", "endUncensored", "endAtBound", "certOverEnd", "structural", "turn"]) {
    for (const [k, v] of Object.entries(f[grp])) (k === "n" ? assert.equal(S[grp][k], v, `${grp}.n`) : close(S[grp][k], v));
  }
});

test("Corollary stage3_structural on E1 and E1c: rate bound, structural, parent and joint radii", () => {
  for (const name of ["E1", "E1c"]) {
    const { family, K } = C.examples.pinned(name), cs = C.constants(family, K, { perPair: false }), w = FP.structural[name];
    close(cs.arms.rateBound, w.L); close(cs.cdotDiff, w.dc); close(cs.sMax, w.sMax); close(cs.sStar, w.sStar);
    close(cs.structural.sStar, w.sStarL); close(cs.parent.chi2, w.parChi2); close(cs.parent.Xi3, w.parXi3); close(cs.parent.sStar, w.sPar);
    // the structural radius is the positive root of Ξ₃s² + χ₂s − L (computed here by the textbook formula, not the
    // engine's), and it is not larger than s⋆ (the root grows with its constant term)
    const root = (d, chi, xi) => (-chi + Math.sqrt(chi * chi + 4 * xi * d)) / (2 * xi);
    close(root(cs.arms.rateBound, cs.chi2, cs.Xi3), cs.structural.sStar, 1e-10);
    close(root(cs.arms.cdot1, cs.parent.chi2, cs.parent.Xi3), cs.parent.sStar, 1e-10);
    // the parent constants rebuilt from the per-pair arrays: χ₂ᵖᵃʳ = 𝒦₁ − ½⟨φ″(Ĵ)a₁²⟩ and
    // Ξ₃ᵖᵃʳ = 𝒯₁ + ½⟨|φ″(Ĵ)|Λˢᑫ₁⟩ + ⅙⟨φ̄₃Λ₁³⟩; arm 0's half plus arm 1's half gives χ₂ and Ξ₃
    const pp = C.constants(family, K).perPair;
    let K1 = 0, K0 = 0, c1 = 0, c0 = 0, T1 = 0, T0 = 0, x1 = 0, x0 = 0;
    const T = C.constants(family, K).perNode;
    for (let p = 0; p < pp.weight.length; p++) {
      const wt = pp.weight[p], k = (p / pp.nd) | 0;
      K1 += wt * pp.omega[p] * pp.k1[p]; K0 += wt * pp.omega[p] * pp.k0[p];
      c1 += wt * pp.phi2[p] * pp.a1[p] ** 2; c0 += wt * pp.phi2[p] * pp.a0[p] ** 2;
      T1 += wt * pp.omega[p] * T[k].T1; T0 += wt * pp.omega[p] * T[k].T0;
      x1 += wt * (0.5 * Math.abs(pp.phi2[p]) * pp.LambdaSq1[p] + pp.phiBar3[p] * pp.Lambda1[p] ** 3 / 6);
      x0 += wt * (0.5 * Math.abs(pp.phi2[p]) * pp.LambdaSq0[p] + pp.phiBar3[p] * pp.Lambda0[p] ** 3 / 6);
    }
    close(K1 - 0.5 * c1, cs.parent.chi2, 1e-10); close(T1 + x1, cs.parent.Xi3, 1e-10);
    close((K1 - 0.5 * c1) - (K0 - 0.5 * c0), cs.chi2, 1e-9); close(T1 + x1 + T0 + x0, cs.Xi3, 1e-10);
    // the worked steps printed in the station: structural bound, certificate, truth; parent bound, certificate, truth
    for (const [key, want] of Object.entries(w.steps)) {
      const s = key === "sMax" ? cs.sMax : +key, ce = C.certificate(family, K, s), CK0 = C.coverage(family, K).value;
      const got = [s * cs.arms.rateBound - s * s * cs.chi2 - s ** 3 * cs.Xi3, ce.certDiff, ce.trueDiff,
        s * cs.arms.cdot1 - s * s * cs.parent.chi2 - s ** 3 * cs.parent.Xi3, ce.lower[1] - CK0, ce.true[1] - CK0];
      got.forEach((g, i) => close(g, want[i], 1e-7));
    }
    // the scan ends and the guarantee ratios
    const sc = C.scan(family, K, { sCap: 100 * (C.linalg.normF(K) + 1) });
    close(sc.sCert, w.sCert, 1e-9); close(sc.sEnd, w.sEnd, 1e-7);
    // refinement estimates: doubling the plant nodes, then the directions
    const fT = C.refine(family, { theta: 2 }), fD = C.refine(family, { dirs: 2 });
    const cT = C.constants(fT, K, { perPair: false }), cD = C.constants(fD, K, { perPair: false });
    close(Math.abs(cT.structural.sStar - cs.structural.sStar) + Math.abs(cD.structural.sStar - cs.structural.sStar), w.err.struct, 1e-4, 1e-15);
    close(Math.abs(cT.parent.sStar - cs.parent.sStar) + Math.abs(cD.parent.sStar - cs.parent.sStar), w.err.par, 1e-4, 1e-15);
    close(Math.abs(cT.arms.rateBound - cs.arms.rateBound) + Math.abs(cD.arms.rateBound - cs.arms.rateBound), w.err.L, 1e-2, 1e-14);
    assert.ok(cs.arms.rateBound <= cs.cdotDiff && cs.structural.sStar <= cs.sStar);
    // both lower bounds are positive on the guaranteed range, and the certificate and the truth agree in sign
    const sJ = Math.min(cs.sMax, cs.structural.sStar, cs.parent.sStar), CK = C.coverage(family, K).value;
    for (const s of [0.25 * sJ, 0.5 * sJ, 0.999 * sJ]) {
      const ce = C.certificate(family, K, s);
      const bS = s * cs.arms.rateBound - s * s * cs.chi2 - s ** 3 * cs.Xi3, bP = s * cs.arms.cdot1 - s * s * cs.parent.chi2 - s ** 3 * cs.parent.Xi3;
      assert.ok(bS > 0 && bP > 0, `bounds positive at s = ${s}`);
      assert.ok(ce.certDiff >= bS - 1e-14 && ce.trueDiff >= ce.certDiff - 1e-14, `structural order at s = ${s}`);
      assert.ok(ce.lower[1] - CK >= bP - 1e-14 && ce.true[1] - CK >= ce.lower[1] - CK - 1e-14, `parent order at s = ${s}`);
    }
  }
});

test("failure-gallery: the numbers each panel prints", () => {
  const g = L.gallery, f = FP.gallery;
  const e5 = g.e5();
  close(e5.a.M, f.e5.M); close(e5.a.epsB, f.e5.epsB); close(e5.a.cdot0, f.e5.cdot); close(e5.a.cdot1, f.e5.cdot);
  assert.equal(e5.a.turnNorm, 0);
  const lo = g.e5low(0.62);
  close(lo.a.M, f.e5low.M); close(lo.a.epsB, f.e5low.epsB); close(lo.a.cdot0, f.e5low.cdot0); close(lo.a.cdot1, -f.e5low.cdot0); close(lo.lambdaStar, f.e5low.lambdaStar);
  assert.equal(g.e5low(0.59).a.turnNorm, 0);
  const e3 = g.e3();
  close(e3.jump[0], f.e3.jump0); close(e3.jump[1], f.e3.jump1); close(e3.spread, f.e3.spread); close(e3.a.M, f.e3.M);
  assert.deepEqual([e3.cov(0, 0.05), e3.cov(1, 0.05)], [1, 0.5]);
  const e4 = g.e4();
  assert.equal(e4.covBefore, f.e4.before); assert.equal(e4.covAfter, f.e4.after);
  const un = g.unequal();
  close(un.alphaStar, f.unequal.alphaStar); close(un.diff(0.2, 1.6), f.unequal.d16at02);
  const fx = g.fixed();
  close(fx.F.r0, f.fixed.r0); assert.equal(fx.size, f.fixed.size); assert.equal(fx.applicable, false);
  const fl = g.flat();
  close(fl.ray, f.flat.ray, 1e-9); close(fl.edge, f.flat.edge, 1e-6);
});

test("t3-limits item 3: with a fixed radius, coverage can jump (flat stretch, one direction, radius 1.3537)", () => {
  // The flat-stretch family with the start radius fixed at the Rayleigh 0.6-quantile and the single direction (1, 0).
  // Along that family's own background direction, the coverage drops from the stretch's mass, 0.7/2 = 0.35, to 0 at
  // s ≈ 2.18874: the whole stretch [0.5, 1.2] crosses h/r0² at once (math review M5, L-1; M5-b, N-5).
  const ff = L.flatFamily(), r0 = C.radial.rayleigh(1).quantile(L.FIXED.quantile);
  close(r0, FP.gallery.fixed.r0);
  const one = C.withParams(ff.family, { reset: { directions: C.directions.list([[1, 0]]), radial: C.radial.fixed(r0) } });
  const D = C.arms(ff.family, ff.K).D0hat, at = (s) => C.edge(one, ff.K.map((r, i) => r.map((v, j) => v + s * D[i][j]))).coverage;
  assert.ok(Math.abs(at(2.1887) - 0.35) < 0.02, `coverage just before the jump: ${at(2.1887)}`);
  assert.equal(at(2.1888), 0);
  // the jump point, by bisection on "coverage > 0"
  let lo = 2.185, hi = 2.19;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (at(m) > 0) lo = m; else hi = m; }
  close(lo, 2.18874314, 1e-7);
});
