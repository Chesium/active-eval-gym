#!/usr/bin/env node
/* Declared search for the pinned running examples E1 (main) and E1c (conflict variant).

   Family: discretized double integrator, state (position, velocity), one input, uncertain mass θ uniform on an
   interval, optional drag term (velocity damping drag·dt/θ, a second θ-dependent entry). Q = I, R > 0, H ∈ {4, 6},
   isotropic Gaussian starts (Rayleigh radius, σ = 1). Training grid: 3 masses (ends and middle) × 6 angles kπ/6 ×
   Rayleigh quantiles {0.25, 0.5, 0.75}, uniform q_base (54 points). h is set so that C_J(K) equals the coverage
   target; the band half-width is w = 0.1·h.

   Everything below (grid, seeds, criteria, ranking, fallbacks) is fixed in this file before the search runs. Every
   candidate's metrics go to examples/search-log.json; the choices, criteria, ranking and pass fractions go to
   examples/pinned.json; the chosen parameters are written into the PINNED block of lab/coverage.js.

   Usage (from the repository root): node ese6180/atlas-overlay/tools/search-example.js */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execSync } = require("node:child_process");

const OVERLAY = path.resolve(__dirname, "..");
const ENGINE = path.join(OVERLAY, "lab", "coverage.js");
globalThis.RL = {};
require(ENGINE);
const C = globalThis.RL.coverage;

// ------------------------------------------------------------------------------------------------ declared grid
const GRID = {
  dt: [0.25, 0.5],
  mass: [[0.5, 2.5], [0.25, 4]],
  drag: [0, 0.5],
  R: [0.1, 1],
  H: [4, 6],
  coverageTarget: [0.3, 0.5, 0.7],
  lambda: [0.5, 0.75],
  gainSeed: [1, 2, 3, 4, 5, 6, 7, 8],
};
const FIXED = { sigma: 1, wRel: 0.1, trainQuantiles: [0.25, 0.5, 0.75] };
// Gains from seeds: K = [[k1, k2]] with k = 0.3·20^U, U ~ U(0,1) from the atlas mulberry32 generator.
function gainFromSeed(seed) {
  const r = C.rng(seed);
  const k1 = 0.3 * 20 ** r.next(), k2 = 0.3 * 20 ** r.next();
  return [[k1, k2]];
}
// Quadrature: the search runs at 16 θ nodes × 64 directions; the chosen examples are re-evaluated at 32 × 128 with
// quadrature errors, and every criterion is re-checked there.
const SEARCH_Q = { N: 16, directions: 64 };
const FINAL_Q = { N: 32, directions: 128 };

// ------------------------------------------------------------------------------------------------ declared criteria
const CRITERIA = {
  C1: "turn angle ∠(D̂₀, D̂₁) ≥ 15°",
  C2: "M_λ > ε_B",
  C3: "ċ₁ > ċ₀",
  C4: "s_⋆ > 0 and s_⋆ ≥ 0.005·s_end, where s_end (end of the true advantage) is found below the scan cap (stage 1: 4(‖K‖_F + 1); stage 2: 100(‖K‖_F + 1), see AMENDMENT)",
  C5: "conflict: ċ₀ < 0 < ċ₁",
};
function judge(m) {
  return {
    C1: m.turnAngleDeg != null && m.turnAngleDeg >= 15,
    C2: m.M != null && m.epsB != null && m.M > m.epsB,
    C3: m.cdot0 != null && m.cdot1 > m.cdot0,
    C4: m.sStar > 0 && m.sEnd != null && m.sStar >= 0.005 * m.sEnd,
    C5: m.cdot0 != null && m.cdot0 < 0 && m.cdot1 > 0,
  };
}
// Amendment, made after stage 1 had run and been inspected (recorded in examples/pinned.json):
const AMENDMENT = {
  stage: 2,
  capFactor: 100,
  date: "2026-11-23",
  reason: [
    "Stage 1 used the scan cap 4(‖K‖_F + 1) for s_end. No candidate met C1–C5, so E1c came from the declared fallback",
    "(C3, C4, C5). Three conflict candidates met C1, C2, C3 and C5 and failed C4 only because their true advantage",
    "outlasted the cap, so their s_end was unknown. The cap is a computational limit, not part of the criterion. Stage 2",
    "re-scans every candidate whose s_end was beyond the stage-1 cap, with the cap 100(‖K‖_F + 1), and applies the same",
    "criteria, ranking and fallbacks. Stage-1 values stay in the log (field stage1).",
  ].join(" "),
};
// What stage 1 chose before the amendment (from the stage-1 run of this script on 2026-11-23).
const STAGE1_CHOICE = {
  E1: { candidateIndex: 92, required: ["C1", "C2", "C3", "C4"] },
  E1c: { candidateIndex: 1486, required: ["C3", "C4", "C5"], note: "declared fallback; fails C1 (turn 14.05°) and C2 (M_λ 0.65 < ε_B 3.58)" },
};
const RANKING = {
  E1: {
    require: ["C1", "C2", "C3", "C4"],
    prefer: "ċ₀ > 0 first (so that E1 and E1c tell different stories)",
    score: "largest s_⋆/s_end (most plottable guaranteed radius)",
    ties: "larger turn angle, then smaller candidate index",
  },
  E1c: {
    require: ["C1", "C2", "C3", "C4", "C5"],
    fallbacks: [["C2", "C3", "C4", "C5"], ["C3", "C4", "C5"], ["C3", "C5"]],
    score: "largest s_⋆/s_end",
    ties: "larger turn angle, then smaller candidate index",
  },
  recheck: "a candidate whose required criteria fail at the final quadrature is skipped and the next one in the ranking is taken",
};

// ------------------------------------------------------------------------------------------------ evaluation
function paramsOf(c) {
  return {
    dt: c.dt, massLo: c.mass[0], massHi: c.mass[1], drag: c.drag, R: c.R, H: c.H, sigma: FIXED.sigma,
    coverageTarget: c.coverageTarget, wRel: FIXED.wRel, lambda: c.lambda, trainQuantiles: FIXED.trainQuantiles,
    K: gainFromSeed(c.gainSeed), gainSeed: c.gainSeed,
  };
}
function evaluate(params, quad, { scans = true, errors = false, capFactor = 4 } = {}) {
  const ex = C.examples.doubleIntegrator(Object.assign({}, params, quad));
  const { family, K } = ex;
  const a = C.arms(family, K);
  const m = {
    h: family.h, w: a.w, coverage: a.coverage, bandSize: a.band.length, gridSize: a.gridSize,
    turnAngleDeg: a.turnAngleDeg, M: a.M, epsB: a.epsB, fJ: a.fJ, cdot0: a.cdot0, cdot1: a.cdot1,
    rateBound: a.rateBound, lambdaThreshold: a.conflict ? a.conflict.lambdaThreshold : null,
    sMax: null, sStar: null, chi2: null, Xi2: null, Xi3: null, sCert: null, sEnd: null, sEndBeyondCap: null,
  };
  if (a.cdot0 != null) {
    const cs = C.constants(family, K, { perPair: false });
    Object.assign(m, { sMax: cs.sMax, sStar: cs.sStar, sStar2: cs.sStar2, chi2: cs.chi2, Xi2: cs.Xi2, Xi3: cs.Xi3, sGuaranteed: cs.sGuaranteed });
    // Scans only where ċ₁ > ċ₀: otherwise s_⋆ = 0 and C4 fails whatever s_end is.
    if (scans && cs.cdotDiff > 0) {
      const sc = C.scan(family, K, { sCap: capFactor * (C.linalg.normF(K) + 1) });
      Object.assign(m, { sCert: sc.sCert, sEnd: sc.sEnd, sEndBeyondCap: sc.sEndBeyondCap, scanCap: sc.scanGrid.sCap });
    }
  }
  m.criteria = judge(m);
  if (errors) {
    const qe = C.quadError(family, K, { scans: true, sCap: capFactor * (C.linalg.normF(K) + 1) });
    m.quadError = qe.errors;
    m.quadNodes = qe.nodes;
  }
  return { m, family, K };
}

function cartesian(grid) {
  const keys = Object.keys(grid);
  let out = [{}];
  for (const k of keys) out = out.flatMap((o) => grid[k].map((v) => Object.assign({}, o, { [k]: v })));
  return out;
}

function rankCandidates(rows, required, preferPositiveC0) {
  const ok = rows.filter((r) => required.every((c) => r.criteria[c]));
  const score = (r) => r.sStar / r.sEnd;
  ok.sort((a, b) => {
    if (preferPositiveC0) { const pa = a.cdot0 > 0 ? 1 : 0, pb = b.cdot0 > 0 ? 1 : 0; if (pa !== pb) return pb - pa; }
    const d = score(b) - score(a);
    if (Math.abs(d) > 1e-12 * Math.max(score(a), score(b))) return d;
    if (a.turnAngleDeg !== b.turnAngleDeg) return b.turnAngleDeg - a.turnAngleDeg;
    return a.index - b.index;
  });
  return ok;
}

function pickFinal(ranked, required) {
  for (const r of ranked) {
    const fin = evaluate(paramsOf(r.candidate), FINAL_Q, { errors: true, capFactor: AMENDMENT.capFactor });
    if (required.every((c) => fin.m.criteria[c])) return { row: r, final: fin.m, skipped: ranked.indexOf(r) };
  }
  return null;
}

// Hash of the engine with the PINNED block blanked, so that rewriting the block does not change it.
function engineHash() {
  const src = fs.readFileSync(ENGINE, "utf8").replace(/(\/\* PINNED-BEGIN[^\n]*\*\/\n)[\s\S]*?(\s*\/\* PINNED-END \*\/)/, "$1$2");
  return crypto.createHash("sha256").update(src).digest("hex");
}

function main() {
  const t0 = Date.now();
  const engineHashBefore = engineHash();
  const cands = cartesian(GRID);
  const rows = [];
  cands.forEach((c, index) => {
    const { m } = evaluate(paramsOf(c), SEARCH_Q);
    rows.push(Object.assign({ index, candidate: c, K: gainFromSeed(c.gainSeed) }, m));
    if ((index + 1) % 128 === 0) process.stderr.write(`  ${index + 1}/${cands.length} candidates (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  });
  const total = rows.length;
  const fractionsOf = (crit) => {
    const frac = (pred) => { const k = rows.filter(pred).length; return { count: k, fraction: k / total }; };
    return {
      C1: frac((r) => crit(r).C1), C2: frac((r) => crit(r).C2), C3: frac((r) => crit(r).C3),
      C4: frac((r) => crit(r).C4), C5: frac((r) => crit(r).C5),
      "C1-C4": frac((r) => ["C1", "C2", "C3", "C4"].every((c) => crit(r)[c])),
      "C1-C5": frac((r) => ["C1", "C2", "C3", "C4", "C5"].every((c) => crit(r)[c])),
      bandEmpty: frac((r) => r.bandSize === 0),
      sEndBeyondCap: frac((r) => (crit === stage1Crit ? (r.stage1 ? r.stage1.sEndBeyondCap : r.sEndBeyondCap) : r.sEndBeyondCap) === true),
    };
  };
  const stage1Crit = (r) => (r.stage1 ? r.stage1.criteria : r.criteria);
  // Stage 2 (AMENDMENT): re-scan the candidates whose s_end was beyond the stage-1 cap.
  let rescanned = 0;
  for (const r of rows) {
    if (!r.sEndBeyondCap) continue;
    const c = r.candidate, ex = C.examples.doubleIntegrator(Object.assign({}, paramsOf(c), SEARCH_Q));
    const sc = C.scan(ex.family, ex.K, { sCap: AMENDMENT.capFactor * (C.linalg.normF(ex.K) + 1) });
    r.stage1 = { sCert: r.sCert, sEnd: r.sEnd, sEndBeyondCap: r.sEndBeyondCap, scanCap: r.scanCap, criteria: r.criteria };
    Object.assign(r, { sCert: sc.sCert, sEnd: sc.sEnd, sEndBeyondCap: sc.sEndBeyondCap, scanCap: sc.scanGrid.sCap });
    r.criteria = judge(r);
    rescanned++;
  }
  process.stderr.write(`  stage 2: re-scanned ${rescanned} candidates (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  const fractions = { stage1: fractionsOf(stage1Crit), stage2: fractionsOf((r) => r.criteria), rescanned };

  // E1
  const e1Ranked = rankCandidates(rows, RANKING.E1.require, true);
  const e1 = pickFinal(e1Ranked, RANKING.E1.require);
  // E1c with declared fallbacks
  let e1c = null, e1cRequired = RANKING.E1c.require, e1cRanked = [];
  for (const req of [RANKING.E1c.require, ...RANKING.E1c.fallbacks]) {
    e1cRanked = rankCandidates(rows, req, false);
    e1c = pickFinal(e1cRanked, req);
    if (e1c) { e1cRequired = req; break; }
  }
  const pick = (sel, ranked, required, name) => {
    if (!sel) return { name, found: false, required };
    const p = paramsOf(sel.row.candidate);
    return {
      name, found: true, required, candidateIndex: sel.row.index, skippedAtFinalQuadrature: sel.skipped,
      params: p, search: { quadrature: SEARCH_Q, metrics: strip(sel.row) }, final: { quadrature: FINAL_Q, metrics: sel.final },
      runnersUp: ranked.slice(0, 6).map((r) => ({ index: r.index, candidate: r.candidate, score: r.sStar / r.sEnd, turnAngleDeg: r.turnAngleDeg, cdot0: r.cdot0, cdot1: r.cdot1 })),
      eligibleCount: ranked.length,
    };
  };
  const strip = (r) => { const o = Object.assign({}, r); delete o.candidate; return o; };
  let git = null;
  try { git = execSync("git rev-parse HEAD", { cwd: OVERLAY }).toString().trim(); } catch (e) { git = null; }
  const meta = {
    generator: "ese6180/atlas-overlay/tools/search-example.js", engine: `RL.coverage ${C.version}`, engineSha256: engineHashBefore,
    node: process.version, gitHead: git, date: new Date().toISOString().slice(0, 10), seconds: (Date.now() - t0) / 1000,
  };
  const log = { meta, grid: GRID, fixed: FIXED, gains: GRID.gainSeed.map((s) => ({ seed: s, K: gainFromSeed(s) })), quadrature: SEARCH_Q, criteria: CRITERIA, candidates: rows.map(strip).map((r, i) => Object.assign({ candidate: rows[i].candidate }, r)) };
  fs.writeFileSync(path.join(OVERLAY, "examples", "search-log.json"), JSON.stringify(log) + "\n");
  const pinnedDoc = {
    meta,
    design: [
      "The parameter ranges were set after an exploratory probe (turn angles and conflict counts only, at 16 θ nodes × 64 directions;",
      "no example was chosen from it). The probe showed that turns ≥ 15° occur in about 14% of moderate-gain settings and that",
      "conflict (ċ₀ < 0) needs stronger gains, wider mass ranges and higher coverage targets, so the declared grid includes them.",
    ].join(" "),
    family: "discretized double integrator, uncertain mass θ ~ U[massLo, massHi], optional drag; Q = I; Rayleigh(σ) starts",
    grid: GRID, fixed: FIXED, gainRule: "K = [[0.3·20^U₁, 0.3·20^U₂]] with U from C.rng(gainSeed)",
    quadrature: { search: SEARCH_Q, final: FINAL_Q },
    criteria: CRITERIA, ranking: RANKING, amendment: AMENDMENT, fractions, total,
    stage1Choice: STAGE1_CHOICE,
    E1: pick(e1, e1Ranked, RANKING.E1.require, "E1"),
    E1c: pick(e1c, e1cRanked, e1cRequired, "E1c"),
  };
  fs.writeFileSync(path.join(OVERLAY, "examples", "pinned.json"), JSON.stringify(pinnedDoc, null, 1) + "\n");
  // Write the chosen parameters into the PINNED block of the engine.
  const block = ["E1", "E1c"].filter((k) => pinnedDoc[k].found).map((k) => `    ${k}: ${JSON.stringify(Object.assign({ name: `${k}: ${k === "E1" ? "double integrator, pinned main example" : "double integrator, pinned conflict variant"}` }, pinnedDoc[k].params, FINAL_Q))},`).join("\n");
  const src = fs.readFileSync(ENGINE, "utf8");
  const re = /(\/\* PINNED-BEGIN[^\n]*\*\/\n)[\s\S]*?(\s*\/\* PINNED-END \*\/)/;
  if (!re.test(src)) throw new Error("PINNED markers not found in lab/coverage.js");
  fs.writeFileSync(ENGINE, src.replace(re, `$1${block ? block + "\n" : ""}$2`));
  console.log(JSON.stringify({ total, fractions, E1: pinnedDoc.E1.found ? { index: pinnedDoc.E1.candidateIndex, final: pinnedDoc.E1.final.metrics } : null, E1c: pinnedDoc.E1c.found ? { index: pinnedDoc.E1c.candidateIndex, required: e1cRequired, final: pinnedDoc.E1c.final.metrics } : null, seconds: (Date.now() - t0) / 1000 }, null, 1));
}

main();
