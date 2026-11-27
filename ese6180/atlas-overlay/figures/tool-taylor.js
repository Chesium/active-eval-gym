/* Stage 3 overlay, Part 20 (proof toolbox): Taylor's formula with a remainder bound, and the positive root of a
   quadratic. Registers "taylor-1d" and "quadratic-root".
   taylor-1d: the coverage along one ray, φ(y) = F(√(h/y)) (called f(y) in this file's code), with h = 1 and two
   radial laws:
     Rayleigh (σ = 1):          f(y) = 1 − exp(−c/y), c = h/(2σ²) = 1/2  (the running example's Gaussian starts);
     a heavy tail, P(ς > r) = (1 + r²)^(−3/2):  f(y) = 1 − (y/(y + h))^(3/2).
   Its Taylor polynomial T_k of order k at y₀, and the band T_k ± M|y − y₀|^(k+1)/(k+1)!, where M is the largest
   |f^(k+1)| on the interval [(1 − ρ)y₀, (1 + ρ)y₀] (taken on an 801-point grid of the interval, ends included).
   quadratic-root: p(s) = Ξs² + χs − Δ, its positive root s⋆ = 2Δ/(χ + √(χ² + 4ΞΔ)), and the cubic bound
   Δs − χs² − Ξs³ = −s·p(s), positive exactly on 0 < s < s⋆. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const fmt = (v, d = 3) => (!Number.isFinite(v) ? (v > 0 ? "∞" : "−∞") : (v < 0 ? "−" : "") + Math.abs(v).toFixed(d));
  const sci = (v, d = 3) => {
    if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
    if (v === 0) return "0";
    const a = Math.abs(v);
    if (a >= 1e-3 && a < 1e4) return fmt(v, Math.max(0, d - Math.floor(Math.log10(a))));
    const e = Math.floor(Math.log10(a)), m = a / 10 ** e;
    return `${v < 0 ? "−" : ""}${m.toFixed(d)}×10${String(e).replace("-", "⁻").replace(/\d/g, (ch) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[ch])}`;
  };

  // ---------- the two ray-coverage functions and their derivatives (k = 0…4) ----------
  const C = 0.5; // c = h/(2σ²) with h = 1, σ = 1
  function rayleigh(y, k) {
    const u = C / y, e = Math.exp(-u);
    switch (k) {
      case 0: return -Math.expm1(-u);
      case 1: return (-u * u * e) / C;
      case 2: return (u ** 3 * (2 - u) * e) / C ** 2;
      case 3: return (-(u ** 4) * (u * u - 6 * u + 6) * e) / C ** 3;
      default: return (-(u ** 5) * (u ** 3 - 12 * u * u + 36 * u - 24) * e) / C ** 4;
    }
  }
  const falling = (a, j) => { let r = 1; for (let i = 0; i < j; i++) r *= a - i; return r; };
  const binom = (n, j) => { let r = 1; for (let i = 0; i < j; i++) r = (r * (n - i)) / (i + 1); return r; };
  function heavy(y, k) {
    // f = 1 − y^(3/2)(y + 1)^(−3/2); the k-th derivative of the product by Leibniz's rule
    if (k === 0) return 1 - (y / (y + 1)) ** 1.5;
    let s = 0;
    for (let j = 0; j <= k; j++) s += binom(k, j) * falling(1.5, j) * y ** (1.5 - j) * falling(-1.5, k - j) * (y + 1) ** (-1.5 - (k - j));
    return -s;
  }
  // formula: SVG text markup with a raised exponent; the text after it must start with a tspan that has dy="6".
  // The exponent is 0.75 of the formula, but never under --sub-min (viewBox units), which subFloor() keeps at 11.3 px
  // on screen.
  const SUP = (s) => `<tspan dy="-6" style="font-size:max(0.75em, var(--sub-min, 0px))">${s}</tspan>`;
  function subFloor(svg) {
    const px = svg.getBoundingClientRect().width, vw = svg.viewBox.baseVal.width;
    svg.style.setProperty("--sub-min", px > 0 && vw > 0 ? `${Math.ceil((113 * vw) / px) / 10}px` : "0px");
  }
  const FUNCS = {
    rayleigh: { name: "Gaussian starts", d: rayleigh, formula: `φ(y) = 1 − e${SUP("−1/(2y)")}` },
    heavy: { name: "a heavy tail", d: heavy, formula: `φ(y) = 1 − (y/(y + 1))${SUP("3/2")}` },
  };
  // Phone widths: a narrower drawing (360 units instead of 640), so that 13-unit labels stay about 11 px on screen.
  const isNarrow = (host) => host.clientWidth > 0 && host.clientWidth < 520;
  function redrawOnWidth(host, redraw) {
    if (typeof ResizeObserver === "undefined") return;
    let last = isNarrow(host);
    new ResizeObserver(() => { const now = isNarrow(host); if (now !== last) { last = now; redraw(); } }).observe(host);
  }
  const FACT = [1, 1, 2, 6, 24];
  function taylor(F, y0, k, y) {
    let s = 0;
    for (let j = 0; j <= k; j++) s += (F.d(y0, j) * (y - y0) ** j) / FACT[j];
    return s;
  }
  function supOn(F, k, a, b) {
    let m = 0, at = a;
    for (let i = 0; i <= 800; i++) { const t = a + ((b - a) * i) / 800, v = Math.abs(F.d(t, k)); if (v > m) { m = v; at = t; } }
    return { m, at };
  }

  demos["taylor-1d"] = function (host, arg) {
    const st = { fn: arg === "heavy" ? "heavy" : "rayleigh", k: 1, y0: 0.5, frac: 0.5, probe: 0.6 };
    const T = 26, B = 236, LT = 286, LB = 392, H = 424, YMAX = 2, VLO = -0.25, VHI = 1.25;
    let W = 640, L = 64, R = 616, narrow = false;
    const x = (v) => L + (v / YMAX) * (R - L), yv = (v) => B - ((Math.max(VLO, Math.min(VHI, v)) - VLO) / (VHI - VLO)) * (B - T);
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The coverage along one ray as a function of the unit cost y, a Taylor polynomial at y0 with its remainder band, and below it the derivative that the band uses with its largest value on the chosen interval"></svg>
      <div class="fig-buttons">
        <div class="seg" role="group" aria-label="The radial law">${Object.entries(FUNCS).map(([key, f]) => `<button type="button" data-fn="${key}">${f.name}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="The order of the Taylor polynomial">${[1, 2, 3].map((k) => `<button type="button" data-order="${k}">order ${k}</button>`).join("")}</div>
      </div>
      <div class="fig-knobs">
        <label class="fig-knob"><span>y₀</span><input type="range" min="0.2" max="1" step="0.01" data-k="y0" aria-label="Expansion point y0"><output></output></label>
        <label class="fig-knob"><span>η</span><input type="range" min="0.05" max="0.95" step="0.01" data-k="frac" aria-label="Half-width of the interval as a fraction of y0, eta"><output></output></label>
        <label class="fig-knob"><span>y</span><input type="range" min="0.02" max="2" step="0.005" data-k="probe" aria-label="The probe point y"><output></output></label>
      </div>
      <div class="fig-readout" aria-live="polite" style="margin:8px auto 0;max-width:600px;font:14px/1.5 var(--font);color:var(--ink-2)"></div>`;
    const svg = host.querySelector("svg"), readout = host.querySelector(".fig-readout"), inputs = host.querySelectorAll("input[data-k]");

    function draw() {
      narrow = isNarrow(host);
      W = narrow ? 360 : 640; L = narrow ? 44 : 64; R = W - (narrow ? 20 : 24);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      subFloor(svg);
      const F = FUNCS[st.fn], k = st.k, a = (1 - st.frac) * st.y0, b = (1 + st.frac) * st.y0;
      const { m: M, at } = supOn(F, k + 1, a, b);
      const rem = (y) => (M * Math.abs(y - st.y0) ** (k + 1)) / FACT[k + 1];
      const ys = [];
      for (let i = 1; i <= 400; i++) ys.push((YMAX * i) / 400);
      let g = "";
      // the interval, in both panels
      g += `<rect class="region" x="${x(a)}" y="${T}" width="${x(b) - x(a)}" height="${B - T}"/><rect class="region" x="${x(a)}" y="${LT}" width="${x(b) - x(a)}" height="${LB - LT}"/>`;
      for (const v of [0, 0.5, 1]) g += `<line class="gridline" x1="${L}" x2="${R}" y1="${yv(v)}" y2="${yv(v)}"/><text class="tick" x="${L - 8}" y="${yv(v) + 4}" text-anchor="end">${v}</text>`;
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/><line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${B}"/>`;
      // the band: filled on the interval (where it is guaranteed), dashed outside
      const band = (lo, hi) => {
        const pts = ys.filter((v) => v >= lo && v <= hi);
        if (pts.length < 2) return "";
        const up = pts.map((v) => `${x(v).toFixed(1)} ${yv(taylor(F, st.y0, k, v) + rem(v)).toFixed(1)}`);
        const dn = pts.map((v) => `${x(v).toFixed(1)} ${yv(taylor(F, st.y0, k, v) - rem(v)).toFixed(1)}`).reverse();
        return { area: `M${up.join("L")}L${dn.join("L")}Z`, up: `M${up.join("L")}`, dn: `M${dn.join("L")}` };
      };
      const inner = band(a, b);
      for (const part of [band(0, a), band(b, YMAX)]) {
        if (!part) continue;
        g += `<path d="${part.area}" style="fill:color-mix(in oklab, var(--val) 6%, transparent)"/><path d="${part.up}" style="fill:none;stroke:var(--val);stroke-width:1;stroke-dasharray:4 4"/><path d="${part.dn}" style="fill:none;stroke:var(--val);stroke-width:1;stroke-dasharray:4 4"/>`;
      }
      if (inner) g += `<path d="${inner.area}" style="fill:color-mix(in oklab, var(--val) 18%, transparent)"/><path d="${inner.up}" style="fill:none;stroke:var(--val);stroke-width:1.2"/><path d="${inner.dn}" style="fill:none;stroke:var(--val);stroke-width:1.2"/>`;
      // the Taylor polynomial
      g += `<path d="M${ys.map((v) => `${x(v).toFixed(1)} ${yv(taylor(F, st.y0, k, v)).toFixed(1)}`).join("L")}" style="fill:none;stroke:var(--val);stroke-width:2"/>`;
      // the function, and the pieces of it that leave the band
      g += `<path class="curve" d="M${ys.map((v) => `${x(v).toFixed(1)} ${yv(F.d(v, 0)).toFixed(1)}`).join("L")}"/>`;
      let out = "", run = false, outsideInside = false;
      for (const v of ys) {
        const e = Math.abs(F.d(v, 0) - taylor(F, st.y0, k, v)), bad = e > rem(v) * (1 + 1e-9) + 1e-12;
        if (bad && v >= a && v <= b) outsideInside = true;
        if (bad) { out += `${run ? "L" : "M"}${x(v).toFixed(1)} ${yv(F.d(v, 0)).toFixed(1)}`; run = true; } else run = false;
      }
      if (out) g += `<path d="${out}" style="fill:none;stroke:var(--err);stroke-width:3.2;stroke-linecap:round"/>`;
      // the expansion point and the probe
      const f0 = F.d(st.y0, 0), fp = F.d(st.probe, 0), tp = taylor(F, st.y0, k, st.probe);
      g += `<line class="ref-line" x1="${x(st.y0)}" x2="${x(st.y0)}" y1="${T}" y2="${LB}"/><circle cx="${x(st.y0)}" cy="${yv(f0)}" r="4.5" style="fill:var(--ink)"/>
        <text class="note halo" x="${x(st.y0) + 6}" y="${T + 14}">y₀</text>
        <line x1="${x(st.probe)}" x2="${x(st.probe)}" y1="${T}" y2="${B}" style="stroke:var(--turn);stroke-width:1.2"/>
        <circle cx="${x(st.probe)}" cy="${yv(fp)}" r="4" style="fill:var(--surface);stroke:var(--ink);stroke-width:1.6"/>
        <circle cx="${x(st.probe)}" cy="${yv(tp)}" r="4" style="fill:var(--surface);stroke:var(--val);stroke-width:1.6"/>
        <text class="note halo" x="${x(st.probe) + 6}" y="${B - 8}" style="fill:var(--turn-ink)">y</text>
        <text class="note halo" x="${(x(a) + x(b)) / 2}" y="${B - 8}" text-anchor="middle">interval</text>`;
      // the lower panel: |f^(k+1)| and its sup on the interval
      const top = Math.max(M * 1.35, 1e-9), yl = (v) => LB - (Math.min(v, top) / top) * (LB - LT);
      // values above the scale are drawn at its top; each such stretch gets an "off scale" arrow, so that it is not
      // mistaken for a real plateau
      let lp = "", clipRuns = [], inClip = false;
      for (const v of ys) {
        const dv = Math.abs(F.d(v, k + 1)), over = dv > top;
        if (over && !inClip) clipRuns.push([v, v]);
        if (over) clipRuns[clipRuns.length - 1][1] = v;
        inClip = over;
        lp += `${lp ? "L" : "M"}${x(v).toFixed(1)} ${yl(dv).toFixed(1)}`;
      }
      g += `<line class="axis" x1="${L}" x2="${R}" y1="${LB}" y2="${LB}"/><line class="axis" x1="${L}" x2="${L}" y1="${LT}" y2="${LB}"/>
        <path class="curve" d="${lp}" style="stroke-width:1.6"/>
        <line x1="${x(a)}" x2="${x(b)}" y1="${yl(M)}" y2="${yl(M)}" style="stroke:var(--val);stroke-width:1.6"/>
        <circle cx="${x(at)}" cy="${yl(M)}" r="4" style="fill:var(--val)"/>
        <text class="tick" x="${L - 8}" y="${yl(M) + 4}" text-anchor="end">M</text><text class="tick" x="${L - 8}" y="${LB + 4}" text-anchor="end">0</text>
        <text class="note" x="${L}" y="${LT - 10}">|φ${"′".repeat(k + 1)}(y)|; M = ${narrow ? "its max on the interval" : "its largest value on the interval"} = ${sci(M, 2)}</text>`;
      for (const [u0, u1] of clipRuns) g += `<text class="tick halo" x="${((x(u0) + x(u1)) / 2).toFixed(1)}" y="${LT + 16}" text-anchor="${x(u0) < L + 30 ? "start" : "middle"}">↑ off scale</text>`;
      for (const v of [0, 0.5, 1, 1.5, 2]) g += `<text class="tick" x="${x(v)}" y="${LB + 18}" text-anchor="middle">${v}</text>`;
      g += `<text class="axis-name" x="${R + 7}" y="${LB + 5}">y</text>
        <text class="note" x="${L}" y="${T - 10}">${F.formula}<tspan dy="6">${narrow ? `; blue: order ${k} at y₀` : `, its order-${k} Taylor polynomial at y₀, and the band ± M|y − y₀|${"²³⁴"[k - 1]}/${FACT[k + 1]}`}</tspan></text>`;
      g += `<rect class="hit" x="${L}" y="${T}" width="${R - L}" height="${B - T}" style="cursor:ew-resize"/>`;
      svg.innerHTML = g;
      inputs.forEach((inp) => { inp.value = st[inp.dataset.k]; inp.nextElementSibling.textContent = fmt(st[inp.dataset.k], 2); });
      host.querySelectorAll("[data-fn]").forEach((bt) => bt.classList.toggle("on", bt.dataset.fn === st.fn));
      host.querySelectorAll("[data-order]").forEach((bt) => bt.classList.toggle("on", +bt.dataset.order === st.k));

      const inside = st.probe >= a && st.probe <= b, err = Math.abs(fp - tp), bound = rem(st.probe);
      let html = `<p style="margin:0 0 4px">Interval [${fmt(a)}, ${fmt(b)}] = [(1 − η)y₀, (1 + η)y₀]. The order-${k} bound uses M = max |φ${"′".repeat(k + 1)}| there = <b>${sci(M, 3)}</b>.</p>`;
      html += `<p style="margin:0 0 4px">At y = ${fmt(st.probe)}: true error |φ(y) − T${k}(y)| = <b>${sci(err, 3)}</b>; bound M|y − y₀|${"²³⁴"[k - 1]}/${FACT[k + 1]} = <b>${sci(bound, 3)}</b>. `;
      html += inside ? `y is in the interval, so the bound is guaranteed.</p>` : `<span style="color:var(--err-ink)">y is outside the interval: the derivative between y₀ and y was never bounded, so nothing is guaranteed${err > bound ? ", and here the bound fails" : ""}.</span></p>`;
      if (outsideInside) html += `<p style="margin:0;color:var(--err-ink)">The curve left the band inside the interval. That can only mean the 801-point grid missed the true maximum M.</p>`;
      readout.innerHTML = html;
    }

    host.addEventListener("input", (e) => {
      const key = e.target.dataset?.k;
      if (!key) return;
      st[key] = +e.target.value;
      draw();
    });
    host.querySelector(".fig-buttons").addEventListener("click", (e) => {
      const bt = e.target.closest("button");
      if (!bt) return;
      if (bt.dataset.fn) st.fn = bt.dataset.fn;
      if (bt.dataset.order) st.k = +bt.dataset.order;
      draw();
    });
    // drag in the upper panel to move the probe
    let dragging = false;
    const probeAt = (ev) => {
      const box = svg.getBoundingClientRect(), px = ((ev.clientX - box.left) / box.width) * W;
      st.probe = Math.max(0.02, Math.min(YMAX, Math.round((((px - L) / (R - L)) * YMAX) / 0.005) * 0.005));
      draw();
    };
    svg.addEventListener("pointerdown", (ev) => { if (ev.target.classList.contains("hit")) { dragging = true; svg.setPointerCapture(ev.pointerId); probeAt(ev); } });
    svg.addEventListener("pointermove", (ev) => { if (dragging) probeAt(ev); });
    svg.addEventListener("pointerup", () => { dragging = false; });
    redrawOnWidth(host, draw);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => subFloor(svg)).observe(svg);
    draw();
  };

  // ---------- the positive root of Ξs² + χs − Δ ----------
  // Stable by sign, as lab/coverage.js computes it: rationalized when χ ≥ 0, the textbook form when χ < 0.
  // With Ξ = 0 the textbook form is undefined; the rationalized one gives Δ/χ for χ > 0 and +∞ for χ ≤ 0
  // (the bound Δs − χs² is then positive for every s > 0).
  function roots(D, chi, Xi) {
    const disc = Math.sqrt(chi * chi + 4 * Xi * D);
    const rationalized = chi + disc > 0 ? (2 * D) / (chi + disc) : Infinity;
    const textbook = Xi > 0 ? (-chi + disc) / (2 * Xi) : NaN;
    const stable = Xi > 0 ? (chi >= 0 ? rationalized : textbook) : rationalized;
    return { disc, rationalized, textbook, stable };
  }
  // Digits on which two numbers agree (16 when equal).
  const digits = (a, ref) => (a === ref ? 16 : Number.isFinite(a) && ref ? Math.max(0, Math.min(16, -Math.log10(Math.abs(a - ref) / Math.abs(ref)))) : 0);

  // {{quadratic-root}}: free sliders. {{quadratic-root e1}}: the running example E1. Δ = ċ₁ − ċ₀, χ₂ and Ξ₃ are read
  // live from the engine (RL.coverage.constants on the pinned E1 family and gain), not copied, so an engine
  // correction updates the figure; s_max is marked, and a button restores the engine values after the sliders move.
  function e1Constants() {
    const C = RL.coverage;
    if (!C || !C.examples || !C.constants) return null;
    const { family, K } = C.examples.pinned("E1");
    const cs = C.constants(family, K);
    if (!cs.applicable) return null;
    return { D: cs.cdotDiff, chi: cs.chi2, Xi: cs.Xi3, sMax: cs.sMax, sStar: cs.sStar };
  }

  demos["quadratic-root"] = function (host, arg) {
    let ref = null, refNote = "";
    if (arg === "e1") {
      try { ref = e1Constants(); } catch (err) { ref = null; }
      if (!ref) refNote = "The engine's E1 constants are not available here, so the sliders start at the default values.";
    }
    const st = ref ? { D: ref.D, chi: ref.chi, Xi: ref.Xi } : { D: 0.02, chi: -0.5, Xi: 3 };
    // slider ranges [min, max, step]: the default ones, or ones scaled to E1 (wide enough for a corrected engine value)
    const KNOB = ref
      ? { D: [0.0005, Math.max(0.05, 2 * ref.D), 0.0005], chi: [-Math.max(0.1, 2 * Math.abs(ref.chi)), Math.max(0.1, 2 * Math.abs(ref.chi)), 0.0005], Xi: [0, Math.max(0.5, 2 * ref.Xi), 0.0025] }
      : { D: [0.002, 0.2, 0.002], chi: [-1, 1, 0.02], Xi: [0, 6, 0.05] };
    const DIG = ref ? { D: 4, chi: 4, Xi: 4 } : { D: 3, chi: 2, Xi: 2 };
    const T1 = 26, B1 = 176, T2 = 222, B2 = 352, H = 384;
    const SMAX = ref ? Math.max(0.5, Math.ceil((1.3 * Math.max(Number.isFinite(ref.sStar) ? ref.sStar : 0, ref.sMax)) * 10) / 10) : 0.5;
    let W = 640, L = 64, R = 616, narrow = false;
    const x = (s) => L + (s / SMAX) * (R - L);
    const knob = (k, sym, label) => `<label class="fig-knob"><span>${sym}</span><input type="range" min="${KNOB[k][0]}" max="${KNOB[k][1]}" step="${KNOB[k][2]}" data-k="${k}" aria-label="${label}"><output></output></label>`;
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Above, the parabola Xi s squared plus chi s minus Delta and its positive root; below, the cubic lower bound Delta s minus chi s squared minus Xi s cubed, positive up to the same root${ref ? "; values from the running example E1" : ""}"></svg>
      <div class="fig-knobs">
        ${knob("D", "Δ", ref ? "Delta, the first-order advantage c-dot-1 minus c-dot-0" : "Delta, the first-order advantage")}
        ${knob("chi", ref ? "χ₂" : "χ", ref ? "chi 2, the exact second-order coefficient" : "chi, the second-order coefficient, either sign")}
        ${knob("Xi", ref ? "Ξ₃" : "Ξ", ref ? "Xi 3, the worst-case third-order constant" : "Xi, the worst-case third-order coefficient")}
      </div>
      ${ref ? `<div class="fig-buttons"><button class="pill" type="button" data-reset="1">E1 values from the engine</button></div>` : ""}
      <div class="fig-readout" aria-live="polite" style="margin:8px auto 0;max-width:600px;font:14px/1.5 var(--font);color:var(--ink-2)"></div>`;
    const svg = host.querySelector("svg"), readout = host.querySelector(".fig-readout"), inputs = host.querySelectorAll("input[data-k]");

    // focus: zoom the vertical scale on the positive part (values below −2·max are drawn at the floor)
    function panel(f, top, bot, label, focus = false) {
      const ss = [];
      for (let i = 0; i <= 300; i++) ss.push((SMAX * i) / 300);
      const vals = ss.map(f);
      let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
      if (focus && hi > 0) lo = Math.max(lo, -2 * hi);
      if (hi - lo < 1e-12) { hi = lo + 1; }
      const pad = 0.08 * (hi - lo);
      lo -= pad; hi += pad;
      const y = (v) => bot - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (bot - top);
      const d = ss.map((s, i) => `${i ? "L" : "M"}${x(s).toFixed(1)} ${y(vals[i]).toFixed(1)}`).join("");
      return { y, d, g: `<line class="axis" x1="${L}" x2="${L}" y1="${top}" y2="${bot}"/><line class="axis" x1="${L}" x2="${R}" y1="${y(0)}" y2="${y(0)}"/><text class="tick" x="${L - 8}" y="${y(0) + 4}" text-anchor="end">0</text><text class="note" x="${L}" y="${top - 10}">${label}</text>` };
    }

    function draw() {
      narrow = isNarrow(host);
      W = narrow ? 360 : 640; L = narrow ? 40 : 64; R = W - (narrow ? 20 : 24);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const { D, chi, Xi } = st, r = roots(D, chi, Xi), s0 = r.stable;
      const p = panel((s) => Xi * s * s + chi * s - D, T1, B1, ref
        ? (narrow ? "E1: p(s) = Ξ₃s² + χ₂s − Δ" : "E1: p(s) = Ξ₃s² + χ₂s − Δ, with Δ = ċ₁ − ċ₀ from the engine")
        : (narrow ? "p(s) = Ξs² + χs − Δ" : "p(s) = Ξs² + χs − Δ: below zero at s = 0, crosses once"));
      const q = panel((s) => D * s - chi * s * s - Xi * s * s * s, T2, B2, ref
        ? (narrow ? "Δs − χ₂s² − Ξ₃s³" : "the refined lower bound Δs − χ₂s² − Ξ₃s³: positive up to s⋆")
        : (narrow ? "Δs − χs² − Ξs³ = −s·p(s)" : "the lower bound Δs − χs² − Ξs³ = −s·p(s): positive up to the same root"), true);
      let g = p.g + q.g;
      if (ref) {
        // the admissible radius: the guarantee covers 0 < s < min(s_max, s⋆)
        g += `<line x1="${x(ref.sMax)}" x2="${x(ref.sMax)}" y1="${T1}" y2="${B2}" style="stroke:var(--ink-3);stroke-width:1.4;stroke-dasharray:2 4"/>
          <text class="tick halo" x="${x(ref.sMax) + 4}" y="${B2 - 6}">s_max</text>`;
      }
      // E1 mode: the theorem covers only 0 < s ≤ s_max with s < s⋆, so the shading stops at min(s_max, s⋆)
      const sMaxBinds = !!ref && ref.sMax < s0;
      const sEnd = Math.min(SMAX, s0, ref ? ref.sMax : Infinity);
      if (sMaxBinds && sEnd > 0) g += `<text class="tick halo" x="${x(ref.sMax) - 4}" y="${T1 + 14}" text-anchor="end">s_max binds</text>`;
      if (sEnd > 0) {
        // the guaranteed range, shaded in both panels
        g += `<rect x="${L}" y="${T1}" width="${x(sEnd) - L}" height="${B1 - T1}" style="fill:color-mix(in oklab, var(--arm1) 9%, transparent)"/>`;
        let area = `M${L} ${q.y(0)}`;
        for (let i = 0; i <= 200; i++) { const s = (sEnd * i) / 200; area += `L${x(s).toFixed(1)} ${q.y(D * s - chi * s * s - Xi * s ** 3).toFixed(1)}`; }
        g += `<path d="${area}L${x(sEnd)} ${q.y(0)}Z" style="fill:color-mix(in oklab, var(--arm1) 28%, transparent)"/>`;
      }
      g += `<path class="curve" d="${p.d}"/><path class="curve" d="${q.d}"/>`;
      if (s0 <= SMAX) {
        g += `<line x1="${x(s0)}" x2="${x(s0)}" y1="${T1}" y2="${B2}" style="stroke:var(--arm1);stroke-width:1.6;stroke-dasharray:5 4"/>
          <circle cx="${x(s0)}" cy="${p.y(0)}" r="5" style="fill:var(--arm1)"/><circle cx="${x(s0)}" cy="${q.y(0)}" r="5" style="fill:var(--arm1)"/>
          <text class="note halo" x="${x(s0) + (x(s0) > R - 100 ? -7 : 7)}" y="${p.y(0) - 8}" text-anchor="${x(s0) > R - 100 ? "end" : "start"}" style="fill:var(--arm1-ink)">s⋆ = ${fmt(s0, 4)}</text>`;
      } else {
        g += `<text class="note halo" x="${R - 4}" y="${p.y(0) - 8}" text-anchor="end" style="fill:var(--arm1-ink)">s⋆ = ${Number.isFinite(s0) ? fmt(s0, 3) : "∞"} →</text>`;
      }
      for (let i = 0; i <= 5; i++) { const s = +((SMAX * i) / 5).toFixed(3); g += `<text class="tick" x="${x(s)}" y="${B2 + 18}" text-anchor="middle">${s}</text>`; }
      g += `<text class="axis-name" x="${R + 7}" y="${q.y(0) + 5}">s</text>`;
      svg.innerHTML = g;
      inputs.forEach((inp) => { inp.value = st[inp.dataset.k]; inp.nextElementSibling.textContent = fmt(st[inp.dataset.k], DIG[inp.dataset.k]); });

      let html = refNote ? `<p style="margin:0 0 4px">${refNote}</p>` : "";
      if (ref) {
        const moved = st.D !== ref.D || st.chi !== ref.chi || st.Xi !== ref.Xi;
        html += `<p style="margin:0 0 4px"><b>E1, read live from the engine:</b> Δ = ċ₁ − ċ₀ = ${fmt(ref.D, 6)}, χ₂ = ${fmt(ref.chi, 6)}, Ξ₃ = ${fmt(ref.Xi, 6)}; s_max = ${fmt(ref.sMax, 4)} and the engine's s⋆ = ${Number.isFinite(ref.sStar) ? fmt(ref.sStar, 4) : "∞"} (numerical, not interval-certified). The theorem covers 0 &lt; s ≤ s_max with s &lt; s⋆, here up to ${fmt(Math.min(ref.sMax, ref.sStar), 4)}.${moved ? " The sliders have moved away from these values." : ""}</p>`;
        const bind = !(s0 > 0)
          ? "With these sliders there is no guarantee: Δ ≤ 0."
          : sMaxBinds
            ? `With these sliders s⋆ = ${Number.isFinite(s0) ? fmt(s0, 4) : "∞"} lies beyond s_max = ${fmt(ref.sMax, 4)}, so <b>s_max binds</b>: the shading stops at s_max. The cubic bound is still positive between s_max and s⋆, but the theorem does not cover those steps, because admissibility is checked only up to s_max.`
            : `With these sliders <b>s⋆ binds</b>: s⋆ = ${fmt(s0, 4)} ≤ s_max = ${fmt(ref.sMax, 4)}, and the cubic bound turns negative there.`;
        html += `<p style="margin:0 0 4px">${bind}</p>`;
      }
      html += `<p style="margin:0 0 4px">√(χ² + 4ΞΔ) = ${fmt(r.disc, 4)}. Rationalized 2Δ/(χ + √·) = <b>${Number.isFinite(r.rationalized) ? fmt(r.rationalized, 5) : "∞"}</b>; textbook (−χ + √·)/(2Ξ) = <b>${Xi > 0 ? fmt(r.textbook, 5) : "undefined (Ξ = 0)"}</b>.</p>`;
      if (Xi === 0) html += `<p style="margin:0 0 4px">With Ξ = 0 the bound is Δs − χs². ${chi > 0 ? `It is positive for s < Δ/χ = ${fmt(D / chi, 4)}, which is what the rationalized form returns.` : "With χ ≤ 0 it is positive for every s > 0: there is no positive root."}</p>`;
      else html += `<p style="margin:0 0 4px">The bound is positive exactly for 0 &lt; s &lt; s⋆. Raising Δ lowers the parabola and moves s⋆ right: ds⋆/dΔ = 1/√(χ² + 4ΞΔ) = ${fmt(1 / r.disc, 3)} &gt; 0.</p>`;
      if (Xi > 0) {
        const rows = [1e-4, 1e-8, 1e-12].map((scale) => {
          const rr = roots(D * scale, chi, Xi);
          return `<li>Δ = ${sci(D * scale, 1)}: rationalized ${sci(rr.rationalized, 6)} (${digits(rr.rationalized, rr.stable).toFixed(0)} digits), textbook ${sci(rr.textbook, 6)} (${digits(rr.textbook, rr.stable).toFixed(0)} digits)</li>`;
        });
        html += `<p style="margin:0">Shrink Δ with this χ and Ξ, in double precision. Digits are counted against the form without a subtraction (${chi >= 0 ? "rationalized, since χ ≥ 0" : "textbook, since χ &lt; 0"}):</p><ul style="margin:0;padding-left:1.2em">${rows.join("")}</ul>`;
      }
      readout.innerHTML = html;
    }
    host.addEventListener("input", (e) => {
      const key = e.target.dataset?.k;
      if (!key) return;
      st[key] = +e.target.value;
      draw();
    });
    if (ref) host.querySelector("[data-reset]").addEventListener("click", () => { Object.assign(st, { D: ref.D, chi: ref.chi, Xi: ref.Xi }); draw(); });
    redrawOnWidth(host, draw);
    draw();
  };

  (RL.toolbox = RL.toolbox || {}).taylor = { FUNCS, taylor, supOn, roots };
})(globalThis.RL = globalThis.RL || {});
