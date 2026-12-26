import * as THREE from 'three';
import { coarse } from './lod';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALL_ITEMS, GUN_IDS, ITEMS, isAtt, isGun, isMelee, type ItemId, type Loot } from '../shared/items';
import { fixNormals, gunGeometry, patchGun } from './guns';
import { bagGeometry, helmetGeometry, vestGeometry } from './gear';
import { toolGeometry } from './tools';

type C3 = [number, number, number];
const hex = (h: number): C3 => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
function part(g: THREE.BufferGeometry, col: C3, rough: number, metal: number, m?: THREE.Matrix4) {
  const q = g.index ? g.toNonIndexed() : g;
  if (m) q.applyMatrix4(m);
  const n = q.attributes.position.count;
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', q.attributes.position);
  o.setAttribute('normal', q.attributes.normal);
  o.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => col[i % 3]), 3));
  o.setAttribute('aPbr', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => (i % 2 ? metal : rough)), 2));
  return o;
}
/** Worn gear keeps its own colours. */
function worn(g: THREE.BufferGeometry, rough: number, m: THREE.Matrix4) {
  const c = g.attributes.color.array.slice();
  const o = part(g, [1, 1, 1], rough, 0.02, m);
  const a = o.attributes.color.array;
  for (let i = 0; i < a.length; i++) a[i] *= c[i];
  return o;
}
const T = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r: number, r2: number, h: number, n = 16) => new THREE.CylinderGeometry(r, r2, h, n);

export function itemGeometry(i: ItemId): THREE.BufferGeometry {
  if (isGun(i)) {
    const g = gunGeometry(i).clone();
    // lying on its side
    g.applyMatrix4(T(0, 0.045, 0.1, 0, 0, Math.PI / 2));
    return g;
  }
  if (isMelee(i)) {
    const g = toolGeometry(i).clone();
    g.applyMatrix4(T(0, 0.02, 0, Math.PI / 2, 0, 0));
    return g;
  }
  const col = hex(ITEMS[i].color) as C3;
  const kind = Number(i.slice(-1));
  const dark: C3 = [0.03, 0.032, 0.035];
  const grey: C3 = [0.1, 0.104, 0.11]; // small parts have to stand out from the asphalt
  const P: THREE.BufferGeometry[] = [];
  if (/^a(\d|sn)/.test(i)) {
    P.push(part(box(0.2, 0.11, 0.13), col, 0.6, 0.2, T(0, 0.055, 0)), part(box(0.205, 0.02, 0.135), dark, 0.5, 0.4, T(0, 0.1, 0)));
    for (let k = 0; k < 4; k++) P.push(part(cyl(0.007, 0.009, 0.06, 8), [0.62, 0.4, 0.12], 0.25, 0.9, T(-0.05 + k * 0.03, 0.02, 0.1 + (k % 2) * 0.02, Math.PI / 2, 0, k * 0.4)));
  } else if (i === 'firstaid') P.push(
    // a green tin with a cream lid; no emblem of any organisation on it
    part(box(0.3, 0.13, 0.2), [0.03, 0.21, 0.16], 0.45, 0.1, T(0, 0.065, 0)), part(box(0.304, 0.05, 0.204), [0.62, 0.58, 0.46], 0.5, 0.05, T(0, 0.152, 0)), part(box(0.1, 0.026, 0.03), dark, 0.5, 0.3, T(0, 0.19, 0)), part(cyl(0.016, 0.016, 0.07, 10), [0.72, 0.7, 0.62], 0.4, 0, T(0, 0.179, 0.066, 0, 0, Math.PI / 2)), part(cyl(0.0165, 0.0165, 0.035, 10), [0.5, 0.2, 0.05], 0.4, 0, T(0.0176, 0.179, 0.066, 0, 0, Math.PI / 2)));
  else if (i === 'gauze') P.push(part(cyl(0.05, 0.05, 0.1), [0.75, 0.72, 0.64], 0.95, 0, T(0, 0.05, 0, 0, 0, Math.PI / 2)), part(cyl(0.012, 0.012, 0.104, 10), [0.3, 0.28, 0.24], 0.95, 0, T(0, 0.05, 0, 0, 0, Math.PI / 2)), part(box(0.1, 0.004, 0.13), [0.78, 0.75, 0.68], 0.95, 0, T(0, 0.004, 0.09)));
  else if (i === 'coconut') P.push(part(new THREE.SphereGeometry(0.088, 18, 12), [0.12, 0.26, 0.045], 0.6, 0, T(0, 0.085, 0)), part(cyl(0.05, 0.066, 0.034, 9), [0.66, 0.6, 0.44], 0.8, 0, T(0, 0.163, 0)), part(cyl(0.026, 0.026, 0.004, 12), [0.2, 0.16, 0.09], 0.4, 0, T(0, 0.181, 0)), part(cyl(0.004, 0.004, 0.13, 6), [0.62, 0.06, 0.05], 0.4, 0, T(0.012, 0.215, 0, 0.12, 0, -0.32)));
  else if (i === 'inhaler') P.push(part(cyl(0.013, 0.013, 0.07, 14), [0.62, 0.66, 0.6], 0.3, 0.1, T(0, 0.014, 0, Math.PI / 2)), part(cyl(0.0145, 0.0145, 0.032, 14), [0.05, 0.36, 0.22], 0.3, 0.1, T(0, 0.015, 0.046, Math.PI / 2)), part(cyl(0.0135, 0.0135, 0.02, 14), [0.5, 0.33, 0.04], 0.35, 0.1, T(0, 0.014, -0.01, Math.PI / 2)));
  else if (i === 'skewer') P.push(
    // sticky rice tied up in a small bag, three sticks of pork beside it
    part(new THREE.SphereGeometry(0.05, 12, 9), [0.72, 0.7, 0.62], 0.5, 0, T(-0.075, 0.042, 0, 0, 0, 0)), part(cyl(0.02, 0.008, 0.035, 8), [0.72, 0.7, 0.62], 0.4, 0, T(-0.075, 0.105, 0)), part(cyl(0.0095, 0.0095, 0.008, 8), [0.6, 0.05, 0.05], 0.6, 0, T(-0.075, 0.09, 0)),
    ...[0, 1, 2].flatMap((k) => [part(cyl(0.0026, 0.0026, 0.25, 5), [0.46, 0.34, 0.17], 0.8, 0, T(0.02 + k * 0.034, 0.014, 0.02, Math.PI / 2, 0, (k - 1) * 0.12)), ...[0, 1, 2, 3].map((n) => part(new THREE.SphereGeometry(0.0155, 7, 5), n % 2 ? [0.28, 0.1, 0.03] : [0.36, 0.14, 0.045], 0.45, 0, T(0.02 + k * 0.034 + (k - 1) * -(0.02 - n * 0.026) * 0.12, 0.016, -0.02 - n * 0.026)))]));
  else if (i === 'tape') P.push(part(new THREE.TorusGeometry(0.05, 0.019, 4, 26), [0.27, 0.285, 0.3], 0.5, 0.3, T(0, 0.02, 0, Math.PI / 2, 0, 0)), part(new THREE.TorusGeometry(0.034, 0.012, 4, 22), [0.3, 0.2, 0.1], 0.9, 0, T(0, 0.02, 0, Math.PI / 2)));
  else if (i.startsWith('vest')) P.push(worn(vestGeometry(kind), 0.88, T(0, 0.19, 0, -Math.PI / 2, 0, 0)));
  else if (i.startsWith('helmet')) P.push(worn(helmetGeometry(kind), 0.6, T(0, 0.085, 0)));
  else if (i.startsWith('bag')) P.push(worn(bagGeometry(kind), 0.9, kind === 3 ? T(0, 0.24, 0) : T(0, 0.11, 0, Math.PI / 2, 0, 0)));
  else if (i.startsWith('scope')) {
    const L = i === 'scope8' ? 0.3 : i === 'scope4' ? 0.2 : 0.09;
    P.push(part(cyl(0.028, 0.028, L), dark, 0.35, 0.6, T(0, 0.04, 0, Math.PI / 2)), part(cyl(0.038, 0.03, 0.05), dark, 0.35, 0.6, T(0, 0.04, L / 2, Math.PI / 2)), part(box(0.03, 0.03, 0.07), [0.08, 0.08, 0.09], 0.5, 0.5, T(0, 0.012, 0)));
  } else if (i === 'supp') P.push(part(cyl(0.026, 0.026, 0.24, 18), grey, 0.6, 0.35, T(0, 0.028, 0, Math.PI / 2)), ...[-0.1, -0.07, 0.1].map((z) => part(cyl(0.028, 0.028, 0.01, 18), [0.07, 0.07, 0.075], 0.45, 0.6, T(0, 0.028, z, Math.PI / 2))));
  else if (i === 'comp') P.push(part(cyl(0.026, 0.026, 0.11, 16), [0.09, 0.092, 0.095], 0.4, 0.8, T(0, 0.028, 0, Math.PI / 2)), ...[-0.03, 0, 0.03].map((z) => part(box(0.056, 0.02, 0.014), [0.005, 0.005, 0.005], 0.9, 0, T(0, 0.028, z))));
  else if (i === 'emag') P.push(part(box(0.034, 0.075, 0.15), grey, 0.6, 0.35, T(0, 0.038, -0.06)), part(box(0.034, 0.075, 0.13), grey, 0.6, 0.35, T(0, 0.042, 0.07, 0, 0.0, 0)), part(box(0.038, 0.082, 0.014), [0.06, 0.062, 0.065], 0.5, 0.4, T(0, 0.04, 0.135)), part(box(0.02, 0.05, 0.02), [0.62, 0.4, 0.12], 0.25, 0.9, T(0, 0.04, -0.14)));
  else if (i === 'grip') P.push(part(cyl(0.022, 0.026, 0.13, 14), grey, 0.85, 0.05, T(0, 0.028, 0.02, Math.PI / 2)), part(box(0.04, 0.07, 0.022), [0.07, 0.07, 0.075], 0.6, 0.3, T(0, 0.036, -0.055)));
  else if (i === 'fire') P.push(part(cyl(0.036, 0.038, 0.15, 16), [0.2, 0.09, 0.02], 0.12, 0.1, T(0, 0.075, 0)), part(cyl(0.014, 0.034, 0.045, 14), [0.2, 0.09, 0.02], 0.12, 0.1, T(0, 0.172, 0)), part(cyl(0.013, 0.013, 0.05, 12), [0.17, 0.08, 0.02], 0.15, 0.1, T(0, 0.215, 0)), part(cyl(0.0375, 0.0385, 0.06, 16), [0.62, 0.55, 0.38], 0.9, 0, T(0, 0.075, 0)), part(box(0.024, 0.05, 0.02), [0.6, 0.56, 0.48], 0.95, 0, T(0.004, 0.25, 0, 0.2, 0.3, 0.25)));
  else if (i === 'flash') P.push(...[0, 1, 2, 3, 4, 5, 6].map((k) => part(cyl(0.0125, 0.0125, 0.13, 9), k % 2 ? [0.5, 0.03, 0.025] : [0.42, 0.02, 0.02], 0.7, 0, T(k ? Math.cos(k * 1.047) * 0.026 : 0, 0.065, k ? Math.sin(k * 1.047) * 0.026 : 0))), part(cyl(0.0405, 0.0405, 0.022, 14), [0.6, 0.44, 0.08], 0.5, 0.2, T(0, 0.065, 0)), part(cyl(0.0022, 0.0022, 0.07, 5), [0.5, 0.48, 0.42], 0.9, 0, T(0.006, 0.162, 0, 0, 0, -0.2)));
  else if (i === 'frag') P.push(part(new THREE.SphereGeometry(0.045, 14, 10), [0.07, 0.1, 0.04], 0.6, 0.3, T(0, 0.045, 0)), part(cyl(0.014, 0.014, 0.04), [0.4, 0.4, 0.4], 0.3, 0.8, T(0, 0.1, 0)), part(box(0.012, 0.07, 0.02), [0.4, 0.4, 0.38], 0.3, 0.8, T(0.03, 0.08, 0, 0, 0, 0.3)));
  else P.push(part(cyl(0.032, 0.032, 0.13), [0.35, 0.38, 0.4], 0.5, 0.4, T(0, 0.065, 0)), part(cyl(0.033, 0.033, 0.02), [0.6, 0.6, 0.6], 0.5, 0.4, T(0, 0.09, 0)), part(cyl(0.012, 0.012, 0.03), dark, 0.4, 0.7, T(0, 0.145, 0)));
  const g = mergeGeometries(P, false)!;
  if (isAtt(i)) g.scale(1.35, 1.35, 1.35);
  fixNormals(g);
  g.computeBoundingSphere();
  return g;
}

/** Instanced ground loot around the camera. */
export class LootView {
  group = new THREE.Group();
  /** two entries per item: the full model near the camera, a coarse one further out */
  private meshes: THREE.InstancedMesh[] = [];
  private last = new THREE.Vector3(1e9, 0, 0);
  dirty = true;
  private timer = 0;
  /** Things lying under a roof do not see the sky: a dimmer, warmer tint. */
  private shade = new Map<number, boolean>();
  private out = new THREE.Color(1, 1, 1);
  private inside = new THREE.Color(0.62, 0.55, 0.46);
  constructor(adopt: (m: THREE.Material) => void, private roofed: (l: Loot) => boolean, private nearR = 13) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
    adopt(mat);
    patchGun(mat);
    for (const i of ALL_ITEMS) for (const far of [false, true]) {
      const g = itemGeometry(i);
      const m = new THREE.InstancedMesh(far ? coarse(g, 0.026) : isGun(i) ? coarse(g, 0.004) : g, mat, 48);
      m.count = 0;
      m.setColorAt(0, this.out); // the tint has to exist before the shader is compiled
      m.castShadow = !far;
      m.receiveShadow = true;
      m.frustumCulled = false;
      m.visible = false;
      this.meshes.push(m);
      this.group.add(m);
    }
  }
  private fly = new Map<number, { m: THREE.Mesh; t: number; dur: number; a: THREE.Vector3; b: THREE.Vector3; q0: THREE.Quaternion; q1: THREE.Quaternion; ax: THREE.Vector3; h: number }>();
  onLand: ((x: number, y: number, z: number, item: ItemId) => void) | null = null;
  /** Something leaves a hand: it tumbles to where it will lie, bounces once and settles. */
  toss(l: Loot) {
    if (!l.f || this.fly.size > 12) return;
    const k = ALL_ITEMS.indexOf(l.item) * 2;
    const m = new THREE.Mesh(this.meshes[k].geometry, this.meshes[k].material);
    m.castShadow = m.receiveShadow = true;
    this.group.add(m);
    const a = new THREE.Vector3(...l.f);
    const b = new THREE.Vector3(l.x, l.y + 0.01, l.z);
    const drop = Math.max(0.2, a.y - b.y);
    const heavy = isGun(l.item) || l.item.startsWith('vest') || l.item.startsWith('bag');
    this.fly.set(l.id, { m, t: 0, dur: 0.16 + Math.sqrt((2 * drop) / 9.8), a, b, q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(isGun(l.item) ? 1.2 : 0.4, l.id, 0.6)), q1: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (l.id * 2.399) % 6.283), ax: new THREE.Vector3(Math.sin(l.id * 3), 0.3, Math.cos(l.id * 5)).normalize(), h: heavy ? 0.08 : 0.16 });
    l.f = undefined;
    this.dirty = true;
  }
  animate(dt: number) {
    for (const [id, f] of this.fly) {
      const was = f.t;
      f.t += dt;
      const T = f.dur;
      const B = 0.2;
      const u = Math.min(1, f.t / T);
      const e = f.t > T ? Math.min(1, (f.t - T) / B) : 0;
      f.m.position.lerpVectors(f.a, f.b, u * 0.86 + e * 0.14);
      // thrown up a little, then falling freely; after the first knock a short hop
      f.m.position.y = u < 1 ? f.a.y + (f.b.y - f.a.y) * u * u + Math.sin(u * Math.PI) * 0.12 : f.b.y + Math.sin(e * Math.PI) * f.h * 0.6;
      if (u < 1) f.m.quaternion.setFromAxisAngle(f.ax, u * 4.4).multiply(f.q0);
      else f.m.quaternion.slerp(f.q1, 1 - Math.exp(-dt * 18));
      if (was < T && f.t >= T) this.onLand?.(f.b.x, f.b.y, f.b.z, ALL_ITEMS[this.meshes.findIndex((q) => q.geometry === f.m.geometry) >> 1]);
      if (e >= 1) {
        this.group.remove(f.m);
        this.fly.delete(id);
        this.dirty = true;
        this.timer = 0;
      }
    }
  }
  private feet = new Map<ItemId, [number, number]>();
  private live: Map<number, Loot> | null = null;
  /** Contact patches of the things on the floor near the camera. */
  lying(cam: THREE.Vector3, radius: number, to: { add(x: number, y: number, z: number, yaw: number, sx: number, sz: number, dark: number, box?: number): void }) {
    if (!this.live) return;
    for (const l of this.live.values()) {
      const dx = l.x - cam.x;
      const dz = l.z - cam.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > radius * radius || Math.abs(l.y - cam.y) > 5 || this.fly.has(l.id)) continue;
      let f = this.feet.get(l.item);
      if (!f) {
        const g = this.meshes[ALL_ITEMS.indexOf(l.item) * 2].geometry;
        g.computeBoundingBox();
        const b = g.boundingBox!;
        this.feet.set(l.item, (f = [Math.max(0.05, (b.max.x - b.min.x) / 2) + 0.05, Math.max(0.05, (b.max.z - b.min.z) / 2) + 0.05]));
      }
      to.add(l.x, l.y - 0.012, l.z, (l.id * 2.399) % 6.283, f[0], f[1], 0.6 * Math.min(1, (radius - Math.sqrt(d2)) / 5), 0.6);
    }
  }
  gone(id: number) {
    const f = this.fly.get(id);
    if (!f) return;
    this.group.remove(f.m);
    this.fly.delete(id);
  }
  update(cam: THREE.Vector3, loot: Map<number, Loot>, dt: number, radius: number) {
    this.timer -= dt;
    this.live = loot;
    if (!this.dirty && this.last.distanceToSquared(cam) < 9) return;
    if (this.timer > 0) return;
    this.timer = 0.12;
    this.dirty = false;
    this.last.copy(cam);
    const n = new Array(this.meshes.length).fill(0);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const p = new THREE.Vector3();
    const s = new THREE.Vector3(1, 1, 1);
    for (const l of loot.values()) {
      if (this.fly.has(l.id)) continue;
      const dx = l.x - cam.x;
      const dz = l.z - cam.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > radius * radius || Math.abs(l.y - cam.y) > 60) continue;
      const k = ALL_ITEMS.indexOf(l.item) * 2 + (d2 > this.nearR * this.nearR ? 1 : 0);
      if (n[k] >= 48) continue;
      q.setFromAxisAngle(up, (l.id * 2.399) % 6.283);
      m.compose(p.set(l.x, l.y + 0.01, l.z), q, s);
      let dim = this.shade.get(l.id);
      if (dim === undefined) this.shade.set(l.id, (dim = this.roofed(l)));
      this.meshes[k].setColorAt(n[k], dim ? this.inside : this.out);
      this.meshes[k].setMatrixAt(n[k]++, m);
    }
    this.meshes.forEach((x, k) => {
      x.count = n[k];
      x.visible = n[k] > 0;
      if (!n[k]) return;
      x.instanceMatrix.needsUpdate = true;
      if (x.instanceColor) x.instanceColor.needsUpdate = true;
    });
  }
  dispose() {
    this.meshes.forEach((m) => {
      m.geometry.dispose();
      m.dispose();
    });
    this.group.removeFromParent();
  }
}
