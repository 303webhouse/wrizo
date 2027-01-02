import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Box, JournalEntry, StoredFace, Stroke } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { generateId, getJournalEntry, getJournalEntryIncludingDeleted, getSystemKind, patchJournalEntry, saveBoardBoxes, stashDeletedBoxes } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { withCardText } from '../../store/textMarks';
import { tickedLine, toggleTick, untick, type Ticked } from '../../store/tickLines';
import { homeViewOf, kindOf, namedKindOf, openingViewOf, viewsOf, type BoardView } from '../../store/boardKind';
import { useBoardKinds } from '../boardKinds/useBoardKinds';
import { takeCard } from '../cardJump';
import { cardTypeStyle, ensureFaceLoaded } from '../../store/fontRoster';
import { greyToShow, promptToShow } from '../../store/guided';
import { registerFlush } from '../../store/flushRegistry';
import { requestDelete } from '../../store/deleteGate';
import {
  BOARD_MAX_Y, MEASURE_TOLERANCE_PX, MIN_TEXT_H, MIN_TEXT_W, MOUSE_DRAG_THRESHOLD, NEW_CARD_H, newCardW, groupMembers, naturalPx, notecardExcerpt, resizedAsDrawn,
} from '../../components/board/geometry';
import { BoardInkBox, BoardOwnInk, BoardPinBox, BoardTextBox } from '../../components/board/BoardBoxes';
import { CardBox, type NoteBits } from '../../components/board/NoteWindow';
import { useNotePen } from '../../components/board/NoteAway';
import { noteIsNow, ownKinds, withNoteIs } from '../../store/noteIs';
import { canStandOn, newSame, otherBoards, putOnBoard, takeOffBoard } from '../../store/sameNote';
import { isLocked, looseOf, withLock } from '../../store/noteLock';
import { besideIt, blankLike, copyOf } from '../../store/noteCopy';
import { laid, lies, type Lay } from '../../store/noteOrder';
import { openContextMenu, type ContextMenuItem } from '../../store/contextMenu';
import { colourPicks } from '../menuMarks';
import { GraftPicker } from '../../components/GraftPicker';
import { MenuIcon } from '../../components/menu/MenuIcon';
import { isColourSlot } from '../colourSlots';
import { faceKind } from '../CardFields';
import { OutlineProjection, StoryboardProjection } from '../../components/BoardProjection';
import { useActionToast } from '../../components/ActionToast';
import { dropLook, lookKept, type SplitLook } from './fullTrip';
import { drawnShape, drawnTurn, keptOnBoard, lowestEdge, roomOf, SHAPE_ASPECT } from '../../store/cardShape';
import { cardSizeVars } from '../../store/boardCardSize';
import { useTheme } from '../../store/theme';
import { lookInForce, trueLook } from '../../studio/map/looks/names';
import { ViewIcon } from '../../components/ShowAs';
import { useIconTip } from '../../components/iconTip';
import { CardLines, cardLook } from '../../nomad/cardShapes';
import { shapeWidthPx } from '../../components/board/shapeFit';
import { landRecord } from '../../store/boardLand';
import { sceneKind } from '../../store/sceneKind';
import { atlasLook, atlasOn } from '../../studio/atlas/gate';
import { darkSheetInk } from '../../store/ink';
import type { Done } from '../../studio/atlas/board';
import { planPlaces, signBox } from '../../store/placeSigns';
import type { InsideKind } from '../../studio/inside/plan';
import { boardName, fullBoardName } from '../../store/entryText';
import { ownName } from '../pageHead';

const Atlas = lazy(() => import('../../studio/atlas/Atlas'));   // the new map, here as on its own Board (MAPS)
const MapLooks = lazy(() => import('../../studio/map/looks/MapLooks'));   // a map's 2D, 3D and Look (MAPS)
const MapLand = lazy(() => import('../../studio/map/MapLand'));   // loaded only where a Board keeps a land
const InsideView = lazy(() => import('../../studio/inside/InsideView'));   // the rooms of an Inside, drawn here as on its own Board
const PlaceSign = lazy(() => import('../../components/board/PlaceSign'));   // a place on it stands as a sign and a name (PRESETS-B)

// A BOARD IN THE SPLIT (reorg plan v2.1 §3b, ARBOR item 2; stage menus B2, Nick: "A Board in the split keeps its views, pans and zooms"; Fable, Nov 20
// 11:45 pm: 2a look-only, 2b editing straight after on THIS surface; Nov 21 12:10 am, 2b's approach accepted). The cards are drawn here by the Board's own
// card components; BoardEditor is never mounted beside a page: it owns the route, the room and window-wide keys.
//
// 2a, THE CANVAS. The cards stand where they stand on the Board: x and y are fractions of the canvas WIDTH (BoardEditor's own rule, both axes over the
// width), and the canvas is as wide as the split's side at scale 1. The Board's views are offered as far as they read without the Board's screen: Open
// (this canvas), Storyboard and Outline (the Board's own projections, read-only); the Walk and a book's pages stay on the Board's own screen. A drag on
// the empty canvas pans; Ctrl+wheel zooms about the pointer, the buttons about the middle; a plain wheel pans. The view, the pan and the zoom are never
// kept: they live while the split stands (the parent keys this component by the asset). The one exception is a trip through a chip to a tag's view
// (./fullTrip.ts), which hands them back, once, to the split it opens again.
//
// 2b, EDITING ON THE OPEN CANVAS. A press selects a card; a drag moves it (its group with it); the selected text card's corner handle resizes it, never
// below the Board's own minimum; a double-click on a text card opens the Board's own card editor (BoardCardPopup, `scoped`: the split's side stops keys at
// its edge, so the pop-up listens on its own dialog); a double-click on the empty canvas makes a card there, kept only once it has words (closed empty,
// it was never written - the Board's click-to-create rule); Delete asks the Board's own question and leaves a TOMBSTONE (stashDeletedBoxes, the Board's
// path); Ctrl+Z takes back the last move, resize, add or delete, and only what that changed (never words). The board is written
// only through saveBoardBoxes and stashDeletedBoxes, each act once at its end; the card editor's words are held for a moment and written on close, on
// the timer, on unmount and on the sign-out flush (registerFlush). Ink, link drags and Outline/Storyboard editing stay look-only, and a system board
// (getSystemKind) or a board in the Trash is look-only throughout. Every listener is this component's own element's: the page beside it never hears
// the canvas, and the canvas never hears the page or the card editor.

const SPLIT_VIEWS: BoardView[] = ['open', 'storyboard', 'outline'];
const VIEW_WORD: Record<string, 'boardViewCards' | 'boardViewStoryboard' | 'boardViewOutline'> = { open: 'boardViewCards', storyboard: 'boardViewStoryboard', outline: 'boardViewOutline' };   // the Board's own row's words
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;
const ZOOM_STEP = 1.25;       // a button press or a key
const WHEEL_RATE = 0.002;     // Ctrl+wheel: the scale changes by e^(-deltaY * rate)
// THE LEAST WIDTH THIS BOARD IS LAID OUT AT (Fable, Dec 23, 10:42 am: "Beside a Page on a laptop, lay the Board out no narrower than 1000. It opens at full size on her first Cards; she pans and zooms as today; Fit shows the whole of it").
// A laptop's side is about 417 wide, and a Card in it was 71: a word or two to a line. A Card keeps its place as a share of the width, so nothing saved changes. A side of 1000 or more is as it was.
const LEAST_W = 1000;
const TEXT_SAVE_MS = 600;     // the card editor's words reach the board this long after the last keystroke (and at once on close)
const UNDO_MAX = 50;
const DRAWN = new Set<Box['kind']>(['text', 'ink', 'page-pin']);
const noop = () => {};

const clampScale = (s: number): number => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, s));
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), Math.max(lo, hi));
// IN THE WORLD ROOM'S OWN COLUMN ON A WIDE SCREEN THE MAP'S SHEET FILLS IT (MAPS; Fable, Dec 24; POLISH's walk: "her Map's sheet ends short of its column, blank under it"). The column is taller than the sheet's
// 16:10, so the Map opens larger, as far as every Card and place of hers, and her ink, stays in view: nothing of hers is cut at the sides (VISUAL-B's walk). What height is left over is shared above and below.
// Null where there is no land, on a narrower screen, or where the sheet fills the column already. `wide`: the Board's width in the canvas's pixels.
const NAME_ROOM = 200;   // beside a Card's left edge, for a place's name
function fillingView(w: HTMLElement, wide: number, all: Box[], strokes: readonly { points: readonly { x: number }[] }[]): { s: number; x: number; y: number } | null {
  if (window.innerWidth < 1600 || !landRecord(all.find((b) => b.kind === 'board-meta')?.land)?.held) return null;
  const cards = all.filter((b) => DRAWN.has(b.kind)), s = w.clientWidth, h = w.clientHeight;
  const sheet = Math.max(wide / 1.6, ...cards.map((b) => (b.y + b.h) * wide)), whole = Math.min(1, s / wide);
  // both lists stand at the map's right (Nick, Dec 31), so the column can be wider than the sheet's own shape: then the whole of it stands in the middle, as large as the height allows (FIX: at 2560 it hung 119 px off the foot)
  if (sheet * whole > h + 2) { const z = clampScale(h / sheet); return { s: z, x: (s - wide * z) / 2, y: Math.max(0, (h - sheet * z) / 2) }; }
  if (sheet * whole >= h - 2) return null;
  const spans = cards.flatMap((b) => [b.x * wide - NAME_ROOM, Math.max((b.x + b.w) * wide, b.x * wide + NAME_ROOM)]).concat(strokes.flatMap((st) => st.points.map((p) => p.x * wide)));
  const left = Math.max(0, Math.min(wide, ...spans)), right = Math.min(wide, Math.max(0, ...spans)), hers = right > left;
  const z = clampScale(Math.max(whole, Math.min(h / sheet, hers ? s / (right - left) : h / sheet))), mid = hers ? (left + right) / 2 : wide / 2;
  return { s: z, x: wide * z > s ? clamp(s / 2 - mid * z, s - wide * z, 0) : (s - wide * z) / 2, y: Math.max(0, (h - sheet * z) / 2) };
}

// AND IN A LOW WINDOW EVERY PLACE STANDS IN SIGHT (NOMAD; Fable, Dec 26, 9:21 am: the World on an ordinary laptop). At its whole width two places of five stood under the Map's edge at 1366 x 625, and nothing said so.
// The Map opens as much smaller as they need, her ink with them, never under half its width's size; it stands in the middle. Null where all of it is in sight.
function wholeView(w: HTMLElement, wide: number, all: Box[], strokes: readonly { eraser?: boolean; points: readonly { y: number }[] }[]): { s: number; x: number; y: number } | null {
  const s = w.clientWidth, h = w.clientHeight, whole = Math.min(1, s / wide), foot = Math.max(0, ...all.filter((b) => DRAWN.has(b.kind)).map((b) => (b.y + b.h) * wide), ...strokes.flatMap((st) => (st.eraser ? [] : st.points.map((p) => p.y * wide))));
  if (h <= 0 || foot * whole <= h) return null;
  const z = clampScale(Math.max(whole / 2, h / (foot + 12)));
  return { s: z, x: (s - wide * z) / 2, y: 0 };
}

type Gesture =
  | { kind: 'pan'; id: number; x0: number; y0: number; px: number; py: number; moved: boolean }
  | { kind: 'move'; id: number; x0: number; y0: number; ids: string[]; moved: boolean }
  | { kind: 'resize'; id: number; x0: number; y0: number; box: string; from: Box; moved: boolean };
type Ghost = { kind: 'move'; ids: string[]; dx: number; dy: number } | { kind: 'resize'; box: string; x: number; y: number; w: number; h: number } | null;
// a step of the split's Undo: the cards before it, the ones it acted on, and what it did to them ('made': added; 'gone': took away; else the fields it changed)
type Step = { before: Box[]; ids: readonly string[]; did: readonly ('x' | 'y' | 'w' | 'h' | 'z' | 'color' | 'locked')[] | 'made' | 'gone'; /** an act that takes itself back */ back?: (now: Box[]) => Box[]; tick?: Ticked; map?: { undo: Done['undo']; gone: readonly string[] } };   // `map`: an act on the new map, which takes itself back

// `beside` and `onOpenCard` are the World room's (reorg/world/WorldRoom.tsx): no Card may cover its Map, so an opened Card stands in a side panel's place, and the room opens it itself. Beside a Page, both are absent.
export function SplitBoard({ entry, onTag, beside, onOpenCard, mapOnly, fills, quiet, plain }: { entry: JournalEntry; onTag: (tag: string, look: SplitLook) => void; beside?: { top: number; right: number; width: number }; mapOnly?: boolean; /** the World room's own column, not beside her Page */ fills?: boolean; quiet?: ReadonlySet<string>; /** today's drawing for now: a person's road stands on it */ plain?: boolean; onOpenCard?: (boxId: string) => void }) {
  const kinds = useBoardKinds();
  const { t } = useDeskLexicon();
  const toast = useActionToast();
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const id = entry.id;
  const stored = getJournalEntry(id);
  const cur = stored ?? entry;
  // a system board's cards are derived from elsewhere, and a board in the Trash is read, never edited: both stay look-only
  const editable = !!stored && !stored.deletedAt && !getSystemKind(stored);
  // `mapOnly` (the World room): a map is a map - the open canvas alone, its head saying only out, how large, and in
  const offered = viewsOf(kindOf(cur)).filter((v) => (mapOnly ? v === 'open' : SPLIT_VIEWS.includes(v)));
  const home = kinds ? openingViewOf(cur) : homeViewOf(cur);
  const [was] = useState(() => lookKept(id));
  useEffect(() => dropLook(), []);
  const [view, setView] = useState<BoardView>(was && offered.includes(was.view) ? was.view : offered.includes(home) ? home : 'open');
  // MAPS: a Map stands here as it does on its own Board (studio/atlas/gate.ts says where the new drawing is); what it cannot draw, and a Board that is only read, keep the canvas below
  const [tryLook, setTryLook] = useState<string | null>(null);   // a look she points at in the strip: shown, never saved
  const mapRef = useRef<HTMLDivElement>(null);
  const atlasShot = useRef<((bare?: boolean) => Promise<HTMLCanvasElement | null>) | null>(null);
  const mapBoxes = useMemo(() => liveBoxes(cur.boxes), [cur.boxes]), mapStrokes = useMemo(() => cur.strokes ?? [], [cur.strokes]);   // the same lists until the Board changes: the map is worked out again only then
  const mapRecord = landRecord(liveBoxes(cur.boxes).find((b) => b.kind === 'board-meta')?.land);
  const [cam, setCam] = useState(was?.cam ?? { s: 1, x: 0, y: 0 });
  const camRef = useRef(cam);
  camRef.current = cam;
  const rootRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<HTMLSpanElement>(null);   // what a press on the map gives her keys to
  const [side, setSide] = useState(0);              // how wide the view is
  const width = side > 0 ? Math.max(side, LEAST_W) : 0;   // and the Board in it
  const openedRef = useRef(!!was);                   // where it opens is worked out once; a look she comes back to is hers
  const theme = useTheme();
  const atlas = atlasOn() && !plain && view === 'open' && editable && (mapOnly || namedKindOf(cur) === 'map') && !sceneKind(mapRecord?.held) ? atlasLook(trueLook(tryLook ?? mapRecord?.look, theme)) : null;
  const inside = !plain && view === 'open' && editable && namedKindOf(cur) === 'inside', insideMeta = inside ? liveBoxes(cur.boxes ?? []).find((b) => b.kind === 'board-meta')?.inside : undefined;
  const tip = useIconTip();
  const gestureRef = useRef<Gesture | null>(null);
  const [panning, setPanning] = useState(false);
  const [ghost, setGhost] = useState<Ghost>(null);
  // the Card she came to write (Write This on a picture Card, reorg/cardJump.ts): lit, and in view
  const [wanted] = useState(() => takeCard(entry.id));
  const [selected, setSelected] = useState<string | null>(wanted);
  const notePen = useNotePen();
  const [popupId, setPopupId] = useState<string | null>(null);
  // the card a double-click on the empty canvas made: drawn, not written, until its first word
  const [fresh, setFresh] = useState<Box | null>(null);
  const freshRef = useRef<Box | null>(null);
  freshRef.current = fresh;
  const gonesRef = useRef<Box[]>([]);                    // what the new map put in the Trash here, for its Undo
  const madeRef = useRef<string | null>(null);          // the made card once written: closed empty, it goes again
  const textRef = useRef<{ id: string; text: string; changed: boolean } | null>(null);
  const textTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const undoRef = useRef<Step[]>([]);
  const fitRef = useRef<string | null>(null);

  const storedLive = (): Box[] => liveBoxes(getJournalEntry(id)?.boxes);
  const write = (next: Box[], restored?: string[]) => { saveBoardBoxes(id, next, restored); bump(); };
  // MAPS: her 2D or 3D and look, kept with the map
  const seeMap = async (choice: { view?: '3d' | null; look?: string | null }) => {
    const { seeLand } = await import('../../studio/map/looks/seeing');
    const next = seeLand(storedLive(), choice, new Date().toISOString(), generateId);
    if (next) write(next);
  };
  const pushUndo = (step: Step) => { undoRef.current.push(step); if (undoRef.current.length > UNDO_MAX) undoRef.current.shift(); };

  // the card editor's words, held: written onto the latest stored board, so a move made meanwhile is never undone by them
  const flushText = () => {
    if (textTimer.current) { clearTimeout(textTimer.current); textTimer.current = null; }
    const p = textRef.current;
    if (!p || !p.changed) return;
    p.changed = false;
    const all = storedLive();
    if (!all.some((b) => b.id === p.id && b.text !== p.text)) return;
    write(all.map((b) => (b.id === p.id ? withCardText(b, p.text) : b)));
  };
  const flushRef = useRef(flushText);
  flushRef.current = flushText;
  useEffect(() => {
    const unregister = registerFlush(() => flushRef.current());
    return () => { unregister(); flushRef.current(); };
  }, []);

  // her acts on the new map (MAPS), saved as the Board saves them, each one step of this side's Undo
  const putMap = (boxes: Box[], strokes: Stroke[], back: string[]) => {
    saveBoardBoxes(id, boxes, back);
    const latest = getJournalEntry(id), had = latest?.strokes ?? [];
    if (latest && (strokes.length !== had.length || strokes.some((x, i) => x !== had[i]))) patchJournalEntry(id, latest.text, { strokes });
    bump();
  };
  const keepMap = (done: Done) => {
    flushText();
    const acted = done.boxes, gone = acted.filter((b) => b.deletedAt);
    pushUndo({ before: storedLive(), ids: [], did: [], map: { undo: done.undo, gone: gone.map((b) => b.id) } });
    gonesRef.current = gone.concat(gonesRef.current);
    putMap(acted, done.strokes, []);
  };

  // the card editor's three doors, read through a ref: the pop-up keeps the callbacks it was mounted with
  const onText = (boxId: string, text: string) => {
    const f = freshRef.current;
    if (f && f.id === boxId) {
      if (!text.trim()) return;
      const before = storedLive();
      pushUndo({ before, ids: [f.id], did: 'made' });
      write([...before, withCardText(f, text)]);
      madeRef.current = f.id;
      freshRef.current = null;
      setFresh(null);
      textRef.current = { id: boxId, text, changed: false };
      return;
    }
    textRef.current = { id: boxId, text, changed: true };
    if (textTimer.current) clearTimeout(textTimer.current);
    textTimer.current = setTimeout(() => flushRef.current(), TEXT_SAVE_MS);
  };
  const onType = (boxId: string, patch: { fontFace?: StoredFace; fontSize?: number }) => {
    if (patch.fontFace) void ensureFaceLoaded(patch.fontFace.name);
    flushText();
    write(storedLive().map((b) => {
      if (b.id !== boxId) return b;
      const next = { ...b, ...patch };
      if ('fontFace' in patch && !patch.fontFace) delete next.fontFace;   // undefined CLEARS the face (the Board's rule)
      return next;
    }));
  };
  const onClosePopup = (boxId: string) => {
    const touched = !!textRef.current && textRef.current.id === boxId && (textRef.current.changed || madeRef.current === boxId);
    flushText();
    textRef.current = null;
    if (freshRef.current && freshRef.current.id === boxId) { freshRef.current = null; setFresh(null); setSelected(null); }   // never written: nothing to take back
    else if (madeRef.current === boxId) {
      const made = storedLive().find((b) => b.id === boxId);
      if (made && made.kind === 'text' && !(made.text ?? '').trim()) {   // made here and emptied again: it goes, and so does its undo step
        undoRef.current.pop();
        write(storedLive().filter((b) => b.id !== boxId));
        setSelected(null);
      } else if (touched) fitRef.current = boxId;
    } else if (touched) fitRef.current = boxId;
    madeRef.current = null;
    setPopupId(null);
    bump();
  };
  const popupRef = useRef({ onText, onType, onClosePopup });
  popupRef.current = { onText, onType, onClosePopup };

  // a card whose words changed grows to fit them (the Board fits a touched card the same way); never shrinks
  useLayoutEffect(() => {
    const boxId = fitRef.current;
    if (!boxId || width <= 0) return;
    fitRef.current = null;
    const el = canvasRef.current?.querySelector<HTMLElement>(`[data-split-box="${CSS.escape(boxId)}"]`);
    const b = storedLive().find((x) => x.id === boxId);
    if (!el || !b) return;
    const shape = drawnShape(b), aspect = shape && SHAPE_ASPECT[shape], face = el.querySelector<HTMLElement>(':scope > .board-text');
    if (shape && aspect && face) {   // NOMAD N3: a shape grows both ways, until every word is inside it
      const w = shapeWidthPx(face, shape, b.w * width, width) / width;
      if ((w - b.w) * width > MEASURE_TOLERANCE_PX) write(storedLive().map((x) => (x.id === boxId ? { ...x, w, h: w * aspect } : x)));
      return;
    }
    const px = naturalPx(el);
    if (px > b.h * width + MEASURE_TOLERANCE_PX) write(storedLive().map((x) => (x.id === boxId ? { ...x, h: Math.min(px / width, BOARD_MAX_Y - x.y) } : x)));
  });

  // A CARD HERE SHOWS ALL ITS WORDS (Fable, Dec 23, 10:04 am: "a Card there grows on the screen to show its words, as on the open Board, and nothing is saved"). This Board is about half as wide as in its own window and its words are the
  // same size, so a Card fitted to them there was cut here. A Card of words has its saved height as its least (60-board-cards.css lets it grow to its words, no measuring); a circle, a triangle and a hexagon in Nomad keep their
  // proportions, so how wide they must be is worked out here, once for each change of words, face, size or width. Kept on the screen alone: only an act of hers writes, as before.
  // IT GROWS INTO THE ROOM UNDER IT AND NO FURTHER (seen at 1366, where a Card is 71 px wide here and a long one stood word over word on the Card below): what still does not fit fades at its foot (data-cut), so she sees there is more.
  // split-cards-grow-dec23.mjs
  const [shown, setShown] = useState<{ wide: Record<string, number>; foot: number }>({ wide: {}, foot: 0 });
  const shapeSigs = useRef(new Map<string, string>());
  useEffect(() => {   // a face that arrives late makes the words another size: the shapes are worked out again
    const again = () => { shapeSigs.current.clear(); bump(); };
    document.fonts?.addEventListener('loadingdone', again);
    return () => document.fonts?.removeEventListener('loadingdone', again);
  }, []);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || view !== 'open' || gestureRef.current) return;
    const wide = { ...shown.wide };
    let foot = 0, changed = false;
    for (const el of canvas.querySelectorAll<HTMLElement>(':scope > .board-box')) {
      const boxId = el.getAttribute('data-split-box') ?? '', b = el.dataset.kind === 'text' ? storedLive().find((x) => x.id === boxId) : undefined;
      const shape = b && drawnShape(b), aspect = shape && SHAPE_ASPECT[shape], face = el.querySelector<HTMLElement>(':scope > .board-text');
      const sig = b && shape && aspect && face ? [shape, b.text, b.fontFace?.name, b.fontSize, b.w, width, theme].join('\u0000') : '';
      if (sig !== (shapeSigs.current.get(boxId) ?? '')) {
        shapeSigs.current.set(boxId, sig);
        const px = b && shape && face && sig ? shapeWidthPx(face, shape, b.w * width, width) : 0, was = wide[boxId] ?? 0;
        if (b && px > b.w * width + MEASURE_TOLERANCE_PX) wide[boxId] = px / width; else delete wide[boxId];
        if (Math.abs((wide[boxId] ?? 0) - was) * width > 1) changed = true;
      }
      foot = Math.max(foot, el.offsetTop + el.offsetHeight);
      if (el.dataset.grows !== undefined && face) el.toggleAttribute('data-cut', face.scrollHeight - face.clientHeight > MEASURE_TOLERANCE_PX);
    }
    if (changed || Math.abs(foot - shown.foot) > 1) setShown({ wide, foot });
  });

  // the canvas is as wide as the split's side (scale 1); a grip move re-measures it
  useLayoutEffect(() => {
    const w = wrapRef.current;
    if (!w) return;
    const measure = () => {
      const s = w.clientWidth, wide = Math.max(s, LEAST_W);
      if (s > 0 && !openedRef.current) {
        openedRef.current = true;
        // the World's map opens showing its whole width: a Map is read at a glance, and a narrower cell would cut its right-hand places off (VISUAL-B's walk, Dec 24)
        const ink = getJournalEntry(id)?.strokes ?? [], full = fills ? fillingView(w, wide, storedLive(), ink) ?? wholeView(w, wide, storedLive(), ink) : null;
        if (full) setCam(full);
        else if (wide > s && mapOnly) setCam({ s: clampScale(s / wide), x: 0, y: 0 });
        else if (wide > s) {   // it does not all show: where her first Card, the left-hand one of the top row, is not in view from the Board's own corner, it opens on that Card
          const cards = storedLive().filter((b) => DRAWN.has(b.kind)), top = cards.reduce<Box | null>((m, b) => (!m || b.y < m.y ? b : m), null);
          if (top) {
            const first = cards.filter((b) => b.y < top.y + top.h).reduce((m, b) => (b.x < m.x ? b : m), top);
            setCam({ s: 1, x: (first.x + first.w) * wide > s ? -clamp(first.x * wide - 12, 0, wide - s) : 0, y: top.y * wide > w.clientHeight * 0.6 ? -(top.y * wide - 12) : 0 });
          }
        }
      }
      setSide(s);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    return () => ro.disconnect();
  }, [view, !!atlas]);

  // zoom to `s` keeping the canvas point under (cx, cy) - the wrap's own coordinates - where it is
  const zoomAt = (s: number, cx: number, cy: number) => {
    const c = camRef.current;
    const next = clampScale(s);
    const ux = (cx - c.x) / c.s, uy = (cy - c.y) / c.s;
    setCam({ s: next, x: cx - ux * next, y: cy - uy * next });
  };
  const zoomMiddle = (factor: number) => {
    const w = wrapRef.current;
    if (!w) return;
    zoomAt(camRef.current.s * factor, w.clientWidth / 2, w.clientHeight / 2);
  };
  const fit = () => setCam({ s: width > 0 ? clampScale(side / width) : 1, x: 0, y: 0 });   // the whole of its width; 1 where the side is as wide as the Board

  // the wheel is listened to on the canvas's own element, not passive, so a Ctrl+wheel zooms the canvas and never the window
  useEffect(() => {
    const w = wrapRef.current;
    if (!w || view !== 'open') return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = w.getBoundingClientRect();
      if (e.ctrlKey) zoomAt(camRef.current.s * Math.exp(-e.deltaY * WHEEL_RATE), e.clientX - r.left, e.clientY - r.top);
      else setCam((c) => ({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }));
    };
    w.addEventListener('wheel', onWheel, { passive: false });
    return () => w.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, !!atlas]);

  const W = width;
  useEffect(() => {
    const b = wanted && W > 0 ? liveBoxes(cur.boxes ?? []).find((x) => x.id === wanted) : null, tall = wrapRef.current?.clientHeight ?? 0;
    if (!b || !tall) return;
    const low = (b.y + b.h) * W * cam.s + cam.y > tall || b.y * W * cam.s + cam.y < 0, left = b.x * W * cam.s, right = (b.x + b.w) * W * cam.s;
    // (on a laptop the Board is wider than its side: a picture at its right stood out of sight. It comes in just as far as it must)
    const x = right + cam.x > side ? Math.max(-(left - 12), side - right - 12) : left + cam.x < 0 ? -(left - 12) : cam.x;
    if (low || x !== cam.x) setCam((c) => ({ ...c, x: Math.min(0, x), ...(low ? { y: Math.min(0, 24 - b.y * W * c.s) } : {}) }));
  }, [W > 0]);   // eslint-disable-line react-hooks/exhaustive-deps -- once, when the canvas has its size
  // a drag's delta in board units (fractions of the width), the move kept inside the board for every card it carries
  const moveDelta = (ids: string[], dxPx: number, dyPx: number) => {
    const s = camRef.current.s;
    const all = storedLive().filter((b) => ids.includes(b.id));
    let dx = dxPx / (W * s), dy = dyPx / (W * s);
    dx = clamp(dx, Math.max(...all.map((b) => -roomOf(b).x)), Math.min(...all.map((b) => { const r = roomOf(b); return 1 - r.w - r.x; })));
    dy = clamp(dy, Math.max(...all.map((b) => -roomOf(b).y)), Math.min(...all.map((b) => BOARD_MAX_Y - lowestEdge(b))));
    return { dx, dy };
  };
  /** A Card as it stands here: her saved one, at the height (a shape's width too) it has grown to on the screen. A resize starts from it, so the corner stays under her hand. */
  const asShown = (b: Box): Box => {
    const el = canvasRef.current?.querySelector<HTMLElement>(`[data-split-box="${CSS.escape(b.id)}"]`);
    return !el || W <= 0 || b.kind !== 'text' ? b : { ...b, w: Math.max(b.w, shown.wide[b.id] ?? 0), h: Math.max(b.h, el.offsetHeight / W) };
  };
  const resizeTo = (b: Box, dxPx: number, dyPx: number) => {
    const s = camRef.current.s;
    if (drawnTurn(b) || drawnShape(b)) { const r = resizedAsDrawn(b, dxPx / (W * s), dyPx / (W * s), null); return { x: r.x, y: r.y, w: r.w, h: r.h }; }   // NOMAD N3: in its own axes, its far corner held
    return { x: b.x, y: b.y, w: clamp(b.w + dxPx / (W * s), MIN_TEXT_W, 1 - b.x), h: clamp(b.h + dyPx / (W * s), MIN_TEXT_H, BOARD_MAX_Y - b.y) };
  };

  // a press on a card selects it and may become its move (or, on the corner handle, its resize); a press on the empty canvas may become a pan
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !wrapRef.current?.contains(e.target as Node)) return;   // a press in the card editor (a portal) is the editor's
    const target = e.target as Element;
    const boxEl = target.closest?.('[data-split-box]');
    const start = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
    if (boxEl) {
      if (!editable) return;   // a look-only board leaves its cards alone
      const boxId = boxEl.getAttribute('data-split-box') ?? '';
      if (freshRef.current && freshRef.current.id === boxId) return;
      const all = storedLive();
      const b = all.find((x) => x.id === boxId);
      if (!b) return;
      setSelected(boxId);
      const group = looseOf(all, b.groupId ? groupMembers(all, b.groupId).map((x) => x.id) : [boxId]);
      if (isLocked(b)) { keysRef.current?.focus({ preventScroll: true }); e.preventDefault(); return; }   // it is chosen, and stays where it is
      gestureRef.current = target.closest('[data-split-resize]') ? { kind: 'resize', box: boxId, from: asShown(b), ...start } : { kind: 'move', ids: group, ...start };
    } else {
      gestureRef.current = { kind: 'pan', px: camRef.current.x, py: camRef.current.y, ...start };
      setPanning(true);
    }
    keysRef.current?.focus({ preventScroll: true });   // her keys, and no ring round the whole map: the ring is for the Tab key (MAPS, the walk, Dec 25)
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer tracks: the drag still reads its moves */ }
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    const dxPx = e.clientX - g.x0, dyPx = e.clientY - g.y0;
    if (!g.moved && Math.hypot(dxPx, dyPx) < (g.kind === 'pan' ? 1 : MOUSE_DRAG_THRESHOLD)) return;
    g.moved = true;
    if (g.kind === 'pan') setCam((c) => ({ ...c, x: g.px + dxPx, y: g.py + dyPx }));
    else if (g.kind === 'move') setGhost({ kind: 'move', ids: g.ids, ...moveDelta(g.ids, dxPx, dyPx) });
    else setGhost({ kind: 'resize', box: g.box, ...resizeTo(g.from, dxPx, dyPx) });
  };
  const openSign = (boxId: string) => {
    setSelected(boxId);
    if (onOpenCard) onOpenCard(boxId); else if (editable) setPopupId(boxId);
  };
  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    gestureRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    setGhost(null);
    if (g.kind === 'pan') { setPanning(false); if (!g.moved) setSelected(null); return; }
    // a place's sign is small: one press opens it (on her Board and in the room, part F); a drag moves it as any Card
    if (g.kind === 'move' && !g.moved && e.type !== 'pointercancel' && g.ids.length === 1 && wrapRef.current?.querySelector(`[data-split-box="${g.ids[0]}"][data-sign]`)) openSign(g.ids[0]);
    if (!g.moved || e.type === 'pointercancel') return;
    const dxPx = e.clientX - g.x0, dyPx = e.clientY - g.y0;
    flushText();
    const before = storedLive();
    if (g.kind === 'move') {
      const { dx, dy } = moveDelta(g.ids, dxPx, dyPx);
      if (dx === 0 && dy === 0) return;
      pushUndo({ before, ids: g.ids, did: ['x', 'y'] });
      write(before.map((b) => (g.ids.includes(b.id) ? { ...b, x: b.x + dx, y: b.y + dy } : b)));
    } else {
      const r = resizeTo(g.from, dxPx, dyPx);
      pushUndo({ before, ids: [g.box], did: before.some((b) => b.id === g.box && drawnTurn(b)) ? ['x', 'y', 'w', 'h'] : ['w', 'h'] });   // a turned Card is moved as it grows
      write(before.map((b) => (b.id === g.box ? { ...b, x: r.x, y: r.y, w: r.w, h: r.h } : b)));
    }
  };

  /** a Card made at this place on the Board, open to be written: kept only once it has words */
  const atlasSpot = useRef<((w: number, h: number) => { x: number; y: number }) | null>(null);   // the new map says where a new Card stands on its land (studio/atlas)
  const makeCard = (x: number, y: number) => {
    const all = storedLive(), nw = newCardW(all, W || LEAST_W);
    const box: Box = {
      id: generateId(), kind: 'text', text: '', w: nw, h: NEW_CARD_H, z: all.reduce((m, b) => Math.max(m, b.z), 0) + 1,
      x: clamp(x, 0, 1 - nw), y: clamp(y, 0, BOARD_MAX_Y - NEW_CARD_H),
    };
    freshRef.current = box;
    setFresh(box);
    setSelected(box.id);
    setPopupId(box.id);
  };

  // a double-click on a hand-typed text card opens the Board's own card editor; on the empty canvas it makes a card there
  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editable || view !== 'open' || !wrapRef.current?.contains(e.target as Node) || popupId) return;
    // WHAT IS UNDER THE POINTER, NOT e.target: the canvas holds the pointer from the press on, so the browser hands it the double-click even when
    // she double-clicked a card. Reading e.target took that for empty space and made a new, blank card over hers.
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (!hit || !wrapRef.current.contains(hit)) return;
    const boxEl = hit.closest('[data-split-box]');
    if (boxEl) {
      const b = storedLive().find((x) => x.id === boxEl.getAttribute('data-split-box'));
      if (b && b.kind === 'text' && !b.sourceEntryId) { setSelected(b.id); if (onOpenCard) onOpenCard(b.id); else setPopupId(b.id); }
      return;
    }
    const c = canvasRef.current;
    if (!c || W <= 0) return;
    const r = c.getBoundingClientRect(), s = camRef.current.s;
    makeCard((e.clientX - r.left) / (W * s), (e.clientY - r.top) / (W * s));
  };

  // never the whole list from before: what another road wrote since (a Page placed here, what another device did) stands (split-undo-keeps)
  const undo = () => {
    flushText();
    const step = undoRef.current.pop();
    if (!step) return;
    const { before, ids, did, tick, map } = step;
    if (map) {
      const now = storedLive();
      const r = map.undo({ boxes: now.concat(gonesRef.current.filter((g) => map.gone.includes(g.id) && !now.some((b) => b.id === g.id))), strokes: getJournalEntry(id)?.strokes ?? [] }, new Date().toISOString());
      putMap(r.boxes, r.strokes, [...map.gone]);
      return;
    }
    if (step.back) { const next = step.back(storedLive()), hidden = new Set((getJournalEntry(id)?.boxes ?? []).filter((b) => b.deletedAt).map((b) => b.id)); write(next, next.map((b) => b.id).filter((x) => hidden.has(x))); setSelected(null); return; }
    // an added card goes to the Trash, with whatever she has written on it since
    if (did === 'made') { stashDeletedBoxes(id, ids); setSelected(null); bump(); return; }
    const current = storedLive();
    const now = new Map(current.map((b) => [b.id, b]));
    const had = new Set(before.map((b) => b.id));
    // the cards a delete took are named to the save (it otherwise keeps a tombstone standing); a card still here keeps its words and face
    const restored = did === 'gone' ? ids.filter((x) => !now.has(x)) : [];
    const putBack = (box: Box, was: Box): Box => {
      if (typeof did === 'string' || !ids.includes(box.id)) return box;
      const out = { ...box };
      const o = out as unknown as Record<string, unknown>;
      for (const f of did) if (was[f] === undefined) delete o[f]; else o[f] = was[f];
      o.updatedAt = new Date().toISOString();
      return out;
    };
    const back = [
      ...before.filter((b) => now.has(b.id) || restored.includes(b.id)).map((b) => putBack(now.get(b.id) ?? b, b)),
      ...current.filter((b) => !had.has(b.id)),
    ];
    write(tick ? back.map((b) => (ids.includes(b.id) ? withCardText(b, untick(b.text ?? '', tick)) : b)) : back, restored);
    setSelected(null);
  };
  // T6: a press on a tick box, written onto the latest stored Board as one undo step
  const tickCard = (boxId: string, line: number) => {
    flushText();
    const all = storedLive();
    const had = all.find((b) => b.id === boxId)?.text ?? '';
    const after = toggleTick(had, line);
    if (after === had) return;
    pushUndo({ before: all, ids: [boxId], did: [], tick: tickedLine(after, line) });
    write(all.map((b) => (b.id === boxId ? withCardText(b, after) : b)));
  };
  // a chip is a door: her words in the card editor are written first, and the view, zoom and place go along for the way back
  const openTag = (tag: string) => { flushText(); onTag(tag, { view, cam: camRef.current }); };
  const removeSelected = (boxId: string) => {
    const all = storedLive();
    const b = all.find((x) => x.id === boxId);
    if (!b) return;
    const ids = looseOf(all, b.groupId ? groupMembers(all, b.groupId).map((x) => x.id) : [boxId]), also = otherBoards(id, b);
    if (!ids.length) { toast.show(t('noteLockedSay')); return; }
    requestDelete(() => {
      flushText();
      const before = storedLive();
      pushUndo({ before, ids, did: 'gone' });
      saveBoardBoxes(id, before);          // the Board's order: the card is in storage before it is stamped
      stashDeletedBoxes(id, ids);
      setSelected(null);
      bump();
      toast.show(`${t('toastCardDeleted')}  ·  Ctrl+Z`);
    }, also.length ? { note: t('sameTrashSay').replace('{name}', () => also.map((a) => a.name || t('noteThisBoard')).join(', ')) } : undefined);
  };
  // THE ONE LIST OF A NOTE, ON A BOARD BESIDE A PAGE TOO (Nick, Jan 1, 2027; BoardEditor openCardMenu has the whole of it): each line does here what it does on the Board itself
  const [pickFor, setPickFor] = useState<{ box: Box; el: HTMLElement; what: 'pages' | 'boards' } | null>(null);
  const takeOff = (boxId: string): void => {
    flushText(); const before = storedLive(), b = before.find((x) => x.id === boxId); if (!b || isLocked(b)) return;
    const off = before.filter((x) => x.id === boxId || (x.kind === 'connection' && (x.connA === boxId || x.connB === boxId))), pin = b.kind === 'page-pin', done = pin ? { left: null, back: () => {} } : takeOffBoard(id, b); if (!done) return;
    if (pin) write(before.filter((x) => !off.includes(x)));
    const again = new Map(off.map((x) => [x.id, generateId()]));
    pushUndo({ before, ids: [], did: [], back: (now) => { done.back(); return [...now, ...off.map((x) => ({ ...x, id: again.get(x.id)!, updatedAt: new Date().toISOString(), ...(x.connA ? { connA: again.get(x.connA) ?? x.connA } : {}), ...(x.connB ? { connB: again.get(x.connB) ?? x.connB } : {}) }))]; } });
    setSelected(null); bump();
    toast.show(`${pin ? t('pinOffDone') : done.left === null ? t('noteOffDone') : t('noteOffStill').replace('{name}', () => done.left || t('noteThisBoard'))}  ·  Ctrl+Z`);
  };
  const change = (ids: readonly string[], did: readonly ('z' | 'color' | 'locked')[], next: (all: Box[]) => Box[]): void => { flushText(); const before = storedLive(); pushUndo({ before, ids, did }); write(next(before)); };
  const putMade = (make: (b: Box, all: Box[], now: string) => Box, boxId: string): void => { flushText(); const before = storedLive(), b = before.find((x) => x.id === boxId); if (!b) return; const made = make(b, before, new Date().toISOString()); pushUndo({ before, ids: [], did: [], back: (now) => now.filter((x) => x.id !== made.id) }); write([...before, made]); setSelected(made.id); };
  const addToBoard = (box: Box, target: string): void => {
    flushText(); const before = storedLive(), now = before.find((b) => b.id === box.id); if (!now) return;
    const same = now.same ?? newSame(); if (!now.same) write(before.map((b) => (b.id === now.id ? { ...b, same, updatedAt: new Date().toISOString() } : b)));
    const made = putOnBoard(id, { ...now, same }, same, target); if (!made) return;
    pushUndo({ before, ids: [], did: [], back: (cur) => { made.back(); return now.same ? cur : cur.map((b) => { if (b.id !== now.id) return b; const { same: _s, ...rest } = b; void _s; return rest; }); } }); bump();
    toast.show(`${t('sameAlsoOn').replace('{name}', () => boardName(getJournalEntry(target)?.text ?? '', '') || t('noteThisBoard'))}  ·  Ctrl+Z`);
  };
  const onList = (e: React.MouseEvent<HTMLElement>): void => {
    const on = e.target as Element, el = on.closest<HTMLElement>('[data-split-box], [data-sb-card], [data-outline-row]');
    if (!el || !editable || popupId || on.closest('input, textarea, [contenteditable="true"]')) return;
    const boxId = el.dataset.splitBox ?? el.dataset.sbCard ?? el.dataset.outlineRow ?? '';
    if (listOf(boxId, el, e.clientX, e.clientY)) e.preventDefault();
  };
  const listOf = (boxId: string, el: HTMLElement, x0: number, y0: number): boolean => {
    const all = storedLive(), b = all.find((x) => x.id === boxId);
    if (!b) return false;
    setSelected(boxId);
    const top = all.reduce((m, x) => Math.max(m, x.z), 0) + 1, most = BOARD_MAX_Y - 0.02, shut = isLocked(b), words = b.kind === 'text' && !b.sourceEntryId, seqs = all.flatMap((x) => (x.seq !== undefined ? [x.seq] : [])), at = lies(all, [boxId]), lay = (way: Lay) => () => { const z = laid(storedLive(), [boxId], way); if (z.size) change([...z.keys()], ['z'], (L) => L.map((x) => (z.has(x.id) ? { ...x, z: z.get(x.id)!, updatedAt: new Date().toISOString() } : x))); };
    const items: ContextMenuItem[] = [
      ...(words ? [{ label: t('rowActOpen'), onSelect: () => { if (onOpenCard) onOpenCard(boxId); else setPopupId(boxId); } }] : []),
      { label: t('menuDuplicate'), group_: 'make', icon: 'copy', onSelect: () => putMade((x, L, now) => copyOf(x, generateId(), besideIt(x, L, most), top, now), boxId) },
      ...(words ? [{ label: t('menuDuplicateLike'), group_: 'make' as const, icon: 'blank' as const, onSelect: () => putMade((x, L, now) => blankLike(x, generateId(), besideIt(x, L, most), top, x.seq === undefined ? undefined : Math.max(...seqs) + 1, now), boxId) },
        { label: t('menuAddTo'), group_: 'make' as const, icon: 'add' as const, more: [{ label: t('addToPage'), group_: 'make' as const, icon: 'page' as const, onSelect: () => setPickFor({ box: b, el, what: 'pages' }) }, { label: t('addToBoard'), group_: 'make' as const, icon: 'board' as const, onSelect: () => setPickFor({ box: b, el, what: 'boards' }) }] }] : []),
      ...(words && !shut ? [{ ...colourPicks(t, isColourSlot(b.color) ? b.color : null, !b.color, (c) => change([boxId], ['color'], (L) => L.map((x) => { if (x.id !== boxId) return x; const { color: _c, ...rest } = x; void _c; return c ? { ...rest, color: c } : rest; }))), word: t('reorgColour'), icon: 'swatch' as const }] : []),
      ...(!shut && view === 'open' && !inside && !(at.front && at.back) ? [{ label: t('menuArrange'), group_: 'change' as const, icon: 'layers' as const, more: ([['front', 'layFront'], ['forward', 'layForward'], ['backward', 'layBackward'], ['back', 'layBack']] as const).map(([way, word]) => ({ label: t(word), group_: 'change' as const, icon: way, disabled: way === 'front' || way === 'forward' ? at.front : at.back, onSelect: lay(way) })) }] : []),
      ...(b.kind !== 'page-pin' ? [{ label: t(shut ? 'menuUnlock' : 'menuLock'), group_: 'change' as const, icon: shut ? 'unlock' as const : 'lock' as const, onSelect: () => change([boxId], ['locked'], (L) => withLock(L, [boxId], !shut, new Date().toISOString())) }] : []),
      ...(!shut && ((words && !b.deckStep && (b.text?.trim() || b.strokes?.length || b.file)) || b.kind === 'page-pin') ? [{ label: t('noteOff'), group_: 'trash' as const, icon: 'out' as const, onSelect: () => takeOff(boxId) }] : []),
      ...(!shut && b.kind !== 'page-pin' ? [{ label: t('ctxDelete'), onSelect: () => removeSelected(boxId) }] : []),
    ];
    openContextMenu(x0, y0, items);
    return true;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as Node;
    if (view !== 'open' || !rootRef.current?.contains(target)) return;   // the card editor's keys (a portal) are its own
    const inCanvas = !!wrapRef.current?.contains(target) || !!mapRef.current?.contains(target);
    const mod = e.ctrlKey || e.metaKey;
    if (inside) {   // the rooms have their own keys; Undo is the Board's
      if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z' && !(target as Element).closest?.('input, textarea, [contenteditable="true"]')) { e.preventDefault(); undo(); }
      return;
    }
    if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z') {
      if (inCanvas && editable) { e.preventDefault(); undo(); }
      return;
    }
    if (mod || e.altKey) return;
    if (inCanvas && e.key === 'Escape' && selected) { e.preventDefault(); setSelected(null); return; }
    if (inCanvas && !atlas && editable && selected && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); removeSelected(selected); return; }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomMiddle(ZOOM_STEP); }
    else if (e.key === '-') { e.preventDefault(); zoomMiddle(1 / ZOOM_STEP); }
    else if (e.key === '0') { e.preventDefault(); fit(); }
  };

  const boxes = liveBoxes(cur.boxes);
  const pending = textRef.current;
  const drawn = boxes.filter((b) => DRAWN.has(b.kind)).concat(fresh ? [fresh] : []).map((b) => {
    let x = b;
    if (pending && pending.id === b.id) x = withCardText(x, pending.text);
    const shape = drawnShape(b), aspect = shape && SHAPE_ASPECT[shape];
    if (aspect && shown.wide[b.id]) x = keptOnBoard({ ...x, w: shown.wide[b.id], h: shown.wide[b.id] * aspect }, BOARD_MAX_Y);
    if (ghost && ghost.kind === 'move' && ghost.ids.includes(b.id)) x = { ...x, x: b.x + ghost.dx, y: b.y + ghost.dy };
    if (ghost && ghost.kind === 'resize' && ghost.box === b.id) x = { ...x, x: ghost.x, y: ghost.y, w: ghost.w, h: ghost.h };
    return x;
  });
  /** How tall a Card may stand here: to 8 px over the next Card under it, never less than her own height for it. */
  const roomUnder = (b: Box): number => Math.max(b.h * W, Math.min(...drawn.filter((q) => q.id !== b.id && q.x < b.x + b.w && b.x < q.x + q.w && q.y >= b.y + b.h - 0.002).map((q) => (q.y - b.y) * W - 8), Infinity));
  // VISUAL 1a.3: the Board's own drawing is shown here too (read only), and the canvas reaches its lowest line
  const ownInk = cur.strokes ?? [];
  const inkFoot = ownInk.reduce((m, s) => (s.eraser ? m : s.points.reduce((n, p) => Math.max(n, p.y), m)), 0) * W;
  // a Map Board's kept land lies under her Cards here as on the Board itself (studio/map)
  const kept = landRecord(boxes.find((b) => b.kind === 'board-meta')?.land), land = kept && sceneKind(kept.held) ? { ...kept, view: undefined } : kept;   // a star chart or a town is flat (MAPS)
  const onLand = land?.held ? planPlaces(boxes, W, cam.s, lookInForce(tryLook ?? land?.look, theme)) : null;
  // (a land is a sheet with its own edge: with nothing of hers below it, the Board ends where the land does and no strip of paper shows under it)
  const foot = Math.max(inkFoot, shown.foot, ...drawn.map((b) => lowestEdge(b) * W)) + 24;
  const H = land?.held ? Math.max(W / 1.6, foot) : Math.max(W * 0.6 + 24, foot);
  const label = (b: Box): string => {
    if (b.kind === 'page-pin') {
      const e = b.entryId ? getJournalEntryIncludingDeleted(b.entryId) : null;
      return e ? (ownName(e) || notecardExcerpt(e.text ?? '').title || t('boardThreadUntitled')) : t('boardThreadUntitled');
    }
    return notecardExcerpt(b.text ?? '').title || t('boardThreadUntitled');
  };
  const scaleMark = String(Math.round(cam.s * 1000) / 1000);
  // a Map drawn small: a place's name is never under 11 px on her screen, and under half size its second line is out (Fable, Dec 26, 3:43 pm; styles/60-board-cards.css). On a drawn land the signs keep their own size (PlaceSign)
  const names = (mapOnly || namedKindOf(cur) === 'map') && cam.s < 1 ? (cam.s < 0.5 ? 'far' : 'near') : undefined;
  const panMark = `${Math.round(cam.x) || 0},${Math.round(cam.y) || 0}`;
  const popupBox = popupId ? drawn.find((b) => b.id === popupId) ?? null : null;
  // A NOTE OPENED HERE HAS ITS OWN WINDOW, AS ON THE BOARD (components/board/NoteWindow.tsx). One just made is not in storage until it has words, so what is changed on it waits for them
  const inStore = (boxId: string): boolean => storedLive().some((b) => b.id === boxId);
  const patchNote = (boxId: string, p: Partial<Box>): void => { flushText(); if (!inStore(boxId)) return; write(storedLive().map((b) => { if (b.id !== boxId) return b; const next = { ...b, ...p, updatedAt: new Date().toISOString() }; for (const k of Object.keys(p) as (keyof Box)[]) if (p[k] === undefined) delete next[k]; return next; })); };
  const noteHere: NoteBits | undefined = popupBox && popupBox.kind === 'text' && !popupBox.sourceEntryId ? {
    ...notePen, box: popupBox, boardId: id, named: !!popupBox.deckStep || (!!popupBox.cardKind && !!faceKind(boxes, popupBox)), where: boardName(getJournalEntry(id)?.text ?? '', '') || t('noteThisBoard'),
    isNow: noteIsNow(boxes, popupBox, t), kinds: ownKinds(boxes, t), sizeNow: undefined, onWords: (text, head) => { popupRef.current.onText(popupBox.id, text); if (head && popupBox.head !== head) patchNote(popupBox.id, { head }); },
    acts: {
      is: (what) => { flushText(); if (inStore(popupBox.id)) write(withNoteIs(storedLive(), popupBox.id, what, t, new Date().toISOString())); }, size: () => undefined,
      color: (c) => patchNote(popupBox.id, { color: c ?? undefined }), set: (p) => patchNote(popupBox.id, p), strokes: (next) => patchNote(popupBox.id, { strokes: next.length ? next : undefined }),
      ...(popupBox.deckStep ? {} : { off: () => { const off = popupBox.id; popupRef.current.onClosePopup(off); takeOff(off); } }),
      ...(popupBox.locked ? { unlock: () => change([popupBox.id], ['locked'], (L) => withLock(L, [popupBox.id], false, new Date().toISOString())) } : {}),
      remove: () => { const gone = popupBox.id; popupRef.current.onClosePopup(gone); setSelected(gone); removeSelected(gone); },
    },
  } : undefined;

  return (
    <div ref={rootRef} className="wz-split-board" onContextMenu={onList} data-split-board="" data-view={view} data-scale={scaleMark} data-pan={panMark} data-editable={editable ? 'true' : undefined} onKeyDown={onKeyDown}>
      {pickFor && <GraftPicker mode={pickFor.what} title={t(pickFor.what === 'pages' ? 'menuConnectPage' : 'addToBoardHead')} subject={{ entryId: id, boxId: pickFor.box.id }} boxes={storedLive()} anchor={pickFor.el} cameFrom={null} onClose={() => setPickFor(null)} onPicked={bump}
        {...(pickFor.what === 'boards' ? { stands: (boardId: string) => !canStandOn(storedLive().find((b) => b.id === pickFor.box.id) ?? pickFor.box, boardId), onBoard: (boardId: string) => { const at = pickFor.box; setPickFor(null); addToBoard(at, boardId); } } : {})} />}
      <div className="wz-split-board-bar">
        {/* the Board's own icons, in its order, dressed as they are over the Board (Fable, Dec 23, 1:11 pm); they were words in boxes */}
        {!mapOnly && <div className="wz-split-board-views show-as" data-split-views="" role="group" aria-label={t('reorgSplitViews')}>
          {offered.map((v) => (
            <button key={v} type="button" className="show-as-btn" data-split-view={v} aria-pressed={view === v ? 'true' : 'false'} {...tip.names(t(VIEW_WORD[v]))} onClick={() => { tip.hide(); setView(v); }}><ViewIcon view={v} /></button>
          ))}
        </div>}
        {view === 'open' && !atlas && !inside && (
          <div className="wz-split-board-zoom" role="group">
            <button type="button" data-split-zoom="out" aria-label={t('reorgSplitZoomOut')} title={t('reorgSplitZoomOut')} disabled={cam.s <= ZOOM_MIN} onClick={() => zoomMiddle(1 / ZOOM_STEP)}>−</button>
            {mapOnly ? <span className="wz-split-board-scale" data-split-scale="">{Math.round(cam.s * 100)}%</span> : <button type="button" data-split-zoom="fit" onClick={fit}>{t('reorgSplitZoomFit')}</button>}
            <button type="button" data-split-zoom="in" aria-label={t('reorgSplitZoomIn')} title={t('reorgSplitZoomIn')} disabled={cam.s >= ZOOM_MAX} onClick={() => zoomMiddle(ZOOM_STEP)}>+</button>
          </div>
        )}
        {view === 'open' && editable && land?.held ? <Suspense fallback={null}><MapLooks held={land.held} cover={(land as { cover?: string }).cover} view={land.view} look={land.look} mapOf={() => (atlas ? mapRef.current : wrapRef.current)} onSee={(choice) => { void seeMap(choice); }} onTry={setTryLook} made={() => ({ name: boardName(cur.text, ''), boxes: liveBoxes(cur.boxes), strokes: cur.strokes ?? [], ...(atlas && atlasShot.current ? { atlas: atlasShot.current } : {}) })} /></Suspense> : null}
      </div>
      {atlas ? (
        <div ref={mapRef} className="wz-split-board-wrap wz-split-atlas" data-split-atlas="">
          <Suspense fallback={null}><Atlas key={id} board={id} scoped room={mapOnly} quiet={quiet} own={atlas === atlasLook(trueLook(undefined, theme))} boxes={mapBoxes} strokes={mapStrokes} now={() => ({ boxes: storedLive(), strokes: getJournalEntry(id)?.strokes ?? [] })} keep={keepMap} look={atlas} view={mapRecord?.view ?? '2d'}
            night={!!darkSheetInk(mapRef.current)} open={openSign} undo={undo} canUndo={undoRef.current.length > 0} busy={!!popupId} newCard={() => { const at = atlasSpot.current?.(newCardW(storedLive(), W || LEAST_W), NEW_CARD_H); makeCard(at?.x ?? 0.42, at?.y ?? 0.2); }} spot={atlasSpot} pinName={(entryId) => boardName(getJournalEntry(entryId)?.text ?? '', '')} zTop={1}
            title={boardName(cur.text ?? '', '')} flat={false} onSheet={noop} onPicture={(make) => { atlasShot.current = make; }}
            rename={(next) => { const live = getJournalEntry(id), name = next.trim(); if (live && name && name !== fullBoardName(live.text, '')) { patchJournalEntry(id, name, {}); bump(); } }} /></Suspense>
        </div>
      ) : inside ? (
        <div className="wz-split-board-wrap wz-split-inside" data-split-inside="">
          <Suspense fallback={null}><InsideView key={id} boxes={boxes} of={(insideMeta?.of as InsideKind | undefined) ?? null} view={insideMeta?.view ?? '2d'} theme={theme} night={!!darkSheetInk(rootRef.current)} busy={!!popupId} newId={generateId} zTop={1}
            keep={(next, back) => { flushText(); pushUndo({ before: storedLive(), ids: [], did: [], back }); write(next); }}
            see={(w) => write(storedLive().map((b) => (b.kind === 'board-meta' ? { ...b, inside: { of: w.of ?? b.inside?.of ?? 'house', ...((w.view ?? (b.inside?.view ? '3d' : '2d')) === '3d' ? { view: '3d' as const } : {}) }, updatedAt: new Date().toISOString() } : b)))}
            open={(boxId) => { setSelected(boxId); if (onOpenCard) onOpenCard(boxId); else setPopupId(boxId); }} menu={(boxId, x, y) => { const el = rootRef.current?.querySelector<HTMLElement>(`[data-ins-room="${CSS.escape(boxId)}"]`) ?? rootRef.current; if (el) listOf(boxId, el, x, y); }} /></Suspense>
        </div>
      ) : view === 'open' ? (
        <div ref={wrapRef} className="wz-split-board-wrap" data-split-board-wrap="" data-panning={panning ? 'true' : undefined} tabIndex={0}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onDoubleClick={onDoubleClick}>
          <span ref={keysRef} tabIndex={-1} data-split-keys="" style={{ position: 'absolute', outline: 'none' }} />
          {drawn.length === 0&& ownInk.length === 0 && !mapOnly && !land?.held && <p className="wz-split-board-empty">{t('reorgSplitBoardEmpty')}</p>}
          {W > 0 && (
            <div ref={canvasRef} className="wz-split-board-canvas board-canvas" data-split-board-canvas="" data-card-sizes="" data-names={names}
              style={{ ...(names ? { '--wz-name-least': `${(11 / cam.s).toFixed(2)}px` } as object : {}), width: W, height: H, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, ...cardSizeVars(theme, W) }}>
              {land?.held ? <Suspense fallback={null}><MapLand held={land.held} cover={(land as { cover?: string }).cover} width={W} view={land.view} look={tryLook ?? land.look} trying={tryLook !== null} title={boardName(cur.text ?? '', '')} keep={drawn.filter((b) => b.kind === 'text' || b.kind === 'page-pin')} /></Suspense> : null}
              {drawn.map((box) => {
                const place = onLand?.get(box.id), sign = place?.sign;
                if (place && sign) return (
                  <div key={box.id} className={`board-box wz-place${selected === box.id ? ' is-selected' : ''}`} data-split-box={box.id} data-kind={box.kind} data-sign={sign.kind}
                    data-quiet={quiet?.has(box.id) ? '' : undefined} data-selected={selected === box.id ? 'true' : undefined} tabIndex={0} role="button" aria-label={sign.size ? `${sign.name}, ${sign.size}` : sign.name}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); openSign(box.id); } }}
                    style={{ position: 'absolute', ...signBox(sign, box, W, cam.s), zIndex: box.z }}>
                    <Suspense fallback={null}><PlaceSign place={place} zoom={cam.s} look={lookInForce(tryLook ?? land?.look, theme)} view={land?.view} /></Suspense>
                  </div>
                );
                const look = cardLook(box), grows = box.kind === 'text' && !look.shape; return (
                <div key={box.id} className={`board-box${selected === box.id ? ' is-selected' : ''}`} data-split-box={box.id} data-kind={box.kind} data-bare={box.bare ? '' : undefined} data-locked={box.locked ? '' : undefined} data-quiet={quiet?.has(box.id) ? '' : undefined}
                  data-selected={selected === box.id ? 'true' : undefined} data-grows={grows ? '' : undefined} {...look.marks}
                  style={{ position: 'absolute', left: box.x * W, top: box.y * W, width: box.w * W, height: grows ? undefined : box.h * W, minHeight: grows ? box.h * W : undefined, maxHeight: grows ? roomUnder(box) : undefined, zIndex: box.z, ...look.style }}>
                  {look.shape && <CardLines shape={look.shape} w={box.w * W} h={box.h * W} />}
                  {box.locked && <span className="wz-note-lock" title={t('noteLocked')} role="img" aria-label={t('noteLocked')}><MenuIcon name="lock" /></span>}
                  {box.kind === 'ink' ? <BoardInkBox box={box} pageWidthPx={W} />
                    : box.kind === 'page-pin' ? <BoardPinBox box={box} />
                    : <BoardTextBox boxId={box.id} named={namedKindOf(cur) === 'map' || (!!box.cardKind && !!faceKind(liveBoxes(cur.boxes ?? []), box))} initialText={box.text ?? ''} head={box.head} footOff={box.footOff} textMarks={box.textMarks} file={box.file} measureRef={noop} sourceEntryId={box.sourceEntryId} talk={box.talk}
                        typeStyle={cardTypeStyle(box.fontFace, box.fontSize)} prompt={greyToShow(box)}
                        onTick={editable && !box.sourceEntryId ? (line) => tickCard(box.id, line) : undefined} onTag={openTag} />}
                  {editable && selected === box.id && box.kind === 'text' && !box.groupId && !(fresh && fresh.id === box.id) && <div className="wz-split-handle" data-split-resize="" aria-hidden="true" />}
                </div>
              ); })}
              {ownInk.length > 0 && <BoardOwnInk strokes={ownInk} width={W} height={H} look={lookInForce(tryLook ?? land?.look, theme)} />}
            </div>
          )}
        </div>
      ) : (
        <div className="wz-split-board-list">
          {view === 'storyboard'
            ? <StoryboardProjection boxes={boxes} setBoxes={noop} labelFor={label} onEditText={noop} readOnly />
            : <OutlineProjection boxes={boxes} setBoxes={noop} labelFor={label} onEditText={noop} readOnly />}
        </div>
      )}
      {popupBox && view === 'open' && (
        <CardBox key={popupBox.id} scoped beside={beside} note={beside ? undefined : noteHere} talk={popupBox.talk} tagCard={popupBox.kind === 'text' && !popupBox.sourceEntryId ? { boardId: id, boxId: popupBox.id } : undefined} initialText={popupBox.text ?? ''} prompt={promptToShow({ ...popupBox, text: '' }) ?? undefined} whole={!popupBox.deckStep}
          fontFace={popupBox.fontFace} fontSize={popupBox.fontSize}
          onCommit={(text) => popupRef.current.onText(popupBox.id, text)}
          onType={(patch) => popupRef.current.onType(popupBox.id, patch)}
          onClose={() => popupRef.current.onClosePopup(popupBox.id)} />
      )}
      {toast.node}
      {tip.node}
    </div>
  );
}
