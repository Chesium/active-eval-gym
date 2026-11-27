/* Stage 3 overlay, Part 21: the figure of the station t3-edge-parameter (Theorem stage3_edge, edge form, in the
   audit's version F4).
   "edge-parameter": one start direction x̂ of E1 (direction slider, degrees).
     Top: the (θ, ς) plane. The curve is the threshold radius ς̄_θ(x̂) = √(h/Ĵ_θ(x̂)); the shaded region under it holds
       the accepted starts. A radius slider picks one start ς·x̂ (dashed horizontal line); its crossings with the curve
       are its robustness edge Γ_x(h), the plants θ* (dots). Interior critical points of θ ↦ Ĵ_θ(x̂) are marked.
     Bottom: at each θ*, a bar of height ρ/|∂_θ J| (for E1, ρ = π(θ)·f(ς): k = 0 and the uniform direction law as the
       direction measure); bars above the scale are clipped and marked with a triangle.
     "Flat cost" shades the plants where |∂_θ Ĵ_θ(x̂)| < 10% of its largest value in this direction (display cut-off).
     Readout: the edge plants, slopes, densities and weights; this direction's edge integral (engine edge() on a
       one-direction copy of the family) against its ray-form value (engine coverage() on the same copy).
   "E1 with a flat stretch" (the station's non-example, built here): E1 with the mass θ replaced in A and B by
     m(θ) = 1.2 for θ ≤ 1.2 and 1.2 + (θ − 1.2)²/2.6 above (C¹), so ∂_θ Ĵ = 0 on [0.5, 1.2] in every direction. The
     readout then shows the edge integral missing the flat stretch's share, computed separately with a plant law on
     [0.5, 1.2] (times its mass 0.35).
   Every number comes from RL.coverage (lab/coverage.js): edgeDirection() for the curve, the pieces and the roots
   with their weights; plantData(…, true).dPtheta for ∂_θ Ĵ on the grid; edge() and coverage() for the per-direction
   comparison; costMatrix() for the default radius (the threshold radius of the plant node θ = 0.9931 in E1, the
   plant of t3-edge's worked ray; θ = 1.8 in the flat-stretch family, outside the flat stretch).
   Labels: SVG font sizes are divided by the rendered scale, so they stay at least 12 px on screen; the figure redraws
   when its width changes. Buttons use data-view (never data-mode, which the page reserves).
   Colors: --edge (threshold curve), --arm1 (accepted region tint), --band (edge plants and weights), --turn (flat
   cost, critical points), public ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});

  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const sig = (v, n = 6) => { // n significant digits
    if (v === 0) return "0";
    const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
    return fmt(v, Math.min(d, 12));
  };
  const sup = (n) => String(n).replace(/-/g, "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
  const sci = (v) => { // a small relative difference
    if (!(v > 0)) return "0";
    const ex = Math.floor(Math.log10(v)), m = v / 10 ** ex;
    return `${m.toFixed(1)} × 10${sup(ex)}`;
  };
  const f1 = (v) => v.toFixed(1);
  const quad = (P, x) => P[0][0] * x[0] * x[0] + 2 * P[0][1] * x[0] * x[1] + P[1][1] * x[1] * x[1];
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1, role = "" } = {}) {
    return `<line${role ? ` data-role="${role}"` : ""} x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function text(x, y, s, { size = 13, color = "var(--ink)", anchor = "middle", italic = false, role = "label", halo = true } = {}) {
    return `<text data-role="${role}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${halo ? ' class="halo"' : ""} style="font-size:${f1(size)}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  const sub = (main, s) => `${main}<tspan dy="0.28em" style="font-size:0.75em">${s}</tspan>`;

  // ---- the families ----
  // The flat-stretch non-example: E1 (dt = 0.25, no drag, Q = I, R = 0.1, H = 6, the same K, h and Gaussian starts)
  // with the mass θ replaced by m(θ) in A and B. A does not depend on the mass when there is no drag.
  const T0 = 1.2, S2 = 2.6;
  const mOf = (t) => (t <= T0 ? T0 : T0 + (t - T0) ** 2 / S2), dmOf = (t) => (t <= T0 ? 0 : (2 * (t - T0)) / S2);
  function flatFamily(e1, lo, hi, directions) {
    const C = RL.coverage, dt = 0.25;
    return C.family({
      name: "E1 with a flat stretch (t3-edge-parameter non-example)", n: 2, m: 1,
      A: () => [[1, dt], [0, 1]], B: (t) => [[(dt * dt) / (2 * mOf(t))], [dt / mOf(t)]],
      dA: () => [[0, 0], [0, 0]], dB: (t) => [[(-dt * dt * dmOf(t)) / (2 * mOf(t) ** 2)], [(-dt * dmOf(t)) / mOf(t) ** 2]],
      Q: e1.Q, R: e1.R, H: e1.H, h: e1.h, plant: C.plants.interval({ lo, hi, N: 32 }),
      reset: { directions: directions || C.directions.circle(128), radial: e1.radial }, train: e1.train,
    });
  }
  const FAMILIES = [
    { id: "E1", name: "E1" },
    { id: "flat", name: "E1 with a flat stretch", plateau: [0.5, T0] },
  ];
  let base = null;
  function familyOf(id) {
    const C = RL.coverage;
    if (!base) {
      const ex = C.examples.pinned("E1"), nodes = ex.family.plant.nodes.map((n) => n.theta);
      const theta0 = nodes.reduce((a, t) => (Math.abs(t - 0.9931) < Math.abs(a - 0.9931) ? t : a), nodes[0]);
      base = { E1: { family: ex.family, K: ex.K, theta0 }, cache: {} };
      base.flat = { family: flatFamily(ex.family, 0.5, 2.5), K: ex.K, theta0: 1.8 };
    }
    return base[id];
  }

  // Everything that depends only on (family, direction).
  function directionData(id, deg) {
    const key = `${id}|${deg}`;
    if (base.cache[key]) return base.cache[key];
    const C = RL.coverage, fd = familyOf(id), fam = fd.family, K = fd.K;
    const a = (deg * Math.PI) / 180, xhat = [Math.cos(a), Math.sin(a)];
    const ed = C.edgeDirection(fam, K, xhat);
    const dJ = ed.thetaGrid.map((t) => quad(C.plantData(fam, K, t, true).dPtheta, ed.direction));
    const sb = ed.sigmaBar, smin = Math.min(...sb), smax = Math.max(...sb);
    const pad = Math.max(0.25 * (smax - smin), 0.02 * smax);
    const one = C.withParams(fam, { reset: { directions: C.directions.list([ed.direction]), radial: fam.radial } });
    const edge1 = C.edge(one, K), ray1 = C.coverage(one, K);
    let plateauShare = null;
    if (id === "flat") {
      const pl = flatFamily(familyOf("E1").family, 0.5, T0, C.directions.list([ed.direction]));
      plateauShare = ((T0 - 0.5) / 2) * C.coverage(pl, K).fJ;
    }
    const r0 = Math.sqrt(fam.h / quad(C.costMatrix(fam, K, fd.theta0), ed.direction));
    // bar scale: three times the largest weight at the default radius
    const w0 = C.edgeDirection(fam, K, ed.direction, { radii: [r0] }).rays[0].roots.map((rt) => rt.weightRadial);
    const top = 3 * Math.max(...w0, 1e-9);
    const crit = ed.pieces.slice(1, -1);
    const dmax = Math.max(...dJ.map(Math.abs));
    const out = { xhat: ed.direction, ed, dJ, dmax, smin, smax, ylo: smin - pad, yhi: smax + pad, edge1, ray1, plateauShare, r0, top, crit };
    base.cache[key] = out;
    return out;
  }
  // nice ticks
  function ticks(lo, hi, n = 4) {
    const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
    const step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p, out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-12; v += step) out.push(+v.toFixed(10));
    return { list: out, digits: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
  }

  demos["edge-parameter"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const C = RL.coverage, T = (src) => (RL.math ? RL.math.tex(src) : src);
    const st = { fam: "E1", deg: 0, r: null, flatOn: false };
    // left margin wide enough for the tick labels and the rotated axis title; room under the θ ticks for the title
    const W = 440, H = 444, x0 = 74, x1 = W - 18, yT = 20, yB = 244, bT = 292, bB = 392;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px">
        <div class="seg" role="group" aria-label="Family">${FAMILIES.map((f) => `<button type="button" data-view="${f.id}" aria-pressed="false">${f.name}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="Highlight"><button type="button" data-view="flatcost" aria-pressed="false">Flat cost</button></div></div>
      <p class="stage3-readout" data-role="family-note" hidden></p>
      <svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top: the plane of plants theta and radii, with the threshold-radius curve, the accepted region under it, one start as a horizontal line and its edge plants as dots. Bottom: a bar of height rho over the absolute theta-derivative of the cost at each edge plant."><g></g></svg>
      <div class="fig-knobs">
        <label class="fig-knob"><span>direction</span><input type="range" min="0" max="179" step="1" data-k="deg" aria-label="Start direction, in degrees"><output data-o="deg"></output></label>
        <label class="fig-knob"><span>ς</span><input type="range" min="0" max="1" step="0.0001" data-k="r" aria-label="Start radius"><output data-o="r"></output></label>
      </div>
      <div class="fig-knobs" data-role="readout" aria-live="polite"></div>`;
    const svg = host.querySelector("svg"), layer = svg.querySelector("g"), out = host.querySelector('[data-role="readout"]');
    const degIn = host.querySelector('[data-k="deg"]'), rIn = host.querySelector('[data-k="r"]');
    const degOut = host.querySelector('[data-o="deg"]'), rOut = host.querySelector('[data-o="r"]'), note = host.querySelector('[data-role="family-note"]');
    degIn.value = "0";

    function setDirection(deg, keepR = false) {
      st.deg = deg;
      const dd = directionData(st.fam, deg);
      rIn.min = String(dd.ylo); rIn.max = String(dd.yhi); rIn.step = String((dd.yhi - dd.ylo) / 500);
      if (!keepR || st.r == null || st.r < dd.ylo || st.r > dd.yhi) st.r = dd.r0;
      rIn.value = String(st.r);
      draw();
    }
    function setFamily(id) {
      st.fam = id;
      familyOf(id);
      host.querySelectorAll('[data-view="E1"],[data-view="flat"]').forEach((b) => { const on = b.dataset.view === id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      note.textContent = id === "flat" ? "Built for this lesson: E1 with the mass replaced by m(θ) = 1.2 for θ ≤ 1.2 and 1.2 + (θ − 1.2)²/2.6 above, so the cost does not depend on θ on [0.5, 1.2] in any direction. The null-critical-set hypothesis fails; the other two hold." : "";
      note.hidden = id !== "flat";
      setDirection(st.deg);
    }

    let lastWidth = 0;
    function draw() {
      const fd = familyOf(st.fam), fam = fd.family, dd = directionData(st.fam, st.deg), ed = dd.ed;
      const ray = C.edgeDirection(fam, fd.K, dd.xhat, { radii: [st.r] }).rays[0];
      degOut.textContent = `${st.deg}°`;
      rOut.textContent = st.r.toFixed(4);
      const px = svg.getBoundingClientRect().width;
      lastWidth = px;
      const k = px > 0 ? Math.max(1, (12 * W) / (px * 13)) : 1, fs = (n) => n * k;
      const lo = fam.plant.lo, hi = fam.plant.hi;
      const X = (t) => x0 + ((t - lo) / (hi - lo)) * (x1 - x0);
      const Y = (s) => yB - ((Math.min(dd.yhi, Math.max(dd.ylo, s)) - dd.ylo) / (dd.yhi - dd.ylo)) * (yB - yT);
      let g = "";
      // flat-cost shading (both panels)
      if (st.flatOn) {
        // runs of grid points with |∂θĴ| below the cut-off, each drawn from midpoint to midpoint
        let start = null;
        const cut = 0.1 * dd.dmax, th = ed.thetaGrid, last = th.length - 1;
        for (let j = 0; j <= last; j++) {
          const flatHere = Math.abs(dd.dJ[j]) < cut;
          if (flatHere && start == null) start = j;
          if ((!flatHere || j === last) && start != null) {
            const end = flatHere ? j : j - 1;
            const xa = X(start > 0 ? 0.5 * (th[start - 1] + th[start]) : th[start]), xb = X(end < last ? 0.5 * (th[end] + th[end + 1]) : th[end]);
            for (const [ya, yb] of [[yT, yB], [bT, bB]]) g += `<rect data-role="flat" x="${f1(xa)}" y="${ya}" width="${f1(Math.max(1.5, xb - xa))}" height="${yb - ya}" style="fill:var(--turn);opacity:0.14"/>`;
            start = null;
          }
        }
      }
      // axes and ticks
      g += `<rect x="${x0}" y="${yT}" width="${x1 - x0}" height="${yB - yT}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
      const yt = ticks(dd.ylo, dd.yhi, 4);
      for (const v of yt.list) {
        g += seg(x0 - 4, Y(v), x0, Y(v), "var(--ink-3)", { w: 1 }) + text(x0 - 7, Y(v) + 0.35 * fs(12), v.toFixed(yt.digits), { size: fs(12), anchor: "end", color: "var(--ink-3)", role: "tick", halo: false });
      }
      for (const t of [0.5, 1, 1.5, 2, 2.5]) {
        g += seg(X(t), yB, X(t), yB + 4, "var(--ink-3)", { w: 1 }) + seg(X(t), bB, X(t), bB + 4, "var(--ink-3)", { w: 1 });
        g += text(X(t), bB + 4 + fs(12), String(t), { size: fs(12), color: "var(--ink-3)", role: "tick", halo: false });
      }
      g += text((x0 + x1) / 2, Math.min(H - 3, bB + 4 + fs(12) + fs(16)), "plant θ (mass)", { size: fs(12.5), color: "var(--ink-2)", role: "axis", halo: false });
      g += `<text data-role="axis" transform="translate(${f1(Math.max(fs(13), x0 - fs(44)))} ${f1((yT + yB) / 2)}) rotate(-90)" text-anchor="middle" style="font-size:${f1(fs(12.5))}px;fill:var(--ink-2)">radius ς</text>`;
      // accepted region and the threshold curve
      const pts = ed.thetaGrid.map((t, j) => [X(t), Y(ed.sigmaBar[j])]);
      g += `<path data-role="accepted" d="M${f1(X(lo))} ${yB}${pts.map((p) => `L${f1(p[0])} ${f1(p[1])}`).join("")}L${f1(X(hi))} ${yB}Z" style="fill:var(--arm1);opacity:0.13"/>`;
      g += `<path data-role="curve" d="${pts.map((p, j) => `${j ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("")}" style="fill:none;stroke:var(--edge);stroke-width:2.2"/>`;
      g += text(x1 - 6, yB - fs(8), "accepted", { size: fs(12.5), anchor: "end", color: "var(--arm1-ink)", role: "region" });
      g += text(x1 - 6, yT + fs(15), "rejected", { size: fs(12.5), anchor: "end", color: "var(--ink-3)", role: "region" });
      for (const c of dd.crit) g += `<path data-role="crit" d="M${f1(X(c.theta))} ${f1(Y(c.sigmaBar) - 6)}l6 6l-6 6l-6 -6Z" style="fill:var(--surface);stroke:var(--turn-ink);stroke-width:1.6"/>`;
      // the start: a horizontal line, and its edge plants
      g += seg(x0, Y(st.r), x1, Y(st.r), "var(--ink-2)", { w: 1.3, dash: "6 4", role: "start-line" });
      // its label at the right end, above the line, or below it when the line runs near the "rejected" label at the top
      const nearTop = Y(st.r) - yT < fs(34);
      g += text(x1 - 6, nearTop ? Y(st.r) + fs(16) : Y(st.r) - fs(6), `start ς = ${st.r.toFixed(4)}`, { size: fs(12.5), anchor: "end", color: "var(--ink-2)", role: "start-label" });
      // bottom panel
      g += seg(x0, bB, x1, bB, "var(--ink-3)", { w: 1 });
      g += text(x0, bT - fs(6), "weight ρ/|∂θJ| at each edge plant", { size: fs(12), anchor: "start", color: "var(--band-ink)", role: "axis", halo: false });
      const roots = ray.roots.slice().sort((p, q) => p.theta - q.theta), bh = bB - bT - fs(18);
      let lastLabel = -1e9, stagger = 0;
      for (const rt of roots) {
        const xr = X(rt.theta), w = rt.weightRadial, frac = Math.min(1, w / dd.top), clipped = w > dd.top;
        g += seg(xr, Y(st.r), xr, bB, "var(--band)", { w: 1, dash: "2 3", op: 0.7, role: "drop" });
        g += `<circle data-role="edge-point" data-theta="${rt.theta}" cx="${f1(xr)}" cy="${f1(Y(st.r))}" r="5" style="fill:var(--band);stroke:var(--surface);stroke-width:1.5"/>`;
        g += `<rect data-role="bar" data-w="${w}" x="${f1(xr - 7)}" y="${f1(bB - frac * bh)}" width="14" height="${f1(frac * bh)}" style="fill:var(--band)"/>`;
        if (clipped) g += `<path data-role="clipped" d="M${f1(xr - 7)} ${f1(bB - bh - 2)}L${f1(xr + 7)} ${f1(bB - bh - 2)}L${f1(xr)} ${f1(bB - bh - 11)}Z" style="fill:var(--band-ink)"/>`;
        stagger = xr - lastLabel < fs(52) ? stagger + 1 : 0;
        lastLabel = xr;
        const ly = bB - frac * bh - fs(5) - (clipped ? 11 : 0) - stagger * fs(14);
        g += text(xr, Math.max(bT + fs(10), ly), fmt(w, 4), { size: fs(12.5), color: "var(--band-ink)", role: "bar-label" });
      }
      if (!roots.length) g += text((x0 + x1) / 2, (bT + bB) / 2 + fs(6), st.r < dd.smin ? "no edge plants: accepted for every plant" : st.r > dd.smax ? "no edge plants: rejected for every plant" : "no edge plants found", { size: fs(12.5), color: "var(--ink-3)", role: "empty" });
      layer.innerHTML = g;
      svg.dataset.roots = String(roots.length);
      readout(fd, dd, roots);
    }

    function readout(fd, dd, roots) {
      const fam = fd.family, val = (key, x, txt) => `<span data-q="${key}" data-v="${x}">${txt}</span>`, lines = [];
      const xh = dd.xhat, deg = st.deg;
      let critTxt;
      if (st.fam === "flat") critTxt = `${T("\\partial_\\theta\\hat J=0")} on the whole stretch [0.5, 1.2], of length 0.7 > 0: the null-critical-set hypothesis fails`;
      else if (dd.crit.length) critTxt = `${T("\\partial_\\theta\\hat J=0")} only at θ = ${dd.crit.map((c) => fmt(c.theta, 4)).join(", ")} (isolated: length zero)`;
      else critTxt = `${T("\\partial_\\theta\\hat J\\ne0")} at every interior plant`;
      const Js = dd.ed.Jhat;
      lines.push(`direction ${T("\\hat x")} = (${fmt(xh[0], 3)}, ${fmt(xh[1], 3)}), ${deg}°: unit cost ${T("\\hat J_\\theta(\\hat x)")} between ${fmt(Math.min(...Js), 4)} and ${fmt(Math.max(...Js), 4)} over Θ; ${critTxt}.`);
      if (!roots.length) {
        lines.push(`start ${T("x=\\varsigma\\hat x")}, ς = ${val("r", st.r, st.r.toFixed(4))}: robustness edge empty (${st.r < dd.smin ? "below the whole curve: accepted for every plant" : st.r > dd.smax ? "above the whole curve: rejected for every plant" : "the line misses the curve"}).`);
      } else {
        const f = fam.radial.f(st.r);
        lines.push(`start ${T("x=\\varsigma\\hat x")}, ς = ${val("r", st.r, st.r.toFixed(4))}: robustness edge ${T("\\Gamma_x(h)")} = {${roots.map((rt, i) => val(`theta${i}`, rt.theta, fmt(rt.theta, 4))).join(", ")}}; ${T("\\rho")} = plant density ${roots[0].density.toFixed(2)} × ${T("f(\\varsigma)")} = ${fmt(f, 5)}, so ${T("\\rho")} = ${fmt(roots[0].density * f, 5)}.`);
        lines.push(roots.map((rt, i) => `θ* = ${fmt(rt.theta, 4)}: ${T("\\partial_\\theta J")} = ${val(`dJ${i}`, rt.dJdtheta, sig(rt.dJdtheta, 5))}, weight ${T("\\rho/|\\partial_\\theta J|")} = ${val(`w${i}`, rt.weightRadial, sig(rt.weightRadial, 5))}`).join("; ") +
          `. Sum ${val("wsum", roots.reduce((s, rt) => s + rt.weightRadial, 0), sig(roots.reduce((s, rt) => s + rt.weightRadial, 0), 5))} (this start's share of the cost density, per unit radius).`);
      }
      const e = dd.edge1, r = dd.ray1, rel = Math.abs(e.fJ - r.fJ) / r.fJ;
      if (st.fam === "flat") {
        lines.push(`this direction alone: edge integral ${val("edgeFJ", e.fJ, sig(e.fJ, 5))} against ray form ${val("rayFJ", r.fJ, sig(r.fJ, 5))}. The edge integral misses ${val("missing", r.fJ - e.fJ, sig(r.fJ - e.fJ, 5))}; the flat stretch's share, computed separately: ${val("plateau", dd.plateauShare, sig(dd.plateauShare, 5))}.`);
      } else {
        lines.push(`this direction alone: edge integral ${T("\\int d\\varsigma\\sum\\rho/|\\partial_\\theta J|")} = ${val("edgeFJ", e.fJ, sig(e.fJ, 9))}, ray form ${T("\\int\\rho\\,\\bar\\varsigma/(2h)\\,d\\theta")} = ${val("rayFJ", r.fJ, sig(r.fJ, 9))} (relative difference ${sci(rel)}); with ${T("g")}: [${e.fJgbar[0].map((v) => sig(v, 6)).join("  ")}] against [${r.fJgbar[0].map((v) => sig(v, 6)).join("  ")}].`);
      }
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }

    host.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-view]");
      if (!b) return;
      if (b.dataset.view === "flatcost") { st.flatOn = !st.flatOn; b.classList.toggle("on", st.flatOn); b.setAttribute("aria-pressed", String(st.flatOn)); draw(); }
      else setFamily(b.dataset.view);
    });
    degIn.addEventListener("input", () => setDirection(+degIn.value));
    rIn.addEventListener("input", () => { st.r = +rIn.value; draw(); });
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w > 0 && Math.abs(w - lastWidth) > 4) draw(); }).observe(svg);
    }
    setFamily("E1");
  };
})((globalThis.RL = globalThis.RL || {}));
