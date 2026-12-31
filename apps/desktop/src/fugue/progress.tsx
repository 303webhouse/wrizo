import { useEffect } from 'react';
import { getJournalEntry, subscribe } from '../store/persistence';
import { distractionFree, useFlourishChosen } from '../store/flourish';
import { countGoalWords, goalBasis, goalCount, useWritingGoal, type WritingGoal } from '../store/writingGoal';
import { subscribeLineMeasure } from '../store/lineEquivalents';
import { goalState, reached } from '../nomad/progressMath';
import { lightAgain, lightTo } from './light';

// HER PROGRESS, READ AT HER PAUSE (nomad/progress.ts says why): the store's call as she writes only stamps the time; her Page is counted once, when 700 ms have passed without one. It moves the light, and at a goal it plays one of the four moments (fugue/moments.ts, fetched then).
const PAUSE = 700;
let changedAt = 0, pending = false, listening = false, lit = false;
let last: { pageId: string; number: number; goalKey: string; basis: number } | null = null;
const pageIdOf = (): string | null => { const m = /^#\/page\/([^/?#]+)/.exec(location.hash); if (!m) return null; try { return decodeURIComponent(m[1]!); } catch { return m[1]!; } };

function take(goal: WritingGoal | null, force: boolean): void {
  if (!force && (!pending || performance.now() - changedAt < PAUSE)) return;
  pending = false;
  const id = pageIdOf(), entry = id ? getJournalEntry(id) : null, board = entry?.pageType === 'board';
  document.documentElement.toggleAttribute('data-fugue-over', !entry || board);   // over a Board and in the other rooms the light keeps to the back
  if (!id || !entry || board) { last = null; if (!lit) { lit = true; lightTo(0.3); } return; }   // a room she comes to first of all has the light at rest
  const text = entry.text ?? '', count = goal ? goalCount(text, goal) : 0, state = goalState({ count, goal: goal ? goal.n : null, words: countGoalWords(text) }), now = { pageId: id, number: state.number, goalKey: goal ? `${goal.n}${goal.unit}` : '0', basis: goalBasis(goal) };
  const done = goal && reached(last && last.basis === now.basis ? last : null, now) !== null && !distractionFree();
  last = now; lit = true;
  if (done) { void import('./moments').then((m) => m.moment(() => lightTo(state.frac ?? 0, 1800))).catch(() => lightTo(state.frac ?? 0)); return; }
  lightTo(goal ? state.frac ?? 0 : 0);
}

/** Drives the light: on arrival, on each Page, when her goal changes, and at each pause. */
export function FugueProgress() {
  const goal = useWritingGoal(), light = useFlourishChosen('volant');
  useEffect(() => { document.documentElement.toggleAttribute('data-fugue-no-light', !light); }, [light]);   // her switch, "Light Behind the Page"
  useEffect(() => {
    if (!listening) { listening = true; subscribe(() => { changedAt = performance.now(); pending = true; }); }
    let page = pageIdOf();
    const opened = (): void => { page = pageIdOf(); last = null; take(goal, true); window.setTimeout(lightAgain, 420); };
    take(goal, true);
    const settled = [300, 1200].map((ms) => window.setTimeout(() => { take(goal, true); lightAgain(); }, ms)), anew = goal?.unit === 'lines' ? subscribeLineMeasure(() => take(goal, true)) : null;
    window.addEventListener('hashchange', opened);
    const timer = window.setInterval(() => { if (pageIdOf() !== page) opened(); else take(goal, false); }, 250);
    return () => { settled.forEach((n) => window.clearTimeout(n)); anew?.(); window.removeEventListener('hashchange', opened); window.clearInterval(timer); };
  }, [goal]);
  return null;
}
