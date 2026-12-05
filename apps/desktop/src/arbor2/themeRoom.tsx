import { useEffect, useState } from 'react';
import { choiceOf, dataRoomOf, ROOM_HELP, type Choice } from './room';
import { ToneSeg, SUN_ICON, MOON_ICON, CLOCK_ICON } from '../components/settings/ToneSeg';

// ARBOR v2 MOCKUP r17 (Fable, Nov 2: "Room control: put it right beside Page in the Themes menu (both mockups; it can stay in Mood too). Nick
// couldn't find 'light mode'"). The same in-session choice as the Mood menu's Room row: it writes data-room on <html> (light = Day, dark =
// Night, absent = Automatic, the clock's), which mount.tsx's own observer turns into the room; it re-reads that attribute, so the two rows always agree.
// Arbor's words (the Wrizors' note, Nov 2, md5 a17aae25, gated by Fable): "Room: Light · Dark · By the clock", directly under Page; the row
// leaves the Mood menu. Nothing is stored. Since Dec 4 the three are a sun, a moon and a clock, and the clock is named "Automatic" as in Machina (Fable).
export function ArborThemeRoomRow() {
  const root = document.documentElement;
  const [, tick] = useState(0);
  useEffect(() => {
    const mo = new MutationObserver(() => tick((x) => x + 1));
    mo.observe(root, { attributes: true, attributeFilter: ['data-room'] });
    return () => mo.disconnect();
  }, [root]);
  // r18 (Fable, Nov 3): the room's "?" comes onto this row - the Seg's own markup (label, then the choices) with the "?" after the choices, and
  // its note under the row when open (the Mood menu's r10 "?", guidance green)
  const [help, setHelp] = useState(false);
  const value = choiceOf(root.getAttribute('data-room'));
  const pick = (v: Choice) => { const d = dataRoomOf(v); if (d) root.setAttribute('data-room', d); else root.removeAttribute('data-room'); };
  return (
    <>
      <div className="mode-crow arbor2-theme-room">
        <span>Room</span>
        <span className="arbor2-theme-room-right">
          <ToneSeg value={value} opts={[['day', 'Light', SUN_ICON], ['night', 'Dark', MOON_ICON], ['clock', 'Automatic', CLOCK_ICON]]} onPick={(v) => pick(v as Choice)} />
          <button type="button" className="arbor2-room-help" title={ROOM_HELP} aria-label={ROOM_HELP} aria-expanded={help} onClick={() => setHelp((h) => !h)}>?</button>
        </span>
      </div>
      {help && <div className="arbor2-room-help-line arbor2-theme-room-note" role="note">{ROOM_HELP}</div>}
    </>
  );
}
