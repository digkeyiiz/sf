import * as THREE from 'three';
import { clamp } from '../shared/rng';

const V = () => new THREE.Vector3();
const a = V(), b = V(), c = V(), d = V(), e = V(), pole = V(), t1 = V(), t2 = V();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const m4 = new THREE.Matrix4();

/** Swings a bone until its child lies toward a world point. */
export function aimBone(bone: THREE.Bone, child: THREE.Bone, target: THREE.Vector3) {
  bone.getWorldPosition(t1);
  child.getWorldPosition(t2);
  t2.sub(t1).normalize();
  const w = t1.subVectors(target, t1).normalize();
  q1.setFromUnitVectors(t2, w);
  bone.getWorldQuaternion(q2).premultiply(q1);
  bone.parent!.getWorldQuaternion(q1).invert();
  bone.quaternion.copy(q1.multiply(q2));
  bone.updateMatrixWorld(true);
}
/** Two-bone reach with the elbow or knee toward `poleDir`. */
export function reachLimb(U: THREE.Bone, L: THREE.Bone, E: THREE.Bone, target: THREE.Vector3, poleDir: THREE.Vector3) {
  U.getWorldPosition(a);
  L.getWorldPosition(b);
  E.getWorldPosition(c);
  const l1 = a.distanceTo(b);
  const l2 = b.distanceTo(c);
  d.subVectors(target, a);
  const D = clamp(d.length(), 0.05, (l1 + l2) * 0.998);
  d.normalize();
  const cosA = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1);
  e.copy(poleDir).addScaledVector(d, -poleDir.dot(d)).normalize();
  const el = c.copy(a).addScaledVector(d, l1 * cosA).addScaledVector(e, l1 * Math.sqrt(1 - cosA * cosA));
  const elbow = pole.copy(el);
  aimBone(U, L, elbow);
  aimBone(L, E, target);
}
const basis = (x: THREE.Vector3, y: THREE.Vector3, out: THREE.Quaternion) => {
  const X = t1.copy(x).normalize();
  const Z = t2.crossVectors(X, y).normalize();
  const Y = e.crossVectors(Z, X);
  m4.makeBasis(X, Y, Z);
  return out.setFromRotationMatrix(m4);
};
/** Turns a hand so its finger axis and palm normal (own frame) match two world directions. */
export function turnHand(H: THREE.Bone, f: THREE.Vector3, p: THREE.Vector3, wf: THREE.Vector3, wp: THREE.Vector3) {
  basis(f, p, q1).invert();
  basis(wf, wp, q2);
  q2.multiply(q1);
  H.parent!.getWorldQuaternion(q1).invert();
  H.quaternion.copy(q1.multiply(q2));
  H.updateMatrixWorld(true);
}
