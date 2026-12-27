import { cleanAvatar, dayOf, freshDay, jobsOf, levelOf, NEW_AVATAR, ownedAvatar, owns, packLook, shopItem } from './br/shared/avatar';
import { rewardOf } from './lab-rew';
const u = new URLSearchParams(location.search);
(window as any).__brHere = u.has('here'); // keeps the bots on the page, where the console can reach them
(window as any).__pack = (a: any) => packLook(cleanAvatar(a));
if (u.has('m')) Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36' });
const fresh = (name: string, a: any): any => ({ accountId: 'SF-LAB001', name, exp: 0, sp: 500, totalKills: 0, totalHeadshots: 0, totalDeaths: 0, matchesPlayed: 0, wins: 0, clearedStages: [], ownedItems: [], createdAt: Date.now(), avatar: cleanAvatar(a ?? NEW_AVATAR), bag: [], gifts: u.has('gift') ? { santa26: 0 } : { santa26: 1 }, tok: 0, gems: 0 });
const today = dayOf(Date.now());
if (u.has('new')) { localStorage.removeItem('lab_p'); localStorage.removeItem('sf_session_token'); localStorage.removeItem('sf_account_id'); localStorage.removeItem('sf_callsign'); localStorage.removeItem('sf_br_menu'); }
if (u.has('vet')) {
  const p = fresh('ดิกก์', NEW_AVATAR); p.exp = 9200; p.sp = 6400; p.tok = 12; p.gems = 40;
  p.island = { sn: new Date().toISOString().slice(0, 7), rp: 860, hi: 910, sm: 24, sw: 3, n: 61, w: 6, t: 9.4, k: 142, h: 51, d: 18400, s: 31200, bk: 11 };
  p.day = freshDay(today); p.day.m = 3; p.day.k = 12; p.day.h = 1; p.day.s = 420;
  localStorage.setItem('lab_p', JSON.stringify(p)); localStorage.setItem('sf_session_token', 'x'.repeat(48)); localStorage.setItem('sf_account_id', p.accountId);
}
history.replaceState(null, '', location.pathname + (u.has('m') ? '?m=1' : '') + (u.has('p') ? `${u.has('m') ? '&' : '?'}p=${u.get('p')}` : ''));
const get = () => JSON.parse(localStorage.getItem('lab_p') || 'null');
const put = (p: any) => (localStorage.setItem('lab_p', JSON.stringify(p)), p);
let link = JSON.parse(localStorage.getItem('lab_l') || '{"user":"","google":false}');
if (u.has('new') || u.has('vet')) link = { user: '', google: false };
const ok = (x: object = {}) => ({ ok: true, profile: get(), link, ...x });
const bad = (error: string) => ({ ok: false, error });
const real = window.fetch.bind(window);
const T = { sessionToken: 'x'.repeat(48) };
const api: Record<string, (b: any) => any> = {
  '/api/auth/config': () => ({ ok: true, google: '' }),
  '/api/auth/guest': (b) => (put(fresh(b.name, b.avatar)), ok(T)),
  '/api/auth/resume': () => (get() ? ok() : bad('ไม่พบรหัสผู้เล่นนี้')),
  '/api/auth/register': (b) => { if (!get()) put(fresh(b.name || b.username, b.avatar)); link = { user: b.username, google: false }; localStorage.setItem('lab_l', JSON.stringify(link)); return ok({ ...T, recovery: 'A1B2-C3D4-E5F6-7788' }); },
  '/api/auth/login': () => bad('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'),
  '/api/auth/reset': () => bad('ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง'),
  '/api/auth/logout': () => ({ ok: true }),
  '/api/me/avatar': (b) => { const p = get(); p.avatar = ownedAvatar(cleanAvatar({ ...p.avatar, ...(b.avatar ?? {}) }), p.bag); if (b.name) p.name = b.name; put(p); return ok(); },
  '/api/me/buy': (b) => { const p = get(); const it: any = shopItem(b.id); if (!it) return bad('ไม่พบของชิ้นนี้ในร้าน'); if (!owns(p.bag, it.kind, it.i)) { if (levelOf(p.exp).level < it.level) return bad(`ต้องเลเวล ${it.level} ก่อน`); if (p.gems < (it.gem ?? 0)) return bad('เพชร VIP ไม่พอ'); if (p.tok < (it.tok ?? 0)) return bad('เหรียญผู้รอดไม่พอ'); if (p.sp < it.price) return bad(`เหรียญไม่พอ ขาดอีก ${it.price - p.sp}`); p.sp -= it.price; p.bag.push(it.id); } p.avatar = ownedAvatar(cleanAvatar(it.kind === 'outfit' ? { ...p.avatar, outfit: it.i, topIn: 0, topOut: 0, legs: 0, feet: 0 } : { ...p.avatar, [it.kind]: it.i }), p.bag); put(p); return ok(); },
  '/api/me/gift': (b) => { const p = get(); p.gifts[b.id] = 1; if (b.wear) p.avatar = cleanAvatar({ ...p.avatar, ...b.wear }); put(p); return ok(); },
  '/api/me/claim': (b) => { const p = get(); const j = jobsOf(today)[b.i]; p.day.got.push(b.i); p.sp += j.pay; put(p); return ok({ pay: j.pay }); },
  '/api/health': () => ({ ok: true, island: { players: 37 } }),
  '/api/br/top': () => ({ ok: true, season: '2026-12', rows: ['ลุงดำสมุย', 'ปลาทู', 'NongPang', 'กัปตันโอ๊ต', 'Survivor418', 'บังหมัด', 'ดิกก์', 'Mintty', 'พี่ตูนเรือหางยาว', 'JayJay'].map((name, i) => ({ name, rp: 1920 - i * 176, n: 80 - i * 6, w: 14 - i })) }),
  '/api/friends': () => ({ ok: true, me: { accountId: 'SF-LAB001', name: 'ดิกก์' }, incoming: [], outgoing: [], friends: ['ปลาทู', 'น้องแป้ง', 'กัปตันโอ๊ต'].map((name, i) => ({ accountId: `SF-LAB10${i}`, name, level: 7 + i * 4, rp: i * 120, look: packLook(cleanAvatar({ ...NEW_AVATAR, outfit: i * 2, hair: i + 3 })), status: ['online', 'match', 'offline'][i], game: i === 1 ? 'br' : '', talk: `f${i}` })) }),
  '/api/br/solo-result': (b) => { const p = get(); const w = rewardOf(b); p.exp += w.exp; p.sp += w.sp; put(p); return { ok: true, ...w, profile: p }; },
};
window.fetch = async (i: any, o?: any) => {
  const path = String(i?.url ?? i).replace(location.origin, '').split('?')[0];
  if (!path.startsWith('/api/')) return real(i, o);
  await new Promise((r) => setTimeout(r, 180));
  const f = path.startsWith('/api/party/') ? () => ({ ok: true, party: path.endsWith('NONE') ? null : { code: 'SAMUI7', leader: 'ปลาทู', host: 'ปลาทู', full: false, names: ['ปลาทู', 'น้องแป้ง'], cap: 16, phase: 'idle', game: 'br' } }) : api[path];
  return new Response(JSON.stringify(f ? f(o?.body ? JSON.parse(o.body) : {}) : bad('ไม่มี')), { headers: { 'Content-Type': 'application/json' } });
};
void import('./main');
