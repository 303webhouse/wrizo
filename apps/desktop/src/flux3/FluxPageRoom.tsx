// THE ROOM BEHIND A FLUX PAGE (Nick, Dec 3; Fable, Dec 3, 5:15 pm): the grid ground stands behind every Flux page - a prose Page before its first row and a
// screenplay too, not only behind a Page's progress instrument. Each editor mounts it once beside its frame, so a Page's first key never remounts it.
// FluxRoomGround gates itself (Flux, Minimal, her Customize switch); Jacked In is the whole window, so no ground is drawn behind it.
import { FluxRoomGround } from './FluxRoomGround';
import { useJacked } from './jackIn';
import { FLUX3 } from './flag';

export function FluxPageRoom() {
  const jacked = useJacked();
  return FLUX3 && !jacked ? <FluxRoomGround /> : null;
}
