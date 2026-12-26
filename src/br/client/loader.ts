import { detectTouchDevice } from '../../shared/controls';
import { getWorld } from '../shared/world';
import { loadBrAssets, type BrAssets } from './assets';
import { BR_QUALITY, guessTier, learnedTier, type BrTier } from './quality';

/** One download shared by the friend lobby, which starts it early, and the match, which needs it. */
interface AssetJob { key: string; p: Promise<BrAssets>; last: [number, string]; subs: Set<(v: number, label: string) => void> }
let assetCache: AssetJob | null = null;
export function brAssets(t: BrTier, on: (v: number, label: string) => void): AssetJob {
  const Q = BR_QUALITY[t];
  const key = `${Q.texSize}${t === 'low' ? 's' : ''}`;
  if (!assetCache || assetCache.key !== key) {
    const j = { key, last: [0, 'เตรียมสนามรบ'], subs: new Set() } as unknown as AssetJob;
    j.p = loadBrAssets(Q.texSize, Q.aniso, (v, label) => {
      j.last = [v, label];
      j.subs.forEach((f) => f(v, label));
    }, t === 'low');
    j.p.catch(() => {
      if (assetCache === j) assetCache = null;
    });
    assetCache = j;
  }
  assetCache.subs.add(on);
  on(...assetCache.last);
  return assetCache;
}
export function pickTier(touch: boolean, tier: BrTier | 'auto') {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) throw new Error('เบราว์เซอร์นี้ไม่รองรับ WebGL2 ลองใช้ Chrome หรือ Edge รุ่นล่าสุด');
  const guess = guessTier(gl, touch);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { guess, t: (tier === 'auto' ? learnedTier(guess) : tier) as BrTier };
}
/** Downloads the island while friends are still gathering, so everybody drops in together. */
export function preloadBr(on: (v: number) => void) {
  try {
    const j = brAssets(pickTier(detectTouchDevice(), loadTier()).t, (v) => on(Math.min(0.99, v)));
    void j.p.then(() => {
      on(1);
      window.setTimeout(getWorld, 300);
    }, () => on(0));
  } catch {
    /* the match itself explains what is missing */
  }
}
const TIER_KEY = 'sf_br_quality';
export function loadTier(): BrTier | 'auto' {
  try {
    const v = localStorage.getItem(TIER_KEY) as BrTier | null;
    if (v && v in BR_QUALITY) return v;
  } catch {
    /* storage unavailable */
  }
  return 'auto';
}
export function saveTier(t: BrTier | 'auto') {
  try {
    if (t === 'auto') localStorage.removeItem(TIER_KEY);
    else localStorage.setItem(TIER_KEY, t);
  } catch {
    /* storage unavailable */
  }
}
