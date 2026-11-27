/* Stage 3 overlay, Part 20 (proof toolbox): symmetric 2×2 matrices drawn as polar curves. Registers "loewner-polar".
   A symmetric M = [[a, b], [b, c]] gives the quadratic form x̂ᵀMx̂ = a cos²α + 2b sinα cosα + c sin²α on the unit
   direction x̂ = (cos α, sin α). The curve is drawn at radius r₀ + k·x̂ᵀMx̂, so the dashed circle r₀ is the value 0 and
   negative values sit inside it. X ⪯ Y exactly when X's curve never leaves Y's curve.
   Modes: "order" (X against Y, optionally −Y ⪯ X ⪯ Y), "abs" (V = X with |V| and −|V|), "congruence" (GᵀXG, GᵀYG). */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const fmt = (v, d = 3) => {
    if (Math.abs(v) < 5e-13) v = 0;
    const s = Math.abs(v).toFixed(d).replace(/\.?0+$/, "");
    return (v < 0 && s !== "0" ? "−" : "") + s;
  };
  // symmetric matrices as [a, b, c] for [[a, b], [b, c]]; G as [g11, g12, g21, g22]
  const form = ([a, b, c], t) => { const co = Math.cos(t), si = Math.sin(t); return a * co * co + 2 * b * si * co + c * si * si; };
  function eig([a, b, c]) {
    const m = (a + c) / 2, d = (a - c) / 2, r = Math.hypot(d, b), psi = r > 0 ? 0.5 * Math.atan2(b, d) : 0;
    return { l1: m + r, l2: m - r, psi, u1: [Math.cos(psi), Math.sin(psi)], u2: [-Math.sin(psi), Math.cos(psi)] };
  }
  const outer = (l, [p, q]) => [l * p * p, l * p * q, l * q * q];
  const add = (A, B) => A.map((v, i) => v + B[i]);
  const sub = (A, B) => A.map((v, i) => v - B[i]);
  const neg = (A) => A.map((v) => -v);
  function absm(M) { const e = eig(M); return add(outer(Math.abs(e.l1), e.u1), outer(Math.abs(e.l2), e.u2)); }
  function cong([a, b, c], [g11, g12, g21, g22]) {
    const m11 = a * g11 + b * g21, m12 = a * g12 + b * g22, m21 = b * g11 + c * g21, m22 = b * g12 + c * g22;
    return [g11 * m11 + g21 * m21, g11 * m12 + g21 * m22, g12 * m12 + g22 * m22];
  }
  const opnormSym = (M) => { const e = eig(M); return Math.max(Math.abs(e.l1), Math.abs(e.l2)); };
  const opnorm = ([g11, g12, g21, g22]) => Math.sqrt(eig([g11 * g11 + g21 * g21, g11 * g12 + g21 * g22, g12 * g12 + g22 * g22]).l1);
  const TOL = 1e-12;

  const PRESETS = {
    abs: { name: "X and |X|", X: [1, 2, -2], Y: [2.2, -0.4, 2.8], G: [0.5, 0.5, 0, 0.5] },
    cross: { name: "crossing curves", X: [1, 0, 0], Y: [0, 0, 1], G: [1, 0.8, 0, 0.6] },
    step: { name: "the worked step", X: [0.5, 1.5, 0], Y: [1.75, 0.5, 2.5], G: [0.5, 0.5, 0, 0.5] },
  };
  const MODES = { order: "is X ⪯ Y?", abs: "spectral |V|", congruence: "congruence by G" };

  demos["loewner-polar"] = function (host, arg) {
    const st = { mode: MODES[arg] ? arg : "order", two: false, ...structuredClone(PRESETS.abs), phi: 30 };
    if (arg === "step") Object.assign(st, structuredClone(PRESETS.step), { two: true });
    // phone widths (host < 520 px) use a 360-unit drawing, so that 13-unit labels stay about 11 px on screen
    let S = 420, cx = 210, cy = 210, RMAX = 186, R0 = 93;
    const layout = () => {
      const narrow = host.clientWidth > 0 && host.clientWidth < 520;
      S = narrow ? 360 : 420; cx = cy = S / 2; RMAX = narrow ? 158 : 186; R0 = RMAX / 2;
      svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
      return narrow;
    };
    const cell = (m, i, label) => `<input type="number" step="0.1" min="-9" max="9" data-m="${m}" data-i="${i}" aria-label="${label}" style="width:4.6em;font:15px var(--font);padding:3px 4px;border:1px solid var(--line-2);border-radius:6px;background:var(--surface);color:var(--ink)">`;
    const sym = (m, color) => `<div data-box="${m}" style="display:inline-grid;grid-template-columns:auto auto auto;gap:4px 6px;align-items:center;margin:4px 10px">
        <span style="grid-row:1 / span 2;font:italic 18px var(--serif);color:${color}">${m} =</span>
        ${cell(m, 0, `${m}, row 1, column 1`)}${cell(m, 1, `${m}, row 1, column 2, and row 2, column 1`)}
        <output data-mirror="${m}" style="width:4.6em;text-align:center;font:15px var(--font);color:var(--ink-3)"></output>${cell(m, 2, `${m}, row 2, column 2`)}</div>`;
    const gen = `<div data-box="G" style="display:inline-grid;grid-template-columns:auto auto auto;gap:4px 6px;align-items:center;margin:4px 10px">
        <span style="grid-row:1 / span 2;font:italic 18px var(--serif)">G =</span>
        ${cell("G", 0, "G, row 1, column 1")}${cell("G", 1, "G, row 1, column 2")}${cell("G", 2, "G, row 2, column 1")}${cell("G", 3, "G, row 2, column 2")}</div>`;
    host.innerHTML = `<svg class="fig" viewBox="0 0 ${S} ${S}" role="img" aria-label="Quadratic forms of symmetric two by two matrices drawn as polar curves around a dashed zero circle" style="max-width:460px;margin:0 auto"></svg>
      <div class="fig-buttons"><div class="seg" role="group" aria-label="What to show">${Object.entries(MODES).map(([k, v]) => `<button type="button" data-view="${k}">${v}</button>`).join("")}</div></div>
      <div class="fig-buttons" data-only="order"><label style="font:14px var(--font);color:var(--ink-2)"><input type="checkbox" data-two="1"> two-sided: −Y ⪯ X ⪯ Y</label></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;margin-top:6px">${sym("X", "var(--s1)")}${sym("Y", "var(--s2)")}${gen}</div>
      <div class="fig-knobs"><label class="fig-knob"><span>α</span><input type="range" min="0" max="179" step="1" data-phi="1" aria-label="Angle alpha of the unit direction x-hat, in degrees"><output></output></label></div>
      <div class="fig-buttons"><span style="font:13px var(--font);color:var(--ink-3);align-self:center">Load:</span>${Object.entries(PRESETS).map(([k, p]) => `<button class="pill" type="button" data-preset="${k}">${p.name}</button>`).join("")}</div>
      <div class="fig-readout" aria-live="polite" style="margin:8px auto 0;max-width:600px;font:14px/1.5 var(--font);color:var(--ink-2)"></div>`;
    const svg = host.querySelector("svg"), readout = host.querySelector(".fig-readout");

    function curves() {
      const { X, Y, G } = st;
      if (st.mode === "abs") {
        const A = absm(X);
        return [
          { M: A, name: "|V|", read: "x̂ᵀ|V|x̂", style: "stroke:var(--band);stroke-width:2" },
          { M: neg(A), name: "−|V|", read: "−x̂ᵀ|V|x̂", style: "stroke:var(--band);stroke-width:2;stroke-dasharray:6 4" },
          { M: X, name: "V = X", read: "x̂ᵀVx̂", style: "stroke:var(--s1);stroke-width:2.4" },
        ];
      }
      if (st.mode === "congruence") {
        return [
          { M: X, name: "X", read: "x̂ᵀXx̂", style: "stroke:var(--s1);stroke-width:1.2;opacity:0.45" },
          { M: Y, name: "Y", read: "x̂ᵀYx̂", style: "stroke:var(--s2);stroke-width:1.2;opacity:0.45" },
          { M: cong(X, G), name: "GᵀXG", read: "x̂ᵀGᵀXGx̂", style: "stroke:var(--s1);stroke-width:2.4" },
          { M: cong(Y, G), name: "GᵀYG", read: "x̂ᵀGᵀYGx̂", style: "stroke:var(--s2);stroke-width:2.4" },
        ];
      }
      const out = [{ M: Y, name: "Y", read: "x̂ᵀYx̂", style: "stroke:var(--s2);stroke-width:2.4" }];
      if (st.two) out.push({ M: neg(Y), name: "−Y", read: "−x̂ᵀYx̂", style: "stroke:var(--s2);stroke-width:2;stroke-dasharray:6 4" });
      out.push({ M: X, name: "X", read: "x̂ᵀXx̂", style: "stroke:var(--s1);stroke-width:2.4" });
      return out;
    }

    function draw() {
      layout();
      const cs = curves(), n = 360;
      let scale = 0.5;
      for (const c of cs) for (let i = 0; i < n; i++) scale = Math.max(scale, Math.abs(form(c.M, (Math.PI * 2 * i) / n)));
      const k = (RMAX - R0) / scale, rad = (v) => Math.max(0, R0 + k * v);
      const pt = (r, t) => [cx + r * Math.cos(t), cy - r * Math.sin(t)];
      let g = "";
      for (const v of [-scale, -scale / 2, scale / 2, scale]) g += `<circle cx="${cx}" cy="${cy}" r="${rad(v)}" class="gridline" style="fill:none"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${R0}" class="ref-line" style="fill:none"/>
        <text class="tick halo" x="${cx + 4}" y="${cy - R0 - 4}">0</text>
        <text class="tick halo" x="${cx + 4}" y="${cy - RMAX + 14}">${fmt(scale, 2)}</text>
        <text class="tick halo" x="${cx + 4}" y="${cy - 4}">${fmt(-scale, 2)}</text>`;
      // violations of the order, as a thick arc outside the plot
      if (st.mode !== "abs") {
        const [lo, hi] = st.mode === "congruence" ? [cong(st.X, st.G), cong(st.Y, st.G)] : [st.X, st.Y];
        let arc = "", on = false;
        for (let i = 0; i <= 720; i++) {
          const t = (Math.PI * 2 * i) / 720, a = form(lo, t), b = form(hi, t);
          const bad = a > b + TOL || (st.mode === "order" && st.two && a < -b - TOL);
          const [px, py] = pt(RMAX + 9, t);
          if (bad) { arc += `${on ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`; on = true; } else on = false;
        }
        if (arc) g += `<path d="${arc}" style="fill:none;stroke:var(--err);stroke-width:5;stroke-linecap:round"/>`;
      }
      // eigenvector axes of V in the |V| mode
      if (st.mode === "abs") {
        const e = eig(st.X);
        for (const [u, l] of [[e.u1, e.l1], [e.u2, e.l2]]) {
          const t = Math.atan2(u[1], u[0]), [x1, y1] = pt(RMAX, t), [x2, y2] = pt(RMAX, t + Math.PI), [lx, ly] = pt(RMAX - 12, t + 0.12);
          g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" style="stroke:var(--ink-3);stroke-width:1;stroke-dasharray:2 3"/>
            <text class="tick halo" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle">λ = ${fmt(l, 2)}</text>`;
        }
      }
      for (const c of cs) {
        let d = "";
        for (let i = 0; i <= n; i++) { const t = (Math.PI * 2 * i) / n, [px, py] = pt(rad(form(c.M, t)), t); d += `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`; }
        g += `<path d="${d}Z" style="fill:none;${c.style}"/>`;
      }
      // the probe direction
      const t = (st.phi * Math.PI) / 180, [ex, ey] = pt(RMAX + 2, t);
      g += `<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" style="stroke:var(--turn);stroke-width:1.4"/>`;
      for (const c of cs) { const [px, py] = pt(rad(form(c.M, t)), t); g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" style="fill:var(--surface);stroke:var(--ink);stroke-width:1.4"/>`; }
      // "x̂" as an x with a drawn hat: the combining circumflex detaches in some fonts
      const lx = ex > cx ? ex + 4 : ex - 12, ly = ey - 6;
      g += `<text class="note halo" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" style="fill:var(--turn-ink)">x</text>
        <path d="M${(lx + 1.5).toFixed(1)} ${(ly - 10).toFixed(1)}l2.6 -3.2l2.6 3.2" style="fill:none;stroke:var(--turn-ink);stroke-width:1.2"/>`;
      // legend
      cs.forEach((c, i) => {
        g += `<line x1="10" x2="34" y1="${16 + i * 18}" y2="${16 + i * 18}" style="${c.style}"/><text class="tick" x="40" y="${20 + i * 18}">${c.name}</text>`;
      });
      svg.innerHTML = g;

      // controls
      // (data-view, not data-mode: the page switches Story/Textbook/Card on any button[data-mode])
      host.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === st.mode));
      host.querySelector('[data-only="order"]').style.display = st.mode === "order" ? "" : "none";
      host.querySelector("[data-two]").checked = st.two;
      host.querySelector('[data-box="Y"]').style.display = st.mode === "abs" ? "none" : "inline-grid";
      host.querySelector('[data-box="G"]').style.display = st.mode === "congruence" ? "inline-grid" : "none";
      for (const inp of host.querySelectorAll("input[data-m]")) if (document.activeElement !== inp) inp.value = st[inp.dataset.m][+inp.dataset.i];
      for (const o of host.querySelectorAll("output[data-mirror]")) o.textContent = fmt(st[o.dataset.mirror][1]);
      const phiIn = host.querySelector("[data-phi]");
      phiIn.value = st.phi;
      phiIn.nextElementSibling.textContent = `${st.phi}°`;

      // readout
      const vals = cs.map((c) => `${c.read} = ${fmt(form(c.M, t))}`).join(", ");
      let html = `<p style="margin:0 0 4px">At α = ${st.phi}°: ${vals}.</p>`;
      if (st.mode === "order" || st.mode === "congruence") {
        const [A, B, nameA, nameB] = st.mode === "order" ? [st.X, st.Y, "X", "Y"] : [cong(st.X, st.G), cong(st.Y, st.G), "GᵀXG", "GᵀYG"];
        const e = eig(sub(B, A)), worst = Math.atan2(e.u2[1], e.u2[0]);
        const deg = Math.round(((worst * 180) / Math.PI + 360) % 180);
        if (e.l2 >= -TOL) html += `<p style="margin:0 0 4px"><b>${nameA} ⪯ ${nameB}</b>: the smallest eigenvalue of ${nameB} − ${nameA} is ${fmt(e.l2)} ≥ 0, so ${nameA}'s curve never leaves ${nameB}'s.</p>`;
        else html += `<p style="margin:0 0 4px"><b>${nameA} ⪯ ${nameB} fails</b>: ${nameB} − ${nameA} has eigenvalue ${fmt(e.l2)} &lt; 0, worst at α ≈ ${deg}°, where x̂ᵀ${nameA}x̂ = ${fmt(form(A, worst))} &gt; x̂ᵀ${nameB}x̂ = ${fmt(form(B, worst))} (red arc).${e.l1 <= TOL ? ` Instead ${nameB} ⪯ ${nameA}.` : " Neither is below the other: the order is only partial."}</p>`;
        if (st.mode === "order" && st.two) {
          const f = eig(add(st.Y, st.X));
          html += `<p style="margin:0 0 4px">Lower side: the smallest eigenvalue of X + Y is ${fmt(f.l2)}, so −Y ⪯ X ${f.l2 >= -TOL ? "holds" : "fails"}.</p>`;
        }
        if (st.mode === "congruence") {
          const ord = eig(sub(st.Y, st.X)).l2 >= -TOL, ng = opnorm(st.G);
          html += `<p style="margin:0 0 4px">Before G: X ⪯ Y ${ord ? "holds, so it must still hold after G" : "fails; after G it may hold or fail"}. ‖G‖₂ = ${fmt(ng)}; ‖GᵀXG‖₂ = ${fmt(opnormSym(cong(st.X, st.G)))} ≤ ‖G‖₂²‖X‖₂ = ${fmt(ng * ng * opnormSym(st.X))}.</p>`;
        }
      } else {
        const e = eig(st.X), A = absm(st.X);
        html += `<p style="margin:0 0 4px">Eigenvalues of V: ${fmt(e.l1)} along (${fmt(e.u1[0])}, ${fmt(e.u1[1])}) and ${fmt(e.l2)} along (${fmt(e.u2[0])}, ${fmt(e.u2[1])}). |V| keeps the eigenvectors and replaces each eigenvalue by its absolute value: |V| = [[${fmt(A[0])}, ${fmt(A[1])}], [${fmt(A[1])}, ${fmt(A[2])}]].</p>`;
        html += `<p style="margin:0">V's curve stays between −|V| and |V|. It touches |V| along the eigenvector with λ ≥ 0 and −|V| along the one with λ ≤ 0.</p>`;
      }
      readout.innerHTML = html;
    }

    host.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.m) { const v = parseFloat(el.value); if (Number.isFinite(v)) { st[el.dataset.m][+el.dataset.i] = Math.max(-9, Math.min(9, v)); draw(); } }
      else if (el.dataset.phi) { st.phi = +el.value; draw(); }
      else if (el.dataset.two) { st.two = el.checked; draw(); }
    });
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.view) st.mode = b.dataset.view;
      if (b.dataset.preset) { const p = structuredClone(PRESETS[b.dataset.preset]); st.X = p.X; st.Y = p.Y; st.G = p.G; if (b.dataset.preset === "step") st.two = true; }
      draw();
    });
    if (typeof ResizeObserver !== "undefined") {
      let last = null;
      new ResizeObserver(() => { const now = host.clientWidth > 0 && host.clientWidth < 520; if (now !== last) { last = now; draw(); } }).observe(host);
    }
    draw();
  };

  (RL.toolbox = RL.toolbox || {}).matrixOrder = { form, eig, absm, cong, opnorm, opnormSym };
})(globalThis.RL = globalThis.RL || {});
