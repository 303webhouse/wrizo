// CHECK THIS SCRIPT (Fable, Dec 25, 8:55 pm; NOMAD): the app's own reading of a script, with no AI, and nothing kept. It lists only what is plainly so, each with her own words in it; no score, no count, nothing about style.
// Pure: no store, no screen. The caller gives the Sections in their order, this one as it stands (reorg/ScriptNamesTab.tsx NamesHost), and the line she is on, which is never held against her: she may be in the middle of it.
import type { ScriptEl } from '../types';
import { characterKey, headingSays, scriptNames } from './scriptNames';

/** unsaid: a name with nothing said under it · unnamed: a speech with no name over it · bracket: a parenthetical with nothing after it · empty: two headings with nothing between · where: a heading without INT. or EXT. ·
 *  when: a scene that does not say when, where the others do · twins: two names a letter apart, the seldom one first */
export type CheckKind = 'unsaid' | 'unnamed' | 'bracket' | 'empty' | 'where' | 'when' | 'twins';
export interface Finding { kind: CheckKind; section: string; element: string; words: string; next?: string }

const LONG = 64;
const tidy = (s: string): string => s.replace(/\s+/g, ' ').trim();
const clip = (s: string): string => (s.length <= LONG ? s : `${s.slice(0, LONG).replace(/\s+\S*$/, '')}…`);

/** The two are one letter apart: one changed, one more, or two side by side the other way round. */
export function letterApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
// GUARD 1 and GUARD 2, TWIN A and TWIN B: she numbered them, they are two
const NUMBERED = /\s+(?:#?\d+|[A-Z]|ONE|TWO|THREE|FOUR|FIVE|SIX)$/;

export function checkScript(sections: readonly { id: string; elements: readonly ScriptEl[] }[], form?: 'stage', here?: { section: string; element: string } | null): Finding[] {
  const mine = (section: string, id: string): boolean => !!here && here.section === section && here.element === id;
  // an empty line is nothing, but the one she stands on may be about to hold what is missing
  const list = sections.flatMap((s) => s.elements.map((el) => ({ section: s.id, el, words: tidy(el.text), hers: mine(s.id, el.id) }))).filter((x) => x.words || x.hers);
  const out: { at: number; found: Finding }[] = [];
  const add = (at: number, kind: CheckKind, words: string, next?: string): void => { const x = list[at]!; out.push({ at, found: { kind, section: x.section, element: x.el.id, words, ...(next !== undefined ? { next } : {}) } }); };
  const covered = new Set<number>();   // a parenthetical under a name nobody speaks for is that name's
  const headings: { at: number; when: boolean }[] = [];
  list.forEach((x, i) => {
    const t = x.el.t;
    if (t === 'character') {
      const name = characterKey(x.words);
      let j = i + 1;
      while (list[j]?.el.t === 'paren' && !list[j]!.hers) j += 1;
      if (!name || x.hers || list[j]?.hers || list[j]?.el.t === 'dialogue') return;
      for (let k = i + 1; k < j; k += 1) covered.add(k);
      add(i, 'unsaid', name);
    } else if (t === 'dialogue') {
      const over = list[i - 1]?.el.t;
      if (x.hers || over === 'dialogue') return;
      let k = i - 1;
      while (k >= 0 && (list[k]!.el.t === 'paren' || list[k]!.el.t === 'dialogue')) k -= 1;
      if (list[k]?.el.t !== 'character' && !list[i - 1]?.hers && !list[k]?.hers) add(i, 'unnamed', clip(x.words));
    } else if (t === 'paren') {
      const after = list[i + 1];
      if (form !== 'stage' && !covered.has(i) && !x.hers && !after?.hers && after?.el.t !== 'dialogue' && after?.el.t !== 'paren') add(i, 'bracket', `(${clip(x.words.replace(/^\(|\)$/g, ''))})`);   // on a stage play a direction may stand alone
    } else if (t === 'scene' && x.words) {
      let j = i + 1;
      while (list[j]?.el.t === 'transition' && !list[j]!.hers) j += 1;
      const after = list[j];
      if (after?.el.t === 'scene' && !after.hers && !x.hers) add(i, 'empty', clip(x.words), clip(after.words));
      if (form === 'stage') return;
      const says = headingSays(x.words);
      if (says.apart) return;
      if (!says.where) { if (!x.hers) add(i, 'where', clip(x.words)); return; }
      headings.push({ at: i, when: says.when });
    }
  });
  // only where the others do say when: two at least, and most of them
  const said = headings.filter((h) => h.when).length;
  if (said >= 2 && said * 3 >= headings.length * 2) for (const h of headings) if (!h.when && !list[h.at]!.hers) add(h.at, 'when', clip(list[h.at]!.words));
  // a name that speaks once or twice, a letter from one that speaks far more
  const who = scriptNames(sections).characters;
  for (const seldom of who) {
    if (seldom.speeches.length > 2 || seldom.name.length < 4) continue;
    const often = who.filter((o) => o !== seldom && o.name.length >= 4 && o.speeches.length >= Math.max(3, seldom.speeches.length * 3) && letterApart(seldom.name, o.name) && seldom.name.replace(NUMBERED, '') !== o.name.replace(NUMBERED, ''))
      .sort((a, b) => b.speeches.length - a.speeches.length)[0];
    const at = often ? list.findIndex((x) => x.el.t === 'character' && characterKey(x.words) === seldom.name) : -1;
    if (often && at >= 0 && !list[at]!.hers) add(at, 'twins', seldom.name, often.name);
  }
  return out.sort((a, b) => a.at - b.at).map((x) => x.found);
}
