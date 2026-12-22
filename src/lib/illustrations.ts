import type { Palette } from './palette';

export type Kind = 'agent' | 'robot' | 'can' | 'track' | 'gan';
type Pt = [number, number];

const f = (n: number) => String(Math.round(n * 10) / 10);
const poly = (pts: Pt[], close = false) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + (close ? 'Z' : '');

/** Smooth curve through every point (Catmull-Rom as Béziers). */
function smooth(pts: Pt[], close = false) {
  const n = pts.length;
  const g = (i: number) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (close ? 'Z' : '');
}

const path = (d: string, stroke: string, w: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const disc = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`;
const box = (cx: number, cy: number, w: number, h: number, r: number, fill: string, stroke = 'none', sw = 0) =>
  `<rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`;
const text = (t: string, x: number, y: number, size: number, fill: string, weight = 600) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${f(size)}" font-weight="${weight}" fill="${fill}" text-anchor="middle" dominant-baseline="central">${t}</text>`;

/** Seeded generator, so every build draws the same picture. */
function seeded(seed: number) {
  return (min: number, max: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}

function agent(w: number, h: number, c: Palette, s: number) {
  const [cx, cy, rx, ry] = [w / 2, h / 2, Math.min(w * 0.36, h * 0.75), h * 0.33];
  const size = Math.max(14.5, 18 * s);
  const nodes = ['Tools', 'Permissions', 'MCPs', 'Skills', 'Agents', 'Hooks'].map((t, i) => {
    const a = -Math.PI / 3 + (i * Math.PI) / 3;
    return { t, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  return (
    `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${c.line}" stroke-width="${f(2.5 * s)}"/>` +
    nodes.map((n) => path(poly([[cx, cy], [n.x, n.y]]), c.soft, 2.5 * s)).join('') +
    disc(cx, cy, 62 * s, c.hi) + text('Model', cx, cy, size * 1.1, c.bg, 700) +
    nodes.map((n) => box(n.x, n.y, 140 * s, 48 * s, 24 * s, c.bg, c.line, 2.5 * s) + text(n.t, n.x, n.y, size, c.line)).join('')
  );
}

function robot(w: number, h: number, c: Palette, s: number) {
  const rnd = seeded(7);
  const [x0, y0] = [w * 0.13, h * 0.72];
  const obstacles = [[w * 0.4, h * 0.64, 58 * s], [w * 0.62, h * 0.24, 50 * s], [w * 0.7, h * 0.8, 44 * s]];
  let out = '';
  for (let i = 0; i < 30; i++) {
    const k = i / 29 - 0.5;
    let [x, y, th] = [x0, y0, -0.25 + k * 1.1];
    const [k0, k1] = [k * 0.05 + rnd(-0.012, 0.012), rnd(-0.05, 0.05)];
    const pts: Pt[] = [[x, y]];
    for (let j = 0; j < 26; j++) {
      th += k0 + ((k1 - k0) * j) / 26;
      x += Math.cos(th) * w * 0.03;
      y += Math.sin(th) * w * 0.03;
      if (obstacles.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + 6 * s)) break;
      pts.push([x, y]);
    }
    if (pts.length > 2) out += path(smooth(pts), c.soft, 2 * s);
  }
  const best: Pt[] = [[x0, y0], [w * 0.24, h * 0.56], [w * 0.37, h * 0.36], [w * 0.52, h * 0.4], [w * 0.66, h * 0.52], [w * 0.86, h * 0.42]];
  return (
    out + obstacles.map(([a, b, r]) => disc(a, b, r, c.line)).join('') +
    path(smooth(best), c.hi, 6 * s) +
    disc(w * 0.86, h * 0.42, 18 * s, c.bg, `stroke="${c.hi}" stroke-width="${f(5 * s)}"`) +
    disc(x0, y0, 34 * s, c.line) + disc(x0 + 13 * s, y0 - 15 * s, 8 * s, c.hi)
  );
}

function can(w: number, h: number, c: Palette, s: number) {
  const bits = [0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0];
  const [mid, step] = [h / 2, w / bits.length];
  const wire = (sign: number, color: string) =>
    path(poly(bits.flatMap((b, i): Pt[] => {
      const y = mid + sign * (14 * s + (b ? 46 * s : 0));
      return [[i * step, y], [(i + 1) * step, y]];
    })), color, 5 * s);
  const units = ['ECU 1', 'ECU 2', 'ECU 3', 'Telemetry'].map((t, i) => {
    const [up, last] = [i % 2 === 0, i === 3];
    const [cx, cy] = [w * (0.16 + 0.227 * i), up ? h * 0.17 : h * 0.83];
    const sign = up ? 1 : -1;
    return (
      path(poly([[cx, cy + sign * 34 * s], [cx, mid - sign * 66 * s]]), c.line, 3 * s) +
      box(cx, cy, 118 * s, 68 * s, 6 * s, last ? c.hi : c.bg, last ? 'none' : c.line, 3 * s) +
      text(t, cx, cy, Math.max(14, 18 * s), last ? (c.label ?? c.bg) : c.line)
    );
  });
  return wire(-1, c.hi) + wire(1, c.line) + units.join('');
}

function track(w: number, h: number, c: Palette, s: number) {
  const raw: Pt[] = [[0.14, 0.62], [0.13, 0.3], [0.27, 0.15], [0.42, 0.27], [0.52, 0.42], [0.64, 0.3], [0.72, 0.14], [0.87, 0.22], [0.88, 0.5], [0.74, 0.64], [0.6, 0.7], [0.5, 0.86], [0.28, 0.85]];
  const k = Math.min(w, h * 1.6);
  const pts = raw.map(([a, b]): Pt => [(w - k) / 2 + a * k, (h - k / 1.6) / 2 + (b * k) / 1.6]);
  const n = pts.length;
  const d = smooth(pts, true);
  const centre: Pt[] = [];
  for (let a = 0; a < n; a++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((z) => pts[(a + z + n) % n]);
    for (let i = 0; i < 20; i++) {
      const u = i / 20;
      const at = (z: 0 | 1) => 0.5 * (2 * p1[z] + (p2[z] - p0[z]) * u + (2 * p0[z] - 5 * p1[z] + 4 * p2[z] - p3[z]) * u * u + (3 * p1[z] - p0[z] - 3 * p2[z] + p3[z]) * u ** 3);
      centre.push([at(0), at(1)]);
    }
  }
  const [cx, cy] = centre[228];
  const an = Math.atan2(centre[230][1] - cy, centre[230][0] - cx);
  // Distance rays stop at the edge of the track
  const rays = [-1, -0.45, 0, 0.45, 1].map((da) => {
    let e: Pt = [cx, cy];
    for (let len = 0; len < 150 * s; len += 2 * s) {
      e = [cx + Math.cos(an + da) * len, cy + Math.sin(an + da) * len];
      if (Math.min(...centre.map(([a, b]) => Math.hypot(e[0] - a, e[1] - b))) > 25 * s) break;
    }
    return path(poly([[cx, cy], e]), c.hi, 2.5 * s) + disc(e[0], e[1], 5 * s, c.hi);
  });
  const car = ([[24, 0], [8, -9], [-22, -11], [-22, 11], [8, 9]] as Pt[]).map(([a, b]): Pt => [
    cx + (a * Math.cos(an) - b * Math.sin(an)) * s,
    cy + (a * Math.sin(an) + b * Math.cos(an)) * s,
  ]);
  return (
    path(d, c.line, 62 * s) + path(d, c.soft, 52 * s) +
    path(d, c.line, 2.5 * s, `stroke-dasharray="${f(12 * s)} ${f(14 * s)}"`) +
    rays.join('') + `<path d="${poly(car, true)}" fill="${c.hi}"/>`
  );
}

function gan(w: number, h: number, c: Palette, s: number) {
  const rnd = seeded(7);
  return Array.from({ length: 17 }, (_, j) => {
    const y = h * (0.1 + (0.8 * j) / 16);
    const pts = Array.from({ length: 41 }, (_, i): Pt => {
      const u = i / 40;
      return [w * (0.06 + 0.88 * u), y + (1 - u) ** 1.6 * rnd(-1, 1) * 20 * s + u * 13 * s * Math.sin(u * 13 + j * 0.42)];
    });
    return path(smooth(pts), j % 4 === 2 ? c.hi : c.line, 2.6 * s);
  }).join('');
}

const draw = { agent, robot, can, track, gan };

/** SVG content of an illustration composed for a w × h frame. */
export const illustrate = (kind: Kind, w: number, h: number, c: Palette) => draw[kind](w, h, c, Math.min(w / 600, h / 400));
