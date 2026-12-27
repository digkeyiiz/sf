// lab only: a pretend server for the screens that need one
type F = (...a: any[]) => void;
const on = new Map<string, Set<F>>();
const fire = (e: string, ...a: any[]) => [...(on.get(e) ?? [])].forEach((f) => f(...a));
const P = () => JSON.parse(localStorage.getItem('lab_p') || '{}');
const enc = (window as any).__pack;
let room: any = null;
let q = 0;
let ln = 0;
const said: any[] = [];
const hushed = new Set<string>();
const gone = new Set<string>();
const push = () => fire('party:state', JSON.parse(JSON.stringify(room)));
const names = ['ปลาทู', 'น้องแป้ง', 'กัปตันโอ๊ต'];
const make = (w: any, lead = true) => {
  const pk = (window as any).__pack;
  const me = { key: 'k0', name: P().name, look: pk(P().avatar), group: 0, online: true, playing: false, done: false };
  room = { code: 'SAMUI7', leader: lead ? 'k0' : 'k1', members: [me], cap: 16, level: 'normal', open: false, phase: 'idle', game: w.game ?? 'br', view: w.view ?? 'tpp' };
  const add = (i: number) => { if (!room) return; room.members.push({ key: `k${i}`, name: names[i - 1], look: pk({ ...P().avatar, sex: i % 2, hair: 3 + i, outfit: i * 2, hat: i, skin: i }), group: i === 3 ? 1 : 0, online: i !== 3, playing: false, done: false }); push(); fire('party:note', `${names[i - 1]} เข้าห้องแล้ว`); };
  setTimeout(() => add(1), lead ? 6000 : 300); setTimeout(() => add(2), 8000); setTimeout(() => add(3), 10000);
  return { ok: true, you: 'k0', state: JSON.parse(JSON.stringify(room)) };
};
const sock: any = {
  connected: true, volatile: { emit() {} },
  on: (e: string, f: F) => ((on.get(e) ?? on.set(e, new Set()).get(e)!).add(f), sock),
  off: (e: string, f: F) => (on.get(e)?.delete(f), sock),
  once: (e: string, f: F) => { const g = (...a: any[]) => (sock.off(e, g), f(...a)); return sock.on(e, g); },
  timeout: () => ({ emit: (e: string, ...a: any[]) => { const cb = a.pop(); sock.emit(e, ...a, (r: any) => cb(null, r)); } }),
  emit(e: string, ...a: any[]) {
    const cb = typeof a[a.length - 1] === 'function' ? a.pop() : () => {};
    const r = (v: any) => setTimeout(() => cb(v), 250);
    if (e === 'party:create') r(make(a[0] ?? {}));
    else if (e === 'party:join') r(/^X/.test(a[0]?.code) ? { ok: false, error: 'ไม่พบห้องนี้ ลองขอลิงก์ใหม่จากเพื่อน' } : make({}, false));
    else if (e === 'party:leave') room = null;
    else if (e === 'party:kick') { room.members = room.members.filter((m: any) => m.key !== a[0]); push(); }
    else if (e === 'party:set') { const s = a[0]; if (s.group !== undefined) room.members[0].group = s.group; for (const k of ['level', 'open', 'game', 'view']) if (s[k] !== undefined) room[k] = s[k]; push(); }
    else if (e === 'party:start') r({ ok: false, error: 'หน้าทดสอบนี้ไม่มีเซิร์ฟเวอร์' });
    else if (e === 'mm:join') {
      clearInterval(q); let left = 20; r({ ok: true });
      const t = () => fire('mm:state', { waiting: 1 + Math.floor((20 - left) / 6), left: left--, playing: 37 });
      setTimeout(t, 400); q = window.setInterval(() => { t(); if (left < 8) { clearInterval(q); const w = a[0]; if (!(window as any).__nofind) fire('mm:found', { room: 'lab', squad: w.squad, game: w.game, view: w.view, people: 7, mates: names.slice(0, w.squad - 1).map((name, i) => ({ name, look: (window as any).__pack({ ...P().avatar, outfit: i + 2, hair: i + 3 }) })) }); } }, 1000);
    } else if (e === 'mm:leave') clearInterval(q);
    else if (e === 'chat:say') { r({ ok: true }); const l: any = { id: ++ln, ch: a[0].ch, key: 'k0', name: P().name, text: a[0].text, me: true, at: Date.now(), ...(a[0].ch === 'dm' ? { with: 'f' + a[0].to.at(-1) } : {}) }; said.push(l); fire('chat:line', l); setTimeout(() => { const m = { id: ++ln, ch: l.ch, key: 'k1', name: names[0], text: 'โอเค เจอกันที่ท่าเรือ เดี๋ยวขอแวะซื้อของแป๊บเดียว', me: false, at: Date.now(), ...((l as any).with ? { with: (l as any).with } : {}) }; said.push(m); fire('chat:line', m); }, 1500); }
    else if (e === 'chat:who') r({ ok: true, lines: said.filter((l) => l.ch === a[0].ch), people: names.map((name, i) => ({ key: `k${i + 1}`, name, muted: hushed.has(`k${i + 1}`) })).filter((x) => !gone.has(x.key)), blocked: [...gone].map((k) => ({ key: k, name: names[+k[1] - 1] })) });
    else if (e === 'chat:hush') { const t = a[0].how === 'block' ? gone : hushed; if (a[0].on) t.add(a[0].key); else t.delete(a[0].key); r({ ok: true }); }
    else if (e === 'br:join') r({ ok: false, error: 'หน้าทดสอบนี้ไม่มีเซิร์ฟเวอร์' });
  },
};
void enc;
export type Socket = any;
export const io = () => (setTimeout(() => fire('connect'), 100), sock);
export default io;
