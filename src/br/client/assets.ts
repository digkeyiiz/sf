import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadAvatar, type AvatarData } from './avatar';

/** Base URL of the open-world asset pack. Overridable for standalone builds. */
let base = '/assets/br/';
export function setAssetBase(url: string) {
  base = url;
}
declare const __BR_ASSET_V__: string | undefined;
const V = typeof __BR_ASSET_V__ === 'string' ? `?v=${__BR_ASSET_V__}` : '';
export const assetUrl = (f: string) => base + f + (base[0] === '/' ? V : '');

export interface VegLod { geo: THREE.BufferGeometry }
export interface Species { name: string; r: number; h: number; half: number; lods: THREE.BufferGeometry[] }
export interface BrAssets {
  avatar: AvatarData;
  terrainColor: THREE.DataArrayTexture;
  terrainNormal: THREE.DataArrayTexture;
  structColor: THREE.DataArrayTexture;
  structNormal: THREE.DataArrayTexture;
  veg: THREE.DataArrayTexture;
  impColor: THREE.Texture;
  impNormal: THREE.Texture;
  sky: THREE.Texture;
  waterNormal: THREE.Texture;
  species: Species[];
  rocks: THREE.BufferGeometry[];
  soldier: { scene: THREE.Group; animations: THREE.AnimationClip[] };
  structAo: Uint8Array;
}

function image(file: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => {
      if (typeof i.decode === 'function') i.decode().then(() => res(i), () => res(i));
      else res(i);
    };
    i.onerror = () => rej(new Error('โหลดไฟล์ไม่สำเร็จ: ' + file));
    i.src = assetUrl(file);
  });
}

async function strip(file: string, layers: number, size: number, srgb: boolean, flip: boolean, aniso: number, alphaFile?: string) {
  const [img, aimg] = await Promise.all([image(file), alphaFile ? image(alphaFile) : Promise.resolve(null)]);
  const out = new Uint8Array(size * size * 4 * layers);
  // read one layer at a time: keeps the canvas small enough for phones
  const cell = img.naturalHeight / layers;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  const drawLayer = (src: HTMLImageElement, l: number) => {
    if (flip) {
      g.save();
      g.translate(0, size);
      g.scale(1, -1);
      g.drawImage(src, 0, l * cell, src.naturalWidth, cell, 0, 0, size, size);
      g.restore();
    } else {
      g.drawImage(src, 0, l * cell, src.naturalWidth, cell, 0, 0, size, size);
    }
  };
  for (let l = 0; l < layers; l++) {
    drawLayer(img, l);
    const d = g.getImageData(0, 0, size, size).data;
    if (aimg) {
      drawLayer(aimg, l);
      const a = g.getImageData(0, 0, size, size).data;
      for (let i = 0; i < d.length; i += 4) d[i + 3] = a[i];
    }
    out.set(d, l * size * size * 4);
    if ((l & 1) === 1 && l + 1 < layers) await new Promise<void>((r) => setTimeout(r, 0));
  }
  const t = new THREE.DataArrayTexture(out, size, size, layers);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

async function tex(file: string, srgb: boolean, repeat: boolean, aniso = 4) {
  const t = new THREE.Texture(await image(file));
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

interface Packed { n: number; ni: number; scale: number; p: number; nr: number; u: number; c: number; i: number; i32: boolean }

function geom(buf: ArrayBuffer, h: Packed): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const src = new Int16Array(buf, h.p, h.n * 4);
  const pos = new Float32Array(h.n * 3);
  const k = h.scale / 32767;
  for (let i = 0; i < h.n; i++) {
    pos[i * 3] = src[i * 4] * k;
    pos[i * 3 + 1] = src[i * 4 + 1] * k;
    pos[i * 3 + 2] = src[i * 4 + 2] * k;
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, h.nr, h.n * 4), 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, h.u, h.n * 2), 2));
  // r = baked AO, g = wind weight, b = texture layer
  g.setAttribute('aVeg', new THREE.BufferAttribute(new Uint8Array(buf, h.c, h.n * 4), 4, false));
  g.setIndex(new THREE.BufferAttribute(h.i32 ? new Uint32Array(buf, h.i, h.ni) : new Uint16Array(buf, h.i, h.ni), 1));
  return g;
}

interface MoveMeta { bones: string[]; clips: Record<string, { off: number; n: number; dur: number }> }
/** Retargeted motion library (tools/br-bake/bake_moves.mjs): hips position and bone rotations as 16-bit numbers. */
export async function loadMoves() {
  const [meta, bin] = await Promise.all([
    fetch(assetUrl('moves.json')).then((r) => r.json() as Promise<MoveMeta>),
    fetch(assetUrl('moves.bin')).then((r) => r.arrayBuffer()).then((b) => new Int16Array(b)),
  ]);
  // a hand at ease: fingers a little curled, more towards the small one
  const curl: Array<[string, number]> = [];
  for (const [f, a] of [['Index', 0.24], ['Middle', 0.32], ['Ring', 0.4], ['Pinky', 0.46]] as const) for (const i of [1, 2, 3]) curl.push([f + i, a * [0.8, 1.15, 0.7][i - 1]]);
  return () => Object.entries(meta.clips).map(([name, c]) => {
    const B = meta.bones.length;
    const row = 3 + B * 4;
    const t = new Float32Array(c.n).map((_, i) => (c.dur * i) / (c.n - 1));
    const col = (at: number, w: number, k: number) => {
      const o = new Float32Array(c.n * w);
      for (let i = 0; i < c.n; i++) for (let j = 0; j < w; j++) o[i * w + j] = bin[c.off + i * row + at + j] / k;
      return o;
    };
    const tracks: THREE.KeyframeTrack[] = [new THREE.VectorKeyframeTrack('mixamorigHips.position', t as unknown as number[], col(0, 3, 100) as unknown as number[])];
    meta.bones.forEach((b, i) => tracks.push(new THREE.QuaternionKeyframeTrack(`mixamorig${b}.quaternion`, t as unknown as number[], col(3 + i * 4, 4, 32767) as unknown as number[])));
    for (const sd of ['Left', 'Right']) for (const [f, a] of curl) tracks.push(new THREE.QuaternionKeyframeTrack(`mixamorig${sd}Hand${f}.quaternion`, [0], [0, 0, Math.sin(a / 2), Math.cos(a / 2)]));
    return new THREE.AnimationClip(name, c.dur, tracks);
  });
}

export async function loadBrAssets(texSize: number, aniso: number, onProgress: (p: number, label: string) => void, small = false): Promise<BrAssets> {
  let done = 0;
  const total = 13;
  const step = <T,>(p: Promise<T>, label: string) => p.then((v) => {
    done++;
    onProgress(done / total, label);
    return v;
  });
  // the chart and the shop boards are painted with the game's own lettering
  const type = Promise.all(['400 40px "Sign"', '500 20px "Field"', '600 20px "Field"'].map((f) => document.fonts?.load(f, 'กขคง12'))).catch(() => null);
  const vs = Math.min(512, texSize);
  // machines that only keep 512 px per layer download the half-size strips
  const S = texSize <= 512 ? '_s.jpg' : '.jpg';
  const I = small ? '_s.jpg' : '.jpg';
  const veg = (async () => {
    const [head, bin] = await Promise.all([
      fetch(assetUrl('veg.json')).then((r) => r.json()),
      fetch(assetUrl('veg.bin')).then((r) => r.arrayBuffer()),
    ]);
    return {
      species: head.species.map((s: { name: string; r: number; h: number; half: number; lods: Packed[] }) => ({ name: s.name, r: s.r, h: s.h, half: s.half, lods: s.lods.map((l) => geom(bin, l)) })) as Species[],
      rocks: (head.rocks as Packed[]).map((r) => geom(bin, r)),
    };
  })();
  const [terrainColor, terrainNormal, structColor, structNormal, vegTex, impColor, impNormal, sky, waterNormal, v, soldier, structAo, moves, avatar] = await Promise.all([
    step(strip('terrain_color' + S, 7, texSize, true, false, aniso), 'พื้นผิวภูมิประเทศ'),
    step(strip('terrain_normal' + S, 7, texSize, false, false, aniso), 'รายละเอียดพื้นดิน'),
    step(strip('struct_color' + S, 8, texSize, true, true, aniso), 'วัสดุอาคาร'),
    step(strip('struct_normal' + S, 8, texSize, false, true, aniso), 'รายละเอียดอาคาร'),
    step(strip('veg_color.jpg', 9, vs, true, false, Math.min(4, aniso), 'veg_alpha.jpg'), 'ต้นไม้และหญ้า'),
    step(tex('imp_color' + I, true, false, 4), 'ป่าระยะไกล'),
    tex('imp_normal' + I, false, false, 4),
    step(tex('sky.jpg', false, true, 1), 'ท้องฟ้า'),
    step(tex('water_normal.jpg', false, true, 4), 'ทะเล'),
    step(veg, 'โมเดลพืชพรรณ'),
    step(new GLTFLoader().loadAsync(assetUrl('rig.glb')), 'ตัวละคร'),
    step(fetch(assetUrl('struct_ao.bin')).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)), 'แสงเงาในอาคาร'),
    step(loadMoves(), 'ท่าทางตัวละคร'),
    step(loadAvatar(assetUrl, aniso), 'ชุดและทรงผม'),
  ]);
  sky.minFilter = THREE.LinearFilter;
  sky.generateMipmaps = false;
  sky.wrapT = THREE.ClampToEdgeWrapping;
  await Promise.race([type, new Promise<void>((r) => setTimeout(r, 300))]);
  return {
    terrainColor, terrainNormal, structColor, structNormal, veg: vegTex, impColor, impNormal, sky, waterNormal,
    species: v.species, rocks: v.rocks,
    soldier: { scene: soldier.scene as THREE.Group, animations: moves() },
    structAo, avatar,
  };
}
