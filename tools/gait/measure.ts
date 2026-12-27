/** Joint angles, stride and foot slip of the game's body, next to what people measure in a laboratory. Sources in DECISIONS.md. */
import { lab } from './lab';
import { NEW_AVATAR, packLook } from '../../src/br/shared/avatar';

const D = 180 / Math.PI;
/** speed, cadence (steps/min), stride (m), stance %, thigh forward and back of the vertical (hip angle less ten degrees of pelvic tilt), peak knee, dorsi, plantar, vertical cm, pelvis turn, obliquity, chest turn */
const PEOPLE: Record<string, (number | null)[]> = {
  '1.2': [96, 1.44, 62, 20, -20, 60, 10, -18, 4.1, 9.5, 7.4, 14],
  '1.6': [109, 1.64, 61, 23, -22, 62, 10, -20, 4.9, 11, 8.5, 15],
  '2.5': [162, 1.86, 40, 34, -14, 94, 26, -17, 9, 12, 9, 23],
  '3.5': [171, 2.46, 38, 43, -18, 109, 27, -20, 8.5, 14, 9, 23],
  '4.5': [183, 2.96, 35, 51, -22, 119, 27, -23, 7.5, 16, 10, 26],
  '6.5': [205, 3.8, 27, 60, -24, 125, 26, -25, 6.5, 20, 10, 30],
};
export async function main() {
  const { kit, Operator, THREE } = await lab();
  const V = () => new THREE.Vector3();
  kit.ground = () => 0;
  const run = (v: number, o: any = {}) => {
    const op: any = new Operator(kit, packLook({ ...NEW_AVATAR, sex: o.sex ?? 0 }));
    const s: any = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: -v, stance: o.stance ?? 0, mode: 0, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: o.gun ?? null, vest: 0, helmet: 0, bag: 0, plant: true };
    const B = op.B;
    const dt = 1 / 120;
    const P = (n: string) => B[n].getWorldPosition(V());
    const S: any[] = [];
    for (let i = 0; i < 120 * 6; i++) {
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      op.update(s, dt, true, true);
      op.root.updateMatrixWorld(true);
      if (i < 240) continue;
      const hip = P('Hips');
      const r: any = { g: op.gait, st: op.steps, hy: hip.y, dn: op.stride.foot.map((f: any) => f.down), up: op.stride.foot.map((f: any) => f.pitch) };
      const ll = P('LeftUpLeg'), rl = P('RightUpLeg'), la = P('LeftArm'), ra = P('RightArm'), nk = P('Neck');
      const seg = rl.clone().sub(ll), sh = ra.clone().sub(la);
      r.pt = Math.atan2(-seg.z, seg.x) * D;
      r.po = Math.atan2(seg.y, Math.hypot(seg.x, seg.z)) * D;
      r.ct = Math.atan2(-sh.z, sh.x) * D;
      const tr = nk.sub(hip);
      r.lean = Math.atan2(-tr.z, tr.y) * D;
      r.side = Math.atan2(tr.x, tr.y) * D;
      for (const sd of ['Left', 'Right']) {
        const u = P(sd + 'UpLeg'), k = P(sd + 'Leg'), a = P(sd + 'Foot'), t = P(sd + 'ToeBase'), e = P(sd + 'Toe_End');
        const th = k.clone().sub(u), sk = a.clone().sub(k), ft = t.clone().sub(a);
        r[sd] = {
          hip: Math.atan2(-th.z, -th.y) * D, knee: th.angleTo(sk) * D, ank: ft.angleTo(sk) * D, sole: Math.atan2(t.y - a.y, -(t.z - a.z)) * D,
          a, t, e, toe: t.y,
        };
        const sho = P(sd + 'Arm'), el = P(sd + 'ForeArm'), ha = P(sd + 'Hand');
        const ua = el.clone().sub(sho), fa = ha.sub(el);
        r[sd].sho = Math.atan2(-ua.z, -ua.y) * D;
        r[sd].elb = ua.angleTo(fa) * D;
      }
      S.push(r);
    }
    const T = S.length * dt;
    const steps = S[S.length - 1].st - S[0].st;
    const rng = (f: (r: any) => number) => { const x = S.map(f); return [Math.min(...x), Math.max(...x)]; };
    const span = (f: (r: any) => number) => { const [a, b] = rng(f); return b - a; };
    // the spot a foot stands on: its ball, or the heel while the toes are still up
    let slip = 0, sn = 0, stance = 0, worst = 0;
    for (const [k, sd] of ['Left', 'Right'].entries()) for (let i = 1; i < S.length; i++) {
      if (!S[i].dn[k]) continue;
      stance++;
      if (!S[i - 1].dn[k] || S[i].up[k] > 0.01) continue;
      const d = Math.hypot(S[i][sd].t.x - S[i - 1][sd].t.x, S[i][sd].t.z - S[i - 1][sd].t.z) / dt;
      slip += d;
      worst = Math.max(worst, d);
      sn++;
    }
    const both = (k: string) => { const a = rng((r) => r.Left[k]), b = rng((r) => r.Right[k]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    const f = steps / T;
    const out: any = {
      cad: f * 60, stride: (2 * v) / f, stance: (stance / 2 / S.length) * 100, hf: both('hip')[1], he: both('hip')[0], knee: both('knee')[1], kmin: both('knee')[0], ank: both('ank'),
      vert: span((r) => r.hy) * 100, pt: span((r) => r.pt), po: span((r) => r.po), ct: span((r) => r.ct), lean: S.reduce((q, r) => q + r.lean, 0) / S.length, side: span((r) => r.side),
      sho: both('sho'), elb: both('elb'), slip: slip / Math.max(1, sn), worst, S,
    };
    return out;
  };
  return { run, PEOPLE };
}
const n = (x: number, d = 0) => x.toFixed(d).padStart(6);
if (process.argv[1]?.endsWith('measure.ts')) void main().then(({ run, PEOPLE }) => {
  const idle = run(0);
  const neutral = idle.ank[0];
  console.log('case        cad stride stance% hipF  hipE  knee  kmin dorsi plant  vert pelvT pelvO chest  lean  side | shoulder       elbow        | slip m/s');
  const row = (name: string, r: any) => console.log(name.padEnd(10), n(r.cad), n(r.stride, 2), n(r.stance), n(r.hf), n(r.he), n(r.knee), n(r.kmin), n(neutral - r.ank[0]), n(neutral - r.ank[1]), n(r.vert, 1), n(r.pt), n(r.po), n(r.ct), n(r.lean, 1), n(r.side, 1), '|', n(r.sho[0]), n(r.sho[1]), n(r.elb[0]), n(r.elb[1]), '|', n(r.slip, 2), n(r.worst, 1));
  for (const [v, p] of Object.entries(PEOPLE)) {
    const q = p.map((x) => x as number);
    console.log('people ' + v.padEnd(3), n(q[0]), n(q[1], 2), n(q[2]), n(q[3]), n(q[4]), n(q[5]), '      ', n(q[6]), n(q[7]), n(q[8], 1), n(q[9]), n(q[10]), n(q[11]));
    row(`  bare ${v}`, run(+v));
    if (+v > 1.2) row(`  gun ${v}`, run(+v, { gun: 'ac5' }));
  }
  row('crouch 1.5', run(1.5, { stance: 1 }));
  row('crouch 2.5', run(2.5, { stance: 1 }));
});
