/** Season rank and career figures of the open world. Shared, so the results screen and the server always agree. */
export interface Career {
  /** season the rank points belong to, as YYYY-MM */
  sn: string;
  rp: number;
  /** best points of this season */
  hi: number;
  /** ranked matches and wins of this season */
  sm: number;
  sw: number;
  /** lifetime: matches, wins, top tens (as a share of the field), kills, headshots, damage, seconds alive, most kills in one match */
  n: number;
  w: number;
  t: number;
  k: number;
  h: number;
  d: number;
  s: number;
  bk: number;
}

export const TIERS = [
  { name: 'ทองแดง', from: 0, color: '#b0764a' },
  { name: 'เงิน', from: 300, color: '#b9c3c8' },
  { name: 'ทอง', from: 700, color: '#e2b13c' },
  { name: 'แพลทินัม', from: 1200, color: '#7fc4bd' },
  { name: 'เพชร', from: 1800, color: '#86b6f2' },
  { name: 'มาสเตอร์', from: 2600, color: '#ff7a52' },
] as const;
const STEPS = 3;

/** Thai time decides when a month, and with it a season, turns. */
export const seasonOf = (ms: number) => new Date(ms + 7 * 3600_000).toISOString().slice(0, 7);

export const freshCareer = (sn: string): Career => ({ sn, rp: 0, hi: 0, sm: 0, sw: 0, n: 0, w: 0, t: 0, k: 0, h: 0, d: 0, s: 0, bk: 0 });

/** A new month keeps half the points, so good players climb again without starting among beginners. */
export function rollSeason(c: Career, sn: string): Career {
  return c.sn === sn ? c : { ...c, sn, rp: Math.round(c.rp / 2), hi: Math.round(c.rp / 2), sm: 0, sw: 0 };
}

export interface Standing { tier: number; name: string; color: string; step: number; from: number; to: number; k: number }
/** Tier, division (3 is the lowest) and progress to the next division. */
export function standing(rp: number): Standing {
  let tier = 0;
  for (let i = 0; i < TIERS.length; i++) if (rp >= TIERS[i].from) tier = i;
  const T = TIERS[tier];
  if (tier === TIERS.length - 1) return { tier, name: T.name, color: T.color, step: 0, from: T.from, to: T.from, k: 1 };
  const span = (TIERS[tier + 1].from - T.from) / STEPS;
  const i = Math.min(STEPS - 1, Math.floor((rp - T.from) / span));
  const from = T.from + span * i;
  return { tier, name: T.name, color: T.color, step: STEPS - i, from: Math.round(from), to: Math.round(from + span), k: (rp - from) / span };
}
const ROMAN = ['', 'I', 'II', 'III'];
export const divisionOf = (s: Standing) => ROMAN[s.step];

/** Points for one online match. `place` counts teams; staying alive matters most, kills second, and the higher the tier the dearer a bad match. */
export function rankChange(rp: number, r: { place: number; total: number; kills: number; win: boolean }): number {
  const total = Math.max(2, r.total);
  const beat = 1 - (Math.min(r.place, total) - 1) / (total - 1);
  const t = standing(rp).tier;
  const v = -20 - t * 5 + 58 * Math.pow(beat, 1.15) + Math.min(r.kills, 12) * 4 + (r.win ? 18 : 0);
  return Math.max(-rp, Math.round(v)) || 0;
}

/** What a match did to the profile, sent back to the player. */
export interface Reward { exp: number; sp: number; rp?: number; ranked?: boolean; after?: number; /** level after the match, levels gained, coins for them */ level?: number; up?: number; prize?: number; /** survivor tokens, from the overrun town only */ tok?: number }
export interface TopRow { name: string; rp: number; n: number; w: number }
