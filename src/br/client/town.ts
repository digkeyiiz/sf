import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { World } from '../shared/world';
import { roomFor } from '../shared/movement';
import { DEAD, STAGES, type ZomState } from '../shared/horde';
import { FX, type Fx } from './Fx';

type C3 = [number, number, number];
const tint = (g: THREE.BufferGeometry, c: C3) => {
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(c, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g.index ? g.toNonIndexed() : g;
};
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: C3, ry = 0, rz = 0) => tint(new THREE.BoxGeometry(w, h, d).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, ry, rz)).setPosition(x, y, z)), c);
const tube = (r0: number, r1: number, h: number, x: number, y: number, z: number, c: C3, n = 12, rx = 0, rz = 0) => tint(new THREE.CylinderGeometry(r0, r1, h, n).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y, z)), c);
const STEEL: C3 = [0.12, 0.13, 0.14];
const YELLOW: C3 = [0.52, 0.33, 0.045];
const BLACK: C3 = [0.018, 0.018, 0.02];

function generator() {
  const p = [box(1.5, 0.72, 0.8, 0, 0.62, 0, YELLOW), box(1.62, 0.08, 0.92, 0, 0.22, 0, BLACK), box(1.5, 0.06, 0.84, 0, 1.0, 0, STEEL), box(0.42, 0.44, 0.03, 0.42, 0.66, 0.405, BLACK), box(0.5, 0.34, 0.04, -0.36, 0.6, 0.405, STEEL)];
  for (let i = 0; i < 6; i++) p.push(box(0.5, 0.022, 0.05, -0.36, 0.48 + i * 0.05, 0.415, BLACK, 0, 0));
  p.push(tube(0.055, 0.055, 0.5, -0.55, 1.25, -0.2, STEEL), tube(0.075, 0.075, 0.12, -0.55, 1.5, -0.2, BLACK), tube(0.13, 0.13, 0.1, -0.62, 0.14, 0.42, BLACK, 14, Math.PI / 2), tube(0.13, 0.13, 0.1, 0.62, 0.14, 0.42, BLACK, 14, Math.PI / 2), tube(0.13, 0.13, 0.1, -0.62, 0.14, -0.42, BLACK, 14, Math.PI / 2), tube(0.13, 0.13, 0.1, 0.62, 0.14, -0.42, BLACK, 14, Math.PI / 2));
  for (const s of [-1, 1]) p.push(tube(0.022, 0.022, 0.9, 0.86 * s, 0.72, 0.36, STEEL), tube(0.022, 0.022, 0.9, 0.86 * s, 0.72, -0.36, STEEL), tube(0.022, 0.022, 0.72, 0.86 * s, 1.16, 0, STEEL, 8, Math.PI / 2));
  return mergeGeometries(p);
}
/** A picnic cooler full of medicine: teal with a white lid, a capsule painted on the front. No cross, that sign is protected. */
function medbox() {
  const W: C3 = [0.62, 0.63, 0.6];
  const T: C3 = [0.02, 0.24, 0.21];
  const O: C3 = [0.62, 0.2, 0.02];
  const p = [box(0.56, 0.28, 0.36, 0, 0.16, 0, T), box(0.6, 0.07, 0.4, 0, 0.335, 0, W), box(0.5, 0.02, 0.3, 0, 0.38, 0, W), box(0.57, 0.03, 0.37, 0, 0.06, 0, W)];
  for (const s of [-1, 1]) p.push(box(0.02, 0.16, 0.03, 0.31 * s, 0.4, 0, W, 0, 0.12 * s), box(0.03, 0.05, 0.1, 0.3 * s, 0.24, 0, W));
  p.push(box(0.58, 0.025, 0.035, 0, 0.485, 0, W));
  p.push(tube(0.05, 0.05, 0.012, -0.06, 0.18, 0.183, O, 16, Math.PI / 2), box(0.06, 0.1, 0.012, -0.03, 0.18, 0.183, O), box(0.06, 0.1, 0.012, 0.03, 0.18, 0.183, W), tube(0.05, 0.05, 0.012, 0.06, 0.18, 0.183, W, 16, Math.PI / 2));
  return mergeGeometries(p);
}
function radio() {
  const G: C3 = [0.1, 0.13, 0.075];
  const p = [box(1.1, 0.75, 0.6, 0, 0.4, 0, G), box(0.62, 0.4, 0.03, -0.12, 0.46, 0.31, BLACK), box(1.2, 0.05, 0.7, 0, 0.8, 0, STEEL), box(0.46, 0.34, 0.3, 0.2, 1.0, 0, [0.05, 0.06, 0.055]), tube(0.03, 0.05, 5.2, -0.38, 3.4, -0.1, STEEL, 8)];
  for (let i = 0; i < 4; i++) p.push(box(1.1 - i * 0.2, 0.025, 0.025, -0.38, 4.3 + i * 0.42, -0.1, STEEL, i * 0.8));
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    p.push(tube(0.008, 0.008, 4.6, -0.38 + Math.cos(a) * 0.85, 2.2, -0.1 + Math.sin(a) * 0.85, BLACK, 4, Math.sin(a) * 0.38, -Math.cos(a) * 0.38));
  }
  return mergeGeometries(p);
}
function pad() {
  const p = [tube(3.4, 3.4, 0.03, 0, 0.02, 0, [0.05, 0.05, 0.05], 40)];
  const W: C3 = [0.6, 0.6, 0.56];
  p.push(box(0.4, 0.034, 2.6, -0.9, 0.024, 0, W), box(0.4, 0.034, 2.6, 0.9, 0.024, 0, W), box(1.6, 0.034, 0.4, 0, 0.024, 0, W));
  for (let i = 0; i < 10; i++) p.push(tube(0.07, 0.09, 0.14, Math.cos(i * 0.628) * 3.2, 0.09, Math.sin(i * 0.628) * 3.2, STEEL, 8));
  return mergeGeometries(p);
}
/** A swollen thing grown out of the ground, taller than a man, with roots. */
function nest() {
  const p: THREE.BufferGeometry[] = [];
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const blob = (x: number, y: number, z: number, R: number, sy: number, c: C3) => {
    const raw = new THREE.IcosahedronGeometry(R, 5);
    raw.deleteAttribute('uv');
    raw.deleteAttribute('normal');
    const g = mergeVertices(raw, 1e-4);
    const a = g.attributes.position as THREE.BufferAttribute;
    const f = r() * 9;
    for (let i = 0; i < a.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(a, i);
      const q = v.clone().divideScalar(R);
      // folds run up the body, with finer wrinkles across them
      const fold = Math.abs(Math.sin(Math.atan2(q.z, q.x) * 4 + q.y * 2.3 + f + Math.sin(q.y * 5 + f) * 0.7));
      const n = 1 + 0.11 * Math.sin(q.x * 3.4 + f) * Math.sin(q.y * 3.1 + f * 2) + 0.15 * Math.pow(fold, 0.55) - 0.1 + 0.02 * Math.sin(q.y * 26 + fold * 6 + q.x * 9);
      a.setXYZ(i, v.x * n + x, v.y * n * sy + y, v.z * n + z);
    }
    g.computeVertexNormals();
    const t = tint(g, c);
    // darker in the folds, paler on the ridges
    const col = t.attributes.color as THREE.BufferAttribute;
    const at = t.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < col.count; i++) {
      const d = Math.hypot(at.getX(i) - x, (at.getY(i) - y) / sy, at.getZ(i) - z) / R;
      const k = 0.32 + 1.5 * Math.max(0, Math.min(1, (d - 0.85) / 0.4));
      col.setXYZ(i, c[0] * k, c[1] * k, c[2] * k);
    }
    p.push(t);
  };
  const F: C3 = [0.14, 0.03, 0.032];
  const D: C3 = [0.055, 0.02, 0.028];
  blob(0, 1.35, 0, 0.62, 1.95, F);
  blob(0.2, 0.55, 0.25, 0.55, 1, D);
  blob(-0.34, 0.5, 0.1, 0.5, 1.1, F);
  blob(0.05, 0.45, -0.38, 0.55, 0.9, D);
  blob(0.42, 1.5, 0.05, 0.28, 1.1, [0.24, 0.1, 0.03]);
  blob(-0.32, 1.95, 0.2, 0.24, 1.1, [0.24, 0.1, 0.03]);
  blob(0.1, 1.2, 0.5, 0.26, 1, [0.26, 0.11, 0.03]);
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571 + r() * 0.3;
    const L = 1 + r() * 0.9;
    const g = new THREE.ConeGeometry(0.16, L * 1.5, 7, 5).rotateZ(-Math.PI / 2).translate(L * 0.85, 0, 0);
    const q = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < q.count; k++) q.setY(k, q.getY(k) * 0.7 + 0.07 + 0.16 * Math.exp(-q.getX(k) * 1.6) + Math.sin(q.getX(k) * 5 + i) * 0.03);
    g.rotateY(a);
    g.deleteAttribute('uv');
    p.push(tint(g, i % 2 ? D : F));
  }
  return mergeGeometries(p);
}
function rubble() {
  const p: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) p.push(box(0.5 + (i % 3) * 0.3, 0.08 + (i % 2) * 0.05, 0.12, Math.cos(i * 2.4) * 0.3, 0.09 + i * 0.035, Math.sin(i * 2.4) * 0.3, [0.02, 0.016, 0.013], i * 1.3, (i % 3) * 0.24 - 0.2));
  p.push(tube(0.3, 0.3, 0.55, 0.5, 0.22, -0.3, [0.05, 0.03, 0.02], 12, 0.2, 1.4));
  return mergeGeometries(p);
}
function lamp() {
  return mergeGeometries([tube(0.06, 0.1, 5.4, 0, 2.7, 0, STEEL, 8), box(1.5, 0.06, 0.06, 0.7, 5.35, 0, STEEL), box(0.6, 0.1, 0.2, 1.3, 5.33, 0, BLACK), tube(0.17, 0.2, 0.3, 0, 0.15, 0, BLACK, 8)]);
}

const glowMat = (c: number, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, blending: op < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: op >= 1, fog: false });
const beamMat = (c: THREE.Color, k: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { c: { value: c }, k: { value: k } },
  vertexShader: 'varying float h; varying vec3 vN, vP; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying float h; varying vec3 vN, vP; uniform vec3 c; uniform float k; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vP))), 1.6); gl_FragColor = vec4(c * k * e * pow(1.0 - h, 1.6), 1.0); }',
});

// falls off slower than a bare bulb would, so what stands close is not burnt white
const TORCH = 30;
const GOAL_SHAPE = { fix: generator, fetch: medbox, hold: radio, leave: pad } as const;
interface Prop { g: THREE.Group; m: THREE.Mesh; beam: THREE.Mesh; lamp: THREE.Mesh; st: number }

/** Everything the overrun town has that the island does not: goals, nests, fires, street lamps, a torch on the shoulder. */
export class TownView {
  group = new THREE.Group();
  torch: THREE.SpotLight;
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.15 });
  private flesh = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0, emissive: 0x1c0402, emissiveIntensity: 1 });
  private geo = new Map<string, THREE.BufferGeometry>();
  private props: Prop[] = [];
  private key = '';
  private nests = new Map<number, THREE.Mesh>();
  private fires: Array<{ x: number; y: number; z: number; n: number }> = [];
  private lamps: Array<{ x: number; y: number; z: number; bulb: THREE.Mesh; cone: THREE.Mesh; pool: THREE.Mesh; on: number }> = [];
  private near: THREE.PointLight | null = null;
  private power = false;
  private powerAt = 0;
  private iris = 1;
  private green = new THREE.Color(0.25, 1, 0.35);
  private amber = new THREE.Color(1, 0.62, 0.16);
  constructor(adopt: (m: THREE.Material) => void, private cam: THREE.Camera, private w: World, high: boolean) {
    adopt(this.mat);
    adopt(this.flesh);
    this.torch = new THREE.SpotLight(0xfff0dc, TORCH, 52, 0.44, 0.62, 0.8);
    this.group.add(this.torch, this.torch.target);
    if (high) {
      this.near = new THREE.PointLight(0xff8a3a, 0, 20, 1.7);
      this.group.add(this.near);
    }
    this.lightFires();
    this.plantLamps();
  }
  private shape(k: string, f: () => THREE.BufferGeometry) {
    let g = this.geo.get(k);
    if (!g) this.geo.set(k, (g = f()));
    return g;
  }
  private free(x: number, z: number, r: number) {
    const y = this.w.heightAt(x, z);
    return y > 1 && Math.abs(this.w.groundAt(x, z, y + 3, r) - y) < 0.12 && roomFor(this.w, x, y + 0.05, z, 3, r);
  }
  private lightFires() {
    const g = this.shape('rubble', rubble);
    for (let i = 0; i < 40 && this.fires.length < 7; i++) {
      const a = i * 2.4;
      const r = 8 + i * 1.15;
      const x = DEAD.x + Math.cos(a) * r;
      const z = DEAD.z + Math.sin(a) * r;
      if (!this.free(x, z, 0.9) || this.fires.some((f) => Math.hypot(f.x - x, f.z - z) < 15)) continue;
      const y = this.w.heightAt(x, z);
      const m = new THREE.Mesh(g, this.mat);
      m.position.set(x, y, z);
      m.rotation.y = a;
      m.castShadow = m.receiveShadow = true;
      this.group.add(m);
      this.fires.push({ x, y, z, n: 0 });
    }
  }
  private plantLamps() {
    const g = this.shape('lamp', lamp);
    const bulb = new THREE.BoxGeometry(0.46, 0.05, 0.14);
    const cone = new THREE.CylinderGeometry(0.16, 2.6, 5.2, 24, 1, true);
    // bright under the shade, gone before it reaches the ground
    const cu = cone.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < cu.count; i++) cu.setY(i, 1 - cu.getY(i));
    const pool = new THREE.CircleGeometry(3.6, 28).rotateX(-Math.PI / 2);
    const poolMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 u; void main(){ float r = 1.0 - min(1.0, length(u)); gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * r * r * 0.16, 1.0); }',
    });
    for (const rd of this.w.roads) for (let i = 0; i < rd.pts.length / 2 - 1 && this.lamps.length < 16; i++) {
      const x0 = rd.pts[i * 2];
      const z0 = rd.pts[i * 2 + 1];
      const dx = rd.pts[i * 2 + 2] - x0;
      const dz = rd.pts[i * 2 + 3] - z0;
      const l = Math.hypot(dx, dz) || 1;
      for (const s of [1, -1]) for (const off of [5.4, 6.6]) {
        const x = x0 - (dz / l) * off * s;
        const z = z0 + (dx / l) * off * s;
        if (Math.hypot(x - DEAD.x, z - DEAD.z) > DEAD.r - 4 || this.lamps.some((q) => Math.hypot(q.x - x, q.z - z) < 17) || this.w.maskAt(x, z, 0) > 0.4 || !this.free(x, z, 0.5)) continue;
        const y = this.w.heightAt(x, z);
        const m = new THREE.Mesh(g, this.mat);
        m.position.set(x, y, z);
        m.rotation.y = Math.atan2(-(z0 - z), x0 - x);
        m.castShadow = true;
        const b = new THREE.Mesh(bulb, glowMat(0x0a0a0a));
        b.position.set(1.3, 5.26, 0);
        const c = new THREE.Mesh(cone, beamMat(new THREE.Color(1, 0.74, 0.42), 0));
        c.position.set(1.3, 2.62, 0);
        const p = new THREE.Mesh(pool, poolMat);
        p.position.set(1.3, 0.06, 0);
        p.visible = c.visible = false;
        m.add(b, c, p);
        this.group.add(m);
        this.lamps.push({ x: x + Math.cos(-m.rotation.y) * 1.3, y: y + 5.1, z: z + Math.sin(-m.rotation.y) * 1.3, bulb: b, cone: c, pool: p, on: 0 });
      }
    }
  }
  /** Bodies of the nests, by player index. */
  nest(idx: number, x: number, y: number, z: number, up: boolean, dt: number) {
    let m = this.nests.get(idx);
    if (!m) {
      m = new THREE.Mesh(this.shape('nest', nest), this.flesh);
      m.castShadow = m.receiveShadow = true;
      m.rotation.y = idx * 1.7;
      this.group.add(m);
      this.nests.set(idx, m);
      m.scale.setScalar(0.01);
    }
    m.visible = up || m.scale.y > 0.08;
    const s = Math.sin(performance.now() * 0.0032 + idx) * 0.03;
    const g = up ? 1 : 0;
    const k = Math.min(1, dt * (up ? 3 : 7));
    m.position.set(x, y, z);
    m.scale.set(m.scale.x + (g * (1 + s) + (up ? 0 : 0.6) - m.scale.x) * k, m.scale.y + (g * (1 - s * 0.7) - m.scale.y) * k, m.scale.z + (g * (1 + s) + (up ? 0 : 0.6) - m.scale.z) * k);
  }

  /** The lamp sits on the player's own shoulder, not on the camera behind it. */
  light(x: number, y: number, z: number, on: boolean) {
    const d = this.cam.getWorldDirection(new THREE.Vector3());
    const c = this.cam.getWorldPosition(new THREE.Vector3());
    this.torch.position.set(x, y, z).addScaledVector(d, 0.5);
    this.torch.target.position.copy(c).addScaledVector(d, 26);
    // the eye closes down when the beam fills a near wall
    const h = on ? this.w.raycast(x, y, z, d.x, d.y, d.z, 9) : null;
    const want = 0.3 + 0.7 * Math.min(1, (h ? h.t : 9) / 9);
    this.iris += (want - this.iris) * 0.12;
    this.torch.intensity = on ? TORCH * this.iris : 0;
  }
  update(dt: number, t: number, zm: ZomState | null, fx: Fx, sound: (k: 'fire' | 'lamp', x: number, y: number, z: number) => void) {
    const c = this.cam.getWorldPosition(new THREE.Vector3());
    // goals
    const goal = zm && !zm.rest ? STAGES[zm.s].goal : null;
    const key = goal && goal in GOAL_SHAPE ? `${zm!.s}:${zm!.pts.length}` : '';
    if (key !== this.key) {
      this.key = key;
      for (const p of this.props) this.group.remove(p.g);
      this.props = [];
      if (key) for (let i = 0; i < zm!.pts.length; i += 5) {
        const g = new THREE.Group();
        const m = new THREE.Mesh(this.shape(goal!, GOAL_SHAPE[goal as keyof typeof GOAL_SHAPE]), this.mat);
        m.castShadow = m.receiveShadow = true;
        m.rotation.y = i * 1.3;
        const H = goal === 'fetch' ? 3 : 26;
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(goal === 'fetch' ? 0.28 : 0.5, goal === 'fetch' ? 0.28 : 0.5, H, 20, 1, true).translate(0, H / 2, 0), beamMat(this.amber.clone(), 0.5));
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat(0xffffff));
        lamp.position.set(goal === 'fix' ? 0.42 : 0, goal === 'fix' ? 1.06 : goal === 'hold' ? 5.98 : 0.42, goal === 'fix' ? 0.3 : 0);
        m.add(lamp);
        g.add(m, beam);
        g.position.set(zm!.pts[i], zm!.pts[i + 1], zm!.pts[i + 2]);
        this.group.add(g);
        this.props.push({ g, m, beam, lamp, st: -1 });
      }
    }
    this.props.forEach((p, i) => {
      const st = zm!.pts[i * 5 + 3];
      const u = (p.beam.material as THREE.ShaderMaterial).uniforms;
      const far = Math.max(0, Math.min(1, (Math.hypot(p.g.position.x - c.x, p.g.position.z - c.z) - 5) / 26));
      u.k.value = st === 2 ? 0 : (0.42 + 0.16 * Math.sin(t * 3 + i)) * (goal === 'fetch' ? 0.1 + 0.6 * far : 0.1 + 0.9 * far);
      p.beam.visible = st !== 2;
      (u.c.value as THREE.Color).copy(st === 1 ? this.green : this.amber);
      const on = st === 2 ? 1 : st === 1 ? Math.sin(t * 14) * 0.5 + 0.5 : 0.25 + 0.25 * Math.sin(t * 2.4);
      (p.lamp.material as THREE.MeshBasicMaterial).color.setRGB(st ? 0.2 * on : 4 * on, st ? 5 * on : 0.6 * on, 0.1);
      if (goal === 'fetch') p.g.visible = st !== 2;
      if (goal === 'fix' && st === 1 && Math.random() < dt * 14) fx.emit({ x: p.g.position.x + (Math.random() - 0.5) * 0.8, y: p.g.position.y + 0.95, z: p.g.position.z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 3, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 3, max: 0.35, s0: 0.03, s1: 0.01, r: 8, g: 6, b: 3, a: 1, add: 1, kind: FX.spark, grav: 9 });
      if (goal === 'leave' && Math.random() < dt * 9) fx.emit({ x: p.g.position.x + 3.1, y: p.g.position.y + 0.2, z: p.g.position.z, vx: 0.5, vy: 1.8, vz: 0.2, max: 4.5, s0: 0.3, s1: 3.2, r: 0.35, g: 1.3, b: 0.4, a: 0.4, add: 0.1, drag: 0.5, spin: 0.3, grav: -0.1 });
      p.st = st;
    });
    // fires: only the ones near enough to matter
    let best = 1e9;
    let at: { x: number; y: number; z: number } | null = null;
    let warm = true;
    for (const f of this.fires) {
      const d = Math.hypot(f.x - c.x, f.z - c.z);
      if (d < best) {
        best = d;
        at = { x: f.x, y: f.y + 1.1, z: f.z };
      }
      if (d > 85) continue;
      f.n += dt * (d < 35 ? 17 : 7);
      while (f.n > 1) {
        f.n--;
        const a = Math.random() * 6.28;
        const r = Math.random() * 0.45;
        fx.emit({ x: f.x + Math.cos(a) * r, y: f.y + 0.3, z: f.z + Math.sin(a) * r, vx: 0.25, vy: 1.4 + Math.random() * 1.2, vz: 0.12, max: 0.5 + Math.random() * 0.45, s0: 0.55, s1: 0.2 + Math.random() * 0.5, r: 1.5, g: 1, b: 0.8, a: 0.85, add: 0.85, kind: FX.fire, drag: 0.4 });
        if (Math.random() < 0.16) fx.emit({ x: f.x, y: f.y + 1.3, z: f.z, vx: 0.6, vy: 1.6, vz: 0.3, max: 3.5, s0: 0.4, s1: 2.4, r: 0.05, g: 0.05, b: 0.055, a: 0.4, drag: 0.4, spin: 0.4, grav: -0.2 });
        if (Math.random() < 0.12) fx.emit({ x: f.x, y: f.y + 0.6, z: f.z, vx: Math.random() - 0.3, vy: 2 + Math.random() * 2, vz: Math.random() - 0.4, max: 1.6, s0: 0.02, s1: 0.01, r: 7, g: 3, b: 0.8, a: 1, add: 1, kind: FX.spark, drag: 0.6, grav: -0.5 });
      }
      if (d < 24 && Math.random() < dt * 1.25) sound('fire', f.x, f.y + 0.5, f.z);
    }
    // the town gets its light back with the generators
    const power = !!zm && zm.s > 1;
    if (power !== this.power) {
      this.power = power;
      this.powerAt = t;
    }
    for (let i = 0; i < this.lamps.length; i++) {
      const L = this.lamps[i];
      const on = this.power && t - this.powerAt > i * 0.16;
      // old tubes: a few of them never stop flickering
      const k = on ? (i % 5 === 2 ? (Math.sin(t * 23 + i) * Math.sin(t * 3.1 + i) > -0.35 ? 1 : 0.12) : Math.min(1, (t - this.powerAt - i * 0.16) * 6)) : 0;
      if (Math.abs(k - L.on) > 0.01) {
        L.on = k;
        (L.bulb.material as THREE.MeshBasicMaterial).color.setRGB(0.02 + 7 * k, 0.02 + 4.8 * k, 0.02 + 2.6 * k);
        (L.cone.material as THREE.ShaderMaterial).uniforms.k.value = 0.16 * k;
        L.cone.visible = L.pool.visible = k > 0.05;
      }
      if (k > 0.5) {
        const d = Math.hypot(L.x - c.x, L.z - c.z);
        if (d < best) {
          best = d;
          at = L;
          warm = false;
        }
      }
    }
    if (this.near && at) {
      const P = this.near.position;
      if (Math.hypot(P.x - at.x, P.z - at.z) > 0.5) {
        this.near.intensity *= Math.exp(-9 * dt);
        if (this.near.intensity < 0.5) P.set(at.x, at.y, at.z);
      } else {
        const want = warm ? 26 + 9 * Math.sin(t * 11) * Math.sin(t * 7.3) : 42;
        this.near.color.setHex(warm ? 0xff8038 : 0xffc27a);
        this.near.intensity += (want - this.near.intensity) * Math.min(1, dt * 6);
      }
    }
    this.flesh.emissiveIntensity = 1.3 + 0.9 * Math.sin(t * 2.6);
  }
  dispose() {
    this.group.removeFromParent();
    for (const g of this.geo.values()) g.dispose();
    this.mat.dispose();
    this.flesh.dispose();
  }
}
