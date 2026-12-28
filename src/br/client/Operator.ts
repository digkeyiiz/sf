import * as THREE from 'three';
import { Ragdoll } from './ragdoll';
import { castCoarse, coarse, withShadow } from './lod';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import type { BrAssets } from './assets';
import { GUN_ANCHOR, gunGeometry, gunMaterial, muzzleOf, patchGun, worldParts } from './guns';
import { GunAuraFx, tickAuraTime } from './gunAura';
import { GUNS, GUN_IDS, type GunId, type MeleeId } from '../shared/items';
import { bagGeometry, farHelmet, helmetGeometry } from './gear';
import { wornBack, wornGeometry } from './worn';
import { toolGeometry } from './tools';
import { angDiff, clamp, lerp } from '../shared/rng';
import { FINISHES, readLook, sideLook, type Look } from '../shared/avatar';
import { AvatarKit } from './avatar';
import { aimBone, reachLimb, turnHand } from './limb';
import { Stride, cadence, type Frame } from './stride';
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
  /** hands on the bars of a motorcycle, sidecar, or tuk-tuk; pitch/roll align the rider with a tilted machine */
  ride?: {
    yaw: number;
    pitch?: number;
    roll?: number;
    steer: number;
    speed?: number;
    accel?: number;
    type: number;
    leftGrip?: { x: number; y: number; z: number };
    rightGrip?: { x: number; y: number; z: number };
  } | null;
  /** on a passenger's bench or pillion */
  sit?: Sit | null;
  /** world point of a tiller held behind the back, with optional boat motion for skipper lean */
  tiller?: { x: number; y: number; z: number; steer?: number; roll?: number; pitch?: number; yaw?: number } | null;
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
  /** by finish & aura */
  private guns = new Map<string, THREE.MeshStandardMaterial>();
  gunMat(look: Look): THREE.MeshStandardMaterial {
    const a = readLook(look);
    const id = FINISHES[a.gun].id;
    const key = `${id}:${a.aura}`;
    let m = this.guns.get(key);
    if (!m) {
      this.guns.set(key, (m = gunMaterial()));
      this.adopt(m);
      patchGun(m, id, a.aura);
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

/** what the running clips throw about and a real runner keeps quiet */
const TRUNK = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder'];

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
  /** -1 turning left (+yaw), +1 turning right (-yaw) */
  private turnDir = 0;
  /** 0..1 phase-locked foot-step cycle during turn-in-place */
  private turnPhase = 0;
  /** 0..1 smoothed blend weight of turn-in-place footwork */
  private turnStep = 0;
  /** smoothed yaw angular velocity (rad/s) for anticipatory head lead */
  private turnVel = 0;
  private low = 1;
  private crouch = 0;
  private gl = 0; // foot offsets on uneven ground
  private gr = 0;
  private glp = 0; // foot ankle pitch on sloped terrain
  private grp = 0;
  private glr = 0; // foot ankle roll on sloped terrain
  private grr = 0;
  private prone = 0;
  private pronePrev = 0;
  private proneVel = 0;
  private swim = 0;
  private air = 0;
  private lastY = 0;
  private vy = 0;
  private wasGround = true;
  private landY = 0;
  private landV = 0;
  /** spring-damped vertical settle for crouch catch, stand rise, and hard-stop braking */
  private stanceDip = 0;
  private stanceDipV = 0;
  private lastStance: 0 | 1 | 2 = 0;
  private bank = 0;
  private surge = 0;
  private accF = 0;
  private accR = 0;
  private lastVx = 0;
  private lastVz = 0;
  private lastV = 0;
  private lastYaw = 0;
  private dead = 0;
  private crouchPrev = 0;
  private crouchVel = 0;
  private isFemale = false;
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
  private gazeNow = 0;
  private rlT = -1;
  private gesture: { n: Over; t: number; dur: number } | null = null;
  private bones: Array<{ bn: THREE.Bone; q: THREE.Quaternion }> | null = null;
  private hipAt = new THREE.Vector3();
  muzzle = new THREE.Vector3();
  first = true;
  /** walking and running worked out from measurements of people; the clips keep the arms, the crouch and everything else */
  private stride = new Stride();
  private frame!: Frame;
  /** bones as they stand in the rest pose: turned with the model for the feet, in their own frame for the trunk */
  private rest: Record<string, THREE.Quaternion> = {};
  /** 0 walking, 1 running */
  private runK = 0;
  /** the way the legs go */
  private wayX = 0;
  private wayZ = -1;
  private grade = 0;
  /** speed the legs have reached: they take a moment to pick up and to run out */
  private pace = 0;
  /** upper body thrown back by the rounds it fires */
  private shove = 0;
  private shoveV = 0;
  /** the foot that carries the weight when the body stops: the other one comes in first */
  private rear = 0;
  /** height and tilt of the ground each foot left, stands on or is coming down to */
  private spot = [0, 1].map(() => ({ y: NaN, from: 0, p: 0, r: 0, ox: 0, oy: 0, seen: false }));
  private sag = 0;
  private gy = 0;
  private feet = [NaN, 0, 0, 0];
  private up = [0, 0];
  /** where each foot stands, and how far that is from where the stride would have it */
  private lock = [0, 1].map(() => ({ down: false, x: 0, z: 0, ox: 0, oz: 0 }));
  /** hysteresis for backward locomotion so diagonal strafing never flips stride 180 deg in one frame */
  private backWalk = false;
  /** 0..1 motorcycle left foot-down blend when stopped/idling */
  private footDown = 0;
  /** smoothed vehicle pitch & roll applied to pivot in root local frame */
  private vehPitch = 0;
  private vehRoll = 0;
  /** smoothed upper-body cornering lean, forward tuck, and look-into-turn yaw while riding */
  private rideLean = 0;
  private rideTuck = 0;
  private rideHeadYaw = 0;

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
  private dress: { mesh: THREE.SkinnedMesh; look: Look; helmet: boolean; geo: THREE.BufferGeometry[] } | null = null;
  /** how much shorter these hands are than the gloves the grip was measured with */
  private reach: [number, number] = [0, 0];
  /** which kind of infected this is, -1 for people */
  private size = 1;
  private auraIdx = 0;
  private auraFx: GunAuraFx | null = null;
  constructor(private K: OperatorKit, look: Look, private zed = -1) {
    this.isFemale = zed < 0 && readLook(look).sex === 1;
    this.auraIdx = zed < 0 ? readLook(look).aura : 0;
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
    if (zed < 0) this.measureFrame();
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
    if (this.auraIdx > 0) {
      this.auraFx = new GunAuraFx(false);
      this.auraFx.setAura(this.auraIdx);
      this.gun.add(this.auraFx.group);
    }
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
    this.thrift();
  }

  /** the skeleton's world matrices are current: every turn of a bone below refreshes what hangs from it */
  private fresh = false;
  /** a pose is being worked out: fingers wait for the end of it */
  private busy = false;
  /** posed since the scene last took the matrices over */
  private posed = true;
  /**
   * Fifty skeletons of seventy joints: three.js would work out each joint again for the scene on every frame, and all
   * of its parents again whenever anybody asks where a hand is. Both are skipped while the answer cannot have changed.
   */
  private thrift() {
    const up = THREE.Object3D.prototype.updateWorldMatrix;
    const down = THREE.Object3D.prototype.updateMatrixWorld;
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const op = this;
    const lazy = function (this: THREE.Object3D, parents: boolean, children: boolean) {
      if (!op.fresh || children) up.call(this, parents, children);
    };
    for (const o of [this.root, this.pivot, this.model, ...Object.values(this.B)]) o.updateWorldMatrix = lazy;
    for (let o = this.B.Hips.parent; o && o !== this.model; o = o.parent) o.updateWorldMatrix = lazy;
    for (const sd of ['LeftHand', 'RightHand']) {
      const h = this.B[sd];
      h.updateMatrixWorld = (force) => {
        if (!op.busy) return down.call(h, force);
        h.updateMatrix();
        h.matrixWorld.multiplyMatrices(h.parent!.matrixWorld, h.matrix);
      };
    }
    const at = new THREE.Matrix4();
    this.root.updateMatrixWorld = (force) => {
      if (force) return down.call(this.root, true);
      if (!this.root.visible) return;
      this.root.updateMatrix();
      if (!this.posed && at.equals(this.root.matrix)) return;
      this.posed = false;
      at.copy(this.root.matrix);
      down.call(this.root, true);
    };
  }

  /** The ground for one foot whose heel is at x, z and whose toes point along the way. */
  private footing(o: { y: number; p: number; r: number }, x: number, z: number, mx: number, mz: number, u: number, near: number) {
    const G = this.K.ground!;
    const at = (f: number, r: number) => clamp(G(x + (mx * f - mz * r) * u, z + (mz * f + mx * r) * u, near + 0.3) - near, -0.7, 0.7);
    const heel = at(0.02, 0);
    const ball = at(0.214, 0);
    const step = Math.abs(ball - heel) > 0.1;
    const mid = step ? Math.max(ball, heel) : ball;
    o.y = near + mid;
    o.p = step ? 0 : clamp(Math.atan2(ball - heel, 0.194 * u), -0.45, 0.45);
    const side = at(0.1, 0.06) - at(0.1, -0.06);
    o.r = Math.abs(side) > 0.08 ? 0 : clamp(-Math.atan2(side, 0.12 * u), -0.32, 0.32);
  }
  private measureFrame() {
    this.model.updateMatrixWorld(true);
    const P = (n: string) => this.B[n].getWorldPosition(V());
    const [h, u, k, f, t] = [P('Hips'), P('LeftUpLeg'), P('LeftLeg'), P('LeftFoot'), P('LeftToeBase')];
    this.frame = { thigh: u.distanceTo(k), shank: k.distanceTo(f), ankle: f.y, ball: f.z - t.z, ballY: t.y, heel: 0.055 * this.model.scale.y, jx: Math.abs(u.x - h.x), jy: u.y - h.y, hip: h.y };
    for (const n of ['Hips', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']) this.rest[n] = this.B[n].getWorldQuaternion(new THREE.Quaternion());
    for (const n of TRUNK) this.rest[n] = this.B[n].quaternion.clone();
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
    // a rifle round nudges the shoulder, a sniper round or a shotgun shell rocks the whole trunk
    this.shoveV += Math.min(2.4, (this.gunId ? GUNS[this.gunId].kickV : 0.01) * 45);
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
    if (!id) {
      this.auraFx?.setGun(null);
      return;
    }
    this.gun.geometry = this.gunGeo(id);
    this.auraFx?.setGun(id, gunGeometry(id));
    if (this.auraFx) this.auraFx.group.visible = this.auraIdx > 0 && this.lod < 2;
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
    this.posed = true;
    if (this.dress) this.dress.mesh.geometry = this.dress.geo[Math.min(2, l)];
    if (this.gunId) this.gun.geometry = this.gunGeo(this.gunId);
    if (this.auraFx) this.auraFx.group.visible = !!this.gunId && this.auraIdx > 0 && l < 2;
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
    this.busy = true;
    this.pose(s, dt, near, close);
    this.busy = this.fresh = false;
    this.posed = true;
  }
  private pose(s: OperatorState, dt: number, near: boolean, close: boolean) {
    if (this.auraIdx > 0) tickAuraTime();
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
      this.lastVx = s.vx;
      this.lastVz = s.vz;
      this.wasGround = s.grounded;
      this.landY = this.landV = this.stanceDip = this.stanceDipV = this.accF = this.accR = this.crouchVel = this.proneVel = this.turnVel = this.turnStep = this.turnPhase = this.turnDir = 0;
      this.footDown = this.vehPitch = this.vehRoll = this.rideLean = this.rideTuck = this.rideHeadYaw = 0;
      this.crouch = this.crouchPrev = s.stance === 1 ? 1 : 0;
      this.prone = this.pronePrev = s.stance === 2 ? 1 : 0;
      this.lastStance = s.stance;
      this.gazeNow = s.gaze ?? 0;
    }
    const rawVy = clamp((s.y - this.lastY) / Math.max(dt, 0.004), -20, 12);
    // detect landing impact before smoothing vy down to zero
    const footNow = !s.ride && !isDead;
    if (!init && footNow && s.grounded && !this.wasGround && !s.swim && Math.min(this.vy, rawVy) < -2.2) {
      const impact = -Math.min(this.vy, rawVy);
      // the hips keep the speed they fell with until the legs have taken it up
      this.landV -= clamp(impact - 1.6, 0.3, 7.5);
    }
    this.wasGround = s.grounded;
    this.vy += (rawVy - this.vy) * k(14);
    this.lastY = s.y;
    // damped harmonic springs for landing compression & stance/braking weight settle
    const sdt = Math.min(dt, 0.05);
    this.landV += (-110 * this.landY - 15 * this.landV) * sdt;
    this.landY = clamp(this.landY + this.landV * sdt, -0.42 * (1 - 0.5 * this.crouch), 0.04);
    if (Math.abs(this.landY) < 0.0008 && Math.abs(this.landV) < 0.004) this.landY = this.landV = 0;
    const to = (on: boolean, v: number, r: number) => v + ((on ? 1 : 0) - v) * k(r);
    const foot = footNow;
    this.crouchPrev = this.crouch;
    const wantCrouch = s.stance === 1 && foot && !s.swim && !s.sit;
    // gravity-assisted drop into crouch is slightly brisker than pushing upward with quads to stand
    this.crouch = to(wantCrouch, this.crouch, wantCrouch ? 11.2 : 8.2);
    this.crouchVel += (clamp((this.crouch - this.crouchPrev) / Math.max(dt, 0.004), -6, 6) - this.crouchVel) * k(12);
    this.pronePrev = this.prone;
    const wantProne = s.stance === 2 && foot && !s.swim;
    this.prone = to(wantProne, this.prone, wantProne ? 6.4 : 5.4);
    this.proneVel += (clamp((this.prone - this.pronePrev) / Math.max(dt, 0.004), -5, 5) - this.proneVel) * k(10);
    // subtle springy weight catch when settling into crouch, standing upright, or hitting prone
    if (!init && foot && !s.swim && !s.sit) {
      if (this.crouchPrev < 0.76 && this.crouch >= 0.76 && wantCrouch) this.stanceDipV -= 0.42;
      if (this.crouchPrev > 0.16 && this.crouch <= 0.16 && !wantCrouch && s.stance === 0) this.stanceDipV += 0.24;
      if (this.pronePrev < 0.84 && this.prone >= 0.84 && wantProne) this.landV -= 0.22;
      if (this.lastStance === 2 && s.stance !== 2) this.stanceDipV -= 0.28;
      // hard-stop braking knee catch when decelerating quickly from a jog/sprint
      if (this.lastV > 2.6 && speed < 1.1 && (this.lastV - speed) / Math.max(dt, 0.008) > 7.5 && s.grounded && this.prone < 0.2) {
        this.stanceDipV -= clamp((this.lastV - speed) * 0.16, 0.12, 0.45);
      }
    }
    this.lastStance = s.stance;
    this.stanceDipV += (-88 * this.stanceDip - 14.5 * this.stanceDipV) * sdt;
    this.stanceDip = clamp(this.stanceDip + this.stanceDipV * sdt, -0.075, 0.032);
    if (Math.abs(this.stanceDip) < 0.0006 && Math.abs(this.stanceDipV) < 0.004) this.stanceDip = this.stanceDipV = 0;
    this.swim = to(s.swim && foot, this.swim, 5);
    this.air = to(foot && !s.grounded && !s.swim && Math.abs(this.vy) > 1.2, this.air, s.grounded ? 32 : 11);
    this.dead += ((isDead ? 1 : 0) - this.dead) * (init ? 1 : isDead ? 1 - Math.exp(-7 * dt) : 1);
    const stowed = isDead || s.swim || !!s.ride || !!s.tiller || s.using || this.gesture?.n === 'throw' || (s.climb ?? -1) >= 0 || !!s.cocked;
    this.setGun(isDead || s.ride || s.tiller ? null : s.gun, s.att ?? 0);
    const armed = !!this.gunId && !stowed;
    const pistol = this.gunId === 'pt9';

    // --- where the hips point (head-leads-chest-leads-hips with phase-locked turn footwork)
    const turn = angDiff(s.yaw, this.lastYaw) / Math.max(dt, 0.004);
    this.lastYaw = s.yaw;
    this.turnVel += (clamp(turn, -8, 8) - this.turnVel) * k(10);
    const fx = -Math.sin(s.yaw);
    const fz = -Math.cos(s.yaw);
    const fwd = speed > 0.3 ? (s.vx * fx + s.vz * fz) / speed : 1;
    const side = speed > 0.3 ? (s.vx * -fz + s.vz * fx) / speed : 0;
    if (s.swim || speed <= 0.35) this.backWalk = false;
    else if (fwd < -0.35) this.backWalk = true;
    else if (fwd > -0.15) this.backWalk = false;
    const back = this.backWalk;
    // a rifle is shot from a bladed stance: left shoulder forward, chest a third of the way to the right
    const blade = armed && !pistol && this.prone < 0.5 ? (s.ads ? -0.42 : -0.3) * (1 - 0.65 * clamp((speed - 4.8) / 1.4, 0, 1)) : 0;
    const moving = speed > 0.35;
    let hipStep = 0;
    if (s.ride) {
      this.hipYaw = s.ride.yaw;
      this.turning = 0;
      this.turnStep = 0;
    } else if (moving || this.prone > 0.3 || !foot) {
      const w = !moving ? 0 : s.swim ? Math.atan2(-side, fwd) : clamp(Math.atan2(-side * (back ? -1 : 1), Math.abs(fwd)), -1.15, 1.15) * (1 - this.prone);
      const goal = s.yaw + w + (Math.abs(side) < 0.4 ? blade * 0.3 : 0);
      this.hipYaw += angDiff(goal, this.hipYaw) * k(s.swim ? 4 : 9);
      this.turning = 0;
      this.turnStep += (0 - this.turnStep) * k(10);
    } else {
      const targetHip = s.yaw + blade * 0.55;
      const off = angDiff(targetHip, this.hipYaw);
      // brisk wardrobe drag-spin follows smoothly without fighting the user's cursor
      if (s.rest && Math.abs(this.turnVel) > 2.2) {
        const dYaw = off * k(13);
        this.hipYaw += dYaw;
        hipStep = dYaw;
        this.turning = Math.abs(off) > 0.06 ? 1 : 0;
        if (Math.abs(off) > 0.03) this.turnDir = off > 0 ? -1 : 1;
      } else {
        const thresh = this.crouch > 0.45 ? 0.32 : 0.38;
        if (Math.abs(off) > thresh || Math.abs(this.turnVel) > 2.4) this.turning = 1;
        if (this.turning) {
          this.turnDir = off >= 0 ? -1 : 1;
          const stepRate = clamp(Math.abs(off) * 5.8 + 1.35, 1.35, 6.2);
          hipStep = clamp(off, -stepRate * dt, stepRate * dt);
          this.hipYaw += hipStep;
          if (Math.abs(off - hipStep) < 0.018 && Math.abs(this.turnVel) < 0.35) this.turning = 0;
        }
      }
      const prevTP = this.turnPhase;
      if (Math.abs(hipStep) > 0.0005) {
        this.turnPhase = (this.turnPhase + Math.abs(hipStep) * 1.45) % 1;
        if (Math.floor(prevTP * 2) !== Math.floor(this.turnPhase * 2)) this.steps++;
      } else if (!this.turning) {
        // relax turnPhase gently toward a planted zero-lift phase when turn finishes
        const goalP = this.turnPhase < 0.25 ? 0 : this.turnPhase < 0.75 ? 0.5 : 1;
        this.turnPhase = (this.turnPhase + (goalP - this.turnPhase) * k(10)) % 1;
      }
      this.turnStep += ((this.turning ? 1 : 0) - this.turnStep) * k(11);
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
    // two-phase prone transition: knees automatically bend through a kneeling tuck mid-way instead of falling like a stiff plank
    const proneMid = Math.sin(lp0 * Math.PI);
    const effCr = clamp(Math.max(this.crouch, proneMid * 0.92), 0, 1);
    // --- legs: one shared stride, four gaits (turn-in-place uses procedural pivot footwork instead of marching forward)
    const sp = (moving && foot ? speed : 0) / this.size;
    const go = clamp(sp / 0.9, 0, 1);
    const run = clamp((sp - 2.4) / 1.3, 0, 1);
    const spr = clamp((sp - 5.1) / 0.9, 0, 1);
    const cr = effCr;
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
    const own = this.zed < 0 && close && foot && !s.swim && !s.sit && up < 0;
    this.runK += ((own && !s.ads && cr < 0.5 ? THREE.MathUtils.smoothstep(sp, 1.9, 2.4) : 0) - this.runK) * k(7);
    const legs2 = own && foot && !this.turning ? sp : 0;
    this.pace += (legs2 - this.pace) * k(legs2 > this.pace ? 16 : moving ? 12 : 7);
    // uphill and with a full pack people take shorter, quicker steps
    if (own && moving && lp0 < 0.3) rate = cadence(this.pace, this.runK, cr) * (1 + 0.3 * Math.min(0.5, Math.abs(this.grade)) + 0.012 * s.bag);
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
    // how much of the pose is a stride of our own
    const gaitW = own && !this.turning && this.prone < 0.3 && this.air < 0.5 ? ((this.W.walk + this.W.jog + this.W.sprint + this.W.sneak) / Math.max(0.001, sum)) * (1 - this.prone) * (1 - this.air) : 0;
    const upW = gaitW * (1 - cr);
    // keep partial clip shoulder/torso rhythm instead of flattening the entire upper body to the static rest pose
    if (upW > 0.01) for (const n of TRUNK) this.B[n].quaternion.slerp(this.rest[n], upW * 0.45);
    if (moving) {
      const tx = ((back ? -1 : 1) * s.vx) / speed;
      const tz = ((back ? -1 : 1) * s.vz) / speed;
      if (init) {
        this.wayX = tx;
        this.wayZ = tz;
      } else {
        const wK = k(12);
        const nx = this.wayX + (tx - this.wayX) * wK;
        const nz = this.wayZ + (tz - this.wayZ) * wK;
        const nl = Math.hypot(nx, nz);
        if (nl > 1e-4) {
          this.wayX = nx / nl;
          this.wayZ = nz / nl;
        } else {
          this.wayX = tx;
          this.wayZ = tz;
        }
      }
    }
    this.grade += ((moving && s.grounded && speed > 0.8 ? clamp(this.vy / speed, -0.6, 0.6) : 0) - this.grade) * k(5);

    this.root.position.set(s.x, s.y, s.z);
    this.root.rotation.y = this.prone > 0.4 ? this.bodyYaw : s.yaw;
    // true 2D inertia: turning, accelerating, braking, and rapid strafing shift body mass through the spine
    const invDt = 1 / Math.max(dt, 0.008);
    const axW = clamp((s.vx - this.lastVx) * invDt, -26, 26);
    const azW = clamp((s.vz - this.lastVz) * invDt, -26, 26);
    this.lastVx = s.vx;
    this.lastVz = s.vz;
    this.lastV = speed;
    const accFwdRaw = axW * fx + azW * fz;
    const accRightRaw = axW * -fz + azW * fx;
    const weight = st * (1 - this.prone);
    this.accF += (clamp(accFwdRaw * 0.016, -0.2, 0.2) * weight - this.accF) * k(7.5);
    this.accR += (clamp(accRightRaw * 0.016, -0.2, 0.2) * weight - this.accR) * k(7.5);
    // positive bank = lean RIGHT (into right turns and rightward acceleration)
    this.bank += (clamp(-turn * speed * 0.02 + this.accR * 0.55, -0.2, 0.2) * weight - this.bank) * k(6.5);
    this.surge += (clamp(this.accF * 0.8, -0.17, 0.17) * weight - this.surge) * k(7.5);
    // two-phase prone pitch curve: knees drop first going down, torso pushes up first rising
    const proneTilt = this.proneVel >= 0
      ? THREE.MathUtils.smoothstep(this.prone, 0.14, 0.96)
      : Math.pow(clamp(this.prone, 0, 1), 0.85);
    const tilt = -1.5 * proneTilt - (isDead ? 1.52 * this.dead : 0);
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
    // align rider/passenger pivot with live vehicle pitch & roll (damped slightly for passengers for organic weight)
    let wantVPitch = 0;
    let wantVRoll = 0;
    let vehRate = 14;
    if (s.ride) {
      wantVPitch = clamp(s.ride.pitch ?? 0, -0.7, 0.7);
      wantVRoll = clamp(s.ride.roll ?? 0, -0.75, 0.75);
      vehRate = 18;
    } else if (s.sit) {
      const q = s.sit;
      const spec = q.type !== undefined ? VEHICLES[q.type] : null;
      const vehYaw = spec?.bench?.side && q.seat !== undefined && spec.seats[q.seat]
        ? q.yaw - Math.sign(spec.seats[q.seat][0]) * Math.PI * 0.5
        : q.yaw;
      const dYaw = angDiff(this.root.rotation.y, vehYaw);
      const cd = Math.cos(dYaw);
      const sd = Math.sin(dYaw);
      const damp = q.type === 5 ? 0.90 : 0.82;
      const qp = clamp(q.pitch ?? 0, -0.65, 0.65) * damp;
      const qr = clamp(q.roll ?? 0, -0.72, 0.72) * damp;
      wantVPitch = qp * cd - qr * sd;
      wantVRoll = qp * sd + qr * cd;
      vehRate = 11;
    } else if (s.tiller && (s.tiller.pitch !== undefined || s.tiller.roll !== undefined)) {
      const dYaw = angDiff(this.root.rotation.y, s.tiller.yaw ?? this.root.rotation.y);
      const cd = Math.cos(dYaw);
      const sd = Math.sin(dYaw);
      const qp = clamp(s.tiller.pitch ?? 0, -0.6, 0.6) * 0.85;
      const qr = clamp(s.tiller.roll ?? 0, -0.65, 0.65) * 0.85;
      wantVPitch = qp * cd - qr * sd;
      wantVRoll = qp * sd + qr * cd;
      vehRate = 10;
    }
    this.vehPitch += (wantVPitch - this.vehPitch) * k(vehRate);
    this.vehRoll += (wantVRoll - this.vehRoll) * k(vehRate);
    // keep ankles mostly planted: only ~22% of lean tilts from the ground (negated bank matches +Z vs -Z forward)
    if (s.ride) {
      this.pivot.rotation.set(this.vehPitch, 0, this.vehRoll);
      this.pivot.position.set(0, 0, 0);
      this.model.rotation.y = FLIP;
    } else {
      this.pivot.rotation.set(tilt - this.surge * 0.22 + this.slope * this.prone + this.vehPitch, 0, -this.bank * 0.24 + this.roll * this.prone + this.vehRoll);
      this.pivot.position.set(0, boots * this.prone + 0.10 * proneTilt - 0.06 * proneMid * (1 - this.crouch) + 0.12 * this.dead + SWIM_Y * this.swim, 0.9 * proneTilt + 0.14 * proneMid + 0.8 * this.dead);
      this.model.rotation.y = FLIP + legs * (1 - this.prone);
    }
    this.root.updateMatrixWorld(true);
    this.fresh = true;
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
      this.ridePose(s, dt, fx, fz);
      this.gearUp(s);
      return;
    }
    const right = V().set(-fz, 0, fx);
    const fwdV = V().set(fx, 0, fz);
    // --- feet: longer strides when needed, and the ground under each of them
    const plant = close && !!s.plant && !!this.K.ground && s.grounded && !s.swim && this.prone < 0.3;
    const lp = this.prone;
    // the clips stand astride and bounce like a jump rope; both are taken back to what a person carrying a load does
    const idleW = !s.sit ? (this.W.idle + this.W.crouch) / Math.max(0.001, sum) : 0;
    const stand = !s.sit ? (this.W.idle / Math.max(0.001, sum)) * (armed ? 1 : 0.65) : 0;
    const [jw, sw] = [this.W.jog / Math.max(0.001, sum), this.W.sprint / Math.max(0.001, sum)];
    const trot = s.sit ? 0 : jw + sw;
    const by = this.root.rotation.y;
    const bodyR = V().set(Math.cos(by), 0, -Math.sin(by));
    const bodyF = V().set(-Math.sin(by), 0, -Math.cos(by));
    const nowSec = performance.now() * 0.001;
    // subtle natural human weight-shift while standing still (paused while moving, aiming tightly, or for infected)
    const idleShift = !moving && !this.turning && lp < 0.08 && !s.swim && !s.sit && this.zed < 0
      ? Math.sin(nowSec * 0.72 + this.root.id * 1.9) * idleW * (1 - cr * 0.65) * (s.ads ? 0.18 : 1.0)
      : 0;
    if (lp > 0.02) this.crawl(bodyR, bodyF, s, speed, back, dt);
    else if (close && (plant || stand > 0.05 || cr > 0.05 || this.turnStep > 0.02 || trot > 0.05 || Math.abs(warp - 1) > 0.05 || Math.abs(this.landY) > 0.002 || Math.abs(this.stanceDip) > 0.002) && this.air < 0.5 && !s.swim) {
      const fl = B.LeftFoot.getWorldPosition(V());
      const fr = B.RightFoot.getWorldPosition(V());
      const h = B.Hips.getWorldPosition(V());
      if (moving && gaitW < 0.98) {
        const mx = s.vx / speed;
        const mz = s.vz / speed;
        for (const f of [fl, fr]) {
          const along = (f.x - h.x) * mx + (f.z - h.z) * mz;
          f.x += mx * along * (warp - 1);
          f.z += mz * along * (warp - 1);
        }
      }
      const hy = this.hipYaw;
      const hfx = -Math.sin(hy);
      const hfz = -Math.cos(hy);
      const hrx = Math.cos(hy);
      const hrz = -Math.sin(hy);
      if (stand > 0.05) {
        // natural sex-appropriate standing width & staggered tactical footing (left foot slightly forward when armed)
        const base = (this.isFemale ? 0.106 : 0.128) * this.size;
        const step = (armed && !pistol ? (s.ads ? 0.185 : 0.155) : 0.055) * this.size;
        for (const [f, sg] of [[fl, -1], [fr, 1]] as const) {
          f.x = lerp(f.x, h.x + sg * (hrx * base - hrz * step), 0.82 * stand);
          f.z = lerp(f.z, h.z + sg * (hrz * base + hrx * step), 0.82 * stand);
        }
        h.y += (armed ? (s.ads ? 0.006 : 0.016) : 0.012) * stand * this.size;
      }
      // athletic staggered crouch footing when stationary: keeps knees forward & sleek instead of wide frog-squat
      const crIdle = !moving && !s.sit ? cr * (this.W.crouch / Math.max(0.001, sum)) : 0;
      if (crIdle > 0.05) {
        const cBase = (this.isFemale ? 0.098 : 0.116) * this.size;
        const cStep = 0.185 * this.size;
        fl.x = lerp(fl.x, h.x - hrx * cBase + hfx * cStep, 0.68 * crIdle);
        fl.z = lerp(fl.z, h.z - hrz * cBase + hfz * cStep, 0.68 * crIdle);
        fr.x = lerp(fr.x, h.x + hrx * cBase - hfx * cStep, 0.68 * crIdle);
        fr.z = lerp(fr.z, h.z + hrz * cBase - hfz * cStep, 0.68 * crIdle);
      }
      if (trot > 0.05) {
        const mean = (G.jog.hip * jw + G.sprint.hip * sw) / trot;
        const u = this.model.scale.y * this.size;
        const off = (h.y - this.root.position.y) / u - mean;
        h.y += (-off * (0.62 * jw + 0.40 * sw) + 0.014 * trot) * u;
      }
      const G5 = this.stride;
      if (gaitW > 0.01) {
        const u = this.size;
        const pc = this.pace;
        // stiff on the flat, softer knees going downhill, and a bad leg that is left as soon as it is stood on
        const drop = 0.34 * cr * this.model.scale.y + (s.ads ? 0.03 : 0) * (1 - cr) + 0.16 * Math.abs(Math.min(0, this.grade)) + 0.05 * Math.max(0, this.grade);
        const f0 = this.gait + this.lame * 0.05 * (1 - Math.cos(this.gait * Math.PI * 2));
        G5.set(this.frame, { v: pc, run: this.runK, low: cr, drop }, f0 % 1);
        const [mx, mz] = [this.wayX, this.wayZ];
        const lane = lerp(lerp(0.075, 0.045, this.runK), 0.11, cr) * u;
        const c2 = this.root.position;
        if (moving) this.rear = G5.foot[0].down && (!G5.foot[1].down || Math.abs(G5.foot[0].at) < Math.abs(G5.foot[1].at)) ? 0 : 1;
        for (const [i, f, sg] of [[0, fl, -1], [1, fr, 1]] as const) {
          const gw5 = moving ? gaitW : clamp(gaitW * 2 - (this.rear === i ? 0 : 1), 0, 1);
          const g = G5.foot[i];
          const l = this.lock[i];
          // a foot that is down stays on its spot, whatever the body above it does
          const ax = c2.x + mx * g.at * u + hrx * sg * lane;
          const az = c2.z + mz * g.at * u + hrz * sg * lane;
          if (g.down) {
            if (!l.down) {
              l.x = ax + l.ox;
              l.z = az + l.oz;
            }
            l.ox = l.x - ax;
            l.oz = l.z - az;
            const d = Math.hypot(l.ox, l.oz);
            const free = moving ? 0.08 : 0.28;
            if (d > free) {
              // softly damp only overflow beyond the lock radius so pinned feet stay planted
              const nd = free + (d - free) * Math.exp(-10 * dt);
              const k2 = nd / d;
              l.ox *= k2;
              l.oz *= k2;
              l.x = ax + l.ox;
              l.z = az + l.oz;
            }
          } else {
            const e2 = Math.exp(-8 * dt);
            l.ox *= e2;
            l.oz *= e2;
          }
          // the ground it goes to is read ahead, the way eyes pick the next foothold; on a stair that is the tread under the ball
          const S2 = this.spot[i];
          if (plant) {
            if (S2.y !== S2.y) S2.y = S2.from = this.K.ground!(f.x, f.z, s.y);
            if (g.down) {
              if (!l.down || Math.abs(S2.y - s.y) > 0.7) this.footing(S2, l.x, l.z, mx, mz, u, s.y);
              S2.from = S2.y;
              S2.seen = false;
            } else if (l.down || !S2.seen) {
              if (l.down) S2.from = S2.y;
              if (g.u > 0.35) S2.seen = true;
              this.footing(S2, ax, az, mx, mz, u, s.y);
            }
          } else S2.y = NaN;
          l.down = g.down;
          f.x = lerp(f.x, c2.x + mx * g.x * u + hrx * sg * lane + l.ox, gw5);
          f.z = lerp(f.z, c2.z + mz * g.x * u + hrz * sg * lane + l.oz, gw5);
          f.y = lerp(f.y, c2.y + g.y * u, gw5);
        }
        h.x = lerp(h.x, c2.x + hrx * G5.hip.side * u, gaitW);
        h.z = lerp(h.z, c2.z + hrz * G5.hip.side * u, gaitW);
        h.y = lerp(h.y, c2.y + G5.hip.y * u, gaitW);
      }
      // standing up from a stride or into one, a foot that changes place is lifted there and not dragged
      const F = this.feet;
      const mixing = own && !this.turning && gaitW > 0.004 && (!moving || gaitW < 0.9) && F[0] === F[0];
      for (const [i, f] of [[0, fl], [1, fr]] as const) {
        const v2 = mixing ? Math.hypot(f.x - F[i * 2], f.z - F[i * 2 + 1]) / Math.max(dt, 0.004) : 0;
        F[i * 2] = f.x;
        F[i * 2 + 1] = f.z;
        this.up[i] += (Math.min(0.07, v2 * 0.035) * this.size - this.up[i]) * k(v2 > 0.3 ? 22 : 12);
        f.y += moving && this.stride.foot[i].down ? 0 : this.up[i];
      }
      const lift = (f: THREE.Vector3) => (plant ? clamp(this.K.ground!(f.x, f.z, s.y) - s.y, -0.38, 0.38) : 0);
      const stepping = plant && moving && gaitW > 0.5;
      if (stepping) {
        const at = (i: number, f: THREE.Vector3) => {
          const g = G5.foot[i];
          const S2 = this.spot[i];
          if (g.down) return S2.y - s.y;
          const w = g.u * g.u * (3 - 2 * g.u);
          let y = lerp(S2.from, S2.y, S2.y > S2.from ? Math.min(1, w * 1.35) : w);
          // over the edge of a step, not through it (gentle clearance so feet never pop upward)
          if (S2.y - S2.from > 0.14) y = Math.max(y, this.K.ground!(f.x + this.wayX * 0.14, f.z + this.wayZ * 0.14, s.y) + 0.02 - g.y + this.frame.ankle);
          return y - s.y;
        };
        // smooth ground-height adaptation so uneven terrain never snaps or trips the legs
        const rise = s.y - this.gy;
        const [w0, w1] = [clamp(at(0, fl), -0.38, 0.38), clamp(at(1, fr), -0.38, 0.38)];
        this.gl += (w0 - (this.gl - rise)) * k(22) - rise;
        this.gr += (w1 - (this.gr - rise)) * k(22) - rise;
      } else {
        this.gl += (lift(fl) - this.gl) * k(16);
        this.gr += (lift(fr) - this.gr) * k(16);
      }
      this.gy = s.y;
      // subtle ankle slope matching so feet conform flat to hillsides instead of poking into terrain
      const sampleSlope = (f: THREE.Vector3): [number, number] => {
        if (!plant) return [0, 0];
        if (stepping) {
          const S2 = this.spot[f === fl ? 0 : 1];
          return [S2.p, S2.r];
        }
        const yF = clamp(this.K.ground!(f.x + hfx * 0.11, f.z + hfz * 0.11, s.y) - s.y, -0.5, 0.5);
        const yB = clamp(this.K.ground!(f.x - hfx * 0.11, f.z - hfz * 0.11, s.y) - s.y, -0.5, 0.5);
        const yR = clamp(this.K.ground!(f.x + hrx * 0.06, f.z + hrz * 0.06, s.y) - s.y, -0.5, 0.5);
        const yL = clamp(this.K.ground!(f.x - hrx * 0.06, f.z - hrz * 0.06, s.y) - s.y, -0.5, 0.5);
        return [clamp(Math.atan2(yF - yB, 0.22), -0.38, 0.38), clamp(Math.atan2(yL - yR, 0.12), -0.32, 0.32)];
      };
      const [lpt, lrt] = sampleSlope(fl);
      const [rpt, rrt] = sampleSlope(fr);
      this.glp += (lpt - this.glp) * k(stepping ? 30 : 14);
      this.glr += (lrt - this.glr) * k(stepping ? 30 : 14);
      this.grp += (rpt - this.grp) * k(stepping ? 30 : 14);
      this.grr += (rrt - this.grr) * k(stepping ? 30 : 14);
      if (stepping) {
        // on a slope the foot turns about the ball of the foot along the ground, so the ankle stands over it at the ground's own angle
        const F5 = this.frame;
        for (const [i, f, a5, r5] of [[0, fl, this.glp, this.glr], [1, fr, this.grp, this.grr]] as const) {
          const g = G5.foot[i];
          const S2 = this.spot[i];
          const [sn, cs] = [Math.sin(a5), Math.cos(a5)];
          const dx = g.down ? g.x - g.at - F5.heel - F5.ball : -F5.ball;
          const dy = g.down ? g.y - F5.ballY : F5.ankle - F5.ballY;
          const [ox, oy] = [dx * cs - dy * sn - dx, dx * sn + dy * cs - dy];
          if (g.down) {
            S2.ox = ox;
            S2.oy = oy;
          }
          const w = g.down ? 1 : g.u;
          const m = this.size * gaitW;
          const x5 = lerp(S2.ox, ox, w) * m;
          const z5 = Math.sin(r5) * F5.ankle * m;
          f.x += this.wayX * x5 + hrx * z5;
          f.z += this.wayZ * x5 + hrz * z5;
          f.y += lerp(S2.oy, oy, w) * m;
        }
      }
      // procedural two-phase pivot foot stepping when turning in place (lead foot steps first, support foot stays planted)
      const tp = this.turnPhase;
      const leadLift = tp < 0.5 ? Math.sin(tp * 2 * Math.PI) : 0;
      const trailLift = tp >= 0.5 ? Math.sin((tp - 0.5) * 2 * Math.PI) : 0;
      const leftLift = (this.turnDir <= 0 ? leadLift : trailLift) * this.turnStep;
      const rightLift = (this.turnDir > 0 ? leadLift : trailLift) * this.turnStep;
      const stepH = (cr > 0.45 ? 0.052 : 0.072) * this.size;
      // pelvis shifts smoothly over the planted support foot during turn steps, plus nose-over-toes shift when rising from crouch
      const turnShiftR = (rightLift - leftLift) * -0.024 * this.size;
      const idleShiftR = idleShift * (this.isFemale ? 0.014 : 0.010) * this.size;
      const riseFwd = clamp(-this.crouchVel * 0.016, 0, 0.048) * Math.sin(this.crouch * Math.PI) * this.size;
      const dropBack = clamp(this.crouchVel * 0.012, 0, 0.036) * Math.sin(this.crouch * Math.PI) * this.size;
      const turnBob = -0.018 * (leftLift + rightLift) * this.size;
      h.x += hrx * (turnShiftR + idleShiftR) + hfx * (riseFwd - dropBack + this.landY * 0.34);
      h.z += hrz * (turnShiftR + idleShiftR) + hfz * (riseFwd - dropBack + this.landY * 0.34);
      h.y += Math.min(0, this.gl, this.gr) * (1 - gaitW) + Math.max(0, Math.min(this.gl, this.gr)) - 0.05 * Math.max(0, warp - 1) + this.landY + this.stanceDip + turnBob;
      if (gaitW > 0.01) {
        // the hips come down as far as the leg that is standing needs to reach its foothold
        let need = 0;
        const far = (this.frame.thigh + this.frame.shank) * 0.996 * this.size;
        for (const [i, f, gg, sg] of [[0, fl, this.gl, -1], [1, fr, this.gr, 1]] as const) {
          if (!G5.foot[i].down) continue;
          const jx = this.frame.jx * this.size;
          const d2 = (f.x - h.x - hrx * sg * jx) ** 2 + (f.z - h.z - hrz * sg * jx) ** 2;
          need = Math.min(need, f.y + gg + Math.sqrt(Math.max(0.01, far * far - d2)) - (h.y + this.frame.jy * this.size));
        }
        need = Math.max(need, -0.18 * this.size);
        this.sag += (need - this.sag) * k(need < this.sag ? 16 : 9);
        h.y += this.sag * gaitW;
      } else this.sag = 0;
      B.Hips.parent!.worldToLocal(h);
      B.Hips.position.copy(h);
      const ql = B.LeftFoot.getWorldQuaternion(new THREE.Quaternion());
      const qr = B.RightFoot.getWorldQuaternion(new THREE.Quaternion());
      if (gaitW > 0.01) {
        const axR = t1.set(hrx, 0, hrz).clone();
        const axF = t2.set(hfx, 0, hfz).clone();
        // the pelvis turns and tips with the legs, a little forward of upright
        const q = new THREE.Quaternion().setFromAxisAngle(UP, hy - G5.hip.turn).multiply(this.rest.Hips);
        q.premultiply(q1.setFromAxisAngle(axF, G5.hip.roll)).premultiply(q1.setFromAxisAngle(axR, -lerp(0.04, 0.09, this.runK) * (1 - cr)));
        const was = B.Hips.getWorldQuaternion(new THREE.Quaternion());
        this.turnTo('Hips', was.slerp(q, upW));
        for (const [i, sd, qf, sg] of [[0, 'Left', ql, -1], [1, 'Right', qr, 1]] as const) {
          q.setFromAxisAngle(UP, hy - sg * 0.1).multiply(this.rest[sd + 'Foot']).premultiply(q1.setFromAxisAngle(axR, G5.foot[i].pitch));
          qf.slerp(q, gaitW);
        }
      } else this.lock[0].down = this.lock[1].down = false;
      B.Hips.updateMatrixWorld(true);
      // apply ground height + pivot step arc (foot opens subtly outward along turn arc while lifted)
      fl.y += this.gl + leftLift * stepH;
      fr.y += this.gr + rightLift * stepH;
      if (this.turnStep > 0.01) {
        const arc = 0.042 * this.size * this.turnDir;
        fl.x += hfx * leftLift * -arc * 0.5 - hrx * leftLift * 0.024 * this.size;
        fl.z += hfz * leftLift * -arc * 0.5 - hrz * leftLift * 0.024 * this.size;
        fr.x += hfx * rightLift * arc * 0.5 + hrx * rightLift * 0.024 * this.size;
        fr.z += hfz * rightLift * arc * 0.5 + hrz * rightLift * 0.024 * this.size;
      }
      const kp = V();
      const footAxisR = V().set(hrx, 0, hrz);
      const footAxisF = V().set(hfx, 0, hfz);
      // blend knee pole toward actual leg travel direction when moving so knees don't twist awkwardly on diagonal strafes
      const kBlend = moving ? 0.5 * gaitW : 0;
      const kfx = lerp(hfx, this.wayX, kBlend);
      const kfz = lerp(hfz, this.wayZ, kBlend);
      for (const [sd, f, q, sg, ap, ar, flift] of [['Left', fl, ql, -1, this.glp, this.glr, leftLift], ['Right', fr, qr, 1, this.grp, this.grr, rightLift]] as const) {
        kp.set(kfx, 0.22, kfz).addScaledVector(t1.set(hrx, 0, hrz), sg * (0.06 + 0.17 * cr));
        this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', f, kp);
        const stepPitch = -flift * 0.22; // gentle natural toe-dip as foot lifts during a pivot step
        if (Math.abs(ap + stepPitch) > 0.005 || Math.abs(ar) > 0.005) {
          q.premultiply(q1.setFromAxisAngle(footAxisR, ap + stepPitch));
          q.premultiply(q1.setFromAxisAngle(footAxisF, ar));
        }
        this.turnTo(sd + 'Foot', q);
        if (gaitW > 0.01) {
          // toes stay flat while the heel comes up
          const g = G5.foot[sg < 0 ? 0 : 1];
          q.setFromAxisAngle(UP, hy - sg * 0.1).multiply(this.rest[sd + 'ToeBase']).premultiply(q1.setFromAxisAngle(footAxisR, g.pitch + g.toe + ap));
          const was = B[sd + 'ToeBase'].getWorldQuaternion(new THREE.Quaternion());
          this.turnTo(sd + 'ToeBase', was.slerp(q, gaitW));
        }
      }
    } else this.gl = this.gr = this.glp = this.glr = this.grp = this.grr = 0;
    if (s.sit) this.seat(s.sit);
    // --- spine: turn the chest from the hips to the aim, share the pitch & smooth anatomical gaze
    const px = lp > 0.5 ? 0 : clamp(s.pitch, -1.1, 1.1) * (1 - this.swim);
    this.lean += ((s.lean ?? 0) - this.lean) * k(11);
    this.gazeNow += (clamp(s.gaze ?? 0, -0.55, 0.55) - this.gazeNow) * k(8);
    // keep total torso+neck lean upright during relaxed rest/lobby poses, with distinct crouch-down vs stand-up biomechanics
    const landTuck = clamp((-this.landY - Math.min(0, this.stanceDip)) * 1.9, 0, 0.72);
    const crouchDownTuck = clamp(this.crouchVel * 0.038, 0, 0.16);
    // standing up shifts chest gently forward mid-rise (nose-over-toes) then unfolds cleanly at the top
    const standUpLean = clamp(-this.crouchVel * 0.042, 0, 0.18) * Math.sin(this.crouch * Math.PI) - clamp(this.stanceDip * 0.9, 0, 0.045);
    // rising from prone arches chest upward first before straightening
    const proneLiftArch = this.proneVel < -0.15 ? -clamp(-this.proneVel * 0.08, 0, 0.22) * proneMid : clamp(this.proneVel * 0.04, 0, 0.10) * proneMid;
    const baseLean = s.rest && !s.ads && lp < 0.3 && !cr
      ? -0.045 // open chest, natural upright relaxed posture
      : (armed ? (s.ads ? 0.10 * (1 - cr) : 0.02) + 0.08 * run * go * (1 - spr * 1.6) * (1 - upW) - 0.14 * cr : -0.08 * cr)
        // runners lean from two degrees at a stroll to ten flat out, into a hill and a touch back going down one
        + upW * (lerp(0.02 + 0.012 * sp, 0.045 + 0.019 * sp, this.runK) + clamp(this.grade * 0.42, -0.08, 0.22) + 0.018 * s.bag);
    const lean = baseLean + this.surge * 0.85 + landTuck + crouchDownTuck + standUpLean + proneLiftArch;
    // head anticipates turns smoothly (head leads chest leads hips) while staying strictly within anatomical neck limits
    const turnLead = !s.swim && lp < 0.3 && !s.sit && !s.rest ? clamp(this.turnVel * 0.095, -0.30, 0.30) : 0;
    const lookYaw = lp < 0.3 && this.swim <= 0.4 ? clamp(-blade + this.gazeNow + turnLead, -0.82, 0.82) : 0;
    if (!s.swim) {
      // distribute gaze & turn anticipation gradually through the spine so turns feel fluid, never stiff
      const twist = clamp((blade - legs) * (1 - lp), -0.68, 0.68);
      const bankSpine = this.bank * 0.78 * (1 - lp);
      // natural pelvic/thoracic counter-rotation while walking/jogging & subtle idle weight-shift balance
      const strideWalk = moving && !s.sit && lp < 0.2 && this.zed < 0 ? Math.sin(this.gait * Math.PI * 2) * go * (1 - spr * 0.4) * (1 - upW) : 0;
      // the chest turns against the pelvis so the body as a whole does not spin; hands on a rifle hold it nearly still
      const G6 = this.stride;
      const sTurn = upW * (G6.hip.turn - G6.chest * (armed ? 0.3 : 1));
      const sRoll = -upW * G6.hip.roll * 0.85;
      const walkHipRoll = strideWalk * (this.isFemale ? 0.036 : 0.022);
      const walkCounterTwist = strideWalk * (armed ? 0.025 : 0.055);
      const idleRoll = idleShift * (this.isFemale ? 0.028 : 0.018);
      SPINE.forEach((n, i) => {
        const counter = [walkCounterTwist * 0.5, -walkCounterTwist * 0.25, -walkCounterTwist * 0.45][i];
        const poiseRoll = [walkHipRoll - idleRoll, -walkHipRoll * 0.5 + idleRoll * 0.45, -walkHipRoll * 0.4 + idleRoll * 0.55][i];
        this.spin(n, UP, twist * [0.26, 0.34, 0.40][i] + lookYaw * [0.0, 0.10, 0.16][i] + counter + sTurn * [0.2, 0.35, 0.45][i]);
        this.spin(n, right, (px * 0.62 - lean) * [0.26, 0.34, 0.40][i]);
        const lat = (this.lean * 0.62 + bankSpine) * [0.25, 0.35, 0.40][i] + poiseRoll + sRoll * [0.45, 0.35, 0.2][i];
        if (Math.abs(lat) > 0.002) this.spin(n, fwdV, lat);
      });
      // passengers feel cornering/centrifugal forces; motorcycle pillion leans harmoniously with the bike
      if (s.sit) {
        const q = s.sit;
        const spec = q.type !== undefined ? VEHICLES[q.type] : null;
        const vehYaw = spec?.bench?.side && q.seat !== undefined && spec.seats[q.seat]
          ? q.yaw - Math.sign(spec.seats[q.seat][0]) * Math.PI * 0.5
          : q.yaw;
        const vFwd = V().set(-Math.sin(vehYaw), 0, -Math.cos(vehYaw));
        const vRight = V().set(Math.cos(vehYaw), 0, -Math.sin(vehYaw));
        const spK = clamp(Math.abs(q.speed ?? 0) / 14, 0, 1);
        const wantSitLean = q.type === 5
          ? clamp((q.steer ?? 0) * spK * 0.14 - (q.roll ?? 0) * 0.18, -0.26, 0.26)
          : clamp(-(q.steer ?? 0) * spK * 0.14, -0.18, 0.18);
        this.rideLean += (wantSitLean - this.rideLean) * k(7);
        const pillionTuck = q.type === 5 && !s.ads ? clamp((Math.abs(q.speed ?? 0) - 6) / 18, 0, 1) * 0.16 : 0;
        this.rideTuck += (pillionTuck - this.rideTuck) * k(6);
        SPINE.forEach((n, i) => {
          const w = [0.28, 0.34, 0.38][i];
          if (Math.abs(this.rideLean) > 0.002) this.spin(n, vFwd, this.rideLean * w);
          if (this.rideTuck > 0.002) this.spin(n, vRight, -this.rideTuck * w);
        });
      } else if (s.tiller) {
        // boat skipper leans subtly with tiller steering and boat roll, torso turned slightly toward the stern grip
        const tSteer = s.tiller.steer ?? 0;
        const tRoll = s.tiller.roll ?? 0;
        const wantSkipLean = clamp(-tSteer * 0.15 - tRoll * 0.20, -0.24, 0.24);
        this.rideLean += (wantSkipLean - this.rideLean) * k(6.5);
        SPINE.forEach((n, i) => {
          const w = [0.28, 0.34, 0.38][i];
          if (Math.abs(this.rideLean) > 0.002) this.spin(n, fwdV, this.rideLean * w);
          if (i > 0) this.spin(n, UP, -0.16 * w);
        });
      } else {
        this.rideLean += (0 - this.rideLean) * k(8);
        this.rideTuck += (0 - this.rideTuck) * k(8);
      }
      // arms that carry a rifle do not swing: the shoulders keep their line while the hips turn under them
      if (armed && lp < 0.5 && !s.rest) {
        B.LeftArm.getWorldPosition(b);
        B.RightArm.getWorldPosition(a);
        const off = clamp(angDiff(s.yaw + blade - upW * this.stride.chest * 0.35, Math.atan2(b.z - a.z, a.x - b.x)), -0.75, 0.75) * (moving ? 0.78 * go : 0) * (1 - lp);
        this.spin('Spine1', UP, off * 0.48);
        this.spin('Spine2', UP, off * 0.52);
      }
    }
    if (lp > 0.3) {
      // chest up on the elbows, eyes ahead (smoothly stabilizing head pitch during prone entry/exit)
      const th = this.crawlT * Math.PI * 2;
      const work = clamp(speed / 0.6, 0, 1) * lp;
      const midHeadLift = proneMid * 0.28;
      for (const [n, r] of [['Spine', 0.03], ['Spine1', 0.08], ['Spine2', 0.12], ['Neck', 0.45 + midHeadLift * 0.4], ['Head', 0.42 + midHeadLift * 0.6 + clamp(s.pitch, -0.3, 0.6) * 0.5]] as const) this.spin(n, bodyR, r * lp);
      // the leading shoulder reaches and dips, the head stays on the target
      const prYaw = clamp(angDiff(s.yaw, by), -0.68, 0.68);
      this.spin('Spine1', bodyF, Math.sin(th) * 0.11 * work);
      this.spin('Spine2', UP, Math.sin(th) * 0.17 * work);
      this.spin('Neck', UP, -Math.sin(th) * 0.10 * work + prYaw * 0.38);
      this.spin('Head', UP, prYaw * 0.62);
    } else if (this.swim > 0.4) this.spin('Head', right, 0.35 * clamp(speed / 1.2, 0, 1));
    else {
      // anatomically balanced neck & head: clamped yaw per joint, counter-pitched against torso lean & prone transition
      const cheek = armed && !pistol && s.ads ? 1 : 0;
      const neckYaw = clamp(lookYaw * 0.32, -0.32, 0.32);
      const headYaw = clamp(lookYaw * 0.42, -0.45, 0.45);
      const neckPitch = px * 0.16 + lean * 0.55 + proneMid * 0.18 - cheek * 0.04;
      const headPitch = px * 0.22 + lean * 0.32 + proneMid * 0.22 - cheek * 0.06;
      this.spin('Neck', UP, neckYaw);
      this.spin('Neck', right, neckPitch);
      this.spin('Head', UP, headYaw);
      this.spin('Head', right, headPitch);
      if (cheek) {
        this.spin('Neck', fwdV, 0.08);
        this.spin('Head', fwdV, 0.12);
      }
      // gentle shoulder relaxation in standing rest pose so collar & neck stay clean
      if (s.rest && !s.ads) {
        this.spin('LeftShoulder', right, 0.06);
        this.spin('RightShoulder', right, 0.06);
      }
    }
    // subtle resting physiological breathing so characters never look frozen like statues
    const gasp = s.tired ?? 0;
    if (lp < 0.3 && !s.swim && this.zed < 0) {
      const calm = 1 - spr * 0.55;
      const restB = Math.sin(performance.now() * 0.00176 + this.root.id * 1.13) * (1 - gasp * 0.7) * calm;
      // gentle open-chest breathing (avoids pitching head downward)
      this.spin('Spine1', right, restB * 0.010);
      this.spin('Spine2', right, restB * 0.014);
      this.spin('LeftShoulder', fwdV, -restB * 0.009);
      this.spin('RightShoulder', fwdV, restB * 0.009);
      this.spin('Neck', right, -restB * 0.012);
      this.spin('Head', right, -restB * 0.008);
    }
    // spent lungs: bent forward, chest and shoulders pumping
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
    // the kick of its own gun runs from the shoulder into the chest, the head stays on the sights
    this.shoveV += (-190 * this.shove - 21 * this.shoveV) * sdt;
    this.shove = clamp(this.shove + this.shoveV * sdt, -0.03, 0.13);
    if (this.shove > 0.0008 && armed) {
      const kb = this.shove * (1 - 0.7 * lp);
      this.spin('Spine', right, kb * 0.3);
      this.spin('Spine1', right, kb * 0.4);
      this.spin('Spine2', right, kb * 0.3);
      if (!pistol) this.spin('Spine2', UP, -kb * 0.7);
      this.spin('Neck', right, -kb * 0.55);
      this.spin('Head', right, -kb * 0.35);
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
    // walking, the arms swing further back than forward; the clip holds both of them out in front
    if (upW > 0.01 && !armed && !s.using && !this.gesture) for (const n of ['LeftArm', 'RightArm']) this.spin(n, right, -0.2 * upW * (1 - this.runK));
    if (this.zed >= 0 && !s.swim && lp < 0.4) this.shamble(s, dt, right, fwdV, speed);
    else if (armed) this.holdGun(s, dt, run * go, right, blade);
    else {
      if (this.gunId) this.sling();
      if (s.tiller) {
        const tgt = V().set(s.tiller.x, s.tiller.y, s.tiller.z);
        this.ik('RightArm', 'RightForeArm', 'RightHand', tgt, V().copy(right).add(t1.set(-fx * 0.6, -0.4, -fz * 0.6)));
        const ax = this.K.axes;
        this.hand('RightHand', ax.rf, ax.rp, V().set(-fx, -0.25, -fz), V().copy(right).multiplyScalar(-0.7).addScaledVector(UP, -0.6));
        for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) B[`RightHand${f}${i}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 0.92);
      } else if (lp > 0.4 && !s.using) {
        // crawling without a gun: forearms reach out in turn
        for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
          B[sd + 'Arm'].getWorldPosition(a);
          const r = Math.sin(this.crawlT * Math.PI * 2 + (sg > 0 ? Math.PI : 0)) * clamp(speed, 0, 1);
          const tgt = V().copy(a).addScaledVector(bodyR, sg * 0.04).addScaledVector(bodyF, 0.3 + r * 0.2);
          tgt.y = this.root.position.y + 0.05 + Math.max(0, r) * 0.05;
          this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', tgt, V().copy(bodyR).multiplyScalar(sg).addScaledVector(UP, -0.6));
        }
      } else if (close && trot > 0.05 && !s.swim && !s.sit && !s.using && !this.gesture && lp < 0.3 && this.air < 0.5) {
        // running empty-handed: the clip carries its arms wide like a wrestler. Here elbows stay bent and brush the ribs,
        // each hand travels from the hip to the breastbone, opposite to the leg on its side
        const wv = Math.cos(this.gait * Math.PI * 2 - 0.35);
        const amp = 0.46 + 0.34 * spr;
        for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
          const sh = B[sd + 'Arm'].getWorldPosition(V());
          const el = B[sd + 'ForeArm'].getWorldPosition(V());
          const cur = B[sd + 'Hand'].getWorldPosition(V());
          const [l1, l2] = [sh.distanceTo(el), el.distanceTo(cur)];
          const sw2 = wv * sg;
          const th = -0.24 + amp * sw2 + (sw2 < 0 ? 0.12 * sw2 : 0);
          const fl2 = th + 1.52 + 0.30 * sw2; // closes as it comes up, opens behind the hip
          el.copy(sh).addScaledVector(UP, -Math.cos(th) * l1).addScaledVector(fwdV, Math.sin(th) * l1).addScaledVector(right, sg * (0.15 + 0.03 * Math.abs(sw2)) * l1);
          const fd = V().copy(UP).multiplyScalar(-Math.cos(fl2)).addScaledVector(fwdV, Math.sin(fl2)).addScaledVector(right, -sg * (0.16 + 0.20 * Math.max(0, sw2))).normalize();
          const tgt = V().copy(el).addScaledVector(fd, l2);
          const wt = clamp(trot * 1.15, 0, 1) * (1 - cr);
          cur.lerp(tgt, wt);
          this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', cur, V().copy(el).sub(sh.add(tgt).multiplyScalar(0.5)));
          if (wt > 0.5) {
            const ax = this.K.axes;
            this.hand(sd + 'Hand', sd === 'Left' ? ax.lf : ax.rf, sd === 'Left' ? ax.lp : ax.rp, fd, V().copy(right).multiplyScalar(-sg).addScaledVector(UP, -0.25));
            for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) B[`${sd}Hand${f}${i}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 0.62 + i * 0.1);
          }
        }
      } else if (!s.swim && !s.sit && !s.using && !this.gesture && lp < 0.3 && cr > 0.08 && !moving) {
        // poised unarmed crouch balance: elbows naturally bent near thighs/ribs instead of dangling straight to the ground
        const poise = cr * (1 - lp) * clamp(1 - speed / 0.6, 0, 1);
        const hPos = B.Hips.getWorldPosition(V());
        const ax = this.K.axes;
        for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
          const cur = B[sd + 'Hand'].getWorldPosition(V());
          const tgt = V().copy(hPos)
            .addScaledVector(right, sg * (this.isFemale ? 0.21 : 0.24) * this.size)
            .addScaledVector(fwdV, (sg < 0 ? 0.26 : 0.21) * this.size)
            .addScaledVector(UP, (sg < 0 ? 0.07 : 0.03) * this.size);
          cur.lerp(tgt, poise * 0.85);
          this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', cur, V().copy(right).multiplyScalar(sg * 0.72).addScaledVector(fwdV, -0.55).addScaledVector(UP, -0.55));
          if (poise > 0.35) {
            this.hand(sd + 'Hand', sd === 'Left' ? ax.lf : ax.rf, sd === 'Left' ? ax.lp : ax.rp, V().copy(fwdV).addScaledVector(UP, -0.25), V().copy(right).multiplyScalar(-sg).addScaledVector(UP, -0.45));
            for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) B[`${sd}Hand${f}${i}`]?.quaternion.setFromAxisAngle(t1.set(0, 0, 1), 0.42);
          }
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
    // compute hip & foot IK targets in the vehicle's tilted local frame (respecting pitch & roll)
    this.pivot.getWorldQuaternion(q1);
    const u = V().set(0, 1, 0).applyQuaternion(q1).normalize();
    const f = V().set(-Math.sin(w), 0, -Math.cos(w));
    f.addScaledVector(u, -f.dot(u)).normalize();
    const r = V().crossVectors(f, u).normalize();
    const at = (x: number, y: number, z: number) => V().copy(this.root.position).addScaledVector(r, x).addScaledVector(f, z).addScaledVector(u, y);
    const isPillion = q.type === 5;
    const h = at(0, q.h, isPillion ? -0.02 : -0.04);
    B.Hips.parent!.worldToLocal(h);
    B.Hips.position.copy(h);
    B.Hips.updateMatrixWorld(true);
    const kneeUp = isPillion ? 0.45 : 0.7;
    const kneeSpread = isPillion ? 0.34 : 0.25;
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', at(sg * q.w, q.y, q.feet), V().copy(f).addScaledVector(u, kneeUp).addScaledVector(r, sg * kneeSpread));
    }
  }

  /** Seated on the bike/sidecar/tuk-tuk: hips on the saddle, feet on the pegs (or left foot planted at stop), hands on the grips. */
  private ridePose(s: OperatorState, dt: number, _fx: number, _fz: number) {
    const B = this.B;
    const ride = s.ride!;
    const isBike = ride.type === 5;
    const vSpeed = ride.speed ?? 0;
    const vAccel = ride.accel ?? 0;
    const vRoll = ride.roll ?? 0;
    const vSteer = ride.steer;
    const k = (r: number) => (dt <= 0 ? 1 : 1 - Math.exp(-r * dt));

    // orthonormal basis of the tilted vehicle frame (pivot already holds R_y(yaw) * R_x(vehPitch) * R_z(vehRoll))
    this.pivot.getWorldQuaternion(q1);
    const vRight = V().set(1, 0, 0).applyQuaternion(q1).normalize();
    const vUp = V().set(0, 1, 0).applyQuaternion(q1).normalize();
    const vFwd = V().set(0, 0, -1).applyQuaternion(q1).normalize();
    const at = (r: number, y: number, f: number) => V().copy(this.root.position).addScaledVector(vRight, r).addScaledVector(vUp, y).addScaledVector(vFwd, f);

    // motorcycle left foot-down at idle/stop
    const wantFootDown = isBike && Math.abs(vSpeed) < 1.3 ? 1 : 0;
    this.footDown += (wantFootDown - this.footDown) * k(wantFootDown ? 7 : 10);

    const m = VEHICLES[ride.type].helm;
    const h = at(0, m ? m.hip[0] : 0.66, m ? m.hip[1] : -0.12);
    B.Hips.parent!.worldToLocal(h);
    B.Hips.position.copy(h);
    B.Hips.updateMatrixWorld(true);

    // feet on pegs, with left foot-down blend on stopped motorcycle & inside knee open into high-speed corners
    const cornerK = clamp(Math.abs(vSpeed) / 14, 0, 1);
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      const footTgt = m ? at(sg * m.foot[0], m.foot[1], m.foot[2]) : at(sg * 0.19, 0.19, 0.06);
      if (isBike && sg < 0 && this.footDown > 0.005) {
        const gFoot = at(-0.34, 0.04, 0.04);
        if (this.K.ground) {
          const gy = this.K.ground(gFoot.x, gFoot.z, this.root.position.y + 0.2);
          gFoot.y = Math.max(gy + 0.08, Math.min(gFoot.y, gy + 0.14));
        }
        footTgt.lerp(gFoot, this.footDown);
        // subtle lift arc as the foot swings out between peg and tarmac
        footTgt.addScaledVector(vUp, Math.sin(this.footDown * Math.PI) * 0.05);
      }
      const insideOpen = isBike ? clamp((sg * vSteer * 0.65 + sg * -vRoll * 1.15) * cornerK, 0, 1) : 0;
      const footDownOut = isBike && sg < 0 ? this.footDown * 0.35 : 0;
      const kp = V().copy(vFwd).addScaledVector(vUp, 0.35).addScaledVector(vRight, sg * (0.35 + insideOpen * 0.62 + footDownOut));
      this.ik(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', footTgt, kp);
    }

    // upper spine cornering lean, high-speed sporty tuck, and braking brace
    const baseTuck = isBike ? 0.21 : 0.12;
    const speedTuck = isBike ? clamp((Math.abs(vSpeed) - 10) / 16, 0, 1) * 0.26 : 0;
    const accelLean = isBike ? clamp(vAccel * 0.018, -0.14, 0.12) : clamp(vAccel * 0.012, -0.09, 0.08);
    this.rideTuck += (baseTuck + speedTuck + accelLean - this.rideTuck) * k(7);

    const wantLean = isBike
      ? clamp(-vRoll * 0.36 + vSteer * cornerK * 0.16, -0.32, 0.32)
      : clamp(vSteer * cornerK * 0.14, -0.18, 0.18);
    this.rideLean += (wantLean - this.rideLean) * k(8);

    SPINE.forEach((n, i) => {
      const w = [0.28, 0.34, 0.38][i];
      this.spin(n, vRight, -this.rideTuck * w);
      if (Math.abs(this.rideLean) > 0.002) this.spin(n, vFwd, this.rideLean * w);
    });

    // look into the turn & counter-roll head so rider's eyes stay level with the horizon
    const wantHeadYaw = clamp(-vSteer * (isBike ? 0.32 : 0.24) + (isBike ? vRoll * 0.18 : 0), -0.45, 0.45);
    this.rideHeadYaw += (wantHeadYaw - this.rideHeadYaw) * k(10);
    const headUp = this.rideTuck * 0.72;
    const headLevelRoll = isBike
      ? clamp(-(-this.vehRoll * 0.74 + this.rideLean * 0.68), -0.48, 0.48)
      : clamp(-(-this.vehRoll * 0.55 + this.rideLean * 0.5), -0.32, 0.32);
    this.spin('Neck', vUp, this.rideHeadYaw * 0.42);
    this.spin('Neck', vRight, headUp * 0.48);
    this.spin('Neck', vFwd, headLevelRoll * 0.40);
    this.spin('Head', vUp, this.rideHeadYaw * 0.58);
    this.spin('Head', vRight, headUp * 0.52);
    this.spin('Head', vFwd, headLevelRoll * 0.60);

    // handlebar grip IK (world grips from rotating fork mesh, or circular arc fallback) + wrist tangent & throttle twist
    const steerAng = -vSteer * 0.42;
    const cs = Math.cos(steerAng);
    const sn = Math.sin(steerAng);
    const barFwd = V().copy(vFwd).multiplyScalar(cs).addScaledVector(vRight, -sn).normalize();
    const hx = m ? m.hand[0] : 0.31;
    const hy = m ? m.hand[1] : 0.885;
    const hz = m ? m.hand[2] : 0.44;
    const sweep = 0.06;
    const ax = this.K.axes;
    for (const [sd, sg] of [['Left', -1], ['Right', 1]] as const) {
      const worldGrip = sg < 0 ? ride.leftGrip : ride.rightGrip;
      let gripTgt: THREE.Vector3;
      if (worldGrip) {
        gripTgt = V().set(worldGrip.x, worldGrip.y, worldGrip.z);
      } else {
        const ox = sg * hx;
        const oz = -sweep;
        gripTgt = at(ox * cs - oz * sn, hy, hz + sweep + ox * sn + oz * cs);
      }
      const elbowPole = V().copy(vRight).multiplyScalar(sg * 0.82).addScaledVector(vUp, -0.62).addScaledVector(vFwd, -0.18);
      this.ik(sd + 'Arm', sd + 'ForeArm', sd + 'Hand', gripTgt, elbowPole);
      const throttle = sg > 0 ? clamp(vAccel * 0.06 + clamp(Math.abs(vSpeed) / 25, 0, 1) * 0.24, 0, 0.45) : 0;
      const wf = V().copy(barFwd).addScaledVector(vUp, -0.35 + throttle * 0.72).normalize();
      const wp = V().copy(vUp).multiplyScalar(-1).addScaledVector(barFwd, -0.35 - throttle * 0.62).normalize();
      this.hand(sd + 'Hand', sg < 0 ? ax.lf : ax.rf, sg < 0 ? ax.lp : ax.rp, wf, wp);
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
    const kv = GUNS[id].kickV;
    this.recoil *= Math.exp(-13 * dt);
    const flat = this.prone;
    const sp = Math.hypot(s.vx, s.vz);
    this.cradle += ((flat > 0.6 && sp > 0.22 && !s.ads && this.recoil < 0.1 && !s.reloading ? 1 : 0) - this.cradle) * (1 - Math.exp(-8 * dt));
    const lowT = flat > 0.5 || s.ads ? 0 : s.rest ? 0.92 : clamp(0.3 + run * 0.62, 0, 1);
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
    // relaxed carry keeps both shoulders balanced and open instead of twisting across the stomach
    eul.set(pitch * (1 - low * 0.6) - low * (pistol ? 0.48 : 0.46) + rl * 0.32 + this.recoil * (0.02 + kv * 2.2) + breath * 0.008 * (1 - flat) + bob * 0.03 * low, s.yaw + low * (pistol ? 0.1 : 0.58) + sway * 0.12, rl * -0.42 + low * 0.13 + sway * 0.08);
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
      G.copy(sh).add(t1.set(0.042 - low * 0.02, 0.055 - low * 0.14 + bob * 0.014 * low, -0.275 - low * 0.02 + this.recoil * (0.022 + kv)).applyQuaternion(qg));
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
    const lw = clamp(low, 0, 1);
    // keep left hand naturally aligned closer to the forearm/barrel angle when carried low instead of snapping sideways
    const fl = V().set(lerp(0.58, 0.34, lw), lerp(0.14, 0.06, lw), lerp(-0.80, -0.94, lw)).applyQuaternion(qa).normalize();
    // the palm under the fore-end, fingers wrapped securely around the handguard
    const hold = (out: THREE.Vector3) => out.set(an.l[0], an.l[1] - (pistol ? 0.028 : 0.030), an.l[2]).applyQuaternion(qa).add(G).addScaledVector(fl, lerp(-0.082, -0.062, lw) + this.reach[1]);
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
    const tuck = low * run * (1 - flat); // elbows come in to the ribs once the feet hurry
    const pr = V().copy(right).multiplyScalar(0.76 + flat * 0.32 - 0.46 * tuck).addScaledVector(dn, 0.85);
    const pl = V().copy(right).multiplyScalar(-0.42 - flat * 0.35 + 0.26 * tuck).addScaledVector(dn, 0.95);
    const fr = V().set(-0.08, 0.24, -0.96).applyQuaternion(qa);
    this.ik('RightArm', 'RightForeArm', 'RightHand', wrist(an.r, 0.024, -0.032, 0.068).addScaledVector(fr, this.reach[0]), pr);
    this.hand('RightHand', K.axes.rf, K.axes.rp, fr, V().set(-1, -0.08, 0.10).applyQuaternion(qa));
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
    this.auraFx?.dispose();
    this.mixer.stopAllAction();
    this.body.forEach((b2) => b2.skeleton.dispose());
    this.root.removeFromParent();
  }
}
export { angDiff };
