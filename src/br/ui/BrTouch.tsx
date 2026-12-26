import { createContext, createElement, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, Backpack, CarFront, CornerUpLeft, CornerUpRight, LogOut, Megaphone, MapPin, Mic, OctagonMinus, Repeat, Repeat2, ChevronDown, ChevronsDown, Crosshair, Eye, HeartPulse, Map as MapIcon, RotateCw, Settings2 } from 'lucide-react';
import type { BrGame, BrHud } from '../client/BrGame';
import { MODE } from '../shared/sim';
import { GUNS, THROWN, itemName, type ItemId } from '../shared/items';
import { NADE_ICON } from './Hud';
import { ItemIcon } from './ItemIcon';
import { Lv, levelOf } from './Vitals';

interface Ctl { S: number; down(e: React.PointerEvent): void; move(e: React.PointerEvent): void; up(e: React.PointerEvent): void }
const Pad = createContext<Ctl | null>(null);

/** Module-level on purpose: a component created during render would remount on every HUD tick and drop the finger. */
function Btn(p: { onDown: () => void; onUp?: () => void; children: ReactNode; style: React.CSSProperties; k?: number; on?: boolean; drag?: boolean; fire?: boolean; label: string }) {
  const c = useContext(Pad)!;
  const size = c.S * (p.k ?? 1);
  const end = (e: React.PointerEvent) => {
    c.up(e);
    p.onUp?.();
  };
  return (
    <button
      type="button"
      aria-label={p.label}
      className={`tb ${p.on ? 'on' : ''} ${p.fire ? 'fire' : ''}`}
      style={{ width: size, height: size, touchAction: 'none', ...p.style }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        if (p.drag) c.down(e);
        p.onDown();
      }}
      onPointerMove={(e) => p.drag && c.move(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {p.children}
    </button>
  );
}

/** Landscape phone controls: floating stick on the left, drag-to-look on the right. */
const AID = ['firstaid', 'gauze', 'skewer', 'coconut'] as const;
/** One button on a phone: the big tin for bad wounds, gauze for small ones, food for scratches. */
const best = (h: BrHud) => {
  const has = (i: ItemId) => h.inv.some((q) => q.item === i);
  const order: ItemId[] = h.hp < 45 ? ['firstaid', 'gauze', 'skewer', 'coconut'] : h.hp < 78 ? ['gauze', 'skewer', 'firstaid', 'coconut'] : ['skewer', 'coconut', 'gauze', 'firstaid'];
  return order.find(has) ?? 'gauze';
};
export function BrTouch({ game, h, onUi, scale }: { game: BrGame; h: BrHud; onUi: (w: 'inv' | 'map' | 'menu') => void; scale: number }) {
  const [stick, setStick] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const mv = useRef<{ id: number; x: number; y: number } | null>(null);
  const look = useRef<Map<number, { x: number; y: number }>>(new Map());
  const S = 54 * scale;

  const lookDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    look.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const lookMove = (e: React.PointerEvent) => {
    const l = look.current.get(e.pointerId);
    if (!l) return;
    game.look(e.clientX - l.x, e.clientY - l.y);
    l.x = e.clientX;
    l.y = e.clientY;
  };
  const lookUp = (e: React.PointerEvent) => look.current.delete(e.pointerId);

  const ctl = useMemo<Ctl>(() => ({ S, down: lookDown, move: lookMove, up: lookUp }), [S]);
  const foot = h.mode === MODE.ground || h.mode === MODE.wait;
  const heal = AID.map((k) => h.inv.find((i) => i.item === k)).find(Boolean);
  const safeR = 'max(14px, env(safe-area-inset-right))';
  const safeL = 'max(14px, env(safe-area-inset-left))';
  return (
    <Pad.Provider value={ctl}>
    <div className="absolute inset-0" style={{ touchAction: 'none' }}>
      <div
        className="absolute left-0 top-[24%] bottom-0 w-[42%]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          mv.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          setStick({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
        }}
        onPointerMove={(e) => {
          if (mv.current?.id !== e.pointerId) return;
          const dx = e.clientX - mv.current.x;
          const dy = e.clientY - mv.current.y;
          const l = Math.hypot(dx, dy);
          const k = l > 56 ? 56 / l : 1;
          setStick({ x: mv.current.x, y: mv.current.y, dx: dx * k, dy: dy * k });
          game.setMove((dx * k) / 56, (-dy * k) / 56);
        }}
        onPointerUp={() => {
          mv.current = null;
          setStick(null);
          game.setMove(0, 0);
        }}
        onPointerCancel={() => {
          mv.current = null;
          setStick(null);
          game.setMove(0, 0);
        }}
      />
      <div className="absolute right-0 top-0 bottom-0 w-[58%]" onPointerDown={lookDown} onPointerMove={lookMove} onPointerUp={lookUp} onPointerCancel={lookUp} />
      <div className="absolute pointer-events-none rounded-full border-2 border-white/35 bg-black/15 w-28 h-28 -ml-14 -mt-14" style={stick ? { left: stick.x, top: stick.y } : { left: `calc(${safeL} + 84px)`, top: 'calc(100% - 96px)', opacity: 0.5 }}>
        <div className="absolute left-1/2 top-1/2 w-12 h-12 -ml-6 -mt-6 rounded-full bg-white/55" style={{ transform: `translate(${stick?.dx ?? 0}px, ${stick?.dy ?? 0}px)` }} />
      </div>
      {h.mic && <Btn label="พูดกับทีม" k={0.8} on={h.mic.on} onDown={() => game.talk(true)} onUp={() => game.talk(false)} style={{ right: `calc(${safeR} + ${S * 1.9}px)`, top: 96 }}><Mic className="w-5 h-5" /></Btn>}
      {h.car && (
        <>
          <Btn label="ลงรถ" k={1.1} onDown={() => game.interact()} style={{ right: safeR, bottom: S * 3.6 }}><LogOut className="w-6 h-6" /></Btn>
          <Btn label="สลับที่นั่ง" onDown={() => game.switchSeat()} style={{ right: `calc(${safeR} + ${S * 1.25}px)`, bottom: S * 3.65 }}><Repeat2 className="w-6 h-6" /></Btn>
          {h.car.seat === 0 && !h.car.boat && <Btn label="แตร" onDown={() => game.honk()} style={{ right: safeR, bottom: S * 2.4 }}><Megaphone className="w-5 h-5" /></Btn>}
          {h.car.seat === 0 && !h.car.boat && <Btn label="เบรกมือ" k={1.5} onDown={() => game.brake(true)} onUp={() => game.brake(false)} style={{ right: `calc(${safeR} + ${S * 1.15}px)`, bottom: S * 0.8 }}><OctagonMinus className="w-8 h-8" /></Btn>}
        </>
      )}
      {h.helpNear && <button type="button" onPointerDown={(e) => (e.stopPropagation(), game.interact())} className="tb-p help" style={{ left: '54%', top: '60%' }}>ช่วย {h.helpNear}</button>}
      {h.carNear && !h.car && (
        <button type="button" onPointerDown={(e) => (e.stopPropagation(), game.enterCar())} className="tb-p" style={{ left: '56%', top: '52%' }}><CarFront className="w-5 h-5" />{h.carNear}</button>
      )}
      {foot && !h.car?.busy && !h.knocked && (
        <>
          <Btn label="ยิง" k={1.55} drag fire onDown={() => game.setFire(true)} onUp={() => game.setFire(false)} style={{ right: `calc(${safeR} + ${S * 1.15}px)`, bottom: S * 0.95 }}><Crosshair className="w-9 h-9" /></Btn>
          <Btn label="ยิงซ้าย" k={1.1} drag fire onDown={() => game.setFire(true)} onUp={() => game.setFire(false)} style={{ left: `calc(${safeL} + 20px)`, top: '42%' }}><Crosshair className="w-6 h-6" /></Btn>
          <Btn label="เล็ง" k={1.1} on={h.ads} onDown={() => game.toggleAds()} style={{ right: safeR, bottom: S * 2.35 }}><Eye className="w-6 h-6" /></Btn>
          {!h.car && h.stance < 2 && <Btn label="เอียงซ้าย" k={0.8} onDown={() => game.toggleLean(-1)} style={{ right: `calc(${safeR} + ${S * 2.2}px)`, bottom: S * 3.3 }}><CornerUpLeft className="w-5 h-5" /></Btn>}
          {!h.car && h.stance < 2 && <Btn label="เอียงขวา" k={0.8} onDown={() => game.toggleLean(1)} style={{ right: `calc(${safeR} + ${S * 1.25}px)`, bottom: S * 3.3 }}><CornerUpRight className="w-5 h-5" /></Btn>}
          {!h.car && <Btn label="กระโดด" onDown={() => game.jump()} style={{ right: safeR, bottom: S * 1.2 }}><ArrowUp className="w-6 h-6" /></Btn>}
          {!h.car && <Btn label="ย่อ" on={h.stance === 1} onDown={() => game.stance(1)} style={{ right: safeR, bottom: 12 }}><ChevronDown className="w-6 h-6" /></Btn>}
          {!h.car && <Btn label="หมอบ" on={h.stance === 2} onDown={() => game.stance(2)} style={{ right: `calc(${safeR} + ${S * 1.15}px)`, bottom: 12 - S * 0.12 }} k={0.95}><ChevronsDown className="w-6 h-6" /></Btn>}
          <Btn label="บรรจุกระสุน" onDown={() => game.act({ t: 'reload' })} style={{ right: `calc(${safeR} + ${S * 2.9}px)`, bottom: 14 }}><RotateCw className="w-5 h-5" /></Btn>
          {h.nades.length > 0 && <Btn label={itemName(THROWN[h.nade])} onDown={() => game.armNade()} onUp={() => game.throwNade()} style={{ right: `calc(${safeR} + ${S * 2.95}px)`, bottom: S * 1.35 }}>{createElement(NADE_ICON[h.nade], { className: 'w-5 h-5' })}</Btn>}
          {h.nades.length > 1 && <Btn label="เปลี่ยนชนิดระเบิด" onDown={() => game.nextNade()} style={{ right: `calc(${safeR} + ${S * 2.6}px)`, bottom: S * 2.45 }} k={0.72}><Repeat className="w-4 h-4" /></Btn>}
          {heal && (h.hp < 100 || h.use > 0) && <Btn label="รักษา" on={h.use > 0} onDown={() => game.use(best(h))} style={{ left: `calc(50% - ${S * 3.75}px)`, bottom: 10 }}><HeartPulse className="w-6 h-6" /></Btn>}
          {h.team.length > 0 && <Btn label="ชี้เป้า" k={0.8} onDown={() => game.ping()} style={{ right: safeR, top: 96 + S * 0.95 }}><MapPin className="w-5 h-5" /></Btn>}
          {h.team.length > 0 && <Btn label="ตามมา" k={0.8} onDown={() => game.say(0)} style={{ right: `calc(${safeR} + ${S * 0.95}px)`, top: 96 }}><Megaphone className="w-5 h-5" /></Btn>}
          {!h.fpp && <Btn label="สลับไหล่กล้อง" k={0.8} onDown={() => game.toggleView()} style={{ right: safeR, top: 96 }}><Repeat2 className="w-5 h-5" /></Btn>}
          <div className="tb-r">
            {h.guns.map((g, i) => g && (
              <button key={i} type="button" onPointerDown={() => game.slot(i)} className={`tb-g ${h.cur === i ? 'on' : ''}`}>
                <ItemIcon id={g.id} /><span>{GUNS[g.id].name}</span>
              </button>
            ))}
            {h.tool && <button type="button" onPointerDown={() => game.slot(3)} className={`tb-g tool ${h.cur === 3 ? 'on' : ''}`} aria-label={itemName(h.tool)}><ItemIcon id={h.tool} /></button>}
          </div>
          {!h.car && h.near.length > 0 && (
            <div className="absolute flex flex-col gap-1 w-[170px]" style={{ right: '33%', top: '26%' }}>
              {h.near.slice(0, 4).map((n) => (
                <button key={n.id} type="button" onPointerDown={(e) => (e.stopPropagation(), game.pick(n.id))} className={`tb-n ${n.better ? 'on' : ''}`}>
                  <span><ItemIcon id={n.item} /></span>
                  <span className="truncate">{n.name}{n.n > 1 ? ` ×${n.n}` : ''}</span><Lv n={levelOf(n.item)} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <div className="absolute flex gap-2" style={{ left: 'calc(max(10px, env(safe-area-inset-left)) + 124px)', top: 8 }}>
        {/* click, not pointerdown: the panel would open under the finger and swallow the same tap */}
        {([['กระเป๋า', 'inv', Backpack], ['แผนที่', 'map', MapIcon], ['ตั้งค่า', 'menu', Settings2]] as const).map(([l, k, I]) => (
          <button key={k} type="button" aria-label={l} onClick={() => onUi(k)} className="tb-s"><I className="w-5 h-5" /></button>
        ))}
      </div>
    </div>
    </Pad.Provider>
  );
}
