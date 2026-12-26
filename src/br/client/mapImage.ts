import { DISTRICTS, districtShape } from '../shared/island';
import { GN, HALF, type World } from '../shared/world';
import type { Zone } from '../shared/storm';

/** The island as a boatman's chart: pale water with depth lines and soundings, buff land with thin brown contours. */
export const INK = '#2b3a3f';
export function drawMapImage(w: World, size = 2048): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = GN;
  const g = c.getContext('2d')!;
  const im = g.createImageData(GN, GN);
  const d = im.data;
  const H = w.height;
  const M = w.mask;
  const band = (h: number) => (h < -11 ? -4 : h < -5.5 ? -3 : h < -2 ? -2 : h < 0 ? -1 : Math.floor(h / 12));
  const SEA = [[214, 231, 226], [188, 217, 217], [161, 200, 206], [134, 181, 193]];
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    const k = j * GN + i;
    const h = H[k];
    const e = H[j * GN + Math.min(GN - 1, i + 1)];
    const s = H[Math.min(GN - 1, j + 1) * GN + i];
    let r: number;
    let gg: number;
    let bb: number;
    if (h < 0) {
      [r, gg, bb] = SEA[-band(h) - 1];
      if (band(e) !== band(h) || band(s) !== band(h)) (r -= 26), (gg -= 22), (bb -= 18);
    } else {
      const f = h < 2.2 ? 0 : M[k * 4 + 1] / 255;
      [r, gg, bb] = h < 2.2 ? [243, 232, 198] : [236, 217, 170];
      r -= 46 * f;
      gg -= 16 * f;
      bb -= 34 * f;
      const sh = Math.max(-26, Math.min(20, -(e - h) * 9 - (s - h) * 7));
      r += sh;
      gg += sh;
      bb += sh * 0.9;
      if (h > 6 && (band(e) !== band(h) || band(s) !== band(h))) (r -= 48), (gg -= 52), (bb -= 50);
      if (M[k * 4] > 90 && h > 0.4) (r += (196 - r) * 0.35), (gg += (150 - gg) * 0.35), (bb += (104 - bb) * 0.35);
    }
    if ((h < 0) !== (e < 0) || (h < 0) !== (s < 0)) [r, gg, bb] = [52, 66, 68];
    d[k * 4] = r;
    d[k * 4 + 1] = gg;
    d[k * 4 + 2] = bb;
    d[k * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const o = document.createElement('canvas');
  o.width = o.height = size;
  const q = o.getContext('2d')!;
  q.imageSmoothingQuality = 'high';
  q.drawImage(c, 0, 0, size, size);
  const k = size / (HALF * 2);
  const X = (v: number) => (v + HALF) * k;
  const u = size / 2048;
  q.lineJoin = q.lineCap = 'round';
  // the swamp: rows of short strokes
  q.strokeStyle = 'rgba(58,92,70,.55)';
  q.lineWidth = 1.4 * u;
  for (let i = 0; i < w.roots.length; i += 25) {
    const x = X(w.roots[i]);
    const z = X(w.roots[i + 2]);
    q.beginPath();
    q.moveTo(x - 4 * u, z);
    q.lineTo(x + 4 * u, z);
    q.moveTo(x, z);
    q.lineTo(x, z - 4 * u);
    q.stroke();
  }
  // the plantation: dots in rows
  q.fillStyle = 'rgba(74,104,58,.5)';
  for (let i = 0; i < w.rubber.length; i += 20) q.fillRect(X(w.rubber[i]) - 1.2 * u, X(w.rubber[i + 2]) - 1.2 * u, 2.4 * u, 2.4 * u);
  for (const pass of [0, 1]) for (const rd of w.roads) {
    q.strokeStyle = pass ? (rd.paved ? '#fbf4e2' : '#c99a5e') : 'rgba(92,58,40,.85)';
    q.lineWidth = (rd.paved ? (pass ? 5.4 : 8) : pass ? 2.6 : 4.4) * u;
    q.beginPath();
    for (let i = 0; i < rd.pts.length; i += 2) q.lineTo(X(rd.pts[i]), X(rd.pts[i + 1]));
    q.stroke();
  }
  for (const b of w.buildings) {
    if (b.type === 'prop' && b.hw * b.hd < 6) continue;
    q.fillStyle = b.type === 'prop' ? 'rgba(92,80,66,.75)' : '#5b3a30';
    q.fillRect(X(b.x - b.hw), X(b.z - b.hd), b.hw * 2 * k, b.hd * 2 * k);
  }
  // limestone: a ring of hachures pointing outward
  const P = w.pillars;
  q.fillStyle = '#cfc8b4';
  for (let i = 0; i < P.length; i += 6) {
    q.beginPath();
    q.arc(X(P[i]), X(P[i + 1]), P[i + 2] * k, 0, 7);
    q.fill();
  }
  q.strokeStyle = 'rgba(52,58,54,.8)';
  q.lineWidth = 1.3 * u;
  for (let i = 0; i < P.length; i += 6) {
    const n = Math.round(P[i + 2] * 1.1) + 5;
    for (let a = 0; a < n; a++) {
      const t = (a / n) * Math.PI * 2;
      const x = P[i] + Math.cos(t) * P[i + 2];
      const z = P[i + 1] + Math.sin(t) * P[i + 2];
      let inside = false;
      for (let j = 0; j < P.length; j += 6) if (j !== i && Math.hypot(P[j] - x, P[j + 1] - z) < P[j + 2]) inside = true;
      if (inside) continue;
      q.beginPath();
      q.moveTo(X(x), X(z));
      q.lineTo(X(P[i] + Math.cos(t) * P[i + 2] * 0.62), X(P[i + 1] + Math.sin(t) * P[i + 2] * 0.62));
      q.stroke();
    }
  }
  // soundings in metres
  q.fillStyle = 'rgba(43,58,63,.55)';
  q.font = `italic 500 ${Math.round(17 * u)}px "Field", sans-serif`;
  q.textAlign = 'center';
  for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) {
    const x = -960 + i * 84 + ((j * 53) % 41);
    const z = -970 + j * 84 + ((i * 37) % 43);
    const h = w.heightAt(x, z);
    if (h > -1.4 || (i * 7 + j * 5) % 3 === 0) continue;
    q.fillText(String(Math.round(-h)), X(x), X(z));
  }
  // compass rose in the empty corner of the sea
  rose(q, X(-560), X(-800), 96 * u);
  return o;
}

function rose(q: CanvasRenderingContext2D, x: number, y: number, R: number) {
  q.save();
  q.translate(x, y);
  q.strokeStyle = 'rgba(43,58,63,.6)';
  q.lineWidth = R * 0.016;
  for (const r of [0.98, 0.9, 0.34]) {
    q.beginPath();
    q.arc(0, 0, R * r, 0, 7);
    q.stroke();
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    q.beginPath();
    q.moveTo(Math.cos(a) * R * (i % 9 ? 0.94 : 0.9), Math.sin(a) * R * (i % 9 ? 0.94 : 0.9));
    q.lineTo(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98);
    q.stroke();
  }
  for (let i = 0; i < 8; i++) {
    q.save();
    q.rotate((i * Math.PI) / 4);
    const L = i % 2 ? 0.6 : 0.88;
    for (const s of [-1, 1]) {
      q.beginPath();
      q.moveTo(0, -R * L);
      q.lineTo(s * R * 0.1, -R * 0.18);
      q.lineTo(0, 0);
      q.closePath();
      q.fillStyle = s < 0 ? (i ? '#2f6f78' : '#c8452f') : '#f3ead2';
      q.fill();
      q.stroke();
    }
    q.restore();
  }
  q.fillStyle = INK;
  q.font = `600 ${Math.round(R * 0.2)}px "Field", sans-serif`;
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.fillText('น', 0, -R * 1.12);
  q.restore();
}

const shapes = DISTRICTS.map((_, i) => districtShape(i));
export const outline = (i: number) => shapes[i];

/** What the monsoon holds, what it takes next and, at the end, how much of the last district is left. `t` drives the pulse. */
export function drawStorm(g: CanvasRenderingContext2D, X: (v: number) => number, Z: (v: number) => number, z: Zone, S: number, t: number, big: boolean) {
  if (z.ring) return;
  const path = (i: number, k = 1) => {
    shapes[i].pts.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](X(k < 1 ? z.x + (a - z.x) * k : a), Z(k < 1 ? z.z + (b - z.z) * k : b)));
    g.closePath();
  };
  // under the storm: slate wash with slanting rain
  g.save();
  g.beginPath();
  if (z.k < 1) {
    g.rect(0, 0, S, S);
    for (let i = 0; i < DISTRICTS.length; i++) if (!((z.shut >> i) & 1)) path(i, z.k);
  } else for (let i = 0; i < DISTRICTS.length; i++) if ((z.shut >> i) & 1) path(i);
  if (z.shut || z.k < 1) {
    g.clip(z.k < 1 ? 'evenodd' : 'nonzero');
    g.fillStyle = 'rgba(38,52,68,.58)';
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(190,214,226,.38)';
    g.lineWidth = big ? 1.6 : 1.2;
    const step = big ? 15 : 11;
    const off = (t * 26) % step;
    g.beginPath();
    for (let a = -S; a < S; a += step) {
      g.moveTo(a + off + S * 0.36, 0);
      g.lineTo(a + off, S);
    }
    g.setLineDash(big ? [16, 12] : [9, 8]);
    g.lineDashOffset = -t * 90;
    g.stroke();
  }
  g.restore();
  const a = 0.5 + 0.5 * Math.sin(t * 4);
  for (let i = 0; i < DISTRICTS.length; i++) if ((z.soon >> i) & 1) {
    g.beginPath();
    path(i);
    g.fillStyle = `rgba(226,132,38,${0.16 + a * 0.2})`;
    g.fill();
    g.strokeStyle = `rgba(214,96,24,${0.6 + a * 0.4})`;
    g.lineWidth = big ? 3 : 2;
    g.stroke();
  }
  if (z.k < 1) {
    g.beginPath();
    for (let i = 0; i < DISTRICTS.length; i++) if (!((z.shut >> i) & 1)) path(i, z.k);
    g.strokeStyle = '#d8601c';
    g.lineWidth = big ? 3.5 : 2.5;
    g.stroke();
  }
}
/** Borders and names of the districts, for the large chart. */
export function drawDistricts(g: CanvasRenderingContext2D, X: (v: number) => number, Z: (v: number) => number, z: Zone | null, S: number, name: (s: string) => string) {
  g.save();
  g.strokeStyle = 'rgba(43,58,63,.42)';
  g.lineWidth = 1.4;
  g.setLineDash([9, 7]);
  for (const s of shapes) {
    g.beginPath();
    s.pts.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](X(a), Z(b)));
    g.closePath();
    g.stroke();
  }
  g.restore();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  DISTRICTS.forEach((d, i) => {
    const shut = z && (z.shut >> i) & 1;
    g.font = `${d.sea ? 'italic 500' : '700'} ${Math.round(S / 50)}px "Field", sans-serif`;
    g.lineWidth = 5;
    g.strokeStyle = shut ? 'rgba(38,52,68,.6)' : 'rgba(250,243,222,.86)';
    const x = X(d.x);
    const y = Z(d.z);
    if (x < -60 || y < -20 || x > S + 60 || y > S + 20) return;
    g.strokeText(name(d.name), x, y);
    g.fillStyle = shut ? 'rgba(222,232,236,.75)' : INK;
    g.fillText(name(d.name), x, y);
  });
}
