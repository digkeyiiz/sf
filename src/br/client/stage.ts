import * as THREE from 'three';
import type { Look } from '../shared/avatar';
import type { World } from '../shared/world';
import { flatFromFirst } from './materials';
import { MODE } from '../shared/sim';
import type { BrAssets } from './assets';
import type { BrQuality } from './quality';
import { WorldView } from './WorldView';
import { PostFx } from './PostFx';
import { FX, Fx } from './Fx';
import { Operator, OperatorKit, type OperatorState } from './Operator';
import { VehicleView } from './vehicles';
import { WEATHERS, type WeatherId } from './weather';
import { makeVehicle, rollVehicles, type Vehicle } from '../shared/vehicle';
import { prefs } from './prefs';
import { lerp } from '../shared/rng';
import { queueWardrobeShots } from './icons';

export type StageView = 'main' | 'squad' | 'gear' | 'party' | 'settings';
export interface StageActor { key: string; look: Look; name?: string; dim?: boolean; /** without armour and pack, to show the clothes */ bare?: boolean }

/** Where the menu takes place, in world metres. */
export interface StageSpot { x: number; z: number; yaw: number }
export const SPOT: StageSpot = { x: -352, z: -34, yaw: 2.2 };
/** The ferry of the menu: a long-tail boat that crosses the bay between the limestone towers. */
const FERRY = { x0: -300, z0: 190, x1: -760, z1: 110, sec: 62 };

const GUNS_SHOWN = ['ac5', 'ac7', 'rf5', 'sn8'] as const;
const tmp = new THREE.Vector3();
const look = new THREE.Vector3();

/** The live island behind the menus: the player's own soldier, the squad beside him, the bay behind them. */
export class Stage {
  readonly canvas: HTMLCanvasElement;
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(34, 1, 0.1, 24000);
  private view: WorldView;
  private post: PostFx;
  private fx: Fx;
  private kit: OperatorKit;
  private cars: VehicleView;
  private fill: THREE.PointLight;
  private ops = new Map<string, { op: Operator; look: Look; k: number; slot: number; gun: number }>();
  private actors: StageActor[] = [];
  private raf = 0;
  private last = 0;
  private t = 0;
  private dead = false;
  private wantSize = true;
  private pos = new THREE.Vector3();
  private aim = new THREE.Vector3();
  private set = false;
  private mode: StageView = 'main';
  private mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  private slow = 0;
  private scale = 1;
  private ferry: Vehicle | null = null;
  private gulls: Array<{ m: THREE.Mesh; a: number; r: number; h: number; v: number; p: number }> = [];
  private w: WeatherId = 'golden';
  private off: Array<() => void> = [];
  private tags = new Map<string, HTMLDivElement>();
  /** Set once the first real frame is on screen. */
  onReady: (() => void) | null = null;
  spin = 0;
  /** wardrobe: head and shoulders instead of the whole figure */
  close = false;
  private spun = 0;
  private skinsDrawn = false;

  constructor(private box: HTMLElement, private world: World, A: BrAssets, private Q: BrQuality, public spot: StageSpot = SPOT) {
    const r = new THREE.WebGLRenderer({ antialias: !Q.post, powerPreference: 'high-performance', stencil: false });
    flatFromFirst(r.getContext());
    this.r = r;
    this.canvas = r.domElement;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    box.appendChild(this.canvas);
    this.view = new WorldView(world, A, Q, r, this.scene, this.cam);
    const adopt = (m: THREE.Material) => this.view.adopt(m);
    this.post = new PostFx(r, this.scene, this.cam, Q, this.view.sunDir, this.view.haze, this.view.glow);
    const noise = this.view.U.uNoise.value as THREE.Texture;
    this.kit = new OperatorKit(A, adopt, noise);
    this.kit.ground = (x, z, y) => world.groundAt(x, z, y + 0.55, 0.06);
    this.fx = new Fx(false);
    this.scene.add(this.fx.group, this.cam);
    // a soft warm-neutral fill from near the camera, so faces read naturally without harsh side-shadows or cool cast
    this.fill = new THREE.PointLight(0xffead4, 7.5, 11, 1.5);
    this.scene.add(this.fill);
    this.cars = new VehicleView(adopt, noise, 500, 1);
    this.scene.add(this.cars.group);
    this.flock(adopt);
    this.setCars(rollVehicles(world, 5).filter((v) => v.y > -50).map((v, id) => ({ ...v, id })));
    this.setWeather('golden');
    const on = (t: EventTarget, k: string, f: (e: never) => void) => {
      t.addEventListener(k, f as EventListener);
      this.off.push(() => t.removeEventListener(k, f as EventListener));
    };
    on(window, 'resize', () => (this.wantSize = true));
    on(window, 'pointermove', (e: PointerEvent) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }
  setWeather(id: WeatherId) {
    this.w = id;
    const w = WEATHERS[id];
    this.view.setWeather(w);
    this.post.setAir(w.density, w.sat);
    this.fx.setLight(this.view.sunDir, this.view.sunColor, 0.95 * (w.power / 5.4), w.over);
  }
  setCars(list: Vehicle[]) {
    this.ferry = makeVehicle(list.length, 3, 1, FERRY.x0, 0, FERRY.z0, 0);
    this.cars.init([...list, this.ferry]);
  }
  setView(v: StageView) {
    this.mode = v;
    if (v !== 'gear') this.spin = 0;
    if (v === 'gear' && !this.skinsDrawn) {
      this.skinsDrawn = true;
      try {
        queueWardrobeShots(this.r, this.kit, () => this.dead);
      } catch (e) {
        this.skinsDrawn = false;
        console.warn('queueWardrobeShots failed', e);
      }
    }
  }
  setActors(l: StageActor[]) {
    this.actors = l.slice(0, 4);
    const keep = new Set(this.actors.map((a) => a.key));
    for (const [k, o] of this.ops) if (!keep.has(k)) {
      this.scene.remove(o.op.root);
      o.op.dispose();
      this.ops.delete(k);
      this.tags.get(k)?.remove();
      this.tags.delete(k);
    }
    this.actors.forEach((a, i) => {
      let o = this.ops.get(a.key);
      if (o && o.look !== a.look) {
        this.scene.remove(o.op.root);
        o.op.dispose();
        this.ops.delete(a.key);
        o = undefined;
      }
      if (!o) {
        const op = new Operator(this.kit, a.look);
        this.scene.add(op.root);
        o = { op, look: a.look, k: i, slot: i, gun: i };
        this.ops.set(a.key, o);
      }
      o.slot = i;
    });
  }
  /** Shader compilation off screen, then the first frame. */
  async start() {
    this.resize();
    this.rig(1);
    this.view.update(0);
    this.view.update(0);
    this.step(0.016);
    try {
      this.r.setRenderTarget(this.post.target);
      const ready = this.r.compileAsync(this.scene, this.cam);
      this.r.setRenderTarget(null);
      await ready;
    } catch {
      /* older drivers compile lazily */
    }
    if (this.dead) return;
    this.last = performance.now();
    let n = 0;
    const loop = (now: number) => {
      if (this.dead) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      if (document.hidden) return;
      if (this.wantSize) this.resize();
      this.step(dt);
      this.post.render(dt);
      if (++n === 2) this.onReady?.();
      // keep the menu light: drop resolution, never the interface
      this.slow = dt > 0.028 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
      if (this.slow > 24 && this.scale > 0.5) {
        this.scale -= 0.15;
        this.slow = 0;
        this.wantSize = true;
      }
    };
    this.raf = requestAnimationFrame(loop);
  }
  /** Last picture of the menu, used behind the loading screen. */
  snapshot(): string {
    try {
      this.post.render(0.016);
      return this.canvas.toDataURL('image/jpeg', 0.82);
    } catch {
      return '';
    }
  }
  private resize() {
    this.wantSize = false;
    const w = this.box.clientWidth || window.innerWidth;
    const h = this.box.clientHeight || window.innerHeight;
    this.cam.aspect = w / Math.max(1, h);
    this.cam.updateProjectionMatrix();
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.Q.maxPixelRatio) * this.scale);
    this.r.setSize(w, h, false);
    this.post.setSize(w, h);
    this.post.setUpscaled(this.scale < 0.96);
    this.view.csm.updateFrustums();
  }
  /** Points in the soldier's own frame: +z ahead of him, +x to his left as the camera sees him. */
  private at(x: number, y: number, z: number, out: THREE.Vector3) {
    const s = this.spot;
    const c = Math.cos(s.yaw);
    const q = Math.sin(s.yaw);
    const wx = s.x + x * c + z * q;
    const wz = s.z - x * q + z * c;
    return out.set(wx, y, wz);
  }
  private rig(k: number) {
    const base = this.world.groundAt(this.spot.x, this.spot.z, this.world.heightAt(this.spot.x, this.spot.z) + 3, 0.2);
    const wide = this.cam.aspect > 1.25;
    // camera, target and lens for each screen; the soldier stands right of centre so the menu has the left
    const R = {
      main: { c: [-1.35, 1.38, 4.6], t: [-1.15, 1.18, 0], f: 34 },
      squad: { c: [-1.5, 1.42, 6.3], t: [-1.35, 1.12, 0], f: 34 },
      gear: { c: [-0.7, 1.32, 3.5], t: [-0.62, 1.0, 0], f: 36 },
      party: { c: [0.35, 1.5, 6.4], t: [0.1, 1.05, 0], f: 38 },
      settings: { c: [-2.6, 1.9, 6.2], t: [-1.9, 1.5, 0], f: 30 },
    }[this.mode];
    if (this.mode === 'gear' && this.close) Object.assign(R, { c: [-0.36, 1.62, 1.9], t: [-0.33, 1.5, 0], f: 32 });
    const x = wide ? 0 : this.mode === 'party' ? 0 : 1.1;
    this.at(R.c[0] + x, base + R.c[1], R.c[2] + (wide ? 0 : 1.6), tmp);
    const g = this.world.heightAt(tmp.x, tmp.z) + 0.35;
    if (tmp.y < g) tmp.y = g;
    this.at(R.t[0] + x, base + R.t[1], R.t[2], look);
    if (!this.set) {
      this.pos.copy(tmp);
      this.aim.copy(look);
      this.set = true;
    }
    this.pos.lerp(tmp, k);
    this.aim.lerp(look, k);
    this.cam.fov += (R.f - this.cam.fov) * k;
  }
  private step(dt: number) {
    this.t += dt;
    const t = this.t;
    const m = this.mouse;
    m.sx += (m.x - m.sx) * Math.min(1, dt * 2.4);
    m.sy += (m.y - m.sy) * Math.min(1, dt * 2.4);
    this.rig(1 - Math.exp(-dt * 3.2));
    // a hand-held camera: slow breathing plus a little parallax from the pointer
    const c = this.cam;
    c.position.copy(this.pos);
    const right = tmp.set(1, 0, 0).applyQuaternion(c.quaternion);
    c.position.addScaledVector(right, m.sx * 0.12 + Math.sin(t * 0.31) * 0.03);
    c.position.y += -m.sy * 0.05 + Math.sin(t * 0.47) * 0.016;
    c.lookAt(this.aim);
    c.rotateZ(Math.sin(t * 0.23) * 0.0022);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.at(-0.95, 0, 2.9, this.fill.position);
    this.fill.position.y = this.aim.y + 0.72;
    this.spun += (this.spin - this.spun) * Math.min(1, dt * 6);
    const s = this.spot;
    // slot 0 is the player; friends stand a step behind on both sides
    const S = [[0, 0, 0], [-1.35, -0.75, 0.22], [1.3, -0.85, -0.25], [2.45, -1.7, -0.4]];
    for (const a of this.actors) {
      const o = this.ops.get(a.key)!;
      const [x, z, yw] = S[o.slot];
      this.at(x, 0, z, tmp);
      const y = this.world.groundAt(tmp.x, tmp.z, this.world.heightAt(tmp.x, tmp.z) + 3, 0.2);
      const yaw = s.yaw + Math.PI + yw * 0.8 + (o.slot ? 0 : this.spun - 0.32) + Math.sin(t * 0.21 + o.slot * 2) * 0.05;
      const st: OperatorState = {
        x: tmp.x, y, z: tmp.z, yaw, pitch: Math.sin(t * 0.33 + o.slot) * 0.02 + 0.02, vx: 0, vz: 0, stance: 0, mode: MODE.ground, ads: false, reloading: false, using: false, swim: false, grounded: true,
        gun: GUNS_SHOWN[o.slot], att: 0, vest: a.bare || o.slot === 3 ? 0 : 2, helmet: o.slot === 2 ? 2 : 0, bag: a.bare ? 0 : o.slot === 2 ? 3 : o.slot ? 2 : 0, plant: true, rest: true, gaze: Math.sin(t * 0.37 + o.slot * 1.7) * 0.14 + Math.sin(t * 0.11 + o.slot) * 0.12,
      };
      o.op.update(st, dt, true);
    }
    this.far(dt);
    this.fx.update(dt, c.position);
    this.cars.update(t, t, dt, c.position, 1, this.ferry);
    this.view.update(t, false);
    const fl = this.view.rain.update(dt, this.w === 'rain' ? 1 : 0, false, this.cam.position);
    if (this.w === 'rain') this.view.flash(fl);
    this.post.set(0, 0);
    this.glass(dt);
    this.label();
  }
  private sun = 0;
  private sunN = 0;
  private sunOpen = false;
  private glass(dt: number) {
    const k = prefs.get().lens;
    const s = this.view.sunDir;
    const c = this.cam;
    const over = WEATHERS[this.w].over;
    const v = look.copy(s).multiplyScalar(5000).add(c.position).project(c);
    let want = 0;
    if (v.z < 1 && Math.abs(v.x) < 1.3 && Math.abs(v.y) < 1.3 && over < 0.6) {
      if (this.sunN++ % 8 === 0) this.sunOpen = !this.world.raycast(c.position.x, c.position.y, c.position.z, s.x, s.y, s.z, 420);
      want = this.sunOpen ? (1 - over * 1.4) * 0.8 : 0;
    }
    this.sun += (want - this.sun) * Math.min(1, dt * 4);
    this.post.glass({ sharp: 0, fringe: 0.4, blur: 0, focus: 0, rain: this.w === 'rain' ? 0.6 : 0, grain: 1, flash: 0, sunX: v.x * 0.5 + 0.5, sunY: v.y * 0.5 + 0.5, sun: this.sun }, k, this.view.sunColor);
  }
  /** Life in the distance: a boat crossing the bay with its wake, egrets over the water. */
  private far(dt: number) {
    const f = this.ferry;
    if (f) {
      const u = (this.t / FERRY.sec) % 2;
      const k = u < 1 ? u : 2 - u;
      const d = Math.atan2(-(FERRY.x1 - FERRY.x0), -(FERRY.z1 - FERRY.z0)) + (u < 1 ? 0 : Math.PI);
      f.x = lerp(FERRY.x0, FERRY.x1, k);
      f.z = lerp(FERRY.z0, FERRY.z1, k);
      f.yaw = d;
      f.v = 8;
      f.pitch = 0.05;
      if (Math.random() < dt * 14) this.fx.emit({ x: f.x + Math.sin(d) * 4.4, y: 0.15, z: f.z + Math.cos(d) * 4.4, vx: Math.random() - 0.5, vy: 0.9, vz: Math.random() - 0.5, max: 1.6, s0: 0.5, s1: 2.2, r: 0.9, g: 0.95, b: 0.97, a: 0.4, drag: 0.8 });
    }
    for (const g of this.gulls) {
      g.a += g.v * dt;
      const x = this.spot.x - 60 + Math.cos(g.a) * g.r * 1.6;
      const z = this.spot.z + 74 + Math.sin(g.a) * g.r;
      g.m.position.set(x, g.h + Math.sin(this.t * 0.4 + g.p) * 1.5, z);
      g.m.rotation.set(0, Math.atan2(-Math.sin(g.a) * 1.6, Math.cos(g.a)) + (g.v < 0 ? Math.PI : 0), 0.18 * Math.sign(g.v));
      // a few beats, then a glide
      const beat = Math.sin(this.t * 0.35 + g.p * 3) > -0.2 ? Math.sin(this.t * 9 + g.p) : 0.25;
      const p = g.m.geometry.attributes.position as THREE.BufferAttribute;
      for (const i of [0, 3]) p.setY(i, beat * 0.32);
      p.needsUpdate = true;
    }
  }
  private flock(adopt: (m: THREE.Material) => void) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, side: THREE.DoubleSide, roughness: 0.9 });
    adopt(mat);
    for (let i = 0; i < 7; i++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-0.72, 0, 0.1, 0, 0, -0.16, 0, 0, 0.2, 0.72, 0, 0.1, 0, 0.02, -0.42, 0, 0, 0.42], 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
      g.setIndex([0, 1, 2, 3, 2, 1, 4, 5, 1]);
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      this.scene.add(m);
      this.gulls.push({ m, a: i * 0.9, r: 26 + i * 7, h: 9 + ((i * 37) % 9), v: (i % 2 ? 1 : -1) * (0.09 + i * 0.008), p: i * 1.7 });
    }
  }
  private label() {
    for (const a of this.actors) {
      let d = this.tags.get(a.key);
      if (!a.name || this.mode !== 'party') {
        if (d) d.style.display = 'none';
        continue;
      }
      if (!d) {
        d = document.createElement('div');
        d.className = 'st-tag';
        this.box.appendChild(d);
        this.tags.set(a.key, d);
      }
      if (d.textContent !== a.name) d.textContent = a.name;
      const o = this.ops.get(a.key)!;
      const p = tmp.copy(o.op.root.position);
      p.y += 2.02;
      p.project(this.cam);
      d.style.display = p.z < 1 ? '' : 'none';
      d.style.opacity = a.dim ? '0.55' : '1';
      d.style.transform = `translate(${((p.x * 0.5 + 0.5) * this.box.clientWidth).toFixed(1)}px,${((0.5 - p.y * 0.5) * this.box.clientHeight).toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  get debug() {
    return { info: this.r.info, cam: this.cam, pos: this.pos, fps: this.scale };
  }
  dispose() {
    if (this.dead) return;
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.tags.forEach((d) => d.remove());
    this.ops.forEach((o) => o.op.dispose());
    this.fx.dispose();
    this.cars.dispose();
    this.post.dispose();
    this.view.dispose();
    this.r.dispose();
    this.r.forceContextLoss();
    this.canvas.remove();
  }
}
