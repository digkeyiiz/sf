import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ATT, GUN_IDS, type GunId } from '../shared/items';
import { weapon, wholeWeapon } from './armory';
import { AURA_TIME, GUN_AURA_GLSL, auraVisual } from './gunAura';

/** World/loot guns: one vertex-coloured mesh each. */
const cache = new Map<string, THREE.BufferGeometry>();
/** Where the palms go, in gun space. */
export const GUN_ANCHOR = Object.fromEntries(GUN_IDS.map((id) => [id, { get l() { return weapon(id).l; }, get r() { return weapon(id).r; } }])) as Record<GunId, { l: [number, number, number]; r: [number, number, number] }>;

/** Zero-length or NaN normals would light up as invalid pixels. */
export function fixNormals(g: THREE.BufferGeometry) {
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    const l = Math.hypot(n.getX(i), n.getY(i), n.getZ(i));
    if (!(l > 0.01)) n.setXYZ(i, 0, 1, 0);
  }
}

/** Extra metres of barrel. */
export const SUPP_LEN = 0.17;

/** Bolt-on parts as one vertex-coloured mesh in gun space, or null when there is nothing to show. */
export function partsGeometry(id: GunId, att: number, muzzle: THREE.Vector3): THREE.BufferGeometry | null {
  const P: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, c: [number, number, number], r: number, m: number, rx = 0) => {
    if (rx) g.rotateX(rx);
    g.translate(x, y, z);
    const q = g.index ? g.toNonIndexed() : g;
    const n = q.attributes.position.count;
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', q.attributes.position);
    o.setAttribute('normal', q.attributes.normal);
    o.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => c[i % 3]), 3));
    o.setAttribute('aPbr', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => (i % 2 ? m : r)), 2));
    P.push(o);
  };
  const H = Math.PI / 2;
  const blk: [number, number, number] = [0.018, 0.019, 0.021];
  const k = id === 'sn8' || id === 'dm7' ? 1.2 : id === 'sm9' || id === 'sl9' ? 0.86 : 1;
  const mz = muzzle.z + 0.03;
  if (att & ATT.supp) {
    add(new THREE.CylinderGeometry(0.0185 * k, 0.0185 * k, SUPP_LEN, 20), 0, muzzle.y, mz - SUPP_LEN / 2, blk, 0.62, 0.35, H);
    for (const e of [0.012, 0.03, SUPP_LEN - 0.012]) add(new THREE.CylinderGeometry(0.0198 * k, 0.0198 * k, 0.007, 20), 0, muzzle.y, mz - e, [0.03, 0.031, 0.034], 0.45, 0.6, H);
    add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.004, 14), 0, muzzle.y, mz - SUPP_LEN - 0.001, [0.002, 0.002, 0.002], 1, 0, H);
  }
  if (att & ATT.comp) {
    add(new THREE.CylinderGeometry(0.0155 * k, 0.0155 * k, 0.068, 16), 0, muzzle.y, mz - 0.034, [0.045, 0.047, 0.05], 0.4, 0.8, H);
    for (const e of [0.016, 0.034, 0.052]) add(new THREE.BoxGeometry(0.0325 * k, 0.012, 0.008), 0, muzzle.y, mz - e, [0.004, 0.004, 0.004], 0.9, 0);
  }
  if (att & ATT.grip) {
    const [, y, z] = GUN_ANCHOR[id].l;
    add(new THREE.BoxGeometry(0.026, 0.014, 0.06), 0, y + 0.016, z + 0.075, blk, 0.6, 0.3);
    add(new THREE.CylinderGeometry(0.0145, 0.0165, 0.078, 14), 0, y - 0.028, z + 0.075, [0.026, 0.027, 0.028], 0.85, 0.05, 0.12);
    add(new THREE.CylinderGeometry(0.0175, 0.0175, 0.008, 14), 0, y - 0.068, z + 0.07, blk, 0.7, 0.1, 0.12);
  }
  if (!P.length) return null;
  const g = mergeGeometries(P, false)!;
  fixNormals(g);
  return g;
}

/** Muzzle of a gun in its own space, suppressor included. */
export function muzzleOf(id: GunId, att: number, out: THREE.Vector3) {
  out.copy(weapon(id).muzzle);
  if (att & ATT.supp) out.z -= SUPP_LEN - 0.03;
  return out;
}

const extras = new Map<string, THREE.BufferGeometry | null>();
/** The parts of a third-person gun, shared by everybody who carries the same set. */
export function worldParts(id: GunId, att: number): THREE.BufferGeometry | null {
  const key = `${id}:${att & ~ATT.emag}`;
  let g = extras.get(key);
  if (g === undefined) {
    extras.set(key, (g = partsGeometry(id, att, weapon(id).muzzle)));
  }
  return g;
}

export function gunGeometry(id: GunId): THREE.BufferGeometry {
  let g = cache.get(id);
  if (!g) cache.set(id, (g = wholeWeapon(id)));
  return g;
}

export function gunMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.5 });
  return m;
}
/** Bought finishes: colour of the painted parts, roughness, metalness, secondary colour, emissive glow, pattern id. */
export interface PaintSpec {
  c: [number, number, number];
  r: number;
  m: number;
  s?: [number, number, number];
  /** light that pattern accents give off */
  g?: [number, number, number];
  /** 0 brushed steel, 1 organic camo/stripes, 2 arctic splinter, 3 carbon weave, 4 cyber circuit, 5 filigree/carving, 6 dragon scales, 7 glowing veins, 8 candy spiral */
  pat?: number;
}
export const PAINTS: Record<string, PaintSpec> = {
  police_blue: { c: [0.022, 0.056, 0.165], r: 0.34, m: 0.68, s: [0.085, 0.16, 0.32], pat: 0 },
  desert_tan: { c: [0.26, 0.19, 0.115], r: 0.64, m: 0.12, s: [0.16, 0.12, 0.072], pat: 1 },
  tiger_camo: { c: [0.39, 0.15, 0.024], r: 0.54, m: 0.14, s: [0.011, 0.010, 0.010], pat: 1 },
  arctic_wolf: { c: [0.58, 0.61, 0.64], r: 0.48, m: 0.16, s: [0.15, 0.18, 0.22], pat: 2 },
  crimson_carbon: { c: [0.17, 0.010, 0.014], r: 0.28, m: 0.42, s: [0.022, 0.020, 0.024], pat: 3 },
  emerald_cyber: { c: [0.008, 0.10, 0.058], r: 0.30, m: 0.68, s: [0.03, 0.32, 0.16], g: [0.04, 0.55, 0.28], pat: 4 },
  gold_engraved: { c: [0.58, 0.38, 0.095], r: 0.26, m: 0.96, s: [0.18, 0.11, 0.03], pat: 5 },
  dragon_obsidian: { c: [0.026, 0.008, 0.015], r: 0.22, m: 0.86, s: [0.32, 0.14, 0.02], g: [0.55, 0.18, 0.02], pat: 6 },
  bone: { c: [0.52, 0.46, 0.34], r: 0.58, m: 0.04, s: [0.10, 0.075, 0.048], pat: 5 },
  toxic: { c: [0.011, 0.017, 0.010], r: 0.32, m: 0.58, s: [0.05, 0.18, 0.01], g: [0.18, 0.95, 0.06], pat: 7 },
  ember: { c: [0.013, 0.008, 0.007], r: 0.46, m: 0.48, s: [0.18, 0.032, 0.006], g: [1.55, 0.28, 0.03], pat: 7 },
  candy: { c: [0.74, 0.69, 0.60], r: 0.24, m: 0.06, s: [0.44, 0.008, 0.006], pat: 8 },
};
/** Shared GLSL that turns object-space position `vOp` into a skin colour `gSk`, mask `gMask`, and emissive mask `gVein`. */
export const SKIN_GLSL = `
  float gPat = uSkinP.z;
  float gMask = 0.0;
  gVein = 0.0;
  float gRoughDelta = 0.0;
  if (gPat < 0.5) {
    // brushed metallic steel with subtle directional sheen
    float br = sin(vOp.z * 210.0 + sin(vOp.y * 45.0) * 1.4) * 0.5 + 0.5;
    float edge = smoothstep(0.65, 0.98, abs(sin(vOp.y * 55.0 + vOp.x * 32.0)));
    gMask = mix(br * 0.22, 0.48, edge);
    gRoughDelta = (br - 0.5) * 0.08;
  } else if (gPat < 1.5) {
    // organic camo / tiger stripes
    float w1 = sin(vOp.z * 58.0 + sin(vOp.y * 34.0) * 2.1 + vOp.x * 22.0);
    float w2 = sin(vOp.z * 112.0 - vOp.y * 48.0 + vOp.x * 16.0) * 0.35;
    gMask = smoothstep(0.18, 0.34, w1 + w2);
  } else if (gPat < 2.5) {
    // geometric arctic splinter camo
    vec2 sp = vOp.zy * 24.0 + vOp.x * 11.0;
    float p1 = fract(dot(sp, vec2(0.75, 0.42)));
    float p2 = fract(dot(sp, vec2(-0.55, 0.88)));
    gMask = step(0.62, p1) * 0.65 + step(0.74, p2) * 0.35;
    gMask = clamp(gMask, 0.0, 1.0);
  } else if (gPat < 3.5) {
    // diagonal carbon fiber twill weave
    vec2 cw = vOp.zy * 160.0 + vec2(vOp.x * 95.0, -vOp.x * 65.0);
    float d1 = sin(cw.x + cw.y) * 0.5 + 0.5;
    float d2 = sin(cw.x - cw.y) * 0.5 + 0.5;
    gMask = mix(d1, 1.0 - d2, step(0.5, fract((cw.x - cw.y) * 0.16)));
    gRoughDelta = (gMask - 0.5) * 0.16;
  } else if (gPat < 4.5) {
    // cyber hex / circuit trace grid with subtle emerald glow
    vec2 cg = vOp.zy * 52.0 + vOp.x * 26.0;
    vec2 cf = abs(fract(cg) - 0.5);
    float hexLine = 1.0 - smoothstep(0.03, 0.085, abs(max(cf.x, cf.y * 0.866 + cf.x * 0.5) - 0.36));
    float node = 1.0 - smoothstep(0.04, 0.09, length(cf - vec2(0.0, 0.0)));
    gMask = clamp(hexLine * 0.85 + node * 0.7, 0.0, 1.0);
    gVein = gMask * 0.55;
    gRoughDelta = -gMask * 0.12;
  } else if (gPat < 5.5) {
    // ornate engraved filigree / carved bone scrollwork
    float f1 = sin(vOp.z * 85.0 + sin(vOp.y * 62.0) * 1.8) * cos(vOp.y * 74.0 - sin(vOp.z * 48.0) * 1.4);
    float f2 = sin(vOp.z * 145.0 - vOp.y * 110.0 + vOp.x * 75.0) * 0.35;
    float groove = 1.0 - smoothstep(0.05, 0.16, abs(f1 + f2));
    gMask = groove;
    gRoughDelta = groove * 0.28 - (1.0 - groove) * 0.06;
  } else if (gPat < 6.5) {
    // overlapping dragon scales with crisp molten amber seams
    vec2 sc = vec2(vOp.z * 56.0, vOp.y * 70.0 + vOp.x * 24.0);
    float row = floor(sc.y);
    sc.x += mod(row, 2.0) * 0.5;
    vec2 sf = fract(sc) - vec2(0.5, 0.22);
    float sd = length(sf * vec2(1.0, 1.25));
    float seam = smoothstep(0.41, 0.495, sd);
    gMask = seam;
    gVein = smoothstep(0.44, 0.515, sd) * 0.72;
    gRoughDelta = -seam * 0.08 + (1.0 - seam) * 0.06;
  } else if (gPat < 7.5) {
    // branching glowing veins (toxic / ember)
    float w = sin(vOp.z * 62.0 + sin(vOp.y * 34.0) * 1.9 + vOp.x * 20.0);
    float b = abs(w * 0.6 + sin(vOp.z * 117.0 - vOp.y * 71.0) * 0.4);
    gVein = 1.0 - smoothstep(0.03, 0.14, b);
    gMask = gVein;
  } else {
    // candy cane diagonal spiral stripes
    gMask = smoothstep(-0.08, 0.08, sin((vOp.z + vOp.y * 0.85) * 88.0) + 0.35);
  }
  vec3 gSk = mix(uSkin.rgb, uSkin2.rgb, gMask * uSkin2.w);
`;
/** Applied after CSM setup so per-vertex roughness/metalness and optional Weapon Aura survive. */
export function patchGun(m: THREE.MeshStandardMaterial, finish = 'standard', auraIdx = 0) {
  const k = PAINTS[finish];
  const au = auraVisual(auraIdx);
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPbr; varying vec2 vPbr; varying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr; vOp = position;');
    s.uniforms.uSkin = { value: new THREE.Vector4(...(k?.c ?? [0, 0, 0]), k ? 1 : 0) };
    s.uniforms.uSkin2 = { value: new THREE.Vector4(...(k?.s ?? [0, 0, 0]), k?.s ? 1 : 0) };
    s.uniforms.uGlow = { value: new THREE.Vector3(...(k?.g ?? [0, 0, 0])) };
    s.uniforms.uSkinP = { value: new THREE.Vector3(k?.r ?? 0.5, k?.m ?? 0.5, k?.pat ?? 0) };
    s.uniforms.uAura1 = { value: new THREE.Vector4(...(au?.c1 ?? [0, 0, 0]), au?.rim ?? 0) };
    s.uniforms.uAura2 = { value: new THREE.Vector4(...(au?.c2 ?? [0, 0, 0]), au?.styleId ?? 0) };
    s.uniforms.uAuraT = AURA_TIME;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPbr; varying vec3 vOp; uniform vec4 uSkin, uSkin2, uAura1, uAura2; uniform vec3 uSkinP; uniform vec3 uGlow; uniform float uAuraT; float gPaint, gVein, gRoughDelta;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        gPaint = uSkin.w * step(0.34, vPbr.x) * step(max(vColor.r, vColor.g), 0.27);
        ${SKIN_GLSL}
        diffuseColor.rgb = mix(diffuseColor.rgb, gSk, gPaint);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlow * gVein * gPaint;
        ${GUN_AURA_GLSL}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(vPbr.x, uSkinP.x + gRoughDelta, gPaint), 0.14, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(vPbr.y * 0.85, uSkinP.y, gPaint);');
  };
  m.customProgramCacheKey = () => 'br-gun5';
}
