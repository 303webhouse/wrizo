import type { NotesRowIn } from '../../store/notesRoad';
import type { ColourSlot } from '../colourSlots';
import type { PresetDraftRow } from './presetRows';

// WHAT AN ASK DOES TO HER ROWS (PRESETS-B; Fable, Dec 24, the notes brief part 1). Pure. A row the AI proposes is dashed until she touches it; Ask Again puts the new proposals where the dashed rows stood and
// leaves every row of hers where it is.

/** the app's next colours, the two greys last (Machina draws a and b as outline and pale) */
const NEXT: readonly ColourSlot[] = ['c', 'd', 'e', 'f', 'a', 'b'];

/** The proposals as rows: no level jumps, no name twice (hers or another proposal's), a colour the app's own (the next for each top row; the rows under it take it). */
export function proposalRows(rows: readonly NotesRowIn[], have: readonly PresetDraftRow[], id: () => string): PresetDraftRow[] {
  const seen = new Set(have.filter((r) => !r.proposed).map((r) => r.name.trim().toLowerCase()));
  let above = -1;
  let tops = have.filter((r) => !r.proposed && r.level === 0).length;
  let colour: string = NEXT[0];
  const out: PresetDraftRow[] = [];
  for (const r of rows) {
    const name = r.name.replace(/\s+/g, ' ').trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const level = Math.max(0, Math.min((r.level || 1) - 1, above + 1, 2));
    above = level;
    if (level === 0) { colour = NEXT[tops % NEXT.length]; tops += 1; }
    const ask = r.question?.trim();
    out.push({ id: id(), name, level, colour, proposed: true, ...(ask ? { ask } : {}) });
  }
  return out;
}

/** The new proposals in the dashed rows' places, the rest after; hers stay where they are. */
export function withProposals(rows: readonly PresetDraftRow[], fresh: readonly PresetDraftRow[]): PresetDraftRow[] {
  const next = fresh.slice();
  const out = rows.flatMap((r) => (r.proposed ? next.splice(0, 1) : [r]));
  return [...out, ...next];
}
