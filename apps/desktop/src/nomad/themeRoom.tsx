import { useEffect, useState } from 'react';
import { readRoom, setRoom, type Choice } from './room';

// NOMAD'S ROOM ROW in the Themes panel, where Page sits in the other themes: Room: Light · Dark · Automatic (the one set of words, Machina's). Nomad draws no Page row: her page is the ground,
// so the Room is the only light-or-dark she picks (the same <html data-room> as every theme's row; saved on her account by store/roomPref.ts).
export function NomadThemeRoomRow() {
  const root = document.documentElement;
  const [, tick] = useState(0);
  useEffect(() => {
    const mo = new MutationObserver(() => tick((x) => x + 1));
    mo.observe(root, { attributes: true, attributeFilter: ['data-room', 'data-nomad-room'] });
    return () => mo.disconnect();
  }, [root]);
  const value = readRoom().choice;
  return (
    <div className="mode-crow nomad-theme-room">
      <span>Room</span>
      <div className="mode-seg">
        {([['light', 'Light'], ['dark', 'Dark'], ['clock', 'Automatic']] as [Choice, string][]).map(([v, txt]) => (
          <button key={v} type="button" className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => setRoom(v)}>{txt}</button>
        ))}
      </div>
    </div>
  );
}
