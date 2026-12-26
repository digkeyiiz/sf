import type { World } from './world.ts';

/** Road network as a graph so bots can drive from town to town. */
interface Graph { x: number[]; z: number[]; e: Array<Array<[number, number]>> }
const cache = new WeakMap<World, Graph>();

function graph(w: World): Graph {
  const hit = cache.get(w);
  if (hit) return hit;
  const g: Graph = { x: [], z: [], e: [] };
  const own: number[] = [];
  w.roads.forEach((rd, r) => {
    const n = rd.pts.length / 2;
    let prev = -1;
    for (let i = 0; i < n; i += 4) {
      const k = Math.min(i, n - 1);
      const id = g.x.length;
      g.x.push(rd.pts[k * 2]);
      g.z.push(rd.pts[k * 2 + 1]);
      g.e.push([]);
      own.push(r);
      if (prev >= 0) {
        const d = Math.hypot(g.x[id] - g.x[prev], g.z[id] - g.z[prev]);
        g.e[id].push([prev, d]);
        g.e[prev].push([id, d]);
      }
      prev = id;
    }
  });
  for (let i = 0; i < g.x.length; i++) for (let j = i + 1; j < g.x.length; j++) {
    if (own[i] === own[j]) continue;
    const d = Math.hypot(g.x[i] - g.x[j], g.z[i] - g.z[j]);
    if (d < 11) {
      g.e[i].push([j, d + 2]);
      g.e[j].push([i, d + 2]);
    }
  }
  cache.set(w, g);
  return g;
}

export function roadRoute(w: World, x0: number, z0: number, x1: number, z1: number): Array<{ x: number; z: number }> {
  const g = graph(w);
  const near = (x: number, z: number) => {
    let b = 0;
    let bd = 1e9;
    for (let i = 0; i < g.x.length; i++) {
      const d = (g.x[i] - x) ** 2 + (g.z[i] - z) ** 2;
      if (d < bd) {
        bd = d;
        b = i;
      }
    }
    return b;
  };
  const s = near(x0, z0);
  const e = near(x1, z1);
  const D = new Float64Array(g.x.length).fill(1e9);
  const F = new Int32Array(g.x.length).fill(-1);
  const heap: Array<[number, number]> = [[0, s]];
  D[s] = 0;
  while (heap.length) {
    let m = 0;
    for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;
    const [d, k] = heap[m];
    heap[m] = heap[heap.length - 1];
    heap.pop();
    if (k === e) break;
    if (d > D[k]) continue;
    for (const [q, c] of g.e[k]) if (d + c < D[q]) {
      D[q] = d + c;
      F[q] = k;
      heap.push([D[q], q]);
    }
  }
  const out: Array<{ x: number; z: number }> = [];
  for (let k = e; k >= 0; k = F[k]) out.push({ x: g.x[k], z: g.z[k] });
  out.reverse();
  // Thai traffic: keep left
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)];
    const b = out[Math.min(out.length - 1, i + 1)];
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return { x: p.x + ((b.z - a.z) / L) * 1.7, z: p.z - ((b.x - a.x) / L) * 1.7 };
  });
}
