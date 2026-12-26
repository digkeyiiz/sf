import * as THREE from 'three';
import type { CSM } from 'three/addons/csm/CSM.js';
import { Noise2 } from '../shared/rng';
import { crown, type World } from '../shared/world';
import type { BrAssets } from './assets';
import { patch, type BrUniforms } from './materials';

/**
 * Limestone towers. Each one is a cluster of pillars that also serve as colliders; here every pillar gets bulges, ledges, a
 * notch where the tide gnaws at it and a rounded head, and a stone that water has streaked for a very long time.
 */
export interface KarstChunk { mesh: THREE.Mesh; lods: THREE.BufferGeometry[]; x: number; z: number; r: number }

export function buildKarsts(world: World, mat: THREE.Material): KarstChunk[] {
  const n = new Noise2(4177);
  const P = world.pillars;
  const groups = new Map<number, number[]>();
  for (let i = 0; i < P.length; i += 6) {
    const k = Math.floor(P[i + 5] / 16);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(i);
  }
  const out: KarstChunk[] = [];
  // the same rock three times, each with a quarter of the triangles of the one before
  const cut = (list: number[], k: number) => {
    const pos: number[] = [];
    const idx: number[] = [];
    let cx = 0;
    let cz = 0;
    let far = 0;
    list.forEach((i, first) => {
      const x = P[i];
      const z = P[i + 1];
      const R = P[i + 2];
      const top = P[i + 4];
      const sd = P[i + 5] * 0.37;
      if (!first) {
        cx = x;
        cz = z;
      }
      far = Math.max(far, Math.hypot(x - cx, z - cz) + R * 1.2);
      const foot = world.heightAt(x, z) < -0.4 ? -9 : world.heightAt(x, z) - 6;
      const seg = Math.max(k > 1 ? 10 : 18, Math.round(Math.min(52, (R * 6.283) / 2.6) / k));
      const rows = Math.max(k > 1 ? 6 : 9, Math.round((top - foot) / 3 / k));
      const dome = Math.max(3, Math.round(6 / k));
      const v0 = pos.length / 3;
      const wet = world.heightAt(x, z) < 0.8;
      for (let r = 0; r <= rows + dome - 1; r++) for (let s = 0; s < seg; s++) {
        const a = (s / seg) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const up = r <= rows;
        const t = up ? r / rows : 1;
        const u = up ? 1 : 1 - (r - rows) / dome;
        const y = foot + (top - foot) * t;
        const big = n.fbm(ca * R * 0.055 + sd * 3.7, sa * R * 0.055 + y * 0.028, 3);
        const small = n.fbm(ca * R * 0.21 + sd, sa * R * 0.21 + y * 0.12 + 40, 3);
        // softer beds are washed out, the harder ones stand forward as ledges
        const bed = Math.sin(y * 0.44 + big * 5 + sd) * 0.5 + Math.sin(y * 0.17 + sd * 2 + small * 3) * 0.8;
        let q = R * (1 + big * 0.17 * Math.min(1, t * 2.4)) + small * 1.7 * Math.min(1, t * 3) + bed * 0.62 * Math.min(1, t * 3);
        if (wet) q -= Math.exp(-((y - 0.9) ** 2) / 2.2) * Math.min(1.6, R * 0.13);
        else q = Math.max(q, R * 0.985 * (y < world.heightAt(x + ca * R, z + sa * R) + 3 ? 1 : 0));
        // the shoulder rolls over into the dome
        q *= 1 - 0.1 * Math.max(0, t - 0.86) / 0.14;
        const d = q * u;
        const cap = up ? 0 : crown(R, Math.min(R, d * 1.02)) + n.at(ca * d * 0.2 + sd, sa * d * 0.2) * 1.1;
        pos.push(x + ca * d, y + cap, z + sa * d);
      }
      const last = pos.length / 3;
      pos.push(x, top + crown(R, 0) + 0.4, z);
      const R1 = rows + dome - 1;
      for (let r = 0; r < R1; r++) for (let s = 0; s < seg; s++) {
        const a = v0 + r * seg + s;
        const b = v0 + r * seg + ((s + 1) % seg);
        idx.push(a, a + seg, b, b, a + seg, b + seg);
      }
      for (let s = 0; s < seg; s++) idx.push(v0 + R1 * seg + s, last, v0 + R1 * seg + ((s + 1) % seg));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return { g, cx, cz, far };
  };
  for (const list of groups.values()) {
    const l = [1, 2, 4].map((k) => cut(list, k));
    const m = new THREE.Mesh(l[0].g, mat);
    m.castShadow = m.receiveShadow = true;
    m.renderOrder = 1;
    out.push({ mesh: m, lods: l.map((q) => q.g), x: l[0].cx, z: l[0].cz, r: l[0].far });
  }
  return out;
}

export function karstMaterial(A: BrAssets, U: BrUniforms, csm: CSM | null): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
  const rep = (s: string, a: string, b: string) => {
    if (!s.includes(a)) throw new Error('shader chunk missing: ' + a);
    return s.replace(a, b);
  };
  patch(m, csm, 'br-karst', (s) => {
    Object.assign(s.uniforms, U, { uTC: { value: A.terrainColor }, uTN: { value: A.terrainNormal } });
    s.vertexShader = rep(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;');
    s.vertexShader = rep(s.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\nvWp = position; vWn = normal;');
    s.fragmentShader = rep(s.fragmentShader, '#include <common>', `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uTC; uniform sampler2DArray uTN; uniform sampler2D uNoise; uniform float uWet; varying vec3 vWp; varying vec3 vWn; float brAo; float brRo;`);
    s.fragmentShader = rep(s.fragmentShader, '#include <map_fragment>', `
      vec3 wn = normalize(vWn), an = pow(abs(wn), vec3(4.0)); an /= an.x + an.y + an.z;
      float along = abs(wn.x) > abs(wn.z) ? vWp.z : vWp.x, steep = 1.0 - smoothstep(0.35, 0.8, wn.y);
      vec3 c = vec3(0.0), nm = vec3(0.0);
      for (int i = 0; i < 2; i++) { float sc = i == 0 ? 0.21 : 0.052, k = i == 0 ? 0.55 : 0.45;
        c += k * (texture(uTC, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTC, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTC, vec3(vWp.xy * sc, 4.0)).rgb * an.z);
        nm += k * (texture(uTN, vec3(vWp.zy * sc, 4.0)).rgb * an.x + texture(uTN, vec3(vWp.xz * sc, 4.0)).rgb * an.y + texture(uTN, vec3(vWp.xy * sc, 4.0)).rgb * an.z); }
      float g = dot(c, vec3(0.33));
      vec4 n1 = texture2D(uNoise, vec2(along, vWp.y * 0.35) / 46.0), n2 = texture2D(uNoise, vec2(along * 0.105, vWp.y * 0.0065) + 0.2), n3 = texture2D(uNoise, vec2(along, vWp.y) / 13.0 + 0.6);
      // pale limestone, grey where algae took hold, rust where iron seeps out, black runs under every ledge
      vec3 col = mix(vec3(0.60, 0.575, 0.52), vec3(0.40, 0.395, 0.375), smoothstep(0.35, 0.72, n1.r));
      col = mix(col, vec3(0.66, 0.46, 0.27), smoothstep(0.56, 0.80, n1.g) * smoothstep(0.35, 0.65, n2.b) * 0.75 * steep);
      col *= 0.42 + 1.75 * g; col *= 0.80 + 0.42 * n3.r;
      float runs = smoothstep(0.50, 0.74, n2.r) * steep; col = mix(col, col * vec3(0.30, 0.30, 0.31), runs * 0.85);
      float crack = smoothstep(0.020, 0.003, abs(texture2D(uNoise, vec2(along * 0.034, vWp.y * 0.004) + 0.71).a - 0.5)) * steep * smoothstep(0.45, 0.6, n1.a); col *= 1.0 - 0.55 * crack;
      float green = smoothstep(0.06, 0.45, wn.y + (n3.g - 0.5) * 0.8) + smoothstep(0.50, 0.72, n1.b * 0.6 + n3.a * 0.4) * 0.62 * steep; col = mix(col, vec3(0.085, 0.115, 0.038) * (0.6 + 0.9 * n3.b), clamp(green, 0.0, 1.0) * 0.92);
      float tide = 1.0 - smoothstep(0.5, 2.3, vWp.y + (n3.r - 0.5) * 1.2); col = mix(col, col * vec3(0.24, 0.23, 0.20), tide);
      brAo = mix(0.55, 1.0, smoothstep(-0.55, 0.25, wn.y)) * (1.0 - 0.4 * crack); brRo = mix(0.92, 0.45, max(tide * 0.8, uWet * 0.6));
      col *= mix(1.0, 0.7, uWet); diffuseColor.rgb = col;`);
    s.fragmentShader = rep(s.fragmentShader, '#include <roughnessmap_fragment>', 'float roughnessFactor = brRo;');
    s.fragmentShader = rep(s.fragmentShader, '#include <normal_fragment_maps>', `vec2 rn = nm.rg * 2.0 - 1.0;
      vec3 tw = an.x > an.y && an.x > an.z ? vec3(0.0, rn.y, rn.x) : an.y > an.z ? vec3(rn.x, 0.0, rn.y) : vec3(rn.x, rn.y, 0.0);
      normal = normalize((viewMatrix * vec4(normalize(wn + tw * 1.5), 0.0)).xyz);`);
    s.fragmentShader = rep(s.fragmentShader, '#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= brAo; reflectedLight.indirectSpecular *= brAo * 0.5;');
  }, 1);
  return m;
}
