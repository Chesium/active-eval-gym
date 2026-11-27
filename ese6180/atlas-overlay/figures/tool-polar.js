/* Stage 3 overlay, Part 20 (proof toolbox): rays, homogeneity and star-shaped sets. Registers "polar-mass".
   polar-mass: the mass of an ellipse under an isotropic Gaussian start (σ = 1), computed ray by ray.
     The ellipse is {x : xᵀPx ≤ h} with h = 1 and P = Rot(tilt)·diag(1/A², 1/B²)·Rot(tilt)ᵀ, so along the angle α the
     unit cost is Ĵ(α) = cos²(α − tilt)/A² + sin²(α − tilt)/B² and the cut-off radius is √(h/Ĵ(α)).
     The radius is Rayleigh on every ray: F(r) = 1 − e^(−r²/2), f(r) = r·e^(−r²/2).
     k equally spaced rays (angles 2πj/k): their values F(cut-off) and the plain average of those k values, which is
     the exact mass for a start whose direction is one of the k rays, each with weight 1/k. The whole-circle value
     is the same average over 2048 rays (trapezoid rule; the integrand is smooth and periodic).
     Monte Carlo: 20 000 starts from the atlas's seeded generator, RL.lab.rng(1), two standard normals per start in
     the order x1, x2. The plane shows the first 400 of them (filled: inside the ellipse; ring: outside). */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const fmt = (v, d = 3) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
  const N = 20000, SHOW = 400, FINE = 2048, SEED = 1, HALF = 3.4;
  const Fr = (r) => 1 - Math.exp(-r * r / 2), fr = (r) => r * Math.exp(-r * r / 2);
  let cloud = null; // drawn once, shared by every copy of the figure
  function starts() {
    if (cloud) return cloud;
    const rng = RL.lab.rng(SEED), xs = new Float64Array(N), ys = new Float64Array(N);
    for (let i = 0; i < N; i++) { xs[i] = rng.normal(); ys[i] = rng.normal(); }
    return (cloud = { xs, ys });
  }

  demos["polar-mass"] = function (host) {
    const st = { A: 2, B: 1, tilt: 0, k: 8, sel: 2 };
    const tex = (s) => (RL.math ? RL.math.tex(s) : s);
    const SBAR = tex("\\bar\\varsigma"), FS = tex("F(\\bar\\varsigma)"), JH = tex("\\hat J");
    host.innerHTML = `<div class="fig-pair">
        <svg class="fig pm-plane" viewBox="0 0 320 320" role="img" aria-label="The plane: an ellipse, a cloud of Gaussian starts (filled dots inside, rings outside) and equally spaced rays with their accepted segments"></svg>
        <div><svg class="fig pm-radial" viewBox="0 0 320 176" role="img" aria-label="The radial density along the selected ray, shaded up to the cut-off radius"></svg>
        <svg class="fig pm-bars" viewBox="0 0 320 166" role="img" aria-label="The accepted mass on each ray, as bars, and their average"></svg></div>
      </div>
      <div class="fig-knobs">
        <label class="fig-knob"><span>A</span><input type="range" min="0.4" max="3" step="0.05" value="${st.A}" data-k="A" aria-label="Semi-axis A of the ellipse"><output></output></label>
        <label class="fig-knob"><span>B</span><input type="range" min="0.4" max="3" step="0.05" value="${st.B}" data-k="B" aria-label="Semi-axis B of the ellipse"><output></output></label>
        <label class="fig-knob"><span>tilt</span><input type="range" min="0" max="180" step="1" value="${st.tilt}" data-k="tilt" aria-label="Tilt of the ellipse in degrees"><output></output></label>
        <label class="fig-knob"><span>ray</span><input type="range" min="1" max="${st.k}" step="1" value="${st.sel}" data-k="sel" aria-label="Selected ray"><output></output></label>
      </div>
      <div class="fig-buttons"><div class="seg" role="group" aria-label="Number of rays">${[4, 8, 16, 64].map((k) => `<button type="button" data-rays="${k}"${k === st.k ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${k} rays</button>`).join("")}</div></div>
      <p class="pm-read" aria-live="polite" style="margin:8px 0 0;font:14px/1.5 var(--font);color:var(--ink-2);text-align:center"></p>`;
    const plane = host.querySelector(".pm-plane"), radial = host.querySelector(".pm-radial"), bars = host.querySelector(".pm-bars");
    const read = host.querySelector(".pm-read"), inputs = [...host.querySelectorAll("input[data-k]")];
    const { xs, ys } = starts();

    function draw() {
      const { A, B, k } = st, t0 = (st.tilt * Math.PI) / 180, ct = Math.cos(t0), stt = Math.sin(t0);
      const unit = (al) => { const c = Math.cos(al - t0), s = Math.sin(al - t0); return (c * c) / (A * A) + (s * s) / (B * B); };
      const cut = (al) => 1 / Math.sqrt(unit(al)); // h = 1
      const inside = (x, y) => { const u = ct * x + stt * y, v = -stt * x + ct * y; return (u * u) / (A * A) + (v * v) / (B * B) <= 1; };
      const angles = Array.from({ length: k }, (_, j) => (2 * Math.PI * j) / k);
      const vals = angles.map((al) => Fr(cut(al))), avg = vals.reduce((p, v) => p + v, 0) / k;
      let fine = 0;
      for (let j = 0; j < FINE; j++) fine += Fr(cut((2 * Math.PI * j) / FINE));
      fine /= FINE;
      let hits = 0;
      for (let i = 0; i < N; i++) if (inside(xs[i], ys[i])) hits++;
      const p = hits / N, se = Math.sqrt((p * (1 - p)) / N);
      const j = st.sel - 1, al = angles[j], sb = cut(al);

      // ---- the plane ----
      const C = 160, SC = 150 / HALF, X = (u) => C + u * SC, Y = (v) => C - v * SC;
      let g = `<line class="gridline" x1="${X(-HALF)}" x2="${X(HALF)}" y1="${C}" y2="${C}"/><line class="gridline" x1="${C}" x2="${C}" y1="${Y(HALF)}" y2="${Y(-HALF)}"/>`;
      for (let i = 0; i < SHOW; i++) {
        const u = xs[i], v = ys[i];
        if (Math.abs(u) > HALF || Math.abs(v) > HALF) continue;
        g += inside(u, v) ? `<circle cx="${X(u).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.1" style="fill:var(--ink-2)"/>`
          : `<circle cx="${X(u).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.1" style="fill:none;stroke:var(--ink-3);stroke-width:0.9"/>`;
      }
      let ell = "";
      for (let i = 0; i <= 180; i++) { const a = (2 * Math.PI * i) / 180, r = cut(a); ell += `${i ? "L" : "M"}${X(r * Math.cos(a)).toFixed(1)} ${Y(r * Math.sin(a)).toFixed(1)}`; }
      g += `<path d="${ell}Z" style="fill:none;stroke:var(--edge);stroke-width:2"/>`;
      const thin = k > 16;
      angles.forEach((a, i) => {
        const c = Math.cos(a), s = Math.sin(a), r = cut(a), on = i === j;
        g += `<line x1="${C}" y1="${C}" x2="${X(HALF * c)}" y2="${Y(HALF * s)}" style="stroke:var(--ink-3);stroke-width:${thin ? 0.6 : 1}"/>`;
        g += `<line x1="${C}" y1="${C}" x2="${X(r * c)}" y2="${Y(r * s)}" style="stroke:var(--ink);stroke-width:${on ? 3.2 : thin ? 1 : 1.8}"/>`;
        g += `<line data-ray="${i}" x1="${C}" y1="${C}" x2="${X(HALF * c)}" y2="${Y(HALF * s)}" style="stroke:transparent;stroke-width:${thin ? 5 : 12};cursor:pointer"/>`;
      });
      g += `<circle cx="${X(sb * Math.cos(al))}" cy="${Y(sb * Math.sin(al))}" r="5" style="fill:var(--surface);stroke:var(--edge);stroke-width:2.2;pointer-events:none"/>`;
      g += `<text class="tick halo" x="8" y="18">x₁ horizontal, x₂ vertical; σ = 1</text>`;
      plane.innerHTML = g;

      // ---- the radial density along the selected ray ----
      const RL0 = 40, RR = 308, RT = 26, RB = 146, RMAX = 3.6, FMAX = 0.68;
      const xr = (r) => RL0 + (r / RMAX) * (RR - RL0), yr = (v) => RB - (v / FMAX) * (RB - RT);
      let area = `M${xr(0)} ${RB}`, curve = "";
      for (let i = 0; i <= 160; i++) { const r = (RMAX * i) / 160; curve += `${i ? "L" : "M"}${xr(r).toFixed(1)} ${yr(fr(r)).toFixed(1)}`; }
      for (let i = 0; i <= 100; i++) { const r = (Math.min(sb, RMAX) * i) / 100; area += `L${xr(r).toFixed(1)} ${yr(fr(r)).toFixed(1)}`; }
      area += `L${xr(Math.min(sb, RMAX))} ${RB}Z`;
      let gr = `<text class="note" x="${RL0}" y="14">radial density f(ς) on the selected ray</text>`;
      gr += `<path class="region" d="${area}"/><path class="curve" d="${curve}"/>`;
      gr += `<line x1="${xr(sb)}" x2="${xr(sb)}" y1="${RT - 4}" y2="${RB}" style="stroke:var(--edge);stroke-width:2"/>`;
      gr += `<text class="tick halo" x="${xr(sb) + 5}" y="${RT + 8}">cut-off ${fmt(sb, 2)}</text>`;
      gr += `<text class="tick halo" x="${xr(Math.min(sb, RMAX) / 2)}" y="${RB - 8}" text-anchor="middle">area ${fmt(Fr(sb))}</text>`;
      gr += `<line class="axis" x1="${RL0}" x2="${RR}" y1="${RB}" y2="${RB}"/>`;
      for (let r = 0; r <= 3; r++) gr += `<text class="tick" x="${xr(r)}" y="${RB + 16}" text-anchor="middle">${r}</text>`;
      gr += `<text class="tick" x="${RR}" y="${RB + 16}" text-anchor="end">ς</text>`;
      radial.innerHTML = gr;

      // ---- one bar per ray ----
      const BL = 40, BR = 308, BT = 22, BB = 132, w = (BR - BL) / k, yb = (v) => BB - v * (BB - BT);
      let gb = `<text class="note" x="${BL}" y="12">accepted mass F(cut-off) on each ray</text>`;
      for (const v of [0, 0.5, 1]) gb += `<line class="gridline" x1="${BL}" x2="${BR}" y1="${yb(v)}" y2="${yb(v)}"/><text class="tick" x="${BL - 6}" y="${yb(v) + 4}" text-anchor="end">${v}</text>`;
      vals.forEach((v, i) => {
        const gap = k <= 16 ? w * 0.18 : 0;
        gb += `<rect data-ray="${i}" x="${(BL + i * w + gap / 2).toFixed(1)}" y="${yb(v).toFixed(1)}" width="${(w - gap).toFixed(1)}" height="${(BB - yb(v)).toFixed(1)}" style="fill:${i === j ? "var(--ink-2)" : "color-mix(in oklab, var(--ink) 16%, transparent)"};stroke:none;cursor:pointer"/>`;
      });
      gb += `<line x1="${BL}" x2="${BR}" y1="${yb(avg)}" y2="${yb(avg)}" style="stroke:var(--ink);stroke-width:1.6"/>`;
      gb += `<text class="tick halo" x="${BR}" y="${yb(avg) - 5}" text-anchor="end">average ${fmt(avg, 4)}</text>`;
      gb += `<line class="axis" x1="${BL}" x2="${BR}" y1="${BB}" y2="${BB}"/>`;
      gb += `<text class="tick" x="${BL}" y="${BB + 16}">0°</text><text class="tick" x="${(BL + BR) / 2}" y="${BB + 16}" text-anchor="middle">180°</text><text class="tick" x="${BR}" y="${BB + 16}" text-anchor="end">360°</text>`;
      bars.innerHTML = gb;

      const deg = Math.round((al * 180) / Math.PI);
      read.innerHTML = `Selected ray at ${deg}°: unit cost ${JH} = ${fmt(unit(al), 3)}, cut-off ${SBAR} = ${fmt(sb, 3)}, accepted mass ${FS} = ${fmt(Fr(sb), 4)}.<br>`
        + `Average over the ${k} rays: <b>${fmt(avg, 4)}</b> (the exact mass when the direction is one of these ${k}). Whole circle (${FINE} rays): <b>${fmt(fine, 4)}</b>. `
        + `Monte Carlo: ${hits.toLocaleString("en")} of ${N.toLocaleString("en")} seeded starts inside, <b>${fmt(p, 5)}</b> ± ${fmt(se, 4)} (one standard error).`;
      inputs.forEach((inp) => {
        if (inp.dataset.k === "sel") inp.max = k; // before the value, which the old maximum could clamp
        inp.value = st[inp.dataset.k];
        inp.nextElementSibling.textContent = inp.dataset.k === "tilt" ? `${st.tilt}°` : inp.dataset.k === "sel" ? `${deg}°` : st[inp.dataset.k].toFixed(2);
      });
    }

    host.querySelector(".fig-knobs").addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      st[k] = +e.target.value;
      draw();
    });
    host.querySelector(".seg").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const old = st.k, frac = (st.sel - 1) / old;
      st.k = +btn.dataset.rays;
      st.sel = 1 + (Math.round(frac * st.k) % st.k); // keep the selected angle where possible
      host.querySelectorAll(".seg button").forEach((x) => { const on = x === btn; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      draw();
    });
    const pick = (e) => { const t = e.target.closest("[data-ray]"); if (t) { st.sel = +t.dataset.ray + 1; draw(); } };
    plane.addEventListener("click", pick);
    bars.addEventListener("click", pick);
    draw();
  };
})(globalThis.RL = globalThis.RL || {});
