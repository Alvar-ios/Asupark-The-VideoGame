// Vercel function: lee una ficha de IAME Motorsport (tracks_dett.php?id=N) y devuelve sus datos.
// También sirve el plano SVG oficial (?svg=) para evitar CORS. Solo acepta dominios de IAME.
const ALLOWED = /^https:\/\/(www|images)\.iame-motorsport\.com\//;

const strip = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|li|h\d|tr|section)>/gi, '\n')
  .replace(/<[^>]+>/g, '\n')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"')
  .split('\n').map((l) => l.trim()).filter(Boolean);

function field(lines, label) {
  const i = lines.findIndex((l) => l === label);
  return i >= 0 && lines[i + 1] ? lines[i + 1] : null;
}

export function parseIame(html, url) {
  const lines = strip(html);
  const titleTag = (html.match(/<title>([^<]+)<\/title>/i) || [])[1] || '';
  const titleName = titleTag.split(' — ')[0].trim();
  const lengthRaw = field(lines, 'Length');
  const lengthM = lengthRaw && /(\d[\d.,]*)\s*m\b/.test(lengthRaw) ? Number(lengthRaw.match(/(\d[\d.,]*)\s*m\b/)[1].replace(/[.,]/g, '')) : null;
  const dirRaw = field(lines, 'Direction');
  const direction = dirRaw ? (/clockwise/i.test(dirRaw) && !/anti/i.test(dirRaw) ? 'horario' : /anti/i.test(dirRaw) ? 'antihorario' : null) : null;
  const country = field(lines, 'Country');
  const iHow = lines.findIndex((l) => l === 'How to get there');
  const address = iHow >= 0 && lines[iHow + 1] ? lines[iHow + 1] : null;
  const iAbout = lines.findIndex((l) => l === 'About the track');
  const about = iAbout >= 0 && lines[iAbout + 1] ? lines[iAbout + 1] : null;
  const svgs = [...new Set((html.match(/https:\/\/images\.iame-motorsport\.com\/tracks\/[^"'\s<>]+\.svg/gi) || []))];
  const web = null;
  const map = html.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const id = (url.match(/[?&]id=(\d+)/) || [])[1] || null;
  const bc = lines.findIndex((l, i) => l === 'Tracks' && lines[i + 1] === '/');
  const breadcrumbCountry = bc >= 0 ? lines[bc + 2] : null, breadcrumbName = bc >= 0 ? lines[bc + 4] : null;
  const siteLine = lines.find((l) => /^(https?:\/\/)?(www\.)?[a-z0-9-]+\.[a-z.]{2,}\/?$/i.test(l) && !/iame-motorsport/i.test(l)) || null;
  return {
    iame_id: id ? Number(id) : null,
    nombre: titleName || breadcrumbName || null,
    pais: country || breadcrumbCountry,
    localidad: (() => { const n = breadcrumbName || titleName || ''; return n.includes(' - ') ? n.split(' - ').pop().trim() : n || null; })(),
    direccion: address,
    longitud_m: lengthM,
    sentido: direction,
    descripcion: about,
    web: siteLine ? (siteLine.startsWith('http') ? siteLine : 'https://' + siteLine) : web,
    coordenadas: map ? `${map[1]}, ${map[2]}` : null,
    plano_svg_url: svgs[0] || null,
    planos: svgs,
    fuente: url,
  };
}

export default async function handler(req, res) {
  const { page, svg } = req.query || {};
  try {
    if (svg) {
      if (!ALLOWED.test(svg) || !/\.svg(\?|$)/i.test(svg)) return res.status(400).json({ error: 'URL de plano no permitida' });
      const r = await fetch(svg);
      if (!r.ok) return res.status(502).json({ error: 'No se pudo leer el plano (' + r.status + ')' });
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).send(await r.text());
    }
    if (!page || !ALLOWED.test(page) || !/tracks_dett\.php\?id=\d+/.test(page)) {
      return res.status(400).json({ error: 'Pega un enlace de iame-motorsport.com con ?id=... (tracks_dett.php)' });
    }
    const r = await fetch(page, { headers: { 'User-Agent': 'Mozilla/5.0 (ficha-circuitos)' } });
    if (!r.ok) return res.status(502).json({ error: 'La página no responde (' + r.status + ')' });
    const data = parseIame(await r.text(), page);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Error al leer IAME: ' + e.message });
  }
}
