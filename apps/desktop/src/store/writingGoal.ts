import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { countLineEquivalents, lineMeasureVersion, subscribeLineMeasure } from './lineEquivalents';
import { readLead, readMarks, removeMarkers } from './markRuns';
import { wordsOnly } from '../reorg/footnotes';
import { withFigureWords } from './wordCount';
import { LEAST_LINES, LEAST_WORDS } from '../nomad/progressMath';
import { NEW_LAND } from '../nomad/newLand';

// CD1 S6 — the goal system's one writer-level target. A tiny
// module-level store, the EXACT shape of store/forwardLock.ts (KEY
// constant, DEFAULT, get/set/use hook triad) — zero-schema, one writer-wide
// value (not per-page). A default target SHIPS (the brief's own fence: 24
// line-equivalents); clearing it (null) disables every instrument
// (progress hairline + the glow) everywhere, on every page, until the
// writer sets a new one.
//
// The unit is stored WITH the number, so a goal always means what it was set
// as. A bare number in storage is a goal set before units existed, and it
// keeps the meaning it had then: line-equivalents (store/lineEquivalents.ts).
// Time is not a unit here: nothing records real writing minutes yet.
export type GoalUnit = 'lines' | 'words';
export interface WritingGoal { n: number; unit: GoalUnit }

const KEY = 'wrizo-writing-goal-lines';
export const DEFAULT_GOAL_LINES = 24;
const DEFAULT_GOAL: WritingGoal = { n: DEFAULT_GOAL_LINES, unit: 'lines' };

function valid(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n > 0;
}

function load(): WritingGoal | null {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (raw === null) return DEFAULT_GOAL; // never set — the shipped default
    if (raw === '') return null; // explicitly cleared
    if (raw.trim().startsWith('{')) {
      const v = JSON.parse(raw) as { n?: unknown; unit?: unknown };
      return valid(v.n) && (v.unit === 'lines' || v.unit === 'words') ? { n: v.n, unit: v.unit } : null;
    }
    const n = Number(raw);
    return valid(n) ? { n, unit: 'lines' } : null;
  } catch {
    return DEFAULT_GOAL;
  }
}

// IN NOMAD A GOAL IS A PAGE AT THE LEAST (Nick, Dec 26, 6:02 pm: "I'm also good with a minimum number goal that can be set in Nomad like 250 words"): each one brings a constellation or a walk of its own, and none comes twice until all have been. A smaller goal of hers stays as she saved
// it and counts again in every other theme.
export const leastGoal = (theme: string | null, unit: GoalUnit): number => (NEW_LAND && theme === 'nomad' ? (unit === 'words' ? LEAST_WORDS : LEAST_LINES) : 1);
const inTheme = (g: WritingGoal | null, theme: string | null): WritingGoal | null => (g && g.n < leastGoal(theme, g.unit) ? { ...g, n: leastGoal(theme, g.unit) } : g);
/** What she typed as a goal: a whole number above nothing and not under this theme's least; anything else clears it. */
export function goalFrom(draft: string, unit: GoalUnit, theme: string | null): WritingGoal | null { const n = Number(draft); return Number.isFinite(n) && n > 0 ? inTheme({ n: Math.round(n), unit }, theme) : null; }

let current: WritingGoal | null = load();
const subs = new Set<(v: WritingGoal | null) => void>();
// THE VISIT'S GOAL (FIX, piece E; Nick, Dec 5: Start Writing, signed in, is a new Free Write with a goal of 250 words): a goal for the Page she is on, held in memory only. It stands in front
// of her saved goal while the Page is open and is never written to storage, so her own goal is as she left it the moment the visit ends.
let visit: WritingGoal | null = null;
const effective = (): WritingGoal | null => visit ?? current;
const visitSubs = new Set<(on: boolean) => void>();
export function setVisitGoal(next: WritingGoal | null): void {
  visit = next;
  subs.forEach(fn => fn(effective()));
  visitSubs.forEach(fn => fn(visit !== null));
}
// HER SAVED GOAL (fix-intake-250 mend, Fable Dec 5, 9:43 pm): what the account mirror and the two places she sets her goal read. The visit's goal never reaches them, so it cannot be saved.
const savedSubs = new Set<(v: WritingGoal | null) => void>();
export function useSavedWritingGoal(): WritingGoal | null {
  const [saved, setSaved] = useState(current);
  useEffect(() => {
    savedSubs.add(setSaved);
    setSaved(current);
    return () => { savedSubs.delete(setSaved); };
  }, []);
  return saved;
}
export function useVisitGoalOn(): boolean {
  const [on, setOn] = useState(visit !== null);
  useEffect(() => {
    visitSubs.add(setOn);
    setOn(visit !== null);
    return () => { visitSubs.delete(setOn); };
  }, []);
  return on;
}

// `next === null` clears the target (the inline edit's "clear" affordance) —
// stored as an explicit empty string so a cleared goal is distinguishable
// from "never touched" (which would otherwise both read back as null/absent
// from localStorage and silently resurrect the default on the next load).
export function setWritingGoal(next: WritingGoal | null): void {
  current = next;
  try { localStorage.setItem(KEY, next == null ? '' : JSON.stringify({ n: next.n, unit: next.unit })); } catch { /* ignore */ }
  subs.forEach(fn => fn(effective()));
  savedSubs.forEach(fn => fn(current));
}

// Dev and the local harness only. A packaged build loads file:// and does not
// expose a goal writer on window. Vite dev is import.meta.env.DEV. The
// harness serves the production bundle from 127.0.0.1, so that host is the
// harness half of the same check.
function goalSeamOpen(): boolean {
  const dev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true;
  if (dev) return true;
  if (typeof location === 'undefined') return false;
  const host = location.hostname;
  return host === '127.0.0.1' || host === 'localhost' || host === '::1';
}

if (typeof window !== 'undefined' && goalSeamOpen()) {
  (window as unknown as { wrizoSetWritingGoal?: typeof setWritingGoal }).wrizoSetWritingGoal = setWritingGoal;
}

export function useWritingGoal(): WritingGoal | null {
  const [value, setValue] = useState(effective());
  useEffect(() => {
    const fn = (v: WritingGoal | null) => setValue(v);
    subs.add(fn);
    setValue(effective());
    return () => { subs.delete(fn); };
  }, []);
  const theme = typeof document === 'undefined' ? null : document.documentElement.getAttribute('data-theme');
  // a goal in lines is counted again when a line of her page becomes longer or shorter (another face, another size, another view)
  useSyncExternalStore(subscribeLineMeasure, value?.unit === 'lines' ? lineMeasureVersion : never, never);
  return useMemo(() => inTheme(value, theme), [value, theme]);
}
const never = (): number => 0;
/** What a count of this goal stands on: another number means it was counted anew, and a goal passed by counting anew was not reached by her (components/WritingIncentives.tsx, nomad/progress.ts). */
export const goalBasis = (goal: WritingGoal | null): number => (goal?.unit === 'lines' ? lineMeasureVersion() : 0);

/** Words the writer wrote: line tokens and emphasis markers are not words, neither is a lone mark like "—", and neither is a footnote (its marker and its note line). */
export function countGoalWords(text: string): number {
  let n = 0;
  for (const line of wordsOnly(withFigureWords(text)).split('\n')) {
    const rest = line.slice(readLead(line, { headings: true, lists: true }).length);
    for (const w of removeMarkers(rest, readMarks(rest)).split(/\s+/)) if (/[\p{L}\p{N}]/u.test(w)) n++;
  }
  return n;
}

/** How far `text` is toward `goal`, in the goal's own unit. */
export function goalCount(text: string, goal: WritingGoal): number {
  return goal.unit === 'words' ? countGoalWords(text) : countLineEquivalents(text);
}

export function goalFraction(text: string, goal: WritingGoal | null): number {
  if (goal == null || goal.n <= 0) return 0;
  return Math.max(0, Math.min(1, goalCount(text, goal) / goal.n));
}
