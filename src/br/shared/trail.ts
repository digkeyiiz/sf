import { clamp } from './rng.ts';
import type { World } from './world.ts';

/** Coarse walking map, 16 m a cell: keeps bots out of the bay, off the limestone and away from cliffs on long walks. */
const S = 16;
const N = 128;
const maps = new WeakMap<World, Float32Array>();
function costOf(w: World): Float32Array {
  const hit = maps.get(w);
  if (hit) return hit;
  const c = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let v = 1;
    let wet = 0;
    let lo = 1e9;
    let hi = -1e9;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const x = (i + 0.17 + a * 0.33) * S - 1024;
      const z = (j + 0.17 + b * 0.33) * S - 1024;
      const h = w.heightAt(x, z);
      if (h < -0.8) wet++;
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
      w.forCyls(x, z, x, z, (k) => {
        if (w.cyl[k * 6 + 5] === 3 && w.cyl[k * 6 + 2] > 4 && Math.hypot(w.cyl[k * 6] - x, w.cyl[k * 6 + 1] - z) < w.cyl[k * 6 + 2] + 2) v = 1e4;
      });
    }
    v += Math.max(0, (hi - lo) / S - 0.35) * 14;
    // a creek can be swum, the bay cannot
    if (wet) v += wet > 5 ? 40 : wet * 3;
    c[j * N + i] = v;
  }
  maps.set(w, c);
  return c;
}

const g = new Float32Array(N * N);
const from = new Int32Array(N * N);
const run = new Int32Array(N * N);
const done = new Int32Array(N * N);
let id = 0;
/** Way points between two spots, without the start. Empty when the straight line is as good. */
export function trail(w: World, x0: number, z0: number, x1: number, z1: number): Array<{ x: number; z: number }> {
  const C = costOf(w);
  const cell = (v: number) => clamp(Math.floor((v + 1024) / S), 0, N - 1);
  const s = cell(z0) * N + cell(x0);
  const e = cell(z1) * N + cell(x1);
  if (s === e || straight(C, x0, z0, x1, z1)) return [];
  id++;
  const ex = e % N;
  const ez = Math.floor(e / N);
  const heap: number[] = [];
  const key: number[] = [];
  const push = (k: number, f: number) => {
    let i = heap.length;
    heap.push(k);
    key.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (key[p] <= key[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      [key[p], key[i]] = [key[i], key[p]];
      i = p;
    }
  };
  const pop = () => {
    const t = heap[0];
    const lh = heap.pop()!;
    const lk = key.pop()!;
    if (heap.length) {
      heap[0] = lh;
      key[0] = lk;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        let m = i;
        if (l < heap.length && key[l] < key[m]) m = l;
        if (l + 1 < heap.length && key[l + 1] < key[m]) m = l + 1;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        [key[m], key[i]] = [key[i], key[m]];
        i = m;
      }
    }
    return t;
  };
  run[s] = id;
  g[s] = 0;
  from[s] = -1;
  push(s, 0);
  let ok = false;
  while (heap.length) {
    const k = pop();
    if (done[k] === id) continue;
    done[k] = id;
    if (k === e) {
      ok = true;
      break;
    }
    const kx = k % N;
    const kz = Math.floor(k / N);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dz) || kx + dx < 0 || kz + dz < 0 || kx + dx >= N || kz + dz >= N) continue;
      const q = k + dz * N + dx;
      if (done[q] === id) continue;
      if (dx && dz && (C[k + dx] > 1e3 || C[k + dz * N] > 1e3)) continue;
      const v = g[k] + (dx && dz ? 1.414 : 1) * (C[q] + C[k]) * 0.5;
      if (run[q] !== id || v < g[q]) {
        run[q] = id;
        g[q] = v;
        from[q] = k;
        push(q, v + Math.hypot(kx + dx - ex, kz + dz - ez));
      }
    }
  }
  if (!ok) return [];
  const cells: Array<{ x: number; z: number }> = [];
  for (let k = e; k >= 0; k = from[k]) cells.push({ x: ((k % N) + 0.5) * S - 1024, z: (Math.floor(k / N) + 0.5) * S - 1024 });
  cells.reverse();
  // pull the string tight
  const out: Array<{ x: number; z: number }> = [];
  let a = { x: x0, z: z0 };
  for (let i = 1; i < cells.length - 1; i++) if (!straight(C, a.x, a.z, cells[i + 1].x, cells[i + 1].z)) {
    out.push(cells[i]);
    a = cells[i];
  }
  return out;
}
function straight(C: Float32Array, x0: number, z0: number, x1: number, z1: number): boolean {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.ceil(L / 7);
  for (let i = 1; i < n; i++) {
    const x = clamp(Math.floor((x0 + ((x1 - x0) * i) / n + 1024) / S), 0, N - 1);
    const z = clamp(Math.floor((z0 + ((z1 - z0) * i) / n + 1024) / S), 0, N - 1);
    if (C[z * N + x] > 3.2) return false;
  }
  return true;
}
