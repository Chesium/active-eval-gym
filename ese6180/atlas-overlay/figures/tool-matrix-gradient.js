/* Stage 3 overlay, Part 20 (proof toolbox): the figure of the station tool-matrix-gradient. Registers "gain-gradient".
   Contour lines of a cost over the gain plane K = [k₁ k₂], the gradient arrow at a draggable gain K, a draggable unit
   direction V from K, and the directional derivative ⟨∇f, V⟩_F next to the slope of f over a short step.
   Modes (the argument picks one; without it a toggle offers all three):
   - "bowl": f(K) = k₁² + k₁k₂ + 2k₂² (the lesson's running function), starting at K = [1 1];
   - "lq":   J₂(K) = 2 + 2k₁² + k₁²(1 − k₂)², the H = 2 LQ cost of the lesson's worked example, starting at K = [1 2];
   - "mix":  f_λ = (1 − λ) f₀ + λ f₁ with f₀ the bowl and f₁ = 2(k₁ − 2)² + (k₂ − 1)², and a slider for λ. It draws
             ∇f₀ and ∇f₁ in the two arm colors, adds (1 − λ)∇f₀ and λ∇f₁ head to tail, and compares the sum with a
             gradient of f_λ computed independently by central finite differences.
   Contours by marching squares on a 72 × 72 grid. Colors are public tokens or the overlay's --arm0 / --arm1.
   Labels: on a narrow screen the label and tick sizes are scaled up so that they stay at 11.5 px or more (subscripts
   11.3 px), and the figure redraws when its width changes. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const fmt = (v, d = 3) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const vec = (a, d = 2) => `[${fmt(a[0], d)}  ${fmt(a[1], d)}]`;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = (a) => Math.hypot(a[0], a[1]);
  const deg = (r) => (r * 180) / Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const f1 = (v) => v.toFixed(1);

  // ---- the costs ----
  const bowl = (a, b) => a * a + a * b + 2 * b * b;
  const bowlG = (a, b) => [2 * a + b, a + 4 * b];
  const other = (a, b) => 2 * (a - 2) ** 2 + (b - 1) ** 2;
  const otherG = (a, b) => [4 * (a - 2), 2 * (b - 1)];
  const MODES = {
    bowl: {
      name: "Bowl", K: [1, 1], V: [0.6, 0.8], dom: [-2, 2.5, -2, 2.5], fname: "f",
      formula: "f(K) = k₁² + k₁k₂ + 2k₂²",
      f: bowl, g: bowlG, levels: () => [0.25, 0.75, 1.5, 2.5, 4, 6, 8.5, 11.5, 15, 19],
    },
    lq: {
      name: "LQ, H = 2", K: [1, 2], V: [0.6, 0.8], dom: [-1.5, 3, -0.5, 4], fname: "J₂",
      formula: "J₂(K) = 2 + 2k₁² + k₁²(1 − k₂)²: double integrator, Q = I, R = 1, start (1, 0)",
      f: (a, b) => 2 + 2 * a * a + a * a * (1 - b) ** 2,
      g: (a, b) => [4 * a + 2 * a * (1 - b) ** 2, -2 * a * a * (1 - b)],
      levels: () => [2.1, 2.4, 3, 4, 5, 6.5, 8.5, 11, 15, 20, 27],
    },
    mix: {
      name: "Mixture", K: [1, 1], V: [0.8, -0.6], dom: [-2, 2.5, -2, 2.5], fname: "f<sub>λ</sub>",
      formula: "f<sub>λ</sub> = (1 − λ) f₀ + λ f₁, with f₀ = k₁² + k₁k₂ + 2k₂² and f₁ = 2(k₁ − 2)² + (k₂ − 1)²",
      f: null, g: null, // set from λ
      levels: (lam) => {
        // the minimum of f_λ: its gradient H k − λ(8, 2) vanishes, with H = (1 − λ)[[2, 1], [1, 4]] + λ[[4, 0], [0, 2]]
        const h11 = 2 + 2 * lam, h12 = 1 - lam, h22 = 4 - 2 * lam, det = h11 * h22 - h12 * h12;
        const k1 = (lam * (8 * h22 - 2 * h12)) / det, k2 = (lam * (2 * h11 - 8 * h12)) / det;
        const m = (1 - lam) * bowl(k1, k2) + lam * other(k1, k2);
        return [0.2, 0.6, 1.2, 2, 3, 4.5, 6.5, 9, 12, 16, 21].map((d) => m + d);
      },
    },
  };

  // Marching squares: the segments where f = L for each level L, as one SVG path string per call.
  function contourPath(f, dom, levels, X, Y, n = 72) {
    const [x0, x1, y0, y1] = dom, hx = (x1 - x0) / n, hy = (y1 - y0) / n, m = n + 1;
    const v = new Float64Array(m * m);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v[j * m + i] = f(x0 + i * hx, y0 + j * hy);
    let d = "";
    const P = (i, j) => `${f1(X(x0 + i * hx))} ${f1(Y(y0 + j * hy))}`;
    for (const L of levels) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = v[j * m + i], b = v[j * m + i + 1], c = v[(j + 1) * m + i + 1], e = v[(j + 1) * m + i];
        const pts = [];
        const cut = (p, q, pi, pj, qi, qj) => {
          if ((p < L) !== (q < L)) { const t = (L - p) / (q - p); pts.push(P(pi + t * (qi - pi), pj + t * (qj - pj))); }
        };
        cut(a, b, i, j, i + 1, j); cut(b, c, i + 1, j, i + 1, j + 1); cut(c, e, i + 1, j + 1, i, j + 1); cut(e, a, i, j + 1, i, j);
        if (pts.length === 2) d += `M${pts[0]}L${pts[1]}`;
        else if (pts.length === 4) {
          // a saddle cell: join the crossings around the corners that differ from the cell's centre
          if (((a + b + c + e) / 4 < L) === (a < L)) d += `M${pts[0]}L${pts[1]}M${pts[2]}L${pts[3]}`;
          else d += `M${pts[0]}L${pts[3]}M${pts[1]}L${pts[2]}`;
        }
      }
    }
    return d;
  }

  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1 } = {}) {
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function arrow(x1, y1, x2, y2, color, { w = 2.2, dash = "", head = 10 } = {}) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 0.5) return "";
    const ux = dx / L, uy = dy / L, hl = Math.min(head, 0.6 * L), hw = 0.42 * hl;
    const bx = x2 - ux * hl, by = y2 - uy * hl;
    return seg(x1, y1, bx, by, color, { w, dash }) +
      `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * hw)} ${f1(by + ux * hw)}L${f1(bx + uy * hw)} ${f1(by - ux * hw)}Z" style="fill:${color}"/>`;
  }
  function label(x, y, s, { size = 15, color = "var(--ink)", anchor = "middle", italic = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }

  // ---- draggable, focusable handles (as in figures/tool-arrows.js; each figure file stands alone) ----
  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function addHandle(svg, spec, redraw) {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "slider");
    g.setAttribute("aria-label", spec.label);
    if (spec.roledesc) g.setAttribute("aria-roledescription", spec.roledesc);
    if (spec.min != null) { g.setAttribute("aria-valuemin", spec.min); g.setAttribute("aria-valuemax", spec.max); }
    g.style.cursor = "grab";
    g.style.touchAction = "none";
    g.style.outline = "none";
    g.innerHTML = `<circle r="17" style="fill:transparent"/><circle class="ring" r="11.5" style="fill:none;stroke:var(--focus);stroke-width:2.2;opacity:0"/>` +
      `<circle r="6.5" style="fill:var(--surface);stroke:${spec.color};stroke-width:2.6"/>`;
    svg.appendChild(g);
    const ring = g.querySelector(".ring");
    let drag = null;
    g.addEventListener("pointerdown", (e) => {
      drag = e.pointerId;
      g.setPointerCapture(e.pointerId);
      g.style.cursor = "grabbing";
      g.focus({ preventScroll: true });
      ring.style.opacity = 0;
      e.preventDefault();
    });
    g.addEventListener("pointermove", (e) => { if (drag === e.pointerId) { spec.drag(svgPoint(svg, e)); redraw(); } });
    const end = (e) => { if (drag === e.pointerId) { drag = null; g.style.cursor = "grab"; } };
    g.addEventListener("pointerup", end);
    g.addEventListener("pointercancel", end);
    g.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!k) return;
      e.preventDefault();
      ring.style.opacity = 1; // keyboard use: show where the focus is
      spec.key(k[0], k[1], e.shiftKey);
      redraw();
    });
    g.addEventListener("focus", () => { ring.style.opacity = g.matches(":focus-visible") ? 1 : 0; });
    g.addEventListener("blur", () => { ring.style.opacity = 0; });
    return {
      update() {
        const [x, y] = spec.pos();
        g.setAttribute("transform", `translate(${f1(x)} ${f1(y)})`);
        g.setAttribute("aria-valuetext", spec.text());
        if (spec.now != null) g.setAttribute("aria-valuenow", spec.now());
      },
    };
  }

  demos["gain-gradient"] = function (host, arg) {
    const fixed = Object.hasOwn(MODES, arg || "");
    const st = { mode: fixed ? arg : "bowl", K: null, a: 0, lam: 0.25, contours: "", key: "" };
    const W = 420, H = 414, L = 48, T = 10, PW = 362; // a square plot, PW px on each side
    const SCALE = 0.2, MAXLEN = 2; // gradient arrows at one fifth of their length, at most 2 gain units long
    host.innerHTML = `${fixed ? "" : `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Which cost">${Object.entries(MODES).map(([k, m]) => `<button type="button" data-view="${k}">${m.name}</button>`).join("")}</div></div>`}
      <p class="fig-formula" data-role="formula"></p>
      <svg class="fig" viewBox="0 0 ${W} ${H}" role="group" aria-label="Contour lines of a cost over the gain plane, the gradient arrow at a draggable gain K, and a draggable unit direction V">
        <defs><clipPath id="gain-gradient-clip-${++uid}"><rect x="${L}" y="${T}" width="${PW}" height="${PW}"/></clipPath></defs>
        <g data-role="axes"></g><g data-role="plot"></g></svg>
      <label class="fig-knob" data-role="lam" style="display:none"><span>λ</span><input type="range" min="0" max="1" step="0.01" value="${st.lam}" aria-label="Mixture weight λ"><output>${st.lam.toFixed(2)}</output></label>
      <div class="fig-knobs" data-role="out"></div>
      <div class="fig-buttons"><button class="pill" type="button" data-act="down">Point V downhill</button><button class="pill" type="button" data-act="reset">Reset</button></div>`;
    const svg = host.querySelector("svg"), axes = svg.querySelector('[data-role="axes"]'), plot = svg.querySelector('[data-role="plot"]');
    const clipId = svg.querySelector("clipPath").id;
    plot.setAttribute("clip-path", `url(#${clipId})`);
    const out = host.querySelector('[data-role="out"]'), lamBox = host.querySelector('[data-role="lam"]'), formula = host.querySelector('[data-role="formula"]');
    const M = () => MODES[st.mode];
    const X = (k) => { const [x0, x1] = M().dom; return L + ((k - x0) / (x1 - x0)) * PW; };
    const Y = (k) => { const [, , y0, y1] = M().dom; return T + PW - ((k - y0) / (y1 - y0)) * PW; };
    const unitPx = () => PW / (M().dom[1] - M().dom[0]); // px per gain unit (the plot is square in gain units)
    // Label scale for narrow screens: k makes a 13-unit label (the ticks) render at 11.5 px or more (k = 1 when the
    // figure is drawn wide enough); subMin is the size in viewBox units of 11.3 px on screen, the floor for subscripts.
    const labelScale = () => {
      const px = svg.getBoundingClientRect().width;
      return px > 0 ? { px, k: Math.max(1, (11.5 * W) / (px * 13)), subMin: Math.ceil((113 * W) / px) / 10 } : { px, k: 1, subMin: 0 };
    };
    // the current cost and its gradient (for the mixture, at the current λ)
    const cost = () => (st.mode === "mix" ? (a, b) => (1 - st.lam) * bowl(a, b) + st.lam * other(a, b) : M().f);
    const grad = () => (st.mode === "mix" ? (a, b) => { const g0 = bowlG(a, b), g1 = otherG(a, b); return [(1 - st.lam) * g0[0] + st.lam * g1[0], (1 - st.lam) * g0[1] + st.lam * g1[1]]; } : M().g);

    function reset() {
      st.K = M().K.slice();
      st.a = Math.atan2(M().V[1], M().V[0]);
    }
    function drawAxes() {
      const [x0, x1, y0, y1] = M().dom, { k: ls } = labelScale(), tk = `style="font-size:${f1(13 * ls)}px"`;
      let g = `<rect x="${L}" y="${T}" width="${PW}" height="${PW}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
      for (let k = Math.ceil(x0); k <= x1; k++) g += `<line class="gridline" x1="${f1(X(k))}" x2="${f1(X(k))}" y1="${T}" y2="${T + PW}"/><text class="tick" x="${f1(X(k))}" y="${f1(T + PW + 17 * ls)}" text-anchor="middle" ${tk}>${fmt(k, 0)}</text>`;
      for (let k = Math.ceil(y0); k <= y1; k++) g += `<line class="gridline" x1="${L}" x2="${L + PW}" y1="${f1(Y(k))}" y2="${f1(Y(k))}"/><text class="tick" x="${f1(L - 7 * ls)}" y="${f1(Y(k) + 4)}" text-anchor="end" ${tk}>${fmt(k, 0)}</text>`;
      g += `<text class="axis-name" x="${L + PW / 2}" y="${H - 4}" text-anchor="middle" style="font-style:italic;font-size:${f1(14.5 * ls)}px">k₁</text>`;
      g += `<text class="axis-name" x="14" y="${T + PW / 2}" text-anchor="middle" style="font-style:italic;font-size:${f1(14.5 * ls)}px">k₂</text>`;
      axes.innerHTML = g;
    }
    function contours() {
      const key = `${st.mode}:${st.mode === "mix" ? st.lam : ""}`;
      if (key !== st.key) { st.key = key; st.contours = contourPath(cost(), M().dom, M().levels(st.lam), X, Y); }
      return st.contours;
    }

    function draw() {
      const f = cost(), gf = grad(), K = st.K, fK = f(K[0], K[1]), g = gf(K[0], K[1]), gn = norm(g);
      const V = [Math.cos(st.a), Math.sin(st.a)], rate = dot(g, V), s = 0.01;
      const slope = (f(K[0] + s * V[0], K[1] + s * V[1]) - fK) / s;
      const upx = unitPx(), kx = X(K[0]), ky = Y(K[1]), { k: ls, subMin } = labelScale();
      let p = `<path d="${contours()}" style="fill:none;stroke:var(--ink-3);stroke-width:1;opacity:0.55"/>`;
      // the contour through K, where f keeps the value f(K)
      p += `<path d="${contourPath(f, M().dom, [fK], X, Y, 60)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.6;stroke-dasharray:6 4"/>`;
      // arrows: a common factor so that the longest stays inside MAXLEN gain units
      const mix = st.mode === "mix";
      const g0 = mix ? bowlG(K[0], K[1]) : null, g1 = mix ? otherG(K[0], K[1]) : null;
      const longest = Math.max(gn, mix ? norm(g0) : 0, mix ? norm(g1) : 0);
      const sc = longest * SCALE > MAXLEN ? MAXLEN / longest : SCALE;
      const tip = (w) => [kx + w[0] * sc * upx, ky - w[1] * sc * upx];
      if (mix) {
        const a0 = [(1 - st.lam) * g0[0], (1 - st.lam) * g0[1]], t0 = tip(a0), t01 = tip([a0[0] + st.lam * g1[0], a0[1] + st.lam * g1[1]]);
        p += arrow(kx, ky, ...tip(g0), "var(--arm0)", { w: 2 }) + arrow(kx, ky, ...tip(g1), "var(--arm1)", { w: 2 });
        p += seg(kx, ky, t0[0], t0[1], "var(--arm0)", { w: 1.6, dash: "4 3" }) + seg(t0[0], t0[1], t01[0], t01[1], "var(--arm1)", { w: 1.6, dash: "4 3" });
        const e0 = tip(g0), e1 = tip(g1);
        p += label(e0[0] + 12, e0[1] - 6, "∇f₀", { size: 14 * ls, color: "var(--arm0-ink)" }) + label(e1[0] + 4, e1[1] + 18, "∇f₁", { size: 14 * ls, color: "var(--arm1-ink)" });
      }
      const tg = tip(g);
      p += arrow(kx, ky, tg[0], tg[1], "var(--ink)", { w: 3 });
      // labels beside their arrows, each pushed to the side away from the other arrow, so near-parallel arrows stay legible
      const V0 = [Math.cos(st.a), Math.sin(st.a)], side = (w, other) => { const pp = [-w[1], w[0]]; return dot(pp, other) > 0 ? [-pp[0], -pp[1]] : pp; };
      if (gn > 1e-6) { const u = [g[0] / gn, g[1] / gn], q = side(u, V0); p += label(tg[0] + 8 * u[0] + 13 * q[0], tg[1] - 8 * u[1] - 13 * q[1] + 5, mix ? `∇f<tspan style="font-size:${f1(Math.max(11, subMin))}px" dy="4">λ</tspan>` : `∇${M().fname}`, { size: 15 * ls }); }
      const tv = [kx + V[0] * upx, ky - V[1] * upx];
      p += arrow(kx, ky, tv[0], tv[1], "var(--s1)", { w: 2.4 });
      { const q = gn > 1e-6 ? side(V, g) : [-V[1], V[0]]; p += label(tv[0] + 8 * V[0] + 14 * q[0], clamp(tv[1] - 8 * V[1] - 14 * q[1], T + 14, T + PW - 4) + 5, "V", { size: 16 * ls, color: "var(--s1)" }); }
      p += `<circle cx="${f1(kx)}" cy="${f1(ky)}" r="3" style="fill:var(--ink)"/>`;
      p += label(kx - 12, ky + 20, "K", { size: 15 * ls });
      plot.innerHTML = p;
      hs.forEach((h) => h.update());

      const name = M().fname, star = gn > 1e-9 ? [-g[0] / gn, -g[1] / gn] : null;
      const lines = [
        `K = ${vec(K)}, ${name}(K) = ${fmt(fK)}`,
        `∇${name}(K) = ${vec(g)}, ‖∇${name}‖ = ${fmt(gn)}; ${mix ? "arrows" : "arrow"} drawn at ${sc.toFixed(2)} × length`,
        `unit direction V = ${vec(V)}: rate ⟨∇${name}, V⟩ = ${fmt(rate)}; slope over a step s = 0.01: ${fmt(slope)}`,
        star ? `steepest descent −∇${name}/‖∇${name}‖ = ${vec(star)}, rate −‖∇${name}‖ = ${fmt(-gn)}; the angle from V to it is ${fmt(deg(Math.acos(clamp(dot(V, star), -1, 1))), 1)}°`
          : `∇${name} = 0 here: every direction has rate 0`,
      ];
      if (mix) {
        const h = 1e-4, fd = [(f(K[0] + h, K[1]) - f(K[0] - h, K[1])) / (2 * h), (f(K[0], K[1] + h) - f(K[0], K[1] - h)) / (2 * h)];
        const comb = [(1 - st.lam) * g0[0] + st.lam * g1[0], (1 - st.lam) * g0[1] + st.lam * g1[1]];
        lines.push(`λ = ${st.lam.toFixed(2)}: ∇f₀ = ${vec(g0)}, ∇f₁ = ${vec(g1)}`);
        lines.push(`(1 − λ)∇f₀ + λ∇f₁ = ${vec(comb)}; gradient of f<sub>λ</sub> by finite differences = ${vec(fd)}`);
      }
      out.innerHTML = lines.map((l) => `<p class="fig-formula" style="margin:2px 0">${l}</p>`).join("");
    }

    const hs = [
      addHandle(svg, {
        label: "The gain K", roledesc: "draggable point", color: "var(--ink)",
        pos: () => [X(st.K[0]), Y(st.K[1])],
        drag: (pt) => { const [x0, x1, y0, y1] = M().dom; st.K = [clamp(x0 + ((pt.x - L) / PW) * (x1 - x0), x0, x1), clamp(y0 + ((T + PW - pt.y) / PW) * (y1 - y0), y0, y1)]; },
        key: (dx, dy, big) => { const [x0, x1, y0, y1] = M().dom, step = big ? 0.5 : 0.1; st.K = [clamp(st.K[0] + dx * step, x0, x1), clamp(st.K[1] + dy * step, y0, y1)]; },
        now: () => st.K[0].toFixed(2),
        text: () => `K = (${fmt(st.K[0], 2)}, ${fmt(st.K[1], 2)})`,
      }, () => draw()),
      addHandle(svg, {
        label: "Tip of the unit direction V", color: "var(--s1)", min: 0, max: 360,
        pos: () => { const u = unitPx(); return [X(st.K[0]) + u * Math.cos(st.a), Y(st.K[1]) - u * Math.sin(st.a)]; },
        drag: (pt) => { const kx = X(st.K[0]), ky = Y(st.K[1]); if (Math.hypot(pt.x - kx, pt.y - ky) > 2) st.a = Math.atan2(-(pt.y - ky), pt.x - kx); },
        key: (dx, dy, big) => { st.a += ((dx || dy) * (big ? 15 : 3) * Math.PI) / 180; },
        now: () => Math.round(((deg(st.a) % 360) + 360) % 360),
        text: () => `V at ${Math.round(((deg(st.a) % 360) + 360) % 360)} degrees`,
      }, () => draw()),
    ];

    function setMode(mode) {
      st.mode = mode;
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      lamBox.style.display = mode === "mix" ? "" : "none";
      formula.innerHTML = M().formula;
      reset();
      drawAxes();
      draw();
    }
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.view && b.dataset.view !== st.mode) setMode(b.dataset.view);
      else if (b.dataset.act === "reset") { reset(); draw(); }
      else if (b.dataset.act === "down") {
        const g = grad()(st.K[0], st.K[1]);
        if (norm(g) > 1e-9) st.a = Math.atan2(-g[1], -g[0]);
        draw();
      }
    });
    lamBox.querySelector("input").addEventListener("input", (e) => {
      st.lam = +e.target.value;
      lamBox.querySelector("output").textContent = st.lam.toFixed(2);
      draw();
    });
    // redraw when the drawn width changes (a phone turned, a window resized), so that the label scale stays right
    if (typeof ResizeObserver === "function") {
      let lastWidth = 0;
      new ResizeObserver(() => { const w = svg.getBoundingClientRect().width; if (w > 0 && Math.abs(w - lastWidth) > 4) { lastWidth = w; drawAxes(); draw(); } }).observe(svg);
    }
    setMode(st.mode);
  };
})(globalThis.RL = globalThis.RL || {});
