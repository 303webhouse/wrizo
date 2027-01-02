// ZOOMING OUT PAST THE BOARD: WHAT IS SHOWN (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md). Reads what is in memory, nothing else: no request, no count, nothing written.
// A Project's Boards and Pages in the rail's own order (reorg/railData.ts listOf); what is in no Project stands as one tile of its own, under the rail's word for it. The Trash is never here.
import { liveBoxes } from '../../store/boxTombstones';
import { boardName, firstPlainLine } from '../../store/entryText';
import { graftsOf } from '../../store/grafts';
import { scriptElements } from '../../store/scriptWhole';
import { kindedCards } from '../../store/storyBible';
import { isDefaultRoot } from '../../store/place';
import { getJournalEntry } from '../../store/persistence';
import { listOf, projectOfEntry, railProjects, unfiledDocs, unfiledMembers, type RailDoc } from '../../reorg/railData';
import { docCalled } from '../../store/docName';
import { colorHex, isColourSlot } from '../../reorg/colourSlots';
import type { Box, JournalEntry } from '../../types';
import type { ScriptElType } from '../../types/script';

export const NONE = 'unfiled';

export interface Block { x: number; y: number; w: number; h: number; colour: string | null; /** how long its name is, as a share of a Card's line; 0: none */ name: number; /** it has words under its name */ words: boolean }
export interface BoardTile { id: string; name: string; blocks: Block[]; /** pairs of `blocks` she has tied */ ties: [number, number][]; land: { held: string; look?: string; view?: '3d' } | null; /** on a land, where her places stand (in the Board's own units) */ places: { x: number; y: number }[] }
/** A line of a Page as a shape: where it starts and how long it is, as shares of the line; a heading; a paragraph's gap under it. Never a letter. */
export interface Line { x: number; w: number; head?: boolean; gap?: boolean }
export interface PageTile { id: string; name: string; length: number; script: boolean; shape: Line[] }
export interface Sheet { place: string; name: string; boards: BoardTile[]; pages: PageTile[]; /** [page id, board id] she has connected */ links: [string, string][] }

const colourOf = (v: unknown): string | null => colorHex(v) ?? (isColourSlot(v) ? `var(--reorg-tag-${v}-fill, var(--text-mid))` : null);

// a Card's own shape: a short bar for its name and, where it has words, a thinner one under it. Never a letter
const shapeOfCard = (text: string): { name: number; words: boolean } => {
  const [first = '', ...rest] = text.replace(/^\s+/, '').split('\n');
  return { name: first.trim() ? Math.min(0.82, Math.max(0.3, first.trim().length / 22)) : 0, words: rest.some((l) => l.trim()) };
};

function boardTile(e: JournalEntry, untitled: string): BoardTile {
  const boxes = liveBoxes(e.boxes);
  const land = boxes.find((b) => b.kind === 'board-meta' && b.land?.held)?.land ?? null;
  const cards = boxes.filter((b: Box) => b.kind === 'text' || b.kind === 'page-pin');
  const at = new Map(cards.map((b, i) => [b.id, i]));
  return {
    id: e.id, name: boardName(e.text, untitled), land: land ? { held: land.held, ...(land.look ? { look: land.look } : {}), ...(land.view ? { view: land.view } : {}) } : null,
    blocks: cards.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, colour: colourOf(b.color), ...shapeOfCard(b.kind === 'text' ? b.text ?? '' : '') })),
    ties: boxes.flatMap((b): [number, number][] => { const from = b.kind === 'connection' && b.connA ? at.get(b.connA) : undefined, to = b.kind === 'connection' && b.connB ? at.get(b.connB) : undefined; return from === undefined || to === undefined ? [] : [[from, to]]; }),
    places: land ? kindedCards({ id: e.id, name: '', boxes }).filter((c) => c.kind === 'place' && c.card.x >= 0 && c.card.x <= 1 && c.card.y >= 0 && c.card.y <= 0.625).map((c) => ({ x: c.card.x, y: c.card.y })) : [],   // (the small land is her first plot's)
  };
}

// her page's own shape: a line of the sheet holds about this many letters
const ACROSS = 66, MOST_LINES = 90;
const SCRIPT: Record<ScriptElType, [number, number]> = { scene: [0, 1], action: [0, 1], general: [0, 1], shot: [0, 1], character: [0.4, 0.34], paren: [0.3, 0.4], dialogue: [0.18, 0.56], transition: [0.62, 0.38] };
function shapeOf(parts: readonly JournalEntry[]): Line[] {
  const out: Line[] = [];
  const put = (words: number, x: number, share: number, head: boolean) => {
    const room = Math.max(8, Math.round(ACROSS * share));
    for (let left = words; left > 0 && out.length < MOST_LINES; left -= room) out.push({ x, w: (share * Math.min(room, left)) / room, ...(head ? { head } : {}) });
  };
  const gap = () => { const last = out[out.length - 1]; if (last) last.gap = true; };
  for (const p of parts) {
    if (out.length >= MOST_LINES) break;
    if (p.pageType === 'script') {
      for (const el of scriptElements(p)) { put(el.text.trim().length, ...SCRIPT[el.t], el.t === 'scene'); if (el.t !== 'character' && el.t !== 'paren') gap(); }
    } else for (const raw of (p.text ?? '').split('\n')) {
      const words = raw.replace(/^\s*#{1,6}\s+/, '').trim();
      if (!words || words.startsWith('\`\`\`')) gap();
      else put(words.length, 0, 1, words.length !== raw.trim().length);
    }
    gap();
  }
  return out;
}

const pageTile = (d: RailDoc, untitled: string): PageTile => ({
  id: d.parts[0]!.id,
  name: (d.set ? docCalled(d.set) : '') || (d.parts[0]!.pageSettings as { name?: string } | null | undefined)?.name?.trim() || firstPlainLine(d.parts[0]!.text ?? '') || untitled,
  length: d.parts.reduce((n, p) => n + (p.text?.length ?? 0), 0),
  script: d.parts[0]!.pageType === 'script',
  shape: shapeOf(d.parts),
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
  const docs: RailDoc[] = list ? list.docs : unfiledDocs();
  const boards = list ? [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)] : loose.filter((e) => e.pageType === 'board');
  const ids = new Set(boards.map((b) => b.id));
  return {
    place, name: place === NONE ? words.none : railProjects('').find((p) => p.id === place)?.name ?? words.untitled,
    boards: boards.map((b) => boardTile(b, words.untitled)), pages: docs.filter((d) => d.parts.length).map((d) => pageTile(d, words.untitled)),
    links: docs.flatMap((d) => (d.parts.length ? linked(d, ids).map((b): [string, string] => [d.parts[0]!.id, b]) : [])),
  };
}

/** Every Project in her order, and last what is in none, where there is anything. An empty "Top Drawer" is left out where she has other Projects (Fable, Dec 24). */
export function allSheets(words: { untitled: string; none: string }): Sheet[] {
  const projects = railProjects('');
  const all = projects.map((p) => sheetOf(p.id, words));
  const shown = all.filter((s, i) => all.length === 1 || s.boards.length + s.pages.length > 0 || !projects[i]!.drawer || !isDefaultRoot(projects[i]!.drawer!));
  const none = sheetOf(NONE, words);
  return none.boards.length || none.pages.length ? [...shown, none] : shown;
}
