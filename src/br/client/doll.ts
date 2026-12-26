import * as THREE from 'three';
import type { Look } from '../shared/avatar';
import type { BrAssets } from './assets';
import { makeNoiseTexture } from './materials';
import { Operator, OperatorKit, type OperatorState } from './Operator';
import { MODE } from '../shared/sim';
import { queueWardrobeShots } from './icons';

/** One person in a bare studio: what the wardrobe shows where the live island does not run. */
export class DollView {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  private kit: OperatorKit;
  private op: Operator | null = null;
  private look: Look = -1;
  private raf = 0;
  private last = 0;
  private dead = false;
  private yaw = 0.35;
  spin = 0.35;
  /** 0 the whole figure, 1 head and shoulders */
  close = 0;
  private near = 0;
  constructor(private canvas: HTMLCanvasElement, A: BrAssets) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    // evening light: warm key from the left, cool sky, a rim to lift dark clothes off the background
    const sky = new THREE.Scene();
    sky.add(new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, vertexShader: 'varying vec3 p; void main() { p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 p; void main() { vec3 c = mix(vec3(0.16, 0.13, 0.10), vec3(0.42, 0.52, 0.66), smoothstep(-0.2, 0.5, p.y)); c += vec3(2.4, 1.6, 0.9) * pow(max(0.0, dot(p, normalize(vec3(-0.7, 0.35, 0.6)))), 24.0); gl_FragColor = vec4(c, 1.0); }',
    })));
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(sky, 0.02).texture;
    this.scene.environmentIntensity = 0.9;
    pm.dispose();
    const key = new THREE.DirectionalLight(0xffe3bd, 2.6);
    key.position.set(-2.4, 3.2, 3.4);
    const rim = new THREE.DirectionalLight(0xbfd6ff, 2.2);
    rim.position.set(2.2, 2.6, -3);
    this.scene.add(key, rim);
    const spot = document.createElement('canvas');
    spot.width = spot.height = 128;
    const g = spot.getContext('2d')!;
    const f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    f.addColorStop(0, 'rgba(0,0,0,.62)');
    f.addColorStop(0.45, 'rgba(0,0,0,.3)');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(spot), transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.004;
    this.scene.add(floor);
    this.kit = new OperatorKit(A, () => {}, makeNoiseTexture());
    this.kit.ground = () => 0;
    try {
      queueWardrobeShots(r, this.kit, () => this.dead);
    } catch (e) {
      console.warn('queueWardrobeShots (doll) failed', e);
    }
  }
  show(look: Look) {
    if (look === this.look) return;
    this.look = look;
    if (this.op) {
      this.scene.remove(this.op.root);
      this.op.dispose();
    }
    this.op = new Operator(this.kit, look);
    this.scene.add(this.op.root);
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    if (now - this.last < 30) return; // thirty pictures a second are enough for somebody standing still
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h || !this.op) return;
    const pr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(w * pr) || this.canvas.height !== Math.round(h * pr)) {
      this.r.setPixelRatio(pr);
      this.r.setSize(w, h, false);
    }
    this.yaw += (this.spin - this.yaw) * Math.min(1, dt * 9);
    this.near += (this.close - this.near) * Math.min(1, dt * 6);
    const t = now / 1000;
    const st: OperatorState = {
      x: 0, y: 0, z: 0, yaw: Math.PI + this.yaw, pitch: 0.02, vx: 0, vz: 0, stance: 0, mode: MODE.ground, ads: false, reloading: false, using: false, swim: false, grounded: true,
      gun: 'ac5', att: 0, vest: 0, helmet: 0, bag: 0, plant: false, rest: true, gaze: Math.sin(t * 0.4) * (0.12 - 0.07 * this.near) - this.yaw * 0.16,
    };
    this.op.update(st, dt, true);
    const c = this.cam;
    c.aspect = w / h;
    // the whole figure has to fit, however narrow the box
    const tall = 2.0 + (0.50 - 2.0) * this.near;
    const half = Math.tan((c.fov * Math.PI) / 360);
    const d = Math.max(tall / 2 / half, (1.15 - 0.55 * this.near) / 2 / (half * c.aspect));
    const y = 0.93 + (1.575 - 0.93) * this.near;
    c.position.set(0, y + 0.12, d);
    c.lookAt(0, y, 0);
    c.updateProjectionMatrix();
    this.r.render(this.scene, c);
  };
  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.op?.dispose();
    this.kit.avatar.release();
    this.r.dispose();
    this.r.forceContextLoss();
  }
}
