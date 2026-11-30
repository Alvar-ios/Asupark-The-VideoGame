// Física arcade del coche (sin dependencias de three)
import { SOLID_CELL, ROAD_HALF, WALL, setRoad, locate, pointAt, wrapPi, rainAt } from './track.js';
import { puddleAt, mudAt, oilAt, smoothstep, surfaceAt, applyRunoff } from './surface.js';
import { isVisibleCar } from './visible.js';
const LOOSE = { dirt: 1, gravel: 1, snow: 1, sand: 0.9, grass: 0.8, ice: 0.6, wet: 0.5 };
const SP = { key: 'asphalt', g: 1, b: 1, d: 0, s: 1, a: 1 };

export const isKartKind = (k) => k === 'kart' || k === 'superkart'; // karts: misma física y mismo modelo base
export const YAW_SCALE = 0.8, YAW_SPEED = 42; // sensibilidad de giro global
const ALL_GROUPS = [
  { id: 'cartoon', name: 'Cartoon', desc: 'Coches de dibujos: pura diversión' },
  { id: 'karts', name: 'Karts', desc: 'Pegados al suelo: ligeros, ágiles y sin carrocería' },
  { id: 'cv100', name: '100 CV', desc: 'Utilitarios y familiares' },
  { id: 'cv150', name: '150 CV', desc: 'Deportivos compactos' },
  { id: 'cv200', name: '200 CV', desc: 'Deportivos potentes' },
  { id: 'rally', name: 'Rally', desc: 'Tracción total y suspensión larga: reinan en tierra y superficies deslizantes' },
  { id: 'competicion', name: 'Competición', desc: 'Deportivos de altas prestaciones' },
  { id: 'f1', name: 'F1', desc: 'Monoplazas' },
];
export const G = 14; // gravedad "flotante" arcade
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const ALL_CARS = [
  // —— Cartoon: coches de dibujos, ágiles y divertidos
  { id: 'minitoon', brand: 'Mini', group: 'cartoon', name: 'Mini Clásico Toon', desc: 'Minúsculo y juguetón: gira como un kart', color: 0xd32a22, vmax: 51, accel: 13.6, yaw: 3.1, grip: 14, driftGrip: 3.1, radius: 1.0, mass: 780, kind: 'minitoon', paints: [['Rojo', '#d32a22'], ['Amarillo', '#f3c026'], ['Azul', '#2d5fd0']], custom: true },
  { id: 'gtr', brand: 'Nissan', group: 'cartoon', drive: 'rwd', name: 'Nissan Skyline GT-R Toon', desc: 'Turbo con cabeza grande: derrapa con ganas', color: 0x1f4fd0, vmax: 54, accel: 14.2, yaw: 2.8, grip: 13.2, driftGrip: 3.0, radius: 1.2, mass: 1100, kind: 'gtr', paints: [['Azul', '#1f4fd0'], ['Plata', '#b9bec6'], ['Negro', '#16181d']], custom: true },
  { id: 'f360', brand: 'Ferrari', group: 'cartoon', drive: 'rwd', name: 'Ferrari 360 Toon', desc: 'Rojo y gordito: V8 que grita', color: 0xd32a22, vmax: 55, accel: 14.5, yaw: 2.8, grip: 13, driftGrip: 2.9, radius: 1.2, mass: 1000, kind: 'f360', paints: [['Rojo', '#d32a22'], ['Amarillo', '#f3c026'], ['Negro', '#16181d']], custom: true },
  { id: 'rx7toon', brand: 'Mazda', group: 'cartoon', drive: 'rwd', name: 'Mazda RX-7 Toon', desc: 'Rotativo biturbo de dibujos: derrape puro y ágil', color: 0xf5b700, vmax: 55, accel: 14.3, yaw: 2.9, grip: 13.3, driftGrip: 3.1, radius: 1.1, mass: 980, kind: 'rx7toon', nopaint: true, custom: true },
  { id: 'mclaren', brand: 'McLaren', group: 'cartoon', name: 'McLaren MP4-25 Toon', desc: 'Monoplaza de dibujos: ruedas enormes y mucho agarre', color: 0xc8202c, vmax: 56, accel: 14.7, yaw: 2.85, grip: 13.5, driftGrip: 2.9, radius: 1.2, mass: 700, kind: 'mclaren', nopaint: true, custom: true },
  // —— Karts: ligeros, mucho agarre y giro, sin carrocería
  { id: 'kart', brand: 'Kart', group: 'karts', drive: 'rwd', name: 'Kart de serie', desc: 'Rápido y con mucho agarre: toca frenar antes de las curvas.', color: 0xd32a22, vmax: 47, accel: 16.5, yaw: 3.75, grip: 19, driftGrip: 5, radius: 0.8, mass: 190, kind: 'kart', freeColor: true, paints: [['Rojo', '#d32a22'], ['Naranja', '#f08a1c'], ['Amarillo', '#f3c026'], ['Verde', '#28a745'], ['Azul', '#2d5fd0'], ['Morado', '#7d3fc4'], ['Rosa', '#e8559a'], ['Blanco', '#f2f2f2'], ['Negro', '#16181d']] },
  { id: 'superkart', brand: 'Kart', group: 'karts', drive: 'rwd', name: 'Sodi Sigma', desc: 'Chasis de competición: más punta, más agarre y librea dorada.', color: 0xf5c542, vmax: 38, accel: 13.2, yaw: 3.8, grip: 18, driftGrip: 4.8, radius: 0.8, mass: 190, kind: 'superkart' },
  // —— 100 CV
  { id: 'qashqai', brand: 'Nissan', group: 'cv100', name: 'Nissan Qashqai', desc: 'SUV pesado y estable', color: 0xf7f7f7, vmax: 51, accel: 12.4, yaw: 2.1, grip: 14, driftGrip: 2.3, radius: 1.3, mass: 1780, kind: 'qashqai', paints: [['Blanco', '#f7f7f7'], ['Gris', '#6b7280'], ['Rojo', '#b3171d']], custom: true },
  { id: 'bora', brand: 'Volkswagen', group: 'cv100', name: 'VW Bora VR6', desc: 'Berlina 2005, estable y noble', color: 0x0b4d2c, vmax: 52, accel: 12.8, yaw: 2.3, grip: 13.4, driftGrip: 2.7, radius: 1.2, mass: 1460, kind: 'bora', paints: [['Verde botella', '#0b4d2c'], ['Negro', '#16181d'], ['Plata', '#b9bec6']], custom: true },
  { id: 'cupra', brand: 'Cupra', group: 'cv100', name: 'Cupra León', desc: 'Compacto deportivo: mucho agarre', color: 0x193078, vmax: 51, accel: 12.6, yaw: 2.5, grip: 13.6, driftGrip: 2.6, radius: 1.2, mass: 1460, kind: 'cupra', paints: [['Azul', '#193078'], ['Gris', '#6b7280'], ['Blanco', '#f2f2f2']], custom: true },
  // —— 150 CV
  { id: 'golf', brand: 'Volkswagen', group: 'cv150', name: 'VW Golf GTI Mk1', desc: 'Ligero y noble: 110 CV de pura escuela', color: 0xf2f2f2, vmax: 53, accel: 13.6, yaw: 2.75, grip: 13.6, driftGrip: 2.8, radius: 1.1, mass: 820, kind: 'golf', paints: [['Blanco', '#f2f2f2'], ['Rojo', '#b3171d'], ['Azul', '#1f4fd0']], custom: true },
  { id: 'minis', brand: 'Mini', group: 'cv150', name: 'Mini Cooper S Hatch', desc: 'Compacto británico sobrealimentado: ágil y reactivo', color: 0xc81d25, vmax: 54, accel: 14.1, yaw: 2.8, grip: 13.6, driftGrip: 2.95, radius: 1.1, mass: 1210, kind: 'minis', paints: [['Rojo', '#c81d25'], ['Azul marino', '#16264f']], custom: true },
  { id: 'mx5', brand: 'Mazda', group: 'cv150', drive: 'rwd', name: 'Mazda MX-5 NA', desc: 'Roadster ligero de tracción trasera', color: 0xd32a22, vmax: 54, accel: 13.9, yaw: 2.9, grip: 13.6, driftGrip: 3.0, radius: 1.1, mass: 960, kind: 'mx5', paints: [['Rojo', '#d32a22'], ['Azul', '#1f4fd0'], ['Blanco', '#f2f2f2']], custom: true },
  { id: 'z240', brand: 'Nissan', group: 'cv150', drive: 'rwd', name: 'Nissan Fairlady Z 240Z', desc: 'Clásico japonés: 6 en línea y tracción trasera', color: 0xa11d1d, vmax: 55, accel: 14.2, yaw: 2.6, grip: 12.9, driftGrip: 2.8, radius: 1.2, mass: 1070, kind: 'z240', paints: [['Rojo', '#a11d1d'], ['Naranja', '#e07b17'], ['Blanco', '#f2f2f2']], custom: true },
  { id: 'mustang', brand: 'Ford', group: 'cv150', drive: 'rwd', name: 'Ford Mustang 1965', desc: 'Muscle car con V8: mucho par, poco agarre', color: 0x14206a, vmax: 56, accel: 14.6, yaw: 2.25, grip: 11.9, driftGrip: 2.6, radius: 1.3, mass: 1250, kind: 'mustang', paints: [['Azul', '#14206a'], ['Rojo', '#b3171d'], ['Blanco', '#f2f2f2']], custom: true },
  { id: 'e30', brand: 'BMW', group: 'cv150', drive: 'rwd', name: 'BMW Serie 3 E30', desc: 'Clásico ligero de tracción trasera', color: 0xf2f2f2, vmax: 55, accel: 14.6, yaw: 2.65, grip: 12.5, driftGrip: 2.9, radius: 1.1, mass: 1200, kind: 'e30', nopaint: true, custom: true },
  // —— 200 CV
  { id: 's4', brand: 'Audi', group: 'cv200', name: 'Audi S4 2013', desc: 'Tracción total y compresor: sale como un tiro', color: 0xd32a22, vmax: 58, accel: 15.3, yaw: 2.5, grip: 14, driftGrip: 2.5, radius: 1.3, mass: 1700, kind: 's4', paints: [['Rojo', '#d32a22'], ['Gris', '#6b7280'], ['Negro', '#16181d']], custom: true },
  { id: 'm3', brand: 'BMW', group: 'cv200', drive: 'rwd', name: 'BMW M3 E46', desc: 'Tracción trasera, ágil y rabioso', color: 0x0070ed, vmax: 58, accel: 15.2, yaw: 2.5, grip: 12.5, driftGrip: 2.7, radius: 1.2, mass: 1570, kind: 'm3', paints: [['Azul', '#0070ed'], ['Negro', '#16181d'], ['Plata', '#b9bec6']], custom: true },
  { id: 'porsche', brand: 'Porsche', group: 'cv200', drive: 'rwd', name: 'Porsche 911 Turbo S', desc: 'Rapidísimo, motor trasero: cuidado al frenar', color: 0x0a1a28, vmax: 59, accel: 15.6, yaw: 2.85, grip: 12.6, driftGrip: 2.9, radius: 1.2, mass: 1510, kind: 'porsche', paints: [['Azul noche', '#0a1a28'], ['Plata', '#b9bec6'], ['Rojo', '#b3171d']], custom: true },
  { id: 'rally911', brand: 'Porsche', group: 'rally', drive: 'awd', name: 'Porsche 911 SC Rally 4x4', desc: 'Tracción total y suspensión de rally: se agarra donde otros patinan. Brutal en tierra', color: 0xf2f2f2, vmax: 57, accel: 16.2, yaw: 3.0, grip: 13.1, driftGrip: 3.4, radius: 1.15, mass: 1120, kind: 'rally911', loose: 1, paints: [['Blanco', '#f2f2f2'], ['Rojo', '#c8201c'], ['Amarillo', '#f3c026'], ['Azul', '#1f4fd0']], custom: true },
  { id: 'cobra', brand: 'AC', group: 'cv200', drive: 'rwd', name: 'AC Cobra 427', desc: 'V8 de 7 litros en un coche diminuto: brutal', color: 0x9a1b1b, vmax: 59, accel: 16, yaw: 2.7, grip: 11.9, driftGrip: 2.7, radius: 1.2, mass: 1150, kind: 'cobra', paints: [['Rojo', '#9a1b1b'], ['Azul', '#1f4fd0'], ['Verde', '#0b4d2c']], custom: true },
  { id: 'etype', brand: 'Jaguar', group: 'cv200', drive: 'rwd', name: 'Jaguar E-Type 1961', desc: 'Gran turismo británico, elegante y ligero', color: 0xc3b987, vmax: 58, accel: 15.1, yaw: 2.55, grip: 12.6, driftGrip: 2.75, radius: 1.1, mass: 1230, kind: 'etype', nopaint: true, custom: true },
  { id: 'z8', brand: 'BMW', group: 'cv200', drive: 'rwd', name: 'BMW Z8', desc: 'Roadster V8: potencia y equilibrio', color: 0xc4c8cf, vmax: 61, accel: 16.3, yaw: 2.7, grip: 13, driftGrip: 2.8, radius: 1.2, mass: 1590, kind: 'z8', nopaint: true, custom: true },
  { id: 'f550', brand: 'Ferrari', group: 'cv200', drive: 'rwd', name: 'Ferrari 550 Barchetta', desc: 'V12 abierto, gran turismo de altas prestaciones', color: 0x6a9bc0, vmax: 63, accel: 16.8, yaw: 2.75, grip: 13.2, driftGrip: 2.8, radius: 1.2, mass: 1690, kind: 'f550', nopaint: true, custom: true },
  // —— Competición
  { id: 'stradale', brand: 'Alfa Romeo', group: 'competicion', drive: 'rwd', name: 'Alfa Romeo 33 Stradale', desc: 'Motor central, 700 kg y un grito de V8', color: 0xb3171d, vmax: 63, accel: 16.5, yaw: 3.0, grip: 13.5, driftGrip: 3.0, radius: 1.1, mass: 700, kind: 'stradale', paints: [['Rojo', '#b3171d'], ['Plata', '#b9bec6'], ['Azul', '#1f4fd0']], custom: true },
  { id: 'slr', brand: 'Mercedes-Benz', group: 'competicion', drive: 'rwd', name: 'Mercedes SLR Stirling Moss', desc: 'V8 sobrealimentado y sin parabrisas', color: 0xc4c8cf, vmax: 64, accel: 16.8, yaw: 2.5, grip: 13.2, driftGrip: 2.6, radius: 1.3, mass: 1550, kind: 'slr', nopaint: true, custom: true },
  { id: 'fordgt', brand: 'Ford', group: 'cartoon', drive: 'rwd', name: 'Ford GT Heritage', desc: 'Superdeportivo de dibujos con motor central', color: 0x1d63a6, vmax: 55, accel: 14.3, yaw: 2.9, grip: 13.3, driftGrip: 3.0, radius: 1.2, mass: 1385, kind: 'fordgt', nopaint: true, custom: true },
  { id: 'fordgt06', brand: 'Ford', group: 'competicion', drive: 'rwd', name: 'Ford GT 2006 Gulf', desc: 'V8 con compresor y colores míticos de Le Mans', color: 0x2a75d3, vmax: 67, accel: 17.9, yaw: 2.8, grip: 14.0, driftGrip: 2.8, radius: 1.2, mass: 1520, kind: 'fordgt06', nopaint: true, custom: true },
  { id: 'xj13', brand: 'Jaguar', group: 'competicion', drive: 'rwd', name: 'Jaguar XJ13', desc: 'Prototipo de carreras británico de los años 60', color: 0x1c634b, vmax: 65, accel: 17.6, yaw: 2.9, grip: 14, driftGrip: 2.9, radius: 1.1, mass: 950, kind: 'xj13', nopaint: true, custom: true },
  // —— F1
  { id: 'lotus', brand: 'Lotus', group: 'f1', drive: 'rwd', name: 'Lotus 72D (1972)', desc: 'Clásico negro y oro: ligero pero nervioso', color: 0x16181d, vmax: 66, accel: 17.8, yaw: 3.0, grip: 14, driftGrip: 3.0, radius: 1.1, mass: 650, kind: 'lotus', nopaint: true, custom: true },
  { id: 'aston', brand: 'Aston Martin', group: 'f1', name: 'Aston Martin AMR23', desc: 'Monoplaza actual: apoyo aerodinámico enorme', color: 0x0e7a6b, vmax: 74, accel: 21, yaw: 3.1, grip: 17, driftGrip: 2.8, radius: 1.2, mass: 800, kind: 'aston', nopaint: true, custom: true },
  { id: 'f312t', brand: 'Ferrari', group: 'f1', drive: 'rwd', name: 'Ferrari 312 T (1975)', desc: 'Monoplaza histórico campeón del mundo', color: 0xc91623, vmax: 70, accel: 19, yaw: 3.1, grip: 15, driftGrip: 2.9, radius: 1.05, mass: 620, kind: 'f312t', nopaint: true, custom: true },
  { id: 'r24', brand: 'Renault', group: 'f1', drive: 'rwd', name: 'Renault R24 (2004)', desc: 'V10 de Fernando Alonso: tracción brutal y salida fulgurante', color: 0x0094ff, vmax: 73, accel: 20.8, yaw: 3.1, grip: 16.5, driftGrip: 2.85, radius: 1.15, mass: 605, kind: 'r24', nopaint: true, custom: true },
  { id: 'brawngp', brand: 'Brawn GP', group: 'f1', drive: 'rwd', name: 'Brawn BGP 001 (2009)', desc: 'Doble difusor revolucionario: campeón del mundo legendario', color: 0xf4f4f4, vmax: 73, accel: 20.9, yaw: 3.1, grip: 16.8, driftGrip: 2.85, radius: 1.15, mass: 605, kind: 'brawngp', nopaint: true, custom: true },
  { id: 'mp45', brand: 'McLaren', group: 'f1', drive: 'rwd', name: 'McLaren MP4/5 (1989)', desc: 'Honda V10 mítico de Ayrton Senna y Alain Prost', color: 0xe02020, vmax: 72, accel: 20.2, yaw: 3.05, grip: 16.0, driftGrip: 2.9, radius: 1.1, mass: 540, kind: 'mp45', nopaint: true, custom: true },
  { id: 'mp423', brand: 'McLaren', group: 'f1', drive: 'rwd', name: 'McLaren MP4-23 (2008)', desc: 'Aerodinámica extrema y V8 de Lewis Hamilton', color: 0xd0d5dd, vmax: 74, accel: 21.0, yaw: 3.15, grip: 17.0, driftGrip: 2.8, radius: 1.2, mass: 605, kind: 'mp423', nopaint: true, custom: true },
];
// solo los coches y grupos visibles (ver src/visible.js); el resto sigue en ALL_CARS / ALL_GROUPS
export { ALL_CARS };
export const CARS = ALL_CARS.filter(isVisibleCar);
export const GROUPS = ALL_GROUPS.filter((g) => CARS.some((c) => c.group === g.id));
// efecto suelo / aerodinámica (apoyo que crece con el cuadrado de la velocidad), tracción y potencia de frenada
const AERO = { aston: 1.0, mp423: 1.0, brawngp: 0.96, r24: 0.95, mp45: 0.85, mclaren: 0.55, lotus: 0.4, fordgt06: 0.14, stradale: 0.12, slr: 0.08, gtr: 0.06, f360: 0.05, rx7toon: 0.05, cobra: 0.03 };
const DRIVE = { s4: 'awd', porsche: 'rwd', minis: 'fwd' };
const BRAKE = { rally: 1.1, cartoon: 1, cv100: 0.95, cv150: 1, cv200: 1.1, competicion: 1.2, f1: 1.5 };
const MUD_BRAKE = { rally: 0.5, cartoon: 0.45, cv100: 0.45, cv150: 0.55, cv200: 0.68, competicion: 1, f1: 1 };
for (const c of CARS) { c.aero = AERO[c.id] || 0; c.drive = c.drive || DRIVE[c.id] || 'fwd'; c.brakeMul = BRAKE[c.group] || 1; }
// el apoyo aerodinámico sustituye al agarre base de los monoplazas: en curvas lentas agarran como un coche normal, a alta velocidad se pegan al suelo
for (const [id, g] of [['aston', 13.8], ['mp423', 13.8], ['brawngp', 13.9], ['r24', 13.8], ['mp45', 13.5], ['mclaren', 13.4], ['lotus', 13.6]]) {
  const found = CARS.find((c) => c.id === id);
  if (found) found.grip = g;
}
export const AI_COLORS = [0x37d67a, 0xb06bff, 0xff7a3d, 0xeaeaea, 0x19c3d6];

export function makeCar(type, name, isPlayer) {
  return {
    type, name, isPlayer,
    mass: type.mass || ({ porsche: 1510, m3: 1570, qashqai: 1780, mini: 1390 }[type.id] || 1460),
    x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, psi: 0,
    px: 0, py: 0, pz: 0, ppsi: 0,
    steer: 0, yawRate: 0, air: false, grad: 0, drifting: false, driftDir: 0, driftT: 0,
    tireTemp: 0.5, demand: 0, mud: 0, grip: type.grip, hint: -1, loc: { i: 0, t: 0, s: 0, h: 0, tx: 0, tz: 1, lat: 0 },
    lap: 0, lastS: 0, D: 0, safeD: 0, safeT: 0, events: [], stuckT: 0,
    finished: false, finishTime: 0, brake: 0, throttle: 0, speed: 0, vf: 0, vl: 0, offroad: false,
    visPitch: 0, visRoll: 0, impact: 0, impactSide: 0, onKerb: false, wheelSpin: 0, lapStart: 0, airTime: 0,
  };
}

const tmp = { x: 0, y: 0, z: 0, tx: 0, tz: 1 };
// 1 si ese punto pisa un piano del modelo
function onKerbMap(tr, x, z) {
  const g = tr.kerbMap, i = Math.floor((x - g.x) / g.cell), j = Math.floor((z - g.z) / g.cell);
  if (i < 0 || j < 0 || i >= g.w || j >= g.h) return 0;
  const n = j * g.w + i; return (g.bits[n >> 3] >> (n & 7)) & 1;
}
// 1 si el punto queda fuera del asfalto y los pianos
function offPaved(tr, x, z) {
  const g = tr.paved, i = Math.floor((x - g.x) / g.cell), j = Math.floor((z - g.z) / g.cell);
  if (i < 0 || j < 0 || i >= g.w || j >= g.h) return 1;
  const n = j * g.w + i; return (g.bits[n >> 3] >> (n & 7)) & 1 ? 0 : 1;
}
// Coloca el coche en la pista. s puede ser negativo (parrilla detrás de la meta).
export function placeCar(c, tr, s, lat, speed = 0) {
  pointAt(tr, s, lat, tmp);
  c.x = c.px = tmp.x; c.z = c.pz = tmp.z; c.y = c.py = tmp.y;
  c.psi = c.ppsi = Math.atan2(tmp.tx, tmp.tz);
  c.vx = Math.sin(c.psi) * speed; c.vz = Math.cos(c.psi) * speed; c.vy = 0;
  c.air = false; c.steer = 0; c.yawRate = 0; c.drifting = false; c.grad = 0; c.grip = c.type.grip; c.driftT = 0;
  c.hint = -1;
  locate(tr, c.x, c.z, -1, c.loc);
  c.hint = c.loc.i;
  c.lap = Math.floor(s / tr.len);
  c.lastS = c.loc.s;
  c.D = c.lap * tr.len + c.loc.s;
  c.safeD = c.D; c.safeT = 0; c.stuckT = 0;
}

export function resetToTrack(c, tr) {
  const s = ((c.safeD % tr.len) + tr.len) % tr.len;
  const lapBase = Math.floor(c.safeD / tr.len);
  placeCar(c, tr, s + lapBase * tr.len, 0, 14);
}

// Salida lanzada: el kart va por el centro como sobre raíles hasta que te da el control, así no puede chocar con nada.
const railAt = { x: 0, y: 0, z: 0, tx: 0, tz: 1 }, railLook = { x: 0, y: 0, z: 0, tx: 0, tz: 1 };
export function railStep(c, tr, dt) {
  c.px = c.x; c.py = c.y; c.pz = c.z; c.ppsi = c.psi;
  // velocidad según la curva más cerrada que venga en los próximos 30 m
  let bend = 0;
  for (let a = 0; a <= 30; a += 3) bend = Math.max(bend, tr.absK[Math.floor((((c.D + a) % tr.len + tr.len) % tr.len) / tr.ds) % tr.N]);
  const goal = Math.min(30, Math.max(12, Math.sqrt(13 / Math.max(bend, 1e-4))));
  const v = c.speed + Math.max(-14 * dt, Math.min(9 * dt, goal - c.speed)), D = c.D + v * dt;
  pointAt(tr, D, 0, railAt); pointAt(tr, D + 4, 0, railLook);
  const psi = Math.atan2(railLook.x - railAt.x, railLook.z - railAt.z), turn = wrapPi(psi - c.psi) / dt;
  const grad = (railLook.y - railAt.y) / 4;
  c.x = railAt.x; c.z = railAt.z; c.y = railAt.y; c.psi = c.ppsi + wrapPi(psi - c.ppsi);
  c.vx = Math.sin(psi) * v; c.vz = Math.cos(psi) * v; c.vy = 0; c.speed = v; c.vf = v; c.vl = 0;
  c.steer += (Math.max(-1, Math.min(1, -turn / 1.6)) - c.steer) * Math.min(1, 8 * dt); c.yawRate = turn;
  c.grad = grad; c.air = false; c.drifting = false; c.offroad = false; c.offroadFactor = 0; c.onKerb = false;
  c.throttle = goal >= v ? 0.6 : 0; c.brake = goal < v - 1 ? 0.3 : 0;
  locate(tr, c.x, c.z, c.hint, c.loc); c.hint = c.loc.i; c.lastS = c.loc.s; c.D = D; c.safeD = D; c.stuckT = 0;
}

export function stepCar(c, inp, dt, tr, env) {
  setRoad(tr);
  const T = c.type, loc = c.loc, mf = clamp(c.mass / 1480, 0.92, 1.22); // peso: más inercia

  c.px = c.x; c.py = c.y; c.pz = c.z; c.ppsi = c.psi;
  const sn = Math.sin(c.psi), cs = Math.cos(c.psi);
  const fx = sn, fz = cs, rx = -cs, rz = sn;
  let vf = c.vx * fx + c.vz * fz, vl = c.vx * rx + c.vz * rz;
  const speed = Math.hypot(c.vx, c.vz);
  const ground = !c.air;
  const HW = loc.hw || ROAD_HALF; // semianchura del asfalto en este punto (puede variar a lo largo de la vuelta)
  const wetK = env.weather === 'rain' ? 1 : (tr.rain ? rainAt(tr, loc.s) : 0); // humedad: lluvia general o microclima por tramos
  const curbWidth = Math.min(1.9, WALL - HW - 0.2), curbSide = loc.lat >= 0 ? 1 : -1;
  const absLat = Math.abs(loc.lat);
  const onPavedKerb = ground && tr.kerb && tr.kerb[loc.i] === curbSide
    && absLat > HW - 0.15 && absLat < HW + curbWidth + 0.15;
  // con mapa del suelo (circuitos importados) manda lo que pisan las ruedas de cada lado: asfalto y piano, o fuera
  const offroadBlend = tr.paved ? (ground ? offPaved(tr, c.x + rx * 0.5, c.z + rz * 0.5) * 0.5 + offPaved(tr, c.x - rx * 0.5, c.z - rz * 0.5) * 0.5 : 0) : onPavedKerb ? 0 : smoothstep(HW - 0.7, HW + 2.4, absLat);
  surfaceAt(tr, env, loc.s, SP); applyRunoff(tr, env, loc.i, loc.lat, HW, offroadBlend, SP); c.surf = SP.key;
  if (T.loose) { const lo = (LOOSE[SP.key] || 0) * T.loose; if (lo) { SP.g *= 1 + 0.5 * lo; SP.b *= 1 + 0.3 * lo; SP.a *= 1 + 0.25 * lo; SP.s *= 1 + 0.06 * lo; SP.d *= 1 - 0.3 * lo; } } // coches de rally: más agarre, tracción y frenada en superficies sueltas // superficie bajo el coche (zonas mixtas + temperatura y humedad)
  const off = tr.paved ? offroadBlend > 0.4 : offroadBlend > 0.5;
  c.offroadFactor = ground ? offroadBlend : 0;
  c.offroad = off && ground;

  // dirección suavizada
  const st = clamp(inp.steer, -1, 1);
  const rate = (st === 0 || st * c.steer < 0 ? 8 : 3.6) * clamp(0.78 + T.yaw * 0.12, 0.9, 1.2);
  c.steer += clamp(st - c.steer, -rate * dt, rate * dt);

  // freno de mano y derrape
  const wantD = inp.drift && ground && speed > 11;
  if (!c.drifting) {
    if (wantD && Math.abs(c.steer) > 0.2) { c.drifting = true; c.driftDir = Math.sign(c.steer); c.driftT = 0; c.events.push({ t: 'drift' }); }
  } else if (!wantD) { c.drifting = false; c.driftT = 0; }
  if (c.drifting && Math.abs(c.steer) > 0.58 && Math.sign(c.steer) !== c.driftDir) c.driftDir = Math.sign(c.steer);
  if (c.drifting && Math.abs(vl) > 2.2) c.driftT += dt;

  // giro
  let eff = Math.sign(c.steer) * Math.pow(Math.abs(c.steer), 1.35); // respuesta progresiva: suave al centro
  if (c.drifting) eff = c.driftDir * 0.48 + c.steer * 0.68;
    const tireAuthority = clamp(Math.sqrt(T.grip / 12), 0.86, 1.08) * (1 - offroadBlend * (1 - (env.steerOffroad || 0.72))) * (env.surface === 'snow' ? 0.93 : 1) * SP.s * (1 + 2.5 * Math.abs(loc.bank || 0));
  const rA = clamp(speed / T.vmax, 0, 1.2), dfk = 1 + (T.aero || 0) * 1.6 * rA * rA; c.df = (T.aero || 0) * rA * rA; // efecto suelo
  const dtr = T.drive === 'fwd' ? (inp.throttle > 0.6 && Math.abs(c.steer) > 0.4 ? 0.95 : 1) : T.drive === 'awd' ? 1.03 : 1; // tracción delantera: subvira al acelerar; total: más neutro
  const maxYaw = T.yaw * YAW_SCALE * tireAuthority * (1 + (T.aero || 0) * 0.8 * rA * rA) * dtr / (1 + (speed / YAW_SPEED) * (speed / YAW_SPEED));
  const auth = Math.min(1, Math.abs(vf) / 5) * (ground ? 1 : 0.22);
  const sgn = vf >= -0.3 ? 1 : -1;
  const yawT = eff * maxYaw * auth * sgn * (c.drifting ? 1.12 : 1);
  c.yawRate += (yawT * (c.oversteer || 1) - c.yawRate) * Math.min(1, (ground ? 6.4 / mf : 2) * dt);
  const yaw = c.yawRate;

  // motor y freno
  const vmaxE = T.vmax * (1 - offroadBlend * (1 - (env.offroad || 0.62))) * (1 - 0.03 * wetK);
  c.throttle = inp.throttle; c.brake = inp.brake;
  if (ground) {
    if (inp.brake > 0.05) {
      if (vf > 1) {
        const dv = Math.min(vf, (env.brakeForce || 24) * SP.b * (T.brakeMul || 1) * inp.brake * dt);
        vf -= dv;
      } else vf = Math.max(-16, vf - 14 * inp.brake * dt);
    } else if (inp.throttle > 0.01) {
      if (vf < 0) vf += 28 * dt;
      else if (vf < vmaxE) vf += T.accel * ACCEL_SCALE * (env.traction || 1) * clamp(1 + (SP.a - 1) * (T.drive === 'awd' ? 0.45 : T.drive === 'rwd' ? 1.1 : 0.9), 0.3, 1.6) * inp.throttle * (1 - Math.pow(vf / vmaxE, 2.2)) * dt;
    } else if (vf !== 0) {
      const d = Math.min(Math.abs(vf), (2.2 + 0.0007 * vf * vf) * dt);
      vf -= Math.sign(vf) * d;
    }
    if (vf > vmaxE) vf -= (vf - vmaxE) * (tr.paved && offroadBlend > 0 ? 3.5 : offroadBlend > 0.5 ? 3 : 1.1) * dt;
    if (offroadBlend > 0) vf *= Math.exp(-offroadBlend * (env.rollingDrag || 0.5) * dt);
    vf -= 9.8 * c.grad * (env.slope || 0.7) * dt;
    if (SP.d > 0.01) vf *= Math.exp(-SP.d * 0.25 * dt);
    if (env.wind && env.wind[0] && speed > 2) { // viento: gusts suaves; de cara frena, de cola empuja, de lado desvía
      const gust = env.wind[0] * (1 + 0.35 * Math.sin(c.D * 0.017 + 1.7)), wx = Math.sin(env.wind[1]) * gust, wz = Math.cos(env.wind[1]) * gust, sp = clamp(speed / 40, 0, 1.2);
      vf += (wx * fx + wz * fz) * 0.05 * sp * dt; const wl = wx * rx + wz * rz; vl += wl * 0.25 * sp * dt / mf; c.psi += wl * 0.0035 * sp * dt / mf;
    }
    const soilGrip = env.offroadGrip || 0.68;
    const surfaceGrip = (1 - offroadBlend * (1 - soilGrip)) * (1 - wetK * (1 - (env.wetGrip || 0.78))) * SP.g;
    let puddleWater = env.weather === 'rain' && !env.noPuddles ? puddleAt(loc.s, loc.lat) : 0;
    if (tr.fords && tr.fords.length) for (const f of tr.fords) if (loc.s > f.s0 && loc.s < f.s1) puddleWater = Math.max(puddleWater, 0.9 * Math.min(1, Math.min(loc.s - f.s0, f.s1 - loc.s) / 2)); // vado: agua que frena y resbala
    if (tr.potholes && tr.potholes.length && speed > 4) { // baches: un tirón que frena un poco, sacude el coche y lo desvía
      for (const p of tr.potholes) {
        const ds = loc.s - p.s; if (ds < -p.r - 1 || ds > p.r + 1) continue;
        const dl = loc.lat - p.lat, d2 = dl * dl + ds * ds, rr = p.r + 0.7;
        if (d2 < rr * rr) { if (c.phLast !== p) { c.phLast = p; vf *= 0.975; vl += (dl >= 0 ? 1 : -1) * Math.min(1.4, speed * 0.03); c.events.push({ t: 'pothole', v: Math.min(30, speed) }); } break; }
        else if (c.phLast === p && d2 > (rr + 3) * (rr + 3)) c.phLast = null;
      }
    }
    c.puddleWater = puddleWater;
    c.inPuddle = puddleWater > 0.12;
    const mud = env.mud ? mudAt(loc.s, loc.lat) : 0; c.mud = mud;
    if (mud > 0.02) vf *= Math.exp(-mud * 1.25 * (MUD_BRAKE[T.group] ?? 1) * dt);
    if (puddleWater > 0.05) vf *= Math.exp(-puddleWater * 0.45 * dt);
    const oil = env.oil ? oilAt(loc.s, loc.lat) : 0; c.oil = oil;
    if (oil > 0.08) {
      vl += (Math.sin(loc.s * 0.25) > 0 ? 1 : -1) * oil * 3.6 * dt;
    }
    // ----- lógica de agarre: el neumático tiene un límite; si se le pide más, el coche se va un poco -----
    const wet = surfaceGrip * (1 - puddleWater * 0.5) * (1 - mud * 0.5) * (1 - oil * 0.65);
    const bk = loc.bank || 0, bankG = 1 + 2.2 * Math.abs(bk); // las curvas peraltadas agarran más
    vl -= 9.8 * Math.sin(bk) * 1.1 * dt; // y la pendiente lateral empuja el coche hacia dentro de la curva
    const limitG = 9.5 * (T.grip / 12.5) * env.gripMul * wet * bankG * dfk * (0.88 + 0.24 * c.tireTemp);
    const demand = (Math.abs(c.yawRate) * speed) / Math.max(3, limitG); c.demand = demand;
    const overload = smoothstep(0.78, 1.3, demand);
    // neumáticos: recto y acelerando se calientan y agarran más; al forzar en curva o deslizar se enfrían
    const straightGas = Math.abs(c.steer) < 0.18 && inp.throttle > 0.4 && inp.brake < 0.1;
    const tTarget = straightGas ? 1 : demand > 1 ? 0 : 0.5, tRate = (straightGas ? 0.55 : demand > 1 ? 0.9 : 0.16) * clamp(0.55 + ((env.temp == null ? 20 : env.temp) + 5) / 40, 0.5, 1.25); // con frío los neumáticos tardan en calentarse
    c.tireTemp += (tTarget - c.tireTemp) * Math.min(1, tRate * dt);
    // tracción trasera: acelerar a fondo con el volante girado descoloca la zaga
    c.oversteer = 1;
    if (T.drive === 'rwd' && inp.throttle > 0.7 && Math.abs(c.steer) > 0.35 && speed > 12) { c.oversteer = 1.07; }
    const gT = (c.drifting ? T.driftGrip : T.grip) * env.gripMul * wet * dfk * (0.9 + 0.2 * c.tireTemp) * (1 - 0.36 * overload) * (c.oversteer > 1 ? 0.9 : 1) * (inp.brake > 0.5 && speed > 20 ? (env.brakeGrip || 0.85) : 1);
    c.grip += (gT - c.grip) * Math.min(1, (c.drifting ? 7 : 3.2) * dt);
    vl *= Math.exp(-c.grip * dt);
    if (c.drifting) vf *= Math.exp(-0.08 * dt);
  } else {
    vl *= Math.exp(-0.3 * dt);
  }

  // recomponer velocidad (con el rumbo anterior) y girar
  c.vx = fx * vf + rx * vl; c.vz = fz * vf + rz * vl;
  c.psi -= yaw * dt;
  c.vf = vf; c.vl = vl; c.speed = Math.hypot(c.vx, c.vz);

  c.x += c.vx * dt; c.z += c.vz * dt;
  locate(tr, c.x, c.z, c.hint, loc);
  c.hint = loc.i;

  // vallas
  const lim = (tr.wallEdge ? tr.wallEdge[loc.lat < 0 ? 0 : 1][loc.i] + 0.3 : WALL) - T.radius; // valla: en karts, pegada al piano o a la pista según el tramo
  if (Math.abs(loc.lat) > lim) {
    const side = Math.sign(loc.lat), over = Math.abs(loc.lat) - lim;
    const nx = side * -loc.tz, nz = side * loc.tx;
    c.x -= nx * over; c.z -= nz * over;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      c.vx -= 1.3 * vn * nx; c.vz -= 1.3 * vn * nz;
      const keep = 1 - Math.min(0.3, vn * 0.01);
      c.vx *= keep; c.vz *= keep;
      if (vn > 3) c.events.push({ t: 'wall', v: vn, side });
    }
    // alinear el morro con la valla para no quedarse atascado
    const vang = Math.atan2(loc.tx, loc.tz);
    let diff = wrapPi(vang - c.psi);
    if (Math.abs(diff) > Math.PI / 2) diff = wrapPi(vang + Math.PI - c.psi);
    c.psi += clamp(diff * 6 * dt, -4 * dt, 4 * dt);
    c.drifting = false;
  }

  if (tr.solids && !c.noSolids) hitSolids(c, tr, loc);

  // pianos (bordillos): solo existen en el interior de las curvas. Al ser más altos por dentro, te lanzan suavemente hacia fuera (hacia el centro de la pista), sin frenar:
  // ayudan a cerrar la curva si los pisas con ganas y vibran un poco.
  const KW = isKartKind(c.type.kind) ? 2.8 : Math.min(1.9, WALL - HW - 0.2), side = loc.lat >= 0 ? 1 : -1, over = Math.abs(loc.lat) - (HW - 0.15);
  c.onKerb = !c.air && over > 0 && over < KW + 0.15 && tr.kerb && tr.kerb[loc.i] === side;
  if (c.onKerb && c.speed > 8) {
    const kartK = isKartKind(c.type.kind) ? 0.12 : 1; // el kart pasa por encima del piano sin que le empuje
    const depth = clamp(over / 1.2, 0, 1), push = 5.5 * kartK * depth * clamp(c.speed / 32, 0.3, 1.3); // m/s² hacia el centro
    c.vx += loc.tz * side * push * dt; c.vz += -loc.tx * side * push * dt;
    c.psi += clamp(wrapPi(Math.atan2(loc.tx, loc.tz) - c.psi), -0.4, 0.4) * 0.35 * depth * dt; // y el morro tiende a alinearse con la pista
    if (env.kerbRough && kartK === 1) { const f = Math.exp(-0.45 * depth * dt); c.vx *= f; c.vz *= f; c.vx += (Math.random() - 0.5) * 0.9 * depth; c.vz += (Math.random() - 0.5) * 0.9 * depth; } // pianos altos y rugosos: frenan un poco y sacuden
  }
  // pianos altos del modelo: cada rueda que los pisa da un golpe seco que desplaza y gira el kart, y se agarra menos
  if (tr.kerbMap && !c.air) {
    const l = onKerbMap(tr, c.x + rx * 0.55, c.z + rz * 0.55), r = onKerbMap(tr, c.x - rx * 0.55, c.z - rz * 0.55), on = l + r;
    if (on) {
      c.onKerb = true;
      if (c.speed > 6) {
        const k = clamp(c.speed / 25, 0.3, 1.2), beat = Math.sin(c.kerbPhase = (c.kerbPhase || 0) + c.speed * dt * 2.2) > 0 ? 1 : -0.4; // un golpe por cada banda del piano
        const soft = env.kerbSoft ? 0.25 : 1, kick = (l - r) * 1.6 * k * beat * soft; // pisando con un solo lado, el golpe empuja hacia fuera del piano y tuerce el morro
        c.vx -= rx * kick * dt * 6; c.vz -= rz * kick * dt * 6;
        c.psi += ((l - r) * 0.22 * k * beat * dt + (Math.random() - 0.5) * 0.5 * k * on * dt) * soft;
        if (!env.kerbSoft) { const f = Math.exp(-0.18 * on * dt); c.vx *= f; c.vz *= f; }
      }
    }
  }
  // altura y saltos. Los saltos se calculan siempre sobre el perfil (suave). En los circuitos con el suelo del modelo,
  // el bacheado real (mapa de alturas) se suma después como un desplazamiento pequeño: así no lanza el kart por los aires
  const hNew = loc.h;
  let bump = 0;
  if (tr.heights) {
    const g = tr.heights, fx = (c.x - g.x) / g.cell - 0.5, fz = (c.z - g.z) / g.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    if (i >= 0 && j >= 0 && i + 1 < g.w && j + 1 < g.h) { // interpolado entre las cuatro celdas
      let sum = 0, wt = 0; for (const [di, dj, k] of [[0, 0, (1 - u) * (1 - w)], [1, 0, u * (1 - w)], [0, 1, (1 - u) * w], [1, 1, u * w]]) { const v = g.v[(j + dj) * g.w + i + di]; if (v !== -32768 && Math.abs(v / 100 - loc.h) < 1.2) { sum += v / 100 * k; wt += k; } }
      if (wt > 0.3) bump = clamp(sum / wt - loc.h, -0.7, 0.7);
    }
    c.y -= c.bumpA || 0; // a espacio del perfil
  }
  if (!c.air) {
    const dd = Math.max(0.05, Math.abs(vf) * dt);
    const grad = clamp(((hNew - c.y) / dd) * (vf >= 0 ? 1 : -1), -0.35, 0.35);
    c.grad += (grad - c.grad) * 0.15;
    c.vUp = Math.max(c.vy, (c.vUp || 0) * 0.94); // recuerda la subida de los últimos instantes: el borde de la rampa no siempre cae en un solo paso
    const yBall = c.y + c.vUp * dt - 0.5 * G * dt * dt;
    // despega al pasar el borde de una rampa o, con el suelo del modelo, si el perfil cae de golpe (un cortado): entonces cae
    const canJump = !tr.jumpZones || tr.jumpZones.some(([a, b]) => (a <= b ? loc.s >= a && loc.s <= b : loc.s >= a || loc.s <= b)); // con el suelo del modelo, solo en los saltos de verdad
    if (!tr.noAir && canJump && ((c.vUp > 1.5 && hNew < yBall - 0.05) || (tr.heights && ((hNew - c.y) / dt - c.vy) / dt < -1.6 * G && hNew < c.y - 0.12))) {
      c.air = true; c.y = yBall; c.vy = c.vUp * 1.12 - G * dt; c.airTime = 0; c.vUp = 0;
      c.drifting = false;
      c.events.push({ t: 'takeoff', v: c.vy });
    } else {
      c.vy = (hNew - c.y) / dt; c.y = hNew;
    }
  } else {
    c.airTime += dt;
    c.vy -= G * (tr.airG || 0.7) * dt; c.y += c.vy * dt; // en el aire el coche «flota» un poco más (en algunos circuitos, mucho más)
    if (c.y <= hNew && c.vy <= 0) {
      const impact = -c.vy;
      c.y = hNew; c.vy = 0; c.air = false; c.grad = 0;
      if (impact > 7) { const k = 1 - Math.min(0.1, (impact - 7) * 0.012); c.vx *= k; c.vz *= k; }
      c.events.push({ t: 'land', v: impact });
    }
  }
  if (tr.heights) { c.bumpA = c.air ? (c.bumpA || 0) * 0.9 : (c.bumpA || 0) + (bump - (c.bumpA || 0)) * 0.3; c.y += c.bumpA; }
  // progreso
  let dS = loc.s - c.lastS;
  if (dS < -tr.len / 2) c.lap++; else if (dS > tr.len / 2) c.lap--;
  c.lastS = loc.s;
  c.D = c.lap * tr.len + loc.s;
  if (ground && Math.abs(loc.lat) < HW) { c.safeT += dt; if (c.safeT > 0.6) { c.safeT = 0; c.safeD = c.D; } }
  if (c.speed < 1.5) c.stuckT += dt; else c.stuckT = 0;
}

// choque con las rocas y paredes de un circuito importado: el kart es un círculo y cada obstáculo un segmento
function hitSolids(c, tr, loc) {
  const R = c.type.radius * 0.85;
  for (let pass = 0; pass < 2; pass++) {
    const cell = tr.solids.get(Math.floor(c.x / SOLID_CELL) * 4096 + Math.floor(c.z / SOLID_CELL)); if (!cell) return;
    let touched = false;
    for (const s of cell) {
      if (Math.abs(s[4] - c.y) > 2.2) continue; // otro nivel (por debajo o por encima de un puente)
      const ex = s[2] - s[0], ez = s[3] - s[1], len2 = ex * ex + ez * ez || 1;
      const k = clamp(((c.x - s[0]) * ex + (c.z - s[1]) * ez) / len2, 0, 1), qx = s[0] + ex * k, qz = s[1] + ez * k;
      let nx = c.x - qx, nz = c.z - qz; const d = Math.hypot(nx, nz);
      // lado del que venía: si en este paso lo ha cruzado, se le devuelve a ese lado
      const now = ex * (c.z - s[1]) - ez * (c.x - s[0]), before = ex * (c.pz - s[1]) - ez * (c.px - s[0]);
      const crossed = now * before < 0 && k > 0 && k < 1;
      if (d >= R && !crossed) continue;
      if (crossed || d < 1e-4) { const side = Math.sign(before) || 1, l = Math.sqrt(len2); nx = -ez / l * side; nz = ex / l * side; c.x = qx + nx * R; c.z = qz + nz * R; }
      else { nx /= d; nz /= d; c.x = qx + nx * R; c.z = qz + nz * R; }
      const vn = c.vx * nx + c.vz * nz;
      if (vn < 0) {
        c.vx -= 1.3 * vn * nx; c.vz -= 1.3 * vn * nz;
        const keep = 1 - Math.min(0.28, -vn * 0.01); c.vx *= keep; c.vz *= keep;
        if (-vn > 3) c.events.push({ t: 'wall', v: -vn, side: Math.sign((qx - c.x) * -loc.tz + (qz - c.z) * loc.tx) || 1 });
        c.drifting = false; touched = true;
      }
      // si el morro apunta contra la roca, se va girando para resbalar a lo largo de ella en el sentido de la pista
      if (Math.sin(c.psi) * nx + Math.cos(c.psi) * nz < -0.05) {
        const l = Math.sqrt(len2), along = (ex * loc.tx + ez * loc.tz) >= 0 ? 1 : -1, gx = ex / l * along + nx * 0.45, gz = ez / l * along + nz * 0.45;
        c.psi += clamp(wrapPi(Math.atan2(gx, gz) - c.psi) * 0.09, -0.045, 0.045);
        touched = true;
      }
    }
    if (!touched) return;
  }
  locate(tr, c.x, c.z, c.hint, loc); c.hint = loc.i;
}

// Aceleración: más progresiva (0-100 km/h en ~5 s y máxima en ~25 s); marchas más largas
export const ACCEL_SCALE = 0.42;
const GT = [0.27, 0.44, 0.6, 0.75, 0.88, 1.0];
// marcha y régimen (0..1) a partir de la velocidad
export function gearInfo(speed, vmax) {
  const top = vmax * 1.08;
  let g = 0;
  while (g < 5 && speed > top * GT[g] * 0.97) g++;
  const lo = g ? top * GT[g - 1] * 0.6 : 0, hi = top * GT[g];
  const rpm = clamp(0.28 + 0.72 * ((speed - lo) / (hi - lo)), 0.22, 1);
  return { gear: g + 1, rpm };
}
