/* Stage 3 overlay, Part 21: the figures of the station t3-radius (Theorem stage3_radius). Every number comes from
   RL.coverage (lab/coverage.js) on the pinned examples.

   "phi-ray". One ray of E1: a plant node θ_k and a start direction x̂ (the engine's 32 × 128 quadrature law), one
     arm i and one step length s. Top: the ray coverage φ(y) = F(√(h/y)) against the bound value y, with the unit
     cost Ĵ marked, the admissible window [Ĵ/2, 3Ĵ/2] shaded, the reachable range [Ĵ − R, Ĵ + R] with
     R = s·Λᵢ(max(s, s_max)) drawn as a bar on the axis, and a Taylor polynomial at Ĵ with its remainder band on the
     window: order 1, φ(Ĵ) − ω(y − Ĵ) ± ½φ̄₂(y − Ĵ)² (the second-order bound of the theorem), or order 2,
     + ½φ″(Ĵ)(y − Ĵ)² ± ⅙φ̄₃|y − Ĵ|³ (the third-order bound). The three bound values of the step (certificate upper
     cost y⁺, true unit cost, certificate lower cost y⁻; engine intervals()) are marked on the curve. Bottom: a second
     axis in the radius r(y) = √(h/y), linear in r, with the threshold annulus [√(2/3)ς̄, √2ς̄] shaded and the reachable
     radii as a bar. Per-ray constants come from engine primitives (intervals(), phi(), radial.phiBounds(); T at s_max), so any (θ, direction)
     works, including the ray that sets s_max, which the dense admissibility check finds at an end of Θ. For s > s_max the reach uses
     the constants at s (what admissibility would need with s_max = s); the theorem says nothing there.
   "radius-race". On a log s axis, for E1 or E1c (arg "E1c" starts on E1c): the true difference
     ΔC(s) = C(K + sD̂₁) − C(K + sD̂₀), the certificate difference C̲₁ − C̄₀, the second-order bound sΔċ − s²Ξ₂ and the
     third-order bound sΔċ − s²χ₂ − s³Ξ₃ (constants at s_max, drawn solid for s ≤ s_max and dotted beyond, where the
     theorem claims nothing), with markers at s⋆ (numerical), s_max, s_cert and s_end. View "÷ s" divides every curve
     by s, so all four start at Δċ. The curves are computed once per example (certificate() on a geometric grid, then
     bisection for s_cert and s_end to 1e-13 relative, as the engine's scan() does), in chunks, and cached. Arg
     "structural" adds the bound with Δċ replaced by the rate bound of Corollary stage3_rate and its radius.
   Buttons use data-arm, data-view, data-zoom, data-ex, data-s and data-ray, never data-mode (the page switches
   Textbook/Card on any button[data-mode]). Readouts use .stage3-readout; values carry data-q/data-v for checks.
   Phone widths: a 360-unit drawing so that 13-unit labels stay at about 12 px on screen. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : "0");
  const minus = (s) => s.replace(/^-/, "−");
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  // n significant digits; scientific notation for very small or large magnitudes.
  function num(v, n = 4) {
    if (!Number.isFinite(v)) return v > 0 ? "∞" : "—";
    if (v === 0) return "0";
    const a = Math.abs(v), e = Math.floor(Math.log10(a));
    if (e < -3 || e > 4) {
      let m = v / 10 ** e, ee = e;
      if (Math.abs(+m.toFixed(n - 1)) >= 10) { m /= 10; ee += 1; }
      return `${minus(m.toFixed(n - 1))} × 10${String(ee).split("").map((c) => SUP[c]).join("")}`;
    }
    return minus(v.toFixed(Math.max(0, n - 1 - e)));
  }
  const fix = (v, d = 4) => minus((Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d));
  const sNum = (s) => (s >= 1 ? s.toFixed(3) : s >= 0.1 ? s.toFixed(4) : num(s, 3));
  const q = (key, x, txt) => `<span data-q="${key}" data-v="${x}">${txt}</span>`;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");
  function label(x, y, s, { size = 13, color = "var(--ink-2)", anchor = "start", italic = false, cls = "halo" } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="${cls}" style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  const ARM = ["var(--arm0)", "var(--arm1)"], ARM_INK = ["var(--arm0-ink)", "var(--arm1-ink)"], SUBS = ["₀", "₁"];
  const isNarrow = (host) => host.clientWidth > 0 && host.clientWidth < 520;
  function redrawOnWidth(host, redraw) {
    if (typeof ResizeObserver === "undefined") return;
    let last = isNarrow(host);
    new ResizeObserver(() => { const now = isNarrow(host); if (now !== last) { last = now; redraw(); } }).observe(host);
  }
  function setOn(host, attr, test) {
    host.querySelectorAll(`[${attr}]`).forEach((b) => { const on = test(b.getAttribute(attr)); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }

  // ---------------------------------------------------------------- shared engine data
  const DATA = {};
  function example(name) {
    if (DATA[name]) return DATA[name];
    const C = RL.coverage, { family, K } = C.examples.pinned(name);
    const cs = C.constants(family, K), a = cs.arms;
    DATA[name] = { name, C, L: C.linalg, family, K, cs, pp: cs.perPair, Dh: [a.D0hat, a.D1hat], h: family.h, sMax: cs.sMax, units: new Map(), race: null };
    return DATA[name];
  }
  // Unit-move data for (θ, arm), at any θ: P_H, P⁽¹⁾(D̂ᵢ), P⁽²⁾(D̂ᵢ), ‖G‖, ‖BD̂ᵢ‖ and the injected ‖V_{j3}‖, ‖V_{j4}‖
  // (Lemma stage3_intervals (iv)). θ need not be a quadrature node: the ray that sets s_max lies at an end of Θ.
  function unit(d, theta, i) {
    const key = `${theta}|${i}`;
    if (d.units.has(key)) return d.units.get(key);
    const iv = d.C.intervals(d.family, d.K, theta, d.Dh[i]);
    const u = { P: iv.P, P1: iv.P1, P2: iv.P2, normG: d.L.norm2(iv.G), normBD: d.L.norm2(iv.E), nV3: iv.steps.map((st) => st.normV3), nV4: iv.steps.map((st) => st.normV4) };
    if (d.units.size > 400) d.units.delete(d.units.keys().next().value);
    d.units.set(key, u);
    return u;
  }
  // T_i at a given s_max (Horner form of Σ γ^{2(H−1−j)}(‖V_{j3}‖ + s_max‖V_{j4}‖)), as the engine's tailConstant.
  function tailAt(u, S) {
    const g2 = (u.normG + S * u.normBD) ** 2;
    let acc = 0;
    for (let j = 0; j < u.nV3.length; j++) acc = acc * g2 + (u.nV3[j] + S * u.nV4[j]);
    return acc;
  }
  // Everything about one ray (plant θ, start direction at angle deg) and arm i at step s, from engine primitives:
  // intervals() for the recursion, phi() for φ and its derivatives at Ĵ, radial.phiBounds() for the exact suprema.
  function ray(d, theta, angle, i, s) {
    const t = (angle * Math.PI) / 180, x = [Math.cos(t), Math.sin(t)], qf = (M) => d.L.quadForm(M, x), u = unit(d, theta, i);
    const J = qf(u.P), a = -qf(u.P1), kk = qf(u.P2), T = tailAt(u, d.sMax), S = Math.max(s, d.sMax), TS = s > d.sMax ? tailAt(u, S) : T;
    const at = d.C.phi(d.family, J), w = -at.d1, phi2 = at.d2, pb = d.family.radial.phiBounds(J, d.h), pb2 = pb.phiBar2, pb3 = pb.phiBar3;
    const Lam = Math.abs(a) + d.sMax * Math.abs(kk) + d.sMax * d.sMax * T, LamS = Math.abs(a) + S * Math.abs(kk) + S * S * TS;
    const LSq = (Math.abs(kk) + d.sMax * T) * (2 * Math.abs(a) + d.sMax * Math.abs(kk) + d.sMax * d.sMax * T);
    const iv = d.C.intervals(d.family, d.K, theta, d.Dh[i].map((r) => r.map((v) => s * v)));
    const yU = qf(iv.U), yL = qf(iv.L), yT = qf(iv.Pnew), e = qf(iv.ZBar);
    const phi = (y) => (y > 0 ? d.family.radial.F(Math.sqrt(d.h / y)) : 1);
    const base = phi(J) + s * w * a;
    // the per-ray inequalities of the proof (Steps 5 and 6), valid for s ≤ s_max
    const lo2 = base - s * s * (w * kk + d.sMax * w * T + 0.5 * pb2 * Lam * Lam);
    const hi2 = base - s * s * (w * kk - d.sMax * w * T - 0.5 * pb2 * Lam * Lam);
    const mid3 = base + s * s * (0.5 * phi2 * a * a - w * kk), err3 = s ** 3 * (w * T + 0.5 * Math.abs(phi2) * LSq + (pb3 * Lam ** 3) / 6);
    return {
      i, s, theta, angle, J, sb: Math.sqrt(d.h / J), w, a, kk, T, TS, Lam, LamS, LSq, phi2, pb2, pb3, phi3: at.d3,
      reach: s * LamS, yU, yL, yT, e, phi, pU: phi(yU), pL: phi(yL), pT: phi(yT), pJ: phi(J), lo2, hi2, lo3: mid3 - err3, hi3: mid3 + err3, mid3,
    };
  }
  // The ray that sets s_max: the binding ray of the engine's dense admissibility check over all of Θ (W1-E round 3),
  // or, for a law checked only at its nodes, the node pair with the largest s_max·Λᵢ/(Ĵ/2).
  function bindingRay(d) {
    if (d.binding) return d.binding;
    const adm = d.cs.admissibility, lv = adm && adm.levels && adm.levels.length ? adm.levels[adm.levels.length - 1] : null;
    let b;
    if (lv && adm.sMaxDense <= adm.sMaxNodes) b = { theta: lv.binding.theta, angle: (Math.atan2(lv.binding.direction[1], lv.binding.direction[0]) * 180) / Math.PI, i: lv.binding.arm, source: "dense" };
    else { const bn = adm.bindingNodes; b = { theta: bn.theta, angle: (Math.atan2(bn.direction[1], bn.direction[0]) * 180) / Math.PI, i: bn.arm, source: "nodes" }; }
    if (b.angle < 0) b.angle += 360;
    const r = ray(d, b.theta, b.angle, b.i, d.sMax);
    b.r = (d.sMax * r.Lam) / (0.5 * r.J);
    d.binding = b;
    return b;
  }

  // ---------------------------------------------------------------- phi-ray
  demos["phi-ray"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const d = example("E1"), pp = d.pp;
    const k0 = d.cs.perNode.findIndex((n) => Math.abs(n.theta - 0.9931) < 1e-3);
    // The ray is (θ, angle). The sliders pick a quadrature node and one of the 128 directions; the button sets the ray
    // that binds admissibility, which may lie between nodes (at an end of Θ, for E1).
    const nodeTheta = (k) => d.cs.perNode[k].theta, ND = d.family.dirs.vectors.length;
    const st = { arm: 1, k: k0 >= 0 ? k0 : 10, dIdx: 0, theta: nodeTheta(k0 >= 0 ? k0 : 10), angle: 0, free: false, logS: Math.log10(d.sMax), sFix: d.sMax, view: "o1", zoom: "window" };
    const PILLS = [["0.1", 0.1], ["s⋆", d.cs.sStar], ["s_max", d.sMax], ["2·s_max", 2 * d.sMax]];
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px">
        <div class="seg" role="group" aria-label="Arm"><button type="button" data-arm="0">arm 0 (background)</button><button type="button" data-arm="1">arm 1 (targeted)</button></div>
        <div class="seg" role="group" aria-label="Taylor order"><button type="button" data-view="o1">order 1 + ½φ̄₂ band</button><button type="button" data-view="o2">order 2 + ⅙φ̄₃ band</button></div>
        <div class="seg" role="group" aria-label="Horizontal range"><button type="button" data-zoom="window">whole window</button><button type="button" data-zoom="reach">zoom to the reach</button></div></div>
      <svg class="fig" viewBox="0 0 640 400" role="img" aria-label="The coverage along one ray against the bound value y, with the unit cost, the admissible window, the reachable range of the step, a Taylor polynomial with its remainder band, and below it the radius axis with the threshold annulus"></svg>
      <label class="fig-knob"><span>s</span><input type="range" min="-2" max="0" step="0.005" data-k="logs" aria-label="Step length s, logarithmic"><output data-out="s"></output></label>
      <div class="fig-buttons" style="margin-top:2px"><span style="font:13px var(--font);color:var(--ink-3);align-self:center">s =</span>${PILLS.map(([t, s]) => `<button class="pill" type="button" data-s="${s}">${t === "s_max" ? "s<sub>max</sub>" : t === "2·s_max" ? "2·s<sub>max</sub>" : t}</button>`).join("")}<button class="pill" type="button" data-ray="binding">the ray that sets s<sub>max</sub></button></div>
      <label class="fig-knob"><span>θ</span><input type="range" min="0" max="${d.cs.perNode.length - 1}" step="1" data-k="node" aria-label="Plant node"><output data-out="node"></output></label>
      <label class="fig-knob"><span>direction</span><input type="range" min="0" max="${ND - 1}" step="1" data-k="dir" aria-label="Start direction"><output data-out="dir"></output></label>
      <div class="stage3-readout" aria-live="polite" style="line-height:1.55"></div>`;
    const svg = host.querySelector("svg"), out = host.querySelector(".stage3-readout");
    const inp = (k) => host.querySelector(`[data-k="${k}"]`);
    const sNow = () => st.sFix ?? 10 ** st.logS;

    function draw() {
      const narrow = isNarrow(host), W = narrow ? 360 : 640, Lm = narrow ? 44 : 60, Rm = W - (narrow ? 14 : 24);
      const T = 30, B = 252, RS = 338, H = 392;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const s = sNow(), i = st.arm, r = ray(d, st.theta, st.angle, i, s), J = r.J, beyond = s > d.sMax * (1 + 1e-12);
      const winLo = 0.5 * J, winHi = 1.5 * J;
      const xlo = st.zoom === "window" ? 0.32 * J : J - Math.max(1.7 * r.reach, 0.015 * J), xhi = st.zoom === "window" ? 1.68 * J : J + Math.max(1.7 * r.reach, 0.015 * J);
      const X = (y) => Lm + ((y - xlo) / (xhi - xlo)) * (Rm - Lm);
      const ord = st.view === "o2" ? 2 : 1;
      const center = (y) => (ord === 1 ? r.pJ - r.w * (y - J) : r.pJ - r.w * (y - J) + 0.5 * r.phi2 * (y - J) ** 2);
      const half = (y) => (ord === 1 ? 0.5 * r.pb2 * (y - J) ** 2 : (r.pb3 * Math.abs(y - J) ** 3) / 6);
      const N = 240, ys = Array.from({ length: N + 1 }, (_, n) => xlo + ((xhi - xlo) * n) / N);
      let vlo = Infinity, vhi = -Infinity;
      for (const y of ys) {
        const v = r.phi(y); vlo = Math.min(vlo, v); vhi = Math.max(vhi, v);
        if (y >= winLo && y <= winHi) { vlo = Math.min(vlo, center(y) - half(y)); vhi = Math.max(vhi, center(y) + half(y)); }
      }
      const pad = 0.06 * (vhi - vlo || 1);
      vlo -= pad; vhi += pad;
      const Y = (v) => B - ((v - vlo) / (vhi - vlo)) * (B - T);
      let g = "";
      // the admissible window (shaded), clipped to the plot
      const wl = Math.max(xlo, winLo), wh = Math.min(xhi, winHi);
      if (wh > wl) g += `<rect x="${f1(X(wl))}" y="${T}" width="${f1(X(wh) - X(wl))}" height="${B - T}" style="fill:color-mix(in oklab, var(--band) 11%, transparent)"/>`;
      // value ticks
      const span = vhi - vlo, stp = span > 0.2 ? 0.1 : span > 0.08 ? 0.02 : span > 0.02 ? 0.005 : span > 0.008 ? 0.002 : 0.0005;
      for (let v = Math.ceil(vlo / stp) * stp; v <= vhi; v += stp) g += `<line class="gridline" x1="${Lm}" x2="${Rm}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="tick" x="${Lm - 5}" y="${f1(Y(v) + 4)}" text-anchor="end">${fix(v, stp >= 0.1 ? 1 : stp >= 0.01 ? 2 : stp >= 0.001 ? 3 : 4)}</text>`;
      g += `<line class="axis" x1="${Lm}" x2="${Rm}" y1="${B}" y2="${B}"/><line class="axis" x1="${Lm}" x2="${Lm}" y1="${T}" y2="${B}"/>`;
      // y ticks: Ĵ/2, Ĵ, 3Ĵ/2 where visible
      // tick marks always; labels only where they do not run into one another (Ĵ first), so that a zoomed-out view
      // with a narrow window stays readable (about 6.6 units per character at 12.5 units)
      const tickLabels = [];
      for (const [y, t] of [[J, "Ĵ"], [winLo, "Ĵ/2"], [winHi, "3Ĵ/2"]]) {
        if (y < xlo || y > xhi) continue;
        const txt = `${t} = ${num(y, 4)}`, wdt = 6.6 * txt.length, cx = X(y);
        g += `<line x1="${f1(cx)}" x2="${f1(cx)}" y1="${B}" y2="${B + 5}" style="stroke:var(--ink-2)"/>`;
        if (tickLabels.some((o) => Math.abs(o.cx - cx) < (o.wdt + wdt) / 2 + 6)) continue;
        tickLabels.push({ cx, wdt });
        g += label(cx, B + 18, txt, { size: 12.5, anchor: "middle", color: "var(--ink-2)", cls: "tick" });
      }
      g += label(Rm, B + 34, "bound value y", { size: 13, anchor: "end", color: "var(--ink-2)", italic: true, cls: "" });
      // Taylor band on the window (guaranteed only there)
      const inW = ys.filter((y) => y >= winLo && y <= winHi);
      if (inW.length > 1) {
        const up = inW.map((y) => [X(y), Y(center(y) + half(y))]), dn = inW.slice().reverse().map((y) => [X(y), Y(center(y) - half(y))]);
        g += `<path d="${path(up.concat(dn))}Z" style="fill:color-mix(in oklab, var(--turn) 16%, transparent);stroke:var(--turn);stroke-width:0.8"/>`;
      }
      g += `<path d="${path(ys.map((y) => [X(y), Y(Math.min(vhi, Math.max(vlo, center(y))))]))}" style="fill:none;stroke:var(--turn);stroke-width:1.4;stroke-dasharray:6 4"/>`;
      // the ray coverage
      g += `<path d="${path(ys.map((y) => [X(y), Y(r.phi(y))]))}" style="fill:none;stroke:var(--ink);stroke-width:2.2"/>`;
      // Ĵ
      g += `<line x1="${f1(X(J))}" x2="${f1(X(J))}" y1="${T}" y2="${B}" style="stroke:var(--ink-3);stroke-width:1;stroke-dasharray:2 3"/>`;
      // reachable range on the axis
      const out1 = J - r.reach < winLo || J + r.reach > winHi, rc = out1 ? "var(--err)" : ARM[i];
      const ra = Math.max(xlo, J - r.reach), rb = Math.min(xhi, J + r.reach);
      g += `<line x1="${f1(X(ra))}" x2="${f1(X(rb))}" y1="${B - 5}" y2="${B - 5}" style="stroke:${rc};stroke-width:6;stroke-linecap:butt;opacity:0.85"/>`;
      // the step's three bound values on the curve
      for (const [y, kind] of [[r.yU, "U"], [r.yT, "T"], [r.yL, "L"]]) {
        if (y < xlo || y > xhi) continue;
        const cx = X(y), cy = Y(r.phi(y));
        g += kind === "T" ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4.2" style="fill:${ARM[i]};stroke:var(--surface);stroke-width:1.2"/>`
          : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${kind === "U" ? 6.5 : 8.5}" style="fill:none;stroke:${ARM[i]};stroke-width:1.3${kind === "L" ? ";stroke-dasharray:2 2" : ""}"/>`;
      }
      // legend
      const lx = narrow ? Rm - 202 : Rm - 236, ly = T + 4;
      g += `<rect x="${lx}" y="${ly}" width="${narrow ? 200 : 232}" height="64" rx="4" style="fill:var(--surface);opacity:0.88"/>`;
      g += `<line x1="${lx + 6}" x2="${lx + 26}" y1="${ly + 13}" y2="${ly + 13}" style="stroke:var(--ink);stroke-width:2.2"/>` + label(lx + 31, ly + 17, "φ(y) = F(√(h/y))", { size: 13, cls: "" });
      g += `<line x1="${lx + 6}" x2="${lx + 26}" y1="${ly + 32}" y2="${ly + 32}" style="stroke:var(--turn);stroke-width:7;opacity:0.35"/>` + label(lx + 31, ly + 36, ord === 1 ? (narrow ? "order 1 ± ½φ̄₂(y−Ĵ)²" : "order 1 at Ĵ ± ½φ̄₂(y − Ĵ)²") : (narrow ? "order 2 ± ⅙φ̄₃|y−Ĵ|³" : "order 2 at Ĵ ± ⅙φ̄₃|y − Ĵ|³"), { size: 13, cls: "" });
      g += `<line x1="${lx + 6}" x2="${lx + 26}" y1="${ly + 51}" y2="${ly + 51}" style="stroke:${rc};stroke-width:6;opacity:0.85"/>` + label(lx + 31, ly + 55, narrow ? "reach Ĵ ± sΛ" : `reach Ĵ ± sΛ${SUBS[i]} of this step`, { size: 13, cls: "" });
      if (st.zoom === "window") g += label(X(winLo) + 4, B - 14, narrow ? "window" : "window [Ĵ/2, 3Ĵ/2]", { size: 12.5, color: "var(--band-ink)", italic: true });
      // ---- the radius axis (linear in r): annulus and the reachable radii
      const sb = r.sb, rlo = 0.72 * sb, rhi = 1.52 * sb, Xr = (v) => Lm + ((v - rlo) / (rhi - rlo)) * (Rm - Lm);
      const aLo = Math.sqrt(2 / 3) * sb, aHi = Math.SQRT2 * sb;
      g += label(Lm, RS - 26, narrow ? "radius r(y) = √(h/y)" : "radius r(y) = √(h/y): a higher cost means a smaller radius", { size: 13, italic: true, color: "var(--ink-2)", cls: "" });
      g += `<rect x="${f1(Xr(aLo))}" y="${RS - 9}" width="${f1(Xr(aHi) - Xr(aLo))}" height="18" style="fill:color-mix(in oklab, var(--band) 16%, transparent);stroke:var(--band);stroke-width:0.8"/>`;
      g += `<line class="axis" x1="${Lm}" x2="${Rm}" y1="${RS}" y2="${RS}"/>`;
      const rTop = J - r.reach > 0 ? Math.sqrt(d.h / (J - r.reach)) : Infinity, rBot = Math.sqrt(d.h / (J + r.reach));
      const rOut = rBot < aLo - 1e-12 || rTop > aHi + 1e-12;
      g += `<line x1="${f1(Xr(Math.max(rlo, rBot)))}" x2="${f1(Xr(Math.min(rhi, rTop)))}" y1="${RS}" y2="${RS}" style="stroke:${rOut ? "var(--err)" : ARM[i]};stroke-width:7;opacity:0.85"/>`;
      // on a phone the middle label goes to a second row, so that it cannot run into the annulus ends' labels
      for (const [v, t, mid] of [[aLo, "r(3Ĵ/2)", false], [sb, "r(Ĵ)", true], [aHi, "r(Ĵ/2)", false]]) g += `<line x1="${f1(Xr(v))}" x2="${f1(Xr(v))}" y1="${RS - 12}" y2="${RS + (narrow && mid ? 30 : 12)}" style="stroke:var(--ink-2)"/>` + label(Xr(v), RS + (narrow && mid ? 44 : 27), `${t} = ${num(v, 4)}`, { size: 12.5, anchor: "middle", color: "var(--ink-2)", cls: "tick" });
      svg.innerHTML = g;

      // ---- readout
      const bnd = bindingRay(d), lines = [];
      lines.push(`Ray: plant θ = ${q("theta", r.theta, fix(r.theta, 4))} ${st.free ? "(an end of Θ, between quadrature nodes)" : `(node ${st.k + 1} of ${d.cs.perNode.length})`}, direction ${q("angle", r.angle, r.angle.toFixed(2))}°. Ĵ = ${q("J", r.J, num(r.J, 5))}, threshold radius r(Ĵ) = √(h/Ĵ) = ${q("sb", r.sb, num(r.sb, 5))}, ω = −φ′(Ĵ) = ${q("omega", r.w, num(r.w, 4))}. Arm ${i}: a${SUBS[i]} = ${q("a", r.a, num(r.a, 4))}, k${SUBS[i]} = ${q("k", r.kk, num(r.kk, 4))}, T${SUBS[i]} = ${q("T", r.T, num(r.T, 4))} (at s<sub>max</sub> = ${q("sMax", d.sMax, num(d.sMax, 4))}).`);
      lines.push(`Movement bound Λ${SUBS[i]} = |a| + s<sub>max</sub>|k| + s<sub>max</sub>²T = ${q("Lambda", r.Lam, num(r.Lam, 4))}. On this ray s<sub>max</sub>Λ${SUBS[i]}/(Ĵ/2) = ${q("ratioRay", (d.sMax * r.Lam) / (0.5 * r.J), num((d.sMax * r.Lam) / (0.5 * r.J), 3))}; the ray that sets s<sub>max</sub> (θ = ${fix(bnd.theta, 4)}, ${bnd.angle.toFixed(2)}°, arm ${bnd.i}; found by the engine's dense admissibility check over all of Θ, numerical) has ratio ${q("ratioBind", bnd.r, num(bnd.r, 4))}.`);
      lines.push(beyond
        ? `<b>s = ${q("s", s, sNum(s))} &gt; s<sub>max</sub>.</b> Admissibility with s<sub>max</sub> = s would need sΛ${SUBS[i]}(s) ≤ Ĵ/2 on <i>every</i> ray. Here sΛ${SUBS[i]}(s) = ${q("reach", r.reach, num(r.reach, 4))} against Ĵ/2 = ${num(0.5 * r.J, 4)}: ${out1 ? `here it fails: the reach leaves the window and the radius leaves the annulus.` : `this ray passes, but some other ray fails, because s<sub>max</sub> is the largest admissible radius.`} The theorem's bounds do not cover this step.`
        : `Step s = ${q("s", s, sNum(s))}: reach sΛ${SUBS[i]} = ${q("reach", r.reach, num(r.reach, 4))} ≤ Ĵ/2 = ${num(0.5 * r.J, 4)}, so every bound value lies in [${num(0.5 * r.J, 4)}, ${num(1.5 * r.J, 4)}] and every radius in the annulus [${num(Math.sqrt(2 / 3) * r.sb, 4)}, ${num(Math.SQRT2 * r.sb, 4)}].`);
      lines.push(`Curvature bounds on the window (rigorous for the Rayleigh radius): φ̄₂ = ${q("pb2", r.pb2, num(r.pb2, 4))}, φ̄₃ = ${q("pb3", r.pb3, num(r.pb3, 4))}; at Ĵ itself φ″(Ĵ) = ${q("phi2", r.phi2, num(r.phi2, 4))}.`);
      const cert = i === 1 ? r.pU : r.pL, trueV = r.pT;
      const b2 = i === 1 ? r.lo2 : r.hi2, b3 = i === 1 ? r.lo3 : r.hi3;
      let bl = `This step: y<sup>+</sup> = ${q("yU", r.yU, fix(r.yU, 5))}, true ${q("yT", r.yT, fix(r.yT, 5))}, y<sup>−</sup> = ${q("yL", r.yL, fix(r.yL, 5))} (on the curve: solid ring, filled dot, larger dashed ring). φ(y<sup>+</sup>) = ${q("pU", r.pU, fix(r.pU, 6))} ≤ φ(true) = ${q("pT", r.pT, fix(r.pT, 6))} ≤ φ(y<sup>−</sup>) = ${q("pL", r.pL, fix(r.pL, 6))}.`;
      if (!beyond) {
        const okB = i === 1 ? b2 <= cert + 1e-15 && b3 <= cert + 1e-15 : b2 >= cert - 1e-15 && b3 >= cert - 1e-15;
        bl += i === 1
          ? ` The proof's per-ray lower bounds for arm 1: second-order ${q("b2", b2, fix(b2, 6))}, third-order ${q("b3", b3, fix(b3, 6))} ≤ φ(y<sub>1</sub><sup>+</sup>)${okB ? " (hold)" : ` <b style="color:var(--err)">(fail)</b>`}.`
          : ` The proof's per-ray upper bounds for arm 0: second-order ${q("b2", b2, fix(b2, 6))}, third-order ${q("b3", b3, fix(b3, 6))} ≥ φ(y<sub>0</sub><sup>−</sup>)${okB ? " (hold)" : ` <b style="color:var(--err)">(fail)</b>`}.`;
      }
      lines.push(bl);
      out.innerHTML = lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("");
      setOn(host, "data-arm", (v) => +v === st.arm);
      setOn(host, "data-view", (v) => v === st.view);
      setOn(host, "data-zoom", (v) => v === st.zoom);
      setOn(host, "data-s", (v) => st.sFix != null && Math.abs(+v - st.sFix) < 1e-12);
      if (document.activeElement !== inp("logs")) inp("logs").value = String(Math.log10(s));
      host.querySelector('[data-out="s"]').textContent = sNum(s);
      inp("node").value = String(st.k); host.querySelector('[data-out="node"]').textContent = fix(r.theta, 3);
      inp("dir").value = String(st.dIdx); host.querySelector('[data-out="dir"]').textContent = `${r.angle.toFixed(1)}°`;
      setOn(host, "data-ray", () => st.free);
    }
    host.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      if (k === "logs") { st.logS = +e.target.value; st.sFix = null; }
      else if (k === "node") { st.k = +e.target.value; st.theta = nodeTheta(st.k); if (st.free) { st.angle = (360 * st.dIdx) / ND; st.free = false; } }
      else if (k === "dir") { st.dIdx = +e.target.value; st.angle = (360 * st.dIdx) / ND; if (st.free) { st.theta = nodeTheta(st.k); st.free = false; } }
      draw();
    });
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.arm) st.arm = +b.dataset.arm;
      else if (b.dataset.view) st.view = b.dataset.view;
      else if (b.dataset.zoom) st.zoom = b.dataset.zoom;
      else if (b.dataset.s) { st.sFix = +b.dataset.s; st.logS = Math.log10(st.sFix); }
      else if (b.dataset.ray) {
        const bnd = bindingRay(d);
        // the sliders move to the nearest node and direction; the ray itself is the binding one
        st.k = d.cs.perNode.reduce((best, n, kk) => (Math.abs(n.theta - bnd.theta) < Math.abs(d.cs.perNode[best].theta - bnd.theta) ? kk : best), 0);
        st.dIdx = Math.round((bnd.angle / 360) * ND) % ND; st.theta = bnd.theta; st.angle = bnd.angle; st.arm = bnd.i; st.free = true;
      }
      else return;
      draw();
    });
    redrawOnWidth(host, draw);
    draw();
  };

  // ---------------------------------------------------------------- radius-race
  // The true and certified differences on a geometric s grid, and the crossings s_cert and s_end (bisection to
  // 1e-13 relative, the engine scan's tolerance), computed in chunks of about 25 ms and cached per example.
  function raceJob(d, onDone, onProgress) {
    if (d.race && d.race.done) { onDone(); return; }
    if (d.race && d.race.running) { d.race.waiters.push(onDone); return; }
    const C = d.C, cs = d.cs, ref = Math.min(cs.sMax, cs.sStar), sLo = ref / 64, ratio = 1.06, cap = 100 * (d.L.normF(d.K) + 1);
    const R = (d.race = { running: true, done: false, waiters: [onDone], rows: [], sLo, sCert: null, sEnd: null, cap });
    let s = sLo, prev = null, certBr = null, endBr = null, phase = "grid", bis = null;
    const cert = (x) => C.certificate(d.family, d.K, x);
    function step() {
      const t0 = Date.now();
      while (Date.now() - t0 < 25) {
        if (phase === "grid") {
          const c = cert(s);
          R.rows.push({ s, cert: c.certDiff, tru: c.trueDiff });
          if (!certBr && c.certDiff <= 0) certBr = [prev ? prev.s : 0, s];
          if (!endBr && c.trueDiff <= 0) endBr = [prev ? prev.s : 0, s];
          prev = { s };
          if ((certBr && endBr && s > 1.35 * endBr[1]) || s > cap) { phase = "bisect"; bis = [["sCert", certBr, "certDiff"], ["sEnd", endBr, "trueDiff"]]; continue; }
          s *= ratio;
        } else if (phase === "bisect") {
          const job = bis.find((b) => b[1] && b[1][1] - b[1][0] > 1e-13 * b[1][1]);
          if (!job) {
            for (const [key, br] of bis) R[key] = br ? 0.5 * (br[0] + br[1]) : null;
            R.endBeyondCap = !endBr; R.certBeyondCap = !certBr;
            phase = "done";
            break;
          }
          const mid = 0.5 * (job[1][0] + job[1][1]);
          const v = C.certificate(d.family, d.K, mid, { want: job[2] === "certDiff" ? "cert" : "true" })[job[2]];
          if (v <= 0) job[1][1] = mid; else job[1][0] = mid;
        }
      }
      if (phase === "done") {
        if (!d.qe) d.qe = C.quadError(d.family, d.K).errors; // about 0.1 s with the dense admissibility check: once, here
        R.running = false; R.done = true;
        const ws = R.waiters; R.waiters = [];
        ws.forEach((f) => f());
      } else {
        if (onProgress) onProgress(R.rows.length);
        setTimeout(step, 0);
      }
    }
    setTimeout(step, 0);
  }

  demos["radius-race"] = function (host, arg) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const structural = arg === "structural";
    const st = { ex: arg === "E1c" ? "E1c" : "E1", view: "ratio", logS: null };
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px">
        <div class="seg" role="group" aria-label="Example"><button type="button" data-ex="E1">E1</button><button type="button" data-ex="E1c">E1c (conflict)</button></div>
        <div class="seg" role="group" aria-label="Vertical scale"><button type="button" data-view="ratio">difference ÷ s</button><button type="button" data-view="raw">difference</button></div></div>
      <svg class="fig" viewBox="0 0 640 380" role="img" aria-label="Against the step length on a log axis: the true coverage difference, the certificate difference, and the second- and third-order lower bounds, with markers for the explicit radius, the admissible radius, the end of the certificate and the end of the advantage"></svg>
      <label class="fig-knob"><span>s</span><input type="range" min="0" max="1" step="0.002" data-k="logs" aria-label="Step length s at which the readout is taken, logarithmic"><output data-out="s"></output></label>
      <p class="fig-status" style="text-align:center;font:13px var(--font);color:var(--ink-3);margin:2px 0"></p>
      <div class="stage3-readout" aria-live="polite" style="line-height:1.55"></div>`;
    const svg = host.querySelector("svg"), out = host.querySelector(".stage3-readout"), status = host.querySelector(".fig-status"), slider = host.querySelector('[data-k="logs"]');
    const sliderCache = new Map();

    function bounds(d, s) {
      const cs = d.cs, dc = cs.cdotDiff;
      return { b2: s * dc - s * s * cs.Xi2, b3: s * dc - s * s * cs.chi2 - s ** 3 * cs.Xi3, bS: structural && cs.structural.cdotDiffLow != null ? s * cs.structural.cdotDiffLow - s * s * cs.chi2 - s ** 3 * cs.Xi3 : null };
    }
    function draw() {
      const d = example(st.ex), cs = d.cs, R = d.race;
      setOn(host, "data-ex", (v) => v === st.ex);
      setOn(host, "data-view", (v) => v === st.view);
      if (!R || !R.done) {
        status.textContent = "Computing the certificate and the true difference along s (once per example)…";
        raceJob(d, draw, (n) => { status.textContent = `Computing the certificate and the true difference along s: ${n} step lengths so far…`; });
        return;
      }
      status.textContent = "";
      const narrow = isNarrow(host), W = narrow ? 360 : 640, Lm = narrow ? 50 : 66, Rm = W - (narrow ? 12 : 22), B = 300, H = 352;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const sLo = R.sLo, sHi = R.rows[R.rows.length - 1].s;
      const X = (s) => Lm + ((Math.log10(s) - Math.log10(sLo)) / (Math.log10(sHi) - Math.log10(sLo))) * (Rm - Lm);
      // Marker labels sit above the plot, in as many rows as their widths need (about 6.6 units per character), so that
      // they never overlap one another or their lines; the plot's top edge T moves down by one row per extra row.
      const mk = [["s⋆", cs.sStar, "var(--turn-ink)", "s⋆ (numerical)"], ["s_max", cs.sMax, "var(--ink-3)", "s_max"], ["s_cert", R.sCert, "var(--ink)", "s_cert"], ["s_end", R.sEnd, "var(--arm1-ink)", "s_end"]];
      if (structural && cs.structural.sStar > 0) mk.push(["s⋆(L)", cs.structural.sStar, "var(--band-ink)", narrow ? "s⋆(L)" : "s⋆(L), structural"]);
      const marks = mk.filter(([, s]) => s > 0 && Number.isFinite(s) && s >= sLo && s <= sHi).map(([key, s, col, name]) => ({ key, s, col, name: narrow ? name.replace(" (numerical)", " (num.)") : name, x: X(s) })).sort((a, b) => a.x - b.x);
      // Each marker's line rises to its own label's row. So a label must sit above every marker line that lies inside
      // its horizontal span (else that line would cut through it), and labels in one row must not overlap.
      // Side: a label goes right of its line unless that runs past the edge or spans more other lines than the left.
      const spanOf = (m, end) => (end ? [m.x - 3 - m.w, m.x - 3] : [m.x + 3, m.x + 3 + m.w]);
      const inside = (m, lo, hi) => marks.filter((o) => o !== m && Math.abs(o.x - m.x) > 0.5 && o.x > lo - 3 && o.x < hi + 3).length;
      for (const m of marks) {
        m.w = 6.6 * m.name.replace("_", "").length;
        const [rl, rh] = spanOf(m, false), [ll, lh] = spanOf(m, true);
        const rightFits = rh <= Rm + 8, leftFits = ll >= 2;
        m.end = !rightFits || (leftFits && inside(m, ll, lh) < inside(m, rl, rh));
        [m.lo, m.hi] = spanOf(m, m.end);
        m.row = 0;
      }
      let settled = false;
      for (let it = 0; it < 4 * marks.length + 4 && !settled; it++) {
        settled = true;
        for (const m of marks) {
          let r = 0;
          for (const o of marks) if (o !== m && o.x > m.lo - 3 && o.x < m.hi + 3 && Math.abs(o.x - m.x) > 0.5) r = Math.max(r, o.row + 1);
          while (marks.some((o) => o !== m && o.row === r && m.lo < o.hi + 4 && o.lo < m.hi + 4 && (o.row !== m.row || marks.indexOf(o) < marks.indexOf(m)))) r++;
          if (r !== m.row) { m.row = r; settled = false; }
        }
        if (marks.some((m) => m.row >= marks.length)) break; // a cycle: two labels span each other's lines
      }
      // fallback for a cycle: plain non-overlapping rows, and lines that stop at the plot's top edge
      const linesToLabels = settled && marks.every((m) => m.row < marks.length);
      if (!linesToLabels) {
        for (const m of marks) m.row = 0;
        for (const m of marks) { let r = 0; while (marks.some((o) => o !== m && o.row === r && marks.indexOf(o) < marks.indexOf(m) && m.lo < o.hi + 4 && o.lo < m.hi + 4)) r++; m.row = r; }
      }
      const rowsUsed = [];
      for (const m of marks) (rowsUsed[m.row] = rowsUsed[m.row] || []).push(m);
      const ROW = 19; // a label with a lowered subscript is about 17 units tall
      const T = 34 + ROW * Math.max(0, rowsUsed.length - 1);
      const ratio = st.view === "ratio", fy = (v, s) => (ratio ? v / s : v);
      const dc = cs.cdotDiff;
      let top = -Infinity;
      for (const row of R.rows) top = Math.max(top, fy(row.tru, row.s), fy(row.cert, row.s));
      top = Math.max(top, ratio ? dc : 0) * 1.12;
      const bot = ratio ? -0.8 * top : -0.7 * top;
      const Y = (v) => B - ((Math.max(bot, Math.min(top, v)) - bot) / (top - bot)) * (B - T);
      let g = "";
      // guaranteed range
      const sG = Math.min(cs.sMax, cs.sStar);
      g += `<rect x="${Lm}" y="${T}" width="${f1(X(Math.min(sG, sHi)) - Lm)}" height="${B - T}" style="fill:color-mix(in oklab, var(--arm1) 9%, transparent)"/>`;
      // axes and ticks
      for (let e = Math.ceil(Math.log10(sLo)); e <= Math.floor(Math.log10(sHi)); e++) {
        const s = 10 ** e;
        g += `<line class="gridline" x1="${f1(X(s))}" x2="${f1(X(s))}" y1="${T}" y2="${B}"/><text class="tick" x="${f1(X(s))}" y="${B + 17}" text-anchor="middle">${e >= -2 && e <= 2 ? String(+s.toPrecision(1)) : `10${String(e).split("").map((c) => SUP[c]).join("")}`}</text>`;
      }
      const span = top - bot, raw = span / 4, p10 = 10 ** Math.floor(Math.log10(raw)), m = raw / p10, stp = p10 * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10);
      for (let v = Math.ceil(bot / stp) * stp; v <= top + 1e-12; v += stp) g += `<line class="gridline" x1="${Lm}" x2="${Rm}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="tick" x="${Lm - 5}" y="${f1(Y(v) + 4)}" text-anchor="end">${Math.abs(v) < stp / 2 ? "0" : Math.abs(v) >= 1e-4 ? minus(String(+v.toPrecision(2))) : num(v, 2)}</text>`;
      g += `<line class="axis" x1="${Lm}" x2="${Rm}" y1="${f1(Y(0))}" y2="${f1(Y(0))}"/><line class="axis" x1="${Lm}" x2="${Lm}" y1="${T}" y2="${B}"/>`;
      g += label(Rm, B + 34, "step length s (log scale)", { size: 13, anchor: "end", italic: true, cls: "" });
      // on a phone the vertical axis is named by the view buttons, so that the tick labels have the room
      if (!narrow) g += `<text class="axis-name" transform="translate(14 ${(T + B) / 2}) rotate(-90)" text-anchor="middle" style="font-size:13px">${ratio ? "difference ÷ s" : "coverage difference"}</text>`;
      // curves
      const rows = R.rows;
      g += `<path d="${path(rows.map((r) => [X(r.s), Y(fy(r.tru, r.s))]))}" style="fill:none;stroke:var(--arm1);stroke-width:2.8"/>`;
      g += `<path d="${path(rows.map((r) => [X(r.s), Y(fy(r.cert, r.s))]))}" style="fill:none;stroke:var(--ink);stroke-width:1.8"/>`;
      const NS = 220, grid = Array.from({ length: NS + 1 }, (_, n) => sLo * (sHi / sLo) ** (n / NS));
      const inS = grid.filter((s) => s <= cs.sMax), outS = grid.filter((s) => s >= cs.sMax);
      inS.push(cs.sMax);
      const bcurve = (key, sty) => {
        let p = "";
        if (inS.length > 1) p += `<path d="${path(inS.map((s) => [X(s), Y(fy(bounds(d, s)[key], s))]))}" style="fill:none;${sty}"/>`;
        if (outS.length > 1) p += `<path d="${path(outS.map((s) => [X(s), Y(fy(bounds(d, s)[key], s))]))}" style="fill:none;${sty};stroke-dasharray:1.5 4;opacity:0.75"/>`;
        return p;
      };
      g += bcurve("b2", "stroke:var(--ink-3);stroke-width:1.6;stroke-dasharray:7 4");
      g += bcurve("b3", "stroke:var(--turn);stroke-width:2.2");
      if (structural && cs.structural.cdotDiffLow != null) g += bcurve("bS", "stroke:var(--band);stroke-width:1.8;stroke-dasharray:3 3");
      // markers
      for (const m of marks) {
        g += `<line class="mk-line" x1="${f1(m.x)}" x2="${f1(m.x)}" y1="${linesToLabels ? T - ROW * m.row - 2 : T}" y2="${B}" style="stroke:${m.col};stroke-width:1.3;stroke-dasharray:${m.key === "s_max" ? "1.5 3" : "5 3"}"/>`;
        // subscripts lowered but not shrunk on a phone, so that they stay at about 11 px on screen
        const subT = (t) => `<tspan dy="3" style="font-size:${narrow ? 1 : 0.9}em">${t}</tspan><tspan dy="-3"> </tspan>`;
        const txt = m.name.replace("_max", subT("max")).replace("_cert", subT("cert")).replace("_end", subT("end"));
        g += label(m.end ? m.x - 3 : m.x + 3, T - 6 - ROW * m.row, txt, { size: 12.5, color: m.col, anchor: m.end ? "end" : "start" });
      }
      // the readout step s
      if (st.logS == null) st.logS = Math.log10(Math.min(cs.sMax, cs.sStar) * 0.7);
      const lmin = Math.log10(sLo), lmax = Math.log10(sHi);
      st.logS = Math.max(lmin, Math.min(lmax, st.logS));
      const sR = 10 ** st.logS;
      g += `<line x1="${f1(X(sR))}" x2="${f1(X(sR))}" y1="${T}" y2="${B}" style="stroke:var(--ink-2);stroke-width:1"/>`;
      // legend
      const lx = narrow ? Lm + 4 : Lm + 8, ly = B - (structural ? 86 : 70);
      const items = [["true ΔC(s)", "stroke:var(--arm1);stroke-width:2.8"], ["certificate C̲₁ − C̄₀", "stroke:var(--ink);stroke-width:1.8"], [narrow ? "2nd-order bound (Ξ₂)" : "second-order bound sΔċ − s²Ξ₂", "stroke:var(--ink-3);stroke-width:1.6;stroke-dasharray:7 4"], [narrow ? "3rd-order bound (χ₂, Ξ₃)" : "third-order bound sΔċ − s²χ₂ − s³Ξ₃", "stroke:var(--turn);stroke-width:2.2"]];
      if (structural) items.push([narrow ? "structural bound" : "third-order bound with the rate bound L", "stroke:var(--band);stroke-width:1.8;stroke-dasharray:3 3"]);
      // an opaque box, so that marker lines and curves pass behind the legend rather than through its text
      g += `<g class="race-legend"><rect x="${lx}" y="${ly - 4}" width="${narrow ? 186 : 262}" height="${items.length * 16 + 4}" rx="4" style="fill:var(--surface);stroke:var(--line)"/>`;
      items.forEach(([t, sty], n) => { g += `<line x1="${lx + 5}" x2="${lx + 25}" y1="${ly + 7 + n * 16}" y2="${ly + 7 + n * 16}" style="${sty}"/>` + label(lx + 30, ly + 11 + n * 16, t, { size: 12.5, cls: "" }); });
      g += `</g>`;
      svg.innerHTML = g;
      slider.min = String(lmin); slider.max = String(lmax); slider.step = String((lmax - lmin) / 400);
      if (document.activeElement !== slider) slider.value = String(st.logS);
      host.querySelector('[data-out="s"]').textContent = sNum(sR);

      // ---- readout
      let atS = sliderCache.get(`${st.ex}|${sR}`);
      if (!atS) { atS = d.C.certificate(d.family, d.K, sR); sliderCache.set(`${st.ex}|${sR}`, atS); if (sliderCache.size > 50) sliderCache.delete(sliderCache.keys().next().value); }
      const bd = bounds(d, sR), inRange = sR <= cs.sMax * (1 + 1e-12);
      const qe = d.qe || (d.qe = d.C.quadError(d.family, d.K).errors), adm = cs.admissibility || {};
      const lines = [];
      lines.push(st.ex === "E1"
        ? `E1: one of the 17 of 1,536 searched candidates (1.1%) that meet the four main criteria, and the one with the largest s⋆/s<sub>end</sub> among them. Its ratios to s<sub>end</sub> are therefore selected, not typical.`
        : `E1c: one of the 3 of 1,536 searched candidates (0.2%) that meet all five criteria, found only after the search was amended. A chosen illustration of the conflict case ċ₀ &lt; 0 &lt; ċ₁.`);
      lines.push(`Constants at s<sub>max</sub>: Δċ = ċ₁ − ċ₀ = ${q("dc", dc, num(dc, 4))}, χ₂ = ${q("chi2", cs.chi2, num(cs.chi2, 4))}, Ξ₂ = ${q("Xi2", cs.Xi2, num(cs.Xi2, 4))}, Ξ₃ = ${q("Xi3", cs.Xi3, num(cs.Xi3, 4))}.`);
      lines.push(`Radii: s<sub>max</sub> = ${q("sMax", cs.sMax, num(cs.sMax, 4))} = min(${q("sMaxNodes", adm.sMaxNodes, num(adm.sMaxNodes, 4))} at the 32 × 128 quadrature pairs, ${q("sMaxDense", adm.sMaxDense, num(adm.sMaxDense, 4))} on a dense law including both ends of Θ; numerical, dense margin ${adm.margin != null && Math.abs(adm.margin) <= 1e-12 * cs.sMax ? "0" : num(adm.margin, 2)}). So it is admissible at every quadrature pair and on that dense law. s⋆ = ${q("sStar", cs.sStar, num(cs.sStar, 4))}, <b>numerical</b> (quadrature estimate ±${num(qe.sStar, 2)}); Δċ/Ξ₂ = ${q("sStar2", cs.sStar2, num(cs.sStar2, 4))}. Guaranteed: 0 &lt; s &lt; min(s<sub>max</sub>, s⋆) = ${q("sGuar", sG, num(sG, 4))}, where ${cs.sMax < cs.sStar ? "<b>s<sub>max</sub> binds</b>" : "s⋆ binds"}.`);
      const rc = R.sCert ? cs.sStar / R.sCert : null, rgc = R.sCert ? sG / R.sCert : null, re = R.sEnd ? cs.sStar / R.sEnd : null, rge = R.sEnd ? sG / R.sEnd : null;
      lines.push(`The certificate stops at s<sub>cert</sub> = ${q("sCert", R.sCert, num(R.sCert, 4))}; the true advantage ends at s<sub>end</sub> = ${R.sEnd ? q("sEnd", R.sEnd, num(R.sEnd, 4)) : `beyond ${num(R.cap, 3)}`}. Ratios: s⋆/s<sub>cert</sub> = ${q("rStarCert", rc, num(rc, 3))}, min(s<sub>max</sub>, s⋆)/s<sub>cert</sub> = ${q("rGuarCert", rgc, num(rgc, 3))}, s⋆/s<sub>end</sub> = ${q("rStarEnd", re, num(re, 3))}, min(s<sub>max</sub>, s⋆)/s<sub>end</sub> = ${q("rGuarEnd", rge, num(rge, 3))}.`);
      if (structural && cs.structural.cdotDiffLow != null) lines.push(`Structural: L = f<sub>J</sub>(h)‖D̂₁ − D̂₀‖(M<sub>λ</sub> − ε<sub>B</sub>) = ${q("L", cs.structural.cdotDiffLow, num(cs.structural.cdotDiffLow, 4))} ≤ Δċ, radius s⋆(L) = ${q("sStarL", cs.structural.sStar, num(cs.structural.sStar, 4))} ≤ s⋆.`);
      const ord = atS.trueDiff >= atS.certDiff - 1e-15 && atS.certDiff >= bd.b2 - 1e-15 && atS.certDiff >= bd.b3 - 1e-15;
      lines.push(`At s = ${q("s", sR, sNum(sR))}: true ΔC = ${q("trueDiff", atS.trueDiff, num(atS.trueDiff, 4))}, certificate C̲₁ − C̄₀ = ${q("certDiff", atS.certDiff, num(atS.certDiff, 4))}, second-order bound ${q("b2", bd.b2, num(bd.b2, 4))}, third-order bound ${q("b3", bd.b3, num(bd.b3, 4))}. ${inRange ? (ord ? "bound ≤ certificate ≤ true, as the theorem says." : `<b style="color:var(--err)">The order fails.</b>`) : "Here s &gt; s<sub>max</sub>: the theorem claims nothing about the bounds (dotted)."}`);
      out.innerHTML = lines.map((l) => `<p style="margin:2px 0">${l}</p>`).join("");
    }
    host.addEventListener("input", (e) => {
      if (e.target.dataset.k !== "logs") return;
      st.logS = +e.target.value;
      draw();
    });
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.ex) { if (st.ex !== b.dataset.ex) { st.ex = b.dataset.ex; st.logS = null; } }
      else if (b.dataset.view) st.view = b.dataset.view;
      else return;
      draw();
    });
    redrawOnWidth(host, draw);
    if (RL.fig && RL.fig.whenVisible && typeof IntersectionObserver !== "undefined") RL.fig.whenVisible(host, draw);
    else draw();
  };

  (RL.toolbox = RL.toolbox || {}).radius = { example, ray, tailAt, unit, bindingRay, raceJob };
})(globalThis.RL = globalThis.RL || {});
