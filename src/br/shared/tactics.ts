import { clamp, type Rng } from './rng.ts';
import { RADIUS, roomFor } from './movement.ts';
import type { World } from './world.ts';

/**
 * Where to fight from. A place is worth going to when a crouched body behind it cannot be hit from the threat, and one small move
 * (standing up behind a low wall, a step sideways from behind a trunk or a corner) opens the view for a few shots.
 */
export interface Cover {
  x: number;
  y: number;
  z: number;
  /** hides a crouched body only: shoot over the top; otherwise step out to px, pz */
  low: boolean;
  px: number;
  pz: number;
  /** which way the body leans at the edge: -1 left, 1 right, seen towards the threat */
  side: -1 | 0 | 1;
}
export interface Spot { x: number; y: number; z: number }

const OUT = 0.95; // how far one steps out from behind a corner
const LOW = 0.9; // chest and head of somebody crouched
const TALL = 1.52;

/** Could a body walk there in a straight line? Knee height, so that curbs and steps do not count. */
export const walkable = (w: World, a: Spot, b: Spot) => w.clear(a.x, a.y + 0.72, a.z, b.x, b.y + 0.72, b.z);

/** Judges one place against one threat. */
export function coverAt(w: World, x: number, y: number, z: number, t: Spot): Cover | null {
  const ty = t.y + 1.45;
  if (w.clear(t.x, ty, t.z, x, y + LOW, z)) return null;
  const dx = t.x - x;
  const dz = t.z - z;
  const L = Math.hypot(dx, dz) || 1;
  if (w.clear(t.x, ty, t.z, x, y + TALL, z)) return { x, y, z, low: true, px: x, pz: z, side: 0 };
  for (const s of [1, -1] as const) {
    // to the right of the line of sight, then to the left
    const px = x - (dz / L) * OUT * s;
    const pz = z + (dx / L) * OUT * s;
    const py = w.groundAt(px, pz, y + 0.5, 0.2);
    if (Math.abs(py - y) > 0.45 || !roomFor(w, px, py, pz, 1.6, RADIUS - 0.06) || !w.clear(t.x, ty, t.z, px, py + 1.35, pz)) continue;
    return { x, y, z, low: false, px, pz, side: s };
  }
  return null;
}

/**
 * The best place around for somebody at `at` under fire from `foes[0]`. `reach` is how far one is willing to run,
 * `gain` how much closer to the threat the new place may or should be (negative: fall back).
 */
export function findCover(w: World, at: Spot, foes: Spot[], reach: number, gain: number, rng: Rng, bad?: (x: number, z: number) => boolean): Cover | null {
  const t = foes[0];
  const D = Math.hypot(t.x - at.x, t.z - at.z);
  const a0 = rng() * 6.283;
  let best: Cover | null = null;
  let bv = 1e9;
  const look = (x: number, z: number, d: number) => {
    const h = w.heightAt(x, z);
    if (h < 0.15 || bad?.(x, z)) return;
    const y = w.groundAt(x, z, at.y + 1.1, 0.22);
    if (Math.abs(y - at.y) > 1.4 + d * 0.18) return;
    const near = Math.hypot(t.x - x, t.z - z);
    if (near < 6) return;
    let v = d * 1.1 + Math.abs(near - (D - gain)) * 0.55 + rng() * 2.5;
    if (v >= bv || !roomFor(w, x, y, z, 1.25, RADIUS - 0.04)) return;
    const c = coverAt(w, x, y, z, t);
    if (!c || (d > 0.6 && !walkable(w, at, c))) return;
    // open to somebody else who is known to be about
    for (let i = 1; i < foes.length; i++) if (w.clear(foes[i].x, foes[i].y + 1.45, foes[i].z, x, y + LOW, z)) v += 9;
    if (v < bv) {
      bv = v;
      best = c;
    }
  };
  look(at.x, at.z, 0);
  // what stops a shot is what one can stand behind: feel for it with rays at knee height, all around
  const hit = { t: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, kind: 0 as 0 | 1 | 2 | 3, mat: 0 };
  const n = reach > 9 ? 18 : 12;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * 6.283;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    if (!w.raycast(at.x, at.y + 0.55, at.z, ux, 0, uz, reach, hit, true) || hit.kind === 0) continue;
    // the shadow side of the thing, close up to it and with a little air
    const gx = hit.x - t.x;
    const gz = hit.z - t.z;
    const G = Math.hypot(gx, gz) || 1;
    for (const back of hit.kind === 2 ? [0.75, 1.1] : [0.5, 1.2]) {
      const x = hit.x + (gx / G) * back + hit.nx * 0.2;
      const z = hit.z + (gz / G) * back + hit.nz * 0.2;
      look(x, z, Math.hypot(x - at.x, z - at.z));
    }
    // and along its face, where its end may be
    const x = hit.x + hit.nx * 0.45 + hit.nz * 1.6 * (i & 1 ? 1 : -1);
    const z = hit.z + hit.nz * 0.45 - hit.nx * 1.6 * (i & 1 ? 1 : -1);
    look(x, z, Math.hypot(x - at.x, z - at.z));
  }
  return best;
}

/** How hard a round felt that went by at `d` metres. */
export const fright = (d: number) => (d > 2.6 ? 0 : 0.3 * (1 - d / 2.6) + 0.05);
/** Being shot at wears off within a few seconds. */
export const easeOff = (press: number, dt: number) => Math.max(0, press - dt * (0.22 + press * 0.25));
/** What it does to the hands. */
export const shaky = (press: number) => 1 + clamp(press, 0, 1) * 1.7;

/**
 * From how far somebody is made out, as a share of the distance for one standing in the open.
 * Low, still and in the grass is hard to see; anybody who runs is seen by everyone.
 */
export function veil(w: World, x: number, y: number, z: number, stance: number, speed: number): number {
  const g = stance && y < w.heightAt(x, z) + 0.35 ? w.brush(x, z) : 0;
  const still = 1 - clamp(speed / 1.6, 0, 1);
  if (stance === 2) return (0.42 - 0.24 * Math.min(1.2, g)) * (1 - 0.3 * still);
  if (stance === 1) return (0.74 - 0.2 * Math.min(1.3, g)) * (1 - 0.18 * still);
  return 1 - 0.14 * still;
}
