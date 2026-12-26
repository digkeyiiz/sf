import { DISTRICTS, districtShape } from '../shared/island';
import { HALF } from '../shared/world';
import { PINS, type PinKind } from '../shared/pins';
import type { Flat } from './islandMap';
import { ROUNDS, type Zone } from '../shared/storm';

const shapes = DISTRICTS.map((_, i) => districtShape(i));
export const outline = (i: number) => shapes[i];

/** Non-intrusive storm chart overlay: translucent indigo wash for closed districts, sweeping amber mist + marching gold rim for approaching storm, and a quiet safe-direction guide. */
export function drawStorm(g: CanvasRenderingContext2D, X: (v: number) => number, Z: (v: number) => number, z: Zone, S: number, t: number, big: boolean, u: number, meX?: number, meZ?: number, safeX?: number, safeZ?: number) {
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
    g.fillStyle = 'rgba(16,30,46,.56)';
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(195,224,236,.24)';
    g.lineWidth = (big ? 1 : 0.9) * u;
    const step = (big ? 15 : 6.5) * u;
    const off = (t * 20 * u) % step;
    g.beginPath();
    for (let a = -S; a < S; a += step) {
      g.moveTo(a + off + S * 0.36, 0);
      g.lineTo(a + off, S);
    }
    g.setLineDash([9 * u, 11 * u]);
    g.lineDashOffset = -t * 62 * u;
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
    g.lineWidth = (big ? 2.4 : 0.8) * u;
    g.setLineDash(big ? [7 * u, 6 * u] : [3 * u, 3 * u]);
    g.lineDashOffset = -t * 14;
    g.stroke();
    g.restore();
  }
  // Active closing border rim
  if (z.k < 1) {
    g.beginPath();
    for (let i = 0; i < DISTRICTS.length; i++) if (!((z.shut >> i) & 1)) path(i, z.k);
    g.strokeStyle = 'rgba(132,202,224,.78)';
    g.lineWidth = (big ? 2.4 : 1) * u;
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
    g.lineWidth = (big ? 2 : 0.9) * u;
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
      g.lineWidth = (big ? 2 : 0.8) * u;
      g.setLineDash(big ? [6 * u, 7 * u] : [3 * u, 3 * u]);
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
const LIGHT = '#fff7e2';
const DARK = 'rgba(5,20,25,.78)';
export const FONT = '"Field", "Noto Sans Thai", sans-serif';
/** Words on a photograph: light, with a soft dark edge all round. */
export function word(g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col = LIGHT, weight = 600, edge = DARK) {
  g.font = `${weight} ${px}px ${FONT}`;
  g.lineWidth = Math.max(2.5, px * 0.24);
  g.lineJoin = 'round';
  g.strokeStyle = edge;
  g.strokeText(s, x, y);
  g.fillStyle = col;
  g.fillText(s, x, y);
}
/** Squares of 256 m with letters and numbers, so a spot can be said out loud. */
export const cellName = (x: number, z: number) => `${'ABCDEFGH'[Math.min(7, Math.max(0, Math.floor((x + HALF) / 256)))]}${Math.min(8, Math.max(1, Math.floor((z + HALF) / 256) + 1))}`;
export function drawGrid(g: CanvasRenderingContext2D, { X, Z, W, H, u }: Flat) {
  g.save();
  g.strokeStyle = 'rgba(255,247,226,.13)';
  g.lineWidth = u;
  g.beginPath();
  for (let i = 0; i <= 8; i++) {
    const x = Math.round(X(i * 256 - HALF)) + 0.5;
    const z = Math.round(Z(i * 256 - HALF)) + 0.5;
    g.moveTo(x, Math.max(0, Z(-HALF)));
    g.lineTo(x, Math.min(H, Z(HALF)));
    g.moveTo(Math.max(0, X(-HALF)), z);
    g.lineTo(Math.min(W, X(HALF)), z);
  }
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.globalAlpha = 0.72;
  const px = 12.5 * u;
  for (let i = 0; i < 8; i++) {
    const x = X(i * 256 + 128 - HALF);
    const z = Z(i * 256 + 128 - HALF);
    if (x > 0 && x < W) word(g, 'ABCDEFGH'[i], x, Math.max(0, Z(-HALF)) + 13 * u, px);
    if (z > 0 && z < H) word(g, String(i + 1), Math.max(0, X(-HALF)) + 13 * u, z, px);
  }
  g.restore();
}
/** Borders and names of the districts, for the large map; closer in, the names of the places. */
export function drawDistricts(g: CanvasRenderingContext2D, f: Flat, k: number, z: Zone | null, places: ReadonlyArray<{ x: number; z: number; name: string }>, name: (s: string) => string) {
  const { X, Z, W, H, u } = f;
  const css = k / u;
  g.save();
  g.strokeStyle = 'rgba(255,247,226,.34)';
  g.lineWidth = 1.2 * u;
  g.setLineDash([7 * u, 6 * u]);
  for (const s of shapes) {
    g.beginPath();
    s.pts.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](X(a), Z(b)));
    g.closePath();
    g.stroke();
  }
  g.restore();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const near = Math.max(0, Math.min(1, (css - 1.15) / 0.4));
  const big = Math.min(19, 11.5 + css * 6) * u;
  DISTRICTS.forEach((d, i) => {
    const x = X(d.x);
    const y = Z(d.z);
    if (x < -80 * u || y < -30 * u || x > W + 80 * u || y > H + 30 * u) return;
    const shut = z && (z.shut >> i) & 1;
    const soon = z && (z.soon >> i) & 1 && !d.sea;
    g.globalAlpha = d.sea ? 1 : 1 - near;
    if (g.globalAlpha > 0.02) word(g, name(d.name), x, y, big, shut ? 'rgba(206,222,230,.8)' : d.sea ? '#d5f0f2' : LIGHT, d.sea ? 500 : 700);
    g.globalAlpha = 1;
    if (soon) {
      const sec = Math.max(0, Math.ceil(z!.t));
      word(g, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, x, y + big * 1.15, big * 0.92, '#ffd065');
    }
  });
  if (near <= 0) return;
  g.globalAlpha = near;
  for (const q of places) {
    const x = X(q.x);
    const y = Z(q.z) - 26 * u;
    if (x > -90 * u && y > -20 * u && x < W + 90 * u && y < H + 20 * u) word(g, name(q.name), x, y, 15.5 * u, '#ffe9b0');
  }
  g.globalAlpha = 1;
}
const icon = PINS.map((p) => (typeof Path2D === 'undefined' ? null : new Path2D(p.d)));
/** A marker: the ring says whose it is, the picture what it means. Its point stands on the spot. */
export function drawPin(g: CanvasRenderingContext2D, x: number, y: number, e: PinKind, ring: string, u: number, tag = '') {
  const r = 12 * u;
  const cy = y - 23 * u;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.34)';
  g.beginPath();
  g.ellipse(x, y, 6 * u, 2.6 * u, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(x, cy, r, Math.PI * 0.82, Math.PI * 2.18);
  g.lineTo(x, y);
  g.closePath();
  g.fillStyle = '#0b2428';
  g.strokeStyle = 'rgba(3,14,18,.8)';
  g.lineWidth = 5 * u;
  g.lineJoin = 'round';
  g.stroke();
  g.strokeStyle = ring;
  g.lineWidth = 2.6 * u;
  g.stroke();
  g.fill();
  const i = icon[e];
  if (i) {
    const s = (r * 1.42) / 24;
    g.translate(x - 12 * s, cy - 12 * s);
    g.scale(s, s);
    g.strokeStyle = PINS[e].hue;
    g.lineWidth = 2.3;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(i);
  }
  g.restore();
  if (tag) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    word(g, tag, x, cy - 22 * u, 12.5 * u);
  }
}
/** A bar of round length, bottom left. */
export function drawScale(g: CanvasRenderingContext2D, k: number, x: number, y: number, u: number, unit: string) {
  const m = [25, 50, 100, 200, 500].find((v) => v * k > 70 * u) ?? 500;
  g.save();
  for (const [w, c] of [[4.5, DARK], [2, LIGHT]] as const) {
    g.strokeStyle = c;
    g.lineWidth = w * u;
    g.beginPath();
    g.moveTo(x, y - 6 * u);
    g.lineTo(x, y);
    g.lineTo(x + m * k, y);
    g.lineTo(x + m * k, y - 6 * u);
    g.stroke();
  }
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  word(g, `${m} ${unit}`, x + 6 * u, y - 7 * u, 12.5 * u);
  g.restore();
}
