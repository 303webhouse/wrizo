import type { ScriptEl, ScriptElType } from '../types';
import { upperFor, type ScriptForm } from './scriptMetrics';

// S1 — smart conversions that happen WHILE typing (live), distinct from the
// autocomplete popover. Pure/testable, no DOM.

// A leading int./ext./i/e, followed by a period, a space or a slash, promotes
// an action element to a scene heading, live — as soon as it's recognizable,
// not on commit. SCRIPT #7: the mark must be finished, so Interesting, Extra and
// Estelle stay action; and EST counts only in capitals, because "Est. 1962" is
// a sentence.
const SLUGLINE_PROMOTE_RE = /^\s*(int|ext|i\/e)[.\s/]/i;
const ESTABLISHING_PROMOTE_RE = /^\s*EST[.\s/]/;

export function shouldPromoteToScene(text: string): boolean {
  return SLUGLINE_PROMOTE_RE.test(text) || ESTABLISHING_PROMOTE_RE.test(text);
}

// SCRIPT #7: a parenthetical wears its parentheses once the line is left. A finished one is untouched; a blank one stays blank.
export function withParentheses(text: string): string {
  const s = text.trim();
  if (!s) return text;
  const opens = s.startsWith('(');
  const closes = s.endsWith(')');
  if (opens && closes) return text;
  if (opens) return `${s})`;
  return closes && !s.includes('(') ? `(${s}` : `(${s})`;
}

// a play's At Rise (her pick, never the page's own): it says so, once, before her words
export function withAtRise(text: string): string {
  const s = text.trim();
  return !s || /^at rise\b/i.test(s) ? text : `AT RISE: ${s}`;
}
// what a line becomes when it is left: a parenthetical wears its parentheses, and so does a play's direction; At Rise says so; capitals where its kind prints them
export function commitText(t: ScriptElType, text: string, form?: ScriptForm): string {
  let out = t === 'paren' || (form && t === 'action') ? withParentheses(text) : text;
  if (form && t === 'shot') out = withAtRise(out);
  return upperFor(t, form) ? out.toUpperCase() : out;
}

// SCRIPT batch 2, item 2 — the page furniture of a speech broken across a page: (MORE) under its last line on one page, and its cue with
// (CONT'D) over the rest on the next. Drawn by the paginator's renderer, never stored: the writer's text holds neither.
export const MORE_MARK = '(MORE)';
export const CONTD_MARK = "(CONT'D)";
/** The cue drawn over a continued speech: the writer's cue with (CONT'D) after it, once (a cue that already ends in (CONT'D) keeps the one). */
export function contdCue(cueText: string): string {
  const base = cueText.replace(/\s*\(CONT'D\)\s*$/i, '').trim();
  return `${base} ${CONTD_MARK}`;
}

// Auto (CONT'D): committing a character element whose name (sans extension)
// matches the most recent PRIOR character element, with at least one action
// element between them, gains " (CONT'D)" — unless it's already present.
// WHAT SHE TAKES OUT BY HAND STAYS OUT (Fable, Dec 26, 9:28 am; NOMAD's play: it was written back each time she left the line). `was` is the line as it stood when she came to it: a cue whose name is the one it had is left alone, with the bracket gone or
// with nothing changed at all. A cue she types, or gives another name, gains it as before.
const bareCue = (s: string): string => s.replace(/\s*\(CONT['’]D\)\s*$/i, '').trim().toUpperCase();
export function applyAutoContd(elements: ScriptEl[], activeIndex: number, text: string, was?: { t: ScriptElType; text: string } | null): string {
  const el = elements[activeIndex];
  if (!el || el.t !== 'character') return text;
  // (a name not yet in capitals was never left: she typed it and went to another Page, and it is finished now)
  if (was?.t === 'character' && was.text.trim() && was.text === was.text.toUpperCase() && bareCue(was.text) === bareCue(text)) return text;
  if (/\(CONT'D\)\s*$/i.test(text)) return text;
  const currentName = text.split('(')[0].trim().toUpperCase();
  if (!currentName) return text;
  let sawAction = false;
  for (let i = activeIndex - 1; i >= 0; i--) {
    const other = elements[i];
    // A NEW SCENE BEGINS AGAIN (NOMAD, Dec 26; forty pages typed): whoever spoke last in one scene and first in the next was written (CONT'D) there, on 37 of 38 scenes. It says a speech goes on past an action, and no speech goes on past a heading
    if (other.t === 'scene') return text;
    if (other.t === 'character') {
      const priorName = other.text.split('(')[0].trim().toUpperCase();
      return sawAction && priorName === currentName ? `${text} (CONT'D)` : text;
    }
    if (other.t === 'action') sawAction = true;
  }
  return text;
}
