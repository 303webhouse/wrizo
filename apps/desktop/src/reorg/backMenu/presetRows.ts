import type { Box } from '../../types';
import { movePlanRow, placePlanRow, indentPlanRow, outdentPlanRow, planRows } from './planOps';
import { cleanName } from '../parts';
import { HINT_MAX, NAME_MAX, type PresetShape } from './myPresets';

// A PRESET'S ROWS, THE PART WITH NO SCREEN (PRESETS-B; out of PresetEditor.tsx so the From My Notes window moves them by the same rules; Fable, Dec 24: "the preset editor's own list, not a second one"). The rows
// move by THE PLAN'S OWN RULES (planOps.ts, run over stand-in cards that are never saved).

export interface PresetDraftRow { id: string; name: string; level: number; ask?: string; colour?: string; sectionKey?: string; /** proposed by the AI, not yet touched (dashed) */ proposed?: boolean }

const NONE: ReadonlySet<string> = new Set();

/** The rows as stand-in cards for the Plan's own moves: their order and their nesting, nothing more. */
function standIns(rows: readonly PresetDraftRow[]): Box[] {
  const above: string[] = [];
  return rows.map((r, i) => {
    const level = Math.max(0, Math.min(r.level, above.length));
    const parentId = level ? above[level - 1] : undefined;
    above.length = level;
    above.push(r.id);
    return { id: r.id, kind: 'text', x: 0, y: 0, w: 0.3, h: 0.12, z: i + 1, text: r.name, seq: i, ...(parentId ? { parentId } : {}) } as Box;
  });
}

/** One of the Plan's moves over her rows. A refused move gives the same list back. */
export function movedRows<R extends PresetDraftRow>(rows: R[], op: (cards: Box[]) => Box[]): R[] {
  const cards = standIns(rows);
  const next = op(cards);
  if (next === cards) return rows;
  const byId = new Map(rows.map((r) => [r.id, r]));
  return planRows(next, NONE).flatMap((p) => { const r = byId.get(p.boxId); return r ? [{ ...r, level: p.depth }] : []; });
}

export const dragOp = (to: { from: string; to: string; after: boolean; dx: number }): ((cards: Box[]) => Box[]) | null => {
  if (to.to !== to.from) return (cards) => placePlanRow(cards, to.from, to.to, to.after);
  if (Math.abs(to.dx) > 24) return (cards) => (to.dx > 0 ? indentPlanRow : outdentPlanRow)(cards, to.from);
  return null;
};

export const arrowOp = (key: string, rowId: string): ((cards: Box[]) => Box[]) =>
  key === 'ArrowUp' || key === 'ArrowDown' ? (cards) => movePlanRow(cards, rowId, key === 'ArrowUp' ? -1 : 1) : (cards) => (key === 'ArrowRight' ? indentPlanRow : outdentPlanRow)(cards, rowId);

/** A new empty row: after `afterId` and the rows under it, as its sibling; else at the foot, at the top level. */
export function withRowAfter<R extends PresetDraftRow>(rows: R[], fresh: string, afterId?: string): R[] {
  const at = afterId ? rows.findIndex((r) => r.id === afterId) : -1;
  if (at < 0) return [...rows, { id: fresh, name: '', level: 0 } as R];
  const level = rows[at].level;
  let end = at + 1;
  while (end < rows.length && rows[end].level > level) end += 1;
  return [...rows.slice(0, end), { id: fresh, name: '', level } as R, ...rows.slice(end)];
}

/** The list without this row: the rows under it come up a level and stay. */
export function withoutRow<R extends PresetDraftRow>(rows: R[], rowId: string): R[] {
  const at = rows.findIndex((r) => r.id === rowId);
  if (at < 0) return rows;
  const { level } = rows[at];
  let end = at + 1;
  while (end < rows.length && rows[end].level > level) end += 1;
  return [...rows.slice(0, at), ...rows.slice(at + 1, end).map((r) => ({ ...r, level: r.level - 1 })), ...rows.slice(end)];
}

/** What would be saved of the rows: unnamed ones left out, levels closed up after them, the grey question only when it says something. */
export function shapeRows(rows: readonly PresetDraftRow[], sectionOf: (key: string) => number = () => -1): PresetShape['rows'] {
  const out: PresetShape['rows'] = [];
  let above = -1;
  for (const r of rows) {
    const name = cleanName(r.name).slice(0, NAME_MAX);
    if (!name) continue;
    const level = Math.min(r.level, above + 1);
    above = level;
    const ask = r.ask?.trim().slice(0, HINT_MAX);
    const at = r.sectionKey ? sectionOf(r.sectionKey) : -1;
    out.push({ name, level, ...(ask ? { ask } : {}), ...(r.colour ? { colour: r.colour } : {}), ...(at >= 0 ? { section: at } : {}) });
  }
  return out;
}
