import * as THREE from 'three';
import { DISTRICTS, districtAt } from '../shared/island';
import { stormOver, type Zone } from '../shared/storm';
import { outline } from './mapImage';

/** Curtains of rain along every border between open ground and districts the monsoon has taken. */
export class StormView {
  mesh: THREE.Mesh;
  /** 0 to 1: how deep in the storm the camera is */
  under = 0;
  private key = '';
  private U = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Color() }, uIn: { value: 0 } };
  constructor() {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.U,
      vertexShader: 'attribute float aU; varying vec3 vW; varying float vU; void main(){ vW = position; vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vW; varying float vU; uniform float uT, uIn; uniform vec3 uCam, uHaze;
        float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
        float streak(vec2 p, float w, float v){ float c = floor(p.x / w), f = fract(p.x / w) - 0.5; float r = h1(c); float y = p.y * (0.05 + r * 0.03) + uT * v * (0.8 + r * 0.5) + r * 17.0;
          return smoothstep(0.5, 0.05, abs(f)) * smoothstep(0.35, 0.95, sin(y * 6.2832) * 0.5 + 0.5) * (0.4 + 0.6 * h1(c + 3.7)); }
        void main(){
          float d = distance(vW, uCam), y = vW.y;
          // slanting sheets: broad ones far away, single streaks close by
          vec2 p = vec2(vU + y * 0.17, y);
          float broad = 0.55 + 0.45 * sin(p.x * 0.021 + sin(p.x * 0.007 + uT * 0.12) * 2.0) * sin(p.x * 0.055 - uT * 0.23);
          float fine = streak(p, 1.7, 1.25) * smoothstep(150.0, 20.0, d) + streak(p + 31.0, 6.0, 0.7) * smoothstep(700.0, 80.0, d) * 0.8;
          float top = smoothstep(330.0, 120.0, y), foot = smoothstep(9.0, 0.0, y - 0.0);
          float a = (0.34 + 0.34 * broad + fine * 0.28 + foot * 0.12) * top;
          a *= smoothstep(1.0, 14.0, d) * mix(1.0, 0.45, uIn);
          vec3 c = mix(uHaze * 0.34, uHaze * 0.78, clamp(fine * 0.9 + broad * 0.22 + foot * 0.3, 0.0, 1.0));
          gl_FragColor = vec4(c, clamp(a, 0.0, 0.86));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m);
    this.mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    this.mesh.geometry.setAttribute('aU', new THREE.Float32BufferAttribute(new Float32Array(4), 1));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 15;
    this.mesh.visible = false;
  }
  private build(z: Zone) {
    const pos: number[] = [];
    const u: number[] = [];
    const idx: number[] = [];
    const wall = (ax: number, az: number, bx: number, bz: number) => {
      const L = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(L / 60));
      const base = Math.round((ax * 0.7 + az) * 0.5);
      for (let i = 0; i < n; i++) {
        const k = pos.length / 3;
        for (const t of [i / n, (i + 1) / n]) for (const y of [-2, 340]) {
          pos.push(ax + (bx - ax) * t, y, az + (bz - az) * t);
          u.push(base + L * t);
        }
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    };
    for (let i = 0; i < DISTRICTS.length; i++) {
      if ((z.shut >> i) & 1) continue;
      const { pts, side } = outline(i);
      pts.forEach((p, n) => {
        const q = pts[(n + 1) % pts.length];
        if (z.k < 1) wall(z.x + (p[0] - z.x) * z.k, z.z + (p[1] - z.z) * z.k, z.x + (q[0] - z.x) * z.k, z.z + (q[1] - z.z) * z.k);
        else if (side[n] >= 0 && (z.shut >> side[n]) & 1) wall(p[0], p[1], q[0], q[1]);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1));
    g.setIndex(idx);
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
    this.mesh.visible = pos.length > 0;
  }
  update(z: Zone, cam: THREE.Vector3, t: number, dt: number, haze: THREE.Color) {
    if (z.ring) return;
    const key = `${z.shut}:${z.k < 1 ? Math.round(z.k * 400) : 1}`;
    if (key !== this.key) {
      this.key = key;
      this.build(z);
    }
    const on = (z.shut || z.k < 1) && stormOver(z, cam.x, cam.z) ? 1 : 0;
    this.under += (on - this.under) * Math.min(1, dt * 1.6);
    this.U.uT.value = t;
    this.U.uCam.value.copy(cam);
    this.U.uHaze.value.copy(haze);
    this.U.uIn.value = this.under;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
export const districtName = (x: number, z: number) => DISTRICTS[districtAt(x, z)].name;
