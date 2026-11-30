// Generación y consulta de pistas (sin dependencias de three)
import { rngFromSeed, shuffle } from './rng.js';

export let ROAD_HALF = 7.5;   // semianchura del asfalto (cada circuito puede fijar la suya: tr.half)
export let WALL = 11.5;       // distancia lateral de las vallas
export function setRoad(tr) { if (tr && tr.half && (tr.half !== ROAD_HALF || tr.wall !== WALL)) { ROAD_HALF = tr.half; WALL = tr.wall; } }
export const DS = 1;            // metros entre muestras
const TAU = Math.PI * 2;
export const wrapPi = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; else if (a < -Math.PI) a += TAU; return a; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function catmullClosed(pts, per) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}
function resampleClosed(P, ds) {
  const n = P.length, cum = [0];
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n];
    cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const len = cum[n], N = Math.round(len / ds), out = [];
  let j = 0;
  for (let k = 0; k < N; k++) {
    const t = (k * len) / N;
    while (cum[j + 1] < t) j++;
    const a = P[j], b = P[(j + 1) % n];
    const u = (t - cum[j]) / (cum[j + 1] - cum[j] || 1);
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return out;
}
function smoothClosed(P, iters) {
  for (let it = 0; it < iters; it++) {
    const n = P.length, Q = new Array(n);
    for (let i = 0; i < n; i++) {
      const a = P[(i - 2 + n) % n], b = P[(i - 1 + n) % n], c = P[i], d = P[(i + 1) % n], e = P[(i + 2) % n];
      Q[i] = [(a[0] + 4 * b[0] + 6 * c[0] + 4 * d[0] + e[0]) / 16, (a[1] + 4 * b[1] + 6 * c[1] + 4 * d[1] + e[1]) / 16];
    }
    P = Q;
  }
  return P;
}
function curvatureOf(P, ds) {
  const n = P.length, th = new Float64Array(n), k = new Float64Array(n), ks = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    th[i] = Math.atan2(b[0] - a[0], b[1] - a[1]);
  }
  for (let i = 0; i < n; i++) k[i] = wrapPi(th[(i + 1) % n] - th[(i - 1 + n) % n]) / (2 * ds);
  for (let i = 0; i < n; i++) { // suavizado ±5
    let s = 0;
    for (let d = -5; d <= 5; d++) s += k[(i + d + n) % n];
    ks[i] = s / 11;
  }
  return ks;
}

function generate(seed, style, attempt) {
  const rng = rngFromSeed(seed + ':' + attempt);
  const n = style.fixedNodes ? style.fixedNodes.length : style.nodes, nodes = [];
  const phase = rng() * TAU, sx = 0.8 + rng() * 0.45, sz = 1 / sx;
  if (style.fixedNodes) for (const q of style.fixedNodes) nodes.push([q[0], q[1]]);
  else for (let i = 0; i < n; i++) {
    const th = phase + ((i + (rng() - 0.5) * style.angJit) / n) * TAU;
    let r = 1 + (rng() * 2 - 1) * style.wobble;
    if (rng() < style.pinch) r *= 0.45 + rng() * 0.2;
    nodes.push([Math.cos(th) * r * sx, Math.sin(th) * r * sz]);
  }
  let dense = catmullClosed(nodes, 40);
  let len0 = 0;
  for (let i = 0; i < dense.length; i++) { const a = dense[i], b = dense[(i + 1) % dense.length]; len0 += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const sc = style.fixedNodes ? style.scale || 1 : style.length / len0;
  dense = dense.map((p) => [p[0] * sc, p[1] * sc]);
  let P = resampleClosed(dense, DS);
  P = smoothClosed(P, 3);
  // chicanes (eses) sobre rectas
  let k0 = curvatureOf(P, DS);
  const N0 = P.length;
  for (let c = 0; c < style.chicanes; c++) {
    const per = 110, W = style.chicaneW || 220, amp = 7.5 + rng() * 2;
    const cand = [];
    for (let s = 0; s < N0; s += 10) {
      let ok = true;
      for (let d = 0; d < W + 60; d += 6) if (Math.abs(k0[(s + d) % N0]) > (style.chicaneThr || 0.0035)) { ok = false; break; }
      if (ok) cand.push(s);
    }
    if (!cand.length) break;
    const s0 = cand[Math.floor(rng() * cand.length)], dir = rng() < 0.5 ? 1 : -1;
    const Q = P.map((p) => p.slice());
    for (let d = 0; d < W; d++) {
      const i = (s0 + 30 + d) % N0, a = P[(i - 1 + N0) % N0], b = P[(i + 1) % N0];
      const tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1;
      const u = d / W, env = Math.sin(Math.PI * u) ** 2, off = dir * amp * env * Math.sin(TAU * u * 2);
      Q[i][0] += (-tz / tl) * off; Q[i][1] += (tx / tl) * off;
    }
    P = Q;
    k0 = curvatureOf(P, DS);
  }
  P = smoothClosed(P, 2);
  if (style.extraSmooth) P = smoothClosed(P, style.extraSmooth); // curvas cerradas más suaves (karts)
  P = resampleClosed(P, DS);
  const N = P.length, ds = DS;
  const kap = curvatureOf(P, ds);
  let maxK = 0;
  for (let i = 0; i < N; i++) maxK = Math.max(maxK, Math.abs(kap[i]));
  if (!style.imported && 1 / maxK < (style.minR || 30)) return null; // los importados se respetan tal cual
  // separación entre tramos no contiguos (salvo en un cruce deliberado: style.cross = [x, z, radio], donde un tramo pasa por encima del otro)
  const cr = style.cross ? [style.cross[0] * sc, style.cross[1] * sc, style.cross[2] * sc] : null;
  for (let i = 0; i < N && !style.imported; i += 2) {
    for (let j = i + 1; j < N; j += 2) {
      const gap = Math.min(j - i, N - (j - i)) * ds;
      if (gap < 90) continue;
      if (cr && (P[i][0] - cr[0]) ** 2 + (P[i][1] - cr[1]) ** 2 < cr[2] * cr[2] && (P[j][0] - cr[0]) ** 2 + (P[j][1] - cr[1]) ** 2 < cr[2] * cr[2]) continue;
      const dx = P[i][0] - P[j][0], dz = P[i][1] - P[j][1];
      const sp = style.sep || 55;
      if (dx * dx + dz * dz < sp * sp) return null;
    }
  }
  return { P, kap, rng };
}

export function buildTrack(seed, style) {
  let g = null, attempt = 0, st = style;
  while (!g && attempt < 120) {
    if (attempt === 25) st = { ...style, pinch: style.pinch * 0.5, wobble: style.wobble * 0.85, length: style.length * 1.1 };
    if (attempt === 55) st = { ...style, pinch: 0.05, wobble: style.wobble * 0.7, chicanes: 1, length: style.length * 1.25 };
    if (attempt === 85) st = { ...style, pinch: 0, wobble: 0.2, chicanes: 0, length: style.length * 1.4 };
    g = generate(seed, st, attempt++);
  }
  if (!g) throw new Error('No se pudo generar la pista ' + seed);
  let { P, kap } = g;
  const rng = g.rng, N = P.length, ds = DS, len = N * ds;
  // elegir la salida en la recta más limpia
  let bestI = 0, bestV = 1e9;
  for (let i = 0; i < N; i += 5) {
    let m = 0;
    for (let d = -60; d <= 150; d += 5) m = Math.max(m, Math.abs(kap[(i + d + N) % N]));
    if (m < bestV) { bestV = m; bestI = i; }
  }
  if (style.startNear) { const sx = style.startNear[0] * (style.scale || 1), sz = style.startNear[1] * (style.scale || 1); let bd = 1e18; for (let i = 0; i < N; i++) { const d = (P[i][0] - sx) ** 2 + (P[i][1] - sz) ** 2; if (d < bd) { bd = d; bestI = i; } } }
  P = P.slice(bestI).concat(P.slice(0, bestI));
  kap = Float64Array.from({ length: N }, (_, i) => kap[(i + bestI) % N]);

  const X = new Float64Array(N), Z = new Float64Array(N), Y = new Float64Array(N);
  const TX = new Float64Array(N), TZ = new Float64Array(N), absK = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    X[i] = P[i][0]; Z[i] = P[i][1];
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N];
    const tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1;
    TX[i] = tx / tl; TZ[i] = tz / tl;
    absK[i] = Math.abs(kap[i]);
  }
  const tr = { seed, N, ds, len, X, Z, Y, TX, TZ, kap, absK, ramps: [], pads: [], rollers: [], half: style.half || 7.5, wall: style.wall || 11.5 };

  // --- elementos divertidos ---
  const straight = (s0, s1, thr) => {
    for (let s = s0; s <= s1; s += 4) if (absK[((Math.floor(s / ds) % N) + N) % N] > thr) return false;
    return true;
  };
  const cands = [];
  for (const thr of style.thr || [0.0045, 0.007, 0.01]) {
    for (let s = style.candFrom || 200; s < len - (style.candTo || 260); s += 15) if (straight(s - 30, s + (style.rampRun || 120), thr) && !cands.includes(s)) cands.push(s);
    if (cands.length > 12) break;
  }
  shuffle(cands, rng);
  for (const sep of [300, 200, 120, 80]) {
    for (const s of cands) {
      if (tr.ramps.length >= style.ramps) break;
      if (tr.ramps.every((r) => Math.abs(r.s0 - s) > sep)) tr.ramps.push({ s0: s, len: 14, h: 1.1 });
    }
  }
  const rn = style.rollerN || 5, rl = rn * 32 + 15;
  for (const thr of style.thr2 || [0.006, 0.01, 0.015]) {
    for (let s = style.candFrom || 220; s < len - (style.candTo || 300); s += 10) {
      if (tr.rollers.length >= style.rollers) break;
      if (!straight(s, s + rl, thr)) continue;
      if (tr.ramps.some((r) => s < r.s0 + 70 && s + rl > r.s0 - 40)) continue;
      if (tr.rollers.every((r) => Math.abs(r.s0 - s) > 200)) tr.rollers.push({ s0: s, n: rn, wl: 32, amp: 0.32 });
    }
  }
  const blocked = (s) => tr.ramps.some((r) => s > r.s0 - 40 && s < r.s0 + 60) || tr.rollers.some((r) => s > r.s0 - 30 && s < r.s0 + r.n * r.wl + 30) || s < 60 || s > len - 60;
  for (let i = 0; i < N && tr.pads.length < style.pads; i += 1) {
    if (absK[i] < 0.012) continue;
    let peak = true;
    for (let d = -60; d <= 60; d += 5) if (absK[(i + d + N) % N] > absK[i]) { peak = false; break; }
    if (!peak) continue;
    const s = i * ds + 52 + rng() * 20;
    if (!blocked(s) && tr.pads.every((p) => Math.abs(p.s - s) > (style.padSep || 120))) tr.pads.push({ s, lat: (rng() * 2 - 1) * 3.2, len: 12, w: 5 });
  }
  for (const s of cands) {
    if (tr.pads.length >= style.pads) break;
    const sp = s + 40;
    if (!blocked(sp) && tr.pads.every((p) => Math.abs(p.s - sp) > (style.padSep || 150))) tr.pads.push({ s: sp, lat: (rng() * 2 - 1) * 3.2, len: 12, w: 5 });
  }
  tr.pads.sort((a, b) => a.s - b.s);

  // --- rasgos propios de cada circuito: rampas a medida, túneles y curvas peraltadas ---
  if (style.rampList) tr.ramps = style.rampList.map((r) => ({ s0: r.u * len, len: (r.len || 12) * 1.5, h: (r.h || 1.6) * 0.85 }));
  if (style.rollerList) tr.rollers = style.rollerList.map((r) => ({ s0: r.s0, n: r.n, wl: r.wl, amp: r.amp })); // badenes: subidas y bajadas rápidas
  tr.potholes = (style.potholes || []).map(([s, lat, r]) => ({ s, lat, r })); // baches: bajan la velocidad y sacuden el coche
  tr.fords = (style.fords || []).map(([s0, s1]) => ({ s0, s1 })); // vado: agua sobre la pista
  tr.zones = (style.zones || []).map(([u0, u1, type]) => ({ s0: u0 * len, s1: u1 * len, type }));
  // escapatorias: ancho de grava junto al asfalto (más ancho en las zonas «abiertas», donde además no hay árboles); más allá, hierba hasta la valla
  if (style.runoff) {
    tr.rg = new Float32Array(N); tr.open = new Uint8Array(N); tr.runoffKey = style.runoff.key || null;
    const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    for (let i = 0; i < N; i++) {
      const u = i / N; let extra = 0;
      for (const [u0, u1, ex] of style.runoff.open || []) { const k = sm((u - u0) / 0.012) * sm((u1 - u) / 0.012); if (k > 0.02) tr.open[i] = 1; extra = Math.max(extra, ex * k); }
      tr.rg[i] = style.runoff.gravel + extra;
    }
  }
  if (style.autoZones && !tr.zones.length) { // circuitos del día: dos tramos de otra superficie en puntos al azar
    const k = style.autoZones; let u = 0.12 + rng() * 0.15;
    for (let n = 0; n < 2; n++) { const w = 0.05 + rng() * 0.04; tr.zones.push({ s0: u * len, s1: (u + w) * len, type: k[Math.floor(rng() * k.length)] }); u += 0.38 + rng() * 0.2; if (u + w > 0.95) break; }
  }
  tr.tunnels = (style.tunnels || []).map(([u0, u1]) => ({ s0: u0 * len, s1: u1 * len }));
  tr.rain = (style.rainZones || []).map(([u0, u1]) => ({ s0: u0 * len, s1: u1 * len })); // microclima: tramos donde llueve
  // ancho variable del asfalto: el normal (style.half) en rectas y rápidas, hasta style.widthMax en las curvas cerradas
  if (style.widthMax) {
    const wmin = style.half || 5, wmax = style.widthMax, tight = new Float32Array(N);
    for (let i = 0; i < N; i++) { const t = (absK[i] - 0.007) / 0.012; tight[i] = t < 0 ? 0 : t > 1 ? 1 : t; }
    let src = tight; // suavizado largo (±40 m, dos pasadas): el ensanche empieza antes de la curva y acaba después
    for (let pass = 0; pass < 2; pass++) { const out = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let d = -40; d <= 40; d += 4) s += src[(i + d + N) % N]; out[i] = s / 21; } src = out; }
    let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, src[i]);
    tr.hw = new Float32Array(N);
    for (let i = 0; i < N; i++) { const f = mx > 0 ? Math.min(1, src[i] / (mx * 0.6)) : 0; tr.hw[i] = wmin + (wmax - wmin) * f * f * (3 - 2 * f); }
  }
  tr.bank = new Float32Array(N); // ángulo de peralte (rad) en cada muestra; positivo = sube el lado derecho
  for (const [u0, u1, deg] of style.banks || []) {
    const a = Math.floor(u0 * N), b = Math.floor(u1 * N); let km = 0; for (let i = a; i < b; i++) km += kap[i % N]; const sg = km >= 0 ? 1 : -1;
    for (let i = a; i < b; i++) { const u = (i - a) / (b - a); tr.bank[i % N] = Math.sin(Math.PI * u) ** 2 * (deg * 0.72 * Math.PI / 180) * sg; } // entrada y salida graduales
  }
  // pianos: solo en el interior de las curvas (-1 izquierda, +1 derecha), con un margen antes y después
  tr.kerb = new Int8Array(N); { const raw = new Int8Array(N);
    for (let i = 0; i < N; i++) { let km = 0; for (let d = -10; d <= 10; d++) km += kap[(i + d + N) % N]; km /= 21; if (Math.abs(km) > 0.0075) raw[i] = km > 0 ? -1 : 1; }
    for (let i = 0; i < N; i++) if (raw[i]) for (let d = -14; d <= 14; d++) { const j = (i + d + N) % N; if (!tr.kerb[j]) tr.kerb[j] = raw[i]; } }
  if (style.noKerb) tr.kerb.fill(0);
  // muros de neumáticos de los karts: pegados al borde del piano (en curvas) o a la pista (en rectas)
  // style.wallMode: 'all' = en todo el trazado; 'curves' = en las curvas, y en rectas a la distancia normal de la valla
  if (style.wallMode) {
    const kE = new Float32Array(N);
    for (let i = 0; i < N; i++) { const v = tr.kerb[i]; if (!v) continue; let d = 14; for (let k = 1; k < 14; k++) if (tr.kerb[(i + k) % N] !== v || tr.kerb[(i - k + N) % N] !== v) { d = k; break; } kE[i] = Math.min(1, d / 9); }
    tr.wallEdge = [new Float32Array(N), new Float32Array(N)];
    for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) {
      const sideV = s ? 1 : -1, kv = tr.kerb[i], inside = kv === sideV;
      const edge = (tr.half || 3.4) + 1.4 + (inside ? 1.4 * kE[i] : 0); // borde del piano en ese lado
      tr.wallEdge[s][i] = style.wallMode === 'curves' && kv === 0 ? tr.wall : edge;
    }
  }
  // vallas a distancia variable, medida en la foto del circuito: [izquierda, derecha] por fracción de vuelta
  if (style.runoffEdge) {
    tr.wallEdge = style.runoffEdge.map((arr, sd) => {
      const K = arr.length, s = sd ? 1 : -1, raw = new Float32Array(N), out = new Float32Array(N);
      for (let i = 0; i < N; i++) { const f = (i / N) * K, a = Math.floor(f) % K, b = (a + 1) % K, t = f - Math.floor(f); let w = Math.max(tr.wall + 0.6, arr[a] + (arr[b] - arr[a]) * t); let km = 0; for (let d = -12; d <= 12; d += 3) km = Math.max(km, kap[(i + d + N) % N] * -s); if (km > 0.002) w = Math.min(w, Math.max(tr.wall + 0.6, 0.8 / km)); raw[i] = w; } // por dentro de una curva la valla no puede pasar del centro de giro
      for (let i = 0; i < N; i++) { let v = 0; for (let d = -14; d <= 14; d++) v += raw[(i + d + N) % N]; out[i] = v / 29; }
      return out;
    });
  }
  // --- perfil de altura ---
  const A1 = style.hill || 0, ph = [rng() * TAU, rng() * TAU, rng() * TAU];
  const k1 = 1 + Math.floor(rng() * 2), k2 = 3 + Math.floor(rng() * 2), k3 = 6 + Math.floor(rng() * 2);
  let minBase = 1e9;
  const base = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const u = (i * ds) / len;
    base[i] = A1 * Math.sin(TAU * k1 * u + ph[0]) + A1 * 0.45 * Math.sin(TAU * k2 * u + ph[1]) + A1 * 0.15 * Math.sin(TAU * k3 * u + ph[2]);
    if (style.hillPts) { // perfil de altura explícito [fracción de vuelta, altura], interpolado con coseno
      const pts = style.hillPts; let a = pts[pts.length - 1], b = pts[0], uu = u;
      for (let q = 0; q < pts.length - 1; q++) if (u >= pts[q][0] && u <= pts[q + 1][0]) { a = pts[q]; b = pts[q + 1]; break; }
      const t = b[0] === a[0] ? 0 : (uu - a[0]) / (b[0] - a[0]); base[i] = a[1] + (b[1] - a[1]) * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t))));
    }
    minBase = Math.min(minBase, base[i]);
  }
  // perfil suavizado: las subidas y bajadas se reparten en vez de ir por escalones
  if (style.hillSmooth) for (let pass = 0; pass < 3; pass++) { const w = style.hillSmooth, c = Float64Array.from(base); for (let i = 0; i < N; i++) { let s = 0; for (let d = -w; d <= w; d++) s += c[(i + d + N) % N]; base[i] = s / (2 * w + 1); } }
  tr.noAir = !!style.noAir;
  // saltos de verdad solo en las rampas (las rasantes del relieve no hacen volar) y con gravedad más baja en el aire
  if (style.jumpRamps && tr.ramps.length) { tr.noAir = false; tr.jumpZones = tr.ramps.map((r) => [r.s0 - 4, r.s0 + r.len + 30]); tr.airG = style.airG || 0.4; }
  // cruce con puente: el segundo paso por el punto de cruce se eleva sobre el primero (rampas suaves de subida y bajada)
  if (style.cross) {
    const sc2 = style.scale || 1, cx = style.cross[0] * sc2, cz = style.cross[1] * sc2, r = style.cross[2] * sc2 * 0.8, near = [];
    for (let i = 0; i < N; i++) if ((X[i] - cx) ** 2 + (Z[i] - cz) ** 2 < r * r) near.push(i);
    const groups = [];
    for (const i of near) { const g = groups[groups.length - 1]; if (g && i - g[g.length - 1] < 60) g.push(i); else groups.push([i]); }
    if (groups.length >= 2) {
      const up = groups[1]; let iB = up[0], bd = 1e18;
      for (const i of up) { const d = (X[i] - cx) ** 2 + (Z[i] - cz) ** 2; if (d < bd) { bd = d; iB = i; } }
      const H = style.bridgeH || 9, PLAT = style.bridgePlat || 34, RAMP = style.bridgeRamp || 190;
      for (let k = -(PLAT + RAMP); k <= PLAT + RAMP; k++) {
        const a = Math.abs(k), w = a <= PLAT ? 1 : (() => { const x = 1 - (a - PLAT) / RAMP; return x * x * (3 - 2 * x); })();
        base[(iB + k + N) % N] += H * w;
      }
      let iA = groups[0][0], bd0 = 1e18; for (const i of groups[0]) { const d = (X[i] - cx) ** 2 + (Z[i] - cz) ** 2; if (d < bd0) { bd0 = d; iA = i; } }
      tr.bridge = { i: iB, iLow: iA, span: style.bridgeSpan || 40 };
    }
  }
  // antes de cada rampa la pista se aplana (si bajaba, la rampa solo frenaba la bajada y el coche no despegaba)
  for (const r of tr.ramps) {
    const iA = Math.floor(r.s0 / ds) % N, hA = base[iA], PRE = 34, POST = 150, SP = -0.02;
    const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    for (let k = -Math.ceil(PRE / ds); k <= Math.ceil((r.len + POST) / ds); k++) {
      const i = (iA + k + N) % N, u = k * ds;
      const w = u < 0 ? ss(1 + u / PRE) : u <= r.len ? 1 : ss(1 - (u - r.len) / POST);
      base[i] = base[i] + (hA + SP * u - base[i]) * w; // recta con poca bajada: el coche vuela y aterriza cerca
    }
  }
  minBase = 1e9; for (let i = 0; i < N; i++) minBase = Math.min(minBase, base[i]);
  // fuera de la salida la pista es llana (primeros metros)
  for (let i = 0; i < N; i++) {
    let h = base[i] - minBase + 0.8 + (style.baseY || 0);
    const s = i * ds;
    for (const r of tr.rollers) {
      const u = s - r.s0;
      if (u >= 0 && u < r.n * r.wl) h += r.amp * (0.5 - 0.5 * Math.cos((TAU * u) / r.wl));
    }
    for (const r of tr.ramps) {
      const u = s - r.s0;
      if (u >= 0 && u < r.len) h += r.h * Math.pow(u / r.len, 1.5); // empieza suave y acaba con pendiente de despegue
    }
    Y[i] = h;
  }
  if (style.profile) followProfile(tr, style.profile);
  if (style.solids) tr.solids = solidGrid(style.solids);
  if (style.paved) { const g = style.paved, raw = atob(g.data), bits = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bits[i] = raw.charCodeAt(i); tr.paved = { x: g.x, z: g.z, w: g.w, h: g.h, cell: g.cell, bits }; }
  if (style.aiLook) tr.aiLook = style.aiLook;
  if (style.aiHalf != null) tr.aiHalf = style.aiHalf; // pistas con rocas dentro: el piloto automático va más por el centro
  if (style.tyres) tr.tyres = style.tyres;
  if (style.jumps) tr.jumpZones = style.jumps.map(([a, b]) => [a * tr.len, b * tr.len]);
  if (style.heights) { const g = style.heights, raw = atob(g.data), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i); tr.heights = { x: g.x, z: g.z, w: g.w, h: g.h, cell: g.cell, v: new Int16Array(b.buffer) }; }
  if (style.kerbs) { const g = style.kerbs, raw = atob(g.data), bits = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bits[i] = raw.charCodeAt(i); tr.kerbMap = { x: g.x, z: g.z, w: g.w, h: g.h, cell: g.cell, bits }; }
  if (style.edges) { // muros donde están las barreras del modelo: [izquierda, derecha] por fracción de vuelta
    tr.wallEdge = style.edges.map((arr) => {
      const K = arr.length, near = Float32Array.from({ length: tr.N }, (_, i) => arr[Math.round((i / tr.N) * K) % K]);
      return near;
    });
  }
  return tr;
}

export const SOLID_CELL = 6;
// obstáculos de un circuito importado, repartidos en una rejilla para consultar solo los cercanos
function solidGrid(list) {
  const grid = new Map();
  for (const s of list) {
    for (let i = Math.floor((Math.min(s[0], s[2]) - 1.5) / SOLID_CELL); i <= Math.floor((Math.max(s[0], s[2]) + 1.5) / SOLID_CELL); i++) {
      for (let j = Math.floor((Math.min(s[1], s[3]) - 1.5) / SOLID_CELL); j <= Math.floor((Math.max(s[1], s[3]) + 1.5) / SOLID_CELL); j++) { const k = i * 4096 + j; let cell = grid.get(k); if (!cell) grid.set(k, (cell = [])); cell.push(s); }
    }
  }
  return grid;
}

// alturas de un circuito importado: cada muestra toma la del perfil [x, z, y], avanzando siempre hacia delante para
// no saltar de nivel en los puentes y cruces
function followProfile(tr, P) {
  const n = P.length, d2 = (j, x, z) => { const q = P[((j % n) + n) % n]; return (q[0] - x) ** 2 + (q[1] - z) ** 2; };
  let j = 0; for (let k = 1; k < n; k++) if (d2(k, tr.X[0], tr.Z[0]) < d2(j, tr.X[0], tr.Z[0])) j = k;
  for (let i = 0; i < tr.N; i++) {
    const x = tr.X[i], z = tr.Z[i];
    let best = j; for (let k = -2; k <= 5; k++) if (d2(j + k, x, z) < d2(best, x, z)) best = j + k;
    j = best;
    const at = (k) => P[((k % n) + n) % n], a = at(j), prev = d2(j - 1, x, z) < d2(j + 1, x, z), u0 = prev ? at(j - 1) : a, u1 = prev ? a : at(j + 1);
    const ex = u1[0] - u0[0], ez = u1[1] - u0[1], t = Math.max(0, Math.min(1, ((x - u0[0]) * ex + (z - u0[1]) * ez) / (ex * ex + ez * ez || 1)));
    tr.Y[i] = u0[2] + (u1[2] - u0[2]) * t;
  }
}

// Proyección de un punto sobre la pista. hint<0 => búsqueda completa.
export function locate(tr, x, z, hint, out) {
  const { N, X, Z, Y, TX, TZ, ds } = tr;
  let best = 0, bd = 1e18;
  if (hint < 0) {
    for (let i = 0; i < N; i += 2) { const dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
    for (let k = -3; k <= 3; k++) { const i = (best + k + N) % N, dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
  } else {
    for (let k = -48; k <= 48; k++) { const i = (hint + k + N) % N, dx = x - X[i], dz = z - Z[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
  }
  const seg = (a) => {
    const b = (a + 1) % N, ex = X[b] - X[a], ez = Z[b] - Z[a];
    let t = ((x - X[a]) * ex + (z - Z[a]) * ez) / (ex * ex + ez * ez);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = X[a] + ex * t, pz = Z[a] + ez * t;
    return { a, b, t, px, pz, d: (x - px) ** 2 + (z - pz) ** 2, ex, ez };
  };
  const s1 = seg(best), s0 = seg((best - 1 + N) % N);
  const sg = s1.d <= s0.d ? s1 : s0;
  const el = Math.hypot(sg.ex, sg.ez) || 1, tx = sg.ex / el, tz = sg.ez / el;
  out.i = sg.a; out.t = sg.t;
  out.s = (sg.a + sg.t) * ds;
  out.h = Y[sg.a] + (Y[sg.b] - Y[sg.a]) * sg.t;
  out.tx = tx; out.tz = tz;
  out.bank = tr.bank ? tr.bank[sg.a] + (tr.bank[sg.b] - tr.bank[sg.a]) * sg.t : 0;
  out.hw = tr.hw ? tr.hw[sg.a] + (tr.hw[sg.b] - tr.hw[sg.a]) * sg.t : ROAD_HALF; // semianchura del asfalto en este punto
  out.lat = (x - sg.px) * -tz + (z - sg.pz) * tx; // + = derecha
  if (out.bank) out.h += Math.tan(out.bank) * (out.lat > WALL ? WALL : out.lat < -WALL ? -WALL : out.lat); // la superficie peraltada sube hacia fuera
  return out;
}

// humedad (0-1) en la distancia s: microclima de lluvia por tramos, con entrada y salida suaves de unos 90 m
export function rainAt(tr, s) {
  if (!tr.rain || !tr.rain.length) return 0;
  s = ((s % tr.len) + tr.len) % tr.len; let k = 0;
  for (const z of tr.rain) { const e = 90, a = Math.min(1, Math.max(0, (s - (z.s0 - e)) / (2 * e))), b = Math.min(1, Math.max(0, (z.s1 + e - s) / (2 * e))); k = Math.max(k, Math.min(a, b)); }
  return k;
}

export function pointAt(tr, s, lat, out) {
  const { N, X, Z, Y, TX, TZ, ds, len } = tr;
  s = ((s % len) + len) % len;
  const f = s / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f);
  const tx = TX[i] + (TX[j] - TX[i]) * t, tz = TZ[i] + (TZ[j] - TZ[i]) * t, tl = Math.hypot(tx, tz) || 1;
  out.tx = tx / tl; out.tz = tz / tl;
  out.x = X[i] + (X[j] - X[i]) * t + -out.tz * lat;
  out.z = Z[i] + (Z[j] - Z[i]) * t + out.tx * lat;
  out.y = Y[i] + (Y[j] - Y[i]) * t;
  return out;
}
