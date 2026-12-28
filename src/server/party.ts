import { randomInt } from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import type { Look } from '../br/shared/avatar.ts';
import type { GameKind, ViewKind } from '../br/shared/tdm.ts';
import { DEAD } from '../br/shared/horde.ts';
import { PARTY_CAP, PARTY_CODE, TEAM_SIZE, cleanCode, type PartyAck, type PartyView } from '../br/shared/party.ts';

/**
 * Friend rooms. A room is a short code; whoever opens the link is in it, everyone in it may invite more,
 * and the whole room lands in the same match. Rooms live in memory, but a code can always be reopened:
 * the first person through an old link simply gets the room back, so a link in a chat group never dies.
 */
interface Member { key: string; accountId: string; name: string; look: Look; group: number; socket: Socket | null; lostAt: number }
interface Party { code: string; /** account that opened the room; leads again whenever it is back */ owner: string; leader: string; members: Member[]; level: PartyView['level']; open: boolean; game: GameKind; view: ViewKind; run: string; emptyAt: number }

export interface PartyHost {
  identify(accountId: unknown): { accountId?: string; name: string; look: Look } | null;
  allow(key: string, max: number, windowMs: number): boolean;
  /** Finds or makes a match with room for the whole party and holds the plane until these accounts are in. */
  open(o: { level: PartyView['level']; open: boolean; game: GameKind; view: ViewKind; accounts: string[] }): string;
  phase(room: string): 'lobby' | 'live' | 'end' | null;
  /** Seated in any running match, watching included. */
  playing(accountId: string): boolean;
  /** Still alive in any running match: must not be pulled out of it. */
  busy(accountId: string): boolean;
  /** Had a turn in this match and is out of it. */
  done(room: string, accountId: string): boolean;
  /** The player gave up or vanished while friends were waiting for the plane. */
  unexpect(room: string, accountId: string): void;
  /** Match this socket is already playing in with a squad, if any. */
  seatOf(s: Socket): { room: string; team: number } | null;
  adopt(room: string, key: string, team: number): void;
}

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
// long enough to switch to a chat app, send the link and come back
const LOST_MS = 5 * 60_000;
const EMPTY_MS = 10 * 60_000;
const MAX_PARTIES = 2000;

export function createParties(io: Server, host: PartyHost) {
  const parties = new Map<string, Party>();
  const byAccount = new Map<string, Party>();
  let keySeq = 1;

  const newCode = () => {
    for (;;) {
      let c = '';
      for (let i = 0; i < 5; i++) c += LETTERS[randomInt(LETTERS.length)];
      if (!parties.has(c)) return c;
    }
  };
  const phaseOf = (p: Party): PartyView['phase'] => {
    const f = p.run ? host.phase(p.run) : null;
    if (!f || f === 'end') return 'idle';
    return f === 'lobby' ? 'loading' : 'live';
  };
  const view = (p: Party): PartyView => ({
    code: p.code, leader: p.leader, cap: PARTY_CAP, level: p.level, open: p.open, game: p.game, view: p.view, phase: phaseOf(p),
    members: p.members.map((m) => ({ key: m.key, name: m.name, look: m.look, group: m.group, online: !!m.socket, playing: host.playing(m.accountId), done: !!p.run && host.done(p.run, m.accountId) })),
  });
  const push = (p: Party) => {
    const v = view(p);
    for (const m of p.members) m.socket?.emit('party:state', v);
  };
  const say = (p: Party, text: string, skip?: Member) => {
    for (const m of p.members) if (m !== skip) m.socket?.emit('party:note', text);
  };
  const freeGroup = (p: Party): number => {
    for (let g = 0; g < PARTY_CAP / TEAM_SIZE; g++) if (p.members.filter((m) => m.group === g).length < TEAM_SIZE) return g;
    return -1;
  };
  function make(code: string): Party {
    const p: Party = { code, owner: '', leader: '', members: [], level: 'normal', open: false, game: 'br', view: 'tpp', run: '', emptyAt: 0 };
    parties.set(code, p);
    return p;
  }
  function remove(p: Party, m: Member, note?: string) {
    p.members = p.members.filter((q) => q !== m);
    if (byAccount.get(m.accountId) === p) byAccount.delete(m.accountId);
    if (p.run) host.unexpect(p.run, m.accountId);
    if (p.leader === m.key) p.leader = (p.members.find((q) => q.socket) ?? p.members[0])?.key ?? '';
    if (!p.members.length) p.emptyAt = Date.now();
    if (note) say(p, note);
    push(p);
  }
  const find = (s: Socket): [Party, Member] | null => {
    const acc = s.data.partyAcc as string | undefined;
    const p = acc ? byAccount.get(acc) : undefined;
    const m = p?.members.find((q) => q.accountId === acc && q.socket === s);
    return p && m ? [p, m] : null;
  };
  function enter(s: Socket, p: Party, who: { accountId: string; name: string }, look: Look): PartyAck {
    let m = p.members.find((q) => q.accountId === who.accountId);
    if (m) {
      // same person again: a refresh, a second tab, or the line coming back
      if (m.socket && m.socket !== s) m.socket.emit('party:moved');
      m.socket = s;
      m.lostAt = 0;
      m.name = who.name;
      m.look = look;
    } else {
      const old = byAccount.get(who.accountId);
      const g = freeGroup(p);
      if (g < 0) return { ok: false, error: `ห้องเต็มแล้ว (${PARTY_CAP} คน)` };
      if (old) remove(old, old.members.find((q) => q.accountId === who.accountId)!, `${who.name} ออกจากห้อง`);
      m = { key: 'm' + (keySeq++).toString(36), accountId: who.accountId, name: who.name, look, group: g, socket: s, lostAt: 0 };
      p.members.push(m);
      say(p, `${who.name} เข้ามาแล้ว`, m);
    }
    p.emptyAt = 0;
    s.data.partyAcc = who.accountId;
    byAccount.set(who.accountId, p);
    if (!p.owner || !p.members.some((q) => q.accountId === p.owner)) p.owner = p.members.find((q) => q.key === p.leader)?.accountId ?? who.accountId;
    if (who.accountId === p.owner || !p.members.some((q) => q.key === p.leader && q.socket)) p.leader = m.key;
    push(p);
    return { ok: true, you: m.key, state: view(p) };
  }
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const p of parties.values()) {
      for (const m of [...p.members]) if (!m.socket && now - m.lostAt > LOST_MS && !host.playing(m.accountId)) remove(p, m, `${m.name} หลุดออกจากห้อง`);
      if (!p.members.length && now - p.emptyAt > EMPTY_MS) parties.delete(p.code);
    }
  }, 5000);
  sweep.unref?.();

  io.on('connection', (s) => {
    type Reply = (r: PartyAck) => void;
    const fn = (a: unknown): Reply => (typeof a === 'function' ? (a as Reply) : () => {});
    s.on('party:create', (q: { accountId?: string; game?: string; view?: string }, ack?: Reply) => {
      const reply = fn(ack);
      if (!host.allow(`party:make:${s.id}`, 10, 60_000)) return reply({ ok: false, error: 'สร้างห้องถี่เกินไป รอสักครู่' });
      const who = host.identify(q?.accountId);
      if (!who?.accountId) return reply({ ok: false, error: 'กรุณาตั้งชื่อก่อนชวนเพื่อน' });
      const old = byAccount.get(who.accountId);
      if (!old && parties.size >= MAX_PARTIES) return reply({ ok: false, error: 'ห้องเต็มทั้งเซิร์ฟเวอร์ ลองใหม่อีกครั้ง' });
      const p = old ?? make(newCode());
      if (!old) {
        p.game = q?.game === 'tdm' || q?.game === 'zom' ? q.game : 'br';
        p.view = q?.view === 'fpp' ? 'fpp' : 'tpp';
      }
      const r = enter(s, p, { accountId: who.accountId, name: who.name }, who.look);
      // invited from inside a running squad match: friends drop into this very squad
      const seat = host.seatOf(s);
      const m = p.members.find((x) => x.accountId === who.accountId);
      if (r.ok && seat && m && p.run !== seat.room) {
        p.run = seat.room;
        host.adopt(seat.room, `${p.code}/${m.group}`, seat.team);
        push(p);
        r.state = view(p);
      }
      reply(r);
    });
    s.on('party:join', (q: { accountId?: string; code?: string }, ack?: Reply) => {
      const reply = fn(ack);
      if (!host.allow(`party:join:${s.id}`, 20, 60_000)) return reply({ ok: false, error: 'ลองเข้าห้องถี่เกินไป รอสักครู่' });
      const who = host.identify(q?.accountId);
      if (!who?.accountId) return reply({ ok: false, error: 'กรุณาตั้งชื่อก่อนเข้าห้อง' });
      const code = cleanCode(q?.code);
      if (!PARTY_CODE.test(code)) return reply({ ok: false, error: 'รหัสห้องไม่ถูกต้อง' });
      let p = parties.get(code);
      if (!p) {
        if (parties.size >= MAX_PARTIES) return reply({ ok: false, error: 'ห้องเต็มทั้งเซิร์ฟเวอร์ ลองใหม่อีกครั้ง' });
        p = make(code);
      }
      const r = enter(s, p, { accountId: who.accountId, name: who.name }, who.look);
      if (!r.ok && !p.members.length) parties.delete(code);
      reply(r);
    });
    s.on('party:set', (q: { look?: number; group?: number; level?: string; open?: boolean; game?: string; view?: string }) => {
      const f = find(s);
      if (!f || !q || typeof q !== 'object' || !host.allow(`party:set:${s.id}`, 40, 10_000)) return;
      const [p, m] = f;
      // the wardrobe is kept by the server; this only says that something in it changed
      if (q.look !== undefined) m.look = host.identify(m.accountId)?.look ?? m.look;
      if (q.group !== undefined) {
        const g = Math.floor(Number(q.group));
        if (g >= 0 && g < PARTY_CAP / TEAM_SIZE && p.members.filter((x) => x.group === g && x !== m).length < TEAM_SIZE) m.group = g;
      }
      if (p.leader === m.key) {
        if (q.level === 'easy' || q.level === 'normal' || q.level === 'hard') p.level = q.level;
        if (typeof q.open === 'boolean') p.open = q.open;
        if (q.game === 'br' || q.game === 'tdm' || q.game === 'zom') p.game = q.game;
        if (q.view === 'fpp' || q.view === 'tpp') p.view = q.view;
      }
      push(p);
    });
    s.on('party:kick', (key: unknown) => {
      const f = find(s);
      if (!f || f[0].leader !== f[1].key || key === f[1].key) return;
      const m = f[0].members.find((x) => x.key === key);
      if (!m) return;
      m.socket?.emit('party:out', 'หัวหน้าห้องเชิญคุณออกจากห้อง');
      remove(f[0], m, `${m.name} ออกจากห้อง`);
    });
    s.on('party:start', (ack?: Reply) => {
      const reply = fn(ack);
      const f = find(s);
      if (!f) return reply({ ok: false, error: 'ไม่ได้อยู่ในห้อง' });
      const [p, m] = f;
      if (p.leader !== m.key) return reply({ ok: false, error: 'รอหัวหน้าห้องกดเริ่ม' });
      if (phaseOf(p) === 'loading') return reply({ ok: false, error: 'กำลังเปิดห้องเกมอยู่ กรุณารอสักครู่' });
      if (!host.allow(`party:start:${s.id}`, 8, 30_000)) return reply({ ok: false, error: 'กดถี่เกินไป รอสักครู่' });
      // friends still busy in the previous match keep playing it; the others start a new one
      const go = p.members.filter((x) => x.socket && !host.busy(x.accountId));
      if (!go.length) return reply({ ok: false, error: 'ยังไม่มีใครพร้อมเล่น' });
      if (p.game === 'zom' && go.length > DEAD.friends) return reply({ ok: false, error: `เมืองมรณะเข้าได้ห้องละ ${DEAD.friends} คน` });
      p.run = host.open({ level: p.level, open: p.open, game: p.game, view: p.view, accounts: go.map((x) => x.accountId) });
      for (const x of go) x.socket!.emit('party:go');
      push(p);
      reply({ ok: true });
    });
    s.on('party:leave', () => {
      const f = find(s);
      if (f) remove(f[0], f[1], `${f[1].name} ออกจากห้อง`);
      s.data.partyAcc = undefined;
    });
    s.on('disconnect', () => {
      const f = find(s);
      if (!f) return;
      const [p, m] = f;
      m.socket = null;
      m.lostAt = Date.now();
      if (p.leader === m.key) p.leader = p.members.find((x) => x.socket)?.key ?? m.key;
      push(p);
    });
  });

  return {
    /** Which match and squad an account belongs to right now. */
    seat(accountId: string, code: string): { key: string; run: string } | null {
      const p = parties.get(code);
      const m = p?.members.find((q) => q.accountId === accountId);
      return p && m ? { key: `${code}/${m.group}`, run: p.run } : null;
    },
    /** Someone took a seat, died, left, or the match changed phase. */
    touch(room: string) {
      for (const p of parties.values()) if (p.run === room) push(p);
    },
    peek(code: string) {
      const p = parties.get(cleanCode(code));
      if (!p || !p.members.length) return null;
      return { host: p.members.find((m) => m.key === p.leader)?.name ?? '', names: p.members.map((m) => m.name), full: p.members.length >= PARTY_CAP, phase: phaseOf(p) };
    },
    /** everybody in the room this socket sits in */
    circle(sid: string) {
      for (const p of parties.values()) {
        const m = p.members.find((q) => q.socket?.id === sid);
        if (!m) continue;
        const of = (q: Member) => ({ key: q.key, name: q.name, accountId: q.accountId, socket: q.socket ?? null });
        return { id: `room/${p.code}`, me: of(m), all: p.members.map(of) };
      }
      return null;
    },
    stats: () => ({ parties: parties.size }),
  };
}
