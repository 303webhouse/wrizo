// EACH ACT OF A SCRIPT'S STRUCTURE SAYS ITS SCENES (Fable, Dec 23; the Wrizors' menus-r2 02): counted from the script, the act matched to a Section of hers by its link, else by its name, else by its place.
// Read from the store's own rows, never copied: the tab asks on every store change, and a Section's scenes are read once per save (store/scriptScenes.ts).
import { cache } from '../../store/persistence/core';
import { getProject, isAutoSet } from '../../store/persistence';
import { compareSections } from '../../store/place';
import { sectionScenes } from '../../store/scriptScenes';

export interface ActSection { id: string; name: string; scenes: number }

/** This script's Sections in their order, each with its name and its count of scenes. A loose screenplay is its own one Section. */
export function actSections(pageId: string): ActSection[] {
  const page = cache.journalEntries.find((e) => e.id === pageId && !e.deletedAt);
  if (!page) return [];
  const project = page.projectId ? getProject(page.projectId) : null;
  const all = project && !isAutoSet(project) ? cache.journalEntries.filter((e) => e.projectId === project.id && e.pageType === 'script' && !e.deletedAt).sort(compareSections) : [page];
  return all.map((e) => ({ id: e.id, name: (e.pageSettings?.name ?? '').trim(), scenes: sectionScenes(e.id).length }));
}

const plain = (s: string): string => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/** The count of each act, by its row's id: `linked` is the Section the row already opens, where it has one. An act that matches no Section has none yet. */
export function actCounts(acts: readonly { id: string; title: string; linked?: string | null }[], sections: readonly ActSection[]): Map<string, number> {
  const out = new Map<string, number>();
  const taken = new Set<string>();
  const give = (act: string, s: ActSection) => { out.set(act, s.scenes); taken.add(s.id); };
  for (const a of acts) { const s = a.linked ? sections.find((x) => x.id === a.linked) : undefined; if (s) give(a.id, s); }
  for (const a of acts) {
    if (out.has(a.id)) continue;
    // "Act One: Setup" is the preset's name for the act she calls "Act One"
    const names = [plain(a.title), plain(a.title.split(':')[0])];
    const s = sections.find((x) => !taken.has(x.id) && !!x.name && names.includes(plain(x.name)));
    if (s) give(a.id, s);
  }
  acts.forEach((a, i) => { const s = sections[i]; if (!out.has(a.id) && s && !taken.has(s.id)) give(a.id, s); });
  return out;
}
