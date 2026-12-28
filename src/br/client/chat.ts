import { useSyncExternalStore } from 'react';
import { getSocket } from '../../lib/socket';
import { softSay, type Channel, type ChatAck, type ChatLine, type Talkmate } from '../shared/say';

export interface Line extends ChatLine { /** when it arrived here, for fading */ seen: number }
interface State {
  /** the server knows typed talk; an older one stays silent, and then nothing about it is on screen */
  on: boolean;
  lines: Record<Channel, Line[]>;
  /** lines of a friend not looked at yet, by conversation */
  fresh: Record<string, number>;
  people: Talkmate[];
  blocked: Array<{ key: string; name: string }>;
}
let st: State = { on: false, lines: { team: [], room: [], dm: [], world: [] }, fresh: {}, people: [], blocked: [] };
const subs = new Set<() => void>();
const ears = new Set<(l: Line) => void>();
const put = (p: Partial<State>) => {
  st = { ...st, ...p };
  subs.forEach((f) => f());
};
const KEEP = 60;
/** the conversation on screen: its lines count as read */
let open = '';
let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  const s = getSocket();
  const knock = () =>
    s.timeout(8000).emit('chat:who', { ch: 'room' }, (err: unknown) => {
      if (st.on !== !err) put({ on: !err });
      if (!err) void chat.look('world');
    });
  s.on('connect', knock);
  if (s.connected) knock();
  s.on('chat:line', (l: ChatLine) => {
    if (!l || !st.lines[l.ch]) return;
    const line: Line = { ...l, text: softSay(l.text), seen: Date.now() };
    const fresh = l.ch === 'dm' && !l.me && l.with && l.with !== open ? { ...st.fresh, [l.with]: (st.fresh[l.with] ?? 0) + 1 } : st.fresh;
    put({ lines: { ...st.lines, [l.ch]: [...st.lines[l.ch], line].slice(-KEEP) }, fresh });
    if (!l.me) ears.forEach((f) => f(line));
  });
}
const ask = (e: string, q: object) =>
  new Promise<ChatAck>((done) => {
    const s = getSocket();
    if (!s.connected) return done({ ok: false, error: 'ยังต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง' });
    s.timeout(6000).emit(e, q, (err: unknown, r: ChatAck) => done(err ? { ok: false, error: 'เซิร์ฟเวอร์ไม่ตอบ ลองใหม่อีกครั้ง' } : r));
  });

export const chat = {
  on: () => st.on,
  say: (ch: Channel, text: string, to?: string) => ask('chat:say', { ch, text, to }),
  /** who is here, who is blocked, and what was said before */
  async look(ch: Channel, to?: string) {
    const r = await ask('chat:who', { ch, to });
    if (!r.ok) return;
    const old = (r.lines ?? []).map((l) => ({ ...l, text: softSay(l.text), seen: 0 }));
    // a private talk replaces only its own lines, a team or room everything of the last one
    const rest = ch === 'dm' ? st.lines.dm.filter((l) => !old.some((o) => o.id === l.id)) : st.lines[ch].filter((l) => old.every((o) => o.id < l.id) && old.length > 0);
    const seen = new Map(st.lines[ch].map((l) => [l.id, l.seen]));
    put({ ...(ch === 'world' ? {} : { people: r.people ?? [] }), blocked: r.blocked ?? [], lines: { ...st.lines, [ch]: [...old.map((l) => ({ ...l, seen: seen.get(l.id) ?? 0 })), ...rest].sort((a, b) => a.id - b.id).slice(-KEEP) } });
  },
  async hush(ch: Channel, key: string, how: 'mute' | 'block', on: boolean, to?: string) {
    const r = await ask('chat:hush', { ch, to, key, how, on });
    await chat.look(ch, to);
    return r;
  },
  read(key: string) {
    open = key;
    if (key && st.fresh[key]) {
      const { [key]: _, ...fresh } = st.fresh;
      put({ fresh });
    }
  },
  clear(ch: Channel) {
    if (st.lines[ch].length) put({ lines: { ...st.lines, [ch]: [] } });
  },
  /** Called for every line somebody else wrote. */
  hear(f: (l: Line) => void) {
    wire();
    ears.add(f);
    return () => void ears.delete(f);
  },
};
export function useChat(): State {
  wire();
  return useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => st);
}
