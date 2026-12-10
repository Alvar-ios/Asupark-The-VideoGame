import * as THREE from 'three';
import { makeRetro } from './retro.js';
import { lp, lpBlock } from './loader.js';
import { ic } from './icons.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { THEMES, THEME_LIST } from './themes.js';
import { trackSvg } from './trackart.js';
import { waShare, inviteUrl, WA_ICON } from './share.js';
import { initLeagues } from './leagues.js';
import { createReplay } from './replay.js';
import { initHome } from './home.js';
import { initOnline } from './online.js';
import { initPwa } from './pwa.js';
import { initPush } from './push.js';
import { initUx, toastEl } from './ux.js';
import { initUiToggle } from './uimode.js';
import { createEconomy, itemById, ITEMS } from './economy.js';
import { buildPilot, pilotFit, STEER_TURN, SUIT_DEFAULT } from './pilot.js';
import { loadTrackModel } from './trackmodel.js';
import { packGhost, splitGhost } from './ghostlook.js';
import { watchUpdates } from './update.js';
import { initNews } from './news.js';
import { createBoxShow } from './box3d.js';
import { walletHtml } from './shop.js';
import { timeRows } from './times.js';
import { dailyKeyNow, pickDaily, createDaily, PRACTICE_LAPS, OFFICIAL_LAPS, DAILY_LOCK_DAY } from './daily.js';
import { buildTrack, ROAD_HALF, WALL, wrapPi, pointAt, rainAt } from './track.js';
import { CARS, GROUPS, AI_COLORS, makeCar, placeCar, stepCar, railStep, resetToTrack, gearInfo, isKartKind } from './car.js';
import { hashStr } from './rng.js';
import { buildSpeedProfile, aiInput, benchmark, aiType, AI_TOP } from './ai.js';
import { buildWorld, disposeScene, updateWind } from './world.js';
import { Sound } from './audio.js';
import { SONGS } from './music.js';
import { createGlobe, warmGlobe } from './globe.js';
import { addHeadlights, updateHeadlights } from './headlights.js';
import { SURF } from './surface.js';
import { Leaderboard } from './leaderboard.js';
import { loadBora, buildBora, boraReady } from './bora.js';
import { loadPorsche, buildPorsche, porscheReady } from './porsche.js';
import { Account } from './account.js';
import { initProfile } from './profile.js';
import { loadModelCar, buildModelCar, modelCarReady, MODEL } from './modelcars.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const LAPS = 3, H = 1 / 120, CS = 1; // Los modelos ya están preparados en escala aproximada real.
const MOBILE = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
document.body.classList.toggle('mobile', MOBILE);
const sound = new Sound();

// ---------- almacenamiento (puede no estar disponible) ----------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('dr.' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('dr.' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
};
const fmtS = (t) => (t == null ? '--' : t >= 60 ? fmt(t) : t.toFixed(3));
// Mario Circuit (todas las categorías), Spa en F1, Selva Amazónica, Madring (rediseñados el 9-11) y Fórmula 0 cambiaron de trazado: sus tiempos anteriores a cada cambio no cuentan
const cutOf = (trackKey, group) => (trackKey === 'prisma' || (trackKey === 'spa' && group === 'f1') ? '2026-11-04T00:00:00Z' : trackKey === 'magarigawa' ? '2026-11-10T23:54:00Z' : trackKey === 'madring' ? '2026-11-09T20:40:00Z' : trackKey === 'amazonas' ? '2026-11-09T17:32:00Z' : trackKey === 'karting' ? '2026-11-05T17:45:00Z' : trackKey === 'lider' ? '2026-11-27T12:08:14Z' : trackKey === 'misty' ? '2026-11-27T17:05:07Z' : null);
const oldLayout = (trackKey, group, at) => { const c = cutOf(trackKey, group); return !!c && (!at || Date.parse(at) < Date.parse(c)); };
const layoutSince = (trackKey, group) => cutOf(trackKey, group);
const fmt = (t) => { if (t == null || !isFinite(t)) return '--'; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };

// ---------- renderer ----------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const QUAL = { shadows: true };
function applyGfx() {
  const g = sel.gfx;
  pixelRatio = g === 'low' ? Math.min(BASE_PR, 0.75) : g === 'medium' ? Math.min(BASE_PR, 1.1) : BASE_PR;
  setShadows(g === 'low' ? false : true); resize();
}
function setShadows(on) {
  QUAL.shadows = on; renderer.shadowMap.enabled = on;
  if (S.scene) S.scene.traverse((o) => { if (o.isDirectionalLight) o.castShadow = on; if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); });
}
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const retro = makeRetro(renderer); // filtro retro de consola (circuitos con th.retro)
const BASE_PR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.75 : 2);
let pixelRatio = BASE_PR;
renderer.setPixelRatio(pixelRatio);
const camera = new THREE.PerspectiveCamera(65, 1, 0.5, 4000);
camera.up.set(0, 1, 0);
function resize() {
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();
// circuitos con estilo PS2: resolución interna baja (imagen suave de consola y mucho menos trabajo para la GPU) y exposición propia
function ps2View(th) {
  const pr = th && th.ps2 ? Math.min(pixelRatio, MOBILE ? 0.85 : 0.8) : pixelRatio, ex = (th && th.exposure) || 1.15;
  if (renderer.toneMappingExposure !== ex) renderer.toneMappingExposure = ex;
  if (renderer.getPixelRatio() !== pr) { renderer.setPixelRatio(pr); renderer.setSize(window.innerWidth, window.innerHeight, false); }
}

// ---------- pistas ----------
const tracks = [];
function addTrack(key, name, sub, seed, style, th) { const tr = buildTrack(seed, style); tracks.push({ key, name, sub, tr, th }); }
const dailyPool = (k) => (k < '2026-11-28' ? THEME_LIST.flatMap((id) => (id === 'castle' ? [] : id === 'misty' ? ['misty', 'mariocircuit'] : [id])) : THEME_LIST);
const pickFor = (k) => pickDaily(k, k === DAILY_LOCK_DAY ? ['madring'] : dailyPool(k).filter((id) => id !== 'lider' && id !== 'lemans' && id !== 'lumen' && id !== 'pop').filter((id) => (id !== 'misty' && id !== 'mariocircuit') || k >= '2026-11-27').filter((k) => (k !== 'madring' || k >= '2026-11-10') && (k !== 'magarigawa' || k >= '2026-11-11') && (k !== 'muralla' || k >= '2026-11-12') && (k !== 'rally' || k >= '2026-11-13') && (k !== 'palomring' || k >= '2026-11-14') && k !== 'italia'), () => ['kart']); // reto solo de karts: todos con la misma conducción
const dailyKey = dailyKeyNow(), dailyPick = pickFor(dailyKey);
// el reto de ese día cambió de circuito a mitad de jornada: fuera el progreso local y el fantasma del circuito anterior
if (dailyKey === DAILY_LOCK_DAY && !store.get('purge.daily-madring')) { try { localStorage.removeItem('dr.daily'); } catch (e) { /* sin almacenamiento */ } store.set('dr.dailyref', null); store.set('purge.daily-madring', true); }
{ const dth = THEMES[dailyPick.theme]; addTrack('daily', 'Reto del día', dth.sub, dth.seed, dth.style, dth); }
for (const k of THEME_LIST) addTrack(k, THEMES[k].name, THEMES[k].sub, THEMES[k].seed, THEMES[k].style, THEMES[k]);

const BASE_CAR = Math.max(0, CARS.findIndex((c) => c.id === dailyPick.car)); let DAILY_CAR = BASE_CAR; // el mismo coche y circuito para todos cada día (cambia a las 4:00 de Madrid)
const DEFAULT_CAR = Math.max(0, CARS.findIndex((car) => car.id === 'porsche'));
const sel = { track: 0, mode: 'tt', diff: 1, car: DEFAULT_CAR, autoGas: false, touchMode: 'halves', ctlV: 2, colors: {}, vol: { master: 1, music: 0.5, engine: 0.2 }, gfx: 'auto' };
const eco = createEconomy({ storage: localStorage, dayKey: () => dailyKeyNow(), unlockAll: () => unlockedByCode() });
const TEST_MODE = (() => { try { const q = new URLSearchParams(location.search).get('pruebas'); if (q === '1') localStorage.setItem('dr.test', '1'); else if (q === '0') localStorage.removeItem('dr.test'); return localStorage.getItem('dr.test') === '1'; } catch (_) { return false; } })();
// aspecto puesto en el kart: color o pintura, calcomanía, carrocería completa y mono del piloto
const skinOf = () => { const k = eco.look().kart; return k ? k.skin : null; };
const decalOf = () => { const d = eco.look().decal; return d ? d.decal : null; };
const lookSig = () => { const l = eco.look(); return ['paint', 'decal', 'kart', 'suit'].map((s) => (l[s] ? l[s].id : '')).join(','); };
// la cuenta con código lo tiene todo (para ver y probar el contenido)
const CODE_HASH = 2301914704, CODE_KEY = 'dr.all';
function unlockedByCode() { try { return localStorage.getItem(CODE_KEY) === '1'; } catch (_) { return false; } }
const finishOf = () => { const p = eco.look().paint; return p && p.finish !== 'gloss' ? p.finish : null; };
const missionEvent = (ev, data) => { for (const text of eco.track(ev, data)) toast('Misión completada: ' + text); };
const paintOf = (c) => { const sp = eco.look().paint; return sp ? sp.color : baseColorOf(c); };
const baseColorOf = (c) => '#' + new THREE.Color(c.color).getHexString(); // el rojo de serie
const kartNum = () => { const n = parseInt(sel.kartNum, 10); return n >= 0 && n <= 99 ? n : 7; };
const halvesOn = () => MOBILE && sel.touchMode === 'halves'; // el control por mitades solo existe en pantallas táctiles
const saved = store.get('sel'); if (saved && /^kart_/.test(saved.carId || '')) saved.carId = 'kart';
if (saved) { if (saved.kartNum != null) sel.kartNum = saved.kartNum; const savedCar = saved.carId ? CARS.findIndex((car) => car.id === saved.carId) : -1; sel.car = savedCar >= 0 ? savedCar : (saved.car === 0 ? DEFAULT_CAR : clamp(saved.car | 0, 0, CARS.length - 1)); sel.diff = clamp(saved.diff | 0, 0, 2); if (saved.mode) sel.mode = saved.mode; if (saved.track < tracks.length) sel.track = saved.track | 0; sel.autoGas = !!saved.autoGas; sel.touchMode = saved.touchMode === 'buttons' && saved.ctlV === 2 ? 'buttons' : 'halves'; sel.mute = !!saved.mute; sel.colors = saved.colors || {}; }
sel.mode = 'tt'; // sin rivales de IA: se corre contra el crono
// primer circuito real (tras el reto diario); una vez, la selección guardada vuelve al primero visible
const firstReal = Math.max(0, tracks.findIndex((t) => t.key !== 'daily'));
if (!store.get('purge.solo-karts')) { sel.track = firstReal; store.set('purge.solo-karts', true); }
if (tracks[sel.track] && tracks[sel.track].key === 'daily') sel.track = firstReal;
let D = null;
// una sola vez: se borran los tiempos locales de Mario Circuit y de Spa en F1, hechos con el trazado anterior
if (!store.get('purge.layout-2026-11-04')) {
  try {
    const f1Ids = new Set(CARS.filter((c) => c.group === 'f1').map((c) => c.id)), drop = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k || !k.startsWith('dr.')) continue;
      const s = k.slice(3), last = s.split('.').pop();
      if (/^(pb|best)\.prisma\./.test(s) || (/^(pb|best)\.spa\./.test(s) && (last === 'track' || last === 'g:f1' || f1Ids.has(last)))) drop.push(k);
    }
    drop.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* sin almacenamiento */ }
  store.set('purge.layout-2026-11-04', true);
}
// una sola vez: los tiempos locales de Madring se hicieron con otro trazado
if (!store.get('purge.madring-2026-11-09b')) {
  try {
    const drop = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && /^dr\.(pb|best)\.madring\./.test(k)) drop.push(k); }
    drop.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* sin almacenamiento */ }
  store.set('purge.madring-2026-11-09b', true);
}
// una sola vez: Magarigawa se ha reescalado y sus rectas son más cortas
if (!store.get('purge.magarigawa-scale')) {
  try {
    const drop = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && /^dr\.(pb|best)\.magarigawa\./.test(k)) drop.push(k); }
    drop.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* sin almacenamiento */ }
  store.set('purge.magarigawa-scale', true);
}
// una sola vez: tiempos de karts y del Ford GT Heritage (cambian de stats o de grupo), y récords de Karting y Asupark (trazado modificado)
if (!store.get('purge.records-2026-11-05')) {
  try {
    const drop = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k || !k.startsWith('dr.')) continue;
      const s = k.slice(3), last = s.split('.').pop();
      if (/^(pb|best)\.(karting|asupark)\./.test(s) || /^(pb|best)\./.test(s) && (last === 'kart' || last === 'fordgt' || last === 'g:karts')) drop.push(k);
    }
    drop.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* sin almacenamiento */ }
  store.set('purge.records-2026-11-05', true);
}
// una sola vez: Fórmula 0 se corre ahora en el sentido contrario, los tiempos anteriores ya no valen
if (!store.get('purge.f0-reverse-2026-11-05')) {
  try {
    const drop = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dr.') && /^(pb|best)\.karting\./.test(k.slice(3))) drop.push(k); }
    drop.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* sin almacenamiento */ }
  store.set('purge.f0-reverse-2026-11-05', true);
}
if (saved) { sel.raceMusic = !!saved.raceMusic; sel.music = saved.music !== false; if (['auto', 'high', 'medium', 'low'].includes(saved.gfx)) sel.gfx = saved.gfx; }

// ----- pilotos de la IA: nombre, país y nivel (de mejor a peor); en cada carrera se reparten al azar entre los coches rivales -----
const DRIVERS = [
  { code: 'SEN', name: 'Senna', flag: 'br', level: 1.0, helm: 'f4d000|1d9a4a|111827|1' }, { code: 'ALO', name: 'Alonso', flag: 'es', level: 0.97, helm: '1d6fd6|f4d000|111827|3' },
  { code: 'VER', name: 'Verstappen', flag: 'nl', level: 0.95, helm: 'ff6a00|0a2a6b|111827|2' }, { code: 'HAM', name: 'Hamilton', flag: 'gb', level: 0.93, helm: 'f4d000|111827|111827|2' },
  { code: 'FAN', name: 'Fangio', flag: 'it', level: 0.9, helm: 'c1121f|ffffff|111827|1' }, { code: 'QUE', name: 'Quesada', flag: 'es', level: 0.85, helm: '2a9d8f|f4a300|111827|3' },
  { code: 'PAL', name: 'Paloma', flag: 'es', level: 0.8, helm: '8e44ad|f9a8d4|111827|2' }, { code: 'PAT', name: 'Pati', flag: 'es', level: 0.76, helm: 'f4a300|ffffff|111827|1' },
  { code: 'TRA', name: 'Trakatrá', flag: 'pr', level: 0.72, helm: 'ff8c00|004dff|111827|3' }, { code: 'WOO', name: 'Woods', flag: 'us', level: 0.68, helm: '111827|22c55e|e5e7eb|2' },
];
const shuffled = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// ----- banderas (SVG propio: los emojis de bandera no se ven en Windows) -----
const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; return (cx + k * Math.cos(a)).toFixed(2) + ',' + (cy + k * Math.sin(a)).toFixed(2); }).join(' ');
const FLAGS = {
  ae: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#00732f"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect width="8" height="20" fill="#ff0000"/>',
  it: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  es: '<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>',
  mc: '<rect width="30" height="10" fill="#ce1126"/><rect y="10" width="30" height="10" fill="#f4f4f4"/>',
  be: '<rect width="10" height="20" fill="#1b1b1b"/><rect x="10" width="10" height="20" fill="#fdda24"/><rect x="20" width="10" height="20" fill="#ef3340"/>',
  at: '<rect width="30" height="20" fill="#ed2939"/><rect y="6.67" width="30" height="6.67" fill="#f4f4f4"/>',
  ma: '<rect width="30" height="20" fill="#c1272d"/><polygon points="' + starPts(15, 10.4, 5.6, 2.2) + '" fill="none" stroke="#006233" stroke-width="1.1"/>',
  ru: '<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#1c3f94"/><rect y="13.33" width="30" height="6.67" fill="#d52b1e"/>',
  sk: '<rect width="30" height="20" fill="#3d8fe0"/><circle cx="9" cy="14" r="5" fill="#fff"/><circle cx="15" cy="12" r="6" fill="#fff"/><circle cx="22" cy="14" r="5" fill="#fff"/><rect x="6" y="14" width="20" height="5" fill="#fff"/>',
  ke: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="5.4" fill="#111"/><rect y="7.3" width="30" height="5.4" fill="#bb0000"/><rect y="14.6" width="30" height="5.4" fill="#006600"/><ellipse cx="15" cy="10" rx="2.6" ry="5.2" fill="#bb0000"/><ellipse cx="15" cy="10" rx="1.2" ry="3.6" fill="#fff"/><rect x="14.6" y="4.6" width="0.8" height="10.8" fill="#111"/>',
  cn: '<rect width="30" height="20" fill="#de2910"/><polygon points="5.00,2.00 5.71,4.03 7.85,4.07 6.14,5.37 6.76,7.43 5.00,6.20 3.24,7.43 3.86,5.37 2.15,4.07 4.29,4.03" fill="#ffde00"/><polygon points="10.00,1.00 10.24,1.68 10.95,1.69 10.38,2.12 10.59,2.81 10.00,2.40 9.41,2.81 9.62,2.12 9.05,1.69 9.76,1.68" fill="#ffde00"/><polygon points="12.00,3.00 12.24,3.68 12.95,3.69 12.38,4.12 12.59,4.81 12.00,4.40 11.41,4.81 11.62,4.12 11.05,3.69 11.76,3.68" fill="#ffde00"/><polygon points="12.00,6.00 12.24,6.68 12.95,6.69 12.38,7.12 12.59,7.81 12.00,7.40 11.41,7.81 11.62,7.12 11.05,6.69 11.76,6.68" fill="#ffde00"/><polygon points="10.00,8.00 10.24,8.68 10.95,8.69 10.38,9.12 10.59,9.81 10.00,9.40 9.41,9.81 9.62,9.12 9.05,8.69 9.76,8.68" fill="#ffde00"/>',
  jp: '<rect width="30" height="20" fill="#f4f4f4"/><circle cx="15" cy="10" r="5.6" fill="#bc002d"/>',
  br: '<rect width="30" height="20" fill="#009c3b"/><polygon points="15,2.5 27,10 15,17.5 3,10" fill="#ffdf00"/><circle cx="15" cy="10" r="3.6" fill="#002776"/>',
  mx: '<rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#f4f4f4"/><rect x="20" width="10" height="20" fill="#ce1126"/><circle cx="15" cy="10" r="2.2" fill="#8c6a2a"/>',
  nl: '<rect width="30" height="7" fill="#ae1c28"/><rect y="6.67" width="30" height="6.67" fill="#f4f4f4"/><rect y="13.33" width="30" height="6.67" fill="#21468b"/>',
  gb: '<rect width="30" height="20" fill="#012169"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#f4f4f4" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#c8102e" stroke-width="1.5"/><rect x="12" width="6" height="20" fill="#f4f4f4"/><rect y="7" width="30" height="6" fill="#f4f4f4"/><rect x="13" width="4" height="20" fill="#c8102e"/><rect y="8" width="30" height="4" fill="#c8102e"/>',
  us: '<rect width="30" height="20" fill="#f4f4f4"/>' + [0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${i * 20 / 13}" width="30" height="${20 / 13}" fill="#b22234"/>`).join('') + '<rect width="13" height="10.8" fill="#3c3b6e"/>',
  pr: ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'].map((c, i) => `<rect y="${i * 20 / 6}" width="30" height="${20 / 6 + 0.1}" fill="${c}"/>`).join(''),
  fr: '<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#f4f4f4"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
  de: '<rect width="30" height="7" fill="#111"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/>',
  ie: '<rect width="10" height="20" fill="#169b62"/><rect x="10" width="10" height="20" fill="#f4f4f4"/><rect x="20" width="10" height="20" fill="#ff883e"/>',
  pl: '<rect width="30" height="10" fill="#f4f4f4"/><rect y="10" width="30" height="10" fill="#dc143c"/>',
  ar: '<rect width="30" height="20" fill="#74acdf"/><rect y="6.67" width="30" height="6.67" fill="#f4f4f4"/><circle cx="15" cy="10" r="1.8" fill="#f6b40e"/>',
  co: '<rect width="30" height="10" fill="#fcd116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#ce1126"/>',
  ro: '<rect width="10" height="20" fill="#002b7f"/><rect x="10" width="10" height="20" fill="#fcd116"/><rect x="20" width="10" height="20" fill="#ce1126"/>',
  ua: '<rect width="30" height="10" fill="#0057b7"/><rect y="10" width="30" height="10" fill="#ffd700"/>',
  se: '<rect width="30" height="20" fill="#006aa7"/><rect x="8" width="4" height="20" fill="#fecc00"/><rect y="8" width="30" height="4" fill="#fecc00"/>',
  pt: '<rect width="12" height="20" fill="#006600"/><rect x="12" width="18" height="20" fill="#ff0000"/><circle cx="12" cy="10" r="3.4" fill="#ffcc00"/>',
  ch: '<rect width="30" height="20" fill="#da291c"/><rect x="13" y="4" width="4" height="12" fill="#f4f4f4"/><rect x="9" y="8" width="12" height="4" fill="#f4f4f4"/>',
  pe: '<rect width="10" height="20" fill="#d91023"/><rect x="10" width="10" height="20" fill="#f4f4f4"/><rect x="20" width="10" height="20" fill="#d91023"/><circle cx="15" cy="10" r="1.7" fill="#c8a24a"/>',
};
const flagSvg = (c) => `<svg viewBox="0 0 30 20" aria-hidden="true">${FLAGS[c] || FLAGS.es}</svg>`;
// ----- cascos (SVG propio): base|franja|visera|dibujo, colores en hexadecimal sin # -----
let helmN = 0;
const HELM_DEF = 'e63946|ffffff|111827|1';
const helmetSvg = (h) => {
  const m = /^([0-9a-f]{6})\|([0-9a-f]{6})\|([0-9a-f]{6})\|([0-9])$/i.exec(String(h || HELM_DEF)) || /^([0-9a-f]{6})\|([0-9a-f]{6})\|([0-9a-f]{6})\|([0-9])$/i.exec(HELM_DEF);
  const [, b, st, v, pt] = m, id = 'hm' + (helmN++), pat = +pt;
  const shell = 'M3.2 17.5C3.2 9 9.2 3.4 16.6 3.4C24.6 3.4 29 9.4 29 17L29 22.4C29 24.2 27.7 25.4 25.9 25.4L10.6 25.4C6.3 25.4 3.2 22.4 3.2 17.5Z';
  let deco = '';
  if (pat === 1) deco = '<rect x="14" y="2" width="5" height="24" fill="#' + st + '"/>';
  else if (pat === 2) deco = '<rect x="2" y="19.6" width="28" height="2.6" fill="#' + st + '"/><rect x="2" y="5.4" width="28" height="1.6" fill="#' + st + '"/>';
  else if (pat === 3) deco = '<polygon points="13,2 18.5,2 23,26 17.5,26" fill="#' + st + '"/>';
  else if (pat === 4) deco = Array.from({ length: 18 }, (_, i) => ((i + Math.floor(i / 9)) % 2 ? '' : '<rect x="' + (2 + (i % 9) * 3.2) + '" y="' + (5 + Math.floor(i / 9) * 3.2) + '" width="3.2" height="3.2" fill="#' + st + '"/>')).join('');
  else if (pat === 5) deco = '<path d="M32 21C25 22 23 17 17 19C20 15 17 14 13 15C18 12 17 9 21 10C21 13 25 10 24 7C28 9 27 12 31 12Z" fill="#' + st + '"/>';
  else if (pat === 6) deco = '<polygon points="22,2 11,14 17,14 12,26 28,10 21,10 27,2" fill="#' + st + '"/>';
  else if (pat === 7) deco = '<rect x="16.5" y="2" width="16" height="26" fill="#' + st + '"/>';
  else if (pat === 8) deco = '<polygon points="20,4.500 21.800,9 26.500,9.300 22.900,12.300 24.100,17 20,14.400 15.900,17 17.100,12.300 13.500,9.300 18.200,9" fill="#' + st + '"/><rect x="2" y="20.500" width="28" height="1.800" fill="#' + st + '"/>';
  return `<svg viewBox="0 0 32 28" aria-hidden="true"><defs><clipPath id="${id}"><path d="${shell}"/></clipPath></defs><path d="${shell}" fill="#${b}"/><g clip-path="url(#${id})">${deco}<ellipse cx="19" cy="7.6" rx="7" ry="2.2" fill="#fff" opacity=".22"/><rect x="2" y="23.2" width="28" height="3" fill="#000" opacity=".28"/></g><path d="${shell}" fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9"/><path d="M3.4 13.4C8 11.6 15 11.7 20 13.4L19.4 19.6C14 20.4 8 20.1 4.2 19Z" fill="#${v}" stroke="rgba(0,0,0,.5)" stroke-width=".7"/><path d="M5.6 14.6C9 13.6 13.6 13.6 17 14.4" stroke="#fff" stroke-opacity=".5" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;
};
const playerDrv = () => ({ flag: lb.flag, helm: lb.helmet });
const drvOf = (c) => (c && c.isPlayer ? playerDrv() : c && c.driver) || null;
const drvIc = (d, sm) => d ? `<span class="flag${sm ? ' sm' : ''}">${flagSvg(d.flag)}</span><span class="hel${sm ? ' sm' : ''}">${helmetSvg(d.helm)}</span>` : '';
const FLAG_NAMES = { es: 'España', pt: 'Portugal', fr: 'Francia', de: 'Alemania', it: 'Italia', gb: 'Reino Unido', ie: 'Irlanda', nl: 'Países Bajos', be: 'Bélgica', ch: 'Suiza', at: 'Austria', pl: 'Polonia', ro: 'Rumanía', ua: 'Ucrania', se: 'Suecia', mc: 'Mónaco', us: 'Estados Unidos', mx: 'México', co: 'Colombia', ar: 'Argentina', br: 'Brasil', pe: 'Perú', ma: 'Marruecos', jp: 'Japón', pr: 'Orgullo' };
const COUNTRY = { lemans: ['fr', 'Francia'], lider: ['ru', 'Nóvaya Zariá'], misty: ['sk', 'Isla del faro'], castle: ['sk', 'Villa del castillo'], lumen: ['sk', 'Bahía Lumen'], pop: ['sk', 'Valle Pop'], pruebas: ['es', 'España'], monaco: ['mc', 'Mónaco'], spa: ['be', 'Bélgica'], valle: ['br', 'Brasil'], desierto: ['mx', 'México'], neon: ['jp', 'Japón'], nieve: ['ch', 'Suiza'], prisma: ['jp', 'Circuito Mario'], amazonas: ['pe', 'Perú'], karting: ['es', 'España'], asupark: ['es', 'España'], kartlos: ['ae', 'Kartlos'], madring: ['es', 'España'], magarigawa: ['jp', 'Japón'], muralla: ['cn', 'China'], rally: ['ke', 'Kenia'], palomring: ['sk', 'Palomar'], italia: ['it', 'Italia'] };
// circuitos de prueba (karts): pines de ficción en el globo
Object.assign(COUNTRY, { puerto: ['sk', 'Puerto Viejo'], mesa: ['sk', 'Mesa Roja'], olas: ['sk', 'Olas Doradas'], canon: ['sk', 'Cañón Azul'], huerta: ['sk', 'Huerta Clara'], molino: ['sk', 'Molino Verde'], bosque: ['sk', 'Bosque Negro'], faro: ['sk', 'Faro Norte'], cala: ['sk', 'Cala Sirena'], isla: ['sk', 'Isla Redonda'] });
const countryOf = (t) => COUNTRY[t.th.id] || COUNTRY[t.key] || COUNTRY.pruebas;
function drawPreview(cv, tr, th, w = 300, h = 130, kw = 1) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), x = cv.getContext('2d');
  cv.width = w * dpr; cv.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9;
  for (let i = 0; i < tr.N; i += 4) { mnx = Math.min(mnx, tr.X[i]); mxx = Math.max(mxx, tr.X[i]); mnz = Math.min(mnz, tr.Z[i]); mxz = Math.max(mxz, tr.Z[i]); }
  const sc = Math.min((w - 24) / (mxx - mnx), (h - 24) / (mxz - mnz));
  const ox = (w - (mxx - mnx) * sc) / 2 - mnx * sc, oz = (h - (mxz - mnz) * sc) / 2 - mnz * sc;
  x.lineJoin = x.lineCap = 'round';
  const path = () => { x.beginPath(); for (let i = 0; i < tr.N; i += 3) { const px = tr.X[i] * sc + ox, pz = tr.Z[i] * sc + oz; i ? x.lineTo(px, pz) : x.moveTo(px, pz); } x.closePath(); };
  x.strokeStyle = '#000'; x.lineWidth = 9 * kw; path(); x.stroke();
  x.strokeStyle = '#' + new THREE.Color(th.night ? th.kerb1 : th.road).lerp(new THREE.Color(0xffffff), 0.55).getHexString(); x.lineWidth = 6 * kw; path(); x.stroke();
  x.fillStyle = '#ffc928'; x.beginPath(); x.arc(tr.X[0] * sc + ox, tr.Z[0] * sc + oz, 4.5 * kw, 0, 7); x.fill();
  for (const r of tr.ramps) { const i = Math.floor(r.s0) % tr.N; x.fillStyle = '#ff8a00'; x.fillRect(tr.X[i] * sc + ox - 3, tr.Z[i] * sc + oz - 3, 6, 6); }
}

const groupOf = (c) => GROUPS.find((g) => g.id === c.group) || GROUPS[1];
const envLabel = (t) => t.th.envName || (t.th.weather === 'rain' ? 'lluvia' : t.th.surface === 'snow' ? 'nieve' : t.th.surface === 'dirt' ? 'tierra' : 'asfalto seco');
const narrowMenu = () => window.innerWidth <= 760;
function setView(v) {
  $('menu').dataset.view = v; if (v !== 'garage') sound.stopPreview();
  $('flyout').hidden = v === 'home';
  $('viewTracks').hidden = v !== 'tracks'; $('viewGarage').hidden = v !== 'garage';
  $('flyTitle').textContent = v === 'garage' ? 'Garaje' : 'Circuito';
  $('pickTrack').classList.toggle('on', v === 'tracks'); $('pickCar').classList.toggle('on', v === 'garage');
  $('flyout').scrollTop = 0; $('menu').querySelector('.menu-scroll').scrollTop = 0;
}
$('pickTrack').onclick = () => setView($('menu').dataset.view === 'tracks' ? 'home' : 'tracks');
$('pickCar').onclick = () => { if ($('menu').dataset.view === 'garage') { setView('home'); return; } sel.group = groupOf(CARS[sel.car]).id; buildMenu(); setView('garage'); };
$('flyClose').onclick = () => setView('home');
window.addEventListener('keydown', (e) => { if (S.state === 'menu' && $('menu').dataset.view === 'tracks' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { $(e.code === 'ArrowLeft' ? 'stPrev' : 'stNext').click(); e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && S.state === 'menu' && $('menu').dataset.view !== 'home') { setView('home'); e.stopPropagation(); } }, true);
const MAP_LL = { lemans: [47.95, 0.21], lider: [56.2, 40.1], misty: [48.5, -28], castle: [33, -40], lumen: [30, -35], pop: [36, -45], pruebas: [36.7, -6.0], monaco: [43.74, 7.42], spa: [51.0, 5.6], valle: [-23.7, -46.7], desierto: [19.4, -99.1], neon: [35.7, 139.7], prisma: [34.7, 135.5], nieve: [47.1, 8.6], amazonas: [-12.0, -77.0], karting: [42.4, -1.2], asupark: [38.4, -3.2], kartlos: [25.2, 55.3], madring: [40.47, -3.6], magarigawa: [35.05, 139.92], muralla: [40.43, 116.57], rally: [-0.4, 36.9], palomring: [58, -34], italia: [45.99, 9.26] };
Object.assign(MAP_LL, { puerto: [20, -60], mesa: [24, -64], olas: [28, -68], canon: [32, -72], huerta: [36, -76], molino: [20, -80], bosque: [24, -84], faro: [28, -88], cala: [32, -92], isla: [36, -96] });
Object.assign(COUNTRY, { genk: ['be', 'Bélgica'], fagnes: ['be', 'Bélgica'], 'mika-salo': ['fi', 'Finlandia'] });
Object.assign(MAP_LL, { genk: [50.99, 5.56], fagnes: [50.11, 4.57] });
const CONTS = [{ id: 'eu', name: 'Europa', ll: [46, 8], z: 2.35, ids: ['pruebas', 'monaco', 'spa', 'nieve', 'karting', 'asupark', 'madring', 'italia', 'lider', 'lemans'] }, { id: 'am', name: 'América', ll: [-2, -72], z: 3.0, ids: ['valle', 'desierto', 'amazonas'] }, { id: 'as', name: 'Asia', ll: [31, 96], z: 3.6, ids: ['neon', 'prisma', 'kartlos', 'magarigawa', 'muralla'] }, { id: 'af', name: 'África', ll: [2, 24], z: 2.7, ids: ['rally'] }, { id: 'sk', name: 'Cielo', ll: [58, -34], z: 3.2, ids: ['palomring'] }];
const contOf = (t) => CONTS.find((c) => c.ids.includes(t.th.id)) || CONTS[0];
let globe = null, wmCont = null, wmWorld = false;
function buildMap() {
  const cur = tracks[sel.track], activeC = wmCont && CONTS.some((c) => c.id === wmCont) ? CONTS.find((c) => c.id === wmCont) : contOf(cur);
  if (!globe) globe = createGlobe($('worldMap'));
  const pick = (i) => { sel.track = i; sel.carId = CARS[sel.car].id; wmCont = contOf(tracks[i]).id; store.set('sel', sel); buildMenu(); };
  const here = tracks.map((t, i) => [t, i]).filter(([t]) => t.key !== 'daily' && contOf(t) === activeC);
  globe.focus(activeC.ll[0], activeC.ll[1], activeC.z);
  globe.setPins(tracks.map((t, i) => t.key === 'daily' ? null : t).map((t, i) => !t ? null : { t, i }).filter(Boolean).map(({ t, i }) => { const ll = MAP_LL[t.th.id] || MAP_LL.pruebas, daily = t.key === 'daily'; return { lat: ll[0] + (daily ? .7 : 0), lon: ll[1] + (daily ? .9 : 0), on: i === sel.track, title: t.name, label: t.name.replace(/, .*$/, '').replace(/^Circuito de /, ''), html: flagSvg(countryOf(t)[0]), onClick: () => pick(i) }; }));
  $('contPanel').innerHTML = `<div class="cp-tabs">${CONTS.map((c) => `<button type="button" data-c="${c.id}" class="${c === activeC ? 'on' : ''}">${c.name}</button>`).join('')}</div>` + here.map(([t, i]) => `<button type="button" class="cp-row${i === sel.track ? ' on' : ''}" data-i="${i}"><span class="flag">${flagSvg(countryOf(t)[0])}</span><span>${t.key === 'daily' ? 'Pista del día' : t.name}<small>${countryOf(t)[1]}, ${(t.tr.len / 1000).toFixed(1)} km</small></span>${t.key === 'daily' ? '<b>' + ic('star') + '</b>' : ''}</button>`).join('');
  $('contPanel').querySelectorAll('.cp-tabs button').forEach((b) => { b.onclick = () => { wmCont = b.dataset.c; buildMap(); }; });
  $('contPanel').querySelectorAll('.cp-row').forEach((b) => { b.onclick = () => pick(+b.dataset.i); });
  const t = tracks[sel.track], [cc, cname] = countryOf(t), env = envLabel(t); let best = null; for (const cc2 of CARS) { const r = store.get('pb.' + t.key + '.' + t.tr.seed + '.' + cc2.id); if (r && r.lap != null && (!best || r.lap < best.lap)) best = r; }
  $('trHero').innerHTML = `<div class="trh-map"><canvas id="trCv"></canvas></div><div class="trh-info">${t.th.logo ? `<img class="trh-logo" src="./assets/logos/${t.th.logo}.webp" alt="${t.name}">` : ''}<em><span class="flag">${flagSvg(cc)}</span>${cname}</em><h2>${t.name}</h2><p>${t.sub}</p><div class="trh-chips"><span>${(t.tr.len / 1000).toFixed(2)} km</span><span>${env}</span>${best ? `<span class="pb">Tu mejor ${fmt(best.lap)}</span>` : ''}</div><button type="button" id="wmGo">ELEGIR ESTE CIRCUITO</button></div>`;
  drawPreview($('trCv'), t.tr, t.th, 520, 280, 1.5);
  $('wmGo').onclick = () => setView('home');
}
// interruptores de Ajustes
function setSwitch(id, on) { const b = $(id); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }
function buildMenu() {
  { const t0 = tracks[sel.track], c0 = CARS[sel.car]; if (!sel.group) sel.group = groupOf(c0).id;
    $('pickTrackName').textContent = t0.name; $('pickTrackSub').textContent = `${countryOf(t0)[1]}, ${(t0.tr.len / 1000).toFixed(1)} km, ${envLabel(t0)}`; $('pickTrackFlag').innerHTML = flagSvg(countryOf(t0)[0]);
    $('pickCarName').textContent = c0.name; $('pickCarSub').textContent = groupOf(c0).name; $('pickCarImg').src = `./assets/thumbs/${c0.id}.webp`; }
  if (D) D.refresh && D.refresh();
  buildMap(); updateNowPlaying(); renderHomeBoard();
  const tl = $('trackList'); tl.innerHTML = '';
  $('stPrev').onclick = () => { do sel.track = (sel.track + tracks.length - 1) % tracks.length; while (tracks[sel.track].key === 'daily'); sel.carId = CARS[sel.car].id; store.set('sel', sel); buildMenu(); };
  $('stNext').onclick = () => { do sel.track = (sel.track + 1) % tracks.length; while (tracks[sel.track].key === 'daily'); sel.carId = CARS[sel.car].id; store.set('sel', sel); buildMenu(); };
  const dailyTrack = tracks.find((t) => t.key === 'daily');
  tracks.forEach((t, i) => {
    if (t.key === 'daily') return;
    const d = document.createElement('div'); d.className = 'card track-card' + (i === sel.track ? ' on' : '');
    const environment = t.th.weather === 'rain' ? ['rain', 'Lluvia'] : t.th.surface === 'snow' ? ['snow', 'Nieve'] : t.th.surface === 'dirt' ? ['dirt', 'Tierra'] : ['dry', 'Asfalto seco'];
    let best = null; for (const cc of CARS) { const r = store.get('pb.' + t.key + '.' + t.tr.seed + '.' + cc.id); if (r && r.lap != null && (!best || r.lap < best.lap)) best = { ...r, car: cc }; }
    const [cc, cname] = countryOf(t), st = streakInfo();
    d.innerHTML = `<div class="tc-head"><span class="flag">${flagSvg(cc)}</span><span class="cty">${cname}</span><span class="tc-len">${(t.tr.len / 1000).toFixed(1)} km</span></div><canvas></canvas><b>${t.name}</b><small class="track-sub">${t.sub}</small><div class="tc-foot"><span class="track-env ${environment[0]}">${environment[1]}</span>${[...new Set((t.tr.zones || []).map((z) => (z.type === 'dry' ? 'asphalt' : z.type)))].filter((k) => k !== (t.th.surface === 'snow' ? 'snow' : t.th.surface === 'dirt' ? 'dirt' : '')).map((k) => `<span class="track-env zone">${SURF[k].name[0] + SURF[k].name.slice(1).toLowerCase()}</span>`).join('')}${t.key === 'daily' ? `<span class="tag-daily">${st.done ? 'Hecho hoy' : st.n ? 'Racha ' + st.n + ' d' : 'Reto de hoy'}</span>` : ''}</div><div class="rec">${best ? medalTag(best.lap, (benchFor(t, best.car) || {}).lap) + 'Mejor ' + fmt(best.lap) + ', ' + best.car.name.split(' ')[0] : '&nbsp;'}</div>`;
    drawPreview(d.querySelector('canvas'), t.tr, t.th);
    d.onclick = () => { sel.track = i; sel.carId = CARS[sel.car].id; store.set('sel', sel); buildMenu(); if (narrowMenu()) setView('home'); };
    tl.appendChild(d);
  });
  requestAnimationFrame(() => { const on = tl.querySelector('.on'); if (on && !$('viewTracks').hidden) tl.scrollTo({ left: on.offsetLeft - tl.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' }); });
  const gt = $('groupTabs'); gt.innerHTML = '';
  for (const g of GROUPS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = g.name; b.className = g.id === sel.group ? 'on' : ''; b.onclick = () => { sel.group = g.id; buildMenu(); }; gt.appendChild(b); }
  const cl = $('carList'); cl.innerHTML = '';
  CARS.forEach((c, i) => {
    if (c.group !== sel.group) return;
    const d = document.createElement('div'); d.className = 'card car-card' + (i === sel.car ? ' on' : '');
    const hex = new THREE.Color(paintOf(c)).lerp(new THREE.Color(0xffffff), 0.32).getStyle();
    d.innerHTML = `<img class="cthumb" src="./assets/thumbs/${c.id}.webp" alt=""><em class="brand">${c.brand || ''}</em><b style="color:${hex}">${c.name}</b><small>${c.desc}</small>` + [['VEL', c.vmax / 70, Math.round(c.vmax * 3.6) + ' km/h'], ['ACEL', c.accel / 18, c.accel.toFixed(1)], ['GIRO', c.yaw / 4.2, c.yaw.toFixed(1)], ['AGARRE', c.grip / 20, c.grip.toFixed(1)]].map(([n, v, num]) => `<div class="stat">${n}<i><s style="width:${clamp(v, 0.06, 1) * 100}%;background:${hex}"></s></i><b>${num}</b></div>`).join('');
    d.querySelector('img').onerror = (e) => { e.target.style.display = 'none'; };
    d.onclick = () => { sel.car = i; sel.carId = c.id; store.set('sel', sel); buildMenu(); sound.init(); sound.enginePreview(c.id); };
    cl.appendChild(d);
  });
  if (!cl.children.length) cl.innerHTML = '<p class="soon">Próximamente: nuevos coches en este grupo.</p>';
  $('diffWrap').style.display = sel.mode === 'race' ? '' : 'none'; $('modeInfo').textContent = { tt: 'Salida lanzada y vueltas ilimitadas: persigue el récord de tu grupo.', race: 'Carrera rápida: 3 vueltas contra 3 rivales.', gp: 'Gran Premio: 3 vueltas de clasificación y 5 de carrera contra 5 pilotos. Sales en la posición que consigas.' }[sel.mode] || '';
  for (const b of $('modeSel').children) b.classList.toggle('on', b.dataset.v === sel.mode);
  for (const b of $('diffSel').children) b.classList.toggle('on', +b.dataset.v === sel.diff);
  buildPaints(); sound.setMuted(!!sel.mute);
  setSwitch('sndBtn', !sel.mute); setSwitch('musicOnBtn', sel.music !== false); setSwitch('raceMusicBtn', !!sel.raceMusic); setSwitch('autoGas', !!sel.autoGas);
}
$('raceMusicBtn').onclick = () => { sel.raceMusic = !sel.raceMusic; store.set('sel', sel); buildMenu(); };
// volumen fijo y estándar: motor al 20 % y música al 50 %; solo se elige si suena la música
const applyVol = () => { sel.vol = { master: 1, music: sel.music === false ? 0 : 0.5, engine: 0.2 }; sound.setVolumes(sel.vol); };
$('musicOnBtn').onclick = () => { sel.music = sel.music === false; store.set('sel', sel); sound.init(); applyVol(); buildMenu(); updateNowPlaying(); };
$('sndBtn').onclick = () => { sel.mute = !sel.mute; store.set('sel', sel); buildMenu(); };
function buildPaints() {
  const box = $('paints'); box.innerHTML = '';
  const car = CARS[sel.car], cur = paintOf(car).toLowerCase();
  const kc = $('kartCfg'); kc.hidden = !car.freeColor;
  if (car.freeColor) { $('kartColor').value = cur; if (document.activeElement !== $('kartNum')) $('kartNum').value = kartNum();
    $('kartColor').oninput = (e) => { sel.colors[car.id] = e.target.value; store.set('sel', sel); MP.key = ''; };
    $('kartColor').onchange = () => buildMenu();
    $('kartNum').oninput = (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 2); e.target.value = v; sel.kartNum = v === '' ? 7 : +v; store.set('sel', sel); MP.key = ''; }; }
  if (car.nopaint || !car.paints) { $('paintName').textContent = 'Librea original'; return; }
  car.paints.forEach(([n, hex]) => { const b = document.createElement('button'); b.className = 'sw' + (hex.toLowerCase() === cur ? ' on' : ''); b.style.background = hex; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { sel.colors[car.id] = hex; store.set('sel', sel); buildMenu(); }; box.appendChild(b); });
  $('paintName').textContent = (car.paints.find((p) => p[1].toLowerCase() === cur) || car.paints[0])[0];
}
$('autoGas').onclick = () => { sel.autoGas = !sel.autoGas; buildMenu(); };
// control por mitades: toca a la izquierda para girar a la izquierda y a la derecha para girar a la derecha (el acelerador va solo)
const applyCtl = () => { document.body.classList.toggle('halves-mode', halvesOn()); const b = $('ctlMode'); if (b) { b.classList.toggle('on', sel.touchMode === 'halves'); b.querySelector('b').textContent = sel.touchMode === 'halves' ? 'Media pantalla' : 'Botones'; } };
$('ctlMode').onclick = () => { sel.touchMode = sel.touchMode === 'halves' ? 'buttons' : 'halves'; store.set('sel', sel); applyCtl(); };
applyCtl();
{
  // el freno (#hB) es un pulsador aparte: se puede mantener mientras se gira con la otra mano
  const hz = $('halves'), hb = $('hB'), hbL = $('hBL'), hold = new Map(), hx = new Map(), hbrk = new Set();
  const hUpd = () => { let l = 0, r = 0; for (const [id, v] of hold) { if (v < 0) l = 1; else r = 1; const x = hx.get(id); if (x != null) $(v < 0 ? 'hL' : 'hR').style.setProperty('--x', (v < 0 ? x : x - window.innerWidth / 2) + 'px'); } input.touch.l = l; input.touch.r = r; input.touch.b = hbrk.size ? 1 : 0; $('hL').classList.toggle('on', !!l); $('hR').classList.toggle('on', !!r); hbL.classList.toggle('on', hbrk.size > 0); hb.classList.toggle('on', hbrk.size > 0); };
  hz.addEventListener('pointerdown', (e) => {
    e.preventDefault(); sound.init(CARS[sel.car].id);
    if (e.target.closest && e.target.closest('#hB,#hBL')) hbrk.add(e.pointerId);
    else { hold.set(e.pointerId, e.clientX < window.innerWidth / 2 ? -1 : 1); hx.set(e.pointerId, e.clientX); }
    try { hz.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
    hUpd();
  });
  hz.addEventListener('pointermove', (e) => { if (hold.has(e.pointerId)) { hold.set(e.pointerId, e.clientX < window.innerWidth / 2 ? -1 : 1); hx.set(e.pointerId, e.clientX); hUpd(); } });
  const up = (e) => { hold.delete(e.pointerId); hx.delete(e.pointerId); hbrk.delete(e.pointerId); hUpd(); };
  hz.addEventListener('pointerup', up); hz.addEventListener('pointercancel', up); hz.addEventListener('lostpointercapture', up);
  // iPhone: sin menú «Copiar», lupa ni selección al mantener el dedo
  for (const ev of ['touchstart', 'touchmove']) hz.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  for (const ev of ['selectstart', 'gesturestart', 'contextmenu']) hz.addEventListener(ev, (e) => e.preventDefault());
}
$('fsBtn').onclick = () => { try { const e = document.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen).call(e); } catch (_) {} try { screen.orientation.lock('landscape').catch(() => {}); } catch (_) {} };
$('modeSel').onclick = (e) => { if (e.target.dataset.v) { sel.mode = e.target.dataset.v; buildMenu(); } };
$('diffSel').onclick = (e) => { if (e.target.dataset.v) { sel.diff = +e.target.dataset.v; buildMenu(); } };

// ---------- modelos de coche ----------
const CARTOON = new Set(CARS.filter((c) => c.group === 'cartoon').map((c) => c.kind));
function buildCarMesh(color, kind, lod = 'lo', num = 7, finish = null, decal = null) {
  let b;
  if (MODEL[kind]) {
    if (!modelCarReady(kind, lod)) throw new Error(`El modelo ${kind} (${lod}) no est? cargado`);
    b = buildModelCar(kind, color, lod, num, finish, decal);
  } else if (kind === 'porsche') {
    if (!porscheReady(lod)) throw new Error(`El modelo Porsche (${lod}) no est? cargado`);
    b = buildPorsche(color, lod);
  } else if (kind === 'bora') {
    if (!boraReady(lod)) throw new Error(`El modelo VW Bora (${lod}) no est? cargado`);
    b = buildBora(color, lod);
  } else throw new Error(`No existe un modelo real para ${kind}`);
  b.root.scale.setScalar(CS * (kind === 'bora' ? 0.97 : 0.98) * (CARTOON.has(kind) ? 0.8 : 1)); // los cartoon, más chiquitillos
  return b;
}

// el kart del jugador con todo lo que lleva puesto, piloto incluido. `o` permite enseñar otra carrocería (garaje)
const loadSkin = (skin) => (skin ? loadModelCar('skin_' + skin, ['lo']) : Promise.resolve());
const peerLook = (pl) => {
  const it = (id) => (id ? itemById(id) : null), L = pl.look || {}, kart = it(L.kart), paint = it(L.paint), decal = it(L.decal), suit = it(L.suit);
  return { skin: kart ? kart.skin : null, paint: paint ? paint.color : pl.color || null, finish: paint && paint.finish !== 'gloss' ? paint.finish : null, decal: decal ? decal.decal : null, num: pl.num != null ? pl.num : 7, helmet: pl.helm || 'classic', suit: suit ? suit.suit : SUIT_DEFAULT };
};
function buildPlayerKart(lod, o = {}) {
  const type = CARS[0], skin = o.skin !== undefined ? o.skin : skinOf(), num = o.num != null ? o.num : kartNum();
  const m = skin && modelCarReady('skin_' + skin, 'lo') ? buildCarMesh(0xffffff, 'skin_' + skin, 'lo', num) : buildCarMesh(o.paint || paintOf(type), type.kind, lod, num, o.finish !== undefined ? o.finish : finishOf(), o.decal !== undefined ? o.decal : decalOf());
  if (o.pilot !== false) {
    const worn = eco.look().suit, fit = pilotFit(skin);
    m.pilot = buildPilot({ helmet: o.helmet || lb.helmet, suit: o.suit || (worn ? worn.suit : SUIT_DEFAULT), fit });
    m.pilot.turn = m.steer || fit.cockpit ? STEER_TURN : 0.6; // con el volante fijo, las manos giran menos para no despegarse
    m.tilt.add(m.pilot.root);
  }
  return m;
}

// fantasma: una sola silueta translúcida. Un pase previo escribe la profundidad sin pintar y el pase de color solo pinta la superficie más cercana,
// así no se transparenta el interior (asientos, motor, cristales) de ningún modelo.
function ghostLabel(root, name, gold) { // nombre del piloto flotando translúcido sobre el fantasma
  if (!name) return;
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 64; const x = cv.getContext('2d');
  x.font = '700 34px "KartDisplay",Impact,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const txt = (gold ? '♛ ' : '') + String(name).slice(0, 20); x.fillStyle = gold ? '#ffd34e' : '#cfeaff'; x.fillText(txt, 160, 34);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
  sp.scale.set(3.4, 0.68, 1); sp.position.set(0, 2.1, 0); sp.renderOrder = 5; sp.name = 'ghostLabel'; root.add(sp);
}
function makeGhost(root, gold, name) {
  ghostLabel(root, name, gold);
  const color = new THREE.MeshLambertMaterial({ color: gold ? 0xffd34e : 0xbfe4ff, emissive: gold ? 0x7a5a10 : 0x2a4a66, transparent: true, opacity: gold ? 0.5 : 0.4, depthWrite: false });
  const pre = new THREE.MeshBasicMaterial({ colorWrite: false });
  const meshes = []; root.traverse((o) => { if (o.isMesh && o.name !== 'ghostLabel') meshes.push(o); });
  for (const o of meshes) {
    o.castShadow = false; o.receiveShadow = false;
    const d = new THREE.Mesh(o.geometry, pre); d.renderOrder = 1; d.castShadow = false; d.position.copy(o.position); d.quaternion.copy(o.quaternion); d.scale.copy(o.scale); o.parent.add(d);
    // translúcido pero con sus propios colores y dibujos, con un velo azul (tú) o dorado (el mejor)
    const tint = (m) => {
      if (!m || !m.color) return color;
      const n = m.clone(); if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) { n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; }
      n.transparent = true; n.opacity = gold ? 0.55 : 0.46; n.depthWrite = false; n.alphaTest = 0;
      if (n.emissive) { n.emissive.setHex(gold ? 0x7a5a10 : 0x28506e); n.emissiveMap = null; n.emissiveIntensity = 1; }
      return n;
    };
    o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material); o.renderOrder = 2;
  }
}

// ---------- partículas ----------
class Particles {
  constructor(scene, max = MOBILE ? 320 : 1400) {
    this.max = max; this.i = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max); this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.a0 = new Float32Array(max); this.drag = new Float32Array(max); this.grav = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { k: { value: 600 } },
      vertexShader: 'attribute float size; attribute float alpha; attribute vec3 color; varying float vA; varying vec3 vC; uniform float k; void main(){ vA=alpha; vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize = size*k/max(0.5,-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.12,d)*vA; if(a<0.01) discard; gl_FragColor=vec4(vC,a); }',
    });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; scene.add(this.pts);
    for (let k = 0; k < max; k++) { this.life[k] = 0; this.pos[k * 3 + 1] = -999; }
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a = 0.6, drag = 1.5, grav = 0) {
    const k = this.i; this.i = (this.i + 1) % this.max;
    this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z;
    this.vel[k * 3] = vx; this.vel[k * 3 + 1] = vy; this.vel[k * 3 + 2] = vz;
    this.life[k] = this.maxLife[k] = life; this.s0[k] = s0; this.s1[k] = s1; this.col[k * 3] = r; this.col[k * 3 + 1] = g; this.col[k * 3 + 2] = b; this.a0[k] = a; this.drag[k] = drag; this.grav[k] = grav;
  }
  update(dt) {
    for (let k = 0; k < this.max; k++) {
      if (this.life[k] <= 0) { this.alpha[k] = 0; this.size[k] = 0; continue; }
      this.life[k] -= dt;
      const t = 1 - this.life[k] / this.maxLife[k], dm = Math.exp(-this.drag[k] * dt);
      this.vel[k * 3] *= dm; this.vel[k * 3 + 1] = this.vel[k * 3 + 1] * dm - this.grav[k] * dt; this.vel[k * 3 + 2] *= dm;
      this.pos[k * 3] += this.vel[k * 3] * dt; this.pos[k * 3 + 1] += this.vel[k * 3 + 1] * dt; this.pos[k * 3 + 2] += this.vel[k * 3 + 2] * dt;
      this.size[k] = lerp(this.s0[k], this.s1[k], t); this.alpha[k] = this.a0[k] * (1 - t) * (t < 0.1 ? t * 10 : 1);
    }
    const g = this.pts.geometry;
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = g.attributes.alpha.needsUpdate = true;
  }
}

// ---------- estado de la carrera ----------
const S = {
  state: 'menu', trackInfo: null, tr: null, th: null, world: null, scene: null, cars: [], player: null, prof: {}, acc: 0, t: 0, cd: 0, lastCount: 4,
  shake: 0, camKick: 0, camYaw: 0, camY: 0, camMode: 0, particles: null, skid: null, skidI: 0, mini: null, ghostMesh: null, ghostRec: [], ghostBest: null, bestLap: null, finishOrder: [], msgT: 0, wrongT: 0, step: 0, flash: 0, raceNo: 0, mode: 'tt', laps: 3, nRiv: 3, gp: null,
};
const input = { keys: new Set(), touch: { l: 0, r: 0, g: 0, b: 0, d: 0 } };
const inp = { steer: 0, throttle: 0, brake: 0, drift: false };
const tmpP = { x: 0, y: 0, z: 0, tx: 0, tz: 1 };

function clearRace() {
  if (S.scene) { disposeScene(S.scene); S.scene = null; }
  S.cars = []; S.player = null; S.particles = null; S.skid = null; S.ghostMesh = null; S.ghostGold = null; S.ghostBestGold = null; S.world = null; S.raceScene = false;
}
// ----- escenario vivo del menú: la pista elegida con el coche girando -----
const _sunV = new THREE.Vector3();
function followSun(world, x, y, z) {
  const sun = world && world.sun; if (!sun || !sun.castShadow) return;
  sun.target.position.set(x, y, z); sun.position.copy(sun.userData.dir).multiplyScalar(sun.userData.dist || 110).add(sun.target.position);
  sun.target.updateMatrixWorld();
}

// ----- medallas, racha diaria y clasificación (local; preparado para sustituir por servidor) -----
const todayKey = () => { const d = new Date(); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };
const yesterdayKey = () => { const d = new Date(Date.now() - 864e5); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };
function medalFor(t, bench) { if (t == null || !bench) return ''; const r = t / bench; return r <= 1.05 ? 'ORO' : r <= 1.12 ? 'PLATA' : r <= 1.25 ? 'BRONCE' : ''; }
const medalTag = (t, bench) => { const m = medalFor(t, bench); return m ? `<span class="medal ${m.toLowerCase()}">${m}</span>` : ''; };
function streakInfo() { const st = store.get('streak') || { last: null, n: 0 }; if (st.last !== todayKey() && st.last !== yesterdayKey()) return { n: 0, done: false }; return { n: st.n, done: st.last === todayKey() }; }
function markDaily() {
  if (S.trackInfo.key !== 'daily') return;
  const st = store.get('streak') || { last: null, n: 0 }, t = todayKey();
  if (st.last === t) return;
  store.set('streak', { last: t, n: st.last === yesterdayKey() ? st.n + 1 : 1 });
  showMsg('Reto diario completado', 1800, 'cy');
}
const lb = new Leaderboard();
const acc = new Account(lb);
const trackIdOf = (ti) => (ti.key === 'daily' ? 'daily:' + ti.tr.seed : ti.key);
const carName = (id) => (CARS.find((c) => c.id === id) || { name: id }).name;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const groupIdOfCar = (id) => { const c = CARS.find((x) => x.id === id); return c ? c.group : 'otros'; };
const groupName = (id) => (GROUPS.find((g) => g.id === id) || { name: 'Otros' }).name;
// tus mejores tiempos guardados en este dispositivo, por coche
function localRows(ti) {
  const rows = [];
  for (const c of CARS) { const r = store.get('pb.' + ti.key + '.' + ti.tr.seed + '.' + c.id); if (r && r.lap != null) rows.push({ key: 'yo', name: lb.name, carId: c.id, ms: Math.round(r.lap * 1000), you: true }); }
  return rows;
}
// mejor tiempo de cada piloto dentro del conjunto filtrado
function rankRows(rows, pred) {
  const seen = new Set(), out = [];
  for (const r of rows.filter(pred).sort((a, b) => a.ms - b.ms)) { if (seen.has(r.key)) continue; seen.add(r.key); out.push({ ...r }); }
  out.forEach((r, i) => { r.rank = i + 1; }); return out;
}
async function getRows(ti) {
  const res = await lb.all(trackIdOf(ti));
  if (!res.remote || res.error) return { rows: localRows(ti).filter((r) => !oldLayout(ti.key, groupIdOfCar(r.carId), null)), online: false, error: !!res.error };
  return { rows: res.rows.filter((r) => !oldLayout(ti.key, groupIdOfCar(r.carId), r.at)), online: true };
}
const topWithMe = (list, n) => list.filter((r) => r.rank <= n || r.you);
const benchFor = (ti, type) => benchmark(ti.tr, type, ti.th, ti.key + '.' + ti.tr.seed + '.' + type.id);

// Cargar modelos reales antes de empezar; un error de red nunca se convierte en un coche genérico.
function loadCarAsset(type, player) {
  const lods = player && !MOBILE ? ['hi', 'lo'] : ['lo'];
  if (MODEL[type.kind]) return loadModelCar(type.kind, lods);
  if (type.kind === 'porsche') return loadPorsche(lods);
  if (type.kind === 'bora') return loadBora(lods);
  return Promise.reject(new Error(`No hay un modelo real registrado para ${type.name}`));
}
function carAssetReady(type, lod) {
  if (MODEL[type.kind]) return modelCarReady(type.kind, lod);
  if (type.kind === 'porsche') return porscheReady(lod);
  if (type.kind === 'bora') return boraReady(lod);
  return false;
}
async function ensureModels(types, playerType) {
  const unique = [...new Map(types.map((type) => [type.id, type])).values()];
  await Promise.all(unique.map((type) => loadCarAsset(type, type === playerType)));
  for (const type of unique) {
    const required = type === playerType && !MOBILE ? ['hi', 'lo'] : ['lo'];
    for (const lod of required) if (!carAssetReady(type, lod)) throw new Error(`No se pudo preparar el modelo ${type.name}`);
  }
}
function pickRivals(n = 3) { // solo coches del mismo grupo que el tuyo, al azar y pudiendo repetirse (también tu modelo)
  const pool = CARS.filter((c) => c.group === CARS[sel.car].group);
  return Array.from({ length: n }, () => pool[Math.floor(Math.random() * pool.length)]);
}
function makeField(ti) {
  const rts = pickRivals(5), drs = shuffled(DRIVERS).slice(0, rts.length);
  return rts.map((rt, i) => { const bm = benchFor(ti, rt), t = (bm ? bm.lap : 60) / Math.pow(drs[i].level, 0.8) * (1 + (Math.random() - 0.5) * 0.01); return { rt, driver: drs[i], t, rev: 9 + (0.1 + Math.random() * 0.9) * t * 2.6 }; });
}
async function startRace(restart = false) {
  if (S.daily && restart) return; // el reto del día no se puede reiniciar
  if (S.online && restart) return; // carrera con amigos: la revancha la da el anfitrión desde la sala
  sound.stopPreview(true); // si no, su ralentí sigue pisando al motor en carrera (salidas desde el reto, que no pasan por el botón de correr)
  sound.init(CARS[sel.car].id);
  const gpMode = sel.mode === 'gp';
  if (gpMode && (!restart || !S.gp)) S.gp = { phase: 'quali', qBest: null, grid: null };
  if (!gpMode) S.gp = null;
  const OL = S.online;
  S.mode = OL ? 'race' : gpMode ? (S.gp.phase === 'race' ? 'race' : 'tt') : sel.mode; S.laps = OL ? OL.laps : S.daily ? S.daily.laps : gpMode ? (S.gp.phase === 'race' ? 5 : LAPS) : LAPS; S.nRiv = gpMode ? 5 : 3;
  const ti0 = tracks[sel.track];
  if (gpMode && S.gp.phase === 'quali' && !S.gp.field) S.gp.field = makeField(ti0);
  if (OL) S.rivalTypes = [];
  else if (S.mode === 'race') { if (gpMode) S.rivalTypes = S.gp.field.map((f) => f.rt); else if (!restart || !S.rivalTypes) S.rivalTypes = pickRivals(S.nRiv); }
  const olType = (pl) => CARS.find((c) => c.id === pl.car) || CARS[sel.car];
  if (gpMode && S.gp.phase === 'quali') CARS.filter((c) => c.group === CARS[sel.car].group).forEach((r) => loadCarAsset(r, false).catch(() => {})); // los rivales se van cargando mientras clasificas
  const button = $('startBtn'), previousLabel = button.textContent, status = $('modelStatus');
  button.disabled = true; button.classList.add('ld-btn'); button.innerHTML = lp(18) + 'Preparando el kart…'; status.hidden = true;
  const pt = CARS[sel.car], pool = CARS.filter((_, i) => i !== sel.car);
  const need = [pt, ...(S.mode === 'race' ? S.rivalTypes : []), ...(OL ? OL.players.filter((pl) => !pl.me).map(olType) : [])]; // los mismos rivales que luego se crean (antes no coincidían y la carrera se quedaba en «cargando»)
  try { await ensureModels(need, pt); await loadSkin(skinOf()); if (OL) await Promise.all(OL.players.filter((pl) => !pl.me).map((pl) => loadSkin(peerLook(pl).skin).catch(() => {}))); const m = tracks[sel.track].th.model; if (m) await loadTrackModel(m); }
  catch (e) {
    console.error('No se pudo cargar un modelo de coche', e);
    status.textContent = `No se inició la carrera: no se pudo cargar ${e.message.replace(/^.*modelo /i, '')}. Revisa la conexión y vuelve a intentarlo.`;
    status.hidden = false; button.disabled = false; button.textContent = previousLabel; return;
  }
  S.ghostRecs = null;
  if (S.daily) await Promise.all([loadGhostSkin(S.daily.ref), loadGhostSkin(S.daily.rival)]);
  if (S.mode === 'tt' && !S.daily) { // fantasmas por categoría: tu mejor vuelta de la categoría (gris) y la mejor de la categoría entre todos los jugadores (dorado)
    const tiG = tracks[sel.track], gk = tiG.key + '.' + tiG.tr.seed; migrateGroupBest(gk, pt.group);
    const own = store.get('best.' + gk + '.g:' + pt.group) || null, carIds = CARS.filter((c) => c.group === pt.group).map((c) => c.id);
    const remote = sel.ghostBest !== false ? await lb.bestGhost(trackIdOf(tiG), carIds, layoutSince(tiG.key, pt.group)) : null;
    S.ghostRecs = { g: own, t: remote && (!own || remote.time < own.time - 1e-6) ? remote : own };
    for (const r of [S.ghostRecs.g, S.ghostRecs.t]) { const ct = r && r.car && CARS.find((c) => c.id === r.car); if (ct && !carAssetReady(ct, 'lo')) await loadCarAsset(ct, false).catch(() => {}); await loadGhostSkin(r); }
  }
  button.disabled = false; button.textContent = previousLabel;
  if (!restart) missionEvent('session');
  menuWorldFree();
  const ti = tracks[sel.track], tr = ti.tr, type = CARS[sel.car];
  const sig = [sel.track, sel.car, sel.mode, S.gp && S.gp.phase, sel.diff, lookSig(), lb.helmet, kartNum(), OL ? OL.raceId : ''].join('|');
  const reuse = !!(restart && S.raceScene && S.sig === sig && S.scene);
  S.trackInfo = ti; S.tr = tr; S.th = ti.th;
  const weatherName = { rain: 'LLUVIA, PISTA MOJADA', snow: 'NIEVE, BAJA ADHERENCIA', dust: 'TIERRA, POLVO', dirt: 'TIERRA, POLVO', clear: 'ASFALTO, SECO' };
  $('weatherLabel').textContent = ti.th.envName ? ti.th.envName.toUpperCase() : weatherName[ti.th.weather || ti.th.surface] || 'ASFALTO, SECO';
  $('weatherBadge').className = ti.th.weather || ti.th.surface || '';
  store.set('sel', sel);
  if (!reuse) {
    clearRace();
    const world = buildWorld(tr, ti.th, { mobile: MOBILE, shadows: QUAL.shadows, renderer, flagSvg: FLAGS[countryOf(ti)[0]] }); S.world = world; S.scene = world.scene;
    const scene = S.scene;
    S.prof = {}; for (const c of CARS) S.prof[c.id] = buildSpeedProfile(tr, aiType(c));
    S.particles = new Particles(scene);
    const sg = new THREE.PlaneGeometry(0.34, 1.45, 1, 1).rotateX(-Math.PI / 2);
    S.skidN = MOBILE ? 300 : 900;
    const markColor = ti.th.weather === 'rain' ? 0x202d39 : ti.th.surface === 'snow' ? 0x71859a : ti.th.surface === 'dirt' ? 0x765238 : 0x14171b;
    const tread = document.createElement('canvas'); tread.width = 64; tread.height = 128;
    const tx = tread.getContext('2d');
    const fade = tx.createLinearGradient(0, 0, 64, 0);
    fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(0.16, 'rgba(255,255,255,.42)'); fade.addColorStop(0.5, 'rgba(255,255,255,.72)'); fade.addColorStop(0.84, 'rgba(255,255,255,.42)'); fade.addColorStop(1, 'rgba(255,255,255,0)');
    const ends = tx.createLinearGradient(0, 0, 0, 128);
    ends.addColorStop(0, 'rgba(255,255,255,0)'); ends.addColorStop(0.12, '#fff'); ends.addColorStop(0.88, '#fff'); ends.addColorStop(1, 'rgba(255,255,255,0)');
    tx.fillStyle = ends; tx.fillRect(0, 0, 64, 128); tx.globalCompositeOperation = 'destination-in'; tx.fillStyle = fade; tx.fillRect(0, 0, 64, 128);
    const treadTex = new THREE.CanvasTexture(tread); treadTex.colorSpace = THREE.SRGBColorSpace;
    S.skid = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ map: treadTex, color: markColor, transparent: true, opacity: ti.th.weather === 'rain' ? 0.54 : 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), S.skidN);
    const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < S.skidN; i++) S.skid.setMatrixAt(i, z);
    S.skid.frustumCulled = false; scene.add(S.skid); S.skidI = 0;
    const bc = document.createElement('canvas'); bc.width = bc.height = 64; const bx = bc.getContext('2d');
    const gr = bx.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); bx.fillStyle = gr; bx.fillRect(0, 0, 64, 64);
    const blobTex = new THREE.CanvasTexture(bc), blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const mkCar = (ct, color, name, isPlayer, look) => {
      const c = makeCar(ct, name, isPlayer);
      c.color = color; c.mesh = isPlayer ? buildPlayerKart(MOBILE ? 'lo' : 'hi') : look ? buildPlayerKart('lo', look) : buildCarMesh(color, ct.kind, 'lo', 2 + (hashStr(name + color) % 97)); scene.add(c.mesh.root);
      addHeadlights(c.mesh, ct.id, S.th.night ? 1 : S.th.weather === 'rain' ? 0.8 : S.th.dusk ? 0.35 : 0, isPlayer && !MOBILE && !S.th.dusk); // faros encendidos si está oscuro
      if (S.th.dusk && c.mesh.hl) c.mesh.hl.ground.visible = false; // al atardecer solo el resplandor del faro, sin charcos rectangulares en el asfalto
      c.blob = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      c.blob.scale.set(3.6 * CS, 1, 5.4 * CS); scene.add(c.blob);
      return c;
    };
    const player = mkCar(type, paintOf(type), 'TÚ', true);
    S.player = player; S.cars = [player];
    if (OL) { // carrera con amigos: los demás karts los mueven sus dueños
      for (const pl of OL.players) {
        if (pl.me) { player.netId = pl.id; continue; }
        const lk = peerLook(pl), c = mkCar(olType(pl), lk.paint || pl.color || '#e5352b', pl.name || 'Piloto', false, lk);
        c.netId = pl.id; c.driver = { flag: pl.flag || 'es', helm: pl.helm || 'classic' }; c.code = (pl.name || 'PIL').replace(/[^A-Za-zÀ-ÿ0-9]/g, '').slice(0, 3).toUpperCase() || 'PIL';
        ONLINE.bindCar(pl.id, c); S.cars.push(c);
      }
    } else if (S.mode === 'race') {
      const rivals = S.rivalTypes, drivers = gpMode ? S.gp.field.map((f) => f.driver) : shuffled(DRIVERS).slice(0, rivals.length), diff = gpMode ? 1 : [0.92, 1, 1.05][sel.diff];
      rivals.forEach((rt, i) => {
        const d = drivers[i], c = mkCar(aiType(rt), new THREE.Color().setHSL((i * 0.61) % 1, 0.7, 0.55).getHex(), d.name, false);
        c.driver = d; c.code = d.code; c.ai = { lane: (Math.random() * 2 - 1) * 3, skill: AI_TOP * d.level * diff, base: AI_TOP * d.level * diff }; S.cars.push(c);
      });
    } else {
      const mkGhost = (rec, gold) => {
        const ct = (rec && rec.car && CARS.find((c) => c.id === rec.car && carAssetReady(c, 'lo'))) || type;
        const m = ghostCar(ct, rec); makeGhost(m.root, gold, (rec && rec.name) || lb.name); m.root.visible = false; scene.add(m.root); return m;
      };
      const gr = S.ghostRecs && S.ghostRecs.g, tr2 = S.ghostRecs && S.ghostRecs.t, same = gr && tr2 && Math.abs(gr.time - tr2.time) < 1e-6;
      S.ghostMesh = mkGhost(same ? tr2 : gr, !!same); S.ghostGold = tr2 && !same ? mkGhost(tr2, true) : null;
      if (S.daily && S.daily.ref) { const old = S.ghostMesh; if (old) old.root.removeFromParent(); S.ghostMesh = mkGhost({ car: type.id, name: lb.name, ghost: S.daily.ref.ghost }, false); }
      if (S.daily && S.daily.rival) S.ghostGold = mkGhost(S.daily.rival, true); // fantasma de un amigo de la liga // si el mejor de tu grupo también es el de la pista, es uno solo (dorado)
    }
    // minimapa
    const mc = document.createElement('canvas'); mc.width = mc.height = 900; const mx = mc.getContext('2d'); mx.scale(3, 3); // mapa a triple resolución: se amplía al seguir al coche sin pixelarse
    let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9;
    for (let i = 0; i < tr.N; i += 4) { mnx = Math.min(mnx, tr.X[i]); mxx = Math.max(mxx, tr.X[i]); mnz = Math.min(mnz, tr.Z[i]); mxz = Math.max(mxz, tr.Z[i]); }
    const sc = Math.min(260 / (mxx - mnx), 260 / (mxz - mnz)), ox = (300 - (mxx - mnx) * sc) / 2 - mnx * sc, oz = (300 - (mxz - mnz) * sc) / 2 - mnz * sc;
    mx.lineJoin = mx.lineCap = 'round';
    const path = () => { mx.beginPath(); for (let i = 0; i < tr.N; i += 3) { const px = tr.X[i] * sc + ox, pz = tr.Z[i] * sc + oz; i ? mx.lineTo(px, pz) : mx.moveTo(px, pz); } mx.closePath(); };
    mx.strokeStyle = 'rgba(232,238,250,.95)'; mx.lineWidth = 7; path(); mx.stroke(); // trazado minimalista: una sola línea, sin bordes
    mx.fillStyle = '#ffc928'; mx.beginPath(); mx.arc(tr.X[0] * sc + ox, tr.Z[0] * sc + oz, 6, 0, 7); mx.fill();
    for (const f of [1 / 3, 2 / 3]) { const i = Math.floor(tr.N * f); mx.fillStyle = '#66e8ff'; mx.beginPath(); mx.arc(tr.X[i] * sc + ox, tr.Z[i] * sc + oz, 4.5, 0, 7); mx.fill(); }
    S.mini = { cv: mc, sc, ox, oz };
    S.sig = sig; S.raceScene = true;
  }
  // ---- colocar coches y reiniciar estado ----
  const player = S.player;
  S.finishOrder = []; S.lastLap = null; S.t = 0; S.acc = 0; S.lastCount = 9; S.msgT = 0; S.wrongT = 0; S.step = 0; S.shake = 0; S.camKick = 0; S.lapInvalid = false;
  if (S.mode === 'race') {
    // parrilla: en el Gran Premio manda la clasificación (tu mejor vuelta frente al tiempo de cada piloto); en carrera rápida sales último
    const rivals = S.cars.slice(1); let order;
    if (OL) order = S.cars.slice().sort((a, b) => (a.netId < b.netId ? -1 : 1)); // misma parrilla en todos los móviles
    else if (gpMode) {
      const qt = new Map(rivals.map((c, i) => [c, S.gp.field[i].t]));
      qt.set(player, S.gp.qBest != null ? S.gp.qBest : 1e9);
      order = S.cars.slice().sort((a, b) => qt.get(a) - qt.get(b)); S.gp.grid = order.map((c) => ({ c, t: qt.get(c) }));
    } else order = rivals.concat([player]);
    const latG = Math.min(3.4, tr.half * 0.5);
    order.forEach((c, k) => { c.grid = k + 1; if (c !== player && c.ai) c.ai.skill = c.ai.base; placeCar(c, tr, -7 - 10 * (k >> 1), (k & 1 ? 1 : -1) * latG, 0); });
    S.ghostBest = null;
  } else {
    // vuelta de lanzamiento como en Gran Turismo / F1 de EA: el kart sale con el estado exacto (posición, velocidad, giro, inercia)
    // que lleva una vuelta lanzada a RUNUP_S segundos de la meta, y la física real lo conduce por la trazada hasta que tomas el mando;
    // así la 1ª vuelta cronometrada empieza con la misma inercia que las demás (antes: raíles por el centro a 108 km/h como mucho)
    const ru = (benchFor(ti, type) || {}).runup;
    S.assist = null;
    if (ru) {
      placeCar(player, tr, -60, 0, 0);
      Object.assign(player, ru.state); player.loc = { ...ru.state.loc }; player.events = [];
      player.D -= ru.shift; player.lap = Math.floor(player.D / tr.len); player.safeD = player.D; player.lastS = player.loc.s;
      player.px = player.x; player.py = player.y; player.pz = player.z; player.ppsi = player.psi;
      S.auto = 'run'; S.autoAi = { lane: 0, skill: AI_TOP, st: ru.st };
    } else { placeCar(player, tr, ti.th.model ? -115 : -125, 0, 24); S.auto = true; S.autoAi = { lane: 0, skill: AI_TOP * 0.78 }; } // sin referencia: raíles como antes
    S.releaseD = null; for (let d = -12; d >= -105; d -= 2) if (straightAhead(tr, d, 22, 0.02)) { S.releaseD = d; break; } // suelta en el último tramo recto antes de la meta (aunque luego quede una curva que haces tú) flashCount(''); showMsg('PILOTO AUTOMÁTICO', 4200, 'cy'); // contrarreloj: salida lanzada, el crono arranca al cruzar la meta
    migrateGroupBest(ti.key + '.' + tr.seed, type.group);
    const rec = S.ghostRecs && S.ghostRecs.g, trec = S.ghostRecs && S.ghostRecs.t; // gris: tu mejor vuelta, dorado: la mejor del circuito
    const sameG = !!(rec && trec && Math.abs(rec.time - trec.time) < 1e-6), showGray = sel.ghostMine !== false, showGold = sel.ghostBest !== false;
    S.goldTime = trec ? trec.time : null;
    S.ghostBest = (sameG ? showGray || showGold : showGray) && rec && rec.ghost ? ghostFrames(rec.ghost) : null; // si la tuya es la mejor, solo sale un fantasma (dorado)
    S.ghostBestGold = showGold && !sameG && trec && trec.ghost ? ghostFrames(trec.ghost) : null;
    if (reuse) { // al reiniciar se reutiliza la escena: se ajustan los fantasmas a los récords actuales
      const ctOf = (r) => (r && r.car && CARS.find((c) => c.id === r.car)) || type, same = rec && trec && Math.abs(rec.time - trec.time) < 1e-6;
      setGhost('ghostMesh', ctOf(same ? trec : rec), !!same, ((same ? trec : rec) || {}).name, same ? trec : rec); setGhost('ghostGold', S.ghostBestGold ? ctOf(trec) : null, true, (trec || {}).name, trec);
    }
    if (S.ghostMesh) S.ghostMesh.root.visible = false; if (S.ghostGold) S.ghostGold.root.visible = false;
    if (S.daily) {
      S.ghostBest = S.daily.ref ? ghostFrames(S.daily.ref.ghost) : null; S.ghostBestGold = S.daily.rival ? ghostFrames(S.daily.rival.ghost) : null;
      if (reuse) { setGhost('ghostMesh', S.daily.ref ? type : null, false, lb.name, S.daily.ref); setGhost('ghostGold', S.daily.rival ? type : null, true, (S.daily.rival || {}).name, S.daily.rival); if (S.ghostMesh) S.ghostMesh.root.visible = false; if (S.ghostGold) S.ghostGold.root.visible = false; }
    }
  }
  S.ghostRec = []; S.sessLaps = [];
  migrateGroupBest(ti.key + '.' + tr.seed, type.group);
  const skey = ti.key + '.' + tr.seed + '.g:' + type.group; // mejor vuelta, sectores y fantasma por grupo (no por coche)
  S.skey = skey;
  const bench = benchFor(ti, type); S.bench = bench;
  const pb = store.get('pb.' + skey);
  S.pbRec = pb && Array.isArray(pb.sec) ? pb : { lap: null, sec: [null, null, null], prof: null };
  S.lapPB = S.pbRec.lap; S.secPB = S.pbRec.sec.slice();
  S.bestLap = S.mode === 'tt' ? S.lapPB : null;
  computeRecords(ti, type, bench);
  // la referencia propia solo se usa si su final coincide con el tiempo de esa vuelta; si no, se usa el perfil de la IA
  const pbProfEnd = S.pbRec.prof && S.pbRec.prof.length ? Math.max(...S.pbRec.prof) : -1, profLap = S.pbRec.profLap != null ? S.pbRec.profLap : S.pbRec.lap, pbOk = pbProfEnd >= 0 && profLap != null && Math.abs(pbProfEnd - profLap) < 1.5;
  S.refProf = pbOk ? S.pbRec.prof : bench ? bench.prof : null; S.refFill = fillProf(S.refProf); S.deltaS = null;
  if (S.daily) { const rf = S.daily.ref; S.refProf = rf ? rf.prof : null; S.refFill = fillProf(S.refProf); S.refName = 'PB'; S.lapPB = rf ? rf.time : null; S.bestLap = S.lapPB; } // reto del día: referencia = tu mejor vuelta de hoy (la 1ª vuelta del día no tiene)
  document.body.classList.toggle('daily', !!S.daily);
  S.refName = S.pbRec.prof && S.pbRec.prof.length ? 'PB' : 'RÉCORD';
  S.curProf = new Float32Array(Math.ceil(tr.len / 10) + 2).fill(-1);
  S.secIdx = -1; S.secStart = 0; S.secInvalid = false;
  for (let k = 0; k < 3; k++) { const e = $('s' + k); e.className = 'sec'; e.lastElementChild.textContent = '--'; }
  document.body.classList.toggle('tt', S.mode === 'tt'); $('h-rec').style.display = S.mode === 'tt' && !S.gp && !S.daily ? '' : 'none'; $('endBtn').style.display = S.mode === 'tt' ? '' : 'none';
  for (const c of S.cars) { c.tl = new Float32Array(Math.ceil(S.laps * tr.len / 5) + 8).fill(-1); c.tlK = -1; c.laps = []; c.lapStart = 0; c.lapsDone = 0; c.finished = false; c.bestLap = null; c.bounce = 0; c.bounceV = 0; c.visPitch = 0; c.visRoll = 0; c.impact = 0; c.impactSide = 0; }
  S.camYaw = player.psi; S.camY = player.y + 3; S.fovT = 0;
  player.crossed = false;
  if (S.mode === 'tt') { S.cd = 0; S.state = 'racing'; S.lastCount = 0; S.raceNo++; } else { S.cd = 3.6; S.state = 'countdown'; S.raceNo++; }
  $('menu').classList.add('hidden'); $('results').classList.add('hidden'); $('pause').classList.add('hidden');
  $('hud').classList.remove('hidden'); $('pbtn').classList.remove('hidden'); $('rbtn').classList.remove('hidden'); document.body.classList.add('racing');
  if (MOBILE) $('touch').classList.remove('hidden');
  $('delta').textContent = ''; $('msg').className = ''; setLights(S.mode === 'tt' ? -1 : 0);
  $('help').style.opacity = 1; clearTimeout(S.helpT); S.helpT = setTimeout(() => { $('help').style.opacity = 0; }, 9000);
  $('pos').nextElementSibling.textContent = '/' + S.cars.length;
  const tw = S.mode === 'race' || !!S.gp; $('h-pos').style.display = 'none'; $('h-lap').style.display = tw ? 'none' : ''; $('tower').style.display = tw ? '' : 'none'; $('tower').innerHTML = ''; document.body.classList.toggle('race', tw); towerT = 1;
  S.camMode = sel.camMode | 0; S.tvCam = null; S.heliCam = null;
  updateCamera(0, true);
  warmScene();
  if (!restart) { const k = ti.key + (S.daily ? '.d' : ''); startIntro(introSeen.has(k)); introSeen.add(k); }
}
const introSeen = new Set(); // la vuelta completa en helicóptero solo la primera vez de cada circuito; luego, solo la bajada
// prepara ya los programas de todo lo que hay en la escena; lo oculto (fantasmas, llamas) si no, se prepara al aparecer y da un tirón
function warmScene() {
  const hidden = []; S.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  try { renderer.compile(S.scene, camera); } catch (e) { console.warn('No se pudo preparar la escena', e); }
  for (const o of hidden) o.visible = false;
}
function setLights(n) { const l = $('lights').children; for (let i = 0; i < l.length; i++) l[i].classList.toggle('on', i < n); $('lights').classList.toggle('hidden', n < 0); }

// ---------- entrada ----------
const KEYMAP = { ArrowLeft: 1, KeyA: 1, ArrowRight: 1, KeyD: 1, ArrowUp: 1, KeyW: 1, ArrowDown: 1, KeyS: 1, Space: 1 };
window.addEventListener('keydown', (e) => {
  if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { if (e.code === 'Enter') e.target.blur(); return; }
  if (S.state === 'menu') return; // en la app, el teclado navega con normalidad
  if (KEYMAP[e.code] || e.code === 'Escape' || e.code === 'KeyR' || e.code === 'KeyC' || e.code === 'KeyM') e.preventDefault();
  if (e.repeat) return;
  input.keys.add(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
  if (e.code === 'KeyR' && (S.state === 'racing')) doReset();
  if (e.code === 'KeyC' && S.state !== 'menu') cycleCam();
  if (e.code === 'KeyM' && S.state !== 'menu') toggleMirror();
  if (e.code === 'KeyT' && S.raceScene && S.state !== 'menu') startRace(true);
  if (e.code === 'KeyM') { sel.mute = !sel.mute; sound.setMuted(sel.mute); store.set('sel', sel); showMsg(sel.mute ? 'Sonido desactivado' : 'Sonido activado', 900, 'cy'); }
  sound.init(CARS[sel.car].id);
});
window.addEventListener('keyup', (e) => { if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; input.keys.delete(e.code); });
window.addEventListener('blur', () => { input.keys.clear(); if (S.state === 'racing') togglePause(true); });
document.addEventListener('contextmenu', (e) => e.preventDefault());
// botones táctiles
const holdBtn = (id, key) => {
  const el = $(id);
  const on = (e) => { e.preventDefault(); input.touch[key] = 1; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (_) {} sound.init(CARS[sel.car].id); };
  const off = () => { input.touch[key] = 0; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
};
holdBtn('tG', 'g'); holdBtn('tB', 'b'); holdBtn('tD', 'd');
holdBtn('tL', 'l'); holdBtn('tR', 'r');
for (const el of document.querySelectorAll('#touch .t')) el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // sin menú «Copiar» en iPhone

function readInput(o) {
  const k = input.keys, t = input.touch;
  let steer = (k.has('ArrowRight') || k.has('KeyD') || t.r ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') || t.l ? 1 : 0);
  let thr = k.has('ArrowUp') || k.has('KeyW') || t.g ? 1 : 0, brk = k.has('ArrowDown') || k.has('KeyS') || t.b ? 1 : 0;
  let drift = k.has('Space') || !!t.d;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    const ax = p.axes[0] || 0; if (Math.abs(ax) > 0.12) steer = clamp((ax - Math.sign(ax) * 0.12) / 0.88, -1, 1);
    const rt = p.buttons[7] ? p.buttons[7].value : 0, lt = p.buttons[6] ? p.buttons[6].value : 0;
    if (rt > 0.05 || (p.buttons[0] && p.buttons[0].pressed)) thr = Math.max(thr, rt || 1);
    if (lt > 0.05 || (p.buttons[1] && p.buttons[1].pressed)) brk = Math.max(brk, lt || 1);
    if ((p.buttons[4] && p.buttons[4].pressed) || (p.buttons[2] && p.buttons[2].pressed)) drift = true;
    const rs = p.buttons[8] && p.buttons[8].pressed;
    if (rs && S.state === 'racing' && !S.padReset) { S.padReset = true; doReset(); }
    if (!rs) S.padReset = false;
  }
  o.rawThr = (sel.autoGas || halvesOn()) ? 0 : thr; // lo que pulsa de verdad: con acelerador automático no cuenta para tomar el mando
  if ((sel.autoGas || halvesOn()) && brk < 0.05) thr = 1;
  o.steer = steer; o.throttle = thr; o.brake = brk; o.drift = drift;
}

function togglePause(force) {
  if (S.state === 'racing' || S.state === 'countdown') { S.state = S.state === 'countdown' ? 'pausedcd' : 'paused'; $('pauseBoard').hidden = !!S.daily; $('pause').classList.remove('hidden'); }
  else if (S.state === 'paused' || S.state === 'pausedcd') { S.state = S.state === 'pausedcd' ? 'countdown' : 'racing'; $('pause').classList.add('hidden'); }
}
$('pbtn').onclick = () => togglePause(); $('endBtn').onclick = () => { $('pause').classList.add('hidden'); if (S.state === 'paused' || S.state === 'racing') { S.state = 'finished'; showResults(); } };
$('resumeBtn').onclick = () => togglePause();
$('pauseCar').onclick = () => { toMenu(); APP.go('garage'); }; $('pauseTrack').onclick = () => { toMenu(); APP.go('race', { to: 'hmCircuits' }); };
$('restartBtn').onclick = () => { $('pause').classList.add('hidden'); startRace(true); };
$('rbtn').onclick = () => { if (S.raceScene) startRace(true); };
{ const cb = document.createElement('button'); cb.id = 'cbtn'; cb.type = 'button'; cb.setAttribute('aria-label', 'Cambiar cámara (C)'); cb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/></svg>'; cb.onclick = (e) => { e.stopPropagation(); cycleCam(); cb.blur(); }; document.body.appendChild(cb);
  const mb = document.createElement('button'); mb.id = 'mbtn'; mb.type = 'button'; mb.setAttribute('aria-label', 'Retrovisor (M)'); mb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="8" rx="3"/><path d="M12 14v4M8.5 18h7"/></svg>'; mb.onclick = (e) => { e.stopPropagation(); toggleMirror(); mb.blur(); }; document.body.appendChild(mb);
  const place = () => { const r = $('rbtn').getBoundingClientRect(); if (r.height) { cb.style.top = (r.bottom + 8) + 'px'; cb.style.right = (innerWidth - r.right) + 'px'; cb.style.width = cb.style.height = r.width + 'px'; mb.style.top = (r.bottom + 16 + r.height) + 'px'; mb.style.right = cb.style.right; mb.style.width = mb.style.height = r.width + 'px'; } };
  addEventListener('resize', place); setInterval(() => { if (document.body.classList.contains('racing')) place(); }, 1500);
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, (e) => { if (S.state === 'intro' && !(e.target.closest && e.target.closest('#pause,#settings'))) skipIntro(); }, true); }
$('startBtn').onclick = () => { sound.stopPreview(true); sound.init(CARS[sel.car].id); startRace(false); };
function toast(t) { toastEl.show(t); }
function startDailySession(kind, rival) {
  if (!S.prevSel) S.prevSel = { car: sel.car, track: sel.track, mode: sel.mode, carId: sel.carId };
  const rf = store.get('dr.dailyref'); S.daily = { kind, laps: kind === 'practice' ? PRACTICE_LAPS : OFFICIAL_LAPS, times: [], cur: [null, null, null], done: false, rival: rival || null, ref: rf && rf.day === dailyKey ? rf : null };
  sel.track = tracks.findIndex((t) => t.key === 'daily'); sel.mode = 'tt'; sel.car = DAILY_CAR; sel.carId = CARS[DAILY_CAR].id; sound.init(CARS[sel.car].id); startRace(false);
}
// termina la sesión del reto: envía la mejor vuelta si era oficial y vuelve al panel del reto con el resumen
function endDaily() {
  const d = S.daily; if (!d || d.done) return; d.done = true;
  const laps = d.times.map((l) => ({ t: l.t, s: l.s }));
  if (d.kind === 'practice' && laps.length >= 3) missionEvent('practice'); else if (d.kind === 'official' && laps.length) missionEvent('quali');
  if (d.kind === 'official' && laps.length) { const b = d.times.reduce((a, c) => (c.t < a.t ? c : a)); markDaily(); D.submit({ ms: Math.round(b.t * 1000), s: b.s.map((v) => (v == null ? null : Math.round(v * 1000))), car: CARS[DAILY_CAR].id, track: 'daily:' + dailyKey, g: b.g }); }
  S.daily = null; D.sessionDone({ kind: d.kind, laps });
  toMenu(); D.open(true);
}
async function radarCars(fastType, pool) {
  const types = [fastType, ...pool];
  await ensureModels(types, null);
  const cols = [0xd8d8dc, 0x1c2a44, 0x9aa3b0, 0x7a1f2b, 0x2d5a3d, 0xe6e0cf, 0x30343c];
  const mk = (t, col) => buildCarMesh(col, t.kind, 'lo', 2 + Math.floor(Math.random() * 90));
  return { fast: mk(fastType, '#' + new THREE.Color(fastType.color).getHexString()), traffic: pool.map((t, i) => mk(t, cols[i % cols.length])) };
}
D = createDaily({ groupName, radarCars, $, lb, acc, esc, fmt, fmtS, flagSvg, countryOf, drawPreview, createGlobe, warmGlobe, MAP_LL, envLabel, tracks, cars: CARS, key: dailyKey, toast, startSession: startDailySession, muted: () => !!sel.mute, volume: () => clamp(+sel.vol.master, 0, 1),
  get track() { return tracks.find((t) => t.key === 'daily'); }, get car() { return CARS[DAILY_CAR]; }, get baseCar() { return CARS[BASE_CAR]; }, setCar(id) { const i = CARS.findIndex((c) => c.id === id); DAILY_CAR = i >= 0 ? i : BASE_CAR; } });
$('shareBtn').innerHTML = WA_ICON + 'Compartir por WhatsApp';
$('shareBtn').onclick = () => {
  const p = S.player, ti = S.trackInfo, circ = ti ? ti.th.name.replace(/, .*$/, '') : '', car = p ? p.type.name : '', big = $('rBig').textContent, title = $('rTitle').textContent;
  const isTime = /^\d+:\d/.test(big), line = isTime ? `${big} en ${circ} con el ${car}` : `${title} (${big}) en ${circ} con el ${car}`;
  waShare(`${line} en KartlosApp. ¿Me ganas?`, inviteUrl(acc.username));
};
$('replayBtn').onclick = () => openLapReplay();
$('rTable').addEventListener('click', (e) => { const b = e.target.closest('[data-rt]'); if (!b) return; const box = $('rTable'); box.querySelectorAll('[data-rt]').forEach((x) => x.classList.toggle('on', x === b)); box.querySelectorAll('[data-rp]').forEach((x) => { x.hidden = x.dataset.rp !== b.dataset.rt; }); });
$('againBtn').onclick = () => { if (S.online) { toMenu(); return; } if (S.gp && S.gp.phase === 'quali' && S.state === 'finished') S.gp.phase = 'race'; startRace(true); };
const toMenu = () => { if (S.online) { S.online = null; sel.mode = 'tt'; setTimeout(() => ONLINE.endRace(), 300); } HB.at = 0; if (S.daily && !S.daily.done) { endDaily(); return; } if (S.prevSel) { Object.assign(sel, S.prevSel); S.prevSel = null; } setView('home'); S.state = 'menu'; document.body.classList.remove('racing'); $('pause').classList.add('hidden'); $('results').classList.add('hidden'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('pbtn').classList.add('hidden'); $('rbtn').classList.add('hidden'); clearRace(); buildMenu(); $('menu').classList.remove('hidden'); $('menu').querySelector('.menu-scroll').scrollTop = 0; if (APP) APP.refresh(); };
$('menuBtn').onclick = toMenu; $('menuBtn2').onclick = toMenu;

function doReset() { const p = S.player; if (!p || p.finished) return; resetToTrack(p, S.tr); S.secInvalid = true; S.lapInvalid = true; S.flash = 0.4; sound.play('land', 2); }

// ---------- mensajes ----------
let msgTimer = 0;
function showMsg(text, ms = 1100, cls = '') {
  const el = $('msg'); el.textContent = text; el.className = 'show ' + cls; clearTimeout(msgTimer);
  msgTimer = setTimeout(() => { el.className = ''; }, ms);
}
let bannerTimer = 0;
function showRaceBanner(label, value, detail = '', cls = '') {
  if (/^SECTOR/.test(label)) return; // los sectores se muestran en su casilla, arriba junto al cronómetro
  S.lapMsg = { text: `${label.replace('MEJOR VUELTA PERSONAL', 'MEJOR VUELTA')} ${value} ${detail}`.trim(), cls, until: performance.now() + 3600 };
}

// ---------- simulación ----------
function carCollide(a, b) {
  if (!a.net && !b.net) return carCollide0(a, b, 1);
  const sa = a.net && [a.x, a.z, a.vx, a.vz, a.yawRate], sb = b.net && [b.x, b.z, b.vx, b.vz, b.yawRate];
  carCollide0(a, b, 0.6); // contra un amigo, más suave aún: su kart lo mueve su móvil y el roce llega con retraso
  if (sa) [a.x, a.z, a.vx, a.vz, a.yawRate] = sa; if (sb) [b.x, b.z, b.vx, b.vz, b.yawRate] = sb;
}
// choque entre karts, suave: se separan poco a poco (no de golpe), casi sin rebote y con un giro pequeño
function carCollide0(a, b, k) {
  const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz, min = 1.9;
  if (d2 >= min * min || d2 < 1e-6 || Math.abs(a.y - b.y) > 1.6) return;
  const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, over = min - d, push = over * 0.3;
  a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
  const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
  if (rv < 0) {
    const invA = 1 / (a.mass || 1450), invB = 1 / (b.mass || 1450), j = -(1 + 0.02) * rv / (invA + invB) * 0.65 * k;
    a.vx -= j * invA * nx; a.vz -= j * invA * nz; b.vx += j * invB * nx; b.vz += j * invB * nz;
    const yk = Math.min(0.25, -rv * 0.01) * k;
    a.yawRate += (nz * a.steer - nx * a.vl * 0.015) * yk;
    b.yawRate -= (nz * b.steer - nx * b.vl * 0.015) * yk;
    if (-rv > 4.5) { a.events.push({ t: 'bump', v: -rv * 0.7, side: -Math.sign(a.vl || a.steer || 1) }); b.events.push({ t: 'bump', v: -rv * 0.7, side: Math.sign(b.vl || b.steer || 1) }); }
  }
}

// ---- intervalos de carrera, como en la tele: cada piloto apunta su tiempo de carrera cada 5 m, y la distancia
// entre dos es lo que tarda el de detrás en llegar a donde estaba el de delante (no una estimación por velocidad)
const raceT = (c) => (c.net ? (c.rtime != null ? c.rtime : S.t) : S.t);
function recPass(c) {
  if (!c.tl || c.D < 0) return;
  const k = Math.min(c.tl.length - 1, Math.floor(c.D / 5)); if (k <= c.tlK) return;
  const T = raceT(c), T0 = c.tlK >= 0 ? c.tl[c.tlK] : T, n = k - c.tlK;
  for (let j = c.tlK + 1, q = 1; j <= k; j++, q++) c.tl[j] = c.tlK >= 0 ? T0 + (T - T0) * q / n : T;
  c.tlK = k;
}
function passT(c, D) {
  if (!c.tl || D < 0) return null; const k = D / 5, k0 = Math.floor(k);
  if (k0 >= c.tl.length - 1) return null; const a = c.tl[k0], b = c.tl[k0 + 1];
  return a < 0 ? null : b < 0 ? a : a + (b - a) * (k - k0);
}
// segundos que el de detrás pierde con el de delante (null si aún no se puede saber)
function gapOf(front, back) {
  if (front.finished && back.finished) return back.finishTime - front.finishTime;
  const t0 = passT(front, back.D); return t0 == null ? null : (back.finished ? back.finishTime : raceT(back)) - t0;
}
const raceOrder = () => S.cars.slice().sort((a, b) => (b.finished - a.finished) || (a.finished && b.finished ? a.finishTime - b.finishTime : b.D - a.D) || (a.grid - b.grid));
const codeOf = (c) => (c.isPlayer ? 'TÚ' : c.code || (c.name || '').slice(0, 3).toUpperCase());
const bestOf = (c) => (c.laps && c.laps.length ? Math.min(...c.laps) : null);
function raceHud() {
  if (S.t - (hudCache.rh || -1) < 0.1 && S.state === 'racing') return; hudCache.rh = S.t;
  const p = S.player, ord = raceOrder(), i = ord.indexOf(p), ahead = ord[i - 1], behind = ord[i + 1], el = $('time');
  let big = '--', lbl = '', col = '';
  const lapGap = (a, b) => Math.floor((a.D - b.D) / S.tr.len);
  if (S.state === 'countdown') { big = 'P' + (i + 1); lbl = 'SALIDA, ' + S.laps + ' VUELTAS'; }
  else if (ahead) {
    const lg = p.finished ? 0 : lapGap(ahead, p), g = gapOf(ahead, p);
    big = lg >= 1 ? '+' + lg + ' V' : g != null ? '+' + Math.max(0, g).toFixed(2) : 'P' + (i + 1); col = g != null || lg >= 1 ? '#ff7a6b' : '';
    lbl = (p.finished ? 'TERMINAS P' + (i + 1) + ', A ' : 'P' + (i + 1) + ', A ') + codeOf(ahead) + ' (P' + i + ')';
  } else if (behind) {
    const lg = lapGap(p, behind), g = gapOf(p, behind);
    big = lg >= 1 ? '+' + lg + ' V' : g != null ? '+' + Math.max(0, g).toFixed(2) : 'P1'; col = g != null || lg >= 1 ? '#3ddc84' : '';
    lbl = (p.finished ? 'GANAS, ' : 'LÍDER, ') + 'VENTAJA SOBRE ' + codeOf(behind);
  } else { big = fmt(S.t); lbl = 'SOLO EN PISTA'; }
  setText('time', big); el.style.color = col;
  const best = $('best'); best.textContent = lbl; best.className = '';
  const cur = p.finished ? null : S.state === 'racing' && p.D >= 0 ? S.t - p.lapStart : null, mb = bestOf(p);
  const d = $('delta'), lm = S.lapMsg && performance.now() < S.lapMsg.until ? S.lapMsg : null; d.className = 'racel' + (lm ? ' lm ' + lm.cls : ''); if (lm) { d.textContent = lm.text; return; } d.textContent = (cur != null ? 'VUELTA ' + fmt(cur) : '') + (mb != null ? (cur != null ? '  ·  ' : '') + 'MEJOR ' + fmt(mb) : '');
}

function stepAll() {
  const tr = S.tr, env = S.th;
  const p = S.player;
  if (p.finished) { inp.throttle = 0.4; inp.brake = 0; inp.steer = 0;  }
  if (S.waitRes && S.state === 'racing' && (S.cars.every((c) => c.finished || (c.net && c.net.gone)) || S.t - S.finishedAt > (S.online ? 60 : 14))) { S.waitRes = false; showResults(); }
  // los rivales
  const aiIn = S.aiIn || (S.aiIn = { steer: 0, throttle: 0, brake: 0, drift: false });
  for (const c of S.cars) {
    if (c === p) {
      p.noSolids = !!p.finished; // al terminar, el kart sigue solo y atraviesa las rocas
      if (S.auto === 'run' && S.mode === 'tt' && !p.finished) { aiInput(p, tr, S.prof[p.type.id], S.autoAi, aiIn); stepCar(p, aiIn, H, tr, env); } // vuelta de lanzamiento
      else if (S.assist && !p.finished) { // recién cruzada la meta sin haber tocado nada: el automático sigue hasta que pulses algo (máx. 1 s)
        aiInput(p, tr, S.prof[p.type.id], S.autoAi, aiIn);
        if (inp.rawThr > 0.1 || inp.brake > 0.1 || Math.abs(inp.steer) > 0.15 || S.t > S.assist.until) S.assist = null;
        stepCar(p, S.assist ? aiIn : inp, H, tr, env);
      }
      else if (S.auto === true && S.mode === 'tt' && !p.finished) railStep(p, tr, H); // antes de la vuelta va sobre raíles: no puede chocar
      else if (p.finished || S.auto) {
        aiInput(p, tr, S.prof[p.type.id], p.finished ? { lane: 0, skill: 0.7 } : S.autoAi, aiIn);
        stepCar(p, aiIn, H, tr, env);
      }
      else stepCar(p, inp, H, tr, env);
    } else if (c.net) { // kart de un amigo: su posición llega por la red
      const z = ONLINE.apply(c);
      if (z && z.fin && !c.finished) { c.finished = true; c.finishTime = z.ft; S.finishOrder.push(c); }
    } else {
      const rb = clamp((p.D - c.D) / 320, -0.035, 0.06);
      c.ai.skill = c.ai.base * (1 + rb);
      aiInput(c, tr, S.prof[c.type.id], c.ai, aiIn);
      stepCar(c, aiIn, H, tr, env);
      if (c.stuckT > 3) { resetToTrack(c, tr); }
    }
  }
  for (let i = 0; i < S.cars.length; i++) for (let j = i + 1; j < S.cars.length; j++) carCollide(S.cars[i], S.cars[j]);
  S.t += H; S.step++;
  // vueltas y meta
  if (S.online) ONLINE.send(p, S.t);
  for (const c of S.cars) {
    if (c.net) continue;
    const done = Math.max(0, Math.floor(c.D / tr.len));
    if (done > c.lapsDone && !c.finished) {
      const lt = S.t - c.lapStart; c.lapStart = S.t; c.lapsDone = done; if (c.laps) c.laps.push(lt);
      if (c.isPlayer) onPlayerLap(c, lt, done);
      if (c.isPlayer && S.mode === 'tt' && S.daily && done >= S.daily.laps) { c.finished = true; c.finishTime = S.t; onPlayerFinish(); }
      if (c.isPlayer && S.mode === 'tt' && S.gp && S.gp.phase === 'quali' && done >= 3) { c.finished = true; c.finishTime = S.t; onPlayerFinish(); }
      if (S.mode === 'race' && done >= S.laps) { c.finished = true; c.finishTime = S.t; S.finishOrder.push(c); if (c.isPlayer) onPlayerFinish(); }
    }
  }
  if (S.mode === 'race') for (const c of S.cars) recPass(c);
  trackSectors(p);
  if (!p.finished && p.D >= 0) { const k = Math.floor((p.D % tr.len) / 10); if (S.curProf[k] < 0) S.curProf[k] = S.t - p.lapStart; }
  if (S.auto === 'run' && S.mode === 'tt') {
    const touched = inp.rawThr > 0.1 || inp.brake > 0.1 || Math.abs(inp.steer) > 0.15;
    if (p.D >= 0) { S.auto = false; S.assist = { until: S.t + 1 }; flashCount('¡YA!'); }
    else if (touched && S.t > 0.6) { S.auto = false; showMsg('¡TU CONTROL!', 1000, 'cy'); }
  }
  if (S.auto === true && S.mode === 'tt' && p.D < 0 && (S.releaseD != null ? p.D >= S.releaseD : -p.D / Math.max(15, p.speed) <= 1.6)) { S.auto = false; S.autoHandT = S.t; showMsg('¡TU CONTROL! ACELERA', 1800, 'cy'); } // contrarreloj: el piloto automático suelta unos segundos antes de la meta para que llegues lanzado
  if (S.auto === true && S.mode === 'tt' && p.D >= 0) { S.auto = false; flashCount('¡YA!'); }
  if (S.mode === 'tt' && !p.crossed && p.D >= 0) { p.crossed = true; p.lapStart = S.t; S.curProf.fill(-1); S.ghostRec = []; S.deltaS = null; }
  if (S.mode === 'tt' && p.crossed && !p.finished && S.step % 3 === 0) S.ghostRec.push(p.x, p.y, p.z, p.psi);
  // eventos del jugador
  for (const c of S.cars) {
    for (const e of c.events) {
      if (e.t === 'wall' || e.t === 'bump') { c.impact = Math.max(c.impact, e.v); c.impactSide = e.side || Math.sign(c.vl || c.steer || 1); }
      if (c.isPlayer) {
        if (e.t === 'wall') { S.shake = Math.max(S.shake, clamp(e.v / 180, 0.04, 0.18)); S.camKick = clamp(S.camKick + (e.side || Math.sign(c.vl || 1)) * Math.min(0.035, e.v * 0.0007), -0.06, 0.06); sound.play('wall', e.v); }
        else if (e.t === 'bump') { S.shake = Math.max(S.shake, clamp(e.v / 150, 0.025, 0.11)); S.camKick = clamp(S.camKick + Math.sign(c.vl || c.steer || 1) * Math.min(0.025, e.v * 0.0004), -0.06, 0.06); sound.play('bump', e.v); }
        else if (e.t === 'land') { S.shake = Math.max(S.shake, clamp(e.v / 100, 0.025, 0.12)); sound.play('land', e.v); }
        else if (e.t === 'takeoff') { S.shake = Math.max(S.shake, 0.025); sound.play('takeoff', e.v); }
        else if (e.t === 'drift') { sound.play('drift'); showMsg('DERRAPE', 520, 'cy'); }
      }
      if (e.t === 'land') { c.bounceV = -Math.min(2.4, e.v * 0.12); }
      if (e.t === 'pothole') { c.bounceV = -Math.min(1.1, e.v * 0.035); if (c.isPlayer) { S.shake = Math.max(S.shake, 0.03); S.camKick = clamp(S.camKick + (Math.random() - 0.5) * 0.02, -0.06, 0.06); sound.play('bump', 8 + e.v * 0.5); } }
      if (e.t === 'wall' || e.t === 'bump') sparks(c, e);
      if (e.t === 'land' && e.v > 5) dust(c, e.v);
    }
    c.events.length = 0;
  }
}

// naranja = peor que tu mejor, verde = mejora tu mejor, morado = récord de la pista
function classify(t, pb, rec) {
  if (t < rec - 1e-6) return 'purple';
  if (pb == null) return '';
  return t < pb - 1e-6 ? 'green' : 'orange';
}
const CLS_MSG = { purple: 'purple', green: 'green', orange: 'orange', '': '' };
function trackSectors(p) {
  const tr = S.tr;
  if (p.finished) return;
  const frac = p.D >= 0 ? (p.D % tr.len) / tr.len : -1;
  const idx = frac < 0 ? -1 : Math.min(2, Math.floor(frac * 3));
  if (idx === S.secIdx) return;
  if (S.secIdx >= 0 && idx === (S.secIdx + 1) % 3) sectorDone(S.secIdx, S.t - S.secStart);
  S.secIdx = idx; S.secStart = S.t;
  if (idx >= 0) { for (let k = 0; k < 3; k++) $('s' + k).classList.toggle('cur', k === idx); }
}
// mejor fantasma de la pista entre todos los grupos y coches (solo los de este dispositivo)
function trackBestGhost(gk) {
  const tb = store.get('best.' + gk + '.track'); if (tb && tb.ghost) return tb;
  let b = null;
  for (const c of CARS) for (const k of ['best.' + gk + '.' + c.id, 'best.' + gk + '.g:' + c.group]) { const r = store.get(k); if (r && r.ghost && (!b || r.time < b.time)) b = { ...r, car: r.car || (k.endsWith('.' + c.id) ? c.id : null) }; }
  if (b) store.set('best.' + gk + '.track', b);
  return b;
}
// los mejores tiempos, sectores y fantasma se guardan por grupo; si solo existen los antiguos por coche, se reúnen aquí
function migrateGroupBest(gk, gid) {
  if (store.get('pb.' + gk + '.g:' + gid)) return;
  let lap = null, prof = null, gb = null; const sec = [null, null, null];
  for (const c of CARS) {
    if (c.group !== gid) continue;
    const r = store.get('pb.' + gk + '.' + c.id);
    if (r) {
      if (r.lap != null && (lap == null || r.lap < lap)) { lap = r.lap; prof = r.prof || null; }
      if (Array.isArray(r.sec)) r.sec.forEach((v, i) => { if (v != null && (sec[i] == null || v < sec[i])) sec[i] = v; });
    }
    const g = store.get('best.' + gk + '.' + c.id); if (g && g.ghost && (!gb || g.time < gb.time)) gb = { ...g, car: c.id };
  }
  if (lap == null && sec.every((v) => v == null)) return;
  store.set('pb.' + gk + '.g:' + gid, { lap, sec, prof });
  if (gb) store.set('best.' + gk + '.g:' + gid, gb);
}
// récord de la pista del grupo del coche (tus tiempos en este dispositivo + clasificación online); si aún no hay, la referencia de la IA
function computeRecords(ti, type, bench) {
  const g = type.group; let lap = null; const sec = [null, null, null];
  for (const c of CARS) {
    if (c.group !== g) continue;
    const r = store.get('pb.' + ti.key + '.' + ti.tr.seed + '.' + c.id); if (!r) continue;
    if (r.lap != null && (lap == null || r.lap < lap)) lap = r.lap;
    if (Array.isArray(r.sec)) r.sec.forEach((v, i) => { if (v != null && (sec[i] == null || v < sec[i])) sec[i] = v; });
  }
  { const gr = store.get('pb.' + ti.key + '.' + ti.tr.seed + '.g:' + g);
    if (gr) { if (gr.lap != null && (lap == null || gr.lap < lap)) lap = gr.lap; if (Array.isArray(gr.sec)) gr.sec.forEach((v, i) => { if (v != null && (sec[i] == null || v < sec[i])) sec[i] = v; }); } }
  S.recReal = lap != null; S.recWho = lap != null ? 'Tú' : '';
  S.lapRec = lap != null ? lap : bench ? bench.lap : 1e9;
  S.secRec = sec.map((v, i) => (v != null ? v : bench ? bench.sec[i] : 1e9));
  updateRecPanel();
  refreshOnlineRecords(S.raceNo + 1);
}
// récords online (de tu grupo y de toda la pista): se consultan al empezar, al cerrar una vuelta y cada cierto tiempo mientras corres
function refreshOnlineRecords(no) {
  const ti = S.trackInfo, p = S.player; if (!ti || !p) return;
  const g = p.type.group;
  return getRows(ti).then((res) => {
    if (!res.online || S.raceNo !== no) return;
    const list = rankRows(res.rows, (r) => groupIdOfCar(r.carId) === g);
    if (list.length) { const t = list[0].ms / 1000; if (!S.recReal || t < S.lapRec) { S.lapRec = t; S.recReal = true; S.recWho = list[0].you ? 'Tú' : list[0].name; } }
    updateRecPanel();
  }).catch(() => {});
}
function updateRecPanel() {
  const g = groupName((S.player ? S.player.type : CARS[sel.car]).group).toUpperCase();
  setText('recLabel', 'RÉCORD, ' + g); setText('recLap', S.lapRec < 1e8 ? fmt(S.lapRec) : '--'); setText('recWho', S.recReal ? S.recWho : 'REFERENCIA');
  for (let k = 0; k < 3; k++) setText('rs' + k, S.secRec && S.secRec[k] < 1e8 ? fmtS(S.secRec[k]) : '--');
}
function sectorDone(i, t) {
  if (S.secInvalid) { S.secInvalid = false; return; }
  if (S.daily) { if (i < 2) S.daily.cur[i] = t; sound.play('sector'); const el0 = $('s' + i); el0.className = 'sec done' + (S.secIdx === i ? ' cur' : ''); el0.lastElementChild.innerHTML = fmtS(t); showRaceBanner('SECTOR ' + (i + 1), fmtS(t), '', ''); return; }
  const pbB = S.secPB[i], recB = S.secRec[i], cls = classify(t, pbB, recB) || 'orange', sg = (v) => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(3) + ' s';
  let head, detail;
  if (cls === 'purple') { head = 'Récord de sector'; detail = recB < 1e8 ? sg(t - recB) + ' sobre el récord' : 'Primer tiempo'; }
  else if (cls === 'green') { head = 'Mejor marca personal'; detail = sg(t - pbB) + ' sobre tu mejor'; }
  else if (cls === 'orange') { head = 'Sector más lento'; detail = sg(t - pbB) + ' sobre tu mejor'; }
  else { head = 'Primer tiempo'; detail = 'Ya tienes referencia'; }
  if (cls === 'purple') { S.secRec[i] = t; sound.play('purple'); updateRecPanel(); } else sound.play('sector');
  if (S.secPB[i] == null || t < S.secPB[i]) { S.secPB[i] = t; S.pbRec.sec[i] = t; store.set('pb.' + S.skey, S.pbRec); }
  const el = $('s' + i); el.className = 'sec ' + cls + (S.secIdx === i ? ' cur' : '');
  const ref = cls === 'purple' ? recB : pbB != null ? pbB : recB, dtxt = ref != null && ref < 1e8 ? sg(t - ref).replace(' s', '') : '';
  el.classList.add('done'); el.lastElementChild.innerHTML = `${fmtS(t)}<small>${dtxt}</small>`;
  showRaceBanner(`SECTOR ${i + 1}, ${head.toUpperCase()}`, fmtS(t), detail, cls);
}

// maqueta de un fantasma: el kart, color y calcomanía con los que se marcó ese tiempo
function ghostCar(ct, rec) {
  const look = splitGhost(rec && rec.ghost);
  if (look.skin && modelCarReady('skin_' + look.skin, 'lo')) return buildCarMesh(0xffffff, 'skin_' + look.skin, 'lo', kartNum());
  const paint = look.paint ? look.paint.color : ct.color, finish = look.paint && look.paint.finish !== 'gloss' ? look.paint.finish : null;
  return buildCarMesh(paint, ct.kind, 'lo', kartNum(), finish, look.decal);
}
const loadGhostSkin = (rec) => { const skin = splitGhost(rec && rec.ghost).skin; return skin ? loadSkin(skin).catch(() => {}) : null; };
const ghostFrames = (g) => (g ? Float32Array.from(splitGhost(g).frames) : null);

// cambia el fantasma de una ranura (azul = tu grupo, dorado = récord de la pista)
function setGhost(slot, ct, gold, name, rec) {
  const old = S[slot]; if (old && old.root.parent) old.root.parent.remove(old.root);
  S[slot] = null; if (!ct || !S.scene || !carAssetReady(ct, 'lo')) return;
  const m = ghostCar(ct, rec); makeGhost(m.root, gold, name || lb.name); S.scene.add(m.root);
  try { renderer.compile(m.root, camera, S.scene); } catch (e) { /* se prepara al dibujarse */ }
  m.root.visible = false; S[slot] = m;
}
function dailyLap(c, lt, done) {
  const d = S.daily, valid = !S.lapInvalid && lt > 8; S.lapInvalid = false;
  const s1 = d.cur[0], s2 = d.cur[1], s3 = s1 != null && s2 != null ? lt - s1 - s2 : null; d.cur = [null, null, null];
  const prev = d.ref ? d.ref.time : null; let newBest = false;
  if (valid) {
    missionEvent('lap', { track: 'reto' });
    d.times.push({ t: lt, s: [s1, s2, s3], g: d.kind === 'official' ? packGhost(S.ghostRec, eco.look()) : null }); S.lastLap = lt;
    if (prev == null || lt < prev - 1e-6) { // nueva mejor vuelta personal del día: pasa a ser el fantasma y la referencia del diferencial
      newBest = true; d.ref = { day: dailyKey, time: lt, prof: Array.from(S.curProf, (v) => (v < 0 ? -1 : Math.round(v * 1000) / 1000)), ghost: packGhost(S.ghostRec, eco.look()) };
      store.set('dr.dailyref', d.ref); S.refProf = d.ref.prof; S.refFill = fillProf(S.refProf); S.ghostBest = Float32Array.from(S.ghostRec); S.lapPB = lt; S.bestLap = lt;
    }
  }
  S.curProf.fill(-1); S.ghostRec = []; S.deltaS = null; S.lapRec = 1e9;
  const gap = prev != null && valid ? (newBest ? 'MEJOR VUELTA DE HOY' : `+${(lt - prev).toFixed(3)} s vs. tu mejor`) : (valid ? 'Primera referencia' : '');
  sound.play(newBest ? 'purple' : 'lap'); showRaceBanner(`VUELTA ${Math.min(done, d.laps)}/${d.laps}${valid ? '' : ', NO VÁLIDA'}`, fmtS(lt), gap, newBest ? 'green' : '');
}
function onPlayerLap(c, lt, done) {
  S.deltaS = null;
  if (S.mode === 'tt' && S.ghostRec.length > 160) { (S.sessLaps || (S.sessLaps = [])).push({ t: lt, ghost: packGhost(S.ghostRec, eco.look()), car: c.type.id, valid: !S.lapInvalid }); if (S.sessLaps.length > 12) S.sessLaps.shift(); } // para la repetición del final
  for (let k = 0; k < 3; k++) { const e = $('s' + k); e.className = 'sec' + (k === 0 ? ' cur' : ''); e.lastElementChild.textContent = '--'; } // cada vuelta empiezan limpias
  if (S.daily) { dailyLap(c, lt, done); return; }
  const key = 'best.' + S.trackInfo.key + '.' + S.tr.seed + '.g:' + c.type.group;
  const valid = !S.lapInvalid && (S.mode === 'tt' || done > 1) && (!S.bench || lt > S.bench.lap * 0.6);
  S.lapInvalid = false;
  if (valid) S.lastLap = lt;
  const cls = valid ? classify(lt, S.lapPB, S.lapRec) : '';
  let newPB = false; const previousPB = S.lapPB;
  if (valid) {
    missionEvent('lap', { track: S.trackInfo.key }); if (previousPB != null && previousPB < 1e8 && lt < previousPB) missionEvent('pb');
    { const ck = 'pb.' + S.trackInfo.key + '.' + S.tr.seed + '.' + c.type.id, cr = store.get(ck); // tu mejor con este coche (clasificación online y local por coche)
      if (!cr || cr.lap == null || lt < cr.lap) { store.set(ck, { ...(cr || { sec: [null, null, null], prof: null }), lap: lt }); lb.submit(trackIdOf(S.trackInfo), c.type.id, Math.round(lt * 1000), S.mode === 'tt' ? packGhost(S.ghostRec, eco.look()) : null).catch(() => {}); } }
    if (S.lapPB == null || lt < S.lapPB) {
      newPB = true; S.lapPB = lt; S.bestLap = lt;
      S.pbRec.lap = lt; S.pbRec.profLap = lt; S.pbRec.prof = Array.from(S.curProf, (v) => (v < 0 ? -1 : Math.round(v * 1000) / 1000));
      store.set('pb.' + S.skey, S.pbRec);
      S.refProf = S.pbRec.prof; S.refName = 'PB'; S.refFill = fillProf(S.refProf);
      if (S.mode === 'tt') {
        store.set(key, { time: lt, ghost: packGhost(S.ghostRec, eco.look()), car: c.type.id, name: lb.name }); // antes leía S.ghostBest, que puede ser null y cortaba el resto de la función (la mejor vuelta no se actualizaba en directo)
      }
      markDaily();
    }
    if (lt < S.lapRec) { S.lapRec = lt; S.recReal = true; S.recWho = 'Tú'; updateRecPanel(); }
    if (S.mode === 'tt') { const tk = 'best.' + S.trackInfo.key + '.' + S.tr.seed + '.track', tb = store.get(tk); if (!tb || lt < tb.time) store.set(tk, { time: lt, ghost: packGhost(S.ghostRec, eco.look()), car: c.type.id, name: lb.name }); } // y el mejor de la pista, para el fantasma dorado
    if (S.mode === 'tt' && newPB) { // el fantasma gris pasa a ser esta vuelta (mejor de la categoría); si además es la mejor de todos, pasa a dorado
      const showGray = sel.ghostMine !== false, showGold = sel.ghostBest !== false, isGold = S.goldTime == null || lt < S.goldTime - 1e-6;
      if (isGold) { // tu vuelta es la mejor de la categoría entre todos: un solo fantasma dorado
        S.goldTime = lt; setGhost('ghostMesh', c.type, true, lb.name, { ghost: packGhost(S.ghostRec, eco.look()) }); setGhost('ghostGold', null); S.ghostBestGold = null;
        S.ghostBest = (showGray || showGold) ? Float32Array.from(S.ghostRec) : null;
      } else { // sigue existiendo un dorado de otro jugador: el gris es tu vuelta
        setGhost('ghostMesh', c.type, false, lb.name, { ghost: packGhost(S.ghostRec, eco.look()) }); S.ghostBest = showGray ? Float32Array.from(S.ghostRec) : null;
      }
    }
    setTimeout(() => refreshOnlineRecords(S.raceNo), 2500); // por si otros jugadores han marcado mejores tiempos
  }
  S.curProf.fill(-1);
  if (S.mode === 'tt') S.ghostRec = [];
  c.bestLap = c.bestLap == null ? lt : Math.min(c.bestLap, lt);
  if (S.gp && S.gp.phase === 'quali' && valid) S.gp.qBest = S.gp.qBest == null ? lt : Math.min(S.gp.qBest, lt);
  if (S.mode === 'tt' || done < S.laps) {
    sound.play(cls === 'purple' ? 'purple' : 'lap');
    const md = newPB ? medalFor(lt, S.bench && S.bench.lap) : '';
    const gap = previousPB != null && previousPB < 1e8 ? `${newPB ? 'NUEVO RÉCORD' : `${lt - previousPB >= 0 ? '+' : '−'}${Math.abs(lt - previousPB).toFixed(3)} s vs. mejor`}` : 'Primera vuelta registrada';
    showRaceBanner(newPB ? 'MEJOR VUELTA PERSONAL' : `VUELTA ${done}${valid ? '' : ', NO VÁLIDA'}`, fmtS(lt), `${gap}${md ? ', ' + md : ''}`, CLS_MSG[cls]);
  }
}

let lastCountTxt = '';
function flashCount(txt) { const el = $('count'); if (txt === lastCountTxt) return; lastCountTxt = txt; el.textContent = txt; el.className = ''; if (txt) { void el.offsetWidth; el.className = 'pop'; } }
function onPlayerFinish() {
  sound.play('finish');
  S.finishedAt = S.t;
  showMsg('¡META!', 2000);
  if (S.mode === 'race') { S.waitRes = true; const pos = raceOrder().indexOf(S.player) + 1, left = S.cars.filter((c) => !c.finished && !(c.net && c.net.gone)).map(codeOf); showMsg('🏁 P' + pos + (left.length ? ', esperando a ' + left.join(', ') + '…' : ''), 4000); }
  else setTimeout(() => { if (S.state === 'racing' || S.state === 'paused') showResults(); }, 1600);
}

async function fillResultsBoard() {
  const ti = S.trackInfo, car = CARS[sel.car], res = await getRows(ti);
  if (S.state !== 'finished') return;
  const list = rankRows(res.rows, (r) => groupIdOfCar(r.carId) === car.group), me = list.find((r) => r.you);
  const shown = topWithMe(list, 5);
  $('rTable').innerHTML = shown.length ? timeRows(shown, { esc, fmt, carName, best: list[0].ms }) : '<p class="kx-empty">Aún no hay tiempos</p>';
  const md = medalFor(S.lapPB, S.bench && S.bench.lap);
  $('rTitle').textContent = (md ? md + ', ' : '') + (res.online && me ? `Puesto ${me.rank} de ${list.length}` : `Tu mejor vuelta${res.online ? '' : ', solo en este móvil'}`);
}
// rellena los huecos (-1) del perfil de tiempos para poder interpolar sin saltos
function fillProf(prof) {
  if (!prof || !prof.length) return null;
  const a = Float32Array.from(prof, (v) => (v >= 0 ? v : NaN)); let last = -1;
  for (let i = 0; i < a.length; i++) { if (!Number.isNaN(a[i])) { if (last >= 0 && i - last > 1) for (let k = last + 1; k < i; k++) a[k] = a[last] + (a[i] - a[last]) * ((k - last) / (i - last)); last = i; } }
  const first = a.findIndex((v) => !Number.isNaN(v)); if (first < 0) return null;
  for (let i = 0; i < first; i++) a[i] = a[first] * (i / first); for (let i = last + 1; i < a.length; i++) a[i] = a[last];
  const a0 = a[0]; for (let i = 0; i < a.length; i++) a[i] -= a0; // la referencia empieza en 0 s en la línea de meta
  for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) a[i] = a[i - 1]; // a lo largo de una vuelta el tiempo solo crece: se corrigen muestras desordenadas
  return a;
}
// podio: tres escalones (2º, 1º, 3º) con bandera, nombre, coche y tiempo
function podiumHtml(top, me) {
  const step = (r, n) => r ? `<div class="pd p${n}${r.c === me ? ' me' : ''}">${drvIc(drvOf(r.c))}<b>${esc(r.c.isPlayer ? 'TÚ' : r.c.name)}</b><small>${esc(r.c.type.name)}</small><em>${r.est ? '~' : ''}${fmt(r.t)}</em><div class="blk">${n}</div></div>` : '';
  return `<div class="podium">${step(top[1], 2)}${step(top[0], 1)}${step(top[2], 3)}</div>`;
}
const confettiHtml = () => '<div class="confetti">' + Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 2.8 + (i % 5)) % 100}%;animation-delay:${(i % 9) * 0.18}s;background:${['#ffc928', '#e10600', '#22c55e', '#4aa8ff', '#fff', '#b44bff'][i % 6]}"></i>`).join('') + '</div>';
function showResults() {
  S.state = 'finished';
  if (S.daily) { endDaily(); return; }
  const p = S.player, rows = [];
  const order = S.finishOrder.slice();
  const rank = order.indexOf(p) + 1;
  const benchLap = S.bench ? S.bench.lap : null;
  let extra = '';
  $('againBtn').textContent = S.online ? 'Volver a la sala' : 'Otra vez';
  if (S.gp && S.gp.phase === 'quali') {
    const ti = S.trackInfo; if (!S.gp.field) S.gp.field = makeField(ti);
    const list = S.gp.field.map((f) => ({ n: f.driver.name, d: f.driver, t: f.t })).concat([{ n: 'TÚ', d: playerDrv(), t: S.gp.qBest != null ? S.gp.qBest : 1e9, me: 1 }]).sort((a, b) => a.t - b.t);
    const pos = list.findIndex((r) => r.me) + 1;
    list.forEach((r, i) => rows.push(`<tr class="${r.me ? 'me' : ''}"><td>${i + 1}º</td><td>${drvIc(r.d, 1)}${esc(r.n)}</td><td>${r.t < 1e8 ? fmt(r.t) : '—'}</td></tr>`));
    $('rBig').textContent = 'P' + pos; $('rTitle').textContent = 'CLASIFICACIÓN';
    $('againBtn').textContent = 'EMPEZAR CARRERA, 5 VUELTAS';
  } else if (S.mode === 'race') {
    const fin = S.cars.filter((c) => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    const rest = S.cars.filter((c) => !c.finished).map((c) => ({ c, est: S.t + (S.laps * S.tr.len - c.D) / Math.max(14, c.speed) })).sort((a, b) => a.est - b.est);
    const all = fin.map((c) => ({ c, t: c.finishTime, est: false })).concat(rest.map((r) => ({ c: r.c, t: r.est, est: true })));
    const prank = all.findIndex((r) => r.c === p) + 1;
    if (!(S.gp && S.gp.phase === 'quali')) acc.submitResult(trackIdOf(S.trackInfo), p.type.id, prank, all.length); // victorias y podios de la cuenta
    $('rBig').textContent = prank + 'º'; $('rTitle').textContent = prank === 1 ? '¡VICTORIA!' : prank <= 3 ? '¡PODIO!' : 'META';
    extra = podiumHtml(all.slice(0, 3), p) + (prank <= 3 ? confettiHtml() : '');
    // vuelta rápida de la carrera y mejor de cada uno
    let fl = null; for (const r of all) (r.c.laps || []).forEach((t, i) => { if (!fl || t < fl.t) fl = { c: r.c, t, i }; });
    const nm = (c) => esc(c.isPlayer ? 'TÚ' : c.name), win = all[0];
    const gapTxt = (r, i) => { if (i === 0) return fmt(r.t); if (r.c.net && r.c.net.gone && !r.c.finished) return 'ABANDONO'; const lg = (r.c.laps || []).length < S.laps && !r.c.finished ? Math.floor((win.c.D - r.c.D) / S.tr.len) : 0; return lg >= 1 ? '+' + lg + ' vuelta' + (lg > 1 ? 's' : '') : (r.est ? '~' : '') + '+' + (r.t - win.t).toFixed(3); };
    const cls = all.map((r, i) => { const b = bestOf(r.c); return `<tr class="${r.c === p ? 'me' : ''}"><td>${i + 1}º</td><td>${drvIc(drvOf(r.c), 1)}${nm(r.c)}</td><td class="rgap">${gapTxt(r, i)}</td><td class="${fl && fl.c === r.c ? 'fl' : ''}">${b != null ? fmt(b) : '--'}</td></tr>`; }).join('');
    const lapRows = Array.from({ length: S.laps }, (_, k) => `<tr><td>V${k + 1}</td>${all.map((r) => { const t = (r.c.laps || [])[k], b = bestOf(r.c); return `<td class="${t == null ? '' : fl && fl.c === r.c && fl.i === k ? 'fl' : t === b ? 'pb' : ''}">${t != null ? fmt(t) : '--'}</td>`; }).join('')}</tr>`).join('');
    rows.push(`<div class="rtabs"><button type="button" class="on" data-rt="cls">Clasificación</button><button type="button" data-rt="laps">Vueltas</button></div>
      <div data-rp="cls"><table class="rcls"><tr class="rh"><td></td><td>Piloto</td><td>Tiempo</td><td>Mejor vuelta</td></tr>${cls}</table>
      ${fl ? `<div class="rfl"><b>VUELTA RÁPIDA</b>${drvIc(drvOf(fl.c), 1)}${nm(fl.c)} <em>${fmt(fl.t)}</em> <small>vuelta ${fl.i + 1}</small></div>` : ''}</div>
      <div data-rp="laps" hidden><div class="rlaps"><table><tr class="rh"><td></td>${all.map((r) => `<td>${esc(codeOf(r.c))}</td>`).join('')}</tr>${lapRows}</table></div><p class="rkey"><i class="fl"></i>vuelta rápida <i class="pb"></i>mejor de cada piloto</p></div>`);
  } else {
    const md = medalFor(S.lapPB, benchLap);
    $('rBig').textContent = S.lapPB != null ? fmt(S.lapPB) : 'Sin tiempo'; $('rTitle').textContent = S.lapPB != null ? (md ? md + ', ' : '') + 'Tu mejor vuelta' : 'Sesión terminada';
    rows.push('<p class="kx-empty">' + lp(20) + '</p>'); fillResultsBoard();
    const st = streakInfo();
    if (S.trackInfo.key === 'daily') extra = `<div class="streak">Racha: ${st.n} día${st.n === 1 ? '' : 's'}</div>`;
  }
  $('rTable').innerHTML = rows.length && rows[0].startsWith('<tr') ? '<table>' + rows.join('') + '</table>' : rows.join('');
  $('rTable').classList.toggle('rrace', S.mode === 'race' && !(S.gp && S.gp.phase === 'quali'));
  const isRec = S.lapPB != null && S.bench && S.lapPB < S.bench.lap - 1e-6;
  $('rNew').innerHTML = (S.mode === 'race' ? '' : '') + (isRec ? '<span class="newrec">¡Récord de pista!</span>' : '') + extra;
  $('replayBtn').hidden = !(S.sessLaps && S.sessLaps.length);
  $('results').classList.remove('hidden'); $('touch').classList.add('hidden');
}
// repetición de tu vuelta: la mejor de la sesión contra tu récord y los mejores de otros pilotos, con todas las cámaras
async function openLapReplay() {
  const ti = S.trackInfo, p = S.player, laps = S.sessLaps || []; if (!ti || !p || !laps.length) return;
  const ok = laps.filter((l) => l.valid), mine = (ok.length ? ok : laps).reduce((a, b) => (b.t < a.t ? b : a)), type = p.type, me = lb.name || 'Tú';
  const btn = $('replayBtn'); btn.disabled = true; btn.innerHTML = lp(18) + 'Preparando…';
  const drivers = [{ username: me, ghost: mine.ghost, car: mine.car, ms: Math.round(mine.t * 1000), user_id: 'me' }];
  const own = S.daily ? null : store.get('best.' + ti.key + '.' + S.tr.seed + '.g:' + type.group);
  if (own && own.ghost && Math.abs(own.time - mine.t) > 0.002) drivers.push({ username: me + ' (récord)', ghost: own.ghost, car: own.car || type.id, ms: Math.round(own.time * 1000), user_id: 'pb' });
  if (!S.daily) { const carIds = CARS.filter((c) => c.group === type.group).map((c) => c.id); let rows = []; try { rows = await lb.topGhosts(trackIdOf(ti), carIds, layoutSince(ti.key, type.group), 5); } catch (_) { /* sin red */ }
    for (const r of rows) if (!r.you && drivers.length < 6) drivers.push({ username: r.name, ghost: r.ghost, car: r.car, ms: r.ms, user_id: r.key }); }
  else { if (S.daily.rival && S.daily.rival.ghost) drivers.push({ username: S.daily.rival.name || 'Rival', ghost: S.daily.rival.ghost, car: type.id, ms: Math.round(S.daily.rival.time * 1000), user_id: 'rv' }); }
  btn.disabled = false; btn.textContent = 'Ver repetición';
  const tk = { tr: S.tr, th: S.th, flag: FLAGS[countryOf(ti)[0]] }, name = (ti.th.name || ti.name).replace(/, .*$/, '');
  $('results').classList.add('hidden'); clearRace(); S.state = 'replay';
  const done = () => { S.state = 'finished'; $('results').classList.remove('hidden'); $('replayBtn').hidden = true; };
  const opened = await RP.open({ tk, drivers, title: 'Repetición, ' + name, sub: drivers.length > 1 ? drivers.length + ' pilotos: tu mejor vuelta contra ' + (drivers.length > 2 ? 'los más rápidos' : drivers[1].username) : me + ', ' + fmt(mine.t), onClose: done });
  if (!opened) done();
}

// ---------- efectos ----------
function wheelPos(c, sx, sz, out) {
  const sn = Math.sin(c.psi), cs = Math.cos(c.psi);
  out.x = c.x + (-cs * sx * 0.95 + sn * sz * 1.35) * CS; out.z = c.z + (sn * sx * 0.95 + cs * sz * 1.35) * CS; out.y = c.loc.h;
}
const wp = { x: 0, y: 0, z: 0 };
function sparks(c, e) {
  const P = S.particles; if (!P) return;
  const n = clamp(Math.floor(e.v * 0.72), 4, 22), side = e.side || 1;
  const nx = -Math.cos(c.psi) * side, nz = Math.sin(c.psi) * side;
  const x = c.x + nx * 0.65, z = c.z + nz * 0.65;
  for (let i = 0; i < n; i++) P.emit(x, c.y + 0.28 + Math.random() * 0.55, z, nx * (2 + Math.random() * 7) + c.vx * 0.08, 1 + Math.random() * 5, nz * (2 + Math.random() * 7) + c.vz * 0.08, 0.28 + Math.random() * 0.32, 0.32, 0.06, 1, 0.68 + Math.random() * 0.25, 0.24, 0.95, 2.2, 13);
}
function dust(c, v) {
  const P = S.particles; if (!P) return;
  const th = S.th, col = new THREE.Color(th.dust || th.dirt);
  for (let i = 0; i < 10; i++) P.emit(c.x + (Math.random() - 0.5) * 2, c.loc.h + 0.2, c.z + (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6, 1 + Math.random() * 2, (Math.random() - 0.5) * 6, 0.7, 1, 3.5, col.r + 0.2, col.g + 0.2, col.b + 0.2, 0.5, 2);
}
function emitFx(dt) {
  const P = S.particles, tr = S.tr; if (!P) return;
  const pl = S.player;
  const th = S.th, cDirt = new THREE.Color(th.dirt), cGrass = new THREE.Color(th.grass);
  for (const c of S.cars) {
    const dxp = c.x - pl.x, dzp = c.z - pl.z;
    if (dxp * dxp + dzp * dzp > 110 * 110) continue;
    const slip = Math.abs(c.vl);
    if (!c.air && c.speed > 9 && (slip > 3.2 || (c.drifting && slip > 1.5))) {
      for (const sx of [-1, 1]) {
        wheelPos(c, sx, -1, wp);
        const snow = c.surf === 'snow' || c.surf === 'ice', smokeRate = c.drifting ? 0.36 : 0.18;
        if (Math.random() < smokeRate) P.emit(wp.x, wp.y + 0.25, wp.z, c.vx * 0.045 + (Math.random() - 0.5) * 1.2, 0.35 + Math.random() * 0.65, c.vz * 0.045 + (Math.random() - 0.5) * 1.2, snow ? 0.85 : (c.drifting ? 1.05 : 0.72), 0.65, snow ? 2.5 : (c.drifting ? 3.2 : 2.4), snow ? 0.78 : 0.76, snow ? 0.88 : 0.8, snow ? 0.98 : 0.86, c.drifting ? 0.4 : 0.27, 0.9);
        if (c.drifting && Math.random() < 0.16) P.emit(wp.x, wp.y + 0.12, wp.z, (Math.random() - 0.5) * 5, 1 + Math.random() * 2.5, (Math.random() - 0.5) * 5, 0.26, 0.28, 0.03, 1, 0.68, 0.25, 0.92, 1.2, 11);
        // marcas
        markTire(c, 0.09);
      }
    }
    if (!c.air && c.brake > 0.68 && c.speed > 18) {
      for (const side of [-1, 1]) { wheelPos(c, side, -1, wp); markTire(c, th.surface === 'snow' ? 0.035 : 0.075); }
    }
    if (c.offroad && c.speed > 10 && !c.air) {
      const dustCol = new THREE.Color(th.dust || th.dirt), snow = th.surface === 'snow';
      for (const sx of [-1, 1]) { wheelPos(c, sx, -1, wp); markTire(c, snow ? 0.035 : 0.06); if (Math.random() < 0.6) P.emit(wp.x, wp.y + 0.2, wp.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, snow ? 0.9 : 0.7, 0.6, snow ? 3.4 : 2.4, dustCol.r + 0.04, dustCol.g + 0.04, dustCol.b + 0.04, 0.5, 2); }
    }
    if (th.rally && c.speed > 6 && !c.air && !c.offroad && (c.puddleWater || 0) < 0.3) { // tierra suelta: estela de polvo pesada y persistente tras cada coche
      const dc = new THREE.Color(th.dust || th.dirt), sp = Math.min(1, c.speed / 45), slide = Math.min(1, Math.abs(c.vl) / 6), pw = c === pl ? 1 : 0.6;
      const sn = Math.sin(c.psi), cs = Math.cos(c.psi), thr = c.throttle || 0, spin = Math.min(1, 0.25 + thr * 0.6 + slide * 0.8);
      for (const sx of [-1, 1]) {
        wheelPos(c, sx, -1, wp);
        // nube baja y ancha que sale de la rueda y se queda flotando atrás
        if (Math.random() < (0.45 + 0.75 * sp + 0.5 * slide) * pw) { const sh = 0.84 + Math.random() * 0.2; P.emit(wp.x, wp.y + 0.2, wp.z, -sn * (1.2 + sp * 2.6) + (Math.random() - 0.5) * 2.4 + c.vx * 0.12, 0.7 + Math.random() * 1.5, -cs * (1.2 + sp * 2.6) + (Math.random() - 0.5) * 2.4 + c.vz * 0.12, 1.5 + sp * 1.0 + slide * 0.5, 0.7, 4.6 + slide * 2.2 + sp * 1.2, Math.min(1, dc.r * sh + 0.12), Math.min(1, dc.g * sh + 0.1), Math.min(1, dc.b * sh + 0.08), 0.3 + 0.2 * slide, 0.9); }
        // chorro de tierra y guijarros que sale despedido por la rueda motriz (cola de gallo)
        if (Math.random() < (0.25 + 0.5 * spin) * pw) P.emit(wp.x, wp.y + 0.15, wp.z, -sn * (3 + sp * 7 * spin) + (Math.random() - 0.5) * 3, 1.5 + Math.random() * 3.2 * spin, -cs * (3 + sp * 7 * spin) + (Math.random() - 0.5) * 3, 0.45 + Math.random() * 0.35, 0.25, 0.7, dc.r * 0.78, dc.g * 0.72, dc.b * 0.65, 0.85, 0.6, 14);
      }
      // columna de polvo densa justo detrás del coche cuando va rápido o derrapando
      if (Math.random() < (sp * 0.7 + slide * 0.6) * pw) P.emit(c.x - sn * 3.4 + (Math.random() - 0.5) * 1.8, c.loc.h + 0.6, c.z - cs * 3.4 + (Math.random() - 0.5) * 1.8, -sn * 1.5 + (Math.random() - 0.5), 1.2 + Math.random() * 1.2, -cs * 1.5 + (Math.random() - 0.5), 2.2 + sp * 0.8, 1.6, 7.5 + slide * 2, Math.min(1, dc.r + 0.16), Math.min(1, dc.g + 0.14), Math.min(1, dc.b + 0.1), 0.2 + 0.12 * slide, 0.7);
    }
    if ((th.weather === 'rain' || (th.rally && c.puddleWater > 0.3)) && c.speed > 10 && !c.air) {
      const sn = Math.sin(c.psi), cs = Math.cos(c.psi), spray = Math.max(0.24, c.puddleWater || c.offroadFactor * 0.55 || (Math.abs(c.vl) > 2.5 ? 0.45 : 0));
      for (const side of [-1, 1]) { wheelPos(c, side, -1, wp); if (Math.random() < 0.72) P.emit(wp.x, wp.y + 0.12, wp.z, -sn * 1.5 + (Math.random() - 0.5) * 2, 1.4 + Math.random() * 2.4, -cs * 1.5 + (Math.random() - 0.5) * 2, 0.42, 0.5, 1.6, 0.62, 0.78, 0.9, 0.32 * spray, 1.4, 1.2); }
    }
    if (!c.air) { // humo del tubo de escape en todos los coches: leve al ralentí, más y más oscuro al acelerar, y una bocanada al soltar el gas
      const sn = Math.sin(c.psi), cs = Math.cos(c.psi), ex = c.x - sn * 2.7 * CS, ez = c.z - cs * 2.7 * CS, ey = c.y + 0.34, thr = c.throttle || 0, lift = (c.exThr || 0) - thr; c.exThr = thr;
      if (Math.random() < 0.12 + thr * 0.55) { const g = 0.56 - thr * 0.22; P.emit(ex + (Math.random() - 0.5) * 0.2, ey, ez + (Math.random() - 0.5) * 0.2, -sn * 0.7 + (Math.random() - 0.5) * 0.4, 0.6 + Math.random() * 0.8 + thr * 0.6, -cs * 0.7 + (Math.random() - 0.5) * 0.4, 0.5 + thr * 0.5, 0.26 + thr * 0.22, 1.7 + thr * 0.9, g, g, g + 0.03, 0.26 + thr * 0.2, 1.25); }
      if (lift > 0.35 && c.speed > 8) for (let i = 0; i < 3; i++) P.emit(ex + (Math.random() - 0.5) * 0.25, ey, ez + (Math.random() - 0.5) * 0.25, -sn * 0.9 + (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.9, -cs * 0.9 + (Math.random() - 0.5) * 0.6, 0.5, 0.22, 1.6, 0.34, 0.34, 0.36, 0.3, 1.2);
    }
  }
  const rainK = th.weather === 'rain' ? 1 : rainAt(S.tr, pl.D); // lluvia general o microclima por tramos
  if (rainK > 0.05 || th.surface === 'snow') {
    const rain = rainK > 0.05, count = Math.max(1, Math.round((rain ? (MOBILE ? 8 : 16) * rainK : (MOBILE ? 7 : 14)))), tint = rain ? [0.68, 0.8, 0.96] : [0.88, 0.94, 1];
    for (let i = 0; i < count; i++) {
      const x = pl.x + (Math.random() - 0.5) * 34, z = pl.z + (Math.random() - 0.5) * 34;
      P.emit(x, pl.y + 7 + Math.random() * 11, z, rain ? -pl.vx * 0.1 : 0.1, rain ? -18 : -1.5 - Math.random() * 2.5, rain ? -pl.vz * 0.1 : 0.1, rain ? 0.36 : 1.8, rain ? 0.035 : 0.09, rain ? 0.022 : 0.045, tint[0], tint[1], tint[2], rain ? 0.25 : 0.52, rain ? 0.15 : 0.35, 0);
    }
  }
  P.mat.uniforms.k.value = (renderer.domElement.height * 0.5) / Math.tan((camera.fov * Math.PI) / 360);
  P.update(dt);
}
const skidDummy = new THREE.Object3D();
function markTire(c, lift = 0.07) {
  if (!S.skid) return;
  const k = S.skidI; S.skidI = (S.skidI + 1) % S.skidN;
  skidDummy.position.set(wp.x, wp.y + lift, wp.z); skidDummy.rotation.set(0, c.psi, 0); skidDummy.scale.set(1, 1, 1); skidDummy.updateMatrix();
  S.skid.setMatrixAt(k, skidDummy.matrix); S.skid.instanceMatrix.needsUpdate = true;
}

// ---------- cámara ----------
// ¿los próximos m metros son recta? Para soltar el piloto automático donde no pille una curva
function straightAhead(tr, D, m, kMax = 0.011) { const i0 = Math.floor((((D % tr.len) + tr.len) % tr.len) / tr.ds); for (let k = 0; k * tr.ds <= m; k++) if (tr.absK[(i0 + k) % tr.N] > kMax) return false; return true; }
// ---------- cámaras de carrera: 0 cerca, 1 lejos, 2 a bordo, 3 morro, 4 TV, 5 helicóptero ----------
// ---- retrovisor: una cámara detrás del kart que mira hacia atrás; se pinta en una textura y esta se dibuja
// volteada (como un espejo de verdad) en un recuadro arriba, debajo de los tiempos
const MIR = { cam: new THREE.PerspectiveCamera(42, 3.3, 0.3, 1200), rt: null, scene: new THREE.Scene(), oc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad: null, n: 0, frame: null, top: 0, topT: 0, vp: new THREE.Vector4(), sz: new THREE.Vector2(), look: new THREE.Vector3() };
const mirrorOn = () => (sel.mirror != null ? !!sel.mirror : S.mode === 'race');
function renderMirror() {
  const show = mirrorOn() && S.player && S.scene && !S.introCam && (S.state === 'racing' || S.state === 'countdown' || S.state === 'finished') && S.camMode < 4 && !document.body.classList.contains('in-replay') && $('results').classList.contains('hidden');
  if (!MIR.frame) { MIR.frame = document.createElement('div'); MIR.frame.id = 'mirror'; document.body.appendChild(MIR.frame); }
  MIR.frame.style.display = show ? '' : 'none'; if (!show) return;
  const W = innerWidth, w = Math.round(Math.min(MOBILE ? 230 : 380, W * 0.32)), h = Math.round(w / 3.3);
  if (performance.now() - MIR.topT > 1000) { MIR.topT = performance.now(); const r = $('h-time').getBoundingClientRect(); MIR.top = r.height ? r.bottom + 6 : 8; }
  const x = Math.round((W - w) / 2), y = Math.round(MIR.top);
  const fs = MIR.frame.style; fs.left = x + 'px'; fs.top = y + 'px'; fs.width = w + 'px'; fs.height = h + 'px';
  const dpr = renderer.getPixelRatio(), rw = Math.max(64, Math.round(w * dpr * 0.8)), rh = Math.max(24, Math.round(h * dpr * 0.8));
  if (!MIR.rt || MIR.rt.width !== rw || MIR.rt.height !== rh) {
    if (MIR.rt) MIR.rt.dispose(); MIR.rt = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType });
    if (!MIR.quad) { MIR.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide })); MIR.quad.scale.x = -1; MIR.scene.add(MIR.quad); }
    MIR.quad.material.map = MIR.rt.texture; MIR.quad.material.needsUpdate = true; MIR.n = 0;
  }
  if (!MOBILE || MIR.n++ % 2 === 0) { // en el móvil se repinta un fotograma de cada dos
    const c = S.player, a = S.alpha, px = lerp(c.px, c.x, a), py = lerp(c.py, c.y, a), pz = lerp(c.pz, c.z, a), psi = c.ppsi + wrapPi(c.psi - c.ppsi) * a, fx = Math.sin(psi), fz = Math.cos(psi);
    MIR.cam.aspect = w / h; MIR.cam.updateProjectionMatrix();
    MIR.cam.position.set(px - fx * 1.1, py + 1.05, pz - fz * 1.1); MIR.look.set(px - fx * 30, py + 0.4, pz - fz * 30); MIR.cam.lookAt(MIR.look);
    const pts = S.particles && S.particles.pts, pv = pts && pts.visible; if (pts) pts.visible = false; // sin el humo de tus ruedas delante del espejo
    const prev = renderer.getRenderTarget(); renderer.setRenderTarget(MIR.rt); renderer.render(S.scene, MIR.cam); renderer.setRenderTarget(prev); if (pts) pts.visible = pv;
  }
  renderer.getViewport(MIR.vp); renderer.getSize(MIR.sz);
  const k = MIR.sz.x / W, ac = renderer.autoClear;
  renderer.autoClear = false; renderer.setScissorTest(true);
  renderer.setViewport(x * k, MIR.sz.y - (y + h) * k, w * k, h * k); renderer.setScissor(x * k, MIR.sz.y - (y + h) * k, w * k, h * k);
  renderer.render(MIR.scene, MIR.oc);
  renderer.setScissorTest(false); renderer.setViewport(MIR.vp); renderer.autoClear = ac;
}
function toggleMirror() { sel.mirror = !mirrorOn(); store.set('sel', sel); showMsg(sel.mirror ? 'RETROVISOR' : 'SIN RETROVISOR', 900, 'cy'); }
const CAMS = ['Cámara cerca', 'Cámara lejos', 'A bordo', 'Morro', 'Cámara de TV', 'Helicóptero'];
const camV = new THREE.Vector3(), camL = new THREE.Vector3();
const setFov = (f) => { if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } };
function cycleCam() { S.camMode = (S.camMode + 1) % CAMS.length; sel.camMode = S.camMode; store.set('sel', sel); S.tvCam = null; S.heliCam = null; showMsg(CAMS[S.camMode].toUpperCase(), 900, 'cy'); }
function specialCam(dt, snap, c, x, y, z, psi) {
  const m = S.camMode, sn = Math.sin(psi), cs = Math.cos(psi), tr = S.tr;
  if (m === 2) { // a bordo: en los ojos del piloto, con el volante y las manos delante
    const head = c.mesh.pilot && c.mesh.pilot.head; if (head) head.getWorldPosition(camV); else camV.set(x, y + 0.95, z);
    camera.position.set(camV.x + sn * 0.05, camV.y + 0.06, camV.z + cs * 0.05);
    camera.lookAt(x + sn * 18, camV.y - 0.55 - (c.visPitch || 0) * 6, z + cs * 18);
    camera.rotateZ(-(c.visRoll || 0) * 0.7); // el horizonte se inclina con el kart
    setFov(camera.aspect < 1 ? 96 : 82);
  } else if (m === 3) { // morro: pegada al suelo, delante del parachoques
    camera.position.set(x + sn * 1.15, y + 0.42, z + cs * 1.15);
    camera.lookAt(x + sn * 20, y + 0.25, z + cs * 20);
    setFov(camera.aspect < 1 ? 100 : 84);
  } else if (m === 4) { // TV: cámaras fijas junto a la pista que van pasando el relevo
    const along = (i) => { let d = i * tr.ds - (((c.D % tr.len) + tr.len) % tr.len); if (d < -tr.len / 2) d += tr.len; if (d > tr.len / 2) d -= tr.len; return d; };
    if (!S.tvCam || along(S.tvCam.i) < -22 || along(S.tvCam.i) > 140) {
      const i = Math.floor((((c.D + 55) % tr.len) + tr.len) % tr.len / tr.ds) % tr.N, side = tr.kap[i] > 0 ? -1 : 1, off = Math.min((tr.half || 5) + 2.6, (tr.wall || 9) - 0.7);
      S.tvCam = { i, x: tr.X[i] - tr.TZ[i] * off * side, z: tr.Z[i] + tr.TX[i] * off * side, y: tr.Y[i] + 2.5 };
    }
    camera.position.set(S.tvCam.x, S.tvCam.y, S.tvCam.z); camera.lookAt(x, y + 0.45, z);
    const dd = Math.hypot(x - S.tvCam.x, z - S.tvCam.z); setFov(clamp(2 * Math.atan(4.2 / Math.max(1, dd)) * 180 / Math.PI, 14, 62));
  } else { // helicóptero: sigue al kart desde arriba y un poco de lado
    const w = S.heliCam || (S.heliCam = { x: x - sn * 30, y: y + 24, z: z - cs * 30 }), f = snap ? 1 : 1 - Math.exp(-2.4 * dt);
    w.x += (x - sn * 24 + cs * 9 - w.x) * f; w.y += (y + 21 - w.y) * f; w.z += (z - cs * 24 - sn * 9 - w.z) * f;
    camera.position.set(w.x, w.y, w.z); camera.lookAt(x + sn * 7, y, z + cs * 7); setFov(52);
  }
}
// ---------- intro: helicóptero alrededor del circuito que baja hasta la espalda del kart ----------
function startIntro(again) {
  const tr = S.tr, p = S.player; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ys = 0, n = 0;
  for (let i = 0; i < tr.N; i += 2) { x0 = Math.min(x0, tr.X[i]); x1 = Math.max(x1, tr.X[i]); z0 = Math.min(z0, tr.Z[i]); z1 = Math.max(z1, tr.Z[i]); ys += tr.Y[i]; n++; }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, R = Math.min(520, Math.hypot(x1 - x0, z1 - z0) / 2);
  const aEnd = Math.atan2(p.z - cz, p.x - cx);
  S.introCam = { t: again ? 4.6 * 0.6 : 0, dur: 4.6, cx, cz, cy: ys / n, hd: R * 1.05 + 20, h: R * 0.62 + 28, a0: aEnd - 0.85 };
  S.introNext = S.state; S.state = 'intro'; document.body.classList.add('intro');
  const ti = S.trackInfo, mode = S.daily ? 'Reto diario' : S.gp ? 'Gran Premio' : S.mode === 'race' ? 'Carrera' : 'Contrarreloj';
  let el = $('introCard'); if (!el) { el = document.createElement('div'); el.id = 'introCard'; document.body.appendChild(el); }
  el.innerHTML = `<i class="ic-kerb"></i><b>${esc((ti.th.name || ti.name).replace(/, .*$/, ''))}</b><span>${mode}, ${(S.tr.len / 1000).toFixed(2).replace('.', ',')} km</span><small>Toca para saltar</small>`;
  el.className = 'show';
}
function endIntro() {
  if (!S.introCam) return; S.introCam = null; S.state = S.introNext || 'racing'; document.body.classList.remove('intro');
  const el = $('introCard'); if (el) el.className = '';
  camera.near = 0.5; camera.updateProjectionMatrix(); updateCamera(0, true);
  if (S.auto && S.mode === 'tt') showMsg(S.auto === 'run' ? 'VUELTA DE LANZAMIENTO · TOCA LOS MANDOS PARA CONDUCIR' : 'PILOTO AUTOMÁTICO', 3200, 'cy');
}
function skipIntro() { const I = S.introCam; if (!I) return; if (I.t < I.dur * 0.6) I.t = I.dur * 0.6; else I.t = I.dur; }
const smooth5 = (v) => v * v * v * (v * (v * 6 - 15) + 10);
function introCamera(dt, px, py, pz, lx, ly, lz, fov, kx, ky, kz, psi) {
  const I = S.introCam; I.t += dt; const u = Math.min(1, I.t / I.dur), U = 0.6;
  const o = Math.min(1, u / U), a = I.a0 + smooth5(o) * 0.85 * 0.8 + o * 0.85 * 0.2;
  const ox = I.cx + Math.cos(a) * I.hd, oz = I.cz + Math.sin(a) * I.hd, oy = I.cy + I.h * (1 - 0.22 * o);
  if (u < U) { camera.position.set(ox, oy, oz); camL.set(I.cx, I.cy, I.cz); setFov(50); }
  else {
    const k = smooth5((u - U) / (1 - U)), q = 1 - k, bx = kx - Math.sin(psi) * 34, by = ky + 30, bz = kz - Math.cos(psi) * 34; // pasa por encima y detrás del kart
    camera.position.set(q * q * ox + 2 * q * k * bx + k * k * px, q * q * oy + 2 * q * k * by + k * k * py, q * q * oz + 2 * q * k * bz + k * k * pz);
    const kl = Math.min(1, k * 1.6); camL.set(I.cx + (lx - I.cx) * kl, I.cy + (ly - I.cy) * kl, I.cz + (lz - I.cz) * kl);
    setFov(50 + (fov - 50) * k);
  }
  camera.lookAt(camL);
  const el = $('introCard'); if (el && u > 0.78 && el.className === 'show') el.className = 'out';
  if (u >= 1) endIntro();
}
function updateCamera(dt, snap) {
  const c = S.player; if (!c || S.camHold) return; // camHold: cámara fija (capturas de prueba)
  const a = S.alpha == null ? 1 : S.alpha;
  const x = lerp(c.px, c.x, a), y = lerp(c.py, c.y, a), z = lerp(c.pz, c.z, a);
  // Camera follows the car heading in yaw only, with global up kept level.
  const psi = c.ppsi + wrapPi(c.psi - c.ppsi) * a;
  S.camYaw += wrapPi(psi - S.camYaw) * (snap ? 1 : 1 - Math.exp(-14 * dt));
  S.fovT = (S.fovT == null ? 0 : S.fovT); S.fovT += (0 - S.fovT) * (snap ? 1 : 1 - Math.exp(-5 * dt));
  const sn = Math.sin(S.camYaw), cs = Math.cos(S.camYaw);
  const speed = c.speed;
  let fov = 66 + clamp(speed / 62, 0, 1) * 12; if (camera.aspect < 1) fov += (1 - camera.aspect) * 38; // en vertical, más campo de visión
  S.camY += (y - S.camY) * (snap ? 1 : 1 - Math.exp(-9 * dt));
  const sh = S.shake, rx = Math.sin(S.t * 47 + 0.7) * sh * 0.42, ry = Math.sin(S.t * 61 + 2.1) * sh * 0.34;
  const far = S.camMode === 1 ? 1.38 : 1;
  const cd = camera.aspect >= 1 ? (sel.camDist == null ? 0.82 : sel.camDist) : 1, ch = camera.aspect >= 1 ? (sel.camH == null ? 0.72 : sel.camH) : 1; // PC: más cerca y más baja (ajustable en Ajustes)
  const dist = (5.3 + speed * 0.02 + S.fovT * 0.7) * far * cd, hgt = (3.6 + speed * 0.005) * far * ch;
  const cpx = x - sn * dist + rx, cpy = S.camY + hgt + ry, cpz = z - cs * dist;
  const onb = S.camMode === 2 && !S.introCam, head = c.mesh && c.mesh.pilot && c.mesh.pilot.head; if (head && head.visible === onb) head.visible = !onb; // a bordo: sin la cabeza delante de la cámara
  const nearW = (S.camMode === 2 || S.camMode === 3) && !S.introCam ? 0.06 : 0.5; if (camera.near !== nearW) { camera.near = nearW; camera.updateProjectionMatrix(); }
  if (S.introCam) introCamera(dt, cpx, cpy, cpz, x + sn * 4.2, y + 0.35, z + cs * 4.2, fov, x, y, z, psi);
  else if (S.camMode >= 2) specialCam(dt, snap, c, x, y, z, psi);
  else {
    camera.position.set(cpx, cpy, cpz);
    camera.lookAt(x + sn * 4.2, y + 0.35, z + cs * 4.2);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  S.camKick *= Math.exp(-8 * dt);
  S.shake = Math.max(0, S.shake - dt * 2.6);
  if (S.world) S.world.sky.position.copy(camera.position);
}

// ---------- visuales de coche ----------
function updateCarVisual(c, dt) {
  const a = S.alpha, m = c.mesh;
  const x = lerp(c.px, c.x, a), y = lerp(c.py, c.y, a), z = lerp(c.pz, c.z, a), psi = c.ppsi + wrapPi(c.psi - c.ppsi) * a;
  m.root.position.set(x, y, z); m.root.rotation.set(0, psi, 0);
  const sf = clamp(c.speed / 40, 0, 1);
  const impact = clamp(c.impact / 22, 0, 1);
  const isKart = isKartKind(c.type.kind), grp = c.type.group, ks = isKart ? 0.1 : grp === 'f1' ? 0.18 : grp === 'competicion' ? 0.5 : 1; // kart y F1: suspensión durísima; competición: dura
  const kSp = isKart ? 420 : grp === 'f1' ? 380 : grp === 'competicion' ? 220 : 120, kDp = isKart ? 26 : grp === 'f1' ? 25 : grp === 'competicion' ? 16 : 9;
  let pitch = -Math.atan(c.grad) * 0.9;
  if (c.air) pitch = clamp(-Math.atan2(c.vy, Math.max(8, c.speed)) * 0.9, -0.45, 0.45);
  else pitch += (c.brake * sf * 0.075 - c.throttle * (1 - Math.min(1, c.speed / c.type.vmax)) * 0.045 + impact * 0.055) * ks;
  const roll = (-c.steer * sf * 0.075 - c.yawRate * 0.02 + clamp(c.vl * 0.022, -0.2, 0.2) + c.impactSide * impact * 0.11) * ks - (c.loc.bank || 0) * 0.95; // y se inclina con el peralte
  c.impact *= Math.exp(-7 * dt);
  const kk = 1 - Math.exp(-8.5 * dt);
  c.visPitch += (pitch - c.visPitch) * kk; c.visRoll += (roll - c.visRoll) * kk;
  if (c.onKerb && c.speed > 10) c.bounceV += Math.sin(c.wheelSpin * 1.8 + c.psi) * Math.min(5, c.speed * 0.075) * (S.th && S.th.kerbRough ? 3.4 : 1) * (ks < 1 ? (ks < 0.3 ? 0.45 : 0.7) : 1) * dt;
  c.bounceV += (-c.bounce * kSp - c.bounceV * kDp) * dt; c.bounce = clamp(c.bounce + c.bounceV * dt, -0.3, 0.3);
  m.tilt.rotation.set(c.visPitch, 0, c.visRoll); m.tilt.position.y = c.bounce - (c.df || 0) * 0.07; // el efecto suelo aplasta el coche contra el asfalto
  if (isKart && m.flames) { // petardeo del kart al soltar el gas: llamitas cortas en el escape
    c.flameT = (c.flameT || 0) - dt;
    if (c.throttle < 0.08 && c.speed > 12) { if (c.flameT < -0.05 && Math.random() < dt * 7) c.flameT = 0.05 + Math.random() * 0.06; if (c.thrPrev > 0.6 && c.flameT < 0) c.flameT = 0.1; }
    c.thrPrev = c.throttle; m.flames.visible = c.flameT > 0; if (m.flames.visible) m.flames.scale.setScalar(0.7 + Math.random() * 0.7);
  }
  c.wheelSpin += (c.vf / (ks < 1 ? 0.9 : 0.4)) * dt; // el kart gira más despacio visualmente: a su velocidad real los radios hacen efecto estroboscópico
  for (const w of m.wheels) { w.spin.rotation.x = c.wheelSpin; if (w.front) w.pivot.rotation.y = -c.steer * 0.4; }
  if (m.pilot) { const turned = m.pilot.update(dt, { steer: c.steer, sf, brake: c.brake, throttle: c.throttle, bump: c.bounce, cheer: !!c.finished }); if (m.steer) m.steer.pivot.quaternion.setFromAxisAngle(m.steer.axis, -turned * STEER_TURN); }
  m.tail.color.setHex(c.brake > 0.1 ? 0xff2a2a : 0x8a0f0f);
  if (m.hl) updateHeadlights(m, c.brake);
  c.blob.visible = !QUAL.shadows; c.blob.position.set(x, c.loc.h + 0.09, z); c.blob.rotation.y = psi;
  const hh = Math.max(0, y - c.loc.h); const sc = Math.max(0.4, 1 - hh * 0.08); c.blob.scale.set(3.6 * sc * CS * 1.15, 1, 5.4 * sc * CS * 1.15);
  c.blob.material.opacity = Math.max(0.2, 1 - hh * 0.1);
}

// ---------- HUD ----------
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
const miniCtx = $('mini').getContext('2d');
$('mini').onclick = () => { sel.miniFollow = !(sel.miniFollow !== false); store.set('sel', sel); }; // toca el minimapa: fijo ↔ gira contigo
$('mini').style.pointerEvents = 'auto'; $('mini').style.cursor = 'pointer';
const rpmSegs = [...$('rpmBar').children];
let miniT = 0, lastFx = -1, lastRpm = -1;
// torre de posiciones en tiempo real (estilo F1): puesto, bandera, código y diferencia con el líder
let towerT = 0;
function updateTower(dt) {
  towerT += dt; if (towerT < 0.25) return; towerT = 0;
  const me = S.player, cars = raceOrder(), mi = cars.indexOf(me);
  const done = Math.max(0, Math.floor(me.D / S.tr.len));
  let h = `<div class="th">VUELTA ${Math.min(S.laps, done + 1)}/${S.laps}</div>`;
  cars.forEach((c, i) => {
    let g = '', cl = '';
    if (c !== me) { const gp = i < mi ? gapOf(c, me) : gapOf(me, c), d = gp != null ? (i < mi ? gp : -gp) : c.finished && me.finished ? me.finishTime - c.finishTime : (c.D - me.D) / Math.max(12, me.speed); g = (d >= 0 ? '−' : '+') + Math.abs(d).toFixed(1); cl = d >= 0 ? ' ahead' : ' behind'; } // siempre sobre ti: − va por delante, + por detrás
    h += `<div class="tr${c.isPlayer ? ' me' : ''}"><b>${i + 1}</b>${drvIc(drvOf(c))}<i>${c.isPlayer ? 'TÚ' : c.code}</i><em class="${cl}">${g}</em></div>`;
  });
  $('tower').innerHTML = h;
}
// clasificación en directo: los rivales van marcando sus tiempos y tú ves tu posición al instante
function updateTowerQuali(dt) {
  towerT += dt; if (towerT < 0.4) return; towerT = 0;
  const done = Math.max(0, Math.floor(S.player.D / S.tr.len)), rows = S.gp.field.filter((f) => S.t >= f.rev).map((f) => ({ code: f.driver.code, d: f.driver, t: f.t }));
  rows.push({ code: 'TÚ', d: playerDrv(), t: S.gp.qBest != null ? S.gp.qBest : 1e9, me: 1 }); rows.sort((a, b) => a.t - b.t);
  let h = `<div class="th">CLASIF., VUELTA ${Math.min(3, done + 1)}/3</div>`;
  rows.forEach((r, i) => { h += `<div class="tr${r.me ? ' me' : ''}"><b>${i + 1}</b>${drvIc(r.d)}<i>${r.code}</i><em>${r.t < 1e8 ? fmtS(r.t) : '--'}</em></div>`; });
  $('tower').innerHTML = h;
}
function updateHud(dt) {
  const p = S.player, tr = S.tr;
  setText('kmh', String(Math.round(p.speed * 3.6)));
  if (S.t - (hudCache.wl || -1) > 0.3) { hudCache.wl = S.t; const w = S.th.wind ? Math.round(S.th.wind[0] * 3.6) : 0; setText('weatherLabel', `${SURF[p.surf || 'asphalt'].name}, ${S.th.temp != null ? Math.round(S.th.temp) : 20}°C, VIENTO ${w}`); }
  const gi = gearInfo(p.speed, p.type.vmax); p.gearNow = gi.gear; p.rpmNow = gi.rpm;
  setText('gear', p.speed < 1.5 ? 'N' : p.vf < -0.5 ? 'R' : String(gi.gear));
  const lit = Math.round(gi.rpm * rpmSegs.length);
  if (lit !== lastRpm) { lastRpm = lit; rpmSegs.forEach((e, i) => e.classList.toggle('on', i < lit)); }
  const done = Math.max(0, Math.floor(p.D / tr.len));
  if (S.daily) { const dk = S.daily.kind + '|' + Math.min(S.daily.laps, done + 1) + '|' + (S.lapPB != null ? Math.round(S.lapPB * 100) : ''); if (dk !== hudCache.dy) { hudCache.dy = dk; $('dyHud').innerHTML = `<b>${S.daily.kind === 'practice' ? 'LIBRES' : 'CLASIFICACIÓN'}</b><span>VUELTA ${Math.min(S.daily.laps, done + 1)}/${S.daily.laps}</span>${S.lapPB != null ? `<i>MEJOR ${fmt(S.lapPB)}</i>` : '<i>SIN REFERENCIA</i>'}`; } }
  setText('lap', S.mode === 'tt' ? (S.daily ? Math.min(S.daily.laps, done + 1) + '/' + S.daily.laps : S.gp ? Math.min(3, done + 1) + '/3' : String(done + 1)) : Math.min(S.laps, done + 1) + '/' + S.laps);
  if (S.mode === 'race') raceHud(); else { $('time').style.color = ''; setText('time', S.state === 'countdown' || (S.mode === 'tt' && !p.crossed) ? fmt(0) : fmt(p.finished ? p.finishTime - p.lapStart : S.t - p.lapStart)); }
  setText('lastLap', S.lastLap != null ? fmt(S.lastLap) : '--'); { const pb = $('progBar'); if (pb) pb.style.width = (p.D >= 0 ? ((p.D % tr.len) / tr.len) * 100 : 0).toFixed(1) + '%'; }
  if (S.mode !== 'race') { const lm = S.lapMsg && performance.now() < S.lapMsg.until ? S.lapMsg : null; setText('best', lm ? lm.text : (S.lapPB != null ? 'MEJOR ' + fmt(S.lapPB) : 'SIN TIEMPO')); $('best').className = lm ? 'lm ' + lm.cls : ''; }
  if (S.secIdx >= 0 && S.state === 'racing' && S.deltaS != null && S.t - (hudCache.sl || -1) > 0.25) { hudCache.sl = S.t; const cur = $('s' + S.secIdx); if (cur && !cur.classList.contains('done')) { const q = Math.round(S.deltaS * 100) / 100; cur.lastElementChild.innerHTML = `<small class="live ${q > 0.02 ? 'bad' : q < -0.02 ? 'good' : ''}">${(q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q).toFixed(2)}</small>`; } }
  if (S.mode !== 'race' && S.refFill && S.state === 'racing' && !p.finished && p.D >= 0) {
    // diferencia con la vuelta de referencia: perfil interpolado y suavizado en el tiempo (como en la tele de F1)
    const F = S.refFill, dist = (p.D % tr.len) / 10, k = Math.min(F.length - 2, Math.floor(dist)), ref = F[k] + (F[k + 1] - F[k]) * (dist - k);
    const raw = (S.t - p.lapStart) - ref;
    S.deltaS = S.deltaS == null ? raw : S.deltaS + (raw - S.deltaS) * (1 - Math.exp(-dt * 3.5));
    const q = Math.round(S.deltaS * 100) / 100;
    if (q !== hudCache.dq) { hudCache.dq = q; const el = $('delta'); el.textContent = (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q).toFixed(2); el.className = q > 0.02 ? 'bad' : q < -0.02 ? 'good' : ''; }
  }
  if (S.mode === 'tt' && !S.player.crossed && S.player.D < 0) { const tl = -S.player.D / Math.max(20, S.player.speed); if (tl <= 5.5) { flashCount(String(Math.max(1, Math.ceil(tl)))); } }
  if (S.mode === 'race') updateTower(dt); else if (S.gp) updateTowerQuali(dt);
  if (S.mode === 'race') { const rank = S.cars.slice().sort((a, b) => (b.finished - a.finished) || (a.finished && b.finished ? a.finishTime - b.finishTime : b.D - a.D)).indexOf(p) + 1; setText('pos', String(rank)); }
  const sp = clamp((p.speed - 52) / 45, 0, 1) * 0.28;
  const spq = Math.round(sp * 25) / 25;
  if (spq !== lastFx) { lastFx = spq; $('fx-lines').style.opacity = spq; }
  if (S.flash > 0) { S.flash = Math.max(0, S.flash - 0.03); $('fx-flash').style.opacity = S.flash.toFixed(2); }
  // minimapa (20 Hz)
  miniT += dt; if (miniT < 0.05) return; miniT = 0;
  const m = S.mini, pl = S.cars.find((c) => c.isPlayer), fol = sel.miniFollow !== false && pl; $('mini').classList.toggle('follow', !!fol);
  miniCtx.clearRect(0, 0, 300, 300); miniCtx.save();
  if (fol) { // modo seguimiento: el mapa gira con el coche (arriba = delante) y se acerca
    const Z = 2.5;
    miniCtx.translate(150, 150); miniCtx.rotate(pl.psi - Math.PI); miniCtx.scale(Z, Z); miniCtx.translate(-(pl.x * m.sc + m.ox), -(pl.z * m.sc + m.oz));
  }
  miniCtx.drawImage(m.cv, 0, 0, 300, 300);
  const dot = (c, r) => { miniCtx.beginPath(); miniCtx.arc(c.x * m.sc + m.ox, c.z * m.sc + m.oz, r / (fol ? 2.5 : 1), 0, 7); miniCtx.fill(); };
  for (const c of S.cars) { // rivales primero, jugador encima
    if (c.isPlayer) continue; miniCtx.fillStyle = '#' + new THREE.Color(c.color).getHexString(); dot(c, 6.5); miniCtx.strokeStyle = 'rgba(0,0,0,.7)'; miniCtx.lineWidth = 1.5 / (fol ? 2.5 : 1); miniCtx.stroke();
  }
  if (pl) { // flecha del jugador orientada con el coche
    const px = pl.x * m.sc + m.ox, pz = pl.z * m.sc + m.oz, k = 1 / (fol ? 2.5 : 1);
    miniCtx.save(); miniCtx.translate(px, pz); miniCtx.rotate(Math.PI - pl.psi); miniCtx.scale(k, k);
    miniCtx.beginPath(); miniCtx.moveTo(0, -12); miniCtx.lineTo(8, 9); miniCtx.lineTo(0, 4); miniCtx.lineTo(-8, 9); miniCtx.closePath();
    miniCtx.fillStyle = '#ffc928'; miniCtx.fill(); miniCtx.strokeStyle = '#000'; miniCtx.lineWidth = 2.5; miniCtx.stroke(); miniCtx.restore();
  }
  miniCtx.restore();
  if (fol) { miniCtx.fillStyle = 'rgba(255,255,255,.85)'; miniCtx.font = '700 22px sans-serif'; miniCtx.textAlign = 'center'; const a = -(pl.psi - Math.PI) * -1; miniCtx.save(); miniCtx.translate(150, 150); miniCtx.rotate(pl.psi - Math.PI); miniCtx.fillText('N', 0, -124); miniCtx.restore(); }
}

// el navegador solo deja sonar tras un gesto del usuario: el primero activa el audio (y la música del menú)
const firstGesture = () => { sound.init(); S.musicOn = null; window.removeEventListener('pointerdown', firstGesture); window.removeEventListener('keydown', firstGesture); };
window.addEventListener('pointerdown', firstGesture); window.addEventListener('keydown', firstGesture);

// ---------- clasificación ----------
const BD = { track: 0, group: 'all' };
let APP = null, BOX = null, ONLINE = null;
const boardRow2 = (r, best) => `<tr class="${r.you ? 'me ' : ''}${r.rank <= 3 ? 'p' + r.rank : ''}"><td class="rk"><i>${r.rank}</i></td><td class="nm"><b>${r.you ? drvIc(playerDrv(), 1) : ''}<span>${esc(r.name)}</span></b><small>${esc(carName(r.carId))}</small></td><td class="tm">${fmt(r.ms / 1000)}</td><td class="gp">${r.rank === 1 ? '' : '+' + ((r.ms - best) / 1000).toFixed(2)}</td></tr>`;
async function renderBoard() {
  const ti = tracks[BD.track], st = $('boardStatus');
  $('boardTracks').innerHTML = tracks.map((t, i) => t.key === 'daily' ? '' : `<button type="button" class="${i === BD.track ? 'on' : ''}" data-i="${i}"><span class="flag">${flagSvg(countryOf(t)[0])}</span>${t.key === 'daily' ? 'Del día' : esc(t.name.replace(/, .*$/, ''))}</button>`).join('');
  $('boardGroups').innerHTML = [['all', 'Todos']].concat(GROUPS.map((g) => [g.id, g.name])).map(([id, n]) => `<button type="button" class="${id === BD.group ? 'on' : ''}" data-g="${id}">${esc(n)}</button>`).join('');
  $('boardTable').innerHTML = '<p class="kx-empty">' + lp(22) + '</p>'; st.textContent = '';
  const res = await getRows(ti);
  if (BD.track !== tracks.indexOf(ti)) return;
  if (!res.online) st.textContent = res.error ? 'Sin conexión con la clasificación: se muestran solo tus tiempos de este dispositivo.' : 'Clasificación online desactivada: solo ves tus tiempos de este dispositivo.';
  const list = rankRows(res.rows, (r) => groupIdOfCar(r.carId) === 'karts'), shown = list.filter((r) => r.rank <= 20 || r.you);
  if (!list.length && res.online) st.textContent = 'Aún no hay tiempos aquí. ¡Pon el primero!';
  $('boardTable').innerHTML = shown.length ? timeRows(shown, { esc, fmt, carName, best: list[0].ms }) : '';
}
// clasificación del menú principal: circuito y categoría elegidos, sin abrir nada
const HB = { key: '', at: 0, res: null, token: 0 };
async function renderHomeBoard() {
  const ti = tracks[sel.track], car = CARS[sel.car], g = groupIdOfCar(car.id), token = ++HB.token, tb = $('hbTable');
  $('hbCtx').textContent = ti.name.replace(/, .*$/, '') + ', ' + groupName(g);
  if (HB.key !== ti.key || Date.now() - HB.at > 30000 || !HB.res) { if (HB.key !== ti.key) tb.innerHTML = '<tr class="gap"><td colspan="4">' + lp(20) + '</td></tr>'; const res = await getRows(ti); if (token !== HB.token) return; HB.key = ti.key; HB.at = Date.now(); HB.res = res; }
  const list = rankRows(HB.res.rows, (r) => groupIdOfCar(r.carId) === g), shown = list.filter((r) => r.rank <= 5 || r.you), out = [];
  shown.forEach((r, i) => { if (i && r.rank - shown[i - 1].rank > 1) out.push('<tr class="gap"><td colspan="4">…</td></tr>'); out.push(boardRow2(r, list[0].ms)); });
  tb.innerHTML = out.join('') || `<tr class="gap"><td colspan="4">${HB.res.error ? 'Sin conexión con la clasificación' : 'Aún no hay tiempos aquí. ¡Pon el primero!'}</td></tr>`;
}
$('hbAll').onclick = () => openBoard();
$('pauseBoard').onclick = () => openBoard(S.trackInfo && S.trackInfo.key);
function openBoard(trackKey) {
  BD.track = Math.max(0, tracks.findIndex((t) => t.key === (trackKey || tracks[sel.track].key))); BD.group = groupIdOfCar(CARS[sel.car].id); // se abre en la categoría del coche que usas
  $('board').classList.remove('hidden'); renderBoard();
  setTimeout(() => { for (const id of ['boardTracks', 'boardGroups']) { const on = $(id).querySelector('.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); } }, 30);
}
$('boardTracks').onclick = (e) => { const b = e.target.closest('button'); if (b) { BD.track = +b.dataset.i; renderBoard(); } };
$('boardGroups').onclick = (e) => { const b = e.target.closest('button'); if (b) { BD.group = b.dataset.g; renderBoard(); } };
$('boardBtn').onclick = () => openBoard(); $('boardBtn2').onclick = () => openBoard(S.trackInfo && S.trackInfo.key); $('boardClose').onclick = () => $('board').classList.add('hidden');
$('pname').onchange = (e) => { e.target.value = lb.setName(e.target.value); };
$('pname').onkeydown = (e) => e.stopPropagation();
// nacionalidad y casco del piloto: 12 cascos hechos para elegir con un toque
const HEL_PRESETS = ['e63946|ffffff|111827|1', 'ff6a00|0a2a6b|111827|2', 'f4d000|1d9a4a|111827|1', 'ffffff|1d6fd6|111827|3', '1d6fd6|f4d000|111827|3', '111827|e63946|e5e7eb|2', '22c55e|ffffff|111827|3', '8e44ad|f9a8d4|111827|2', 'c1121f|ffffff|111827|0', 'f4a300|111827|111827|1', '2a9d8f|ffffff|111827|2', 'f9a8d4|8e44ad|111827|1'];
$('pflag').innerHTML = Object.keys(FLAG_NAMES).map((k) => `<option value="${k}">${FLAG_NAMES[k]}</option>`).join('');
$('pflag').onchange = (e) => { lb.setFlag(e.target.value); };
function buildHelmetEditor() {
  $('pflag').value = lb.flag;
  const cur = lb.helmet.toLowerCase();
  $('helGrid').innerHTML = HEL_PRESETS.concat(eco.owned().filter((i) => i.type === 'helmet').map((i) => i.helmet)).map((h) => `<button type="button" data-h="${h}" class="${h === cur ? 'on' : ''}" aria-label="casco"><span class="hel">${helmetSvg(h)}</span></button>`).join('');
  $('helGrid').onclick = (e) => { const b = e.target.closest('button'); if (b) { lb.setHelmet(b.dataset.h); buildHelmetEditor(); } };
}
lb.flush();

// ---------- ajustes ----------
function buildSettings() {
  $('pname').value = lb.name; buildHelmetEditor();
  for (const b of $('gfxSel').children) b.classList.toggle('on', b.dataset.v === sel.gfx);
}
$('gfxSel').onclick = (e) => { if (e.target.dataset.v) { sel.gfx = e.target.dataset.v; store.set('sel', sel); applyGfx(); buildSettings(); } };
const openSettings = () => { buildSettings(); $('settings').classList.remove('hidden'); };
// selector de música
let songTimer = 0;
function renderSongs() {
  const cur = sound.music && sound.music.playing ? sound.music.songIdx : -1;
  $('songList').innerHTML = SONGS.map((sg, i) => `<button type="button" data-i="${i}" class="${i === cur ? 'on' : ''}"><i>${i === cur ? ic('note') : i + 1}</i><b>${sg.name}</b><small>${sg.author ? sg.author : { chill: 'Chill', house: 'House jazz', robots: 'Robots', synthwave: 'Synthwave' }[sg.tag] || 'Fusión 80s'}</small></button>`).join('');
}
let songToastT = 0, curSong = null;
function updateNowPlaying() { const el = $('nowPlaying'); if (!el) return; const show = curSong && !sel.mute && sel.vol.music > 0.001; el.hidden = !show; if (show) { el.querySelector('b').textContent = curSong.name; el.querySelector('small').textContent = curSong.author; } }
sound.onSong = (sg) => { curSong = sg; updateNowPlaying(); if (sel.mute || !(sel.vol.music > 0.001)) return; const t = $('songToast'); t.innerHTML = `<i>${ic('note')}</i><b>${sg.name}</b><small>${sg.author}</small>`; t.classList.add('on'); clearTimeout(songToastT); songToastT = setTimeout(() => t.classList.remove('on'), 4200); if (!$('musicPick').classList.contains('hidden')) renderSongs(); };
$('nowPlaying').onclick = () => $('musicBtn').click();
$('musicBtn').onclick = () => { sound.init(); renderSongs(); $('musicPick').classList.remove('hidden'); clearInterval(songTimer); songTimer = setInterval(renderSongs, 1500); };
$('songList').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; sound.init(); if (sound.music) { sound.music.choose(+b.dataset.i); setTimeout(renderSongs, 120); } };
$('musicClose').onclick = () => { $('musicPick').classList.add('hidden'); clearInterval(songTimer); };
$('setBtn').onclick = openSettings; $('setBtn2').onclick = openSettings; $('setClose').onclick = () => $('settings').classList.add('hidden');

// ---------- coche de fondo en el menú ----------
const MP = { scene: null, car: null, key: '', ang: 0.6, loading: '', t: 0 };
function menuPreviewInit() {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x1a2030, 0.8));
  const key = new THREE.DirectionalLight(0xfff2dd, 2.0); key.position.set(4, 6, 3); sc.add(key);
  const rim = new THREE.DirectionalLight(0x7aa7ff, 1.1); rim.position.set(-5, 2, -4); sc.add(rim);
  const pm = new THREE.PMREMGenerator(renderer); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  pad.position.y = 0.01; sc.add(pad); MP.scene = sc;
}
// la pista elegida (o la del día) de fondo, con el coche en la línea de salida y la cámara girando alrededor
const MW = { sig: '', world: null, scene: null, pos: null, psi: 0, blob: null };
function menuWorldFree() {
  if (MP.car) MP.car.root.removeFromParent();
  if (MW.scene) { try { disposeScene(MW.scene); } catch (_) {} }
  MW.scene = null; MW.world = null; MW.sig = '';
}
function menuWorldEnsure() {
  if (sel.gfx === 'low' || /[?&]bg=0/.test(location.search)) { if (MW.scene) menuWorldFree(); return false; } // gráficos bajos: coche suelto sin pista de fondo
  const ti = tracks[sel.track], sig = ti.key + '|' + ti.tr.seed;
  if (MW.scene && MW.sig === sig) return true;
  menuWorldFree();
  try {
    const world = buildWorld(ti.tr, ti.th, { mobile: MOBILE, shadows: false, renderer, flagSvg: FLAGS[countryOf(ti)[0]] });
    const P = { x: 0, y: 0, z: 0, tx: 0, tz: 1 }; pointAt(ti.tr, 4, 0, P);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    blob.scale.set(3.6, 1, 5.6); blob.position.set(P.x, P.y + 0.03, P.z); blob.rotation.y = Math.atan2(P.tx, P.tz); world.scene.add(blob);
    MW.world = world; MW.scene = world.scene; MW.sig = sig; MW.pos = P; MW.psi = Math.atan2(P.tx, P.tz); return true;
  } catch (e) { console.warn('Fondo del menú no disponible', e); MW.scene = null; MW.sig = sig; return false; }
}
function menuPreviewFrame(dt) {
  if (!MP.scene) menuPreviewInit();
  MP.sk = !MP.sk; if (MP.sk && MP.car) return; // el menú se dibuja a 30 fps: menos batería y calor en el móvil
  const mpr = Math.min(pixelRatio, MOBILE ? 1.25 : 1.75); if (renderer.getPixelRatio() !== mpr) { renderer.setPixelRatio(mpr); renderer.setSize(window.innerWidth, window.innerHeight, false); }
  const hasWorld = menuWorldEnsure(), scn = hasWorld ? MW.scene : MP.scene;
  const type = CARS[sel.car], color = paintOf(type), lod = MOBILE ? 'lo' : 'hi', key = type.id + color + lod + (isKartKind(type.kind) ? kartNum() : '');
  if (MP.key !== key) {
    if (!carAssetReady(type, lod)) { if (MP.loading !== type.id) { MP.loading = type.id; loadCarAsset(type, true).then(() => { MP.loading = ''; }).catch(() => { MP.loading = ''; }); } }
    else { try { if (MP.car) MP.car.root.removeFromParent(); MP.car = buildCarMesh(color, type.kind, lod, kartNum()); MP.key = key; } catch (e) { MP.key = key; } }
  }
  if (MP.car && MP.car.root.parent !== scn) scn.add(MP.car.root);
  MP.ang += dt * 0.35; MP.t = (MP.t || 0) + dt;
  const W = window.innerWidth, H = window.innerHeight, open = $('menu').dataset.view !== 'home', fly = $('flyout');
  const left = narrowMenu() ? 0 : $('menuLeft').getBoundingClientRect().right;
  let r = W, t = 0, bt = H;
  if (open) { if (narrowMenu()) bt = fly.getBoundingClientRect().top; else r = fly.getBoundingClientRect().left; }
  else if (narrowMenu()) t = H * 0.42;
  const fw = Math.max(240, r - left), fh = Math.max(160, bt - t), cx = (left + r) / 2, cy = (t + bt) / 2;
  camera.aspect = W / H;
  let target = { x: 0, y: 0, z: 0 }, ang = MP.ang;
  if (hasWorld && MW.pos) {
    const P = MW.pos; target = { x: P.x, y: P.y, z: P.z };
    if (MP.car) { MP.car.root.position.set(P.x, P.y, P.z); MP.car.root.rotation.set(0, MW.psi, 0); for (const w of MP.car.wheels) w.spin.rotation.x += dt * 0.0; }
    ang = MW.psi + 1.2 + 0.75 * Math.sin(MP.t * 0.15);
  } else if (MP.car) { MP.car.root.rotation.y = MP.ang; for (const w of MP.car.wheels) w.spin.rotation.x += dt * 1.5; }
  const R = 10.5, aspect = W / H, need = 8.2 * W / fw;
  camera.fov = clamp(2 * Math.atan(need / (2 * R * aspect)) * 180 / Math.PI, 30, 62);
  camera.setViewOffset(W, H, -(cx - W / 2), -(cy - H / 2), W, H);
  camera.position.set(target.x + R * Math.sin(ang), target.y + 2.9, target.z + R * Math.cos(ang)); camera.lookAt(target.x, target.y + 0.55, target.z);
  if (hasWorld) { MW.world.sky.position.copy(camera.position); try { MW.world.updateWind(dt); MW.world.updateWeather(dt, target.x, target.y, target.z); } catch (_) {} }
  renderer.setClearColor(0x0b111c, 1); renderer.render(scn, camera);
}

// ---------- bucle principal ----------
let last = performance.now(), slowAcc = 0, slowN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  // calidad adaptativa
  slowAcc += dt; slowN++;
  if (slowAcc > 2.5) {
    const avg = slowAcc / slowN;
    if (sel.gfx === 'auto') {
      if (avg > 0.026 && pixelRatio > 0.8) { pixelRatio = Math.max(0.75, pixelRatio - 0.25); resize(); }
      else if (avg > 0.042 && QUAL.shadows) setShadows(false);
    }
    slowAcc = 0; slowN = 0;
  }
  { const driving = S.state === 'racing' || S.state === 'countdown' || S.state === 'finished'; sound.setEngineActive(driving); const wantMusic = !sel.mute && sel.vol.music > 0.001 && (S.state === 'menu' || (!!sel.raceMusic && !!S.scene)); sound.setMusicDuck(S.state !== 'menu'); if (wantMusic !== S.musicOn) { S.musicOn = wantMusic; sound.setMusic(wantMusic); } }
  if (RP.active) { RP.frame(dt); return; } // repetición de liga en pantalla
  if (BOX && BOX.active) { BOX.frame(dt); return; } // apertura de una caja
  if (S.state === 'menu') return; // la app tapa el lienzo: no hace falta dibujar nada
  ps2View(S.th); // resolución interna según el circuito (los de estilo PS2 van más bajos)
  if (camera.view && camera.view.enabled) camera.clearViewOffset();
  if (!S.scene) { renderer.setClearColor(0x0a0d16); renderer.clear(); return; }
  const running = S.state === 'racing' || S.state === 'finished';
  if (S.state === 'countdown' && S.online && !S.online.go) {
    if (!S.online.readySent) { S.online.readySent = true; const ol = S.online; ONLINE.ready(() => { ol.go = true; }); }
    S.olWaitT = (S.olWaitT || 0) - dt;
    if (S.olWaitT <= 0) { S.olWaitT = 1; const w = ONLINE.waitingNames(); showMsg(w.length ? 'Esperando a ' + w.join(', ') + '…' : '¡Todos en parrilla!', 1100, 'cy'); }
  } else if (S.state === 'countdown') {
    S.cd -= dt;
    const e = 3.6 - S.cd, n = Math.max(0, Math.min(5, Math.floor(e / 0.5)));
    if (n !== S.lastCount && S.cd > 0.6) { S.lastCount = n; setLights(n); if (n > 0) sound.play('count'); }
    if (S.cd <= 0.6 && S.lastCount !== 0) { S.lastCount = 0; setLights(-1); const el = $('count'); el.textContent = '¡YA!'; el.className = ''; void el.offsetWidth; el.className = 'pop'; sound.play('go'); S.state = 'racing'; S.t = 0; for (const c of S.cars) c.lapStart = 0; }
  }
  if (running) {
    readInput(inp);
    S.acc += dt;
    let steps = 0;
    while (S.acc >= H && steps < 8) { stepAll(); S.acc -= H; steps++; }
    if (steps === 8) S.acc = 0;
    S.alpha = S.acc / H;
  } else { S.alpha = 1; }
  const p = S.player;
  if (S.state !== 'paused' && S.state !== 'pausedcd') {
    for (const c of S.cars) updateCarVisual(c, dt);
    emitFx(dt);
    updateCamera(dt, false);
    S.world.sky.rotation.y += dt * 0.004;
    S.world.updateWind(dt);
    S.world.updateWeather(dt, p.x, p.y, p.z, S.th.weather === 'rain' ? 1 : rainAt(S.tr, p.D)); // microclima: la lluvia depende del tramo
    if (p.onKerb && p.speed > 10) S.shake = Math.max(S.shake, S.th && S.th.kerbRough ? 0.2 : 0.09);
    followSun(S.world, lerp(p.px, p.x, S.alpha), lerp(p.py, p.y, S.alpha), lerp(p.pz, p.z, S.alpha));
    // fantasma
    const driveGhost = (mesh, g) => {
      if (!mesh) return;
      if (!g || !running || p.finished) { mesh.root.visible = false; return; }
      const t = (S.t + (S.alpha == null ? 1 : S.alpha) * H - H - p.lapStart) * 40, n = g.length / 4, i = Math.floor(t); // misma interpolación que el coche: sin tirones
      if (i >= 0 && i < n - 1) {
        const f = t - i, o = i * 4, q = o + 4;
        mesh.root.visible = true;
        mesh.root.position.set(lerp(g[o], g[q], f), lerp(g[o + 1], g[q + 1], f), lerp(g[o + 2], g[q + 2], f));
        mesh.root.rotation.y = g[o + 3] + wrapPi(g[q + 3] - g[o + 3]) * f;
      } else mesh.root.visible = false;
    };
    driveGhost(S.ghostMesh, S.ghostBest); driveGhost(S.ghostGold, S.ghostBestGold);
    if (S.mode === 'tt' && S.state === 'racing') { S.recPoll = (S.recPoll || 0) + dt; if (S.recPoll > 45) { S.recPoll = 0; refreshOnlineRecords(S.raceNo); } } // récords online al día mientras corres
    // contramano
    if (S.state === 'racing' && !p.finished) {
      const along = p.vx * p.loc.tx + p.vz * p.loc.tz;
      if (along < -4) { S.wrongT += dt; if (S.wrongT > 1.1) { showMsg('¡CONTRAMANO!', 800, 'warn'); S.wrongT = 0.6; } } else S.wrongT = 0;
      if (p.stuckT > 4) { showMsg('Pulsa R para volver a la pista', 1200, 'warn'); p.stuckT = 2; }
    }
    const gi = gearInfo(p.speed, p.type.vmax);
    if (S.lastAudioGear && gi.gear !== S.lastAudioGear && p.speed > 8) sound.play('shift');
    S.lastAudioGear = gi.gear;
    sound.update({ carId: p.type.id, speed: p.speed, vmax: p.type.vmax, throttle: S.state === 'countdown' ? (input.keys.has('ArrowUp') || input.keys.has('KeyW') || input.touch.g || sel.autoGas || halvesOn() ? 1 : 0) : p.throttle, brake: p.brake, gear: gi.gear, rpm: S.state === 'countdown' ? 0.22 + (input.keys.has('ArrowUp') || input.touch.g ? 0.5 : 0) : gi.rpm, slip: Math.abs(p.vl), onKerb: p.onKerb, weather: (S.th.weather === 'rain' || rainAt(S.tr, p.D) > 0.5) ? 'rain' : S.th.weather, surface: p.surf || S.th.surface, air: p.air, offroad: p.offroad, offroadFactor: p.offroadFactor, puddleWater: p.puddleWater });
    updateHud(dt);
  }
  updateWind(performance.now() / 1000); // copas y hojas al viento (también en el menú)
  if (S.th && S.th.retro && S.state !== 'menu') retro.render(S.scene, camera, S.th.retro); else renderer.render(S.scene, camera);
  renderMirror();
}
requestAnimationFrame(frame);

buildMenu();
applyGfx(); applyVol(); sound.setMuted(!!sel.mute);
// miniaturas de los coches para el selector (se generan con tools/thumbs.cjs y se guardan en assets/thumbs)
let thumbEnv = null;
async function renderThumb(id, w = 420, h = 250, cp = [6.4, 2.4, 7.6], ly = 0.62, fov = 24, pose = null, lod = 'hi', look = {}) {
  const type = CARS.find((c) => c.id === id) || CARS[0]; await loadCarAsset(type, true); await loadSkin(look.skin !== undefined ? look.skin : skinOf());
  const b = buildPlayerKart(lod, look), sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x303844, 0.9));
  const k = new THREE.DirectionalLight(0xfff2dd, 2.2); k.position.set(4, 6, 5); sc.add(k);
  const f = new THREE.DirectionalLight(0x9db8ff, 0.9); f.position.set(-6, 3, -3); sc.add(f);
  if (!thumbEnv) { const pm = new THREE.PMREMGenerator(renderer); thumbEnv = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  sc.environment = thumbEnv;
  if (pose) for (const w of b.wheels) { w.spin.rotation.x = pose.spin; if (w.front) w.pivot.rotation.y = pose.steer; }
  sc.add(b.root); b.root.rotation.y = 0.0;
  const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 100); cam.position.set(...cp); cam.lookAt(0, ly, 0);
  const prevT = renderer.getRenderTarget(), pc = new THREE.Color(); renderer.getClearColor(pc); const pa = renderer.getClearAlpha();
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc, cam);
  const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  renderer.setRenderTarget(prevT); renderer.setClearColor(pc, pa); rt.dispose(); if (b.pilot) b.pilot.dispose();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), img = x.createImageData(w, h);
  for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  x.putImageData(img, 0, 0); return cv.toDataURL('image/png');
}
const PF = initProfile({ $, acc, esc, lb, tracks, groupName, drvIc, playerDrv, helmetSvg, flagSvg, fmt, show: () => APP.go('profile') });
$('pflag').addEventListener('change', () => PF.paintCard()); $('pname').addEventListener('change', () => PF.paintCard()); $('helGrid').addEventListener('click', () => PF.paintCard());
acc.onChange(() => { $('pname').value = lb.name; $('pname').disabled = !!lb.account; try { buildHelmetEditor(); } catch (_) {} });
acc.restore();
const _trk = new Map();
const RP = createReplay({ $, esc, renderer, camera, buildWorld, disposeScene, buildCar: (c, k, l, n) => buildCarMesh(c, k, l, n), ensureModels: (t) => ensureModels(t, null), carList: CARS, followSun, ps2View, MOBILE, freeMenu: menuWorldFree, toast, flagSvg: null, shadowsOn: () => QUAL.shadows,
  trackFor: (day) => { if (!_trk.has(day)) { try { const th = THEMES[pickFor(day).theme]; _trk.set(day, { tr: buildTrack(th.seed, th.style), th, flag: FLAGS[countryOf({ th })[0]] }); } catch (e) { return null; } } return _trk.get(day); } });
const LG = initLeagues({ onList: (msg) => { if (APP) APP.go('champs', { msg }); }, openProfile: () => PF.open('perfil'), replay: (o) => RP.open(o), $, acc, esc, fmt, flagSvg, helmetSvg, toast, daily: () => D, dailyFor: (k) => { try { const p = pickFor(k), th = THEMES[p.theme], car = CARS.find((c) => c.id === p.car); return { name: th.name.replace(/, .*$/, ''), flag: countryOf({ th })[0], car: car ? car.name : '' }; } catch (e) { return null; } } });
// datos de la app: circuitos, tiempos y garaje
const trackAt = (key) => tracks.find((t) => t.key === key);
const placeOf = (t) => { const [cc, cname] = countryOf(t); return cc === 'es' ? 'España' : cname; };
const circuitCards = () => tracks.filter((t) => t.key !== 'daily').map((t) => ({ key: t.key, fiction: !!t.th.fiction, name: t.name, meta: `${placeOf(t)}, ${Math.round(t.tr.len)} m`, art: trackSvg(t.tr) }));
function circuitInfo(key) {
  const t = trackAt(key); let best = null;
  for (const c of CARS) { const r = store.get('pb.' + t.key + '.' + t.tr.seed + '.' + c.id); if (r && r.lap != null && (best == null || r.lap * 1000 < best)) best = Math.round(r.lap * 1000); }
  return { key, name: t.name, meta: `${placeOf(t)}, ${Math.round(t.tr.len)} m`, env: envLabel(t), art: trackSvg(t.tr), best, vid: t.th.id };
}
async function circuitRows(key) { const res = await getRows(trackAt(key)); return { ...res, rows: rankRows(res.rows, (r) => groupIdOfCar(r.carId) === 'karts') }; }
function raceCircuit(key) {
  const i = tracks.findIndex((t) => t.key === key); if (i < 0) return;
  sel.track = i; sel.mode = 'tt'; sel.carId = CARS[sel.car].id; store.set('sel', sel); buildMenu(); $('startBtn').click();
}
const shots = new Map();
const garageApi = {
  // lo que llevas puesto, con el nombre que se enseña
  current: () => { const l = eco.look(); return { id: 'mine', skin: l.kart ? l.kart.skin : null, name: l.kart ? l.kart.name : CARS[0].name }; },
  look: () => eco.look(),
  owned: (type) => eco.owned().filter((i) => i.type === type),
  total: (type) => ITEMS.filter((i) => i.type === type).length,
  stock: () => '#' + new THREE.Color(CARS[0].color).getHexString(),
  equip(id) { eco.equip(id); },
  unequip(slot) { eco.unequip(slot); },
  helmet: () => lb.helmet,
  num: () => kartNum(),
  setNum(n) { sel.kartNum = n; store.set('sel', sel); },
  rev() { sound.init(); sound.enginePreview(CARS[0].id); },
  hush() { sound.stopPreview(); },
  // foto con el mismo modelo que se conduce; look = { skin, pilot } para enseñar otra carrocería
  shot(w, h, look = {}) {
    const k = [lookSig(), lb.helmet, kartNum(), look.skin, look.pilot, w, h].join('|');
    if (!shots.has(k)) { if (shots.size > 60) shots.clear(); shots.set(k, shotQueue(() => renderThumb(CARS[0].id, w, h, [4.5, 2.7, 5.4], 0.36, 13.5, null, MOBILE ? 'lo' : 'hi', look)).catch((e) => { console.warn('Foto del kart no disponible', String(e && e.stack || e)); shots.delete(k); return ''; })); }
    return shots.get(k);
  },
};
// las fotos, de una en una: comparten el lienzo del juego
let shotTail = Promise.resolve();
const shotQueue = (job) => { const p = shotTail.then(job, job); shotTail = p.catch(() => {}); return p; };
const equipItem = (id) => { const it = itemById(id); if (!it || !eco.has(id)) return; if (it.type === 'helmet') { lb.setHelmet(it.helmet); toast('Ya llevas el ' + it.name.charAt(0).toLowerCase() + it.name.slice(1)); } else { eco.equip(id); toast(it.name + ', puesto'); } };
const isEquipped = (it) => { if (it.type === 'helmet') return lb.helmet.toLowerCase() === it.helmet.toLowerCase(); const w = eco.look()[it.type]; return !!w && w.id === it.id; };
const codeApi = {
  active: unlockedByCode,
  enter(text) { if (hashStr(String(text).trim().toUpperCase()) !== CODE_HASH) return false; try { localStorage.setItem(CODE_KEY, '1'); } catch (_) { return false; } return true; },
  clear() { try { localStorage.removeItem(CODE_KEY); } catch (_) { /* sin almacenamiento */ } },
};
BOX = createBoxShow({ renderer, eco, helmetSvg, equip: equipItem, MOBILE, muted: () => !!sel.mute, sfx: (n, v) => { sound.init(); sound.play(n, v); },
  loadKarts: async () => { const lod = MOBILE ? 'lo' : 'hi'; await Promise.all([loadCarAsset(CARS[0], true), loadSkin('pizza3')]); return [buildCarMesh(0x1f6fe0, 'kart', lod, 23).root, buildCarMesh(0xffffff, 'skin_pizza3', 'lo').root].map((m) => { m.scale.setScalar(0.92); return m; }); },
  onClose: () => { resize(); if (APP) APP.refresh(); } });
APP = initHome({ $, acc, esc, LG, PF, helmetSvg, eco, walletHtml, box: BOX, equip: equipItem, isEquipped, code: codeApi, testMode: TEST_MODE, fmt, toast, carName, circuits: circuitCards, circuit: circuitInfo, rows: circuitRows, race: raceCircuit, friends: (k) => { if (ONLINE) ONLINE.open(k); }, daily: () => D, garage: garageApi, buildHelmets: () => { $('pname').value = lb.name; $('pname').disabled = !!lb.account; buildHelmetEditor(); } });
initPwa();
watchUpdates(() => S.state === 'racing' || S.state === 'countdown' || S.state === 'paused' || S.state === 'intro');
const NEWS = initNews({ $, esc, isBusy: () => S.state !== 'menu' || $('menu').classList.contains('hidden') || !$('daily').classList.contains('hidden'), onGo: (g) => { if (g.startsWith('track:')) APP.openTrack(g.slice(6)); else if (g === 'daily') $('dailyCard').click(); else APP.go(g); } });
NEWS.auto();
initPush({ $, acc, esc });
initUx({ $, acc }); initUiToggle();
{ const bt = $('boot'); if (bt) { bt.className = 'out'; setTimeout(() => bt.remove(), 450); } warmGlobe(); }
// enlace de invitación ?add=usuario: añade al amigo al entrar (o en cuanto inicies sesión)
{ const q = new URLSearchParams(location.search).get('add'); if (q) { try { history.replaceState(null, '', location.pathname); } catch (_) {} let pend = q;
  const tryAdd = async () => { if (!pend || !acc.profile || pend.toLowerCase() === (acc.username || '').toLowerCase()) return; const u = pend; pend = null; try { await acc.addFriend(u); toast(`Solicitud enviada a @${u}`); } catch (e) { toast(acc.explain(e)); } };
  setTimeout(() => { if (pend && !acc.profile) toast(`Inicia sesión en tu Perfil para añadir a @${pend}`); }, 2500); acc.onChange(tryAdd); setTimeout(tryAdd, 1500); } }
ONLINE = initOnline({ url: (window.DRIFT_CONFIG || {}).supabaseUrl, key: (window.DRIFT_CONFIG || {}).supabaseKey, esc, toast,
  me: () => { const l = eco.look(); return { name: lb.name || 'Piloto', flag: lb.flag, helm: lb.helmet, num: kartNum(), color: paintOf(CARS[sel.car]), car: CARS[sel.car].id, look: { kart: l.kart ? l.kart.id : null, paint: l.paint ? l.paint.id : null, decal: l.decal ? l.decal.id : null, suit: l.suit ? l.suit.id : null } }; },
  trackName: (k) => { const t = tracks.find((x) => x.key === k); return t ? t.name : k; },
  trackKeys: () => tracks.filter((t) => t.key !== 'daily').map((t) => t.key),
  isRacing: () => S.state === 'racing' || S.state === 'countdown' || S.state === 'intro' || S.state === 'paused' || S.state === 'pausedcd',
  start: (cfg) => {
    const i = tracks.findIndex((t) => t.key === cfg.track); if (i < 0) { toast('Ese circuito no está en tu versión: actualiza la app'); return; }
    if (S.daily) return;
    sel.track = i; sel.mode = 'race'; S.online = { raceId: cfg.raceId, laps: cfg.laps, players: cfg.players, go: false, readySent: false };
    $('settings').classList.add('hidden'); startRace(false);
  } });
window.__dr = { ONLINE, showResults, camera, renderer, RP, acc, placeCar, renderThumb, showRaceBanner, pointAt, makeGhost, lb, S, sel, tracks, input, startRace, CARS, sound, QUAL, setShadows, boraReady, modelCarReady, loadModelCar };
