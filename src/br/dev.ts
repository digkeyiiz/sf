// Dev-only fly camera used for art checks: /br-dev.html?q=high&p=x,y,z,yaw,pitch
import * as THREE from 'three';
import { flatFromFirst } from './client/materials';
import { getWorld } from './shared/world';
import { loadBrAssets } from './client/assets';
import { BR_QUALITY, type BrTier } from './client/quality';
import { WorldView } from './client/WorldView';
import { PostFx } from './client/PostFx';
import { Operator, OperatorKit, type OperatorState } from './client/Operator';
import { ContactShadows } from './client/contact';
import { WEATHERS } from './client/weather';
import { GUN_IDS } from './shared/items';
import { VehicleView } from './client/vehicles';
import { VEHICLES, hiddenSeat, makeVehicle, rollVehicles, seatOf } from './shared/vehicle';
const P = new URLSearchParams(location.search);
const Q = { ...BR_QUALITY[(P.get('q') as BrTier) || 'high'] };
if (P.get('ao')) Q.ao = Q.aoHalf = true;
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
flatFromFirst(renderer.getContext());
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.2, 24000);
const w = getWorld();
(async () => {
  const A = await loadBrAssets(Q.texSize, Q.aniso, () => {});
  const t0 = performance.now();
  const V = new WorldView(w, A, Q, renderer, scene, cam);
  const glow = new THREE.Color(0.72, 0.6, 0.46);
  const fx = new PostFx(renderer, scene, cam, Q, V.sunDir, V.haze, glow);
  const wt = WEATHERS[P.get('w') as 'rain'];
  if (wt) {
    V.setWeather(wt);
    fx.setAir(wt.density, wt.sat);
    V.rain.update(0, wt.id === 'rain', false);
  }
  console.log('build ms', performance.now() - t0);
  (window as unknown as { shot: unknown }).shot = (x: number, h: number, z: number, yaw: number, pitch: number, fov = 70, t = 3) => {
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.position.set(x, Math.max(0, w.heightAt(x, z)) + h, z);
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
    cam.updateMatrixWorld();
    V.update(t, false);
    V.update(t, false);
    renderer.info.autoReset = false;
    renderer.info.reset();
    const a = performance.now();
    fx.expose(V.eye(x, z, false));
    fx.render(0.016);
    renderer.getContext().finish();
    return { ms: Math.round(performance.now() - a), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, trees: V.stats };
  };
  (window as unknown as { cost: unknown }).cost = () => {
    const out: Record<string, number> = {};
    const named = (o: THREE.Object3D) => {
      const m = o as THREE.Mesh;
      const g = m.geometry as THREE.InstancedBufferGeometry;
      const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
      const n = (o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : g.isInstancedBufferGeometry ? g.instanceCount : 1;
      return t * n;
    };
    V.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.visible) return;
      const k = (m.material as THREE.Material).customProgramCacheKey?.().slice(0, 14) || m.type;
      out[k + (m.castShadow ? '+sh' : '')] = Math.round((out[k + (m.castShadow ? '+sh' : '')] || 0) + named(o));
    });
    renderer.info.reset();
    renderer.render(scene, cam);
    out.mainPassAndShadows = renderer.info.render.triangles;
    out.calls = renderer.info.render.calls;
    return out;
  };
  const spots: number[][] = [];
  if (P.get('cars')) {
    const cv = new VehicleView((m) => V.adopt(m), V.U.uNoise.value as THREE.Texture, 900, 1);
    const list = [0, 1, 2, 3, 4, 5, 6].map((i) => makeVehicle(i, i, i === 1 ? 0 : i === 5 ? 1 : 0, 94 + i * 4.4, w.heightAt(94 + i * 4.4, 552) + (i === 3 ? 0.3 : 0), 552, Math.PI * 0.86));
    for (const v of rollVehicles(w, 5)) list.push({ ...v, id: list.length });
    cv.init(list);
    for (const v of list) if (!VEHICLES[v.type].boat) spots.push([v.x, v.y, v.z, v.yaw, VEHICLES[v.type].W * 1.22, VEHICLES[v.type].L * 1.1, VEHICLES[v.type].open ? 0.62 : 0.86, VEHICLES[v.type].open ? 0.3 : 1]);
    cv.cars[1].steer = 1;
    scene.add(cv.group);
    if (P.get('cars') === '2') {
      const kit = new OperatorKit(A, (m) => V.adopt(m), V.U.uNoise.value as THREE.Texture);
      cv.update(0, 1, 0.016, new THREE.Vector3(110, 0, 552), 1, null);
      list.slice(0, 7).forEach((v, i) => VEHICLES[v.type].seats.forEach((q, k) => {
        if (hiddenSeat(v.type, k)) return;
        const at = { x: 0, y: 0, z: 0 };
        cv.seat(i, k, at);
        const S = VEHICLES[v.type];
        const s0: OperatorState = { ...at, yaw: v.yaw + (k ? 0.5 : 0), pitch: 0, vx: 0, vz: 0, stance: 1, mode: 4, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: k ? 'ac5' : null, vest: 0, helmet: 0, bag: 0, ride: k === 0 && !S.boat ? { yaw: v.yaw, steer: 0, type: v.type } : null, sit: k > 0 ? seatOf(v.type, k, v.yaw) : null };
        const op = new Operator(kit, i * 3 + k);
        scene.add(op.root);
        for (let j = 0; j < 40; j++) op.update(s0, 1 / 30, true);
      }));
    }
    const sh = (window as unknown as { shot: (...a: number[]) => unknown }).shot;
    (window as unknown as { shot: unknown }).shot = (...a: number[]) => {
      cv.update(0, 1, 0.016, cam.position.set(a[0], 0, a[2]), 1, null);
      return sh(...a);
    };
    console.log('cars', JSON.stringify(list.slice(6).map((v) => [Math.round(v.x), Math.round(v.z), v.type])));
  }
  if (P.get('ops')) {
    const kit = new OperatorKit(A, (m) => V.adopt(m), V.U.uNoise.value as THREE.Texture);
    const [bx, bz] = [108, 548];
    const st = (o: Partial<OperatorState>): OperatorState => ({ x: 0, y: 0, z: 0, yaw: Math.PI, pitch: 0, vx: 0, vz: 0, stance: 0, mode: 4, ads: false, reloading: false, using: false, swim: false, grounded: true, gun: 'ac5', vest: 0, helmet: 0, bag: 0, ...o });
    const list: Array<Partial<OperatorState>> = [{ ads: true }, {}, { vz: 6.2, gun: 'ac7', helmet: 2, bag: 2 }, { stance: 1, ads: true, gun: 'rf5', bag: 3, helmet: 3 }, { stance: 2, ads: true, gun: 'sn8' }, { vz: 4.4, gun: null }, { ads: true, gun: 'pt9', yaw: Math.PI + 0.6 }, { vx: 3, ads: true, gun: 'sl9', pitch: 0.4 }, { mode: 3 }, { mode: 5 }];
    list.forEach((o, i) => {
      const op = new Operator(kit, i);
      const x = bx - 6.4 + i * 1.45;
      const s2 = st({ ...o, x, z: bz, y: w.heightAt(x, bz) + (o.mode === 3 ? 0.4 : 0) });
      scene.add(op.root);
      for (let k = 0; k < 40; k++) op.update(s2, 1 / 30, true);
      if (o.mode === 3) return;
      if (s2.stance === 2) spots.push([x, s2.y, bz, Math.PI, 0.5, 1.15, 0.72, 0]);
      else spots.push([x, s2.y, bz, Math.PI, 0.52, 0.56, 0.6, 0], [x, s2.y + 0.004, bz, Math.PI, 0.27, 0.25, 0.5, 0]);
    });
    void GUN_IDS;
  }
  const contact = new ContactShadows(Q.ao ? 0.55 : 1);
  const up = { x: 0, y: 1, z: 0 };
  contact.begin();
  for (const [x, y, z, yaw, sx, sz, k, box] of spots) {
    w.normalAt(x, z, up);
    contact.add(x, y, z, yaw, sx, sz, k, box, up.x, up.z);
  }
  contact.end();
  scene.add(contact.mesh);
  // measuring from the console: lab.bench([x,h,z,yaw,pitch,fov], n) gives the median ms of a finished frame
  const gl = renderer.getContext();
  const px = new Uint8Array(4);
  (window as unknown as { lab: unknown }).lab = {
    V, fx, renderer, scene, cam, THREE,
    /** milliseconds on the graphics card alone, median of n */
    gpu: async (v: number[], n = 8) => {
      const g2 = gl as WebGL2RenderingContext;
      const X = g2.getExtension('EXT_disjoint_timer_query_webgl2');
      (window as unknown as { shot: (...a: number[]) => unknown }).shot(...v);
      const out: number[] = [];
      for (let i = 0; i < n + 3; i++) {
        const q = g2.createQuery();
        g2.beginQuery(X.TIME_ELAPSED_EXT, q);
        V.update(3 + i * 0.016, false);
        fx.render(0.016);
        g2.endQuery(X.TIME_ELAPSED_EXT);
        g2.flush();
        while (!g2.getQueryParameter(q, g2.QUERY_RESULT_AVAILABLE)) await new Promise((r) => setTimeout(r, 2));
        if (i > 2) out.push(g2.getQueryParameter(q, g2.QUERY_RESULT) / 1e6);
        g2.deleteQuery(q);
      }
      return Math.round(out.sort((a, b) => a - b)[n >> 1] * 10) / 10;
    },
    bench: (v: number[], n = 14) => {
      const sh = (window as unknown as { shot: (...a: number[]) => unknown }).shot;
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = performance.now();
        sh(...v, ...(v.length < 6 ? [70] : []), 3 + i * 0.016);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        out.push(performance.now() - a);
      }
      return Math.round(out.sort((a, b) => a - b)[n >> 1] * 10) / 10;
    },
  };
  (window as unknown as { ready: boolean }).ready = true;
})().catch((e) => console.error('BOOT', e.stack || e));
