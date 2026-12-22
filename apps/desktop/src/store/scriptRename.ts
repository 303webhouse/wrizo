// RENAME EVERYWHERE, ITS ENGINE (Fable, Dec 22, 2:24 pm; the Wrizors' menus 05: every change shown before it happens). Pure: no store, no screen, nothing saved. The caller gives the whole script's Sections
// in order; this gives back every place the old name stands, each with its line as it is and as it would be, and changes nothing. A second call applies only the places she ticked.
//   - Cues, headings, action, speech, parentheticals: every element's words. Whole words only ("Ann" never touches "Annie", "Ann-Marie" or "Mary-Ann"). A possessive stays.
//   - (V.O.), (O.S.), (CONT'D) stay. The new name takes the shape of what it replaces: capitals stay capitals.
//   - A place where the name could be just a word ("Will you stay?") comes back unticked. A cue never does.
//   - Each change is a `swap` in the terms of INK's marks (store/marks.ts Edit: start, removed, added, swap), so a highlight on the old name moves onto the new one.
//   - (Fable, 2:38 pm) A possessive is a name. A name ending in s keeps its bare apostrophe only where the new name ends in s too: else an s is put after it, a plain insert of its own (`after`), made first.
//   - (Fable, 2:38 pm) An accent typed as its own character is part of its letter; a name with full stops is not found inside a longer one. `standsAlready` tells the screen the new name is someone's already.
import type { ScriptEl, ScriptElType } from '../types';
import { UPPERCASE_TYPES } from './scriptMetrics';

export interface RenameEdit { start: number; removed: number; added: string; swap: true }
export interface RenamePlace { section: string; id: string; type: ScriptElType; line: string; would: string; edit: RenameEdit; after?: { start: number; removed: 0; added: string }; ticked: boolean }
export interface RenameSection { id: string; elements: readonly ScriptEl[] }

// given names and role words that are also everyday words: where only a sentence's start gives them their capital, she is asked
const WORDS = new Set([
  'WILL', 'MAY', 'JUNE', 'APRIL', 'AUGUST', 'HOPE', 'FAITH', 'GRACE', 'JOY', 'ROSE', 'LILY', 'DAISY', 'IVY', 'HOLLY', 'VIOLET', 'IRIS', 'DAWN', 'SUMMER', 'AUTUMN', 'SKY', 'RAIN', 'RIVER',
  'BROOK', 'DALE', 'GLEN', 'CLIFF', 'STONE', 'FRANK', 'RICH', 'BILL', 'MARK', 'PAT', 'ART', 'RAY', 'BOB', 'NICK', 'ROB', 'SUE', 'JACK', 'VICTOR', 'GUY', 'DON', 'GENE', 'CHASE', 'HUNTER',
  'MILES', 'PAGE', 'REED', 'WADE', 'LANCE', 'DREW', 'HARMONY', 'MELODY', 'ANGEL', 'KING', 'QUEEN', 'PRINCE', 'BISHOP', 'JUDGE', 'MAJOR', 'YOUNG', 'WHITE', 'BLACK', 'BROWN', 'GREEN', 'GRAY',
  'GREY', 'LONG', 'SHORT', 'WOLF', 'FOX', 'HAWK', 'ROBIN', 'JAY', 'COLT', 'BUCK', 'RUSTY', 'SANDY', 'PENNY', 'HONEY', 'STAR', 'SUNNY', 'CRYSTAL', 'AMBER', 'RUBY', 'PEARL', 'JADE', 'OLIVE',
  'HAZEL', 'GINGER', 'BUD', 'CHIP', 'CASH', 'PRICE', 'BEST', 'GOOD', 'LOVE', 'GRANT']);

const straight = (s: string): string => s.replace(/[‘’]/g, "'");   // one character for one, so places stay where they are
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const EXTENSION = /\((?:V\.O\.|O\.S\.|O\.C\.|CONT'D)\)/gi;
const LETTER = /[\p{L}\p{N}\p{M}]/u;   // a mark is part of its letter: an accent typed on its own
const titled = (s: string): string => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase());

/** The new name in the shape of what stood there: all capitals, all small letters, or her own capitals (typed all in capitals, a capital on each word only). */
function shaped(found: string, to: string): string {
  if (found.length > 1 && found === found.toUpperCase() && found !== found.toLowerCase()) return to.toUpperCase();
  if (found === found.toLowerCase()) return to.toLowerCase();
  return to === to.toUpperCase() ? titled(to) : to;
}

/** Is this a whole word here? Letters and digits end it; so do an apostrophe or a hyphen that joins it to more letters on the left (and, for a name with full stops, a stop that does), and a hyphen on the right. */
function whole(text: string, from: number, to: number, stopped: boolean): boolean {
  const before = text[from - 1] ?? '', after = text[to] ?? '';
  if (LETTER.test(before) || LETTER.test(after)) return false;
  if ((before === '-' || before === "'" || (stopped && before === '.')) && LETTER.test(text[from - 2] ?? '')) return false;
  return !(after === '-' && LETTER.test(text[to + 1] ?? ''));
}

const startsSentence = (text: string, at: number): boolean => /(?:^|[.!?…:]|--|—)["'“‘(\s]*$/u.test(text.slice(0, at));

/** A single quote opened before here and not closed: an apostrophe after the name then closes it, and owns nothing. */
const inQuotes = (text: string, at: number): boolean => /(?:^|[\s([{"“—-])'(?!\s)[^']*$/u.test(text.slice(0, at));
/** The name's own apostrophe: 's, or for a name ending in s the bare one. */
const owns = (text: string, at: number, end: number): boolean =>
  /^'s(?![\p{L}\p{N}\p{M}])/iu.test(text.slice(end)) || bare(text, at, end);
const bare = (text: string, at: number, end: number): boolean =>
  /s$/i.test(text.slice(at, end)) && text[end] === "'" && !LETTER.test(text[end + 1] ?? '') && !inQuotes(text, at);

function couldBeAWord(type: ScriptElType, text: string, at: number, end: number, found: string, isWord: boolean): boolean {
  if (type === 'character') return false;                                                   // a cue is a name
  const shownInCapitals = UPPERCASE_TYPES.has(type);                                          // headings and transitions: the screen capitals them, so their own case says nothing
  if (!shownInCapitals && found === found.toLowerCase()) return true;                        // a name wears a capital
  if (owns(text, at, end)) return false;                                                     // a possessive is a name
  if (!isWord) return false;
  if (shownInCapitals) return true;
  const shouted = found.length > 1 && found === found.toUpperCase();
  if (shouted && type === 'action') return false;                                            // a character brought on, in capitals
  return startsSentence(text, at);
}

interface Found { section: string; el: ScriptEl; seen: string; at: number; end: number; could: boolean }

/** Every place a name stands as a whole word, in order, each with whether it could be just a word there. */
function walk(sections: readonly RenameSection[], name: string): Found[] {
  const old = straight(name).trim();
  if (!old) return [];
  const isWord = WORDS.has(old.toUpperCase());
  const find = new RegExp(escape(old).replace(/\s+/g, '\\s+'), 'giu');   // a name of two words may stand with any space between them
  const stopped = old.includes('.');
  const out: Found[] = [];
  for (const section of sections) {
    for (const el of section.elements) {
      const seen = straight(el.text);
      const kept: Array<[number, number]> = el.t === 'character' ? [...seen.matchAll(EXTENSION)].map((m) => [m.index, m.index + m[0].length]) : [];
      for (const m of seen.matchAll(find)) {
        const at = m.index, end = at + m[0].length;
        if (!whole(seen, at, end, stopped) || kept.some(([x, y]) => at >= x && end <= y)) continue;
        out.push({ section: section.id, el, seen, at, end, could: couldBeAWord(el.t, seen, at, end, el.text.slice(at, end), isWord) });
      }
    }
  }
  return out;
}

/** Every place `from` stands in the script, with what `to` would make of it. Nothing to find, or nothing to change: an empty list. */
export function renamePlaces(sections: readonly RenameSection[], from: string, to: string): RenamePlace[] {
  const now = to.trim();
  if (!now) return [];
  const out: RenamePlace[] = [];
  for (const { section, el, seen, at, end, could } of walk(sections, from)) {
    const text = el.text;
    const found = text.slice(at, end);
    const added = shaped(found, now);
    // "James' coat" to Ann is "Ann's coat": the s goes after her own apostrophe, curly or straight
    const after = bare(seen, at, end) && !/s$/i.test(added) ? { start: end + 1, removed: 0 as const, added: found === found.toUpperCase() ? 'S' : 's' } : null;
    const owned = after ? text.slice(0, after.start) + after.added + text.slice(after.start) : text;
    const would = owned.slice(0, at) + added + owned.slice(end);
    if (would === text) continue;
    out.push({ section, id: el.id, type: el.t, line: text, would, edit: { start: at, removed: end - at, added, swap: true }, ...(after ? { after } : {}), ticked: !could });
  }
  return out;
}

/** Whether a name already stands in the script, as a name (Fable: renaming Jory to Ann where there is an Ann makes two people one, and she should read that before she presses). */
export const standsAlready = (sections: readonly RenameSection[], name: string): boolean => walk(sections, name).some((f) => !f.could);

/** The Sections with her ticked places changed. A place whose line is no longer as it was listed is left alone; an element with nothing to change is the same object. */
export function applyRename(sections: readonly RenameSection[], places: readonly RenamePlace[]): { id: string; elements: ScriptEl[] }[] {
  const byElement = new Map<string, RenamePlace[]>();
  for (const p of places) {
    if (!p.ticked) continue;
    const key = `${p.section}\n${p.id}`;
    byElement.set(key, [...(byElement.get(key) ?? []), p]);
  }
  return sections.map((section) => ({
    id: section.id,
    elements: section.elements.map((el) => {
      const mine = (byElement.get(`${section.id}\n${el.id}`) ?? []).filter((p) => p.line === el.text);
      if (!mine.length) return el;
      // from the last to the first, so each change's start still stands; a place's plain insert stands to the right of its swap, so it is made first
      const make = (t: string, e: { start: number; removed: number; added: string }) => t.slice(0, e.start) + e.added + t.slice(e.start + e.removed);
      const text = [...mine].sort((a, b) => b.edit.start - a.edit.start).reduce((t, p) => make(p.after ? make(t, p.after) : t, p.edit), el.text);
      return { ...el, text };
    }),
  }));
}
