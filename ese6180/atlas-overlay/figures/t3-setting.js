/* Stage 3 overlay, Part 19: the figure of the station t3-setting. Registers "cov-setting".
   cov-setting: the running example E1 (RL.coverage.examples.pinned("E1")) seen three ways at once.
     - Start plane: 400 seeded Gaussian starts (RL.coverage.rng(1), two standard normals per start, in the order
       x1, x2) and the accepted ellipse {x : xᵀ P_H(K, θ) x ≤ h} of the selected plant. Filled dot: accepted for
       that plant (J ≤ h); ring: rejected. The dashed ellipse is the same plant at E1's gain K_E1 and H = 6.
     - Gain plane: a draggable gain K = [k₁ k₂] (keyboard: arrow keys, Shift for larger steps); K_E1 is marked.
     - Parameter strip: the plant law μ_Θ (uniform density 1/2 on [0.5, 2.5]) with a draggable selected θ, and
       below it C_θ(K) = Σ_d ν_d F(√(h / x̂_dᵀ P_H x̂_d)), the share of plant θ's starts that are accepted, on the
       engine's own 128-direction law. Its average over μ_Θ is the coverage C(K).
     Numbers: P_H by RL.coverage.costMatrix (the recursion S_{j+1} = W + Gᵀ S_j G), G and W from the family's
     A(θ), B(θ), Q, R with RL.coverage.linalg; C(K) is RL.coverage.coverage(family, K).value (32 Gauss–Legendre
     plants × 128 directions). H buttons rebuild the family with RL.coverage.withParams(E1, {H}); the threshold h
     stays at E1's value for every H. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  let uid = 0;

  const fmt = (v, d = 3) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const f1 = (v) => v.toFixed(1);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const tex = (s) => (RL.math ? RL.math.tex(s) : s);
  const PS = "margin:2px 0;text-align:center;font:14px/1.55 var(--font);color:var(--ink-2)"; // read-out paragraphs
  const texM = (A, d = 3) => `\\begin{pmatrix}${A.map((row) => row.map((v) => fmt(v, d).replace("−", "-")).join("&")).join("\\\\")}\\end{pmatrix}`;
  // Subscript tspans are 10 units, but never under --sub-min (viewBox units), which subFloor() keeps at 11.3 px on screen.
  // On phones the strip's subscript is then almost as large as its line, so it drops less (CSS below), clear of the labels.
  const SUBFS = "font-size:max(10px, var(--sub-min, 0px))";
  const subFloor = (svgs) => svgs.forEach((svg) => {
    const px = svg.getBoundingClientRect().width, vw = svg.viewBox.baseVal.width;
    svg.style.setProperty("--sub-min", px > 0 && vw > 0 ? `${Math.ceil((113 * vw) / px) / 10}px` : "0px");
  });

  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  // A focusable, draggable handle (role slider). spec: { label, color, pos(), drag({x,y}), key(dx, dy, big), text() }.
  function handle(svg, spec, redraw) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "slider");
    g.setAttribute("aria-label", spec.label);
    g.setAttribute("aria-roledescription", "draggable point");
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
      ring.style.opacity = 1;
      spec.key(k[0], k[1], e.shiftKey);
      redraw();
    });
    g.addEventListener("focus", () => { ring.style.opacity = g.matches(":focus-visible") ? 1 : 0; });
    g.addEventListener("blur", () => { ring.style.opacity = 0; });
    return {
      el: g,
      update() {
        const [x, y] = spec.pos();
        g.setAttribute("transform", `translate(${f1(x)} ${f1(y)})`);
        g.setAttribute("aria-valuetext", spec.text());
      },
    };
  }

  // ---- shared numbers ----
  const N_SHOW = 400, SEED = 1;
  let cloud = null;
  function starts(C) {
    if (cloud) return cloud;
    const rng = C.rng(SEED), xs = new Float64Array(N_SHOW), ys = new Float64Array(N_SHOW);
    for (let i = 0; i < N_SHOW; i++) { xs[i] = rng.normal(); ys[i] = rng.normal(); }
    return (cloud = { xs, ys });
  }
  // Share of plant θ's starts that are accepted, on the family's own direction law and radial CDF.
  function plantCoverage(C, fam, K, theta) {
    const P = C.costMatrix(fam, K, theta), L = C.linalg, dirs = fam.dirs;
    let c = 0;
    for (let d = 0; d < dirs.vectors.length; d++) {
      const q = L.quadForm(P, dirs.vectors[d]);
      c += dirs.weights[d] * (q > 0 ? fam.radial.F(Math.sqrt(fam.h / q)) : 1);
    }
    return { c, P };
  }

  demos["cov-setting"] = function (host) {
    const C = RL.coverage;
    if (!C) { host.textContent = "The Stage 3 engine (RL.coverage) is not loaded."; return; }
    const id = ++uid;
    const E1 = C.examples.pinned("E1");
    const K0 = E1.K, fams = { 6: E1.family };
    const famOf = (H) => (fams[H] ||= C.withParams(E1.family, { H }));
    const lo = E1.family.plant.lo, hi = E1.family.plant.hi, dens = 1 / (hi - lo);
    const st = { K: [K0[0][0], K0[0][1]], theta: 1, H: 6 };
    const { xs, ys } = starts(C);
    const P0 = {}; // reference ellipse at K_E1, H = 6, by θ
    const refP = (theta) => (P0[theta] ||= C.costMatrix(E1.family, K0, theta));

    host.innerHTML = `<div class="fig-pair">
        <div><svg class="fig cs-plane" viewBox="0 0 320 320" role="img" aria-label="Start plane: seeded Gaussian starts, filled when accepted for the selected plant and hollow when rejected, and the accepted ellipse of that plant"></svg></div>
        <div><svg class="fig cs-gain" viewBox="0 0 320 320" aria-label="Gain plane with a draggable gain K"></svg></div>
      </div>
      <style>@media (max-width:640px){.cs-strip text.tick{font-size:17px}.cs-strip text.note{font-size:16px}.cs-strip tspan{baseline-shift:-0.25em}}</style>
      <svg class="fig cs-strip" style="max-width:420px;margin:6px auto 0" viewBox="0 0 420 216" aria-label="Parameter strip: the density of the plant parameter theta, and the share of each plant's starts that are accepted"></svg>
      <div class="fig-knobs">
        <label class="fig-knob"><span>θ</span><input type="range" min="${lo}" max="${hi}" step="0.01" value="${st.theta}" aria-label="Selected plant θ (mass)"><output></output></label>
      </div>
      <div class="fig-buttons">
        <span style="align-self:center;font:600 14px var(--font);color:var(--ink-2)">horizon H</span>
        <div class="seg" role="group" aria-label="Horizon H">${[1, 2, 3, 4, 5, 6].map((H) => `<button type="button" data-h="${H}" aria-label="H = ${H}" aria-pressed="${H === st.H}"${H === st.H ? ' class="on"' : ""}>${H}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="Reset"><button type="button" data-reset="1" aria-pressed="false">Reset: K<sub>E1</sub>, θ = 1, H = 6</button></div>
      </div>
      <div class="cs-read stage3-readout" aria-live="polite" style="line-height:1.55"></div>`;
    const plane = host.querySelector(".cs-plane"), gain = host.querySelector(".cs-gain"), strip = host.querySelector(".cs-strip");
    const read = host.querySelector(".cs-read"), slider = host.querySelector('input[type="range"]');
    const layer = (svg) => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); svg.appendChild(g); return g; };
    const planeG = layer(plane), gainG = layer(gain), stripG = layer(strip);
    const floor = () => subFloor([plane, gain, strip]);
    if (typeof ResizeObserver === "function") new ResizeObserver(floor).observe(strip);

    // ---- gain plane geometry ----
    const GX = [-1, 6], GY = [-1, 7], gL = 44, gR = 308, gT = 14, gB = 280;
    const gx = (k) => gL + ((k - GX[0]) / (GX[1] - GX[0])) * (gR - gL), gy = (k) => gB - ((k - GY[0]) / (GY[1] - GY[0])) * (gB - gT);
    const ginv = (p) => [GX[0] + ((p.x - gL) / (gR - gL)) * (GX[1] - GX[0]), GY[0] + ((gB - p.y) / (gB - gT)) * (GY[1] - GY[0])];
    // ---- strip geometry ----
    const sL = 52, sR = 400, tx = (t) => sL + ((t - lo) / (hi - lo)) * (sR - sL), tinv = (x) => lo + ((x - sL) / (sR - sL)) * (hi - lo);
    const dT = 26, dB = 66, cT = 104, cB = 172, cy = (v) => cB - v * (cB - cT), dy = (v) => dB - (v / 0.6) * (dB - dT);
    const THETAS = Array.from({ length: 81 }, (_, i) => lo + ((hi - lo) * i) / 80);

    const kHandle = handle(gain, {
      label: "Gain K = [k1 k2]", color: "var(--ink)",
      pos: () => [gx(st.K[0]), gy(st.K[1])],
      drag: (p) => { const [a, b] = ginv(p); st.K = [clamp(a, GX[0], GX[1]), clamp(b, GY[0], GY[1])]; },
      key: (dx, dy2, big) => { const s = big ? 0.5 : 0.05; st.K = [clamp(st.K[0] + dx * s, GX[0], GX[1]), clamp(st.K[1] + dy2 * s, GY[0], GY[1])]; },
      text: () => `K = [${fmt(st.K[0], 2)}, ${fmt(st.K[1], 2)}]`,
    }, draw);
    const tHandle = handle(strip, {
      label: "Selected plant θ", color: "var(--edge)",
      pos: () => [tx(st.theta), dB],
      drag: (p) => { st.theta = clamp(tinv(p.x), lo, hi); },
      key: (dx, dy2, big) => { st.theta = clamp(st.theta + (dx || dy2) * (big ? 0.2 : 0.02), lo, hi); },
      text: () => `θ = ${fmt(st.theta, 2)}`,
    }, draw);
    strip.addEventListener("pointerdown", (e) => {
      if (tHandle.el.contains(e.target)) return;
      const p = svgPoint(strip, e);
      if (p.x < sL - 6 || p.x > sR + 6) return;
      st.theta = clamp(tinv(p.x), lo, hi);
      draw();
    });

    function ellipsePath(P, h, X, Y) {
      let d = "";
      for (let i = 0; i <= 180; i++) {
        const a = (2 * Math.PI * i) / 180, u = [Math.cos(a), Math.sin(a)], q = C.linalg.quadForm(P, u), r = Math.sqrt(h / q);
        d += `${i ? "L" : "M"}${f1(X(r * u[0]))} ${f1(Y(r * u[1]))}`;
      }
      return d + "Z";
    }

    function draw() {
      const fam = famOf(st.H), K = [[st.K[0], st.K[1]]], h = fam.h, L = C.linalg;
      floor();
      const { c: cSel, P } = plantCoverage(C, fam, K, st.theta);
      const cov = C.coverage(fam, K).value;
      const curve = THETAS.map((t) => plantCoverage(C, fam, K, t).c);

      // ---- start plane ----
      const HALF = 3.4, CX = 160, SC = 150 / HALF, X = (u) => CX + u * SC, Y = (v) => CX - v * SC;
      let g = `<line class="gridline" x1="${X(-HALF)}" x2="${X(HALF)}" y1="${CX}" y2="${CX}"/><line class="gridline" x1="${CX}" x2="${CX}" y1="${Y(HALF)}" y2="${Y(-HALF)}"/>`;
      for (const t of [-3, -2, -1, 1, 2, 3]) { // ticks every unit on both axes
        g += `<line x1="${f1(X(t))}" x2="${f1(X(t))}" y1="${CX - 3}" y2="${CX + 3}" style="stroke:var(--ink-3)"/><text class="tick" x="${f1(X(t))}" y="${CX + 15}" text-anchor="middle" style="font-size:11px">${t < 0 ? "−" + -t : t}</text>`;
        g += `<line x1="${CX - 3}" x2="${CX + 3}" y1="${f1(Y(t))}" y2="${f1(Y(t))}" style="stroke:var(--ink-3)"/><text class="tick" x="${CX - 6}" y="${f1(Y(t) + 4)}" text-anchor="end" style="font-size:11px">${t < 0 ? "−" + -t : t}</text>`;
      }
      let acc = 0;
      for (let i = 0; i < N_SHOW; i++) {
        const u = xs[i], v = ys[i], J = L.quadForm(P, [u, v]), ok = J <= h;
        if (ok) acc++;
        if (Math.abs(u) > HALF || Math.abs(v) > HALF) continue;
        g += ok ? `<circle cx="${f1(X(u))}" cy="${f1(Y(v))}" r="2.1" style="fill:var(--ink)"/>`
          : `<circle cx="${f1(X(u))}" cy="${f1(Y(v))}" r="2.2" style="fill:none;stroke:var(--ink-3);stroke-width:1.1"/>`;
      }
      const moved = st.H !== 6 || Math.abs(st.K[0] - K0[0][0]) > 1e-9 || Math.abs(st.K[1] - K0[0][1]) > 1e-9;
      if (moved) g += `<path d="${ellipsePath(refP(st.theta), E1.family.h, X, Y)}" style="fill:none;stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:5 4"/>`;
      g += `<path d="${ellipsePath(P, h, X, Y)}" style="fill:none;stroke:var(--edge);stroke-width:2.2"/>`;
      g += `<text class="tick halo" x="8" y="18">x₁ position (→), x₂ velocity (↑)</text>`;
      g += `<text class="tick halo" x="8" y="312">ellipse: J = h for the plant θ =${fmt(st.theta, 2)}${moved ? `; dashed: K<tspan baseline-shift="sub" style="${SUBFS}">E1</tspan>, H = 6` : ""}</text>`;
      planeG.innerHTML = g;

      // ---- gain plane ----
      let gg = "";
      for (let k = Math.ceil(GX[0]); k <= GX[1]; k++) gg += `<line class="gridline" x1="${f1(gx(k))}" x2="${f1(gx(k))}" y1="${gT}" y2="${gB}"/><text class="tick" x="${f1(gx(k))}" y="${gB + 16}" text-anchor="middle">${k < 0 ? "−" + -k : k}</text>`;
      for (let k = Math.ceil(GY[0]); k <= GY[1]; k++) gg += `<line class="gridline" x1="${gL}" x2="${gR}" y1="${f1(gy(k))}" y2="${f1(gy(k))}"/><text class="tick" x="${gL - 6}" y="${f1(gy(k) + 4)}" text-anchor="end">${k < 0 ? "−" + -k : k}</text>`;
      gg += `<line class="axis" x1="${f1(gx(0))}" x2="${f1(gx(0))}" y1="${gT}" y2="${gB}"/><line class="axis" x1="${gL}" x2="${gR}" y1="${f1(gy(0))}" y2="${f1(gy(0))}"/>`;
      gg += `<text class="axis-name" x="${(gL + gR) / 2}" y="${gB + 34}" text-anchor="middle">k₁ (position gain)</text>`;
      gg += `<text class="axis-name" transform="translate(12 ${(gT + gB) / 2}) rotate(-90)" text-anchor="middle">k₂ (velocity gain)</text>`;
      const kx = gx(K0[0][0]), ky = gy(K0[0][1]);
      gg += `<path d="M${f1(kx - 5)} ${f1(ky - 5)}L${f1(kx + 5)} ${f1(ky + 5)}M${f1(kx - 5)} ${f1(ky + 5)}L${f1(kx + 5)} ${f1(ky - 5)}" style="stroke:var(--ink-2);stroke-width:1.6"/>`;
      gg += `<text class="tick halo" x="${f1(kx + 8)}" y="${f1(ky + 18)}">K<tspan baseline-shift="sub" style="${SUBFS}">E1</tspan></text>`;
      gg += `<text class="tick halo" x="${f1(clamp(gx(st.K[0]) + 12, gL + 4, gR - 130))}" y="${f1(clamp(gy(st.K[1]) - 12, gT + 12, gB - 4))}">drag K · C(K) = ${fmt(cov, 3)}</text>`;
      gainG.innerHTML = gg;
      kHandle.update();

      // ---- parameter strip ----
      let sg = `<text class="note" x="${sL}" y="14">plant law: density of the mass θ</text>`;
      sg += `<rect x="${f1(tx(lo))}" y="${f1(dy(dens))}" width="${f1(tx(hi) - tx(lo))}" height="${f1(dB - dy(dens))}" class="region" style="stroke:var(--ink-2);stroke-width:1.2"/>`;
      sg += `<line class="axis" x1="${sL}" x2="${sR}" y1="${dB}" y2="${dB}"/>`;
      sg += `<text class="tick" x="${sL - 6}" y="${f1(dy(dens) + 4)}" text-anchor="end">½</text><text class="tick" x="${sL - 6}" y="${dB + 4}" text-anchor="end">0</text>`;
      sg += `<text class="note" x="${sL}" y="${cT - 12}">C<tspan baseline-shift="sub" style="${SUBFS}">θ</tspan>(K): accepted share of plant θ's starts</text>`;
      for (const v of [0, 0.5, 1]) sg += `<line class="gridline" x1="${sL}" x2="${sR}" y1="${f1(cy(v))}" y2="${f1(cy(v))}"/><text class="tick" x="${sL - 6}" y="${f1(cy(v) + 4)}" text-anchor="end">${v}</text>`;
      sg += `<path class="curve" d="${curve.map((v, i) => `${i ? "L" : "M"}${f1(tx(THETAS[i]))} ${f1(cy(v))}`).join("")}"/>`;
      sg += `<line x1="${sL}" x2="${sR}" y1="${f1(cy(cov))}" y2="${f1(cy(cov))}" style="stroke:var(--ink);stroke-width:1.2;stroke-dasharray:5 4"/>`;
      sg += `<text class="tick halo" x="${sR}" y="${f1(cy(cov) + (cov > 0.85 ? 16 : -6))}" text-anchor="end">C(K) = ${fmt(cov, 4)}</text>`;
      sg += `<line x1="${f1(tx(st.theta))}" x2="${f1(tx(st.theta))}" y1="${dT - 4}" y2="${cB}" style="stroke:var(--edge);stroke-width:1.4"/>`;
      sg += `<circle cx="${f1(tx(st.theta))}" cy="${f1(cy(cSel))}" r="4" style="fill:var(--edge)"/>`;
      sg += `<line class="axis" x1="${sL}" x2="${sR}" y1="${cB}" y2="${cB}"/>`;
      for (const t of [0.5, 1, 1.5, 2, 2.5]) sg += `<text class="tick" x="${f1(tx(t))}" y="${cB + 19}" text-anchor="${t === 0.5 ? "start" : t === 2.5 ? "end" : "middle"}">${t}</text>`;
      sg += `<text class="tick" x="${(sL + sR) / 2}" y="${cB + 38}" text-anchor="middle">plant θ (mass)</text>`;
      stripG.innerHTML = sg;
      tHandle.update();

      // ---- read-out ----
      const G = L.sub(fam.A(st.theta), L.mul(fam.B(st.theta), K));
      const W = L.add(fam.Q, L.mul(L.transpose(K), L.mul(fam.R, K)));
      read.innerHTML =
        `<p style="${PS}">Gain ${tex(`K=[\\,${fmt(st.K[0], 3).replace("−", "-")}\\ \\ ${fmt(st.K[1], 3).replace("−", "-")}\\,]`)}, plant ${tex(`\\theta=${fmt(st.theta, 2)}`)}, horizon ${tex(`H=${st.H}`)}:</p>` +
        `<p style="${PS}">${tex(`G_K(\\theta)=${texM(G)}`)} &nbsp; ${tex(`W_K=${texM(W)}`)}</p>` +
        `<p style="${PS}">${tex(`P_H(K,\\theta)=${texM(P)}`)}</p>` +
        `<p style="${PS}">This plant: C<sub>θ</sub>(K) = <b>${fmt(cSel, 4)}</b> of its starts are accepted (128 directions); ${acc} of the ${N_SHOW} seeded starts shown are.</p>` +
        `<p style="${PS}">Coverage over all plants: C(K) = <b>${fmt(cov, 4)}</b> (engine: 32 plants × 128 directions; h = ${fmt(h, 3)}).</p>`;
      slider.value = st.theta;
      slider.nextElementSibling.textContent = fmt(st.theta, 2);
    }

    slider.addEventListener("input", () => { st.theta = +slider.value; draw(); });
    host.querySelector(".fig-buttons").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.h) st.H = +b.dataset.h;
      if (b.dataset.reset) { st.K = [K0[0][0], K0[0][1]]; st.theta = 1; st.H = 6; }
      host.querySelectorAll("button[data-h]").forEach((x) => { const on = +x.dataset.h === st.H; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      draw();
    });
    host.dataset.fig = `cov-setting-${id}`;
    draw();
  };
})(globalThis.RL = globalThis.RL || {});
