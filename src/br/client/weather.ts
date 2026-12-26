import * as THREE from 'three';
import { weatherIdFor, type WeatherId } from '../shared/sky';
import type { BrUniforms } from './materials';
import { WIND_DIR } from './wind';

export type { WeatherId };
export interface Weather {
  id: WeatherId;
  name: string;
  sun: number; // colour
  power: number;
  haze: number;
  density: number;
  tint: [number, number, number];
  over: number; // cloud cover 0..1
  wet: number;
  env: number;
  sat: number;
  /** 1 by day; how much of the sky's light is left at night */
  dim?: number;
}
export const WEATHERS: Record<WeatherId, Weather> = {
  clear: { id: 'clear', name: 'แดดบ่าย', sun: 0xffeed9, power: 5.4, haze: 0, density: 0.00034, tint: [1, 1, 1], over: 0, wet: 0, env: 0.85, sat: 1.04 },
  golden: { id: 'golden', name: 'แดดเย็น', sun: 0xffc489, power: 5.0, haze: 0xd3b394, density: 0.00046, tint: [1.12, 0.93, 0.8], over: 0, wet: 0, env: 0.8, sat: 1.06 },
  mist: { id: 'mist', name: 'หมอกเช้า', sun: 0xfff0de, power: 3.1, haze: 0xc6cfd3, density: 0.0052, tint: [0.98, 1.0, 1.02], over: 0.5, wet: 0.25, env: 1.05, sat: 0.94 },
  rain: { id: 'rain', name: 'ฝนตก', sun: 0xd4dde6, power: 0.95, haze: 0x8d9aa3, density: 0.0015, tint: [0.92, 0.97, 1.04], over: 0.9, wet: 1, env: 1.55, sat: 0.9 },
  // only in the overrun town; no seed brings it to the island
  night: { id: 'night', name: 'กลางคืน', sun: 0x9db8e6, power: 1.0, haze: 0x10151c, density: 0.0078, tint: [0.72, 0.86, 1.14], over: 0.5, wet: 0.35, env: 1.4, sat: 0.84, dim: 0.085 },
};

export const weatherFor = (seed: number): Weather => WEATHERS[weatherIdFor(seed)];

const MAX_BOLT_QUADS = 24;

/** Wind-coupled rain streaks around the camera (dry under roofs) plus a procedural 3D forked lightning bolt. */
export class Rain {
  mesh: THREE.Mesh;
  bolt: THREE.Mesh;
  private uAmt = { value: 0 };
  private boltAlpha = { value: 0 };
  private boltPos: THREE.BufferAttribute;
  private flashT = -1;
  private next = 8;
  onThunder: ((delay: number, near: number) => void) | null = null;
  constructor(U: BrUniforms, n: number) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Float32Array(n * 4);
    for (let i = 0; i < s.length; i++) s[i] = Math.random();
    g.setAttribute('iS', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = n;
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCam: U.uCam, uBlock: U.uBlock, uHeight: U.uHeight, uHaze: U.uHaze, uWind: U.uWind, uAmt: this.uAmt },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `attribute vec4 iS; uniform float uTime, uAmt; uniform vec3 uCam, uWind; uniform sampler2D uBlock; uniform sampler2D uHeight; varying float vA; varying float vY;
        void main(){
          float vis = smoothstep(iS.w * 0.88, iS.w * 0.88 + 0.14, uAmt);
          vec3 B = vec3(28.0, 18.0, 28.0);
          float gust = 0.82 + 0.36 * sin(uTime * 0.85 + iS.x * 6.2832);
          float windS = (1.5 + uWind.z * 2.65) * gust;
          vec3 vel = vec3(${WIND_DIR[0]} * windS, -16.5 - iS.w * 5.5 - uAmt * 3.0, ${WIND_DIR[1]} * windS);
          vec3 p = iS.xyz * B + vel * uTime; p = mod(p - uCam + B * 0.5, B) - B * 0.5 + uCam;
          vec2 uv = (p.xz + 1024.0) / 2048.0; float dry = texture2D(uBlock, uv).r; float ground = max(0.0, texture2D(uHeight, (uv * 1024.0 + 0.5) / 1025.0).r);
          vec3 up = normalize(-vel); vec3 V = normalize(uCam - p); vec3 side = normalize(cross(up, V));
          float d = distance(p, uCam);
          float w = (0.0022 + d * 0.00072) * (0.9 + uAmt * 0.45);
          float len = (0.38 + iS.w * 0.46) * (0.78 + uAmt * 0.58 + uWind.z * 0.08);
          vec3 q = p + side * position.x * w + up * position.y * len;
          vA = vis * (1.0 - smoothstep(10.0, 14.0, d)) * smoothstep(1.1, 3.0, d) * (1.0 - step(0.3, dry)) * step(ground - 0.25, p.y);
          vY = position.y;
          gl_Position = vis > 0.01 ? projectionMatrix * viewMatrix * vec4(q, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform vec3 uHaze; uniform float uAmt; varying float vA; varying float vY;
        void main(){ float a = vA * (0.22 + 0.22 * uAmt) * (1.0 - vY * 0.72); if (a < 0.004) discard; gl_FragColor = vec4(mix(uHaze * 1.25, vec3(0.84, 0.91, 0.96), 0.35), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 18;
    this.mesh.visible = false;

    // Pre-allocated 3D ribbon geometry for forked lightning bolts (zero runtime allocations)
    const bg = new THREE.BufferGeometry();
    const pos = new Float32Array(MAX_BOLT_QUADS * 4 * 3);
    const uv = new Float32Array(MAX_BOLT_QUADS * 4 * 2);
    const idx = new Uint16Array(MAX_BOLT_QUADS * 6);
    for (let i = 0; i < MAX_BOLT_QUADS; i++) {
      uv[i * 8 + 0] = 0; uv[i * 8 + 1] = 0;
      uv[i * 8 + 2] = 1; uv[i * 8 + 3] = 0;
      uv[i * 8 + 4] = 0; uv[i * 8 + 5] = 1;
      uv[i * 8 + 6] = 1; uv[i * 8 + 7] = 1;
      const v = i * 4;
      idx[i * 6 + 0] = v; idx[i * 6 + 1] = v + 1; idx[i * 6 + 2] = v + 2;
      idx[i * 6 + 3] = v + 1; idx[i * 6 + 4] = v + 3; idx[i * 6 + 5] = v + 2;
    }
    this.boltPos = new THREE.BufferAttribute(pos, 3);
    bg.setAttribute('position', this.boltPos);
    bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    bg.setIndex(new THREE.BufferAttribute(idx, 1));
    const bm = new THREE.ShaderMaterial({
      uniforms: { uAlpha: this.boltAlpha },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uAlpha; varying vec2 vUv;
        void main(){
          float x = abs(vUv.x - 0.5) * 2.0;
          float core = smoothstep(0.45, 0.0, x);
          float halo = smoothstep(1.0, 0.0, x) * 0.55;
          float a = (core + halo) * uAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(mix(vec3(0.55, 0.78, 1.0), vec3(1.0, 1.0, 1.0), core) * (2.6 * a), a);
        }`,
    });
    this.bolt = new THREE.Mesh(bg, bm);
    this.bolt.frustumCulled = false;
    this.bolt.renderOrder = 17;
    this.bolt.visible = false;
  }

  private buildBolt(cx: number, cz: number, stormYaw?: number) {
    const dist = 260 + Math.random() * 280;
    const baseAng = stormYaw !== undefined ? stormYaw + (Math.random() - 0.5) * 1.1 : Math.random() * Math.PI * 2;
    const bx = cx + Math.sin(baseAng) * dist;
    const bz = cz + Math.cos(baseAng) * dist;
    // Perpendicular vector so the ribbon faces the viewer wide-on
    const px = Math.cos(baseAng);
    const pz = -Math.sin(baseAng);
    const arr = this.boltPos.array as Float32Array;
    let q = 0;
    const pushSeg = (ax: number, ay: number, az: number, ex: number, ey: number, ez: number, w0: number, w1: number) => {
      if (q >= MAX_BOLT_QUADS) return;
      const o = q * 12;
      arr[o + 0] = ax - px * w0; arr[o + 1] = ay; arr[o + 2] = az - pz * w0;
      arr[o + 3] = ax + px * w0; arr[o + 4] = ay; arr[o + 5] = az + pz * w0;
      arr[o + 6] = ex - px * w1; arr[o + 7] = ey; arr[o + 8] = ez - pz * w1;
      arr[o + 9] = ex + px * w1; arr[o + 10] = ey; arr[o + 11] = ez + pz * w1;
      q++;
    };
    const mainSegs = 14;
    let x = bx;
    let y = 320;
    let z = bz;
    const forks: Array<[number, number, number, number]> = [];
    for (let i = 0; i < mainSegs; i++) {
      const t0 = i / mainSegs;
      const t1 = (i + 1) / mainSegs;
      const nx = x + (Math.random() - 0.5) * 34;
      const nz = z + (Math.random() - 0.5) * 34;
      const ny = 320 - t1 * 308;
      const w0 = 6.2 * (1 - t0 * 0.65);
      const w1 = 6.2 * (1 - t1 * 0.65);
      pushSeg(x, y, z, nx, ny, nz, w0, w1);
      if (i === 4 || i === 8) forks.push([nx, ny, nz, i === 4 ? 1 : -1]);
      x = nx; y = ny; z = nz;
    }
    for (const [fx0, fy0, fz0, dir] of forks) {
      let fx = fx0; let fy = fy0; let fz = fz0;
      for (let j = 0; j < 4; j++) {
        const nx = fx + dir * px * (10 + Math.random() * 14) + (Math.random() - 0.5) * 14;
        const nz = fz + dir * pz * (10 + Math.random() * 14) + (Math.random() - 0.5) * 14;
        const ny = fy - (22 + Math.random() * 16);
        pushSeg(fx, fy, fz, nx, ny, nz, 2.2 * (1 - j * 0.2), 2.2 * (1 - (j + 1) * 0.2));
        fx = nx; fy = ny; fz = nz;
      }
    }
    while (q < MAX_BOLT_QUADS) pushSeg(0, -900, 0, 0, -900, 0, 0, 0);
    this.boltPos.needsUpdate = true;
  }

  /** Returns extra light 0..1 while lightning is flashing. `amount` ramps smoothly from 0 (dry) to 1 (downpour). */
  update(dt: number, amount: number | boolean, high: boolean, cam?: THREE.Vector3, stormYaw?: number): number {
    const target = typeof amount === 'boolean' ? (amount ? 1 : 0) : Math.max(0, Math.min(1, amount));
    this.uAmt.value += (target - this.uAmt.value) * Math.min(1, dt * 2.2);
    this.mesh.visible = this.uAmt.value > 0.01 && !high;
    if (target < 0.22) {
      this.bolt.visible = false;
      return 0;
    }
    this.next -= dt * (0.75 + target * 0.7);
    if (this.next < 0) {
      this.next = 12 + Math.random() * 24;
      this.flashT = 0;
      const near = Math.random();
      if (cam) this.buildBolt(cam.x, cam.z, stormYaw);
      this.onThunder?.(0.4 + (1 - near) * 3.8, near);
    }
    if (this.flashT < 0) {
      this.bolt.visible = false;
      return 0;
    }
    this.flashT += dt;
    const t = this.flashT;
    if (t > 0.52) {
      this.flashT = -1;
      this.bolt.visible = false;
      return 0;
    }
    const f = t < 0.07 ? 1 : t < 0.13 ? 0.15 : t < 0.21 ? 0.85 : Math.max(0, (0.52 - t) * 1.4);
    this.boltAlpha.value = f;
    this.bolt.visible = !!cam && !high && f > 0.04;
    return f;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.bolt.geometry.dispose();
    (this.bolt.material as THREE.Material).dispose();
  }
}
