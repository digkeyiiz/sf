import { auth } from './session';

/** Opened from the confirmation mail (`/?verify=TOKEN`): confirms the address and tells the player in a small toast. */
export function handleVerifyLink() {
  let t = '';
  try {
    const u = new URL(location.href);
    t = u.searchParams.get('verify') ?? '';
    if (!t) return;
    u.searchParams.delete('verify');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch {
    return;
  }
  const th = /^th/i.test(navigator.language);
  void auth.verify({ token: t }).then((r) => {
    const el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.textContent = r.ok
      ? th ? `ยืนยันอีเมล ${r.email ?? ''} สำเร็จ บัญชีของคุณปลอดภัยขึ้นแล้ว` : `Email ${r.email ?? ''} confirmed. Your account is safer now.`
      : th ? (r.error ?? 'ยืนยันอีเมลไม่สำเร็จ') : 'This confirmation link has expired or was already used. Request a new one in your account page.';
    el.style.cssText = `position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;padding:12px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;color:#fff;background:${r.ok ? 'rgba(20,110,70,.95)' : 'rgba(150,40,40,.95)'};box-shadow:0 6px 24px #0008;max-width:90vw;text-align:center`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  });
}
