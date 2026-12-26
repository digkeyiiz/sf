import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ui, wakeUiSound } from '../client/uiSound';

/** Value between two arrows. Left and right keys work too. */
export function Stepper<T extends string | number>({ id, name, list, value, onChange }: { id?: string; name: string; list: ReadonlyArray<readonly [T, string]>; value: T; onChange: (v: T) => void }) {
  const dir = useRef(1);
  const i = Math.max(0, list.findIndex(([k]) => k === value));
  const go = (d: number) => {
    dir.current = d;
    wakeUiSound();
    ui.step();
    onChange(list[(i + d + list.length) % list.length][0]);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(e.key === 'ArrowLeft' ? -1 : 1);
  };
  return (
    <div className="sp" role="group" aria-label={name} onKeyDown={key}>
      <button type="button" aria-label={`${name} ก่อนหน้า`} onClick={() => go(-1)}><ChevronLeft size={20} /></button>
      <output key={String(value)} id={id} className="flip" style={{ '--d': `${dir.current * 10}px` } as CSSProperties} aria-live="polite">{list[i][1]}</output>
      <button type="button" aria-label={`${name} ถัดไป`} data-nav onClick={() => go(1)}><ChevronRight size={20} /></button>
    </div>
  );
}
export function Slider({ name, value, min, max, step, show, onChange }: { name: string; value: number; min: number; max: number; step: number; show?: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className="sl">
      <input type="range" aria-label={name} min={min} max={max} step={step} value={value} data-nav style={{ '--v': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{show ? show(value) : value}</output>
    </div>
  );
}
export function Switch({ name, value, onChange, on = 'เปิด', off = 'ปิด' }: { name: string; value: boolean; onChange: (v: boolean) => void; on?: string; off?: string }) {
  const set = (v: boolean) => {
    if (v === value) return;
    wakeUiSound();
    ui.step();
    onChange(v);
  };
  return (
    <div className="sw" role="group" aria-label={name}>
      <button type="button" aria-pressed={!value} onClick={() => set(false)}>{off}</button>
      <button type="button" aria-pressed={value} data-nav onClick={() => set(true)}>{on}</button>
    </div>
  );
}
/** All choices of a row in sight at once. */
export function Choice<T extends string | number>({ name, list, value, onChange }: { name: string; list: ReadonlyArray<readonly [T, ReactNode]>; value: T; onChange: (v: T) => void }) {
  return (
    <div className="sg" role="group" aria-label={name}>
      <span>{name}</span>
      <div>{list.map(([k, l]) => <button key={String(k)} type="button" data-nav aria-pressed={k === value} onClick={() => { if (k === value) return; wakeUiSound(); ui.step(); onChange(k); }}>{l}</button>)}</div>
    </div>
  );
}
/** The painted side of a long-tail boat along the bottom of the page; its planks carry the menu. */
export function Hull({ children }: { children?: ReactNode }) {
  const line = (d: number) => `M0 ${22 + d} C300 ${30 + d} 640 ${31 + d} 800 ${24 + d} C900 ${19 + d} 960 ${9 + d} 1000 ${-4 + d}`;
  return (
    <div className="hull">
      <svg viewBox="0 0 1000 104" preserveAspectRatio="none" aria-hidden>
        <path d={`${line(0)} L1000 104 L0 104Z`} fill="#06191d" fillOpacity=".62" />
        <path d={`${line(48)} L1000 104 L0 104Z`} fill="#041216" fillOpacity=".48" />
        <g fill="none" vectorEffect="non-scaling-stroke">
          <path d={line(2)} stroke="#cf4630" strokeOpacity=".78" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
          <path d={line(6)} stroke="#f8efd9" strokeOpacity=".52" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d={line(10)} stroke="#f4b833" strokeOpacity=".85" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          <path d={line(14)} stroke="#52c8b8" strokeOpacity=".45" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {children}
    </div>
  );
}
export function Option({ name, children }: { name: string; children: ReactNode }) {
  return <div className="op"><span>{name}</span>{children}</div>;
}

/** Up and down walk through everything marked data-nav, so the menu works from the keyboard like on a console. */
export function menuKeys(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-nav]')].filter((x) => x.offsetParent && !(x as HTMLButtonElement).disabled);
  if (!all.length) return;
  e.preventDefault();
  const i = all.indexOf(document.activeElement as HTMLElement);
  all[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
  ui.hover();
}
/** Hover ticks for every control under one handler. */
let lastHover: Element | null = null;
export function hoverSound(e: { target: EventTarget }) {
  const b = (e.target as Element).closest?.('button, a, input[type=range]') ?? null;
  if (b && b !== lastHover) ui.hover();
  lastHover = b;
}
