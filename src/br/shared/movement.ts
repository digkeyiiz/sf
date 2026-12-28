import { clamp } from './rng.ts';
import type { World } from './world.ts';

export const RADIUS = 0.34;
export const STEP_UP = 0.5;
export const HEIGHTS = [1.78, 1.22, 0.55];
export const EYES = [1.6, 1.06, 0.36];
export const SPEEDS = { run: 4.5, sprint: 6.5, ads: 2.5, crouch: 2.5, prone: 1.05, swim: 2.3 };

export interface Mover {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  grounded: boolean;
  stance: 0 | 1 | 2;
  swim: boolean;
}

/** Seconds of flat-out running in a rested body, and what a jump or a climb takes out of it. */
export const WIND = { sprint: 21, jump: 0.05, climb: 0.05, walk: 16, still: 9, again: 0.22 };
/** Next level of breath, 0 (spent) to 1 (rested). `pep` is the energy drink, `up` the slope being climbed, `pack` 0 to 1 how loaded one is. */
export function tire(w: number, dt: number, sprinting: boolean, moving: boolean, pep: number, up = 0, pack = 0): number {
  if (sprinting) return Math.max(0, w - (dt / WIND.sprint) * (pep > 0 ? 0.6 : 1) * (1 + clamp(up, 0, 0.8) * 1.2) * (1 + pack * 0.35));
  return Math.min(1, w + (dt / (moving ? WIND.walk : WIND.still)) * (pep > 0 ? 1.5 : 1));
}

const G = 17.5;
const nrm = { x: 0, y: 1, z: 0 };

/** Character controller shared by the local player, bots and server-side checks. */
export function stepMover(w: World, m: Mover, wx: number, wz: number, speed: number, jump: boolean, dt: number) {
  const H = HEIGHTS[m.stance];
  const depth = -w.heightAt(m.x, m.z);
  m.swim = depth > 1.25 && m.y < -0.9 + 0.6 && m.y < 0.2;
  if (m.swim) speed = Math.min(speed, SPEEDS.swim);
  const l = Math.hypot(wx, wz);
  if (l > 1) {
    wx /= l;
    wz /= l;
  }
  if (m.grounded && !m.swim && l > 0.1 && m.stance === 0 && speed > 3) {
    // climbing stairs costs pace
    const q = 0.55 / Math.max(1e-3, Math.hypot(wx, wz));
    const up = w.groundAt(m.x + wx * q, m.z + wz * q, m.y + 0.8, 0.1) - m.y;
    if (up > 0.15) speed *= 1 - clamp((up - 0.1) * 0.75, 0, 0.3);
  }
  if (m.grounded && !m.swim && l > 0.1) {
    // knee-deep water, and a hillside under the feet: up is work, down is quick until it gets steep
    if (depth > 0.3 && m.y < 0.2) speed *= 1 - 0.55 * clamp((depth - 0.3) / 0.8, 0, 1);
    const h0 = -depth;
    if (m.y - h0 < 0.25 && h0 > 0) {
      const q = 0.9 / Math.max(1e-3, Math.hypot(wx, wz));
      const up = (w.heightAt(m.x + wx * q, m.z + wz * q) - h0) / 0.9;
      speed *= up > 0 ? 1 - clamp(up - 0.12, 0, 0.8) * 0.5 : 1 + clamp(-up, 0, 0.3) * 0.2 - clamp(-up - 0.55, 0, 0.6) * 0.5;
    }
  }
  // a body has weight: it takes a moment to get up to a run, less to stop
  const now = m.vx * wx + m.vz * wz;
  const k = 1 - Math.exp(-(m.grounded || m.swim ? (speed > 3 && now < speed * 0.96 && l > 0.1 ? (now > 4.2 ? 4.2 : 7.5) : 11) : 1.6) * dt);
  m.vx += (wx * speed - m.vx) * k;
  m.vz += (wz * speed - m.vz) * k;
  if (m.swim) {
    m.vy += (clamp((-1.35 - m.y) * 3, -2, 2) - m.vy) * Math.min(1, dt * 5);
    m.grounded = false;
  } else {
    if (jump && m.grounded && m.stance === 0) {
      m.vy = 6.1;
      m.grounded = false;
    }
    m.vy -= G * dt;
    if (m.vy < -52) m.vy = -52;
  }
  const wasGrounded = m.grounded;
  const steps = Math.max(1, Math.ceil((Math.hypot(m.vx, m.vz) * dt) / 0.2));
  const sdt = dt / steps;
  const stepUp = m.stance === 2 ? 0.52 : STEP_UP;
  for (let s = 0; s < steps; s++) {
    // steep slopes push back
    const h0 = w.heightAt(m.x, m.z);
    let nx = m.x + m.vx * sdt;
    let nz = m.z + m.vz * sdt;
    if (m.y - h0 < 0.3) {
      const h1 = w.heightAt(nx, nz);
      const run = Math.hypot(nx - m.x, nz - m.z);
      if (run > 1e-5 && (h1 - h0) / run > 1.25) {
        w.normalAt(m.x, m.z, nrm);
        nx = m.x + nrm.x * run * 0.6;
        nz = m.z + nrm.z * run * 0.6;
      }
    }
    m.x = clamp(nx, -1010, 1010);
    m.z = clamp(nz, -1010, 1010);
    collide(w, m, H, stepUp);
  }
  const prevY = m.y;
  m.y += m.vy * dt;
  const probeR = m.stance === 2 ? 0.30 : 0.22;
  const ground = w.groundAt(m.x, m.z, Math.max(prevY, m.y) + (wasGrounded || m.vy <= 0.5 ? stepUp : 0.05), probeR);
  if (m.vy > 0) {
    // ceilings
    let hit = false;
    const B = w.box;
    const ceilMin = Math.min(1, H * 0.65);
    w.forBoxes(m.x - 0.2, m.z - 0.2, m.x + 0.2, m.z + 0.2, (i) => {
      const o = i * 6;
      if (m.x + 0.2 > B[o] && m.x - 0.2 < B[o + 3] && m.z + 0.2 > B[o + 2] && m.z - 0.2 < B[o + 5] && B[o + 1] >= prevY + ceilMin && B[o + 1] < m.y + H) hit = true;
    });
    if (hit) {
      m.vy = 0;
      m.y = prevY;
    }
  }
  if (m.y <= ground + 0.001 || (wasGrounded && m.vy <= 0 && m.y - ground < 0.55)) {
    if (!m.swim) {
      m.y = ground;
      m.vy = 0;
      m.grounded = true;
    }
  } else m.grounded = false;
}

export interface Vault { x0: number; y0: number; z0: number; x1: number; z1: number; top: number; dur: number; t: number; over: boolean; low: boolean }
export const VAULT_MAX = 1.95;

/** Is there room for a body of height H standing at y? */
export function roomFor(w: World, x: number, y: number, z: number, H: number, r = 0.24): boolean {
  let ok = true;
  const B = w.box;
  w.forBoxes(x - r, z - r, x + r, z + r, (i) => {
    const o = i * 6;
    if (B[o] < x + r && B[o + 3] > x - r && B[o + 2] < z + r && B[o + 5] > z - r && B[o + 4] > y + 0.12 && B[o + 1] < y + H) ok = false;
  });
  const C = w.cyl;
  if (ok) w.forCyls(x - r, z - r, x + r, z + r, (i) => {
    const o = i * 6;
    if (Math.hypot(x - C[o], z - C[o + 1]) < C[o + 2] + r && C[o + 4] > y + 0.12 && C[o + 3] < y + H) ok = false;
  });
  return ok;
}

/** Looks for a ledge, fence or window in front of the mover; null when a plain jump is the right answer. */
export function findVault(w: World, m: Mover, dx: number, dz: number): Vault | null {
  if (m.swim || m.stance === 2) return null;
  const max = m.y + (m.grounded ? VAULT_MAX : 1.5);
  const at = (d: number) => w.groundAt(m.x + dx * d, m.z + dz * d, max, 0.1);
  let d0 = 0;
  let top = 0;
  for (let d = RADIUS; d <= 0.95; d += 0.08) {
    const g = at(d);
    if (g - m.y > STEP_UP + 0.06) {
      d0 = d;
      top = g;
      break;
    }
  }
  if (!d0) return null;
  // the lip may be a little higher than its first centimetres (window frames)
  for (let d = d0; d <= d0 + 0.3; d += 0.1) top = Math.max(top, at(d));
  // natural slopes are walked, not climbed
  if (top - w.heightAt(m.x + dx * (d0 + 0.1), m.z + dz * (d0 + 0.1)) < 0.3) return null;
  if (!roomFor(w, m.x, m.y + 0.3, m.z, top - m.y + 0.8, 0.2)) return null;
  const mid = 0.16;
  const mx = m.x + dx * (d0 + mid);
  const mz = m.z + dz * (d0 + mid);
  if (!roomFor(w, mx, top, mz, 1.02, 0.2)) return null;
  const low = !roomFor(w, mx, top, mz, HEIGHTS[0]);
  // thin obstacle: carry on to the far side
  for (let d = d0 + 0.15; d <= d0 + 1.0; d += 0.08) {
    const g = at(d);
    if (g > top + 0.15) break;
    if (top - g < 0.42) continue;
    const e = d + RADIUS + 0.04;
    const x = m.x + dx * e;
    const z = m.z + dz * e;
    const y = w.groundAt(x, z, top + 0.1, 0.2);
    if (!roomFor(w, x, y, z, HEIGHTS[1], RADIUS - 0.03) || !roomFor(w, x, top - 0.1, z, 1.02, 0.24)) break;
    return { x0: m.x, y0: m.y, z0: m.z, x1: x, z1: z, top, dur: 0.42 + (top - m.y) * 0.2, t: 0, over: true, low };
  }
  const e = d0 + 0.42;
  const x = m.x + dx * e;
  const z = m.z + dz * e;
  if (Math.abs(w.groundAt(x, z, top + 0.2, 0.12) - top) > 0.2 || !roomFor(w, x, top, z, HEIGHTS[1])) return null;
  return { x0: m.x, y0: m.y, z0: m.z, x1: x, z1: z, top, dur: 0.36 + (top - m.y) * 0.26, t: 0, over: false, low: !roomFor(w, x, top, z, HEIGHTS[0]) };
}

/** Moves along the vault; returns true once the feet are free again. */
export function stepVault(m: Mover, v: Vault, dt: number): boolean {
  v.t += dt;
  const p = clamp(v.t / v.dur, 0, 1);
  const up = clamp(p / 0.6, 0, 1);
  const go = clamp((p - 0.35) / 0.65, 0, 1);
  const u = up * up * (3 - 2 * up);
  const g = go * go * (3 - 2 * go);
  m.y = v.y0 + (v.top + 0.04 - v.y0) * u;
  m.x = v.x0 + (v.x1 - v.x0) * g;
  m.z = v.z0 + (v.z1 - v.z0) * g;
  const k = 1 / Math.max(0.1, v.dur);
  m.vx = (v.x1 - v.x0) * k;
  m.vz = (v.z1 - v.z0) * k;
  m.vy = 0;
  m.grounded = false;
  return p >= 1;
}

function collide(w: World, m: Mover, H: number, stepUp = STEP_UP) {
  const B = w.box;
  for (let it = 0; it < 2; it++) {
    w.forBoxes(m.x - RADIUS, m.z - RADIUS, m.x + RADIUS, m.z + RADIUS, (i) => {
      const o = i * 6;
      if (m.y + H <= B[o + 1] + 0.02 || m.y + stepUp >= B[o + 4]) return;
      const cx = clamp(m.x, B[o], B[o + 3]);
      const cz = clamp(m.z, B[o + 2], B[o + 5]);
      let dx = m.x - cx;
      let dz = m.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= RADIUS * RADIUS) return;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        dx /= d;
        dz /= d;
        m.x = cx + dx * RADIUS;
        m.z = cz + dz * RADIUS;
        const vn = m.vx * dx + m.vz * dz;
        if (vn < 0) {
          m.vx -= dx * vn;
          m.vz -= dz * vn;
        }
      } else {
        const a = m.x - B[o];
        const b = B[o + 3] - m.x;
        const c = m.z - B[o + 2];
        const d = B[o + 5] - m.z;
        const mn = Math.min(a, b, c, d);
        // well underneath it, only the head touches: a low roof over a crate, not a wall to be pushed out of
        if (mn > 0.42 && B[o + 1] > m.y + (m.stance === 2 ? 0.38 : 1)) return;
        if (mn === a) m.x = B[o] - RADIUS;
        else if (mn === b) m.x = B[o + 3] + RADIUS;
        else if (mn === c) m.z = B[o + 2] - RADIUS;
        else m.z = B[o + 5] + RADIUS;
      }
    });
  }
  const C = w.cyl;
  w.forCyls(m.x - RADIUS, m.z - RADIUS, m.x + RADIUS, m.z + RADIUS, (i) => {
    const o = i * 6;
    if (m.y + H <= C[o + 3] || m.y + stepUp >= C[o + 4]) return;
    const R = C[o + 2] + RADIUS;
    const dx = m.x - C[o];
    const dz = m.z - C[o + 1];
    const d = Math.hypot(dx, dz);
    if (d >= R || d < 1e-5) return;
    m.x = C[o] + (dx / d) * R;
    m.z = C[o + 1] + (dz / d) * R;
    const vn = (m.vx * dx + m.vz * dz) / d;
    if (vn < 0) {
      m.vx -= (dx / d) * vn;
      m.vz -= (dz / d) * vn;
    }
  });
}
