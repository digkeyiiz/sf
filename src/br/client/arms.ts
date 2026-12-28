import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import type { Look } from '../shared/avatar';
import type { OperatorKit } from './Operator';
import { reachLimb, turnHand } from './limb';

const V = () => new THREE.Vector3();
const sh = V(), el = V(), hd = V();
const tgt = V(), wf = V(), wp = V(), pl = V(), ax = V();
const q = new THREE.Quaternion();
/** where the shoulders sit under the eye */
const NECK = new THREE.Vector3(0, -0.24, -0.05);

/** The player's own sleeves and hands in first person: the same body everyone else sees, cut off above the elbow. */
export class FpArms {
  root = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  private B: Record<string, THREE.Bone> = {};
  private grip: [number, number];
  private home: THREE.Vector3;
  private how = '';
  constructor(private K: OperatorKit, look: Look, mat: THREE.Material) {
    const model = cloneSkinned(K.A.soldier.scene);
    const drop: THREE.Object3D[] = [];
    model.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) drop.push(o);
      if (o.name.startsWith('mixamorig')) this.B[o.name.replace('mixamorig', '').replace(':', '')] = o as THREE.Bone;
    });
    drop.forEach((o) => o.removeFromParent());
    const who = K.avatar.body(look);
    for (const [n, p] of Object.entries(who.move)) this.B[n]?.position.fromArray(p);
    this.grip = who.hand;
    this.mesh = new THREE.SkinnedMesh(K.avatar.arms(look), mat);
    this.mesh.bind(K.avatar.skeleton(look, this.B), new THREE.Matrix4());
    this.mesh.boundingSphere = new THREE.Sphere(V(), 9);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.renderOrder = -5;
    model.add(this.mesh);
    this.root.add(model);
    model.updateMatrixWorld(true);
    const l = this.B.LeftArm.getWorldPosition(V());
    const r = this.B.RightArm.getWorldPosition(V());
    model.position.copy(NECK).sub(l.add(r).multiplyScalar(0.5));
    this.home = this.B.LeftArm.position.clone();
    // fingers closed round grip and fore-end
    for (const sd of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) this.B[`${sd}Hand${f}${i}`]?.quaternion.setFromAxisAngle(ax.set(0, 0, 1), sd === 'Right' ? (f === 'Index' ? 0.5 : 0.98) : [0.75, 0.85, 0.6][i - 1]);
    this.B.LeftHandThumb1?.quaternion.setFromAxisAngle(ax.set(0, 0, 1), -0.25);
  }
  /** `gun` is the weapon's own space; l and r are the grips in it, moved about while reloading. */
  pose(gun: THREE.Object3D, l: THREE.Object3D, r: THREE.Object3D, sink: number, aim = 0, how: 'rifle' | 'pistol' | 'tool' = 'rifle') {
    // behind the sights the elbows drop, so the forearms leave the picture downwards
    this.root.position.set(0, -sink - aim * (how === 'pistol' ? 0.07 : 0.15), aim * 0.03);
    if (how !== this.how) {
      this.how = how;
      const c = how === 'pistol' ? [0.75, 1.0, 0.7] : [0.62, 1.05, 0.72];
      for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) this.B[`LeftHand${f}${i}`]?.quaternion.setFromAxisAngle(ax.set(0, 0, 1), c[i - 1]);
    }
    this.B.LeftArm.position.copy(this.home);
    this.root.updateWorldMatrix(true, true);
    gun.updateWorldMatrix(true, false);
    gun.getWorldQuaternion(q);
    const A = this.K.axes;
    this.root.getWorldQuaternion(qr);
    wf.set(-0.12, 0.28, -0.95).applyQuaternion(r.quaternion).normalize();
    gun.localToWorld(tgt.set(0.022, -0.035, 0.075).applyQuaternion(r.quaternion).add(r.position).addScaledVector(wf, this.grip[0]));
    reachLimb(this.B.RightArm, this.B.RightForeArm, this.B.RightHand, tgt, pl.set(0.75 - aim * 0.2, -0.8 - aim * 0.4, 0.15).applyQuaternion(qr));
    turnHand(this.B.RightHand, A.rf, A.rp, wf.applyQuaternion(q), wp.set(-1, -0.1, 0.12).applyQuaternion(r.quaternion).applyQuaternion(q));
    const two = how === 'pistol';
    // a fore-end lies in the palm with the fingers up its far side; a pistol is wrapped over the fingers of the right hand
    if (two) wf.set(0.52, 0.06, -0.85);
    else wf.set(0.66, 0.16, -0.73);
    wf.applyQuaternion(l.quaternion).normalize();
    if (two) tgt.set(-0.026, -0.022, 0.01);
    else tgt.set(0, -0.034, 0);
    gun.localToWorld(tgt.applyQuaternion(l.quaternion).add(l.position).addScaledVector(wf, -0.088 + this.grip[1]));
    // a long fore-end is met by the shoulder, not by a stretched arm
    this.B.LeftArm.getWorldPosition(sh);
    const len = sh.distanceTo(this.B.LeftForeArm.getWorldPosition(el)) + el.distanceTo(this.B.LeftHand.getWorldPosition(hd));
    const far = sh.distanceTo(tgt) - len * 0.93;
    if (far > 0) {
      sh.addScaledVector(el.copy(tgt).sub(sh).normalize(), far);
      this.B.LeftArm.position.copy(this.B.LeftArm.parent!.worldToLocal(sh));
      this.B.LeftArm.updateMatrixWorld(true);
    }
    reachLimb(this.B.LeftArm, this.B.LeftForeArm, this.B.LeftHand, tgt, pl.set(-0.6, -0.9, 0.1).applyQuaternion(qr));
    turnHand(this.B.LeftHand, A.lf, A.lp, wf.applyQuaternion(q), (two ? wp.set(0.80, 0.56, 0.42) : wp.set(-0.12, 0.98, 0.10)).applyQuaternion(l.quaternion).applyQuaternion(q));
  }
  /** Swap sleeve/hand geometry and rebind skeleton when the player's look changes (e.g. TDM team assignment). */
  redress(look: Look) {
    const prevGeo = this.mesh.geometry;
    const prevSkel = this.mesh.skeleton;
    this.mesh.geometry = this.K.avatar.arms(look);
    this.mesh.bind(this.K.avatar.skeleton(look, this.B), new THREE.Matrix4());
    prevSkel.dispose();
    prevGeo.dispose();
  }
  dispose() {
    this.mesh.skeleton.dispose();
    this.mesh.geometry.dispose();
    this.root.removeFromParent();
  }
}
const qr = new THREE.Quaternion();
