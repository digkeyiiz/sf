import type { BrAction } from '../shared/sim';
import { surveyTown } from '../shared/horde';
import { World } from '../shared/world';
import { Solo, type SoloOpt } from './solo';

export type ToSolo = { k: 'go'; world: World; opt: SoloOpt } | { k: 'in'; a: number[] } | { k: 'act'; a: BrAction } | { k: 'ready' } | { k: 't'; dt: number };

let solo: Solo | null = null;
const say = (m: unknown) => (self as unknown as { postMessage(m: unknown): void }).postMessage(m);
self.onmessage = (e: MessageEvent<ToSolo>) => {
  const m = e.data;
  if (m.k === 'go') {
    const world = World.revive(m.world);
    if (m.opt.game === 'zom') while (!surveyTown(world, 1e6));
    solo = new Solo(world, m.opt, { events: (v) => say({ k: 'e', v }), snap: (v) => say({ k: 's', v }) });
    say({ k: 'i', v: solo.init() });
  } else if (!solo) return;
  else if (m.k === 'in') solo.input(m.a);
  else if (m.k === 'act') solo.act(m.a);
  else if (m.k === 'ready') solo.ready();
  else {
    solo.step(m.dt);
    say({ k: 'd' });
  }
};
