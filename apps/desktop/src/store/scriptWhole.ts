// SCRIPT batch 3, item 13: a screenplay Page's Sections are one script (the review's finding 17). The one list of them, read by the screen and the PDF alike,
// so their page numbers cannot drift. A set the app made (loose pages share one) is not a script. Reads the store, writes none of it.
import type { JournalEntry, ScriptEl } from '../types';
import { isEpisodeByNames, isFilmByNames } from '../reorg/sectionAsks';
import { flattenScenes } from './scriptDoc';
import { lineLedger, type LedgerEntry } from './scriptLedger';
import { scriptFormOf } from './scriptMetrics';
import { paginate, type Page, type Placed } from './scriptPaginate';
import { compareSections } from './place';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from './persistence';
import { storedRowToken } from './persistence/entries';

export const scriptElements = (e: JournalEntry): ScriptEl[] => (e.script ? flattenScenes(e.script.scenes) : []);
export const hasScriptWords = (e: JournalEntry): boolean => scriptElements(e).some((el) => el.text.trim());

/** The screenplay Sections of a set, in her order. */
export const scriptSections = (projectId: string): JournalEntry[] => getBinderPages(projectId).filter((e) => e.pageType === 'script').sort(compareSections);

// A FILM RUNS ON (Fable, Dec 27): a Feature's and a Short Film's Sections are one running script, with no new sheet at a Section. Told by the Sections' names,
// and nothing is stored. Television and plays keep their new sheet at an act.
export const runsOn = (sections: readonly JournalEntry[]): boolean =>
  sections.length > 1 && !sections.some(scriptFormOf) && isFilmByNames(sections.map((e) => e.pageSettings?.name ?? ''));
/** A Section's lines where another follows them: without the blank ones waiting under her last words. */
export function toLast(elements: ScriptEl[]): ScriptEl[] { let n = elements.length; while (n > 0 && !elements[n - 1]!.text.trim()) n -= 1; return n === elements.length ? elements : elements.slice(0, n); }

// TELEVISION SAYS ITS ACTS (Fable, Dec 27): each act's own name in capitals at its head, END OF it at its foot; the Cold Open, the Teaser and the Tag the same.
// Told by the Sections' names and drawn, never stored. A name or a foot she typed herself there is not said again.
export const saysActs = (sections: readonly JournalEntry[]): boolean => !sections.some(scriptFormOf) && isEpisodeByNames(sections.map((e) => e.pageSettings?.name ?? ''));
export interface ActLines { head: string; foot: string }
const plain = (s: string): string => s.toUpperCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function actLines(name: string | undefined, elements: ScriptEl[]): ActLines | null {
  const act = (name ?? '').replace(/\s+/g, ' ').trim().toUpperCase(), written = elements.filter((e) => e.text.trim());
  if (!act || !written.length) return null;
  const foot = `END OF ${act}`;
  return { head: plain(written[0]!.text) === plain(act) ? '' : act, foot: plain(written[written.length - 1]!.text) === plain(foot) ? '' : foot };
}
const actEntry = (id: string, t: 'scene' | 'transition', spaceBefore: number): LedgerEntry => ({ id, t, lines: 1, spaceBefore, mayBreak: false, speech: null, contdLines: 0, sentenceEnds: [] });
/** An act's lines as the paginator counts them: its head travels with what follows (as a scene's heading does), its foot with what is before it. */
export const actLedger = (section: string, ledger: LedgerEntry[], act: ActLines): LedgerEntry[] => [
  ...(act.head ? [actEntry(`act-head:${section}`, 'scene', 0)] : []), ...ledger, ...(act.foot ? [actEntry(`act-foot:${section}`, 'transition', 1)] : []),
];
/** What each of those counted lines says. */
export const actSaid = (section: string, act: ActLines): ReadonlyMap<string, string> => new Map([[`act-head:${section}`, act.head], [`act-foot:${section}`, act.foot]]);

/** What stands before and after the open Section in a running script, as the paginator counts it. */
export interface Running { lead: LedgerEntry[]; leadEls: ScriptEl[]; tail: LedgerEntry[] }
/** A sheet of the open Section, with what stands above her lines on it. */
export type RunPage = Page & { above?: Placed[] };

/** The open Section's sheets in a running script: those that hold a line of hers. `before` is the sheets ahead of the first of them, `total` the whole script's. */
export function runningPages(run: Running, mine: LedgerEntry[], elements: ScriptEl[]): { pages: RunPage[]; before: number; total: number } {
  const all = paginate([...run.lead, ...mine, ...run.tail]);
  const hers = new Set(mine.map((e) => e.id)), ahead = new Set(run.lead.map((e) => e.id));
  const held = all.filter((p) => p.placed.some((x) => hers.has(x.entry.id)));
  const before = held[0]?.index ?? Math.max(0, all.length - 1);
  const pages = held.map((p): RunPage => ({ index: p.index - before, linesUsed: p.linesUsed, placed: p.placed.filter((x) => hers.has(x.entry.id)), above: p.placed.filter((x) => ahead.has(x.entry.id)) }));
  // a blank line waiting under her last words takes no room in the file where another Section follows it
  const words = elements.some((e) => e.text.trim());
  const counted = run.tail.length || !words ? new Set(toLast(elements).map((e) => e.id)) : hers;
  const total = counted.size === hers.size ? all.length : paginate([...run.lead, ...mine.filter((e) => counted.has(e.id)), ...run.tail]).length;
  return { pages: pages.length ? pages : [{ index: 0, placed: [], linesUsed: 0 }], before, total: Math.max(1, total) };
}

/** How many sheets these Sections take: as one running script, or each by itself. The kind is asked of the whole script (`all`), not of the ones going out. */
export function scriptPageCount(going: readonly JournalEntry[], all: readonly JournalEntry[]): number {
  const full = going.filter(hasScriptWords);
  if (runsOn(all)) return paginate(full.flatMap((e, i) => lineLedger(i < full.length - 1 ? toLast(scriptElements(e)) : scriptElements(e)))).length;
  const acted = saysActs(all);
  return going.reduce((n, e) => n + Math.max(1, paginate(sectionLedger(e, acted)).length), 0);
}
/** One Section's lines where it takes sheets of its own: with its act's head and foot where it says them. */
function sectionLedger(e: JournalEntry, acted: boolean): LedgerEntry[] {
  const elements = scriptElements(e), act = acted ? actLines(e.pageSettings?.name, elements) : null;
  return act ? actLedger(e.id, lineLedger(toLast(elements)), act) : lineLedger(elements, scriptFormOf(e));
}

/** What the rest of the script gives the open Section. */
export interface ScriptRest {
  /** The sheets of the Sections before it: its first sheet is page `before + 1`. A Section with no words adds none, as in the PDF. */
  before: number;
  /** This Section's place among the script Sections, from 1: a play's act. */
  act: number;
  /** The sheets of the Sections after it. */
  after: number;
  /** The scene headings and character cues of the other Sections, which the suggestions read: those before it, and those after. */
  earlier: ScriptEl[];
  later: ScriptEl[];
  /** Changes only when another Section does. */
  key: string;
  /** A film: the other Sections' lines, which hers run on from and into. Then `before` and `after` are not read. */
  running?: Running;
  /** A television episode: the open Section's name, which its sheets say (actLines). */
  actName?: string;
}
const ALONE: ScriptRest = { before: 0, act: 1, after: 0, earlier: [], later: [], key: '' };

// one Section's sheets, names and scene pages, kept until it is saved again: the count wraps and paginates the whole Section
type Read = { at: string; acted: boolean; sheets: number; names: ScriptEl[]; scenes: [string, number][]; elements: ScriptEl[]; ledger: LedgerEntry[] };
const kept = new Map<string, Read>();
function read(e: JournalEntry, acted = false): Read {
  const was = kept.get(e.id);
  if (was && was.at === e.updatedAt && was.acted === acted) return was;
  const elements = scriptElements(e);
  const pages = hasScriptWords(e) ? paginate(sectionLedger(e, acted)) : [];
  const laid = hasScriptWords(e) ? toLast(elements) : [];
  const now: Read = {
    at: e.updatedAt,
    acted,
    elements: laid,
    ledger: lineLedger(laid, scriptFormOf(e)),
    sheets: hasScriptWords(e) ? Math.max(1, pages.length) : 0,
    names: elements.filter((el) => el.t === 'scene' || el.t === 'character'),
    scenes: pages.flatMap((p) => p.placed.filter((x) => x.entry.t === 'scene').map((x): [string, number] => [x.entry.id, p.index])),
  };
  kept.set(e.id, now);
  return now;
}

/** The page of the whole script each scene heading stands on, by the heading's id: the PDF's own pages (the Scenes tab prints them). */
export function scenePages(entryId: string): Map<string, number> {
  const row = (storedRowToken(entryId).row ?? getJournalEntry(entryId)) as JournalEntry | null;
  const project = row?.projectId ? getProject(row.projectId) : null;
  const out = new Map<string, number>();
  let before = 0;
  const list = project && !isAutoSet(project) ? scriptSections(project.id) : row ? [row] : [];
  if (runsOn(list)) {
    const full = list.filter(hasScriptWords);
    for (const page of paginate(full.flatMap((e, i) => (i < full.length - 1 ? read(e).ledger : lineLedger(scriptElements(e))))))
      for (const x of page.placed) if (x.entry.t === 'scene' && !out.has(x.entry.id)) out.set(x.entry.id, page.index + 1);
    return out;
  }
  const acted = list.length > 1 && saysActs(list);
  for (const e of list) {
    const s = read(e, acted);
    for (const [id, page] of s.scenes) if (!out.has(id)) out.set(id, before + page + 1);
    before += s.sheets;
  }
  return out;
}

export function restOfScript(entryId: string): ScriptRest {
  // the open Section's set, without copying its whole script out of the store (a Section not yet saved has no row: ask the store for it)
  const row = (storedRowToken(entryId).row ?? getJournalEntry(entryId)) as JournalEntry | null;
  const project = row?.projectId ? getProject(row.projectId) : null;
  if (!project || isAutoSet(project)) return ALONE;
  const all = scriptSections(project.id);
  const found = all.findIndex((e) => e.id === entryId);
  const at = found < 0 ? all.length : found;           // not saved yet: a new Section goes last
  const others = all.filter((e) => e.id !== entryId);
  if (!others.length) return ALONE;
  const film = runsOn(all), acted = !film && saysActs(all);
  const earlier = others.slice(0, at).map((e) => read(e, acted));
  const later = others.slice(at).map((e) => read(e, acted));
  const actName = acted ? row?.pageSettings?.name ?? '' : undefined;
  return {
    ...(actName === undefined ? {} : { actName }),
    ...(film ? { running: { lead: earlier.flatMap((s) => s.ledger), leadEls: earlier.flatMap((s) => s.elements), tail: later.flatMap((s) => s.ledger) } } : {}),
    before: earlier.reduce((n, s) => n + s.sheets, 0),
    act: at + 1,
    after: later.reduce((n, s) => n + s.sheets, 0),
    earlier: earlier.flatMap((s) => s.names),
    later: later.flatMap((s) => s.names),
    key: `${at}|${film ? 'film|' : ''}${actName === undefined ? '' : `act:${actName}|`}${others.map((e) => `${e.id}:${e.updatedAt}`).join('|')}`,
  };
}
