import { createQueue, type Seat } from './queue.ts';
import type { Server, Socket } from 'socket.io';
import { getWorld } from '../br/shared/world.ts';
import type { Look } from '../br/shared/avatar.ts';
import { BrSim, MODE, type BotLevel, type BrAction, type BrEvent, type BrPlayer } from '../br/shared/sim.ts';
import { createParties } from './party.ts';
import type { Want } from '../br/shared/queue.ts';
import { TDM, type GameKind, type ViewKind } from '../br/shared/tdm.ts';
import { DEAD, STAGES, surveyTown } from '../br/shared/horde.ts';

/**
 * Online open-world matches. Each room owns one BrSim; clients send inputs and
 * intents, the simulation decides hits, damage, loot, zone and the winner.
 */
export interface BrIdentity { accountId?: string; name: string; look: Look }
export interface BrMatchStats { place: number; kills: number; headshots: number; damage: number; seconds: number; win: boolean; total: number; scale?: number; online?: boolean; ranked?: boolean; game?: GameKind }
export interface BrDeps {
  identify(accountId: unknown): BrIdentity | null;
  reward(accountId: string, s: BrMatchStats): { exp: number; sp: number; profile: unknown } | null;
  allow(key: string, max: number, windowMs: number): boolean;
  /** `to` has muted `from`, or one of them has blocked the other */
  hush?(from: string, to: string): boolean;
  onEvent?(type: string, accountId: string, name: string, detail?: Record<string, unknown>): void;
}

const TICK = Math.max(10, Math.min(30, Number(process.env.BR_TICK_RATE) || 20));
const SIZE = Math.max(10, Math.min(80, Number(process.env.BR_ROOM_SIZE) || 50));
const LOBBY_SEC = Number(process.env.BR_LOBBY_SEC) || 25;
const PARTY_MAX = 4;
const VIEW = 620;
/** Longest time a friend's slow phone may keep the plane on the ground. */
const WAIT_MS = Math.max(5, Number(process.env.BR_WAIT_SEC) || 50) * 1000;
const HOLD_MS = Math.max(5, Number(process.env.BR_HOLD_SEC) || 45) * 1000;

interface Human { socket: Socket; p: BrPlayer; accountId?: string; ready: boolean; party: string; quiet: number }
interface Room { id: string; sim: BrSim; humans: Map<string, Human>; timer: ReturnType<typeof setInterval> | null; last: number; emptyAt: number; closeAt: number; parties: Map<string, { team: number; n: number }>; away: Map<string, { h: Human; until: number }>; priv: boolean; level: BotLevel; game: GameKind; view: ViewKind; expect: Map<string, string>; waitTill: number; nagAt: number; seen: Set<string>; phase: string; /** who to credit when a seat's result comes in */ accounts: Map<number, string>; /** team keys handed out by matchmaking */ tickets: Map<string, Seat> }

export function brStats(place: number, total: number, kills: number, headshots: number, win: boolean) {
  const rank = Math.max(0, 1 - (place - 1) / Math.max(1, total - 1));
  const exp = Math.round(50 + kills * 28 + headshots * 10 + rank * 130 + (win ? 220 : place <= 10 ? 60 : 0));
  return { exp, sp: Math.round(exp * 0.8) };
}

/** Red against blue is short: kills pay, winning helps, and time on the field counts a little. */
export function tdmStats(kills: number, headshots: number, win: boolean, seconds: number) {
  const exp = Math.round(30 + Math.min(480, seconds) * 0.12 + kills * 16 + headshots * 6 + (win ? 110 : 35));
  return { exp, sp: Math.round(exp * 0.8) };
}

/** The overrun town pays by the stage, and in survivor tokens that nothing else gives. `place` of a result holds the stages cleared. */
export function zomStats(stages: number, kills: number, headshots: number, win: boolean) {
  const n = Math.max(0, Math.min(STAGES.length, stages));
  const exp = Math.round((n || kills > 4 ? 25 : 0) + n * 48 + Math.min(260, kills) * 2.2 + Math.min(160, headshots) * 1.2 + (win ? 210 : 0));
  return { exp, sp: Math.round(exp * 0.8), tok: n * 2 + Math.min(4, Math.floor(kills / 30)) + (win ? 12 : 0) };
}

export function attachBattleRoyale(io: Server, deps: BrDeps) {
  const rooms = new Map<string, Room>();
  const where = new Map<string, Room>();
  let seq = 1;
  // world generation takes about a second: do it right after boot, not on the first join
  setTimeout(() => {
    const w = getWorld();
    // then the walking map of the town in small bites, so the first match there does not hold up everybody else
    const t = setInterval(() => surveyTown(w, 6) && clearInterval(t), 50);
    t.unref();
  }, 1500);

  function create(squad: number, level: BotLevel = 'normal', priv = false, game: GameKind = 'br', view: ViewKind = 'tpp'): Room {
    const tdm = game === 'tdm';
    const zom = game === 'zom';
    const sim = new BrSim(getWorld(), { seed: Math.floor(Math.random() * 1e9), size: tdm ? TDM.side * 2 : SIZE, bots: true, level, lobby: tdm || zom ? Math.min(LOBBY_SEC, 12) : priv ? Math.min(LOBBY_SEC, 12) : LOBBY_SEC, squad: tdm ? 1 : zom ? DEAD.crew : squad, game });
    const r: Room = { id: 'K' + (seq++).toString(36).toUpperCase(), sim, humans: new Map(), timer: null, last: performance.now(), emptyAt: 0, closeAt: 0, parties: new Map(), accounts: new Map(), away: new Map(), priv, level, game, view, expect: new Map(), waitTill: 0, nagAt: 0, seen: new Set(), phase: '', tickets: new Map() };
    r.timer = setInterval(() => step(r), 1000 / TICK);
    rooms.set(r.id, r);
    return r;
  }
  function credit(r: Room, accountId: string, e: { place: number; kills: number; hs: number; dmg: number; time: number; win: number }) {
    return deps.reward(accountId, { place: e.place, kills: e.kills, headshots: e.hs, damage: e.dmg, seconds: e.time, win: !!e.win, total: new Set(r.sim.players.map((q) => q.team)).size, online: true, ranked: !r.priv && r.game === 'br', game: r.game, scale: r.level === 'easy' ? 0.6 : 1 });
  }
  function close(r: Room) {
    // everybody walked out while team mates were still alive: they place where the match stood
    if (r.sim.phase !== 'lobby') for (const [idx, id] of r.accounts) {
      const p = r.sim.players[idx];
      credit(r, id, { place: r.sim.horde ? r.sim.horde.cleared : Math.max(2, r.sim.teams()), kills: p.kills, hs: p.headshots, dmg: Math.round(p.dmgDone), time: Math.round(r.sim.elapsed()), win: 0 });
    }
    r.accounts.clear();
    if (r.timer) clearInterval(r.timer);
    r.timer = null;
    rooms.delete(r.id);
    for (const id of r.humans.keys()) where.delete(id);
    r.humans.clear();
    r.away.clear();
    parties.touch(r.id);
  }

  /** Fallen for good; on the bunker field and in the overrun town nobody ever is. */
  const out = (r: Room, p: BrPlayer) => p.mode === MODE.dead && r.game === 'br';
  /** Room on the bunker field: before the start, or in the boots of a bot while enough time is left. */
  const roomy = (r: Room, view: ViewKind, n: number) => {
    if (r.game === 'br' || r.priv || r.view !== view) return false;
    const people = r.humans.size + r.away.size + r.expect.size;
    // the town takes people in until its last stages, so nobody arrives just for the ending
    if (r.game === 'zom') return people + n <= DEAD.crew && (r.sim.phase === 'lobby' ? r.sim.countdown > 2 : r.sim.phase === 'play' && r.sim.horde!.stage < 5);
    return people + n <= TDM.side * 2 && (r.sim.phase === 'lobby' ? r.sim.countdown > 2 : r.sim.phase === 'play' && r.sim.timeLeft() > 90 && Math.max(...r.sim.score) < TDM.goal - 8);
  };
  /** Side of a friend group: the groups of a room are put up against each other in turn. */
  const sideOf = (key: string): number | undefined => (/\/\d$/.test(key) ? Number(key.slice(-1)) % 2 : undefined);
  /** A bot whose place a person may take, on the wanted side or on the one with fewer people. */
  function fieldSeat(r: Room, side?: number): BrPlayer | null {
    if (r.game === 'zom') return r.sim.players.filter((p) => p.bot && p.zed < 0).sort((a, b) => Number(a.mode === MODE.dead || a.knock) - Number(b.mode === MODE.dead || b.knock))[0] ?? null;
    const team = side ?? r.sim.thinSide();
    const bots = (t: number) => r.sim.players.filter((p) => p.bot && p.team === t);
    const l = bots(team).length ? bots(team) : bots(1 - team);
    return l.sort((a, b) => Number(b.mode === MODE.dead) - Number(a.mode === MODE.dead))[0] ?? null;
  }

  function viewerOf(r: Room, h: Human): { x: number; z: number } {
    const p = h.p;
    if (p.mode !== MODE.dead) return p;
    const k = p.lastHitBy >= 0 ? r.sim.players[p.lastHitBy] : null;
    if (k && k.mode !== MODE.dead) return k;
    let best = p;
    let bd = 1e9;
    for (const q of r.sim.players) {
      if (q.mode === MODE.dead) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    return best;
  }

  function step(r: Room) {
    const now = performance.now();
    const dt = Math.min(0.2, (now - r.last) / 1000);
    r.last = now;
    let awayExpired = false;
    for (const [id, a] of r.away) if (now > a.until || out(r, a.h.p)) {
      r.away.delete(id);
      awayExpired = true;
      if (r.sim.phase === 'lobby') {
        r.accounts.delete(a.h.p.idx);
        r.seen.delete(id);
        const pt = a.h.party ? r.parties.get(a.h.party) : undefined;
        if (pt) pt.n--;
      } else if (r.game !== 'br' && r.sim.phase === 'play' && r.accounts.delete(a.h.p.idx)) {
        credit(r, id, { place: r.sim.horde ? r.sim.horde.cleared : 2, kills: a.h.p.kills, hs: a.h.p.headshots, dmg: Math.round(a.h.p.dmgDone), time: Math.round(r.sim.elapsed()), win: 0 });
      }
      if (!out(r, a.h.p)) r.sim.disconnect(a.h.p);
    }
    if (awayExpired) {
      checkReady(r);
      parties.touch(r.id);
    }
    const waiting = r.expect.size > 0 && r.sim.phase === 'lobby' && now < r.waitTill;
    if (waiting) {
      // friends are still loading: the plane stays on the runway for them
      r.sim.countdown = Math.max(r.sim.countdown, 5);
      if (now > r.nagAt && r.humans.size) {
        r.nagAt = now + 3500;
        const names = [...r.expect.values()];
        const m = `กำลังรอ ${names.slice(0, 3).join(', ')}${names.length > 3 ? ` และอีก ${names.length - 3} คน` : ''} โหลดเกม`;
        for (const h of r.humans.values()) r.sim.events.push({ k: 'msg', to: h.p.idx, m });
      }
    } else if (r.expect.size) r.expect.clear();
    if (!r.humans.size && !r.away.size && !waiting) {
      r.emptyAt ||= now;
      if (now - r.emptyAt > 4000) close(r);
      return;
    }
    r.emptyAt = 0;
    if (r.sim.phase === 'end') {
      r.closeAt ||= now + 25_000;
      if (now > r.closeAt) {
        for (const h of r.humans.values()) h.socket.emit('br:over');
        close(r);
        return;
      }
    }
    // large hitches are split so bullets never skip through people
    const n = Math.max(1, Math.ceil(dt / 0.06));
    for (let i = 0; i < n; i++) r.sim.tick(dt / n);
    flush(r);
    for (const h of r.humans.values()) h.socket.volatile.emit('br:s', r.sim.snapshot(h.p, viewerOf(r, h), VIEW));
    if (r.phase !== r.sim.phase) {
      r.phase = r.sim.phase;
      parties.touch(r.id);
    }
  }

  function flush(r: Room) {
    const ev = r.sim.events;
    if (!ev.length) return;
    r.sim.events = [];
    for (const h of r.humans.values()) {
      const v = viewerOf(r, h);
      const mine: BrEvent[] = ev.filter((e) => {
        if ('to' in e) return e.to === h.p.idx;
        if (e.k === 's') return Math.hypot(e.o[0] - v.x, e.o[2] - v.z) < 560;
        if (e.k === 'g' || e.k === 'b') return Math.hypot((e.k === 'g' ? e.o[0] : e.x) - v.x, (e.k === 'g' ? e.o[2] : e.z) - v.z) < 560;
        return true;
      });
      if (mine.length) h.socket.emit('br:e', mine);
    }
    for (const e of ev) {
      if (e.k !== 'r') continue;
      // results count even for someone who already left: walking out is not a way to keep the points
      const accountId = r.accounts.get(e.to);
      if (!accountId) continue;
      r.accounts.delete(e.to);
      const w = credit(r, accountId, e);
      const h = [...r.humans.values()].find((x) => x.p.idx === e.to);
      if (w) h?.socket.emit('br:reward', w);
    }
  }

  function leave(s: Socket) {
    const r = where.get(s.id);
    if (!r) return;
    where.delete(s.id);
    const h = r.humans.get(s.id);
    r.humans.delete(s.id);
    if (h && r.sim.phase === 'lobby') r.accounts.delete(h.p.idx);
    if (h && r.game !== 'br' && r.sim.phase === 'play' && h.accountId && r.accounts.delete(h.p.idx)) {
      // walking out of a running match pays for what was done so far, without the win
      const w = credit(r, h.accountId, { place: r.sim.horde ? r.sim.horde.cleared : 2, kills: h.p.kills, hs: h.p.headshots, dmg: Math.round(h.p.dmgDone), time: Math.round(r.sim.elapsed()), win: 0 });
      if (w) s.emit('br:reward', w);
    }
    if (h) r.sim.disconnect(h.p);
    if (h?.accountId && r.sim.phase === 'lobby') r.seen.delete(h.accountId);
    const pt = h?.party ? r.parties.get(h.party) : undefined;
    if (pt && r.sim.phase === 'lobby') pt.n--;
    // someone left the waiting area: the rest may already all be ready
    checkReady(r);
    parties.touch(r.id);
  }
  /** Connection dropped: keep the seat for a while instead of kicking or killing the player. */
  function drop(s: Socket) {
    const r = where.get(s.id);
    const h = r?.humans.get(s.id);
    if (!r || !h?.accountId || r.sim.phase === 'end' || out(r, h.p)) return leave(s);
    where.delete(s.id);
    r.humans.delete(s.id);
    r.sim.hold(h.p);
    r.away.set(h.accountId, { h, until: performance.now() + HOLD_MS });
  }
  /** Finds the seat an account still owns in a lobby or running match, also when its old socket has not timed out yet. */
  function reclaim(s: Socket, accountId: string): boolean {
    for (const r of rooms.values()) {
      if (r.sim.phase === 'end') continue;
      let h = r.away.get(accountId)?.h;
      if (!h) for (const [id, o] of r.humans) if (o.accountId === accountId && id !== s.id && !out(r, o.p)) {
        h = o;
        r.humans.delete(id);
        where.delete(id);
        o.socket.emit('br:over', 'เปิดเกมนี้จากอีกหน้าต่างแล้ว');
        break;
      }
      if (!h) continue;
      r.away.delete(accountId);
      h.socket = s;
      h.p.id = s.id;
      r.sim.resume(h.p);
      r.humans.set(s.id, h);
      where.set(s.id, r);
      sendInit(s, r, h.p);
      parties.touch(r.id);
      return true;
    }
    return false;
  }
  function sendInit(s: Socket, r: Room, p: BrPlayer) {
    const live = r.sim.phase !== 'lobby';
    s.emit('br:init', {
      game: r.game, view: r.view, seed: r.sim.opt.seed, you: p.idx, taken: r.sim.taken, dropped: r.sim.dropped, roster: r.sim.roster(), room: r.id, squad: r.sim.opt.squad,
      at: live ? [p.x, p.y, p.z, p.yaw, p.mode] : undefined, vans: live ? r.sim.vans.map((v) => [v.id, v.x, v.z]) : undefined,
    });
  }
  function openTeam(r: Room): number | undefined {
    const n = new Map<number, number>();
    for (const h of r.humans.values()) if (!h.party) n.set(h.p.team, (n.get(h.p.team) ?? 0) + 1);
    for (const [team, c] of n) if (c < (r.sim.opt.squad ?? 1)) return team;
    return undefined;
  }
  function checkReady(r: Room) {
    if (r.expect.size) return;
    if (r.sim.phase === 'lobby' && r.humans.size && [...r.humans.values()].every((h) => h.ready)) r.sim.countdown = Math.min(r.sim.countdown, 3);
  }

  /** A squad seat in a running match: a living bot of the friend's own team, else any all-bot team. */
  function lateSeat(r: Room, key: string): BrPlayer | null {
    const live = (team: number) => r.sim.players.filter((p) => p.team === team && p.bot && p.mode !== MODE.dead);
    const pt = r.parties.get(key);
    const best = (l: BrPlayer[]) => l.sort((a, b) => Number(a.knock) - Number(b.knock) || b.hp - a.hp)[0] ?? null;
    if (pt) return best(live(pt.team));
    const humans = new Set(r.sim.players.filter((p) => !p.bot).map((p) => p.team));
    let team = -1;
    let n = 0;
    for (const p of r.sim.players) if (!humans.has(p.team)) {
      const c = live(p.team).length;
      if (c > n) {
        n = c;
        team = p.team;
      }
    }
    return team < 0 ? null : best(live(team));
  }

  const parties = createParties(io, {
    identify: (id) => deps.identify(id),
    allow: (k, m, w) => deps.allow(k, m, w),
    open(o) {
      // a private match is only friends and bots, so nobody waits for strangers
      const field = o.game !== 'br';
      const joinable = field ? (o.open ? [...rooms.values()].filter((r) => r.game === o.game && roomy(r, o.view, o.accounts.length)) : []) : o.open && o.level === 'normal' ? [...rooms.values()].filter((r) => !r.priv && r.game === 'br' && r.view === o.view && r.sim.phase === 'lobby' && (r.sim.opt.squad ?? 1) === PARTY_MAX && r.humans.size + r.away.size + r.expect.size + o.accounts.length <= SIZE && r.sim.countdown > 2) : [];
      const r = joinable.sort((a, b) => b.humans.size - a.humans.size)[0] ?? create(PARTY_MAX, o.level, !o.open, o.game, o.view);
      for (const a of o.accounts) r.expect.set(a, deps.identify(a)?.name ?? 'เพื่อน');
      r.waitTill = performance.now() + WAIT_MS;
      return r.id;
    },
    phase(id) {
      const r = rooms.get(id);
      return !r ? null : r.sim.phase === 'lobby' ? 'lobby' : r.sim.phase === 'end' ? 'end' : 'live';
    },
    playing: (accountId) => !!seated(accountId),
    busy: inGame,
    done(id, accountId) {
      const r = rooms.get(id);
      return !!r && r.game === 'br' && r.sim.phase !== 'lobby' && r.seen.has(accountId) && !seated(accountId);
    },
    unexpect(id, accountId) {
      const r = rooms.get(id);
      if (r?.expect.delete(accountId)) arrived(r);
    },
    seatOf(s) {
      const r = where.get(s.id);
      const h = r?.humans.get(s.id);
      return r && h && r.game === 'br' && r.sim.opt.squad === PARTY_MAX && r.sim.phase !== 'end' ? { room: r.id, team: h.p.team } : null;
    },
    adopt(id, key, team) {
      const r = rooms.get(id);
      if (r && !r.parties.has(key)) r.parties.set(key, { team, n: [...r.humans.values()].filter((h) => h.p.team === team).length });
    },
  });
  /** Still has something to play for in a running match. */
  function inGame(accountId: string): boolean {
    const h = seated(accountId);
    return !!h && (h.p.mode !== MODE.dead || h.p.backAt > 0 || [...rooms.values()].some((r) => !!r.sim.horde && r.sim.players[h.p.idx] === h.p));
  }
  function seated(accountId: string): Human | null {
    for (const r of rooms.values()) {
      if (r.sim.phase === 'end') continue;
      const a = r.away.get(accountId);
      if (a) return a.h;
      for (const h of r.humans.values()) if (h.accountId === accountId) return h;
    }
    return null;
  }
  const queue = createQueue(io, {
    identify: (id) => {
      const w = deps.identify(id as string);
      return w?.accountId ? { accountId: w.accountId, name: w.name, look: w.look } : null;
    },
    allow: (k, m, w) => deps.allow(k, m, w),
    busy: inGame,
    playing: () => where.size,
    size: SIZE,
    open: (want, n) => !!waitingRoom(want, n),
    place(want, seats) {
      const r = waitingRoom(want, seats.length) ?? create(want.squad, 'normal', false, want.game, want.view);
      for (const t of seats) {
        r.tickets.set(t.accountId, t);
        r.expect.set(t.accountId, t.name);
      }
      r.waitTill = performance.now() + WAIT_MS;
      return { room: r.id, people: r.humans.size + r.expect.size };
    },
  });
  /** A public waiting area with room for n more and time left on its clock. */
  function waitingRoom({ game, view, squad }: Want, n: number): Room | undefined {
    if (game !== 'br') return [...rooms.values()].filter((r) => r.game === game && roomy(r, view, n)).sort((a, b) => b.humans.size - a.humans.size)[0];
    return [...rooms.values()].filter((r) => !r.priv && r.game === 'br' && r.view === view && r.sim.phase === 'lobby' && (r.sim.opt.squad ?? 1) === squad && r.humans.size + r.away.size + r.expect.size + n <= SIZE && r.sim.countdown > 6).sort((a, b) => b.humans.size - a.humans.size)[0];
  }
  /** One friend less to wait for; the last one starts the clock. */
  function arrived(r: Room) {
    if (r.expect.size || r.sim.phase !== 'lobby') return;
    r.sim.countdown = r.priv ? 6 : Math.max(r.sim.countdown, 8);
    checkReady(r);
  }

  io.on('connection', (s) => {
    s.on('br:join', (q: { accountId?: string; party?: string; squad?: number; resume?: boolean; room?: string; game?: string; view?: string }, ack?: (r: { ok: boolean; error?: string; resumed?: boolean }) => void) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      if (!deps.allow(`br:join:${s.id}`, 12, 60_000)) return reply({ ok: false, error: 'เข้าห้องถี่เกินไป รอสักครู่แล้วลองใหม่' });
      const who = deps.identify(q?.accountId);
      if (!who) return reply({ ok: false, error: 'กรุณาเข้าสู่ระบบก่อนเล่นออนไลน์' });
      leave(s);
      if (who.accountId && reclaim(s, who.accountId)) return reply({ ok: true, resumed: true });
      if (q?.resume) return reply({ ok: false, error: 'หลุดนานเกินไป แมตช์นี้ปล่อยที่ของคุณแล้ว' });
      let party = String(q?.party ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      const look = who.look;
      /** into a running match on the bunker field or in the town */
      const step2 = (r: Room, side?: number) => {
        const bot = fieldSeat(r, side);
        if (!bot) return false;
        r.sim.takeover(bot, s.id, who.name, look);
        bot.deaths = 0;
        if (!r.sim.horde) r.sim.enlist(bot);
        else if (bot.mode !== MODE.dead) r.sim.horde.settle(bot, false);
        if (r.sim.horde) for (const h of r.humans.values()) r.sim.events.push({ k: 'msg', to: h.p.idx, m: `${who.name} เข้ามาร่วมทีมแล้ว` });
        r.humans.set(s.id, { socket: s, p: bot, accountId: who.accountId, ready: true, party, quiet: 0 });
        if (who.accountId) {
          r.accounts.set(bot.idx, who.accountId);
          r.seen.add(who.accountId);
          r.expect.delete(who.accountId);
        }
        where.set(s.id, r);
        reply({ ok: true });
        sendInit(s, r, bot);
        parties.touch(r.id);
        return true;
      };
      let friends: Room | undefined;
      const seat = party && who.accountId ? parties.seat(who.accountId, party) : null;
      if (seat) {
        party = seat.key;
        friends = rooms.get(seat.run);
        if (!friends || friends.sim.phase === 'end') return reply({ ok: false, error: 'รอหัวหน้าห้องกดเริ่มรอบใหม่' });
        if (friends.game !== 'br' && friends.sim.phase !== 'lobby') return void (step2(friends, sideOf(party)) || reply({ ok: false, error: 'สนามเต็มแล้ว รอรอบหน้าได้เลย' }));
        if (friends.sim.phase !== 'lobby') {
          if (friends.seen.has(who.accountId!)) return reply({ ok: false, error: 'รอบนี้คุณเล่นไปแล้ว รอรอบหน้าได้เลย' });
          const bot = lateSeat(friends, party);
          if (!bot) return reply({ ok: false, error: 'รอบนี้ไม่มีที่ว่างแล้ว รอรอบหน้าได้เลย' });
          friends.sim.takeover(bot, s.id, who.name, look);
          if (!friends.parties.has(party)) friends.parties.set(party, { team: bot.team, n: 1 });
          friends.seen.add(who.accountId!);
          friends.humans.set(s.id, { socket: s, p: bot, accountId: who.accountId, ready: true, party, quiet: 0 });
          if (who.accountId) friends.accounts.set(bot.idx, who.accountId);
          where.set(s.id, friends);
          for (const h of friends.humans.values()) if (h.p.team === bot.team && h.p !== bot) friends.sim.events.push({ k: 'msg', to: h.p.idx, m: `${who.name} เข้ามาร่วมทีมแล้ว` });
          reply({ ok: true });
          sendInit(s, friends, bot);
          parties.touch(friends.id);
          return;
        }
      }
      // a seat won in the queue: the match is known, and so is the team
      const wait = q?.room && who.accountId ? rooms.get(String(q.room)) : undefined;
      if (wait && wait.game !== 'br' && wait.tickets.has(who.accountId!) && wait.sim.phase === 'play') {
        if (step2(wait)) return;
        return reply({ ok: false, error: 'สนามเต็มแล้ว เข้าคิวใหม่ได้เลย' });
      }
      const ticket = wait?.sim.phase === 'lobby' ? wait.tickets.get(who.accountId!) : undefined;
      if (ticket) {
        party = ticket.key;
        friends = wait;
      }
      // a party code always means squads, whatever the client says
      const squad = ticket ? (friends!.sim.opt.squad ?? 1) : q?.squad === PARTY_MAX || party ? PARTY_MAX : q?.squad === 2 ? 2 : 1;
      const game: GameKind = ticket ? friends!.game : friends?.game ?? (q?.game === 'tdm' || q?.game === 'zom' ? q.game : 'br');
      const view: ViewKind = friends?.view ?? (q?.view === 'fpp' ? 'fpp' : 'tpp');
      if (game !== 'br' && !friends) {
        const r = waitingRoom({ game, view, squad: 1 }, 1);
        if (r && r.sim.phase === 'play' && step2(r)) return;
        friends = r;
      }
      const fits = (r: Room) => !r.priv && r.game === game && r.view === view && r.sim.phase === 'lobby' && (r.sim.opt.squad ?? 1) === squad;
      let room: Room | undefined = friends;
      if (game === 'br' && party && !room) room = [...rooms.values()].find((r) => fits(r) && r.parties.has(party) && r.parties.get(party)!.n < PARTY_MAX);
      if (game === 'br') room ??= [...rooms.values()].filter((r) => fits(r) && r.humans.size + r.away.size < SIZE && r.sim.countdown > 2).sort((a, b) => b.humans.size - a.humans.size)[0];
      room ??= create(squad, 'normal', false, game, view);
      const pt = party ? room.parties.get(party) : undefined;
      // strangers without a code are matched into the same squad, bots take the rest
      const field = room.game !== 'br';
      const open = room.game === 'zom' ? 0 : field ? sideOf(party) : squad > 1 && !party ? openTeam(room) : undefined;
      const p = room.sim.addPlayer(s.id, who.name, false, field ? open : pt?.team ?? open, look);
      if (party && !field) {
        if (pt) pt.n++;
        else room.parties.set(party, { team: p.team, n: 1 });
        if (ticket && !ticket.fill) room.sim.closed.add(p.team);
      }
      p.lastIn = room.sim.t;
      room.humans.set(s.id, { socket: s, p, accountId: who.accountId, ready: false, party, quiet: 0 });
      if (who.accountId) room.accounts.set(p.idx, who.accountId);
      where.set(s.id, room);
      if (who.accountId) room.seen.add(who.accountId);
      const awaited = !!who.accountId && room.expect.delete(who.accountId);
      if (awaited) arrived(room);
      else if (!room.priv) room.sim.countdown = Math.max(room.sim.countdown, 8);
      reply({ ok: true });
      sendInit(s, room, p);
      deps.onEvent?.('match:join', who.accountId || '', who.name, { room: room.id, game: room.game, view: room.view, priv: room.priv, squad });
      if (seat) parties.touch(room.id);
    });
    s.on('br:in', (a: number[]) => {
      const r = where.get(s.id);
      const h = r?.humans.get(s.id);
      if (!r || !h || !Array.isArray(a) || !deps.allow(`br:in:${s.id}`, 220, 5000)) return;
      r.sim.input(h.p, a, r.sim.t + Math.min(0.2, (performance.now() - r.last) / 1000));
    });
    // squad voice: 60 ms packets, passed to team mates only and never stored
    s.on('br:v', (b: unknown) => {
      const r = where.get(s.id);
      const h = r?.humans.get(s.id);
      if (!r || !h || !Buffer.isBuffer(b) || b.length < 8 || b.length > 700 || !deps.allow(`br:v:${s.id}`, 110, 5000)) return;
      for (const q of r.humans.values()) if (q !== h && q.p.team === h.p.team && !deps.hush?.(h.accountId ?? '', q.accountId ?? '')) q.socket.volatile.emit('br:v', h.p.idx, b);
    });
    s.on('br:act', (a: BrAction) => {
      const r = where.get(s.id);
      const h = r?.humans.get(s.id);
      if (!r || !h || !deps.allow(`br:act:${s.id}`, 150, 5000)) return;
      r.sim.act(h.p, a);
    });
    s.on('br:ready', () => {
      const r = where.get(s.id);
      const h = r?.humans.get(s.id);
      if (!r || !h) return;
      h.ready = true;
      checkReady(r);
    });
    s.on('br:ping', (rtt: number, ack?: () => void) => {
      const h = where.get(s.id)?.humans.get(s.id);
      if (h && Number.isFinite(rtt)) h.p.rtt = Math.max(0, Math.min(600, rtt));
      if (typeof ack === 'function') ack();
    });
    s.on('br:leave', () => leave(s));
    s.on('disconnect', () => drop(s));
  });

  return {
    stats: () => ({ rooms: rooms.size, players: where.size, queue: queue.waiting(), tick: TICK, size: SIZE, ...parties.stats() }),
    peek: (code: string) => parties.peek(code),
    /** the people of this socket's squad or side, by their number in the match */
    team(sid: string) {
      const r = where.get(sid);
      const h = r?.humans.get(sid);
      if (!r || !h) return null;
      const of = (q: Human) => ({ key: `i${q.p.idx}`, name: q.p.name, accountId: q.accountId ?? '', socket: q.socket });
      return { id: `${r.id}/${h.p.team}`, me: of(h), all: [...r.humans.values()].filter((q) => q.p.team === h.p.team).map(of) };
    },
    circle: (sid: string) => parties.circle(sid),
    inspect: () => {
      const roomList = [...rooms.values()].map((r) => ({
        id: r.id,
        game: r.game,
        view: r.view,
        priv: r.priv,
        phase: r.sim.phase,
        elapsed: Math.round(r.sim.elapsed()),
        alive: r.sim.players.filter((p) => p.mode !== MODE.dead).length,
        total: r.sim.players.length,
        humans: [...r.humans.values()].map((h) => ({
          socketId: h.socket.id,
          accountId: h.accountId || '',
          name: h.p.name,
          team: h.p.team,
          kills: h.p.kills,
          headshots: h.p.headshots,
          alive: h.p.mode !== MODE.dead,
          rtt: Math.round(h.p.rtt || 0),
          party: h.party || '',
        })),
      }));
      const bySocket = new Map<string, { roomId: string; game: GameKind; phase: string; kills: number; alive: boolean; rtt: number }>();
      for (const r of roomList) {
        for (const h of r.humans) {
          bySocket.set(h.socketId, { roomId: r.id, game: r.game, phase: r.phase, kills: h.kills, alive: h.alive, rtt: h.rtt });
        }
      }
      return { rooms: roomList, bySocket };
    },
  };
}
