// Ambientación de Genk (estilo cartoon): paddock con el edificio rojo y blanco de boxes,
// una hilera de contenedores y carpas, y aparcamiento junto a la salida. Los árboles los pone el generador de entorno (deco 'pine').
import * as THREE from 'three';

export function genkPaddock(tr, th, scene, ROAD_HALF, WALL) {
  const N = tr.N, L = WALL, cs = 8;
  const grid = new Map();
  for (let i = 0; i < N; i++) { const k = Math.floor(tr.X[i] / cs) + ',' + Math.floor(tr.Z[i] / cs); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const nearest = (x, z) => {
    let b = 1e9; const cx = Math.floor(x / cs), cz = Math.floor(z / cs);
    for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const l = grid.get((cx + a) + ',' + (cz + c)); if (l) for (const i of l) { const d = Math.hypot(tr.X[i] - x, tr.Z[i] - z); if (d < b) b = d; } }
    return b;
  };
  const at = (i, side, d) => { i = ((i % N) + N) % N; const l = d * side; return [tr.X[i] - tr.TZ[i] * l, tr.Z[i] + tr.TX[i] * l, tr.Y[i], Math.atan2(tr.TX[i], tr.TZ[i])]; };
  const pos = (i, al, la) => { i = ((i % N) + N) % N; return [tr.X[i] + tr.TX[i] * al - tr.TZ[i] * la, tr.Z[i] + tr.TZ[i] * al + tr.TX[i] * la, tr.Y[i]]; };
  const fits = (i, al0, al1, la0, la1) => {
    for (const al of [al0, (al0 + al1) / 2, al1]) for (const la of [la0, (la0 + la1) / 2, la1]) {
      const p = pos(i, al, la); if (nearest(p[0], p[1]) <= ROAD_HALF + 0.8) return false;
    }
    return true;
  };
  const spotRect = (i, side, al0, al1, m0, w, dmax = 40) => {
    for (let s = 0; s < dmax; s += 2) { const m = m0 + s; if (fits(i, al0, al1, side * m, side * (m + w))) return m; }
    return null;
  };
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  const along = (p) => p[3] - Math.PI / 2;
  const G = new THREE.Group(); scene.add(G);

  // 1) edificio de boxes: base roja, planta superior blanca, torre de control con cristales
  let found = null;
  for (let i = 6; i < N && !found; i += 6) for (const sd of [1, -1]) { const m = spotRect(i, sd, -22, 22, L + 9, 18); if (m != null) { found = { i, sd, m }; break; } }
  if (found) {
    const { i, sd, m } = found, p = at(i, sd, m + 9), g = new THREE.Group();
    g.position.set(p[0], p[2], p[1]); g.rotation.y = along(p);
    g.add(box(34, 4.2, 12, 0xd62c22, 0, 2.1, 0));            // base roja
    g.add(box(34.6, 0.4, 12.6, 0xf5f5f5, 0, 4.4, 0));        // cornisa blanca
    g.add(box(31, 3.4, 10.5, 0xf5f5f5, 0, 6.2, 0));          // planta blanca
    for (let k = -4; k <= 4; k++) g.add(box(2.2, 1.6, 0.2, 0x23313f, k * 3.2, 6.3, -sd * 5.3)); // ventanas
    g.add(box(10, 6, 8, 0xd62c22, 9, 11.1, 0));              // torre de control roja
    g.add(box(10.6, 0.6, 8.6, 0xf5f5f5, 9, 14.2, 0));        // remate blanco
    g.add(box(8, 2.4, 0.2, 0x23313f, 9, 12.6, -sd * 4.1));   // cristal de la torre
    g.add(box(11, 0.6, 9, 0x2b2f38, 9, 14.8, 0));            // cubierta oscura
    G.add(g);
  }

  // 2) hilera de contenedores (blancos y grises) y carpas rojas al otro lado de los boxes
  let cont = null;
  for (let i = 6; i < N && !cont; i += 6) for (const sd of [1, -1]) {
    if (found && sd === found.sd) { const m = spotRect(i, sd, -22, 22, L + 24, 6); if (m != null) { cont = { i, sd, m }; break; } }
    else { const m = spotRect(i, sd, -22, 22, L + 9, 6); if (m != null) { cont = { i, sd, m }; break; } }
  }
  if (cont) {
    const { i, sd, m } = cont, g = new THREE.Group(), p = at(i, sd, m + 1.6);
    g.position.set(p[0], p[2], p[1]); g.rotation.y = along(p);
    const cols = [0xf5f5f5, 0xc9ced6, 0xf5f5f5, 0x9aa3ae, 0xf5f5f5, 0xc9ced6];
    cols.forEach((c, k) => { g.add(box(6, 2.6, 2.4, c, k * 6.4 - 16, 1.3, 0)); if (k % 2 === 0) g.add(box(6, 2.6, 2.4, 0xf5f5f5, k * 6.4 - 16, 3.9, 0)); });
    for (let k = 0; k < 3; k++) { // carpas: cono de cuatro lados rojo y blanco
      const tent = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.4, 4).rotateY(Math.PI / 4), lam(k % 2 ? 0xd62c22 : 0xf5f5f5));
      tent.position.set(k * 7 - 6, 1.2, 6.5); g.add(tent);
    }
    G.add(g);
  }

  // 3) aparcamiento junto a la salida: coches de cartón de colores
  let park = null;
  for (let i = 40; i < N && !park; i += 10) for (const sd of [1, -1]) { const m = spotRect(i, sd, -24, 24, L + 12, 7, 60); if (m != null) { park = { i, sd, m }; break; } }
  if (park) {
    const { i, sd, m } = park, g = new THREE.Group(), p = at(i, sd, m + 2);
    g.position.set(p[0], p[2], p[1]); g.rotation.y = along(p);
    const cc = [0xd62c22, 0xf5f5f5, 0x3f5f8a, 0xc9ced6, 0xe8b02a, 0x23313f];
    for (let k = 0; k < 14; k++) { const c = cc[k % cc.length]; g.add(box(3.8, 1.0, 1.8, c, k * 4.4 - 28, 0.7, 0)); g.add(box(2.2, 0.8, 1.6, 0x23313f, k * 4.4 - 28, 1.6, 0)); }
    G.add(g);
  }
}
