import { useCallback, useEffect, useRef, useState } from 'react';
import { angDiff } from '../shared/rng';
import type { Look } from '../shared/avatar';
import type { Reward } from '../shared/rank';
import { useLang } from '../../i18n';
import { RotateCcw } from 'lucide-react';
import './br.css';
import './hud.css';
import './play.css';
import type { ControlSettings } from '../../shared/controls';
import { detectTouchDevice, resolveTouchControls, toggleFullscreenLandscape } from '../../shared/controls';
import { getWorld } from '../shared/world';
import { MODE, type BotLevel } from '../shared/sim';
import { BR_QUALITY, learnSlower, type BrTier } from '../client/quality';
import { brAssets, loadTier, pickTier } from '../client/loader';
import { BrGame, type BrHud, type BrResult, type FeedItem } from '../client/BrGame';
import { LocalLink, NetLink, WorkerLink, soloSeed } from '../client/link';
import type { WeatherId } from '../client/weather';
import { label, usePrefs } from '../client/prefs';
import { ui as snd, uiVolume, wakeUiSound } from '../client/uiSound';
import { takeStage } from './Backdrop';
import { coverUrl } from './cover';
import { BrTouch } from './BrTouch';
import { MicCard, People, TeamTalk } from './Talk';
import { chat, useChat } from '../client/chat';
import { InviteSheet } from './Invite';
import { Cross } from './Cross';
import { Coach, COACH_ALL } from './Coach';
import { Settings } from './Settings';
import { hoverSound, menuKeys } from './parts';
import { Belt, Briefing, CarPanel, Countdown, Dial, Down, Health, Hints, HitMark, HurtArc, KillLine, Landfall, MatchLine, Pause, Pickups, Progress, Result, Squad, StormAlert, StormLine, TitleCard, TouchVitals, Weapon, useHudVars } from './Hud';
import { Chart } from './Chart';
import { Bag } from './Bag';
import { Fallen, FieldSheet, ScoreBar } from './Field';
import type { GameKind, ViewKind } from '../shared/tdm';
import { STAGES } from '../shared/horde';
import { PerkRow, Perks, StageBar, TownSheet } from './Zom';

const HOUR: Record<WeatherId, string> = { clear: '14:20 น.', golden: '17:45 น.', mist: '06:10 น.', rain: '15:30 น.', night: '23:40 น.' };

export interface BrMatchProps {
  kind: 'solo' | 'online';
  name: string;
  level: BotLevel;
  look: Look;
  squad?: number;
  weather?: WeatherId | 'any';
  game?: GameKind;
  view?: ViewKind;
  /** has played before: no first steps */
  veteran?: boolean;
  settings: ControlSettings;
  onSettings: (s: ControlSettings) => void;
  socket?: () => import('socket.io-client').Socket;
  join?: Record<string, unknown>;
  onResult?: (r: BrResult) => Promise<Reward | null>;
  onExit: () => void;
  onAgain: () => void;
  /** Online only: friends can be invited into this very match. */
  friends?: { code: string; busy: boolean; error: string; open: () => void };
}

const TIPS = [
  'เลือกจุดขึ้นฝั่งก่อนเรือออก ใกล้หมู่บ้านของเยอะ แต่คนก็เยอะ',
  'พายุปิดทีละเขต ดูชื่อเขตที่กะพริบบนแผนที่แล้วย้ายก่อนหมดเวลา',
  'ติดอยู่ในพายุให้หลบใต้หลังคา เลือดจะลดช้าลงครึ่งหนึ่ง',
  'ได้ยินเพลงรถพุ่มพวงให้รีบไป ท้ายรถมีของดีที่หาจากที่อื่นไม่ได้',
  'เรือหางยาวที่จอดริมหาดขับไปเกาะเล็กได้ ของดีแต่พายุเข้าก่อนเสมอ',
  'หมอบในหญ้าทำให้บอทมองเห็นคุณยากขึ้นมาก',
  'กระสุนมีเวลาเดินทางและตกตามระยะ ยิงเป้าไกลต้องดักหน้าและเล็งสูงขึ้น',
  'กด Shift ค้างตอนเล็งกล้องเพื่อกลั้นหายใจ ปืนจะนิ่งขึ้น',
  'ผ้าก๊อซห้ามเลือดได้เร็ว ส่วนของกินค่อยๆ เติมเลือดให้ระหว่างเดิน',
  'น้ำมะพร้าวเรียกแรงกลับมาทันที เก็บไว้ตอนวิ่งหนีพายุ',
  'เสื้อเกราะยิ่งหนาวิ่งยิ่งช้า ซ่อมด้วยเทปได้ถ้ายังไม่พัง',
  'เล่นเป็นทีม ถ้าเพื่อนล้มให้กด F ค้างตำแหน่งข้างตัว 7 วินาทีเพื่อช่วย',
  'ไม้กระดานกับสังกะสีบังตาได้แต่กันกระสุนไม่อยู่ ให้หลบหลังอิฐหรือปูน',
  'โดนยิงขาจะเดินกะเผลก โดนแขนปืนจะส่าย ผ้าก๊อซหรือกล่องยาช่วยได้',
  'เปลี่ยนแม็กก่อนกระสุนหมดจะเร็วกว่า และได้นัดที่ค้างในรังเพลิงเพิ่มอีกหนึ่ง',
  'ปืนยาวยกขึ้นเล็งช้ากว่าปืนสั้น เข้าตึกแคบใช้ปืนกลมือหรือลูกซองคล่องกว่า',
  'รอยเลือดบนพื้นบอกทางของคนที่เจ็บ รวมถึงของคุณด้วย ห้ามเลือดก่อนหนี',
  'ยิงยางให้แตก รถจะช้าลงและดึงไปข้างหนึ่ง',
  'ผู้ติดเชื้อที่ขาพังจะคลานเข้ามาแทน ช้าลงมากแต่ยังทำร้ายคุณได้',
];

export function BrMatch(p: BrMatchProps) {
  useLang();
  const box = useRef<HTMLDivElement>(null);
  const mini = useRef<HTMLCanvasElement | null>(null);
  const big = useRef<HTMLCanvasElement>(null);
  const game = useRef<BrGame | null>(null);
  const [load, setLoad] = useState<{ p: number; label: string } | null>({ p: 0, label: 'เตรียมเกาะ' });
  const [err, setErr] = useState<string | null>(null);
  const [lost, setLost] = useState(false);
  const [hud, setHud] = useState<BrHud | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [hit, setHit] = useState<{ k: 'hit' | 'head' | 'kill'; t: number } | null>(null);
  const [hurts, setHurts] = useState<Array<{ id: number; a: number; d: number; near?: boolean }>>([]);
  const seq = useRef(0);
  const [nums, setNums] = useState<Array<{ id: number; n: number; k: 'hit' | 'head' | 'kill' }>>([]);
  const [pic] = useState(() => takeStage() || coverUrl());
  const [sheet, setSheet] = useState<HTMLCanvasElement | null>(null);
  const [gone, setGone] = useState(false); // briefing has left the screen
  const [opts, setOpts] = useState(false);
  const pf = usePrefs();
  const vars = useHudVars();
  const [toasts, setToasts] = useState<Array<{ id: number; m: string }>>([]);
  const [killMsg, setKillMsg] = useState<{ n: string; head: boolean; d: number; t: number } | null>(null);
  const [result, setResult] = useState<BrResult | null>(null);
  const [reward, setReward] = useState<Reward | null | undefined>(undefined);
  const [showResult, setShowResult] = useState(false);
  const [watching, setWatching] = useState(false);
  const [ui, setUi] = useState<null | 'inv' | 'map' | 'menu' | 'invite' | 'mic' | 'people'>(null);
  const [typing, setTyping] = useState(false);
  const talk = useChat();
  const uiRef = useRef(ui);
  uiRef.current = ui;
  const touch = resolveTouchControls(p.settings.inputMode) || (p.settings.inputMode === 'auto' && detectTouchDevice());
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const [tier] = useState<BrTier | 'auto'>(loadTier);
  const props = useRef(p);
  props.current = p;

  const openUi = useCallback((w: 'inv' | 'map' | 'menu' | 'invite' | 'mic' | 'people' | 'close') => {
    setTyping(false);
    const next = w === 'close' || uiRef.current === w ? null : w;
    if (uiRef.current && w === 'menu') return;
    if (w === 'invite') props.current.friends?.open();
    uiRef.current = next;
    setUi(next);
    game.current?.setUi(!!next);
  }, []);
  const toast = useCallback((m: string) => {
    const id = Math.random();
    setToasts((t) => [...t.slice(-2), { id, m }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  useEffect(() => {
    let dead = false;
    const el = box.current!;
    const tick = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    (async () => {
      if (touch) void toggleFullscreenLandscape(true);
      const { guess, t } = pickTier(touch, tier);
      const Q = BR_QUALITY[t];
      const onLoad = (v: number, label: string) => !dead && setLoad({ p: v * 0.6, label });
      const job = brAssets(t, onLoad);
      const assets = await job.p.finally(() => job.subs.delete(onLoad));
      if (dead) return;
      setLoad({ p: 0.64, label: 'กางแผนที่' });
      await tick();
      const world = getWorld();
      setLoad({ p: 0.78, label: 'วางของทั่วเกาะ' });
      await tick();
      if (dead) return;
      const pr = props.current;
      const solo = { seed: soloSeed(pr.weather ?? 'any'), name: pr.name, level: pr.level, look: pr.look, squad: pr.squad ?? 1, size: 50, game: pr.game ?? 'br', view: pr.view ?? 'tpp' };
      const link = pr.kind === 'online' && pr.socket ? new NetLink(pr.socket(), pr.join ?? {}) : (window as { __brHere?: boolean }).__brHere ? new LocalLink(world, solo) : new WorkerLink(world, solo);
      const g = new BrGame({
        container: el, world, assets, quality: Q, link, settings: pr.settings, look: pr.look, touch, view: pr.view ?? 'tpp', game: pr.game,
        onSlow: () => {
          if (tier !== 'auto') return;
          learnSlower(guess, t);
          toast('เครื่องเริ่มทำงานหนัก แมตช์หน้าจะลดกราฟิกให้อัตโนมัติ');
        },
        cb: {
          hud: setHud,
          feed: (f) => {
            setFeed((l) => [...l.slice(-5), f]);
            setTimeout(() => setFeed((l) => l.filter((x) => x.id !== f.id)), 6500);
          },
          hit: (k, n) => {
            // counted, not timed: a shotgun lands several hits in the same instant
            const t = ++seq.current;
            setHit({ k, t });
            setTimeout(() => setHit((h) => (h?.t === t ? null : h)), 450);
            setNums((l) => [...l.slice(-3), { id: t, n: Math.round(n), k }]);
            setTimeout(() => setNums((l) => l.filter((x) => x.id !== t)), 900);
          },
          hurt: (a, d, near) => {
            if (Number.isNaN(a)) return;
            const id = ++seq.current;
            setHurts((prev) => {
              // merge shots from roughly the same direction so rapid bursts stay clean and uncluttered
              const kept = prev.filter((x) => Math.abs(angDiff(x.a, a)) > 0.35 || (!x.near && near));
              if (near && prev.some((x) => !x.near && Math.abs(angDiff(x.a, a)) <= 0.35)) return prev;
              return [...kept.slice(-3), { id, a, d, near }];
            });
            setTimeout(() => setHurts((h) => h.filter((x) => x.id !== id)), near ? 750 : 1200);
          },
          toast,
          killed: (n, head, d) => {
            const t0 = ++seq.current;
            snd.kill(head);
            setKillMsg({ n, head, d, t: t0 });
            setTimeout(() => setKillMsg((k) => (k?.t === t0 ? null : k)), 2800);
          },
          result: (r) => {
            setResult(r);
            setTimeout(() => {
              if (dead) return;
              setShowResult(true);
              uiRef.current = null;
              setUi(null);
              game.current?.setUi(true);
            }, r.win ? 3600 : 3200);
            if (props.current.onResult) void props.current.onResult(r).then((x) => !dead && setReward(x ?? null));
            else setReward(null);
          },
          back: () => (uiRef.current === 'inv' || uiRef.current === null) && !dead && openUi('close'),
          closed: (m) => (setLost(false), setErr(m)),
          lost: setLost,
          ui: openUi,
          chat: () => chat.on() && setTyping(true),
        },
      });
      if (dead) {
        g.dispose();
        return;
      }
      game.current = g;
      setSheet(g.mapImg);
      (window as unknown as { __br: BrGame }).__br = g;
      setLoad({ p: 0.9, label: 'ตั้งแสงและเงา' });
      await tick();
      await g.warmup();
      if (dead) return;
      setLoad(null);
      setTimeout(() => !dead && setGone(true), 700);
      g.setMini(mini.current);
      g.run();
    })().catch((e: Error) => {
      console.error(e);
      if (!dead) setErr(e.message || 'เปิดเกมไม่สำเร็จ');
    });
    return () => {
      dead = true;
      game.current?.dispose();
      game.current = null;
    };
    // the engine is created once per mounted match
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a new match starts with a clean page
  useEffect(() => chat.clear('team'), []);

  // friends are pulled in by the leader's tap, not their own, so full screen waits for their first touch
  useEffect(() => {
    if (!touch) return;
    const f = () => {
      window.removeEventListener('pointerup', f, true);
      if (!document.fullscreenElement) void toggleFullscreenLandscape(true);
    };
    window.addEventListener('pointerup', f, true);
    return () => window.removeEventListener('pointerup', f, true);
  }, [touch]);

  useEffect(() => {
    if (!ui) setOpts(false);
    if (!ui) return;
    // Esc closes settings first, then any open overlay (bag, map, menu, invite, etc.)
    const f = (e: KeyboardEvent) => {
      if (e.code !== 'Escape') return;
      if (opts) setOpts(false);
      else openUi('close');
      snd.back();
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [ui, opts, openUi]);

  const inPlay = !!hud && !result && !err;
  useEffect(() => {
    // a slipped Ctrl+W or back button should not throw the match away
    if (!inPlay) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', f);
    return () => window.removeEventListener('beforeunload', f);
  }, [inPlay]);
  useEffect(() => game.current?.applySettings(p.settings), [p.settings]);
  const picking = hud?.phase === 'lobby';
  useEffect(() => {
    game.current?.setBig(ui === 'map' ? big.current : null, !!big.current?.closest('.mp'));
  }, [ui, picking]);

  const h = hud;
  const onFoot = h && (h.mode === MODE.ground || h.mode === MODE.wait);
  const g = h && h.cur < 3 ? h.guns[h.cur] : null;
  const close = () => openUi('close');
  const leave = () => {
    if (touch) void toggleFullscreenLandscape(false);
    p.onExit();
  };

  const sky = game.current?.debug.view.weather;
  const F = h?.field ?? null;
  const Zm = h?.zom ?? null;
  const perk = useCallback((i: number) => game.current?.act({ t: 'perk', i }), []);
  const kit = (i: number) => game.current?.act({ t: 'kit', i });
  const squadGame = !!h && h.team.length > 0;
  const title = ['เกาะคุ้งลม', sky ? `${HOUR[sky.id]} ${sky.name}` : '', h ? `${h.alive} คน${h.team.length ? ` ${h.teams} ทีม` : ''}` : ''];
  const live = !!h && !load && !result?.win;
  const calm = !ui && !showResult;
  const sailing = !!h && h.phase === 'sail';
  const wait = !!h && h.phase === 'lobby';
  const survival = !F && !Zm;
  // the chart lies open until the boats leave, then it folds itself away
  const seen = useRef(false);
  const total = useRef(18);
  useEffect(() => {
    if (!gone || !survival) return;
    if (wait && !seen.current) {
      seen.current = true;
      openUi('map');
    }
    if (sailing) {
      total.current = Math.max(4, h!.land.sail);
      if (uiRef.current === 'map') openUi('close');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gone, wait, sailing, survival]);
  const coached = !p.veteran && pf.coach !== COACH_ALL;
  const basics = survival ? 31 : 5;
  const learning = coached && (pf.coach & basics) !== basics;
  const closeOpts = () => setOpts(false);

  return (
    <div className="fd fixed inset-0 z-50 bg-black overflow-hidden select-none" style={{ touchAction: 'none' }} onPointerDown={wakeUiSound}>
      <div ref={box} className="absolute inset-0" />
      {live && h.blind > 0.01 && h.mode !== MODE.dead && <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 24, pointerEvents: 'none', background: '#fff', opacity: h.blind, transition: h.blind > 0.98 ? 'none' : 'opacity 0.12s linear' }} />}
      {live && h.scope > 0 && <Scope zoom={h.scope} dual={h.dualZoom} breath={h.breath} winded={h.winded} touch={touch} onToggle={calm ? () => game.current?.toggleZoom() : undefined} />}
      {live && h.mode !== MODE.dead && !result && <div className={`wd ${h.hp < 26 && h.hp > 0 ? 'beat' : ''}`} style={{ ['--o' as string]: h.hp < 45 && h.hp > 0 ? Math.min(1, (45 - h.hp) / 32) : 0 }} />}
      {live && !ui && <div className={`lb ${result && !showResult && !watching ? '' : 'off'}`} />}

      {live && (!result || watching) && (
        <div className={`hu ${touch ? 'touch' : ''}`} style={{ ...vars, visibility: ui && ui !== 'menu' && ui !== 'invite' && ui !== 'mic' && ui !== 'people' ? 'hidden' : undefined }}>
          {onFoot && !h.scope && calm && g && !h.car?.busy && (!pf.bare || h.ads) && <Cross spread={h.spread} ads={h.ads && h.fpp} color={p.settings.crosshairColor} style={p.settings.crosshairStyle} size={p.settings.crosshairSize} />}
          {onFoot && !g && calm && !h.car?.busy && <div className="left-1/2 top-1/2 w-1 h-1 -ml-0.5 -mt-0.5 rounded-full bg-white/80" />}
          {hit && !pf.bare && <HitMark key={hit.t} k={hit.k} />}
          {pf.numbers && !pf.bare && nums.map((x, i) => <div key={x.id} className="dn" style={{ marginTop: (nums.length - 1 - i) * -26, color: x.k === 'kill' ? '#ff6b4d' : x.k === 'head' ? '#f4b833' : '#fff' }}>{x.n}</div>)}
          {hurts.map((x) => <HurtArc key={x.id} a={-angDiff(x.a, h.yaw)} d={x.d} near={x.near} />)}

          <div className="hu-tl">
            <Dial h={h} say={pf.compass || pf.bare} bare={pf.bare}><canvas ref={(c) => { mini.current = c; game.current?.setMini(c); }} width={416} height={416} /></Dial>
            <div className="hu-pl">{h.place ?? ''}</div>
            <StormLine h={h} />
            {touch && <div className="hu-sq"><Squad h={h} touch onMic={() => game.current?.toggleTalk()} /></div>}
          </div>
          <div className="hu-tc">{Zm ? h.phase === 'play' && <StageBar z={Zm} /> : F ? h.phase !== 'lobby' && <ScoreBar f={F} /> : <StormAlert h={h} />}{Zm && game.current?.outside && <div className="sa bad"><b>ออกนอกเมืองแล้ว</b><span>กลับเข้าไปก่อนเลือดหมด</span></div>}{coached && <Coach h={h} touch={touch} isle={survival} ui={ui} />}</div>
          <div className="hu-tr"><MatchLine h={h} feed={feed} show={pf.feed && !pf.bare} /></div>
          {pf.stats && <div className="hu-fps num">{h.fps} FPS{p.kind === 'online' ? `  ${h.ping} ms` : ''}</div>}

          {!touch && (h.mode !== MODE.dead || watching) && <div className="hu-bl"><div className="hu-sq"><Squad h={h} onMic={() => game.current?.toggleTalk()} />{Zm && <PerkRow z={Zm} />}</div>{h.mode !== MODE.dead && <Health h={h} />}</div>}
          {!touch && h.mode !== MODE.dead && !sailing && <div className="hu-br">{h.car?.busy ? <CarPanel c={h.car} touch={false} /> : <Weapon h={h} />}</div>}
          {h.mode !== MODE.dead && !sailing && (
            <div className="hu-bc">
              {!touch && onFoot && calm && (h.near.length > 0 || h.carNear || h.helpNear) && <Pickups h={h} />}
              {touch ? <>{h.car && <CarPanel c={h.car} touch />}<TouchVitals h={h} /></> : <Belt h={h} />}
            </div>
          )}

          {(h.reload > 0 || h.use > 0) && <Progress v={h.use > 0 ? h.use : h.reload} text={h.use > 0 ? (h.useName === 'ช่วยเพื่อน' ? 'กำลังช่วยเพื่อน อย่าขยับ' : `กำลังใช้${h.useName}`) : 'บรรจุกระสุน'} />}
          {!touch && p.settings.showKeyHints && !learning && onFoot && !h.car && calm && !sailing && <Hints h={h} />}
          {h.knocked && <Down k={h.knocked} touch={touch} onGiveUp={() => game.current?.act({ t: 'giveup' })} />}
          {sailing && <i className="hu-dip" aria-hidden />}
          {sailing && <><TitleCard lines={title} />{h.car && <Landfall h={h} touch={touch} total={total.current} />}</>}
          {wait && gone && !(ui === 'map') && (
            <Countdown h={h} online={p.kind === 'online'}>
              <button type="button" className="sub" onClick={() => (snd.select(), (game.current?.debug.link as { ready(): void }).ready())}>{survival ? 'ออกเรือเลย' : 'เริ่มเลย'}</button>
              {survival && <button type="button" className="sub" onClick={() => openUi('map')}>เลือกจุดขึ้นฝั่ง</button>}
              {p.friends && <button type="button" className="sub" onClick={() => openUi('invite')}>ชวนเพื่อน</button>}
            </Countdown>
          )}
          {F && h.mode === MODE.dead && h.phase === 'play' && !ui && <div className="fl-w" style={{ pointerEvents: 'auto' }}><Fallen f={F} by={h.by} onKit={kit} /></div>}
          {Zm && Zm.pick.length > 0 && calm && h.phase === 'play' && <div className="zp-w"><p>เลือกความสามารถ 1 ใน 3</p><Perks z={Zm} touch={touch} onPick={perk} /></div>}
          {Zm && h.mode === MODE.dead && h.phase === 'play' && !ui && <div className="sv" style={{ marginBottom: 34 }}>คุณจะกลับมาเมื่อทีมผ่านด่านนี้</div>}
          {(h.spectating || watching) && !F && !showResult && (
            <div className="sv" style={{ zIndex: 2, display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              {h.spectating && <span>กำลังดู <b style={{ fontWeight: 600 }}>{h.spectating}</b></span>}
              {watching && (
                <>
                  <button type="button" className="sub" style={{ minHeight: 32, padding: '0 12px', fontSize: 14 }} onClick={() => { setShowResult(true); game.current?.setUi(true); }}>สรุปผล</button>
                  <button type="button" className="sub" style={{ minHeight: 32, padding: '0 12px', fontSize: 14 }} onClick={() => openUi('menu')}>เมนู</button>
                </>
              )}
            </div>
          )}
          {killMsg && <KillLine key={killMsg.t} n={killMsg.n} head={killMsg.head} d={killMsg.d} kills={h.kills} />}
          <div className={`ts ${Zm ? 'low' : ''}`}>{toasts.map((t) => <div key={t.id}>{t.m}</div>)}</div>
          {p.kind === 'online' && !ui && <TeamTalk open={typing} touch={touch} onClose={() => setTyping(false)} onPeople={() => openUi('people')} />}
          {touch && calm && game.current && <div style={{ inset: 0, pointerEvents: 'auto', textShadow: 'none' }}><BrTouch game={game.current} h={h} onUi={openUi} onChat={talk.on ? () => setTyping(true) : undefined} scale={p.settings.touchButtonScale} /></div>}
        </div>
      )}
      {live && result && F && !showResult && !watching && <div className="vc"><div className="hd" style={result.win ? { color: 'var(--signal)' } : undefined}>{F.red === F.blue ? 'เสมอ' : result.win ? 'ฝั่งคุณชนะ' : 'ฝั่งคุณแพ้'}</div><p>{F.red} ต่อ {F.blue}</p></div>}
      {live && result && Zm && !showResult && !watching && <div className="vc"><div className="hd" style={{ color: result.win ? 'var(--signal)' : '#ff8d79' }}>{result.win ? 'รอดถึงเช้า' : 'ทีมล้มหมดแล้ว'}</div></div>}
      {live && result && !F && !Zm && !showResult && !watching && result.win === 0 && <div className="vc"><div className="hd" style={{ color: '#ffb09a' }}>ตกเรือ</div>{result.by && <p style={{ color: '#f8efd9' }}>{result.by.name && result.by.how ? `โดย ${result.by.name} ด้วย ${result.by.how} ระยะ ${result.by.dist} ม.${result.by.head ? ' เข้าหัว' : ''}` : result.by.name || result.by.how}</p>}<p>{result.kills ? `กำจัดไป ${result.kills} คน` : 'รอบหน้าหาที่กำบังก่อนยิง'}</p></div>}
      {live && !touch && !h.locked && calm && !lost && !result && gone && (
        <button type="button" onClick={() => game.current?.lock()} className="absolute inset-0 flex items-end justify-center pb-[24vh] bg-black/30 cursor-pointer border-0"><span className="nt" style={{ fontSize: 24, animation: 'none' }}>คลิกเพื่อควบคุมตัวละคร</span></button>
      )}

      {ui === 'inv' && h && F && <FieldSheet f={F} touch={touch} onKit={kit} onClose={close} />}
      {ui === 'inv' && h && Zm && <TownSheet z={Zm} touch={touch} onKit={kit} onPick={perk} onClose={close} />}
      {ui === 'inv' && h && !F && !Zm && game.current && <Bag h={h} game={game.current} touch={touch} onClose={close} />}
      {ui === 'map' && h && game.current && (
        <Chart h={h} game={game.current} touch={touch} pick={wait && survival} canvas={big} onClose={close}>
          {wait && (
            <Countdown h={h} online={p.kind === 'online'}>
              <button type="button" className="sub" onClick={() => (close(), snd.select(), !touch && game.current?.lock())}>เดินเล่นรอ</button>
              <button type="button" className="sub" onClick={() => (snd.select(), (game.current?.debug.link as { ready(): void }).ready())}>ออกเรือเลย</button>
              {p.friends && <button type="button" className="sub" onClick={() => openUi('invite')}>ชวนเพื่อน</button>}
            </Countdown>
          )}
        </Chart>
      )}
      {ui === 'menu' && (
        <div className="ps" onPointerOver={hoverSound} onKeyDown={opts ? undefined : menuKeys} onPointerDown={() => uiVolume(p.settings.audioMix.master, p.settings.audioMix.ui)}>
          <header className="mn-top">
            <h1>{opts ? 'ตั้งค่า' : 'หยุดพัก'}</h1>
            {opts ? <button type="button" className="sub" onClick={() => (snd.back(), closeOpts())}>กลับ</button> : <span style={{ fontSize: 18, color: 'var(--mist)' }}>แมตช์ยังเดินต่อ หาที่กำบังก่อนเปิดหน้านี้</span>}
          </header>
          {opts ? <Settings s={p.settings} onS={p.onSettings} inMatch /> : <Pause field={!!F} onClose={close} onInvite={p.friends ? () => openUi('invite') : undefined} onPeople={h?.mic && talk.on ? () => openUi('people') : undefined} onSettings={() => setOpts(true)} onLeave={leave} />}
        </div>
      )}
      {ui === 'mic' && !err && <MicCard onNo={() => close()} onYes={() => { close(); game.current?.toggleTalk(); }} />}
      {ui === 'people' && !err && <People ch="team" onClose={close} />}
      {ui === 'invite' && !err && p.friends && <InviteSheet code={p.friends.code} busy={p.friends.busy} error={p.friends.error} name={p.name} onClose={close} />}

      {result?.win === 1 && !F && !Zm && !showResult && !watching && <div className="vc"><div className="hd">{squadGame ? 'ทีมคุณได้ขึ้นเรือ' : 'คุณได้ขึ้นเรือ'}</div><p>ที่นั่งเที่ยวสุดท้ายเป็นของคุณ</p></div>}
      {showResult && result && <Result r={result} name={p.name} team={squadGame} zom={Zm ? STAGES.length : 0} field={F} reward={reward} room={!!p.friends?.code} online={p.kind === 'online'} onAgain={p.onAgain} onLeave={leave} onWatch={!result.win && hud?.phase !== 'end' ? () => { setWatching(true); setShowResult(false); game.current?.setUi(false); } : undefined} />}

      {touch && !load && <div className="br-rotate absolute inset-0 z-[70] bg-black/90 flex-col items-center justify-center gap-3 text-center px-8"><RotateCcw className="w-10 h-10" /><h2 style={{ fontSize: 28 }}>หมุนเครื่องเป็นแนวนอนเพื่อเล่น</h2></div>}
      {!gone && !err && <Briefing pic={pic} p={load ? load.p : 1} step={load ? load.label : 'พร้อม'} out={!load} title={p.game === 'zom' ? 'เมืองมรณะ' : p.game === 'tdm' ? 'สนามบังเกอร์' : 'เกาะคุ้งลม'} lines={p.game === 'zom' ? [`ทีม 4 คน ผ่าน ${STAGES.length} ด่านให้ได้ก่อนเช้า`, 'เพื่อนล้มช่วยขึ้นมาได้ คนที่ตายจะกลับมาเมื่อผ่านด่าน', 'ผ่านด่านแล้วเลือกความสามารถเพิ่มได้ 1 อย่าง'] : p.game === 'tdm' ? ['แดงปะทะน้ำเงิน กำจัดครบก่อนชนะ ตายแล้วเกิดใหม่', p.view === 'fpp' ? 'ทั้งห้องเล่นมุมมองบุคคลที่ 1' : 'ทั้งห้องเล่นมุมมองบุคคลที่ 3'] : [p.kind === 'online' ? 'ออนไลน์ เหลือทีมเดียวคือชนะ' : `${(p.squad ?? 1) > 1 ? 'ทีม 4 คน' : 'คนเดียว'} กับบอท${{ easy: 'ระดับง่าย', normal: 'ระดับกลาง', hard: 'ระดับยาก' }[p.level]}`, tip]} map={sheet} />}
      {lost && !err && <div className="pn" style={{ flexDirection: 'column', textAlign: 'center' }}><h2 style={{ fontSize: 40 }}>สัญญาณหลุด กำลังต่อใหม่</h2><p style={{ fontSize: 19, margin: 0 }}>ตัวละครยังยืนอยู่ที่เดิม ระบบเก็บที่ไว้ให้ 45 วินาที</p></div>}
      {err && (
        <div className="pn" style={{ zIndex: 80, flexDirection: 'column', textAlign: 'center', gap: 14, background: 'rgb(7 27 31 / 0.92)' }}>
          <h2 style={{ fontSize: 38 }}>{err === 'gpu' ? 'การ์ดจอหยุดทำงานชั่วคราว' : err}</h2>
          <p style={{ fontSize: 19, margin: 0, maxWidth: 520, color: 'var(--mist)' }}>{err === 'gpu' ? (p.kind === 'online' ? 'โหลดหน้าใหม่แล้วกดเล่นออนไลน์อีกครั้งภายใน 45 วินาที คุณจะได้กลับไปยืนที่เดิม' : 'โหลดหน้าใหม่เพื่อเล่นต่อ ถ้าเป็นบ่อยให้ลดระดับภาพลงหนึ่งขั้น') : p.kind === 'online' ? 'ลองเข้าใหม่อีกครั้ง หรือเล่นกับบอทระหว่างรอ ซึ่งไม่ต้องใช้เซิร์ฟเวอร์' : 'ลองปิดแท็บอื่นที่ใช้กราฟิกหนัก แล้วเปิดเกมใหม่'}</p>
          <button type="button" onClick={err === 'gpu' ? () => location.reload() : leave} className="go" style={{ width: 'auto', minWidth: 220 }}><b>{err === 'gpu' ? 'โหลดใหม่' : 'กลับล็อบบี้'}</b></button>
        </div>
      )}
    </div>
  );
}

function Scope({ zoom, dual, breath, winded, touch, onToggle }: { zoom: number; dual: boolean; breath: number; winded: boolean; touch: boolean; onToggle?: () => void }) {
  const zoomText = `${zoom >= 7 ? 8 : Math.round(zoom * 10) / 10}x`;
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at center, transparent 0, transparent 40.5vh, rgba(0,0,0,.75) 42.5vh, #000 43.5vh)' }} />
      <svg viewBox="-100 -100 200 200" className="absolute left-1/2 top-1/2 h-[86vh] w-[86vh] -translate-x-1/2 -translate-y-1/2">
        <g stroke="#0a0a0a" strokeWidth="0.35">
          <line x1="-98" y1="0" x2="-4" y2="0" /><line x1="4" y1="0" x2="98" y2="0" /><line x1="0" y1="-98" x2="0" y2="-4" /><line x1="0" y1="4" x2="0" y2="98" />
          <line x1="-98" y1="0" x2="-55" y2="0" strokeWidth="1.8" /><line x1="55" y1="0" x2="98" y2="0" strokeWidth="1.8" /><line x1="0" y1="55" x2="0" y2="98" strokeWidth="1.8" />
          {[1, 2, 3, 4].map((i) => <line key={i} x1={-3.4 + i * 0.5} x2={3.4 - i * 0.5} y1={i * 9 * (zoom / 5)} y2={i * 9 * (zoom / 5)} />)}
        </g>
        <circle r="0.9" fill="#ff3020" />
      </svg>
      <div className="absolute left-1/2 top-[12vh] -translate-x-1/2 z-[15] flex items-center gap-2 text-xs font-display tracking-wide text-amber-200/90 drop-shadow">
        <span className="num px-2 py-0.5 rounded bg-black/55 border border-amber-300/30 font-semibold">{zoomText}</span>
        {dual && !touch && <span className="px-2 py-0.5 rounded bg-black/45 text-white/75">{`ลูกกลิ้ง / ${label('view')} สลับระยะ`}</span>}
        {dual && touch && onToggle && (
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={onToggle} className="pointer-events-auto px-3 py-1 rounded-full bg-amber-500/25 border border-amber-300/60 text-amber-100 font-semibold active:scale-95">
            สลับระยะ
          </button>
        )}
      </div>
      {!touch && (
        <div className={`hu-breath ${winded ? 'out' : ''}`}>
          <span>{winded ? 'หอบ พักหายใจก่อน' : breath < 0.98 ? 'กลั้นหายใจ' : 'กด Shift ค้างเพื่อกลั้นหายใจ'}</span>
          <i><b style={{ transform: `scaleX(${breath})` }} /></i>
        </div>
      )}
    </div>
  );
}
