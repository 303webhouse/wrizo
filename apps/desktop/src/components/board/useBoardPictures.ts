// A PICTURE OR A LINK DROPPED OR PASTED ONTO A BOARD (Fable, Dec 4, 11:12 am: pictures; Dec 24, 1:06 am: links). A JPEG, PNG or WebP becomes the Add Photo Card (`kind 'text'` + `file`, mobile/addNote.ts),
// redrawn on the device by the file store, under a plain name. A web address becomes a Card: its title, where the drag carries one, then the address; nothing is fetched. Nothing new is saved. Every other file
// is refused with one quiet line, and words from outside with the Voice Wall's own line, as on a Page.
//   WHERE  an ordinary Board's canvas, and nothing standing open over it (a Sheet, a Card's pop-up, a menu). A picture's file is taken from a drag alone: no address, no HTML.
//   PASTE  only when no field has the caret; a file is taken only where the clipboard holds no plain text beside it.
//   WHEN   the Card is made as soon as the device holds the picture, before it is sent, so closing the app mid-upload loses nothing; a refusal for good takes the Card back.
import { useEffect, useRef, type DragEvent, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from 'react';
import { addFile } from '../../store/files';
import { pictureKind, FILE_MAX_BYTES, type FileRefusal } from '../../store/filesCore';
import { generateId, getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { ownDragNow, outsideDrag, readOutside, watchOwnDrags, type OutsideLink } from '../../store/outsideDrop';
import { notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { liveBoxes } from '../../store/boxTombstones';
import { type Box } from '../../types';
import { BOARD_BREATHING_ROOM, BOARD_MAX_Y } from './geometry';

const MAX_AT_ONCE = 10;
export const PICTURE_W = 0.3;   // the phone's photo card, as wide and as tall (mobile/addNote.ts)
const pictureH = (tall: number): number => PICTURE_W * tall + 0.02;
const STEP = 0.02;       // each next picture a step down and to the right
const LINK_H = 0.1;      // a link's Card: two lines
const NAMES: Record<string, string> = { 'image/png': 'photo.png', 'image/webp': 'photo.webp', 'image/jpeg': 'photo.jpg' };   // her file's own name is not kept

export type PictureLine = 'boardPictureSignIn' | 'boardPictureTooLarge' | 'boardPictureFull' | 'boardPictureOnly' | 'boardPictureFailed' | 'boardPictureTooMany';
const LINE_OF: Record<FileRefusal, PictureLine> = { 'signed-out': 'boardPictureSignIn', 'too-large': 'boardPictureTooLarge', full: 'boardPictureFull', unreadable: 'boardPictureFailed', failed: 'boardPictureFailed' };

/** One picture file as the Add Photo Card: `make` places it (its stored ref and its height), `unmake` takes it back where the store refuses it. Resolves with what to tell her, or null. */
export async function photoFrom(file: File | null, make: (ref: string, h: number) => void, unmake: () => void): Promise<PictureLine | null> {
  try {
    if (!file || file.size === 0) return 'boardPictureFailed';   // a folder, or nothing in it
    const kind = await pictureKind(file);
    if (!kind) return 'boardPictureOnly';
    if (file.size > FILE_MAX_BYTES) return 'boardPictureTooLarge';
    const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const h = pictureH(picture.height / picture.width);
    picture.close();
    let made = false;
    const put = (ref: string) => { made = true; make(ref, h); };
    const added = await addFile(file, (type) => NAMES[type] ?? 'photo.jpg', put);
    if (added.ok === false) {
      if (made) unmake();
      return LINE_OF[added.why];
    }
    if (!made) put(added.ref);
    return null;
  } catch { return 'boardPictureFailed'; }
}

// HER OWN PICKS LIE THREE ACROSS ON FREE LAND (the comic walk, Dec 26: a second ten landed exactly on the first and hid them)
const SPREAD_W = 0.28;   // a touch narrower than one dropped, so a line between two can be seen
const freeSpot = (there: Box[], h: number, from: number): { x: number; y: number } => {
  for (let y = from; y < BOARD_MAX_Y - BOARD_BREATHING_ROOM - h; y += 0.02) for (const x of [0.055, 0.363, 0.671])   // clear of the tool squares at the Board's left
    if (!there.some((b) => b.kind !== 'connection' && b.kind !== 'board-meta' && x < b.x + b.w + 0.01 && b.x < x + SPREAD_W + 0.01 && y < b.y + b.h + 0.01 && b.y < y + h + 0.01)) return { x, y };
  return { x: 0.055, y: from };
};

/** Something that stands over the Board: a Card's pop-up, a Sheet, a menu or a dialog that is drawn. */
function standsOpen(): boolean {
  return [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="dialog"], [role="alertdialog"]')]
    .some((el) => !el.closest('[aria-hidden="true"], [inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
}

export const inAField = (t: EventTarget | null): boolean => !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]');

export function useBoardPictures({ id, canvasRef, wrapRef, createAllowedRef, popupBoxIdRef, setBoxes, say, tell }: {
  id: string;
  canvasRef: RefObject<HTMLDivElement>;
  wrapRef: RefObject<HTMLDivElement>;
  createAllowedRef: MutableRefObject<boolean>;   // an ordinary Board, in its open view
  popupBoxIdRef: MutableRefObject<string | null>;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  say: (line: PictureLine) => void;
  tell: (inNow: number, of: number) => void;   // many at once: how many are in
}) {
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);

  const allowed = (): boolean => createAllowedRef.current && !popupBoxIdRef.current && !standsOpen();

  // the picture may arrive after she has left the Board: then the Card goes to, or leaves, the stored Board
  const change = (next: (boxes: Box[]) => Box[]) => {
    if (here.current) { setBoxes(next); return; }
    const board = getJournalEntry(id);
    if (board && board.pageType === 'board' && !board.deletedAt && !board.purgedAt) saveBoardBoxes(id, next(liveBoxes(board.boxes)));   // the Board's own save: her deleted cards stay as they are
  };

  /** One file. Resolves `placed` once the next may start (the Card is made, or there is none), and `line` with what to tell her, if anything. */
  function one(file: File | null, x: number, y: number, spread = false): { placed: Promise<void>; line: Promise<PictureLine | null> } {
    let next = (): void => {};
    const placed = new Promise<void>((resolve) => { next = resolve; });
    const cardId = generateId();
    const line = photoFrom(file, (ref, h) => {
      change((prev) => prev.concat([{
        id: cardId, kind: 'text', text: '', file: ref, w: spread ? SPREAD_W : PICTURE_W, h: spread ? ((h - 0.02) * SPREAD_W) / PICTURE_W + 0.02 : h,
        ...(spread ? freeSpot(liveBoxes(prev), ((h - 0.02) * SPREAD_W) / PICTURE_W + 0.02, Math.max(y, 0)) : { x: Math.min(Math.max(x, 0), 1 - PICTURE_W), y: Math.min(Math.max(y, 0), Math.max(BOARD_MAX_Y - BOARD_BREATHING_ROOM - h, 0)) }),
        z: prev.reduce((m, b) => Math.max(m, b.z), 0) + 1, updatedAt: new Date().toISOString(),
      }]));
      next();
    }, () => change((prev) => prev.filter((b) => b.id !== cardId))).finally(() => next());
    return { placed, line };
  }

  // NOTHING IS REFUSED FOR BEING MANY (Fable, Dec 26, the comic walk): ten at a time, one ten behind another, and she is told how many are in. More than ten dropped are laid out, never piled
  async function add(files: (File | null)[], x: number, y: number, spread = false): Promise<void> {
    const many = files.length > MAX_AT_ONCE, lay = spread || many;
    const lines: (PictureLine | null)[] = [];
    let n = 0, inNow = 0;
    for (let from = 0; from < files.length; from += MAX_AT_ONCE) {
      const ten: Promise<PictureLine | null>[] = [];
      for (const file of files.slice(from, from + MAX_AT_ONCE)) {
        const r = one(file, x + n * STEP, lay ? y : y + n * STEP, lay);
        ten.push(r.line.then((line) => { if (many && !line) tell(inNow += 1, files.length); return line; }));
        await r.placed;
        n += 1;
      }
      lines.push(...await Promise.all(ten));
    }
    const said = lines.find((l) => !!l);
    if (said) say(said);
  }

  const addLink = (link: OutsideLink, x: number, y: number) => change((prev) => prev.concat([{
    id: generateId(), kind: 'text', text: link.title ? `${link.title}\n${link.url}` : link.url, w: PICTURE_W, h: LINK_H,
    x: Math.min(Math.max(x, 0), 1 - PICTURE_W), y: Math.min(Math.max(y, 0), Math.max(BOARD_MAX_Y - BOARD_BREATHING_ROOM - LINK_H, 0)),
    z: prev.reduce((m, b) => Math.max(m, b.z), 0) + 1, updatedAt: new Date().toISOString(),
  }]));

  // words from outside meet the wall, as on a Page; her own, copied in Wrizo, are left as they were
  const words = (text: string) => { if (!shadowAllows(text)) notePasteBlocked(); };

  // a paste: in the middle of what is in view of the Board
  const pasteRef = useRef<(e: ClipboardEvent) => void>(() => {});
  pasteRef.current = (e) => {
    const data = e.clipboardData;
    if (e.defaultPrevented || !data || inAField(e.target) || inAField(document.activeElement) || !allowed()) return;
    const from = readOutside(data, 'paste');
    const canvas = canvasRef.current?.getBoundingClientRect(), wrap = wrapRef.current?.getBoundingClientRect();
    if (!from || !canvas || !wrap || canvas.width <= 0) return;
    e.preventDefault();
    const midX = (Math.max(wrap.left, 0) + Math.min(wrap.right, window.innerWidth)) / 2, midY = (Math.max(wrap.top, 0) + Math.min(wrap.bottom, window.innerHeight)) / 2;
    const at = (h: number): [number, number] => [(midX - canvas.left) / canvas.width - PICTURE_W / 2, (midY - canvas.top) / canvas.width - h / 2];
    if (from.link) { addLink(from.link, ...at(LINK_H)); return; }
    if (from.words) { words(data.getData('text/plain')); return; }
    const files = [...data.files];
    void createImageBitmap(files[0], { imageOrientation: 'from-image' })
      .then((p) => { const h = pictureH(p.height / p.width); p.close(); return h; }, () => pictureH(0.75))
      .then((h) => add(files, ...at(h)));
  };
  useEffect(() => {
    watchOwnDrags();
    const onPaste = (e: ClipboardEvent) => pasteRef.current(e);
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  // a drag from outside: saying so here is also how the drop guard lets it through. A field inside the Board keeps its own words.
  const takes = (e: DragEvent): boolean => !e.defaultPrevented && !ownDragNow() && outsideDrag(e.dataTransfer.types) && allowed() && (e.dataTransfer.types.includes('Files') || !inAField(e.target));
  return {
    /** her own files from a picker (the Board's Picture square), laid out from where she is looking */
    pick: (files: File[], x: number, y: number) => { void add(files, x, y, true); },
    onDragOver: (e: DragEvent) => {
      if (!takes(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDrop: (e: DragEvent) => {
      if (!takes(e)) return;
      const from = readOutside(e.dataTransfer, 'drop');
      if (!from) return;
      e.preventDefault();
      const canvas = canvasRef.current?.getBoundingClientRect();
      if (!canvas || canvas.width <= 0) return;
      const x = (e.clientX - canvas.left) / canvas.width, y = (e.clientY - canvas.top) / canvas.width;
      if (from.link) { addLink(from.link, x, y); return; }
      if (from.words) { words(e.dataTransfer.getData('text/plain')); return; }
      const folders = [...e.dataTransfer.items].filter((i) => i.kind === 'file').map((i) => !!i.webkitGetAsEntry?.()?.isDirectory);
      const files = [...e.dataTransfer.files].map((f, i) => (folders[i] ? null : f));
      if (files.length) void add(files, x, y);
    },
  };
}
