import { DISTRICTS, districtShape } from '../shared/island';
import { GN, HALF, type World } from '../shared/world';
import { ROUNDS, type Zone } from '../shared/storm';

/** The island as a boatman's chart: pale water with depth lines and soundings, buff land with thin brown contours. */
export const INK = '#2b3a3f';
const chartCache = new WeakMap<World, Map<number, HTMLCanvasElement>>();
export function drawMapImage(w: World, size = 2048): HTMLCanvasElement {
  let bySize = chartCache.get(w);
  const hit = bySize?.get(size);
  if (hit) return hit;
  if (!bySize) chartCache.set(w, (bySize = new Map()));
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
  bySize.set(size, o);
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

/** Non-intrusive storm chart overlay: translucent indigo wash for closed districts, sweeping amber mist + marching gold rim for approaching storm, and a quiet safe-direction guide. */
export function drawStorm(g: CanvasRenderingContext2D, X: (v: number) => number, Z: (v: number) => number, z: Zone, S: number, t: number, big: boolean, meX?: number, meZ?: number, safeX?: number, safeZ?: number) {
  if (z.ring) return;
  const path = (i: number, k = 1) => {
    shapes[i].pts.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](X(k < 1 ? z.x + (a - z.x) * k : a), Z(k < 1 ? z.z + (b - z.z) * k : b)));
    g.closePath();
  };
  // Closed storm: airy Andaman storm-indigo wash with whisper-thin slanting rain
  g.save();
  g.beginPath();
  if (z.k < 1) {
    g.rect(0, 0, S, S);
    for (let i = 0; i < DISTRICTS.length; i++) if (!((z.shut >> i) & 1)) path(i, z.k);
  } else for (let i = 0; i < DISTRICTS.length; i++) if ((z.shut >> i) & 1) path(i);
  if (z.shut || z.k < 1) {
    g.clip(z.k < 1 ? 'evenodd' : 'nonzero');
    g.fillStyle = 'rgba(18,36,50,.46)';
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(195,224,236,.24)';
    g.lineWidth = big ? 1.2 : 0.9;
    const step = big ? 18 : 13;
    const off = (t * 24) % step;
    g.beginPath();
    for (let a = -S; a < S; a += step) {
      g.moveTo(a + off + S * 0.36, 0);
      g.lineTo(a + off, S);
    }
    g.setLineDash(big ? [12, 14] : [7, 9]);
    g.lineDashOffset = -t * 78;
    g.stroke();
  }
  g.restore();

  // Announced approaching storm (`z.soon`): soft sweeping mist proportional to elapsed warning time + delicate marching gold hairline
  const warnDur = ROUNDS[Math.min(z.phase, ROUNDS.length - 1)]?.warn ?? 40;
  const prog = z.soon ? Math.max(0, Math.min(1, 1 - z.t / Math.max(1, warnDur))) : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
  for (let i = 0; i < DISTRICTS.length; i++) if ((z.soon >> i) & 1) {
    g.save();
    g.beginPath();
    path(i);
    g.clip();
    const d = DISTRICTS[i];
    const cx = X(d.x);
    const cy = Z(d.z);
    const r = (big ? S : S * 0.7) * (0.14 + prog * 0.24);
    const grad = g.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.4);
    grad.addColorStop(0, `rgba(218,142,48,${0.08 + prog * 0.14})`);
    grad.addColorStop(1, `rgba(42,66,86,${0.12 + prog * 0.18})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    g.restore();

    g.save();
    g.beginPath();
    path(i);
    g.strokeStyle = `rgba(244,184,51,${0.42 + pulse * 0.34})`;
    g.lineWidth = big ? 1.8 : 1.3;
    g.setLineDash(big ? [7, 6] : [4, 4]);
    g.lineDashOffset = -t * 14;
    g.stroke();
    g.restore();
  }
  // Active closing border rim
  if (z.k < 1) {
    g.beginPath();
    for (let i = 0; i < DISTRICTS.length; i++) if (!((z.shut >> i) & 1)) path(i, z.k);
    g.strokeStyle = 'rgba(132,202,224,.78)';
    g.lineWidth = big ? 2.4 : 1.8;
    g.stroke();
  } else if (z.shut) {
    g.save();
    g.beginPath();
    for (let i = 0; i < DISTRICTS.length; i++) {
      if ((z.shut >> i) & 1) continue;
      shapes[i].pts.forEach((p, n) => {
        const s = shapes[i].side[n];
        if (s >= 0 && (z.shut >> s) & 1) {
          const q = shapes[i].pts[(n + 1) % shapes[i].pts.length];
          g.moveTo(X(p[0]), Z(p[1]));
          g.lineTo(X(q[0]), Z(q[1]));
        }
      });
    }
    g.strokeStyle = 'rgba(128,198,220,.6)';
    g.lineWidth = big ? 2 : 1.5;
    g.stroke();
    g.restore();
  }
  // Quiet Thai-gold dotted safe-direction whisper line when player stands inside a soon/shut zone
  if (meX !== undefined && meZ !== undefined && safeX !== undefined && safeZ !== undefined) {
    const sx = X(meX); const sy = Z(meZ);
    const tx = X(safeX); const ty = Z(safeZ);
    const len = Math.hypot(tx - sx, ty - sy);
    if (len > 14) {
      g.save();
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(tx, ty);
      g.strokeStyle = 'rgba(244,184,51,.52)';
      g.lineWidth = big ? 1.8 : 1.4;
      g.setLineDash(big ? [6, 7] : [4, 5]);
      g.lineDashOffset = -t * 22;
      g.stroke();
      const ang = Math.atan2(ty - sy, tx - sx);
      const ax = sx + Math.cos(ang) * Math.min(len, big ? 48 : 34);
      const ay = sy + Math.sin(ang) * Math.min(len, big ? 48 : 34);
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(ax + Math.cos(ang) * 5, ay + Math.sin(ang) * 5);
      g.lineTo(ax + Math.cos(ang + 2.4) * 5, ay + Math.sin(ang + 2.4) * 5);
      g.lineTo(ax + Math.cos(ang - 2.4) * 5, ay + Math.sin(ang - 2.4) * 5);
      g.closePath();
      g.fillStyle = 'rgba(244,184,51,.78)';
      g.fill();
      g.restore();
    }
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
    const soon = z && (z.soon >> i) & 1 && !d.sea;
    g.font = `${d.sea ? 'italic 500' : '700'} ${Math.round(S / 50)}px "Field", sans-serif`;
    g.lineWidth = 5;
    g.strokeStyle = shut ? 'rgba(38,52,68,.6)' : 'rgba(250,243,222,.86)';
    const x = X(d.x);
    const y = Z(d.z);
    if (x < -60 || y < -20 || x > S + 60 || y > S + 20) return;
    g.strokeText(name(d.name), x, y);
    g.fillStyle = shut ? 'rgba(222,232,236,.75)' : INK;
    g.fillText(name(d.name), x, y);
    if (soon && z) {
      const sec = Math.max(0, Math.ceil(z.t));
      const tag = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      g.font = `600 ${Math.round(S / 66)}px "Field", sans-serif`;
      g.lineWidth = 3.5;
      g.strokeStyle = 'rgba(10,24,30,.72)';
      g.strokeText(tag, x, y + S / 44);
      g.fillStyle = '#f6c453';
      g.fillText(tag, x, y + S / 44);
    }
  });
}
