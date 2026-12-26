// A PRESET FROM HER OWN NOTES, the server's pure half (TRUST; Fable, Dec 24, preset-from-notes-brief-dec24.md, parts 2 and 3; step 8 of the order Nick approved on Dec 6). Nothing here calls a model, reads a
// request or touches a store: the instruction, the shape of what she sends, and the guard on what comes back. The route (notesPreset.ts) and its check import this file, so what a check proves is what the
// server runs.
//
// THE RULE NICK SIGNED ON DEC 14 HOLDS: her words, letter for letter, and the only thing the AI adds is a question. A row's name is one to six words, every one hers or on the small fixed list below; its
// question passes What's Missing?'s own drops, or the row stands without it. Nothing else of the reply is read: no praise, no summary, no advice.
import { FUNCTION_WORDS } from './studioWords';
import { asHers, herForms, isCleanQuestion, newNames, straight, wordsNotHers } from './studioDrops';

export const NOTES_MAX = 40_000;
export const MAX_ROWS = 24;
export const NAME_WORDS = 6;
/** twenty-four rows with a question each is under 2,000 tokens */
export const NOTES_MAX_TOKENS = 3000;
/** the words for shape a name may use besides hers and the small ones (the brief, part 2; a word is added only by a ruling) */
export const SHAPE_WORDS = ['opening', 'beginning', 'middle', 'end', 'ending', 'turn', 'act', 'scene', 'chapter', 'part', 'before', 'after', 'first', 'second', 'third', 'last'] as const;

export const NOTES_SYSTEM = [
  'A writer gives you her own notes about how a kind of story is built. Propose the parts of a plan for such a story, as rows in order.',
  'Rules:',
  '1. Each row has a name of one to six words, every word copied from her notes, or one of: opening, beginning, middle, end, ending, turn, act, scene, chapter, part, before, after, first, second, third, last, and small words like "the" and "of".',
  '2. A row may have one question she could answer there, in her words. A question only: never an answer, never a suggestion, never a name she did not write.',
  '3. level is 1 for a main part and 2 for a part inside it (3 at most). At most 24 rows, no two with one name.',
  '4. Write no other words: no praise, no summary, no advice, never "I".',
  '5. If the notes are loose ideas with no order of a story, reply {"rows":[]}',
  'Reply with JSON only, in this shape, and nothing else: {"rows":[{"name":"","level":1,"question":""}]}. If her notes give nothing to build from: {"rows":[]}',
].join('\n');

export interface NotesBody { notes: string }
export interface NotesRow { name: string; level: 1 | 2 | 3; question?: string }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The body of a press: her notes and nothing else, the cap held. null = refuse (400). */
export function readNotesBody(body: unknown): NotesBody | null {
  if (!isObj(body) || !Object.keys(body).every((k) => k === 'notes') || typeof body.notes !== 'string') return null;
  return body.notes.trim().length > 0 && body.notes.length <= NOTES_MAX ? { notes: body.notes } : null;
}

export const notesMessage = (b: NotesBody): string => `NOTES:\n${b.notes}`;

const SMALL = new Set<string>([...FUNCTION_WORDS, ...SHAPE_WORDS].map((w) => w.toLowerCase()));
const stem = (w: string): string => w.toLowerCase().replace(/['’]s$/, '').replace(/(ing|ed|es|ly|s)$/, '');
const words = (s: string): string[] => straight(s).toLowerCase().match(/[\p{L}\p{N}'-]+/gu) ?? [];
/** a question opens with a question's word: TUTOR-B's list (questionDrops.ts) and, for her notes, seven more (Fable, Dec 24, 2:11 pm). "Find the rule…?" is an order with a hook on it. "or" may stand: both sides are hers */
const OPENS = /^(who|whose|what|when|where|why|how|is|does|has|which|do|did|are|was|were|can)\b/i;

/** A name is one to six words, each hers (found in her notes, any ending) or on the fixed list. */
export function isHerName(name: string, have: ReadonlySet<string>): boolean {
  const all = words(name);
  return all.length >= 1 && all.length <= NAME_WORDS && !/[\n\r]/.test(name) && all.every((w) => have.has(w) || have.has(stem(w)) || SMALL.has(w));
}

/** The reply's rows that pass, or null where the reply cannot be read at all. */
export function readRows(reply: string, notes: string): NotesRow[] | null {
  const from = reply.indexOf('{'), to = reply.lastIndexOf('}');
  if (from < 0 || to < from) return null;
  let raw: unknown;
  try { raw = JSON.parse(reply.slice(from, to + 1)); } catch { return null; }
  if (!isObj(raw) || !Array.isArray(raw.rows)) return null;
  const have = new Set<string>(words(notes).flatMap(herForms));
  const low = notes.toLowerCase();
  const out: NotesRow[] = [], seen = new Set<string>();
  for (const r of raw.rows) {
    if (out.length >= MAX_ROWS) break;
    if (!isObj(r) || typeof r.name !== 'string') continue;
    const name = asHers(r.name.replace(/\s+/g, ' ').trim(), [notes]);
    if (!isHerName(name, have) || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const level = r.level === 2 || r.level === 3 ? r.level : 1;
    const q = typeof r.question === 'string' ? r.question.trim() : '';
    const keep = !!q && !q.includes('\n') && OPENS.test(q) && isCleanQuestion(q) && newNames(q, low).length === 0 && wordsNotHers(q, notes).length === 0;
    out.push({ name, level, ...(keep ? { question: q } : {}) });
  }
  return out;
}
