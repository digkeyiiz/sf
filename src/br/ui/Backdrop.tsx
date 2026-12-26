import { useEffect, useRef, useState } from 'react';
import './br.css';
import { getWorld } from '../shared/world';
import { BR_QUALITY } from '../client/quality';
import { brAssets, loadTier, pickTier } from '../client/loader';
import { detectTouchDevice } from '../../shared/controls';
import { usePrefs } from '../client/prefs';
import { score } from '../client/uiSound';
import type { Stage, StageActor, StageView } from '../client/stage';
import type { WeatherId } from '../client/weather';
import { coverUrl } from './cover';

/** The scene outlives single screens: start, squad room and settings share one island. */
interface Live { box: HTMLDivElement; stage: Stage | null; ready: boolean; bye: number; wake: Set<() => void> }
let live: Live | null = null;
let last: { view: StageView; weather: WeatherId; actors: StageActor[] } = { view: 'main', weather: 'golden', actors: [] };
const raf = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

async function build(l: Live) {
  const { t } = pickTier(detectTouchDevice(), loadTier());
  const Q = BR_QUALITY[t];
  const A = await brAssets(t, () => {}).p;
  if (live !== l) return;
  await raf();
  const w = getWorld();
  const { Stage: S } = await import('../client/stage');
  if (live !== l) return;
  const s = new S(l.box, w, A, Q);
  l.stage = s;
  s.onReady = () => {
    l.ready = true;
    l.wake.forEach((f) => f());
  };
  s.setWeather(last.weather);
  s.setView(last.view);
  s.setActors(last.actors);
  await raf();
  if (live === l) await s.start();
}
/** Ends the scene and hands over its last picture for the loading screen. */
export function takeStage(): string {
  if (!live) return '';
  const l = live;
  live = null;
  clearTimeout(l.bye);
  const pic = l.ready && l.stage ? l.stage.snapshot() : '';
  l.stage?.dispose();
  l.box.remove();
  return pic;
}
export const stageClose = (on: boolean) => {
  if (live?.stage) live.stage.close = on;
};
/** Whether the island behind the menu is running or on its way. */
export const sceneRuns = () => !!live;
export const stageSpin = (d: number) => {
  if (live?.stage) live.stage.spin += d;
};

export function Backdrop({ view, weather = 'golden', actors, shade = '', mood = '' }: { view: StageView; weather?: WeatherId; actors: StageActor[]; shade?: '' | 'left' | 'deep' | 'both'; mood?: '' | 'br' | 'tdm' | 'zom' }) {
  const host = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(() => !!live?.ready);
  const pf = usePrefs();
  const sig = actors.map((a) => `${a.key}:${a.look}:${a.name ?? ''}:${a.dim ? 1 : 0}:${a.bare ? 1 : 0}`).join('|');
  last = { view, weather, actors };
  useEffect(() => {
    score.play();
    return () => score.stop();
  }, []);
  useEffect(() => {
    let want = pf.scene === 'on';
    if (pf.scene === 'auto') {
      try {
        want = !detectTouchDevice() && pickTier(false, loadTier()).t !== 'low';
      } catch {
        want = false;
      }
    }
    if (!want) {
      takeStage();
      setOn(false);
      return;
    }
    const fresh = !live;
    const l: Live = (live ??= { box: document.createElement('div'), stage: null, ready: false, bye: 0, wake: new Set() });
    clearTimeout(l.bye);
    l.box.style.cssText = 'position:absolute;inset:0';
    host.current!.appendChild(l.box);
    const wake = () => setOn(true);
    l.wake.add(wake);
    setOn(l.ready);
    if (fresh) build(l).catch((e) => {
      console.warn('menu scene', e);
      if (live === l) takeStage();
    });
    return () => {
      l.wake.delete(wake);
      l.bye = window.setTimeout(() => live === l && takeStage(), 500);
    };
  }, [pf.scene]);
  useEffect(() => live?.stage?.setView(view), [view]);
  useEffect(() => live?.stage?.setWeather(weather), [weather]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => live?.stage?.setActors(actors), [sig]);
  return (
    <div className="st fd">
      <div className={`st-still move ${view === 'gear' ? 'far' : ''} ${mood ? `mood-${mood}` : ''}`} style={{ backgroundImage: `url(${coverUrl()})`, opacity: on ? 0 : 1 }} />
      <div ref={host} className={`st-canvas ${on ? 'on' : ''}`} />
      <div className={`st-shade ${shade}`} />
      <div key={mood || 'base'} className={`st-mood ${mood ? `st-mood-${mood}` : ''}`} aria-hidden />
    </div>
  );
}
