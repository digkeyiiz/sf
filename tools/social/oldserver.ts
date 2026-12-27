// The page can be newer than the server it talks to (a static host updates by itself). Against such a server:
// node tools/social/oldserver.ts <port>. Join, waiting place, rooms, and that typed talk stays quiet.
import { io } from 'socket.io-client';
import { World } from '../../src/br/shared/world.ts';
import { musterOf } from '../../src/br/shared/vehicle.ts';
const U = `http://127.0.0.1:${process.argv[2]}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const mk = async (name: string) => {
  const g = await (await fetch(U + '/api/auth/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })).json();
  const s = io(U, { auth: { token: g.sessionToken }, transports: ['websocket'] });
  const o: any = { s, ev: {}, fix: [], init: null, snap: null };
  await new Promise<void>((r) => s.on('connect', () => r()));
  s.onAny((e, x) => { o.ev[e] = (o.ev[e] ?? 0) + 1; if (e === 'br:init') o.init = x; if (e === 'br:s') o.snap = x; if (e === 'br:e') for (const q of x) if (q.k === 'fix') o.fix.push(q); });
  return o;
};
const [a, b] = await Promise.all([mk('หน้าใหม่ 1'), mk('หน้าใหม่ 2')]);
const knock = await new Promise((r) => a.s.timeout(3000).emit('chat:who', { ch: 'room' }, (e: unknown) => r(!e)));
console.log('server knows talk:', knock);
const p = await a.s.emitWithAck('party:create', { accountId: '' });
const code = p.code ?? p.state?.code;
const q = await b.s.emitWithAck('party:join', { accountId: '', code });
console.log('room', p.ok, q.ok);
await a.s.emitWithAck('party:start');
for (const o of [a, b]) { const j = await o.s.emitWithAck('br:join', { accountId: '', squad: 2, party: code }); console.log('join', j.ok, j.error ?? ''); o.s.emit('br:ready'); }
await wait(800);
const w = new World();
const m = musterOf(w);
// the page starts on the beach; the server must put it where it has the player
let at = [m.x, w.heightAt(m.x, m.z), m.z];
for (let i = 0; i < 20; i++) {
  a.s.emit('br:in', [...at, 0, 0, 512, i * 0.05]);
  await wait(50);
  const f = a.fix.at(-1);
  if (f) at = [f.x, f.y, f.z];
}
console.log('corrected', a.fix.map((f: any) => [f.x, f.y, f.z].map((v: number) => v.toFixed(0)).join(' ')), 'from', m.x.toFixed(0), m.z.toFixed(0), 'to', at.map((v) => v.toFixed(1)).join(' '), 'phase', a.init?.phase, 'still there', a.s.connected);
console.log(a.ev, b.ev, await (await fetch(U + '/api/health')).json());
a.s.close(); b.s.close();
process.exit(0);
