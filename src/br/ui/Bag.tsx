import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE } from 'react';
import { X } from 'lucide-react';
import type { BrGame, BrHud } from '../client/BrGame';
import { label } from '../client/prefs';
import { ui } from '../client/uiSound';
import { ATT, GUNS, HELM_DUR, ITEMS, VEST_DUR, fits, isAtt, isGun, isMelee, itemName, type AttId, type ItemId, HELMS, VESTS } from '../shared/items';
import { ItemIcon } from './ItemIcon';
import { Lv, levelOf } from './Vitals';

type Gear = 'vest' | 'helmet' | 'bag';
type From = { item: ItemId; n: number } & ({ k: 'near'; id: number } | { k: 'inv' } | { k: 'gun'; i: 0 | 1 | 2 } | { k: 'tool' } | { k: 'part'; i: 0 | 1 | 2; a: AttId | 'scope' } | { k: 'gear'; g: Gear });
type To = 'ground' | 'bag' | 'body' | 'gun0' | 'gun1' | 'gun2';

const usable = (i: ItemId) => !isGun(i) && !isMelee(i) && !!ITEMS[i as 'gauze']?.use;
const bolts = (i: ItemId) => i.startsWith('scope') || isAtt(i);
const isGear = (i: ItemId) => /^(vest|helmet|bag)\d$/.test(i);
const takes = (id: keyof typeof GUNS, item: ItemId) => (isAtt(item) ? fits(id, item) : item.startsWith('scope') && GUNS[id].scopeMax >= Number(item.slice(5)));

/** Whether letting go here does anything. */
function ok(f: From, to: To, h: BrHud): boolean {
  if (to === 'ground') return f.k !== 'near';
  if (to === 'bag') return (f.k === 'near' && !isGun(f.item)) || f.k === 'part';
  if (to === 'body') return (f.k === 'near' && (isGear(f.item) || isGun(f.item) || isMelee(f.item))) || (f.k === 'inv' && usable(f.item));
  const i = Number(to[3]) as 0 | 1 | 2;
  if (isGun(f.item)) return (GUNS[f.item].slot === 2) === (i === 2) && (f.k === 'near' || (f.k === 'gun' && f.i !== i && i !== 2 && f.i !== 2));
  const g = h.guns[i];
  return !!g && bolts(f.item) && takes(g.id, f.item) && !(f.k === 'part' && f.i === i);
}

export function Bag({ h, game, touch, onClose }: { h: BrHud; game: BrGame; touch: boolean; onClose: () => void }) {
  const [drag, setDrag] = useState<{ f: From; over: To | null; half: boolean } | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const start = useRef<{ f: From; x: number; y: number; id: number; el: HTMLElement } | null>(null);
  const moved = useRef(false);

  const put = (f: From, to: To, half: boolean) => {
    const n = half && f.n > 1 ? Math.ceil(f.n / 2) : f.n;
    const i = Number(to[3]) as 0 | 1 | 2;
    if (to === 'ground') {
      ui.back();
      if (f.k === 'inv') game.act({ t: 'drop', item: f.item, n });
      else if (f.k === 'gun') game.act({ t: 'drop', item: f.i });
      else if (f.k === 'part') game.act({ t: 'detach', i: f.i, a: f.a, out: 1 });
      else if (f.k === 'tool') game.act({ t: 'drop', item: 3 });
      else if (f.k === 'gear') game.act({ t: 'doff', g: f.g });
      return;
    }
    ui.select();
    if (f.k === 'near') {
      game.pick(f.id, isGun(f.item) && to.startsWith('gun') && i < 2 ? (i as 0 | 1) : undefined);
      if (to.startsWith('gun') && !isGun(f.item)) game.act({ t: 'scope', item: f.item, i });
    } else if (f.k === 'part') {
      game.act({ t: 'detach', i: f.i, a: f.a });
      if (to.startsWith('gun')) game.act({ t: 'scope', item: f.item, i });
    } else if (f.k === 'gun') game.act({ t: 'order' });
    else if (to === 'body') {
      game.use(f.item);
      onClose();
    } else if (to.startsWith('gun')) game.act({ t: 'scope', item: f.item, i });
  };
  const live = useRef({ h, drag, put });
  live.current = { h, drag, put };
  /** Tap or right click: the obvious thing to do with it. */
  const quick = (f: From) => {
    if (f.k === 'near') game.pick(f.id);
    else if (f.k === 'part') game.act({ t: 'detach', i: f.i, a: f.a });
    else if (f.k === 'gun') game.act({ t: 'slot', i: f.i });
    else if (f.k === 'tool') game.act({ t: 'slot', i: 3 });
    else if (f.k === 'inv' && usable(f.item)) return game.use(f.item), onClose();
    else if (f.k === 'inv' && bolts(f.item)) game.act({ t: 'scope', item: f.item });
    else return;
    ui.step();
  };
  useEffect(() => {
    const zone = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-drop]') as HTMLElement | null)?.dataset.drop as To | undefined;
    const move = (e: PointerEvent) => {
      const s = start.current;
      if (!s || e.pointerId !== s.id) return;
      if (!moved.current) {
        // on a phone the basket scrolls up and down and the strip sideways; a pull across that lifts the item
        const dx = Math.abs(e.clientX - s.x);
        const dy = Math.abs(e.clientY - s.y);
        if (dx + dy < 7 || (e.pointerType === 'touch' && s.f.k === 'near' ? dx > dy : e.pointerType === 'touch' && s.f.k === 'inv' && dy > dx)) return;
        moved.current = true;
        s.el.setPointerCapture?.(e.pointerId);
        ui.step();
      }
      const z = zone(e.clientX, e.clientY);
      const over = z && ok(s.f, z, live.current.h) ? z : null;
      if (ghost.current) ghost.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const c = live.current.drag;
      if (!c || c.over !== over || c.half !== e.shiftKey) setDrag({ f: s.f, over, half: e.shiftKey });
    };
    const up = (e: PointerEvent) => {
      const s = start.current;
      if (!s || e.pointerId !== s.id) return;
      start.current = null;
      if (moved.current && e.type === 'pointerup') {
        const z = zone(e.clientX, e.clientY);
        if (z && ok(s.f, z, live.current.h)) live.current.put(s.f, z, e.shiftKey);
      }
      setDrag(null);
      setTimeout(() => (moved.current = false), 0);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);
  const grab = (f: From) => ({
    onPointerDown: (e: RPE<HTMLElement>) => {
      if (e.button) return;
      start.current = { f, x: e.clientX, y: e.clientY, id: e.pointerId, el: e.currentTarget };
      moved.current = false;
    },
    onClick: () => !moved.current && quick(f),
    onContextMenu: (e: { preventDefault(): void }) => (e.preventDefault(), quick(f)),
    onDragStart: (e: { preventDefault(): void }) => e.preventDefault(),
  });
  const held = (f: From) => !!drag && JSON.stringify(drag.f) === JSON.stringify(f);
  const zone = (to: To) => ({ 'data-drop': to, 'data-ok': drag && ok(drag.f, to, h) ? (drag.over === to ? 'on' : 'can') : undefined });

  /** One thing as a tile: picture, name, how many. */
  const tile = (f: From) => (
    <button key={f.k === 'near' ? f.id : f.item} type="button" className={`ti ${f.k === 'inv' && usable(f.item) ? 'aid' : ''}`} data-held={held(f) || undefined} title={itemName(f.item)} {...grab(f)}>
      <ItemIcon id={f.item} /><span>{itemName(f.item)}</span>{f.n > 1 && <b>{f.n}</b>}<Lv n={levelOf(f.item)} />
    </button>
  );
  const gear = [['helmet', 'หมวก', h.helmet, h.helmetDur, HELM_DUR], ['vest', 'เกราะ', h.vest, h.vestDur, VEST_DUR], ['bag', 'กระเป๋า', h.bag, 1, [1, 1, 1, 1]]] as const;
  const full = h.load / h.cap;
  const tool = h.tool ? ({ k: 'tool', item: h.tool, n: 1 } as From) : null;
  const kind = (t: (i: ItemId) => boolean) => h.inv.filter((v) => t(v.item)).reduce((a, v) => a + v.n, 0);
  return (
    <div className={`bg fd ${drag ? 'dragging' : ''}`} onClick={(e) => e.target === e.currentTarget && !moved.current && onClose()}>
      <section className="bg-r">
        {h.guns.map((q, i) => {
          const f = q ? ({ k: 'gun', i, item: q.id, n: 1 } as From) : null;
          return (
            <div key={i} className={`bg-w ${h.cur === i ? 'on' : ''}`} {...zone(`gun${i}` as To)}>
              {!touch && <span className="k">{i + 1}</span>}
              {q && f ? (
                <>
                  <button type="button" className="bg-gun" data-held={held(f) || undefined} {...grab(f)}>
                    <ItemIcon id={q.id} big /><b>{GUNS[q.id].name}</b><span className="num">{q.mag}<small> / {q.reserve}</small></span>
                  </button>
                  <Parts q={q} i={i as 0} grab={grab} held={held} />
                </>
              ) : <span className="bg-e">{i === 2 ? 'ปืนพก' : i === 0 ? 'อาวุธหลัก 1' : 'อาวุธหลัก 2'}</span>}
            </div>
          );
        })}
        <div className={`bg-w ${h.cur === 3 ? 'on' : ''}`}>
          {!touch && <span className="k">{label('holster')}</span>}
          {tool ? <button type="button" className="bg-gun" data-held={held(tool) || undefined} {...grab(tool)}><ItemIcon id={tool.item} /><b>{itemName(tool.item)}</b></button> : <span className="bg-e">อาวุธประชิด</span>}
        </div>
      </section>
      <section className="bg-o-w">
        <ul className="bg-o">
          {gear.map(([g, name, l, d, m]) => (
            <li key={g} className={`gc lv${l}`} {...(l ? { ...grab({ k: 'gear', g, item: `${g}${l}` as ItemId, n: 1 }), 'data-held': held({ k: 'gear', g, item: `${g}${l}` as ItemId, n: 1 }) || undefined } : {})}>
              {l ? <ItemIcon id={`${g}${l}` as ItemId} /> : <span className="gc-0" />}
              <b>{l ? itemName(`${g}${l}` as ItemId) : g === 'bag' ? 'ไม่มีเป้สะพาย' : g === 'vest' ? 'ไม่มีเสื้อเกราะ' : 'ไม่มีหมวกเกราะ'}</b><Lv n={l} long />
              <small>{g === 'bag' ? <>จุได้ <b className="num">{h.cap}</b></> : l ? <>ลดความเสียหาย <b className="num">{Math.round((g === 'vest' ? VESTS : HELMS)[l].cut * 100)}%</b> ทนได้อีก <b className="num">{Math.ceil(d)}</b></> : name}</small>
              {l > 0 && g !== 'bag' && <i style={{ '--v': `${(d / m[l]) * 100}%` } as CSSProperties} />}
            </li>
          ))}
          <li>กระสุนทั้งหมด <b className="num">{kind((i) => /^a(\d|sn)/.test(i))}</b></li>
          <li>ยาและเสบียง <b className="num">{kind(usable)}</b></li>
          <li style={{ border: 0 }}>{touch ? 'แตะเพื่อใช้ ลากเพื่อย้ายหรือทิ้ง' : 'คลิกเพื่อใช้ ลากเพื่อย้ายหรือทิ้ง กด Shift ค้างเพื่อแบ่งครึ่ง'}</li>
        </ul>
      </section>
      <section className="bg-me" {...zone('body')}>
        <p>{drag ? (drag.f.k === 'inv' && usable(drag.f.item) ? 'ปล่อยตรงนี้เพื่อใช้' : drag.f.k === 'near' ? 'ปล่อยตรงนี้เพื่อสวมหรือถือ' : '') : ''}</p>
        <div className="bg-ar">
          {gear.map(([g, name, l, d, m]) => {
            const f = { k: 'gear', g, item: `${g}${l}` as ItemId, n: 1 } as From;
            return (
              <button key={g} type="button" disabled={!l} data-held={held(f) || undefined} title={l ? itemName(f.item) : name} {...(l ? grab(f) : {})}>
                {l ? <><ItemIcon id={f.item} /><Lv n={l} /></> : <em>{name}</em>}
                {l > 0 && g !== 'bag' && <i style={{ '--v': `${(d / m[l]) * 100}%` } as CSSProperties} />}
              </button>
            );
          })}
        </div>
      </section>
      <section className="bg-b" {...zone('bag')}>
        <h3>กระเป๋า <small>{h.load} / {h.cap}</small></h3>
        <div className="bg-c"><i className={full > 0.92 ? 'full' : ''} style={{ width: `${Math.min(100, full * 100)}%` }} /></div>
        <div className="bg-t">
          {h.inv.map((v) => tile({ k: 'inv', item: v.item, n: v.n }))}
          {!h.inv.length && <p className="bg-e">ยังว่างอยู่</p>}
        </div>
      </section>
      <section className="bg-f" {...zone('ground')}>
        <h3>ของบนพื้น <small>{drag && drag.f.k !== 'near' ? 'ปล่อยตรงนี้เพื่อทิ้ง' : ''}</small></h3>
        <div>{h.near.length ? h.near.map((n) => tile({ k: 'near', id: n.id, item: n.item, n: n.n })) : <p className="bg-e">ไม่มีของใกล้ตัว ลองเข้าไปในอาคาร</p>}</div>
      </section>
      <div ref={ghost} className="bg-ghost" hidden={!drag} data-over={drag?.over ?? undefined}>
        {drag && <><ItemIcon id={drag.f.item} big={isGun(drag.f.item)} />{drag.f.n > 1 && <b>{drag.half ? Math.ceil(drag.f.n / 2) : drag.f.n}</b>}</>}
      </div>
      <button type="button" className="mn-icon x-btn" aria-label="ปิดกระเป๋า" title={touch ? 'ปิด' : `ปิด (${label('bag')})`} onClick={onClose}><X size={24} /></button>
    </div>
  );
}

/** What is bolted onto a gun: drag a part off, or click to put it in the bag. */
function Parts({ q, i, grab, held }: { q: NonNullable<BrHud['guns'][number]>; i: 0 | 1 | 2; grab: (f: From) => object; held: (f: From) => boolean }) {
  const slots: Array<{ key: string; have: ItemId | null; off: AttId | 'scope'; name: string }> = [];
  if (GUNS[q.id].scopeMax) slots.push({ key: 'scope', have: q.scope ? (`scope${q.scope}` as ItemId) : null, off: 'scope', name: 'กล้อง' });
  const has = (a: AttId) => (q.att & ATT[a]) !== 0;
  if (fits(q.id, 'supp') || fits(q.id, 'comp')) {
    const a = has('comp') ? 'comp' : 'supp';
    slots.push({ key: 'muzzle', have: has(a) ? a : null, off: a, name: 'ปลายกระบอก' });
  }
  if (fits(q.id, 'emag')) slots.push({ key: 'emag', have: has('emag') ? 'emag' : null, off: 'emag', name: 'แม็กกาซีน' });
  if (fits(q.id, 'grip')) slots.push({ key: 'grip', have: has('grip') ? 'grip' : null, off: 'grip', name: 'ด้ามจับ' });
  if (!slots.length) return null;
  return (
    <div className="bg-pt">
      {slots.map((s) => {
        const f = s.have ? ({ k: 'part', i, a: s.off, item: s.have, n: 1 } as From) : null;
        return <button key={s.key} type="button" disabled={!f} data-held={(f && held(f)) || undefined} title={s.have ? itemName(s.have) : s.name} {...(f ? grab(f) : {})}>{s.have ? <ItemIcon id={s.have} /> : <span>{s.name}</span>}</button>;
      })}
    </div>
  );
}
