/* Stage 3 overlay, Part 20 (proof toolbox): probability as mass. Registers "mass-line".
   mass-line: a density on a line with its CDF below it. A window [a, b] (drag it, drag its edges, or use the sliders)
   shows its mass twice, as the area on top and as the rise F(b) − F(a) below. "Given the window" rescales the kept
   mass to total 1 and marks the conditional mean. A slider λ mixes two laws, q = (1 − λ)q0 + λq1:
     q0, a skewed law on t ≥ 0 with density t·e^(−t/S)/S², S = 1.2 (mean 2S = 2.4);
     q1, a normal bump with mean 7 and spread 0.7.
   Every number is an exact formula (the normal CDF through erf, Abramowitz–Stegun 7.1.26, error below 1.5e−7),
   not a sample. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const fmt = (v, d = 3) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);

  // ---------- the two laws: density f, CDF F and partial mean M(t) = ∫ u f(u) du up to t ----------
  const S = 1.2, MU = 7, SD = 0.7, ROOT2PI = Math.sqrt(2 * Math.PI);
  function erf(x) {
    const s = x < 0 ? -1 : 1, z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
    const p = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return s * (1 - p * Math.exp(-z * z));
  }
  const law0 = {
    f: (t) => (t <= 0 ? 0 : (t / (S * S)) * Math.exp(-t / S)),
    F: (t) => (t <= 0 ? 0 : 1 - Math.exp(-t / S) * (1 + t / S)),
    M: (t) => (t <= 0 ? 0 : 2 * S - S * Math.exp(-t / S) * ((t / S) ** 2 + (2 * t) / S + 2)),
    mean: 2 * S,
  };
  const law1 = {
    f: (t) => Math.exp(-0.5 * ((t - MU) / SD) ** 2) / (SD * ROOT2PI),
    F: (t) => 0.5 * (1 + erf((t - MU) / (SD * Math.SQRT2))),
    M: (t) => MU * law1.F(t) - SD * SD * law1.f(t),
    mean: MU,
  };
  const mix = (lam, key) => (t) => (1 - lam) * law0[key](t) + lam * law1[key](t);

  demos["mass-line"] = function (host) {
    // Two layouts: 600 units wide, and 340 units wide for a narrow column (a phone), so that the labels keep about
    // their CSS size on screen there. The layout is chosen from the host's width and chosen again on resize.
    const H = 420, TOP = 40, BASE = 204, CT = 272, CB = 382, T1 = 12, YMAX = 0.62;
    let W = 600, L = 54, R = 584, narrow = false;
    const layout = () => {
      narrow = host.clientWidth > 0 && host.clientWidth < 520;
      [W, L, R] = narrow ? [340, 34, 330] : [600, 54, 584];
    };
    const st = { a: 5.5, b: 8, lam: 0.3, cond: false };
    const x = (t) => L + (t / T1) * (R - L);
    const tAt = (px) => ((px - L) / (R - L)) * T1;
    const yD = (v) => BASE - (Math.min(Math.max(v, 0), YMAX) / YMAX) * (BASE - TOP);
    const yC = (v) => CB - v * (CB - CT);
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A density on a line with its CDF below it. A shaded window shows its mass as an area and as a rise of the CDF; the window can be conditioned on, and the density is a mixture of two laws with weight lambda."></svg>
      <div class="fig-knobs">
        <label class="fig-knob"><span>a</span><input type="range" min="0" max="12" step="0.05" value="${st.a}" data-k="a" aria-label="Window start a"><output></output></label>
        <label class="fig-knob"><span>b</span><input type="range" min="0" max="12" step="0.05" value="${st.b}" data-k="b" aria-label="Window end b"><output></output></label>
        <label class="fig-knob"><span>λ</span><input type="range" min="0" max="1" step="0.01" value="${st.lam}" data-k="lam" aria-label="Mixture weight lambda"><output></output></label>
      </div>
      <div class="fig-buttons"><div class="seg" role="group" aria-label="Average over">
        <button type="button" data-cond="0" class="on" aria-pressed="true">Whole law</button>
        <button type="button" data-cond="1" aria-pressed="false">Given the window</button>
      </div></div>
      <p class="ml-read" aria-live="polite" style="margin:8px 0 0;font:14px/1.5 var(--font);color:var(--ink-2);text-align:center"></p>`;
    const svg = host.querySelector("svg"), read = host.querySelector(".ml-read");
    const inputs = [...host.querySelectorAll("input[data-k]")];

    const path = (fn, t0, t1, fy, n = 240) => {
      let d = "";
      for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; d += `${i ? "L" : "M"}${x(t).toFixed(1)} ${fy(fn(t)).toFixed(1)}`; }
      return d;
    };

    function draw() {
      layout();
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const { a, b, lam, cond } = st, f = mix(lam, "f"), F = mix(lam, "F"), M = mix(lam, "M");
      const mass = F(b) - F(a), m0 = law0.F(b) - law0.F(a), m1 = law1.F(b) - law1.F(a);
      const mean = (1 - lam) * law0.mean + lam * law1.mean, cmean = mass > 1e-12 ? (M(b) - M(a)) / mass : NaN;
      let g = "";
      // ---- top panel: densities and the window ----
      g += `<text class="note" x="${L}" y="${TOP - 22}">${narrow ? "density of q = (1 − λ)q₀ + λq₁" : "density of q = (1 − λ)·q₀ + λ·q₁: mass per unit length"}</text>`;
      for (const v of [0.2, 0.4, 0.6]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${yD(v)}" y2="${yD(v)}"/><text class="tick" x="${L - 8}" y="${yD(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`;
      g += `<rect x="${x(a)}" y="${TOP - 8}" width="${x(b) - x(a)}" height="${BASE - TOP + 8}" style="fill:var(--band-fill)"/>`;
      g += `<path d="M${x(a)} ${BASE}${path(f, a, b, yD, 120).replace(/^M/, "L")}L${x(b)} ${BASE}Z" style="fill:var(--band);fill-opacity:0.35;stroke:none"/>`;
      g += `<path class="curve" d="${path(law0.f, 0, T1, yD)}" style="stroke:var(--arm0);stroke-width:1.4;stroke-dasharray:5 4"/>`;
      g += `<path class="curve" d="${path(law1.f, 3.5, T1, yD)}" style="stroke:var(--arm1);stroke-width:1.4;stroke-dasharray:5 4"/>`;
      g += `<path class="curve" d="${path(f, 0, T1, yD)}"/>`;
      g += `<text class="note halo" x="${x(2.3)}" y="${yD(law0.f(S)) - 6}" style="fill:var(--arm0-ink)">q₀</text>`;
      // q₁ centered just above its peak, so that it stays clear of the window's edge lines at both widths
      g += `<text class="note halo" x="${x(MU)}" y="${yD(law1.f(MU)) - 7}" text-anchor="middle" style="fill:var(--arm1-ink)">q₁</text>`;
      if (cond && mass > 1e-9) {
        // the conditioned density f/mass on the window, clipped at the top of the panel when it is taller
        g += `<path class="curve" d="${path((t) => f(t) / mass, a, b, yD, 120)}" style="stroke:var(--band-ink);stroke-dasharray:3 3"/>`;
        g += `<line x1="${x(cmean)}" x2="${x(cmean)}" y1="${TOP - 8}" y2="${BASE}" style="stroke:var(--band-ink);stroke-width:2"/>`;
        const lx = Math.min(Math.max(x(cmean), L + 72), R - 72); // keep the centered label inside the frame
        g += `<text class="note halo" x="${lx}" y="${TOP - 10}" text-anchor="middle" style="fill:var(--band-ink)">mean given the window</text>`;
      }
      g += `<line class="ref-line" x1="${x(mean)}" x2="${x(mean)}" y1="${TOP + 8}" y2="${BASE}"/>`;
      g += `<text class="note halo" x="${x(mean) + 4}" y="${TOP + 20}">mean of q</text>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${BASE}" y2="${BASE}"/>`;
      for (let t = 0; t <= T1; t += 2) g += `<text class="tick" x="${x(t)}" y="${BASE + 18}" text-anchor="middle">${t}</text>`;
      g += `<text class="tick" x="${R}" y="${BASE + 34}" text-anchor="end">t</text>`;
      // the window's edges and handles (drag targets)
      g += `<rect data-drag="move" x="${x(a)}" y="${TOP - 8}" width="${x(b) - x(a)}" height="${BASE - TOP + 8}" style="fill:transparent;cursor:grab;touch-action:none"/>`;
      for (const [k, t] of [["a", a], ["b", b]]) {
        g += `<line x1="${x(t)}" x2="${x(t)}" y1="${TOP - 8}" y2="${BASE}" style="stroke:var(--band-ink);stroke-width:2"/>
          <g data-drag="${k}" style="cursor:ew-resize;touch-action:none"><rect x="${x(t) - 9}" y="${TOP - 14}" width="18" height="${BASE - TOP + 14}" style="fill:transparent"/>
          <circle cx="${x(t)}" cy="${BASE}" r="6" style="fill:var(--surface);stroke:var(--band-ink);stroke-width:2"/></g>
          <text class="tick halo" x="${x(t)}" y="${BASE - 10}" text-anchor="middle" style="fill:var(--band-ink)">${k}</text>`;
      }
      // ---- bottom panel: the CDF ----
      g += `<text class="note" x="${L}" y="${CT - 18}">${narrow ? "CDF of q: F(t) = Pr(X ≤ t)" : "CDF of q: F(t) = Pr(X ≤ t), the mass at or left of t"}</text>`;
      g += `<rect x="${x(a)}" y="${CT}" width="${x(b) - x(a)}" height="${CB - CT}" style="fill:var(--band-fill)"/>`;
      for (const v of [0, 0.5, 1]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${yC(v)}" y2="${yC(v)}"/><text class="tick" x="${L - 8}" y="${yC(v) + 4}" text-anchor="end">${v}</text>`;
      g += `<path class="curve" d="${path(F, 0, T1, yC)}"/>`;
      g += `<line class="ref-line" x1="${L}" x2="${x(a)}" y1="${yC(F(a))}" y2="${yC(F(a))}"/><line class="ref-line" x1="${L}" x2="${x(b)}" y1="${yC(F(b))}" y2="${yC(F(b))}"/>`;
      g += `<line x1="${L + 6}" x2="${L + 6}" y1="${yC(F(a))}" y2="${yC(F(b))}" style="stroke:var(--band-ink);stroke-width:4"/>`;
      g += `<text class="note halo" x="${L + 14}" y="${(yC(F(a)) + yC(F(b))) / 2 + 4}" style="fill:var(--band-ink)">F(b) − F(a) = ${fmt(mass)}</text>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${CB}" y2="${CB}"/>`;
      for (let t = 0; t <= T1; t += 2) g += `<text class="tick" x="${x(t)}" y="${CB + 18}" text-anchor="middle">${t}</text>`;
      svg.innerHTML = g;

      const lam2 = lam.toFixed(2), one2 = (1 - lam).toFixed(2);
      read.innerHTML = `Window [${a.toFixed(2)}, ${b.toFixed(2)}]: mass F(b) − F(a) = <b>${fmt(mass)}</b> = ${one2} × ${fmt(m0)} + ${lam2} × ${fmt(m1)} (masses under q₀ and q₁).<br>`
        + `Mean of q = ${one2} × ${fmt(law0.mean, 2)} + ${lam2} × ${fmt(law1.mean, 2)} = <b>${fmt(mean, 2)}</b>.`
        + (cond ? ` Mean given the window = <b>${Number.isFinite(cmean) ? fmt(cmean, 2) : "undefined (no mass)"}</b>.` : "");
      inputs.forEach((inp) => { inp.value = st[inp.dataset.k]; inp.nextElementSibling.textContent = st[inp.dataset.k].toFixed(2); });
    }

    // keep 0 ≤ a < b ≤ 12 with a window at least 0.2 wide; the end being moved pushes the other one
    function set(k, v) {
      const GAP = 0.2;
      if (k === "lam") st.lam = Math.min(1, Math.max(0, v));
      else if (k === "a") { st.a = Math.min(Math.max(0, v), T1 - GAP); if (st.b < st.a + GAP) st.b = st.a + GAP; }
      else if (k === "b") { st.b = Math.max(Math.min(T1, v), GAP); if (st.a > st.b - GAP) st.a = st.b - GAP; }
      draw();
    }
    host.querySelector(".fig-knobs").addEventListener("input", (e) => { const k = e.target.dataset.k; if (k) set(k, +e.target.value); });
    host.querySelector(".seg").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      st.cond = btn.dataset.cond === "1";
      host.querySelectorAll(".seg button").forEach((x) => { const on = x === btn; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      draw();
    });

    // dragging: the edges move one end, the body moves the whole window
    let drag = null;
    const pointT = (e) => { const r = svg.getBoundingClientRect(); return tAt(((e.clientX - r.left) / r.width) * W); };
    svg.addEventListener("pointerdown", (e) => {
      const part = e.target.closest("[data-drag]");
      if (!part) return;
      e.preventDefault();
      drag = { what: part.dataset.drag, t0: pointT(e), a0: st.a, b0: st.b };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const t = pointT(e);
      if (drag.what === "a") set("a", t);
      else if (drag.what === "b") set("b", t);
      else {
        const w = drag.b0 - drag.a0, shift = Math.min(Math.max(t - drag.t0, -drag.a0), T1 - drag.b0);
        st.a = drag.a0 + shift; st.b = st.a + w; draw();
      }
    });
    const stop = () => { drag = null; };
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
