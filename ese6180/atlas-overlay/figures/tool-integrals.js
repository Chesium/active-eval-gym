/* Stage 3 overlay, Part 20 (proof toolbox): differentiating integrals. Registers "moving-edge".
   moving-edge: the area A(b) = ∫₀ᵇ f(t) dt under the Rayleigh density f(t) = t·e^(−t²/2) (σ = 1), so that
   A(b) = 1 − e^(−b²/2), the radial CDF. Moving the edge from b to b + Δb adds the sliver ΔA = A(b + Δb) − A(b), drawn
   next to the rectangle of height f(b). Below, A as a function of the edge, with the secant over [b, b + Δb]
   (slope ΔA/Δb) and the tangent at b (slope f(b)). The readout lists ΔA/Δb for Δb = 1, 0.1, 0.01 and 0.001 at the
   current b: the ratios approach f(b), with an error roughly proportional to Δb. All values are exact formulas. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const fmt = (v, d = 3) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
  const f = (t) => t * Math.exp(-t * t / 2), A = (t) => -Math.expm1(-t * t / 2);
  const STEPS = [1, 0.5, 0.1, 0.01];

  demos["moving-edge"] = function (host) {
    // Two layouts: 600 units wide, and 340 units wide for a narrow column (a phone), so that the labels keep about
    // their CSS size on screen there. The layout is chosen from the host's width and chosen again on resize.
    const H = 410, TOP = 40, BASE = 204, AT = 268, AB = 378, T1 = 4, YMAX = 0.68;
    let W = 600, L = 54, R = 584, narrow = false;
    const layout = () => {
      narrow = host.clientWidth > 0 && host.clientWidth < 520;
      [W, L, R] = narrow ? [340, 34, 330] : [600, 54, 584];
    };
    const st = { b: 1.5, d: 0.5 };
    const x = (t) => L + (t / T1) * (R - L), tAt = (px) => ((px - L) / (R - L)) * T1;
    const yF = (v) => BASE - (v / YMAX) * (BASE - TOP), yA = (v) => AB - v * (AB - AT);
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The area under a density up to a movable edge b, the sliver added when the edge moves by delta b, and below it the area as a function of the edge with its secant and tangent"></svg>
      <div class="fig-knobs"><label class="fig-knob"><span>b</span><input type="range" min="0.05" max="3" step="0.01" value="${st.b}" aria-label="Position of the edge b"><output></output></label></div>
      <div class="fig-buttons"><span aria-hidden="true" style="align-self:center;font:italic 18px var(--serif);color:var(--ink)">Δb</span><div class="seg" role="group" aria-label="Step delta b">${STEPS.map((d) => `<button type="button" data-d="${d}" aria-label="delta b = ${d}"${d === st.d ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${d}</button>`).join("")}</div></div>
      <p class="me-read" aria-live="polite" style="margin:8px 0 0;font:14px/1.5 var(--font);color:var(--ink-2);text-align:center"></p>`;
    const svg = host.querySelector("svg"), read = host.querySelector(".me-read"), input = host.querySelector("input");

    const curve = (fn, t0, t1, fy, n = 200) => {
      let d = "";
      for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; d += `${i ? "L" : "M"}${x(t).toFixed(1)} ${fy(fn(t)).toFixed(1)}`; }
      return d;
    };
    const under = (t0, t1, n = 120) => `M${x(t0).toFixed(1)} ${BASE}${curve(f, t0, t1, yF, n).replace(/^M/, "L")}L${x(t1).toFixed(1)} ${BASE}Z`;

    function draw() {
      layout();
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const { b, d } = st, e = b + d, dA = A(e) - A(b), ratio = dA / d;
      let g = "";
      // ---- top: the density, the area up to b, the sliver and the rectangle of height f(b) ----
      g += `<text class="note" x="${L}" y="${TOP - 22}">${narrow ? "area under f(t) = t·exp(−t²/2) up to b" : "area under f(t) = t·exp(−t²/2) from 0 to the edge b"}</text>`;
      for (const v of [0.2, 0.4, 0.6]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${yF(v)}" y2="${yF(v)}"/><text class="tick" x="${L - 8}" y="${yF(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`;
      g += `<path class="region" d="${under(0, b)}"/>`;
      g += `<path d="${under(b, e, 60)}" style="fill:var(--band-fill);stroke:var(--band);stroke-width:1.5"/>`;
      g += `<rect x="${x(b)}" y="${yF(f(b))}" width="${x(e) - x(b)}" height="${BASE - yF(f(b))}" style="fill:none;stroke:var(--ink-2);stroke-width:1.2;stroke-dasharray:4 3"/>`;
      g += `<path class="curve" d="${curve(f, 0, T1, yF)}"/>`;
      g += `<text class="note halo" x="${Math.max(x(b / 2), L + 50)}" y="${BASE - 10}" text-anchor="middle">A(b) = ${fmt(A(b), 4)}</text>`;
      g += `<line x1="${x(b)}" x2="${x(b)}" y1="${TOP - 8}" y2="${BASE}" style="stroke:var(--edge);stroke-width:2"/>`;
      g += `<g data-drag="b" style="cursor:ew-resize;touch-action:none"><rect x="${x(b) - 10}" y="${TOP - 14}" width="20" height="${BASE - TOP + 14}" style="fill:transparent"/>
        <circle cx="${x(b)}" cy="${TOP - 8}" r="7" style="fill:var(--surface);stroke:var(--edge);stroke-width:2"/></g>`;
      g += `<text class="tick halo" x="${x(b) - 12}" y="${TOP - 4}" text-anchor="end">b</text>`;
      if (e <= T1) g += `<text class="tick halo" x="${x(e) + 6}" y="${Math.min(yF(f(b)), yF(f(e))) - 6}">b + Δb</text>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${BASE}" y2="${BASE}"/>`;
      for (let t = 0; t <= T1; t++) g += `<text class="tick" x="${x(t)}" y="${BASE + 18}" text-anchor="middle">${t}</text>`;
      g += `<text class="tick" x="${R}" y="${BASE + 34}" text-anchor="end">t</text>`;
      // ---- bottom: the area as a function of the edge, secant and tangent ----
      g += `<text class="note" x="${L}" y="${AT - 18}">${narrow ? "area A(t): secant ΔA/Δb, tangent f(b)" : "the area A(t) as the edge moves: secant slope ΔA/Δb, tangent slope f(b)"}</text>`;
      for (const v of [0, 0.5, 1]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${yA(v)}" y2="${yA(v)}"/><text class="tick" x="${L - 8}" y="${yA(v) + 4}" text-anchor="end">${v}</text>`;
      g += `<path class="curve" d="${curve(A, 0, T1, yA)}"/>`;
      const span = 0.7, clipT = (t) => Math.min(Math.max(t, 0), T1);
      const sec = (t) => A(b) + ratio * (t - b), tan = (t) => A(b) + f(b) * (t - b);
      const s0 = clipT(b - span), s1 = clipT(Math.max(e, b) + span);
      g += `<line x1="${x(s0)}" y1="${yA(sec(s0))}" x2="${x(s1)}" y2="${yA(sec(s1))}" style="stroke:var(--band-ink);stroke-width:1.6;stroke-dasharray:6 4"/>`;
      const u0 = clipT(b - span), u1 = clipT(b + span);
      g += `<line x1="${x(u0)}" y1="${yA(tan(u0))}" x2="${x(u1)}" y2="${yA(tan(u1))}" style="stroke:var(--edge);stroke-width:1.8"/>`;
      g += `<circle cx="${x(b)}" cy="${yA(A(b))}" r="4.5" style="fill:var(--surface);stroke:var(--edge);stroke-width:2"/>`;
      if (e <= T1) g += `<circle cx="${x(e)}" cy="${yA(A(e))}" r="4.5" style="fill:var(--surface);stroke:var(--band-ink);stroke-width:2"/>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${AB}" y2="${AB}"/>`;
      for (let t = 0; t <= T1; t++) g += `<text class="tick" x="${x(t)}" y="${AB + 18}" text-anchor="middle">${t}</text>`;
      svg.innerHTML = g;

      const list = [1, 0.1, 0.01, 0.001].map((h) => `${fmt((A(b + h) - A(b)) / h, 4)} (Δb = ${h})`).join(", ");
      read.innerHTML = `Edge b = ${b.toFixed(2)}, step Δb = ${d}: sliver ΔA = ${fmt(dA, 5)}, rectangle f(b)·Δb = ${fmt(f(b) * d, 5)}, ratio ΔA/Δb = <b>${fmt(ratio, 4)}</b>, height f(b) = <b>${fmt(f(b), 4)}</b>.<br>`
        + `At this b, ΔA/Δb = ${list}: the ratio tends to f(b).`;
      input.value = b;
      input.nextElementSibling.textContent = b.toFixed(2);
    }

    input.addEventListener("input", () => { st.b = +input.value; draw(); });
    host.querySelector(".seg").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      st.d = +btn.dataset.d;
      host.querySelectorAll(".seg button").forEach((x) => { const on = x === btn; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      draw();
    });
    let drag = false;
    const pointT = (e) => { const r = svg.getBoundingClientRect(); return tAt(((e.clientX - r.left) / r.width) * W); };
    svg.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("[data-drag]")) return;
      e.preventDefault();
      drag = true;
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      st.b = Math.round(Math.min(3, Math.max(0.05, pointT(e))) * 100) / 100;
      draw();
    });
    const stop = () => { drag = false; };
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
    // redraw when the column crosses the narrow/wide boundary (a phone turned, a window resized)
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => {
        if (!host.isConnected) return void ro.disconnect();
        const was = narrow;
        layout();
        if (narrow !== was) draw();
      });
      ro.observe(host);
    }
    draw();
  };
})(globalThis.RL = globalThis.RL || {});
