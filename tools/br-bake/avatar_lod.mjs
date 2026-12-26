// Three levels of detail per piece, as index lists over the same vertices.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [dir, opt] = process.argv.slice(2);
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(opt, 'index.js')));
await S.ready;
const head = JSON.parse(fs.readFileSync(`${dir}/a.json`, 'utf8'));
const raw = fs.readFileSync(`${dir}/a.bin`);
const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const out = [];
const table = {};
let at = 0;
const ERR = (n) => (/skin/.test(n) ? [0.00018, 0.0045, 0.012] : /hands/.test(n) ? [0.0010, 0.008, 0.02] : /eyes/.test(n) ? [0.0002, 0.0012, 1] : /hair|tail/.test(n) ? [0.00045, 0.008, 0.022] : /hat/.test(n) ? [0.0009, 0.008, 0.022] : /\+|belt/.test(n) ? [0.0007, 0.006, 1] : [0.0009, 0.009, 0.024]);
for (const h of head) {
  const P = new Float32Array(buf, h.at, h.n * 3);
  const N = new Float32Array(buf, h.at + h.n * 12, h.n * 3);
  const I = new Uint32Array(buf, h.at + h.n * 24, h.f * 3);
  const L = ERR(h.name).map((e) => {
    if (e >= 1) return new Uint32Array(0);
    const nw = /skin/.test(h.name) ? (e < 0.001 ? 0.06 : 0.03) : 0.012;
    const [r] = S.simplifyWithAttributes(I, P, 3, N, 3, [nw, nw, nw], null, 0, e, ['ErrorAbsolute', ...(e > 0.004 ? ['Prune'] : [])]);
    return r;
  });
  table[h.name] = L.map((l) => {
    const r = [at, l.length];
    at += l.length;
    out.push(l);
    return r;
  });
}
fs.writeFileSync(`${dir}/b.bin`, Buffer.concat(out.map((l) => Buffer.from(l.buffer, l.byteOffset, l.byteLength))));
fs.writeFileSync(`${dir}/b.json`, JSON.stringify(table));
