import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import type { Server } from 'socket.io';
import type { PlayerProfile } from '../shared/types.ts';
import { cleanAvatar, levelOf, packLook } from '../br/shared/avatar.ts';

interface PendingReq {
  from: string;
  to: string;
  at: number;
}

interface FriendStore {
  friends: Record<string, string[]>;
  requests: PendingReq[];
}

export interface FriendDeps {
  file: string;
  io: Server;
  profiles: Map<string, PlayerProfile>;
  check(token: unknown): string;
  tokenOf(req: Request): string;
  allow(key: string, max: number, windowMs: number): boolean;
  inspect(): {
    bySocket: Map<string, { roomId: string; game: string; phase: string }>;
  };
  /** one of the two has blocked the other */
  apart?(a: string, b: string): boolean;
  /** the name of a conversation with this player */
  talk?(id: string): string;
  onEvent?(type: string, accountId: string, name: string, detail?: Record<string, unknown>): void;
}

const MAX_FRIENDS = 80;
const MAX_PENDING = 40;

export function createFriends(d: FriendDeps) {
  let db: FriendStore = { friends: {}, requests: [] };
  try {
    if (fs.existsSync(d.file)) {
      const parsed = JSON.parse(fs.readFileSync(d.file, 'utf8')) as Partial<FriendStore>;
      if (parsed && typeof parsed === 'object') {
        db = {
          friends: parsed.friends && typeof parsed.friends === 'object' ? parsed.friends : {},
          requests: Array.isArray(parsed.requests) ? parsed.requests : [],
        };
      }
    }
  } catch {
    /* start fresh if unreadable */
  }

  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    saveTimer = null;
    try {
      fs.mkdirSync(path.dirname(d.file), { recursive: true });
      fs.writeFileSync(`${d.file}.tmp`, JSON.stringify(db), 'utf8');
      fs.renameSync(`${d.file}.tmp`, d.file);
    } catch {
      /* read-only disk */
    }
  };
  const save = () => {
    saveTimer ??= setTimeout(flush, 250);
  };

  const listOf = (id: string) => db.friends[id] ?? [];
  const isFriend = (a: string, b: string) => listOf(a).includes(b);
  const addLink = (a: string, b: string) => {
    const la = (db.friends[a] ??= []);
    if (!la.includes(b)) la.push(b);
    const lb = (db.friends[b] ??= []);
    if (!lb.includes(a)) lb.push(a);
  };
  const removeLink = (a: string, b: string) => {
    if (db.friends[a]) db.friends[a] = db.friends[a].filter((x) => x !== b);
    if (db.friends[b]) db.friends[b] = db.friends[b].filter((x) => x !== a);
  };

  /** Build map of accountId -> live presence from connected sockets & active matches. */
  function presenceMap() {
    const { bySocket } = d.inspect();
    const map = new Map<string, { status: 'match' | 'online'; game: string }>();
    for (const [sid, sock] of d.io.sockets.sockets) {
      const acc = String(sock.data?.acc || '');
      if (!acc) continue;
      const seat = bySocket.get(sid);
      const prev = map.get(acc);
      if (seat) {
        map.set(acc, { status: 'match', game: seat.game });
      } else if (!prev) {
        map.set(acc, { status: 'online', game: '' });
      }
    }
    return map;
  }

  /** Emit a socket event to every active socket owned by `accountId`. */
  function emitTo(accountId: string, event: string, payload: unknown) {
    let sent = 0;
    for (const sock of d.io.sockets.sockets.values()) {
      if (String(sock.data?.acc || '') === accountId) {
        sock.emit(event, payload);
        sent++;
      }
    }
    return sent;
  }

  function cardOf(id: string, pres: Map<string, { status: 'match' | 'online'; game: string }>) {
    const p = d.profiles.get(id);
    if (!p) return null;
    const live = pres.get(id);
    return {
      accountId: p.accountId,
      name: p.name,
      level: levelOf(p.exp).level,
      rp: p.island?.rp ?? 0,
      look: packLook(cleanAvatar(p.avatar)),
      status: live ? live.status : ('offline' as const),
      game: live?.game ?? '',
    };
  }

  function requireUser(req: Request, res: Response, tag: string, max: number): PlayerProfile | null {
    if (!d.allow(`fr:${tag}:${req.ip || 'x'}`, max, 60_000)) {
      res.status(429).json({ ok: false, error: 'ทำรายการถี่เกินไป รอสักครู่แล้วลองใหม่' });
      return null;
    }
    const id = d.check(d.tokenOf(req));
    const p = id ? d.profiles.get(id) : undefined;
    if (!p) {
      res.status(401).json({ ok: false, error: 'เซสชันหมดอายุ กรุณารีเฟรชหน้า' });
      return null;
    }
    return p;
  }

  function routes(app: Express) {
    app.get('/api/friends', (req, res) => {
      const me = requireUser(req, res, 'list', 60);
      if (!me) return;
      const pres = presenceMap();
      const friends = listOf(me.accountId)
        .map((id) => {
          const c = cardOf(id, pres);
          return c ? { ...c, talk: d.talk?.(id) } : null;
        })
        .filter((x): x is NonNullable<typeof x> => !!x)
        .sort((a, b) => {
          const rank = (s: string) => (s === 'online' ? 2 : s === 'match' ? 1 : 0);
          return rank(b.status) - rank(a.status) || b.level - a.level || a.name.localeCompare(b.name);
        });
      const incoming = db.requests
        .filter((r) => r.to === me.accountId)
        .map((r) => {
          const c = cardOf(r.from, pres);
          return c ? { ...c, at: r.at } : null;
        })
        .filter((x): x is NonNullable<typeof x> => !!x)
        .sort((a, b) => b.at - a.at);
      const outgoing = db.requests
        .filter((r) => r.from === me.accountId)
        .map((r) => {
          const c = cardOf(r.to, pres);
          return c ? { ...c, at: r.at } : null;
        })
        .filter((x): x is NonNullable<typeof x> => !!x)
        .sort((a, b) => b.at - a.at);
      res.json({
        ok: true,
        me: { accountId: me.accountId, name: me.name },
        friends,
        incoming,
        outgoing,
      });
    });

    app.get('/api/friends/search', (req, res) => {
      const me = requireUser(req, res, 'search', 45);
      if (!me) return;
      const q = String(req.query.q || '').trim().toLowerCase();
      if (q.length < 2) {
        res.json({ ok: true, results: [] });
        return;
      }
      const pres = presenceMap();
      const out = [];
      for (const p of d.profiles.values()) {
        if (p.accountId === me.accountId) continue;
        const idLow = p.accountId.toLowerCase();
        const nameLow = p.name.toLowerCase();
        if (!idLow.includes(q) && !nameLow.includes(q)) continue;
        const rel = isFriend(me.accountId, p.accountId)
          ? 'friend'
          : db.requests.some((r) => r.from === p.accountId && r.to === me.accountId)
          ? 'in'
          : db.requests.some((r) => r.from === me.accountId && r.to === p.accountId)
          ? 'out'
          : 'none';
        const c = cardOf(p.accountId, pres);
        if (c) out.push({ ...c, rel, exact: idLow === q || nameLow === q });
      }
      out.sort((a, b) => Number(b.exact) - Number(a.exact) || Number(b.status !== 'offline') - Number(a.status !== 'offline') || b.level - a.level);
      res.json({ ok: true, results: out.slice(0, 12) });
    });

    app.post('/api/friends/request', (req, res) => {
      const me = requireUser(req, res, 'req', 25);
      if (!me) return;
      const raw = String(req.body?.target || '').trim().toUpperCase();
      const target = d.profiles.get(raw);
      if (!target) {
        res.status(404).json({ ok: false, error: 'ไม่พบผู้เล่นรหัสนี้' });
        return;
      }
      if (target.accountId === me.accountId) {
        res.status(400).json({ ok: false, error: 'ไม่สามารถเพิ่มตัวเองเป็นเพื่อนได้' });
        return;
      }
      if (isFriend(me.accountId, target.accountId)) {
        res.json({ ok: true, status: 'friend' });
        return;
      }
      if (listOf(me.accountId).length >= MAX_FRIENDS) {
        res.status(400).json({ ok: false, error: `รายชื่อเพื่อนเต็มแล้ว (สูงสุด ${MAX_FRIENDS} คน)` });
        return;
      }
      // If target already requested me, auto-accept immediately
      const revIdx = db.requests.findIndex((r) => r.from === target.accountId && r.to === me.accountId);
      if (revIdx >= 0) {
        if (listOf(target.accountId).length >= MAX_FRIENDS) {
          res.status(400).json({ ok: false, error: `รายชื่อเพื่อนของอีกฝ่ายเต็มแล้ว (สูงสุด ${MAX_FRIENDS} คน)` });
          return;
        }
        db.requests.splice(revIdx, 1);
        addLink(me.accountId, target.accountId);
        save();
        d.onEvent?.('friends:add', me.accountId, me.name, { friendId: target.accountId, friendName: target.name });
        emitTo(target.accountId, 'friends:update', { reason: 'accepted', by: me.name });
        emitTo(me.accountId, 'friends:update', { reason: 'accepted', by: target.name });
        res.json({ ok: true, status: 'friend' });
        return;
      }
      if (db.requests.some((r) => r.from === me.accountId && r.to === target.accountId)) {
        res.json({ ok: true, status: 'pending' });
        return;
      }
      const myOut = db.requests.filter((r) => r.from === me.accountId).length;
      if (myOut >= MAX_PENDING) {
        res.status(400).json({ ok: false, error: 'มีคำขอที่รอตอบรับเยอะเกินไป' });
        return;
      }
      // a blocked player is not told: it looks as if the other side has just not answered
      if (d.apart?.(me.accountId, target.accountId)) {
        res.json({ ok: true, status: 'pending' });
        return;
      }
      db.requests.push({ from: me.accountId, to: target.accountId, at: Date.now() });
      save();
      emitTo(target.accountId, 'friends:update', { reason: 'request', by: me.name });
      res.json({ ok: true, status: 'pending' });
    });

    app.post('/api/friends/respond', (req, res) => {
      const me = requireUser(req, res, 'resp', 30);
      if (!me) return;
      const from = String(req.body?.from || '').trim().toUpperCase();
      const accept = !!req.body?.accept;
      const idx = db.requests.findIndex((r) => r.from === from && r.to === me.accountId);
      if (idx < 0) {
        res.status(404).json({ ok: false, error: 'ไม่พบคำขอเป็นเพื่อนนี้' });
        return;
      }
      if (accept) {
        if (listOf(me.accountId).length >= MAX_FRIENDS) {
          res.status(400).json({ ok: false, error: `รายชื่อเพื่อนเต็มแล้ว (สูงสุด ${MAX_FRIENDS} คน)` });
          return;
        }
        if (listOf(from).length >= MAX_FRIENDS) {
          res.status(400).json({ ok: false, error: `รายชื่อเพื่อนของอีกฝ่ายเต็มแล้ว (สูงสุด ${MAX_FRIENDS} คน)` });
          return;
        }
        db.requests.splice(idx, 1);
        addLink(me.accountId, from);
        const fp = d.profiles.get(from);
        d.onEvent?.('friends:add', me.accountId, me.name, { friendId: from, friendName: fp?.name ?? from });
      } else {
        db.requests.splice(idx, 1);
      }
      save();
      emitTo(from, 'friends:update', { reason: accept ? 'accepted' : 'declined', by: me.name });
      emitTo(me.accountId, 'friends:update', { reason: accept ? 'accepted' : 'declined' });
      res.json({ ok: true });
    });

    app.post('/api/friends/remove', (req, res) => {
      const me = requireUser(req, res, 'rm', 30);
      if (!me) return;
      const target = String(req.body?.target || '').trim().toUpperCase();
      removeLink(me.accountId, target);
      db.requests = db.requests.filter(
        (r) => !(r.from === me.accountId && r.to === target) && !(r.from === target && r.to === me.accountId)
      );
      save();
      emitTo(target, 'friends:update', { reason: 'removed' });
      emitTo(me.accountId, 'friends:update', { reason: 'removed' });
      res.json({ ok: true });
    });

    app.post('/api/friends/invite', (req, res) => {
      const me = requireUser(req, res, 'inv', 20);
      if (!me) return;
      const target = String(req.body?.target || '').trim().toUpperCase();
      const code = String(req.body?.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      const game = req.body?.game === 'tdm' || req.body?.game === 'zom' ? req.body.game : 'br';
      if (!isFriend(me.accountId, target)) {
        res.status(403).json({ ok: false, error: 'ต้องเป็นเพื่อนกันก่อนจึงจะส่งคำชวนได้' });
        return;
      }
      if (!/^[A-Z0-9]{4,8}$/.test(code)) {
        res.status(400).json({ ok: false, error: 'รหัสห้องไม่ถูกต้อง' });
        return;
      }
      const sent = emitTo(target, 'friends:invite', {
        from: me.accountId,
        name: me.name,
        code,
        game,
        at: Date.now(),
      });
      if (!sent) {
        res.status(404).json({ ok: false, error: 'เพื่อนคนนี้ไม่ได้ออนไลน์อยู่ในขณะนี้' });
        return;
      }
      d.onEvent?.('friends:invite', me.accountId, me.name, { target, code, game });
      res.json({ ok: true });
    });
  }

  /** Ends a friendship and everything pending between two people. */
  function unlink(a: string, b: string) {
    const was = isFriend(a, b);
    removeLink(a, b);
    db.requests = db.requests.filter((r) => !(r.from === a && r.to === b) && !(r.from === b && r.to === a));
    save();
    emitTo(a, 'friends:update', { reason: 'removed' });
    if (was) emitTo(b, 'friends:update', { reason: 'removed' });
  }

  return { routes, unlink, isFriend, flush: () => saveTimer && (clearTimeout(saveTimer), flush()) };
}
