// THIS PROJECT AS ONE FILE (Fable, Dec 25, the way out: "Export gains This Project"): every Page of her Project, in her list's own order (reorg/railData.ts), read by the reader a Page's
// file is read by (readPublication) and laid end to end for the same writers, which are not changed. A Page with Sections of its own stands under its name; a screenplay Page is left
// out and said so, for its files are its own window's. Reads the store and writes nothing.
// A PROJECT OF SCREENPLAYS ALONE (Fable, Dec 25) goes out one file each, together in one .zip (reorg/ExportProjectScripts.tsx): `readScripts` lists them for it.
import { getDrawer, getJournalEntry } from '../store/persistence';
import { firstLine } from '../store/entryText';
import { wordCount } from '../store/wordCount';
import { hasScriptWords, scriptElements, scriptSections } from '../store/scriptWhole';
import { publicationFacts, readPublication, type PubDoc, type PubViewPart } from './publishing';
import { nothingIn } from './beforeExportRules';
import { listOf, NOTEBOOK, projectOfEntry, type RailDoc } from './railData';
import { docCalled } from '../store/docName';

/** One Page of her Project as the window lists it. `ids`: the parts it gives the file (none: it does not go out). `empty`: nothing in it, so it stands unticked until she ticks it. */
export interface ProjectPage { key: string; name: string; ids: string[]; sections: number; words: number; script: boolean; empty?: boolean }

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

// a Page that holds only the book's front or back matter (her Title Page, Copyright, a Contents, a Map), or is named so, stands under no heading of its own: no printed book has a page saying "Front Matter"
const matterOnly = (name: string, parts: readonly PubViewPart[]): boolean => /^(front|back|end) matter$/i.test(name.trim()) || parts.every((p) => !!p.titlePage || !!p.matter || !!p.contents || (!!p.bare && !p.unsaid && !p.words));
// a Page's name over its Sections, as the file's own heading: a part with a name and no words
const heading = (key: string, name: string): PubViewPart => ({ id: `page:${key}`, name, heading: name, level: 0, n: 0, words: 0, view: '', empty: false, md: '', txt: '', src: '', html: '' });

/** One screenplay of a Project that holds only screenplays. `id`: a Page of it, which its writers take. `made`: a Doc of Parts, sent as its whole script; else a Page alone. */
export interface ProjectScript { key: string; name: string; id: string; made: boolean; sections: number; words: number; empty: boolean }

/** Her Project's screenplays, in her list's own order, where it holds nothing else that is a Page (Boards are no Page of her list); null otherwise. */
export function readScripts(drawerId: string): { title: string; list: ProjectScript[] } | null {
  const drawer = getDrawer(drawerId);
  if (!drawer || drawer.deletedAt) return null;
  const docs = listOf(drawerId).docs.filter((d) => d.parts[0]);
  if (!docs.length || !docs.every(isScreenplay)) return null;
  const list = docs.map((d): ProjectScript => {
    const lead = d.parts[0];
    const scripts = d.set ? scriptSections(d.set.id) : [lead];
    const words = scripts.reduce((n, s) => n + scriptElements(s).reduce((k, el) => k + wordCount(el.text), 0), 0);
    const name = d.set ? docCalled(d.set) : (lead.pageSettings?.name ?? '').trim() || firstLine(lead.text ?? '').trim();
    return { key: d.set?.id ?? lead.id, name, id: (scripts[0] ?? lead).id, made: !!d.set, sections: scripts.length, words, empty: !scripts.some(hasScriptWords) };
  });
  return { title: drawer.name, list };
}

/** This Page's Project, where "This Project" would give her screenplays one file each. */
export function projectOfScripts(entryId: string): string | null {
  const id = projectWithPages(entryId);
  return id && readScripts(id) ? id : null;
}

export function readProject(drawerId: string): { doc: PubDoc; pages: ProjectPage[] } | null {
  const drawer = getDrawer(drawerId);
  if (!drawer || drawer.deletedAt) return null;
  const parts: PubViewPart[] = [];
  const pages: ProjectPage[] = [];
  for (const d of listOf(drawerId).docs) {
    const lead = d.parts[0];
    if (!lead) continue;
    const key = d.set?.id ?? lead.id;
    const name = d.set ? docCalled(d.set) : (lead.pageSettings?.name ?? '').trim() || firstLine(lead.text ?? '').trim();
    const script = isScreenplay(d);
    const one = script ? null : readPublication(lead.id);
    if (!one) { pages.push({ key, name, ids: [], sections: d.parts.length, words: 0, script }); continue; }
    // a Section with nothing in it stays home (Fable, Dec 26); a Page with nothing at all stands unticked, and ticked it goes as it is
    const none = new Set(nothingIn(publicationFacts(lead.id))), empty = one.parts.every((p) => none.has(p.id));
    // a Page of one Section named as the Page is: that Section's heading is the Page's
    const lone = !!d.set && one.parts.length === 1 && one.parts[0].name.trim() === name.trim();
    const headed = !!d.set && !lone && !matterOnly(name, one.parts);
    // her Index is made per Page and its page numbers are that Page's own, so in a book of Pages it goes out as its entries alone
    const going = one.parts.filter((p) => empty || !none.has(p.id));
    const mine: PubViewPart[] = going.map((p) => {
      const { index: _index, indexPaged: _paged, ...rest } = p;
      return { ...rest, level: headed ? Math.min(2, rest.level + 1) : rest.level };
    });
    // a Page of Sections stands under its name; its Title Page, where it has one, comes before that
    if (headed) mine.splice(mine[0]?.titlePage ? 1 : 0, 0, heading(key, name));
    else if (!d.set && mine[0] && !mine[0].name && name) mine[0] = { ...mine[0], name: headline(name), heading: headline(name) };
    // each Page of the Project begins on fresh paper (Fable, Dec 25): they are pieces of their own, put into one file; the window can let them run on (reorg/docFormat.ts)
    if (mine[0]) mine[0] = { ...mine[0], opens: true, ownPage: true };
    pages.push({ key, name, ids: mine.map((p) => p.id), sections: going.length, words: one.parts.reduce((n, p) => n + p.words, 0), script, ...(empty ? { empty } : {}) });
    parts.push(...mine);
  }
  parts.forEach((p, i) => { p.n = i + 1; });
  return { doc: { docId: null, title: drawer.name, name: drawer.name, parts }, pages };
}
