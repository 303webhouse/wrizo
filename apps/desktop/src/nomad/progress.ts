import { useEffect, useState } from 'react';
import { subscribe, getJournalEntry, getProject, getStoryPlanByProjectId } from '../store/persistence';
import { partsOfDoc } from '../reorg/partsSeam';
import { countGoalWords, goalCount, type WritingGoal } from '../store/writingGoal';
import { goalState, reached, type GoalState } from './progressMath';
import { pickFigure, type Figure } from './figures';
import { settle } from './calm';

// HER PROGRESS, READ AT HER PAUSE (S3b; Fable's brief: "Typing comes first. Nothing Nomad draws (sky, sand, walk) may run on the typing path. Draw on its own layer, sleep while she types").
// THE TYPING PATH: the app saves as she writes, and the store tells its listeners. Nomad's listener does ONE thing in that call: it stamps the time (and lets the calm settle, nomad/calm.ts). The Page
// is read and counted only when about 1.5 s have passed with no save (her pause), by a half-second timer that otherwise does nothing. It reads the SAVED record through the store's own getters, never the
// editor, and writes nothing.
export const PAUSE_MS = 1500;

export interface Snapshot { pageId: string; words: number; state: GoalState; figure: Figure; moment: { goal: number; at: number } | null }

let changedAt = 0;
let pending = false;
let listening = false;
const onChange = (): void => { pending = true; settle(); };
function listen(): void {
  if (listening) return;
  listening = true;
  subscribe(() => { changedAt = Date.now(); onChange(); });
}

const pageIdOf = (hash: string): string | null => { const m = /^#\/page\/([^/?#]+)/.exec(hash); if (!m) return null; try { return decodeURIComponent(m[1]); } catch { return m[1]; } };

/** The Page as it is saved now, in the sky's terms; null when there is no such Page. */
function readNow(pageId: string, goal: WritingGoal | null): Omit<Snapshot, 'moment'> | null {
  const entry = getJournalEntry(pageId);
  if (!entry) return null;
  const text = entry.text ?? '';
  const words = countGoalWords(text);
  const state = goalState({ count: goal ? goalCount(text, goal) : words, goal: goal ? goal.n : null, words });
  // the figure is chosen from HER words: the Section's name, then its Plan rows, then the title, then her most-used words (nomad/figures.ts)
  const doc = partsOfDoc(entry);
  const sectionName = doc.parts[doc.here - 1]?.name ?? '';
  const planRows = entry.projectId ? (getStoryPlanByProjectId(entry.projectId)?.beatNotes ?? []).flatMap((b) => b.notes) : [];
  const title = entry.projectId ? getProject(entry.projectId)?.title ?? '' : '';
  return { pageId, words, state, figure: pickFigure({ sectionName, planRows, title, text, seed: pageId }) };
}

let current: Snapshot | null = null;
const subs = new Set<() => void>();
const publish = (next: Snapshot | null): void => { current = next; subs.forEach((fn) => fn()); };

/** Read at her pause: called by the half-second timer, and at once when she opens a Page or changes her goal. */
function take(goal: WritingGoal | null, force: boolean): void {
  if (!force && (!pending || Date.now() - changedAt < PAUSE_MS)) return;
  pending = false;
  const id = pageIdOf(location.hash);
  if (!id) { if (current) publish(null); return; }
  const t0 = performance.now();
  const now = readNow(id, goal);
  // how long one reading took, for the browser checks to read (a 50,000-word Page is counted here once a pause, never as she types)
  (window as unknown as { wrizoNomadReadMs?: number }).wrizoNomadReadMs = performance.now() - t0;
  if (!now) { if (current) publish(null); return; }
  const done = reached(current ? { pageId: current.pageId, number: current.state.number } : null, { pageId: now.pageId, number: now.state.number });
  publish({ ...now, moment: done === null ? (current?.pageId === now.pageId ? current.moment : null) : { goal: done, at: Date.now() } });
}

/** The sky's one driver (SkyLayer uses it): reads on arrival, on each Page, when the goal changes, and at each pause. */
export function useDriveProgress(goal: WritingGoal | null): Snapshot | null {
  const [value, setValue] = useState(current);
  useEffect(() => {
    listen();
    const fn = () => setValue(current);
    subs.add(fn);
    return () => { subs.delete(fn); };
  }, []);
  useEffect(() => {
    const opened = () => { current = null; take(goal, true); };
    take(goal, true);
    window.addEventListener('hashchange', opened);
    const timer = window.setInterval(() => take(goal, false), 500);
    return () => { window.removeEventListener('hashchange', opened); window.clearInterval(timer); };
  }, [goal]);
  return value;
}

/** Read what the driver last read (the doors use it). */
export function useProgress(): Snapshot | null {
  const [value, setValue] = useState(current);
  useEffect(() => { const fn = () => setValue(current); subs.add(fn); setValue(current); return () => { subs.delete(fn); }; }, []);
  return value;
}
