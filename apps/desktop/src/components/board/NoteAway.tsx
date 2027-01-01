// A NOTE OPENED AWAY FROM ITS BOARD (Nick, Dec 31: Cards and Notes are one thing): in Notes, in a tag's list, on a Board beside a Page. It is the same window as on the Board (./NoteWindow.tsx), with what makes sense there: no size where there is no Board
// to stand on, and no "what it is" in Notes, whose notes have no blanks to fill in.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Box } from '../../types';
import { INK_DEFAULT_PEN } from '../../store/ink';
import type { InkPen } from '../InkStratum';
import { useDeskLexicon } from '../../store/deskLexicon';
import { flushNow, getJournalEntry, getSystemKind, saveBoardBoxes, stashDeletedBoxes } from '../../store/persistence';
import { registerFlush } from '../../store/flushRegistry';
import { liveBoxes } from '../../store/boxTombstones';
import { boardName } from '../../store/entryText';
import { planWriteThis } from '../../store/writePlace';
import { noteIsNow, ownKinds, withNoteIs } from '../../store/noteIs';
import { requestDelete } from '../../store/deleteGate';
import { withCardText } from '../../store/textMarks';
import { putInNotes } from '../../store/noteMoves';
import { noteIsPage, noteStays, pageFromNote, withPageInPlace } from '../../store/notePage';
import { faceKind } from '../../reorg/CardFields';
import { CardBox, type NoteBits } from './NoteWindow';

/** The pen a note is drawn on with, in this window only. */
export function useNotePen(): Pick<NoteBits, 'pen' | 'onPick' | 'eraserArmed' | 'onToggleEraser'> {
  const [pen, setPen] = useState<InkPen>(INK_DEFAULT_PEN), [eraserArmed, setEraser] = useState(false);
  return { pen, onPick: (n) => setPen((p) => ({ ...p, ...n })), eraserArmed, onToggleEraser: () => setEraser((a) => !a) };
}

export function NoteAway({ at, onClose, onPlace, scoped }: { at: { boardId: string; boxId: string }; onClose: () => void; /** put it on a Board: the place that opened it asks which */ onPlace?: () => void; scoped?: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const pen = useNotePen();
  const boxesNow = useCallback((): Box[] => liveBoxes(getJournalEntry(at.boardId)?.boxes), [at.boardId]);
  const [boxes, setBoxes] = useState<Box[]>(boxesNow);
  const box = boxes.find((b) => b.id === at.boxId);
  const write = useCallback((change: (all: Box[]) => Box[]) => { const next = change(boxesNow()); saveBoardBoxes(at.boardId, next); setBoxes(next); }, [at.boardId, boxesNow]);
  const patch = (p: Partial<Box>): void => write((all) => all.map((b) => { if (b.id !== at.boxId) return b; const next = { ...b, ...p, updatedAt: new Date().toISOString() }; for (const k of Object.keys(p) as (keyof Box)[]) if (p[k] === undefined) delete next[k]; return next; }));
  // her words: saved a moment after she stops, and at once when the window shuts, the tab is hidden or she signs out
  const pending = useRef<{ text: string; head?: 'on' | 'off' | 'hid' } | null>(null), timer = useRef(0);
  const save = useCallback(() => {
    window.clearTimeout(timer.current); const p = pending.current; pending.current = null;
    if (p) write((all) => all.map((b) => (b.id === at.boxId ? { ...withCardText(b, p.text), ...(p.head ? { head: p.head } : {}) } : b)));
  }, [write, at.boxId]);
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') { save(); flushNow(); } };
    document.addEventListener('visibilitychange', hide); const off = registerFlush(save);
    return () => { off(); document.removeEventListener('visibilitychange', hide); save(); flushNow(); };
  }, [save]);
  if (!box) return null;
  const shut = (): void => { save(); flushNow(); onClose(); };
  const board = getJournalEntry(at.boardId), inNotes = !!board && getSystemKind(board) === 'notes', hers = !!board && !getSystemKind(board);
  const gone = (): void => { stashDeletedBoxes(at.boardId, [at.boxId]); flushNow(); };
  return (
    <CardBox
      key={box.id}
      scoped={scoped}
      picture={box.file}
      initialText={box.text ?? ''}
      talk={box.talk}
      tagCard={hers ? { boardId: at.boardId, boxId: box.id } : undefined}
      prompt={box.prompt}
      whole={!box.deckStep}
      fontFace={box.fontFace}
      fontSize={box.fontSize}
      onCommit={() => undefined}
      onType={(p) => patch(p)}
      onClose={shut}
      note={{
        ...pen, box, boardId: at.boardId, named: !!box.deckStep || (!!box.cardKind && !!faceKind(boxes, box)),
        where: inNotes ? t('drawerPlaceNotes') : boardName(board?.text ?? '', '') || t('noteThisBoard'), loose: inNotes,
        isNow: inNotes ? undefined : noteIsNow(boxes, box, t), kinds: ownKinds(boxes, t), sizeNow: undefined,
        onWords: (text, head) => { pending.current = { text, head: head ?? pending.current?.head }; window.clearTimeout(timer.current); timer.current = window.setTimeout(save, 700); },
        acts: {
          is: (what) => write((all) => withNoteIs(all, box.id, what, t, new Date().toISOString())),
          size: () => undefined,
          color: (c) => patch({ color: c ?? undefined }),
          set: (p) => patch(p),
          strokes: (next) => patch({ strokes: next.length ? next : undefined }),
          expand: () => {
            save(); flushNow(); const now = boxesNow().find((b) => b.id === box.id) ?? box, stays = noteStays(now), where = { boardId: at.boardId, boardTitle: inNotes ? t('drawerPlaceNotes') : boardName(board?.text ?? '', ''), setId: board?.projectId ?? null, origin: 'loose' as const }, plan = planWriteThis(where, now);
            const page = pageFromNote(where, now, !!now.deckStep || (!!now.cardKind && !!faceKind(boxes, now)), stays);
            if (!page) { navigate(plan.href, { state: plan.state }); return; }
            if (!stays) { if (!inNotes) write((all) => withPageInPlace(all, now.id, page)); noteIsPage(at.boardId, now); }
            flushNow(); navigate(`/page/${page}`, { state: plan.state });
          },
          ...(onPlace ? { place: () => { shut(); onPlace(); } } : {}),
          ...(hers ? { off: () => { save(); const now = boxesNow().find((b) => b.id === box.id); if (now && putInNotes(now)) gone(); onClose(); } } : {}),
          remove: () => { shut(); requestDelete(gone); },
        },
      }}
    />
  );
}
