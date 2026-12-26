import { DEAD } from '../shared/horde';
import { useState } from 'react';
import type { Career } from '../shared/rank';
import { CareerTab, RankName } from './Career';
import { Maximize, Minimize } from 'lucide-react';
import type { ControlSettings } from '../../shared/controls';
import type { BotLevel } from '../shared/sim';
import type { WeatherId } from '../client/weather';
import type { StageActor } from '../client/stage';
import { ui, uiVolume, wakeUiSound } from '../client/uiSound';
import type { Queue } from '../client/queue';
import type { SquadSize, Want } from '../shared/queue';
import { setLang, useLang } from '../../i18n';
import { Logo } from './Logo';
import { Queueing } from './Queueing';
import { Backdrop } from './Backdrop';
import { Settings } from './Settings';
import { Choice, hoverSound, Hull, menuKeys, Option } from './parts';
import { Wardrobe, type Locker } from './Wardrobe';
import { CoinCount, Jobs, LevelBar } from './Jobs';
import { AccountPane } from './Account';
import type { AuthReply, Links } from '../../lib/session';
import type { Day } from '../shared/avatar';
import { packLook } from '../shared/avatar';
import { Gift, giftLook, type GiftBox } from './Gift';
import { TDM, type GameKind, type ViewKind } from '../shared/tdm';

const LEVELS = [['easy', 'ง่าย'], ['normal', 'กลาง'], ['hard', 'ยาก']] as const;
const SKIES = [['any', 'สุ่ม'], ['clear', 'แดดบ่าย'], ['golden', 'แดดเย็น'], ['mist', 'หมอกเช้า'], ['rain', 'ฝนตก']] as const;
type Mode = 'bots' | 'friends' | 'online';

const memo = <T,>(k: string, ok: readonly T[], d: T): T => {
  try {
    const v = JSON.parse(localStorage.getItem('sf_br_menu') || '{}')[k] as T;
    return ok.includes(v) || (!ok.length && typeof v === typeof d) ? v : d;
  } catch {
    return d;
  }
};
const keep = (k: string, v: unknown) => {
  try {
    localStorage.setItem('sf_br_menu', JSON.stringify({ ...JSON.parse(localStorage.getItem('sf_br_menu') || '{}'), [k]: v }));
  } catch {
    /* storage unavailable */
  }
};
export function FullscreenButton() {
  const [on, setOn] = useState(() => !!document.fullscreenElement);
  if (!document.documentElement.requestFullscreen) return null;
  return (
    <button type="button" className="mn-icon" aria-label={on ? 'ออกจากเต็มจอ' : 'เต็มจอ'} title={on ? 'ออกจากเต็มจอ' : 'เต็มจอ'} onClick={() => {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      void p.catch(() => {}).then(() => setOn(!!document.fullscreenElement));
    }}>{on ? <Minimize size={20} /> : <Maximize size={20} />}</button>
  );
}

export function LangButton() {
  const l = useLang();
  return <button type="button" className="mn-lang" lang={l === 'th' ? 'en' : 'th'} aria-label={l === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'} onClick={() => (ui.step(), setLang(l === 'th' ? 'en' : 'th'))}><span aria-current={l === 'th'}>TH</span><span aria-current={l === 'en'}>EN</span></button>;
}

const GAMES = [['br', 'เกาะมรสุม', 'ใครเหลือคนสุดท้าย ได้ที่นั่งเรือเที่ยวสุดท้าย'], ['tdm', 'แดงปะทะน้ำเงิน', `สนามบังเกอร์ ${TDM.side} ต่อ ${TDM.side} ล้มแล้วกลับมาใหม่`], ['zom', 'เมืองมรณะ', 'ทีม 4 คน ฝ่าผู้ติดเชื้อ 8 ด่าน']] as const;
const VIEWS = [['tpp', 'บุคคลที่ 3'], ['fpp', 'บุคคลที่ 1']] as const;

/** Everything about the signed-in player that the menu shows or changes. Absent in the offline build. */
export interface Me extends Locker {
  name: string;
  link: Links;
  day: Day | undefined;
  career: Career | null;
  rename(n: string): void;
  claim(i: number): void;
  linked(r: AuthReply): void;
  /** a present nobody has opened yet */
  gift?: GiftBox;
  leave(): void;
}
export interface Solo { name: string; level: BotLevel; look: number; squad: number; weather: WeatherId | 'any'; game: GameKind; view: ViewKind }

/** Main menu: the island itself is the picture, the words stay on the left. */
export function BrStart({ onSolo, queue, onParty, onCode, partyBusy = false, partyError = '', me, onlineCount, connected = true, settings, onSettings }: {
  onSolo: (s: Solo) => void;
  queue?: Queue;
  onParty?: (game: GameKind, view: ViewKind) => void;
  onCode?: (code: string) => void;
  partyBusy?: boolean;
  partyError?: string;
  me: Locker & Partial<Me>;
  onlineCount?: number;
  connected?: boolean;
  settings: ControlSettings;
  onSettings: (s: ControlSettings) => void;
}) {
  useLang();
  const [name, setName] = useState(() => me.name || memo('name', [], '' as string) || 'ผู้เล่น');
  const [tab, setTab] = useState<'play' | 'kit' | 'rank' | 'me' | 'set'>('play');
  const [mode, setModeS] = useState<Mode>(() => (!queue ? 'bots' : queue.on ? 'online' : memo('mode', ['bots', 'friends', 'online'] as const, 'online')));
  const [game, setGameS] = useState<GameKind>(() => memo('game', ['br', 'tdm', 'zom'] as const, 'br'));
  const [view, setViewS] = useState<ViewKind>(() => memo('view', ['tpp', 'fpp'] as const, 'tpp'));
  const [fill, setFill] = useState<boolean>(() => memo('fill', [true, false], true));
  const [level, setLevelS] = useState<BotLevel>(() => memo('level', ['easy', 'normal', 'hard'] as const, 'easy'));
  const [squad, setSquadS] = useState<number>(() => memo('squad', [1, 2, 4], 4));
  const [weather, setWeatherS] = useState<WeatherId | 'any'>(() => memo('weather', ['any', 'clear', 'golden', 'mist', 'rain'] as const, 'any'));
  const [code, setCode] = useState('');
  // the figure on the stage: what is worn, or what is being tried on in the wardrobe
  const [tried, setTried] = useState<number | null>(null);
  const gift = tab === 'play' && !queue?.on ? me.gift : undefined;
  const look = tab === 'kit' && tried !== null ? tried : gift ? (tried ?? giftLook(packLook(me.avatar), gift.gift)) : packLook(me.avatar);
  const go = (t: typeof tab) => {
    wakeUiSound();
    ui.select();
    setTab(t);
  };
  const tdm = game === 'tdm';
  const zom = game === 'zom';
  const free = !tdm && !zom;
  const who = (me.name || name).trim() || 'ผู้เล่น';
  const crew = tdm || zom ? 4 : mode === 'friends' ? 4 : squad;
  const actors: StageActor[] = [{ key: 'me', look, bare: tab === 'kit' }];
  if (tab === 'play' && crew > 1 && !gift) for (const [i, l] of MATES.slice(0, crew - 1).entries()) actors.push({ key: `m${i}`, look: l });
  const teams = squad > 1 ? Math.ceil(50 / squad) : 50;
  const modes: Array<[Mode, string]> = [];
  if (queue) modes.push(['online', 'คนอื่น']);
  if (onParty) modes.push(['friends', 'เพื่อน']);
  modes.push(['bots', 'บอท']);
  const about = mode === 'online' ? (onlineCount ? `มีคนเล่นอยู่ ${onlineCount} คน ที่ว่างเติมด้วยบอท` : 'ระบบหาคนให้ ที่ว่างเติมด้วยบอท') : mode === 'friends' ? 'ส่งลิงก์ให้เพื่อน แตะครั้งเดียวเข้าห้องเดียวกัน' : free ? `คุณกับบอท รวม 50 คน ${teams} ทีม` : 'เล่นคนเดียวกับบอท ไม่ต้องรอใคร';
  const net = mode !== 'bots';
  const start = () => {
    if (mode !== 'online') ui.deploy();
    if (mode === 'bots') onSolo({ name: who, level, look: packLook(me.avatar), squad: tdm ? 1 : zom ? 4 : squad, weather, game, view });
    else if (mode === 'friends') onParty?.(game, view);
    else {
      ui.select();
      const want: Want = { game, view, squad: free ? (squad as SquadSize) : zom ? 4 : 1 };
      queue?.join(want, fill);
    }
  };
  const tabs: Array<[typeof tab, string]> = [['play', 'ท่าเรือ'], ['kit', 'ตู้เสื้อผ้า']];
  if (me.career !== undefined) tabs.push(['rank', 'อันดับ']);
  tabs.push(['set', 'ตั้งค่า']);
  const safe = !!me.link && (!!me.link.user || me.link.google);

  return (
    <>
      <Backdrop view={tab === 'kit' ? 'gear' : tab === 'play' ? (actors.length > 1 ? 'squad' : 'main') : 'settings'} weather={weather === 'any' || net ? 'golden' : weather} actors={actors} shade={tab === 'play' || tab === 'kit' ? '' : 'deep'} />
      <div className="mn fd" onKeyDown={tab === 'set' || tab === 'me' ? undefined : menuKeys} onPointerOver={hoverSound} onPointerDown={() => (wakeUiSound(), uiVolume(settings.audioMix.master, settings.audioMix.ui))}>
        <header className="mn-top">
          <h1><Logo /></h1>
          <div className="mn-me">
            {me.link && <CoinCount n={me.coins} tok={me.tok} />}
            {me.link && <button type="button" className="me-b" aria-current={tab === 'me' ? 'page' : undefined} onClick={() => go('me')}>
              <span><b>{who}</b><small>{safe ? (me.career ? <RankName rp={me.career.rp} /> : 'บัญชีของคุณ') : 'ผู้เยี่ยมชม แตะเพื่อผูกบัญชี'}</small></span>
              <LevelBar exp={me.exp} />
            </button>}
            <LangButton />
            <FullscreenButton />
          </div>
        </header>

        {tab === 'set' && <Settings s={settings} onS={onSettings} />}
        {tab === 'rank' && <CareerTab c={me.career ?? null} name={who} />}
        {tab === 'kit' && <Wardrobe me={me} live={setTried} />}
        {tab === 'me' && me.link && <AccountPane jobs={<><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></>} key={me.link.user + String(me.link.google)} name={who} link={me.link} onName={(n) => me.rename?.(n)} onDone={(r) => me.linked?.(r)} onOut={() => me.leave?.()} />}

        {tab === 'play' && queue?.on && <div className="mn-body"><Queueing q={queue} name={who} look={look} /></div>}
        {gift && <Gift box={gift} me={me.avatar} live={setTried} />}
        {tab === 'play' && !queue?.on && !gift && (
          <div className="mn-body">
            {me.link && <aside className="mn-side"><LevelBar exp={me.exp} wide /><Jobs day={me.day} onClaim={(i) => me.claim?.(i)} /></aside>}
            <div className="pb">
              <div className="gm" role="group" aria-label="สนาม">
                {GAMES.map(([k, l, d]) => <button key={k} type="button" data-nav aria-pressed={game === k} onClick={() => (ui.select(), setGameS(k), keep('game', k))}><Scene k={k} /><b>{l}</b><span>{d}</span></button>)}
              </div>
              <div className="tt">
                {!me.name && mode === 'bots' && <Option name="ชื่อในเกม"><input id="solo-name" className="fld" aria-label="ชื่อในเกม" value={name} maxLength={18} style={{ textAlign: 'center' }} onChange={(e) => (setName(e.target.value), keep('name', e.target.value))} /></Option>}
                <Choice name="เล่นกับ" list={modes} value={mode} onChange={(v) => (setModeS(v), keep('mode', v))} />
                {free && mode !== 'friends' && <Choice name="ไปกัน" list={[[1, 'คนเดียว'], [2, 'สองคน'], [4, 'สี่คน']]} value={squad} onChange={(v) => (setSquadS(v), keep('squad', v))} />}
                {free && mode === 'online' && squad > 1 && <Choice name="เพื่อนร่วมเรือ" list={[[1, 'สุ่มหาให้'], [0, 'ไปเท่าที่มี']]} value={fill ? 1 : 0} onChange={(v) => (setFill(!!v), keep('fill', !!v))} />}
                <Choice name="มุมมองทั้งห้อง" list={VIEWS} value={view} onChange={(v) => (setViewS(v), keep('view', v))} />
                {mode === 'bots' && <Choice name={zom ? 'ความโหด' : 'บอทเก่ง'} list={LEVELS} value={level} onChange={(v) => (setLevelS(v), keep('level', v))} />}
                {mode === 'bots' && !zom && <Choice name="อากาศ" list={SKIES} value={weather} onChange={(v) => (setWeatherS(v), keep('weather', v))} />}
                {mode === 'friends' && onCode && (
                  <form style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, margin: '10px 0' }} onSubmit={(e) => { e.preventDefault(); if (code.length >= 4) onCode(code); }}>
                    <input id="room-code" className="fld" aria-label="รหัสห้องของเพื่อน" placeholder="มีรหัสห้องแล้ว พิมพ์ที่นี่" value={code} maxLength={8} autoComplete="off" onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
                    <button type="submit" className="sub" disabled={!connected || code.length < 4 || partyBusy}>เข้าห้อง</button>
                  </form>
                )}
                <p className={`mn-note ${net && (mode === 'online' ? queue?.error : partyError) ? 'bad' : ''}`} style={{ margin: '8px 0' }}>{(net ? (mode === 'online' ? queue?.error : partyError) || (connected ? '' : 'กำลังต่อเซิร์ฟเวอร์') : '') || about}</p>
              </div>
              <button type="button" className="go" data-nav disabled={net && (!connected || partyBusy)} onClick={start}>
                <b>{mode === 'friends' ? (partyBusy ? 'กำลังเปิดห้อง' : 'เหมาลำไปกับเพื่อน') : mode === 'online' ? 'หาเที่ยวเรือ' : 'ออกเรือ'}</b>
                <em>{zom ? (mode === 'friends' ? `สูงสุด ${DEAD.friends} คน` : 'ทีม 4 คน') : mode === 'friends' ? 'สูงสุด 16 คน' : tdm ? `${TDM.side} ต่อ ${TDM.side}` : squad > 1 ? `ทีมละ ${squad} คน` : 'เดี่ยว'}</em>
              </button>
            </div>
          </div>
        )}
        <Hull>
          <nav className="mn-tabs" aria-label="เมนูหลัก">
            {tabs.map(([k, l]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{l}</button>)}
          </nav>
        </Hull>
      </div>
    </>
  );
}
/** friends on the quay: a woman with a pony tail in sand, a man in navy, a woman in a red hood */
const MATES = [{ sex: 1, skin: 2, hair: 5, tint: 1, outfit: 1, hat: 0, gun: 0, face: 1 }, { sex: 0, skin: 4, hair: 0, tint: 0, outfit: 4, hat: 1, gun: 0, face: 2 }, { sex: 1, skin: 1, hair: 3, tint: 2, outfit: 6, hat: 0, gun: 0, face: 4 }].map((a) => packLook(a as Parameters<typeof packLook>[0]));

/** Small painted pictures for the three games. */
function Scene({ k }: { k: 'br' | 'tdm' | 'zom' }) {
  if (k === 'br') return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path fill="#f2c979" d="M0 0h190v158H0z" /><path fill="#e9a65c" d="M0 0h190v34C120 52 60 26 0 46z" />
      <path fill="#47606b" d="M190 0v62c-34 8-66-4-92-20 20-2 24-14 14-22 12 0 16-12 8-20z" /><path fill="#5d7884" d="M190 0v40c-20 6-44 0-58-14 12-2 12-16 4-26z" />
      <path stroke="#9fb8bf" strokeWidth="2" d="M128 52l-12 34m28-30l-12 36m28-34l-12 34m28-36l-12 36" />
      <path fill="#7d8f76" d="M20 86c2-26 8-44 16-46 10 0 10 22 16 24 6 0 6-12 12-12 8 2 8 22 10 34z" /><path fill="#5f7463" d="M36 40c10 0 10 22 16 24 6 0 6-12 12-12 8 2 8 22 10 34H50c0-18-6-34-14-46z" />
      <path fill="#2c7a87" d="M0 84h190v74H0z" /><path fill="#3b93a0" d="M0 84h190v7c-60 8-120-6-190 2z" />
      <path fill="#cf4630" d="M44 104c26 10 66 8 92-8l8-6c-2 14-10 24-20 26H68c-12 0-20-4-24-12z" /><path stroke="#f8efd9" strokeWidth="2.500" fill="none" d="M46 106c26 9 62 8 88-6" />
      <path stroke="#3a2a1c" strokeWidth="3" d="M56 104L28 118" /><path fill="#0e3036" d="M80 100c0-10 3-14 7-14s6 5 6 14zm20 0c0-9 3-13 7-13s6 5 5 12z" />
    </svg>
  );
  if (k === 'tdm') return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path fill="#d9502f" d="M0 0h118L72 158H0z" /><path fill="#2f6fb5" d="M118 0h72v158H72z" /><path fill="#f8efd9" d="M113 0h10L77 158H67z" />
      <path fill="#a83a22" d="M10 70h52v24H10zm12-20h38v18H22z" /><path fill="#1f5490" d="M126 66h54v24h-54zm4-20h38v18h-38z" />
      <path stroke="#7e2a17" strokeWidth="2" d="M27 70v24m17-24v24M34 50v18m13-18v18" /><path stroke="#163e6d" strokeWidth="2" d="M144 66v24m18-24v24M142 46v18m13-18v18" />
    </svg>
  );
  return (
    <svg viewBox="0 0 190 158" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path fill="#1c2f3d" d="M0 0h190v158H0z" /><circle cx="138" cy="36" r="22" fill="#d9e2c4" /><circle cx="130" cy="30" r="5" fill="#b9c6a4" /><circle cx="146" cy="44" r="4" fill="#b9c6a4" />
      <path fill="#101d26" d="M0 92V56h26v-16h24v24h18V46h30v30h20V58h28v24h22V64h22v94H0z" /><path fill="#f4b833" d="M32 50h6v8h-6zm44 10h7v9h-7zm54 12h6v8h-6z" />
      <path fill="#4a6b3c" d="M40 158c-2-26 0-40 8-44-4-10 8-16 13-7 3 6 0 10-3 12 8 4 13 0 24-6l3 6c-10 7-16 12-20 13l2 26zm76 0c2-20-2-34-10-40l-18 2v-6l18-4c-2-9 9-14 13-5 3 7-1 10-4 12 9 6 11 20 10 41z" />
    </svg>
  );
}
