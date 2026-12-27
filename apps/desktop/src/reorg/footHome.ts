// THE COUNT AT HER PAGE'S FOOT LEAVES THE EMPTY SECTIONS OUT (EXPORT; Fable, Dec 26, 12:17 pm: "the foot counts what goes out: a Section with nothing in it has no page, except the one she is standing in ... A Contents
// lists the same ones. The same rule as stayHome, asked cheaply (this runs as she types)"). The rule is reorg/beforeExportRules.ts stayHome, the window's own. Cheaply: a Section with words answers by its first
// letter, and only one without is read from the store, so a long chapter is never read through or copied for this.
import { buildsContents, contentsRows } from '../store/builtSources';
import { indexLines, isIndexSection, readIndex } from '../store/bookIndex';
import { getJournalEntry, getProject } from '../store/persistence';
import { wordCount } from '../store/wordCount';
import { stayHome } from './beforeExportRules';

export interface FootPart { id: string; level: number; text: string; name: string; built?: boolean; titlePage?: boolean; bare?: boolean; map?: unknown; tree?: unknown }

const written = (text: string): boolean => /[\p{L}\p{N}]/u.test(text) || wordCount(text) > 0;

// no words, drawing or figure (a figure's markup has letters), and nothing that builds itself; a Contents is asked after, by its rows
function nothing(p: FootPart): boolean {
  if (p.map || p.tree || written(p.text)) return false;
  const e = getJournalEntry(p.id);
  if (!e) return true;
  if (e.strokes?.length) return false;
  return !(e.projectId && isIndexSection(e) && indexLines(readIndex(getProject(e.projectId)?.docSettings)).length);
}

/** Her Sections as the count takes them: one that stays home takes no page and no Contents lists it, unless it is the one at `at`, which she is in. `titled`: the Doc has a name, so its Title Page prints it. */
export function footParts<T extends FootPart>(parts: readonly T[], at: number, titled: boolean): T[] {
  const lists = new Set(parts.filter((p) => { const e = p.built ? getJournalEntry(p.id) : null; return !!e && buildsContents(e); }).map((p) => p.id));
  const home = new Set(stayHome(parts.map((p) => ({ id: p.id, level: p.level, empty: !lists.has(p.id) && nothing(p), ...(p.titlePage ? { bare: true, builds: titled } : {}) }))));
  const going = parts.filter((p, i) => i === at || !home.has(p.id));
  return parts.map((p, i) => {
    // a Contents lists what goes; with nothing to list it has nothing in it
    const list = lists.has(p.id) ? contentsRows(p.id, going).map((r) => r.name).join('\n') : null;
    if (i !== at && (home.has(p.id) || list === '')) return { ...p, text: '', name: '', bare: true, titlePage: undefined, map: undefined, tree: undefined };
    return list === null ? p : { ...p, text: list };
  });
}
