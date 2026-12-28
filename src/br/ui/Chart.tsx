import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { LocateFixed, Minus, Plus, Scan, Trash2, X } from 'lucide-react';
import { PINS, type PinKind } from '../shared/pins';
import type { BrGame, BrHud } from '../client/BrGame';
import { label } from '../client/prefs';
import { ui } from '../client/uiSound';

const SLOP = 7; // CSS pixels a finger may wander and still be a tap

export function PinIcon({ k, size = 22 }: { k: PinKind; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden><path d={PINS[k].d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/**
 * The island from the air. Wheel, drag and two fingers move it; a tap puts a marker the whole team sees.
 * Before the start a tap picks the beach instead.
 */
export function Chart({ h, game, touch, pick, canvas, onClose, children }: { h: BrHud; game: BrGame; touch: boolean; pick: boolean; canvas: RefObject<HTMLCanvasElement | null>; onClose: () => void; children?: ReactNode }) {
  const [kind, setKind] = useState<PinKind>(game.pinKind);
  const s = h.storm;
  const plan = !!h.field;
  const el = useRef<HTMLDivElement>(null);
  const down = useRef(new Map<number, { x: number; y: number }>());
  const move = useRef({ far: false, t: 0, gap: 0 });
  const choose = (k: PinKind) => {
    game.pinKind = k;
    setKind(k);
    ui.step();
  };
  useEffect(() => {
    if (plan) return;
    const zoom = (e: WheelEvent) => {
      e.preventDefault();
      const c = canvas.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      const q = c.clientWidth / r.width;
      // a mouse wheel comes in big steps, a touch pad in many small ones
      const d = Math.max(-1, Math.min(1, (e.deltaMode ? e.deltaY * 33 : e.deltaY) / 100));
      game.chart.zoom(Math.exp(-d * (e.ctrlKey ? 0.9 : 0.42)), (e.clientX - r.left - r.width / 2) * q, (e.clientY - r.top - r.height / 2) * q);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === '+' || e.key === '=') game.chart.zoom(1.5);
      else if (e.key === '-') game.chart.zoom(1 / 1.5);
      else if (e.key === '0') game.chart.all();
      else if (e.key === 'Delete' || e.key === 'Backspace') game.dropPin();
      else if (!pick && /^Digit[1-6]$/.test(e.code)) choose((Number(e.code[5]) - 1) as PinKind);
    };
    const box = el.current!;
    box.addEventListener('wheel', zoom, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      box.removeEventListener('wheel', zoom);
      window.removeEventListener('keydown', key);
      game.mapDrop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, plan, pick]);

  /** Places on the page to places on the canvas: big screens show the page enlarged. */
  const at = (e: { clientX: number; clientY: number }) => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    const q = c.clientWidth / r.width;
    return { x: (e.clientX - r.left) * q, y: (e.clientY - r.top) * q };
  };
  const onDown = (e: PointerEvent) => {
    if (plan || e.button === 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    down.current.set(e.pointerId, at(e));
    move.current = { far: down.current.size > 1 || (move.current.far && down.current.size > 1), t: performance.now(), gap: 0 };
    game.chart.grab();
  };
  const onMove = (e: PointerEvent) => {
    const was = down.current.get(e.pointerId);
    if (!was) return;
    const p = at(e);
    const m = move.current;
    if (down.current.size === 1) {
      if (!m.far && Math.hypot(p.x - was.x, p.y - was.y) < SLOP) return;
      const now = performance.now();
      game.mapDrag(p.x - was.x, p.y - was.y, m.far ? Math.max(0.004, (now - m.t) / 1000) : 0);
      m.far = true;
      m.t = now;
    } else {
      const other = [...down.current].find(([id]) => id !== e.pointerId)![1];
      const c = canvas.current!;
      const gap = Math.hypot(p.x - other.x, p.y - other.y);
      const old = Math.hypot(was.x - other.x, was.y - other.y);
      game.mapDrag((p.x - was.x) / 2, (p.y - was.y) / 2, 0);
      if (old > 12 && gap > 12) game.chart.zoom(gap / old, (p.x + other.x) / 2 - c.clientWidth / 2, (p.y + other.y) / 2 - c.clientHeight / 2, true);
      m.far = true;
    }
    down.current.set(e.pointerId, p);
  };
  const onUp = (e: PointerEvent) => {
    const was = down.current.get(e.pointerId);
    if (!was) return;
    down.current.delete(e.pointerId);
    const m = move.current;
    if (down.current.size) return;
    game.mapDrop();
    // a finger that rested before it left does not throw the map
    if (performance.now() - m.t > 90) game.chart.grab();
    if (m.far || e.type === 'pointercancel') return;
    const [x, z] = game.chart.at(was.x, was.y);
    if (pick) return game.landingNear(x, z);
    ui.step();
    if (e.button === 2 || game.pinAt(was.x, was.y)) game.dropPin();
    else game.setMarker(x, z, kind);
  };

  const picture = <canvas ref={canvas} width={1400} height={1400} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(e) => e.preventDefault()} />;
  const tools = !plan && (
    <div className="mp-z">
      <button type="button" aria-label="ซูมเข้า" onClick={() => game.chart.zoom(1.7)}><Plus size={22} /></button>
      <button type="button" aria-label="ซูมออก" onClick={() => game.chart.zoom(1 / 1.7)}><Minus size={22} /></button>
      <button type="button" aria-label="เห็นทั้งเกาะ" onClick={() => game.chart.all()}><Scan size={20} /></button>
      {!pick && <button type="button" aria-label="ไปที่ตัวเรา" onClick={() => game.mapMe()}><LocateFixed size={21} /></button>}
    </div>
  );
  if (plan || pick) return (
    <div ref={el} className={`ch fd ${pick ? 'pick' : ''}`} onClick={(e) => e.target === e.currentTarget && !pick && onClose()}>
      {children}
      <div className={`ch-m ${plan ? '' : 'air'}`}>{picture}{tools}</div>
      {plan && <aside className="ch-i"><h2>สนามบังเกอร์</h2><button type="button" className="sub" onClick={onClose}>{touch ? 'ปิด' : `ปิด (${label('map')})`}</button></aside>}
    </div>
  );
  return (
    <div ref={el} className="mp fd">
      {picture}
      <aside className="mp-i">
        <h2>เกาะคุ้งลม</h2>
        {s && s.next.length > 0 && <p className="warn"><b>พายุกำลังจะเข้า</b> {s.next.map((n, i) => <span key={n}>{i > 0 && ', '}<span>{n}</span></span>)}</p>}
        {s && <p><span>ยังแห้ง</span> <b className="num">{s.open}</b> <span>เขต</span></p>}
        <ul>
          <li><i style={{ background: 'repeating-linear-gradient(110deg, #1d3140 0 5px, #6f8796 5px 7px)' }} />พายุปิดแล้ว</li>
          <li><i style={{ background: 'rgba(245, 148, 36, 0.35)', border: '1.5px dashed #ffba30' }} />เขตพายุกำลังจะเข้า</li>
          <li><i style={{ background: 'repeating-linear-gradient(90deg, #4ae894 0 5px, transparent 5px 8px) center / 100% 3px no-repeat' }} />ทิศทางเขตปลอดภัย</li>
          <li><i style={{ background: 'linear-gradient(180deg, #2f9a63 0 45%, #f0b429 45%)' }} />รถพุ่มพวง ของดีท้ายรถ</li>
        </ul>
      </aside>
      <button type="button" className="mp-x" aria-label="ปิดแผนที่" onClick={onClose}><X size={24} /></button>
      {tools}
      <div className="mp-p">
        <div role="radiogroup" aria-label="ความหมายของหมุด">
          {PINS.map((p, i) => <button key={p.name} type="button" role="radio" aria-checked={kind === i} className={kind === i ? 'on' : ''} style={{ ['--c' as string]: p.hue }} onClick={() => choose(i as PinKind)}><PinIcon k={i as PinKind} /><span>{p.name}</span></button>)}
        </div>
        <button type="button" className="del" aria-label="เอาหมุดออก" onClick={() => (ui.back(), game.dropPin())}><Trash2 size={19} /></button>
      </div>
      <p className="mp-h">{touch ? 'แตะแผนที่เพื่อปักหมุด ทีมเห็นทันที ใช้สองนิ้วซูม' : 'คลิกปักหมุด คลิกขวาเอาออก ลากเพื่อเลื่อน หมุนล้อเพื่อซูม'}</p>
    </div>
  );
}
