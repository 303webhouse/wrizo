// INTO HER SOURCES FROM OUTSIDE (Fable, Dec 24, 1:06 am), on the Sources tab: a link dropped or pasted there becomes a Source Card (its address, its title where the drag carries one; nothing is fetched); a picture
// becomes a Photo Card on her sources Board; words from outside are refused as on a Page, with the Voice Wall's own line; any other file gets one line. The Board is the one the list's "+" adds to, made where
// she has none. Nothing new is saved: a Card, its boxes and its picture are what they always were.
import type { ClipboardEvent, DragEvent } from 'react';
import { inAField, PICTURE_W, photoFrom } from '../../components/board/useBoardPictures';
import { liveBoxes } from '../../store/boxTombstones';
import { guideOf } from '../../store/citePrinter';
import type { DeskTermId } from '../../store/deskLexicon';
import { outsideDrag, ownDragNow, readOutside, watchOwnDrags } from '../../store/outsideDrop';
import { getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { addReferenceBoard, addSourceCard, type NewSourceCard } from '../../store/referenceActs';
import { referenceOf } from '../../store/sourceKind';
import { notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { sourcesName } from '../docKinds';
import { sourcesBoardFor } from './CiteSources';

const MAX_AT_ONCE = 10;
interface Placed { boardId: string; boxId: string }

/** `say` shows one quiet line in the tab; the Voice Wall's own channel is kept for words refused (Flux draws every line there as the wall's). */
export function sourceDrop(pageId: string, sectionIds: readonly string[], linked: readonly string[], t: (term: DeskTermId) => string, say: (line: string) => void) {
  watchOwnDrags();

  // one drop's Cards go to one Board, also where this drop is the one that made it
  const onto = () => {
    const name = sourcesName(guideOf(pageId) ?? 'mla') ?? t('citeImport');
    let home = sourcesBoardFor(pageId, sectionIds, linked, name);
    return (card: NewSourceCard): Placed | null => {
      if (home) { const boxId = addSourceCard(home, card, t); return boxId ? { boardId: home, boxId } : null; }
      home = addReferenceBoard(pageId, [card], name, t);
      const box = home ? liveBoxes(getJournalEntry(home)?.boxes).find((b) => b.kind === 'text') : null;
      return home && box ? { boardId: home, boxId: box.id } : null;
    };
  };

  const addPictures = async (files: readonly File[], put: ReturnType<typeof onto>) => {
    if (files.length > MAX_AT_ONCE) { say(t('boardPictureTooMany')); return; }
    let refused: string | null = null, board: string | null = null;
    for (const file of files) {
      let at: Placed | null = null;
      const line = await photoFrom(file,
        (ref, h) => { at = put({ text: '', ref: null, file: ref, w: PICTURE_W, h }); if (at) board = at.boardId; },
        () => { const made = at as Placed | null; const b = made && getJournalEntry(made.boardId); if (b && made) saveBoardBoxes(b.id, liveBoxes(b.boxes).filter((x) => x.id !== made.boxId)); at = null; board = null; });
      if (line) refused = refused ?? t(line);
    }
    // a picture does not show in the list itself, so she is told where it went
    if (refused) say(refused);
    else if (board) say(t('storyBibleAdded').replace('{board}', (getJournalEntry(board)?.text ?? '').split('\n')[0]));
  };

  const take = (data: DataTransfer, how: 'drop' | 'paste'): boolean => {
    const from = readOutside(data, how);
    if (!from) return false;
    if (from.link) {
      const { url, title } = from.link;
      onto()({ text: title || url, ref: referenceOf({ 'src-type': 'web', 'src-title': title, 'src-link': url }) });
    } else if (from.words) {
      if (!shadowAllows(data.getData('text/plain'))) notePasteBlocked();
    } else {
      if (from.other) say(t('boardPictureOnly'));
      if (from.pictures.length) void addPictures(from.pictures, onto());
    }
    return true;
  };

  const takes = (e: DragEvent): boolean => !e.defaultPrevented && !ownDragNow() && outsideDrag(e.dataTransfer.types) && (e.dataTransfer.types.includes('Files') || !inAField(e.target));
  return {
    tabIndex: -1,   // so that a press on the tab's own ground gives it the paste
    'data-source-drop': '',
    onDragOver: (e: DragEvent) => { if (!takes(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; },
    onDrop: (e: DragEvent) => { if (takes(e) && take(e.dataTransfer, 'drop')) e.preventDefault(); },
    onPaste: (e: ClipboardEvent) => { if (!e.defaultPrevented && !inAField(e.target) && take(e.clipboardData, 'paste')) e.preventDefault(); },
  };
}
