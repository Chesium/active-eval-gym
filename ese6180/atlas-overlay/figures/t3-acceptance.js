/* Stage 3 overlay, Part 19: the figures of the station t3-acceptance. Registers "ray-cost" and "three-boundaries".
   Both use the running example E1 (RL.coverage.examples.pinned("E1")) at its threshold h.

   ray-cost: one ray (θ, x̂) at E1's gain K_E1.
     1. The cost along the ray, J = ς² Ĵ_θ(x̂), against the radius ς, with the line J = h and the threshold radius
        ς̄ = √(h / Ĵ) where they meet; the accepted segment [0, ς̄] is drawn on the axis.
     2. The Rayleigh(1) radius density f, shaded up to ς̄: the shaded area is F(ς̄), the accepted share of the ray.
     3. F(ς̄_θ(x̂)) on each of the engine's 128 directions, for the selected θ, and their average, the plant coverage C_θ(K_E1).
     4. C_θ(K_E1) for θ in [0.5, 2.5] (81 points; dots at the engine's 32 Gauss–Legendre plants) and the coverage
        C(K_E1) = RL.coverage.coverage(E1, K_E1).value, which is the plant-weighted average of C_θ at those dots.
     P_H by RL.coverage.costMatrix; F and f are the family's radial law.

   three-boundaries: three different boundaries in one picture, for a gain K (draggable; presets).
     Left, the (θ, ς) plane for one direction x̂: accepted starts lie below the curve ς̄_θ(x̂) (shaded); plants
     whose closed loop G_K(θ) = A(θ) − B(θ)K has an eigenvalue of magnitude ≥ 1 are hatched (201 plants); a filled
     dot marks an unstable-but-accepted start (ς = ½ς̄ at the middle of the first unstable stretch) and a ring a
     stable-but-rejected one (ς = 1.5ς̄, at θ = 1.5 when it is stable).
     Right, the gain plane (k₁, k₂) with three layers:
       - gains that stabilize every plant: largest eigenvalue magnitude < 1 for 41 plants evenly spaced in
         [0.5, 2.5], on a 141 × 161 grid of gains (step 0.05);
       - coverage contours C(K) = 0.4, 0.5, 0.6, 0.7 from RL.coverage.coverage on a 29 × 33 grid (step 0.25),
         computed in the background on first view, drawn by marching squares with linear interpolation;
       - the Stage 2 guard around K, with declared figure-local choices: certificate P = the solution of
         Gᵀ P G − P = −I for the plant θ = 2.5 at K (Smith doubling, 40 squarings), retention set the 201 plants
         above, retained fraction ρ_ret = ½ (the report's ρ), κ not binding. Because B(θ)ΔK has rank one, ‖B(θ)ΔK‖₂ = ‖B(θ)‖·‖ΔK‖, so the
         guard is the disk ‖ΔK‖ ≤ min_θ r_θ, with r_θ the positive root of
         2‖G_K(θ)ᵀP‖₂‖B(θ)‖ r + ‖P‖₂‖B(θ)‖² r² = (1 − ρ_ret) η_θ, η_θ = λ_min(P − G_K(θ)ᵀ P G_K(θ)).
         No disk is drawn when plant 2.5 is unstable or P fails to certify a retained plant (η_θ ≤ 0). */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  const fmt = (v, d = 3) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const f1 = (v) => v.toFixed(1);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const tex = (s) => (RL.math ? RL.math.tex(s) : s);
  const neg = (s) => s.replace("−", "-");
  const PS = "margin:2px 0;text-align:center;font:14px/1.55 var(--font);color:var(--ink-2)"; // read-out paragraphs
  // Subscript tspans are 10 units, but never under --sub-min (viewBox units), which subFloor() keeps at 11.3 px on screen.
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
  function handle(svg, spec, redraw) {
    const g = document.createElementNS(NS, "g");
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

  // ---- E1 and small numerics shared by both figures ----
  let E = null;
  function e1() {
    if (E) return E;
    const C = RL.coverage, ex = C.examples.pinned("E1"), fam = ex.family;
    E = { C, fam, K0: ex.K, h: fam.h, lo: fam.plant.lo, hi: fam.plant.hi };
    return E;
  }
  function plantCoverage(C, fam, K, theta) {
    const P = C.costMatrix(fam, K, theta), dirs = fam.dirs, vals = new Float64Array(dirs.vectors.length);
    let c = 0;
    for (let d = 0; d < vals.length; d++) {
      const q = C.linalg.quadForm(P, dirs.vectors[d]);
      vals[d] = q > 0 ? fam.radial.F(Math.sqrt(fam.h / q)) : 1;
      c += dirs.weights[d] * vals[d];
    }
    return { c, P, vals };
  }
  // Largest eigenvalue magnitude of a real 2×2 matrix.
  function eigMax(a, b, c, d) {
    const t = a + d, det = a * d - b * c, ds = (t * t) / 4 - det;
    if (ds >= 0) { const s = Math.sqrt(ds); return Math.max(Math.abs(t / 2 + s), Math.abs(t / 2 - s)); }
    return Math.sqrt(Math.max(det, 0));
  }
  // G_K(θ) = A(θ) − B(θ)K for n = 2, m = 1, inline.
  function closedLoop(fam, theta, k1, k2) {
    const A = fam.A(theta), B = fam.B(theta);
    return [[A[0][0] - B[0][0] * k1, A[0][1] - B[0][0] * k2], [A[1][0] - B[1][0] * k1, A[1][1] - B[1][0] * k2]];
  }
  const rhoOf = (fam, theta, k1, k2) => { const G = closedLoop(fam, theta, k1, k2); return eigMax(G[0][0], G[0][1], G[1][0], G[1][1]); };

  // Marching squares: segments of {V = level} on a grid V[i][j] at (xs[i], ys[j]); X, Y map to the picture.
  // Corners are classified as below the level (V < level) or not, so a value exactly at the level (a marginally
  // stable gain, |λ|max = 1) still separates the two classes; the crossing is interpolated and clamped to the edge.
  function isolines(xs, ys, V, level, X, Y) {
    const segs = [];
    const low = (v) => v < level;
    const cut = (v1, v2, p1, p2) => {
      const t = v2 === v1 ? 0.5 : Math.max(0, Math.min(1, (level - v1) / (v2 - v1)));
      return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
    };
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
      const a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1];
      if (![a, b, c, d].every(Number.isFinite)) continue;
      const pa = [xs[i], ys[j]], pb = [xs[i + 1], ys[j]], pc = [xs[i + 1], ys[j + 1]], pd = [xs[i], ys[j + 1]];
      const e = [
        low(a) !== low(b) ? cut(a, b, pa, pb) : null, // bottom
        low(b) !== low(c) ? cut(b, c, pb, pc) : null, // right
        low(c) !== low(d) ? cut(c, d, pc, pd) : null, // top
        low(d) !== low(a) ? cut(d, a, pd, pa) : null, // left
      ];
      const pts = e.filter(Boolean);
      if (pts.length === 2) segs.push(pts);
      else if (pts.length === 4) {
        const centre = (a + b + c + d) / 4;
        if (low(centre) === low(a)) { segs.push([e[0], e[1]], [e[2], e[3]]); } else { segs.push([e[3], e[0]], [e[1], e[2]]); }
      }
    }
    const d = segs.map(([p, q]) => `M${f1(X(p[0]))} ${f1(Y(p[1]))}L${f1(X(q[0]))} ${f1(Y(q[1]))}`).join("");
    return { d, segs };
  }

  // ================================================================================================ ray-cost
  demos["ray-cost"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (RL.coverage) is not loaded."; return; }
    const { C, fam, K0, h, lo, hi } = e1();
    const rad = fam.radial, st = { theta: 1, deg: 0 };
    const THETAS = Array.from({ length: 81 }, (_, i) => lo + ((hi - lo) * i) / 80);
    const plantCurve = THETAS.map((t) => plantCoverage(C, fam, K0, t).c);
    const nodes = fam.plant.nodes.map((nd) => ({ theta: nd.theta, c: plantCoverage(C, fam, K0, nd.theta).c }));
    const cov = C.coverage(fam, K0).value;
    const angles = fam.dirs.angles.map((a) => (a * 180) / Math.PI);
    const SB = tex("\\bar\\varsigma"), JH = tex("\\hat J_\\theta(\\hat x)");

    host.innerHTML = `<div class="fig-pair">
        <div><svg class="fig rc-par" viewBox="0 0 320 214" role="img" aria-label="The cost along one ray, a parabola in the radius, with the threshold line and the threshold radius"></svg>
          <svg class="fig rc-den" viewBox="0 0 320 172" role="img" aria-label="The radial density, shaded up to the threshold radius"></svg></div>
        <div><svg class="fig rc-dir" viewBox="0 0 320 192" role="img" aria-label="The accepted share of each ray of the selected plant, and their average"></svg>
          <svg class="fig rc-pl" viewBox="0 0 320 192" role="img" aria-label="The accepted share of each plant, and their average, the coverage"></svg></div>
      </div>
      <div class="fig-knobs">
        <label class="fig-knob"><span>θ</span><input type="range" min="${lo}" max="${hi}" step="0.01" value="${st.theta}" data-k="theta" aria-label="Plant θ (mass)"><output></output></label>
        <label class="fig-knob"><span>direction</span><input type="range" min="0" max="359" step="1" value="${st.deg}" data-k="deg" aria-label="Direction of the ray, in degrees"><output></output></label>
      </div>
      <div class="rc-read stage3-readout" aria-live="polite" style="line-height:1.55"></div>`;
    const par = host.querySelector(".rc-par"), den = host.querySelector(".rc-den"), dir = host.querySelector(".rc-dir"), pl = host.querySelector(".rc-pl");
    const read = host.querySelector(".rc-read"), inputs = [...host.querySelectorAll("input[data-k]")];
    const floor = () => subFloor([par, den, dir, pl]);
    if (typeof ResizeObserver === "function") new ResizeObserver(floor).observe(dir);

    const XL = 48, XR = 306, SMAX = 3.5, sx = (s) => XL + (s / SMAX) * (XR - XL);
    function draw() {
      const P = C.costMatrix(fam, K0, st.theta), a = (st.deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)];
      floor();
      const Jh = C.linalg.quadForm(P, u), sb = Math.sqrt(h / Jh), Fs = rad.F(sb);
      const pc = plantCoverage(C, fam, K0, st.theta);

      // 1. parabola
      const JMAX = 2.5 * h, pT = 22, pB = 178, py = (J) => pB - (Math.min(J, JMAX) / JMAX) * (pB - pT);
      let g = `<text class="note" x="${XL}" y="14">cost along the ray: J = ς² Ĵ</text>`;
      for (const J of [0, 10, 20]) g += `<line class="gridline" x1="${XL}" x2="${XR}" y1="${f1(py(J))}" y2="${f1(py(J))}"/><text class="tick" x="${XL - 6}" y="${f1(py(J) + 4)}" text-anchor="end">${J}</text>`;
      let d = "";
      const sTop = Math.min(SMAX, Math.sqrt(JMAX / Jh));
      for (let i = 0; i <= 120; i++) { const s = (sTop * i) / 120; d += `${i ? "L" : "M"}${f1(sx(s))} ${f1(py(s * s * Jh))}`; }
      g += `<path class="curve" d="${d}"/>`;
      g += `<line x1="${XL}" x2="${XR}" y1="${f1(py(h))}" y2="${f1(py(h))}" style="stroke:var(--ink-2);stroke-width:1.2;stroke-dasharray:5 4"/>`;
      g += `<text class="tick halo" x="${XR}" y="${f1(py(h) - 6)}" text-anchor="end">h = ${fmt(h, 2)}</text>`;
      if (sb <= SMAX) {
        g += `<line x1="${f1(sx(sb))}" x2="${f1(sx(sb))}" y1="${f1(py(h))}" y2="${pB}" style="stroke:var(--edge);stroke-width:1.6"/>`;
        g += `<circle cx="${f1(sx(sb))}" cy="${f1(py(h))}" r="4.5" style="fill:var(--surface);stroke:var(--edge);stroke-width:2.2"/>`;
      }
      g += `<line x1="${XL}" x2="${f1(sx(Math.min(sb, SMAX)))}" y1="${pB}" y2="${pB}" style="stroke:var(--edge);stroke-width:4"/>`;
      g += `<text class="tick halo" x="${f1(sx(Math.min(sb, SMAX) / 2))}" y="${pB - 8}" text-anchor="middle">accepted</text>`;
      g += `<line class="axis" x1="${XL}" x2="${XR}" y1="${pB}" y2="${pB}"/>`;
      for (let s = 0; s <= 3; s++) g += `<text class="tick" x="${f1(sx(s))}" y="${pB + 16}" text-anchor="middle">${s}</text>`;
      g += `<text class="tick" x="${XR}" y="${pB + 16}" text-anchor="end">ς</text>`;
      g += `<text class="tick halo" x="${f1(Math.min(sx(Math.min(sb, SMAX)) + 6, XR - 4))}" y="${pB + 30}" text-anchor="${sx(sb) > XR - 80 ? "end" : "start"}">ς̄ = ${fmt(sb, 3)}</text>`;
      par.innerHTML = g;

      // 2. radial density
      const dT = 26, dBt = 140, FMAX = 0.68, dy = (v) => dBt - (v / FMAX) * (dBt - dT);
      let area = `M${f1(sx(0))} ${dBt}`, curve = "";
      for (let i = 0; i <= 140; i++) { const s = (SMAX * i) / 140; curve += `${i ? "L" : "M"}${f1(sx(s))} ${f1(dy(rad.f(s)))}`; }
      const sc = Math.min(sb, SMAX);
      for (let i = 0; i <= 100; i++) { const s = (sc * i) / 100; area += `L${f1(sx(s))} ${f1(dy(rad.f(s)))}`; }
      area += `L${f1(sx(sc))} ${dBt}Z`;
      let gd = `<text class="note" x="${XL}" y="14">radius density f(ς) (Rayleigh, σ = 1)</text>`;
      gd += `<path d="${area}" style="fill:color-mix(in oklab, var(--edge) 16%, transparent)"/><path class="curve" d="${curve}"/>`;
      if (sb <= SMAX) gd += `<line x1="${f1(sx(sb))}" x2="${f1(sx(sb))}" y1="${dT - 4}" y2="${dBt}" style="stroke:var(--edge);stroke-width:1.6"/>`;
      gd += `<text class="tick halo" x="${XR}" y="${dT + 6}" text-anchor="end">shaded area F(ς̄) = ${fmt(Fs, 4)}</text>`;
      gd += `<line class="axis" x1="${XL}" x2="${XR}" y1="${dBt}" y2="${dBt}"/>`;
      for (let s = 0; s <= 3; s++) gd += `<text class="tick" x="${f1(sx(s))}" y="${dBt + 16}" text-anchor="middle">${s}</text>`;
      gd += `<text class="tick" x="${XR}" y="${dBt + 16}" text-anchor="end">ς</text>`;
      den.innerHTML = gd;

      // 3. directions
      const DL = 48, DR = 306, DT = 26, DB = 150, ax = (deg) => DL + (deg / 360) * (DR - DL), vy = (v) => DB - v * (DB - DT);
      let gr = `<text class="note" x="${DL}" y="14">F(ς̄) per direction, θ = ${fmt(st.theta, 2)} (click: pick)</text>`;
      for (const v of [0, 0.5, 1]) gr += `<line class="gridline" x1="${DL}" x2="${DR}" y1="${f1(vy(v))}" y2="${f1(vy(v))}"/><text class="tick" x="${DL - 6}" y="${f1(vy(v) + 4)}" text-anchor="end">${v}</text>`;
      gr += `<path class="curve" d="${angles.map((A, i) => `${i ? "L" : "M"}${f1(ax(A))} ${f1(vy(pc.vals[i]))}`).join("")}L${f1(ax(360))} ${f1(vy(pc.vals[0]))}"/>`;
      gr += `<line x1="${DL}" x2="${DR}" y1="${f1(vy(pc.c))}" y2="${f1(vy(pc.c))}" style="stroke:var(--ink);stroke-width:1.2;stroke-dasharray:5 4"/>`;
      gr += `<text class="tick halo" x="${DR}" y="${DB - 6}" text-anchor="end">dashed: average C<tspan baseline-shift="sub" style="${SUBFS}">θ</tspan> = ${fmt(pc.c, 4)}</text>`;
      gr += `<circle cx="${f1(ax(st.deg))}" cy="${f1(vy(Fs))}" r="4.5" style="fill:var(--edge)"/>`;
      gr += `<line class="axis" x1="${DL}" x2="${DR}" y1="${DB}" y2="${DB}"/>`;
      for (const A of [0, 90, 180, 270, 360]) gr += `<text class="tick" x="${f1(ax(A))}" y="${DB + 16}" text-anchor="middle">${A}°</text>`;
      gr += `<rect class="hit" data-hit="dir" x="${DL}" y="${DT}" width="${DR - DL}" height="${DB - DT}" style="cursor:pointer"/>`;
      dir.innerHTML = gr;

      // 4. plants
      const tx = (t) => DL + ((t - lo) / (hi - lo)) * (DR - DL);
      let gp = `<text class="note" x="${DL}" y="14">C<tspan baseline-shift="sub" style="${SUBFS}">θ</tspan>(K<tspan baseline-shift="sub" style="${SUBFS}">E1</tspan>) for each plant (click: pick)</text>`;
      for (const v of [0, 0.5, 1]) gp += `<line class="gridline" x1="${DL}" x2="${DR}" y1="${f1(vy(v))}" y2="${f1(vy(v))}"/><text class="tick" x="${DL - 6}" y="${f1(vy(v) + 4)}" text-anchor="end">${v}</text>`;
      gp += `<path class="curve" d="${plantCurve.map((v, i) => `${i ? "L" : "M"}${f1(tx(THETAS[i]))} ${f1(vy(v))}`).join("")}"/>`;
      gp += nodes.map((n) => `<circle cx="${f1(tx(n.theta))}" cy="${f1(vy(n.c))}" r="1.9" style="fill:var(--ink-2)"/>`).join("");
      gp += `<line x1="${DL}" x2="${DR}" y1="${f1(vy(cov))}" y2="${f1(vy(cov))}" style="stroke:var(--ink);stroke-width:1.2;stroke-dasharray:5 4"/>`;
      gp += `<text class="tick halo" x="${DR}" y="${DB - 6}" text-anchor="end">dashed: their average C(K<tspan baseline-shift="sub" style="${SUBFS}">E1</tspan>) = ${fmt(cov, 4)}</text>`;
      gp += `<circle cx="${f1(tx(st.theta))}" cy="${f1(vy(pc.c))}" r="4.5" style="fill:var(--edge)"/>`;
      gp += `<line class="axis" x1="${DL}" x2="${DR}" y1="${DB}" y2="${DB}"/>`;
      for (const t of [0.5, 1, 1.5, 2, 2.5]) gp += `<text class="tick" x="${f1(tx(t))}" y="${DB + 16}" text-anchor="middle">${t}</text>`;
      gp += `<text class="tick" x="${DR}" y="${DB + 30}" text-anchor="end">θ</text>`;
      gp += `<rect class="hit" data-hit="plant" x="${DL}" y="${DT}" width="${DR - DL}" height="${DB - DT}" style="cursor:pointer"/>`;
      pl.innerHTML = gp;

      read.innerHTML =
        `<p style="${PS}">Ray θ = ${fmt(st.theta, 2)}, direction ${st.deg}°: unit cost ${JH} = <b>${fmt(Jh, 4)}</b>, threshold radius ${SB} = √(h/Ĵ) = <b>${fmt(sb, 4)}</b>, accepted share of the ray F(${SB}) = <b>${fmt(Fs, 4)}</b>.</p>` +
        `<p style="${PS}">Average over the 128 directions: C<sub>θ</sub>(K<sub>E1</sub>) = <b>${fmt(pc.c, 4)}</b>. Average over the plants as well: C(K<sub>E1</sub>) = <b>${fmt(cov, 4)}</b> (engine).</p>`;
      inputs.forEach((inp) => {
        inp.value = st[inp.dataset.k];
        inp.nextElementSibling.textContent = inp.dataset.k === "deg" ? `${st.deg}°` : fmt(st.theta, 2);
      });
    }
    host.querySelector(".fig-knobs").addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      st[k] = +e.target.value;
      draw();
    });
    const pick = (svg, which) => svg.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("[data-hit]")) return;
      const p = svgPoint(svg, e);
      if (which === "dir") st.deg = clamp(Math.round(((p.x - 48) / (306 - 48)) * 360), 0, 359);
      else st.theta = clamp(+(lo + ((p.x - 48) / (306 - 48)) * (hi - lo)).toFixed(2), lo, hi);
      draw();
    });
    pick(dir, "dir");
    pick(pl, "plant");
    draw();
  };

  // ================================================================================================ three-boundaries
  // Gain-plane grids shared by every copy of the figure (they do not depend on the selected gain).
  const GX = [-1, 6], GY = [-1, 7];
  let STAB = null, COV = null;
  function stabilityGrid(fam) {
    if (STAB) return STAB;
    const xs = Array.from({ length: 141 }, (_, i) => GX[0] + 0.05 * i), ys = Array.from({ length: 161 }, (_, j) => GY[0] + 0.05 * j);
    const thetas = Array.from({ length: 41 }, (_, i) => fam.plant.lo + ((fam.plant.hi - fam.plant.lo) * i) / 40);
    const AB = thetas.map((t) => [fam.A(t), fam.B(t)]);
    const V = xs.map((k1) => ys.map((k2) => {
      let m = 0;
      for (const [A, B] of AB) {
        m = Math.max(m, eigMax(A[0][0] - B[0][0] * k1, A[0][1] - B[0][0] * k2, A[1][0] - B[1][0] * k1, A[1][1] - B[1][0] * k2));
      }
      return m;
    }));
    return (STAB = { xs, ys, V });
  }
  function coverageGrid(C, fam, onProgress) {
    if (COV && COV.done) return COV;
    if (!COV) {
      const xs = Array.from({ length: 29 }, (_, i) => GX[0] + 0.25 * i), ys = Array.from({ length: 33 }, (_, j) => GY[0] + 0.25 * j);
      COV = { xs, ys, V: xs.map(() => new Array(ys.length).fill(NaN)), next: 0, done: false, listeners: [] };
      const total = xs.length * ys.length;
      const step = () => {
        const t0 = performance.now();
        while (COV.next < total && performance.now() - t0 < 24) {
          const i = Math.floor(COV.next / ys.length), j = COV.next % ys.length;
          COV.V[i][j] = C.coverage(fam, [[xs[i], ys[j]]]).value;
          COV.next++;
        }
        COV.done = COV.next >= total;
        COV.listeners.forEach((f) => f());
        if (!COV.done) setTimeout(step, 0);
      };
      setTimeout(step, 0);
    }
    if (onProgress) COV.listeners.push(onProgress);
    return COV;
  }
  // Smith doubling for P = Σ_t (Gᵗ)ᵀ Gᵗ, which solves Gᵀ P G − P = −I when G is stable.
  function dlyap(L, G) {
    let P = L.eye(2), Ak = G;
    for (let i = 0; i < 40; i++) { P = L.add(P, L.mul(L.transpose(Ak), L.mul(P, Ak))); Ak = L.mul(Ak, Ak); }
    return P;
  }
  const RET = Array.from({ length: 201 }, (_, i) => 0.5 + (2 * i) / 200);
  function guardAt(C, fam, k1, k2, rhoRet = 0.5, thetaC = 2.5) {
    const L = C.linalg;
    if (rhoOf(fam, thetaC, k1, k2) >= 1) return { ok: false, why: `plant θ = ${thetaC} is unstable at this gain, so it has no Lyapunov solution` };
    const P = dlyap(L, closedLoop(fam, thetaC, k1, k2)), nP = L.norm2(P);
    let rad = Infinity, at = null;
    for (const t of RET) {
      const G = closedLoop(fam, t, k1, k2), eta = L.minEigSym(L.sub(P, L.mul(L.transpose(G), L.mul(P, G))));
      if (!(eta > 0)) return { ok: false, why: `this P does not certify plant θ = ${fmt(t, 2)} (margin ${fmt(eta, 3)})` };
      const b = fam.B(t), nb = Math.hypot(b[0][0], b[1][0]);
      const a2 = nP * nb * nb, a1 = 2 * L.norm2(L.mul(L.transpose(G), P)) * nb, c0 = (1 - rhoRet) * eta;
      const r = (2 * c0) / (a1 + Math.sqrt(a1 * a1 + 4 * a2 * c0));
      if (r < rad) { rad = r; at = t; }
    }
    return { ok: true, radius: rad, at };
  }

  demos["three-boundaries"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (RL.coverage) is not loaded."; return; }
    const { C, fam, K0, h, lo, hi } = e1();
    const L = C.linalg, id = ++uid;
    const st = { K: [K0[0][0], K0[0][1]], deg: 0, stab: true, guard: true, cov: true };
    const PRESETS = [
      { name: "E1 gain K<sub>E1</sub>", K: [K0[0][0], K0[0][1]] },
      { name: "k₂ = 5", K: [K0[0][0], 5] },
      { name: "k₁ = −0.5, k₂ = 3", K: [-0.5, 3] },
    ];
    const THETAS = Array.from({ length: 201 }, (_, i) => lo + ((hi - lo) * i) / 200);

    host.innerHTML = `<div class="fig-pair">
        <div><svg class="fig tb-ts" viewBox="0 0 320 300" role="img" aria-label="The plane of plant theta and start radius for one direction: accepted starts below the threshold-radius curve, unstable plants hatched"></svg></div>
        <div><svg class="fig tb-gain" viewBox="0 0 320 320" aria-label="Gain plane: gains that stabilize every plant, coverage contours, and the Stage 2 guard around the gain"></svg></div>
      </div>
      <div class="fig-knobs">
        <label class="fig-knob"><span>direction</span><input type="range" min="0" max="179" step="1" value="${st.deg}" aria-label="Direction of the starts, in degrees"><output></output></label>
      </div>
      <div class="fig-buttons">
        <div class="seg" role="group" aria-label="Gain presets">${PRESETS.map((p, i) => `<button type="button" data-preset="${i}" aria-pressed="${i === 0}"${i === 0 ? ' class="on"' : ""}>${p.name}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="Layers of the gain plane">
          <button type="button" data-layer="stab" data-name="stabilizing" class="on" aria-pressed="true">✓ stabilizing</button>
          <button type="button" data-layer="guard" data-name="guard" class="on" aria-pressed="true">✓ guard</button>
          <button type="button" data-layer="cov" data-name="coverage" class="on" aria-pressed="true">✓ coverage</button>
        </div>
      </div>
      <div class="tb-read stage3-readout" aria-live="polite" style="line-height:1.55"></div>
      <p class="fig-status tb-status"></p>`;
    const ts = host.querySelector(".tb-ts"), gain = host.querySelector(".tb-gain"), read = host.querySelector(".tb-read");
    const slider = host.querySelector('input[type="range"]'), status = host.querySelector(".tb-status");
    const defs = `<defs><pattern id="tb-hatch-${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" style="stroke:var(--turn);stroke-width:1.6;opacity:0.55"/></pattern></defs>`;
    const tsG = document.createElementNS(NS, "g"), gainG = document.createElementNS(NS, "g");
    ts.innerHTML = defs;
    ts.appendChild(tsG);
    gain.appendChild(gainG);

    // gain-plane geometry (as in cov-setting)
    const gL = 44, gR = 308, gT = 14, gB = 280;
    const gx = (k) => gL + ((k - GX[0]) / (GX[1] - GX[0])) * (gR - gL), gy = (k) => gB - ((k - GY[0]) / (GY[1] - GY[0])) * (gB - gT);
    const ginv = (p) => [GX[0] + ((p.x - gL) / (gR - gL)) * (GX[1] - GX[0]), GY[0] + ((gB - p.y) / (gB - gT)) * (GY[1] - GY[0])];
    const kHandle = handle(gain, {
      label: "Gain K = [k1 k2]", color: "var(--ink)",
      pos: () => [gx(st.K[0]), gy(st.K[1])],
      drag: (p) => { const [a, b] = ginv(p); st.K = [clamp(a, GX[0], GX[1]), clamp(b, GY[0], GY[1])]; },
      key: (dx, dy, big) => { const s = big ? 0.5 : 0.05; st.K = [clamp(st.K[0] + dx * s, GX[0], GX[1]), clamp(st.K[1] + dy * s, GY[0], GY[1])]; },
      text: () => `K = [${fmt(st.K[0], 2)}, ${fmt(st.K[1], 2)}]`,
    }, () => { syncPresets(); draw(); });
    const topG = document.createElementNS(NS, "g"); // above the handle: the guard disk is smaller than the handle
    topG.style.pointerEvents = "none";
    gain.appendChild(topG);
    gain.appendChild(kHandle.el); // the handle stays on top, above the guard inset

    let stabLayer = "", stabSegs = [];
    // distance (in gain units) from a point to the stability boundary, for placing contour labels clear of it
    const distToStab = (p) => {
      let m = Infinity;
      for (const [a, b] of stabSegs) {
        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0;
        m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
      }
      return m;
    };
    function buildStabLayer() {
      const S = stabilityGrid(fam), dx = (gx(GX[0] + 0.05) - gx(GX[0])) / 2, dyp = (gy(GY[0]) - gy(GY[0] + 0.05)) / 2;
      let fill = "";
      S.xs.forEach((k1, i) => {
        let j = 0;
        while (j < S.ys.length) {
          if (S.V[i][j] < 1) {
            let j2 = j;
            while (j2 + 1 < S.ys.length && S.V[i][j2 + 1] < 1) j2++;
            fill += `<rect x="${f1(gx(k1) - dx)}" y="${f1(gy(S.ys[j2]) - dyp)}" width="${f1(2 * dx + 1)}" height="${f1(gy(S.ys[j]) - gy(S.ys[j2]) + 2 * dyp)}"/>`;
            j = j2 + 1;
          } else j++;
        }
      });
      const iso = isolines(S.xs, S.ys, S.V, 1, gx, gy), line = iso.d;
      stabSegs = iso.segs;
      stabLayer = `<g shape-rendering="crispEdges" style="fill:color-mix(in oklab, var(--certificate) 12%, transparent);stroke:none">${fill}</g>` +
        `<path d="${line}" style="fill:none;stroke:var(--certificate);stroke-width:1.6"/>` +
        `<text class="tick halo" x="${f1(gx(0.15))}" y="${f1(gy(0.62))}" style="fill:var(--certificate)">stabilizes every plant</text>`;
    }
    let covLayer = "";
    function buildCovLayer() {
      const G = coverageGrid(C, fam, null);
      if (!G.done) { covLayer = ""; return; }
      let out = "";
      for (const level of [0.4, 0.5, 0.6, 0.7]) {
        const { d, segs } = isolines(G.xs, G.ys, G.V, level, gx, gy);
        out += `<path d="${d}" style="fill:none;stroke:var(--edge);stroke-width:${level === 0.7 ? 1.6 : 1};stroke-dasharray:${level === 0.7 ? "none" : "4 3"};opacity:0.85"/>`;
        let best = null;
        for (const [p, q] of segs) for (const pt of [p, q]) {
          if (pt[0] > GX[1] - 0.6 || pt[1] > GY[1] - 0.4 || pt[1] < GY[0] + 0.4 || (pt[0] < 1.6 && pt[1] > 4.6) || distToStab(pt) < 0.45) continue;
          const score = pt[0] + 0.3 * pt[1];
          if (!best || score > best.score) best = { pt, score };
        }
        if (best) out += `<text class="tick halo" x="${f1(gx(best.pt[0]) + 3)}" y="${f1(gy(best.pt[1]) - 3)}" style="fill:var(--edge)">${level}</text>`;
      }
      covLayer = out;
    }

    function syncPresets() {
      host.querySelectorAll("button[data-preset]").forEach((b) => {
        const p = PRESETS[+b.dataset.preset], on = Math.abs(p.K[0] - st.K[0]) < 1e-9 && Math.abs(p.K[1] - st.K[1]) < 1e-9;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
      });
    }

    function draw() {
      const [k1, k2] = st.K, K = [[k1, k2]], a = (st.deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)];
      const cov = C.coverage(fam, K).value;
      const sbar = THETAS.map((t) => Math.sqrt(h / L.quadForm(C.costMatrix(fam, K, t), u)));
      const rho = THETAS.map((t) => rhoOf(fam, t, k1, k2));
      const unstable = rho.map((r) => r >= 1);

      // ---- (θ, ς) plane ----
      const tL = 48, tR = 308, tT = 18, tB = 252, SMAX = 3.5;
      const tx = (t) => tL + ((t - lo) / (hi - lo)) * (tR - tL), sy = (s) => tB - (Math.min(s, SMAX) / SMAX) * (tB - tT);
      let g = "";
      // hatch the unstable stretches
      let i = 0;
      const stretches = [];
      while (i < THETAS.length) {
        if (unstable[i]) { let j = i; while (j + 1 < THETAS.length && unstable[j + 1]) j++; stretches.push([i, j]); i = j + 1; } else i++;
      }
      const half = (tx(THETAS[1]) - tx(THETAS[0])) / 2;
      for (const [s0, s1] of stretches) {
        const x0 = Math.max(tL, tx(THETAS[s0]) - half), x1 = Math.min(tR, tx(THETAS[s1]) + half);
        g += `<rect x="${f1(x0)}" y="${tT}" width="${f1(x1 - x0)}" height="${tB - tT}" style="fill:url(#tb-hatch-${id})"/>`;
      }
      let area = `M${f1(tx(lo))} ${tB}`, curve = "";
      THETAS.forEach((t, k) => { area += `L${f1(tx(t))} ${f1(sy(sbar[k]))}`; curve += `${k ? "L" : "M"}${f1(tx(t))} ${f1(sy(sbar[k]))}`; });
      area += `L${f1(tx(hi))} ${tB}Z`;
      g += `<path class="region" d="${area}"/><path d="${curve}" style="fill:none;stroke:var(--edge);stroke-width:2.2"/>`;
      for (const s of [0, 1, 2, 3]) g += `<line class="gridline" x1="${tL}" x2="${tR}" y1="${f1(sy(s))}" y2="${f1(sy(s))}" style="opacity:0.6"/><text class="tick" x="${tL - 6}" y="${f1(sy(s) + 4)}" text-anchor="end">${s}</text>`;
      g += `<line class="axis" x1="${tL}" x2="${tR}" y1="${tB}" y2="${tB}"/><line class="axis" x1="${tL}" x2="${tL}" y1="${tT}" y2="${tB}"/>`;
      for (const t of [0.5, 1, 1.5, 2, 2.5]) g += `<text class="tick" x="${f1(tx(t))}" y="${tB + 16}" text-anchor="middle">${t}</text>`;
      g += `<text class="axis-name" x="${(tL + tR) / 2}" y="${tB + 36}" text-anchor="middle">plant θ (mass)</text>`;
      g += `<text class="axis-name" transform="translate(14 ${(tT + tB) / 2}) rotate(-90)" text-anchor="middle">start radius ς</text>`;
      // markers
      const marks = [];
      if (stretches.length) {
        const [s0, s1] = stretches[0], k = Math.round((s0 + s1) / 2), s = 0.5 * sbar[k];
        marks.push({ kind: "ua", theta: THETAS[k], s, sb: sbar[k], rho: rho[k], J: s * s * (h / (sbar[k] * sbar[k])) });
      }
      let ks = THETAS.findIndex((t) => Math.abs(t - 1.5) < 1e-9);
      if (unstable[ks]) {
        let best = null;
        for (let a0 = 0; a0 < THETAS.length;) {
          if (!unstable[a0]) { let b0 = a0; while (b0 + 1 < THETAS.length && !unstable[b0 + 1]) b0++; if (!best || b0 - a0 > best[1] - best[0]) best = [a0, b0]; a0 = b0 + 1; } else a0++;
        }
        ks = best ? Math.round((best[0] + best[1]) / 2) : -1;
      }
      if (ks >= 0 && 1.5 * sbar[ks] <= SMAX) {
        const s = 1.5 * sbar[ks];
        marks.push({ kind: "sr", theta: THETAS[ks], s, sb: sbar[ks], rho: rho[ks], J: s * s * (h / (sbar[ks] * sbar[ks])) });
      }
      for (const m of marks) {
        const X = tx(m.theta), Y = sy(m.s);
        g += m.kind === "ua" ? `<circle cx="${f1(X)}" cy="${f1(Y)}" r="5.5" style="fill:var(--ink);stroke:var(--surface);stroke-width:1.5"/>`
          : `<circle cx="${f1(X)}" cy="${f1(Y)}" r="5.5" style="fill:var(--surface);stroke:var(--ink);stroke-width:2.2"/>`;
        const right = X < tR - 120;
        g += `<text class="tick halo" x="${f1(X + (right ? 9 : -9))}" y="${f1(Y + 4)}" text-anchor="${right ? "start" : "end"}">${m.kind === "ua" ? "unstable, accepted" : "stable, rejected"}</text>`;
      }
      g += `<text class="tick halo" x="${tR}" y="${tT + 12}" text-anchor="end">direction ${st.deg}°; below the curve: J ≤ h</text>`;
      if (stretches.length) g += `<text class="tick halo" x="${tR}" y="${tT + 28}" text-anchor="end" style="fill:var(--turn-ink)">hatched: unstable (|λ|max ≥ 1)</text>`;
      tsG.innerHTML = g;

      // ---- gain plane ----
      let gg = "";
      for (let k = Math.ceil(GX[0]); k <= GX[1]; k++) gg += `<line class="gridline" x1="${f1(gx(k))}" x2="${f1(gx(k))}" y1="${gT}" y2="${gB}"/><text class="tick" x="${f1(gx(k))}" y="${gB + 16}" text-anchor="middle">${k < 0 ? "−" + -k : k}</text>`;
      for (let k = Math.ceil(GY[0]); k <= GY[1]; k++) gg += `<line class="gridline" x1="${gL}" x2="${gR}" y1="${f1(gy(k))}" y2="${f1(gy(k))}"/><text class="tick" x="${gL - 6}" y="${f1(gy(k) + 4)}" text-anchor="end">${k < 0 ? "−" + -k : k}</text>`;
      if (st.stab) gg += stabLayer;
      if (st.cov) gg += covLayer;
      gg += `<line class="axis" x1="${f1(gx(0))}" x2="${f1(gx(0))}" y1="${gT}" y2="${gB}"/><line class="axis" x1="${gL}" x2="${gR}" y1="${f1(gy(0))}" y2="${f1(gy(0))}"/>`;
      gg += `<text class="axis-name" x="${(gL + gR) / 2}" y="${gB + 34}" text-anchor="middle">k₁ (position gain)</text>`;
      gg += `<text class="axis-name" transform="translate(12 ${(gT + gB) / 2}) rotate(-90)" text-anchor="middle">k₂ (velocity gain)</text>`;
      const kx = gx(K0[0][0]), ky = gy(K0[0][1]);
      gg += `<path d="M${f1(kx - 5)} ${f1(ky - 5)}L${f1(kx + 5)} ${f1(ky + 5)}M${f1(kx - 5)} ${f1(ky + 5)}L${f1(kx + 5)} ${f1(ky - 5)}" style="stroke:var(--ink-2);stroke-width:1.6"/>`;
      const gd = guardAt(C, fam, k1, k2);
      let top = "";
      if (st.guard && gd.ok) {
        const rpx = Math.max(1.2, gx(GX[0] + gd.radius) - gx(GX[0]));
        top += `<circle cx="${f1(gx(k1))}" cy="${f1(gy(k2))}" r="${rpx.toFixed(2)}" style="fill:var(--certificate);stroke:none"/>`;
        // Inset: the window K ± 0.12 magnified, so that the disk (about 2 px at the plot's scale) can be seen.
        const IX = gL + 4, IY = gT + 4, IW = 84, half = 0.12, z = IW / (2 * half), zoom = z / (gx(GX[0] + 1) - gx(GX[0]));
        top += `<rect x="${IX}" y="${IY}" width="${IW}" height="${IW}" style="fill:var(--surface);stroke:var(--certificate);stroke-width:1"/>`;
        top += `<line x1="${IX}" x2="${IX + IW}" y1="${IY + IW / 2}" y2="${IY + IW / 2}" style="stroke:var(--line)"/><line x1="${IX + IW / 2}" x2="${IX + IW / 2}" y1="${IY}" y2="${IY + IW}" style="stroke:var(--line)"/>`;
        top += `<circle cx="${IX + IW / 2}" cy="${IY + IW / 2}" r="${(z * gd.radius).toFixed(2)}" style="fill:color-mix(in oklab, var(--certificate) 30%, transparent);stroke:var(--certificate);stroke-width:1.4"/>`;
        top += `<circle cx="${IX + IW / 2}" cy="${IY + IW / 2}" r="1.8" style="fill:var(--ink)"/>`;
        top += `<text class="tick halo" x="${IX + IW + 5}" y="${IY + 12}" style="fill:var(--certificate)">guard disk at K, ×${Math.round(zoom)}:</text>`;
        top += `<text class="tick halo" x="${IX + IW + 5}" y="${IY + 28}" style="fill:var(--certificate)">radius ${fmt(gd.radius, 3)}</text>`;
      }
      gainG.innerHTML = gg;
      topG.innerHTML = top;
      kHandle.update();

      // ---- read-out ----
      const rMin = Math.min(...rho), rMax = Math.max(...rho), nUn = unstable.filter(Boolean).length;
      const stab = nUn === 0 ? "every plant is stable" : nUn === THETAS.length ? "every plant is unstable" : `the plants with θ ≤ ${fmt(THETAS[stretches[0][1]], 2)} are unstable`;
      let html = `<p style="${PS}">Gain ${tex(`K=[\\,${neg(fmt(k1, 3))}\\ \\ ${neg(fmt(k2, 3))}\\,]`)}: coverage C(K) = <b>${fmt(cov, 4)}</b>; largest eigenvalue magnitude ${tex("|\\lambda|_{\\max}(G_K(\\theta))")} from ${fmt(rMin, 3)} to ${fmt(rMax, 3)} over the plants, so ${stab}.</p>`;
      for (const m of marks) {
        html += m.kind === "ua"
          ? `<p style="${PS}">● Unstable but accepted: plant θ = ${fmt(m.theta, 2)} (${tex("|\\lambda|_{\\max}")} = ${fmt(m.rho, 3)}), start radius ς = ${fmt(m.s, 3)} ≤ ${tex("\\bar\\varsigma")} = ${fmt(m.sb, 3)}, cost J = ${fmt(m.J, 2)} ≤ h = ${fmt(h, 2)}.</p>`
          : `<p style="${PS}">○ Stable but rejected: plant θ = ${fmt(m.theta, 2)} (${tex("|\\lambda|_{\\max}")} = ${fmt(m.rho, 3)}), start radius ς = ${fmt(m.s, 3)} > ${tex("\\bar\\varsigma")} = ${fmt(m.sb, 3)}, cost J = ${fmt(m.J, 2)} > h.</p>`;
      }
      if (!marks.some((m) => m.kind === "ua")) html += `<p style="${PS}">No plant is unstable at this gain, so no start is "unstable but accepted". Try the preset k₂ = 5.</p>`;
      html += `<p style="${PS}">Stage 2 guard at this gain: ${gd.ok ? `the disk ‖ΔK‖ ≤ <b>${fmt(gd.radius, 4)}</b> (binding plant θ = ${fmt(gd.at, 2)})` : `none, because ${gd.why}`}.</p>`;
      read.innerHTML = html;
      slider.value = st.deg;
      slider.nextElementSibling.textContent = `${st.deg}°`;
    }

    slider.addEventListener("input", () => { st.deg = +slider.value; draw(); });
    host.querySelector(".fig-buttons").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.preset) { st.K = PRESETS[+b.dataset.preset].K.slice(); syncPresets(); }
      if (b.dataset.layer) { const k = b.dataset.layer; st[k] = !st[k]; b.classList.toggle("on", st[k]); b.setAttribute("aria-pressed", st[k]); b.textContent = `${st[k] ? "✓" : "○"} ${b.dataset.name}`; }
      draw();
    });

    buildStabLayer();
    draw();
    const start = () => {
      const G = coverageGrid(C, fam, () => {
        const total = G.xs.length * G.ys.length;
        status.textContent = G.done ? "Coverage contours: C(K) on a 29 × 33 grid of gains (engine), joined by linear interpolation." : `Computing coverage contours: ${G.next} of ${total} gains…`;
        if (G.done && !covLayer) { buildCovLayer(); draw(); }
      });
      if (G.done) { buildCovLayer(); draw(); status.textContent = "Coverage contours: C(K) on a 29 × 33 grid of gains (engine), joined by linear interpolation."; }
    };
    if (RL.fig && RL.fig.whenVisible) RL.fig.whenVisible(host, start); else start();
  };
})(globalThis.RL = globalThis.RL || {});
