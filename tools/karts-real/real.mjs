import fs from 'fs';
import { pathPoints, polyLen } from './svgpath.mjs';
const REPO = '../..';
const { buildTrack } = await import(REPO + '/src/track.js');
const { KART_TESTS } = await import(REPO + '/src/karts-test.js');
const BASE = KART_TESTS.puerto.style;
// resample closed polyline to uniform arc spacing
export function resample(p, sp) {
  const q = [...p, p[0]]; const out = []; let carry = 0;
  for (let k = 1; k < q.length; k++) {
    let [x0, y0] = q[k - 1]; const [x1, y1] = q[k]; const L = Math.hypot(x1 - x0, y1 - y0);
    let t = carry; while (t <= L) { out.push([x0 + (x1 - x0) * t / L, y0 + (y1 - y0) * t / L]); t += sp; }
    carry = t - L;
  }
  return out;
}
export function bbox(p) { let a=1e9,b=-1e9,c=1e9,d=-1e9; for (const q of p){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1]);} return {w:b-a,h:d-c}; }
export function realTrack({ svg, official, target = 940, name, seed, minR = 5, sep = 10 }) {
  const raw = pathPoints(svg, 2);
  const k0 = official / polyLen(raw);             // m por unidad svg (escala real)
  const s = target / official;                    // escala de adaptación
  const m = raw.map(([x, y]) => [x * k0 * s, y * k0 * s]);
  const pts = resample(m, 3);
  const nodes = pts.filter((_, i) => i % 3 === 0).map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]);
  const style = { ...BASE, fixedNodes: nodes, startNear: nodes[0], minR, sep, half: 3.4, wall: 6.5, rampList: [], banks: [] };
  const tr = buildTrack(seed, style);
  return { nodes, tr, style, bb: bbox(m), len: tr.len, k: k0 * s };
}
if (process.argv[2] === 'check') {
  for (const [id, svg, off] of [['genk', './genk.svg', 1360], ['fagnes', './fagnes.svg', 1366]]) {
    for (const minR of [5, 3]) {
      try { const r = realTrack({ svg, official: off, name: id, seed: 'real-' + id, minR }); console.log(id, 'minR', minR, 'ok L', Math.round(r.len), 'bbox', Math.round(r.bb.w), 'x', Math.round(r.bb.h), 'nodos', r.nodes.length); break; }
      catch (e) { console.log(id, 'minR', minR, 'rechaza', e.message); }
    }
  }
}
