// WHILE A TRAY OF SMALL PICTURES IS OPEN, THE BOARD DRAWS AGAIN WHEN THE ROOM TURNS (MAPS; Fable, Dec 24, 10:06 pm: in Nomad by day the tray's five star charts stayed white on the sand). The sheet's own land
// watches for this itself (MapLand.tsx); the trays are told what to draw by the Board, which reads the sheet's tone as it draws. So the Board is drawn again, and only while a tray is open.
import { useEffect, useState } from 'react';

const ROOM = ['data-theme', 'data-page', 'data-room', 'data-nomad-room', 'data-fugue-room', 'data-arbor2-room', 'data-machina2-room'];

export function useRoomTurns(on: boolean): number {
  const [turns, setTurns] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    const watch = new MutationObserver(() => setTurns((n) => n + 1));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ROOM });
    return () => watch.disconnect();
  }, [on]);
  return turns;
}
