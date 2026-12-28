import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { musterOf } from '../shared/vehicle';
import type { World } from '../shared/world';
import type { Car } from './vehicles';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tone = (g: THREE.BufferGeometry, hex: number) => {
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g.index ? g.toNonIndexed() : g;
};
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

/**
 * The beach where everybody waits: lines from the bows to stakes in the sand, what a crew leaves lying about, gulls over
 * the row. All of it is only looked at and goes when the boats leave; the boats themselves belong to the match.
 */
export class Harbour {
  group = new THREE.Group();
  private gulls: Array<{ m: THREE.Mesh; a: number; r: number; h: number; v: number; p: number }> = [];
  private mid: { x: number; z: number };
  private started = new Set<number>();
  constructor(world: World, adopt: (m: THREE.Material) => void, tip: { y: number; z: number }) {
    const m = musterOf(world);
    this.mid = { x: m.x, z: m.z };
    const r = rng(20731);
    const parts: THREE.BufferGeometry[] = [];
    const put = (g: THREE.BufferGeometry, hex: number, x: number, z: number, y = 0, yaw = 0, lean = 0) => {
      g.rotateX(lean).rotateY(yaw).translate(x, world.heightAt(x, z) + y, z);
      parts.push(tone(g, hex));
    };
    m.boats.forEach((b, i) => {
      // the line hangs from the prow to a stake driven in at a slant, away from the pull
      const [fx, fz] = [-Math.sin(b.yaw), -Math.cos(b.yaw)];
      const side = i % 2 ? 0.9 : -0.7;
      const sx = b.x + fx * 8.3 - fz * side;
      const sz = b.z + fz * 8.3 + fx * side;
      put(new THREE.CylinderGeometry(0.035, 0.05, 1.15, 7).translate(0, 0.32, 0), 0x5d4630, sx, sz, 0, b.yaw, -0.22);
      const from = V(b.x - fx * tip.z, tip.y, b.z - fz * tip.z);
      const to = V(sx, world.heightAt(sx, sz) + 0.52, sz);
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const p = from.clone().lerp(to, u);
        p.y = Math.max(world.heightAt(p.x, p.z) + 0.03, p.y - Math.sin(u * Math.PI) * (0.26 + (i % 3) * 0.1));
        pts.push(p);
      }
      const rope = i % 3 === 0 ? 0x2f6f8f : i % 3 === 1 ? 0xc9b48a : 0x3d7a4a;
      parts.push(tone(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.013, 5), rope));
      parts.push(tone(new THREE.TorusGeometry(0.062, 0.017, 5, 12).rotateX(Math.PI / 2).translate(to.x, to.y, to.z), rope));
      if (i % 3 === 2) return;
      // beside every second or third bow: something of the crew's
      const at = (f: number, s: number): [number, number] => [b.x + fx * f - fz * s, b.z + fz * f + fx * s];
      const [x, z] = at(5.6 + r() * 0.8, 1.5 + r() * 0.5);
      const yaw = r() * 3;
      const what = i % 4;
      if (what === 0) {
        // foam ice box with its lid
        put(new THREE.BoxGeometry(0.62, 0.36, 0.42).translate(0, 0.17, 0), 0xe9e7df, x, z, 0, yaw);
        put(new THREE.BoxGeometry(0.66, 0.06, 0.46).translate(0, 0.38, 0), 0xf4f2ea, x, z, 0, yaw);
      } else if (what === 1) {
        // fuel cans
        for (const [d, c] of [[0, 0x2a5f9e], [0.34, 0xb23a22]] as const) {
          const [px, pz] = [x + Math.cos(yaw) * d, z - Math.sin(yaw) * d];
          put(new THREE.BoxGeometry(0.17, 0.36, 0.28).translate(0, 0.18, 0), c, px, pz, 0, yaw);
          put(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8).translate(0, 0.39, 0.08), 0x16181a, px, pz, 0, yaw);
          put(new THREE.BoxGeometry(0.03, 0.03, 0.15).translate(0, 0.41, -0.04), c, px, pz, 0, yaw);
        }
      } else if (what === 2) {
        // stacked fish baskets
        for (let k = 0; k < 3; k++) put(new THREE.CylinderGeometry(0.27, 0.21, 0.26, 14, 1, true).translate(0, 0.13 + k * 0.1, 0), [0x2f8f6a, 0x2a6f9e, 0x2f8f6a][k], x, z, 0, yaw + k);
        put(new THREE.CircleGeometry(0.21, 14).rotateX(-Math.PI / 2).translate(0, 0.21, 0), 0x1f5a48, x, z, 0, yaw);
      } else {
        // a coil of thick line
        for (let k = 0; k < 4; k++) put(new THREE.TorusGeometry(0.25 - k * 0.012, 0.026, 6, 20).rotateX(Math.PI / 2).translate(0, 0.03 + k * 0.048, 0), 0xb79f74, x, z, 0, k);
      }
    });
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide });
    adopt(mat);
    const flat = parts.map((g) => {
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) g.deleteAttribute(k);
      return g;
    });
    const mesh = new THREE.Mesh(mergeGeometries(flat, false)!, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    flat.forEach((g) => g.dispose());
    this.group.add(mesh);
    const white = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, side: THREE.DoubleSide, roughness: 0.9 });
    adopt(white);
    for (let i = 0; i < 6; i++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-0.72, 0, 0.1, 0, 0, -0.16, 0, 0, 0.2, 0.72, 0, 0.1, 0, 0.02, -0.42, 0, 0, 0.42], 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
      g.setIndex([0, 1, 2, 3, 2, 1, 4, 5, 1]);
      const b = new THREE.Mesh(g, white);
      b.frustumCulled = false;
      this.group.add(b);
      this.gulls.push({ m: b, a: i * 1.1, r: 15 + i * 5, h: 9 + ((i * 37) % 8), v: (i % 2 ? 1 : -1) * (0.1 + i * 0.01), p: i * 1.7 });
    }
  }
  /** `left`: seconds until the boats go; one engine after the other is started for it. */
  update(dt: number, t: number, left: number, cars: Car[], start: (c: Car) => void) {
    for (const g of this.gulls) {
      g.a += g.v * dt;
      g.m.position.set(this.mid.x + 16 + Math.cos(g.a) * g.r * 1.5, g.h + Math.sin(t * 0.4 + g.p) * 1.4, this.mid.z + 14 + Math.sin(g.a) * g.r);
      g.m.rotation.set(0, Math.atan2(-Math.sin(g.a) * 1.5, Math.cos(g.a)) + (g.v < 0 ? Math.PI : 0), 0.18 * Math.sign(g.v));
      // a few beats, then a glide
      const beat = Math.sin(t * 0.35 + g.p * 3) > -0.2 ? Math.sin(t * 9 + g.p) : 0.25;
      const p = g.m.geometry.attributes.position as THREE.BufferAttribute;
      p.setY(0, beat * 0.32);
      p.setY(3, beat * 0.32);
      p.needsUpdate = true;
    }
    const due = left > 5 ? 0 : Math.ceil((5 - left) * 1.1);
    const want = [6, 5, 7, 4, 8].slice(0, due);
    want.forEach((k) => {
      const c = cars[k];
      if (!c || this.started.has(k)) return;
      this.started.add(k);
      c.idle = true;
      start(c);
    });
  }
  /** The boats are away. */
  leave(cars: Car[]) {
    for (const k of this.started) if (cars[k]) cars[k].idle = false;
    this.dispose();
  }
  dispose() {
    this.group.removeFromParent();
    const mats = new Set<THREE.Material>();
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      if (Array.isArray(m.material)) m.material.forEach((mt) => mats.add(mt));
      else if (m.material) mats.add(m.material);
    });
    mats.forEach((mt) => mt.dispose());
  }
}
