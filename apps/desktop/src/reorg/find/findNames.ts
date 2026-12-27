// FIND ANYTHING BY ITS NAME (Fable, Dec 26, from NOMAD's walk). The box read the words on her Pages and Cards and her people's names, and no Project, Page, Section or Board by what it is called. These are the
// names her one list shows (panels/onePages.tsx), so the two never disagree; and with nothing typed, the few things she was last at. Read once as the box opens; nothing is saved.
import type { JournalEntry } from '../../types';
import { firstLine } from '../../store/entryText';
import { unnamedDoc } from '../../store/docName';
import { readFor } from '../../store/plainQuotes';
import { liveBoxes } from '../../store/boxTombstones';
import { getJournalEntries, getSystemKind } from '../../store/persistence';
import { allDocRows, projectOfEntry, type RailDoc } from '../railData';
import { getNotePages } from '../../store/notePages';
import { partsOfDoc } from '../parts';
import { projectsNow, type useOneWords } from '../panels/onePages';
import type { Found } from './findWork';

export type NamedKind = 'project' | 'page' | 'note' | 'section' | 'board' | 'person';
export interface Named {
  key: string; kind: NamedKind; name: string; where: string; entryId: string | null; boxId?: string | null; /** the Project it is in, or is */ project: string | null; changed: string;
  /** what stands for its name is the opening of its words (no name of its own, and not a title either): those words find it, its name does not */
  byWords?: true;
  /** its name is its first line, so her words there are the same find */
  headed?: true;
  /** one of the things she was last at, where it holds anything yet */
  lately?: true;
}
/** A name as it stands to what she typed: the place of the word in it, and how near (0 the name itself, 1 it begins so, 2 a word in it does, 3 inside a word). */
export interface NamedRow extends Named { at: number; near: number }

const MOST = 6, LATELY = 4;
const isTitle = (line: string): boolean => !!line && line.length <= 80 && !/([.,;:]|…)$/.test(line);

/** `here`: the Page she is on. The document it is in opens where she is, any other where she changed it last, as in her one list. */
export function namesOf(w: ReturnType<typeof useOneWords>, here: string | null): Named[] {
  const { t } = w, out: Named[] = [], projects = projectsNow(t), called = new Map(projects.map((p) => [p.id, p.name]));
  const said = (...words: (string | false | null | undefined)[]) => words.filter(Boolean).join(', ');
  const own = (e: JournalEntry): string => (e.pageSettings as { name?: string } | undefined)?.name?.trim() ?? '';
  const holds = (e: JournalEntry): boolean => !!e.text?.trim() || !!e.strokes?.length || !!e.script?.scenes?.length;
  for (const p of projects) out.push({ key: `project-${p.id}`, kind: 'project', name: p.name, where: said(t('zoomOutProject'), w.countLine(p.id)), entryId: null, project: p.id, changed: '' });
  for (const d of allDocRows()) {
    const whole: RailDoc = { set: d.set, parts: d.parts, boards: [] }, many = !!d.set && d.parts.length > 1, project = projectOfEntry(d.lead), name = w.docName(whole);
    const given = (!!d.set && !unnamedDoc(d.set.title)) || (!d.set && !d.parts[0].text.trim() && !!own(d.parts[0]));
    const line = firstLine(d.parts[0].text ?? '').trim(), headed = given ? line.toLowerCase() === name.toLowerCase() : isTitle(line);
    out.push({ key: `page-${d.set?.id ?? d.lead.id}`, kind: 'page', name, where: said(w.kindWord(whole), project && called.get(project)), entryId: d.parts.some((p) => p.id === here) ? here : d.lead.id, project, changed: d.lead.updatedAt, ...(given || headed ? {} : { byWords: true as const }), ...(headed && !many ? { headed: true as const } : {}), ...(!many && holds(d.lead) ? { lately: true as const } : {}) });
    if (!many) continue;
    for (const s of partsOfDoc(d.set!.id)) {
      const e = d.parts.find((p) => p.id === s.id);
      if (!e) continue;
      const top = firstLine(e.text ?? '').trim(), head = s.named ? top.toLowerCase() === s.name.toLowerCase() : isTitle(top);
      out.push({ key: `section-${s.id}`, kind: 'section', name: s.name, where: name, entryId: s.id, project, changed: e.updatedAt, ...(s.named || head ? {} : { byWords: true as const }), ...(head ? { headed: true as const } : {}), ...(holds(e) ? { lately: true as const } : {}) });
    }
  }
  // a note that is a Page is found by its words, as a note (store/notePages.ts)
  for (const p of getNotePages()) out.push({ key: `note-${p.id}`, kind: 'note', name: firstLine(p.words).trim() || t('reorgUntitled'), where: said(t('mobileNote')), entryId: p.id, project: null, changed: p.at });
  for (const e of getJournalEntries()) {
    if (e.pageType !== 'board' || e.deletedAt || e.purgedAt || getSystemKind(e)) continue;
    const project = projectOfEntry(e);
    out.push({ key: `board-${e.id}`, kind: 'board', name: w.titleOf(e), where: said(t('olBoard'), project && called.get(project)), entryId: e.id, project, changed: e.updatedAt, ...(liveBoxes(e.boxes ?? []).length && e.updatedAt !== e.createdAt ? { lately: true as const } : {}) });
  }
  return out;
}

const ORDER: Record<NamedKind, number> = { page: 0, note: 1, person: 2, section: 3, board: 4, project: 5 };
/** Her things and her people that go by what she typed, the nearest name first; of two as near, what is in the Project she is in, then the kind, then what changed last. */
export function findNamed(all: readonly Named[], people: readonly Found[], raw: string, here: string | null): NamedRow[] {
  const read = readFor(raw), word = read(raw.trim());
  if (word.length < 2) return [];
  const rows: NamedRow[] = [];
  const add = (n: Named) => {
    const s = read(n.name), at = s.indexOf(word);
    if (at >= 0) rows.push({ ...n, at, near: s === word ? 0 : at === 0 ? 1 : /[\p{L}\p{N}]/u.test(s[at - 1]!) ? 3 : 2 });
  };
  all.forEach((n) => { if (!n.byWords) add(n); });
  people.forEach((f) => { if (f.kind === 'person') add({ key: f.key, kind: 'person', name: f.text, where: f.where, entryId: f.entryId, boxId: f.boxId, project: null, changed: '' }); });
  const near = (n: NamedRow) => (here && n.project === here ? 0 : 1);
  return rows.sort((a, b) => a.near - b.near || near(a) - near(b) || ORDER[a.kind] - ORDER[b.kind] || b.changed.localeCompare(a.changed)).slice(0, MOST);
}

/** With nothing typed: the few things she was last at, but the one she is at. */
export const lately = (all: readonly Named[], here: string | null): Named[] => all.filter((n) => n.lately && n.entryId !== here).sort((a, b) => b.changed.localeCompare(a.changed)).slice(0, LATELY);
