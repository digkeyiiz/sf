import * as THREE from 'three';
import { AURAS, type AuraStyle } from '../shared/avatar';
import type { GunId } from '../shared/items';

/** Shared shader clock driven every frame by Operator / ViewModel / Studio. */
export const AURA_TIME = { value: 0 };

export function tickAuraTime(nowSec?: number) {
  AURA_TIME.value = nowSec ?? performance.now() * 0.001;
}

export interface AuraVisual {
  style: AuraStyle;
  styleId: number;
  c1: [number, number, number];
  c2: [number, number, number];
  rim: number;
  speed: number;
}

const STYLE_ID: Record<AuraStyle, number> = {
  none: 0,
  flame: 1,
  volt: 2,
  cyber: 3,
  void: 4,
  dragon: 5,
};

const srgbToLin = (hex: string): [number, number, number] => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};

export function auraVisual(auraIndex: number): AuraVisual | null {
  const a = AURAS[auraIndex];
  if (!a || a.style === 'none') return null;
  const id = STYLE_ID[a.style];
  const speed = a.style === 'volt' ? 4.4 : a.style === 'flame' ? 2.6 : a.style === 'dragon' ? 2.2 : 1.9;
  const rim = a.style === 'dragon' ? 1.55 : a.style === 'volt' ? 1.45 : 1.3;
  return {
    style: a.style,
    styleId: id,
    c1: srgbToLin(a.c),
    c2: srgbToLin(a.c2),
    rim,
    speed,
  };
}

/** Shared GLSL injected into guns.ts & ViewModel.ts for animated energy rim & flowing barrel waves. */
export const GUN_AURA_GLSL = /* glsl */ `
  if (uAura1.w > 0.01) {
    vec3 aN = normalize(vNormal);
    vec3 aV = normalize(vViewPosition);
    float aFr = pow(1.0 - abs(dot(aN, aV)), 2.15);
    float aSt = uAura2.w;
    float aT = uAuraT;
    float aWave = 0.0;
    float aCore = 0.0;
    if (aSt < 1.5) {
      // flame: roaring solar fire crawling up & forward
      float f1 = sin(vOp.z * 26.0 - aT * 5.2 + sin(vOp.y * 42.0 - aT * 3.8) * 1.4);
      float f2 = sin(vOp.y * 65.0 - aT * 6.5 + vOp.x * 34.0) * 0.5;
      aWave = smoothstep(0.05, 0.85, f1 * 0.65 + f2 * 0.35 + 0.35);
      aCore = smoothstep(0.55, 0.98, f1 * 0.5 + 0.5);
    } else if (aSt < 2.5) {
      // volt: rapid crackling lightning arcs snapping down barrel
      float v1 = sin(vOp.z * 48.0 - aT * 11.0 + sin(vOp.y * 90.0 + aT * 16.0) * 1.8);
      float v2 = abs(sin(vOp.z * 22.0 + vOp.y * 55.0 - aT * 14.0));
      float bolt = 1.0 - smoothstep(0.02, 0.16, abs(v1));
      float pulse = 0.65 + 0.35 * sin(aT * 19.0 + vOp.z * 9.0);
      aWave = clamp(bolt * 1.15 + smoothstep(0.75, 0.98, v2) * 0.45, 0.0, 1.0) * pulse;
      aCore = bolt;
    } else if (aSt < 3.5) {
      // cyber: crisp holographic scan pulse + digital energy lattice
      float scan = exp(-pow(fract(vOp.z * 1.65 - aT * 0.85) - 0.5, 2.0) * 48.0);
      vec2 dg = abs(fract(vOp.zy * 38.0 + vec2(0.0, aT * 0.8)) - 0.5);
      float grid = 1.0 - smoothstep(0.03, 0.09, min(dg.x, dg.y));
      aWave = clamp(scan * 0.95 + grid * 0.45, 0.0, 1.0);
      aCore = scan;
    } else if (aSt < 4.5) {
      // void: swirling dark-plasma helix with electric magenta streaks
      float ang = atan(vOp.y, vOp.x + 1e-4);
      float hel = sin(vOp.z * 22.0 + ang * 2.0 - aT * 4.2);
      float wv = sin(vOp.z * 44.0 - vOp.y * 36.0 + aT * 5.0) * 0.4;
      aWave = smoothstep(0.10, 0.92, hel * 0.65 + wv * 0.35 + 0.32);
      aCore = smoothstep(0.68, 0.98, hel * 0.5 + 0.5);
    } else {
      // dragon: twin regal golden dragon-fire helices & blazing imperial crown rim
      float ang = atan(vOp.y, vOp.x + 1e-4);
      float h1 = sin(vOp.z * 20.0 + ang * 2.0 - aT * 4.4);
      float h2 = sin(vOp.z * 32.0 - ang * 3.0 - aT * 3.1);
      float rib = smoothstep(0.32, 0.92, max(h1, h2 * 0.85));
      float sheen = 0.78 + 0.22 * sin(aT * 3.4 - vOp.z * 8.0);
      aWave = rib * sheen;
      aCore = smoothstep(0.70, 0.98, h1 * 0.5 + 0.5);
    }
    vec3 aCol = mix(uAura1.rgb, uAura2.rgb, aCore * 0.72 + aFr * 0.28);
    totalEmissiveRadiance += aCol * uAura1.w * (aFr * (0.85 + 0.75 * aWave) + aWave * 0.42);
  }
`;

const SHALLOW_Z = 'gl_Position.z = gl_Position.w * (-0.9995 + 0.004 * clamp(-mvPosition.z, 0.0, 1.5));';

/**
 * 3D Volumetric Weapon Aura attached directly to a held gun (both 3rd-person Operator,
 * 1st-person ViewModel with shallow depth, and 3D Wardrobe studio thumbnails):
 *  1) Expanding animated additive energy shroud around the weapon silhouette
 *  2) 38 GPU-animated rising/orbiting glowing embers, sparks & energy motes
 */
export class GunAuraFx {
  group = new THREE.Group();
  private shroud: THREE.Mesh;
  private shroudMat: THREE.ShaderMaterial;
  private sparks: THREE.Points;
  private sparkGeo: THREE.BufferGeometry;
  private sparkMat: THREE.ShaderMaterial;
  private gunId: GunId | null = null;
  private auraIdx = 0;

  constructor(private shallow = false) {
    const zPush = shallow ? SHALLOW_Z : '';

    this.shroudMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: AURA_TIME,
        uC1: { value: new THREE.Color(0xffaa14) },
        uC2: { value: new THREE.Color(0xfff4aa) },
        uStyle: { value: 1 },
        uExpand: { value: shallow ? 0.0042 : 0.0068 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uStyle, uExpand;
        varying vec3 vNorm, vView, vOp;
        void main() {
          vOp = position;
          float w = sin(position.z * 24.0 - uTime * 5.2 + position.y * 30.0) * 0.35
                  + cos(position.x * 40.0 + uTime * 4.0) * 0.2;
          float puff = uExpand * (0.85 + 0.38 * w);
          vec3 p = position + normalize(normal) * puff;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          vNorm = normalize(normalMatrix * normal);
          vView = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          ${zPush}
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime, uStyle;
        uniform vec3 uC1, uC2;
        varying vec3 vNorm, vView, vOp;
        void main() {
          float nv = abs(dot(normalize(vNorm), normalize(vView)));
          float rim = pow(1.0 - nv, 2.35);
          float energy = 0.0;
          if (uStyle < 1.5) {
            float f = sin(vOp.z * 26.0 - uTime * 5.5 + sin(vOp.y * 45.0 - uTime * 4.0) * 1.4);
            energy = smoothstep(-0.15, 0.92, f);
          } else if (uStyle < 2.5) {
            float b = 1.0 - smoothstep(0.02, 0.24, abs(sin(vOp.z * 44.0 - uTime * 11.5 + sin(vOp.y * 80.0 + uTime * 14.0))));
            energy = b * (0.7 + 0.3 * sin(uTime * 21.0));
          } else if (uStyle < 3.5) {
            float s = exp(-pow(fract(vOp.z * 1.7 - uTime * 0.9) - 0.5, 2.0) * 32.0);
            float g = 0.35 + 0.65 * abs(sin(vOp.z * 52.0 - uTime * 3.0));
            energy = clamp(s + g * 0.4, 0.0, 1.0);
          } else if (uStyle < 4.5) {
            float ang = atan(vOp.y, vOp.x + 1e-4);
            energy = smoothstep(-0.1, 0.92, sin(vOp.z * 22.0 + ang * 2.0 - uTime * 4.4));
          } else {
            float ang = atan(vOp.y, vOp.x + 1e-4);
            float d1 = sin(vOp.z * 20.0 + ang * 2.0 - uTime * 4.6);
            float d2 = sin(vOp.z * 30.0 - ang * 3.0 - uTime * 3.2);
            energy = smoothstep(-0.05, 0.95, max(d1, d2));
          }
          float alpha = rim * (0.24 + 0.58 * energy);
          if (alpha < 0.02) discard;
          vec3 col = mix(uC1, uC2, clamp(energy * 0.65 + rim * 0.35, 0.0, 1.0));
          gl_FragColor = vec4(col * (1.25 + 0.7 * energy), alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    this.shroud = new THREE.Mesh(new THREE.BufferGeometry(), this.shroudMat);
    this.shroud.frustumCulled = false;
    this.shroud.renderOrder = shallow ? 28 : 6;
    this.group.add(this.shroud);

    // 40 GPU-animated orbiting / rising embers & sparks
    const COUNT = 40;
    const seed = new Float32Array(COUNT * 4); // [zFrac, angle, speed, phase]
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const h = (k: number) => {
        const s = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      seed[i * 4] = h(1); // z fraction along gun
      seed[i * 4 + 1] = h(2) * Math.PI * 2; // radial angle
      seed[i * 4 + 2] = 0.65 + h(3) * 0.95; // speed multiplier
      seed[i * 4 + 3] = h(4); // phase 0..1
      pos[i * 3 + 2] = -0.1;
    }
    this.sparkGeo = new THREE.BufferGeometry();
    this.sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));

    this.sparkMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: AURA_TIME,
        uC1: { value: new THREE.Color(0xffaa14) },
        uC2: { value: new THREE.Color(0xfff4aa) },
        uStyle: { value: 1 },
        uSpan: { value: new THREE.Vector4(-0.55, 0.25, 0.02, 0.045) }, // [minZ, maxZ, midY, rad]
        uSize: { value: shallow ? 15.0 : 20.0 },
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime, uStyle, uSize;
        uniform vec4 uSpan;
        varying float vLife;
        varying float vMix;
        void main() {
          float life = fract(aSeed.w + uTime * 0.58 * aSeed.z);
          vLife = life;
          vMix = aSeed.x;
          float z = mix(uSpan.x, uSpan.y, aSeed.x);
          float ang = aSeed.y + uTime * (uStyle > 3.5 ? 2.6 : uStyle > 1.5 && uStyle < 2.5 ? 4.5 : 1.5) * (aSeed.z > 1.1 ? 1.0 : -1.0);
          float rad = uSpan.w * (0.65 + 0.55 * sin(life * 3.14159));
          vec3 p = vec3(cos(ang) * rad, uSpan.z + sin(ang) * rad * 0.85, z);
          if (uStyle < 1.5 || uStyle > 4.5) {
            // Flame & Dragon: rising ember wisps drifting upwards & curling gently
            p.y += life * (uStyle > 4.5 ? 0.13 : 0.11);
            p.x += sin(life * 6.28 + aSeed.y) * 0.022;
          } else if (uStyle < 2.5) {
            // Volt: snappy crackling arcs popping outward around rails
            float snap = floor(uTime * 14.0 + aSeed.w * 20.0);
            float jx = fract(sin(snap * 91.7 + aSeed.y) * 43758.5) - 0.5;
            float jy = fract(sin(snap * 47.3 + aSeed.x * 13.0) * 43758.5) - 0.5;
            p.x += jx * 0.055;
            p.y += jy * 0.055;
          } else if (uStyle < 3.5) {
            // Cyber: crisp rising digital motes
            p.y += life * 0.10;
          } else {
            // Void: orbiting dual-helix spiral along barrel
            p.z += (life - 0.5) * 0.14;
            float hr = rad * (1.25 - 0.4 * life);
            p.x = cos(ang + z * 8.0) * hr;
            p.y = uSpan.z + sin(ang + z * 8.0) * hr;
          }
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          ${zPush}
          float fade = sin(life * 3.14159);
          gl_PointSize = clamp((uSize * (0.55 + 0.75 * fade)) / max(0.35, -mvPosition.z), 2.0, 26.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uC1, uC2;
        uniform float uStyle;
        varying float vLife, vMix;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = uStyle > 2.5 && uStyle < 3.5 ? (abs(c.x) + abs(c.y)) * 1.45 : length(c) * 2.0;
          if (d > 1.0) discard;
          float core = pow(1.0 - d, 2.2);
          float alpha = core * sin(vLife * 3.14159) * 0.95;
          vec3 col = mix(uC1, uC2, clamp(core * 0.8 + vMix * 0.25, 0.0, 1.0));
          gl_FragColor = vec4(col * 2.1, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.sparks = new THREE.Points(this.sparkGeo, this.sparkMat);
    this.sparks.frustumCulled = false;
    this.sparks.renderOrder = shallow ? 29 : 7;
    this.group.add(this.sparks);
    this.group.visible = false;
  }

  setAura(auraIndex: number) {
    this.auraIdx = auraIndex;
    const v = auraVisual(auraIndex);
    if (!v) {
      this.group.visible = false;
      return;
    }
    this.shroudMat.uniforms.uC1.value.setRGB(...v.c1);
    this.shroudMat.uniforms.uC2.value.setRGB(...v.c2);
    this.shroudMat.uniforms.uStyle.value = v.styleId;
    this.sparkMat.uniforms.uC1.value.setRGB(...v.c1);
    this.sparkMat.uniforms.uC2.value.setRGB(...v.c2);
    this.sparkMat.uniforms.uStyle.value = v.styleId;
    this.group.visible = !!this.gunId;
  }

  setGun(id: GunId | null, geo?: THREE.BufferGeometry) {
    if (id === this.gunId && (!geo || this.shroud.geometry === geo)) return;
    this.gunId = id;
    if (!id || !geo) {
      this.group.visible = false;
      return;
    }
    this.shroud.geometry = geo;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    const midY = (bb.min.y + bb.max.y) * 0.5;
    const rad = Math.max(0.032, Math.min(0.075, (bb.max.y - bb.min.y) * 0.34));
    this.sparkMat.uniforms.uSpan.value.set(bb.min.z + 0.02, bb.max.z - 0.02, midY, rad);
    this.group.visible = this.auraIdx > 0;
  }

  dispose() {
    this.shroudMat.dispose();
    this.sparkGeo.dispose();
    this.sparkMat.dispose();
    this.group.removeFromParent();
  }
}
