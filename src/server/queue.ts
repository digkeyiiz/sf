import type { Server, Socket } from 'socket.io';
import type { Look } from '../br/shared/avatar.ts';
import { TDM } from '../br/shared/tdm.ts';
import { DEAD } from '../br/shared/horde.ts';
import { SQUADS, type QueueFound, type QueueState, type Want } from '../br/shared/queue.ts';

interface Ticket { s: Socket; accountId: string; name: string; look: Look; want: Want; fill: boolean; at: number }
export interface Seat { accountId: string; name: string; key: string; fill: boolean }
interface Deps {
  identify(id: unknown): { accountId: string; name: string; look: Look } | null;
  allow(key: string, max: number, win: number): boolean;
  /** Puts these teams into one public match and returns its id with the number of people in it. */
  place(want: Want, seats: Seat[]): { room: string; people: number };
  /** A waiting area that is still open, so nobody has to wait for a fresh match. */
  open(want: Want, n: number): boolean;
  busy(accountId: string): boolean;
  playing(): number;
  size: number;
}
/** Longest wait before a match starts with bots in the empty seats. */
const WAIT = Math.max(3, Number(process.env.BR_QUEUE_SEC) || 20);
const KINDS: Want[] = [...SQUADS.flatMap((squad) => (['tpp', 'fpp'] as const).map((view) => ({ game: 'br' as const, view, squad }))), { game: 'tdm', view: 'tpp', squad: 1 }, { game: 'tdm', view: 'fpp', squad: 1 }, { game: 'zom', view: 'tpp', squad: 4 }, { game: 'zom', view: 'fpp', squad: 4 }];

/**
 * Public matchmaking: solo, duo and squad each have their own line. People who allow it are grouped into full teams in
 * the order they came; a match leaves when it is full, when the line has been quiet for a while, or when the first in line
 * has waited long enough.
 */
export function createQueue(io: Server, d: Deps) {
  const lines = new Map<Want, Ticket[]>(KINDS.map((k) => [k, []]));
  let seq = 0;
  const now = () => Date.now() / 1000;
  const drop = (s: Socket) => {
    for (const l of lines.values()) {
      const i = l.findIndex((t) => t.s.id === s.id);
      if (i >= 0) l.splice(i, 1);
    }
  };
  const full = (w: Want) => (w.game === 'tdm' ? TDM.side * 2 : w.game === 'zom' ? DEAD.crew : d.size);
  function launch(want: Want, line: Ticket[]) {
    const { squad } = want;
    const go = line.splice(0, full(want));
    const teams: Ticket[][] = [];
    const loose = go.filter((t) => t.fill && squad > 1);
    while (loose.length) teams.push(loose.splice(0, squad));
    for (const t of go) if (!t.fill || squad === 1) teams.push([t]);
    const seats: Seat[] = teams.flatMap((tm) => {
      const key = `Q${(++seq).toString(36).toUpperCase()}`;
      return tm.map((t) => ({ accountId: t.accountId, name: t.name, key, fill: t.fill }));
    });
    const { room, people } = d.place(want, seats);
    for (const tm of teams) for (const t of tm) {
      const m: QueueFound = { room, ...want, people, mates: tm.filter((o) => o !== t).map((o) => ({ name: o.name, look: o.look })) };
      t.s.emit('mm:found', m);
    }
  }
  const timer = setInterval(() => {
    for (const [want, line] of lines) {
      const { squad } = want;
      const wait = want.game === 'tdm' ? Math.min(WAIT, 10) : want.game === 'zom' ? Math.min(WAIT, 14) : WAIT;
      if (!line.length) continue;
      const t = now();
      const first = Math.min(...line.map((q) => q.at));
      const last = Math.max(...line.map((q) => q.at));
      const left = Math.max(0, wait - (t - first));
      const quiet = want.game !== 'zom' && line.length > 1 && line.length % squad === 0 && t - last > wait * 0.4;
      if (line.length >= full(want) || left <= 0 || quiet || (t - last > 2 && d.open(want, line.length))) {
        launch(want, line);
        continue;
      }
      const st: QueueState = { waiting: line.length, left: Math.ceil(left), playing: d.playing() };
      for (const q of line) q.s.emit('mm:state', st);
    }
  }, 1000);
  timer.unref?.();

  io.on('connection', (s) => {
    s.on('mm:join', (q: { accountId?: string; squad?: number; fill?: boolean; game?: string; view?: string }, ack?: (r: { ok: boolean; error?: string }) => void) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      if (!d.allow(`mm:join:${s.id}`, 20, 60_000)) return reply({ ok: false, error: 'เข้าคิวถี่เกินไป รอสักครู่แล้วลองใหม่' });
      const who = d.identify(q?.accountId);
      if (!who) return reply({ ok: false, error: 'กรุณาเข้าสู่ระบบก่อนเล่นออนไลน์' });
      const game = q?.game === 'tdm' || q?.game === 'zom' ? q.game : 'br';
      const squad = game === 'tdm' ? 1 : game === 'zom' ? DEAD.crew : (SQUADS.find((k) => k === Number(q?.squad)) ?? 1);
      const want = KINDS.find((k) => k.game === game && k.squad === squad && k.view === (q?.view === 'fpp' ? 'fpp' : 'tpp'))!;
      drop(s);
      // the same account in another window gives up its place in line
      for (const l of lines.values()) for (const t of [...l]) if (t.accountId === who.accountId) {
        l.splice(l.indexOf(t), 1);
        t.s.emit('mm:out', 'เข้าคิวจากอีกหน้าต่างแล้ว');
      }
      if (d.busy(who.accountId)) return reply({ ok: false, error: 'busy' });
      lines.get(want)!.push({ s, accountId: who.accountId, name: who.name, look: who.look, want, fill: game === 'zom' || q?.fill !== false, at: now() });
      reply({ ok: true });
    });
    s.on('mm:leave', () => drop(s));
    s.on('disconnect', () => drop(s));
  });
  return { waiting: () => [...lines.values()].reduce((n, l) => n + l.length, 0), stop: () => clearInterval(timer) };
}
