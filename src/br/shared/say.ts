/** Typed chat: what a line may hold, on both sides of the wire. */
export const SAY_MAX = 120;
export type Channel = 'team' | 'room' | 'dm' | 'world';
export interface ChatLine {
  id: number;
  ch: Channel;
  /** who wrote it, by a key that only means something inside this team or room */
  key: string;
  /** between two friends: whose conversation this is */
  with?: string;
  name: string;
  me: boolean;
  text: string;
  at: number;
}
export interface Talkmate { key: string; name: string; muted: boolean }
export interface ChatAck {
  ok: boolean;
  error?: string;
  people?: Talkmate[];
  /** everybody this player has blocked, under a handle that cannot be turned back into an account */
  blocked?: Array<{ key: string; name: string }>;
  lines?: ChatLine[];
}

/** One line, no control or invisible characters, no walls of the same letter. */
export function cleanSay(v: unknown): string {
  if (typeof v !== 'string') return '';
  return v
    .slice(0, SAY_MAX * 4)
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
    // a stack of vowels and tone marks climbs over the lines above
    .replace(/([\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u0300-\u036f])(?:[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u0300-\u036f]){2,}/g, '$1')
    .replace(/(.)\1{7,}/gu, (_m, c: string) => c.repeat(8))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SAY_MAX)
    .trim();
}
const RUDE = ['ควย', 'เหี้ย', 'เย็ด', 'หีมึง', 'สัส', 'ไอ้สัตว์', 'อีดอก', 'กะหรี่', 'แม่มึง', 'พ่อมึงตาย', 'fuck', 'bitch', 'cunt', 'nigger', 'faggot'];
const RUDE_RE = new RegExp(RUDE.join('|'), 'gi');
/** Stars over the coarsest words, on the reader's side, so everybody decides for themselves. */
export const softSay = (s: string) => s.replace(RUDE_RE, (m) => '*'.repeat(Math.min(6, m.length)));

/** One tap instead of typing, for thumbs that are busy. */
export const QUICK = ['ตามมา', 'ขอช่วยหน่อย', 'รอก่อน', 'เจอศัตรูทางนี้', 'ขอกระสุนหน่อย', 'มียาไหม', 'ไปกันเลย', 'ขอบคุณ'] as const;
