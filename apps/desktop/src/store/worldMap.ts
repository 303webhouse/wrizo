import type { Box, Stroke } from '../types';
import { landRatio, landRecord } from './boardLand';
import { liveBoxes } from './boxTombstones';
import { nameKey } from './cardNames';
import { getDrawer, getJournalEntry, getProject } from './persistence';
import { placeSign } from './placeSigns';
import { kindedCards } from './storyBible';
import { findNames } from './storyNames';
import { buildsOf, saying, type Builds } from './worldSections';
import { getTheme } from './theme';
import { firstPlainLine } from './entryText';
import { trueLook, type LookName } from '../studio/map/looks/names';

// THE MAP SECTION: WHAT THE PICTURE IS HANDED (TRUST; Fable, Dec 24: tip 6 of world-sections-build-brief-dec23.md). By itself: the land as the Board keeps it, what she drew, and the name at the pin of
// each place this Page says. A label she lettered and her scale are there only when she lets them in; a Card pinned to the Board never is. The picture (studio/map/looks/pageMap.ts, MAPS) is made of what
// it is handed and of nothing else, so leaving out is decided here. Reads only; nothing is kept.

export interface MapPlace { card: string; name: string; x: number; y: number; named: boolean; on: boolean }
export interface MapLabel { id: string; text: string; x: number; y: number; on: boolean }
export interface MapWish {
  held: string; cover?: string; drawing: Stroke[];
  places: { x: number; y: number; name: string }[];
  labels: { x: number; y: number; text: string }[];
  title: string; turned: boolean;
  /** how wide the map is for its height; absent: as one plot is, 1.6 */ ratio?: number;
  /** all of her land, with nothing on it but what is let in: where she has added land at its sides, or wants it in color (studio/map/looks/pageWhole.ts) */ whole?: { boxes: Box[]; strokes: Stroke[] }; look?: LookName;
}
export interface MapCast { places: MapPlace[]; labels: MapLabel[]; wish: MapWish }

/** her Board's map to hand on, whole: its land, the kinds of place it knows, and of her own things only what `let` lets in, a place by its first line alone. A Card pinned to the Board is never in it */
export function wholeMap(boxes: readonly Box[], strokes: readonly Stroke[], let_: (id: string) => boolean): { boxes: Box[]; strokes: Stroke[] } {
  return {
    boxes: boxes.flatMap((b): Box[] => {
      if (b.kind === 'board-meta') return [{ id: b.id, kind: b.kind, x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: b.updatedAt, ...(b.land ? { land: b.land } : {}) } as Box];
      if (b.cardKindDef) return [b];
      const sign = b.sourceEntryId || !let_(b.id) ? null : placeSign(boxes, b);
      return sign ? [{ ...b, text: sign.kind === 'words' ? b.text : firstPlainLine(b.text ?? '') }] : [];
    }),
    strokes: strokes.filter((s) => !s.letter || let_(letterId(s))),
  };
}

// a lettered label has no id of its own: its words and where it stands name it, so one she moves or rewrites is left out again until she lets it in
const letterId = (s: Stroke): string => `letter:${s.letter!.text}@${s.letter!.a.x.toFixed(3)},${s.letter!.a.y.toFixed(3)}`;

// the last answer, so a page drawn again asks no second search of her words (the page, its tools and the picture all ask)
let last: { key: string; cast: MapCast } | null = null;
/** Null: not a Map Section, or its Board is gone or has no land. */
export function mapCast(e: Parameters<typeof saying>[0]): MapCast | null {
  const b = buildsOf(e) as Builds | null;
  if (b?.kind !== 'map') return null;
  const board = getJournalEntry(b.board.id);
  if (!board) return null;
  const boxes = liveBoxes(board.boxes), land = landRecord(boxes.find((x) => x.kind === 'board-meta')?.land);
  if (!land?.held) return null;
  const forms = new Map(kindedCards({ id: board.id, name: '', boxes }).filter((c) => c.kind === 'place').map((c) => [c.card.id, [c.name, ...c.also]] as const));
  const looked = [...forms.values()].flat();
  const sections = saying(e);
  const key = JSON.stringify([e.id, e.projectId, b, boxes.map((x) => (x.kind === 'board-meta' ? [x.id, land.at, land.look] : x)), board.strokes ?? [], sections, b.look?.v === 'board' ? getTheme() : '']);   // (the land by its own time: its plots are long)
  if (last?.key === key) return last.cast;
  const said = sections.map((s) => findNames(s.text, looked));
  const firstSaid = (card: string): [number, number] | null => {
    const keys = new Set((forms.get(card) ?? []).map(nameKey));
    for (let i = 0; i < said.length; i += 1) { const m = said[i].find((x) => keys.has(x.key)); if (m) return [i, m.at]; }
    return null;
  };
  const places: (MapPlace & { first: [number, number] | null })[] = [], scales: MapLabel[] = [];
  const choice = (id: string) => b.cards?.[id]?.who?.in;
  for (const card of boxes) {
    const sign = card.sourceEntryId ? null : placeSign(boxes, card);
    if (!sign) continue;
    if (sign.kind === 'words') { scales.push({ id: card.id, text: sign.name, x: card.x, y: card.y, on: choice(card.id) ?? false }); continue; }
    if (!sign.name) continue;
    const first = firstSaid(card.id);
    places.push({ card: card.id, name: sign.name, x: card.x, y: card.y, named: !!first, on: choice(card.id) ?? !!first, first });
  }
  places.sort((x, y) => (x.first?.[0] ?? Infinity) - (y.first?.[0] ?? Infinity) || (x.first?.[1] ?? 0) - (y.first?.[1] ?? 0) || x.name.localeCompare(y.name));
  const strokes = board.strokes ?? [];
  const lettered = strokes.filter((s) => s.letter && !s.eraser).map((s): MapLabel => ({ id: letterId(s), text: s.letter!.text, x: (s.letter!.a.x + s.letter!.b.x) / 2, y: (s.letter!.a.y + s.letter!.b.y) / 2, on: choice(letterId(s)) ?? false }));
  const labels = [...lettered, ...scales];
  const drawer = e.projectId ? getProject(e.projectId)?.drawerId : undefined, color = b.look?.v === 'board', more = !!land.more?.length, letIn = new Set([...places.filter((p) => p.on).map((p) => p.card), ...labels.filter((l) => l.on).map((l) => l.id)]);
  const cast: MapCast = {
    places: places.map(({ first: _first, ...p }) => p), labels,
    wish: {
      held: land.held, ...(land.cover ? { cover: land.cover } : {}), drawing: strokes.filter((s) => !s.letter),
      places: places.filter((p) => p.on).map((p) => ({ x: p.x, y: p.y, name: p.name })),
      labels: labels.filter((l) => l.on).map((l) => ({ x: l.x, y: l.y, text: l.text })),
      title: b.title?.v ?? (drawer ? getDrawer(drawer)?.name ?? '' : ''), turned: b.stands?.v === 'turned',
      ...(more ? { ratio: landRatio(land) } : {}), ...(more || color ? { whole: wholeMap(boxes, strokes, (id) => letIn.has(id)) } : {}), ...(color ? { look: trueLook(land.look, getTheme()) } : {}),
    },
  };
  last = { key, cast };
  return cast;
}
