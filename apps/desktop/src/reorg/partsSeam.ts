import type { JournalEntry, Project } from '../types';
import { getJournalEntry, getProject, isAutoSet, isUnborn } from '../store/persistence';
import { firstLine } from '../store/entryText';
import { wordCount } from '../store/wordCount';
import { colorHex, firstSlug, scriptWordCount, isPartColor, partsOfDoc as inkPartsOfDoc, renamePart as inkRenamePart, type PartColor, type PartHex, type PartLevel } from './parts';

// THE PARTS SEAM (agreed with INK, Nov 19): everything that reads Parts (the top rail, the Front menu's Parts list, the moves between Parts)
// imports from here and from nowhere else. Since train D this file is the ADAPTER over INK's layer (reorg/parts.ts), which owns the model and
// every write: a set she made is one Doc and its live non-board pages are its Parts, in her order, with their levels and colours; any other
// page (a page in an app-made set, a loose page, a Journal page) is a one-Part Doc. A Part's name is pageSettings.name (Nick's ruling, Nov 19:
// saved with the account); a Part with no name reads its first words (INK's rule), and one with no words reads '' so the reader draws its own
// word for it (reorgUntitled), never an English literal.

export interface PartRow {
  id: string;
  n: number;
  name: string;
  named: boolean;
  words: number;
  /** 0 to 2, as drawn (INK's effectiveLevels). */
  level: PartLevel;
  /** A token name from PART_COLORS, or null. */
  color: PartColor | null;
  /** colour B: her own colour, exactly #RRGGBB in capitals (INK's layer), or null - then color (a slot) or none */
  hex: PartHex | null;
  /** A screenplay Part lists, moves and colours, but has no plain text to split or join. */
  kind: 'text' | 'script';
}
export interface DocParts { doc: { id: string; name: string; set: Project | null }; parts: PartRow[]; here: number }

const rowOf = (p: ReturnType<typeof inkPartsOfDoc>[number]): PartRow => ({ id: p.id, n: p.index + 1, name: p.named || (p.kind === 'script' ? p.name !== 'Untitled' : p.words > 0) ? p.name : '', named: p.named, words: p.words, level: p.level, color: p.color, hex: p.hex, kind: p.kind });

/** The Doc the entry is a Part of, its Parts in her order, and which one the entry is (1-based). A name may be '' (an empty page): the reader
 *  draws its own word for that. */
export function partsOfDoc(entry: JournalEntry): DocParts {
  const set = entry.projectId ? getProject(entry.projectId) : null;
  if (set && !isAutoSet(set)) {
    const parts = inkPartsOfDoc(set.id);
    const at = parts.findIndex((p) => p.id === entry.id);
    if (at >= 0) {
      return {
        doc: { id: set.id, name: set.title, set },
        parts: parts.map(rowOf),
        here: at + 1,
      };
    }
  }
  // A NEW SECTION NOT YET WRITTEN ("+ New Section", Nick, Dec 17): the open page is the blank one of this Doc, kept out of the store until her first word (PB1). It is the Doc's last Section as far as the list goes: a row
  // at the end, its name the one she has typed there (pageSettings.name on the unborn slot), so the Front menu and the top rail show the Section she is writing in and not a Doc of one.
  if (set && !isAutoSet(set) && isUnborn(entry.id) && entry.pageType !== 'board') {
    const rows = inkPartsOfDoc(set.id);
    const own = typeof (entry.pageSettings as { name?: unknown } | undefined)?.name === 'string' ? ((entry.pageSettings as { name: string }).name).trim() : '';
    const mine: PartRow = { id: entry.id, n: rows.length + 1, name: own, named: !!own, words: 0, level: 0, color: null, hex: null, kind: 'text' };
    return {
      doc: { id: set.id, name: set.title, set },
      parts: [...rows.map((p) => rowOf(p)), mine],
      here: rows.length + 1,
    };
  }
  // a one-Part Doc: the entry alone, read the way INK reads a Part's name (its own, else its first line)
  const stored = (entry.pageSettings as { name?: unknown } | undefined)?.name;
  const own = typeof stored === 'string' ? stored.trim() : '';
  const text = entry.text ?? '';
  const script = entry.pageType === 'script';
  const c = (entry.pageSettings as { color?: unknown } | undefined)?.color;
  const only: PartRow = { id: entry.id, n: 1, name: own || (script ? firstSlug(entry) : firstLine(text).trim()), named: !!own, words: script ? scriptWordCount(entry.id, text) : wordCount(text), level: 0, color: isPartColor(c) ? c : null, hex: colorHex(c), kind: script ? 'script' : 'text' };
  return { doc: { id: entry.id, name: only.name, set: null }, parts: [only], here: 1 };
}

/** Name a Part (INK's write: pageSettings.name; blank removes it; the same name is no write). The host flushes the open page's typing first. */
export function renamePart(id: string, name: string): void {
  if (!getJournalEntry(id)) return;
  inkRenamePart(id, name);
}
