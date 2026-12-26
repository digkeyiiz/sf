import * as THREE from 'three';
import { useSyncExternalStore } from 'react';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ALL_ITEMS, isGun, type ItemId } from '../shared/items';
import {
  AURAS, BELTS, BOTTOMS, FINISHES, FOOTWEAR, GLASSES, HATS, MASKS, NECKS,
  NEW_AVATAR, OUTFITS, TOPS_IN, TOPS_OUT, packLook, type Avatar, type ShopKind,
} from '../shared/avatar';
import { gunGeometry, gunMaterial, patchGun } from './guns';
import { AURA_TIME, GunAuraFx } from './gunAura';
import { itemGeometry } from './props';
import { Operator, type OperatorKit, type OperatorState } from './Operator';
import { MODE } from '../shared/sim';

/** Photographs of the real models for the bag and the HUD, taken once with the game's own renderer. */
const shots: Partial<Record<ItemId, string>> = {};
let ver = 0;
const subs = new Set<() => void>();
export const useIcons = () => {
  useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => ver);
  return shots;
};

/** Studio photographs of every weapon skin, aura, clothing piece, and 3D accessory, keyed by shop item id. */
const skinShots: Record<string, string> = {};
const wardrobeShots: Record<string, string> = {};
let skinVer = 0;
let wardrobeVer = 0;
let wardrobeActive = false;
let preferredKind: ShopKind | null = null;
const skinSubs = new Set<() => void>();
const wardrobeSubs = new Set<() => void>();
export const useSkinShots = () => {
  useSyncExternalStore((f) => (skinSubs.add(f), () => void skinSubs.delete(f)), () => skinVer);
  return skinShots;
};
export const useWardrobeShots = () => {
  useSyncExternalStore((f) => (wardrobeSubs.add(f), () => void wardrobeSubs.delete(f)), () => wardrobeVer);
  return wardrobeShots;
};
/** Moves the currently viewed Wardrobe category to the front of the background 3D studio queue. */
export function prioritizeWardrobeKind(kind: ShopKind) {
  preferredKind = kind;
}

function readShot(R: THREE.WebGLRenderer, rt: THREE.WebGLRenderTarget, c: HTMLCanvasElement, g: CanvasRenderingContext2D, W: number, H: number, gain = 1.05, opaque = false): string {
  const px = new Uint16Array(W * H * 4);
  R.readRenderTargetPixels(rt, 0, 0, W, H, px);
  c.width = W;
  c.height = H;
  const im = g.createImageData(W, H);
  const h2f = THREE.DataUtils.fromHalfFloat;
  const film = (v: number) => {
    const x = v * gain;
    const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
    return Math.pow(Math.min(1, Math.max(0, y)), 1 / 2.2) * 255;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = ((H - 1 - y) * W + x) * 4;
    const d = (y * W + x) * 4;
    if (opaque) {
      im.data[d] = film(h2f(px[s]));
      im.data[d + 1] = film(h2f(px[s + 1]));
      im.data[d + 2] = film(h2f(px[s + 2]));
      im.data[d + 3] = 255;
      continue;
    }
    const a = h2f(px[s + 3]);
    if (a < 0.004) continue;
    im.data[d] = film(h2f(px[s]) / a);
    im.data[d + 1] = film(h2f(px[s + 1]) / a);
    im.data[d + 2] = film(h2f(px[s + 2]) / a);
    im.data[d + 3] = Math.min(1, a) * 255;
  }
  g.putImageData(im, 0, 0);
  return c.toDataURL('image/png');
}

export function drawSkinShots(R: THREE.WebGLRenderer) {
  if (skinVer) return;
  const S = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  const env = pm.fromScene(new RoomEnvironment(), 0.025);
  S.environment = env.texture;
  S.environmentIntensity = 0.92;
  const key = new THREE.DirectionalLight(0xfff2dc, 2.55);
  key.position.set(-1.6, 2.3, 2.4);
  const rim = new THREE.DirectionalLight(0x9fd0ff, 2.9);
  rim.position.set(1.8, 1.8, -2.2);
  const fill = new THREE.DirectionalLight(0xffd4a8, 0.95);
  fill.position.set(1.4, -1.3, 1.8);
  S.add(key, rim, fill);
  const W = 448;
  const H = 192;
  const geo = gunGeometry('ac5');
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const old = {
    t: R.getRenderTarget(),
    tone: R.toneMapping,
    exp: R.toneMappingExposure,
    auto: R.autoClear,
    a: R.getClearAlpha(),
    c: R.getClearColor(new THREE.Color()),
    sh: R.shadowMap.enabled,
    sha: R.shadowMap.autoUpdate,
  };
  R.shadowMap.enabled = false;
  R.shadowMap.autoUpdate = false;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.2;
  R.autoClear = true;
  R.setClearColor(0, 0);
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const placeholder = new THREE.MeshBasicMaterial();
  const m = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(geo, placeholder);
  m.rotation.set(0.06, -Math.PI / 2 - 0.22, 0.03, 'XYZ');
  S.add(m);
  m.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(m, true);
  const mid = b.getCenter(new THREE.Vector3());
  const sz = b.getSize(new THREE.Vector3());
  const half = Math.max(sz.x / 2, ((sz.y / 2) * W) / H) * 1.12;
  cam.left = -half;
  cam.right = half;
  cam.top = (half * H) / W;
  cam.bottom = -cam.top;
  cam.position.set(mid.x, mid.y, mid.z + 3);
  cam.updateProjectionMatrix();

  // 1) Gun finishes
  for (const f of FINISHES) {
    const mat = gunMaterial();
    patchGun(mat, f.id, 0);
    m.material = mat;
    R.setRenderTarget(rt);
    R.clear();
    R.render(S, cam);
    skinShots[f.id] = readShot(R, rt, c, g, W, H, 1.08);
    wardrobeShots[f.id] = skinShots[f.id];
    mat.dispose();
  }

  // 2) Premium Gun Auras rendered on a sleek dark obsidian studio backdrop so additive glow & sparks shine vividly
  const auraFx = new GunAuraFx(false);
  auraFx.setGun('ac5', geo);
  m.add(auraFx.group);
  AURA_TIME.value = 1.45;
  const darkBg = new THREE.Color(0x090e15);
  AURAS.forEach((au, i) => {
    const mat = gunMaterial();
    patchGun(mat, i === 0 ? 'standard' : 'dragon_obsidian', i);
    m.material = mat;
    auraFx.setAura(i);
    auraFx.group.visible = i > 0;
    R.setClearColor(i > 0 ? darkBg : 0, i > 0 ? 1 : 0);
    R.setRenderTarget(rt);
    R.clear();
    R.render(S, cam);
    wardrobeShots[au.id] = readShot(R, rt, c, g, W, H, 1.12, i > 0);
    mat.dispose();
  });
  m.remove(auraFx.group);
  auraFx.dispose();

  S.remove(m);
  placeholder.dispose();
  rt.dispose();
  R.setRenderTarget(old.t);
  R.toneMapping = old.tone;
  R.toneMappingExposure = old.exp;
  R.autoClear = old.auto;
  R.setClearColor(old.c, old.a);
  R.shadowMap.enabled = old.sh;
  R.shadowMap.autoUpdate = old.sha;
  env.dispose();
  pm.dispose();
  skinVer++;
  wardrobeVer++;
  skinSubs.forEach((f) => f());
  wardrobeSubs.forEach((f) => f());
}

type StudioKind = Exclude<ShopKind, 'gun' | 'aura'>;
interface StudioTask { id: string; kind: StudioKind; i: number }

const CAM_SPEC: Record<StudioKind, { w: number; h: number; fov: number; cy: number; cz: number; ty: number; yaw: number }> = {
  outfit: { w: 240, h: 300, fov: 26, cy: 0.96, cz: 4.15, ty: 0.88, yaw: 0.30 },
  topIn: { w: 240, h: 240, fov: 25, cy: 1.28, cz: 2.15, ty: 1.22, yaw: 0.24 },
  topOut: { w: 240, h: 240, fov: 25, cy: 1.26, cz: 2.25, ty: 1.20, yaw: 0.28 },
  legs: { w: 240, h: 240, fov: 25, cy: 0.62, cz: 2.55, ty: 0.56, yaw: 0.26 },
  feet: { w: 240, h: 200, fov: 24, cy: 0.16, cz: 1.18, ty: 0.09, yaw: 0.48 },
  belt: { w: 240, h: 200, fov: 24, cy: 1.04, cz: 1.48, ty: 1.00, yaw: 0.22 },
  hat: { w: 240, h: 190, fov: 24, cy: 1.66, cz: 1.54, ty: 1.61, yaw: 0.28 },
  glasses: { w: 240, h: 190, fov: 23, cy: 1.64, cz: 1.32, ty: 1.61, yaw: 0.24 },
  mask: { w: 240, h: 190, fov: 23, cy: 1.60, cz: 1.32, ty: 1.57, yaw: 0.26 },
  neck: { w: 240, h: 200, fov: 24, cy: 1.44, cz: 1.28, ty: 1.41, yaw: 0.16 },
};

function studioAvatar(t: StudioTask): Avatar {
  const base: Avatar = { ...NEW_AVATAR, sex: 0, skin: 2, hair: 1, tint: 0, outfit: 2, face: 0 };
  if (t.kind === 'outfit') return { ...base, outfit: t.i };
  if (t.kind === 'topIn') return { ...base, outfit: 2, topIn: t.i };
  if (t.kind === 'topOut') return { ...base, outfit: 2, topIn: 3, topOut: t.i };
  if (t.kind === 'legs') return { ...base, outfit: 2, topIn: 3, legs: t.i };
  if (t.kind === 'feet') return { ...base, outfit: 2, legs: 1, feet: t.i };
  if (t.kind === 'belt') return { ...base, outfit: 0, topIn: 1, legs: 6, belt: t.i };
  if (t.kind === 'hat') return { ...base, outfit: 0, hat: t.i };
  if (t.kind === 'glasses') return { ...base, outfit: 2, glasses: t.i };
  if (t.kind === 'mask') return { ...base, outfit: 2, mask: t.i };
  return { ...base, outfit: 2, topIn: 2, neck: t.i }; // dark tank makes gold/silver/diamond necklaces pop
}

/** Progressively renders 3D studio photos for every wearable item without blocking the UI thread. */
export function queueWardrobeShots(R: THREE.WebGLRenderer, kit: OperatorKit, cancelled: () => boolean) {
  if (!skinVer) drawSkinShots(R);
  if (wardrobeActive) return;
  const tasks: StudioTask[] = [];
  const push = (kind: StudioKind, list: readonly { id: string }[]) => {
    list.forEach((o, i) => {
      if (!wardrobeShots[o.id]) tasks.push({ id: o.id, kind, i });
    });
  };
  push('outfit', OUTFITS);
  push('topIn', TOPS_IN);
  push('topOut', TOPS_OUT);
  push('legs', BOTTOMS);
  push('feet', FOOTWEAR);
  push('belt', BELTS);
  push('hat', HATS);
  push('glasses', GLASSES);
  push('mask', MASKS);
  push('neck', NECKS);
  if (!tasks.length) return;
  wardrobeActive = true;

  const S = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  const env = pm.fromScene(new RoomEnvironment(), 0.025);
  S.environment = env.texture;
  S.environmentIntensity = 0.88;
  const key = new THREE.DirectionalLight(0xfff1dc, 2.5);
  key.position.set(-1.8, 2.8, 2.9);
  const rim = new THREE.DirectionalLight(0xaad4ff, 2.6);
  rim.position.set(2.0, 2.2, -2.4);
  const fill = new THREE.DirectionalLight(0xffd7b0, 1.0);
  fill.position.set(1.6, 0.8, 2.2);
  S.add(key, rim, fill);
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const rts = new Map<string, THREE.WebGLRenderTarget>();
  const getRt = (w: number, h: number) => {
    const k = `${w}x${h}`;
    let rt = rts.get(k);
    if (!rt) rts.set(k, (rt = new THREE.WebGLRenderTarget(w, h, { samples: 2, type: THREE.HalfFloatType })));
    return rt;
  };
  const cam = new THREE.PerspectiveCamera(25, 1, 0.1, 20);

  const cleanup = () => {
    rts.forEach((rt) => rt.dispose());
    env.dispose();
    pm.dispose();
    wardrobeActive = false;
  };

  let dirty = 0;
  const flush = () => {
    if (!dirty) return;
    dirty = 0;
    wardrobeVer++;
    wardrobeSubs.forEach((f) => f());
  };

  const nextTask = (): StudioTask | undefined => {
    if (preferredKind) {
      const idx = tasks.findIndex((t) => t.kind === preferredKind);
      if (idx >= 0) return tasks.splice(idx, 1)[0];
    }
    return tasks.shift();
  };

  const step = () => {
    if (cancelled() || R.getContext().isContextLost()) {
      flush();
      cleanup();
      return;
    }
    const old = {
      t: R.getRenderTarget(),
      tone: R.toneMapping,
      exp: R.toneMappingExposure,
      auto: R.autoClear,
      a: R.getClearAlpha(),
      c: R.getClearColor(new THREE.Color()),
      sh: R.shadowMap.enabled,
      sha: R.shadowMap.autoUpdate,
    };
    R.shadowMap.enabled = false;
    R.shadowMap.autoUpdate = false;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.12;
    R.autoClear = true;
    R.setClearColor(0, 0);

    const deadline = performance.now() + 7;
    let made = 0;
    while (tasks.length > 0 && (made === 0 || performance.now() < deadline)) {
      const t = nextTask();
      if (!t || wardrobeShots[t.id]) continue;
      const spec = CAM_SPEC[t.kind];
      cam.fov = spec.fov;
      cam.aspect = spec.w / spec.h;
      cam.position.set(0, spec.cy, spec.cz);
      cam.lookAt(0, spec.ty, 0);
      cam.updateProjectionMatrix();
      const look = packLook(studioAvatar(t));
      const op = new Operator(kit, look);
      S.add(op.root);
      const st: OperatorState = {
        x: 0, y: 0, z: 0, yaw: Math.PI + spec.yaw, pitch: -0.02,
        vx: 0, vz: 0, stance: 0, mode: MODE.ground, ads: false, reloading: false,
        using: false, swim: false, grounded: true, gun: null, att: 0,
        vest: 0, helmet: 0, bag: 0, plant: false, rest: true, gaze: 0,
      };
      op.update(st, 0.016, true);
      op.update(st, 0.016, true);
      const rt = getRt(spec.w, spec.h);
      R.setRenderTarget(rt);
      R.clear();
      R.render(S, cam);
      wardrobeShots[t.id] = readShot(R, rt, c, g, spec.w, spec.h, 1.05);
      S.remove(op.root);
      op.dispose();
      dirty++;
      made++;
    }
    R.setRenderTarget(old.t);
    R.toneMapping = old.tone;
    R.toneMappingExposure = old.exp;
    R.autoClear = old.auto;
    R.setClearColor(old.c, old.a);
    R.shadowMap.enabled = old.sh;
    R.shadowMap.autoUpdate = old.sha;
    flush();
    if (tasks.length > 0) requestAnimationFrame(step);
    else cleanup();
  };
  requestAnimationFrame(step);
}

let iconsActive = false;
/** Progressively renders all bag/HUD item icons across frames (max 6ms/frame) so match entry never stalls. */
export function queueIcons(R: THREE.WebGLRenderer, cancelled: () => boolean) {
  if (ver || iconsActive) return;
  const todo = ALL_ITEMS.filter((id) => !shots[id]);
  if (!todo.length) return;
  iconsActive = true;
  const S = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  const env = pm.fromScene(new RoomEnvironment(), 0.03);
  S.environment = env.texture;
  S.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xfff1dd, 1.9);
  key.position.set(-1.5, 2.4, 2.2);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 2.4);
  rim.position.set(1.5, 1.6, -2.5);
  S.add(key, rim);
  const mat = gunMaterial();
  patchGun(mat);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const rtGun = new THREE.WebGLRenderTarget(384, 160, { samples: 2, type: THREE.HalfFloatType });
  const rtItem = new THREE.WebGLRenderTarget(128, 128, { samples: 2, type: THREE.HalfFloatType });
  const clearCol = new THREE.Color();

  const cleanup = () => {
    rtGun.dispose();
    rtItem.dispose();
    mat.dispose();
    env.dispose();
    pm.dispose();
    iconsActive = false;
  };
  let idx = 0;
  const step = () => {
    if (cancelled() || R.getContext().isContextLost()) {
      cleanup();
      return;
    }
    const old = {
      t: R.getRenderTarget(),
      tone: R.toneMapping,
      exp: R.toneMappingExposure,
      auto: R.autoClear,
      a: R.getClearAlpha(),
      c: R.getClearColor(clearCol),
      sh: R.shadowMap.enabled,
      sha: R.shadowMap.autoUpdate,
    };
    R.shadowMap.enabled = false;
    R.shadowMap.autoUpdate = false;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.25;
    R.autoClear = true;
    R.setClearColor(0, 0);
    const deadline = performance.now() + 6;
    let made = 0;
    while (idx < todo.length && (made === 0 || performance.now() < deadline)) {
      const id = todo[idx++];
      const gun = isGun(id);
      const [W, H] = gun ? [384, 160] : [128, 128];
      const geo = gun ? gunGeometry(id) : itemGeometry(id);
      const m = new THREE.Mesh(geo, mat);
      if (gun) m.rotation.set(0.05, -Math.PI / 2 - 0.12, 0, 'XYZ');
      else m.rotation.set(0.5, id.startsWith('vest') || id.startsWith('bag') ? 0 : -0.7, 0, 'XYZ');
      if (id.startsWith('vest') || id.startsWith('bag')) m.rotation.x = 1.15;
      S.add(m);
      m.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(m, true);
      const mid = b.getCenter(new THREE.Vector3());
      const sz = b.getSize(new THREE.Vector3());
      const half = Math.max(sz.x / 2, ((sz.y / 2) * W) / H) * 1.05;
      cam.left = -half;
      cam.right = half;
      cam.top = (half * H) / W;
      cam.bottom = -cam.top;
      cam.position.set(mid.x, mid.y, mid.z + 3);
      cam.updateProjectionMatrix();
      const rt = gun ? rtGun : rtItem;
      R.setRenderTarget(rt);
      R.clear();
      R.render(S, cam);
      shots[id] = readShot(R, rt, c, g, W, H, 1.05);
      S.remove(m);
      if (!gun) geo.dispose();
      made++;
    }
    R.setRenderTarget(old.t);
    R.toneMapping = old.tone;
    R.toneMappingExposure = old.exp;
    R.autoClear = old.auto;
    R.setClearColor(old.c, old.a);
    R.shadowMap.enabled = old.sh;
    R.shadowMap.autoUpdate = old.sha;
    if (made > 0) {
      ver++;
      subs.forEach((f) => f());
    }
    if (idx < todo.length) requestAnimationFrame(step);
    else cleanup();
  };
  requestAnimationFrame(step);
}

export function drawIcons(R: THREE.WebGLRenderer) {
  if (ver) return;
  const S = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  const env = pm.fromScene(new RoomEnvironment(), 0.03);
  S.environment = env.texture;
  S.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xfff1dd, 1.9);
  key.position.set(-1.5, 2.4, 2.2);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 2.4);
  rim.position.set(1.5, 1.6, -2.5);
  S.add(key, rim);
  const mat = gunMaterial();
  patchGun(mat);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10);
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const old = { t: R.getRenderTarget(), tone: R.toneMapping, exp: R.toneMappingExposure, auto: R.autoClear, a: R.getClearAlpha(), c: R.getClearColor(new THREE.Color()) };
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.25;
  R.autoClear = true;
  R.setClearColor(0, 0);
  for (const id of ALL_ITEMS) {
    const gun = isGun(id);
    const [W, H] = gun ? [384, 160] : [128, 128];
    const geo = gun ? gunGeometry(id) : itemGeometry(id);
    const m = new THREE.Mesh(geo, mat);
    if (gun) m.rotation.set(0.05, -Math.PI / 2 - 0.12, 0, 'XYZ');
    else m.rotation.set(0.5, id.startsWith('vest') || id.startsWith('bag') ? 0 : -0.7, 0, 'XYZ');
    if (id.startsWith('vest') || id.startsWith('bag')) m.rotation.x = 1.15;
    S.add(m);
    m.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(m, true);
    const mid = b.getCenter(new THREE.Vector3());
    const sz = b.getSize(new THREE.Vector3());
    const half = Math.max(sz.x / 2, ((sz.y / 2) * W) / H) * 1.05;
    cam.left = -half;
    cam.right = half;
    cam.top = (half * H) / W;
    cam.bottom = -cam.top;
    cam.position.set(mid.x, mid.y, mid.z + 3);
    cam.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
    R.setRenderTarget(rt);
    R.clear();
    R.render(S, cam);
    const px = new Uint16Array(W * H * 4);
    R.readRenderTargetPixels(rt, 0, 0, W, H, px);
    c.width = W;
    c.height = H;
    const im = g.createImageData(W, H);
    const h2f = THREE.DataUtils.fromHalfFloat;
    const film = (v: number) => {
      const x = v * 1.05;
      const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      return Math.pow(Math.min(1, Math.max(0, y)), 1 / 2.2) * 255;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const s = ((H - 1 - y) * W + x) * 4;
      const d = (y * W + x) * 4;
      const a = h2f(px[s + 3]);
      if (a < 0.004) continue;
      im.data[d] = film(h2f(px[s]) / a);
      im.data[d + 1] = film(h2f(px[s + 1]) / a);
      im.data[d + 2] = film(h2f(px[s + 2]) / a);
      im.data[d + 3] = Math.min(1, a) * 255;
    }
    g.putImageData(im, 0, 0);
    shots[id] = c.toDataURL('image/png');
    rt.dispose();
    S.remove(m);
    if (!gun) geo.dispose();
  }
  R.setRenderTarget(old.t);
  R.toneMapping = old.tone;
  R.toneMappingExposure = old.exp;
  R.autoClear = old.auto;
  R.setClearColor(old.c, old.a);
  mat.dispose();
  env.dispose();
  pm.dispose();
  ver++;
  subs.forEach((f) => f());
}
