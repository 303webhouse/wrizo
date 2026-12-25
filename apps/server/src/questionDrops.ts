// THE SHAPE A QUESTION MUST HAVE, or it is not shown (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md; Fable, Dec 24, 7:22 am). Who's Missing?, What Will a Reader Ask? and Interview: the AI may find, count and ask;
// it may not name, invent, describe or decide, and only a question ever comes back. This is the app's own reading of a reply, pure: what passes What's Missing? (studioDrops.ts: one sentence ending in "?", no offer,
// no name that is not in what was sent, no word that is neither hers nor on the fixed list), and two things more: each line opens with a plain question word, and none holds "or" (a choice offered is an invention).
// Nothing here reaches a screen or a model: the road is built separately and stays shut until Nick has read its sentence.
import { isCleanQuestion, newNames, questionLines, stripBullet, wordsNotHers } from './studioDrops';
import { FUNCTION_WORDS, GENERAL_WORDS } from './studioWords';

export type Asker = 'who' | 'reader' | 'interview';
const OPENS = /^(who|whose|what|when|where|why|how|is|does|has)\b/i;
const CHOICE = /\bor\b/i;
// who is a he or a she is hers to say: the words are on the fixed list, so a guess would pass the other rules
const HE_OR_SHE = [/\b(he|him|his|himself)\b/i, /\b(she|her|hers|herself)\b/i];
export const QUESTIONS_MOST = 5;
export const INTERVIEW_WORDS = 25;

// HER WORD IN ANOTHER FORM IS STILL HERS. studioDrops' stem cuts one ending and so misses an "e" ("close" for her "closes", "wage" for "wages"), a doubled letter ("run", "running") and "ies". Only a word of hers
// can come of it, never a new root; a stem under three letters is left alone.
const forms = (word: string): string[] => {
  const w = word.toLowerCase().replace(/['’]s?$/, ''), out = [w];
  const cut = (n: number, add = ''): void => { if (w.length - n >= 3) out.push(w.slice(0, w.length - n) + add); };
  if (w.endsWith('ies')) cut(3, 'y');
  if (w.endsWith('es')) cut(2);
  if (w.endsWith('s') && !w.endsWith('ss')) cut(1);
  if (w.endsWith('ed')) { cut(2); cut(1); }
  if (w.endsWith('ing')) { cut(3); cut(3, 'e'); }
  const doubled = /([b-df-hj-np-tv-z])\1(ed|ing)$/.exec(w);
  if (doubled) cut(doubled[2].length + 1);
  return out;
};
const wordsIn = (s: string): string[] => s.toLowerCase().match(/[a-z][a-z'’-]*/g) ?? [];
/** the words of a line that are neither hers nor on the fixed list (the measure counts them: the list is widened only by a ruling) */
export const strangeWords = (q: string, sources: string): string[] => {
  const left = wordsNotHers(q, sources);
  if (!left.length) return left;
  const hers = new Set(wordsIn(sources).flatMap(forms));
  return left.filter((w) => !forms(w).some((f) => hers.has(f)));
};

// INTERVIEW DOES NOT SEND AGAIN A LINE SHE HAS BEEN ASKED ABOUT (the first measure, Dec 24: with the line still there it asked about it again in 14 of 15 presses; told not to, it was thrown out instead). A sentence of
// the Card, or a field, has been asked about when an asked question holds one of its words, her Card's name and the little words aside. Where nothing would be left, the whole Card goes.
const LITTLE = new Set([...FUNCTION_WORDS, ...GENERAL_WORDS].flatMap(forms));
export function unasked<C extends { title: string; text: string; fields: Array<[string, string]> }>(card: C, asked: readonly string[]): C {
  const name = new Set(wordsIn(card.title).flatMap(forms));
  const carried = (s: string): string[] => wordsIn(s).flatMap(forms).filter((w) => w.length >= 3 && !name.has(w) && !LITTLE.has(w));
  const done = new Set(asked.flatMap(carried));
  const fresh = (s: string): boolean => !carried(s).some((w) => done.has(w));
  const text = card.text.split(/(?<=[.!?])\s+|\n+/).filter((s) => s.trim() && fresh(s)).join(' ');
  const fields = card.fields.filter(([label, value]) => fresh(`${label} ${value}`));
  return text || fields.length ? { ...card, text, fields } : card;
}

/** why a line is not shown; '' when it is. `sources` is every word that was sent: the Cards, their fields, the Pages, and her own answers */
export function whyNot(line: string, sources: string, asker: Asker): string {
  const q = stripBullet(line);
  if (!isCleanQuestion(q)) return 'not one plain question';
  if (!OPENS.test(q)) return 'does not open with a question word';
  if (CHOICE.test(q)) return 'offers a choice';
  if (newNames(q, sources.toLowerCase()).length) return 'names what is not hers';
  if (strangeWords(q, sources).length) return 'holds a word that is not hers';
  if (HE_OR_SHE.some((w) => w.test(q) && !w.test(sources))) return 'calls somebody he or she where she has not';
  if (asker === 'interview' && q.split(/\s+/).filter(Boolean).length > INTERVIEW_WORDS) return 'too long';
  return '';
}

export interface Asked { questions: string[]; dropped: number }
/** what of a reply is shown: five questions at most, and for Interview one */
export function verifyAsked(reply: string, sources: string, asker: Asker): Asked {
  const lines = questionLines(reply);
  const kept = lines.filter((l) => !whyNot(l, sources, asker)).map(stripBullet).slice(0, asker === 'interview' ? 1 : QUESTIONS_MOST);
  return { questions: kept, dropped: lines.length - kept.length };
}
