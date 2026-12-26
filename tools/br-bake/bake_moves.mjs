// Retargets clips of Quaternius' Universal Animation Library 1 + 2 (Standard, CC0) onto the soldier rig.
// node tools/br-bake/bake_moves.mjs <UAL1_Standard.glb> <UAL2_Standard.glb>
import fs from 'node:fs';
import * as THREE from 'three';

const [, , ual1, ual2] = process.argv;
const OUT = 'public/assets/br/';
const FPS = 24;
const CLIPS = {
  idle: [ual1, 'Idle_Loop', 1], walk: [ual1, 'Walk_Loop', 1], jog: [ual1, 'Jog_Fwd_Loop', 1], sprint: [ual1, 'Sprint_Loop', 1],
  crouch: [ual1, 'Crouch_Idle_Loop', 1], sneak: [ual1, 'Crouch_Fwd_Loop', 1], swimIdle: [ual1, 'Swim_Idle_Loop', 1], swim: [ual1, 'Swim_Fwd_Loop', 1],
  jump: [ual1, 'Jump_Start', 0], air: [ual1, 'Jump_Loop', 1], land: [ual1, 'Jump_Land', 0], pickup: [ual1, 'PickUp_Table', 0], kneel: [ual1, 'Fixing_Kneeling', 1],
  drive: [ual1, 'Driving_Loop', 1], throw: [ual2, 'OverhandThrow', 0], drink: [ual2, 'Consume', 0], punch: [ual1, 'Punch_Cross', 0], climb: [ual2, 'ClimbUp_1m', 0],
};
const MAP = {
  pelvis: 'Hips', spine_01: 'Spine', spine_02: 'Spine1', spine_03: 'Spine2', neck_01: 'Neck', Head: 'Head',
  clavicle_l: 'LeftShoulder', upperarm_l: 'LeftArm', lowerarm_l: 'LeftForeArm', hand_l: 'LeftHand', clavicle_r: 'RightShoulder', upperarm_r: 'RightArm', lowerarm_r: 'RightForeArm', hand_r: 'RightHand',
  thigh_l: 'LeftUpLeg', calf_l: 'LeftLeg', foot_l: 'LeftFoot', ball_l: 'LeftToeBase', thigh_r: 'RightUpLeg', calf_r: 'RightLeg', foot_r: 'RightFoot', ball_r: 'RightToeBase',
};
const CHILD = { upperarm_l: 'lowerarm_l', lowerarm_l: 'hand_l', upperarm_r: 'lowerarm_r', lowerarm_r: 'hand_r', thigh_l: 'calf_l', calf_l: 'foot_l', thigh_r: 'calf_r', calf_r: 'foot_r', hand_l: 'middle_01_l', hand_r: 'middle_01_r' };
const TCHILD = { hand_l: 'LeftHandMiddle1', hand_r: 'RightHandMiddle1' };

function load(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.toString('utf8', 20, 20 + n));
  const bin = b.subarray(28 + n);
  const acc = (i) => {
    const a = j.accessors[i];
    const v = j.bufferViews[a.bufferView];
    const k = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
    if (a.componentType !== 5126) throw new Error('float only');
    const o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return new Float32Array(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * k * 4));
  };
  const nodes = j.nodes.map((q) => {
    const o = new THREE.Object3D();
    o.name = (q.name ?? '').replace('mixamorig:', '');
    if (q.translation) o.position.fromArray(q.translation);
    if (q.rotation) o.quaternion.fromArray(q.rotation);
    if (q.scale) o.scale.fromArray(q.scale);
    if (q.matrix) new THREE.Matrix4().fromArray(q.matrix).decompose(o.position, o.quaternion, o.scale);
    return o;
  });
  const root = new THREE.Group();
  j.nodes.forEach((q, i) => (q.children ?? []).forEach((c) => nodes[i].add(nodes[c])));
  nodes.forEach((o) => o.parent || root.add(o));
  const clip = (name) => {
    const a = j.animations.find((x) => x.name === name);
    if (!a) throw new Error('no clip ' + name);
    const ch = a.channels.map((c) => ({ o: nodes[c.target.node], p: c.target.path, t: acc(a.samplers[c.sampler].input), v: acc(a.samplers[c.sampler].output), step: a.samplers[c.sampler].interpolation === 'STEP' }));
    const dur = Math.max(...ch.map((c) => c.t[c.t.length - 1]));
    return { dur, at(t) {
      for (const c of ch) {
        let i = 0;
        while (i < c.t.length - 1 && c.t[i + 1] <= t) i++;
        const e = Math.min(i + 1, c.t.length - 1);
        const k = e === i || c.step ? 0 : Math.max(0, Math.min(1, (t - c.t[i]) / (c.t[e] - c.t[i])));
        if (c.p === 'rotation') c.o.quaternion.fromArray(c.v, i * 4).slerp(new THREE.Quaternion().fromArray(c.v, e * 4), k);
        else c.o[c.p === 'translation' ? 'position' : 'scale'].fromArray(c.v, i * 3).lerp(new THREE.Vector3().fromArray(c.v, e * 3), k);
      }
      root.updateMatrixWorld(true);
    } };
  };
  const by = Object.fromEntries(nodes.map((o) => [o.name, o]));
  return { root, by, clip };
}
const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o) => o.getWorldPosition(new THREE.Vector3());

const T = load('public/assets/br/rig.glb'); // the rest pose is a T
T.root.updateMatrixWorld(true);
const tRest = Object.fromEntries(Object.values(MAP).map((n) => [n, wq(T.by[n])]));
const tPos = Object.fromEntries([...Object.values(MAP), 'LeftHandMiddle1', 'RightHandMiddle1'].map((n) => [n, wp(T.by[n])]));
const cache = new Map();
const source = (f) => {
  if (cache.has(f)) return cache.get(f);
  const s = load(f);
  s.clip('A_TPose').at(0);
  s.rest = Object.fromEntries(Object.keys(MAP).map((n) => [n, wq(s.by[n])]));
  s.pos = Object.fromEntries([...Object.keys(MAP), 'middle_01_l', 'middle_01_r'].map((n) => [n, wp(s.by[n])]));
  cache.set(f, s);
  return s;
};
const facing = (l, r) => { const d = l.clone().sub(r); return Math.atan2(d.x, d.z); };
const bones = Object.keys(MAP);
const meta = { fps: FPS, bones: bones.map((b) => MAP[b]), clips: {} };
const out = [];
let off = 0;
for (const [name, [file, clipName, loop]] of Object.entries(CLIPS)) {
  const S = source(file);
  const yaw = facing(tPos.LeftArm, tPos.RightArm) - facing(S.pos.upperarm_l, S.pos.upperarm_r);
  const A = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const Ai = A.clone().invert();
  const legT = tPos.LeftUpLeg.distanceTo(tPos.LeftLeg) + tPos.LeftLeg.distanceTo(tPos.LeftFoot);
  const legS = S.pos.thigh_l.distanceTo(S.pos.calf_l) + S.pos.calf_l.distanceTo(S.pos.foot_l);
  const k = legT / legS;
  const base = Object.fromEntries(bones.map((b) => {
    const r = tRest[MAP[b]].clone();
    if (CHILD[b]) {
      const ds = S.pos[CHILD[b]].clone().sub(S.pos[b]).normalize().applyQuaternion(A);
      const dt = tPos[TCHILD[b] ?? MAP[CHILD[b]]].clone().sub(tPos[MAP[b]]).normalize();
      r.premultiply(new THREE.Quaternion().setFromUnitVectors(dt, ds));
    }
    return [b, r];
  }));
  const c = S.clip(clipName);
  const N = Math.max(2, Math.round(c.dur * FPS) + 1);
  const rec = new Int16Array(N * (3 + bones.length * 4));
  const prev = {};
  const feet = [];
  let p = 0;
  for (let i = 0; i < N; i++) {
    c.at((c.dur * i) / (N - 1));
    // place the hip joints, not the pelvis bone: the two rigs put it at different heights
    const rot = (b) => A.clone().multiply(wq(S.by[b])).multiply(S.rest[b].clone().invert()).multiply(Ai).multiply(base[b]);
    const H = T.by.Hips;
    H.quaternion.copy(wq(H.parent).invert().multiply(rot('pelvis')));
    H.updateMatrixWorld(true);
    const h = wp(S.by.thigh_l).add(wp(S.by.thigh_r)).multiplyScalar(0.5).applyQuaternion(A).multiplyScalar(k);
    h.y += tPos.LeftFoot.y - S.pos.foot_l.y * k;
    h.sub(wp(T.by.LeftUpLeg).add(wp(T.by.RightUpLeg)).multiplyScalar(0.5)).add(wp(H));
    H.parent.worldToLocal(H.position.copy(h));
    T.root.updateMatrixWorld(true);
    H.position.toArray().forEach((v) => (rec[p++] = Math.round(v * 100))); // the rig works in centimetres
    for (const b of bones) {
      const o = T.by[MAP[b]];
      const q = wq(o.parent).invert().multiply(rot(b)).normalize();
      if (prev[b] && prev[b].dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      prev[b] = q.clone();
      o.quaternion.copy(q);
      o.updateMatrixWorld(true);
      q.toArray().forEach((v) => (rec[p++] = Math.round(v * 32767)));
    }
    feet.push([wp(T.by.LeftToeBase), wp(T.by.RightToeBase)]);
  }
  // ground speed at which the planted foot stands still
  const sp = [];
  for (let i = 1; i < N; i++) for (const s of [0, 1]) {
    const a = feet[i - 1][s];
    const b = feet[i][s];
    const lo = Math.min(...feet.map((f) => f[s].y));
    if (a.y < lo + 0.03 && b.y < lo + 0.03) sp.push(Math.hypot(b.x - a.x, b.z - a.z) * ((N - 1) / c.dur));
  }
  sp.sort((a, b) => a - b);
  const ys = feet.flatMap((f) => [f[0].y, f[1].y]);
  meta.clips[name] = { off, n: N, dur: +c.dur.toFixed(4), loop, speed: sp.length ? +sp[sp.length >> 1].toFixed(2) : 0 };
  console.log(name.padEnd(9), 'dur', c.dur.toFixed(2), 'frames', N, 'speed', meta.clips[name].speed, 'toe y', Math.min(...ys).toFixed(3), Math.max(...ys).toFixed(3));
  out.push(Buffer.from(rec.buffer));
  off += rec.length;
}
fs.writeFileSync(OUT + 'moves.bin', Buffer.concat(out));
fs.writeFileSync(OUT + 'moves.json', JSON.stringify(meta));
console.log('toe rest', tPos.LeftToeBase.y.toFixed(3), 'hips', tPos.Hips.y.toFixed(3), 'bytes', off * 2);
