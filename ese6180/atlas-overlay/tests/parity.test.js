/* Parity with the Python reference (scripts/t3_targeting_certificate_audit.py::quadratic_model) on the fixture
   exported by tools/parity.py: S_H1, S_H2 and the remainder R_H of Lemma stage3_intervals, plant by plant. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("./_load.js");

const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "parity.json"), "utf8"));

test(`parity with ${fixture.reference} (sha256 ${fixture.reference_sha256.slice(0, 12)}, numpy ${fixture.numpy})`, () => {
  let worst = 0;
  for (const cs of fixture.cases) {
    const { a, b, q, r, gain, delta, horizon } = cs.inputs;
    const n = q.length, m = r.length;
    const family = C.family({
      name: cs.name, n, m, A: (i) => a[i], B: (i) => b[i], Q: q, R: r, H: horizon, h: 1,
      plant: C.plants.finite(a.map((_, i) => ({ theta: i, weight: 1 }))),
      reset: { directions: n === 1 ? C.directions.sign() : C.directions.list([Array.from({ length: n }, (_, k) => (k === 0 ? 1 : 0))]), radial: C.radial.rayleigh(1) },
    });
    a.forEach((_, i) => {
      const iv = C.intervals(family, gain, i, delta);
      for (const [name, js] of [["S_H1", iv.P1], ["S_H2", iv.P2], ["R_H", iv.ZBar]]) {
        const py = cs.outputs[name][i];
        const scale = Math.max(1e-300, ...py.flat().map(Math.abs));
        const err = Math.max(...js.flat().map((v, k) => Math.abs(v - py.flat()[k]))) / scale;
        worst = Math.max(worst, err);
        assert.ok(err <= 1e-12, `${cs.name} plant ${i} ${name}: relative error ${err}`);
      }
    });
  }
  console.log(`# parity: worst relative error ${worst.toExponential(2)} over ${fixture.cases.length} cases`);
});
