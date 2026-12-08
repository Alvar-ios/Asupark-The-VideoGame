// Carrera con amigos en directo: salas con código sobre Supabase Realtime (canal «broadcast», sin servidor propio).
// Protocolo Phoenix por WebSocket, sin dependencias. Cada jugador simula su kart y envía su estado ~15 veces por
// segundo; los demás lo ven interpolado con unos 120 ms de retraso. El que crea la sala (el de id más bajo) manda:
// elige circuito y vueltas y da la salida cuando todos están en parrilla.
const HELLO_MS = 1500, GONE_MS = 6000, SEND_MS = 66, DELAY_MS = 120, MAX_PLAYERS = 8;
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sin I ni O, que se confunden con 1 y 0

function rtSocket(url, key) {
  let ws = null, ref = 1, hb = null, topic = null, closed = false, retry = 0;
  const handlers = new Map(), onState = [];
  const send = (msg) => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(msg)); return true; } return false; };
  const status = (s) => onState.forEach((f) => f(s));
  function open() {
    ws = new WebSocket(url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(key) + '&vsn=1.0.0');
    ws.onopen = () => {
      retry = 0;
      send({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, ref: String(ref++) });
      clearInterval(hb); hb = setInterval(() => send({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) }), 25000);
    };
    ws.onmessage = (m) => {
      let d; try { d = JSON.parse(m.data); } catch (_) { return; }
      if (d.event === 'phx_reply' && d.topic === topic) status(d.payload && d.payload.status === 'ok' ? 'on' : 'error');
      else if (d.event === 'broadcast' && d.payload) { const h = handlers.get(d.payload.event); if (h) h(d.payload.payload); }
    };
    ws.onclose = () => { clearInterval(hb); if (closed) return; status('off'); setTimeout(() => { if (!closed) open(); }, Math.min(8000, 500 * 2 ** retry++)); };
    ws.onerror = () => {};
  }
  return {
    join(t) { topic = 'realtime:' + t; closed = false; open(); },
    on(ev, f) { handlers.set(ev, f); },
    onStatus(f) { onState.push(f); },
    emit(ev, payload) { return send({ topic, event: 'broadcast', payload: { type: 'broadcast', event: ev, payload }, ref: String(ref++) }); },
    close() { closed = true; clearInterval(hb); if (ws) { try { send({ topic, event: 'phx_leave', payload: {}, ref: String(ref++) }); ws.close(); } catch (_) {} } ws = null; },
  };
}

const CSS = `
#olBox{position:fixed;inset:0;z-index:400;background:rgba(8,10,14,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:inherit}
#olBox[hidden]{display:none}
#olBox .ol{background:#181b22;color:#f4f5f7;border:1px solid #333a48;border-top:4px solid #ffc400;border-radius:14px;width:min(420px,100%);max-height:92vh;overflow:auto;padding:18px 18px 16px}
#olBox h2{margin:0 0 4px;font-style:italic;font-weight:800;font-size:22px}
#olBox .lead{color:#9da6b6;font-size:13px;margin:0 0 14px}
#olBox .code{font-size:40px;font-weight:800;letter-spacing:.18em;text-align:center;background:#101216;border-radius:10px;padding:10px 0;margin:6px 0 10px;font-style:italic}
#olBox .row{display:flex;gap:8px;margin:8px 0}
#olBox input{flex:1;min-width:0;padding:11px 12px;border-radius:9px;border:1px solid #333a48;background:#101216;color:#f4f5f7;font:inherit;font-size:18px;letter-spacing:.15em;text-transform:uppercase}
#olBox button{font:inherit;font-weight:700;border-radius:9px;border:1px solid #333a48;background:#212631;color:#f4f5f7;padding:11px 14px;cursor:pointer}
#olBox button.go{background:#ffc400;color:#15171b;border:0;box-shadow:0 3px 0 #a67f00;width:100%;margin-top:10px;font-size:16px}
#olBox button:disabled{opacity:.4;cursor:default}
#olBox .seg{display:flex;gap:6px}#olBox .seg button{flex:1;padding:8px}#olBox .seg button.on{border:2px solid #ffc400}
#olBox ul{list-style:none;margin:8px 0;padding:0}
#olBox li{display:flex;align-items:center;gap:10px;background:#212631;border-radius:9px;padding:8px 10px;margin-bottom:6px}
#olBox li i{width:9px;height:9px;border-radius:50%;background:#5fd38a;flex:none}
#olBox li small{margin-left:auto;color:#9da6b6}
#olBox .sw{width:14px;height:14px;border-radius:4px;flex:none;border:1px solid #0008}
#olBox .msg{color:#9da6b6;font-size:13px;min-height:18px;margin-top:8px;text-align:center}
#olBox .err{color:#ff6b5e}
#olBox .x{background:transparent;border:0;color:#9da6b6;width:100%;margin-top:6px}
`;

export function initOnline(ctx) {
  // ctx: { url, key, esc, me(), trackName(key), trackKeys(), start(cfg), toast(text), isRacing() }
  const { esc } = ctx;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'olBox'; box.hidden = true; box.innerHTML = '<div class="ol"></div>'; document.body.appendChild(box);
  const panel = box.firstElementChild;
  const myId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); // ids crecientes: el primero en entrar manda

  let rt = null, code = null, conn = 'off', helloT = null, peers = new Map(), pendTrack = null, err = '';
  const cfg = { track: null, laps: 3 };
  let race = null; // { id, track, laps, ids, ready:Set, go, sendT, cars:Map(id->car), onGo }

  const present = () => [...peers.values()].filter((p) => Date.now() - p.seen < GONE_MS);
  const hostId = () => [myId, ...present().map((p) => p.id)].sort()[0];
  const isHost = () => hostId() === myId;
  const hostPeer = () => peers.get(hostId());

  function hello() {
    if (!rt) return;
    const m = ctx.me();
    rt.emit('hello', { id: myId, ...m, track: isHost() ? cfg.track : null, laps: isHost() ? cfg.laps : null, inRace: race ? race.id : null });
    // si el anfitrión se fue, el siguiente hereda su circuito
    if (!isHost()) { const h = hostPeer(); if (h && h.track) { cfg.track = h.track; cfg.laps = h.laps || 3; } }
    render();
  }

  function connect(c, asHost) {
    leave(true);
    code = c; peers = new Map(); err = ''; conn = 'connecting';
    rt = rtSocket(ctx.url, ctx.key);
    rt.onStatus((s) => { conn = s; if (s === 'error') err = 'No se pudo entrar en la sala.'; if (s === 'on') hello(); render(); });
    rt.on('hello', (p) => {
      if (!p || !p.id || p.id === myId) return;
      const was = peers.has(p.id); peers.set(p.id, { ...p, seen: Date.now() });
      if (!was) { hello(); if (race == null) ctx.toast((p.name || 'Un piloto') + ' ha entrado en la sala'); }
      if (p.id === hostId() && p.track && !asHost) { cfg.track = p.track; cfg.laps = p.laps || 3; }
      render();
    });
    rt.on('bye', (p) => { if (p && peers.delete(p.id)) { ctx.toast('Un piloto ha salido de la sala'); onPeerLeft(p.id); render(); } });
    rt.on('start', (p) => { if (p && p.ids && p.ids.includes(myId)) beginRace(p); });
    rt.on('ready', (p) => { if (race && p && p.race === race.id) { race.ready.add(p.id); maybeGo(); } });
    rt.on('go', (p) => { if (race && p && p.race === race.id && !race.go) { race.go = true; if (race.onGo) race.onGo(); } });
    rt.on('st', (p) => { if (race && p && p.r === race.id) { const c = race.cars.get(p.id); if (c) pushSnap(c, p); } });
    rt.on('left', (p) => { if (race && p && p.race === race.id) onPeerLeft(p.id); });
    rt.join('kartlos-sala-' + code);
    clearInterval(helloT); helloT = setInterval(() => { hello(); }, HELLO_MS);
    render();
  }

  function leave(silent) {
    if (rt) { rt.emit('bye', { id: myId }); rt.close(); }
    rt = null; code = null; peers = new Map(); clearInterval(helloT); helloT = null; conn = 'off';
    if (!silent) render();
  }

  // ---------- carrera ----------
  function beginRace(p) {
    if (race && race.id === p.race) return;
    if (ctx.isRacing()) return; // ya está corriendo otra cosa
    race = { id: p.race, track: p.track, laps: p.laps, ids: p.ids, names: p.names || {}, ready: new Set(), go: false, sendT: 0, cars: new Map(), onGo: null };
    box.hidden = true;
    ctx.start({ track: p.track, laps: p.laps, raceId: p.race, players: p.ids.map((id) => id === myId ? { id, me: true } : { id, ...(peers.get(id) || { name: (p.names || {})[id] || 'Piloto' }) }) });
  }
  function startRaceAsHost() {
    if (!isHost() || !cfg.track) return;
    const list = present().filter((p) => !p.inRace).slice(0, MAX_PLAYERS - 1);
    if (!list.length) return;
    const ids = [myId, ...list.map((p) => p.id)];
    const names = Object.fromEntries(list.map((p) => [p.id, p.name]));
    const msg = { race: myId + '-' + Date.now().toString(36), track: cfg.track, laps: cfg.laps, ids, names };
    rt.emit('start', msg); beginRace(msg);
  }
  function maybeGo() {
    if (!race || race.go || !isHost() || !race.readySelf) return;
    const alive = race.ids.filter((id) => id === myId || (peers.has(id) && Date.now() - peers.get(id).seen < GONE_MS));
    if (alive.every((id) => id === myId || race.ready.has(id)) || Date.now() - race.readyAt > 25000) {
      race.go = true; rt.emit('go', { race: race.id }); if (race.onGo) race.onGo();
    }
  }
  function pushSnap(c, p) {
    const b = c.net.buf, now = performance.now();
    b.push({ t: now, ...p }); if (b.length > 40) b.splice(0, b.length - 40);
    c.net.last = now;
  }
  function onPeerLeft(id) {
    if (!race) return; const c = race.cars.get(id);
    if (c && !c.net.gone) { c.net.gone = true; if (c.mesh) c.mesh.root.visible = false; if (c.blob) c.blob.visible = false; ctx.toast((c.name || 'Un piloto') + ' ha abandonado'); }
    if (race.ids) maybeGo();
  }

  // ---------- interfaz ----------
  function render() {
    if (box.hidden) return;
    if (!code) {
      panel.innerHTML = `<h2>Carrera con amigos</h2><p class="lead">Corred a la vez en el mismo circuito. Crea una sala y pasa el código, o entra con el que te hayan mandado.</p>
        <button type="button" class="go" data-a="create">Crear sala${pendTrack ? ' en ' + esc(ctx.trackName(pendTrack)) : ''}</button>
        <div class="row" style="margin-top:14px"><input id="olCode" maxlength="5" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters"><button type="button" data-a="join">Entrar</button></div>
        <p class="msg ${err ? 'err' : ''}">${esc(err)}</p><button type="button" class="x" data-a="close">Cerrar</button>`;
      return;
    }
    const me = ctx.me(), host = isHost(), list = [{ id: myId, ...me, you: true }, ...present()].sort((a, b) => (a.id < b.id ? -1 : 1));
    const h = list[0], trackName = cfg.track ? ctx.trackName(cfg.track) : '…';
    const others = present().filter((p) => !p.inRace).length;
    panel.innerHTML = `<h2>Sala</h2><p class="lead">${conn === 'on' ? 'Pasa el código o el enlace a tus amigos.' : conn === 'error' ? '<span class="err">Sin conexión con la sala.</span>' : 'Conectando…'}</p>
      <div class="code">${esc(code)}</div>
      <button type="button" data-a="share" style="width:100%">Compartir enlace</button>
      <ul>${list.map((p) => `<li><i></i><span class="sw" style="background:${esc(p.color || '#888')}"></span><b>${esc(p.name || 'Piloto')}${p.you ? ' (tú)' : ''}</b><small>${p.id === h.id ? 'anfitrión' : p.inRace ? 'en carrera' : ''}</small></li>`).join('')}</ul>
      <p class="lead" style="margin:10px 0 6px">Circuito: <b style="color:#f4f5f7">${esc(trackName)}</b>${host ? '' : ''}</p>
      ${host ? `<div class="seg" data-g="laps">${[3, 5, 8].map((n) => `<button type="button" data-laps="${n}" class="${cfg.laps === n ? 'on' : ''}">${n} vueltas</button>`).join('')}</div>
        <button type="button" class="go" data-a="start" ${others && conn === 'on' ? '' : 'disabled'}>Empezar carrera</button>
        <p class="msg">${others ? '' : 'Esperando a que entre alguien…'}</p>`
        : `<p class="msg">${cfg.laps} vueltas. Esperando a que ${esc(h.name || 'el anfitrión')} dé la salida…</p>`}
      <button type="button" class="x" data-a="leave">Salir de la sala</button>`;
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.laps) { cfg.laps = +b.dataset.laps; hello(); return; }
    if (a === 'close') { box.hidden = true; return; }
    if (a === 'create') { cfg.track = pendTrack || cfg.track || ctx.trackKeys()[0]; connect(Array.from({ length: 4 }, () => CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]).join(''), true); return; }
    if (a === 'join') { const v = (panel.querySelector('#olCode').value || '').trim().toUpperCase(); if (!/^[A-Z]{4,5}$/.test(v)) { err = 'El código tiene 4 letras.'; render(); return; } connect(v, false); return; }
    if (a === 'leave') { leave(); return; }
    if (a === 'start') { startRaceAsHost(); return; }
    if (a === 'share') {
      const url = location.origin + location.pathname + '?sala=' + code;
      const text = '¡Echamos una carrera en KartlosApp! Sala ' + code + ': ' + url;
      if (navigator.share) navigator.share({ title: 'KartlosApp', text, url }).catch(() => {});
      else navigator.clipboard.writeText(url).then(() => ctx.toast('Enlace copiado'), () => ctx.toast(url));
    }
  });
  panel.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'olCode') panel.querySelector('[data-a="join"]').click(); });

  // enlace ?sala=CODE: entra directamente
  { const q = new URLSearchParams(location.search).get('sala'); if (q && /^[A-Za-z]{4,5}$/.test(q)) { try { history.replaceState(null, '', location.pathname); } catch (_) {} setTimeout(() => { box.hidden = false; connect(q.toUpperCase(), false); }, 1200); } }

  return {
    open(trackKey) { pendTrack = trackKey || null; if (code && isHost() && trackKey) { cfg.track = trackKey; hello(); } box.hidden = false; err = ''; render(); },
    inRoom: () => !!code,
    myId,
    // la partida llama a esto al crear los karts de los demás
    bindCar(id, c) { if (race) { c.net = { buf: [], last: 0, gone: false }; race.cars.set(id, c); } },
    // el kart local llega a la parrilla (cuenta atrás): avisa y espera la salida
    ready(onGo) {
      if (!race) return; race.onGo = onGo; race.readySelf = true; race.readyAt = Date.now();
      if (race.go) { onGo(); return; }
      rt.emit('ready', { race: race.id, id: myId });
      const again = setInterval(() => { if (!race || race.go) { clearInterval(again); return; } rt.emit('ready', { race: race.id, id: myId }); maybeGo(); }, 1000);
    },
    waitingNames() { if (!race) return []; return race.ids.filter((id) => id !== myId && !race.ready.has(id)).map((id) => (peers.get(id) || {}).name || 'Piloto'); },
    // estado del kart local, ~15 veces por segundo
    send(c, raceT) {
      if (!race || !rt) return; const now = performance.now(); if (now - race.sendT < SEND_MS) return; race.sendT = now;
      const r2 = (v) => Math.round(v * 100) / 100;
      rt.emit('st', { r: race.id, id: myId, x: r2(c.x), y: r2(c.y), z: r2(c.z), psi: Math.round(c.psi * 1000) / 1000, v: r2(c.speed), D: r2(c.D), s: Math.round(c.steer * 100) / 100, th: Math.round(c.throttle * 10) / 10, br: Math.round(c.brake * 10) / 10, air: c.air ? 1 : 0, lp: c.lapsDone, fin: c.finished ? 1 : 0, ft: c.finished ? r2(c.finishTime) : 0, bl: c.bestLap != null ? r2(c.bestLap) : null, t: r2(raceT) });
    },
    // coloca un kart remoto: interpolación entre las dos instantáneas que rodean (ahora - 120 ms)
    apply(c) {
      const b = c.net.buf; c.px = c.x; c.py = c.y; c.pz = c.z; c.ppsi = c.psi;
      if (!b.length) return null;
      const tt = performance.now() - DELAY_MS;
      let a = b[0], z = b[b.length - 1], k = 0;
      if (tt <= a.t) z = a;
      else if (tt >= z.t) { a = z; k = Math.min(0.25, (tt - z.t) / 1000); } // sin datos nuevos: extrapola un poco
      else { for (let i = b.length - 1; i > 0; i--) if (b[i - 1].t <= tt) { a = b[i - 1]; z = b[i]; break; } }
      if (a !== z) {
        const f = (tt - a.t) / Math.max(1, z.t - a.t), wp = (d) => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
        c.x = a.x + (z.x - a.x) * f; c.y = a.y + (z.y - a.y) * f; c.z = a.z + (z.z - a.z) * f; c.psi = a.psi + wp(z.psi - a.psi) * f; c.D = a.D + (z.D - a.D) * f; c.speed = a.v + (z.v - a.v) * f;
      } else {
        c.x = a.x + Math.sin(a.psi) * a.v * k; c.z = a.z + Math.cos(a.psi) * a.v * k; c.y = a.y; c.psi = a.psi; c.D = a.D + a.v * k; c.speed = a.v;
      }
      c.vx = Math.sin(c.psi) * c.speed; c.vz = Math.cos(c.psi) * c.speed; c.steer = z.s || 0; c.throttle = z.th || 0; c.brake = z.br || 0; c.air = !!z.air; c.lapsDone = z.lp || 0;
      if (z.bl != null) c.bestLap = z.bl;
      return z;
    },
    endRace() { if (race && rt) rt.emit('left', { race: race.id, id: myId }); race = null; if (code) { box.hidden = false; render(); } },
    inRace: () => !!race,
  };
}
