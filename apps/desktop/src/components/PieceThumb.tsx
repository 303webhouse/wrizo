// A PAGE OR A BOARD, SMALL, BESIDE ITS NAME (Fable, Jan 1, 2027; Nick, Dec 31: "very sparse, text-heavy"): where she picks one from a list (GraftPicker.tsx), a Board is known by how its notes stand and a Page by what kind of page it is. Read only, from the one record;
// drawn by the same hand as a Project's room (ProjectPieces.tsx), and a part that waits until a list asks for it.
import { memo } from 'react';
import { getJournalEntry, isPairedPlanBoard } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { partsOfDoc } from '../reorg/partsSeam';
import { OneSheet } from './PagePicture';
import { BoardPicture, boardPiece, pagePiece } from './ProjectPieces';

const named = (settings: unknown): string => ((settings as { name?: unknown } | undefined)?.name as string | undefined)?.trim() ?? '';
export const PieceThumb = memo(function PieceThumb({ id }: { id: string }) {
  const e = getJournalEntry(id);
  if (!e) return null;
  if (e.pageType === 'board') { const piece = boardPiece('', liveBoxes(e.boxes), undefined, false, isPairedPlanBoard(id)); return <span className="wz-pp-stand" data-ghost={piece.ghost ? '' : undefined}><BoardPicture of={piece} /></span>; }
  const own = partsOfDoc(e).parts.map((p) => getJournalEntry(p.id)).filter((x): x is NonNullable<typeof x> => !!x);
  return <OneSheet of={pagePiece('', own.map((p) => named(p.pageSettings)).filter(Boolean), own.some((p) => p.pageType === 'script')).of} />;
});
