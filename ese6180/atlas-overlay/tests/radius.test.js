/* Finite-step checks: Lemma stage3_intervals (Loewner bracket, first-order identity, cubic tail) and
   Theorem stage3_radius (both inequalities) on seeded random families. A single violation fails the test. */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("./_load.js");
const L = C.linalg;
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// Declared seeds: 20 random families (seeds 20261123 + k, k = 0..19), shapes cycling through (n, m).
const SHAPES = [[2, 1], [2, 1], [2, 2], [3, 1], [1, 2]];
const FAMILIES = Array.from({ length: 20 }, (_, k) => {
  const [n, m] = SHAPES[k % SHAPES.length];
  return C.examples.randomFamily(20261123 + k, { n, m, N: 12, directions: n === 3 ? 96 : 48 });
});

test("Lemma stage3_intervals: -R_H ⪯ P_H(K+Δ) - P_H - P⁽¹⁾ - P⁽²⁾ ⪯ R_H on random steps, and xᵀP⁽¹⁾x = ⟨g, Δ⟩", () => {
  const r = C.rng(424242);
  let checks = 0;
  for (const { family, K } of FAMILIES) {
    for (let t = 0; t < 6; t++) {
      const th = -1 + 2 * r.next();
      const dir = Array.from({ length: family.m }, () => Array.from({ length: family.n }, () => r.normal()));
      const size = [0.01, 0.1, 0.5, 1, 2, 4][t];
      const Delta = L.scale(dir, size / L.normF(dir));
      const iv = C.intervals(family, K, th, Delta);
      assert.ok(iv.loewner.ok, `${family.name} θ=${th} |Δ|=${size}: min eig ${iv.loewner.minEigZBarMinusZ}, ${iv.loewner.minEigZBarPlusZ}`);
      // S_{H0} is P_H(K, θ); the exact endpoint matrix is reproduced.
      const P = C.costMatrix(family, K, th);
      assert.ok(Math.max(...P.flat().map((v, i) => Math.abs(v - iv.P.flat()[i]))) <= 1e-12 * (1 + L.normF(P)));
      const x = Array.from({ length: family.n }, () => r.normal());
      const lhs = L.quadForm(iv.P1, x), rhs = L.dotF(C.gradient(family, K, th, x), Delta);
      assert.ok(Math.abs(lhs - rhs) <= 1e-11 * (1 + Math.abs(rhs)), `xᵀP⁽¹⁾x ${lhs} vs ⟨g,Δ⟩ ${rhs}`);
      checks++;
    }
  }
  assert.equal(checks, 120);
});

test("Lemma stage3_intervals: ‖R_H(sD̂_i)‖₂ ≤ s³T_i for 0 < s ≤ s_max, and P⁽ᵏ⁾(sD̂) = sᵏP⁽ᵏ⁾(D̂)", () => {
  for (const { family, K } of FAMILIES.slice(0, 10)) {
    const cs = C.constants(family, K, { perPair: false });
    if (!cs.applicable) continue;
    const a = cs.arms;
    for (const nd of cs.perNode.slice(0, 4)) {
      for (const [i, D] of [[0, a.D0hat], [1, a.D1hat]]) {
        const unit = C.intervals(family, K, nd.theta, D);
        for (const f of [0.1, 0.5, 1]) {
          const s = f * cs.sMax, iv = C.intervals(family, K, nd.theta, L.scale(D, s));
          const T = i === 0 ? nd.T0 : nd.T1;
          assert.ok(L.normSym(iv.ZBar) <= s ** 3 * T * (1 + 1e-12) + 1e-300, `${family.name} arm ${i} s=${s}: ‖Z̄_H‖ ${L.normSym(iv.ZBar)} > s³T ${s ** 3 * T}`);
          const e1 = Math.max(...iv.P1.flat().map((v, k) => Math.abs(v - s * unit.P1.flat()[k])));
          const e2 = Math.max(...iv.P2.flat().map((v, k) => Math.abs(v - s * s * unit.P2.flat()[k])));
          assert.ok(e1 <= 1e-12 * (1 + L.normF(iv.P1)) && e2 <= 1e-12 * (1 + L.normF(iv.P2)));
        }
      }
    }
  }
});

test("Theorem stage3_radius: both inequalities at sampled s ≤ min(s_max, s_⋆) and s ≤ s_max on 20 seeded families", () => {
  let families = 0, rows = 0, withAdvantage = 0, minSlack = Infinity;
  for (const { family, K } of FAMILIES) {
    const cs = C.constants(family, K, { perPair: false });
    if (!cs.applicable) continue;
    families++;
    // s_max is admissible (quadrature nodes and the dense check); on the quadrature nodes alone, the node radius is
    // the largest admissible one (to 1e-9 relative), and the dense-checked s_max never exceeds it.
    assert.ok(cs.admissible);
    assert.ok(cs.admissibility.converged, `${family.name}: dense admissibility check did not converge`);
    const csN = C.constants(family, K, { perPair: false, admissibility: "nodes" });
    assert.equal(C.constants(family, K, { perPair: false, admissibility: "nodes", sMax: csN.sMax * (1 + 1e-9) }).admissible, false, `${family.name}: node s_max not largest`);
    assert.ok(cs.sMax <= csN.sMax * (1 + 1e-15));
    const sList = [0.25, 0.5, 1].map((f) => f * cs.sMax);
    if (cs.cdotDiff > 0) {
      withAdvantage++;
      const top = Math.min(cs.sMax, cs.sStar);
      for (let k = 1; k <= 8; k++) sList.push((top * k) / 8);
    }
    const rc = C.radiusCheck(family, K, sList, { tol: 1e-13 });
    for (const row of rc.rows) {
      rows++;
      assert.ok(row.okFirst, `${family.name} s=${row.s}: C̲₁-C̄₀ = ${row.certDiff} < first bound ${row.boundFirst}`);
      assert.ok(row.okRefined, `${family.name} s=${row.s}: C̲₁-C̄₀ = ${row.certDiff} < refined bound ${row.boundRefined}`);
      assert.ok(row.okOuter, `${family.name} s=${row.s}: true Δ ${row.trueDiff} < certificate ${row.certDiff}`);
      assert.ok(row.bracketOK, `${family.name} s=${row.s}: C̲_i ≤ C_J ≤ C̄_i fails`);
      assert.ok(row.annulusOK !== false, `${family.name} s=${row.s}: a bound left the threshold annulus`);
      if (cs.cdotDiff > 0 && row.s < Math.min(cs.sMax, cs.sStar)) {
        assert.ok(row.certDiff > 0 && row.trueDiff > 0, `${family.name} s=${row.s} < s_⋆: targeting must win and be certified`);
      }
      minSlack = Math.min(minSlack, row.slackFirst, row.slackRefined);
    }
  }
  console.log(`# radius: ${families} families, ${withAdvantage} with ċ₁ > ċ₀, ${rows} step lengths, min slack ${minSlack.toExponential(2)}`);
  assert.ok(families >= 18 && withAdvantage >= 5);
});

test("Theorem stage3_radius with the numerical Φ path (grid, 1% margin) also holds on 6 families", () => {
  for (const { family, K } of FAMILIES.slice(0, 6)) {
    const cs = C.constants(family, K, { perPair: false, phiMethod: "grid" });
    if (!cs.applicable) continue;
    const rc = C.radiusCheck(family, K, [0.3, 0.7, 1].map((f) => f * cs.sMax), { phiMethod: "grid", tol: 1e-13 });
    assert.ok(rc.ok, family.name);
  }
});

test("-χ₂ is the second-order coefficient of the true difference: [Δ(s) - s(ċ₁-ċ₀)]/s² → -χ₂", () => {
  let checked = 0;
  for (const { family, K } of FAMILIES.slice(0, 8)) {
    const cs = C.constants(family, K, { perPair: false });
    if (!cs.applicable) continue;
    const s0 = 0.02 * cs.sMax;
    const est = (s) => (C.difference(family, K, [s])[0].diff - s * cs.cdotDiff) / (s * s);
    // Richardson: the error is O(s), so 2·est(s/2) - est(s) is O(s²).
    const rich = 2 * est(s0 / 2) - est(s0);
    const scale = Math.abs(cs.chi2) + Math.abs(cs.cdotDiff) / cs.sMax + 1e-12;
    assert.ok(Math.abs(rich + cs.chi2) <= 2e-3 * scale, `${family.name}: Richardson ${rich} vs -χ₂ ${-cs.chi2}`);
    checked++;
  }
  assert.ok(checked >= 6);
});

test("balanced s_max: s_max = s_⋆(s_max) when the largest admissible radius exceeds s_⋆", () => {
  let exercised = 0;
  for (const { family, K } of FAMILIES) {
    const big = C.constants(family, K, { perPair: false });
    if (!big.applicable || !(big.cdotDiff > 0) || big.sStar >= big.sMax) continue;
    const bal = C.constants(family, K, { perPair: false, sMax: "balanced" });
    assert.ok(Math.abs(bal.sMax - bal.sStar) <= 1e-9 * bal.sStar, `${family.name}: ${bal.sMax} vs ${bal.sStar}`);
    assert.ok(bal.sGuaranteed >= big.sGuaranteed * (1 - 1e-12));
    exercised++;
  }
  assert.ok(exercised >= 1, "no family had s_⋆ < s_max");
});

test("Lemma stage3_intervals regression (W4-I): no false Loewner failures at short steps; tolerance relative to ‖P_H‖", () => {
  // The reported point: E1 with H = 2, θ = 1, Δ = 0.3·D̂₁. Z is a difference of O(‖P_H‖) matrices, so a tolerance
  // scaled by ‖Z̄‖ + ‖Z‖ alone flagged exact (touching) brackets as failures.
  const { family, K } = C.examples.pinned("E1");
  const f2 = C.family(Object.assign({}, family.params, { H: 2 }));
  const a2 = C.arms(f2, K);
  for (const D of [a2.D0hat, a2.D1hat]) {
    const iv = C.intervals(f2, K, 1, L.scale(D, 0.3));
    assert.ok(iv.loewner.ok, `E1 H=2 θ=1 s=0.3: ${JSON.stringify(iv.loewner)}`);
    assert.ok(iv.loewner.tol >= 1e-10 * L.normSym(iv.P));
  }
  // A sweep: pinned and random families, H ∈ {2, 4, 6}, both arms and random unit directions, s from 1e-4 to 1.
  const r = C.rng(31337);
  let checks = 0;
  const cases = [C.examples.pinned("E1"), C.examples.pinned("E1c"), ...FAMILIES.slice(0, 6)];
  for (const { family: fam0, K: K0 } of cases) {
    for (const H of [2, 4, 6]) {
      const fam = C.family(Object.assign({}, fam0.params, { H }));
      const a = C.arms(fam, K0);
      const dirs = [a.D0hat, a.D1hat].filter(Boolean);
      for (let i = 0; i < 4; i++) { const d = Array.from({ length: fam.m }, () => Array.from({ length: fam.n }, () => r.normal())); dirs.push(L.scale(d, 1 / L.normF(d))); }
      const thetas = fam.plant.nodes.map((nd) => nd.theta).filter((_, k, all) => k % Math.max(1, Math.floor(all.length / 3)) === 0);
      for (const th of thetas) for (const D of dirs) for (const s of [1, 0.3, 0.1, 0.01, 1e-3, 1e-4]) {
        const iv = C.intervals(fam, K0, th, L.scale(D, s));
        assert.ok(iv.loewner.ok, `${fam.name} H=${H} θ=${th} s=${s}: ${JSON.stringify(iv.loewner)}`);
        checks++;
      }
    }
  }
  assert.ok(checks > 1000, `${checks} checks`);
});

test("admissibility on the continuous law (W4-R): dense θ grid with both ends, dense directions, refinement record", () => {
  // Independent check at the ends of Θ: T_i from intervals()' unit-move steps, a_i, k_i, Ĵ on 4,096 directions.
  const tail = (iv, s) => { const g = L.norm2(iv.G) + s * L.norm2(iv.E); let T = 0; for (const st of iv.steps) T = T * g * g + st.normV3 + s * st.normV4; return T; };
  const worstAt = (family, K, a, th, s) => {
    let worst = -Infinity;
    for (const D of [a.D0hat, a.D1hat]) {
      const iv = C.intervals(family, K, th, D), T = tail(iv, s);
      for (let k = 0; k < 4096; k++) {
        const x = [Math.cos((Math.PI * k) / 4096), Math.sin((Math.PI * k) / 4096)];
        const J = L.quadForm(iv.P, x), aa = Math.abs(L.quadForm(iv.P1, x)), kk = Math.abs(L.quadForm(iv.P2, x));
        worst = Math.max(worst, (s * (aa + s * (kk + s * T)) - J / 2) / (J / 2));
      }
    }
    return worst;
  };
  const want = { E1: 0.30855, E1c: 0.058468 }, oldNodes = { E1: 0.313515227035566, E1c: 0.06316646593197067 };
  for (const name of ["E1", "E1c"]) {
    const { family, K } = C.examples.pinned(name);
    const cs = C.constants(family, K, { perPair: false }), a = cs.arms, ad = cs.admissibility;
    close(cs.sMax, want[name], 2e-5, `${name}: W4-R's dense-law radius`);
    assert.match(ad.method, /numerical dense check/);
    assert.ok(ad.converged && ad.levels.length >= 2 && ad.levels.every((l) => l.sMaxRefined != null && l.sMax <= l.sMaxGrid));
    assert.equal(ad.sMaxNodes, oldNodes[name], `${name}: the node-only radius is the originally pinned one`);
    assert.equal(ad.levels.at(-1).binding.theta, family.plant.lo, `${name}: binding at the light end`);
    for (const th of [family.plant.lo, family.plant.hi]) assert.ok(worstAt(family, K, a, th, cs.sMax) <= 1e-9, `${name}: s_max violates admissibility at θ = ${th}`);
    assert.ok(worstAt(family, K, a, family.plant.lo, oldNodes[name]) > 0, `${name}: the old node radius should violate at θ = lo`);
  }
  // A finite law is checked exactly: the dense check is the law itself, so both radii coincide.
  const fin = C.family({
    name: "finite law", n: 2, m: 1, A: (i) => [[[1, 0.5], [0, 1]], [[0.9, 0.4], [-0.1, 1]]][i], B: (i) => [[[0.1], [0.5]], [[0.2], [0.3]]][i],
    Q: L.eye(2), R: [[0.3]], H: 4, h: 3, plant: C.plants.finite([{ theta: 0 }, { theta: 1 }]),
    reset: { directions: C.directions.list([[1, 0], [0, 1], [1, 1], [1, -1]]), radial: C.radial.rayleigh(1) },
    train: { grid: C.trainingGrid({ thetas: [0, 1], directions: [0, 1, 2].map((k) => (k * Math.PI) / 3), radii: [0.8, 1.6] }), w: 1.2, lambda: 0.5 },
  });
  const cf = C.constants(fin, [[0.4, 0.9]], { perPair: false });
  assert.equal(cf.admissibility.rigor, "exact law: every (θ, x̂) of the law is checked");
  assert.equal(cf.sMax, cf.admissibility.sMaxNodes);
});
