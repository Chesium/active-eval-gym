/* Stage 3 overlay: the story scene "coverage" of the station t3-question. Registers RL.scenes.coverage.
   Three linked panels on the running example E1 (RL.coverage.examples.pinned("E1")):
     - the parameter strip: the plants θ (mass, uniform on [0.5, 2.5]) and, by step, the accepted share C_θ(K) of each
       plant's starts, the costs of the training conditions against the band, the per-plant difference between the arms
       after a step, or the per-plant first-order rates;
     - the start plane: random conditions, one plant's acceptable ellipse, the training starts and the band ring, the
       slivers that change status after a step, or the rose of edge contributions;
     - the gain plane, centred on the parent gain K_E1 (every arrow is drawn from K_E1 to scale; the circle has radius 1):
       the training descent arrows, D0 and -b, the mixed step D1 and the turn, the two short steps, the threshold mean and
       its shadows; in step 8 it gives way to the race of the true difference against the guarantee.
   Step 9 switches to E5 at a low threshold (RL.coverage.examples.collinear({h: 0.6, w: 0.15, lambda: 0.62})), where
   targeting reverses the step and loses.
   Step keys (all optional): strip = "coverage" | "costs" | "diff" | "rate" | "e5"; start = "cloud" | "plant" | "train" |
   "step" | "rose" | "e5"; gain = "point" | "arrows" | "turn" | "steps" | "rates" | "race" | "e5"; theta: the plant in the
   start plane; s: the step length of "step", "diff" and "steps" (a number, or "guaranteed" for min(s_max, s⋆));
   views: on narrow screens (below 520 px) the picture shows one panel at a time, the panels a step's text uses, in this
   order ("strip", "start", "gain"); it moves on every HOLD ms (10 s) (not with reduced motion) and on a tap, and a pager in the
   corner says which view is shown (a tap stops the automatic moves for that step). focus: the older one-panel form.
   note: the foot note; formula and numbers as in RL.sceneKit.formula ([story.numbers_narrow] replaces lines on narrow
   screens).
   Numbers: the [story.numbers] lines are templates; each @name@ slot is filled here from the engine (slots below), so
   every number on screen is computed. Heavy results (constants(), the race, scan()) are computed once, after the first
   steps are drawn, and cached; s⋆ is numerical (constants().rigor, audit B4).
   Declared choices (story config): 400 random conditions, starts from RL.coverage.rng(1) (two standard normals per start,
   as cov-setting), plants from RL.coverage.rng(2) (θ = 0.5 + 2u); step length s = 0.2 for step 6; plant θ = 1 for the
   ellipse (as cov-setting) and θ = 2.5 for the training starts (the training plant with the most band conditions).
   Drawing: one SVG whose viewBox is its drawn width in CSS px, so a 12-unit label is 12 px at every width; it is laid
   out again when the width changes. Colors: the overlay tokens --arm0, --arm1, --band, --band-fill, --edge, --turn and
   the public ink tokens. Buttons: none (the page switches modes on any button[data-mode]). */
(function (RL) {
  "use strict";
  RL.scenes = RL.scenes || {};
  const NS = "http://www.w3.org/2000/svg";

  // ---------------------------------------------------------------- formatting
  const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "0");
  const minus = (s) => String(s).replace(/^-/, "−");
  const fix = (v, d) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  // n significant digits, as plain decimals (the numbers here are between 1e-4 and 1e2)
  const sig = (v, n) => {
    if (!Number.isFinite(v)) return "?";
    if (v === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(v)));
    return v.toFixed(Math.max(0, n - 1 - e));
  };
  const texNum = (s) => s.replace(/−/g, "-");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // ---------------------------------------------------------------- SVG pieces
  function text(x, y, s, { size = 12.5, color = "var(--ink-2)", anchor = "start", italic = false, weight = 0, halo = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${halo ? ' class="halo"' : ""} style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}${weight ? `;font-weight:${weight}` : ""}">${s}</text>`;
  }
  const sub = (s) => `<tspan dy="0.3em" style="font-size:11px">${s}</tspan><tspan dy="-0.3em"> </tspan>`; // 11 px: the smallest label size
  function line(x1, y1, x2, y2, color, { w = 1.4, dash = "", op = 1, cap = "butt" } = {}) {
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w};stroke-linecap:${cap}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2.2, head = 9, op = 1, dash = "" } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.8) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.55 * L), hw = 0.42 * hl, bx = x2 - ux * hl, by = y2 - uy * hl;
    return line(x1, y1, bx, by, color, { w, op, dash }) +
      `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  const dot = (x, y, r, color, op = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:${color}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  const ring = (x, y, r, color, w = 1.1, op = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:var(--surface);stroke:${color};stroke-width:${w}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  const poly = (pts, close = true) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + (close ? "Z" : "");
  // "D̂ with a subscript": the serif font places a combining circumflex badly, so the hat is drawn.
  function hatD(x, y, s, color, size = 13.5) {
    const xc = x + 0.37 * size, yb = y - 0.78 * size, yt = y - 0.98 * size;
    const d = `M${f1(xc - 0.2 * size)} ${f1(yb)}L${f1(xc)} ${f1(yt)}L${f1(xc + 0.2 * size)} ${f1(yb)}`;
    return text(x, y, `D${sub(s)}`, { size, color, italic: true }) + `<path d="${d}" style="fill:none;stroke:${color};stroke-width:1.2;stroke-linejoin:round"/>`;
  }
  const legendBack = (b, rows) => `<rect x="${f1(b.x + 3)}" y="${f1(b.y + b.h - 8 - 17 * rows)}" width="${f1(b.w - 6)}" height="${f1(17 * rows + 5)}" rx="6" style="fill:var(--surface);opacity:0.88"/>`;
  const frame = (b) => `<rect x="${f1(b.x + 0.5)}" y="${f1(b.y + 0.5)}" width="${f1(b.w - 1)}" height="${f1(b.h - 1)}" rx="10" style="fill:none;stroke:var(--line);stroke-width:1"/>`;

  // ---------------------------------------------------------------- engine data (computed once, shared)
  const DATA = {};
  let instances = 0;
  const engine = () => RL.coverage;
  // spectral radius of a 2×2 matrix
  function radius2(G) {
    const tr = G[0][0] + G[1][1], det = G[0][0] * G[1][1] - G[0][1] * G[1][0], disc = tr * tr - 4 * det;
    if (disc < 0) return Math.sqrt(det);
    const r = Math.sqrt(disc);
    return Math.max(Math.abs((tr + r) / 2), Math.abs((tr - r) / 2));
  }
  function e1(cfg) {
    if (DATA.e1) return DATA.e1;
    const C = engine(), L = C.linalg, ex = C.examples.pinned("E1"), fam = ex.family, K = ex.K, h = fam.h;
    const a = C.arms(fam, K), lo = fam.plant.lo, hi = fam.plant.hi, dirs = fam.dirs;
    const thetas = Array.from({ length: 81 }, (_, i) => lo + ((hi - lo) * i) / 80);
    // C_θ(K): the share of plant θ's starts that are accepted, on the engine's own direction law and radial CDF
    const plantCov = (Kg, th) => {
      const P = C.costMatrix(fam, Kg, th);
      let c = 0;
      for (let d = 0; d < dirs.vectors.length; d++) {
        const q = L.quadForm(P, dirs.vectors[d]);
        c += dirs.weights[d] * (q > 0 ? fam.radial.F(Math.sqrt(h / q)) : 1);
      }
      return c;
    };
    const n = cfg.cloud ?? 400, rx = C.rng(cfg.seed_starts ?? 1), rt = C.rng(cfg.seed_plants ?? 2), cloud = [];
    for (let i = 0; i < n; i++) cloud.push({ x: [rx.normal(), rx.normal()] });
    let acc = 0;
    for (const p of cloud) {
      p.theta = lo + (hi - lo) * rt.next();
      p.ok = L.quadForm(C.costMatrix(fam, K, p.theta), p.x) <= h;
      if (p.ok) acc++;
    }
    const pts = fam.train.grid.points;
    DATA.e1 = {
      C, L, fam, K, h, a, lo, hi, dirs, thetas, plantCov, cloud, acc, pts,
      covCurve: thetas.map((t) => plantCov(K, t)),
      flat: (M) => [M[0][0], M[0][1]],
      center: [K[0][0], K[0][1]],
      steps: {}, P: {},
    };
    return DATA.e1;
  }
  const P = (d, Kg, th) => { const k = `${Kg[0][0]},${Kg[0][1]},${th}`; return (d.P[k] ||= d.C.costMatrix(d.fam, Kg, th)); };
  function stepOf(d, s) {
    const key = s.toFixed(9);
    if (d.steps[key]) return d.steps[key];
    const { C, fam, K, a } = d, K0 = C.stepGain(K, a.D0hat, s), K1 = C.stepGain(K, a.D1hat, s);
    return (d.steps[key] = {
      s, K0, K1, C0: C.coverage(fam, K0).value, C1: C.coverage(fam, K1).value,
      diff: d.thetas.map((t) => d.plantCov(K1, t) - d.plantCov(K0, t)),
    });
  }
  // heavy results, each computed once: constants() (about 40-80 ms), scan() (about 0.3 s), the race curve
  function csOf(d) {
    if (d.cs) return d.cs;
    const cs = (d.cs = d.C.constants(d.fam, d.K)), pp = cs.perPair, nd = d.fam.nd, nodes = d.fam.plant.nodes, nu = d.dirs.weights;
    d.rose = [new Float64Array(nd), new Float64Array(nd)];
    d.plantRate = [nodes.map(() => 0), nodes.map(() => 0)];
    for (let k = 0; k < nodes.length; k++) for (let j = 0; j < nd; j++) {
      const q = k * nd + j, wk = pp.weight[q] / nu[j];
      d.rose[0][j] += wk * pp.omega[q] * pp.a0[q];
      d.rose[1][j] += wk * pp.omega[q] * pp.a1[q];
      d.plantRate[0][k] += nu[j] * pp.omega[q] * pp.a0[q];
      d.plantRate[1][k] += nu[j] * pp.omega[q] * pp.a1[q];
    }
    return cs;
  }
  function scanOf(d) {
    if (d.scan) return d.scan;
    const nK = d.C.linalg.normF(d.K);
    return (d.scan = d.C.scan(d.fam, d.K, { sCap: 100 * (nK + 1) })); // the declared cap of the example search
  }
  function raceOf(d) {
    if (d.race) return d.race;
    const sEnd = scanOf(d).sEnd, top = sEnd ? 1.1 * sEnd : 1.15, n = 120;
    const ss = Array.from({ length: n }, (_, i) => (top * (i + 1)) / n);
    return (d.race = { top, ss, diff: d.C.difference(d.fam, d.K, ss).map((r) => r.diff) });
  }
  function e5() {
    if (DATA.e5) return DATA.e5;
    const C = engine(), ex = C.examples.collinear({ h: 0.6, w: 0.15, lambda: 0.62 }), fam = ex.family, K = ex.K, h = fam.h;
    const a = C.arms(fam, K);
    const plants = fam.plant.nodes.map((nd) => {
      const p = C.costMatrix(fam, K, nd.theta)[0][0], r = Math.sqrt(h / p);
      return { theta: nd.theta, weight: nd.weight, p, r, cov: fam.radial.F(r) };
    });
    return (DATA.e5 = { C, fam, K, h, a, plants, pts: fam.train.grid.points, flat: (M) => [M[0][0], M[1][0]], center: [K[0][0], K[1][0]] });
  }
  const ready = (d, what) => what.every((k) => d[k]);

  // ---------------------------------------------------------------- the number slots of [story.numbers]
  function slots(cfg) {
    const d = e1(cfg), a = d.a, out = {};
    const D0 = d.flat(a.D0), b = d.flat(a.b);
    out.cov = fix(a.coverage, 3);
    out.acc = String(d.acc);
    out.n = String(d.cloud.length);
    out.covPlant = fix(d.plantCov(d.K, 1), 3);
    const rhoAt = (th) => radius2(d.L.sub(d.fam.A(th), d.L.mul(d.fam.B(th), d.K)));
    out.rho = fix(rhoAt(1), 3);
    // the largest closed-loop eigenvalue magnitude over the plant range (201 plants, both ends included)
    out.rhoMax = fix(Math.max(...Array.from({ length: 201 }, (_, i) => rhoAt(d.lo + ((d.hi - d.lo) * i) / 200))), 3);
    out.band = String(a.band.length);
    out.grid = String(a.costs.length);
    out.w = fix(a.w ?? d.fam.train.w, 3);
    out.h = fix(d.h, 2);
    out.nD0 = fix(Math.hypot(...D0), 3);
    out.nb = fix(Math.hypot(...b), 3);
    out.turn = fix(a.turnAngleDeg, 1);
    out.turnNorm = fix(a.turnNorm, 3);
    out.M = fix(a.M, 3);
    out.epsB = fix(a.epsB, 3);
    const s = cfg.s_step ?? 0.2, st = stepOf(d, s);
    out.s = String(s);
    out.dC = sig(st.C1 - st.C0, 4);
    out.dipStep = texNum(minus(sig(st.diff[0], 3))); // θ = 0.5, the lightest plant: targeted − background after the step
    out.c0 = sig(a.cdot0, 4);
    out.c1 = sig(a.cdot1, 4);
    out.dc = sig(a.cdot1 - a.cdot0, 6);
    out.rb = sig(a.rateBound, 6);
    if (d.cs) { out.sStar = fix(d.cs.sStar, 4); out.sMax = fix(d.cs.sMax, 4); out.sG = fix(d.cs.sGuaranteed, 4); out.sStarL = fix(d.cs.structural.sStar, 4); }
    if (d.scan) out.sEnd = fix(d.scan.sEnd, 4);
    if (d.cs && d.scan) out.ratio = fix(d.cs.sGuaranteed / d.scan.sEnd, 3);
    const v = e5(), b5 = v.a;
    out.M5 = fix(b5.M, 4);
    out.eps5 = fix(b5.epsB, 4);
    out.c05 = texNum(minus(fix(b5.cdot0, 5)));
    out.c15 = texNum(minus(fix(b5.cdot1, 5)));
    return out;
  }
  const fill = (tpl, vals) => tpl.replace(/@(\w+)@/g, (_, k) => (k in vals ? vals[k] : "\\dots"));

  // ---------------------------------------------------------------- the scene
  RL.scenes.coverage = {
    create(card, cfg) {
      if (!RL.coverage) {
        card.innerHTML = `<p class="scene-note">The Stage 3 engine (RL.coverage, lab/coverage.js) is not loaded.</p>`;
        return { apply() {}, destroy() {} };
      }
      const kit = RL.sceneKit;
      card.innerHTML = `<style>
          .cov-scene { display:block; width:100%; height:auto; overflow:visible; }
          .cov-scene text { font-family: var(--serif); }
          .cov-scene .cov-in { animation: cov-in 0.4s ease both; }
          @keyframes cov-in { from { opacity: 0; } to { opacity: 1; } }
          @media (prefers-reduced-motion: reduce) { .cov-scene .cov-in { animation: none; } }
          .scene-coverage .scene-foot { font-size: 12px; line-height: 1.35; }
          .cov-scene:focus { outline: none; }
          .cov-scene:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; border-radius: 8px; }
        </style>
        <svg class="fig cov-scene" xmlns="${NS}" role="img" aria-label="The coverage story: the plant strip, the start plane and the gain plane"><g data-panel="strip"></g><g data-panel="start"></g><g data-panel="gain"></g><g data-pager=""></g></svg>
        ${kit.FORMULA}<div class="scene-foot"><span class="scene-note"></span></div>`;
      const svg = card.querySelector("svg"), note = card.querySelector(".scene-note");
      const pagerLayer = svg.querySelector("[data-pager]");
      const layers = { strip: svg.querySelector('[data-panel="strip"]'), start: svg.querySelector('[data-panel="start"]'), gain: svg.querySelector('[data-panel="gain"]') };
      const narrowAtStart = (svg.getBoundingClientRect().width || card.clientWidth || 600) < 520;
      // narrow screens: [story.numbers_narrow] replaces the lines it names with shorter ones
      const templates = Object.assign({}, cfg.numbers && typeof cfg.numbers === "object" ? cfg.numbers : {}, narrowAtStart ? cfg.numbers_narrow || {} : {});
      const lines = {}; // the filled lines; sceneKit.formula keeps this object and reads it at every step
      const refill = () => { const v = slots(cfg); for (const k in templates) lines[k] = fill(templates[k], v); };
      refill();
      // narrow screens: the formula in three rows (formula_narrow), so the sticky picture stays short
      const showFormula = kit.formula(card, { formula: narrowAtStart && cfg.formula_narrow ? cfg.formula_narrow : cfg.formula, numbers: lines });
      let current = null, width = 0, drawn = {}, timer = 0, alive = true, view = 0, cycle = 0;
      const HOLD = 10000; // a slow automatic move between views; a tap moves on and stops it for that step
      const viewsOf = (st) => (Array.isArray(st.views) && st.views.length ? st.views : [["strip", "gain"].includes(st.focus) ? st.focus : "start"]).filter((p) => ["strip", "start", "gain"].includes(p));
      const narrowNow = () => (svg.getBoundingClientRect().width || card.clientWidth || 600) < 520;
      // move to the next view of the step (narrow screens): on a timer, or on a tap, which stops the timer
      function nextView(byHand) {
        if (!current || !narrowNow() || viewsOf(current).length < 2) return;
        view = (view + 1) % viewsOf(current).length;
        draw(current);
        if (byHand) { clearInterval(cycle); cycle = 0; }
      }
      svg.addEventListener("click", () => nextView(true));
      svg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nextView(true); } });
      const uid = `cov${++instances}`;

      // ---- layout: boxes in CSS px (the viewBox is the drawn width)
      function layout() {
        const W = Math.max(280, Math.round(svg.getBoundingClientRect().width || card.clientWidth || 600));
        width = W;
        const wide = W >= 520;
        if (wide) {
          const SH = 128, PW = (W - 14) / 2, PH = Math.min(PW, 330);
          return { W, wide, H: SH + 12 + PH, strip: { x: 0, y: 0, w: W, h: SH }, start: { x: 0, y: SH + 12, w: PW, h: PH }, gain: { x: PW + 14, y: SH + 12, w: PW, h: PH } };
        }
        // narrow screens: one panel at a time, the one the step names (st.focus), so the sticky picture stays short
        const box = { x: 0, y: 0, w: W, h: 236 };
        return { W, wide, H: 236, strip: box, start: box, gain: box };
      }

      // ---- the parameter strip
      function drawStrip(b, st, wide) {
        const d = e1(cfg), mode = st.strip || "coverage", tall = !wide; // narrow screens draw the strip as a full panel
        const ml = wide ? 46 : 38, mr = 10, top = b.y + (wide ? 26 : 30), bot = b.y + b.h - (wide ? 34 : 40);
        const e5mode = mode === "e5", lo = e5mode ? 0.2 : d.lo, hi = e5mode ? 1.2 : d.hi;
        const X = (t) => b.x + ml + ((t - lo) / (hi - lo)) * (b.w - ml - mr);
        const fs = wide ? 12.5 : 11.5;
        let g = tall ? frame(b) : "";
        const yAxis = (yLo, yHi, ticks, fmt) => {
          const Y = (v) => bot - ((v - yLo) / (yHi - yLo)) * (bot - top);
          let s = "";
          for (const v of ticks) s += line(b.x + ml, Y(v), b.x + b.w - mr, Y(v), "var(--line)", { w: 1 }) + text(b.x + ml - 5, Y(v) + 4, fmt(v), { size: 11.5, anchor: "end", color: "var(--ink-3)", halo: false });
          return { Y, s };
        };
        const xTicks = () => {
          let s = line(b.x + ml, bot, b.x + b.w - mr, bot, "var(--ink-3)", { w: 1 });
          const ts = e5mode ? [0.3, 0.7, 1.1] : wide ? [0.5, 1, 1.5, 2, 2.5] : [0.5, 1.5, 2.5];
          for (const t of ts) s += text(X(t), bot + 14, String(t), { size: 11.5, anchor: t === lo ? "start" : t === hi ? "end" : "middle", color: "var(--ink-3)", halo: false });
          if (wide || tall) s += text(b.x + b.w / 2, b.y + b.h - (wide ? 4 : 10), e5mode ? "plant θ (three plants, equal weight)" : "plant θ (mass), uniform on [0.5, 2.5]", { size: 11.5, anchor: "middle", color: "var(--ink-3)", halo: false });
          return s;
        };
        const title = (s, short) => text(b.x + 8, b.y + 16, wide || !short ? s : short, { size: wide ? 12.5 : 12, color: "var(--ink-2)", weight: 600, halo: false });
        const sTxt = (x) => String(+x.toPrecision(3));
        const curve = (xs, ys, Y, color, w = 2) => `<path d="${poly(xs.map((t, i) => [X(t), Y(ys[i])]), false)}" style="fill:none;stroke:${color};stroke-width:${w};stroke-linejoin:round"/>`;
        const marker = (t, Y, v) => line(X(t), top - 2, X(t), bot, "var(--edge)", { w: 1.2, dash: "3 3" }) + (v == null ? "" : dot(X(t), Y(v), 3.6, "var(--edge)"));
        if (mode === "coverage") {
          const ax = yAxis(0, 1, wide ? [0, 0.5, 1] : [0, 1], (v) => String(v));
          g += title(`C${sub("θ")}(K): accepted share of plant θ's starts`, `C${sub("θ")}(K): accepted share per plant`) + ax.s + curve(d.thetas, d.covCurve, ax.Y, "var(--ink)");
          const cov = d.a.coverage;
          g += line(b.x + ml, ax.Y(cov), b.x + b.w - mr, ax.Y(cov), "var(--ink-2)", { w: 1.2, dash: "5 4" }) + text(b.x + b.w - mr - 2, ax.Y(cov) + 15, `average C(K) = ${fix(cov, 3)}`, { size: 11.5, anchor: "end" });
          if (st.rug) for (const p of d.cloud) g += line(X(p.theta), bot, X(p.theta), bot - 5, "var(--ink-3)", { w: 0.8, op: 0.55 });
          if (st.theta != null) g += marker(st.theta, ax.Y, d.plantCov(d.K, st.theta));
        } else if (mode === "costs") {
          const a = d.a, w = a.w ?? d.fam.train.w, yHi = Math.max(...a.costs) * 1.06;
          const ax = yAxis(0, yHi, wide ? [0, 10, 20] : [0, 20], (v) => String(v));
          const Y = ax.Y;
          g += title(`training conditions: cost J at K${sub("E1")} · band |J − h| ≤ w`, "training costs J and the band") + ax.s;
          g += `<rect x="${f1(b.x + ml)}" y="${f1(Y(d.h + w))}" width="${f1(b.w - ml - mr)}" height="${f1(Y(d.h - w) - Y(d.h + w))}" style="fill:var(--band-fill);stroke:var(--band);stroke-width:0.8"/>`;
          g += line(b.x + ml, Y(d.h), b.x + b.w - mr, Y(d.h), "var(--edge)", { w: 1.2 }) + text(X(d.lo + 0.75 * (d.hi - d.lo)), Y(d.h + w) - 5, "band around h", { size: 12, anchor: "middle", color: "var(--band-ink)" });
          const thetas = [...new Set(d.pts.map((p) => p.theta))], nd = d.pts.length / thetas.length / 3;
          d.pts.forEach((p, i) => {
            const jdir = Math.floor((i % (nd * 3)) / 3), off = (jdir - (nd - 1) / 2) * (wide ? 0.035 : 0.05);
            const x = X(Math.min(d.hi - 0.02, Math.max(d.lo + 0.02, p.theta + off))), y = Y(a.costs[i]);
            g += a.inBand[i] ? dot(x, y, 3.6, "var(--band)") : dot(x, y, 2.4, "var(--arm0)", 0.85);
          });
          if (st.theta != null) g += marker(st.theta, Y, null);
        } else if (mode === "diff") {
          const s = sOf(st), sd = stepOf(d, s), up = Math.max(...sd.diff) * 1.25, lowest = Math.min(...sd.diff);
          const m = up > 0 ? up : Math.max(...sd.diff.map(Math.abs)), dn = Math.max(-lowest, 0) > 2.2 * m ? -1.6 * m : Math.min(lowest * 1.1, -0.2 * m);
          const ax = yAxis(dn, m, [0], () => "0");
          const clipY = (v) => Math.max(dn, v);
          g += title(`per plant: C${sub("θ")} after the targeted step − after the background step (s = ${sTxt(s)})`, "per plant: targeted − background") + ax.s;
          const pos = sd.diff.map((v) => Math.max(0, v)), neg = sd.diff.map((v) => clipY(Math.min(0, v)));
          const area = (vals, color) => `<path d="${poly([[X(d.thetas[0]), ax.Y(0)], ...d.thetas.map((t, i) => [X(t), ax.Y(vals[i])]), [X(d.thetas.at(-1)), ax.Y(0)]])}" style="fill:${color};opacity:0.28"/>`;
          g += area(pos, "var(--arm1)") + area(neg, "var(--arm0)") + curve(d.thetas, sd.diff.map(clipY), ax.Y, "var(--ink)", 1.6);
          // labels where the curve is not: on either side of the zero line at the right (the curve is high there), and
          // the clipped dip of the lightest plants in the empty lower region, right of the steep rise
          g += text(b.x + b.w - mr - 2, ax.Y(0) - 4, "above 0: targeting accepts more", { size: 11.5, anchor: "end", color: "var(--arm1-ink)" });
          g += text(b.x + b.w - mr - 2, ax.Y(0) + 14, "below 0: background accepts more", { size: 11.5, anchor: "end", color: "var(--arm0-ink)" });
          if (lowest < dn) g += text(X(d.lo + 0.3 * (d.hi - d.lo)), ax.Y(dn) - 4, `↓ θ = ${d.thetas[0]} dips to ${minus(sig(lowest, 3))}`, { size: 11.5, color: "var(--arm0-ink)" });
          if (st.theta != null) g += marker(st.theta, ax.Y, d.plantCov(sd.K1, st.theta) - d.plantCov(sd.K0, st.theta));
        } else if (mode === "rate") {
          if (!d.cs) return g + title("working out the rates…");
          const nodes = d.fam.plant.nodes.map((n) => n.theta), r = d.plantRate, yHi = Math.max(...r[0], ...r[1]) * 1.1;
          const ax = yAxis(0, yHi, [0], () => "0");
          g += title("per plant: first-order coverage rate of each arm", "per plant: the rate of each arm") + ax.s;
          g += curve(nodes, r[0], ax.Y, "var(--arm0)", 2) + curve(nodes, r[1], ax.Y, "var(--arm1)", 2.4);
          const c0 = d.a.cdot0, c1 = d.a.cdot1;
          g += line(b.x + ml, ax.Y(c0), b.x + b.w - mr, ax.Y(c0), "var(--arm0)", { w: 1, dash: "4 4" }) + line(b.x + ml, ax.Y(c1), b.x + b.w - mr, ax.Y(c1), "var(--arm1)", { w: 1, dash: "4 4" });
          const lx = b.x + b.w - mr - 150, l1 = top + 10, l2 = top + 25;
          g += line(lx, l1 - 4, lx + 16, l1 - 4, "var(--arm1)", { w: 2.4 }) + text(lx + 20, l1, "targeted (dashed: ċ₁)", { size: 11.5, color: "var(--arm1-ink)" });
          g += line(lx, l2 - 4, lx + 16, l2 - 4, "var(--arm0)", { w: 2 }) + text(lx + 20, l2, "background (dashed: ċ₀)", { size: 11.5, color: "var(--arm0-ink)" });
        } else if (mode === "e5") {
          const v = e5(), ax = yAxis(0, 1, wide ? [0, 0.5, 1] : [0, 1], (x) => String(x));
          g += title(`E5: C${sub("θ")}(K) for three plants`) + ax.s;
          for (const p of v.plants) g += line(X(p.theta), ax.Y(0), X(p.theta), ax.Y(p.cov), "var(--ink)", { w: 2 }) + dot(X(p.theta), ax.Y(p.cov), 4, "var(--ink)");
          g += line(b.x + ml, ax.Y(v.a.coverage), b.x + b.w - mr, ax.Y(v.a.coverage), "var(--ink-2)", { w: 1.2, dash: "5 4" }) + text(b.x + b.w - mr - 2, ax.Y(v.a.coverage) - 5, `average C(K) = ${fix(v.a.coverage, 3)}`, { size: 11.5, anchor: "end" });
        }
        return g + xTicks();
      }

      const sOf = (st) => (st.s === "guaranteed" ? (e1(cfg).cs ? e1(cfg).cs.sGuaranteed : cfg.s_step ?? 0.2) : st.s ?? cfg.s_step ?? 0.2);

      // ---- the start plane
      function startMap(b, EX, EY) {
        const top = b.y + 24, sc = Math.min((b.w - 12) / (2 * EX), (b.h - 30) / (2 * EY));
        const cx = b.x + b.w / 2, cy = top + (b.y + b.h - 4 - top) / 2;
        return { sc, cx, cy, X: (u) => cx + sc * u, Y: (v) => cy - sc * v, ex: (b.w - 12) / (2 * sc), ey: (b.h - 30) / (2 * sc) };
      }
      function ellipse(m, Pm, level, rad = (r0) => r0) {
        const pts = [];
        for (let i = 0; i < 240; i++) {
          const t = (2 * Math.PI * i) / 240, u = [Math.cos(t), Math.sin(t)], q = Pm[0][0] * u[0] * u[0] + 2 * Pm[0][1] * u[0] * u[1] + Pm[1][1] * u[1] * u[1];
          const r = rad(Math.sqrt(level / q), t);
          pts.push([m.X(r * u[0]), m.Y(r * u[1])]);
        }
        return pts;
      }
      function startAxes(m, b) {
        let g = line(b.x + 6, m.cy, b.x + b.w - 6, m.cy, "var(--line-2)", { w: 1 }) + line(m.cx, b.y + 22, m.cx, b.y + b.h - 6, "var(--line-2)", { w: 1 });
        for (const r of [1, 2]) g += `<circle cx="${f1(m.cx)}" cy="${f1(m.cy)}" r="${f1(m.sc * r)}" style="fill:none;stroke:var(--line-2);stroke-width:1;stroke-dasharray:2 4"/>`;
        g += text(b.x + b.w - 8, m.cy - 5, `x${sub("1")}`, { size: 12, anchor: "end", italic: true, color: "var(--ink-3)" });
        g += text(m.cx + 5, b.y + 36, `x${sub("2")}`, { size: 12, italic: true, color: "var(--ink-3)" });
        g += text(m.X(1) + 2, m.cy + 13, "1", { size: 11.5, color: "var(--ink-3)", halo: false }) + text(m.X(2) + 2, m.cy + 13, "2", { size: 11.5, color: "var(--ink-3)", halo: false });
        return g;
      }
      // a panel title; on narrow screens the short form (the pager shares the title row there)
      const ptitle = (b, s, wide, short) => text(b.x + 8, b.y + 16, wide || !short ? s : short, { size: wide ? 12.5 : 12, weight: 600, color: "var(--ink-2)", halo: false });
      function drawStart(b, st, wide) {
        const mode = st.start || "cloud";
        if (mode === "e5") return drawStartE5(b, st, wide);
        if (mode === "rose") return drawRose(b, st, wide);
        const d = e1(cfg), m = startMap(b, 2.9, 3.0);
        let g = frame(b) + startAxes(m, b);
        const inView = (x) => Math.abs(x[0]) < m.ex - 0.05 && Math.abs(x[1]) < m.ey - 0.05;
        if (mode === "cloud") {
          g += ptitle(b, `${d.cloud.length} random conditions (start x, own plant θ)`, wide, `${d.cloud.length} random conditions`);
          for (const p of d.cloud) if (inView(p.x)) g += p.ok ? dot(m.X(p.x[0]), m.Y(p.x[1]), 2.3, "var(--ink)") : ring(m.X(p.x[0]), m.Y(p.x[1]), 2.4, "var(--ink-3)", 1.1);
          g += legendAccept(b, wide);
          return g;
        }
        const th = st.theta ?? 1, Pm = P(d, d.K, th);
        if (mode === "plant") {
          g += ptitle(b, `one plant, θ = ${th}: the same starts`, wide, `one plant, θ = ${th}`);
          for (const p of d.cloud) if (inView(p.x)) { const ok = d.L.quadForm(Pm, p.x) <= d.h; g += ok ? dot(m.X(p.x[0]), m.Y(p.x[1]), 2.3, "var(--ink)") : ring(m.X(p.x[0]), m.Y(p.x[1]), 2.4, "var(--ink-3)", 1.1); }
          g += `<path d="${poly(ellipse(m, Pm, d.h))}" style="fill:none;stroke:var(--edge);stroke-width:2.4"/>`;
          const tip = ellipse(m, Pm, d.h)[24], lx = b.x + b.w - 8, ly = b.y + 42;
          g += line(lx - 60, ly + 4, tip[0], tip[1], "var(--ink-2)", { w: 1 }) + dot(tip[0], tip[1], 2.6, "var(--edge)");
          g += text(lx, ly, "acceptance edge J = h", { size: 12.5, color: "var(--ink)", italic: true, anchor: "end" });
          g += legendAccept(b, wide);
          return g;
        }
        if (mode === "train") {
          const a = d.a, w = a.w ?? d.fam.train.w;
          g += ptitle(b, `plant θ = ${th}: training starts and band ring`, wide, `plant θ = ${th}: training starts`);
          const outer = ellipse(m, Pm, d.h + w), inner = ellipse(m, Pm, d.h - w);
          g += `<path d="${poly(outer)}${poly(inner.slice().reverse())}" style="fill:var(--band-fill);fill-rule:evenodd;stroke:none"/>`;
          g += `<path d="${poly(outer)}" style="fill:none;stroke:var(--band);stroke-width:1;stroke-dasharray:4 3"/><path d="${poly(inner)}" style="fill:none;stroke:var(--band);stroke-width:1;stroke-dasharray:4 3"/>`;
          g += `<path d="${poly(ellipse(m, Pm, d.h))}" style="fill:none;stroke:var(--edge);stroke-width:1.6"/>`;
          d.pts.forEach((p, i) => {
            if (Math.abs(p.theta - th) > 1e-9) return;
            const x = m.X(p.x[0]), y = m.Y(p.x[1]);
            g += a.inBand[i] ? dot(x, y, 4.6, "var(--band)") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.6" style="fill:none;stroke:var(--edge);stroke-width:1"/>` : dot(x, y, 3.3, "var(--arm0)");
          });
          const ly = b.y + b.h - 10;
          g += legendBack(b, 1) + dot(b.x + 14, ly - 4, 3.3, "var(--arm0)") + text(b.x + 22, ly, "background sample", { size: 11.5 });
          g += dot(b.x + (wide ? 150 : 150), ly - 4, 4.6, "var(--band)") + text(b.x + (wide ? 158 : 158), ly, "in the band", { size: 11.5, color: "var(--band-ink)" });
          return g;
        }
        if (mode === "step") {
          const s = sOf(st), sd = stepOf(d, s), mag = st.mag ?? 10;
          const P1 = P(d, sd.K1, th), P0 = P(d, sd.K0, th);
          g += ptitle(b, `θ = ${th}, steps s = ${+s.toPrecision(3)}: edge shifts ×${mag}`, wide, `θ = ${th}, s = ${+s.toPrecision(3)}, edges ×${mag}`);
          const r0 = (Q, t) => { const u = [Math.cos(t), Math.sin(t)]; return Math.sqrt(d.h / (Q[0][0] * u[0] * u[0] + 2 * Q[0][1] * u[0] * u[1] + Q[1][1] * u[1] * u[1])); };
          const par = [], neu = [], bg = [], sign = [];
          for (let i = 0; i <= 240; i++) {
            const t = (2 * Math.PI * i) / 240, u = [Math.cos(t), Math.sin(t)], ra = r0(Pm, t), r1 = r0(P1, t), rb = r0(P0, t);
            const rd1 = ra + mag * (r1 - ra), rdb = ra + mag * (rb - ra);
            par.push([m.X(ra * u[0]), m.Y(ra * u[1])]); neu.push([m.X(rd1 * u[0]), m.Y(rd1 * u[1])]); bg.push([m.X(rdb * u[0]), m.Y(rdb * u[1])]);
            sign.push(r1 >= ra ? 1 : -1);
          }
          let j0 = 0;
          for (let j = 1; j <= 240; j++) if (j === 240 || sign[j] !== sign[j0]) {
            const pts = par.slice(j0, j + 1).concat(neu.slice(j0, j + 1).reverse());
            g += `<path d="${poly(pts)}" style="fill:${sign[j0] > 0 ? "var(--good-ink)" : "var(--bad-ink)"};fill-opacity:0.42;stroke:none"/>`;
            j0 = j;
          }
          // the starts of the cloud that change status for this plant under the targeted step (true step, not magnified)
          let flips = 0;
          for (const p of d.cloud) {
            if (!inView(p.x)) continue;
            const o = d.L.quadForm(Pm, p.x) <= d.h, n1 = d.L.quadForm(P1, p.x) <= d.h, x = m.X(p.x[0]), y = m.Y(p.x[1]);
            if (o !== n1) { flips++; g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" style="fill:none;stroke:var(--arm1);stroke-width:2"/>`; }
            g += o ? dot(x, y, 1.9, "var(--ink)", 0.55) : ring(x, y, 2, "var(--ink-3)", 0.9, 0.55);
          }
          g += `<path d="${poly(par)}" style="fill:none;stroke:var(--edge);stroke-width:1.8"/>`;
          g += `<path d="${poly(bg)}" style="fill:none;stroke:var(--arm0);stroke-width:1.4;stroke-dasharray:3 3"/>`;
          g += `<path d="${poly(neu)}" style="fill:none;stroke:var(--arm1);stroke-width:1.8;stroke-dasharray:7 3"/>`;
          const gain1 = d.plantCov(sd.K1, th) - d.plantCov(d.K, th), gain0 = d.plantCov(sd.K0, th) - d.plantCov(d.K, th);
          const ly = b.y + b.h - 10;
          g += legendBack(b, 2) + `<rect x="${f1(b.x + 9)}" y="${f1(ly - 17 - 9)}" width="11" height="9" style="fill:var(--good-ink);fill-opacity:0.42"/>` + text(b.x + 24, ly - 17, `targeted step: net gain ${sig(gain1, 3)} for this plant`, { size: 11.5 });
          g += line(b.x + 8, ly - 4, b.x + 21, ly - 4, "var(--arm0)", { w: 1.4, dash: "3 3" }) + text(b.x + 24, ly, `background step: net gain ${sig(gain0, 3)}`, { size: 11.5, color: "var(--arm0-ink)" });
          svg.dataset.flips = String(flips);
          return g;
        }
        return g;
      }
      function legendAccept(b, wide) {
        const ly = b.y + b.h - 10;
        return legendBack(b, 1) + dot(b.x + 14, ly - 4, 2.6, "var(--ink)") + text(b.x + 22, ly, "accepted: J ≤ h", { size: 11.5 }) +
          ring(b.x + (wide ? 140 : 140), ly - 4, 2.7, "var(--ink-3)", 1.2) + text(b.x + (wide ? 148 : 148), ly, "rejected", { size: 11.5 });
      }
      function drawRose(b, st, wide) {
        const d = e1(cfg);
        let g = frame(b) + ptitle(b, "per start direction: gain per unit step", wide, "per direction: gain per unit step");
        if (!d.cs) return g + text(b.x + b.w / 2, b.y + b.h / 2, "working out the rose…", { anchor: "middle" });
        const top = b.y + 26, cx = b.x + b.w / 2, cy = top + (b.y + b.h - 40 - top) / 2, Rpx = Math.min(b.w - 16, b.y + b.h - 40 - top) / 2;
        const max = Math.max(...d.rose[0], ...d.rose[1]), k = Rpx / max, ang = d.dirs.angles;
        g += line(b.x + 6, cy, b.x + b.w - 6, cy, "var(--line-2)", { w: 1 }) + line(cx, top, cx, b.y + b.h - 26, "var(--line-2)", { w: 1 });
        const path = (vals) => poly(Array.from(vals, (v, j) => [cx + k * Math.max(0, v) * Math.cos(ang[j]), cy - k * Math.max(0, v) * Math.sin(ang[j])]));
        g += `<path d="${path(d.rose[0])}" style="fill:none;stroke:var(--arm0);stroke-width:1.8;stroke-dasharray:5 3"/>`;
        g += `<path d="${path(d.rose[1])}" style="fill:color-mix(in oklab, var(--arm1) 16%, transparent);stroke:var(--arm1);stroke-width:2.2"/>`;
        for (const [c, color] of [[d.a.cdot0, "var(--arm0)"], [d.a.cdot1, "var(--arm1)"]]) if (c > 0) g += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(k * c)}" style="fill:none;stroke:${color};stroke-width:1.2;stroke-dasharray:2 3"/>`;
        const ly = b.y + b.h - 10;
        g += legendBack(b, 2) + line(b.x + 8, ly - 4, b.x + 22, ly - 4, "var(--arm1)", { w: 2.2 }) + text(b.x + 26, ly, "targeted", { size: 11.5, color: "var(--arm1-ink)" });
        g += line(b.x + 96, ly - 4, b.x + 110, ly - 4, "var(--arm0)", { w: 1.8, dash: "5 3" }) + text(b.x + 114, ly, "background", { size: 11.5, color: "var(--arm0-ink)" });
        g += text(b.x + 8, ly - 17, "dotted circles: the averages ċ₀, ċ₁", { size: 11.5, color: "var(--ink-3)" });
        return g;
      }
      function drawStartE5(b, st, wide) {
        const v = e5();
        let g = frame(b) + ptitle(b, "E5: each plant accepts an interval", wide, "E5: accepted intervals");
        const ml = b.x + 52, mr = b.x + b.w - 10, X = (x) => ml + ((x + 3) / 6) * (mr - ml);
        const rows = v.plants.length, top = b.y + 44, gap = (b.h - 90) / (rows - 1 || 1);
        g += line(X(0), top - 14, X(0), top + gap * (rows - 1) + 14, "var(--line-2)", { w: 1 });
        v.plants.forEach((p, k) => {
          const y = top + k * gap;
          g += text(b.x + 8, y + 4, `θ = ${p.theta}`, { size: 11.5, color: "var(--ink-2)" });
          g += line(ml, y, mr, y, "var(--line-2)", { w: 1 });
          g += line(X(-Math.min(3, p.r)), y, X(Math.min(3, p.r)), y, "var(--edge)", { w: 3.2, cap: "round" });
          v.pts.forEach((q, i) => {
            if (Math.abs(q.theta - p.theta) > 1e-9) return;
            g += v.a.inBand[i] ? dot(X(q.x[0]), y - 9, 4.4, "var(--band)") : dot(X(q.x[0]), y - 9, 3.2, "var(--arm0)");
          });
        });
        const by = top + gap * (rows - 1) + 24;
        for (const x of [-3, -2, -1, 0, 1, 2, 3]) g += text(X(x), by, minus(String(x)), { size: 11.5, anchor: "middle", color: "var(--ink-3)", halo: false });
        const ly = b.y + b.h - 10;
        g += line(b.x + 8, ly - 4, b.x + 24, ly - 4, "var(--edge)", { w: 3.2 }) + text(b.x + 28, ly, "accepted starts", { size: 11.5 });
        g += dot(b.x + 140, ly - 4, 4.4, "var(--band)") + text(b.x + 148, ly, "training start in the band", { size: 11.5, color: "var(--band-ink)" });
        return g;
      }

      // ---- the gain plane
      // The gain plane, in coordinates relative to the parent gain; the view is centred at off (relative to the parent).
      function gainMap(b, center, R, off = [0, 0]) {
        const top = b.y + 24, sc = Math.min((b.w - 12) / (2 * R), (b.h - 30) / (2 * R));
        const cx = b.x + b.w / 2, cy = top + (b.y + b.h - 6 - top) / 2;
        const ex = (b.w - 14) / (2 * sc), ey = (b.h - 34) / (2 * sc);
        const X = (v) => cx + sc * (v[0] - off[0]), Y = (v) => cy - sc * (v[1] - off[1]);
        return { sc, cx, cy, ex, ey, off, center, X, Y, kx: X([0, 0]), ky: Y([0, 0]) };
      }
      // the part of the arrow v (from the parent) inside the view
      const clip = (m, v) => {
        let t = 1;
        for (const [a, e] of [[0, m.ex], [1, m.ey]]) {
          const lo = m.off[a] - 0.92 * e, hi = m.off[a] + 0.92 * e;
          if (v[a] > 0) t = Math.min(t, hi / v[a]); else if (v[a] < 0) t = Math.min(t, lo / v[a]);
        }
        return { v: [v[0] * t, v[1] * t], cut: t < 1 };
      };
      function vec(m, v, color, opts = {}) {
        const c = clip(m, v);
        return arrow(m.kx, m.ky, m.X(c.v), m.Y(c.v), color, c.cut ? { ...opts, dash: "5 3" } : opts);
      }
      // a point in polar form around the parent: radius r, the angle of u turned by deg degrees
      const polar = (m, u, r, deg = 0) => { const a = Math.atan2(u[1], u[0]) + (deg * Math.PI) / 180; return [m.X([r * Math.cos(a), r * Math.sin(a)]), m.Y([r * Math.cos(a), r * Math.sin(a)])]; };
      // the label of a unit direction: inside the circle, turned a little away from the other direction
      const hatAt = (m, h, other, s, color) => {
        const da = Math.atan2(h[0] * other[1] - h[1] * other[0], h[0] * other[0] + h[1] * other[1]);
        const p = polar(m, h, 0.74, da > 0 ? -9 : 9);
        return hatD(p[0] - 7, p[1] + 5, s, color);
      };
      function gainAxes(m, b, names) {
        let g = "";
        const [c1, c2] = m.center, o = m.off;
        for (let k = Math.ceil(c1 + o[0] - m.ex); k <= Math.floor(c1 + o[0] + m.ex); k++) {
          const x = m.X([k - c1, 0]);
          g += line(x, b.y + 24, x, b.y + b.h - 6, "var(--line)", { w: 1 }) + text(x + 3, b.y + b.h - 9, String(k), { size: 11.5, color: "var(--ink-3)", halo: false });
        }
        for (let k = Math.ceil(c2 + o[1] - m.ey); k <= Math.floor(c2 + o[1] + m.ey); k++) {
          const y = m.Y([0, k - c2]);
          g += line(b.x + 6, y, b.x + b.w - 6, y, "var(--line)", { w: 1 }) + text(b.x + 9, y - 3, minus(String(k)), { size: 11.5, color: "var(--ink-3)", halo: false });
        }
        g += text(b.x + b.w - 8, b.y + b.h - 22, names[0], { size: 12, anchor: "end", italic: true, color: "var(--ink-3)" });
        g += text(b.x + 26, b.y + 38, names[1], { size: 12, italic: true, color: "var(--ink-3)" });
        return g;
      }
      const unitCircle = (m) => `<circle cx="${f1(m.kx)}" cy="${f1(m.ky)}" r="${f1(m.sc)}" style="fill:none;stroke:var(--ink-3);stroke-width:1.1"/>`;
      // a label just beyond the tip of v, turned by deg degrees around the parent
      const beyond = (m, v, deg = 0, dr = 0.17) => { const p = polar(m, v, Math.hypot(v[0], v[1]) + dr, deg); return [p[0], p[1] + 5]; };
      function drawGain(b, st, wide) {
        const mode = st.gain || "point";
        if (mode === "race") return drawRace(b, st, wide);
        if (mode === "e5") return drawGainE5(b, st, wide);
        const d = e1(cfg), a = d.a, m = gainMap(b, d.center, 1.35, [-0.45, 0.05]);
        let g = frame(b) + gainAxes(m, b, [`k${sub("1")} (position gain)`, `k${sub("2")} (velocity gain)`]);
        const D0 = d.flat(a.D0), mb = d.flat(a.b).map((x) => -x), D1 = d.flat(a.D1), h0 = d.flat(a.D0hat), h1 = d.flat(a.D1hat);
        const parent = () => `<path d="M${f1(m.kx - 5)} ${f1(m.ky - 5)}L${f1(m.kx + 5)} ${f1(m.ky + 5)}M${f1(m.kx - 5)} ${f1(m.ky + 5)}L${f1(m.kx + 5)} ${f1(m.ky - 5)}" style="stroke:var(--ink);stroke-width:2"/>`;
        const lab = (p, s, color, size = 14) => text(p[0], p[1], s, { size, anchor: "middle", italic: true, color });
        if (mode === "point") {
          g += ptitle(b, "gain plane: one controller u = −Kx", wide, "gain plane: one controller") + parent();
          g += text(m.kx + 9, m.ky + 20, `K${sub("E1")} = [${fix(d.center[0], 2)}  ${fix(d.center[1], 2)}]`, { size: 12.5, color: "var(--ink)" });
          return g;
        }
        if (mode === "arrows" || mode === "turn") {
          const faint = mode === "turn";
          g += ptitle(b, faint ? `mixing: D₁ = (1 − λ)D₀ − λb, λ = ${d.fam.train.lambda}` : "descent arrows of the training conditions", wide);
          const order = a.grads.map((_, i) => i).sort((i, j) => a.inBand[i] - a.inBand[j]);
          for (const i of order) {
            const v = d.flat(a.grads[i]).map((x) => -x), band = a.inBand[i];
            g += vec(m, v, band ? "var(--band)" : "var(--ink-3)", { w: band ? 1.7 : 1, head: 6, op: faint ? (band ? 0.3 : 0.16) : band ? 0.9 : 0.45 });
          }
          if (faint) g += unitCircle(m) + line(m.X(D0), m.Y(D0), m.X(mb), m.Y(mb), "var(--ink-2)", { w: 1.2, dash: "2 4", cap: "round" });
          g += vec(m, mb, "var(--band)", { w: 4, head: 12 }) + vec(m, D0, "var(--arm0)", { w: 3.2, head: 11 });
          g += lab(beyond(m, mb, -5), "−b", "var(--band-ink)") + lab(beyond(m, D0, 0), `D${sub("0")}`, "var(--arm0-ink)");
          if (faint) {
            g += vec(m, D1, "var(--arm1)", { w: 3, head: 11 }) + lab(beyond(m, D1, 7), `D${sub("1")}`, "var(--arm1-ink)");
            g += line(m.X(h0), m.Y(h0), m.X(h1), m.Y(h1), "var(--turn)", { w: 3, cap: "round" }) + dot(m.X(h0), m.Y(h0), 4.2, "var(--arm0)") + dot(m.X(h1), m.Y(h1), 4.2, "var(--arm1)");
            const mid = [(h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2];
            g += text(m.X(mid) - 9, m.Y(mid) + 5, `turn ${fix(a.turnAngleDeg, 1)}°`, { size: 13, anchor: "end", color: "var(--turn-ink)", weight: 700 });
            g += hatAt(m, h0, h1, "0", "var(--arm0-ink)") + hatAt(m, h1, h0, "1", "var(--arm1-ink)");
          }
          g += parent();
          return g;
        }
        if (mode === "steps") {
          const s = sOf(st);
          g += ptitle(b, `steps of length s = ${+s.toPrecision(3)} each way`, wide, `steps s = ${+s.toPrecision(3)} each way`) + unitCircle(m);
          for (const [h, color] of [[h0, "var(--arm0)"], [h1, "var(--arm1)"]]) g += line(m.kx, m.ky, m.X(h), m.Y(h), color, { w: 1, dash: "3 4", op: 0.7 }) + dot(m.X(h), m.Y(h), 3.6, color);
          g += line(m.X(h0), m.Y(h0), m.X(h1), m.Y(h1), "var(--turn)", { w: 2, op: 0.5 });
          g += arrow(m.kx, m.ky, m.X(h0.map((x) => s * x)), m.Y(h0.map((x) => s * x)), "var(--arm0)", { w: 2.6, head: 8 }) + arrow(m.kx, m.ky, m.X(h1.map((x) => s * x)), m.Y(h1.map((x) => s * x)), "var(--arm1)", { w: 2.6, head: 8 });
          g += hatAt(m, h0, h1, "0", "var(--arm0-ink)") + hatAt(m, h1, h0, "1", "var(--arm1-ink)");
          g += text(m.kx - 20, m.ky + 26, "both steps have length s", { size: 12, anchor: "middle", color: "var(--ink-2)" }) + parent();
          return g;
        }
        if (mode === "rates") {
          const gb = d.flat(a.gbar).map((x) => -x);
          g += ptitle(b, `rate of an arm = f${sub("J")} × shadow of −ḡₕ`, wide, `rate = f${sub("J")} × shadow of −ḡₕ`) + unitCircle(m);
          g += `<circle cx="${f1(m.X(mb))}" cy="${f1(m.Y(mb))}" r="${f1(m.sc * a.epsB)}" style="fill:var(--band-fill);stroke:var(--band);stroke-width:1;stroke-dasharray:4 3"/>`;
          for (const [h, color] of [[h0, "var(--arm0)"], [h1, "var(--arm1)"]]) {
            const c = clip(m, h.map((x) => 3 * x)), sh = gb[0] * h[0] + gb[1] * h[1], foot = [sh * h[0], sh * h[1]];
            g += line(m.kx, m.ky, m.X(c.v), m.Y(c.v), color, { w: 1, dash: "3 4", op: 0.8 });
            g += line(m.kx, m.ky, m.X(foot), m.Y(foot), color, { w: 7, op: 0.32 }) + line(m.X(gb), m.Y(gb), m.X(foot), m.Y(foot), "var(--ink-3)", { w: 1, dash: "2 3" }) + dot(m.X(foot), m.Y(foot), 3, color);
          }
          g += vec(m, mb, "var(--band)", { w: 2.6, head: 10, op: 0.85 }) + vec(m, gb, "var(--edge)", { w: 2.8, head: 11 });
          g += lab([m.X(mb), m.Y(mb) - 0.2 * m.sc + 5], "−b", "var(--band-ink)");
          g += text(m.X(mb) - 8, m.Y(gb) + 18, "−ḡₕ", { size: 14, anchor: "end", italic: true, color: "var(--ink)" });
          g += text(m.X(mb) + m.sc * a.epsB * 0.72 + 4, m.Y(mb) - m.sc * a.epsB * 0.72, `ε${sub("B")}`, { size: 13, italic: true, color: "var(--band-ink)" });
          g += hatAt(m, h0, h1, "0", "var(--arm0-ink)") + hatAt(m, h1, h0, "1", "var(--arm1-ink)");
          g += parent();
          return g;
        }
        return g;
      }
      function drawGainE5(b, st, wide) {
        const v = e5(), a = v.a, m = gainMap(b, v.center, 1.35);
        let g = frame(b) + gainAxes(m, b, [`k${sub("1")}`, `k${sub("2")}`]) + ptitle(b, "E5: every arrow lies on the k₁ axis", wide, "E5: all arrows on the k₁ axis");
        const D0 = v.flat(a.D0), mb = v.flat(a.b).map((x) => -x), D1 = v.flat(a.D1), gb = v.flat(a.gbar).map((x) => -x);
        g += unitCircle(m);
        g += `<circle cx="${f1(m.X(mb))}" cy="${f1(m.Y(mb))}" r="${f1(m.sc * a.epsB)}" style="fill:var(--band-fill);stroke:var(--band);stroke-width:1;stroke-dasharray:4 3"/>`;
        a.grads.forEach((gr, i) => { const c = clip(m, v.flat(gr).map((x) => -x)); g += dot(m.X(c.v), m.Y(c.v), a.inBand[i] ? 4 : 3, a.inBand[i] ? "var(--band)" : "var(--ink-3)", 0.8); });
        // the unit directions as the engine gives them (null when a direction vanishes)
        const h0 = a.D0hat ? v.flat(a.D0hat) : null, h1 = a.D1hat ? v.flat(a.D1hat) : null;
        const tn = h0 && h1 ? Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) : 0;
        if (h0 && h1) {
          if (tn > 1e-9) g += line(m.X(h0), m.Y(h0), m.X(h1), m.Y(h1), "var(--turn)", { w: 3, op: 0.55, cap: "round" });
          g += dot(m.X(h0), m.Y(h0), 4.2, "var(--arm0)") + dot(m.X(h1), m.Y(h1), tn > 1e-9 ? 4.2 : 2.6, "var(--arm1)");
          g += hatD(m.X(h0) - 10, m.Y(h0) - 12, "0", "var(--arm0-ink)") + hatD(m.X(h1) - 10, m.Y(h1) - (tn > 1e-9 ? 12 : 28), "1", "var(--arm1-ink)");
        }
        const name = !(h0 && h1) ? "a step direction is undefined" : tn > 2 - 1e-9 ? "direction reversal: a turn of 180°" : tn < 1e-9 ? "no turn: the unit directions agree" : `a turn of ${fix(a.turnAngleDeg, 1)}°`;
        g += text(m.kx, m.ky + m.sc * 0.62, name, { size: 12.5, anchor: "middle", color: "var(--turn-ink)", weight: 600 });
        g += vec(m, D0, "var(--arm0)", { w: 3, head: 9 }) + vec(m, mb, "var(--band)", { w: 3.4, head: 9 }) + vec(m, D1, "var(--arm1)", { w: 3, head: 6 }) + vec(m, gb, "var(--edge)", { w: 2.2, head: 6 });
        g += text(m.X(D0) - 6, m.ky - 10, `D${sub("0")}`, { size: 13.5, anchor: "middle", italic: true, color: "var(--arm0-ink)" });
        g += text(m.X(mb) + 4, m.ky + 22, "−b", { size: 13.5, anchor: "middle", italic: true, color: "var(--band-ink)" });
        g += text(m.X(gb) + 14, m.ky + 22, "−ḡₕ", { size: 13.5, anchor: "start", italic: true, color: "var(--ink)" });
        return g;
      }
      // ---- the race: true difference against the third-order guarantee
      function drawRace(b, st, wide) {
        const d = e1(cfg);
        let g = frame(b) + ptitle(b, "finite steps: targeted − background", wide, "the race: targeted − background");
        if (!ready(d, ["cs", "scan", "race"])) return g + text(b.x + b.w / 2, b.y + b.h / 2, "working out the race…", { anchor: "middle" });
        const cs = d.cs, R = d.race, dc = cs.cdotDiff, max = Math.max(...R.diff);
        const yHi = 1.35 * max * 1e3, yLo = Math.min(-0.5 * max * 1e3, Math.min(...R.diff) * 1e3 * 1.08);
        const l = b.x + 34, r = b.x + b.w - 10, t = b.y + (wide ? 50 : 62), bt = b.y + b.h - 40; // narrow: room for the pager above the markers
        const X = (s) => l + (s / R.top) * (r - l), Y = (v) => bt - ((v - yLo) / (yHi - yLo)) * (bt - t), cl = (v) => Math.max(yLo, Math.min(yHi, v));
        const sG = cs.sGuaranteed, sEnd = d.scan.sEnd;
        g += `<rect x="${f1(X(0))}" y="${f1(t)}" width="${f1(X(sG) - X(0))}" height="${f1(bt - t)}" style="fill:var(--arm1);opacity:0.1"/>`;
        for (let v = Math.ceil(yLo); v <= Math.floor(yHi); v++) g += line(l, Y(v), r, Y(v), v === 0 ? "var(--ink-3)" : "var(--line)", { w: 1 }) + text(l - 4, Y(v) + 4, minus(String(v)), { size: 11.5, anchor: "end", color: "var(--ink-3)", halo: false });
        g += text(b.x + 8, t - 8, "×10⁻³", { size: 11.5, color: "var(--ink-3)", halo: false });
        const sTicks = R.top > 0.8 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.1, 0.2, 0.3];
        for (const s of sTicks) if (s <= R.top) g += text(X(s), bt + 14, String(s), { size: 11.5, anchor: "middle", color: "var(--ink-3)", halo: false });
        g += text(r, bt + 30, "step length s", { size: 11.5, anchor: "end", color: "var(--ink-3)", halo: false });
        // the bound s·Δċ − s²χ₂ − s³Ξ₃ (constants at s_max): solid where the theorem covers it (s ≤ s_max), dotted beyond
        const bound = (s) => (s * dc - s * s * cs.chi2 - s ** 3 * cs.Xi3) * 1e3;
        const bpts = (s0, s1) => { const pts = []; for (let i = 0; i <= 80; i++) { const s = s0 + ((s1 - s0) * i) / 80, v = bound(s); if (v < yLo) break; pts.push([X(s), Y(Math.min(yHi, v))]); } return pts.length > 1 ? pts : [[X(s0), Y(cl(bound(s0)))], [X(s0), Y(cl(bound(s0)))]]; };
        g += `<path d="${poly(bpts(0, cs.sMax), false)}" style="fill:none;stroke:var(--turn);stroke-width:2"/>`;
        g += `<path d="${poly(bpts(cs.sMax, R.top), false)}" style="fill:none;stroke:var(--turn);stroke-width:1.6;stroke-dasharray:1.5 4;stroke-linecap:round"/>`;
        g += `<path d="${poly([[X(0), Y(0)], ...R.ss.map((s, i) => [X(s), Y(cl(R.diff[i] * 1e3))])], false)}" style="fill:none;stroke:var(--arm1);stroke-width:2.6;stroke-linejoin:round"/>`;
        const mark = (s, color, label, row) => line(X(s), t - 2, X(s), bt, color, { w: 1.2, dash: "4 3" }) + text(X(s) + (row === 1 ? 4 : -4), t - 22 + 14 * row, label, { size: 12, anchor: row === 1 ? "start" : "end", color, weight: 600 });
        g += mark(cs.sStar, "var(--turn-ink)", "s⋆", 0) + mark(cs.sMax, "var(--ink-3)", `s${sub("max")}`, 1) + mark(sEnd, "var(--arm1-ink)", `s${sub("end")}`, 0);
        // the legend sits below zero, between the end of the drawn bound and s_end, where no curve passes
        const lx = X(0.36 * R.top), ly = Y(0.42 * yLo);
        g += line(lx, ly - 4, lx + 16, ly - 4, "var(--arm1)", { w: 2.6 }) + text(lx + 20, ly, "true difference", { size: 11.5, color: "var(--arm1-ink)" });
        g += line(lx, ly + 13, lx + 16, ly + 13, "var(--turn)", { w: 2 }) + text(lx + 20, ly + 17, "bound: > 0 up to s⋆", { size: 11.5, color: "var(--turn-ink)" });
        svg.dataset.race = JSON.stringify({ sStar: cs.sStar, sMax: cs.sMax, sEnd, sG });
        return g;
      }

      // ---- one step of the story
      const PANELS = ["strip", "start", "gain"];
      function draw(st) {
        const lay = layout(), list = viewsOf(st), focus = list[view % list.length];
        svg.setAttribute("viewBox", `0 0 ${lay.W} ${lay.H}`);
        const keys = {
          strip: `${st.strip}|${st.theta}|${st.s}|${st.rug}`,
          start: `${st.start}|${st.theta}|${st.s}`,
          gain: `${st.gain}|${st.s}`,
        };
        for (const p of PANELS) {
          const hidden = !lay.wide && p !== focus;
          let html = hidden ? "" : p === "strip" ? drawStrip(lay.strip, st, lay.wide) : p === "start" ? drawStart(lay.start, st, lay.wide) : drawGain(lay.gain, st, lay.wide);
          if (html && p !== "strip") { const bx = lay[p]; html = `<clipPath id="${uid}-${p}"><rect x="${bx.x}" y="${bx.y}" width="${bx.w}" height="${bx.h}" rx="10"/></clipPath><g clip-path="url(#${uid}-${p})">${html}</g>`; }
          const key = `${keys[p]}|${hidden}|${lay.W}`;
          layers[p].innerHTML = html;
          const bx = lay[p];
          layers[p].dataset.box = hidden ? "" : `${bx.x} ${bx.y} ${bx.w} ${bx.h}`;
          layers[p].classList.toggle("cov-in", drawn[p] !== undefined && drawn[p].split("|").slice(0, -1).join("|") !== key.split("|").slice(0, -1).join("|"));
          drawn[p] = key;
        }
        // the pager: which of the step's views is shown, on narrow screens only
        let pager = "";
        if (!lay.wide && list.length > 1) {
          const bx = lay[focus], x0 = bx.x + bx.w - 10 - 14 * (list.length - 1) - 34, y0 = bx.y + 15;
          pager = `<g class="cov-pager" style="cursor:pointer">${list.map((_, k) => `<circle cx="${f1(x0 + 14 * k)}" cy="${y0 - 4}" r="4" style="fill:${k === view % list.length ? "var(--ink-2)" : "none"};stroke:var(--ink-2);stroke-width:1.2"/>`).join("")}` +
            text(x0 + 14 * (list.length - 1) + 10, y0, "tap ›", { size: 11.5, color: "var(--ink-2)", weight: 600 }) + "</g>";
        }
        pagerLayer.innerHTML = pager;
        svg.dataset.view = `${view % list.length + 1}/${list.length}:${focus}`;
        svg.setAttribute("aria-label", st.aria || "The coverage story: the plant strip, the start plane and the gain plane");
        const e5step = st.start === "e5";
        note.textContent = st.note ?? (lay.wide
          ? (e5step ? "E5 was built by hand to show this failure; it was not found by a search." : "E1 is a chosen example: 17 of 1,536 searched candidates (1.1%) meet the four main criteria.")
          : (e5step ? "E5 was built by hand, not found by a search." : "E1 is chosen: 17 of 1,536 candidates (1.1%) qualify."));
      }
      // the formula and the number line; a number line wider than the card shrinks, down to 70% but never below 11 px
      const numEl = card.querySelector(".f-num");
      function show(st) {
        showFormula(st);
        numEl.style.fontSize = "";
        if (!numEl.classList.contains("on") || !RL.math?.shrink) return;
        const px = parseFloat(getComputedStyle(numEl).fontSize) || 16;
        RL.math.shrink(numEl, Math.max(0.7, 11 / px));
      }
      // results a step needs that are not ready yet: computed one per task, then the step is drawn again
      function needs(st) {
        const d = e1(cfg), out = [];
        if (st.start === "rose" || st.strip === "rate" || st.s === "guaranteed" || st.gain === "race") out.push(["cs", () => csOf(d)]);
        if (st.gain === "race") out.push(["scan", () => scanOf(d)], ["race", () => raceOf(d)]);
        return out.filter(([k]) => !d[k]);
      }
      function work(st) {
        const todo = needs(st);
        if (!todo.length) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!alive) return;
          todo[0][1]();
          refill();
          if (current === st) { draw(st); show(st); work(st); }
        }, 30);
      }
      // the heavy results, worked out in the background while the reader is on the first steps
      let pre = 0;
      const jobs = [() => csOf(e1(cfg)), () => scanOf(e1(cfg)), () => raceOf(e1(cfg))];
      function prefetch() {
        if (!alive || !card.isConnected || pre >= jobs.length) return;
        if (RL.scrolling?.()) { setTimeout(prefetch, 250); return; }
        jobs[pre++]();
        refill();
        if (current) { const st = current; if (["rose", "step"].includes(st.start) || ["rate"].includes(st.strip) || st.gain === "race") draw(st); show(st); }
        setTimeout(prefetch, 80);
      }
      setTimeout(prefetch, 900);

      let lastW = 0;
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
        const w = Math.round(svg.getBoundingClientRect().width);
        if (current && w > 0 && Math.abs(w - lastW) > 2) { lastW = w; draw(current); }
      }) : null;
      ro?.observe(svg);

      return {
        apply(st) {
          current = st;
          view = 0;
          clearInterval(cycle);
          cycle = 0;
          const many = narrowNow() && viewsOf(st).length > 1;
          svg.setAttribute("tabindex", many ? "0" : "-1");
          if (many && !RL.reducedMotion?.()) cycle = setInterval(() => nextView(false), HOLD);
          draw(st);
          lastW = width;
          show(st);
          work(st);
        },
        destroy() { alive = false; clearTimeout(timer); clearInterval(cycle); ro?.disconnect(); },
      };
    },
  };
  // ---------------------------------------------------------------- the chain map of the Textbook: {{t3-chain}}
  // A static diagram of the proof chain in route order. Each box carries its station's title (as the links in the text
  // render it) and links to it; a station not yet written is marked "planned". The first-order column and the finite-step
  // column stand side by side: the radius uses the edge's rates but not the rate comparison, and both feed the headline. Registered here because the station
  // t3-question owns no figure file.
  const CHAIN = {
    question: { title: "The question: the objects and the two arms", items: [
      ["t3-setting", "the cost is the radius squared times a unit cost"],
      ["t3-acceptance", "coverage, threshold radii and the acceptance edge"],
      ["t3-arms", "the band, the mixture, and D₀, D₁ at equal length"]] },
    first: { title: "First order: rates at s = 0", items: [
      ["t3-turn", "the targeted direction serves the band better"],
      ["t3-edge", "only conditions at the threshold move coverage; its rates also feed the radius →"],
      ["t3-band", "b averages the level means across the band"]], last: ["t3-rate", "the targeted rate wins when the band's pull beats its error"] },
    finite: { title: "Finite steps: an explicit radius", items: [
      ["t3-intervals", "the model brackets every cost after a step"]], last: ["t3-radius", "targeting provably wins for s below s⋆; its first-order term is the edge's rate ←"] },
    head: { title: "The headline", items: [["t3-structural", "the rate bound inside the radius"]] },
  };
  RL.demos = RL.demos || {};
  RL.demos["t3-chain"] = function (host) {
    const titleOf = (id) => (RL.station && RL.station(id)?.title) || id;
    const box = ([id, what]) => {
      const planned = RL.entry && !RL.entry(id);
      return `<a class="term" data-term="${id}" data-box="${id}" href="#/e/${id}" style="display:block;min-width:0;padding:8px 10px;border:1px solid var(--line);border-left:4px solid var(--line-stage3);border-radius:10px;background:var(--surface);color:var(--ink);text-decoration:none">
        <b style="display:block;font-size:14.5px;line-height:1.3">${esc(titleOf(id))}${planned ? ' <span style="font-weight:500;font-size:12px;color:var(--ink-3)">(planned)</span>' : ""}</b>
        <span style="display:block;font-size:13px;line-height:1.35;color:var(--ink-2)">${esc(what)}</span></a>`;
    };
    const sep = (s, note = "") => `<div aria-hidden="true" style="text-align:center;font-size:17px;line-height:1.2;color:var(--ink-3)">${s}${note ? ` <span style="font-size:12px">${esc(note)}</span>` : ""}</div>`;
    const head = (t) => `<div style="font-size:12px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--ink-3);margin:0 0 4px">${esc(t)}</div>`;
    // a column: its boxes in order, with a separator between them, then the arrow into the headline
    const column = (L, join, intoHead) => {
      const parts = [];
      L.items.forEach((it, i) => { if (i) parts.push(sep(join)); parts.push(box(it)); });
      if (L.last) parts.push(sep("↓"), box(L.last));
      if (intoHead) parts.push(sep("↓", "feeds the headline"));
      return `<div style="display:flex;flex-direction:column;gap:4px;min-width:0">${head(L.title)}${parts.join("")}</div>`;
    };
    host.innerHTML = `<style>.t3-chain .t3-cols { display:grid; grid-template-columns: 1fr 1fr; gap: 14px 26px; align-items:start; }
        @media (max-width: 640px) { .t3-chain .t3-cols { grid-template-columns: 1fr; } }</style>
      <div class="t3-chain" role="group" aria-label="The Stage 3 proof chain, in route order" style="position:relative">
        ${column(CHAIN.question, "↓", false)}${sep("↓", "both columns use these")}
        <div class="t3-cols">${column(CHAIN.first, "+", true)}${column(CHAIN.finite, "↓", true)}</div>
        ${column(CHAIN.head, "", false)}
      <svg class="t3-link" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none"></svg>
      <p class="stage3-readout" style="text-align:left;margin-top:8px">Supplied on demand by the proof toolbox (Part 20). Optional branches: <a class="term" data-term="t3-edge-parameter" href="#/e/t3-edge-parameter">the robustness edge</a> and <a class="term" data-term="t3-grid-certificates" href="#/e/t3-grid-certificates">grid certificates</a>. Scope: <a class="term" data-term="t3-limits" href="#/e/t3-limits">what the results do not say</a>.</p></div>`;
    // the arrow from the edge to the radius (the edge's rates are the radius's first-order term), drawn when the two
    // columns stand side by side; on one column the two box notes say it
    const chain = host.querySelector(".t3-chain"), link = host.querySelector(".t3-link");
    const drawLink = () => {
      const from = chain.querySelector('[data-box="t3-edge"]'), to = chain.querySelector('[data-box="t3-radius"]');
      if (!from || !to) return;
      const c = chain.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      if (b.left <= a.right) { link.innerHTML = ""; return; } // one column
      const x1 = a.right - c.left, y1 = a.top + a.height / 2 - c.top, x2 = b.left - c.left, y2 = b.top + b.height / 2 - c.top, mx = (x1 + x2) / 2;
      link.innerHTML = `<defs><marker id="t3-link-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink-2)"/></marker></defs>
        <path d="M${x1 + 1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2 - 2} ${y2}" style="fill:none;stroke:var(--ink-2);stroke-width:1.6" marker-end="url(#t3-link-tip)"/>`;
    };
    drawLink();
    if (typeof ResizeObserver === "function") new ResizeObserver(drawLink).observe(chain);
  };

  // DOM-free helpers, for checks in Node: the slot values and the data behind them
  RL.scenes.coverage.slots = (cfg = {}) => slots(cfg);
  RL.scenes.coverage.data = { e1: (cfg = {}) => e1(cfg), e5, csOf, scanOf, raceOf, stepOf };
})(globalThis.RL = globalThis.RL || {});
