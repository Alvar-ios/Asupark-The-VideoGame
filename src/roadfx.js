// Detalle del asfalto en los circuitos de karts inventados: lo que deja una pista usada.
// Goma oscura en la trazada (más en las curvas), marcas de frenada antes de las curvas cerradas, gravilla de goma
// fuera de la trazada, polvo en los bordes, parches de asfalto nuevo, sombra al pie de las barreras y,
// de noche, charcos de luz bajo las farolas. Todo son cintas finas pegadas al suelo con transparencia.
import * as THREE from 'three';
import { racingLine } from './ai.js';
import { ROAD_HALF, WALL } from './track.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hash = (k, s) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// goma: banda blanda por los lados con vetas a lo largo (u: de lado a lado, v: a lo largo)
const rubberTex = () => canvasTex(64, 256, (x, W, H) => {
  const im = x.createImageData(W, H);
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
    const e = Math.sin(Math.PI * u / (W - 1)), streak = 0.65 + 0.35 * Math.sin(u * 0.9 + Math.sin(v * 0.05) * 2) * Math.sin(u * 0.37 + 1.3);
    const a = clamp(e * e * streak * (0.8 + Math.random() * 0.4), 0, 1), i = (v * W + u) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255;
  }
  x.putImageData(im, 0, 0);
});
// gravilla de goma: puntitos sueltos
const marbleTex = () => canvasTex(128, 128, (x, W, H) => { x.clearRect(0, 0, W, H); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.65})`; const r = 0.4 + Math.random() * 0.8; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, r, 0, 7); x.fill(); } });
// marca de frenada: dos líneas finas con el dibujo del neumático
const skidTex = () => canvasTex(32, 128, (x, W, H) => { x.clearRect(0, 0, W, H); for (let v = 0; v < H; v++) { const a = 0.55 + 0.45 * Math.sin(v * 0.6) * Math.sin(v * 0.13); x.fillStyle = `rgba(255,255,255,${clamp(a, 0.2, 1)})`; x.fillRect(6, v, 20, 1); } });
// suave: degradado de un lado (sombra, polvo)
const sideTex = () => canvasTex(64, 8, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
const poolTex = () => canvasTex(128, 128, (x, W, H) => { const g = x.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }, false);

export function roadDetail(tr, th, scene, q = {}) {
  const N = tr.N, ds = tr.ds, LN = racingLine(tr), mobile = q.density != null && q.density < 1;
  const hwAt = (i) => (tr.hw ? tr.hw[i] : ROAD_HALF);
  const yAt = (i, l) => tr.Y[i] + l * Math.tan(tr.bank ? tr.bank[i] : 0);
  const G = new THREE.Group(); G.name = 'roadfx';
  // cinta entre dos desplazamientos laterales a(i)..b(i), de i0 a i1 (puede dar la vuelta), con alfa por punto
  function ribbon(i0, i1, lat, alpha, lift, vScale = 1 / 4) {
    const pos = [], uv = [], col = [], idx = []; let n = 0, s = 0;
    for (let k = i0; k <= i1; k++) {
      const i = ((k % N) + N) % N, [a, b] = lat(i, k), al = alpha(i, k), nx = -tr.TZ[i], nz = tr.TX[i];
      for (const [l, u] of [[a, 0], [b, 1]]) { pos.push(tr.X[i] + nx * l, yAt(i, l) + lift, tr.Z[i] + nz * l); uv.push(u, s * vScale); col.push(1, 1, 1, al); }
      if (n > 0) { const v = n * 2; idx.push(v - 2, v - 1, v, v - 1, v + 1, v); }
      n++; s += ds;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return g;
  }
  const merge = (list) => { // une cintas en una sola geometría (una llamada de dibujo por capa)
    let nv = 0; const P = [], U = [], C = [], I = [];
    for (const g of list) { const p = g.attributes.position.array, u = g.attributes.uv.array, c = g.attributes.color.array, ix = g.index.array; for (const v of p) P.push(v); for (const v of u) U.push(v); for (const v of c) C.push(v); for (const v of ix) I.push(v + nv); nv += p.length / 3; g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
  };
  const layer = (geo, map, color, opacity, order, add = false) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - order, polygonOffsetUnits: -2 - order, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true }));
    m.renderOrder = 1 + order; m.frustumCulled = false; G.add(m); return m;
  };
  // curvatura de la trazada suavizada (para saber cuánta goma y gravilla hay)
  const kS = new Float32Array(N); for (let i = 0; i < N; i++) { let m = 0; for (let d = -6; d <= 6; d++) m += LN.k[(i + d + N) % N]; kS[i] = m / 13; }
  const night = !!(th.night || th.dusk), rubberCol = night ? 0x050608 : 0x0c0d10;

  // 1) goma en la trazada
  layer(ribbon(0, N, (i) => [LN.o[i] - 0.95, LN.o[i] + 0.95], (i) => clamp(0.3 + kS[i] * 6, 0.3, 0.62), 0.012, 1 / 6), rubberTex(), rubberCol, 0.36, 1);
  // 2) gravilla de goma fuera de la trazada en las curvas
  { const list = []; let i = 0;
    while (i < N) { if (kS[i] < 0.03) { i++; continue; } let j = i; while (j < N + i && kS[j % N] >= 0.02) j++;
      const out = (k) => -Math.sign(LN.o[k] || 1); // el lado contrario al vértice
      list.push(ribbon(i - 4, j + 8, (k) => { const s = out(k), hw = hwAt(k); return s > 0 ? [LN.o[k] + 1.3, hw - 0.15] : [-hw + 0.15, LN.o[k] - 1.3]; }, (k, kk) => clamp(kS[k] * 14, 0, 0.9) * clamp((kk - i + 4) / 6, 0, 1) * clamp((j + 8 - kk) / 6, 0, 1), 0.014, 1));
      i = j + 1; }
    if (list.length) { const mt = marbleTex(); mt.repeat.set(4, 1); layer(merge(list), mt, 0x15161a, 0.3, 2); } }
  // 3) marcas de frenada antes de las curvas cerradas (varias pasadas por curva)
  { const list = []; let c = 0;
    for (let i = 0; i < N; i++) {
      if (!(kS[i] > 0.055 && kS[(i - 1 + N) % N] <= 0.055)) continue; // entrada de una curva cerrada
      const nMarks = mobile ? 2 : 3 + Math.floor(hash(i, 3) * 3);
      for (let m = 0; m < nMarks; m++, c++) {
        const len = Math.round((8 + hash(c, 1) * 16) / ds), end = i - Math.round((1 + hash(c, 2) * 6) / ds), st = end - len, lo = (hash(c, 4) - 0.5) * 1.2, wob = hash(c, 5) * 6;
        for (const w of [-0.52, 0.52]) list.push(ribbon(st, end, (k, kk) => { const o = LN.o[k] + lo + w + Math.sin((kk - st) * 0.12 + wob) * 0.12; return [o - 0.11, o + 0.11]; }, (k, kk) => 0.8 * Math.sin(Math.PI * (kk - st) / Math.max(1, len)) ** 0.6, 0.016, 1 / 2));
      }
    }
    if (list.length) layer(merge(list), skidTex(), 0x08090b, 0.5, 3); }
  // 4) polvo y tierra en los bordes del asfalto (más fuera de las curvas, donde se pisa el piano)
  { const dust = new THREE.Color(th.dirt != null ? th.dirt : 0x9a8a70).lerp(new THREE.Color(0xb0a898), 0.4);
    const a = (i) => clamp(0.35 + kS[i] * 6, 0.35, 0.8), t = sideTex();
    layer(merge([ribbon(0, N, (i) => [hwAt(i) - 0.9, hwAt(i) + 0.02], a, 0.011, 1), ribbon(0, N, (i) => [-hwAt(i) + 0.9, -hwAt(i) - 0.02], a, 0.011, 1)]), t, dust, 0.22, 0); }
  // 5) parches de asfalto nuevo (más oscuros, bordes rectos)
  { const list = [], n = Math.max(4, Math.round(N * ds / 120));
    for (let k = 0; k < n; k++) { const i = Math.floor(hash(k, 21) * N), len = Math.round((3 + hash(k, 22) * 7) / ds), c0 = (hash(k, 23) - 0.5) * 2 * (ROAD_HALF - 1.4), w = 0.7 + hash(k, 24) * 1.3;
      list.push(ribbon(i, i + len, () => [c0 - w, c0 + w], () => 1, 0.013, 1)); }
    layer(merge(list), null, 0x0e0f12, 0.2, 1); }
  // 6) sombra de contacto al pie de las barreras y vallas
  { const L = WALL, t = sideTex(); layer(merge([ribbon(0, N, () => [L - 1.1, L - 0.02], () => 1, 0.03, 1), ribbon(0, N, () => [-L + 1.1, -L + 0.02], () => 1, 0.03, 1)]), t, 0x000000, night ? 0.3 : 0.4, 0); }
  // 7) de noche: charcos de luz cálida en el asfalto bajo las farolas
  if (night) {
    const pools = []; for (let i = 0; i < N; i += 26) { const s = (i / 26) % 2 ? 1 : -1; pools.push([i, s]); }
    const r = 9, pos = [], uv = [], col = [], idx = []; let v = 0;
    for (const [i, s] of pools) { const nx = -tr.TZ[i], nz = tr.TX[i], l = s * (WALL - 2.5), cx = tr.X[i] + nx * l, cz = tr.Z[i] + nz * l, y = tr.Y[i] + 0.05;
      for (const [du, dv] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(cx + (du - 0.5) * 2 * r, y, cz + (dv - 0.5) * 2 * r); uv.push(du, dv); col.push(1, 1, 1, 1); }
      idx.push(v, v + 2, v + 1, v, v + 3, v + 2); v += 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    layer(g, poolTex(), th.night ? 0xffc27a : 0xffb070, th.night ? 0.32 : 0.18, 4, true);
  }
  scene.add(G);
  return G;
}

// relieve de los pianos: costillas transversales (mapa de normales) para que no parezcan pintados en plano
let ribCache = null;
export function kerbRibs() {
  if (ribCache) return ribCache;
  ribCache = canvasTex(16, 128, (x, W, H) => {
    const im = x.createImageData(W, H);
    for (let v = 0; v < H; v++) { const ph = (v % 32) / 32, sl = ph < 0.18 ? 1 : ph < 0.5 ? -0.55 : ph < 0.62 ? 0 : 0; const ny = sl * 0.65; for (let u = 0; u < W; u++) { const i = (v * W + u) * 4; im.data[i] = 128; im.data[i + 1] = 128 + ny * 127; im.data[i + 2] = 255 - Math.abs(ny) * 60; im.data[i + 3] = 255; } }
    x.putImageData(im, 0, 0);
  });
  ribCache.colorSpace = THREE.NoColorSpace; ribCache.repeat.set(1, 5); // una costilla cada 25 cm
  return ribCache;
}
// pintura del piano usada: blanca con suciedad y marcas de goma (multiplica el color de cada franja)
let kerbWearCache = null;
export function kerbWear() {
  if (kerbWearCache) return kerbWearCache;
  kerbWearCache = canvasTex(128, 256, (x, W, H) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const im = x.getImageData(0, 0, W, H); for (let i = 0; i < W * H; i++) { const n = (Math.random() - 0.5) * 22; for (let c = 0; c < 3; c++) im.data[i * 4 + c] = clamp(im.data[i * 4 + c] + n, 0, 255); } x.putImageData(im, 0, 0);
    for (let k = 0; k < 34; k++) { x.fillStyle = `rgba(20,20,24,${0.05 + Math.random() * 0.1})`; const w = 0.6 + Math.random() * 1.6; x.beginPath(); x.ellipse(Math.random() * W, Math.random() * H, w, 30 + Math.random() * 70, 0, 0, 7); x.fill(); } // vetas finas de goma
    for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.08})`; x.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  });
  kerbWearCache.colorSpace = THREE.SRGBColorSpace; kerbWearCache.repeat.set(1, 2);
  return kerbWearCache;
}
// hierba del arcén: textura con franjas de cortacésped paralelas a la pista y algo de relieve
let grassCache = null;
export function vergeGrass() {
  if (grassCache) return grassCache;
  grassCache = canvasTex(128, 128, (x, W, H) => {
    const im = x.createImageData(W, H);
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const band = Math.floor(u / 32) % 2 ? 1.06 : 0.92, n = 0.86 + Math.random() * 0.26, b = clamp(255 * band * n, 0, 255), i = (v * W + u) * 4; im.data[i] = b; im.data[i + 1] = b; im.data[i + 2] = b; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0);
  });
  grassCache.colorSpace = THREE.SRGBColorSpace;
  return grassCache;
}
