import type { Socket } from 'socket.io-client';
import type { World } from '../shared/world';
import type { BotLevel, BrAction, BrEvent, RosterRow, Snapshot } from '../shared/sim';
import type { GameKind, ViewKind } from '../shared/tdm';
import type { Loot } from '../shared/items';
import { Solo, type SoloOpt } from './solo';
import { weatherFor, type WeatherId } from './weather';

export interface BrInit { seed: number; you: number; taken: number[]; dropped: Loot[]; roster: RosterRow[]; game?: GameKind; view?: ViewKind; level?: BotLevel; room?: string; vans?: Array<[number, number, number]>; squad?: number; at?: [number, number, number, number, number] }
export interface BrLinkEvents { init(i: BrInit): void; snap(s: Snapshot): void; events(e: BrEvent[]): void; closed(reason: string): void; lost?(on: boolean): void; voice?(from: number, b: ArrayBuffer): void }
export interface BrLink {
  online: boolean;
  ping: number;
  /** seconds until an action shows in a snapshot, when it is not a matter of ping */
  lag: number;
  start(cb: BrLinkEvents): void;
  input(a: number[]): void;
  act(a: BrAction): void;
  /** squad voice, online only */
  voice?(b: ArrayBuffer): void;
  ready(): void;
  update(dt: number): void;
  dispose(): void;
}

/** the seed decides the weather, so a chosen sky just means picking a fitting seed */
export function soloSeed(weather: WeatherId | 'any'): number {
  let seed = Math.floor(Math.random() * 1e9);
  for (let i = 0; i < 400 && weather !== 'any' && weatherFor(seed).id !== weather; i++) seed = Math.floor(Math.random() * 1e9);
  return seed;
}

/** Match against bots on the page's own thread: the way out where no worker can be started, and for looking inside a match. */
export class LocalLink implements BrLink {
  online = false;
  ping = 0;
  lag = 0;
  private cb!: BrLinkEvents;
  private solo: Solo;
  constructor(world: World, o: SoloOpt) {
    this.solo = new Solo(world, o, { events: (e) => this.cb.events(e), snap: (s) => this.cb.snap(s) });
  }
  get sim() {
    return this.solo.sim;
  }
  get me() {
    return this.solo.me;
  }
  start(cb: BrLinkEvents) {
    this.cb = cb;
    cb.init(this.solo.init());
  }
  input(a: number[]) {
    this.solo.input(a);
  }
  act(a: BrAction) {
    this.solo.act(a);
  }
  ready() {
    this.solo.ready();
  }
  update(dt: number) {
    this.solo.step(dt);
  }
  dispose() {
    this.sim.players.length = 0;
  }
}

type FromSolo = { k: 'i'; v: BrInit } | { k: 's'; v: Snapshot } | { k: 'e'; v: BrEvent[] } | { k: 'd' };

/**
 * Match against bots with the simulation in a worker, so forty-nine bots thinking never holds up a frame. The page sends the
 * time that went by; the answer is there one frame later.
 */
export class WorkerLink implements BrLink {
  online = false;
  ping = 0;
  lag = 0.05;
  private w: Worker | null = null;
  private local: LocalLink | null = null;
  private cb!: BrLinkEvents;
  private begun = false;
  private out = 0;
  private owed = 0;
  constructor(private world: World, private o: SoloOpt) {}
  start(cb: BrLinkEvents) {
    this.cb = cb;
    try {
      const w = (this.w = new Worker(new URL('./solo.worker.ts', import.meta.url), { type: 'module' }));
      w.onmessage = (e: MessageEvent<FromSolo>) => {
        const m = e.data;
        if (!this.w) return;
        if (m.k === 's') cb.snap(m.v);
        else if (m.k === 'e') cb.events(m.v);
        else if (m.k === 'd') this.out--;
        else {
          this.begun = true;
          cb.init(m.v);
        }
      };
      w.onerror = () => {
        if (!this.begun) this.here();
      };
      w.postMessage({ k: 'go', world: this.world, opt: this.o });
    } catch {
      this.here();
    }
  }
  /** no worker to be had: carry on here */
  private here() {
    this.w?.terminate();
    this.w = null;
    if (this.local) return;
    this.lag = 0;
    this.local = new LocalLink(this.world, this.o);
    this.local.start(this.cb);
  }
  input(a: number[]) {
    if (this.local) this.local.input(a);
    else if (this.begun) this.w?.postMessage({ k: 'in', a });
  }
  act(a: BrAction) {
    if (this.local) this.local.act(a);
    else if (this.begun) this.w?.postMessage({ k: 'act', a });
  }
  ready() {
    if (this.local) this.local.ready();
    else this.w?.postMessage({ k: 'ready' });
  }
  update(dt: number) {
    if (this.local) return this.local.update(dt);
    if (!this.begun) return;
    // a worker that cannot keep up gets the time in one piece later, not a queue of small steps
    this.owed = Math.min(0.25, this.owed + dt);
    if (this.out > 1) return;
    this.out++;
    this.w?.postMessage({ k: 't', dt: this.owed });
    this.owed = 0;
  }
  dispose() {
    this.w?.terminate();
    this.w = null;
    this.local?.dispose();
  }
}

/** Online match: same protocol, the simulation lives on the Node server. */
export class NetLink implements BrLink {
  online = true;
  ping = 0;
  lag = 0;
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
