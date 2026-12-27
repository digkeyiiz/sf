import type { Look } from '../shared/avatar';
import type { World } from '../shared/world';
import { BrSim, type BotLevel, type BrAction, type BrEvent, type BrPlayer, type Snapshot } from '../shared/sim';
import { TDM, type GameKind, type ViewKind } from '../shared/tdm';
import type { BrInit } from './link';

export interface SoloOpt { seed: number; name: string; level: BotLevel; look: Look; squad: number; size: number; game: GameKind; view: ViewKind }

/** One player and the bots. It runs in a worker of its own, or on the page where a browser has no workers to give. */
export class Solo {
  sim: BrSim;
  me: BrPlayer;
  private acc = 0;
  constructor(world: World, private o: SoloOpt, private out: { events(e: BrEvent[]): void; snap(s: Snapshot): void }) {
    const tdm = o.game === 'tdm';
    this.sim = new BrSim(world, { seed: o.seed, size: tdm ? TDM.side * 2 : o.size, bots: true, level: o.level, lobby: o.game === 'br' ? 11 : 6, squad: tdm ? 1 : o.squad, game: o.game });
    this.me = this.sim.addPlayer('me', o.name, false, undefined, o.look);
    this.me.rtt = 0;
    // somebody to wait with
    this.sim.fill(12);
  }
  init(): BrInit {
    return { seed: this.sim.opt.seed, you: this.me.idx, taken: [], dropped: [], roster: this.sim.roster(), level: this.sim.opt.level, game: this.o.game, view: this.o.view };
  }
  input(a: number[]) {
    this.sim.input(this.me, a);
  }
  act(a: BrAction) {
    this.sim.act(this.me, a);
    this.flush();
  }
  ready() {
    this.sim.countdown = Math.min(this.sim.countdown, 0.1);
  }
  step(dt: number) {
    this.acc += Math.min(dt, 0.25);
    const step = 1 / 30;
    let ran = false;
    while (this.acc >= step) {
      this.acc -= step;
      this.sim.tick(step);
      ran = true;
    }
    if (!ran) return;
    this.flush();
    this.out.snap(this.sim.snapshot(this.me, null));
  }
  private flush() {
    if (!this.sim.events.length) return;
    const e = this.sim.events;
    this.sim.events = [];
    this.out.events(e.filter((v) => !('to' in v) || v.to === this.me.idx));
  }
}
