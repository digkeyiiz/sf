import * as THREE from 'three';

/**
 * Small Verlet ragdoll: fifteen points joined by sticks, dropped on the real ground.
 * Runs only for bodies close to the camera and goes to sleep as soon as it settles.
 */
const POINTS = ['Hips', 'Spine2', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'] as const;
const RAD = [0.13, 0.15, 0.12, 0.1, 0.06, 0.05, 0.1, 0.06, 0.05, 0.11, 0.075, 0.06, 0.11, 0.075, 0.06];
/** a, b, stiffness */
const STICKS: Array<[number, number, number]> = [
  [0, 1, 1], [0, 9, 1], [0, 12, 1], [9, 12, 1], [1, 3, 1], [1, 6, 1], [3, 6, 1], [1, 2, 1],
  [0, 3, 0.7], [0, 6, 0.7], [1, 9, 0.7], [1, 12, 0.7], [3, 9, 0.35], [6, 12, 0.35], [3, 12, 0.35], [6, 9, 0.35], [2, 3, 0.25], [2, 6, 0.25], [2, 0, 0.12],
  [3, 4, 1], [4, 5, 1], [6, 7, 1], [7, 8, 1], [9, 10, 1], [10, 11, 1], [12, 13, 1], [13, 14, 1],
];
/** pairs that may come closer than their rest distance, but only down to a limit */
const APART: Array<[number, number, number]> = [[3, 5, 0.24], [6, 8, 0.24], [9, 11, 0.36], [12, 14, 0.36], [10, 13, 0.15], [11, 14, 0.13], [5, 0, 0.18], [8, 0, 0.18], [5, 1, 0.2], [8, 1, 0.2], [2, 5, 0.16], [2, 8, 0.16], [2, 10, 0.4], [2, 13, 0.4], [0, 2, 0.52]];

const a = new THREE.Vector3();
const b = new THREE.Vector3();
const c = new THREE.Vector3();
const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const q2 = new THREE.Quaternion();

export class Ragdoll {
  private p: THREE.Vector3[] = [];
  private o: THREE.Vector3[] = [];
  private len: number[];
  private rest = new Map<string, THREE.Quaternion>();
  private pelvis0 = new THREE.Quaternion();
  private chest0 = new THREE.Quaternion();
  private acc = 0;
  private t = 0;
  asleep = false;

  constructor(private B: Record<string, THREE.Bone>, private ground: (x: number, z: number, y: number) => number, vel: THREE.Vector3, kick: THREE.Vector3) {
    const H = 1 / 60;
    POINTS.forEach((n, i) => {
      const v = B[n].getWorldPosition(new THREE.Vector3());
      if (n === 'Head') v.y += 0.08;
      this.p.push(v);
      // the hit lands on the upper body, legs lag behind; a little spin keeps two deaths from looking alike
      const up = i <= 8 ? 1 : i >= 10 ? 0.12 : 0.4;
      const o = v.clone().addScaledVector(vel, -H).addScaledVector(kick, -H * up);
      o.x += (Math.random() - 0.5) * 0.012;
      o.z += (Math.random() - 0.5) * 0.012;
      this.o.push(o);
    });
    this.len = STICKS.map(([i, j]) => this.p[i].distanceTo(this.p[j]));
    for (const n in B) this.rest.set(n, B[n].getWorldQuaternion(new THREE.Quaternion()));
    this.frame(9, 12, this.pelvis0);
    this.frame(3, 6, this.chest0);
  }
  /** Orientation of pelvis or chest from three points. */
  private frame(l: number, r: number, out: THREE.Quaternion) {
    const P = this.p;
    a.subVectors(P[r], P[l]).normalize();
    b.subVectors(P[1], P[0]);
    c.crossVectors(a, b).normalize();
    b.crossVectors(c, a);
    return out.setFromRotationMatrix(m.makeBasis(a, b, c));
  }
  step(dt: number) {
    if (this.asleep) return;
    const H = 1 / 60;
    this.acc = Math.min(this.acc + dt, 0.12);
    let move = 0;
    while (this.acc >= H) {
      this.acc -= H;
      this.t += H;
      move = 0;
      const dtFade = Math.max(0, Math.min(1, (this.t - 0.85) / 1.15));
      const damp = 0.99 - dtFade * dtFade * (3 - 2 * dtFade) * 0.055;
      this.p.forEach((v, i) => {
        const o = this.o[i];
        const vx = (v.x - o.x) * damp;
        const vy = (v.y - o.y) * damp;
        const vz = (v.z - o.z) * damp;
        move = Math.max(move, Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
        o.copy(v);
        v.set(v.x + vx, v.y + vy - 9.8 * H * H, v.z + vz);
      });
      for (let it = 0; it < 7; it++) {
        STICKS.forEach(([i, j, k], n) => this.solve(i, j, this.len[n], k));
        for (const [i, j, d] of APART) if (this.p[i].distanceToSquared(this.p[j]) < d * d) this.solve(i, j, d, 0.72);
      }
      this.p.forEach((v, i) => {
        const g = this.ground(v.x, v.z, v.y) + RAD[i];
        if (v.y >= g) return;
        v.y = g;
        const o = this.o[i];
        // stronger friction on boots/hands so limbs drape naturally onto slopes instead of sliding endlessly
        const grip = i === 5 || i === 8 || i === 11 || i === 14 ? 0.72 : 0.58;
        o.x += (v.x - o.x) * grip;
        o.z += (v.z - o.z) * grip;
        o.y = v.y;
      });
    }
    if (this.t > 7 || (this.t > 1.2 && move > 0 && move < 0.0011)) this.asleep = true;
  }
  private solve(i: number, j: number, len: number, k: number) {
    const A = this.p[i];
    const Z = this.p[j];
    const dx = Z.x - A.x;
    const dy = Z.y - A.y;
    const dz = Z.z - A.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
    const f = ((d - len) / d) * 0.5 * k;
    A.x += dx * f;
    A.y += dy * f;
    A.z += dz * f;
    Z.x -= dx * f;
    Z.y -= dy * f;
    Z.z -= dz * f;
  }
  private set(n: string, world: THREE.Quaternion) {
    const bn = this.B[n];
    if (!bn) return;
    bn.parent!.getWorldQuaternion(q2).invert();
    bn.quaternion.copy(q2.multiply(world));
    bn.updateMatrixWorld(true);
  }
  /** Writes the points back into the skeleton. */
  apply(aim: (bone: THREE.Bone, child: THREE.Bone, target: THREE.Vector3) => void) {
    const B = this.B;
    const P = this.p;
    const turn = (l: number, r: number, base: THREE.Quaternion) => this.frame(l, r, new THREE.Quaternion()).multiply(q.copy(base).invert());
    const pel = turn(9, 12, this.pelvis0);
    const che = turn(3, 6, this.chest0);
    const w = new THREE.Quaternion();
    a.copy(P[0]);
    B.Hips.parent!.worldToLocal(a);
    B.Hips.position.copy(a);
    this.set('Hips', w.copy(pel).multiply(this.rest.get('Hips')!));
    ['Spine', 'Spine1', 'Spine2'].forEach((n, i) => this.set(n, w.copy(pel).slerp(che, (i + 1) / 3).multiply(this.rest.get(n)!)));
    for (const n of ['Neck', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm']) if (B[n]) this.set(n, w.copy(che).multiply(this.rest.get(n)!));
    // the head follows its own point
    const d0 = c.copy(P[1]);
    const nk = B.Neck.getWorldPosition(new THREE.Vector3());
    const dir = b.subVectors(P[2], nk).normalize();
    const rest = d0.set(0, 1, 0).applyQuaternion(che);
    this.set('Head', w.setFromUnitVectors(rest, dir).slerp(q.identity(), 0.55).multiply(che).multiply(this.rest.get('Head')!));
    for (const s of ['Left', 'Right'] as const) {
      const k = s === 'Left' ? 0 : 3;
      aim(B[s + 'Arm'], B[s + 'ForeArm'], P[4 + k]);
      aim(B[s + 'ForeArm'], B[s + 'Hand'], P[5 + k]);
      this.set(s + 'UpLeg', w.copy(pel).multiply(this.rest.get(s + 'UpLeg')!));
      aim(B[s + 'UpLeg'], B[s + 'Leg'], P[10 + k]);
      aim(B[s + 'Leg'], B[s + 'Foot'], P[11 + k]);
    }
  }
}
