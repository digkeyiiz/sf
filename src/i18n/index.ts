import { useSyncExternalStore } from 'react';
import { EN, parse } from './en.ts';

export type Lang = 'th' | 'en';
const KEY = 'sf_lang';
function first(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'th' || v === 'en') return v;
    // Thai unless both the browser and the clock say somewhere else
    const th = navigator.languages?.some((l) => l.toLowerCase().startsWith('th')) || Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Bangkok';
    return th ? 'th' : 'en';
  } catch {
    return 'th';
  }
}
let cur: Lang = first();
const subs = new Set<() => void>();
export const lang = () => cur;
export function setLang(l: Lang) {
  if (l === cur) return;
  cur = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* storage unavailable */
  }
  document.documentElement.lang = l;
  subs.forEach((f) => f());
}
export const useLang = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), lang);
if (typeof document !== 'undefined') document.documentElement.lang = cur;

const TH = /[\u0E00-\u0E7F]/;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const starts: Array<[string, string]> = [];
const shapes: Array<[RegExp, string]> = [];
const done = new Map<string, string>();
function index(words: Record<string, string>) {
  for (const [k, v] of Object.entries(words)) {
    if (k.endsWith('*')) starts.push([k.slice(0, -1), v]);
    else if (k.includes('{0}')) shapes.push([new RegExp('^' + k.split(/\{\d\}/).map(esc).join('(.+?)') + '$'), v]);
  }
  // the most specific pattern wins
  shapes.sort((a, b) => b[0].source.length - a[0].source.length);
  done.clear();
}
index(EN);
/** Adds the words of a screen that is loaded later. Words already known keep their meaning. */
export function learn(lines: string) {
  const more: Record<string, string> = {};
  for (const [k, v] of Object.entries(parse(lines))) if (!(k in EN)) more[k] = EN[k] = v;
  index(more);
}
/** English for a Thai interface text; unknown texts, names and signs stay as they are. */
export function tr(s: string): string {
  if (cur === 'th' || !TH.test(s)) return s;
  const hit = done.get(s);
  if (hit !== undefined) return hit;
  const k = s.replace(/\s+/g, ' ').trim();
  let out = EN[k];
  if (out === undefined) out = starts.find(([p]) => k.startsWith(p))?.[1] as string;
  if (out === undefined) for (const [r, v] of shapes) {
    const m = r.exec(k);
    if (m) {
      out = v.replace(/\{(\d)\}/g, (_, i) => tr(m[Number(i) + 1]));
      break;
    }
  }
  // sentences put together from known words, such as time and weather
  if (out === undefined && k.includes(' ')) {
    const w = k.split(' ');
    const p: string[] = [];
    for (let i = 0; i < w.length;) {
      let n = w.length - i;
      while (n > 1 && EN[w.slice(i, i + n).join(' ')] === undefined) n--;
      const q = w.slice(i, i + n).join(' ');
      p.push(EN[q] ?? q);
      i += n;
    }
    out = p.join(' ');
  }
  out = out === undefined ? s : (/^\s/.test(s) ? ' ' : '') + out + (/\s$/.test(s) ? ' ' : '');
  if (done.size > 3000) done.clear();
  done.set(s, out);
  return out;
}
