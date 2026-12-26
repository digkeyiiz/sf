import { useRef, type ReactNode, type RefObject } from 'react';
import type { BrGame, BrHud } from '../client/BrGame';
import { label } from '../client/prefs';
import { ui } from '../client/uiSound';

/** The boatman's chart: pick a beach before the start, watch the weather afterwards. */
export function Chart({ h, game, touch, pick, canvas, onClose, children }: { h: BrHud; game: BrGame; touch: boolean; pick: boolean; canvas: RefObject<HTMLCanvasElement | null>; onClose: () => void; children?: ReactNode }) {
  const zoom = useRef(1);
  const s = h.storm;
  return (
    <div className={`ch fd ${pick ? 'pick' : ''}`} onClick={(e) => e.target === e.currentTarget && !pick && onClose()}>
      {children}
      <div className="ch-m">
        <canvas
          ref={canvas}
          width={1400}
          height={1400}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const [x, z] = game.mapToWorld(e.clientX - r.left, e.clientY - r.top, r.width);
            if (pick) return game.landingNear(x, z);
            ui.step();
            game.setMarker(x, z);
          }}
          onWheel={(e) => !pick && game.zoomMap((zoom.current = Math.min(4, Math.max(1, zoom.current * (e.deltaY < 0 ? 1.35 : 0.74)))))}
        />
      </div>
      {!pick && (
        <aside className="ch-i">
          <h2>เกาะคุ้งลม</h2>
          <p>{touch ? 'แตะเพื่อปักหมุด' : 'คลิกเพื่อปักหมุด หมุนล้อเมาส์เพื่อซูม'}</p>
          <ul>
            {s && s.next.length > 0 && <li><i style={{ background: '#d8772a' }} /><span><b>พายุกำลังจะเข้า</b><br />{s.next.map((n, i) => <span key={n}>{i > 0 && ', '}<span>{n}</span></span>)}</span></li>}
            <li><i style={{ background: 'repeating-linear-gradient(110deg, #26343f 0 5px, #6f8796 5px 7px)' }} /><b>พายุปิดแล้ว</b></li>
            {s && <li><i style={{ background: '#ecd9aa' }} /><span><b>ยังแห้ง</b> {s.open} เขต</span></li>}
            <li><i style={{ background: 'linear-gradient(180deg, #2f9a63 0 45%, #f0b429 45%)' }} /><b>รถพุ่มพวง ของดีท้ายรถ</b></li>
            <li><i style={{ background: '#ffb020', borderRadius: '50%', width: 18, height: 18, justifySelf: 'center' }} /><b>หมุดของคุณ</b></li>
          </ul>
          <button type="button" className="sub" onClick={onClose}>{touch ? 'ปิด' : `ปิด (${label('map')})`}</button>
        </aside>
      )}
    </div>
  );
}
