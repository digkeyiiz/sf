import { Biohazard, Check, Coins, Gem } from 'lucide-react';
import { dayOf, freshDay, jobsOf, levelOf, levelPrize, type Day } from '../shared/avatar';
import { ui } from '../client/uiSound';

/** Level badge with the way to the next one. */
export function LevelBar({ exp, wide = false }: { exp: number; wide?: boolean }) {
  const l = levelOf(exp);
  return (
    <div className={`lv ${wide ? 'wide' : ''}`} title={`${l.into} / ${l.need}`}>
      <b className="num">{l.level}</b>
      <i><u style={{ width: `${(l.into / l.need) * 100}%` }} /></i>
      {wide && <span>{`${l.need - l.into} EXP → LV ${l.level + 1}`} <em className="lv-pay">+{levelPrize(l.level + 1)}</em></span>}
    </div>
  );
}
export function CoinCount({ n, tok = 0, gems = 0 }: { n: number; tok?: number; gems?: number }) {
  return (
    <span className="cn num">
      <Coins size={18} aria-label="เหรียญ" />{n.toLocaleString('en-US')}
      {tok > 0 && <><Biohazard size={18} className="tk" aria-label="เหรียญผู้รอด" />{tok.toLocaleString('en-US')}</>}
      <Gem size={17} className="gm" aria-label="เพชร VIP" /><span className="gm-v">{gems.toLocaleString('en-US')}</span>
    </span>
  );
}

/** Three things to do today, paid in coins. */
export function Jobs({ day, onClaim }: { day: Day | undefined; onClaim: (i: number) => void }) {
  const today = dayOf(Date.now());
  const d = day?.d === today ? day : freshDay(today);
  return (
    <div className="jb">
      <h3>ภารกิจวันนี้</h3>
      <ul>
        {jobsOf(today).map((j, i) => {
          const v = Math.min(j.n, d[j.key]);
          const got = d.got.includes(i);
          const full = v >= j.n;
          return (
            <li key={j.text} className={got ? 'got' : full ? 'full' : ''}>
              <span><b>{j.text}</b><i><u style={{ width: `${(v / j.n) * 100}%` }} /></i></span>
              {got ? <em><Check size={18} aria-label="รับแล้ว" /></em> : full ? <button type="button" className="sub" onClick={() => (ui.deploy(), onClaim(i))}>รับ {j.pay}</button> : <em className="num"><Coins size={14} />{j.pay}</em>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
