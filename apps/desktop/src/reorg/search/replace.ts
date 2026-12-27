import { scriptFormOf } from '../../store/scriptMetrics';
import { flushNow, getJournalEntry, patchJournalEntry, saveScriptDoc } from '../../store/persistence';
import { serializeScriptDoc } from '../../store/scriptText';
import type { DeskTermId } from '../../store/deskLexicon';
import type { ScriptDoc } from '../../types';
import { findAll, type Hit } from './searchFind';
import { adoptOpenScript, flushOpenScript } from './openScript';
import { replaceInScript, sameScriptLines } from './replaceScript';
import { marksOfSettings, marksPatch } from '../../store/partMarks';   // her marks (Marks tip 1): a replace moves them with their words, as her typing does
import { afterReplace, restoreAfterReplace } from '../../store/markOps';
import { noteOwnAct, noteTakenBack, type OwnAct } from '../../store/ownAct';
import { sameWord } from '../../store/plainQuotes';
import { curlAll } from '../../store/curly';

// FIND AND REPLACE INSIDE THE CURRENT DOC (reorg plan draft 2, section 3 item 4; the prototype's replaceHits). Only the words of the Doc she is in
// are ever replaced (the menu passes this Doc's finds and nothing else); across a Project is a later bet. Each press is one step to undo. A find
// that starts with a capital keeps it ("Tolls" becomes "Fees"; PROPOSED, Fable, Nov 14). Every write goes through the store's own patch, and an
// open page adopts it (#76: a page with nothing unsaved shows the new words; one with unsaved words has the two merged). A find whose letters are
// no longer there (the words moved since the search read them) is left alone. An Undo restores a step only when every text it wrote is still as
// it wrote it; otherwise it refuses and writes nothing.
// A SCREENPLAY (SCRIPT #1): its words are its script lines, so those are what a replace and its Undo write (replaceScript.ts); the derived text follows
// them in the same save, and an open script page saves its typing first and takes the new lines afterwards (openScript.ts).

export interface ReplaceStep { /** each Section's changes, last first (to do them again) */ told: Record<string, Array<{ start: number; removed: number; added: string }>>; act?: OwnAct; before: Record<string, string>; after: Record<string, string>; scripts: Record<string, { before: ScriptDoc; after: ScriptDoc }>; /** her marks before a replace moved or took them (for its Undo) */ held?: Record<string, ReturnType<typeof marksOfSettings>> }
export interface ReplaceSaid { key: DeskTermId; vals: Record<string, string | number> }

const steps: ReplaceStep[] = [];
/** The open panel is told when her Page's own Ctrl + Z or Ctrl + Y took a replace back or did it again, so what it says and its Undo stay true. */
let tell: ((said: ReplaceSaid) => void) | null = null;
export const tellReplaceStep = (fn: (said: ReplaceSaid) => void): void => { tell = fn; };

/** the replacement for one find: an all-caps find of two letters or more is replaced in all caps (MARA to DELIA; Fable, Nov 22); otherwise a capital first letter is kept when what she typed starts in lower case */
export function keepCapital(found: string, put: string): string {
  const letters = found.replace(/\P{L}/gu, '');
  if ([...letters].length >= 2 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) return put.toUpperCase();
  const first = found.charAt(0);
  if (first !== first.toLowerCase() && put.charAt(0) === put.charAt(0).toLowerCase()) return put.charAt(0).toUpperCase() + put.slice(1);
  return put;
}

/** A script page's finds after it saved its typing: the same offsets when nothing moved; every find when she pressed Replace all; otherwise each by its place among the finds, and none when their number changed (the words moved, so they are left alone). */
function currentFinds(list: Hit[], text: string, q: string): number[] {
  const seen = list[0].text;
  if (seen === text) return list.map((h) => h.at);
  const was = findAll(seen, q), now = findAll(text, q);
  if (list.length === was.length) return now;
  if (was.length !== now.length) return [];
  return list.map((h) => now[was.indexOf(h.at)]).filter((at): at is number => at !== undefined);
}

/** CURL THIS PAGE'S QUOTES (Fable, Dec 26, 11:58): every straight mark of these Sections (her prose alone: not a script, not a Board) turns by the rules she types by, in one step her Page's Ctrl + Z takes
 *  back. Her marks and highlights stay with their words. Gives back how many turned. Never by itself. */
export function curlQuotes(ids: readonly string[]): number {
  const step: ReplaceStep = { before: {}, after: {}, scripts: {}, told: {} };
  let n = 0;
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!e || e.pageType === 'script' || e.pageType === 'board') continue;
    const was = e.text ?? '', told = curlAll(was).reverse();
    if (!told.length) continue;
    let text = '', from = 0;   // joined once: a Section of ten thousand marks must not stand still
    for (let i = told.length - 1; i >= 0; i -= 1) { const x = told[i]!; text += was.slice(from, x.start) + x.added; from = x.start + 1; }
    text += was.slice(from);
    const held = marksOfSettings(e.pageSettings);
    const moved = held.length ? afterReplace(was, held, told, new Date().toISOString()) : null;
    patchJournalEntry(id, text, moved ? marksPatch(e.pageSettings, moved.marks) : {});
    if (moved) (step.held ??= {})[id] = held;
    step.before[id] = was; step.after[id] = text; step.told[id] = told;
    n += told.length;
  }
  if (!n) return 0;
  flushNow();
  step.act = { before: step.before, after: step.after, undo: () => takeBack(step), redo: () => doAgain(step) };
  noteOwnAct(step.act);
  return n;
}

/** Replace these finds (all of this Doc's, or one) with `put`. Returns what to say, or null when nothing was replaced. */
export function replaceHits(hits: Hit[], q: string, put: string): ReplaceSaid | null {
  if (!put || !hits.length) return null;
  const byEntry = new Map<string, Hit[]>();
  for (const h of hits) if (h.boxId == null) byEntry.set(h.entryId, [...(byEntry.get(h.entryId) ?? []), h]);
  const step: ReplaceStep = { before: {}, after: {}, scripts: {}, told: {} };
  let n = 0;
  for (const [id, list] of byEntry) {
    if (getJournalEntry(id)?.pageType === 'script') flushOpenScript(id);
    const e = getJournalEntry(id);
    if (!e) continue;
    if (e.pageType === 'script' && e.script) {
      const r = replaceInScript(e.script, currentFinds(list, serializeScriptDoc(e.script), q), q, put, keepCapital, scriptFormOf(e));
      if (!r.n) continue;
      saveScriptDoc(id, r.doc);
      adoptOpenScript(id);
      step.before[id] = e.text ?? '';
      step.after[id] = getJournalEntry(id)?.text ?? '';
      step.scripts[id] = { before: e.script, after: r.doc };
      n += r.n;
      continue;
    }
    let text = e.text ?? '';
    const was = text;
    const told: Array<{ start: number; removed: number; added: string }> = [];
    for (const h of [...list].sort((a, b) => b.at - a.at)) {
      const found = text.slice(h.at, h.at + h.len);
      if (!sameWord(found, q)) continue;
      const added = keepCapital(found, put);
      text = text.slice(0, h.at) + added + text.slice(h.at + h.len);
      told.push({ start: h.at, removed: h.len, added });
      n += 1;
    }
    if (text === was) continue;
    const held = marksOfSettings(e.pageSettings);
    const moved = held.length ? afterReplace(was, held, told, new Date().toISOString()) : null;   // her marks go with their words; a plain highlight whose words changed goes, a Comment stays
    patchJournalEntry(id, text, moved ? marksPatch(e.pageSettings, moved.marks) : {});
    if (moved) (step.held ??= {})[id] = held;
    step.before[id] = was;
    step.after[id] = text;
    step.told[id] = told;
  }
  if (!n) return null;
  flushNow();
  steps.push(step);
  const said: ReplaceSaid = n === 1 ? { key: 'reorgReplacedOne', vals: { q, with: put } } : { key: 'reorgReplacedMany', vals: { n, q, with: put } };
  // and her Page's own Ctrl + Z and Ctrl + Y know it, with the panel open or shut (store/ownAct.ts)
  step.act = {
    before: step.before, after: step.after,
    undo: () => { if (!takeBack(step)) return false; const i = steps.indexOf(step); if (i >= 0) steps.splice(i, 1); tell?.({ key: 'reorgReplaceUndone', vals: {} }); return true; },
    redo: () => { if (!doAgain(step)) return false; if (!steps.includes(step)) steps.push(step); tell?.(said); return true; },
  };
  noteOwnAct(step.act);
  return said;
}

export const canUndoReplace = (): boolean => steps.length > 0;

/** Undo the last replace, when every text it wrote is still as it wrote it. */
export function undoReplace(): ReplaceSaid | null {
  const step = steps.pop();
  if (!step) return null;
  if (!takeBack(step)) return { key: 'reorgReplaceUndoNo', vals: {} };
  if (step.act) noteTakenBack(step.act);
  return { key: 'reorgReplaceUndone', vals: {} };
}
function takeBack(step: ReplaceStep): boolean {
  const ids = Object.keys(step.after);
  for (const id of ids) if (step.scripts[id]) flushOpenScript(id);   // typing not saved yet counts as a change: Undo must see it
  const changed = (id: string) => {
    const e = getJournalEntry(id);
    return (e?.text ?? null) !== step.after[id] || (!!step.scripts[id] && !sameScriptLines(e?.script, step.scripts[id].after));
  };
  if (ids.some(changed)) return false;
  for (const id of ids) {
    const script = step.scripts[id];
    if (script) { saveScriptDoc(id, script.before); adoptOpenScript(id); }
    else {
      const held = step.held?.[id], now = getJournalEntry(id);
      patchJournalEntry(id, step.before[id], held && now ? marksPatch(now.pageSettings, restoreAfterReplace(held, marksOfSettings(now.pageSettings), new Date().toISOString())) : {});   // her marks go back as they were, with their words
    }
  }
  flushNow();
  return true;
}
/** The same replace again, when every text it was taken back from is still as that left it. */
function doAgain(step: ReplaceStep): boolean {
  const ids = Object.keys(step.before);
  for (const id of ids) if (step.scripts[id]) flushOpenScript(id);
  if (ids.some((id) => { const e = getJournalEntry(id); return (e?.text ?? null) !== step.before[id] || (!!step.scripts[id] && !sameScriptLines(e?.script, step.scripts[id].before)); })) return false;
  for (const id of ids) {
    const script = step.scripts[id], now = getJournalEntry(id);
    if (script) { saveScriptDoc(id, script.after); adoptOpenScript(id); continue; }
    const held = marksOfSettings(now?.pageSettings);
    patchJournalEntry(id, step.after[id], held.length && now ? marksPatch(now.pageSettings, afterReplace(step.before[id], held, step.told[id] ?? [], new Date().toISOString()).marks) : {});
  }
  flushNow();
  return true;
}

/** The search closed: its replace steps go with it. */
export function forgetReplaces(): void { steps.length = 0; }
