// Ambientación realista de los circuitos de karts nuevos (reales y de prueba). Solo aspecto: terreno continuo hasta el horizonte
// (sin vacíos), barreras de plástico en el borde, valla de malla con publicidad, paddock con edificio, torre, carpas, furgonetas y
// aparcamiento, grada con público, focos, banderas, y el entorno propio de cada lugar (puerto, desierto, playa, cañón, viñedos,
// aerogeneradores, bosque, faro en la nieve, cala, isla, campiña). Los datos de cada uno están en kartvenue-data.js.
import * as THREE from 'three';
import { WALL } from './track.js';
import { FXU } from './fantasy.js';
import { VENUES } from './kartvenue-data.js';

const { hash, fbm, sstep, TAU, tex, grassTex, paint, stripes, boxM, place, B, cyl, lumpy, hipRoof, merge, inst, glowMesh, waterNormals, mountains, flush, softTex } = FXU;
const mergeG = (list) => merge(list.map((g) => paint(g, 0xffffff, 0)));
export const isVenue = (id) => !!VENUES[id];

const lam = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
const BRANDS = [['TURBOLUX', '#e8312a', '#ffffff'], ['NITRA OIL', '#ffd23a', '#1a1a1a'], ['KARTEX', '#1f5fd0', '#ffffff'], ['VELOZ', '#101418', '#ffcf2e'], ['GRIPMAX', '#22a845', '#ffffff'], ['RAYO ENERGY', '#ff7a1a', '#101418'], ['APEX', '#ffffff', '#d8202a'], ['PALOMAPP', '#0e1018', '#7ae8ff']];
// atlas de anuncios: una fila por marca
function brandAtlas() {
  return tex(512, 64 * BRANDS.length, (x, W) => {
    BRANDS.forEach(([name, bg, fg], k) => {
      const y = k * 64; x.fillStyle = bg; x.fillRect(0, y, W, 64); x.fillStyle = fg; x.fillRect(0, y + 54, W, 4);
      x.font = 'italic 900 40px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, W / 2, y + 30);
    });
  }, false);
}
// cartel del paddock con el nombre del circuito
function nameSign(name) {
  return tex(512, 96, (x, W, H) => {
    x.fillStyle = '#111418'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8312a'; x.fillRect(0, H - 12, W, 12); x.fillRect(0, 0, 18, H);
    x.fillStyle = '#ffffff'; x.font = 'italic 900 46px Arial, sans-serif'; x.textBaseline = 'middle'; x.fillText(name.toUpperCase(), 36, H / 2 - 4, W - 50);
  }, false);
}
// malla de la valla (alambre en rombos, con transparencia)
function meshTex() {
  const t = tex(64, 64, (x, W, H) => { x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(200,205,210,0.95)'; x.lineWidth = 2; for (let k = -64; k < 128; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 64, 64); x.stroke(); x.beginPath(); x.moveTo(k + 64, 0); x.lineTo(k, 64); x.stroke(); } });
  return t;
}

// partículas que siguen a la cámara (lluvia, nieve, hojas, pétalos, luciérnagas, polvo)
function followCam(G, obj, anim, box, update) {
  const cam = new THREE.Vector3(); let ok = false; obj.onBeforeRender = (r, s, c) => { cam.copy(c.position); ok = true; };
  obj.frustumCulled = false; G.add(obj); anim.push((dt) => { if (ok) { obj.position.set(cam.x, cam.y, cam.z); } update(Math.min(dt, 0.05)); });
}
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }

export function kartVenue(tr, th, scene, q, anim) {
  const VN = VENUES[th.id]; if (!VN) return;
  const S = VN.scene, L = WALL, N = tr.N, mobile = q.density < 1, shadow = !!q.shadows, G = new THREE.Group(); scene.add(G);
  const bins = { plain: [], stone: [], plaster: [], facade: [], roof: [], lit: [] }, glows = [];
  const has = (f) => (S.features || []).includes(f);
  const addEffects = () => {
    const BX = 38, rr = (k, a) => hash(k, a);
    // lluvia: trazos que caen deprisa
    if (S.rain) { const n = mobile ? 900 : 2400, pos = new Float32Array(n * 6); for (let k = 0; k < n; k++) { const x = (rr(k, 1) - 0.5) * 2 * BX, y = rr(k, 2) * 30 - 8, z = (rr(k, 3) - 0.5) * 2 * BX; pos.set([x, y, z, x + 0.15, y + 1.3, z], k * 6); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xa8b8c8, transparent: true, opacity: 0.45, depthWrite: false }));
      followCam(G, m, anim, BX, (dt) => { for (let k = 0; k < n; k++) { let y = pos[k * 6 + 1] - dt * 30; if (y < -8) y += 30; pos[k * 6 + 1] = y; pos[k * 6 + 4] = y + 1.3; } g.attributes.position.needsUpdate = true; }); }
    // nieve, hojas, pétalos y polvo: puntos que caen o vuelan con vaivén
    const flakes = (n, cols, size, vy, wind, add = false, opacity = 0.95) => { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color(); for (let k = 0; k < n; k++) { pos.set([(rr(k, 4) - 0.5) * 2 * BX, rr(k, 5) * 26 - 6, (rr(k, 6) - 0.5) * 2 * BX], k * 3); c.set(cols[k % cols.length]); col.set([c.r, c.g, c.b], k * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTex(), vertexColors: true, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
      let t = 0; followCam(G, m, anim, BX, (dt) => { t += dt; for (let k = 0; k < n; k++) { let x = pos[k * 3] + (wind + Math.sin(t * 1.3 + k) * 0.8) * dt, y = pos[k * 3 + 1] - vy * dt * (0.7 + (k % 5) * 0.1), z = pos[k * 3 + 2] + Math.cos(t * 1.1 + k * 0.7) * 0.6 * dt; if (y < -6) y += 26; if (x > BX) x -= 2 * BX; if (x < -BX) x += 2 * BX; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; } g.attributes.position.needsUpdate = true; }); return m; };
    if (S.snowfall) flakes(mobile ? 700 : 1800, [0xffffff], 0.35, 1.6, 0.6);
    if (S.leaves) flakes(mobile ? 160 : 420, S.leaves, 0.4, 1.1, 1.4);
    if (S.petals) flakes(mobile ? 220 : 520, S.petals, 0.32, 0.9, 1.0);
    if (S.dust) flakes(mobile ? 500 : 1400, [S.dust], 0.22, 0.3, 9, false, 0.7);
    // luciérnagas: puntos de luz cerca del suelo que se encienden y se apagan
    if (S.fireflies) { const ff = flakes(mobile ? 120 : 300, [0xd8ff6a, 0xfff07a], 0.5, -0.05, 0.2, true, 1); let t = 0; anim.push((dt) => { t += dt; ff.material.opacity = 0.55 + 0.45 * Math.sin(t * 3.1); }); }
    // relámpagos: destellos de la luz de la escena cada pocos segundos
    if (S.lightning) { const lights = []; scene.traverse((o) => { if (o.isHemisphereLight || o.isDirectionalLight) lights.push([o, o.intensity]); }); let t = 0, next = 4; anim.push((dt) => { t += dt; const f = t - next; const k = f > 0 && f < 0.5 ? (f < 0.08 || (f > 0.18 && f < 0.26) ? 3.2 : 1) : 1; for (const [o, i0] of lights) o.intensity = i0 * k; if (f > 0.5) next = t + 5 + hash(Math.floor(t), 7) * 8; }); }
    // aurora boreal: cortinas verdes y violetas que se mueven sobre el mar
    if (S.aurora) { const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { t: { value: 0 } },
        vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float t; varying vec2 vU; void main(){ float b = 0.5 + 0.5 * sin(vU.x * 60.0 + t * 0.6 + sin(vU.x * 9.0 + t * 0.35) * 3.0); float c = 0.5 + 0.5 * sin(vU.x * 23.0 - t * 0.4); float a = smoothstep(0.0, 0.25, vU.y) * pow(1.0 - vU.y, 1.6) * (0.25 + 0.75 * b * c); vec3 col = mix(vec3(0.15, 1.0, 0.55), vec3(0.65, 0.3, 1.0), smoothstep(0.35, 1.0, vU.y)); gl_FragColor = vec4(col * a * 0.9, a); }' });
      for (const [r, h, y, a0] of [[900, 300, 320, 0.4], [1100, 380, 380, 0.25]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true, Math.PI * 0.55 + a0, Math.PI * 0.9), mat); m.position.set(cx, y, cz); m.frustumCulled = false; m.renderOrder = -5; G.add(m); }
      anim.push((dt) => { mat.uniforms.t.value += dt; }); }
    // volcán en erupción en otra isla: cráter encendido, coladas de lava y columna de humo
    if (S.volcano) { const a = -Math.PI / 2 + 0.35, vx = cx + Math.cos(a) * 520, vz = cz + Math.sin(a) * 520, H0 = WATER - 6, HV = 230, Rv = 300;
      const g = lumpy(new THREE.ConeGeometry(Rv, HV, 40, 10, true), 0.12, 6); g.translate(0, HV / 2, 0); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), lo = new THREE.Color(0x2a2422), hi = new THREE.Color(0x4a3a34), red = new THREE.Color(0x8a2a12);
      for (let v = 0; v < p.count; v++) { const y = p.getY(v); if (y > HV * 0.93) p.setY(v, HV * 0.93); const t2 = y / HV; c.copy(lo).lerp(hi, fbm(p.getX(v) / 40, p.getZ(v) / 40)).lerp(red, sstep(0.75, 0.93, t2) * 0.6); col.set([c.r, c.g, c.b], v * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const vm = new THREE.Mesh(g, lam()); vm.position.set(vx, H0, vz); vm.frustumCulled = false; G.add(vm);
      const topR = Rv * 0.07, topY = H0 + HV * 0.93; const crater = new THREE.Mesh(new THREE.CircleGeometry(topR * 1.1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff6a1a, fog: false })); crater.position.set(vx, topY + 0.5, vz); G.add(crater);
      glows.push([vx, topY + 8, vz, 120, 0xff5a10, 1.2], [vx, topY + 30, vz, 260, 0xff4a10, 0.35]);
      const lava = []; for (let k = 0; k < 7; k++) { const an = hash(k, 151) * TAU, pts = []; for (let t2 = 0; t2 <= 1.0001; t2 += 0.1) { const r = topR + (Rv * 0.75 - topR) * t2, wob = Math.sin(t2 * 9 + k) * 0.08; pts.push(new THREE.Vector3(vx + Math.cos(an + wob) * r, topY - (HV * 0.93) * t2 * 0.72 + 2, vz + Math.sin(an + wob) * r)); } lava.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 3.5 - k * 0.2, 5)); }
      const lm = new THREE.Mesh(mergeG(lava), new THREE.MeshBasicMaterial({ color: 0xff5a14, fog: false })); lm.frustumCulled = false; G.add(lm);
      const st = softTex(), smoke = []; for (let k = 0; k < (mobile ? 14 : 28); k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: k % 3 ? 0x3a3230 : 0x5a4a44, transparent: true, depthWrite: false, opacity: 0.6 })); m.userData.t = k / 28; G.add(m); smoke.push(m); }
      anim.push((dt) => { for (const m of smoke) { let t2 = (m.userData.t += dt * 0.025); if (t2 > 1) t2 = m.userData.t = 0; m.position.set(vx + t2 * 140 + Math.sin(t2 * 6 + m.id) * 20, topY + 20 + t2 * 420, vz + t2 * 40); m.scale.setScalar(60 + t2 * 260); m.material.opacity = 0.75 * (1 - t2) * Math.min(1, t2 * 8); } crater.material.color.setHSL(0.05, 1, 0.5 + 0.08 * Math.sin(performance.now() / 300)); }); }
    // farolas encendidas detrás de la valla (noche, hora azul)
    if (S.lights) { const lp = []; for (let i = 0; i < N; i += 26) { const s = (i / 26) % 2 ? 1 : -1, [x, z] = side(i, s, L + 2.6); if (roadDist(x, z, null, L + 3) < L + 2 || !land(x, z)) continue; const y = hAt(x, z); lp.push(paint(place(merge([paint(cyl(0.08, 0.12, 5.5, 6).translate(0, 2.75, 0), 0x2a2e34, 0.2), paint(B(0.9, 0.06, 0.06).translate(0.35, 5.4, 0), 0x2a2e34, 0)]), x, y, z, yawAt(i) + (s > 0 ? Math.PI : 0)), 0xffffff, 0)); const [hx, hz] = side(i, s, L + 2.0); bins.lit.push(paint(place(new THREE.SphereGeometry(0.22, 8, 6), hx, y + 5.3, hz), S.lights, 0)); glows.push([hx, y + 5.3, hz, 6, S.lights, 0.9], [hx, y + 2.5, hz, 16, S.lights, 0.14]); }
      if (lp.length) bins.plain.push(merge(lp)); }
  };

  // ---------- pista: distancias, lados y alturas ----------
  const cs = 8, grid = new Map();
  for (let i = 0; i < N; i++) { const k = Math.floor(tr.X[i] / cs) + ',' + Math.floor(tr.Z[i] / cs); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  // distancia a la pista en el mismo nivel (bajo un puente no cuenta la pista de arriba)
  const roadDist = (x, z, y = null, r = 40) => { const a = Math.floor(x / cs), b = Math.floor(z / cs), rr = Math.ceil(r / cs); let best = r; for (let p = -rr; p <= rr; p++) for (let t = -rr; t <= rr; t++) { const l = grid.get((a + p) + ',' + (b + t)); if (l) for (const j of l) { if (y != null && Math.abs(tr.Y[j] - y) > 2.5) continue; const d = Math.hypot(tr.X[j] - x, tr.Z[j] - z); if (d < best) best = d; } } return best; };
  const side = (i, s, l) => [tr.X[i] - tr.TZ[i] * l * s, tr.Z[i] + tr.TX[i] * l * s];
  const yawAt = (i) => Math.atan2(tr.TX[i], tr.TZ[i]);
  const edgeY = (i, s, l) => tr.Y[i] + (tr.bank ? Math.tan(tr.bank[i]) * Math.max(-L, Math.min(L, l * s)) : 0);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ymin = 1e9; for (let i = 0; i < N; i++) { x0 = Math.min(x0, tr.X[i]); x1 = Math.max(x1, tr.X[i]); z0 = Math.min(z0, tr.Z[i]); z1 = Math.max(z1, tr.Z[i]); ymin = Math.min(ymin, tr.Y[i]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, RX = (x1 - x0) / 2, RZ = (z1 - z0) / 2, R = Math.hypot(RX, RZ), FL = ymin - 0.3;

  // agua: al norte en la costa (con o sin acantilado), alrededor en la isla
  const shoreZ = z0 - (has('port') ? 30 : has('beach') ? 48 : 36);
  const seaS = (x, z) => S.relief === 'coast' ? shoreZ - z + 6 * Math.sin(x / 70) : S.relief === 'island' ? (Math.hypot((x - cx) / (RX + 70), (z - cz) / (RZ + 70)) - 1) * 80 : -1e9;
  const WATER = S.cliffs ? -5 : -0.7;
  // ---------- paddock: el tramo junto a la pista con más sitio libre (cerca de la salida si se puede) ----------
  let pad = null;
  if (!S.sketch) {
    let best = -1e9;
    for (let i = 0; i < N; i += 6) for (const s of [-1, 1]) {
      let free = 60;
      for (let k = -24; k <= 24 && free > 0; k += 8) { const j = (i + k + N) % N; for (let d = L + 3; d < L + 3 + free; d += 3) { const [x, z] = side(j, s, d); if (roadDist(x, z, null, d + 2) < d - 1 || seaS(x, z) > -12) { free = Math.min(free, d - L - 4); break; } } }
      const fromStart = Math.min(i, N - i), score = Math.min(free, 46) - fromStart * 0.04;
      if (free >= 24 && score > best) { best = score; pad = { i, s, depth: Math.min(free, 52) }; }
    }
  }
  // marco local del paddock: u a lo largo de la pista, v hacia fuera
  const P = pad && (() => { const i = pad.i, s = pad.s, [ox, oz] = side(i, s, L + 2.5), ux = tr.TX[i], uz = tr.TZ[i], vx = -tr.TZ[i] * s, vz = tr.TX[i] * s; return { ...pad, at: (u, v) => [ox + ux * u + vx * v, oz + uz * u + vz * v], yaw: yawAt(i), y: tr.Y[i], in: (x, z, m = 0) => { const dx = x - ox, dz = z - oz, u = dx * ux + dz * uz, v = dx * vx + dz * vz; return u > -42 - m && u < 42 + m && v > -2 - m && v < pad.depth + m; } }; })();

  // ---------- terreno: liso junto a la pista y el paddock; el relieve de cada lugar más allá; continuo hasta el horizonte ----------
  const HALF = 760, step = mobile ? 12 : 7, n = Math.ceil((2 * HALF) / step) + 1, gx0 = cx - HALF, gz0 = cz - HALF, id = (a, b) => b * n + a;
  const H = new Float32Array(n * n).fill(1e9), fixed = new Uint8Array(n * n), D = new Float32Array(n * n).fill(1e9);
  const mark = (x, z, y) => { const a = Math.round((x - gx0) / step), b = Math.round((z - gz0) / step); if (a < 0 || b < 0 || a >= n || b >= n) return; const k = id(a, b); fixed[k] = 1; D[k] = 0; if (y < H[k]) H[k] = y; };
  for (let i = 0; i < N; i++) for (let l = -L - 2; l <= L + 2; l += step * 0.5) { const s = l < 0 ? -1 : 1; mark(tr.X[i] - tr.TZ[i] * l, tr.Z[i] + tr.TX[i] * l, edgeY(i, s, Math.abs(l)) - 0.22 - (tr.bank ? Math.abs(Math.tan(tr.bank[i])) * 1.5 : 0)); }
  const relax = (a, b, dd) => { if (D[b] + dd < D[a]) { D[a] = D[b] + dd; if (!fixed[a]) H[a] = H[b]; } };
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = id(c, r); if (c) relax(k, k - 1, step); if (r) { relax(k, k - n, step); if (c) relax(k, k - n - 1, step * 1.414); if (c < n - 1) relax(k, k - n + 1, step * 1.414); } }
  for (let r = n - 1; r >= 0; r--) for (let c = n - 1; c >= 0; c--) { const k = id(c, r); if (c < n - 1) relax(k, k + 1, step); if (r < n - 1) { relax(k, k + n, step); if (c < n - 1) relax(k, k + n + 1, step * 1.414); if (c) relax(k, k + n - 1, step * 1.414); } }
  const DAt = (x, z) => { const a = Math.round((x - gx0) / step), b = Math.round((z - gz0) / step); return a < 0 || b < 0 || a >= n || b >= n ? 1e9 : D[id(a, b)]; };
  const target = (x, z, d) => {
    const dc = Math.hypot(x - cx, z - cz), w = seaS(x, z);
    if (w > 0) return (S.cliffs ? -9 : -1.6) - Math.min(w, 60) * 0.12;
    let h = FL + (S.hills || 6) * (fbm(x / 130 + 5, z / 130) - 0.35) * sstep(35, 170, d);
    if (S.relief === 'mesas') h += 34 * sstep(0.5, 0.56, fbm(x / 170 + 3, z / 170)) * sstep(80, 140, d);
    if (S.relief === 'canyon') h += sstep(48, 85, d) * (34 + 26 * fbm(x / 60, z / 60));
    if (S.relief === 'coast') h += sstep(-60, -260, w) * (S.cliffs ? 26 : 18) * (0.6 + fbm(x / 90, z / 90)) + (S.cliffs ? 6 * sstep(-40, -4, w) : -sstep(-18, 0, w) * 0.9);
    if (S.relief === 'island') h -= sstep(-30, 0, w) * 1.2;
    if (S.relief !== 'island') h += sstep(380, 700, dc) * (40 + 70 * fbm(x / 160, z / 160));
    if (P && P.in(x, z, 6)) h = FL + 0.02;
    return h;
  };
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = id(c, r); if (fixed[k]) continue; const x = gx0 + c * step, z = gz0 + r * step, t = target(x, z, D[k]); H[k] = P && P.in(x, z, 2) ? FL + 0.02 : H[k] + (t - H[k]) * (t < WATER ? sstep(1, 8, D[k]) : sstep(3, 45, D[k])); }
  for (let t = 0; t < (mobile ? 2 : 3); t++) for (let r = 1; r < n - 1; r++) for (let c = 1; c < n - 1; c++) { const k = id(c, r); if (!fixed[k] && !(S.cliffs && seaS(gx0 + c * step, gz0 + r * step) > -8)) H[k] = (H[k] * 2 + H[k - 1] + H[k + 1] + H[k - n] + H[k + n]) / 6; }
  const hAt = (x, z) => { const fx = Math.min(n - 1.001, Math.max(0, (x - gx0) / step)), fz = Math.min(n - 1.001, Math.max(0, (z - gz0) / step)), a = Math.floor(fx), b = Math.floor(fz), u = fx - a, v = fz - b, k = id(a, b); return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v; };
  const slopeAt = (x, z) => Math.hypot(hAt(x + 4, z) - hAt(x - 4, z), hAt(x, z + 4) - hAt(x, z - 4)) / 8;
  {
    const [g1, g2, dry, rock] = S.cols.map((h) => new THREE.Color(h)), sand = new THREE.Color(S.sand ?? (S.relief === 'island' || has('beach') ? 0xf0e0b0 : 0xd8c8a0)), snow = new THREE.Color(0xf2f5f8), c = new THREE.Color();
    const crops = [0xd8c070, 0x8fbf4a, 0x8a6a48, 0xb8d070, 0x6f9a3a].map((h) => new THREE.Color(h));
    const pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), col = new Float32Array(n * n * 3), idx = new Uint32Array((n - 1) * (n - 1) * 6);
    for (let r = 0; r < n; r++) for (let q2 = 0; q2 < n; q2++) {
      const k = id(q2, r), x = gx0 + q2 * step, z = gz0 + r * step, y = H[k], sl = slopeAt(x, z), d = D[k];
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / 8; uv[k * 2 + 1] = z / 8;
      c.copy(g1).lerp(g2, sstep(0.35, 0.7, fbm(x / 35, z / 35))).lerp(dry, sstep(0.55, 0.85, fbm(x / 80 + 9, z / 80)) * 0.6);
      if ((S.relief === 'mesas' || S.relief === 'canyon') && y > FL + 4) { const band = Math.floor((y - FL) / 3.2) % 3; c.copy(rock).multiplyScalar(band === 0 ? 1 : band === 1 ? 1.18 : 0.88); }
      c.lerp(rock, sstep(0.55, 1.1, sl));
      if (S.snow && fbm(x / 22 + 4, z / 22) > 0.42 && d > 10) c.lerp(snow, 0.85);
      if (y < WATER + 1.6 && seaS(x, z) > (S.relief === 'island' ? -14 : -40)) c.lerp(sand, 0.9);
      if (S.snowAll && sl < 0.9) c.copy(snow).multiplyScalar(0.94 + 0.08 * fbm(x / 9, z / 9)).lerp(rock, sstep(0.5, 0.9, sl));
      if (d < 14 && y > WATER + 1 && !S.snowAll) c.copy(g1).multiplyScalar(1 + (Math.floor(d / 3) % 2 ? 0.04 : -0.04)); // césped cortado junto a la pista
      c.multiplyScalar(0.9 + 0.2 * fbm(x / 11 + 4, z / 11));
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    let t = 0; for (let r = 0; r < n - 1; r++) for (let q2 = 0; q2 < n - 1; q2++) { const k = id(q2, r); idx[t++] = k; idx[t++] = k + n; idx[t++] = k + 1; idx[t++] = k + 1; idx[t++] = k + n; idx[t++] = k + n + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: grassTex('#9a9a94', ['#8a8a84', '#aaaaa2', '#7e7e76']), vertexColors: true })); m.frustumCulled = false; m.receiveShadow = shadow; G.add(m);
  }
  if (S.relief === 'coast' || S.relief === 'island') {
    const size = 3600, g = new THREE.PlaneGeometry(size, size, 60, 60).rotateX(-Math.PI / 2).translate(cx, WATER, cz), p = g.attributes.position, col = new Float32Array(p.count * 3), sh = new THREE.Color(S.water ? S.water[0] : S.relief === 'island' || th.id === 'cala' ? 0x3fd0d0 : 0x4a9aa8), dp = new THREE.Color(S.water ? S.water[1] : th.dusk ? 0x24407a : S.snow ? 0x2a4a62 : 0x1f5f9a), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const dd = WATER - hAt(p.getX(i), p.getZ(i)); c.copy(sh).lerp(dp, sstep(0.5, 9, dd)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const nm = waterNormals(); nm.repeat.set(size / 24, size / 24);
    const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ vertexColors: true, specular: th.dusk ? 0xffa868 : 0xbfd8e8, shininess: 70, normalMap: nm, normalScale: new THREE.Vector2(0.6, 0.6), transparent: true, opacity: 0.95 }));
    m.frustumCulled = false; m.renderOrder = 1; m.onBeforeRender = () => { const t = performance.now() / 1000; nm.offset.set(t * 0.008, t * 0.005); }; G.add(m);
  }
  const land = (x, z, m = 0.4) => hAt(x, z) > WATER + m;
  // campos de cultivo: parcelas sobre el terreno, con surcos y bordes nítidos (trigo, verde, labrado, colza, pasto)
  if (has('fields')) {
    const rows = tex(64, 64, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); for (let k = 0; k < W; k += 8) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(k, 0, 3, H); } });
    const crops = (S.crops || [0xd8c070, 0x8fbf4a, 0x8a6a48, 0xe6d04a, 0x6f9a3a, 0xb89a5a]).map((h) => new THREE.Color(h)), a = 0.45, ca = Math.cos(a), sa = Math.sin(a), FU = 46, FV = 34, pos = [], uv = [], col = [];
    const W = (u, v) => [u * ca - v * sa, u * sa + v * ca];
    const uC = cx * ca + cz * sa, vC = -cx * sa + cz * ca;
    for (let fu = Math.floor((uC - 340) / FU); fu <= Math.ceil((uC + 340) / FU); fu++) for (let fv = Math.floor((vC - 340) / FV); fv <= Math.ceil((vC + 340) / FV); fv++) {
      const corners = [[fu * FU + 1.2, fv * FV + 1.2], [fu * FU + FU - 1.2, fv * FV + 1.2], [fu * FU + FU - 1.2, fv * FV + FV - 1.2], [fu * FU + 1.2, fv * FV + FV - 1.2]].map(([u, v]) => W(u, v));
      if (corners.some(([x, z]) => DAt(x, z) < 34 || !land(x, z, 0.6) || slopeAt(x, z) > 0.35 || (P && P.in(x, z, 8)))) continue;
      if (corners.some(([x, z]) => Math.hypot(x - cx, z - cz) > R + 330)) continue;
      const c = crops[Math.floor(hash(fu, fv) * crops.length)], k = 5, dir = hash(fv, fu) < 0.5;
      const pt = (p, q2) => { const u = fu * FU + 1.2 + (FU - 2.4) * p, v = fv * FV + 1.2 + (FV - 2.4) * q2, [x, z] = W(u, v); return [x, hAt(x, z) + 0.12, z, (dir ? u : v) / 4, (dir ? v : u) / 4]; };
      for (let p = 0; p < k; p++) for (let q2 = 0; q2 < k; q2++) { const A = pt(p / k, q2 / k), Bq = pt((p + 1) / k, q2 / k), Cq = pt((p + 1) / k, (q2 + 1) / k), Dq = pt(p / k, (q2 + 1) / k); for (const v of [A, Cq, Bq, A, Dq, Cq]) { pos.push(v[0], v[1], v[2]); uv.push(v[3], v[4]); col.push(c.r, c.g, c.b); } }
    }
    if (pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: rows, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 })); m.frustumCulled = false; m.receiveShadow = shadow; G.add(m); }
  }
  const freeAt = (x, z, minD) => DAt(x, z) >= minD && (minD > 30 || roadDist(x, z, null, minD + 2) >= minD) && !(P && P.in(x, z, 4)) && land(x, z);

  // ---------- borde: barreras de plástico, valla de malla con publicidad ----------
  {
    const blk = merge([paint(boxM(1.2, 0.62, 0.48, 1.2, 0.62).translate(0, 0.31, 0), 0xffffff, 0.3), paint(B(1.1, 0.06, 0.4).translate(0, 0.64, 0), 0xffffff, 0.1)]);
    const spots = [], posts = [], panels = [], boards = [], fy = (i) => tr.Y[i];
    for (const s of [-1, 1]) {
      let prev = null, run = 0;
      for (let i = 0; i < N; i += 1) {
        { const [x, z] = side(i, s, L + 0.25); if (roadDist(x, z, tr.Y[i], 10) > L - 0.4) spots.push([x, z, edgeY(i, s, L) - 0.04, (i + (s > 0 ? 1 : 0)) % 2, yawAt(i) + Math.PI / 2]); }
        if (i % 3 !== 0) continue;
        const [x, z] = side(i, s, L + 1.4), ok = roadDist(x, z, tr.Y[i], 12) > L + 0.6 && land(x, z, -0.5), y = edgeY(i, s, L + 1.4);
        if (ok) { posts.push([x, z, y - 0.1, 0]); if (prev && Math.hypot(prev[0] - x, prev[1] - z) < 4.2) { panels.push([prev, [x, z, y]]); if ((i < 70 || N - i < 20 || (P && Math.abs(i - P.i) < 40 && s === P.s)) && run % 2 === 0) boards.push([prev, [x, z, y], s]); run++; } prev = [x, z, y]; } else prev = null;
      }
    }
    inst(G, blk, spots, () => [1, 1], null, lam(), shadow, (r) => S.barrier[r]);
    inst(G, merge([paint(cyl(0.05, 0.05, 2.1, 5).translate(0, 1.05, 0), 0x8a9096, 0)]), posts, () => [1, 1], 0xffffff, lam());
    const quad = (a, b, y0, y1, out, uvs) => { out.push(a[0], a[2] + y0, a[1], b[0], b[2] + y0, b[1], b[0], b[2] + y1, b[1], a[0], a[2] + y0, a[1], b[0], b[2] + y1, b[1], a[0], a[2] + y1, a[1]); if (uvs) uvs.push(...uvs.q); };
    { const pos = [], uv = []; for (const [a, b] of panels) { pos.push(a[0], a[2] + 0.1, a[1], b[0], b[2] + 0.1, b[1], b[0], b[2] + 2, b[1], a[0], a[2] + 0.1, a[1], b[0], b[2] + 2, b[1], a[0], a[2] + 2, a[1]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9; uv.push(0, 0, l, 0, l, 2.1, 0, 0, l, 2.1, 0, 2.1); }
      if (pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const mt = meshTex(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: mt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; G.add(m); } }
    if (boards.length) {
      const pos = [], uv = [], K = BRANDS.length;
      boards.forEach(([a, b, s], k) => { const ox = (b[1] - a[1]) * 0.0 , nx = -(b[1] - a[1]), nz = b[0] - a[0], nl = Math.hypot(nx, nz) || 1, off = 0.08 * s; const A = [a[0] - nx / nl * off, a[1] - nz / nl * off, a[2]], Bp = [b[0] - nx / nl * off, b[1] - nz / nl * off, b[2]]; void ox;
        pos.push(A[0], A[2] + 0.15, A[1], Bp[0], Bp[2] + 0.15, Bp[1], Bp[0], Bp[2] + 1.05, Bp[1], A[0], A[2] + 0.15, A[1], Bp[0], Bp[2] + 1.05, Bp[1], A[0], A[2] + 1.05, A[1]);
        const row = Math.floor(hash(k, 3) * K), v0 = 1 - (row + 1) / K, v1 = 1 - row / K, u0 = s > 0 ? 1 : 0, u1 = 1 - u0; uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); }); // el texto se lee desde la pista en los dos lados
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: brandAtlas(), side: THREE.DoubleSide })); m.frustumCulled = false; G.add(m);
    }
  }

  // ---------- paddock: asfalto, edificio con el nombre, torre de control, carpas, furgonetas, aparcamiento, banderas ----------
  if (P) {
    const Y = FL + 0.04, at = P.at, yaw = P.yaw + Math.PI / 2 + (P.s > 0 ? 0 : Math.PI), dep = P.depth; // eje x local a lo largo de la pista, +z mirando a la pista
    const slab = (u0, u1, v0, v1, hex) => { const [ax, az] = at(u0, v0), [bx, bz] = at(u1, v0), [cx2, cz2] = at(u1, v1), [dx, dz] = at(u0, v1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([ax, Y, az, cx2, Y, cz2, bx, Y, bz, ax, Y, az, dx, Y, dz, cx2, Y, cz2], 3)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) g.setAttribute('position', new THREE.Float32BufferAttribute([ax, Y, az, bx, Y, bz, cx2, Y, cz2, ax, Y, az, cx2, Y, cz2, dx, Y, dz], 3)); g.computeVertexNormals(); bins.plain.push(paint(g, hex, 0)); };
    const put = (g, u, v, hex, ao = 0.3, bin = 'plain', rot = 0) => { const [x, z] = at(u, v); bins[bin].push(paint(place(g, x, Y, z, yaw + rot), hex, ao)); };
    slab(-40, 40, 0.5, Math.min(dep, 20), 0x55585e);
    // edificio principal de dos plantas con franja acristalada y cartel con el nombre
    const bu = -14, bv = Math.min(dep - 7, 24);
    put(boxM(30, 7, 10, 3.2, 3.5).translate(0, 3.5, 0), bu, bv, 0xeeeae2, 0.25, 'facade');
    put(B(30.4, 1.2, 10.4).translate(0, 3.6, 0), bu, bv, 0x2f3a48, 0);
    put(B(31, 0.4, 11.5).translate(0, 7.2, 0), bu, bv, 0x9aa0a8, 0);
    if (S.neon) { const [x, z] = at(bu, bv); bins.lit.push(paint(place(B(31.2, 0.18, 0.18).translate(0, 7.45, 5.8), x, Y, z, yaw), 0xff2fb9, 0), paint(place(B(31.2, 0.18, 0.18).translate(0, 4.25, 5.25), x, Y, z, yaw), 0x19e3ff, 0)); glows.push([x, Y + 7.5, z, 26, 0xff2fb9, 0.35]); }
    put(B(28, 0.25, 3).translate(0, 3.1, 6.2), bu, bv, 0xd0d4d8, 0);
    { const sg = new THREE.PlaneGeometry(16, 3).translate(0, 9.2, 5.3); const [x, z] = at(bu, bv); const m = new THREE.Mesh(place(sg, x, Y, z, yaw), new THREE.MeshBasicMaterial({ map: nameSign(th.name.replace(/\s*\(test\)/i, '')) })); G.add(m); put(B(16.4, 3.3, 0.3).translate(0, 9.2, 5.05), bu, bv, 0x1a1d22, 0); }
    // torre de control
    put(boxM(5, 9, 5, 2.5, 3).translate(0, 4.5, 0), 12, bv - 2, 0xe8e4dc, 0.3, 'facade');
    put(B(6, 2.6, 6).translate(0, 10.3, 0), 12, bv - 2, 0x3a5068, 0); put(B(6.6, 0.4, 6.6).translate(0, 11.8, 0), 12, bv - 2, 0x8a9098, 0);
    // carpas de equipo
    const tcol = [0xd8312a, 0x1f5fd0, 0xffcf2e, 0x22a845, 0xf4f4f4, 0x101418];
    for (let k = 0; k < 6; k++) { const u = -36 + k * 9; if (u > -2 && u < 22) continue; const v = 8; put(new THREE.ConeGeometry(3.6, 1.4, 4, 1).rotateY(Math.PI / 4).translate(0, 3.4, 0), u, v, tcol[k % tcol.length], 0.15); for (const [a, b] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) put(cyl(0.05, 0.05, 2.7, 4).translate(a, 1.35, b), u, v, 0xdddddd, 0); put(B(2.4, 0.8, 1).translate(0, 0.4, 0.5), u, v, 0xf4f4f4, 0.2); }
    // furgonetas y remolques del paddock
    const van = (u, v, hex) => { put(boxM(5.6, 2.4, 2.1, 5.6, 2.4).translate(0, 1.5, 0), u, v, hex, 0.3); put(B(1.4, 1.5, 2).translate(3.4, 1.05, 0), u, v, hex, 0.25); put(B(0.1, 0.8, 1.8).translate(4.12, 1.4, 0), u, v, 0x2a3a4a, 0); for (const w of [-1.9, 1.9]) for (const sd of [-1, 1]) put(cyl(0.38, 0.38, 0.25, 10).rotateX(Math.PI / 2).translate(w, 0.38, sd * 1.0), u, v, 0x1a1a1a, 0); };
    [[-34, 14, 0xf4f4f4], [-26, 14, 0x1f5fd0], [-18, 14, 0xd8312a], [26, 14, 0xf4f4f4], [33, 14, 0x303438]].forEach(([u, v, h]) => { if (v < dep - 2) van(u, v, h); });
    // aparcamiento con coches
    if (dep > 34) {
      slab(-40, 40, 21, dep - 1, 0x4a4d52); const cars = [], ccol = [0xd8d8dc, 0x202226, 0x8a1a1a, 0x1f3f7a, 0x9a9ea4, 0xf4f4f4, 0x3a6a3a, 0xc8a050];
      for (let u = -38; u < 38; u += 3.2) for (const v of [24, 30, 36, 42]) { if (v > dep - 3 || (u > -30 && u < 2 && v < bv + 6)) continue; if (hash(u, v) < 0.25) continue; const [x, z] = at(u, v); cars.push([x, z, Y, hash(u * 3, v), yaw + (v % 12 === 0 ? 0 : Math.PI) + Math.PI / 2]); }
      const carG = merge([paint(boxM(4.2, 0.8, 1.8, 4.2, 0.8).translate(0, 0.62, 0), 0xffffff, 0.3), paint(B(2.3, 0.62, 1.6).translate(-0.2, 1.3, 0), 0x9ab8d0, 0), paint(cyl(0.33, 0.33, 1.85, 8).rotateX(Math.PI / 2).translate(1.3, 0.33, 0), 0x151515, 0), paint(cyl(0.33, 0.33, 1.85, 8).rotateX(Math.PI / 2).translate(-1.3, 0.33, 0), 0x151515, 0)]);
      inst(G, carG, cars, () => [1, 1], null, lam(), shadow, (r) => ccol[Math.floor(r * ccol.length)]);
      // líneas de aparcamiento
      for (let u = -38; u < 38; u += 3.2) for (const v of [24, 36]) if (v < dep - 3) { const [x, z] = at(u + 1.6, v); bins.plain.push(paint(place(B(0.12, 0.02, 5).translate(0, 0.02, 0), x, Y, z, yaw), 0xf4f4f4, 0)); }
    }
    // mástiles con banderas que ondean
    const flags = [], fcols = [[0xd8312a, 0xffffff], [0x1f5fd0, 0xffcf2e], [0x101418, 0xffffff], [0x22a845, 0xffffff], [0xffcf2e, 0xd8312a], [0xffffff, 0x1f5fd0]];
    for (let k = 0; k < 6; k++) { const u = -25 + k * 10, [x, z] = at(u, 2.2); bins.plain.push(paint(place(cyl(0.07, 0.09, 9, 6).translate(0, 4.5, 0), x, Y, z), 0xdcdcdc, 0.2)); const g = new THREE.PlaneGeometry(2.6, 1.5, 10, 1); const c = fcols[k]; const cc = new Float32Array(g.attributes.position.count * 3), A = new THREE.Color(c[0]), Bc = new THREE.Color(c[1]); for (let v = 0; v < g.attributes.position.count; v++) { const yy = g.attributes.position.getY(v); const col = yy > 0.1 ? A : Bc; cc[v * 3] = col.r; cc[v * 3 + 1] = col.g; cc[v * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.translate(1.3, 0, 0); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(x, Y + 8.1, z); m.rotation.y = yaw + 0.6; m.frustumCulled = false; G.add(m); flags.push(m); }
    let ft = 0; anim.push((dt) => { ft += dt; for (let k = 0; k < flags.length; k++) { const p = flags[k].geometry.attributes.position; for (let v = 0; v < p.count; v++) { const x = p.getX(v); p.setZ(v, Math.sin(ft * 6 + x * 2.2 + k) * 0.12 * x); } p.needsUpdate = true; } });
    // grada con público frente a la recta del paddock (al otro lado, si hay sitio)
    { const i0 = P.i, s2 = -P.s; let ok = true; for (let k = -15; k <= 15; k += 5) for (let d = L + 3; d < L + 13; d += 3) { const [x, z] = side((i0 + k + N) % N, s2, d); if (roadDist(x, z, null, d + 2) < d - 1 || !land(x, z)) ok = false; }
      const [gx, gz] = side(i0, s2, L + 3), u0x = tr.TX[i0], u0z = tr.TZ[i0], vx = -tr.TZ[i0] * s2, vz = tr.TX[i0] * s2, gy = FL, gyaw = P.yaw + Math.PI / 2 + (s2 > 0 ? 0 : Math.PI), people = [];
      if (ok) { for (let r = 0; r < 5; r++) { const v = 1.5 + r * 1.4, h = 0.6 + r * 0.75; bins.plain.push(paint(place(B(30, h, 1.4).translate(0, h / 2, 0), gx + vx * v, gy, gz + vz * v, gyaw), r % 2 ? 0xd8dadc : 0xe8eaec, 0.3)); for (let u = -14; u < 14.5; u += 0.9) if (hash(u, r) > 0.22) people.push([gx + vx * v + u0x * u, gz + vz * v + u0z * u, gy + h, hash(u * 7, r)]); }
        bins.plain.push(paint(place(B(31, 0.3, 9).translate(0, 7.4, 0), gx + vx * 4.2, gy, gz + vz * 4.2, gyaw), 0x2f3a48, 0)); for (const u of [-15, -5, 5, 15]) bins.plain.push(paint(place(cyl(0.12, 0.12, 7.4, 6).translate(0, 3.7, 0), gx + vx * 8.2 + u0x * u, gy, gz + vz * 8.2 + u0z * u), 0x8a9098, 0));
        const body = merge([paint(B(0.5, 0.55, 0.4).translate(0, 0.28, 0), 0xffffff, 0.2), paint(new THREE.SphereGeometry(0.2, 7, 5).translate(0, 0.75, 0), 0xf1c9a5, 0.1)]);
        const crowd = inst(G, body, people.map((p) => [...p, gyaw + Math.PI]), () => [1, 1], null, lam(), false, (r) => [0xd8312a, 0x1f5fd0, 0xffcf2e, 0x22a845, 0xf4f4f4, 0x303438, 0xff7a1a][Math.floor(r * 7)]);
        if (crowd && !mobile) { const base = [], d = new THREE.Object3D(), M = new THREE.Matrix4(); for (let k = 0; k < crowd.count; k++) { crowd.getMatrixAt(k, M); base.push(new THREE.Vector3().setFromMatrixPosition(M)); } let t = 0; anim.push((dt) => { t += dt; if (Math.floor(t * 12) === Math.floor((t - dt) * 12)) return; for (let k = 0; k < base.length; k++) { d.position.copy(base[k]); d.position.y += Math.max(0, Math.sin(t * 5 + k * 0.7)) * (k % 4 === 0 ? 0.18 : 0); d.rotation.set(0, gyaw + Math.PI, 0); d.updateMatrix(); crowd.setMatrixAt(k, d.matrix); } crowd.instanceMatrix.needsUpdate = true; }); } } }
  }
  // público de pie detrás de la valla en la zona de salida (también en los circuitos con boceto)
  {
    const ppl = [];
    for (const s of [-1, 1]) for (let i = 0; i < 90; i += 2) { const k = (i - 30 + N) % N; for (let r = 0; r < 2; r++) { const [x, z] = side(k, s, L + 2.6 + r * 0.8 + hash(k, r) * 0.4); if (roadDist(x, z, null, L + 3) < L + 2 || !land(x, z) || (P && P.in(x, z)) || hash(k * 3, s + r) < 0.55) continue; ppl.push([x, z, hAt(x, z), hash(k, s * 5 + r), yawAt(k) + (s > 0 ? -Math.PI / 2 : Math.PI / 2)]); } }
    const body = merge([paint(B(0.5, 1.0, 0.35).translate(0, 0.5, 0), 0xffffff, 0.2), paint(new THREE.SphereGeometry(0.2, 7, 5).translate(0, 1.3, 0), 0xf1c9a5, 0.1)]);
    inst(G, body, ppl, () => [1, 1], null, lam(), false, (r) => [0xd8312a, 0x1f5fd0, 0xffcf2e, 0x22a845, 0xf4f4f4, 0x303438, 0xff7a1a][Math.floor(r * 7)]);
  }
  // torres de focos alrededor
  for (let k = 0; k < 6; k++) { const i = Math.floor((k + 0.3) * N / 6), s = k % 2 ? 1 : -1, [x, z] = side(i, s, L + 4); if (roadDist(x, z, null, L + 6) < L + 3 || !land(x, z)) continue; const y = hAt(x, z); if (th.night || S.lights) { glows.push([x, y + 16.4, z, 14, 0xfff4e0, 0.9]); glows.push([x, y + 16.4, z, 40, 0xfff0d0, 0.12]); } bins.plain.push(paint(place(merge([paint(cyl(0.22, 0.34, 16, 8).translate(0, 8, 0), 0x9aa0a6, 0.3), paint(B(3, 1.6, 0.5).translate(0, 16.4, 0), 0x3a3e44, 0), paint(B(2.8, 1.4, 0.1).translate(0, 16.4, -0.3), 0xf4f0e0, 0)]), x, y, z, yawAt(i) + (s > 0 ? -Math.PI / 2 : Math.PI / 2)), 0xffffff, 0)); }

  // ---------- vegetación ----------
  const TREE = {
    pine: [merge([paint(cyl(0.22, 0.32, 3, 6).translate(0, 1.5, 0), 0x6b4a2e, 0.2)]), merge([paint(new THREE.ConeGeometry(2.6, 4.6, 8).translate(0, 4.3, 0), 0xffffff, 0.45), paint(new THREE.ConeGeometry(2, 3.8, 8).translate(0, 6.4, 0), 0xffffff, 0.35), paint(new THREE.ConeGeometry(1.3, 3, 8).translate(0, 8.4, 0), 0xffffff, 0.25)]), [0x2f5f34, 0x3a6b3a, 0x28553a, 0x356a40]],
    broad: [merge([paint(cyl(0.3, 0.45, 3.6, 6).translate(0, 1.8, 0), 0x6b4a2e, 0.2)]), merge([paint(lumpy(new THREE.IcosahedronGeometry(2.8, 1), 0.22, 2).translate(0, 5.6, 0), 0xffffff, 0.45), paint(lumpy(new THREE.IcosahedronGeometry(2, 1), 0.22, 5).translate(1.3, 6.6, 0.6), 0xffffff, 0.35)]), [0x4f8a3a, 0x5f9a44, 0x3f7a34, 0x6a9a4a]],
    birch: [merge([paint(cyl(0.16, 0.22, 7, 6).translate(0, 3.5, 0), 0xecebe4, 0.15)]), merge([paint(lumpy(new THREE.IcosahedronGeometry(1.7, 1), 0.25, 3).scale(1, 1.7, 1).translate(0, 7.2, 0), 0xffffff, 0.4)]), [0x8ab85a, 0x7aa84a, 0x9ac466, 0xb8c85a]],
    cypress: [merge([paint(cyl(0.15, 0.2, 1.2, 5).translate(0, 0.6, 0), 0x6b4a2e, 0.2)]), merge([paint(lumpy(new THREE.IcosahedronGeometry(1.2, 1), 0.2, 7).scale(1, 3.6, 1).translate(0, 4.8, 0), 0xffffff, 0.4)]), [0x2c4f2a, 0x34592f, 0x284a2a]],
    poplar: [merge([paint(cyl(0.18, 0.24, 2, 5).translate(0, 1, 0), 0x6b5a3e, 0.2)]), merge([paint(lumpy(new THREE.IcosahedronGeometry(1.6, 1), 0.2, 9).scale(1, 3, 1).translate(0, 6.4, 0), 0xffffff, 0.4)]), [0x6f9a3a, 0x7fa848, 0x5f8a34]],
    umbrella: [merge([paint(cyl(0.2, 0.32, 6.5, 6).translate(0, 3.2, 0), 0x7a5a3a, 0.2)]), merge([paint(lumpy(new THREE.IcosahedronGeometry(3.4, 1), 0.2, 4).scale(1, 0.36, 1).translate(0, 7.2, 0), 0xffffff, 0.4)]), [0x3f6a34, 0x4a7a3a, 0x36602e]],
    scrub: [null, merge([paint(lumpy(new THREE.IcosahedronGeometry(1, 1), 0.3, 2).scale(1, 0.6, 1).translate(0, 0.35, 0), 0xffffff, 0.45)]), [0x7a8a4a, 0x8a8a5a, 0x6a7a42, 0x5f6f3f]],
    cactus: [null, merge([paint(cyl(0.42, 0.48, 6, 8).translate(0, 3, 0), 0xffffff, 0.3), paint(cyl(0.3, 0.3, 1.6, 7).rotateZ(Math.PI / 2).translate(0.9, 2.6, 0), 0xffffff, 0.3), paint(cyl(0.3, 0.3, 2.4, 7).translate(1.6, 3.6, 0), 0xffffff, 0.3), paint(cyl(0.28, 0.28, 1.2, 7).rotateZ(Math.PI / 2).translate(-0.8, 3.4, 0), 0xffffff, 0.3), paint(cyl(0.28, 0.28, 1.8, 7).translate(-1.35, 4.1, 0), 0xffffff, 0.3)]), [0x4f8a4a, 0x5a9050, 0x447a40]],
    palm: (() => { const trunk = []; for (let k = 0; k < 7; k++) trunk.push(paint(place(cyl(0.2 - k * 0.012, 0.24 - k * 0.012, 1.25, 7), Math.sin(k / 7 * 1.2) * 0.9, 0.62 + k * 1.2, 0), k % 2 ? 0x8a6a48 : 0x7a5c3d, 0.2));
      const frond = (a) => { const g = new THREE.BufferGeometry(), pts = [], len = 3.6; for (let t = 0; t < 6; t++) { const u0 = t / 6, u1 = (t + 1) / 6, w0 = Math.sin(Math.PI * u0) * 0.55 + 0.05, w1 = Math.sin(Math.PI * u1) * 0.55 + 0.05, y0 = -u0 * u0 * 1.6, y1 = -u1 * u1 * 1.6; pts.push(u0 * len, y0, -w0, u1 * len, y1, -w1, u0 * len, y0 + 0.15, 0, u0 * len, y0 + 0.15, 0, u1 * len, y1, -w1, u1 * len, y1 + 0.15, 0, u0 * len, y0, w0, u0 * len, y0 + 0.15, 0, u1 * len, y1, w1, u1 * len, y1, w1, u0 * len, y0 + 0.15, 0, u1 * len, y1 + 0.15, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return paint(place(g, 0.9, 8.9, 0, a), 0xffffff, 0.5); };
      const leaves = []; for (let k = 0; k < 8; k++) leaves.push(frond((k / 8) * TAU + 0.2)); return [merge(trunk), merge(leaves), [0x3f8a3a, 0x4a9a40, 0x357a34]]; })(),
  };
  const treeMin = S.sketch ? 110 : S.denseForest ? L + 4 : L + 7;
  for (const [type, count0] of S.trees || []) {
    const [trunk, crown, tints] = TREE[type], count = Math.round(count0 * (mobile ? 0.5 : 1) * (S.sketch ? 0.8 : 1)), spots = [];
    const clustered = !['palm', 'cactus', 'scrub', 'umbrella'].includes(type);
    for (let k = 0, tries = 0; spots.length < count && tries < count * 12; k++, tries++) {
      const a = hash(k, type.length * 7 + 1) * TAU, rr = (S.sketch ? R + 90 : S.denseForest ? 20 : 30) + Math.sqrt(hash(k, type.length * 7 + 2)) * (R + (S.denseForest ? 150 : 420)), x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
      if (DAt(x, z) < treeMin || !freeAt(x, z, treeMin) || slopeAt(x, z) > 0.9) continue;
      if (clustered && !S.denseForest && fbm(x / 80 + 2, z / 80) < 0.47) continue;
      if (has('fields') && DAt(x, z) > 40 && DAt(x, z) < 330 && hash(k, 9) < 0.85) continue;
      spots.push([x, z, hAt(x, z) - 0.15, hash(k, type.length * 7 + 3)]);
    }
    if (trunk) inst(G, trunk, spots, (r) => [0.75 + r * 0.6, 0.75 + r * 0.6], 0xffffff, lam(), shadow);
    inst(G, crown, spots, (r) => [0.75 + r * 0.6, 0.75 + r * 0.6], null, lam({ side: type === 'palm' ? THREE.DoubleSide : THREE.FrontSide }), shadow, (r) => { const tt = (S.tints && S.tints[type]) || tints; return tt[Math.floor((r * 13) % 1 * tt.length)]; });
  }

  // ---------- piezas de cada lugar ----------
  // busca un sitio libre a cierta distancia del centro, preferentemente hacia un ángulo
  const spot = (r0, r1, minD, ang = null, seed = 1) => { let best = null, bv = -1e9; for (let k = 0; k < 300; k++) { const a = ang == null ? hash(k, seed) * TAU : ang + (hash(k, seed) - 0.5) * 1.2, r = r0 + hash(k, seed + 7) * (r1 - r0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!freeAt(x, z, minD) || slopeAt(x, z) > 0.35) continue; const v = DAt(x, z) - slopeAt(x, z) * 40 + hash(k, seed + 3) * 10; if (v > bv) { bv = v; best = [x, z, hAt(x, z)]; } } return best; };
  const house = (x, z, y, yaw, w, d, h, wall, roof, bin = 'facade') => { bins[bin].push(paint(place(boxM(w, h + 1, d, 3.2, 3.2), x, y - 1 + (h + 1) / 2, z, yaw), wall, 0.25)); bins.roof.push(paint(place(hipRoof(w + 0.8, d + 0.8, Math.min(w, d) * 0.4), x, y + h, z, yaw), roof, 0.2)); };
  const boats = [];
  const boat = (x, z, sail, k) => { const hull = paint(lumpy(new THREE.SphereGeometry(1, 10, 5, 0, TAU, Math.PI / 2, Math.PI / 2), 0.04, 3).scale(1.1, 0.8, sail ? 3.8 : 3.2), [0xf4f0e6, 0x1f5fd0, 0xd8312a][k % 3], 0.5); const parts = [hull, paint(B(1.2, 0.8, 1.6).translate(0, 0.4, -0.6), 0xf4f4f4, 0.2)]; if (sail) parts.push(paint(cyl(0.05, 0.06, 8, 5).translate(0, 4, 0.3), 0xdddddd, 0), paint(new THREE.ConeGeometry(1.8, 6.5, 3).scale(0.08, 1, 1).translate(0, 4.4, -0.8), 0xfbf6ea, 0)); const m = new THREE.Mesh(merge(parts), lam({ side: THREE.DoubleSide })); m.position.set(x, WATER + 0.3, z); m.rotation.y = hash(k, 43) * TAU; m.userData.p = hash(k, 44) * TAU; G.add(m); boats.push(m); };
  if (has('port')) {
    // muelle de hormigón en la orilla, almacenes, contenedores, dos grúas y barcos amarrados
    const qz = shoreZ + 4, xs = [];
    for (let x = cx - RX - 120; x <= cx + RX + 120; x += 6) xs.push(x);
    bins.stone.push(paint(place(boxM(xs.length * 6 + 6, 3.4, 14, 3, 3.4).translate(0, -1.7 + FL + 0.05, 0), cx, 0, qz - 3), 0xb8b4aa, 0.4));
    const bol = []; for (const x of xs) bol.push(paint(place(cyl(0.22, 0.28, 0.6, 6), x, FL + 0.35, qz - 9.6), 0x2a2a2a, 0)); bins.plain.push(merge(bol));
    const ccols = [0xd8312a, 0x1f5fd0, 0x2f9a3f, 0xe8a020, 0xf4f4f4, 0x7a3a8a, 0x1a6a6a], cont = [];
    for (let k = 0; k < (mobile ? 40 : 90); k++) { const x = cx + (hash(k, 61) < 0.5 ? -1 : 1) * (RX + 30 + hash(k, 62) * 70), z = qz - 2 + hash(k, 63) * 8; if (DAt(x, z) < L + 6) continue; const lvl = Math.floor(hash(k, 64) * 3); cont.push([x, z, FL + lvl * 2.6, hash(k, 65), hash(k, 66) < 0.5 ? 0 : Math.PI / 2]); }
    inst(G, merge([paint(boxM(6, 2.6, 2.4, 0.6, 2.6, false).translate(0, 1.3, 0), 0xffffff, 0.35)]), cont, () => [1, 1], null, lam(), shadow, (r) => ccols[Math.floor(r * ccols.length)]);
    for (const sgn of [-1, 1]) { const x = cx + sgn * (RX + 55), z = qz - 6; const g = []; for (const a of [-5, 5]) for (const b of [-4, 4]) g.push(paint(B(0.8, 22, 0.8).translate(a, 11, b), 0xe8a020, 0.2)); g.push(paint(B(11, 2, 9).translate(0, 22, 0), 0xe8a020, 0.2), paint(B(2.4, 1.6, 34).translate(0, 23.6, -8), 0xe8a020, 0.15), paint(B(3, 2.4, 3).translate(0, 25, 4), 0x3a3e44, 0)); bins.plain.push(place(merge(g), x, FL, z, 0)); if (S.lights) glows.push([x, FL + 26.5, z + 4, 4, 0xff2020, 1], [x, FL + 24.5, z - 24, 4, 0xff2020, 1]); }
    for (let k = 0; k < 4; k++) { const [w, d] = [30, 16], x = cx + (k % 2 ? 1 : -1) * (RX + 18 + Math.floor(k / 2) * 38), z = shoreZ + 22; if (!freeAt(x, z, L + 10)) continue; bins.plain.push(paint(place(boxM(w, 9, d, 3, 3).translate(0, 4.5, 0), x, FL, z, 0), [0x9aa4ae, 0xb8a890, 0x8a9a8a, 0xc0b8a8][k], 0.35)); bins.roof.push(paint(place(new THREE.CylinderGeometry(d / 2 + 0.5, d / 2 + 0.5, w + 0.6, 4, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.35, 1), x, FL + 9, z, 0), 0x7a8088, 0.2)); }
    for (let k = 0; k < (mobile ? 5 : 9); k++) boat(cx - RX + hash(k, 41) * RX * 2, shoreZ - 14 - hash(k, 42) * 60, hash(k, 45) < 0.4, k);
  }
  if (has('beach')) {
    const um = [], uc = [[0xd8312a, 0xffffff], [0x1f5fd0, 0xffffff], [0xffcf2e, 0x1f5fd0], [0x22a845, 0xffffff]];
    for (let k = 0; k < (mobile ? 40 : 90); k++) { const x = cx - RX - 80 + hash(k, 71) * (RX * 2 + 160), z = shoreZ + 4 + hash(k, 72) * 26; if (!land(x, z, 0.2) || DAt(x, z) < L + 8) continue; const c = uc[k % uc.length]; um.push(paint(place(stripes(new THREE.ConeGeometry(1.5, 0.7, 12, 1, true).translate(0, 2.3, 0), c, 8, 0.1), x, hAt(x, z), z), 0xffffff, 0)); um.push(paint(place(cyl(0.035, 0.035, 2.3, 4).translate(0, 1.15, 0), x, hAt(x, z), z), 0xeeeeee, 0)); if (k % 2) um.push(paint(place(B(0.7, 0.18, 1.9).translate(1.2, 0.3, 0), x, hAt(x, z), z, hash(k, 73)), 0xf4f4f4, 0.2)); }
    if (um.length) bins.plain.push(merge(um));
    const sb = spot(R + 20, R + 120, L + 12, -Math.PI / 2, 5); if (sb) { bins.plain.push(paint(place(boxM(10, 3.2, 7, 3, 3.2).translate(0, 1.6, 0), sb[0], sb[2], sb[1]), 0xc89a62, 0.3)); bins.roof.push(paint(place(new THREE.ConeGeometry(8, 3, 4).rotateY(Math.PI / 4).translate(0, 4.4, 0), sb[0], sb[2], sb[1]), 0xb89a5a, 0.3)); }
    for (let k = 0; k < 3; k++) { const x = cx - RX + k * RX, z = shoreZ + 3; if (!land(x, z, 0.1)) continue; bins.plain.push(paint(place(merge([paint(B(0.15, 3.2, 0.15).translate(-0.9, 1.6, -0.9), 0xffffff, 0), paint(B(0.15, 3.2, 0.15).translate(0.9, 1.6, 0.9), 0xffffff, 0), paint(B(0.15, 3.2, 0.15).translate(0.9, 1.6, -0.9), 0xffffff, 0), paint(B(0.15, 3.2, 0.15).translate(-0.9, 1.6, 0.9), 0xffffff, 0), paint(B(2.2, 1.4, 2.2).translate(0, 3.9, 0), 0xd8312a, 0.2)]), x, hAt(x, z), z), 0xffffff, 0)); }
    for (let k = 0; k < (mobile ? 4 : 8); k++) boat(cx - RX * 1.5 + hash(k, 41) * RX * 3, shoreZ - 30 - hash(k, 42) * 150, true, k);
  }
  if (has('boats')) for (let k = 0; k < (mobile ? 5 : 10); k++) { const a = hash(k, 81) * TAU, r = R + 90 + hash(k, 82) * 200, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (hAt(x, z) < WATER - 1.2) boat(x, z, hash(k, 83) < 0.5, k); }
  if (boats.length) { let t = 0; anim.push((dt) => { t += dt; for (const m of boats) { m.position.y = WATER + 0.25 + Math.sin(t * 1.1 + m.userData.p) * 0.16; m.rotation.z = Math.sin(t * 0.9 + m.userData.p) * 0.05; } }); }
  if (has('mesas') || has('canyon')) { // rocas sueltas al pie
    const rocks = []; for (let k = 0; k < (mobile ? 90 : 200); k++) { const a = hash(k, 91) * TAU, r = R + 15 + hash(k, 92) * 260, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (DAt(x, z) < L + 6 || (P && P.in(x, z, 4))) continue; rocks.push([x, z, hAt(x, z) - 0.4, hash(k, 93)]); }
    inst(G, paint(lumpy(new THREE.IcosahedronGeometry(1.4, 1), 0.5, 4), 0xffffff, 0.45), rocks, (r) => [0.6 + r * 2.2, 0.5 + r * 1.6], null, lam(), shadow, () => S.cols[3]);
  }
  if (has('water-tower')) {
    const w = spot(R + 30, R + 120, L + 12, null, 11); if (w) { const g = []; for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) g.push(paint(cyl(0.15, 0.2, 12, 5).translate(a, 6, b), 0x6a6a6a, 0.2)); g.push(paint(cyl(3, 3, 4.5, 14).translate(0, 14.2, 0), 0xb8b0a0, 0.3), paint(new THREE.ConeGeometry(3.2, 1.5, 14).translate(0, 17.2, 0), 0x8a5a3a, 0.2)); bins.plain.push(place(merge(g), w[0], w[2], w[1])); }
    // balancín de petróleo que cabecea
    const pj = spot(R + 25, R + 100, L + 10, null, 13); if (pj) { bins.plain.push(paint(place(merge([paint(B(3, 0.5, 2).translate(0, 0.25, 0), 0x5a5a5a, 0), paint(B(0.4, 4, 0.4).translate(0, 2.3, 0.6), 0x8a8a8a, 0), paint(B(0.4, 4, 0.4).translate(0, 2.3, -0.6), 0x8a8a8a, 0)]), pj[0], pj[2], pj[1]), 0xffffff, 0)); const arm = new THREE.Mesh(merge([paint(B(7, 0.5, 0.5), 0x2a2a2a, 0), paint(B(1, 2.2, 1.2).translate(3.6, -0.9, 0), 0xe8a020, 0.2)]), lam()); arm.position.set(pj[0], pj[2] + 4.4, pj[1]); G.add(arm); let t = 0; anim.push((dt) => { t += dt; arm.rotation.z = Math.sin(t * 1.4) * 0.28; }); }
  }
  if (has('vineyard')) {
    const vines = [];
    for (let p = 0; p < 3; p++) { const c0 = spot(R + 10, R + 110, L + 20, null, 20 + p); if (!c0) continue; const a = hash(p, 9) * Math.PI; for (let rr = -9; rr <= 9; rr++) for (let t = -24; t <= 24; t += 1.3) { const x = c0[0] + Math.cos(a) * t - Math.sin(a) * rr * 2.6, z = c0[1] + Math.sin(a) * t + Math.cos(a) * rr * 2.6; if (DAt(x, z) < L + 6 || !freeAt(x, z, L + 6)) continue; vines.push([x, z, hAt(x, z), hash(t, rr), a + Math.PI / 2]); } }
    inst(G, merge([paint(B(1.25, 1.1, 0.7).translate(0, 0.75, 0), 0xffffff, 0.45), paint(cyl(0.04, 0.04, 1.4, 4).translate(0, 0.7, 0), 0x6b4a2e, 0)]), vines, () => [1, 1], null, lam(), false, (r) => [0x4f7a2a, 0x5f8a34, 0x6a9a3a][Math.floor(r * 3)]);
  }
  if (has('farm')) for (let k = 0; k < 2; k++) {
    const f = spot(R + 30, R + 200, L + 18, null, 30 + k); if (!f) continue; const yaw = hash(k, 31) * TAU, ox = Math.cos(yaw), oz = Math.sin(yaw);
    house(f[0], f[1], f[2], yaw, 11, 8, 6, 0xf0e6d4, 0x9a4a32);
    bins.plain.push(paint(place(boxM(16, 7, 10, 4, 3.5).translate(0, 3.5, 0), f[0] + ox * 16, f[2], f[1] + oz * 16, yaw), 0x9a2f24, 0.3)); bins.roof.push(paint(place(hipRoof(16.8, 10.8, 4), f[0] + ox * 16, f[2] + 7, f[1] + oz * 16, yaw), 0x5a5f66, 0.2));
    bins.plain.push(paint(place(cyl(2.6, 2.6, 13, 14).translate(0, 6.5, 0), f[0] - oz * 12, f[2], f[1] + ox * 12), 0xc8ccd0, 0.3)); bins.plain.push(paint(place(new THREE.SphereGeometry(2.6, 14, 6, 0, TAU, 0, Math.PI / 2).translate(0, 13, 0), f[0] - oz * 12, f[2], f[1] + ox * 12), 0xa8b0b8, 0.1));
    const hay = []; for (let h = 0; h < 8; h++) hay.push(paint(place(cyl(0.9, 0.9, 1.3, 12).rotateZ(Math.PI / 2).translate(0, 0.9, 0), f[0] + ox * (24 + h * 2.2), f[2], f[1] + oz * (24 + h * 2.2) + 6, yaw), 0xd8b860, 0.3)); bins.plain.push(merge(hay));
  }
  if (has('church')) { const c0 = spot(R + 60, R + 260, L + 30, null, 40); if (c0) { house(c0[0], c0[1], c0[2], 0.3, 10, 22, 9, 0xd8d0c0, 0x5a5f66, 'stone'); bins.stone.push(paint(place(boxM(5, 20, 5, 2.5, 3).translate(0, 10, 0), c0[0] + Math.cos(0.3) * 0 + Math.sin(0.3) * 13, c0[2], c0[1] + Math.cos(0.3) * 13), 0xd8d0c0, 0.25)); bins.roof.push(paint(place(new THREE.ConeGeometry(3.8, 10, 4).rotateY(Math.PI / 4).translate(0, 25, 0), c0[0] + Math.sin(0.3) * 13, c0[2], c0[1] + Math.cos(0.3) * 13), 0x4a4f56, 0.2));
    for (let k = 0; k < (mobile ? 8 : 16); k++) { const a = hash(k, 51) * TAU, r = 18 + hash(k, 52) * 50, x = c0[0] + Math.cos(a) * r, z = c0[1] + Math.sin(a) * r; if (!freeAt(x, z, L + 20)) continue; house(x, z, hAt(x, z), Math.round(hash(k, 53) * 4) * Math.PI / 2 + 0.3, 7 + hash(k, 54) * 4, 7, 5 + Math.floor(hash(k, 55) * 2) * 3, [0xb85a3a, 0xd8d0c0, 0xa8584a, 0xe8dcc8][k % 4], 0x4a4f56); } } }
  if (has('whitevillage')) { for (let k = 0, made = 0; k < 600 && made < (mobile ? 25 : 50); k++) { const a = Math.PI / 2 + (hash(k, 61) - 0.5) * 2.2, r = R + 30 + hash(k, 62) * 170, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!freeAt(x, z, L + 14) || slopeAt(x, z) > 0.6) continue; house(x, z, hAt(x, z), Math.round(hash(k, 63) * 4) * Math.PI / 2, 6 + hash(k, 64) * 4, 6 + hash(k, 65) * 3, 4 + Math.floor(hash(k, 66) * 2) * 3, 0xf6f4ee, 0xc0603a); made++; }
    const ch = spot(R + 60, R + 160, L + 20, Math.PI / 2, 66); if (ch) { bins.facade.push(paint(place(boxM(4, 16, 4, 2, 3).translate(0, 8, 0), ch[0], ch[2], ch[1]), 0xf6f4ee, 0.2)); bins.plain.push(paint(place(new THREE.SphereGeometry(2.4, 12, 6, 0, TAU, 0, Math.PI / 2).translate(0, 16, 0), ch[0], ch[2], ch[1]), 0x3a7ac0, 0.1)); } }
  if (has('huts')) { const pier = []; for (let k = 0; k < (mobile ? 8 : 14); k++) { const a = hash(k, 71) * TAU, r0 = R + 60, x = cx + Math.cos(a) * (RX + 75) * (0.98 + hash(k, 72) * 0.12), z = cz + Math.sin(a) * (RZ + 75) * (0.98 + hash(k, 72) * 0.12); if (hAt(x, z) > WATER + 0.3 || hAt(x, z) < WATER - 4) continue; void r0; for (const [a2, b2] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) pier.push(paint(place(cyl(0.12, 0.12, 4, 5).translate(a2, WATER + 1, b2), x, 0, z), 0x6b4a2e, 0)); pier.push(paint(place(B(5, 0.25, 5).translate(0, WATER + 2.2, 0), x, 0, z), 0x9a7a52, 0), paint(place(boxM(4, 2.6, 4, 2, 2.6).translate(0, WATER + 3.5, 0), x, 0, z), 0xc8a070, 0.3), paint(place(new THREE.ConeGeometry(4.2, 2.6, 4).rotateY(Math.PI / 4).translate(0, WATER + 6.1, 0), x, 0, z), 0xb89a5a, 0.3)); }
    if (pier.length) bins.plain.push(merge(pier)); }
  if (has('cabins')) for (let k = 0, made = 0; k < 200 && made < 6; k++) { const c0 = spot(R + 5, R + 90, L + 12, null, 80 + k); if (!c0) continue; house(c0[0], c0[1], c0[2], hash(k, 3) * TAU, 7, 5, 3.2, 0x7a5232, 0x3a3e36, 'plain'); made++;
    const logs = []; for (let h = 0; h < 9; h++) logs.push(paint(place(cyl(0.3, 0.3, 6, 8).rotateZ(Math.PI / 2).translate(0, 0.3 + Math.floor(h / 4) * 0.55, (h % 4) * 0.62 - 1), c0[0] + 8, c0[2], c0[1]), 0x8a6a48, 0.2)); bins.plain.push(merge(logs)); }
  if (has('turbines') || has('windmill')) {
    const rotors = [];
    if (has('turbines')) for (let k = 0, made = 0; k < 40 && made < (mobile ? 4 : 7); k++) { const a = hash(k, 101) * TAU, r = R + 170 + hash(k, 102) * 260, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!land(x, z, 1)) continue; const y = hAt(x, z); bins.plain.push(paint(place(cyl(0.9, 1.7, 58, 10).translate(0, 29, 0), x, y, z), 0xf4f4f4, 0.15)); const g = new THREE.Group(); g.position.set(x, y + 58, z); g.rotation.y = Math.atan2(cx - x, cz - z); const hub = new THREE.Mesh(merge([paint(B(2.2, 2.2, 6).translate(0, 0, -1.5), 0xf4f4f4, 0.1)]), lam()); g.add(hub); const rot = new THREE.Group(); rot.position.set(0, 0, 1.8); const bl = []; for (let b = 0; b < 3; b++) bl.push(paint(new THREE.BoxGeometry(1.6, 26, 0.35).translate(0, 13, 0).rotateZ((b / 3) * TAU), 0xf8f8f8, 0.05)); rot.add(new THREE.Mesh(merge(bl), lam())); g.add(rot); G.add(g); rotors.push([rot, 0.9 + hash(k, 103) * 0.4]); made++; }
    if (has('windmill')) { const w = spot(R + 25, R + 90, L + 14, null, 111); if (w) { bins.stone.push(paint(place(cyl(2.6, 3.8, 11, 12).translate(0, 5.5, 0), w[0], w[2], w[1]), 0xe8e0d0, 0.3)); bins.roof.push(paint(place(new THREE.ConeGeometry(3.2, 4, 12).translate(0, 13, 0), w[0], w[2], w[1]), 0x4a3a2a, 0.2)); const g = new THREE.Group(); g.position.set(w[0], w[2] + 11.5, w[1]); g.rotation.y = Math.atan2(cx - w[0], cz - w[1]); const rot = new THREE.Group(); rot.position.set(0, 0, 3.4); const bl = []; for (let b = 0; b < 4; b++) bl.push(paint(new THREE.BoxGeometry(1.8, 9, 0.15).translate(0, 5, 0).rotateZ((b / 4) * TAU), 0xf0e8d8, 0.1)); rot.add(new THREE.Mesh(merge(bl), lam())); g.add(rot); G.add(g); rotors.push([rot, 0.5]); } }
    anim.push((dt) => { for (const [r, sp] of rotors) r.rotation.z += dt * sp * (S.windy || 1); });
  }
  if (has('lighthouse')) {
    const lh = spot(R + 20, R + 90, L + 14, -Math.PI / 2, 120) || [cx, z0 - 30, FL];
    for (let k = 0; k < 6; k++) bins.plain.push(paint(cyl(2.6 - (k + 1) * 0.16, 2.6 - k * 0.16, 3.8, 16).translate(lh[0], lh[2] + 1.9 + k * 3.8, lh[1]), k % 2 ? 0xd8312a : 0xf6f2ea, 0.12));
    bins.plain.push(paint(cyl(2.2, 2.2, 0.5, 16).translate(lh[0], lh[2] + 23, lh[1]), 0x2b3340, 0)); bins.lit.push(paint(cyl(1.3, 1.3, 2, 12).translate(lh[0], lh[2] + 24.3, lh[1]), 0xfff2c0, 0)); bins.plain.push(paint(new THREE.ConeGeometry(1.8, 1.6, 12).translate(lh[0], lh[2] + 26.1, lh[1]), 0xd8312a, 0.2));
    house(lh[0] + 7, lh[1] + 3, lh[2], 0, 8, 6, 3.5, 0xf6f2ea, 0xd8312a);
    glows.push([lh[0], lh[2] + 24.3, lh[1], 14, 0xfff0b0, 0.8]);
    const cone = new THREE.ConeGeometry(4, 90, 16, 1, true).translate(0, -45, 0).rotateZ(Math.PI / 2), mt = new THREE.MeshBasicMaterial({ color: 0xfff1c2, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Group(); beam.position.set(lh[0], lh[2] + 24.3, lh[1]); beam.add(new THREE.Mesh(cone, mt), new THREE.Mesh(cone.clone().rotateY(Math.PI), mt)); G.add(beam); anim.push((dt) => { beam.rotation.y += dt * 0.6; });
  }
  // nubes bajas de niebla en el bosque
  if (S.denseForest && !mobile) { const st = softTex(), mt = new THREE.SpriteMaterial({ map: st, color: 0xdfe6e8, transparent: true, opacity: 0.35, depthWrite: false }); const ms = []; for (let k = 0; k < 26; k++) { const a = hash(k, 131) * TAU, r = R + 20 + hash(k, 132) * 200, sp = new THREE.Sprite(mt); sp.position.set(cx + Math.cos(a) * r, hAt(cx + Math.cos(a) * r, cz + Math.sin(a) * r) + 6 + hash(k, 133) * 10, cz + Math.sin(a) * r); sp.scale.set(70, 22, 1); G.add(sp); ms.push(sp); } let t = 0; anim.push((dt) => { t += dt; ms.forEach((s, k) => { s.position.x += Math.sin(t * 0.05 + k) * dt * 0.8; }); }); }

  // montañas lejanas, sin tapar el mar
  const seaDir = S.relief === 'coast' ? -Math.PI / 2 : null;
  if (S.relief !== 'island') mountains(G, cx, cz, 24, 900, 1350, S.mount, seaDir != null ? (a) => Math.abs(((a - seaDir + Math.PI * 3) % TAU) - Math.PI) < 0.9 : null);
  else mountains(G, cx, cz, 5, 1200, 1500, S.mount);
  addEffects();
  flush(G, bins, glows, shadow, !!(th.dusk || th.night));
}
