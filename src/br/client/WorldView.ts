import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WallPrints } from './prints';
import { Signs } from './signs';
import { buildKarsts, karstMaterial, type KarstChunk } from './karst';
import { Rain, WEATHERS, type Weather } from './weather';
import { CSM } from 'three/addons/csm/CSM.js';
import { GN, HALF, type World } from '../shared/world';
import { buildStructChunks, CHUNK, type QuadBuffer } from '../shared/structMesh';
import type { BrAssets } from './assets';
import type { BrQuality } from './quality';
import { grassMaterial, impostorMaterial, makeNoiseTexture, roadMaterial, rockMaterial, skyMaterial, structMaterial, terrainMaterial, trackMaterial, vegMaterial, waterMaterial, type BrUniforms } from './materials';

const SUN_EL = 0.46;
const SUN_AZ = 2.35;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const M4 = new THREE.Matrix4();
const B3 = new THREE.Box3();

/** Collects plain coloured rods into one geometry. */
class Batch {
  private g: THREE.BufferGeometry[] = [];
  rod(a: number[], b: number[], r: number, hex: number, seg: number) {
    const A = new THREE.Vector3(a[0], a[1], a[2]);
    const d = new THREE.Vector3(b[0], b[1], b[2]).sub(A);
    const L = d.length();
    const g = new THREE.CylinderGeometry(r, r, L, seg, 1, r < 0.05).toNonIndexed();
    g.applyMatrix4(new THREE.Matrix4().compose(A.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    g.deleteAttribute('uv');
    const c = new THREE.Color(hex);
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(0).map((_, i) => (i % 3 === 0 ? c.r : i % 3 === 1 ? c.g : c.b)), 3));
    this.g.push(g);
  }
  build() {
    return mergeGeometries(this.g)!;
  }
}

/** Static per-World height normals and building footprint mask, shared between menu Stage and matches. */
const worldMasks = new WeakMap<World, { nd: Uint16Array; bd: Uint8Array }>();

/** Everything static in the world: terrain, buildings, vegetation, sea, sky and sun. */
export class WorldView {
  group = new THREE.Group();
  csm: CSM;
  U: BrUniforms;
  /** 0 = full quality; the frame governor raises it when resolution scaling is not enough. */
  relief = 0;
  /** shadows at half the rate, for slow processors */
  lazy = false;
  private signs: Signs;
  private prints: WallPrints;
  env: THREE.Texture;
  sunDir = new THREE.Vector3(Math.cos(SUN_EL) * Math.sin(SUN_AZ), Math.sin(SUN_EL), -Math.cos(SUN_EL) * Math.cos(SUN_AZ)).normalize();
  sunColor = new THREE.Color(1.0, 0.87, 0.70);
  haze = new THREE.Color(0.52, 0.62, 0.74);
  private terrain = new THREE.Group();
  /** patches of the ground grid with their boxes, so only what the camera faces is drawn */
  private patches: Array<{ m: THREE.Mesh; box: THREE.Box3 }> = [];
  private view = new THREE.Frustum();
  private chunks: Array<{ x: number; z: number; r: number; y: number; main: THREE.Mesh | null; detail: THREE.Mesh | null }> = [];
  private lod: Array<[THREE.InstancedMesh, THREE.InstancedMesh]> = [];
  private shade: THREE.InstancedMesh[] = [];
  private imp!: THREE.Mesh;
  private impPos!: THREE.InstancedBufferAttribute;
  private impDat!: THREE.InstancedBufferAttribute;
  private rockMeshes: THREE.InstancedMesh[] = [];
  private grass: THREE.Mesh[] = [];
  private water: THREE.Mesh;
  private sky: THREE.Mesh;
  private frame = 0;
  private lastLod = new THREE.Vector3(1e9, 0, 0);
  private lastDir = new THREE.Vector3();
  private c0 = new Int32Array(0);
  private c1 = new Int32Array(0);
  stats = { l0: 0, l1: 0, imp: 0 };

  constructor(private world: World, private A: BrAssets, readonly Q: BrQuality, private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.PerspectiveCamera) {
    const H = new THREE.DataTexture(world.height, GN, GN, THREE.RedFormat, THREE.FloatType);
    H.internalFormat = 'R32F';
    H.minFilter = H.magFilter = THREE.NearestFilter;
    H.needsUpdate = true;
    let cached = worldMasks.get(world);
    if (!cached) {
      const nd = new Uint16Array(GN * GN * 2);
      const h = world.height;
      for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
        const dx = (h[j * GN + Math.min(GN - 1, i + 1)] - h[j * GN + Math.max(0, i - 1)]) / 4;
        const dz = (h[Math.min(GN - 1, j + 1) * GN + i] - h[Math.max(0, j - 1) * GN + i]) / 4;
        const l = 1 / Math.sqrt(dx * dx + dz * dz + 1);
        nd[(j * GN + i) * 2] = THREE.DataUtils.toHalfFloat(-dx * l);
        nd[(j * GN + i) * 2 + 1] = THREE.DataUtils.toHalfFloat(-dz * l);
      }
      // building footprints at 1 m resolution keep grass out of the houses
      const BS = 2048;
      const bd = new Uint8Array(BS * BS);
      for (const b of world.buildings) {
        if (b.type === 'prop' && b.hw * b.hd < 0.5) continue;
        const pad = b.type === 'prop' ? 0.1 : 0.6;
        for (let z = Math.floor(b.z - b.hd - pad + HALF); z <= Math.ceil(b.z + b.hd + pad + HALF); z++) for (let x = Math.floor(b.x - b.hw - pad + HALF); x <= Math.ceil(b.x + b.hw + pad + HALF); x++) if (x >= 0 && z >= 0 && x < BS && z < BS) bd[z * BS + x] = 255;
      }
      cached = { nd, bd };
      worldMasks.set(world, cached);
    }
    const NT = new THREE.DataTexture(cached.nd, GN, GN, THREE.RGFormat, THREE.HalfFloatType);
    NT.minFilter = NT.magFilter = THREE.LinearFilter;
    NT.needsUpdate = true;
    const MK = new THREE.DataTexture(world.mask, GN, GN, THREE.RGBAFormat);
    MK.minFilter = MK.magFilter = THREE.LinearFilter;
    MK.needsUpdate = true;
    const BS = 2048;
    const BT = new THREE.DataTexture(cached.bd, BS, BS, THREE.RedFormat);
    BT.minFilter = BT.magFilter = THREE.LinearFilter;
    BT.needsUpdate = true;
    this.U = {
      uBlock: { value: BT }, uHeight: { value: H }, uNrm: { value: NT }, uMask: { value: MK }, uNoise: { value: makeNoiseTexture() },
      uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(0.8, 0.45, 1) },
      uSky: { value: A.sky }, uSunDir: { value: this.sunDir }, uSunCol: { value: this.sunColor.clone().multiplyScalar(3) }, uSkyYaw: { value: 0.638 * Math.PI * 2 - SUN_AZ },
      uHaze: { value: this.haze }, uNearR: { value: Q.grassRadius }, uPush: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0.001, 0)) }, uZoneDummy: { value: 0 },
      uSkyTint: { value: new THREE.Vector3(1, 1, 1) }, uOver: { value: 0 }, uWet: { value: 0 }, uDim: { value: 1 },
    };
    this.env = this.bakeSky();
    scene.environment = this.env;
    scene.environmentIntensity = 0.74;

    this.csm = new CSM({ maxFar: Q.shadowFar, cascades: Q.cascades, mode: 'practical', parent: scene, shadowMapSize: Q.shadowMap, lightDirection: this.sunDir.clone().negate(), camera, lightIntensity: 6.0, lightNear: 1, lightFar: 900, lightMargin: 180, shadowBias: -0.00012 } as ConstructorParameters<typeof CSM>[0]);
    this.csm.fade = true;
    for (const l of this.csm.lights) {
      l.color.copy(this.sunColor);
      l.shadow.normalBias = 0.05;
    }

    const tm = terrainMaterial(A, this.U, this.csm, Q.tier === 'low' || Q.tier === 'medium');
    for (const g of this.terrainGeometry()) {
      const m = new THREE.Mesh(g, tm);
      m.frustumCulled = false; // heights live in the shader: tested by hand below
      m.receiveShadow = true;
      m.renderOrder = 4; // after houses, trees and grass, so hidden ground is never shaded
      this.terrain.add(m);
      this.patches.push({ m, box: g.boundingBox! });
    }
    this.group.add(this.terrain);
    this.buildRoads();
    this.buildRoads(false);
    this.buildWires();
    this.signs = new Signs(world, (m) => this.adopt(m));
    this.prints = new WallPrints(world, this.csm, Q.texSize > 512 ? 512 : 320);
    this.group.add(this.signs.mesh, this.prints.mesh);
    this.buildStructures();
    this.buildTrees();
    this.buildRocks();
    this.karsts = buildKarsts(world, karstMaterial(A, this.U, this.csm));
    for (const k of this.karsts) this.group.add(k.mesh);
    this.buildShoots();
    if (Q.grassNear) this.buildGrass();
    const wg = new THREE.CircleGeometry(22000, 128);
    wg.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(wg, waterMaterial(A, this.U));
    this.water.frustumCulled = false;
    this.water.renderOrder = 2;
    this.group.add(this.water);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMaterial(this.U));
    this.sky.frustumCulled = false;
    this.sky.renderOrder = 9; // last of the solid things: only the pixels nothing else covered
    this.group.add(this.sky);
    this.rain = new Rain(this.U, Q.tier === 'low' ? 500 : Q.tier === 'medium' ? 1100 : 2000);
    this.group.add(this.rain.mesh, this.rain.bolt);
    scene.add(this.group);
  }

  /** Image based light from the actual sky. */
  private bakeSky(): THREE.Texture {
    const envScene = new THREE.Scene();
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), skyMaterial(this.U, true));
    envScene.add(m);
    const pm = new THREE.PMREMGenerator(this.renderer);
    const tm = this.renderer.toneMapping;
    this.renderer.toneMapping = THREE.NoToneMapping;
    const t = pm.fromScene(envScene, 0, 0.1, 100).texture;
    this.renderer.toneMapping = tm;
    pm.dispose();
    m.geometry.dispose();
    (m.material as THREE.Material).dispose();
    return t;
  }

  private karsts: KarstChunk[] = [];
  weather: Weather = WEATHERS.clear;
  rain: Rain;
  private hazeClear = this.haze.clone();
  /** what the haze turns into towards the sun or the moon */
  readonly glow = new THREE.Color(0.72, 0.6, 0.46);
  setWeather(w: Weather) {
    this.weather = w;
    this.sunColor.set(w.id === 'clear' ? 0xffffff : w.sun);
    if (w.id === 'clear') this.sunColor.setRGB(1.0, 0.87, 0.7);
    if (w.haze) this.haze.set(w.haze);
    else this.haze.copy(this.hazeClear);
    (this.U.uSkyTint.value as THREE.Vector3).set(...w.tint);
    this.U.uOver.value = w.over;
    this.U.uWet.value = w.wet;
    this.U.uDim.value = w.dim ?? 1;
    (this.U.uWind.value as THREE.Vector3).z = w.id === 'rain' ? 1.55 : w.id === 'mist' ? 0.85 : 1.0;
    if (w.dim) this.glow.setRGB(0.045, 0.062, 0.092);
    else this.glow.setRGB(0.72, 0.6, 0.46);
    (this.U.uSunCol.value as THREE.Color).copy(this.sunColor).multiplyScalar(3 * (1 - w.over * 0.93) * (w.dim ? 0.16 : 1));
    for (const l of this.csm.lights) {
      l.color.copy(this.sunColor);
      l.intensity = w.power;
    }
    const old = this.env;
    this.env = this.bakeSky();
    this.scene.environment = this.env;
    this.scene.environmentIntensity = w.env;
    old.dispose();
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.haze).multiplyScalar(0.92);
      this.scene.fog.density = w.density * 2.5;
    }
  }
  /** What the eye settles at in this spot: 1 in the open, more in the shade of a wood or a room. */
  eye(x: number, z: number, roofed: boolean) {
    if (this.weather.dim) return 1;
    const m = Math.max(0, Math.min(1, (this.world.maskAt(x, z, 1) - 0.34) / 0.34));
    return 1 + Math.max(0.5 * m * m * (3 - 2 * m), roofed ? 0.26 : 0);
  }
  /** Local bad weather, laid over the day's own while the camera stands in it. True when something changed. */
  private wild = 0;
  storm(k: number): boolean {
    k = k < 0.01 ? 0 : k;
    if (Math.abs(k - this.wild) < 0.008 && !(k === 0 && this.wild > 0)) return false;
    this.wild = k;
    const w = this.weather;
    const over = w.over + (Math.max(w.over, 0.96) - w.over) * k;
    const baseWind = w.id === 'rain' ? 1.55 : w.id === 'mist' ? 0.85 : 1.0;
    this.U.uOver.value = over;
    this.U.uWet.value = w.wet + (1 - w.wet) * k;
    (this.U.uWind.value as THREE.Vector3).z = baseWind + (2.55 - baseWind) * k;
    (this.U.uSunCol.value as THREE.Color).copy(this.sunColor).multiplyScalar(3 * (1 - over * 0.93));
    for (const l of this.csm.lights) l.intensity = w.power * (1 - 0.82 * k);
    this.scene.environmentIntensity = w.env * (1 - 0.22 * k);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.haze).multiplyScalar(0.92 - 0.42 * k);
      this.scene.fog.density = (w.density + (0.006 - w.density) * k) * 2.5;
    }
    return true;
  }
  /** Lightning: a short lift of cool sky light and wet specular glint across sea and ground. */
  flash(k: number) {
    const o = this.weather.over + (Math.max(this.weather.over, 0.96) - this.weather.over) * this.wild;
    this.scene.environmentIntensity = this.weather.env * (1 - 0.22 * this.wild) * (1 + k * 3.4);
    this.U.uOver.value = o * (1 - k * 0.35);
    const basePow = this.weather.power * (1 - 0.82 * this.wild);
    if (k > 0.02) {
      const boltC = this.sunColor.clone().lerp(new THREE.Color(0xcce4ff), k * 0.85);
      (this.U.uSunCol.value as THREE.Color).copy(boltC).multiplyScalar(3 * (1 - o * 0.93) + k * 2.8);
      for (const l of this.csm.lights) {
        l.color.copy(boltC);
        l.intensity = basePow + k * 2.6;
      }
    } else {
      (this.U.uSunCol.value as THREE.Color).copy(this.sunColor).multiplyScalar(3 * (1 - o * 0.93) * (this.weather.dim ? 0.16 : 1));
      for (const l of this.csm.lights) {
        l.color.copy(this.sunColor);
        l.intensity = basePow;
      }
    }
  }

  /** Nested rings sharing one snap step; odd border vertices collapse onto even ones so there are no cracks. */
  private terrainGeometry() {
    const pos: number[] = [];
    const parts = new Map<string, { idx: number[]; box: THREE.Box3 }>();
    const N = this.Q.tier === 'low' ? 96 : this.Q.tier === 'medium' ? 128 : 160; // quads per side
    let s = 2;
    let inner = 0;
    for (let L = 0; L < 6; L++) {
      const half = (N / 2) * s;
      const base = pos.length / 3;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        let a = i;
        let b = j;
        if ((j === 0 || j === N) && i % 2 && L < 5) a = i - 1;
        if ((i === 0 || i === N) && j % 2 && L < 5) b = j - 1;
        pos.push(a * s - half, 0, b * s - half);
      }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x0 = i * s - half;
        const z0 = j * s - half;
        if (inner && x0 >= -inner && x0 + s <= inner && z0 >= -inner && z0 + s <= inner) continue;
        const k = base + j * (N + 1) + i;
        // the two inner rings in squares, everything farther out in twelve wedges
        const cx = x0 + s / 2;
        const cz = z0 + s / 2;
        const key = L < 2 ? `${L},${Math.floor((cx / half) * 2)},${Math.floor((cz / half) * 2)}` : `w${Math.floor((Math.atan2(cz, cx) / Math.PI + 1) * 6)}`;
        let p = parts.get(key);
        if (!p) parts.set(key, (p = { idx: [], box: new THREE.Box3() }));
        p.idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2);
        p.box.expandByPoint(new THREE.Vector3(x0 - 1, -80, z0 - 1)).expandByPoint(new THREE.Vector3(x0 + s + 1, 320, z0 + s + 1));
      }
      inner = half;
      s *= 2;
    }
    const P = new THREE.Float32BufferAttribute(pos, 3);
    const n = new Float32Array(pos.length);
    for (let i = 1; i < n.length; i += 3) n[i] = 1;
    const Nr = new THREE.BufferAttribute(n, 3);
    return [...parts.values()].map((p) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', P);
      g.setAttribute('normal', Nr);
      g.setIndex(p.idx);
      g.boundingBox = p.box;
      return g;
    });
  }

  private buildRoads(paved = true) {
    const pos: number[] = [];
    const nrm: number[] = [];
    const dat: number[] = [];
    const end: number[] = [];
    const idx: number[] = [];
    const v = { x: 0, y: 1, z: 0 };
    const X = 6;
    // junctions carry no paint: find where another road crosses or merges
    const cell = new Map<number, number[]>();
    const key = (x: number, z: number) => Math.floor((x + 1100) / 12) * 400 + Math.floor((z + 1100) / 12);
    this.world.roads.forEach((r, ri) => {
      for (let i = 0; i < r.pts.length / 2; i++) {
        const k = key(r.pts[i * 2], r.pts[i * 2 + 1]);
        const c = cell.get(k);
        if (c) c.push(ri, i);
        else cell.set(k, [ri, i]);
      }
    });
    const dir = (ri: number, i: number) => {
      const q = this.world.roads[ri].pts;
      const n = q.length / 2;
      const a = Math.max(0, i - 1);
      const b = Math.min(n - 1, i + 1);
      return Math.atan2(q[b * 2 + 1] - q[a * 2 + 1], q[b * 2] - q[a * 2]);
    };
    const paint = (ri: number, x: number, z: number, an: number) => {
      let m = 1;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const c = cell.get(key(x + a * 12, z + b * 12));
        if (c) for (let q = 0; q < c.length; q += 2) {
          const rj = c[q];
          if (rj === ri) continue;
          const o = this.world.roads[rj];
          const d = Math.hypot(o.pts[c[q + 1] * 2] - x, o.pts[c[q + 1] * 2 + 1] - z);
          const reach = o.width / 2 + 1.6;
          if (d > reach + 1.5) continue;
          const par = Math.abs(Math.sin(dir(rj, c[q + 1]) - an)) < 0.4;
          if (par && (paved ? !o.paved || rj > ri : !o.paved && rj > ri)) continue;
          m = Math.min(m, Math.max(0, Math.min(1, (d - reach) / 1.5)));
        }
      }
      return m;
    };
    this.world.roads.forEach((r, ri) => {
      if (r.paved !== paved) return;
      const extra = paved ? 0.5 : 1.6;
      const n = r.pts.length / 2;
      let along = 0;
      const base = pos.length / 3;
      const free = [false, false]; // a loose end crumbles away, an end inside a junction stays
      const run: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(n - 1, i + 1);
        let tx = r.pts[b * 2] - r.pts[a * 2];
        let tz = r.pts[b * 2 + 1] - r.pts[a * 2 + 1];
        const l = Math.hypot(tx, tz) || 1;
        tx /= l;
        tz /= l;
        if (i) along += Math.hypot(r.pts[i * 2] - r.pts[i * 2 - 2], r.pts[i * 2 + 1] - r.pts[i * 2 - 1]);
        run.push(along);
        const an = Math.atan2(tz, tx);
        for (let k = 0; k <= X; k++) {
          const o = (k / X - 0.5) * (r.width + extra);
          const x = r.pts[i * 2] - tz * o;
          const z = r.pts[i * 2 + 1] + tx * o;
          this.world.normalAt(x, z, v);
          pos.push(x, this.world.heightAt(x, z) + 0.045 + (ri % 7) * 0.004, z);
          nrm.push(v.x, v.y, v.z);
          const w = paint(ri, x, z, an);
          dat.push(o, along, (r.width + extra) / 2, w);
        }
        if (i < n - 1) for (let k = 0; k < X; k++) {
          const q = base + i * (X + 1) + k;
          idx.push(q, q + 1, q + X + 1, q + 1, q + X + 2, q + X + 1);
        }
      }
      for (const e of [0, n - 1]) {
        const x = r.pts[e * 2];
        const z = r.pts[e * 2 + 1];
        free[e ? 1 : 0] = !this.world.roads.some((o, j) => {
          if (o.paved !== paved) return false;
          for (let i = 0; i < o.pts.length / 2; i++) if ((j !== ri || Math.abs(i - e) > 6) && Math.hypot(o.pts[i * 2] - x, o.pts[i * 2 + 1] - z) < o.width / 2 + 3) return true;
          return false;
        });
      }
      for (const s of run) for (let k = 0; k <= X; k++) end.push(Math.min(free[0] ? s : 99, free[1] ? along - s : 99));
      // where two roads meet at an angle each gets a round cap, or a wedge is missing on the outside of the bend
      const hw = (r.width + extra) / 2;
      if (paved) for (const e of [0, 1]) {
        if (free[e]) continue;
        const i = e ? n - 1 : 0;
        const j = e ? n - 2 : 1;
        const l = Math.hypot(r.pts[i * 2] - r.pts[j * 2], r.pts[i * 2 + 1] - r.pts[j * 2 + 1]) || 1;
        const tx = (r.pts[i * 2] - r.pts[j * 2]) / l;
        const tz = (r.pts[i * 2 + 1] - r.pts[j * 2 + 1]) / l;
        const b0 = pos.length / 3;
        for (let c = 0; c <= 3; c++) for (let k = 0; k <= X; k++) {
          const o = (k / X - 0.5) * hw * 2;
          const over = (c / 3) * hw;
          const x = r.pts[i * 2] - tz * o + tx * over;
          const z = r.pts[i * 2 + 1] + tx * o + tz * over;
          this.world.normalAt(x, z, v);
          pos.push(x, this.world.heightAt(x, z) + 0.045 + (ri % 7) * 0.004, z);
          nrm.push(v.x, v.y, v.z);
          dat.push(o, along, hw, 0);
          end.push(-over);
          if (c < 3 && k < X) {
            const q = b0 + c * (X + 1) + k;
            idx.push(q, q + 1, q + X + 1, q + 1, q + X + 2, q + X + 1);
          }
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aRoad', new THREE.Float32BufferAttribute(dat, 4));
    g.setAttribute('aEnd', new THREE.Float32BufferAttribute(end, 1));
    g.setIndex(idx);
    const m = (paved ? roadMaterial : trackMaterial)(this.A, this.U, this.csm);
    m.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    mesh.renderOrder = paved ? 5 : -1;
    this.group.add(mesh);
  }

  /** Three sagging cables strung between the utility poles; one draw call. */
  private buildWires() {
    const poles = this.world.buildings.filter((b) => b.type === 'prop' && b.prefab.w === 0.5 && b.prefab.parts.length === 4 && b.prefab.parts[0].h === 9.6);
    const pos: number[] = [];
    for (let i = 1; i < poles.length; i++) {
      const a = poles[i - 1];
      const b = poles[i];
      const L = Math.hypot(a.x - b.x, a.z - b.z);
      if (L < 20 || L > 62) continue;
      for (const [o, y] of [[-0.85, 8.05], [0.85, 8.05], [0.6, 7.25]]) {
        const n = 10;
        let px = 0;
        let py = 0;
        let pz = 0;
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          const x = a.x + (b.x - a.x) * t;
          const z = a.z + o + (b.z - a.z) * t;
          const h = a.y + (b.y - a.y) * t + y - L * 0.028 * 4 * t * (1 - t);
          if (k) pos.push(px, py, pz, x, h, z);
          px = x;
          py = h;
          pz = z;
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const wm = new THREE.LineBasicMaterial({ color: 0x0b0c0d, transparent: true, opacity: 0.72 });
    // a cable is thinner than a pixel from about 15 m on: fade it by coverage instead of drawing a fat line
    wm.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vD;').replace('#include <opaque_fragment>', 'diffuseColor.a *= clamp(26.0 / vD, 0.0, 1.0) * smoothstep(420.0, 220.0, vD);\n#include <opaque_fragment>');
    };
    const l = new THREE.LineSegments(g, wm);
    l.frustumCulled = false;
    this.group.add(l);
  }

  private buildStructures() {
    const mat = structMaterial(this.A, this.U, this.csm);
    const stock = structMaterial(this.A, this.U, this.csm, true);
    const mk = (b: QuadBuffer, cx: number, cz: number) => {
      const q = b.quads;
      if (!q) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b.nrm), 4, true));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
      g.setAttribute('aData', new THREE.BufferAttribute(new Uint8Array(b.data), 4, false));
      // occlusion, and how high the corner stands over the ground (-1 to 11 m): looked up once here instead of for every vertex of every frame
      const af = new Uint8Array(q * 8);
      for (let i = 0; i < q * 4; i++) {
        af[i * 2] = b.ao[i];
        af[i * 2 + 1] = Math.round(Math.max(0, Math.min(1, (b.pos[i * 3 + 1] - this.world.heightAt(b.pos[i * 3], b.pos[i * 3 + 2]) + 1) / 12)) * 255);
      }
      g.setAttribute('aAo', new THREE.BufferAttribute(af, 2, true));
      const I = new Uint32Array(q * 6);
      // stocked shelves go to the end of the list, for the material of their own
      const order = Array.from({ length: q }, (_, i) => i);
      const isStock = (i: number) => b.data[i * 16 + 3] > 7;
      const walls = order.filter((i) => !isStock(i));
      const all = walls.concat(order.filter(isStock));
      for (let n = 0; n < q; n++) {
        const i = all[n];
        const v = i * 4;
        // flip the diagonal where occlusion differs, avoids visible seams
        const a = b.ao;
        const f = a[v] + a[v + 2] < a[v + 1] + a[v + 3];
        I.set(f ? [v + 1, v + 2, v + 3, v + 1, v + 3, v] : [v, v + 1, v + 2, v, v + 2, v + 3], n * 6);
      }
      g.setIndex(new THREE.BufferAttribute(I, 1));
      g.computeBoundingSphere();
      if (walls.length < q) {
        g.addGroup(0, walls.length * 6, 0);
        g.addGroup(walls.length * 6, (q - walls.length) * 6, 1);
      }
      const m = new THREE.Mesh(g, walls.length < q ? [mat, stock] : mat);
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      void cx;
      void cz;
      return m;
    };
    for (const c of buildStructChunks(this.world, this.A.structAo)) {
      const main = mk(c.main, c.cx, c.cz);
      const detail = mk(c.detail, c.cx, c.cz);
      if (main) {
        main.castShadow = true;
        this.group.add(main);
      }
      if (detail) this.group.add(detail);
      this.chunks.push({ x: (c.cx + 0.5) * CHUNK - HALF, z: (c.cz + 0.5) * CHUNK - HALF, y: (c.minY + c.maxY) / 2, r: CHUNK * 0.72, main, detail });
    }
  }

  /** leaves and blades with the depth-only twin that is drawn first */
  private pre: Array<[THREE.InstancedMesh, THREE.InstancedMesh]> = [];
  private buildTrees() {
    const { mat, depth, pre } = vegMaterial(this.A, this.U, this.csm);
    const T = this.world.trees;
    const cnt = new Array(this.A.species.length).fill(0);
    for (let i = 0; i < T.length; i += 6) cnt[T[i]]++;
    this.A.species.forEach((sp, i) => {
      const small = i > 7;
      const c0 = Math.min(cnt[i], small ? 260 : 180);
      const c1 = Math.min(cnt[i], small ? 500 : 600);
      const pair = [c0, c1].map((c, l) => {
        const m = new THREE.InstancedMesh(sp.lods[l], mat, Math.max(1, c));
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        m.customDepthMaterial = depth;
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
        m.count = 0;
        this.group.add(m);
        const p = new THREE.InstancedMesh(sp.lods[l], pre, 0);
        p.instanceMatrix = m.instanceMatrix;
        p.frustumCulled = false;
        p.renderOrder = -2;
        this.pre.push([m, p]);
        this.group.add(p);
        return m;
      }) as unknown as [THREE.InstancedMesh, THREE.InstancedMesh];
      this.lod.push(pair);
      // Trees close by throw the shadow of their lighter model: nobody can tell, and it is a tenth of the triangles.
      // It has instances only while a shadow map is drawn.
      const a = pair[0];
      a.castShadow = false;
      const sh = new THREE.InstancedMesh(sp.lods[1], mat, 0);
      sh.instanceMatrix = a.instanceMatrix;
      sh.customDepthMaterial = depth;
      sh.castShadow = true;
      sh.frustumCulled = false;
      sh.onBeforeShadow = () => void (sh.count = a.count);
      sh.onAfterShadow = () => void (sh.count = 0);
      this.shade.push(sh);
      this.group.add(sh);
    });
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = T.length / 6;
    this.impPos = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.impDat = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    g.setAttribute('iPos', this.impPos);
    g.setAttribute('iDat', this.impDat);
    g.instanceCount = 0;
    this.imp = new THREE.Mesh(g, impostorMaterial(this.A, this.U, this.csm, this.A.species.length));
    this.imp.frustumCulled = false;
    this.imp.renderOrder = 3; // most of the far forest stands behind houses and nearer trees
    this.group.add(this.imp);
  }

  private buildRocks() {
    const mat = rockMaterial(this.A, this.U, this.csm);
    // 0-2 full detail up close, 3-5 the same shapes at 1/6 of the triangles
    for (let k = 0; k < 6; k++) {
      const m = new THREE.InstancedMesh(this.A.rocks[k], mat, k < 3 ? 24 : 160);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.count = 0;
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      this.rockMeshes.push(m);
      this.group.add(m);
    }
  }
  private updateRocks(zoom: number) {
    const R = this.world.rocks;
    const c = this.camera.position;
    const n = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < R.length; i += 6) {
      const s = R[i + 5];
      const d = Math.hypot(R[i + 1] - c.x, R[i + 3] - c.z) / zoom;
      if (d > 130 + s * 190) continue;
      let k = R[i];
      if (d > 22 + s * 9 || n[k] >= 24) k += 3;
      if (n[k] >= 160) continue;
      const a = this.rockMeshes[k].instanceMatrix.array as Float32Array;
      const o = n[k]++ * 16;
      const q = Math.cos(R[i + 4]) * s;
      const e = Math.sin(R[i + 4]) * s;
      a[o] = q; a[o + 1] = 0; a[o + 2] = -e; a[o + 3] = 0;
      a[o + 4] = 0; a[o + 5] = s; a[o + 6] = 0; a[o + 7] = 0;
      a[o + 8] = e; a[o + 9] = 0; a[o + 10] = q; a[o + 11] = 0;
      a[o + 12] = R[i + 1]; a[o + 13] = R[i + 2]; a[o + 14] = R[i + 3]; a[o + 15] = 1;
    }
    this.rockMeshes.forEach((m, k) => {
      m.count = n[k];
      m.visible = n[k] > 0;
      m.instanceMatrix.needsUpdate = true;
    });
  }

  /** Small things that only show up close: the arched roots under the mangroves, the cut and the cup on every rubber tree. */
  private shoots: Array<{ mesh: THREE.InstancedMesh; src: Float32Array; stride: number; far: number }> = [];
  private buildShoots() {
    const w = this.world;
    const root = new Batch();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3;
      const R = 0.75 + ((i * 7) % 5) * 0.12;
      const top = 0.72 + ((i * 3) % 4) * 0.09;
      let p = [0, top, 0];
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        const q = [Math.cos(a) * R * t, top * (1 - t * t * 1.35) + Math.sin(t * Math.PI) * 0.16, Math.sin(a) * R * t];
        root.rod(p, q, 0.052 - k * 0.006, 0x4a3b2b, 4);
        p = q;
      }
    }
    root.rod([0, 0.55, 0], [0, 1.25, 0], 0.1, 0x57483a, 5);
    const cup = new Batch();
    const T = 0.2;
    // the slanting cut, the white run of latex, the wire and a coconut-shell cup
    for (let i = 0; i < 6; i++) {
      const a = -1.1 + i * 0.36;
      const b = a + 0.36;
      cup.rod([Math.sin(a) * T, 1.32 - i * 0.07, Math.cos(a) * T], [Math.sin(b) * T, 1.32 - (i + 1) * 0.07, Math.cos(b) * T], 0.016, i > 2 ? 0xf1ede0 : 0xb98a5a, 3);
    }
    cup.rod([Math.sin(1.06) * T, 0.9, Math.cos(1.06) * T], [Math.sin(1.06) * (T + 0.05), 0.74, Math.cos(1.06) * (T + 0.05)], 0.008, 0xf1ede0, 3);
    cup.rod([Math.sin(1.06) * (T + 0.07), 0.6, Math.cos(1.06) * (T + 0.07)], [Math.sin(1.06) * (T + 0.07), 0.7, Math.cos(1.06) * (T + 0.07)], 0.062, 0x3a2a1c, 7);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    this.adopt(mat);
    const add = (g: THREE.BufferGeometry, src: Float32Array, stride: number, max: number, far: number) => {
      if (!src.length) return;
      const m = new THREE.InstancedMesh(g, mat, max);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = stride === 5;
      m.receiveShadow = true;
      m.count = 0;
      this.shoots.push({ mesh: m, src, stride, far });
      this.group.add(m);
    };
    add(root.build(), w.roots, 5, 700, 90);
    add(cup.build(), w.rubber, 4, 260, 42);
  }
  private updateShoots(zoom: number) {
    const c = this.camera.position;
    for (const { mesh, src, stride, far } of this.shoots) {
      const a = mesh.instanceMatrix.array as Float32Array;
      const F = far * Math.min(zoom, 3);
      let n = 0;
      for (let i = 0; i < src.length && n < mesh.instanceMatrix.count; i += stride) {
        const dx = src[i] - c.x;
        const dz = src[i + 2] - c.z;
        if (dx * dx + dz * dz > F * F) continue;
        const s = stride === 5 ? src[i + 4] : 1;
        const o = n++ * 16;
        const q = Math.cos(src[i + 3]) * s;
        const e = Math.sin(src[i + 3]) * s;
        a[o] = q; a[o + 1] = 0; a[o + 2] = -e; a[o + 3] = 0;
        a[o + 4] = 0; a[o + 5] = s; a[o + 6] = 0; a[o + 7] = 0;
        a[o + 8] = e; a[o + 9] = 0; a[o + 10] = q; a[o + 11] = 0;
        a[o + 12] = src[i]; a[o + 13] = src[i + 1]; a[o + 14] = src[i + 2]; a[o + 15] = 1;
      }
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private buildGrass() {
    const make = (n: number, size: number, blades: number, far: boolean) => {
      const pos: number[] = [];
      const bl: number[] = [];
      const idx: number[] = [];
      let seed = 7;
      const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let b = 0; b < blades; b++) {
        const d = [0, 0, 1, (b * Math.PI) / blades];
        const k = pos.length / 3;
        const rows: Array<[number, number]> = [[1, 0], [1, 1]];
        for (const [w, t] of rows) {
          pos.push(-w, t, 0, w, t, 0);
          bl.push(...d, ...d);
        }
        const r = rows.length;
        for (let i = 0; i < r - 1; i++) idx.push(k + i * 2, k + i * 2 + 1, k + i * 2 + 2, k + i * 2 + 1, k + i * 2 + 3, k + i * 2 + 2);
      }
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      g.setAttribute('aBlade', new THREE.Float32BufferAttribute(bl, 4));
      g.setIndex(idx);
      const off = new Float32Array(n * n * 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        off[(j * n + i) * 2] = (i + R()) / n;
        off[(j * n + i) * 2 + 1] = (j + R()) / n;
      }
      // in no order, so drawing fewer thins the whole meadow evenly
      for (let i = n * n - 1; i > 0; i--) {
        const j = Math.floor(R() * (i + 1));
        for (const c of [0, 1]) {
          const t = off[i * 2 + c];
          off[i * 2 + c] = off[j * 2 + c];
          off[j * 2 + c] = t;
        }
      }
      g.setAttribute('iOff', new THREE.InstancedBufferAttribute(off, 2));
      g.instanceCount = n * n;
      const m = new THREE.Mesh(g, grassMaterial(this.A, this.U, this.csm, { value: size }, far ? 1 : 0));
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.renderOrder = far ? 2.7 : 2.6;
      this.grass.push(m);
      this.group.add(m);
      if (far) return;
      // near blades cover each other many times over
      (m.material as THREE.Material).depthWrite = false;
      const p = new THREE.Mesh(g, grassMaterial(this.A, this.U, this.csm, { value: size }, 0, true));
      p.frustumCulled = false;
      p.renderOrder = -1.9;
      m.add(p);
    };
    make(this.Q.grassNear, this.Q.grassRadius * 2, 2, false);
    if (this.Q.grassFar) make(this.Q.grassFar, this.Q.grassFarR * 2, 2, true);
  }

  setPush(i: number, x: number, z: number, r: number) {
    (this.U.uPush.value as THREE.Vector4[])[i].set(x, z, r, 0);
  }

  update(time: number, aerial = false) {
    const cam = this.camera;
    const Q = this.Q;
    this.U.uTime.value = time;
    (this.U.uCam.value as THREE.Vector3).copy(cam.position);
    const step = 128;
    this.terrain.position.set(Math.round(cam.position.x / step) * step, 0, Math.round(cam.position.z / step) * step);
    this.water.position.set(cam.position.x, 0, cam.position.z);
    this.view.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const at = this.terrain.position;
    for (const p of this.patches) p.m.visible = this.view.intersectsBox(B3.copy(p.box).translate(at));
    this.grass.forEach((g, i) => {
      g.visible = !aerial;
      const geo = g.geometry as THREE.InstancedBufferGeometry;
      const all = geo.getAttribute('iOff').count;
      geo.instanceCount = this.relief > 1 ? Math.round(all * (i ? 0.45 : 0.7)) : all; // thinner on a struggling machine, never a bare hillside
    });
    for (const c of this.chunks) {
      const d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z, (c.y - cam.position.y) * 0.8) - c.r;
      if (c.main) {
        c.main.visible = d < Q.structFar;
        c.main.renderOrder = 1 + clamp01(d / 2000);
        c.main.castShadow = d < Q.shadowFar + 40;
      }
      if (c.detail) c.detail.visible = d < Q.detailFar;
    }
    const full = { ultra: 230, high: 150, medium: 95, low: 50 }[Q.tier] * Math.min(4, Math.max(1, 0.7 / Math.tan((cam.fov * Math.PI) / 360)));
    for (const k of this.karsts) {
      const d = Math.hypot(k.x - cam.position.x, k.z - cam.position.z) - k.r;
      k.mesh.castShadow = d < Q.shadowFar + 60;
      k.mesh.geometry = k.lods[d < full ? 0 : d < full * 3.2 ? 1 : 2];
    }
    const dir = cam.getWorldDirection(new THREE.Vector3());
    if (this.frame++ % 2 === 0 && (this.lastLod.distanceToSquared(cam.position) > 0.6 || this.lastDir.dot(dir) < 0.9995)) {
      this.lastLod.copy(cam.position);
      this.lastDir.copy(dir);
      this.updateTrees(dir);
    }
    this.csm.update();
    // the near cascade is fresh every frame, the far ones take turns, so no frame ever draws more than two
    const f = this.frame;
    const lazy = this.lazy;
    this.csm.lights.forEach((l, i) => {
      l.shadow.autoUpdate = false;
      const due = i === 0 ? !lazy || f % 2 === 0 : i === 1 ? (lazy ? f % 4 === 1 : f % 2 === 1) : f % 4 === (i === 2 ? 0 : 2);
      if (f < 4 || due) l.shadow.needsUpdate = true;
    });
  }

  /** where trees stand close together the detail distances shrink, so the triangles stay within what the tier can draw */
  private tight = [1, 1];
  private far: number[][] = Array.from({ length: 8 }, () => []);
  private updateTrees(dir: THREE.Vector3, again = 0): void {
    const T = this.world.trees;
    const cam = this.camera.position;
    const Q = this.Q;
    const fov = Math.tan((this.camera.fov * Math.PI) / 360);
    const zoom = Math.max(1, 0.7 / fov); // scopes pull detail further out
    const cosH = Math.cos(Math.min(1.4, Math.atan(fov * this.camera.aspect) + 0.16));
    const l0 = Q.treeLod0 * Math.min(zoom, 5) * this.tight[0];
    const l1 = Q.treeLod1 * Math.min(zoom, 5) * this.tight[1];
    const fl = Math.hypot(dir.x, dir.z) || 1;
    const fx = dir.x / fl;
    const fz = dir.z / fl;
    const steep = Math.abs(dir.y) > 0.75;
    if (!again) {
      this.updateRocks(Math.min(zoom, 4));
      this.updateShoots(zoom);
    }
    if (this.c0.length !== this.lod.length) {
      this.c0 = new Int32Array(this.lod.length);
      this.c1 = new Int32Array(this.lod.length);
    } else {
      this.c0.fill(0);
      this.c1.fill(0);
    }
    const c0 = this.c0;
    const c1 = this.c1;
    let ni = 0;
    const P = this.impPos.array as Float32Array;
    const D = this.impDat.array as Float32Array;
    const sp = this.A.species;
    const impFar2 = Q.impostorFar * Math.min(zoom, 2);
    const impFar2Sq = impFar2 * impFar2;
    const smallMax = Math.max(l1 * 1.2, 160);
    const smallMaxSq = smallMax * smallMax;
    for (let i = 0; i < T.length; i += 6) {
      const s = T[i];
      const dx = T[i + 1] - cam.x;
      const dz = T[i + 3] - cam.z;
      const dy = T[i + 2] - cam.y;
      const d2 = dx * dx + dz * dz + dy * dy;
      const small = s > 7;
      if (d2 > (small ? smallMaxSq : impFar2Sq)) continue;
      const d = Math.sqrt(d2);
      const inView = steep || d < 22 || (dx * fx + dz * fz) / (Math.hypot(dx, dz) + 0.01) > cosH;
      if (!inView && d > Q.treeShadow) continue;
      const sc = T[i + 5];
      const k0 = small ? l0 * 0.8 : l0;
      const k1 = small ? l1 * 0.7 : l1;
      let mesh: THREE.InstancedMesh | null = null;
      let n = 0;
      if (d < k0 && inView && c0[s] < this.lod[s][0].instanceMatrix.count) {
        mesh = this.lod[s][0];
        n = c0[s]++;
      } else if (d < k1 && c1[s] < this.lod[s][1].instanceMatrix.count) {
        mesh = this.lod[s][1];
        n = c1[s]++;
      }
      if (mesh) {
        const a = mesh.instanceMatrix.array as Float32Array;
        const o = n * 16;
        const c = Math.cos(T[i + 4]) * sc;
        const q = Math.sin(T[i + 4]) * sc;
        a[o] = c; a[o + 1] = 0; a[o + 2] = -q; a[o + 3] = 0;
        a[o + 4] = 0; a[o + 5] = sc; a[o + 6] = 0; a[o + 7] = 0;
        a[o + 8] = q; a[o + 9] = 0; a[o + 10] = c; a[o + 11] = 0;
        a[o + 12] = T[i + 1]; a[o + 13] = T[i + 2]; a[o + 14] = T[i + 3]; a[o + 15] = 1;
      } else if (inView) this.far[Math.min(7, Math.floor(d / 90))].push(i);
    }
    // near ones first: a tree hidden by another costs next to nothing that way
    for (const l of this.far) {
      for (const i of l) {
        P[ni * 4] = T[i + 1];
        P[ni * 4 + 1] = T[i + 2];
        P[ni * 4 + 2] = T[i + 3];
        P[ni * 4 + 3] = T[i + 4];
        D[ni * 4] = T[i];
        D[ni * 4 + 1] = sp[T[i]].half * T[i + 5];
        ni++;
      }
      l.length = 0;
    }
    const budget = { ultra: [620e3, 420e3], high: [400e3, 280e3], medium: [150e3, 130e3], low: [50e3, 60e3] }[Q.tier];
    let over = false;
    [c0, c1].forEach((c, l) => {
      let t = 0;
      for (let q = 0; q < c.length; q++) t += (c[q] * this.lod[q][l].geometry.index!.count) / 3;
      const k = t / budget[l];
      over ||= k > 1.3 && this.tight[l] > 0.2;
      if (k > 1 || (k < 0.7 && this.tight[l] < 1)) this.tight[l] = Math.min(1, Math.max(0.2, this.tight[l] * Math.min(1.1, Math.max(0.72, Math.sqrt(0.88 / Math.max(k, 0.01))))));
    });
    if (over && again < 4) return this.updateTrees(dir, again + 1);
    this.lod.forEach(([a, b], s) => {
      a.count = c0[s];
      b.count = c1[s];
      a.visible = this.shade[s].visible = c0[s] > 0;
      b.visible = c1[s] > 0;
      a.instanceMatrix.clearUpdateRanges();
      a.instanceMatrix.addUpdateRange(0, c0[s] * 16);
      a.instanceMatrix.needsUpdate = true;
      b.instanceMatrix.clearUpdateRanges();
      b.instanceMatrix.addUpdateRange(0, c1[s] * 16);
      b.instanceMatrix.needsUpdate = true;
    });
    for (const [m, p] of this.pre) {
      p.count = m.count;
      p.visible = m.visible;
    }
    (this.imp.geometry as THREE.InstancedBufferGeometry).instanceCount = ni;
    for (const at of [this.impPos, this.impDat]) {
      at.clearUpdateRanges();
      at.addUpdateRange(0, ni * 4);
      at.needsUpdate = true;
    }
    this.stats = { l0: c0.reduce((a, b) => a + b, 0), l1: c1.reduce((a, b) => a + b, 0), imp: ni };
  }

  /** Materials for dynamic objects also have to join the cascaded shadow setup. */
  adopt(mat: THREE.Material) {
    this.csm.setupMaterial(mat);
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x?.dispose());
    });
    this.csm.dispose();
    this.csm.remove();
    this.signs.dispose();
    this.prints.dispose();
    this.rain.dispose();
    for (const k of ['uBlock', 'uHeight', 'uNrm', 'uMask', 'uNoise']) (this.U[k].value as THREE.Texture).dispose();
    this.env.dispose();
    this.scene.remove(this.group);
    this.scene.environment = null;
  }
}
