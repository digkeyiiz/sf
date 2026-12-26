import type { CrosshairStyle } from '../../shared/controls';

/** Hip-fire reticle; `spread` is the gap in pixels. */
export function Cross({ spread, ads, color, style = 'classic', size = 1 }: { spread: number; ads: boolean; color: string; style?: CrosshairStyle; size?: number }) {
  if (ads) return null;
  const s = Math.max(5, Math.min(90, spread));
  const L = Math.round(9 * size);
  const b = 'absolute bg-current shadow-[0_0_2px_rgba(0,0,0,.9)]';
  return (
    <div className="absolute left-1/2 top-1/2 pointer-events-none" style={{ color }}>
      {(style === 'classic' || style === 'tshape') && <>
        {style === 'classic' && <i className={`${b} w-[2px] -left-px`} style={{ height: L, top: -s - L }} />}
        <i className={`${b} w-[2px] -left-px`} style={{ height: L, top: s }} />
        <i className={`${b} h-[2px] -top-px`} style={{ width: L, left: -s - L }} />
        <i className={`${b} h-[2px] -top-px`} style={{ width: L, left: s }} />
      </>}
      {style === 'circle' && <i className="absolute rounded-full border-[1.5px] border-current shadow-[0_0_2px_rgba(0,0,0,.9)]" style={{ width: s * 2, height: s * 2, left: -s, top: -s }} />}
      <i className={`${b} ${style === 'dot' ? 'w-[4px] h-[4px] -left-[2px] -top-[2px] rounded-full' : 'w-[2px] h-[2px] -left-px -top-px'}`} />
    </div>
  );
}
