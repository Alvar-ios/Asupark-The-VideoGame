import fs from 'fs';
import { realTrack } from './real.mjs';
import { buildTrack } from '../../src/track.js';
const { KART_TESTS } = await import('../../src/karts-test.js');
function runs(tr, pred) { const out = []; let cur = null; for (let i = 0; i < tr.N; i++) { const v = pred(tr.kap[i]); if (v) { if (!cur) cur = { a: i, b: i }; cur.b = i; } else if (cur) { out.push(cur); cur = null; } } if (cur) out.push(cur); return out.map(r => ({ s0: r.a * tr.ds, s1: r.b * tr.ds, len: (r.b - r.a) * tr.ds })); }
const SPEC = [
  { id: 'genk', name: 'Genk (test)', sub: 'Trazado real de Genk adaptado al método: largo, con la recta de meta y una zona de curvas rápidas', svg: './genk.svg', official: 1360, deco: 'madrid', seed: 'real-genk-1' },
  { id: 'fagnes', name: 'Fagnes (test)', sub: 'Trazado real de Mariembourg (Karting des Fagnes) adaptado al método', svg: './fagnes.svg', official: 1366, deco: 'pine', seed: 'real-fagnes-1' },
];
const PAL = KART_TESTS.olas; // paleta base; cada circuito real usa la misma de pruebas
let js = `// Circuitos reales (karts) adaptados al método: trazado tomado de la web de IAME (tracks_dett), escalado a unos 920 m.\n// Versión de pruebas: se marcan con "(test)" en el nombre.\nexport const KART_REAL = {\n`;
for (const s of SPEC) {
  const r = realTrack({ svg: s.svg, official: s.official, target: 920, name: s.id, seed: s.seed });
  const tr0 = r.tr;
  const straights = runs(tr0, x => Math.abs(x) < 0.0035).filter(q => q.len >= 60).sort((a, b) => b.len - a.len);
  const ramp = straights[0] && straights[0].len >= 90 ? [{ u: +((straights[0].s0 + straights[0].len * 0.5 - 9) / tr0.len).toFixed(4), len: 12, h: 1.6 }] : [];
  const fast = runs(tr0, x => Math.abs(x) > 0.0005 && Math.abs(x) < 0.0333).filter(q => q.len >= 40);
  const banks = fast.map(q => [+((q.s0 - 4) / tr0.len).toFixed(4), +((q.s1 + 4) / tr0.len).toFixed(4), 7]);
  const style = { ...r.style, rampList: ramp, banks };
  const tr = buildTrack(s.seed, style);
  const curves = runs(tr, x => Math.abs(x) > 0.0075).filter(q => q.len > 4).length;
  console.log(s.id, 'L', Math.round(tr.len), 'caja', Math.round(r.bb.w * 0.676 / 0.676), 'curvas', curves, 'saltos', ramp.length, 'peraltes', banks.length);
  js += `  ${s.id}: {\n    id: '${s.id}', fiction: true, name: ${JSON.stringify(s.name)}, sub: ${JSON.stringify(s.sub)}, seed: ${JSON.stringify(s.seed)}, privateClub: true, ownTerrain: true, ownEdge: true,\n`;
  js += `    style: {\n      fixedNodes: ${JSON.stringify(r.nodes)},\n      startNear: ${JSON.stringify(r.nodes[0])}, scale: 1, half: 3.4, wall: 6.5, minR: 5, sep: 10,\n      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: [[0, 0], [1, 0]], hillSmooth: 4, noAir: true,\n      rampList: ${JSON.stringify(ramp)},\n      banks: ${JSON.stringify(banks)},\n    },\n`;
  js += `    skyTop: ${PAL.skyTop}, skyHor: ${PAL.skyHor}, fog: ${PAL.fog}, fogNear: 180, fogFar: 1700,\n    ground: ${PAL.ground}, grass: ${PAL.grass}, dirt: ${PAL.dirt}, road: ${PAL.road}, kerb1: ${PAL.kerb1}, kerb2: ${PAL.kerb2},\n    wall1: ${PAL.wall1}, wall2: ${PAL.wall2}, mount: ${PAL.mount}, sun: ${PAL.sun}, sunDir: ${JSON.stringify(PAL.sunDir)},\n`;
  js += `    hemiSky: 0xffffff, hemiGround: 0x8a7a66, hemiI: 1.5, sunI: 2.6, deco: '${s.deco}', treeCount: 1, treeCol: 0x4a8a3a, night: false, temp: 22, humidity: 0.45, wind: [2, 0.5], gripMul: 1, offroad: 0.6, offroadGrip: 0.8,\n  },\n`;
}
js += '};\n';
fs.writeFileSync('../../src/karts-real.js', js);
