// Visor de repeticiones de liga: todos los fantasmas de un día a la vez (cámara cinemática) o la vuelta de un solo piloto.
// Dibuja la trazada de cada piloto como una cinta sobre el asfalto. Usa su propia escena: no toca la carrera ni el menú.
import * as THREE from 'three';
import { splitGhost } from './ghostlook.js';
import { waShare, baseUrl } from './share.js';

const PALETTE = [0xff3b4e, 0x2e9bff, 0xffd34e, 0x3be08a, 0xb36bff, 0xff8a2a, 0x2de2e6, 0xff5fc8, 0xa8e63c, 0xffffff, 0x8a93ff, 0xd98c5f];
const HZ = 40, wrap = (a) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtT = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? '0' : ''}${r.toFixed(3)}`; };

export function createReplay(ctx) {
  const { $, esc, renderer, camera, buildWorld, disposeScene, buildCar, ensureModels, carList, trackFor, followSun, ps2View, MOBILE, freeMenu, toast, flagSvg } = ctx;
  let R = null, el = null;
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();

  // ---------- datos de un piloto ----------
  function prep(d, i, solo) {
    const g = Float32Array.from(splitGhost(d.ghost).frames), n = Math.floor(g.length / 4), cum = new Float32Array(n), spd = new Float32Array(n);
    for (let k = 1; k < n; k++) cum[k] = cum[k - 1] + Math.hypot(g[k * 4] - g[k * 4 - 4], g[k * 4 + 1] - g[k * 4 - 3], g[k * 4 + 2] - g[k * 4 - 2]);
    let top = 1;
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 3), b = Math.min(n - 1, k + 3); spd[k] = (cum[b] - cum[a]) / ((b - a) / HZ); if (spd[k] > top) top = spd[k]; }
    return { ...d, g, n, T: (n - 1) / HZ, cum, spd, top, color: PALETTE[i % PALETTE.length], solo };
  }
  function pose(d, t, out) {
    const f = clamp(t * HZ, 0, d.n - 1), i = Math.min(Math.floor(f), d.n - 2), k = f - i, o = i * 4, q = o + 4, g = d.g;
    out.x = g[o] + (g[q] - g[o]) * k; out.y = g[o + 1] + (g[q + 1] - g[o + 1]) * k; out.z = g[o + 2] + (g[q + 2] - g[o + 2]) * k; out.psi = g[o + 3] + wrap(g[q + 3] - g[o + 3]) * k;
    out.cum = d.cum[i] + (d.cum[i + 1] - d.cum[i]) * k; out.spd = d.spd[i] + (d.spd[i + 1] - d.spd[i]) * k;
    const j = Math.min(d.n - 1, i + 4), p = Math.max(0, i - 1); let dx = g[j * 4] - g[p * 4], dz = g[j * 4 + 2] - g[p * 4 + 2]; const l = Math.hypot(dx, dz) || 1; out.fx = dx / l; out.fz = dz / l;
    return out;
  }

  // ---------- trazada: cinta sobre el asfalto ----------
  function ribbon(d, speedColor) {
    const step = 2, m = Math.ceil(d.n / step), pos = new Float32Array(m * 6), col = new Float32Array(m * 6), idx = new Uint32Array((m - 1) * 6), c = new THREE.Color(), half = 0.34;
    for (let p = 0; p < m; p++) {
      const i = Math.min(d.n - 1, p * step), a = Math.max(0, i - 2), b = Math.min(d.n - 1, i + 2);
      let dx = d.g[b * 4] - d.g[a * 4], dz = d.g[b * 4 + 2] - d.g[a * 4 + 2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const x = d.g[i * 4], y = d.g[i * 4 + 1] + 0.1, z = d.g[i * 4 + 2];
      pos.set([x - dz * half, y, z + dx * half, x + dz * half, y, z - dx * half], p * 6);
      if (speedColor) c.setHSL(0.36 * clamp((d.spd[i] / d.top - 0.3) / 0.7, 0, 1), 0.95, 0.5); else c.setHex(d.color);
      col.set([c.r, c.g, c.b, c.r, c.g, c.b], p * 6);
      if (p < m - 1) { const v = p * 2; idx.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], p * 6); }
    }
    const g1 = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(pos, 3), ca = new THREE.BufferAttribute(col, 3);
    g1.setAttribute('position', pa); g1.setAttribute('color', ca); g1.setIndex(new THREE.BufferAttribute(idx, 1));
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', pa); g2.setAttribute('color', ca); g2.setIndex(g1.index);
    const mat = (o) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    const faint = new THREE.Mesh(g1, mat(speedColor ? 0.5 : 0.28)), bright = new THREE.Mesh(g2, mat(0.95));
    faint.frustumCulled = bright.frustumCulled = false; faint.renderOrder = 4; bright.renderOrder = 5; g2.setDrawRange(0, 0);
    return { faint, bright, segs: m - 1, step };
  }

  function label(d, pos) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(8,12,22,.72)'; x.beginPath(); x.roundRect(2, 8, 252, 48, 24); x.fill();
    x.fillStyle = '#' + new THREE.Color(d.color).getHexString(); x.beginPath(); x.arc(30, 32, 11, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = '700 28px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillText(String(d.username || '?').slice(0, 12).toUpperCase(), 52, 34);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
    sp.renderOrder = 9; sp.position.set(0, 2.4, 0); return sp;
  }

  // ---------- interfaz ----------
  function ui() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'replay'; el.className = 'rp hidden';
    el.innerHTML = `<div class="rp-flash"></div>
      <div class="rp-top"><button type="button" class="rp-x" data-rp="exit">‹ Salir</button><div class="rp-title"><b id="rpTitle"></b><small id="rpSub"></small></div><div class="rp-clock" id="rpClock">0:00.000</div></div>
      <div class="rp-tower" id="rpTower"></div>
      <div class="rp-bot"><div class="rp-scrub"><button type="button" class="rp-pl" data-rp="play" id="rpPlay">❚❚</button><input id="rpSeek" type="range" min="0" max="1000" value="0" aria-label="Línea de tiempo"></div>
      <div class="rp-row"><div class="rp-seg" id="rpCams"><button type="button" data-cam="auto" class="on">Cinemática</button><button type="button" data-cam="chase">Perseguir</button><button type="button" data-cam="heli">Aérea</button><button type="button" data-cam="cock">A bordo</button><button type="button" data-cam="side">TV</button><button type="button" data-cam="top">Cenital</button></div>
      <div class="rp-seg" id="rpSpd"><button type="button" data-sp="0.5">½×</button><button type="button" data-sp="1" class="on">1×</button><button type="button" data-sp="2">2×</button></div><button type="button" class="rp-tr on" data-rp="trace" id="rpTrace">Trazadas</button><button type="button" class="rp-tr rp-clipb" data-rp="clip" id="rpClip">Grabar clip</button><button type="button" class="rp-tr rp-sh" data-rp="share" id="rpShare">Compartir</button></div></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !R) return;
      if (b.dataset.rp === 'exit') return close();
      if (b.dataset.rp === 'play') { if (R.t >= R.maxT + 2) R.t = 0; R.playing = !R.playing; R.ended = false; return sync(); }
      if (b.dataset.rp === 'share') return share();
      if (b.dataset.rp === 'clip') return startClip();
      if (b.dataset.rp === 'clipstop') return stopClip(true);
      if (b.dataset.rp === 'clipshare') return shareClip();
      if (b.dataset.rp === 'clipclose') return closeClip();
      if (b.dataset.rp === 'trace') { R.trace = !R.trace; b.classList.toggle('on', R.trace); return; }
      if (b.dataset.cam) { R.cam = b.dataset.cam; R.shot = null; [...$('rpCams').children].forEach((x) => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.sp) { R.speed = +b.dataset.sp; [...$('rpSpd').children].forEach((x) => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.drv != null) { R.focus = +b.dataset.drv; if (R.cam === 'auto') { R.cam = 'chase'; [...$('rpCams').children].forEach((x) => x.classList.toggle('on', x.dataset.cam === 'chase')); } R.shot = null; }
    });
    el.addEventListener('input', (e) => { if (e.target.id === 'rpSeek' && R) { R.t = (+e.target.value / 1000) * (R.maxT + 2); R.ended = false; } });
    return el;
  }
  const sync = () => { $('rpPlay').textContent = R.playing ? '❚❚' : (R.t >= R.maxT + 2 ? '↻' : '▶'); };

  // ---------- cámara ----------
  const SHOTS = [['chase', 'leader', 6], ['side', 'leader', 5], ['chase', 'battle', 6], ['heli', 'pack', 6], ['cock', 'leader', 5], ['side', 'battle', 5]];
  function pickFocus(rule, states, active) {
    let best = -1;
    if (rule === 'battle') { let bd = 1e9; active.forEach((i) => { active.forEach((j) => { if (i !== j) { const dd = Math.hypot(states[i].x - states[j].x, states[i].z - states[j].z); if (dd < bd) { bd = dd; best = i; } } }); }); if (best >= 0) return best; }
    let bc = -1; active.forEach((i) => { if (states[i].cum > bc) { bc = states[i].cum; best = i; } }); return best < 0 ? 0 : best;
  }
  function direct(dt, states, active) {
    const mode = R.cam; let type = mode, focus = R.focus;
    if (mode === 'auto') {
      if (!R.shot || R.t >= R.shot.until || !active.includes(R.shot.focus)) {
        const intro = R.t < 0.05 && !R.shot; const s = intro ? ['top', 'leader', 4] : SHOTS[R.shotN++ % SHOTS.length];
        R.shot = { type: s[0], rule: s[1], until: R.t + s[2], focus: pickFocus(s[1], states, active.length ? active : [0]), fresh: true };
        if (!intro && R.t > 0.1) flash();
      }
      type = R.shot.type; focus = R.shot.focus;
    } else if (mode !== 'top' && mode !== 'heli' && !active.includes(focus)) focus = pickFocus('leader', states, active.length ? active : [0]);
    const s = states[focus] || states[0], want = V, look = V2; let k = 6, fov = 62;
    if (type === 'chase') { want.set(s.x - s.fx * 8 + 0, s.y + 3.1, s.z - s.fz * 8); look.set(s.x + s.fx * 9, s.y + 0.9, s.z + s.fz * 9); fov = 64; k = 5; }
    else if (type === 'cock') { want.set(s.x + s.fx * 0.3, s.y + 1.25, s.z + s.fz * 0.3); look.set(s.x + s.fx * 14, s.y + 1.1, s.z + s.fz * 14); fov = 78; k = 14; }
    else if (type === 'side') {
      if (R.shot && R.shot.fresh || mode !== 'auto' && (!R.sidePos || Math.hypot(s.x - R.sidePos.x, s.z - R.sidePos.z) > 60)) { if (mode !== 'auto') R.shotN++;
        const d = R.drivers[focus], ahead = pose(d, Math.min(d.T, R.t + 2.6), V3), side = (R.shotN % 2 ? 1 : -1) * 7.5;
        R.sidePos = new THREE.Vector3(ahead.x - ahead.fz * side, ahead.y + 1.7, ahead.z + ahead.fx * side);
      }
      want.copy(R.sidePos); look.set(s.x + s.fx * 2, s.y + 0.8, s.z + s.fz * 2); fov = 38; k = 40;
    } else if (type === 'heli') {
      let cx = 0, cz = 0, cy = 0, nn = 0; active.forEach((i) => { cx += states[i].x; cz += states[i].z; cy += states[i].y; nn++; }); nn = nn || 1; cx /= nn; cz /= nn; cy /= nn;
      const a = R.t * 0.22; want.set(cx + Math.sin(a) * 46, cy + 30, cz + Math.cos(a) * 46); look.set(cx, cy, cz); fov = 52; k = 2.2;
    } else { // cenital
      const b = R.box; want.set(b.cx, b.size * 0.95 + 20, b.cz + b.size * 0.12); look.set(b.cx, 0, b.cz); fov = 55; k = 3;
    }
    if (R.rec) fov = Math.min(100, fov * 1.3); // en vertical hace falta más campo
    if (R.shot) R.shot.fresh = false;
    if (R.camInit && type === R.lastType) { const a = 1 - Math.exp(-dt * k); camera.position.lerp(want, a); R.look.lerp(look, 1 - Math.exp(-dt * Math.max(k, 6))); }
    else { camera.position.copy(want); R.look.copy(look); }
    R.camInit = true; R.lastType = type;
    camera.up.set(0, 1, 0); camera.lookAt(R.look);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * (1 - Math.exp(-dt * 4)); camera.updateProjectionMatrix(); }
  }
  const flash = () => { const f = el.firstElementChild; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };

  // ---------- compartir: enlace para ver la repetición (WhatsApp o cualquier app) ----------
  async function share() {
    const uid = R.drivers.length === 1 ? R.drivers[0].user_id : null, url = baseUrl() + '?rp=' + R.league + '_' + R.day + '_' + (uid || 'all');
    const text = `${R.title}, mira la repetición en KartlosApp`;
    try { if (navigator.share) { await navigator.share({ title: R.title, text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    waShare(text, url);
  }

  // ---------- abrir / cerrar ----------
  async function open({ day, drivers, title, onClose, league, tk: tkIn, sub }) {
    if (R) close(true);
    const list = (drivers || []).filter((d) => d && Array.isArray(d.ghost) && d.ghost.length > 40);
    if (!list.length) { toast('Esa repetición ya no está disponible'); return false; }
    ui(); toast('Preparando repetición…');
    const tk = tkIn || trackFor(day); if (!tk) { toast('No se pudo cargar el circuito'); return false; }
    try { await ensureModels([...new Map(list.map((d) => [d.car, carList.find((c) => c.id === d.car) || carList[0]])).values()]); } catch (e) { toast('No se pudo cargar un coche'); return false; }
    freeMenu();
    const solo = list.length === 1, world = buildWorld(tk.tr, tk.th, { mobile: MOBILE, shadows: !MOBILE && ctx.shadowsOn(), renderer, flagSvg: tk.flag });
    const ds = list.map((d, i) => prep(d, i, solo)), scene = world.scene;
    let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
    ds.forEach((d, i) => {
      for (let k = 0; k < d.n; k += 8) { minx = Math.min(minx, d.g[k * 4]); maxx = Math.max(maxx, d.g[k * 4]); minz = Math.min(minz, d.g[k * 4 + 2]); maxz = Math.max(maxz, d.g[k * 4 + 2]); }
      const rb = ribbon(d, solo); d.rb = rb; scene.add(rb.faint, rb.bright);
      const ct = carList.find((c) => c.id === d.car) || carList[0];
      d.mesh = buildCar(d.solo ? 0xe8edf7 : d.color, ct.kind, 'lo', 2 + (i * 17) % 90); scene.add(d.mesh.root);
      if (ds.length > 1) { d.label = label(d, i); d.mesh.root.add(d.label); }
    });
    R = { league, title: title || 'Repetición', day, drivers: ds, tk, world, scene, th: tk.th, t: 0, maxT: Math.max(...ds.map((d) => d.T)), playing: true, ended: false, speed: 1, cam: 'auto', shot: null, shotN: 0, focus: 0, trace: true, look: new THREE.Vector3(), camInit: false, lastType: '', onClose, acc: 0,
      box: { cx: (minx + maxx) / 2, cz: (minz + maxz) / 2, size: Math.max(maxx - minx, maxz - minz, 80) }, st: ds.map(() => ({})) };
    $('rpTitle').textContent = title || 'Repetición'; $('rpSub').textContent = sub ? sub : solo ? `@${ds[0].username}, ${fmtT(ds[0].ms / 1000)}` : `${ds.length} pilotos, vuelta rápida de cada uno`;
    el.classList.toggle('solo', solo); $('rpShare').hidden = !league; el.classList.remove('hidden'); document.body.classList.add('in-replay');
    $('rpCams').querySelector('[data-cam="auto"]').textContent = solo ? 'Cinemática' : 'Cinemática'; $('rpTrace').classList.add('on'); sync(); R.tick = 1e9;
    return true;
  }
  function close(silent) {
    if (!R) return; if (R.rec) stopClip(true); const r = R; R = null;
    try { disposeScene(r.scene); } catch (_) { /* nada */ }
    camera.fov = 65; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0);
    if (el) { el.classList.add('hidden'); } document.body.classList.remove('in-replay');
    if (!silent && r.onClose) r.onClose();
  }

  // ---------- cada fotograma ----------
  function frame(dt) {
    if (!R) return;
    if (R.playing) { R.t += dt * R.speed; if (R.t >= R.maxT + 2) { R.t = R.maxT + 2; R.playing = false; R.ended = true; sync(); } }
    const states = R.st, active = [];
    R.drivers.forEach((d, i) => {
      const s = pose(d, Math.min(R.t, d.T), states[i]), done = R.t > d.T + 0.4;
      d.mesh.root.visible = !done; d.mesh.root.position.set(s.x, s.y, s.z); d.mesh.root.rotation.y = s.psi;
      if (!done) { active.push(i); if (d.mesh.wheels) for (const w of d.mesh.wheels) w.spin.rotation.x += s.spd * dt * R.speed / 0.33; }
      const seg = Math.min(d.rb.segs, Math.floor(Math.min(R.t, d.T) * HZ / d.rb.step)); d.rb.bright.geometry.setDrawRange(0, seg * 6);
      d.rb.faint.visible = d.rb.bright.visible = R.trace;
      if (d.label) { const dist = camera.position.distanceTo(d.mesh.root.position); d.label.visible = !done && dist < 420; const sc = clamp(dist / 20, 1.1, 14); d.label.scale.set(3.6 * sc / 1.1 * 0.62, 0.9 * sc / 1.1 * 0.62, 1); }
    });
    direct(dt, states, active);
    R.world.sky.position.copy(camera.position); try { R.world.updateWind(dt); R.world.updateWeather(dt, camera.position.x, camera.position.y, camera.position.z); } catch (_) { /* nada */ }
    if (R.world.sun && R.world.sun.castShadow) { const s = states[R.focus] || states[0]; followSun(R.world, s.x, s.y, s.z); }
    $('rpClock').textContent = fmtT(Math.min(R.t, R.maxT));
    R.tick += dt; if (R.tick > 0.15) { R.tick = 0; tower(states); $('rpSeek').value = Math.round(R.t / (R.maxT + 2) * 1000); }
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    if (R.rec) { if (renderer.domElement.width !== CW) { renderer.setPixelRatio(1); renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); } } else ps2View(R.th);
    renderer.render(R.scene, camera);
    if (R.rec) clipFrame(dt, states);
  }
  function tower(states) {
    const rows = R.drivers.map((d, i) => ({ d, i, s: states[i], done: R.t > d.T })).sort((a, b) => (a.done !== b.done ? (a.done ? -1 : 1) : a.done ? a.d.T - b.d.T : b.s.cum - a.s.cum));
    const lead = rows.find((r) => !r.done), ld = lead ? lead.s.cum : 0;
    $('rpTower').innerHTML = rows.map((r, n) => `<button type="button" class="rp-r${r.i === R.focus && R.cam !== 'auto' ? ' f' : ''}" data-drv="${r.i}"><i class="po">${n + 1}</i><i class="dot" style="background:#${new THREE.Color(r.d.color).getHexString()}"></i><b>${esc(r.d.username || '?')}</b><em>${r.done ? fmtT(r.d.ms / 1000) : (R.drivers.length > 1 ? (r === lead ? 'LÍDER' : '+' + Math.round(ld - r.s.cum) + ' m') : '') + `<small>${Math.round(r.s.spd * 3.6)} km/h</small>`}</em></button>`).join('');
  }

  // ---------- clip vertical para redes: la vuelta entera, con cámaras de TV y los rótulos de la app ----------
  const CW = 720, CH = 1280, FD = 'KartDisplay, "Arial Narrow", sans-serif', FB = 'KartBody, system-ui, sans-serif';
  const pickMime = () => ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; } }) || '';
  let clipOut = null;
  async function startClip() {
    if (!R || R.rec) return;
    if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) { toast('Este navegador no deja grabar vídeo'); return; }
    try { await Promise.all([document.fonts.load('800 60px KartDisplay'), document.fonts.load('700 30px KartBody')]); } catch (_) { /* fuente del sistema */ }
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cv.className = 'rp-recv';
    const mime = pickMime(); let rec;
    try { rec = new MediaRecorder(cv.captureStream(30), { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 3500000 }); } catch (e) { toast('No se pudo empezar a grabar'); return; }
    const chunks = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const d0 = R.drivers[0], sp = d0.T > 30 ? 2 : 1.5;
    R.rec = { cv, x: cv.getContext('2d'), rec, chunks, mime: rec.mimeType || mime || 'video/webm', saved: { pr: renderer.getPixelRatio(), cam: R.cam, speed: R.speed, trace: R.trace }, end: d0.T + 0.5, card: 0 };
    renderer.setPixelRatio(1); renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix();
    R.t = 0; R.playing = true; R.ended = false; R.speed = sp; R.cam = 'auto'; R.shot = null; R.shotN = 0; R.trace = false; R.camInit = false;
    let ui = el.querySelector('.rp-recui'); if (!ui) { ui = document.createElement('div'); ui.className = 'rp-recui'; el.appendChild(ui); }
    ui.innerHTML = '<div class="rp-recbar"><span><i></i>Grabando tu clip</span><button type="button" data-rp="clipstop">Cancelar</button></div><div class="rp-recprog"><s></s></div>';
    ui.insertBefore(cv, ui.children[1]); el.classList.add('rec');
    rec.start(250);
  }
  function restoreView() {
    const s = R && R.rec && R.rec.saved; if (!s) return;
    renderer.setPixelRatio(s.pr); renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    R.cam = s.cam; R.speed = s.speed; R.trace = s.trace; R.shot = null; R.camInit = false;
    el.classList.remove('rec'); const ui = el.querySelector('.rp-recui'); if (ui) ui.remove();
  }
  function stopClip(cancel) {
    if (!R || !R.rec) return; const c = R.rec;
    c.rec.onstop = () => { if (!cancel) clipReady(new Blob(c.chunks, { type: c.mime.split(';')[0] })); };
    try { c.rec.stop(); } catch (_) { /* ya parado */ }
    restoreView(); R.rec = null;
  }
  // rótulos: piano arriba, marca, circuito; abajo la torre y el crono; al final, la cartela con el tiempo
  const plate = (x, X, Y, w, h, fill) => { x.save(); x.translate(X, Y); x.transform(1, 0, -0.2, 1, 0, 0); x.fillStyle = fill; x.fillRect(0, 0, w, h); x.restore(); };
  function clipFrame(dt, states) {
    const c = R.rec, x = c.x, d0 = R.drivers[0];
    x.drawImage(renderer.domElement, 0, 0, CW, CH);
    for (let i = -1; i < CW / 24 + 1; i++) { x.fillStyle = i % 2 ? '#fff' : '#e5352b'; x.beginPath(); x.moveTo(i * 24, 0); x.lineTo(i * 24 + 24, 0); x.lineTo(i * 24 + 18, 14); x.lineTo(i * 24 - 6, 14); x.fill(); }
    x.textBaseline = 'alphabetic'; x.font = `800 44px ${FD}`; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 10; x.fillText('Kartlos', 34, 74); x.fillStyle = '#ffc400'; x.fillText('App', 34 + x.measureText('Kartlos').width, 74); x.shadowBlur = 0;
    const name = (R.th.name || R.title).replace(/, .*$/, ''); x.font = `800 50px ${FD}`; const nw = x.measureText(name).width;
    plate(x, 30, 92, nw + 40, 64, '#ffc400'); x.fillStyle = '#15171b'; x.fillText(name, 44, 142);
    // torre
    const rows = R.drivers.map((d, i) => ({ d, i, s: states[i], done: R.t > d.T })).sort((a, b) => (a.done !== b.done ? (a.done ? -1 : 1) : a.done ? a.d.T - b.d.T : b.s.cum - a.s.cum)).slice(0, 4);
    const lead = rows.find((r) => !r.done), ld = lead ? lead.s.cum : 0, y0 = CH - 170 - rows.length * 56;
    rows.forEach((r, n) => {
      const y = y0 + n * 56; plate(x, 30, y, 420, 48, 'rgba(16,18,22,.86)'); plate(x, 30, y, 44, 48, n === 0 ? '#ffc400' : '#2b2f36');
      x.font = `800 32px ${FD}`; x.fillStyle = n === 0 ? '#15171b' : '#fff'; x.fillText(String(n + 1), 42, y + 36);
      x.fillStyle = '#' + new THREE.Color(r.d.color).getHexString(); x.beginPath(); x.arc(96, y + 24, 9, 0, 7); x.fill();
      x.font = `700 28px ${FB}`; x.fillStyle = '#fff'; x.fillText(String(r.d.username || '?').slice(0, 14), 116, y + 34);
      const t = r.done ? fmtT(r.d.ms / 1000) : R.drivers.length > 1 ? (r === lead ? 'Líder' : '+' + Math.round(ld - r.s.cum) + ' m') : ''; x.font = `800 28px ${FD}`; x.fillStyle = r.done ? '#ffc400' : '#fff'; x.textAlign = 'right'; x.fillText(t, 436, y + 34); x.textAlign = 'left';
    });
    // crono
    x.font = `800 72px ${FD}`; const ct = R.t >= d0.T ? fmtT(d0.ms / 1000) : fmtT(R.t), cw = x.measureText(ct).width; plate(x, 30, CH - 150, cw + 48, 92, 'rgba(16,18,22,.9)'); x.fillStyle = '#fff'; x.fillText(ct, 50, CH - 78);
    // progreso en pantalla
    const pg = el.querySelector('.rp-recprog s'); if (pg) pg.style.width = Math.min(100, (R.t / c.end) * 100) + '%';
    if (R.t >= c.end) {
      if (R.playing) { R.playing = false; }
      c.card += dt; const a = Math.min(1, c.card / 0.35);
      x.fillStyle = `rgba(16,18,22,${0.86 * a})`; x.fillRect(0, 0, CW, CH); x.globalAlpha = a;
      x.textAlign = 'center'; x.font = `800 54px ${FD}`; x.fillStyle = '#fff'; x.fillText(name, CW / 2, 470);
      x.font = `800 150px ${FD}`; x.fillStyle = '#ffc400'; x.fillText(fmtT(d0.ms / 1000), CW / 2, 640);
      x.font = `700 34px ${FB}`; x.fillStyle = '#fff'; x.fillText(String(d0.username || '') + ', mejor vuelta', CW / 2, 700);
      x.font = `800 70px ${FD}`; x.fillText('¿Me lo bates?', CW / 2, 860);
      plate(x, CW / 2 - 250, 910, 500, 84, '#ffc400'); x.font = `800 40px ${FD}`; x.fillStyle = '#15171b'; x.fillText(location.host || 'KartlosApp', CW / 2 - 8, 966);
      x.textAlign = 'left'; x.globalAlpha = 1;
      if (c.card > 2.4) stopClip(false);
    }
  }
  function clipReady(blob) {
    if (clipOut) URL.revokeObjectURL(clipOut.url);
    const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm', nm = 'kartlosapp-' + String((R && R.th && R.th.id) || 'vuelta') + '.' + ext;
    clipOut = { blob, url: URL.createObjectURL(blob), file: new File([blob], nm, { type: blob.type }), nm };
    let m = el.querySelector('.rp-clipok'); if (!m) { m = document.createElement('div'); m.className = 'rp-clipok'; el.appendChild(m); }
    const canFiles = !!(navigator.canShare && navigator.canShare({ files: [clipOut.file] }));
    m.innerHTML = `<div class="rp-clipbox"><b>Tu clip está listo</b><video src="${clipOut.url}" autoplay muted loop playsinline controls></video>
      <div class="rp-clipbt">${canFiles ? '<button type="button" class="go" data-rp="clipshare">Compartir</button>' : ''}<a class="${canFiles ? '' : 'go'}" href="${clipOut.url}" download="${nm}">Guardar vídeo</a><button type="button" data-rp="clipclose">Cerrar</button></div></div>`;
    m.hidden = false;
  }
  async function shareClip() {
    if (!clipOut) return;
    try { await navigator.share({ files: [clipOut.file], title: 'Mi vuelta en KartlosApp', text: '¿Me lo bates? ' + baseUrl() }); } catch (e) { if (e && e.name !== 'AbortError') toast('No se pudo compartir; usa «Guardar vídeo»'); }
  }
  function closeClip() { const m = el && el.querySelector('.rp-clipok'); if (m) m.hidden = true; }

  return { open, close, frame, get active() { return !!R; } };
}
