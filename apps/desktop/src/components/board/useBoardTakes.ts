import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { getJournalEntry, storedCardsMark, subscribe } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { type Box } from '../../types';

// WHAT STORAGE GAINS FOR THE OPEN BOARD, THE OPEN BOARD TAKES, WHOEVER WROTE IT (Fable, Dec 5, 3:12 am: one mend for the kind). The editor holds its own cards and saves them whole, so a card written
// beside it (Place Pages, a copied Card, Unfiled's File, the account's pull) was not drawn and the next save wrote the old cards back over it.
// "Gained" is a card storage did not have at the last look: one she has just removed is still stored until the save, so it is never gained and never comes back.
// A CARD STORAGE HAS SINCE TAKEN AWAY GOES TOO (STUDIO's Undo, Dec 14): a Card this look held, which storage now holds deleted (or deleted for good), and which she has not changed here since, leaves the open Board; before this, a Card removed beside the Board stayed drawn until the next open.
// A HELD CARD IS TAKEN TOO (mend 1; Fable, 4:21 am) where storage changed it since the last look and she did not; where both changed it, hers stands. A system Board is left to its own reconcile (useBoardSave).
const stable = (b: Box): string => JSON.stringify(b, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, (v as Record<string, unknown>)[k]])) : v));
const looked = (boxes: Box[]) => new Map(boxes.map(b => [b.id, stable(b)]));

export function useBoardTakes({ id, off, setBoxes, boxesRef, lastSavedRef }: {
  id: string;
  off: boolean;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  boxesRef: MutableRefObject<Box[]>;
  lastSavedRef: MutableRefObject<Box[]>;
}) {
  useEffect(() => {
    if (off) return;
    let seen = looked(boxesRef.current);
    let at: unknown = looked;   // no stored list is this, so the first look reads
    const take = () => {
      // this Board's cards were not written since the last look (a Page saved beside it, say): no card is read (Fable, 4:57 am)
      const mark = storedCardsMark(id);
      if (mark === at) return;
      at = mark;
      const stored = liveBoxes(getJournalEntry(id)?.boxes);
      const before = seen;
      seen = looked(stored);
      const gained = stored.filter(b => !before.has(b.id));
      const goneIds = new Set((getJournalEntry(id)?.boxes ?? []).filter(b => (b.deletedAt || b.purgedAt) && before.has(b.id)).map(b => b.id));
      const changed = new Map(stored.filter(b => before.has(b.id) && before.get(b.id) !== seen.get(b.id)).map(b => [b.id, b]));
      if (!gained.length && !changed.size && !goneIds.size) return;
      // the same list out for the same list in: React may run an updater twice
      let from: Box[] | null = null;
      let to: Box[] = [];
      setBoxes(prev => {
        if (prev === from) return to;
        let touched = false;
        const held = prev.filter(h => {
          if (!goneIds.has(h.id) || stable(h) !== before.get(h.id)) return true;   // not taken away, or changed here too: hers stands
          touched = true;
          return false;
        }).map(h => {
          const theirs = changed.get(h.id);
          if (!theirs || stable(h) !== before.get(h.id)) return h;   // not changed there, or changed here too
          touched = true;
          return theirs;
        });
        const fresh = gained.filter(b => !prev.some(p => p.id === b.id || (b.kind === 'board-meta' && p.kind === 'board-meta')));
        from = prev;
        to = touched || fresh.length ? [...held, ...fresh] : prev;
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
