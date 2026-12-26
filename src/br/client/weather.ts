import * as THREE from 'three';
import { weatherIdFor, type WeatherId } from '../shared/sky';
import type { BrUniforms } from './materials';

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

/** Falling streaks in a box that travels with the camera; building footprints stay dry. */
export class Rain {
  mesh: THREE.Mesh;
  private flashT = -1;
  private next = 9;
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
      uniforms: { uTime: U.uTime, uCam: U.uCam, uBlock: U.uBlock, uHeight: U.uHeight, uHaze: U.uHaze },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `attribute vec4 iS; uniform float uTime; uniform vec3 uCam; uniform sampler2D uBlock; uniform sampler2D uHeight; varying float vA; varying float vY;
        void main(){
          vec3 B = vec3(26.0, 17.0, 26.0); vec3 vel = vec3(1.9, -17.0 - iS.w * 5.0, 1.1);
          vec3 p = iS.xyz * B + vel * uTime; p = mod(p - uCam + B * 0.5, B) - B * 0.5 + uCam;
          vec2 uv = (p.xz + 1024.0) / 2048.0; float dry = texture2D(uBlock, uv).r; float ground = max(0.0, texture2D(uHeight, (uv * 1024.0 + 0.5) / 1025.0).r);
          vec3 up = normalize(-vel); vec3 V = normalize(uCam - p); vec3 side = normalize(cross(up, V));
          float d = distance(p, uCam); float w = 0.0022 + d * 0.0007;
          vec3 q = p + side * position.x * w + up * position.y * (0.42 + iS.w * 0.4);
          vA = (1.0 - smoothstep(9.0, 13.0, d)) * smoothstep(1.2, 3.2, d) * (1.0 - step(0.3, dry)) * step(ground - 0.2, p.y); vY = position.y;
          gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
      fragmentShader: `uniform vec3 uHaze; varying float vA; varying float vY;
        void main(){ float a = vA * 0.34 * (1.0 - vY * 0.75); if (a < 0.004) discard; gl_FragColor = vec4(uHaze * 1.35, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 18;
    this.mesh.visible = false;
  }
  /** Returns extra light 0..1 while lightning is flashing. */
  update(dt: number, active: boolean, high: boolean): number {
    this.mesh.visible = active && !high;
    if (!active) return 0;
    this.next -= dt;
    if (this.next < 0) {
      this.next = 16 + Math.random() * 34;
      this.flashT = 0;
      const near = Math.random();
      this.onThunder?.(0.5 + (1 - near) * 4, near);
    }
    if (this.flashT < 0) return 0;
    this.flashT += dt;
    const t = this.flashT;
    if (t > 0.5) this.flashT = -1;
    return t < 0.07 ? 1 : t < 0.13 ? 0.15 : t < 0.2 ? 0.8 : Math.max(0, 0.5 - t);
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
