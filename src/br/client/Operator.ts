import * as THREE from 'three';
import { Ragdoll } from './ragdoll';
import { castCoarse, coarse, withShadow } from './lod';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import type { BrAssets } from './assets';
import { GUN_ANCHOR, gunGeometry, gunMaterial, muzzleOf, patchGun, worldParts } from './guns';
import { GUNS, GUN_IDS, type GunId, type MeleeId } from '../shared/items';
import { bagGeometry, farHelmet, helmetGeometry } from './gear';
import { wornBack, wornGeometry } from './worn';
import { toolGeometry } from './tools';
import { angDiff, clamp, lerp } from '../shared/rng';
import { FINISHES, readLook, sideLook } from '../shared/avatar';
import { AvatarKit } from './avatar';
import { aimBone, reachLimb, turnHand } from './limb';
import { KINDS } from '../shared/horde';
import { VEHICLES, type Sit } from '../shared/vehicle';

export interface OperatorState {
  x: number; y: number; z: number;
  yaw: number; pitch: number;
  vx: number; vz: number;
  stance: 0 | 1 | 2;
  mode: number; // MODE
  ads: boolean;
  reloading: boolean;
  using: boolean;
  swim: boolean;
  grounded: boolean;
  gun: GunId | null;
  /** tool in the right fist while no gun is */
  mel?: MeleeId | null;
  /** bolt-on parts of that gun, as a mask */
  att?: number;
  vest: number; helmet: number; bag: number;
  /** 0..1 while climbing over something */
  climb?: number;
  /** pin pulled, arm back */
  cocked?: boolean;
  lean?: number;
  /** 0 fresh, 1 gasping after a run */
  tired?: number;
  /** a bad leg: every other step drops */
  limp?: boolean;
  /** on foot: fit the feet to the slope */
  plant?: boolean;
  /** hands on the bars of a motorcycle; `up` keeps the rider square to a tilted machine */
  ride?: { yaw: number; steer: number; type: number } | null;
  /** on a passenger's bench or pillion */
  sit?: Sit | null;
  /** world point of a tiller held behind the back */
  tiller?: { x: number; y: number; z: number } | null;
  /** menu pose: weapon carried low across the body */
  rest?: boolean;
  /** head turn on top of the aim, radians */
  gaze?: number;
}

const V = () => new THREE.Vector3();
const a = V(), b = V(), c = V(), t1 = V(), t2 = V();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qa = new THREE.Quaternion(), qg = new THREE.Quaternion();
const eul = new THREE.Euler(0, 0, 0, 'YXZ');
/** what colours the plain gear: nothing, the red side, the blue side */
const GEAR = [0xffffff, 0x9a3226, 0x2a559a];

export class OperatorKit {
  avatar: AvatarKit;
  /** by finish */
  private guns = new Map<string, THREE.MeshStandardMaterial>();
  gunMat(look: number): THREE.MeshStandardMaterial {
    const id = FINISHES[readLook(look).gun].id;
    let m = this.guns.get(id);
    if (!m) {
      this.guns.set(id, (m = gunMaterial()));
      this.adopt(m);
      patchGun(m, id);
    }
    return m;
  }
  gear: THREE.MeshStandardMaterial[] = [];
  /** by kind; 0 is the plain one that takes the colour of a side */
  helmetGeo: THREE.BufferGeometry[] = [];
  helmetFar: THREE.BufferGeometry[][] = [[], []];
  bagGeo: THREE.BufferGeometry[] = [];
  /** walkable height at a point, near the given level */
  ground: ((x: number, z: number, y: number) => number) | null = null;
  /** gait clips: length of a cycle, where in it the left foot lands, ground speed at which feet do not slide */
  gait: Record<string, { dur: number; at: number; v: number; hip: number }> = {};
  axes!: { rf: THREE.Vector3; rp: THREE.Vector3; lf: THREE.Vector3; lp: THREE.Vector3 };
  constructor(public A: BrAssets, private adopt: (m: THREE.Material) => void, noise: THREE.Texture) {
    this.avatar = new AvatarKit(A.avatar, adopt, noise);
    GEAR.forEach((g) => {
      const m = new THREE.MeshStandardMaterial({ color: g, roughness: 0.8, metalness: 0.02, vertexColors: true });
      adopt(m);
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        prev.call(m, sh, r);
        // cloth, cane and scuffed paint: a fine weave and larger stains, projected in object space
        sh.uniforms.uCam3 = { value: noise };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCam3; varying vec3 vGp;').replace('#include <color_fragment>', `#include <color_fragment>
          vec2 gq = vec2(vGp.x + vGp.z * 0.8, vGp.y - vGp.z * 0.35); float weave = texture2D(uCam3, gq * 36.0).g, stain = texture2D(uCam3, gq * 3.1).r;
          diffuseColor.rgb *= (0.84 + 0.32 * weave) * (0.80 + 0.36 * stain);`);
      };
      m.customProgramCacheKey = () => 'br-gear2';
      this.gear.push(m);
    });
    for (let k = 0; k < 4; k++) {
      this.helmetGeo.push(helmetGeometry(k));
      this.helmetFar.forEach((l, i) => l.push(farHelmet(k, i + 1)));
      this.bagGeo.push(bagGeometry(k, false));
    }
  }
}


const SPINE = ['Spine', 'Spine1', 'Spine2'];
/** the swimming clips put the water line at the origin; the mover floats this far below it */
const SWIM_Y = 1.35;
const FLIP = 0; // the model already looks down -Z like the game camera

const LOOPS = ['idle', 'walk', 'jog', 'sprint', 'crouch', 'sneak', 'swimIdle', 'swim', 'air', 'climb'] as const;
type Loop = (typeof LOOPS)[number];
/** cycles that share one stride so feet never cross while speeds blend */
const GAITS = ['walk', 'jog', 'sprint', 'sneak'] as const;
/** ground speed at which each gait keeps its own rhythm; the clips take longer strides than people in a hurry do */
const PACE = { walk: 1.2, jog: 4.3, sprint: 6.4, sneak: 1.15 } as const;
/** ground speed of a flat-out run as recorded; both feet are off the ground too long to measure it */
const SPRINT_V = 7.4;
/** upper-body gestures laid over whatever the legs do */
const OVER = ['drink', 'throw', 'pickup', 'punch'] as const;
type Over = (typeof OVER)[number];
const UPPER = /Spine|Neck|Head|Shoulder|Arm|Hand/;
const UP = new THREE.Vector3(0, 1, 0);

const NONE = new THREE.BufferGeometry();
export class Operator {
  root = new THREE.Group();
  private model: THREE.Object3D;
  private pivot = new THREE.Group();
  private mixer: THREE.AnimationMixer;
  private act: Record<string, THREE.AnimationAction> = {};
  private W: Record<Loop, number> = { idle: 1, walk: 0, jog: 0, sprint: 0, crouch: 0, sneak: 0, swimIdle: 0, swim: 0, air: 0, climb: 0 };
  private over: Record<Over, number> = { drink: 0, throw: 0, pickup: 0, punch: 0 };
  private B: Record<string, THREE.Bone> = {};
  private gun: THREE.Mesh;
  private gunId: GunId | null = null;
  private helmet: THREE.Mesh;
  private bag: THREE.Mesh;
  private vest: THREE.SkinnedMesh;
  private body: THREE.SkinnedMesh[] = [];
  /** heading of the hips; the chest is turned to the aim on top of it */
  private hipYaw = 0;
  private turning = 0;
  private low = 1;
  private crouch = 0;
  private gl = 0; // foot offsets on uneven ground
  private gr = 0;
  private prone = 0;
  private swim = 0;
  private air = 0;
  private lastY = 0;
  private vy = 0;
  private bank = 0;
  private surge = 0;
  private lastV = 0;
  private lastYaw = 0;
  private dead = 0;
  private recoil = 0;
  /** position in the stride, 0 to 1 */
  private gait = 0;
  private crawlT = 0;
  /** heading of a body lying down; it swings round after the eyes */
  private bodyYaw = 0;
  private slope = 0;
  private roll = 0;
  private cradle = 0;
  private lame = 0;
  private strokeT = 0;
  /** footfalls so far */
  steps = 0;
  private phase = 0;
  private lean = 0;
  private rlT = -1;
  private gesture: { n: Over; t: number; dur: number } | null = null;
  private bones: Array<{ bn: THREE.Bone; q: THREE.Quaternion }> | null = null;
  private hipAt = new THREE.Vector3();
  muzzle = new THREE.Vector3();
  first = true;

  /** red or blue on the bunker field: vest, helmet and pack wear the colour */
  side: -1 | 0 | 1 = -1;
  /** Puts on the colours of a side, or takes them off again. */
  join(side: -1 | 0 | 1) {
    if (side === this.side) return;
    this.side = side;
    this.wornKind = [-1, -1, -1];
    const d = this.dress;
    if (!d || side === -1) return;
    d.look = sideLook(d.look, side);
    d.geo = this.K.avatar.geometry(d.look, d.helmet);
    d.mesh.geometry = d.geo[Math.min(2, Math.max(0, this.lod))];
  }
  /** the levels of detail of the dressed body */
  private dress: { mesh: THREE.SkinnedMesh; look: number; helmet: boolean; geo: THREE.BufferGeometry[] } | null = null;
  /** how much shorter these hands are than the gloves the grip was measured with */
  private reach: [number, number] = [0, 0];
  /** which kind of infected this is, -1 for people */
  private size = 1;
  constructor(private K: OperatorKit, look: number, private zed = -1) {
    if (zed >= 0) this.root.scale.setScalar((this.size = KINDS[zed].size));
    this.model = cloneSkinned(K.A.soldier.scene);
    this.model.traverse((o) => {
      if (o.name.startsWith('mixamorig')) this.B[o.name.replace('mixamorig', '').replace(':', '')] = o as THREE.Bone;
    });
    const who = K.avatar.body(look);
    for (const [n, p] of Object.entries(who.move)) this.B[n]?.position.fromArray(p);
    this.model.scale.setScalar(who.scale);
    this.reach = who.hand;
    const geo = K.avatar.geometry(look, false);
    const mesh = new THREE.SkinnedMesh(geo[0], zed >= 0 ? K.avatar.zed : K.avatar.mat);
    mesh.bind(K.avatar.skeleton(look, this.B), new THREE.Matrix4());
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2); // never let three.js skin it in script to find out
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    castCoarse(mesh);
    this.model.add(mesh);
    this.body.push(mesh);
    this.dress = { mesh, look, helmet: false, geo };
    this.model.rotation.y = FLIP;
    this.pivot.add(this.model);
    this.root.add(this.pivot);
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const cl of K.A.soldier.animations) this.act[cl.name] = this.mixer.clipAction(cl);
    if (!K.axes) this.measureAxes();
    for (const n of LOOPS) {
      this.act[n].play();
      this.act[n].setEffectiveWeight(n === 'idle' ? 1 : 0);
    }
    for (const n of OVER) {
      const cl = K.A.soldier.animations.find((c) => c.name === n)!;
      const up = new THREE.AnimationClip(n + '+', cl.duration, cl.tracks.filter((t) => UPPER.test(t.name)));
      const ac = (this.act[n] = this.mixer.clipAction(up));
      ac.play();
      ac.timeScale = 0;
      ac.setEffectiveWeight(0);
    }
    this.gun = new THREE.Mesh(new THREE.BufferGeometry(), K.gunMat(look));
    castCoarse(this.gun);
    this.gun.castShadow = true;
    this.gun.visible = false;
    this.gun.frustumCulled = false;
    this.root.add(this.gun);
    this.helmet = new THREE.Mesh(K.helmetGeo[1], K.gear[0]);
    this.bag = new THREE.Mesh(K.bagGeo[1], K.gear[0]);
    this.vest = new THREE.SkinnedMesh(NONE, K.gear[0]);
    this.vest.bind(mesh.skeleton, new THREE.Matrix4());
    this.vest.boundingSphere = mesh.boundingSphere;
    this.vest.frustumCulled = false;
    this.vest.receiveShadow = true;
    this.model.add(this.vest);
    this.root.add(this.helmet, this.bag);
    for (const m of [this.helmet, this.bag, this.vest]) {
      m.visible = false;
      m.castShadow = true;
    }
    this.setLod(0);
  }

  private measureAxes() {
    // called before any clip has played, so the skeleton still stands in its rest pose, arms out
    this.model.updateMatrixWorld(true);
    const ax = (hand: string, tip: string, palmDown: THREE.Vector3) => {
      const h = this.B[hand];
      h.getWorldQuaternion(q1).invert();
      h.getWorldPosition(a);
      this.B[tip].getWorldPosition(b);
      return [b.sub(a).normalize().applyQuaternion(q1).clone(), palmDown.clone().applyQuaternion(q1).normalize()];
    };
    const down = new THREE.Vector3(0, -1, 0);
    const [rf, rp] = ax('RightHand', 'RightHandMiddle1', down);
    const [lf, lp] = ax('LeftHand', 'LeftHandMiddle1', down);
    this.K.axes = { rf, rp, lf, lp };
    for (const n of GAITS) {
      const ac = this.act[n];
      const dur = ac.getClip().duration;
      ac.play();
      const N = 48;
      const z: number[] = [];
      const sp: number[] = [];
      let px = 0;
      let low = 1;
      let hip = 0;
      for (let i = 0; i <= N; i++) {
        ac.time = (dur * i) / N * 0.9999;
        this.mixer.update(0);
        this.model.updateMatrixWorld(true);
        hip += this.B.Hips.getWorldPosition(a).y / (N + 1);
        this.B.LeftToeBase.getWorldPosition(a);
        this.B.RightToeBase.getWorldPosition(b);
        z.push(b.z - a.z);
        // the lower foot is the one on the ground
        const l = a.y < b.y ? 1 : 2;
        const cur = l === 1 ? a.z : b.z;
        if (i && l === low) sp.push(((cur - px) * N) / dur);
        low = l;
        px = cur;
      }
      ac.stop();
      sp.sort((x, y) => x - y);
      this.K.gait[n] = { dur, at: z.indexOf(Math.max(...z)) / N, v: n === 'sprint' ? SPRINT_V : Math.max(0.3, sp[Math.floor(sp.length * 0.6)]), hip: hip / (this.model.scale.y * this.size) };
    }
  }

  kick() {
    this.recoil = 1;
  }
  private jolt = new THREE.Vector3();
  /** A round lands: the trunk gives way in the direction it was going. */
  flinch(ux: number, uz: number, k: number) {
    this.jolt.set(ux, 0, uz).multiplyScalar(k);
  }
  private blow = 0;
  private blowDur = 1;
  private roar = 0;
  private side2 = 1;
  /** An infected one strikes: the arms go up, then come down with the weight behind them. */
  strike(sec: number) {
    this.blow = 0.0001;
    this.blowDur = sec;
    this.side2 = -this.side2;
  }
  /** Head back, arms out. */
  bellow() {
    this.roar = 1.5;
  }
  /** Stiff neck, dragging leg, hands that want to hold on to something. */
  private shamble(s: OperatorState, dt: number, right: THREE.Vector3, fwd: THREE.Vector3, speed: number) {
    const B = this.B;
    const id = this.root.id;
    const t = performance.now() * 0.001 + (id % 97) * 1.37;
    const k = KINDS[this.zed].id;
    const big = k === 'brute' || k === 'boss';
    const fast = clamp((speed - 2.6) / 1.6, 0, 1);
    const z = this.size;
    if (this.blow) {
      this.blow += dt / this.blowDur;
      if (this.blow >= 1) this.blow = 0;
    }
    this.roar = Math.max(0, this.roar - dt);
    const roar = clamp(this.roar * 2.2, 0, 1) * clamp((1.5 - this.roar) * 5, 0, 1);
    const b = this.blow;
    const rise = b ? THREE.MathUtils.smoothstep(b, 0, 0.34) - THREE.MathUtils.smoothstep(b, 0.36, 0.52) : 0;
    const drop = b ? THREE.MathUtils.smoothstep(b, 0.36, 0.52) - THREE.MathUtils.smoothstep(b, 0.62, 1) : 0;
    const gait = Math.sin(this.gait * Math.PI * 2);
    const stoop = (big ? 0.16 : 0.24 + ((id * 7) % 10) * 0.014) + fast * 0.2 + drop * 0.42 - rise * 0.34 - roar * 0.55;
    this.spin('Spine', right, -stoop * 0.4);
    this.spin('Spine1', right, -stoop * 0.34);
    this.spin('Spine2', right, -stoop * 0.26);
    // the hip drops on the bad side
    const limp = (1 - fast) * (big ? 0.05 : 0.11);
    this.spin('Spine', fwd, gait * limp + ((id % 5) - 2) * 0.035);
    this.spin('Spine2', UP, Math.sin(t * 0.9) * 0.08 + gait * 0.1 * fast);
    this.spin('Neck', right, stoop * 0.55 + Math.sin(t * 1.7) * 0.05 + roar * 0.25);
    this.spin('Head', right, stoop * 0.3 + roar * 0.3);
    this.spin('Head', fwd, ((id % 7) - 3) * 0.09 + Math.sin(t * 0.63) * 0.12);
    this.spin('Head', UP, Math.sin(t * 0.41) * 0.16 * (1 - fast));
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      const lead = sg === this.side2 ? 1 : 0.55;
      B[sd + 'Arm'].getWorldPosition(a);
      const bob = Math.sin(t * (1.1 + sg * 0.17) + sg) * 0.05;
      let f = big ? 0.2 : 0.4 - fast * 0.08;
      let y = (big ? -0.42 : -0.14 - (sg > 0 ? 0.1 : 0) * ((id % 3) - 0.4)) + bob;
      let r = sg * (big ? 0.24 : 0.03 + ((id % 4) * 0.02));
      if (fast > 0.05) {
        // a run with the arms flung about
        const w = Math.sin(this.gait * Math.PI * 2 + (sg > 0 ? 0 : Math.PI));
        f = lerp(f, 0.16 + w * 0.26, fast * 0.8);
        y = lerp(y, -0.26 + Math.max(0, w) * 0.2, fast * 0.8);
        r = lerp(r, sg * 0.16, fast * 0.8);
      }
      f += -rise * 0.18 * lead + drop * 0.24 * lead;
      y += rise * 0.62 * lead - drop * 0.3 * lead + roar * 0.06;
      r += sg * (rise * 0.12 - drop * 0.12 * lead) + sg * roar * 0.36;
      f -= roar * 0.3;
      const tgt = V().copy(a).addScaledVector(right, r * z).addScaledVector(fwd, f * z);
      tgt.y += y * z;
      this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', tgt, V().copy(right).multiplyScalar(sg * (0.9 + rise)).addScaledVector(UP, -0.7 + rise * 0.9));
      const ax = this.K.axes;
      // wrists hang, palms down, fingers half closed
      this.hand(sd + 'Hand', sd === 'Left' ? ax.lf : ax.rf, sd === 'Left' ? ax.lp : ax.rp, V().copy(fwd).addScaledVector(UP, -0.55 + rise * 1.2 - drop * 0.4), V().copy(UP).multiplyScalar(-1).addScaledVector(fwd, -0.4));
      ['Index', 'Middle', 'Ring', 'Pinky'].forEach((n, i) => {
        for (let j = 1; j <= 3; j++) B[`${sd}Hand${n}${j}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 0.32 + ((id + i * 3 + j) % 4) * 0.13 + drop * 0.4);
      });
    }
  }
  /** One-off movement of the arms: throwing, stooping for something on the ground. */
  play(n: Over, dur: number) {
    this.gesture = { n, t: 0, dur };
  }

  private att = 0;
  private bits: THREE.Mesh | null = null;
  private setGun(id: GunId | null, att = 0) {
    if (id === this.gunId && att === this.att) return;
    this.gunId = id;
    this.att = att;
    this.gun.visible = !!id;
    if (!id) return;
    this.gun.geometry = this.gunGeo(id);
    const p = att ? worldParts(id, att) : null;
    if (p && !this.bits) {
      this.bits = new THREE.Mesh(p, this.gun.material);
      this.bits.frustumCulled = false;
      this.gun.add(this.bits);
    }
    if (this.bits) {
      this.bits.visible = !!p;
      if (p) this.bits.geometry = p;
    }
  }

  private aim(bone: THREE.Bone, child: THREE.Bone, target: THREE.Vector3) {
    aimBone(bone, child, target);
  }
  private ik(up: string, lo: string, end: string, target: THREE.Vector3, poleDir: THREE.Vector3) {
    reachLimb(this.B[up], this.B[lo], this.B[end], target, poleDir);
  }
  private hand(name: string, f: THREE.Vector3, p: THREE.Vector3, wf: THREE.Vector3, wp: THREE.Vector3) {
    turnHand(this.B[name], f, p, wf, wp);
  }

  private lod = -1;
  private wornKind = [-1, -1, -1];
  /** Puts the right helmet, waistcoat or pack on, as detailed as the distance asks for. */
  private wear(slot: 1 | 2, m: THREE.Mesh, set: THREE.BufferGeometry[], kind: number) {
    const k = this.side < 0 ? kind : 0;
    m.material = this.K.gear[this.side < 0 ? 0 : 1 + this.side];
    if (this.wornKind[slot] === k) return;
    this.wornKind[slot] = k;
    m.geometry = this.lod > 0 ? (slot === 1 ? this.K.helmetFar[Math.min(1, this.lod - 1)][k] : coarse(set[k], this.lod === 1 ? 0.03 : 0.075)) : set[k];
  }
  private cloth = '';
  /** Waistcoat and shoulder straps, cut to this body and moved by its bones. */
  private wearCloth(vest: number, bag: number, now = false) {
    const [v2, b2] = this.side < 0 ? [vest || -1, bag || -1] : [vest ? 0 : -1, bag ? 0 : -1];
    this.vest.visible = v2 >= 0 || b2 >= 0;
    if (!this.vest.visible || !this.dress) return;
    const look = this.dress.look;
    const key = `${look},${v2},${b2},${this.lod},${this.side}`;
    if (key === this.cloth) return;
    const g = wornGeometry(() => this.K.avatar.torso(look), this.K.avatar.cut(look), v2, b2, clamp(this.lod, 0, 2), now);
    if (g === undefined) return;
    this.cloth = key;
    this.vest.material = this.K.gear[this.side < 0 ? 0 : 1 + this.side];
    this.vest.geometry = g ?? NONE;
  }
  /** 0 full detail, 1 for people a few dozen pixels tall, 2 for specks. */
  setLod(l: number) {
    if (l === this.lod) return;
    this.lod = l;
    if (this.dress) this.dress.mesh.geometry = this.dress.geo[Math.min(2, l)];
    if (this.gunId) this.gun.geometry = this.gunGeo(this.gunId);
    this.wornKind = [-1, -1, -1];
  }
  /** Builds every coarse mesh while loading, so nobody pays for it in the middle of a fight. */
  prepare() {
    if (this.dress) this.K.avatar.geometry(this.dress.look, true);
    this.wearCloth(1, 0, true);
    this.vest.visible = false;
    for (const l of [1, 2, 0]) {
      this.setLod(l);
      for (const id of GUN_IDS) this.gunGeo(id);
    }
  }
  private gunGeo(id: GunId) {
    const g = gunGeometry(id);
    return this.lod === 2 ? coarse(g, 0.06) : withShadow(coarse(g, this.lod ? 0.03 : 0.004), 0.06);
  }
  private shade = true;
  private shadeKit = true;
  /** Beyond the shadowed range a body only wastes the shadow pass. */
  setShadow(on: boolean, near = true) {
    if (on === this.shade && near === this.shadeKit) return;
    this.shade = on;
    this.shadeKit = near;
    for (const m of [...this.body, this.gun]) m.castShadow = on;
    // farther off the kit disappears inside the shadow of the body
    for (const m of [this.helmet, this.bag, this.vest]) m.castShadow = on && near;
  }
  private rag: Ragdoll | null = null;
  private push = new THREE.Vector3();
  private vel = new THREE.Vector3();
  /** Direction and strength of the blow that is about to put this body down. */
  hit(x: number, y: number, z: number) {
    this.push.set(x, y, z);
  }
  update(s: OperatorState, dt: number, near: boolean, close = true) {
    if (s.mode === 5 && this.K.ground && close && !this.first && (this.rag || !this.dead)) {
      this.setGun(null);
      if (!this.rag) {
        this.root.updateMatrixWorld(true);
        this.rag = new Ragdoll(this.B, this.K.ground, this.vel, this.push);
        this.push.set(0, 0, 0);
      }
      if (this.rag.asleep) return;
      this.rag.step(dt);
      this.rag.apply((x, y, t) => this.aim(x, y, t));
      this.gearUp(s);
      return;
    }
    this.rag = null;
    this.vel.set(s.vx, 0, s.vz);
    const init = this.first;
    const k = (r: number) => (init ? 1 : 1 - Math.exp(-r * dt));
    const speed = Math.hypot(s.vx, s.vz);
    const isDead = s.mode === 5;
    if (s.ride) s = { ...s, yaw: s.ride.yaw, vx: 0, vz: 0, pitch: 0 };
    if (init) {
      this.lastY = s.y;
      this.lastYaw = this.hipYaw = this.bodyYaw = s.yaw;
      this.lastV = speed;
    }
    this.vy += (clamp((s.y - this.lastY) / Math.max(dt, 0.004), -20, 12) - this.vy) * k(14);
    this.lastY = s.y;
    const to = (on: boolean, v: number, r: number) => v + ((on ? 1 : 0) - v) * k(r);
    const foot = !s.ride && !isDead;
    this.crouch = to(s.stance === 1 && foot && !s.swim && !s.sit, this.crouch, 9);
    this.prone = to(s.stance === 2 && foot && !s.swim, this.prone, 6);
    this.swim = to(s.swim && foot, this.swim, 5);
    this.air = to(foot && !s.grounded && !s.swim && Math.abs(this.vy) > 1.2, this.air, 11);
    this.dead += ((isDead ? 1 : 0) - this.dead) * (init ? 1 : isDead ? 1 - Math.exp(-7 * dt) : 1);
    const stowed = isDead || s.swim || !!s.ride || !!s.tiller || s.using || this.gesture?.n === 'throw' || (s.climb ?? -1) >= 0 || !!s.cocked;
    this.setGun(isDead || s.ride || s.tiller ? null : s.gun, s.att ?? 0);
    const armed = !!this.gunId && !stowed;
    const pistol = this.gunId === 'pt9';

    // --- where the hips point
    const fx = -Math.sin(s.yaw);
    const fz = -Math.cos(s.yaw);
    const fwd = speed > 0.3 ? (s.vx * fx + s.vz * fz) / speed : 1;
    const side = speed > 0.3 ? (s.vx * -fz + s.vz * fx) / speed : 0;
    const back = fwd < -0.25 && !s.swim;
    // a rifle is shot from a bladed stance: left shoulder forward, chest a third of the way to the right
    const blade = armed && !pistol && this.prone < 0.5 ? (s.ads ? -0.42 : -0.3) * (1 - 0.65 * clamp((speed - 4.8) / 1.4, 0, 1)) : 0;
    const moving = speed > 0.35;
    if (moving || this.prone > 0.3 || !foot) {
      const w = !moving ? 0 : s.swim ? Math.atan2(-side, fwd) : clamp(Math.atan2(-side * (back ? -1 : 1), Math.abs(fwd)), -1.15, 1.15) * (1 - this.prone);
      const goal = s.yaw + w + (Math.abs(side) < 0.4 ? blade * 0.3 : 0);
      this.hipYaw += angDiff(goal, this.hipYaw) * k(s.swim ? 4 : 9);
      this.turning = 0;
    } else {
      // standing: the feet stay put until the waist runs out, then step round
      const off = angDiff(s.yaw + blade * 0.55, this.hipYaw);
      if (Math.abs(off) > 0.8) this.turning = 1;
      if (this.turning) {
        this.hipYaw += clamp(off, -5.2 * dt, 5.2 * dt);
        if (Math.abs(off) < 0.06) this.turning = 0;
      }
    }
    // flat on the ground the body cannot spin on the spot: it is dragged round, boots last
    if (this.prone > 0.4 && foot && !s.swim) {
      const off = angDiff(s.yaw, this.bodyYaw);
      const swing = clamp(off, -2.3 * dt, 2.3 * dt);
      this.bodyYaw += swing;
      const over = angDiff(s.yaw, this.bodyYaw);
      if (Math.abs(over) > 0.85) this.bodyYaw = s.yaw - Math.sign(over) * 0.85;
      if (!moving) this.crawlT = (this.crawlT + Math.abs(swing) * 0.28) % 1;
      this.hipYaw = this.bodyYaw;
    } else this.bodyYaw = s.yaw;
    const legs = angDiff(this.hipYaw, s.yaw);

    const lp0 = this.prone;
    // --- legs: one shared stride, four gaits
    const sp = (moving && foot ? speed : this.turning && foot ? 1.1 : 0) / this.size;
    const go = clamp(sp / 0.9, 0, 1);
    const run = clamp((sp - 2.4) / 1.3, 0, 1);
    const spr = clamp((sp - 5.1) / 0.9, 0, 1);
    const cr = this.crouch;
    const st = (1 - this.swim) * (1 - this.air);
    const T: Record<Loop, number> = {
      idle: st * (1 - cr) * (1 - go * (1 - this.prone)), walk: st * (1 - cr) * go * (1 - run) * (1 - this.prone), jog: st * (1 - cr) * go * run * (1 - spr) * (1 - this.prone), sprint: st * (1 - cr) * go * spr * (1 - this.prone),
      crouch: st * cr * (1 - go), sneak: st * cr * go, swimIdle: this.swim * (1 - clamp(speed / 1.2, 0, 1)), swim: this.swim * clamp(speed / 1.2, 0, 1), air: this.air * (1 - this.swim), climb: 0,
    };
    const up = s.climb ?? -1;
    if (up >= 0) {
      for (const n of LOOPS) T[n] = 0;
      T.climb = 1;
    }
    let sum = 0;
    for (const n of LOOPS) sum += this.W[n] += (T[n] - this.W[n]) * k(up >= 0 || this.W.climb > 0.05 ? 18 : 12);
    // stride length grows with speed as well as cadence
    const G = this.K.gait;
    let rate = 0;
    let gw = 0;
    let vn = 0;
    for (const n of GAITS) {
      const w = this.W[n];
      rate += w * clamp(sp / PACE[n], 0.62, n === 'walk' ? 1.75 : n === 'sneak' ? 2.3 : 1.5) / G[n].dur;
      vn += w * G[n].v * G[n].dur;
      gw += w;
    }
    rate = gw > 0.01 ? rate / gw : 0;
    const warp = gw > 0.01 && rate > 0 && moving ? clamp(speed / ((vn / gw) * rate), 0.6, 1.9) : 1;
    const g0 = s.swim ? this.strokeT : lp0 > 0.3 ? this.crawlT : this.gait;
    this.gait = (this.gait + dt * rate * (back ? -1 : 1) + 1) % 1;
    if (s.swim) this.strokeT = (this.strokeT + dt * clamp(speed / 2.6, 0, 1)) % 1;
    // a foot comes down twice in every stride
    const g1 = s.swim ? this.strokeT : lp0 > 0.3 ? (this.crawlT + dt * speed * 1.05) % 1 : this.gait;
    if (Math.floor(g0 * 2) !== Math.floor(g1 * 2)) this.steps++;
    for (const n of LOOPS) {
      const ac = this.act[n];
      ac.setEffectiveWeight(this.W[n] / Math.max(0.001, sum));
      const g = G[n];
      if (n === 'climb') {
        ac.timeScale = 0;
        if (up >= 0) ac.time = Math.min(0.999, up) * ac.getClip().duration;
      } else if (g) {
        ac.timeScale = 0;
        ac.time = ((this.gait + g.at) % 1) * g.dur * 0.9999;
      } else ac.timeScale = n === 'swim' ? clamp(speed / 1.7, 0.7, 1.35) : n === 'swimIdle' ? 1.1 : 1;
    }
    // --- arms-only gestures
    if (s.cocked) this.gesture = { n: 'throw', t: Math.min(0.27, (this.gesture?.n === 'throw' ? this.gesture.t : 0) + dt), dur: 0.9 };
    else if (this.gesture && (this.gesture.t += dt) > this.gesture.dur) this.gesture = null;
    for (const n of OVER) {
      const ac = this.act[n];
      const on = n === 'drink' ? s.using && !isDead : this.gesture?.n === n;
      const w = (this.over[n] = to(!!on, this.over[n], 10));
      ac.setEffectiveWeight(w < 0.01 ? 0 : w * 9);
      const dur = ac.getClip().duration;
      if (n === 'drink') ac.time = w < 0.01 ? 0 : (0.5 - 0.5 * Math.cos(performance.now() * 0.0016)) * dur * 0.72;
      else if (this.gesture?.n === n) ac.time = Math.min(0.999, this.gesture.t / this.gesture.dur) * dur;
    }
    // the mixer only writes bones whose value changed, so hand it back the pose it left last time
    const L = (this.bones ??= Object.values(this.B).map((bn) => ({ bn, q: bn.quaternion.clone() })));
    if (!init) {
      for (const e2 of L) e2.bn.quaternion.copy(e2.q);
      this.B.Hips.position.copy(this.hipAt);
    }
    this.mixer.update(dt);
    for (const e2 of L) e2.q.copy(e2.bn.quaternion);
    this.hipAt.copy(this.B.Hips.position);
    this.phase += dt * speed * 2.4;

    this.root.position.set(s.x, s.y, s.z);
    this.root.rotation.y = this.prone > 0.4 ? this.bodyYaw : s.yaw;
    // the body leans into turns and into getting under way
    const turn = angDiff(s.yaw, this.lastYaw) / Math.max(dt, 0.004);
    this.lastYaw = s.yaw;
    const acc = (speed - this.lastV) / Math.max(dt, 0.004);
    this.lastV = speed;
    this.bank += (clamp(turn * speed * 0.011, -0.16, 0.16) * st * (1 - this.prone) - this.bank) * k(6);
    this.surge += (clamp(acc * 0.012, -0.12, 0.12) * (back ? -1 : 1) * st * (1 - this.prone) - this.surge) * k(7);
    // lying down or dying tilts the whole figure
    const tilt = -1.5 * this.prone - (isDead ? 1.52 * this.dead : 0);
    // a body lying down follows the ground under it, from the boots to the chin
    const flat = this.prone > 0.05 && close && !!this.K.ground && !isDead;
    let boots = 0;
    if (flat) {
      const bx = -Math.sin(this.root.rotation.y);
      const bz = -Math.cos(this.root.rotation.y);
      const G2 = (f: number, r: number) => clamp(this.K.ground!(s.x + bx * f - bz * r, s.z + bz * f + bx * r, s.y) - s.y, -0.7, 0.7);
      const h0 = G2(0.75, 0);
      const h1 = G2(-0.85, 0);
      this.slope += (clamp(Math.atan2(h0 - h1, 1.6), -0.6, 0.6) - this.slope) * k(8);
      this.roll += (clamp(Math.atan2(G2(0, 0.3) - G2(0, -0.3), 0.6), -0.5, 0.5) - this.roll) * k(8);
      boots = -Math.sin(this.slope) * 0.9;
    } else this.slope = this.roll = 0;
    this.pivot.rotation.set(tilt - this.surge + this.slope * this.prone, 0, this.bank + this.roll * this.prone);
    this.pivot.position.set(0, boots * this.prone + 0.10 * this.prone + 0.12 * this.dead + SWIM_Y * this.swim, 0.9 * this.prone + 0.8 * this.dead);
    this.model.rotation.y = FLIP + legs * (1 - this.prone);
    this.root.updateMatrixWorld(true);
    this.first = false;
    if (isDead) {
      this.gearUp(s);
      return;
    }
    if (!near && !this.crouch && !s.ride) {
      if (armed) this.placeGunFar(s);
      else if (this.gunId) this.sling();
      this.gearUp(s);
      return;
    }
    const B = this.B;
    if (s.ride) {
      this.ridePose(s, fx, fz);
      this.gearUp(s);
      return;
    }
    const right = V().set(-fz, 0, fx);
    const fwdV = V().set(fx, 0, fz);
    // --- feet: longer strides when needed, and the ground under each of them
    const plant = close && !!s.plant && !!this.K.ground && s.grounded && !s.swim && this.prone < 0.3;
    const lp = this.prone;
    // the clips stand astride and bounce like a jump rope; both are taken back to what a person carrying a load does
    const stand = !s.sit ? (this.W.idle / Math.max(0.001, sum)) * (armed ? 1 : 0.5) : 0;
    const [jw, sw] = [this.W.jog / Math.max(0.001, sum), this.W.sprint / Math.max(0.001, sum)];
    const trot = s.sit ? 0 : jw + sw;
    const by = this.root.rotation.y;
    const bodyR = V().set(Math.cos(by), 0, -Math.sin(by));
    const bodyF = V().set(-Math.sin(by), 0, -Math.cos(by));
    if (lp > 0.02) this.crawl(bodyR, bodyF, s, speed, back, dt);
    else if (close && (plant || stand > 0.05 || trot > 0.05 || Math.abs(warp - 1) > 0.05) && this.air < 0.5 && !s.swim) {
      const fl = B.LeftFoot.getWorldPosition(V());
      const fr = B.RightFoot.getWorldPosition(V());
      const h = B.Hips.getWorldPosition(V());
      if (moving) {
        const mx = s.vx / speed;
        const mz = s.vz / speed;
        for (const f of [fl, fr]) {
          const along = (f.x - h.x) * mx + (f.z - h.z) * mz;
          f.x += mx * along * (warp - 1);
          f.z += mz * along * (warp - 1);
        }
      }
      if (stand > 0.05) {
        // left foot a little ahead, the weight over the front leg when aiming
        const hx = Math.cos(this.hipYaw);
        const hz = -Math.sin(this.hipYaw);
        const base = 0.124 * this.size;
        const step = (armed && !pistol ? (s.ads ? 0.19 : 0.16) : 0.05) * this.size;
        for (const [f, sg] of [[fl, -1], [fr, 1]] as const) {
          f.x = lerp(f.x, h.x + sg * (hx * base - hz * step), 0.8 * stand);
          f.z = lerp(f.z, h.z + sg * (hz * base + hx * step), 0.8 * stand);
        }
        h.y += (armed ? (s.ads ? 0.006 : 0.016) : 0.012) * stand * this.size; // legs closer together stand taller
      }
      if (trot > 0.05) {
        const mean = (G.jog.hip * jw + G.sprint.hip * sw) / trot;
        const u = this.model.scale.y * this.size;
        const off = (h.y - this.root.position.y) / u - mean;
        h.y += (-off * (0.62 * jw + 0.40 * sw) + 0.014 * trot) * u;
      }
      const lift = (f: THREE.Vector3) => (plant ? clamp(this.K.ground!(f.x, f.z, s.y) - s.y, -0.5, 0.5) : 0);
      this.gl += (lift(fl) - this.gl) * k(16);
      this.gr += (lift(fr) - this.gr) * k(16);
      h.y += Math.min(0, this.gl, this.gr) + Math.max(0, Math.min(this.gl, this.gr)) - 0.05 * Math.max(0, warp - 1);
      B.Hips.parent!.worldToLocal(h);
      B.Hips.position.copy(h);
      const ql = B.LeftFoot.getWorldQuaternion(new THREE.Quaternion());
      const qr = B.RightFoot.getWorldQuaternion(new THREE.Quaternion());
      B.Hips.updateMatrixWorld(true);
      fl.y += this.gl;
      fr.y += this.gr;
      const hy = this.hipYaw;
      const kp = V();
      for (const [sd, f, q, sg] of [['Left', fl, ql, -1], ['Right', fr, qr, 1]] as const) {
        kp.set(-Math.sin(hy), 0.2, -Math.cos(hy)).addScaledVector(t1.set(Math.cos(hy), 0, -Math.sin(hy)), sg * (0.08 + 0.3 * cr));
        this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', f, kp);
        this.turnTo(sd + 'Foot', q);
      }
    } else this.gl = this.gr = 0;
    if (s.sit) this.seat(s.sit);
    // --- spine: turn the chest from the hips to the aim, share the pitch
    const px = lp > 0.5 ? 0 : clamp(s.pitch, -1.1, 1.1) * (1 - this.swim);
    this.lean += ((s.lean ?? 0) - this.lean) * k(11);
    if (!s.swim) {
      const lean = armed ? (s.ads ? 0.12 * (1 - cr) : 0.05) + 0.09 * run * go * (1 - spr * 1.6) - 0.2 * cr : 0;
      const twist = (blade - legs) * (1 - lp);
      SPINE.forEach((n, i) => {
        this.spin(n, UP, twist * [0.26, 0.34, 0.40][i]);
        this.spin(n, right, (px * 0.7 - lean) * [0.28, 0.34, 0.38][i]);
        if (Math.abs(this.lean) > 0.01) this.spin(n, fwdV, (this.lean * 0.62) / 3);
      });
      // arms that carry a rifle do not swing: the shoulders keep their line while the hips turn under them
      if (armed && lp < 0.5) {
        B.LeftArm.getWorldPosition(b);
        B.RightArm.getWorldPosition(a);
        const off = clamp(angDiff(s.yaw + blade, Math.atan2(b.z - a.z, a.x - b.x)), -0.9, 0.9) * (moving ? 0.8 * go : 0) * (1 - lp);
        this.spin('Spine1', UP, off * 0.5);
        this.spin('Spine2', UP, off * 0.5);
      }
    }
    if (lp > 0.3) {
      // chest up on the elbows, eyes ahead
      const th = this.crawlT * Math.PI * 2;
      const work = clamp(speed / 0.6, 0, 1) * lp;
      for (const [n, r] of [['Spine', 0.03], ['Spine1', 0.08], ['Spine2', 0.12], ['Neck', 0.45], ['Head', 0.42 + clamp(s.pitch, -0.3, 0.6) * 0.5]] as const) this.spin(n, bodyR, r * lp);
      // the leading shoulder reaches and dips, the head stays on the target
      this.spin('Spine1', bodyF, Math.sin(th) * 0.11 * work);
      this.spin('Spine2', UP, Math.sin(th) * 0.17 * work);
      this.spin('Neck', UP, -Math.sin(th) * 0.12 * work + angDiff(s.yaw, by) * 0.4);
      this.spin('Head', UP, angDiff(s.yaw, by) * 0.6);
    } else if (this.swim > 0.4) this.spin('Head', right, 0.35 * clamp(speed / 1.2, 0, 1));
    else {
      // the head looks where the gun points: square to the target, cheek on the stock when aiming
      const cheek = armed && !pistol && s.ads ? 1 : 0;
      for (const [n, w] of [['Neck', 0.45], ['Head', 0.55]] as const) {
        this.spin(n, UP, (-blade + (s.gaze ?? 0)) * w);
        this.spin(n, right, px * 0.28 * w - cheek * 0.10 * w);
        if (cheek) this.spin(n, fwdV, 0.2 * w);
      }
    }
    // spent lungs: bent forward, chest and shoulders pumping
    const gasp = s.tired ?? 0;
    if (gasp > 0.02 && lp < 0.3 && !s.swim) {
      const b2 = Math.sin(performance.now() * 0.0066 + this.root.id);
      const calm = 1 - spr * 0.6;
      this.spin('Spine', right, -gasp * (0.07 + 0.02 * b2) * calm);
      this.spin('Spine2', right, gasp * 0.045 * b2 * calm);
      this.spin('LeftShoulder', fwdV, -gasp * (0.05 + 0.05 * b2) * calm);
      this.spin('RightShoulder', fwdV, gasp * (0.05 + 0.05 * b2) * calm);
      this.spin('Neck', right, -gasp * 0.05 * b2);
    }
    // a bad leg: the trunk throws itself over the good one and sinks on the other
    this.lame += ((s.limp && !s.swim && lp < 0.4 ? clamp(speed / 2, 0, 1) : 0) - this.lame) * (1 - Math.exp(-6 * dt));
    if (this.lame > 0.02) {
      const w = Math.max(0, Math.sin(this.gait * Math.PI * 2));
      this.spin('Spine', fwdV, this.lame * (w * 0.17 - 0.03));
      this.spin('Spine', right, -this.lame * (0.07 + w * 0.08));
      this.spin('Neck', fwdV, -this.lame * w * 0.1);
    }
    // a round has just landed
    const jl = this.jolt.length();
    if (jl > 0.01) {
      const ax = t1.set(this.jolt.z / jl, 0, -this.jolt.x / jl).clone();
      this.spin('Spine1', ax, jl * 0.16);
      this.spin('Spine2', ax, jl * 0.2);
      this.spin('Head', ax, -jl * 0.14);
      this.jolt.multiplyScalar(Math.exp(-8 * dt));
    }
    // --- arms
    if (this.zed >= 0 && !s.swim && lp < 0.4) this.shamble(s, dt, right, fwdV, speed);
    else if (armed) this.holdGun(s, dt, run * go, right, blade);
    else {
      if (this.gunId) this.sling();
      if (s.tiller) this.ik('RightArm', 'RightForeArm', 'RightHand', V().set(s.tiller.x, s.tiller.y, s.tiller.z), V().copy(right).add(t1.set(-fx * 0.6, -0.4, -fz * 0.6)));
      else if (lp > 0.4 && !s.using) {
        // crawling without a gun: forearms reach out in turn
        for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
          B[sd + 'Arm'].getWorldPosition(a);
          const r = Math.sin(this.crawlT * Math.PI * 2 + (sg > 0 ? Math.PI : 0)) * clamp(speed, 0, 1);
          const tgt = V().copy(a).addScaledVector(bodyR, sg * 0.04).addScaledVector(bodyF, 0.3 + r * 0.2);
          tgt.y = this.root.position.y + 0.05 + Math.max(0, r) * 0.05;
          this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', tgt, V().copy(bodyR).multiplyScalar(sg).addScaledVector(UP, -0.6));
        }
      }
    }
    this.gearUp(s);
  }

  /** Turns a bone about a world axis without moving where it is attached. */
  private spin(n: string, axis: THREE.Vector3, r: number) {
    if (Math.abs(r) < 0.0005) return;
    const bn = this.B[n];
    bn.getWorldQuaternion(q2).premultiply(q1.setFromAxisAngle(axis, r));
    this.turnTo(n, q2);
  }
  private turnTo(n: string, world: THREE.Quaternion) {
    const bn = this.B[n];
    bn.parent!.getWorldQuaternion(q1).invert();
    bn.quaternion.copy(q1.multiply(world));
    bn.updateMatrixWorld(true);
  }

  /** On the belly: legs spread and flat, and when moving one knee is drawn up after the other. */
  private crawl(right: THREE.Vector3, fwd: THREE.Vector3, s: OperatorState, speed: number, back: boolean, dt: number) {
    const B = this.B;
    const w = this.prone;
    const go = clamp(speed / 0.7, 0, 1);
    this.crawlT = (this.crawlT + dt * speed * 1.05 * (back ? -1 : 1) + 1) % 1;
    const th = this.crawlT * Math.PI * 2;
    const y0 = this.root.position.y;
    const floor = (p: THREE.Vector3) => (this.K.ground ? y0 + clamp(this.K.ground(p.x, p.z, s.y) - s.y, -0.7, 0.7) : y0);
    // hips rock over the knee that pushes and swing like a lizard's
    this.spin('Hips', fwd, Math.sin(th) * 0.17 * go * w);
    this.spin('Hips', UP, Math.cos(th) * 0.12 * go * w);
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      const pull = Math.max(0, Math.sin(th + (sg > 0 ? Math.PI : 0))) * go;
      B[sd + 'Foot'].getWorldPosition(b);
      B[sd + 'UpLeg'].getWorldPosition(a);
      const tgt = V().copy(a).addScaledVector(fwd, -0.86 + pull * 0.5).addScaledVector(right, sg * (0.17 + pull * 0.16));
      tgt.y = floor(tgt) + 0.09 + pull * 0.03;
      tgt.lerp(b, 1 - w);
      this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', tgt, V().copy(right).multiplyScalar(sg).addScaledVector(UP, -0.12));
      // toes point back and outwards
      const f = B[sd + 'Foot'];
      f.getWorldPosition(a);
      B[sd + 'ToeBase'].getWorldPosition(b);
      this.aim(f, B[sd + 'ToeBase'], V().copy(a).addScaledVector(fwd, -0.1).addScaledVector(right, sg * 0.09).addScaledVector(UP, -0.05).lerp(b, 1 - w));
    }
  }

  /** Weapon slung across the back while both hands are busy. */
  private sling() {
    const sp = this.B.Spine2;
    sp.getWorldQuaternion(q2);
    sp.getWorldPosition(a);
    const pack = this.bag.visible;
    a.add(t1.set(pack ? 0.2 : 0.02, 0.2, pack ? -0.2 : -0.19).applyQuaternion(q2));
    this.gun.position.copy(this.root.worldToLocal(a));
    // muzzle down, lying on its side, a little across the spine
    q2.multiply(q1.setFromAxisAngle(t1.set(0, 0, 1), pack ? 0.08 : 0.42)).multiply(q1.setFromAxisAngle(t1.set(1, 0, 0), -Math.PI / 2)).multiply(q1.setFromAxisAngle(t1.set(0, 0, 1), Math.PI / 2));
    this.root.getWorldQuaternion(q1).invert();
    this.gun.quaternion.copy(q1.multiply(q2));
  }

  /** Hips on a cushion, knees ahead, feet on the boards; the upper body stays free to look round and shoot. */
  private seat(q: Sit) {
    const B = this.B;
    const w = q.yaw + clamp(angDiff(this.hipYaw, q.yaw), -0.8, 0.8);
    const f = V().set(-Math.sin(w), 0, -Math.cos(w));
    const r = V().set(Math.cos(w), 0, -Math.sin(w));
    const at = (x: number, y: number, z: number) => V().copy(this.root.position).addScaledVector(r, x).addScaledVector(f, z).addScaledVector(UP, y);
    const h = at(0, q.h, -0.04);
    B.Hips.parent!.worldToLocal(h);
    B.Hips.position.copy(h);
    B.Hips.updateMatrixWorld(true);
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', at(sg * q.w, q.y, q.feet), V().copy(f).addScaledVector(UP, 0.7).addScaledVector(r, sg * 0.25));
  }

  /** Seated on the bike: hips on the saddle, feet on the pegs, both hands on the grips. */
  private ridePose(s: OperatorState, fx: number, fz: number) {
    const B = this.B;
    const right = V().set(-fz, 0, fx);
    const at = (r: number, y: number, f: number) => V().copy(this.root.position).addScaledVector(right, r).add(t1.set(fx * f, y, fz * f));
    const m = VEHICLES[s.ride!.type].helm;
    const h = at(0, m ? m.hip[0] : 0.66, m ? m.hip[1] : -0.12);
    B.Hips.parent!.worldToLocal(h);
    B.Hips.position.copy(h);
    B.Hips.updateMatrixWorld(true);
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', m ? at(sg * m.foot[0], m.foot[1], m.foot[2]) : at(sg * 0.19, 0.19, 0.06), V().set(fx, 0.35, fz).addScaledVector(right, sg * 0.35));
    for (const n of ['Spine', 'Spine1', 'Spine2']) {
      const bn = B[n];
      bn.getWorldQuaternion(q2);
      q2.premultiply(q1.setFromAxisAngle(right, -0.07));
      bn.parent!.getWorldQuaternion(q1).invert();
      bn.quaternion.copy(q1.multiply(q2));
      bn.updateMatrixWorld(true);
    }
    const st = s.ride!.steer * 0.12;
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', m ? at(sg * m.hand[0], m.hand[1], m.hand[2] - sg * st) : at(sg * 0.31, 0.885, 0.44 - sg * st), V().copy(right).multiplyScalar(sg * 0.8).add(t1.set(0, -0.6, 0)));
      const ax = this.K.axes;
      this.hand(sd + 'Hand', sd === 'Left' ? ax.lf : ax.rf, sd === 'Left' ? ax.lp : ax.rp, V().set(fx, -0.35, fz), V().set(fx * -0.35, -1, fz * -0.35));
      for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) B[`${sd}Hand${f}${i}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 0.95);
    }
  }

  private gearUp(s: OperatorState) {
    const B = this.B;
    if (this.dress && this.dress.helmet !== !!s.helmet) {
      // hats and hair make room for a helmet
      this.dress.helmet = !!s.helmet;
      this.dress.geo = this.K.avatar.geometry(this.dress.look, this.dress.helmet);
      this.dress.mesh.geometry = this.dress.geo[Math.min(2, Math.max(0, this.lod))];
    }
    this.wearCloth(s.vest, s.bag);
    this.fist(s);
    if (s.helmet) {
      this.helmet.visible = true;
      this.wear(1, this.helmet, this.K.helmetGeo, s.helmet);
      B.Head.getWorldQuaternion(q1);
      B.Head.getWorldPosition(a);
      // a helmet covers the ears, a hard hat sits on the forehead
      const hk = this.side < 0 ? s.helmet : 0;
      a.add(t1.set(0, [0.11, 0.108, 0.11, 0.112][hk], 0.016).applyQuaternion(q1));
      this.helmet.scale.setScalar([0.87, 0.9, 0.87, 0.86][hk]);
      this.root.worldToLocal(a);
      this.helmet.position.copy(a);
      this.root.getWorldQuaternion(q2).invert();
      this.helmet.quaternion.copy(q2.multiply(q1));
    } else this.helmet.visible = false;
    if (s.bag) {
      this.bag.visible = true;
      this.wear(2, this.bag, this.K.bagGeo, s.bag);
      const k = [0.86, 0.82, 0.86, 0.92][s.bag] ?? 0.86;
      // lies against the middle of the back, where the cloth follows both joints, not only the upper one
      const S = this.K.avatar.body(this.dress!.look).scale;
      const bone = this.vest.skeleton;
      const names = this.K.avatar.D.meta.bones;
      const mid = wornBack(() => this.K.avatar.torso(this.dress!.look), this.K.avatar.cut(this.dress!.look));
      const deep = [0.073, 0.05, 0.073, 0.125][s.bag] + (s.vest ? 0.022 : 0.004);
      B.Spine2.updateWorldMatrix(true, false);
      a.set(0, 0, 0);
      for (const n of ['Spine1', 'Spine2']) {
        const i = names.indexOf(n);
        t1.set(0, mid[0], mid[1] + deep / S).applyMatrix4(bone.boneInverses[i]).applyMatrix4(bone.bones[i].matrixWorld);
        a.addScaledVector(t1, 0.5);
      }
      B.Spine1.getWorldQuaternion(q1);
      B.Spine2.getWorldQuaternion(q2);
      q1.slerp(q2, 0.5);
      q1.multiply(q2.setFromAxisAngle(t1.set(1, 0, 0), mid[2]));
      this.root.worldToLocal(a);
      this.bag.position.copy(a);
      this.bag.scale.setScalar(k);
      this.root.getWorldQuaternion(q2).invert();
      this.bag.quaternion.copy(q2.multiply(q1));
    } else this.bag.visible = false;
  }

  private toolMesh: THREE.Mesh | null = null;
  /** A tool sits across the palm, its head past the thumb. */
  private fist(s: OperatorState) {
    const on = !!s.mel && !this.gunId && s.mode === 4 && !s.swim && !s.ride && !s.using;
    if (!on) {
      if (this.toolMesh) this.toolMesh.visible = false;
      return;
    }
    const m = (this.toolMesh ??= (() => {
      const q = new THREE.Mesh(new THREE.BufferGeometry(), this.gun.material);
      q.castShadow = true;
      this.root.add(q);
      return q;
    })());
    m.visible = true;
    m.geometry = toolGeometry(s.mel!);
    const h = this.B.RightHand;
    h.updateWorldMatrix(true, false);
    h.getWorldQuaternion(q1);
    const f = t1.copy(this.K.axes.rf).applyQuaternion(q1).normalize();
    const p = t2.copy(this.K.axes.rp).applyQuaternion(q1).normalize();
    const y = V().crossVectors(f, p).normalize();
    const x = V().copy(f);
    const zz = V().crossVectors(x, y);
    h.getWorldPosition(a).addScaledVector(f, 0.085).addScaledVector(p, 0.026);
    m.position.copy(this.root.worldToLocal(a));
    q2.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, zz));
    this.root.getWorldQuaternion(q1).invert();
    m.quaternion.copy(q1.multiply(q2));
    for (const n of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) this.B[`RightHand${n}${i}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 1.15);
  }

  private placeGunFar(s: OperatorState) {
    if (!this.gunId) return;
    this.gun.position.set(0.12, 1.32 * (1 - this.prone) + 0.3 * this.prone, -0.3 - this.prone * 0.4);
    this.gun.rotation.set(s.pitch, 0, 0);
    this.muzzle.copy(this.gun.position).add(t1.set(0, 0, -0.7)).applyMatrix4(this.root.matrixWorld);
  }

  private holdGun(s: OperatorState, dt: number, run: number, right: THREE.Vector3, blade: number) {
    const B = this.B;
    const K = this.K;
    const id = this.gunId!;
    const pistol = id === 'pt9';
    this.recoil *= Math.exp(-13 * dt);
    const flat = this.prone;
    const sp = Math.hypot(s.vx, s.vz);
    this.cradle += ((flat > 0.6 && sp > 0.22 && !s.ads && this.recoil < 0.1 && !s.reloading ? 1 : 0) - this.cradle) * (1 - Math.exp(-8 * dt));
    const lowT = flat > 0.5 || s.ads ? 0 : s.rest ? 1.22 : clamp(0.3 + run * 0.62, 0, 1);
    this.low += ((this.recoil > 0.15 ? 0 : lowT) - this.low) * (1 - Math.exp(-(this.recoil > 0.15 ? 30 : 9) * dt));
    const low = this.low;
    if (s.reloading) this.rlT = this.rlT < 0 ? 0 : this.rlT + (dt * 1000) / GUNS[id].reload;
    else this.rlT = -1;
    const r = s.reloading ? clamp(this.rlT, 0, 1) : 0;
    const step = (x: number, y: number) => THREE.MathUtils.smoothstep(r, x, y);
    const rl = step(0, 0.12) - step(0.88, 1);
    // the weapon swings with the stride: twice per cycle up and down, once from side to side
    const th = this.gait * Math.PI * 2;
    const sway = Math.sin(th) * run * low;
    const bob = Math.cos(th * 2) * run;
    const breath = Math.sin(performance.now() * 0.0013 + this.root.id) * (1 - run);
    const pitch = clamp(s.pitch, -1.2, 1.2);
    eul.set(pitch * (1 - low * 0.6) - low * (pistol ? 0.5 : 0.52) + rl * 0.32 + this.recoil * 0.05 + breath * 0.008 * (1 - flat) + bob * 0.03 * low, s.yaw + low * (pistol ? 0.1 : 0.74) + sway * 0.12, rl * -0.42 + low * 0.16 + sway * 0.08);
    qa.setFromEuler(eul);
    qg.setFromEuler(eul.set(pitch * (1 - flat * 0.4), s.yaw, 0));
    B.RightArm.getWorldPosition(a);
    B.LeftArm.getWorldPosition(b);
    const chest = c.addVectors(a, b).multiplyScalar(0.5).clone();
    const G = V();
    if (pistol) G.copy(chest).add(t1.set(0.05, 0.04 - low * 0.24, -0.44 + low * 0.12 + this.recoil * 0.03).applyQuaternion(qg));
    else {
      // butt in the pocket of the right shoulder, wherever the stride has carried it
      const k2 = 0.62;
      const sh = V().copy(a).lerp(chest, 0.28);
      const sq = V().copy(chest).add(t1.set(0.13, 0, -0.02).applyQuaternion(qg));
      sh.lerp(sq, 1 - k2);
      G.copy(sh).add(t1.set(0.015 - low * 0.05, 0.055 - low * 0.20 + bob * 0.014 * low, -0.235 - low * 0.03 + this.recoil * 0.04).applyQuaternion(qg));
      G.y = lerp(G.y, this.root.position.y + 0.3, flat);
    }
    if (this.cradle > 0.01 && !pistol) {
      // on the move the rifle lies across both forearms and is walked forward, one end after the other
      const w = Math.sin(this.crawlT * Math.PI * 2);
      const by = this.root.rotation.y;
      const fw = t1.set(-Math.sin(by), 0, -Math.cos(by));
      const C = V().copy(chest).addScaledVector(fw, 0.27 + 0.1 * w).addScaledVector(t2.set(Math.cos(by), 0, -Math.sin(by)), 0.17);
      C.y = (K.ground ? this.root.position.y + clamp(K.ground(C.x, C.z, s.y) - s.y, -0.7, 0.7) : this.root.position.y) + 0.15 + 0.035 * Math.abs(Math.cos(this.crawlT * Math.PI * 2));
      G.lerp(C, this.cradle);
      qa.slerp(q1.setFromEuler(eul.set(0.06, by + 1.12 + 0.42 * w, -0.35)), this.cradle);
    }
    const an = GUN_ANCHOR[id];
    const fl = V().set(0.66, 0.16, -0.73).applyQuaternion(qa).normalize();
    // the palm under the fore-end, fingers across it and up the far side
    const hold = (out: THREE.Vector3) => out.set(an.l[0], an.l[1] - (pistol ? 0.03 : 0.034), an.l[2]).applyQuaternion(qa).add(G).addScaledVector(fl, -0.088 + this.reach[1]);
    // both hands reach it: the weapon comes to the arm that would fall short
    if (!s.reloading && this.cradle < 0.05) {
      const len = b.distanceTo(B.LeftForeArm.getWorldPosition(t1)) + t1.distanceTo(B.LeftHand.getWorldPosition(t2));
      const need = hold(t2).sub(b);
      const gap = need.length() - len * 0.97;
      if (gap > 0) G.addScaledVector(need.normalize(), -Math.min(gap, 0.22));
    }
    this.gun.position.copy(G);
    this.root.worldToLocal(this.gun.position);
    this.root.getWorldQuaternion(q2).invert();
    this.gun.quaternion.copy(q2.multiply(qa));
    this.muzzle.copy(muzzleOf(id, this.att, t1)).applyQuaternion(qa).add(G);
    const wrist = (p: [number, number, number], ox: number, oy: number, oz: number) => V().set(p[0] + ox, p[1] + oy, p[2] + oz).applyQuaternion(qa).add(G);
    const dn = V().set(0, -1, 0);
    const pr = V().copy(right).multiplyScalar(0.62 + flat * 0.4).addScaledVector(dn, 0.9);
    const pl = V().copy(right).multiplyScalar(-0.35 - flat * 0.4).addScaledVector(dn, 1);
    const fr = V().set(-0.12, 0.28, -0.95).applyQuaternion(qa);
    this.ik('RightArm', 'RightForeArm', 'RightHand', wrist(an.r, 0.022, -0.035, 0.075).addScaledVector(fr, this.reach[0]), pr);
    this.hand('RightHand', K.axes.rf, K.axes.rp, fr, V().set(-1, -0.1, 0.12).applyQuaternion(qa));
    // left hand: hold the fore-end, or follow the magazine down to the belt and back, then the bolt
    const L = hold(V());
    if (rl > 0.01) {
      const mag = wrist([0, -0.15, an.r[2] - 0.13], -0.03, -0.05, 0.07);
      const belt = B.Hips.getWorldPosition(V()).addScaledVector(right, -0.2).add(t1.set(-Math.sin(s.yaw + blade) * 0.12, 0.1, -Math.cos(s.yaw + blade) * 0.12));
      const bolt = wrist([-0.05, 0.03, an.r[2] - 0.08], -0.03, -0.02, 0.07);
      L.lerp(mag, step(0.02, 0.14)).lerp(belt, step(0.2, 0.36) - step(0.42, 0.6)).lerp(bolt, step(0.68, 0.78) - step(0.86, 0.94));
      if (r > 0.9) L.lerp(hold(V()), step(0.9, 1));
    }
    this.ik('LeftArm', 'LeftForeArm', 'LeftHand', L, pl);
    this.hand('LeftHand', K.axes.lf, K.axes.lp, fl, V().set(-0.12, 0.98, 0.10).applyQuaternion(qa));
    for (const sd of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) {
      const bn = B[`${sd}Hand${f}${i}`];
      if (bn) bn.quaternion.setFromAxisAngle(t1.set(0, 0, 1), sd === 'Right' ? (f === 'Index' ? 0.55 : 1.0) : [0.62, 1.05, 0.72][i - 1]);
    }
  }

  dispose() {
    this.mixer.stopAllAction();
    this.body.forEach((b2) => b2.skeleton.dispose());
    this.root.removeFromParent();
  }
}
export { angDiff };
