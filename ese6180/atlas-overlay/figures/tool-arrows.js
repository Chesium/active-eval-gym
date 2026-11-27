/* Stage 3 overlay, Part 20 (proof toolbox): the figures of the station tool-arrows.
   "polarization": two draggable unit vectors on a circle, their chord, the perpendicular to its midpoint and the two
     shadows on the chord direction, with the polarization identity and chord = 2 sin(φ/2) checked live.
     {{polarization turn}} relabels the arrows D̂₁, D̂₀ and the chord "turn", for the station t3-turn.
   "arrows-projection": a draggable vector v and unit direction n, the shadow ⟨v, n⟩ n and the Cauchy–Schwarz bound
     ("projection"); or three draggable arrows with slider weights, their weighted average and the dashed circle
     around a draggable point c through the farthest arrow ("average"). Without an argument, a toggle offers both.
   Plain SVG, drawn at once (no engine numbers: every value is computed here from the arrows on screen). Colors are
   public tokens (--ink*, --s1..--s3, --focus, --surface) or the overlay's (--arm0, --arm1, --turn), so both themes
   follow the page. Handles are focusable sliders: arrow keys move them, Shift moves them farther.
   Labels: on a narrow screen the label sizes are scaled up so that they stay at 11.5 px or more (subscripts 11.3 px),
   and the figures redraw when their width changes. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  // ---- numbers and small vector helpers ----
  const fmt = (v, d = 3) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const vec = (a, d = 2) => `[${fmt(a[0], d)}  ${fmt(a[1], d)}]`;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = (a) => Math.hypot(a[0], a[1]);
  const deg = (r) => (r * 180) / Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ---- drawing (strings for the redrawn layer) ----
  const f1 = (v) => v.toFixed(1);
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
  function label(x, y, s, { size = 15, color = "var(--ink)", anchor = "middle", italic = true, halo = true } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${halo ? ' class="halo"' : ""} style="font-size:${size}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  const dotMark = (x, y, color = "var(--ink)", r = 3.2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" style="fill:${color}"/>`;
  // A small square marking a right angle at (x, y) between unit screen directions a and b.
  function rightAngle(x, y, a, b, s = 8) {
    const p1 = [x + a[0] * s, y + a[1] * s], p2 = [x + (a[0] + b[0]) * s, y + (a[1] + b[1]) * s], p3 = [x + b[0] * s, y + b[1] * s];
    return `<path d="M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}L${f1(p3[0])} ${f1(p3[1])}" style="fill:none;stroke:var(--ink-3);stroke-width:1"/>`;
  }

  // ---- draggable, focusable handles ----
  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  // spec: { label, color, pos() -> [x, y] in svg units, drag({x, y}), key(dx, dy, big), text() -> aria-valuetext,
  //         now() -> aria-valuenow, min, max }. redraw() is called after every change.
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
    g.addEventListener("pointermove", (e) => {
      if (drag !== e.pointerId) return;
      spec.drag(svgPoint(svg, e));
      redraw();
    });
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
        if (spec.now) g.setAttribute("aria-valuenow", spec.now());
      },
    };
  }
  // A handle that turns a unit vector around a centre: the angle follows the pointer; arrow keys turn by 2° (10°).
  function angleHandle(svg, { label, color, centre, radius, get, set, name }, redraw) {
    return addHandle(svg, {
      label, color, min: 0, max: 360,
      pos: () => { const [cx, cy] = centre(), a = get(); return [cx + radius() * Math.cos(a), cy - radius() * Math.sin(a)]; },
      drag: (p) => { const [cx, cy] = centre(); if (Math.hypot(p.x - cx, p.y - cy) > 2) set(Math.atan2(-(p.y - cy), p.x - cx)); },
      key: (dx, dy, big) => set(get() + ((dx || dy) * (big ? 10 : 2) * Math.PI) / 180),
      now: () => Math.round(((deg(get()) % 360) + 360) % 360),
      text: () => `${name} at ${Math.round(((deg(get()) % 360) + 360) % 360)} degrees`,
    }, redraw);
  }
  // A handle for a point in the plane, in the units of a picture with origin (ox, oy) and scale S px per unit.
  function pointHandle(svg, { label, color, origin, S, get, set, lim, name }, redraw) {
    const put = (x, y) => set([clamp(x, -lim[0], lim[0]), clamp(y, -lim[1], lim[1])]);
    return addHandle(svg, {
      label, color, roledesc: "draggable point",
      pos: () => { const [ox, oy] = origin, p = get(); return [ox + S * p[0], oy - S * p[1]]; },
      drag: (p) => put((p.x - origin[0]) / S, (origin[1] - p.y) / S),
      key: (dx, dy, big) => { const p = get(), st = big ? 0.5 : 0.1; put(p[0] + dx * st, p[1] + dy * st); },
      now: () => get()[0].toFixed(2),
      text: () => `${name} = (${fmt(get()[0], 2)}, ${fmt(get()[1], 2)})`,
    }, redraw);
  }

  const readout = (lines) => lines.map((l) => `<p class="fig-formula" style="margin:2px 0">${l}</p>`).join("");
  // Label scale for narrow screens: k makes a 13-unit label render at 11.5 px or more (k = 1 when the figure is drawn
  // wide enough); subMin is the size in viewBox units of 11.3 px on screen, the floor for subscripts.
  function labelScale(svg, W) {
    const px = svg.getBoundingClientRect().width;
    return px > 0 ? { px, k: Math.max(1, (11.5 * W) / (px * 13)), subMin: Math.ceil((113 * W) / px) / 10 } : { px, k: 1, subMin: 0 };
  }
  // Redraw when the drawn width changes (a phone turned, a window resized), so that the label scale stays right.
  function redrawOnResize(el, redraw) {
    if (typeof ResizeObserver !== "function") return;
    let last = 0;
    new ResizeObserver(() => { const w = el.getBoundingClientRect().width; if (w > 0 && Math.abs(w - last) > 4) { last = w; redraw(); } }).observe(el);
  }

  // ================================================================================================ polarization
  demos.polarization = function (host, arg) {
    const turn = arg === "turn";
    // Names in three forms. A combining hat (D + U+0302) sits badly in the serif text font, so in the "turn" mode the
    // hatted names are typeset by KaTeX: in the readout as HTML, in the picture inside a foreignObject. Screen readers
    // get plain words.
    const kx = (src, plain) => (RL.math && RL.math.tex ? RL.math.tex(src) : plain);
    const U = turn ? kx("\\hat D_1", "unit D₁") : "u", V = turn ? kx("\\hat D_0", "unit D₀") : "v";
    const Ua = turn ? "D-hat 1" : "u", Va = turn ? "D-hat 0" : "v";
    const C = turn ? "turn" : "u − v", Cn = turn ? "‖turn‖" : "‖u − v‖";
    const tipLabel = (x, y, html, color, k = 1) => turn
      ? `<foreignObject x="${f1(x - 26)}" y="${f1(y - 21)}" width="52" height="30"><div xmlns="http://www.w3.org/1999/xhtml" style="height:30px;display:flex;align-items:center;justify-content:center;font-size:16px;color:${color}">${html}</div></foreignObject>`
      : label(x, y, html, { color, size: 17 * k });
    const W = 400, H = 330, cx = 200, cy = 166, R = 124;
    const st = { a: Math.atan2(0.8, 0.6), b: 0 }; // the angles of u and v: u = [0.6 0.8], v = [1 0]
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="group" aria-label="Two unit vectors ${Ua} and ${Va} on the unit circle, the chord ${C} joining their tips, and their shadows on the chord direction"><g></g></svg>
      <div class="fig-knobs"></div>`;
    const svg = host.querySelector("svg"), layer = svg.querySelector("g"), out = host.querySelector(".fig-knobs");
    const P = (a) => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
    function draw() {
      const { k } = labelScale(svg, W);
      const u = [Math.cos(st.a), Math.sin(st.a)], v = [Math.cos(st.b), Math.sin(st.b)];
      const d = [u[0] - v[0], u[1] - v[1]], c = norm(d), cosPhi = clamp(dot(u, v), -1, 1), phi = Math.acos(cosPhi);
      const [ux, uy] = P(st.a), [vx, vy] = P(st.b);
      let g = `<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--line-2);stroke-width:1.4"/>` +
        seg(cx - R - 18, cy, cx + R + 18, cy, "var(--line)", { w: 1 }) + seg(cx, cy - R - 18, cx, cy + R + 18, "var(--line)", { w: 1 });
      if (c > 1e-3) {
        const n = [d[0] / c, d[1] / c], sn = [n[0], -n[1]]; // n in the plane, and on screen (y down)
        const mx = (ux + vx) / 2, my = (uy + vy) / 2;
        // the line through the origin parallel to the chord, and the two shadows on it (± half a chord)
        const ext = R + 26, hu = [cx + sn[0] * R * (c / 2), cy + sn[1] * R * (c / 2)], hv = [cx - sn[0] * R * (c / 2), cy - sn[1] * R * (c / 2)];
        g += seg(cx - sn[0] * ext, cy - sn[1] * ext, cx + sn[0] * ext, cy + sn[1] * ext, "var(--ink-3)", { w: 1.1, dash: "5 4" });
        g += seg(ux, uy, hu[0], hu[1], "var(--ink-3)", { w: 1, dash: "2 3" }) + seg(vx, vy, hv[0], hv[1], "var(--ink-3)", { w: 1, dash: "2 3" });
        g += seg(hv[0], hv[1], hu[0], hu[1], "var(--turn)", { w: 5, op: 0.35 });
        g += dotMark(hu[0], hu[1], "var(--ink-2)", 3) + dotMark(hv[0], hv[1], "var(--ink-2)", 3);
        // the perpendicular from the origin to the midpoint M
        const om = [mx - cx, my - cy], lom = Math.hypot(om[0], om[1]);
        if (lom > 6) {
          g += seg(cx, cy, mx, my, "var(--ink-3)", { w: 1.2, dash: "4 3" });
          g += rightAngle(mx, my, [-om[0] / lom, -om[1] / lom], sn);
        }
        g += arrow(vx, vy, ux, uy, "var(--turn)", { w: 2.8 });
        g += dotMark(mx, my, "var(--ink)", 3);
        const off = lom > 6 ? [om[0] / lom, om[1] / lom] : [-sn[1], sn[0]];
        // the chord's name beside its middle, on the outer side; the shadow labels beyond the line's ends
        g += label(mx + off[0] * 34 + 0, my + off[1] * 34 + 5, C, { size: 14 * k, color: "var(--turn-ink)" });
        const side = (h, s) => label(h[0] - off[0] * 20 + sn[0] * s * 8, h[1] - off[1] * 20 + sn[1] * s * 8 + 4, s > 0 ? "+½ chord" : "−½ chord", { size: 13 * k, color: "var(--ink-2)", italic: false });
        if (c > 0.35) g += side(hu, 1) + side(hv, -1);
      }
      // the angle φ at the origin, from v to u the short way
      let delta = st.a - st.b;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (Math.abs(delta) > 0.05) {
        const r0 = 26, p0 = [cx + r0 * Math.cos(st.b), cy - r0 * Math.sin(st.b)], p1 = [cx + r0 * Math.cos(st.b + delta), cy - r0 * Math.sin(st.b + delta)];
        g += `<path d="M${f1(p0[0])} ${f1(p0[1])}A${r0} ${r0} 0 0 ${delta > 0 ? 0 : 1} ${f1(p1[0])} ${f1(p1[1])}" style="fill:none;stroke:var(--ink-2);stroke-width:1.2"/>`;
        const mid = st.b + delta / 2;
        g += label(cx + 40 * Math.cos(mid), cy - 40 * Math.sin(mid) + 5, "φ", { size: 15 * k });
      }
      g += arrow(cx, cy, vx, vy, "var(--arm0)", { w: 2.4 }) + arrow(cx, cy, ux, uy, "var(--arm1)", { w: 2.4 });
      g += dotMark(cx, cy, "var(--ink)", 2.6) + label(cx - 10, cy + 17, "O", { size: 13 * k, italic: false });
      g += tipLabel(cx + (R + 24) * Math.cos(st.a), cy - (R + 24) * Math.sin(st.a) + 5, U, "var(--arm1-ink)", k);
      g += tipLabel(cx + (R + 24) * Math.cos(st.b), cy - (R + 24) * Math.sin(st.b) + 5, V, "var(--arm0-ink)", k);
      layer.innerHTML = g;
      hs.forEach((h) => h.update());
      // the readout: each side of each identity computed on its own
      const uu = dot(u, d), vv = dot(v, d);
      out.innerHTML = c < 1e-3
        ? readout([`${U} = ${V}: the chord is zero, and every quantity below is 0.`])
        : readout([
          `angle φ = ${fmt(deg(phi), 1)}°, cos φ = ⟨${U}, ${V}⟩ = ${fmt(cosPhi)}`,
          `chord ${Cn} = ${fmt(c)}; 2 sin(φ/2) = ${fmt(2 * Math.sin(phi / 2))}`,
          `⟨${U}, ${C}⟩ = ${fmt(uu)}; 1 − cos φ = ${fmt(1 - cosPhi)}; ½${Cn}² = ${fmt(0.5 * c * c)}`,
          `⟨${V}, ${C}⟩ = ${fmt(vv)} = −½${Cn}²`,
          `along the unit chord direction n: ⟨${U}, n⟩ = ${fmt(uu / c)}, ⟨${V}, n⟩ = ${fmt(vv / c)}, half a chord each way`,
        ]);
    }
    const hs = [
      angleHandle(svg, { label: `Tip of the unit vector ${Ua}`, name: Ua, color: "var(--arm1)", centre: () => [cx, cy], radius: () => R, get: () => st.a, set: (a) => { st.a = a; } }, () => draw()),
      angleHandle(svg, { label: `Tip of the unit vector ${Va}`, name: Va, color: "var(--arm0)", centre: () => [cx, cy], radius: () => R, get: () => st.b, set: (a) => { st.b = a; } }, () => draw()),
    ];
    redrawOnResize(svg, draw);
    draw();
  };

  // ================================================================================================ arrows-projection
  demos["arrows-projection"] = function (host, arg) {
    const fixed = arg === "average" || arg === "projection";
    const st = {
      mode: arg === "average" ? "average" : "projection",
      v: [3, 4], n: Math.atan2(0.6, 0.8), // projection: v = [3 4], n = [0.8 0.6]
      pts: [[1, 0], [0, 1], [-1, 0]], raw: [0.5, 0.3, 0.2], c: [1, 1], // average: the worked example
    };
    const W = 400, H = 380, id = `tool-arrows-clip-${++uid}`;
    host.innerHTML = `${fixed ? "" : `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="What the figure shows">
        <button type="button" data-view="projection">Projection</button><button type="button" data-view="average">Weighted average</button></div></div>`}
      <div class="tool-arrows-host"></div>`;
    const box = host.querySelector(".tool-arrows-host");
    let hs = [];

    function build() {
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      const avg = st.mode === "average";
      box.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="group" aria-label="${avg
        ? "Three arrows with adjustable weights, their weighted average, and the circle around a point c through the farthest arrow"
        : "A vector v, a unit direction n, the shadow of v on the line through n, and the circle of radius equal to the length of v"}">
          <defs><clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#${id})"></g></svg>
        ${avg ? `<div class="fig-knobs">${[0, 1, 2].map((k) => `<label class="fig-knob"><span>v${"₁₂₃"[k]}</span><input type="range" min="0" max="1" step="0.01" value="${st.raw[k]}" data-k="${k}" aria-label="Raw weight of v${k + 1}"><output></output></label>`).join("")}</div>` : ""}
        <div class="fig-knobs"></div>`;
      const svg = box.querySelector("svg"), layer = svg.querySelector("g"), out = box.querySelectorAll(".fig-knobs")[avg ? 1 : 0];
      if (avg) {
        box.querySelector(".fig-knobs").addEventListener("input", (e) => { const k = +e.target.dataset.k; if (!Number.isNaN(k)) { st.raw[k] = +e.target.value; draw(); } });
        const O = [190, 200], S = 56, colors = ["var(--s1)", "var(--s2)", "var(--s3)"];
        hs = [
          ...st.pts.map((p, k) => pointHandle(svg, { label: `Tip of v${k + 1}`, name: `v${k + 1}`, color: colors[k], origin: O, S, lim: [3.2, 3], get: () => st.pts[k], set: (q) => { st.pts[k] = q; } }, () => draw())),
          pointHandle(svg, { label: "The point c", name: "c", color: "var(--ink)", origin: O, S, lim: [3.2, 3], get: () => st.c, set: (q) => { st.c = q; } }, () => draw()),
        ];
        draw = () => drawAverage(layer, out, O, S, colors);
      } else {
        const O = [200, 190], S = 34;
        hs = [
          pointHandle(svg, { label: "Tip of the vector v", name: "v", color: "var(--s1)", origin: O, S, lim: [5, 5], get: () => st.v, set: (q) => { const L = norm(q); st.v = L > 5 ? [(5 * q[0]) / L, (5 * q[1]) / L] : q; } }, () => draw()),
          angleHandle(svg, { label: "Tip of the unit direction n", name: "n", color: "var(--ink)", centre: () => O, radius: () => S, get: () => st.n, set: (a) => { st.n = a; } }, () => draw()),
        ];
        draw = () => drawProjection(layer, out, O, S);
      }
      draw();
    }
    let draw = () => {};

    function drawProjection(layer, out, O, S) {
      const { k } = labelScale(layer.ownerSVGElement, W);
      const v = st.v, n = [Math.cos(st.n), Math.sin(st.n)], t = dot(v, n), L = norm(v), r = [v[0] - t * n[0], v[1] - t * n[1]];
      const X = (p) => O[0] + S * p[0], Y = (p) => O[1] - S * p[1];
      const sn = [n[0], -n[1]];
      let g = seg(O[0] - 190, O[1], O[0] + 190, O[1], "var(--line)", { w: 1 }) + seg(O[0], O[1] - 185, O[0], O[1] + 185, "var(--line)", { w: 1 });
      g += `<circle cx="${O[0]}" cy="${O[1]}" r="${f1(S * L)}" style="fill:none;stroke:var(--ink-3);stroke-width:1.2;stroke-dasharray:5 4"/>`;
      // the line through n, the bound marks at ±‖v‖ on it, the shadow, and the drop from the tip of v
      g += seg(O[0] - sn[0] * 186, O[1] - sn[1] * 186, O[0] + sn[0] * 186, O[1] + sn[1] * 186, "var(--ink-3)", { w: 1 });
      for (const s of [-1, 1]) {
        const bx = O[0] + s * sn[0] * S * L, by = O[1] + s * sn[1] * S * L;
        g += seg(bx - sn[1] * 7, by + sn[0] * 7, bx + sn[1] * 7, by - sn[0] * 7, "var(--ink)", { w: 2 });
        if (L > 0.6) g += label(bx + s * sn[0] * 16 + sn[1] * 14, by + s * sn[1] * 16 - sn[0] * 14 + 4, s > 0 ? "+‖v‖" : "−‖v‖", { size: 13 * k, color: "var(--ink-2)", italic: false });
      }
      const foot = [t * n[0], t * n[1]];
      g += seg(O[0], O[1], X(foot), Y(foot), "var(--s1)", { w: 6, op: 0.4 });
      g += seg(X(v), Y(v), X(foot), Y(foot), "var(--ink-3)", { w: 1.1, dash: "2 3" });
      const lr = norm(r);
      if (lr > 0.15 && Math.abs(t) > 0.15) g += rightAngle(X(foot), Y(foot), [-Math.sign(t) * sn[0], -Math.sign(t) * sn[1]], [(X(v) - X(foot)) / (S * lr), (Y(v) - Y(foot)) / (S * lr)]);
      g += dotMark(X(foot), Y(foot), "var(--s1)", 3.4);
      const pr = [-sn[1], sn[0]], away = pr[0] * r[0] - pr[1] * r[1] > 0 ? -1 : 1; // the screen normal to the line, pointing away from v
      if (Math.abs(t) > 1.6) g += label(O[0] + sn[0] * S * t * 0.68 + pr[0] * 16 * away, O[1] + sn[1] * S * t * 0.68 + pr[1] * 16 * away + 4, "⟨v, n⟩", { size: 13 * k, color: "var(--ink-2)", italic: false });
      g += arrow(O[0], O[1], X(v), Y(v), "var(--s1)", { w: 2.4 });
      g += arrow(O[0], O[1], O[0] + sn[0] * S, O[1] + sn[1] * S, "var(--ink)", { w: 2.6, head: 9 });
      g += dotMark(O[0], O[1], "var(--ink)", 2.4);
      const lv = L > 1e-9 ? [v[0] / L, v[1] / L] : [1, 0];
      g += label(X(v) + 15 * lv[0], Y(v) - 15 * lv[1] + 5, "v", { size: 17 * k, color: "var(--s1)" });
      g += label(O[0] + sn[0] * S * 0.55 - pr[0] * 17 * away, O[1] + sn[1] * S * 0.55 - pr[1] * 17 * away + 5, "n", { size: 17 * k });
      layer.innerHTML = g;
      hs.forEach((h) => h.update());
      const ang = L > 1e-9 ? deg(Math.acos(clamp(t / L, -1, 1))) : 0;
      out.innerHTML = readout([
        `‖v‖ = ${fmt(L)}, ⟨v, n⟩ = ${fmt(t)}; the angle between v and n is ${fmt(ang, 1)}°`,
        `Cauchy–Schwarz: −‖v‖ = ${fmt(-L)} ≤ ⟨v, n⟩ = ${fmt(t)} ≤ ‖v‖ = ${fmt(L)}${Math.abs(Math.abs(t) - L) < 5e-4 ? " (equality: v lies on the line through n)" : ""}`,
        `perpendicular part v<sub>⊥</sub> = v − ⟨v, n⟩n = ${vec(r)}, with ⟨v<sub>⊥</sub>, n⟩ = ${fmt(dot(r, n))} and ⟨v, n⟩² + ‖v<sub>⊥</sub>‖² = ${fmt(t * t + lr * lr)} = ‖v‖²`,
      ]);
    }

    function drawAverage(layer, out, O, S, colors) {
      const { k: ls, subMin } = labelScale(layer.ownerSVGElement, W); // ls: label scale (k indexes the arrows below)
      const sum = st.raw.reduce((a, b) => a + b, 0), even = sum < 1e-9;
      const al = st.raw.map((w) => (even ? 1 / 3 : w / sum));
      const vb = [0, 1].map((i) => al.reduce((acc, a, k) => acc + a * st.pts[k][i], 0));
      const ds = st.pts.map((p) => norm([p[0] - st.c[0], p[1] - st.c[1]])), Rm = Math.max(...ds), far = ds.indexOf(Rm);
      const mid = al.reduce((acc, a, k) => acc + a * ds[k], 0), dvb = norm([vb[0] - st.c[0], vb[1] - st.c[1]]);
      const X = (p) => O[0] + S * p[0], Y = (p) => O[1] - S * p[1];
      let g = seg(0, O[1], W, O[1], "var(--line)", { w: 1 }) + seg(O[0], 0, O[0], H, "var(--line)", { w: 1 });
      g += `<circle cx="${f1(X(st.c))}" cy="${f1(Y(st.c))}" r="${f1(S * Rm)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.3;stroke-dasharray:6 4"/>`;
      st.pts.forEach((p, k) => { g += seg(X(st.c), Y(st.c), X(p), Y(p), k === far ? "var(--ink-2)" : "var(--ink-3)", { w: k === far ? 1.4 : 1, dash: k === far ? "" : "3 3" }); });
      const fp = st.pts[far];
      if (Rm > 0.3) { // the farthest distance, d_max
        const ex = X(fp) - X(st.c), ey = Y(fp) - Y(st.c), el = Math.hypot(ex, ey);
        // near the far end of the segment, on the side away from the origin (where O, v̄ and the arrows sit)
        const mx = X(st.c) + 0.85 * ex, my = Y(st.c) + 0.85 * ey, pq = (ey * (mx - O[0]) - ex * (my - O[1])) >= 0 ? 1 : -1;
        g += label(mx + (pq * 14 * ey) / el, my - (pq * 14 * ex) / el + 5, `d<tspan dy="4" style="font-size:${f1(Math.max(10, subMin))}px">max</tspan>`, { size: 14 * ls, color: "var(--ink-2)" });
      }
      st.pts.forEach((p, k) => {
        g += arrow(O[0], O[1], X(p), Y(p), colors[k], { w: 2.2 });
        const L = norm(p) || 1;
        g += label(X(p) + 16 * (p[0] / L), Y(p) - 16 * (p[1] / L) + 5, `v${"₁₂₃"[k]}`, { size: 15 * ls, color: colors[k] });
      });
      g += arrow(O[0], O[1], X(vb), Y(vb), "var(--ink)", { w: 3 });
      g += seg(X(st.c), Y(st.c), X(vb), Y(vb), "var(--ink)", { w: 1.4 });
      g += dotMark(X(vb), Y(vb), "var(--ink)", 4);
      const lvb = norm(vb) || 1;
      g += label(X(vb) - 14 * (vb[1] / lvb) - 4, Y(vb) - 14 * (vb[0] / lvb) + 2, "v̄", { size: 17 * ls });
      // c: a cross (the handle sits on it)
      g += seg(X(st.c) - 9, Y(st.c) - 9, X(st.c) + 9, Y(st.c) + 9, "var(--ink)", { w: 1.6 }) + seg(X(st.c) - 9, Y(st.c) + 9, X(st.c) + 9, Y(st.c) - 9, "var(--ink)", { w: 1.6 });
      g += label(X(st.c) + 15, Y(st.c) - 12, "c", { size: 16 * ls });
      g += dotMark(O[0], O[1], "var(--ink)", 2.4) + label(O[0] - 10, O[1] + 17, "O", { size: 13 * ls, italic: false });
      layer.innerHTML = g;
      hs.forEach((h) => h.update());
      box.querySelectorAll("output").forEach((o, k) => { o.textContent = `p${"₁₂₃"[k]} = ${al[k].toFixed(2)}`; });
      out.innerHTML = readout([
        `probability weights p = (${al.map((a) => a.toFixed(2)).join(", ")}), adding up to 1${even ? " (all sliders at 0: equal weights used)" : ""}`,
        `v̄ = p₁v₁ + p₂v₂ + p₃v₃ = ${vec(vb)}`,
        `distances to c: ${ds.map((x) => fmt(x)).join(", ")}; the farthest is d<sub>max</sub> = ${fmt(Rm)}`,
        `‖v̄ − c‖ = ${fmt(dvb)} ≤ Σ pₖ‖vₖ − c‖ = ${fmt(mid)} ≤ d<sub>max</sub> = ${fmt(Rm)}`,
      ]);
    }

    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-view]");
      if (!b || b.dataset.view === st.mode) return;
      st.mode = b.dataset.view;
      build();
    });
    redrawOnResize(box, () => draw());
    build();
  };
})(globalThis.RL = globalThis.RL || {});
