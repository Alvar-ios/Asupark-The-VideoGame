// Ambientación de los circuitos de karts nuevos (reales y de prueba): solo aspecto. Cada uno tiene su clima y su luz (look) y su
// entorno (scene): relieve, vegetación, agua y piezas propias del lugar. Lo que se construye está en kartvenue.js.
// Los trazados y la física no se tocan.
const L = (skyTop, skyHor, fog, fogNear, fogFar, sun, sunDir, hemiSky, hemiGround, hemiI, sunI, grass, extra = {}) => ({ skyTop, skyHor, fog, fogNear, fogFar, sun, sunDir, hemiSky, hemiGround, hemiI, sunI, grass, ownTerrain: true, deco: 'madrid', treeCount: 1, ...extra });

export const VENUES = {
  // ---- los diez de prueba: cambios drásticos de luz, color, asfalto y clima (el trazado es el mismo; el relieve, de kartvenue-relief.js) ----
  // Puerto Viejo: noche de neón en el puerto, asfalto mojado que refleja, focos naranjas y grúas con balizas rojas
  puerto: { look: L(0x05070f, 0x1a1030, 0x140c26, 50, 640, 0x9fb4ff, [0.3, 0.6, -0.5], 0x5a4a9a, 0x101018, 1.0, 0.55, 0x1d2a32,
      { night: true, road: 0x23263a, kerb1: 0xff2fb9, kerb2: 0x19e3ff, asphalt: { lum: 46, amp: 26, speck: 0.14, cool: 16 }, roadFinish: { rough: 0.22, metal: 0.25, env: 1.0 } }),
    scene: { relief: 'coast', sea: 0.6, hills: 8, cols: [0x1f2c2a, 0x18241f, 0x3a3640, 0x2a2a34], trees: [['broad', 120], ['cypress', 50]], tints: { broad: [0x1a3a2a, 0x22402c], cypress: [0x14281e] }, features: ['port'], barrier: [0xff2fb9, 0x19e3ff], mount: [0x0c1020, 0x1a1f38, 0x3a4060], water: [0x1a2a5a, 0x050a1a], lights: 0xff9a3a, neon: true } },
  // Mesa Roja: tormenta de polvo al atardecer, cielo rojo, asfalto rojo y remolinos de arena
  mesa: { look: L(0x5a1a14, 0xff6a2a, 0xd0582a, 40, 520, 0xff7a3a, [0.6, 0.16, 0.3], 0xff9a6a, 0x5a1a10, 1.15, 2.8, 0xa8502a,
      { dusk: true, road: 0x7a2a22, kerb1: 0xffd23a, kerb2: 0x1a1a1a, asphalt: { lum: 108, amp: 34, speck: 0.1, warm: 34 }, roadFinish: { rough: 0.92, metal: 0, env: 0.1 } }),
    scene: { relief: 'mesas', hills: 4, cols: [0xb2502a, 0x9a3e22, 0xd87a3a, 0x7a2a1a], trees: [['cactus', 200], ['scrub', 240]], tints: { scrub: [0x8a5a2a, 0x6a4a22] }, features: ['mesas', 'water-tower'], barrier: [0xffd23a, 0x1a1a1a], mount: [0x5a1a14, 0x8a2a1a, 0xff9a5a], dust: 0xd8703a } },
  // Olas Doradas: hora azul con cielo rosa y violeta, pista de hormigón claro, farolas encendidas en la playa
  olas: { look: L(0x24184a, 0xff7ab8, 0xc87aa8, 110, 1000, 0xff8ad0, [0.7, 0.08, -0.6], 0xc8a0e0, 0x3a2a4a, 1.35, 1.6, 0x5a8a7a,
      { dusk: true, road: 0xb8b0a8, kerb1: 0x2ad8d0, kerb2: 0xffffff, asphalt: { lum: 176, amp: 22, speck: 0.06, warm: 6 }, roadFinish: { rough: 0.6, metal: 0.02, env: 0.6 } }),
    scene: { relief: 'coast', sea: 0.5, hills: 3, cols: [0x5a8a7a, 0x4a7a6a, 0xe8c8c8, 0x8a7a9a], trees: [['palm', 140], ['scrub', 100]], tints: { palm: [0x2a6a5a, 0x346a62] }, features: ['beach'], barrier: [0x2ad8d0, 0xffffff], mount: [0x3a2a5a, 0x8a4a8a, 0xffb8d8], water: [0xb07ab8, 0x2a1a5a], lights: 0xffb8e8 } },
  // Cañón Azul: invierno, todo nevado, nieve cayendo y asfalto frío con brillo de hielo
  canon: { look: L(0x9aa8b8, 0xe8eef4, 0xdfe6ec, 60, 560, 0xeef4ff, [-0.3, 0.5, 0.4], 0xffffff, 0xb8c4d0, 1.9, 1.2, 0xe8eef2,
      { road: 0x5a6878, kerb1: 0x1f5fd0, kerb2: 0xffffff, asphalt: { lum: 96, amp: 30, speck: 0.16, cool: 22 }, roadFinish: { rough: 0.32, metal: 0.12, env: 0.9 } }),
    scene: { relief: 'canyon', hills: 3, snowAll: true, cols: [0xeef2f6, 0xdfe6ee, 0xc8d2dc, 0x7a8698], trees: [['pine', 160]], tints: { pine: [0xc8d4cc, 0xb4c4bc, 0xd8e0dc] }, features: ['canyon'], barrier: [0x1f5fd0, 0xffffff], mount: [0x7a8698, 0xb8c4d0, 0xffffff], snowfall: true } },
  // Huerta Clara: otoño dorado, árboles naranjas y rojos, hojas cayendo, asfalto pardo
  huerta: { look: L(0x6a8ac8, 0xffd8a0, 0xe8c898, 110, 1000, 0xffb060, [-0.7, 0.25, 0.4], 0xffe0b0, 0x7a4a2a, 1.4, 2.6, 0xc8a040,
      { road: 0x4a3a32, kerb1: 0xff8a1f, kerb2: 0xffffff, asphalt: { lum: 92, amp: 30, speck: 0.12, warm: 22 }, roadFinish: { rough: 0.82, metal: 0.01, env: 0.2 } }),
    scene: { relief: 'rolling', hills: 10, cols: [0xc8a040, 0xa88a34, 0x8a5a2a, 0x7a5a3a], trees: [['broad', 220], ['cypress', 60]], tints: { broad: [0xe0701a, 0xc83a1a, 0xf0b020, 0xa8501a, 0xd89a2a] }, features: ['vineyard', 'farm', 'fields'], crops: [0xd8a840, 0xc8782a, 0x8a5a2a, 0xe0c060, 0xa86a2a], barrier: [0xff8a1f, 0xffffff], mount: [0x8a5a3a, 0xc88a4a, 0xffe8c8], leaves: [0xe0701a, 0xc83a1a, 0xf0b020] } },
  // Molino Verde: tormenta, lluvia, relámpagos y asfalto mojado
  molino: { look: L(0x262c34, 0x5a6470, 0x4a545e, 35, 380, 0xb8c4d0, [0.2, 0.8, 0.2], 0x8a96a2, 0x2a3028, 1.35, 0.6, 0x34522a,
      { road: 0x1c2026, kerb1: 0x2f9a3f, kerb2: 0xd8dcdc, asphalt: { lum: 40, amp: 22, speck: 0.12, cool: 8 }, roadFinish: { rough: 0.14, metal: 0.3, env: 1.1 } }),
    scene: { relief: 'rolling', hills: 14, cols: [0x3a5a2a, 0x2a4a22, 0x4a4a3a, 0x3a3a3a], trees: [['broad', 160], ['poplar', 70]], tints: { broad: [0x22401c, 0x2a4a22], poplar: [0x2a4a1e] }, features: ['turbines', 'windmill', 'fields'], crops: [0x4a5a2a, 0x3a4a22, 0x3a3226, 0x5a5a30, 0x2a3a20], barrier: [0x2f9a3f, 0xd8dcdc], mount: [0x1f262a, 0x343e44, 0x8a949c], rain: true, lightning: true, windy: 2.6 } },
  // Bosque Negro: noche de luna, niebla azul, luciérnagas y farolillos junto a la valla
  bosque: { look: L(0x081220, 0x1f3a4a, 0x132530, 30, 340, 0x9ab8ff, [-0.4, 0.6, 0.3], 0x3a5a8a, 0x0a140a, 1.05, 0.7, 0x1f3a24,
      { night: true, noNeonEdge: true, road: 0x2a3038, kerb1: 0x6aff9a, kerb2: 0x1a1a1a, asphalt: { lum: 58, amp: 28, speck: 0.14, cool: 10 }, roadFinish: { rough: 0.55, metal: 0.05, env: 0.6 } }),
    scene: { relief: 'rolling', hills: 12, cols: [0x1f3a24, 0x16301c, 0x2a2a22, 0x2a3030], trees: [['pine', 900], ['broad', 300]], tints: { pine: [0x0f2a1c, 0x14301e, 0x0c2418], broad: [0x183a20, 0x1f4224] }, denseForest: true, features: ['cabins'], barrier: [0x6aff9a, 0x1a1a1a], mount: [0x0a1420, 0x14243a, 0x3a4a6a], lights: 0xffc070, fireflies: true } },
  // Faro: noche ártica con aurora boreal, todo nevado y asfalto helado
  faro: { look: L(0x030716, 0x0f2a3a, 0x0a1a24, 80, 860, 0xa8c8ff, [-0.3, 0.5, -0.6], 0x4a7aa8, 0x1a2028, 1.15, 0.8, 0xdfe8f0,
      { night: true, noNeonEdge: true, road: 0x3a4250, kerb1: 0x19e3a0, kerb2: 0xffffff, asphalt: { lum: 84, amp: 26, speck: 0.14, cool: 24 }, roadFinish: { rough: 0.26, metal: 0.18, env: 1.0 } }),
    scene: { relief: 'coast', sea: 0.55, cliffs: true, hills: 10, snowAll: true, cols: [0xdfe8f0, 0xc8d4e0, 0xb0bcc8, 0x4a5260], trees: [['pine', 260]], tints: { pine: [0x3a5a52, 0x34524c, 0x5a7a72] }, features: ['lighthouse'], barrier: [0x19e3a0, 0xffffff], mount: [0x1a2434, 0x3a4a64, 0xe8f0ff], water: [0x1a3a4a, 0x020814], lights: 0xbfe8ff, aurora: true, snowfall: true } },
  // Cala: primavera de cerezos en flor, pétalos rosas cayendo y asfalto rojo teja
  cala: { look: L(0x7ab8f0, 0xffe0ee, 0xffd8e8, 150, 1200, 0xfff0f4, [-0.4, 0.7, -0.4], 0xffe8f4, 0x9a7a8a, 1.5, 2.0, 0x9ad07a,
      { road: 0x8a3a2a, kerb1: 0xffffff, kerb2: 0xff7ab0, asphalt: { lum: 112, amp: 28, speck: 0.08, warm: 40 }, roadFinish: { rough: 0.8, metal: 0.01, env: 0.25 } }),
    scene: { relief: 'coast', sea: 0.45, cliffs: true, hills: 18, cols: [0x9ad07a, 0x86c068, 0xf0e0c8, 0xc0a8a8], trees: [['broad', 220], ['umbrella', 60]], tints: { broad: [0xffb0d0, 0xff8ac0, 0xffd0e4, 0xffffff], umbrella: [0x4a8a4a] }, features: ['whitevillage', 'boats'], barrier: [0xff7ab0, 0xffffff], mount: [0x8a9ac8, 0xc8c8e8, 0xffffff], water: [0x4ae0d8, 0x1a7ab8], petals: [0xffb0d0, 0xffffff, 0xff8ac0] } },
  // Isla: volcán en erupción, arena negra, cielo de ceniza y asfalto negro
  isla: { look: L(0x2a1e22, 0xd8703a, 0x7a4234, 70, 820, 0xff8a4a, [0.3, 0.4, -0.6], 0xd88a6a, 0x2a1a18, 1.2, 1.9, 0x3a4a2a,
      { dusk: true, road: 0x141418, kerb1: 0xff4a1a, kerb2: 0x1a1a1a, asphalt: { lum: 36, amp: 30, speck: 0.2, warm: 6 }, roadFinish: { rough: 0.9, metal: 0.02, env: 0.15 } }),
    scene: { relief: 'island', hills: 6, cols: [0x3a4a2a, 0x2a3a22, 0x22201e, 0x1a1816], trees: [['palm', 200], ['broad', 60]], tints: { palm: [0x2a4a22, 0x22401c], broad: [0x1f3a1a] }, features: ['huts', 'boats'], barrier: [0xff4a1a, 0x1a1a1a], mount: [0x1a1416, 0x3a2422, 0x8a4a3a], water: [0x2a5a5a, 0x0a1a24], sand: 0x2a2624, volcano: true, dust: 0x5a4a44 } },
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

// barrera, valla, pianos y asfalto de cada uno (el asfalto es la textura real del de Le Mans, teñida); filtro retro en tres
const LM = 'asphalt-lemans.jpg', RETRO = { lines: 270, bits: 5, grain: 0.075, burn: 0.38 };
const EXTRA = {
  puerto: [{ roadImage: LM, road: 0x8a94c8, kerbLen: 1.5, kerbW: 1.2 }, { barrierType: 'jersey', fenceType: 'debris' }],
  mesa: [{ roadImage: LM, road: 0xe88a70, kerbLen: 2, kerbs3: [0xffd23a, 0x1a1a1a, 0xe8e8e8], retro: RETRO }, { barrierType: 'tyres', fenceType: 'chain' }],
  olas: [{ kerbLen: 4, kerbW: 1.6 }, { barrierType: 'foam', fenceType: 'scrim' }],
  canon: [{ roadImage: LM, road: 0xc4d2e2, kerbLen: 2.5, retro: RETRO }, { barrierType: 'armco', fenceType: 'chain' }],
  huerta: [{ roadImage: LM, road: 0xdccab4, kerbs3: [0xff8a1f, 0xffffff, 0x2a2a2a], retro: RETRO }, { barrierType: 'tyres', fenceType: 'scrim' }],
  molino: [{ roadImage: LM, road: 0x6e7884, kerbLen: 3 }, { barrierType: 'armco', fenceType: 'debris' }],
  bosque: [{ roadImage: LM, road: 0x9aa2aa, kerbLen: 1.2 }, { barrierType: 'jersey', fenceType: 'chain' }],
  faro: [{ roadImage: LM, road: 0xb8c4d4, kerbLen: 3.5 }, { barrierType: 'foam', fenceType: 'debris' }],
  cala: [{ roadImage: LM, road: 0xeca088, kerbs3: [0xff7ab0, 0xffffff, 0xff7ab0] }, { barrierType: 'plastic', fenceType: 'scrim' }],
  isla: [{ roadImage: LM, road: 0x76767a, kerbLen: 2 }, { barrierType: 'tyres', fenceType: 'chain' }],
  fagnes: [{ roadImage: LM, road: 0xffffff }, { barrierType: 'armco', fenceType: 'chain' }],
  genk: [{ roadImage: LM, road: 0xffffff }, { barrierType: 'tyres', fenceType: 'scrim' }],
  'mika-salo': [{ roadImage: LM, road: 0xf2f2f2 }, { barrierType: 'foam', fenceType: 'debris' }],
};
for (const [id, [look, scene]] of Object.entries(EXTRA)) { Object.assign(VENUES[id].look, look); Object.assign(VENUES[id].scene, scene); }
