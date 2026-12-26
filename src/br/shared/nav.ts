import type { World } from './world.ts';
import { roomFor } from './movement.ts';

const FAR = 0xffff;
/** Cell size: half a metre finds every doorway, whichever way it is turned. */
const S = 0.5;
/**
 * Where a person can walk inside one square of the island, floor by floor: streets, rooms, stairs, balconies, roofs.
 * One field of distances serves a whole crowd: `flood` starts at every living survivor at once, and each of the infected
 * only has to look which neighbour is closer.
 */
export class Nav {
  readonly n: number;
  readonly x0: number;
  readonly z0: number;
  /** first node of a column, nodes of a column lie next to each other from the ground up */
  start!: Int32Array;
  y!: Float32Array;
  cx!: Int16Array;
  cz!: Int16Array;
  /** eight neighbours of every node, -1 where there is no way */
  nb!: Int32Array;
  /** extra cost of hugging a wall */
  rub!: Uint8Array;
  /** can be reached from the street */
  open!: Uint8Array;
  count = 0;
  ready = false;
  /** What is left of the survey when it is done in slices: every `next()` is a fraction of a millisecond. */
  job: Generator<void, void, void> | null;
  /** `clip` leaves out what lies further from the middle than these half widths; `slices` puts the survey off, see `job`. */
  constructor(w: World, x: number, z: number, half: number, street: { x: number; z: number }, clip: [number, number] = [half, half], slices = false) {
    this.n = Math.round((half * 2) / S);
    this.x0 = x - half;
    this.z0 = z - half;
    this.job = this.survey(w, x, z, street, clip);
    if (!slices) while (!this.job.next().done);
  }
  private *survey(w: World, x: number, z: number, street: { x: number; z: number }, clip: [number, number]): Generator<void, void, void> {
    const { n, x0, z0 } = this;
    this.start = new Int32Array(n * n + 1);
    const ys: number[] = [];
    const xs: number[] = [];
    const zs: number[] = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      this.start[j * n + i] = ys.length;
      if (i % 12 === 0) yield;
      const px = x0 + (i + 0.5) * S;
      const pz = z0 + (j + 0.5) * S;
      if (Math.abs(px - x) > clip[0] || Math.abs(pz - z) > clip[1]) continue;
      const land = w.heightAt(px, pz);
      if (land < 0.2) continue;
      const col: number[] = [];
      let top = land + 42;
      let above = 1e9;
      for (let k = 0; k < 48; k++) {
        const g = w.groundAt(px, pz, top, 0.12);
        // the lawn a hand's breadth under a floor slab is no storey of its own
        if (above - g > 0.6 && roomFor(w, px, g + 0.38, pz, 1.36, 0.2)) col.push(g);
        above = g;
        if (g <= land + 0.01) break;
        top = g - 0.4;
      }
      for (let k = col.length - 1; k >= 0; k--) {
        ys.push(col[k]);
        xs.push(i);
        zs.push(j);
      }
    }
    this.start[n * n] = ys.length;
    const N = (this.count = ys.length);
    this.y = Float32Array.from(ys);
    this.cx = Int16Array.from(xs);
    this.cz = Int16Array.from(zs);
    this.nb = new Int32Array(N * 8).fill(-1);
    this.rub = new Uint8Array(N);
    this.open = new Uint8Array(N);
    for (let a = 0; a < N; a++) for (let d = 0; d < 4; d++) {
      if (!d && a % 24 === 0) yield;
      // half of the directions, the other half is the same way back
      const i = xs[a] + DX[d];
      const j = zs[a] + DZ[d];
      if (i < 0 || j < 0 || i >= n || j >= n) continue;
      const c = j * n + i;
      let to = -1;
      for (let b = this.start[c]; b < this.start[c + 1]; b++) {
        if (Math.abs(ys[b] - ys[a]) > 0.8 || (to >= 0 && Math.abs(ys[b] - ys[a]) >= Math.abs(ys[to] - ys[a]))) continue;
        if (this.way(w, a, b)) to = b;
      }
      if (to < 0) continue;
      // two floors must not share one way back
      const was = this.nb[to * 8 + d + 4];
      if (was >= 0 && Math.abs(ys[was] - ys[to]) <= Math.abs(ys[a] - ys[to])) continue;
      if (was >= 0) this.nb[was * 8 + d] = -1;
      this.nb[a * 8 + d] = to;
      this.nb[to * 8 + d + 4] = a;
    }
    for (let a = 0; a < N; a++) {
      let k = 0;
      for (let d = 0; d < 8; d++) if (this.nb[a * 8 + d] >= 0) k++;
      this.rub[a] = k === 8 ? 0 : k > 5 ? 3 : 5;
    }
    this.dist = new Uint16Array(N).fill(FAR);
    this.scratch = new Uint16Array(N).fill(FAR);
    const s = this.node(street.x, w.heightAt(street.x, street.z), street.z, true);
    if (s >= 0) {
      this.run(this.scratch, [s]);
      for (let a = 0; a < N; a++) this.open[a] = this.scratch[a] < FAR ? 1 : 0;
    }
    this.ready = true;
    this.job = null;
  }
  /** Feelers between two neighbouring cells: no gap to fall through, no beam to hit. */
  private way(w: World, a: number, b: number): boolean {
    const ax = this.x0 + (this.cx[a] + 0.5) * S;
    const az = this.z0 + (this.cz[a] + 0.5) * S;
    const bx = this.x0 + (this.cx[b] + 0.5) * S;
    const bz = this.z0 + (this.cz[b] + 0.5) * S;
    let y = this.y[a];
    for (const k of [0.5, 1]) {
      const px = ax + (bx - ax) * k;
      const pz = az + (bz - az) * k;
      const g = w.groundAt(px, pz, y + 0.52, 0.16);
      if (Math.abs(g - y) > 0.52 || !roomFor(w, px, g + 0.38, pz, 1.34, 0.2)) return false;
      y = g;
    }
    return Math.abs(y - this.y[b]) < 0.36;
  }
  /** The node a pair of boots stands on; `near` also looks around when the spot itself is no place to stand. */
  node(x: number, y: number, z: number, near = false): number {
    const n = this.n;
    const i = Math.floor((x - this.x0) / S);
    const j = Math.floor((z - this.z0) / S);
    let best = -1;
    let bd = 1e9;
    const R = near ? 6 : 2;
    for (let r = 0; r <= R && best < 0; r++) for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) {
      if (Math.max(Math.abs(p), Math.abs(q)) !== r) continue;
      const u = i + p;
      const v = j + q;
      if (u < 0 || v < 0 || u >= n || v >= n) continue;
      const c = v * n + u;
      for (let a = this.start[c]; a < this.start[c + 1]; a++) {
        if (near && this.ready && !this.open[a]) continue;
        const dy = Math.abs(this.y[a] - y);
        const d = dy * 2 + Math.hypot(this.x0 + (u + 0.5) * S - x, this.z0 + (v + 0.5) * S - z);
        if (dy < 1.3 && d < bd) {
          bd = d;
          best = a;
        }
      }
    }
    return best;
  }
  dist!: Uint16Array;
  private scratch!: Uint16Array;
  private ring: number[][] = Array.from({ length: 32 }, () => []);
  /** Distances in twentieths of a metre from the given nodes; buckets instead of a heap, every node is touched once. */
  private run(out: Uint16Array, from: number[], until = -1) {
    out.fill(FAR);
    const R = this.ring;
    for (const r of R) r.length = 0;
    for (const s of from) if (s >= 0) {
      out[s] = 0;
      R[0].push(s);
    }
    let left = from.length;
    for (let d = 0; left > 0 && d < FAR - 40; d++) {
      const b = R[d & 31];
      for (let q = 0; q < b.length; q++) {
        const a = b[q];
        left--;
        if (out[a] !== d) continue;
        if (a === until) return;
        for (let k = 0; k < 8; k++) {
          const m = this.nb[a * 8 + k];
          if (m < 0) continue;
          const g = d + (k & 1 ? 14 : 10) + this.rub[m];
          if (g < out[m]) {
            out[m] = g;
            R[g & 31].push(m);
            left++;
          }
        }
      }
      b.length = 0;
    }
  }
  flood(from: Array<{ x: number; y: number; z: number }>) {
    this.run(this.dist, from.map((p) => this.node(p.x, p.y, p.z, true)).filter((a) => a >= 0));
  }
  /** Metres left to the nearest survivor along the ground, or Infinity. */
  left(a: number) {
    return a < 0 || this.dist[a] === FAR ? Infinity : this.dist[a] / 20;
  }
  /** The next node downhill on the last flood. */
  next(a: number): number {
    let best = -1;
    let bd = this.dist[a];
    for (let k = 0; k < 8; k++) {
      const m = this.nb[a * 8 + k];
      if (m >= 0 && this.dist[m] < bd) {
        bd = this.dist[m];
        best = m;
      }
    }
    return best;
  }
  at(a: number) {
    return { x: this.x0 + (this.cx[a] + 0.5) * S, y: this.y[a], z: this.z0 + (this.cz[a] + 0.5) * S };
  }
  /** Corners of the way from one point to another, [] when there is none. */
  path(ax: number, ay: number, az: number, bx: number, by: number, bz: number): Array<{ x: number; z: number }> {
    const a = this.node(ax, ay, az, true);
    const b = this.node(bx, by, bz, true);
    if (a < 0 || b < 0 || a === b) return [];
    const D = this.scratch;
    this.run(D, [b], a);
    if (D[a] === FAR) return [];
    const out: Array<{ x: number; z: number }> = [];
    let q = a;
    let dir = -1;
    for (let guard = 0; q !== b && guard < 2400; guard++) {
      let best = -1;
      let bd = D[q];
      let bk = -1;
      for (let k = 0; k < 8; k++) {
        const m = this.nb[q * 8 + k];
        if (m >= 0 && D[m] < bd) {
          bd = D[m];
          best = m;
          bk = k;
        }
      }
      if (best < 0) break;
      if (bk !== dir && q !== a) out.push({ x: this.x0 + (this.cx[q] + 0.5) * S, z: this.z0 + (this.cz[q] + 0.5) * S });
      dir = bk;
      q = best;
    }
    out.push({ x: bx, z: bz });
    return out;
  }
}
const DX = [1, 1, 0, -1, -1, -1, 0, 1];
const DZ = [0, 1, 1, 1, 0, -1, -1, -1];
