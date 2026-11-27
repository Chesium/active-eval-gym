/* Fingerprints of the pinned running examples (E1, E1c). The PINNED block in lab/coverage.js must equal
   examples/pinned.json, and the engine must reproduce the recorded numbers at the final quadrature.

   CORRECTION (2026-11-24, W1-E round 3; see examples/REPRODUCED.md): pinned.json's s_max came from an admissibility
   check at the quadrature nodes only. Admissibility must hold for every θ in Θ, and it binds at the light end θ = lo,
   which is not a Gauss–Legendre node. The engine now checks a dense law that includes both ends, so s_max and the
   constants evaluated at s_max (Ξ₂, Ξ₃, hence s_⋆) differ from pinned.json. This test checks the CORRECTED values
   for those four quantities, the pinned.json values for the other 13, and that the node-only check
   (admissibility: "nodes") still reproduces pinned.json exactly. pinned.json itself is not rewritten.
   If a change to the engine moves a number, rerun tools/search-example.js or update CORRECTED, and review. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("./_load.js");

const doc = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "examples", "pinned.json"), "utf8"));
const KEYS = ["h", "w", "coverage", "turnAngleDeg", "M", "epsB", "fJ", "cdot0", "cdot1", "rateBound", "sMax", "sStar", "chi2", "Xi2", "Xi3", "sCert", "sEnd"];
const CORRECTED = {
  E1: { sMax: 0.30854821359098455, sStar: 0.2863881437364848, Xi2: 0.04988901487665605, Xi3: 0.09650131071070552 },
  E1c: { sMax: 0.0584678768680195, sStar: 0.2856416110167202, Xi2: 0.27306689732649403, Xi3: 2.0586553608261124 },
};

for (const name of ["E1", "E1c"]) {
  const rec = doc[name];
  test(`${name}: pinned parameters in lab/coverage.js equal examples/pinned.json`, () => {
    assert.ok(rec && rec.found, `${name} missing from pinned.json`);
    const embedded = Object.assign({}, C.examples.PINNED[name]);
    delete embedded.name;
    assert.deepEqual(embedded, Object.assign({}, rec.params, doc.quadrature.final));
  });

  test(`${name}: fingerprint (relative 1e-9): corrected s_max, s_⋆, Ξ₂, Ξ₃ (2026-11-24) and pinned.json for the rest`, () => {
    const { family, K } = C.examples.pinned(name);
    const want = Object.assign({}, rec.final.metrics, CORRECTED[name]);
    const a = C.arms(family, K), cs = C.constants(family, K, { perPair: false });
    const cap = doc.amendment.capFactor * (C.linalg.normF(K) + 1);
    const sc = C.scan(family, K, { sCap: cap });
    const got = {
      h: family.h, w: a.w, coverage: a.coverage, turnAngleDeg: a.turnAngleDeg, M: a.M, epsB: a.epsB, fJ: a.fJ,
      cdot0: a.cdot0, cdot1: a.cdot1, rateBound: a.rateBound, sMax: cs.sMax, sStar: cs.sStar, chi2: cs.chi2,
      Xi2: cs.Xi2, Xi3: cs.Xi3, sCert: sc.sCert, sEnd: sc.sEnd,
    };
    for (const k of KEYS) {
      const tol = 1e-9 * Math.max(1e-12, Math.abs(want[k]));
      assert.ok(Math.abs(got[k] - want[k]) <= tol, `${name}.${k}: engine ${got[k]} vs expected ${want[k]}`);
    }
    // The correction lowers s_max (the dense law contains the binding end plant) and keeps every required criterion.
    assert.ok(cs.sMax < rec.final.metrics.sMax);
    const crit = { C1: a.turnAngleDeg >= 15, C2: a.M > a.epsB, C3: a.cdot1 > a.cdot0, C4: cs.sStar > 0 && cs.sStar >= 0.005 * sc.sEnd, C5: a.cdot0 < 0 && a.cdot1 > 0 };
    for (const c of rec.required) assert.ok(crit[c], `${name} fails ${c} with the corrected values`);
    // The guarantee itself, at the pinned example: both inequalities and a certified win below min(s_max, s_⋆).
    const top = Math.min(cs.sMax, cs.sStar);
    const rc = C.radiusCheck(family, K, [0.25, 0.5, 0.75, 0.99].map((f) => f * top).concat([cs.sMax]), { tol: 1e-13 });
    assert.ok(rc.ok, `${name}: Theorem stage3_radius check failed`);
    rc.rows.filter((r) => r.s < top).forEach((r) => assert.ok(r.certDiff > 0 && r.trueDiff > 0));
  });

  test(`${name}: the node-only admissibility check reproduces pinned.json's s_max, s_⋆, Ξ₂, Ξ₃ exactly (what was recorded)`, () => {
    const { family, K } = C.examples.pinned(name);
    const csN = C.constants(family, K, { perPair: false, admissibility: "nodes" });
    for (const k of ["sMax", "sStar", "Xi2", "Xi3"]) assert.equal(csN[k], rec.final.metrics[k], `${name}.${k}`);
  });
}
