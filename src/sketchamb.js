// Ambientación de un circuito según el boceto anotado por el usuario (mismas categorías que la leyenda de la herramienta):
// - árbol grande / árbol normal (verdes oscuro y verde): bosque en el perímetro, nunca en el interior de la pista
// - arbusto (verde claro): arbustos bajos
// - edificio alto (azul oscuro): bloques de edificio; edificio normal (azul): contenedores pequeños
// - agua (azul claro): superficie de agua
// - carretera no jugable (gris): tramos grises, a nivel del suelo
// - salida/meta (negro): línea negra atravesando la pista
// El boceto se registra sobre el trazado (escala, giro y desplazamiento) y las celdas son de SK.cell píxeles.
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function sketchAmbience(tr, th, scene, ROAD_HALF, WALL, SK) {
  const G = new THREE.Group(); scene.add(G);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); return m; };
  const C = SK.cell;
  const has = (k, cx, cy) => { const rows = SK[k]; return cy >= 0 && cy < rows.length && cx >= 0 && cx < rows[cy].length && rows[cy][cx] === '1'; };
  const toWorld = (px, py) => [SK.scale * (SK.R[0][0] * px + SK.R[0][1] * py) + SK.t[0], SK.scale * (SK.R[1][0] * px + SK.R[1][1] * py) + SK.t[1]];
  const cellWorld = (cx, cy) => toWorld((cx + 0.5) * C, (cy + 0.5) * C);
  const cellSize = SK.scale * C; // metros por celda

  // distancia a la pista (rejilla de muestras)
  const N = tr.N, cs = 8, grid = new Map();
  for (let i = 0; i < N; i++) { const k = Math.floor(tr.X[i] / cs) + ',' + Math.floor(tr.Z[i] / cs); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const nearest = (x, z) => {
    let b = 1e9, bi = 0; const cx = Math.floor(x / cs), cz = Math.floor(z / cs);
    for (let a = -8; a <= 8; a++) for (let c = -8; c <= 8; c++) { const l = grid.get((cx + a) + ',' + (cz + c)); if (l) for (const i of l) { const d = Math.hypot(tr.X[i] - x, tr.Z[i] - z); if (d < b) { b = d; bi = i; } } }
    return { d: b, i: bi };
  };

  // celdas de una categoría, con una lista ordenada de (cx, cy)
  const cellsOf = (k) => { const out = []; SK[k].forEach((row, cy) => { for (let cx = 0; cx < row.length; cx++) if (row[cx] === '1') out.push([cx, cy]); }); return out; };
  // agrupa celdas contiguas (4-vecindad) en bloques
  const clustersOf = (k) => {
    const seen = new Set(), out = [], cells = cellsOf(k), key = (cx, cy) => cx + ',' + cy;
    for (const [cx, cy] of cells) {
      if (seen.has(key(cx, cy))) continue;
      const st = [[cx, cy]], members = []; seen.add(key(cx, cy));
      while (st.length) { const [x, y] = st.pop(); members.push([x, y]); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (has(k, nx, ny) && !seen.has(key(nx, ny))) { seen.add(key(nx, ny)); st.push([nx, ny]); } } }
      out.push(members);
    }
    return out;
  };
  const r = rng(th.sketchSeed || 4711);
  // puntos aleatorios dentro de las celdas de una categoría, fuera de la pista
  const scatter = (k, n, minD, f) => {
    const cells = cellsOf(k); if (!cells.length) return [];
    const pts = []; let guard = 0;
    while (pts.length < n && guard++ < n * 60) {
      const [cx, cy] = cells[Math.floor(r() * cells.length)];
      const px = (cx + r()) * C, py = (cy + r()) * C; const [x, z] = toWorld(px, py);
      if (nearest(x, z).d < minD) continue;
      pts.push(f(x, z));
    }
    return pts;
  };

  // 1) bosque: grandes (verde oscuro) y normales (verde) en el perímetro
  const bigT = scatter('big', 900, WALL + 6, (x, z) => [x, z, 0.95 + r() * 0.6, r() * Math.PI * 2, r()]);
  const normT = scatter('tree', 300, WALL + 6, (x, z) => [x, z, 0.7 + r() * 0.35, r() * Math.PI * 2, r()]);
  const trunkG = new THREE.CylinderGeometry(0.35, 0.5, 3.2, 6).translate(0, 1.6, 0);
  const lowG = new THREE.ConeGeometry(4.2, 8.5, 7).translate(0, 7.2, 0);
  const topG = new THREE.ConeGeometry(2.8, 6.0, 7).translate(0, 11.6, 0);
  const d = new THREE.Object3D();
  const mk = (geo, mat, pts, f) => { if (!pts.length) return; const m = new THREE.InstancedMesh(geo, mat, pts.length); pts.forEach((p, k) => { f(p, d); d.updateMatrix(); m.setMatrixAt(k, d.matrix); }); m.frustumCulled = false; G.add(m); };
  const place = (p, o, sc) => { o.position.set(p[0], 0, p[1]); o.scale.set(p[2] * sc[0], p[2] * sc[1], p[2] * sc[0]); o.rotation.set(0, p[3], 0); };
  for (const [pts, tint] of [[bigT, 0], [normT, 1]]) {
    mk(trunkG, lam(0x5a3d26), pts, (p, o) => place(p, o, [1, 1]));
    mk(lowG, lam(tint ? 0x3c8a40 : 0x2f7a3a), pts, (p, o) => place(p, o, [1, 0.95 + p[4] * 0.3]));
    mk(topG, lam(tint ? 0x4fa04e : 0x3c8a40), pts, (p, o) => place(p, o, [1, 1]));
  }
  // 2) arbustos (verde claro): conos bajos
  const bushes = scatter('bush', 160, ROAD_HALF + 3, (x, z) => [x, z, 0.8 + r() * 0.4, r() * Math.PI * 2, r()]);
  mk(new THREE.ConeGeometry(2.2, 2.6, 7).translate(0, 1.3, 0), lam(0x9ad17a), bushes, (p, o) => place(p, o, [1, 1]));

  // 3) edificios altos (azul oscuro): un bloque por cada mancha, del tamaño de la mancha
  for (const cl of clustersOf('tall')) {
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9, sx = 0, sy = 0;
    for (const [cx, cy] of cl) { a = Math.min(a, cx); b = Math.max(b, cx); c = Math.min(c, cy); e = Math.max(e, cy); sx += cx; sy += cy; }
    const [x, z] = toWorld((sx / cl.length + 0.5) * C, (sy / cl.length + 0.5) * C);
    if (nearest(x, z).d < ROAD_HALF + 5) continue;
    const w = (b - a + 1) * cellSize, dd = (e - c + 1) * cellSize;
    box(w, 9, dd, 0xf2f2f2, x, 4.5, z);
    box(w * 1.02, 1.2, dd * 1.02, 0xd62c22, x, 9.6, z);
  }
  // 4) edificios normales (azul): contenedores pequeños
  for (const cl of clustersOf('bldg')) {
    let sx = 0, sy = 0; for (const [cx, cy] of cl) { sx += cx; sy += cy; }
    const [x, z] = toWorld((sx / cl.length + 0.5) * C, (sy / cl.length + 0.5) * C);
    if (nearest(x, z).d < ROAD_HALF + 5) continue;
    box(cl.length > 1 ? cellSize * 2 : cellSize * 1.4, 3.2, cellSize * 1.2, 0x3f73d6, x, 1.6, z, r() * Math.PI);
  }
  // 5) agua (azul claro): superficie plana
  const water = cellsOf('water').map(([cx, cy]) => cellWorld(cx, cy)).filter(([x, z]) => nearest(x, z).d > ROAD_HALF + 1);
  if (water.length) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(cellSize, 0.1, cellSize), lam(0x8ec9f2), water.length); water.forEach(([x, z], k) => { d.position.set(x, 0.02, z); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix(); m.setMatrixAt(k, d.matrix); }); m.frustumCulled = false; G.add(m); }
  // 6) carretera no jugable (gris): a nivel del suelo, cortada por el bordillo
  const grey = cellsOf('grey').map(([cx, cy]) => cellWorld(cx, cy)).filter(([x, z]) => nearest(x, z).d > ROAD_HALF + 1);
  if (grey.length) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(cellSize, 0.06, cellSize), lam(0x8a8f99), grey.length); grey.forEach(([x, z], k) => { d.position.set(x, 0.03, z); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix(); m.setMatrixAt(k, d.matrix); }); m.frustumCulled = false; G.add(m); }
  // 7) salida / meta (negro): línea negra sobre la pista donde está dibujada
  for (const cl of clustersOf('start')) {
    let sx = 0, sy = 0; for (const [cx, cy] of cl) { sx += cx; sy += cy; }
    const [x, z] = toWorld((sx / cl.length + 0.5) * C, (sy / cl.length + 0.5) * C);
    const q = nearest(x, z), tx = tr.TX[q.i], tz = tr.TZ[q.i], tl = Math.hypot(tx, tz) || 1;
    box(ROAD_HALF * 2 + 0.6, 0.12, 1.6, 0x101010, tr.X[q.i], tr.Y[q.i] + 0.08, tr.Z[q.i], Math.atan2(-tx / tl, -tz / tl));
  }
  return G;
}
