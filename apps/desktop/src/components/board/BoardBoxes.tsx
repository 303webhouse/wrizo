import { partsOfDoc } from '../../reorg/partsSeam';
import { useEffect, useMemo, useRef } from 'react';
import { getJournalEntryIncludingDeleted, getTombstonedBox } from '../../store/persistence';
import { boardDrawerLine } from '../../store/pageHome';
import { darkSheetInk, inkColor, onBrushes, renderStroke, strokeWidth } from '../../store/ink';
import { SHEET_PX, sheetOf } from '../../store/inkSheet';
import { decorateMarkdownForCard } from '../../store/draftDecoration';
import { hasHead, withHead, withoutTags } from '../../store/cardHead';
import { useLexicon } from '../../store/themeLexicon';
import { useDeskLexicon } from '../../store/deskLexicon';
import { dayWord } from '../../store/dayWord';
import { ownName } from '../../reorg/pageHead';
import { markedOver } from '../../store/textMarks';
import { useFileUrl } from '../../store/useFileUrl';
import type { Box, Stroke, TextMark } from '../../types';
import { whenLent } from '../../store/mapLines';
import { NOTE_DRAW, notecardExcerpt } from './geometry';
import { chipHtml } from './tagChips';
import { useTagPress } from './useTagPress';
import { notesIn } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { tickHtml } from './tickMarks';
import { useTickPress } from './useTickPress';

// -- ink box: paints via the shared renderStroke, box-local (already
// re-normalized at port time so sheetW = the box's own pixel width). -------
/** VISUAL 1a.3 - a Board's OWN drawing (the row's strokes, normalised by the Board's width as its cards are), painted for a reader that does not draw: the Board beside a page. Layout px,
 *  so a transform that zooms the canvas magnifies the lines as it magnifies the cards. Takes no pointer. */
export function BoardOwnInk({ strokes, width, height, look }: { strokes: Stroke[]; width: number; height: number; /** the look on its land, for her rivers, roads and borders */ look?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const paint = () => { const dark = darkSheetInk(canvas); for (const s of strokes) renderStroke(ctx, s, width, inkColor(), undefined, dark, look); };
    paint();
    // lettering painted before the page face arrived is painted once more
    if (strokes.some((s) => s.letter) && document.fonts && document.fonts.status !== 'loaded') void document.fonts.ready.then(() => { ctx.clearRect(0, 0, width, height); paint(); });
    // a look's picture brings her ink's colour with it (map-looks.css): painted again when one is laid on the Board or taken off (MAPS)
    const again = () => { ctx.clearRect(0, 0, width, height); paint(); }, papered = new MutationObserver(again);
    if (canvas.parentElement) papered.observe(canvas.parentElement, { childList: true });
    const library = onBrushes(again);   // one of the library's brushes: painted again when it has come
    // a map's lines are in the look's own hand: painted again when it arrives, and when Nomad's room turns
    if (!strokes.some((s) => s.line)) return () => { papered.disconnect(); library(); };
    const off = whenLent(again), mo = new MutationObserver(again);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nomad-room'] });
    return () => { papered.disconnect(); library(); off(); mo.disconnect(); };
  }, [strokes, width, height, look]);
  return <canvas ref={ref} aria-hidden="true" className="wz-board-own-ink" style={{ position: 'absolute', top: 0, left: 0, width, height, zIndex: 99999, pointerEvents: 'none' }} />;
}

export function BoardInkBox({ box, pageWidthPx }: { box: Box; pageWidthPx: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const wPx = Math.max(1, box.w * pageWidthPx);
    const hPx = Math.max(1, box.h * pageWidthPx);
    const dpr = window.devicePixelRatio || 1;
    // VISUAL 2.1: a Sheet's card is its large drawing made small, lines and all
    const shape = sheetOf(box);
    const drawW = shape ? SHEET_PX[shape].w : wPx;
    canvas.width = Math.max(1, Math.round(wPx * dpr));
    canvas.height = Math.max(1, Math.round(hPx * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, wPx, hPx);
    const root = getComputedStyle(document.documentElement);
    const color = root.getPropertyValue('--ink-stroke').trim() || root.getPropertyValue('--ink-on-paper').trim() || '#1A1206';
    const dark = darkSheetInk(canvas);
    const paint = () => {
      ctx.save();
      ctx.scale(wPx / drawW, wPx / drawW);
      for (const s of box.strokes ?? []) renderStroke(ctx, s, drawW, color, undefined, dark);
      ctx.restore();
    };
    paint();
    // VISUAL 2.3: words painted before their face had arrived are painted again once it has
    if (box.strokes?.some((s) => s.letter) && document.fonts && document.fonts.status !== 'loaded') void document.fonts.ready.then(() => { ctx.clearRect(0, 0, canvas.width, canvas.height); paint(); });
    return onBrushes(() => { ctx.clearRect(0, 0, canvas.width, canvas.height); paint(); });
  }, [box.strokes, box.w, box.h, box.sheet, pageWidthPx]);
  return <canvas ref={ref} aria-hidden="true" className={sheetOf(box) ? 'board-ink-canvas board-sheet-canvas' : 'board-ink-canvas'} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

/** What she has drawn on a note, on its face: the window's own drawing made small (NoteWindow.tsx). */
export function NoteDrawn({ strokes }: { strokes: Stroke[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    const paint = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const k = (w / NOTE_DRAW.w) * dpr;
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, NOTE_DRAW.w, NOTE_DRAW.h);
      for (const s of strokes) renderStroke(ctx, s, NOTE_DRAW.w, inkColor(), undefined, darkSheetInk(canvas));
    };
    paint();
    const ro = new ResizeObserver(paint); ro.observe(canvas);
    const off = onBrushes(paint);
    return () => { ro.disconnect(); off(); };
  }, [strokes]);
  return <canvas ref={ref} aria-hidden="true" className="wz-note-drawing" />;
}

/** A pin whose Page is a drawing and no words says which drawing: the drawing itself, made small (MOBILE-B's walk, 8: two cards both read "A sketch") */
function SketchThumb({ strokes, at }: { strokes: Stroke[]; /** the Page's last change: her Page is handed out as a fresh copy at every drawing of the Board, so the picture hangs on this */ at: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    // gone through in a loop: a drawing has more points than Math.min takes at once (Fable, Dec 25, 3:29)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of strokes) if (!s.eraser) for (const p of s.points) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
    if (!canvas || !ctx || x1 < x0 || !canvas.clientWidth || !canvas.clientHeight) return undefined;
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1, sheet = 760;
    const k = Math.min((w - 6) / (Math.max(x1 - x0, 0.05) * sheet), (h - 6) / (Math.max(y1 - y0, 0.05) * sheet), 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const paint = () => { ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (3 - x0 * sheet * k), dpr * (3 - y0 * sheet * k)); ctx.clearRect(x0 * sheet - 3 / k, y0 * sheet - 3 / k, w / k, h / k); for (const s of strokes) renderStroke(ctx, s, sheet, inkColor(), s.eraser ? strokeWidth(s) : Math.max(strokeWidth(s), 1.2 / k), darkSheetInk(canvas)); };
    paint();
    return onBrushes(paint);
  }, [at]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} aria-hidden="true" className="board-pin-sketch" data-sketch-thumb="" />;
}

// a Page that is in no Project goes by the day it was begun (a Shelf of forty days, each headed "Board pin", told her nothing); one that is in a Project says what it is (Fable, Dec 26)
const PIN_MOST = 600;   // how much of a Page its Card may show, where there is room
const opening = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

// a page-pin reads its entry LIVE each render, deleted-inclusive so a Trash card shows its real title (travel stays live-only); a board-card's drawer line comes from store/pageHome.ts [BoardEditor §5]

export function BoardPinBox({ box }: { box: Box }) {
  const { t: lex } = useLexicon();
  const { t: dt } = useDeskLexicon();
  // BOARD CONTEXT MENU: a card on the TRASH board that stands for a deleted CARD (not a page): read the tombstoned source box for its face. Read-only; Restore / Delete live on its right-click menu.
  if (box.trashedFrom) {
    const src = getTombstonedBox(box.trashedFrom.boardId, box.trashedFrom.boxId);
    const srcPage = src?.kind === 'page-pin' && src.entryId ? getJournalEntryIncludingDeleted(src.entryId) : null;
    const text = src?.kind === 'text' ? src.text ?? '' : srcPage ? srcPage.text : '';
    const { title: tt, excerpt: ex } = notecardExcerpt(text, PIN_MOST, srcPage ? ownName(srcPage) : '');
    const title = tt || (src?.kind === 'ink' ? 'A sketch' : 'Untitled');
    return (
      <div className="board-text board-pin">
        <div className="board-pin-badge">{dt('trashCardBadge')}</div>
        <div className="board-pin-title">{title}</div>
        {ex && <div className="board-pin-excerpt"><span>{ex}</span></div>}
      </div>
    );
  }
  const entry = box.entryId ? getJournalEntryIncludingDeleted(box.entryId) : null;
  if (!entry) {
    return <div className="board-text board-pin board-pin-missing">Missing page</div>;
  }
  const hasInk = (entry.strokes?.length ?? 0) > 0;
  const { title: rawTitle, excerpt } = notecardExcerpt(entry.text, PIN_MOST, ownName(entry));
  // a Page of several Sections stands here by its first one, and goes by its own name, not by "Chapter One" (Fable, Dec 31); a Card made for a later Section keeps that Section's
  const whole = entry.pageType !== 'board' && entry.projectId ? partsOfDoc(entry) : null;
  const title = (whole?.doc.set && whole.here === 1 && whole.parts.length > 1 ? whole.doc.name : '') || rawTitle || (hasInk ? 'A sketch' : 'Untitled');
  // a nested board rides the same page-pin box; its face is the noun `Board` and its drawer, and a doubled edge (::before) shows the kind without spending a colour [BoardEditor §6]
  if (entry.pageType === 'board') {
    return (
      <div className="board-text board-pin board-boardcard">
        <div className="board-pin-badge">{lex('board')}</div>
        <div className="board-pin-title">{title}</div>
        <div className="board-pin-excerpt"><span>{boardDrawerLine(entry)}</span></div>
      </div>
    );
  }
  return (
    <div className="board-text board-pin">
      <div className="board-pin-badge" data-pin-day={entry.projectId ? undefined : ''}>{entry.projectId ? dt('olPage') : opening(dayWord(entry.createdAt, dt))}</div>
      <div className="board-pin-title">{title}</div>
      {excerpt && <div className="board-pin-excerpt"><span>{excerpt}</span></div>}
      {!rawTitle && !excerpt && hasInk && <SketchThumb strokes={entry.strokes ?? []} at={entry.updatedAt} />}
    </div>
  );
}

// a read-only face (a double-click opens BoardCardPopup); a ported card (sourceEntryId) shows the bounded excerpt, so its full stored text cannot inflate the reflow floor [BoardEditor §7]
export function BoardTextBox({
  boxId, initialText, measureRef, sourceEntryId, typeStyle, prompt, textMarks, file, talk, fromPage, onTick, onTag, portrait, means, named, head, footOff, drawing,
}: {
  head?: 'on' | 'off' | 'hid';   // her name for the note, given, hidden or taken away (store/noteParts.ts)
  footOff?: boolean;   // her line of tags is not shown
  drawing?: React.ReactNode;   // what she has drawn on the note (NoteWindow.tsx), under her words; the face holds no text of it
  named?: boolean;   // a person's or a place's Card: its first line is a name, a head even alone (store/cardHead.ts)
  means?: string;   // a Word's Card: What It Means, drawn under her word by CSS as `prompt` is, so it is never her text (reorg/boardFace.tsx)
  portrait?: React.ReactNode;   // her Portrait, a House's mark or a kept person at the Card's left (reorg/boardFace.tsx); absent, the Card is as it always was
  fromPage?: string | null;   // a Place Card's Page (Studio): drawn as a chip under her words by CSS, as `prompt` is, so it is never her text
  onTag?: (tag: string) => void;   // a press on a chip opens that tag's view; absent where a chip is no door
  onTick?: (line: number) => void;   // T6: a press on a tick box turns that line's mark over; absent where the Board cannot be edited
  talk?: true;   // a saved talk's Card: a copy from it is not recorded as hers
  file?: string;   // a photo card: the picture, then her words as its caption
  boxId: string;
  initialText: string;
  // the Guide walk's bold, italic, underline and strike (store/textMarks.ts): ABSENT on every card that never had them, which then draws exactly as before
  textMarks?: TextMark[];
  measureRef: (id: string, el: HTMLDivElement | null) => void;
  sourceEntryId?: string;
  // W3 - a dealt step's QUESTION, shown only while the card has no body (store/guided.ts promptToShow decides). It rides as an ATTRIBUTE and is painted by a CSS pseudo-element
  // (.board-text[data-prompt]::after), so it is never a text node: never selectable, copyable, counted or read as the writer's words, and this element's textContent stays the stored text.
  prompt?: string | null;
  // ITEM 207 - the card's own face/size (store/fontRoster.ts cardTypeStyle); undefined on a card that never chose, so its
  // element carries no style attribute at all.
  typeStyle?: React.CSSProperties;
}) {
  const { t } = useDeskLexicon();
  const photo = useFileUrl(file);
  // SUPERSEDED (T1, tags): the face's drawing, as it was, verbatim:
  // const words = (): { __html: string } => ({ __html: textMarks?.length ? markedHtml(initialText, textMarks) : decorateMarkdownForCard(initialText, null) });
  // [successor] the same drawing; with ?notes=1 in Machina, her tags then drawn as chips (components/board/tagChips.ts). A ported Card carries none.
  const theme = useTheme();
  const chips = notesIn(theme) && !sourceEntryId;
  // her bold and italic are laid OVER the usual drawing, never instead of it: drawn from the stored text, a Card's backslashes showed (TRUST, Dec 10)
  const usual = decorateMarkdownForCard(initialText, null);
  const drawn = textMarks?.length ? markedOver(usual, textMarks) : usual;
  // SUPERSEDED (T6, tick lines), verbatim:
  // const html = useMemo(() => (chips ? chipHtml(drawn, initialText) : drawn), [chips, drawn, initialText]);
  // [successor] the chips, then the tick boxes (components/board/tickMarks.ts), under the same switch
  const canTick = !!onTick;
  const door = !!onTag;
  const html = useMemo(() => (chips ? tickHtml(chipHtml(drawn, initialText, door), initialText, canTick) : drawn), [chips, drawn, initialText, canTick, door]);
  const face = useRef<HTMLDivElement | null>(null);
  const faceRef = (el: HTMLDivElement | null) => { face.current = el; measureRef(boxId, el); };
  // her first line, where more stands under it, is the Card's head (store/cardHead.ts)
  const headed = useMemo(() => { const h = footOff ? withoutTags(html, initialText, named, head) : html; return hasHead(initialText, named, head) ? withHead(h, head === 'hid') : h; }, [html, initialText, named, head, footOff]);
  useTickPress(face, chips, headed, onTick);
  useTagPress(face, chips && door, onTag);
  const words = (): { __html: string } => ({ __html: headed });
  if (file) {
    // the whole face is measured (the picture and the words), so the card grows to hold both (useBoardReflow listens for the picture's load); textContent stays her stored words
    return (
      <div ref={faceRef} className="board-text board-photo-card" data-talk-card={talk ? '' : undefined} style={typeStyle} data-marked={textMarks?.length ? '' : undefined}>
        {photo && <img className="board-photo" src={photo} alt={t('mobilePhoto')} draggable={false} />}
        {initialText && <div className="board-photo-words" dangerouslySetInnerHTML={words()} />}
      </div>
    );
  }
  if (sourceEntryId) {
    const { title, excerpt } = notecardExcerpt(initialText);
    return (
      <div ref={el => measureRef(boxId, el)} className="board-text board-ported" data-talk-card={talk ? '' : undefined}>
        <div className="board-pin-badge">{t('boardPortedBadge')}</div>
        <div className="board-pin-title">{title || t('boardThreadUntitled')}</div>
        {excerpt && <div className="board-pin-excerpt">{excerpt}</div>}
      </div>
    );
  }
  if (portrait) {
    // the face at the left and her words beside it; textContent stays her stored words (the face holds no text), and the whole Card is measured, so it grows to hold both
    return (
      <div ref={faceRef} className="board-text board-face-card" data-talk-card={talk ? '' : undefined} style={typeStyle} data-prompt={prompt ?? undefined} data-studio-from={fromPage ?? undefined} data-marked={textMarks?.length ? '' : undefined}>
        {portrait}
        <div className="board-face-words" dangerouslySetInnerHTML={words()} />
      </div>
    );
  }
  if (drawing) {
    return (
      <div ref={faceRef} className="board-text wz-note-drawn" style={typeStyle} data-prompt={prompt ?? undefined} data-marked={textMarks?.length ? '' : undefined}>
        <div className="wz-nw-words" dangerouslySetInnerHTML={words()} />
        {drawing}
      </div>
    );
  }
  // the resting card renders through the popup's decoration engine with no caret, so every marker collapses; escHtml keeps the HTML safe, and font-size:0 keeps the stored text in textContent [BoardEditor §8]
  return (
    <div
      ref={faceRef}
      className="board-text"
      data-talk-card={talk ? '' : undefined}
      style={typeStyle}
      data-prompt={prompt ?? undefined}
      data-means={means}
      data-studio-from={fromPage ?? undefined}
      data-marked={textMarks?.length ? '' : undefined}
      dangerouslySetInnerHTML={words()}
    />
  );
}
