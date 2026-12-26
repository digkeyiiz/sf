import type { World } from './world.ts';
import { roomFor } from './movement.ts';

/**
 * The bunker field: a walled training ground on the island, used by the red against blue mode. Everything on it is
 * placed twice, turned by half a circle, so neither side has the better half.
 */
export const ARENA = { x: -95, z: -285, y: 12, hw: 54, hd: 34 } as const;
export const SIDE = ['แดง', 'น้ำเงิน'] as const;
export const SIDE_HEX = ['#e8503a', '#4a93f0'] as const;

/** Places worth holding, for one half: x, z and where to look from there (local, metres). */
const HOLD: Array<[number, number, number, number]> = [
  [-6.4, -2.6, 20, -6], [-4, 3.6, 10, 24], [-3, -3.4, 8, -24], [-21, -19, 14, -19], [-19, -20.4, 4, -33], [-30.6, -12, 0, -14], [-24.8, 10, 10, 8], [-14.9, -8, 10, -10], [-12, 13, 14, 20],
  [-34.8, 20, 0, 24], [-18.8, 0, 10, 2], [-26, 29, 14, 28], [-16, 24.5, 20, 25], [-33, 8.8, 0, 12], [-9, -27, 24, -28],
];
export const HOLDS = [...HOLD, ...HOLD.map(([x, z, a, b]) => [-x, -z, -a, -b] as [number, number, number, number])].map(([x, z, a, b], i) => ({ x: ARENA.x + x, z: ARENA.z + z, lx: ARENA.x + a, lz: ARENA.z + b, side: i < HOLD.length ? 0 : 1 }));

/** Where a side comes in. */
export const spawnsOf = (team: number) => [-26, -19, -12, -5, 5, 12, 19, 26].map((z, i) => ({ x: ARENA.x + (team ? 1 : -1) * (49.5 - (i % 2) * 2.4), z: ARENA.z + z, yaw: team ? Math.PI / 2 : -Math.PI / 2 }));
export const inHome = (team: number, x: number) => (team ? x - ARENA.x : ARENA.x - x) > 41;

const W = ARENA.hw * 2;
const H = ARENA.hd * 2;
/** One-metre walking grid of the field: 0 free, 1 blocked, 2 free but hugging a wall. */
export class Grid {
  c = new Uint8Array(W * H);
  private g = new Float32Array(W * H);
  private from = new Int32Array(W * H);
  private mark = new Int32Array(W * H);
  private run = 0;
  private heap: number[] = [];
  private done = new Int32Array(W * H);
  constructor(w: World) {
    const { c } = this;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = ARENA.x - ARENA.hw + i + 0.5;
      const z = ARENA.z - ARENA.hd + j + 0.5;
      const y = w.groundAt(x, z, ARENA.y + 0.62, 0.2);
      c[j * W + i] = Math.abs(y - ARENA.y) < 0.6 && roomFor(w, x, y + 0.02, z, 1.75, 0.33) ? 0 : 1;
    }
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (!c[k] && (c[k - 1] === 1 || c[k + 1] === 1 || c[k - W] === 1 || c[k + W] === 1)) c[k] = 2;
    }
  }
  cell(x: number, z: number): number {
    const i = Math.max(0, Math.min(W - 1, Math.floor(x - ARENA.x + ARENA.hw)));
    const j = Math.max(0, Math.min(H - 1, Math.floor(z - ARENA.z + ARENA.hd)));
    const k = j * W + i;
    if (this.c[k] !== 1) return k;
    // standing right against something: the nearest free cell
    for (let r = 1; r < 5; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
      const p = i + a;
      const q = j + b;
      if (p >= 0 && q >= 0 && p < W && q < H && this.c[q * W + p] !== 1) return q * W + p;
    }
    return -1;
  }
  /** heap of [cost, cell] pairs, flattened */
  private push(f: number, k: number) {
    const h = this.heap;
    let i = h.length / 2;
    h.push(f, k);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p * 2] <= f) break;
      h[i * 2] = h[p * 2];
      h[i * 2 + 1] = h[p * 2 + 1];
      h[p * 2] = f;
      h[p * 2 + 1] = k;
      i = p;
    }
  }
  private pop(): number {
    const h = this.heap;
    const r = h[1];
    const k = h.pop()!;
    const f = h.pop()!;
    const n = h.length / 2;
    if (n) for (let i = 0; ;) {
      let m = i * 2 + 1;
      if (m + 1 < n && h[m * 2 + 2] < h[m * 2]) m++;
      if (m >= n || f <= h[m * 2]) {
        h[i * 2] = f;
        h[i * 2 + 1] = k;
        break;
      }
      h[i * 2] = h[m * 2];
      h[i * 2 + 1] = h[m * 2 + 1];
      i = m;
    }
    return r;
  }
  private open(a: number, b: number): boolean {
    let x = a % W;
    let z = Math.floor(a / W);
    const dx = (b % W) - x;
    const dz = Math.floor(b / W) - z;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) * 2);
    for (let i = 1; i < n; i++) if (this.c[Math.round(z + (dz * i) / n) * W + Math.round(x + (dx * i) / n)]) return false;
    return true;
  }
  /** Way from one point to another as a few corners, or [] when there is none. `jig` makes equal ways differ. */
  path(x0: number, z0: number, x1: number, z1: number, jig = 0): Array<{ x: number; z: number }> {
    const a = this.cell(x0, z0);
    const b = this.cell(x1, z1);
    if (a < 0 || b < 0 || a === b) return [];
    const id = ++this.run;
    const bx = b % W;
    const bz = Math.floor(b / W);
    this.heap.length = 0;
    this.g[a] = 0;
    this.from[a] = -1;
    this.mark[a] = id;
    this.push(0, a);
    let ok = false;
    while (this.heap.length) {
      const k = this.pop();
      if (this.done[k] === id) continue;
      this.done[k] = id;
      if (k === b) {
        ok = true;
        break;
      }
      const i = k % W;
      const j = Math.floor(k / W);
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
        if (!p && !q) continue;
        const u = i + p;
        const v = j + q;
        if (u < 0 || v < 0 || u >= W || v >= H) continue;
        const m = v * W + u;
        if (this.c[m] === 1 || (p && q && (this.c[j * W + u] === 1 || this.c[v * W + i] === 1))) continue;
        const g = this.g[k] + (p && q ? 1.42 : 1) * (this.c[m] === 2 ? 1.5 : 1) * (1 + 0.5 * Math.abs(Math.sin(m * 12.9898 + jig * 78.233)) * (jig ? 1 : 0));
        if (this.done[m] === id || (this.mark[m] === id && this.g[m] <= g)) continue;
        this.mark[m] = id;
        this.g[m] = g;
        this.from[m] = k;
        this.push(g + Math.hypot(u - bx, v - bz), m);
      }
    }
    if (!ok) return [];
    const cells: number[] = [];
    for (let k = b; k >= 0; k = this.from[k]) cells.push(k);
    cells.reverse();
    const out: Array<{ x: number; z: number }> = [];
    for (let i = 0; i < cells.length - 1;) {
      let e = Math.min(cells.length - 1, i + 24);
      while (e > i + 1 && !this.open(cells[i], cells[e])) e--;
      i = e;
      out.push({ x: ARENA.x - ARENA.hw + (cells[i] % W) + 0.5, z: ARENA.z - ARENA.hd + Math.floor(cells[i] / W) + 0.5 });
    }
    return out;
  }
}
let grid: Grid | null = null;
let of: World | null = null;
export function gridOf(w: World): Grid {
  if (!grid || of !== w) grid = new Grid((of = w));
  return grid;
}
