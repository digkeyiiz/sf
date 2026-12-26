import type { Socket } from 'socket.io-client';
import type { Look } from '../shared/avatar';
import type { World } from '../shared/world';
import { BrSim, type BotLevel, type BrAction, type BrEvent, type BrPlayer, type RosterRow, type Snapshot } from '../shared/sim';
import { TDM, type GameKind, type ViewKind } from '../shared/tdm';
import type { Loot } from '../shared/items';
import { weatherFor, type WeatherId } from './weather';

export interface BrInit { seed: number; you: number; taken: number[]; dropped: Loot[]; roster: RosterRow[]; game?: GameKind; view?: ViewKind; level?: BotLevel; room?: string; vans?: Array<[number, number, number]>; squad?: number; at?: [number, number, number, number, number] }
export interface BrLinkEvents { init(i: BrInit): void; snap(s: Snapshot): void; events(e: BrEvent[]): void; closed(reason: string): void; lost?(on: boolean): void; voice?(from: number, b: ArrayBuffer): void }
export interface BrLink {
  online: boolean;
  ping: number;
  start(cb: BrLinkEvents): void;
  input(a: number[]): void;
  act(a: BrAction): void;
  /** squad voice, online only */
  voice?(b: ArrayBuffer): void;
  ready(): void;
  update(dt: number): void;
  dispose(): void;
}

/** Offline match against bots: the full simulation runs inside the tab, so there is no lag at all. */
export class LocalLink implements BrLink {
  online = false;
  ping = 0;
  sim: BrSim;
  me: BrPlayer;
  private cb!: BrLinkEvents;
  private acc = 0;
  private n = 0;
  constructor(private world: World, name: string, level: BotLevel, look: Look, squad = 1, weather: WeatherId | 'any' = 'any', size = 50, private game: GameKind = 'br', private view: ViewKind = 'tpp') {
    // the seed decides the weather, so a chosen sky just means picking a fitting seed
    let seed = Math.floor(Math.random() * 1e9);
    for (let i = 0; i < 400 && weather !== 'any' && weatherFor(seed).id !== weather; i++) seed = Math.floor(Math.random() * 1e9);
    this.sim = new BrSim(world, { seed, size: game === 'tdm' ? TDM.side * 2 : size, bots: true, level, lobby: 6, squad: game === 'tdm' ? 1 : squad, game });
    this.me = this.sim.addPlayer('me', name, false, undefined, look);
    this.me.rtt = 0;
  }
  start(cb: BrLinkEvents) {
    this.cb = cb;
    cb.init({ seed: this.sim.opt.seed, you: this.me.idx, taken: [], dropped: [], roster: this.sim.roster(), level: this.sim.opt.level, game: this.game, view: this.view });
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
  private flush() {
    if (!this.sim.events.length) return;
    const e = this.sim.events;
    this.sim.events = [];
    this.cb.events(e.filter((v) => !('to' in v) || v.to === this.me.idx));
  }
  update(dt: number) {
    this.acc += Math.min(dt, 0.25);
    const step = 1 / 30;
    let ran = false;
    while (this.acc >= step) {
      this.acc -= step;
      this.sim.tick(step);
      ran = true;
    }
    if (ran) {
      this.flush();
      this.cb.snap(this.sim.snapshot(this.me, null));
      this.n++;
    }
  }
  dispose() {
    this.sim.players.length = 0;
  }
}

/** Online match: same protocol, the simulation lives on the Node server. */
export class NetLink implements BrLink {
  online = true;
  ping = 0;
  private cb: BrLinkEvents | null = null;
  private timer = 0;
  private onInit = (i: BrInit) => this.cb?.init(i);
  private onSnap = (s: Snapshot) => this.cb?.snap(s);
  private onEv = (e: BrEvent[]) => this.cb?.events(e);
  private onVoice = (from: number, b: ArrayBuffer) => this.cb?.voice?.(from, b);
  private live = false; // seated in a match, so a dropped socket is worth winning back
  private giveUp = 0;
  private onOver = (m?: string) => {
    this.live = false;
    this.cb?.closed(m || 'แมตช์นี้จบแล้ว');
  };
  private onDown = () => {
    if (!this.live) return this.cb?.closed('การเชื่อมต่อหลุด');
    this.cb?.lost?.(true);
    clearTimeout(this.giveUp);
    this.giveUp = window.setTimeout(() => this.cb?.closed('ต่อเน็ตกลับไม่ทันเวลา'), 44_000);
  };
  private onUp = () => {
    if (!this.live) return;
    this.s.emit('br:join', { ...this.join, resume: true }, (r: { ok: boolean; error?: string }) => {
      clearTimeout(this.giveUp);
      if (r?.ok) this.cb?.lost?.(false);
      else this.cb?.closed(r?.error || 'กลับเข้าแมตช์ไม่ได้');
    });
  };
  constructor(private s: Socket, private join: Record<string, unknown>) {}
  start(cb: BrLinkEvents) {
    this.cb = cb;
    this.s.on('br:init', this.onInit);
    this.s.on('br:s', this.onSnap);
    this.s.on('br:e', this.onEv);
    this.s.on('br:over', this.onOver);
    this.s.on('br:v', this.onVoice);
    this.s.on('disconnect', this.onDown);
    this.s.on('connect', this.onUp);
    this.s.emit('br:join', this.join, (r: { ok: boolean; error?: string }) => {
      if (!r?.ok) cb.closed(r?.error || 'เข้าห้องไม่สำเร็จ');
      else this.live = true;
    });
    const ping = () => {
      const t = performance.now();
      this.s.volatile.emit('br:ping', this.ping, () => {
        const v = performance.now() - t;
        this.ping = this.ping ? Math.round(this.ping * 0.7 + v * 0.3) : Math.round(v);
      });
    };
    ping();
    this.timer = window.setInterval(ping, 2000);
  }
  input(a: number[]) {
    this.s.volatile.emit('br:in', a);
  }
  act(a: BrAction) {
    this.s.emit('br:act', a);
  }
  voice(b: ArrayBuffer) {
    this.s.volatile.emit('br:v', b);
  }
  ready() {
    this.s.emit('br:ready');
  }
  update() {}
  dispose() {
    clearInterval(this.timer);
    this.s.off('br:init', this.onInit);
    this.s.off('br:s', this.onSnap);
    this.s.off('br:e', this.onEv);
    this.s.off('br:over', this.onOver);
    this.s.off('br:v', this.onVoice);
    this.s.off('disconnect', this.onDown);
    this.s.off('connect', this.onUp);
    clearTimeout(this.giveUp);
    this.live = false;
    this.s.emit('br:leave');
    this.cb = null;
  }
}
