// Lists Thai strings in the source that have no English yet: node tools/i18n.mjs [path prefix...]
import fs from 'node:fs';
import path from 'node:path';
import { parseAst } from 'vite';
const arena = fs.existsSync('src/i18n/arena.ts') ? fs.readFileSync('src/i18n/arena.ts', 'utf8').split('\n').filter((l) => l.includes('|')).map((l) => l.split('|')[0]) : [];
const EN = [...Object.keys((await import('../src/i18n/en.ts').catch(() => ({ EN: {} }))).EN), ...arena];
const TH = /[\u0E00-\u0E7F]/;
const only = process.argv.slice(2);
const have = new Set(EN);
const starts = EN.filter((k) => k.endsWith('*')).map((k) => k.slice(0, -1));
const known = (k) => have.has(k) || have.has(k.replace(/&amp;/g, '&')) || starts.some((p) => k.startsWith(p)) || have.has(k.replace(/Lv\.\d/, 'Lv.{0}'));
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) && files.push(path.join(d, e.name))));
walk('src');
files.push('server.ts');
const out = new Map();
const add = (s, f) => {
  const k = s.replace(/\s+/g, ' ').trim();
  if (TH.test(k) && !known(k)) out.set(k, (out.get(k) ?? new Set()).add(f));
};
for (const f of files) {
  if (f.startsWith('src/i18n') || (only.length && !only.some((o) => f.startsWith(o)))) continue;
  const seen = new Set();
  const visit = (n) => {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (Array.isArray(n)) return n.forEach(visit);
    if (n.type === 'JSXText') add(n.value, f);
    else if (n.type === 'Literal' && typeof n.value === 'string') add(n.value, f);
    else if (n.type === 'TemplateLiteral') add(n.quasis.map((q, i) => q.value.cooked + (i < n.quasis.length - 1 ? `{${i}}` : '')).join(''), f);
    for (const k in n) if (k !== 'parent') visit(n[k]);
  };
  visit(parseAst(fs.readFileSync(f, 'utf8'), { lang: f.endsWith('x') ? 'tsx' : 'ts' }));
}
const by = new Map();
for (const [k, fs2] of out) for (const f of [...fs2].slice(0, 1)) by.set(f, [...(by.get(f) ?? []), k]);
for (const [f, l] of by) console.log(`## ${f}\n${l.join('\n')}`);
console.log('total', out.size);
