// ZOOMING OUT PAST THE BOARD: WHAT IS SHOWN (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md). Reads what is in memory, nothing else: no request, no count, nothing written.
// A Project's Boards and Pages in the rail's own order (reorg/railData.ts listOf); what is in no Project stands as one tile of its own, under the rail's word for it. The Trash is never here.
import { liveBoxes } from '../../store/boxTombstones';
import { boardName, firstPlainLine } from '../../store/entryText';
import { graftsOf } from '../../store/grafts';
import { getJournalEntry } from '../../store/persistence';
import { listOf, projectOfEntry, railProjects, unfiledMembers, type RailDoc } from '../../reorg/railData';
import { colorHex, isColourSlot } from '../../reorg/colourSlots';
import type { Box, JournalEntry } from '../../types';

export const NONE = 'unfiled';

export interface Block { x: number; y: number; w: number; h: number; colour: string | null }
export interface BoardTile { id: string; name: string; blocks: Block[]; land: { held: string; look?: string; view?: '3d' } | null }
export interface PageTile { id: string; name: string; length: number; script: boolean }
export interface Sheet { place: string; name: string; boards: BoardTile[]; pages: PageTile[]; /** [page id, board id] she has connected */ links: [string, string][] }

const colourOf = (v: unknown): string | null => colorHex(v) ?? (isColourSlot(v) ? `var(--reorg-tag-${v}-fill, var(--text-mid))` : null);

function boardTile(e: JournalEntry, untitled: string): BoardTile {
  const boxes = liveBoxes(e.boxes);
  const land = boxes.find((b) => b.kind === 'board-meta' && b.land?.held)?.land ?? null;
  return {
    id: e.id, name: boardName(e.text, untitled), land: land ? { held: land.held, ...(land.look ? { look: land.look } : {}), ...(land.view ? { view: land.view } : {}) } : null,
    blocks: boxes.filter((b: Box) => b.kind === 'text' || b.kind === 'page-pin').map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, colour: colourOf(b.color) })),
  };
}

const pageTile = (d: RailDoc, untitled: string): PageTile => ({
  id: d.parts[0]!.id,
  name: d.set?.title || (d.parts[0]!.pageSettings as { name?: string } | null | undefined)?.name?.trim() || firstPlainLine(d.parts[0]!.text ?? '') || untitled,
  length: d.parts.reduce((n, p) => n + (p.text?.length ?? 0), 0),
  script: d.parts[0]!.pageType === 'script',
});

/** A Page and a Board she has connected: the Board is the Page's own, or one of its Sections holds a connection to it or to a Card on it. */
function linked(d: RailDoc, boards: ReadonlySet<string>): string[] {
  const out = new Set(d.boards.map((b) => b.id));
  for (const part of d.parts) { const g = graftsOf({ entryId: part.id }); for (const r of [...g.Boards, ...g.Cards]) out.add(r.entryId); }
  return [...out].filter((id) => boards.has(id));
}

/** The Project a Board sits in, or "no Project". */
export function placeOf(boardId: string): string {
  const e = getJournalEntry(boardId);
  return (e && projectOfEntry(e)) || NONE;
}

export function sheetOf(place: string, words: { untitled: string; none: string }): Sheet {
  const list = place === NONE ? null : listOf(place);
  const loose = place === NONE ? unfiledMembers() : [];
  const docs: RailDoc[] = list ? list.docs : loose.filter((e) => e.pageType !== 'board').map((p) => ({ set: null, parts: [p], boards: [] }));
  const boards = list ? [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)] : loose.filter((e) => e.pageType === 'board');
  const ids = new Set(boards.map((b) => b.id));
  return {
    place, name: place === NONE ? words.none : railProjects('').find((p) => p.id === place)?.name ?? words.untitled,
    boards: boards.map((b) => boardTile(b, words.untitled)), pages: docs.filter((d) => d.parts.length).map((d) => pageTile(d, words.untitled)),
    links: docs.flatMap((d) => (d.parts.length ? linked(d, ids).map((b): [string, string] => [d.parts[0]!.id, b]) : [])),
  };
}

/** Every Project in her order, and last what is in none, where there is anything. */
export function allSheets(words: { untitled: string; none: string }): Sheet[] {
  const all = railProjects('').map((p) => sheetOf(p.id, words));
  const none = sheetOf(NONE, words);
  return none.boards.length || none.pages.length ? [...all, none] : all;
}
