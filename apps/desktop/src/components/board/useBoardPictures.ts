// A PICTURE DROPPED OR PASTED ONTO A BOARD (Fable, Dec 4, 11:12 am: drop or paste from outside, Part 2, pictures). A JPEG, PNG or WebP becomes the Add Photo Card (`kind 'text'` + `file`, mobile/addNote.ts),
// redrawn on the device by the file store, under a plain name; nothing new is saved. Every other file is refused with one quiet line, and so are text and links (the drop guard's, store/dropGuard.ts).
//   WHERE  an ordinary Board's canvas, and nothing standing open over it (a Sheet, a Card's pop-up, a menu). Only the picture's own file is taken from a drag: no address, no HTML.
//   PASTE  only when no field has the caret and the clipboard holds a file and no plain text.
//   WHEN   the Card is made as soon as the device holds the picture, before it is sent, so closing the app mid-upload loses nothing; a refusal for good takes the Card back.
import { useEffect, useRef, type DragEvent, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from 'react';
import { addFile } from '../../store/files';
import { pictureKind, FILE_MAX_BYTES, type FileRefusal } from '../../store/filesCore';
import { generateId, getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { type Box } from '../../types';
import { BOARD_BREATHING_ROOM, BOARD_MAX_Y } from './geometry';

const MAX_AT_ONCE = 10;
const PICTURE_W = 0.3;   // the phone's photo card, as wide and as tall (mobile/addNote.ts)
const pictureH = (tall: number): number => PICTURE_W * tall + 0.02;
const STEP = 0.02;       // each next picture a step down and to the right
const NAMES: Record<string, string> = { 'image/png': 'photo.png', 'image/webp': 'photo.webp', 'image/jpeg': 'photo.jpg' };   // her file's own name is not kept

export type PictureLine = 'boardPictureSignIn' | 'boardPictureTooLarge' | 'boardPictureFull' | 'boardPictureOnly' | 'boardPictureFailed' | 'boardPictureTooMany';
const LINE_OF: Record<FileRefusal, PictureLine> = { 'signed-out': 'boardPictureSignIn', 'too-large': 'boardPictureTooLarge', full: 'boardPictureFull', unreadable: 'boardPictureFailed', failed: 'boardPictureFailed' };

/** Something that stands over the Board: a Card's pop-up, a Sheet, a menu or a dialog that is drawn. */
function standsOpen(): boolean {
  return [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="dialog"], [role="alertdialog"]')]
    .some((el) => !el.closest('[aria-hidden="true"], [inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
}

const inAField = (t: EventTarget | null): boolean => !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]');

export function useBoardPictures({ id, canvasRef, wrapRef, createAllowedRef, popupBoxIdRef, setBoxes, say }: {
  id: string;
  canvasRef: RefObject<HTMLDivElement>;
  wrapRef: RefObject<HTMLDivElement>;
  createAllowedRef: MutableRefObject<boolean>;   // an ordinary Board, in its open view
  popupBoxIdRef: MutableRefObject<string | null>;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  say: (line: PictureLine) => void;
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
  function one(file: File | null, x: number, y: number): { placed: Promise<void>; line: Promise<PictureLine | null> } {
    let next = (): void => {};
    const placed = new Promise<void>((resolve) => { next = resolve; });
    const line = (async (): Promise<PictureLine | null> => {
      if (!file || file.size === 0) return 'boardPictureFailed';   // a folder, or nothing in it
      const kind = await pictureKind(file);
      if (!kind) return 'boardPictureOnly';
      if (file.size > FILE_MAX_BYTES) return 'boardPictureTooLarge';
      const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const h = pictureH(picture.height / picture.width);
      picture.close();
      const cardId = generateId();
      let made = false;
      const make = (ref: string) => {
        made = true;
        change((prev) => prev.concat([{
          id: cardId, kind: 'text', text: '', file: ref, w: PICTURE_W, h,
          x: Math.min(Math.max(x, 0), 1 - PICTURE_W), y: Math.min(Math.max(y, 0), Math.max(BOARD_MAX_Y - BOARD_BREATHING_ROOM - h, 0)),
          z: prev.reduce((m, b) => Math.max(m, b.z), 0) + 1, updatedAt: new Date().toISOString(),
        }]));
        next();
      };
      const added = await addFile(file, (type) => NAMES[type] ?? 'photo.jpg', make);
      if (added.ok === false) {
        if (made) change((prev) => prev.filter((b) => b.id !== cardId));
        return LINE_OF[added.why];
      }
      if (!made) make(added.ref);
      return null;
    })().catch((): PictureLine => 'boardPictureFailed').finally(() => next());
    return { placed, line };
  }

  async function add(files: (File | null)[], x: number, y: number): Promise<void> {
    if (files.length > MAX_AT_ONCE) { say('boardPictureTooMany'); return; }
    const lines: Promise<PictureLine | null>[] = [];
    let n = 0;
    for (const file of files) {
      const r = one(file, x + n * STEP, y + n * STEP);
      lines.push(r.line);
      await r.placed;
      n += 1;
    }
    const said = (await Promise.all(lines)).find((l) => !!l);
    if (said) say(said);
  }

  // a paste: in the middle of what is in view of the Board
  const pasteRef = useRef<(e: ClipboardEvent) => void>(() => {});
  pasteRef.current = (e) => {
    const data = e.clipboardData;
    if (e.defaultPrevented || !data || data.files.length === 0 || data.types.includes('text/plain') || inAField(e.target) || inAField(document.activeElement) || !allowed()) return;
    const canvas = canvasRef.current?.getBoundingClientRect(), wrap = wrapRef.current?.getBoundingClientRect();
    if (!canvas || !wrap || canvas.width <= 0) return;
    e.preventDefault();
    const midX = (Math.max(wrap.left, 0) + Math.min(wrap.right, window.innerWidth)) / 2, midY = (Math.max(wrap.top, 0) + Math.min(wrap.bottom, window.innerHeight)) / 2;
    const files = [...data.files];
    void createImageBitmap(files[0], { imageOrientation: 'from-image' })
      .then((p) => { const h = pictureH(p.height / p.width); p.close(); return h; }, () => pictureH(0.75))
      .then((h) => add(files, (midX - canvas.left) / canvas.width - PICTURE_W / 2, (midY - canvas.top) / canvas.width - h / 2));
  };
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => pasteRef.current(e);
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  // a drag that carries files: saying so here is also how the drop guard lets it through
  return {
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes('Files') || !allowed()) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDrop: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes('Files') || !allowed()) return;
      e.preventDefault();
      const folders = [...e.dataTransfer.items].filter((i) => i.kind === 'file').map((i) => !!i.webkitGetAsEntry?.()?.isDirectory);
      const files = [...e.dataTransfer.files].map((f, i) => (folders[i] ? null : f));
      const canvas = canvasRef.current?.getBoundingClientRect();
      if (!canvas || canvas.width <= 0 || files.length === 0) return;
      void add(files, (e.clientX - canvas.left) / canvas.width, (e.clientY - canvas.top) / canvas.width);
    },
  };
}
