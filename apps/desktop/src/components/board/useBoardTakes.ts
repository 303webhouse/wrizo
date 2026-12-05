import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { type Box } from '../../types';

// WHAT STORAGE GAINS FOR THE OPEN BOARD, THE OPEN BOARD TAKES, WHOEVER WROTE IT (Fable, Dec 5, 3:12 am: one mend for the kind). The editor holds its own cards and saves them whole, so a card written
// beside it (Place Pages, a copied Card, Unfiled's File, the account's pull) was not drawn and the next save wrote the old cards back over it.
// "Gained" is a card storage did not have at the last look: one she has just removed is still stored until the save, so it is never gained and never comes back.
// A card the editor already holds is left as the editor has it. A system Board is left to its own reconcile (useBoardSave).
export function useBoardTakes({ id, off, setBoxes, boxesRef, lastSavedRef }: {
  id: string;
  off: boolean;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  boxesRef: MutableRefObject<Box[]>;
  lastSavedRef: MutableRefObject<Box[]>;
}) {
  useEffect(() => {
    if (off) return;
    const read = () => liveBoxes(getJournalEntry(id)?.boxes);
    let seen = new Set(boxesRef.current.map(b => b.id));
    const take = () => {
      const stored = read();
      const gained = stored.filter(b => !seen.has(b.id));
      seen = new Set(stored.map(b => b.id));
      if (!gained.length) return;
      // the same list out for the same list in: React may run an updater twice
      let from: Box[] | null = null;
      let to: Box[] = [];
      setBoxes(prev => {
        if (prev === from) return to;
        const fresh = gained.filter(b => !prev.some(p => p.id === b.id || (b.kind === 'board-meta' && p.kind === 'board-meta')));
        from = prev;
        to = fresh.length ? [...prev, ...fresh] : prev;
        // nothing of hers was waiting to be saved, so taking what is already stored owes no save
        if (lastSavedRef.current === prev) lastSavedRef.current = to;
        return to;
      });
    };
    take();
    return subscribe(take);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, off]);
}
