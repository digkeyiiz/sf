import { useEffect, useRef, useState } from 'react';
import type { Look } from '../shared/avatar';
import { detectTouchDevice } from '../../shared/controls';
import { brAssets, loadTier, pickTier } from '../client/loader';
import type { DollView } from '../client/doll';
import { sceneRuns } from './Backdrop';

let view: DollView | null = null;
/** Turning by drag; the live island listens on its own. */
export const dollSpin = (d: number) => {
  if (view) view.spin += d;
};

/** Figure for devices that do not run the live island behind the menu. */
export function Doll({ look, close = false }: { look: Look; close?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const now = useRef(look);
  now.current = look;
  useEffect(() => {
    if (sceneRuns()) return;
    let dead = false;
    let mine: DollView | null = null;
    const canvas = document.createElement('canvas');
    void (async () => {
      try {
        const A = await brAssets(pickTier(detectTouchDevice(), loadTier()).t, () => {}).p;
        const { DollView: D } = await import('../client/doll');
        if (dead || !box.current) return;
        box.current.appendChild(canvas);
        view = mine = new D(canvas, A);
        mine.show(now.current);
        setReady(true);
      } catch (e) {
        console.warn('figure', e);
      }
    })();
    return () => {
      dead = true;
      mine?.dispose();
      if (view === mine) view = null;
      canvas.remove();
    };
  }, []);
  useEffect(() => view?.show(look), [look]);
  useEffect(() => {
    if (view) view.close = close ? 1 : 0;
  }, [close, ready]);
  return <div className="dl" ref={box} aria-hidden="true" />;
}
