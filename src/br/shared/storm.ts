import { DISTRICTS, districtAt, inKarst } from './island.ts';
import { clamp, makeRng, type Rng } from './rng.ts';
import type { World } from './world.ts';

/**
 * How a match closes in: a monsoon takes the island district by district. Which ones go next is announced ahead of time; what is
 * still open always hangs together, so nobody is cut off. When a single district is left, the rain comes in from all its borders.
 */
export interface Zone {
  /** bit per district: under the storm; about to go under */
  shut: number;
  soon: number;
  phase: number;
  /** seconds until the announced districts go, or, with none announced, until the next announcement */
  t: number;
  dps: number;
  /** the last district: how much of its outline is left (1 to 0), drawn together towards x, z */
  k: number;
  x: number;
  z: number;
  /** a plain round boundary instead of districts: the closed-off town */
  ring?: number;
}

export const ROUNDS: Array<{ calm: number; warn: number; n: number; dps: number }> = [
  { calm: 95, warn: 48, n: 6, dps: 0.55 },
  { calm: 45, warn: 42, n: 4, dps: 0.95 },
  { calm: 36, warn: 38, n: 3, dps: 1.7 },
  { calm: 30, warn: 36, n: 3, dps: 2.6 },
  { calm: 26, warn: 34, n: 3, dps: 3.7 },
  { calm: 24, warn: 32, n: 2, dps: 4.8 },
];
/** The end: quiet for a while, then the last district shrinks to nothing. */
const LAST = { calm: 30, close: 62, dps: 5.4 };
/** Once nothing dry is left it gets worse by this much a second, so that no pile of bandages outlasts it. */
const WORSE = 0.32;
/** Being soaked takes its toll over time: a share of the harm in the first moments, all of it after this many seconds. */
export const SOAK = { first: 0.22, full: 22 };
export const chill = (wet: number) => SOAK.first + (1 - SOAK.first) * clamp(wet / SOAK.full, 0, 1);
/** Under a roof the storm does half the harm. */
export const SHELTER = 0.5;

export const stormOver = (z: Zone, x: number, y: number): boolean => {
  if (z.ring !== undefined) return Math.hypot(x - z.x, y - z.z) > z.ring;
  const d = districtAt(x, y);
  if ((z.shut >> d) & 1) return true;
  if (z.k >= 1) return false;
  if (z.k <= 0.001) return true;
  // the same outline, only smaller: blow the point up again and see where it falls
  return !!((z.shut >> districtAt(z.x + (x - z.x) / z.k, z.z + (y - z.z) / z.k)) & 1);
};

/** Which districts share enough dry border to walk across, and how much dry ground each has. */
interface Lay { near: number[][]; land: number[]; spots: Array<Array<[number, number]>> }
const lays = new WeakMap<World, Lay>();
export function layOf(w: World): Lay {
  const hit = lays.get(w);
  if (hit) return hit;
  const n = DISTRICTS.length;
  const S = 16;
  const N = 128;
  const at = new Int8Array(N * N).fill(-1);
  const L: Lay = { near: Array.from({ length: n }, () => []), land: new Array(n).fill(0), spots: Array.from({ length: n }, () => []) };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * S - 1024;
    const z = (j + 0.5) * S - 1024;
    const h = w.heightAt(x, z);
    if (h < 0.4 || inKarst(x, z, 3)) continue;
    const d = districtAt(x, z);
    at[j * N + i] = d;
    L.land[d]++;
    if (h > 2.4 && h < 40) L.spots[d].push([x, z]);
  }
  const edge = new Map<number, number>();
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const a = at[j * N + i];
    if (a < 0) continue;
    for (const b of [at[j * N + i + 1], at[(j + 1) * N + i]]) if (b >= 0 && b !== a) {
      const k = Math.min(a, b) * 64 + Math.max(a, b);
      edge.set(k, (edge.get(k) ?? 0) + 1);
    }
  }
  for (const [k, c] of edge) if (c >= 5) {
    L.near[k >> 6].push(k & 63);
    L.near[k & 63].push(k >> 6);
  }
  lays.set(w, L);
  return L;
}

export class Storm {
  readonly z: Zone;
  /** in which round each district closes; the last one has ROUNDS.length */
  readonly plan: number[];
  readonly eye: number;
  private rng: Rng;
  private w: World;
  constructor(w: World, seed: number) {
    this.w = w;
    this.rng = makeRng(seed ^ 0x51f3);
    const L = layOf(w);
    const n = DISTRICTS.length;
    const inland = DISTRICTS.map((d, i) => i).filter((i) => !DISTRICTS[i].sea && L.near[i].length > 1 && L.spots[i].length > 90);
    this.eye = inland[Math.floor(this.rng() * inland.length)];
    this.plan = new Array(n).fill(ROUNDS.length);
    const open = new Set(DISTRICTS.map((_, i) => i));
    const E = DISTRICTS[this.eye];
    const mood = DISTRICTS.map((d) => Math.hypot(d.x - E.x, d.z - E.z) + this.rng() * 330 + (d.sea ? 5000 : 0));
    ROUNDS.forEach((R, round) => {
      let left = round === ROUNDS.length - 1 ? open.size - 1 : R.n;
      while (left-- > 0 && open.size > 1) {
        const c = [...open].filter((i) => i !== this.eye && this.holds(open, i, L)).sort((a, b) => mood[b] - mood[a])[0] ?? [...open].find((i) => i !== this.eye)!;
        this.plan[c] = round;
        open.delete(c);
      }
    });
    this.z = { shut: 0, soon: 0, phase: 0, t: ROUNDS[0].calm, dps: ROUNDS[0].dps, k: 1, x: 0, z: 0 };
  }
  /** Would everything that has ground to stand on still hang together without district `i`? */
  private holds(open: Set<number>, i: number, L: Lay): boolean {
    if (DISTRICTS[i].sea) return true;
    const seen = new Set([this.eye]);
    const q = [this.eye];
    while (q.length) for (const b of L.near[q.pop()!]) if (b !== i && open.has(b) && !seen.has(b)) {
      seen.add(b);
      q.push(b);
    }
    for (const o of open) if (o !== i && !DISTRICTS[o].sea && !seen.has(o)) return false;
    return true;
  }

  step(dt: number) {
    const z = this.z;
    if (z.phase < ROUNDS.length) {
      z.t -= dt;
      if (z.t > 0) return;
      const R = ROUNDS[z.phase];
      if (!z.soon) {
        for (let i = 0; i < this.plan.length; i++) if (this.plan[i] === z.phase) z.soon |= 1 << i;
        z.t = R.warn;
        return;
      }
      z.shut |= z.soon;
      z.soon = 0;
      z.dps = R.dps;
      z.phase++;
      if (z.phase < ROUNDS.length) z.t = ROUNDS[z.phase].calm;
      else {
        // where the last dry spot will be: open ground, away from the borders
        const c = layOf(this.w).spots[this.eye];
        const E = DISTRICTS[this.eye];
        let best = 1e9;
        for (const [x, y] of c) {
          const v = Math.hypot(x - E.x, y - E.z) * (0.5 + this.rng()) + (this.w.clear(x, this.w.heightAt(x, y) + 1.2, y, x, this.w.heightAt(x, y) + 12, y) ? 0 : 400);
          if (v < best && districtAt(x, y) === this.eye) {
            best = v;
            z.x = x;
            z.z = y;
          }
        }
        z.t = LAST.calm + LAST.close;
      }
      return;
    }
    if (z.t <= 0) {
      z.dps = Math.min(24, z.dps + WORSE * dt);
      return;
    }
    z.t = Math.max(0, z.t - dt);
    if (z.t < LAST.close) {
      z.dps = LAST.dps;
      z.k = clamp(z.t / LAST.close, 0, 1);
    }
  }

  /** Seconds this spot will stay dry; bots plan with it. */
  dry(x: number, y: number): number {
    const z = this.z;
    if (stormOver(z, x, y)) return 0;
    const r = this.plan[districtAt(x, y)];
    if (r >= ROUNDS.length) {
      if (z.phase < ROUNDS.length) return 900;
      // how small may the outline get before the point is outside?
      let lo = 0;
      let hi = z.k;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (stormOver({ ...z, k: m }, x, y)) lo = m;
        else hi = m;
      }
      return Math.max(0, z.t - hi * LAST.close);
    }
    let t = z.t + (z.soon ? 0 : ROUNDS[z.phase].warn);
    for (let i = z.phase + 1; i <= r; i++) t += ROUNDS[i].calm + ROUNDS[i].warn;
    return t;
  }

  /** A dry spot to head for: in a district that lasts at least `rounds` more, preferably close by. */
  haven(x: number, y: number, rounds: number, rng: Rng): { x: number; z: number } {
    const z = this.z;
    const L = layOf(this.w);
    if (z.phase >= ROUNDS.length) {
      const c = L.spots[this.eye];
      const k = Math.max(0, z.k * 0.8 - 0.05);
      const s = c[Math.floor(rng() * c.length)] ?? [z.x, z.z];
      return { x: z.x + (s[0] - z.x) * k + (rng() - 0.5) * 6, z: z.z + (s[1] - z.z) * k + (rng() - 0.5) * 6 };
    }
    let best = this.eye;
    let bd = 1e9;
    for (let i = 0; i < this.plan.length; i++) {
      if (this.plan[i] < Math.min(ROUNDS.length, z.phase + rounds) || !L.spots[i].length) continue;
      const d = Math.hypot(DISTRICTS[i].x - x, DISTRICTS[i].z - y) * (0.8 + rng() * 0.4);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    // of a few spots in there the nearest, so people do not all cross the whole district
    let p = L.spots[best][0] ?? [DISTRICTS[best].x, DISTRICTS[best].z];
    let pd = 1e9;
    for (let i = 0; i < 5; i++) {
      const s = L.spots[best][Math.floor(rng() * L.spots[best].length)];
      const d = Math.hypot(s[0] - x, s[1] - y);
      if (d < pd) {
        pd = d;
        p = s;
      }
    }
    return { x: p[0], z: p[1] };
  }
}
