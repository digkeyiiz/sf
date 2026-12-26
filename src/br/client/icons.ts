import * as THREE from 'three';
import { useSyncExternalStore } from 'react';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ALL_ITEMS, isGun, type ItemId } from '../shared/items';
import { gunGeometry, gunMaterial, patchGun } from './guns';
import { itemGeometry } from './props';

/** Photographs of the real models for the bag and the HUD, taken once with the game's own renderer. */
const shots: Partial<Record<ItemId, string>> = {};
let ver = 0;
const subs = new Set<() => void>();
export const useIcons = () => {
  useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => ver);
  return shots;
};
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
    // guns straight from the side, everything else from above the corner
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
    // render targets stay linear: grade by hand while copying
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
