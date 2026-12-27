/** The body in motion as film strips: strip.html?m=walk,run,stairs&sex=1&w=1440&n=12. Each row is one movement seen from the side. */
import * as THREE from 'three';
import { loadBrAssets } from './br/client/assets';
import { makeNoiseTexture } from './br/client/materials';
import { Operator, OperatorKit } from './br/client/Operator';
import { NEW_AVATAR, packLook } from './br/shared/avatar';

type G = (x: number, z: number) => number;
const M: Record<string, { say: string; from: number; every: number; ground?: G; go: (t: number, s: any, op: any) => void; o?: any }> = {
  walk: { say: 'เดิน 1.4 ม./วินาที', from: 2, every: 0.09, go: (_t, s) => { s.vz = -1.4; } },
  run: { say: 'วิ่ง 4.5 ม./วินาที', from: 2.2, every: 0.055, go: (_t, s) => { s.vz = -4.5; } },
  sprint: { say: 'วิ่งเต็มแรง 6.5 ม./วินาที', from: 2.2, every: 0.05, go: (_t, s) => { s.vz = -6.5; } },
  gun: { say: 'วิ่งถือปืน', from: 2.2, every: 0.055, go: (_t, s) => { s.vz = -4.5; }, o: { gun: 'ac5', vest: 2, helmet: 2, bag: 2 } },
  aim: { say: 'เดินเล็งปืน', from: 2.2, every: 0.08, go: (_t, s) => { s.vz = -2; s.ads = true; }, o: { gun: 'ac5', vest: 2, helmet: 2 } },
  crouch: { say: 'ย่อเดิน', from: 2.2, every: 0.08, go: (_t, s) => { s.vz = -1.8; s.stance = 1; }, o: { gun: 'ac5' } },
  back: { say: 'ถอยหลัง', from: 2.2, every: 0.08, go: (_t, s) => { s.vz = 2; }, o: { gun: 'ac5' } },
  side: { say: 'เดินข้าง', from: 2.2, every: 0.08, go: (_t, s) => { s.vx = 2; }, o: { gun: 'ac5' } },
  start: { say: 'ออกตัว', from: 1, every: 0.05, go: (t, s) => { s.vz = t < 1.05 ? 0 : -Math.min(4.5, (t - 1.05) * 24); } },
  stop: { say: 'หยุด', from: 1.95, every: 0.05, go: (t, s) => { s.vz = t < 2 ? -4.5 : -Math.max(0, 4.5 - (t - 2) * 26); } },
  up: { say: 'ขึ้นเนิน 20 องศา', from: 2.2, every: 0.06, ground: (_x, z) => -z * 0.36, go: (_t, s) => { s.vz = -3.4; } },
  down: { say: 'ลงเนิน 20 องศา', from: 2.2, every: 0.06, ground: (_x, z) => z * 0.36, go: (_t, s) => { s.vz = -3.4; } },
  stairs: { say: 'ขึ้นบันได', from: 2, every: 0.08, ground: (_x, z) => Math.floor(Math.max(0, -z) / 0.3) * 0.18, go: (_t, s) => { s.vz = -1.6; } },
  limp: { say: 'ขาเจ็บ', from: 2, every: 0.09, go: (_t, s) => { s.vz = -2; s.limp = true; }, o: { gun: 'ac5' } },
  shot: { say: 'แรงถีบปืนซุ่มยิง', from: 1.96, every: 0.035, go: (t, s, op) => { s.ads = true; if (t >= 2 && !op.__f) { op.__f = 1; op.kick(); } }, o: { gun: 'sn8' } },
  land: { say: 'ลงพื้นจากที่สูง', from: 1.4, every: 0.05, go: (t, s) => { const y = t < 1 ? 3 : Math.max(0, 3 - 4.9 * (t - 1) ** 2); s.__y = y; s.grounded = y <= 0.01 || t < 1; s.vz = 0; } },
};
const Q = new URLSearchParams(location.search);
const rows = (Q.get('m') ?? 'walk,run,gun').split(',').filter((k) => M[k]);
const W = +(Q.get('w') ?? 1420);
const N = +(Q.get('n') ?? 12);
const CW = W / N;
const VH = 2.15;
const RH = Math.round(+(Q.get('h') ?? 230));
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1);
R.setSize(W, RH * rows.length);
R.toneMapping = THREE.ACESFilmicToneMapping;
R.setScissorTest(true);
R.autoClear = false;
document.body.appendChild(R.domElement);
const S = new THREE.Scene();
S.background = new THREE.Color(0xcfd6d2);
S.add(new THREE.HemisphereLight(0xffffff, 0x8a7f6c, 2.2));
const L = new THREE.DirectionalLight(0xfff0dd, 3.2);
L.position.set(5, 6, -2);
S.add(L);
const px = RH / VH;
const C = new THREE.OrthographicCamera(-CW / px / 2 * 1.5, CW / px / 2 * 1.5, VH / 2, -VH / 2, 0.1, 50);
void (async () => {
  const A = await loadBrAssets(256, 1, () => {}, true);
  const kit = new OperatorKit(A, () => {}, makeNoiseTexture());
  rows.forEach((k, r) => {
    const m = M[k];
    const g = m.ground ?? (() => 0);
    kit.ground = (x: number, z: number) => g(x, z);
    const op: any = new Operator(kit, packLook({ ...NEW_AVATAR, sex: Q.get('sex') === '1' ? 1 : 0 }));
    S.add(op.root);
    const pts: THREE.Vector3[] = [];
    for (let z = 6; z > -22; z -= 0.02) pts.push(new THREE.Vector3(0, g(0, z), z));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x4c5a55 }));
    S.add(line);
    const s: any = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, stance: 0, mode: 4, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: null, vest: 0, helmet: 0, bag: 0, plant: true, ...(m.o ?? {}) };
    const dt = 1 / 120;
    let y = 0, n = 0;
    for (let i = 0; n < N; i++) {
      const t = i * dt;
      m.go(t, s, op);
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      y += (g(s.x, s.z) - y) * (m.ground ? 1 - Math.exp(-14 * dt) : 1);
      s.y = s.__y ?? y;
      op.update(s, dt, true, true);
      if (t < m.from + n * m.every - 1e-6) continue;
      // sideways steps are seen from the front
      const front = k === 'side';
      C.position.set(s.x + (front ? 0 : 10), (s.__y !== undefined ? 0 : s.y) + VH / 2 - 0.12, s.z + (front ? -10 : 0));
      C.lookAt(s.x, C.position.y, s.z);
      line.rotation.y = 0;
      const x = n * CW;
      const yy = (rows.length - 1 - r) * RH;
      R.setViewport(x - CW * 0.25, yy, CW * 1.5, RH);
      R.setScissor(x, yy, CW, RH);
      R.clear();
      R.render(S, C);
      n++;
    }
    S.remove(op.root, line);
    const p = document.createElement('p');
    p.textContent = m.say;
    p.style.top = `${r * RH + 6}px`;
    document.body.appendChild(p);
  });
  document.title = 'ready';
})();
