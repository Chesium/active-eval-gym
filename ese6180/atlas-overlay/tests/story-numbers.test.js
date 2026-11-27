/* Fingerprints of the numbers typed in content/19-stage3-question/t3-question.md (W5-Q). The story's pictures and the
   lines under its formula are computed live in the page (scenes/coverage.js); the numbers in the station's text are
   typed. This test recomputes each of them with the engine and the scene's DOM-free helpers
   (RL.scenes.coverage.slots and .data) and checks that the station prints exactly that value.

   - E1 (C.examples.pinned("E1")): coverage, the 400 seeded draws (starts from C.rng(1), plants from C.rng(2), as the
     story config declares), plant θ = 1, the largest closed-loop eigenvalue magnitude, the training grid and band, the
     turn, M_λ, ε_B, the step s = 0.2 and the light plant's dip, the rates and the rate bound, the radii (s_max with the
     W1-E round-3 admissibility check), s_end from scan() with the search's declared cap 100(‖K‖_F + 1).
   - E1c: the guarantee min(s_max, s⋆) and s_end; E5 at h = 0.6, w = 0.15, λ = 0.62 (C.examples.collinear).
   - The search shares, from examples/pinned.json (stage 2).
   If an engine change moves one of these numbers, this test fails: update the station's text and this test together.
   Runtime: about 1–2 s (two scans). */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("./_load.js");
require(path.join(__dirname, "..", "scenes", "coverage.js"));
const S = globalThis.RL.scenes.coverage;

const ROOT = path.join(__dirname, "..");
const md = fs.readFileSync(path.join(ROOT, "content", "19-stage3-question", "t3-question.md"), "utf8");
const front = md.slice(0, md.indexOf("\n+++", 4));
const pinned = JSON.parse(fs.readFileSync(path.join(ROOT, "examples", "pinned.json"), "utf8"));
const num = (key) => Number(new RegExp(`^${key}\\s*=\\s*([0-9.]+)`, "m").exec(front)[1]);
const cfg = { cloud: num("cloud"), seed_starts: num("seed_starts"), seed_plants: num("seed_plants"), s_step: num("s_step") };

const D = S.data, d = D.e1(cfg);
D.csOf(d);
D.scanOf(d);
const slots = S.slots(cfg), a = d.a, cs = d.cs, sc = d.scan;
const e1c = C.examples.pinned("E1c"), cs1c = C.constants(e1c.family, e1c.K);
const sc1c = C.scan(e1c.family, e1c.K, { sCap: 100 * (C.linalg.normF(e1c.K) + 1) });
const v = D.e5(), b5 = v.a;
const f = (x, n) => x.toFixed(n);
const has = (s) => assert.ok(md.includes(s), `t3-question.md does not print ${JSON.stringify(s)}`);
// [what, the text as printed, the engine's value formatted the same way]
const rows = () => {
  const st2 = D.stepOf(d, cfg.s_step);
  const C4 = pinned.fractions.stage2;
  return [
    ["the story config", "cloud = 400", `cloud = ${d.cloud.length}`],
    ["C(K_E1)", "engine's coverage is $0.700$", `engine's coverage is $${f(a.coverage, 3)}$`],
    ["accepted draws", "290 of the 400 are accepted", `${d.acc} of the ${d.cloud.length} are accepted`],
    ["E1 shares", "only 17 of the 1,536 candidates in a declared search (1.1%)", `only ${C4["C1-C4"].count} of the ${pinned.total.toLocaleString("en-US")} candidates in a declared search (${(100 * C4["C1-C4"].fraction).toFixed(1)}%)`],
    ["E1c share", "one of only 3 candidates (0.2%)", `one of only ${C4["C1-C5"].count} candidates (${(100 * C4["C1-C5"].fraction).toFixed(1)}%)`],
    ["turn ≥ 15° share", "only 9.1% of the candidates", `only ${(100 * C4.C1.fraction).toFixed(1)}% of the candidates`],
    ["M > ε share", "and 15.0% had $M_\\lambda>\\epsilon_B$", `and ${(100 * C4.C2.fraction).toFixed(1)}% had $M_\\lambda>\\epsilon_B$`],
    ["max |λ| over the plants", "magnitude at most $0.852$", `magnitude at most $${slots.rhoMax}$`],
    ["C_θ at θ = 1", "plant $\\theta=1$ accepts $0.748$", `plant $\\theta=1$ accepts $${slots.covPlant}$`],
    ["grid size", "a fixed grid of 54", `a fixed grid of ${a.costs.length}`],
    ["band size", "Six of the 54 conditions", `${["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven"][a.band.length]} of the ${a.costs.length} conditions`],
    ["w", "within $w=1.016$", `within $w=${f(a.w, 3)}$`],
    ["h", "$h=10.161$", `$h=${f(d.h, 3)}$`],
    ["λ", "$\\lambda=0.75$ on the band law", `$\\lambda=${d.fam.train.lambda}$ on the band law`],
    ["turn angle", "by $50.1^\\circ$ toward", `by $${f(a.turnAngleDeg, 1)}^\\circ$ toward`],
    ["M_λ", "Here $M_\\lambda=0.821$", `Here $M_\\lambda=${f(a.M, 3)}$`],
    ["ε_B", "$\\epsilon_B=\\|b-\\bar g_h\\|=0.413$", `$\\epsilon_B=\\|b-\\bar g_h\\|=${f(a.epsB, 3)}$`],
    ["M_λ > ε_B", "(here $0.821>0.413$)", `(here $${f(a.M, 3)}>${f(a.epsB, 3)}$)`],
    ["ΔC at s = 0.2", "the targeted step is ahead by $0.001775$", `the targeted step is ahead by $${slots.dC}$`],
    ["the light plant's dip at s = 0.2", "the background step is ahead by $0.0195$", `the background step is ahead by $${f(-st2.diff[0], 4)}$`],
    ["ċ0, ċ1", "It is $\\dot c_0=0.02642$ for the background direction and $\\dot c_1=0.03759$", `It is $\\dot c_0=${slots.c0}$ for the background direction and $\\dot c_1=${slots.c1}$`],
    ["s⋆ and s_end", "ends at $s_\\star=0.2864$, and the true advantage lasts until $s_{\\rm end}=0.9746$", `ends at $s_\\star=${f(cs.sStar, 4)}$, and the true advantage lasts until $s_{\\rm end}=${f(sc.sEnd, 4)}$`],
    ["s_max", "In E1 it is $0.3085$", `In E1 it is $${f(cs.sMax, 4)}$`],
    ["s_max in the Textbook", "$s_{\\max}=0.3085$", `$s_{\\max}=${f(cs.sMax, 4)}$`],
    ["s_max before the correction", "instead of $0.3135$", `instead of $${f(pinned.E1.final.metrics.sMax, 4)}$`],
    ["the guaranteed range", "the guaranteed range, $s=0.2864$", `the guaranteed range, $s=${f(cs.sGuaranteed, 4)}$`],
    ["s⋆(L)", "$s_\\star(L)=0.2864$", `$s_\\star(L)=${f(cs.structural.sStar, 4)}$`],
    ["guarantee / s_end", "covers $29\\%$ of the advantage", `covers $${Math.round((100 * cs.sGuaranteed) / sc.sEnd)}\\%$ of the advantage`],
    ["E1c guarantee and s_end", "the guarantee stops at $0.0585$ while the advantage lasts until $22.90$", `the guarantee stops at $${f(cs1c.sGuaranteed, 4)}$ while the advantage lasts until $${f(sc1c.sEnd, 2)}$`],
    ["E5 M_λ, ε_B", "$M_\\lambda=0.2230<\\epsilon_B=0.2696$", `$M_\\lambda=${f(b5.M, 4)}<\\epsilon_B=${f(b5.epsB, 4)}$`],
    ["E5 rates", "$\\dot c_1=-0.01540<\\dot c_0=0.01540$", `$\\dot c_1=${f(b5.cdot1, 5)}<\\dot c_0=${f(b5.cdot0, 5)}$`],
    ["E5 parameters", "at $h=0.6$, $w=0.15$, $\\lambda=0.62$", `at $h=${v.fam.h}$, $w=${v.fam.train.w}$, $\\lambda=${v.fam.train.lambda}$`],
  ];
};

test("every number typed in t3-question.md is the engine's", () => {
  for (const [what, printed, engine] of rows()) {
    assert.equal(printed, engine, `${what}: printed ${printed}, engine ${engine}`);
    has(printed);
  }
});

test("t3-question: the worded shares and ranks hold", () => {
  // "a quarter of a percent": E1c's guarantee over the end of its advantage
  const r = cs1c.sGuaranteed / sc1c.sEnd;
  assert.ok(r > 0.002 && r < 0.003, `E1c guarantee/s_end = ${r}`);
  has("a quarter of a percent");
  // "within about one standard error": the 400 draws against the exact coverage
  const z = (d.acc / d.cloud.length - a.coverage) / Math.sqrt((a.coverage * (1 - a.coverage)) / d.cloud.length);
  assert.ok(Math.abs(z) < 1.5, `z = ${z}`);
  has("within about one standard error");
  // "agrees with s⋆ to four decimals": the structural radius and the radius from the true rate difference
  assert.equal(cs.structural.sStar.toFixed(4), cs.sStar.toFixed(4));
  // "E1 was ranked by this very ratio": E1 is the stage-2 choice under the score largest s⋆/s_end
  assert.match(pinned.ranking.E1.score, /s_⋆\/s_end/);
  assert.equal(pinned.E1.candidateIndex, 92);
  // every plant stable; the band holds the two cheapest conditions of E5; the direction reverses there
  assert.ok(Number(slots.rhoMax) < 1);
  const order = b5.costs.map((c, i) => [c, i]).sort((x, y) => x[0] - y[0]).slice(0, 2).map((p) => p[1]).sort();
  assert.deepEqual([...b5.band].sort(), order);
  const h0 = v.flat(b5.D0hat), h1 = v.flat(b5.D1hat);
  assert.ok(Math.abs(h0[0] + h1[0]) < 1e-12 && Math.abs(h0[1] + h1[1]) < 1e-12, "E5 low h: D̂1 = −D̂0");
  // the computed radius is labelled numerical, as the story says
  assert.equal(cs.rigor, "numerical");
});

test("t3-question: every slot of the number lines is filled, and each template names known slots", () => {
  const names = new Set(Object.keys(slots));
  for (const m of front.matchAll(/@(\w+)@/g)) assert.ok(names.has(m[1]), `unknown slot @${m[1]}@`);
  for (const [k, val] of Object.entries(slots)) assert.ok(typeof val === "string" && val.length && !val.includes("NaN"), `slot ${k} = ${val}`);
});
