// HER DRAWING DOESN'T GO INTO A FILE OF WORDS, AND THE WINDOW SAYS SO BEFORE SHE PRESSES (Fable, Dec 25, 9:44 pm). A sentence of ours used to stand in her file instead; a file of hers holds her
// words and nothing of ours (store/pageExport.ts). Said once, for whatever is ticked to go out.
import { useMemo } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';

export function ExportDrawingNote({ ids }: { ids: readonly string[] }) {
  const { t } = useDeskLexicon();
  const key = ids.join('|');
  const drawn = useMemo(() => key.split('|').some((id) => !!getJournalEntry(id)?.strokes?.some((s) => !s.eraser)), [key]);
  return drawn ? <p className="wz-export-note" data-export-drawn="">{t('exportDrawingStays')}</p> : null;
}
