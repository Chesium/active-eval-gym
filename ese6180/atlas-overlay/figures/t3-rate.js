/* Stage 3 overlay, Part 21: the figure of the station t3-rate (Corollary stage3_rate).
   "rate-bound": the gain plane at the parent gain for E1, E1c (conflict) or E3 (two-reset reversal).
     - The band's descent direction -b and the threshold's descent direction -ḡ_h (for E3, whose fixed starts have no
       threshold density, the rejected start's descent direction -g_rej stands in for -ḡ_h; see the station).
     - The disk of radius ε_B = ‖b − ḡ_h‖ around the tip of -b: all the corollary knows about where -ḡ_h is.
     - The unit circle with D̂0, D̂1 and the turn (chord) between them; the unit turn direction n through the origin (route-contract letters:
       n is the unit turn and e = ḡ_h − b the error, as in tool-arrows' ⟨e, n⟩ ≥ −‖e‖; the code variable `e` holds n).
     - Perpendicular drops onto n from the tip of -b (foot at M_λ), from the tip of -ḡ_h (foot at ⟨-ḡ_h, n⟩, the truth)
       and from the disk's worst point -b − ε_B n (foot at M_λ − ε_B, the bound).
     - A λ slider. Readouts: ċ0, ċ1, ċ1 − ċ0, the bound f_J‖turn‖(M_λ − ε_B) and the gap, plus the conflict data.
     - For E1c, a scale under the slider marks the sufficient weight λ* of part (ii) and the weight where ċ1 changes
       sign, c/(c + ⟨ḡ_h, b⟩).
   b, ḡ_h, ε_B, f_J and D0 do not depend on λ; only D1, the turn and M_λ do.
   Every number comes from RL.coverage (lab/coverage.js): arms(family, K, {lambda}) for b, ḡ_h, ε_B, f_J, D̂_i, the
   turn, M_λ, ċ_i, the bound and the conflict threshold; the E3 stand-in g_rej is arms().grads at the start outside
   the band. Only inner products of those engine vectors are formed here.
   Labels: SVG font sizes are divided by the rendered scale of the viewBox, so they stay at least 12 px on screen
   (subscripts at least 11.3 px);
   the figure redraws when its width changes. Buttons use data-view (never data-mode, which the page reserves).
   Colors: --band (b, the disk), --edge (ḡ_h), --arm0/--arm1 (D̂0/D̂1), --turn (turn, n, feet), public ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});

  // ---- numbers ----
  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const vec = (a, d = 4) => `[${fmt(a[0], d)}  ${fmt(a[1], d)}]`;
  const sup = (n) => String(n).replace(/-/g, "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
  const small = (v) => { // a small positive or negative gap: scientific below 1e-4
    if (v === 0) return "0";
    const a = Math.abs(v);
    if (a >= 1e-4) return fmt(v, 7);
    const ex = Math.floor(Math.log10(a)), m = a / 10 ** ex;
    return `${v < 0 ? "−" : ""}${m.toFixed(1)} × 10${sup(ex)}`;
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = (a) => Math.hypot(a[0], a[1]);
  const flat = (M) => (M ? M.flat() : null);

  // ---- drawing ----
  const f1 = (v) => v.toFixed(1);
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1, cap = "butt", role = "" } = {}) {
    return `<line${role ? ` data-role="${role}"` : ""} x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w};stroke-linecap:${cap}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2.2, head = 10, op = 1, role = "" } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.5) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.6 * L), hw = 0.42 * hl;
    const bx = x2 - ux * hl, by = y2 - uy * hl;
    return `<g${role ? ` data-role="${role}"` : ""}>` + seg(x1, y1, bx, by, color, { w, op }) +
      `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}${op < 1 ? `;opacity:${op}` : ""}"/></g>`;
  }
  function label(x, y, s, { size = 15, color = "var(--ink)", anchor = "middle", italic = true, role = "label" } = {}) {
    return `<text data-role="${role}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${f1(size)}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  // Subscripts: 0.75 of the label, but never under --sub-min (viewBox units), which draw() sets to 11.3 px on screen.
  const sub = (main, s) => `${main}<tspan dy="0.28em" style="font-size:max(0.75em, var(--sub-min, 0px))">${s}</tspan>`;
  // "D̂ with a subscript": the serif font places a combining circumflex badly, so the hat is drawn.
  function hatD(x, y, s, color, size) {
    const x0 = x - 0.6 * size, xc = x0 + 0.44 * size, yb = y - 0.8 * size, yt = y - 0.99 * size;
    const d = `M${f1(xc - 0.21 * size)} ${f1(yb)}L${f1(xc)} ${f1(yt)}L${f1(xc + 0.21 * size)} ${f1(yb)}`;
    return `<path d="${d}" style="fill:none;stroke:var(--surface);stroke-width:4;stroke-linejoin:round"/>` +
      `<text data-role="label" x="${f1(x0)}" y="${f1(y)}" class="halo" style="font-size:${f1(size)}px;fill:${color};font-style:italic">${sub("D", s)}</text>` +
      `<path d="${d}" style="fill:none;stroke:${color};stroke-width:1.3;stroke-linejoin:round"/>`;
  }
  // "ḡ with a subscript": the bar is drawn for the same reason.
  function barG(x, y, s, color, size, minus = true) {
    const x0 = x - 0.62 * size, xg = x0 + (minus ? 0.62 : 0) * size;
    const d = `M${f1(xg + 0.02 * size)} ${f1(y - 0.62 * size)}L${f1(xg + 0.5 * size)} ${f1(y - 0.62 * size)}`;
    return `<path d="${d}" style="fill:none;stroke:var(--surface);stroke-width:4"/>` +
      `<text data-role="label" x="${f1(x0)}" y="${f1(y)}" class="halo" style="font-size:${f1(size)}px;fill:${color};font-style:italic">${minus ? "−" : ""}${sub("g", s)}</text>` +
      `<path d="${d}" style="fill:none;stroke:${color};stroke-width:1.3"/>`;
  }
  const dotMark = (x, y, color, r = 3.6, role = "") => `<circle${role ? ` data-role="${role}"` : ""} cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:${color}"/>`;
  const ring = (x, y, color, r = 4.2, role = "") => `<circle${role ? ` data-role="${role}"` : ""} cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:var(--surface);stroke:${color};stroke-width:2"/>`;

  // ---- the families ----
  const E1C_NOTE = "E1c is a chosen illustration: one of 3 of the 1,536 searched candidates (0.2%) that meet all five selection criteria, found only after the search was amended (a 25× larger scan cap). Its gradients are long, so the unit circle is drawn larger than the gradient scale.";
  // Notes are HTML: symbols are typeset by the page's KaTeX (T), the rest is plain text.
  const E3_NOTE = (T) => `E3 has two fixed starts, so ${T("f_J(h)=0")}: ${T("\\bar g_h")}, ${T("\\epsilon_B")} and the coverage rates are undefined (audit F2), and the corollary does not apply. The dark arrow is the rejected start's descent direction ${T("-g_{\\rm rej}")}, the only condition that can change status; the disk around ${T("-b")} has radius ${T("\\|g_{\\rm rej}-b\\|")}. The readout applies the algebra of part (i) to this stand-in.`;
  const FAMILIES = [
    { id: "E1", name: "E1", build: () => RL.coverage.examples.pinned("E1") },
    { id: "E1c", name: "E1c: conflict", build: () => RL.coverage.examples.pinned("E1c"), note: E1C_NOTE },
    { id: "E3", name: "E3: two resets", build: () => RL.coverage.examples.twoReset(), note: E3_NOTE, standIn: true },
  ];
  const built = {};
  function familyOf(id) {
    if (!built[id]) {
      const spec = FAMILIES.find((f) => f.id === id), ex = spec.build();
      built[id] = { spec, family: ex.family, K: ex.K, lambda: ex.family.train.lambda };
    }
    return built[id];
  }

  demos["rate-bound"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const C = RL.coverage, T = (src) => (RL.math ? RL.math.tex(src) : src);
    const st = { fam: "E1", lambda: 0.75 };
    const W = 440, H = 440, PAD = 30, cx = W / 2, cy = H / 2, half = W / 2 - PAD;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Example family">${FAMILIES.map((f) => `<button type="button" data-view="${f.id}" aria-pressed="false">${f.name}</button>`).join("")}</div></div>
      <p class="stage3-readout" data-role="family-note" hidden></p>
      <svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The gain plane at the parent: the band direction minus b with a disk of radius epsilon B around its tip, the threshold direction minus g-bar, the two unit directions and the turn between them, and the perpendicular feet of all three on the unit turn direction"><g></g></svg>
      <p class="stage3-readout" data-role="scale-note" hidden></p>
      <div data-role="lam" style="position:relative">
        <label class="fig-knob"><span>λ</span><input type="range" min="0.01" max="0.99" step="0.01" aria-label="Mixture weight lambda"><output></output></label>
        <svg data-role="ruler" style="display:block;overflow:visible" height="0" aria-hidden="true"></svg>
      </div>
      <div class="fig-knobs" aria-live="polite"></div>`;
    const svg = host.querySelector("svg.fig"), layer = svg.querySelector("g"), out = host.querySelector(".fig-knobs");
    const slider = host.querySelector('input[type="range"]'), shown = host.querySelector("output");
    const note = host.querySelector('[data-role="family-note"]'), scaleNote = host.querySelector('[data-role="scale-note"]');
    const lamBox = host.querySelector('[data-role="lam"]'), ruler = host.querySelector('[data-role="ruler"]');

    function setFamily(id) {
      st.fam = id;
      const fd = familyOf(id);
      st.lambda = fd.lambda;
      slider.value = String(Math.round(st.lambda * 100) / 100);
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      const nt = fd.spec.note;
      if (typeof nt === "function") note.innerHTML = nt(T); else note.textContent = nt || "";
      note.hidden = !fd.spec.note;
      draw();
    }

    // Everything the picture and the readout need, from one engine call.
    function compute() {
      const fd = familyOf(st.fam), lam = st.lambda;
      const a = C.arms(fd.family, fd.K, { lambda: lam });
      const b = flat(a.b);
      let v, eps, fJ = null;
      if (fd.spec.standIn) {
        const rej = a.inBand.indexOf(false);
        v = flat(a.grads[rej]);
        eps = norm([v[0] - b[0], v[1] - b[1]]);
      } else {
        v = flat(a.gbar);
        eps = a.epsB;
        fJ = a.fJ;
      }
      const D0h = flat(a.D0hat), D1h = flat(a.D1hat), turn = flat(a.turn), tn = a.turnNorm;
      const e = tn > 1e-12 ? [turn[0] / tn, turn[1] / tn] : null;
      return { fd, a, lam, b, v, eps, fJ, D0h, D1h, turn, tn, e, M: a.M, projV: e ? -dot(v, e) : null };
    }

    let lastWidth = 0;
    function draw() {
      const q = compute(), { fd, a, b, v, eps, D0h, D1h, tn, e, M } = q;
      shown.textContent = Math.abs(st.lambda * 100 - Math.round(st.lambda * 100)) < 1e-9 ? st.lambda.toFixed(2) : st.lambda.toFixed(3);
      const px = svg.getBoundingClientRect().width;
      lastWidth = px;
      // the smallest SVG font is 12.5 units; keep it at 12 px or more on screen
      const k = px > 0 ? Math.max(1, (12 * W) / (px * 12.5)) : 1, fs = (n) => n * k;
      svg.style.setProperty("--sub-min", px > 0 ? `${Math.ceil((113 * W) / px) / 10}px` : "0px"); // subscripts ≥ 11.3 px
      const mb = [-b[0], -b[1]], mv = [-v[0], -v[1]];
      // gradient scale: -b with its disk and -v fit; the unit circle is drawn at least 0.36·half (noted when enlarged)
      const E = 1.12 * Math.max(1, norm(mb) + eps, norm(mv)), S = half / E;
      const Ru = Math.max(S, 0.36 * half), enlarge = Ru / S;
      const X = (p) => cx + S * p[0], Y = (p) => cy - S * p[1];
      const XU = (p) => cx + Ru * p[0], YU = (p) => cy - Ru * p[1];
      let g = "";
      g += `<rect x="${PAD}" y="${PAD}" width="${2 * half}" height="${2 * half}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
      g += seg(PAD, cy, W - PAD, cy, "var(--line-2)", { w: 1 }) + seg(cx, PAD, cx, H - PAD, "var(--line-2)", { w: 1 });
      g += label(W - PAD - 4, cy - fs(6), "ΔK₁₁", { size: fs(13), anchor: "end", color: "var(--ink-3)", italic: false, role: "axis" });
      g += label(cx + 6, PAD + fs(14), "ΔK₁₂", { size: fs(13), anchor: "start", color: "var(--ink-3)", italic: false, role: "axis" });
      // the ε disk around the tip of -b
      g += `<circle data-role="disk" cx="${f1(X(mb))}" cy="${f1(Y(mb))}" r="${f1(S * eps)}" style="fill:var(--band-fill);stroke:var(--band);stroke-width:1.4;stroke-dasharray:5 4"/>`;
      // unit circle
      g += `<circle cx="${cx}" cy="${cy}" r="${f1(Ru)}" style="fill:none;stroke:var(--line-2);stroke-width:1.3"/>`;
      // placed label boxes {x, y (center), w}; the two axis names are placed first
      const placed = [{ x: W - PAD - 4 - fs(17), y: cy - fs(10), w: fs(36) }, { x: cx + 6 + fs(17), y: PAD + fs(10), w: fs(36) }], avoid = [[cx, cy]], labels = [];
      if (e) {
        // the unit turn direction through the origin, clipped to the frame (half-width E in gradient units)
        const L = E / Math.max(Math.abs(e[0]), Math.abs(e[1]));
        g += seg(X([-L * e[0], -L * e[1]]), Y([-L * e[0], -L * e[1]]), X([L * e[0], L * e[1]]), Y([L * e[0], L * e[1]]), "var(--turn)", { w: 1.1, dash: "6 4", op: 0.8, role: "turn-line" });
        // drops and feet: -b (M_λ), -v (truth), the disk's worst point (bound)
        const fb = [M * e[0], M * e[1]], fv = [q.projV * e[0], q.projV * e[1]], wpt = [mb[0] - eps * e[0], mb[1] - eps * e[1]], fw = [(M - eps) * e[0], (M - eps) * e[1]];
        g += seg(X(mb), Y(mb), X(fb), Y(fb), "var(--band-ink)", { w: 1, dash: "2 3", role: "drop-b" });
        g += seg(X(mv), Y(mv), X(fv), Y(fv), "var(--ink-2)", { w: 1, dash: "2 3", role: "drop-v" });
        g += seg(X(wpt), Y(wpt), X(fw), Y(fw), "var(--turn-ink)", { w: 1, dash: "2 3", role: "drop-worst" });
        g += ring(X(wpt), Y(wpt), "var(--turn-ink)", 3.6, "worst-point");
        g += dotMark(X(fb), Y(fb), "var(--band)", 4.2, "foot-b") + dotMark(X(fv), Y(fv), "var(--ink)", 3.8, "foot-v") + ring(X(fw), Y(fw), "var(--turn-ink)", 4.4, "foot-worst");
        avoid.push([X(fb), Y(fb)], [X(fv), Y(fv)], [X(fw), Y(fw)], [X(wpt), Y(wpt)]);
        const se = [e[0], -e[1]], nrm = [se[1], -se[0]];
        // candidate spots beside a foot: across the turn line at several distances, then a little along it
        const beside = (p, wl) => {
          const c = [];
          for (const d of [0.5 * wl + 8, 0.5 * wl + 22, 0.5 * wl + 40]) for (const s of [1, -1]) c.push([p[0] + s * d * nrm[0], p[1] + s * d * nrm[1]]);
          for (const t of [14, -14, 28, -28]) for (const s of [1, -1]) c.push([p[0] + fs(t) * se[0] + s * (0.5 * wl + 8) * nrm[0], p[1] + fs(t) * se[1] + s * (0.5 * wl + 8) * nrm[1]]);
          return c;
        };
        const close = Math.abs(q.projV - (M - eps)) * S < fs(16);
        const tag = (s, size, italic, color, wl) => ({ s, size: fs(size), italic, color, w: wl });
        const tags = [[fb, tag(sub("M", "λ"), 13, true, "var(--band-ink)", fs(20))],
          [fw, tag(close ? "bound ≈ truth" : "bound", 12.5, false, "var(--turn-ink)", fs(12.5) * 0.56 * (close ? 13 : 5))]];
        if (!close) tags.push([fv, tag("truth", 12.5, false, "var(--ink)", fs(12.5) * 0.56 * 5)]);
        for (const [p, t] of tags) labels.push(() => want(beside([X(p), Y(p)], t.w), (x, y) => label(x, base(y), t.s, { size: t.size, color: t.color, italic: t.italic, role: "foot-label" }), t.w));
        // "n" near the positive end of the unit-turn line, just inside the frame
        const ends = [0.9, 0.8, 0.7].map((f) => [f * L * e[0], f * L * e[1]]);
        labels.push(() => want(ends.flatMap((p) => [[X(p) + fs(11) * nrm[0], Y(p) + fs(11) * nrm[1]], [X(p) - fs(11) * nrm[0], Y(p) - fs(11) * nrm[1]]]),
          (x, y) => label(x, base(y), "n", { size: fs(15), color: "var(--turn-ink)", role: "n-label" }), fs(11)));
      }
      // arrows: -b, -v, unit directions and the turn
      g += arrow(cx, cy, X(mb), Y(mb), "var(--band)", { w: 4, head: 13, role: "minus-b" });
      g += arrow(cx, cy, X(mv), Y(mv), "var(--edge)", { w: 2.4, head: 11, role: "minus-v" });
      if (D0h) g += arrow(cx, cy, XU(D0h), YU(D0h), "var(--arm0)", { w: 2, head: 9, role: "D0hat" });
      if (D1h) g += arrow(cx, cy, XU(D1h), YU(D1h), "var(--arm1)", { w: 2, head: 9, role: "D1hat" });
      if (D0h && D1h && tn > 1e-9) g += arrow(XU(D0h), YU(D0h), XU(D1h), YU(D1h), "var(--turn)", { w: 2.6, head: 9, role: "turn" });
      avoid.push([X(mb), Y(mb)], [X(mv), Y(mv)]);
      if (D0h) avoid.push([XU(D0h), YU(D0h)]);
      if (D1h) avoid.push([XU(D1h), YU(D1h)]);

      // label placement: the first candidate spot that keeps clear of placed labels and marked points
      // A label of width wl (viewBox units) goes to the first candidate center whose box clears the placed boxes,
      // the marked points and the frame; if none does, to the candidate with the least overlap.
      function want(cands, html, wl = fs(22)) {
        const hh = fs(15);
        const cost = (p) => {
          let c = 0;
          for (const r of placed) {
            const ox = (wl + r.w) / 2 + fs(3) - Math.abs(p[0] - r.x), oy = hh + fs(1) - Math.abs(p[1] - r.y);
            if (ox > 0 && oy > 0) c += ox * oy;
          }
          for (const r of avoid) {
            const dx = Math.max(0, Math.abs(p[0] - r[0]) - wl / 2), dy = Math.max(0, Math.abs(p[1] - r[1]) - hh / 2);
            if (Math.hypot(dx, dy) < fs(5)) c += 50;
          }
          if (p[0] - wl / 2 < PAD + 2 || p[0] + wl / 2 > W - PAD - 2 || p[1] - hh / 2 < PAD + 2 || p[1] + hh / 2 > H - PAD - 2) c += 1e4;
          return c;
        };
        let best = cands[0], bc = Infinity;
        for (const p of cands) { const c = cost(p); if (c < bc) { bc = c; best = p; } if (c === 0) break; }
        placed.push({ x: best[0], y: best[1], w: wl });
        return html(best[0], best[1]);
      }
      function base(y) { return y + 0.35 * fs(14); }
      const around = (x0, y0, u, d0 = 18) => {
        const d = fs(d0), n = [-u[1], u[0]];
        return [[x0 + d * u[0], y0 + d * u[1]], [x0 + d * n[0], y0 + d * n[1]], [x0 - d * n[0], y0 - d * n[1]], [x0 + d * (u[0] + n[0]), y0 + d * (u[1] + n[1])],
          [x0 + d * (u[0] - n[0]), y0 + d * (u[1] - n[1])], [x0 - d * u[0], y0 - d * u[1]], [x0 + 2 * d * u[0], y0 + 2 * d * u[1]], [x0 + 2 * d * n[0], y0 + 2 * d * n[1]], [x0 - 2 * d * n[0], y0 - 2 * d * n[1]]];
      };
      const scr = (p) => { const n = norm(p) || 1; return [p[0] / n, -p[1] / n]; };
      labels.unshift(() => want(around(X(mb), Y(mb), scr(mb), 20), (x, y) => label(x, base(y), "−b", { size: fs(15), color: "var(--band-ink)" }), fs(21)));
      labels.unshift(() => want(around(X(mv), Y(mv), scr(mv), fd.spec.standIn ? 26 : 22), (x, y) => (fd.spec.standIn
        ? label(x, base(y), `−${sub("g", "rej")}`, { size: fs(15), color: "var(--ink)" })
        : barG(x, base(y), "h", "var(--ink)", fs(15))), fd.spec.standIn ? fs(34) : fs(26)));
      // ε label: inside the disk, on the side away from the origin
      {
        const out0 = scr(mb), r = S * eps, c0 = [X(mb), Y(mb)];
        const cands = [[c0[0] + 0.55 * r * out0[0], c0[1] + 0.55 * r * out0[1]], [c0[0] - 0.55 * r * out0[1], c0[1] + 0.55 * r * out0[0]], [c0[0] + 0.55 * r * out0[1], c0[1] - 0.55 * r * out0[0]], [c0[0] + 1.15 * r * out0[0], c0[1] + 1.15 * r * out0[1]]];
        labels.push(() => want(cands, (x, y) => label(x, base(y), fd.spec.standIn ? "‖g<tspan dy=\"0.28em\" style=\"font-size:max(0.75em, var(--sub-min, 0px))\">rej</tspan><tspan dy=\"-0.28em\">−b‖</tspan>" : sub("ε", "B"), { size: fs(14), color: "var(--band-ink)", role: "eps-label" }), fd.spec.standIn ? fs(52) : fs(19)));
      }
      if (D0h) labels.push(() => want([...around(XU(D0h), YU(D0h), scr(D0h), 18)], (x, y) => hatD(x, base(y), "0", "var(--arm0-ink)", fs(14)), fs(20)));
      if (D1h) labels.push(() => want([...around(XU(D1h), YU(D1h), scr(D1h), 18)], (x, y) => hatD(x, base(y), "1", "var(--arm1-ink)", fs(14)), fs(20)));
      if (D0h && D1h && tn * Ru > 22) {
        const mid = [(XU(D0h) + XU(D1h)) / 2, (YU(D0h) + YU(D1h)) / 2], m = [(D0h[0] + D1h[0]) / 2, (D0h[1] + D1h[1]) / 2];
        const away = norm(m) > 0.05 ? scr(m) : [0, -1];
        labels.push(() => want([[mid[0] + fs(20) * away[0], mid[1] + fs(20) * away[1]], [mid[0] - fs(20) * away[0], mid[1] - fs(20) * away[1]], [mid[0] + fs(36) * away[0], mid[1] + fs(36) * away[1]]],
          (x, y) => label(x, base(y), "turn", { size: fs(13.5), color: "var(--turn-ink)", italic: false }), fs(31)));
      }
      for (const put of labels) g += put();
      layer.innerHTML = g;
      svg.dataset.scale = String(S);
      svg.dataset.unitScale = String(Ru);
      scaleNote.textContent = enlarge > 1.01 ? `The unit circle, the two unit directions and the turn are drawn ${enlarge.toFixed(1)}× larger than the gradient scale, so that the turn stays visible.` : "";
      scaleNote.hidden = !(enlarge > 1.01);
      readout(q);
      drawRuler(q);
    }

    // The readout: every printed number is an engine value or an inner product of engine vectors; data-v keeps it unrounded.
    function readout(q) {
      const { fd, a, lam, b, v, eps, fJ, tn, M } = q;
      const val = (key, x, d) => `<span data-q="${key}" data-v="${x}">${d === "small" ? small(x) : fmt(x, d)}</span>`;
      const lines = [];
      const turnTxt = (q.e ? `${T("\\|\\hat D_1-\\hat D_0\\|")} = ${val("turnNorm", tn, 5)} (${fmt(a.turnAngleDeg, 1)}°)` : "no turn");
      const lamTxt = Math.abs(lam * 100 - Math.round(lam * 100)) < 1e-9 ? lam.toFixed(2) : lam.toFixed(3);
      if (!fd.spec.standIn) {
        lines.push(`${T("f_J(h)")} = ${val("fJ", fJ, 6)}, ${T("\\bar g_h")} = ${vec(v)}, ${T("b")} = ${vec(b)}, ${T("\\epsilon_B=\\|b-\\bar g_h\\|")} = ${val("epsB", eps, 5)}`);
        lines.push(`λ = ${lamTxt}: ${turnTxt}, ${T("M_\\lambda")} = ${val("M", M, 5)}` + (q.e ? `, truth ${T("\\langle-\\bar g_h,n\\rangle")} = ${val("projV", q.projV, 5)}, worst case ${T("M_\\lambda-\\epsilon_B")} = ${val("Mminus", M - eps, 5)}` : ""));
        lines.push(`${T("\\dot c_0")} = ${val("cdot0", a.cdot0, 7)}, ${T("\\dot c_1")} = ${val("cdot1", a.cdot1, 7)}, ${T("\\dot c_1-\\dot c_0")} = ${val("cdotDiff", a.cdotDiff, 7)}`);
        const gap = a.cdotDiff - a.rateBound, err = [v[0] - b[0], v[1] - b[1]]; // the error e = ḡ_h − b
        const cosTxt = q.e && eps > 0 ? `; ${T("\\cos\\angle(e,n)")} with ${T("e=\\bar g_h-b")} = ${val("cos", dot(err, q.e) / eps, 5)}` : "";
        lines.push(`bound ${T("f_J(h)\\,\\|\\hat D_1-\\hat D_0\\|\\,(M_\\lambda-\\epsilon_B)")} = ${val("rateBound", a.rateBound, 7)}; gap = ${val("gap", gap, "small")}${cosTxt}`);
        const cf = a.conflict;
        if (cf && cf.inConflict) {
          const gb = dot(v, b), cross = cf.c / (cf.c + gb);
          lines.push(`conflict: ${T("c=\\langle\\bar g_h,D_0\\rangle")} = ${val("c", cf.c, 4)} > 0, so ${T("\\dot c_0")} < 0. Part (ii): ${T("\\lambda^\\ast")} = ${val("lambdaStar", cf.lambdaThreshold, 4)} suffices; ${T("\\dot c_1")} actually changes sign at ${T("c/(c+\\langle\\bar g_h,b\\rangle)")} = ${val("lambdaCross", cross, 4)}. ` +
            `At λ = ${lamTxt}: ${a.cdot1 > 0 ? `${T("\\dot c_0<0<\\dot c_1")}` : `${T("\\dot c_1\\le0")}`}${lam > cf.lambdaThreshold ? " (guaranteed, λ > λ*)" : a.cdot1 > 0 ? " (not guaranteed by (ii): λ ≤ λ*)" : ""}.`);
        } else if (cf) {
          lines.push(`no conflict: ${T("c=\\langle\\bar g_h,D_0\\rangle")} = ${val("c", cf.c, 4)} ≤ 0, and ${T("\\epsilon_B<\\|\\bar g_h\\|")}, so ${T("\\dot c_1>0")} for every λ.`);
        }
      } else {
        lines.push(`fixed starts: ${T("f_J(h)=0")}, so there is no ${T("\\bar g_h")}, no ${T("\\epsilon_B")} and no coverage rate. Stand-in ${T("g_{\\rm rej}")} = ${vec(v)} (the rejected start); ${T("b")} = ${vec(b)} (the accepted start, alone in the band); ${T("\\|g_{\\rm rej}-b\\|")} = ${val("spread", eps, 4)}`);
        lines.push(`λ = ${lamTxt}: ${turnTxt}, ${T("M_\\lambda")} = ${val("M", M, 5)}` + (q.e ? `, ${T("\\langle-g_{\\rm rej},n\\rangle")} = ${val("projV", q.projV, 5)}, worst case ${T("M_\\lambda-\\|g_{\\rm rej}-b\\|")} = ${val("Mminus", M - eps, 5)}` : ""));
        const r0 = -dot(v, q.D0h), r1 = -dot(v, q.D1h);
        lines.push(`rate at which a unit step lowers the rejected start's cost: ${T("\\langle-g_{\\rm rej},\\hat D_0\\rangle")} = ${val("rej0", r0, 5)}, ${T("\\langle-g_{\\rm rej},\\hat D_1\\rangle")} = ${val("rej1", r1, 5)}, difference ${val("rejDiff", r1 - r0, 5)}`);
        if (q.e) lines.push(`algebra of part (i): ${T("\\|\\text{turn}\\|\\,(M_\\lambda-\\|g_{\\rm rej}-b\\|)")} = ${val("standInBound", tn * (M - eps), 5)} ≤ ${fmt(r1 - r0, 5)}: the bound is negative, and so is the truth.`);
      }
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }

    // A scale under the λ slider (E1c only): where part (ii) guarantees ċ1 > 0 and where ċ1 > 0 actually holds.
    function drawRuler(q) {
      const cf = q.a.conflict;
      if (q.fd.spec.standIn || !cf || !cf.inConflict) { ruler.setAttribute("height", "0"); ruler.innerHTML = ""; return; }
      const box = lamBox.getBoundingClientRect(), ib = slider.getBoundingClientRect();
      if (!(ib.width > 0)) return;
      const thumb = 8, x0 = ib.left - box.left + thumb, wpx = ib.width - 2 * thumb, Wb = box.width;
      const lmin = +slider.min, lmax = +slider.max;
      const xs = (l) => x0 + (wpx * (Math.min(lmax, Math.max(lmin, l)) - lmin)) / (lmax - lmin), cross = cf.c / (cf.c + dot(q.v, q.b)), ls = cf.lambdaThreshold;
      ruler.setAttribute("width", String(Wb));
      ruler.setAttribute("height", "54");
      ruler.setAttribute("viewBox", `0 0 ${Wb} 54`); // 8 px of headroom above the first label
      // a label starts at its mark, unless it would run past the right edge (about 6.8 px per character at 12.5 px)
      const txt = (x, y, s, color, role) => {
        const end = x + 6.8 * s.length > Wb - 4;
        return `<text data-role="${role}" x="${f1(end ? Wb - 4 : x)}" y="${y}" text-anchor="${end ? "end" : "start"}" style="font:12.5px var(--font);fill:${color}">${s}</text>`;
      };
      let g = "";
      g += `<rect data-role="true-range" x="${f1(xs(cross))}" y="21" width="${f1(xs(0.99) - xs(cross))}" height="5" rx="2" style="fill:var(--arm1);opacity:0.35"/>`;
      g += txt(xs(cross), 18, `ċ₁ > 0 for λ > ${cross.toFixed(3)}`, "var(--arm1-ink)", "true-label");
      g += `<rect data-role="star-range" x="${f1(xs(ls))}" y="44" width="${f1(xs(0.99) - xs(ls))}" height="5" rx="2" style="fill:var(--arm1)"/>`;
      g += txt(xs(ls), 41, `(ii) guarantees it for λ > λ* = ${ls.toFixed(3)}`, "var(--arm1-ink)", "star-label");
      g += seg(xs(ls), 29, xs(ls), 49, "var(--arm1-ink)", { w: 1.2 }) + seg(xs(cross), 7, xs(cross), 26, "var(--arm1-ink)", { w: 1.2 });
      ruler.innerHTML = g;
      ruler.dataset.lambdaStar = String(ls);
      ruler.dataset.lambdaCross = String(cross);
    }

    host.querySelector(".seg").addEventListener("click", (ev) => { const b = ev.target.closest("[data-view]"); if (b) setFamily(b.dataset.view); });
    slider.addEventListener("input", () => { st.lambda = +slider.value; draw(); });
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w > 0 && Math.abs(w - lastWidth) > 4) draw(); }).observe(svg);
    }
    setFamily("E1");
  };
})((globalThis.RL = globalThis.RL || {}));
