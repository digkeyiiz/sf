import type { Express, Request, Response, NextFunction } from 'express';
import type { Server } from 'socket.io';
import type { PlayerProfile } from '../shared/types.ts';
import { levelOf } from '../br/shared/avatar.ts';
import { verifyTokenMatch } from './security.ts';
import type { ActivityEntry } from './audit.ts';

export interface AdminDeps {
  io: Server;
  profiles: Map<string, PlayerProfile>;
  startedAt: number;
  linkOf(accountId: string): { user: string; google: boolean };
  allow(key: string, max: number, windowMs: number): boolean;
  stats(): { rooms: number; players: number; queue: number; tick: number; size: number; parties?: number };
  inspect(): {
    rooms: Array<{
      id: string;
      game: string;
      view: string;
      priv: boolean;
      phase: string;
      elapsed: number;
      alive: number;
      total: number;
      humans: Array<{
        socketId: string;
        accountId: string;
        name: string;
        team: number;
        kills: number;
        headshots: number;
        alive: boolean;
        rtt: number;
        party: string;
      }>;
    }>;
    bySocket: Map<string, { roomId: string; game: string; phase: string; kills: number; alive: boolean; rtt: number }>;
  };
  audit: {
    query(opts?: { accountId?: string; type?: string; q?: string; limit?: number }): ActivityEntry[];
    lastSeenOf(accountId: string): number;
    totalInMemory(): number;
  };
  socketMeta: Map<string, { connectedAt: number; ip: string }>;
}

const adminKeyOf = () => {
  const envKey = process.env.ADMIN_KEY?.trim() || '';
  if (envKey) return envKey;
  return process.env.NODE_ENV !== 'production' ? 'dev' : '';
};

export function attachAdmin(app: Express, d: AdminDeps) {
  function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const expected = adminKeyOf();
    if (!expected) {
      res.status(503).json({
        ok: false,
        error: 'ยังไม่ได้ตั้งค่า ADMIN_KEY ใน Environment Variables ของเซิร์ฟเวอร์ (Plesk)',
      });
      return;
    }
    const ip = req.ip || 'unknown';
    const provided = String(req.headers['x-admin-key'] || req.query.key || '').trim();
    if (!provided || !verifyTokenMatch(provided, expected)) {
      if (!d.allow(`admin:fail:${ip}`, 12, 300_000)) {
        res.status(429).json({ ok: false, error: 'ใส่รหัสผ่านผิดหลายครั้ง กรุณารอ 5 นาที' });
        return;
      }
      res.status(401).json({ ok: false, error: 'รหัสแอดมินไม่ถูกต้อง' });
      return;
    }
    next();
  }

  function buildOnlineList() {
    const snap = d.inspect();
    const list: Array<{
      socketId: string;
      accountId: string;
      name: string;
      level: number;
      state: 'match' | 'lobby';
      roomId: string;
      game: string;
      phase: string;
      kills: number;
      alive: boolean;
      rtt: number;
      connectedAt: number;
      ip: string;
    }> = [];
    for (const [sid, sock] of d.io.sockets.sockets) {
      const acc = String(sock.data?.acc || '');
      const prof = acc ? d.profiles.get(acc) : undefined;
      const seat = snap.bySocket.get(sid);
      const meta = d.socketMeta.get(sid);
      list.push({
        socketId: sid,
        accountId: acc,
        name: prof?.name || (acc ? acc : 'ผู้เยี่ยมชม'),
        level: prof ? levelOf(prof.exp).level : 0,
        state: seat ? 'match' : 'lobby',
        roomId: seat?.roomId || '',
        game: seat?.game || '',
        phase: seat?.phase || '',
        kills: seat?.kills ?? 0,
        alive: seat?.alive ?? true,
        rtt: seat?.rtt ?? 0,
        connectedAt: meta?.connectedAt ?? Date.now(),
        ip: meta?.ip || '',
      });
    }
    list.sort((a, b) => Number(b.state === 'match') - Number(a.state === 'match') || b.connectedAt - a.connectedAt);
    return { list, rooms: snap.rooms };
  }

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const { list, rooms } = buildOnlineList();
    const mem = process.memoryUsage();
    res.json({
      ok: true,
      now: Date.now(),
      server: {
        pid: process.pid,
        uptimeSec: Math.round((Date.now() - d.startedAt) / 1000),
        rssMb: Math.round(mem.rss / 1048576),
        heapMb: Math.round(mem.heapUsed / 1048576),
        totalUsers: d.profiles.size,
        totalLogs: d.audit.totalInMemory(),
        ...d.stats(),
      },
      online: list,
      rooms,
    });
  });

  app.get('/api/admin/users', requireAdmin, (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const sort = String(req.query.sort || 'recent');
    const limit = Math.max(1, Math.min(300, Number(req.query.limit) || 120));
    const { list } = buildOnlineList();
    const onlineSet = new Set(list.map((x) => x.accountId).filter(Boolean));
    const rows = [];
    for (const p of d.profiles.values()) {
      const link = d.linkOf(p.accountId);
      const lastSeen = Math.max(d.audit.lastSeenOf(p.accountId), p.createdAt || 0);
      if (q) {
        const hay = `${p.accountId} ${p.name} ${link.user}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      rows.push({
        accountId: p.accountId,
        name: p.name,
        online: onlineSet.has(p.accountId),
        level: levelOf(p.exp).level,
        exp: p.exp,
        sp: p.sp,
        tok: p.tok ?? 0,
        gems: p.gems ?? 0,
        matches: p.matchesPlayed,
        wins: p.wins,
        kills: p.totalKills,
        headshots: p.totalHeadshots,
        rp: p.island?.rp ?? 0,
        items: p.bag?.length ?? 0,
        linked: link.google ? 'Google' : link.user ? `User (${link.user})` : 'Guest',
        createdAt: p.createdAt,
        lastSeen,
      });
    }
    rows.sort((a, b) => {
      if (sort === 'online') return Number(b.online) - Number(a.online) || b.lastSeen - a.lastSeen;
      if (sort === 'matches') return b.matches - a.matches || b.kills - a.kills;
      if (sort === 'kills') return b.kills - a.kills || b.wins - a.wins;
      if (sort === 'rp') return b.rp - a.rp || b.level - a.level;
      if (sort === 'level') return b.exp - a.exp;
      return b.lastSeen - a.lastSeen;
    });
    res.json({ ok: true, total: rows.length, users: rows.slice(0, limit) });
  });

  app.get('/api/admin/users/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').trim().toUpperCase();
    const p = d.profiles.get(id);
    if (!p) {
      res.status(404).json({ ok: false, error: 'ไม่พบผู้เล่นรหัสนี้' });
      return;
    }
    const { list } = buildOnlineList();
    const active = list.filter((x) => x.accountId === id);
    const link = d.linkOf(id);
    res.json({
      ok: true,
      user: {
        accountId: p.accountId,
        name: p.name,
        level: levelOf(p.exp).level,
        exp: p.exp,
        sp: p.sp,
        tok: p.tok ?? 0,
        gems: p.gems ?? 0,
        matchesPlayed: p.matchesPlayed,
        wins: p.wins,
        totalKills: p.totalKills,
        totalHeadshots: p.totalHeadshots,
        totalDeaths: p.totalDeaths,
        island: p.island ?? null,
        day: p.day ?? null,
        bag: p.bag ?? [],
        createdAt: p.createdAt,
        lastSeen: Math.max(d.audit.lastSeenOf(id), p.createdAt || 0),
        linked: link,
        online: active,
      },
      logs: d.audit.query({ accountId: id, limit: 200 }),
    });
  });

  app.get('/api/admin/logs', requireAdmin, (req, res) => {
    const accountId = String(req.query.accountId || '').trim();
    const type = String(req.query.type || '').trim();
    const q = String(req.query.q || '').trim();
    const limit = Math.max(1, Math.min(500, Number(req.query.limit) || 150));
    res.json({ ok: true, logs: d.audit.query({ accountId, type, q, limit }) });
  });

  app.get(['/admin', '/admin/'], (_req, res) => {
    res.type('html').set('Cache-Control', 'no-store').send(ADMIN_HTML);
  });
}

const ADMIN_HTML = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>SIS Admin — คนออนไลน์ & บันทึกการเล่น</title>
<style>
  :root{--bg:#081317;--panel:#0f2027;--panel2:#142a33;--line:rgba(240,224,185,.14);--gold:#e8c474;--text:#f3efe4;--muted:#9ab0b8;--ok:#3ad28a;--warn:#f5b74c;--bad:#ef6461;--blue:#56b4f5}
  *{box-sizing:border-box}
  body{margin:0;background:radial-gradient(circle at 20% 0%,#122b34 0%,#081317 55%);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Tahoma,sans-serif;min-height:100vh}
  header{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:14px 20px;background:rgba(8,19,23,.88);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
  h1{margin:0;font-size:18px;color:var(--gold);letter-spacing:.3px}
  .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .wrap{max-width:1280px;margin:0 auto;padding:18px 20px 48px}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;margin-bottom:18px}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
  .card small{display:block;color:var(--muted);font-size:12px;margin-bottom:4px}
  .card b{font-size:24px;font-weight:700;color:var(--text)}
  .card b.ok{color:var(--ok)} .card b.gold{color:var(--gold)}
  .tabs{display:flex;gap:6px;margin-bottom:16px;border-bottom:1px solid var(--line);padding-bottom:10px}
  button,input,select{font:inherit;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:7px 12px}
  button{cursor:pointer;transition:.15s}
  button:hover{border-color:var(--gold)}
  button.act{background:var(--gold);color:#0b171b;font-weight:700;border-color:var(--gold)}
  button.ghost{background:transparent}
  .panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px;overflow-x:auto;margin-bottom:16px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th,td{text-align:left;padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.06);white-space:nowrap}
  th{color:var(--muted);font-weight:600;font-size:12px}
  tr.click{cursor:pointer}
  tr.click:hover td{background:rgba(232,196,116,.07)}
  .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--muted);margin-right:6px}
  .dot.on{background:var(--ok);box-shadow:0 0 8px var(--ok)}
  .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,.08)}
  .tag.match{background:rgba(58,210,138,.18);color:var(--ok)}
  .tag.auth{background:rgba(86,180,245,.18);color:var(--blue)}
  .tag.shop{background:rgba(232,196,116,.2);color:var(--gold)}
  .tag.sock{background:rgba(255,255,255,.1);color:var(--muted)}
  .tag.me{background:rgba(245,183,76,.18);color:var(--warn)}
  .rooms{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-top:12px}
  .room{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:12px}
  .muted{color:var(--muted)}
  .login{max-width:380px;margin:14vh auto;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:24px}
  .login input{width:100%;margin:10px 0 12px;padding:10px 12px}
  .login button{width:100%;padding:10px}
  .err{color:var(--bad);font-size:13px;margin-top:8px}
  .modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.68);display:flex;align-items:center;justify-content:center;padding:16px;z-index:50}
  .modal{background:var(--panel);border:1px solid var(--line);border-radius:14px;max-width:900px;width:100%;max-height:88vh;overflow:auto;padding:20px}
  .hide{display:none!important}
  .log-msg{white-space:normal;min-width:260px}
</style>
</head>
<body>
<div id="authBox" class="login">
  <h1 style="margin-bottom:6px">SIS Admin Monitor</h1>
  <div class="muted">ใส่รหัส <code>ADMIN_KEY</code> เพื่อดูคนออนไลน์และประวัติการเล่น</div>
  <form id="loginForm">
    <input id="keyIn" type="password" placeholder="ADMIN_KEY" autocomplete="current-password" required />
    <button type="submit" class="act">เข้าสู่ระบบ</button>
    <div id="authErr" class="err"></div>
  </form>
</div>

<div id="app" class="hide">
  <header>
    <div>
      <h1>Silent Isle: Survivors — Admin Monitor</h1>
      <span id="srvMeta" class="muted" style="font-size:12px"></span>
    </div>
    <div class="row">
      <label class="row muted" style="font-size:12px"><input id="autoCb" type="checkbox" checked /> อัปเดตสดทุก 5 วิ</label>
      <button id="refreshBtn">รีเฟรช</button>
      <button id="logoutBtn" class="ghost">ออก</button>
    </div>
  </header>
  <div class="wrap">
    <div class="cards" id="cards"></div>
    <div class="tabs">
      <button data-tab="live" class="act">ออนไลน์ตอนนี้</button>
      <button data-tab="users">ผู้เล่นทั้งหมด & ประวัติรายคน</button>
      <button data-tab="logs">บันทึกกิจกรรมทั้งหมด</button>
    </div>

    <section id="tab-live">
      <div class="panel">
        <div class="row" style="justify-content:space-between;margin-bottom:8px">
          <b>ผู้เล่นที่ออนไลน์ตอนนี้ (<span id="liveCount">0</span>)</b>
          <span class="muted" style="font-size:12px">คลิกที่ชื่อผู้เล่นเพื่อดูประวัติการเล่นและ Log รายคน</span>
        </div>
        <table>
          <thead><tr><th>ผู้เล่น</th><th>รหัส</th><th>เลเวล</th><th>สถานะ</th><th>ห้อง / โหมด</th><th>กำจัด</th><th>ปิง</th><th>ออนไลน์มา</th></tr></thead>
          <tbody id="liveBody"></tbody>
        </table>
      </div>
      <div class="panel">
        <b>ห้องแมตช์ที่กำลังเปิดอยู่ (<span id="roomCount">0</span>)</b>
        <div class="rooms" id="roomsBox"></div>
      </div>
    </section>

    <section id="tab-users" class="hide">
      <div class="panel">
        <div class="row" style="margin-bottom:12px">
          <input id="userSearch" placeholder="ค้นหาชื่อ / รหัส WL-... / username" style="min-width:260px" />
          <select id="userSort">
            <option value="online">เรียงตาม: ออนไลน์ก่อน</option>
            <option value="recent">เรียงตาม: ใช้งานล่าสุด</option>
            <option value="matches">เรียงตาม: จำนวนแมตช์</option>
            <option value="kills">เรียงตาม: กำจัดมากสุด</option>
            <option value="rp">เรียงตาม: แต้มแรงก์ (RP)</option>
            <option value="level">เรียงตาม: เลเวลสูงสุด</option>
          </select>
          <span id="userTotal" class="muted"></span>
        </div>
        <table>
          <thead><tr><th>ชื่อ</th><th>รหัส</th><th>ผูกบัญชี</th><th>เลเวล</th><th>แมตช์ / ชนะ</th><th>กำจัด (หัว)</th><th>RP</th><th>เหรียญ / เพชร</th><th>ล่าสุด</th></tr></thead>
          <tbody id="usersBody"></tbody>
        </table>
      </div>
    </section>

    <section id="tab-logs" class="hide">
      <div class="panel">
        <div class="row" style="margin-bottom:12px">
          <select id="logType">
            <option value="">ทุกประเภท</option>
            <option value="match">การเล่นแมตช์</option>
            <option value="auth">เข้าสู่ระบบ / สมัคร</option>
            <option value="sock">เชื่อมต่อ / ออกจากเกม</option>
            <option value="shop">ซื้อของในร้าน</option>
            <option value="me">เปลี่ยนชื่อ / รับภารกิจ</option>
          </select>
          <input id="logSearch" placeholder="ค้นหาชื่อ, รหัส WL-, ห้อง, ไอเทม..." style="min-width:260px" />
          <button id="logGo">ค้นหา</button>
        </div>
        <table>
          <thead><tr><th>เวลา</th><th>ประเภท</th><th>ผู้เล่น</th><th>รายละเอียด</th></tr></thead>
          <tbody id="logsBody"></tbody>
        </table>
      </div>
    </section>
  </div>
</div>

<div id="modalBg" class="modal-bg hide">
  <div class="modal">
    <div class="row" style="justify-content:space-between;margin-bottom:12px">
      <h2 id="mTitle" style="margin:0;font-size:18px;color:var(--gold)"></h2>
      <button id="mClose">ปิด</button>
    </div>
    <div id="mBody"></div>
  </div>
</div>

<script>
const $ = (id) => document.getElementById(id);
let key = sessionStorage.getItem('sis_admin_key') || '';
let tab = 'live';
let timer = null;

const GAME_TH = { br: 'เกาะมรสุม', tdm: 'แดงปะทะน้ำเงิน', zom: 'เมืองมรณะ' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtTime = (ts) => ts ? new Date(ts).toLocaleString('th-TH', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit' }) : '-';
const fmtAgo = (ts) => {
  if (!ts) return '-';
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return s + ' วิ';
  if (s < 3600) return Math.floor(s / 60) + ' นาที';
  if (s < 86400) return Math.floor(s / 3600) + ' ชม.';
  return Math.floor(s / 86400) + ' วัน';
};
const fmtDur = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? h + 'ชม. ' + m + 'น.' : m ? m + 'น. ' + r + 'วิ' : r + 'วิ';
};

async function api(path) {
  const r = await fetch(path, { headers: { 'x-admin-key': key } });
  const d = await r.json().catch(() => ({ ok: false, error: 'HTTP ' + r.status }));
  if (!r.ok || !d.ok) throw new Error(d.error || 'HTTP ' + r.status);
  return d;
}

function logBadge(type) {
  const p = (type || '').split(':')[0];
  return '<span class="tag ' + esc(p) + '">' + esc(type) + '</span>';
}

function describeLog(e) {
  const d = e.detail || {};
  if (e.type === 'match:end') {
    const g = GAME_TH[d.game] || d.game || 'br';
    const mode = d.online ? (d.ranked ? 'ออนไลน์ (แรงก์)' : 'ออนไลน์') : 'ฝึกกับบอท';
    const win = d.win ? ' 🏆 ชนะ' : '';
    const rp = d.rp ? ' • RP ' + (d.rp > 0 ? '+' + d.rp : d.rp) : '';
    return 'จบแมตช์ ' + g + ' [' + mode + '] อันดับ #' + (d.place ?? '-') + win + ' • กำจัด ' + (d.kills ?? 0) + ' (หัว ' + (d.headshots ?? 0) + ') • ' + fmtDur(d.seconds) + ' • +' + (d.exp ?? 0) + ' EXP' + rp;
  }
  if (e.type === 'match:join') return 'เข้าห้อง ' + esc(d.room) + ' • ' + (GAME_TH[d.game] || d.game) + (d.priv ? ' (ห้องเพื่อน)' : ' (ออนไลน์)');
  if (e.type === 'shop:buy') return 'ซื้อไอเทม ' + esc(d.item) + ' (' + esc(d.kind) + ') ราคา ' + (d.price || 0) + ' เหรียญ' + (d.gem ? ' / ' + d.gem + ' เพชร' : '') + (d.tok ? ' / ' + d.tok + ' โทเค็น' : '');
  if (e.type === 'me:rename') return 'เปลี่ยนชื่อ: ' + esc(d.from) + ' → ' + esc(d.to);
  if (e.type === 'me:claim') return 'รับรางวัลภารกิจ #' + ((d.job ?? 0) + 1) + ' (+' + (d.pay ?? 0) + ' เหรียญ)';
  if (e.type === 'sock:disconnect') return 'ตัดการเชื่อมต่อ (ออนไลน์นาน ' + fmtDur(d.durationSec) + ')';
  if (e.type === 'sock:connect') return 'เชื่อมต่อเข้าเกม' + (d.ip ? ' (' + esc(d.ip) + ')' : '');
  if (e.type.startsWith('auth:')) return (d.username ? 'ผู้ใช้: ' + esc(d.username) + ' ' : '') + (d.ip ? '(' + esc(d.ip) + ')' : '');
  return esc(JSON.stringify(d));
}

async function loadOverview() {
  const d = await api('/api/admin/overview');
  const s = d.server;
  $('srvMeta').textContent = 'PID ' + s.pid + ' • เปิดมา ' + fmtDur(s.uptimeSec) + ' • RAM ' + s.rssMb + ' MB • ' + s.tick + ' tick/s • อัปเดต ' + fmtTime(d.now);
  $('cards').innerHTML = [
    ['ออนไลน์ตอนนี้ (Sockets)', d.online.length, 'ok'],
    ['กำลังเล่นในแมตช์', s.players, 'gold'],
    ['ห้องที่เปิดอยู่', s.rooms, ''],
    ['รอในคิว / ห้องเพื่อน', (s.queue || 0) + ' / ' + (s.parties || 0), ''],
    ['ผู้เล่นทั้งหมดในระบบ', s.totalUsers, ''],
    ['Log ในหน่วยความจำ', s.totalLogs, '']
  ].map(([t, v, c]) => '<div class="card"><small>' + t + '</small><b class="' + c + '">' + v + '</b></div>').join('');

  $('liveCount').textContent = d.online.length;
  $('liveBody').innerHTML = d.online.length ? d.online.map((u) => {
    const cls = u.accountId ? 'click' : '';
    const st = u.state === 'match' ? '<span class="tag match">กำลังเล่น</span>' : '<span class="tag sock">ล็อบบี้</span>';
    const rm = u.roomId ? esc(u.roomId) + ' • ' + (GAME_TH[u.game] || u.game) + ' (' + esc(u.phase) + ')' : '-';
    return '<tr class="' + cls + '" data-acc="' + esc(u.accountId) + '"><td><span class="dot on"></span><b>' + esc(u.name) + '</b></td><td class="muted">' + esc(u.accountId || '-') + '</td><td>' + (u.level || '-') + '</td><td>' + st + '</td><td>' + rm + '</td><td>' + (u.state === 'match' ? u.kills : '-') + '</td><td>' + (u.rtt ? u.rtt + ' ms' : '-') + '</td><td class="muted">' + fmtAgo(u.connectedAt) + '</td></tr>';
  }).join('') : '<tr><td colspan="8" class="muted">ยังไม่มีผู้เล่นออนไลน์ในขณะนี้</td></tr>';

  $('roomCount').textContent = d.rooms.length;
  $('roomsBox').innerHTML = d.rooms.length ? d.rooms.map((r) => {
    const hs = r.humans.map((h) => '<div class="row" style="justify-content:space-between;padding:4px 0;border-top:1px solid rgba(255,255,255,.05)"><span>' + (h.alive ? '🟢' : '💀') + ' <a href="#" data-acc="' + esc(h.accountId) + '" style="color:var(--text);text-decoration:none"><b>' + esc(h.name) + '</b></a></span><span class="muted">ฆ่า ' + h.kills + ' • ' + h.rtt + 'ms</span></div>').join('');
    return '<div class="room"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b>ห้อง ' + esc(r.id) + ' — ' + (GAME_TH[r.game] || r.game) + '</b><span class="tag match">' + esc(r.phase) + '</span></div><div class="muted" style="font-size:12px;margin-bottom:6px">คนจริง ' + r.humans.length + ' • เหลือรอด ' + r.alive + '/' + r.total + ' • เวลา ' + fmtDur(r.elapsed) + (r.priv ? ' • ห้องเพื่อน' : '') + '</div>' + hs + '</div>';
  }).join('') : '<div class="muted" style="margin-top:8px">ไม่มีห้องแมตช์เปิดอยู่</div>';
}

async function loadUsers() {
  const q = encodeURIComponent($('userSearch').value.trim());
  const sort = encodeURIComponent($('userSort').value);
  const d = await api('/api/admin/users?q=' + q + '&sort=' + sort + '&limit=150');
  $('userTotal').textContent = 'พบ ' + d.total + ' คน';
  $('usersBody').innerHTML = d.users.length ? d.users.map((u) => '<tr class="click" data-acc="' + esc(u.accountId) + '"><td><span class="dot ' + (u.online ? 'on' : '') + '"></span><b>' + esc(u.name) + '</b></td><td class="muted">' + esc(u.accountId) + '</td><td>' + esc(u.linked) + '</td><td>Lv.' + u.level + '</td><td>' + u.matches + ' / ' + u.wins + '</td><td>' + u.kills + ' (' + u.headshots + ')</td><td>' + u.rp + '</td><td>' + u.sp + ' / ' + u.gems + '</td><td class="muted">' + fmtAgo(u.lastSeen) + '</td></tr>').join('') : '<tr><td colspan="9" class="muted">ไม่พบข้อมูลผู้เล่น</td></tr>';
}

async function loadLogs() {
  const t = encodeURIComponent($('logType').value);
  const q = encodeURIComponent($('logSearch').value.trim());
  const d = await api('/api/admin/logs?type=' + t + '&q=' + q + '&limit=200');
  $('logsBody').innerHTML = d.logs.length ? d.logs.map((e) => '<tr class="' + (e.accountId ? 'click' : '') + '" data-acc="' + esc(e.accountId) + '"><td class="muted">' + fmtTime(e.ts) + '</td><td>' + logBadge(e.type) + '</td><td><b>' + esc(e.name || '-') + '</b> <span class="muted">' + esc(e.accountId) + '</span></td><td class="log-msg">' + describeLog(e) + '</td></tr>').join('') : '<tr><td colspan="4" class="muted">ยังไม่มีบันทึกกิจกรรม</td></tr>';
}

async function openUser(acc) {
  if (!acc) return;
  $('mTitle').textContent = 'กำลังโหลด ' + acc + '...';
  $('mBody').innerHTML = '';
  $('modalBg').classList.remove('hide');
  try {
    const d = await api('/api/admin/users/' + encodeURIComponent(acc));
    const u = d.user;
    const kd = u.totalDeaths ? (u.totalKills / u.totalDeaths).toFixed(2) : u.totalKills;
    const hs = u.totalKills ? Math.round((u.totalHeadshots / u.totalKills) * 100) : 0;
    $('mTitle').textContent = u.name + ' (' + u.accountId + ')';
    const logsHtml = d.logs.length ? '<table><thead><tr><th>เวลา</th><th>ประเภท</th><th>รายละเอียด</th></tr></thead><tbody>' + d.logs.map((e) => '<tr><td class="muted">' + fmtTime(e.ts) + '</td><td>' + logBadge(e.type) + '</td><td class="log-msg">' + describeLog(e) + '</td></tr>').join('') + '</tbody></table>' : '<div class="muted">ยังไม่มี Log กิจกรรมของบัญชีนี้ (จะเริ่มบันทึกตั้งแต่รอบนี้เป็นต้นไป)</div>';
    $('mBody').innerHTML =
      '<div class="cards" style="margin-bottom:14px">' +
      '<div class="card"><small>สถานะ</small><b class="' + (u.online.length ? 'ok' : '') + '">' + (u.online.length ? 'ออนไลน์' : 'ออฟไลน์') + '</b></div>' +
      '<div class="card"><small>เลเวล / RP</small><b class="gold">Lv.' + u.level + ' / ' + (u.island?.rp ?? 0) + '</b></div>' +
      '<div class="card"><small>แมตช์ / ชนะ</small><b>' + u.matchesPlayed + ' / ' + u.wins + '</b></div>' +
      '<div class="card"><small>กำจัด / K-D / หัว</small><b>' + u.totalKills + ' (' + kd + ' / ' + hs + '%)</b></div>' +
      '<div class="card"><small>เหรียญ / โทเค็น / เพชร</small><b>' + u.sp + ' / ' + u.tok + ' / ' + u.gems + '</b></div>' +
      '<div class="card"><small>สร้างบัญชี / ล่าสุด</small><b style="font-size:14px">' + fmtTime(u.createdAt) + '<br><span class="muted">ล่าสุด ' + fmtAgo(u.lastSeen) + '</span></b></div>' +
      '</div><h3 style="margin:6px 0 10px;font-size:15px">ประวัติการเล่น & กิจกรรมล่าสุด (' + d.logs.length + ')</h3>' + logsHtml;
  } catch (e) {
    $('mBody').innerHTML = '<div class="err">' + esc(e.message) + '</div>';
  }
}

async function refreshCurrent() {
  try {
    await loadOverview();
    if (tab === 'users') await loadUsers();
    if (tab === 'logs') await loadLogs();
  } catch (e) {
    if (String(e.message).includes('รหัสแอดมิน')) {
      sessionStorage.removeItem('sis_admin_key');
      location.reload();
    }
  }
}

function startApp() {
  $('authBox').classList.add('hide');
  $('app').classList.remove('hide');
  refreshCurrent();
  if (timer) clearInterval(timer);
  timer = setInterval(() => { if ($('autoCb').checked) refreshCurrent(); }, 5000);
}

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('authErr').textContent = '';
  key = $('keyIn').value.trim();
  try {
    await api('/api/admin/overview');
    sessionStorage.setItem('sis_admin_key', key);
    startApp();
  } catch (err) {
    $('authErr').textContent = err.message;
  }
});

document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
  tab = b.dataset.tab;
  document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('act', x === b));
  ['live', 'users', 'logs'].forEach((t) => $('tab-' + t).classList.toggle('hide', t !== tab));
  refreshCurrent();
}));

$('refreshBtn').addEventListener('click', refreshCurrent);
$('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('sis_admin_key'); location.reload(); });
$('userSearch').addEventListener('input', () => { clearTimeout(window._ut); window._ut = setTimeout(loadUsers, 200); });
$('userSort').addEventListener('change', loadUsers);
$('logType').addEventListener('change', loadLogs);
$('logGo').addEventListener('click', loadLogs);
$('logSearch').addEventListener('keydown', (e) => { if (e.key === 'Enter') loadLogs(); });
$('mClose').addEventListener('click', () => $('modalBg').classList.add('hide'));
$('modalBg').addEventListener('click', (e) => { if (e.target === $('modalBg')) $('modalBg').classList.add('hide'); });
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-acc]');
  if (el && el.dataset.acc) { e.preventDefault(); openUser(el.dataset.acc); }
});

if (key) {
  api('/api/admin/overview').then(startApp).catch(() => { sessionStorage.removeItem('sis_admin_key'); key = ''; });
}
</script>
</body>
</html>`;
