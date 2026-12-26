import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ATT, GUN_IDS, type GunId } from '../shared/items';
import { weapon, wholeWeapon } from './armory';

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
/** Bought finishes: colour of the painted parts, roughness, metalness, stripes. */
export const PAINTS: Record<string, { c: [number, number, number]; r: number; m: number; s?: [number, number, number]; /** light that the stripes give off */ g?: [number, number, number]; /** straight bands wound round the gun instead of stripes grown on it */ wound?: boolean }> = {
  gold_engraved: { c: [0.52, 0.33, 0.09], r: 0.3, m: 0.95 },
  police_blue: { c: [0.022, 0.05, 0.13], r: 0.42, m: 0.5 },
  desert_tan: { c: [0.235, 0.175, 0.105], r: 0.62, m: 0.15 },
  tiger_camo: { c: [0.36, 0.14, 0.022], r: 0.56, m: 0.15, s: [0.012, 0.011, 0.01] },
  crimson_carbon: { c: [0.15, 0.009, 0.012], r: 0.36, m: 0.35, s: [0.016, 0.016, 0.018] },
  arctic_wolf: { c: [0.55, 0.58, 0.6], r: 0.5, m: 0.15, s: [0.2, 0.23, 0.26] },
  emerald_cyber: { c: [0.008, 0.13, 0.066], r: 0.32, m: 0.6 },
  dragon_obsidian: { c: [0.03, 0.006, 0.012], r: 0.22, m: 0.8, s: [0.15, 0.02, 0.012] },
  bone: { c: [0.5, 0.45, 0.33], r: 0.58, m: 0.04, s: [0.11, 0.08, 0.05] },
  toxic: { c: [0.012, 0.018, 0.01], r: 0.34, m: 0.55, s: [0.05, 0.16, 0.01], g: [0.16, 0.85, 0.05] },
  ember: { c: [0.013, 0.008, 0.007], r: 0.48, m: 0.45, s: [0.16, 0.03, 0.006], g: [1.5, 0.26, 0.03] },
  candy: { c: [0.72, 0.68, 0.6], r: 0.26, m: 0.05, s: [0.40, 0.008, 0.006], wound: true },
};
/** Applied after CSM setup so per-vertex roughness/metalness survive. */
export function patchGun(m: THREE.MeshStandardMaterial, finish = 'standard') {
  const k = PAINTS[finish];
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPbr; varying vec2 vPbr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr;');
    s.uniforms.uSkin = { value: new THREE.Vector4(...(k?.c ?? [0, 0, 0]), k ? 1 : 0) };
    s.uniforms.uSkin2 = { value: new THREE.Vector4(...(k?.s ?? [0, 0, 0]), k?.s ? 1 : 0) };
    s.uniforms.uGlow = { value: new THREE.Vector3(...(k?.g ?? [0, 0, 0])) };
    s.uniforms.uSkinP = { value: new THREE.Vector3(k?.r ?? 0.5, k?.m ?? 0.5, k?.wound ? 1 : 0) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPbr; varying vec3 vOp; uniform vec4 uSkin, uSkin2; uniform vec3 uSkinP; uniform vec3 uGlow; float gPaint, gVein;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        gPaint = uSkin.w * step(0.34, vPbr.x) * step(max(vColor.r, vColor.g), 0.27);
        float gW = sin(vOp.z * 62.0 + sin(vOp.y * 34.0) * 1.9 + vOp.x * 20.0);
        if (uSkinP.z > 0.5) gW = sin((vOp.z + vOp.y * 0.85) * 88.0) + 0.40;
        // veins are thin and branch, stripes are broad
        float gB = abs(gW * 0.6 + sin(vOp.z * 117.0 - vOp.y * 71.0) * 0.4);
        gVein = uGlow.r + uGlow.g > 0.0 ? 1.0 - smoothstep(0.03, 0.13, gB) : 0.0;
        vec3 gSk = mix(uSkin.rgb, uSkin2.rgb, (uGlow.r + uGlow.g > 0.0 ? gVein : smoothstep(0.30, 0.42, gW)) * uSkin2.w);
        diffuseColor.rgb = mix(diffuseColor.rgb, gSk, gPaint);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlow * gVein * gPaint;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(vPbr.x, uSkinP.x, gPaint), 0.18, 1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(vPbr.y * 0.85, uSkinP.y, gPaint);');
  };
  m.customProgramCacheKey = () => 'br-gun3';
}
