// Novedades: al abrir la app tras una actualización sale la última; con el botón de la cabecera se ven todas.
// Cada entrada es un parte corto con fotos reales del juego. La más nueva va primero.
// go: a dónde lleva «Pruébalo» ('track:<clave>', 'daily', 'garage', 'race').
export const NEWS = [
  {
    v: '0.0.160', date: '6 dic', title: 'Asfalto de verdad', hero: 'n160-hero.jpg',
    items: [
      { img: 'n160-before.jpg', h: 'Antes y ahora', p: 'Los trece circuitos de karts tienen asfalto gris con grano y relieve, sin las franjas de color de antes.', go: 'track:cala' },
      { img: 'n160-rubber.jpg', h: 'Goma, frenadas y gravilla', p: 'La trazada se ve oscura de goma, hay marcas de frenada antes de las curvas cerradas y gravilla fuera de la línea.', go: 'track:olas' },
      { img: 'n160-kerbs.jpg', h: 'Pianos con relieve', p: 'Costillas en los pianos, pintura gastada, polvo en los bordes y sombra al pie de las barreras. De noche, luz de las farolas en el suelo.', go: 'track:faro' },
    ],
  },
  {
    v: '0.0.159', date: '6 dic', title: 'Graba tu vuelta y compártela', hero: 'n159-hero.jpg',
    items: [
      { img: 'n159-clip.jpg', h: 'Clip vertical para redes', p: 'En la repetición pulsa «Grabar clip»: tu vuelta entera en vídeo vertical, con cámaras de TV, tu tiempo y los de tus rivales.', go: 'track:puerto' },
      { img: 'n159-share.jpg', h: 'Directo a WhatsApp o Instagram', p: 'Al acabar, «Compartir» lo manda a cualquier app; o guárdalo en el móvil. Termina con tu tiempo y un «¿Me lo bates?».' },
    ],
  },
  {
    v: '0.0.158', date: '6 dic', title: 'Helicóptero, cámaras y repetición', hero: 'n158-hero.jpg',
    items: [
      { img: 'n158-intro.jpg', h: 'Entrada desde el helicóptero', p: 'Al salir a pista, el helicóptero da una vuelta al circuito y baja hasta tu kart. Toca la pantalla para saltarla.', go: 'track:huerta' },
      { img: 'n158-cams.jpg', h: 'Cuatro cámaras nuevas', p: 'A bordo, morro, TV y helicóptero. Cambia con el botón de la cámara o con la tecla C.', go: 'track:cala' },
      { img: 'n158-replay.jpg', h: 'Repetición de tu vuelta', p: 'Al acabar, «Ver repetición» enfrenta tu mejor vuelta a tu récord y a los más rápidos, con cámara aérea, de TV y a bordo.', go: 'track:puerto' },
      { img: 'n158-daily.jpg', h: 'Reto diario sin globo', p: 'El circuito del día se presenta con su vuelta en helicóptero en lugar del globo terráqueo.', go: 'daily' },
    ],
  },
  {
    v: '0.0.157', date: '6 dic', title: 'Más rápido a pista', hero: 'n157-hero.jpg',
    items: [
      { img: 'n157-names.jpg', h: 'Los circuitos nuevos, con su nombre', p: 'Puerto Viejo, Mesa Roja, Cala Sirena y el resto dejan de llevar la etiqueta de prueba.', go: 'race' },
      { img: 'n157-prelap.jpg', h: 'Prevuelta corta', p: 'El piloto automático va a ritmo y te deja el kart en una recta, nunca a la entrada de una curva.', go: 'track:puerto' },
      { img: 'n157-squeal.jpg', h: 'Chirrido de neumáticos', p: 'Al derrapar o frenar fuerte la goma chirría como en un kart de verdad. Solo en asfalto.', go: 'track:cala' },
      { img: 'n157-news.jpg', h: 'Esta pantalla', p: 'Tras cada actualización verás aquí lo nuevo. Vuelve cuando quieras desde el megáfono de arriba.' },
    ],
  },
  {
    v: '0.0.156', date: '5 dic', title: 'Vista aérea de cada circuito', hero: 'n156-hero.jpg',
    items: [
      { img: 'n156-fly.jpg', h: 'Vídeo desde el helicóptero', p: 'Al abrir un circuito, en vez del mapa, sale una vuelta aérea completa alrededor de la pista.', go: 'track:misty' },
    ],
  },
  {
    v: '0.0.155', date: '4 dic', title: 'Saltos, Le Mans y modo retro', hero: 'n155-hero.jpg',
    items: [
      { img: 'n155-retro.jpg', h: 'Filtro retro', p: 'Mesa Roja, Cañón Azul y Huerta Clara se ven como en una consola de hace veinte años.', go: 'track:mesa' },
      { img: 'n155-paddock.jpg', h: 'Paddock y marcas', p: 'Carpas, camiones, vallas y pianos distintos en cada circuito de karts.', go: 'track:huerta' },
    ],
  },
];

export function initNews({ $, esc, onGo, isBusy }) {
  const KEY = 'dr.newsSeen', latest = NEWS[0];
  const img = (f) => `./assets/news/${f}`;
  let el = null;
  const seen = () => { try { return localStorage.getItem(KEY); } catch (_) { return latest.v; } };
  const markSeen = () => { try { localStorage.setItem(KEY, latest.v); } catch (_) { /* nada */ } paintDot(); };
  function paintDot() { const b = $('hmNews'); if (b) b.classList.toggle('dot', seen() !== latest.v); }

  function build() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'news'; el.className = 'nw hidden'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Novedades');
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.nw === 'close') return close();
      if (b.dataset.nwv) return show(b.dataset.nwv);
      if (b.dataset.nwgo) { close(); onGo(b.dataset.nwgo); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.classList.contains('hidden')) close(); });
    return el;
  }
  const report = (n) => `
    <figure class="nw-hero"><img src="${img(n.hero)}" alt="" loading="eager"><figcaption><span class="nw-ver">v${esc(n.v)}</span><span class="nw-date">${esc(n.date)}</span></figcaption></figure>
    <h2 class="nw-title">${esc(n.title)}</h2>
    <div class="nw-list">${n.items.map((it, i) => `
      <article class="nw-it${i % 2 ? ' alt' : ''}">
        <div class="nw-pic"><img src="${img(it.img)}" alt="" loading="lazy"><b class="nw-n">${i + 1}</b></div>
        <div class="nw-tx"><h3>${esc(it.h)}</h3><p>${esc(it.p)}</p>${it.go ? `<button type="button" class="nw-try" data-nwgo="${esc(it.go)}">Pruébalo</button>` : ''}</div>
      </article>`).join('')}
    </div>`;
  const history = (cur) => `<section class="nw-old"><h3>Actualizaciones anteriores</h3>${NEWS.filter((n) => n.v !== cur).map((n) => `<button type="button" class="nw-row" data-nwv="${esc(n.v)}"><img src="${img(n.hero)}" alt="" loading="lazy"><span><em>v${esc(n.v)}, ${esc(n.date)}</em><b>${esc(n.title)}</b></span></button>`).join('')}</section>`;
  function show(v) {
    const n = NEWS.find((x) => x.v === v) || latest; build();
    el.innerHTML = `<div class="nw-sheet"><div class="nw-bar"><span>Novedades</span><button type="button" class="nw-x" data-nw="close" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="nw-body">${report(n)}${history(n.v)}</div>
      <div class="nw-foot"><button type="button" class="nw-go" data-nw="close">¡A correr!</button></div></div>`;
    el.classList.remove('hidden'); el.querySelector('.nw-body').scrollTop = 0;
    markSeen();
  }
  function close() { if (el) el.classList.add('hidden'); }
  // al entrar tras una actualización (también la primera vez): la última, cuando no haya una carrera en marcha
  function auto() { if (seen() === latest.v) return; const tryShow = () => { if (isBusy()) return setTimeout(tryShow, 3000); show(latest.v); }; setTimeout(tryShow, 1200); }
  const btn = $('hmNews'); if (btn) btn.onclick = () => show(latest.v);
  paintDot();
  return { show, auto, close };
}
