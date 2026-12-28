import { clamp, lerp, makeRng } from './rng.ts';
import type { World } from './world.ts';

/**
 * Drivable trucks. The driver's client integrates the motion with stepVehicle();
 * the simulation (browser or server) validates it, owns the health and the seats.
 * Local frame matches three.js: -Z is the nose, +X the right side.
 */
export interface VehicleSpec {
  name: string;
  L: number; // half length
  W: number; // half width
  H: number; // body height used by bullets
  axF: number;
  axR: number; // axle z
  track: number;
  wheel: number;
  vmax: number; // m/s on tarmac
  accel: number;
  offroad: number;
  hp: number;
  /** x, floor y, z, busy or boxed in: cannot shoot from here */
  seats: Array<[number, number, number, boolean]>;
  /** passengers on a cushion: hip height over the seat's floor, reach, height and spread of the feet; `side` faces the aisle */
  bench?: { h: number; feet: number; y: number; w: number; side?: boolean };
  /** the driver's saddle and grips when they are not those of a motorcycle: hip height and reach, feet and hands out, up, forward */
  helm?: { hip: [number, number]; foot: [number, number, number]; hand: [number, number, number] };
  /** riders are out in the open even on the seats that cannot shoot */
  open?: boolean;
  /** hull boxes for bullets, x0 y0 z0 x1 y1 z1; trucks derive theirs from the body size */
  hull?: number[][];
  /** x, z of every wheel when it is not a plain four-wheeler; the first `steer` ones turn */
  wheels?: Array<[number, number]>;
  steer?: number;
  boat?: boolean;
  /** two wheels: leans into the turn */
  bike?: boolean;
}
const truckSeats: VehicleSpec['seats'] = [
  [0.4, 0.55, 0.02, true],
  [-0.4, 0.55, 0.02, true],
  [-0.42, 0.74, 1.35, false],
  [0.42, 0.74, 1.95, false],
];
export const VEHICLES: VehicleSpec[] = [
  { name: 'กระบะ', L: 2.62, W: 0.94, H: 1.8, axF: -1.66, axR: 1.44, track: 0.76, wheel: 0.4, vmax: 31, accel: 7.2, offroad: 0.72, hp: 900, seats: truckSeats, bench: { h: 0.24, feet: 0.38, y: 0.08, w: 0.14, side: true } },
  // pickup with two benches and a roof over the bed: the shared taxi of every small town
  { name: 'สองแถว', L: 2.66, W: 0.95, H: 2.15, axF: -1.66, axR: 1.44, track: 0.76, wheel: 0.4, vmax: 26, accel: 6.2, offroad: 0.74, hp: 980, seats: [[0.4, 0.55, 0.02, true], [-0.4, 0.55, 0.02, true], [-0.52, 0.86, 1.2, false], [0.52, 0.86, 1.75, false]], bench: { h: 0.27, feet: 0.36, y: -0.03, w: 0.11, side: true } },
  // motorcycle with a sidecar platform on the kerb side
  {
    name: 'ซาเล้ง', L: 1.16, W: 0.86, H: 1.1, axF: -0.74, axR: 0.6, track: 0.55, wheel: 0.29, vmax: 23, accel: 6.8, offroad: 0.66, hp: 480, open: true,
    seats: [[0.4, 0.2, 0.2, true], [-0.4, 0.47, 0.02, false], [-0.2, 0.47, 0.72, false]],
    bench: { h: 0.24, feet: 0.34, y: 0.08, w: 0.13 },
    hull: [[0.24, 0.24, -1.02, 0.56, 0.8, 0.92], [-0.8, 0.28, -0.6, 0.12, 0.62, 1.02]],
    wheels: [[0.4, -0.74], [0.4, 0.6], [-0.82, 0.34]], steer: 1,
  },
  // long-tail boat: y = 0 is the waterline, the engine swings on its pivot like a front wheel
  {
    name: 'เรือหางยาว', L: 4.15, W: 0.76, H: 0.95, axF: -2, axR: 2, track: 0.5, wheel: 0.66, vmax: 14.5, accel: 4.4, offroad: 1, hp: 620, open: true, boat: true,
    seats: [[0, 0.17, 2.75, true], [0.12, 0.17, -1.45, false], [-0.12, 0.17, -0.1, false], [0.12, 0.17, 1.25, false]],
    bench: { h: 0.36, feet: 0.38, y: 0.08, w: 0.12 },
    hull: [[-0.72, -0.25, -3.1, 0.72, 0.48, 3.9]],
    wheels: [[0, 3.72]], steer: 1,
  },
  // three-wheeled taxi: nimble in the lanes, tips its nose when it brakes, no good off the tarmac
  {
    name: 'ตุ๊กตุ๊ก', L: 1.5, W: 0.7, H: 1.78, axF: -1.12, axR: 0.92, track: 0.56, wheel: 0.27, vmax: 21, accel: 6.4, offroad: 0.6, hp: 520, open: true,
    seats: [[0, 0.24, -0.3, true], [-0.31, 0.3, 0.72, false], [0.31, 0.3, 0.72, false]],
    bench: { h: 0.45, feet: 0.4, y: 0.09, w: 0.12 },
    helm: { hip: [0.43, -0.17], foot: [0.17, 0.15, 0.22], hand: [0.29, 0.775, 0.33] },
    hull: [[-0.62, 0.2, -1.1, 0.62, 0.86, 1.35], [-0.66, 1.62, -0.95, 0.66, 1.78, 1.35]],
    wheels: [[0, -1.12], [-0.56, 0.92], [0.56, 0.92]], steer: 1,
  },
  {
    name: 'มอเตอร์ไซค์', L: 1.05, W: 0.34, H: 1.05, axF: -0.74, axR: 0.6, track: 0.16, wheel: 0.29, vmax: 27, accel: 8.4, offroad: 0.74, hp: 340, open: true, bike: true,
    seats: [[0, 0.2, 0.1, true], [0, 0.24, 0.52, false]],
    bench: { h: 0.68, feet: 0.08, y: 0.12, w: 0.2 },
    hull: [[-0.18, 0.24, -1.0, 0.18, 0.84, 0.92]],
    wheels: [[0, -0.74], [0, 0.6]], steer: 1,
  },
  // the greengrocer on wheels: parks, plays its song and is not for driving
  { name: 'รถพุ่มพวง', L: 2.62, W: 0.98, H: 2.3, axF: -1.66, axR: 1.44, track: 0.76, wheel: 0.4, vmax: 20, accel: 5, offroad: 0.7, hp: 2600, seats: [] },
];
/** Vehicles set aside at the end of the list until a match needs them: landing boats, then grocery trucks. */
export const BOATS = 64;
export const VANS = 4;
export interface Muster { x: number; z: number; /** facing the sea */ yaw: number; /** toward the land */ lx: number; lz: number; boats: Array<{ x: number; z: number; yaw: number }> }
const musters = new WeakMap<World, Muster>();
/** Where everybody waits for the start: the beach beside the ferry quay, with the first boats drawn up in a row. */
export function musterOf(w: World): Muster {
  const had = musters.get(w);
  if (had) return had;
  const q = w.pois.find((p) => p.id === 'port')!;
  // the outward slope of the beach, taken over a wide stretch so that the row does not follow every dent
  let lx = 0;
  let lz = 0;
  const cx = q.x + 146;
  const cz = q.z + 78;
  for (const d of [8, 16, 24]) {
    lx += w.heightAt(cx + d, cz) - w.heightAt(cx - d, cz);
    lz += w.heightAt(cx, cz + d) - w.heightAt(cx, cz - d);
  }
  const L = Math.hypot(lx, lz) || 1;
  lx /= L;
  lz /= L;
  const boats: Muster['boats'] = [];
  for (let i = 0; i < 12; i++) {
    const s = (i - 5.5) * 4.3;
    const a = Math.sin(i * 2.3) * 0.09;
    const [bx, bz] = [cx - lz * s, cz + lx * s];
    // out from the land until the bow only just rests on the sand
    for (let d = -30; d < 60; d += 0.25) {
      const x = bx - lx * d;
      const z = bz - lz * d;
      if (w.heightAt(x + lx * 3.4, z + lz * 3.4) > -0.24) continue;
      boats.push({ x, z, yaw: Math.atan2(-lx, -lz) + a });
      break;
    }
  }
  const mid = boats[Math.floor(boats.length / 2)] ?? { x: cx, z: cz };
  const m: Muster = { x: mid.x + lx * 13.5, z: mid.z + lz * 13.5, yaw: Math.atan2(lx, lz), lx, lz, boats };
  musters.set(w, m);
  return m;
}
export const wheelSpots = (s: VehicleSpec): Array<[number, number]> => s.wheels ?? [[-s.track, s.axF], [s.track, s.axF], [-s.track, s.axR], [s.track, s.axR]];
/** Seats where the hands are full or the cab is in the way. */
export const cannotShoot = (type: number, seat: number) => VEHICLES[type].seats[seat]?.[3] ?? true;
/** How a passenger sits: cushion height over the seat's floor, reach of the feet, which way the knees point. */
export interface Sit {
  h: number;
  feet: number;
  y: number;
  w: number;
  yaw: number;
  pitch?: number;
  roll?: number;
  steer?: number;
  speed?: number;
  type?: number;
  seat?: number;
}
export function seatOf(type: number, seat: number, yaw: number, pitch = 0, roll = 0, steer = 0, speed = 0): Sit | null {
  const s = VEHICLES[type];
  if (!s.bench || seat === 0 || hiddenSeat(type, seat)) return null;
  return {
    ...s.bench,
    yaw: s.bench.side ? yaw + (Math.sign(s.seats[seat][0]) * Math.PI) / 2 : yaw,
    pitch,
    roll,
    steer,
    speed,
    type,
    seat,
  };
}
/** Riders that are not drawn because the cab hides them. */
export const hiddenSeat = (type: number, seat: number) => !VEHICLES[type].open && cannotShoot(type, seat);

export interface Vehicle {
  id: number;
  type: number;
  paint: number;
  x: number; y: number; z: number;
  yaw: number; pitch: number; roll: number;
  vx: number; vz: number; vy: number;
  v: number; // signed forward speed
  steer: number; // -1..1, positive = right
  air: boolean;
  hp: number;
  dead: boolean;
  /** punctured tyres, a bit per wheel */
  flat: number;
  seats: number[]; // player index or -1
  by: number; // last attacker
  slip: number; // sideways speed, drives skid sound and dust
  still: number;
  noiseAt: number;
  lastY: number;
}

export function makeVehicle(id: number, type: number, paint: number, x: number, y: number, z: number, yaw: number): Vehicle {
  return { id, type, paint, x, y, z, yaw, pitch: 0, roll: 0, vx: 0, vz: 0, vy: 0, v: 0, steer: 0, air: false, hp: VEHICLES[type].hp, dead: false, flat: 0, seats: VEHICLES[type].seats.map(() => -1), by: -1, slip: 0, still: 0, noiseAt: -9, lastY: y };
}

/** Same parking spots for every client and the server: road shoulders plus a few yards. */
export function rollVehicles(w: World, seed: number): Vehicle[] {
  const r = makeRng(seed ^ 0x7e41);
  const out: Vehicle[] = [];
  const free = (x: number, z: number, yaw: number) => {
    if (w.heightAt(x, z) < 1.8) return false;
    for (const o of out) if (Math.hypot(o.x - x, o.z - z) < 24) return false;
    let ok = true;
    for (const k of [-2.1, 0, 2.1]) {
      const px = x - Math.sin(yaw) * k;
      const pz = z - Math.cos(yaw) * k;
      const y = w.heightAt(px, pz);
      w.forBoxes(px - 1.5, pz - 1.5, px + 1.5, pz + 1.5, (i) => {
        const o = i * 6;
        if (w.box[o] < px + 1.5 && w.box[o + 3] > px - 1.5 && w.box[o + 2] < pz + 1.5 && w.box[o + 5] > pz - 1.5 && w.box[o + 4] > y + 0.3 && w.box[o + 1] < y + 2) ok = false;
      });
      w.forCyls(px - 1.5, pz - 1.5, px + 1.5, pz + 1.5, (i) => {
        const o = i * 6;
        if (Math.hypot(w.cyl[o] - px, w.cyl[o + 1] - pz) < w.cyl[o + 2] + 1.4) ok = false;
      });
    }
    return ok;
  };
  const add = (x: number, z: number, yaw: number, type: number) => {
    if (!free(x, z, yaw)) return false;
    const v = makeVehicle(out.length, type, Math.floor(r() * 5), x, w.heightAt(x, z), z, yaw);
    settle(w, v);
    out.push(v);
    return true;
  };
  for (const p of w.pois) {
    if (p.isle) continue;
    let want = p.id === 'town' ? 5 : p.id === 'port' || p.id === 'mill' ? 3 : p.id === 'mangrove' ? 1 : 2;
    const near = w.roads.filter((rd) => {
      const m = rd.pts.length >> 1;
      return Math.hypot(rd.pts[m & ~1] - p.x, rd.pts[(m & ~1) + 1] - p.z) < p.r * 1.6;
    });
    for (let k = 0; k < 90 && want > 0 && near.length; k++) {
      const rd = near[Math.floor(r() * near.length)];
      // tuk-tuks and shared taxis belong to the town and the ferry, motorbikes are everywhere
      const q = r();
      const type = p.id === 'town' || p.id === 'port' || p.id === 'hospital' ? (q < 0.4 ? 4 : q < 0.62 ? 1 : q < 0.82 ? 5 : 0) : q < 0.45 ? 5 : q < 0.6 ? 1 : 0;
      if (roadSpot(rd, Math.floor(r() * (rd.pts.length / 2 - 4)) + 1, type)) want--;
    }
  }
  function roadSpot(rd: World['roads'][number], i: number, type: number): boolean {
    const n = rd.pts.length / 2;
    if (n < 5) return false;
    i = clamp(i, 1, n - 3);
    const x = rd.pts[i * 2];
    const z = rd.pts[i * 2 + 1];
    const dx = rd.pts[i * 2 + 2] - x;
    const dz = rd.pts[i * 2 + 3] - z;
    const L = Math.hypot(dx, dz) || 1;
    const side = r() < 0.5 ? -1 : 1;
    const off = Math.min(rd.width, 9) / 2 - 0.7;
    const yaw = Math.atan2(-(dx / L) * -side, -(dz / L) * -side) + (r() - 0.5) * 0.16;
    return add(x + (-dz / L) * side * off, z + (dx / L) * side * off, yaw, type);
  }
  // sidecar bikes wait where people live
  for (const [id, n] of [['town', 2], ['fish', 2], ['prawn', 2], ['coco', 1], ['resort', 1], ['port', 1], ['rubber', 2], ['quarry', 1]] as const) {
    const p = w.pois.find((q) => q.id === id);
    if (!p) continue;
    let left = n as number;
    for (let k = 0; k < 160 && left > 0; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * p.r * 0.8;
      if (add(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, Math.floor(r() * 4) * (Math.PI / 2) + (r() - 0.5) * 0.4, 2)) left--;
    }
  }
  // long-tail boats lie just off the beaches
  const moor = (x: number, z: number, yaw: number) => {
    for (const o of out) if (Math.hypot(o.x - x, o.z - z) < 16) return false;
    let ok = true;
    for (const k of [-3.4, -1.7, 0, 1.7, 3.4, 5]) {
      const px = x + Math.sin(yaw) * k;
      const pz = z + Math.cos(yaw) * k;
      if (w.heightAt(px, pz) > -0.55) ok = false;
      w.forBoxes(px - 1.6, pz - 1.6, px + 1.6, pz + 1.6, () => (ok = false));
      w.forCyls(px - 1.6, pz - 1.6, px + 1.6, pz + 1.6, () => (ok = false));
    }
    if (!ok) return false;
    out.push(makeVehicle(out.length, 3, Math.floor(r() * 5), x, 0, z, yaw));
    return true;
  };
  /** From a spot on land straight out in a direction until the water carries, bow toward the sand. */
  const shore = (x: number, z: number, a: number) => {
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    for (let d = 0; d < 260; d += 1.5) {
      const px = x + dx * d;
      const pz = z + dz * d;
      if (Math.abs(px) > 985 || Math.abs(pz) > 985) return false;
      if (w.heightAt(px, pz) < -1.05 && w.heightAt(px + dx * 26, pz + dz * 26) < -1.2) return moor(px, pz, Math.atan2(dx, dz) + (r() - 0.5) * 1.1);
    }
    return false;
  };
  for (const [id, n, a0] of [['fish', 3, Math.PI / 2], ['resort', 1, Math.PI], ['coco', 2, Math.PI / 2], ['port', 1, 0]] as const) {
    const p = w.pois.find((q) => q.id === id)!;
    let left = n as number;
    for (let k = 0; k < 60 && left > 0; k++) if (shore(p.x + (r() - 0.5) * p.r, p.z + (r() - 0.5) * p.r * 0.5, a0 + (r() - 0.5) * 0.9)) left--;
  }
  for (const p of w.pois) if (p.isle) {
    let left = 2;
    for (let k = 0; k < 40 && left > 0; k++) if (shore(p.x, p.z, r() * Math.PI * 2)) left--;
  }
  for (const l of w.landings) if (r() < 0.45) shore(l.x, l.z, Math.atan2(l.sz - l.z, l.sx - l.x));
  // along the country roads
  for (const rd of w.roads.slice(0, 14)) {
    const n = rd.pts.length / 2;
    for (let i = 40 + Math.floor(r() * 40); i < n - 30; i += 75 + Math.floor(r() * 60)) roadSpot(rd, i, r() < 0.4 ? 5 : 0);
  }
  const line = musterOf(w).boats;
  for (let i = 0; i < BOATS + VANS; i++) if (line[i]) out.push(makeVehicle(out.length, 3, i % 5, line[i].x, 0, line[i].z, line[i].yaw));
  else out.push(makeVehicle(out.length, i < BOATS ? 3 : VEHICLES.length - 1, i % 5, 1010, -90, -1010 + i, 0));
  return out;
}

export function settle(w: World, v: Vehicle) {
  const g = wheels(w, v);
  v.y = g.y;
  v.pitch = g.pitch;
  v.roll = g.roll;
  v.lastY = g.y;
}

const G = { y: 0, pitch: 0, roll: 0, road: 0 };
function wheels(w: World, v: Vehicle) {
  const s = VEHICLES[v.type];
  const c = Math.cos(v.yaw);
  const q = Math.sin(v.yaw);
  const h = (x: number, z: number) => w.groundAt(v.x + x * c + z * q, v.z - x * q + z * c, v.y + 0.42, 0.05);
  const fl = h(-s.track, s.axF);
  const fr = h(s.track, s.axF);
  const rl = h(-s.track, s.axR);
  const rr = h(s.track, s.axR);
  const f = (fl + fr) / 2;
  const b = (rl + rr) / 2;
  const base = s.axR - s.axF;
  G.y = lerp(f, b, -s.axF / base);
  G.pitch = Math.atan2(f - b, base);
  G.roll = Math.atan2((fr + rr - fl - rl) / 2, s.track * 2);
  return G;
}

export function vehicleToWorld(v: { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }, x: number, y: number, z: number, out: { x: number; y: number; z: number }) {
  // YXZ euler, small angles are common but the full product keeps seats glued on slopes
  const cr = Math.cos(v.roll);
  const sr = Math.sin(v.roll);
  const x1 = x * cr - y * sr;
  const y1 = x * sr + y * cr;
  const cp = Math.cos(v.pitch);
  const sp = Math.sin(v.pitch);
  const y2 = y1 * cp - z * sp;
  const z2 = y1 * sp + z * cp;
  const cy = Math.cos(v.yaw);
  const sy = Math.sin(v.yaw);
  out.x = v.x + x1 * cy + z2 * sy;
  out.y = v.y + y2;
  out.z = v.z - x1 * sy + z2 * cy;
  return out;
}

export interface DriveInput { gas: number; steer: number; brake: boolean }
const N0: DriveInput = { gas: 0, steer: 0, brake: false };

/** A shot-up engine pulls less, and a burst tyre drags, slides and pulls to its side. */
export function lameness(v: { type: number; hp: number; flat: number }): { pull: number; grip: number; veer: number } {
  const s = VEHICLES[v.type];
  const spots = wheelSpots(s);
  let n = 0;
  let side = 0;
  for (let i = 0; i < spots.length; i++) if ((v.flat >> i) & 1) {
    n++;
    side += Math.sign(Math.round(spots[i][0] * 10)) * (i < (s.steer ?? 2) ? 1.3 : 0.7);
  }
  const h = v.hp / s.hp;
  return { pull: (h < 0.16 ? 0.62 : h < 0.32 ? 0.78 : h < 0.55 ? 0.92 : 1) * (1 - (0.6 * n) / spots.length), grip: 1 - (0.42 * n) / spots.length, veer: clamp(side, -1.6, 1.6) };
}
/** Does this ray meet a tyre before `max`? Which one, and where along the ray. */
export function rayTyre(v: { x: number; y: number; z: number; yaw: number; type: number }, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number): { t: number; i: number } | null {
  const s = VEHICLES[v.type];
  if (s.boat) return null;
  const c = Math.cos(v.yaw);
  const q = Math.sin(v.yaw);
  const lx = (ox - v.x) * c - (oz - v.z) * q;
  const lz = (ox - v.x) * q + (oz - v.z) * c;
  const ex = dx * c - dz * q;
  const ez = dx * q + dz * c;
  const ly = oy - v.y - s.wheel;
  let best: { t: number; i: number } | null = null;
  wheelSpots(s).forEach(([x, z], i) => {
    // seen from the side a disc, from the front a narrow post
    const t = Math.abs(ex) > 0.3 ? (x - Math.sign(ex) * 0.09 - lx) / ex : (z - Math.sign(ez) * s.wheel * 0.9 - lz) / (ez || 1e-6);
    if (t < 0 || t > max || (best && best.t < t)) return;
    const X = lx + ex * t - x;
    const Y = ly + dy * t;
    const Z = lz + ez * t - z;
    if (Y * Y + Z * Z < (s.wheel + 0.02) ** 2 && Math.abs(X) < 0.12) best = { t, i };
  });
  return best;
}

/** Returns the strongest impact speed of this step (0 when nothing was hit). */
export function stepVehicle(w: World, v: Vehicle, inp: DriveInput | null, others: Iterable<Vehicle>, dt: number): number {
  const s = VEHICLES[v.type];
  if (s.boat) return stepBoat(w, v, s, inp ?? N0, others, dt);
  const parked = !inp;
  const i = inp ?? N0;
  const bad = v.flat || v.hp < s.hp * 0.55 ? lameness(v) : null;
  let hit = 0;
  const sub = Math.max(1, Math.ceil((Math.abs(v.v) * dt) / 0.45));
  const h = dt / sub;
  for (let k = 0; k < sub; k++) {
    const fx = -Math.sin(v.yaw);
    const fz = -Math.cos(v.yaw);
    const rx = -fz;
    const rz = fx;
    let f = v.vx * fx + v.vz * fz;
    let l = v.vx * rx + v.vz * rz;
    const paved = w.maskAt(v.x, v.z, 0) > 0.4 ? 1 : 0;
    const wet = w.heightAt(v.x, v.z) < -0.55;
    const grip = (paved ? 1 : 0.74) * (wet ? 0.4 : 1) * (bad?.grip ?? 1);
    const vmax = s.vmax * (bad?.pull ?? 1) * (paved ? 1 : s.offroad) * (wet ? 0.16 : 1) * (v.dead ? 0 : 1);
    if (!v.air) {
      const slope = Math.sin(v.pitch) * 9.8;
      const push = v.dead ? 0 : i.gas;
      if (push > 0.02) f += f < -0.5 ? 13 * grip * h : s.accel * push * grip * Math.max(0, 1 - Math.pow(Math.max(0, f) / vmax, 2.2)) * h;
      else if (push < -0.02) f -= f > 0.5 ? 13 * grip * h * -push : s.accel * 0.62 * -push * Math.max(0, 1 + f / 8.5) * h;
      f -= slope * h;
      const roll = (parked || i.brake ? 12 : Math.abs(push) < 0.02 ? 2.1 : 0.35) + (f * f) / (s.vmax * s.vmax) * 1.4 + (Math.abs(f) > vmax ? 5 : 0);
      f = Math.abs(f) < roll * h ? 0 : f - Math.sign(f) * roll * h;
      // steering: tighter at low speed, limited by tyre grip at high speed
      v.steer += clamp(i.steer - v.steer, -3.6 * h, 3.6 * h);
      const ang = v.steer * lerp(0.62, 0.13, clamp(Math.abs(f) / 26, 0, 1)) + (bad ? bad.veer * 0.022 * clamp(Math.abs(f) / 9, 0, 1) : 0);
      let yr = (f * Math.tan(ang)) / (s.axR - s.axF);
      const lim = (8.6 * grip * (i.brake ? 1.5 : 1)) / Math.max(3, Math.abs(f));
      yr = clamp(yr, -lim, lim);
      v.yaw -= yr * h;
      l *= Math.exp(-(i.brake ? 2 : paved ? 8.5 : 5.2) * h);
    }
    v.vx = fx * f + rx * l;
    v.vz = fz * f + rz * l;
    v.v = f;
    v.slip = l;
    v.x += v.vx * h;
    v.z += v.vz * h;
    if (Math.abs(v.x) > 1008 || Math.abs(v.z) > 1008) {
      v.x = clamp(v.x, -1008, 1008);
      v.z = clamp(v.z, -1008, 1008);
      v.vx = v.vz = 0;
    }
    hit = Math.max(hit, collide(w, v, s, others));
    const nf = -Math.sin(v.yaw) * v.vx - Math.cos(v.yaw) * v.vz;
    v.v = nf;
  }
  // vertical
  const g = wheels(w, v);
  const climb = (g.y - v.lastY) / dt;
  v.lastY = g.y;
  if (!v.air) {
    if (g.y < v.y + Math.min(0, v.vy) * dt - 0.09 && Math.abs(v.v) > 7) {
      v.air = true;
    } else {
      v.y = g.y;
      v.vy = clamp(climb, -9, 7);
    }
  }
  if (v.air) {
    v.vy -= 15 * dt;
    v.y += v.vy * dt;
    if (v.y <= g.y) {
      if (v.vy < -8) hit = Math.max(hit, -v.vy * 0.75);
      v.y = g.y;
      v.vy = 0;
      v.air = false;
    }
  }
  const e = 1 - Math.exp(-(v.air ? 1.4 : 13) * dt);
  v.pitch += ((v.air ? clamp(v.vy * 0.02, -0.35, 0.3) : g.pitch) - v.pitch) * e;
  if (s.bike) {
    // cornering lean into the turn (up to ~0.46 rad), plus left-side kickstand (+0.14 rad parked) or foot-down (+0.08 rad stopped) tilt
    const lean = -v.steer * clamp(Math.abs(v.v) / 13, 0, 1) * 0.46 - (Math.abs(v.v) < 0.6 ? (parked ? -0.14 : -0.08) : 0);
    v.roll += (lean - v.roll) * (1 - Math.exp(-7 * dt));
  } else v.roll += ((v.air ? v.roll * 0.96 : g.roll) - v.roll) * e;
  return hit;
}

/** Long, light hull: slow to answer the tiller, slides through turns, lifts its bow at speed and grounds on sand. */
function stepBoat(w: World, v: Vehicle, s: VehicleSpec, i: DriveInput, others: Iterable<Vehicle>, dt: number): number {
  let hit = 0;
  if (v.dead) {
    v.v = v.vx = v.vz = v.slip = 0;
    v.y = Math.max(Math.min(-1.2, v.y), v.y - 0.22 * dt);
    if (v.y <= -1.15) v.air = false;
    else v.air = true;
    return 0;
  }
  const sub = Math.max(1, Math.ceil((Math.abs(v.v) * dt) / 0.45));
  const h = dt / sub;
  for (let k = 0; k < sub; k++) {
    const fx = -Math.sin(v.yaw);
    const fz = -Math.cos(v.yaw);
    const rx = -fz;
    const rz = fx;
    let f = v.vx * fx + v.vz * fz;
    let l = v.vx * rx + v.vz * rz;
    let shoal = 0;
    for (const at of [-s.L + 0.5, 0, s.L - 0.5]) shoal = Math.max(shoal, clamp((w.heightAt(v.x - fx * at, v.z - fz * at) + 0.42) / 0.34, 0, 1));
    const push = i.gas;
    if (push > 0.02) f += s.accel * push * Math.max(0, 1 - Math.pow(Math.max(0, f) / s.vmax, 2)) * (1 - 0.55 * shoal) * h;
    else if (push < -0.02) f += s.accel * 0.45 * push * Math.max(0, 1 + f / 4) * h;
    f *= Math.exp(-(0.16 + (i.brake ? 1.1 : 0) + shoal * 2.4) * h);
    l *= Math.exp(-(1.5 + shoal * 3) * h);
    v.steer += clamp(i.steer - v.steer, -2.4 * h, 2.4 * h);
    // the propeller itself swings, so there is some bite even from a standstill
    const bite = clamp(Math.abs(f) / 5, 0, 1) * Math.sign(f || 1) + Math.max(0, push) * 0.35;
    v.yaw -= v.steer * bite * lerp(0.95, 0.62, clamp(Math.abs(f) / s.vmax, 0, 1)) * (1 - 0.6 * shoal) * h;
    v.vx = fx * f + rx * l;
    v.vz = fz * f + rz * l;
    v.slip = l;
    v.x = clamp(v.x + v.vx * h, -1008, 1008);
    v.z = clamp(v.z + v.vz * h, -1008, 1008);
    // the beach pushes back
    for (const at of [-s.L + 0.5, 0, s.L - 0.5]) {
      const px = v.x - fx * at;
      const pz = v.z - fz * at;
      const g = w.heightAt(px, pz);
      if (g < 0.02) continue;
      const gx = w.heightAt(px + 0.8, pz) - w.heightAt(px - 0.8, pz);
      const gz = w.heightAt(px, pz + 0.8) - w.heightAt(px, pz - 0.8);
      const n = Math.hypot(gx, gz) || 1;
      v.x -= (gx / n) * Math.min(0.3, g);
      v.z -= (gz / n) * Math.min(0.3, g);
      const vn = (v.vx * gx + v.vz * gz) / n;
      if (vn > 0) {
        v.vx -= (gx / n) * vn;
        v.vz -= (gz / n) * vn;
      }
    }
    hit = Math.max(hit, collide(w, v, s, others) * 0.7);
    v.v = -Math.sin(v.yaw) * v.vx - Math.cos(v.yaw) * v.vz;
  }
  const e = 1 - Math.exp(-3 * dt);
  const k = clamp(v.v / s.vmax, 0, 1);
  v.pitch += (0.075 * k * k - v.pitch) * e;
  v.roll += (-v.steer * 0.13 * k - v.roll) * e;
  v.y += (0.1 * k - v.y) * e;
  v.vy = 0;
  v.air = false;
  v.lastY = v.y;
  return hit;
}

function collide(w: World, v: Vehicle, s: VehicleSpec, others: Iterable<Vehicle>): number {
  let worst = 0;
  const R = s.W + 0.04;
  const bump = (nx: number, nz: number, depth: number, at: number) => {
    v.x += nx * depth;
    v.z += nz * depth;
    const vn = v.vx * nx + v.vz * nz;
    if (vn < 0) {
      worst = Math.max(worst, -vn);
      v.vx -= nx * vn * 1.18;
      v.vz -= nz * vn * 1.18;
      // glancing blows turn the nose away from the obstacle
      const fx = -Math.sin(v.yaw);
      const fz = -Math.cos(v.yaw);
      const cr = fx * nz - fz * nx;
      v.yaw += clamp(cr * at * -vn * 0.012, -0.05, 0.05);
    }
  };
  for (const at of s.L > 3 ? [R - s.L, (R - s.L) / 2, 0, (s.L - R) / 2, s.L - R] : [R - s.L, 0, s.L - R]) {
    const px = () => v.x + at * Math.sin(v.yaw);
    const pz = () => v.z + at * Math.cos(v.yaw);
    const x = px();
    const z = pz();
    const y = v.y;
    w.forBoxes(x - R, z - R, x + R, z + R, (i) => {
      const o = i * 6;
      const B = w.box;
      if (B[o + 4] < y + 0.46 || B[o + 1] > y + s.H * 0.92) return;
      const X = px();
      const Z = pz();
      const cx = clamp(X, B[o], B[o + 3]);
      const cz = clamp(Z, B[o + 2], B[o + 5]);
      const dx = X - cx;
      const dz = Z - cz;
      const d = Math.hypot(dx, dz);
      if (d >= R) return;
      if (d > 1e-4) bump(dx / d, dz / d, R - d, at);
      else {
        const a = X - B[o];
        const b = B[o + 3] - X;
        const c = Z - B[o + 2];
        const e = B[o + 5] - Z;
        const m = Math.min(a, b, c, e);
        if (m === a) bump(-1, 0, a + R, at);
        else if (m === b) bump(1, 0, b + R, at);
        else if (m === c) bump(0, -1, c + R, at);
        else bump(0, 1, e + R, at);
      }
    });
    w.forCyls(x - R, z - R, x + R, z + R, (i) => {
      const o = i * 6;
      const C = w.cyl;
      if (C[o + 4] < y + 0.4 || C[o + 3] > y + s.H) return;
      const dx = px() - C[o];
      const dz = pz() - C[o + 1];
      const d = Math.hypot(dx, dz);
      const m = R * 0.92 + C[o + 2];
      if (d < m && d > 1e-4) bump(dx / d, dz / d, m - d, at);
    });
    for (const q of others) {
      if (q.id === v.id || Math.hypot(q.x - v.x, q.z - v.z) > 9 || Math.abs(q.y - v.y) > 2) continue;
      const Q = VEHICLES[q.type];
      const R2 = R + Q.W + 0.04;
      for (const k of [0.97 - Q.L, 0, Q.L - 0.97]) {
        const dx = px() - (q.x + k * Math.sin(q.yaw));
        const dz = pz() - (q.z + k * Math.cos(q.yaw));
        const d = Math.hypot(dx, dz);
        if (d < R2 && d > 1e-4) bump(dx / d, dz / d, R2 - d, at);
      }
    }
  }
  return worst;
}

/** Distance along the ray to the body, or -1. Two boxes: chassis and cab. */
export function rayVehicle(v: { x: number; y: number; z: number; yaw: number; type: number }, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number): number {
  const s = VEHICLES[v.type];
  const px = ox - v.x;
  const pz = oz - v.z;
  const t0 = -(px * dx + (oy - v.y - 0.9) * dy + pz * dz);
  const near = clamp(t0, 0, max);
  if (Math.hypot(px + dx * near, oy - v.y - 0.9 + dy * near, pz + dz * near) > s.L + 0.6) return -1;
  const c = Math.cos(v.yaw);
  const q = Math.sin(v.yaw);
  const lx = px * c - pz * q;
  const lz = px * q + pz * c;
  const ex = dx * c - dz * q;
  const ez = dx * q + dz * c;
  const ly = oy - v.y;
  let best = -1;
  for (const [x0, y0, z0, x1, y1, z1] of s.hull ?? [[-s.W, 0.32, -s.L, s.W, 1.16, s.L], [-s.W + 0.12, 1.1, -0.95, s.W - 0.12, s.H, 1.0]]) {
    let lo = 0;
    let hi = max;
    for (const [o, d, a, b] of [[lx, ex, x0, x1], [ly, dy, y0, y1], [lz, ez, z0, z1]]) {
      if (Math.abs(d) < 1e-7) {
        if (o < a || o > b) hi = -1;
        continue;
      }
      const u = (a - o) / d;
      const w2 = (b - o) / d;
      lo = Math.max(lo, Math.min(u, w2));
      hi = Math.min(hi, Math.max(u, w2));
    }
    if (lo <= hi && (best < 0 || lo < best)) best = lo;
  }
  return best;
}

/** Metres from a point to the hull, ignoring height. */
export function vehicleDistance(v: { x: number; z: number; yaw: number; type: number }, x: number, z: number): number {
  const s = VEHICLES[v.type];
  const px = x - v.x;
  const pz = z - v.z;
  const c = Math.cos(v.yaw);
  const q = Math.sin(v.yaw);
  return Math.hypot(Math.max(0, Math.abs(px * c - pz * q) - s.W), Math.max(0, Math.abs(px * q + pz * c) - s.L));
}

/** Row layout: id, x, y, z (1/50 m), yaw, pitch, roll (1/1000 rad), speed (1/20), steer (1/100), hp (0-100, -1 wreck), driver, mask of taken seats */
export const VROW = 13;
/** `at` dates the driver's sample on the match clock, so the truck is drawn where it was at that moment. */
export function packVehicle(v: Vehicle, at = 0, now = 0): number[] {
  let m = 0;
  v.seats.forEach((p, i) => (m |= p >= 0 ? 1 << i : 0));
  m |= v.flat << 8;
  return [v.id, Math.round(v.x * 50), Math.round(v.y * 50), Math.round(v.z * 50), Math.round(v.yaw * 1000), Math.round(v.pitch * 1000), Math.round(v.roll * 1000), Math.round(v.v * 20), Math.round(v.steer * 100), v.dead ? -1 : Math.ceil((v.hp / VEHICLES[v.type].hp) * 100), v.seats[0], m, at ? Math.max(0, Math.min(900, Math.round((now - at) * 1000))) : 0];
}
export interface VehicleRow { id: number; x: number; y: number; z: number; yaw: number; pitch: number; roll: number; v: number; steer: number; hp: number; driver: number; mask: number; flat: number; age: number }
export function readVehicle(a: number[], o: number): VehicleRow {
  return { id: a[o], x: a[o + 1] / 50, y: a[o + 2] / 50, z: a[o + 3] / 50, yaw: a[o + 4] / 1000, pitch: a[o + 5] / 1000, roll: a[o + 6] / 1000, v: a[o + 7] / 20, steer: a[o + 8] / 100, hp: a[o + 9], driver: a[o + 10], mask: a[o + 11] & 255, flat: a[o + 11] >> 8, age: a[o + 12] / 1000 };
}

/** Keep walkers outside parked and moving trucks. */
export function pushFromVehicles(list: Iterable<{ x: number; y: number; z: number; yaw: number; type: number }>, m: { x: number; y: number; z: number }, r = 0.34) {
  for (const v of list) {
    const px = m.x - v.x;
    const pz = m.z - v.z;
    if (px * px + pz * pz > 30 || m.y > v.y + 1.7 || m.y < v.y - 1.6) continue;
    const s = VEHICLES[v.type];
    const c = Math.cos(v.yaw);
    const q = Math.sin(v.yaw);
    let lx = px * c - pz * q;
    let lz = px * q + pz * c;
    const ox = s.W + r - Math.abs(lx);
    const oz = s.L + r - Math.abs(lz);
    if (ox <= 0 || oz <= 0) continue;
    if (ox < oz) lx += Math.sign(lx || 1) * ox;
    else lz += Math.sign(lz || 1) * oz;
    m.x = v.x + lx * c + lz * q;
    m.z = v.z - lx * q + lz * c;
  }
}
