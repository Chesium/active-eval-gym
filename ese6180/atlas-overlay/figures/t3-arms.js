/* Stage 3 overlay, Part 19: the figure of the station t3-arms (the training grid, the band, the band law and the
   mixture). Writer W3-A.
   "band-grid", on the pinned example E1. Top: the start planes of the three training plants θ = 0.5, 1.5, 2.5. Each
     shows the parent's acceptance ellipse J = h, the band (the ring between the ellipses J = h − w and J = h + w,
     shaded), and the 18 training starts of that plant (six directions 0°, 30°, …, 150° × three radii). A start in the
     band is filled with the band color; outside the band, accepted starts (J ≤ h) are filled gray and rejected ones
     hollow. The area of each dot is proportional to its weight under the chosen training law: the background law
     q_base, the band law q_tar = q_base(·|B), or the mixture q = (1 − λ)q_base + λq_tar. Below: the 54 training costs on
     one cost axis, one row per plant, with the band [h − w, h + w] shaded.
     Controls: the law (buttons), λ (slider, used by the mixture), w (slider, as w/h; E1 uses w/h = 0.1).
     Readout: band members per plant, q_base(B), the weight of one band condition and of one other condition under the
     chosen law, the total weight on the band, and the training objective F(K) = Σ q(z) J(z) of that law at K.
   Every number comes from RL.coverage (lab/coverage.js): arms() (costs, band, qBase, qTar, q) and costMatrix() for the
   ellipses. Buttons use data-view. Labels are at least 11.5 px on screen.
   Colors: --band, --edge and the public ink tokens. */
(function (RL) {
  "use strict";
  const demos = (RL.demos = RL.demos || {});
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const fmt = (v, d = 4) => {
    const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
    return (r < 0 ? "−" : "") + Math.abs(r).toFixed(d);
  };
  const T = (src) => (RL.math ? RL.math.tex(src) : src);
  function seg(x1, y1, x2, y2, color, { w = 1.5, dash = "", op = 1 } = {}) {
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" style="stroke:${color};stroke-width:${w}${dash ? `;stroke-dasharray:${dash}` : ""}${op < 1 ? `;opacity:${op}` : ""}"/>`;
  }
  function label(x, y, s, { size = 14, color = "var(--ink)", anchor = "middle", italic = false } = {}) {
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="halo" style="font-size:${f1(size)}px;fill:${color}${italic ? ";font-style:italic" : ""}">${s}</text>`;
  }
  const pathOf = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("") + "Z";
  let uid = 0; // unique ids for clip paths
  const dotSwatch = (fill, stroke, r = 4.2) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:middle"><circle cx="6" cy="6" r="${r}" style="fill:${fill};stroke:${stroke};stroke-width:1.4"/></svg>`;

  demos["band-grid"] = function (host) {
    if (!RL.coverage) { host.textContent = "The Stage 3 engine (lab/coverage.js) is not loaded."; return; }
    const C = RL.coverage, { family, K } = C.examples.pinned("E1"), h = family.h, pts = family.train.grid.points;
    const st = { law: "q", lambda: family.train.lambda, wRel: 0.1 }, cid = `band-grid-clip-${++uid}`;
    const thetas = [0.5, 1.5, 2.5], names = ["light", "", "heavy"];
    const P = thetas.map((th) => C.costMatrix(family, K, th));
    const Jhat = (M, a) => { const c = Math.cos(a), s = Math.sin(a); return M[0][0] * c * c + 2 * M[0][1] * c * s + M[1][1] * s * s; };
    const W = 480, HTOP = 196, PW = W / 3, E = 2.75;
    host.innerHTML = `<div class="fig-buttons" style="margin:0 0 6px"><div class="seg" role="group" aria-label="Training law">
        <button type="button" data-view="base">${T("q_{\\rm base}")}</button><button type="button" data-view="tar">${T("q_{\\rm tar}")}</button><button type="button" data-view="q">${T("q")} mixture</button></div></div>
      <svg class="fig" viewBox="0 0 ${W} 330" role="img" aria-label="The three training plants of E1: each start plane shows the acceptance ellipse, the band ring and the 18 training starts with dot areas proportional to their training weights; below, the 54 training costs on one axis with the band shaded"><g></g></svg>
      <p class="stage3-readout" style="margin:2px 0 4px"><svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true" style="vertical-align:middle"><line x1="1" y1="5" x2="25" y2="5" style="stroke:var(--edge);stroke-width:1.6"/></svg> ${T("J=h")} &nbsp; <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true" style="vertical-align:middle"><rect x="1" y="2" width="24" height="8" style="fill:var(--band-fill);stroke:var(--band);stroke-width:0.8;stroke-dasharray:3 3"/></svg> band ${T("|J-h|\\le w")} &nbsp; ${dotSwatch("var(--band)", "var(--band-ink)")} in the band &nbsp; ${dotSwatch("var(--ink-3)", "var(--ink-3)")} accepted, outside the band &nbsp; ${dotSwatch("var(--surface)", "var(--ink-3)")} rejected, outside the band &nbsp; dot area ∝ training weight</p>
      <label class="fig-knob" data-role="lam"><span>λ</span><input type="range" min="0.01" max="0.99" step="0.01" data-knob="lambda" aria-label="Mixture weight lambda"><output data-out="lambda"></output></label>
      <label class="fig-knob"><span>w</span><input type="range" min="0.002" max="0.333" step="0.001" data-knob="w" aria-label="Band half-width w, as a fraction of h"><output data-out="w"></output></label>
      <div class="fig-knobs" aria-live="polite"></div>`;
    const svg = host.querySelector("svg"), out = host.querySelector(".fig-knobs");
    const lamIn = host.querySelector('[data-knob="lambda"]'), wIn = host.querySelector('[data-knob="w"]');
    lamIn.value = String(st.lambda); wIn.value = String(st.wRel);
    let lastWidth = 0;

    function draw() {
      const w = st.wRel * h, a = C.arms(family, K, { w, lambda: st.lambda });
      host.querySelector('[data-out="lambda"]').textContent = st.lambda.toFixed(2);
      host.querySelector('[data-out="w"]').textContent = `${w.toFixed(3)} (w/h = ${st.wRel.toFixed(3)})`;
      host.querySelector('[data-role="lam"]').style.opacity = st.law === "q" ? "1" : "0.45";
      host.querySelectorAll("[data-view]").forEach((b) => { const on = b.dataset.view === st.law; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      const px = svg.getBoundingClientRect().width, sc = px > 0 ? px / W : 1, fs = (n) => Math.max(n, 11.5 / sc);
      lastWidth = px;
      const weight = st.law === "base" ? a.qBase : st.law === "tar" ? (a.bandEmpty ? null : a.qTar) : a.q;
      const R0 = 6.4, qRef = 1 / 6; // dot radius R0 for a weight of 1/6
      let g = "";
      // ---------- three start planes ----------
      const top = fs(16) + 6, S = (Math.min(PW, HTOP - top) / 2 - 4) / E;
      thetas.forEach((th, k) => {
        const cx = PW * k + PW / 2, cy = top + (HTOP - top) / 2, X = (x) => cx + S * x, Y = (y) => cy - S * y, M = 120;
        const ring = (lev) => Array.from({ length: M }, (_, j) => { const al = (2 * Math.PI * j) / M, r = Math.sqrt(lev / Jhat(P[k], al)); return [X(Math.min(r, 1.6 * E) * Math.cos(al)), Y(Math.min(r, 1.6 * E) * Math.sin(al))]; });
        g += `<rect x="${f1(PW * k + 3)}" y="${f1(top - 2)}" width="${f1(PW - 6)}" height="${f1(HTOP - top)}" style="fill:none;stroke:var(--line-2);stroke-width:1"/>`;
        g += `<clipPath id="${cid}-${k}"><rect x="${f1(PW * k + 4)}" y="${f1(top - 1)}" width="${f1(PW - 8)}" height="${f1(HTOP - top - 2)}"/></clipPath><g clip-path="url(#${cid}-${k})">`;
        g += seg(X(-E), cy, X(E), cy, "var(--line-2)", { w: 1 }) + seg(cx, Y(E), cx, Y(-E), "var(--line-2)", { w: 1 });
        g += `<path d="${pathOf(ring(h + w))}${pathOf(ring(Math.max(h - w, 1e-9)).reverse())}" style="fill:var(--band-fill);fill-rule:evenodd;stroke:var(--band);stroke-width:0.8;stroke-dasharray:3 3"/>`;
        g += `<path d="${pathOf(ring(h))}" style="fill:none;stroke:var(--edge);stroke-width:1.6"/>`;
        // the 18 training starts of this plant
        pts.forEach((p, i) => {
          if (p.theta !== th) return;
          const inB = a.inBand[i], acc = a.costs[i] <= h, q = weight ? weight[i] : 0;
          const r = q > 0 ? Math.max(0.6, R0 * Math.sqrt(q / qRef)) : 2.2; // area ∝ weight; a floor of 0.6 keeps tiny weights visible (λ > 0.92)
          const fill = inB ? "var(--band)" : acc ? "var(--ink-3)" : "var(--surface)", stroke = inB ? "var(--band-ink)" : "var(--ink-3)";
          g += `<circle cx="${f1(X(p.x[0]))}" cy="${f1(Y(p.x[1]))}" r="${f1(r)}" style="fill:${fill};stroke:${stroke};stroke-width:${q > 0 ? 1.2 : 0.9}${q > 0 ? "" : ";stroke-dasharray:1.5 1.5;fill-opacity:0.35"}"/>`;
        });
        g += "</g>";
        const nIn = pts.filter((p, i) => p.theta === th && a.inBand[i]).length;
        g += label(cx, top - 6, `θ = ${th}${names[k] ? ` (${names[k]})` : ""}`, { size: fs(12.5), color: "var(--ink-2)" });
        g += label(PW * k + 8, HTOP - 6, `band: ${nIn}`, { size: fs(11.5), anchor: "start", color: "var(--band-ink)" });
      });
      // ---------- the 54 costs on one axis ----------
      const yS = HTOP + fs(14) + 8, rowH = Math.max(18, fs(13)), Lm = Math.max(64, fs(12) * 4.4), Rm = 14, Jhi = 1.04 * Math.max(...a.costs);
      const X = (J) => Lm + (J / Jhi) * (W - Lm - Rm), yBot = yS + 3 * rowH;
      g += `<rect x="${f1(X(h - w))}" y="${f1(yS - 4)}" width="${f1(X(h + w) - X(h - w))}" height="${f1(yBot - yS + 6)}" style="fill:var(--band-fill)"/>`;
      g += seg(X(h), yS - 6, X(h), yBot + 2, "var(--edge)", { w: 1, dash: "1 3" });
      g += label(X(h), yS - 8, "h", { size: fs(13), italic: true, color: "var(--edge)" });
      thetas.forEach((th, r) => {
        const yr = yS + (r + 0.5) * rowH;
        g += label(Lm - 6, yr + 0.35 * fs(12), `θ = ${th}`, { size: fs(12), anchor: "end", color: "var(--ink-2)" });
        pts.forEach((p, i) => {
          if (p.theta !== th) return;
          const inB = a.inBand[i], acc = a.costs[i] <= h;
          g += `<circle cx="${f1(X(a.costs[i]))}" cy="${f1(yr)}" r="3.8" style="fill:${inB ? "var(--band)" : acc ? "var(--ink-3)" : "var(--surface)"};stroke:${inB ? "var(--band-ink)" : "var(--ink-3)"};stroke-width:1.2"/>`;
        });
      });
      const yA = yBot + 6;
      g += seg(Lm, yA, W - Rm, yA, "var(--ink-3)", { w: 1 });
      for (let J = 0; J <= Jhi; J += 4) {
        g += seg(X(J), yA, X(J), yA + 4, "var(--ink-3)", { w: 1 });
        g += label(X(J), yA + 4 + fs(12), String(J), { size: fs(12), color: "var(--ink-3)" });
      }
      g += label(W - Rm, yA + 4 + 2.1 * fs(12), "cost J at the parent gain", { size: fs(12), anchor: "end", italic: true, color: "var(--ink-3)" });
      const Htot = Math.ceil(yA + 4 + 2.1 * fs(12) + 8);
      svg.setAttribute("viewBox", `0 0 ${W} ${Htot}`);
      svg.querySelector("g").innerHTML = g;

      // ---------- readout ----------
      const per = thetas.map((th) => pts.filter((p, i) => p.theta === th && a.inBand[i]).length), nB = a.band.length;
      const lines = [];
      lines.push(`band ${T("|J-h|\\le w")} = [${fmt(h - w, 3)}, ${fmt(h + w, 3)}]: <span data-q="nBand" data-v="${nB}">${nB}</span> of 54 conditions (${per.map((n, k) => `${n} at ${T("\\theta=" + thetas[k])}`).join(", ")}), ${T("q_{\\rm base}(\\mathcal B)")} = <span data-q="bandMass" data-v="${a.bandMass}">${fmt(a.bandMass)}</span>`);
      if (!weight) {
        lines.push(`the band is empty: ${T("q_{\\rm tar}")} is undefined (no training cost lies within ${T("w")} of ${T("h")})`);
      } else {
        const iB = a.band[0], iO = a.inBand.findIndex((x) => !x), totB = a.band.reduce((s, i) => s + weight[i], 0);
        const F = weight.reduce((s, q, i) => s + q * a.costs[i], 0);
        const name = st.law === "base" ? "q_{\\rm base}" : st.law === "tar" ? "q_{\\rm tar}" : "q";
        if (nB) lines.push(`under ${T(name)}: one band condition weighs <span data-q="wBand" data-v="${weight[iB]}">${fmt(weight[iB], 5)}</span>, one other condition <span data-q="wOther" data-v="${weight[iO]}">${fmt(weight[iO], 5)}</span>; the band carries <span data-q="wTot" data-v="${totB}">${fmt(totB)}</span> of the total weight`);
        else lines.push(`under ${T(name)}: every condition weighs <span data-q="wOther" data-v="${weight[iO]}">${fmt(weight[iO], 5)}</span> (the band is empty, so the mixture falls back to ${T("q_{\\rm base}")})`);
        lines.push(`training objective at ${T("K")}: ${T("F_{" + name + "}(K)=\\sum_z " + name + "(z)\\,J(z)")} = <span data-q="F" data-v="${F}">${fmt(F)}</span>`);
      }
      out.innerHTML = lines.map((l) => `<p class="stage3-readout" style="margin:2px 0">${l}</p>`).join("");
    }
    let queued = false;
    const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; draw(); }); };
    host.querySelector(".seg").addEventListener("click", (ev) => { const b = ev.target.closest("[data-view]"); if (b) { st.law = b.dataset.view; draw(); } });
    lamIn.addEventListener("input", () => { st.lambda = +lamIn.value; schedule(); });
    wIn.addEventListener("input", () => { st.wRel = +wIn.value; schedule(); });
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => { const wd = svg.getBoundingClientRect().width; if (wd > 0 && Math.abs(wd - lastWidth) > 4) draw(); }).observe(svg);
    }
    draw();
  };
})((globalThis.RL = globalThis.RL || {}));
