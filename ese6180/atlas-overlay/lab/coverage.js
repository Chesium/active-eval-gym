/* RL.coverage: the Stage 3 boundary-targeting engine.

   DOM-free, dependency-free and deterministic. It computes every quantity in the Stage 3 section of the report
   (05b_stage3_boundary_targeting.tex): Lemma stage3_turn, Lemma stage3_band, Theorem stage3_edge (ray and edge
   forms), Corollary stage3_rate, Lemma stage3_intervals, the per-direction constants, Theorem stage3_radius and
   Corollary stage3_structural. The model is a small linear family x+ = A(θ)x + B(θ)u with u = -Kx.

   Conventions (see lab/API.md for the full reference):
   - Matrices are arrays of rows. A gain K is m×n. A gradient g_z = ∇_K J is m×n, compared by the Frobenius product.
   - A family is built once by C.family(params). Every other call takes (family, K, opts) and returns a plain object
     of numbers and arrays. Results that depend only on K are cached by K (LRU), so slider updates are cheap.
   - The reference law is a list of plant nodes (θ, weight) times a list of reset directions (x̂, weight) times a
     radial law. Continuous laws are handled by quadrature, and C.quadError reports the quadrature error.
   - Arms: i = 0 is the background (uniform) arm, i = 1 the targeted arm. Moves are K + s·D̂_i.

   Loading: in the atlas bundle as a classic script; in Node with `globalThis.RL = {}; require(".../coverage.js")`. */
(function (RL) {
  "use strict";

  const VERSION = "1.0.0";
  const SOURCE = "05b_stage3_boundary_targeting.tex (Stage 3 draft of 2026-11-20)";
  const CACHE_LIMIT = 24;

  // ============================================================================================ 1. Seeded randomness
  // mulberry32, as in the atlas lab core: the whole state is one integer, so runs replay exactly.
  function rng(seed = 1) {
    let s = seed >>> 0;
    const next = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      uniform: (a = 0, b = 1) => a + (b - a) * next(),
      int: (k) => Math.floor(next() * k),
      // Box–Muller without a spare value, so the state stays one integer.
      normal() {
        const u = 1 - next(), v = next();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      },
      get state() { return s; },
      set state(v) { s = v >>> 0; },
    };
  }

  // ============================================================================================ 2. Linear algebra
  function zeros(r, c) {
    const M = new Array(r);
    for (let i = 0; i < r; i++) { const row = new Array(c); for (let j = 0; j < c; j++) row[j] = 0; M[i] = row; }
    return M;
  }
  function eye(n) { const M = zeros(n, n); for (let i = 0; i < n; i++) M[i][i] = 1; return M; }
  function clone(A) { return A.map((row) => row.slice()); }
  function transpose(A) {
    const r = A.length, c = A[0].length, T = zeros(c, r);
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) T[j][i] = A[i][j];
    return T;
  }
  function mul(A, B) {
    const r = A.length, k = B.length, c = B[0].length, C = zeros(r, c);
    for (let i = 0; i < r; i++) {
      const Ai = A[i], Ci = C[i];
      for (let p = 0; p < k; p++) { const a = Ai[p], Bp = B[p]; for (let j = 0; j < c; j++) Ci[j] += a * Bp[j]; }
    }
    return C;
  }
  function axpy(A, s, B) { // A + s·B
    const r = A.length, c = A[0].length, C = new Array(r);
    for (let i = 0; i < r; i++) { const Ai = A[i], Bi = B[i], row = new Array(c); for (let j = 0; j < c; j++) row[j] = Ai[j] + s * Bi[j]; C[i] = row; }
    return C;
  }
  function add(A, B) {
    const r = A.length, c = A[0].length, C = new Array(r);
    for (let i = 0; i < r; i++) { const Ai = A[i], Bi = B[i], row = new Array(c); for (let j = 0; j < c; j++) row[j] = Ai[j] + Bi[j]; C[i] = row; }
    return C;
  }
  function sub(A, B) {
    const r = A.length, c = A[0].length, C = new Array(r);
    for (let i = 0; i < r; i++) { const Ai = A[i], Bi = B[i], row = new Array(c); for (let j = 0; j < c; j++) row[j] = Ai[j] - Bi[j]; C[i] = row; }
    return C;
  }
  function scale(A, s) {
    const r = A.length, c = A[0].length, C = new Array(r);
    for (let i = 0; i < r; i++) { const Ai = A[i], row = new Array(c); for (let j = 0; j < c; j++) row[j] = s * Ai[j]; C[i] = row; }
    return C;
  }
  function symPart(A) { return A.map((row, i) => row.map((v, j) => 0.5 * (v + A[j][i]))); }
  function dotF(A, B) { let s = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) s += A[i][j] * B[i][j]; return s; }
  function normF(A) { return Math.sqrt(dotF(A, A)); }
  function quadForm(S, x) {
    let s = 0;
    for (let i = 0; i < x.length; i++) for (let j = 0; j < x.length; j++) s += x[i] * S[i][j] * x[j];
    return s;
  }

  // Symmetric eigen-decomposition. Values in decreasing order; vectors are the columns of `vectors`.
  // n = 1, 2: closed form. n >= 3: cyclic Jacobi.
  function eig2(a, b, c) {
    const mean = 0.5 * (a + c), half = 0.5 * (a - c), rad = Math.hypot(half, b);
    const l1 = mean + rad, l2 = mean - rad;
    let v0, v1;
    if (rad === 0) { v0 = 1; v1 = 0; }
    else if (half >= 0) { v0 = half + rad; v1 = b; } // (λ1 - c, b)
    else { v0 = b; v1 = rad - half; }                 // (b, λ1 - a)
    const nv = Math.hypot(v0, v1); v0 /= nv; v1 /= nv;
    return { values: [l1, l2], vectors: [[v0, -v1], [v1, v0]] };
  }
  function jacobi(S) {
    const n = S.length, A = symPart(S), V = eye(n);
    let fro = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) fro += A[i][j] * A[i][j];
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off === 0 || off <= 1e-34 * fro) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (A[p][q] === 0) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    const order = [...Array(n).keys()].sort((i, j) => A[j][j] - A[i][i]);
    return { values: order.map((i) => A[i][i]), vectors: V.map((row) => order.map((i) => row[i])) };
  }
  function eigSym(S) {
    const n = S.length;
    if (n === 1) return { values: [S[0][0]], vectors: [[1]] };
    if (n === 2) return eig2(S[0][0], 0.5 * (S[0][1] + S[1][0]), S[1][1]);
    return jacobi(S);
  }
  // Spectral absolute value |V|: same eigenvectors, absolute eigenvalues, so -|V| ⪯ V ⪯ |V|.
  // 2×2 closed form: if det >= 0 the eigenvalues share a sign and |V| = ±V; otherwise
  // |V| = (tr·V - 2·det·I) / (λ1 - λ2), the linear interpolant of |·| through the two eigenvalues.
  function absSym(S) {
    const n = S.length;
    if (n === 1) return [[Math.abs(S[0][0])]];
    if (n === 2) {
      const a = S[0][0], b = 0.5 * (S[0][1] + S[1][0]), c = S[1][1];
      const t = a + c, det = a * c - b * b;
      if (det >= 0) { const sg = t >= 0 ? 1 : -1; return [[sg * a, sg * b], [sg * b, sg * c]]; }
      const disc = 2 * Math.hypot(0.5 * (a - c), b);
      return [[(t * a - 2 * det) / disc, (t * b) / disc], [(t * b) / disc, (t * c - 2 * det) / disc]];
    }
    const { values, vectors } = jacobi(S), out = zeros(n, n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += vectors[i][k] * Math.abs(values[k]) * vectors[j][k];
      out[i][j] = s;
    }
    return out;
  }
  function normSym(S) { const v = eigSym(S).values; return Math.max(Math.abs(v[0]), Math.abs(v[v.length - 1])); }
  function minEigSym(S) { const v = eigSym(S).values; return v[v.length - 1]; }
  // Spectral norm ‖M‖₂ = sqrt(λmax(MᵀM)).
  function norm2(M) {
    if (M.length === 1 && M[0].length === 1) return Math.abs(M[0][0]);
    return Math.sqrt(Math.max(0, eigSym(mul(transpose(M), M)).values[0]));
  }

  // Flat m×n helpers (gradients are stored flat, index a·n + b, inside the engine).
  const flatOf = (M) => [].concat(...M);
  const matOf = (v, m, n) => { const M = zeros(m, n); for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) M[a][b] = v[a * n + b]; return M; };
  const vdot = (u, v) => { let s = 0; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; };
  const vnorm = (u) => Math.sqrt(vdot(u, u));

  // ============================================================================================ 3. Quadrature
  const GL_CACHE = new Map();
  // Gauss–Legendre nodes and weights on [a, b] (Newton on the Legendre recurrence).
  function gaussLegendre(N, a = -1, b = 1) {
    let base = GL_CACHE.get(N);
    if (!base) {
      const x = new Array(N), w = new Array(N);
      const legendre = (z) => {
        let p1 = 1, p2 = 0;
        for (let j = 1; j <= N; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
        return [p1, (N * (z * p1 - p2)) / (z * z - 1)];
      };
      for (let i = 0; i < Math.floor((N + 1) / 2); i++) {
        let z = Math.cos((Math.PI * (i + 0.75)) / (N + 0.5));
        for (let it = 0; it < 100; it++) {
          const [p, dp] = legendre(z), dz = p / dp;
          z -= dz;
          if (Math.abs(dz) <= 1e-16) break;
        }
        const dp = legendre(z)[1];
        x[i] = -z; x[N - 1 - i] = z;
        w[i] = w[N - 1 - i] = 2 / ((1 - z * z) * dp * dp);
      }
      base = { x, w };
      GL_CACHE.set(N, base);
    }
    const c = 0.5 * (a + b), r = 0.5 * (b - a);
    return { x: base.x.map((t) => c + r * t), w: base.w.map((t) => r * t) };
  }

  // ============================================================================================ 4. Laws
  // Plant laws: a list of nodes (θ, weight). θ is passed to A(θ), B(θ); it may be a number or a label.
  const plants = {
    finite(list) {
      if (!Array.isArray(list) || !list.length) throw new Error("plants.finite: give a nonempty list of {theta, weight}");
      const total = list.reduce((s, nd) => s + (nd.weight ?? 1), 0);
      const nodes = list.map((nd) => ({ theta: nd.theta, weight: (nd.weight ?? 1) / total }));
      return {
        kind: "finite", nodes, mass: 1, refinable: false,
        refine() { return this; },
        sample(r) {
          const u = r.next(); let acc = 0;
          for (const nd of nodes) { acc += nd.weight; if (u < acc) return nd.theta; }
          return nodes[nodes.length - 1].theta;
        },
        describe: `finite law on ${nodes.length} plants`,
      };
    },
    // Continuous scalar θ on [lo, hi] with a density (uniform if omitted), by N-node Gauss–Legendre quadrature.
    interval({ lo, hi, N = 32, density = null, sample = null }) {
      if (!(hi > lo)) throw new Error("plants.interval: need lo < hi");
      const dens = density || ((t) => (t >= lo && t <= hi ? 1 / (hi - lo) : 0));
      const gl = gaussLegendre(N, lo, hi);
      const nodes = gl.x.map((t, i) => ({ theta: t, weight: gl.w[i] * dens(t) }));
      const mass = nodes.reduce((s, nd) => s + nd.weight, 0);
      let sampler = sample;
      if (!sampler) {
        if (!density) sampler = (r) => lo + (hi - lo) * r.next();
        else {
          let mx = 0;
          for (let i = 0; i <= 1024; i++) mx = Math.max(mx, dens(lo + ((hi - lo) * i) / 1024));
          mx *= 1.25; // rejection envelope from a grid maximum; adequate for smooth densities
          sampler = (r) => { for (;;) { const t = lo + (hi - lo) * r.next(); if (r.next() * mx <= dens(t)) return t; } };
        }
      }
      return {
        kind: "interval", lo, hi, N, density: dens, uniformDensity: !density, nodes, mass, refinable: true,
        refine(f = 2) { return plants.interval({ lo, hi, N: N * f, density, sample }); },
        sample: sampler,
        describe: `θ on [${lo}, ${hi}], ${density ? "given" : "uniform"} density, ${N}-node Gauss–Legendre`,
      };
    },
  };

  // Direction laws on the unit sphere of R^n.
  const directions = {
    // N equally spaced angles 2πk/N + phase: the trapezoid rule for the uniform law on the circle.
    circle(N = 128, { phase = 0 } = {}) {
      const vectors = [], weights = [], angles = [];
      for (let k = 0; k < N; k++) {
        const a = phase + (2 * Math.PI * k) / N;
        angles.push(a); vectors.push([Math.cos(a), Math.sin(a)]); weights.push(1 / N);
      }
      return {
        kind: "circle", n: 2, N, phase, angles, vectors, weights, refinable: true,
        refine(f = 2) { return directions.circle(N * f, { phase }); },
        sample(r) { const a = 2 * Math.PI * r.next(); return [Math.cos(a), Math.sin(a)]; },
        describe: `uniform on the circle, ${N} equally spaced angles`,
      };
    },
    // n = 1: the two unit "directions" ±1, equal mass.
    sign() {
      return {
        kind: "sign", n: 1, N: 2, vectors: [[1], [-1]], weights: [0.5, 0.5], refinable: false,
        refine() { return this; }, sample(r) { return [r.next() < 0.5 ? 1 : -1]; }, describe: "±1 with equal mass",
      };
    },
    // n = 3: a Fibonacci lattice approximating the uniform law on the sphere.
    sphere(N = 256) {
      const vectors = [], weights = [], ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const z = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - z * z), ph = i * ga;
        vectors.push([r * Math.cos(ph), r * Math.sin(ph), z]); weights.push(1 / N);
      }
      return {
        kind: "sphere", n: 3, N, vectors, weights, refinable: true,
        refine(f = 2) { return directions.sphere(N * f); },
        sample(rg) { const v = [rg.normal(), rg.normal(), rg.normal()], s = vnorm(v); return v.map((x) => x / s); },
        describe: `uniform on the sphere, ${N}-point Fibonacci lattice`,
      };
    },
    // An explicit finite law (vectors are normalized). This is the law itself: no quadrature error.
    list(vecs, wts = null) {
      const vectors = vecs.map((v) => { const s = vnorm(v); return v.map((x) => x / s); });
      const raw = wts || vecs.map(() => 1), tot = raw.reduce((a, b) => a + b, 0), weights = raw.map((x) => x / tot);
      return {
        kind: "list", n: vectors[0].length, N: vectors.length, vectors, weights, refinable: false,
        refine() { return this; },
        sample(r) { const u = r.next(); let acc = 0; for (let i = 0; i < vectors.length; i++) { acc += weights[i]; if (u < acc) return vectors[i]; } return vectors[vectors.length - 1]; },
        describe: `finite list of ${vectors.length} directions`,
      };
    },
  };

  // Radial laws for the radius ς of x = ς·x̂ (the same for every θ and x̂ here).
  const SQ3 = Math.sqrt(3);
  const H2_CRIT = [3 - SQ3, 3 + SQ3];                                             // zeros of u²-6u+6
  const H3_CRIT = [0, 1, 2].map((k) => 4 + 4 * Math.cos(Math.PI / 9 - (2 * Math.PI * k) / 3)); // zeros of u³-12u²+36u-24
  const h2u = (u) => u * u * u * (2 - u) * Math.exp(-u);
  const h3u = (u) => u * u * u * u * (u * u - 6 * u + 6) * Math.exp(-u);
  // Rayleigh(σ): φ(Q) = 1 - exp(-c/Q) with c = h/(2σ²). In u = c/Q:
  //   φ'' = u³(2-u)e^{-u}/c²,   φ''' = -u⁴(u²-6u+6)e^{-u}/c³.
  // On the annulus Q ∈ [q/2, 3q/2], i.e. u ∈ [2u₀/3, 2u₀], the suprema of |φ''| and |φ'''| are attained at an end or at
  // an interior critical point (u = 3 ± √3 for φ''; the three roots of u³-12u²+36u-24 for φ'''). This is exact.
  function rayleighPhiBounds(c, qv, out = null) {
    const u0 = c / qv, ul = (2 * u0) / 3, uh = 2 * u0;
    let m2 = Math.max(Math.abs(h2u(ul)), Math.abs(h2u(uh)));
    for (const u of H2_CRIT) if (u > ul && u < uh) m2 = Math.max(m2, Math.abs(h2u(u)));
    let m3 = Math.max(Math.abs(h3u(ul)), Math.abs(h3u(uh)));
    for (const u of H3_CRIT) if (u > ul && u < uh) m3 = Math.max(m3, Math.abs(h3u(u)));
    if (out) { out[0] = m2 / (c * c); out[1] = m3 / (c * c * c); return out; }
    return { phiBar2: m2 / (c * c), phiBar3: m3 / (c * c * c) };
  }
  const radial = {
    // Radius of an isotropic Gaussian N(0, σ²I) in 2D: F = 1 - e^{-ς²/2σ²}, f = (ς/σ²)e^{-ς²/2σ²}.
    rayleigh(sigma = 1) {
      const s2 = sigma * sigma, e = (r) => Math.exp(-(r * r) / (2 * s2));
      return {
        kind: "rayleigh", sigma, smooth: true,
        F: (r) => (r > 0 ? -Math.expm1(-(r * r) / (2 * s2)) : 0),
        f: (r) => (r > 0 ? (r / s2) * e(r) : 0),
        df: (r) => (1 / s2 - (r * r) / (s2 * s2)) * e(r),
        d2f: (r) => ((r * r * r) / (s2 * s2 * s2) - (3 * r) / (s2 * s2)) * e(r),
        quantile: (p) => sigma * Math.sqrt(-2 * Math.log1p(-p)),
        sample: (rg) => sigma * Math.sqrt(-2 * Math.log(1 - rg.next())),
        phiBounds: (qv, h, out = null) => rayleighPhiBounds(h / (2 * s2), qv, out),
        // One-exponential forms at R = √(h/q), with c = h/(2σ²), u = c/q (cross-checked against F, f, df, d2f in tests):
        //   out[0] = F(R) = 1 - e^{-u},  out[1] = f(R)R/(2h) = e^{-u}/(2σ²q),  out[2] = w = f(R)R³/(2h) = u²e^{-u}/c.
        rayInto(h, qv, out) {
          const c = h / (2 * s2), u = c / qv, e1 = Math.exp(-u);
          out[0] = -Math.expm1(-u); out[1] = e1 / (2 * s2 * qv); out[2] = (u * u * e1) / c;
        },
        //   out[0] = w, out[1] = φ''(q) = u³(2-u)e^{-u}/c², out[2] = φ'''(q) = -u⁴(u²-6u+6)e^{-u}/c³.
        phiInto(h, qv, out) {
          const c = h / (2 * s2), u = c / qv, e1 = Math.exp(-u), u2 = u * u;
          out[0] = (u2 * e1) / c; out[1] = (u2 * u * (2 - u) * e1) / (c * c); out[2] = -(u2 * u2 * (u2 - 6 * u + 6) * e1) / (c * c * c);
        },
        describe: `Rayleigh(σ = ${sigma})`,
      };
    },
    // Fixed radius: the ray form is a step function, so coverage has no gradient in K ("no gradient" failure case).
    fixed(r0 = 1) {
      return {
        kind: "fixed", r0, smooth: false,
        F: (r) => (r >= r0 ? 1 : 0), quantile: () => r0, sample: () => r0, describe: `fixed radius ${r0}`,
      };
    },
    // Any C² radial law: F, f, df, d2f as functions of ς. Φ₂, Φ₃ then use the numerical grid.
    custom({ name = "custom", F, f, df, d2f, sample = null, quantile = null }) {
      return { kind: "custom", name, smooth: true, F, f, df, d2f, sample, quantile, describe: name };
    },
  };

  // ============================================================================================ 5. Family
  function trainingGrid(spec) {
    let points;
    if (spec.points) points = spec.points.map((p) => ({ theta: p.theta, x: p.x.slice(), weight: p.weight ?? 1 }));
    else {
      const dirs = spec.directions.map((d) => (typeof d === "number" ? [Math.cos(d), Math.sin(d)] : [].concat(d)));
      points = [];
      for (const th of spec.thetas) for (const d of dirs) for (const r of spec.radii) {
        const nv = vnorm(d);
        points.push({ theta: th, x: d.map((v) => (r * v) / nv), weight: 1 });
      }
    }
    const qb = spec.qBase ?? "uniform";
    if (Array.isArray(qb)) points.forEach((p, i) => { p.weight = qb[i]; });
    else if (typeof qb === "function") points.forEach((p, i) => { p.weight = qb(p, i); });
    else if (qb === "uniform") points.forEach((p) => { p.weight = 1; });
    const tot = points.reduce((s, p) => s + p.weight, 0);
    if (!(tot > 0) || points.some((p) => !(p.weight > 0))) throw new Error("trainingGrid: q_base needs positive mass at every point");
    points.forEach((p) => { p.weight /= tot; });
    const key = JSON.stringify(points.map((p) => [p.theta, p.x, p.weight]));
    return {
      kind: "grid", size: points.length, points, key,
      spec: spec.points ? { points: "explicit" } : { thetas: spec.thetas.slice(), directions: spec.directions.slice(), radii: spec.radii.slice(), qBase: Array.isArray(qb) ? "array" : String(qb) },
    };
  }

  function checkMat(M, r, c, what) {
    if (!Array.isArray(M) || M.length !== r || M.some((row) => !Array.isArray(row) || row.length !== c))
      throw new Error(`${what} must be ${r}×${c}`);
  }

  // params: { n, m, A(θ), B(θ), dA?(θ), dB?(θ), Q, R, H, h, plant, reset: {directions, radial}, train?: {grid, w, lambda, qTar?}, name? }
  function family(p) {
    const n = p.n | 0, m = p.m | 0, H = p.H | 0;
    if (!(n >= 1 && m >= 1 && H >= 1)) throw new Error("family: need n >= 1, m >= 1, H >= 1");
    checkMat(p.Q, n, n, "Q"); checkMat(p.R, m, m, "R");
    if (!(p.h > 0)) throw new Error("family: need h > 0");
    const plant = p.plant, dirs = p.reset.directions, rad = p.reset.radial;
    if (!plant || !plant.nodes || !plant.nodes.length) throw new Error("family: plant law needs nodes");
    if (dirs.vectors[0].length !== n) throw new Error("family: direction dimension must equal n");
    const th0 = plant.nodes[0].theta;
    checkMat(p.A(th0), n, n, "A(θ)"); checkMat(p.B(th0), n, m, "B(θ)");
    const tri = [];
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) tri.push([i, j]);
    const nt = tri.length, nd = dirs.vectors.length;
    const mono = new Float64Array(nd * nt);
    for (let d = 0; d < nd; d++) {
      const x = dirs.vectors[d];
      tri.forEach(([i, j], l) => { mono[d * nt + l] = x[i] * x[j] * (i === j ? 1 : 2); });
    }
    const train = p.train ? { grid: p.train.grid || null, w: p.train.w, lambda: p.train.lambda, qTar: p.train.qTar || null } : null;
    const fam = {
      kind: "stage3-family", version: VERSION, name: p.name || "",
      n, m, mn: m * n, H, h: p.h, Q: p.Q, R: p.R, A: p.A, B: p.B, dA: p.dA || null, dB: p.dB || null,
      plant, reset: p.reset, dirs, radial: rad, train, tri, nt, nd, mono, params: p,
    };
    Object.defineProperty(fam, "_cache", { value: new Map(), writable: true, enumerable: false });
    return fam;
  }
  // A copy with some parameters replaced. Changing only h, train or name keeps the per-K cache.
  function withParams(fam, over) {
    const nf = family(Object.assign({}, fam.params, over));
    if (Object.keys(over).every((k) => k === "h" || k === "train" || k === "name")) nf._cache = fam._cache;
    return nf;
  }
  // The same family with f× as many θ nodes and/or directions (for quadrature-error estimates).
  function refine(fam, { theta = 1, dirs = 1 } = {}) {
    const plant = theta > 1 ? fam.plant.refine(theta) : fam.plant;
    const dl = dirs > 1 ? fam.dirs.refine(dirs) : fam.dirs;
    return family(Object.assign({}, fam.params, { plant, reset: { directions: dl, radial: fam.radial } }));
  }
  function describe(fam) {
    return {
      engine: `RL.coverage ${VERSION}`, source: SOURCE, name: fam.name, n: fam.n, m: fam.m, H: fam.H, h: fam.h,
      Q: clone(fam.Q), R: clone(fam.R), plant: fam.plant.describe, plantNodes: fam.plant.nodes.length,
      directions: fam.dirs.describe, directionCount: fam.nd, radial: fam.radial.describe,
      train: fam.train ? { size: fam.train.grid ? fam.train.grid.size : 0, w: fam.train.w, lambda: fam.train.lambda, grid: fam.train.grid ? fam.train.grid.spec : null } : null,
    };
  }

  // ============================================================================================ 6. Cost matrices
  function symVec(fam, S) {
    const v = new Float64Array(fam.nt);
    fam.tri.forEach(([i, j], l) => { v[l] = 0.5 * (S[i][j] + S[j][i]); });
    return v;
  }
  function symMat(fam, v) {
    const S = zeros(fam.n, fam.n);
    fam.tri.forEach(([i, j], l) => { S[i][j] = S[j][i] = v[l]; });
    return S;
  }
  function monoOf(fam, x) {
    const v = new Float64Array(fam.nt);
    fam.tri.forEach(([i, j], l) => { v[l] = x[i] * x[j] * (i === j ? 1 : 2); });
    return v;
  }
  function gainKey(K) { return K.map((r) => r.join(",")).join(";"); }
  function closedLoop(fam, K, theta) { return sub(fam.A(theta), mul(fam.B(theta), K)); }
  function stageWeight(fam, K) { return add(fam.Q, mul(transpose(K), mul(fam.R, K))); }

  // P_H(K, θ) by the recursion S_{j+1} = W + Gᵀ S_j G, S_0 = 0.
  function costMatrix(fam, K, theta) {
    const G = closedLoop(fam, K, theta), Gt = transpose(G), W = stageWeight(fam, K);
    let S = zeros(fam.n, fam.n);
    for (let j = 0; j < fam.H; j++) S = add(W, mul(Gt, mul(S, G)));
    return S;
  }
  // P_H(K, θ) as the direct sum Σ_{t<H} (Gᵗ)ᵀ W Gᵗ (for tests).
  function costMatrixDirect(fam, K, theta) {
    const G = closedLoop(fam, K, theta), W = stageWeight(fam, K);
    let S = zeros(fam.n, fam.n), Gt = eye(fam.n);
    for (let t = 0; t < fam.H; t++) { S = add(S, mul(transpose(Gt), mul(W, Gt))); Gt = mul(G, Gt); }
    return S;
  }
  // P_H, its first-order coefficients dP[l] = S_{H1}(E_l) along each basis direction E_l of K (l = a·n + b),
  // and optionally ∂_θ P_H (needs dA, dB).
  function plantData(fam, K, theta, withTheta = false) {
    const { n, m, H } = fam, mn = m * n;
    const A = fam.A(theta), B = fam.B(theta);
    const G = sub(A, mul(B, K)), Gt = transpose(G);
    const KtR = mul(transpose(K), fam.R);
    const W = add(fam.Q, mul(KtR, K));
    const Et = new Array(mn), W1 = new Array(mn);
    for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) {
      const l = a * n + b, El = zeros(n, n), Wl = zeros(n, n);
      for (let i = 0; i < n; i++) { El[i][b] = -B[i][a]; Wl[i][b] = KtR[i][a]; } // E = -B·E_ab; Kᵀ R E_ab
      Et[l] = transpose(El); W1[l] = add(Wl, transpose(Wl));
    }
    let S = zeros(n, n), St = null, dGt = null;
    const S1 = Array.from({ length: mn }, () => zeros(n, n));
    if (withTheta) {
      if (!fam.dA || !fam.dB) throw new Error("θ-derivatives need dA and dB in the family");
      dGt = transpose(sub(fam.dA(theta), mul(fam.dB(theta), K)));
      St = zeros(n, n);
    }
    for (let j = 0; j < H; j++) {
      const SG = mul(S, G);
      for (let l = 0; l < mn; l++) {
        const X = mul(Et[l], SG);
        S1[l] = add(add(W1[l], mul(Gt, mul(S1[l], G))), add(X, transpose(X)));
      }
      if (withTheta) { const Y = mul(dGt, SG); St = add(mul(Gt, mul(St, G)), add(Y, transpose(Y))); }
      S = add(W, mul(Gt, SG));
    }
    const dPv = new Float64Array(mn * fam.nt);
    S1.forEach((M, l) => dPv.set(symVec(fam, M), l * fam.nt));
    return { theta, A, B, G, W, P: S, dP: S1, Pv: symVec(fam, S), dPv, dPtheta: St, dPthv: St ? symVec(fam, St) : null };
  }
  // P_H and ∂_θ P_H only (for root finding in θ).
  function thetaData(fam, K, theta) {
    const G = closedLoop(fam, K, theta), Gt = transpose(G), W = stageWeight(fam, K);
    const dGt = transpose(sub(fam.dA(theta), mul(fam.dB(theta), K)));
    let S = zeros(fam.n, fam.n), St = zeros(fam.n, fam.n);
    for (let j = 0; j < fam.H; j++) {
      const SG = mul(S, G), Y = mul(dGt, SG);
      St = add(mul(Gt, mul(St, G)), add(Y, transpose(Y)));
      S = add(W, mul(Gt, SG));
    }
    return { Pv: symVec(fam, S), dPthv: symVec(fam, St) };
  }

  function checkGain(fam, K) { checkMat(K, fam.m, fam.n, "K"); }

  // Per-K state: P_H and ∇_K-coefficients at each plant node, and per (node, direction) pair the unit-reset cost
  // q = x̂ᵀ P_H x̂ and its gain gradient ĝ. Pair index p = k·nd + d (θ-major). Cached by K (LRU).
  function at(fam, K) {
    checkGain(fam, K);
    const key = gainKey(K), cache = fam._cache;
    let st = cache.get(key);
    if (st) { cache.delete(key); cache.set(key, st); return st; }
    const nodes = fam.plant.nodes.map((nd) => Object.assign(plantData(fam, K, nd.theta), { weight: nd.weight }));
    const nq = nodes.length, nd = fam.nd, nt = fam.nt, mn = fam.mn, np = nq * nd;
    const q = new Float64Array(np), gh = new Float64Array(np * mn), wt = new Float64Array(np);
    const mono = fam.mono, dw = fam.dirs.weights;
    for (let k = 0; k < nq; k++) {
      const Pv = nodes[k].Pv, dPv = nodes[k].dPv, wk = nodes[k].weight;
      for (let d = 0; d < nd; d++) {
        const p = k * nd + d, mo = d * nt;
        let s = 0;
        for (let l = 0; l < nt; l++) s += mono[mo + l] * Pv[l];
        q[p] = s; wt[p] = wk * dw[d];
        for (let c = 0; c < mn; c++) {
          let g = 0;
          for (let l = 0; l < nt; l++) g += mono[mo + l] * dPv[c * nt + l];
          gh[p * mn + c] = g;
        }
      }
    }
    st = { fam, K: clone(K), key, nodes, nq, nd, np, q, gh, wt, memo: new Map(), plantCache: new Map() };
    cache.set(key, st);
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
    return st;
  }
  function plantAt(st, theta) {
    const key = typeof theta === "number" ? `n${theta}` : `s${JSON.stringify(theta)}`;
    let pd = st.plantCache.get(key);
    if (!pd) { pd = plantData(st.fam, st.K, theta); st.plantCache.set(key, pd); }
    return pd;
  }
  function cost(fam, K, theta, x) { return quadForm(costMatrix(fam, K, theta), x); }
  function gradient(fam, K, theta, x) {
    const pd = plantData(fam, K, theta);
    return matOf(pd.dP.map((M) => quadForm(M, x)), fam.m, fam.n);
  }
  // Per-node view for figures: θ, weight, P_H, G, W.
  function nodes(fam, K) {
    return at(fam, K).nodes.map((nd) => ({ theta: nd.theta, weight: nd.weight, P: clone(nd.P), G: clone(nd.G), W: clone(nd.W) }));
  }

  // ============================================================================================ 7. Coverage (ray form)
  const rayF = (rad, h, qv) => (qv > 0 ? rad.F(Math.sqrt(h / qv)) : 1);
  function coverageValue(st, h) {
    const rad = st.fam.radial;
    let C = 0;
    for (let p = 0; p < st.np; p++) C += st.wt[p] * rayF(rad, h, st.q[p]);
    return C;
  }
  // C_J(K) = ⟨F(ς̄)⟩, f_J(h) = ⟨f(ς̄)ς̄/(2h)⟩, f_J ḡ_h = ⟨f(ς̄)ς̄³ĝ/(2h)⟩, ∇C_J = -f_J ḡ_h (Theorem stage3_edge, ray form).
  function coverage(fam, K, opts = {}) {
    const h = opts.h ?? fam.h, st = at(fam, K), key = `cov|${h}`;
    if (st.memo.has(key)) return st.memo.get(key);
    const rad = fam.radial, mn = fam.mn, tmp = new Float64Array(3);
    const terms = rad.rayInto ? (qv) => rad.rayInto(h, qv, tmp) : (qv) => {
      const R = Math.sqrt(h / qv);
      tmp[0] = rad.F(R);
      if (rad.smooth) { const f = rad.f(R); tmp[1] = (f * R) / (2 * h); tmp[2] = (f * R * R * R) / (2 * h); }
    };
    let C = 0, fJ = 0;
    const fg = new Float64Array(mn);
    for (let p = 0; p < st.np; p++) {
      const qv = st.q[p], wt = st.wt[p];
      if (!(qv > 0)) { C += wt; continue; }
      terms(qv);
      C += wt * tmp[0];
      if (rad.smooth) {
        fJ += wt * tmp[1];
        const ww = wt * tmp[2];
        for (let c = 0; c < mn; c++) fg[c] += ww * st.gh[p * mn + c];
      }
    }
    const out = { h, value: C, smooth: rad.smooth };
    if (rad.smooth) {
      const fgA = Array.from(fg);
      out.fJ = fJ;
      out.fJgbar = matOf(fgA, fam.m, fam.n);
      out.gbar = fJ > 0 ? matOf(fgA.map((v) => v / fJ), fam.m, fam.n) : null;
      out.gbarNorm = fJ > 0 ? vnorm(fgA) / fJ : null;
      out.grad = matOf(fgA.map((v) => -v), fam.m, fam.n);
    } else {
      out.fJ = null; out.fJgbar = null; out.gbar = null; out.gbarNorm = null; out.grad = null;
      out.note = "Fixed radius: the ray form is a step function of K, so it has no gradient. When θ has a density, edge() gives f_J(h) and ḡ_h.";
    }
    st.memo.set(key, out);
    return out;
  }
  // Coverage at a gain without touching the cache (used along step lines).
  function coverageAtGain(fam, K, h) {
    const rad = fam.radial;
    let C = 0;
    for (let k = 0; k < fam.plant.nodes.length; k++) {
      const nd = fam.plant.nodes[k], Pv = symVec(fam, costMatrix(fam, K, nd.theta));
      for (let d = 0; d < fam.nd; d++) {
        let qv = 0;
        for (let l = 0; l < fam.nt; l++) qv += fam.mono[d * fam.nt + l] * Pv[l];
        C += nd.weight * fam.dirs.weights[d] * rayF(rad, h, qv);
      }
    }
    return C;
  }
  // Threshold h at which C_J(K) = target (bisection in log h; coverage is nondecreasing in h).
  function thresholdForCoverage(fam, K, target = 0.5) {
    const st = at(fam, K);
    let lo = 1, hi = 1, it = 0;
    while (coverageValue(st, hi) < target && it++ < 2000) hi *= 2;
    while (coverageValue(st, lo) > target && it++ < 4000) lo /= 2;
    if (lo === hi) lo = hi / 2;
    for (let i = 0; i < 200 && hi - lo > 1e-15 * hi; i++) {
      const mid = Math.sqrt(lo * hi);
      if (coverageValue(st, mid) < target) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }
  // Ramp-smoothed coverage C^ν_w (Lemma stage3_band). law 'train': ν = q_base on the training grid;
  // law 'reference': ν = μ, via ψ_w(h-J) = (1/2w)∫_{h-w}^{h+w} 1{J ≤ τ}dτ and Gauss–Legendre in τ.
  function smoothedCoverage(fam, K, opts = {}) {
    const h = opts.h ?? fam.h, w = opts.w ?? (fam.train && fam.train.w), law = opts.law || "train";
    if (!(w > 0)) throw new Error("smoothedCoverage: need w > 0");
    const { m, n, mn } = fam;
    if (law === "train") {
      const grid = opts.grid ?? fam.train.grid, st = at(fam, K);
      let value = 0, mass = 0;
      const gs = new Array(mn).fill(0);
      grid.points.forEach((z) => {
        const pd = plantAt(st, z.theta), J = quadForm(pd.P, z.x), t = h - J;
        value += z.weight * Math.min(1, Math.max(0, (t + w) / (2 * w)));
        // Closed band |J - h| ≤ w, as in the report and arms(). At an edge point the ramp has a kink; the gradient
        // returned is the formula -(ν(B)/2w)E_ν[g | B] with the closed band, which is the directional derivative along
        // directions that move the edge condition into the band.
        if (Math.abs(J - h) <= w) { mass += z.weight; pd.dP.forEach((M, c) => { gs[c] += z.weight * quadForm(M, z.x); }); }
      });
      return {
        law, h, w, value, bandMass: mass, bandMean: mass > 0 ? matOf(gs.map((v) => v / mass), m, n) : null,
        grad: matOf(gs.map((v) => -v / (2 * w)), m, n),
      };
    }
    if (!fam.radial.smooth) throw new Error("smoothedCoverage(reference) needs a smooth radial law");
    // J > 0 almost surely, so levels τ < 0 accept nothing and the τ-integral starts at max(h - w, 0).
    const nq = opts.levelNodes ?? 24, lo = Math.max(h - w, 0), gl = gaussLegendre(nq, lo, h + w), st = at(fam, K);
    let value = 0;
    const gs = new Array(mn).fill(0);
    gl.x.forEach((tau, i) => {
      const cv = coverage(fam, K, { h: tau });
      value += gl.w[i] * cv.value;
      flatOf(cv.fJgbar).forEach((v, c) => { gs[c] += gl.w[i] * v; });
    });
    const mass = coverageValue(st, h + w) - coverageValue(st, lo);
    return {
      law, h, w, value: value / (2 * w), bandMass: mass,
      bandMean: mass > 0 ? matOf(gs.map((v) => v / mass), m, n) : null,
      grad: matOf(gs.map((v) => -v / (2 * w)), m, n), levelNodes: nq,
    };
  }
  // Seeded Monte Carlo estimate of C_J(K) from the continuous laws (directions sampled from the continuous law).
  function monteCarloCoverage(fam, K, { samples = 100000, seed = 1, h = fam.h } = {}) {
    const r = rng(seed), rad = fam.radial;
    if (!rad.sample || !fam.plant.sample || !fam.dirs.sample) throw new Error("monteCarloCoverage: laws need samplers");
    let hits = 0;
    for (let i = 0; i < samples; i++) {
      const th = fam.plant.sample(r), xh = fam.dirs.sample(r), s = rad.sample(r);
      const J = s * s * quadForm(costMatrix(fam, K, th), xh);
      if (J <= h) hits++;
    }
    const est = hits / samples;
    return { estimate: est, stderr: Math.sqrt(Math.max(est * (1 - est), 1 / samples) / samples), samples, seed, h };
  }

  // ============================================================================================ 8. Edge form (scalar θ)
  function requireEdge(fam) {
    if (fam.plant.kind !== "interval") throw new Error("edge form needs a continuous scalar plant law (plants.interval)");
    if (!fam.dA || !fam.dB) throw new Error("edge form needs dA and dB");
  }
  function edgeGrid(fam, K, M) {
    const st = at(fam, K), key = `edgegrid|${M}`;
    if (st.memo.has(key)) return st.memo.get(key);
    const { lo, hi } = fam.plant, pts = [];
    for (let j = 0; j <= M; j++) { const th = lo + ((hi - lo) * j) / M; pts.push(Object.assign({ theta: th }, thetaData(fam, K, th))); }
    st.memo.set(key, pts);
    return pts;
  }
  // Breakpoints of θ ↦ xᵀP_H(θ)x: the ends and the interior extrema (sign changes of ∂_θ, refined by bisection).
  // Between consecutive breakpoints the function is monotone, so each piece brackets at most one root.
  function monotonePieces(fam, K, grid, mx) {
    const val = (td) => vdot(mx, td.Pv), der = (td) => vdot(mx, td.dPthv);
    const M = grid.length - 1, qg = grid.map(val), dg = grid.map(der);
    const brk = [{ theta: grid[0].theta, q: qg[0] }];
    for (let j = 0; j < M; j++) {
      if (j > 0 && dg[j] === 0 && dg[j - 1] * dg[j + 1] < 0) brk.push({ theta: grid[j].theta, q: qg[j] });
      if (dg[j] * dg[j + 1] < 0) {
        let a = grid[j].theta, b = grid[j + 1].theta, da = dg[j];
        for (let it = 0; it < 200 && b - a > 1e-15 * (Math.abs(a) + 1); it++) {
          const c = 0.5 * (a + b), dc = der(thetaData(fam, K, c));
          if ((dc < 0) === (da < 0)) { a = c; da = dc; } else b = c;
        }
        const te = 0.5 * (a + b);
        brk.push({ theta: te, q: val(thetaData(fam, K, te)) });
      }
    }
    brk.push({ theta: grid[M].theta, q: qg[M] });
    return brk;
  }
  // Root of xᵀP_H(θ)x = τ on a monotone piece: bracketing plus bisection, accelerated by Newton steps that stay
  // inside the bracket.
  function solveLevel(fam, K, mx, tau, a, b, qa, qb) {
    let lo = a, hi = b, flo = qa - tau, th = a + ((b - a) * (tau - qa)) / (qb - qa);
    if (!(th > a && th < b)) th = 0.5 * (a + b);
    for (let it = 0; it < 200; it++) {
      const td = thetaData(fam, K, th), f = vdot(mx, td.Pv) - tau, df = vdot(mx, td.dPthv);
      if (f === 0) break;
      if ((f < 0) === (flo < 0)) { lo = th; flo = f; } else hi = th;
      let nt = th - f / df;
      if (!(nt > lo && nt < hi)) nt = 0.5 * (lo + hi);
      const done = Math.abs(nt - th) <= 4e-16 * (Math.abs(th) + 1) || hi - lo <= 4e-16 * (Math.abs(th) + 1);
      th = nt;
      if (done) break;
    }
    return th;
  }
  function edgeRootsAtLevel(fam, K, mx, tau, pieces) {
    const roots = [];
    for (let j = 0; j + 1 < pieces.length; j++) {
      const A = pieces[j], B = pieces[j + 1];
      if ((A.q - tau) * (B.q - tau) < 0) roots.push(solveLevel(fam, K, mx, tau, A.theta, B.theta, A.q, B.q));
    }
    return roots;
  }
  // The robustness edge Γ_x(h) = {θ : J(θ, x) = h} for one start x, with the edge weights p/|∂_θ J|.
  function edgeRoots(fam, K, x, opts = {}) {
    requireEdge(fam);
    const h = opts.h ?? fam.h, M = opts.thetaGrid ?? 256, grid = edgeGrid(fam, K, M), mx = monoOf(fam, x);
    const pieces = monotonePieces(fam, K, grid, mx);
    return edgeRootsAtLevel(fam, K, mx, h, pieces).map((th) => {
      const pd = plantData(fam, K, th, true), dJ = vdot(mx, pd.dPthv), dens = fam.plant.density(th);
      return {
        theta: th, J: vdot(mx, pd.Pv), dJdtheta: dJ, density: dens, weight: dens / Math.abs(dJ),
        g: matOf(pd.dP.map((S) => quadForm(S, x)), fam.m, fam.n),
      };
    });
  }
  // One direction x̂ of the edge form, for figures (audit A, F4: the substitution ς = ς̄_θ(x̂) on each monotone piece).
  // Returns the unit cost Ĵ_θ(x̂) and the threshold radius ς̄_θ(x̂) = √(h/Ĵ) on the bracketing grid, the monotone pieces
  // (breakpoints at the ends and the θ-extrema), and for each requested radius ς the edge points θ* of the start ςx̂,
  // with J(θ*, ςx̂) = h, ∂_θJ = ς²∂_θĴ, and the weights
  //   weight       = π(θ*)/|∂_θ J|          (parameter part; the fixed-radius edge weight),
  //   weightRadial = π(θ*) f(ς)/|∂_θ J|     (with the radial density, base measure κ(dx̂)·dς),
  // and g = ς²ĝ(θ*). Default radii: 9 Gauss–Legendre points between the smallest and largest threshold radius.
  function edgeDirection(fam, K, xhat, opts = {}) {
    requireEdge(fam);
    const h = opts.h ?? fam.h, M = opts.thetaGrid ?? 256, grid = edgeGrid(fam, K, M);
    const nv = vnorm(xhat), xu = xhat.map((v) => v / nv), mx = monoOf(fam, xu);
    const pieces = monotonePieces(fam, K, grid, mx);
    const Jg = grid.map((td) => vdot(mx, td.Pv));
    const sb = Jg.map((J) => (J > 0 ? Math.sqrt(h / J) : Infinity));
    const radiusRange = [Math.sqrt(h / Math.max(...pieces.map((b) => b.q))), Math.sqrt(h / Math.min(...pieces.map((b) => b.q)))];
    const radii = opts.radii ?? gaussLegendre(9, radiusRange[0], radiusRange[1]).x;
    const rad = fam.radial, dens = fam.plant.density;
    const rays = radii.map((r) => {
      const roots = edgeRootsAtLevel(fam, K, mx, h / (r * r), pieces).map((th) => {
        const pd = plantData(fam, K, th, true), dq = vdot(mx, pd.dPthv), dJ = r * r * dq, pi = dens(th);
        return {
          theta: th, Jhat: vdot(mx, pd.Pv), dJdtheta: dJ, density: pi, weight: pi / Math.abs(dJ),
          weightRadial: rad.smooth ? (pi * rad.f(r)) / Math.abs(dJ) : null,
          g: matOf(pd.dP.map((S) => r * r * quadForm(S, xu)), fam.m, fam.n),
        };
      });
      return { radius: r, level: h / (r * r), roots };
    });
    return {
      h, direction: xu, thetaGrid: grid.map((td) => td.theta), Jhat: Jg, sigmaBar: sb,
      pieces: pieces.map((b) => ({ theta: b.theta, Jhat: b.q, sigmaBar: b.q > 0 ? Math.sqrt(h / b.q) : Infinity })),
      radiusRange, rays,
    };
  }
  // f_J(h) and f_J ḡ_h by slicing in θ (edge form, Theorem stage3_edge, p = 1):
  //   smooth radius:  f_J ḡ_h = Σ_d ν_d ∫ dς f(ς) Σ_{θ*} π(θ*) ĝ(θ*)/|∂_θ q|,  f_J = same with ĝ → 1/ς²;
  //   fixed radius r: f_J ḡ_h = Σ_d ν_d Σ_{θ*} π(θ*) ĝ/|∂_θ q|,  f_J = same with ĝ → 1/r², and C_J = Σ_d ν_d Π{θ: q_θ ≤ h/r²}.
  // The radial integral is split at the radii of the θ-extrema and ends; on each segment ς = a + (b-a)sin²φ with
  // Gauss–Legendre in φ removes the inverse-square-root singularities at stationary edge points. Panels in φ are
  // bisected adaptively (tol, maxDepth), which also resolves stationary points that lie just outside [lo, hi].
  function edge(fam, K, opts = {}) {
    requireEdge(fam);
    const h = opts.h ?? fam.h, M = opts.thetaGrid ?? 256, nr = opts.radialNodes ?? 16;
    const tol = opts.tol ?? 1e-7, maxDepth = opts.maxDepth ?? 14;
    const st = at(fam, K), key = `edge|${h}|${M}|${nr}|${tol}|${maxDepth}`;
    if (st.memo.has(key)) return st.memo.get(key);
    const grid = edgeGrid(fam, K, M), rad = fam.radial, dens = fam.plant.density, mn = fam.mn;
    const glr = gaussLegendre(nr, 0, 1), glt = gaussLegendre(32, 0, 1);
    let fJ = 0, cov = 0, nRoots = 0, nSeg = 0, nPanels = 0, unconverged = 0;
    const fg = new Float64Array(mn);
    const addRoots = (mx, roots, scaleF, scaleG) => {
      for (const th of roots) {
        const pd = plantData(fam, K, th, true), dq = Math.abs(vdot(mx, pd.dPthv)), pw = dens(th) / dq;
        fJ += scaleF * pw;
        for (let c = 0; c < mn; c++) {
          let g = 0;
          for (let l = 0; l < fam.nt; l++) g += mx[l] * pd.dPv[c * fam.nt + l];
          fg[c] += scaleG * pw * g;
        }
        nRoots++;
      }
    };
    for (let d = 0; d < fam.nd; d++) {
      const nu = fam.dirs.weights[d], mx = fam.mono.subarray(d * fam.nt, (d + 1) * fam.nt);
      const pieces = monotonePieces(fam, K, grid, mx);
      if (rad.smooth) {
        const radii = [...new Set(pieces.filter((b) => b.q > 0).map((b) => Math.sqrt(h / b.q)))].sort((a, b) => a - b);
        // One Gauss–Legendre panel on [φa, φb] of the segment [ra, rb]: returns [f_J part, f_J ḡ parts...].
        const panel = (ra, rb, pa, pb) => {
          const acc = new Float64Array(1 + mn);
          for (let i = 0; i < nr; i++) {
            const ph = pa + (pb - pa) * glr.x[i], r = ra + (rb - ra) * Math.sin(ph) ** 2;
            const jac = (rb - ra) * Math.sin(2 * ph) * (pb - pa) * glr.w[i], fr = rad.f(r);
            for (const th of edgeRootsAtLevel(fam, K, mx, h / (r * r), pieces)) {
              const pd = plantData(fam, K, th, true), pw = dens(th) / Math.abs(vdot(mx, pd.dPthv));
              acc[0] += (jac * fr * pw) / (r * r);
              for (let c = 0; c < mn; c++) {
                let g = 0;
                for (let l = 0; l < fam.nt; l++) g += mx[l] * pd.dPv[c * fam.nt + l];
                acc[1 + c] += jac * fr * pw * g;
              }
              nRoots++;
            }
          }
          return acc;
        };
        const err = (a, b) => { let e = 0, sc = 1e-300; for (let i = 0; i < a.length; i++) { e = Math.max(e, Math.abs(a[i] - b[i])); sc = Math.max(sc, Math.abs(b[i])); } return e / sc; };
        // Adaptive bisection in φ: accept a panel when one panel and its two halves agree to `tol` (relative).
        const adapt = (ra, rb, pa, pb, whole, depth) => {
          const mid = 0.5 * (pa + pb), left = panel(ra, rb, pa, mid), right = panel(ra, rb, mid, pb);
          const both = left.map((v, i) => v + right[i]);
          nPanels += 2;
          if (depth >= maxDepth || err(whole, both) <= tol) { if (depth >= maxDepth) unconverged++; return both; }
          const l = adapt(ra, rb, pa, mid, left, depth + 1), r = adapt(ra, rb, mid, pb, right, depth + 1);
          return l.map((v, i) => v + r[i]);
        };
        for (let j = 0; j + 1 < radii.length; j++) {
          const ra = radii[j], rb = radii[j + 1];
          if (!(rb > ra)) continue;
          nSeg++;
          const tot = adapt(ra, rb, 0, Math.PI / 2, panel(ra, rb, 0, Math.PI / 2), 0);
          fJ += nu * tot[0];
          for (let c = 0; c < mn; c++) fg[c] += nu * tot[1 + c];
        }
      } else {
        const r0 = rad.r0, tau = h / (r0 * r0);
        addRoots(mx, edgeRootsAtLevel(fam, K, mx, tau, pieces), nu / (r0 * r0), nu);
        for (let j = 0; j + 1 < pieces.length; j++) {
          const A = pieces[j], B = pieces[j + 1];
          let a = A.theta, b = B.theta;
          if (A.q > tau && B.q > tau) continue;
          if ((A.q - tau) * (B.q - tau) < 0) {
            const th = solveLevel(fam, K, mx, tau, A.theta, B.theta, A.q, B.q);
            if (A.q <= tau) b = th; else a = th;
          }
          let mass = 0;
          for (let i = 0; i < glt.x.length; i++) mass += glt.w[i] * (b - a) * dens(a + (b - a) * glt.x[i]);
          cov += nu * mass;
        }
      }
    }
    const fgA = Array.from(fg);
    const out = {
      h, method: "edge form: θ-slicing, bracketing + bisection (Newton-accelerated) on monotone pieces",
      fJ, fJgbar: matOf(fgA, fam.m, fam.n), gbar: fJ > 0 ? matOf(fgA.map((v) => v / fJ), fam.m, fam.n) : null,
      grad: matOf(fgA.map((v) => -v), fam.m, fam.n), coverage: rad.smooth ? null : cov,
      thetaGrid: M, radialNodes: rad.smooth ? nr : null, segments: nSeg, roots: nRoots,
      adaptive: rad.smooth ? { tol, maxDepth, panels: nPanels, unconverged } : null,
    };
    st.memo.set(key, out);
    return out;
  }

  // ============================================================================================ 9. Training law and arms
  // Lemma stage3_turn and Corollary stage3_rate: the grid, the band, q_tar, b, m₀, D₀, D₁, the turn, M_λ, ā_i, ε_B, ċ_i,
  // the rate bound and the conflict threshold.
  function arms(fam, K, opts = {}) {
    const h = opts.h ?? fam.h, train = fam.train || {}, grid = opts.grid ?? train.grid;
    if (!grid) throw new Error("arms: the family has no training grid");
    const w = opts.w ?? train.w, lambda = opts.lambda ?? train.lambda, qTarOver = opts.qTar ?? train.qTar ?? null;
    if (!(w > 0) || !(lambda > 0 && lambda < 1)) throw new Error("arms: need w > 0 and 0 < λ < 1");
    const st = at(fam, K), key = `arms|${h}|${w}|${lambda}|${grid.key}|${qTarOver ? qTarOver.join(",") : ""}`;
    if (st.memo.has(key)) return st.memo.get(key);
    const { m, n, mn } = fam, Z = grid.points, nz = Z.length;
    const costs = new Array(nz), grads = new Array(nz);
    for (let i = 0; i < nz; i++) {
      const pd = plantAt(st, Z[i].theta);
      costs[i] = quadForm(pd.P, Z[i].x);
      grads[i] = pd.dP.map((S) => quadForm(S, Z[i].x));
    }
    const qBase = Z.map((z) => z.weight);
    const inBand = costs.map((J) => Math.abs(J - h) <= w);
    const band = []; inBand.forEach((b, i) => { if (b) band.push(i); });
    const bandMass = band.reduce((s, i) => s + qBase[i], 0);
    let qTar = null, qTarSource = "band";
    if (qTarOver) { const t = qTarOver.reduce((a, b) => a + b, 0); qTar = qTarOver.map((v) => v / t); qTarSource = "override"; }
    else if (bandMass > 0) qTar = qBase.map((qb, i) => (inBand[i] ? qb / bandMass : 0));
    const bandEmpty = !qTar;
    const mean = (wts) => { const v = new Array(mn).fill(0); for (let i = 0; i < nz; i++) for (let c = 0; c < mn; c++) v[c] += wts[i] * grads[i][c]; return v; };
    const m0 = mean(qBase), b = bandEmpty ? null : mean(qTar);
    const q = bandEmpty ? qBase.slice() : qBase.map((qb, i) => (1 - lambda) * qb + lambda * qTar[i]);
    const m1 = mean(q); // = (1-λ)m₀ + λb, computed directly from the mixed law
    const D0 = m0.map((v) => -v);
    const D1 = bandEmpty ? D0.slice() : D0.map((v, c) => (1 - lambda) * v - lambda * b[c]);
    const nD0 = vnorm(D0), nD1 = vnorm(D1);
    const D0hat = nD0 > 0 ? D0.map((v) => v / nD0) : null, D1hat = nD1 > 0 ? D1.map((v) => v / nD1) : null;
    const M_ = (v) => (v ? matOf(v, m, n) : null);
    const out = {
      h, w, lambda, gridSize: nz, costs, grads: grads.map((g) => matOf(g, m, n)), inBand, band, bandMass, bandEmpty,
      qTarSource, qBase, qTar, q,
      m0: M_(m0), b: M_(b), m1: M_(m1), D0: M_(D0), D1: M_(D1),
      D1check: Math.max(...D1.map((v, c) => Math.abs(v + m1[c]))), // |D₁ - (-∇F_q)|: Lemma stage3_turn's first identity
      normD0: nD0, normD1: nD1, D0hat: M_(D0hat), D1hat: M_(D1hat),
      turn: null, turnNorm: null, turnAngleDeg: null, M: null, abar0: null, abar1: null, turnIdentityResidual: null,
    };
    if (D0hat && D1hat) {
      const turn = D1hat.map((v, c) => v - D0hat[c]), tn = vnorm(turn);
      out.turn = M_(turn); out.turnNorm = tn;
      out.turnAngleDeg = (2 * Math.asin(Math.min(1, tn / 2)) * 180) / Math.PI;
      out.M = ((nD1 + (1 - lambda) * nD0) / (2 * lambda)) * tn;
      if (b) {
        out.abar0 = -vdot(b, D0hat); out.abar1 = -vdot(b, D1hat);
        out.turnIdentityResidual = out.abar1 - out.abar0 - out.M * tn;
      }
    }
    // Reference side (Theorem stage3_edge): f_J(h), ḡ_h, ε_B, ċ_i and Corollary stage3_rate.
    const cov = coverage(fam, K, { h });
    out.coverage = cov.value; out.fJ = cov.fJ; out.gbar = cov.gbar;
    out.epsB = null; out.cdot0 = null; out.cdot1 = null; out.cdotDiff = null; out.rateBound = null; out.conflict = null;
    // f_J(h) = 0 (no reference mass at the threshold, audit A F2): ḡ_h, ε_B and the conflict test are undefined and
    // returned as null; ċ_i = 0 then, since f_J ḡ_h = 0.
    if (cov.smooth && D0hat && D1hat) {
      const fg = flatOf(cov.fJgbar);
      out.cdot0 = 0 - vdot(fg, D0hat); out.cdot1 = 0 - vdot(fg, D1hat); out.cdotDiff = out.cdot1 - out.cdot0; // 0 - x: no -0
    }
    if (cov.smooth && cov.fJ > 0 && D0hat && D1hat) {
      const gb = flatOf(cov.gbar), gn = vnorm(gb);
      if (b) {
        out.epsB = vnorm(b.map((v, c) => v - gb[c]));
        out.rateBound = cov.fJ * out.turnNorm * (out.M - out.epsB);
        const c = vdot(gb, D0);
        const applicable = c > 0 && out.epsB < gn;
        const thr = applicable ? c / (c + gn * (gn - out.epsB)) : null;
        out.conflict = {
          c, gbarNorm: gn, inConflict: c > 0, applicable, lambdaThreshold: thr,
          lambdaAboveThreshold: applicable ? lambda > thr : null,
          signs: out.cdot0 < 0 && out.cdot1 > 0 ? "cdot0 < 0 < cdot1" : null,
        };
      }
    }
    st.memo.set(key, out);
    return out;
  }
  // Band rate ā(λ') = -⟨b, D̂(λ')⟩ of the λ'-mixture direction D(λ') = (1-λ')D₀ - λ'b (Lemma stage3_turn, last claim).
  function bandRate(fam, K, lambdaPrime, opts = {}) {
    const a = arms(fam, K, opts);
    if (!a.b) return null;
    const D0 = flatOf(a.D0), b = flatOf(a.b), D = D0.map((v, c) => (1 - lambdaPrime) * v - lambdaPrime * b[c]), nd = vnorm(D);
    return nd > 0 ? -vdot(b, D) / nd : null;
  }

  // ============================================================================================ 10. Lemma stage3_intervals
  // Degree ≤ 2 coefficients S_{j0}, S_{j1}, S_{j2} of P_H(K + tΔ) and the remainder matrix R_j (absolute values of
  // the degree-3 and degree-4 terms carried through the congruence by G₁ = G + E).
  function intervalsCore(fam, K, theta, Delta, { remainder = true, keep = false } = {}) {
    const { n, H } = fam;
    const A = fam.A(theta), B = fam.B(theta);
    const G = sub(A, mul(B, K)), Gt = transpose(G);
    const E = scale(mul(B, Delta), -1), Et = transpose(E);
    const G1 = add(G, E), G1t = transpose(G1);
    const W0 = stageWeight(fam, K);
    const KtRD = mul(transpose(K), mul(fam.R, Delta));
    const W1 = add(KtRD, transpose(KtRD)), W2 = mul(transpose(Delta), mul(fam.R, Delta));
    let S0 = zeros(n, n), S1 = zeros(n, n), S2 = zeros(n, n), Rm = zeros(n, n);
    const steps = [];
    for (let j = 0; j < H; j++) {
      const S2E = mul(S2, E), X3 = mul(Gt, S2E);
      const V3 = add(add(X3, transpose(X3)), mul(Et, mul(S1, E))); // Gᵀ S₂ E + Eᵀ S₂ G + Eᵀ S₁ E
      const V4 = mul(Et, S2E);                                     // Eᵀ S₂ E
      if (remainder) Rm = add(add(mul(G1t, mul(Rm, G1)), absSym(V3)), absSym(V4));
      steps.push(keep
        ? { j, S0: clone(S0), S1: clone(S1), S2: clone(S2), V3, V4, normV3: normSym(V3), normV4: normSym(V4), ZBar: clone(Rm) }
        : { normV3: normSym(V3), normV4: normSym(V4) });
      const S0G = mul(S0, G), S1G = mul(S1, G);
      const Y1 = mul(Et, S1G), Y0 = mul(Et, S0G);
      const nS2 = add(add(add(W2, mul(Gt, mul(S2, G))), add(Y1, transpose(Y1))), mul(Et, mul(S0, E)));
      const nS1 = add(add(W1, mul(Gt, S1G)), add(Y0, transpose(Y0)));
      const nS0 = add(W0, mul(Gt, S0G));
      S0 = nS0; S1 = nS1; S2 = nS2;
    }
    return { G, E, G1, P: S0, P1: S1, P2: S2, ZBar: Rm, steps };
  }
  // Public form: all matrices of the Lemma at (θ, Δ), the exact P_H(K+Δ), the truncation error Z and the Loewner check
  // -Z̄_H ⪯ Z ⪯ Z̄_H (smallest eigenvalues of Z̄_H ∓ Z). Z = P_H(K+Δ) - P_H - P⁽¹⁾ - P⁽²⁾ is a difference of matrices of
  // size ‖P_H‖, so its rounding error is about ε‖P_H‖ even when Z itself is tiny (short steps). The tolerance is
  // therefore relative to the cost scale: tol = 1e-10·max(1, ‖P_H‖, ‖P_H(K+Δ)‖, ‖Z̄_H‖).
  function intervals(fam, K, theta, Delta) {
    checkGain(fam, K); checkMat(Delta, fam.m, fam.n, "Δ");
    const iv = intervalsCore(fam, K, theta, Delta, { keep: true });
    const Pnew = costMatrix(fam, add(K, Delta), theta);
    const Z = sub(sub(sub(Pnew, iv.P), iv.P1), iv.P2);
    const C = add(add(iv.P, iv.P1), iv.P2);
    const minRmZ = minEigSym(sub(iv.ZBar, Z)), minRpZ = minEigSym(add(iv.ZBar, Z));
    const scl = Math.max(1, normSym(iv.P), normSym(Pnew), normSym(iv.ZBar)), tol = 1e-10 * scl;
    return {
      theta, Delta: clone(Delta), G: iv.G, E: iv.E, G1: iv.G1, P: iv.P, P1: iv.P1, P2: iv.P2, ZBar: iv.ZBar,
      U: add(C, iv.ZBar), L: sub(C, iv.ZBar), Pnew, Z, steps: iv.steps,
      loewner: { minEigZBarMinusZ: minRmZ, minEigZBarPlusZ: minRpZ, scale: scl, tol, ok: minRmZ >= -tol && minRpZ >= -tol },
    };
  }
  // Unit-move data for arm i at one plant: P^{(1)}(D̂), P^{(2)}(D̂), ‖V_{j3}‖₂, ‖V_{j4}‖₂, ‖G‖₂, ‖B D̂‖₂.
  function unitMove(fam, K, theta, Dhat) {
    const iv = intervalsCore(fam, K, theta, Dhat, { remainder: false });
    const nV3 = new Float64Array(fam.H), nV4 = new Float64Array(fam.H);
    iv.steps.forEach((s, j) => { nV3[j] = s.normV3; nV4[j] = s.normV4; });
    return { P1v: symVec(fam, iv.P1), P2v: symVec(fam, iv.P2), nV3, nV4, normG: norm2(iv.G), normBD: norm2(iv.E) };
  }
  // T_i = Σ_{j<H} γ^{2(H-1-j)} (‖V_{j3}‖ + s_max‖V_{j4}‖), γ = ‖G‖ + s_max‖B D̂_i‖ (Horner form).
  function tailConstant(u, sMax) {
    const g2 = (u.normG + sMax * u.normBD) ** 2;
    let acc = 0;
    for (let j = 0; j < u.nV3.length; j++) acc = acc * g2 + (u.nV3[j] + sMax * u.nV4[j]);
    return acc;
  }

  // ============================================================================================ 11. Per-direction constants
  // φ(Q) = F(√(h/Q)) and its first three derivatives at Q for the family's radial law (generic formulas of the report).
  function phi(fam, y, opts = {}) {
    const h = opts.h ?? fam.h, rad = fam.radial;
    if (!rad.smooth) throw new Error("phi: needs a smooth radial law");
    const r = Math.sqrt(h / y), f = rad.f(r), df = rad.df(r), d2f = rad.d2f(r);
    return {
      y, r, value: rad.F(r), d1: -(f * r ** 3) / (2 * h),
      d2: (r ** 5 * (r * df + 3 * f)) / (4 * h * h),
      d3: -(r ** 7 * (r * r * d2f + 9 * r * df + 15 * f)) / (8 * h ** 3),
    };
  }
  // s_⋆ = positive root of Ξ₃s² + χ₂s - Δ = 0 with Δ = ċ₁ - ċ₀. Returns 0 when Δ ≤ 0 (no guarantee), Δ/χ₂ when
  // Ξ₃ = 0 < χ₂, and Infinity when Ξ₃ = 0 and χ₂ ≤ 0 (the quadratic never closes; JSON writes Infinity as null).
  function sStarOf(dc, chi2, Xi3) {
    if (!(dc > 0)) return 0;
    const root = Math.sqrt(chi2 * chi2 + 4 * Xi3 * dc);
    // Positive root of Ξ₃s² + χ₂s - Δ = 0. Rationalized form 2Δ/(χ₂ + √·) when χ₂ ≥ 0; the algebraically identical
    // (-χ₂ + √·)/(2Ξ₃) when χ₂ < 0, which avoids cancellation.
    if (chi2 >= 0) return (2 * dc) / (chi2 + root);
    return Xi3 > 0 ? (-chi2 + root) / (2 * Xi3) : Infinity;
  }

  // ---- admissibility: s·Λ_i(s) ≤ Ĵ/2, i.e. s(|a_i| + s|k_i| + s²T_i(s)) ≤ Ĵ/2 for every pair and arm ----
  // A pair set: np pairs with Ĵ (q) and |a_i|, |k_i| (aa0, aa1, kk0, kk1), nodeOf(p) → plant index, units[k] = unit-move
  // data of both arms at plant k. The left side increases with s (γ_i and T_i do not decrease), so admissible radii
  // form an interval (0, s̄] (audit B, B2).
  function violation(set, s, list = null) {
    const nq = set.units.length, T0 = new Float64Array(nq), T1 = new Float64Array(nq);
    for (let k = 0; k < nq; k++) { T0[k] = tailConstant(set.units[k][0], s); T1[k] = tailConstant(set.units[k][1], s); }
    let worst = -Infinity, arg = -1, arm = 0;
    const count = list ? list.length : set.np;
    for (let i = 0; i < count; i++) {
      const p = list ? list[i] : i, k = set.nodeOf(p), half = 0.5 * set.q[p];
      const v0 = (s * (set.aa0[p] + s * (set.kk0[p] + s * T0[k])) - half) / half;
      const v1 = (s * (set.aa1[p] + s * (set.kk1[p] + s * T1[k])) - half) / half;
      if (v0 > worst) { worst = v0; arg = p; arm = 0; }
      if (v1 > worst) { worst = v1; arg = p; arm = 1; }
    }
    violation.last = { p: arg, arm };
    return worst;
  }
  function violators(set, s, list = null) {
    const out = [], count = list ? list.length : set.np;
    const nq = set.units.length, T0 = new Float64Array(nq), T1 = new Float64Array(nq);
    for (let k = 0; k < nq; k++) { T0[k] = tailConstant(set.units[k][0], s); T1[k] = tailConstant(set.units[k][1], s); }
    for (let i = 0; i < count; i++) {
      const p = list ? list[i] : i, k = set.nodeOf(p), half = 0.5 * set.q[p];
      if (s * (set.aa0[p] + s * (set.kk0[p] + s * T0[k])) > half || s * (set.aa1[p] + s * (set.kk1[p] + s * T1[k])) > half) out.push(p);
    }
    return out;
  }
  // Largest admissible s on a pair set: bracket from min Ĵ/(2|a_i|) by doubling/halving, then bisection to relative
  // width 1e-15, re-testing only pairs that violate at the current upper end (an admissible pair stays admissible below).
  function largestAdmissible(set) {
    let hiS = Infinity;
    for (let p = 0; p < set.np; p++) {
      const am = Math.max(set.aa0[p], set.aa1[p]);
      if (am > 0) hiS = Math.min(hiS, set.q[p] / (2 * am));
    }
    if (!isFinite(hiS)) hiS = 1;
    let it = 0;
    while (violation(set, hiS) <= 0 && it++ < 200) hiS *= 2;
    let loS = hiS / 2;
    while (violation(set, loS) > 0 && it++ < 400) { hiS = loS; loS /= 2; }
    let active = violators(set, hiS);
    for (let i = 0; i < 100 && hiS - loS > 1e-15 * hiS; i++) {
      const mid = 0.5 * (loS + hiS);
      if (violation(set, mid, active) <= 0) loS = mid;
      else { hiS = mid; if (i % 4 === 3) active = violators(set, hiS, active); }
    }
    violation(set, hiS, active.length ? active : null);
    return { s: loS, binding: violation.last };
  }
  function bindingOf(fam, thetas, dirs, nd, res) {
    const p = res.binding.p;
    if (p < 0) return null;
    return { theta: thetas[(p / nd) | 0], direction: dirs[p % nd].slice(), arm: res.binding.arm };
  }
  // The admissibility pair set for given plants θ and unit directions (unit-move data of both arms at each θ).
  function pairSet(fam, K, Dh, thetas, dirs) {
    const nd = dirs.length, nq = thetas.length, np = nq * nd, nt = fam.nt;
    const mono = dirs.map((x) => monoOf(fam, x));
    const units = thetas.map((th) => Dh.map((D) => unitMove(fam, K, th, D)));
    const Pv = thetas.map((th) => symVec(fam, costMatrix(fam, K, th)));
    const q = new Float64Array(np), aa0 = new Float64Array(np), aa1 = new Float64Array(np), kk0 = new Float64Array(np), kk1 = new Float64Array(np);
    for (let k = 0; k < nq; k++) for (let d = 0; d < nd; d++) {
      const p = k * nd + d, mx = mono[d], u0 = units[k][0], u1 = units[k][1];
      let sq = 0, s10 = 0, s11 = 0, s20 = 0, s21 = 0;
      for (let i = 0; i < nt; i++) { sq += mx[i] * Pv[k][i]; s10 += mx[i] * u0.P1v[i]; s11 += mx[i] * u1.P1v[i]; s20 += mx[i] * u0.P2v[i]; s21 += mx[i] * u1.P2v[i]; }
      q[p] = sq; aa0[p] = Math.abs(s10); aa1[p] = Math.abs(s11); kk0[p] = Math.abs(s20); kk1[p] = Math.abs(s21);
    }
    return { np, nd, q, aa0, aa1, kk0, kk1, units, nodeOf: (p) => (p / nd) | 0 };
  }
  // Admissibility on a dense law, separate from the quadrature nodes: θ on a uniform grid that includes both ends of Θ
  // (plants.interval) or the exact plants (plants.finite); directions on a dense half circle (n = 2; the constraint is
  // even in x̂), a dense Fibonacci sphere (n = 3) or the exact finite law. At each level the worst rays are refined
  // locally (localRefine), and the level value is the running minimum over every ray evaluated so far (each one is an
  // upper bound on the true radius). The grid is doubled (θ intervals and directions) until that value changes by at
  // most tol (relative, default 1e-4) or maxLevels is reached; the last decrease is subtracted as a margin.
  // Result: numerical, with the refinement record.
  function denseAdmissibility(fam, K, Dh, opts = {}) {
    const tol = opts.admTol ?? 1e-4, maxLevels = opts.admMaxLevels ?? 4;
    const th0 = opts.admThetaIntervals ?? 64, d0 = opts.admDirections ?? 128;
    const contTheta = fam.plant.kind === "interval", dk = fam.dirs.kind, contDirs = dk === "circle" || dk === "sphere";
    const exact = !contTheta && !contDirs;
    const levels = [];
    let set = null, converged = exact;
    for (let l = 0; l < (exact ? 1 : maxLevels); l++) {
      const thetas = contTheta ? Array.from({ length: th0 * 2 ** l + 1 }, (_, j) => fam.plant.lo + ((fam.plant.hi - fam.plant.lo) * j) / (th0 * 2 ** l))
        : fam.plant.nodes.map((nd) => nd.theta);
      let dirs;
      if (dk === "circle") { const N = d0 * 2 ** l; dirs = Array.from({ length: N }, (_, k) => [Math.cos((Math.PI * k) / N), Math.sin((Math.PI * k) / N)]); }
      else if (dk === "sphere") dirs = directions.sphere(2 * d0 * 2 ** l).vectors;
      else dirs = fam.dirs.vectors;
      set = pairSet(fam, K, Dh, thetas, dirs);
      const res = largestAdmissible(set);
      const loc = exact ? null : localRefine(fam, K, Dh, set, thetas, dirs, res.s, { contTheta, circle: dk === "circle", sphere: dk === "sphere" });
      // Every evaluated ray bounds the true radius from above, so the level value is the running minimum over all
      // grid and refined rays so far.
      const here = loc ? Math.min(res.s, loc.sMax) : res.s;
      const prevBest = levels.length ? levels[levels.length - 1] : null;
      const hereBinding = loc && loc.sMax < res.s ? loc.binding : bindingOf(fam, thetas, dirs, dirs.length, res);
      const sLevel = prevBest ? Math.min(prevBest.sMax, here) : here;
      levels.push({
        thetaPoints: thetas.length, directions: dirs.length, sMaxGrid: res.s, sMaxRefined: loc ? loc.sMax : null, sMax: sLevel,
        binding: prevBest && prevBest.sMax <= here ? prevBest.binding : hereBinding,
      });
      if (levels.length > 1 && Math.abs(levels[levels.length - 2].sMax - sLevel) <= tol * sLevel) { converged = true; break; }
    }
    const last = levels[levels.length - 1].sMax;
    const margin = levels.length > 1 ? Math.max(0, levels[levels.length - 2].sMax - last) : 0;
    const where = [contTheta ? "θ on a uniform grid including both ends of Θ" : "every plant of the finite law",
      dk === "circle" ? "directions on a dense half circle" : dk === "sphere" ? "directions on a dense Fibonacci sphere" : "every direction of the finite law"].join("; ");
    return {
      set, levels, converged, tol, margin, sMaxGrid: last, sMax: last - margin, exact,
      method: exact ? `exact law (${where})`
        : `numerical dense check (${where}); at each level the worst pairs are refined by golden-section maximization in θ and in the direction angle; doubled until the refined radius changed by ≤ ${tol} relative${converged ? "" : " (NOT converged at the last level)"}; the last decrease is subtracted as a margin`,
    };
  }
  // Golden-section maximization of f on [a, b] (assumed unimodal there); returns [x, f(x)], ends included.
  function goldenMax(f, a, b, iters = 48) {
    if (!(b > a)) return [a, f(a)];
    const g = (Math.sqrt(5) - 1) / 2;
    let x1 = b - g * (b - a), x2 = a + g * (b - a), f1 = f(x1), f2 = f(x2);
    for (let i = 0; i < iters; i++) {
      if (f1 < f2) { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = f(x2); }
      else { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = f(x1); }
    }
    let best = f1 >= f2 ? [x1, f1] : [x2, f2];
    for (const x of [a, b]) { const v = f(x); if (v > best[1]) best = [x, v]; }
    return best;
  }
  // Between grid points: around the 6 worst pairs at the grid radius (distinct plants), maximize the relative
  // violation by golden section in the direction angle (n = 2; Ĵ, a_i and k_i are degree-2 trigonometric polynomials of
  // the angle; n = 3: coordinate ascent in the two spherical angles) nested in a golden-section search over θ
  // (continuous plant law), each within about one grid cell; then take
  // the largest admissible radius at the maximizing ray. Done twice (the maximizer moves slightly with s).
  function localRefine(fam, K, Dh, set, thetas, dirs, sGrid, { contTheta, circle, sphere }) {
    const nd = dirs.length, T0 = [], T1 = [];
    set.units.forEach((u, k) => { T0[k] = tailConstant(u[0], sGrid); T1[k] = tailConstant(u[1], sGrid); });
    const score = [];
    for (let p = 0; p < set.np; p++) {
      const k = set.nodeOf(p), half = 0.5 * set.q[p];
      score.push([Math.max(sGrid * (set.aa0[p] + sGrid * (set.kk0[p] + sGrid * T0[k])), sGrid * (set.aa1[p] + sGrid * (set.kk1[p] + sGrid * T1[k]))) / half, p]);
    }
    score.sort((x, y) => y[0] - x[0]);
    const picks = [], seen = new Set();
    for (const [, p] of score) { const k = (p / nd) | 0; if (seen.has(k)) continue; seen.add(k); picks.push(p); if (picks.length >= 6) break; }
    const lo = contTheta ? fam.plant.lo : 0, hi = contTheta ? fam.plant.hi : 0;
    const hT = contTheta ? (hi - lo) / (thetas.length - 1) : 0, hA = circle ? Math.PI / nd : sphere ? 2 * Math.sqrt((4 * Math.PI) / nd) : 0;
    const sph = (t, ph) => [Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)];
    const unitAt = (th) => ({ units: Dh.map((D) => unitMove(fam, K, th, D)), Pv: symVec(fam, costMatrix(fam, K, th)) });
    const relViol = (ud, x, s) => {
      const mx = monoOf(fam, x);
      let J = 0, best = -Infinity;
      for (let i = 0; i < fam.nt; i++) J += mx[i] * ud.Pv[i];
      for (const u of ud.units) {
        let a = 0, k = 0;
        for (let i = 0; i < fam.nt; i++) { a += mx[i] * u.P1v[i]; k += mx[i] * u.P2v[i]; }
        best = Math.max(best, (s * (Math.abs(a) + s * (Math.abs(k) + s * tailConstant(u, s)))) / (0.5 * J) - 1);
      }
      return best;
    };
    let sBest = Infinity, binding = null;
    for (const p of picks) {
      let tc = thetas[(p / nd) | 0], xc = dirs[p % nd], s = sGrid;
      for (let pass = 0; pass < 2; pass++) {
        const ac = Math.atan2(xc[1] || 0, xc[0]);
        // Maximize over directions near xc: returns [direction, value].
        const overDir = (ud) => {
          if (circle) { const [a, v] = goldenMax((a) => relViol(ud, [Math.cos(a), Math.sin(a)], s), ac - hA, ac + hA, 40); return [[Math.cos(a), Math.sin(a)], v]; }
          if (sphere) { // coordinate ascent in the polar and azimuthal angles, three rounds
            let t = Math.acos(Math.max(-1, Math.min(1, xc[2]))), ph = Math.atan2(xc[1], xc[0]), v = relViol(ud, xc, s);
            for (let r = 0; r < 3; r++) {
              [t, v] = goldenMax((tt) => relViol(ud, sph(tt, ph), s), Math.max(0, t - hA), Math.min(Math.PI, t + hA), 30);
              const hp = hA / Math.max(Math.sin(t), 0.1);
              [ph, v] = goldenMax((pp) => relViol(ud, sph(t, pp), s), ph - hp, ph + hp, 30);
            }
            return [sph(t, ph), v];
          }
          return [xc, relViol(ud, xc, s)];
        };
        let thStar = tc;
        if (contTheta) thStar = goldenMax((th) => overDir(unitAt(th))[1], Math.max(lo, tc - hT), Math.min(hi, tc + hT), 32)[0];
        tc = thStar; xc = overDir(unitAt(thStar))[0];
        const r = largestAdmissible(pairSet(fam, K, Dh, [tc], [xc]));
        s = r.s;
        if (r.s < sBest) { sBest = r.s; binding = { theta: tc, direction: xc.slice(), arm: r.binding.arm }; }
      }
    }
    return { sMax: sBest, binding, candidates: picks.length };
  }

  // Everything Theorem stage3_radius needs: per-pair constants, s_max, aggregates, s_⋆ (and the structural and parent
  // variants of Corollary stage3_structural).
  //   opts.sMax: 'largest' (default; bisection), 'balanced' (largest s with s ≤ s_⋆(s)), or a number.
  //   opts.phiMethod: 'exact' (default for Rayleigh) or 'grid' (numerical: opts.phiGrid points, opts.phiMargin).
  //   opts.perPair: include per-pair arrays (default true).
  function constants(fam, K, opts = {}) {
    const ar = arms(fam, K, opts), h = ar.h, rad = fam.radial;
    const base = { applicable: false, h, arms: ar };
    if (!rad.smooth) return Object.assign(base, { reason: "fixed radius: no density on the threshold annulus (Remark stage3_scope, fixed reset)" });
    if (!ar.D0hat || !ar.D1hat) return Object.assign(base, { reason: "D0 or D1 is zero" });
    const st = at(fam, K);
    const sOpt = opts.sMax ?? "largest", exact = rad.kind === "rayleigh" && opts.phiMethod !== "grid";
    const finiteLaw = fam.plant.kind === "finite" && (fam.dirs.kind === "list" || fam.dirs.kind === "sign");
    const gridN = opts.phiGrid ?? 201, margin = opts.phiMargin ?? 0.01, perPair = opts.perPair !== false;
    const key = `const|${h}|${ar.w}|${ar.lambda}|${(opts.grid ?? fam.train.grid).key}|${sOpt}|${exact}|${gridN}|${margin}|${perPair}|${opts.qTar ?? ""}|${opts.admissibility ?? "dense"}|${opts.admTol ?? ""}`;
    if (st.memo.has(key)) return st.memo.get(key);
    const { nq, nd, np } = st, nt = fam.nt, q = st.q, wt = st.wt, mono = fam.mono;
    const Dh = [matOf(flatOf(ar.D0hat), fam.m, fam.n), matOf(flatOf(ar.D1hat), fam.m, fam.n)];
    const units = st.nodes.map((nod) => Dh.map((D) => unitMove(fam, K, nod.theta, D)));
    const F64 = () => new Float64Array(np);
    const tmp3 = new Float64Array(3), tmp2 = new Float64Array(2);
    const Rb = F64(), w = F64(), a0 = F64(), a1 = F64(), k0 = F64(), k1 = F64(), p2 = F64(), p3 = F64(), P2 = F64(), P3 = F64();
    for (let kk = 0; kk < nq; kk++) {
      const u0 = units[kk][0], u1 = units[kk][1];
      for (let d = 0; d < nd; d++) {
        const p = kk * nd + d, mo = d * nt, qv = q[p];
        let s10 = 0, s11 = 0, s20 = 0, s21 = 0;
        for (let l = 0; l < nt; l++) {
          const mv = mono[mo + l];
          s10 += mv * u0.P1v[l]; s11 += mv * u1.P1v[l]; s20 += mv * u0.P2v[l]; s21 += mv * u1.P2v[l];
        }
        a0[p] = -s10; a1[p] = -s11; k0[p] = s20; k1[p] = s21;
        const R = Math.sqrt(h / qv);
        Rb[p] = R;
        if (exact) {
          rad.phiInto(h, qv, tmp3); w[p] = tmp3[0]; p2[p] = tmp3[1]; p3[p] = tmp3[2];
        } else {
          const f = rad.f(R), df = rad.df(R), d2f = rad.d2f(R);
          w[p] = (f * R * R * R) / (2 * h);
          p2[p] = (R ** 5 * (R * df + 3 * f)) / (4 * h * h);
          p3[p] = -(R ** 7 * (R * R * d2f + 9 * R * df + 15 * f)) / (8 * h ** 3);
        }
        if (exact) { rad.phiBounds(qv, h, tmp2); P2[p] = tmp2[0]; P3[p] = tmp2[1]; }
        else {
          const lo = Math.sqrt(2 / 3) * R, hi = Math.SQRT2 * R;
          let m2 = 0, m3 = 0;
          for (let i = 0; i < gridN; i++) {
            const r = lo + ((hi - lo) * i) / (gridN - 1), fr = rad.f(r), dfr = rad.df(r), d2r = rad.d2f(r);
            m2 = Math.max(m2, Math.abs((r ** 5 * (r * dfr + 3 * fr)) / (4 * h * h)));
            m3 = Math.max(m3, Math.abs((r ** 7 * (r * r * d2r + 9 * r * dfr + 15 * fr)) / (8 * h ** 3)));
          }
          P2[p] = m2 * (1 + margin); P3[p] = m3 * (1 + margin);
        }
      }
    }
    // Admissibility (eq. stage3_admissible) must hold for every θ in Θ and every direction in the support (W4-R).
    // The quadrature nodes alone are not enough: s_max = min(dense-check radius with margin, quadrature-node radius),
    // so it is admissible for the discrete law the aggregates use and, to the stated refinement tolerance, for the
    // continuous law. opts.admissibility = "nodes" skips the dense check (faster; labelled as such).
    const nodeSet = {
      np, nd, q, units, nodeOf: (p) => (p / nd) | 0,
      aa0: a0.map(Math.abs), aa1: a1.map(Math.abs), kk0: k0.map(Math.abs), kk1: k1.map(Math.abs),
    };
    const nodeRes = largestAdmissible(nodeSet);
    const admMode = opts.admissibility ?? "dense";
    const dense = admMode === "nodes" ? null : denseAdmissibility(fam, K, Dh, opts);
    const sMaxLargest = dense ? Math.min(dense.sMax, nodeRes.s) : nodeRes.s;
    const viol = (sv) => Math.max(violation(nodeSet, sv), dense ? violation(dense.set, sv) : -Infinity);
    const cdot = [0, 0], Kc = [0, 0];
    let chiTerm = 0;
    for (let p = 0; p < np; p++) {
      cdot[0] += wt[p] * w[p] * a0[p]; cdot[1] += wt[p] * w[p] * a1[p];
      Kc[0] += wt[p] * w[p] * k0[p]; Kc[1] += wt[p] * w[p] * k1[p];
      chiTerm += wt[p] * p2[p] * (a1[p] * a1[p] - a0[p] * a0[p]);
    }
    const chi2 = Kc[1] - Kc[0] - 0.5 * chiTerm;
    const dc = cdot[1] - cdot[0];
    const aggregate = (sMax, keepArrays) => {
      const T = [new Float64Array(nq), new Float64Array(nq)];
      for (let kk = 0; kk < nq; kk++) { T[0][kk] = tailConstant(units[kk][0], sMax); T[1][kk] = tailConstant(units[kk][1], sMax); }
      const Tc = [0, 0], Ph = [0, 0];
      let x3b = 0, x3c = 0, parB = 0, parC = 0, parChi = 0;
      const L0 = keepArrays ? F64() : null, L1 = keepArrays ? F64() : null, V0 = keepArrays ? F64() : null, V1 = keepArrays ? F64() : null;
      for (let p = 0; p < np; p++) {
        const kk = (p / nd) | 0, t0 = T[0][kk], t1 = T[1][kk];
        const A0 = Math.abs(a0[p]), A1 = Math.abs(a1[p]), K0 = Math.abs(k0[p]), K1 = Math.abs(k1[p]);
        const l0 = A0 + sMax * K0 + sMax * sMax * t0, l1 = A1 + sMax * K1 + sMax * sMax * t1;
        const v0 = (K0 + sMax * t0) * (2 * A0 + sMax * K0 + sMax * sMax * t0);
        const v1 = (K1 + sMax * t1) * (2 * A1 + sMax * K1 + sMax * sMax * t1);
        const ww = wt[p] * w[p];
        Tc[0] += ww * t0; Tc[1] += ww * t1;
        Ph[0] += wt[p] * P2[p] * l0 * l0; Ph[1] += wt[p] * P2[p] * l1 * l1;
        x3b += wt[p] * Math.abs(p2[p]) * (v0 + v1);
        x3c += wt[p] * P3[p] * (l0 * l0 * l0 + l1 * l1 * l1);
        parChi += wt[p] * p2[p] * a1[p] * a1[p];
        parB += wt[p] * Math.abs(p2[p]) * v1;
        parC += wt[p] * P3[p] * l1 * l1 * l1;
        if (keepArrays) { L0[p] = l0; L1[p] = l1; V0[p] = v0; V1[p] = v1; }
      }
      const Xi2 = Kc[1] - Kc[0] + sMax * (Tc[0] + Tc[1]) + 0.5 * (Ph[0] + Ph[1]);
      const Xi3 = Tc[0] + Tc[1] + 0.5 * x3b + x3c / 6;
      const chi2Par = Kc[1] - 0.5 * parChi, Xi3Par = Tc[1] + 0.5 * parB + parC / 6;
      return { sMax, T, Tc, Ph, Xi2, Xi3, chi2Par, Xi3Par, sStar: sStarOf(dc, chi2, Xi3), L0, L1, V0, V1 };
    };
    let sMax = sMaxLargest, sMaxMode = "largest";
    if (typeof sOpt === "number") { sMax = sOpt; sMaxMode = "given"; }
    else if (sOpt === "balanced") {
      sMaxMode = "balanced";
      if (aggregate(sMaxLargest, false).sStar < sMaxLargest) {
        let lo = 0, hi = sMaxLargest;
        for (let i = 0; i < 100 && hi - lo > 1e-15 * hi; i++) { const mid = 0.5 * (lo + hi); if (mid <= aggregate(mid, false).sStar) lo = mid; else hi = mid; }
        sMax = lo;
      }
    }
    const ag = aggregate(sMax, perPair);
    const sStar2 = dc > 0 ? (ag.Xi2 > 0 ? dc / ag.Xi2 : Infinity) : 0;
    const dcLow = ar.rateBound;
    const sStarStruct = dcLow != null && dcLow > 0 ? sStarOf(dcLow, chi2, ag.Xi3) : 0;
    const sPar = sStarOf(cdot[1], ag.chi2Par, ag.Xi3Par);
    const out = {
      applicable: true, h, w: ar.w, lambda: ar.lambda,
      phiMethod: exact ? "rigorous: Rayleigh closed form, suprema at the annulus ends and interior critical points"
        : `numerical: ${gridN}-point grid in the radius over the annulus, ${margin * 100}% margin`,
      // Every computed radius is numerical (audit B4): float64 without interval enclosure, and for a continuous law
      // the averages and the admissibility check use quadrature nodes. See lab/API.md, "Accuracy labels".
      rigor: "numerical",
      rigorDetail: {
        phiBar: exact ? "exact suprema (closed-form critical points)" : "numerical (grid maximum times 1 + margin)",
        law: finiteLaw ? "finite reference law: exact finite sums" : "quadrature of a continuous law: estimate the error with quadError (no bound)",
        admissibility: finiteLaw ? "checked at every (θ, x̂) of the law"
          : admMode === "nodes" ? "checked at the quadrature pairs only (opts.admissibility = 'nodes')"
          : "checked at the quadrature pairs and on a dense law with both ends of Θ (numerical refinement check)",
        arithmetic: "float64, no interval enclosure",
        rigorousRoute: "audit/checks/b/b4_rigorous_sstar.py: interval arithmetic, exact suprema, finite law or midpoint rule with its h³/24 error",
      },
      sMax, sMaxLargest, sMaxMode, admissible: viol(sMax) <= 0,
      admissibility: {
        method: dense ? dense.method : "quadrature nodes only (opts.admissibility = 'nodes'): admissible for the discrete law, not checked for the continuous law",
        sMaxNodes: nodeRes.s, bindingNodes: bindingOf(fam, st.nodes.map((nod) => nod.theta), fam.dirs.vectors, nd, nodeRes),
        sMaxDense: dense ? dense.sMax : null, sMaxDenseGrid: dense ? dense.sMaxGrid : null, margin: dense ? dense.margin : null,
        levels: dense ? dense.levels : null, converged: dense ? dense.converged : null, tol: dense ? dense.tol : null,
        rigor: dense && dense.exact ? "exact law: every (θ, x̂) of the law is checked" : "numerical",
      },
      cdot, cdotDiff: dc, cdotFromArms: [ar.cdot0, ar.cdot1],
      Kcal: Kc, Tcal: ag.Tc, Phi0: ag.Ph[0], Phi1: ag.Ph[1], Xi2: ag.Xi2, chi2, Xi3: ag.Xi3,
      sStar: ag.sStar, sStar2, sGuaranteed: Math.min(sMax, ag.sStar),
      structural: { cdotDiffLow: dcLow, sStar: sStarStruct, sGuaranteed: Math.min(sMax, sStarStruct) },
      parent: { cdot1: cdot[1], chi2: ag.chi2Par, Xi3: ag.Xi3Par, sStar: sPar, sJoint: cdot[1] > Math.max(cdot[0], 0) ? Math.min(ag.sStar, sPar, sMax) : 0 },
      perNode: st.nodes.map((nod, kk) => ({
        theta: nod.theta, weight: nod.weight, T0: ag.T[0][kk], T1: ag.T[1][kk],
        normG: units[kk][0].normG, normBD0: units[kk][0].normBD, normBD1: units[kk][1].normBD,
        gamma0: units[kk][0].normG + sMax * units[kk][0].normBD, gamma1: units[kk][1].normG + sMax * units[kk][1].normBD,
      })),
      arms: ar,
    };
    if (perPair) {
      const A = (v) => { const o = new Array(v.length); for (let i = 0; i < v.length; i++) o[i] = v[i]; return o; };
      out.perPair = {
        index: "p = k·nd + d (θ node k, direction d)", nq, nd, weight: A(wt), Jhat: A(q), sigmaBar: A(Rb), omega: A(w),
        a0: A(a0), a1: A(a1), k0: A(k0), k1: A(k1), Lambda0: A(ag.L0), Lambda1: A(ag.L1), LambdaSq0: A(ag.V0), LambdaSq1: A(ag.V1),
        phi1: A(w.map((v) => -v)), phi2: A(p2), phi3: A(p3), phiBar2: A(P2), phiBar3: A(P3),
      };
    }
    st.memo.set(key, out);
    return out;
  }

  // ============================================================================================ 12. Certificates and steps
  function stepGain(K, Dhat, s) { return K.map((row, a) => row.map((v, b) => v + s * Dhat[a][b])); }
  // Certificate masses (Lemma stage3_intervals) and true coverages at the common step s: lower[i] = C̲_i(s),
  // upper[i] = C̄_i(s), true[i] = C_J(K + sD̂_i). certDiff = C̲₁ - C̄₀ and trueDiff = Δ(s).
  // With opts.annulus, also checks that every unit-reset bound Q^± stays in [q/2, 3q/2].
  function certificate(fam, K, s, opts = {}) {
    const ar = arms(fam, K, opts), h = ar.h, st = at(fam, K), rad = fam.radial;
    if (!ar.D0hat || !ar.D1hat) throw new Error("certificate: D0 or D1 is zero");
    const Dh = [ar.D0hat, ar.D1hat], lower = [0, 0], upper = [0, 0], tru = [0, 0];
    const want = opts.want || "all"; // 'all' | 'cert' | 'true'
    let annWorst = 0;
    for (let kk = 0; kk < st.nq; kk++) {
      const nod = st.nodes[kk];
      for (let i = 0; i < 2; i++) {
        let Uv = null, Lv = null, Pnv = null;
        if (want !== "true") {
          const iv = intervalsCore(fam, K, nod.theta, scale(Dh[i], s));
          const Cm = add(add(iv.P, iv.P1), iv.P2);
          Uv = symVec(fam, add(Cm, iv.ZBar)); Lv = symVec(fam, sub(Cm, iv.ZBar));
        }
        if (want !== "cert") Pnv = symVec(fam, costMatrix(fam, stepGain(K, Dh[i], s), nod.theta));
        for (let d = 0; d < st.nd; d++) {
          const p = kk * st.nd + d, mo = d * fam.nt, wt = st.wt[p];
          let qu = 0, ql = 0, qp = 0;
          for (let l = 0; l < fam.nt; l++) {
            const mv = fam.mono[mo + l];
            if (Uv) { qu += mv * Uv[l]; ql += mv * Lv[l]; }
            if (Pnv) qp += mv * Pnv[l];
          }
          if (Uv) {
            lower[i] += wt * rayF(rad, h, qu); upper[i] += wt * rayF(rad, h, ql);
            if (opts.annulus) annWorst = Math.max(annWorst, Math.abs(qu - st.q[p]) / (0.5 * st.q[p]), Math.abs(ql - st.q[p]) / (0.5 * st.q[p]));
          }
          if (Pnv) tru[i] += wt * rayF(rad, h, qp);
        }
      }
    }
    const out = { s, h };
    if (want !== "true") Object.assign(out, { lower, upper, certDiff: lower[1] - upper[0] });
    if (want !== "cert") Object.assign(out, { true: tru, trueDiff: tru[1] - tru[0] });
    if (want === "all") out.bracketOK = [0, 1].every((i) => lower[i] <= tru[i] + 1e-14 && tru[i] <= upper[i] + 1e-14);
    if (opts.annulus) out.annulus = { worstRelativeMove: annWorst, ok: annWorst <= 1 + 1e-12 };
    return out;
  }
  // Theorem stage3_radius at the given step lengths: both lower bounds, the certificate and the true difference.
  function radiusCheck(fam, K, sList, opts = {}) {
    const cs = constants(fam, K, opts);
    if (!cs.applicable) return { applicable: false, reason: cs.reason };
    const dc = cs.cdotDiff, tol = opts.tol ?? 1e-12;
    const rows = sList.map((s) => {
      const c = certificate(fam, K, s, Object.assign({}, opts, { annulus: true }));
      const first = s * dc - s * s * cs.Xi2, refined = s * dc - s * s * cs.chi2 - s ** 3 * cs.Xi3;
      return {
        s, certDiff: c.certDiff, trueDiff: c.trueDiff, boundFirst: first, boundRefined: refined,
        slackFirst: c.certDiff - first, slackRefined: c.certDiff - refined, slackOuter: c.trueDiff - c.certDiff,
        okFirst: c.certDiff >= first - tol, okRefined: c.certDiff >= refined - tol, okOuter: c.trueDiff >= c.certDiff - tol,
        bracketOK: c.bracketOK, annulusOK: s <= cs.sMax ? c.annulus.ok : null, lower: c.lower, upper: c.upper, true: c.true,
      };
    });
    return { applicable: true, sMax: cs.sMax, sStar: cs.sStar, rows, ok: rows.every((r) => r.okFirst && r.okRefined && r.okOuter && r.bracketOK && r.annulusOK !== false) };
  }
  // First s > 0 at which a step function crosses to ≤ 0: geometric scan (ratio) from sMin to sCap, then bisection.
  function firstNonPositive(fn, sMin, sCap, ratio) {
    let prev = 0, s = sMin, evals = 0;
    while (s <= sCap) {
      const v = fn(s); evals++;
      if (v <= 0) {
        let lo = prev, hi = s;
        for (let i = 0; i < 60 && hi - lo > 1e-13 * hi; i++) { const mid = 0.5 * (lo + hi); evals++; if (fn(mid) <= 0) hi = mid; else lo = mid; }
        return { s: 0.5 * (lo + hi), bracket: [lo, hi], evals, beyondCap: false };
      }
      prev = s; s *= ratio;
    }
    return { s: null, bracket: [prev, Infinity], evals, beyondCap: true };
  }
  // s_cert (first s with C̲₁(s) - C̄₀(s) ≤ 0) and the end of the true advantage (first s with Δ(s) ≤ 0).
  // Scan: s_k = sMin·ratio^k up to sCap (defaults: sMin = min(s_max, s_⋆)/64, ratio 1.03, sCap = 4(‖K‖_F + 1)).
  function scan(fam, K, opts = {}) {
    const cs = constants(fam, K, Object.assign({}, opts, { perPair: false }));
    if (!cs.applicable) return { applicable: false, reason: cs.reason };
    const ref = cs.cdotDiff > 0 ? Math.min(cs.sMax, cs.sStar) : cs.sMax;
    const sMin = opts.sMin ?? ref / 64, ratio = opts.ratio ?? 1.03, sCap = opts.sCap ?? 4 * (normF(K) + 1);
    const o = Object.assign({}, opts);
    const cert = cs.cdotDiff > 0 ? firstNonPositive((s) => certificate(fam, K, s, Object.assign({}, o, { want: "cert" })).certDiff, sMin, sCap, ratio) : { s: 0, evals: 0, beyondCap: false };
    const tru = cs.cdotDiff > 0 ? firstNonPositive((s) => certificate(fam, K, s, Object.assign({}, o, { want: "true" })).trueDiff, sMin, sCap, ratio) : { s: 0, evals: 0, beyondCap: false };
    return {
      applicable: true, sMax: cs.sMax, sStar: cs.sStar, sCert: cert.s, sEnd: tru.s,
      sCertBeyondCap: cert.beyondCap, sEndBeyondCap: tru.beyondCap,
      ratioStarCert: cert.s ? cs.sStar / cert.s : null, ratioStarEnd: tru.s ? cs.sStar / tru.s : null,
      scanGrid: { sMin, ratio, sCap, method: "geometric scan, then bisection to 1e-13 relative" }, evals: { cert: cert.evals, true: tru.evals },
    };
  }
  // The true coverage difference Δ(s) = C_J(K + sD̂₁) - C_J(K + sD̂₀) along a list of step lengths.
  function difference(fam, K, sList, opts = {}) {
    return sList.map((s) => { const c = certificate(fam, K, s, Object.assign({}, opts, { want: "true" })); return { s, C0: c.true[0], C1: c.true[1], diff: c.trueDiff }; });
  }

  // ============================================================================================ 13. Quadrature error
  const SUMMARY_KEYS = ["coverage", "fJ", "gbarNorm", "cdot0", "cdot1", "cdotDiff", "epsB", "rateBound", "chi2", "Xi2", "Xi3", "sMax", "sStar", "sCert", "sEnd"];
  function summary(fam, K, opts = {}) {
    const cs = constants(fam, K, Object.assign({}, opts, { perPair: false })), a = cs.arms;
    const cov = coverage(fam, K, { h: a.h });
    const out = {
      coverage: cov.value, fJ: cov.fJ, gbarNorm: cov.gbarNorm, cdot0: a.cdot0, cdot1: a.cdot1, cdotDiff: a.cdotDiff,
      epsB: a.epsB, rateBound: a.rateBound, chi2: cs.chi2 ?? null, Xi2: cs.Xi2 ?? null, Xi3: cs.Xi3 ?? null,
      sMax: cs.sMax ?? null, sStar: cs.sStar ?? null, sCert: null, sEnd: null,
      sMaxMargin: cs.admissibility && cs.admissibility.margin != null ? cs.admissibility.margin : 0,
    };
    if (opts.scans && cs.applicable) { const sc = scan(fam, K, opts); out.sCert = sc.sCert; out.sEnd = sc.sEnd; }
    return out;
  }
  // Error estimate for the reference-law quadrature: |X(N_θ, N_d) - X(2N_θ, N_d)| + |X(N_θ, N_d) - X(N_θ, 2N_d)|.
  // Finite laws (plants.finite, directions.list/sign) are exact and contribute 0.
  function quadError(fam, K, opts = {}) {
    const base = summary(fam, K, opts);
    const fT = fam.plant.refinable ? refine(fam, { theta: 2 }) : null;
    const fD = fam.dirs.refinable ? refine(fam, { dirs: 2 }) : null;
    const sT = fT ? summary(fT, K, opts) : null, sD = fD ? summary(fD, K, opts) : null;
    const errors = {};
    for (const k of SUMMARY_KEYS) {
      const v = base[k];
      if (v == null) { errors[k] = null; continue; }
      const e1 = sT && sT[k] != null ? Math.abs(v - sT[k]) : 0, e2 = sD && sD[k] != null ? Math.abs(v - sD[k]) : 0;
      errors[k] = e1 + e2 + (k === "sMax" ? base.sMaxMargin : 0); // s_max also carries the dense check's margin
    }
    return {
      values: base, errors, refinedTheta: sT, refinedDirections: sD,
      method: "difference to the same quantity with 2× θ nodes, plus the difference with 2× directions (s_max: plus the dense admissibility check's margin)",
      nodes: { theta: [fam.plant.nodes.length, fT ? fT.plant.nodes.length : null], directions: [fam.nd, fD ? fD.nd : null] },
    };
  }

  // ============================================================================================ 14. Example families
  // E2: the 18 Nov three-plant fixture (n = 1, m = 2, fixed start x₀ = 1).
  function threePlant() {
    const As = [0.6, 0.575, 0.3], Bs = [[1, 0], [1, 0], [0, 6]];
    const family_ = family({
      name: "E2: three plants (18 Nov note §2)", n: 1, m: 2, A: (i) => [[As[i]]], B: (i) => [Bs[i].slice()],
      Q: [[1]], R: [[0.1, 0], [0, 0.1]], H: 2, h: 1.3425,
      plant: plants.finite([0, 1, 2].map((i) => ({ theta: i, weight: 1 }))),
      reset: { directions: directions.sign(), radial: radial.fixed(1) },
      train: { grid: trainingGrid({ points: [0, 1, 2].map((i) => ({ theta: i, x: [1] })) }), w: 0.02, lambda: 0.5 },
    });
    return { family: family_, K: [[0], [0]] };
  }
  // E3: the 18 Nov two-reset reversal (n = 2, m = 1, coordinate resets).
  function twoReset() {
    const fam = family({
      name: "E3: two-reset reversal (18 Nov note §2)", n: 2, m: 1,
      A: () => [[0.6, 0.45], [0.1, 0.3]], B: () => [[1], [0]], Q: eye(2), R: [[0.1]], H: 2, h: 1.327,
      plant: plants.finite([{ theta: 0, weight: 1 }]),
      reset: { directions: directions.list([[1, 0], [0, 1]]), radial: radial.fixed(1) },
      train: { grid: trainingGrid({ points: [{ theta: 0, x: [1, 0] }, { theta: 0, x: [0, 1] }] }), w: 0.036, lambda: 2 / 7 },
    });
    return { family: fam, K: [[0, 0]] };
  }
  // E4: the Stage 2 counterexample (Proposition stage2_counterexample): q_tar is the point mass at (1, 1).
  function stage2Counterexample() {
    const fam = family({
      name: "E4: Stage 2 counterexample", n: 1, m: 1, A: (th) => [[th]], B: () => [[1]], Q: [[1]], R: [[0]], H: 2, h: 1.25,
      plant: plants.finite([{ theta: 0, weight: 1 }, { theta: 1, weight: 1 }]),
      reset: { directions: directions.sign(), radial: radial.fixed(1) },
      train: { grid: trainingGrid({ points: [{ theta: 0, x: [1] }, { theta: 1, x: [1] }] }), w: 0.01, lambda: 0.5, qTar: [0, 1] },
    });
    return { family: fam, K: [[0.5]] };
  }
  // E5: collinear gradients, so no turn (adopted verbatim from figures/t3-turn.js, W2-P2, so the numbers are identical).
  // Three scalar plants x⁺ = θx + u₁ (θ = 0.3, 0.7, 1.1, equal weight); a second input u₂ that the plant ignores
  // (B = [1 0]) but that costs effort (R = 0.1·I); Q = 1, H = 3; K = [0.6; 0]. The cost is even in k₂, so at k₂ = 0
  // every gradient lies on the k₁ axis (exactly: the k₂ coefficients of the recursion vanish). Training grid: the three
  // plants × start direction +1 × Rayleigh(1) quartile radii, uniform q_base. Defaults h = 1.9, w = 0.5: the band mean
  // points the same way as the background mean, so D̂₁ = D̂₀ for every λ. With h = 0.6, w = 0.15 ("E5, low h") it
  // points the other way: D₀ = c·b with c ≈ 1.466, so D_λ = 0 at λ* = c/(1+c) ≈ 0.594 and D̂_λ jumps there.
  function collinear({ h = 1.9, w = 0.5, lambda = 0.5 } = {}) {
    const thetas = [0.3, 0.7, 1.1], rl = radial.rayleigh(1);
    const fam = family({
      name: `E5: collinear gradients (h = ${h}, w = ${w})`, n: 1, m: 2,
      A: (th) => [[th]], B: () => [[1, 0]], Q: [[1]], R: [[0.1, 0], [0, 0.1]], H: 3, h,
      plant: plants.finite(thetas.map((t) => ({ theta: t, weight: 1 }))),
      reset: { directions: directions.sign(), radial: rl },
      train: { grid: trainingGrid({ thetas, directions: [[1]], radii: [0.25, 0.5, 0.75].map((u) => rl.quantile(u)) }), w, lambda },
    });
    return { family: fam, K: [[0.6], [0]] };
  }
  // E1: discretized double integrator, state (position, velocity), one input; uncertain mass θ uniform on
  // [massLo, massHi]; optional drag term (velocity damping drag·dt/θ). Q = I, isotropic Gaussian starts (Rayleigh).
  // h is set so that C_J(K) = coverageTarget unless h is given; w = wRel·h unless w is given.
  // Training grid: trainThetas × trainAngles × Rayleigh quantiles trainQuantiles, uniform q_base.
  function doubleIntegrator(p = {}) {
    const dt = p.dt ?? 0.5, lo = p.massLo ?? 0.5, hi = p.massHi ?? 2, drag = p.drag ?? 0, sigma = p.sigma ?? 1;
    const K = p.K ?? [[0.5, 0.8]];
    const A = (th) => [[1, dt], [0, 1 - (drag * dt) / th]];
    const B = (th) => [[(dt * dt) / (2 * th)], [dt / th]];
    const dA = (th) => [[0, 0], [0, (drag * dt) / (th * th)]];
    const dB = (th) => [[-(dt * dt) / (2 * th * th)], [-dt / (th * th)]];
    const rl = radial.rayleigh(sigma);
    const thetas = p.trainThetas ?? [lo, 0.5 * (lo + hi), hi];
    const angles = p.trainAngles ?? [0, 1, 2, 3, 4, 5].map((k) => (k * Math.PI) / 6);
    const radii = (p.trainQuantiles ?? [0.25, 0.5, 0.75]).map((u) => rl.quantile(u));
    const grid = trainingGrid({ thetas, directions: angles, radii });
    const fam0 = family({
      name: p.name || "E1: double integrator with uncertain mass", n: 2, m: 1, A, B, dA, dB,
      Q: eye(2), R: [[p.R ?? 0.1]], H: p.H ?? 5, h: p.h ?? 1,
      plant: plants.interval({ lo, hi, N: p.N ?? 32 }),
      reset: { directions: directions.circle(p.directions ?? 128), radial: rl },
      train: { grid, w: p.w ?? 1, lambda: p.lambda ?? 0.5 },
    });
    const h = p.h ?? thresholdForCoverage(fam0, K, p.coverageTarget ?? 0.5);
    const w = p.w ?? (p.wRel ?? 0.2) * h;
    const fam = withParams(fam0, { h, train: { grid, w, lambda: p.lambda ?? 0.5 } });
    return { family: fam, K: clone(K), meta: { h, w, params: Object.assign({}, p) } };
  }
  // Seeded random family (for odds and tests): A(θ) = A₀ + θA₁, B(θ) = B₀ + θB₁, θ uniform on [-1, 1].
  function randomFamily(seed, o = {}) {
    const r = rng(seed), n = o.n ?? 2, m = o.m ?? 1;
    const rand = (a, b, s) => Array.from({ length: a }, () => Array.from({ length: b }, () => s * r.normal()));
    let A0 = rand(n, n, 1);
    const nA = norm2(A0); A0 = scale(A0, (0.7 + 0.5 * r.next()) / nA);
    const A1 = rand(n, n, 0.25), B0 = rand(n, m, 1), B1 = rand(n, m, 0.3);
    const L = rand(n, n, 0.5), Q = add(eye(n), mul(L, transpose(L)));
    const R = scale(eye(m), 0.05 + 0.5 * r.next());
    const K = rand(m, n, 0.4), H = [4, 5, 6][r.int(3)];
    const dirs = n === 2 ? directions.circle(o.directions ?? 64) : n === 3 ? directions.sphere(o.directions ?? 128) : directions.sign();
    const trainDirs = n === 2 ? [0, 1, 2, 3, 4, 5].map((k) => (k * Math.PI) / 6)
      : n === 3 ? [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1]] : [[1]];
    const rl = radial.rayleigh(1);
    const grid = trainingGrid({ thetas: [-1, 0, 1], directions: trainDirs, radii: [0.25, 0.5, 0.75].map((u) => rl.quantile(u)) });
    const fam0 = family({
      name: `random family (seed ${seed})`, n, m, A: (th) => axpy(A0, th, A1), B: (th) => axpy(B0, th, B1),
      dA: () => A1, dB: () => B1, Q, R, H, h: 1,
      plant: plants.interval({ lo: -1, hi: 1, N: o.N ?? 16 }), reset: { directions: dirs, radial: rl },
      train: { grid, w: 1, lambda: 0.5 },
    });
    const h = thresholdForCoverage(fam0, K, o.coverageTarget ?? 0.5);
    const fam = withParams(fam0, { h, train: { grid, w: (o.wRel ?? 0.25) * h, lambda: o.lambda ?? 0.5 } });
    return { family: fam, K, meta: { seed, n, m, H, h } };
  }

  // Pinned examples chosen by tools/search-example.js (declared criteria in examples/pinned.json).
  // tests/pinned.test.js checks that these parameters equal examples/pinned.json and fingerprints the numbers.
  const PINNED = {
    /* PINNED-BEGIN (written by tools/search-example.js) */
    E1: {"name":"E1: double integrator, pinned main example","dt":0.25,"massLo":0.5,"massHi":2.5,"drag":0,"R":0.1,"H":6,"sigma":1,"coverageTarget":0.7,"wRel":0.1,"lambda":0.75,"trainQuantiles":[0.25,0.5,0.75],"K":[[2.368858415323047,3.037270221770257]],"gainSeed":5,"N":32,"directions":128},
    E1c: {"name":"E1c: double integrator, pinned conflict variant","dt":0.5,"massLo":0.25,"massHi":4,"drag":0.5,"R":1,"H":6,"sigma":1,"coverageTarget":0.7,"wRel":0.1,"lambda":0.75,"trainQuantiles":[0.25,0.5,0.75],"K":[[0.31070589249122543,0.3611859152599353]],"gainSeed":7,"N":32,"directions":128},


    /* PINNED-END */
  };
  function pinned(name = "E1") {
    const p = PINNED[name];
    if (!p) throw new Error(`pinned: unknown example ${name}; known: ${Object.keys(PINNED).join(", ")}`);
    return doubleIntegrator(p);
  }

  RL.coverage = {
    version: VERSION, source: SOURCE,
    // randomness, linear algebra, quadrature
    rng, gaussLegendre,
    linalg: { zeros, eye, clone, transpose, mul, add, sub, scale, axpy, symPart, dotF, normF, quadForm, eigSym, absSym, normSym, minEigSym, norm2 },
    // laws and families
    plants, directions, radial, trainingGrid, family, withParams, refine, describe,
    // cost
    costMatrix, costMatrixDirect, cost, gradient, nodes, plantData,
    // coverage and its gradient
    coverage, thresholdForCoverage, smoothedCoverage, monteCarloCoverage, edge, edgeRoots, edgeDirection,
    // the update
    arms, bandRate,
    // finite steps
    intervals, phi, sStarRoot: sStarOf, constants, certificate, radiusCheck, scan, difference, stepGain,
    // errors and examples
    quadError, summary,
    examples: { threePlant, twoReset, stage2Counterexample, collinear, doubleIntegrator, randomFamily, pinned, PINNED },
  };
})((globalThis.RL = globalThis.RL || {}));
