import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server as SocketIOServer } from 'socket.io';
import type { PlayerProfile } from './src/shared/types.ts';
import { SlidingWindowRateLimiter, generateSecureAccountId, isAllowedOrigin } from './src/server/security.ts';
import { STAGES } from './src/br/shared/horde.ts';
import { attachBattleRoyale, brStats, tdmStats, zomStats } from './src/server/br.ts';
import { freshCareer, rankChange, rollSeason, seasonOf, type Career, type TopRow } from './src/br/shared/rank.ts';
import { packed } from './src/server/packed.ts';
import { createAccounts } from './src/server/accounts.ts';
import { createAuditLog } from './src/server/audit.ts';
import { attachAdmin } from './src/server/admin.ts';
import { createFriends } from './src/server/friends.ts';
import { createChat } from './src/server/chat.ts';
import { FINISHES, NEW_AVATAR, STARTER_COINS, cleanAvatar, dayOf, freshDay, levelOf, levelPrize, ownedAvatar, packLook, shopItem, TOK_SOLO, type Day } from './src/br/shared/avatar.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

// Persistent JSON profile store + per-account session tokens & sliding-window rate limiter
const DATA_DIR = path.resolve(__dirname, 'data');
// The live store is never part of the repository: a deploy from Git used to put the old committed profiles.json over it.
const PROFILES_FILE = path.join(DATA_DIR, 'players.json');
const LEGACY_FILE = path.join(DATA_DIR, 'profiles.json');
const audit = createAuditLog(path.join(DATA_DIR, 'activity.jsonl'));
const serverStartedAt = Date.now();
const socketMeta = new Map<string, { connectedAt: number; ip: string }>();
const profiles = new Map<string, PlayerProfile>();
const rateLimiter = new SlidingWindowRateLimiter();
let saveProfilesTimer: ReturnType<typeof setTimeout> | null = null;
let profilesLoadFailed = false;

function loadProfilesFromDisk() {
  // the first start after the move reads the old file once; the next save writes the new one
  const from = fs.existsSync(PROFILES_FILE) ? PROFILES_FILE : LEGACY_FILE;
  try {
    if (!fs.existsSync(from)) return;
    const raw = fs.readFileSync(from, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, PlayerProfile>;
    if (parsed && typeof parsed === 'object') {
      for (const [id, prof] of Object.entries(parsed)) {
        if (prof && typeof prof.accountId === 'string') {
          profiles.set(id, {
            // whatever an older version stored stays in the file, even where nothing reads it any more
            ...prof,
            accountId: prof.accountId,
            name: sanitizeText(prof.name, 18) || prof.accountId,
            exp: Math.max(0, Number(prof.exp) || 0),
            sp: Math.max(0, Number(prof.sp) || 0),
            totalKills: Math.max(0, Number(prof.totalKills) || 0),
            totalHeadshots: Math.max(0, Number(prof.totalHeadshots) || 0),
            totalDeaths: Math.max(0, Number(prof.totalDeaths) || 0),
            matchesPlayed: Math.max(0, Number(prof.matchesPlayed) || 0),
            wins: Math.max(0, Number(prof.wins) || 0),
            clearedStages: Array.isArray(prof.clearedStages) ? prof.clearedStages : [],
            ownedItems: Array.isArray(prof.ownedItems) ? prof.ownedItems : [],
            createdAt: Number(prof.createdAt) || Date.now(),
            ...(prof.island ? { island: cleanCareer(prof.island) } : {}),
            tok: Math.max(0, Math.floor(Number(prof.tok) || 0)),
            gems: Math.max(0, Math.floor(Number(prof.gems) || 0)),
            ...wardrobe(prof),
          });
        }
      }
    }
    if (from === LEGACY_FILE && profiles.size) scheduleSaveProfiles();
  } catch (e) {
    // a damaged file must never be mistaken for an empty one and overwritten: keep it aside for repair
    profilesLoadFailed = true;
    console.error('player file could not be read, starting without it', e);
    try {
      fs.copyFileSync(from, `${from}.broken-${Date.now()}`);
    } catch {
      /* read-only disk */
    }
  }
}

/** Character and purchases of a stored profile; gun finishes bought in the arena come along. */
function wardrobe(p: PlayerProfile): Pick<PlayerProfile, 'avatar' | 'bag' | 'day'> {
  const bag = [...new Set([...(Array.isArray(p.bag) ? p.bag : []), ...FINISHES.filter((f) => f.price > 0 && p.ownedItems?.includes(f.id)).map((f) => f.id)])].filter((id) => shopItem(id));
  const day = p.day && /^\d{4}-\d{2}-\d{2}$/.test(p.day.d) ? { ...freshDay(p.day.d), ...p.day } : undefined;
  return { bag, avatar: ownedAvatar(p.avatar ? cleanAvatar(p.avatar) : { ...NEW_AVATAR, gun: Math.max(0, FINISHES.findIndex((f) => f.id === p.loadout?.weaponSkinId)) }, bag), ...(day ? { day } : {}) };
}

function cleanCareer(v: unknown): Career {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const c = freshCareer(/^\d{4}-\d{2}$/.test(String(o.sn)) ? String(o.sn) : seasonOf(Date.now()));
  for (const k of ['rp', 'hi', 'sm', 'sw', 'n', 'w', 't', 'k', 'h', 'd', 's', 'bk'] as const) c[k] = Math.max(0, Math.floor(Number(o[k]) || 0));
  return c;
}

function writeProfilesToDisk() {
  if (profilesLoadFailed) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const obj: Record<string, PlayerProfile> = {};
    for (const [id, prof] of profiles.entries()) {
      obj[id] = prof;
    }
    // write beside it and swap, so a restart in the middle can never leave half a file
    const tmp = `${PROFILES_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, PROFILES_FILE);
  } catch {
    // Ignore write failures in read-only sandboxes
  }
}

function flushProfiles() {
  if (!saveProfilesTimer) return;
  clearTimeout(saveProfilesTimer);
  saveProfilesTimer = null;
  writeProfilesToDisk();
}

function scheduleSaveProfiles() {
  if (profilesLoadFailed || saveProfilesTimer) return;
  saveProfilesTimer = setTimeout(() => {
    saveProfilesTimer = null;
    writeProfilesToDisk();
  }, 200);
}

function generateAccountId(): string {
  return generateSecureAccountId((id) => profiles.has(id));
}

function createGuestProfile(requestedName?: string): PlayerProfile {
  const accountId = generateAccountId();
  const cleanName = sanitizeText(requestedName, 18) || `ผู้เล่น-${accountId.slice(-4)}`;
  const profile: PlayerProfile = {
    accountId,
    name: cleanName,
    exp: 0,
    sp: STARTER_COINS,
    totalKills: 0,
    totalHeadshots: 0,
    totalDeaths: 0,
    matchesPlayed: 0,
    wins: 0,
    clearedStages: [],
    ownedItems: [],
    createdAt: Date.now(),
    avatar: { ...NEW_AVATAR },
    bag: [],
  };
  profiles.set(accountId, profile);
  scheduleSaveProfiles();
  return profile;
}

loadProfilesFromDisk();
const accounts = createAccounts({
  file: path.join(DATA_DIR, 'accounts.json'),
  profiles,
  create: (name) => createGuestProfile(name),
  save: scheduleSaveProfiles,
  allow: (k, m, w) => rateLimiter.allow(k, m, w),
  clean: sanitizeText,
  onEvent: (type, accountId, name, detail) => audit.log(type, accountId, name, detail),
});

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  // behind nginx or Passenger on the same machine: use the visitor's address, not the proxy's
  app.set('trust proxy', 'loopback');
  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      const forwardedHost = Array.isArray(req.headers['x-forwarded-host'])
        ? req.headers['x-forwarded-host'][0]
        : req.headers['x-forwarded-host'];
      const reqHost = forwardedHost || req.headers.host;
      if (isAllowedOrigin(origin, reqHost)) {
        callback(null, true);
      } else {
        callback('Origin not allowed', false);
      }
    },
    pingInterval: 10000,
    pingTimeout: 20000,
  });

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const forwardedHost = Array.isArray(req.headers['x-forwarded-host'])
      ? req.headers['x-forwarded-host'][0]
      : req.headers['x-forwarded-host'];
    const reqHost = forwardedHost || req.headers.host;
    if (origin && isAllowedOrigin(origin, reqHost)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-session-token, x-admin-key');
      if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
      }
    }
    next();
  });

  app.use(express.json({ limit: '32kb' }));
  accounts.sockets(io);
  io.on('connection', (s) => {
    const fwd = s.handshake.headers['x-forwarded-for'];
    const ip = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(',')[0]?.trim() || s.handshake.address || '';
    const connectedAt = Date.now();
    socketMeta.set(s.id, { connectedAt, ip });
    const acc0 = String(s.data?.acc || '');
    if (acc0) audit.log('sock:connect', acc0, profiles.get(acc0)?.name ?? acc0, { ip });
    s.on('disconnect', () => {
      socketMeta.delete(s.id);
      const acc = String(s.data?.acc || '');
      if (acc) {
        audit.log('sock:disconnect', acc, profiles.get(acc)?.name ?? acc, {
          durationSec: Math.round((Date.now() - connectedAt) / 1000),
        });
      }
    });
  });
  accounts.routes(app);

  // Periodic cleanup of expired sliding-window rate-limit buckets
  setInterval(() => rateLimiter.prune(), 60_000);

  /** Apply open-world match results to a stored profile. */
  function rewardIsland(
    accountId: string,
    r: { place: number; total: number; kills: number; headshots: number; win: boolean; damage?: number; seconds?: number; online?: boolean; ranked?: boolean; game?: 'br' | 'tdm' | 'zom' },
    scale = 1
  ) {
    const profile = profiles.get(accountId);
    if (!profile) return null;
    const z = r.game === 'zom' ? zomStats(r.place, r.kills, r.headshots, r.win) : null;
    const w = z ?? (r.game === 'tdm' ? tdmStats(r.kills, r.headshots, r.win, r.seconds ?? 0) : brStats(r.place, r.total, r.kills, r.headshots, r.win));
    const exp = Math.round(w.exp * scale);
    const sp = Math.round(w.sp * scale);
    const from = levelOf(profile.exp).level;
    profile.exp += exp;
    profile.sp += sp;
    const level = levelOf(profile.exp).level;
    let prize = 0;
    for (let l = from + 1; l <= level; l++) prize += levelPrize(l);
    profile.sp += prize;
    const today = dayOf(Date.now());
    const day: Day = (profile.day = profile.day?.d === today ? profile.day : freshDay(today));
    day.m += 1;
    // the infected fall by the dozen: five of them count as one enemy for the jobs of the day
    day.k += z ? Math.floor(r.kills / 5) : r.kills;
    day.h += z ? Math.floor(r.headshots / 5) : r.headshots;
    day.s += Math.round(r.seconds ?? 0);
    day.w += r.win ? 1 : 0;
    // tokens from the town: all of them online, a daily share against bots at home, where the browser keeps the score
    let tok = z ? Math.round(z.tok * scale) : 0;
    if (tok && !r.online) {
      tok = Math.max(0, Math.min(tok, TOK_SOLO - (day.tk ?? 0)));
      day.tk = (day.tk ?? 0) + tok;
    }
    profile.tok = (profile.tok ?? 0) + tok;
    profile.totalKills += r.kills;
    profile.totalHeadshots += r.headshots;
    profile.totalDeaths += r.win ? 0 : 1;
    profile.matchesPlayed += 1;
    if (r.win) profile.wins += 1;
    // the career only counts matches this server ran itself
    let rp = 0;
    if (r.online && (r.game ?? 'br') === 'br') {
      const c = (profile.island = rollSeason(profile.island ?? freshCareer(seasonOf(Date.now())), seasonOf(Date.now())));
      if (r.ranked) {
        rp = rankChange(c.rp, r);
        c.rp += rp;
        c.hi = Math.max(c.hi, c.rp);
        c.sm += 1;
        c.sw += r.win ? 1 : 0;
      }
      c.n += 1;
      c.w += r.win ? 1 : 0;
      c.t += r.place <= Math.ceil(r.total * 0.2) ? 1 : 0;
      c.k += r.kills;
      c.h += r.headshots;
      c.d += Math.round(r.damage ?? 0);
      c.s += Math.round(r.seconds ?? 0);
      c.bk = Math.max(c.bk, r.kills);
    }
    scheduleSaveProfiles();
    audit.log('match:end', accountId, profile.name, {
      game: r.game ?? 'br',
      online: !!r.online,
      ranked: !!r.ranked,
      place: r.place,
      total: r.total,
      kills: r.kills,
      headshots: r.headshots,
      damage: Math.round(r.damage ?? 0),
      seconds: Math.round(r.seconds ?? 0),
      win: !!r.win,
      exp,
      sp,
      rp,
    });
    return { exp, sp, ...(z ? { tok } : {}), level, up: level - from, prize, profile, rp, ranked: !!r.ranked, after: profile.island?.rp ?? 0 };
  }

  // who may hear whom is decided in one place, for typing, voice and friend requests
  const chat = createChat(io, {
    file: path.join(DATA_DIR, 'chat.json'),
    allow: (k, m, w) => rateLimiter.allow(k, m, w),
    circle: (ch, s) => (ch === 'room' ? island.circle(s.id) : island.team(s.id)),
    nameOf: (id) => profiles.get(id)?.name ?? '',
    isFriend: (a, b) => friends.isFriend(a, b),
    unlink: (a, b) => friends.unlink(a, b),
    onEvent: (type, accountId, name, detail) => audit.log(type, accountId, name, detail),
  });

  const island = attachBattleRoyale(io, {
    hush: (from, to) => chat.hush(from, to),
    identify: (id) => {
      const accountId = sanitizeText(id, 24).toUpperCase();
      const profile = accountId ? profiles.get(accountId) : undefined;
      return profile ? { accountId: profile.accountId, name: profile.name, look: packLook(cleanAvatar(profile.avatar)) } : null;
    },
    reward: (accountId, r) => rewardIsland(accountId, r, r.scale ?? 1),
    allow: (key, max, win) => rateLimiter.allow(key, max, win),
    onEvent: (type, accountId, name, detail) => audit.log(type, accountId, name, detail),
  });

  attachAdmin(app, {
    io,
    profiles,
    startedAt: serverStartedAt,
    linkOf: (id) => accounts.link(id),
    allow: (k, m, w) => rateLimiter.allow(k, m, w),
    stats: () => island.stats(),
    inspect: () => island.inspect(),
    audit,
    socketMeta,
  });

  const friends = createFriends({
    file: path.join(DATA_DIR, 'friends.json'),
    io,
    profiles,
    check: (t) => accounts.check(t),
    tokenOf: (req) => accounts.tokenOf(req),
    allow: (k, m, w) => rateLimiter.allow(k, m, w),
    inspect: () => island.inspect(),
    apart: (a, b) => chat.apart(a, b),
    talk: (id) => chat.handle(id),
    onEvent: (type, accountId, name, detail) => audit.log(type, accountId, name, detail),
  });
  friends.routes(app);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: island.stats().rooms, island: island.stats(), pid: process.pid });
  });

  // Season table: names and figures only, account ids stay private
  let top: { at: number; rows: TopRow[] } = { at: 0, rows: [] };
  app.get('/api/br/top', (req, res) => {
    if (!rateLimiter.allow(`http:top:${req.ip || 'unknown'}`, 30, 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    if (Date.now() - top.at > 15_000) {
      const sn = seasonOf(Date.now());
      const rows: TopRow[] = [];
      for (const p of profiles.values()) if (p.island?.sn === sn && p.island.sm > 0) rows.push({ name: p.name, rp: p.island.rp, n: p.island.sm, w: p.island.sw });
      rows.sort((a, b) => b.rp - a.rp);
      top = { at: Date.now(), rows: rows.slice(0, 20) };
    }
    res.json({ ok: true, season: seasonOf(Date.now()), rows: top.rows });
  });

  // Invite links show who is waiting before the friend types anything
  app.get('/api/party/:code', (req, res) => {
    if (!rateLimiter.allow(`http:party:${req.ip || 'unknown'}`, 40, 60_000)) {
      res.status(429).json({ ok: false, error: 'เปิดลิงก์ถี่เกินไป กรุณารอสักครู่' });
      return;
    }
    res.json({ ok: true, party: island.peek(req.params.code) });
  });

  // Bot matches run in the browser, so their results are capped and rate limited here.
  app.post('/api/br/solo-result', (req, res) => {
    const accountId = accounts.check(accounts.tokenOf(req));
    if (!accountId) {
      res.status(401).json({ ok: false, error: 'เซสชันหมดอายุ กรุณารีเฟรชหน้า' });
      return;
    }
    const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
    const seconds = n(req.body?.seconds, 1800);
    if (seconds < 45 || !rateLimiter.allow(`br:solo:${accountId}`, 1, 75_000)) {
      res.json({ ok: true, exp: 0, sp: 0, profile: profiles.get(accountId) });
      return;
    }
    const zom = req.body?.game === 'zom';
    if (zom) {
      // no stage is done in less than half a minute, and nobody shoots faster than two a second for long
      const stages = Math.min(n(req.body?.place, STAGES.length), Math.floor(seconds / 30));
      const down = Math.min(n(req.body?.kills, 400), Math.ceil(seconds * 0.8));
      const w = rewardIsland(accountId, { place: stages, total: STAGES.length, kills: down, headshots: Math.min(down, n(req.body?.headshots, 250)), win: stages === STAGES.length && seconds > 240, seconds, game: 'zom' }, req.body?.level === 'hard' ? 1 : req.body?.level === 'normal' ? 0.8 : 0.55);
      res.json({ ok: true, ...w });
      return;
    }
    const tdm = req.body?.game === 'tdm';
    const kills = Math.min(n(req.body?.kills, tdm ? 40 : 25), Math.ceil(seconds / 12));
    const place = Math.max(1, n(req.body?.place, 50));
    const win = place === 1 && seconds > (tdm ? 90 : 240);
    const scale = req.body?.level === 'hard' ? 0.9 : req.body?.level === 'normal' ? 0.7 : 0.5;
    const w = rewardIsland(accountId, { place, total: 50, kills, headshots: Math.min(kills, n(req.body?.headshots, 25)), win, seconds, game: tdm ? 'tdm' : 'br' }, scale);
    res.json({ ok: true, ...w });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use('/assets', packed(path.join(distDir, 'assets'), 30 * 86400));
    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '30d', immutable: true }));
    const esc = (t: string) => t.replace(/[&<>"'$]/g, (c) => `&#${c.charCodeAt(0)};`);
    // Chat apps want the whole address of the preview picture. It is the address the visitor came to, or PUBLIC_URL,
    // so a second copy of the game never names the first one.
    const here = (req: express.Request) =>
      esc((process.env.PUBLIC_URL || `${req.headers['x-forwarded-proto'] === 'https' || req.secure ? 'https' : 'http'}://${String(req.headers.host || '')}`).replace(/\/+$/, ''));
    /** The page names the hashed scripts, so it has to be asked for every time: a kept copy would start the previous version. */
    const page = (req: express.Request, res: express.Response, next: express.NextFunction, card?: { title: string; text: string }) =>
      fs.readFile(path.join(distDir, 'index.html'), 'utf8', (err, html) => {
        if (err) return next(err);
        html = html.replace(/(<meta property="og:image" content=")\//, `$1${here(req)}/`);
        if (card) html = html.replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(card.title)}`).replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(card.text)}`);
        res.type('html').set('Cache-Control', card ? 'no-store' : 'no-cache').send(html);
      });
    app.get(['/', '/index.html'], (req, res, next) => {
      const code = String(req.query.p ?? '').toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) return page(req, res, next);
      const host = island.peek(code)?.host;
      page(req, res, next, { title: host ? `${host} ชวนคุณเข้าทีม` : 'เพื่อนชวนคุณเข้าทีม', text: 'แตะเพื่อเล่นด้วยกันบนเกาะ ไม่ต้องติดตั้ง เล่นบนเบราว์เซอร์ได้เลย' });
    });
    app.use(express.static(distDir, { index: false, setHeaders: (res, file) => void (file.endsWith('.html') && res.set('Cache-Control', 'no-cache')) }));
    app.get('*', (req, res, next) => page(req, res, next));
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Silent Isle: Survivors (SIS) running on http://0.0.0.0:${PORT}`);
  });

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    flushProfiles();
    accounts.flush();
    friends.flush();
    chat.flush();
    audit.flush();
    io.close();
    httpServer.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer();
