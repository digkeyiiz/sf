import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { loadControlSettings, saveControlSettings, type ControlSettings } from '../shared/controls';
import { setAssetBase } from './client/assets';
import { BrMatch } from './ui/BrMatch';
import { BrStart } from './ui/BrStart';
import type { Solo } from './ui/BrStart';
import { NEW_AVATAR, cleanAvatar, ownedAvatar, type Avatar } from './shared/avatar';

/** Serverless build: bot matches only. Used for previews and as an offline fallback. */
const w = window as unknown as { __brBase?: string };
if (w.__brBase) setAssetBase(w.__brBase);

function Standalone() {
  const [settings, setSettings] = useState<ControlSettings>(loadControlSettings);
  const [match, setMatch] = useState<(Solo & { id: number }) | null>(null);
  const [avatar, setAvatar] = useState<Avatar>(() => {
    try {
      return ownedAvatar(cleanAvatar(JSON.parse(localStorage.getItem('sf_br_avatar') || 'null') ?? NEW_AVATAR), []);
    } catch {
      return NEW_AVATAR;
    }
  });
  const wear = (a: Avatar) => {
    setAvatar(a);
    try {
      localStorage.setItem('sf_br_avatar', JSON.stringify(a));
    } catch {
      /* storage unavailable */
    }
  };
  const save = (s: ControlSettings) => {
    setSettings(s);
    saveControlSettings(s);
  };
  if (match) return <BrMatch key={match.id} kind="solo" name={match.name} level={match.level} look={match.look} squad={match.squad} weather={match.weather} game={match.game} view={match.view} settings={settings} onSettings={save} onExit={() => setMatch(null)} onAgain={() => setMatch({ ...match, id: match.id + 1 })} />;
  return <BrStart settings={settings} onSettings={save} me={{ avatar, bag: [], coins: 0, exp: 0, wear, buy: async () => 'รุ่นทดลองนี้ยังไม่เปิดร้านค้า เลือกชุดที่มีอยู่ได้เลย' }} onSolo={(s) => setMatch({ ...s, id: Date.now() })} />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Standalone /></StrictMode>);
