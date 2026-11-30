import { TRACK_DATA } from './tracks-data.js';
import { NODES as IT_NODES, START as IT_START, HILLS as IT_HILLS } from './italia.js';
import { NODES as MU_NODES, START as MU_START, CROSS as MU_CROSS, HILLS as MU_HILLS } from './muralla-data.js';
import { NODES as MG_NODES, START as MG_START, HILLS as MG_HILLS, RUNOFF as MG_RUNOFF } from './magarigawa-data.js';
import { NODES as PR_NODES, START as PR_START, CROSS as PR_CROSS, RAMP_U as PR_RAMP, TUNNEL as PR_TUNNEL, HILLS as PR_HILLS } from './palomring-data.js';
import { NODES as RA_NODES, START as RA_START, HILLS as RA_HILLS, FORDS as RA_FORDS } from './rally-data.js';
import { LUMEN, POP } from './fantasy-data.js';
import { KART_TESTS } from './karts-test.js';
import { KART_REAL } from './karts-real.js';
import { VENUES } from './kartvenue-data.js';
import { RELIEF } from './kartvenue-relief.js';
import { hashStr } from './rng.js';
import { isVisibleTrack } from './visible.js';

// trazado de un circuito importado (src/tracks-data.js)
// con el suelo del modelo (heights) hay saltos de verdad: noAir solo en los demás importados
function modelStyle(id) {
  const d = TRACK_DATA[id];
  return { fixedNodes: d.nodes, profile: d.profile, edges: d.edges, solids: d.solids, deck: d.deck, paved: d.paved, kerbs: d.kerbs, heights: d.heights, jumps: d.jumps, tyres: d.tyres, imported: true, startNear: d.start, scale: 1, half: d.gameHalf ?? (d.paved ? 4.3 : d.half), wall: d.edges ? Math.max(...d.edges[0], ...d.edges[1]) : d.wall, chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], runoff: { gravel: 0, open: [] }, noAir: !d.heights, noKerb: true };
}

export const THEMES = {
  pruebas: {
    id: 'pruebas', name: 'Circuito de Pruebas', sub: 'Circuito permanente, curvas y desniveles', seed: 'tw-15-26',
    style: {zones: [[0.62,0.7,'dirt']],  nodes: 15, wobble: 0.55, pinch: 0.55, angJit: 0.7, length: 850, hill: 8, chicanes: 3, ramps: 2, pads: 5, rollers: 1, minR: 20, sep: 44, banks: [[0.55,0.63,14]], chicaneThr: 0.006, chicaneW: 170, candFrom: 120, candTo: 140, rampRun: 100, thr: [0.006, 0.01, 0.014], thr2: [0.008, 0.012, 0.016], rollerN: 4, padSep: 70 },
    skyTop: 0x5092d8, skyHor: 0xf5dfc8, fog: 0xdde2dc, fogNear: 310, fogFar: 1800,
    ground: 0x4b5b42, grass: 0x657d4c, dirt: 0x75634d, road: 0x30343a, kerb1: 0xd8473d, kerb2: 0xe5e2d8,
    wall1: 0xd9d9d2, wall2: 0xa83d35, mount: 0x65717c, sun: 0xffd5a0, sunDir: [-0.72, 0.48, 0.5],
    hemiSky: 0xd9e7fa, hemiGround: 0x565849, hemiI: 0.92, sunI: 1.2, deco: 'pine', treeCol: 0x3d6840, night: false, temp: 22, humidity: 0.35, wind: [3, 0.6], gripMul: 1, offroad: 0.62,
  },
  monaco: {
    id: 'monaco', name: 'Puerto Urbano', sub: 'Réplica del trazado real: Santa Devota, Casino, horquilla, túnel y piscina', seed: 'monaco-1',
    style: { zones: [[0.666,0.757,'dry']], startNear: [60, 6], fixedNodes: [[120,12],[60,6],[0,0],[-70,-6],[-140,-14],[-182,-28],[-206,-62],[-208,-114],[-196,-172],[-172,-228],[-152,-268],[-152,-300],[-176,-326],[-172,-356],[-142,-378],[-100,-384],[-50,-378],[0,-366],[38,-346],[54,-318],[52,-290],[34,-268],[6,-262],[-18,-276],[-26,-246],[-8,-224],[30,-212],[80,-210],[130,-196],[168,-172],[190,-142],[206,-118],[194,-94],[208,-72],[232,-54],[222,-28],[206,-4],[200,22],[182,40],[150,38]], scale: 0.86, half: 4.4, wall: 6.4, chicanes: 0, hill: 0, ramps: 0, rollers: 0, pads: 2, minR: 6, sep: 16, padSep: 80, candFrom: 80, candTo: 80,
      tunnels: [[0.666,0.757]], hillPts: [[0,0.5],[0.179,1],[0.27,10],[0.355,20],[0.423,24],[0.533,21],[0.587,17],[0.624,13],[0.641,10],[0.666,9],[0.757,3],[0.815,1.5],[0.85,1],[0.902,0.5],[1,0.5]] },
    skyTop: 0x1d62b5, skyHor: 0x88c4f2, fog: 0x90c8ed, fogNear: 220, fogFar: 1400,
    ground: 0xb5aba0, grass: 0x6e9a68, dirt: 0x8a8174, road: 0x2b2e34, kerb1: 0xe5352f, kerb2: 0xffffff,
    wall1: 0xf3f3f3, wall2: 0xdf2f2a, mount: 0x8eaabf, sun: 0xfff6dc, sunDir: [-0.35, 0.65, 0.5],
    hemiSky: 0xf0f7ff, hemiGround: 0x766c5e, hemiI: 1.15, sunI: 1.35, deco: 'city', harbor: true, urban: true, noKerbs: true, palette: [0xf3e9d8, 0xe8c9a0, 0xd9a47a, 0xf6f2ea, 0xcf8f6b, 0xe9dcc2], treeCol: 0x2e7834, night: false, temp: 24, humidity: 0.55, wind: [3, 1.2], gripMul: 1, offroad: 0.6, slope: 1.5, weather: 'dry', wetGrip: 0.88, brakeForce: 23,
  },
  spa: {
    id: 'spa', name: 'Ardenas, Tormenta', sub: 'Día de lluvia y niebla densa en Spa, Eau Rouge y Pouhon', seed: 'spa-1',
    style: {zones: [], ramps: 0, rollers: 0, pads: 0, chicanes: 0, hill: 0, banks: [[0.78, 0.86, 9]], rampList: [], fixedNodes: [[160,0],[60,0],[-30,0],[-100,-2],[-130,-8],[-156,-30],[-152,-62],[-122,-82],[-60,-94],[0,-102],[55,-110],[96,-128],[118,-146],[124,-172],[142,-198],[170,-218],[200,-300],[240,-420],[280,-540],[310,-640],[324,-668],[352,-684],[374,-676],[386,-652],[404,-628],[434,-598],[452,-560],[454,-520],[438,-490],[408,-470],[378,-446],[358,-408],[360,-364],[386,-332],[420,-312],[455,-298],[485,-302],[506,-286],[522,-258],[546,-226],[566,-190],[560,-150],[540,-120],[520,-96],[498,-60],[468,-22],[420,4],[360,10],[300,8],[268,2],[246,12],[222,4],[190,-2]], scale: 0.95, minR: 8, sep: 22, half: 5, wall: 22, startNear: [60, 0],
      hillPts: [[0,8],[0.06,9],[0.12,8],[0.21,0],[0.26,13],[0.32,17],[0.44,24],[0.48,22],[0.56,14],[0.62,4],[0.68,3],[0.76,8],[0.82,12],[0.9,12],[0.96,9],[1,8]],
      runoff: { gravel: 8, open: [[0.1, 0.2, 5], [0.4, 0.47, 5], [0.55, 0.64, 6], [0.76, 0.84, 5]] } },
    skyTop: 0x242d35, skyHor: 0x4a545e, fog: 0x404a52, fogNear: 120, fogFar: 850,
    ground: 0x283824, grass: 0x344c2c, dirt: 0x483a28, road: 0x22262a, kerb1: 0xd8473d, kerb2: 0xeeeeea, kerbs3: [0x191919, 0xfdda24, 0xef3340],
    wall1: 0xc9cbc9, wall2: 0xb23a32, mount: 0x303e32, sun: 0x7c8a94, sunDir: [-0.3, 0.5, 0.4],
    hemiSky: 0x4d5964, hemiGround: 0x1e261e, hemiI: 0.75, sunI: 0.45, deco: 'pine', treeNear: 1, treeCount: 1900, kerbRough: true, treeCol: 0x1f4d2b, night: false, temp: 11, humidity: 0.9, wind: [6, 1.0], gripMul: 0.98, offroad: 0.6, slope: 1.4,
    weather: 'rain', wetGrip: 0.78, brakeForce: 22, noPuddles: true,
    rainPalette: {
      skyTop: 0x242d35, skyHor: 0x4a545e, fog: 0x404a52,
      ground: 0x283824, grass: 0x344c2c, dirt: 0x483a28, treeCol: 0x1f4d2b, mount: 0x303e32,
      hemiSky: 0x4d5964, hemiGround: 0x1e261e, sun: 0x7c8a94,
      kerbs3: [0x1d1d1d, 0xe5c52a, 0xd73d3b],
    },
  },
  valle: {
    id: 'valle', name: 'Valle Verde, Tarde Tropical', sub: 'Descida do Lago, cuesta final y peralte en la Junção', seed: 'valle-v2',
    style: {zones: [[0.4,0.47,'dirt'],[0.7,0.74,'grass']],  fixedNodes: [[0,0],[70,0],[140,0],[200,6],[238,34],[236,70],[200,88],[170,84],[160,112],[188,134],[236,140],[272,168],[270,212],[232,238],[180,236],[140,214],[100,222],[60,250],[10,254],[-36,230],[-50,190],[-30,150],[-60,112],[-70,70],[-44,30]], half: 5, wall: 7.8, chicanes: 0, hill: 0, rollers: 0, minR: 12, sep: 30, scale: 1.2, ramps: 0, pads: 3, hillPts: [[0,3],[0.12,6],[0.22,2],[0.34,-1],[0.5,-3],[0.62,0],[0.74,4],[0.9,6],[1,3]], banks: [[0.84,0.95,16]], rampList: [{u:0.58,len:16,h:2.3}] },    skyTop: 0x3b75d0, skyHor: 0xffd298, fog: 0xedcba8, fogNear: 260, fogFar: 1600,
    ground: 0x4f9b45, grass: 0x5cae4f, dirt: 0x6e5a3c, road: 0x30343a, kerb1: 0xe5352f, kerb2: 0xf4f4f4,
    wall1: 0xf4f4f4, wall2: 0xd8362f, mount: 0x6f8fa0, sun: 0xffcb78, sunDir: [0.72, 0.4, 0.48],
    hemiSky: 0xc8e2ff, hemiGround: 0x584c30, hemiI: 1.0, sunI: 1.3, deco: 'pine', treeCol: 0x2f7d3a, night: false, temp: 27, humidity: 0.55, wind: [4, 3.9], gripMul: 1, offroad: 0.62,
  },
  desierto: {
    id: 'desierto', name: 'Desierto Rojo, Atardecer', sub: 'Atardecer cálido mexicano, recta larguísima y estadio peraltado', seed: 'desierto-v2',
    style: {zones: [[0.06,0.3,'asphalt'],[0.7,0.78,'sand']],  fixedNodes: [[0,0],[90,0],[180,0],[260,0],[320,14],[345,50],[330,86],[296,96],[290,126],[318,148],[350,172],[340,212],[300,228],[262,214],[236,232],[246,266],[210,288],[160,276],[130,244],[90,236],[50,258],[0,262],[-44,240],[-58,196],[-40,150],[-52,100],[-40,48]], half: 5, wall: 7.8, chicanes: 0, hill: 0, rollers: 0, minR: 12, sep: 30, scale: 1.1, ramps: 0, pads: 3, hillPts: [[0,0],[0.3,1],[0.6,0],[1,0]], banks: [[0.52,0.66,22]], rampList: [{u:0.2,len:14,h:2},{u:0.26,len:14,h:2.8}] },
    skyTop: 0x821c1c, skyHor: 0xff9438, fog: 0xc86020, fogNear: 260, fogFar: 1500,
    ground: 0xb45924, grass: 0xc57030, dirt: 0x883d16, road: 0x38312b, kerb1: 0x181818, kerb2: 0xf5b800,
    wall1: 0xf5b800, wall2: 0x181818, mount: 0x8a351e, sun: 0xffa040, sunDir: [-0.85, 0.28, 0.45],
    hemiSky: 0xff9a55, hemiGround: 0x4e1e0f, hemiI: 1.05, sunI: 1.35, deco: 'cactus', treeCol: 0x4a8a3a, night: false, temp: 38, humidity: 0.1, wind: [8, 1.6], gripMul: 0.95, offroad: 0.7, surface: 'dirt', offroadGrip: 0.58, brakeGrip: 0.78, rollingDrag: 0.82, steerOffroad: 0.64, dust: 0xbd7545, brakeForce: 25,
  },
  neon: {
    id: 'neon', name: 'Noche Neón, Tokyo Midnight', sub: 'Eses, 130R peraltada y túnel urbano', seed: 'neon-v2',
    style: {zones: [[0.06,0.17,'dry'],[0.6,0.64,'ice']],  fixedNodes: [[0,0],[60,0],[120,-4],[160,-30],[200,-34],[226,-6],[262,4],[290,-22],[322,-12],[336,22],[322,54],[290,62],[262,88],[270,124],[300,146],[300,184],[262,206],[214,196],[190,170],[150,160],[112,176],[80,210],[36,224],[-14,206],[-34,170],[-30,120],[-48,76],[-30,30]], half: 5, wall: 7.8, chicanes: 0, hill: 0, rollers: 0, minR: 13, sep: 30, scale: 1, ramps: 0, pads: 5, hillPts: [[0,0],[0.3,2],[0.55,5],[0.8,2],[1,0]], tunnels: [[0.06,0.17]], banks: [[0.4,0.5,18]], rampList: [{u:0.74,len:10,h:1.2}] },    skyTop: 0x060318, skyHor: 0x481066, fog: 0x1e0b33, fogNear: 90, fogFar: 850,
    ground: 0x241a44, grass: 0x33265a, dirt: 0x281c4a, road: 0x242232, kerb1: 0x19e3ff, kerb2: 0xff2fb9,
    wall1: 0x19e3ff, wall2: 0xff2fb9, mount: 0x2a1850, sun: 0x84a2ff, sunDir: [0.3, 0.7, -0.4],
    hemiSky: 0x7542f5, hemiGround: 0x1f113e, hemiI: 1.6, sunI: 1.1, deco: 'city', treeCol: 0x331a66, night: true, temp: 15, humidity: 0.8, wind: [3, 5.0], gripMul: 1, offroad: 0.62, weather: 'rain', wetGrip: 0.82, brakeForce: 24,
  },
  nieve: {
    id: 'nieve', name: 'Cumbre Nevada, Nieve brillante', sub: 'Mañana alpina helada y radiante, horquillas en cuesta y túnel', seed: 'nieve-v2',
    style: {zones: [[0,0.25,'asphalt'],[0.28,0.38,'dry'],[0.5,0.6,'ice']],  fixedNodes: [[0,0],[60,0],[120,0],[170,10],[200,40],[190,78],[150,92],[120,80],[90,98],[96,136],[132,152],[170,170],[176,210],[140,236],[96,226],[60,200],[20,210],[-18,236],[-62,224],[-80,184],[-62,146],[-84,108],[-76,62],[-44,26]], half: 5, wall: 7.8, chicanes: 0, hill: 0, rollers: 0, minR: 13, sep: 30, scale: 1, ramps: 0, pads: 4, hillPts: [[0,0],[0.15,4],[0.35,12],[0.5,16],[0.7,9],[0.88,3],[1,0]], tunnels: [[0.28,0.38]], rampList: [{u:0.68,len:12,h:1.8}] },
    skyTop: 0x4882c8, skyHor: 0xf0f7ff, fog: 0xd2e4f6, fogNear: 220, fogFar: 1400,
    ground: 0xf0f6fa, grass: 0xf6fbff, dirt: 0x9fb0c2, road: 0x383e4a, kerb1: 0x2264d8, kerb2: 0xf8fafc,
    wall1: 0x2264d8, wall2: 0xf8fafc, mount: 0xb4c7da, sun: 0xffffff, sunDir: [0.45, 0.8, 0.38],
    hemiSky: 0xd8eeff, hemiGround: 0xb0c8dc, hemiI: 1.2, sunI: 1.45, deco: 'snowpine', treeCol: 0x2d6a55, night: false, temp: -6, humidity: 0.6, wind: [9, 2.4], gripMul: 0.78, offroad: 0.75, surface: 'snow', offroadGrip: 0.38, brakeGrip: 0.62, rollingDrag: 1.05, steerOffroad: 0.52, dust: 0xdbeafa, brakeForce: 20, traction: 0.86,
  },
  prisma: {
    id: 'prisma', name: 'Circuito Mario', sub: 'Mario Circuit 3, tuberías, bloques y curvas clásicas', seed: 'mario-circuit-3',
    style: {
      fixedNodes: [
        [131.7, 13.9], [130, -32.5], [127, -78.9], [120, -113.7],
        [107.9, -128.2], [89.3, -134], [63.2, -129.9], [40, -122.4],
        [19.7, -109], [2.3, -100.3], [-18, -102], [-41.2, -114.8], [-64.4, -126.4], [-87.6, -131.1],
        [-110.8, -127.6], [-128.2, -114.8], [-136.9, -93.4], [-137.5, -73.1],
        [-134.6, -52.8], [-122.4, -41.2], [-105, -39.4], [-78.9, -47],
        [-47, -49.9], [-15.1, -49.9], [13.9, -49.9], [37.1, -47],
        [53.4, -38.3], [55.7, -23.8], [45.8, -12.2], [22.6, -5.8],
        [-0.6, -3.5], [-29.6, 4.1], [-58.6, 12.8], [-87.6, 22.6],
        [-113.7, 36], [-128.2, 54.5], [-136.9, 77.7], [-137.5, 106.7],
        [-134, 129.9], [-122.4, 144.4], [-105, 150.2], [-84.7, 141.5], [-67.3, 121.2],
        [-52.8, 95.1], [-41.2, 69], [-27.8, 55.7], [-12.2, 57.4], [-0.6, 72], [8.1, 98], [16.8, 121.2],
        [28.4, 136.9], [45.8, 147.3], [69, 144.4], [92.2, 132.8], [112.5, 112.5], [127, 80.6], [131.7, 48.7]
      ],
      startNear: [131.7, 13.9],
      scale: 0.78, half: 5.0, wall: 8.0, minR: 8, sep: 10,
      chicanes: 0, hill: 0, ramps: 0, pads: 0, rollers: 0, banks: [],
      hillPts: [[0, 0], [1, 0]],
    },
    skyTop: 0x3ea8f8, skyHor: 0xfef5a8, fog: 0xddefb0, fogNear: 350, fogFar: 2000,
    ground: 0x4db834, grass: 0x58c938, dirt: 0xd8b26e, road: 0x34373d, kerb1: 0xee2c2c, kerb2: 0xffffff,
    wall1: 0x389bf5, wall2: 0xf5f0dc, mount: 0x3cb535, sun: 0xfff6ad, sunDir: [-0.4, 0.75, 0.4],
    hemiSky: 0xfff4d6, hemiGround: 0x46882c, hemiI: 1.15, sunI: 1.25,
    deco: 'kart', treeCol: 0x38a830, treeCount: 220, treeNear: 16, toy: true,
    palette: [0xe52521, 0xf8d028, 0x1b75d0, 0x2bb830],
    oil: true, night: false, temp: 24, humidity: 0.25, wind: [2, 0.5], gripMul: 1, offroad: 0.58,
  },
  // Selva amazónica (Perú): figura de ocho con un cruce en puente sobre sí misma, curvas rápidas, dos eses, horquillas más anchas y un chaparrón local
  amazonas: {
    id: 'amazonas', name: 'Selva Amazónica, Perú', sub: 'Selva cerrada: horquillas, eses, cruce en puente y un chaparrón local', seed: 'amazonas-v3',
    style: {
      fixedNodes: [[-75,62],[-32,28],[0,0],[34,-30],[78,-56],[135,-72],[205,-76],[262,-74],[298,-64],[316,-40],[306,-14],[278,-8],[250,-22],[222,-20],[202,2],[222,24],[262,18],[296,24],[316,48],[300,76],[262,84],[232,70],[208,84],[212,114],[244,128],[262,152],[232,172],[192,158],[176,124],[142,104],[112,122],[82,108],[60,70],[28,34],[-4,-2],[-40,-36],[-84,-60],[-122,-84],[-162,-108],[-208,-104],[-226,-72],[-202,-52],[-168,-56],[-150,-30],[-176,-8],[-214,-2],[-232,26],[-208,52],[-174,42],[-148,58],[-142,90],[-112,92],[-96,68]],
      startNear: [170, -74], scale: 1, half: 4.4, widthMax: 6.2, wall: 9.5, minR: 6.5, sep: 20,
      cross: [0, 0, 60], bridgeH: 8.5, chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0,
      hillPts: [[0, 0], [0.08, 3], [0.18, 7], [0.28, 4], [0.36, 0], [0.56, 0], [0.63, 4], [0.7, 8], [0.76, 5], [0.82, 0], [0.94, 0], [1, 0]],
      runoff: { gravel: 4, open: [] }, rainZones: [[0.48, 0.72]], zones: [],
    },
    skyTop: 0x2d7ccc, skyHor: 0xd8ead2, fog: 0xa9cfb0, fogNear: 90, fogFar: 760,
    ground: 0x2c5a28, grass: 0x3b7a33, dirt: 0x6a5a3a, road: 0x2b2d31, kerb1: 0xd91e18, kerb2: 0xf4f4f4,
    wall1: 0xf4f4f4, wall2: 0xd91e18, mount: 0x2f6a3e, sun: 0xfff1c9, sunDir: [-0.42, 0.6, 0.45],
    hemiSky: 0xd3ecff, hemiGround: 0x2b4a26, hemiI: 1.0, sunI: 1.25, deco: 'jungle', treeCount: 40, treeCol: 0x1f6a2a, night: false, temp: 31, humidity: 0.85, wind: [2, 0.8], gripMul: 1, offroad: 0.62, wetGrip: 0.8, brakeForce: 24,
  },
  // Madring (Madrid): el plano oficial calcado y encogido para que sea técnico; meta junto a IFEMA, dos túneles bajo la M-11 y curva peraltada de Valdebebas
  madring: {
    id: 'madring', name: 'Madring, Madrid', sub: 'Curvas largas y duras entre IFEMA, los túneles bajo la M-11 y la curva peraltada de Valdebebas', seed: 'madring-2', barrierLogo: 'celonis', barrierLogoAccent: '#5cff4f',
    style: {
      fixedNodes: [[242,774],[231,772],[223,767],[216,759],[213,750],[213,739],[232,656],[252,573],[271,490],[290,407],[290,403],[289,399],[287,396],[284,394],[251,376],[247,373],[245,369],[245,364],[248,318],[251,308],[258,300],[268,295],[347,274],[426,252],[505,231],[584,209],[663,187],[680,186],[697,190],[711,199],[757,239],[802,279],[848,320],[860,327],[873,330],[887,328],[969,301],[1051,274],[1133,247],[1137,247],[1142,248],[1146,250],[1186,289],[1190,291],[1195,292],[1269,293],[1344,295],[1418,296],[1493,297],[1567,298],[1603,307],[1633,329],[1651,361],[1655,397],[1648,468],[1639,499],[1620,524],[1594,542],[1563,549],[1488,553],[1465,550],[1445,540],[1428,523],[1391,468],[1353,412],[1315,356],[1306,348],[1296,344],[1284,344],[1273,348],[1265,356],[1230,407],[1195,458],[1187,466],[1178,470],[1167,471],[1157,468],[1094,436],[1031,404],[968,372],[958,369],[947,369],[938,373],[930,380],[897,425],[864,470],[862,474],[862,478],[862,482],[865,486],[873,496],[876,500],[876,505],[875,510],[872,514],[868,516],[802,541],[736,566],[730,569],[726,575],[724,582],[717,633],[715,640],[710,646],[703,650],[696,651],[622,645],[548,640],[474,634],[466,635],[458,639],[452,645],[449,653],[449,661],[459,739],[458,749],[453,758],[445,764],[436,766],[371,769],[306,771]],
      startNear: [265,513], scale: 0.5, half: 4.2, wall: 6.4, minR: 5.5, sep: 14, chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], runoff: { gravel: 0, open: [] },
      tunnels: [[0.2253, 0.2527], [0.7243, 0.7517]], banks: [[0.411, 0.5411, 20]],
      hillPts: [[0, 2], [0.17, 2], [0.2253, 0], [0.2527, 0], [0.31, 2], [0.345, 2], [0.48, 4.6], [0.6, 3], [0.67, 2], [0.7243, 0], [0.7517, 0], [0.81, 2], [1, 2]], hillSmooth: 22, noAir: true,
    },
    skyTop: 0x2f83dd, skyHor: 0xdfeaf2, fog: 0xd3e2ee, fogNear: 320, fogFar: 2200,
    ground: 0x9c9a8c, grass: 0x71894a, dirt: 0x9a8560, road: 0x2a2c31, kerb1: 0xd91e18, kerb2: 0xf4f4f4,
    wall1: 0xf4f4f4, wall2: 0xc8102e, mount: 0x7f93a8, sun: 0xfff2d6, sunDir: [-0.4, 0.68, 0.42],
    hemiSky: 0xe6f0fb, hemiGround: 0x74705e, hemiI: 1.1, sunI: 1.35, deco: 'madrid', treeCol: 0x4c7a38, night: false, temp: 17, humidity: 0.3, wind: [3, 0.8], gripMul: 1, offroad: 0.6, slope: 1.3,
  },
  magarigawa: {
    id: 'magarigawa', name: 'Magarigawa Club, Japón', sub: 'Club privado entre montañas: 22 curvas, técnico, grandes desniveles y escapatorias azules', seed: 'magarigawa-1', privateClub: true, ownTerrain: true, runoffCol: 0x2f8d80,
    style: {
      fixedNodes: MG_NODES, startNear: MG_START, scale: 1, half: 3.9, widthMax: 5, wall: 7.2, minR: 5, sep: 10, chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [],
      runoff: { gravel: 2, open: [], key: 'paint' }, runoffEdge: MG_RUNOFF, hillPts: MG_HILLS, hillSmooth: 8, noAir: true,
    },
    skyTop: 0x4f9fe8, skyHor: 0xe6f1f6, fog: 0xdbe9ee, fogNear: 500, fogFar: 3000,
    ground: 0x3f7a35, grass: 0x2f8d80, dirt: 0x2f8d80, road: 0x46423f, kerb1: 0x16171a, kerb2: 0xf7f7f5,
    wall1: 0xdedcd3, wall2: 0xc42a2a, mount: 0x4f8050, sun: 0xfff6e2, sunDir: [-0.35, 0.78, 0.4],
    hemiSky: 0xeaf4ff, hemiGround: 0x7c8f62, hemiI: 1.25, sunI: 1.5, deco: 'madrid', treeCount: 1, treeCol: 0x3f7a35, night: false, temp: 22, humidity: 0.35, wind: [2, 0.6], gripMul: 1, offroad: 0.74, offroadGrip: 0.8, slope: 1.1,
  },
  // Riviera (Italia): prueba de estilo PS2. Paseo del lago, pueblo de piedra, cipreses, coliseo y casas de colores; luz de tarde
  italia: {
    id: 'italia', name: 'Riviera, Italia', sub: 'Paseo junto al lago, muros de piedra, cipreses y el coliseo. Menos de 1 km, con el sol poniéndose sobre el agua', seed: 'italia-1', privateClub: true, ownTerrain: true, ownEdge: true, noKerbs: true, ps2: true, dusk: true, exposure: 1.1,
    style: {
      fixedNodes: IT_NODES, startNear: IT_START, scale: 1, half: 4.2, wall: 6.4, minR: 6, sep: 12, chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [],
      runoff: { gravel: 0, open: [] }, hillPts: IT_HILLS, hillSmooth: 10, noAir: true, noKerb: true,
    },
    skyTop: 0x3b62ab, skyHor: 0xffb97c, fog: 0xe6ad84, fogNear: 110, fogFar: 1600,
    ground: 0x6f8a3c, grass: 0xb9b2a5, dirt: 0xb9b2a5, road: 0x6b665f, kerb1: 0xb9b2a5, kerb2: 0xb9b2a5,
    wall1: 0xd8cbb0, wall2: 0xb5532f, mount: 0x6d7f6a, sun: 0xff9340, sunDir: [-0.5, 0.17, -0.85],
    hemiSky: 0x93a5d6, hemiGround: 0xb77c52, hemiI: 1.32, sunI: 4.0, deco: 'madrid', treeCount: 1, treeCol: 0x3d5a2c, night: false, temp: 24, humidity: 0.45, wind: [2, 0.5], gripMul: 1, offroad: 0.6, slope: 1.1,
  },
  // circuitos importados: el escenario es su modelo y la física sigue la línea central sacada de la calzada
  misty: {
    id: 'misty', name: 'Misty Cliffs', sub: 'Camino de tierra por una isla: un puente, la subida al faro en espiral y un gran descenso', seed: 'misty-5', model: 'misty', envName: 'camino de tierra', fiction: true, edgePosts: true, noKerbs: true,
    style: { ...modelStyle('misty'), aiHalf: 0.6, aiLook: 0.7 },
    // mar a la altura del del modelo (1,22 m); el horizonte acaba en el mismo color que la niebla
    sea: { level: 1.22, water: 0x2d7f8c, deep: 0x1b5a70, foam: 0xbfe3df, skyTop: 0x4f86b8, skyMid: 0x9fc4d8, haze: 0xd5dfdc, cloud: 0xfbf6ec, mist: 0xe6ece9, glow: 0xffd9a0 },
    skyTop: 0x4f86b8, skyHor: 0xd5dfdc, fog: 0xd5dfdc, fogNear: 110, fogFar: 880, ground: 0x1f5f74, grass: 0x5d7f3a, dirt: 0xa57d4c, road: 0xb98c5a, kerb1: 0xb98c5a, kerb2: 0xb98c5a,
    wall1: 0x8a6439, wall2: 0xe8dcc0, mount: 0x4d6b3f, sun: 0xffe6bd, sunDir: [-0.55, 0.52, 0.5], hemiSky: 0xd8ecf5, hemiGround: 0x9a8a6c, hemiI: 1.55, sunI: 1.85, night: false, temp: 17, humidity: 0.6, wind: [2, 0.8], gripMul: 1, offroad: 0.8, offroadGrip: 0.85, surface: undefined,
  },
  castle: {
    id: 'castle', name: 'Circuito del Castillo', sub: 'Empedrado entre murallas: un túnel bajo el castillo, un puente sobre la pista y horquillas junto a la arena', seed: 'castle-1', model: 'castle', envName: 'empedrado', fiction: true, edgePosts: true, noKerbs: true,
    style: { ...modelStyle('castle'), aiLook: 0.8, aiHalf: 2.4 }, // bajo el puente el arco es más estrecho que la pista floor: { color: 0x4f6e34, y: -1 },
    skyTop: 0x4d8ad0, skyHor: 0xdbe6ee, fog: 0xd6e2ea, fogNear: 160, fogFar: 1100, ground: 0x4f6e34, grass: 0x5d7f3a, dirt: 0x8d7a5c, road: 0x7a746a, kerb1: 0x8d8478, kerb2: 0x8d8478,
    wall1: 0x8a6439, wall2: 0xe8dcc0, mount: 0x5a7048, sun: 0xfff0d6, sunDir: [-0.45, 0.62, 0.4], hemiSky: 0xdfeaf5, hemiGround: 0x8a7d62, hemiI: 1.5, sunI: 1.8, night: false, temp: 19, humidity: 0.5, wind: [2, 0.6], gripMul: 1, offroad: 0.8, offroadGrip: 0.85,
  },

  lider: {
    id: 'lider', name: 'Kartódromo Nóvaya Zariá', sub: 'Club de karting al aire libre: horquillas enlazadas, placas de hormigón y pianos altos', seed: 'lider-3', model: 'lider', noKerbs: true, kerbRough: true, // pianos altos: el kart bota y la cámara tiembla
    style: { ...modelStyle('lider'), aiLook: 0.6 }, floor: { color: 0x4f6b37, y: -1.6 },
    skyTop: 0x5b8fd0, skyHor: 0xdbe5ec, fog: 0xd9e2e8, fogNear: 260, fogFar: 1700, ground: 0x4f6b37, grass: 0x5b7a3d, dirt: 0x7a6a50, road: 0x4a4c50, kerb1: 0xd43a30, kerb2: 0xf4f4f4,
    wall1: 0x1f1f22, wall2: 0x2c5fc0, mount: 0x6a7f5a, sun: 0xfff1dc, sunDir: [-0.45, 0.62, 0.45], hemiSky: 0xe6eef8, hemiGround: 0x6d6a58, hemiI: 1.25, sunI: 1.9, night: false, temp: 18, humidity: 0.55, wind: [2, 0.6], gripMul: 1, offroad: 0.2, offroadGrip: 0.5, rollingDrag: 0.6, steerOffroad: 0.6, // la hierba frena mucho más que en Mario
  },
  lemans: {
    id: 'lemans', name: 'Le Mans Karting', sub: 'Circuito internacional en mojado: recta de boxes, enlazadas rápidas y horquillas cerradas', seed: 'lemans-1', model: 'lemans', noKerbs: true, kerbSoft: true, tyreColors: [0x232326, 0x2e3038], // como los neumáticos del circuito
    style: { ...modelStyle('lemans'), aiLook: 0.6 }, floor: { color: 0x4a6236, y: -1.6 },
    skyTop: 0x7d8fa6, skyHor: 0xc9d1d8, fog: 0xc3cbd2, fogNear: 220, fogFar: 1500, ground: 0x4a6236, grass: 0x56713c, dirt: 0x6e6450, road: 0x3f4145, kerb1: 0xd43a30, kerb2: 0xf4f4f4,
    wall1: 0xe8c21f, wall2: 0x1f1f22, mount: 0x67755e, sun: 0xeef2f7, sunDir: [-0.35, 0.7, 0.4], hemiSky: 0xdde5ee, hemiGround: 0x5d5c52, hemiI: 1.35, sunI: 1.35, night: false, temp: 14, humidity: 0.85, wind: [3, 0.6], gripMul: 1, offroad: 0.45, offroadGrip: 0.75, rollingDrag: 0.25, steerOffroad: 0.85, // hierba lenta, pero menos que en el kartódromo
  },
  // circuitos de fantasía con decorado propio y animado (fantasy.js)
  lumen: {
    id: 'lumen', fiction: true, name: 'Bahía Lumen', sub: 'Paseo marítimo al anochecer: sube al pueblo entre eses y horquillas, cruza un puente y baja al mar entre noria, faro y fuegos artificiales', seed: 'lumen-1', privateClub: true, ownTerrain: true, ownEdge: true, dusk: true, exposure: 1.1,
    style: {
      fixedNodes: LUMEN.nodes, startNear: LUMEN.start, scale: 1, half: 6, wall: 9.5, minR: 10, sep: 24, cross: LUMEN.cross, bridgeH: 7.5, bridgePlat: 16, bridgeRamp: 55,
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: LUMEN.hills, hillSmooth: 4, noAir: true,
    },
    skyTop: 0x2b3f7a, skyHor: 0xff9a6a, fog: 0xc98a78, fogNear: 160, fogFar: 1600,
    ground: 0x5f7d3b, grass: 0xc9bfae, dirt: 0xc9bfae, road: 0x74767e, kerb1: 0xd43a30, kerb2: 0xf4f4f4,
    wall1: 0xc9bba4, wall2: 0xf1ece2, mount: 0x56637a, sun: 0xffa060, sunDir: [-0.25, 0.14, -0.95],
    hemiSky: 0x9aa8e0, hemiGround: 0x8a6a58, hemiI: 1.7, sunI: 3.0, deco: 'madrid', treeCount: 1, treeCol: 0x3f7a35, night: false, temp: 21, humidity: 0.6, wind: [2, 0.6], gripMul: 1, offroad: 0.75, offroadGrip: 0.82,
  },
  pop: {
    id: 'pop', fiction: true, name: 'Valle Pop', sub: 'Colinas de colores: curvas encadenadas, subidas y bajadas sin parar, globos aerostáticos, molinos y una grada que no para de saltar', seed: 'pop-1', privateClub: true, ownTerrain: true, ownEdge: true, runoffCol: 0xe9d59c,
    style: {
      fixedNodes: POP.nodes, startNear: POP.start, scale: 1, half: 6.5, wall: 10, minR: 10, sep: 24, runoff: { gravel: 3.4, open: [] },
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: POP.hills, hillSmooth: 4, noAir: true,
    },
    skyTop: 0x3d8fe8, skyHor: 0xcdeeff, fog: 0xd2ebf8, fogNear: 320, fogFar: 2300,
    ground: 0x63b13d, grass: 0x63b13d, dirt: 0xe9d59c, road: 0x8b8c92, kerb1: 0xe94b4b, kerb2: 0xffffff,
    wall1: 0xe94b4b, wall2: 0xffcc33, mount: 0x7a9a6a, sun: 0xfff4dc, sunDir: [-0.4, 0.75, 0.45],
    hemiSky: 0xffffff, hemiGround: 0x7aa050, hemiI: 1.3, sunI: 1.7, deco: 'madrid', treeCount: 1, treeCol: 0x4fae3a, night: false, temp: 23, humidity: 0.4, wind: [2, 0.5], gripMul: 1, offroad: 0.45, offroadGrip: 0.7, rollingDrag: 0.25, steerOffroad: 0.8,
  },
  muralla: {
    id: 'muralla', fiction: true, name: 'Gran Muralla, China', sub: 'Karts sobre la muralla: horquillas apiladas, un puente y curvas pegadas a las almenas', seed: 'muralla-1', privateClub: true, ownTerrain: true, wallTop: true, noKerbs: true,
    style: {
      fixedNodes: MU_NODES, startNear: MU_START, scale: 1, half: 3.0, widthMax: 4.4, wall: 5.2, minR: 5.5, sep: 10.5, extraSmooth: 3, noKerb: true, baseY: 34,
      cross: MU_CROSS, bridgeH: 0.1, bridgePlat: 8, bridgeRamp: 20, bridgeSpan: 9,
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: MU_HILLS, hillSmooth: 5, noAir: true,
    },
    skyTop: 0x6ea8dc, skyHor: 0xeef2ee, fog: 0xdfe8e6, fogNear: 260, fogFar: 2300,
    ground: 0xc9bca6, grass: 0xc4b294, dirt: 0xb9a78a, road: 0xe4d6bd, kerb1: 0xb9a78a, kerb2: 0xb9a78a,
    wall1: 0x8f8676, wall2: 0x6f6658, mount: 0x5f8a66, sun: 0xfff3dc, sunDir: [-0.4, 0.72, 0.42],
    hemiSky: 0xf2f2f0, hemiGround: 0xb8a88e, hemiI: 1.15, sunI: 1.35, deco: 'madrid', treeCount: 1, treeCol: 0x3f7a35, night: false, temp: 18, humidity: 0.4, wind: [3, 0.9], gripMul: 1, offroad: 0.96, offroadGrip: 0.96, rollingDrag: 0.08, steerOffroad: 1, slope: 0.9,
  },
  rally: {
    id: 'rally', name: 'Rally Safari, Kenia', sub: 'Tierra roja muy deslizante: peraltes, badenes, un salto sobre el vado y horquillas apiladas. Solo el Porsche Rally lo domina', seed: 'rally-1', noKerbs: true, rally: true,
    style: {
      fixedNodes: RA_NODES, startNear: RA_START, scale: 0.26, half: 5.2, wall: 8.4, minR: 7, sep: 16,
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, hillPts: RA_HILLS, hillSmooth: 6,
      rampList: [{ u: 0.3016, len: 16, h: 2.4 }],
      zones: [[0.47, 0.5, 'sand'], [0.9, 0.935, 'gravel']],
      banks: [[0.108, 0.138, 12], [0.198, 0.24, 14], [0.6, 0.628, 10], [0.698, 0.719, 10]],
      rollerList: [{ s0: 70, n: 6, wl: 14, amp: 0.34 }, { s0: 800, n: 6, wl: 14, amp: 0.34 }, { s0: 1330, n: 5, wl: 13, amp: 0.32 }, { s0: 1648, n: 5, wl: 13, amp: 0.32 }, { s0: 1000, n: 0, wl: 1, amp: 0 }].filter((r) => r.n), fords: RA_FORDS,
    },
    skyTop: 0x2f7fd0, skyHor: 0xf7d9a8, fog: 0xe8c79a, fogNear: 240, fogFar: 1700,
    ground: 0xa07a44, grass: 0xb59a55, dirt: 0x8a5a32, road: 0xeeb27a, kerb1: 0xc9a05a, kerb2: 0xd9b56e,
    wall1: 0xdcb35a, wall2: 0xc99a3f, mount: 0xb98c5e, sun: 0xffe0b0, sunDir: [-0.5, 0.55, 0.4],
    hemiSky: 0xcfe3ff, hemiGround: 0x7a5a38, hemiI: 1.05, sunI: 1.45, deco: 'savanna', treeCount: 1, treeCol: 0x7a8a3a, night: false, temp: 33, humidity: 0.15, wind: [5, 2.0],
    gripMul: 0.62, traction: 0.82, offroad: 0.74, surface: 'dirt', offroadGrip: 0.55, brakeGrip: 0.72, rollingDrag: 0.7, steerOffroad: 0.7, dust: 0xd4a36a, brakeForce: 17, slope: 1.2,
  },
  // Palomring: circuito con forma de paloma sobre las nubes; cruce bajo puente, salto altísimo, público de palomas y solo publicidad de PalomApp
  palomring: {
    id: 'palomring', name: 'Palomring, Cielo', sub: 'Un circuito con forma de paloma sobre las nubes: curvas técnicas, cruce en túnel bajo el puente y un salto altísimo', seed: 'palomring-1', sky: true, logo: 'palomapp',
    style: {
      fixedNodes: PR_NODES, startNear: PR_START, scale: 0.78, half: 5.2, wall: 8.6, minR: 6, sep: 18,
      cross: PR_CROSS, bridgeH: 11.5, bridgePlat: 12, bridgeRamp: 52, bridgeSpan: 22,
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, hillPts: PR_HILLS, hillSmooth: 6,
      rampList: [{ u: PR_RAMP, len: 20, h: 5 }], tunnels: [PR_TUNNEL],
      banks: [[0.2, 0.26, 8], [0.56, 0.6, 7]],
    },
    skyTop: 0x2a74d6, skyHor: 0xeaf5ff, fog: 0xd8e9fb, fogNear: 160, fogFar: 1300,
    ground: 0xf4f8ff, grass: 0xeaf1fb, dirt: 0xdde7f4, road: 0x434b5a, kerb1: 0xffffff, kerb2: 0x5fb0ff,
    wall1: 0xffffff, wall2: 0x5fb0ff, mount: 0xe6f0fc, sun: 0xfff6dc, sunDir: [-0.4, 0.7, 0.3],
    hemiSky: 0xe0f0ff, hemiGround: 0xaec6e6, hemiI: 1.2, sunI: 1.4, deco: 'sky', treeCount: 1, treeCol: 0xffffff, night: false, temp: 4, humidity: 0.5, wind: [6, 1.5], gripMul: 1, offroad: 0.6, brakeForce: 24, slope: 1.2,
  },
  // Fórmula 0 (kartódromo): pista estrecha y técnica, horquillas y eses, muros de neumáticos
  karting: {
    id: 'karting', name: 'Fórmula 0', sub: 'Muy revirado: recta diagonal, eses y horquillas entre muros de neumáticos', tireWalls: true, logo: 'formula0', surround: 'f0', kerbH: 2.3, seed: 'karting-v2',
    style: {
      fixedNodes: [[25.0,46.5],[15.0,52.2],[12.5,64.1],[27.5,71.2],[43.8,64.1],[55.0,76.0],[72.5,83.1],[90.0,90.2],[105.0,92.6],[105.0,109.2],[92.5,121.1],[72.5,122.5],[47.5,117.8],[27.5,113.0],[25.0,125.9],[40.0,135.4],[65.0,133.9],[82.5,142.5],[97.5,144.9],[107.5,137.8],[110.0,121.1],[120.0,114.0],[130.0,125.9],[138.8,142.5],[140.0,159.1],[150.0,166.2],[172.5,163.9],[190.0,162.4],[210.0,163.9],[222.5,152.0],[221.2,133.0],[207.5,124.4],[192.5,142.5],[176.2,151.0],[163.8,152.9],[158.0,140.6],[165.0,128.2],[173.8,119.7],[171.2,105.4],[160.0,97.4],[150.0,103.5],[142.5,91.2],[115.0,76.0],[75.0,56.0],[35.0,37.0]],
      startNear: [58, 120], scale: 1, half: 3.4, wall: 7.0, minR: 4.5, sep: 10.5, extraSmooth: 3, wallMode: 'all',
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: [[0, 0], [1, 0]], runoff: { gravel: 0, open: [] },
    },
    skyTop: 0x4f93d6, skyHor: 0xe9eef2, fog: 0xd7dce0, fogNear: 220, fogFar: 1300,
    ground: 0x97938a, grass: 0x85827a, dirt: 0x8c806c, road: 0x2e3035, kerb1: 0xd91e18, kerb2: 0xf4f4f4,
    wall1: 0x17181b, wall2: 0xd91e18, mount: 0x56734a, sun: 0xfff3d6, sunDir: [-0.45, 0.62, 0.4],
    hemiSky: 0xe3efff, hemiGround: 0x75716a, hemiI: 1.0, sunI: 1.25, deco: 'industrial', industrial: true, treeCol: 0x77746d, treeCount: 0, night: false, temp: 23, humidity: 0.3, wind: [2, 0.5], gripMul: 1, offroad: 0.6,
  },
  asupark: {
    id: 'asupark', name: 'Asupark', sub: 'Karting Asupark: un laberinto de eses, horquillas y rectas cortas', tireWalls: true, logo: 'asupark', surround: 'asu', kerbH: 2.3, seed: 'asupark-v1',
    style: {
      fixedNodes: [[19.2,111.6],[34.1,105.4],[55.8,107.3],[80.6,108.8],[108.5,109.4],[136.4,107.3],[151.9,98.6],[142.6,85.6],[120.9,90.5],[93.0,86.8],[69.8,81.8],[46.5,93.6],[32.5,90.5],[34.7,80.0],[46.5,70.7],[59.5,63.5],[60.5,49.6],[49.6,40.3],[41.9,27.9],[51.1,18.6],[68.8,22.3],[78.1,32.5],[81.2,46.5],[88.3,59.5],[100.8,64.2],[114.7,60.5],[119.3,46.5],[128.7,33.5],[145.7,31.0],[165.8,34.1],[176.7,46.5],[181.7,67.0],[189.7,81.8],[207.1,80.0],[198.4,66.7],[203.1,54.6],[219.5,52.1],[231.9,60.5],[232.5,76.9],[218.6,91.1],[198.4,99.2],[177.3,100.4],[163.7,107.3],[157.5,118.4],[139.5,123.4],[93.0,125.2],[46.5,126.5],[29.4,122.5]],
      startNear: [93.0, 125.2], scale: 1, half: 3.4, wall: 7.0, minR: 4.5, sep: 10.5, extraSmooth: 3, wallMode: 'curves',
      chicanes: 0, ramps: 0, pads: 0, rollers: 0, hill: 0, zones: [], hillPts: [[0, 0], [1, 0]], runoff: { gravel: 0, open: [] },
    },
    skyTop: 0x4f93d6, skyHor: 0xe9eef2, fog: 0xd7dce0, fogNear: 220, fogFar: 1300,
    ground: 0x97938a, grass: 0x85827a, dirt: 0x8c806c, road: 0x2e3035, kerb1: 0x1a3778, kerb2: 0xf4f4f4,
    wall1: 0x17181b, wall2: 0x1a3778, mount: 0x56734a, sun: 0xfff3d6, sunDir: [-0.45, 0.62, 0.4],
    hemiSky: 0xe3efff, hemiGround: 0x75716a, hemiI: 1.0, sunI: 1.25, deco: 'industrial', industrial: true, treeCol: 0x77746d, treeCount: 0, night: false, temp: 23, humidity: 0.3, wind: [2, 0.5], gripMul: 1, offroad: 0.6,
  },
  ...KART_TESTS,
  ...KART_REAL,
};
// clima y luz de la ambientación de los circuitos de karts nuevos (kartvenue-data.js)
for (const [id, v] of Object.entries(VENUES)) if (THEMES[id]) { Object.assign(THEMES[id], v.look); const st = THEMES[id].style; if (st.rampList && st.rampList.length) THEMES[id].style = { ...st, jumpRamps: true, airG: 0.38 }; }
// relieve de los circuitos de prueba: el trazado sigue un terreno ondulado, con desniveles de 15 a 19 m (kartvenue-relief.js)
for (const [id, pts] of Object.entries(RELIEF)) if (THEMES[id]) THEMES[id].style = { ...THEMES[id].style, hillPts: pts, hillSmooth: 3 };
const ALL_THEME_LIST = ['genk', 'fagnes', 'mika-salo', 'puerto', 'mesa', 'olas', 'canon', 'huerta', 'molino', 'bosque', 'faro', 'cala', 'isla', 'lemans', 'lider', 'misty', 'castle', 'lumen', 'pop', 'pruebas', 'monaco', 'spa', 'valle', 'desierto', 'neon', 'nieve', 'prisma', 'amazonas', 'karting', 'asupark', 'madring', 'magarigawa', 'muralla', 'rally', 'palomring', 'italia'];
// solo circuitos visibles (ver src/visible.js)
export const THEME_LIST = ALL_THEME_LIST.filter(isVisibleTrack);
const DAILY_THEMES = ['valle', 'desierto', 'neon', 'nieve'];

export function dailyInfo(d = new Date()) {
  const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const h = hashStr('daily-' + key);
  const th = THEMES[DAILY_THEMES[h % DAILY_THEMES.length]];
  const variant = (h >>> 3) % 3;
  const kinds = { valle: ['dirt', 'grass', 'gravel'], desierto: ['sand', 'asphalt', 'gravel'], neon: ['ice', 'wet', 'dry'], nieve: ['ice', 'asphalt', 'snow'] }[th.id];
  const style = { nodes: 10 + ((h >>> 5) % 5), wobble: 0.3 + (variant - 1) * 0.05, pinch: 0.45, angJit: 0.6, length: 1250 + ((h >>> 9) % 5) * 90, hill: 4, chicanes: 2, ramps: 2, pads: 4, rollers: 1, minR: 13, sep: 36, half: 5, wall: 7.8, autoZones: kinds };
  return { key, theme: th, seed: 'daily-' + key, style, name: 'Pista del día', sub: th.name + ', ' + key };
}
