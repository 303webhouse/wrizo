// A PICTURE OF THEM, FROM HER OWN HAND (Nick, Jan 1, 2027, 5:40 pm: "Users need to be able to upload images for their character profiles in addition to our character creation system. They should also be able to just draw a character using the Ink tools if they choose"). Until now a
// person's picture could only be one that lay on the People Board already. Upload asks for a picture file; Draw opens a page with the Ink tools, and opens the same drawing again when she presses it again. What is kept is store/ownPicture.ts's: one thing in the picture's own slot, in the place of
// what stood there, and Undo puts that back. The same two doors stand on a person's, a House's and a Place's own screen and in their Note's window.
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { Box, CardValue, Stroke } from '../../types';
import { addPicture, pictureFilesOf } from '../../store/figureAdd';
import { registerFlush } from '../../store/flushRegistry';
import { rowsOfCard, withCardValue, withField, withFieldShown } from '../../store/cardKinds';
import type { DeskTermId } from '../../store/lexicon/terms';
import { drawnValue, fileValue, ownDrawing, sheetOfDrawing, type DrawnSheet } from '../../store/ownPicture';
import { isPictureField } from '../../store/peoplePickers';
import { useDeskLexicon } from '../../store/deskLexicon';

const DrawWindow = lazy(() => import('./DrawWindow'));
const SAVE_MS = 900;
/** the picture's own slot of each, as the presets name it: a kind that has none yet is given it with the first picture */
const SLOT: Record<'person' | 'house' | 'place', [string, DeskTermId]> = { person: ['portrait', 'peopleFieldPortrait'], house: ['crest', 'peopleFieldCrest'], place: ['picture', 'cardFieldPicture'] };

export const UploadMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 15.500V19h16v-3.500M12 15V4.500M7.500 9 12 4.500 16.500 9" /></svg>;
export const DrawMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.500 5.200 18.800 8.500 8.300 19 4.200 19.800 5 15.700zM13.300 7.400l3.300 3.300" /></svg>;
export const UndoMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8.500 5 4.500 9l4 4M4.500 9h9.500a5 5 0 0 1 0 10H9" /></svg>;

export interface PictureHands {
  upload: () => void; draw: () => void;
  /** a picture dropped on them: taken, or not a picture (then whoever asked lets the drop go its own way) */ drop: (data: DataTransfer | null) => boolean;
  /** the picture that stands there is a drawing of hers, which Draw opens again */ drawing: boolean;
  clear: () => void; /** back to what stood there before the last of these; absent: nothing to take back */ undo?: () => void;
  /** why a picture did not come */ says: string | null;
  /** the file question and the drawing page: laid wherever the doors are */ host: ReactNode;
}

/** `apply` is the Board's own write; `name`: theirs, for the head of the drawing page */
export function usePictureHands({ boardId, boxes, card, kind, apply, name }: { boardId: string; boxes: Box[]; card: Box | undefined; kind: 'person' | 'house' | 'place'; apply: (change: (prev: Box[]) => Box[]) => void; name: string }): PictureHands {
  const { t } = useDeskLexicon(), ask = useRef<HTMLInputElement>(null), [says, setSays] = useState<string | null>(null), [before, setBefore] = useState<{ card: string; was: CardValue | null } | null>(null), [page, setPage] = useState<{ strokes: Stroke[]; sheet: DrawnSheet } | null>(null);
  const id = card?.id ?? '', slot = (card && rowsOfCard(boxes, card).find((r) => isPictureField(r.id))?.id) ?? SLOT[kind][0], now = (card?.fields?.[slot] ?? null) as CardValue | null, drawn = ownDrawing(now);
  const at = useRef({ now, apply, slot, id }); at.current = { now, apply, slot, id };
  useEffect(() => { setSays(null); setBefore(null); setPage(null); }, [id]);
  useEffect(() => { if (!says) return undefined; const n = window.setTimeout(() => setSays(null), 6000); return () => window.clearTimeout(n); }, [says]);
  const put = (value: CardValue | null, where = at.current) => where.apply((prev) => {
    const of = prev.find((b) => b.id === where.id)?.cardKind, when = new Date().toISOString(), named = SLOT[kind];
    return withCardValue(value && of && where.slot === named[0] ? withFieldShown(withField(prev, of, { id: named[0], name: t(named[1]), type: 'link' }, when), of, named[0], when) : prev, where.id, where.slot, value);
  });
  const take = async (file: File | null) => {
    const where = { ...at.current }; setSays(null);
    const line = await addPicture(file, (fid) => { put(fileValue(`file:${fid}`), where); setBefore({ card: where.id, was: where.now }); }, () => { put(where.now, where); setBefore(null); });
    if (line) setSays(t(line));
  };
  // THE DRAWING PAGE: what she draws is kept a breath after each stroke, and when she closes it; one she leaves with nothing on it leaves what stood there
  const open = useRef<{ was: CardValue | null; /** what was kept last in this opening */ last: CardValue | null; strokes: Stroke[]; sheet: DrawnSheet; where: typeof at.current; kept: boolean } | null>(null), timer = useRef(0);
  const save = () => { window.clearTimeout(timer.current); timer.current = 0; const o = open.current; if (!o || o.kept) return; o.kept = true; o.last = o.strokes.some((s) => !s.eraser) ? drawnValue(o.strokes, o.sheet) : ownDrawing(o.was) ? null : o.was; put(o.last, o.where); };
  const saveRef = useRef(save); saveRef.current = save;
  // her last stroke is in the record before the window goes: heard first (capture), and the Board's state is brought up to date at once, so that the Board's own save on leaving finds it there
  useEffect(() => {
    const now = () => { if (open.current && !open.current.kept) flushSync(() => saveRef.current()); }, hide = () => { if (document.visibilityState === 'hidden') now(); };
    document.addEventListener('visibilitychange', hide, true); const off = registerFlush(now);
    return () => { document.removeEventListener('visibilitychange', hide, true); off(); saveRef.current(); };
  }, []);
  const draw = () => { const where = { ...at.current }, strokes = drawn ?? [], sheet: DrawnSheet = drawn ? sheetOfDrawing(now) : kind === 'place' ? 'frame' : 'page'; open.current = { was: where.now, last: where.now, strokes, sheet, where, kept: true }; setSays(null); setPage({ strokes, sheet }); };
  const shut = () => { save(); const o = open.current; open.current = null; setPage(null); if (o && JSON.stringify(o.last) !== JSON.stringify(o.was)) setBefore({ card: o.where.id, was: o.was }); };
  return {
    upload: () => ask.current?.click(), draw, drawing: !!drawn, says,
    drop: (data) => { const [file] = pictureFilesOf(data); if (!file) return false; void take(file); return true; },
    clear: () => { setBefore({ card: id, was: now }); put(null); },
    undo: before && before.card === id ? () => { put(before.was); setBefore(null); } : undefined,
    host: <>
      <input ref={ask} type="file" accept="image/*" hidden data-picture-file="" onChange={(e) => { const file = e.target.files?.[0] ?? null; e.target.value = ''; if (file) void take(file); }} />
      {page && <Suspense fallback={null}><DrawWindow name={name} sheet={page.sheet} strokes={page.strokes} historyKey={`${boardId}:${id}:own`} of={{ entryId: boardId, boxId: id }} onStrokes={(next) => { if (!open.current) return; open.current.strokes = next; open.current.kept = false; setPage({ strokes: next, sheet: page.sheet }); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => saveRef.current(), SAVE_MS); }} onClose={shut} /></Suspense>}
    </>,
  };
}
