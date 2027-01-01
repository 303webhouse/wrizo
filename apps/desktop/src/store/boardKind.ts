import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';

// board kinds and home views, pure: a Board or a Book; a Deck is a Board whose home view is the Walk; the Journal's kind is derived, never stored; no field = a Board opening in Open (no migration); the door chooses [boardKind §1]

export type BoardKind = 'board' | 'book';
export type BoardView = 'open' | 'storyboard' | 'outline' | 'walk' | 'flip' | 'thumbnails' | 'table' | 'chart' | 'web' | 'time';   // 'time': her events along a line (reorg/timeline/), offered by the screen alone; 'web' (VISUAL-B, Dec 24: her Cards and their ties, studio/web/), offered by the screen alone like the two before it. 'table' and 'chart' (the People chart) are offered by the screen alone (reorg/CardTable.tsx): never a home view, never saved on a Board

export const BOARD_VIEWS: BoardView[] = ['open', 'storyboard', 'outline', 'walk'];
// a Book's views: Flip and Thumbnails, and Open (the Journal's own canvas of page-pins stays reachable); its home view stays Flip [boardKind §2]
export const BOOK_VIEWS: BoardView[] = ['flip', 'thumbnails', 'open'];

type EntryLike = { boxes?: Box[] | null } | null | undefined;
const metaOf = (entry: EntryLike): Box | undefined => liveBoxes(entry?.boxes).find((b) => b.kind === 'board-meta');

/** The kind of a board entry: the Journal is a Book (derived from its systemKind); a stored 'book' is a Book; everything else - including a board with no field at all - is a Board. */
export function kindOf(entry: EntryLike): BoardKind {
  const m = metaOf(entry);
  if (m?.systemKind === 'journal') return 'book';
  return m?.boardKind === 'book' ? 'book' : 'board';
}

export function viewsOf(kind: BoardKind): BoardView[] {
  return kind === 'book' ? BOOK_VIEWS : BOARD_VIEWS;
}

/** The view a board opens in before the writer has chosen one on this device. A value the kind does not have (or junk from an older / newer client) falls back to the kind's own default. */
export function homeViewOf(entry: EntryLike): BoardView {
  const kind = kindOf(entry);
  // HARNESS ONLY (the __wrizoNoLanding / __wrizoNoBootstrap precedent: the harness server's index.html carries the flag, scripts/runtime-verify.mjs): ~15 older harnesses reach the Journal's board by its canvas, which W1 moved behind Flip.
  // They get the canvas as the Book's home unless WS_KEEP_BOOK=1 (the W1 harnesses, which test Flip itself). A real writer's page never carries the flag.
  const harnessBook: BoardView | null = typeof window !== 'undefined' && (window as unknown as { __wrizoBookHome?: string }).__wrizoBookHome === 'open' ? 'open' : null;
  const kindDefault: BoardView = kind === 'book' ? (harnessBook ?? 'flip') : 'open';
  const hv = metaOf(entry)?.homeView;
  return hv !== undefined && viewsOf(kind).includes(hv) ? hv : kindDefault;
}

/** A Deck is a Board whose home view is the Walk. */
export function isDeck(entry: EntryLike): boolean {
  return kindOf(entry) === 'board' && homeViewOf(entry) === 'walk';
}

/** The thumbnail a listing draws: a Board is wide, a Deck a short stack of three, a Book tall. */
export function thumbKind(entry: EntryLike): 'board' | 'deck' | 'book' {
  if (kindOf(entry) === 'book') return 'book';
  return isDeck(entry) ? 'deck' : 'board';
}

const stampNow = () => ({ updatedAt: new Date().toISOString() });

// THE KINDS SHE CHOOSES (step 4 S1, behind ?plans=1): further values of the same `boardKind`. Blank is no value at all; a value this copy does not know reads as Blank and is kept until she chooses another kind [boardKind §3]
export type NamedKind = 'plan' | 'world' | 'map' | 'inside' | 'storyboard' | 'sources' | 'blank' | 'series-plan';
export const NAMED_KINDS: readonly NamedKind[] = ['plan', 'world', 'map', 'inside', 'storyboard', 'sources', 'blank'];
export function namedKindOf(entry: EntryLike): NamedKind {
  const v: string | undefined = metaOf(entry)?.boardKind;
  // the Project's series Plan (S5) is a kind a Board can be, never one of New Board's six
  return v && (v === 'series-plan' || (NAMED_KINDS as readonly string[]).includes(v)) ? (v as NamedKind) : 'blank';
}

/** The view a kind opens in. A kind with none here (World, Sources, Blank) opens the Board as it did. */
export const KIND_VIEW: Readonly<Partial<Record<NamedKind, BoardView>>> = { plan: 'outline', storyboard: 'storyboard', map: 'open', inside: 'open', 'series-plan': 'outline' };

/** homeViewOf with the kinds on: a home view the Board keeps wins, then the kind's own view, then the Board's default. */
export function openingViewOf(entry: EntryLike): BoardView {
  const own = kindOf(entry) === 'board' && metaOf(entry)?.homeView === undefined ? KIND_VIEW[namedKindOf(entry)] : undefined;
  return own ?? homeViewOf(entry);
}

const DOORS = {
  'new-board': { boardKind: 'board', homeView: 'open' },
  preset: { boardKind: 'board', homeView: 'walk' },
  'new-journal': { boardKind: 'book', homeView: 'flip' },
} as const;
/** What each door makes - the door chooses, never a picker. */
export function doorHome(door: keyof typeof DOORS): { boardKind: BoardKind; homeView: Exclude<BoardView, 'table' | 'chart' | 'web' | 'time'> } {
  const d = DOORS[door];
  return { boardKind: d.boardKind, homeView: d.homeView };
}

/**
 * Write (or clear, with null) the board's home view on its board-meta box. Returns the SAME array when nothing changes; keeps every other board-meta field (canvas size, lanes, footerOn, systemKind...);
 * creates the board-meta box only when there is none and a view is being set. It STAMPS board-meta.updatedAt: the board-level merge (store/boxTombstones mergeBoxLists) picks the greater `updatedAt` per box,
 * so a newer homeView wins a merge by its own stamp, not by a tie going to whichever side won the entry. It never writes `boardKind` (the Journal's is derived; nothing else is a Book yet).
 */
export function withHomeView(boxes: Box[], view: Exclude<BoardView, 'table' | 'chart' | 'web' | 'time'> | null, newId: () => string): Box[] {
  const existing = boxes.find((b) => b.kind === 'board-meta');
  if (!existing) {
    if (view === null) return boxes;
    return [...boxes, { id: newId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: view, ...stampNow() }];
  }
  if ((existing.homeView ?? null) === view) return boxes;
  const { homeView: _drop, ...rest } = existing;
  void _drop;
  const next: Box = view === null ? { ...rest, ...stampNow() } : { ...existing, homeView: view, ...stampNow() };
  return boxes.map((b) => (b === existing ? next : b));
}

/** Write the kind she chose on board-meta, stamped like withHomeView. The SAME array when it is the kind already shown. A kind with a view of its own clears a kept home view, so the Board opens the new way; no Card is touched. */
export function withNamedKind(boxes: Box[], kind: NamedKind, newId: () => string): Box[] {
  if (namedKindOf({ boxes }) === kind) return boxes;
  const value = kind === 'blank' ? undefined : kind;
  const existing = boxes.find((b) => b.kind === 'board-meta');
  if (!existing) return value ? [...boxes, { id: newId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: value, ...stampNow() }] : boxes;
  const next: Box = { ...existing, ...stampNow() };
  if (value) next.boardKind = value; else delete next.boardKind;
  if (KIND_VIEW[kind]) delete next.homeView;
  return boxes.map((b) => (b === existing ? next : b));
}
