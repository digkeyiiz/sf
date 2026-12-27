// lab only: typed talk, the mute sheet and the mic card as they lie over a match. ?touch=1, ?show=mic|people
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './br/ui/br.css';
import './br/ui/hud.css';
import './br/ui/play.css';
import { MicCard, People, TeamTalk } from './br/ui/Talk';
import { getSocket } from './lib/socket';
import { coverUrl } from './br/ui/cover';
import { packLook, cleanAvatar } from './br/shared/avatar';
const u = new URLSearchParams(location.search);
(window as any).__pack = (a: any) => packLook(cleanAvatar(a));
localStorage.setItem('lab_p', JSON.stringify({ name: 'ดิกก์', avatar: {} }));
function Page() {
  const touch = u.has('touch');
  const [open, setOpen] = useState(!u.has('idle'));
  const [show, setShow] = useState(u.get('show'));
  useEffect(() => { setTimeout(() => (getSocket() as any).emit('chat:say', { ch: 'team', text: 'ลงท่าเรือก่อนนะ มีรถอยู่หลังตลาด' }), 300); }, []);
  return (
    <div className="fd fixed inset-0 overflow-hidden" style={{ background: `#24474d url(${coverUrl()}) center/cover` }}>
      <div className={`hu ${touch ? 'touch' : ''}`} style={{ ['--k' as string]: 1 }}>
        <div className="hu-tl"><div style={{ width: touch ? 88 : 196, height: touch ? 88 : 196, borderRadius: '50%', background: '#0a2a30' }} />{touch && <div className="hu-sq"><div className="sqm"><em className="num">2</em><b>ปลาทู</b><span>42 ม.</span></div><div className="sqm"><em className="num">3</em><b>น้องแป้ง</b><span>8 ม.</span></div><div className="sqm"><em className="num">4</em><b>กัปตันโอ๊ต</b><span>120 ม.</span></div></div>}</div>
        {!touch && <div className="hu-bl"><div className="hu-sq"><div className="sqm"><em className="num">2</em><b>ปลาทู</b><span>42 ม.</span><i style={{ ['--v' as string]: '80%' }} /></div><div className="sqm"><em className="num">3</em><b>น้องแป้ง</b><span>8 ม.</span><i style={{ ['--v' as string]: '100%' }} /></div><div className="sqm"><em className="num">4</em><b>กัปตันโอ๊ต</b><span>120 ม.</span><i style={{ ['--v' as string]: '40%' }} /></div><button type="button" className="sqm-mic on"><span>ไมค์เปิด</span></button></div><div style={{ height: 74 }} /></div>}
        {!show && <TeamTalk open={open} touch={touch} onClose={() => setOpen(false)} onPeople={() => setShow('people')} />}
      </div>
      {show === 'mic' && <MicCard onYes={() => setShow(null)} onNo={() => setShow(null)} />}
      {show === 'people' && <People ch="team" onClose={() => setShow(null)} />}
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Page />);
