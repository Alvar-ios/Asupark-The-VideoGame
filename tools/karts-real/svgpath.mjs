import fs from 'fs';
// parse the first <path d="..."> with M l c s z (abs/rel) into a polyline (svg units)
export function pathPoints(file, step = 3) {
  const svg = fs.readFileSync(file, 'utf8');
  const d = svg.match(/<path[^>]*\sd="([^"]+)"/s)[1];
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0, cmd = null, x = 0, y = 0, sx = 0, sy = 0, lcx = 0, lcy = 0, pts = [];
  const num = () => +toks[i++];
  const isCmd = (t) => /^[a-zA-Z]$/.test(t);
  const addSeg = (x0, y0, x1, y1, x2, y2, x3, y3) => {
    const n = Math.max(4, Math.ceil(Math.hypot(x3 - x0, y3 - y0) / step));
    for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t;
      pts.push([u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3, u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3]); }
  };
  while (i < toks.length) {
    if (isCmd(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(); const C = cmd.toUpperCase();
    if (C === 'M') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = sx = nx; y = sy = ny; pts.push([x, y]); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } pts.push([nx, ny]); x = nx; y = ny; }
    else if (C === 'C') { let a = num(), b = num(), c = num(), e = num(), f = num(), g = num(); if (rel) { a += x; b += y; c += x; e += y; f += x; g += y; }
      addSeg(x, y, a, b, c, e, f, g); lcx = c; lcy = e; x = f; y = g; }
    else if (C === 'S') { let c = num(), e = num(), f = num(), g = num(); if (rel) { c += x; e += y; f += x; g += y; }
      const a = 2 * x - lcx, b = 2 * y - lcy; addSeg(x, y, a, b, c, e, f, g); lcx = c; lcy = e; x = f; y = g; }
    else if (C === 'H') { let nx = num(); if (rel) nx += x; x = nx; pts.push([x, y]); }
    else if (C === 'V') { let ny = num(); if (rel) ny += y; y = ny; pts.push([x, y]); }
    else if (C === 'Z') { x = sx; y = sy; }
    else throw new Error('cmd ' + cmd);
    if (C !== 'C' && C !== 'S') { lcx = x; lcy = y; }
  }
  return pts;
}
export function polyLen(p, closed = true) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k-1][0], p[k][1] - p[k-1][1]); if (closed) L += Math.hypot(p[0][0] - p[p.length-1][0], p[0][1] - p[p.length-1][1]); return L; }
