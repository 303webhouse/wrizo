import type { Box, SheetShape } from '../types';
import { listOf } from '../reorg/railData';
import { boardName } from './entryText';
import { sceneRows } from './scriptScenes';
import { planRows, titleOfText } from '../reorg/backMenu/planOps';
import { getJournalEntry, getPagePlanIds } from './persistence';
import { liveBoxes } from './boxTombstones';
import { newSheet } from './inkSheet';
import { bottomOf, AFTER_HERS } from './visualPresets';
import { namedKindOf } from './boardKind';

// DEAL FROM HER PAGES (PRESETS-B; Fable, Dec 24, next wave two 1b; VISUAL 4.1 and 4.6). Pure reading of her Project, and the frames. No AI; only at her press; nothing is ever added by itself. A Sheet arrives
// empty, in her order; the Card under it carries the Section's name, or the scene's heading, in her words, and the way back to it (`sourceEntryId`, as the heading Card of Board This Scene does). The match
// between a Sheet already dealt and her Pages is that link (and, for a scene, its heading), so nothing new is saved.

export interface HerPart { name: string; from: string }

/** Every Section of the Project's Docs, in order. */
export function herSections(drawerId: string, untitled: string): HerPart[] {
  return listOf(drawerId).docs.flatMap((d) => d.parts).map((p) => ({ name: p.pageSettings?.name?.trim() || boardName(p.text, untitled), from: p.id }));
}

/** Every scene of the Project's screenplay Sections, in order. */
export function herScenes(drawerId: string, untitled: string): HerPart[] {
  return listOf(drawerId).docs.flatMap((d) => d.parts).filter((p) => p.pageType === 'script')
    .flatMap((p) => sceneRows(p.script).map((s) => ({ name: s.title || untitled, from: p.id })));
}

/** The parts with no Card on this Board that leads back to them. A scene is told apart by its Section and its heading; two of one heading count one each. */
export function missingParts(parts: readonly HerPart[], boxes: Box[], byName: boolean): HerPart[] {
  const key = (from: string, name: string) => (byName ? `${from}\u0001${name.trim().toUpperCase()}` : from);
  const have = new Map<string, number>();
  for (const b of liveBoxes(boxes)) if (b.kind === 'text' && b.sourceEntryId) { const k = key(b.sourceEntryId, (b.text ?? '').split('\n')[0]); have.set(k, (have.get(k) ?? 0) + 1); }
  return parts.filter((p) => { const k = key(p.from, p.name), n = have.get(k) ?? 0; if (!n) return true; have.set(k, n - 1); return false; });
}

// ---------------------------------------------------------------------------- the frames (the Visual presets' own layout)

/** each preset's Sheet and how many stand in a row, as store/visualPresets.ts lays them */
export const PART_SHEETS = { thumbnail: { shape: 'page', across: 8 }, comic: { shape: 'page', across: 4 }, storyboard: { shape: 'frame', across: 4 } } as const;

const LEFT = 0.02, BETWEEN = 0.012, GAP = 0.01, CARD_H = 0.09, ROW_GAP = 0.03, FIRST_TOP = 0.05;

/** A Sheet and the Card under it for each part, `across` to a row, under everything on the Board. */
export function dealParts(parts: readonly HerPart[], { shape, across }: { shape: SheetShape; across: number }, boxes: Box[], strokes: Parameters<typeof bottomOf>[1], now: string, newId: () => string): Box[] {
  const hers = bottomOf(boxes, strokes);
  const top = hers === null ? FIRST_TOP : hers + AFTER_HERS;
  let z = boxes.reduce((m, b) => Math.max(m, b.z), 0);
  const cell = (1 - 2 * LEFT) / across, w = cell - BETWEEN;
  const sample = newSheet(shape, '', 0, 0);
  const h = (w * sample.h) / sample.w;
  return parts.flatMap((part, i) => {
    const x = LEFT + (i % across) * cell + BETWEEN / 2, y = top + Math.floor(i / across) * (h + GAP + CARD_H + ROW_GAP), groupId = newId();
    return [
      { ...newSheet(shape, newId(), y, ++z), x, w, h, groupId },
      { id: newId(), kind: 'text', x, y: y + h + GAP, w, h: CARD_H, z: ++z, groupId, text: part.name, sourceEntryId: part.from, portedAt: now } as Box,
    ];
  });
}

// ---------------------------------------------------------------------------- her Plans, for the Beat Board (Fable, Dec 24: "one frame for each row of her Plan ... Several Plans: it asks which. No Plan: twelve")

export interface HerPlan { id: string; name: string; rows: string[] }

/** The Project's Plans that hold rows: its Boards that are Plans, and each Page's own. */
export function herPlans(drawerId: string, untitled: string): HerPlan[] {
  const list = listOf(drawerId);
  const pages = list.docs.flatMap((d) => d.parts);
  const ids = new Set<string>();
  for (const p of pages) for (const id of getPagePlanIds(p.id)) ids.add(id);
  for (const b of [...list.docs.flatMap((d) => d.boards), ...list.boards.map((x) => x.board)]) if (namedKindOf(b) === 'plan') ids.add(b.id);
  return [...ids].flatMap((id) => {
    const board = getJournalEntry(id);
    if (!board || board.deletedAt) return [];
    const rows = planRows(liveBoxes(board.boxes), new Set(), (b) => titleOfText(b.entryId ? getJournalEntry(b.entryId)?.text : '')).map((r) => r.title.trim()).filter(Boolean);
    const owner = pages.find((p) => getPagePlanIds(p.id).includes(id));
    return rows.length ? [{ id, rows, name: boardName(board.text, owner ? boardName(owner.text, untitled) : untitled) }] : [];
  });
}
