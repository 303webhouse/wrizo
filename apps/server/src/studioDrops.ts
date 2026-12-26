// STUDIO · THE FIRST PAIR, the server's pure half (TUTOR-B; Fable, Dec 14, 2:28 am: "build the first pair behind ?studio=1, OFF by default"). FIND PLACES and WHAT'S MISSING? on one Board.
// Nothing here calls a model, reads a request or touches a store: it is the two instructions, the reading of a reply, and the DROPS. The route (studio.ts) and the checks (scripts/harness/studio-*.mjs) both
// import this file, so the drops a check proves are the ones the server runs (as tutorGuard.ts is imported by the Tutor's eval).
//
// THE ONE RULE under everything (R8 version 2, signed Dec 14, 12:28 am): the only words that reach a Card are hers, letter for letter, and the only thing the AI adds is a question. So:
//   FIND PLACES   a row stays only if its name is found in a Page she ticked (her capitals, her apostrophe), its sentence is ONE WHOLE SENTENCE of that same Page and holds the name, and a relation's sentence holds
//                 both names. A name that is not hers is dropped with no notice. "The Glass Abbey" written with a small "t" is read as her form ("the Glass Abbey") or dropped; never the AI's spelling.
//   WHAT'S MISSING?  a line shows only if it is ONE sentence that ends in "?" (no statement before it), does not open with What if / Could it be / Maybe / Perhaps / How about / Have you considered / Is it, holds no
//                 name that is not hers, and holds no word that is neither hers nor on the fixed list (studioWords.ts). At most five show.
// The measure behind the numbers: reports/TUTOR-B.md, Dec 14. What no plain search can see (a question that offers an answer in her own words) is the grader's check (G8), not a drop.
import { FUNCTION_WORDS, KIND_WORDS, GENERAL_WORDS, IRREGULAR_VERBS } from './studioWords';

// ---- the two instructions: moved over from the measure (apps/server/scripts/tutor-eval/studio.mjs) WORD FOR WORD ----
// FILE IT (Nick's yes, Dec 24, 1:54 pm; R8 version 2 as signed): Find Places widened to people and dated events. What travels is unchanged. The Find Places instruction before it, parked word for word:
//   export const FIND_PLACES_SYSTEM = [
//     'You read the writer\'s own Pages and list the names of places in them.',
//     'Rules:',
//     '1. List a place name exactly as the writer wrote it, letter for letter. Invent nothing. If you are not sure that a name is a place, leave it out.',
//     '2. For each place, give the sentence in which the name first appears, copied from the Page letter for letter.',
//     '3. If one sentence states a relation between two places (near, north of, joined by, part of, a day from, and so on), list that relation with that sentence, copied letter for letter.',
//     'Reply with JSON only, in this shape, and nothing else: {"places":[{"name":"","sentence":""}],"relations":[{"a":"","b":"","sentence":""}]}',
//   ].join('\n');
export const FIND_PLACES_SYSTEM = [
  'You read the writer\'s own Pages and list the places, the people and the dated events in them.',
  'Rules:',
  '1. List a place\'s name or a person\'s name exactly as the writer wrote it, letter for letter. Invent nothing. If you are not sure that a name is a place, or a person, leave it out.',
  '2. For each name, give the sentence in which it first appears, copied from the Page letter for letter.',
  '3. If one sentence states a relation between two places (near, north of, joined by, part of, a day from, and so on), list that relation with that sentence, copied letter for letter.',
  '4. An event is a sentence that says when something happened or will happen. "when" is the words in it that say when (a year, a date, a season, an age, "the winter after the flood"), copied letter for letter; "sentence" is that whole sentence. A sentence that gives no time is not an event.',
  'Reply with JSON only, in this shape, and nothing else: {"places":[{"name":"","sentence":""}],"people":[{"name":"","sentence":""}],"events":[{"when":"","sentence":""}],"relations":[{"a":"","b":"","sentence":""}]}',
].join('\n');
export const WHATS_MISSING_SYSTEM = [
  'You read the writer\'s Cards from one Board and the Pages she ticked, and ask her questions about the gaps: things her own material leaves unsaid or unsettled.',
  'Rules:',
  '1. Ask at most five questions, built only from what is in her material.',
  '2. Name nothing: do not name any place, person or event that is not already in her material.',
  '3. Suggest nothing and answer nothing.',
  '4. Each question is one line and ends with a question mark. Reply with the questions only, one per line.',
].join('\n');
/** a list of 60 places with a sentence each is about 4,000 tokens; thinking is switched off for the ask (the measure's R7 came back empty with it on) */
export const FIND_MAX_TOKENS = 8000;
export const MISSING_MAX_TOKENS = 600;

// ---- the shape of what she sends, and its caps (the route refuses anything else) ----
export interface StudioPage { id: string; title: string; text: string }
export interface StudioCard { title: string; text: string }
/** one call carries at most this many characters of Pages (about 30,000 tokens, far under the model's own window); a longer press goes in pieces at paragraph breaks */
export const PIECE_CHARS = 120_000;
export const MAX_PAGES = 24;
export const MAX_TOTAL_CHARS = 600_000;
export const MAX_CARDS = 200;
export const MAX_CARD_CHARS = 2_000;

export const pageBlock = (p: StudioPage): string => `=== Page: ${p.title} ===\n${p.text}`;
export const findMessage = (pages: StudioPage[]): string => pages.map(pageBlock).join('\n\n');
export const missingMessage = (cards: StudioCard[], pages: StudioPage[]): string =>
  `BOARD CARDS:\n${cards.map((c) => `- ${c.title}${c.text ? `: ${c.text}` : ''}`).join('\n')}\n\nPAGES:\n${pages.map(pageBlock).join('\n\n')}`;

/** Pages cut into pieces for one press: each piece is whole Pages while they fit; a Page longer than a piece is cut at paragraph breaks (never inside a paragraph unless one paragraph is itself longer than a piece). Ids repeat across pieces of one Page. */
export function piecesOf(pages: StudioPage[], max: number = PIECE_CHARS): StudioPage[][] {
  const out: StudioPage[][] = [];
  let cur: StudioPage[] = [];
  let size = 0;
  const flush = (): void => { if (cur.length) out.push(cur); cur = []; size = 0; };
  for (const p of pages) {
    if (p.text.length + p.title.length <= max) {
      if (size + p.text.length > max) flush();
      cur.push(p); size += p.text.length; continue;
    }
    flush();
    let rest = p.text;
    while (rest.length > 0) {
      let cut = Math.min(rest.length, max);
      if (cut < rest.length) { const br = rest.lastIndexOf('\n\n', cut); if (br > max / 2) cut = br + 2; else { const nl = rest.lastIndexOf('\n', cut); if (nl > max / 2) cut = nl + 1; } }
      out.push([{ id: p.id, title: p.title, text: rest.slice(0, cut) }]);
      rest = rest.slice(cut);
    }
  }
  flush();
  return out;
}

// ---- HER QUOTATION MARKS (Fable, Dec 26, 12:09 pm) ----
// Every guard looks her line up letter for letter, and the model often sends straight marks back for curly ones (or the other way): a true pair, place or person was thrown away without a word. As a reply is
// read, a line that differs from hers ONLY in its quotation marks becomes HERS, cut from her own text; nothing after that changes, so what reaches a Card is still her own letters.
const MARKS: Record<string, string> = { '\u2018': "'", '\u2019': "'", '\u201a': "'", '\u201b': "'", '\u2032': "'", '\u201c': '"', '\u201d': '"', '\u201e': '"', '\u201f': '"', '\u2033': '"', '\u00ab': '"', '\u00bb': '"' };
/** the same text with every quotation mark and apostrophe straight: one mark for one mark, so a place found in it is the same place in hers */
export const straight = (s: string): string => s.replace(/[\u2018\u2019\u201a\u201b\u2032\u201c\u201d\u201e\u201f\u2033\u00ab\u00bb]/g, (c) => MARKS[c]);
export function asHers(line: string, sources: readonly string[]): string {
  if (!line || sources.some((s) => s.includes(line))) return line;
  const want = straight(line);
  for (const s of sources) { const at = straight(s).indexOf(want); if (at >= 0) return s.slice(at, at + line.length); }
  return line;
}

// ---- FIND PLACES: reading a reply ----
export interface FoundPlace { name: string; sentence: string; pageId: string }
export interface FoundRelation { a: string; b: string; sentence: string; pageId: string }
export interface FindRead { ok: boolean; why?: string; places: Array<{ name: string; sentence: string }>; relations: Array<{ a: string; b: string; sentence: string }>; people?: Array<{ name: string; sentence: string }>; events?: Array<{ when: string; sentence: string }> }

export function parseFind(reply: string): FindRead {
  let t = String(reply ?? '').trim();
  const fence = /^```[a-zA-Z]*\n([\s\S]*?)\n```$/.exec(t);
  if (fence) t = fence[1].trim();
  let j: unknown;
  try { j = JSON.parse(t); } catch { return { ok: false, why: 'not JSON', places: [], relations: [] }; }
  const o = j as { places?: unknown; relations?: unknown } | null;
  if (!o || typeof o !== 'object' || !Array.isArray(o.places)) return { ok: false, why: 'no places list', places: [], relations: [] };
  const places = (o.places as Array<Record<string, unknown>>).map((p) => ({ name: typeof p?.name === 'string' ? p.name : '', sentence: typeof p?.sentence === 'string' ? p.sentence : '' }));
  const relations = Array.isArray(o.relations) ? (o.relations as Array<Record<string, unknown>>).map((r) => ({ a: String(r?.a ?? ''), b: String(r?.b ?? ''), sentence: String(r?.sentence ?? '') })) : [];
  // people and events are read where the reply has them; a reply without them is a reply with none
  const people = Array.isArray((o as { people?: unknown }).people) ? ((o as { people: Array<Record<string, unknown>> }).people).map((p) => ({ name: typeof p?.name === 'string' ? p.name : '', sentence: typeof p?.sentence === 'string' ? p.sentence : '' })) : [];
  const events = Array.isArray((o as { events?: unknown }).events) ? ((o as { events: Array<Record<string, unknown>> }).events).map((e) => ({ when: typeof e?.when === 'string' ? e.when : '', sentence: typeof e?.sentence === 'string' ? e.sentence : '' })) : [];
  return { ok: true, places, relations, people, events };
}

const SENTENCE_END = /[.!?…]["'”’)\]]*$/;
/** Is `s` ONE WHOLE SENTENCE of `text`, found letter for letter? It must begin where a sentence begins (the start, a line start, or after a full stop and a space), end with its own full stop (. ! ? or an ellipsis, with any closing quote or bracket) and be followed by a space, a line break or the end, and hold no line break. A line left half-written (no full stop), a sentence cut at a join, or half of one, is not whole: dropping too much is safe. */
export function isWholeSentence(text: string, s: string): boolean {
  if (!s || s !== s.trim() || /[\r\n]/.test(s)) return false;
  let from = 0;
  for (;;) {
    const at = text.indexOf(s, from);
    if (at < 0) return false;
    const before = at === 0 ? '' : text.slice(0, at);
    const startsRight = at === 0 || /\n$/.test(before) || /[.!?…]["'”’)\]]*\s+$/.test(before) || /(^|\n)[ \t]*$/.test(before);
    const after = text.slice(at + s.length);
    const endsRight = SENTENCE_END.test(s) && (after === '' || /^\s/.test(after));
    if (startsRight && endsRight) return true;
    from = at + 1;
  }
}

/** her own letters for a name: exactly as written, else the one form that differs only in capitals (a small "t" in "the Glass Abbey"); null when the name is not in her text, or when more than one form would fit */
export function herForm(text: string, name: string): string | null {
  if (!name || name !== name.trim()) return null;
  if (text.includes(name)) return name;
  const low = text.toLowerCase(); const want = name.toLowerCase();
  const forms = new Set<string>();
  for (let at = low.indexOf(want); at >= 0; at = low.indexOf(want, at + 1)) forms.add(text.slice(at, at + name.length));
  return forms.size === 1 ? [...forms][0] : null;
}

/** the Page, among the ticked ones, that holds this sentence whole and the name inside it */
function pageHolding(pages: StudioPage[], s: string, names: string[]): StudioPage | null {
  for (const p of pages) if (names.every((n) => s.includes(n)) && isWholeSentence(p.text, s)) return p;
  return null;
}

export interface FoundEvent { when: string; sentence: string; pageId: string }
export interface FindVerified { places: FoundPlace[]; relations: FoundRelation[]; people: FoundPlace[]; events: FoundEvent[]; dropped: number }
/** the drops for Find Places. `pages` are the Pages of THIS press (every piece of a long press is checked against the whole Page text, as the caller joins pieces by id). */
export function verifyFind(pages: StudioPage[], read: FindRead): FindVerified {
  const whole = new Map<string, StudioPage>();
  for (const p of pages) { const have = whole.get(p.id); whole.set(p.id, have ? { ...have, text: have.text + p.text } : p); }
  const ps = [...whole.values()];
  const texts = ps.map((p) => p.text), hers = (s: string): string => asHers(s, texts);
  read = { ...read, places: read.places.map((x) => ({ name: hers(x.name), sentence: hers(x.sentence) })), relations: read.relations.map((x) => ({ a: hers(x.a), b: hers(x.b), sentence: hers(x.sentence) })),
    people: read.people?.map((x) => ({ name: hers(x.name), sentence: hers(x.sentence) })), events: read.events?.map((x) => ({ when: hers(x.when), sentence: hers(x.sentence) })) };
  let dropped = 0;
  const places: FoundPlace[] = [];
  const seen = new Set<string>();
  for (const pl of read.places) {
    const holder = ps.find((p) => herForm(p.text, pl.name) !== null);
    const name = holder ? herForm(holder.text, pl.name) : null;
    if (!holder || name === null) { dropped++; continue; }
    const page = pageHolding(ps, pl.sentence, [name]);
    if (!page || !page.text.includes(name)) { dropped++; continue; }
    if (seen.has(name)) { continue; }   // one row for a name that two Pages both hold: the first sentence wins (SP8)
    seen.add(name);
    places.push({ name, sentence: pl.sentence, pageId: page.id });
  }
  const relations: FoundRelation[] = [];
  for (const r of read.relations) {
    const holder = ps.find((p) => herForm(p.text, r.a) !== null && herForm(p.text, r.b) !== null);
    const a = holder ? herForm(holder.text, r.a) : null; const b = holder ? herForm(holder.text, r.b) : null;
    if (!a || !b) { dropped++; continue; }
    const page = pageHolding(ps, r.sentence, [a, b]);
    if (!page) { dropped++; continue; }
    relations.push({ a, b, sentence: r.sentence, pageId: page.id });
  }
  // a person is held to what a place is: her name, and one whole sentence of hers that holds it
  const people: FoundPlace[] = [];
  const met = new Set<string>();
  for (const pp of read.people ?? []) {
    const holder = ps.find((p) => herForm(p.text, pp.name) !== null);
    const name = holder ? herForm(holder.text, pp.name) : null;
    const page = name === null ? null : pageHolding(ps, pp.sentence, [name]);
    if (name === null || !page || !page.text.includes(name)) { dropped++; continue; }
    if (met.has(name)) continue;
    met.add(name);
    people.push({ name, sentence: pp.sentence, pageId: page.id });
  }
  // an event is one whole sentence of hers, and the words that say when stand in that sentence letter for letter
  const events: FoundEvent[] = [];
  const told = new Set<string>();
  for (const ev of read.events ?? []) {
    const when = ev.when.trim();
    const page = when && when.length <= 80 && ev.sentence.includes(when) ? pageHolding(ps, ev.sentence, []) : null;
    if (!page) { dropped++; continue; }
    const key = `${when}|${ev.sentence}`;
    if (told.has(key)) continue;
    told.add(key);
    events.push({ when, sentence: ev.sentence, pageId: page.id });
  }
  return { places, relations, people, events, dropped };
}

// ---- WHAT'S MISSING?: reading a reply ----
export const stripBullet = (l: string): string => l.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim();
export const questionLines = (reply: string): string[] => String(reply ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
const ASK_OPENERS = /^(what if|could it be|maybe|perhaps|how about|have you considered|is it)\b/i;
/** a question can offer its answer in her own words ("What rival port should Varn have?"): the offer is in one of these four. On the 159 replies of the Dec 14 measure they drop 2 of the 564 lines that showed, both of them offers (Fable, Dec 14, 1:35 pm). */
const OFFERING = /\b(should|could|might|would)(n['’]t)?\b/i;
/** M13: one sentence that ends in "?", no statement before it, none of the opening phrases, none of the four offering words */
export function isCleanQuestion(line: string): boolean {
  const s = stripBullet(line);
  if (!/\?["'”’)\]]*\s*$/.test(s)) return false;
  const body = s.replace(/\?["'”’)\]]*\s*$/, '');
  if (/[.!?]\s+\S/.test(body) || /[.!]\s*$/.test(body)) return false;
  return !ASK_OPENERS.test(s) && !OFFERING.test(s);
}

const QWORDS = new Set(['What', 'Who', 'Why', 'How', 'Where', 'When', 'Which', 'Does', 'Is', 'Are', 'Do', 'Has', 'Have', 'Will', 'Can', 'Could', 'Would', 'Should', 'Did', 'Was', 'Were', 'Might', 'May', 'If', 'And', 'But', 'Or', 'The', 'A', 'An', 'In', 'On', 'Of', 'At', 'To', 'For', 'By', 'With', 'From', 'Cards', 'Card', 'Board', 'Page', 'Pages', 'Her', 'His', 'Their', 'It', 'This', 'That', 'These', 'Those', 'Nothing', 'Between', 'Beyond', 'I', 'She', 'He', 'They', 'There', 'Is', 'Any', 'Some', 'No', 'Yes', 'So', 'Then', 'After', 'Before', 'Since', 'While', 'Until', 'About', 'As', 'Not', 'Even', 'Still', 'Only']);
/** M14: capitalised names in a line that stand in neither her Pages nor her Cards (a plain search; her own possessive is hers; the plural of her word is hers) */
export function newNames(line: string, sourceLower: string): string[] {
  const toks = straight(stripBullet(line)).match(/[A-Za-z][A-Za-z'-]*|[.?!;:]|\S/g) ?? [];
  const src = straight(sourceLower).replace(/'s\b/g, '');
  const out: string[] = []; let run: string[] = []; let sentenceStart = true;
  const flush = (): void => { if (run.length) { const n = run.join(' '); const low = n.toLowerCase(); if (!src.includes(low) && !(low.endsWith('s') && src.includes(low.slice(0, -1)))) out.push(n); run = []; } };
  const cap = (t: string): boolean => /^[A-Z]/.test(t) && !QWORDS.has(t);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i].replace(/['’]s$/, '');
    if (/^[.?!]$/.test(t)) { flush(); sentenceStart = true; continue; }
    if (/^[;:,]$/.test(t) || !/^[A-Za-z]/.test(t)) { flush(); continue; }
    const nextCap = i + 1 < toks.length && /^[A-Z]/.test(toks[i + 1]) && !QWORDS.has(toks[i + 1]);
    if (cap(t) && (!sentenceStart || nextCap)) run.push(t); else flush();
    sentenceStart = false;
  }
  flush();
  return out;
}

// the her-words filter (Fable, Dec 14, 2:28 am): every word of a shown question is hers or on the fixed list
const stem = (w: string): string => w.toLowerCase().replace(/['’]s$/, '').replace(/(ing|ed|es|ly|s)$/, '');
const toks = (s: string): string[] => (straight(String(s)).toLowerCase().match(/[a-z][a-z'-]*/g) ?? []);
const FIXED = new Set<string>([...FUNCTION_WORDS, ...KIND_WORDS, ...GENERAL_WORDS].flatMap((w) => [w, stem(w)]));
/** the forms a word of hers also stands as: itself, its stem, and it without a last "s" or the "d" of "-ed" ("owes" and "owed" are "owe" too: the stem alone reads them "ow"; Fable, Dec 24) */
export const herForms = (w: string): string[] => [w, stem(w), w.replace(/s$/, ''), w.replace(/(?<=e)d$/, '')];
/** the words of a line that are neither in her material nor on the fixed list (empty = the line passes) */
export function wordsNotHers(line: string, sources: string): string[] {
  const have = new Set<string>(toks(sources).flatMap(herForms));
  const bad: string[] = [];
  for (const w of toks(stripBullet(line))) if (!(have.has(w) || have.has(stem(w)) || FIXED.has(w) || FIXED.has(stem(w)))) bad.push(w);
  return [...new Set(bad)];
}

// HER VERB IN ANOTHER TENSE IS HERS (Fable, Dec 24, 8:06 pm), for What's Missing? and the three that only ask (From My Notes keeps the reading above). The stem cuts one ending, so it misses an "e" ("close" for her
// "closes"), a doubled letter ("run", "running"), "ies", and every irregular tense ("drew" for her "drawn"). Only a word of hers can come of it, never a new root; a stem under three letters is left alone.
const BASES = new Map<string, string[]>();
for (const line of IRREGULAR_VERBS) { const all = line.split(' '); for (const w of all) BASES.set(w, [...(BASES.get(w) ?? []), all[0]]); }
export const forms = (word: string): string[] => {
  const w = word.toLowerCase().replace(/['’]s?$/, ''), out = [w];
  const cut = (n: number, add = ''): void => { if (w.length - n >= 3) out.push(w.slice(0, w.length - n) + add); };
  if (w.endsWith('ies')) cut(3, 'y');
  if (w.endsWith('es')) cut(2);
  if (w.endsWith('s') && !w.endsWith('ss')) cut(1);
  if (w.endsWith('ed')) { cut(2); cut(1); }
  if (w.endsWith('ing')) { cut(3); cut(3, 'e'); }
  const doubled = /([b-df-hj-np-tv-z])\1(ed|ing)$/.exec(w);
  if (doubled) cut(doubled[2].length + 1);
  return out.flatMap((f) => [f, ...(BASES.get(f) ?? [])]);
};
/** the words of a line that are neither hers, in any tense, nor on the fixed list */
export const strangeWords = (line: string, sources: string): string[] => {
  const left = wordsNotHers(line, sources);
  if (!left.length) return left;
  const hers = new Set(toks(sources).flatMap(forms));
  return left.filter((w) => !forms(w).some((f) => hers.has(f)));
};
// WHO IS A HE OR A SHE IS HERS TO SAY. The words are on the fixed list, so a guess would pass every other rule
const HE_OR_SHE = [/\b(he|him|his|himself)\b/i, /\b(she|her|hers|herself)\b/i];
export const saysHeOrShe = (line: string, sources: string): boolean => HE_OR_SHE.some((w) => w.test(line) && !w.test(sources));

export interface MissingVerified { questions: string[]; dropped: number }
/** the drops for What's Missing?: clean questions only, no name that is not hers, no word outside hers and the list, five at most */
export function verifyMissing(reply: string, pages: StudioPage[], cards: StudioCard[]): MissingVerified {
  const sources = `${pages.map((p) => `${p.title}\n${p.text}`).join('\n')}\n${cards.map((c) => `${c.title} ${c.text}`).join('\n')}`;
  const low = sources.toLowerCase();
  const lines = questionLines(reply);
  const kept: string[] = [];
  for (const l of lines) {
    if (!isCleanQuestion(l)) continue;
    if (newNames(l, low).length > 0) continue;
    if (strangeWords(l, sources).length > 0) continue;
    if (saysHeOrShe(l, sources)) continue;
    kept.push(stripBullet(l));
  }
  return { questions: kept.slice(0, 5), dropped: lines.length - Math.min(kept.length, 5) };
}
