// THIS PROJECT AS ONE FILE (Fable, Dec 25, the way out: "Export gains This Project"): every Page of her Project, in her list's own order (reorg/railData.ts), read by the reader a Page's
// file is read by (readPublication) and laid end to end for the same writers, which are not changed. A Page with Sections of its own stands under its name; a screenplay Page is left
// out and said so, for its files are its own window's. Reads the store and writes nothing.
import { getDrawer, getJournalEntry } from '../store/persistence';
import { firstLine } from '../store/entryText';
import { readPublication, type PubDoc, type PubViewPart } from './publishing';
import { listOf, NOTEBOOK, projectOfEntry, type RailDoc } from './railData';

/** One Page of her Project as the window lists it. `ids`: the parts it gives the file (none: it does not go out). */
export interface ProjectPage { key: string; name: string; ids: string[]; sections: number; words: number; script: boolean }

/** The Project this Page stands in, where it holds another Page besides: there is no "This Project" for one Page alone, and none for a Page in no Project. */
export function projectWithPages(entryId: string): string | null {
  const e = getJournalEntry(entryId);
  const id = e ? projectOfEntry(e) : null;
  if (!id || id === NOTEBOOK || getDrawer(id)?.deletedAt) return null;
  return listOf(id).docs.length > 1 ? id : null;
}

const isScreenplay = (d: RailDoc): boolean => d.set?.kind === 'screenplay' || d.parts.every((p) => p.pageType === 'script');
// a Page with no name of its own is headed as her list names it, cut where a heading would end: without one its words would run on into the Page before
const headline = (s: string): string => (s.length <= 60 ? s : `${s.slice(0, 60).replace(/\s+\S*$/, '')}…`);

// a Page's name over its Sections, as the file's own heading: a part with a name and no words
const heading = (key: string, name: string): PubViewPart => ({ id: `page:${key}`, name, heading: name, level: 0, n: 0, words: 0, view: '', empty: false, md: '', txt: '', src: '', html: '' });

export function readProject(drawerId: string): { doc: PubDoc; pages: ProjectPage[] } | null {
  const drawer = getDrawer(drawerId);
  if (!drawer || drawer.deletedAt) return null;
  const parts: PubViewPart[] = [];
  const pages: ProjectPage[] = [];
  for (const d of listOf(drawerId).docs) {
    const lead = d.parts[0];
    if (!lead) continue;
    const key = d.set?.id ?? lead.id;
    const name = d.set ? d.set.title : (lead.pageSettings?.name ?? '').trim() || firstLine(lead.text ?? '').trim();
    const script = isScreenplay(d);
    const one = script ? null : readPublication(lead.id);
    if (!one) { pages.push({ key, name, ids: [], sections: d.parts.length, words: 0, script }); continue; }
    // a Page of one Section named as the Page is: that Section's heading is the Page's
    const lone = !!d.set && one.parts.length === 1 && one.parts[0].name.trim() === name.trim();
    // her Index is made per Page and its page numbers are that Page's own, so in a book of Pages it goes out as its entries alone
    const mine: PubViewPart[] = one.parts.map((p) => {
      const { index: _index, indexPaged: _paged, ...rest } = p;
      return { ...rest, level: d.set && !lone ? Math.min(2, rest.level + 1) : rest.level };
    });
    // a Page of Sections stands under its name; its Title Page, where it has one, comes before that
    if (d.set && !lone) mine.splice(mine[0]?.titlePage ? 1 : 0, 0, heading(key, name));
    else if (!d.set && mine[0] && !mine[0].name && name) mine[0] = { ...mine[0], name: headline(name), heading: headline(name) };
    pages.push({ key, name, ids: mine.map((p) => p.id), sections: one.parts.length, words: one.parts.reduce((n, p) => n + p.words, 0), script });
    parts.push(...mine);
  }
  parts.forEach((p, i) => { p.n = i + 1; });
  return { doc: { docId: null, title: drawer.name, name: drawer.name, parts }, pages };
}
