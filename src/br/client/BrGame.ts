import * as THREE from 'three';
import { flatFromFirst } from './materials';
import { ContactShadows } from './contact';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mixer } from './mixer';
import { gustAt } from './wind';
import { TownView } from './town';
import { DEAD, KINDS, STAGES, type ZomState } from '../shared/horde';
import type { GameKind } from '../shared/tdm';
import type { ControlSettings } from '../../shared/controls';
import { clamp, lerp, angDiff } from '../shared/rng';
import { World, HALF } from '../shared/world';
import { EYES, SPEEDS, WIND, tire, stepMover, type Mover, findVault, stepVault, roomFor, HEIGHTS, RADIUS, type Vault } from '../shared/movement';
import { ALL_ITEMS, ATT, BAG_CAP, GUNS, GUN_IDS, HEFT, HELMS, ITEMS, RAISE, SHELL, THROWN, VESTS, aimTime, blow, fits, hipOf, isAtt, isGun, isMelee, itemName, kickOf, magOf, rival, rollLoot, type GunId, type ItemId, type Loot, type MeleeId, type NadeKind } from '../shared/items';
import { FIRE_R, FIRE_SEC, MODE, RADIO, ROW, readRow, stepNade, type BrAction, type BrEvent, type MeState, type NetRow, type Snapshot } from '../shared/sim';
import type { BrAssets } from './assets';
import type { BrQuality } from './quality';
import type { BrInit, BrLink } from './link';
import { WorldView } from './WorldView';
import { PostFx } from './PostFx';
import { NetClock, Track } from './netclock';
import { GpuClock, Scaler } from './pace';
import { micTold, Voice, type MicState } from './voice';
import { Operator, OperatorKit, type OperatorState } from './Operator';
import { ViewModel } from './ViewModel';
import { FX, Fx, type Blast } from './Fx';
import { LootView, itemGeometry } from './props';
import { StormView } from './stormView';
import { DISTRICTS, districtAt } from '../shared/island';
import { stormOver, type Zone } from '../shared/storm';
import { gameCode, prefs } from './prefs';
import { Harbour } from './harbour';
import { Wakes } from './wake';
import { VehicleView, type Car } from './vehicles';
import { BOATS, VANS, musterOf, wheelSpots, VEHICLES, cannotShoot, hiddenSeat, makeVehicle, pushFromVehicles, rayVehicle, rollVehicles, seatOf, stepVehicle, vehicleDistance, vehicleToWorld, type Vehicle } from '../shared/vehicle';
import { BrAudio } from './audio';
import { ui } from './uiSound';
import { tr } from '../../i18n';
import { queueIcons } from './icons';
import type { Gait, Ground } from './sound3d';
import { WEATHERS, weatherFor } from './weather';
import { drawDistricts, drawGrid, drawPin, drawScale, drawStorm, word } from './mapImage';
import { IslandMap, MapView, islandPhoto } from './islandMap';
import { PingPie, pinSvg } from './pingPie';
import { PINS, type PinKind } from '../shared/pins';
import { drawFieldMap } from './fieldMap';
import { ARENA, SIDE_HEX, inHome, spawnsOf } from '../shared/arena';
import { FINISHES, NEW_AVATAR, packLook, readLook, sideLook, type Look } from '../shared/avatar';
import { AimGuide, type Foe } from './aim';
import { MouseLook } from './mouse';
import { WALLS, WOUND, glances, pierce } from '../shared/ballistics';

export interface NearItem { id: number; item: ItemId; name: string; n: number; d: number; better: boolean }
export interface BrHud {
  phase: Snapshot['ph'];
  mode: number;
  /** 1 = full lungs, for steadying a scope */
  breath: number;
  winded: boolean;
  /** stamina for running, 0 to 1 */
  wind: number;
  spent: boolean;
  alive: number;
  teams: number;
  kills: number;
  hp: number;
  boost: number;
  /** open wounds, a bad leg, a shaking arm */
  sore: { bleed: number; leg: boolean; arm: boolean };
  /** low in the grass: 1 half hidden, 2 hard to make out */
  hid: 0 | 1 | 2;
  vest: number; vestDur: number; helmet: number; helmetDur: number; bag: number;
  load: number; cap: number;
  guns: Array<{ id: GunId; mag: number; max: number; reserve: number; scope: number; att: number } | null>;
  cur: number;
  /** the snack key would open a drink rather than food */
  sip: boolean;
  /** what hangs on the belt for close quarters */
  tool: MeleeId | null;
  inv: Array<{ item: ItemId; n: number }>;
  reload: number; // 0..1
  use: number; // 0..1
  useName: string;
  /** the monsoon: seconds to the next change, the district you stand in and how it fares, which go next, how many are still open */
  storm: { t: number; phase: number; here: string; over: boolean; soon: boolean; next: string[]; open: number; last: number; roof: boolean; safeDist?: number; safeYaw?: number } | null;
  /** landing picked before the start (-1: the skipper decides), and the seconds left on the water */
  land: { pick: number; name: string; sail: number };
  countdown: number;
  near: NearItem[];
  yaw: number;
  spread: number;
  ads: boolean;
  scope: number;
  dualZoom: boolean;
  fpp: boolean;
  locked: boolean;
  /** red against blue: score, clock, seconds until you are back, your kit and side, everybody's figures */
  field: { red: number; blue: number; left: number; back: number; kit: number; side: 0 | 1; home: boolean; list: Array<{ idx: number; name: string; team: number; bot: boolean; k: number; d: number; you: boolean }> } | null;
  /** the overrun town: stage, goal, what is left of it, perks on offer and taken */
  zom: ZomState | null;
  alt: number;
  speed: number;
  stance: number;
  swim: boolean;
  /** the gun in hand is set to single shots */
  semi: boolean;
  fps: number; ping: number; scale: number;
  spectating: string | null;
  /** who brought you down last */
  by: string;
  place: string | null;
  /** throwables carried, and the one the throw key uses */
  nades: Array<{ kind: NadeKind; n: number }>; nade: NadeKind;
  /** 0..1 white-out after a flash */
  blind: number;
  car: { name: string; kmh: number; hp: number; seat: number; seats: number; busy: boolean; place: string; boat: boolean } | null;
  carNear: string | null;
  team: Array<{ idx: number; name: string; hp: number; knock: boolean; dead: boolean; dist: number; /** heard right now */ talk: boolean }>;
  /** squad voice; null when nobody could hear it */
  mic: { state: MicState; on: boolean; live: boolean } | null;
  knocked: { hp: number; revive: number } | null;
  helpNear: string | null;
}
export interface FeedItem { knock?: boolean; /** the gun or tool, for its picture */ i?: ItemId; id: number; a: string; v: string; w: string; head: boolean; mine: 0 | 1 | 2; at: number }
export interface BrResult { place: number; kills: number; dmg: number; time: number; hs: number; win: number; total: number; /** who ended it, and how */ by?: { name: string; how: string; dist: number; head: boolean } }
export interface BrCallbacks {
  hud(h: BrHud): void;
  feed(f: FeedItem): void;
  hit(kind: 'hit' | 'head' | 'kill', dmg: number): void;
  hurt(worldYaw: number, dmg: number, near?: boolean): void;
  toast(m: string): void;
  result(r: BrResult): void;
  killed(name: string, head: boolean, dist: number): void;
  closed(reason: string): void;
  lost(on: boolean): void;
  /** back in the fight after falling, red against blue only */
  back?(): void;
  ui(which: 'inv' | 'map' | 'menu' | 'mic' | 'close'): void;
  /** the line to type in is wanted */
  chat(): void;
}
export interface BrGameOptions {
  container: HTMLElement;
  world: World;
  assets: BrAssets;
  quality: BrQuality;
  link: BrLink;
  settings: ControlSettings;
  look: Look;
  touch: boolean;
  /** Camera of the match, the same for everybody in it. */
  view: 'fpp' | 'tpp';
  /** Known before the server answers, so its lights and shaders are ready in time. */
  game?: GameKind;
  /** Called once when the machine cannot hold a playable rate even at the lowest resolution. */
  onSlow?: () => void;
  cb: BrCallbacks;
}

interface Remote { idx: number; track: Track; op: Operator | null; cur: NetRow | null; vx: number; vz: number; heard: { step: number; rl: boolean; use: boolean; air: boolean; y: number } | null; wall: number; wallT: number; puffAt: number; dripAt: number; climb: number; seen: number; deadAt: number; vis: boolean; seenNow: boolean; lod: number }

const NEW_LOOK = packLook({ ...NEW_AVATAR, outfit: 2 });
const LEAN = 0.44; // metres the head moves when peeking
/** From the eye to the muzzle of a shouldered gun. */
const REACH: Record<GunId, number> = { pt9: 0.6, sm9: 0.68, sl9: 0.68, ac5: 0.88, ac7: 0.92, rf5: 1, sg12: 0.98, dm7: 1.12, sn8: 1.16, lm5: 1.06, hm7: 1.16 };
/** Muzzle blast by weapon: tongue, width, side jets of a brake, gas, light. */
const BLAST: Record<GunId, Blast> = {
  ac5: { len: 0.36, wide: 0.17, side: 0.12, gas: 0.7, light: 1 }, ac7: { len: 0.42, wide: 0.22, side: 0.24, gas: 0.9, light: 1.15 }, rf5: { len: 0.46, wide: 0.24, side: 0.26, gas: 1, light: 1.2 },
  dm7: { len: 0.5, wide: 0.22, side: 0, gas: 1, light: 1.2 }, sn8: { len: 0.7, wide: 0.32, side: 0.5, gas: 1.6, light: 1.7 }, sm9: { len: 0.2, wide: 0.11, side: 0, gas: 0.5, light: 0.6 },
  sl9: { len: 0.22, wide: 0.12, side: 0.08, gas: 0.45, light: 0.6 }, sg12: { len: 0.62, wide: 0.34, side: 0, gas: 1.5, light: 1.5 }, pt9: { len: 0.26, wide: 0.16, side: 0.06, gas: 0.6, light: 0.8 },
  lm5: { len: 0.44, wide: 0.24, side: 0.2, gas: 1, light: 1.15 }, hm7: { len: 0.66, wide: 0.36, side: 0.34, gas: 1.5, light: 1.6 },
};
const HUSH: Blast = { len: 0, wide: 0, side: 0, gas: 0.7, light: 0 };
/** Ejection port to muzzle, metres. */
const GUN_BACK: Record<GunId, number> = { ac5: 0.42, ac7: 0.52, rf5: 0.44, dm7: 0.62, sn8: 0.72, sm9: 0.28, sl9: 0.38, sg12: 0.5, pt9: 0.12, lm5: 0.54, hm7: 0.59 };
const V3 = THREE.Vector3;
const tmp = new V3();
const tmp2 = new V3();
const tmp3 = new V3();

/** as in play.css, .sqm */
const MATE = ['#74d392', '#63cbd8', '#c9a2ff'];
/** About how wide a label of 15 px letters is; Thai marks above and below take no room. */
const wide = (t: string) => t.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '').length * 8.3;

export class BrGame {
  private o: BrGameOptions;
  world: World;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam: THREE.PerspectiveCamera;
  private view: WorldView;
  private post: PostFx;
  private kit: OperatorKit;
  private vm: ViewModel;
  private fx: Fx;
  private lootView: LootView;
  private cars: VehicleView;
  private audio = new BrAudio();
  private drive: Vehicle | null = null;
  private lookIdle = 0;
  private carYaw = 0;
  private raf = 0;
  private last = 0;
  private time = 0;
  private dead = false;
  // network state
  private init: BrInit | null = null;
  private roster = new Map<number, { name: string; team: number; bot: boolean; look: Look; k: number; d: number; zed: number }>();
  loot = new Map<number, Loot>();
  private remotes = new Map<number, Remote>();
  private snap: Snapshot | null = null;
  private clock = 0; // match time, smoothed
  private past = 0; // match time other people are drawn at
  private net = new NetClock();
  private clockSet = false;
  private me: MeState | null = null;
  private pending: number[] = [];
  private sendT = 0;
  private hudT = 0;
  // local player
  private M: Mover = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grounded: true, stance: 0, swim: false };
  private placed = false;
  private mode = 0;
  private selfOp: Operator;
  yaw = 0;
  pitch = 0;
  private recoilP = 0;
  private bloom = 0;
  private nextShot = 0;
  private trigger = false;
  private semi = false;
  private adsHeld = false;
  private ads = 0;
  private fpp = false;
  /** -1 puts the camera over the left shoulder */
  private shoulder = 1;
  private side = 1;
  private wind = 1;
  private spent = false;
  private pantAt = 0;
  /** getting down on the belly or up again takes both hands and a moment */
  private shiftT = 0;
  private crawlP = 0;
  private free = false;
  private freeYaw = 0;
  private sprintLock = false;
  private keys: Record<string, boolean> = {};
  private touchMove = { x: 0, y: 0 };
  private mouse!: MouseLook;
  private jumpQ = false;
  private camDist = 2.6;
  private camSide = 0.5;
  private stepAcc = 0;
  private eye = 1.6;
  private uiOpen = false;
  private reloadTotal = 1;
  private useTotal = 1;
  private spec = -1;
  private specYaw = 0;
  private overlayFov = 62;
  private storm = new StormView();
  /** grocery trucks that have announced themselves */
  private vans: Array<{ id: number; x: number; z: number; at: number }> = [];
  private nades: Array<{ id: number; kind: NadeKind; m: THREE.Mesh; s: { x: number; y: number; z: number; vx: number; vy: number; vz: number } }> = [];
  private smokes: Array<{ x: number; y: number; z: number; until: number; n: number }> = [];
  private nadeGeo: Partial<Record<NadeKind, THREE.BufferGeometry>> = {};
  private nadeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 });
  private fires: Array<{ x: number; y: number; z: number; until: number; n: number; m: number; s: number }> = [];
  private blind = 0;
  private hurt = 0;
  private gas = 0;
  private lensRain = 0;
  private lastFlash = 0;
  // adaptive resolution
  private scale = 1;
  private fAcc = 0;
  private fN = 0;
  private fps = 60;
  private feedId = 1;
  mapImg: HTMLCanvasElement;
  private mini: HTMLCanvasElement | null = null;
  private big: HTMLCanvasElement | null = null;
  /** what the next marker put on the map says */
  pinKind: PinKind = 0;
  /** markers that stay, one for everybody on the team */
  private pins = new Map<number, { x: number; y: number; z: number; e: PinKind }>();
  private photo!: IslandMap;
  readonly chart = new MapView();
  private bigFull = false;
  private bigDrag = false;
  private pie!: PingPie;
  private autoT = 0;
  private off: Array<() => void> = [];
  private hitStop = 0;
  private lean = 0;

  constructor(o: BrGameOptions) {
    this.o = o;
    this.world = o.world;
    const Q = o.quality;
    const r = new THREE.WebGLRenderer({ antialias: !Q.post, powerPreference: 'high-performance', stencil: false, depth: true });
    flatFromFirst(r.getContext());
    this.renderer = r;
    this.gpu = new GpuClock(r.getContext() as WebGL2RenderingContext);
    this.scaler = new Scaler(Q.minScale);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    o.container.appendChild(r.domElement);
    r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
    this.cam = new THREE.PerspectiveCamera(62, 1, 0.15, 24000);
    this.view = new WorldView(this.world, o.assets, Q, r, this.scene, this.cam);
    const adopt = (m: THREE.Material) => this.view.adopt(m);
    this.post = new PostFx(r, this.scene, this.cam, Q, this.view.sunDir, this.view.haze, this.view.glow);
    this.kit = new OperatorKit(o.assets, adopt, this.view.U.uNoise.value as THREE.Texture);
    this.kit.ground = (x, z, y) => this.world.groundAt(x, z, y + 0.55, 0.06);
    this.selfOp = new Operator(this.kit, o.look);
    this.scene.add(this.selfOp.root);
    this.vm = new ViewModel(adopt, FINISHES[readLook(o.look).gun].id, this.kit, o.look, this.view.U.uNoise.value as THREE.Texture);
    this.cam.add(this.vm.holder);
    this.scene.add(this.cam);
    this.fx = new Fx(Q.tier === 'high' || Q.tier === 'ultra');
    this.contact = new ContactShadows(Q.ao ? 0.55 : 1);
    this.scene.add(this.contact.mesh);
    this.scene.add(this.fx.group);
    this.fx.lits.forEach(adopt);
    if (o.game === 'zom') {
      this.town = new TownView(adopt, this.cam, this.world, Q.tier === 'high' || Q.tier === 'ultra');
      this.scene.add(this.town.group);
    }
    this.fx.skin = (x, y, z) => (this.world.maskAt(x, z, 0) > 0.3 && y < this.world.heightAt(x, z) + 0.12 ? 0.066 : 0);
    this.fx.onCase = (x, y, z, big) => {
      const g = this.ground(x, y, z);
      this.audio.casing(x, y, z, big, g === 'metal' ? 'metal' : g === 'stone' || g === 'wood' ? 'stone' : 'grass');
    };
    this.lootView = new LootView(adopt, (l) => !!this.world.raycast(l.x, l.y + 0.3, l.z, 0, 1, 0, 6, undefined, true), Q.tier === 'low' ? 7 : Q.tier === 'medium' ? 10 : 15);
    this.lodNear = Q.tier === 'low' ? 18 : Q.tier === 'medium' ? 30 : Q.tier === 'high' ? 42 : 60;
    this.scene.add(this.lootView.group);
    this.lootView.onLand = (x, y, z) => this.audio.handle('drop', 0, x, y, z);
    this.cars = new VehicleView(adopt, this.view.U.uNoise.value as THREE.Texture, Q.tier === 'low' ? 320 : Q.tier === 'medium' ? 480 : 700, Q.tier === 'low' ? 0.5 : Q.tier === 'medium' ? 0.75 : 1, (x, z, y) => this.world.groundAt(x, z, y, 0.05), (x, z) => {
      const m = this.world.maskAt(x, z, 0);
      return m > 0.5 ? clamp((m - 0.62) / 0.3, 0, 0.7) : 1 - m;
    });
    this.scene.add(this.cars.group);
    if (!o.game || o.game === 'br') {
      this.harbour = new Harbour(this.world, adopt, this.cars.tip(3));
      this.scene.add(this.harbour.group);
    }
    this.wakes = new Wakes(this.view.U);
    this.scene.add(this.wakes.mesh);
    adopt(this.nadeMat);
    this.scene.add(this.storm.mesh);
    this.photo = new IslandMap(Q.tier === 'low' ? 12 : Q.tier === 'medium' ? 24 : 40);
    this.mapImg = document.createElement('canvas');
    this.mapImg.width = this.mapImg.height = 1024;
    void islandPhoto().then((i) => {
      const g = this.mapImg.getContext('2d')!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(i, 0, 0, 1024, 1024);
    }, () => {});
    this.pie = new PingPie(o.container, { send: (k) => this.ping(k), can: () => this.mode !== MODE.dead && this.mode !== MODE.wait && !this.uiOpen, tick: () => mixer.click() });
    this.resize();
    this.fpp = o.view === 'fpp';
    this.bind();
    mixer.apply(o.settings.audioMix);
    if (o.link.voice) this.voice = new Voice((b) => o.link.voice!(b), () => (this.o.settings.audioMix.master / 100) * (this.o.settings.audioMix.voice / 100), () => this.onMic(), () => (this.o.settings.audioMix.mic ?? 100) / 100);
    o.link.start({ init: (i) => this.onInit(i), snap: (s) => this.onSnap(s), events: (e) => this.onEvents(e), closed: (m) => o.cb.closed(m), lost: (on) => this.onLost(on), voice: (from, b) => this.voice?.hear(from, b) });
  }

  /** Compile shaders behind the loading screen so the drop does not stutter. */
  async warmup() {
    const heard = this.audio.prepare(8, this.o.game === 'zom');
    const muster = musterOf(this.world);
    this.cam.position.set(muster.x + muster.lx * 6, this.world.heightAt(muster.x, muster.z) + 3, muster.z + muster.lz * 6);
    this.vm.preload(GUN_IDS);
    this.vm.set('ac5');
    // things that only turn up later in the match have to be in the scene once, or their first appearance costs a hitch
    this.makeArc();
    const at = this.cam.position;
    const nade = new THREE.Mesh(itemGeometry('frag'), this.nadeMat);
    nade.castShadow = true;
    nade.position.set(at.x, at.y, at.z - 4);
    this.scene.add(nade);
    this.storm.warmup(true);
    this.view.update(0);
    this.view.update(0);
    this.selfOp.prepare();
    // somebody else besides the player
    const other = new Operator(this.kit, packLook({ ...NEW_AVATAR, outfit: 2 }));
    other.root.position.set(at.x + 1, at.y - 1, at.z - 4);
    this.scene.add(other.root);
    const rot = this.o.game === 'zom' ? new Operator(this.kit, NEW_LOOK, 0) : null;
    if (rot) {
      rot.root.position.set(at.x - 1, at.y - 1, at.z - 4);
      this.scene.add(rot.root);
    }
    queueIcons(this.renderer, () => this.dead);
    try {
      this.renderer.setRenderTarget(this.post.target);
      const ready = this.renderer.compileAsync(this.scene, this.cam);
      this.renderer.setRenderTarget(null);
      await ready;
    } catch {
      /* older drivers: compile lazily */
    }
    this.post.render(0.016);
    this.scene.remove(other.root);
    other.dispose();
    rot?.dispose();
    this.vm.set(null);
    this.storm.warmup(false);
    this.arcDots!.visible = this.arcRing!.visible = false;
    this.scene.remove(nade);
    await Promise.race([heard, new Promise<void>((r) => setTimeout(r, 400))]);
  }
  run() {
    this.last = performance.now();
    const loop = (t: number) => {
      if (this.dead) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      if (dt > 0) this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ network
  private onInit(i: BrInit) {
    this.init = i;
    this.loot.clear();
    const gone = new Set(i.taken);
    this.field = i.game === 'tdm';
    if (i.view) this.fpp = i.view === 'fpp';
    this.zom = i.game === 'zom';
    if (this.field) this.plan ??= drawFieldMap(this.world);
    if (!this.field && !this.zom) for (const l of rollLoot(this.world, i.seed)) if (!gone.has(l.id)) this.loot.set(l.id, l);
    for (const l of i.dropped) this.loot.set(l.id, l);
    this.cars.init(this.field || this.zom ? [] : rollVehicles(this.world, i.seed));
    const w = this.zom ? WEATHERS.night : weatherFor(i.seed);
    this.view.setWeather(w);
    this.post.setAir(w.density, w.sat);
    this.fx.setLight(this.view.sunDir, this.view.sunColor, 0.95 * (w.power / 5.4), w.over);
    this.view.rain.onThunder = (s, near) => this.later(s, () => this.audio.thunder(near));
    this.setRoster(i.roster);
    this.lootView.dirty = true;
    const m = musterOf(this.world);
    Object.assign(this.M, { x: m.x, z: m.z, y: this.world.heightAt(m.x, m.z) });
    this.yaw = m.yaw;
    if (this.zom) {
      Object.assign(this.M, { x: DEAD.x, z: DEAD.z, y: this.world.heightAt(DEAD.x, DEAD.z) });
      this.yaw = 0.6;
    }
    if (this.field) {
      const s = spawnsOf(this.myTeam())[3];
      Object.assign(this.M, { x: s.x, z: s.z, y: this.world.groundAt(s.x, s.z, ARENA.y + 1) });
      this.yaw = s.yaw;
    }
    this.vans = (i.vans ?? []).map(([id, x, z]) => ({ id, x, z, at: -99 }));
    this.beach = -1;
    if (i.at) {
      // back into a running match: stand where the server kept us
      const [x, y, z, yaw, mode] = i.at;
      Object.assign(this.M, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: mode === MODE.ground });
      this.yaw = yaw;
      this.mode = mode;
      this.me = null;
      this.drive = null;
      this.clockSet = false;
      this.pending = [];
      for (const n of this.nades) this.scene.remove(n.m);
      this.nades = [];
      this.fires = [];
    }
  }
  /** the overrun town */
  private zom = false;
  private town: TownView | null = null;
  /** red against blue on the bunker field */
  private field = false;
  private plan: { img: HTMLCanvasElement; span: number } | null = null;
  /** Somebody is back on their feet at the home line. */
  private onBack(e: Extract<BrEvent, { k: 'sp' }>) {
    this.gone.delete(e.p);
    if (e.p !== this.init?.you) {
      const r = this.remotes.get(e.p);
      if (!r) return;
      r.track = new Track();
      r.cur = null;
      r.vx = r.vz = 0;
      r.heard = null;
      r.deadAt = 0;
      if (r.op) {
        r.op.first = true;
        r.op.root.visible = false;
      }
      return;
    }
    Object.assign(this.M, { x: e.x, y: e.y, z: e.z, vx: 0, vy: 0, vz: 0, grounded: true, stance: 0, swim: false });
    this.yaw = e.yaw;
    this.pitch = 0;
    this.mode = MODE.ground;
    this.spec = -1;
    this.deadT = 0;
    this.fell = null;
    this.vault = null;
    this.wind = 1;
    this.spent = false;
    this.hurt = 0;
    this.eye = EYES[0];
    this.camDist = 2.5;
    this.selfOp.first = true;
    this.pending = [];
    this.audio.equip('ac5', 0, null);
    this.o.cb.back?.();
  }
  private offline = false;
  private onLost(on: boolean) {
    this.offline = on;
    this.trigger = false;
    this.setAds(false);
    this.keys = {};
    this.o.cb.lost(on);
  }
  /** outfits still to be put together, one at a time, before anybody comes into view */
  private dress: Look[] = [];
  private setRoster(l: BrInit['roster']) {
    for (const [idx, name, team, bot, look, k, d, z] of l) {
      this.roster.set(idx, { name, team, bot: !!bot, look, k: k ?? 0, d: d ?? 0, zed: (z ?? 0) - 1 });
      if (idx !== this.init?.you) this.dress.push(this.field ? sideLook(look, (team & 1) as 0 | 1) : look);
    }
    if (this.field) {
      const s = (this.myTeam() & 1) as 0 | 1;
      this.selfOp.join(s);
      this.vm.sleeves(sideLook(this.o.look, s));
    }
  }
  private name(i: number) {
    return this.roster.get(i)?.name ?? '???';
  }
  private myTeam() {
    return this.init ? this.roster.get(this.init.you)?.team ?? -1 : -1;
  }

  /** wounds already explained in this match */
  private told = new Set<string>();
  private tube(m: MeState) {
    return m.cur < 3 && !!m.guns[m.cur] && ALL_ITEMS[m.guns[m.cur]![0]] === 'sg12';
  }
  private onSnap(s: Snapshot) {
    this.snap = s;
    if (this.o.link.online) this.net.push(s.t, performance.now() / 1000);
    else if (!this.clockSet || Math.abs(s.t - this.clock) > 1.5) {
      this.clock = s.t;
      this.clockSet = true;
    } else this.clock += (s.t - this.clock) * 0.12;
    const now = this.time;
    if (s.v) this.cars.rows(s.t, s.v);
    for (let o = 0; o < s.p.length; o += ROW) {
      const r = readRow(s.p, o);
      let m = this.remotes.get(r.idx);
      if (!m) this.remotes.set(r.idx, (m = { idx: r.idx, track: new Track(), op: null, cur: null, vx: 0, vz: 0, heard: null, wall: 0, wallT: 0, puffAt: 0, dripAt: 0, climb: -1, seen: now, deadAt: 0, vis: false, seenNow: true, lod: 0 }));
      m.seen = now;
      m.track.push(s.t - r.age, r);
    }
    if (s.me) {
      const lag = this.o.link.online ? (this.o.link.ping + 90) / 1000 : this.o.link.lag;
      this.pending = lag ? this.pending.filter((t) => now - t < lag) : [];
      const was = this.me;
      this.me = s.me;
      if (s.me.rl > 0 && (!was || was.rl <= 0)) {
        this.reloadTotal = Math.max(0.1, s.me.rl);
        const g = s.me.cur < 3 ? s.me.guns[s.me.cur] : null;
        if (g && ALL_ITEMS[g[0]] !== 'sg12') this.audio.reload(ALL_ITEMS[g[0]] as GunId, s.me.rl, 0, null);
        else this.audio.handle('gear', 0, null);
      } else if (was && this.tube(s.me) && was.rl > 0 && s.me.rl > was.rl + 0.05) this.audio.shell(false, 0, null);
      else if (was && this.tube(was) && was.rl > 0 && s.me.rl <= 0) this.audio.shell(true, 0, null);
      else if (was && was.rl > 0.25 && s.me.rl <= 0) this.audio.hush('rl'); // broken off
      if (was && !s.me.kn) {
        const tell = (k: string, m: string) => {
          if (this.told.has(k)) return;
          this.told.add(k);
          this.o.cb.toast(m);
        };
        if (s.me.bl > was.bl) tell('bl', 'เลือดไหล ใช้ผ้าก๊อซห้ามเลือด');
        else if (s.me.lg > was.lg) tell('lg', 'ขาเจ็บ วิ่งไม่ไหว ใช้ผ้าก๊อซพันแผล');
        else if (s.me.ar > was.ar) tell('ar', 'แขนเจ็บ มือสั่น ใช้ผ้าก๊อซหรือยาดม');
      }
      if (s.me.use > 0 && (!was || was.use <= 0)) this.useTotal = Math.max(0.1, s.me.use);
      this.seatChange(was, s.me);
      if (s.me.kn) {
        this.M.stance = 2;
        this.adsHeld = false;
        this.trigger = false;
      }
      const sm = s.me.mode;
      if (sm === MODE.dead) {
        if (this.mode !== MODE.dead) this.onDeath();
        this.mode = MODE.dead;
      } else if (this.mode !== MODE.dead) this.mode = sm;
    }
  }
  private seatChange(was: MeState | null, me: MeState) {
    if (was && was.veh === me.veh && was.seat === me.seat) return;
    if (!was && me.veh < 0) return;
    this.drive = null;
    this.setAds(false);
    this.trigger = false;
    if (me.veh >= 0) {
      const c = this.cars.cars[me.veh];
      if (c && me.seat === 0 && this.snap?.ph !== 'sail') {
        const v = (this.drive = makeVehicle(c.id, c.type, c.paint, c.x, c.y, c.z, c.yaw));
        v.pitch = c.pitch;
        v.roll = c.roll;
        v.v = c.v;
        v.vx = -Math.sin(c.yaw) * c.v;
        v.vz = -Math.cos(c.yaw) * c.v;
      }
      if (c && (!was || was.veh < 0)) {
        this.yaw = c.yaw;
        this.pitch = -0.14;
        this.audio.door(0);
        if (me.seat === 0) this.audio.starter(c?.type);
      }
      this.carYaw = c?.yaw ?? 0;
      this.camDist = 5;
    } else if (was && was.veh >= 0) {
      this.audio.door(0);
      this.M.stance = 0;
    }
  }
  private onDeath() {
    this.vault = null;
    this.trigger = false;
    this.adsHeld = false;
    this.vm.set(null);
    this.audio.voice('die', this.woman(this.init?.you ?? -1), 0, null);
    this.audio.hush('rl');
    if (this.spec < 0) this.spec = -2;
    this.specYaw = this.yaw;
  }

  private onEvents(list: BrEvent[]) {
    const you = this.init?.you ?? -1;
    for (const e of list) switch (e.k) {
      case 'ros': this.setRoster(e.list); break;
      case 's': this.remoteShot(e.p, ALL_ITEMS[e.w] as GunId, e.o, e.d, !!e.q); break;
      case 'h': {
        this.o.cb.hit(e.kill ? 'kill' : e.head ? 'head' : 'hit', e.dmg);
        if (prefs.get().hitSound && !prefs.get().bare) mixer.hit(!!e.head);
        this.fx.impact(e.x, e.y, e.z, 0, 0.3, 0, 'blood');
        for (const m of this.remotes.values()) {
          if (!m.op || !m.vis || !m.cur || Math.hypot(m.cur.x - e.x, m.cur.z - e.z) > 0.9 || Math.abs(m.cur.y + 0.9 - e.y) > 1.3) continue;
          const l = Math.hypot(e.x - this.M.x, e.z - this.M.z) || 1;
          m.op.flinch((e.x - this.M.x) / l, (e.z - this.M.z) / l, clamp(e.dmg / 32, 0.4, 1.4));
          break;
        }
        if (this.me?.cur === 3) {
          // wood knocks, steel rings, a fist just thumps
          const m = this.tool();
          this.audio.cue('punch', 0.9, 24, 0, e.x, e.y, e.z, m === 'axe' ? 0.86 : 1);
          if (m) this.audio.cue(m === 'pestle' || m === 'bamboo' ? 'hit.wood' : m === 'wrench' ? 'hit.metal' : 'hit.blood', m === 'wrench' ? 0.3 : 0.6, 24, 0, e.x, e.y, e.z, m === 'pestle' || m === 'wrench' ? 0.72 : 1.1);
        } else this.audio.strike('blood', e.x, e.y, e.z);
        if (this.zom && !e.kill && Math.random() < 0.3) this.audio.cue('z.hurt', 0.55, 34, 0, e.x, e.y, e.z, 1, 'zh');
        break;
      }
      case 'd': {
        const a = Math.atan2(-e.dx, -e.dz);
        this.hurt = Math.min(1, this.hurt + 0.25 + e.dmg / 60);
        this.o.cb.hurt(e.dx || e.dz ? a : NaN, e.dmg, false);
        this.audio.cue('hit.blood', 0.5, 9, 0, null);
        if (e.dmg > 4 && this.mode === MODE.ground) {
          // nobody keeps the sights still while being hit
          const j = clamp(e.dmg / 26, 0.35, 1.5) / Math.sqrt(this.ads > 0.4 ? this.zoom() : 1);
          this.pitch = clamp(this.pitch + (0.4 + Math.random()) * 0.0085 * j, -1.45, 1.45);
          this.yaw += (Math.random() - 0.5) * 0.02 * j;
          this.recoilP += 0.006 * j;
        }
        if (this.time > this.oof) {
          this.oof = this.time + 0.7 + Math.random() * 0.6;
          this.audio.voice('hurt', this.woman(you), 0, null);
        }
        this.fx.shake = Math.max(this.fx.shake, 0.25);
        break;
      }
      case 'zst':
        this.o.cb.toast(`ด่าน ${e.s + 1}: ${STAGES[e.s].name}`);
        this.audio.cue('z.scream', 0.5, 9, 0.5, null);
        break;
      case 'zcl':
        this.o.cb.toast(`ผ่านด่าน ${e.s + 1} แล้ว`);
        this.audio.ending(true);
        break;
      case 'zok':
        this.o.cb.toast(this.snap?.zm && STAGES[this.snap.zm.s].goal === 'fetch' ? 'ได้กล่องยาแล้ว' : 'เครื่องปั่นไฟติดแล้ว');
        this.audio.cue(this.snap?.zm && STAGES[this.snap.zm.s].goal === 'fetch' ? 'pick' : 'car.start', 0.9, 60, 0, e.x, e.y + 0.6, e.z);
        break;
      case 'zr': {
        const q = this.zedAt(e.p);
        if (!q) break;
        q.m.op?.bellow();
        const big = q.kind.size > 1.2;
        this.audio.cue(big ? 'z.big' : 'z.scream', 1, 90, this.walls(q.m, q.r), q.r.x, q.r.y + 2, q.r.z, q.kind.id === 'boss' ? 0.7 : 0.9);
        break;
      }
      case 'zs': {
        const d = tmp.set(e.x, e.y, e.z).distanceTo(this.cam.position);
        this.audio.cue('z.stomp', 1.3, 70, 0, e.x, e.y, e.z, 0.8);
        this.audio.cue('crash', 0.5, 40, 0, e.x, e.y, e.z, 0.6);
        this.fx.shake = Math.max(this.fx.shake, clamp(1.1 - d / 22, 0, 1));
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * 6.28;
          this.fx.emit({ x: e.x + Math.cos(a), y: e.y + 0.25, z: e.z + Math.sin(a), vx: Math.cos(a) * 9, vy: 0.8 + Math.random(), vz: Math.sin(a) * 9, max: 0.9 + Math.random() * 0.6, s0: 0.5, s1: 2.4, r: 0.4, g: 0.36, b: 0.3, a: 0.6, drag: 3.6, spin: 0.6 });
        }
        break;
      }
      case 'zb': {
        const d = tmp.set(e.x, e.y, e.z).distanceTo(this.cam.position);
        this.audio.boom(e.x, e.y, e.z, 0.35, this.walled(e.x, e.y, e.z));
        this.audio.cue('z.gore', 1, 45, 0, e.x, e.y, e.z, 0.8);
        this.fx.shake = Math.max(this.fx.shake, clamp(0.7 - d / 14, 0, 0.6));
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * 6.28;
          const v = 2 + Math.random() * 6;
          const g = Math.random() < 0.5;
          this.fx.emit({ x: e.x, y: e.y, z: e.z, vx: Math.cos(a) * v, vy: Math.random() * 5, vz: Math.sin(a) * v, max: g ? 1.1 + Math.random() * 0.8 : 0.7, s0: g ? 0.5 : 0.08, s1: g ? 2.3 : 0.03, r: g ? 0.22 : 0.2, g: g ? 0.24 : 0.02, b: g ? 0.08 : 0.015, a: g ? 0.55 : 1, drag: g ? 2.8 : 0.5, grav: g ? 0 : 10, kind: g ? FX.smoke : FX.chip, spin: 1 });
        }
        break;
      }
      case 'k': {
        const mine = e.a === you ? 1 : e.v === you ? 2 : 0;
        const w = e.w === -2 ? 'รถชน' : e.w === -3 ? 'รถระเบิด' : e.w < 0 ? (e.a < 0 ? 'พายุ' : '') : itemName(ALL_ITEMS[e.w]);
        if (e.v === you) this.fell = { name: e.a >= 0 && e.a !== e.v ? this.name(e.a) : '', how: w, dist: e.dist, head: !!e.head };
        const zv = this.zom ? (this.roster.get(e.v)?.zed ?? -1) : -1;
        const big = zv >= 0 && KINDS[zv].size > 1.2;
        // dozens of them fall every minute: only what matters makes the list
        if (zv < 0 || big) this.o.cb.feed({ id: this.feedId++, a: e.a >= 0 && e.a !== e.v ? this.name(e.a) : '', v: this.name(e.v), w, i: e.w >= 0 ? ALL_ITEMS[e.w] : undefined, head: !!e.head, mine, at: performance.now() });
        if (zv >= 0) {
          const q = this.zedAt(e.v);
          if (q) this.audio.cue(q.kind.id === 'nest' ? 'z.gore' : big ? 'z.bigdie' : 'z.die', big ? 1.1 : 0.7, big ? 110 : 45, this.walls(q.m, q.r), q.r.x, q.r.y + 1.3, q.r.z, 0.92 + Math.random() * 0.12, 'zd');
          if (q?.kind.id === 'nest') for (let i = 0; i < 30; i++) this.fx.emit({ x: q.r.x, y: q.r.y + 1.2, z: q.r.z, vx: (Math.random() - 0.5) * 7, vy: Math.random() * 6, vz: (Math.random() - 0.5) * 7, max: 0.9, s0: 0.1, s1: 0.05, r: 0.2, g: 0.02, b: 0.015, a: 1, kind: FX.chip, grav: 10, drag: 0.4 });
        }
        if (mine === 1 && e.v !== you && (zv < 0 || big)) this.o.cb.killed(this.name(e.v), !!e.head, e.dist);
        if (this.field) {
          const A2 = this.roster.get(e.a);
          const V2 = this.roster.get(e.v);
          if (A2 && V2 && A2.team !== V2.team) A2.k++;
          if (V2) V2.d++;
        }
        if (e.v === you) this.spec = e.a === you ? -1 : e.a;
        this.gone.add(e.v);
        const r = this.remotes.get(e.v);
        if (r) r.deadAt = this.time;
        if (r?.cur && !e.head && zv < 0) this.audio.voice('die', this.woman(e.v), this.walled(r.cur.x, r.cur.y + 1.4, r.cur.z), r.cur.x, r.cur.y + 1.4, r.cur.z);
        // which way does the body go down?
        const at = (i: number) => (i === you ? this.M : this.remotes.get(i)?.cur);
        const A = e.a >= 0 && e.a !== e.v ? at(e.a) : null;
        const V = at(e.v);
        const op = e.v === you ? this.selfOp : r?.op;
        if (op && V) {
          const boom = e.w === -3 || e.w === ALL_ITEMS.indexOf('frag');
          const l = A ? Math.hypot(V.x - A.x, V.z - A.z) || 1 : 1;
          const k = boom ? 5.5 : e.w === -2 ? 7 : e.head ? 2.6 : 2.0;
          op.hit(A ? ((V.x - A.x) / l) * k : 0, boom ? 4.5 : e.w === -2 ? 2.2 : 0.3, A ? ((V.z - A.z) / l) * k : 0);
        }
        if (e.v === this.spec) this.spec = e.a;
        break;
      }
      case 'kn': {
        const q = this.remotes.get(e.v)?.cur;
        if (q) this.audio.voice('die', this.woman(e.v), this.walled(q.x, q.y + 1.2, q.z), q.x, q.y + 1.2, q.z);
        this.o.cb.feed({ id: this.feedId++, a: e.a >= 0 && e.a !== e.v ? this.name(e.a) : '', v: this.name(e.v), w: e.w >= 0 ? itemName(ALL_ITEMS[e.w]) : '', i: ALL_ITEMS[e.w], head: false, mine: e.a === you ? 1 : e.v === you ? 2 : 0, at: performance.now(), knock: true });
        if (e.a === you && e.v !== you) this.o.cb.toast(`${this.name(e.v)} ล้มแล้ว ยิงซ้ำเพื่อกำจัด`);
        else if (e.v !== you && this.roster.get(e.v)?.team === this.myTeam()) this.o.cb.toast(`${this.name(e.v)} ล้ม เข้าไปช่วยภายใน 90 วินาที`);
        break;
      }
      case 'rv':
        if (e.a === you) this.o.cb.toast(`ช่วย ${this.name(e.v)} สำเร็จ`);
        else if (e.v === you) {
          this.o.cb.toast(`${this.name(e.a)} ช่วยคุณลุกขึ้นแล้ว`);
          this.M.stance = 1;
        }
        break;
      case 'g': {
        const m = new THREE.Mesh((this.nadeGeo[e.t] ??= itemGeometry(THROWN[e.t]).clone().translate(0, -0.06, 0)), this.nadeMat);
        m.castShadow = true;
        this.scene.add(m);
        if (e.p !== this.init?.you) this.remotes.get(e.p)?.op?.play('throw', 0.75);
        this.nades.push({ id: e.id, kind: e.t, m, s: { x: e.o[0], y: e.o[1], z: e.o[2], vx: e.v[0], vy: e.v[1], vz: e.v[2] } });
        break;
      }
      case 'b': {
        const i = this.nades.findIndex((n) => n.id === e.id);
        if (i >= 0) {
          this.scene.remove(this.nades[i].m);
          this.nades.splice(i, 1);
        }
        const d = tmp.set(e.x, e.y, e.z).distanceTo(this.cam.position);
        if (e.t === 2) {
          this.audio.handle('glass', 0, e.x, e.y, e.z);
          const y = this.world.groundAt(e.x, e.z, e.y + 0.6);
          if (y > -0.3 && e.y > -0.2) {
            this.fires.push({ x: e.x, y, z: e.z, until: this.time + FIRE_SEC, n: 0, m: 0, s: 0 });
            for (let k = 0; k < 26; k++) {
              const a = Math.random() * 6.28;
              const v = 1.5 + Math.random() * 3.5;
              this.fx.emit({ x: e.x, y: y + 0.2, z: e.z, vx: Math.cos(a) * v, vy: 1 + Math.random() * 2.4, vz: Math.sin(a) * v, max: 0.5 + Math.random() * 0.4, s0: 0.5, s1: 1.5, r: 1.5, g: 1, b: 0.8, a: 0.9, add: 0.8, kind: FX.fire, drag: 0.6 });
            }
          }
        } else if (e.t === 3) {
          this.fx.emit({ x: e.x, y: e.y + 0.3, z: e.z, max: 0.12, s0: 3, s1: 7, r: 9, g: 9, b: 9.5, a: 1, add: 1, kind: 2 });
          this.fx.smokePuff(e.x, e.y, e.z, [0.8, 0.8, 0.8], 0.4);
          this.later(d / 340, () => this.audio.boom(e.x, e.y, e.z, 0.6, this.walled(e.x, e.y + 0.4, e.z)));
        } else if (e.t) {
          this.smokes.push({ x: e.x, y: e.y, z: e.z, until: this.time + 27, n: 0 });
          this.audio.cue('smoke', 0.6, 55, 0, e.x, e.y, e.z);
        } else {
          this.blast(e.x, e.y, e.z, d, 1);
          this.later(d / 340, () => this.audio.boom(e.x, e.y, e.z, 1, this.walled(e.x, e.y + 0.4, e.z)));
        }
        break;
      }
      case 'lt':
        this.loot.delete(e.id);
        this.lootView.gone(e.id);
        this.lootView.dirty = true;
        break;
      case 'ld':
        this.loot.set(e.l.id, e.l);
        if (e.l.f && Math.hypot(e.l.x - this.cam.position.x, e.l.z - this.cam.position.z) < 40) this.lootView.toss(e.l);
        this.lootView.dirty = true;
        break;
      case 'pn': {
        const r = this.remotes.get(e.p);
        if (!r?.cur) break;
        const zk = this.zom ? (this.roster.get(e.p)?.zed ?? -1) : -1;
        if (zk >= 0) {
          r.op?.strike(KINDS[zk].id === 'boss' ? 1.5 : KINDS[zk].id === 'brute' ? 1.15 : 0.85);
          this.audio.cue(KINDS[zk].size > 1.2 ? 'z.bigatt' : 'z.att', 0.8, 34, this.walls(r, r.cur), r.cur.x, r.cur.y + 1.5, r.cur.z, 0.92 + Math.random() * 0.12, 'za');
          break;
        }
        r.op?.play('punch', blow(r.cur.mel).rate);
        this.audio.handle(r.cur.mel ? 'throw' : 'cloth', 0, r.cur.x, r.cur.y + 1.2, r.cur.z);
        break;
      }
      case 'st': {
        const names = (m: number) => DISTRICTS.filter((d, i) => (m >> i) & 1 && !d.sea).map((d) => tr(d.name)).join(' · ');
        if (e.soon) this.o.cb.toast(`${tr('มรสุมกำลังเข้า')} ${names(e.soon)}`);
        else this.later(0.4, () => this.audio.thunder(0.5));
        break;
      }
      case 'van':
        this.vans.push({ id: e.id, x: e.x, z: e.z, at: this.time });
        this.o.cb.toast(`${tr('รถพุ่มพวงจอดแล้วที่')} ${tr(DISTRICTS[districtAt(e.x, e.z)].name)}`);
        break;
      case 'ash': this.o.cb.toast('ถึงฝั่งแล้ว รีบหาของก่อนคนอื่น'); break;
      case 'vx': {
        const d = tmp.set(e.x, e.y + 0.8, e.z).distanceTo(this.cam.position);
        const c = this.cars.cars[e.id];
        if (c) c.dead = true;
        this.blast(e.x, e.y + 0.8, e.z, d * 0.8, 1.55);
        this.later(d / 340, () => this.audio.boom(e.x, e.y + 1, e.z, 1.7, 0));
        break;
      }
      case 'ty': {
        const c = this.cars.cars[e.id];
        if (c) c.flat |= 1 << e.i;
        const d = tmp.set(e.x, e.y, e.z).distanceTo(this.cam.position);
        for (let i = 0; i < 6; i++) this.fx.emit({ x: e.x, y: e.y, z: e.z, vx: (Math.random() - 0.5) * 3, vy: 0.4 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 3, max: 0.5 + Math.random() * 0.4, s0: 0.12, s1: 0.9, r: 0.5, g: 0.48, b: 0.44, a: 0.45, drag: 2.5 });
        this.later(d / 340, () => this.audio.flat(e.x, e.y, e.z));
        if (this.me?.veh === e.id) this.o.cb.toast('ยางแตก รถจะช้าลงและดึงไปข้างหนึ่ง');
        break;
      }
      case 'vf': if (this.drive?.id === e.id) Object.assign(this.drive, { x: e.x, y: e.y, z: e.z, yaw: e.yaw, vx: 0, vz: 0, vy: 0, v: 0, lastY: e.y }); break;
      case 'hn': {
        const c = this.cars.cars[e.id];
        if (c && !(this.drive?.id === e.id)) this.audio.horn(c.type, c.id === this.me?.veh ? null : c.x, c.y, c.z);
        break;
      }
      case 'pg':
        if (e.pin === 2) {
          this.pins.delete(e.a);
          break;
        }
        if (e.pin) this.pins.set(e.a, { x: e.x, y: e.y, z: e.z, e: e.e });
        else {
          this.pings = this.pings.filter((q) => q.a !== e.a || (q.e === 1) !== (e.e === 1));
          this.pings.push({ a: e.a, x: e.x, y: e.y, z: e.z, e: e.e, until: this.time + (e.e === 1 ? 9 : 22) });
        }
        if (e.a !== you && e.e !== 1) this.o.cb.toast(`${this.name(e.a)}: ${PINS[e.e]?.name ?? ''}`);
        mixer.click();
        break;
      case 'say':
        this.o.cb.toast(`${e.a === you ? 'คุณ' : this.name(e.a)}: ${RADIO[e.i]}`);
        mixer.chirp();
        break;
      case 'msg': this.o.cb.toast(e.m); break;
      case 'fresh':
        this.wind = Math.min(1, this.wind + e.air);
        this.spent = false;
        if (e.air < 1) this.blind = this.shock = 0;
        break;
      case 'fl':
        this.blind = Math.max(this.blind, e.s);
        this.shock = Math.max(this.shock, Math.min(1, e.s / 3));
        this.setAds(false);
        break;
      case 'sp': this.onBack(e); break;
      case 'fix':
        this.vault = null;
        this.M.x = e.x;
        this.M.y = e.y;
        this.M.z = e.z;
        if (this.mode === MODE.wait) this.mode = MODE.ground;
        this.M.vx = this.M.vz = 0;
        break;
      case 'r':
        this.audio.ending(!!e.win);
        if (e.win && this.mode === MODE.ground && !this.inCar()) {
          this.victory = this.time;
          this.trigger = false;
          this.setAds(false);
          this.M.stance = 0;
        }
        this.o.cb.result({ ...e, by: this.fell ?? undefined, total: new Set([...this.roster.values()].map((q) => q.team)).size });
        break;
    }
  }

  private pan(x: number, z: number) {
    const a = Math.atan2(-(x - this.cam.position.x), -(z - this.cam.position.z));
    return clamp(-Math.sin(angDiff(a, this.yaw)), -1, 1);
  }
  private later(sec: number, fn: () => void) {
    if (sec < 0.03) fn();
    else setTimeout(() => !this.dead && fn(), sec * 1000);
  }

  private surface(kind: number, mat: number, y: number): 'dirt' | 'stone' | 'wood' | 'metal' | 'water' {
    if (kind === 0) return y < 0.05 ? 'water' : 'dirt';
    if (kind === 2) return 'wood';
    if (kind === 3) return 'stone';
    return mat === 3 ? 'wood' : mat === 5 || mat === 7 ? 'metal' : 'stone';
  }
  /** Static world plus trucks. */
  private trace(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, skip = -1) {
    const h = this.world.raycast(ox, oy, oz, dx, dy, dz, max);
    let t = h ? h.t : max;
    let c: Car | null = null;
    for (const v of this.cars.cars) {
      if (v.id === skip || !v.g?.visible) continue;
      const k = rayVehicle(v, ox, oy, oz, dx, dy, dz, t);
      if (k >= 0 && k < t) {
        t = k;
        c = v;
      }
    }
    if (c) return { t, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t, nx: -dx, ny: -dy, nz: -dz, s: 'metal' as const, car: true, raw: null };
    return h ? { t, x: h.x, y: h.y, z: h.z, nx: h.nx, ny: h.ny, nz: h.nz, s: this.surface(h.kind, h.mat, h.y), car: false, raw: h } : null;
  }
  // what a body feels: concussion from blasts, tunnel vision under fire
  private shock = 0;
  private dazzle = 0;
  private supp = 0;
  private sunSeen = 0;
  private sunN = 0;
  private sunOpen = false;
  private glass(dt: number) {
    const e = (r: number) => Math.exp(-r * dt);
    this.shock *= e(1.15);
    this.blind = Math.max(0, this.blind - dt);
    this.dazzle *= e(5);
    this.supp *= e(1.3);
    const k = prefs.get().lens;
    const c = this.cam;
    const s = this.view.sunDir;
    const over = this.view.weather.over;
    let sx = 0;
    let sy = 0;
    let want = 0;
    if (k > 0 && over < 0.6) {
      const v = tmp3.copy(s).multiplyScalar(5000).add(c.position).project(c);
      sx = v.x * 0.5 + 0.5;
      sy = v.y * 0.5 + 0.5;
      if (v.z < 1 && Math.abs(v.x) < 1.25 && Math.abs(v.y) < 1.25) {
        if (this.sunN++ % 5 === 0) this.sunOpen = !this.world.raycast(c.position.x, c.position.y, c.position.z, s.x, s.y, s.z, 420);
        if (this.sunOpen) want = (this.view.weather.dim ? 0.12 : 1 - over * 1.4) * clamp(1.35 - Math.max(Math.abs(v.x), Math.abs(v.y)), 0, 1);
      }
    }
    this.sunSeen += (want - this.sunSeen) * Math.min(1, dt * 9);
    const fast = this.drive ? clamp((Math.abs(this.drive.v) - 19) / 40, 0, 0.3) : 0;
    const g = this.gun();
    const targetRain = this.rainAmount() > 0.12 && !this.roofed && this.mode !== MODE.wait ? this.rainAmount() * clamp(0.42 + this.pitch * 1.25, 0.18, 1) : 0;
    this.lensRain += (targetRain - this.lensRain) * Math.min(1, dt * (targetRain > this.lensRain ? 1.6 : 0.42));
    this.post.glass({
      sharp: 0, blur: Math.min(1, this.shock * 0.95 + this.supp * 0.24 + fast), fringe: this.shock * 0.8 + this.hurt * 0.55 + this.supp * 0.15, focus: g && this.first() && this.ads > 0.5 && this.zoom() <= 2 ? this.ads * 0.62 : 0,
      rain: this.lensRain, grain: 1, flash: Math.min(0.75, this.dazzle), sunX: sx, sunY: sy, sun: this.sunSeen,
    }, k, this.view.sunColor);
  }
  private blast(x: number, y: number, z: number, d: number, k: number) {
    if (d < 24 && this.mode === MODE.ground) {
      this.shock = Math.max(this.shock, clamp(1 - (d - 3) / 19, 0, 1) * Math.min(1.1, k));
      this.dazzle = Math.max(this.dazzle, clamp(1 - d / 15, 0, 1) * 0.7);
      if (d < 13) this.audio.ringing(clamp(1 - d / 14, 0.15, 1));
    }
    const w = this.world;
    const g = w.groundAt(x, z, y + 0.4, 0.2);
    const near = y - g < 1.8;
    this.fx.explosion(x, y, z, d, near ? g : -1000, k);
    const land = w.heightAt(x, z);
    if (near && land > 0.2) this.fx.burn(x, g, z, Math.abs(g - land) < 0.12 ? w.normalAt(x, z, { x: 0, y: 1, z: 0 }) : { x: 0, y: 1, z: 0 }, 3.4 * k);
  }
  /** last loud shot of everybody, for the dots on the plan of the field */
  private loud = new Map<number, number>();
  /** recent enemy gunfire positions for subtle minimap directional arcs/pulses */
  private shotBlips: Array<{ x: number; z: number; t: number }> = [];
  private remoteShot(p: number, gun: GunId, o: [number, number, number], d: number[], quiet: boolean) {
    if (!quiet) this.loud.set(p, this.time);
    if (p === this.init?.you) return;
    const r = this.remotes.get(p);
    const cam = this.cam.position;
    const from = tmp.set(o[0], o[1], o[2]);
    if (r?.op?.root.visible && r.op.muzzle.distanceToSquared(from) < 9) from.copy(r.op.muzzle);
    r?.op?.kick();
    const dist = from.distanceTo(cam);
    const foe = this.roster.get(p)?.team !== this.myTeam();
    if (foe && !this.field && dist < (quiet ? 52 : 195)) {
      const existing = this.shotBlips.find((b) => Math.hypot(b.x - from.x, b.z - from.z) < 14);
      if (existing) {
        existing.x = from.x;
        existing.z = from.z;
        existing.t = this.time;
      } else {
        this.shotBlips.push({ x: from.x, z: from.z, t: this.time });
        if (this.shotBlips.length > 10) this.shotBlips.shift();
      }
    }
    const eye = { x: o[0], y: o[1], z: o[2] };
    if (dist < 700) this.fx.blast(from, d[0], d[1], d[2], quiet ? HUSH : BLAST[gun], false, clamp(dist / 55, 1, 3.4));
    if (dist < 24) this.shuck(gun, from, tmp3.set(d[0], d[1], d[2]), false);
    let near = 99;
    for (let i = 0; i < d.length; i += 3) {
      const a = this.arc(o, d[i], d[i + 1], d[i + 2], GUNS[gun].vel, r?.cur?.veh ?? -1);
      const h = a.h;
      if (i < 9) this.fx.tracer(from, eye, d[i], d[i + 1], d[i + 2], GUNS[gun].vel, a.T, quiet ? 0.45 : d.length > 3 ? 0.6 : 1);
      if (h) this.lands(gun, a, d[i], d[i + 1], d[i + 2], false);
      // a supersonic round passing by: its crack arrives long before the report
      const L = a.T * GUNS[gun].vel;
      const s = clamp((cam.x - o[0]) * d[i] + (cam.y - o[1]) * d[i + 1] + (cam.z - o[2]) * d[i + 2], 0, L);
      const t = s / GUNS[gun].vel;
      tmp2.set(o[0] + d[i] * s, o[1] + d[i + 1] * s - 4.9 * t * t, o[2] + d[i + 2] * s);
      const miss = tmp2.distanceTo(cam);
      if (s > 12 && miss < 16 && miss < near) {
        near = miss;
        const [px, py, pz] = [tmp2.x, tmp2.y, tmp2.z];
        const shooterYaw = Math.atan2(-(o[0] - this.M.x), -(o[2] - this.M.z));
        this.later(t, () => {
          this.audio.crack(px, py, pz, miss, GUNS[gun].vel > 380);
          if (miss < 6.5 && foe && this.mode === MODE.ground) {
            this.o.cb.hurt(shooterYaw, 0, true);
          }
          if (miss < 3.4 && this.mode === MODE.ground) {
            this.supp = Math.min(1, this.supp + 0.34 * (1 - miss / 5));
            // the head ducks by itself when one goes right past the ear
            if (miss < 1.1) this.fx.shake = Math.max(this.fx.shake, 0.22);
          }
        });
      }
    }
    if (dist < 1150) {
      const pos = { x: from.x, y: from.y, z: from.z };
      this.later(dist / 343, () => this.audio.shot(gun, quiet, pos.x, pos.y, pos.z, this.walled(pos.x, pos.y, pos.z)));
    }
  }
  /** What a round does where it lands: the mark and the sound, out the far side of a plank wall, off a stone at a shallow angle. */
  private lands(gun: GunId, a: ReturnType<BrGame['arc']>, dx: number, dy: number, dz: number, own: boolean, wall = 0) {
    const h = a.h;
    if (!h || (!own && tmp2.set(h.x, h.y, h.z).distanceTo(this.cam.position) > 110)) return;
    this.later(a.T, () => {
      this.fx.impact(h.x, h.y, h.z, h.nx, h.ny, h.nz, h.s, !h.car);
      if (tmp2.set(h.x, h.y, h.z).distanceTo(this.cam.position) < 60) this.audio.strike(h.s, h.x, h.y, h.z);
      if (!h.raw) return;
      const v = GUNS[gun].vel * 0.85;
      const e = wall < WALLS ? pierce(this.world, gun, h.raw, dx, dy, dz) : null;
      if (e) {
        this.fx.impact(e.x, e.y, e.z, dx, dy, dz, h.s);
        const b = this.arc([e.x, e.y, e.z], dx, dy, dz, v, -1);
        this.fx.tracer(e, e, dx, dy, dz, v, b.T, 0.5);
        this.lands(gun, b, dx, dy, dz, own, wall + 1);
      } else if (Math.random() < 0.6 && glances(h.raw, dx, dy, dz)) {
        const k = 2 * (dx * h.nx + dy * h.ny + dz * h.nz);
        const r = tmp3.set(dx - k * h.nx, dy - k * h.ny, dz - k * h.nz).add(tmp2.set(Math.random() - 0.5, Math.random() * 0.6, Math.random() - 0.5).multiplyScalar(0.22)).normalize();
        this.fx.tracer(h, h, r.x, r.y, r.z, v * 0.45, 0.1 + Math.random() * 0.22, 0.45);
      }
    });
  }
  /** Where a round fired from the eye goes: the same fall the server uses, traced in straight pieces. */
  private arc(o: readonly number[], dx: number, dy: number, dz: number, vel: number, skip: number) {
    const dt = 0.05;
    let [x, y, z] = o;
    let vy = dy * vel;
    for (let k = 0; k < 24; k++) {
      const nx = x + dx * vel * dt;
      const ny = y + vy * dt - 4.9 * dt * dt;
      const nz = z + dz * vel * dt;
      const L = Math.hypot(nx - x, ny - y, nz - z);
      const h = this.trace(x, y, z, (nx - x) / L, (ny - y) / L, (nz - z) / L, L, skip);
      if (h) return { T: (k + h.t / L) * dt, h };
      x = nx;
      y = ny;
      z = nz;
      vy -= 9.8 * dt;
    }
    return { T: 1.2, h: null };
  }
  private shuck(id: GunId, mz: THREE.Vector3, dir: THREE.Vector3, own: boolean) {
    const rx = -dir.z;
    const rz = dir.x;
    const back = GUN_BACK[id];
    const at = new V3();
    if (own && this.first()) this.vm.portWorld(at);
    else at.copy(mz).addScaledVector(dir, -back).add({ x: rx * 0.03, y: 0.01, z: rz * 0.03 } as THREE.Vector3);
    const l = Math.hypot(rx, rz) || 1;
    const v = id === 'sl9' ? 0.4 : 1.7;
    const g = this.world.groundAt(at.x + (rx / l) * 0.8, at.z + (rz / l) * 0.8, at.y + 0.1, 0.05);
    this.fx.brass(at, (rx / l) * v - dir.x * 0.5 + (own ? this.M.vx : 0), id === 'sl9' ? -0.6 : 1.5, (rz / l) * v - dir.z * 0.5 + (own ? this.M.vz : 0), g, id === 'sg12' ? 1.6 : id === 'sn8' || id === 'dm7' ? 1.35 : id === 'sm9' || id === 'sl9' || id === 'pt9' ? 0.72 : 1, at.distanceTo(this.cam.position) < 14);
  }
  /** 0 in the open, 1 with solid walls between the listener and that point. */
  /** when the player may groan again */
  private oof = 0;
  private woman(p: number) {
    return readLook(p === this.init?.you ? this.o.look : this.roster.get(p)?.look ?? 0).sex === 1;
  }
  private walled(x: number, y: number, z: number) {
    const c = this.cam.position;
    const w = this.world;
    if (w.clear(c.x, c.y, c.z, x, y, z)) return 0;
    // sound finds its way over a low wall or a crest
    return w.clear(c.x, c.y + 2.6, c.z, x, y + 2.6, z) ? 0.45 : 1;
  }

  // ------------------------------------------------------------------ input
  private bind() {
    const el = this.renderer.domElement;
    const on = <K extends string>(t: EventTarget, k: K, f: (e: never) => void, opt?: AddEventListenerOptions) => {
      t.addEventListener(k, f as EventListener, opt);
      this.off.push(() => t.removeEventListener(k, f as EventListener, opt));
    };
    on(window, 'resize', () => (this.wantResize = true));
    this.mouse = new MouseLook(el, {
      raw: () => prefs.get().rawMouse,
      wanted: () => !this.uiOpen && !this.dead,
      onLoose: () => this.o.cb.toast('เบราว์เซอร์นี้ล็อกเมาส์ไว้ในเกมไม่ได้ เลื่อนชิดขอบจอเพื่อหมุนต่อ'),
    });
    on(document, 'pointerlockchange', () => {
      const lost = this.mouse.changed();
      if (!this.mouse.locked) {
        this.trigger = false;
        this.adsHeld = false;
        this.keys = {};
      }
      if (lost && !this.uiOpen && !this.o.touch) this.o.cb.ui('menu');
    });
    if (this.o.touch) return;
    on(el, 'mousedown', (e: MouseEvent) => {
      // a loose pointer asks again at every click: whatever was in the way may be gone
      if (!this.mouse.locked) this.mouse.ask();
      if (!this.mouse.locked && !this.mouse.loose) return;
      if (e.button === 0) {
        this.trigger = true;
        this.semi = true;
      }
      if (e.button === 1) {
        e.preventDefault();
        this.pie.press();
      }
      if (this.arm) {
        // second thoughts: the pin goes back in
        if (e.button === 2) this.arm = null;
        return;
      }
      if (e.button === 2) this.setAds(this.o.settings.toggleAds ? !this.adsHeld : true);
    });
    on(window, 'mouseup', (e: MouseEvent) => {
      if (e.button === 0) this.trigger = false;
      if (e.button === 1) this.pie.release();
      if (e.button === 2 && !this.o.settings.toggleAds) this.setAds(false);
    });
    on(el, 'contextmenu', (e: Event) => e.preventDefault());
    on(document, 'mousemove', (e: MouseEvent) => {
      if (this.pie.open) return this.pie.move(e.movementX, e.movementY);
      if (!this.uiOpen && (this.mouse.locked || this.mouse.loose)) this.mouse.move(e);
    });
    on(document.documentElement, 'mouseleave', (e: MouseEvent) => this.mouse.loose && this.mouse.lean(e.clientX, e.clientY));
    on(el, 'wheel', (e: WheelEvent) => {
      if (this.uiOpen) return;
      if (this.adsHeld && this.zoomPair()) {
        this.setZoomStep(e.deltaY < 0);
        return;
      }
      this.cycle(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });
    on(window, 'keydown', (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['Tab', 'Space', 'AltLeft', 'F1'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      // a held pointer is let go by Esc and that opens the menu; without one the key has to do it
      if (e.code === 'Escape' && !this.uiOpen && !this.mouse.locked) return this.o.cb.ui('menu');
      const c = gameCode(e.code);
      if (c === 'KeyY' && !e.repeat) return this.toggleTalk();
      if (c === 'Enter' && !this.uiOpen && this.voice && this.mates()) {
        e.preventDefault();
        this.keys = {};
        this.trigger = false;
        return this.o.cb.chat();
      }
      if (c === 'Tab' || c === 'KeyI') return this.o.cb.ui('inv');
      if (c === 'KeyM') return this.o.cb.ui('map');
      if (this.uiOpen || !c) return;
      if (!this.mouse.locked && !this.mouse.loose) this.mouse.ask(); // walking off is as good as a click
      this.keys[c] = true;
      this.key(c);
    });
    on(window, 'keyup', (e: KeyboardEvent) => {
      const c = gameCode(e.code);
      if (!c) return;
      const down = this.keys[c];
      this.keys[c] = false;
      if (c === 'KeyN') this.pie.release();
      if (c === 'KeyG' && down) this.throwNade();
    });
    on(document, 'visibilitychange', () => this.audio.mute(document.hidden));
    on(el, 'webglcontextlost', (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(this.raf);
      this.o.cb.closed('gpu');
    });
    on(window, 'blur', () => {
      this.keys = {};
      this.trigger = false;
      this.arm = null;
      this.pie.cancel();
    });
  }
  lock() {
    if (!this.o.touch) this.mouse.ask();
  }
  setUi(open: boolean) {
    this.uiOpen = open;
    if (open) {
      this.trigger = false;
      this.setAds(false);
      this.keys = {};
      if (document.pointerLockElement) document.exitPointerLock();
      this.mouse.hide(false);
    } else if (!this.o.touch) {
      this.mouse.hide(true);
      this.lock();
    }
  }
  private inCar() {
    return !!this.me && this.me.veh >= 0 && this.mode === MODE.ground;
  }
  /** Driving, or sitting in the cab. */
  private busyHands() {
    return this.inCar() && cannotShoot(this.cars.cars[this.me!.veh]?.type ?? 0, this.me!.seat);
  }
  private boxed() {
    return this.inCar() && hiddenSeat(this.cars.cars[this.me!.veh]?.type ?? 0, this.me!.seat);
  }
  private rideOf(veh: number, seat: number): OperatorState['ride'] {
    const c = veh >= 0 && seat === 0 ? this.cars.cars[veh] : null;
    if (!c || !VEHICLES[c.type].open || VEHICLES[c.type].boat) return null;
    const vp = this.cars.pose(veh);
    const lg = { x: 0, y: 0, z: 0 };
    const rg = { x: 0, y: 0, z: 0 };
    const leftGrip = this.cars.gripWorld(veh, -1, lg) ? lg : undefined;
    const rightGrip = this.cars.gripWorld(veh, 1, rg) ? rg : undefined;
    return vp
      ? { yaw: vp.yaw, pitch: vp.pitch, roll: vp.roll, steer: vp.steer, speed: vp.speed, accel: vp.accel, type: c.type, leftGrip, rightGrip }
      : { yaw: c.yaw, pitch: c.pitch, roll: c.roll, steer: c.steer, speed: c.v, accel: 0, type: c.type, leftGrip, rightGrip };
  }
  private sitOf(veh: number, seat: number): OperatorState['sit'] {
    const c = veh >= 0 ? this.cars.cars[veh] : null;
    if (!c) return null;
    const vp = this.cars.pose(veh);
    return vp
      ? seatOf(c.type, seat, vp.yaw, vp.pitch, vp.roll, vp.steer, vp.speed)
      : seatOf(c.type, seat, c.yaw, c.pitch, c.roll, c.steer, c.v);
  }
  private tillerOf(veh: number, seat: number): OperatorState['tiller'] {
    const c = veh >= 0 && seat === 0 ? this.cars.cars[veh] : null;
    if (!c || !VEHICLES[c.type].boat) return null;
    const vp = this.cars.pose(veh);
    const steer = vp ? vp.steer : c.steer;
    const a = steer * 0.5;
    const pos = vehicleToWorld(
      vp ? { x: c.x, y: c.y, z: c.z, yaw: vp.yaw, pitch: vp.pitch, roll: vp.roll } : c,
      0.05 - Math.sin(a) * 1.1,
      0.98,
      3.72 - Math.cos(a) * 1.1,
      { x: 0, y: 0, z: 0 },
    );
    return { x: pos.x, y: pos.y, z: pos.z, steer, pitch: vp ? vp.pitch : c.pitch, roll: vp ? vp.roll : c.roll, yaw: vp ? vp.yaw : c.yaw };
  }
  private carKey(c: string): boolean {
    const seat = this.me!.seat;
    switch (c) {
      case 'KeyF': this.act({ t: 'exit' }); return true;
      case 'KeyZ':
      case 'KeyX': this.act({ t: 'seat' }); return true;
      case 'Space':
      case 'KeyC':
      case 'KeyH': this.honk(); return true;
      case 'KeyV': return this.busyHands();
    }
    return this.busyHands() && /^(Digit[123]|KeyR)$/.test(c);
  }
  private honkAt = 0;
  honk() {
    if (!this.inCar() || this.me!.seat || this.time < this.honkAt) return;
    this.honkAt = this.time + 0.3;
    this.audio.horn(this.cars.cars[this.me!.veh]?.type ?? 0, null);
    this.act({ t: 'horn' });
  }
  private key(c: string) {
    if (this.me?.kn && this.mode === MODE.ground) {
      if (c === 'KeyX') this.act({ t: 'giveup' });
      return;
    }
    if (this.inCar() && this.carKey(c)) return;
    switch (c) {
      case 'Space': this.jump(); break;
      case 'KeyC': this.stance(1); break;
      case 'KeyZ': this.stance(2); break; // never Ctrl: Ctrl+W closes the tab
      case 'KeyF': this.interact(); break;
      case 'KeyR': this.act({ t: 'reload' }); break;
      case 'KeyG': this.armNade(); break;
      case 'KeyT': this.nextNade(); break;
      case 'Digit1': this.slot(0); break;
      case 'Digit2': this.slot(1); break;
      case 'Digit3': this.slot(2); break;
      case 'KeyX': this.slot(this.me?.cur === 3 ? 0 : 3); break;
      case 'Digit4': this.use(this.snack()); break;
      case 'Digit5': this.use('gauze'); break;
      case 'Digit6': this.use('firstaid'); break;
      case 'KeyH': this.use('inhaler'); break;
      case 'KeyL': this.use('tape'); break;
      case 'KeyV':
        if (this.adsHeld && this.zoomPair()) this.toggleZoom();
        else this.toggleView();
        break;
      case 'Equal': this.sprintLock = !this.sprintLock; break;
      case 'Delete': this.dropPin(); break;
      case 'KeyB': this.fireMode(); break;
      case 'KeyN': this.pie.press(); break;
      case 'Digit7':
      case 'Digit8':
      case 'Digit9':
      case 'Digit0': this.say(['Digit7', 'Digit8', 'Digit9', 'Digit0'].indexOf(c)); break;
    }
  }
  act(a: BrAction) {
    if (this.mode === MODE.dead && a.t !== 'kit') return;
    this.o.link.act(a);
  }
  slot(i: number) {
    if (!this.me || (i < 3 && !this.me.guns[i]) || this.me.cur === i) return;
    this.act({ t: 'slot', i });
    this.setAds(false);
    this.zoomHigh = false;
    this.nextShot = this.time + 0.38;
    const g = i < 3 ? this.me.guns[i] : null;
    this.audio.hush('rl');
    if (g) this.audio.equip(ALL_ITEMS[g[0]] as GunId, 0, null);
    else this.audio.handle('cloth', 0, null);
  }
  private cycle(d: number) {
    if (!this.me) return;
    for (let k = 1; k <= 3; k++) {
      const i = (this.me.cur + d * k + 8) % 4;
      if (i === 3 || this.me.guns[i]) return this.slot(i);
    }
  }
  /** Out of breath: something to drink. Otherwise something to eat. */
  snack(): ItemId {
    const has = (i: ItemId) => !!this.me?.inv.some(([k, n]) => ALL_ITEMS[k] === i && n > 0);
    return has('coconut') && (this.wind < 0.45 || !has('skewer')) ? 'coconut' : 'skewer';
  }
  use(i: ItemId) {
    if (this.me?.use) this.act({ t: 'cancel' });
    else {
      this.act({ t: 'use', item: i });
      this.setAds(false);
    }
  }
  jump() {
    if (this.M.stance) {
      this.stance(0, true);
      return;
    }
    if (!this.tryVault()) this.jumpQ = true;
  }
  stance(s: 0 | 1 | 2, force = false) {
    if (this.me?.kn) return;
    if (this.mode !== MODE.ground && this.mode !== MODE.wait) return;
    const next = !force && this.M.stance === s ? 0 : s;
    if (next < this.M.stance || (next === 0 && this.M.stance)) {
      // no standing up inside something low
      const h = next === 0 ? 1.78 : 1.22;
      const c = this.world.raycast(this.M.x, this.M.y + 0.3, this.M.z, 0, 1, 0, h - 0.3, undefined, true);
      if (c) return;
    }
    if ((next === 2) !== (this.M.stance === 2) && this.mode === MODE.ground && !this.M.swim) {
      this.shiftT = this.time + (next === 2 ? 0.42 : 0.55);
      this.audio.handle('cloth', 0, null);
    }
    const was = this.M.stance;
    this.M.stance = next;
    if (next !== was) this.audio.handle('gear', 0, null);
  }
  setAds(v: boolean) {
    if (v && this.busyHands()) {
      if (!this.me!.seat) this.honk();
      v = false;
    }
    if (v && (this.mode !== MODE.ground || !this.gun() || (this.me?.use ?? 0) > 0)) v = false;
    if (v !== this.adsHeld) this.audio.handle('gear', 0, null);
    this.adsHeld = v;
  }
  toggleAds() {
    this.setAds(!this.adsHeld);
  }
  /** Everybody in a match sees it the same way; from behind, the camera may still change shoulders. */
  toggleView() {
    if (this.fpp) this.o.cb.toast('แมตช์นี้เล่นมุมมองบุคคลที่ 1 ทุกคน');
    else this.shoulder = -this.shoulder;
  }
  setFire(v: boolean) {
    this.selfFire = false;
    this.trigger = v;
    if (v) this.semi = true;
  }
  setMove(x: number, y: number) {
    this.touchMove = { x, y };
  }
  setSprint(v: boolean) {
    this.sprintLock = v;
  }
  look(dx: number, dy: number) {
    this.mouse.add(dx, dy);
  }
  interact() {
    if (this.inCar()) return this.act({ t: 'exit' });
    const f = this.fallen();
    if (f) {
      if (this.me?.useItem !== -2) this.act({ t: 'revive', id: f.idx });
      return;
    }
    const n = this.nearby()[0];
    const c = this.nearCar();
    if (c && (!n || n.d > 1.1)) this.act({ t: 'enter', id: c.id });
    else if (n) this.pick(n.id);
  }
  enterCar() {
    const c = this.nearCar();
    if (c) this.act({ t: 'enter', id: c.id });
  }
  brake(v: boolean) {
    this.keys.Space = v;
  }
  /** A squad member lying close enough to help. */
  private fallen(): Remote | null {
    if (this.mode !== MODE.ground || this.inCar() || this.me?.kn) return null;
    const t = this.myTeam();
    for (const r of this.remotes.values()) if (r.cur?.knock && r.cur.mode === MODE.ground && this.roster.get(r.idx)?.team === t && Math.hypot(r.cur.x - this.M.x, r.cur.z - this.M.z) < 2.3) return r;
    return null;
  }
  switchSeat() {
    if (this.inCar()) this.act({ t: 'seat' });
  }
  private nearCar(): Car | null {
    if (this.mode !== MODE.ground || this.inCar() || this.me?.kn) return null;
    let best: Car | null = null;
    let bd = 1.5;
    for (const c of this.cars.cars) {
      if (c.dead || (this.M.swim && !VEHICLES[c.type].boat) || Math.abs(c.x - this.M.x) > 5 || Math.abs(c.z - this.M.z) > 5 || Math.abs(c.y - this.M.y) > 2) continue;
      const d = vehicleDistance(c, this.M.x, this.M.z);
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  }
  pick(id: number, slot?: 0 | 1) {
    const l = this.loot.get(id);
    if (!l) return;
    this.act({ t: 'pick', id, ...(slot === undefined ? {} : { i: slot }) });
    this.selfOp.play('pickup', 0.6);
    this.audio.handle('pick', 0, null);
    if (isGun(l.item)) this.audio.equip(l.item, 0, null);
  }
  /** Pin pulled, arm back: the arc shows where it will land until the key is let go. */
  private arm: { kind: NadeKind } | null = null;
  private nk: NadeKind = 0;
  private carried(): Array<{ kind: NadeKind; n: number }> {
    return THROWN.map((i, k) => ({ kind: k as NadeKind, n: this.me?.inv.find(([j]) => ALL_ITEMS[j] === i)?.[1] ?? 0 })).filter((x) => x.n > 0);
  }
  /** The chosen kind, or whatever is left when it has run out. */
  private chosen(): NadeKind | null {
    const c = this.carried();
    return c.find((x) => x.kind === this.nk)?.kind ?? c[0]?.kind ?? null;
  }
  nextNade() {
    const c = this.carried();
    if (!c.length) return;
    const i = c.findIndex((x) => x.kind === this.chosen());
    this.nk = c[(i + 1) % c.length].kind;
    if (this.arm) this.arm.kind = this.nk;
    this.audio.handle('pick', 0, null);
    if (c.length > 1) this.o.cb.toast(itemName(THROWN[this.nk]));
  }
  armNade() {
    if (this.arm || this.mode !== MODE.ground || this.uiOpen || this.me?.kn || this.vault || this.M.swim || this.busyHands()) return;
    const kind = this.chosen();
    if (kind === null) return;
    this.arm = { kind };
    this.setAds(false);
    this.trigger = false;
    this.audio.handle('pick', 0, null);
  }
  private nadeV(): [number, number, number] {
    const p = clamp(this.pitch + 0.22, -1.2, 1.35);
    // lying down there is no room to swing the arm
    const v = this.M.stance === 2 ? 11 : 17;
    return [-Math.sin(this.yaw) * Math.cos(p) * v + this.M.vx * 0.5, Math.sin(p) * v + 1.2, -Math.cos(this.yaw) * Math.cos(p) * v + this.M.vz * 0.5];
  }
  private arcDots: THREE.InstancedMesh | null = null;
  private arcRing: THREE.Mesh | null = null;
  private makeArc() {
    if (this.arcDots) return;
    // a light bead inside a dark one, so the line reads against sky and grass alike
    const bead = new THREE.SphereGeometry(1, 10, 8);
    const rim = new THREE.SphereGeometry(1.55, 10, 8);
    const paint = (g: THREE.BufferGeometry, c: number[]) => g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => c[i % 3]), 3));
    paint(bead, [2.2, 1.55, 0.45]);
    paint(rim, [0.02, 0.02, 0.02]);
    rim.index!.array.reverse(); // inside out: only its far side shows, as an outline
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.arcDots = new THREE.InstancedMesh(mergeGeometries([bead, rim])!, m, 48);
    this.arcDots.frustumCulled = false;
    this.arcRing = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.scene.add(this.arcDots, this.arcRing);
  }
  private updateArc() {
    if (this.arm && (this.mode !== MODE.ground || this.me?.kn || this.uiOpen || this.M.swim || this.busyHands())) this.arm = null;
    if (!this.arm) {
      if (this.arcDots) this.arcDots.visible = this.arcRing!.visible = false;
      return;
    }
    this.makeArc();
    const M = this.M;
    const [vx, vy, vz] = this.nadeV();
    const n = { x: M.x - Math.sin(this.yaw) * 0.4, y: M.y + EYES[M.stance] + 0.1, z: M.z - Math.cos(this.yaw) * 0.4, vx, vy, vz };
    const cam = this.cam.position;
    const mt = new THREE.Matrix4();
    let c = 0;
    let run = 0;
    const ring = this.arcRing!;
    ring.visible = false;
    for (let t = 0; t < 3.4 && c < 48; t += 1 / 60) {
      const ox = n.vx;
      const oy = n.vy - 13 / 60;
      const oz = n.vz;
      const px = n.x;
      const py = n.y;
      const pz = n.z;
      stepNade(this.world, n, 1 / 60);
      run += Math.hypot(n.x - px, n.y - py, n.z - pz);
      if (Math.abs(n.vx - ox) + Math.abs(n.vy - oy) + Math.abs(n.vz - oz) > 0.4) {
        // first contact: that is what a thrower aims for
        const d = Math.hypot(n.x - cam.x, n.y - cam.y, n.z - cam.z);
        const wall = Math.abs(n.vx - ox) + Math.abs(n.vz - oz) > Math.abs(n.vy - oy) * 1.6;
        ring.visible = true;
        ring.position.set(n.x, n.y + (wall ? 0 : 0.02), n.z);
        ring.rotation.set(wall ? 0 : -Math.PI / 2, wall ? Math.atan2(n.vx - ox, n.vz - oz) : 0, 0);
        ring.scale.setScalar(clamp(d * 0.02, 0.22, 0.6));
        break;
      }
      if (run < 0.62) continue;
      run = 0;
      const d = Math.hypot(n.x - cam.x, n.y - cam.y, n.z - cam.z);
      if (d < 1.3) continue;
      const s = clamp(d * 0.0034, 0.01, 0.09);
      this.arcDots!.setMatrixAt(c++, mt.makeScale(s, s, s).setPosition(n.x, n.y, n.z));
    }
    this.arcDots!.count = c;
    this.arcDots!.instanceMatrix.needsUpdate = true;
    this.arcDots!.visible = true;
  }
  throwNade() {
    if (!this.arm) return;
    const kind = this.arm.kind;
    this.arm = null;
    if (this.mode !== MODE.ground || this.uiOpen) return;
    this.act({ t: 'throw', kind, o: [this.M.x, this.M.y + 1.5, this.M.z], v: this.nadeV() });
    this.audio.handle('throw', 0, null);
    this.audio.voice('jump', this.woman(this.init?.you ?? -1), 0, null);
    this.selfOp.play('throw', 0.75);
  }
  /** A marker everybody on the team sees, on the map and in the world, until it is moved or taken away. */
  setMarker(x: number, z: number, e: PinKind = this.pinKind) {
    this.act({ t: 'ping', x, y: this.world.groundAt(x, z, 400, 0.05), z, e, pin: 1 });
  }
  dropPin() {
    const p = this.pins.get(this.init?.you ?? -1);
    if (p) this.act({ t: 'ping', x: p.x, y: p.y, z: p.z, e: p.e, pin: 2 });
  }
  /** The hold-and-pick ring, from a button on the screen. */
  pingDown() {
    this.pie.press();
  }
  pingMove(dx: number, dy: number) {
    this.pie.move(dx, dy);
  }
  pingUp() {
    this.pie.release();
  }
  /** Everybody on the team has a colour: the same on the list, the map and in the world. */
  private hue(idx: number): string {
    if (idx === this.init?.you) return '#ffffff';
    let n = 0;
    for (const [i, r] of this.roster) {
      if (r.team !== this.myTeam() || i === this.init?.you) continue;
      if (i === idx) return MATE[n % MATE.length];
      n++;
    }
    return MATE[0];
  }
  applySettings(s: ControlSettings) {
    this.o.settings = s;
    mixer.apply(s.audioMix);
  }

  private gun(): { spec: (typeof GUNS)[GunId]; mag: number; scope: number; att: number } | null {
    const g = this.me && this.me.cur < 3 ? this.me.guns[this.me.cur] : null;
    if (!g) return null;
    return { spec: GUNS[ALL_ITEMS[g[0]] as GunId], mag: Math.max(0, g[1] - this.pending.length), scope: g[2], att: g[3] ?? 0 };
  }
  /** high magnification toggle for dual-zoom snipers and 8x scopes */
  private zoomHigh = false;
  private zoomPair(): [number, number] | null {
    const g = this.gun();
    if (!g) return null;
    if (g.scope === 8) return [4, 7.5];
    if (g.scope === 4 && (g.spec.id === 'sn8' || g.spec.id === 'dm7')) return [2.5, 4.5];
    if (g.spec.id === 'sn8' || g.spec.id === 'dm7') return [3, 6];
    return null;
  }
  private setZoomStep(high: boolean) {
    if (this.zoomHigh === high) return;
    this.zoomHigh = high;
    ui.tick(this.zoomHigh);
  }
  toggleZoom() {
    if (!this.zoomPair()) return;
    this.zoomHigh = !this.zoomHigh;
    ui.tick(this.zoomHigh);
  }
  private zoom(): number {
    const g = this.gun();
    if (!g) return 1;
    const pair = this.zoomPair();
    if (pair) return this.zoomHigh ? pair[1] : pair[0];
    return g.scope === 4 ? 3.8 : g.spec.stockZoom;
  }
  private scoped() {
    return this.adsHeld && this.ads > 0.7 && this.zoom() >= 2.4;
  }

  // ------------------------------------------------------------------ frame
  private wantResize = false;
  private rideT = 0;
  private frame(dt: number) {
    // resizing clears the canvas, so it has to happen right before a render
    if (this.wantResize) {
      this.wantResize = false;
      this.resize();
    }
    this.time += dt;
    const dressStep = this.snap?.ph === 'play' ? 4 : 2;
    if (this.dress.length && this.seqF % dressStep === 0) {
      const look = this.dress.pop()!;
      this.kit.avatar.geometry(look, this.field);
    }
    this.o.link.update(dt);
    if (this.o.link.online) {
      this.net.step(performance.now() / 1000);
      this.clock = this.net.now;
    } else this.clock += dt;
    this.past = this.o.link.online ? this.net.view : this.clock - 0.07 - this.o.link.lag * 0.4;
    this.applyLook(dt);
    if (this.snap) {
      this.move(dt);
      this.shooting();
      this.lungs();
      this.send(dt);
    }
    this.cars.update(this.past, this.time, dt, this.cam.position, 1 / Math.max(0.12, Math.tan((this.cam.fov * Math.PI) / 360) * 1.6), this.drive);
    // a passenger sits where the vehicle is now, not where it was a frame ago: at speed that is half a metre
    if (this.inCar()) this.cars.seat(this.me!.veh, this.me!.seat, this.M);
    if (this.harbour && this.snap) {
      const boats = this.cars.cars.slice(-BOATS - VANS);
      if (this.snap.ph === 'lobby') this.harbour.update(dt, this.time, this.snap.cd ?? 99, boats, (c) => this.audio.starter(c.type, { x: c.x, y: 0.8, z: c.z }));
      else {
        this.harbour.leave(boats);
        this.harbour = null;
      }
    }
    this.carFx(dt);
    this.updateRemotes(dt);
    this.updateArc();
    this.updateWorldFx(dt);
    this.camera(dt);
    this.cullRemotes();
    this.updateSelf(dt);
    this.fx.update(dt, this.cam.position);
    this.view.update(this.time, this.cam.position.y - Math.max(0, this.world.heightAt(this.cam.position.x, this.cam.position.z)) > 60);
    if (this.snap && this.snap.ph !== 'lobby' && !this.zom && !this.field) this.storm.update(this.snap.z, this.cam.position, this.time, dt, this.view.haze, (this.view.U.uWind.value as THREE.Vector3).z, this.lastFlash);
    const w0 = this.view.weather;
    const stormK = Math.max(this.storm.under, this.storm.front * 0.72, this.storm.approach * 0.58);
    if (this.view.storm(stormK)) this.post.setAir(lerp(w0.density, 0.0068, stormK), lerp(w0.sat, 0.78, stormK));
    const rainAmt = this.rainAmount();
    const flash = this.view.rain.update(dt, rainAmt, this.cam.position.y - Math.max(0, this.world.heightAt(this.cam.position.x, this.cam.position.z)) > 70, this.cam.position, this.storm.stormYaw);
    this.lastFlash = flash;
    if (rainAmt > 0.2 || flash > 0) this.view.flash(flash);
    this.lootView.animate(dt);
    this.lootView.update(this.cam.position, this.loot, dt, this.o.quality.tier === 'low' ? 35 : 70);
    this.contacts();
    this.hurt *= Math.exp(-2.2 * dt);
    this.audio.update(dt, {
      cam: this.cam.position, yaw: this.yaw, height: this.cam.position.y - Math.max(0, this.world.heightAt(this.cam.position.x, this.cam.position.z)), mode: this.mode, fall: Math.hypot(this.M.vx, this.M.vy, this.M.vz),
      forest: this.world.maskAt(this.cam.position.x, this.cam.position.z, 1), sea: this.seaNear(), indoor: this.roofed, built: this.built, rain: rainAmt, van: this.nearVan(), yard: this.nearYard(), cars: this.cars.cars, own: this.me?.veh ?? -1, gas: this.drive ? Math.abs(this.wish()[1]) : 0,
      gust: gustAt(this.cam.position.x, this.cam.position.z, this.time) * (1 + stormK * 0.9), night: this.zom ? 1 : 0, eerie: this.zom ? 1 : 0, under: this.cam.position.y < -0.05 && this.world.heightAt(this.cam.position.x, this.cam.position.z) < -0.3,
    });
    const out = this.mode === MODE.ground && this.snap && this.snap.ph === 'play' && stormOver(this.snap.z, this.M.x, this.M.z);
    this.gas += ((out ? 1 : 0) - this.gas) * Math.min(1, dt * 2);
    this.glass(dt);
    // slower to open than to close, as eyes are
    const eye = this.view.eye(this.cam.position.x, this.cam.position.z, this.roofed > 0);
    this.iris += (eye - this.iris) * Math.min(1, dt * (eye > this.iris ? 1.1 : 2.4));
    this.post.expose(this.iris);
    this.post.set(Math.max(this.hurt, this.me && this.me.hp < 25 && this.mode === MODE.ground ? 0.35 + 0.15 * Math.sin(this.time * 4) : 0), this.gas);
    this.labels.length = 0;
    this.drawPings();
    this.drawTags();
    this.town?.light(this.M.x, this.M.y + this.eye - 0.12, this.M.z, this.mode === MODE.ground || this.mode === MODE.wait);
    this.town?.update(dt, this.time, this.snap?.zm ?? null, this.fx, (k, x, y, z) => this.audio.handle('fire', 0, x, y, z));
    const f = this.cam.getWorldDirection(tmp);
    mixer.listener(this.cam.position, f, { x: 0, y: 1, z: 0 });
    if (this.big) this.drawBig(dt);
    // nothing of the world shows behind the full map: a rest for the graphics card, and every frame of it for the map
    if (!this.big || !this.bigFull) {
      this.gpu.begin();
      this.post.render(dt);
      this.gpu.end();
      this.adapt(dt);
      this.pace(dt);
    }
    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      this.pushHud();
    }
    const miniDt = this.time - this.lastMiniT;
    if (
      (miniDt >= 0.05 && this.shotBlips.length > 0) ||
      (miniDt >= 0.1 && (Math.abs(this.M.x - this.lastMiniX) >= 0.25 || Math.abs(this.M.z - this.lastMiniZ) >= 0.25 || Math.abs(this.yaw - this.lastMiniYaw) >= 0.02)) ||
      miniDt >= 0.4
    ) {
      this.lastMiniX = this.M.x;
      this.lastMiniZ = this.M.z;
      this.lastMiniYaw = this.yaw;
      this.lastMiniT = this.time;
      this.drawMini();
    }
  }

  private lastMiniX = 1e9;
  private lastMiniZ = 1e9;
  private lastMiniYaw = 0;
  private lastMiniT = 0;

  private gpu!: GpuClock;
  private scaler!: Scaler;
  private roofed = 0;
  private iris = 1;
  private seaD = 400;
  private built = 0;
  private envT = 0;
  /** Cheap, slow probes that only feed the soundscape. */
  private seaNear() {
    if ((this.envT -= 1) <= 0) {
      this.envT = 24;
      const c = this.cam.position;
      this.roofed = this.world.raycast(c.x, c.y, c.z, 0, 1, 0, 9, undefined, true) ? 1 : 0;
      let d = 400;
      for (let k = 0; k < 8 && d > 40; k++) for (const r of [30, 70, 130, 220]) if (r < d && this.world.heightAt(c.x + Math.cos(k * 0.785) * r, c.z + Math.sin(k * 0.785) * r) < -0.2) d = r;
      this.seaD = d;
      // houses that throw a shot back, by the angle they fill
      let b = 0;
      for (const h of this.world.buildings) {
        const r = Math.hypot(h.x - c.x, h.z - c.z);
        if (r < 48) b += (Math.max(h.hw, h.hd) * 2) / Math.max(8, r);
      }
      this.built = Math.min(1, b / 1.6);
    }
    return this.seaD;
  }

  private guide = new AimGuide();
  private onFoe = 0;
  /** the gun is firing on its own account */
  private selfFire = false;
  private *foes(): Iterable<Foe> {
    const t = this.myTeam();
    for (const r of this.remotes.values()) {
      const c = r.cur;
      if (c && r.vis && c.mode === MODE.ground && !c.knock && c.veh < 0 && this.roster.get(r.idx)?.team !== t) yield { id: r.idx, x: c.x, y: c.y, z: c.z, stance: c.stance };
    }
  }
  /** Help for thumbs: sticky aim, and firing by itself where the player allows it. */
  private thumbs(dt: number): { slow: number; yaw: number; pitch: number } {
    const pf = prefs.get();
    const g = this.gun();
    const auto = pf.autoFire === 'on' || (pf.autoFire === 'field' && (this.field || this.zom));
    const rest = { slow: 1, yaw: 0, pitch: 0 };
    const ready = !!g && this.mode === MODE.ground && !this.uiOpen && !this.me?.kn && !this.arm && !this.vault && !this.M.swim && !(this.me && this.me.use > 0);
    if (!this.o.touch || (!pf.assist && !auto) || !ready) {
      if (this.selfFire) this.trigger = this.selfFire = false;
      return rest;
    }
    const c = this.cam.position;
    const z = this.zoom();
    const busy = this.mouse.busy || this.trigger || this.adsHeld || Math.hypot(this.touchMove.x, this.touchMove.y) > 0.2;
    const a = this.guide.step(dt, c, this.yaw, this.pitch, this.foes(), z, busy, -this.mouse.dx, (x, y, w) => {
      const dx = x - c.x, dy = y - c.y, dz = w - c.z;
      const l = Math.hypot(dx, dy, dz);
      return !this.world.raycast(c.x, c.y, c.z, dx / l, dy / l, dz / l, l - 0.5);
    });
    // a scope is for picking the moment; everything else opens up inside its useful range
    const far = g!.spec.id === 'sg12' ? 16 : g!.spec.id === 'pt9' ? 34 : g!.spec.auto ? (this.adsHeld ? 95 : 48) : this.adsHeld ? 180 : 0;
    this.onFoe = a.on && a.dist < far ? this.onFoe + dt : 0;
    const want = auto && this.onFoe > 0.11 && (this.me?.rl ?? 0) <= 0;
    if (want && !this.trigger) this.trigger = this.semi = this.selfFire = true;
    else if (this.selfFire && !want) this.trigger = this.selfFire = false;
    else if (this.selfFire && this.time > this.nextShot + 0.06) this.semi = true;
    return pf.assist ? a : rest;
  }

  private applyLook(dt: number) {
    const pf = prefs.get();
    const help = this.thumbs(dt);
    const sc = this.adsHeld ? pf.adsSens / Math.pow(this.zoom(), 0.85) : 1;
    const k = (this.o.touch ? this.o.settings.touchSensitivity * 0.0017 : this.o.settings.sensitivity * 0.00082) * sc;
    const [mx, my] = this.mouse.take(dt);
    const dx = mx * help.slow;
    const dy = (pf.invertY ? -my : my) * help.slow;
    this.free = !!this.keys.AltLeft && !this.adsHeld;
    if (this.mode === MODE.dead) {
      this.specYaw -= dx * k;
      this.pitch = clamp(this.pitch - dy * k, -1.1, 0.5);
    } else if (this.free) {
      this.freeYaw = clamp(this.freeYaw - dx * k, -2.4, 2.4);
      this.pitch = clamp(this.pitch - dy * k, -1.45, 1.45);
    } else if (this.inCar()) {
      // the view turns with the truck; a driver who leaves the mouse alone looks ahead again
      const c = this.cars.cars[this.me!.veh];
      const y = this.drive?.yaw ?? c.yaw;
      this.yaw += angDiff(y, this.carYaw) - dx * k;
      this.carYaw = y;
      this.pitch = clamp(this.pitch - dy * k, -1.2, 1.2);
      this.lookIdle = dx || dy ? 0 : this.lookIdle + dt;
      if (this.drive && this.lookIdle > 1.1 && Math.abs(this.drive.v) > 3) {
        const e = 1 - Math.exp(-2.2 * dt);
        this.yaw += angDiff(y + (this.drive.v < -1 ? 0 : 0), this.yaw) * e;
        this.pitch += (-0.22 - this.pitch) * e;
      }
      this.freeYaw *= Math.exp(-12 * dt);
    } else {
      this.freeYaw *= Math.exp(-12 * dt);
      this.yaw += help.yaw - dx * k;
      this.pitch = clamp(this.pitch + help.pitch - dy * k, -1.45, 1.45);
    }
    if (this.yaw > Math.PI) this.yaw -= Math.PI * 2;
    if (this.yaw < -Math.PI) this.yaw += Math.PI * 2;
    // part of the recoil settles back by itself
    const rec = this.recoilP * (1 - Math.exp(-5.5 * dt));
    if (!this.trigger) {
      this.pitch -= rec * 0.55;
      this.recoilP -= rec;
    }
    this.bloom *= Math.exp(-7 * dt);
    this.vmDx = dx;
    this.vmDy = dy;
  }
  private vmDx = 0;
  private vmDy = 0;
  private vault: Vault | null = null;
  private rise = false; // ducked through a window: stand up once there is headroom
  /** Climbs onto or over whatever is in front: along the stick direction, otherwise where the player looks. */
  private tryVault(): boolean {
    if (this.mode !== MODE.ground || this.inCar() || this.vault || this.me?.kn) return false;
    const [ix, iy] = this.wish();
    if (iy < -0.2) return false;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    let x = fx * (iy || (ix ? 0 : 1)) - fz * ix;
    let z = fz * (iy || (ix ? 0 : 1)) + fx * ix;
    const l = Math.hypot(x, z) || 1;
    x /= l;
    z /= l;
    const v = findVault(this.world, this.M, x, z);
    if (!v) return false;
    this.vault = v;
    this.setAds(false);
    this.trigger = false;
    if (this.M.stance === 1 && !v.low) this.M.stance = 0;
    if (v.low) this.M.stance = 1;
    this.audio.handle('cloth', 0, null);
    this.audio.voice('jump', this.woman(this.init?.you ?? -1), 0, null);
    return true;
  }

  private wish(): [number, number] {
    const K = this.keys;
    const x = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + this.touchMove.x;
    const y = (K.KeyW || K.ArrowUp || (this.sprintLock && !this.touchMove.x && !this.touchMove.y) ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + this.touchMove.y;
    return [clamp(x, -1, 1), clamp(y, -1, 1)];
  }

  private move(dt: number) {
    const M = this.M;
    const w = this.world;
    const [ix, iy] = this.uiOpen || this.offline || this.victory ? [0, 0] : this.wish();
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const wx = fx * iy - fz * ix;
    const wz = fz * iy + fx * ix;
    if (this.mode === MODE.dead) return;
    if (this.inCar()) return this.ride(dt, ix, iy);
    // --- on foot
    if (this.vault) {
      const v = this.vault;
      if (stepVault(M, v, dt)) {
        this.vault = null;
        if (!v.over) {
          M.y = v.top;
          M.grounded = true;
        }
        this.rise = v.low && v.over;
        this.audio.land(this.ground(M.x, M.y, M.z), 0.2, 0, null);
      }
      return;
    }
    const g = this.gun();
    const busy = (this.me?.use ?? 0) > 0;
    let sp = SPEEDS.run;
    const sprint = this.isSprinting();
    // arms and knees take turns: the body moves in pulls, not on rails
    const pull = 0.45 + 0.95 * Math.abs(Math.sin(this.crawlP * Math.PI * 2));
    if (this.me?.kn) sp = 0.8 * pull;
    else if (M.stance === 2) sp = SPEEDS.prone * (this.adsHeld || this.trigger ? 0.45 : pull);
    else if (M.stance === 1) sp = SPEEDS.crouch;
    else if (this.adsHeld) sp = SPEEDS.ads;
    else if (busy) sp = 2.4;
    else if (sprint) sp = SPEEDS.sprint;
    if (iy < -0.1) sp *= 0.76;
    else if (Math.abs(ix) > 0.5 && Math.abs(iy) < 0.3) sp *= 0.92;
    if ((this.me?.lg ?? 0) > 0) sp = Math.min(sp, WOUND.limp);
    // a full pack is felt most at a run; hard landings go into the knees
    const pack = this.me ? clamp(this.me.load / Math.max(1, BAG_CAP[this.me.bag]), 0, 1) * (0.4 + this.me.bag * 0.2) : 0;
    if (sp > 3) sp *= 1 - 0.07 * pack;
    if (this.time < this.jarT) sp *= 0.5;
    if (!g && M.stance === 0) sp *= 1.05;
    if (this.spent && sp > SPEEDS.ads) sp *= 0.93;
    // steel plates and machine guns are carried, not worn
    if (this.me && sp > SPEEDS.ads) sp *= VESTS[this.me.vest].pace * HELMS[this.me.helmet].pace * (HEFT[this.gun()?.spec.id as GunId]?.[1] ?? 1);
    if (this.time < this.shiftT) sp = Math.min(sp, 0.7);
    const was = M.grounded;
    const vy = M.vy;
    const y0 = M.y;
    const st = Math.max(1, Math.ceil(dt / 0.02));
    for (let i = 0; i < st; i++) {
      stepMover(w, M, wx, wz, sp, this.jumpQ, dt / st);
      if (!M.grounded) this.jumpQ = false;
    }
    pushFromVehicles(this.cars.cars, M);
    if (this.field) {
      M.x = clamp(M.x, ARENA.x - ARENA.hw + 0.3, ARENA.x + ARENA.hw - 0.3);
      M.z = clamp(M.z, ARENA.z - ARENA.hd + 0.3, ARENA.z + ARENA.hd - 0.3);
    }
    if (M.stance === 2 && !M.swim) this.belly(dt);
    // stairs lift the feet step by step; the view glides over them
    const hop = M.y - y0;
    if (was && M.grounded && Math.abs(hop) > 0.01 && Math.abs(hop) < 1.1 && M.y - w.heightAt(M.x, M.z) > 0.12) this.stepY = clamp(this.stepY - hop, -0.5, 0.5);
    if (this.jumpQ && M.grounded) this.jumpQ = false;
    if (this.rise && M.grounded && roomFor(w, M.x, M.y, M.z, HEIGHTS[0], RADIUS - 0.04)) {
      this.rise = false;
      if (M.stance === 1) M.stance = 0;
    }
    if (was && !M.grounded && M.vy > 3) {
      this.audio.handle('gear', 0, null);
      this.audio.step(this.ground(M.x, M.y, M.z), 'run', 0, null);
    }
    if (!was && M.grounded && vy < -3) {
      this.audio.land(this.ground(M.x, M.y, M.z), clamp(-vy / 13, 0.2, 1), 0, null);
      if (vy < -9) this.audio.voice('hurt', this.woman(this.init?.you ?? -1), 0, null);
      if (vy < -7.5) this.jarT = this.time + clamp((-vy - 5) / 12, 0.2, 0.7);
      this.fx.shake = Math.max(this.fx.shake, clamp((-vy - 6) / 26, 0, 0.4));
    }
    const v = Math.hypot(M.vx, M.vz);
    this.crawlP = (this.crawlP + v * dt * 1.05) % 1;
    const hill = v > 1 && M.grounded ? (M.y - y0) / Math.max(1e-3, v * dt) : 0;
    if (was && !M.grounded && M.vy > 3) this.wind = Math.max(0, this.wind - WIND.jump);
    this.wind = tire(this.wind, dt, sprint && v > 4.6, v > 0.6, this.me?.boost ?? 0, hill, pack);
    if (this.wind <= 0) this.spent = true;
    else if (this.wind > WIND.again) this.spent = false;
    if (M.grounded && v > (M.stance === 2 ? 0.3 : 0.8)) {
      this.stepAcc += v * dt;
      if (this.stepAcc > (sprint ? 2.05 : M.stance === 2 ? 0.7 : M.stance ? 1.1 : v > 2.9 ? 1.6 : 0.9)) {
        this.stepAcc = 0;
        const on = this.ground(M.x, M.y, M.z);
        this.audio.step(on, this.gait(v, M.stance), 0, null);
        if (on === 'grass' && M.stance < 2 && Math.random() < 0.6 * this.world.maskAt(M.x, M.z, 1) - 0.12) this.audio.handle('bush', 0, null);
        if (this.o.quality.tier !== 'low' && (this.view.U.uWet.value as number) > 0.45 && !this.roofed && v > 3.2) {
          for (let q = 0; q < 2; q++) this.fx.emit({ x: M.x + (Math.random() - 0.5) * 0.28, y: M.y + 0.05, z: M.z + (Math.random() - 0.5) * 0.28, vx: (Math.random() - 0.5) * 1.4, vy: 0.9 + Math.random() * 0.9, vz: (Math.random() - 0.5) * 1.4, max: 0.28, s0: 0.08, s1: 0.28, r: 0.84, g: 0.9, b: 0.95, a: 0.34, grav: 5.5, drag: 0.8 });
        }
      }
    }
  }
  /** The player's own breath: heard sooner and harder the emptier the lungs are. */
  private jarT = 0;
  private lungs() {
    if (this.wind > 0.5 || this.time < this.pantAt || this.mode !== MODE.ground) return;
    const k = clamp((0.5 - this.wind) * 2, 0, 1);
    this.pantAt = this.time + lerp(1.5, 0.92, k);
    this.audio.pant(k, 0, null);
  }
  /** A body on the ground is two metres long: head and boots push it back from walls. */
  private belly(dt: number) {
    const M = this.M;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const L = [0.82, 0.86];
    const gap = [1, -1].map((s, i) => {
      const h = this.world.raycast(M.x, M.y + 0.28, M.z, fx * s, 0, fz * s, L[i], undefined, true);
      return h ? L[i] - h.t : 0;
    });
    const d = gap[1] - gap[0];
    if (Math.abs(d) < 0.01) return;
    const s = clamp(d, -1.6 * dt, 1.6 * dt);
    if (roomFor(this.world, M.x + fx * s, M.y, M.z + fz * s, HEIGHTS[2], RADIUS - 0.06)) {
      M.x += fx * s;
      M.z += fz * s;
    }
  }
  private ride(dt: number, ix: number, iy: number) {
    const M = this.M;
    const me = this.me!;
    const v = this.drive;
    if (v) {
      const row = this.cars.cars[v.id];
      v.hp = (row.hp / 100) * VEHICLES[v.type].hp;
      v.flat = row.flat;
      const hit = stepVehicle(this.world, v, { gas: iy, steer: ix, brake: !!this.keys.Space }, this.cars.cars as unknown as Vehicle[], Math.min(dt, 0.1));
      if (hit > 3.5) {
        this.audio.crash(clamp(hit / 18, 0.15, 1));
        this.fx.shake = Math.max(this.fx.shake, clamp(hit / 20, 0.1, 0.9));
        const f = Math.sign(v.v || 1);
        const p = vehicleToWorld(v, 0, 0.7, -VEHICLES[v.type].L * f, { x: 0, y: 0, z: 0 });
        if (hit > 6) this.fx.impact(p.x, p.y, p.z, Math.sin(v.yaw) * f, 0.6, Math.cos(v.yaw) * f, 'metal', false);
      }
      vehicleToWorld(v, ...(VEHICLES[v.type].seats[0].slice(0, 3) as [number, number, number]), M);
      M.vx = v.vx;
      M.vz = v.vz;
    } else {
      this.cars.seat(me.veh, me.seat, M);
      const c = this.cars.cars[me.veh];
      M.vx = -Math.sin(c.yaw) * c.v;
      M.vz = -Math.cos(c.yaw) * c.v;
    }
    M.vy = 0;
    M.grounded = true;
    M.swim = false;
    M.stance = 1;
  }
  private harbour: Harbour | null = null;
  private wakes!: Wakes;
  private carFx(dt: number) {
    const cam = this.cam.position;
    this.wakes.update(this.cars.cars.filter((c) => VEHICLES[c.type].boat && c.y > -5), cam.x, cam.z, this.time);
    for (const c of this.cars.cars) {
      if (!c.g?.visible) continue;
      const d = Math.hypot(c.x - cam.x, c.z - cam.z);
      if (c.dead && c.y > -0.4 && this.time - c.deadAt < 75 && d < 420 && (c.smoke += dt * (d < 120 ? 7 : 3)) > 1) {
        c.smoke = 0;
        const l = 0.03 + Math.random() * 0.05;
        this.fx.emit({ x: c.x + (Math.random() - 0.5) * 1.2, y: c.y + 1.1, z: c.z + (Math.random() - 0.5) * 1.2, vx: 0.9, vy: 2.6 + Math.random(), vz: 0.5, max: 6, s0: 0.9, s1: 6.5, r: l * 2, g: l * 2, b: l * 2, a: 0.8, drag: 0.15, spin: 0.3 });
        if (this.time - c.deadAt < 32 && d < 160) for (let i = 0; i < 2; i++) this.fx.emit({ x: c.x + (Math.random() - 0.5) * 1.5, y: c.y + 0.7 + Math.random() * 0.5, z: c.z + (Math.random() - 0.5) * 2.4, vx: 0.2, vy: 1.6 + Math.random(), vz: 0.1, max: 0.55 + Math.random() * 0.35, s0: 0.7, s1: 1.7, r: 1.15, a: 0.85, add: 0.7, kind: FX.fire, drag: 0.6, spin: Math.random() - 0.5 });
      } else if (!c.dead && c.hp < 32 && d < 160 && (c.smoke += dt * (c.hp < 16 ? 9 : 4)) > 1) {
        c.smoke = 0;
        const p = vehicleToWorld(c, 0, 1.12, -1.8, { x: 0, y: 0, z: 0 });
        const l = c.hp < 16 ? 0.04 : 0.5;
        this.fx.emit({ ...p, vx: 0.3, vy: 1.6, vz: 0.2, max: 2.2, s0: 0.3, s1: 2, r: l * 1.6, g: l * 1.6, b: l * 1.6, a: 0.65, drag: 0.4 });
        if (c.hp < 16) this.fx.emit({ ...p, vx: 0, vy: 1.4, vz: 0, max: 0.4, s0: 0.35, s1: 0.8, r: 1.1, a: 0.8, add: 0.7, kind: FX.fire });
      }
      const sp = Math.abs(c.v);
      // riding on the rim
      if (c.flat && !c.dead && sp > 4 && d < 90 && (c.dust += dt * sp * 0.8) > 1) {
        const w = wheelSpots(VEHICLES[c.type]);
        const i = w.findIndex((_, q) => (c.flat >> q) & 1);
        const p = vehicleToWorld(c, w[i][0], 0.04, w[i][1], { x: 0, y: 0, z: 0 });
        for (let k = 0; k < 2; k++) this.fx.emit({ ...p, vx: Math.sin(c.yaw) * sp * 0.4 + (Math.random() - 0.5) * 2, vy: 0.6 + Math.random() * 1.6, vz: Math.cos(c.yaw) * sp * 0.4 + (Math.random() - 0.5) * 2, max: 0.16 + Math.random() * 0.2, s0: 0.045, s1: 0.01, r: 8, g: 4.5, b: 1.5, a: 1, grav: 9, kind: FX.spark });
      }
      if (VEHICLES[c.type].boat) {
        // the foam on the water is wake.ts; here is what flies: drops off the blades and the bow, exhaust from the stack
        const load = c.id === this.me?.veh && this.drive ? Math.abs(this.drive.v) / 14 : clamp(sp / 11, 0, 1);
        if (!c.dead && d < 170 && sp > 0.8 && (c.dust += dt * (d < 60 ? 26 : 9) * (0.25 + sp * 0.1)) > 1) {
          c.dust = 0;
          const far = d > 60;
          const [bx, bz] = [Math.sin(c.yaw), Math.cos(c.yaw)];
          const p = vehicleToWorld(c, -Math.sin(c.visSteer * 0.5) * 3.4, 0, 3.72 + Math.cos(c.visSteer * 0.5) * 3.3, { x: 0, y: 0, z: 0 });
          const day = 0.35 + 0.65 * clamp((this.view.U.uSunDir.value as THREE.Vector3).y * 1.6, 0, 1);
          for (let i = 0; i < (far ? 1 : 3); i++) {
            const a = (Math.random() - 0.5) * 1.1;
            const up = (1.2 + Math.random() * 2.2) * (0.35 + load * 0.9);
            const go = (1.2 + Math.random() * 3) * (0.3 + load);
            this.fx.emit({ x: p.x, y: 0.05, z: p.z, vx: (bx * Math.cos(a) + bz * Math.sin(a)) * go, vy: up, vz: (bz * Math.cos(a) - bx * Math.sin(a)) * go, max: 0.45 + Math.random() * 0.4, s0: 0.035 + Math.random() * (far ? 0.12 : 0.05), s1: 0.02, r: 0.9 * day, g: 0.96 * day, b: day, a: 0.75, grav: 9.8, kind: FX.chip, spin: 4 });
          }
          // a low fan of white water behind the blades
          if (sp > 3 && Math.random() < 0.5) this.fx.emit({ x: p.x, y: 0.16 + load * 0.16, z: p.z, vx: bx * 1.4, vy: 0.9 * load, vz: bz * 1.4, max: 0.34 + Math.random() * 0.14, s0: 0.35, s1: 0.7 + load * 0.7, r: 0.86 * day, g: 0.92 * day, b: 0.95 * day, a: 0.5, kind: FX.spray, rot: (Math.random() - 0.5) * 0.5, grav: 3 });
          if (sp > 4) {
            const s = Math.random() < 0.5 ? -1 : 1;
            const q = vehicleToWorld(c, s * 0.5, 0, -2.6 + Math.random() * 1.2, { x: 0, y: 0, z: 0 });
            for (let i = 0; i < (far ? 1 : 2); i++) this.fx.emit({ x: q.x, y: 0.1, z: q.z, vx: Math.cos(c.yaw) * s * (1 + Math.random() * 1.8) - bx * sp * 0.4, vy: 0.7 + Math.random() * sp * 0.12, vz: -Math.sin(c.yaw) * s * (1 + Math.random() * 1.8) - bz * sp * 0.4, max: 0.4 + Math.random() * 0.25, s0: 0.03 + Math.random() * 0.05, s1: 0.02, r: 0.9 * day, g: 0.96 * day, b: day, a: 0.7, grav: 9.8, kind: FX.chip, spin: 4 });
            if (Math.random() < 0.35) this.fx.emit({ x: q.x, y: 0.12, z: q.z, vx: Math.cos(c.yaw) * s * 0.8, vy: 0.5, vz: -Math.sin(c.yaw) * s * 0.8, max: 0.3, s0: 0.22, s1: 0.55, r: 0.86 * day, g: 0.92 * day, b: 0.95 * day, a: 0.42, kind: FX.spray, rot: s * -0.5, grav: 3 });
          }
        }
        if (!c.dead && d < 60 && (c.driver >= 0 || c.idle || sp > 0.6) && (c.smoke += dt * (3 + load * 5)) > 1) {
          c.smoke = 0;
          const e = vehicleToWorld(c, 0.25, 1.56, 3.85, { x: 0, y: 0, z: 0 });
          this.fx.emit({ ...e, vx: Math.sin(c.yaw) * (0.6 + sp * 0.2), vy: 0.9 + load, vz: Math.cos(c.yaw) * (0.6 + sp * 0.2), max: 0.7 + Math.random() * 0.5, s0: 0.07, s1: 0.5 + load * 0.3, r: 0.12, g: 0.12, b: 0.13, a: 0.1 + load * 0.14, drag: 1.2, spin: 0.6 });
        }
        continue;
      }
      if (sp > 5 && d < 130 && c.y > -0.3 && (c.dust += dt * sp * (d < 40 ? 1.1 : 0.5)) > 1) {
        c.dust = 0;
        const wet = c.y < 0.3 || (this.view.U.uWet.value as number) > 0.35;
        const road = this.world.maskAt(c.x, c.z, 0) > 0.5 && this.world.maskAt(c.x, c.z, 0) < 0.8;
        if (!road || wet || Math.abs(c.slip) > 2.4) for (const s of [-1, 1]) {
          const p = vehicleToWorld(c, s * 0.8, 0.12, 1.5, { x: 0, y: 0, z: 0 });
          const k = wet ? [0.75, 0.82, 0.86] : road ? [0.6, 0.6, 0.6] : [0.42, 0.33, 0.23];
          this.fx.emit({ ...p, vx: (Math.random() - 0.5) * 1.5, vy: 0.7 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 1.5, max: 1.3 + Math.random(), s0: 0.45, s1: 2.2 + sp * 0.06, r: k[0], g: k[1], b: k[2], a: 0.34, drag: 1.2, spin: 0.5, gy: c.y - 0.1 });
        }
      }
    }
  }
  /** What a boot lands on. */
  private ground(x: number, y: number, z: number): Ground {
    const h = this.world.heightAt(x, z);
    if (y > h + 0.12) {
      const q = this.world.raycast(x, y + 0.3, z, 0, -1, 0, 0.8);
      const k = q ? this.surface(q.kind, q.mat, q.y) : 'stone';
      return k === 'wood' ? 'wood' : k === 'metal' ? 'metal' : 'stone';
    }
    if (h < -0.05) return 'water';
    if (this.world.maskAt(x, z, 0) > 0.5) return 'stone';
    if (h < 1.7) return 'sand';
    // worn ground between houses and tilled fields
    return this.world.maskAt(x, z, 2) > 0.45 || this.world.maskAt(x, z, 3) > 0.5 ? 'dirt' : 'grass';
  }
  private gait(v: number, stance: number): Gait {
    return stance === 2 ? 'crawl' : stance === 1 ? 'crouch' : v > 5.4 ? 'sprint' : v > 2.9 ? 'run' : 'walk';
  }
  private floor(x: number, y: number, z: number): 'sand' | 'concrete' | 'asphalt' {
    return y > this.world.heightAt(x, z) + 0.1 ? 'concrete' : this.world.maskAt(x, z, 0) > 0.5 ? 'asphalt' : 'sand';
  }
  private isSprinting() {
    const [, iy] = this.wish();
    return !this.inCar() && !this.spent && !((this.me?.lg ?? 0) > 0) && this.time >= this.shiftT && (this.keys.ShiftLeft || this.keys.ShiftRight || this.sprintLock || prefs.get().autoSprint || (this.o.touch && this.touchMove.y > 0.92)) && iy > 0.3 && !this.adsHeld && this.M.stance === 0 && !this.trigger && !(this.me && this.me.use > 0);
  }

  /** guns switched to one shot per press */
  private single = new Set<GunId>();
  fireMode() {
    const g = this.gun();
    if (!g?.spec.auto) return;
    if (!this.single.delete(g.spec.id)) this.single.add(g.spec.id);
    this.audio.handle('gear', 0, null);
  }
  private punchAt = 0;
  /** coming out of a run the gun has to be brought up first */
  private readyT = 0;
  private ran = false;
  private rally = 0;
  private lastFire = -9;
  private heat = 0;
  private poke = 0;
  /** The tool in the fourth slot. */
  private tool(): MeleeId | null {
    const i = this.me && this.me.ml >= 0 ? ALL_ITEMS[this.me.ml] : null;
    return isMelee(i) ? i : null;
  }
  private shooting() {
    const run = this.isSprinting() && this.M.grounded && Math.hypot(this.M.vx, this.M.vz) > 4;
    const g = this.gun();
    if (this.ran && !run && g) this.readyT = this.time + RAISE[g.spec.id][1];
    this.ran = run;
    if (this.arm) return;
    if (!g && this.trigger && this.semi && this.mode === MODE.ground && !this.uiOpen && !this.me?.kn && !this.vault && !this.inCar() && !this.M.swim) {
      this.semi = false;
      if (this.time > this.punchAt) {
        const B = blow(this.tool());
        this.punchAt = this.time + B.rate + 0.03;
        this.act({ t: 'punch' });
        this.selfOp.play('punch', B.rate);
        this.vm.swing(B.rate);
        this.audio.handle('cloth', 0, null);
      }
      return;
    }
    if (!this.trigger || !g || this.mode !== MODE.ground || this.uiOpen || this.me?.kn || this.vault) return;
    if (this.busyHands()) {
      if (this.semi && this.me!.seat === 0) this.honk();
      else if (this.semi) this.o.cb.toast('ยิงได้จากกระบะหลัง กด Z เพื่อสลับที่นั่ง');
      this.semi = false;
      return;
    }
    if ((!g.spec.auto || this.single.has(g.spec.id)) && !this.semi) return;
    if (this.time < this.nextShot || this.time < this.shiftT || this.time < this.readyT || ((this.me?.rl ?? 0) > 0 && !(g.spec.id === 'sg12' && g.mag > 0)) || this.M.swim) return;
    if ((this.me?.use ?? 0) > 0) this.act({ t: 'cancel' });
    if (g.mag <= 0) {
      this.semi = false;
      this.trigger = false;
      this.audio.dry();
      this.act({ t: 'reload' });
      return;
    }
    this.semi = false;
    const s = g.spec;
    this.nextShot = Math.max(this.nextShot + s.delay / 1000, this.time - 0.02 + s.delay / 1000);
    const st = this.M.stance;
    const mv = Math.hypot(this.M.vx, this.M.vz);
    const post = st === 2 ? 0.55 : st === 1 ? 0.78 : 1;
    const aimed = this.adsHeld && this.ads > 0.6;
    const sp = this.spread(s, aimed, mv, post) * (aimed ? 1 : hipOf(g.att));
    const quiet = (g.att & ATT.supp) !== 0;
    // aim point comes from the camera, the bullet leaves from the shoulder
    const cp = this.cam.position;
    const fwd = tmp.set(0, 0, -1).applyQuaternion(this.cam.quaternion);
    const eye = tmp2.set(this.M.x + Math.cos(this.yaw) * this.lean * LEAN, this.M.y + EYES[st] - Math.abs(this.lean) * 0.07, this.M.z - Math.sin(this.yaw) * this.lean * LEAN);
    const o: [number, number, number] = [eye.x, eye.y, eye.z];
    const aim = tmp3.copy(cp).addScaledVector(fwd, 600);
    if (!this.first()) {
      const skip = Math.max(0, cp.distanceTo(eye) * 0.9);
      const h = this.trace(cp.x + fwd.x * skip, cp.y + fwd.y * skip, cp.z + fwd.z * skip, fwd.x, fwd.y, fwd.z, 600, this.me?.veh ?? -1);
      let t = h ? h.t + skip : 600;
      for (const r of this.remotes.values()) {
        if (!r.cur || r.cur.mode === MODE.dead) continue;
        const rx = r.cur.x - cp.x;
        const ry = r.cur.y + 1 - cp.y;
        const rz = r.cur.z - cp.z;
        const k = rx * fwd.x + ry * fwd.y + rz * fwd.z;
        if (k > skip && k < t && Math.hypot(rx - fwd.x * k, ry - fwd.y * k, rz - fwd.z * k) < 0.75) t = k;
      }
      aim.copy(cp).addScaledVector(fwd, Math.max(t, skip + 1.5));
    }
    const dir = aim.sub(eye).normalize();
    const right = new V3().crossVectors(dir, new V3(0, 1, 0)).normalize();
    const up = new V3().crossVectors(right, dir);
    const dirs: number[] = [];
    for (let i = 0; i < s.pellets; i++) {
      const a = Math.random() * 6.283;
      const r = Math.sqrt(Math.random()) * sp;
      const v = new V3().copy(dir).addScaledVector(right, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).normalize();
      dirs.push(v.x, v.y, v.z);
    }
    this.pending.push(this.time);
    this.o.link.act({ t: 'fire', o, d: dirs, at: Math.round(this.past * 1000) / 1000 });
    const mz = new V3();
    if (this.first()) this.vm.muzzleWorld(mz);
    else mz.copy(this.selfOp.muzzle);
    if (mz.distanceToSquared(eye) > 9 || !mz.lengthSq()) mz.copy(eye);
    this.selfOp.kick();
    this.vm.shoot(s.kickV);
    if (!this.scoped()) this.fx.blast(mz, dir.x, dir.y, dir.z, quiet ? HUSH : BLAST[s.id], true, 1, this.first() ? (aimed ? 0.5 : 0.75) : 1);
    if (s.id !== 'sg12' && s.id !== 'sn8') this.shuck(s.id, mz, dir, true);
    else {
      const smz = mz.clone();
      const sdir = dir.clone();
      this.later(s.id === 'sn8' ? 0.42 : 0.28, () => this.shuck(s.id, smz, sdir, true));
    }
    for (let i = 0; i < dirs.length; i += 3) {
      const a = this.arc(o, dirs[i], dirs[i + 1], dirs[i + 2], s.vel, this.me?.veh ?? -1);
      if (i < 12) this.fx.tracer(mz, eye, dirs[i], dirs[i + 1], dirs[i + 2], s.vel, a.T, quiet ? 0.45 : s.pellets > 1 ? 0.6 : 1);
      this.lands(s.id, a, dirs[i], dirs[i + 1], dirs[i + 2], true);
    }
    this.audio.ownShot(s.id, quiet, this.roofed > 0, g.mag <= 1);
    // the first shots climb, then the gun settles into a drift of its own that a steady hand can learn
    this.rally = this.time - this.lastFire < 0.3 ? this.rally + 1 : 0;
    this.lastFire = this.time;
    const hurt = (this.me?.ar ?? 0) > 0 && !((this.me?.cm ?? 0) > 0) ? 1.22 : 1;
    this.heat = Math.min(1, this.heat + (s.auto ? (HEFT[s.id] ? 0.012 : 0.024) : 0.02));
    const kick = hurt * (this.rally < 2 ? 0.9 : this.rally < 9 ? 1.08 : 0.86) * kickOf(g.att) * ((this.me?.cm ?? 0) > 0 ? 0.78 : 1) * (this.M.stance === 0 ? (HEFT[s.id]?.[0] ?? 1) : 1);
    const kv = s.kickV * kick * post * (aimed ? 1 : 0.8) * (0.8 + Math.random() * 0.4) * (this.zoom() > 2 && aimed ? 0.62 : 1);
    this.pitch = clamp(this.pitch + kv, -1.45, 1.45);
    this.recoilP += kv;
    this.yaw += ((Math.random() - 0.5) * 1.3 + (this.rally > 2 ? 0.42 * Math.sin(this.rally * 0.42 + s.delay) : 0)) * s.kickH * kick * 2 * post * (this.zoom() > 2 && aimed ? 0.6 : 1);
    this.bloom = Math.min(1, this.bloom + 0.16);
    this.fx.shake = Math.max(this.fx.shake, s.kickV * 2.2);
    if (g.mag <= 1) this.later(0.25, () => this.act({ t: 'reload' }));
  }
  private spread(s: (typeof GUNS)[GunId], aimed: boolean, mv: number, post: number) {
    const air = this.M.grounded ? 1 : 2.4;
    // rounds going past, a hot barrel
    const k = 1 + this.supp * 0.5 + Math.max(0, this.heat - 0.55) * 1.6;
    return (aimed ? s.ads * post * air * (1 + mv * 0.35) + this.bloom * 0.0016 : s.hip * post * air * (0.62 + Math.min(1, mv / 5) * 0.75) + this.bloom * 0.018) * k;
  }

  private send(dt: number) {
    this.sendT -= dt;
    if (this.sendT > 0) return;
    this.sendT = 1 / 22;
    const M = this.M;
    if (this.mode === MODE.dead || this.offline) return;
    const f = (this.wind < 0.4 ? 16384 : 0) | M.stance | (this.adsHeld ? 4 : 0) | (M.swim ? 32 : 0) | (this.mode << 6) | (M.grounded ? 512 : 0) | (this.lean < -0.4 ? 1024 : this.lean > 0.4 ? 2048 : 0) | (this.vault ? 4096 : 0) | (this.arm ? 8192 : 0);
    const r = (v: number) => Math.round(v * 1000) / 1000;
    const a = [r(M.x), r(M.y), r(M.z), r(this.yaw), r(this.pitch), f, r(performance.now() / 1000)];
    const v = this.drive;
    if (v) a.push(r(v.x), r(v.y), r(v.z), r(v.yaw), r(v.pitch), r(v.roll), r(v.v), r(v.steer), r(v.slip));
    this.o.link.input(a);
  }

  private rainAmount() {
    return Math.max(this.view.weather.id === 'rain' ? 1 : 0, this.storm.under, this.storm.front * 0.85, Math.max(0, this.storm.approach - 0.5) * 0.9);
  }
  /** The grocery truck whose loudspeaker carries this far. */
  private yard: { x: number; y: number; z: number } | null = null;
  private yardAt = 0;
  /** The closest home within earshot: somebody there keeps a cock. */
  private nearYard() {
    if (this.time < this.yardAt) return this.yard;
    this.yardAt = this.time + 4;
    this.yard = null;
    let bd = 135;
    const c = this.cam.position;
    for (const b of this.world.buildings) if (b.type === 'house' || b.type === 'house2' || b.type === 'stilt') {
      const d = Math.hypot(b.x - c.x, b.z - c.z);
      if (d < bd) {
        bd = d;
        this.yard = { x: b.x, y: b.y + 1, z: b.z + b.hd + 3 };
      }
    }
    return this.yard;
  }
  private nearVan(): { x: number; z: number; d: number } | null {
    let best: { x: number; z: number; d: number } | null = null;
    for (const v of this.vans) {
      const d = Math.hypot(v.x - this.cam.position.x, v.z - this.cam.position.z);
      if (d < (best?.d ?? 210) && !this.cars.cars[v.id]?.dead) best = { x: v.x, z: v.z, d };
    }
    return best;
  }

  // ------------------------------------------------------------------ other players
  private updateRemotes(dt: number) {
    const t = this.past;
    const cam = this.cam.position;
    let made = 0;
    for (const m of this.remotes.values()) {
      const r = m.track.at(t, dt, m.cur);
      if (!r) continue;
      const zed = this.zom ? (this.roster.get(m.idx)?.zed ?? -1) : -1;
      if (zed >= 0 && KINDS[zed].id === 'nest') {
        m.cur = r;
        m.vis = r.mode === MODE.ground;
        this.town?.nest(m.idx, r.x, r.y, r.z, m.vis && this.time - m.seen < 2, dt);
        continue;
      }
      if (r.veh >= 0) this.cars.seat(r.veh, r.seat, r);
      const prev = m.cur;
      if (prev && dt > 0) {
        const vx = (r.x - prev.x) / dt;
        const vz = (r.z - prev.z) / dt;
        const f = Math.min(1, dt * 10);
        m.vx += (clamp(vx, -30, 30) - m.vx) * f;
        m.vz += (clamp(vz, -30, 30) - m.vz) * f;
      }
      m.cur = r;
      const d = Math.hypot(r.x - cam.x, r.y - cam.y, r.z - cam.z);
      const gone = this.time - m.seen > (r.mode === MODE.dead ? 25 : 1.2);
      const vis = d < 620 && !gone && r.mode >= MODE.wait && !(r.veh >= 0 && hiddenSeat(this.cars.cars[r.veh]?.type ?? 0, r.seat));
      if (vis && !m.op && made < 1) {
        made++;
        const who = this.roster.get(m.idx);
        m.op = new Operator(this.kit, who?.look ?? 0, zed);
        if (this.field) m.op.join(((who?.team ?? 0) & 1) as 0 | 1);
        this.scene.add(m.op.root);
      }
      if (!m.op) continue;
      if (gone && this.time - m.seen > 40) {
        m.op.dispose();
        m.op = null;
        this.remotes.delete(m.idx);
        continue;
      }
      const seen = m.seenNow;
      m.vis = vis;
      if (!vis) {
        m.op.root.visible = false;
        continue;
      }
      // skeletons far away are posed less often, but everybody keeps gliding every frame
      const dz = d / Math.max(1, this.ads > 0.3 ? this.zoom() : 1);
      const lod = dz > this.lodNear * 3 ? 2 : dz > this.lodNear ? 1 : 0;
      // a small dead band, so nobody flickers between two meshes at the border
      if (lod !== m.lod && (lod > m.lod ? dz > this.lodNear * (lod === 2 ? 3.2 : 1.07) : true)) m.op.setLod((m.lod = lod));
      const stride = dz > 200 || !seen ? 4 : dz > 95 ? 3 : dz > 42 ? 2 : 1;
      // behind the camera and too far to be heard: nobody can tell whether they move their legs
      if (((this.seqF + m.idx) % stride || (!seen && d > 64 && r.mode !== MODE.dead)) && !m.op.first) {
        m.op.root.position.set(r.x, r.y, r.z);
        if (r.veh < 0) m.op.root.rotation.y = r.yaw;
        continue;
      }
      m.climb = r.climb ? (m.climb < 0 ? 0 : Math.min(1, m.climb + (dt * stride) / 0.72)) : -1;
      m.op.update(r.veh >= 0 ? this.opState(r, 0, 0) : this.opState(r, m.vx, m.vz, m.climb), dt * stride, d < 170, d < 70);
      // past the last blades drawn, somebody lying down would show on a bare field: let the ground stand in for the grass
      if (r.stance === 2 && r.veh < 0 && !this.field) {
        const far = clamp((d - this.view.Q.grassRadius) / 40, 0, 1);
        if (far) m.op.root.position.y -= 0.17 * far * Math.min(1, this.world.brush(r.x, r.z)) * (r.y < this.world.heightAt(r.x, r.z) + 0.35 ? 1 : 0);
      }
      // what can be heard of them: every footfall of the skeleton, landings, strokes, a magazine change
      if (d > 62 || r.mode !== MODE.ground || r.veh >= 0) {
        m.heard = null;
        continue;
      }
      if (zed >= 0) this.moan(m, zed, r, d);
      if (r.drip && this.time > m.dripAt) {
        m.dripAt = this.time + 0.35 + Math.random() * 0.6;
        this.fx.drip(r.x, this.world.groundAt(r.x, r.z, r.y + 0.3, 0.1), r.z);
      }
      const v = Math.hypot(m.vx, m.vz);
      const was = m.heard;
      const now = (m.heard = { step: m.op.steps, rl: r.reloading, use: r.using, air: !r.grounded, y: r.y });
      if (!was) continue;
      const wall = () => (m.wallT > this.time ? m.wall : ((m.wallT = this.time + 0.25), (m.wall = this.walled(r.x, r.y + 1.1, r.z))));
      if (now.step !== was.step && v > 0.4) {
        if (r.swim) this.audio.handle('swim', 0, r.x, r.y + 1.2, r.z);
        else {
          const on = this.ground(r.x, r.y, r.z);
          this.audio.step(on, this.gait(v, r.stance), wall(), r.x, r.y, r.z);
          if (on === 'grass' && v > 1.4 && Math.random() < 0.6 * this.world.maskAt(r.x, r.z, 1) - 0.12) this.audio.handle('bush', wall(), r.x, r.y + 0.8, r.z);
        }
      }
      if (r.puff && this.time > m.puffAt && d < 18) {
        m.puffAt = this.time + 0.95 + Math.random() * 0.25;
        this.audio.pant(0.8, wall(), r.x, r.y + 1.5, r.z);
      }
      if (now.rl && !was.rl) {
        const id = r.gun;
        this.audio.reload(id ?? 'ac5', id ? GUNS[id].reload / 1000 : 2.2, wall(), r.x, r.y + 1.2, r.z);
      }
      if (now.use && !was.use) this.audio.handle('cloth', wall(), r.x, r.y + 1.1, r.z);
      if (was.air && !now.air && !r.swim) this.audio.land(this.ground(r.x, r.y, r.z), 0.5, wall(), r.x, r.y, r.z);
    }
    this.seqF++;
  }
  private seqF = 0;
  private dripAt = 0;
  private walls(m: Remote, r: NetRow) {
    return m.wallT > this.time ? m.wall : ((m.wallT = this.time + 0.3), (m.wall = this.walled(r.x, r.y + 1.3, r.z)));
  }
  /** What the infected give away of themselves: far off a groan now and then, close by a snarl. */
  private moan(m: Remote, zed: number, r: NetRow, d: number) {
    if (this.time < m.puffAt) return;
    const K = KINDS[zed];
    const big = K.size > 1.2;
    m.puffAt = this.time + (big ? 3.4 : d < 9 ? 2.2 : 4.5) + Math.random() * 4;
    if (big) this.audio.cue('z.big', 0.85, 70, this.walls(m, r), r.x, r.y + 2, r.z, K.id === 'boss' ? 0.78 : 0.95, 'zb');
    else if (d < 10) this.audio.cue('z.near', 0.62, 30, this.walls(m, r), r.x, r.y + 1.5, r.z, 0.92 + (m.idx % 5) * 0.05, 'z');
    else this.audio.cue('z.idle', 0.5, 46, this.walls(m, r), r.x, r.y + 1.5, r.z, 0.9 + (m.idx % 5) * 0.06, 'zi');
  }
  private zedAt(idx: number) {
    const m = this.remotes.get(idx);
    return m?.cur ? { m, r: m.cur, kind: KINDS[this.roster.get(idx)?.zed ?? 0] ?? KINDS[0] } : null;
  }
  private lodNear = 42;
  private fr = new THREE.Frustum();
  private ball = new THREE.Sphere();
  private eyeM = new THREE.Matrix4();
  /** People behind the camera are neither drawn nor cast shadows, unless they are close enough for the shadow to show. */
  private cullRemotes() {
    const c = this.cam;
    const cx = c.position.x;
    const cy = c.position.y;
    const cz = c.position.z;
    const shR = this.o.quality.shadowFar * 1.1;
    const shSq = shR * shR;
    this.fr.setFromProjectionMatrix(this.eyeM.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    for (const m of this.remotes.values()) {
      const r = m.cur;
      if (!m.op || !r || !m.vis) continue;
      const dx = r.x - cx;
      const dy = r.y - cy;
      const dz = r.z - cz;
      const d2 = dx * dx + dy * dy + dz * dz;
      this.ball.center.set(r.x, r.y + 1, r.z);
      this.ball.radius = 2.2;
      m.seenNow = d2 < 676 || this.fr.intersectsSphere(this.ball);
      m.op.root.visible = m.seenNow;
      if (m.seenNow) m.op.setShadow(d2 < shSq, d2 < 400);
    }
  }
  private contact: ContactShadows;
  private up = { x: 0, y: 1, z: 0 };
  /** The dark patch under whatever touches the ground, so nobody floats in the shade or indoors. */
  private contacts() {
    const c = this.contact;
    const cam = this.cam.position;
    const at = (x: number, y: number, z: number, yaw: number, sx: number, sz: number, dark: number, box = 0) => {
      const up = this.up;
      if (Math.abs(this.world.heightAt(x, z) - y) < 0.3) this.world.normalAt(x, z, up);
      else up.x = up.z = 0;
      c.add(x, y, z, yaw, sx, sz, dark, box, up.x, up.z);
    };
    const body = (x: number, y: number, z: number, yaw: number, stance: number, mode: number, d: number) => {
      const near = clamp((64 - d) / 20, 0, 1);
      if (!near || y < -0.2) return;
      if (mode === MODE.dead || stance === 2) at(x, y, z, yaw, 0.5, 1.15, 0.72 * near);
      else {
        at(x, y, z, yaw, stance === 1 ? 0.62 : 0.52, stance === 1 ? 0.7 : 0.56, 0.6 * near);
        at(x, y + 0.004, z, yaw, 0.27, 0.25, 0.5 * near); // tighter and darker between the boots
      }
    };
    c.begin();
    const M = this.M;
    if (this.selfOp.root.visible && !this.inCar() && (M.grounded || this.mode === MODE.dead) && (this.mode === MODE.ground || this.mode === MODE.dead)) body(M.x, M.y + this.stepY, M.z, this.yaw, M.stance, this.mode, 0);
    for (const m of this.remotes.values()) {
      const r = m.cur;
      if (!r || !m.op?.root.visible || r.veh >= 0 || !(r.grounded || r.mode === MODE.dead) || (r.mode !== MODE.ground && r.mode !== MODE.dead)) continue;
      body(r.x, r.y, r.z, r.yaw, r.stance, r.mode, Math.hypot(r.x - cam.x, r.z - cam.z));
    }
    for (const v of this.cars.cars) {
      const s = VEHICLES[v.type];
      const d = Math.hypot(v.x - cam.x, v.z - cam.z);
      if (s.boat || d > 90) continue;
      at(v.x, v.y, v.z, v.yaw, s.W * 1.22, s.L * 1.1, (s.open ? 0.62 : 0.86) * clamp((90 - d) / 25, 0, 1), s.open ? 0.3 : 1);
    }
    this.lootView.lying(cam, this.o.quality.tier === 'low' ? 10 : 20, c);
    c.end();
  }
  private opState(r: NetRow, vx: number, vz: number, climb = -1): OperatorState {
    return { climb, cocked: r.cocked, tired: r.puff ? 1 : 0, limp: r.limp, x: r.x, y: r.y, z: r.z, yaw: r.yaw, pitch: r.pitch, vx, vz, stance: r.stance, mode: r.mode, ads: r.ads, reloading: r.reloading, using: r.using, swim: r.swim, grounded: r.grounded, gun: r.knock ? null : r.gun, mel: r.knock ? null : r.mel, att: r.att, vest: r.vest, helmet: r.helmet, bag: r.bag, lean: r.lean, plant: r.veh < 0, ride: this.rideOf(r.veh, r.seat), sit: this.sitOf(r.veh, r.seat), tiller: this.tillerOf(r.veh, r.seat) };
  }

  private updateSelf(dt: number) {
    const M = this.M;
    const g = this.gun();
    const cab = this.boxed();
    const show = !(this.first() && this.mode !== MODE.dead) && !cab;
    this.selfOp.root.visible = show;
    if (show) {
      this.selfOp.update({ tired: clamp((0.55 - this.wind) * 2.2, 0, 1), limp: (this.me?.lg ?? 0) > 0, climb: this.vault ? this.vault.t / this.vault.dur : -1, cocked: !!this.arm, x: M.x, y: M.y + this.stepY, z: M.z, yaw: this.yaw, pitch: this.pitch, vx: this.inCar() ? 0 : M.vx, vz: this.inCar() ? 0 : M.vz, stance: M.stance, mode: this.mode === MODE.wait ? MODE.ground : this.mode, ads: this.adsHeld || this.trigger, reloading: (this.me?.rl ?? 0) > 0, using: (this.me?.use ?? 0) > 0, swim: M.swim, grounded: M.grounded, gun: g && !this.me?.kn ? g.spec.id : null, mel: this.me?.cur === 3 && !this.me.kn ? this.tool() : null, att: g?.att ?? 0, vest: this.me?.vest ?? 0, helmet: this.me?.helmet ?? 0, bag: this.me?.bag ?? 0, lean: this.lean, plant: !this.inCar(), ride: this.inCar() ? this.rideOf(this.me!.veh, this.me!.seat) : null, sit: this.inCar() ? this.sitOf(this.me!.veh, this.me!.seat) : null, tiller: this.inCar() ? this.tillerOf(this.me!.veh, this.me!.seat) : null }, dt, true);
      // fade out by hiding when the camera is pushed into the head
      if (this.camDist < 0.75 && this.mode !== MODE.dead) this.selfOp.root.visible = false;
    }
    const fpv = this.first() && this.mode === MODE.ground && !this.scoped();
    this.vm.set(g ? g.spec.id : this.me?.cur === 3 ? this.tool() : null, g?.att ?? 0, (g?.scope ?? 0) > 2 ? g!.scope : 0);
    this.vm.holder.visible = fpv && (!!g || (this.me?.cur === 3 && !!this.tool())) && !this.me?.kn && !this.arm;
    const tube = g?.spec.id === 'sg12';
    const rl = this.me && this.me.rl > 0 ? (tube ? 0.5 : 1 - this.me.rl / this.reloadTotal) : 0;
    this.heat = Math.max(0, this.heat - dt * 0.13);
    // the barrel is not pushed through a wall: it comes up and back
    let want = 0;
    if (fpv && g && this.time > this.pokeT) {
      this.pokeT = this.time + 0.06;
      const c = this.cam;
      const f = tmp.set(0, 0, -1).applyQuaternion(c.quaternion);
      const L = REACH[g.spec.id];
      const h = this.world.raycast(c.position.x, c.position.y - 0.06, c.position.z, f.x, f.y, f.z, L);
      want = h ? clamp((L - h.t) / 0.45, 0, 1) : 0;
      this.pokeW = want;
    }
    this.poke += ((fpv ? this.pokeW : 0) - this.poke) * Math.min(1, dt * 11);
    this.vm.update(dt, { ads: this.adsHeld, sprint: this.isSprinting(), speed: M.grounded && !this.inCar() ? Math.hypot(M.vx, M.vz) : 0, reload: rl, shell: tube && rl > 0 ? clamp(1 - this.me!.rl / SHELL.each, 0, 1) : -1, poke: this.poke * (1 - this.ads * 0.6), quick: g ? 0.24 / this.aimSec() : 1, dx: this.vmDx, dy: this.vmDy, use: (this.me?.use ?? 0) > 0 || !!this.arm || !!this.vault, indoor: this.roofed > 0, strafe: M.vx * Math.cos(this.yaw) - M.vz * Math.sin(this.yaw), y: M.y, empty: !!g && g.mag <= 0 });
    if ((this.me?.bl ?? 0) > 0 && this.time > this.dripAt && this.mode === MODE.ground && M.grounded && !this.inCar()) {
      this.dripAt = this.time + 0.4 + Math.random() * 0.6;
      this.fx.drip(M.x, M.y, M.z);
    }
    if (g) this.fx.wisp(this.first() ? this.vm.muzzleWorld(tmp) : this.selfOp.muzzle, dt);
    // grass bends around the closest soldiers
    this.view.setPush(0, M.x, M.z, this.mode === MODE.ground && M.grounded ? (M.stance === 2 ? 1.2 : 0.75) : 0);
    let i = 1;
    for (const m of this.remotes.values()) {
      if (i > 3) break;
      if (m.cur && m.op?.root.visible && Math.hypot(m.cur.x - M.x, m.cur.z - M.z) < 30) this.view.setPush(i++, m.cur.x, m.cur.z, 0.75);
    }
    for (; i < 4; i++) this.view.setPush(i, 0, 0, 0);
  }

  private first() {
    if (this.busyHands() || this.victory) return false;
    return this.mode === MODE.ground && (this.fpp || (this.adsHeld && this.ads > 0.35));
  }

  // ------------------------------------------------------------------ camera
  private stepY = 0;
  private pokeT = 0;
  private pokeW = 0;
  private tilt = 0;
  private cozy = 0;
  /** Slope of a staircase behind the player (0 on level floors and in front of furniture). */
  private stairSlope(yaw: number): number {
    const M = this.M;
    if (!M.grounded || M.stance === 2 || this.mode !== MODE.ground || M.y - this.world.heightAt(M.x, M.z) < 0.15) return 0;
    const bx = Math.sin(yaw);
    const bz = Math.cos(yaw);
    const near = this.world.groundAt(M.x + bx * 0.75, M.z + bz * 0.75, M.y + 0.9, 0.1) - M.y;
    const far = this.world.groundAt(M.x + bx * 1.5, M.z + bz * 1.5, M.y + 1.5, 0.1) - M.y;
    if (Math.abs(far) < 0.35 || near * far <= 0 || Math.abs(far - near * 2) > 0.45) return 0;
    return clamp(far / 1.5, -0.9, 0.9);
  }
  /** How long this gun takes to come up to the eye. */
  private hid(): 0 | 1 | 2 {
    const M = this.M;
    if (this.field || this.mode !== MODE.ground || (this.me?.veh ?? -1) >= 0 || !M.stance || M.y > this.world.heightAt(M.x, M.z) + 0.35 || this.world.brush(M.x, M.z) < 0.5) return 0;
    return M.stance === 2 && Math.hypot(M.vx, M.vz) < 0.9 ? 2 : 1;
  }
  private aimSec() {
    const g = this.gun();
    return g ? aimTime(g.spec.id, g.scope, g.att) * ((this.me?.ar ?? 0) > 0 && !((this.me?.cm ?? 0) > 0) ? 1.25 : 1) : 0.2;
  }
  private camera(dt: number) {
    const c = this.cam;
    const M = this.M;
    this.stepY *= Math.exp(-dt * 17);
    if (Math.abs(this.stepY) < 0.002) this.stepY = 0;
    this.tilt += (this.stairSlope(this.yaw + this.freeYaw) * 0.3 * (1 - this.ads) - this.tilt) * Math.min(1, dt * 5);
    this.cozy += ((this.roofed && this.mode === MODE.ground ? 1 : 0) - this.cozy) * Math.min(1, dt * 4);
    const base = clamp(this.o.settings.fov - 14, 48, 80);
    if (this.mode === MODE.ground && this.adsHeld && !this.gun()) this.adsHeld = false;
    if (this.adsHeld && (this.me?.rl ?? 0) > 0 && this.zoom() < 2) this.ads += (0 - this.ads) * Math.min(1, dt * 12);
    else this.ads += ((this.adsHeld ? 1 : 0) - this.ads) * (1 - Math.exp((-dt * 3.4) / (this.adsHeld ? this.aimSec() : 0.2)));
    const z = lerp(1, this.zoom(), this.ads > 0.35 ? this.ads : 0);
    let fov = (2 * Math.atan(Math.tan((base * Math.PI) / 360) / z) * 180) / Math.PI;
    if (this.isSprinting() && this.mode === MODE.ground) fov += 3;
    if (this.inCar() && !this.adsHeld) fov += clamp(Math.hypot(M.vx, M.vz) - 8, 0, 22) * 0.55;
    this.overlayFov += (fov - this.overlayFov) * Math.min(1, dt * 16);
    if (Math.abs(c.fov - this.overlayFov) > 0.01) {
      c.fov = this.overlayFov;
      c.updateProjectionMatrix();
      this.view.csm.updateFrustums();
    }
    let yaw = this.yaw + this.freeYaw;
    let pitch = this.pitch;
    const sh = this.fx.shake * prefs.get().shake;
    if (sh > 0.002) {
      yaw += (Math.random() - 0.5) * sh * 0.03;
      pitch += (Math.random() - 0.5) * sh * 0.03;
    }
    if (this.ads > 0.6 && this.zoom() > 2) {
      // Shift holds the breath for about six seconds; run out and the barrel swims until you get it back
      const hold = !!(this.keys.ShiftLeft || this.keys.ShiftRight) && !this.winded;
      this.breath = clamp(this.breath + (hold ? -dt / 6 : dt / 3.5), 0, 1);
      if (this.breath <= 0) this.winded = true;
      else if (this.breath > 0.4) this.winded = false;
      this.calm += ((this.o.touch ? 0.45 : hold ? 0.12 : this.winded ? 1.9 : 1) - this.calm) * Math.min(1, dt * 5);
      const calm = this.calm;
      const k = (M.stance === 2 ? 0.35 : M.stance === 1 ? 0.65 : 1) * calm * (1 + Math.hypot(M.vx, M.vz) * 0.5) * 0.0021;
      yaw += Math.sin(this.time * 0.9) * k + Math.sin(this.time * 2.3) * k * 0.35;
      pitch += Math.cos(this.time * 1.15) * k + Math.sin(this.time * 2.9) * k * 0.3;
    }
    else if (this.breath < 1) {
      this.breath = Math.min(1, this.breath + dt / 3.5);
      if (this.breath > 0.4) this.winded = false;
    }
    // a runner who stops to shoot has to get the chest under control first
    if (this.ads > 0.3 && this.wind < 0.6 && this.mode === MODE.ground) {
      const k = (0.6 - this.wind) * (M.stance === 2 ? 0.4 : 1) * 0.0085 / Math.sqrt(this.zoom());
      yaw += Math.sin(this.time * 1.9) * k * 0.6;
      pitch += Math.sin(this.time * 5.6) * k;
    }
    // an arm that hurts and rounds going past: the sights wander
    // shivering out in the storm does the same
    this.cold = clamp(this.cold + (this.snap && this.mode === MODE.ground && this.snap.ph === 'play' && !this.zom && !this.field && stormOver(this.snap.z, M.x, M.z) ? dt / 13 : -dt / 9), 0, 1);
    const shake = ((this.me?.ar ?? 0) > 0 && !((this.me?.cm ?? 0) > 0) ? 0.55 : 0) + this.supp * 0.75 + this.cold * 0.4;
    if (shake > 0.03 && this.ads > 0.3 && this.mode === MODE.ground) {
      const k = (shake * (M.stance === 2 ? 0.55 : M.stance === 1 ? 0.8 : 1) * 0.0052) / Math.sqrt(this.zoom());
      yaw += (Math.sin(this.time * 7.3) * 0.5 + Math.sin(this.time * 3.1)) * k;
      pitch += (Math.sin(this.time * 8.9 + 1) * 0.5 + Math.sin(this.time * 2.7 + 2)) * k;
    }
    // every other step on a bad leg drops
    const lame = (this.me?.lg ?? 0) > 0 && M.grounded && !this.inCar() ? clamp(Math.hypot(M.vx, M.vz) / 3, 0, 1) : 0;
    this.limp += (lame - this.limp) * Math.min(1, dt * 6);
    this.limpP += dt * 5.6 * lame;
    const drop = this.limp * Math.max(0, Math.sin(this.limpP));
    this.side += (this.shoulder - this.side) * Math.min(1, dt * 9);
    this.lean += (this.leanWant() - this.lean) * Math.min(1, dt * 12);
    if (Math.abs(this.lean) < 0.004) this.lean = 0;
    this.eye += (EYES[M.stance] - this.eye) * Math.min(1, dt * (M.stance === 2 || this.time < this.shiftT + 0.3 ? 5.5 : 11));
    if (this.victory) this.celebrate(dt);
    else if (this.mode === MODE.dead) {
      let tx = M.x;
      let ty = M.y;
      let tz = M.z;
      if (this.spec !== -2) {
        let r = this.remotes.get(this.spec);
        if (!r?.cur || r.cur.mode === MODE.dead) {
          let bd = 1e9;
          const team = this.myTeam();
          for (const q of this.remotes.values()) if (q.cur && q.cur.mode !== MODE.dead && this.time - q.seen < 2) {
            const d = Math.hypot(q.cur.x - c.position.x, q.cur.z - c.position.z) - (this.roster.get(q.idx)?.team === team ? 1e6 : 0);
            if (d < bd) {
              bd = d;
              r = q;
              this.spec = q.idx;
            }
          }
        }
        if (r?.cur && this.time - this.deadT > 3) {
          tx = r.cur.x;
          ty = r.cur.y;
          tz = r.cur.z;
        }
      }
      if (!this.deadT) this.deadT = this.time;
      this.follow(tx, ty + 1.5, tz, this.specYaw, clamp(pitch, -1, 0.3), 4.2, 0, dt);
    } else if (this.busyHands()) {
      const v = this.drive ?? this.cars.cars[this.me!.veh];
      const sp = Math.abs(v.v);
      this.follow(v.x, v.y + 2.35, v.z, yaw, clamp(pitch, -1.1, 0.45), 6.2 + sp * 0.06, 0, dt);
    } else if (this.first()) {
      const L = this.lean * LEAN;
      const crawl = M.stance === 2 && !this.adsHeld ? Math.sin(this.crawlP * Math.PI * 2) * clamp(Math.hypot(M.vx, M.vz), 0, 1) : 0;
      c.position.set(M.x + Math.cos(this.yaw) * L, M.y + this.stepY - drop * 0.05 + this.eye - Math.abs(this.lean) * 0.07 + (M.stance === 0 && this.isSprinting() ? Math.sin(this.time * 14) * 0.02 : 0) + crawl * 0.018, M.z - Math.sin(this.yaw) * L);
      c.rotation.set(pitch, yaw, -this.lean * 0.2 + crawl * 0.02 + drop * 0.018, 'YXZ');
      this.camDist = 0;
    } else {
      this.follow(M.x, M.y + this.stepY + this.eye + (M.stance === 2 ? 0.42 : lerp(0.12, 0.03, this.cozy)), M.z, yaw, pitch, lerp(lerp(2.5, 2.05, this.cozy), 1.1, this.ads), this.side < 0 ? (this.lean > 0 ? lerp(0.52 * this.side, 0.62, this.lean) : 0.52 * this.side + this.lean * 0.4) : this.lean < 0 ? lerp(0.52 * this.side, -0.62, -this.lean) : 0.52 * this.side + this.lean * 0.4, dt);
    }
    c.updateMatrixWorld();
  }
  private limp = 0;
  private cold = 0;
  private limpP = 0;
  private breath = 1;
  private winded = false;
  private calm = 1;
  private deadT = 0;
  private fell: BrResult['by'] | null = null;
  /** Q/E peeking; blocked when a wall is right beside the head. */
  private leanWant(): number {
    if (this.mode !== MODE.ground || this.inCar() || this.M.stance === 2 || this.M.swim || this.uiOpen || this.isSprinting()) return 0;
    const w = (this.keys.KeyE ? 1 : 0) - (this.keys.KeyQ ? 1 : 0) + this.touchLean;
    if (!w) return 0;
    const M = this.M;
    const h = this.world.raycast(M.x, M.y + EYES[M.stance], M.z, Math.cos(this.yaw) * w, 0, -Math.sin(this.yaw) * w, LEAN + 0.2);
    return h ? w * clamp((h.t - 0.2) / LEAN, 0, 1) : w;
  }
  private touchLean = 0;
  toggleLean(d: -1 | 1) {
    this.touchLean = this.touchLean === d ? 0 : d;
  }
  private victory = 0;
  private flareT = 0;
  /** Slow orbit around the last survivor while signal flares go up behind. */
  private celebrate(dt: number) {
    const M = this.M;
    const t = this.time - this.victory;
    this.ads = 0;
    const a = this.yaw + Math.PI + 0.55 + t * 0.16;
    const d = lerp(5.2, 3.3, 1 - Math.exp(-t * 0.8));
    // stands right of centre: the numbers go on the other side
    const side = this.cam.aspect > 1.2 ? -0.75 : 0;
    this.follow(M.x, M.y + 1.35, M.z, a, -0.06, d, side, dt);
    this.flareT -= dt;
    if (this.flareT > 0) return;
    this.flareT = 0.05;
    const f = -Math.sin(a);
    const g = -Math.cos(a);
    for (const [i, c] of [[0, [6, 1.1, 0.7]], [1, [5, 3.4, 0.8]], [2, [6, 1.1, 0.7]]] as const) {
      const k = (t - 0.5 - i * 0.5) % 3.6;
      if (t < 0.5 + i * 0.5) continue;
      const px = M.x + f * 44 + -g * ((i - 1) * 13 + 9);
      const pz = M.z + g * 44 + f * ((i - 1) * 13 + 9);
      const h = 14 * (1 - Math.exp(-k * 1.3));
      const y = Math.max(this.world.heightAt(px, pz), 0) + h;
      this.fx.emit({ x: px, y, z: pz, max: 0.5, s0: 1.5, s1: 0.3, r: c[0], g: c[1], b: c[2], a: 1, add: 1, kind: 2 });
      this.fx.emit({ x: px, y, z: pz, vx: 0.6, vy: -0.8, vz: 0.3, max: 3.4, s0: 0.35, s1: 2.6, r: 0.75, g: 0.5, b: 0.42, a: 0.32, drag: 0.4 });
    }
  }
  private follow(x: number, y: number, z: number, yaw: number, pitch: number, dist: number, side: number, dt: number) {
    const c = this.cam;
    c.rotation.set(pitch, yaw, 0, 'YXZ');
    const w = this.world;
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    let s = side;
    if (side) {
      const q = Math.sign(side);
      const h = w.raycast(x, y, z, rx * q, 0, rz * q, Math.abs(side) + 0.3);
      if (h) s = q * Math.max(0, h.t - 0.3);
    }
    this.camSide += (s - this.camSide) * Math.min(1, dt * 14);
    const px = x + rx * this.camSide;
    const pz = z + rz * this.camSide;
    const b = tmp.set(0, 0, 1).applyQuaternion(c.quaternion);
    if (Math.abs(this.tilt) > 0.01) {
      b.y += this.tilt * Math.hypot(b.x, b.z);
      b.normalize();
    }
    const h = w.raycast(px, y, pz, b.x, b.y, b.z, dist + 0.3);
    let far = h ? h.t : dist + 0.3;
    // nor through a parked truck or the bow of a beached boat
    const own = this.inCar() ? this.me!.veh : -1;
    for (let i = 0; i < this.cars.cars.length; i++) {
      const v = this.cars.cars[i];
      if (i === own || Math.abs(v.x - px) > 10 || Math.abs(v.z - pz) > 10) continue;
      const t = rayVehicle(v, px, y, pz, b.x, b.y, b.z, far);
      if (t > 0.05 && t < far) far = t;
    }
    const want = far < dist + 0.3 ? Math.max(0.15, far - 0.3) : dist;
    this.camDist = want < this.camDist ? want : this.camDist + (want - this.camDist) * Math.min(1, dt * 7);
    c.position.set(px + b.x * this.camDist, y + b.y * this.camDist, pz + b.z * this.camDist);
    const g = w.heightAt(c.position.x, c.position.z) + 0.22;
    if (c.position.y < g) c.position.y = g;
    if (c.position.y < 0.35 && g < 0.3) c.position.y = 0.35;
  }

  // ------------------------------------------------------------------ throwables, smoke, fire
  private updateWorldFx(dt: number) {
    for (const n of this.nades) {
      stepNade(this.world, n.s, dt);
      n.m.position.set(n.s.x, n.s.y, n.s.z);
      n.m.rotation.x += dt * 9;
    }
    this.smokes = this.smokes.filter((q) => q.until > this.time);
    for (const q of this.smokes) {
      q.n += dt * (this.time < q.until - 20 ? 16 : 8);
      while (q.n > 1) {
        q.n--;
        this.fx.smokePuff(q.x, q.y, q.z);
      }
    }
    this.fires = this.fires.filter((q) => q.until > this.time);
    for (const q of this.fires) {
      const d = Math.hypot(q.x - this.cam.position.x, q.z - this.cam.position.z);
      const left = q.until - this.time;
      const k = Math.min(1, left / 2);
      q.s -= dt;
      if (q.s <= 0) {
        q.s = 0.42;
        if (d < 55) this.audio.handle('fire', 0, q.x, q.y + 0.4, q.z);
      }
      if (d > 320) continue;
      q.n += dt * k * (d < 45 ? 44 : d < 120 ? 20 : 9);
      const big = d < 45 ? 1 : d < 120 ? 1.5 : 2.2;
      while (q.n > 1) {
        q.n--;
        const a = Math.random() * 6.28;
        const r = Math.sqrt(Math.random()) * FIRE_R * 0.92 * (0.6 + 0.4 * k);
        const x = q.x + Math.cos(a) * r;
        const z = q.z + Math.sin(a) * r;
        const y = this.world.groundAt(x, z, q.y + 0.8);
        if (Math.abs(y - q.y) > 1.2) continue;
        const h = 1 - r / FIRE_R / 1.6;
        this.fx.emit({ x, y: y + 0.12, z, vx: 0.2, vy: 1.3 + Math.random() * 2.6 * h, vz: 0.1, max: 0.45 + Math.random() * 0.5, s0: (0.55 + 0.5 * h) * big, s1: (0.75 + 0.5 * h) * big, r: 1.35, g: 0.95, b: 0.8, a: 0.85, add: 0.72, kind: FX.fire });
      }
      q.m += dt * k * (d < 120 ? 7 : 3);
      while (q.m > 1) {
        q.m--;
        const a = Math.random() * 6.28;
        const l = 0.05 + Math.random() * 0.05;
        this.fx.emit({ x: q.x + Math.cos(a) * 1.6, y: q.y + 1.2, z: q.z + Math.sin(a) * 1.6, vx: 0.6, vy: 1.9 + Math.random(), vz: 0.3, max: 3.2, s0: 0.7, s1: 3.6, r: l, g: l, b: l, a: 0.5 * k, drag: 0.2, spin: 0.3 });
        // the ground glows under it
        this.fx.emit({ x: q.x, y: q.y + 0.5, z: q.z, max: 0.32, s0: 5.6, s1: 6.4, r: 2.2, g: 0.85, b: 0.22, a: 0.11 * k, add: 1, kind: 2 });
      }
    }
    // semi-automatic pickup: useful ammo, medicine, upgrades, one starter melee/pistol, or a rifle when unarmed
    if (!this.field && prefs.get().autoPick && this.mode === MODE.ground && (this.autoT -= dt) < 0) {
      this.autoT = 0.22;
      const n = this.nearby().find((x) => x.better && x.d < 2.15 && (!isGun(x.item) || (x.item === 'pt9' ? !this.me?.guns[2] : (!this.me?.guns[0] && !this.me?.guns[1]))));
      if (n) this.pick(n.id);
    }
  }

  // ------------------------------------------------------------------ hud
  private nearby(): NearItem[] {
    if (this.mode !== MODE.ground || this.inCar()) return [];
    const M = this.M;
    const out: Array<NearItem & { s: number }> = [];
    const me = this.me;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    for (const l of this.loot.values()) {
      const dx = l.x - M.x;
      const dz = l.z - M.z;
      const d = Math.hypot(dx, dz);
      if (d > 2.5 || Math.abs(l.y - M.y) > 1.7) continue;
      const facing = d > 0.3 ? (dx * fx + dz * fz) / d : 1;
      out.push({ id: l.id, item: l.item, name: itemName(l.item), n: l.n, d, better: me ? this.wants(l.item, me) : false, s: d - facing * 0.9 });
    }
    return out.sort((a, b) => a.s - b.s).slice(0, 12);
  }
  private wants(i: ItemId, me: MeState) {
    if (isGun(i)) return i === 'pt9' ? !me.guns[2] : (!me.guns[0] || !me.guns[1]);
    if (isMelee(i)) return me.ml < 0;
    const m = /^(vest|helmet|bag)(\d)$/.exec(i);
    if (m) return me[m[1] as 'vest'] < Number(m[2]);
    if (me.load + ITEMS[i].w > BAG_CAP[me.bag]) return false;
    const have = me.inv.find(([k]) => ALL_ITEMS[k] === i)?.[1] ?? 0;
    if (/^a(\d|sn)/.test(i)) return me.guns.some((g) => g && GUNS[ALL_ITEMS[g[0]] as GunId].ammo === i) && have < 180;
    if (i.startsWith('scope')) return me.guns.some((g) => g && g[2] < Number(i.slice(5)) && GUNS[ALL_ITEMS[g[0]] as GunId].scopeMax >= Number(i.slice(5)));
    if (isAtt(i)) return me.guns.some((g) => g && fits(ALL_ITEMS[g[0]] as GunId, i) && !(g[3] & ATT[i]) && !rival(i, g[3]));
    return have < (i === 'gauze' ? 9 : 4);
  }

  private pushHud() {
    const s = this.snap;
    const m = this.me;
    if (!s) return;
    const g = this.gun();
    const M = this.M;
    const st = M.stance;
    const inv = (m?.inv ?? []).map(([i, n]) => ({ item: ALL_ITEMS[i], n }));
    const count = (i: ItemId) => inv.find((v) => v.item === i)?.n ?? 0;
    const sp = g ? this.spread(g.spec, this.adsHeld, Math.hypot(M.vx, M.vz), st === 2 ? 0.55 : st === 1 ? 0.78 : 1) : 0.02;
    const px = (Math.tan(sp) / Math.tan((this.cam.fov * Math.PI) / 360)) * (this.renderer.domElement.clientHeight / 2);
    this.o.cb.hud({
      phase: s.ph, mode: this.mode, alive: s.al, teams: s.tm, kills: m?.kills ?? 0, hp: m?.hp ?? 0, boost: m?.boost ?? 0, hid: this.hid(), sore: { bleed: m?.bl ?? 0, leg: (m?.lg ?? 0) > 0, arm: (m?.ar ?? 0) > 0 }, vest: m?.vest ?? 0, vestDur: m?.vd ?? 0, helmet: m?.helmet ?? 0, helmetDur: m?.hd ?? 0, bag: m?.bag ?? 0,
      load: m?.load ?? 0, cap: BAG_CAP[m?.bag ?? 0],
      guns: (m?.guns ?? [null, null, null]).map((q, i) => {
        if (!q) return null;
        const id = ALL_ITEMS[q[0]] as GunId;
        return { id, mag: Math.max(0, q[1] - (i === m!.cur ? this.pending.length : 0)), max: magOf(id, q[3]), reserve: count(GUNS[id].ammo), scope: q[2], att: q[3] ?? 0 };
      }),
      cur: m?.cur ?? 3, tool: this.tool(), sip: this.snack() === 'coconut', inv, reload: m && m.rl > 0 ? (g?.spec.id === 'sg12' ? clamp((g.mag + 1 - m.rl / SHELL.each) / magOf('sg12', g.att), 0.02, 1) : 1 - m.rl / this.reloadTotal) : 0, use: m && m.use > 0 ? 1 - m.use / this.useTotal : 0, useName: m && m.useItem >= 0 ? itemName(ALL_ITEMS[m.useItem]) : m?.useItem === -2 ? 'ช่วยเพื่อน' : '',
      storm: this.stormHud(s.z), land: { pick: this.beach, name: this.beach >= 0 ? this.world.landings[this.beach]?.name ?? '' : '', sail: s.ph === 'sail' ? s.cd : 0 },
      countdown: s.cd, near: this.nearby(), yaw: this.mode === MODE.dead ? this.specYaw : this.yaw + this.freeYaw, spread: px, ads: this.adsHeld && this.ads > 0.35, scope: this.scoped() ? this.zoom() : 0, dualZoom: !!this.zoomPair(), breath: this.breath, winded: this.winded, wind: this.wind, spent: this.spent, fpp: this.first(), locked: this.mouse.locked || this.mouse.loose || this.o.touch,
      field: this.fieldHud(s), zom: this.zom ? (s.zm ?? null) : null, by: this.fell?.name ?? '',
      alt: M.y - Math.max(0, this.world.heightAt(M.x, M.z)), speed: Math.hypot(M.vx, M.vz), stance: st, swim: M.swim, fps: Math.round(this.fps), ping: this.o.link.ping, scale: this.scale, semi: !!g && this.single.has(g.spec.id),
      spectating: this.mode === MODE.dead && this.spec >= 0 && this.time - this.deadT > 3 ? this.name(this.spec) : null,
      place: this.field ? 'สนามบังเกอร์' : this.zom ? 'เมืองมรณะ' : this.world.poiAt(M.x, M.z)?.name ?? DISTRICTS[districtAt(M.x, M.z)].name, nades: this.carried(), nade: this.chosen() ?? 0, blind: clamp(this.blind / 1.4, 0, 1), car: this.carHud(), carNear: this.carPrompt(), team: this.teamHud(), mic: this.voice && this.mates() ? { state: this.voice.mic, on: this.voice.talking, live: this.voice.active } : null, knocked: m?.kn && this.mode === MODE.ground ? { hp: m.hp, revive: m.rv > 0 ? 1 - m.rv / 7 : 0 } : null, helpNear: this.me?.useItem === -2 ? null : this.fallen() ? this.name(this.fallen()!.idx) : null,
    });
  }
  private beach = -1;
  /** Before the start: choose the beach the team's boat heads for. */
  chooseLanding(i: number) {
    if (this.snap?.ph !== 'lobby' || !this.world.landings[i]) return;
    this.beach = i;
    this.act({ t: 'beach', i });
    mixer.click();
  }
  landingNear(x: number, z: number) {
    let b = -1;
    let bd = 130;
    this.world.landings.forEach((l, i) => {
      const d = Math.min(Math.hypot(l.x - x, l.z - z), Math.hypot(l.x - x + 14, l.z - 40 - z));
      if (d < bd) {
        bd = d;
        b = i;
      }
    });
    if (b >= 0) this.chooseLanding(b);
  }
  /** beyond the boundary of the closed-off town */
  get outside() {
    const z = this.snap?.z;
    return !!z?.ring && this.mode === MODE.ground && stormOver(z, this.M.x, this.M.z);
  }
  private stormHud(z: Zone): BrHud['storm'] {
    if (z.ring) return null;
    const d = districtAt(this.M.x, this.M.z);
    let open = 0;
    DISTRICTS.forEach((q, i) => (open += (z.shut >> i) & 1 || q.sea ? 0 : 1));
    const sd = this.storm.safeDir;
    const safeYaw = sd ? Math.atan2(-(sd.x - this.M.x), -(sd.z - this.M.z)) : undefined;
    return {
      t: z.t, phase: z.phase, here: DISTRICTS[d].name, over: stormOver(z, this.M.x, this.M.z), soon: !!((z.soon >> d) & 1), next: DISTRICTS.filter((q, i) => (z.soon >> i) & 1 && !q.sea).map((q) => q.name),
      open, last: z.k, roof: !!this.roofed, safeDist: sd?.dist, safeYaw,
    };
  }
  private fieldHud(s: Snapshot): BrHud['field'] {
    if (!this.field) return null;
    const [red, blue, left, back, kit] = s.td ?? [0, 0, 0, 0, 0];
    const side = (this.myTeam() & 1) as 0 | 1;
    const list = [...this.roster].map(([idx, q]) => ({ idx, name: q.name, team: q.team, bot: q.bot, k: q.k, d: q.d, you: idx === this.init?.you }));
    return { red, blue, left, back, kit, side, home: inHome(side, this.M.x), list: list.sort((a, b) => b.k - a.k || a.d - b.d) };
  }
  private teamHud(): BrHud['team'] {
    if (this.field) return [];
    const t = this.myTeam();
    const out: BrHud['team'] = [];
    for (const [idx, r] of this.roster) {
      if (r.team !== t || idx === this.init?.you) continue;
      const m = this.remotes.get(idx);
      const dead = this.gone.has(idx);
      const dist = m?.cur ? Math.hypot(m.cur.x - this.M.x, m.cur.z - this.M.z) : 0;
      out.push({ idx, name: r.name, hp: dead ? 0 : m?.cur?.hp ?? 100, knock: !!m?.cur?.knock && !dead, dead, dist, talk: !!this.voice?.speaking(idx) });
    }
    return out;
  }
  private voice: Voice | null = null;
  /** team mates who are people */
  private mates() {
    const t = this.myTeam();
    let n = 0;
    for (const [idx, r] of this.roster) if (r.team === t && !r.bot && idx !== this.init?.you) n++;
    return n;
  }
  /** Toggle squad mic on/off. */
  toggleTalk() {
    if (!this.voice) return;
    if (!this.voice.talking && !this.mates()) return;
    // who will hear it is said before the browser asks
    if (!this.voice.talking && this.voice.mic === 'idle' && !micTold()) return this.o.cb.ui('mic');
    this.voice.toggle();
  }
  /** Set squad mic on or off directly. */
  talk(on: boolean) {
    if (!this.voice || (on && !this.mates())) return;
    void this.voice.talk(on);
  }
  private micSaid: MicState = 'idle';
  private onMic() {
    const m = this.voice?.mic ?? 'idle';
    if (m === this.micSaid) return;
    this.micSaid = m;
    if (m === 'denied') this.o.cb.toast('ไมค์ถูกปิดอยู่ อนุญาตไมโครโฟนในเบราว์เซอร์ก่อน');
    else if (m === 'none') this.o.cb.toast('ไม่พบไมโครโฟนในเครื่องนี้');
  }
  private pings: Array<{ a: number; x: number; y: number; z: number; e: PinKind; until: number; say?: string; pin?: boolean }> = [];
  /** Goals of the stage as labels in the world: what is still to do, and how far along it is. */
  private goals(): typeof this.pings {
    const zm = this.snap?.zm;
    if (!zm || zm.rest) return [];
    const g = STAGES[zm.s].goal;
    const out: typeof this.pings = [];
    const what = g === 'fix' ? 'เครื่องปั่นไฟ' : g === 'fetch' ? 'กล่องยา' : g === 'hold' ? 'วิทยุ' : g === 'leave' ? 'จุดอพยพ' : 'รังเชื้อ';
    for (let i = 0; i < zm.pts.length; i += 5) if (zm.pts[i + 3] !== 2) out.push({ a: -1, x: zm.pts[i], y: zm.pts[i + 1] + (g === 'hold' ? 1.6 : 1.3), z: zm.pts[i + 2], e: 0, until: 1e9, say: zm.pts[i + 4] > 0 ? `${what} ${zm.pts[i + 4]}%` : what });
    if (g === 'boss' || g === 'hunt') for (const r of this.remotes.values()) {
      const k = this.roster.get(r.idx)?.zed ?? -1;
      if (r.cur && r.cur.mode === MODE.ground && !this.gone.has(r.idx) && k >= 0 && KINDS[k].id === (g === 'boss' ? 'boss' : 'brute')) out.push({ a: -1, x: r.cur.x, y: r.cur.y + 2.6, z: r.cur.z, e: 1, until: 1e9, say: KINDS[k].name });
    }
    return out;
  }
  private pingEls: Array<{ d: HTMLDivElement; t: Text; k: string ; x?: number; y?: number; up?: number }> = [];
  /** Points at whatever is under the crosshair; an enemy near the line is reported as such. */
  ping(kind?: PinKind) {
    if (this.mode === MODE.dead || this.mode === MODE.wait) return;
    const c = this.cam;
    const d = c.getWorldDirection(new THREE.Vector3());
    const skip = this.fpp || this.ads > 0.6 ? 0.4 : c.position.distanceTo(tmp.set(this.M.x, this.M.y + 1.5, this.M.z)) + 0.3;
    const o = c.position.clone().addScaledVector(d, skip);
    const h = this.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 900);
    let t = h ? h.t : 900;
    let e: PinKind = kind ?? 0;
    const team = this.myTeam();
    if (kind === undefined || kind === 1) for (const r of this.remotes.values()) {
      if (!r.cur || r.cur.mode === MODE.dead || this.gone.has(r.idx) || this.roster.get(r.idx)?.team === team || this.time - r.seen > 1) continue;
      tmp.set(r.cur.x - o.x, r.cur.y + 1 - o.y, r.cur.z - o.z);
      const k = tmp.dot(d);
      if (k < 1 || k > t + 1.5) continue;
      if (tmp.addScaledVector(d, -k).length() < 1 + k * 0.012) {
        t = k;
        e = 1;
      }
    }
    if (!h && !e) return;
    this.act({ t: 'ping', x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t, e });
  }
  say(i: number) {
    if (this.roster.size && [...this.roster].some(([idx, r]) => idx !== this.init?.you && r.team === this.myTeam())) this.act({ t: 'say', i });
  }
  private drawPings() {
    this.pings = this.pings.filter((q) => q.until > this.time);
    const you = this.init?.you ?? -1;
    const mine = this.pins.get(you);
    // reached: the marker has done its work
    if (mine && this.mode === MODE.ground && Math.hypot(mine.x - this.M.x, mine.z - this.M.z) < 5 && this.time > this.pinQuiet) {
      this.pinQuiet = this.time + 1;
      this.dropPin();
    }
    const el = this.renderer.domElement;
    const list = this.zom ? [...this.goals(), ...this.pings] : [...this.pings];
    for (const [a, q] of this.pins) if (!this.gone.has(a)) list.push({ ...q, a, until: 1e9, pin: true });
    const n = this.uiOpen ? 0 : list.length;
    while (this.pingEls.length < n) {
      const d = document.createElement('div');
      d.className = 'br-ping';
      d.innerHTML = '<span></span><i></i>';
      const t = document.createTextNode('');
      d.firstChild!.appendChild(t);
      this.o.container.appendChild(d);
      this.pingEls.push({ d, t, k: '' });
    }
    const W = el.clientWidth;
    const H = el.clientHeight;
    this.pingEls.forEach((m, i) => {
      const { d } = m;
      const q = i < n ? list[i] : null;
      if (!q) {
        d.style.display = 'none';
        return;
      }
      const p = tmp.set(q.x, q.y + 0.15, q.z);
      const dist = p.distanceTo(this.cam.position);
      p.project(this.cam);
      // off screen: stick to the border so the squad still knows the direction
      const behind = p.z > 1;
      if (behind) p.set(-p.x * 9, -0.9, 0);
      // the stage's heading stays readable, and no label hangs over the edge
      const px = ((p.x + 1) / 2) * W;
      const py = ((1 - p.y) / 2) * H;
      const x = clamp(px, 64, W - 64);
      const y = clamp(py, this.zom ? (H < 480 ? 112 : 150) : H * 0.14, H * 0.85);
      const off = behind || Math.abs(px - x) > 1 || Math.abs(py - y) > 1;
      d.style.display = '';
      m.x = x;
      m.y = y;
      d.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      // through the sights a label in the middle steps back
      d.style.opacity = this.ads > 0.4 && Math.hypot(x - W / 2, y - H / 2) < 90 ? '0.35' : '';
      const who = q.a === you || q.a < 0 ? '' : this.name(q.a);
      const label = q.say ? `${q.say} ${Math.round(dist)} ม.` : `${q.e === 1 ? 'ศัตรู' : who} ${Math.round(dist)} ม.`.trim();
      const say = tr(label);
      if (m.t.data !== say) m.t.data = say;
      const k = `${q.say ? `g${q.e}` : `p${q.e}`}${off ? 'o' : ''}${q.a}`;
      if (k === m.k) return;
      m.k = k;
      d.dataset.k = q.say ? (q.e ? '1' : '2') : q.e === 1 ? '1' : '';
      d.dataset.off = off ? '1' : '';
      const i2 = d.lastElementChild as HTMLElement;
      d.classList.toggle('pin', !q.say);
      i2.innerHTML = q.say ? '' : pinSvg(q.e);
      d.style.setProperty('--ring', q.a < 0 ? '' : this.hue(q.a));
      d.style.setProperty('--c', PINS[q.e].hue);
    });
    this.keepClear();
    // two marks on one spot: each icon stays where it points, only the words above it move up
    this.pingEls.forEach((m) => {
      if (m.d.style.display === 'none' || m.x === undefined) return;
      const foot = m.y! - (m.d.classList.contains('pin') ? 48 : 14);
      const dy = this.clear(m.x, foot, wide(m.t.data) + 18, 21) - foot;
      m.up = (m.up ?? 0) + (dy - (m.up ?? 0)) * 0.25;
      const say = Math.abs(m.up) > 0.5 ? `translateY(${m.up.toFixed(1)}px)` : '';
      const sp = m.d.firstElementChild as HTMLElement;
      if (sp.style.transform !== say) sp.style.transform = say;
    });
  }
  /** What is written over the scene this frame, so that nothing is printed over anything else: middle, bottom, width, height. */
  private labels: number[][] = [];
  private card: number[] | null = null;
  private cardAt = 0;
  /** The pick-up card in the middle is an obstacle too. */
  private keepClear() {
    if (this.time > this.cardAt) {
      this.cardAt = this.time + 0.25;
      const c = this.o.container.parentElement?.querySelector('.pk .on') ?? document.querySelector('.pk .on');
      const r = c?.getBoundingClientRect();
      const o = this.renderer.domElement.getBoundingClientRect();
      // turned or zoomed pages report a scaled box
      const k = this.renderer.domElement.clientWidth / Math.max(1, o.width);
      this.card = r && r.width ? [((r.left + r.right) / 2 - o.left) * k, (r.bottom - o.top) * k + 4, r.width * k, r.height * k + 10] : null;
    }
    if (this.card) this.labels.push(this.card);
  }
  /** The lowest free place for a label of this size at or above `y`; it is taken from then on. */
  private clear(x: number, y: number, w: number, h: number): number {
    for (let n = 0; n < 8; n++) {
      const hit = this.labels.find((l) => Math.abs(l[0] - x) < (l[2] + w) / 2 && y > l[1] - l[3] && y - h < l[1]);
      if (!hit) break;
      y = hit[1] - hit[3] - 1;
    }
    this.labels.push([x, y, w, h]);
    return y;
  }
  private pinQuiet = 0;
  /** Floating name tags over squad mates, visible through walls. */
  private drawTags() {
    const t = this.myTeam();
    const el = this.renderer.domElement;
    const W = el.clientWidth;
    const H = el.clientHeight;
    this.tagAt.length = 0;
    for (const [idx, r] of this.roster) {
      if (r.team !== t || idx === this.init?.you) continue;
      const m = this.remotes.get(idx);
      let d = this.tags.get(idx);
      const on = !!m?.cur && !this.gone.has(idx) && m.cur.mode >= MODE.ground && !this.uiOpen && !(m.cur.veh >= 0 && m.cur.veh === this.me?.veh);
      if (on && !d) {
        d = document.createElement('div');
        d.className = 'br-tag';
        this.o.container.appendChild(d);
        this.tags.set(idx, d);
      }
      if (!d) continue;
      if (!on) {
        d.style.display = 'none';
        continue;
      }
      const c = m!.cur!;
      const p = tmp.set(c.x, c.y + (c.stance === 2 ? 0.9 : c.stance === 1 ? 1.6 : 2.15), c.z);
      const dist = p.distanceTo(this.cam.position);
      p.project(this.cam);
      if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) {
        d.style.display = 'none';
        continue;
      }
      d.style.display = '';
      const far = dist > 25 ? ` ${Math.round(dist)} ม.` : '';
      this.tagAt.push({ d, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H, name: r.name, far, dist, more: 0 });
      d.dataset.k = c.knock ? '1' : '';
      d.style.color = c.knock ? '' : this.hue(idx);
    }
    // mates standing together: names stack instead of printing over each other, and far away the third and on become a number
    const l = this.tagAt.sort((a, b) => b.y - a.y);
    for (let i = 0; i < l.length; i++) {
      const t2 = l[i];
      if (t2.dist < 30 || t2.d.dataset.k) continue;
      const pile = l.slice(0, i).filter((o) => o.dist >= 30 && !o.gone && Math.abs(o.x - t2.x) < (wide(o.name) + wide(t2.name)) / 2 + 24 && o.y - t2.y < 40);
      if (pile.length < 2) continue;
      pile[1].more++;
      t2.gone = true;
    }
    for (const t2 of l) {
      if (t2.gone) {
        t2.d.style.display = 'none';
        continue;
      }
      const say = tr(`${t2.name}${t2.far}`) + (t2.more ? ` +${t2.more}` : '');
      if (t2.d.textContent !== say) t2.d.textContent = say;
      const y = this.clear(t2.x, t2.y, wide(say) + 6, 24);
      // eased, so that names passing each other do not jump
      const was = this.tagUp.get(t2.d) ?? 0;
      const up = was + (y - t2.y - was) * 0.25;
      this.tagUp.set(t2.d, up);
      t2.d.style.transform = `translate(${t2.x}px, ${t2.y + up}px) translate(-50%, -100%)`;
    }
  }
  private tagUp = new WeakMap<HTMLDivElement, number>();
  private tagAt: Array<{ d: HTMLDivElement; x: number; y: number; name: string; far: string; dist: number; more: number; gone?: boolean }> = [];
  private tags = new Map<number, HTMLDivElement>();
  private gone = new Set<number>();
  private carHud(): BrHud['car'] {
    if (!this.inCar()) return null;
    const c = this.cars.cars[this.me!.veh];
    if (!c) return null;
    return { name: VEHICLES[c.type].name, kmh: Math.round(Math.abs(this.drive?.v ?? c.v) * 3.6), hp: c.hp, seat: this.me!.seat, seats: VEHICLES[c.type].seats.length, busy: this.busyHands(), boat: !!VEHICLES[c.type].boat, place: this.me!.seat === 0 ? 'คนขับ' : VEHICLES[c.type].boat ? 'กลางลำ' : VEHICLES[c.type].open ? 'พ่วงข้าง' : this.me!.seat === 1 ? 'เบาะหน้า' : 'กระบะหลัง' };
  }
  private carPrompt(): string | null {
    const c = this.nearCar();
    if (!c) return null;
    const n = VEHICLES[c.type].name;
    return c.mask & 1 ? `ขึ้น${n}` : `ขับ${n}`;
  }
  setMini(c: HTMLCanvasElement | null) {
    this.mini = c;
  }
  /** `full`: the map covers the whole screen. */
  setBig(c: HTMLCanvasElement | null, full = false) {
    this.big = c;
    this.bigFull = full;
  }
  /** A drag on the big map, in CSS pixels. */
  mapDrag(dx: number, dy: number, dt: number) {
    this.bigDrag = true;
    this.chart.pan(dx, dy, dt);
  }
  mapDrop() {
    this.bigDrag = false;
  }
  mapMe() {
    this.chart.me(this.M.x, this.M.z);
  }
  /** Own marker under this spot of the map? Then a tap takes it away. */
  pinAt(px: number, py: number): boolean {
    const p = this.pins.get(this.init?.you ?? -1);
    if (!p) return false;
    const [x, z] = this.chart.at(px, py);
    const k = this.chart.k;
    return Math.abs(p.x - x) * k < 20 && (p.z - z) * k > -12 && (p.z - z) * k < 44;
  }
  private drawMini() {
    if (this.field) {
      if (this.mini) this.drawField(this.mini);
      return;
    }
    if (this.mini) this.drawMap(this.mini, this.M.x, this.M.z, this.mini.width / (this.snap?.ph === 'sail' ? 620 : 270), 2, false);
  }
  private drawBig(dt: number) {
    const c = this.big!;
    if (this.field) return this.drawField(c);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    const u = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (w * h)));
    const W = Math.round(w * u);
    const H = Math.round(h * u);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    this.chart.size(w, h);
    this.chart.step(Math.min(dt, 0.05), this.M.x, this.M.z, this.bigDrag);
    this.drawMap(c, this.chart.x, this.chart.z, this.chart.k * u, u, true);
  }
  /** The whole field at once: own side always, the other side only while seen firing. */
  private drawField(c: HTMLCanvasElement) {
    const g = c.getContext('2d')!;
    const S = c.width;
    const { img, span } = this.plan!;
    const k = S / span;
    const X = (x: number) => (x - ARENA.x) * k + S / 2;
    const Z = (z: number) => (z - ARENA.z) * k + S / 2;
    g.drawImage(img, 0, 0, S, S);
    const team = this.myTeam();
    const u = S / 416;
    for (const r of this.remotes.values()) {
      if (!r.cur || r.cur.mode === MODE.dead || this.gone.has(r.idx) || this.time - r.seen > 1) continue;
      const own = this.roster.get(r.idx)?.team === team;
      if (own) this.arrow(g, X(r.cur.x), Z(r.cur.z), r.cur.yaw, SIDE_HEX[team & 1], 8 * u);
      else {
        const t = this.time - (this.loud.get(r.idx) ?? -9);
        if (t > 1.6) continue;
        g.globalAlpha = 1 - t / 1.8;
        g.fillStyle = SIDE_HEX[1 - (team & 1)];
        g.beginPath();
        g.arc(X(r.cur.x), Z(r.cur.z), 6 * u, 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    this.arrow(g, X(this.M.x), Z(this.M.z), this.yaw, this.mode === MODE.dead ? '#9a9a92' : '#ffd23f', 11 * u);
  }
  /** `k`: canvas pixels per metre, `u`: canvas pixels per CSS pixel. */
  private drawMap(c: HTMLCanvasElement, cx: number, cz: number, k: number, u: number, big: boolean) {
    const g = c.getContext('2d')!;
    const W = c.width;
    const H = c.height;
    const S = Math.max(W, H);
    const X = (x: number) => (x - cx) * k + W / 2;
    const Z = (z: number) => (z - cz) * k + H / 2;
    this.photo.photo(g, W, H, cx, cz, k, big);
    const s = this.snap;
    const live = s && s.ph !== 'lobby' ? s.z : null;
    const flat = { X, Z, W, H, u };
    if (big) drawGrid(g, flat);
    if (live) drawStorm(g, X, Z, live, S, this.time, big, u, this.M.x, this.M.z, this.storm.safeDir?.x, this.storm.safeDir?.z);
    if (big) drawDistricts(g, flat, k, live, this.world.pois, tr);
    if (big && s?.ph === 'lobby') this.drawLandings(g, X, Z, u);
    const inside = (x: number, y: number, m: number): [number, number] => [clamp(x, m, W - m), clamp(y, m, H - m)];
    for (const q of this.vans) {
      // a little truck under a striped awning
      const [x, y] = inside(X(q.x), Z(q.z), 7 * u);
      const v = u * (big ? 1.05 : 0.6);
      g.fillStyle = '#10201c';
      g.fillRect(x - 9 * v, y - 7 * v, 18 * v, 13 * v);
      for (let n = 0; n < 4; n++) {
        g.fillStyle = n % 2 ? '#f6ecd2' : '#2f9a63';
        g.fillRect(x - 8 * v + n * 4 * v, y - 6 * v, 4 * v, 4.4 * v);
      }
      g.fillStyle = '#f0b429';
      g.fillRect(x - 8 * v, y - 1.2 * v, 16 * v, 4.4 * v);
      g.fillStyle = '#10201c';
      for (const n of [-4.5, 4.5]) {
        g.beginPath();
        g.arc(x + n * v, y + 5 * v, 2.6 * v, 0, 7);
        g.fill();
      }
    }
    for (const q of this.cars.cars) {
      if (q.y < -50) continue;
      // trucks show up once you are close enough to have seen them
      if (q.dead || (Math.hypot(q.x - this.M.x, q.z - this.M.z) > 170 && q.id !== this.me?.veh)) continue;
      g.fillStyle = '#cfe3ff';
      g.strokeStyle = '#10202e';
      g.lineWidth = 1.2 * u;
      g.beginPath();
      g.arc(X(q.x), Z(q.z), (big ? 4 : 2.3) * u, 0, 7);
      g.fill();
      g.stroke();
    }
    if (!big && this.shotBlips.length) {
      const keep: typeof this.shotBlips = [];
      const rad = Math.min(W, H) * 0.455;
      for (const b of this.shotBlips) {
        const age = this.time - b.t;
        if (age < 0 || age > 1.55) continue;
        keep.push(b);
        const fade = Math.max(0, 1 - age / 1.55);
        const sx = X(b.x);
        const sy = Z(b.z);
        const dx = sx - W / 2;
        const dy = sy - H / 2;
        const dd = Math.hypot(dx, dy);
        g.save();
        if (dd < rad - 6 * u) {
          // subtle expanding pulse ring at approximate gunfire location
          const pr = (2.8 + (1 - fade) * 7.5) * u;
          g.strokeStyle = `rgba(255,96,46,${fade * 0.85})`;
          g.lineWidth = 1.6 * u;
          g.beginPath();
          g.arc(sx, sy, pr, 0, Math.PI * 2);
          g.stroke();
          g.fillStyle = `rgba(255,140,64,${fade * 0.9})`;
          g.beginPath();
          g.arc(sx, sy, 2.2 * u, 0, Math.PI * 2);
          g.fill();
        } else {
          // clean directional arc along the circular minimap rim pointing toward distant gunfire
          const ang = Math.atan2(dy, dx);
          g.strokeStyle = `rgba(255,96,46,${fade * 0.92})`;
          g.lineWidth = 3.2 * u;
          g.lineCap = 'round';
          g.beginPath();
          g.arc(W / 2, H / 2, rad, ang - 0.14, ang + 0.14);
          g.stroke();
        }
        g.restore();
      }
      this.shotBlips = keep;
    }
    const team = this.myTeam();
    const you = this.init?.you ?? -1;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const r of this.remotes.values()) if (r.cur && r.idx !== you && this.roster.get(r.idx)?.team === team && r.cur.mode !== MODE.dead) {
      const x = X(r.cur.x);
      const y = Z(r.cur.z);
      const col = r.cur.knock ? '#ff6b5a' : this.hue(r.idx);
      this.arrow(g, x, y, r.cur.yaw, col, (big ? 10.5 : 3.8) * u);
      if (big) word(g, this.name(r.idx), x, y + 19 * u, 12.5 * u, col);
    }
    if (big) {
      // a slow ring says "you are here" on a picture full of small things
      const t = (this.time * 0.55) % 1;
      g.strokeStyle = `rgba(255,226,120,${(1 - t) * 0.85})`;
      g.lineWidth = 2.2 * u;
      g.beginPath();
      g.arc(X(this.M.x), Z(this.M.z), (10 + t * 20) * u, 0, 7);
      g.stroke();
    }
    this.arrow(g, X(this.M.x), Z(this.M.z), this.yaw, this.mode === MODE.dead ? '#e0503c' : '#ffd23f', (big ? (this.chart.k < 0.3 ? 9 : 13) : 5) * u);
    // markers lie over everything else; on the round one they wait at the rim
    const pin = (q: { x: number; z: number; e: PinKind }, a: number) => {
      let x = X(q.x);
      let y = Z(q.z);
      if (!big) {
        const d = Math.hypot(x - W / 2, y - H / 2);
        const m = W / 2 - 12 * u;
        if (d > m) {
          x = W / 2 + ((x - W / 2) * m) / d;
          y = H / 2 + ((y - H / 2) * m) / d;
        }
        y += 9 * u;
      }
      drawPin(g, x, y, q.e, this.hue(a), big ? u * 1.12 : u * 0.62, big ? `${a === you ? '' : `${this.name(a)} `}${Math.round(Math.hypot(q.x - this.M.x, q.z - this.M.z))} ${tr('ม.')}` : '');
    };
    for (const q of this.pings) pin(q, q.a);
    for (const [a, q] of this.pins) if (!this.gone.has(a)) pin(q, a);
    if (big && this.chart.k > 0.3) drawScale(g, k, 22 * u, H - 20 * u, u, tr('ม.'));
  }
  /** Landing places as pennants on the shore, the chosen one with its course drawn in. */
  private drawLandings(g: CanvasRenderingContext2D, X: (v: number) => number, Z: (v: number) => number, u: number) {
    this.world.landings.forEach((l, i) => {
      const on = i === this.beach;
      const x = X(l.x);
      const y = Z(l.z);
      if (on) {
        g.strokeStyle = '#ffd065';
        g.lineWidth = 3 * u;
        g.setLineDash([9 * u, 6 * u]);
        g.lineDashOffset = -this.time * 24;
        g.beginPath();
        g.moveTo(X(l.sx), Z(l.sz));
        g.lineTo(x, y);
        g.stroke();
        g.setLineDash([]);
      }
      g.strokeStyle = 'rgba(5,20,25,.85)';
      g.lineWidth = 2 * u;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - 24 * u);
      g.stroke();
      g.fillStyle = on ? '#ff6b4d' : '#f8efd9';
      g.beginPath();
      g.moveTo(x, y - 24 * u);
      g.lineTo(x + 17 * u, y - 18.5 * u);
      g.lineTo(x, y - 13 * u);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(x, y, (on ? 6 : 4) * u, 0, 7);
      g.fill();
      if (!on) return;
      g.textAlign = 'center';
      word(g, tr(l.name), x, y + 20 * u, 17 * u, '#ffd9a0', 700);
    });
  }
  private arrow(g: CanvasRenderingContext2D, x: number, y: number, yaw: number, col: string, r: number) {
    g.save();
    g.translate(x, y);
    g.rotate(-yaw);
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r * 0.7, r * 0.8);
    g.lineTo(0, r * 0.4);
    g.lineTo(-r * 0.7, r * 0.8);
    g.closePath();
    g.fillStyle = col;
    g.strokeStyle = '#10140f';
    g.lineWidth = 2;
    g.stroke();
    g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------ resolution
  private resize() {
    const w = Math.max(320, this.o.container.clientWidth);
    const h = Math.max(200, this.o.container.clientHeight);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    const pr = Math.min(window.devicePixelRatio || 1, this.o.quality.maxPixelRatio) * this.scale;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h);
    this.post.setUpscaled(this.scale < 0.96);
    this.view.csm.updateFrustums();
  }
  private adapt(dt: number) {
    this.fAcc += dt;
    this.fN++;
    if (this.fAcc < 0.6) return;
    this.fps = this.fN / this.fAcc;
    this.fAcc = 0;
    this.fN = 0;
    const fixed = prefs.get().res / 100;
    if (fixed && Math.abs(this.scale - fixed) > 0.01) {
      this.scale = fixed;
      this.wantResize = true;
    }
  }
  /** Holds 60 frames a second by picking the render scale; what a smaller picture cannot fix is made simpler. */
  private pace(dt: number) {
    if (document.hidden || prefs.get().res || this.time < 1.5) return;
    const s = this.scaler.tick(dt, this.scale, this.gpu.ms);
    if (Math.abs(s - this.scale) > 0.01) {
      this.scale = s;
      this.wantResize = true;
    }
    if (this.scaler.stuck < 3.5 || this.time < 6) return;
    this.scaler.stuck = 0;
    const v = this.view;
    // far shadows drawn at half the rate save a quarter of the graphics time and nobody can tell, so that goes first
    if (!v.lazy) v.lazy = true;
    else if (v.relief < 2 && ++v.relief === 1) {
      this.post.dropAo();
      this.o.onSlow?.();
    }
  }

  /** Small debug surface for automated tests. */
  get debug() {
    return { M: this.M, mode: this.mode, me: this.me, snap: this.snap, remotes: this.remotes, info: this.renderer.info, link: this.o.link, cam: this.cam, nearby: () => this.nearby(), view: this.view, cars: this.cars.cars, drive: this.drive, fx: this.fx };
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.mouse.dispose();
    this.voice?.dispose();
    this.pie.dispose();
    this.photo.dispose();
    this.o.link.dispose();
    this.remotes.forEach((r) => r.op?.dispose());
    this.selfOp.dispose();
    this.vm.dispose();
    this.fx.dispose();
    this.contact.dispose();
    this.lootView.dispose();
    this.storm.dispose();
    this.wakes.dispose();
    this.harbour?.dispose();
    this.harbour = null;
    if (this.arcDots) {
      this.arcDots.geometry.dispose();
      (this.arcDots.material as THREE.Material).dispose();
      this.arcDots.removeFromParent();
      this.arcDots = null;
    }
    if (this.arcRing) {
      this.arcRing.geometry.dispose();
      (this.arcRing.material as THREE.Material).dispose();
      this.arcRing.removeFromParent();
      this.arcRing = null;
    }
    Object.values(this.nadeGeo).forEach((g) => g?.dispose());
    this.nadeMat.dispose();
    this.town?.dispose();
    this.cars.dispose();
    this.audio.dispose();
    this.post.dispose();
    this.view.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.tags.forEach((d) => d.remove());
    this.pingEls.forEach((p) => p.d.remove());
    this.pingEls.length = 0;
    void this.hitStop;
    void this.placed;
  }
}
