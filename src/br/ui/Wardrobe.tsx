import { useEffect, useRef, useState } from 'react';
import { Biohazard, Check, Coins, Gift, Lock } from 'lucide-react';
import { useLang } from '../../i18n';
import { FACE_COUNT, FEET, FINISHES, HAIRS, HATS, LEGS, OUTFITS, SHOP, SKINS, TINTS_HAIR, TOPS, levelOf, ownedAvatar, owns, packLook, type Avatar, type ShopItem, type ShopKind } from '../shared/avatar';
import { ui } from '../client/uiSound';
import { stageClose, stageSpin } from './Backdrop';
import { Doll, dollSpin } from './Doll';

export interface Locker {
  avatar: Avatar;
  bag: string[];
  coins: number;
  /** survivor tokens */
  tok?: number;
  exp: number;
  /** saves features and things already owned */
  wear(a: Avatar): void;
  /** resolves to an error text, or '' */
  buy(id: string): Promise<string>;
}
type Tab = 'body' | ShopKind;
const TABS: Array<[Tab, string]> = [['body', 'รูปร่าง'], ['outfit', 'ชุด'], ['hat', 'หมวกใส่เล่น'], ['gun', 'สีปืน']];
const money = (n: number) => n.toLocaleString('en-US');

/** Swatch that says what a thing looks like without a picture file. */
export function Swatch({ it }: { it: ShopItem }) {
  if (it.kind === 'gun') {
    const f = FINISHES[it.i];
    const body = 'M4 17h34l3-4h15v5h4v4H46l-3 3h-7l-3 10h-7l2-10H16L8 31H3z';
    if (f.id === 'candy') return <svg viewBox="0 0 64 40" aria-hidden><clipPath id="sw-candy"><path d={body} /></clipPath><path d={body} fill={f.c} /><g clipPath="url(#sw-candy)" stroke={f.c2} strokeWidth="3.400"><path d="M-4 40L16 4M6 40L26 4M16 40L36 4M26 40L46 4M36 40L56 4M46 40L66 4" /></g><path d={body} fill="none" stroke="#fff8ea" strokeWidth="1.600" strokeLinejoin="round" /></svg>;
    return <svg viewBox="0 0 64 40" aria-hidden><path d="M4 17h34l3-4h15v5h4v4H46l-3 3h-7l-3 10h-7l2-10H16L8 31H3z" fill={f.c} stroke={f.c2} strokeWidth="1.6" strokeLinejoin="round" /></svg>;
  }
  if (it.kind === 'hat') {
    const h = HATS[it.i];
    if (h.k > 5) return (
      <svg viewBox="0 0 64 40" aria-hidden>
        <path d="M14 24C16 10 26 2 38 3c10 1 15 8 16 17-6-6-9-7-13-6 3 3 5 6 5 10z" fill="#d3242d" /><path d="M41 14c-2 1-4 3-5 6M30 6c-3 2-6 6-7 10" stroke="#8d1219" strokeWidth="1.400" fill="none" strokeLinecap="round" />
        <rect x="10" y="22" width="40" height="8" rx="4" fill="#f6f1e6" /><circle cx="54.500" cy="22.500" r="4.600" fill="#f6f1e6" />
        <path d="M15 23c-3-1-5-4-5-6 3 0 5 1 6 4 0-3 2-6 5-6 0 4-2 7-6 8z" fill="#1f6b3a" /><circle cx="15.500" cy="24.500" r="2" fill="#c9202a" />
        {h.k === 7 && <path d="M16 31c4 2 8 0 14 0s10 2 14 0c0 5-6 9-14 9s-14-4-14-9z" fill="#ebe6da" />}
      </svg>
    );
    return (
      <svg viewBox="0 0 64 40" aria-hidden fill={h.c} stroke="rgb(248 239 217 / 0.5)" strokeWidth="1.2">
        {h.k === 0 && <path d="M20 8l24 24M44 8L20 32" stroke="rgb(248 239 217 / 0.5)" strokeWidth="3" />}
        {h.k === 1 && <path d="M14 26c0-12 8-18 18-18s16 7 16 17l12 4c0 3-14 3-22 1z" />}
        {h.k === 2 && <path d="M32 7c6 5 16 13 26 19-14 7-38 7-52 0C16 20 26 12 32 7zM32 7v24M32 7L18 30M32 7l14 23" />}
        {h.k === 5 && <path d="M4 29c5-4 10-5 13-6 0-10 6-15 15-15s15 5 15 15c3 1 8 2 13 6-9 5-47 5-56 0z" />}
        {h.k === 3 && <path strokeDasharray="3 2" d="M14 24C14 12 22 8 32 8s18 4 18 16c-10-5-26-5-36 0zm36 0l10 8-7-1-1 6z" />}
        {h.k === 4 && <path d="M14 30C12 14 22 6 32 6s20 8 18 24z" />}
      </svg>
    );
  }
  const o = OUTFITS[it.i];
  const s = 'rgb(248 239 217 / 0.35)';
  if (o.santa) return (
    <svg viewBox="0 0 64 64" aria-hidden>
      <path d="M18 7L5 23l6 5 9-10zM46 7l13 16-6 5-9-10z" fill="#d3242d" /><path d="M3 24l7.500 6 3-3.800L6 20zM61 24l-7.500 6-3-3.800L58 20z" fill="#f6f1e6" />
      <path d="M20 38h24l1 16h-9l-4-12-4 12h-9z" fill="#bd1e27" /><path d="M18 52h11v4H18zM35 52h11v4H35z" fill="#f6f1e6" /><path d="M18 56h10v6h-13zM36 56h10l3 6H36z" fill="#1b1a1b" />
      <path d="M19 6h26l1 19 4 17H14l4-17z" fill="#d3242d" /><path d="M30 8h4v32h-4zM13 39.500h38v5H13zM22 4.500h20v5.500H22z" fill="#f6f1e6" /><path d="M17.500 25h29v5h-29z" fill="#1b1a1b" /><path d="M28 24h8v7h-8zm2 2v3h4v-3z" fill="#e0ab3e" fillRule="evenodd" />
    </svg>
  );
  const sleeve = o.top.k === 4 ? null : o.top.k === 1 ? 'M18 7l-8 7 4 5 5-4zM46 7l8 7-4 5-5-4z' : 'M18 7L6 22l5 4 9-10zM46 7l12 15-5 4-9-10z';
  return (
    <svg viewBox="0 0 64 64" aria-hidden strokeWidth="1" stroke={s}>
      {sleeve && <path d={sleeve} fill={o.top.c} />}
      <path d="M19 6h8c1 4 9 4 10 0h8l1 26H18z" fill={o.top.c} />
      {o.top.c2 && <path d="M22 14l7 4-4 6zM36 11l6 7-7 3zM27 25l8-1-3 6z" fill={o.top.c2} stroke="none" />}
      <path d={o.legs.k === 2 ? 'M18 33h28l1 13H34l-2-7-2 7H17z' : 'M18 33h28l1 23h-9l-6-17-6 17h-9z'} fill={o.legs.c} />
      <path d="M16 57h10v5H13zM38 57h10l3 5H38z" fill={o.feet.c} />
    </svg>
  );
}

/** Character and shop in one: whatever is picked is worn by the figure at once, and only then paid for. */
export function Wardrobe({ me, live }: { me: Locker; live: (look: number) => void }) {
  useLang();
  const [tab, setTab] = useState<Tab>('body');
  const [v, setV] = useState<Avatar>(me.avatar);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const timer = useRef(0);
  const level = levelOf(me.exp).level;
  useEffect(() => {
    stageClose(tab === 'body' || tab === 'hat');
    return () => stageClose(false);
  }, [tab]);
  useEffect(() => live(packLook(v)), [v]); // eslint-disable-line react-hooks/exhaustive-deps
  // leaving the page puts back whatever was only tried on
  const last = useRef(me);
  last.current = me;
  useEffect(() => () => {
    clearTimeout(timer.current);
    live(packLook(last.current.avatar));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const put = (a: Avatar) => {
    ui.step();
    setNote('');
    setV(a);
    // several quick changes are one save
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => last.current.wear(ownedAvatar(a, last.current.bag)), 350);
  };
  const pick = (it: ShopItem) => put({ ...v, [it.kind]: it.i });
  const cur = tab === 'body' ? null : SHOP.find((s) => s.kind === tab && s.i === v[tab]);
  const have = !cur || owns(me.bag, cur.kind, cur.i);
  const purse = cur?.tok ? (me.tok ?? 0) : me.coins;
  const short = cur ? (cur.tok ?? cur.price) - purse : 0;
  const buy = async () => {
    if (!cur || busy) return;
    clearTimeout(timer.current);
    setBusy(true);
    const e = await me.buy(cur.id);
    setBusy(false);
    setNote(e);
    if (!e) ui.deploy();
  };
  const dots = (list: readonly string[], k: 'skin' | 'tint', name: string) => (
    <div className="wd-dots" role="group" aria-label={name}>{list.map((c, i) => <button key={c} type="button" aria-label={`${name} ${i + 1}`} aria-pressed={v[k] === i} style={{ background: c }} onClick={() => put({ ...v, [k]: i })} />)}</div>
  );
  return (
    <div className="wr">
      <section>
        <nav className="wr-t" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => (ui.select(), setNote(''), setTab(k))}>{l}</button>)}</nav>
        <div className="wr-l">
          {tab === 'body' ? (
            <div className="wd-b">
              <h3>ชายหรือหญิง</h3>
              <div className="sw" role="group" aria-label="ชายหรือหญิง">
                <button type="button" data-nav aria-pressed={v.sex === 0} onClick={() => put(swap(v, 0))}>ชาย</button>
                <button type="button" data-nav aria-pressed={v.sex === 1} onClick={() => put(swap(v, 1))}>หญิง</button>
              </div>
              <h3>ใบหน้า</h3>
              <div className="wd-f" role="group" aria-label="ใบหน้า">{Array.from({ length: FACE_COUNT }, (_, i) => <button key={i} type="button" data-nav aria-pressed={v.face === i} aria-label={`ใบหน้า ${i + 1}`} onClick={() => put({ ...v, face: i })}>{i + 1}</button>)}</div>
              <h3>สีผิว</h3>
              {dots(SKINS, 'skin', 'สีผิว')}
              <h3>ทรงผม</h3>
              <div className="wd-h" role="group" aria-label="ทรงผม">{HAIRS.map((h, i) => <button key={h} type="button" data-nav aria-pressed={v.hair === i} onClick={() => put({ ...v, hair: i })}>{h}</button>)}</div>
              <h3>สีผม</h3>
              {dots(TINTS_HAIR, 'tint', 'สีผม')}
            </div>
          ) : (
            <div className="wr-g">
              {SHOP.filter((s) => s.kind === tab).sort((a, b) => Number(!!b.gift) - Number(!!a.gift)).map((it) => {
                const own = owns(me.bag, it.kind, it.i);
                const lock = !own && level < it.level;
                const worn = me.avatar[it.kind] === it.i;
                return (
                  <button key={it.id} type="button" data-nav className={lock ? 'lock' : it.tok ? 'tok' : it.gift ? 'gift' : ''} aria-pressed={v[it.kind] === it.i} onClick={() => pick(it)}>
                    <Swatch it={it} />
                    <b>{it.name}</b>
                    <small>{worn ? <><Check size={14} />ใส่อยู่</> : it.gift ? <><Gift size={14} />ของขวัญ</> : own ? 'มีแล้ว' : lock ? <><Lock size={13} />เลเวล {it.level}</> : it.tok ? <><Biohazard size={14} />{money(it.tok)}</> : <><Coins size={14} />{money(it.price)}</>}</small>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {cur && (
          <div className="wr-b">
            <span><b>{cur.name}</b><small>{cur.tok && !have ? 'ของพิเศษ แลกด้วยเหรียญผู้รอดจากเมืองมรณะเท่านั้น' : cur.kind === 'outfit' ? describe(cur.i) : cur.kind === 'gun' ? 'ใช้กับปืนทุกกระบอกที่ถือ' : 'เห็นตอนไม่ได้ใส่หมวกเกราะ'}</small></span>
            {!have && !cur.gift && <button type="button" className="go" data-nav disabled={busy || short > 0 || level < cur.level} onClick={() => void buy()}><b>{level < cur.level ? `เลเวล ${cur.level}` : short > 0 ? `ขาดอีก ${money(short)}` : busy ? 'กำลังซื้อ' : 'ซื้อ'}</b><em>{cur.tok ? `${money(cur.tok)} เหรียญผู้รอด` : `${money(cur.price)} เหรียญ`}</em></button>}
          </div>
        )}
        <p className="mn-note bad" role="alert">{note}</p>
      </section>
      <div className="wr-v" onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={(e) => {
        if (!e.buttons) return;
        stageSpin(e.movementX * 0.012);
        dollSpin(e.movementX * 0.012);
      }}>
        <Doll look={packLook(v)} close={tab === 'body' || tab === 'hat'} />
        <p>ลากเพื่อหมุนดู</p>
      </div>
    </div>
  );
}
/** Changing between man and woman takes a haircut along, unless the player already chose one that suits both. */
const swap = (v: Avatar, sex: 0 | 1): Avatar => ({ ...v, sex, hair: sex && v.hair < 3 ? 4 : !sex && v.hair > 2 && v.hair < 7 ? 1 : v.hair });
const TOP_TH: Record<(typeof TOPS)[number], string> = { combat: 'เสื้อเชิ้ตแขนยาว', tee: 'เสื้อยืด', hoodie: 'เสื้อฮู้ด', jacket: 'แจ็กเก็ต', tank: 'เสื้อกล้าม' };
const LEG_TH: Record<(typeof LEGS)[number], string> = { cargo: 'กางเกงทำงาน', jeans: 'กางเกงยีนส์', shorts: 'กางเกงขาสั้น' };
const FEET_TH: Record<(typeof FEET)[number], string> = { boots: 'บูต', sneakers: 'ผ้าใบ' };
function describe(i: number) {
  const o = OUTFITS[i];
  if (o.santa) return 'เสื้อโค้ตขอบขนฟู เข็มขัดหัวทอง ถุงมือเขียว บูต';
  return `${TOP_TH[TOPS[o.top.k]]} ${LEG_TH[LEGS[o.legs.k]]} ${FEET_TH[FEET[o.feet.k]]}`;
}
