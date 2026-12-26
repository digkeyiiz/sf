import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { Check, Copy, Share2, X } from 'lucide-react';
import { copyText, inviteLabel, inviteText, inviteUrl } from '../client/party';

/** QR drawn as one path, dark on white with the quiet zone scanners need. */
export function Qr({ text, className = '' }: { text: string; className?: string }) {
  const [d, n] = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    const c = q.getModuleCount();
    let p = '';
    for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (q.isDark(y, x)) p += `M${x + 3} ${y + 3}h1v1h-1z`;
    return [p, c + 6] as const;
  }, [text]);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className={`bg-white rounded ${className}`} shapeRendering="crispEdges" role="img" aria-label="QR สำหรับเข้าห้อง">
      <path d={d} fill="#0b0f0c" />
    </svg>
  );
}

/** Everything a friend needs to get in: LINE, share sheet, link, QR and a code to read out loud. */
export function InviteBox({ code, name, qr = true }: { code: string; name: string; qr?: boolean }) {
  const [done, setDone] = useState(false);
  const url = inviteUrl(code);
  const text = inviteText(name);
  const share = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const copy = async () => {
    if (!(await copyText(url))) return;
    setDone(true);
    window.setTimeout(() => setDone(false), 2200);
  };
  return (
    <div className="iv">
      <div style={{ display: 'flex', gap: 16 }}>
        {qr && <Qr text={url} className="br-qr w-[128px] h-[128px] shrink-0" />}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div style={{ color: 'var(--mist)', fontSize: 16 }}>รหัสห้อง</div>
            <div className="iv-code">{code}</div>
          </div>
          <a href={`https://line.me/R/share?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noreferrer" className="sub line">ส่งทาง LINE</a>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: share ? '1fr 1fr' : '1fr', gap: 8, marginTop: 10 }}>
        <button type="button" data-nav className="sub" title={inviteLabel(code)} onClick={() => void copy()}>{done ? <><Check size={18} />คัดลอกแล้ว</> : <><Copy size={18} />คัดลอกลิงก์</>}</button>
        {share && <button type="button" className="sub" onClick={() => void navigator.share({ title: 'Silent Isle: Survivors (SIS)', text, url }).catch(() => {})}><Share2 size={18} />แชร์ทางอื่น</button>}
      </div>
      <span className="sr-only" aria-live="polite">{done ? 'คัดลอกลิงก์แล้ว' : ''}</span>
    </div>
  );
}

/** The same box over a running match. */
export function InviteSheet({ code, name, busy, error, onClose }: { code: string; name: string; busy?: boolean; error?: string; onClose: () => void }) {
  return (
    <div className="fd pn" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ width: 'min(440px, 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: 34 }}>ชวนเพื่อนเข้าทีม</h2>
            <div style={{ fontSize: 17, color: 'var(--mist)' }}>เพื่อนแตะลิงก์แล้วเข้ามาแทนบอทในทีมคุณได้เลย</div>
          </div>
          <button type="button" aria-label="ปิด" onClick={onClose} className="mn-icon"><X size={22} /></button>
        </div>
        {code ? <InviteBox code={code} name={name} /> : <div className="iv" style={{ textAlign: 'center' }}>{error || (busy ? 'กำลังสร้างลิงก์' : 'สร้างลิงก์ไม่สำเร็จ')}</div>}
      </div>
    </div>
  );
}
