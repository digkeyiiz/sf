import { makeRng } from './rng.ts';

export type WeatherId = 'clear' | 'golden' | 'mist' | 'rain' | 'night';

/** The match seed picks the weather, so everyone in a room sees the same sky. */
export function weatherIdFor(seed: number): WeatherId {
  const v = makeRng(seed ^ 0x3c6e)();
  return v < 0.45 ? 'clear' : v < 0.66 ? 'golden' : v < 0.81 ? 'mist' : 'rain';
}
/** How far bots can make people out compared to a clear afternoon. */
export const SIGHT: Record<WeatherId, number> = { clear: 1, golden: 0.95, mist: 0.55, rain: 0.75, night: 0.5 };
