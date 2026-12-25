// THE SCRIPT CHANGED, ON THE SHEET (VISUAL-B; store/sheetSeen.ts): one small dot, no count and no list, on a Sheet whose Section has been written in since she last opened it here. A press opens the Sheet with that
// Section beside it, and opening the Sheet clears it. It is never on the rail.
import type { MouseEvent, PointerEvent } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { changedSince, sectionOfSheet } from '../../store/sheetSeen';
import type { Box } from '../../types';

const stop = (e: PointerEvent | MouseEvent) => e.stopPropagation();

export function SheetDot({ boardId, boxes, sheet, onPress }: { boardId: string; boxes: Box[]; sheet: Box; onPress: (section: string) => void }) {
  const { t } = useDeskLexicon();
  const section = sectionOfSheet(boxes, sheet);
  if (!section || !changedSince(boardId, sheet.id, section)) return null;
  const words = t('sheetChanged');
  return (
    <button type="button" className="wz-sheet-changed" data-sheet-changed="" title={words} aria-label={words}
      onPointerDown={stop} onMouseDown={stop} onDoubleClick={stop} onClick={(e) => { e.stopPropagation(); onPress(section.id); }}><i aria-hidden="true" /></button>
  );
}
