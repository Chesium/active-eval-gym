/* Core checks of RL.coverage: cost recursion, gradients, coverage and its derivatives, edge form, turn identity,
   Lemma stage3_band, Rayleigh closed forms and quadrature. Run: node --test ese6180/atlas-overlay/tests/ */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("./_load.js");
const L = C.linalg;

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} (|diff| ${Math.abs(a - b)} > ${tol})`);
const maxAbsDiff = (A, B) => Math.max(...A.flat().map((v, i) => Math.abs(v - B.flat()[i])));
const flat = (M) => M.flat();
const bump = (K, a, b, d) => K.map((row, i) => row.map((v, j) => (i === a && j === b ? v + d : v)));

// Shared fixtures (seeded; built once).
const E1 = C.examples.doubleIntegrator({ dt: 0.5, massLo: 0.5, massHi: 2, drag: 0.4, R: 0.1, H: 5, K: [[0.5, 0.8]], coverageTarget: 0.5, wRel: 0.2, N: 32, directions: 64 });
const RANDOM = [
  C.examples.randomFamily(11, { n: 2, m: 1 }),
  C.examples.randomFamily(12, { n: 2, m: 2 }),
  C.examples.randomFamily(13, { n: 3, m: 1, directions: 96 }),
  C.examples.randomFamily(14, { n: 3, m: 2, directions: 96 }),
];

test("P_H: recursion equals the direct sum Σ (Gᵗ)ᵀ W Gᵗ", () => {
  for (const { family, K } of [E1, ...RANDOM, C.examples.threePlant()]) {
    for (const nd of family.plant.nodes.slice(0, 6)) {
      const P = C.costMatrix(family, K, nd.theta), D = C.costMatrixDirect(family, K, nd.theta);
      const scl = Math.max(1, ...D.flat().map(Math.abs));
      assert.ok(maxAbsDiff(P, D) <= 1e-12 * scl, `${family.name} θ=${nd.theta}`);
      // and the per-K state agrees
      const st = C.nodes(family, K).find((x) => x.theta === nd.theta);
      assert.ok(maxAbsDiff(st.P, D) <= 1e-12 * scl);
    }
  }
});

test("g_z = ∇_K J: exact first-order coefficients match central finite differences", () => {
  const r = C.rng(101);
  for (const { family, K } of [E1, ...RANDOM]) {
    for (let t = 0; t < 4; t++) {
      const nd = family.plant.nodes[r.int(family.plant.nodes.length)];
      const x = Array.from({ length: family.n }, () => r.normal());
      const g = C.gradient(family, K, nd.theta, x);
      const d = 1e-6;
      for (let a = 0; a < family.m; a++) for (let b = 0; b < family.n; b++) {
        const fd = (C.cost(family, bump(K, a, b, d), nd.theta, x) - C.cost(family, bump(K, a, b, -d), nd.theta, x)) / (2 * d);
        close(g[a][b], fd, 1e-6 * (1 + Math.abs(fd)), `${family.name} g[${a}][${b}]`);
      }
    }
  }
});

test("∇C_J (ray form) matches finite differences in K, and f_J(h) matches finite differences in h", () => {
  for (const { family, K } of [E1, ...RANDOM]) {
    const cv = C.coverage(family, K);
    const d = 1e-5;
    for (let a = 0; a < family.m; a++) for (let b = 0; b < family.n; b++) {
      const fd = (C.coverage(family, bump(K, a, b, d)).value - C.coverage(family, bump(K, a, b, -d)).value) / (2 * d);
      close(cv.grad[a][b], fd, 1e-7 * (1 + Math.abs(fd)), `${family.name} ∇C[${a}][${b}]`);
    }
    const dh = 1e-5 * family.h;
    const fdh = (C.coverage(family, K, { h: family.h + dh }).value - C.coverage(family, K, { h: family.h - dh }).value) / (2 * dh);
    close(cv.fJ, fdh, 1e-7 * (1 + Math.abs(fdh)), `${family.name} f_J`);
    // ∇C = -f_J ḡ_h
    assert.ok(maxAbsDiff(cv.grad, L.scale(cv.gbar, -cv.fJ)) <= 1e-14 * (1 + L.normF(cv.grad)));
  }
});

test("C_J (ray form) agrees with seeded Monte Carlo within 4 standard errors plus the quadrature error", () => {
  const { family, K } = E1;
  const cv = C.coverage(family, K), mc = C.monteCarloCoverage(family, K, { samples: 200000, seed: 20261123 });
  const qe = C.quadError(family, K).errors.coverage;
  assert.ok(Math.abs(cv.value - mc.estimate) <= 4 * mc.stderr + qe, `ray ${cv.value} MC ${mc.estimate} ± ${mc.stderr}`);
  // A random n = 3 family as well.
  const f3 = RANDOM[2];
  const c3 = C.coverage(f3.family, f3.K), m3 = C.monteCarloCoverage(f3.family, f3.K, { samples: 100000, seed: 7 });
  const q3 = C.quadError(f3.family, f3.K).errors.coverage;
  assert.ok(Math.abs(c3.value - m3.estimate) <= 4 * m3.stderr + q3, `n=3: ray ${c3.value} MC ${m3.estimate}`);
});

test("edge form (θ-slicing) agrees with the ray form; fixed-radius edge gradient matches finite differences", () => {
  const ex = C.examples.doubleIntegrator({ dt: 0.5, massLo: 0.5, massHi: 2, drag: 0.4, R: 0.1, H: 5, K: [[0.5, 0.8]], coverageTarget: 0.5, wRel: 0.2, N: 64, directions: 32 });
  const ray = C.coverage(ex.family, ex.K), edge = C.edge(ex.family, ex.K);
  close(edge.fJ, ray.fJ, 1e-7 * ray.fJ, "f_J edge vs ray");
  assert.ok(maxAbsDiff(edge.fJgbar, ray.fJgbar) <= 1e-7 * L.normF(ray.fJgbar), "f_J ḡ_h edge vs ray");
  assert.equal(edge.adaptive.unconverged, 0);
  // A non-uniform density: Beta(2,2) on [0.5, 2].
  const dens = (t) => (t < 0.5 || t > 2 ? 0 : (6 * (t - 0.5) * (2 - t)) / 1.5 ** 3);
  const fb = C.family(Object.assign({}, ex.family.params, { plant: C.plants.interval({ lo: 0.5, hi: 2, N: 64, density: dens }) }));
  const rb = C.coverage(fb, ex.K), eb = C.edge(fb, ex.K);
  close(eb.fJ, rb.fJ, 1e-7 * rb.fJ, "Beta density f_J");
  assert.ok(maxAbsDiff(eb.fJgbar, rb.fJgbar) <= 1e-7 * L.normF(rb.fJgbar));
  // Fixed radius: the ray form has no gradient, but the edge form gives f_J and ∇C, which must match finite
  // differences of the exact (θ-sliced) coverage.
  const ff = C.family(Object.assign({}, ex.family.params, { reset: { directions: ex.family.dirs, radial: C.radial.fixed(1.2) } }));
  assert.equal(C.coverage(ff, ex.K).fJ, null);
  const e0 = C.edge(ff, ex.K), d = 1e-6;
  for (let b = 0; b < 2; b++) {
    const fd = (C.edge(ff, bump(ex.K, 0, b, d)).coverage - C.edge(ff, bump(ex.K, 0, b, -d)).coverage) / (2 * d);
    close(e0.grad[0][b], fd, 1e-6 * (1 + Math.abs(fd)), `fixed radius ∇C[0][${b}]`);
  }
  const dh = 1e-6 * ff.h;
  const fdh = (C.edge(ff, ex.K, { h: ff.h + dh }).coverage - C.edge(ff, ex.K, { h: ff.h - dh }).coverage) / (2 * dh);
  close(e0.fJ, fdh, 1e-6 * (1 + fdh), "fixed radius f_J");
  // Roots at one start: each satisfies J(θ*, x) = h, with weight density/|∂_θ J|.
  const roots = C.edgeRoots(ex.family, ex.K, [1.3, -0.4]);
  for (const rt of roots) { close(rt.J, ex.family.h, 1e-10 * ex.family.h, "edge root"); close(rt.weight, rt.density / Math.abs(rt.dJdtheta), 1e-15, "weight"); }
});

test("Lemma stage3_turn: D₁ = (1-λ)D₀ - λb, and ā₁ - ā₀ = M_λ‖D̂₁ - D̂₀‖ to 1e-12; band rate nondecreasing in λ", () => {
  for (const { family, K } of [E1, ...RANDOM, C.examples.threePlant(), C.examples.twoReset()]) {
    const a = C.arms(family, K);
    if (!a.b) continue;
    assert.ok(a.D1check <= 1e-13 * (1 + a.normD1), `${family.name}: D₁ vs -∇F_q`);
    assert.ok(Math.abs(a.turnIdentityResidual) <= 1e-12, `${family.name}: turn identity residual ${a.turnIdentityResidual}`);
    assert.ok(a.abar1 - a.abar0 >= -1e-15);
    let prev = -Infinity;
    for (let l = 0.02; l < 1; l += 0.02) { const v = C.bandRate(family, K, l); if (v == null) continue; assert.ok(v >= prev - 1e-13, `${family.name} λ=${l}`); prev = v; }
  }
});

test("Corollary stage3_rate: (i) ċ₁ - ċ₀ ≥ f_J‖turn‖(M_λ - ε_B); (ii) above the threshold, ċ₁ > 0 > ċ₀", () => {
  let conflictSeen = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const { family, K } = C.examples.randomFamily(seed, { directions: 32, N: 8 });
    const a = C.arms(family, K);
    if (a.cdotDiff == null) continue;
    assert.ok(a.cdotDiff >= a.rateBound - 1e-13, `seed ${seed}: ${a.cdotDiff} < ${a.rateBound}`);
    // The aggregate ⟨w a_i⟩ of the per-direction constants equals ċ(D̂_i).
    if (seed <= 40) {
      const cs = C.constants(family, K, { perPair: false });
      close(cs.cdot[0], a.cdot0, 1e-12 * (1 + Math.abs(a.cdot0)), "ċ₀ = ⟨w a₀⟩");
      close(cs.cdot[1], a.cdot1, 1e-12 * (1 + Math.abs(a.cdot1)), "ċ₁ = ⟨w a₁⟩");
    }
    if (a.conflict && a.conflict.applicable) {
      conflictSeen++;
      const lam = a.conflict.lambdaThreshold + 0.5 * (1 - a.conflict.lambdaThreshold);
      const b = C.arms(family, K, { lambda: lam });
      assert.ok(b.cdot1 > 0 && b.cdot0 < 0, `seed ${seed}: λ=${lam} gives ċ = (${b.cdot0}, ${b.cdot1})`);
    }
  }
  assert.ok(conflictSeen > 0, "no random family exercised Corollary stage3_rate(ii)");
});

test("Lemma stage3_band (i): ∇C^ν_w = -(ν(B)/2w) E_ν[g | B] on a grid of gains (training law and reference law)", () => {
  const { family, K } = E1;
  let checked = 0;
  for (const dk0 of [-0.1, 0, 0.1]) for (const dk1 of [-0.1, 0, 0.1]) {
    const Kg = [[K[0][0] + dk0, K[0][1] + dk1]];
    const a = C.arms(family, Kg);
    const nearEdge = a.costs.some((J) => Math.abs(Math.abs(J - family.h) - a.w) < 1e-4);
    if (nearEdge) continue; // finite differences would cross a ramp kink (declared skip)
    const sc = C.smoothedCoverage(family, Kg, { law: "train" }), d = 1e-6;
    for (let b = 0; b < 2; b++) {
      const fd = (C.smoothedCoverage(family, bump(Kg, 0, b, d), { law: "train" }).value - C.smoothedCoverage(family, bump(Kg, 0, b, -d), { law: "train" }).value) / (2 * d);
      close(sc.grad[0][b], fd, 1e-7 * (1 + Math.abs(fd)), `train ∇C_w[0][${b}] at ${Kg}`);
    }
    // -b is a positive multiple of ∇C^{q_base}_w: ∇C_w = -(q_base(B)/2w) b
    if (a.b) assert.ok(maxAbsDiff(sc.grad, L.scale(a.b, -a.bandMass / (2 * a.w))) <= 1e-13 * (1 + L.normF(sc.grad)));
    checked++;
  }
  assert.ok(checked >= 6, `only ${checked} grid gains were away from the ramp kinks`);
  // Reference law: the gradient formula and finite differences; and ∫ f_J dτ over the band equals μ(B).
  const sr = C.smoothedCoverage(family, K, { law: "reference" }), d = 1e-6;
  for (let b = 0; b < 2; b++) {
    const fd = (C.smoothedCoverage(family, bump(K, 0, b, d), { law: "reference" }).value - C.smoothedCoverage(family, bump(K, 0, b, -d), { law: "reference" }).value) / (2 * d);
    close(sr.grad[0][b], fd, 1e-7 * (1 + Math.abs(fd)), `reference ∇C_w[0][${b}]`);
  }
  const gl = C.gaussLegendre(24, family.h - family.train.w, family.h + family.train.w);
  const intF = gl.x.reduce((s, t, i) => s + gl.w[i] * C.coverage(family, K, { h: t }).fJ, 0);
  close(intF, sr.bandMass, 1e-10, "∫ f_J over the band = μ(band)");
});

test("Rayleigh closed forms: rayInto/phiInto equal the report's generic formulas; φ' φ'' φ''' match finite differences", () => {
  const rl = C.radial.rayleigh(1.3), h = 2.7, fam = C.family(Object.assign({}, E1.family.params, { h, reset: { directions: E1.family.dirs, radial: rl } }));
  const out = new Float64Array(3), out2 = new Float64Array(3);
  for (const q of [0.05, 0.3, 1, 2.2, 7, 40]) {
    const p = C.phi(fam, q);
    rl.rayInto(h, q, out); rl.phiInto(h, q, out2);
    const R = Math.sqrt(h / q);
    close(out[0], rl.F(R), 1e-15, "F");
    close(out[1], (rl.f(R) * R) / (2 * h), 1e-14 * (1 + out[1]), "f R/2h");
    close(out[2], -p.d1, 1e-14 * (1 + out[2]), "w = -φ'");
    close(out2[1], p.d2, 1e-12 * (1 + Math.abs(p.d2)), "φ''");
    close(out2[2], p.d3, 1e-12 * (1 + Math.abs(p.d3)), "φ'''");
    const d = 1e-4 * q, ph = (Q) => rl.F(Math.sqrt(h / Q)), dp = (Q) => C.phi(fam, Q).d1, ddp = (Q) => C.phi(fam, Q).d2;
    close(p.d1, (ph(q + d) - ph(q - d)) / (2 * d), 1e-6 * (1 + Math.abs(p.d1)), "φ' FD");
    close(p.d2, (dp(q + d) - dp(q - d)) / (2 * d), 1e-6 * (1 + Math.abs(p.d2)), "φ'' FD");
    close(p.d3, (ddp(q + d) - ddp(q - d)) / (2 * d), 1e-5 * (1 + Math.abs(p.d3)), "φ''' FD");
  }
});

test("φ̄₂, φ̄₃ (report Φ₂, Φ₃): the rigorous Rayleigh suprema dominate a fine grid and are attained (within 1e-6) by it", () => {
  const rl = C.radial.rayleigh(1), h = 1.9;
  const fam = C.family(Object.assign({}, E1.family.params, { h }));
  for (const q of [0.02, 0.1, 0.3, 0.6, 1, 1.5, 3, 10, 50]) {
    const bnd = rl.phiBounds(q, h);
    let m2 = 0, m3 = 0;
    for (let i = 0; i <= 20000; i++) {
      const Q = q / 2 + (q * i) / 20000, p = C.phi(fam, Q);
      m2 = Math.max(m2, Math.abs(p.d2)); m3 = Math.max(m3, Math.abs(p.d3));
    }
    assert.ok(bnd.phiBar2 >= m2 * (1 - 1e-12) && bnd.phiBar2 <= m2 * (1 + 1e-6), `φ̄₂ at q=${q}: ${bnd.phiBar2} vs grid ${m2}`);
    assert.ok(bnd.phiBar3 >= m3 * (1 - 1e-12) && bnd.phiBar3 <= m3 * (1 + 1e-6), `φ̄₃ at q=${q}: ${bnd.phiBar3} vs grid ${m3}`);
  }
  // The numerical path (grid with margin) also dominates the rigorous one.
  const ce = C.constants(E1.family, E1.K), cg = C.constants(E1.family, E1.K, { phiMethod: "grid" });
  ce.perPair.phiBar2.forEach((v, p) => assert.ok(cg.perPair.phiBar2[p] >= v * (1 - 1e-9)));
  ce.perPair.phiBar3.forEach((v, p) => assert.ok(cg.perPair.phiBar3[p] >= v * (1 - 1e-9)));
  assert.match(cg.phiMethod, /numerical/);
  assert.match(ce.phiMethod, /rigorous/);
});

test("linear algebra and quadrature: spectral absolute value, eigen-decomposition, Gauss–Legendre exactness", () => {
  const r = C.rng(5);
  for (let t = 0; t < 200; t++) {
    const n = 2 + (t % 2);
    const A = Array.from({ length: n }, () => Array.from({ length: n }, () => r.normal())), S = L.symPart(A);
    const { values, vectors } = L.eigSym(S);
    // V Λ Vᵀ = S
    const rec = S.map((row, i) => row.map((_, j) => values.reduce((s, lv, k) => s + vectors[i][k] * lv * vectors[j][k], 0)));
    assert.ok(maxAbsDiff(rec, S) <= 1e-12);
    const absS = L.absSym(S), want = S.map((row, i) => row.map((_, j) => values.reduce((s, lv, k) => s + vectors[i][k] * Math.abs(lv) * vectors[j][k], 0)));
    assert.ok(maxAbsDiff(absS, want) <= 1e-12, "absSym");
    assert.ok(L.minEigSym(L.sub(absS, S)) >= -1e-12 && L.minEigSym(L.add(absS, S)) >= -1e-12, "-|S| ⪯ S ⪯ |S|");
  }
  for (const N of [1, 2, 5, 16, 32, 64]) {
    const gl = C.gaussLegendre(N, -0.3, 2.1);
    for (let k = 0; k < 2 * N; k++) {
      const exact = (2.1 ** (k + 1) - (-0.3) ** (k + 1)) / (k + 1);
      close(gl.x.reduce((s, x, i) => s + gl.w[i] * x ** k, 0), exact, 1e-12 * (1 + Math.abs(exact)), `GL N=${N} x^${k}`);
    }
  }
});

test("determinism: the same parameters give bit-identical results", () => {
  const a = C.examples.randomFamily(77), b = C.examples.randomFamily(77);
  const ca = C.constants(a.family, a.K, { perPair: false }), cb = C.constants(b.family, b.K, { perPair: false });
  for (const k of ["sMax", "sStar", "chi2", "Xi2", "Xi3", "cdotDiff"]) assert.equal(ca[k], cb[k], k);
  assert.equal(C.monteCarloCoverage(a.family, a.K, { samples: 1000, seed: 3 }).estimate, C.monteCarloCoverage(b.family, b.K, { samples: 1000, seed: 3 }).estimate);
});

test("performance: one slider update (n=2, H=6, 32 θ nodes, 128 directions) — reported, loose bound", () => {
  const ex = C.examples.doubleIntegrator({ dt: 0.5, massLo: 0.5, massHi: 2, R: 0.1, H: 6, K: [[0.5, 0.8]], coverageTarget: 0.5, wRel: 0.2, N: 32, directions: 128 });
  const { performance } = require("node:perf_hooks");
  // Slider-rate updates use admissibility: "nodes" (s_max from the quadrature nodes only, labelled as such); the
  // default dense admissibility check costs more and is meant for one call per family or gain.
  const fast = { admissibility: "nodes" };
  for (let i = 0; i < 15; i++) C.constants(ex.family, [[0.5 + 1e-4 * i, 0.8]], fast);
  let best = Infinity;
  for (let b = 0; b < 5; b++) {
    const t = performance.now();
    for (let i = 0; i < 10; i++) C.constants(ex.family, [[0.6 + 1e-4 * (b * 10 + i), 0.8]], fast);
    best = Math.min(best, (performance.now() - t) / 10);
  }
  let dense = Infinity;
  for (let b = 0; b < 3; b++) { const t = performance.now(); C.constants(ex.family, [[0.7 + 1e-4 * b, 0.8]]); dense = Math.min(dense, performance.now() - t); }
  console.log(`# slider update (constants, admissibility "nodes", per-pair arrays, new K): ${best.toFixed(2)} ms (target about 5 ms); default dense admissibility: ${dense.toFixed(0)} ms`);
  assert.ok(best < 50, `slider update took ${best} ms`);
  assert.ok(dense < 2000, `dense admissibility took ${dense} ms`);
});

test("s_⋆ root: rationalized/stable forms agree, and the Ξ₃ = 0 edge cases (Δ/χ₂ or Infinity); 0 when ċ₁ ≤ ċ₀", () => {
  const root = (dc, chi2, Xi3) => (Xi3 > 0 ? (-chi2 + Math.sqrt(chi2 * chi2 + 4 * Xi3 * dc)) / (2 * Xi3) : NaN);
  for (const [dc, chi2, Xi3] of [[1, 2, 3], [1e-3, -0.5, 0.2], [0.3, 0, 1], [2, 5, 1e-6], [1e-4, -2, 1e-3]]) {
    const s = C.sStarRoot(dc, chi2, Xi3);
    close(s, root(dc, chi2, Xi3), 1e-9 * s, `root(${dc}, ${chi2}, ${Xi3})`);
    close(Xi3 * s * s + chi2 * s - dc, 0, 1e-12 * (1 + dc), "residual");
  }
  assert.equal(C.sStarRoot(1, 2, 0), 0.5);
  assert.equal(C.sStarRoot(1, 0, 0), Infinity);
  assert.equal(C.sStarRoot(1, -2, 0), Infinity);
  assert.equal(C.sStarRoot(0, 1, 1), 0);
  assert.equal(C.sStarRoot(-1, 1, 1), 0);
});

test("f_J(h) = 0 (no reference mass at the threshold): ḡ_h and ε_B are null, and no NaN appears anywhere", () => {
  // Radius uniform on [0, r0] with r0 below every threshold radius: C_J ≡ 1 near K, f_J(h) = 0 (audit A, F2).
  const r0 = 0.05;
  const rad = C.radial.custom({ name: "uniform on [0, 0.05]", F: (r) => Math.min(1, Math.max(0, r / r0)), f: (r) => (r >= 0 && r <= r0 ? 1 / r0 : 0), df: () => 0, d2f: () => 0, sample: (g) => r0 * g.next() });
  const fam = C.family(Object.assign({}, E1.family.params, { reset: { directions: E1.family.dirs, radial: rad } }));
  const cv = C.coverage(fam, E1.K), a = C.arms(fam, E1.K), cs = C.constants(fam, E1.K);
  close(cv.value, 1, 1e-13, "C_J"); assert.equal(cv.fJ, 0); assert.equal(cv.gbar, null);
  assert.equal(a.gbar, null); assert.equal(a.epsB, null); assert.equal(a.conflict, null);
  assert.ok(a.cdot0 === 0 && a.cdot1 === 0, `ċ = (${a.cdot0}, ${a.cdot1})`); assert.equal(cs.sStar, 0);
  const walk = (v, where) => {
    if (typeof v === "number") assert.ok(!Number.isNaN(v), `NaN at ${where}`);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], `${where}.${k}`);
  };
  walk(cv, "coverage"); walk(a, "arms"); walk(cs, "constants");
});

test("edgeDirection: per-direction edge points satisfy J(θ*, ςx̂) = h with weights π/|∂_θJ|, one root per bracketing piece", () => {
  const ex = C.examples.doubleIntegrator({ dt: 0.5, massLo: 0.5, massHi: 2, drag: 0.4, R: 0.1, H: 5, K: [[0.5, 0.8]], coverageTarget: 0.5, wRel: 0.2, N: 32, directions: 32 });
  for (const xh of [[1, 0], [0.2, -1], [1, 1]]) {
    const e = C.edgeDirection(ex.family, ex.K, xh);
    for (const ray of e.rays) {
      const level = ex.family.h / ray.radius ** 2;
      let expected = 0;
      for (let j = 0; j + 1 < e.pieces.length; j++) if ((e.pieces[j].Jhat - level) * (e.pieces[j + 1].Jhat - level) < 0) expected++;
      assert.equal(ray.roots.length, expected);
      for (const rt of ray.roots) {
        const x = e.direction.map((v) => ray.radius * v);
        close(C.cost(ex.family, ex.K, rt.theta, x), ex.family.h, 1e-10 * ex.family.h, "J(θ*, ςx̂) = h");
        close(rt.weight, rt.density / Math.abs(rt.dJdtheta), 1e-15, "weight");
        close(rt.weightRadial, rt.weight * ex.family.radial.f(ray.radius), 1e-15, "radial weight");
      }
    }
  }
});
