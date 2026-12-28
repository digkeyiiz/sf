/**
 * Outgoing mail through the Resend HTTP API (no extra dependency, works behind Plesk/Passenger).
 *   RESEND_API_KEY  required to really send; without it the mail is only logged on the server console
 *   MAIL_FROM       e.g. "Silent Isle <noreply@your-domain.com>" (a verified domain in Resend)
 *   PUBLIC_URL      the site players open, used for the links in the mail
 */
export const siteUrl = () => (process.env.PUBLIC_URL || 'https://silent-isle-survivors.vercel.app').replace(/\/+$/, '');
export const mailReady = () => !!process.env.RESEND_API_KEY;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export interface Letter { to: string; kind: 'verify' | 'reset'; name: string; code: string; link: string }

function render(l: Letter) {
  const verify = l.kind === 'verify';
  const th = verify ? 'ยืนยันอีเมลเพื่อผูกกับบัญชีของคุณ' : 'ตั้งรหัสผ่านใหม่';
  const en = verify ? 'Confirm your email to link it to your account' : 'Reset your password';
  const subject = `${verify ? 'ยืนยันอีเมล' : 'ตั้งรหัสผ่านใหม่'} · ${verify ? 'Confirm email' : 'Reset password'} | Silent Isle: Survivors`;
  const text = `สวัสดี ${l.name}\n${th}\nรหัสยืนยัน: ${l.code}${l.link ? `\nหรือเปิดลิงก์: ${l.link}` : ''}\nหมดอายุใน 30 นาที ถ้าไม่ได้เป็นคนขอ ไม่ต้องทำอะไร\n\nHi ${l.name}\n${en}\nCode: ${l.code}${l.link ? `\nOr open: ${l.link}` : ''}\nExpires in 30 minutes. If this was not you, ignore this email.`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;background:#10161c;color:#e8eef3;border-radius:12px">
<h2 style="margin:0 0 12px;color:#ffd166">Silent Isle: Survivors</h2>
<p>สวัสดี <b>${esc(l.name)}</b><br>${th}<br><span style="color:#9fb0bd">${en}</span></p>
<p style="font-size:32px;letter-spacing:8px;font-weight:700;text-align:center;margin:20px 0">${esc(l.code)}</p>
${l.link ? `<p style="text-align:center"><a href="${esc(l.link)}" style="background:#ffd166;color:#10161c;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700">${verify ? 'ยืนยันอีเมล / Confirm' : 'ตั้งรหัสผ่าน / Reset'}</a></p>` : ''}
<p style="font-size:12px;color:#7d8d99">หมดอายุใน 30 นาที ถ้าไม่ได้เป็นคนขอ ไม่ต้องทำอะไร<br>Expires in 30 minutes. If this was not you, ignore this email.</p></div>`;
  return { subject, text, html };
}

/** True when the mail was handed over (or logged in development). */
export async function sendLetter(l: Letter): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const body = render(l);
  if (!key) {
    console.log(`[mail:dev] to=${l.to} kind=${l.kind} code=${l.code} link=${l.link}`);
    return process.env.NODE_ENV !== 'production';
  }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM || 'Silent Isle <onboarding@resend.dev>', to: [l.to], ...body }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.warn('[mail] resend failed', r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) {
    console.warn('[mail] send error', (e as Error).message);
    return false;
  }
}
