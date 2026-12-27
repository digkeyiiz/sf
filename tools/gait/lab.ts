/**
 * Runs the game's own body (Operator) without a browser, so its joints can be measured like a person in a gait laboratory.
 * npx tsx tools/gait/measure.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const pub = path.resolve(import.meta.dirname, '../../public');
const G = globalThis as any;
G.__BR_ASSET_V__ = 'lab';
const real = G.fetch;
G.fetch = async (u: any, o: any) => {
  const s = String(u?.url ?? u).split('?')[0];
  if (/^(blob:|data:|https?:)/.test(s)) return real(u, o);
  const b = fs.readFileSync(path.join(pub, s.replace(/^\.?\//, '')));
  return new Response(b);
};
class Img { onload: any; onerror: any; width = 4; height = 4; set src(_: string) { setTimeout(() => this.onload?.()); } addEventListener(k: string, f: any) { if (k === 'load') this.onload = f; } removeEventListener() {} }
G.Image = Img;
G.self ??= G;
const pixels = (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) });
const none = () => ({ width: 10, addColorStop() {} });
const ctx = new Proxy({}, { get: (_t, k) => (String(k).endsWith('ImageData') ? pixels : none), set: () => true });
G.document ??= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }), createElementNS: () => new Img(), documentElement: { lang: 'th', style: {} }, addEventListener() {}, fonts: null };
G.localStorage ??= { getItem: () => null, setItem() {} };
G.window ??= G;

export async function lab() {
  const { loadAvatar } = await import('../../src/br/client/avatar');
  const { loadMoves } = await import('../../src/br/client/assets');
  const { OperatorKit, Operator } = await import('../../src/br/client/Operator');
  const url = (f: string) => `/assets/br/${f}`;
  const glb = fs.readFileSync(path.join(pub, 'assets/br/rig.glb'));
  const rig: any = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) as ArrayBuffer, '');
  const [avatar, moves] = await Promise.all([loadAvatar(url, 1), loadMoves()]);
  const kit = new OperatorKit({ avatar, soldier: { scene: rig.scene, animations: moves() } } as any, () => {}, new THREE.Texture());
  return { kit, Operator, THREE };
}
