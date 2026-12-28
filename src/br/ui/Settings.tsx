import { useEffect, useState, type ReactNode } from 'react';
import { setLang, useLang } from '../../i18n';
import { CROSSHAIR_COLORS, DEFAULT_CONTROL_SETTINGS, resolveTouchControls, soundRange, type ControlSettings, type InputMode } from '../../shared/controls';
import { BR_KEYS, DEFAULT_PREFS, bindKey, keyName, keyOf, prefs, usePrefs, type BrKey, type BrPrefs } from '../client/prefs';
import { loadTier, pickTier, saveTier } from '../client/loader';
import type { BrTier } from '../client/quality';
import { score, ui, uiVolume, wakeUiSound } from '../client/uiSound';
import { COACH_ALL } from './Coach';
import { hoverSound, menuKeys, Slider, Stepper, Switch } from './parts';
import { Cross } from './Cross';

const TIER_NAME: Record<BrTier | 'auto', string> = { auto: 'อัตโนมัติ', low: 'ต่ำ', medium: 'กลาง', high: 'สูง', ultra: 'สูงสุด' };
const TIER_TEXT: Record<BrTier | 'auto', string> = {
  auto: 'เลือกให้ตามการ์ดจอ และจำไว้ว่าเครื่องนี้ไหวแค่ไหน ถ้าช้าระบบจะลดความละเอียดให้ระหว่างเล่น',
  low: 'เบาที่สุด เหมาะกับมือถือและโน้ตบุ๊กที่ไม่มีการ์ดจอแยก ไม่มีแสงฟุ้งและเงามุมอับ',
  medium: 'เงาคมขึ้น มีหมอกตามระยะและแสงฟุ้ง ใช้ภาพพื้นผิวขนาดครึ่งเดียว',
  high: 'พื้นผิวเต็มขนาด เงามุมอับ หญ้าและต้นไม้ละเอียดไกลขึ้น เหมาะกับ GTX 1060 ขึ้นไป',
  ultra: 'ทุกอย่างเต็มที่ เงา 4 ชั้น มองเห็นรายละเอียดไกลสุด เหมาะกับ RTX 3060 ขึ้นไป',
};
type Tab = 'video' | 'aim' | 'keys' | 'sound' | 'hud';
const TABS: Array<[Tab, string]> = [['video', 'ภาพ'], ['aim', 'การเล็ง'], ['keys', 'ปุ่มลัด'], ['sound', 'เสียง'], ['hud', 'หน้าจอ']];

/** Full settings page, the same one in the main menu and in a paused match. */
export function Settings({ s, onS, inMatch = false }: { s: ControlSettings; onS: (s: ControlSettings) => void; inMatch?: boolean }) {
  const lg = useLang();
  const pf = usePrefs();
  const touch = resolveTouchControls(s.inputMode);
  const [tab, setTab] = useState<Tab>('video');
  const [tier, setTier] = useState<BrTier | 'auto'>(loadTier);
  const [wait, setWait] = useState<BrKey | null>(null);
  const [tip, setTip] = useState<{ t: string; d: ReactNode } | null>(null);
  const [gpu] = useState<BrTier | null>(() => {
    try {
      return pickTier(touch, 'auto').t;
    } catch {
      return null;
    }
  });
  const set = (q: Partial<BrPrefs>) => prefs.set(q);
  const mix = (k: 'master' | 'sfx' | 'ambience' | 'ui' | 'voice' | 'mic', v: number) => {
    const audioMix = { ...s.audioMix, [k]: v };
    onS({ ...s, volume: audioMix.master, audioMix });
    uiVolume(audioMix.master, audioMix.ui);
  };
  useEffect(() => score.volume(), [pf.music]);
  useEffect(() => {
    if (!wait) return;
    const f = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code !== 'Escape' && !/^(F\d+|Control|Meta|ContextMenu|PrintScreen)/.test(e.code)) {
        bindKey(wait, e.code);
        ui.select();
      } else ui.deny();
      setWait(null);
    };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [wait]);

  const Row = (name: string, d: ReactNode, control: ReactNode) => (
    <div className="rw" key={name} onPointerEnter={() => setTip({ t: name, d })} onFocus={() => setTip({ t: name, d })}><span>{name}</span>{control}</div>
  );
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const reset = () => {
    ui.back();
    if (tab === 'keys') return set({ keys: {} });
    if (tab === 'video') {
      saveTier('auto');
      setTier('auto');
      onS({ ...s, fov: DEFAULT_CONTROL_SETTINGS.fov });
      return set({ res: 0, lens: DEFAULT_PREFS.lens, shake: DEFAULT_PREFS.shake, scene: 'auto' });
    }
    if (tab === 'aim') {
      const { sensitivity, touchSensitivity, toggleAds } = DEFAULT_CONTROL_SETTINGS;
      onS({ ...s, inputMode: 'auto', touchControls: resolveTouchControls('auto'), sensitivity, touchSensitivity, toggleAds });
      return set({ invertY: false, rawMouse: true, adsSens: 1, autoSprint: false, assist: true, autoFire: 'field', autoPick: resolveTouchControls('auto') });
    }
    if (tab === 'sound') {
      onS({ ...s, volume: DEFAULT_CONTROL_SETTINGS.volume, audioMix: { ...DEFAULT_CONTROL_SETTINGS.audioMix } });
      return set({ music: DEFAULT_PREFS.music, hitSound: true });
    }
    onS({ ...s, showKeyHints: true, crosshairColor: DEFAULT_CONTROL_SETTINGS.crosshairColor, crosshairStyle: 'classic', crosshairSize: 1, touchButtonScale: 1 });
    set({ hudScale: 1, hudAlpha: 1, miniSize: 1, feed: true, compass: true, bare: false, numbers: true, stats: true });
  };
  const next = <><br /><br />มีผลเมื่อเริ่มแมตช์ถัดไป</>;

  return (
    <div className="se" onKeyDown={menuKeys} onPointerOver={hoverSound}>
      <nav aria-label="หมวดการตั้งค่า">
        {TABS.filter(([k]) => !(touch && k === 'keys')).map(([k, l]) => <button key={k} type="button" aria-current={tab === k} onClick={() => (wakeUiSound(), ui.select(), setTab(k), setTip(null))}>{l}</button>)}
        <button type="button" className="lk" onClick={reset}>คืนค่าเดิมของหน้านี้</button>
      </nav>
      <div className="se-list" key={tab}>
        {tab === 'video' && <>
          <h3>คุณภาพ</h3>
          {Row('ระดับภาพ', <>{TIER_TEXT[tier]}{inMatch && next}</>, <Stepper name="ระดับภาพ" list={(['auto', 'low', 'medium', 'high', 'ultra'] as const).map((k) => [k, TIER_NAME[k]] as const)} value={tier} onChange={(v) => (saveTier(v), setTier(v), setTip({ t: 'ระดับภาพ', d: <>{TIER_TEXT[v]}{inMatch && next}</> }))} />)}
          {Row('ความละเอียดภาพ', 'อัตโนมัติจะปรับขึ้นลงเองเพื่อรักษาความลื่น ถ้าล็อกไว้ภาพจะคมเท่าเดิมตลอด แต่เฟรมอาจตกเวลามีระเบิดหลายลูก', <Stepper name="ความละเอียดภาพ" list={[[0, 'อัตโนมัติ'], [100, '100%'], [85, '85%'], [70, '70%'], [55, '55%']]} value={pf.res} onChange={(res) => set({ res })} />)}
          {Row('มุมมองกว้าง', 'ค่ามากเห็นด้านข้างกว้างขึ้น แต่ของตรงกลางจะเล็กลง', <Slider name="มุมมองกว้าง" value={s.fov} min={68} max={94} step={1} show={(v) => `${v}°`} onChange={(fov) => onS({ ...s, fov })} />)}
          <h3>เอฟเฟกต์ภาพ</h3>
          {Row('เอฟเฟกต์เลนส์', 'เม็ดฟิล์ม สีเหลื่อมที่ขอบภาพ หยดน้ำเวลาฝนตก และภาพเบลอเวลาระเบิดใกล้ตัว ตั้งเป็น 0 ถ้าต้องการภาพสะอาดที่สุด', <Slider name="เอฟเฟกต์เลนส์" value={pf.lens} min={0} max={1} step={0.05} show={pct} onChange={(lens) => set({ lens })} />)}
          {Row('แรงสั่นของกล้อง', 'กล้องสะเทือนจากระเบิด การตกจากที่สูง และรถชน ลดลงได้ถ้าเวียนหัวง่าย', <Slider name="แรงสั่นของกล้อง" value={pf.shake} min={0} max={1} step={0.05} show={pct} onChange={(shake) => set({ shake })} />)}
          {!inMatch && Row('ฉากสามมิติในเมนู', 'แสดงเกาะจริงหลังเมนู อัตโนมัติจะปิดบนมือถือและเครื่องระดับต่ำเพื่อประหยัดแบตเตอรี่', <Stepper name="ฉากสามมิติในเมนู" list={[['auto', 'อัตโนมัติ'], ['on', 'เปิด'], ['off', 'ปิด']]} value={pf.scene} onChange={(scene) => set({ scene })} />)}
        </>}
        {tab === 'aim' && <>
          {Row('รูปแบบการควบคุม', 'อัตโนมัติจะเลือกตามอุปกรณ์ หรือสลับเป็นโหมดปุ่มสัมผัสมือถือได้ทันที', <Stepper name="รูปแบบการควบคุม" list={[['auto', 'อัตโนมัติ'], ['desktop', 'คอมพิวเตอร์'], ['mobile', 'มือถือ (สัมผัส)']] as ReadonlyArray<readonly [InputMode, string]>} value={s.inputMode} onChange={(inputMode) => onS({ ...s, inputMode, touchControls: resolveTouchControls(inputMode) })} />)}
          <h3>{touch ? 'การลากมุมมอง' : 'เมาส์'}</h3>
          {touch
            ? Row('ความไวการลาก', 'ความเร็วหมุนกล้องเมื่อลากนิ้วทางขวาของจอ', <Slider name="ความไวการลาก" value={s.touchSensitivity} min={0.8} max={6} step={0.1} show={(v) => v.toFixed(1)} onChange={(touchSensitivity) => onS({ ...s, touchSensitivity })} />)
            : Row('ความไวเมาส์', 'ความเร็วหมุนกล้องตอนไม่ได้เล็ง ถ้าเล็งแล้วเลยเป้าบ่อยให้ลดลง', <Slider name="ความไวเมาส์" value={s.sensitivity} min={0.6} max={6} step={0.1} show={(v) => v.toFixed(1)} onChange={(sensitivity) => onS({ ...s, sensitivity })} />)}
          {Row('ความไวตอนเล็ง', 'คูณกับความไวปกติเฉพาะตอนเล็งผ่านศูนย์หรือกล้อง ต่ำกว่า 1 จะนิ่งขึ้น', <Slider name="ความไวตอนเล็ง" value={pf.adsSens} min={0.3} max={1.6} step={0.05} show={(v) => `${v.toFixed(2)}x`} onChange={(adsSens) => set({ adsSens })} />)}
          {Row('กลับแกนแนวตั้ง', 'เลื่อนขึ้นแล้วกล้องก้มลง แบบคันโยก', <Switch name="กลับแกนแนวตั้ง" value={pf.invertY} onChange={(invertY) => set({ invertY })} />)}
          {!touch && Row('อ่านค่าจากเมาส์โดยตรง', 'แม่นกว่าเพราะไม่ผ่านการเร่งเมาส์ของ Windows ถ้าเมาส์หมุนกระตุกหรือไม่หมุนให้ปิด มีผลเมื่อกลับเข้าเกม', <Switch name="อ่านค่าจากเมาส์โดยตรง" value={pf.rawMouse} onChange={(rawMouse) => set({ rawMouse })} />)}
          {!touch && Row('การเล็ง', 'กดค้าง: ปล่อยเมาส์ขวาแล้วเลิกเล็ง กดครั้งเดียว: คลิกเพื่อเล็ง คลิกอีกครั้งเพื่อเลิก', <Switch name="การเล็ง" value={s.toggleAds} on="กดครั้งเดียว" off="กดค้าง" onChange={(toggleAds) => onS({ ...s, toggleAds })} />)}
          {Row('วิ่งอัตโนมัติ', 'วิ่งเต็มฝีเท้าทุกครั้งที่เดินหน้า ไม่ต้องกด Shift ค้าง เสียงฝีเท้าจะดังไปไกลกว่า', <Switch name="วิ่งอัตโนมัติ" value={pf.autoSprint} onChange={(autoSprint) => set({ autoSprint })} />)}
          <h3>ตัวช่วย</h3>
          {touch && Row('ช่วยเล็ง', 'กล้องหมุนช้าลงเมื่อเป้าใกล้ศัตรู และขยับตามเขาเบา ๆ ไม่ล็อกเป้าให้', <Switch name="ช่วยเล็ง" value={pf.assist} onChange={(assist) => set({ assist })} />)}
          {touch && Row('ยิงอัตโนมัติ', 'ปืนลั่นเองเมื่อเป้าทาบตัวศัตรูในระยะหวังผล ไรเฟิลซุ่มยิงต้องเล็งก่อน บนเกาะควรปิดไว้ถ้าอยากซุ่มเงียบ', <Stepper name="ยิงอัตโนมัติ" list={[['field', 'เฉพาะสนามบังเกอร์'], ['on', 'ทุกสนาม'], ['off', 'ปิด']]} value={pf.autoFire} onChange={(autoFire) => set({ autoFire })} />)}
          {Row('เก็บของอัตโนมัติ', 'เดินผ่านแล้วหยิบกระสุนของปืนที่ถือ ยา และเกราะที่ดีกว่าเดิม', <Switch name="เก็บของอัตโนมัติ" value={pf.autoPick} onChange={(autoPick) => set({ autoPick })} />)}
        </>}
        {tab === 'keys' && (['move', 'fight', 'other'] as const).map((g) => (
          <div key={g}>
            <h3>{{ move: 'เคลื่อนที่', fight: 'ต่อสู้และรักษา', other: 'อื่นๆ' }[g]}</h3>
            {(Object.keys(BR_KEYS) as BrKey[]).filter((k) => BR_KEYS[k][2] === g).map((k) => Row(BR_KEYS[k][1], <>คลิกแล้วกดปุ่มใหม่ ถ้าปุ่มนั้นมีคนใช้อยู่ ระบบจะสลับกันให้ กด Esc เพื่อยกเลิก<br /><br />ปุ่มเดิม: {keyName(BR_KEYS[k][0])}</>, <button type="button" data-nav className={`kb ${wait === k ? 'wait' : ''}`} onClick={() => (ui.step(), setWait(k))}>{wait === k ? 'กดปุ่มใหม่' : keyName(keyOf(k))}</button>))}
          </div>
        ))}
        {tab === 'sound' && <>
          <h3>ระดับเสียง</h3>
          {([['master', 'เสียงรวม', 'ความดังของทุกอย่าง'], ['sfx', 'ปืนและระเบิด', 'เสียงยิง กระสุนกระทบ ระเบิด และฝีเท้า'], ['ambience', 'บรรยากาศ', 'ลม ทะเล นก ฝน และเครื่องยนต์'], ['ui', 'เมนูและปุ่ม', 'เสียงกดปุ่มและเสียงแจ้งเตือน']] as const).map(([k, n, d]) => Row(n, d, <Slider name={n} value={s.audioMix[k]} min={0} max={100} step={1} onChange={(v) => mix(k, v)} />))}
          {Row('ช่วงความดัง', 'โรงหนัง: เสียงเบาเบาจริง ระเบิดดังจริง เหมาะกับหูฟังหรือลำโพงดีๆ สมดุล: ได้ยินเสียงเบาชัดขึ้นเมื่ออยู่ในที่มีเสียงรบกวน ลำโพงมือถือ: เสียงใกล้เคียงกันที่สุด และทำเสียงทุ้มให้ลำโพงเล็กเล่นได้', <Stepper name="ช่วงความดัง" list={[['cinema', 'โรงหนัง'], ['even', 'สมดุล'], ['small', 'ลำโพงมือถือ']]} value={soundRange(s.audioMix)} onChange={(range) => onS({ ...s, audioMix: { ...s.audioMix, range } })} />)}
          {Row('ดนตรีในเมนู', 'ดนตรีประกอบในหน้าหลักและห้องเพื่อน ไม่เล่นระหว่างแมตช์', <Slider name="ดนตรีในเมนู" value={pf.music} min={0} max={100} step={1} onChange={(music) => set({ music })} />)}
          {Row('เสียงยิงโดน', 'เสียงสั้นๆ เมื่อกระสุนโดนตัวศัตรู', <Switch name="เสียงยิงโดน" value={pf.hitSound} onChange={(hitSound) => set({ hitSound })} />)}
          <h3>ไมค์และเสียงคุยทีม</h3>
          {Row('เสียงเพื่อนในทีม', 'ระดับเสียงของเพื่อนร่วมทีมที่พูดผ่านไมค์ในแมตช์ออนไลน์', <Slider name="เสียงเพื่อนในทีม" value={s.audioMix.voice} min={0} max={100} step={1} show={(v) => `${v}%`} onChange={(v) => mix('voice', v)} />)}
          {Row('ระดับเสียงไมค์', 'ความดังของไมโครโฟนคุณที่ส่งไปหาเพื่อนในทีม (ปรับเพิ่มได้ถึง 200% ถ้าไมค์เบา)', <Slider name="ระดับเสียงไมค์" value={s.audioMix.mic ?? 100} min={0} max={200} step={5} show={(v) => `${v}%`} onChange={(v) => mix('mic', v)} />)}
          {Row('เครดิตเสียง', 'ชื่อผู้อัดเสียงจริงที่ใช้ในเกม', <a className="lk" href="/assets/br/snd-credits.txt" target="_blank" rel="noreferrer">เปิดดู</a>)}
        </>}
        {tab === 'hud' && <>
          <h3>เป้าเล็ง</h3>
          {Row('รูปแบบเป้า', 'เป้าที่ใช้ตอนไม่ได้เล็งผ่านกล้อง เส้นจะกางออกเมื่อวิ่งหรือยิงรัว', <Stepper name="รูปแบบเป้า" list={[['classic', 'กากบาท'], ['tshape', 'ตัว T'], ['circle', 'วงกลม'], ['dot', 'จุดเดียว']]} value={s.crosshairStyle} onChange={(crosshairStyle) => onS({ ...s, crosshairStyle })} />)}
          {Row('สีเป้า', 'เลือกสีที่ตัดกับหญ้าและทรายมากที่สุดสำหรับตาคุณ', <div className="cl">{CROSSHAIR_COLORS.map((c) => <button key={c.id} type="button" aria-label={c.label} aria-pressed={s.crosshairColor === c.value} style={{ background: c.value }} onClick={() => (ui.step(), onS({ ...s, crosshairColor: c.value }))} />)}</div>)}
          {Row('ขนาดเป้า', 'ความยาวของเส้นเป้า', <Slider name="ขนาดเป้า" value={s.crosshairSize} min={0.7} max={1.8} step={0.1} show={(v) => `${v.toFixed(1)}x`} onChange={(crosshairSize) => onS({ ...s, crosshairSize })} />)}
          <h3>ข้อมูลบนจอ</h3>
          {Row('โหมดซ่อน HUD (สมจริง)', 'ไม่มีเป้าเล็งตอนยิงจากสะโพก ไม่มีเครื่องหมายและเสียงบอกว่ายิงโดน ไม่มีแผนที่ย่อ เหลือแค่เข็มทิศ ต้องดูและฟังเอง', <Switch name="โหมดซ่อน HUD (สมจริง)" value={pf.bare} onChange={(bare) => set({ bare })} />)}
          {Row('ภาษา', 'ภาษาของเมนู ข้อความในเกม และชื่อสิ่งของ', <Stepper name="ภาษา" list={[['th', 'ไทย'], ['en', 'English']]} value={lg} onChange={setLang} />)}
          {Row('ขนาดตัวหนังสือ', 'ขยายหรือย่อข้อมูลรอบจอทั้งหมด', <Slider name="ขนาดตัวหนังสือ" value={pf.hudScale} min={0.8} max={1.25} step={0.05} show={pct} onChange={(hudScale) => set({ hudScale })} />)}
          {Row('ความเข้มของข้อมูล', 'ลดลงเพื่อให้เห็นสนามรบมากขึ้น', <Slider name="ความเข้มของข้อมูล" value={pf.hudAlpha} min={0.35} max={1} step={0.05} show={pct} onChange={(hudAlpha) => set({ hudAlpha })} />)}
          {Row('ขนาดแผนที่ย่อ', 'แผนที่มุมจอ กดแผนที่ใหญ่ได้ตลอดเวลา', <Slider name="ขนาดแผนที่ย่อ" value={pf.miniSize} min={0.75} max={1.4} step={0.05} show={pct} onChange={(miniSize) => set({ miniSize })} />)}
          {Row('เข็มทิศ', 'แถบทิศด้านบนของจอ ใช้บอกตำแหน่งศัตรูกับทีม', <Switch name="เข็มทิศ" value={pf.compass} onChange={(compass) => set({ compass })} />)}
          {Row('รายงานการกำจัด', 'รายชื่อคนที่ล้มและตายที่มุมขวาบน', <Switch name="รายงานการกำจัด" value={pf.feed} onChange={(feed) => set({ feed })} />)}
          {Row('ตัวเลขความเสียหาย', 'แสดงดาเมจที่ทำได้ข้างเป้าทุกครั้งที่ยิงโดน', <Switch name="ตัวเลขความเสียหาย" value={pf.numbers} onChange={(numbers) => set({ numbers })} />)}
          {Row('FPS และปิง', 'ตัวเลขเล็กมุมซ้ายบน', <Switch name="FPS และปิง" value={pf.stats} onChange={(stats) => set({ stats })} />)}
          {Row('สอนเล่นทีละขั้น', 'บอกทีละเรื่องว่าต้องทำอะไรในแมตช์แรก เปิดใหม่ได้ถ้าอยากเริ่มเรียนอีกครั้ง', <Switch name="สอนเล่นทีละขั้น" value={pf.coach !== COACH_ALL} onChange={(on) => set({ coach: on ? 0 : COACH_ALL })} />)}
          {!touch && Row('คำแนะนำปุ่ม', 'รายการปุ่มลัดระหว่างเล่น ปิดได้เมื่อจำปุ่มได้แล้ว', <Switch name="คำแนะนำปุ่ม" value={s.showKeyHints} onChange={(showKeyHints) => onS({ ...s, showKeyHints })} />)}
          {touch && Row('ขนาดปุ่มบนจอ', 'ขนาดปุ่มยิง เล็ง และกระโดด', <Slider name="ขนาดปุ่มบนจอ" value={s.touchButtonScale} min={0.85} max={1.35} step={0.05} show={pct} onChange={(touchButtonScale) => onS({ ...s, touchButtonScale })} />)}
        </>}
      </div>
      <aside>
        <h3>{tip?.t ?? TABS.find(([k]) => k === tab)![1]}</h3>
        <div>{tip?.d ?? { video: 'ชี้ที่รายการเพื่อดูว่ามันเปลี่ยนอะไร ค่าทั้งหมดบันทึกในเครื่องนี้ทันที', aim: 'ลองปรับทีละนิดแล้วเข้าไปยิงจริง ค่าที่ดีคือค่าที่หันกลับหลังได้ในการลากเมาส์ครั้งเดียว', keys: 'ทุกปุ่มเปลี่ยนได้ ยกเว้น Ctrl เพราะ Ctrl+W จะปิดแท็บกลางแมตช์', sound: 'ใส่หูฟังแล้วจะบอกทิศของเสียงฝีเท้าและปืนได้แม่นกว่าลำโพงมาก', hud: 'จัดข้อมูลบนจอให้พอดีกับที่คุณใช้จริง' }[tab]}</div>
        {tab === 'video' && <dl><dt>เครื่องนี้เหมาะกับ</dt><dd>{gpu ? TIER_NAME[gpu] : 'ไม่ทราบ'}</dd><dt>จอ</dt><dd className="num">{window.innerWidth} × {window.innerHeight}</dd></dl>}
        {tab === 'hud' && <div className="xh"><Cross spread={26} ads={false} color={s.crosshairColor} style={s.crosshairStyle} size={s.crosshairSize} /></div>}
      </aside>
    </div>
  );
}
