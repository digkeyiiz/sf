import { useIcons } from '../client/icons';
import { GUNS, ITEMS, isGun, type ItemId } from '../shared/items';

/** Until the photographs of the models are developed: a plain outline by kind. */
const LONG = 'M3 21l9-1 4-4h12l2-3h10v3h34v3H54l-3 4H40l-3 10h-7l2-10h-7l-3 7h-7l2-7H4z';
const SHORT = 'M10 14h42v8H34l-2 3h-6l-4 12h-8l4-15h-8z';
export function ItemIcon({ id, big }: { id: ItemId; big?: boolean }) {
  const pic = useIcons()[id];
  if (pic) return <img src={pic} alt="" draggable={false} className={`ii ${isGun(id) ? 'gun' : ''} ${big ? 'big' : ''}`} />;
  if (isGun(id)) return <svg viewBox="0 0 80 40" className={big ? 'w-24' : 'w-full'}><path d={GUNS[id].slot === 2 ? SHORT : LONG} fill="currentColor" opacity="0.85" /></svg>;
  const c = '#' + ITEMS[id].color.toString(16).padStart(6, '0');
  return <svg viewBox="0 0 32 32" className="w-7 h-7"><path d="M8 9h16l3 5v13H5V14z" fill={c} /><path d="M5 14h22" stroke="#0008" strokeWidth="2" /></svg>;
}
