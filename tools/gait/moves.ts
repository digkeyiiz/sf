/** Side views of the body while it starts, stops, turns, climbs and shoots. npx tsx tools/gait/moves.ts out.json, then python3 tools/gait/draw.py out.json out.png */
import fs from 'node:fs';
import { lab } from './lab';
import { NEW_AVATAR, packLook } from '../../src/br/shared/avatar';

const BONES = [['Hips', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End'], ['LeftArm', 'LeftForeArm', 'LeftHand'], ['RightArm', 'RightForeArm', 'RightHand'], ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'LeftToe_End'], ['RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'RightToe_End']];
type S = any;
export const cases: Record<string, { t: number; from?: number; every: number; ground?: (x: number, z: number) => number; go: (t: number, s: S, op: any) => void; o?: any }> = {
  'walk 1.4': { t: 3, from: 1.9, every: 0.1, go: (_t, s) => { s.vz = -1.4; } },
  'run 4.5': { t: 3, from: 2.2, every: 0.06, go: (_t, s) => { s.vz = -4.5; } },
  'sprint 6.5': { t: 3, from: 2.2, every: 0.055, go: (_t, s) => { s.vz = -6.5; } },
  'gun 4.5': { t: 3, from: 2.2, every: 0.06, go: (_t, s) => { s.vz = -4.5; }, o: { gun: 'ac5' } },
  'crouch 1.8': { t: 3, from: 2.2, every: 0.08, go: (_t, s) => { s.vz = -1.8; s.stance = 1; }, o: { gun: 'ac5' } },
  'start': { t: 1.6, from: 0.95, every: 0.05, go: (t, s) => { s.vz = t < 1 ? 0 : -Math.min(4.5, (t - 1) * 22); } },
  'stop': { t: 2.6, from: 1.95, every: 0.05, go: (t, s) => { s.vz = t < 2 ? -4.5 : -Math.max(0, 4.5 - (t - 2) * 26); } },
  'uphill 20': { t: 3, from: 2.2, every: 0.06, ground: (_x, z) => -z * 0.36, go: (_t, s) => { s.vz = -3.4; } },
  'downhill 20': { t: 3, from: 2.2, every: 0.06, ground: (_x, z) => z * 0.36, go: (_t, s) => { s.vz = -3.4; } },
  'stairs up': { t: 3, from: 1.9, every: 0.08, ground: (_x, z) => Math.floor(Math.max(0, -z) / 0.3) * 0.18, go: (_t, s) => { s.vz = -1.6; } },
  'back 2': { t: 3, from: 2.2, every: 0.08, go: (_t, s) => { s.vz = 2; }, o: { gun: 'ac5' } },
  'left 2': { t: 3, from: 2.2, every: 0.08, go: (_t, s) => { s.vx = -2; }, o: { gun: 'ac5' } },
  'aim 2': { t: 3, from: 2.2, every: 0.08, go: (_t, s) => { s.vz = -2; s.ads = true; }, o: { gun: 'ac5' } },
  'pack 4.5': { t: 3, from: 2.2, every: 0.055, go: (_t, s) => { s.vz = -4.5; }, o: { gun: 'ac5', vest: 2, helmet: 2, bag: 3 } },
  'shot': { t: 2.5, from: 1.97, every: 0.035, go: (t, s, op) => { s.ads = true; if (t >= 2 && !op.shot) { op.shot = true; op.kick(); } }, o: { gun: 'sn8' } },
  'land': { t: 2.5, from: 1.68, every: 0.05, go: (t, s) => { const h = t < 1 ? 3 : Math.max(0, 3 - 4.9 * (t - 1) ** 2); s.air = h; s.grounded = h <= 0.01; } },
  'turn': { t: 2.5, from: 1, every: 0.06, go: (t, s) => { s.yaw = t < 1 ? 0 : Math.min(1.57, (t - 1) * 4); } },
  'limp 2': { t: 3, from: 2, every: 0.08, go: (_t, s) => { s.vz = -2; s.limp = true; } },
};
export async function record(name: string, dt = 1 / 120) {
  const { kit, Operator, THREE } = await lab();
  const c = cases[name];
  const gy = c.ground ?? (() => 0);
  kit.ground = (x: number, z: number) => gy(x, z);
  const op: any = new Operator(kit, packLook({ ...NEW_AVATAR, sex: 0 }));
  const s: any = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, stance: 0, mode: 0, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: null, vest: 0, helmet: 0, bag: 0, plant: true, ...(c.o ?? {}) };
  const out: any[] = [];
  const v = new THREE.Vector3();
  let y = 0;
  for (let i = 0; i * dt < c.t; i++) {
    const t = i * dt;
    c.go(t, s, op);
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    // the game smooths the height of the body on stairs too
    const g = gy(s.x, s.z);
    y += (g - y) * (c.ground ? 1 - Math.exp(-14 * dt) : 1);
    s.y = y;
    op.update(s, dt, true, true);
    op.root.updateMatrixWorld(true);
    out.push({ t, x: s.x, z: s.z, y: s.y, down: op.stride.foot.map((f: any) => f.down), up: [...op.up], b: BONES.map((l) => l.filter((n) => op.B[n]).map((n) => op.B[n].getWorldPosition(v).toArray().map((q: number) => +q.toFixed(4)))) });
  }
  return { name, every: c.every, from: c.from ?? 0, frames: out, gy };
}
if (process.argv[1]?.endsWith('moves.ts')) {
  const names = process.argv[3] ? process.argv[3].split(',') : Object.keys(cases);
  const D = 180 / Math.PI;
  const all = [];
  for (const n of names) {
    const r = await0(await record(n));
    all.push(r);
  }
  function await0(r: any) {
    // worst things a viewer would notice: a foot under the ground, one that hovers while it should stand, one that slides while it is low, both off the ground in a walk
    let under = 0, hover = 0, slide = 0, straight = 0;
    const F = r.frames;
    for (let i = 1; i < F.length; i++) {
      if (F[i].t < r.from) continue;
      for (const k of [0, 1]) {
        const [, kn, an, tb, te] = F[i].b[3 + k];
        const [, , , tb0] = F[i - 1].b[3 + k];
        const g = r.gy(tb[0], tb[2]);
        const h = tb[1] - g;
        under = Math.max(under, 0.014 - h);
        const sp = Math.hypot(tb[0] - tb0[0], tb[2] - tb0[2]) / (F[i].t - F[i - 1].t);
        if (h < 0.03 && F[i].down[k] && F[i - 1].down[k] && an[1] - g < 0.16) slide = Math.max(slide, sp);
        if (F[i].down[k] && F[i - 1].down[k]) hover = Math.max(hover, Math.min(h - 0.014, an[1] - r.gy(an[0], an[2]) - 0.132));
        const u = F[i].b[3 + k][0];
        const a = [u[0] - kn[0], u[1] - kn[1], u[2] - kn[2]], b = [kn[0] - an[0], kn[1] - an[1], kn[2] - an[2]];
        const c = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...(a as [number, number, number])) / Math.hypot(...(b as [number, number, number]));
        if (Math.acos(Math.min(1, c)) * D < 6) straight++;
        void te;
      }
    }
    console.log(r.name.padEnd(12), 'under', (under * 100).toFixed(1), 'cm  hover', (hover * 100).toFixed(1), 'cm  slide when low', slide.toFixed(2), 'm/s  locked-knee frames', straight);
    const xs: number[][] = [];
    for (let z = F[F.length - 1].z - 2; z < F[0].z + 2; z += 0.05) xs.push([z, +r.gy(0, z).toFixed(3)]);
    return { ...r, gy: undefined, land: xs };
  }
  fs.writeFileSync(process.argv[2] ?? '/tmp/moves.json', JSON.stringify(all));
}
