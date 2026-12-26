import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n';
import { SHOP, readLook, shopItem, packLook, type Avatar, type Gift as Present, type Look } from '../shared/avatar';
import { ui, wakeUiSound } from '../client/uiSound';
import { Swatch } from './Wardrobe';

export interface GiftBox {
  gift: Present;
  /** puts on what is given, or null to leave it all in the wardrobe */
  take(wear: Partial<Avatar> | null): Promise<string>;
}
const at = (id: string) => SHOP.find((s) => s.id === id)?.i ?? 0;
/** The whole present on somebody, with or without the beard. */
export const dressed = (a: Avatar, g: Present, beard: boolean): Avatar => ({ ...a, ...g.wear, hat: beard ? at('h-santabeard') : (g.wear.hat ?? a.hat) });
export const bearded = (a: Avatar) => a.sex === 0;

/** A present waiting in the lobby: shown once, worn with one press. The figure behind it tries everything on. */
export function Gift({ box, me, live, over }: { box: GiftBox; me: Avatar; live?: (look: Look) => void; /** lies on top of a page that is already full */ over?: boolean }) {
  useLang();
  const [beard, setBeard] = useState(() => bearded(me));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const first = useRef<HTMLButtonElement>(null);
  const g = box.gift;
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  useEffect(() => live?.(packLook(dressed(me, g, beard))), [beard]); // eslint-disable-line react-hooks/exhaustive-deps
  const take = async (wear: boolean) => {
    if (busy) return;
    wakeUiSound();
    setBusy(true);
    const { outfit, hat, gun } = dressed(me, g, beard);
    const e = await box.take(wear ? { outfit, hat, gun } : null);
    setBusy(false);
    if (e) return setNote(e);
    if (wear) ui.deploy();
    else ui.select();
  };
  return (
    <div className={`gf ${over ? 'over' : ''}`} role="dialog" aria-modal={!!over} aria-labelledby="gf-t" onKeyDown={(e) => e.key === 'Escape' && void take(false)}>
      <div className="gf-c">
        <svg className="gf-f" viewBox="0 0 480 34" preserveAspectRatio="none" aria-hidden><path fill="#f6f1e6" d="M0 0h480v15c-5 19 -37 19 -42 0c-4 15 -30 15 -34 0c-6 20 -40 20 -46 0c-5 16 -33 16 -38 0c-5 18 -39 18 -44 0c-4 14 -29 14 -33 0c-6 20 -41 20 -47 0c-4 16 -32 16 -36 0c-5 19 -38 19 -43 0c-4 15 -33 15 -37 0c-5 20 -40 20 -45 0c-4 17 -31 17 -35 0z" /></svg>
        <h2 id="gf-t">ซานต้าขึ้นฝั่งแล้ว</h2>
        <p>ชุดนี้เป็นของคุณ หยิบมาใส่ได้จากตู้เสื้อผ้าตลอดไป</p>
        <ul>{g.items.map((id) => shopItem(id)).map((it) => it && <li key={it.id}><Swatch it={it} /><b>{it.name}</b></li>)}</ul>
        <div className="sw" role="group" aria-label="เครา">
          <button type="button" data-nav aria-pressed={beard} onClick={() => (ui.step(), setBeard(true))}>ใส่เครา</button>
          <button type="button" data-nav aria-pressed={!beard} onClick={() => (ui.step(), setBeard(false))}>ไม่ใส่เครา</button>
        </div>
        <button ref={first} type="button" className="go" data-nav disabled={busy} onClick={() => void take(true)}><b>ใส่ทั้งเซ็ตเลย</b></button>
        <button type="button" className="gf-l" data-nav disabled={busy} onClick={() => void take(false)}>เก็บไว้ในตู้เสื้อผ้าก่อน</button>
        <span className="mn-note bad" role="alert">{note}</span>
      </div>
    </div>
  );
}
/** The set on the figure of somebody who has not opened the present yet. */
export const giftLook = (look: Look, g: Present) => packLook(dressed(readLook(look), g, bearded(readLook(look))));
