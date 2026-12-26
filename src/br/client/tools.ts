import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MeleeId } from '../shared/items';

type C3 = [number, number, number];
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
/** One piece in one colour, with roughness and metalness per vertex like the guns carry them. */
export function piece(g: THREE.BufferGeometry, c: C3, rough: number, metal: number, at?: THREE.Matrix4): THREE.BufferGeometry {
  const q = g.index ? g.toNonIndexed() : g;
  if (at) q.applyMatrix4(at);
  const n = q.attributes.position.count;
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', q.attributes.position);
  o.setAttribute('normal', q.attributes.normal);
  o.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => c[i % 3]), 3));
  o.setAttribute('aPbr', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => (i % 2 ? metal : rough)), 2));
  return o;
}
export const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
const WOOD: C3 = [0.23, 0.115, 0.046];
const PALE: C3 = [0.34, 0.2, 0.09];
const IRON: C3 = [0.075, 0.077, 0.08];
const EDGE: C3 = [0.34, 0.345, 0.355];
const turn = (pts: Array<[number, number]>, seg = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => V2(r, y)), seg);
const plate = (pts: Array<[number, number]>, t: number, bev = 0.0015) => {
  const s = new THREE.Shape(pts.map(([x, y]) => V2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 6 });
  return g.translate(0, 0, -t / 2);
};

/** Everyday tools, handle along y with the grip at the origin and the working end up; the edge looks to +x. */
const MAKE: Record<MeleeId, () => THREE.BufferGeometry[]> = {
  parang: () => [
    piece(turn([[0.001, -0.075], [0.017, -0.072], [0.019, -0.06], [0.014, -0.03], [0.0155, 0.02], [0.0135, 0.062], [0.001, 0.064]]), WOOD, 0.5, 0.03),
    piece(turn([[0.0165, 0.05], [0.0165, 0.066], [0.001, 0.066]]), IRON, 0.45, 0.8),
    piece(plate([[-0.012, 0.06], [0.012, 0.06], [0.024, 0.16], [0.034, 0.28], [0.03, 0.37], [0.006, 0.43], [-0.012, 0.42], [-0.016, 0.3], [-0.015, 0.16]], 0.004), IRON, 0.42, 0.85),
    piece(plate([[0.012, 0.075], [0.026, 0.16], [0.0365, 0.28], [0.0325, 0.372], [0.008, 0.434], [0.022, 0.36], [0.026, 0.28], [0.016, 0.16]], 0.0018, 0.0006), EDGE, 0.24, 0.95),
  ],
  axe: () => [
    piece(turn([[0.001, -0.19], [0.018, -0.185], [0.0205, -0.16], [0.0155, -0.08], [0.0155, 0.2], [0.0175, 0.42], [0.001, 0.425]]), PALE, 0.55, 0.02, at(0, 0, 0)),
    piece(plate([[-0.045, 0.345], [0.02, 0.35], [0.075, 0.318], [0.108, 0.302], [0.114, 0.365], [0.106, 0.43], [0.074, 0.408], [0.02, 0.398], [-0.045, 0.4]], 0.02, 0.006), IRON, 0.5, 0.8),
    piece(plate([[0.092, 0.31], [0.112, 0.299], [0.119, 0.365], [0.11, 0.434], [0.092, 0.42], [0.1, 0.365]], 0.004, 0.001), EDGE, 0.22, 0.95),
  ],
  hoe: () => [
    piece(turn([[0.001, -0.3], [0.016, -0.295], [0.0165, 0.62], [0.001, 0.63]]), PALE, 0.6, 0.02),
    piece(turn([[0.021, 0.575], [0.024, 0.645], [0.001, 0.646]]), IRON, 0.6, 0.7),
    piece(plate([[-0.085, 0], [0.085, 0], [0.098, 0.2], [-0.098, 0.2]], 0.005), IRON, 0.55, 0.75, at(0.012, 0.615, 0, 0, 0, 0).multiply(at(0, 0, 0, 0, Math.PI / 2, 0)).multiply(at(0, 0, 0, 1.28, 0, 0))),
    piece(plate([[-0.098, 0.186], [0.098, 0.186], [0.1, 0.206], [-0.1, 0.206]], 0.003), EDGE, 0.28, 0.95, at(0.012, 0.615, 0, 0, 0, 0).multiply(at(0, 0, 0, 0, Math.PI / 2, 0)).multiply(at(0, 0, 0, 1.28, 0, 0))),
  ],
  bamboo: () => {
    const p: Array<[number, number]> = [[0.001, -0.35], [0.0185, -0.35]];
    for (let y = -0.35; y < 0.86; y += 0.2) p.push([0.0178, y + 0.02], [0.0172, y + 0.17], [0.0208, y + 0.194], [0.0208, y + 0.2]);
    p.push([0.0185, 0.87], [0.013, 0.872], [0.012, 0.84], [0.001, 0.84]);
    return [piece(turn(p, 12), [0.27, 0.225, 0.075], 0.36, 0.02)];
  },
  wrench: () => [
    piece(plate([[-0.012, -0.12], [0.012, -0.12], [0.014, 0.1], [0.02, 0.15], [-0.018, 0.15], [-0.013, 0.1]], 0.012, 0.004), [0.34, 0.05, 0.03], 0.5, 0.3),
    piece(plate([[-0.02, 0.14], [0.022, 0.14], [0.05, 0.17], [0.05, 0.185], [0.006, 0.182], [-0.022, 0.2]], 0.018, 0.003), IRON, 0.45, 0.85),
    piece(plate([[-0.024, 0.15], [-0.006, 0.15], [-0.004, 0.225], [0.05, 0.222], [0.052, 0.245], [-0.012, 0.252], [-0.026, 0.236]], 0.016, 0.003), IRON, 0.4, 0.85),
    piece(new THREE.CylinderGeometry(0.0135, 0.0135, 0.022, 12), EDGE, 0.35, 0.9, at(-0.005, 0.168, 0)),
  ],
  pestle: () => [piece(turn([[0.001, -0.1], [0.014, -0.098], [0.018, -0.085], [0.0145, -0.06], [0.0135, 0.02], [0.017, 0.08], [0.026, 0.14], [0.0325, 0.19], [0.0335, 0.225], [0.0275, 0.252], [0.013, 0.268], [0.001, 0.27]], 20), [0.3, 0.165, 0.07], 0.4, 0.02)],
};
const cache = new Map<MeleeId, THREE.BufferGeometry>();
export function toolGeometry(id: MeleeId): THREE.BufferGeometry {
  let g = cache.get(id);
  if (!g) {
    g = mergeGeometries(MAKE[id](), false)!;
    g.computeBoundingSphere();
    cache.set(id, g);
  }
  return g;
}
