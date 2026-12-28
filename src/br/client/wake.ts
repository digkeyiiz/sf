import * as THREE from 'three';
import { clamp } from '../shared/rng';
import type { BrUniforms } from './materials';

const BOATS = 9;
const N = 30;
/** Seconds the churned water stays white, and metres between two marks. */
const LIFE = 11;
const GAP = 2.4;
/** The blades turn this far behind the middle of the hull. */
const BLADES = 6.6;
/** Waves off a hull spread in a wedge of nineteen and a half degrees to each side, whatever its size or speed (Kelvin 1887). */
const WEDGE = 0.354;

interface Mark { x: number; z: number; rx: number; rz: number; t: number; v: number }
interface Trail { id: number; marks: Mark[]; far: number }
export interface Hull { id: number; type: number; x: number; z: number; yaw: number; v: number; dead: boolean }

/**
 * What a boat leaves on the water: a band of foam from the propeller that breaks up as it ages, and two arms of small waves
 * running outwards. One mesh for every boat, a strip per trail that follows the way it really went, turns included.
 */
export class Wakes {
  readonly mesh: THREE.Mesh;
  private trails: Trail[] = [];
  private pos = new Float32Array(BOATS * N * 3 * 3);
  private at = new Float32Array(BOATS * N * 3 * 4);
  private geo = new THREE.BufferGeometry();

  constructor(U: BrUniforms) {
    const idx: number[] = [];
    for (let b = 0; b < BOATS; b++) for (let i = 0; i < N - 1; i++) for (const k of [0, 1]) {
      const a = (b * N + i) * 3 + k;
      idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
    }
    this.geo.setIndex(idx);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('aW', new THREE.BufferAttribute(this.at, 4).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...U },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -8,
      // lies on the same swell as the sea in materials.ts
      vertexShader: /* glsl */ `attribute vec4 aW; varying vec4 vS; varying vec2 vP; uniform float uTime; uniform vec3 uWind;
        void main(){ vec3 w = position; float s = 1.0 + max(0.0, uWind.z - 1.0) * 1.45;
          w.y = 0.035 + (sin(w.x * 0.05 + uTime * (0.8 + max(0.0, uWind.z - 1.0) * 0.4)) * 0.06 + sin(w.z * 0.07 + uTime * 0.6) * 0.05) * s;
          vS = aW; vP = w.xz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      // vS: metres off the middle line, metres behind the boat, age 0..1, how hard the boat ran there
      fragmentShader: /* glsl */ `precision highp float; varying vec4 vS; varying vec2 vP; uniform sampler2D uNoise; uniform float uTime; uniform vec3 uSunDir; uniform float uOver;
        void main(){
          float x = abs(vS.x), s = vS.y, k = vS.w, old = vS.z, b = s - ${BLADES.toFixed(1)};
          float n = texture2D(uNoise, vP / 3.1 + uTime * 0.013).r * 0.55 + texture2D(uNoise, vP / 0.9 - uTime * 0.021).g * 0.45;
          // the churned band: solid right behind the blades, then holes, then threads
          float band = 1.0 - smoothstep(0.5, 1.0, x / (0.42 + 0.17 * sqrt(max(b, 0.0)))) * smoothstep(0.0, 0.8, b);
          float churn = band * smoothstep(0.30 + 0.34 * old, 0.62 + 0.30 * old, n + 0.30 * exp(-max(b, 0.0) / 5.0)) * (1.0 - old);
          // aerated water below the foam: a paler, greener stripe
          float pale = band * (1.0 - old) * 0.30;
          // the arms: short crests, one after another, along the edge of the wedge
          float edge = 0.55 + (s + 2.0) * ${WEDGE.toFixed(3)};
          float arm = exp(-pow((x - edge * 0.93) / (0.22 + s * 0.035), 2.0));
          float crest = smoothstep(0.35, 0.95, sin((s * 0.82 + x * 0.57) * 2.1 - uTime * 0.6) * 0.5 + 0.5);
          float foamA = arm * crest * smoothstep(0.36, 0.60, n) * exp(-s / 16.0) * smoothstep(0.25, 0.8, k);
          float ridge = arm * (crest - 0.45) * exp(-s / 26.0) * 0.5;
          float day = max(uSunDir.y, 0.05) * 1.6 * (1.0 - 0.45 * uOver);
          float foam = clamp((churn + foamA * 1.25) * k, 0.0, 1.0);
          vec3 c = mix(vec3(0.16, 0.40, 0.38) * (0.8 + ridge), vec3(0.86, 0.90, 0.90) * 1.6, foam) * day;
          float a = clamp(max(foam * 0.92, (pale + abs(ridge) * 0.35) * k), 0.0, 0.92);
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
  }

  update(boats: Hull[], cx: number, cz: number, t: number) {
    for (const b of boats) {
      let T = this.trails.find((q) => q.id === b.id);
      const v = b.dead ? 0 : Math.abs(b.v);
      if (!T) {
        if (v < 1 || (b.x - cx) ** 2 + (b.z - cz) ** 2 > 300 ** 2) continue;
        if (this.trails.length >= BOATS) {
          // the furthest one makes room
          this.trails.sort((p, q) => p.far - q.far);
          this.trails.pop();
        }
        this.trails.push((T = { id: b.id, marks: [], far: 0 }));
      }
      T.far = Math.hypot(b.x - cx, b.z - cz);
      const back = Math.sign(b.v || 1);
      const [fx, fz] = [-Math.sin(b.yaw) * back, -Math.cos(b.yaw) * back];
      const m: Mark = { x: b.x, z: b.z, rx: -fz, rz: fx, t, v };
      const [first, second] = T.marks;
      if (first && Math.hypot(first.x - b.x, first.z - b.z) > 25) T.marks.length = 0;
      // the newest mark rides along with the boat until it is far enough from the one before
      if (second && Math.hypot(second.x - b.x, second.z - b.z) < GAP) T.marks[0] = m;
      else if (v > 0.4 || !first) T.marks.unshift(m);
      if (T.marks.length > N) T.marks.length = N;
    }
    this.trails = this.trails.filter((T) => T.marks.length && t - T.marks[0].t < LIFE);
    this.mesh.visible = this.trails.length > 0;
    if (!this.mesh.visible) return;
    this.pos.fill(0);
    this.at.fill(0);
    this.trails.forEach((T, q) => {
      let s = 0;
      for (let i = 0; i < N; i++) {
        const m = T.marks[Math.min(i, T.marks.length - 1)];
        if (i && i < T.marks.length) s += Math.hypot(m.x - T.marks[i - 1].x, m.z - T.marks[i - 1].z);
        const age = clamp((t - m.t) / LIFE, 0, 1);
        const end = i >= T.marks.length - 1 && T.marks.length < N ? 0 : 1;
        const k = clamp((m.v - 0.8) / 7, 0, 1) * end * (i === N - 1 ? 0 : 1);
        const w = 0.8 + (s + 2) * WEDGE * 1.12;
        for (const u of [-1, 0, 1]) {
          const o = (q * N + i) * 3 + u + 1;
          this.pos[o * 3] = m.x + m.rx * w * u;
          this.pos[o * 3 + 2] = m.z + m.rz * w * u;
          this.at.set([w * u, s, age, k], o * 4);
        }
      }
    });
    this.geo.setDrawRange(0, this.trails.length * (N - 1) * 12);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.aW.needsUpdate = true;
  }

  dispose() {
    this.geo.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.removeFromParent();
  }
}
