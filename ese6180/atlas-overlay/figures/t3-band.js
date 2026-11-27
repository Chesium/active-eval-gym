/* Stage 3 overlay, Part 21: the figures of the station t3-band (Lemma stage3_band). Writer W3-A.
   "ramp", on the pinned example E1 (training grid of 54 conditions, background law q_base uniform).
     Top: the step 1{t ≥ 0} and the ramp ψ_w(t), drawn against the cost J with t = h − J, so that the ramp's sloped
     part sits exactly over the band [h − w, h + w] (shaded). Below it, on the same cost axis, the 54 training costs in
     three rows (one per plant); the conditions inside the band are filled. Bottom: along the line K + sV through the
     parent gain, the smoothed coverage C_w of the training law, the coverage of the training law (a staircase) and
     the reference coverage C under μ. The direction V is chosen with buttons: −b/‖b‖ (the band's own descent
     direction, at the current w), D̂₁ or D̂₀. The w slider moves the band half-width (as w/h).
     Readout: ∇C_w by central differences of the engine's C_w, against −q_base(B)/(2w)·b from arms(); the slope of C_w
     at s = 0 along V; C_w(K), the grid coverage and C(K).
   "band-slices", on E1. Top: the cost density f_J(τ) under the reference law μ, the band shaded, and seven levels τ
     across the band marked. Bottom: a zoom of the gain plane around the threshold mean ḡ_h: the level means ḡ_τ of the
     seven levels as arrows (they start at the origin, off the frame; a small inset shows the whole plane), the curve
     of all level means across the band, the dashed disk of radius max_τ ‖ḡ_τ − ḡ_h‖ around ḡ_h, and the band mean b
     when training on μ (the f_J-weighted average). A toggle switches to training on the E1 grid: it then marks the
     grid's band mean b and the band error ε_B = ‖b − ḡ_h‖.
   Every number comes from RL.coverage (lab/coverage.js): arms(), smoothedCoverage(), coverage() (with h replaced by a
     level τ for f_J(τ) and ḡ_τ), cost() and gaussLegendre(). The figure adds only sums of engine numbers.
   Buttons use data-view (never data-mode). Labels are at least 11.5 px on screen (subscripts 11.3 px): sizes in viewBox
   units are raised to 11.5 px divided by the rendered scale, and the figures redraw when their width changes.
   Colors: --band (band, ramp), --arm0/--arm1 (directions), --edge and the public ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});

  // ---- helpers ----
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const sig = (v, n = 5) => {
    if (v === 0) return "0";
    const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
    return fmt(v, Math.min(d, 12));
  };
  const vec = (a, d = 4) => `[${fmt(a[0], d)}&nbsp;&nbsp;${fmt(a[1], d)}]`;
  const flat = (M) => (M ? M.flat() : null);
  const norm = (a) => Math.hypot(a[0], a[1]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const T = (src) => (RL.math ? RL.math.tex(src) : src);
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1, cap = "butt" } = {}) {
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w};stroke-linecap:${cap}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2, head = 9, op = 1, dash = "" } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.5) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.6 * L), hw = 0.42 * hl, bx = x2 - ux * hl, by = y2 - uy * hl;
    return seg(x1, y1, bx, by, color, { w, op, dash }) +
      `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function label(x, y, s, { size = 14, color = "var(--ink)", anchor = "middle", italic = false, halo = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${halo ? ' class="halo"' : ""} style="font-size:${f1(size)}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  // A plain-text label kept inside [4, W − 4] horizontally: its width is estimated, and it is shifted inward if needed.
  function inside(x, y, s, W, opt) {
    const size = opt.size || 14, wd = 0.56 * size * s.length, a = opt.anchor || "middle";
    const left = a === "start" ? x : a === "end" ? x - wd : x - wd / 2, dx = Math.min(0, W - 4 - (left + wd)) + Math.max(0, 4 - left);
    return label(x + dx, y, s, opt);
  }
  // A subscript inside an SVG label; text after it goes back to the baseline.
  // Subscripts are 0.75 of the label, but never under --sub-min (viewBox units), which scaler() sets to 11.3 px on screen.
  const SUBFS = "font-size:max(0.75em, var(--sub-min, 0px))";
  const sub = (main, s, rest = "") => `${main}<tspan dy="0.28em" style="${SUBFS}">${s}</tspan>${rest ? `<tspan dy="-0.28em">${rest}</tspan>` : ""}`;
  let uid = 0; // unique ids for clip paths
  const pathOf = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");
  // "Nice" tick step for a range.
  function niceStep(range, n) {
    const raw = range / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }
  // Label scale: a label of n viewBox units is drawn at least 11.5 px tall on screen.
  const scaler = (svg, W) => {
    const px = svg.getBoundingClientRect().width, sc = px > 0 ? px / W : 1;
    svg.style.setProperty("--sub-min", px > 0 ? `${Math.ceil(113 / sc) / 10}px` : "0px"); // subscripts ≥ 11.3 px
    return { px, fs: (n) => Math.max(n, 11.5 / sc) };
  };
  // Redraw when the drawn width changes; coalesce slider events into one draw per frame.
  function redrawOnResize(svg, draw, last) {
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w > 0 && Math.abs(w - last()) > 4) draw(); }).observe(svg);
    }
  }
  const frame = (fn) => { let queued = false; return () => { if (queued) return; queued = true; (typeof requestAnimationFrame === "function" ? requestAnimationFrame : (f) => setTimeout(f, 0))(() => { queued = false; fn(); }); }; };
  const swatch = (color, dash = "", w = 2.4) => `<svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true" style="vertical-align:middle"><line x1="1" y1="5" x2="25" y2="5" style="stroke:${color};stroke-width:${w}${dash ? `;stroke-dasharray:${dash}` : ""}"/></svg>`;
  const dotSwatch = (fill, stroke) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:middle"><circle cx="6" cy="6" r="4.2" style="fill:${fill};stroke:${stroke};stroke-width:1.4"/></svg>`;
  const val = (key, x, d = 4) => `<span data-q="${key}" data-v="${x}">${fmt(x, d)}</span>`;
  const vval = (key, m, d = 4) => `<span data-q="${key}" data-v="${m.join(",")}">${vec(m, d)}</span>`;
  const sval = (key, x, n = 5) => `<span data-q="${key}" data-v="${x}">${sig(x, n)}</span>`;

  // ---- E1, computed once ----
  let e1 = null;
  function setupE1() {
    if (e1) return e1;
    const C = RL.coverage, { family, K } = C.examples.pinned("E1");
    const cov = C.coverage(family, K), pts = family.train.grid.points;
    e1 = { C, family, K, h: family.h, w0: family.train.w, cov, pts, gbar: flat(cov.gbar), lineCache: new Map(), levelCache: null };
    return e1;
  }
  // The parent's training costs (they do not depend on w).
  function parentCosts(d) {
    if (!d.costs) d.costs = d.pts.map((p) => d.C.cost(d.family, d.K, p.theta, p.x));
    return d.costs;
  }

  // ============================================================================================ ramp
  demos["ramp"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const d = setupE1(), { C, family, K, h } = d;
    const st = { wRel: 0.1, view: "b" };
    const W = 480, HT = 268, HB = 236;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Direction of the line through the parent gain">
        <button type="button" data-view="b">${T("-b/\\|b\\|")} band</button><button type="button" data-view="d1">${T("\\hat D_1")} targeted</button><button type="button" data-view="d0">${T("\\hat D_0")} background</button></div></div>
      <svg class="fig" data-role="ramp-top" viewBox="0 0 ${W} ${HT}" role="img" aria-label="The step and the ramp against the cost, with the band shaded; below, the 54 training costs of E1 on the same cost axis, band members filled"><g></g></svg>
      <p class="stage3-readout" style="margin:2px 0 8px">${swatch("var(--ink-2)", "5 4", 2)} step ${T("\\mathbf 1\\{t\\ge0\\}")} &nbsp; ${swatch("var(--band)", "", 3)} ramp ${T("\\psi_w(t)")}, with ${T("t=h-J")} &nbsp; ${dotSwatch("var(--band)", "var(--band-ink)")} in the band &nbsp; ${dotSwatch("var(--surface)", "var(--ink-3)")} outside</p>
      <svg class="fig" data-role="ramp-line" viewBox="0 0 ${W} ${HB}" role="img" aria-label="Along a line through the parent gain: the smoothed coverage of the training law, the training law's coverage staircase, and the reference coverage"><g></g></svg>
      <p class="stage3-readout" style="margin:2px 0 4px">${swatch("var(--band)", "", 3)} ${T("C_w")} of the training law &nbsp; ${swatch("var(--ink-2)", "5 4", 2)} coverage of the training law &nbsp; ${swatch("var(--edge)", "", 1.4)} coverage ${T("C")} under ${T("\\mu")} &nbsp; ${swatch("var(--arm1)", "2 3", 2)} tangent of ${T("C_w")} at ${T("s=0")}</p>
      <label class="fig-knob"><span>w</span><input type="range" min="0.002" max="0.333" step="0.001" aria-label="Band half-width w, as a fraction of h"><output></output></label>
      <div class="fig-knobs" aria-live="polite"></div>`;
    const top = host.querySelector('[data-role="ramp-top"]'), line = host.querySelector('[data-role="ramp-line"]');
    const slider = host.querySelector("input"), shown = host.querySelector("output"), out = host.querySelector(".fig-knobs");
    slider.value = String(st.wRel);
    let lastWidth = 0;

    // Along the line K + sV: s values, and the parts that do not depend on w (grid coverage, reference C).
    const S = Array.from({ length: 81 }, (_, i) => -1 + i / 40);
    function lineFixed(key, V) {
      if (d.lineCache.has(key)) return d.lineCache.get(key);
      const grid = [], ref = [];
      for (const s of S) {
        const Ks = C.stepGain(K, V, s);
        let c = 0;
        d.pts.forEach((p) => { if (C.cost(family, Ks, p.theta, p.x) <= h) c += p.weight; });
        grid.push(c);
        ref.push(C.coverage(family, Ks).value);
      }
      const r = { grid, ref };
      d.lineCache.set(key, r);
      return r;
    }

    function draw() {
      const w = st.wRel * h, a = C.arms(family, K, { w }), costs = parentCosts(d);
      shown.textContent = `${w.toFixed(3)} (w/h = ${st.wRel.toFixed(3)})`;
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.view; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      const bandEmpty = a.bandEmpty;
      // ---------- top: ramp and cost strip ----------
      const { px, fs } = scaler(top, W);
      lastWidth = px;
      // the cost axis shows every training cost: from 0 to a little above the largest
      const Lm = Math.max(64, fs(12) * 4.4), Rm = 14, Jlo = 0, Jhi = 1.04 * Math.max(...costs), X = (J) => Lm + ((J - Jlo) / (Jhi - Jlo)) * (W - Lm - Rm);
      const yT = 14, ph = 92, Y = (v) => yT + (1 - v) * ph;
      let g = "";
      // band shading over both panels
      const yStripTop = yT + ph + fs(30), rowH = Math.max(18, fs(15)), yStripBot = yStripTop + 3 * rowH;
      g += `<rect x="${f1(X(h - w))}" y="${yT - 4}" width="${f1(X(h + w) - X(h - w))}" height="${f1(yStripBot - yT + 6)}" style="fill:var(--band-fill);stroke:none"/>`;
      g += seg(X(h - w), yT - 4, X(h - w), yStripBot + 2, "var(--band)", { w: 1, dash: "3 3", op: 0.8 }) + seg(X(h + w), yT - 4, X(h + w), yStripBot + 2, "var(--band)", { w: 1, dash: "3 3", op: 0.8 });
      // axes of the ramp panel
      g += seg(Lm, Y(0), W - Rm, Y(0), "var(--line-2)", { w: 1 }) + seg(Lm, Y(1), W - Rm, Y(1), "var(--line-2)", { w: 1, dash: "2 4" });
      g += label(Lm - 6, Y(0) + 0.35 * fs(12), "0", { size: fs(12), anchor: "end", color: "var(--ink-3)" });
      g += label(Lm - 6, Y(1) + 0.35 * fs(12), "1", { size: fs(12), anchor: "end", color: "var(--ink-3)" });
      // the step 1{J ≤ h} and the ramp ψ_w(h − J)
      g += `<path d="${pathOf([[X(Jlo), Y(1)], [X(h), Y(1)], [X(h), Y(0)], [X(Jhi), Y(0)]])}" style="fill:none;stroke:var(--ink-2);stroke-width:2;stroke-dasharray:5 4"/>`;
      g += `<path d="${pathOf([[X(Jlo), Y(1)], [X(h - w), Y(1)], [X(h + w), Y(0)], [X(Jhi), Y(0)]])}" style="fill:none;stroke:var(--band);stroke-width:3;stroke-linejoin:round"/>`;
      g += seg(X(h), yT - 4, X(h), Y(0), "var(--edge)", { w: 1, dash: "1 3" });
      // labels: h, the band edges, the slope
      g += label(X(h), Y(0) + fs(14), "h", { size: fs(14), italic: true, color: "var(--edge)" });
      // the slope label, in two short lines (the ramp rises in t = h − J, so it falls in J); it goes to the right of the
      // band when it fits there, else to the left, and is kept inside the frame either way
      const slope1 = "slope in J:", slope2 = `−1/(2w) = −${(1 / (2 * w)).toFixed(3)}`, sw = 0.56 * fs(12) * slope2.length;
      const right = X(h + w) + 6 + sw <= W - 4, sx = right ? X(h + w) + 6 : X(h - w) - 6, sa = right ? "start" : "end";
      g += inside(sx, Y(0.78), slope1, W, { size: fs(12), anchor: sa, color: "var(--band-ink)" });
      g += inside(sx, Y(0.78) + 1.15 * fs(12), slope2, W, { size: fs(12), anchor: sa, color: "var(--band-ink)" });
      // cost axis and the training costs
      const yAxis = yStripBot + 6;
      g += seg(Lm, yAxis, W - Rm, yAxis, "var(--ink-3)", { w: 1 });
      const step = (W - Lm - Rm) / (Jhi - Jlo) * 2 < fs(12) * 2.4 ? 4 : 2;
      for (let J = Math.ceil(Jlo / step) * step; J <= Jhi; J += step) {
        g += seg(X(J), yAxis, X(J), yAxis + 4, "var(--ink-3)", { w: 1 });
        g += label(X(J), yAxis + 4 + fs(12), String(J), { size: fs(12), color: "var(--ink-3)" });
      }
      g += label(W - Rm, yAxis + 4 + 2.1 * fs(12), "cost J", { size: fs(12), anchor: "end", color: "var(--ink-3)", italic: true });
      const thetas = [0.5, 1.5, 2.5];
      thetas.forEach((th, r) => {
        const yr = yStripTop + (r + 0.5) * rowH;
        g += label(Lm - 6, yr + 0.35 * fs(12), `θ = ${th}`, { size: fs(12), anchor: "end", color: "var(--ink-2)" });
        d.pts.forEach((p, i) => {
          if (p.theta !== th) return;
          const J = costs[i], inB = a.inBand[i];
          g += `<circle cx="${f1(X(J))}" cy="${f1(yr)}" r="4.2" style="fill:${inB ? "var(--band)" : "var(--surface)"};stroke:${inB ? "var(--band-ink)" : "var(--ink-3)"};stroke-width:1.4"/>`;
        });
      });
      const nB = a.band.length;
      top.querySelector("g").innerHTML = g;

      // ---------- direction of the line ----------
      let view = st.view, V = null, note = "";
      if (view === "b") {
        if (bandEmpty) { view = "d0"; note = "The band is empty, so b is undefined; the line follows D̂₀."; }
        else { const b = flat(a.b), nb = norm(b); V = [[-b[0] / nb, -b[1] / nb]]; }
      }
      if (view === "d1") V = bandEmpty ? a.D0hat : a.D1hat;
      if (view === "d0") V = a.D0hat;
      const key = `${view}|${view === "d0" ? "" : st.wRel}`;
      const fixed = lineFixed(key, V);
      const Cw = S.map((s) => C.smoothedCoverage(family, C.stepGain(K, V, s), { w, law: "train" }).value);
      // ---------- bottom: the line plot ----------
      const sc2 = scaler(line, W), fs2 = sc2.fs;
      const lm = Math.max(52, fs2(12) * 3), rm = 12, tm = 12, bm = 10 + 2.5 * fs2(12), pw = W - lm - rm, phb = HB - tm - bm;
      const all = [...Cw, ...fixed.grid, ...fixed.ref];
      let ylo = Math.min(...all), yhi = Math.max(...all);
      const pad = 0.06 * (yhi - ylo || 0.01);
      ylo -= pad; yhi += pad;
      const XS = (s) => lm + ((s + 1) / 2) * pw, YS = (v) => tm + ((yhi - v) / (yhi - ylo)) * phb;
      let gb = "";
      const ys = niceStep(yhi - ylo, phb / fs2(26) > 5 ? 5 : 3);
      for (let v = Math.ceil(ylo / ys) * ys; v <= yhi + 1e-12; v += ys) {
        gb += seg(lm, YS(v), lm + pw, YS(v), "var(--line-2)", { w: 1, op: 0.8 });
        gb += label(lm - 6, YS(v) + 0.35 * fs2(12), v.toFixed(ys < 0.01 ? 3 : 2), { size: fs2(12), anchor: "end", color: "var(--ink-3)" });
      }
      for (const s of [-1, -0.5, 0, 0.5, 1]) gb += label(XS(s), tm + phb + 3 + fs2(12), s === 0 ? "0" : fmt(s, 1), { size: fs2(12), color: "var(--ink-3)" });
      gb += label(lm + pw, tm + phb + 5 + 2.2 * fs2(12), "step length s along V", { size: fs2(12), anchor: "end", color: "var(--ink-3)", italic: true });
      gb += seg(XS(0), tm, XS(0), tm + phb, "var(--ink-3)", { w: 1, dash: "1 3" });
      gb += seg(lm, tm + phb, lm + pw, tm + phb, "var(--ink-3)", { w: 1 });
      // staircase (drawn as steps between samples), reference C, then C_w on top
      let stair = [];
      fixed.grid.forEach((v, i) => { if (i) stair.push([XS(S[i]) , YS(fixed.grid[i - 1])]); stair.push([XS(S[i]), YS(v)]); });
      gb += `<path d="${pathOf(stair)}" style="fill:none;stroke:var(--ink-2);stroke-width:2;stroke-dasharray:5 4"/>`;
      gb += `<path d="${pathOf(fixed.ref.map((v, i) => [XS(S[i]), YS(v)]))}" style="fill:none;stroke:var(--edge);stroke-width:1.4"/>`;
      gb += `<path d="${pathOf(Cw.map((v, i) => [XS(S[i]), YS(v)]))}" style="fill:none;stroke:var(--band);stroke-width:3;stroke-linejoin:round"/>`;
      // the tangent at s = 0, with slope from central differences of C_w along V
      const e = 1e-6, cw0 = C.smoothedCoverage(family, K, { w, law: "train" });
      const slopeV = (C.smoothedCoverage(family, C.stepGain(K, V, e), { w, law: "train" }).value - C.smoothedCoverage(family, C.stepGain(K, V, -e), { w, law: "train" }).value) / (2 * e);
      gb += seg(XS(-0.35), YS(cw0.value - 0.35 * slopeV), XS(0.35), YS(cw0.value + 0.35 * slopeV), "var(--arm1)", { w: 2, dash: "2 3" });
      gb += `<circle cx="${f1(XS(0))}" cy="${f1(YS(cw0.value))}" r="3.6" style="fill:var(--band)"/>`;
      line.querySelector("g").innerHTML = gb;

      // ---------- readout ----------
      const fd = [0, 1].map((j) => {
        const Kp = [[...K[0]]], Km = [[...K[0]]];
        Kp[0][j] += e; Km[0][j] -= e;
        return (C.smoothedCoverage(family, Kp, { w, law: "train" }).value - C.smoothedCoverage(family, Km, { w, law: "train" }).value) / (2 * e);
      });
      const lines = [];
      lines.push(`band ${T("[h-w,\\,h+w]")} = [${fmt(h - w, 3)}, ${fmt(h + w, 3)}] holds <span data-q="nBand" data-v="${nB}">${nB}</span> of ${d.pts.length} training conditions, ${T("q_{\\rm base}(\\mathcal B)")} = ${val("bandMass", a.bandMass)}; ramp slope in ${T("t=h-J")}: ${T("1/(2w)")} = ${val("slope", 1 / (2 * w))} (so ${T("-1/(2w)")} against the cost)`);
      lines.push(`${T("\\nabla C_w")} by central differences of ${T("C_w")}: ${vval("gradFD", fd, 6)}`);
      if (bandEmpty) {
        lines.push(`no training cost lies within ${T("w")} of ${T("h")}: ${T("C_w")} is flat near ${T("K")}, and ${T("b")} is undefined`);
      } else {
        const b = flat(a.b), f = a.bandMass / (2 * w), pred = b.map((v) => -f * v);
        lines.push(`${T("-\\tfrac{q_{\\rm base}(\\mathcal B)}{2w}\\,b")} = −${fmt(f, 6)} × ${vval("b", b)} = ${vval("gradPred", pred, 6)}`);
      }
      const vName = view === "b" ? "-b/\\|b\\|" : view === "d1" ? "\\hat D_1" : "\\hat D_0";
      lines.push(`along ${T("V=" + vName)} = ${vec(flat(V))}: slope of ${T("C_w")} at ${T("s=0")} = ${sval("slopeV", slopeV)}, ${T("\\langle\\nabla C_w,V\\rangle")} = ${sval("slopeDot", dot(fd, flat(V)))}${note ? ` (${note})` : ""}`);
      lines.push(`at ${T("K")}: ${T("C_w")} = ${val("Cw0", cw0.value)}, coverage of the training law = ${val("gridCov", fixed.grid[40])}, ${T("C(K)")} under ${T("\\mu")} = ${val("C0", d.cov.value)}`);
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }
    const schedule = frame(draw);
    host.querySelector(".seg").addEventListener("click", (ev) => { const b = ev.target.closest("[data-view]"); if (b) { st.view = b.dataset.view; draw(); } });
    slider.addEventListener("input", () => { st.wRel = +slider.value; schedule(); });
    redrawOnResize(top, draw, () => lastWidth);
    draw();
  };

  // ============================================================================================ band-slices
  demos["band-slices"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const d = setupE1(), { C, family, K, h } = d, gh = d.gbar;
    const st = { wRel: 0.1, law: "mu" };
    const W = 480, HD = 196, WP = 340, HP = 280, WM = 300, HM = 240;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Training law">
        <button type="button" data-view="mu">train on ${T("\\mu")}</button><button type="button" data-view="grid">train on the E1 grid</button></div></div>
      <svg class="fig" data-role="slices-density" viewBox="0 0 ${W} ${HD}" role="img" aria-label="The cost density f_J of E1 under the reference law, with the band shaded and seven levels marked"><g></g></svg>
      <div class="fig-pair">
        <div><svg class="fig" data-role="slices-plane" viewBox="0 0 ${WP} ${HP}" role="img" aria-label="The gain plane: the level means of seven levels as arrows from the origin, the threshold mean with the disk of the largest level deviation, and the band mean"><g></g></svg></div>
        <div><svg class="fig" data-role="slices-zoom" viewBox="0 0 ${WM} ${HM}" role="img" aria-label="The same plane magnified around the threshold mean: the curve of level means, the threshold mean and the band mean when training on the reference law"><g></g></svg></div>
      </div>
      <p class="stage3-readout" style="margin:2px 0 4px">${dotSwatch("var(--band)", "var(--band-ink)")} level means ${T("\\bar g_\\tau")} (lighter: lower ${T("\\tau")}) &nbsp; ${dotSwatch("var(--surface)", "var(--edge)")} ${T("\\bar g_h")} &nbsp; ${swatch("var(--ink-2)", "5 4", 1.6)} disk of radius ${T("\\max_\\tau\\|\\bar g_\\tau-\\bar g_h\\|")} &nbsp; ${dotSwatch("var(--arm1)", "var(--arm1-ink)")} ${T("b")} when training on ${T("\\mu")}<span data-role="grid-key"> &nbsp; ${dotSwatch("var(--turn)", "var(--turn-ink)")} ${T("b")} on the E1 grid</span></p>
      <label class="fig-knob"><span>w</span><input type="range" min="0.002" max="0.333" step="0.001" aria-label="Band half-width w, as a fraction of h"><output></output></label>
      <div class="fig-knobs" aria-live="polite"></div>`;
    const dens = host.querySelector('[data-role="slices-density"]'), plane = host.querySelector('[data-role="slices-plane"]'), zoom = host.querySelector('[data-role="slices-zoom"]');
    const slider = host.querySelector("input"), shown = host.querySelector("output"), out = host.querySelector(".fig-knobs");
    slider.value = String(st.wRel);
    let lastWidth = 0;

    // f_J(τ) and ḡ_τ on a fixed grid of levels over [2h/3, 4h/3] (computed once; the per-K data are cached).
    const levels = () => {
      if (d.levelCache) return d.levelCache;
      const n = 240, lo = (2 * h) / 3, hi = (4 * h) / 3, tau = [], fJ = [], g = [];
      for (let i = 0; i <= n; i++) {
        const t = lo + ((hi - lo) * i) / n, cv = C.coverage(family, K, { h: t });
        tau.push(t); fJ.push(cv.fJ); g.push(cv.gbar ? flat(cv.gbar) : null);
      }
      d.levelCache = { tau, fJ, g, lo, hi };
      return d.levelCache;
    };
    const lev = (t) => { const cv = C.coverage(family, K, { h: t }); return { fJ: cv.fJ, g: cv.gbar ? flat(cv.gbar) : null }; };
    const shade = (j, n) => 0.3 + (0.7 * j) / (n - 1); // opacity of level j of n: lighter for lower τ
    const dist = (p, q) => norm([p[0] - q[0], p[1] - q[1]]);
    const clipId = `w3a-zoom-clip-${++uid}`;

    function draw() {
      const w = st.wRel * h, L = levels();
      shown.textContent = `${w.toFixed(3)} (w/h = ${st.wRel.toFixed(3)})`;
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.law; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelector('[data-role="grid-key"]').hidden = st.law !== "grid";
      // the seven levels across the band, the band mean on μ, the largest level deviation (on the level grid and the ends)
      const NL = 7, tj = Array.from({ length: NL }, (_, j) => h - w + (2 * w * j) / (NL - 1)), lj = tj.map(lev);
      const sm = C.smoothedCoverage(family, K, { w, law: "reference" }), bmu = flat(sm.bandMean);
      const curve = [lev(h - w).g, ...L.tau.map((t, i) => (Math.abs(t - h) < w && L.g[i] ? L.g[i] : null)).filter(Boolean), lev(h + w).g].filter(Boolean);
      let dev = 0;
      curve.forEach((v) => { dev = Math.max(dev, dist(v, gh)); });
      // ∫ f_J over the band by 24-node Gauss–Legendre, against μ(B) = C(h+w) − C(h−w)
      const gl = C.gaussLegendre(24, h - w, h + w);
      let intF = 0;
      gl.x.forEach((t, i) => { intF += gl.w[i] * C.coverage(family, K, { h: t }).fJ; });
      const muB = C.coverage(family, K, { h: h + w }).value - C.coverage(family, K, { h: h - w }).value;
      const a = C.arms(family, K, { w }), bgrid = a.b ? flat(a.b) : null, grid = st.law === "grid" && bgrid;

      // ---------- density ----------
      const { px, fs } = scaler(dens, W);
      lastWidth = px;
      const lm = Math.max(54, fs(12) * 3.4), rm = 12, tm = 12, bm = 12 + 2.6 * fs(12), pw = W - lm - rm, ph = HD - tm - bm;
      const fmax = Math.max(...L.fJ) * 1.1, X = (t) => lm + ((t - L.lo) / (L.hi - L.lo)) * pw, Y = (v) => tm + (1 - v / fmax) * ph;
      let g = "";
      const ys = niceStep(fmax, 3);
      for (let v = 0; v <= fmax + 1e-12; v += ys) {
        g += seg(lm, Y(v), lm + pw, Y(v), "var(--line-2)", { w: 1, op: 0.8 });
        g += label(lm - 6, Y(v) + 0.35 * fs(12), v.toFixed(2), { size: fs(12), anchor: "end", color: "var(--ink-3)" });
      }
      const inBand = L.tau.map((t, i) => [t, L.fJ[i]]).filter(([t]) => t > h - w && t < h + w);
      const area = [[h - w, lev(h - w).fJ], ...inBand, [h + w, lev(h + w).fJ]];
      g += `<path d="${pathOf([[X(h - w), Y(0)], ...area.map(([t, v]) => [X(t), Y(v)]), [X(h + w), Y(0)]])}Z" style="fill:var(--band-fill);stroke:none"/>`;
      g += `<path d="${pathOf(L.tau.map((t, i) => [X(t), Y(L.fJ[i])]))}" style="fill:none;stroke:var(--edge);stroke-width:1.8"/>`;
      g += seg(X(h - w), Y(0), X(h - w), tm, "var(--band)", { w: 1, dash: "3 3" }) + seg(X(h + w), Y(0), X(h + w), tm, "var(--band)", { w: 1, dash: "3 3" });
      g += seg(X(h), Y(0), X(h), tm, "var(--edge)", { w: 1, dash: "1 3" });
      tj.forEach((t, j) => { g += `<circle cx="${f1(X(t))}" cy="${f1(Y(lj[j].fJ))}" r="4" style="fill:var(--band);fill-opacity:${shade(j, NL).toFixed(2)};stroke:var(--band-ink);stroke-width:1.2"/>`; });
      g += seg(lm, Y(0), lm + pw, Y(0), "var(--ink-3)", { w: 1 });
      const tstep = (pw / (L.hi - L.lo)) * 2 < fs(12) * 2.6 ? 4 : 2;
      for (let t = Math.ceil(L.lo / tstep) * tstep; t <= L.hi; t += tstep) {
        g += seg(X(t), Y(0), X(t), Y(0) + 4, "var(--ink-3)", { w: 1 });
        g += label(X(t), Y(0) + 4 + fs(12), String(t), { size: fs(12), color: "var(--ink-3)" });
      }
      g += label(X(h) + 5, tm + fs(12), "h", { size: fs(13), italic: true, color: "var(--edge)", anchor: "start" });
      g += label(lm + pw, Y(0) + 4 + 2.15 * fs(12), "cost level τ", { size: fs(12), anchor: "end", italic: true, color: "var(--ink-3)" });
      g += label(lm + pw - 4, tm + fs(13), `${sub("f", "J", "(τ)")}`, { size: fs(13), anchor: "end", italic: true, color: "var(--ink-2)" });
      dens.querySelector("g").innerHTML = g;

      // ---------- the gain plane, origin included ----------
      const zp = scaler(plane, WP), fp = zp.fs;
      const box = [[0, 0], ...lj.map((l) => l.g).filter(Boolean), [gh[0] + dev, gh[1] + dev], [gh[0] - dev, gh[1] - dev], bmu];
      if (grid) box.push(bgrid);
      const xs = box.map((v) => v[0]), yv = box.map((v) => v[1]);
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...yv), y1 = Math.max(...yv);
      const padx = 0.1 * (x1 - x0) + 0.05, pady = 0.1 * (y1 - y0) + 0.06;
      x0 -= padx; x1 += padx; y0 -= pady; y1 += pady;
      const Sp = Math.min((WP - 16) / (x1 - x0), (HP - 16) / (y1 - y0)), ox = WP / 2 - Sp * (x0 + x1) / 2, oy = HP / 2 + Sp * (y0 + y1) / 2;
      const PX = (v) => ox + Sp * v[0], PY = (v) => oy - Sp * v[1];
      let p = `<rect x="1" y="1" width="${WP - 2}" height="${HP - 2}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
      p += seg(4, PY([0, 0]), WP - 4, PY([0, 0]), "var(--line-2)", { w: 1 }) + seg(PX([0, 0]), 4, PX([0, 0]), HP - 4, "var(--line-2)", { w: 1 });
      p += `<circle cx="${f1(PX(gh))}" cy="${f1(PY(gh))}" r="${f1(Math.max(Sp * dev, 0.6))}" style="fill:none;stroke:var(--ink-2);stroke-width:1.5;stroke-dasharray:5 4"/>`;
      if (grid) {
        p += arrow(PX([0, 0]), PY([0, 0]), PX(bgrid), PY(bgrid), "var(--turn)", { w: 1.6, head: 8, op: 0.85 });
        p += seg(PX(gh), PY(gh), PX(bgrid), PY(bgrid), "var(--turn)", { w: 2.2, dash: "4 3" });
      }
      for (let j = NL - 1; j >= 0; j--) { const v = lj[j].g; if (v) p += arrow(PX([0, 0]), PY([0, 0]), PX(v), PY(v), "var(--band)", { w: 1.4, head: 8, op: 0.2 + 0.55 * shade(j, NL) }); }
      lj.forEach((l, j) => { if (l.g) p += `<circle cx="${f1(PX(l.g))}" cy="${f1(PY(l.g))}" r="3.6" style="fill:var(--band);fill-opacity:${shade(j, NL).toFixed(2)};stroke:var(--band-ink);stroke-width:1"/>`; });
      p += `<circle cx="${f1(PX(gh))}" cy="${f1(PY(gh))}" r="5" style="fill:var(--surface);stroke:var(--edge);stroke-width:2"/>`;
      p += `<circle cx="${f1(PX(bmu))}" cy="${f1(PY(bmu))}" r="2.6" style="fill:var(--arm1)"/>`;
      if (grid) p += `<rect x="${f1(PX(bgrid) - 4.5)}" y="${f1(PY(bgrid) - 4.5)}" width="9" height="9" style="fill:var(--turn);stroke:var(--turn-ink);stroke-width:1"/>`;
      // labels: the origin, ḡ_h (beyond the tip, along the ray), the band ends, ε_B and the grid b
      const ln = norm(gh), ur = [gh[0] / ln, -gh[1] / ln], nr = [ur[1], -ur[0]]; // screen direction of the ray, and its normal (upward)
      const nUp = nr[1] < 0 ? nr : [-nr[0], -nr[1]];
      p += label(PX([0, 0]) - 5, PY([0, 0]) - 5, "0", { size: fp(12), anchor: "end", color: "var(--ink-3)" });
      // axes: the two entries of a gain-shaped matrix (the gradient's components along k₁ and k₂)
      p += label(WP - 6, PY([0, 0]) - 5, "k₁ entry", { size: fp(12), anchor: "end", color: "var(--ink-3)" });
      p += label(PX([0, 0]) + 5, 4 + fp(12), "k₂ entry", { size: fp(12), anchor: "start", color: "var(--ink-3)" });
      const far = lj[NL - 1].g || gh, near = lj[0].g || gh;
      p += label(PX(gh) + nUp[0] * fp(20), PY(gh) + nUp[1] * fp(20) + 0.35 * fp(15), sub("ḡ", "h"), { size: fp(15), italic: true, color: "var(--edge)" });
      // the band-end labels sit outside the disk, beyond its two ends along the ray, below the line of arrows
      const rD = Math.max(Sp * dev, Sp * dist(far, gh), Sp * dist(near, gh)) + 6;
      p += inside(PX(gh) + ur[0] * rD - nUp[0] * fp(4), PY(gh) + ur[1] * rD - nUp[1] * fp(4) + fp(12), "τ = h + w", WP, { size: fp(12), anchor: "start", color: "var(--band-ink)" });
      p += inside(PX(gh) - ur[0] * rD - nUp[0] * fp(4), PY(gh) - ur[1] * rD - nUp[1] * fp(4) + fp(12), "τ = h − w", WP, { size: fp(12), anchor: "end", color: "var(--band-ink)" });
      if (grid) {
        const mid = [(PX(gh) + PX(bgrid)) / 2, (PY(gh) + PY(bgrid)) / 2];
        p += label(mid[0] + fp(8), mid[1] + 0.35 * fp(14), `ε<tspan dy="0.28em" style="${SUBFS}">B</tspan>`, { size: fp(14), italic: true, color: "var(--turn-ink)", anchor: "start" });
        p += inside(PX(bgrid), PY(bgrid) + fp(18), "b on the grid", WP, { size: fp(12), color: "var(--turn-ink)" });
      }
      // the magnified window (the extent of the right panel), outlined in the plane
      const rz = Math.max(3 * dist(bmu, gh), 1e-6), zsc = (Math.min(WM, HM) / 2 - 14) / rz;
      const zx = Math.max(3, (Sp * WM) / 2 / zsc), zy = Math.max(3, (Sp * HM) / 2 / zsc);
      p += `<rect x="${f1(PX(gh) - zx)}" y="${f1(PY(gh) - zy)}" width="${f1(2 * zx)}" height="${f1(2 * zy)}" style="fill:none;stroke:var(--arm1-ink);stroke-width:1"/>`;
      plane.querySelector("g").innerHTML = p;

      // ---------- magnified around ḡ_h ----------
      const zz = scaler(zoom, WM), fz = zz.fs;
      const Sm = (Math.min(WM, HM) / 2 - 14) / rz, zcx = WM / 2, zcy = HM / 2;
      const MX = (v) => zcx + Sm * (v[0] - gh[0]), MY = (v) => zcy - Sm * (v[1] - gh[1]);
      let q = `<rect x="1" y="1" width="${WM - 2}" height="${HM - 2}" style="fill:none;stroke:var(--arm1-ink);stroke-width:1"/>`;
      q += `<clipPath id="${clipId}"><rect x="2" y="2" width="${WM - 4}" height="${HM - 4}"/></clipPath><g clip-path="url(#${clipId})">`;
      if (Sm * dev > 4) q += `<circle cx="${f1(zcx)}" cy="${f1(zcy)}" r="${f1(Sm * dev)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.5;stroke-dasharray:5 4"/>`;
      q += `<path d="${pathOf(curve.map((v) => [MX(v), MY(v)]))}" style="fill:none;stroke:var(--band-ink);stroke-width:1.6"/>`;
      lj.forEach((l, j) => { if (l.g) q += `<circle cx="${f1(MX(l.g))}" cy="${f1(MY(l.g))}" r="4" style="fill:var(--band);fill-opacity:${shade(j, NL).toFixed(2)};stroke:var(--band-ink);stroke-width:1"/>`; });
      q += `<circle cx="${f1(zcx)}" cy="${f1(zcy)}" r="6" style="fill:var(--surface);stroke:var(--edge);stroke-width:2"/>`;
      q += `<circle cx="${f1(MX(bmu))}" cy="${f1(MY(bmu))}" r="5" style="fill:var(--arm1);stroke:var(--arm1-ink);stroke-width:1"/>`;
      q += "</g>";
      // labels: ḡ_h above the ray, b below it; the direction toward lower and higher levels
      q += label(zcx + nUp[0] * fz(22), zcy + nUp[1] * fz(22) + 0.35 * fz(15), sub("ḡ", "h"), { size: fz(15), italic: true, color: "var(--edge)" });
      q += label(MX(bmu) - nUp[0] * fz(22), MY(bmu) - nUp[1] * fz(22) + 0.35 * fz(13), "b on μ", { size: fz(13), color: "var(--arm1-ink)" });
      q += label(12, HM - 12, `magnified ×${Math.round(Sm / Sp)}`, { size: fz(12), anchor: "start", color: "var(--ink-2)" });
      q += label(WM - 12, fz(14) + 4, ur[0] >= 0 ? "higher τ →" : "← higher τ", { size: fz(12), anchor: "end", color: "var(--band-ink)" });
      const barM = niceStep(2 * rz, 4), blm = Sm * barM;
      q += seg(WM - 14 - blm, HM - 16, WM - 14, HM - 16, "var(--ink-2)", { w: 2 });
      q += label(WM - 14 - blm / 2, HM - 22, String(+barM.toPrecision(2)), { size: fz(12), color: "var(--ink-2)" });
      zoom.querySelector("g").innerHTML = q;

      // ---------- readout ----------
      const lines = [];
      lines.push(`band ${T("[h-w,\\,h+w]")} = [${fmt(h - w, 3)}, ${fmt(h + w, 3)}] (${T("w\\le h/3")}); levels marked at ${tj.map((t) => fmt(t, 2)).join(", ")}`);
      lines.push(`${T("\\mu(\\mathcal B)=C(h+w)-C(h-w)")} = ${sval("muB", muB)}; ${T("\\int_{h-w}^{h+w}f_J(\\tau)\\,d\\tau")} = ${sval("intF", intF)}; ${T("\\mu(\\mathcal B)/(2w)")} = ${sval("muB2w", muB / (2 * w))} against ${T("f_J(h)")} = ${sval("fJh", d.cov.fJ)}`);
      lines.push(`${T("\\bar g_h")} = ${vval("gbar", gh)}; training on ${T("\\mu")}: ${T("b")} = ${vval("bmu", bmu, 5)}, ${T("\\|b-\\bar g_h\\|")} = ${sval("errMu", dist(bmu, gh), 3)}, below the bound ${T("\\max_\\tau\\|\\bar g_\\tau-\\bar g_h\\|")} = ${sval("dev", dev, 3)}`);
      if (st.law === "grid") {
        if (!bgrid) lines.push(`on the E1 grid the band is empty at this ${T("w")}: no training cost lies within ${T("w")} of ${T("h")}, so ${T("b")} and ${T("\\epsilon_B")} are undefined`);
        else lines.push(`training on the E1 grid: the band holds ${a.band.length} of 54 conditions, ${T("b")} = ${vval("bgrid", bgrid)}, ${T("\\epsilon_B=\\|b-\\bar g_h\\|")} = ${val("epsB", a.epsB)}`);
      }
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }
    const schedule = frame(draw);
    host.querySelector(".seg").addEventListener("click", (ev) => { const b = ev.target.closest("[data-view]"); if (b) { st.law = b.dataset.view; draw(); } });
    slider.addEventListener("input", () => { st.wRel = +slider.value; schedule(); });
    redrawOnResize(dens, draw, () => lastWidth);
    draw();
  };
})((globalThis.RL = globalThis.RL || {}));
