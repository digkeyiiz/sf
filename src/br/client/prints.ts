import * as THREE from 'three';
import type { CSM } from 'three/addons/csm/CSM.js';
import { PRINT } from '../shared/prefabs';
import type { World } from '../shared/world';
import { patch } from './materials';

/**
 * What hangs on the walls: calendars, menus, ward posters, blackboards, paintings, clocks. Everything is drawn here, on one
 * sheet of 4 x 4 cells, so all rooms together cost a single draw call. Shops and events are made up.
 */
type G = CanvasRenderingContext2D;
const FAMILY = '"Field", "Leelawadee UI", Thonburi, sans-serif';
const sign = (px: number) => `400 ${px}px "Sign", "Leelawadee UI", Thonburi, sans-serif`;
const text = (px: number, w = 500) => `${w} ${px}px ${FAMILY}`;
const COLS = 4;

/** Every painter works in centimetres of the real sheet: [width, height, painter]. */
const SHEETS: Record<number, [number, number, (g: G, w: World) => void]> = {
  [PRINT.calendar]: [40, 58, (g) => {
    fill(g, '#fbf8ee', 0, 0, 40, 58);
    seaScene(g, 1.4, 1.4, 37.2, 22, '#f2b06a', '#f7dca0', '#1f7f8c');
    fill(g, '#b3261e', 1.4, 23.4, 37.2, 5.6);
    say(g, 'โรงน้ำแข็งคุ้งลม', 20, 26.3, sign(4.6), '#fff4d0');
    say(g, 'ธันวาคม 2569', 20, 32, text(3.6, 600), '#1d2b45');
    const day = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
    for (let i = 0; i < 7; i++) say(g, day[i], 4.4 + i * 5.2, 36.2, text(2.3, 600), i ? '#5a6068' : '#b3261e');
    // the first falls on a Tuesday
    for (let d = 1; d <= 31; d++) {
      const c = (d + 1) % 7;
      const r = Math.floor((d + 1) / 7);
      say(g, String(d), 4.4 + c * 5.2, 40.2 + r * 4, text(3, 600), c ? '#23292f' : '#b3261e');
    }
    line(g, '#1f5fa8', 0.35, () => g.ellipse(4.4 + 5 * 5.2, 40.2 + 3 * 4, 2.3, 1.8, 0.2, 0, 6.3));
    fill(g, '#5b3a22', 0, 0, 40, 1);
  }],
  [PRINT.prices]: [150, 95, (g) => {
    fill(g, '#8d6a42', 0, 0, 150, 95);
    fill(g, '#fdfdf8', 3, 3, 144, 89);
    say(g, 'เมนูวันนี้', 75, 14, sign(17), '#b3261e');
    const l: Array<[string, number]> = [['ข้าวผัดปู', 60], ['คั่วกลิ้งหมู', 60], ['ผัดสะตอกุ้ง', 80], ['แกงส้มปลา', 70], ['ไข่เจียวหมูสับ', 45], ['ต้มยำทะเล', 90], ['ใบเหลียงผัดไข่', 60], ['หมูฮ้อง', 70], ['ปลาทอดขมิ้น', 85], ['ข้าวเปล่า', 10]];
    l.forEach(([n, p], i) => {
      const x = i < 5 ? 9 : 80;
      const y = 31 + (i % 5) * 11;
      say(g, n, x, y, text(7.6, 600), i % 3 ? '#1f3f7a' : '#16583a', 'left');
      say(g, String(p), x + 61, y, text(8, 600), '#b3261e', 'right');
    });
    say(g, 'รอนานหน่อย ทำทีละจาน', 75, 87.5, text(5.2), '#5a6068');
  }],
  [PRINT.sea]: [82, 56, (g) => {
    frame(g, 82, 56, '#6d4a28');
    seaScene(g, 5, 5, 72, 46, '#e98a5b', '#f8d79a', '#2b6f86');
  }],
  [PRINT.boats]: [84, 57, (g) => {
    frame(g, 84, 57, '#3b3026');
    seaScene(g, 5, 5, 74, 47, '#8fc4dd', '#e8f1ea', '#2f8f95');
    for (const [x, y, k, c] of [[22, 40, 1, '#c8372d'], [50, 36, 0.7, '#1f6f62'], [62, 45, 1.25, '#c98a1e']] as Array<[number, number, number, string]>) boat(g, x, y, k, c);
  }],
  [PRINT.hands]: [72, 102, (g) => {
    fill(g, '#eef7f4', 0, 0, 72, 102);
    fill(g, '#12756a', 0, 0, 72, 21);
    say(g, 'ล้างมือให้สะอาด', 36, 8.6, sign(10.6), '#ffffff');
    say(g, '7 ท่า นาน 20 วินาที', 36, 16.8, text(4.6), '#d8f0ea');
    // a tap, a drop, soap bubbles
    line(g, '#5a747a', 4.4, () => (g.moveTo(14, 33), g.lineTo(34, 33), g.quadraticCurveTo(41, 33, 41, 40)));
    fill(g, '#5a747a', 12, 28, 4, 10);
    drop(g, 41, 50, 4.6, '#3aa0c8');
    for (const [x, y, r] of [[52, 46, 3], [58, 40, 4.4], [55, 33, 2], [62, 50, 1.8]]) line(g, '#8cc6da', 0.7, () => g.arc(x, y, r, 0, 6.3));
    ['ฝ่ามือถูกัน', 'หลังมือ', 'ซอกนิ้ว', 'หลังนิ้ว', 'นิ้วหัวแม่มือ', 'ปลายนิ้ว', 'รอบข้อมือ'].forEach((t, i) => {
      const y = 61 + i * 5.7;
      disc(g, 12, y, 2.5, '#12756a');
      say(g, String(i + 1), 12, y + 0.2, text(3.4, 600), '#ffffff');
      say(g, t, 18, y + 0.1, text(4.4, 600), '#24433f', 'left');
    });
  }],
  [PRINT.shots]: [72, 102, (g) => {
    fill(g, '#fdf3dc', 0, 0, 72, 102);
    disc(g, 36, 46, 25, '#f3c65a');
    // a shield with a leaf: nobody's emblem
    g.beginPath();
    g.moveTo(36, 25); g.lineTo(53, 31); g.quadraticCurveTo(54, 56, 36, 67); g.quadraticCurveTo(18, 56, 19, 31); g.closePath();
    g.fillStyle = '#0f7d6c';
    g.fill();
    g.beginPath();
    g.moveTo(27, 57); g.quadraticCurveTo(25, 36, 46, 35); g.quadraticCurveTo(47, 55, 27, 57);
    g.fillStyle = '#bfe3b0';
    g.fill();
    line(g, '#0f7d6c', 1, () => (g.moveTo(27, 57), g.lineTo(43, 39)));
    say(g, 'วัคซีนไข้หวัดใหญ่', 36, 10, sign(10), '#0f5a4e');
    say(g, 'ฟรี ทุกวันพุธ', 36, 79, sign(12), '#c2401f');
    say(g, 'รับบัตรคิวที่เคาน์เตอร์ 8.00 น.', 36, 91, text(4.4), '#4a4030');
  }],
  [PRINT.eyes]: [56, 84, (g) => {
    fill(g, '#fbfbf6', 0, 0, 56, 84);
    ['7', '4 3', '8 5 2', '6 9 4 7', '3 7 5 8 2', '9 2 6 4 3 8', '5 8 3 7 9 2 6', '2 6 9 5 4 3 7 8'].reduce((y, t, i) => {
      const px = [21, 14.5, 10.6, 7.8, 5.7, 4.2, 3.1, 2.3][i];
      say(g, t, 28, y + px * 0.5, text(px, 600), '#16181a');
      return y + px * 0.98 + 2.2;
    }, 3);
    fill(g, '#1d7a4c', 9, 62, 38, 0.7);
    fill(g, '#b3261e', 9, 72.5, 38, 0.7);
  }],
  [PRINT.notice]: [175, 120, (g) => {
    fill(g, '#6d4a28', 0, 0, 175, 120);
    fill(g, '#b98d58', 4, 4, 167, 112);
    speckle(g, 4, 4, 167, 112, '#8a6335', 500);
    fill(g, '#1f3f5e', 55, 8, 65, 14);
    say(g, 'ประกาศ', 87.5, 15.4, sign(12), '#ffe9a8');
    const p: Array<[number, number, number, number, string, string, string[]]> = [
      [10, 28, 46, 40, '#ffffff', 'เตือนพายุเข้า', ['เก็บเรือก่อนบ่ายสาม', 'ผูกหลังคาให้แน่น', 'ฟังวิทยุทุกชั่วโมง']],
      [64, 27, 44, 54, '#fff2a8', 'แมวหาย', ['สีส้ม หางกุด', 'ชื่อ ขนุน', 'เจอแล้วบอกน้าเข้ม']],
      [116, 28, 48, 34, '#e2f0ff', 'เรือข้ามฟาก', ['เที่ยวแรก 6.00 น.', 'เที่ยวสุดท้าย 17.00 น.']],
      [12, 76, 44, 34, '#ffe0d2', 'ขายมอเตอร์ไซค์', ['สภาพดี วิ่งน้อย', 'ถามที่ร้านโชห่วย']],
      [116, 70, 46, 40, '#ffffff', 'ประชุมหมู่บ้าน', ['วันเสาร์ บ่ายโมง', 'ที่ศาลาริมท่า', 'มีข้าวเหนียวเลี้ยง']],
    ];
    p.forEach(([x, y, w, h, c, t, l], i) => {
      g.save();
      g.translate(x + w / 2, y + h / 2);
      g.rotate([-0.03, 0.025, -0.015, 0.04, 0.012][i]);
      fill(g, 'rgba(40,25,10,0.35)', -w / 2 + 0.8, -h / 2 + 1, w, h);
      fill(g, c, -w / 2, -h / 2, w, h);
      say(g, t, 0, -h / 2 + 7.4, text(6.2, 600), '#8c1d14');
      if (i === 1) cat(g, 0, 3, 0.95);
      l.forEach((q, k) => say(g, q, 0, (i === 1 ? 14 : -h / 2 + 15.5) + k * 5.7, text(4.1), '#2a2e33'));
      disc(g, 0, -h / 2 + 1.8, 1.2, i % 2 ? '#1f5fa8' : '#c2201a');
      g.restore();
    });
  }],
  [PRINT.helmet]: [74, 104, (g) => {
    fill(g, '#f7c63a', 0, 0, 74, 104);
    for (let i = -2; i < 12; i++) quad4(g, '#22262b', i * 9, 94, i * 9 + 5, 94, i * 9, 104, i * 9 - 5, 104);
    g.save();
    g.translate(37, 47);
    g.beginPath();
    g.moveTo(-22, 8); g.quadraticCurveTo(-24, -20, 0, -21); g.quadraticCurveTo(24, -20, 22, 8); g.closePath();
    g.fillStyle = '#c8372d';
    g.fill();
    g.beginPath();
    g.moveTo(-3, -4); g.lineTo(23, -4); g.lineTo(21, 9); g.quadraticCurveTo(6, 10, -3, 5); g.closePath();
    g.fillStyle = '#26313a';
    g.fill();
    quad4(g, '#5a7484', 4, -2, 12, -2, 8, 6, 1, 5);
    line(g, '#26313a', 1.6, () => (g.moveTo(-14, 8), g.quadraticCurveTo(-4, 20, 8, 12)));
    g.restore();
    say(g, 'สวมหมวก', 37, 11.5, sign(17), '#20262c');
    say(g, 'ทุกครั้งที่ขับขี่', 37, 76, text(8.2, 600), '#20262c');
    say(g, 'ไปท่าเรือ ไปตลาด ก็ต้องสวม', 37, 86.5, text(4.6), '#3d3520');
  }],
  [PRINT.island]: [115, 115, (g, w) => {
    fill(g, '#5b3f26', 0, 0, 115, 115);
    fill(g, '#9fc7cc', 2.5, 2.5, 110, 110);
    const n = 110;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const h = w.heightAt((i / n - 0.5) * 1960, (j / n - 0.5) * 1960);
      if (h < -3) continue;
      g.fillStyle = h < 0.3 ? '#bcdcd8' : h < 2 ? '#f0dfb0' : h < 14 ? '#dfd49c' : h < 32 ? '#c3c887' : '#a8b077';
      g.fillRect(2.5 + i, 2.5 + j, 1.05, 1.05);
    }
    for (const rd of w.roads) line(g, '#8c5a34', 0.6, () => {
      for (let i = 0; i < rd.pts.length; i += 2) (i ? g.lineTo : g.moveTo).call(g, 2.5 + (rd.pts[i] / 1960 + 0.5) * 110, 2.5 + (rd.pts[i + 1] / 1960 + 0.5) * 110);
    });
    say(g, 'เกาะคุ้งลม', 57.5, 107, sign(10), '#23424a');
  }],
  [PRINT.board]: [310, 106, (g) => {
    chalkboard(g);
    say(g, 'วันศุกร์ที่ 25 ธันวาคม', 24, 14, sign(11), '#e9efe6', 'left');
    say(g, 'วิชาวิทยาศาสตร์', 286, 14, sign(11), '#f5e08a', 'right');
    say(g, 'ลมมรสุมมาจากไหน', 24, 36, sign(16), '#f4f6ef', 'left');
    ['1. ทะเลเย็นช้ากว่าแผ่นดิน', '2. อากาศร้อนลอยขึ้น', '3. ลมพัดเข้ามาแทนที่'].forEach((t, i) => say(g, t, 30, 56 + i * 14, sign(10.5), '#dfe8de', 'left'));
    // sun, sea, arrows
    line(g, '#f5e08a', 1.2, () => g.arc(262, 40, 8, 0, 6.3));
    for (let i = 0; i < 8; i++) line(g, '#f5e08a', 1, () => (g.moveTo(262 + Math.cos(i * 0.785) * 11, 40 + Math.sin(i * 0.785) * 11), g.lineTo(262 + Math.cos(i * 0.785) * 16, 40 + Math.sin(i * 0.785) * 16)));
    line(g, '#9fd0e6', 1.4, () => { g.moveTo(176, 88); for (let i = 1; i < 14; i++) g.quadraticCurveTo(176 + i * 5 - 2.5, 84 + (i % 2) * 8, 176 + i * 5, 88); });
    line(g, '#d9c79a', 1.6, () => (g.moveTo(241, 90), g.lineTo(252, 74), g.lineTo(270, 80), g.lineTo(290, 90)));
    line(g, '#f4f6ef', 1.6, () => (g.moveTo(186, 72), g.quadraticCurveTo(212, 56, 236, 70), g.moveTo(229, 64), g.lineTo(236, 70), g.lineTo(227, 73)));
  }],
  [PRINT.board2]: [310, 106, (g) => {
    chalkboard(g);
    say(g, 'คณิตคิดเร็ว', 24, 15, sign(13), '#f5e08a', 'left');
    ['7 x 8 = 56', '9 x 6 = 54', '12 x 4 = 48', '15 x 3 = ?'].forEach((t, i) => say(g, t, 30, 38 + i * 16, sign(13), '#eef2ea', 'left'));
    say(g, 'เรือลำหนึ่งนั่งได้ 4 คน', 122, 38, sign(11.5), '#dfe8de', 'left');
    say(g, 'คน 50 คน ต้องใช้เรือกี่ลำ', 122, 54, sign(11.5), '#dfe8de', 'left');
    say(g, '50 ÷ 4 = 12 เหลือ 2', 122, 72, sign(11.5), '#9fd0e6', 'left');
    say(g, 'ตอบ 13 ลำ', 122, 90, sign(13), '#f5e08a', 'left');
    line(g, '#f5e08a', 1.2, () => (g.moveTo(122, 98), g.lineTo(172, 97)));
    say(g, 'เวร: ปลา ฝน แตงโม', 288, 92, sign(9), '#d5b6b0', 'right');
  }],
  [PRINT.letters]: [125, 88, (g) => {
    fill(g, '#fffdf4', 0, 0, 125, 88);
    fill(g, '#1f5fa8', 0, 0, 125, 12);
    say(g, 'พยัญชนะไทย', 62.5, 6.4, sign(9.4), '#ffffff');
    const c = ['#e86a5a', '#f0a53a', '#56a86a', '#4a90c8', '#9a72bd'];
    [...'กขคฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'].forEach((q, i) => {
      const x = 3 + (i % 9) * 13.3;
      const y = 14.5 + Math.floor(i / 9) * 14.6;
      fill(g, c[(i * 2 + Math.floor(i / 9)) % 5], x, y, 12.2, 13.4);
      say(g, q, x + 6.1, y + 7.4, text(9.6, 600), '#ffffff');
    });
  }],
  [PRINT.table]: [62, 88, (g) => {
    fill(g, '#fdfbf0', 0, 0, 62, 88);
    say(g, 'ตารางสอน', 31, 8, sign(9.4), '#16583a');
    const s = ['ไทย', 'เลข', 'วิทย์', 'พละ', 'ศิลปะ', 'สังคม', 'อังกฤษ', 'เกษตร'];
    ['จ', 'อ', 'พ', 'พฤ', 'ศ'].forEach((d, i) => {
      const y = 17 + i * 13.4;
      fill(g, ['#f3e08a', '#f4b8c8', '#a8d8a0', '#f5c08a', '#a8cdea'][i], 3, y, 9, 12.6);
      say(g, d, 7.5, y + 6.6, text(5.2, 600), '#2a2e33');
      for (let k = 0; k < 4; k++) {
        line(g, '#9aa29a', 0.3, () => g.rect(12.6 + k * 11.8, y, 11.2, 12.6));
        say(g, s[(i * 3 + k * 5) % 8], 18.2 + k * 11.8, y + 6.6, text(3.7), '#2a2e33');
      }
    });
  }],
  [PRINT.clock]: [36, 36, (g) => {
    g.clearRect(0, 0, 36, 36);
    disc(g, 18, 18, 17.8, '#2b3338');
    disc(g, 18, 18, 15.8, '#f6f3e8');
    for (let i = 1; i < 13; i++) say(g, String(i), 18 + Math.sin(i * 0.5236) * 12.6, 18.2 - Math.cos(i * 0.5236) * 12.6, text(4.2, 600), '#23292f');
    // twenty past two, as every match begins
    line(g, '#23292f', 1.6, () => (g.moveTo(18, 18), g.lineTo(18 + Math.sin(1.222) * 7, 18 - Math.cos(1.222) * 7)));
    line(g, '#23292f', 1.1, () => (g.moveTo(18, 18), g.lineTo(18 + Math.sin(2.094) * 11, 18 - Math.cos(2.094) * 11)));
    line(g, '#c2201a', 0.5, () => (g.moveTo(18, 21), g.lineTo(18, 6)));
    disc(g, 18, 18, 1.2, '#c2201a');
  }],
  [PRINT.ice]: [150, 95, (g) => {
    fill(g, '#e8f6fa', 0, 0, 150, 95);
    disc(g, 122, 92, 60, '#bfe6f2');
    disc(g, 14, 6, 34, '#d3eef6');
    say(g, 'ไอติมคุ้งลม', 60, 26, sign(27), '#c2306a');
    say(g, 'กะทิสดแท้ๆ', 56, 50, sign(15), '#1b5f7a');
    disc(g, 34, 74, 14, '#f7c63a');
    say(g, '10.-', 34, 74.6, text(12, 600), '#7a1f14');
    say(g, 'แท่งละ', 34, 64.6, text(4.4, 600), '#7a1f14');
    for (const [x, a, b] of [[88, '#f3f0dc', '#8a5a34'], [110, '#f6b7c8', '#d2607c'], [132, '#c6e29a', '#6f9a3a']] as Array<[number, string, string]>) {
      fill(g, '#d9b27a', x - 1.8, 72, 3.6, 16);
      g.beginPath();
      g.roundRect(x - 8, 36, 16, 38, 8);
      g.fillStyle = a;
      g.fill();
      g.beginPath();
      g.roundRect(x - 8, 36, 16, 15, [8, 8, 3, 3]);
      g.fillStyle = b;
      g.fill();
      fill(g, 'rgba(255,255,255,0.55)', x - 5, 41, 2, 24);
    }
  }],
};

function fill(g: G, c: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function say(g: G, t: string, x: number, y: number, font: string, c: string, align: CanvasTextAlign = 'center') {
  g.font = font;
  g.fillStyle = c;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
}
function line(g: G, c: string, w: number, path: () => void) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  path();
  g.stroke();
}
function disc(g: G, x: number, y: number, r: number, c: string) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function quad4(g: G, c: string, ...p: number[]) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < 8; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
}
function drop(g: G, x: number, y: number, r: number, c: string) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y - r * 1.7);
  g.quadraticCurveTo(x + r * 1.5, y + r, x, y + r);
  g.quadraticCurveTo(x - r * 1.5, y + r, x, y - r * 1.7);
  g.fill();
}
function frame(g: G, w: number, h: number, c: string) {
  fill(g, c, 0, 0, w, h);
  fill(g, 'rgba(255,240,210,0.25)', 0.6, 0.6, w - 1.2, 0.7);
  fill(g, '#efe7d2', 3, 3, w - 6, h - 6);
}
function speckle(g: G, x: number, y: number, w: number, h: number, c: string, n: number) {
  let s = 41;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.globalAlpha = 0.4;
  for (let i = 0; i < n; i++) fill(g, c, x + r() * w, y + r() * h, 0.5 + r(), 0.5);
  g.globalAlpha = 1;
}
function chalkboard(g: G) {
  fill(g, '#24473a', 0, 0, 310, 106);
  g.globalAlpha = 0.05;
  for (let i = 0; i < 26; i++) fill(g, '#ffffff', (i * 53) % 290, (i * 31) % 90, 40 + ((i * 17) % 60), 5 + (i % 5));
  g.globalAlpha = 1;
}
/** Limestone stacks on a calm sea, light low over the water. */
function seaScene(g: G, x: number, y: number, w: number, h: number, sky: string, glow: string, sea: string) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const hz = y + h * 0.6;
  const a = g.createLinearGradient(0, y, 0, hz);
  a.addColorStop(0, sky);
  a.addColorStop(1, glow);
  g.fillStyle = a;
  g.fillRect(x, y, w, h);
  disc(g, x + w * 0.66, hz - h * 0.12, h * 0.09, '#fff6d8');
  for (const [u, ww, hh, c] of [[0.86, 0.15, 0.3, '#8fa3a0'], [0.12, 0.13, 0.36, '#7c9490'], [0.3, 0.1, 0.24, '#93a8a2'], [0.02, 0.12, 0.2, '#6c8580']] as Array<[number, number, number, string]>) {
    g.beginPath();
    g.moveTo(x + (u - ww / 2) * w, hz + 0.5);
    g.quadraticCurveTo(x + (u - ww * 0.45) * w, hz - hh * h, x + (u - ww * 0.1) * w, hz - hh * h * 1.05);
    g.quadraticCurveTo(x + (u + ww * 0.4) * w, hz - hh * h * 0.95, x + (u + ww / 2) * w, hz + 0.5);
    g.fillStyle = c;
    g.fill();
  }
  const b = g.createLinearGradient(0, hz, 0, y + h);
  b.addColorStop(0, glow);
  b.addColorStop(0.18, sea);
  b.addColorStop(1, '#12414f');
  g.fillStyle = b;
  g.fillRect(x, hz, w, h);
  g.globalAlpha = 0.5;
  for (let i = 0; i < 14; i++) fill(g, '#fff3cf', x + w * (0.6 + Math.sin(i * 2.7) * 0.05), hz + 0.7 + i * h * 0.027, w * (0.04 + (i % 3) * 0.035), h * 0.006);
  g.globalAlpha = 1;
  boat(g, x + w * 0.42, hz + h * 0.2, w / 90, '#7a2f1c');
  g.restore();
}
function boat(g: G, x: number, y: number, k: number, c: string) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.beginPath();
  g.moveTo(-15, -6); g.quadraticCurveTo(-9, 1.5, 0, 1.5); g.lineTo(12, 1); g.lineTo(13, -2); g.quadraticCurveTo(-6, -1, -15, -6);
  g.fillStyle = c;
  g.fill();
  line(g, '#2b2622', 0.6, () => (g.moveTo(11, -4), g.lineTo(19, 1)));
  disc(g, 7, -5, 1.4, '#3a2c22');
  quad4(g, '#e8c25a', 4, -5.6, 7, -8, 10, -5.6, 7, -5.4);
  quad4(g, '#2e4660', 5.4, -4, 8.6, -4, 9, -1.4, 5, -1.4);
  g.restore();
}
function cat(g: G, x: number, y: number, k: number) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  disc(g, 0, 0, 8, '#e08a34');
  quad4(g, '#e08a34', -7.6, -3, -7, -11, -1.6, -7, -4, -2);
  quad4(g, '#e08a34', 7.6, -3, 7, -11, 1.6, -7, 4, -2);
  disc(g, -3, -1, 1.2, '#22262b');
  disc(g, 3, -1, 1.2, '#22262b');
  for (const s of [-1, 1]) for (const q of [1.6, 3.2]) line(g, '#fff1dc', 0.4, () => (g.moveTo(s * 2.4, 2 + q * 0.2), g.lineTo(s * 9, q)));
  g.restore();
}

export class WallPrints {
  mesh: THREE.Mesh;
  private canvas = document.createElement('canvas');
  private tex: THREE.CanvasTexture;
  constructor(private world: World, csm: CSM | null, cell: number) {
    const pos: number[] = [];
    const nrm: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (const b of world.buildings) for (const p of b.prefab.prints) {
      const [x, z] = world.rot(p.x, p.z, b.q);
      const [nx, nz] = world.rot([0, 1, 0, -1][p.n], [1, 0, -1, 0][p.n], b.q);
      const k = pos.length / 3;
      const c = p.k % COLS;
      const r = Math.floor(p.k / COLS);
      const e = 1.5 / (cell * COLS);
      for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(b.x + x + nx * 0.004 + nz * s * p.w * 0.5, b.y + p.y + t * p.h * 0.5, b.z + z + nz * 0.004 - nx * s * p.w * 0.5);
        nrm.push(nx, 0, nz);
        uv.push(s < 0 ? c / COLS + e : (c + 1) / COLS - e, t < 0 ? 1 - (r + 1) / COLS + e : 1 - r / COLS - e);
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    this.canvas.width = this.canvas.height = cell * COLS;
    this.draw();
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.78, metalness: 0, alphaTest: 0.5 });
    // indoors the sky reaches paper as little as it reaches the wall behind it
    patch(m, csm, 'br-print', (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * 0.50 + diffuseColor.rgb * vec3(0.150, 0.133, 0.112); reflectedLight.indirectSpecular *= 0.08;');
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    void Promise.all([document.fonts.load('48px "Sign"', 'กขคง'), document.fonts.load('600 48px "Field"', 'กขคง1'), document.fonts.load('500 48px "Field"', 'กขคง1')]).then(() => {
      this.draw();
      this.tex.needsUpdate = true;
    }).catch(() => {});
  }
  private draw() {
    const g = this.canvas.getContext('2d')!;
    const S = this.canvas.width / COLS;
    for (const [k, [w, h, paint]] of Object.entries(SHEETS)) {
      const i = Number(k);
      g.save();
      g.beginPath();
      g.rect((i % COLS) * S, Math.floor(i / COLS) * S, S, S);
      g.clip();
      // the cell is square, the sheet is not: drawn squeezed, hung straight
      g.setTransform(S / w, 0, 0, S / h, (i % COLS) * S, Math.floor(i / COLS) * S);
      paint(g, this.world);
      g.restore();
    }
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.tex.dispose();
  }
}
