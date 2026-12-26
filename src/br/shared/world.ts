import { ARENA } from './arena.ts';
import { Noise2, clamp, lerp, makeRng, smooth, type Rng } from './rng.ts';
import { MAT, makePrefab, type BuildingType, type Prefab } from './prefabs.ts';
import { HEAPS, LINKS, PLACES, PONDS, inKarst, landAt, mangroveAt, pillars, shoreAt } from './island.ts';

/**
 * One deterministic open world used by the renderer, the offline simulation and
 * the online server. Same seed => byte-identical terrain, buildings and trees.
 */
export const WORLD_SEED = 20261;
export const HALF = 1024; // metres
export const GN = 1025; // height samples per side
export const GS = (HALF * 2) / (GN - 1); // 2 m
export const SEA = 0;
export const SPECIES = ['oakA', 'oakB', 'ash', 'pineA', 'pineB', 'palmA', 'palmB', 'banana', 'bushA', 'bushB'] as const;
export const TRUNK_R = [0.42, 0.5, 0.36, 0.36, 0.3, 0.24, 0.22, 0, 0, 0];

export interface Poi {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
  h: number;
  hot: number; // how many choose it
  isle?: 1;
}
export interface Building {
  type: BuildingType | 'prop';
  x: number;
  y: number;
  z: number;
  q: number;
  prefab: Prefab;
  hw: number;
  hd: number;
}
export interface Road {
  pts: Float32Array; // x,z pairs
  width: number;
  paved: boolean;
}
export interface LootSpot { x: number; y: number; z: number; tier: number }
export interface NavDoor { ox: number; oz: number; ix: number; iz: number; spots: number[] }
export interface RayHit {
  t: number;
  x: number; y: number; z: number;
  nx: number; ny: number; nz: number;
  kind: 0 | 1 | 2 | 3; // terrain, structure, tree, rock
  mat: number;
}

/** Where a boat may put a team ashore: the spot on the sand, the way out to sea, a name for the map. */
export interface Landing { x: number; z: number; sx: number; sz: number; name: string }
const BEACHES = ['ท่าแพปลา', 'หาดไม้ล้ม', 'อ่าวปูลม', 'หาดเปลือกหอย', 'หาดทรายเงิน', 'หาดหินแตก', 'หาดสนเอน', 'อ่าวเรือจม', 'หาดโรงโม่', 'หาดนกยาง', 'แหลมลมโกรก', 'อ่าวพะยูนน้อย', 'หาดเตยทะเล', 'ท่าเรือเก่า', 'หาดคลื่นเบา', 'แหลมตะบูน', 'หาดผักบุ้งทะเล', 'ท่าตลาดคุ้ง', 'อ่าวแมงดา', 'ท่าลุงหมึก', 'หาดปลายฟ้า', 'อ่าวขาม', 'หาดลูกมะพร้าว', 'หาดสามก้อน'];

/** Height of the bare part of a palm trunk at scale 1: a palm sunk this far leaves only its fronds, which makes a nipa. */
const NIPA = 7.2;
/** The rounded top of a limestone pillar, above the flat top of its collider. */
export const crown = (r: number, d: number) => Math.sqrt(Math.max(0, 1 - (d / r) ** 2)) * Math.min(7, r * 0.34);

export class World {
  height = new Float32Array(GN * GN);
  /** RGBA: dirt/road weight, forest density, town wear, crop field */
  mask = new Uint8Array(GN * GN * 4);
  pois: Poi[] = [];
  roads: Road[] = [];
  buildings: Building[] = [];
  doors: NavDoor[] = [];
  lootSpots: LootSpot[] = [];
  /** species, x, y, z, yaw, scale */
  trees: Float32Array = new Float32Array(0);
  rocks: Float32Array = new Float32Array(0); // kind, x, y, z, yaw, scale
  /** stilt roots of the mangroves: x, y, z, yaw, scale; trunks of the plantation: x, y, z, yaw */
  roots: Float32Array = new Float32Array(0);
  /** limestone: x, z, radius, foot, top, seed */
  pillars: Float32Array = pillars();
  rubber: Float32Array = new Float32Array(0);
  landings: Landing[] = [];
  // colliders
  box: Float32Array = new Float32Array(0); // minx,miny,minz,maxx,maxy,maxz
  boxMat: Int8Array = new Int8Array(0);
  boxRound: Uint8Array = new Uint8Array(0); // collider stands in for a cylinder
  boxCount = 0;
  cyl: Float32Array = new Float32Array(0); // x,z,r,y0,y1,kind
  cylCount = 0;
  private cs = 16;
  private cn = Math.ceil((HALF * 2) / 16);
  private bStart: Int32Array = new Int32Array(0);
  private bList: Int32Array = new Int32Array(0);
  private cStart: Int32Array = new Int32Array(0);
  private cList: Int32Array = new Int32Array(0);
  private stamp = new Int32Array(0);
  private stampId = 0;
  private noise: Noise2;
  private rects: Array<[number, number, number, number]> = [];

  seed: number;

  constructor(seed = WORLD_SEED) {
    this.seed = seed;
    this.noise = new Noise2(seed);
    this.genHeight();
    this.genRoads();
    this.levelArena();
    this.genBuildings();
    this.dress();
    this.genArena();
    this.genNature();
    this.buildGrid();
    this.genLandings();
  }

  /** A copy that came through a message has the data and none of the methods. */
  static revive(w: World): World {
    Object.setPrototypeOf(w, World.prototype);
    Object.setPrototypeOf(w.noise, Noise2.prototype);
    return w;
  }

  // ------------------------------------------------------------------ terrain
  private baseHeight(x: number, z: number): number {
    return landAt(this.noise, x, z);
  }

  private genHeight() {
    for (const p of PLACES) {
      let h = this.baseHeight(p.x, p.z);
      let s = 0;
      let c = 0;
      for (let a = 0; a < 12; a++) {
        const q = this.baseHeight(p.x + Math.cos(a * 0.5236) * p.r * 0.6, p.z + Math.sin(a * 0.5236) * p.r * 0.6);
        s += q;
        c++;
      }
      h = p.h ?? (p.id === 'radio' || p.id === 'quarry' ? h * 0.93 : p.id === 'mangrove' ? 0 : clamp((h + s / c) / 2, 3.1, 60));
      this.pois.push({ ...p, h });
    }
    const H = this.height;
    // the shape comes from samples 4 m apart; the points between are a smooth curve through their four neighbours
    for (let j = 0; j < GN; j += 2) for (let i = 0; i < GN; i += 2) H[j * GN + i] = this.baseHeight(i * GS - HALF, j * GS - HALF);
    const mid = (k: number, s: number, a: boolean, b: boolean) => (a && b ? (H[k - s] + H[k + s]) * 0.5625 - (H[k - 3 * s] + H[k + 3 * s]) * 0.0625 : (H[k - s] + H[k + s]) / 2);
    for (let j = 0; j < GN; j += 2) for (let i = 1; i < GN; i += 2) H[j * GN + i] = mid(j * GN + i, 1, i > 2, i < GN - 3);
    for (let j = 1; j < GN; j += 2) for (let i = 0; i < GN; i++) H[j * GN + i] = mid(j * GN + i, GN, j > 2, j < GN - 3);
    for (const p of this.pois) {
      if (p.id === 'mangrove') continue;
      this.around(p.x, p.z, p.r * 1.75, (k, x, z, d) => {
        const y = H[k];
        const edge = this.noise.at(x / 40, z / 40) * p.r * 0.08;
        const q = 1 - smooth(p.r * 0.92, p.r * 1.7, d + edge);
        // near the sea the village ground eases into the beach instead of ending in a step
        H[k] = lerp(y, p.h, q * lerp(1, lerp(0.5, 1, smooth(-0.4, 3.2, y)), smooth(p.r * 0.86, p.r * 1.12, d)));
      });
    }
    for (const [px, pz, w, h] of PONDS) for (let j = Math.floor((pz - h - 8 + HALF) / GS); j <= (pz + h + 8 + HALF) / GS; j++) for (let i = Math.floor((px - w - 8 + HALF) / GS); i <= (px + w + 8 + HALF) / GS; i++) {
      const e = Math.max(Math.abs(i * GS - HALF - px) - w, Math.abs(j * GS - HALF - pz) - h);
      if (e < 5) H[j * GN + i] = lerp(-0.75, 2.2, smooth(-3, 1.5, e)) * (1 - smooth(1.5, 5, e)) + H[j * GN + i] * smooth(1.5, 5, e);
    }
    for (const [hx, hz, hr, hh] of HEAPS) for (let j = Math.floor((hz - hr + HALF) / GS); j <= (hz + hr + HALF) / GS; j++) for (let i = Math.floor((hx - hr + HALF) / GS); i <= (hx + hr + HALF) / GS; i++) {
      const q = Math.hypot(i * GS - HALF - hx, j * GS - HALF - hz) / hr;
      if (q < 1) H[j * GN + i] += hh * (1 - q) * (1 + 0.25 * q);
    }
    // talus: faces steeper than one grid cell can show would turn into a saw-tooth, so let them slump
    const lim = 1.35 * GS;
    for (let pass = 0; pass < 6; pass++) for (let j = 1; j < GN - 1; j++) for (let i = 1; i < GN - 1; i++) {
      const k = j * GN + i;
      for (const q of [k + 1, k + GN]) {
        const d = H[k] - H[q];
        const over = Math.abs(d) - lim;
        if (over <= 0) continue;
        const m = Math.sign(d) * over * 0.25;
        H[k] -= m;
        H[q] += m;
      }
    }
  }

  /** Every grid point within R of a spot: index, position, distance. */
  private around(cx: number, cz: number, R: number, fn: (k: number, x: number, z: number, d: number) => void) {
    const i1 = Math.min(GN - 1, Math.floor((cx + R + HALF) / GS));
    const j1 = Math.min(GN - 1, Math.floor((cz + R + HALF) / GS));
    for (let j = Math.max(0, Math.ceil((cz - R + HALF) / GS)); j <= j1; j++) for (let i = Math.max(0, Math.ceil((cx - R + HALF) / GS)); i <= i1; i++) {
      const x = i * GS - HALF;
      const z = j * GS - HALF;
      const d = Math.sqrt((x - cx) ** 2 + (z - cz) ** 2);
      if (d < R) fn(j * GN + i, x, z, d);
    }
  }

  heightAt(x: number, z: number): number {
    const fx = clamp((x + HALF) / GS, 0, GN - 1.001);
    const fz = clamp((z + HALF) / GS, 0, GN - 1.001);
    const i = fx | 0;
    const j = fz | 0;
    const u = fx - i;
    const v = fz - j;
    const H = this.height;
    const k = j * GN + i;
    const a = H[k];
    const b = H[k + 1];
    const c = H[k + GN];
    const d = H[k + GN + 1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  normalAt(x: number, z: number, out: { x: number; y: number; z: number }) {
    const e = 1.5;
    const dx = (this.heightAt(x + e, z) - this.heightAt(x - e, z)) / (2 * e);
    const dz = (this.heightAt(x, z + e) - this.heightAt(x, z - e)) / (2 * e);
    const l = 1 / Math.sqrt(dx * dx + dz * dz + 1);
    out.x = -dx * l;
    out.y = l;
    out.z = -dz * l;
    return out;
  }

  maskAt(x: number, z: number, ch: 0 | 1 | 2 | 3): number {
    const i = clamp(Math.round((x + HALF) / GS), 0, GN - 1);
    const j = clamp(Math.round((z + HALF) / GS), 0, GN - 1);
    return this.mask[(j * GN + i) * 4 + ch] / 255;
  }

  /** How much standing grass there is to lie down in, 0 to about 1.3 in a dry field: the same places where the picture has it. */
  brush(x: number, z: number): number {
    const y = this.heightAt(x, z);
    if (y < 2.6 || y > 82) return 0;
    const road = this.maskAt(x, z, 0);
    const bare = this.maskAt(x, z, 2);
    const wood = this.maskAt(x, z, 1);
    const crop = this.maskAt(x, z, 3);
    const g = (1 - smooth(0.1, 0.42, road)) * (1 - 0.93 * smooth(0.35, 0.8, bare)) * smooth(2.6, 4.6, y) * lerp(1, 0.6, smooth(0.45, 0.95, wood));
    return g * (0.75 + 0.55 * smooth(0.35, 0.65, crop));
  }

  // ------------------------------------------------------------------ roads
  private genRoads() {
    const C = 16;
    const N = (HALF * 2) / C;
    const cost = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) cost[j * N + i] = this.heightAt((i + 0.5) * C - HALF, (j + 0.5) * C - HALF);
    const shut = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) * C - HALF;
      const z = (j + 0.5) * C - HALF;
      if (inKarst(x, z, 14) || PONDS.some(([a, b, w, h]) => Math.abs(x - a) < w + 10 && Math.abs(z - b) < h + 10) || (Math.abs(x - ARENA.x) < ARENA.hw + 34 && Math.abs(z - ARENA.z) < ARENA.hd + 34)) shut[j * N + i] = 1;
    }
    const used = new Uint8Array(N * N);
    const find = (a: Poi, b: Poi): number[] => {
      const idx = (x: number, z: number) => Math.floor((z + HALF) / C) * N + Math.floor((x + HALF) / C);
      const s = idx(a.x, a.z);
      const e = idx(b.x, b.z);
      const g = new Float32Array(N * N).fill(1e9);
      const from = new Int32Array(N * N).fill(-1);
      const done = new Uint8Array(N * N);
      g[s] = 0;
      const heap: Array<[number, number]> = [[0, s]];
      const ex = e % N;
      const ez = Math.floor(e / N);
      while (heap.length) {
        // tiny binary heap
        const top = heap[0];
        const last = heap.pop()!;
        if (heap.length) {
          heap[0] = last;
          let i = 0;
          for (;;) {
            const l = i * 2 + 1;
            const r = l + 1;
            let m = i;
            if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
            if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
            if (m === i) break;
            [heap[i], heap[m]] = [heap[m], heap[i]];
            i = m;
          }
        }
        const k = top[1];
        if (done[k]) continue;
        done[k] = 1;
        if (k === e) break;
        const kx = k % N;
        const kz = Math.floor(k / N);
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dz) continue;
          const nx = kx + dx;
          const nz = kz + dz;
          if (nx < 1 || nz < 1 || nx >= N - 1 || nz >= N - 1) continue;
          const q = nz * N + nx;
          if (done[q]) continue;
          const L = Math.hypot(dx, dz) * C;
          const slope = Math.abs(cost[q] - cost[k]) / L;
          const wet = (cost[q] < 2 ? 14 : 0) + (cost[q] < 0.4 ? 60 : 0) + (shut[q] ? 90 : 0);
          const c = L * (1 + slope * slope * 260 + slope * 5 + wet) * (used[q] ? 0.45 : 1) * (0.9 + 0.25 * Math.abs(this.noise.at(nx / 5, nz / 5)));
          if (g[k] + c < g[q]) {
            g[q] = g[k] + c;
            from[q] = k;
            heap.push([g[q] + Math.hypot(nx - ex, nz - ez) * C * 0.45, q]);
            let i = heap.length - 1;
            while (i > 0) {
              const p = (i - 1) >> 1;
              if (heap[p][0] <= heap[i][0]) break;
              [heap[i], heap[p]] = [heap[p], heap[i]];
              i = p;
            }
          }
        }
      }
      const out: number[] = [];
      for (let k = e; k !== -1; k = from[k]) out.push(k);
      return out.reverse();
    };
    const poly = (pts: Array<[number, number]>, paved: boolean, width: number, smoothIt = true) => {
      let p = pts;
      if (smoothIt) for (let it = 0; it < 4; it++) {
        const n: Array<[number, number]> = [p[0]];
        for (let i = 0; i < p.length - 1; i++) {
          const [ax, az] = p[i];
          const [bx, bz] = p[i + 1];
          n.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
        }
        n.push(p[p.length - 1]);
        p = n;
      }
      const res: number[] = [p[0][0], p[0][1]];
      let carry = 0;
      const step = 3;
      for (let i = 0; i < p.length - 1; i++) {
        const [ax, az] = p[i];
        const [bx, bz] = p[i + 1];
        const L = Math.hypot(bx - ax, bz - az);
        let t = step - carry;
        while (t <= L) {
          res.push(ax + ((bx - ax) * t) / L, az + ((bz - az) * t) / L);
          t += step;
        }
        carry = L - (t - step);
      }
      this.roads.push({ pts: new Float32Array(res), paved, width });
    };
    const by = (id: string) => this.pois.find((p) => p.id === id)!;
    for (const [a, b, paved] of LINKS) {
      const cells = find(by(a), by(b));
      cells.forEach((k) => (used[k] = 1));
      const pts = cells.map((k) => [((k % N) + 0.5) * C - HALF, (Math.floor(k / N) + 0.5) * C - HALF] as [number, number]);
      pts[0] = [by(a).x, by(a).z];
      pts[pts.length - 1] = [by(b).x, by(b).z];
      const thin = pts.filter((_, i) => i === 0 || i === pts.length - 1 || i % 2 === 0);
      poly(thin, paved, paved ? 7.4 : 4.6);
    }
    const street = (id: string, x0: number, z0: number, x1: number, z1: number, paved = true, w = 7.4) => {
      const p = by(id);
      poly([[p.x + x0, p.z + z0], [p.x + x1, p.z + z1]], paved, w, false);
    };
    street('town', -96, 0, 112, 0);
    street('town', 0, -100, 0, 100);
    street('town', -84, -52, 72, -52, true, 6);
    street('port', -110, -40, 95, -40);
    street('port', -30, -40, -30, 90, true, 9);
    street('port', 62, -40, 62, 26);
    street('port', 62, 26, 110, 26);
    street('fish', -78, -14, 78, -14, false, 5);
    street('rubber', -84, 0, 84, 0, false, 5);
    street('rubber', 20, -60, 20, 60, false, 4.6);
    street('hospital', -62, 22, 62, 22, true, 6.4);
    street('school', -58, 26, 58, 26, true, 6);
    street('mill', -95, 20, 95, 20);
    street('mill', 20, 20, 20, -80, true, 7);
    street('prawn', -66, 0, 66, 0, false, 5);
    street('coco', -72, 0, 72, 0, false, 5);
    street('resort', -60, 0, 60, 0, false, 5);
    street('quarry', -55, 0, 55, 0, false, 6);

    // carve the road bed into the heightmap and paint the mask
    const D = new Float32Array(GN * GN).fill(1e9);
    const Y = new Float32Array(GN * GN);
    const W = new Float32Array(GN * GN);
    for (const rd of this.roads) {
      const n = rd.pts.length / 2;
      const y = new Float32Array(n);
      for (let i = 0; i < n; i++) y[i] = Math.max(this.heightAt(rd.pts[i * 2], rd.pts[i * 2 + 1]), 1.5);
      for (let pass = 0; pass < 3; pass++) {
        const s = y.slice();
        for (let i = 0; i < n; i++) {
          let a = 0;
          let c = 0;
          for (let k = -6; k <= 6; k++) {
            const q = i + k;
            if (q < 0 || q >= n) continue;
            a += s[q];
            c++;
          }
          y[i] = a / c;
        }
      }
      const R = rd.width / 2 + 13;
      for (let i = 0; i < n; i++) {
        const px = rd.pts[i * 2];
        const pz = rd.pts[i * 2 + 1];
        const i0 = Math.max(0, Math.floor((px - R + HALF) / GS));
        const i1 = Math.min(GN - 1, Math.ceil((px + R + HALF) / GS));
        const j0 = Math.max(0, Math.floor((pz - R + HALF) / GS));
        const j1 = Math.min(GN - 1, Math.ceil((pz + R + HALF) / GS));
        for (let j = j0; j <= j1; j++) for (let q = i0; q <= i1; q++) {
          const d = Math.max(0, Math.hypot(q * GS - HALF - px, j * GS - HALF - pz) - rd.width / 2);
          const k = j * GN + q;
          if (d < D[k]) {
            D[k] = d;
            Y[k] = y[i];
            W[k] = rd.paved ? 0.62 : 1;
          }
        }
      }
    }
    for (let k = 0; k < GN * GN; k++) {
      if (D[k] < 14) {
        const b = 1 - smooth(1.6, 12, D[k]);
        this.height[k] = lerp(this.height[k], Y[k] - 0.02, b);
        this.mask[k * 4] = Math.round(255 * W[k] * (1 - smooth(0.2, 3.2, D[k])));
      }
    }
    for (const p of this.pois) {
      const worn = p.id === 'town' || p.id === 'port' || p.id === 'mill' || p.id === 'quarry' ? 0.85 : p.id === 'mangrove' ? 0 : p.isle ? 0.12 : 0.45;
      this.around(p.x, p.z, p.r * 1.3, (k, _x, _z, d) => {
        const v = Math.round(255 * worn * (1 - smooth(p.r * 0.7, p.r * 1.2, d)));
        if (v > this.mask[k * 4 + 2]) this.mask[k * 4 + 2] = v;
      });
    }
  }

  roadDistance(x: number, z: number): number {
    return 1 - this.maskAt(x, z, 0);
  }

  // ------------------------------------------------------------------ bunker field
  /** Flat, trodden ground with a soft edge into the meadow around it. */
  private levelArena() {
    const R = 26;
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
      const x = i * GS - HALF - ARENA.x;
      const z = j * GS - HALF - ARENA.z;
      const d = Math.hypot(Math.max(0, Math.abs(x) - ARENA.hw - 3), Math.max(0, Math.abs(z) - ARENA.hd - 3));
      if (d > R) continue;
      const k = j * GN + i;
      this.height[k] = lerp(ARENA.y, this.height[k], smooth(0, R, d));
      this.mask[k * 4 + 2] = Math.max(this.mask[k * 4 + 2], Math.round(255 * 0.86 * (1 - smooth(0, R * 0.7, d))));
    }
  }
  private genArena() {
    const r = makeRng(this.seed ^ 0x3a7e);
    const { x: cx, z: cz, y, hw, hd } = ARENA;
    type P = Prefab['parts'];
    const bx = (o: P, x: number, yy: number, z: number, w: number, h: number, d: number, m: number, t: number, c: 0 | 1 = 1) => o.push({ k: 0, x, y: yy, z, w, h, d, m, t, c });
    const cy = (o: P, x: number, yy: number, z: number, R: number, h: number, m: number, t: number, c: 0 | 1 = 1) => o.push({ k: 2, x, y: yy, z, w: R * 2, h, d: R * 2, m, t, c });
    const RED = 0xb8402e;
    const BLUE = 0x2f66ad;
    /** both halves: the second copy is turned by half a circle */
    const both = (x: number, z: number, q: number, put: (X: number, Z: number, Q: number, side: 0 | 1) => void) => {
      put(cx + x, cz + z, q & 3, 0);
      put(cx - x, cz - z, (q + 2) & 3, 1);
    };
    // earth-filled wire baskets, one metre a piece
    const hesco = (x: number, z: number, n: number, q: number, h: number) => both(x, z, q, (X, Z, Q, side) => {
      const o: P = [];
      const L = n * 1.1;
      for (let i = 0; i < n; i++) {
        const a = -L / 2 + 0.55 + i * 1.1;
        bx(o, a, -0.2, 0, 1.08, h + 0.2 - (i % 3) * 0.04, 1.06, MAT.plaster, [0xa89468, 0x9c885e, 0xb19d72][(i + n) % 3], 0);
        for (const s of [-1, 1]) {
          for (let k = 0; k < 3; k++) bx(o, a - 0.36 + k * 0.36, 0, s * 0.55, 0.025, h - 0.02, 0.025, MAT.metal, 0x6b6f66, 0);
          for (let k = 1; k * 0.42 < h; k++) bx(o, a, k * 0.42, s * 0.55, 1.08, 0.025, 0.025, MAT.metal, 0x6b6f66, 0);
        }
      }
      if (h > 1.8) for (const s of [-1, 1]) bx(o, 0, h * 0.5, s * 0.575, Math.min(L, 3.2), 0.5, 0.02, MAT.plaster, side ? BLUE : RED, 0);
      bx(o, 0, -0.2, 0, L, h + 0.18, 1.06, -1, 0);
      this.prop(o, X, Z, Q, L, 1.1, y, [], true);
    });
    const bags = (x: number, z: number, q: number, n = 6) => both(x, z, q, (X, Z, Q) => {
      const o: P = [];
      for (let row = 0; row < 5; row++) for (let i = 0; i < n; i++) o.push({ k: 4, x: -(n * 0.58) / 2 + 0.29 + i * 0.58 + (row % 2 ? 0.14 : -0.14), y: row * 0.22 - 0.04, z: (r() - 0.5) * 0.05, w: 0.63, h: 0.245, d: 0.48 - row * 0.02, m: MAT.plaster, t: [0xa48f68, 0x98845e, 0xae9a73][(i + row) % 3], c: 0 });
      bx(o, 0, 0, 0, n * 0.58, 1.08, 0.42, -1, 0);
      this.prop(o, X, Z, Q, n * 0.58, 0.6, y, [], true);
    });
    const box = (x: number, z: number, q: number, two: boolean) => both(x, z, q, (X, Z, Q, side) => {
      const o: P = [];
      const t0 = side ? BLUE : RED;
      const one = (X0: number, Y0: number, t: number) => {
        bx(o, X0, Y0, 0, 6.06, 2.6, 2.44, MAT.steel, t);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(o, X0 + sx * 2.98, Y0, sz * 1.17, 0.16, 2.62, 0.16, MAT.metal, t, 0);
        for (const sz of [-1, 1]) for (const yy of [0, 2.48]) bx(o, X0, Y0 + yy, sz * 1.2, 6.1, 0.14, 0.1, MAT.metal, t, 0);
      };
      one(0, 0, t0);
      if (two) one(0.5, 2.62, 0x7d8387);
      this.prop(o, X, Z, Q, 6.2, 2.6, y, [], true);
    });
    const barrels = (x: number, z: number) => both(x, z, 0, (X, Z, Q, side) => {
      const o: P = [];
      for (const [a, b] of [[0, 0], [0.66, 0.1], [0.3, 0.62]]) {
        cy(o, a, 0, b, 0.3, 0.92, MAT.metal, side ? BLUE : RED);
        for (const h of [0.28, 0.6]) cy(o, a, h, b, 0.315, 0.04, MAT.metal, 0x5a5a55, 0);
      }
      this.prop(o, X, Z, Q, 1.4, 1.4, y, [], true);
    });
    const crates = (x: number, z: number, q: number, tall = false) => both(x, z, q, (X, Z, Q) => {
      const o: P = [];
      const crate = (a: number, h: number, b: number, s: number) => {
        bx(o, a, h, b, s, s, s, MAT.wood, 0x8d8b5c);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(o, a + sx * (s * 0.45 + 0.012), h, b + sz * (s * 0.45 + 0.012), s * 0.1, s, s * 0.1, MAT.wood, 0x6b6642, 0);
      };
      crate(0, 0, 0, 1.2);
      crate(1.26, 0, 0.1, 1.05);
      if (tall) crate(0.3, 1.2, 0, 0.95);
      this.prop(o, X, Z, Q, 2.6, 1.3, y, [], true);
    });
    const slab = (x: number, z: number, q: number) => both(x, z, q, (X, Z, Q) => {
      const o: P = [];
      bx(o, 0, -0.2, 0, 2.4, 0.45, 0.66, MAT.concrete, 0xc7c2b6);
      bx(o, 0, 0.25, 0, 2.4, 0.78, 0.28, MAT.concrete, 0xc7c2b6);
      for (let i = 0; i < 4; i++) bx(o, -0.9 + i * 0.6, 0.55, 0, 0.3, 0.22, 0.3, MAT.metal, i % 2 ? 0xc8922a : 0x33363a, 0);
      this.prop(o, X, Z, Q, 2.4, 0.7, y, [], true);
    });

    this.addBuilding({ type: 'bunker', x: cx, y, z: cz, q: 0, prefab: makePrefab('bunker', 7), hw: 8, hd: 6.6 });
    both(-21, -19, 0, (X, Z, Q) => this.addBuilding({ type: 'pillbox', x: X, y, z: Z, q: Q, prefab: makePrefab('pillbox', 11), hw: 3.4, hd: 3 }));
    // the home line: three tall walls with gaps to leave through
    for (const z of [-20, 0, 20]) hesco(-42, z, 11, 1, 2.35);
    hesco(-46.6, -10, 3, 0, 1.3);
    hesco(-46.6, 10, 3, 0, 1.3);
    // the trench: two long rows close together on the north side of each half
    hesco(-15.5, 22.6, 8, 0, 1.36);
    hesco(-15.5, 26.6, 8, 0, 1.36);
    hesco(-34, 29.4, 4, 1, 1.36);
    // lanes of cover between home and the middle
    box(-33, 5, 1, false);
    box(-28.5, -28.6, 0, false);
    box(-9.6, 13.6, 0, true);
    box(-10, -14.6, 1, false);
    for (const [x, z, q] of [[-31, -12, 1], [-25.4, 10, 1], [-15.4, -7.4, 1], [-19.4, 1, 1], [-35.4, 20, 1], [-22, 17.6, 0], [-12.6, -25.4, 1], [-4, -20, 0], [-36.6, -3.4, 1]] as const) bags(x, z, q);
    crates(-25.5, -4.6, 0, true);
    crates(-5.6, 20.6, 0);
    crates(-37, 12.6, 1);
    crates(-17, -29.6, 0, true);
    barrels(-29, 15.4);
    barrels(-14, 6.6);
    barrels(-37.4, -16);
    slab(-20.8, -10.6, 0);
    slab(-28.6, 0.6, 1);
    slab(-3.4, -28.6, 1);
    slab(-26, 23.6, 0);

    // the wall around it, with a gate at each end for whoever comes in from the island
    const wall = (x0: number, z0: number, x1: number, z1: number, t: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      const n = Math.round(L / 4);
      const s = L / n;
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n;
        const o: P = [];
        bx(o, 0, -1.4, 0, s, 4.6, 0.24, MAT.concrete, 0xbdb8aa);
        bx(o, -s / 2, -1.4, 0, 0.42, 4.85, 0.42, MAT.concrete, 0xa39f92, 0);
        bx(o, 0, 3.2, 0, s, 0.12, 0.36, MAT.concrete, 0xa39f92, 0);
        bx(o, 0, 1.5, 0, s, 0.36, 0.26, MAT.plaster, t, 0);
        this.prop(o, x0 + (x1 - x0) * c, z0 + (z1 - z0) * c, alongX ? 0 : 1, s, 0.3, y, [], true);
      }
    };
    for (const [s, t] of [[-1, RED], [1, BLUE]] as const) {
      const X = cx + s * (hw + 0.4);
      wall(X, cz - hd - 0.4, X, cz - 2.2, t);
      wall(X, cz + 2.2, X, cz + hd + 0.4, t);
      for (const q of [-1, 1]) wall(cx + s * (hw + 0.4), cz + q * (hd + 0.4), cx, cz + q * (hd + 0.4), t);
      // gate posts and a lamp mast in each corner
      const g: P = [];
      for (const q of [-1, 1]) bx(g, 0, -1, q * 2.4, 0.6, 5, 0.6, MAT.concrete, 0xa39f92);
      bx(g, 0, 3.5, 0, 0.4, 0.5, 5.4, MAT.steel, t, 0);
      this.prop(g, X, cz, 0, 0.6, 5.4, y, [], true);
      for (const q of [-1, 1]) {
        const o: P = [];
        cy(o, 0, -1, 0, 0.14, 11, MAT.metal, 0x8d979c);
        bx(o, 0, 9.7, 0, 1.7, 0.12, 0.12, MAT.metal, 0x6d767b, 0);
        for (const a of [-0.6, 0, 0.6]) bx(o, a, 9.3, -q * 0.12, 0.42, 0.34, 0.2, MAT.metal, 0xe8e6d8, 0);
        this.prop(o, cx + s * (hw + 1.6), cz + q * (hd + 1.6), 0, 0.4, 0.4, y, [], true);
      }
    }
  }

  // ------------------------------------------------------------------ buildings
  private overlaps(x: number, z: number, hw: number, hd: number, pad: number) {
    for (const [a, b, c, d] of this.rects) if (x + hw + pad > a && x - hw - pad < c && z + hd + pad > b && z - hd - pad < d) return true;
    return false;
  }

  private onRoad(x: number, z: number, hw: number, hd: number) {
    for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) if (this.maskAt(x + a * hw, z + b * hd, 0) > 0.3) return true;
    return false;
  }

  private place(type: BuildingType, x: number, z: number, q: number, r: Rng, y?: number, pad = 2): Building | null {
    const prefab = makePrefab(type, Math.floor(r() * 1e9));
    const odd = q % 2 === 1;
    const hw = (odd ? prefab.d : prefab.w) / 2 + 0.6;
    const hd = (odd ? prefab.w : prefab.d) / 2 + 0.6;
    if (this.overlaps(x, z, hw, hd, pad)) return null;
    if (this.onRoad(x, z, hw - 0.6, hd - 0.6)) return null;
    const cy = y ?? this.heightAt(x, z);
    if (cy < 1.4 || this.heightAt(x, z) < 1.2) return null;
    return this.addBuilding({ type, x, y: cy, z, q, prefab, hw, hd });
  }

  private addBuilding(b: Building): Building {
    this.rects.push([b.x - b.hw, b.z - b.hd, b.x + b.hw, b.z + b.hd]);
    this.buildings.push(b);
    const base = this.lootSpots.length;
    for (const s of b.prefab.loot) {
      const [x, z] = this.rot(s.x, s.z, b.q);
      this.lootSpots.push({ x: b.x + x, y: b.y + s.y, z: b.z + z, tier: s.tier });
    }
    const ground = b.prefab.loot.map((s, i) => ({ s, i })).filter(({ s }) => s.y < 0.8).map(({ i }) => base + i);
    for (const n of b.prefab.nav) {
      const [ox, oz] = this.rot(n.out[0], n.out[1], b.q);
      const [ix, iz] = this.rot(n.in[0], n.in[1], b.q);
      this.doors.push({ ox: b.x + ox, oz: b.z + oz, ix: b.x + ix, iz: b.z + iz, spots: ground });
    }
    return b;
  }

  rot(x: number, z: number, q: number): [number, number] {
    switch (q & 3) {
      case 1: return [z, -x];
      case 2: return [-x, -z];
      case 3: return [-z, x];
      default: return [x, z];
    }
  }

  private prop(parts: Prefab['parts'], x: number, z: number, q: number, w: number, d: number, y?: number, loot: Prefab['loot'] = [], force = false) {
    const odd = q % 2 === 1;
    const hw = (odd ? d : w) / 2;
    const hd = (odd ? w : d) / 2;
    if (!force) {
      if (this.overlaps(x, z, hw, hd, 0.4)) return;
      if (hw + hd > 4 && w > 4.5 && this.onRoad(x, z, hw, hd)) return;
    }
    const cy = y ?? this.heightAt(x, z);
    if (cy < 1) return;
    this.addBuilding({ type: 'prop', x, y: cy, z, q, prefab: { parts, prints: [], loot, nav: [], w, d }, hw, hd });
  }

  private container(x: number, z: number, q: number, r: Rng, stack = 0) {
    const cols = [0x9c3b2c, 0x2f5f86, 0x3b6f4d, 0xb88a2c, 0x7d8387, 0x8a5a34, 0xc9c9c4];
    const parts: Prefab['parts'] = [];
    const loot: Prefab['loot'] = [];
    for (let s = 0; s <= stack; s++) {
      const t = cols[Math.floor(r() * cols.length)];
      const y = s * 2.62;
      const open = s === 0 && r() < 0.4;
      const box = (bx: number, by: number, bz: number, w: number, h: number, d: number, m: number, tt: number, c: 0 | 1 = 1) => parts.push({ k: 0, x: bx, y: by, z: bz, w, h, d, m, t: tt, c });
      if (open) {
        box(0, y, -1.18, 6.06, 2.6, 0.08, MAT.steel, t);
        box(0, y, 1.18, 6.06, 2.6, 0.08, MAT.steel, t);
        box(-2.99, y, 0, 0.08, 2.6, 2.3, MAT.steel, t);
        box(0, y, 0, 6.0, 0.14, 2.3, MAT.wood, 0x8b7350);
        box(0, y + 2.5, 0, 6.06, 0.1, 2.44, MAT.steel, t);
        box(3.5, y, -1.7, 0.08, 2.5, 1.15, MAT.steel, t, 0);
        box(3.5, y, 1.7, 0.08, 2.5, 1.15, MAT.steel, t, 0);
        loot.push({ x: -1.4, y: y + 0.14, z: 0, tier: 2 }, { x: 1, y: y + 0.14, z: 0.3, tier: 1 });
      } else box(0, y, 0, 6.06, 2.6, 2.44, MAT.steel, t);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * 2.98, y, sz * 1.17, 0.16, 2.62, 0.16, MAT.metal, t, 0);
      for (const sz of [-1, 1]) {
        box(0, y, sz * 1.2, 6.1, 0.14, 0.1, MAT.metal, t, 0);
        box(0, y + 2.48, sz * 1.2, 6.1, 0.14, 0.1, MAT.metal, t, 0);
      }
    }
    this.prop(parts, x, z, q, 6.2, 2.6, undefined, loot);
  }

  private barrier(x: number, z: number, q: number) {
    this.prop([
      { k: 0, x: 0, y: -0.2, z: 0, w: 2, h: 0.45, d: 0.62, m: MAT.concrete, t: 0xc7c2b6, c: 1 },
      { k: 0, x: 0, y: 0.25, z: 0, w: 2, h: 0.65, d: 0.26, m: MAT.concrete, t: 0xc7c2b6, c: 1 },
      { k: 0, x: 0, y: 0.6, z: 0, w: 1.98, h: 0.16, d: 0.28, m: MAT.metal, t: 0xc8922a, c: 0 },
    ], x, z, q, 2, 0.6);
  }

  private sandbags(x: number, z: number, q: number) {
    const parts: Prefab['parts'] = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
      const off = row % 2 ? 0.28 : 0;
      parts.push({ k: 4, x: -1.2 + i * 0.58 + off, y: row * 0.23 - 0.05, z: 0, w: 0.63, h: 0.25, d: 0.46 - row * 0.02, m: MAT.plaster, t: [0xa48f68, 0x98845e, 0xae9a73][(i + row) % 3], c: 0 });
    }
    parts.push({ k: 0, x: 0.1, y: 0, z: 0, w: 3, h: 0.9, d: 0.4, m: -1, t: 0, c: 1 });
    this.prop(parts, x, z, q, 3, 0.6);
  }

  private crates(x: number, z: number, r: Rng) {
    const parts: Prefab['parts'] = [];
    const n = 1 + Math.floor(r() * 3);
    let hx = 0;
    for (let i = 0; i < n; i++) {
      const s = 0.9 + r() * 0.5;
      parts.push({ k: 0, x: hx, y: 0, z: 0, w: s, h: s, d: s, m: MAT.wood, t: 0xa9854f, c: 1 });
      const b = s * 0.1;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push({ k: 0, x: hx + sx * (s / 2 - b / 2 + 0.012), y: 0, z: sz * (s / 2 - b / 2 + 0.012), w: b, h: s, d: b, m: MAT.wood, t: 0x7d6038, c: 0 });
      hx += s + 0.06;
    }
    this.prop(parts, x, z, Math.floor(r() * 4), n * 1.5, 1.5);
  }

  private wallLine(x0: number, z0: number, x1: number, z1: number, gaps: Array<[number, number]>, h = 2.3, m: number = MAT.plaster, t = 0xd8d0bd) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const seg = 4;
    for (let s = 0; s < L; s += seg) {
      const c = s + seg / 2;
      if (gaps.some(([a, b]) => c > a - 1.5 && c < b + 1.5)) continue;
      const x = x0 + ((x1 - x0) * c) / L;
      const z = z0 + ((z1 - z0) * c) / L;
      const y = this.heightAt(x, z);
      const parts: Prefab['parts'] = [
        { k: 0, x: 0, y: -1.2, z: 0, w: seg, h: h + 1.2, d: 0.2, m, t, c: 1 },
        { k: 0, x: -seg / 2, y: -1.2, z: 0, w: 0.36, h: h + 1.38, d: 0.36, m: MAT.concrete, t: 0xb9b4a8, c: 0 },
        { k: 0, x: 0, y: h, z: 0, w: seg, h: 0.09, d: 0.3, m: MAT.concrete, t: 0xb9b4a8, c: 0 },
      ];
      this.prop(parts, x, z, alongX ? 0 : 1, seg - 0.9, 0.2, y);
    }
  }

  private pole(x: number, z: number) {
    this.prop([
      { k: 2, x: 0, y: -1, z: 0, w: 0.3, h: 9.6, d: 0.3, m: MAT.concrete, t: 0xb7b2a7, c: 1 },
      { k: 0, x: 0, y: 7.9, z: 0, w: 0.12, h: 0.12, d: 2.0, m: MAT.wood, t: 0x7d6445, c: 0 },
      { k: 0, x: 0, y: 7.1, z: 0, w: 0.12, h: 0.12, d: 1.5, m: MAT.wood, t: 0x7d6445, c: 0 },
      { k: 2, x: 0.34, y: 5.9, z: 0, w: 0.5, h: 0.8, d: 0.5, m: MAT.metal, t: 0x8d979c, c: 0 },
    ], x, z, 0, 0.5, 0.5);
  }

  /** Water tank on a steel frame. */
  private tank(x: number, z: number, y: number) {
    const o: Prefab['parts'] = [];
    for (const a of [-1.1, 1.1]) for (const b of [-1.1, 1.1]) o.push({ k: 0, x: a, y: -1, z: b, w: 0.14, h: 8.4, d: 0.14, m: MAT.metal, t: 0x5d6a70, c: 1 });
    for (const s of [-1.1, 1.1]) for (const h of [0.2, 3.7]) o.push({ k: 3, x: -1.1, y: h, z: s, w: 0.07, h: 0.07, d: 0.07, m: MAT.metal, t: 0x5d6a70, c: 0, x2: 1.1, y2: h + 3.4, z2: s }, { k: 3, x: s, y: h, z: 1.1, w: 0.07, h: 0.07, d: 0.07, m: MAT.metal, t: 0x5d6a70, c: 0, x2: s, y2: h + 3.4, z2: -1.1 });
    o.push({ k: 0, x: 0, y: 7.3, z: 0, w: 2.9, h: 0.14, d: 2.9, m: MAT.metal, t: 0x6d767b, c: 1 }, { k: 2, x: 0, y: 7.44, z: 0, w: 2.5, h: 2.5, d: 2.5, m: MAT.plaster, t: 0x3f7fa8, c: 1 }, { k: 2, x: 0, y: 9.94, z: 0, w: 1.7, h: 0.3, d: 1.7, m: MAT.plaster, t: 0x3f7fa8, c: 0 });
    this.prop(o, x, z, 0, 2.6, 2.6, y);
  }

  /** Rubber sheets hung over bamboo to dry. */
  private sheets(x: number, z: number, q: number, r: Rng) {
    const o: Prefab['parts'] = [];
    for (const a of [-2.4, 0, 2.4]) o.push({ k: 2, x: a, y: -0.4, z: 0, w: 0.09, h: 2.05, d: 0.09, m: MAT.wood, t: 0xb79a5c, c: 1 });
    o.push({ k: 3, x: -2.6, y: 1.62, z: 0, w: 0.08, h: 0.08, d: 0.08, m: MAT.wood, t: 0xc4a765, c: 0, x2: 2.6, y2: 1.62, z2: 0 });
    for (let i = 0; i < 9; i++) if (r() < 0.86) o.push({ k: 0, x: -2.2 + i * 0.55, y: 0.72 - r() * 0.1, z: 0, w: 0.46, h: 0.95, d: 0.03 + r() * 0.02, m: MAT.plaster, t: [0xe9ddb8, 0xd9c48a, 0xc7a35c, 0xf0e9d2][Math.floor(r() * 4)], c: 0 });
    this.prop(o, x, z, q, 5.2, 0.5);
  }

  /** Split fish drying on a slanted net. */
  private racks(x: number, z: number, q: number) {
    const o: Prefab['parts'] = [];
    for (const a of [-1.5, 1.5]) for (const b of [-0.7, 0.7]) o.push({ k: 2, x: a, y: -0.3, z: b, w: 0.07, h: 1.1 + (b > 0 ? 0.25 : 0), d: 0.07, m: MAT.wood, t: 0xa98a5e, c: 0 });
    o.push({ k: 0, x: 0, y: 0.82, z: 0, w: 3.3, h: 0.04, d: 1.6, m: MAT.wood, t: 0x7f8f84, c: 1 });
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) if ((i * 5 + k * 3) % 7) o.push({ k: 0, x: -1.35 + i * 0.54, y: 0.86, z: -0.5 + k * 0.48, w: 0.4, h: 0.025, d: 0.17, m: MAT.plaster, t: (i + k) % 2 ? 0xc9a57a : 0xb98f64, c: 0 });
    this.prop(o, x, z, q, 3.4, 1.7);
  }

  /** Paddle wheel that keeps a pond in motion. */
  private wheel(x: number, z: number, q: number) {
    const o: Prefab['parts'] = [];
    for (const s of [-1, 1]) o.push({ k: 0, x: s * 1.15, y: -1.18, z: 0, w: 0.34, h: 0.3, d: 1.7, m: MAT.plaster, t: 0x2f6f9a, c: 1 });
    o.push({ k: 3, x: -1.5, y: -0.62, z: 0, w: 0.06, h: 0.06, d: 0.06, m: MAT.metal, t: 0x8d979c, c: 0, x2: 1.5, y2: -0.62, z2: 0 }, { k: 0, x: 0, y: -0.8, z: 0, w: 0.4, h: 0.4, d: 0.42, m: MAT.metal, t: 0xb8402e, c: 0 });
    for (const s of [-0.72, 0.72]) for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      o.push({ k: 3, x: s, y: -0.62 - Math.sin(a) * 0.42, z: -Math.cos(a) * 0.42, w: 0.13, h: 0.05, d: 0.13, m: MAT.plaster, t: 0xe8e6de, c: 0, x2: s, y2: -0.62 + Math.sin(a) * 0.42, z2: Math.cos(a) * 0.42 });
    }
    this.prop(o, x, z, q, 2.6, 1.8, 1, [], true);
  }

  /** A heap of husked coconuts beside its spike. */
  private husks(x: number, z: number, r: Rng) {
    const o: Prefab['parts'] = [];
    for (let k = 0; k < 4; k++) {
      const n = [9, 6, 3, 1][k];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k;
        const R = [0.62, 0.4, 0.2, 0][k];
        o.push({ k: 4, x: Math.cos(a) * R, y: k * 0.2 - 0.03, z: Math.sin(a) * R, w: 0.32, h: 0.27, d: 0.3, m: MAT.wood, t: [0x7a5a34, 0x8d6b3e, 0x9a8a4a][Math.floor(r() * 3)], c: 0 });
      }
    }
    o.push({ k: 2, x: 0, y: 0, z: 0, w: 1.3, h: 0.5, d: 1.3, m: -1, t: 0, c: 1 }, { k: 2, x: 1.2, y: 0, z: 0, w: 0.05, h: 0.8, d: 0.05, m: MAT.metal, t: 0x6d767b, c: 0 });
    this.prop(o, x, z, 0, 1.7, 1.6);
  }

  /** Lattice mast of the radio station. */
  private mast(x: number, z: number, y: number) {
    const o: Prefab['parts'] = [];
    const H = 46;
    const at = (h: number) => 1.9 - (h / H) * 1.55;
    const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    o.push({ k: 0, x: 0, y: -1.2, z: 0, w: 5, h: 1.4, d: 5, m: MAT.concrete, t: 0xb4afa3, c: 1 });
    for (let k = 0; k < 11; k++) {
      const h0 = 0.2 + (k * H) / 11;
      const h1 = 0.2 + ((k + 1) * H) / 11;
      const t = k % 2 ? 0xe8e6de : 0xb8402e;
      legs.forEach(([a, b], i) => {
        const [c, d] = legs[(i + 1) % 4];
        o.push({ k: 3, x: a * at(h0), y: h0, z: b * at(h0), w: 0.15, h: 0.15, d: 0.15, m: MAT.metal, t, c: 0, x2: a * at(h1), y2: h1, z2: b * at(h1) });
        o.push({ k: 3, x: a * at(h0), y: h0, z: b * at(h0), w: 0.06, h: 0.06, d: 0.06, m: MAT.metal, t, c: 0, x2: c * at(h1), y2: h1, z2: d * at(h1) });
        o.push({ k: 3, x: a * at(h1), y: h1, z: b * at(h1), w: 0.06, h: 0.06, d: 0.06, m: MAT.metal, t, c: 0, x2: c * at(h1), y2: h1, z2: d * at(h1) });
      });
    }
    for (const [a, b] of legs) o.push({ k: 0, x: a * 1.85, y: 0.2, z: b * 1.85, w: 0.22, h: 3, d: 0.22, m: -1, t: 0, c: 1 });
    for (const h of [31, 37, 42]) o.push({ k: 2, x: 0.9, y: h, z: h % 2 ? 0.7 : -0.7, w: 1.1, h: 0.5, d: 1.1, m: MAT.metal, t: 0xe8e6de, c: 0 });
    o.push({ k: 2, x: 0, y: H, z: 0, w: 0.09, h: 5, d: 0.09, m: MAT.metal, t: 0xb8402e, c: 0 });
    this.prop(o, x, z, 0, 4, 4, y);
  }

  /** Belt that once carried stone up to the crusher. */
  private conveyor(x: number, z: number, y: number) {
    const o: Prefab['parts'] = [];
    o.push({ k: 3, x: 0, y: 0.7, z: -13, w: 1.3, h: 0.3, d: 1.3, m: MAT.metal, t: 0x6b5a48, c: 0, x2: 0, y2: 8.6, z2: 9 });
    for (const s of [-0.66, 0.66]) o.push({ k: 3, x: s, y: 1.05, z: -13, w: 0.08, h: 0.36, d: 0.08, m: MAT.metal, t: 0xb07a2c, c: 0, x2: s, y2: 8.95, z2: 9 });
    for (let i = 0; i < 5; i++) {
      const c = -11 + i * 4.6;
      const h = 0.7 + ((c + 13) / 22) * 7.9;
      for (const s of [-0.6, 0.6]) o.push({ k: 0, x: s, y: -1, z: c, w: 0.16, h: h + 1, d: 0.16, m: MAT.metal, t: 0x6b5a48, c: 1 });
      o.push({ k: 0, x: 0, y: h - 0.2, z: c, w: 1.2, h: 0.4, d: 3.4, m: -1, t: 0, c: 1 });
    }
    o.push({ k: 0, x: 0, y: -1, z: 11.4, w: 4.6, h: 8.2, d: 4.4, m: MAT.steel, t: 0x9a8a6c, c: 1 }, { k: 1, x: 0, y: 7.2, z: 11.4, w: 5, h: 1, d: 5, m: MAT.steel, t: 0x7d5a40, c: 0 });
    this.prop(o, x, z, 0, 4.6, 26, y, [{ x: 2.9, y: 0, z: 11, tier: 2 }]);
  }

  private lighthouse(x: number, z: number, y: number) {
    const o: Prefab['parts'] = [];
    o.push({ k: 2, x: 0, y: -1.4, z: 0, w: 6.4, h: 1.9, d: 6.4, m: MAT.concrete, t: 0xb4afa3, c: 1 });
    for (let i = 0; i < 6; i++) o.push({ k: 2, x: 0, y: 0.5 + i * 2.3, z: 0, w: 4.4 - i * 0.3, h: 2.3, d: 4.4 - i * 0.3, m: MAT.plaster, t: i % 2 ? 0x2f7f8a : 0xf1ece0, c: 1 });
    o.push({ k: 2, x: 0, y: 14.3, z: 0, w: 4.2, h: 0.22, d: 4.2, m: MAT.concrete, t: 0xd4d0c4, c: 1 }, { k: 2, x: 0, y: 14.5, z: 0, w: 1.5, h: 1.9, d: 1.5, m: MAT.metal, t: 0xf4e7a8, c: 1 }, { k: 2, x: 0, y: 16.4, z: 0, w: 2.6, h: 0.3, d: 2.6, m: MAT.metal, t: 0x9c3b2c, c: 0 }, { k: 2, x: 0, y: 16.7, z: 0, w: 1.2, h: 0.6, d: 1.2, m: MAT.metal, t: 0x9c3b2c, c: 0 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      o.push({ k: 0, x: Math.cos(a) * 1.98, y: 14.5, z: Math.sin(a) * 1.98, w: 0.05, h: 0.95, d: 0.05, m: MAT.metal, t: 0xe8e6de, c: 0 }, { k: 3, x: Math.cos(a) * 1.98, y: 15.42, z: Math.sin(a) * 1.98, w: 0.05, h: 0.05, d: 0.05, m: MAT.metal, t: 0xe8e6de, c: 0, x2: Math.cos(a + 0.628) * 1.98, y2: 15.42, z2: Math.sin(a + 0.628) * 1.98 });
    }
    this.prop(o, x, z, 0, 6.4, 6.4, y, [{ x: 4, y: 0, z: 0, tier: 3 }, { x: -4, y: 0, z: 1.4, tier: 2 }]);
  }

  /** Plank walk through the mangrove, with resting huts over the mud. */
  private boardwalk(r: Rng) {
    const p = this.pois.find((q) => q.id === 'mangrove')!;
    const T = 1.75;
    const walk = (x0: number, z0: number, x1: number, z1: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      const q = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 1 : 0;
      const n = Math.max(1, Math.round(L / 4));
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n;
        const o: Prefab['parts'] = [];
        o.push({ k: 0, x: 0, y: -0.14, z: 0, w: 1.7, h: 0.14, d: L / n - 0.03, m: MAT.wood, t: i % 2 ? 0x9a7b54 : 0x8d6f4a, c: 1 });
        for (const s of [-1, 1]) {
          o.push({ k: 2, x: s * 0.8, y: -4.2, z: L / n / 2 - 0.1, w: 0.16, h: 5.1, d: 0.16, m: MAT.wood, t: 0x6a5136, c: 0 }, { k: 3, x: s * 0.8, y: 0.82, z: -L / n / 2, w: 0.06, h: 0.06, d: 0.06, m: MAT.wood, t: 0x8d6f4a, c: 0, x2: s * 0.8, y2: 0.82, z2: L / n / 2 });
        }
        this.prop(o, x0 + (x1 - x0) * c, z0 + (z1 - z0) * c, q, 1.7, L / n, T, [], true);
      }
    };
    const hut = (x: number, z: number) => {
      const o: Prefab['parts'] = [];
      o.push({ k: 0, x: 0, y: -0.14, z: 0, w: 5.6, h: 0.14, d: 5.6, m: MAT.wood, t: 0x93744e, c: 1 });
      for (const a of [-2.6, 2.6]) for (const b of [-2.6, 2.6]) o.push({ k: 2, x: a, y: -4.4, z: b, w: 0.2, h: 7, d: 0.2, m: MAT.wood, t: 0x6a5136, c: 1 });
      o.push({ k: 1, x: 0, y: 2.55, z: 0, w: 6.4, h: 1.7, d: 6.6, m: MAT.wood, t: 0x8a7a52, c: 0 }, { k: 0, x: 0, y: 2.55, z: 0, w: 5.6, h: 0.5, d: 5.8, m: -1, t: 0, c: 1 });
      for (const s of [-1, 1]) o.push({ k: 0, x: s * 2.62, y: 0, z: s * 1.3, w: 0.1, h: 0.85, d: 2.4, m: MAT.wood, t: 0x85633f, c: 1 });
      this.prop(o, x, z, 0, 5.6, 5.6, T, [{ x: 1.4, y: 0, z: 1.2, tier: 2 }, { x: -1.6, y: 0, z: -1, tier: r() < 0.5 ? 3 : 1 }], true);
    };
    const X = p.x - 88;
    const E = p.x + 92;
    walk(X, p.z - 40, E, p.z - 40);
    walk(p.x + 2, p.z - 37.2, p.x + 2, p.z + 58);
    walk(p.x + 2, p.z + 60.8, E - 30, p.z + 60.8);
    walk(X + 30, p.z - 42.8, X + 30, p.z - 96);
    for (const [x, z] of [[E + 2.8, p.z - 40], [p.x + 2, p.z + 60.8], [E - 27.2, p.z + 60.8], [X + 30, p.z - 98.8]]) hut(x, z);
    // steps down to the mud
    for (const [x, z, q] of [[X - 1.4, p.z - 40, 1], [X + 30, p.z - 103, 0]] as const) this.prop([0, 1, 2, 3, 4, 5].map((i) => ({ k: 0 as const, x: 0, y: -0.14 - i * 0.24, z: (q ? -1 : -1) * i * 0.42, w: 1.7, h: 0.24, d: 0.46, m: MAT.wood, t: 0x8d6f4a, c: 1 as const })), x, z, q, 1.7, 2.6, T, [], true);
  }

  /** Inside another pillar than number `not`, below its top. */
  private inPillar(x: number, z: number, not: number, y: number) {
    const P = this.pillars;
    for (let i = 0; i < P.length; i += 6) if (i !== not && y < P[i + 4] && Math.hypot(P[i] - x, P[i + 1] - z) < P[i + 2]) return true;
    return false;
  }

  /** Beaches where a boat can put people ashore, spread along the coast of the main island. */
  private genLandings() {
    const n = this.noise;
    const cand: Array<{ x: number; z: number; sx: number; sz: number; k: number }> = [];
    for (let z = -860; z <= 880; z += 14) for (let x = -760; x <= 900; x += 14) {
      const d = shoreAt(n, x, z);
      if (d < 1 || d > 12) continue;
      if (mangroveAt(n, x, z) > 0.2 || PLACES.some((p) => p.isle && Math.hypot(p.x - x, p.z - z) < p.r * 2.6)) continue;
      const gx = shoreAt(n, x - 9, z) - shoreAt(n, x + 9, z);
      const gz = shoreAt(n, x, z - 9) - shoreAt(n, x, z + 9);
      const L = Math.hypot(gx, gz) || 1;
      let ok = true;
      let far = 0;
      for (let k = 14; k <= 330 && ok; k += 8) {
        const px = x + (gx / L) * k;
        const pz = z + (gz / L) * k;
        if (Math.abs(px) > 985 || Math.abs(pz) > 985) break;
        if (this.heightAt(px, pz) > (k > 40 ? -1.3 : -0.2) || inKarst(px, pz, 9) || this.overlaps(px, pz, 3, 3, 2)) ok = false;
        far = k;
      }
      // no quay, ship or house where the bow comes in
      for (let k = -16; k < 14 && ok; k += 4) if (this.overlaps(x + (gx / L) * k, z + (gz / L) * k, 3, 3, 1)) ok = false;
      // solid ground and room to walk away from the water
      if (!ok || far < 200 || inKarst(x, z, 14) || this.heightAt(x - (gx / L) * 40, z - (gz / L) * 40) < 1.6) continue;
      cand.push({ x, z, sx: x + (gx / L) * far, sz: z + (gz / L) * far, k: 0 });
    }
    // farthest-point picking keeps them evenly spread
    const out: Landing[] = [];
    let cur = cand.length ? cand.reduce((a, b) => (a.x + a.z < b.x + b.z ? a : b)) : null;
    for (const c of cand) c.k = 1e9;
    while (cur && out.length < BEACHES.length) {
      out.push({ x: cur.x, z: cur.z, sx: cur.sx, sz: cur.sz, name: '' });
      let best: typeof cur = null as unknown as typeof cur;
      for (const c of cand) {
        c.k = Math.min(c.k, Math.hypot(c.x - cur.x, c.z - cur.z));
        if (!best || c.k > best.k) best = c;
      }
      cur = best && best.k > 150 ? best : null;
    }
    out.sort((a, b) => Math.atan2(a.z - 60, a.x - 120) - Math.atan2(b.z - 60, b.x - 120));
    out.forEach((l, i) => (l.name = BEACHES[i]));
    this.landings = out;
  }

  private genBuildings() {
    const r = makeRng(this.seed ^ 0x51ab);
    const P = Object.fromEntries(this.pois.map((p) => [p.id, p])) as Record<string, Poi>;
    const at = (p: Poi, t: BuildingType, x: number, z: number, q: number) => {
      const b = this.place(t, p.x + x, p.z + z, q, r, p.h);
      // the outermost houses reach past the level ground of the village: no hillside through their floors
      if (b && t !== 'stilt') for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (Math.abs(this.heightAt(b.x + i * b.hw, b.z + j * b.hd) - b.y) > 0.12) return this.flattenPad(b), b;
      return b;
    };
    /** For buildings a place cannot do without: the closest free spot to the one wanted. */
    const must = (p: Poi, t: BuildingType, x: number, z: number, q: number) => {
      for (let k = 0; k < 160; k++) {
        const a = k * 2.399963;
        const d = Math.sqrt(k) * 4.2;
        const X = x + Math.cos(a) * d;
        const Z = z + Math.sin(a) * d;
        if (Math.hypot(X, Z) < p.r * 1.02 && at(p, t, X, Z, q)) return;
      }
    };
    // --- central town
    {
      const p = P.town;
      for (const x of [-92, -68, -44, -21, 21, 44, 68, 92]) {
        at(p, r() < 0.72 ? 'shop' : 'house2', x, -13, 0);
        at(p, r() < 0.72 ? 'shop' : 'house2', x, 13, 2);
      }
      for (const z of [-82, -36, 36, 60, 84]) {
        at(p, r() < 0.5 ? 'shop' : 'house2', -13, z, 1);
        at(p, r() < 0.5 ? 'shop' : 'house2', 13, z, 3);
      }
      for (const x of [-98, -80, -60, -40]) at(p, r() < 0.5 ? 'house' : 'house2', x, -66, 0);
      for (const x of [-98, -78, -56, -36]) at(p, r() < 0.5 ? 'house' : 'house2', x, -39, 2);
      must(p, 'police', 44, -72, 0);
      for (const x of [38, 62, 86]) at(p, 'house', x, 44, 2);
      for (const x of [-86, -62, -38]) at(p, 'house2', x, 46, 2);
    }
    // --- port
    {
      const p = P.port;
      must(p, 'warehouse', -85, -22, 2);
      must(p, 'warehouse', -56, -56, 0);
      must(p, 'warehouse', 0, -58, 0);
      must(p, 'warehouse', 32, -58, 0);
      must(p, 'warehouse', 14, -20, 2);
      for (const x of [-100, -78]) at(p, 'house', x, -58, 0);
      at(p, 'shop', 66, -28, 2);
      for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
        if (r() < 0.8) this.container(p.x - 8 + i * 9.5, p.z + 12 + row * 11, 0, r, Math.floor(r() * 3));
        if (r() < 0.75) this.container(p.x - 88 + i * 9.5, p.z + 14 + row * 11, 0, r, Math.floor(r() * 2.4));
      }
      for (let i = 0; i < 10; i++) this.crates(p.x - 100 + r() * 190, p.z - 34 + r() * 100, r);
    }
    // --- hospital: two storeys on the slope, staff houses, a water tower
    {
      const p = P.hospital;
      must(p, 'clinic', -30, 3, 0);
      at(p, 'house2', -46, 38, 2);
      at(p, 'house2', -24, 38, 2);
      at(p, 'house', 26, 38, 2);
      at(p, 'shop', 48, 36, 2);
      at(p, 'office', 32, 4, 0);
      at(p, 'house2', 34, -24, 0);
      at(p, 'house2', -40, -28, 0);
      at(p, 'house', -18, -28, 0);
      this.tank(p.x - 52, p.z - 14, p.h);
      this.tank(p.x + 50, p.z - 16, p.h);
    }
    // --- school: two rows of classrooms round a dusty pitch
    {
      const p = P.school;
      must(p, 'classroom', -28, 8, 0);
      must(p, 'classroom', 28, 8, 0);
      must(p, 'classroom', -14, 44, 2);
      must(p, 'office', -46, -14, 1);
      at(p, 'house2', -46, 42, 2);
      at(p, 'house', 44, 42, 2);
      const goal = (x: number, q: number) => this.prop([
        ...[-3.6, 3.6].map((a) => ({ k: 2 as const, x: a, y: -0.3, z: 0, w: 0.1, h: 2.7, d: 0.1, m: MAT.metal, t: 0xe8e6de, c: 1 as const })),
        { k: 0, x: 0, y: 2.36, z: 0, w: 7.3, h: 0.1, d: 0.1, m: MAT.metal, t: 0xe8e6de, c: 0 },
      ], p.x + x, p.z - 30, q, 7.4, 0.4, p.h);
      goal(-38, 1);
      goal(38, 1);
      // a covered stage at the end of the yard
      this.prop([
        { k: 0, x: 0, y: -0.6, z: 0, w: 10, h: 1.4, d: 6, m: MAT.concrete, t: 0xc4bfb2, c: 1 }, { k: 0, x: -6, y: -0.6, z: 0, w: 2, h: 1, d: 2, m: MAT.concrete, t: 0xb4afa3, c: 1 }, { k: 0, x: 0, y: 0.8, z: -2.7, w: 10, h: 3, d: 0.16, m: MAT.plaster, t: 0x9fc4c9, c: 1 },
        ...[-4.6, 4.6].flatMap((a) => [-2.6, 2.6].map((b) => ({ k: 2 as const, x: a, y: 0.8, z: b, w: 0.26, h: 3.2, d: 0.26, m: MAT.metal, t: 0x5d6a70, c: 1 as const }))),
        { k: 1, x: 0, y: 4, z: 0, w: 11.4, h: 1.2, d: 7.4, m: MAT.steel, t: 0x3f6f8a, c: 0 }, { k: 0, x: 0, y: 4, z: 0, w: 11, h: 0.4, d: 7, m: -1, t: 0, c: 1 },
      ], p.x, p.z - 50, 0, 12, 6, p.h, [{ x: 2, y: 0.8, z: 0, tier: 2 }, { x: -2, y: 0.8, z: -1, tier: 1 }]);
    }
    // --- rubber: smoke house, sheds, and sheets hung out to dry
    {
      const p = P.rubber;
      must(p, 'warehouse', -40, -16, 0);
      must(p, 'warehouse', 52, 17, 2);
      for (const [x, z, q] of [[-66, 14, 2], [-44, 14, 2], [-12, 14, 2], [44, -14, 0], [66, -14, 0]] as const) at(p, r() < 0.5 ? 'house' : 'stilt', x, z, q);
      for (const [x, z, q] of [[-8, -14, 0], [34, 44, 3], [6, 44, 1], [6, -44, 1], [34, -44, 3]] as const) at(p, 'shack', x, z, q);
      for (let i = 0; i < 9; i++) this.sheets(p.x - 70 + r() * 140, p.z - 60 + r() * 120, Math.floor(r() * 2), r);
      for (let i = 0; i < 6; i++) this.crates(p.x - 70 + r() * 140, p.z - 50 + r() * 100, r);
    }
    // --- fishing village
    {
      const p = P.fish;
      for (const x of [-68, -48, -26, -4, 18, 40, 62]) {
        at(p, r() < 0.7 ? 'stilt' : 'shack', x, -30, 0);
        at(p, r() < 0.7 ? 'stilt' : 'house', x, 3, 2);
      }
      for (const x of [-56, -30, 10, 34]) at(p, 'shack', x, 30, 2);
      for (let i = 0; i < 6; i++) this.crates(p.x - 70 + r() * 140, p.z + 6 + r() * 30, r);
      for (let i = 0; i < 6; i++) this.racks(p.x - 70 + r() * 140, p.z + 10 + r() * 30, Math.floor(r() * 2));
    }
    // --- old palm oil mill
    {
      const p = P.mill;
      must(p, 'hangar', -56, -34, 0);
      must(p, 'warehouse', -16, 0, 2);
      must(p, 'warehouse', 46, -4, 1);
      must(p, 'warehouse', 46, -42, 1);
      must(p, 'office', -8, -60, 0);
      at(p, 'shop', -60, 36, 2);
      at(p, 'house2', -30, 36, 2);
      at(p, 'house', 48, 36, 2);
      for (const x of [68, 78]) this.prop([{ k: 2, x: 0, y: -1, z: 0, w: 3.4, h: 27, d: 3.4, m: MAT.brick, t: 0xffffff, c: 1 }, { k: 2, x: 0, y: 25, z: 0, w: 3.8, h: 1.2, d: 3.8, m: MAT.concrete, t: 0xa8a49a, c: 0 }], p.x + x, p.z - 66, 0, 4, 4, p.h);
      for (const [x, z] of [[-74, -40], [-64, -52], [-78, -58]]) this.prop([{ k: 2, x: 0, y: -1, z: 0, w: 7.5, h: 9, d: 7.5, m: MAT.steel, t: 0xb9c1c4, c: 1 }, { k: 2, x: 0, y: 8, z: 0, w: 7.8, h: 0.5, d: 7.8, m: MAT.metal, t: 0x8d979c, c: 0 }], p.x + x, p.z + z, 0, 8, 8, p.h);
      for (let i = 0; i < 9; i++) this.container(p.x - 80 + r() * 160, p.z - 80 + r() * 150, Math.floor(r() * 2), r, r() < 0.3 ? 1 : 0);
      for (let i = 0; i < 9; i++) this.crates(p.x - 80 + r() * 160, p.z - 80 + r() * 150, r);
    }
    // --- prawn farm: houses on the lane, a lookout over the ponds, paddle wheels in the water
    {
      const p = P.prawn;
      for (const x of [-56, -34, -12, 16, 38, 58]) at(p, r() < 0.5 ? 'house' : 'stilt', x, -15, 0);
      for (const x of [-40, 6, 44]) at(p, 'shack', x, 13, 2);
      at(p, 'shop', -62, 14, 2);
      at(p, 'tower', 62, 34, 0);
      for (const [x, z] of PONDS) for (const a of [-9, 9]) this.wheel(x + a, z, a > 0 ? 1 : 0);
      for (let i = 0; i < 5; i++) this.crates(p.x - 60 + r() * 120, p.z - 30 + r() * 50, r);
    }
    // --- coconut village
    {
      const p = P.coco;
      for (const x of [-58, -36, -14, 22, 44, 64]) {
        at(p, r() < 0.6 ? 'stilt' : 'house', x, -16, 0);
        if (r() < 0.75) at(p, r() < 0.5 ? 'stilt' : 'shack', x, 16, 2);
      }
      must(p, 'warehouse', 4, 40, 2);
      for (let i = 0; i < 7; i++) this.husks(p.x - 60 + r() * 120, p.z - 40 + r() * 80, r);
    }
    // --- bungalows
    {
      const q = P.resort;
      must(q, 'office', -8, -24, 0);
      for (const x of [-54, -36, 20, 38, 56]) at(q, 'stilt', x, -17, 0);
      for (const x of [-50, -28, -6, 16, 38]) at(q, 'stilt', x, 17, 2);
      for (const x of [-40, 0, 40]) at(q, 'shack', x, 42, 2);
    }
    // --- radio station on the hill
    {
      const p = P.radio;
      must(p, 'office', -8, -8, 0);
      at(p, 'house', 20, 16, 2);
      at(p, 'shack', -26, 14, 2);
      this.mast(p.x + 22, p.z - 14, p.h);
      for (let i = 0; i < 4; i++) this.crates(p.x - 30 + r() * 60, p.z - 26 + r() * 52, r);
    }
    // --- abandoned quarry
    {
      const p = P.quarry;
      must(p, 'warehouse', -30, -16, 0);
      must(p, 'warehouse', 24, 17, 2);
      at(p, 'shack', 14, -15, 0);
      at(p, 'shack', 32, -15, 0);
      at(p, 'tower', -46, 22, 0);
      for (let i = 0; i < 4; i++) this.container(p.x - 50 + r() * 100, p.z - 50 + r() * 100, Math.floor(r() * 2), r, 0);
      this.conveyor(p.x + 46, p.z - 6, p.h);
    }
    // --- islets: few houses, good finds
    {
      const a = P.lamp;
      this.lighthouse(a.x - 6, a.z - 8, a.h);
      at(a, 'house', 16, 6, 2);
      at(a, 'shack', -20, 12, 2);
      const b = P.owl;
      at(b, 'stilt', -22, -10, 0);
      at(b, 'stilt', 4, -12, 0);
      at(b, 'house2', -8, 18, 2);
      at(b, 'shack', 24, 14, 2);
      at(b, 'tower', 28, -14, 0);
      const c = P.pot;
      must(c, 'warehouse', -8, -14, 0);
      at(c, 'house', -20, 12, 2);
      at(c, 'house', 4, 13, 2);
      at(c, 'shack', 26, 8, 3);
      for (const q of [a, b, c]) for (let i = 0; i < 4; i++) this.crates(q.x - 22 + r() * 44, q.z - 22 + r() * 44, r);
    }
    this.boardwalk(r);
    // --- lone farmhouses next to the roads
    for (const rd of this.roads) {
      const n = rd.pts.length / 2;
      for (let i = 22; i < n - 22; i += 12 + Math.floor(r() * 20)) {
        const x = rd.pts[i * 2];
        const z = rd.pts[i * 2 + 1];
        const dx = rd.pts[i * 2 + 2] - x;
        const dz = rd.pts[i * 2 + 3] - z;
        const L = Math.hypot(dx, dz) || 1;
        const side = r() < 0.5 ? -1 : 1;
        const off = rd.width / 2 + 11 + r() * 9;
        const bx = x + (-dz / L) * side * off;
        const bz = z + (dx / L) * side * off;
        if (this.pois.some((p) => Math.hypot(bx - p.x, bz - p.z) < p.r * 1.25)) continue;
        if (this.maskAt(bx, bz, 0) > 0.05) continue;
        const y = this.heightAt(bx, bz);
        let mn = y;
        let mx = y;
        for (const [ax, az] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) {
          const h = this.heightAt(bx + ax, bz + az);
          mn = Math.min(mn, h);
          mx = Math.max(mx, h);
        }
        if (mx - mn > 3.2 || mn < 2) continue;
        const vx = -(-dz / L) * side;
        const vz = -(dx / L) * side;
        const q = Math.abs(vx) > Math.abs(vz) ? (vx > 0 ? 1 : 3) : vz > 0 ? 0 : 2;
        const roll = r();
        const b = this.place(roll < 0.38 ? 'house' : roll < 0.62 ? 'stilt' : roll < 0.8 ? 'house2' : 'shack', bx, bz, q, r, (mn + mx) / 2, 6);
        if (b) this.flattenPad(b);
      }
      // utility poles along paved roads
      if (rd.paved && rd.width < 8 && n > 40) for (let i = 6; i < n - 6; i += 13) {
        const x = rd.pts[i * 2];
        const z = rd.pts[i * 2 + 1];
        const dx = rd.pts[i * 2 + 2] - x;
        const dz = rd.pts[i * 2 + 3] - z;
        const L = Math.hypot(dx, dz) || 1;
        this.pole(x + (-dz / L) * (rd.width / 2 + 1.7), z + (dx / L) * (rd.width / 2 + 1.7));
      }
    }
    for (let i = 0; i < 26; i++) {
      const rd = this.roads[Math.floor(r() * LINKS.length)];
      const k = Math.floor(r() * (rd.pts.length / 2 - 12)) + 4;
      const a = Math.abs(rd.pts[k * 2 + 2] - rd.pts[k * 2]) > Math.abs(rd.pts[k * 2 + 3] - rd.pts[k * 2 + 1]);
      if (r() < 0.6) {
        this.barrier(rd.pts[k * 2], rd.pts[k * 2 + 1], a ? 1 : 0);
        if (a) this.barrier(rd.pts[k * 2] + 1.2, rd.pts[k * 2 + 1] + 2.3, 1);
        else this.barrier(rd.pts[k * 2] + 2.3, rd.pts[k * 2 + 1] + 1.2, 0);
      } else this.sandbags(rd.pts[k * 2] + 3, rd.pts[k * 2 + 1] + 3, a ? 1 : 0);
    }
  }

  // ------------------------------------------------------------------ set dressing
  private dress() {
    const r = makeRng(this.seed ^ 0x9d3e);
    type P = Prefab['parts'];
    const P = Object.fromEntries(this.pois.map((p) => [p.id, p])) as Record<string, Poi>;
    const bx = (o: P, x: number, y: number, z: number, w: number, h: number, d: number, m: number, t: number, c: 0 | 1 = 1) => o.push({ k: 0, x, y, z, w, h, d, m, t, c });
    const cy = (o: P, x: number, y: number, z: number, R: number, h: number, m: number, t: number, c: 0 | 1 = 1) => o.push({ k: 2, x, y, z, w: R * 2, h, d: R * 2, m, t, c });
    const bm = (o: P, a: [number, number, number], b: [number, number, number], th: number, m: number, t: number) => o.push({ k: 3, x: a[0], y: a[1], z: a[2], w: th, h: th, d: th, m, t, c: 0, x2: b[0], y2: b[1], z2: b[2] });
    const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
    this.port(P.port, r, bx, cy, bm);

    // --- fishing piers
    for (const [px, z0, len] of [[P.fish.x - 13, P.fish.z + 30, 56], [P.fish.x - 58, P.fish.z + 30, 38], [P.fish.x + 34, P.fish.z + 30, 44], [P.coco.x + 40, P.coco.z + 40, 36], [P.prawn.x - 150, P.prawn.z + 30, 34]] as const) {
      let z: number = z0;
      while (z < z0 + 170 && this.heightAt(px, z) > 1.35) z++;
      if (this.heightAt(px, z + len) > -0.6) continue;
      const o: P = [];
      const top = 1.45;
      const loot: Prefab['loot'] = [];
      for (let i = 0; i < len / 4; i++) {
        const c = -len / 2 + 2 + i * 4;
        bx(o, 0, -0.16, c, 2.5, 0.16, 3.97, MAT.wood, i % 2 ? 0x9a7b54 : 0x8d6f4a);
        for (const s of [-1, 1]) cy(o, s * 1.12, -7, c + 1.8, 0.13, 7.6 + (i % 2) * 0.35, MAT.wood, 0x6a5136);
      }
      bx(o, 0, -0.16, len / 2 + 2.4, 9, 0.16, 4.8, MAT.wood, 0x93744e);
      for (const x of [-4.1, 4.1]) for (const zz of [len / 2 + 0.4, len / 2 + 4.4]) cy(o, x, -7, zz, 0.15, 9.6, MAT.wood, 0x6a5136);
      o.push({ k: 1, x: 0, y: 2.45, z: len / 2 + 2.4, w: 9.6, h: 1.1, d: 5.6, m: MAT.steel, t: 0x8a6a4a, c: 0 });
      bx(o, -3, 0, len / 2 + 3.4, 1.1, 0.8, 1.1, MAT.wood, 0xa9854f);
      cy(o, 3.3, 0, len / 2 + 3.7, 0.29, 0.88, MAT.metal, 0x2f5f86);
      loot.push({ x: 1.2, y: 0, z: len / 2 + 2.6, tier: 2 }, { x: -1.4, y: 0, z: len / 2 + 1.4, tier: 1 });
      this.prop(o, px, z + len / 2, 0, 2.5, len, top, loot);
    }

    // --- open-air market in the town, smaller ones by the sea
    const stall = (x: number, z: number, q: number) => {
      const o: P = [];
      const t = pick([0xb3261e, 0x1f5fa8, 0x1d7a4c, 0xd08a12, 0xc9c5b8]);
      bx(o, 0, 0.72, 0, 2.3, 0.07, 1.1, MAT.wood, 0xa9854f);
      bx(o, 0, 0, 0.35, 2.2, 0.72, 0.05, MAT.wood, 0x8a6b45, 0);
      bx(o, 0, 0, 0, 2.2, 0.75, 1, -1, 0);
      for (const a of [-1, 1]) for (const b of [-1, 1]) cy(o, a * 1.15, 0, b * 0.75, 0.035, 2.3, MAT.metal, 0x8d979c, 0);
o.push({ k: 1, x: 0, y: 2.18, z: 0, w: 2.8, h: 0.42, d: 2.4, m: MAT.steel, t, c: 0 });
      for (let i = 0; i < 4; i++) bx(o, -0.8 + i * 0.52, 0.79, -0.05 + (i % 2) * 0.16, 0.42, 0.12 + r() * 0.1, 0.5, MAT.plaster, pick([0xb5651d, 0x4f7d2a, 0xc23b22, 0xd9a21b, 0x6b8e23]), 0);
      this.prop(o, x, z, q, 2.8, 2.2, undefined, r() < 0.25 ? [{ x: 0, y: 0, z: -1.3, tier: 1 }] : []);
    };
    for (const [p, n, R] of [[P.town, 26, 74], [P.fish, 7, 60], [P.port, 5, 80], [P.hospital, 4, 50]] as const) for (let i = 0; i < n * 6 && n; i++) {
      const x = p.x + (r() - 0.5) * 2 * R;
      const z = p.z + (r() - 0.5) * 2 * R;
      if (this.onRoad(x, z, 1.6, 1.4) || i % 6) continue;
      stall(x, z, Math.floor(r() * 4));
    }

    // --- everyday clutter around the houses
    const clutter = (x: number, z: number) => {
      const o: P = [];
      const k = r();
      if (k < 0.26) {
        // glazed rain jars
        const n = 1 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) {
          const x0 = i * 1.02 - n * 0.5 + 0.5;
          cy(o, x0, 0, 0, 0.36, 0.18, MAT.plaster, 0x7a4a2e);
          cy(o, x0, 0.18, 0, 0.46, 0.62, MAT.plaster, 0x8a5636);
          cy(o, x0, 0.8, 0, 0.34, 0.16, MAT.plaster, 0x7a4a2e);
          cy(o, x0, 0.96, 0, 0.38, 0.05, MAT.metal, 0xaab0b2, 0);
        }
        this.prop(o, x, z, Math.floor(r() * 2), n * 1.02, 1);
      } else if (k < 0.5) {
        const n = 1 + Math.floor(r() * 4);
        const t = pick([0x2f5f86, 0x9c3b2c, 0x6d7a3a, 0x8a5a34]);
        for (let i = 0; i < n; i++) cy(o, (i % 2) * 0.62 - 0.3, 0, Math.floor(i / 2) * 0.62 - 0.3, 0.29, 0.88, MAT.metal, r() < 0.3 ? 0x8a5a34 : t);
        this.prop(o, x, z, 0, 1.3, 1.3);
      } else if (k < 0.66) {
        const n = 2 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) cy(o, (r() - 0.5) * 0.07, i * 0.21, (r() - 0.5) * 0.07, 0.34, 0.2, MAT.metal, 0x1b1c1e);
        this.prop(o, x, z, 0, 0.8, 0.8);
      } else if (k < 0.82) {
        const n = 2 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++) {
          for (const e of [-0.45, 0, 0.45]) bx(o, 0, i * 0.15, e, 1.2, 0.1, 0.09, MAT.wood, 0x8d6f4a, 0);
          for (let q = 0; q < 5; q++) bx(o, -0.5 + q * 0.25, i * 0.15 + 0.1, 0, 0.17, 0.03, 1.05, MAT.wood, 0xb08c5c, 0);
        }
        bx(o, 0, 0, 0, 1.2, n * 0.15, 1.05, -1, 0);
        this.prop(o, x, z, Math.floor(r() * 2), 1.3, 1.2);
      } else {
        // bench
        bx(o, 0, 0.42, 0, 1.6, 0.06, 0.42, MAT.wood, 0x9c7650);
        for (const e of [-0.65, 0.65]) bx(o, e, 0, 0, 0.09, 0.42, 0.38, MAT.concrete, 0xb9b4a8, 0);
        bx(o, 0, 0.62, -0.2, 1.6, 0.3, 0.05, MAT.wood, 0x9c7650, 0);
        this.prop(o, x, z, Math.floor(r() * 4), 1.7, 0.6);
      }
    };
    const homes = this.buildings.filter((b) => b.type !== 'prop' && b.type !== 'tower');
    for (const b of homes) {
      const n = b.type === 'hangar' || b.type === 'office' ? 1 : 2;
      for (let i = 0; i < n; i++) {
        if (r() < 0.3) continue;
        const sx = r() < 0.5 ? -1 : 1;
        const sz = r() < 0.5 ? -1 : 1;
        const x = b.x + (r() < 0.5 ? sx * (b.hw + 1.1) : (r() - 0.5) * 2 * b.hw);
        const z = Math.abs(x - b.x) > b.hw ? b.z + (r() - 0.5) * 2 * b.hd : b.z + sz * (b.hd + 1.1);
        if (this.doors.some((d) => Math.hypot(d.ox - x, d.oz - z) < 2.6 || Math.hypot(d.ix - x, d.iz - z) < 2)) continue;
        if (this.onRoad(x, z, 0.8, 0.8)) continue;
        clutter(x, z);
      }
    }

    // --- roadside shelters
    for (const rd of this.roads) {
      if (!rd.paved || rd.width > 8) continue;
      const n = rd.pts.length / 2;
      for (let i = 48 + Math.floor(r() * 40); i < n - 40; i += 95 + Math.floor(r() * 50)) {
        const dx = rd.pts[i * 2 + 2] - rd.pts[i * 2];
        const dz = rd.pts[i * 2 + 3] - rd.pts[i * 2 + 1];
        const L = Math.hypot(dx, dz) || 1;
        const s = r() < 0.5 ? -1 : 1;
        const off = rd.width / 2 + 3.4;
        const x = rd.pts[i * 2] + (-dz / L) * s * off;
        const z = rd.pts[i * 2 + 1] + (dx / L) * s * off;
        const vx = (dz / L) * s;
        const vz = (-dx / L) * s;
        const q = Math.abs(vx) > Math.abs(vz) ? (vx > 0 ? 1 : 3) : vz > 0 ? 0 : 2;
        if (this.onRoad(x, z, 2, 1.6) || this.heightAt(x, z) < 2) continue;
        const o: P = [];
        bx(o, 0, -0.8, 0, 4.4, 0.95, 2.6, MAT.concrete, 0xb4afa3);
        for (const a of [-1, 1]) for (const b of [-1, 1]) bx(o, a * 1.95, 0.15, b * 1.05, 0.16, 2.3, 0.16, MAT.wood, 0x7a5a3a);
        bx(o, 0, 0.15, -1.08, 3.8, 0.95, 0.09, MAT.wood, 0xa98a5e);
        for (const a of [-1, 1]) bx(o, a * 1.98, 0.15, -0.35, 0.09, 0.95, 1.4, MAT.wood, 0xa98a5e);
        bx(o, 0, 0.55, -0.72, 3.6, 0.06, 0.45, MAT.wood, 0x9c7650);
        bx(o, 0, 0.15, -0.72, 3.4, 0.4, 0.3, -1, 0);
        o.push({ k: 1, x: 0, y: 2.42, z: 0, w: 5.2, h: 0.95, d: 3.5, m: MAT.tile, t: pick([0x9c4a30, 0x3f5b4c, 0x35506b]), c: 0 });
        bx(o, 0, 2.42, 0, 5, 0.3, 3.2, -1, 0);
        this.prop(o, x, z, q, 4.4, 2.6, this.heightAt(x, z) + 0.05, r() < 0.6 ? [{ x: 0.9, y: 0.15, z: 0.4, tier: 1 }] : []);
      }
    }

    // --- filling station on the way out of town
    this.station(P.town.x + 146, P.town.z - 26, r);
    this.station(P.mill.x - 122, P.mill.z + 38, r);

    // --- straw bales give the open fields some cover
    const nz = (x: number, z: number) => smooth(0.2, 0.26, this.noise.fbm(x / 260 - 40, z / 260 + 200, 2)) * (1 - smooth(-0.02, 0.3, this.noise.fbm(x / 210 + 120, z / 210 + 60, 3)));
    for (let i = 0; i < 900; i++) {
      const x = (r() - 0.5) * 1700;
      const z = (r() - 0.5) * 1700;
      const y = this.heightAt(x, z);
      if (y < 4 || y > 26 || nz(x, z) < 0.6 || this.maskAt(x, z, 0) > 0.02 || this.maskAt(x, z, 2) > 0.3) continue;
      const o: P = [];
      const n = r() < 0.6 ? 1 : 2 + Math.floor(r() * 2);
      for (let k = 0; k < n; k++) cy(o, k * 1.42 - (n - 1) * 0.71, -0.15, (k % 2) * 0.25, 0.68, 1.35, MAT.wood, 0xd9bd74);
      if (n === 3) cy(o, 0, 1.2, 0.1, 0.68, 1.2, MAT.wood, 0xe0c680);
      this.prop(o, x, z, Math.floor(r() * 2), n * 1.42, 1.5, y);
    }
  }

  private station(x: number, z: number, r: Rng) {
    // slide to the closest flat spot beside a road
    for (let k = 0; k < 400; k++) {
      const a = k * 2.399;
      const R = Math.sqrt(k) * 5;
      const px = x + Math.cos(a) * R;
      const pz = z + Math.sin(a) * R;
      const y = this.heightAt(px, pz);
      if (y < 3 || this.onRoad(px, pz, 8, 6) || this.overlaps(px, pz, 8, 9, 1)) continue;
      let near = false;
      for (const d of [11, 13, 15]) for (const s of [-1, 1]) if (this.maskAt(px, pz + s * d, 0) > 0.4) near = true;
      if (!near) continue;
      let mx = 0;
      for (const [i, j] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) mx = Math.max(mx, Math.abs(this.heightAt(px + i, pz + j) - y));
      if (mx > 1.3) continue;
      const o: Prefab['parts'] = [];
      const add = (x0: number, y0: number, z0: number, w: number, h: number, d: number, m: number, t: number, c: 0 | 1 = 1) => o.push({ k: 0, x: x0, y: y0, z: z0, w, h, d, m, t, c });
      add(0, -1.2, 0, 14, 1.28, 9, MAT.concrete, 0xa8a49a);
      for (const a2 of [-4.6, 4.6]) for (const b of [-2.4, 2.4]) o.push({ k: 2, x: a2, y: 0.08, z: b, w: 0.34, h: 4.5, d: 0.34, m: MAT.metal, t: 0xe8e6de, c: 1 });
      add(0, 4.58, 0, 14.4, 0.16, 9.2, MAT.steel, 0xd8d6cc);
      add(0, 4.5, 4.6, 14.6, 0.85, 0.14, MAT.metal, 0x1d7a4c, 0);
      add(0, 4.5, -4.6, 14.6, 0.85, 0.14, MAT.metal, 0x1d7a4c, 0);
      for (const s of [-1, 1]) add(s * 7.25, 4.5, 0, 0.14, 0.85, 9.2, MAT.metal, 0x1d7a4c, 0);
      add(0, 4.72, 4.69, 14.62, 0.16, 0.04, MAT.metal, 0xe9b21c, 0);
      add(0, 4.72, -4.69, 14.62, 0.16, 0.04, MAT.metal, 0xe9b21c, 0);
      for (const a2 of [-3, 3]) {
        add(a2, 0.08, 0, 1.3, 0.16, 5.4, MAT.concrete, 0xc7c2b6);
        for (const b of [-1.4, 1.4]) {
          add(a2, 0.24, b, 0.62, 1.55, 0.5, MAT.metal, 0xe8e6de);
          add(a2, 1.35, b, 0.66, 0.34, 0.54, MAT.metal, 0x14181a, 0);
          add(a2, 0.5, b, 0.65, 0.5, 0.53, MAT.metal, 0x1d7a4c, 0);
          add(a2 + 0.36, 0.95, b, 0.08, 0.4, 0.1, MAT.metal, 0x15171a, 0);
        }
      }
      this.prop(o, px, pz, 0, 14, 9, y + 0.05, [{ x: -5.5, y: 0.08, z: 2, tier: 1 }, { x: 5.6, y: 0.08, z: -1.6, tier: 2 }]);
      this.flattenPad({ x: px, z: pz, hw: 7, hd: 4.5, y });
      for (const s of [-1, 1]) {
        const b = this.place('shop', px + s * 1.5, pz - s * 15, s > 0 ? 0 : 2, r, y);
        if (!b) continue;
        this.flattenPad(b);
        break;
      }
      return;
    }
  }

  /** Deep-water quay with a gantry crane and a moored freighter you can climb onto. */
  private port(
    p: Poi,
    r: Rng,
    bx: (o: Prefab['parts'], x: number, y: number, z: number, w: number, h: number, d: number, m: number, t: number, c?: 0 | 1) => void,
    cy: (o: Prefab['parts'], x: number, y: number, z: number, R: number, h: number, m: number, t: number, c?: 0 | 1) => void,
    bm: (o: Prefab['parts'], a: [number, number, number], b: [number, number, number], th: number, m: number, t: number) => void,
  ) {
    const top = p.h - 0.04;
    const qx = p.x + 142;
    const qz = p.z + 26;
    const o: Prefab['parts'] = [];
    const W = 76;
    const D = 46;
    bx(o, 0, -13, 0, W, 13, D, MAT.concrete, 0xb0aba0);
    for (const s of [-1, 1]) {
      bx(o, 0, -0.02, s * (D / 2 - 0.35), W, 0.24, 0.7, MAT.concrete, 0xc7bd9a);
      for (let i = -4; i <= 4; i++) cy(o, i * 8.6, -3.4, s * (D / 2 + 0.28), 0.42, 2.4, MAT.metal, 0x17181a, 0);
    }
    bx(o, W / 2 - 0.35, -0.02, -12, 0.7, 0.24, D - 25, MAT.concrete, 0xc7bd9a);
    bx(o, W / 2 - 0.35, -0.02, 17, 0.7, 0.24, 11, MAT.concrete, 0xc7bd9a);
    for (let i = -3; i <= 3; i++) for (const x of [W / 2 - 1.1]) cy(o, x, 0, i * 6.8, 0.22, 0.5, MAT.metal, 0xc8922a);
    // rail-mounted gantry
    const G = 0xd08a12;
    const cx = W / 2 - 13;
    for (const x of [cx - 7, cx + 7]) for (const z of [-6, 6]) {
      bx(o, x, 0, z, 0.9, 21, 0.9, MAT.metal, G);
      bx(o, x, 0, z, 2.4, 0.8, 1.3, MAT.metal, 0x343a46);
    }
    for (const z of [-6, 6]) {
      bx(o, cx, 9.4, z, 14, 0.7, 0.6, MAT.metal, G, 0);
      bm(o, [cx - 7, 10, z], [cx + 7, 20.6, z], 0.34, MAT.metal, G);
      bm(o, [cx + 7, 10, z], [cx - 7, 20.6, z], 0.34, MAT.metal, G);
    }
    for (const x of [cx - 7, cx + 7]) bx(o, x, 20.4, 0, 0.7, 0.9, 13, MAT.metal, G, 0);
    for (const z of [-2.2, 2.2]) bx(o, cx + 6, 21.2, z, 52, 1.1, 0.5, MAT.metal, G, 0);
    for (let i = 0; i < 13; i++) bm(o, [cx - 19 + i * 4, 21.6, i % 2 ? -2.2 : 2.2], [cx - 15 + i * 4, 21.6, i % 2 ? 2.2 : -2.2], 0.2, MAT.metal, G);
    bx(o, cx, 28.6, 0, 0.8, 0.8, 4, MAT.metal, G, 0);
    for (const z of [-2.2, 2.2]) {
      bm(o, [cx, 22, z], [cx, 29, z], 0.5, MAT.metal, G);
      bm(o, [cx, 29, z], [cx + 30, 22.2, z], 0.16, MAT.metal, 0x343a46);
      bm(o, [cx, 29, z], [cx - 18, 22.2, z], 0.16, MAT.metal, 0x343a46);
    }
    bx(o, cx + 15, 18.6, 0, 3, 2.4, 2.8, MAT.metal, 0xdfe2e2, 0);
    bx(o, cx - 12, 22.2, 0, 7, 3.2, 4.2, MAT.steel, 0xc9c9c4, 0);
    for (const z of [-0.7, 0.7]) bm(o, [cx + 21, 21.2, z], [cx + 21, 14.4, z], 0.06, MAT.metal, 0x15171a);
    bx(o, cx + 21, 11.8, 0, 6.06, 2.6, 2.44, MAT.steel, 0x2f5f86);
    this.prop(o, qx, qz, 0, W, D, top, [], true);
    this.rects.pop();
    for (let i = 0; i < 26; i++) {
      const x = qx - W / 2 + 10 + r() * (W - 38);
      const z = qz - D / 2 + 5 + r() * (D - 10);
      if (this.overlaps(x, z, 3.2, 1.4, 0.8)) continue;
      const cols = [0x9c3b2c, 0x2f5f86, 0x3b6f4d, 0xb88a2c, 0x7d8387];
      const c: Prefab['parts'] = [];
      const n = 1 + Math.floor(r() * 2.6);
      for (let k = 0; k < n; k++) {
        const t = cols[Math.floor(r() * cols.length)];
        bx(c, 0, k * 2.62, 0, 6.06, 2.6, 2.44, MAT.steel, t);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(c, sx * 2.98, k * 2.62, sz * 1.17, 0.16, 2.62, 0.16, MAT.metal, t, 0);
      }
      this.prop(c, x, z, 0, 6.2, 2.6, top, r() < 0.4 ? [{ x: 0, y: 0, z: 2, tier: 2 }] : []);
    }
    this.rects.push([qx - W / 2, qz - D / 2, qx + W / 2, qz + D / 2]);

    // --- freighter, bow toward -z
    const f: Prefab['parts'] = [];
    const loot: Prefab['loot'] = [];
    const L = 66;
    const B2 = 12.5;
    const hull = (z0: number, z1: number, w: number, seen = true) => {
      const c = (z0 + z1) / 2;
      const d = z1 - z0;
      const m = seen ? MAT.metal : -1; // plain painted plate, the ribbed steel is for containers
      bx(f, 0, -9, c, w, 3.4, d, m, 0x6e2a20);
      bx(f, 0, -5.6, c, w, 5.6, d, m, 0x26323c);
      for (const s of [-1, 1]) bx(f, s * (w / 2 - 0.08), 0, c, 0.16, 0.95, d, m, 0x26323c);
    };
    hull(-20, L - 34, B2);
    bx(f, 0, -5.7, (L - 54) / 2, B2 + 0.04, 0.16, L - 14, MAT.metal, 0xdcdcd2, 0);
    bx(f, 0, 0, (L - 54) / 2, B2 - 0.32, 0.012, L - 14, MAT.metal, 0x5f7468, 0); // deck paint
    // the bow: steps to stand on and be stopped by, inside a skin that is drawn round and raked
    for (const [a, b, w] of [[-23, -20, 11.6], [-26, -23, 10.2], [-28.6, -26, 8.4], [-30.8, -28.6, 6.2], [-32.4, -30.8, 3.8], [-33.4, -32.4, 1.6]]) hull(a, b, w, false);
    bx(f, 0, 0, -33.3, 1.6, 0.95, 0.16, -1, 0);
    const skin = (u: number, y: number, inset = 0): number[] => {
      const k = clamp((y + 9) / 9.95, 0, 1); // keel to rail
      const len = 10.4 + 3.4 * k * (0.55 + 0.45 * k);
      const half = (B2 / 2 - inset) * (1 - u ** (1.35 + 0.5 * k));
      return [half, y, -20 - (len - inset) * u];
    };
    const plate = (rows: number[], tint: number, inset: number, out: 1 | -1) => {
      const N = 14;
      const nrm = (u: number, y: number): number[] => {
        const a = skin(Math.max(0, u - 0.02), y, inset);
        const b2 = skin(Math.min(1, u + 0.02), y, inset);
        const c = skin(u, y - 0.2, inset);
        const e = skin(u, y + 0.2, inset);
        const p = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]];
        const q = [e[0] - c[0], e[1] - c[1], e[2] - c[2]];
        const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        const l = (Math.hypot(n[0], n[1], n[2]) || 1) * (n[0] < 0 ? -1 : 1) * out;
        return n.map((v) => v / l);
      };
      for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N; i++) for (const s of [1, -1]) {
        const c = [[i / N, rows[j]], [(i + 1) / N, rows[j]], [(i + 1) / N, rows[j + 1]], [i / N, rows[j + 1]]];
        if (s * out < 0) c.reverse();
        const at = c.flatMap(([u, y]) => { const v = skin(u, y, inset); return [v[0] * s, v[1], v[2]]; });
        const nr = c.flatMap(([u, y]) => { const v = nrm(u, y); return [v[0] * s, v[1], v[2]]; });
        f.push({ k: 5, x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, m: MAT.metal, t: tint, c: 0, at, nr, uv: c.flatMap(([u, y]) => [u * 15, y]) });
      }
    };
    plate([-9, -7.3, -5.6], 0x6e2a20, 0, 1);
    plate([-5.6, -3.7, -1.8, 0, 0.95], 0x26323c, 0, 1);
    plate([0, 0.95], 0x26323c, 0.16, -1);
    plate([-5.7, -5.54], 0xdcdcd2, -0.02, 1);
    for (let i = 0; i < 14; i++) for (const [y, a, b] of [[0, 0, 0], [0.95, -0.03, 0.2]]) for (const s of a === b ? [0] : [1, -1]) {
      // deck from side to side, then the rail on top of the bulwark
      const [p, q2] = [skin(i / 14, y, a), skin((i + 1) / 14, y, a)];
      const [c, e] = s ? [skin((i + 1) / 14, y, b), skin(i / 14, y, b)] : [[-q2[0], y, q2[2]], [-p[0], y, p[2]]];
      const v = [p, q2, c, e].map((o) => [o[0] * (s || 1), o[1], o[2]]);
      if (s < 0) v.reverse();
      f.push({ k: 5, x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, m: MAT.metal, t: s ? 0xb9bdb6 : 0x5f7468, c: 0, at: v.flat(), nr: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], uv: v.flatMap((o) => [o[0], o[2]]) });
    }
    // gap in the bulwark for the gangway
    for (let i = f.length - 1; i >= 0; i--) if (f[i].h === 0.95 && f[i].d > 40 && f[i].x < 0) {
      const w = f[i];
      f.splice(i, 1);
      bx(f, w.x, 0, -9.5, 0.16, 0.95, 21, MAT.metal, 0x26323c);
      bx(f, w.x, 0, 18.4, 0.16, 0.95, L - 34 - 4.8, MAT.metal, 0x26323c);
    }
    bx(f, -7.1, -0.12, 3, 3.6, 0.14, 2.2, MAT.wood, 0x9c7650);
    // bridge
    const bz = 24;
    const wall = (y: number, w: number, d: number, h: number, door: boolean) => {
      const t = 0xe8e6de;
      const th = 0.16;
      for (const s of [-1, 1]) {
        bx(f, s * (w / 2 - th / 2), y, bz, th, 1.05, d, MAT.metal, t);
        bx(f, s * (w / 2 - th / 2), y + 1.9, bz, th, h - 1.9, d, MAT.metal, t);
        for (const k of [-0.5, -0.18, 0.18, 0.5]) bx(f, s * (w / 2 - th / 2), y + 1.05, bz + k * (d - 0.4), th, 0.85, 0.5, MAT.metal, t);
      }
      bx(f, 0, y, bz + d / 2 - th / 2, w - 0.3, h, th, MAT.metal, t);
      if (door) for (const s of [-1, 1]) bx(f, s * (w / 4 + 0.35), y, bz - d / 2 + th / 2, w / 2 - 0.85, h, th, MAT.metal, t);
      if (door) bx(f, 0, y + 2.15, bz - d / 2 + th / 2, 1.6, h - 2.15, th, MAT.metal, t);
      else {
        bx(f, 0, y, bz - d / 2 + th / 2, w - 0.3, 1.0, th, MAT.metal, t);
        bx(f, 0, y + 1.95, bz - d / 2 + th / 2, w - 0.3, h - 1.95, th, MAT.metal, t);
      }
    };
    wall(0, 9, 10, 2.8, true);
    bx(f, 1.1, 2.8, bz, 7.6, 0.16, 10.4, MAT.floor, 0x9fa5a6);
    bx(f, -3.6, 2.8, bz - 3.1, 1.8, 0.16, 4.2, MAT.floor, 0x9fa5a6);
    for (let i = 0; i < 11; i++) bx(f, -3.6, (i + 1) * 0.269 - 0.2, bz + 4.4 - i * 0.48, 1.3, 0.2, 0.5, MAT.metal, 0x8d979c);
    wall(2.96, 9, 10, 2.6, false);
    bx(f, 0, 5.56, bz, 10.4, 0.18, 11, MAT.metal, 0xdfe2e2);
    cy(f, 0, 5.7, bz + 2, 1.1, 4.4, MAT.metal, 0xb3261e);
    cy(f, 0, 9.2, bz + 2, 1.14, 0.7, MAT.metal, 0x17181a, 0);
    bm(f, [0, 5.7, bz - 3], [0, 12.6, bz - 3], 0.18, MAT.metal, 0xdfe2e2);
    bm(f, [-2, 11, bz - 3], [2, 11, bz - 3], 0.1, MAT.metal, 0xdfe2e2);
    // cargo
    const cols = [0x9c3b2c, 0x2f5f86, 0x3b6f4d, 0xb88a2c, 0x7d8387, 0xc9c9c4];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const n = Math.floor(r() * 3);
      for (let k = 0; k < n; k++) bx(f, -3.4 + j * 3.4, k * 2.62, -16 + i * 9.6 + (i > 1 ? 4.4 : 0), 2.44, 2.6, 6.06, MAT.steel, cols[Math.floor(r() * cols.length)]);
    }
    loot.push({ x: 2, y: 0, z: bz - 2, tier: 3 }, { x: -1.5, y: 0, z: bz + 2, tier: 2 }, { x: 1.4, y: 2.96, z: bz - 2.5, tier: 3 }, { x: 3, y: 2.96, z: bz + 2.5, tier: 2 }, { x: 0, y: 0, z: -25, tier: 2 }, { x: 3.8, y: 0, z: 6, tier: 2 });
    this.prop(f, qx + W / 2 + 2.6 + B2 / 2, qz + 0, 0, B2, L, top, loot, true);
    void HALF;
  }

  private flattenPad(b: Pick<Building, 'x' | 'y' | 'z' | 'hw' | 'hd'>) {
    const R = 9;
    const i0 = Math.max(0, Math.floor((b.x - b.hw - R + HALF) / GS));
    const i1 = Math.min(GN - 1, Math.ceil((b.x + b.hw + R + HALF) / GS));
    const j0 = Math.max(0, Math.floor((b.z - b.hd - R + HALF) / GS));
    const j1 = Math.min(GN - 1, Math.ceil((b.z + b.hd + R + HALF) / GS));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i * GS - HALF;
      const z = j * GS - HALF;
      const d = Math.hypot(Math.max(0, Math.abs(x - b.x) - b.hw), Math.max(0, Math.abs(z - b.z) - b.hd));
      const k = j * GN + i;
      const road = this.mask[k * 4] / 255;
      this.height[k] = lerp(this.height[k], b.y, (1 - smooth(2.2, R, d)) * (1 - road));
      const t = Math.round(255 * 0.4 * (1 - smooth(0.5, 5, d)));
      if (t > this.mask[k * 4 + 2]) this.mask[k * 4 + 2] = t;
    }
  }

  // ------------------------------------------------------------------ nature
  private genNature() {
    const r = makeRng(this.seed ^ 0x77d1);
    const n = this.noise;
    const T: number[] = [];
    const K: number[] = [];
    const nrm = { x: 0, y: 1, z: 0 };
    // forest and crop land, from samples 8 m apart
    const M = 4;
    const W = (GN - 1) / M + 1;
    const wood = new Float32Array(W * W);
    const crop = new Float32Array(W * W);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const x = i * M * GS - HALF;
      const z = j * M * GS - HALF;
      wood[j * W + i] = n.fbm(x / 210 + 120, z / 210 + 60, 3);
      crop[j * W + i] = n.fbm(x / 260 - 40, z / 260 + 200, 2);
    }
    const bi = (g: Float32Array, i: number, j: number) => {
      const a = Math.min(W - 2, (i / M) | 0);
      const b = Math.min(W - 2, (j / M) | 0);
      const u = i / M - a;
      const v = j / M - b;
      const k = b * W + a;
      return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + W] * (1 - u) + g[k + W + 1] * u) * v;
    };
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
      const k = j * GN + i;
      const h = this.height[k];
      if (h < 0) continue;
      const f = smooth(-0.02, 0.3, bi(wood, i, j) + Math.max(0, h - 30) / 160);
      this.mask[k * 4 + 1] = Math.round(255 * f);
      if (h > 4 && h < 26) this.mask[k * 4 + 3] = Math.round(255 * smooth(0.2, 0.26, bi(crop, i, j)) * (1 - f));
    }
    const RP = this.pois.find((p) => p.id === 'rubber')!;
    const gum = (x: number, z: number) => 1 - smooth(0.86, 1.02, Math.hypot((x - RP.x) / 190, (z - RP.z) / 150) + n.at(x / 60, z / 60) * 0.1);
    this.around(RP.x, RP.z, 215, (k, x, z) => {
      const g = gum(x, z);
      this.mask[k * 4 + 1] = Math.round(lerp(this.mask[k * 4 + 1], 255 * 0.72, g));
      this.mask[k * 4 + 3] = Math.round(this.mask[k * 4 + 3] * (1 - g));
    });
    // --- the plantation: straight rows of tapped trees
    const G: number[] = [];
    for (let i = -28; i <= 28; i++) for (let k = -50; k <= 50; k++) {
      const x = RP.x + i * 6.8 + (r() - 0.5) * 0.5;
      const z = RP.z + k * 3.1 + (r() - 0.5) * 0.5;
      const a = r() * Math.PI * 2;
      const s = 0.62 + r() * 0.12;
      const miss = r() < 0.06;
      if (miss || gum(x, z) < 0.5 || this.maskAt(x, z, 0) > 0.03 || this.overlaps(x, z, 0, 0, 2.6)) continue;
      const y = this.heightAt(x, z);
      this.normalAt(x, z, nrm);
      if (y < 2.4 || nrm.y < 0.86) continue;
      T.push(2, x, y - 0.1, z, a, s);
      G.push(x, y, z, a);
    }
    // --- the mangrove: low crowns on stilt roots, nipa fronds along the creeks
    const J: number[] = [];
    for (let j = 0; j < 90; j++) for (let i = 0; i < 90; i++) {
      const x = 540 + (i + r()) * 4.7;
      const z = 60 + (j + r()) * 4.5;
      const roll = r();
      const a = r() * Math.PI * 2;
      const sv = r();
      if (mangroveAt(n, x, z) < 0.45 || this.maskAt(x, z, 0) > 0.03 || this.overlaps(x, z, 0, 0, 1.5)) continue;
      const y = this.heightAt(x, z);
      if (y < -0.9 || y > 2.2) continue;
      const open = n.at(x / 34, z / 34 + 9);
      if (y < 0.05 ? roll < 0.3 : roll < 0.1) T.push(sv < 0.5 ? 5 : 6, x, y - NIPA * 0.62, z, a, 0.62);
      else if (open > -0.25 && roll < 0.8) {
        const s = 0.42 + sv * 0.2;
        const up = Math.max(0.55, 1.5 - y);
        T.push(1, x, y + up, z, a, s);
        J.push(x, y, z, a, up + 0.5);
      }
    }
    this.rubber = new Float32Array(G);
    this.roots = new Float32Array(J);
    // --- scrub and palms holding on to the limestone
    for (let i = 0; i < this.pillars.length; i += 6) {
      const [px, pz, pr, , top] = this.pillars.subarray(i, i + 5);
      const m = Math.round(pr * pr * 0.09) + 3;
      for (let k = 0; k < m; k++) {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * pr * 0.9;
        const q = r();
        const s = q < 0.62 ? 0.9 + r() * 1.3 : 0.4 + r() * 0.45;
        T.push(q < 0.4 ? 8 : q < 0.62 ? 9 : q < 0.86 ? 1 : q < 0.93 ? 0 : 6, px + Math.cos(a) * d, top + crown(pr, d) - 0.5, pz + Math.sin(a) * d, a, s);
      }
      // and on ledges down the sides
      const foot = Math.max(3.5, this.heightAt(px, pz) + 3);
      for (let k = 0; k < pr * Math.min(2.4, top / 26); k++) {
        const a = r() * Math.PI * 2;
        const x = px + Math.cos(a) * (pr - 0.2);
        const z = pz + Math.sin(a) * (pr - 0.2);
        const y = foot + Math.pow(r(), 0.7) * (top - foot - 1);
        if (this.inPillar(x, z, i, y + 2)) continue;
        const q = r();
        T.push(q < 0.5 ? 8 : q < 0.86 ? 9 : 1, x, y, z, a, q < 0.86 ? 0.8 + r() * 1.3 : 0.28 + r() * 0.2);
      }
    }
    const S = 8.6;
    const N = Math.floor((HALF * 2) / S);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + r()) * S - HALF;
      const z = (j + r()) * S - HALF;
      const roll = r();
      const yaw = r() * Math.PI * 2;
      const sv = r();
      const y = this.heightAt(x, z);
      if (y < 1.7 || inKarst(x, z, 2) || gum(x, z) > 0.5 || mangroveAt(n, x, z) > 0.25) continue;
      if (this.maskAt(x, z, 0) > 0.03) continue;
      this.normalAt(x, z, nrm);
      const forest = this.maskAt(x, z, 1);
      const town = this.maskAt(x, z, 2);
      const field = this.maskAt(x, z, 3);
      const coast = 1 - smooth(4, 10, y);
      if (nrm.y < 0.72) {
        if (roll < 0.18) K.push(Math.floor(r() * 3), x, y - 0.3, z, yaw, 1 + sv * sv * 3.2);
        continue;
      }
      if (this.overlaps(x, z, 0, 0, 3.2)) continue;
      let p = 0.045 + forest * 0.78;
      p *= 1 - town * 0.86;
      p *= 1 - field * 0.9;
      if (coast > 0.3) p = Math.max(p * 0.6, 0.17 * coast * (1 - town * 0.4));
      if (roll < p) {
        let sp: number;
        const q = r();
        if (coast > 0.35 || (town > 0.3 && q < 0.6)) sp = q < 0.55 ? 5 : q < 0.9 ? 6 : 7;
        else if (y > 58 && q < 0.3) sp = q < 0.16 ? 3 : 4;
        else sp = q < 0.4 ? 0 : q < 0.68 ? 1 : 2;
        T.push(sp, x, y - 0.12, z, yaw, 0.78 + sv * 0.5);
      } else if (roll < p + 0.1 + forest * 0.2 && town < 0.5 && field < 0.4) {
        const q = r();
        T.push(q < 0.45 ? 8 : q < 0.9 ? 9 : 7, x, y - 0.06, z, yaw, 0.75 + sv * 0.7);
      } else if (roll > 0.992 - Math.max(0, y - 25) / 2500) {
        K.push(Math.floor(r() * 3), x, y - 0.25, z, yaw, 0.6 + sv * sv * 2.4);
      }
    }
    this.trees = new Float32Array(T);
    this.rocks = new Float32Array(K);
  }

  // ------------------------------------------------------------------ colliders
  private buildGrid() {
    const bx: number[] = [];
    const bm: number[] = [];
    const br: number[] = [];
    for (const b of this.buildings) for (const p of b.prefab.parts) {
      if (!p.c) continue;
      const [x, z] = this.rot(p.x, p.z, b.q);
      const odd = b.q % 2 === 1;
      const w = (odd ? p.d : p.w) / 2;
      const d = (odd ? p.w : p.d) / 2;
      bx.push(b.x + x - w, b.y + p.y, b.z + z - d, b.x + x + w, b.y + p.y + p.h, b.z + z + d);
      bm.push(p.m);
      br.push(p.k === 2 ? 1 : 0);
    }
    this.box = new Float32Array(bx);
    this.boxMat = new Int8Array(bm);
    this.boxRound = new Uint8Array(br);
    this.boxCount = bm.length;
    const cy: number[] = [];
    for (let i = 0; i < this.trees.length; i += 6) {
      const R = TRUNK_R[this.trees[i]] * this.trees[i + 5];
      if (R > 0) cy.push(this.trees[i + 1], this.trees[i + 3], R, this.trees[i + 2] - 1, this.trees[i + 2] + 6 * this.trees[i + 5], 2);
    }
    for (let i = 0; i < this.rocks.length; i += 6) {
      const s = this.rocks[i + 5];
      cy.push(this.rocks[i + 1], this.rocks[i + 3], s * 0.72, this.rocks[i + 2] - 1, this.rocks[i + 2] + s * 0.78, 3);
    }
    for (let i = 0; i < this.pillars.length; i += 6) cy.push(this.pillars[i], this.pillars[i + 1], this.pillars[i + 2], this.pillars[i + 3], this.pillars[i + 4], 3);
    this.cyl = new Float32Array(cy);
    this.cylCount = cy.length / 6;
    const cells = this.cn * this.cn;
    const cell = (v: number) => clamp(Math.floor((v + HALF) / this.cs), 0, this.cn - 1);
    const make = (n: number, ext: (i: number) => [number, number, number, number]): [Int32Array, Int32Array] => {
      const cnt = new Int32Array(cells + 1);
      const each = (fn: (c: number, i: number) => void) => {
        for (let i = 0; i < n; i++) {
          const [a, b, c, d] = ext(i);
          for (let z = cell(b); z <= cell(d); z++) for (let x = cell(a); x <= cell(c); x++) fn(z * this.cn + x, i);
        }
      };
      each((c) => cnt[c + 1]++);
      for (let i = 0; i < cells; i++) cnt[i + 1] += cnt[i];
      const pos = cnt.slice();
      const list = new Int32Array(cnt[cells]);
      each((c, i) => (list[pos[c]++] = i));
      return [cnt, list];
    };
    const m = 0.05;
    [this.bStart, this.bList] = make(this.boxCount, (i) => [this.box[i * 6] - m, this.box[i * 6 + 2] - m, this.box[i * 6 + 3] + m, this.box[i * 6 + 5] + m]);
    [this.cStart, this.cList] = make(this.cylCount, (i) => [this.cyl[i * 6] - this.cyl[i * 6 + 2], this.cyl[i * 6 + 1] - this.cyl[i * 6 + 2], this.cyl[i * 6] + this.cyl[i * 6 + 2], this.cyl[i * 6 + 1] + this.cyl[i * 6 + 2]]);
    this.stamp = new Int32Array(this.boxCount + this.cylCount);
  }

  forBoxes(x0: number, z0: number, x1: number, z1: number, fn: (i: number) => void) {
    const c = (v: number) => clamp(Math.floor((v + HALF) / this.cs), 0, this.cn - 1);
    const id = ++this.stampId;
    for (let z = c(z0); z <= c(z1); z++) for (let x = c(x0); x <= c(x1); x++) {
      const k = z * this.cn + x;
      for (let q = this.bStart[k]; q < this.bStart[k + 1]; q++) {
        const i = this.bList[q];
        if (this.stamp[i] === id) continue;
        this.stamp[i] = id;
        fn(i);
      }
    }
  }
  forCyls(x0: number, z0: number, x1: number, z1: number, fn: (i: number) => void) {
    const c = (v: number) => clamp(Math.floor((v + HALF) / this.cs), 0, this.cn - 1);
    const id = ++this.stampId;
    for (let z = c(z0); z <= c(z1); z++) for (let x = c(x0); x <= c(x1); x++) {
      const k = z * this.cn + x;
      for (let q = this.cStart[k]; q < this.cStart[k + 1]; q++) {
        const i = this.cList[q];
        const s = this.boxCount + i;
        if (this.stamp[s] === id) continue;
        this.stamp[s] = id;
        fn(i);
      }
    }
  }

  /** Highest walkable surface at (x,z) not above maxY. */
  groundAt(x: number, z: number, maxY: number, radius = 0.22): number {
    let g = this.heightAt(x, z);
    const B = this.box;
    this.forBoxes(x - radius, z - radius, x + radius, z + radius, (i) => {
      const k = i * 6;
      if (x + radius > B[k] && x - radius < B[k + 3] && z + radius > B[k + 2] && z - radius < B[k + 5]) {
        const top = B[k + 4];
        if (top <= maxY && top > g) g = top;
      }
    });
    const C = this.cyl;
    this.forCyls(x, z, x, z, (i) => {
      const k = i * 6;
      if (C[k + 5] !== 3) return;
      if (Math.hypot(x - C[k], z - C[k + 1]) < C[k + 2] && C[k + 4] <= maxY && C[k + 4] > g) g = C[k + 4];
    });
    return g;
  }

  // ------------------------------------------------------------------ raycast
  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, out?: RayHit, solidOnly = false): RayHit | null {
    let best = max;
    let kind: RayHit['kind'] | -1 = -1;
    let nx = 0;
    let ny = 1;
    let nz = 0;
    let mat = 0;
    // structures and trunks through a 2D DDA over the uniform grid
    const cs = this.cs;
    const B = this.box;
    const C = this.cyl;
    let cx = Math.floor((ox + HALF) / cs);
    let cz = Math.floor((oz + HALF) / cs);
    const sx = dx > 0 ? 1 : -1;
    const sz = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) < 1e-9 ? 1e18 : cs / Math.abs(dx);
    const tdz = Math.abs(dz) < 1e-9 ? 1e18 : cs / Math.abs(dz);
    let tx = Math.abs(dx) < 1e-9 ? 1e18 : ((cx + (sx > 0 ? 1 : 0)) * cs - HALF - ox) / dx;
    let tz = Math.abs(dz) < 1e-9 ? 1e18 : ((cz + (sz > 0 ? 1 : 0)) * cs - HALF - oz) / dz;
    const id = ++this.stampId;
    let enter = 0;
    const ix = 1 / (Math.abs(dx) < 1e-9 ? 1e-9 * sx : dx);
    const iy = 1 / (Math.abs(dy) < 1e-9 ? 1e-9 : dy);
    const iz = 1 / (Math.abs(dz) < 1e-9 ? 1e-9 * sz : dz);
    while (enter < best) {
      if (cx >= 0 && cz >= 0 && cx < this.cn && cz < this.cn) {
        const k = cz * this.cn + cx;
        for (let q = this.bStart[k]; q < this.bStart[k + 1]; q++) {
          const i = this.bList[q];
          if (this.stamp[i] === id) continue;
          this.stamp[i] = id;
          if (this.boxMat[i] === -2) continue; // railings: bodies only
          const o = i * 6;
          const x1 = (B[o] - ox) * ix;
          const x2 = (B[o + 3] - ox) * ix;
          const y1 = (B[o + 1] - oy) * iy;
          const y2 = (B[o + 4] - oy) * iy;
          const z1 = (B[o + 2] - oz) * iz;
          const z2 = (B[o + 5] - oz) * iz;
          const ax = Math.min(x1, x2);
          const ay = Math.min(y1, y2);
          const az = Math.min(z1, z2);
          const lo = Math.max(ax, ay, az);
          const hi = Math.min(Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2));
          if (hi < 0 || lo > hi || lo >= best || lo < 0) continue;
          best = lo;
          kind = 1;
          mat = this.boxMat[i];
          nx = ny = nz = 0;
          if (lo === ax) nx = -sx;
          else if (lo === ay) ny = dy > 0 ? -1 : 1;
          else nz = -sz;
        }
        for (let q = this.cStart[k]; q < this.cStart[k + 1]; q++) {
          const i = this.cList[q];
          const st = this.boxCount + i;
          if (this.stamp[st] === id) continue;
          this.stamp[st] = id;
          const o = i * 6;
          const R = C[o + 2];
          const px = ox - C[o];
          const pz = oz - C[o + 1];
          const a = dx * dx + dz * dz;
          if (a < 1e-9) continue;
          const b = px * dx + pz * dz;
          const c = px * px + pz * pz - R * R;
          const disc = b * b - a * c;
          if (disc < 0) continue;
          const t = (-b - Math.sqrt(disc)) / a;
          if (t < 0 || t >= best) continue;
          const y = oy + dy * t;
          if (y < C[o + 3] || y > C[o + 4]) continue;
          best = t;
          kind = C[o + 5] as 2 | 3;
          mat = kind === 2 ? MAT.wood : MAT.concrete;
          nx = (px + dx * t) / R;
          ny = 0;
          nz = (pz + dz * t) / R;
        }
      }
      if (tx < tz) {
        enter = tx;
        tx += tdx;
        cx += sx;
      } else {
        enter = tz;
        tz += tdz;
        cz += sz;
      }
      if (enter > 4000) break;
    }
    if (!solidOnly) {
      // terrain: march with a clearance-based step, then bisect
      let t = 0;
      let prev = 0;
      const lim = best;
      for (let it = 0; it < 400 && t < lim; it++) {
        const gap = oy + dy * t - this.heightAt(ox + dx * t, oz + dz * t);
        if (gap < 0) {
          let a = prev;
          let b = t;
          for (let q = 0; q < 14; q++) {
            const m = (a + b) / 2;
            if (oy + dy * m - this.heightAt(ox + dx * m, oz + dz * m) < 0) b = m;
            else a = m;
          }
          best = b;
          kind = 0;
          const nn = this.normalAt(ox + dx * b, oz + dz * b, { x: 0, y: 1, z: 0 });
          nx = nn.x;
          ny = nn.y;
          nz = nn.z;
          break;
        }
        prev = t;
        t += clamp(gap * 0.6, 0.35, 60);
        if (t >= lim) {
          // make sure the last partial step is tested
          if (prev < lim - 1e-3) t = Math.min(t, lim - 1e-4);
        }
      }
    }
    if (kind === -1) return null;
    const h = out ?? ({} as RayHit);
    h.t = best;
    h.x = ox + dx * best;
    h.y = oy + dy * best;
    h.z = oz + dz * best;
    h.nx = nx;
    h.ny = ny;
    h.nz = nz;
    h.kind = kind as RayHit['kind'];
    h.mat = mat;
    return h;
  }

  /** True when nothing solid blocks the segment. */
  clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const L = Math.hypot(dx, dy, dz);
    if (L < 0.01) return true;
    const h = this.raycast(ax, ay, az, dx / L, dy / L, dz / L, L);
    return !h || h.t >= L - 0.05;
  }

  poiAt(x: number, z: number): Poi | null {
    for (const p of this.pois) if (Math.hypot(x - p.x, z - p.z) < p.r * 1.1) return p;
    return null;
  }
}

let cached: World | null = null;
export function getWorld(): World {
  return (cached ??= new World());
}
