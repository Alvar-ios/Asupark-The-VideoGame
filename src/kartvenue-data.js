// Ambientación de los circuitos de karts nuevos (reales y de prueba): solo aspecto. Cada uno tiene su clima y su luz (look) y su
// entorno (scene): relieve, vegetación, agua y piezas propias del lugar. Lo que se construye está en kartvenue.js.
// Los trazados y la física no se tocan.
const L = (skyTop, skyHor, fog, fogNear, fogFar, sun, sunDir, hemiSky, hemiGround, hemiI, sunI, grass, extra = {}) => ({ skyTop, skyHor, fog, fogNear, fogFar, sun, sunDir, hemiSky, hemiGround, hemiI, sunI, grass, ownTerrain: true, deco: 'madrid', treeCount: 1, ...extra });

export const VENUES = {
  // puerto pesquero al atardecer: muelle, almacenes, contenedores y grúas
  puerto: { look: L(0x4a7fc0, 0xffd9a8, 0xe8d2b8, 160, 1300, 0xffd29a, [-0.6, 0.35, -0.7], 0xcfe0f5, 0x8a7458, 1.3, 2.6, 0x7fa05a),
    scene: { relief: 'coast', sea: 0.6, hills: 8, cols: [0x6f9a4e, 0x5d8a42, 0xcdb88e, 0x8a8478], trees: [['broad', 160], ['cypress', 60]], features: ['port'], barrier: [0xd8402e, 0xf4f4f4], mount: [0x5a6f5a, 0x8a8a7a, 0xe8e4dc] } },
  // meseta del desierto a mediodía: mesas de roca roja, cactus y polvo
  mesa: { look: L(0x3f7fd0, 0xf3dcc0, 0xf0d2b0, 220, 1600, 0xfff0d0, [-0.3, 0.85, 0.3], 0xffffff, 0xb07850, 1.3, 2.4, 0xb9a061),
    scene: { relief: 'mesas', hills: 4, cols: [0xc9945e, 0xb67c4a, 0xe0c08c, 0xa0583a], trees: [['cactus', 220], ['scrub', 260]], features: ['mesas', 'water-tower'], barrier: [0xe0a020, 0x303030], mount: [0xa0583a, 0xc47a4a, 0xe8c9a0] } },
  // playa al atardecer: dunas, sombrillas, chiringuito y palmeras
  olas: { look: L(0x3a5fa8, 0xffb070, 0xf0c098, 170, 1300, 0xffb060, [0.7, 0.22, -0.6], 0xd8d8f0, 0x9a7a58, 1.35, 2.8, 0x8fae5c, { dusk: true }),
    scene: { relief: 'coast', sea: 0.5, hills: 3, cols: [0x8fae5c, 0x7a9a4c, 0xe6cf9a, 0xb8a07a], trees: [['palm', 140], ['scrub', 120]], features: ['beach'], barrier: [0x1f6fd0, 0xf4f4f4], mount: [0x6a5a7a, 0xb07a6a, 0xf0d8c8] } },
  // cañón de roca azulada por la mañana
  canon: { look: L(0x3a6fb8, 0xd8e6f2, 0xc8d6e4, 150, 1200, 0xffe2b8, [-0.7, 0.32, 0.4], 0xc8dcf5, 0x6a6a7a, 1.35, 2.4, 0x8a9a6a),
    scene: { relief: 'canyon', hills: 3, cols: [0x8f9a72, 0x7a8660, 0xc2b89a, 0x9aa6b8], trees: [['pine', 120], ['scrub', 200]], features: ['canyon', 'river'], barrier: [0x2f6fd0, 0xf4f4f4], mount: [0x4a5c78, 0x6a7a92, 0xdde4ee] } },
  // huerta y viñedos en una mañana de primavera
  huerta: { look: L(0x5c95d8, 0xeaf2f8, 0xe4ece6, 160, 1300, 0xfff4e0, [-0.5, 0.55, 0.5], 0xf0f6ff, 0x7a7a58, 1.4, 2.3, 0x86b05a),
    scene: { relief: 'rolling', hills: 10, cols: [0x86b05a, 0x6f9a48, 0xc8a878, 0x8a7a62], trees: [['cypress', 90], ['broad', 140]], features: ['vineyard', 'farm', 'fields'], barrier: [0xd8402e, 0xf4f4f4], mount: [0x5a7a5a, 0x8a9a8a, 0xeeeeee] } },
  // campiña con aerogeneradores y un molino antiguo, día de viento
  molino: { look: L(0x6d8fb4, 0xdfe6ec, 0xd6dee4, 150, 1250, 0xfff6ea, [-0.3, 0.7, 0.4], 0xe8eef4, 0x6f7a5a, 1.5, 1.9, 0x79a453),
    scene: { relief: 'rolling', hills: 14, cols: [0x79a453, 0x5f8c40, 0xc7b27a, 0x7f7a68], trees: [['broad', 160], ['poplar', 70]], features: ['turbines', 'windmill', 'fields'], barrier: [0x2f9a3f, 0xf4f4f4], mount: [0x5f7a62, 0x8a9a8f, 0xeeeeee] } },
  // bosque cerrado con niebla
  bosque: { look: L(0x6f7d88, 0xc2cbd0, 0xaeb8bc, 70, 620, 0xe8ecf0, [-0.2, 0.8, 0.3], 0xd0d8de, 0x4a5040, 1.55, 1.25, 0x4f7a3c),
    scene: { relief: 'rolling', hills: 12, cols: [0x4f7a3c, 0x3f6630, 0x6f6450, 0x5f625a], trees: [['pine', 900], ['broad', 300]], denseForest: true, features: ['cabins'], barrier: [0xe0a020, 0x202020], mount: [0x2f3f36, 0x4a5a50, 0xcfd6d8] } },
  // costa fría en invierno: faro en el acantilado, nieve en el campo
  faro: { look: L(0x7d93ad, 0xdde4ea, 0xd2dae2, 130, 1000, 0xf4f0ea, [-0.4, 0.35, -0.6], 0xe8f0f8, 0x8a8f96, 1.55, 1.6, 0x9db08a),
    scene: { relief: 'coast', sea: 0.55, cliffs: true, hills: 10, snow: true, cols: [0x9db08a, 0x86987a, 0xb8b0a0, 0x6f7276], trees: [['pine', 260]], features: ['lighthouse'], barrier: [0xd8402e, 0xf4f4f4], mount: [0x5a6470, 0x8a96a2, 0xf4f6f8] } },
  // cala mediterránea: acantilados, agua turquesa y pueblo blanco
  cala: { look: L(0x2f7fd8, 0xd6ecfa, 0xd0e6f4, 220, 1600, 0xfff6e2, [-0.4, 0.7, -0.4], 0xffffff, 0x9a8a70, 1.4, 2.4, 0x93a868),
    scene: { relief: 'coast', sea: 0.45, cliffs: true, hills: 18, cols: [0x93a868, 0x7a9050, 0xe2d2a8, 0xb0a088], trees: [['umbrella', 140], ['cypress', 40], ['scrub', 160]], features: ['whitevillage', 'boats'], barrier: [0x1f6fd0, 0xf4f4f4], mount: [0x6f7a62, 0x9a9a88, 0xf0f0ea] } },
  // isla tropical: laguna turquesa, palmeras y cabañas
  isla: { look: L(0x1f8fe8, 0xc8f0ff, 0xc6eaf6, 230, 1600, 0xfffbe8, [0.3, 0.8, -0.3], 0xffffff, 0x9aa078, 1.4, 2.5, 0x7cb24e),
    scene: { relief: 'island', hills: 6, cols: [0x7cb24e, 0x5f9a3c, 0xf0e0b0, 0x8a8070], trees: [['palm', 260], ['broad', 80]], features: ['huts', 'boats'], barrier: [0xff8a1f, 0xf4f4f4], mount: [0x2f6a3a, 0x4f8a4a, 0xdde8e0] } },
  // Mariembourg (Ardenas): campos, setos, bosque y cielo gris
  fagnes: { look: L(0x7f8fa0, 0xd0d6dc, 0xc4ccd2, 130, 1050, 0xf0eee8, [-0.3, 0.6, 0.5], 0xe0e6ec, 0x5f6a50, 1.55, 1.5, 0x6e9a4c),
    scene: { relief: 'rolling', hills: 12, cols: [0x6e9a4c, 0x5a8640, 0xb8a070, 0x6f6a60], trees: [['broad', 300], ['pine', 200]], features: ['fields', 'farm', 'church'], barrier: [0xd8402e, 0xf4f4f4], mount: [0x4a5f48, 0x6f7f70, 0xe4e8ea] } },
  // Genk: verano; el bosque y el paddock son los del boceto
  genk: { look: L(0x5a95d6, 0xe8f0f6, 0xdce6ee, 180, 1400, 0xfff2dc, [-0.4, 0.65, 0.35], 0xf6f9ff, 0x7a7058, 1.4, 2.3, 0x7fae55),
    scene: { sketch: true, relief: 'rolling', hills: 6, cols: [0x7fae55, 0x6a9a46, 0xc2aa7a, 0x7a7466], trees: [['pine', 220], ['broad', 160]], features: [], barrier: [0xd8402e, 0xf4f4f4], mount: [0x4f6a50, 0x7a8a7a, 0xeeeeee] } },
  // Alahärmä (Finlandia): sol bajo del norte, abedules y lagos; el resto, el del boceto
  'mika-salo': { look: L(0x4f7fb8, 0xf4e2c8, 0xe2d8c8, 150, 1200, 0xffd9a8, [-0.75, 0.27, 0.3], 0xdfe8f2, 0x5a6048, 1.4, 2.4, 0x7aa055),
    scene: { sketch: true, relief: 'rolling', hills: 5, cols: [0x7aa055, 0x648a44, 0xb8a878, 0x6f7068], trees: [['birch', 260], ['pine', 260]], features: ['lake'], barrier: [0x1f5fc0, 0xf4f4f4], mount: [0x3f5a48, 0x5f7a6a, 0xe8ecee] } },
};
