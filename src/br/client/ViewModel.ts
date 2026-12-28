import * as THREE from 'three';
import { readLook, type Look } from '../shared/avatar';
import { ATT, isGun, isMelee, type GunId, type MeleeId } from '../shared/items';
import { toolGeometry } from './tools';
import { PAINTS, SKIN_GLSL, SUPP_LEN, fixNormals, gunGeometry, partsGeometry } from './guns';
import { AURA_TIME, GUN_AURA_GLSL, GunAuraFx, auraVisual, tickAuraTime } from './gunAura';
import { weapon, type Weapon } from './armory';
import { FpArms } from './arms';
import type { OperatorKit } from './Operator';

let ret: THREE.CanvasTexture | null = null;
/** Thin ring and dot that leaves the target visible. */
function reticle() {
  if (ret) return ret;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.strokeStyle = g.fillStyle = g.shadowColor = '#fff';
  g.shadowBlur = 9; // keeps the mark solid when it is a few pixels wide
  g.lineWidth = 8;
  g.beginPath();
  g.arc(128, 128, 74, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(128, 128);
    g.rotate((i * Math.PI) / 2);
    g.fillRect(-4, -98, 8, 24);
    g.restore();
  }
  g.beginPath();
  g.arc(128, 128, 17, 0, Math.PI * 2);
  g.fill();
  ret = new THREE.CanvasTexture(c);
  ret.anisotropy = 4;
  return ret;
}

interface Held { g: THREE.Group; w: Weapon; body: THREE.Mesh; mag: THREE.Mesh | null; bolt: THREE.Mesh | null; pump: THREE.Mesh | null; dot: THREE.Mesh | null; scope: THREE.Mesh | null; ret: THREE.Mesh | null; tip: THREE.Object3D }

/** First-person weapon. Drawn in a thin slice of the depth range so it never clips into walls. */
export class ViewModel {
  holder = new THREE.Group();
  private cache = new Map<GunId | MeleeId, Held>();
  private cur: Held | null = null;
  /** the two grips in gun space; the arms reach for them */
  private hands: { l: THREE.Object3D; r: THREE.Object3D } | null = null;
  private rig: FpArms | null = null;
  id: GunId | MeleeId | null = null;
  /** 1 under a roof: the open sky no longer lights the gun */
  private indoor = { value: 0 };
  /** 1 at the eye: the stock is against the cheek and out of sight */
  private aim = { value: 0 };
  private equip = 0;
  /** how far the arms have come up behind the sights */
  private pose1 = 0;
  private kickZ = 0;
  private kickR = 0;
  private kickX = 0;
  private bob = 0;
  private swX = 0;
  private swY = 0;
  private pump = 0;
  private cycle = 0;
  private t = 0;
  private roll = 0;
  private dip = 0;
  private lastY = 0;
  private mat: THREE.MeshStandardMaterial;
  private auraIdx = 0;
  private auraFx: GunAuraFx | null = null;
  constructor(private adopt: (m: THREE.Material) => void, private skin: string, private kit: OperatorKit, private look: Look, private noise: THREE.Texture) {
    this.holder.position.set(0.24, -0.22, -0.25);
    this.auraIdx = readLook(look).aura;
    this.mat = this.gunFinish();
    if (this.auraIdx > 0) {
      this.auraFx = new GunAuraFx(true);
      this.auraFx.setAura(this.auraIdx);
    }
  }
  /** Update first-person sleeves (including after warmup preload, e.g. for TDM team colors). */
  sleeves(look: Look) {
    this.look = look;
    this.rig?.redress(look);
  }
  private arms() {
    if (this.hands) return this.hands;
    const m = this.kit.avatar.material(this.adopt);
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      prev.call(m, s, r);
      s.uniforms.uIn = this.indoor;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uIn;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvec3 dim = mix(vec3(1.0), vec3(0.56, 0.50, 0.43), uIn); reflectedLight.indirectDiffuse *= dim; reflectedLight.indirectSpecular *= dim;');
    };
    this.shallow(m, 'br-sleeves:vm');
    this.rig = new FpArms(this.kit, this.look, m);
    this.rig.root.visible = false;
    this.hands = { l: new THREE.Object3D(), r: new THREE.Object3D() };
    return this.hands;
  }
  private build(id: GunId | MeleeId): Held {
    let v = this.cache.get(id);
    if (v) return v;
    const w = isMelee(id) ? held(id) : weapon(id);
    const g = new THREE.Group();
    const mesh = (geo: THREE.BufferGeometry | null) => {
      if (!geo) return null;
      const m = new THREE.Mesh(geo, this.mat);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.renderOrder = -5;
      g.add(m);
      return m;
    };
    let r: THREE.Mesh | null = null;
    if (w.lens) {
      const rm = new THREE.MeshBasicMaterial({ map: reticle(), color: new THREE.Color(3.4, 0.05, 0.04), transparent: true, depthWrite: false });
      this.shallow(rm, 'br-ret:vm');
      r = new THREE.Mesh(new THREE.PlaneGeometry(0.017, 0.017), rm);
      r.position.copy(w.lens);
      r.renderOrder = 33;
      r.frustumCulled = false;
      g.add(r);
    }
    const tip = new THREE.Object3D();
    g.add(tip);
    v = { g, w, body: mesh(w.body)!, mag: mesh(w.mag), bolt: mesh(w.bolt), pump: mesh(w.pump), dot: mesh(w.dot), scope: mesh(w.scope), ret: r, tip };
    this.cache.set(id, v);
    return v;
  }
  /** One material for every part of every gun: finish comes from the vertices, wear and grain from noise in gun space. */
  private gunFinish() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true });
    this.adopt(m);
    const k = PAINTS[this.skin];
    const au = auraVisual(this.auraIdx);
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      prev.call(m, s, r);
      s.uniforms.uGrain = { value: this.noise };
      s.uniforms.uIn = this.indoor;
      s.uniforms.uAim = this.aim;
      s.uniforms.uSkin = { value: new THREE.Vector4(...(k?.c ?? [0, 0, 0]), k ? 1 : 0) };
      s.uniforms.uGlow = { value: new THREE.Vector3(...(k?.g ?? [0, 0, 0])) };
      s.uniforms.uSkin2 = { value: new THREE.Vector4(...(k?.s ?? [0, 0, 0]), k?.s ? 1 : 0) };
      s.uniforms.uSkinP = { value: new THREE.Vector3(k?.r ?? 0.5, k?.m ?? 0.5, k?.pat ?? 0) };
      s.uniforms.uAura1 = { value: new THREE.Vector4(...(au?.c1 ?? [0, 0, 0]), au?.rim ?? 0) };
      s.uniforms.uAura2 = { value: new THREE.Vector4(...(au?.c2 ?? [0, 0, 0]), au?.styleId ?? 0) };
      s.uniforms.uAuraT = AURA_TIME;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPbr; varying vec2 vPbr; varying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp = position; vPbr = aPbr;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uGrain; uniform float uIn; uniform float uAim; uniform vec4 uSkin; uniform vec4 uSkin2; uniform vec4 uAura1; uniform vec4 uAura2; uniform vec3 uSkinP; uniform vec3 uGlow; uniform float uAuraT; float gVein = 0.0; float gRoughDelta = 0.0; varying vec3 vOp; varying vec2 vPbr; float gRough = 0.0; vec2 gP;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vViewPosition.z < mix(0.13, 0.075, uAim)) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>
        gP = vPbr; float metal = smoothstep(0.24, 0.4, vPbr.y), wood = 1.0 - smoothstep(0.055, 0.08, vPbr.y);
        float g1 = texture2D(uGrain, vOp.zy * vec2(3.0, 5.0) + vOp.x * 4.0).r, g2 = texture2D(uGrain, vOp.zy * 17.0 + vOp.x * 23.0).b;
        float paint = uSkin.w * step(0.34, vPbr.x) * step(max(vColor.r, vColor.g), 0.27);
        ${SKIN_GLSL}
        gVein *= paint;
        diffuseColor.rgb = mix(diffuseColor.rgb, gSk, paint); gP = mix(gP, vec2(uSkinP.x + gRoughDelta, uSkinP.y), paint);
        float scr = texture2D(uGrain, vec2(vOp.z * 2.2 + vOp.x, (vOp.y + vOp.x * 0.7) * 90.0)).g;
        float bend = length(fwidth(normalize(vNormal))) / max(1e-5, length(fwidth(vViewPosition)));
        float wear = metal * smoothstep(70.0, 280.0, bend) * smoothstep(0.34, 0.66, g1);
        vec3 cm = diffuseColor.rgb * (0.80 + 0.40 * g1); cm = mix(cm, cm * 1.7 + 0.05, max(wear * 0.8, smoothstep(0.74, 0.86, scr) * 0.16));
        float ring = texture2D(uGrain, vec2(vOp.z * 1.6 + vOp.x * 0.5, (vOp.y + vOp.x * 0.6) * 13.0)).r, pore = texture2D(uGrain, vec2(vOp.z * 6.0, (vOp.y + vOp.x * 0.6) * 95.0)).g;
        vec3 cw = diffuseColor.rgb * (0.55 + 0.9 * smoothstep(0.25, 0.75, ring)) * (1.0 - 0.35 * smoothstep(0.62, 0.80, pore));
        vec3 cp = diffuseColor.rgb * (0.86 + 0.28 * g2);
        diffuseColor.rgb = mix(mix(cp, cw, wood), cm, metal);
        gRough = mix(mix((g2 - 0.5) * 0.2, (pore - 0.5) * 0.3, wood), (g1 - 0.5) * 0.26 + (g2 - 0.5) * 0.18 - wear * 0.14, metal);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlow * gVein;
        ${GUN_AURA_GLSL}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gP.x + gRough, 0.06, 1.0);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gP.y * 0.9;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvec3 dim = mix(vec3(1.0), vec3(0.56, 0.50, 0.43), uIn); reflectedLight.indirectDiffuse *= dim; reflectedLight.indirectSpecular *= dim;');
    };
    m.customProgramCacheKey = () => 'br-arms2';
    this.shallow(m, 'br-arms2:vm');
    return m;
  }
  /** Squeeze a material into the front slice of the depth range. */
  private shallow(mt: THREE.Material, key: string) {
    const prev = mt.onBeforeCompile;
    mt.onBeforeCompile = (s, r) => {
      prev.call(mt, s, r);
      // behind the sights the stock falls away under the chin instead of filling the picture
      const drop = s.uniforms.uAim ? 'mvPosition.y -= uAim * 1.15 * pow(max(0.0, 0.25 + mvPosition.z), 1.18); gl_Position = projectionMatrix * mvPosition;\n' : '';
      if (drop) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uAim;');
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + drop + 'gl_Position.z = gl_Position.w * (-0.9995 + 0.004 * clamp(-mvPosition.z, 0.0, 1.5));');
    };
    mt.customProgramCacheKey = () => key;
  }
  // ------------------------------------------------------------------ bolt-on parts
  private att = -1;
  private zoom = -1;
  private parts = new Map<string, THREE.Mesh | null>();
  private shown: THREE.Mesh | null = null;
  private dress(id: GunId, att: number, zoom: number) {
    const v = this.cur!;
    this.att = att;
    this.zoom = zoom;
    if (this.shown) this.shown.visible = false;
    const key = `${id}:${att & ~ATT.emag}`;
    let m = this.parts.get(key);
    if (m === undefined) {
      const g = partsGeometry(id, att, v.w.muzzle);
      m = g ? new THREE.Mesh(g, this.mat) : null;
      if (m) {
        m.frustumCulled = false;
        m.receiveShadow = true;
        m.renderOrder = -5;
        v.g.add(m);
      }
      this.parts.set(key, m);
    }
    if (m) m.visible = true;
    this.shown = m;
    v.tip.position.copy(v.w.muzzle);
    if (att & ATT.supp) v.tip.position.z -= SUPP_LEN - 0.03;
    if (v.mag) v.mag.scale.y = att & ATT.emag ? 1.25 : 1;
    const glass = zoom > 0 && !!v.scope;
    if (v.scope) v.scope.visible = glass;
    if (v.dot) v.dot.visible = !glass;
    if (v.ret) v.ret.visible = !glass;
  }
  /** Start of a blow; it lasts as long as the tool is heavy. */
  private sw = 0;
  private swDur = 1;
  swing(sec: number) {
    this.sw = this.swDur = sec;
  }
  preload(ids: GunId[]) {
    this.arms();
    ids.forEach((i) => this.build(i));
  }
  set(id: GunId | MeleeId | null, att = 0, zoom = 0) {
    if (id === this.id) {
      if (isGun(id ?? '') && (att !== this.att || zoom !== this.zoom)) this.dress(id as GunId, att, zoom);
      return;
    }
    if (this.cur) this.holder.remove(this.cur.g);
    this.id = id;
    this.cur = id ? this.build(id) : null;
    if (this.cur) {
      this.holder.add(this.cur.g);
      this.arms();
      if (this.holder.parent && this.rig!.root.parent !== this.holder.parent) this.holder.parent.add(this.rig!.root);
      if (isGun(id ?? '')) {
        this.dress(id as GunId, att, zoom);
        if (this.auraFx) {
          this.auraFx.setGun(id as GunId, gunGeometry(id as GunId));
          this.cur.g.add(this.auraFx.group);
        }
      } else if (this.auraFx) {
        this.auraFx.setGun(null);
      }
    } else if (this.auraFx) {
      this.auraFx.setGun(null);
    }
    this.equip = 1;
  }
  shoot(power: number) {
    this.kickZ = Math.min(0.06, 0.016 + power * 0.95);
    this.kickR = Math.min(0.11, power * 1.7);
    this.kickX = (Math.random() - 0.5) * Math.min(0.05, power * 1.1);
    this.cycle = 1;
    this.pump = this.id === 'sg12' || this.id === 'sn8' ? 1 : 0;
  }
  muzzleWorld(out: THREE.Vector3) {
    if (this.cur) this.cur.tip.getWorldPosition(out);
    return out;
  }
  /** Ejection port in the world, for the brass. */
  portWorld(out: THREE.Vector3) {
    if (this.cur) this.cur.g.localToWorld(out.copy(this.cur.w.eject));
    return out;
  }
  update(dt: number, s: { ads: boolean; sprint: boolean; speed: number; reload: number; dx: number; dy: number; use: boolean; indoor: boolean; strafe?: number; y?: number; empty?: boolean; /** pushing a shell in: 0 to 1, -1 while not */ shell?: number; /** a wall right in front: 0 to 1 */ poke?: number; /** how handy the gun is, 1 for a carbine */ quick?: number }) {
    const d = (a: number, b: number, k: number) => THREE.MathUtils.damp(a, b, k, dt);
    const sm = THREE.MathUtils.smoothstep;
    this.t += dt;
    if (this.auraIdx > 0) tickAuraTime();
    this.indoor.value = d(this.indoor.value, s.indoor ? 1 : 0, 5);
    this.equip = Math.max(0, this.equip - dt * 2.8);
    this.kickZ = d(this.kickZ, 0, 15);
    this.kickR = d(this.kickR, 0, 12);
    this.kickX = d(this.kickX, 0, 10);
    this.cycle = Math.max(0, this.cycle - dt * 15);
    this.pump = Math.max(0, this.pump - dt * 1.7);
    this.bob += dt * s.speed * 1.9;
    this.swX = d(this.swX, THREE.MathUtils.clamp(-s.dx * 0.0012, -0.035, 0.035), 9);
    this.swY = d(this.swY, THREE.MathUtils.clamp(s.dy * 0.0012, -0.03, 0.03), 9);
    this.roll = d(this.roll, THREE.MathUtils.clamp((s.strafe ?? 0) * -0.012, -0.06, 0.06), 7);
    // the arms lag behind a jump and sink on landing
    const vy = THREE.MathUtils.clamp(((s.y ?? 0) - this.lastY) / Math.max(dt, 0.004), -9, 7);
    this.lastY = s.y ?? 0;
    this.dip = d(this.dip, THREE.MathUtils.clamp(-vy * 0.006, -0.03, 0.045), 8);
    const c = this.cur;
    const mv = Math.min(1, s.speed / 4);
    const b = (s.ads ? 0.0012 : s.sprint ? 0.017 : 0.0075) * mv;
    const p = s.reload > 0 ? Math.min(1, s.reload) : 0;
    const up = p > 0 ? sm(p, 0, 0.12) - sm(p, 0.88, 1) : 0;
    const ads = s.ads && p <= 0;
    const pp = this.pump > 0 ? Math.sin((1 - this.pump) * Math.PI) : 0;
    const q = THREE.MathUtils.clamp(s.quick ?? 1, 0.4, 1.6);
    const poke = s.poke ?? 0;
    this.aim.value = d(this.aim.value, ads && this.id !== 'pt9' ? 1 : 0, 14 * q);
    this.pose1 = d(this.pose1, ads ? 1 : 0, 12 * q);
    const eq = this.equip * this.equip;
    const br = Math.sin(this.t * 1.5) * (ads ? 0.0004 : 0.0022) * (1 - mv);
    const h = this.holder;
    h.position.x = d(h.position.x, (ads ? 0 : s.sprint ? 0.13 : 0.15) + this.swX * (ads ? 0.35 : 1) + Math.cos(this.bob * 0.5) * b - up * 0.05 + poke * 0.02, 17 * q);
    h.position.y = d(h.position.y, (ads ? -(c?.w.sight ?? 0.055) : s.sprint ? -0.2 : -0.135) + Math.abs(Math.sin(this.bob * 0.5)) * b * 1.3 + this.swY * (ads ? 0.35 : 1) + br + this.dip * (ads ? 0.3 : 1) - eq * 0.26 + up * 0.035 - (s.use ? 0.36 : 0), 17);
    // short guns are held out at arm's length
    const reach = this.id === 'pt9' ? -0.2 : this.id === 'sg12' ? -0.07 : 0;
    h.position.z = d(h.position.z, (ads ? -0.29 : -0.2) + reach + this.kickZ + poke * 0.17, 26 * Math.min(1, q));
    h.rotation.x = d(h.rotation.x, this.kickR * (ads ? 0.3 : 1) + up * 0.24 + (s.sprint ? -0.26 : 0) + pp * 0.1 - eq * 0.5 + poke * 0.62, 18);
    h.rotation.y = d(h.rotation.y, (s.sprint ? 0.55 : ads ? 0 : 0.035) + poke * 0.16 + this.swX * 1.4 + this.kickX * (ads ? 0.25 : 1), 14);
    h.rotation.z = d(h.rotation.z, -up * 0.5 + (s.sprint ? 0.22 : 0) - pp * 0.14 + this.roll * (ads ? 0.35 : 1) + this.kickX * 0.6, 14);
    if (!c || !this.hands) {
      if (this.rig) this.rig.root.visible = false;
      return;
    }
    const id = this.id!;
    const back = this.cycle > 0 ? Math.sin(Math.min(1, this.cycle * 1.15) * Math.PI) : 0;
    const bolt = id === 'sn8' ? pp : Math.max(back, s.empty && p < 0.8 ? 1 : 0, p > 0.72 ? sm(p, 0.74, 0.8) - sm(p, 0.82, 0.86) : 0);
    if (c.bolt) c.bolt.position.z = bolt * c.w.boltThrow;
    if (c.pump) c.pump.position.z = pp * 0.09;
    // magazine out, a fresh one up from the belt, seated with a push
    const out = p > 0 ? sm(p, 0.12, 0.26) - sm(p, 0.5, 0.66) : 0;
    if (c.mag) {
      if (id === 'sl9') c.mag.position.set(-out * 0.16, out * 0.12, out * 0.1);
      else c.mag.position.set(-out * 0.07, -out * 0.34 + (p > 0.66 && p < 0.72 ? 0.004 : 0), out * 0.08);
      c.mag.rotation.x = -out * 0.35;
      c.mag.visible = !(p > 0.3 && p < 0.42);
    }
    if (isMelee(id)) {
      // back over the shoulder, down across the view, and home again
      this.sw = Math.max(0, this.sw - dt);
      const k = this.sw > 0 ? 1 - this.sw / this.swDur : 1;
      const back2 = sm(k, 0, 0.2) - sm(k, 0.2, 0.42);
      const hit = sm(k, 0.2, 0.42) - sm(k, 0.5, 1);
      c.g.rotation.set(back2 * 0.75 - hit * 1.15, hit * 0.5 - back2 * 0.25, hit * 0.55 - back2 * 0.3);
      c.g.position.set(back2 * 0.05 - hit * 0.2, back2 * 0.12 - hit * 0.04, back2 * 0.06 - hit * 0.22);
    }
    const L = this.hands.l;
    const [lx, ly, lz] = c.w.l;
    const hold = p > 0 ? sm(p, 0.02, 0.11) - sm(p, 0.68, 0.76) : 0;
    const rack = p > 0 ? sm(p, 0.7, 0.78) - sm(p, 0.88, 0.97) : 0;
    const gz = c.w.r[2];
    L.position.set(lx + 0.01 * (c.pump ? 1 : 0), ly, lz + (c.pump ? pp * 0.09 : 0));
    if (hold > 0 && id !== 'sg12') L.position.lerp(t0.set(-0.03 - out * 0.07, -0.15 - out * 0.34, gz - 0.1 + out * 0.08), hold);
    if (rack > 0 && id !== 'sg12') L.position.lerp(t0.set(-0.04, 0.012, gz - 0.07 + 0.05 * (sm(p, 0.78, 0.82) - sm(p, 0.83, 0.87))), rack);
    if (id === 'sg12' && p > 0) {
      // down to the belt for a shell, up under the receiver, and in with the thumb
      const k = Math.max(0, s.shell ?? 0);
      const dn = sm(k, 0, 0.4) - sm(k, 0.42, 0.74);
      L.position.lerp(t0.set(-0.01 - dn * 0.05, -0.085 - 0.2 * dn, gz - 0.16 - 0.035 * sm(k, 0.78, 0.96) + dn * 0.08), up);
    }
    L.rotation.set(hold * 0.35, 0, hold * -0.4);
    if (rack > 0 && id !== 'sg12') L.quaternion.slerp(COCK, rack);
    this.hands.r.position.set(...c.w.r);
    if (id === 'sn8' && pp > 0) this.hands.r.position.add(t0.set(0.045 * pp, 0.06 * pp, 0.06 * pp));
    this.rig!.root.visible = this.holder.visible;
    if (this.holder.visible) this.rig!.pose(c.g, L, this.hands.r, s.use ? 0.36 : eq * 0.2, this.pose1, isMelee(id) ? 'tool' : id === 'pt9' ? 'pistol' : 'rifle');
  }
  dispose() {
    for (const [id, v] of this.cache) {
      if (isMelee(id)) v.w.body.dispose();
      v.ret?.geometry.dispose();
      (v.ret?.material as THREE.Material | undefined)?.dispose();
    }
    this.parts.forEach((m) => m?.geometry.dispose());
    (this.rig?.mesh.material as THREE.Material | undefined)?.dispose();
    this.rig?.dispose();
    this.auraFx?.dispose();
    this.mat.dispose();
    this.holder.removeFromParent();
  }
}
/** A tool in the right fist, edge away from its owner; the other hand stays out of the way. */
function held(id: MeleeId): Weapon {
  const body = toolGeometry(id).clone().applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.42, Math.PI / 2, 0, 'XYZ')).setPosition(0.008, -0.085, -0.08));
  return { body, mag: null, bolt: null, pump: null, boltThrow: 0, dot: null, scope: null, muzzle: new THREE.Vector3(0, 0.2, -0.3), eject: new THREE.Vector3(), sight: 0.055, lens: null, l: [-0.3, -0.5, 0.05], r: [0.008, -0.078, -0.075] };
}
const t0 = new THREE.Vector3();
/** From the hand under the fore-end to the hand that pulls the bolt: palm against the left side, fingers up over the handle. */
const COCK = (() => {
  const base = (f: THREE.Vector3, p: THREE.Vector3) => {
    const x = f.normalize();
    const z = x.clone().cross(p).normalize();
    return new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z);
  };
  const from = base(new THREE.Vector3(0.66, 0.16, -0.73), new THREE.Vector3(-0.12, 0.98, 0.1));
  return new THREE.Quaternion().setFromRotationMatrix(base(new THREE.Vector3(0.22, 0.42, -0.88), new THREE.Vector3(0.95, 0.1, 0.3)).multiply(from.invert()));
})();
