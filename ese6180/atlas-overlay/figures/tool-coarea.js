/* Stage 3 overlay, Part 20 (proof toolbox): the 1D coarea formula. Registers "coarea-1d".
   A cost J(θ) over θ ∈ [0, 1] with the density ρ(θ) = 6θ(1 − θ). The reader moves a cost window [τ, τ + dτ]; its
   preimage on the θ axis is found by bisection, and its mass is computed two ways: exactly, from the CDF of ρ over
   the preimage intervals, and by the sum formula Σ ρ(θ*)/|J'(θ*)| · dτ over the roots θ* of J = τ + dτ/2.
   Two curves: "hump" (smooth, up to three roots, two critical points) and "plateau" (flat on [0.45, 0.6]). */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const TAU = 2 * Math.PI;
  const rho = (t) => (t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t));
  const cdf = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const cube = (t) => (t > 0 ? t * t * t : 0);
  const sq = (t) => (t > 0 ? t * t : 0);
  const CURVES = {
    hump: {
      name: "a hump",
      J: (t) => 0.5 + 0.3 * Math.sin(TAU * (t - 0.1)) + 0.25 * t,
      dJ: (t) => 0.6 * Math.PI * Math.cos(TAU * (t - 0.1)) + 0.25,
      plateau: null,
    },
    plateau: {
      name: "a plateau",
      J: (t) => 0.6 + 6 * (cube(t - 0.6) - cube(0.45 - t)),
      dJ: (t) => 18 * (sq(t - 0.6) + sq(0.45 - t)),
      plateau: { lo: 0.45, hi: 0.6, level: 0.6, mass: cdf(0.6) - cdf(0.45) },
    },
  };
  const N = 1600; // grid for locating crossings; each crossing is then refined by bisection
  const fmt = (v, d = 3) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);

  // The point where J crosses `level` between a and b (J(a) − level and J(b) − level have opposite signs).
  function bisect(J, level, a, b) {
    let fa = J(a) - level;
    for (let i = 0; i < 60; i++) {
      const m = 0.5 * (a + b), fm = J(m) - level;
      if (fm === 0) return m;
      if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m;
    }
    return 0.5 * (a + b);
  }

  // The preimage {θ : lo ≤ J(θ) ≤ hi} as a list of intervals [l, r].
  function preimage(J, lo, hi) {
    const inside = (v) => v >= lo && v <= hi;
    const out = [];
    let start = null, prev = 0, pv = J(0);
    if (inside(pv)) start = 0;
    for (let i = 1; i <= N; i++) {
      const t = i / N, v = J(t);
      if (start === null && inside(v)) start = bisect(J, pv < lo ? lo : hi, prev, t);
      else if (start !== null && !inside(v)) { out.push([start, bisect(J, v < lo ? lo : hi, prev, t)]); start = null; }
      prev = t; pv = v;
    }
    if (start !== null) out.push([start, 1]);
    return out;
  }

  // Roots of J = level, with the slope there.
  function roots(c, level) {
    const out = [];
    let prev = 0, pv = c.J(0) - level;
    for (let i = 1; i <= N; i++) {
      const t = i / N, v = c.J(t) - level;
      // a strict change of sign, or a grid point exactly on the level (counted once per run of zeros)
      if ((v === 0 && pv !== 0) || (v < 0 && pv > 0) || (v > 0 && pv < 0)) {
        const r = v === 0 ? t : bisect(c.J, level, prev, t);
        if (!out.length || r - out[out.length - 1].t > 1e-9) out.push({ t: r, slope: c.dJ(r) });
      }
      prev = t; pv = v;
    }
    return out;
  }

  // Phone widths: a narrower drawing (360 units instead of 640), so that 13-unit labels stay about 11 px on screen.
  const isNarrow = (host) => host.clientWidth > 0 && host.clientWidth < 520;
  function redrawOnWidth(host, redraw) {
    if (typeof ResizeObserver === "undefined") return;
    let last = isNarrow(host);
    new ResizeObserver(() => { const now = isNarrow(host); if (now !== last) { last = now; redraw(); } }).observe(host);
  }

  demos["coarea-1d"] = function (host, arg) {
    // the default window sits near the top of the hump, where the slope is small and the preimage wide
    // ([0.87, 0.88]: each root's preimage is about 0.017 wide, against 0.005 to 0.0075 for the same width at τ = 0.5)
    const st = { curve: arg === "plateau" ? "plateau" : "hump", tau: 0.87, dtau: 0.01 };
    const T = 26, B = 250, DT = 292, DB = 372, H = 404;
    let W = 640, L = 64, R = 616, narrow = false;
    const x = (t) => L + t * (R - L), y = (v) => B - v * (B - T), yd = (r) => DB - (r / 1.6) * (DB - DT);
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A cost J of a parameter theta, a cost window and its preimage; below, the density of theta with the preimage mass shaded"></svg>
      <div class="fig-buttons"><div class="seg" role="group" aria-label="The cost curve">${Object.entries(CURVES).map(([k, c]) => `<button type="button" data-curve="${k}">${c.name}</button>`).join("")}</div></div>
      <div class="fig-knobs">
        <label class="fig-knob"><span>τ</span><input type="range" min="0" max="0.99" step="0.005" data-k="tau" aria-label="Lower end of the cost window, tau"><output></output></label>
        <label class="fig-knob"><span>dτ</span><input type="range" min="0.002" max="0.12" step="0.002" data-k="dtau" aria-label="Width of the cost window, d tau"><output></output></label>
      </div>
      <div class="fig-readout" aria-live="polite" style="margin:8px auto 0;max-width:600px;font:14px/1.5 var(--font);color:var(--ink-2)"></div>`;
    const svg = host.querySelector("svg"), readout = host.querySelector(".fig-readout");
    const inputs = host.querySelectorAll("input[data-k]");

    function draw() {
      narrow = isNarrow(host);
      W = narrow ? 360 : 640; L = narrow ? 56 : 64; R = W - (narrow ? 20 : 24);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const c = CURVES[st.curve], lo = st.tau, hi = st.tau + st.dtau, mid = st.tau + st.dtau / 2;
      const pre = preimage(c.J, lo, hi), direct = pre.reduce((s, [l, r]) => s + cdf(r) - cdf(l), 0);
      const pl = !!c.plateau && lo <= c.plateau.level && c.plateau.level <= hi;
      const rs = roots(c, mid).filter((r) => Math.abs(r.slope) > 1e-9);
      const sum = rs.reduce((s, r) => s + (rho(r.t) / Math.abs(r.slope)) * st.dtau, 0);
      let g = "";
      // axes and grid
      for (const v of [0, 0.25, 0.5, 0.75, 1]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${B}"/>
        <text class="axis-name" transform="translate(${narrow ? 12 : 18} ${(T + B) / 2}) rotate(-90)" text-anchor="middle">cost J(θ)</text>`;
      // the window: a horizontal band of costs
      g += `<rect x="${L}" y="${y(hi)}" width="${R - L}" height="${Math.max(1, y(lo) - y(hi))}" style="fill:var(--band-fill)"/>
        <line x1="${L}" x2="${R}" y1="${y(lo)}" y2="${y(lo)}" style="stroke:var(--band);stroke-width:1.2"/>
        <line x1="${L}" x2="${R}" y1="${y(hi)}" y2="${y(hi)}" style="stroke:var(--band);stroke-width:1.2"/>`;
      // the preimage: vertical strips down to the θ axis and through the density panel
      for (const [l, r] of pre) {
        const w = Math.max(1, x(r) - x(l));
        g += `<rect x="${x(l)}" y="${T}" width="${w}" height="${B - T}" style="fill:var(--band-fill)"/>
          <rect x="${x(l)}" y="${B - 5}" width="${w}" height="10" style="fill:var(--band)"/>`;
      }
      // the curve
      let d = "";
      for (let i = 0; i <= 400; i++) { const t = i / 400; d += `${i ? "L" : "M"}${x(t).toFixed(1)} ${y(c.J(t)).toFixed(1)}`; }
      g += `<path class="curve" d="${d}"/>`;
      // roots at the mid-level, with a short tangent showing the slope there
      for (const r of rs) {
        const dx = 0.07, x0 = x(r.t - dx), x1 = x(r.t + dx), y0 = y(mid - r.slope * dx), y1 = y(mid + r.slope * dx);
        g += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" style="stroke:var(--turn);stroke-width:2.6;stroke-linecap:round;opacity:0.85"/>
          <circle cx="${x(r.t).toFixed(1)}" cy="${y(mid).toFixed(1)}" r="4" style="fill:var(--surface);stroke:var(--ink);stroke-width:1.6"/>`;
      }
      if (c.plateau) g += `<text class="note halo" x="${x(narrow ? 0.3 : c.plateau.lo)}" y="${y(c.plateau.level) - (narrow ? 28 : 10)}">${narrow ? "flat: J′ = 0 on an interval" : "flat: J′ = 0 on a whole interval"}</text>`;
      g += `<text class="note halo" x="${R - 4}" y="${y(hi) - 6}" text-anchor="end" style="fill:var(--band-ink)">${narrow ? "window" : "window [τ, τ + dτ]"}</text>`;
      // the density panel
      let dd = "";
      for (let i = 0; i <= 200; i++) { const t = i / 200; dd += `${i ? "L" : "M"}${x(t).toFixed(1)} ${yd(rho(t)).toFixed(1)}`; }
      g += `<path d="${dd}Z" class="region"/><path d="${dd}" class="curve light" style="stroke-width:1.4"/>`;
      for (const [l, r] of pre) {
        let p = `M${x(l).toFixed(1)} ${DB}`;
        const n = Math.max(2, Math.ceil(((r - l) * 200)));
        for (let i = 0; i <= n; i++) { const t = l + ((r - l) * i) / n; p += `L${x(t).toFixed(1)} ${yd(rho(t)).toFixed(1)}`; }
        g += `<path d="${p}L${x(r).toFixed(1)} ${DB}Z" style="fill:var(--band);opacity:0.75"/>`;
      }
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${DB}" y2="${DB}"/><text class="note" x="${L}" y="${DT - 8}">${narrow ? "density ρ(θ); shaded: the window's mass" : "density ρ(θ) = 6θ(1 − θ); shaded: the mass of the preimage"}</text>`;
      for (const t of [0, 0.25, 0.5, 0.75, 1]) g += `<text class="tick" x="${x(t)}" y="${DB + 18}" text-anchor="middle">${t}</text>`;
      g += `<text class="axis-name" x="${R + 9}" y="${DB + 5}">θ</text>`;
      // a transparent layer that takes the pointer and keyboard
      g += `<rect class="hit" x="${L}" y="${T}" width="${R - L}" height="${B - T}" tabindex="0" role="slider" aria-label="Cost window position; arrow keys move it" aria-valuemin="0" aria-valuemax="1" aria-valuenow="${st.tau.toFixed(3)}" style="cursor:ns-resize"/>`;
      svg.innerHTML = g;
      inputs.forEach((inp) => { inp.value = st[inp.dataset.k]; inp.nextElementSibling.textContent = fmt(st[inp.dataset.k]); });
      host.querySelectorAll("[data-curve]").forEach((b) => b.classList.toggle("on", b.dataset.curve === st.curve));

      // the readout
      const widths = pre.map(([l, r]) => fmt(r - l, 4)).join(", ");
      const per = rs.map((r) => `θ* = ${fmt(r.t)}: ρ = ${fmt(rho(r.t))}, |J′| = ${fmt(Math.abs(r.slope))}, ρ/|J′|·dτ = ${fmt((rho(r.t) / Math.abs(r.slope)) * st.dtau, 4)}`);
      let html = `<p style="margin:0 0 4px">Window [${fmt(lo)}, ${fmt(hi)}]: preimage of ${pre.length} interval${pre.length === 1 ? "" : "s"}${pre.length ? ` (width${pre.length === 1 ? "" : "s"} ${widths})` : ""}.</p>`;
      const sumText = pl ? "does not apply" : rs.length ? fmt(sum, 5) : "0 (no root)";
      html += `<p style="margin:0 0 4px"><b>Mass, integrated directly:</b> ${fmt(direct, 5)}. <b>Sum formula</b> at the mid-level ${fmt(mid)}: ${sumText}${direct > 0 && rs.length && !pl ? ` (ratio ${fmt(sum / direct, 3)})` : ""}.</p>`;
      if (per.length && !pl) html += `<ul style="margin:0;padding-left:1.2em">${per.map((s) => `<li>${s}</li>`).join("")}</ul>`;
      if (pl) html += `<p style="margin:4px 0 0;color:var(--err-ink)">The window contains the plateau level ${c.plateau.level}. Its preimage contains the whole flat interval, so its mass is at least ${fmt(c.plateau.mass, 4)} however thin the window is. The cost has an atom there and no density, and the sum formula does not apply.</p>`;
      else if (!c.plateau && rs.some((r) => Math.abs(r.slope) < 0.15)) html += `<p style="margin:4px 0 0">A root sits where the curve is nearly flat: a thin cost window has a wide preimage there, and that root carries most of the mass.</p>`;
      readout.innerHTML = html;
    }

    function setTau(v) { st.tau = Math.max(0, Math.min(1 - st.dtau, Math.round(v / 0.005) * 0.005)); draw(); }
    host.addEventListener("input", (e) => {
      const k = e.target.dataset?.k;
      if (!k) return;
      st[k] = +e.target.value;
      if (st.tau + st.dtau > 1) st.tau = 1 - st.dtau;
      draw();
    });
    host.querySelector(".fig-buttons").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-curve]");
      if (b) { st.curve = b.dataset.curve; draw(); }
    });
    // drag the window: the pointer's height sets the window's centre
    const toValue = (ev) => {
      const box = svg.getBoundingClientRect(), py = ((ev.clientY - box.top) / box.height) * H;
      return (B - py) / (B - T) - st.dtau / 2;
    };
    let dragging = false;
    svg.addEventListener("pointerdown", (ev) => {
      if (!ev.target.classList.contains("hit")) return;
      dragging = true;
      svg.setPointerCapture(ev.pointerId);
      setTau(toValue(ev));
    });
    svg.addEventListener("pointermove", (ev) => { if (dragging) setTau(toValue(ev)); });
    svg.addEventListener("pointerup", () => { dragging = false; });
    svg.addEventListener("keydown", (ev) => {
      if (!ev.target.classList.contains("hit")) return;
      const step = ev.shiftKey ? 0.05 : 0.005;
      if (ev.key === "ArrowUp" || ev.key === "ArrowRight") { ev.preventDefault(); setTau(st.tau + step); svg.querySelector(".hit").focus(); }
      if (ev.key === "ArrowDown" || ev.key === "ArrowLeft") { ev.preventDefault(); setTau(st.tau - step); svg.querySelector(".hit").focus(); }
    });
    redrawOnWidth(host, draw);
    draw();
  };

  // For checks and the handoff: the same computation without the DOM.
  (RL.toolbox = RL.toolbox || {}).coarea = { CURVES, preimage, roots, rho, cdf };
})(globalThis.RL = globalThis.RL || {});
