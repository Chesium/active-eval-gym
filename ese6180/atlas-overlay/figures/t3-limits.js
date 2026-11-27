/* Stage 3 overlay, Part 22: the figures of the station t3-limits (what the Stage 3 results do not say).
   Every number comes from RL.coverage (lab/coverage.js), computed in the page; nothing is precomputed.

   "failure-gallery". One panel per non-example, each with the hypothesis it violates:
     1. no turn: E5 (C.examples.collinear()), every gradient on one axis, so D̂1 = D̂0 and M_λ = 0;
     2. M_λ ≤ ε_B: E5 at the low threshold (collinear({h: 0.6, w: 0.15})), λ slider; above λ* the step reverses
        and targeting loses (the only panel inside the corollary's domain where its one structural hypothesis fails);
     3. two-reset reversal (an outcome reversal, not a direction reversal): E3 (C.examples.twoReset()), coverage of both arms against s (fixed starts, f_J(h) = 0);
     4. the Stage 2 counterexample: E4 (C.examples.stage2Counterexample()), the two plants' costs against the gain;
     5. unequal steps: E1, the true difference C(K + sD̂1) − C(K + αsD̂0), α slider;
     6. fixed reset: E1's plants and gain with the start radius fixed (a finite law: staircases; continuous θ: the
        edge form's coverage, edge().coverage);
     7. flat stretch: the family of t3-edge-parameter (built here as in figures/t3-edge-parameter.js, W3-B), whose cost
        does not depend on θ on [0.5, 1.2]; the null-critical-set hypothesis of the edge form fails, so the edge form's
        f_J(h) misses the stretch's share, while the ray form (which the headline uses) does not.
   "targeting-odds". Over seeded random families (C.examples.randomFamily(seed) with its defaults; seeds
     ODDS.first … ODDS.first + ODDS.count − 1, all of them, declared before any share was computed): the share of
     families meeting each hypothesis, the distribution of s⋆/s_cert (or s⋆/s_end, or s⋆(L)/s⋆), and s⋆ against the
     end of the advantage s_end (scan cap 100(‖K‖_F + 1), as the search's stage 2 and t3-radius). The sampling unit is
     one family. Families are computed one at a time in timer tasks (constants, then the scan), so the page stays
     responsive, and the panels redraw as they come in.
   DOM-free helpers are exported as RL.toolbox.limits for the Node test tests/limits-odds.test.js (W5-S), which
   fingerprints the numbers quoted in t3-limits.md.
   Buttons and knobs use data-view, data-k and data-pt, never data-mode (the page switches Textbook/Card on any
   button[data-mode]). Readouts use .stage3-readout; values carry data-q/data-v for checks.
   Colors: --arm0/--arm1 (background/targeted), --band (M_λ, the band), --turn (the turn, ε_B), --edge, ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});

  // ================================================================ DOM-free helpers
  const normF = (M) => Math.sqrt(M.flat().reduce((s, v) => s + v * v, 0));
  const flat = (M) => (M ? M.flat() : null);
  // Quantile of a sorted array, linear interpolation between order statistics (type 7).
  function quantile(sorted, p) {
    if (!sorted.length) return null;
    const h = (sorted.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
    return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
  }
  const stats = (xs) => {
    const s = xs.filter(Number.isFinite).slice().sort((a, b) => a - b);
    return { n: s.length, min: s[0] ?? null, q1: quantile(s, 0.25), median: quantile(s, 0.5), q3: quantile(s, 0.75), max: s[s.length - 1] ?? null };
  };

  // ---- the odds: declared seeds and generator ----
  const ODDS = {
    first: 20261124, count: 100, turnMinDeg: 15,
    generator: "C.examples.randomFamily(seed) with its defaults: n = 2, m = 1, A(θ) = A₀ + θA₁, B(θ) = B₀ + θB₁, θ uniform on [−1, 1] (16 Gauss–Legendre nodes), 64 start directions, Rayleigh(1) radii, Q = I + LLᵀ, R = rI, H ∈ {4, 5, 6}, a random parent gain, h at the median cost, w = 0.25h, λ = 0.5, training grid 3 plants × 6 angles × 3 radii",
    cap: (K) => 100 * (normF(K) + 1),
  };
  // One family: the hypotheses, the radii and (when Δċ > 0) the scan. stage = "constants" | "all".
  function oddsFamily(seed, stage = "all", prev = null) {
    const C = RL.coverage;
    let rec = prev;
    if (!rec) {
      const { family, K } = C.examples.randomFamily(seed);
      const cs = C.constants(family, K, { perPair: false });
      const a = cs.arms;
      rec = {
        seed, H: family.H, bandEmpty: !!a.bandEmpty, applicable: !!cs.applicable, fJ: a.fJ,
        turnDeg: a.turnAngleDeg, M: a.M, epsB: a.epsB, cdot0: a.cdot0, cdot1: a.cdot1, dc: a.cdot1 - a.cdot0, L: a.rateBound,
        sMax: cs.applicable ? cs.sMax : null, sStar: cs.applicable ? cs.sStar : null,
        sStarL: cs.applicable ? cs.structural.sStar : null, sPar: cs.applicable ? cs.parent.sStar : null,
        scanned: false, _fam: family, _K: K,
      };
    }
    if (stage === "all" && !rec.scanned) {
      if (rec.applicable && rec.dc > 0) {
        const cap = ODDS.cap(rec._K), sc = C.scan(rec._fam, rec._K, { sCap: cap });
        Object.assign(rec, { cap, sCert: sc.sCert ?? null, sEnd: sc.sEnd ?? null, censored: !!sc.sEndBeyondCap });
      }
      rec.scanned = true;
      delete rec._fam; delete rec._K;
    }
    return rec;
  }
  // The shares and distributions quoted in t3-limits. Hypotheses are counted over all families.
  function oddsSummary(recs) {
    const n = recs.length, cnt = (f) => recs.filter(f).length;
    const dom = (r) => r.applicable && !r.bandEmpty && r.fJ > 0;
    const pos = recs.filter((r) => dom(r) && r.dc > 0), gt = recs.filter((r) => dom(r) && r.M > r.epsB);
    const rows = [
      { key: "domain", count: cnt(dom) },
      { key: "turn15", count: cnt((r) => dom(r) && r.turnDeg >= ODDS.turnMinDeg) },
      { key: "MgtE", count: gt.length },
      { key: "dcPos", count: pos.length },
      { key: "c1Pos", count: cnt((r) => dom(r) && r.cdot1 > 0) },
      { key: "conflict", count: cnt((r) => dom(r) && r.cdot0 < 0 && r.cdot1 > 0) },
    ].map((r) => Object.assign(r, { share: n ? r.count / n : 0 }));
    const uncens = pos.filter((r) => r.sEnd != null && !r.censored);
    return {
      n, rows, turn: stats(recs.filter(dom).map((r) => r.turnDeg)),
      dcPosButMle: pos.filter((r) => !(r.M > r.epsB)).length,
      binds: pos.filter((r) => r.sMax < r.sStar).length,
      cert: stats(pos.filter((r) => r.sCert > 0).map((r) => r.sStar / r.sCert)),
      endUncensored: stats(uncens.map((r) => r.sStar / r.sEnd)),
      endAtBound: stats(pos.filter((r) => r.sEnd != null || r.censored).map((r) => r.sStar / (r.censored ? r.cap : r.sEnd))),
      censored: pos.filter((r) => r.censored).length,
      certOverEnd: stats(uncens.filter((r) => r.sCert > 0).map((r) => r.sCert / r.sEnd)),
      structural: stats(gt.filter((r) => r.sStar > 0).map((r) => r.sStarL / r.sStar)),
      parentPos: cnt((r) => dom(r) && r.cdot1 > 0 && r.sPar > 0),
      jointPos: cnt((r) => dom(r) && r.cdot1 > Math.max(r.cdot0, 0)),
    };
  }

  // ---- the gallery's families ----
  // The flat-stretch family of t3-edge-parameter (W3-B): E1 with the mass θ replaced by m(θ) in A and B.
  const T0 = 1.2, S2 = 2.6;
  const mOf = (t) => (t <= T0 ? T0 : T0 + (t - T0) ** 2 / S2), dmOf = (t) => (t <= T0 ? 0 : (2 * (t - T0)) / S2);
  function flatFamily() {
    const C = RL.coverage, e1 = C.examples.pinned("E1"), f = e1.family, dt = 0.25;
    return {
      K: e1.K, e1: f,
      family: C.family({
        name: "E1 with a flat stretch (t3-edge-parameter non-example)", n: 2, m: 1,
        A: () => [[1, dt], [0, 1]], B: (t) => [[(dt * dt) / (2 * mOf(t))], [dt / mOf(t)]],
        dA: () => [[0, 0], [0, 0]], dB: (t) => [[(-dt * dt * dmOf(t)) / (2 * mOf(t) ** 2)], [(-dt * dmOf(t)) / mOf(t) ** 2]],
        Q: f.Q, R: f.R, H: f.H, h: f.h, plant: C.plants.interval({ lo: 0.5, hi: 2.5, N: 32 }),
        reset: { directions: C.directions.circle(128), radial: f.radial }, train: f.train,
      }),
    };
  }
  // The fixed-reset variants of E1: a finite law (5 plants × 12 directions) and the continuous plant law, both
  // with the start radius fixed at the Rayleigh 0.6-quantile.
  const FIXED = { plants: [0.5, 1, 1.5, 2, 2.5], directions: 12, quantile: 0.6, contDirections: 64 };
  function fixedFamilies() {
    const C = RL.coverage, e1 = C.examples.pinned("E1"), f = e1.family;
    const r0 = C.radial.rayleigh(1).quantile(FIXED.quantile), nd = FIXED.directions;
    const dirs = Array.from({ length: nd }, (_, k) => [Math.cos((Math.PI * k) / nd), Math.sin((Math.PI * k) / nd)]);
    return {
      K: e1.K, r0, arms: C.arms(f, e1.K),
      finite: C.withParams(f, { plant: C.plants.finite(FIXED.plants.map((t) => ({ theta: t, weight: 1 }))), reset: { directions: C.directions.list(dirs), radial: C.radial.fixed(r0) } }),
      cont: C.withParams(f, { reset: { directions: C.directions.circle(FIXED.contDirections), radial: C.radial.fixed(r0) } }),
    };
  }
  // First s in (lo, hi] at which pred(s) turns true, by bisection (pred false at lo, true at hi).
  function crossing(pred, lo, hi, tol = 1e-12) {
    for (let i = 0; i < 200 && hi - lo > tol * Math.max(1, hi); i++) { const m = 0.5 * (lo + hi); if (pred(m)) hi = m; else lo = m; }
    return hi;
  }
  const stepK = (K, D, s) => K.map((row, i) => row.map((v, j) => v + s * D[i][j]));

  // Everything the gallery panels print, DOM-free (the Node test fingerprints part of it).
  const gallery = {
    e5() {
      const C = RL.coverage, ex = C.examples.collinear(), a = C.arms(ex.family, ex.K);
      return { a, D0h: flat(a.D0hat), D1h: flat(a.D1hat), grads: a.grads.map(flat) };
    },
    e5low(lambda = 0.62) {
      const C = RL.coverage, ex = C.examples.collinear({ h: 0.6, w: 0.15 }), a = C.arms(ex.family, ex.K, { lambda });
      const b = flat(a.b), D0 = flat(a.D0), gamma = D0[0] / b[0];
      return { a, lambda, D0h: flat(a.D0hat), D1h: a.D1hat ? flat(a.D1hat) : null, lambdaStar: gamma / (1 + gamma), gamma };
    },
    e3() {
      const C = RL.coverage, ex = C.examples.twoReset(), fam = ex.family, K = ex.K, a = C.arms(fam, K);
      const rej = a.inBand.indexOf(false), acc = a.inBand.indexOf(true);
      const xRej = fam.train.grid.points[rej].x, xAcc = fam.train.grid.points[acc].x, b = flat(a.b), g = flat(a.grads[rej]);
      const spread = Math.hypot(g[0] - b[0], g[1] - b[1]);
      // the step at which the rejected start's cost reaches h, along each arm
      const jump = [a.D0hat, a.D1hat].map((D) => crossing((s) => C.cost(fam, stepK(K, D, s), 0, xRej) <= fam.h, 0, 1));
      const accMax = [a.D0hat, a.D1hat].map((D) => Math.max(...[0, 0.05, 0.1, 0.15].map((s) => C.cost(fam, stepK(K, D, s), 0, xAcc))));
      const cov = (i, s) => C.coverage(fam, stepK(K, i ? a.D1hat : a.D0hat, s)).value;
      return { a, spread, jump, accMax, cov, h: fam.h, costs: a.costs.slice(), rej, rate: [-(g[0] * a.D0hat[0][0] + g[1] * a.D0hat[0][1]), -(g[0] * a.D1hat[0][0] + g[1] * a.D1hat[0][1])] };
    },
    e4() {
      const C = RL.coverage, ex = C.examples.stage2Counterexample(), fam = ex.family, K = ex.K, a = C.arms(fam, K);
      const J = (k, th) => C.cost(fam, [[k]], th, [1]);
      return { a, h: fam.h, K0: K[0][0], K1: 0.7, J, covBefore: C.coverage(fam, K).value, covAfter: C.coverage(fam, [[0.7]]).value, grads: a.grads.map((g) => g[0][0]) };
    },
    unequal() {
      const C = RL.coverage, ex = C.examples.pinned("E1"), fam = ex.family, K = ex.K, a = C.arms(fam, K);
      const c0 = (s) => C.coverage(fam, stepK(K, a.D0hat, s)).value, c1 = (s) => C.coverage(fam, stepK(K, a.D1hat, s)).value;
      return { a, alphaStar: a.cdot1 / a.cdot0, diff: (s, alpha) => c1(s) - c0(alpha * s) };
    },
    fixed() {
      const C = RL.coverage, F = fixedFamilies(), a = F.arms;
      const cs = C.constants(F.finite, F.K);
      const cov = (fam, i, s) => C.coverage(fam, stepK(F.K, i ? a.D1hat : a.D0hat, s)).value;
      const covCont = (i, s) => C.edge(F.cont, stepK(F.K, i ? a.D1hat : a.D0hat, s)).coverage;
      return { F, a, applicable: cs.applicable, reason: cs.reason, cov, covCont, size: FIXED.plants.length * FIXED.directions };
    },
    flat() {
      const C = RL.coverage, ff = flatFamily(), a = C.arms(ff.family, ff.K);
      // f_J(h) two ways on a 32-direction law: the ray form (what the headline uses) and the edge form, which sums
      // isolated edge plants and so misses the stretch on which the cost does not depend on θ
      const f32 = C.withParams(ff.family, { reset: { directions: C.directions.circle(32), radial: ff.family.radial } });
      const ray = C.coverage(f32, ff.K).fJ, edge = C.edge(f32, ff.K).fJ;
      const x = [1, 0], q = (fam, t) => { const P = C.costMatrix(fam, ff.K, t); return P[0][0] * x[0] * x[0] + 2 * P[0][1] * x[0] * x[1] + P[1][1] * x[1] * x[1]; };
      return { ff, a, ray, edge, missing: 1 - edge / ray, Jflat: (t) => q(ff.family, t), Je1: (t) => q(ff.e1, t) };
    },
  };

  // ================================================================ drawing helpers
  const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "0");
  const minus = (s) => String(s).replace(/^-/, "−");
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  function num(v, n = 4) { // n significant digits; scientific notation for very small or large magnitudes
    if (v == null || Number.isNaN(v)) return "—";
    if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
    if (v === 0) return "0";
    v = +v.toPrecision(n);
    const a = Math.abs(v), e = Math.floor(Math.log10(a));
    if (e < -3 || e > 4) {
      let m = v / 10 ** e, ee = e;
      if (Math.abs(+m.toFixed(n - 1)) >= 10) { m /= 10; ee += 1; }
      return `${minus(m.toFixed(n - 1))} × 10${String(ee).split("").map((c) => SUP[c]).join("")}`;
    }
    return minus(v.toFixed(Math.max(0, n - 1 - e)));
  }
  const pct = (x, d = 1) => `${(100 * x).toFixed(d)}%`;
  const q = (key, x, txt) => `<span data-q="${key}" data-v="${x}">${txt}</span>`;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1, role = "" } = {}) {
    return `<line${role ? ` data-role="${role}"` : ""} x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2.2, head = 9, role = "" } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.5) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.6 * L), hw = 0.42 * hl, bx = x2 - ux * hl, by = y2 - uy * hl;
    return `<g${role ? ` data-role="${role}"` : ""}>${seg(x1, y1, bx, by, color, { w })}<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}"/></g>`;
  }
  function text(x, y, s, { size = 12.5, color = "var(--ink-2)", anchor = "start", italic = false, role = "label", halo = true } = {}) {
    return `<text data-role="${role}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${halo ? ' class="halo"' : ""} style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  // "X_sub rest" → X, a lowered subscript, and the rest back on the baseline. The rest goes in its own tspan: an empty
  // tspan carries no characters, so a dy on it would never apply and the rest would stay lowered.
  const subify = (str) => {
    const parts = str.split(/_([A-Za-zλ]+)/);
    let out = parts[0];
    for (let i = 1; i < parts.length; i += 2) out += `<tspan dy="3" style="font-size:0.92em">${parts[i]}</tspan>` + (parts[i + 1] ? `<tspan dy="-3">${parts[i + 1]}</tspan>` : "");
    return out;
  };
  const ital = (c, size) => `<tspan style="font-style:italic${size ? `;font-size:${size}` : ""}">${c}</tspan>`;
  const SYM_M = ital("M"), SYM_EPS = ital("ε", "1.18em");
  const sub = (main, s) => `${main}<tspan dy="3" style="font-size:0.92em">${s}</tspan><tspan dy="-3"></tspan>`;
  // "D̂ with a subscript", hat drawn (the serif font places a combining circumflex badly)
  function hatD(x, y, s, color, size = 12.5, anchor = "start") {
    const w = 1.1 * size, x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, xc = x0 + 0.38 * size;
    const d = `M${f1(xc - 0.2 * size)} ${f1(y - 0.78 * size)}L${f1(xc)} ${f1(y - 0.97 * size)}L${f1(xc + 0.2 * size)} ${f1(y - 0.78 * size)}`;
    return `<text data-role="label" x="${f1(x0)}" y="${f1(y)}" class="halo" style="font-size:${size}px;fill:${color};font-style:italic">${sub("D", s)}</text><path d="${d}" style="fill:none;stroke:${color};stroke-width:1.2;stroke-linejoin:round"/>`;
  }
  const nice = (lo, hi, n = 4) => {
    const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p, st = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p, out = [];
    for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-12; v += st) out.push(+v.toFixed(12));
    return out;
  };
  const tickTxt = (v) => (Math.abs(v) < 1e-12 ? "0" : minus(+v.toPrecision(3)));
  // axes for a small linear plot: returns {X, Y, g}
  function frame(W, H, M, xr, yr, { xlabel = "", ylabel = "", xticks, yticks } = {}) {
    const X = (v) => M.l + ((v - xr[0]) / (xr[1] - xr[0])) * (W - M.l - M.r), Y = (v) => H - M.b - ((v - yr[0]) / (yr[1] - yr[0])) * (H - M.t - M.b);
    let g = "";
    for (const v of yticks || nice(yr[0], yr[1], 3)) g += `<line class="gridline" x1="${M.l}" x2="${W - M.r}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/>` + text(M.l - 4, Y(v) + 4, tickTxt(v), { anchor: "end", color: "var(--ink-3)", halo: false, role: "tick" });
    for (const v of xticks || nice(xr[0], xr[1], 4)) g += text(X(v), H - M.b + 15, tickTxt(v), { anchor: "middle", color: "var(--ink-3)", halo: false, role: "tick" });
    g += seg(M.l, H - M.b, W - M.r, H - M.b, "var(--ink-3)", { w: 1 }) + seg(M.l, M.t, M.l, H - M.b, "var(--ink-3)", { w: 1 });
    if (xlabel) g += text(W - M.r, H - 3, xlabel, { anchor: "end", color: "var(--ink-2)", italic: true, halo: false, role: "axis" });
    if (ylabel) g += text(M.l + 4, M.t - 4, ylabel, { anchor: "start", color: "var(--ink-2)", halo: false, role: "axis" });
    return { X, Y, g };
  }
  // The unit circle with D̂0, D̂1 and the turn, plus two bars: M_λ against ε_B (or a stand-in). Shared by the arrow panels.
  function circleAndBars(W, H, D0h, D1h, M, eps, { epsName = `${SYM_EPS}_B`, scaleMax } = {}) {
    const R = 48, cx = 64, cy = H / 2 + 4;
    let g = `<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--line-2);stroke-width:1.3"/>`;
    g += seg(cx - R - 8, cy, cx + R + 8, cy, "var(--line-2)", { w: 1 }) + seg(cx, cy - R - 8, cx, cy + R + 8, "var(--line-2)", { w: 1 });
    const P = (u) => [cx + R * u[0], cy - R * u[1]];
    if (D0h) { const p = P(D0h); g += arrow(cx, cy, p[0], p[1], "var(--arm0)", { w: 2, role: "D0hat" }); }
    if (D1h) { const p = P(D1h); g += arrow(cx, cy, p[0], p[1], "var(--arm1)", { w: 2, role: "D1hat" }); }
    const same = D0h && D1h && Math.hypot(D0h[0] - D1h[0], D0h[1] - D1h[1]) < 1e-9;
    if (D0h && D1h && !same) { const p0 = P(D0h), p1 = P(D1h); g += arrow(p0[0], p0[1], p1[0], p1[1], "var(--turn)", { w: 2.4, role: "turn" }); }
    // labels: by the tips, pushed outward; when the two coincide, one label line
    if (same) {
      const p = P(D0h), x0 = Math.max(4, Math.min(W - 60, p[0] - 40)), y0 = p[1] + (D0h[1] > 0.5 ? 22 : -14);
      g += hatD(x0, y0, "0", "var(--arm0-ink)") + text(x0 + 22, y0, "=", { color: "var(--ink-2)" }) + hatD(x0 + 34, y0, "1", "var(--arm1-ink)");
      g += text(cx, cy + R + 22, "no turn", { anchor: "middle", color: "var(--turn-ink)", role: "turn-label" });
    } else {
      for (const [u, s, col] of [[D0h, "0", "var(--arm0-ink)"], [D1h, "1", "var(--arm1-ink)"]]) {
        if (!u) continue;
        const p = P(u);
        g += hatD(p[0] + 16 * u[0], p[1] - 16 * u[1] + 5, s, col, 12.5, "middle");
      }
      if (D0h && D1h) g += text(cx, cy + R + 22, "turn", { anchor: "middle", color: "var(--turn-ink)", role: "turn-label" });
    }
    // bars: M_λ and ε_B on one scale
    const bx = 150, bw = W - bx - 14, top = Math.max(1e-9, scaleMax ?? 1.15 * Math.max(M || 0, eps || 0));
    const bar = (y, v, color, name) => `<rect x="${bx}" y="${y}" width="${f1(Math.max(0, (bw * (v || 0)) / top))}" height="14" rx="3" style="fill:${color}"/>` +
      `<rect x="${bx}" y="${y}" width="${f1(bw)}" height="14" rx="3" style="fill:none;stroke:var(--line-2);stroke-width:1"/>` +
      text(bx, y - 5, subify(`${name} = ${num(v ?? 0, 3)}`), { color: "var(--ink)", role: "bar-label" });
    g += bar(cy - 30, M, "var(--band)", `${SYM_M}_λ`);
    g += bar(cy + 18, eps, "var(--turn)", epsName);
    const ok = (M || 0) > (eps || 0);
    g += text(bx, cy + 52, subify(`${SYM_M}_λ &gt; ${SYM_EPS}_B ${ok ? "holds" : "fails"}`), { color: ok ? "var(--arm1-ink)" : "var(--turn-ink)", role: "verdict" });
    return g;
  }

  // ================================================================ failure-gallery
  const PANELS = [
    { id: "e5", title: "No turn (E5)", fails: (T) => `the turn: ${T("\\hat D_1\\ne\\hat D_0")}. Then ${T("M_\\lambda=0")}, so ${T("M_\\lambda>\\epsilon_B")} fails too.` },
    { id: "e5low", title: "Band error beats the pull (E5, low h)", fails: (T) => `${T("M_\\lambda>\\epsilon_B")}, and only that: the plant law, the starts and ${T("f_J(h)>0")} are as the corollary needs.` },
    { id: "e3", title: "Two-reset reversal (E3)", fails: (T) => `in substance ${T("M_\\lambda>\\epsilon_B")}: the band holds only the accepted start, so ${T("b")} points the wrong way (stand-in below). Formally ${T("f_J(h)>0")} fails too: two fixed starts carry no density at the threshold, so ${T("\\bar g_h")} and ${T("\\epsilon_B")} do not exist. The result is an outcome reversal: the background step wins.` },
    { id: "e4", title: "The Stage 2 counterexample (E4)", fails: (T) => `${T("D_0\\ne0")} (the two gradients cancel, so ${T("\\hat D_0")} and the turn are undefined; a scalar gain could at most reverse the step); the band law (the target is a hand-picked point mass); ${T("f_J(h)>0")} (a fixed start).` },
    { id: "unequal", title: "Unequal step lengths (E1)", fails: (T) => `equal step lengths: the background step is ${T("\\alpha")} times as long as the targeted one.` },
    { id: "fixed", title: "Fixed start radius (E1's plants)", fails: (T) => `a radial density on the threshold annulus. On a finite law coverage is a staircase. With E1's continuous plant law it is smooth here, but smoothness from the plants is not guaranteed in general (panel 7's family can jump), and the explicit radius is open.` },
    { id: "flat", title: "A flat stretch (the edge form's non-example)", fails: (T) => `the null critical set, a hypothesis of the <b>edge form</b> only. The ray form, the radius theorem and the headline do not use it.` },
  ];

  demos["failure-gallery"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const T = (src) => (RL.math ? RL.math.tex(src) : src);
    const st = { lam5: 0.62, alpha: 1.6 };
    const data = {};
    host.innerHTML = `<div class="stage3-gallery" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px 18px;margin:4px 0">${PANELS.map((p, i) => `
      <div class="stage3-gallery-panel" data-panel="${p.id}" style="border:1px solid var(--line);border-radius:12px;padding:8px 10px 6px;min-width:0">
        <p style="margin:0 0 2px;font:700 14.5px/1.3 var(--font);color:var(--ink)">(${i + 1}) ${p.title}</p>
        <svg class="fig" viewBox="0 0 320 196" role="img" aria-label="${p.title}"></svg>
        ${p.id === "e5low" ? `<label class="fig-knob" style="margin:0"><span>λ</span><input type="range" min="0.05" max="0.95" step="0.01" value="0.62" data-k="lam5" aria-label="Mixture weight lambda for E5 at the low threshold"><output></output></label>` : ""}
        ${p.id === "unequal" ? `<label class="fig-knob" style="margin:0"><span>α</span><input type="range" min="0.5" max="2.5" step="0.01" value="1.6" data-k="alpha" aria-label="Background step length divided by the targeted step length"><output></output></label>` : ""}
        <p class="stage3-fails" style="margin:4px 0 2px;font:13.5px/1.45 var(--font);color:var(--ink)"><b>Violated:</b> ${p.fails(T)}</p>
        <div class="stage3-readout" data-out="${p.id}" style="text-align:left;font-size:13px;line-height:1.45;margin:2px 0 0"></div>
      </div>`).join("")}</div>
      <p class="fig-status" style="text-align:center;font:13px var(--font);color:var(--ink-3);margin:4px 0 0"></p>`;
    const status = host.querySelector(".fig-status");
    const svgOf = (id) => host.querySelector(`[data-panel="${id}"] svg`), outOf = (id) => host.querySelector(`[data-out="${id}"]`);
    const H = 196;
    let W = 320;
    // A panel draws in a viewBox as wide as its rendered width (240–320 units), so labels keep their size on a phone.
    const fit = (id) => { const svg = svgOf(id), px = svg.getBoundingClientRect().width; W = px > 0 && px < 320 ? Math.max(240, Math.floor(px)) : 320; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); return svg; };

    const draw = {
      e5() {
        fit("e5");
        const d = data.e5 || (data.e5 = gallery.e5()), a = d.a;
        let g = circleAndBars(W, H, d.D0h, d.D1h, a.M, a.epsB);
        g += text(W - 6, 16, "all gradients on the k₁ axis", { anchor: "end", color: "var(--ink-3)", role: "note" });
        svgOf("e5").innerHTML = g;
        outOf("e5").innerHTML = `${T("D_0")} = [${q("e5D0", flat(a.D0)[0], num(flat(a.D0)[0], 4))}; 0], ${T("-b")} = [${q("e5mb", -flat(a.b)[0], num(-flat(a.b)[0], 4))}; 0]: the same direction, so ${T("D_1=(1-\\lambda)D_0-\\lambda b")} is too. ${T("\\epsilon_B")} = ${q("e5eps", a.epsB, num(a.epsB, 4))}. Rates ${T("\\dot c_0=\\dot c_1")} = ${q("e5c", a.cdot0, num(a.cdot0, 4))}: at equal length the two steps are the same step.`;
      },
      e5low() {
        fit("e5low");
        const d = (data.e5low = gallery.e5low(st.lam5)), a = d.a;
        host.querySelector('[data-k="lam5"] + output').textContent = st.lam5.toFixed(2);
        let g = circleAndBars(W, H, d.D0h, d.D1h, a.M ?? 0, a.epsB, { scaleMax: 0.32 });
        g += text(W - 6, 16, `λ* = ${d.lambdaStar.toFixed(4)}`, { anchor: "end", color: "var(--ink-3)", role: "note" });
        svgOf("e5low").innerHTML = g;
        const lose = a.cdot1 < a.cdot0, rb = a.rateBound;
        outOf("e5low").innerHTML = `λ = ${st.lam5.toFixed(2)}: ${a.turnNorm > 1e-9 ? `the step reverses direction, a 180° turn (${T("\\|\\hat D_1-\\hat D_0\\|=2")}, ${T("M_\\lambda=\\|b\\|")}),` : "no turn (below λ*),"} ${T("M_\\lambda")} = ${q("e5lM", a.M ?? 0, num(a.M ?? 0, 4))}, ${T("\\epsilon_B")} = ${q("e5leps", a.epsB, num(a.epsB, 4))}. ${T("\\dot c_0")} = ${q("e5lc0", a.cdot0, num(a.cdot0, 4))}, ${T("\\dot c_1")} = ${q("e5lc1", a.cdot1, num(a.cdot1, 4))}${lose ? ": <b>targeting loses</b>" : ""}; the bound ${T("f_J\\|\\text{turn}\\|(M_\\lambda-\\epsilon_B)")} = ${q("e5lL", rb, num(rb, 4))}${lose ? " equals the true difference (every gradient on one axis)" : ""}.`;
      },
      e3() {
        fit("e3");
        const d = data.e3 || (data.e3 = gallery.e3());
        const M = { l: 34, r: 10, t: 22, b: 30 }, sMax = 0.12;
        const fr = frame(W, H, M, [0, sMax], [0.4, 1.05], { xlabel: "step length s", ylabel: "coverage", yticks: [0.5, 1], xticks: [0, 0.04, 0.08, 0.12] });
        let g = fr.g;
        g += `<rect x="${f1(fr.X(d.jump[0]))}" y="${M.t}" width="${f1(fr.X(d.jump[1]) - fr.X(d.jump[0]))}" height="${H - M.t - M.b}" style="fill:color-mix(in oklab, var(--arm0) 16%, transparent)"/>`;
        // staircases: 0.5 until the jump, then 1 (the accepted start stays accepted on [0, 0.15], checked)
        const stair = (i, col, w, dy) => path([[fr.X(0), fr.Y(0.5) + dy], [fr.X(d.jump[i]), fr.Y(0.5) + dy], [fr.X(d.jump[i]), fr.Y(1) + dy], [fr.X(sMax), fr.Y(1) + dy]]);
        g += `<path d="${stair(0, 0, 0, 0)}" style="fill:none;stroke:var(--arm0);stroke-width:3"/>`;
        g += `<path d="${stair(1, 0, 0, 2.5)}" style="fill:none;stroke:var(--arm1);stroke-width:2"/>`;
        g += text(fr.X(0.003), fr.Y(0.5) - 7, "both arms: ½", { color: "var(--ink-2)" });
        g += text(fr.X(d.jump[0]) - 4, fr.Y(0.78), "background", { anchor: "end", color: "var(--arm0-ink)" });
        g += text(fr.X(d.jump[1]) + 5, fr.Y(0.72), "targeted", { color: "var(--arm1-ink)" });
        svgOf("e3").innerHTML = g;
        outOf("e3").innerHTML = `Only the accepted start (cost ${q("e3acc", d.costs[1 - d.rej], num(d.costs[1 - d.rej], 5))} ≤ h = ${num(d.h, 4)}) is in the band, so ${T("b")} is its gradient. The background step brings the rejected start (cost ${q("e3rej", d.costs[d.rej], num(d.costs[d.rej], 4))}) under h at ${T("s")} = ${q("e3j0", d.jump[0], num(d.jump[0], 4))}, the targeted step only at ${q("e3j1", d.jump[1], num(d.jump[1], 4))}: in between (shaded) background wins, ${T("1")} against ${T("\\tfrac12")}. Stand-in comparison: ${T("M_\\lambda")} = ${q("e3M", d.a.M, num(d.a.M, 4))} against ${T("\\|g_{\\rm rej}-b\\|")} = ${q("e3spread", d.spread, num(d.spread, 3))}.`;
      },
      e4() {
        fit("e4");
        const d = data.e4 || (data.e4 = gallery.e4());
        const M = { l: 38, r: 10, t: 22, b: 30 }, kr = [0.3, 0.8];
        const fr = frame(W, H, M, kr, [1.0, 1.75], { xlabel: "scalar gain k", ylabel: "cost J", yticks: [1, 1.25, 1.5, 1.75], xticks: [0.3, 0.5, 0.7] });
        let g = fr.g;
        g += `<rect x="${M.l}" y="${f1(fr.Y(d.h))}" width="${W - M.l - M.r}" height="${f1(fr.Y(1.0) - fr.Y(d.h))}" style="fill:color-mix(in oklab, var(--arm1) 8%, transparent)"/>`;
        g += seg(M.l, fr.Y(d.h), W - M.r, fr.Y(d.h), "var(--ink)", { w: 1.2, dash: "5 3" }) + text(W - M.r - 2, fr.Y(d.h) + 14, "h = 1.25", { anchor: "end", color: "var(--ink)" });
        const ks = Array.from({ length: 81 }, (_, i) => kr[0] + ((kr[1] - kr[0]) * i) / 80);
        g += `<path d="${path(ks.map((k) => [fr.X(k), fr.Y(Math.min(1.75, d.J(k, 0)))]))}" style="fill:none;stroke:var(--edge);stroke-width:2"/>`;
        g += `<path d="${path(ks.map((k) => [fr.X(k), fr.Y(Math.min(1.75, d.J(k, 1)))]))}" style="fill:none;stroke:var(--band);stroke-width:2.4"/>`;
        g += text(fr.X(0.31), fr.Y(d.J(0.31, 0)) + 15, "θ = 0", { color: "var(--ink)", italic: true });
        g += text(fr.X(0.36), fr.Y(Math.min(1.75, d.J(0.36, 1))) - 4, "θ = 1 (target)", { color: "var(--band-ink)", italic: true });
        for (const [k, name] of [[d.K0, "K"], [d.K1, "K⁺"]]) g += seg(fr.X(k), M.t, fr.X(k), H - M.b, "var(--ink-3)", { w: 1, dash: "2 3" }) + text(fr.X(k) + 3, M.t + 12, name, { color: "var(--ink-2)", italic: true });
        for (const th of [0, 1]) { const y = d.J(d.K1, th); g += `<circle cx="${f1(fr.X(d.K1))}" cy="${f1(fr.Y(y))}" r="4" style="${y <= d.h ? "fill:var(--ink)" : "fill:var(--surface);stroke:var(--ink);stroke-width:1.6"}"/>`; }
        g += `<circle cx="${f1(fr.X(d.K0))}" cy="${f1(fr.Y(d.h))}" r="4" style="fill:var(--ink)"/>`;
        svgOf("e4").innerHTML = g;
        outOf("e4").innerHTML = `At ${T("K=\\tfrac12")} both plants sit on the threshold, with gradients ${q("e4g0", d.grads[0], num(d.grads[0], 3))} and ${q("e4g1", d.grads[1], num(d.grads[1], 3))}: ${T("D_0=0")}. The step to ${T("K^+=0.7")} serves the target (cost ${num(d.J(d.K1, 1), 3)}) and pushes the other plant to ${num(d.J(d.K1, 0), 3)} > h. Coverage ${q("e4before", d.covBefore, num(d.covBefore, 3))} → ${q("e4after", d.covAfter, num(d.covAfter, 3))}.`;
      },
      unequal() {
        fit("unequal");
        const d = data.unequal || (data.unequal = gallery.unequal());
        host.querySelector('[data-k="alpha"] + output').textContent = st.alpha.toFixed(2);
        const M = { l: 50, r: 10, t: 22, b: 30 }, sR = [0, 0.6], ss = Array.from({ length: 31 }, (_, i) => (0.6 * i) / 30);
        const key = st.alpha.toFixed(2);
        d.cache = d.cache || {};
        const curve = (al) => { const k = al.toFixed(2); return d.cache[k] || (d.cache[k] = ss.map((s) => d.diff(s, al))); };
        const ref = curve(1), cur = curve(st.alpha);
        const lo = Math.min(...cur, ...ref, -0.001), hi = Math.max(...cur, ...ref, 0.001), pad = 0.08 * (hi - lo);
        const fr = frame(W, H, M, sR, [lo - pad, hi + pad], { xlabel: "targeted step length s", ylabel: "true coverage difference", xticks: [0, 0.2, 0.4, 0.6] });
        let g = fr.g + seg(M.l, fr.Y(0), W - M.r, fr.Y(0), "var(--ink)", { w: 1 });
        g += `<path d="${path(ss.map((s, i) => [fr.X(s), fr.Y(ref[i])]))}" style="fill:none;stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:5 3"/>`;
        g += `<path d="${path(ss.map((s, i) => [fr.X(s), fr.Y(cur[i])]))}" style="fill:none;stroke:${st.alpha > d.alphaStar ? "var(--turn)" : "var(--arm1)"};stroke-width:2.4"/>`;
        g += text(fr.X(0.6) - 2, fr.Y(ref[30]) + (ref[30] > cur[30] ? -6 : 14), "α = 1", { anchor: "end", color: "var(--ink-3)" });
        g += text(fr.X(0.6) - 2, fr.Y(cur[30]) + (cur[30] >= ref[30] ? -6 : 14), `α = ${key}`, { anchor: "end", color: st.alpha > d.alphaStar ? "var(--turn-ink)" : "var(--arm1-ink)" });
        svgOf("unequal").innerHTML = g;
        const a = d.a, first = a.cdot1 - st.alpha * a.cdot0;
        outOf("unequal").innerHTML = `First order: ${T("s(\\dot c_1-\\alpha\\dot c_0)")} with ${T("\\dot c_1-\\alpha\\dot c_0")} = ${q("uneqFirst", first, num(first, 3))}. It changes sign at ${T("\\alpha^\\ast=\\dot c_1/\\dot c_0")} = ${q("alphaStar", d.alphaStar, num(d.alphaStar, 4))}: a background step ${pct(d.alphaStar - 1, 0)} longer already cancels the better direction. At ${T("s=0.2")}: ${q("uneq02", cur[10], num(cur[10], 3))}.`;
      },
      fixed() {
        fit("fixed");
        const d = data.fixed;
        if (!d || !d.ready) { svgOf("fixed").innerHTML = text(W / 2, H / 2, "computing…", { anchor: "middle", color: "var(--ink-3)" }); return; }
        const M = { l: 40, r: 10, t: 22, b: 30 }, sR = [0, 0.5];
        const all = [...d.fin[0], ...d.fin[1], ...d.cont[0], ...d.cont[1]], lo = Math.min(...all) - 0.01, hi = Math.max(...all) + 0.01;
        const fr = frame(W, H, M, sR, [lo, hi], { xlabel: "step length s", ylabel: "coverage", xticks: [0, 0.25, 0.5] });
        let g = fr.g;
        const stair = (vals, ss) => { const p = [[fr.X(ss[0]), fr.Y(vals[0])]]; for (let i = 1; i < ss.length; i++) { p.push([fr.X(ss[i]), fr.Y(vals[i - 1])]); p.push([fr.X(ss[i]), fr.Y(vals[i])]); } return path(p); };
        g += `<path d="${stair(d.fin[0], d.ssF)}" style="fill:none;stroke:var(--arm0);stroke-width:2.6"/>`;
        g += `<path d="${stair(d.fin[1], d.ssF)}" style="fill:none;stroke:var(--arm1);stroke-width:1.8"/>`;
        g += `<path d="${path(d.ssC.map((s, i) => [fr.X(s), fr.Y(d.cont[0][i])]))}" style="fill:none;stroke:var(--arm0);stroke-width:1.4;stroke-dasharray:4 3"/>`;
        g += `<path d="${path(d.ssC.map((s, i) => [fr.X(s), fr.Y(d.cont[1][i])]))}" style="fill:none;stroke:var(--arm1);stroke-width:1.4;stroke-dasharray:4 3"/>`;
        g += text(W - M.r - 4, H - M.b - 22, "solid: finite law", { anchor: "end", color: "var(--ink-2)" });
        g += text(W - M.r - 4, H - M.b - 7, "dashed: continuous θ", { anchor: "end", color: "var(--ink-2)" });
        svgOf("fixed").innerHTML = g;
        outOf("fixed").innerHTML = `Radius fixed at ${q("fixR0", d.F.r0, num(d.F.r0, 4))} (gray: background, green: targeted). The finite law (${d.size} starts) has coverage in multiples of 1/${d.size}, flat between jumps: no gradient, and the order of the arms flips at the grid's resolution. The engine's radius code reports: “${d.reason}”.`;
      },
      flat() {
        fit("flat");
        const d = data.flat || (data.flat = gallery.flat());
        const M = { l: 34, r: 10, t: 22, b: 30 }, tr = [0.5, 2.5], ts = Array.from({ length: 81 }, (_, i) => 0.5 + (2 * i) / 80);
        const jf = ts.map(d.Jflat), je = ts.map(d.Je1), lo = Math.min(...jf, ...je), hi = Math.max(...jf, ...je), pad = 0.08 * (hi - lo);
        const fr = frame(W, H, M, tr, [lo - pad, hi + pad], { xlabel: "plant θ (mass)", ylabel: "unit cost along the direction (1, 0)", xticks: [0.5, 1, 1.5, 2, 2.5] });
        let g = `<rect x="${f1(fr.X(0.5))}" y="${M.t}" width="${f1(fr.X(T0) - fr.X(0.5))}" height="${H - M.t - M.b}" style="fill:color-mix(in oklab, var(--turn) 13%, transparent)"/>` + fr.g;
        g += `<path d="${path(ts.map((t, i) => [fr.X(t), fr.Y(je[i])]))}" style="fill:none;stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:5 3"/>`;
        g += `<path d="${path(ts.map((t, i) => [fr.X(t), fr.Y(jf[i])]))}" style="fill:none;stroke:var(--edge);stroke-width:2.2"/>`;
        g += text(fr.X(0.53), M.t + 28, "flat in θ", { color: "var(--turn-ink)" });
        g += text(fr.X(2.45), fr.Y(je[78]) + (je[78] > jf[78] ? -7 : 15), "E1", { anchor: "end", color: "var(--ink-3)" });
        svgOf("flat").innerHTML = g;
        outOf("flat").innerHTML = `${T("f_J(h)")} two ways (32 directions): the ray form, which the headline uses, gives ${q("flatRay", d.ray, num(d.ray, 4))}; the edge form, a sum over isolated edge plants, gives ${q("flatEdge", d.edge, num(d.edge, 4))}. It misses ${q("flatMissing", d.missing, pct(d.missing, 0))}, the stretch's share. (Here ${T("M_\\lambda")} = ${num(d.a.M, 3)} < ${T("\\epsilon_B")} = ${num(d.a.epsB, 3)}, so the headline makes no claim for this family anyway.)`;
      },
    };

    // The fixed-reset panel needs about 60 edge-form coverages: computed in timer tasks.
    function computeFixed(done) {
      const d = (data.fixed = Object.assign(gallery.fixed(), { ready: false }));
      d.ssF = Array.from({ length: 201 }, (_, i) => (0.5 * i) / 200);
      d.ssC = Array.from({ length: 26 }, (_, i) => (0.5 * i) / 25);
      d.fin = [0, 1].map((i) => d.ssF.map((s) => d.cov(d.F.finite, i, s)));
      d.cont = [[], []];
      let j = 0;
      const more = () => {
        if (!host.isConnected) return;
        if (RL.scrolling && RL.scrolling()) return void setTimeout(more, 120);
        const t0 = performance.now();
        while (j < 2 * d.ssC.length && performance.now() - t0 < 25) { const i = j % 2, k = (j / 2) | 0; d.cont[i][k] = d.covCont(i, d.ssC[k]); j++; }
        status.textContent = j < 2 * d.ssC.length ? `Panel 6: edge-form coverage ${j} of ${2 * d.ssC.length}…` : "";
        if (j < 2 * d.ssC.length) setTimeout(more, 0); else { d.ready = true; done(); }
      };
      setTimeout(more, 0);
    }
    function drawAll() {
      const order = ["e5", "e5low", "e3", "e4", "unequal", "flat"];
      let i = 0;
      const next = () => { // one panel per timer task
        if (!host.isConnected) return;
        if (i < order.length) { draw[order[i++]](); setTimeout(next, 0); }
        else if (!data.fixed) { draw.fixed(); computeFixed(() => draw.fixed()); }
        else draw.fixed();
      };
      next();
    }
    let pending = null;
    const dirty = new Set();
    host.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (k !== "lam5" && k !== "alpha") return;
      st[k] = +e.target.value;
      dirty.add(k === "lam5" ? "e5low" : "unequal");
      if (pending) return;
      pending = requestAnimationFrame(() => { pending = null; const ids = [...dirty]; dirty.clear(); ids.forEach((id) => draw[id]()); });
    });
    // redraw at the new width when a panel's rendered width changes (a phone turned, the window resized)
    let lastW = null;
    if (typeof ResizeObserver === "function") new ResizeObserver(() => {
      const px = Math.floor(svgOf("e5").getBoundingClientRect().width);
      if (lastW == null) { lastW = px; return; }
      if (Math.abs(px - lastW) < 8 || !data.e5) return;
      lastW = px;
      ["e5", "e5low", "e3", "e4", "unequal", "flat", "fixed"].forEach((id) => { if (id !== "fixed" || (data.fixed && data.fixed.ready)) draw[id](); });
    }).observe(host);
    if (RL.fig && RL.fig.whenVisible && typeof IntersectionObserver !== "undefined") RL.fig.whenVisible(host, drawAll);
    else drawAll();
  };

  // ================================================================ targeting-odds
  const RECS = []; // shared across instances: one computation per page
  let running = false;
  const listeners = new Set();
  function runOdds() {
    if (running || RECS.length >= ODDS.count) return;
    running = true;
    let pendingRec = null;
    const step = () => {
      if (RL.scrolling && RL.scrolling()) return void setTimeout(step, 120);
      const k = RECS.length;
      if (!pendingRec) pendingRec = oddsFamily(ODDS.first + k, "constants"); // one timer task: constants
      else { RECS.push(oddsFamily(pendingRec.seed, "all", pendingRec)); pendingRec = null; } // the next: the scan
      listeners.forEach((f) => f());
      if (RECS.length < ODDS.count) setTimeout(step, 0); else running = false;
    };
    setTimeout(step, 0);
  }

  demos["targeting-odds"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const T = (src) => (RL.math ? RL.math.tex(src) : src);
    const st = { hist: "cert", pick: null };
    const LABELS = {
      domain: () => `in the domain: band nonempty, ${T("D_0,D_1\\ne0")} and ${T("f_J(h)>0")}`,
      turn15: () => `a visible turn, ${T("\\angle(\\hat D_0,\\hat D_1)\\ge15^\\circ")}`,
      MgtE: () => `the structural hypothesis ${T("M_\\lambda>\\epsilon_B")}`,
      dcPos: () => `the radius theorem's hypothesis ${T("\\dot c_1>\\dot c_0")}`,
      c1Pos: () => `the parent comparison's ${T("\\dot c_1>0")}`,
      conflict: () => `conflict, ${T("\\dot c_0<0<\\dot c_1")}`,
    };
    host.innerHTML = `<p class="stage3-readout" data-role="unit" style="text-align:left;font-size:13px;line-height:1.45;margin:0 0 6px"></p>
      <div data-role="bars" style="margin:0 0 10px"></div>
      <div class="fig-buttons" style="margin:0 0 4px"><div class="seg" role="group" aria-label="Ratio shown in the histogram">
        <button type="button" data-view="cert">s⋆ / s<sub>cert</sub></button><button type="button" data-view="end">s⋆ / s<sub>end</sub></button><button type="button" data-view="struct">s⋆(L) / s⋆</button></div></div>
      <svg class="fig" data-role="hist" viewBox="0 0 640 220" role="img" aria-label="Histogram of a ratio of radii over the seeded families"></svg>
      <svg class="fig" data-role="scatter" viewBox="0 0 640 330" role="img" aria-label="The explicit radius against the end of the true advantage, both on log scales, one point per family"></svg>
      <p data-role="legend" style="margin:2px 0 0;text-align:center;font:13px/1.6 var(--font);color:var(--ink-2)">
        <span style="white-space:nowrap"><svg width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="6" r="4.5" style="fill:var(--band);stroke:var(--band-ink);stroke-width:1.4"/></svg> ${"M<sub>λ</sub> &gt; ε<sub>B</sub>"}</span>&ensp;
        <span style="white-space:nowrap"><svg width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><circle cx="6" cy="6" r="4.5" style="fill:var(--surface);stroke:var(--band-ink);stroke-width:1.4"/></svg> ${"M<sub>λ</sub> ≤ ε<sub>B</sub>"}</span>&ensp;
        <span style="white-space:nowrap"><svg width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-1px" aria-hidden="true"><path d="M2 1L11 6L2 11Z" style="fill:var(--surface);stroke:var(--band-ink);stroke-width:1.4"/></svg> censored: advantage beyond the cap</span></p>
      <p class="fig-status" style="text-align:center;font:13px var(--font);color:var(--ink-3);margin:2px 0"></p>
      <div class="stage3-readout" data-role="out" aria-live="polite" style="text-align:left;font-size:13.5px;line-height:1.5"></div>`;
    const bars = host.querySelector('[data-role="bars"]'), hist = host.querySelector('[data-role="hist"]'), scat = host.querySelector('[data-role="scatter"]');
    const status = host.querySelector(".fig-status"), out = host.querySelector('[data-role="out"]');
    host.querySelector('[data-role="unit"]').innerHTML = `<b>Sampling unit:</b> one random family (plant law, parent gain, weights, training grid). <b>Seeds:</b> ${ODDS.first}–${ODDS.first + ODDS.count - 1}, all ${ODDS.count}, fixed before any share was computed. <b>Generator:</b> ${ODDS.generator}. The end of the advantage ${T("s_{\\rm end}")} is scanned up to ${T("100(\\|K\\|_F+1)")}.`;
    const isNarrow = () => host.clientWidth > 0 && host.clientWidth < 520;
    let lastNarrow = null;

    function draw() {
      const recs = RECS.slice(), S = oddsSummary(recs), n = recs.length, narrow = isNarrow();
      lastNarrow = narrow;
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.hist; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      status.textContent = n < ODDS.count ? `Computing family ${n + 1} of ${ODDS.count} (seed ${ODDS.first + n}); the panels fill in as they come.` : "";
      // ---- bars (HTML, so that labels wrap on a phone)
      bars.innerHTML = S.rows.map((r) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 4.2em;gap:2px 8px;align-items:center;margin:3px 0;font:13.5px/1.35 var(--font);color:var(--ink)">
          <span>${LABELS[r.key]()}</span><span style="text-align:right;font-variant-numeric:tabular-nums">${q(`share-${r.key}`, r.share, n ? pct(r.share, 0) : "—")}</span>
          <span style="grid-column:1 / span 2;height:8px;border-radius:4px;background:var(--surface-3);overflow:hidden"><span style="display:block;height:100%;width:${(100 * r.share).toFixed(1)}%;background:${r.key === "MgtE" ? "var(--band)" : r.key === "dcPos" ? "var(--arm1)" : "var(--ink-3)"}"></span></span></div>`).join("") +
        `<p style="margin:4px 0 0;font:12.5px var(--font);color:var(--ink-3)">Shares of the ${n} families computed so far (count ${S.rows.map((r) => r.count).join(", ")}).</p>`;
      // ---- histogram
      const px = Math.floor(hist.getBoundingClientRect().width || host.clientWidth);
      const W = narrow ? Math.max(280, Math.min(360, px || 360)) : 640, Hh = 220, M = { l: narrow ? 40 : 52, r: 12, t: 26, b: 36 };
      hist.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
      const pos = recs.filter((r) => r.applicable && r.dc > 0 && r.fJ > 0);
      let vals, xr, xl, med;
      if (st.hist === "cert") { vals = pos.filter((r) => r.sCert > 0).map((r) => r.sStar / r.sCert); xr = [0, 0.6]; xl = subify("s⋆ / s_cert (families with ċ₁ > ċ₀)"); med = S.cert.median; }
      else if (st.hist === "struct") { vals = recs.filter((r) => r.applicable && r.fJ > 0 && r.M > r.epsB && r.sStar > 0).map((r) => r.sStarL / r.sStar); xr = [0, 1]; xl = subify("s⋆(L) / s⋆ (families with M_λ > ε_B)"); med = S.structural.median; }
      else { vals = pos.filter((r) => r.sEnd > 0 || r.censored).map((r) => Math.log10(r.sStar / (r.censored ? r.cap : r.sEnd))); xr = [-5, 0]; xl = subify("log₁₀(s⋆ / s_end); censored at the cap"); med = S.endAtBound.median != null ? Math.log10(S.endAtBound.median) : null; }
      const nb = 20, bw = (xr[1] - xr[0]) / nb, counts = new Array(nb).fill(0);
      for (const v of vals) counts[Math.max(0, Math.min(nb - 1, Math.floor((v - xr[0]) / bw)))]++;
      const cmax = Math.max(4, ...counts);
      const fr = frame(W, Hh, M, xr, [0, cmax * 1.1], { xlabel: xl, ylabel: "families", yticks: nice(0, cmax, 3).filter((v) => Number.isInteger(v)), xticks: st.hist === "end" ? [-5, -4, -3, -2, -1, 0] : nice(xr[0], xr[1], narrow ? 3 : 6) });
      let g = fr.g;
      counts.forEach((c, i) => { if (c) g += `<rect data-role="bin" x="${f1(fr.X(xr[0] + i * bw) + 1)}" y="${f1(fr.Y(c))}" width="${f1(fr.X(xr[0] + bw) - fr.X(xr[0]) - 2)}" height="${f1(fr.Y(0) - fr.Y(c))}" style="fill:${st.hist === "struct" ? "var(--band)" : "var(--turn)"};opacity:0.8"/>`; });
      if (med != null) g += seg(fr.X(med), M.t, fr.X(med), Hh - M.b, "var(--ink)", { w: 1.6, dash: "5 3" }) + text(fr.X(med) + 4, M.t + 12, `median ${st.hist === "end" ? pct(10 ** med, 2) : num(med, 3)}`, { color: "var(--ink)" });
      if (st.hist === "end") g += text(fr.X(-4.95), M.t + 12, "−2 = 1%, −1 = 10%", { color: "var(--ink-3)" });
      hist.innerHTML = g;
      // ---- scatter: s_end (x) against s⋆ (y), log-log
      const Hs = narrow ? 300 : 330, Ms = { l: narrow ? 44 : 56, r: 14, t: 26, b: 38 };
      scat.setAttribute("viewBox", `0 0 ${W} ${Hs}`);
      const xr2 = [-3, 3], yr2 = [-5, 0];
      const X = (lv) => Ms.l + ((lv - xr2[0]) / (xr2[1] - xr2[0])) * (W - Ms.l - Ms.r), Y = (lv) => Hs - Ms.b - ((lv - yr2[0]) / (yr2[1] - yr2[0])) * (Hs - Ms.t - Ms.b);
      const lg = (v) => Math.log10(v);
      let h2 = "";
      for (let e = xr2[0]; e <= xr2[1]; e++) h2 += `<line class="gridline" x1="${f1(X(e))}" x2="${f1(X(e))}" y1="${Ms.t}" y2="${Hs - Ms.b}"/>` + text(X(e), Hs - Ms.b + 15, e >= -2 && e <= 2 ? String(10 ** e) : `10${String(e).split("").map((c) => SUP[c]).join("")}`, { anchor: "middle", color: "var(--ink-3)", halo: false, role: "tick" });
      for (let e = yr2[0]; e <= yr2[1]; e++) h2 += `<line class="gridline" x1="${Ms.l}" x2="${W - Ms.r}" y1="${f1(Y(e))}" y2="${f1(Y(e))}"/>` + text(Ms.l - 4, Y(e) + 4, e >= -2 ? String(10 ** e) : `10${String(e).split("").map((c) => SUP[c]).join("")}`, { anchor: "end", color: "var(--ink-3)", halo: false, role: "tick" });
      h2 += seg(Ms.l, Hs - Ms.b, W - Ms.r, Hs - Ms.b, "var(--ink-3)", { w: 1 }) + seg(Ms.l, Ms.t, Ms.l, Hs - Ms.b, "var(--ink-3)", { w: 1 });
      // ratio lines s⋆ = r·s_end, clipped to the frame
      for (const [r, name] of [[1, "s⋆ = s_end"], [0.1, "10%"], [0.01, "1%"], [0.001, "0.1%"]]) {
        const lr = lg(r), x0 = Math.max(xr2[0], yr2[0] - lr), x1 = Math.min(xr2[1], yr2[1] - lr);
        if (x1 <= x0) continue;
        h2 += seg(X(x0), Y(x0 + lr), X(x1), Y(x1 + lr), "var(--ink-3)", { w: 1, dash: "3 4", op: 0.9 });
        h2 += text(X(x1) - 3, Y(x1 + lr) + (x1 + lr >= yr2[1] - 0.01 ? 13 : -4), subify(name), { anchor: "end", color: "var(--ink-3)", halo: true, role: "ratio-label" });
      }
      for (const r of pos) {
        if (!(r.sStar > 0)) continue;
        const xe = r.censored ? r.cap : r.sEnd;
        if (!(xe > 0)) continue;
        const px = X(Math.max(xr2[0], Math.min(xr2[1], lg(xe)))), py = Y(Math.max(yr2[0], Math.min(yr2[1], lg(r.sStar))));
        const gt = r.M > r.epsB, sel = st.pick === r.seed;
        if (r.censored) h2 += `<path data-pt="${r.seed}" d="M${f1(px - 4)} ${f1(py - 5)}L${f1(px + 5)} ${f1(py)}L${f1(px - 4)} ${f1(py + 5)}Z" style="fill:${gt ? "var(--band)" : "var(--surface)"};stroke:var(--band-ink);stroke-width:1.4;cursor:pointer"/>`;
        else h2 += `<circle data-pt="${r.seed}" cx="${f1(px)}" cy="${f1(py)}" r="${sel ? 6 : 4.2}" style="fill:${gt ? "var(--band)" : "var(--surface)"};stroke:${sel ? "var(--ink)" : "var(--band-ink)"};stroke-width:${sel ? 2.2 : 1.4};cursor:pointer"/>`;
      }
      h2 += text(W - Ms.r, Hs - 4, subify("end of the true advantage s_end (log)"), { anchor: "end", color: "var(--ink-2)", italic: true, halo: false, role: "axis" });
      h2 += text(Ms.l + 4, Ms.t - 8, "explicit radius s⋆ (log)", { color: "var(--ink-2)", halo: false, role: "axis" });
      scat.innerHTML = h2;
      // ---- readout
      const lines = [];
      const c = S.cert, e = S.endUncensored, s2 = S.structural;
      lines.push(`<b>${q("oddsN", n, String(n))}</b> of ${ODDS.count} families. ${T("\\dot c_1>\\dot c_0")} in ${q("nPos", S.rows[3].count, String(S.rows[3].count))}; among them ${T("M_\\lambda\\le\\epsilon_B")} in ${q("dcPosButMle", S.dcPosButMle, String(S.dcPosButMle))} (the sufficient condition fails, yet the targeted rate is larger), and ${T("s_{\\max}<s_\\star")} (admissibility binds) in ${q("binds", S.binds, String(S.binds))}. Turn angle over the domain: median ${q("turnMed", S.turn.median, `${num(S.turn.median, 3)}°`)}, largest ${q("turnMax", S.turn.max, `${num(S.turn.max, 3)}°`)}.`);
      if (c.n) lines.push(`${T("s_\\star/s_{\\rm cert}")}: median ${q("certMed", c.median, num(c.median, 3))}, quartiles ${q("certQ1", c.q1, num(c.q1, 3))} and ${q("certQ3", c.q3, num(c.q3, 3))}, range ${q("certMin", c.min, num(c.min, 3))}–${q("certMax", c.max, num(c.max, 3))} (${c.n} families).`);
      if (e.n || S.censored) lines.push(`${T("s_\\star/s_{\\rm end}")}: median ${q("endMed", e.median, e.median != null ? pct(e.median, 2) : "—")} over ${e.n} uncensored families, range ${q("endMin", e.min, e.min != null ? pct(e.min, 3) : "—")}–${q("endMax", e.max, e.max != null ? pct(e.max, 1) : "—")}; ${q("censored", S.censored, String(S.censored))} censored; median ${q("endBound", S.endAtBound.median, S.endAtBound.median != null ? pct(S.endAtBound.median, 2) : "—")} with the censored ones counted at the cap. The certificate itself ends early: ${T("s_{\\rm cert}/s_{\\rm end}")} has median ${q("certEnd", S.certOverEnd.median, num(S.certOverEnd.median, 3))}.`);
      if (s2.n) lines.push(`Structural reading (Corollary ${"`stage3_structural`".replace(/`/g, "")}): where ${T("M_\\lambda>\\epsilon_B")}, ${T("s_\\star(L)/s_\\star")} has median ${q("structMed", s2.median, num(s2.median, 3))}, range ${q("structMin", s2.min, num(s2.min, 3))}–${q("structMax", s2.max, num(s2.max, 3))} (${s2.n} families).`);
      if (st.pick != null) {
        const r = recs.find((x) => x.seed === st.pick);
        if (r) lines.push(`<b>Seed ${r.seed}</b>: turn ${num(r.turnDeg, 3)}°, ${T("M_\\lambda")} = ${num(r.M, 3)}, ${T("\\epsilon_B")} = ${num(r.epsB, 3)}, ${T("\\dot c_0")} = ${num(r.cdot0, 3)}, ${T("\\dot c_1")} = ${num(r.cdot1, 3)}, ${T("s_{\\max}")} = ${num(r.sMax, 3)}, ${T("s_\\star")} = ${q("pickSstar", r.sStar, num(r.sStar, 3))}, ${T("s_{\\rm cert}")} = ${num(r.sCert, 3)}, ${T("s_{\\rm end}")} = ${r.censored ? `beyond ${num(r.cap, 3)}` : num(r.sEnd, 3)}.`);
      } else lines.push(`Click a point for its family.`);
      out.innerHTML = lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("");
    }
    let raf = null;
    const schedule = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = null; if (host.isConnected) draw(); else listeners.delete(schedule); }); };
    host.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-view]");
      if (b) { st.hist = b.dataset.view; draw(); return; }
      const p = ev.target.closest("[data-pt]");
      if (p) { st.pick = +p.dataset.pt; draw(); }
    });
    let lastPx = null;
    if (typeof ResizeObserver === "function") new ResizeObserver(() => {
      const px = Math.floor(host.clientWidth);
      if (lastPx != null && (isNarrow() !== lastNarrow || (isNarrow() && Math.abs(px - lastPx) >= 8)) && RECS.length) draw();
      lastPx = px;
    }).observe(host);
    const start = () => { listeners.add(schedule); draw(); runOdds(); };
    if (RL.fig && RL.fig.whenVisible && typeof IntersectionObserver !== "undefined") RL.fig.whenVisible(host, start);
    else start();
  };

  (RL.toolbox = RL.toolbox || {}).limits = { ODDS, oddsFamily, oddsSummary, stats, quantile, gallery, flatFamily, fixedFamilies, FIXED, crossing };
})(globalThis.RL = globalThis.RL || {});
