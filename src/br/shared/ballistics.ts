import type { GunId } from './items.ts';
import { MAT } from './prefabs.ts';
import type { RayHit, World } from './world.ts';

/**
 * What a round goes through, in metres, by what the wall is made of. Planks and roofing sheets hide you, they do not protect you;
 * bricks and concrete do. The browser and the server ask the same function, so the hole on screen is the hole that counts.
 */
type Through = Partial<Record<number, number>>;
// corrugated sheet and container sides are built a hand thick so that nobody falls through them; it is still thin steel
const T9: Through = { [MAT.wood]: 0.13, [MAT.metal]: 0.03, [MAT.goods]: 0.16, [MAT.steel]: 0.065 };
const T5: Through = { [MAT.wood]: 0.27, [MAT.metal]: 0.07, [MAT.goods]: 0.32, [MAT.plaster]: 0.06, [MAT.steel]: 0.125 };
const T7: Through = { [MAT.wood]: 0.42, [MAT.metal]: 0.11, [MAT.goods]: 0.5, [MAT.plaster]: 0.15, [MAT.steel]: 0.16 };
const TS: Through = { [MAT.wood]: 0.6, [MAT.metal]: 0.18, [MAT.goods]: 0.75, [MAT.plaster]: 0.23, [MAT.brick]: 0.16, [MAT.steel]: 0.25 };
const T12: Through = { [MAT.wood]: 0.06, [MAT.goods]: 0.08 };
const POWER: Record<GunId, Through> = { ac5: T5, ac7: T7, rf5: T5, dm7: T7, sn8: TS, sm9: T9, sl9: T9, sg12: T12, pt9: T9, lm5: T5, hm7: T7 };
/** A round is spent after this many walls. */
export const WALLS = 2;

export interface Exit { x: number; y: number; z: number; /** share of the energy left */ keep: number; t: number }
const back = {} as RayHit;

/** Follows a round that struck a wall at `h`; null when it stays inside. */
export function pierce(w: World, gun: GunId, h: RayHit, ux: number, uy: number, uz: number): Exit | null {
  if (h.kind !== 1) return null;
  const max = POWER[gun][h.mat];
  if (!max) return null;
  // look back from as far behind the face as this round could get: the first thing met is the far side of the wall
  const L = max + 0.012;
  const x = h.x + ux * L;
  const y = h.y + uy * L;
  const z = h.z + uz * L;
  const r = w.raycast(x, y, z, -ux, -uy, -uz, L, back, true);
  if (!r) return null;
  const t = L - r.t;
  if (t > max) return null;
  return { x: h.x + ux * (t + 0.01), y: h.y + uy * (t + 0.01), z: h.z + uz * (t + 0.01), keep: 0.9 - 0.45 * (t / max), t };
}

/** Rounds that meet stone or steel at a shallow angle skip off it. */
export const glances = (h: RayHit, ux: number, uy: number, uz: number) => h.kind !== 2 && h.mat !== MAT.wood && h.mat !== MAT.goods && Math.abs(ux * h.nx + uy * h.ny + uz * h.nz) < 0.24;

// ------------------------------------------------------------ wounds
/** Which part a round struck; the trunk needs no name. */
export type Part = 'arm' | 'leg';
/** Arms and legs count for less, but no vest covers them. */
export const PART: Record<Part, number> = { arm: 0.56, leg: 0.5 };
export const WOUND = {
  /** blood lost per second and wound, seconds until one closes by itself, and what bleeding alone leaves you with */
  drip: 0.45, clot: 16, floor: 15, most: 2,
  /** seconds a leg drags and an arm shakes without a bandage */
  leg: 24, arm: 18,
  /** a limb wound shows from this much damage, an open one from this much */
  sore: 7, open: 15,
  /** top speed on a bad leg, in metres per second */
  limp: 4.1,
};
