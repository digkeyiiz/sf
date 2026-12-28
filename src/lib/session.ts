import type { PlayerProfile } from '../shared/types';
import type { Avatar } from '../br/shared/avatar';
import { apiUrl } from './api';

/** Ways the profile can be opened from another device. */
export interface Links { user: string; google: boolean; email: string; pending: string }
export interface AuthReply { ok: boolean; error?: string; profile?: PlayerProfile; link?: Links; sessionToken?: string; recovery?: string; code?: string; name?: string; level?: number; pay?: number; email?: string }

const get = (k: string) => {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
};
const put = (k: string, v: string) => {
  try {
    if (v) localStorage.setItem(k, v);
    else localStorage.removeItem(k);
  } catch {
    /* storage unavailable: the session lasts as long as the page */
  }
};
let memo = '';
export const token = () => memo || get('sf_session_token');
export const savedId = () => get('sf_account_id').trim().toUpperCase();
export const savedName = () => get('sf_callsign');
export function keep(r: AuthReply) {
  if (r.sessionToken) put('sf_session_token', (memo = r.sessionToken));
  if (r.profile) {
    put('sf_account_id', r.profile.accountId);
    put('sf_callsign', r.profile.name);
  }
}
export function forget() {
  memo = '';
  put('sf_session_token', '');
  put('sf_account_id', '');
}
export async function call(path: string, body: Record<string, unknown> = {}): Promise<AuthReply> {
  try {
    const r = await fetch(apiUrl(path), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-session-token': token() }, body: JSON.stringify(body) });
    return (await r.json()) as AuthReply;
  } catch {
    return { ok: false, error: 'ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' };
  }
}
export const auth = {
  /** Opens what this device already knows, or claims an old account by its code. */
  resume: (accountId?: string) => call('/api/auth/resume', accountId ? { accountId } : {}),
  guest: (name: string, avatar?: Avatar) => call('/api/auth/guest', { name, avatar }),
  register: (q: { username: string; password: string; name?: string; avatar?: Avatar }) => call('/api/auth/register', q),
  login: (username: string, password: string) => call('/api/auth/login', { username, password }),
  reset: (username: string, code: string, password: string) => call('/api/auth/reset', { username, code, password }),
  google: (credential: string, sw = false) => call('/api/auth/google', { credential, switch: sw }),
  /** Sends the confirmation mail (link and 6-digit code) to link an address with this account. */
  email: (email: string) => call('/api/me/email', { email }),
  /** Confirms with the code typed in the game, or with the token from the mailed link. */
  verify: (q: { code?: string; token?: string }) => call('/api/auth/verify', q),
  /** Forgot password: asks for a code by mail, then sets a new password with it. */
  mailReset: (email: string) => call('/api/auth/email-reset', { email }),
  mailResetDo: (email: string, code: string, password: string) => call('/api/auth/email-reset', { email, code, password }),
  logout: () => call('/api/auth/logout'),
};

// ------------------------------------------------------------------ Google's own button
interface Gsi { accounts: { id: { initialize(o: object): void; renderButton(el: HTMLElement, o: object): void } } }
let id: Promise<string> | null = null;
/** The site's Google client id, or '' while Google sign-in is not set up. */
export const googleId = () =>
  (id ??= fetch(apiUrl('/api/auth/config'))
    .then((r) => {
      if (!r.ok) throw new Error(`config ${r.status}`);
      return r.json();
    })
    .then((d: { google?: string }) => d.google || '')
    .catch(() => {
      id = null;
      return '';
    }));
let script: Promise<Gsi> | null = null;
const gsi = () => (script ??= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload = () => ok((window as unknown as { google: Gsi }).google);
  s.onerror = () => {
    script = null;
    no(new Error('gsi'));
  };
  document.head.appendChild(s);
}));
export async function googleButton(el: HTMLElement, lang: string, onToken: (credential: string) => void): Promise<boolean> {
  const client = await googleId();
  if (!client) return false;
  try {
    const g = await gsi();
    g.accounts.id.initialize({ client_id: client, callback: (r: { credential: string }) => onToken(r.credential), ux_mode: 'popup', auto_select: false });
    el.replaceChildren();
    g.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'rectangular', text: 'continue_with', locale: lang, width: Math.min(400, Math.max(220, el.clientWidth)) });
    return true;
  } catch {
    return false;
  }
}
