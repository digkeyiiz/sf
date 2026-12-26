import * as THREE from 'three';
import type { World } from '../shared/world';

/**
 * Painted Thai lettering: shophouse name boards and green road signs.
 * Text is drawn on one canvas atlas, so all of it costs a single draw call.
 */
const SHOPS: Array<[string, string, string, string?]> = [
  ['ข้าวมันไก่เจ๊ปลาย', '#f4d23c', '#a3170f', 'เปิดตี 5 ของหมดปิดร้าน'],
  ['ร้านยาปากคุ้ง', '#ffffff', '#0d7a43', 'ปรึกษาเภสัชกรฟรี'],
  ['อู่น้าเข้ม', '#ffe14a', '#20262c', 'ซ่อมรถทุกชนิด ปะยาง'],
  ['ก๋วยเตี๋ยวลุงโป๊ะ', '#ffffff', '#8c1d14', 'น้ำตก หมู เนื้อ'],
  ['คุ้งลมของชำ', '#ffffff', '#1a5fae', 'เปิดทุกวัน 06.00 - 22.00'],
  ['ช่างไฝ ตัดผมชาย', '#1d2b45', '#e9e4d4', 'รองทรง สกินเฮด'],
  ['กาแฟถุงทอง', '#f7e6b8', '#5a3218', 'ชาไทย โอเลี้ยง ปาท่องโก๋'],
  ['สนฉลูวัสดุก่อสร้าง', '#ffffff', '#c25a10', 'ปูน เหล็ก สี ประปา'],
  ['น้องฝ้ายเสริมสวย', '#7a1250', '#f6d7e4', 'ดัด ยืด ทำสี'],
  ['ช่างหนุ่ยไฟฟ้า', '#ffe14a', '#14508f', 'หลอดไฟ ปลั๊ก พัดลม'],
  ['ส้มตำป้าอึ่ง', '#fff4d0', '#2f7a22', 'ไก่ย่าง ลาบ น้ำตก'],
  ['ลมทะเลอะไหล่เรือ', '#ffffff', '#a01616', 'ใบจักร เพลา สายพาน'],
  ['คลินิกหมอเนิน', '#0b4f7d', '#eef3f1', 'รักษาโรคทั่วไป'],
  ['ปลายดินสอเครื่องเขียน', '#ffffff', '#5b2f86', 'ถ่ายเอกสาร เข้าเล่ม'],
  ['ขนมจีนป้าจุก', '#7b2210', '#f3dfa6', 'น้ำยา แกงไตปลา'],
  ['โชห่วยตาเหน่ง', '#ffffff', '#b3261e', 'น้ำแข็ง แก๊ส ข้าวสาร'],
  ['คุ้งลมจักรยานยนต์', '#ffffff', '#0f6b6b', 'ซื้อ ขาย ซ่อม'],
  ['อวนแหตาโป๊ะ', '#e8f4ff', '#17415f', 'อวน เบ็ด เชือก ลูกลอย'],
  ['เย็นตาโฟริมหาด', '#ffffff', '#c8372d', 'ลูกชิ้นปลาทำเอง'],
  ['ผ้าม่านป้าไหม', '#5a3a0c', '#efd38a', 'วัดฟรีถึงบ้าน'],
  ['นวดเส้นยายเอี่ยม', '#ffffff', '#3d6b2f', 'นวดตัว นวดเท้า ประคบ'],
  ['รูปด่วนน้าแว่น', '#ffd84a', '#1d1d20', 'รอ 10 นาที'],
  ['ปลาเค็มเจ๊หอย', '#fff2c4', '#6b3a12', 'กะปิ น้ำปลา ปลาหมึกแห้ง'],
  ['คุ้งลมรับส่งพัสดุ', '#ffffff', '#c2201a', 'ฝากไปกับเรือทุกเช้า'],
];
/** Offices are named after the place they stand in. */
const OFFICES: Record<string, string> = { hospital: 'สำนักงานโรงพยาบาล', school: 'ห้องพักครู', port: 'ห้องขายตั๋วเรือ', mill: 'สำนักงานโรงหีบ', quarry: 'สำนักงานโรงโม่', resort: 'แผนกต้อนรับ', radio: 'สถานีวิทยุคุ้งลม' };
const ROWS = 16;

function fit(g: CanvasRenderingContext2D, t: string, w: number, px: number, font = '600 # "Field"') {
  do g.font = `${font.replace('#', px + 'px')}, "Leelawadee UI", Thonburi, sans-serif`;
  while (g.measureText(t).width > w && (px -= 2) > 10);
}

export class Signs {
  mesh: THREE.Mesh;
  private canvas = document.createElement('canvas');
  private tex: THREE.CanvasTexture;
  private road: string[][] = [];
  /** name, board colour, width over height */
  private halls: Array<[string, string, number]> = [];

  constructor(world: World, adopt: (m: THREE.Material) => void) {
    const pos: number[] = [];
    const nrm: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const quad = (cx: number, cy: number, cz: number, w: number, h: number, nx: number, nz: number, u0: number, v0: number, u1: number, v1: number) => {
      const k = pos.length / 3;
      const rx = nz;
      const rz = -nx;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(cx + rx * a * w * 0.5, cy + b * h * 0.5, cz + rz * a * w * 0.5);
        nrm.push(nx, 0, nz);
        uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1);
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    // atlas: 2 columns of shop boards on the left half, road signs on the right
    let n = 0;
    for (const b of world.buildings) if (b.type === 'shop') for (const p of b.prefab.parts) {
      if (p.k !== 0 || p.h !== 0.94 || p.d !== 0.14) continue;
      const [x, z] = world.rot(p.x, p.z + 0.085, b.q);
      const [nx, nz] = world.rot(0, 1, b.q);
      const i = (n++ * 7 + 3) % SHOPS.length;
      const c = i % 2;
      const r = Math.floor(i / 2);
      quad(b.x + x, b.y + p.y + 0.47, b.z + z, p.w - 0.06, 0.9, nx, nz, c * 0.25 + 0.002, 1 - (r + 1) / ROWS + 0.003, (c + 1) * 0.25 - 0.002, 1 - r / ROWS - 0.003);
    }
    // name boards of the public buildings, on the panels their models carry
    for (const b of world.buildings) if (b.type === 'police' || b.type === 'clinic' || b.type === 'classroom' || b.type === 'office') {
      const p = b.prefab.parts.find((q) => q.k === 0 && q.w > 4 && q.d <= 0.1 && (q.h === 0.78 || q.h === 0.62));
      if (!p) continue;
      const poi = world.pois.reduce((m, q) => (Math.hypot(q.x - b.x, q.z - b.z) < Math.hypot(m.x - b.x, m.z - b.z) ? q : m));
      const name = b.type === 'police' ? 'สถานีตำรวจคุ้งลม' : b.type === 'clinic' ? 'โรงพยาบาลเนินทราย' : b.type === 'classroom' ? 'โรงเรียนบ้านสนฉลู' : OFFICES[poi.id] ?? 'ที่ทำการหมู่บ้าน';
      let i = this.halls.findIndex((q) => q[0] === name);
      if (i < 0) {
        if (this.halls.length >= 8) continue;
        i = this.halls.push([name, b.type === 'police' ? '#6a2420' : b.type === 'clinic' ? '#1f6f62' : b.type === 'classroom' ? '#2f5f86' : '#3f5b4c', p.w / p.h]) - 1;
      }
      const [x, z] = world.rot(p.x, p.z + p.d / 2 + 0.012, b.q);
      const [nx, nz] = world.rot(0, 1, b.q);
      const r = 12 + (i >> 1);
      quad(b.x + x, b.y + p.y + p.h / 2, b.z + z, p.w - 0.04, p.h - 0.04, nx, nz, (i & 1) * 0.5 + 0.001, 1 - (r + 1) / ROWS + 0.002, (i & 1) * 0.5 + 0.499, 1 - r / ROWS - 0.002);
    }
    // where a road enters a place, a green board names it and the next towns
    const posts: Array<[number, number, number, number]> = [];
    const board = (x: number, y: number, z: number, nx: number, nz: number, lines: string[]) => {
      const i = this.road.length;
      if (i >= 24) return;
      this.road.push(lines);
      const c = i % 2;
      const r = Math.floor(i / 2);
      const u0 = 0.5 + c * 0.25 + 0.002;
      quad(x, y + 2.75, z, 3.7, 1.05, nx, nz, u0, 1 - (r + 1) / ROWS + 0.003, u0 + 0.246, 1 - r / ROWS - 0.003);
      quad(x - nx * 0.03, y + 2.75, z - nz * 0.03, 3.7, 1.05, -nx, -nz, 0.001, 0.0005, 0.002, 0.001);
      for (const s of [-1.4, 1.4]) posts.push([x + nz * s - nx * 0.06, y, z - nx * s - nz * 0.06, 3.2]);
    };
    for (const p of world.pois) {
      const seen: number[] = [];
      for (const rd of world.roads.slice(0, 14)) {
        const m = rd.pts.length / 2;
        for (const dir of [1, -1]) {
          const a = dir > 0 ? 0 : m - 1;
          if (Math.hypot(rd.pts[a * 2] - p.x, rd.pts[a * 2 + 1] - p.z) > 6) continue;
          let i = a;
          while (i > 1 - 1 && i < m && Math.hypot(rd.pts[i * 2] - p.x, rd.pts[i * 2 + 1] - p.z) < p.r * 1.28) i += dir;
          if (i < 2 || i > m - 3) continue;
          const x = rd.pts[i * 2];
          const z = rd.pts[i * 2 + 1];
          if (seen.some((_, k) => k % 2 === 0 && Math.hypot(seen[k] - x, seen[k + 1] - z) < 40)) continue;
          seen.push(x, z);
          // facing the traffic that arrives, on its left
          let ox = rd.pts[(i + dir) * 2] - x;
          let oz = rd.pts[(i + dir) * 2 + 1] - z;
          const L = Math.hypot(ox, oz) || 1;
          ox /= L;
          oz /= L;
          const off = rd.width / 2 + 2.6;
          const sx = x - oz * off;
          const sz = z + ox * off;
          const near = world.pois.filter((q) => q !== p).sort((u, v) => Math.hypot(u.x - p.x, u.z - p.z) - Math.hypot(v.x - p.x, v.z - p.z)).slice(0, 2);
          board(sx, world.heightAt(sx, sz), sz, ox, oz, [p.name, ...near.map((q) => `${q.name}  ${(Math.hypot(q.x - p.x, q.z - p.z) / 1000).toFixed(1)} กม.`)]);
        }
      }
    }
    for (const [x, y, z, h] of posts) {
      const k = pos.length / 3;
      const r = 0.045;
      for (let i = 0; i < 5; i++) {
        const a = (i / 4) * Math.PI * 2;
        for (const yy of [-0.3, h]) {
          pos.push(x + Math.cos(a) * r, y + yy, z + Math.sin(a) * r);
          nrm.push(Math.cos(a), 0, Math.sin(a));
          uv.push(0.0015, 0.0008);
        }
      }
      for (let i = 0; i < 4; i++) idx.push(k + i * 2, k + i * 2 + 1, k + i * 2 + 2, k + i * 2 + 1, k + i * 2 + 3, k + i * 2 + 2);
    }
    this.canvas.width = 2048;
    this.canvas.height = ROWS * 128;
    this.draw();
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.62, metalness: 0.05 });
    adopt(m);
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    // redraw once the Thai web font has arrived
    void Promise.all([document.fonts.load('48px "Sign"', 'กขคง'), document.fonts.load('600 48px "Field"', 'กขคง'), document.fonts.load('500 48px "Field"', 'กขคง1.')]).then(() => {
      this.draw();
      this.tex.needsUpdate = true;
    }).catch(() => {});
  }

  private draw() {
    const g = this.canvas.getContext('2d')!;
    const W = 512;
    const H = 128;
    let sd = 77;
    const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    SHOPS.forEach(([t, fg, bg, sub], i) => {
      const x = (i % 2) * W;
      const y = Math.floor(i / 2) * H;
      g.save();
      g.beginPath();
      g.rect(x, y, W, H);
      g.clip();
      g.fillStyle = bg;
      g.fillRect(x, y, W, H);
      g.fillStyle = fg;
      fit(g, t, W * 0.9, i % 3 === 1 ? 58 : 72, i % 3 === 1 ? '600 # "Field"' : '400 # "Sign"');
      g.fillText(t, x + W / 2, y + H * 0.42);
      if (sub) {
        g.globalAlpha = 0.86;
        fit(g, sub, W * 0.86, 25, '500 # "Field"');
        g.fillText(sub, x + W / 2, y + H * 0.8);
        g.globalAlpha = 1;
      }
      // sun-bleached and rain-streaked
      for (let k = 0; k < 26; k++) {
        g.fillStyle = `rgba(${R() < 0.5 ? '40,32,24' : '225,220,205'},${0.03 + R() * 0.09})`;
        g.fillRect(x + R() * W, y + R() * H * 0.4, 2 + R() * 9, 20 + R() * H);
      }
      g.restore();
    });
    this.road.forEach((l, i) => {
      const x = W * 2 + (i % 2) * W;
      const y = Math.floor(i / 2) * H;
      g.save();
      g.translate(x, y);
      g.fillStyle = '#0a5a35';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#e9efe9';
      g.lineWidth = 2.5;
      g.strokeRect(5, 4, W - 10, H - 8);
      g.fillStyle = '#f4f7f2';
      fit(g, l[0], W * 0.8, 50);
      g.fillText(l[0], W / 2, H * 0.3);
      l.slice(1).forEach((t, k) => {
        fit(g, t, W * 0.46, 26, '500 # "Field"');
        g.fillText(t, W * (k ? 0.74 : 0.26), H * 0.74);
      });
      g.restore();
    });
    this.halls.forEach(([t, bg, k], i) => {
      const w = W * 2;
      const x = (i & 1) * w;
      const y = (12 + (i >> 1)) * H;
      g.fillStyle = bg;
      g.fillRect(x, y, w, H);
      g.save();
      g.translate(x + w / 2, y + H * 0.52);
      g.scale(w / H / k, 1); // the cell is wider than the board it ends up on, or narrower
      g.fillStyle = '#f3e7c6';
      fit(g, t, (H * k) * 0.9, 78, '600 # "Field"');
      g.fillText(t, 0, 0);
      g.restore();
      for (let q = 0; q < 30; q++) {
        g.fillStyle = `rgba(${R() < 0.5 ? '30,26,20' : '215,205,185'},${0.03 + R() * 0.07})`;
        g.fillRect(x + R() * w, y + R() * H * 0.4, 2 + R() * 9, 20 + R() * H * 0.6);
      }
    });
    g.fillStyle = '#7c8488';
    g.fillRect(0, ROWS * H - 6, 12, 6);
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.tex.dispose();
  }
}
