/* Stage 3 overlay, Part 21: the figures of the station t3-intervals (Lemma stage3_intervals). Both use the pinned
   example E1 and take every number from RL.coverage (lab/coverage.js).

   "interval-recursion". Left: step j = 0…H of the recursion for one plant θ (continuous slider), one arm i and one
     step length s. The truncation error Z_j = P_j(K + sD̂ᵢ) − S_j0 − S_j1 − S_j2 (engine intervals() on the family
     with horizon j, so Z_j is "true minus truncation") and its bound ±Z̄_j are drawn as polar curves of quadratic
     forms around a dashed zero circle, in the visual language of loewner-polar (figures/tool-matrix-order.js):
     radius r₀ + k·x̂ᵀMx̂. Right: for the start direction at angle α, the unit cost x̂ᵀP_H(K + sD̂ᵢ)x̂ along s against
     the linear and quadratic predictions and the bracket band; "errors" shows the gaps on log–log axes with the line
     s³Tᵢ (it also selects "log s"). Tᵢ and γᵢ are computed at E1's s_max (constants().sMax, the dense admissibility
     check; one call per page, cached, never at slider rate) from the unit-move V's of intervals(), exactly as the
     engine's tailConstant does (they agree with constants().perNode at the quadrature nodes).
   "certificate-ellipses". The start plane of one plant node after the step K + sD̂ᵢ: the true acceptable ellipse
     {xᵀP_H(K + sD̂ᵢ)x ≤ h} between the inner certificate set {xᵀ𝒰ᵢx ≤ h} and the outer one {xᵀℒᵢx ≤ h}, with the
     gaps magnified about the true boundary (the factor is shown) or at true scale. Readouts: this plant's masses over
     the engine's 128 directions with the Rayleigh CDF, and certificate() for the whole law.
   Labels: SVG text is at least 13 px in user units and the viewBoxes are sized so that it renders at ≥ 11 px at 390
   and 1440 px (interval-recursion also floors its subscripts at 11.3 px on screen); SVG labels avoid combining accents (hats and bars detach in UI fonts): subscripts are tspans and Z̄ is
   an overlined tspan. HTML symbols (buttons, readouts) are typeset by the page's KaTeX (RL.math.tex).
   The direction angle is α, not φ: φ is reserved for coverage along a ray (t3-radius).
   Buttons use data-arm, data-view, data-scale and data-s, never data-mode (the page switches Textbook/Card on any
   button[data-mode]). Readouts use .stage3-readout; values carry data-q/data-v for the browser check.
   Colors: --arm0/--arm1 (overlay), --band (the bound Z̄, as |V| in loewner-polar), public ink and error tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "0");
  const minus = (s) => s.replace(/^-/, "−");
  const fix = (v, d = 4) => minus((Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d));
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  // n significant digits; scientific notation for very small or large magnitudes.
  function num(v, n = 4) {
    if (!Number.isFinite(v)) return v > 0 ? "∞" : "—";
    if (v === 0) return "0";
    const a = Math.abs(v), e = Math.floor(Math.log10(a));
    if (e < -3 || e > 4) {
      let m = v / 10 ** e;
      let ee = e;
      if (Math.abs(+m.toFixed(n - 1)) >= 10) { m /= 10; ee += 1; }
      return `${minus(m.toFixed(n - 1))} × 10${String(ee).split("").map((c) => SUP[c]).join("")}`;
    }
    return minus(v.toFixed(Math.max(0, n - 1 - e)));
  }
  const sNum = (s) => (s >= 1 ? s.toFixed(3) : s >= 0.1 ? s.toFixed(4) : s.toPrecision(3));
  const form = (M, a) => { const c = Math.cos(a), si = Math.sin(a); return M[0][0] * c * c + 2 * M[0][1] * c * si + M[1][1] * si * si; };
  // HTML math through the page's KaTeX; plain source if it is absent (Node smoke tests).
  const T = (src) => (RL.math ? RL.math.tex(src) : src);
  // SVG text pieces: a subscript, text set back on the baseline after one, and an overlined Z. A subscript is 0.78 of
  // its label, but never under --sub-min (viewBox units) where a figure sets it (interval-recursion: 11.3 px on screen).
  const sub = (s) => `<tspan dy="3" style="font-size:max(0.78em, var(--sub-min, 0px))">${s}</tspan>`;
  const up = (s) => `<tspan dy="-3">${s}</tspan>`;
  const ZBAR = `<tspan style="text-decoration:overline">Z</tspan>`;
  function label(x, y, s, { size = 13, color = "var(--ink-2)", anchor = "start", italic = false } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  const path = (pts, close = false) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + (close ? "Z" : "");
  const v = (key, x, txt) => `<span data-q="${key}" data-v="${x}">${txt}</span>`;
  const ARM = ["var(--arm0)", "var(--arm1)"];
  const armButtons = (short) => [0, 1].map((i) => `<button type="button" data-arm="${i}">Arm ${i}: ${T(`\\hat D_${i}`)}${short ? "" : i ? " (targeted)" : " (background)"}</button>`).join("");

  // ---------------------------------------------------------------- shared engine data
  let cache = null;
  function setup() {
    if (cache) return cache;
    const C = RL.coverage, { family, K } = C.examples.pinned("E1");
    // constants() (about 40 ms with the dense admissibility check) runs once per page; sliders never call it.
    const arms = C.arms(family, K), cs = C.constants(family, K), H = family.H;
    const adm = cs.admissibility || {};
    const admLabel = adm.sMaxDense == null ? "admissible at the quadrature nodes only" : "admissibility checked densely over all of Θ; numerical";
    const famJ = [null];
    for (let j = 1; j <= H; j++) famJ.push(j === H ? family : C.withParams(family, { H: j }));
    cache = {
      C, L: C.linalg, family, K, arms, cs, sMax: cs.sMax, admLabel, H, famJ, Dh: [arms.D0hat, arms.D1hat], h: family.h,
      F: family.radial.F, nodes: family.plant.nodes, dirs: family.dirs, C0: C.coverage(family, K).value,
      tails: new Map(), recs: new Map(), grids: new Map(), certs: new Map(),
    };
    return cache;
  }
  const scaled = (D, s) => D.map((r) => r.map((x) => s * x));
  // Unit-move data for (θ, arm): P, P⁽¹⁾(D̂ᵢ), P⁽²⁾(D̂ᵢ), γᵢ and Tᵢ at s_max (the lemma's part (iv)).
  function tail(d, theta, i) {
    const key = `${theta}|${i}`;
    if (d.tails.has(key)) return d.tails.get(key);
    const iv = d.C.intervals(d.family, d.K, theta, d.Dh[i]);
    const normG = d.L.norm2(iv.G), normBD = d.L.norm2(iv.E), g = normG + d.sMax * normBD;
    let Tc = 0;
    for (const st of iv.steps) Tc = Tc * g * g + st.normV3 + d.sMax * st.normV4;
    const out = { P: iv.P, P1: iv.P1, P2: iv.P2, T: Tc, gamma: g, normG, normBD };
    d.tails.set(key, out);
    return out;
  }
  // Z_j and Z̄_j for j = 0…H at the step s·D̂ᵢ: intervals() on the family with horizon j.
  function recursion(d, theta, i, s) {
    const key = `${theta}|${i}|${s}`;
    if (d.recs.has(key)) return d.recs.get(key);
    const Delta = scaled(d.Dh[i], s), full = d.C.intervals(d.family, d.K, theta, Delta);
    const Z0 = [[0, 0], [0, 0]], per = [{ Z: Z0, ZBar: Z0, P: Z0, Pnew: Z0, V3: null, V4: null }];
    for (let j = 1; j <= d.H; j++) {
      const iv = j === d.H ? full : d.C.intervals(d.famJ[j], d.K, theta, Delta);
      per.push({ Z: iv.Z, ZBar: iv.ZBar, P: iv.P, Pnew: iv.Pnew, V3: full.steps[j - 1].V3, V4: full.steps[j - 1].V4 });
    }
    const out = { full, per };
    if (d.recs.size > 60) d.recs.delete(d.recs.keys().next().value);
    d.recs.set(key, out);
    return out;
  }
  // The s grid of the right panel: P_H(K + sD̂ᵢ) and Z̄_H at each s (forms are taken per direction when drawing).
  const S_HI = 3, NS = 121;
  function grid(d, theta, i, log) {
    const key = `${theta}|${i}|${log}`;
    if (d.grids.has(key)) return d.grids.get(key);
    const ss = Array.from({ length: NS }, (_, n) => (log ? 10 ** (-2 + ((Math.log10(S_HI) + 2) * n) / (NS - 1)) : (S_HI * (n + 1)) / NS));
    const rows = ss.map((s) => { const iv = d.C.intervals(d.family, d.K, theta, scaled(d.Dh[i], s)); return { s, Pnew: iv.Pnew, ZBar: iv.ZBar }; });
    if (d.grids.size > 12) d.grids.delete(d.grids.keys().next().value);
    d.grids.set(key, rows);
    return rows;
  }
  function certificate(d, s) {
    if (d.certs.has(s)) return d.certs.get(s);
    const c = d.C.certificate(d.family, d.K, s);
    if (d.certs.size > 40) d.certs.delete(d.certs.keys().next().value);
    d.certs.set(s, c);
    return c;
  }
  // Tolerance for "the bracket holds" checks: rounding relative to the cost scale (the engine's loewner.ok uses the
  // scale of Z̄ and Z only, which flags rounding-level differences at short steps).
  const tolFor = (d, P, Pnew) => 1e-12 * (1 + d.L.normSym(P) + d.L.normSym(Pnew));

  // ---------------------------------------------------------------- a small plot frame
  function niceStep(span, n) {
    const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
    return p * (m < 1.5 ? 1 : m < 3 ? 2 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10);
  }
  function frame({ W, Hh, M, x, y, xLabel, yLabel }) {
    const pw = W - M.l - M.r, ph = Hh - M.t - M.b;
    const tx = x.log ? (u) => M.l + ((Math.log10(u) - Math.log10(x.min)) / (Math.log10(x.max) - Math.log10(x.min))) * pw : (u) => M.l + ((u - x.min) / (x.max - x.min)) * pw;
    const ty = y.log ? (u) => M.t + (1 - (Math.log10(Math.max(u, y.min)) - Math.log10(y.min)) / (Math.log10(y.max) - Math.log10(y.min))) * ph
      : (u) => M.t + (1 - (u - y.min) / (y.max - y.min)) * ph;
    let g = "";
    const ticks = (ax) => {
      if (ax.log) { const out = []; for (let e = Math.ceil(Math.log10(ax.min) - 1e-9); e <= Math.floor(Math.log10(ax.max) + 1e-9); e++) out.push(10 ** e); return out; }
      const st = niceStep(ax.max - ax.min, 4), out = [];
      for (let u = Math.ceil(ax.min / st - 1e-9) * st; u <= ax.max + 1e-9 * st; u += st) out.push(+u.toFixed(10));
      return out;
    };
    const logLabel = (u) => { const e = Math.round(Math.log10(u)); return e >= -2 && e <= 1 ? String(+u.toPrecision(1)) : `10${String(e).split("").map((c) => SUP[c]).join("")}`; };
    let yt = ticks(y);
    if (y.log && yt.length > 5) { const k = Math.ceil(yt.length / 4); yt = yt.filter((_, n) => n % k === 0); }
    for (const u of yt) {
      const yy = ty(u);
      g += `<line class="gridline" x1="${M.l}" x2="${M.l + pw}" y1="${f1(yy)}" y2="${f1(yy)}"/>`;
      // no label right at the bottom corner, where it would touch the first s tick
      if (M.t + ph - yy > 9) g += `<text class="tick" x="${M.l - 6}" y="${f1(yy + 4)}" text-anchor="end">${y.log ? logLabel(u) : minus(String(u))}</text>`;
    }
    for (const u of ticks(x)) g += `<text class="tick" x="${f1(tx(u))}" y="${M.t + ph + 17}" text-anchor="middle">${x.log ? logLabel(u) : String(u)}</text>`;
    g += `<line class="axis" x1="${M.l}" x2="${M.l + pw}" y1="${M.t + ph}" y2="${M.t + ph}"/><line class="axis" x1="${M.l}" x2="${M.l}" y1="${M.t}" y2="${M.t + ph}"/>`;
    g += `<text class="axis-name" x="${M.l + pw / 2}" y="${Hh - 4}" text-anchor="middle">${xLabel}</text>`;
    g += `<text class="axis-name" transform="translate(14 ${M.t + ph / 2}) rotate(-90)" text-anchor="middle">${yLabel}</text>`;
    return { g, tx, ty, pw, ph };
  }
  function legend(items, x0, y0, width) {
    let g = `<rect x="${x0 - 5}" y="${y0 - 10}" width="${width}" height="${items.length * 17 + 6}" rx="4" style="fill:var(--surface);opacity:0.88"/>`;
    items.forEach(([t, sty], k) => { g += `<line x1="${x0}" x2="${x0 + 20}" y1="${y0 + k * 17}" y2="${y0 + k * 17}" style="${sty}"/>` + label(x0 + 25, y0 + 4.5 + k * 17, t); });
    return g;
  }

  // ---------------------------------------------------------------- interval-recursion
  demos["interval-recursion"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const d = setup();
    const st = { arm: 1, theta: 1, logS: Math.log10(d.sMax), sFix: d.sMax, j: d.H, alpha: 0, view: "cost", scale: "lin" };
    const PILLS = [["0.1", 0.1], ["0.2", 0.2], ["s_max", d.sMax], ["0.5", 0.5], ["1", 1], ["2", 2]];
    const PS = 340, pc = PS / 2, RMAX = 132, R0 = 66;
    const W2 = 340, H2 = 300;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Arm">${armButtons(false)}</div></div>
      <div class="fig-pair">
        <div><svg class="fig" viewBox="0 0 ${PS} ${PS}" role="img" aria-label="Polar curves of the truncation error Z_j and of plus and minus its bound Z-bar_j, around a dashed zero circle"><g class="polar"></g></svg></div>
        <div><svg class="fig" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Unit cost after the step against the step length: true, linear and quadratic predictions, and the bracket band"><g class="plot"></g></svg>
          <div class="fig-buttons" style="margin-top:2px"><div class="seg" role="group" aria-label="What to plot"><button type="button" data-view="cost">costs</button><button type="button" data-view="err">errors</button></div>
          <div class="seg" role="group" aria-label="Step-length axis"><button type="button" data-scale="lin">linear s</button><button type="button" data-scale="log">log s</button></div></div></div>
      </div>
      <label class="fig-knob"><span>j</span><input type="range" min="0" max="${d.H}" step="1" data-k="j" aria-label="Recursion step j"><output data-out="j"></output></label>
      <label class="fig-knob"><span>s</span><input type="range" min="-2" max="0.5" step="0.005" data-k="logs" aria-label="Step length s, logarithmic"><output data-out="s"></output></label>
      <div class="fig-buttons" style="margin-top:2px"><span style="font:13px var(--font);color:var(--ink-3);align-self:center">s =</span>${PILLS.map(([t, s]) => `<button class="pill" type="button" data-s="${s}">${t === "s_max" ? T("s_{\\max}") : t}</button>`).join("")}</div>
      <label class="fig-knob"><span>θ</span><input type="range" min="0.5" max="2.5" step="0.01" data-k="theta" aria-label="Plant: mass theta"><output data-out="theta"></output></label>
      <label class="fig-knob"><span>α</span><input type="range" min="0" max="179" step="1" data-k="phi" aria-label="Start direction angle alpha, in degrees"><output data-out="phi"></output></label>
      <div class="stage3-readout" aria-live="polite" style="line-height:1.6"></div>`;
    const polar = host.querySelector(".polar"), plot = host.querySelector(".plot"), out = host.querySelector(".stage3-readout");
    const inp = (k) => host.querySelector(`[data-k="${k}"]`);
    const sNow = () => st.sFix ?? 10 ** st.logS;
    // Subscripts stay at 11.3 px or more on screen: --sub-min is that size in viewBox units, kept current on resize.
    const svgs = [...host.querySelectorAll(".fig-pair svg")];
    const subFloor = () => svgs.forEach((el) => { const px = el.getBoundingClientRect().width; el.style.setProperty("--sub-min", px > 0 ? `${Math.ceil((113 * el.viewBox.baseVal.width) / px) / 10}px` : "0px"); });
    if (typeof ResizeObserver === "function") new ResizeObserver(subFloor).observe(svgs[0]);

    function drawPolar(rec) {
      const j = st.j, row = rec.per[j], a = (st.alpha * Math.PI) / 180;
      const curves = [
        { M: row.ZBar, name: `+${ZBAR}${sub("j")}`, style: "stroke:var(--band);stroke-width:2" },
        { M: row.ZBar.map((r) => r.map((x) => -x)), name: `−${ZBAR}${sub("j")}`, style: "stroke:var(--band);stroke-width:2;stroke-dasharray:6 4" },
        { M: row.Z, name: `Z${sub("j")}${up(" (true − truncation)")}`, style: `stroke:${ARM[st.arm]};stroke-width:2.6` },
      ];
      const n = 360;
      let scale = 0;
      for (const c of curves) for (let k = 0; k < n; k++) scale = Math.max(scale, Math.abs(form(c.M, (2 * Math.PI * k) / n)));
      const zero = scale === 0;
      if (zero) scale = 1;
      const kk = (RMAX - R0) / scale, rad = (x) => Math.max(0, R0 + kk * x), pt = (r, t) => [pc + r * Math.cos(t), pc - r * Math.sin(t)];
      let g = "";
      for (const x of [-scale, -scale / 2, scale / 2, scale]) g += `<circle cx="${pc}" cy="${pc}" r="${f1(rad(x))}" class="gridline" style="fill:none"/>`;
      g += `<circle cx="${pc}" cy="${pc}" r="${R0}" class="ref-line" style="fill:none"/>`;
      g += `<text class="tick halo" x="${pc + 4}" y="${pc - R0 - 4}">0</text>`;
      if (!zero) g += `<text class="tick halo" x="${pc + 4}" y="${f1(pc - RMAX + 15)}">${num(scale, 3)}</text><text class="tick halo" x="${pc + 4}" y="${pc + 17}">${num(-scale, 3)}</text>`;
      // violations of the bracket (none expected): a red arc outside the plot
      const tol = tolFor(d, row.P, row.Pnew);
      let arc = "", on = false;
      for (let k = 0; k <= 720; k++) {
        const t = (2 * Math.PI * k) / 720, z = form(row.Z, t), zb = form(row.ZBar, t), bad = z > zb + tol || z < -zb - tol;
        const [px, py] = pt(RMAX + 9, t);
        if (bad) { arc += `${on ? "L" : "M"}${f1(px)} ${f1(py)}`; on = true; } else on = false;
      }
      if (arc) g += `<path d="${arc}" style="fill:none;stroke:var(--err);stroke-width:5;stroke-linecap:round"/>`;
      if (!zero) for (const c of curves) {
        const pts = [];
        for (let k = 0; k <= n; k++) { const t = (2 * Math.PI * k) / n; pts.push(pt(rad(form(c.M, t)), t)); }
        g += `<path d="${path(pts, true)}" style="fill:none;${c.style}"/>`;
      }
      // probe direction α (and its opposite, which gives the same form)
      const [ex, ey] = pt(RMAX + 2, a), [ox, oy] = pt(RMAX + 2, a + Math.PI);
      g += `<line x1="${f1(ox)}" y1="${f1(oy)}" x2="${f1(ex)}" y2="${f1(ey)}" style="stroke:var(--turn);stroke-width:1.2;stroke-dasharray:2 3"/>`;
      if (!zero) for (const c of curves) { const [px, py] = pt(rad(form(c.M, a)), a); g += `<circle cx="${f1(px)}" cy="${f1(py)}" r="3.6" style="fill:var(--surface);stroke:var(--ink);stroke-width:1.3"/>`; }
      g += label(ex + (ex > pc ? 4 : -4), ey - 6, "α", { anchor: ex > pc ? "start" : "end", color: "var(--turn-ink)", italic: true, size: 14 });
      curves.forEach((c, k) => { g += `<line x1="6" x2="26" y1="${14 + k * 18}" y2="${14 + k * 18}" style="${c.style}"/>` + label(31, 18.5 + k * 18, c.name); });
      g += label(PS - 6, PS - 8, `step j = ${j} of H = ${d.H}`, { anchor: "end", color: "var(--ink-3)" });
      if (zero) g += label(pc, pc + 5, `Z${sub(j)}${up(` = ${ZBAR}`)}${sub(j)}${up(" = 0")}`, { anchor: "middle", size: 14, color: "var(--ink-2)" });
      polar.innerHTML = g;
      return { tol, row };
    }

    function drawPlot(tl, s) {
      const rows = grid(d, st.theta, st.arm, st.scale === "log"), a = (st.alpha * Math.PI) / 180;
      const J0 = form(tl.P, a), al = -form(tl.P1, a), kq = form(tl.P2, a);
      const data = rows.map((r) => {
        const tr = form(r.Pnew, a), lin = J0 - r.s * al, quad = lin + r.s * r.s * kq, hw = form(r.ZBar, a);
        return { s: r.s, tr, lin, quad, lo: quad - hw, hi: quad + hw, eLin: Math.abs(tr - lin), eQuad: Math.abs(tr - quad), hw, tail: r.s ** 3 * tl.T };
      });
      const M = { l: 50, r: 8, t: 10, b: 38 }, xs = { min: st.scale === "log" ? 0.01 : 0, max: S_HI, log: st.scale === "log" };
      let g = "", fr;
      const sx = Math.min(Math.max(s, xs.log ? 0.01 : 0), S_HI);
      if (st.view === "cost") {
        let lo = Infinity, hi = -Infinity;
        for (const p of data) { lo = Math.min(lo, p.tr, p.lin, p.lo); hi = Math.max(hi, p.tr, p.lin, p.hi); }
        lo = Math.min(lo, J0); hi = Math.max(hi, J0);
        const pad = 0.06 * (hi - lo || 1);
        fr = frame({ W: W2, Hh: H2, M, x: xs, y: { min: lo - pad, max: hi + pad }, xLabel: "step length s", yLabel: "unit cost after the step" });
        g += fr.g;
        const P = (u, val) => [fr.tx(u), fr.ty(val)];
        const pts0 = xs.log ? [] : [[0, J0]];
        const band = pts0.map(([u, y0]) => P(u, y0)).concat(data.map((p) => P(p.s, p.hi))).concat(data.slice().reverse().map((p) => P(p.s, p.lo))).concat(pts0.map(([u, y0]) => P(u, y0)));
        g += `<path d="${path(band, true)}" style="fill:color-mix(in oklab, var(--band) 30%, transparent);stroke:var(--band);stroke-width:0.8"/>`;
        const line = (key) => path(pts0.map(([u, y0]) => P(u, y0)).concat(data.map((p) => P(p.s, p[key]))));
        g += `<path d="${line("lin")}" style="fill:none;stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:6 4"/>`;
        g += `<path d="${line("quad")}" style="fill:none;stroke:var(--ink);stroke-width:1.1"/>`;
        g += `<path d="${line("tr")}" style="fill:none;stroke:${ARM[st.arm]};stroke-width:2.6"/>`;
        g += legend([["true", `stroke:${ARM[st.arm]};stroke-width:2.6`], ["quadratic", "stroke:var(--ink);stroke-width:1.1"], ["linear", "stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:6 4"], ["bracket band", "stroke:var(--band);stroke-width:7;opacity:0.45"]], M.l + 10, M.t + 12, 122);
      } else {
        let lo = Infinity, hi = 0;
        for (const p of data) for (const val of [p.eLin, p.eQuad, p.hw]) if (val > 0) { lo = Math.min(lo, val); hi = Math.max(hi, val); }
        for (const p of data) if (p.s <= d.sMax) hi = Math.max(hi, p.tail);
        const ymin = Math.max(10 ** Math.floor(Math.log10(lo)), hi * 1e-14), ymax = 10 ** Math.ceil(Math.log10(hi));
        fr = frame({ W: W2, Hh: H2, M, x: xs, y: { min: ymin, max: ymax, log: true }, xLabel: "step length s", yLabel: "gap in the unit cost" });
        g += fr.g;
        const P = (u, val) => [fr.tx(u), fr.ty(Math.max(val, ymin))];
        const line = (key, rowsIn) => path(rowsIn.map((p) => P(p.s, p[key])));
        const inT = data.filter((p) => p.s <= d.sMax * (1 + 1e-12)), outT = data.filter((p) => p.s >= d.sMax * 0.97);
        if (inT.length > 1) g += `<path d="${line("tail", inT)}" style="fill:none;stroke:var(--turn);stroke-width:1.6"/>`;
        if (outT.length > 1) g += `<path d="${line("tail", outT)}" style="fill:none;stroke:var(--turn);stroke-width:1.2;stroke-dasharray:2 4;opacity:0.7"/>`;
        g += `<path d="${line("eLin", data)}" style="fill:none;stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:6 4"/>`;
        g += `<path d="${line("hw", data)}" style="fill:none;stroke:var(--band);stroke-width:2"/>`;
        g += `<path d="${line("eQuad", data)}" style="fill:none;stroke:${ARM[st.arm]};stroke-width:2.4"/>`;
        g += legend([["|true − linear|", "stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:6 4"], ["|true − quadratic|", `stroke:${ARM[st.arm]};stroke-width:2.4`], ["bracket half-width", "stroke:var(--band);stroke-width:2"],
          [`s³T${sub(st.arm)}${up(" (a bound up to s")}${sub("max")}${up(")")}`, "stroke:var(--turn);stroke-width:1.6"]], M.l + 10, M.t + 12, 236);
      }
      // s_max and the current s
      const xm = fr.tx(d.sMax), xc = fr.tx(sx);
      g += `<line x1="${f1(xm)}" x2="${f1(xm)}" y1="${M.t}" y2="${M.t + fr.ph}" style="stroke:var(--ink-3);stroke-width:1;stroke-dasharray:1 3"/>` + label(xm + 3, M.t + fr.ph - 7, `s${sub("max")}`, { color: "var(--ink-3)", italic: true });
      g += `<line x1="${f1(xc)}" x2="${f1(xc)}" y1="${M.t}" y2="${M.t + fr.ph}" style="stroke:var(--turn);stroke-width:1.2"/>`;
      plot.innerHTML = g;
    }

    function draw() {
      const s = sNow(), tl = tail(d, st.theta, st.arm), rec = recursion(d, st.theta, st.arm, s);
      subFloor();
      const pr = drawPolar(rec);
      drawPlot(tl, s);
      // ---- readout ----
      const L = d.L, a = (st.alpha * Math.PI) / 180, row = pr.row, j = st.j, H = d.H, full = rec.full, i = st.arm;
      const mn1 = j ? L.minEigSym(L.sub(row.ZBar, row.Z)) : 0, mn2 = j ? L.minEigSym(L.add(row.ZBar, row.Z)) : 0;
      const nZ = L.normSym(row.Z), nZb = L.normSym(row.ZBar);
      const J0 = form(tl.P, a), al = -form(tl.P1, a), kq = form(tl.P2, a);
      const tr = form(full.Pnew, a), lin = J0 - s * al, quad = lin + s * s * kq, hw = form(full.ZBar, a);
      const within = s <= d.sMax * (1 + 1e-12);
      const lines = [];
      lines.push(`Plant θ = ${v("theta", st.theta, st.theta.toFixed(2))}, step ${T(`K+s\\hat D_${i}`)} with s = ${v("s", s, sNum(s))} ${within ? "≤" : ">"} ${T("s_{\\max}")} = ${v("sMax", d.sMax, num(d.sMax, 4))} (${d.admLabel}).`);
      if (j === 0) lines.push(`Step j = 0: everything is 0 before the recursion starts.`);
      else if (j === 1) lines.push(`Step j = 1: ${T("S_1(t)=W_t")} is exactly quadratic in t, so nothing is discarded: ${T("V_{03}=V_{04}=0")} and ${T("Z_1=\\overline Z_1=0")}.`);
      else {
        lines.push(`Step j = ${j}: injected at step ${j - 1}: ${T(`\\|V_{${j - 1}3}\\|`)} = ${v("nV3", L.normSym(row.V3), num(L.normSym(row.V3), 3))}, ${T(`\\|V_{${j - 1}4}\\|`)} = ${v("nV4", L.normSym(row.V4), num(L.normSym(row.V4), 3))}. ${T(`\\|Z_{${j}}\\|`)} = ${v("nZ", nZ, num(nZ, 4))} and ${T(`\\|\\overline Z_{${j}}\\|`)} = ${v("nZbar", nZb, num(nZb, 4))}.`);
        const ok = mn1 >= -pr.tol && mn2 >= -pr.tol;
        lines.push(`Smallest eigenvalues of ${T(`\\overline Z_{${j}}-Z_{${j}}`)} and ${T(`\\overline Z_{${j}}+Z_{${j}}`)}: ${v("mn1", mn1, num(mn1, 3))} and ${v("mn2", mn2, num(mn2, 3))}${ok ? ` (≥ 0 up to rounding ${num(pr.tol, 1)}): <b>${T(`-\\overline Z_{${j}}\\preceq Z_{${j}}\\preceq\\overline Z_{${j}}`)} holds</b>` : `: <b style="color:var(--err)">the bracket fails</b>`}. At α = ${st.alpha}°: ${T(`\\hat x^\\top Z_{${j}}\\hat x`)} = ${num(form(row.Z, a), 4)} within ±${num(form(row.ZBar, a), 4)}.`);
      }
      if (j === H) {
        const bound = s ** 3 * tl.T;
        lines.push(within
          ? `Cubic tail: ${T("\\|\\overline Z_H\\|")} = ${num(L.normSym(full.ZBar), 4)} ≤ ${T(`s^3T_${i}`)} = ${v("s3T", bound, num(bound, 4))}, with ${T(`T_${i}`)} = ${v("T", tl.T, num(tl.T, 4))} and ${T(`\\gamma_${i}`)} = ${num(tl.normG, 4)} + ${T("s_{\\max}")}·${num(tl.normBD, 4)} = ${v("gamma", tl.gamma, num(tl.gamma, 4))}.`
          : `Beyond ${T("s_{\\max}")} the tail bound is not promised: ${T("\\|\\overline Z_H\\|")} = ${num(L.normSym(full.ZBar), 4)} against ${T(`s^3T_${i}`)} = ${v("s3T", bound, num(bound, 4))} (${T(`T_${i}`)} = ${v("T", tl.T, num(tl.T, 4))}). The bracket above still holds.`);
      }
      lines.push(`Unit start at α = ${v("phi", st.alpha, st.alpha)}° after the step: true ${v("true", tr, fix(tr, 5))}; linear ${v("lin", lin, fix(lin, 5))}; quadratic ${v("quad", quad, fix(quad, 5))}; bracket [${v("lo", quad - hw, fix(quad - hw, 5))}, ${v("hi", quad + hw, fix(quad + hw, 5))}] (${T("\\hat J")} = ${fix(J0, 4)}, ${T(`a_${i}`)} = ${fix(al, 4)}, ${T(`k_${i}`)} = ${fix(kq, 4)}).`);
      out.innerHTML = lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("");
      // controls
      host.querySelectorAll("[data-arm]").forEach((b) => { const on = +b.dataset.arm === st.arm; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.view; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-scale]").forEach((b) => { const on = b.dataset.scale === st.scale; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-s]").forEach((b) => { const on = st.sFix != null && Math.abs(+b.dataset.s - st.sFix) < 1e-12; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      inp("j").value = st.j; host.querySelector('[data-out="j"]').textContent = String(st.j);
      if (document.activeElement !== inp("logs")) inp("logs").value = String(Math.log10(s));
      host.querySelector('[data-out="s"]').textContent = sNum(s);
      inp("theta").value = String(st.theta); host.querySelector('[data-out="theta"]').textContent = st.theta.toFixed(2);
      inp("phi").value = String(st.alpha); host.querySelector('[data-out="phi"]').textContent = `${st.alpha}°`;
    }

    host.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (k === "j") st.j = +e.target.value;
      else if (k === "logs") { st.logS = +e.target.value; st.sFix = null; }
      else if (k === "theta") st.theta = +(+e.target.value).toFixed(2);
      else if (k === "phi") st.alpha = +e.target.value;
      draw();
    });
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.arm) st.arm = +b.dataset.arm;
      else if (b.dataset.view) { st.view = b.dataset.view; if (st.view === "err") st.scale = "log"; } // slopes show on log–log axes
      else if (b.dataset.scale) st.scale = b.dataset.scale;
      else if (b.dataset.s) { st.sFix = +b.dataset.s; st.logS = Math.log10(st.sFix); }
      else return;
      draw();
    });
    draw();
  };

  // ---------------------------------------------------------------- certificate-ellipses
  let clipCount = 0;
  demos["certificate-ellipses"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const d = setup();
    const nq = d.nodes.length, clipId = `ce-clip-${++clipCount}`;
    const st = { arm: 1, node: Math.min(10, nq - 1), logS: Math.log10(d.sMax), sFix: d.sMax, view: "mag" };
    const PILLS = [["0.1", 0.1], ["s_max", d.sMax], ["0.5", 0.5], ["1", 1], ["2", 2]];
    const W = 360, Hh = 360, HL = 96, cx = W / 2, cy = Hh / 2, E = 3.1, S = (W / 2 - 12) / E, RF = E * 1.02, NA = 360;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Arm">${armButtons(true)}</div>
        <div class="seg" role="group" aria-label="Scale of the gaps"><button type="button" data-view="mag">magnified gaps</button><button type="button" data-view="true">true scale</button></div></div>
      <svg class="fig" viewBox="0 0 ${W} ${Hh + HL}" role="img" aria-label="Start plane of one plant after the step: the true acceptable ellipse between the inner and outer certificate sets" style="max-width:440px;margin:0 auto"><g class="plane"></g></svg>
      <label class="fig-knob"><span>s</span><input type="range" min="-2" max="0.4" step="0.005" data-k="logs" aria-label="Step length s, logarithmic"><output data-out="s"></output></label>
      <div class="fig-buttons" style="margin-top:2px"><span style="font:13px var(--font);color:var(--ink-3);align-self:center">s =</span>${PILLS.map(([t, s]) => `<button class="pill" type="button" data-s="${s}">${t === "s_max" ? T("s_{\\max}") : t}</button>`).join("")}</div>
      <label class="fig-knob"><span>θ</span><input type="range" min="0" max="${nq - 1}" step="1" data-k="node" aria-label="Plant: quadrature node of the mass theta"><output data-out="node"></output></label>
      <div class="stage3-readout" aria-live="polite" style="line-height:1.6"></div>`;
    const plane = host.querySelector(".plane"), out = host.querySelector(".stage3-readout");
    const sNow = () => st.sFix ?? 10 ** st.logS;

    function draw() {
      const s = sNow(), i = st.arm, node = d.nodes[st.node], th = node.theta, h = d.h, F = d.F;
      const iv = d.C.intervals(d.family, d.K, th, scaled(d.Dh[i], s));
      const radius = (q) => (q > 0 ? Math.sqrt(h / q) : Infinity);
      const rayF = (q) => (q > 0 ? F(Math.sqrt(h / q)) : 1);
      // this plant's masses on the engine's directions
      const dirs = d.dirs;
      let mLo = 0, mTrue = 0, mHi = 0, mPar = 0, bad = 0, unb = 0;
      const tol = tolFor(d, iv.P, iv.Pnew);
      dirs.angles.forEach((a, k) => {
        const qU = form(iv.U, a), qT = form(iv.Pnew, a), qL = form(iv.L, a), w = dirs.weights[k];
        mLo += w * rayF(qU); mTrue += w * rayF(qT); mHi += w * rayF(qL); mPar += w * rayF(form(iv.P, a));
        if (qU < qT - tol || qL > qT + tol) bad++;
        if (!(qL > 0)) unb++;
      });
      // boundary radii on a fine angle grid
      const ang = Array.from({ length: NA + 1 }, (_, k) => (2 * Math.PI * k) / NA);
      const rT = ang.map((a) => radius(form(iv.Pnew, a))), rU = ang.map((a) => radius(form(iv.U, a))), rL = ang.map((a) => radius(form(iv.L, a))), rP = ang.map((a) => radius(form(iv.P, a)));
      let gap = 0;
      ang.forEach((_, k) => { gap = Math.max(gap, rT[k] - rU[k], Math.min(rL[k], RF) - rT[k]); });
      let M = 1;
      if (st.view === "mag" && gap * S < 16) {
        const want = 16 / Math.max(gap * S, 1e-12), p = 10 ** Math.floor(Math.log10(want)), m = want / p;
        M = Math.min(1e9, p * (m >= 5 ? 5 : m >= 2 ? 2 : 1));
      }
      const inner = rU.map((r, k) => Math.max(0, rT[k] - M * (rT[k] - r))), outer = rL.map((r, k) => Math.min(RF, rT[k] + M * (Math.min(r, 1e9) - rT[k])));
      const X = (a, r) => [cx + S * r * Math.cos(a), cy - S * r * Math.sin(a)];
      const curve = (rs) => rs.map((r, k) => X(ang[k], Math.min(r, RF)));
      let g = `<defs><clipPath id="${clipId}"><rect x="2" y="2" width="${W - 4}" height="${Hh - 4}"/></clipPath></defs><g clip-path="url(#${clipId})">`;
      g += `<line x1="6" y1="${cy}" x2="${W - 6}" y2="${cy}" style="stroke:var(--line-2);stroke-width:1"/><line x1="${cx}" y1="6" x2="${cx}" y2="${Hh - 6}" style="stroke:var(--line-2);stroke-width:1"/>`;
      for (const r of [1, 2, 3]) g += `<circle cx="${cx}" cy="${cy}" r="${f1(S * r)}" style="fill:none;stroke:var(--line-2);stroke-width:1;stroke-dasharray:2 4"/>`;
      g += label(cx + S * 3 * 0.707 - 4, cy - S * 3 * 0.707 + 16, "radius 3", { color: "var(--ink-3)", anchor: "end" });
      // undecided ring (between inner and outer) and the certainly-accepted inner set
      const ringPath = path(curve(outer), true) + path(curve(inner).reverse(), true);
      g += `<path d="${ringPath}" style="fill:color-mix(in oklab, var(--ink-3) 40%, transparent);fill-rule:evenodd;stroke:none"/>`;
      g += `<path d="${path(curve(inner), true)}" style="fill:color-mix(in oklab, ${ARM[i]} 22%, transparent);stroke:${ARM[i]};stroke-width:1.3;stroke-dasharray:5 3"/>`;
      g += `<path d="${path(curve(outer), true)}" style="fill:none;stroke:var(--ink);stroke-width:1.4;stroke-dasharray:7 3 2 3"/>`;
      g += `<path d="${path(curve(rP), true)}" style="fill:none;stroke:var(--edge);stroke-width:1;opacity:0.45;stroke-dasharray:1 3"/>`;
      g += `<path d="${path(curve(rT), true)}" style="fill:none;stroke:${ARM[i]};stroke-width:2.4"/>`;
      g += `</g>`;
      g += label(8, 18, `plant θ = ${th.toFixed(4)}, arm ${i}`, { size: 13.5 });
      g += label(8, 36, M > 1 ? `gaps to the true boundary ×${M.toLocaleString("en")}` : "true scale", { color: M > 1 ? "var(--turn-ink)" : "var(--ink-3)" });
      const lg = [["true acceptable set after the step", `stroke:${ARM[i]};stroke-width:2.4`], ["inner certificate set: certainly accepted", `stroke:${ARM[i]};stroke-width:1.3;stroke-dasharray:5 3`],
        ["outer certificate set: outside it, rejected", "stroke:var(--ink);stroke-width:1.4;stroke-dasharray:7 3 2 3"], ["undecided starts (between the two)", "stroke:color-mix(in oklab, var(--ink-3) 40%, transparent);stroke-width:8"],
        ["acceptable set at the parent gain", "stroke:var(--edge);stroke-width:1;opacity:0.6;stroke-dasharray:1 3"]];
      lg.forEach(([t, sty], k) => { g += `<line x1="8" x2="28" y1="${Hh + 8 + k * 17}" y2="${Hh + 8 + k * 17}" style="${sty}"/>` + label(33, Hh + 12.5 + k * 17, t); });
      plane.innerHTML = g;

      // readouts
      const c = certificate(d, s), o = 1 - i;
      const lines = [
        `Step ${T(`K+s\\hat D_${i}`)} with s = ${v("s", s, sNum(s))} (${s <= d.sMax * (1 + 1e-12) ? "≤" : ">"} ${T("s_{\\max}")} = ${v("sMax", d.sMax, num(d.sMax, 4))}, ${d.admLabel}); plant θ = ${v("theta", th, th.toFixed(4))}.`,
        `This plant's starts (128 directions, Gaussian radius): certified ${v("pLo", mLo, fix(mLo, 6))} ≤ true ${v("pTrue", mTrue, fix(mTrue, 6))} ≤ ${v("pHi", mHi, fix(mHi, 6))}; at the parent gain ${fix(mPar, 6)}. ${bad ? `<b style="color:var(--err)">Bracket violated in ${bad} directions.</b>` : "The true boundary lies between the certificate boundaries in all 128 directions."}${unb ? ` The outer set is unbounded in ${unb} directions (${T("x^\\top\\mathcal L x\\le0")} there).` : ""}`,
        `All plants, engine certificate(): ${T(`\\underline C_${i}(s)`)} = ${v("lower", c.lower[i], fix(c.lower[i], 6))} ≤ ${T(`C(K+s\\hat D_${i})`)} = ${v("true", c.true[i], fix(c.true[i], 6))} ≤ ${T(`\\overline C_${i}(s)`)} = ${v("upper", c.upper[i], fix(c.upper[i], 6))}; arm ${o}: ${fix(c.lower[o], 6)} ≤ ${fix(c.true[o], 6)} ≤ ${fix(c.upper[o], 6)}; ${T("C(K)")} = ${fix(d.C0, 4)}.`,
        `Certified advantage ${T("\\underline C_1-\\overline C_0")} = ${v("certDiff", c.certDiff, fix(c.certDiff, 6))}; true advantage ${v("trueDiff", c.trueDiff, fix(c.trueDiff, 6))}.`,
      ];
      out.innerHTML = lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("");
      host.querySelectorAll("[data-arm]").forEach((b) => { const on = +b.dataset.arm === st.arm; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.view; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-s]").forEach((b) => { const on = st.sFix != null && Math.abs(+b.dataset.s - st.sFix) < 1e-12; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      const ls = host.querySelector('[data-k="logs"]');
      if (document.activeElement !== ls) ls.value = String(Math.log10(s));
      host.querySelector('[data-out="s"]').textContent = sNum(s);
      host.querySelector('[data-k="node"]').value = String(st.node);
      host.querySelector('[data-out="node"]').textContent = th.toFixed(3);
    }

    host.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (k === "logs") { st.logS = +e.target.value; st.sFix = null; }
      else if (k === "node") st.node = +e.target.value;
      else return;
      draw();
    });
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.arm) st.arm = +b.dataset.arm;
      else if (b.dataset.view) st.view = b.dataset.view;
      else if (b.dataset.s) { st.sFix = +b.dataset.s; st.logS = Math.log10(st.sFix); }
      else return;
      draw();
    });
    draw();
  };

  (RL.toolbox = RL.toolbox || {}).intervals = { form, num };
})((globalThis.RL = globalThis.RL || {}));
