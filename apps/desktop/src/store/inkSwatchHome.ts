// WHERE HER OWN INK COLOURS LIVE (Nick, Dec 21: "saved in the Project but importable from other projects", and a Page on the Shelf keeps its swatches with the Shelf; Fable 3:42 and 3:48 pm).
//   a Page in a Project   the Project's row: `docSettings.swatches` (the existing nullable jsonb column; the colourScheme and assets recipe: reorg/docSettings.ts; read through a cast as phoneMark.ts reads `assets`, so the pinned DocSettings line is untouched), so no migration and no server change
//   a Page on the Shelf   the Shelf's board-meta box: `inkSwatches` (the systemKind road, zero schema)
//   a note's Card on the Notes Board   the Project of the Page the note was made on (`fromPage`), else the Shelf's
// Saved by the roads that exist (saveProject, saveBoardBoxes), last write wins as colourScheme does; the two-device merge is I2b, its own tip. Nothing here is read on a keystroke.
import { generateId, getJournalEntry, getOrCreateSystemBoard, getProject, getProjects, getSystemKind, isAutoSet, saveBoardBoxes, saveProject } from './persistence';
import { peekSystemBoard } from './persistence/systemBoards';
import type { DocSettings } from '../types';
import { addSwatch, atCap, live, readSwatches, type Swatch } from './inkSwatches';

export type SwatchHome = { kind: 'project'; id: string } | { kind: 'shelf' };
export const sameHome = (a: SwatchHome, b: SwatchHome): boolean => a.kind === b.kind && (a.kind === 'shelf' || (b.kind === 'project' && a.id === b.id));

const madeProject = (id: string | null | undefined): string | null => {
  if (!id) return null;
  const p = getProject(id);
  return p && !p.deletedAt && !isAutoSet(p) ? p.id : null;
};

/** The home this drawing keeps its colours in. `boxId` is the Card when the pen is on a Sheet that belongs to one. */
export function swatchHomeOf(entryId: string | null | undefined, boxId?: string): SwatchHome {
  const e = entryId ? getJournalEntry(entryId) : null;
  if (!e) return { kind: 'shelf' };
  if (getSystemKind(e) === 'notes' && boxId) {
    const note = (e.boxes ?? []).find((b) => b.id === boxId);
    const from = note?.fromPage ? getJournalEntry(note.fromPage) : null;
    const pid = madeProject(from?.projectId);
    return pid ? { kind: 'project', id: pid } : { kind: 'shelf' };
  }
  const pid = madeProject(e.projectId);
  return pid ? { kind: 'project', id: pid } : { kind: 'shelf' };
}

/** Everything kept for this home, her deletes included (stamps). */
export function homeSwatches(home: SwatchHome): Swatch[] {
  if (home.kind === 'project') return readSwatches((getProject(home.id)?.docSettings as { swatches?: unknown } | undefined)?.swatches);
  // a read never makes the Shelf: with none yet there is nothing kept; and it copies the Shelf alone, not her whole library (78 ms at 177 Pages, 241 at 600, on every redraw of the Ink tab while Colour is open)
  const shelf = peekSystemBoard('shelf');
  const meta = (shelf?.boxes ?? []).find((b) => b.kind === 'board-meta');
  return readSwatches(meta?.inkSwatches);
}

/** Keep this list for this home. False when nothing changed or the home is gone. */
export function setHomeSwatches(home: SwatchHome, next: Swatch[]): boolean {
  if (JSON.stringify(homeSwatches(home)) === JSON.stringify(next)) return false;
  if (home.kind === 'project') {
    const p = getProject(home.id);
    if (!p) return false;
    const cur = (p.docSettings ?? {}) as Record<string, unknown>;
    const out: Record<string, unknown> = { ...cur };
    if (next.length > 0) out.swatches = next; else delete out.swatches;
    saveProject({ ...p, docSettings: out as DocSettings });
    return true;
  }
  const board = getOrCreateSystemBoard('shelf');
  const boxes = board.boxes ?? [];
  const meta = boxes.find((b) => b.kind === 'board-meta');
  if (!meta) return false;
  const stamped = { ...meta, updatedAt: new Date().toISOString() };
  if (next.length > 0) stamped.inkSwatches = next; else delete stamped.inkSwatches;
  saveBoardBoxes(board.id, boxes.map((b) => (b === meta ? stamped : b)));
  return true;
}

export interface HomeChoice { home: SwatchHome; title: string | null; list: Swatch[] }

/** The other homes she could bring colours in from: every made Project, and the Shelf, that holds at least one of her swatches; this one is left out. */
export function otherHomesWithSwatches(except: SwatchHome): HomeChoice[] {
  const out: HomeChoice[] = [];
  for (const p of getProjects()) {
    if (p.deletedAt || isAutoSet(p)) continue;
    const home: SwatchHome = { kind: 'project', id: p.id };
    if (sameHome(home, except)) continue;
    const list = readSwatches((p.docSettings as { swatches?: unknown } | undefined)?.swatches).filter((s) => !s.gone);
    if (list.length) out.push({ home, title: p.title, list });
  }
  const shelf: SwatchHome = { kind: 'shelf' };
  if (!sameHome(shelf, except)) {
    const list = homeSwatches(shelf).filter((s) => !s.gone);
    if (list.length) out.push({ home: shelf, title: null, list });
  }
  return out;
}

/** Keep one colour as a swatch of this home (a picture's colour, a click on it). 'kept' it is now; 'already' she has it; 'full' the home holds 24 and nothing is dropped for her. */
export function keepHex(home: SwatchHome, hex: string): 'kept' | 'already' | 'full' {
  const list = homeSwatches(home);
  if (live(list).some((s) => s.hex === hex.toUpperCase())) return 'already';
  if (atCap(list)) return 'full';
  return setHomeSwatches(home, addSwatch(list, hex, generateId(), new Date().toISOString())) ? 'kept' : 'already';
}
