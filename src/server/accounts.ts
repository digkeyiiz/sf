import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import type { Express, Request, Response } from 'express';
import type { Server } from 'socket.io';
import type { PlayerProfile } from '../shared/types.ts';
import { sendLetter, siteUrl } from './mailer.ts';
import { GIFTS, cleanAvatar, dayOf, freshDay, giftOf, jobsOf, levelOf, ownedAvatar, owns, shopItem } from '../br/shared/avatar.ts';

/**
 * Who a player is. A guest gets an account and a secret for this device; later a user name with a password or a Google
 * account can be tied to the very same profile. Only hashes are written: scrypt for passwords, SHA-256 for device secrets.
 */
/** e: verified email. pe/pt/pc/px/pn/ps: an email waiting for confirmation (address, link-token hash, code hash, expiry, wrong tries, last sent). */
interface Cred { u?: string; name?: string; h?: string; s?: string; r?: string; g?: string; e?: string; pe?: string; pt?: string; pc?: string; px?: number; pn?: number; ps?: number; kind?: 'verify' | 'reset'; at: number }
interface Session { id: string; at: number }
interface Store { creds: Record<string, Cred>; sessions: Record<string, Session> }
export interface AccountDeps {
  file: string;
  profiles: Map<string, PlayerProfile>;
  create(name?: string): PlayerProfile;
  save(): void;
  allow(key: string, max: number, windowMs: number): boolean;
  clean(v: unknown, max: number): string;
  onEvent?(type: string, accountId: string, name: string, detail?: Record<string, unknown>): void;
}
const LIFE = 200 * 86400_000;
const scrypt = promisify(crypto.scrypt) as (p: string, s: string, n: number) => Promise<Buffer>;
const sha = (t: string) => crypto.createHash('sha256').update(t).digest('hex');
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const hash = async (p: string, s: string) => (await scrypt(p.normalize('NFKC'), s, 32)).toString('hex');
const USER = /^[a-z0-9_.-]{3,20}$/;
const EASY = new Set(['12345678', '123456789', '1234567890', 'password', 'qwertyui', '11111111', '00000000', '87654321']);

// ------------------------------------------------------------------ Google
interface Jwk { kid: string; kty: string; n: string; e: string }
let keys: { at: number; list: Jwk[] } = { at: 0, list: [] };
async function googleKeys(kid: string): Promise<Jwk | undefined> {
  const hit = keys.list.find((k) => k.kid === kid);
  if (hit && Date.now() - keys.at < 6 * 3600_000) return hit;
  if (Date.now() - keys.at < 30_000) return hit;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(8000) });
  keys = { at: Date.now(), list: ((await r.json()) as { keys: Jwk[] }).keys ?? [] };
  return keys.list.find((k) => k.kid === kid);
}
/** Checks an ID token from Google's sign-in button: signature, audience, issuer and age. */
export async function readGoogle(token: string, audience: string, find: (kid: string) => Promise<Jwk | undefined> = googleKeys): Promise<{ sub: string; name: string } | null> {
  try {
    const [h, p, s] = token.split('.');
    const head = JSON.parse(Buffer.from(h, 'base64url').toString()) as { alg: string; kid: string };
    if (head.alg !== 'RS256') return null;
    const jwk = await find(head.kid);
    if (!jwk) return null;
    const key = crypto.createPublicKey({ key: { kty: jwk.kty, n: jwk.n, e: jwk.e }, format: 'jwk' });
    if (!crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), key, Buffer.from(s, 'base64url'))) return null;
    const c = JSON.parse(Buffer.from(p, 'base64url').toString()) as { aud: string; iss: string; exp: number; sub: string; given_name?: string; name?: string };
    if (c.aud !== audience || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || !(c.exp * 1000 > Date.now() - 30_000) || !/^\d{5,40}$/.test(c.sub)) return null;
    return { sub: c.sub, name: String(c.given_name || c.name || '') };
  } catch {
    return null;
  }
}

export function createAccounts(d: AccountDeps) {
  let db: Store = { creds: {}, sessions: {} };
  let damaged = false;
  try {
    const v = JSON.parse(fs.readFileSync(d.file, 'utf8')) as Partial<Store>;
    db = { creds: v.creds ?? {}, sessions: v.sessions ?? {} };
  } catch (e) {
    // a damaged file must never be mistaken for an empty one and overwritten
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
      damaged = true;
      try {
        fs.copyFileSync(d.file, `${d.file}.broken-${Date.now()}`);
      } catch {
        /* read-only disk */
      }
    }
  }
  const byUser = new Map<string, string>();
  const byGoogle = new Map<string, string>();
  const byEmail = new Map<string, string>();
  for (const [id, c] of Object.entries(db.creds)) {
    if (c.u) byUser.set(c.u, id);
    if (c.g) byGoogle.set(c.g, id);
    if (c.e) byEmail.set(c.e, id);
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    timer = null;
    const old = Date.now() - LIFE;
    for (const [k, s] of Object.entries(db.sessions)) if (s.at < old) delete db.sessions[k];
    try {
      fs.mkdirSync(path.dirname(d.file), { recursive: true });
      fs.writeFileSync(`${d.file}.tmp`, JSON.stringify(db), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(`${d.file}.tmp`, d.file);
    } catch {
      /* read-only disk */
    }
  };
  const save = () => {
    timer ??= setTimeout(flush, 200);
  };
  const cred = (id: string) => (db.creds[id] ??= { at: Date.now() });
  function open(id: string): string {
    const t = crypto.randomBytes(24).toString('hex');
    db.sessions[sha(t)] = { id, at: Date.now() };
    cred(id);
    // a phone, a computer and a few more; the oldest devices are signed out
    const mine = Object.entries(db.sessions).filter(([, s]) => s.id === id).sort((a, b) => b[1].at - a[1].at);
    for (const [k] of mine.slice(12)) delete db.sessions[k];
    save();
    return t;
  }
  /** The account behind a device secret, or ''. */
  function check(token: unknown): string {
    if (typeof token !== 'string' || token.length !== 48) return '';
    const s = db.sessions[sha(token)];
    if (!s || Date.now() - s.at > LIFE || !d.profiles.has(s.id)) return '';
    if (Date.now() - s.at > 86400_000) {
      s.at = Date.now();
      save();
    }
    return s.id;
  }
  const mask = (e = '') => e.replace(/^(.{1,2})[^@]*(@.*)$/, '$1***$2');
  const link = (id: string) => {
    const c = db.creds[id];
    return { user: c?.name ?? '', google: !!c?.g, email: mask(c?.e), pending: c?.kind === 'verify' && c.pe && (c.px ?? 0) > Date.now() ? mask(c.pe) : '' };
  };
  const EMAIL = /^[^\s@]{1,64}@[^\s@.]{1,100}(\.[^\s@.]{1,60}){1,4}$/;
  const clearMail = (c: Cred) => {
    delete c.pe; delete c.pt; delete c.pc; delete c.px; delete c.pn; delete c.ps; delete c.kind;
  };
  /** Mails a fresh link and 6-digit code; only their hashes are kept, for 30 minutes. */
  async function mailTo(id: string, email: string, kind: 'verify' | 'reset'): Promise<boolean> {
    const c = cred(id);
    const token = crypto.randomBytes(24).toString('hex');
    const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
    Object.assign(c, { pe: email, pt: sha(token), pc: sha(code), px: Date.now() + 30 * 60_000, pn: 0, ps: Date.now(), kind });
    save();
    const ok = await sendLetter({ to: email, kind, name: d.profiles.get(id)?.name ?? '', code, link: kind === 'verify' ? `${siteUrl()}/?verify=${token}` : '' });
    if (!ok) {
      clearMail(c);
      save();
    }
    return ok;
  }
  /** Makes a confirmed address the account's own, if nobody else holds it. */
  function adopt(id: string, c: Cred): boolean {
    const e = c.pe!;
    const other = byEmail.get(e);
    if (other && other !== id) return false;
    if (c.e) byEmail.delete(c.e);
    c.e = e;
    byEmail.set(e, id);
    clearMail(c);
    save();
    return true;
  }
  /** Presents land in the wardrobe of whoever signs in, once and for good. Only ever adds. */
  const present = (p: PlayerProfile | undefined) => {
    if (!p) return;
    let news = false;
    for (const g of GIFTS) {
      const bag = (p.bag ??= []);
      for (const id of g.items) if (!bag.includes(id)) news = !!bag.push(id);
      const seen = (p.gifts ??= {});
      if (!(g.id in seen)) {
        seen[g.id] = 0;
        news = true;
      }
    }
    if (news) d.save();
  };
  const give = (res: Response, id: string, token?: string, extra: object = {}) => (present(d.profiles.get(id)), res.json({ ok: true, profile: d.profiles.get(id), link: link(id), ...(token ? { sessionToken: token } : {}), ...extra }));
  const fail = (res: Response, code: number, error: string, extra: object = {}) => res.status(code).json({ ok: false, error, ...extra });
  const tokenOf = (req: Request) => String(req.headers['x-session-token'] || '');
  const slow = (req: Request, res: Response, what: string, n: number, ms = 60_000) => {
    if (d.allow(`acc:${what}:${req.ip || 'x'}`, n, ms)) return false;
    fail(res, 429, 'ลองถี่เกินไป รอสักครู่แล้วลองใหม่');
    return true;
  };
  const clientId = () => {
    if (process.env.GOOGLE_CLIENT_ID) return process.env.GOOGLE_CLIENT_ID.trim();
    try {
      return String((JSON.parse(fs.readFileSync(path.join(path.dirname(d.file), 'config.json'), 'utf8')) as { googleClientId?: string }).googleClientId ?? '').trim();
    } catch {
      return '';
    }
  };
  const goodPass = (p: unknown): p is string => typeof p === 'string' && p.length >= 8 && p.length <= 72;

  function routes(app: Express) {
    app.get('/api/auth/config', (_req, res) => {
      res.json({ ok: true, google: clientId() });
    });
    app.post('/api/auth/guest', (req, res) => {
      if (slow(req, res, 'guest', 40)) return;
      const p = d.create(d.clean(req.body?.name, 18) || undefined);
      if (req.body?.avatar) p.avatar = ownedAvatar(cleanAvatar(req.body.avatar), p.bag ?? []);
      d.save();
      d.onEvent?.('auth:guest', p.accountId, p.name, { ip: req.ip || '' });
      give(res, p.accountId, open(p.accountId));
    });
    app.post('/api/auth/resume', (req, res) => {
      if (slow(req, res, 'resume', 90)) return;
      const id = check(tokenOf(req));
      if (id) {
        const p = d.profiles.get(id);
        if (p) d.onEvent?.('auth:resume', p.accountId, p.name, { ip: req.ip || '' });
        return void give(res, id);
      }
      // accounts from before device secrets existed: the first device that shows the code takes it over
      const old = d.clean(req.body?.accountId, 24).toUpperCase();
      if (!damaged && old && d.profiles.has(old) && !db.creds[old] && d.allow(`acc:claim:${req.ip || 'x'}`, 6, 600_000)) return void give(res, old, open(old));
      fail(res, 401, old && db.creds[old] ? 'รหัสนี้ผูกกับอีกเครื่องแล้ว สมัครสมาชิกจากเครื่องเดิม แล้วเข้าสู่ระบบที่นี่ได้เลย' : 'ไม่พบบัญชีนี้ ตรวจตัวสะกดอีกครั้ง หรือเริ่มใหม่ด้วยชื่อ');
    });
    app.post('/api/auth/register', async (req, res) => {
      if (slow(req, res, 'register', 20, 600_000)) return;
      const u = String(req.body?.username ?? '').trim();
      const k = u.toLowerCase();
      if (!USER.test(k)) return void fail(res, 400, 'ชื่อผู้ใช้ต้องเป็น a-z 0-9 ยาว 3 ถึง 20 ตัว');
      if (!goodPass(req.body?.password)) return void fail(res, 400, 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว');
      if (EASY.has(req.body.password.toLowerCase()) || req.body.password.toLowerCase() === k) return void fail(res, 400, 'รหัสผ่านนี้เดาง่ายเกินไป');
      if (byUser.has(k)) return void fail(res, 409, 'ชื่อผู้ใช้นี้มีคนใช้แล้ว');
      const now = check(tokenOf(req));
      if (now && db.creds[now]?.u) return void fail(res, 409, 'บัญชีนี้มีชื่อผู้ใช้อยู่แล้ว');
      byUser.set(k, now || '-');
      const s = crypto.randomBytes(16).toString('hex');
      const code = crypto.randomBytes(8).toString('hex').toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
      const [h, r] = await Promise.all([hash(req.body.password, s), hash(code, s)]);
      // a guest keeps everything: the user name is tied to the profile already in use
      const id = now || d.create(d.clean(req.body?.name, 18) || u).accountId;
      if (!now && req.body?.avatar) d.profiles.get(id)!.avatar = ownedAvatar(cleanAvatar(req.body.avatar), []);
      Object.assign(cred(id), { u: k, name: u, h, s, r });
      byUser.set(k, id);
      save();
      d.onEvent?.('auth:register', id, d.profiles.get(id)?.name ?? u, { username: u, ip: req.ip || '' });
      give(res, id, now ? undefined : open(id), { recovery: code });
    });
    app.post('/api/auth/login', async (req, res) => {
      const k = String(req.body?.username ?? '').trim().toLowerCase().slice(0, 120);
      if (slow(req, res, 'login', 30) || !d.allow(`acc:try:${k}`, 10, 900_000)) return void (res.headersSent || fail(res, 429, 'ใส่รหัสผิดหลายครั้ง รอ 15 นาทีแล้วลองใหม่'));
      const id = k.includes('@') ? byEmail.get(k) : byUser.get(k);
      const c = id ? db.creds[id] : undefined;
      // the same work for unknown names, so the answer time tells nothing
      const h = await hash(String(req.body?.password ?? '').slice(0, 72), c?.s ?? 'x'.repeat(32));
      if (!id || !c?.h || !same(h, c.h) || !d.profiles.has(id)) return void fail(res, 401, 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      d.onEvent?.('auth:login', id, d.profiles.get(id)?.name ?? k, { username: c.name ?? k, ip: req.ip || '' });
      give(res, id, open(id));
    });
    app.post('/api/auth/reset', async (req, res) => {
      if (slow(req, res, 'reset', 5, 600_000)) return;
      const id = byUser.get(String(req.body?.username ?? '').trim().toLowerCase());
      const c = id ? db.creds[id] : undefined;
      const h = await hash(String(req.body?.code ?? '').trim().toUpperCase().slice(0, 40), c?.s ?? 'x'.repeat(32));
      if (!id || !c?.r || !same(h, c.r)) return void fail(res, 401, 'ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง');
      if (!goodPass(req.body?.password)) return void fail(res, 400, 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว');
      const s = crypto.randomBytes(16).toString('hex');
      const code = crypto.randomBytes(8).toString('hex').toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
      const [p, r] = await Promise.all([hash(req.body.password, s), hash(code, s)]);
      Object.assign(c, { h: p, s, r });
      // whoever knew the old password is out
      for (const [t, v] of Object.entries(db.sessions)) if (v.id === id) delete db.sessions[t];
      give(res, id, open(id), { recovery: code });
    });
    app.post('/api/auth/google', async (req, res) => {
      if (slow(req, res, 'google', 30)) return;
      const aud = clientId();
      if (!aud) return void fail(res, 404, 'ยังไม่ได้เปิดใช้การเข้าสู่ระบบด้วย Google');
      const g = await readGoogle(String(req.body?.credential ?? ''), aud);
      if (!g) return void fail(res, 401, 'Google ยืนยันตัวตนไม่สำเร็จ ลองใหม่อีกครั้ง');
      const now = check(tokenOf(req));
      const has = byGoogle.get(g.sub);
      if (has && d.profiles.has(has)) {
        if (now && now !== has && !req.body?.switch) return void fail(res, 409, 'บัญชี Google นี้มีตัวละครอยู่แล้ว', { code: 'exists', name: d.profiles.get(has)!.name, level: levelOf(d.profiles.get(has)!.exp).level });
        d.onEvent?.('auth:google', has, d.profiles.get(has)?.name ?? '', { ip: req.ip || '' });
        return void give(res, has, now === has ? undefined : open(has));
      }
      if (now && db.creds[now]?.g) return void fail(res, 409, 'บัญชีนี้ผูกกับ Google อื่นอยู่แล้ว');
      const id = now || d.create(d.clean(req.body?.name, 18) || d.clean(g.name, 18) || undefined).accountId;
      cred(id).g = g.sub;
      byGoogle.set(g.sub, id);
      save();
      d.onEvent?.('auth:google', id, d.profiles.get(id)?.name ?? '', { linked: true, ip: req.ip || '' });
      give(res, id, now ? undefined : open(id));
    });
    // --- email: confirm an address (link + 6-digit code), sign in with it, set a new password through it
    app.post('/api/me/email', async (req, res) => {
      if (slow(req, res, 'email', 10, 3600_000)) return;
      const id = check(tokenOf(req));
      if (!id) return void fail(res, 401, 'เซสชันหมดอายุ เข้าสู่ระบบอีกครั้ง');
      const email = String(req.body?.email ?? '').trim().toLowerCase();
      if (email.length > 120 || !EMAIL.test(email)) return void fail(res, 400, 'รูปแบบอีเมลไม่ถูกต้อง');
      const c = cred(id);
      if (c.e === email) return void fail(res, 409, 'อีเมลนี้ยืนยันกับบัญชีนี้แล้ว');
      if (Date.now() - (c.ps ?? 0) < 60_000) return void fail(res, 429, 'เพิ่งส่งไป รอ 1 นาทีแล้วกดส่งใหม่');
      if (!d.allow(`acc:emailacc:${id}`, 6, 3600_000) || !d.allow(`acc:emailto:${email}`, 4, 3600_000)) return void fail(res, 429, 'ขอบ่อยเกินไป ลองใหม่ภายหลัง');
      // an address held by someone else gets no mail and the same answer, so nobody can probe who has signed up
      const other = byEmail.get(email);
      if (!other || other === id) {
        if (!(await mailTo(id, email, 'verify'))) return void fail(res, 503, 'ส่งอีเมลไม่สำเร็จ ลองใหม่ภายหลัง');
      }
      d.onEvent?.('auth:email-request', id, d.profiles.get(id)?.name ?? '', { ip: req.ip || '' });
      give(res, id);
    });
    /** Link from the mail (any device, no session needed) or the code typed in the game. */
    app.post('/api/auth/verify', (req, res) => {
      if (slow(req, res, 'verify', 20, 600_000)) return;
      const t = String(req.body?.token ?? '');
      let id = '';
      if (/^[a-f0-9]{48}$/.test(t)) {
        const h = sha(t);
        id = Object.keys(db.creds).find((k) => db.creds[k].kind === 'verify' && db.creds[k].pt && same(db.creds[k].pt!, h)) ?? '';
        const c = id ? db.creds[id] : undefined;
        if (!c || (c.px ?? 0) < Date.now() || !adopt(id, c)) return void fail(res, 400, 'ลิงก์ยืนยันนี้หมดอายุหรือใช้ไปแล้ว ขอส่งใหม่ในหน้าบัญชี');
        d.onEvent?.('auth:email-verified', id, d.profiles.get(id)?.name ?? '', { via: 'link' });
        return void res.json({ ok: true, email: mask(c.e) });
      }
      id = check(tokenOf(req));
      const c = id ? db.creds[id] : undefined;
      if (!id || !c) return void fail(res, 401, 'เซสชันหมดอายุ เข้าสู่ระบบอีกครั้ง');
      const code = String(req.body?.code ?? '').replace(/\D/g, '');
      if (c.kind !== 'verify' || !c.pc || (c.px ?? 0) < Date.now() || (c.pn ?? 0) >= 5) return void fail(res, 400, 'โค้ดหมดอายุ ขอส่งอีเมลใหม่');
      if (code.length !== 6 || !same(sha(code), c.pc)) {
        c.pn = (c.pn ?? 0) + 1;
        save();
        return void fail(res, 400, c.pn >= 5 ? 'ใส่โค้ดผิดเกินกำหนด ขอส่งอีเมลใหม่' : 'โค้ดไม่ถูกต้อง');
      }
      if (!adopt(id, c)) return void fail(res, 409, 'ผูกอีเมลนี้ไม่ได้ ลองอีเมลอื่น');
      d.onEvent?.('auth:email-verified', id, d.profiles.get(id)?.name ?? '', { via: 'code' });
      give(res, id);
    });
    /** Forgot the password: a code goes to the confirmed address. The answer is always the same. */
    app.post('/api/auth/email-reset', async (req, res) => {
      if (slow(req, res, 'emailreset', 6, 600_000)) return;
      const email = String(req.body?.email ?? '').trim().toLowerCase().slice(0, 120);
      const id = byEmail.get(email);
      const c = id ? db.creds[id] : undefined;
      const code = String(req.body?.code ?? '').replace(/\D/g, '');
      if (!code) {
        if (id && c && Date.now() - (c.ps ?? 0) > 60_000 && d.allow(`acc:emailto:${email}`, 4, 3600_000)) void mailTo(id, email, 'reset');
        return void res.json({ ok: true });
      }
      const bad = () => fail(res, 400, 'โค้ดไม่ถูกต้องหรือหมดอายุ');
      if (!id || !c || c.kind !== 'reset' || !c.pc || (c.px ?? 0) < Date.now() || (c.pn ?? 0) >= 5) return void bad();
      if (code.length !== 6 || !same(sha(code), c.pc)) {
        c.pn = (c.pn ?? 0) + 1;
        save();
        return void bad();
      }
      if (!goodPass(req.body?.password)) return void fail(res, 400, 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว');
      if (EASY.has(req.body.password.toLowerCase()) || req.body.password.toLowerCase() === c.u) return void fail(res, 400, 'รหัสผ่านนี้เดาง่ายเกินไป');
      const s = crypto.randomBytes(16).toString('hex');
      const rc = crypto.randomBytes(8).toString('hex').toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
      const [p, r] = await Promise.all([hash(req.body.password, s), hash(rc, s)]);
      Object.assign(c, { h: p, s, r });
      clearMail(c);
      for (const [t, v] of Object.entries(db.sessions)) if (v.id === id) delete db.sessions[t];
      save();
      d.onEvent?.('auth:email-reset', id, d.profiles.get(id)?.name ?? '', { ip: req.ip || '' });
      give(res, id, open(id), { recovery: rc });
    });
    app.post('/api/auth/logout', (req, res) => {
      delete db.sessions[sha(tokenOf(req))];
      save();
      res.json({ ok: true });
    });

    // --- wardrobe, shop and daily jobs
    const mine = (req: Request, res: Response, what: string, n: number): PlayerProfile | null => {
      if (slow(req, res, what, n)) return null;
      const id = check(tokenOf(req));
      if (id) return d.profiles.get(id)!;
      fail(res, 401, 'เซสชันหมดอายุ เข้าสู่ระบบอีกครั้ง');
      return null;
    };
    app.post('/api/me/avatar', (req, res) => {
      const p = mine(req, res, 'avatar', 60);
      if (!p) return;
      p.avatar = ownedAvatar(cleanAvatar({ ...p.avatar, ...(req.body?.avatar ?? {}) }), p.bag ?? []);
      const n = d.clean(req.body?.name, 18);
      if (n && n !== p.name) {
        const oldName = p.name;
        p.name = n;
        d.onEvent?.('me:rename', p.accountId, p.name, { from: oldName, to: n });
      }
      d.save();
      give(res, p.accountId);
    });
    app.post('/api/me/buy', (req, res) => {
      const p = mine(req, res, 'buy', 30);
      if (!p) return;
      const it = shopItem(req.body?.id);
      if (!it) return void fail(res, 400, 'ไม่พบของชิ้นนี้ในร้าน');
      const bag = (p.bag ??= []);
      if (!owns(bag, it.kind, it.i)) {
        if (it.gift) return void fail(res, 400, 'ของขวัญไม่มีขาย');
        if (levelOf(p.exp).level < it.level) return void fail(res, 400, `ต้องเลเวล ${it.level} ก่อน`);
        if ((p.gems ?? 0) < (it.gem ?? 0)) return void fail(res, 400, `เพชร VIP ไม่พอ ขาดอีก ${it.gem! - (p.gems ?? 0)} เพชร`);
        if ((p.tok ?? 0) < (it.tok ?? 0)) return void fail(res, 400, `เหรียญผู้รอดไม่พอ ขาดอีก ${it.tok! - (p.tok ?? 0)}`);
        if (p.sp < it.price) return void fail(res, 400, `เหรียญไม่พอ ขาดอีก ${it.price - p.sp}`);
        p.sp -= it.price;
        if (it.tok) p.tok = (p.tok ?? 0) - it.tok;
        if (it.gem) p.gems = (p.gems ?? 0) - it.gem;
        bag.push(it.id);
        d.onEvent?.('shop:buy', p.accountId, p.name, { item: it.id, kind: it.kind, price: it.price, tok: it.tok ?? 0, gem: it.gem ?? 0 });
      }
      const next = it.kind === 'outfit'
        ? { ...p.avatar, outfit: it.i, topIn: 0, topOut: 0, legs: 0, feet: 0 }
        : { ...p.avatar, [it.kind]: it.i };
      p.avatar = ownedAvatar(cleanAvatar(next), bag);
      d.save();
      give(res, p.accountId);
    });
    // opening a present: worn at once, or left in the wardrobe
    app.post('/api/me/gift', (req, res) => {
      const p = mine(req, res, 'gift', 30);
      if (!p) return;
      const g = giftOf(req.body?.id);
      if (!g) return void fail(res, 400, 'ไม่พบของขวัญชิ้นนี้');
      present(p);
      p.gifts![g.id] = 1;
      if (req.body?.wear && typeof req.body.wear === 'object') p.avatar = ownedAvatar(cleanAvatar({ ...p.avatar, ...req.body.wear }), p.bag ?? []);
      d.save();
      give(res, p.accountId);
    });
    app.post('/api/me/claim', (req, res) => {
      const p = mine(req, res, 'claim', 30);
      if (!p) return;
      const today = dayOf(Date.now());
      const day = (p.day = p.day?.d === today ? p.day : freshDay(today));
      const i = Number(req.body?.i);
      const j = jobsOf(today)[i];
      if (!j || day.got.includes(i) || day[j.key] < j.n) return void fail(res, 400, 'ภารกิจนี้ยังไม่ครบ');
      day.got.push(i);
      p.sp += j.pay;
      d.save();
      d.onEvent?.('me:claim', p.accountId, p.name, { job: i, pay: j.pay });
      give(res, p.accountId, undefined, { pay: j.pay });
    });
  }

  /** Whatever account a message names, the socket only ever acts as the one it proved to be. */
  function sockets(io: Server) {
    io.use((s, next) => {
      s.data.acc = check((s.handshake.auth as { token?: unknown })?.token);
      next();
    });
    io.on('connection', (s) => {
      s.on('auth', (_token: unknown, ack?: (ok: boolean) => void) => {
        if (typeof ack === 'function') ack(!!s.data.acc);
      });
      s.use(([ev, a], next) => {
        // read here and not in the listener: listeners run a tick later, and a request to join a room may
        // sit in the same packet right behind the proof
        if (ev === 'auth' && d.allow(`acc:sock:${s.id}`, 20, 60_000)) s.data.acc = check(a);
        if (a && typeof a === 'object' && !Buffer.isBuffer(a) && !Array.isArray(a) && ('accountId' in a || /^(br:join|mm:|party:|room:)/.test(ev))) (a as { accountId: string }).accountId = String(s.data.acc || '');
        next();
      });
    });
  }
  return { routes, sockets, check, tokenOf, link, flush: () => timer && (clearTimeout(timer), flush()) };
}
