import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Biohazard, Check, Coins, Crosshair, Gem, Gift, Glasses, Lock, Shirt, Sparkles, User } from 'lucide-react';
import { useLang } from '../../i18n';
import {
  AURAS, BELTS, BOTTOMS, FACE_COUNT, FEET, FINISHES, FOOTWEAR, GLASSES, HAIRS,
  HATS, LEGS, MASKS, NECKS, OUTFITS, SHOP, SKINS, TINTS_HAIR, TOPS, TOPS_IN,
  TOPS_OUT, levelOf, ownedAvatar, owns, packLook,
  type Avatar, type Look, type ShopItem, type ShopKind,
} from '../shared/avatar';
import { ui } from '../client/uiSound';
import { prioritizeWardrobeKind, useWardrobeShots } from '../client/icons';
import { stageClose, stageSpin } from './Backdrop';
import { Doll, dollSpin } from './Doll';

export interface Locker {
  avatar: Avatar;
  bag: string[];
  coins: number;
  /** survivor tokens */
  tok?: number;
  /** VIP top-up gems */
  gems?: number;
  exp: number;
  /** saves features and things already owned */
  wear(a: Avatar): void;
  /** resolves to an error text, or '' */
  buy(id: string): Promise<string>;
}

type MainTab = 'body' | 'clothes' | 'head' | 'gun' | 'aura';
type Filter = 'all' | 'owned' | 'coin' | 'vip';

const MAIN_TABS: Array<[MainTab, string, typeof User]> = [
  ['body', 'รูปร่าง', User],
  ['clothes', 'เสื้อผ้า', Shirt],
  ['head', 'เครื่องประดับ', Glasses],
  ['gun', 'สีปืน', Crosshair],
  ['aura', 'ออร่าปืน', Sparkles],
];

const CLOTHES_SUBS: Array<[ShopKind, string]> = [
  ['outfit', 'ชุดเซ็ต'],
  ['topIn', 'เสื้อใน'],
  ['topOut', 'เสื้อนอก'],
  ['legs', 'กางเกง'],
  ['feet', 'รองเท้า'],
  ['belt', 'เข็มขัด'],
];

const HEAD_SUBS: Array<[ShopKind, string]> = [
  ['hat', 'หมวก'],
  ['glasses', 'แว่น'],
  ['mask', 'ที่ปิดปาก'],
  ['neck', 'สร้อย'],
];

const LEG_TYPES: Array<[string, string]> = [['all', 'ทั้งหมด'], ['short', 'ขาสั้น'], ['long', 'ขายาว']];
const FOOT_TYPES: Array<[string, string]> = [['all', 'ทั้งหมด'], ['sandal', 'รองเท้าแตะ'], ['sneaker', 'ผ้าใบ'], ['boot', 'บูท']];
const FILTERS: Array<[Filter, string]> = [['all', 'ทั้งหมด'], ['owned', 'ที่มีแล้ว'], ['coin', 'เหรียญ'], ['vip', 'เติมเงิน VIP']];

const money = (n: number) => n.toLocaleString('en-US');

/** Subtle rarity / economy tier for clean, unified shop cards. */
function itemTier(it: ShopItem): { label: string; color: string } {
  if (it.gift) return { label: 'เทศกาล', color: '#f06458' };
  if (it.gem) {
    if (it.gem >= 300) return { label: 'เทพเจ้า VIP', color: '#ffcf48' };
    return { label: 'เติมเงิน VIP', color: '#4ee6ff' };
  }
  if (it.tok) return { label: 'ผู้รอด', color: '#9bd25a' };
  if (it.price >= 15000) return { label: 'ราคาสูง', color: '#ff922b' };
  if (it.level >= 13 || it.price >= 5500) return { label: 'ตำนาน', color: '#f0b93d' };
  if (it.level >= 6 || it.price >= 2400) return { label: 'มหากาพย์', color: '#38d39f' };
  if (it.level >= 3 || it.price >= 1000) return { label: 'หายาก', color: '#58b4e6' };
  if (it.price > 0) return { label: 'ทั่วไป', color: '#8ab0cb' };
  return { label: 'มาตรฐาน', color: '#9aa5b1' };
}

/** Accent colour pair behind each 3D studio thumbnail. */
function itemPalette(it: ShopItem): [string, string] {
  switch (it.kind) {
    case 'gun': return [FINISHES[it.i].c, FINISHES[it.i].c2];
    case 'aura': return [AURAS[it.i].c, AURAS[it.i].c2];
    case 'hat': { const h = HATS[it.i]; return [h.c === '#000000' ? '#36414b' : h.c, h.c2 ?? '#d8dee4']; }
    case 'topIn': { const c = TOPS_IN[it.i].cloth; return [c.c, c.c2 ?? '#cbd5e1']; }
    case 'topOut': { const c = TOPS_OUT[it.i].cloth; return [c.c === '#000000' ? '#334155' : c.c, c.c2 ?? '#cbd5e1']; }
    case 'legs': { const c = BOTTOMS[it.i].cloth; return [c.c, c.c2 ?? '#cbd5e1']; }
    case 'feet': { const c = FOOTWEAR[it.i].cloth; return [c.c, c.c2 ?? '#e2e8f0']; }
    case 'belt': { const b = BELTS[it.i]; return [b.c === '#000000' ? '#36414b' : b.c, b.c2 ?? '#d4af37']; }
    case 'glasses': { const g = GLASSES[it.i]; return [g.c === '#000000' ? '#36414b' : g.c, g.c2 ?? '#38bdf8']; }
    case 'mask': { const m = MASKS[it.i]; return [m.c === '#000000' ? '#36414b' : m.c, m.c2 ?? '#94a3b8']; }
    case 'neck': { const n = NECKS[it.i]; return [n.c === '#000000' ? '#36414b' : n.c, n.c2 ?? '#facc15']; }
    default: { const o = OUTFITS[it.i]; return [o.top.c, o.top.c2 ?? o.legs.c]; }
  }
}

/** Real 3D studio photograph when ready, with crisp fallback SVG while the studio queues. */
export function Swatch({ it, shot }: { it: ShopItem; shot?: string }) {
  const auto = useWardrobeShots();
  const pic = shot ?? auto[it.id];
  if (pic) {
    return (
      <img
        className={`arm-img arm-img-${it.kind}`}
        src={pic}
        alt=""
        draggable={false}
      />
    );
  }
  const [c1, c2] = itemPalette(it);
  if (it.kind === 'gun' || it.kind === 'aura') {
    const body = 'M4 17h34l3-4h15v5h4v4H46l-3 3h-7l-3 10h-7l2-10H16L8 31H3z';
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <path d={body} fill={c1} stroke={c2} strokeWidth={it.kind === 'aura' ? '2.4' : '1.4'} strokeLinejoin="round" />
      </svg>
    );
  }
  if (it.kind === 'glasses') {
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <rect x="8" y="13" width="20" height="14" rx="5" fill={c2} stroke={c1} strokeWidth="2.4" />
        <rect x="36" y="13" width="20" height="14" rx="5" fill={c2} stroke={c1} strokeWidth="2.4" />
        <path d="M28 19h8" stroke={c1} strokeWidth="2.4" />
      </svg>
    );
  }
  if (it.kind === 'mask') {
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <path d="M14 14h36l-4 17c-8 4-20 4-28 0z" fill={c1} stroke={c2} strokeWidth="1.8" />
        <path d="M14 16c-5 0-8 4-8 8s3 6 9 6M50 16c5 0 8 4 8 8s-3 6-9 6" fill="none" stroke={c2} strokeWidth="1.5" />
      </svg>
    );
  }
  if (it.kind === 'neck') {
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <path d="M16 6c0 16 10 22 16 22s16-6 16-22" fill="none" stroke={c1} strokeWidth="2.8" />
        {it.id === 'nk-amulet'
          ? <><path d="M32 25c-7 3-9 9-8 12 2 1 4 1 5 0 1 2 5 2 6 0 1 1 3 1 5 0 1-3-1-9-8-12z" fill={c2} stroke={c1} strokeWidth="1.2" /><path d="M32 26v12M30 27l-3 10M34 27l3 10" stroke={c1} strokeOpacity=".5" strokeWidth=".9" /></>
          : <circle cx="32" cy="30" r="5" fill={c2} stroke={c1} strokeWidth="1.4" />}
      </svg>
    );
  }
  if (it.kind === 'belt') {
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <rect x="4" y="15" width="56" height="10" rx="2" fill={c1} />
        <rect x="24" y="12" width="16" height="16" rx="2" fill="none" stroke={c2} strokeWidth="3" />
      </svg>
    );
  }
  if (it.kind === 'feet') {
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden>
        <path d="M10 26c6 0 10-8 14-12h12c2 7 8 10 18 11v6H10z" fill={c1} stroke={c2} strokeWidth="1.6" />
        <rect x="10" y="29" width="44" height="4" rx="1.5" fill={c2} />
      </svg>
    );
  }
  if (it.kind === 'legs') {
    const isShort = BOTTOMS[it.i].cloth.k === 2;
    return (
      <svg className="arm-svg" viewBox="0 0 64 64" aria-hidden>
        <path d={isShort ? 'M16 12h32l3 24H35l-3-10-3 10H13z' : 'M16 10h32l3 46H37l-5-24-5 24H13z'} fill={c1} stroke={c2} strokeWidth="1.4" />
      </svg>
    );
  }
  if (it.kind === 'hat') {
    const h = HATS[it.i];
    return (
      <svg className="arm-svg" viewBox="0 0 64 40" aria-hidden fill={c1} stroke="rgb(248 239 217 / 0.5)" strokeWidth="1.2">
        {h.k === 0 && <path d="M20 8l24 24M44 8L20 32" stroke="rgb(248 239 217 / 0.5)" strokeWidth="3" />}
        {h.k === 1 && <path d="M14 26c0-12 8-18 18-18s16 7 16 17l12 4c0 3-14 3-22 1z" />}
        {h.k === 2 && <path d="M32 7c6 5 16 13 26 19-14 7-38 7-52 0C16 20 26 12 32 7z" />}
        {h.k === 5 && <path d="M4 29c5-4 10-5 13-6 0-10 6-15 15-15s15 5 15 15c3 1 8 2 13 6-9 5-47 5-56 0z" />}
        {h.k === 3 && <path d="M14 24C14 12 22 8 32 8s18 4 18 16c-10-5-26-5-36 0z" />}
        {h.k >= 4 && h.k !== 5 && <path d="M14 30C12 14 22 6 32 6s20 8 18 24z" />}
      </svg>
    );
  }
  return (
    <svg className="arm-svg" viewBox="0 0 64 64" aria-hidden>
      <path d="M18 8L7 22l5 5 7-8v34h26V19l7 8 5-5L46 8H37c-1 4-9 4-10 0z" fill={c1} stroke={c2} strokeWidth="1.4" />
    </svg>
  );
}

/** Character and modular shop in one: everything tried on is worn live in 3D right away, then purchased cleanly. */
export function Wardrobe({ me, live }: { me: Locker; live: (look: Look) => void }) {
  useLang();
  const [mainTab, setMainTab] = useState<MainTab>('body');
  const [clothesKind, setClothesKind] = useState<ShopKind>('outfit');
  const [headKind, setHeadKind] = useState<ShopKind>('hat');
  const [subType, setSubType] = useState<string>('all');
  const [filter, setFilter] = useState<Filter>('all');
  const [v, setV] = useState<Avatar>(me.avatar);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const timer = useRef(0);
  const level = levelOf(me.exp).level;
  const shots = useWardrobeShots();

  const activeKind: ShopKind | null =
    mainTab === 'body' ? null
      : mainTab === 'clothes' ? clothesKind
        : mainTab === 'head' ? headKind
          : mainTab;

  useEffect(() => {
    stageClose(mainTab === 'body' || mainTab === 'head');
    return () => stageClose(false);
  }, [mainTab]);

  useEffect(() => {
    if (activeKind) prioritizeWardrobeKind(activeKind);
  }, [activeKind]);

  useEffect(() => live(packLook(v)), [v]); // eslint-disable-line react-hooks/exhaustive-deps

  // Leaving Wardrobe puts back whatever was only tried on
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
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => last.current.wear(ownedAvatar(a, last.current.bag)), 350);
  };

  const pick = (it: ShopItem) => {
    // Picking a full base outfit set resets individual clothes overrides so the set shows cleanly
    if (it.kind === 'outfit') {
      put({ ...v, outfit: it.i, topIn: 0, topOut: 0, legs: 0, feet: 0 });
    } else {
      put({ ...v, [it.kind]: it.i });
    }
  };

  const cur = activeKind ? SHOP.find((s) => s.kind === activeKind && s.i === v[activeKind]) ?? null : null;
  const have = !cur || owns(me.bag, cur.kind, cur.i);
  const purse = cur?.gem ? (me.gems ?? 0) : cur?.tok ? (me.tok ?? 0) : me.coins;
  const cost = cur ? (cur.gem ?? cur.tok ?? cur.price) : 0;
  const short = cur ? cost - purse : 0;

  const buy = async () => {
    if (!cur || busy) return;
    clearTimeout(timer.current);
    setBusy(true);
    const e = await me.buy(cur.id);
    setBusy(false);
    setNote(e);
    if (!e) ui.deploy();
  };

  const kindItems = activeKind
    ? SHOP.filter((s) => s.kind === activeKind).sort((a, b) => Number(!!b.gift) - Number(!!a.gift))
    : [];

  const subFiltered = (activeKind === 'legs' || activeKind === 'feet') && subType !== 'all'
    ? kindItems.filter((it) => it.i === 0 || it.sub === subType)
    : kindItems;

  const counts = {
    all: subFiltered.length,
    owned: subFiltered.filter((it) => owns(me.bag, it.kind, it.i)).length,
    coin: subFiltered.filter((it) => !it.gem && (it.price > 0 || !!it.tok)).length,
    vip: subFiltered.filter((it) => !!it.gem).length,
  };

  const shown = subFiltered.filter((it) => {
    const own = owns(me.bag, it.kind, it.i);
    if (filter === 'owned') return own;
    if (filter === 'coin') return !it.gem && (it.price > 0 || !!it.tok);
    if (filter === 'vip') return !!it.gem;
    return true;
  });

  const dots = (list: readonly string[], k: 'skin' | 'tint', name: string) => (
    <div className="wd-dots" role="group" aria-label={name}>
      {list.map((c, i) => (
        <button key={c} type="button" aria-label={`${name} ${i + 1}`} aria-pressed={v[k] === i} style={{ background: c }} onClick={() => put({ ...v, [k]: i })} />
      ))}
    </div>
  );

  const subTabs = mainTab === 'clothes' ? CLOTHES_SUBS : mainTab === 'head' ? HEAD_SUBS : null;
  const typeChips = activeKind === 'legs' ? LEG_TYPES : activeKind === 'feet' ? FOOT_TYPES : null;

  return (
    <div className="wr">
      <section className="wr-panel">
        <nav className="wr-t wr-t-5" role="tablist">
          {MAIN_TABS.map(([k, l, Icon]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={mainTab === k}
              className={k === 'aura' ? 'wr-t-aura' : ''}
              onClick={() => (ui.select(), setNote(''), setFilter('all'), setSubType('all'), setMainTab(k))}
            >
              <Icon size={13} strokeWidth={2} aria-hidden />
              <span>{l}</span>
            </button>
          ))}
        </nav>

        {subTabs && (
          <div className="wr-sub" role="tablist" aria-label="หมวดย่อย">
            {subTabs.map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={activeKind === k}
                onClick={() => {
                  ui.step();
                  setNote('');
                  setFilter('all');
                  setSubType('all');
                  if (mainTab === 'clothes') setClothesKind(k);
                  else setHeadKind(k);
                }}
              >
                {l}
              </button>
            ))}
          </div>
        )}

        {activeKind && (
          <div className="wr-bar-filters">
            {typeChips && (
              <div className="wr-f wr-f-type" role="group" aria-label="แยกประเภท">
                {typeChips.map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={subType === k} onClick={() => (ui.step(), setSubType(k))}>
                    <span>{l}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="wr-f" role="group" aria-label="กรองรายการ">
              {FILTERS.map(([k, l]) => (
                (k !== 'vip' || counts.vip > 0) && (
                  <button key={k} type="button" className={k === 'vip' ? 'vip-pill' : ''} aria-pressed={filter === k} onClick={() => (ui.step(), setFilter(k))}>
                    {k === 'vip' && <Gem size={11} />}
                    <span>{l}</span>
                    <em>{counts[k]}</em>
                  </button>
                )
              ))}
            </div>
          </div>
        )}

        {activeKind === 'aura' && (
          <div className="wr-aura-note">
            <Sparkles size={14} />
            <span>แสงรอบตัวปืน เห็นทั้งมุมมองบุคคลที่ 1 และ 3 แลกด้วยเหรียญหรือเพชร VIP</span>
          </div>
        )}

        <div className="wr-l">
          {mainTab === 'body' ? (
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
          ) : shown.length === 0 ? (
            <div className="arm-empty">ยังไม่มีรายการในหมวดนี้</div>
          ) : (
            <div className={`wr-g arm-grid arm-grid-${activeKind}`}>
              {shown.map((it) => {
                const own = owns(me.bag, it.kind, it.i);
                const lock = !own && level < it.level;
                const worn = me.avatar[it.kind] === it.i;
                const tier = itemTier(it);
                const [cA, cB] = itemPalette(it);
                return (
                  <button
                    key={it.id}
                    type="button"
                    data-nav
                    className={`arm-card arm-card-${it.kind}${lock ? ' lock' : ''}${it.tok ? ' tok' : ''}${it.gem ? ' vip' : ''}${it.price >= 15000 ? ' high' : ''}${it.gift ? ' gift' : ''}${worn ? ' worn' : ''}`}
                    style={{ '--arm-a': cA, '--arm-b': cB, '--arm-tier': tier.color } as CSSProperties}
                    aria-pressed={v[it.kind] === it.i}
                    onClick={() => pick(it)}
                  >
                    <span className="arm-stage">
                      <span className="arm-tier"><i />{tier.label}</span>
                      {worn && <span className="arm-eq"><Check size={12} />ใส่อยู่</span>}
                      {lock && <span className="arm-lk"><Lock size={11} /></span>}
                      <Swatch it={it} shot={shots[it.id]} />
                    </span>
                    <span className="arm-meta">
                      <b>{it.name}</b>
                      <small>
                        {worn ? 'สวมใส่อยู่'
                          : it.gift ? <><Gift size={12} />ของขวัญ</>
                            : own ? 'มีแล้ว'
                              : lock ? <>เลเวล {it.level}</>
                                : it.gem ? <><Gem size={12} />{money(it.gem)} VIP</>
                                  : it.tok ? <><Biohazard size={12} />{money(it.tok)}</>
                                    : <><Coins size={12} />{money(it.price)}</>}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {cur && (() => {
          const tier = itemTier(cur);
          const [cA, cB] = itemPalette(cur);
          return (
            <div className={`wr-b arm-bar${cur.gem ? ' vip' : ''}`} style={{ '--arm-a': cA, '--arm-b': cB, '--arm-tier': tier.color } as CSSProperties}>
              <div className={`arm-bar-pv arm-bar-pv-${cur.kind}`}>
                <Swatch it={cur} shot={shots[cur.id]} />
              </div>
              <span className="arm-bar-info">
                <b className="arm-bar-title">
                  <span>{cur.name}</span>
                  <em className="arm-bar-tier">{tier.label}</em>
                </b>
                <small>{describeItem(cur, have)}</small>
              </span>
              {have ? (
                <span className="arm-bar-state">{me.avatar[cur.kind] === cur.i ? <><Check size={14} />กำลังใส่อยู่</> : 'เป็นเจ้าของแล้ว'}</span>
              ) : cur.gift ? (
                <span className="arm-bar-state gift"><Gift size={14} />ของขวัญ</span>
              ) : (
                <button
                  type="button"
                  className={`go arm-buy${cur.gem ? ' vip' : ''}`}
                  data-nav
                  disabled={busy || short > 0 || level < cur.level}
                  onClick={() => void buy()}
                >
                  <b>{level < cur.level ? `เลเวล ${cur.level}` : short > 0 ? (cur.gem ? 'เติมเพชร VIP' : `ขาดอีก ${money(short)}`) : busy ? 'กำลังซื้อ' : 'ซื้อ'}</b>
                  <em>{cur.gem ? `${money(cur.gem)} เพชร VIP` : cur.tok ? `${money(cur.tok)} เหรียญผู้รอด` : `${money(cur.price)} เหรียญ`}</em>
                </button>
              )}
            </div>
          );
        })()}
        {note && <p className="mn-note bad" role="alert">{note}</p>}
      </section>
      <div className="wr-v" onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={(e) => {
        if (!e.buttons) return;
        stageSpin(e.movementX * 0.012);
        dollSpin(e.movementX * 0.012);
      }}>
        <Doll look={packLook(v)} close={mainTab === 'body' || mainTab === 'head'} />
        <p>ลากเพื่อหมุนดู</p>
      </div>
    </div>
  );
}

/** Changing between man and woman takes a haircut along, unless the player already chose one that suits both. */
const swap = (v: Avatar, sex: 0 | 1): Avatar => ({ ...v, sex, hair: sex && v.hair < 3 ? 4 : !sex && v.hair > 2 && v.hair < 7 ? 1 : v.hair });
const TOP_TH: Record<(typeof TOPS)[number], string> = { combat: 'เสื้อเชิ้ตแขนยาว', tee: 'เสื้อยืด', hoodie: 'เสื้อฮู้ด', jacket: 'แจ็กเก็ต', tank: 'เสื้อกล้าม', open: 'เสื้อนอกเปิดอก' };
const LEG_TH: Record<(typeof LEGS)[number], string> = { cargo: 'กางเกงคาร์โก้', jeans: 'กางเกงยีนส์', shorts: 'กางเกงขาสั้น' };
const FEET_TH: Record<(typeof FEET)[number], string> = { boots: 'รองเท้าบูท', sneakers: 'ผ้าใบ', sandals: 'รองเท้าแตะหนีบ', slides: 'รองเท้าแตะสวม' };

function describeItem(it: ShopItem, have: boolean): string {
  if (it.kind === 'aura') return AURAS[it.i].note;
  if (it.gem && !have) return 'ไอเทมพรีเมียมสำหรับเติมเงิน VIP (เพชร VIP)';
  if (it.tok && !have) return 'แลกด้วยเหรียญผู้รอดจากเมืองมรณะ';
  if (it.kind === 'outfit') {
    const o = OUTFITS[it.i];
    if (o.santa) return 'เสื้อโค้ตขอบขนฟู เข็มขัดหัวทอง ถุงมือเขียว บูต';
    return `${TOP_TH[TOPS[o.top.k]]} • ${LEG_TH[LEGS[o.legs.k]]} • ${FEET_TH[FEET[o.feet.k]]}`;
  }
  if (it.kind === 'topIn') return it.i === 0 ? 'ใช้เสื้อในตามชุดเซ็ตหลัก' : 'ใส่เดี่ยวหรือซ้อนใต้เสื้อนอกเปิดอกได้';
  if (it.kind === 'topOut') return it.i === 0 ? 'ไม่สวมเสื้อคลุมด้านนอก' : TOPS_OUT[it.i].cloth.k === 5 ? 'เสื้อนอกแบบเปิดอก เห็นเสื้อในและสร้อยคอชัดเจน' : 'เสื้อคลุมกันลมแบบสวมทับ';
  if (it.kind === 'legs') return it.i === 0 ? 'ใช้กางเกงตามชุดเซ็ตหลัก' : it.sub === 'short' ? 'กางเกงขาสั้น ระบายอากาศคล่องตัว' : 'กางเกงขายาว ทรงพอดีตัว';
  if (it.kind === 'feet') return it.i === 0 ? 'ใช้รองเท้าตามชุดเซ็ตหลัก' : FEET_TH[FEET[FOOTWEAR[it.i].cloth.k]];
  if (it.kind === 'belt') return it.i === 0 ? 'ใช้เข็มขัดมาตรฐานตามชุด' : 'เข็มขัด 3D สวมทับรอบเอว';
  if (it.kind === 'glasses') return it.i === 0 ? 'ไม่สวมแว่นตา' : 'แว่นตา 3D กระชับรับโครงหน้าทั้งชายและหญิง';
  if (it.kind === 'mask') return it.i === 0 ? 'ไม่สวมที่ปิดปาก' : 'ที่ปิดปาก 3D เข้ารูปสันจมูกและคาง';
  if (it.kind === 'neck') return it.i === 0 ? 'ไม่สวมสร้อยคอ' : 'สร้อยคอเห็นชัดเมื่อใส่เสื้อกล้ามหรือเปิดอก';
  if (it.kind === 'gun') return 'ใช้กับปืนทุกกระบอกที่ถือ';
  return 'แสดงเมื่อไม่ได้สวมหมวกเกราะ';
}
