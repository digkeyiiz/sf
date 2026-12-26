import { useEffect, useState } from 'react';
import { TIERS, divisionOf, freshCareer, seasonOf, standing, type Career, type TopRow } from '../shared/rank';
import { useLang } from '../../i18n';
import { apiUrl } from '../../lib/api';

/** Tier name with its division, e.g. Gold II. */
export function RankName({ rp }: { rp: number }) {
  const s = standing(rp);
  const d = divisionOf(s);
  return <><span>{s.name}</span>{d ? <span> {d}</span> : null}</>;
}

/** The zone closing in: one more ring segment for every tier, the division in the middle. */
export function Emblem({ rp, size = 120 }: { rp: number; size?: number }) {
  const s = standing(rp);
  const n = TIERS.length;
  const arc = (r: number, a0: number, a1: number) => {
    const p = (a: number) => `${(60 + r * Math.sin(a)).toFixed(2)} ${(60 - r * Math.cos(a)).toFixed(2)}`;
    return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
  };
  const w = (Math.PI * 2) / n;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={s.name}>
      {TIERS.map((t, i) => <path key={t.name} d={arc(51, i * w + 0.07, (i + 1) * w - 0.07)} fill="none" stroke={i <= s.tier ? s.color : 'rgb(248 239 217 / 0.16)'} strokeWidth="9" />)}
      <circle cx="60" cy="60" r="38" fill="rgb(7 27 31 / 0.72)" stroke={s.color} strokeWidth="1.5" />
      {s.step > 0
        ? Array.from({ length: 4 - s.step }, (_, i) => <path key={i} d={`M42 ${66 - i * 12 + (3 - s.step) * 6}l18 -11 18 11`} fill="none" stroke={s.color} strokeWidth="6" />)
        : <g fill={s.color}><path d="M60 32L67 51L86 58L67 65L60 84L53 65L34 58L53 51Z" /><circle cx="60" cy="58" r="5" fill="#071b1f" /></g>}
    </svg>
  );
}

function Bar({ rp }: { rp: number }) {
  const s = standing(rp);
  return (
    <div className="ck-bar">
      <i><b style={{ width: `${Math.max(1.5, s.k * 100)}%`, background: s.color }} /></i>
      <p>{s.step ? `อีก ${s.to - rp} แต้มขึ้นขั้นถัดไป` : 'ขั้นสูงสุดแล้ว รักษาอันดับไว้'}</p>
    </div>
  );
}

/** One line on the results screen: what the match did to the rank. */
export function RankLine({ rp, change, k }: { rp: number; change: number; k: number }) {
  const shown = Math.round(rp - change + change * k);
  return (
    <div className="rs-r">
      <Emblem rp={shown} size={74} />
      <div>
        <strong><RankName rp={shown} /></strong>
        <span className="num">{shown}</span>
        <em className={change < 0 ? 'down' : ''}>{change >= 0 ? `+${change}` : `−${-change}`}</em>
      </div>
    </div>
  );
}

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export function CareerTab({ c: got, name }: { c: Career | null; name: string }) {
  const lang = useLang();
  const now = Date.now();
  const c = got ?? freshCareer(seasonOf(now));
  const [top, setTop] = useState<TopRow[] | null>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    let on = true;
    fetch(apiUrl('/api/br/top')).then((r) => r.json()).then((d) => on && (Array.isArray(d.rows) ? setTop(d.rows) : setBad(true))).catch(() => on && setBad(true));
    return () => {
      on = false;
    };
  }, []);
  const per = (a: number, b: number) => (b ? a / b : 0);
  const end = new Date(now + 7 * 3600_000);
  const left = Math.max(1, Math.ceil((Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 1) - end.getTime()) / 86400_000));
  const season = new Date(now).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' });
  const cells: Array<[string, string]> = [
    ['แมตช์', String(c.n)], ['ชนะ', String(c.w)], ['ติดกลุ่มบน', `${Math.round(per(c.t, c.n) * 100)}%`],
    ['กำจัดต่อแมตช์', per(c.k, c.n).toFixed(1)], ['มากสุดในแมตช์เดียว', String(c.bk)], ['เข้าหัว', `${Math.round(per(c.h, c.k) * 100)}%`],
    ['ความเสียหายต่อแมตช์', String(Math.round(per(c.d, c.n)))], ['รอดเฉลี่ย', time(per(c.s, c.n))], ['กำจัดทั้งหมด', String(c.k)],
  ];
  return (
    <div className="ck">
      <section className="ck-me">
        <Emblem rp={c.rp} size={190} />
        <h2><RankName rp={c.rp} /></h2>
        <div className="ck-rp"><b className="num">{c.rp}</b> <span>แต้ม</span></div>
        <Bar rp={c.rp} />
        <p className="ck-season"><span>ซีซัน</span> <span>{season}</span> <span>{`เหลืออีก ${left} วัน`}</span></p>
      </section>
      <section className="ck-st">
        <h3>สถิติของคุณ</h3>
        <dl>{cells.map(([t, v]) => <div key={t}><dt>{t}</dt><dd className="num">{v}</dd></div>)}</dl>
        <p className="mn-note">นับเฉพาะแมตช์ออนไลน์ แรงก์ขยับเมื่อเข้าคิวหาแมตช์ ห้องเพื่อนและเล่นกับบอทไม่เสียแต้ม</p>
      </section>
      <section className="ck-top">
        <h3>อันดับซีซันนี้</h3>
        {bad ? <p className="mn-note">โหลดอันดับไม่ได้ ลองเปิดหน้านี้ใหม่</p> : !top ? <p className="mn-note">กำลังโหลดอันดับ</p> : !top.length ? <p className="mn-note">ยังไม่มีใครเก็บแต้มซีซันนี้ ลงแมตช์แรกแล้วชื่อคุณจะอยู่บนสุด</p> : (
          <ol>{top.map((r, i) => <li key={i} className={r.name === name && r.rp === c.rp ? 'me' : ''}><span className="num">{i + 1}</span><b>{r.name}</b><small><RankName rp={r.rp} /></small><span className="num">{r.rp}</span></li>)}</ol>
        )}
      </section>
    </div>
  );
}
