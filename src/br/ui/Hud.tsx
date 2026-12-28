import { useEffect, useRef, useState, type CSSProperties, type ReactNode, useSyncExternalStore } from 'react';
import type { Reward } from '../shared/rank';
import { RankLine } from './Career';
import { Bomb, ChevronsUp, Cloud, CloudRainWind, Crosshair, Flag, Flame, House, Mic, MicOff, RotateCcw, Volume2, Zap } from 'lucide-react';
import { GUNS, THROWN, itemName, type ItemId } from '../shared/items';
import { MODE } from '../shared/sim';
import type { BrHud, BrResult, FeedItem } from '../client/BrGame';
import { chat } from '../client/chat';
import { label, usePrefs, type BrKey } from '../client/prefs';
import { ui } from '../client/uiSound';
import { ItemIcon } from './ItemIcon';
import { GearRow, Hull, Lv, levelOf } from './Vitals';
/** frag, smoke, fire, flash */
export const NADE_ICON = [Bomb, Cloud, Flame, Zap] as const;

const css = (v: Record<string, string | number>) => v as CSSProperties;
const K = ({ k }: { k: BrKey }) => <kbd>{label(k)}</kbd>;
const clock = (t: number) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.max(0, Math.ceil(t)) % 60).padStart(2, '0')}`;

const DIRS = ['เหนือ', 'ตอ.เหนือ', 'ตะวันออก', 'ตอ.ใต้', 'ใต้', 'ตต.ใต้', 'ตะวันตก', 'ตต.เหนือ'];
/** Round chart with a brass ring: north stays up, the notch shows where you look. */
export function Dial({ h, children, say, bare }: { h: BrHud; children: ReactNode; say: boolean; bare?: boolean }) {
  const deg = ((((-h.yaw * 180) / Math.PI) % 360) + 360) % 360;
  const safeDeg = h.storm?.safeYaw !== undefined ? ((((-h.storm.safeYaw * 180) / Math.PI) % 360) + 360) % 360 : null;
  return (
    <div className={bare ? 'di bare' : 'di'}>
      {children}
      <svg viewBox="-100 -100 200 200" aria-hidden>
        <circle r="97" fill="none" stroke="#f4d88c" strokeOpacity=".58" strokeWidth="1.1" />
        <circle r="91.5" fill="none" stroke="#f8efd9" strokeOpacity=".22" strokeWidth=".75" strokeDasharray="1.8 4.8" />
        {Array.from({ length: 24 }, (_, i) => i % 6 ? <line key={i} y1="-97" y2="-93" transform={`rotate(${i * 15})`} stroke="#f8efd9" strokeOpacity=".38" strokeWidth=".9" /> : i > 0 ? <path key={i} d="M0 -98.5L2.8 -94.5L0 -90.5L-2.8 -94.5Z" transform={`rotate(${i * 15})`} fill="#f4b833" fillOpacity=".9" /> : null)}
        {safeDeg !== null && <g transform={`rotate(${safeDeg})`}><path d="M0 -104L5.5 -91L0 -94.5L-5.5 -91Z" fill="#4ae894" stroke="#062217" strokeWidth="1.2" /></g>}
        <g transform={`rotate(${deg})`}><path d="M0 0L-30 -90A95 95 0 0 1 30 -90Z" fill="#f8efd9" fillOpacity=".14" /><path d="M0 -106L6.2 -93L0 -96L-6.2 -93Z" fill="#f4b833" stroke="#071b1f" strokeOpacity=".55" strokeWidth="1" /></g>
      </svg>
      <i className="di-n">น</i>
      {say && <u className="num">{DIRS[Math.round(deg / 45) % 8]} {Math.round(deg) % 360}°</u>}
    </div>
  );
}
/** What the monsoon is doing, in one line under the dial. */
export function StormLine({ h }: { h: BrHud }) {
  const s = h.storm;
  if (!s || h.phase === 'lobby' || h.phase === 'sail') return null;
  const more = s.next.length - 2;
  return (
    <div className={`sm ${s.next.length ? 'near' : ''}`}>
      <CloudRainWind size={20} />
      {s.last < 1 ? <span><b>เขตสุดท้าย</b> ฝนล้อมเข้ามา <b className="num">{clock(s.t)}</b></span>
        : s.phase > 5 ? <span>เหลือเขตเดียว ฝนล้อมใน <b className="num">{clock(s.t - 62)}</b></span>
          : s.next.length ? <span>ฝนเข้าใน <b className="num">{clock(s.t)}</b><em>{s.next.slice(0, 2).map((n, i) => <span key={n}>{i > 0 && ', '}<span>{n}</span></span>)}{more > 0 ? ` +${more}` : ''}</em></span>
            : <span>ประกาศพายุใน <b className="num">{clock(s.t)}</b><em>ยังแห้งอยู่ {s.open} เขต</em></span>}
    </div>
  );
}
/** Only when it concerns the ground under your feet. */
export function StormAlert({ h }: { h: BrHud }) {
  const s = h.storm;
  if (!s || h.phase !== 'play' || h.mode !== MODE.ground) return null;
  const dist = s.safeDist && s.safeDist > 15 ? ` • เขตปลอดภัย ${Math.round(s.safeDist)} ม.` : '';
  if (s.over) return <div className="sa bad"><b>{s.roof ? <><House size={16} /> ใต้หลังคา • ลดดาเมจพายุ 50%{dist}</> : <>อยู่ในพายุ • รีบหนีเข้าเขตปลอดภัย{dist}</>}</b></div>;
  if (s.soon) return <div className="sa"><b>{`พายุกำลังเข้า ${s.here}`} • <span className="num">{clock(s.t)}</span>{dist}</b></div>;
  return null;
}

/** A torn ferry ticket: who is left, and how many you sent home. */
export function MatchLine({ h, feed, show }: { h: BrHud; feed: FeedItem[]; show: boolean }) {
  const you = h.field?.list.find((q) => q.you);
  const cell = (n: ReactNode, t: string) => <span><b className="num">{n}</b>{t}</span>;
  return (
    <>
      <div className="tk">
        <div>{h.zom ? cell(h.zom.al, 'ผู้ติดเชื้อ') : you ? cell(h.field!.list.length, 'คน') : cell(h.alive, 'ผู้รอดชีวิต')}{!h.zom && !you && h.team.length > 0 && cell(h.teams, 'ทีม')}</div>
        <i className="tk-gem" aria-hidden />
        <div>{you ? <>{cell(you.k, 'กำจัด')}{cell(you.d, 'ถูกกำจัด')}</> : cell(h.kills, 'กำจัด')}</div>
      </div>
      {show && feed.map((f) => (
        <div key={f.id} className={`fe ${f.mine === 1 ? 'me' : f.mine === 2 ? 'hurt' : ''}`}>
          {f.a && <b>{f.a}</b>}
          <span>{f.i ? <ItemIcon id={f.i} /> : f.w || 'กำจัด'}{f.head && <Crosshair size={15} aria-label="เข้าหัว" />}{f.knock && 'ล้ม'}</span>
          <b className="v">{f.v}</b>
        </div>
      ))}
    </>
  );
}

export function Squad({ h, touch, onMic }: { h: BrHud; touch?: boolean; onMic?: () => void }) {
  return (
    <>
      {h.team.map((m, i) => (
        <div key={m.idx} className={`sqm ${m.dead ? 'gone' : m.knock ? 'down' : ''}`}>
          <em className="num">{i + 2}</em><b>{m.talk && <Volume2 size={16} aria-label="กำลังพูด" />}{m.name}</b><span>{m.dead ? '' : m.knock ? 'ล้ม' : `${Math.round(m.dist)} ม.`}</span>
          {!m.dead && <i style={css({ '--v': `${m.hp}%` })} />}
        </div>
      ))}
      {h.mic && (
        <button
          type="button"
          className={`sqm-mic ${h.mic.on ? (h.mic.live ? 'on live' : 'on') : 'off'}`}
          onClick={onMic}
          title="เปิด-ปิดไมค์ทีม"
        >
          {h.mic.on ? <Mic size={15} /> : <MicOff size={15} />}
          <span>{h.mic.state === 'asking' ? 'กำลังขอสิทธิ์ไมค์...' : h.mic.on ? 'ไมค์เปิด' : 'ไมค์ปิด'}</span>
          {!touch && <kbd>{label('talk')}</kbd>}
        </button>
      )}
    </>
  );
}
export function Health({ h }: { h: BrHud }) {
  return (
    <div className={`vt ${h.hp < 30 ? 'low' : ''}`}>
      <div className="vt-g"><GearRow h={h} /></div>
      <b className="num">{Math.ceil(h.hp)}</b>
      <Hull h={h} />
    </div>
  );
}

const SLOT = ['gun1', 'gun2', 'gun3'] as const;
const ROUND = 'M0 14V4.500C0 2 1.200 .400 2.200 0C3.200 .400 4.400 2 4.400 4.500V14Z';
/** The magazine laid out round by round; long belts are shown thirty at a time. */
function Rounds({ n, max }: { n: number; max: number }) {
  const c = Math.min(30, max);
  const w = c > 12 ? 6.200 : 9;
  const left = Math.ceil((n / max) * c);
  return <svg className={`mg ${n <= Math.ceil(max * 0.2) ? 'few' : ''}`} viewBox={`0 0 ${c * w} 15`} style={{ width: c * w * 1.25 }} aria-hidden>{Array.from({ length: c }, (_, i) => <path key={i} d={ROUND} transform={`translate(${(c - 1 - i) * w} .500)`} className={i < left ? 'in' : ''} />)}</svg>;
}
/** The weapon in hand, drawn large with nothing around it, over a row of what else is carried. */
export function Weapon({ h }: { h: BrHud }) {
  const g = h.cur < 3 ? h.guns[h.cur] : null;
  const auto = !!g && GUNS[g.id].auto && !h.semi;
  return (
    <div className={`wp ${h.fpp ? 'eye' : ''}`}>
      <div className="wp-t">
        <span>{g ? GUNS[g.id].name : h.tool ? itemName(h.tool) : 'มือเปล่า'}</span>
        {g && <em>{auto ? 'ยิงรัว' : 'ทีละนัด'}<svg viewBox="0 0 20 15" aria-hidden>{(auto ? [0, 7, 14] : [7]).map((x) => <path key={x} d={ROUND} transform={`translate(${x} .500)`} className="in" />)}</svg></em>}
        {g && g.scope > 2 && <em>กล้อง {g.scope}x</em>}
      </div>
      <div className="wp-m">
        {h.fpp ? null /* it is in the hands already */ : g ? <ItemIcon id={g.id} big /> : h.tool ? <ItemIcon id={h.tool} /> : null}
        {g && <p className={g.mag <= Math.ceil(g.max * 0.2) ? 'few' : ''}><b key={g.mag} className="num kick">{g.mag}</b><u className="num">{g.reserve}</u></p>}
      </div>
      {g && <Rounds n={g.mag} max={g.max} />}
      <div className="wp-s">
        {h.guns.map((q, i) => <span key={i} className={`${h.cur === i ? 'on' : ''} ${q ? '' : 'no'}`}><small>{label(SLOT[i])}</small>{q && <ItemIcon id={q.id} />}{q && h.cur !== i && <b className="num">{q.mag}</b>}</span>)}
        <span className={`${h.cur === 3 ? 'on' : ''} ${h.tool ? '' : 'no'}`}><small>{label('holster')}</small>{h.tool && <ItemIcon id={h.tool} />}</span>
      </div>
    </div>
  );
}
/** What is within reach of the hand: food, medicine and things to throw, by key. */
export function Belt({ h }: { h: BrHud }) {
  const n = (i: ItemId) => h.inv.find((v) => v.item === i)?.n ?? 0;
  const kit = ([['snack', h.sip ? 'coconut' : 'skewer'], ['gauze', 'gauze'], ['firstaid', 'firstaid'], ['inhaler', 'inhaler'], ['tape', 'tape']] as Array<[BrKey, ItemId]>).filter(([, i]) => n(i) > 0);
  if (!kit.length && !h.nades.length) return null;
  return (
    <div className="bl">
      {kit.map(([k, i]) => <span key={i} title={itemName(i)}><ItemIcon id={i} /><b className="num">{n(i)}</b><small>{label(k)}</small></span>)}
      {h.nades.map((q) => <span key={q.kind} className={h.nade === q.kind ? 'on' : ''} title={itemName(THROWN[q.kind])}><ItemIcon id={THROWN[q.kind]} /><b className="num">{q.n}</b><small>{h.nade === q.kind ? label('frag') : label('nade')}</small></span>)}
    </div>
  );
}
export function CarPanel({ c, touch }: { c: NonNullable<BrHud['car']>; touch: boolean }) {
  return (
    <div className="ca">
      <p>{c.name}<span>{c.place}</span></p>
      <div className="ca-v"><b className="num">{c.kmh}</b><span>กม./ชม.</span></div>
      <i className={c.hp < 32 ? 'low' : ''} style={css({ '--v': `${c.hp}%` })} />
      {!touch && <div className="ca-k"><span><K k="interact" />ลงรถ</span><span><K k="prone" />ย้ายที่นั่ง</span>{c.seat === 0 && !c.boat && <span><K k="jump" />เบรกมือ</span>}</div>}
    </div>
  );
}
/** Bottom strip on phones: magazine, gear and the hull between the thumbs. */
export function TouchVitals({ h }: { h: BrHud }) {
  const g = h.cur < 3 ? h.guns[h.cur] : null;
  return (
    <div className={`tv ${h.hp < 30 ? 'low' : ''}`}>
      <div className="tv-r">
        <span className="vt-g"><GearRow h={h} /></span>
        {g ? <p className={g.mag <= Math.ceil(g.max * 0.2) ? 'few' : ''}><b className="num">{g.mag}</b><u className="num">{g.reserve}</u></p> : <span>{h.tool ? itemName(h.tool) : 'มือเปล่า'}</span>}
      </div>
      <div className="tv-h"><Hull h={h} slim /><b className="num">{Math.ceil(h.hp)}</b></div>
      <i className={`tv-w ${h.spent ? 'out' : ''} ${h.wind < 0.97 ? 'on' : ''}`}><u style={{ transform: `scaleX(${h.wind})` }} /></i>
    </div>
  );
}

export function HitMark({ k }: { k: 'hit' | 'head' | 'kill' }) {
  const c = k === 'kill' ? '#ff6b4d' : k === 'head' ? '#f4b833' : '#ffffff';
  return (
    <div className={`hk ${k}`}>
      <svg viewBox="-20 -20 40 40">
        {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a})`} d={k === 'kill' ? 'M0 -7L2.600 -18H-2.600Z' : 'M0 -7L1.800 -14.500H-1.800Z'} fill={c} stroke="#0b2327" strokeOpacity=".6" strokeWidth="1" />)}
        {k !== 'hit' && <circle r={k === 'kill' ? 4 : 3} fill="none" stroke={c} strokeWidth="1.600" />}
      </svg>
    </div>
  );
}
/** Crisp directional pointer toward incoming fire; world-tracked and distinguishes direct hits from near-misses. */
export function HurtArc({ a, d, near }: { a: number; d: number; near?: boolean }) {
  const w = near ? 4.5 : 5.5 + Math.min(10, d * 0.18);
  return (
    <div className="hz" style={{ opacity: near ? 0.8 : 1 }}>
      <svg viewBox="-100 -100 200 200" style={{ transform: `rotate(${(a * 180) / Math.PI}deg)` }}>
        {near ? (
          <>
            <path d="M-14 -82L0 -93L14 -82" fill="none" stroke="#181208" strokeOpacity=".55" strokeWidth={w * 0.95} strokeLinejoin="round" strokeLinecap="round" />
            <path d="M-14 -82L0 -93L14 -82" fill="none" stroke="#ffe096" strokeWidth={w * 0.48} strokeLinejoin="round" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M-20 -77L0 -95L20 -77L0 -84Z" fill="#ff3b22" fillOpacity=".92" stroke="#220300" strokeOpacity=".75" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-22 -76L0 -95L22 -76" fill="none" stroke="#ff7a59" strokeOpacity=".65" strokeWidth={w * 0.22} strokeLinejoin="round" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
export function KillLine({ n, head, d, kills }: { n: string; head: boolean; d: number; kills: number }) {
  const extra = [head && 'เข้าหัว', d >= 150 && 'ยิงไกล', d <= 6 && 'ประชิดตัว'].filter(Boolean).join(' ');
  return (
    <div className="kl"><div>
      <div className="hd">กำจัด <b>{n}</b></div>
      <p>{extra && <b>{extra} </b>}{d} ม. • กำจัดแล้ว {kills} คน</p>
    </div></div>
  );
}
export const Progress = ({ v, text }: { v: number; text: string }) => (
  <div className="rg"><svg viewBox="-20 -20 40 40" aria-hidden><circle r="15" fill="none" stroke="#0b2327" strokeOpacity=".6" strokeWidth="6" /><circle r="15" fill="none" stroke="#f4b833" strokeWidth="4" strokeDasharray={`${v * 94.300} 95`} transform="rotate(-90)" strokeLinecap="round" /></svg>{text}</div>
);

/** Things on the ground, laid out as a strip: the first one is what the key picks up. */
export function Pickups({ h }: { h: BrHud }) {
  const car = !h.helpNear && h.carNear && (!h.near.length || h.near[0].d > 1.1);
  const top = h.near[0];
  return (
    <div className="pk">
      {h.helpNear && <div className="on help"><K k="interact" />กดค้างเพื่อช่วย {h.helpNear}</div>}
      {car && <div className="on"><K k="interact" />{h.carNear}</div>}
      {!h.helpNear && !car && top && <div className="on"><K k="interact" /><ItemIcon id={top.item} /><span>{top.name}</span><Lv n={levelOf(top.item)} />{top.n > 1 && <b className="num">{top.n}</b>}{top.better && levelOf(top.item) > 0 && <em><ChevronsUp size={17} />ดีกว่าที่ใส่อยู่</em>}</div>}
      {h.near.length > (car || h.helpNear ? 0 : 1) && <div className="pk-s">{h.near.slice(car || h.helpNear ? 0 : 1, 7).map((n) => <span key={n.id} title={n.name} className={n.better && levelOf(n.item) ? 'up' : ''}><ItemIcon id={n.item} />{n.n > 1 && <b className="num">{n.n}</b>}<Lv n={levelOf(n.item)} /></span>)}</div>}
    </div>
  );
}
/** Key list for the first minutes; it leaves by itself. */
export function Hints({ h }: { h: BrHud }) {
  const [t0] = useState(() => performance.now());
  const old = performance.now() - t0 > 150_000;
  const rows: Array<[BrKey[], string]> = [[['bag'], 'กระเป๋า'], [['map'], 'แผนที่'], ...(h.fpp ? [] : [[['view'], 'สลับไหล่กล้อง'] as [BrKey[], string]]), [['leanL', 'leanR'], 'เอียงตัว'], [['crouch'], 'ย่อ'], [['prone'], 'หมอบ']];
  if (h.team.length) rows.push([['ping'], 'ชี้เป้าให้ทีม']);
  if (h.mic) rows.push([['talk'], 'เปิด-ปิดไมค์ทีม'], ...(chat.on() ? [[['chat'], 'พิมพ์คุยกับทีม'] as [BrKey[], string]] : []));
  return <div className="hint" style={{ opacity: old || h.near.length || h.ads ? 0 : 0.92 }}>{rows.map(([k, t]) => <div key={t}><span>{k.map((x) => <K key={x} k={x} />)}</span><span>{t}</span></div>)}</div>;
}
export function Down({ k, touch, onGiveUp }: { k: NonNullable<BrHud['knocked']>; touch: boolean; onGiveUp: () => void }) {
  return (
    <div className="dw">
      <div className="hd">คุณล้มลง</div>
      <div style={{ fontSize: 18 }}>{k.revive ? 'เพื่อนกำลังช่วยคุณ' : 'คลานเข้าหาที่กำบัง รอเพื่อนมาช่วย'}</div>
      <i style={css({ '--v': `${k.revive ? k.revive * 100 : k.hp}%`, '--c': k.revive ? 'var(--team)' : 'var(--hot)' })} />
      {touch ? <button type="button" className="sub" onPointerDown={onGiveUp}>ยอมแพ้</button> : <span style={{ fontSize: 16 }}>กด <K k="holster" /> เพื่อยอมแพ้</span>}
    </div>
  );
}

/** Before the engines start: a boarding pass with the minute hand on it. */
export function Countdown({ h, online, children }: { h: BrHud; online: boolean; children?: ReactNode }) {
  const n = h.countdown;
  useEffect(() => {
    if (n > 0 && n <= 10) ui.tick(n <= 3);
  }, [n]);
  return (
    <div className="cd">
      <div className="cd-t"><p>เรือออกใน</p><b key={n} className="num">{n}</b><p>วินาที</p></div>
      <div className="cd-i">
        <p>{h.field || h.zom ? 'รอคนครบ' : 'จุดขึ้นฝั่ง'}</p>
        <div className="hd">{h.field ? 'สนามบังเกอร์' : h.zom ? 'เมืองมรณะ' : h.land.pick >= 0 ? h.land.name : 'ยังไม่ได้เลือก คนเรือจะเลือกให้'}</div>
        <p>{h.alive} คนที่ท่าเรือ{online ? ' ที่ว่างเติมด้วยบอท' : ''}</p>
        <div className="bt">{children}</div>
      </div>
    </div>
  );
}
/** On the water: how far to the beach. */
export function Landfall({ h, touch, total }: { h: BrHud; touch: boolean; total: number }) {
  const k = Math.min(1, Math.max(0, 1 - h.land.sail / Math.max(1, total)));
  return (
    <div className="lf">
      <div className="lf-w"><u style={{ width: `${k * 100}%` }} /><svg viewBox="0 0 60 26" style={{ left: `${k * 100}%` }} aria-hidden><path d="M2 10c14 6 34 5 46-3l9-6c-1 10-6 17-14 18H18C10 19 4 16 2 10z" fill="#cf4630" /><path d="M4 11c14 6 33 5 45-3" stroke="#f8efd9" strokeWidth="2" fill="none" /><path d="M8 11L-2 22" stroke="#6f4527" strokeWidth="2.500" /></svg><Flag size={22} /></div>
      <p>ถึงฝั่งใน <b className="num">{Math.ceil(h.land.sail)}</b> วินาที <span>{touch ? 'แตะปุ่มลงเรือเพื่อกระโดดน้ำก่อนได้' : <><K k="interact" />กระโดดลงน้ำก่อนได้</>}</span></p>
    </div>
  );
}

/** Name board of the place, shown while the boats run in. */
export function TitleCard({ lines }: { lines: string[] }) {
  const [bye, setBye] = useState(false);
  useEffect(() => {
    const b = window.setTimeout(() => setBye(true), 6800);
    return () => clearTimeout(b);
  }, []);
  return <div className={`tc ${bye ? 'bye' : ''}`}><div className="hd">{lines[0]}</div><i /><p>{lines.slice(1).filter(Boolean).map((l) => <span key={l}>{l}</span>)}</p></div>;
}

/** One thing worth trying next time, read off how the match ended. */
function advice(r: BrResult): string {
  if (r.win) return '';
  if (r.by?.how === 'พายุ') return 'เปิดแผนที่ก่อนพายุเข้า แล้วย้ายไปเขตที่ยังแห้ง';
  if (r.time < 150) return 'รอบหน้าเลือกจุดขึ้นฝั่งที่คนน้อย แล้วเก็บปืนกับเกราะให้ครบก่อน';
  if (r.by?.head) return 'สวมหมวกไว้เสมอ โดนยิงหัวแล้วยังมีโอกาสรอด';
  if (r.by && r.by.dist > 120) return 'ข้ามที่โล่งให้วิ่งซิกแซก และหาที่กำบังทุกช่วง';
  return r.kills ? 'ยิงเสร็จแล้วย้ายที่ คนอื่นได้ยินเสียงปืนของคุณ' : 'หมอบในหญ้าแล้วรอให้เขาเดินมาใกล้ก่อนยิง';
}

/** After the match: the ticket for the last boat, stamped or not. */
export function Result({ r, name, team, zom = 0, field, reward, room, online, onAgain, onLeave, onWatch }: { r: BrResult; name: string; team: boolean; /** stages of the overrun town, 0 elsewhere */ zom?: number; field?: BrHud['field']; reward: Reward | null | undefined; room: boolean; online: boolean; onAgain: () => void; onLeave: () => void; onWatch?: () => void }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    // figures count up together, quickly
    const t0 = performance.now();
    let id = 0;
    const f = () => {
      const v = Math.min(1, (performance.now() - t0) / 900);
      setK(1 - (1 - v) ** 3);
      if (v < 1) id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, []);
  const n = (v: number) => Math.round(v * k);
  void online;
  const draw = field && field.red === field.blue;
  const good = !!r.win && !draw;
  const head = zom ? (r.win ? 'รอดถึงเช้า' : 'เมืองนี้กลืนทีมคุณไป') : field ? (draw ? 'เสมอ' : r.win ? 'ฝั่งคุณชนะ' : 'ฝั่งคุณแพ้') : r.win ? (team ? 'ทีมคุณได้ที่นั่งเที่ยวสุดท้าย' : 'คุณได้ที่นั่งเที่ยวสุดท้าย') : 'พลาดเรือเที่ยวสุดท้าย';
  const stamp = field ? (draw ? 'เสมอ' : good ? 'ชนะ' : 'แพ้') : zom ? (good ? 'รอดถึงเช้า' : 'พ่ายแพ้') : good ? 'ผู้รอดชีวิต' : 'ไม่รอด';
  return (
    <div className="rs fd">
      <div className={`tt-k ${good ? 'win' : ''}`}>
        <section>
          <header><span>Silent Isle: Survivors • เกาะคุ้งลม</span><span>{name}</span></header>
          <div className="hd">{head}</div>
          {!good && !field && !zom && r.by && (r.by.name || r.by.how) && <p className="tt-by">{r.by.name && r.by.how ? `โดย ${r.by.name} ด้วย ${r.by.how} ระยะ ${r.by.dist} ม.${r.by.head ? ' เข้าหัว' : ''}` : r.by.name || r.by.how}</p>}
          <div className="tt-p">
            {field ? <><b className="num">{field.side ? field.blue : field.red}</b><span className="num">ต่อ {field.side ? field.red : field.blue}</span></> : zom ? <><b className="num">{r.place}</b><span>{`จาก ${zom} ด่าน`}</span></> : <><b className="num">{r.place}</b><span>{team ? `จาก ${r.total} ทีม` : `จาก ${r.total} คน`}</span></>}
            <em className={good ? 'ok' : ''}>{stamp}</em>
          </div>
          <dl>
            <div><dt>กำจัด</dt><dd className="num">{n(r.kills)}</dd></div>
            <div><dt>ยิงหัว</dt><dd className="num">{n(r.hs)}</dd></div>
            <div><dt>ดาเมจ</dt><dd className="num">{n(r.dmg)}</dd></div>
            {field && <div><dt>ถูกกำจัด</dt><dd className="num">{field.list.find((q) => q.you)?.d ?? 0}</dd></div>}
            <div><dt>{field ? 'เวลาเล่น' : 'เวลาอยู่รอด'}</dt><dd className="num">{Math.floor(n(r.time) / 60)}:{String(n(r.time) % 60).padStart(2, '0')}</dd></div>
          </dl>
        </section>
        <aside>
          <div className="tt-g">
            {reward ? <><p>รางวัลจากแมตช์</p><b className="num">+{n(reward.sp)}</b><span>เหรียญ</span><b className="num">+{n(reward.exp)}</b><span>EXP</span></> : reward === undefined ? <p>กำลังคำนวณรางวัล...</p> : <p>ยังไม่ได้รับรางวัลในแมตช์นี้</p>}
            {!!reward?.tok && <strong>{`ได้เหรียญผู้รอด ${reward.tok} เหรียญ แลกของพิเศษได้ในร้านค้า`}</strong>}
            {!!reward?.up && <strong>{`เลเวลอัป ถึงเลเวล ${reward.level} รับเพิ่ม ${reward.prize} เหรียญ`}</strong>}
          </div>
          <i className="bars" aria-hidden />
        </aside>
      </div>
      {!field && !zom && !r.win && <p className="rs-t">{advice(r)}</p>}
      {reward?.ranked && <RankLine rp={reward.after ?? 0} change={reward.rp ?? 0} k={k} />}
      <div className="rs-b">
        <button type="button" className="go" onClick={() => (ui.deploy(), onAgain())}><b>{room ? 'กลับห้องเพื่อน' : 'เล่นอีกครั้ง'}</b><RotateCcw size={22} /></button>
        {onWatch && <button type="button" className="sub" onClick={onWatch}>ดูเพื่อนเล่น</button>}
        {!room && <button type="button" className="sub" onClick={onLeave}>กลับหน้าหลัก</button>}
      </div>
    </div>
  );
}

/** Pause: plain words, the match still visible behind. */
export function Pause({ field = false, onClose, onInvite, onPeople, onSettings, onLeave }: { field?: boolean; onClose: () => void; onInvite?: () => void; onPeople?: () => void; onSettings: () => void; onLeave: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <div className="pz">
      <button type="button" data-nav className="go" onClick={() => (ui.select(), onClose())}><b>เล่นต่อ</b></button>
      {onInvite && <button type="button" data-nav onClick={() => (ui.select(), onInvite())}>ชวนเพื่อน</button>}
      {onPeople && <button type="button" data-nav onClick={() => (ui.select(), onPeople())}>ปิดเสียงหรือบล็อก</button>}
      <button type="button" data-nav onClick={() => (ui.select(), onSettings())}>ตั้งค่า</button>
      {sure
        ? <div className="pz-q"><span>{field ? 'บอทจะเล่นแทนที่คุณ ออกเลยไหม' : 'ตัวละครจะตายทันที ออกเลยไหม'}</span><button type="button" className="sub" onClick={onLeave}>ออก</button><button type="button" className="sub" onClick={() => setSure(false)}>อยู่ต่อ</button></div>
        : <button type="button" data-nav onClick={() => (ui.back(), setSure(true))}>ออกจากแมตช์</button>}
    </div>
  );
}

export function Briefing({ pic, p, step, title, lines, map, out }: { pic: string; p: number; step: string; title: string; lines: string[]; map: HTMLCanvasElement | null; out: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!map || !box.current) return;
    const c = document.createElement('canvas');
    c.width = c.height = 1000;
    c.getContext('2d')!.drawImage(map, 0, 0, 1000, 1000);
    box.current.replaceChildren(c);
  }, [map]);
  return (
    <div className={`bf fd ${out ? 'out' : ''}`}>
      <div className="bf-pic" style={{ backgroundImage: `url(${pic})` }} />
      <div className="bf-sh" />
      {map && <div className="bf-map" ref={box} />}
      <div className="bf-txt">
        <h2>{title}</h2>
        <p>{lines[0]}</p>
        <p className="dim">{lines[1]}</p>
      </div>
      <div className="bf-step">{step}</div>
      <div className="bf-bar"><i style={{ width: `${Math.round(p * 100)}%` }} /></div>
    </div>
  );
}
const onSize = (f: () => void) => {
  window.addEventListener('resize', f);
  return () => window.removeEventListener('resize', f);
};
export function useHudVars(): CSSProperties {
  const p = usePrefs();
  // a low window (a laptop with its bars, half a screen) gets smaller plates instead of plates on top of each other
  const fit = useSyncExternalStore(onSize, () => Math.round(Math.max(0.68, Math.min(1, window.innerHeight / 690), Math.min(1.6, window.innerHeight / 900)) * 50) / 50);
  return css({ '--k': p.hudScale * fit, '--a': p.hudAlpha, '--m': p.miniSize });
}
