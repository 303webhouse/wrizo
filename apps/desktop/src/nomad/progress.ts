import { useEffect, useState } from 'react';
import { subscribe, getJournalEntry, getProject, getStoryPlanByProjectId, storedCardsMark } from '../store/persistence';
import { partsOfDoc } from '../reorg/partsSeam';
import { countGoalWords, goalBasis, goalCount, type WritingGoal } from '../store/writingGoal';
import { goalSeed, goalState, reached, seedParts, skyGoal, type GoalState } from './progressMath';
import { chooseFigure, lastWords, upTo, upToLine } from './sky/choose';
import { countLineEquivalents, subscribeLineMeasure } from '../store/lineEquivalents';
import { pickFigure, type Figure } from './figures';
import { litCount } from './stars';
import { isLifted, settle } from './calm';
import { keepFinished, skyOf, type KeptGoal } from './keep';
import { NEW_LAND } from './newLand';
import { goalReached } from './turn';

// HER PROGRESS, READ AT HER PAUSE (S3b; Fable's brief: "Typing comes first. Nothing Nomad draws (sky, sand, walk) may run on the typing path. Draw on its own layer, sleep while she types").
// THE TYPING PATH: the app saves as she writes, and the store tells its listeners. Nomad's listener does ONE thing in that call: it stamps the time. (While the calm is lifted, and only then, it also
// asks just AFTER that call whether her Page's words changed, and lets the calm settle if they did: the store speaks for other records and for a sync's answer too, and those are not her writing.) The Page
// is read and counted only when about 1.5 s have passed with no save (her pause), by a half-second timer that otherwise does nothing. It reads the SAVED record through the store's own getters, never the
// editor. At a finished goal, and only then, it has the goal kept (nomad/keep.ts, S4c).
export const PAUSE_MS = 1500;

/** The goal just finished: its number, its seed and the figure it finished (nomad/progressMath.ts). */
export interface Moment { goal: number; at: number; seed: string; figure: string }
export interface Snapshot { pageId: string; words: number; state: GoalState; goalKey: string; figure: Figure; section: string; partIds: string[]; partNames: string[]; kept: KeptGoal[]; moment: Moment | null; docId: string; docWords: number /* her whole Page's words: the land's (nomad/duneRoom.ts) */; basis: number /* what the count stands on (store/writingGoal.ts) */ }

let changedAt = 0;
let pending = false;
let listening = false;
// her Page as it was last read: its words, and (a Board) the stored list of its Cards, which is a new list at every write of them. Compared, never read.
let seen: { id: string; text: string; cards: unknown } | null = null;
function wrote(): boolean {
  const id = pageIdOf(location.hash);
  if (!id || !seen || seen.id !== id) return true;
  const entry = getJournalEntry(id);
  return !entry || (entry.text ?? '') !== seen.text || storedCardsMark(id) !== seen.cards;
}
const onChange = (): void => { pending = true; if (isLifted()) window.setTimeout(() => { if (isLifted() && wrote()) settle(); }, 0); };
function listen(): void {
  if (listening) return;
  listening = true;
  subscribe(() => { changedAt = Date.now(); onChange(); });
}

const pageIdOf = (hash: string): string | null => { const m = /^#\/page\/([^/?#]+)/.exec(hash); if (!m) return null; try { return decodeURIComponent(m[1]); } catch { return m[1]; } };

// THE FIGURE SHE IS ON STAYS THE SAME from its first star to her goal, whatever she writes meanwhile (Fable, Dec 25): it is chosen from her words, and a word used once more would have moved every star already out. For this visit only, never saved
const holding = new Map<string, Figure>();
/** What stood on her Pages when this count began: the last thousand words before it, taken from the Sections before this one when it has fewer of its own. */
function wordsBefore(stood: string, before: readonly string[]): string[] {
  let out = lastWords(stood, 1000);
  for (let i = before.length - 1; i >= 0 && out.length < 1000; i -= 1) out = [...lastWords(getJournalEntry(before[i]!)?.text ?? '', 1000 - out.length), ...out];
  return out;
}
/** The Page as it is saved now, in the sky's terms; null when there is no such Page. */
function readNow(pageId: string, asked: WritingGoal | null): Omit<Snapshot, 'moment'> | null {
  const goal = NEW_LAND ? skyGoal(asked) : asked;
  const entry = getJournalEntry(pageId);
  if (!entry) return null;
  const text = entry.text ?? '';
  seen = { id: pageId, text, cards: storedCardsMark(pageId) };
  const words = countGoalWords(text);
  const count = goal ? goalCount(text, goal) : words, state = goalState({ count, goal: goal ? goal.n : null, words });
  // the figure is chosen from HER words: the Section's name, then its Plan rows, then the title, then her most-used words (nomad/figures.ts)
  const doc = partsOfDoc(entry);
  const sectionName = doc.parts[doc.here - 1]?.name ?? '';
  const planRows = entry.projectId ? (getStoryPlanByProjectId(entry.projectId)?.beatNotes ?? []).flatMap((b) => b.notes) : [];
  const title = entry.projectId ? getProject(entry.projectId)?.title ?? '' : '';
  const partIds = doc.parts.map((p) => p.id);
  const partNames = doc.parts.map((p) => p.name);
  const docWords = doc.parts.reduce((sum, p) => sum + (p.id === pageId ? words : p.words), 0) || words;
  const goalKey = goal ? `${goal.n}${goal.unit}` : '0', on = goalSeed(pageId, state.number, goalKey);
  const kept = skyOf(partIds);
  // on the land drawn again it is chosen when the count begins, from what she had written by then (Nick, Dec 26), and no other Section of this Page is on the same one
  // (a goal in lines: as far as the line it began at. Reckoned from her words for each line it moved as she wrote on, and after a reload it was another constellation; NOMAD, Dec 26)
  const begun = state.number * (goal?.n ?? 0), stood = (): string => (goal?.unit === 'lines' ? upToLine(text, begun, countLineEquivalents) : upTo(text, begun));
  const drawn = (): Figure => chooseFigure({ words: wordsBefore(stood(), partIds.slice(0, Math.max(0, doc.here - 1))), used: [...kept.map((g) => String(g.figure ?? '')), ...[...holding].filter(([s]) => s !== on && !kept.some((g) => g.seed === s) && partIds.includes(seedParts(s).pageId)).map(([, f]) => f.name)], hints: [sectionName, ...planRows, title], seed: on });
  const figure = holding.get(on) ?? (NEW_LAND ? drawn() : pickFigure({ sectionName, planRows, title, text, seed: pageId }));
  if (NEW_LAND || litCount({ frac: state.frac, words: state.wordsInFigure }) > 0) holding.set(on, figure);
  return { pageId, words, state, goalKey, figure, section: sectionName, partIds, partNames, kept, docId: doc.doc.id || pageId, docWords, basis: goalBasis(goal) };
}

let current: Snapshot | null = null;
let lastGoal: WritingGoal | null = null;
const subs = new Set<() => void>();
const publish = (next: Snapshot | null): void => { current = next; subs.forEach((fn) => fn()); };

/** Read at her pause: called by the half-second timer, and at once when she opens a Page or changes her goal. */
function take(goal: WritingGoal | null, force: boolean): void {
  lastGoal = goal;
  if (!force && (!pending || Date.now() - changedAt < PAUSE_MS)) return;
  pending = false;
  const id = pageIdOf(location.hash);
  if (!id) { if (current) publish(null); return; }
  const t0 = performance.now();
  const now = readNow(id, goal);
  // how long one reading took, for the browser checks to read (a 50,000-word Page is counted here once a pause, never as she types)
  (window as unknown as { wrizoNomadReadMs?: number }).wrizoNomadReadMs = performance.now() - t0;
  if (!now) { if (current) publish(null); return; }
  const done = reached(current && current.basis === now.basis ? { pageId: current.pageId, number: current.state.number, goalKey: current.goalKey } : null, { pageId: now.pageId, number: now.state.number, goalKey: now.goalKey });
  let moment = current?.pageId === now.pageId ? current.moment : null;
  if (done !== null) {
    const seed = goalSeed(now.pageId, done, now.goalKey);
    moment = { goal: done, at: Date.now(), seed, figure: (holding.get(seed) ?? now.figure).name };
    keepFinished(now.pageId, { seed: moment.seed, section: now.section, figure: moment.figure });
    now.kept = skyOf(now.partIds);
    goalReached();
  }
  publish({ ...now, moment });
}

/** After "Clear the sky" or its Undo: read again at once; a cleared sky has no last goal left to look up. */
export function readAgain(forgetMoment: boolean): void {
  if (forgetMoment && current) current = { ...current, moment: null };
  take(lastGoal, true);
}

/** The sky's one driver (SkyLayer uses it): reads on arrival, on each Page, when the goal changes, and at each pause. */
export function useDriveProgress(goal: WritingGoal | null): Snapshot | null {
  const [value, setValue] = useState(current);
  useEffect(() => {
    listen();
    const fn = () => setValue(current);
    subs.add(fn);
    // the sky gone (another theme): the next one starts fresh, so words written meanwhile finish nothing here
    return () => { subs.delete(fn); current = null; };
  }, []);
  useEffect(() => {
    const opened = () => { const had = current; current = null; take(goal, true); if (had && !current) publish(null); };
    take(goal, true);
    const anew = goal?.unit === 'lines' ? subscribeLineMeasure(() => take(goal, true)) : null;   // the same Page, its lines longer or shorter
    window.addEventListener('hashchange', opened);
    // the router's own doors change the address without a hashchange (the World's door does): the last Page's stars stood over her Timeline until she wrote again (the walk, Dec 23). The half-second look sees it
    // opened straight onto a Page, the first reading comes before her saved Page is there and finds nothing: on the new land it is asked again until it is (what she has written draws her stars and her walk)
    const timer = window.setInterval(() => { if (NEW_LAND && !current && pageIdOf(location.hash)) take(goal, true); else if (current && pageIdOf(location.hash) !== current.pageId) opened(); else take(goal, false); }, 500);
    return () => { anew?.(); window.removeEventListener('hashchange', opened); window.clearInterval(timer); };
  }, [goal]);
  return value;
}

/** Read what the driver last read (the doors use it). */
export function useProgress(): Snapshot | null {
  const [value, setValue] = useState(current);
  useEffect(() => { const fn = () => setValue(current); subs.add(fn); setValue(current); return () => { subs.delete(fn); }; }, []);
  return value;
}
