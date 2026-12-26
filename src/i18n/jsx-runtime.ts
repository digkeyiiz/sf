// React's JSX runtime with one addition: Thai text that reaches a real element is shown in the chosen language.
import * as R from 'react/jsx-runtime';
import { lang, tr } from './index';

export const Fragment = R.Fragment;
const ATTR = ['title', 'aria-label', 'placeholder', 'alt', 'aria-valuetext'];
type Props = Record<string, unknown> & { children?: unknown };
const isMotion = (t: unknown) => {
  const c = t as { displayName?: string; render?: { displayName?: string } } | null;
  return String(c?.render?.displayName ?? c?.displayName ?? '').startsWith('motion.');
};
function fix(type: unknown, p: Props): Props {
  // animated elements (motion.button and friends) are plain elements in a wrapper
  if (lang() === 'th' || (typeof type !== 'string' && type !== R.Fragment && !isMotion(type)) || !p) return p;
  let o = p;
  const c = p.children;
  if (typeof c === 'string') {
    const t = tr(c);
    if (t !== c) o = { ...o, children: t };
  } else if (Array.isArray(c) && c.some((x) => typeof x === 'string')) o = { ...o, children: c.map((x) => (typeof x === 'string' ? tr(x) : x)) };
  if (type !== R.Fragment) for (const a of ATTR) {
    const v = p[a];
    if (typeof v !== 'string') continue;
    const t = tr(v);
    if (t !== v) o = { ...o, [a]: t };
  }
  return o;
}
type J = typeof R.jsx;
export const jsx: J = (type, props, key) => R.jsx(type, fix(type, props as Props) as never, key);
export const jsxs: J = (type, props, key) => R.jsxs(type, fix(type, props as Props) as never, key);
