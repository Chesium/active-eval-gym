/* Exact fixtures from the discussion notes and the report:
   E2 three plants (18 Nov note §2), E3 two-reset reversal (same note), E4 Stage 2 counterexample (Proposition
   stage2_counterexample). */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("./_load.js");

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test("E2 three-plant fixture: costs, gradients, band, band mean and unit gain movements", () => {
  const { family, K } = C.examples.threePlant();
  const a = C.arms(family, K);
  [1.36, 1.330625, 1.09].forEach((v, i) => close(a.costs[i], v, 1e-12, `cost ${i}`));
  [[-1.2, 0], [-1.15, 0], [0, -3.6]].forEach((g, i) => { close(a.grads[i][0][0], g[0], 1e-12, `g${i}[0]`); close(a.grads[i][1][0], g[1], 1e-12, `g${i}[1]`); });
  assert.deepEqual(a.band, [0, 1]);
  assert.equal(a.h, 1.3425); assert.equal(a.w, 0.02); assert.equal(a.lambda, 0.5);
  close(a.b[0][0], -1.175, 1e-12, "b[0]"); close(a.b[1][0], 0, 1e-12, "b[1]");
  const u0 = [47, 72].map((v) => v / Math.sqrt(7393)), u1 = [235, 144].map((v) => v / Math.sqrt(75961));
  close(a.D0hat[0][0], u0[0], 1e-12, "D̂₀[0]"); close(a.D0hat[1][0], u0[1], 1e-12, "D̂₀[1]");
  close(a.D1hat[0][0], u1[0], 1e-12, "D̂₁[0]"); close(a.D1hat[1][0], u1[1], 1e-12, "D̂₁[1]");
  // The note's numbers: M_λ > .81, ‖u₁ - u₀‖ > .35, band projections a₀ ≈ .64228, a₁ ≈ 1.00187.
  assert.ok(a.M > 0.81 && a.turnNorm > 0.35);
  close(a.abar0, 0.64228, 5e-6, "ā₀"); close(a.abar1, 1.00187, 5e-6, "ā₁");
  // Fixed start: the ray form has no density.
  assert.equal(a.fJ, null);
  const cs = C.constants(family, K);
  assert.equal(cs.applicable, false);
  // Coverage 2/3 at the parent; the note's cost vectors after the 0.02 steps (rounded to 5 decimals).
  close(C.coverage(family, K).value, 2 / 3, 1e-15, "C_J(K)");
  const step = (D) => C.stepGain(K, D, 0.02);
  const J0 = [0, 1, 2].map((i) => C.cost(family, step(a.D0hat), i, [1])), J1 = [0, 1, 2].map((i) => C.cost(family, step(a.D1hat), i, [1]));
  [1.34705, 1.31822, 1.03985].forEach((v, i) => close(J0[i], v, 5e-6, `uniform cost ${i}`));
  [1.33988, 1.31136, 1.05635].forEach((v, i) => close(J1[i], v, 5e-6, `targeted cost ${i}`));
  close(C.coverage(family, step(a.D0hat)).value, 2 / 3, 1e-15, "uniform coverage");
  close(C.coverage(family, step(a.D1hat)).value, 1, 1e-15, "targeted coverage");
});

test("E3 two-reset reversal: costs (1.37, 1.2925), unit gain movements (4,3)/5 and (20,27)/√1129", () => {
  const { family, K } = C.examples.twoReset();
  const a = C.arms(family, K);
  close(a.costs[0], 1.37, 1e-12, "J(e1)"); close(a.costs[1], 1.2925, 1e-12, "J(e2)");
  assert.deepEqual(a.band, [1]);
  close(a.D0hat[0][0], 0.8, 1e-12, "D̂₀"); close(a.D0hat[0][1], 0.6, 1e-12, "D̂₀");
  close(a.D1hat[0][0], 20 / Math.sqrt(1129), 1e-12, "D̂₁"); close(a.D1hat[0][1], 27 / Math.sqrt(1129), 1e-12, "D̂₁");
  // At the 0.05 cap: uniform accepts both resets, targeting keeps only one.
  const J = (D) => C.cost(family, C.stepGain(K, D, 0.05), 0, [1, 0]);
  assert.ok(J(a.D0hat) > 1.3238 && J(a.D0hat) < 1.3239, `uniform ${J(a.D0hat)}`);
  assert.ok(J(a.D1hat) > 1.3353 && J(a.D1hat) < 1.3354, `targeted ${J(a.D1hat)}`);
  close(C.coverage(family, C.stepGain(K, a.D0hat, 0.05)).value, 1, 1e-15, "uniform coverage");
  close(C.coverage(family, C.stepGain(K, a.D1hat, 0.05)).value, 0.5, 1e-15, "targeted coverage");
});

test("E4 Stage 2 counterexample: q = (1/4, 3/4), ∇F_q = -1/2, C_J(K) = 1 and C_J(7/10) = 1/2", () => {
  const { family, K } = C.examples.stage2Counterexample();
  const a = C.arms(family, K);
  assert.deepEqual(a.q, [0.25, 0.75]);
  close(a.D1[0][0], 0.5, 1e-15, "D = -∇F_q");
  close(C.coverage(family, K).value, 1, 0, "C_J(K)");
  close(C.coverage(family, [[0.7]]).value, 0.5, 0, "C_J(K+)");
});

test("E5 collinear family (same construction as figures/t3-turn.js): every gradient on the k₁ axis, no turn; low h jumps", () => {
  const { family, K } = C.examples.collinear();
  const a = C.arms(family, K);
  a.grads.forEach((g, i) => assert.equal(g[1][0], 0, `gradient ${i} has a k₂ component`));
  close(a.m0[0][0], -0.3269, 5e-5, "m₀"); close(a.b[0][0], -0.2871, 5e-5, "b (h = 1.9, w = 0.5)");
  for (const lam of [0.1, 0.5, 0.9]) {
    const x = C.arms(family, K, { lambda: lam });
    assert.equal(x.turnNorm, 0, `λ=${lam}: turn`); assert.equal(x.M, 0); assert.equal(x.abar1 - x.abar0, 0);
    assert.equal(x.cdot1, x.cdot0);
  }
  // Low threshold: D₀ = c·b with c ≈ 1.466, so D_λ passes through 0 at λ* = c/(1+c) ≈ 0.5944 and D̂_λ flips.
  const lo = C.examples.collinear({ h: 0.6, w: 0.15 });
  const b = C.arms(lo.family, lo.K);
  close(b.b[0][0], 0.2230, 5e-5, "b (h = 0.6, w = 0.15)");
  const c = b.D0[0][0] / b.b[0][0];
  close(c, 1.466, 5e-4, "c"); close(c / (1 + c), 0.5944, 1e-4, "λ* (handoff value truncated: 0.594452)");
  const before = C.arms(lo.family, lo.K, { lambda: 0.59 }), after = C.arms(lo.family, lo.K, { lambda: 0.6 });
  close(before.D1[0][0], 0.0024, 5e-5, "D_λ at 0.59"); close(after.D1[0][0], -0.0031, 5e-5, "D_λ at 0.60");
  assert.equal(before.turnNorm, 0); assert.equal(after.turnNorm, 2);
  close(after.abar1 - after.abar0, 0.4460, 5e-5, "ā₁ - ā₀ after the jump");
  assert.ok(C.bandRate(lo.family, lo.K, 0.59) < 0 && C.bandRate(lo.family, lo.K, 0.6) > 0, "band rate jumps across λ*");
});

test("band edges are closed in both arms() and smoothedCoverage(): a training condition exactly at |J - h| = w is in the band", () => {
  const { family, K } = C.examples.threePlant();
  const a0 = C.arms(family, K);
  const w = Math.abs(a0.costs[2] - family.h); // plant 3 sits exactly on the band edge
  const a = C.arms(family, K, { w });
  assert.deepEqual(a.band, [0, 1, 2]);
  const sc = C.smoothedCoverage(family, K, { law: "train", w });
  close(sc.bandMass, a.bandMass, 1e-15, "band mass"); close(sc.bandMass, 1, 1e-15, "all three in the band");
  for (let c = 0; c < 2; c++) close(sc.bandMean[c][0], a.b[c][0], 1e-15, `band mean ${c}`);
  // and the gradient is -(ν(B)/2w)·b with the closed band
  for (let c = 0; c < 2; c++) close(sc.grad[c][0], (-a.bandMass / (2 * w)) * a.b[c][0], 1e-15, `gradient ${c}`);
  // Just inside and just outside the edge.
  assert.deepEqual(C.arms(family, K, { w: w * (1 - 1e-12) }).band, [0, 1]);
  close(C.smoothedCoverage(family, K, { law: "train", w: w * (1 - 1e-12) }).bandMass, 2 / 3, 1e-15, "edge excluded just inside");
});
