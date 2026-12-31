// The person her chosen words name, if one Card carries that name (TRUST; piece G: "for a name Open and Every Line That Names Them"). Read from the store as the menu opens; nothing is saved.
import { getJournalEntries } from '../../store/persistence';
import { firstLine } from '../../store/entryText';
import { liveBoxes } from '../../store/boxTombstones';
import type { Box } from '../../types';
import { isPersonKind } from '../../store/keptNew';
import { deskTerm } from '../../store/deskLexicon';

export function personNamed(words: string): { boardId: string; boxId: string; name: string } | null {
  const asked = words.trim().toLowerCase();
  if (!asked) return null;
  for (const e of getJournalEntries()) {
    if (e.pageType !== 'board' || e.deletedAt || e.purgedAt) continue;
    const boxes = liveBoxes(e.boxes) as Box[];
    for (const box of boxes) {
      if (box.kind !== 'text' || !isPersonKind(boxes, box.cardKind, deskTerm)) continue;
      const name = firstLine(box.text ?? '').trim();
      if (name.toLowerCase() === asked) return { boardId: e.id, boxId: box.id, name };
    }
  }
  return null;
}
