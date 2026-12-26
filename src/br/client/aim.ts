import { angDiff, clamp } from '../shared/rng';

/** A thumb on glass is a poor mouse: close to an enemy the view slows down, and it goes along when that enemy moves. */
export interface Foe { id: number; x: number; y: number; z: number; stance: number }
export interface Guide {
  /** multiplier for the player's own turning */
  slow: number;
  /** radians to add this frame */
  yaw: number;
  pitch: number;
  /** the sights are on somebody who can be hit */
  on: boolean;
  dist: number;
}
const NONE: Guide = { slow: 1, yaw: 0, pitch: 0, on: false, dist: 0 };
const CHEST = [1.22, 0.86, 0.24];
const HALF = [0.72, 0.52, 0.24];

export class AimGuide {
  private id = -1;
  private seen = false;
  private look = 0;
  private lastYaw = 0;
  private lastPitch = 0;
  /**
   * @param busy the thumb is turning, walking or firing; a player who rests is left alone
   * @param turn which way the thumb is turning, positive to the left; only turning away from the target is slowed
   * @param clear whether a straight line from the eye to a point is free of walls
   */
  step(dt: number, cam: { x: number; y: number; z: number }, yaw: number, pitch: number, foes: Iterable<Foe>, zoom: number, busy: boolean, turn: number, clear: (x: number, y: number, z: number) => boolean): Guide {
    let best: Foe | null = null;
    let score = 1;
    let bYaw = 0;
    let bPitch = 0;
    let bD = 0;
    const reach = zoom > 1.6 ? 240 : 95;
    for (const f of foes) {
      const dx = f.x - cam.x;
      const dy = f.y + CHEST[f.stance] - cam.y;
      const dz = f.z - cam.z;
      const h = Math.hypot(dx, dz);
      if (h > reach || h < 1) continue;
      const ty = Math.atan2(-dx, -dz);
      const tp = Math.atan2(dy, h);
      const zone = clamp(1.9 / h, 0.03, 0.2) / Math.sqrt(zoom) + 0.012;
      const s = Math.hypot(angDiff(ty, yaw) * Math.cos(pitch), (tp - pitch) * 0.8) / zone;
      if (s < score) {
        score = s;
        best = f;
        bYaw = ty;
        bPitch = tp;
        bD = h;
      }
    }
    if (!best) {
      this.id = -1;
      return NONE;
    }
    const fresh = best.id !== this.id;
    this.look -= dt;
    if (fresh || this.look <= 0) {
      this.look = 0.12;
      this.seen = clear(best.x, best.y + CHEST[best.stance], best.z) || clear(best.x, best.y + CHEST[best.stance] + 0.3, best.z);
    }
    const moveYaw = fresh ? 0 : angDiff(bYaw, this.lastYaw);
    const moveP = fresh ? 0 : bPitch - this.lastPitch;
    this.id = best.id;
    this.lastYaw = bYaw;
    this.lastPitch = bPitch;
    if (!this.seen) return NONE;
    const off = angDiff(bYaw, yaw);
    const offP = bPitch - pitch;
    const near = 1 - score;
    const on = Math.abs(off) < 0.30 / bD + 0.003 && Math.abs(offP) < HALF[best.stance] / bD + 0.003;
    if (!busy) return { slow: 1, yaw: 0, pitch: 0, on, dist: bD };
    const pull = 1 - Math.exp(-2.1 * near * dt);
    return {
      slow: turn * off > 0 && Math.abs(off) > 0.12 / bD ? 1 : 1 - 0.5 * Math.min(1, near * 1.6),
      yaw: clamp(moveYaw, -0.05, 0.05) * 0.7 * Math.min(1, near * 2) + off * pull,
      pitch: clamp(moveP, -0.03, 0.03) * 0.4 * near + offP * pull * 0.45,
      on, dist: bD,
    };
  }
}
