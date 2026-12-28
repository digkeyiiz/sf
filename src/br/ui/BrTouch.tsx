import { createContext, createElement, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, Backpack, CarFront, ChevronUp, CornerUpLeft, CornerUpRight, LogOut, Megaphone, MapPin, MessageSquare, Mic, MicOff, OctagonMinus, Repeat, Repeat2, ChevronDown, ChevronsDown, Crosshair, Eye, HeartPulse, Map as MapIcon, RotateCw, Settings2 } from 'lucide-react';
import type { BrGame, BrHud } from '../client/BrGame';
import { MODE } from '../shared/sim';
import { THROWN, itemName, type GunId, type ItemId } from '../shared/items';
import { NADE_ICON } from './Hud';
import { ItemIcon } from './ItemIcon';
import { Lv, levelOf } from './Vitals';

interface Ctl { S: number; down(e: React.PointerEvent): void; move(e: React.PointerEvent): void; up(e: React.PointerEvent): void }
const Pad = createContext<Ctl | null>(null);

/** Module-level on purpose: a component created during render would remount on every HUD tick and drop the finger. */
function Btn(p: { onDown: () => void; onUp?: () => void; onMove?: (dx: number, dy: number) => void; children: ReactNode; style: React.CSSProperties; k?: number; on?: boolean; drag?: boolean; fire?: boolean; label: string }) {
  const c = useContext(Pad)!;
  const size = c.S * (p.k ?? 1);
  const last = useRef([0, 0]);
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
        last.current = [e.clientX, e.clientY];
        p.onDown();
      }}
      onPointerMove={(e) => {
        if (p.drag) c.move(e);
        if (!p.onMove || !e.buttons) return;
        p.onMove(e.clientX - last.current[0], e.clientY - last.current[1]);
        last.current = [e.clientX, e.clientY];
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {p.children}
    </button>
  );
}

/** Landscape phone controls: floating stick on the left, drag-to-look on the right. */
/** The names on the narrow gun buttons: what tells two of them apart, not the word "gun". */
const SHORT: Record<GunId, string> = { ac5: 'เล็กกล 5.56', ac7: 'เล็กกล 7.62', rf5: 'เล็กยาว 5.56', dm7: 'ซุ่มยิงกึ่งออโต้', sn8: 'ซุ่มยิงลูกเลื่อน', sm9: 'กลมือ 9 มม.', sl9: 'กลมือยาว', sg12: 'ลูกซอง', pt9: 'ปืนพก', lm5: 'กลเบา 5.56', hm7: 'กลหนัก 7.62' };
const AID = ['firstaid', 'gauze', 'skewer', 'coconut'] as const;
/** One button on a phone: the big tin for bad wounds, gauze for small ones, food for scratches. */
const best = (h: BrHud) => {
  const has = (i: ItemId) => h.inv.some((q) => q.item === i);
  const order: ItemId[] = h.hp < 45 ? ['firstaid', 'gauze', 'skewer', 'coconut'] : h.hp < 78 ? ['gauze', 'skewer', 'firstaid', 'coconut'] : ['skewer', 'coconut', 'gauze', 'firstaid'];
  return order.find(has) ?? 'gauze';
};
export function BrTouch({ game, h, onUi, onChat, scale }: { onChat?: () => void; game: BrGame; h: BrHud; onUi: (w: 'inv' | 'map' | 'menu') => void; scale: number }) {
  const [stick, setStick] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const [vh, setVh] = useState(() => (typeof window === 'undefined' ? 400 : window.innerHeight));
  const mv = useRef<{ id: number; x: number; y: number } | null>(null);
  const look = useRef<Map<number, { x: number; y: number }>>(new Map());
  useEffect(() => {
    const on = () => setVh(window.innerHeight);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const driving = !!h.car && h.car.seat === 0 && !h.car.boat;
  useEffect(() => {
    if (!driving) game.brake(false);
  }, [driving, game]);
  useEffect(() => () => {
    game.setMove(0, 0);
    game.brake(false);
  }, [game]);
  const S = Math.round(Math.max(40, Math.min(54, Math.min(vh, 440) * 0.122)) * scale);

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
  const dead = h.mode === MODE.dead;
  const heal = AID.map((k) => h.inv.find((i) => i.item === k)).find(Boolean);
  const sprinting = !!stick && -stick.dy / 56 > 0.84 && Math.abs(stick.dx) < 34;
  const safeR = 'max(12px, env(safe-area-inset-right))';
  const safeL = 'max(12px, env(safe-area-inset-left))';
  const safeB = 'max(10px, env(safe-area-inset-bottom))';
  return (
    <Pad.Provider value={ctl}>
    <div className="absolute inset-0" style={{ touchAction: 'none' }}>
      {!dead && (
        <div
          className="absolute left-0 top-[24%] bottom-0 w-[42%]"
          onPointerDown={(e) => {
            if (mv.current) return;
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
          onPointerUp={(e) => {
            if (mv.current?.id !== e.pointerId) return;
            mv.current = null;
            setStick(null);
            game.setMove(0, 0);
          }}
          onPointerCancel={(e) => {
            if (mv.current?.id !== e.pointerId) return;
            mv.current = null;
            setStick(null);
            game.setMove(0, 0);
          }}
        />
      )}
      <div className="absolute right-0 top-0 bottom-0 w-[58%]" onPointerDown={lookDown} onPointerMove={lookMove} onPointerUp={lookUp} onPointerCancel={lookUp} />
      {!dead && (
        <div className={`tb-joy ${stick ? 'on' : ''} ${sprinting ? 'sprint' : ''}`} style={stick ? { left: stick.x, top: stick.y } : { left: `calc(${safeL} + 72px)`, top: `calc(100% - ${safeB} - 74px)` }}>
          {sprinting && <ChevronUp size={13} className="tb-joy-up" aria-hidden />}
          <div className="tb-joy-knob" style={{ transform: `translate(${stick?.dx ?? 0}px, ${stick?.dy ?? 0}px)` }} />
        </div>
      )}
      {h.car && (
        <>
          <Btn label="ลงรถ" k={1.0} onDown={() => game.interact()} style={h.car.busy ? { right: safeR, bottom: `calc(${safeB} + ${S * 2.15}px)` } : { right: safeR, bottom: `calc(${safeB} + ${S * 0.98}px)` }}><LogOut className="w-5 h-5" /></Btn>
          <Btn label="สลับที่นั่ง" k={0.88} onDown={() => game.switchSeat()} style={h.car.busy ? { right: `calc(${safeR} + ${S * 1.12}px)`, bottom: `calc(${safeB} + ${S * 2.2}px)` } : { right: safeR, bottom: safeB }}><Repeat2 className="w-5 h-5" /></Btn>
          {driving && <Btn label="แตร" k={0.86} onDown={() => game.honk()} style={{ right: safeR, bottom: `calc(${safeB} + ${S * 1.08}px)` }}><Megaphone className="w-5 h-5" /></Btn>}
          {driving && <Btn label="เบรกมือ" k={1.36} onDown={() => game.brake(true)} onUp={() => game.brake(false)} style={{ right: `calc(${safeR} + ${S * 1.1}px)`, bottom: `calc(${safeB} + ${S * 0.45}px)` }}><OctagonMinus className="w-7 h-7" /></Btn>}
        </>
      )}
      {h.helpNear && <button type="button" onPointerDown={(e) => (e.stopPropagation(), game.interact())} className="tb-p help" style={{ left: '54%', top: '60%' }}>ช่วย {h.helpNear}</button>}
      {h.carNear && !h.car && (
        <button type="button" onPointerDown={(e) => (e.stopPropagation(), game.enterCar())} className="tb-p" style={{ left: '56%', top: '52%' }}><CarFront className="w-4 h-4" />{h.carNear}</button>
      )}
      {foot && !h.car?.busy && !h.knocked && (
        <>
          <Btn label="ยิง" k={1.48} drag fire onDown={() => game.setFire(true)} onUp={() => game.setFire(false)} style={{ right: `calc(${safeR} + ${S * 1.12}px)`, bottom: `calc(${safeB} + ${S * 1.04}px)` }}><Crosshair className="w-8 h-8" /></Btn>
          <Btn label="ยิงซ้าย" k={0.96} drag fire onDown={() => game.setFire(true)} onUp={() => game.setFire(false)} style={{ left: `calc(${safeL} + 10px)`, top: '48%' }}><Crosshair className="w-5 h-5" /></Btn>
          <Btn label="เล็ง" k={1.04} on={h.ads} onDown={() => game.toggleAds()} style={{ right: safeR, bottom: `calc(${safeB} + ${S * 2.1}px)` }}><Eye className="w-5 h-5" /></Btn>
          {!h.car && h.stance < 2 && <Btn label="เอียงซ้าย" k={0.74} onDown={() => game.toggleLean(-1)} style={{ right: `calc(${safeR} + ${S * 2.02}px)`, bottom: `calc(${safeB} + ${S * 3.05}px)` }}><CornerUpLeft className="w-4 h-4" /></Btn>}
          {!h.car && h.stance < 2 && <Btn label="เอียงขวา" k={0.74} onDown={() => game.toggleLean(1)} style={{ right: `calc(${safeR} + ${S * 1.16}px)`, bottom: `calc(${safeB} + ${S * 3.05}px)` }}><CornerUpRight className="w-4 h-4" /></Btn>}
          {!h.car && <Btn label="กระโดด" k={0.92} onDown={() => game.jump()} style={{ right: safeR, bottom: `calc(${safeB} + ${S * 1.04}px)` }}><ArrowUp className="w-5 h-5" /></Btn>}
          {!h.car && <Btn label="ย่อ" k={0.88} on={h.stance === 1} onDown={() => game.stance(1)} style={{ right: safeR, bottom: safeB }}><ChevronDown className="w-5 h-5" /></Btn>}
          {!h.car && <Btn label="หมอบ" k={0.86} on={h.stance === 2} onDown={() => game.stance(2)} style={{ right: `calc(${safeR} + ${S * 1.02}px)`, bottom: safeB }}><ChevronsDown className="w-5 h-5" /></Btn>}
          <Btn label="บรรจุกระสุน" k={0.84} onDown={() => game.act({ t: 'reload' })} style={{ right: `calc(${safeR} + ${S * 2.66}px)`, bottom: `calc(${safeB} + 2px)` }}><RotateCw className="w-4 h-4" /></Btn>
          {h.nades.length > 0 && <Btn label={itemName(THROWN[h.nade])} k={0.84} onDown={() => game.armNade()} onUp={() => game.throwNade()} style={{ right: `calc(${safeR} + ${S * 2.66}px)`, bottom: `calc(${safeB} + ${S * 1.06}px)` }}>{createElement(NADE_ICON[h.nade], { className: 'w-4 h-4' })}</Btn>}
          {h.nades.length > 1 && <Btn label="เปลี่ยนชนิดระเบิด" k={0.68} onDown={() => game.nextNade()} style={{ right: `calc(${safeR} + ${S * 2.66}px)`, bottom: `calc(${safeB} + ${S * 2.04}px)` }}><Repeat className="w-3.5 h-3.5" /></Btn>}
          {heal && (h.hp < 100 || h.use > 0) && <Btn label="รักษา" k={0.88} on={h.use > 0} onDown={() => game.use(best(h))} style={{ left: `calc(50% - ${S * 3.4}px)`, bottom: `calc(${safeB} + 2px)` }}><HeartPulse className="w-5 h-5" /></Btn>}
          {!h.fpp && <Btn label="สลับไหล่กล้อง" k={0.72} onDown={() => game.toggleView()} style={{ right: safeR, top: 50 }}><Repeat2 className="w-4 h-4" /></Btn>}
          {h.team.length > 0 && <Btn label="ชี้เป้า" k={0.72} onDown={() => game.pingDown()} onMove={(x, y) => game.pingMove(x, y)} onUp={() => game.pingUp()} style={{ right: `calc(${safeR} + ${S * 0.84}px)`, top: 50 }}><MapPin className="w-4 h-4" /></Btn>}
          {h.team.length > 0 && <Btn label="ตามมา" k={0.72} onDown={() => game.say(0)} style={{ right: `calc(${safeR} + ${S * 1.68}px)`, top: 50 }}><Megaphone className="w-4 h-4" /></Btn>}
          {h.mic && <Btn label="เปิด-ปิดไมค์ทีม" k={0.72} on={h.mic.on} onDown={() => game.toggleTalk()} style={{ right: `calc(${safeR} + ${S * (h.team.length ? 2.52 : 0.84)}px)`, top: 50 }}>{h.mic.on ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 opacity-75" />}</Btn>}
          {h.mic && onChat && <Btn label="พิมพ์คุยกับทีม" k={0.72} onDown={() => {}} onUp={onChat} style={{ right: `calc(${safeR} + ${S * (h.team.length ? 3.36 : 1.68)}px)`, top: 50 }}><MessageSquare className="w-4 h-4" /></Btn>}
          <div className="tb-r">
            {h.guns.map((g, i) => g && (
              <button key={i} type="button" onPointerDown={() => game.slot(i)} className={`tb-g ${h.cur === i ? 'on' : ''}`}>
                <ItemIcon id={g.id} /><span>{SHORT[g.id]}</span>
              </button>
            ))}
            {h.tool && <button type="button" onPointerDown={() => game.slot(3)} className={`tb-g tool ${h.cur === 3 ? 'on' : ''}`} aria-label={itemName(h.tool)}><ItemIcon id={h.tool} /></button>}
          </div>
          {!h.car && h.near.length > 0 && (
            <div className="absolute flex flex-col gap-1 w-[152px]" style={{ right: `calc(${safeR} + ${S * 3.65}px)`, top: '24%' }}>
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
      <div className="absolute flex gap-1.5" style={{ left: `calc(${safeL} + 96px)`, top: 6 }}>
        {/* click, not pointerdown: the panel would open under the finger and swallow the same tap */}
        {([['กระเป๋า', 'inv', Backpack], ['แผนที่', 'map', MapIcon], ['ตั้งค่า', 'menu', Settings2]] as const).map(([l, k, I]) => (
          <button key={k} type="button" aria-label={l} onClick={() => onUi(k)} className="tb-s"><I className="w-4 h-4" /></button>
        ))}
      </div>
    </div>
    </Pad.Provider>
  );
}
