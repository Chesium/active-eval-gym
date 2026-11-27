/* Stage 3 overlay, Part 21: the figure of the station t3-turn (Lemma stage3_turn).
   "turn-mixer": the gain plane of one update. Each training condition's descent arrow -g_z (band conditions in the band
     color), the background step D0, the band's descent direction -b, and the mixed step D_λ = (1-λ)D0 - λb, whose tip
     slides along the segment from D0 to -b as the λ slider moves. The unit circle carries the unit directions D̂0 and
     D̂_λ and the chord between them (the turn); the dashed line is the unit turn direction e, and the thick segment on
     it, from the origin to the foot of the perpendicular dropped from the tip of -b, is the shadow ⟨-b, e⟩ e of length
     M_λ. The readout prints D0, b and D1 and checks ā1 - ā0 = M_λ‖turn‖ = (‖D1‖ + (1-λ)‖D0‖)/(2λ)·‖turn‖² live.
     A family selector switches between E1, E1c, E5 (collinear gradients: no turn) and E5 with a low threshold (the
     background step points along +b, so D_λ passes through 0 and the unit direction jumps; audit A, F5).
     Selecting E1c shows its selection disclosure (route contract, "Precise shares").
   {{turn-mixer intro}} draws the arrows only (no circle, no chord, no readout), for the station t3-arms.
   Labels keep about 11.5 px or more on screen, and subscripts 11.3 px or more: their sizes are divided by the rendered
   scale of the viewBox, and the figure redraws when its width changes.
   Every number comes from RL.coverage (lab/coverage.js): arms() at the chosen λ. E5 comes from
   RL.coverage.examples.collinear (E5; parameters below and in review/handoffs/W2-P2.md).
   Colors: --arm0 (background), --arm1 (targeted), --band, --turn (overlay tokens) and the public ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});

  // ---- numbers and drawing helpers ----
  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const vec = (a, d = 4) => `[${fmt(a[0], d)}  ${fmt(a[1], d)}]`;
  const f1 = (v) => v.toFixed(1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = (a) => Math.hypot(a[0], a[1]);
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1, cap = "butt", role = "" } = {}) {
    return `<line${role ? ` data-role="${role}"` : ""} x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w};stroke-linecap:${cap}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2.2, dash = "", head = 10, op = 1 } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.5) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.6 * L), hw = 0.42 * hl;
    const bx = x2 - ux * hl, by = y2 - uy * hl;
    return seg(x1, y1, bx, by, color, { w, dash, op }) +
      `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function label(x, y, s, { size = 15, color = "var(--ink)", anchor = "middle", italic = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${f1(size)}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  // A subscript inside an SVG label (there is no Unicode subscript λ): 0.75 of the label, but never under --sub-min
  // (viewBox units), which draw() sets to 11.3 px on screen.
  const sub = (main, s) => `${main}<tspan dy="${f1(0.28)}em" style="font-size:max(0.75em, var(--sub-min, 0px))">${s}</tspan>`;
  // "D̂ with a subscript", centered at x: the serif font places a combining circumflex badly, so the hat is drawn.
  function hatD(x, y, s, color, size = 14) {
    const x0 = x - 0.6 * size, xc = x0 + 0.44 * size, yb = y - 0.8 * size, yt = y - 0.99 * size;
    const d = `M${f1(xc - 0.21 * size)} ${f1(yb)}L${f1(xc)} ${f1(yt)}L${f1(xc + 0.21 * size)} ${f1(yb)}`;
    return `<path d="${d}" style="fill:none;stroke:var(--surface);stroke-width:4;stroke-linejoin:round"/>` +
      `<text x="${f1(x0)}" y="${f1(y)}" class="halo" style="font-size:${f1(size)}px;fill:${color};font-style:italic">${sub("D", s)}</text>` +
      `<path d="${d}" style="fill:none;stroke:${color};stroke-width:1.3;stroke-linejoin:round"/>`;
  }
  const dotMark = (x, y, color, r = 3.4) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:${color}"/>`;
  const ring = (x, y, color, r = 4.2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:var(--surface);stroke:${color};stroke-width:2"/>`;

  // ---- the families ----
  // E5: a mirror-symmetric family with collinear gradients. Three scalar plants x⁺ = θx + u₁ (θ = 0.3, 0.7, 1.1, equal
  // weight); a second input u₂ that the plant ignores (B = [1 0]) but that costs effort like the first (R = 0.1·I);
  // Q = 1, H = 3; parent gain K = [0.6; 0] (u = −Kx). The cost is even in k₂, so at k₂ = 0 every gradient lies on the
  // k₁ axis. Training grid: the three plants × the start direction +1 × the Rayleigh(1) quartile radii (as in E1),
  // uniform q_base. With h = 1.9, w = 0.5 the band mean points the same way as the background mean: no turn for any λ.
  // With h = 0.6, w = 0.15 it points the other way: D0 = γ·b with γ ≈ 1.4658, so D_λ = 0 at λ* = γ/(1+γ) ≈ 0.5945.
  // The engine's builder C.examples.collinear({h, w}) is this family (shared with t3-limits).
  const e5 = (h, w) => RL.coverage.examples.collinear({ h, w, lambda: 0.5 });
  // lambda: the weight each preset opens at (the family's own λ unless given; the jump preset opens past λ*).
  const FAMILIES = [
    { id: "E1", name: "E1", build: () => RL.coverage.examples.pinned("E1"), axes: ["ΔK₁₁", "ΔK₁₂"] },
    { id: "E1c", name: "E1c", build: () => RL.coverage.examples.pinned("E1c"), axes: ["ΔK₁₁", "ΔK₁₂"],
      note: "E1c is a chosen illustration: one of 3 of the 1,536 searched candidates (0.2%) that meet all five selection criteria, found only after the search was amended (a 25× larger scan cap)." },
    { id: "E5", name: "E5: no turn", build: () => e5(1.9, 0.5), axes: ["ΔK₁₁", "ΔK₂₁"] },
    { id: "E5j", name: "E5, low h: jump", build: () => e5(0.6, 0.15), axes: ["ΔK₁₁", "ΔK₂₁"], lambda: 0.62,
      note: "Opens at λ = 0.62, just past the jump at λ* = 0.5945; slide λ below it to see the step point the other way." },
  ];
  const built = {};
  function familyOf(id) {
    if (!built[id]) {
      const spec = FAMILIES.find((f) => f.id === id), ex = spec.build();
      built[id] = { spec, family: ex.family, K: ex.K, lambda: spec.lambda ?? ex.family.train.lambda };
    }
    return built[id];
  }
  // A gain-shaped matrix (1×2 or 2×1) as a point of the plane: its two entries in reading order.
  const flat = (M) => (M ? M.flat() : null);

  demos["turn-mixer"] = function (host, arg) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const intro = arg === "intro";
    const st = { fam: "E1", lambda: null };
    const W = 440, H = 440, PAD = 34, cx = W / 2, cy = H / 2, half = W / 2 - PAD;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Family">${FAMILIES.map((f) => `<button type="button" data-fam="${f.id}">${f.name}</button>`).join("")}</div></div>
      <p class="stage3-readout" data-role="family-note" hidden></p>
      <svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The gain plane of one update: training descent arrows, the background step D0, the band direction minus b, the mixed step D lambda${intro ? "" : ", the unit circle with the two unit directions and the turn between them, and the shadow of minus b on the unit turn direction"}"><g></g></svg>
      <label class="fig-knob"><span>λ</span><input type="range" min="0.01" max="0.99" step="0.01" aria-label="Mixture weight lambda"><output></output></label>
      <div class="fig-knobs" ${intro ? "hidden" : ""} aria-live="polite"></div>`;
    const svg = host.querySelector("svg"), layer = svg.querySelector("g"), out = host.querySelector(".fig-knobs");
    const slider = host.querySelector("input"), shown = host.querySelector("output"), note = host.querySelector('[data-role="family-note"]');

    function setFamily(id) {
      st.fam = id;
      const fd = familyOf(id);
      st.lambda = fd.lambda;
      slider.value = String(st.lambda);
      host.querySelectorAll("[data-fam]").forEach((b) => { const on = b.dataset.fam === id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      note.textContent = fd.spec.note || "";
      note.hidden = !fd.spec.note;
      draw();
    }

    let lastWidth = 0;
    function draw() {
      const fd = familyOf(st.fam), C = RL.coverage, lam = st.lambda;
      const a = C.arms(fd.family, fd.K, { lambda: lam });
      shown.textContent = lam.toFixed(2);
      // label scale: keep labels at about 11.5 px or more on screen, whatever width the viewBox is drawn at
      const px = svg.getBoundingClientRect().width;
      lastWidth = px;
      const k = px > 0 ? Math.max(1, (11.5 * W) / (px * 13)) : 1, fs = (n) => n * k; // 13 units: the smallest label
      svg.style.setProperty("--sub-min", px > 0 ? `${Math.ceil((113 * W) / px) / 10}px` : "0px"); // subscripts ≥ 11.3 px
      const D0 = flat(a.D0), mb = flat(a.b).map((v) => -v), Dl = flat(a.D1);
      const D0h = flat(a.D0hat), Dlh = flat(a.D1hat);
      // scale: the unit circle, D0 and -b must fit, with room for labels
      const E = 1.22 * Math.max(1, norm(D0), norm(mb));
      const S = half / E, X = (v) => cx + S * v[0], Y = (v) => cy - S * v[1];
      // the part of a ray from the origin that lies inside the frame [-E, E]²
      const clip = (v) => { const m = Math.max(Math.abs(v[0]), Math.abs(v[1])); return m > E ? { v: [v[0] * E / m, v[1] * E / m], cut: true } : { v, cut: false }; };
      let g = "";
      // frame and axes
      g += `<rect x="${PAD}" y="${PAD}" width="${2 * half}" height="${2 * half}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
      g += seg(PAD, cy, W - PAD, cy, "var(--line-2)", { w: 1 }) + seg(cx, PAD, cx, H - PAD, "var(--line-2)", { w: 1 });
      g += label(W - PAD - 4, cy - 0.5 * fs(13), fd.spec.axes[0], { size: fs(13), anchor: "end", color: "var(--ink-3)" });
      g += label(cx + 6, PAD + fs(13), fd.spec.axes[1], { size: fs(13), anchor: "start", color: "var(--ink-3)" });
      if (!intro) g += `<circle cx="${cx}" cy="${cy}" r="${f1(S)}" style="fill:none;stroke:var(--line-2);stroke-width:1.3"/>`;
      // training descent arrows -g_z (band ones last, on top); fainter when the labels are scaled up
      const order = a.grads.map((_, i) => i).sort((i, j) => (a.inBand[i] ? 1 : 0) - (a.inBand[j] ? 1 : 0));
      for (const i of order) {
        const v = flat(a.grads[i]).map((x) => -x), c = clip(v), band = a.inBand[i];
        const color = band ? "var(--band)" : "var(--ink-3)", op = band ? 0.9 : k > 1.15 ? 0.35 : 0.55;
        if (c.cut) g += seg(cx, cy, X(c.v), Y(c.v), color, { w: band ? 1.8 : 1.1, op, dash: "5 3" });
        else g += arrow(cx, cy, X(v), Y(v), color, { w: band ? 1.8 : 1.1, head: 7, op });
      }
      // the segment D0 → -b on which the tip of D_λ slides
      g += seg(X(D0), Y(D0), X(mb), Y(mb), "var(--ink-2)", { w: 1.2, dash: "2 4", cap: "round" });
      g += arrow(cx, cy, X(mb), Y(mb), "var(--band)", { w: 4.2, head: 13 });
      g += arrow(cx, cy, X(D0), Y(D0), "var(--arm0)", { w: 3 });
      if (Dl && norm(Dl) * S > 1) g += arrow(cx, cy, X(Dl), Y(Dl), "var(--arm1)", { w: 2.6 });
      g += ring(X(Dl), Y(Dl), "var(--arm1)", 3.4);
      // Labels are placed last, each at the first of its candidate spots (screen units) that keeps clear of the
      // labels already placed and of the marked points, so that crowded families (E1c, E5) stay legible.
      const placed = [], avoid = [[cx, cy]], gap = fs(1.75 * 14);
      // the two axis names, as boxes [left, top, right, bottom] that a label's box (about ±0.9 × ±0.6 of 14 units) must miss
      const blocked = [[W - PAD - 4 - fs(13) * 2.6, cy - 0.5 * fs(13) - fs(13), W - PAD, cy], [cx + 4, PAD, cx + 6 + fs(13) * 2.6, PAD + fs(13) * 1.3]];
      const hitsBox = (p) => blocked.some(([l, t, r, b]) => p[0] + fs(12.6) > l && p[0] - fs(12.6) < r && p[1] + fs(8.4) > t && p[1] - fs(8.4) < b);
      const want = (cands, html) => {
        const clear = (p) => placed.every((q) => Math.abs(p[0] - q[0]) > gap || Math.abs(p[1] - q[1]) > 0.85 * fs(14)) && !hitsBox(p) &&
          avoid.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > fs(10)) && p[0] > PAD && p[0] < W - PAD && p[1] > PAD && p[1] < H - PAD;
        const p = cands.find(clear) || cands[0];
        placed.push(p);
        return html(p[0], p[1]);
      };
      const around = (px0, py0, u, d0 = 17) => { // u: a unit direction on screen; spots ahead, to both sides, behind
        const d = fs(d0), n = [-u[1], u[0]];
        return [[px0 + d * u[0], py0 + d * u[1]], [px0 + d * n[0], py0 + d * n[1]], [px0 - d * n[0], py0 - d * n[1]],
          [px0 + d * (u[0] + n[0]), py0 + d * (u[1] + n[1])], [px0 + d * (u[0] - n[0]), py0 + d * (u[1] - n[1])],
          [px0 - d * u[0], py0 - d * u[1]], [px0 + 2 * d * n[0], py0 + 2 * d * n[1]], [px0 - 2 * d * n[0], py0 - 2 * d * n[1]],
          [px0 + 2 * d * u[0], py0 + 2 * d * u[1]], [px0 + 2 * d * (u[0] + n[0]), py0 + 2 * d * (u[1] + n[1])], [px0 + 2 * d * (u[0] - n[0]), py0 + 2 * d * (u[1] - n[1])]];
      };
      const scr = (v) => { const n = norm(v) || 1; return [v[0] / n, -v[1] / n]; }; // a plane direction on screen
      const base = (y) => y + 0.35 * fs(15); // a label's baseline for a center at y
      const labels = [];
      avoid.push([X(mb), Y(mb)], [X(D0), Y(D0)], [X(Dl), Y(Dl)]);
      labels.push(() => want(around(X(mb), Y(mb), scr(mb)), (x, y) => label(x, base(y), "−b", { color: "var(--band-ink)", size: fs(15) })));
      labels.push(() => want(around(X(D0), Y(D0), scr(D0)), (x, y) => label(x, base(y), sub("D", "0"), { color: "var(--arm0-ink)", size: fs(15) })));
      if (norm(Dl) * S > 12) labels.push(() => want(around(X(Dl), Y(Dl), scr(Dl), 19), (x, y) => label(x, base(y), sub("D", "λ"), { color: "var(--arm1-ink)", size: fs(15) })));
      if (!intro && D0h && Dlh) {
        const T = [Dlh[0] - D0h[0], Dlh[1] - D0h[1]], tn = norm(T);
        g += dotMark(X(D0h), Y(D0h), "var(--arm0)", 4) + dotMark(X(Dlh), Y(Dlh), "var(--arm1)", 4);
        avoid.push([X(D0h), Y(D0h)], [X(Dlh), Y(Dlh)]);
        // the unit-direction labels: just inside the circle first, then outside, then to the sides
        for (const [u, s, color] of [[D0h, "0", "var(--arm0-ink)"], [Dlh, "λ", "var(--arm1-ink)"]]) {
          const su = scr(u), px0 = X(u), py0 = Y(u);
          const cands = [[px0 - fs(17) * su[0], py0 - fs(17) * su[1]], [px0 + fs(19) * su[0], py0 + fs(19) * su[1]], ...around(px0, py0, su, 18)];
          labels.push(() => want(cands, (x, y) => hatD(x, base(y), s, color, fs(14))));
        }
        if (tn * S > 24) {
          const mid = [(D0h[0] + Dlh[0]) / 2, (D0h[1] + Dlh[1]) / 2], mn = norm(mid);
          const sT = scr(T), away = mn > 0.05 ? scr(mid) : [sT[1], -sT[0]];
          const m = [X(mid), Y(mid)], q = [X(D0h) + 0.75 * (X(Dlh) - X(D0h)), Y(D0h) + 0.75 * (Y(Dlh) - Y(D0h))];
          const cands = [[m[0] + fs(22) * away[0], m[1] + fs(22) * away[1]], [q[0] + fs(18) * away[0], q[1] + fs(18) * away[1]], [q[0] - fs(18) * away[0], q[1] - fs(18) * away[1]], [m[0] - fs(22) * away[0], m[1] - fs(22) * away[1]], [m[0] + fs(40) * away[0], m[1] + fs(40) * away[1]]];
          labels.push(() => want(cands, (x, y) => label(x, base(y), "turn", { color: "var(--turn-ink)", size: fs(14) })));
        }
        if (tn > 1e-9) {
          // the unit turn direction e, and the shadow of -b on it: the point ⟨-b, e⟩e, whose length is M_λ
          const e = [T[0] / tn, T[1] / tn], M = a.M;
          g += seg(X([-E * e[0], -E * e[1]]), Y([-E * e[0], -E * e[1]]), X([E * e[0], E * e[1]]), Y([E * e[0], E * e[1]]), "var(--turn)", { w: 1.1, dash: "6 4", op: 0.8, role: "turn-line" });
          const foot = [M * e[0], M * e[1]];
          g += seg(cx, cy, X(foot), Y(foot), "var(--turn)", { w: 7, op: 0.28, role: "shadow" });
          g += seg(X(mb), Y(mb), X(foot), Y(foot), "var(--ink-3)", { w: 1, dash: "2 3", role: "drop" });
          g += dotMark(X(foot), Y(foot), "var(--turn)", 3.2);
          const se = scr(e), mid = [X(foot) / 2 + cx / 2, Y(foot) / 2 + cy / 2];
          const at = (f, d) => [mid[0] + f * (X(foot) - cx) + fs(d) * se[1], mid[1] + f * (Y(foot) - cy) - fs(d) * se[0]];
          labels.unshift(() => want([at(0, 16), at(0, -16), at(0.3, 16), at(0.3, -16), at(-0.3, 16), at(-0.3, -16), at(0, 32), at(0, -32)],
            (x, y) => label(x, base(y), sub("M", "λ"), { color: "var(--turn-ink)", size: fs(14) })));
          g += arrow(X(D0h), Y(D0h), X(Dlh), Y(Dlh), "var(--turn)", { w: 2.8, head: 9 });
        }
      }
      for (const put of labels) g += put();
      layer.innerHTML = g;
      svg.dataset.scale = String(S); // screen units per gain unit, for the browser check
      if (!intro) readout(a, lam);
    }

    // The readout: each side of each identity is computed separately; data-v keeps the unrounded value for checks.
    function readout(a, lam) {
      const v = (key, x, d = 4) => `<span data-q="${key}" data-v="${x}">${fmt(x, d)}</span>`;
      const vv = (key, m) => `<span data-q="${key}" data-v="${flat(m).join(",")}">${vec(flat(m))}</span>`;
      const T = (src) => (RL.math ? RL.math.tex(src) : src); // symbols are typeset by the page's KaTeX
      const lines = [], tt = "\\|\\text{turn}\\|";
      lines.push(`${T("D_0")} = ${vv("D0", a.D0)}, ${T("b")} = ${vv("b", a.b)}, ${T("\\|D_0\\|")} = ${fmt(a.normD0)}, ${T("\\|b\\|")} = ${fmt(norm(flat(a.b)))}`);
      if (!a.D1hat) {
        lines.push(`λ = ${lam.toFixed(2)}: ${T("D_\\lambda=(1-\\lambda)D_0-\\lambda b")} = ${vec(flat(a.D1))} is zero, so it has no unit direction and no band rate.`);
      } else {
        const tn = a.turnNorm, coef = (a.normD1 + (1 - lam) * a.normD0) / (2 * lam);
        lines.push(`λ = ${lam.toFixed(2)}: ${T("D_1=D_\\lambda=(1-\\lambda)D_0-\\lambda b")} = ${vv("D1", a.D1)}, ${T("\\|D_1\\|")} = ${fmt(a.normD1)}`);
        lines.push(`turn ${T("\\hat D_1-\\hat D_0")} = ${vec(flat(a.turn))}: angle ${T("\\varphi")} = ${fmt(a.turnAngleDeg, 1)}°, ${T(tt)} = ${v("turnNorm", tn)} = ${T("2\\sin(\\varphi/2)")}`);
        lines.push(`band rates per unit step: ${T("\\bar a_0=-\\langle b,\\hat D_0\\rangle")} = ${v("abar0", a.abar0)}, ${T("\\bar a_1=-\\langle b,\\hat D_1\\rangle")} = ${v("abar1", a.abar1)}`);
        if (tn < 1e-12) {
          lines.push(`no turn: ${T("\\hat D_1=\\hat D_0")}, so ${T("\\bar a_1-\\bar a_0")} = ${v("abarDiff", a.abar1 - a.abar0)} and ${T("M_\\lambda")} = ${v("M", a.M)}`);
        } else {
          lines.push(`${T("\\bar a_1-\\bar a_0")} = ${v("abarDiff", a.abar1 - a.abar0)}`);
          lines.push(`${T("M_\\lambda" + tt)} = ${v("M", a.M)} × ${fmt(tn)} = ${v("MturnProd", a.M * tn)}`);
          lines.push(`${T("\\frac{\\|D_1\\|+(1-\\lambda)\\|D_0\\|}{2\\lambda}\\," + tt + "^2")} = ${fmt(coef)} × ${fmt(tn * tn)} = ${v("coefTurnSq", coef * tn * tn)}`);
          const e = flat(a.turn).map((x) => x / tn), b = flat(a.b);
          lines.push(`shadow of ${T("-b")} on the unit turn: ${T("\\langle -b,\\text{turn}/" + tt + "\\rangle")} = ${v("shadow", -dot(b, e))} = ${T("M_\\lambda")} (while ${T("\\langle b,\\text{turn}/" + tt + "\\rangle")} = ${fmt(dot(b, e))})`);
        }
      }
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }

    host.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest("[data-fam]"); if (b) setFamily(b.dataset.fam); });
    slider.addEventListener("input", () => { st.lambda = +slider.value; draw(); });
    // redraw when the drawn width changes (phone rotation, panel toggles), so the label scale stays right
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w > 0 && Math.abs(w - lastWidth) > 4) draw(); }).observe(svg);
    }
    setFamily("E1");
  };
})((globalThis.RL = globalThis.RL || {}));
