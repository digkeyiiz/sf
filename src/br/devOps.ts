// Dev-only: a row of soldiers in chosen states, for judging poses. window.pose(list, {t, yaw, h, dist, fov})
import * as THREE from 'three';
import { loadBrAssets } from './client/assets';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeNoiseTexture } from './client/materials';
import { packLook, type Avatar } from './shared/avatar';
import { GUN_IDS } from './shared/items';
import { gunGeometry, worldParts } from './client/guns';
import { Operator, OperatorKit, type OperatorState } from './client/Operator';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(innerWidth, innerHeight);
document.body.appendChild(R.domElement);
const S = new THREE.Scene();
S.background = new THREE.Color(0x9fb0bd);
S.add(new THREE.HemisphereLight(0xffffff, 0x887766, 1.6));
const L = new THREE.DirectionalLight(0xfff0dd, 3);
L.position.set(3, 6, -4);
S.add(L, new THREE.GridHelper(40, 80, 0x444444, 0x777777));
const C = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 0.1, 200);
(async () => {
  const A = await loadBrAssets(256, 1, () => {}, true);
  const n = makeNoiseTexture();
  const kit = new OperatorKit(A, () => {}, n);
  let ops: Operator[] = [];
  (window as unknown as { pose: unknown }).pose = (list: Array<Partial<OperatorState> & { who?: Partial<Avatar>; wait?: number; spin?: number; throwAt?: number }>, o: { t?: number; yaw?: number; h?: number; dist?: number; fov?: number; gap?: number }) => {
    ops.forEach((x) => S.remove(x.root));
    const gap = o.gap ?? 1.5;
    ops = list.map((p, i) => {
      const op = new Operator(kit, p.who ? packLook({ sex: 0, skin: 2, hair: 1, tint: 0, outfit: 0, hat: 0, gun: 0, face: 0, ...p.who }) : i % 3);
      S.add(op.root);
      const s: OperatorState = { x: (i - (list.length - 1) / 2) * gap, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, stance: 0, mode: 4, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: 'ac5', vest: 0, helmet: 2, bag: 2, ...p };
      const vy = -(o.yaw ?? 0);
      s.yaw = vy;
      const [lx, lz] = [s.vx, s.vz];
      s.vx = lx * Math.cos(vy) + lz * Math.sin(vy);
      s.vz = -lx * Math.sin(vy) + lz * Math.cos(vy);
      const T = (o.t ?? 1) + (p.wait ?? 0);
      for (let t = 0; t < T; t += 1 / 60) {
        if (p.throwAt && Math.abs(t - p.throwAt) < 0.009) op.play('throw', 0.9);
        if (p.spin) s.yaw += p.spin / 60;
        op.update(s, 1 / 60, true);
      }
      return op;
    });
    Object.assign(window, { __kit: kit, __ops: ops });
    const y = 0;
    const d = o.dist ?? 14;
    C.fov = o.fov ?? 20;
    C.updateProjectionMatrix();
    C.position.set(Math.sin(y) * d, o.h ?? 1.6, Math.cos(y) * d);
    C.lookAt(0, (o as { look?: number }).look ?? 0.9, 0);
    R.render(S, C);
    Object.assign(window, { redraw: () => R.render(S, C) });
    return kit.gait;
  };
  (window as unknown as { guns: unknown }).guns = (o: { yaw: number; pitch?: number; ids?: string[]; att?: number; w?: number }) => {
    ops.forEach((x) => S.remove(x.root));
    const g = new THREE.Group();
    const ids = o.ids ?? GUN_IDS;
    const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
    S.environment = env;
    ids.forEach((id, i) => {
      const m = new THREE.Mesh(gunGeometry(id as never), kit.gunMat(0));
      const cols = o.w ?? 3;
      m.rotation.set(o.pitch ?? 0, o.yaw, 0, 'XYZ');
      m.position.set(((i % cols) - (cols - 1) / 2) * 1.12, 1.9 - Math.floor(i / cols) * 0.5, 0);
      if (o.att) { const e = worldParts(id as never, o.att); if (e) m.add(new THREE.Mesh(e, kit.gunMat(0))); }
      g.add(m);
    });
    S.add(g);
    C.fov = 9;
    C.updateProjectionMatrix();
    C.position.set(0, 1.4, 10);
    C.lookAt(0, 1.4, 0);
    R.render(S, C);
    S.remove(g);
    return ids.map((id) => [id, gunGeometry(id as never).attributes.position.count / 3]);
  };
  document.title = 'ready';
})();
