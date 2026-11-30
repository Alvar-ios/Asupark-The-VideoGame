// Ambientación de Genk (estilo cartoon), según el boceto de la pista del usuario:
// - verde: bosque alto y frondoso en el perímetro (nunca en el interior del circuito)
// - azul: edificios del paddock (grande: boxes rojo y blanco; pequeños: contenedores/carpas)
// - gris: carretera no jugable (paddock)
// El boceto se registra sobre el trazado real (mismo sistema de coordenadas que la pista).
import * as THREE from 'three';
import SK from './genk-sketch.json';

const C = SK.cell;
const cell = (rows, x, y) => { const cx = Math.floor(x / C), cy = Math.floor(y / C); return cy >= 0 && cy < rows.length && cx >= 0 && cx < rows[cy].length && rows[cy][cx] === '1'; };
// píxel del boceto -> metros de la pista; y su inversa
const toWorld = (px, py) => [SK.scale * (SK.R[0][0] * px + SK.R[0][1] * py) + SK.t[0], SK.scale * (SK.R[1][0] * px + SK.R[1][1] * py) + SK.t[1]];
const toPix = (wx, wz) => {
  const dx = wx - SK.t[0], dz = wz - SK.t[1], k = 1 / SK.scale;
  // inversa de R (ortogonal): R^T
  return [k * (SK.R[0][0] * dx + SK.R[1][0] * dz), k * (SK.R[0][1] * dx + SK.R[1][1] * dz)];
};
const inMask = (rows, wx, wz) => { const [px, py] = toPix(wx, wz); return cell(rows, px, py); };

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function genkPaddock(tr, th, scene, ROAD_HALF, WALL) {
  const G = new THREE.Group(); scene.add(G);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); m.rotation.y = ry; return m; };

  // distancia mínima a la pista (muestreo) y dirección de la pista más cercana
  const N = tr.N, cs = 8, grid = new Map();
  for (let i = 0; i < N; i++) { const k = Math.floor(tr.X[i] / cs) + ',' + Math.floor(tr.Z[i] / cs); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const nearest = (x, z) => {
    let b = 1e9, bi = 0; const cx = Math.floor(x / cs), cz = Math.floor(z / cs);
    for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) { const l = grid.get((cx + a) + ',' + (cz + c)); if (l) for (const i of l) { const d = Math.hypot(tr.X[i] - x, tr.Z[i] - z); if (d < b) { b = d; bi = i; } } }
    return { d: b, i: bi };
  };

  // 1) bosque: árboles altos y frondosos dentro del verde, lejos de la pista (y nunca en el interior)
  {
    const pts = [];
    const r = rng(90210);
    const xs = [], zs = [];
    for (let px = 0; px < SK.w; px += C) for (let py = 0; py < SK.h; py += C) { const [x, z] = toWorld(px, py); xs.push(x); zs.push(z); }
    const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
    let guard = 0;
    while (pts.length < 1400 && guard++ < 200000) {
      const x = minX + r() * (maxX - minX), z = minZ + r() * (maxZ - minZ);
      if (!inMask(SK.green, x, z)) continue;
      const nb = nearest(x, z);
      if (nb.d < WALL + 6) continue;           // hierba entre la pista y el bosque
      pts.push([x, z, 0.85 + r() * 0.55, r() * Math.PI * 2, r()]);
    }
    const trunkG = new THREE.CylinderGeometry(0.35, 0.5, 3.2, 6).translate(0, 1.6, 0);
    const lowG = new THREE.ConeGeometry(4.2, 8.5, 7).translate(0, 7.2, 0);
    const topG = new THREE.ConeGeometry(2.8, 6.0, 7).translate(0, 11.6, 0);
    const d = new THREE.Object3D();
    const mk = (geo, mat, f) => { const m = new THREE.InstancedMesh(geo, mat, pts.length); pts.forEach((p, k) => { f(p, d); d.updateMatrix(); m.setMatrixAt(k, d.matrix); }); m.frustumCulled = false; G.add(m); return m; };
    mk(trunkG, lam(0x5a3d26), (p, o) => { o.position.set(p[0], 0, p[1]); o.scale.setScalar(p[2]); o.rotation.set(0, p[3], 0); });
    const greens = [0x2f7a3a, 0x3c8a40, 0x27683a];
    pts.forEach((p, k) => {});
    mk(lowG, lam(0x2f7a3a), (p, o) => { o.position.set(p[0], 0, p[1]); o.scale.set(p[2], p[2] * (0.95 + p[4] * 0.3), p[2]); o.rotation.set(0, p[3], 0); });
    mk(topG, lam(0x3c8a40), (p, o) => { o.position.set(p[0], 0, p[1]); o.scale.set(p[2], p[2], p[2]); o.rotation.set(0, p[3], 0); });
  }

  // 2) carretera no jugable (gris del boceto): bloques finos de asfalto gris, sin colisión
  {
    const cells = []; for (let y = 0; y < SK.grey.length; y++) for (let x = 0; x < SK.grey[y].length; x++) if (SK.grey[y][x] === '1') cells.push([x * C + C / 2, y * C + C / 2]);
    const g = new THREE.BoxGeometry(C * SK.scale * 1.05, 0.12, C * SK.scale * 1.05), m = new THREE.InstancedMesh(g, lam(0x5d616b), cells.length), d = new THREE.Object3D();
    cells.forEach((c, k) => { const [x, z] = toWorld(c[0], c[1]); d.position.set(x, 0.06, z); d.rotation.set(0, 0, 0); d.updateMatrix(); m.setMatrixAt(k, d.matrix); });
    m.frustumCulled = false; G.add(m);
  }

  // 3) edificios (azul del boceto): grupos de celdas azules conectadas
  {
    const seen = new Set(), blobs = [];
    for (let y = 0; y < SK.blue.length; y++) for (let x = 0; x < SK.blue[y].length; x++) {
      const key = x + ',' + y; if (SK.blue[y][x] !== '1' || seen.has(key)) continue;
      const st = [[x, y]]; seen.add(key); const cs2 = [];
      while (st.length) { const [cx, cy] = st.pop(); cs2.push([cx, cy]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, k2 = nx + ',' + ny; if (ny >= 0 && ny < SK.blue.length && nx >= 0 && nx < SK.blue[ny].length && SK.blue[ny][nx] === '1' && !seen.has(k2)) { seen.add(k2); st.push([nx, ny]); } } }
      const xs2 = cs2.map((c) => c[0]), ys2 = cs2.map((c) => c[1]);
      blobs.push({ x0: Math.min(...xs2) * C, x1: (Math.max(...xs2) + 1) * C, y0: Math.min(...ys2) * C, y1: (Math.max(...ys2) + 1) * C, n: cs2.length });
    }
    for (const bl of blobs) {
      const [cx, cz] = toWorld((bl.x0 + bl.x1) / 2, (bl.y0 + bl.y1) / 2);
      const wA = Math.hypot(toWorld(bl.x1, bl.y0)[0] - toWorld(bl.x0, bl.y0)[0], toWorld(bl.x1, bl.y0)[1] - toWorld(bl.x0, bl.y0)[1]);
      const hB = Math.hypot(toWorld(bl.x0, bl.y1)[0] - toWorld(bl.x0, bl.y0)[0], toWorld(bl.x0, bl.y1)[1] - toWorld(bl.x0, bl.y0)[1]);
      const big = bl.n > 40;
      const near = nearest(cx, cz);
      const ang = Math.atan2(tr.TX[near.i], tr.TZ[near.i]) - Math.PI / 2;
      const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ang; G.add(g);
      if (big) {   // boxes: base roja, planta blanca, torre de control
        const w = Math.max(wA, 20), dpt = Math.max(hB, 10);
        g.add(box(w, 4.2, dpt, 0xd62c22, 0, 2.1, 0), box(w + 0.6, 0.4, dpt + 0.6, 0xf5f5f5, 0, 4.4, 0), box(w - 3, 3.4, dpt - 1.5, 0xf5f5f5, 0, 6.2, 0));
        g.add(box(Math.min(10, w * 0.3), 6, Math.min(8, dpt * 0.8), 0xd62c22, w * 0.3, 11.1, 0), box(Math.min(10, w * 0.3) + 0.6, 0.6, Math.min(8, dpt * 0.8) + 0.6, 0xf5f5f5, w * 0.3, 14.2, 0));
      } else {     // contenedores y carpas
        const w = Math.max(wA, 4), dpt = Math.max(hB, 2.5);
        g.add(box(w, 2.6, dpt, (bl.n % 2) ? 0xf5f5f5 : 0xc9ced6, 0, 1.3, 0));
        if (bl.n % 3 === 0) g.add(box(w * 0.8, 2.4, dpt * 0.8, 0xd62c22, 0, 3.9, 0));
      }
    }
  }
}
