/* Stage 3 overlay, Part 21: the figure of the station t3-edge (Theorem stage3_edge, ray form).
   "edge-sweep", on the pinned example E1. Left: the start plane of one plant θ (a slider over the 32 quadrature nodes
     of θ ~ U[0.5, 2.5]). The parent acceptable ellipse {x : xᵀP_H(K,θ)x ≤ h}, the ellipse after a step K + s·D̂ᵢ
     (toggle: background D̂₀ or targeted D̂₁), and between them the gained slivers (starts that become accepted) and the
     lost slivers (starts that become rejected). Faint circles mark radii 1, 2 and 3 of the isotropic Gaussian start.
     Right: the polar "rose" of the per-direction contribution ω·aᵢ, averaged over plants; its average over directions
     is the first-order coverage rate ċᵢ. The s slider is logarithmic; the readout shows [C(K+sD̂ᵢ) − C(K)]/s
     approaching ċᵢ as s → 0. The slivers are thin, so the drawn edge shift can be magnified (×1, ×10 default, ×100);
     the readout always uses the true step.
   Every number comes from RL.coverage (lab/coverage.js): coverage() at K and at K + sD̂ᵢ, arms() for D̂ᵢ and ċᵢ,
   constants().perPair for Ĵ, ω and aᵢ at each (θ node, direction) pair, costMatrix() for the stepped ellipse.
   The sliver masses use the engine's own 128 directions and the Rayleigh CDF, so they add up to the coverage change.
   Colors: --edge (parent boundary), --arm0/--arm1 (the stepped boundary), --good-ink/--bad-ink (gained/lost). */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const f1 = (v) => v.toFixed(1);
  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  // Significant digits for small rates (0.026420 → "0.026420").
  const sig = (v, n = 5) => {
    if (v === 0) return "0";
    const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v))));
    return fmt(v, Math.min(d, 12));
  };
  const sNum = (s) => (s >= 0.1 ? s.toFixed(3) : s >= 0.01 ? s.toFixed(4) : s.toPrecision(3));
  function label(x, y, s, { size = 14, color = "var(--ink)", anchor = "middle", italic = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  // Subscripts: 0.75 of the label, but never under --sub-min (viewBox units), which draw() sets to 11.3 px on screen.
  const sub = (main, s) => `${main}<tspan dy="4" style="font-size:max(0.75em, var(--sub-min, 0px))">${s}</tspan>`;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + "Z";

  let cached = null;
  function setup() {
    if (cached) return cached;
    const C = RL.coverage, { family, K } = C.examples.pinned("E1");
    const arms = C.arms(family, K), cs = C.constants(family, K), pp = cs.perPair;
    const nq = family.plant.nodes.length, nd = family.nd, angles = family.dirs.angles, nu = family.dirs.weights;
    // the rose: r_i(α_d) = Σ_k μ_k ω a_i at direction d (perPair.weight is μ_k ν_d)
    const rose = [new Float64Array(nd), new Float64Array(nd)];
    for (let k = 0; k < nq; k++) for (let d = 0; d < nd; d++) {
      const q = k * nd + d, wk = pp.weight[q] / nu[d];
      rose[0][d] += wk * pp.omega[q] * pp.a0[q];
      rose[1][d] += wk * pp.omega[q] * pp.a1[q];
    }
    const cdot = [arms.cdot0, arms.cdot1], roseMax = Math.max(...rose[0].map(Math.abs), ...rose[1].map(Math.abs));
    // the rate of each plant alone, ⟨ω aᵢ⟩ over directions
    const plantRate = [0, 1].map((i) => Array.from({ length: nq }, (_, k) => {
      let r = 0;
      for (let d = 0; d < nd; d++) { const q = k * nd + d; r += nu[d] * pp.omega[q] * (i ? pp.a1[q] : pp.a0[q]); }
      return r;
    }));
    cached = { C, family, K, arms, pp, nq, nd, angles, nu, rose, cdot, roseMax, plantRate, C0: C.coverage(family, K).value };
    return cached;
  }

  demos["edge-sweep"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const st = { arm: 1, logS: -1, k: 8, mag: 10 };
    const W = 360, H = 360, cx = W / 2, cy = H / 2, E = 3.1, S = (W / 2 - 16) / E;
    const T = (src) => (RL.math ? RL.math.tex(src) : src); // symbols are typeset by the page's KaTeX
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Step direction">
        <button type="button" data-arm="0">${T("\\hat D_0")} background</button><button type="button" data-arm="1">${T("\\hat D_1")} targeted</button></div>
        <div class="seg" role="group" aria-label="Edge shifts drawn at true width, or magnified 10 or 100 times">${[1, 10, 100].map((m) => `<button type="button" data-mag="${m}">${m === 1 ? "true widths" : `×${m}`}</button>`).join("")}</div></div>
      <div class="fig-pair">
        <div><svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Start plane of one plant: the acceptable ellipse before and after the step, with the gained and lost slivers between them"><g class="plane"></g></svg></div>
        <div><svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Polar rose of the per-direction contribution omega times a, averaged over plants, with its mean shown as a dashed circle"><g class="rose"></g></svg></div>
      </div>
      <label class="fig-knob"><span>s</span><input type="range" min="-3" max="0" step="0.05" data-knob="s" aria-label="Step length s, logarithmic"><output data-out="s"></output></label>
      <label class="fig-knob"><span>θ</span><input type="range" min="0" max="31" step="1" data-knob="k" aria-label="Plant shown in the start plane"><output data-out="k"></output></label>
      <div class="fig-knobs" aria-live="polite"></div>`;
    const plane = host.querySelector(".plane"), roseG = host.querySelector(".rose"), out = host.querySelector(".fig-knobs");
    const sIn = host.querySelector('[data-knob="s"]'), kIn = host.querySelector('[data-knob="k"]');
    sIn.value = String(st.logS);
    kIn.value = String(st.k);

    let lastWidth = 0;
    function draw() {
      const d = setup(), { C, family, K, arms, pp, nd, angles, nu } = d, h = family.h;
      // label scale: a 12-unit label renders at 12 px or more, whatever width the panels are drawn at
      const px = host.querySelector(".fig-pair svg").getBoundingClientRect().width;
      lastWidth = px;
      const k = px > 0 ? Math.max(1, (1.02 * W) / px) : 1, fs = (n) => n * k;
      const subMin = px > 0 ? `${Math.ceil((113 * W) / px) / 10}px` : "0px"; // subscripts ≥ 11.3 px on screen
      host.querySelectorAll(".fig-pair svg").forEach((el) => el.style.setProperty("--sub-min", subMin));
      const s = 10 ** st.logS, Dhat = st.arm ? arms.D1hat : arms.D0hat, armColor = st.arm ? "var(--arm1)" : "var(--arm0)";
      const K2 = C.stepGain(K, Dhat, s), node = family.plant.nodes[st.k], th = node.theta;
      const P1 = C.costMatrix(family, K2, th), F = family.radial.F;
      const Jhat = (P, a) => { const c = Math.cos(a), sn = Math.sin(a); return P[0][0] * c * c + 2 * P[0][1] * c * sn + P[1][1] * sn * sn; };
      const P0 = C.costMatrix(family, K, th);
      // ---- the sliver masses of this plant, on the engine's 128 directions ----
      let gained = 0, lost = 0;
      for (let j = 0; j < nd; j++) {
        const r0 = Math.sqrt(h / pp.Jhat[st.k * nd + j]), r1 = Math.sqrt(h / Jhat(P1, angles[j])), dm = nu[j] * (F(r1) - F(r0));
        if (dm > 0) gained += dm; else lost -= dm;
      }
      // ---- the start plane ----
      const X = (x) => cx + S * x, Y = (y) => cy - S * y, M = 240;
      const old = [], neu = [], sign = [];
      for (let j = 0; j <= M; j++) {
        const a = (2 * Math.PI * j) / M, r0 = Math.sqrt(h / Jhat(P0, a)), r1 = Math.sqrt(h / Jhat(P1, a));
        // the drawn new edge: its displacement magnified st.mag times (kept between the origin and the frame)
        const rd = Math.min(1.5 * E, Math.max(0.03, r0 + st.mag * (r1 - r0)));
        old.push([X(r0 * Math.cos(a)), Y(r0 * Math.sin(a))]);
        neu.push([X(rd * Math.cos(a)), Y(rd * Math.sin(a))]);
        sign.push(r1 >= r0 ? 1 : -1);
      }
      let g = "";
      g += `<line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" style="stroke:var(--line-2);stroke-width:1"/><line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" style="stroke:var(--line-2);stroke-width:1"/>`;
      for (const r of [1, 2, 3]) g += `<circle cx="${cx}" cy="${cy}" r="${f1(S * r)}" style="fill:none;stroke:var(--line-2);stroke-width:1;stroke-dasharray:2 4"/>`;
      g += label(cx + S * 2 * 0.707 + 4, cy - S * 2 * 0.707 - 4, "radius 2", { size: fs(11.5), color: "var(--ink-3)", anchor: "start", italic: false });
      // slivers: runs of one sign, each closed along the old boundary forward and the new one backward
      let j0 = 0;
      for (let j = 1; j <= M; j++) {
        if (j === M || sign[j] !== sign[j0]) {
          const pts = old.slice(j0, j + 1).concat(neu.slice(j0, j + 1).reverse());
          g += sign[j0] > 0
            ? `<path d="${path(pts)}" style="fill:var(--good-ink);fill-opacity:0.42;stroke:none"/>`
            : `<path d="${path(pts)}" style="fill:var(--bad-ink);fill-opacity:0.45;stroke:var(--bad-ink);stroke-width:0.8;stroke-dasharray:2 2"/>`;
          j0 = j;
        }
      }
      g += `<path d="${path(old)}" style="fill:none;stroke:var(--edge);stroke-width:1.8"/>`;
      g += `<path d="${path(neu)}" style="fill:none;stroke:${armColor};stroke-width:1.5;stroke-dasharray:6 3"/>`;
      g += label(10, fs(16), `plant θ = ${th.toFixed(3)}`, { size: fs(13), anchor: "start", italic: false, color: "var(--ink-2)" });
      if (st.mag > 1) {
        g += label(10, fs(32), `edge shift drawn ×${st.mag}:`, { size: fs(12), anchor: "start", italic: false, color: "var(--ink-3)" });
        g += label(10, fs(47), "shape exaggerated", { size: fs(12), anchor: "start", italic: false, color: "var(--ink-3)" });
      }
      g += label(W - 10, H - fs(8), sub("x", "1"), { size: fs(13), anchor: "end", color: "var(--ink-3)" });
      g += label(cx + 6, fs(16), sub("x", "2"), { size: fs(13), anchor: "start", color: "var(--ink-3)" });
      const lg = (row) => H - fs(10) - row * fs(17);
      g += `<rect x="10" y="${f1(lg(1) - fs(9.5))}" width="${f1(fs(12))}" height="${f1(fs(10))}" style="fill:var(--good-ink);fill-opacity:0.42"/>` + label(10 + fs(17), lg(1), "gained", { size: fs(12), anchor: "start", italic: false, color: "var(--ink-2)" });
      g += `<rect x="10" y="${f1(lg(0) - fs(9.5))}" width="${f1(fs(12))}" height="${f1(fs(10))}" style="fill:var(--bad-ink);fill-opacity:0.45;stroke:var(--bad-ink);stroke-width:0.8;stroke-dasharray:2 2"/>` + label(10 + fs(17), lg(0), "lost", { size: fs(12), anchor: "start", italic: false, color: "var(--ink-2)" });
      plane.innerHTML = g;

      // ---- the rose ----
      const R = (W / 2 - 30) / d.roseMax;
      let r = `<line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" style="stroke:var(--line-2);stroke-width:1"/><line x1="${cx}" y1="8" x2="${cx}" y2="${H - 8}" style="stroke:var(--line-2);stroke-width:1"/>`;
      const curve = (vals, style) => {
        const pts = Array.from(vals, (v, j) => [cx + R * Math.abs(v) * Math.cos(angles[j]), cy - R * Math.abs(v) * Math.sin(angles[j])]);
        return `<path d="${path(pts)}" style="${style}"/>`;
      };
      r += curve(d.rose[1 - st.arm], "fill:none;stroke:var(--ink-3);stroke-width:1;stroke-dasharray:3 3");
      r += curve(d.rose[st.arm], `fill:color-mix(in oklab, ${armColor} 14%, transparent);stroke:${armColor};stroke-width:2`);
      // negative contributions (none for E1 at K, but drawn if present): marked on top
      for (let j = 0; j < nd; j++) if (d.rose[st.arm][j] < 0) {
        const v = -d.rose[st.arm][j];
        r += `<circle cx="${f1(cx + R * v * Math.cos(angles[j]))}" cy="${f1(cy - R * v * Math.sin(angles[j]))}" r="2" style="fill:var(--bad-ink)"/>`;
      }
      const cd = d.cdot[st.arm];
      if (cd > 0) r += `<circle cx="${cx}" cy="${cy}" r="${f1(R * cd)}" style="fill:none;stroke:var(--ink);stroke-width:1.3;stroke-dasharray:5 3"/>`;
      r += label(10, fs(16), `rose of ω·a${st.arm ? "₁" : "₀"}, averaged over plants`, { size: fs(13), anchor: "start", italic: false, color: "var(--ink-2)" });
      r += label(10, H - fs(10) - fs(17), `dashed circle: its mean ċ${st.arm ? "₁" : "₀"}`, { size: fs(12), anchor: "start", italic: false, color: "var(--ink-2)" });
      r += label(10, H - fs(10), `faint: the other arm`, { size: fs(12), anchor: "start", italic: false, color: "var(--ink-3)" });
      roseG.innerHTML = r;

      // ---- readouts ----
      const C1 = C.coverage(family, K2).value, quot = (C1 - d.C0) / s, rate = d.cdot[st.arm], i = String(st.arm);
      let mean = 0;
      for (let j = 0; j < nd; j++) mean += nu[j] * d.rose[st.arm][j];
      const v = (key, x, txt) => `<span data-q="${key}" data-v="${x}">${txt}</span>`;
      host.querySelector('[data-out="s"]').textContent = sNum(s);
      host.querySelector('[data-out="k"]').textContent = th.toFixed(3);
      const step = T(`C(K+s\\hat D_${i})`), cdTex = T(`\\dot c_${i}`);
      const lines = [
        `step ${T(`K+s\\hat D_${i}`)} with ${T("s")} = ${v("s", s, sNum(s))}. Plant ${T("\\theta")} = ${th.toFixed(3)}: gained ${v("gained", gained, sig(gained, 4))}, lost ${v("lost", lost, sig(lost, 4))} of its start mass; (gained − lost)/${T("s")} = ${v("plantQuot", (gained - lost) / s, sig((gained - lost) / s))}; this plant's rate, the average of ${T(`\\omega a_${i}`)} over its directions only, = ${v("plantRate", d.plantRate[st.arm][st.k], sig(d.plantRate[st.arm][st.k]))}`,
        `all plants: ${T("C(K)")} = ${v("C0", d.C0, fmt(d.C0, 5))}, ${step} = ${v("C1", C1, fmt(C1, 5))}`,
        `${T(`[C(K+s\\hat D_${i})-C(K)]/s`)} = ${v("quot", quot, sig(quot))} → ${T(`\\dot c_${i}=f_J(h)\\langle\\bar g_h,-\\hat D_${i}\\rangle`)} = ${v("cdot", rate, sig(rate))} as ${T("s\\to0")}; ratio = quotient / ${cdTex} = ${fmt(quot / rate, 3)}`,
        `mean of the rose over the 128 directions = ${v("roseMean", mean, sig(mean))} = ${cdTex}`,
      ];
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
      host.querySelectorAll("[data-arm]").forEach((b) => { const on = +b.dataset.arm === st.arm; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      host.querySelectorAll("[data-mag]").forEach((b) => { const on = +b.dataset.mag === st.mag; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    }

    host.querySelector(".fig-buttons").addEventListener("click", (e) => {
      const b = e.target.closest("[data-arm], [data-mag]");
      if (!b) return;
      if (b.dataset.arm != null) st.arm = +b.dataset.arm; else st.mag = +b.dataset.mag;
      draw();
    });
    sIn.addEventListener("input", () => { st.logS = +sIn.value; draw(); });
    kIn.addEventListener("input", () => { st.k = +kIn.value; draw(); });
    // redraw when the drawn width changes, so the label scale stays right
    if (typeof ResizeObserver === "function") {
      const first = host.querySelector(".fig-pair svg");
      new ResizeObserver(() => { const w = first.getBoundingClientRect().width; if (w > 0 && Math.abs(w - lastWidth) > 4) draw(); }).observe(first);
    }
    draw();
  };
})((globalThis.RL = globalThis.RL || {}));
