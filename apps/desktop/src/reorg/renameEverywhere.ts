// RENAME EVERYWHERE, ITS STORE HALF (Fable, Dec 23; the Wrizors' menus-r2 06 and menus-2 11). The engine (store/scriptRename.ts) names the places and says what each line would become; this writes each Section,
// the way Replace does (reorg/search/replace.ts): an open page saves its typing first and takes the new lines after, and a line that is no longer as it was listed is left.
// ONE UNDO puts every place back. It goes place by place, not a kept copy laid over her script: a line she has changed since keeps her change and gets its old name back where the new one still stands; a place
// that no longer does is left and counted. The undo is a plain write like any other, so another device takes it as it takes any change (store/scriptMerge.ts). Held for this sitting only: nothing new is saved.
import { flushNow, getJournalEntry, saveScriptDoc } from '../store/persistence';
import { flattenScenes } from '../store/scriptDoc';
import { diffEdit } from '../store/marks';
import { applyRename, type RenamePlace } from '../store/scriptRename';
import { adoptOpenScript, flushOpenScript } from './search/openScript';
import type { ScriptDoc, ScriptEl } from '../types';

/** One stretch the rename put in a line: where it stands in the new line, what stood there, what stands there now. */
export interface Span { at: number; was: string; now: string }
export interface Line { section: string; element: string; before: string; after: string; spans: Span[] }
export interface Renamed { from: string; to: string; places: number; left: number; lines: Line[] }

/** The doc with these lines in place of its own, each scene and element where it was. */
const withLines = (doc: ScriptDoc, by: ReadonlyMap<string, ScriptEl>): ScriptDoc =>
  ({ ...doc, scenes: doc.scenes.map((s) => ({ ...s, heading: by.get(s.heading.id) ?? s.heading, body: s.body.map((e) => by.get(e.id) ?? e) })) });

/** The open page saves first, then the Section's lines as stored; null when it is gone. */
function read(section: string): ScriptDoc | null {
  flushOpenScript(section);
  return getJournalEntry(section)?.script ?? null;
}
function write(section: string, doc: ScriptDoc): void {
  saveScriptDoc(section, doc);
  adoptOpenScript(section);
}

/** The stretches a set of places makes in one line, as they stand in the line they make (a possessive's added s goes with its name). */
function spansOf(places: readonly RenamePlace[]): Span[] {
  let shift = 0;
  return [...places].sort((a, b) => a.edit.start - b.edit.start).map((p) => {
    const { start, removed, added } = p.edit;
    const end = p.after ? p.after.start : start + removed;
    const was = p.line.slice(start, end);
    const now = p.after ? added + p.line.slice(start + removed, end) + p.after.added : added;
    const at = start + shift;
    shift += now.length - was.length;
    return { at, was, now };
  });
}

/** Change the ticked places. `listed` is how many places the list held: the rest (unticked, or changed since) are the ones left. Null when nothing was changed. */
export function renameEverywhere(places: readonly RenamePlace[], from: string, to: string, listed: number): Renamed | null {
  const bySection = new Map<string, RenamePlace[]>();
  for (const p of places) if (p.ticked) bySection.set(p.section, [...(bySection.get(p.section) ?? []), p]);
  const lines: Line[] = [];
  let n = 0;
  for (const [section, mine] of bySection) {
    const doc = read(section);
    if (!doc) continue;
    const elements = flattenScenes(doc.scenes);
    const [out] = applyRename([{ id: section, elements }], mine);
    const changed = new Map<string, ScriptEl>();
    out.elements.forEach((el, i) => {
      if (el === elements[i]) return;
      const here = mine.filter((p) => p.id === el.id && p.line === elements[i].text);
      changed.set(el.id, el);
      lines.push({ section, element: el.id, before: elements[i].text, after: el.text, spans: spansOf(here) });
      n += here.length;
    });
    if (changed.size) write(section, withLines(doc, changed));
  }
  if (!n) return null;
  flushNow();
  return { from, to, places: n, left: Math.max(0, listed - n), lines };
}

/** A line as it is now, with the rename's stretches put back where the new words still stand. */
function putBack(line: Line, current: string): { text: string; back: number; left: number } {
  if (current === line.after) return { text: line.before, back: line.spans.length, left: 0 };
  const e = diffEdit(line.after, current);
  const end = e.start + e.removed;
  let text = current, back = 0, left = 0;
  // from the last stretch to the first, so an earlier one's place still stands
  for (const s of [...line.spans].sort((a, b) => b.at - a.at)) {
    const at = s.at + s.now.length <= e.start ? s.at : s.at >= end ? s.at + e.added.length - e.removed : -1;
    if (at >= 0 && text.slice(at, at + s.now.length) === s.now) { text = text.slice(0, at) + s.was + text.slice(at + s.now.length); back += 1; } else left += 1;
  }
  return { text, back, left };
}

/** One press: every place back. `back` places were put back, `left` had been changed since and stay as she made them. */
export function undoRename(done: Renamed): { back: number; left: number } {
  const bySection = new Map<string, Line[]>();
  for (const l of done.lines) bySection.set(l.section, [...(bySection.get(l.section) ?? []), l]);
  let back = 0, left = 0;
  for (const [section, lines] of bySection) {
    const doc = read(section);
    if (!doc) { left += lines.reduce((n, l) => n + l.spans.length, 0); continue; }
    const by = new Map(flattenScenes(doc.scenes).map((el) => [el.id, el]));
    const changed = new Map<string, ScriptEl>();
    for (const l of lines) {
      const el = by.get(l.element);
      if (!el) { left += l.spans.length; continue; }
      const r = putBack(l, el.text);
      back += r.back; left += r.left;
      if (r.text !== el.text) changed.set(el.id, { ...el, text: r.text });
    }
    if (changed.size) write(section, withLines(doc, changed));
  }
  if (back) flushNow();
  return { back, left };
}

// the last rename of each script, for its Undo line in the Names tab while this sitting lasts
const last = new Map<string, Renamed>();
export const lastRename = (script: string): Renamed | null => last.get(script) ?? null;
export function keepRename(script: string, done: Renamed | null): void { if (done) last.set(script, done); else last.delete(script); }
