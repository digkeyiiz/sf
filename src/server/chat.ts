import fs from 'node:fs';
import path from 'node:path';
import { createHmac, randomBytes } from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import { cleanSay, type Channel, type ChatAck, type ChatLine } from '../br/shared/say.ts';

/** Somebody in the same team or friend room. `key` is what the others know them by. */
export interface Talker { key: string; name: string; accountId: string; socket: Socket | null }
export interface ChatHost {
  file: string;
  allow(key: string, max: number, windowMs: number): boolean;
  /** everybody in the asker's team or room, the asker included; null outside of one. `id` tells one team from the next */
  circle(ch: 'team' | 'room', s: Socket): { id: string; me: Talker; all: Talker[] } | null;
  nameOf(accountId: string): string;
  isFriend(a: string, b: string): boolean;
  /** a block ends a friendship */
  unlink(a: string, b: string): void;
  onEvent?(type: string, accountId: string, name: string, detail?: Record<string, unknown>): void;
}
interface Store { salt: string; block: Record<string, string[]>; mute: Record<string, string[]> }
const LIST_MAX = 200;
const KEEP = 30;

const KEEP_WORLD = 40;

/**
 * Typed chat for a team in a match and for friends in a waiting room, and the right not to hear somebody. Who is muted or
 * blocked is dropped here and never sent, so a changed client gains nothing; account ids stay on this side.
 */
export function createChat(io: Server, d: ChatHost) {
  let db: Store = { salt: randomBytes(16).toString('hex'), block: {}, mute: {} };
  try {
    const v = JSON.parse(fs.readFileSync(d.file, 'utf8')) as Partial<Store>;
    if (v && typeof v === 'object') db = { salt: typeof v.salt === 'string' && v.salt ? v.salt : db.salt, block: v.block ?? {}, mute: v.mute ?? {} };
  } catch {
    /* first start */
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    timer = null;
    try {
      fs.mkdirSync(path.dirname(d.file), { recursive: true });
      fs.writeFileSync(`${d.file}.tmp`, JSON.stringify(db), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(`${d.file}.tmp`, d.file);
    } catch {
      /* read-only disk */
    }
  };
  const save = () => {
    timer ??= setTimeout(flush, 400);
  };
  const has = (t: Record<string, string[]>, a: string, b: string) => !!t[a]?.includes(b);
  const put = (t: Record<string, string[]>, a: string, b: string, on: boolean) => {
    const l = (t[a] ?? []).filter((x) => x !== b);
    if (on) l.push(b);
    if (l.length) t[a] = l.slice(-LIST_MAX);
    else delete t[a];
  };
  const handle = (id: string) => createHmac('sha256', db.salt).update(id).digest('hex').slice(0, 16);
  /** Nothing passes between two people when either has blocked the other. */
  const apart = (a: string, b: string) => !!a && !!b && a !== b && (has(db.block, a, b) || has(db.block, b, a));
  /** Whether `to` is spared from what `from` says or types. */
  const hush = (from: string, to: string) => apart(from, to) || (!!from && !!to && has(db.mute, to, from));

  let seq = 1;
  /** the last lines of each team or room, for somebody who comes in late */
  const past = new Map<string, Array<{ line: Omit<ChatLine, 'me'>; by: string; at: number }>>();
  const last = new Map<string, { text: string; n: number }>();
  const sweep = setInterval(() => {
    const old = Date.now() - 20 * 60_000;
    for (const [k, l] of past) if (!l.length || l[l.length - 1].at < old) past.delete(k);
  }, 60_000);
  sweep.unref?.();

  io.on('connection', (s) => {
    const acc = () => String(s.data?.acc || '');
    const answer = (f: unknown): ((a: ChatAck) => void) => (typeof f === 'function' ? (f as (a: ChatAck) => void) : () => {});
    const chan = (v: unknown): Channel => (v === 'room' || v === 'dm' || v === 'world' ? v : 'team');
    /** a friend is named by the friend code the list already shows */
    const ring = (q: { ch?: unknown; to?: unknown }): ReturnType<ChatHost['circle']> => {
      const ch = chan(q?.ch);
      if (ch === 'world') {
        const me = acc();
        if (!me) return null;
        const all: Talker[] = [];
        for (const o of io.sockets.sockets.values()) {
          const a = String(o.data?.acc || '');
          if (a) all.push({ key: handle(a), name: d.nameOf(a) || 'ผู้เล่น', accountId: a, socket: o });
        }
        return { id: 'world', me: { key: handle(me), name: d.nameOf(me) || 'ผู้เล่น', accountId: me, socket: s }, all };
      }
      if (ch !== 'dm') return d.circle(ch, s);
      const me = acc();
      const to = String(q.to ?? '').slice(0, 24).toUpperCase();
      if (!me || !d.isFriend(me, to)) return null;
      const of = (id: string): Omit<Talker, 'socket'> => ({ key: handle(id), name: d.nameOf(id), accountId: id });
      const all: Talker[] = [];
      for (const o of io.sockets.sockets.values()) {
        const a = String(o.data?.acc || '');
        if (a === me || a === to) all.push({ ...of(a), socket: o });
      }
      if (!all.some((p) => p.accountId === to)) all.push({ ...of(to), socket: null });
      return { id: `dm/${[me, to].sort().join('/')}`, me: { ...of(me), socket: s }, all };
    };
    const list = (id: string) => (db.block[id] ?? []).map((b) => ({ key: handle(b), name: d.nameOf(b) || 'ผู้เล่น' }));

    s.on('chat:say', (q: { ch?: unknown; to?: unknown; text?: unknown }, ack?: unknown) => {
      const reply = answer(ack);
      const me = acc();
      if (!me || !q || typeof q !== 'object') return reply({ ok: false, error: 'เข้าเกมใหม่อีกครั้งก่อนพิมพ์' });
      const text = cleanSay(q.text);
      if (!text) return reply({ ok: false });
      const ch = chan(q.ch);
      if (ch === 'world' && (!d.allow(`chat:w1:${me}`, 1, 2_000) || !d.allow(`chat:w:${me}`, 8, 30_000))) return reply({ ok: false, error: 'พิมพ์ถี่เกินไป รอสักครู่' });
      if (!d.allow(`chat:${me}`, 6, 9_000) || !d.allow(`chat:m:${me}`, 30, 60_000)) return reply({ ok: false, error: 'พิมพ์เร็วไป รอสักครู่' });
      const l = last.get(me);
      if (l && l.text === text && l.n >= 2) return reply({ ok: false, error: 'ส่งข้อความเดิมซ้ำหลายครั้งแล้ว' });
      const c = ring(q);
      if (!c) return reply({ ok: false, error: ch === 'dm' ? 'คุยส่วนตัวได้เฉพาะเพื่อนในรายชื่อ' : 'ยังไม่ได้อยู่ในทีม' });
      const mate = ch === 'dm' ? c.all.find((p) => p.accountId !== me) : undefined;
      if (mate && !mate.socket) return reply({ ok: false, error: 'เพื่อนออฟไลน์อยู่ ไว้ส่งตอนเพื่อนเข้าเกม' });
      last.set(me, { text, n: l?.text === text ? l.n + 1 : 1 });
      if (last.size > 5000) last.clear();
      const line: Omit<ChatLine, 'me'> = { id: seq++, ch, key: c.me.key, name: c.me.name, text, at: Date.now() };
      const book = past.get(c.id) ?? [];
      book.push({ line, by: me, at: line.at });
      past.set(c.id, book.slice(-(ch === 'world' ? KEEP_WORLD : KEEP)));
      for (const p of c.all) if (p.socket && !hush(me, p.accountId)) p.socket.emit('chat:line', { ...line, me: p.accountId === me, ...(mate ? { with: p.accountId === me ? mate.key : c.me.key } : {}) });
      reply({ ok: true });
    });

    s.on('chat:who', (q: { ch?: unknown; to?: unknown }, ack?: unknown) => {
      const reply = answer(ack);
      const me = acc();
      if (!me || !d.allow(`chat:who:${me}`, 30, 30_000)) return reply({ ok: false });
      const ch = chan(q?.ch);
      if (ch === 'world') {
        return reply({
          ok: true,
          people: [],
          blocked: list(me),
          lines: (past.get('world') ?? []).filter((x) => !hush(x.by, me)).map((x) => ({ ...x.line, me: x.by === me })),
        });
      }
      const c = ring(q);
      const other = ch === 'dm' ? c?.all.find((p) => p.accountId !== me)?.key : undefined;
      const seen = new Set<string>([me]);
      reply({
        ok: true,
        blocked: list(me),
        people: c ? c.all.filter((p) => p.accountId && !seen.has(p.accountId) && seen.add(p.accountId) && !has(db.block, me, p.accountId)).map((p) => ({ key: p.key, name: p.name, muted: has(db.mute, me, p.accountId) })) : [],
        lines: c ? (past.get(c.id) ?? []).filter((x) => !hush(x.by, me)).map((x) => ({ ...x.line, me: x.by === me, ...(other ? { with: other } : {}) })) : [],
      });
    });

    s.on('chat:hush', (q: { ch?: unknown; to?: unknown; key?: unknown; how?: unknown; on?: unknown }, ack?: unknown) => {
      const reply = answer(ack);
      const me = acc();
      if (!me || !q || typeof q !== 'object' || !d.allow(`chat:hush:${me}`, 40, 60_000)) return reply({ ok: false, error: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่' });
      const key = String(q.key ?? '').slice(0, 40);
      const on = q.on === true;
      // somebody next to me by their key, or somebody from my own block list by handle
      const near = ring(q)?.all.find((p) => p.key === key)?.accountId;
      const fromPast = chan(q.ch) === 'world' ? (past.get('world') ?? []).find((x) => x.line.key === key)?.by : undefined;
      const who = near || fromPast || (db.block[me] ?? []).find((b) => handle(b) === key) || (db.mute[me] ?? []).find((m) => handle(m) === key);
      if (!who || who === me) return reply({ ok: false, error: 'ไม่พบผู้เล่นคนนี้แล้ว' });
      if (q.how === 'block') {
        put(db.block, me, who, on);
        if (on) d.unlink(me, who);
        d.onEvent?.(on ? 'chat:block' : 'chat:unblock', me, d.nameOf(me), { target: who });
      } else put(db.mute, me, who, on);
      save();
      reply({ ok: true, blocked: list(me) });
    });
  });

  return {
    /** what a friend is called in private lines, without giving the account away */
    handle,
    apart,
    hush,
    flush: () => {
      if (timer) {
        clearTimeout(timer);
        flush();
      }
    },
  };
}
