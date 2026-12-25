// SEARCH IN A ROOM WITH NO MENU OF ITS OWN (TRUST; Fable, Dec 25): the Notes home, the World, a person's room and a tag's view have no right-hand menu, so while the search is open it stands in one's
// place, and goes when she shuts it. Nothing is drawn there otherwise: the frame is handed nothing.
import { useRef, type ReactNode } from 'react';
import { useTheme } from '../../store/theme';
import type { JournalEntry } from '../../types';
import { reorgFor, themeHas } from '../themeGate';
import { SearchMenu } from './SearchMenu';
import { useSearch } from './searchStore';

export function useRoomSearch(entry: JournalEntry): ReactNode {
  const theme = useTheme();
  const search = useSearch();
  // a search she arrives with (a tag's view is opened from its own list) stays open in the store for her way back, and lies over nothing here: only a press made in this room draws it here (Fable, Dec 25)
  const came = useRef(search.open ? search.opened : -1);
  if (!search.open || search.opened === came.current || !(reorgFor(theme) && themeHas('back', theme))) return undefined;
  return (
    <div className="desk-frame-tutor-panel-anchor desk-frame-tutor-panel-anchor--board wz-tutor-zone">
      <div className="wz-tutor-panel wz-room-search" data-open="true"><SearchMenu entry={entry} open backWord={null} /></div>
    </div>
  );
}
