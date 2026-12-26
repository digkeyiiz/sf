export type BrTier = 'low' | 'medium' | 'high' | 'ultra';
export interface BrQuality {
  tier: BrTier;
  texSize: number;
  aniso: number;
  cascades: number;
  shadowMap: number;
  shadowFar: number;
  grassNear: number; // instances per side, near ring
  grassFar: number;
  grassRadius: number;
  grassFarR: number;
  treeLod0: number;
  treeLod1: number;
  treeShadow: number;
  impostorFar: number;
  detailFar: number;
  structFar: number;
  post: boolean;
  ao: boolean;
  aoHalf: boolean;
  bloom: boolean;
  smaa: boolean;
  maxPixelRatio: number;
  minScale: number;
  view: number;
}
export const BR_QUALITY: Record<BrTier, BrQuality> = {
  ultra: { tier: 'ultra', texSize: 1024, aniso: 16, cascades: 4, shadowMap: 2048, shadowFar: 340, grassNear: 225, grassFar: 320, grassRadius: 27, grassFarR: 120, treeLod0: 62, treeLod1: 170, treeShadow: 150, impostorFar: 1500, detailFar: 240, structFar: 1500, post: true, ao: true, aoHalf: false, bloom: true, smaa: true, maxPixelRatio: 1.5, minScale: 0.75, view: 2600 },
  high: { tier: 'high', texSize: 1024, aniso: 8, cascades: 3, shadowMap: 2048, shadowFar: 240, grassNear: 175, grassFar: 250, grassRadius: 21, grassFarR: 88, treeLod0: 44, treeLod1: 125, treeShadow: 95, impostorFar: 1300, detailFar: 150, structFar: 1300, post: true, ao: true, aoHalf: true, bloom: true, smaa: true, maxPixelRatio: 1, minScale: 0.6, view: 2400 },
  medium: { tier: 'medium', texSize: 512, aniso: 4, cascades: 2, shadowMap: 1536, shadowFar: 130, grassNear: 122, grassFar: 176, grassRadius: 16, grassFarR: 62, treeLod0: 26, treeLod1: 85, treeShadow: 55, impostorFar: 950, detailFar: 90, structFar: 950, post: true, ao: false, aoHalf: true, bloom: true, smaa: true, maxPixelRatio: 1, minScale: 0.55, view: 2000 },
  low: { tier: 'low', texSize: 512, aniso: 2, cascades: 1, shadowMap: 1024, shadowFar: 60, grassNear: 62, grassFar: 88, grassRadius: 10, grassFarR: 36, treeLod0: 12, treeLod1: 55, treeShadow: 25, impostorFar: 700, detailFar: 55, structFar: 750, post: false, ao: false, aoHalf: true, bloom: false, smaa: false, maxPixelRatio: 1, minScale: 0.5, view: 1500 },
};

const ORDER: BrTier[] = ['low', 'medium', 'high', 'ultra'];
const KEY = 'sf_br_auto';
/** What the automatic mode learned on this machine in earlier matches. */
export function learnedTier(guess: BrTier): BrTier {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null') as { guess: BrTier; tier: BrTier } | null;
    if (v && v.guess === guess && ORDER.includes(v.tier)) return v.tier;
  } catch {
    /* storage unavailable */
  }
  return guess;
}
export function learnSlower(guess: BrTier, now: BrTier) {
  const i = ORDER.indexOf(now);
  if (i <= 0) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ guess, tier: ORDER[i - 1] }));
  } catch {
    /* storage unavailable */
  }
}

/** Cheap first guess from the GPU string; the adaptive scaler corrects it while playing. */
export function guessTier(gl: WebGL2RenderingContext | null, mobile: boolean): BrTier {
  if (!gl) return 'low';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 'low';
  if (mobile) return /Adreno \(TM\) (7[3-9]|8)|Apple (A1[5-9]|GPU)|Mali-G7[1-9]/i.test(name) ? 'medium' : 'low';
  if (/RTX [3-9]0[6-9]|RTX [45]\d{3}|RX (6[7-9]|7[6-9]|9)\d{2}|M[2-9] (Pro|Max|Ultra)|M[3-9]\b/i.test(name)) return 'ultra';
  if (/RTX|GTX 1[06-9]|RX [5-7]\d{3}|RX 5[78]0|Arc|M[1-9]\b/i.test(name)) return 'high';
  return 'medium';
}
