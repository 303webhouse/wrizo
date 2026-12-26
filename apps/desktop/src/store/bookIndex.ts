// a curled mark read as the straight one: words are known again, curled or not (kept here: this file is loaded alone by its checks)
const unCurl = (s: string): string => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
// HER INDEX (SCRIPT; Fable, Dec 24: links-web-index-brief-dec24.md, section D, the part with no AI). What is kept with the Project, and nothing else: her entries, what stands under what, "see also", and the
// mentions she dropped (Nick, Dec 9). No count, no page and no sentence is saved: they are read off her words each time. PURE: no store, no DOM.
//
// A DROPPED MENTION IS FOUND AGAIN by the Section and by a one-way fingerprint of up to four words before it and after it. She can change one side and it stays dropped; change both and it shows again, as new.

export interface Dropped { in: string; b: string; a: string; at: string; /** she took the drop back (Undo): kept, so the newer press wins across devices */ back?: boolean }
export interface IndexEntry {
  /** her word, or the Card's name */
  term: string;
  /** the Card it came from, whose other names count as this entry */
  card?: string;
  /** other spellings joined into it */
  also?: string[];
  under?: string;
  see?: string[];
  /** taken out: kept, so another device does not bring it back */
  gone?: boolean;
  dropped?: Record<string, Dropped>;
  at: string;
}
export interface BookIndex { v: 1; entries: Record<string, IndexEntry> }
export interface IndexSection { id: string; text: string }
export interface Mention { section: string; start: number; end: number; found: string; b: string; a: string; key: string }

export const emptyIndex = (): BookIndex => ({ v: 1, entries: {} });
/** What the Project holds, or an empty Index. An unknown shape is left alone by whoever saves: it reads as empty here. */
export function readIndex(docSettings: unknown): BookIndex {
  const i = (docSettings as { index?: unknown } | null | undefined)?.index as BookIndex | undefined;
  return i && i.v === 1 && i.entries && typeof i.entries === 'object' ? i : emptyIndex();
}

// ---- finding ----

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
// a font's or a size's mark on her words: what stands in its braces is the app's, not hers
const DRESS = /\]\{[^}\n]*\}/g;
const HIDDEN = /\[\^[^\]\n]*\]|\[@[^\]\n]*\]|\]\([^)\n]*\)|\]\{[^}\n]*\}/g;
/** A Section named "Index" with no words of hers in it is the Index (no saved mark: the Sources Section's own rule, store/builtSources.ts). */
export const isIndexSection = (e: { pageType?: string | null; text?: string | null; pageSettings?: { name?: string; builds?: unknown; template?: string | null } | null }): boolean =>
  e.pageType !== 'script' && e.pageType !== 'board' && !e.pageSettings?.builds && !e.pageSettings?.template && !(e.text ?? '').trim() && (e.pageSettings?.name ?? '').trim().toLocaleLowerCase() === 'index';
/** A selection as a term for her Index: one line's worth, without the marks round it, a name without its possessive. '' where there is nothing to add. */
export function termFromSelection(raw: string): string {
  if (/[\r\n]/.test(raw.trim())) return '';
  const bare = raw.replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const term = /^\p{Lu}/u.test(bare) ? bare.replace(/[’']s$/u, '') : bare;
  return term.length <= 60 ? term : '';
}
const isWordChar = (c: string): boolean => /[\p{L}\p{N}]/u.test(c);
/** A small one-way mark of some words (FNV-1a): enough to know them again, nothing to read back. */
export function fingerprint(words: readonly string[]): string {
  if (!words.length) return '';
  let h = 0x811c9dc5;
  for (const c of unCurl(words.join(' ').toLocaleLowerCase())) { h ^= c.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
const wordsOf = (s: string): string[] => s.match(WORD) ?? [];
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every place any of `terms` stands in these Sections, whole words, in order. A word she typed is found in any capitals; a name from a Card as the Card writes it (or all in capitals). */
export function mentionsOf(terms: readonly string[], sections: readonly IndexSection[], anyCase: boolean): Mention[] {
  const wanted = [...new Set(terms.map((t) => t.trim()).filter(Boolean))].sort((x, y) => y.length - x.length);
  if (!wanted.length) return [];
  const alts = wanted.flatMap((t) => (anyCase ? [t] : [t, t.toLocaleUpperCase()])).map((t) => escapeRe(t).replace(/\\?\s+/g, '\\s+').replace(/['‘’]/g, "['‘’]").replace(/["“”]/g, '["“”]'));
  const re = new RegExp([...new Set(alts)].join('|'), anyCase ? 'giu' : 'gu');
  const out: Mention[] = [];
  const seen = new Map<string, number>();
  for (const s of sections) {
    // a note's label, a cite's card, a link's address and a font's mark are not her words: nothing is found inside one
    const hidden = [...s.text.matchAll(HIDDEN)].map((h) => [h.index, h.index + h[0].length] as const);
    re.lastIndex = 0;
    for (let m = re.exec(s.text); m; m = re.exec(s.text)) {
      const start = m.index, end = start + m[0].length;
      if (hidden.some(([from, to]) => start >= from && start < to)) continue;
      // whole words: no letter or figure touching either end
      const before = start > 0 ? Array.from(s.text.slice(Math.max(0, start - 2), start)).pop()! : '', after = end < s.text.length ? Array.from(s.text.slice(end, end + 2))[0] : '';
      if ((before && isWordChar(before)) || (after && isWordChar(after))) { re.lastIndex = start + 1; continue; }
      const said = (from: number, to: number) => wordsOf(s.text.slice(from, to).replace(DRESS, ' '));
      const b = fingerprint(said(Math.max(0, start - 200), start).slice(-4)), a = fingerprint(said(end, end + 200).slice(0, 4));
      // two places with the same words round them are told apart by their order
      const base = `${s.id}.${b}.${a}`, n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      out.push({ section: s.id, start, end, found: m[0], b, a, key: n ? `${base}.${n}` : base });
    }
  }
  return out;
}

/** The terms an entry is found by: its own, the spellings joined into it, and `cardNames` (its Card's other names, read by the caller). */
export const termsOf = (e: IndexEntry, cardNames: readonly string[] = []): string[] => [e.term, ...(e.also ?? []), ...cardNames];

/** Which of these mentions she dropped: each drop takes at most one, the best match first (both sides, then one). A drop whose Section is gone may match anywhere. */
export function droppedKeys(e: IndexEntry, mentions: readonly Mention[], sections: readonly IndexSection[]): Map<string, string> {
  const here = new Set(sections.map((s) => s.id));
  const drops = Object.entries(e.dropped ?? {}).filter(([, d]) => !d.back);
  const pairs: Array<{ score: number; drop: string; mention: string }> = [];
  for (const [id, d] of drops) {
    for (const m of mentions) {
      if (here.has(d.in) && m.section !== d.in) continue;
      const both = m.b === d.b && m.a === d.a;
      const side = (!!d.b && m.b === d.b) || (!!d.a && m.a === d.a);
      if (both || side) pairs.push({ score: (both ? 4 : 2) + (m.key === id ? 1 : 0), drop: id, mention: m.key });
    }
  }
  pairs.sort((x, y) => y.score - x.score);
  const out = new Map<string, string>(), used = new Set<string>();
  for (const p of pairs) if (!used.has(p.drop) && !out.has(p.mention)) { out.set(p.mention, p.drop); used.add(p.drop); }
  return out;
}

// ---- her presses: each returns a new Index and stamps what it touched ----

const put = (i: BookIndex, id: string, e: IndexEntry): BookIndex => ({ ...i, entries: { ...i.entries, [id]: e } });
const same = (x: string, y: string): boolean => x.trim().toLocaleLowerCase() === y.trim().toLocaleLowerCase();
export const live = (i: BookIndex): Array<[string, IndexEntry]> => Object.entries(i.entries).filter(([, e]) => !e.gone);

/** A new entry, or the one already there under that word (taken out before, it comes back with what it held). */
export function addEntry(i: BookIndex, term: string, at: string, id: string, card?: string): { index: BookIndex; id: string } {
  const t = term.trim();
  if (!t) return { index: i, id: '' };
  const had = Object.entries(i.entries).find(([, e]) => (card && e.card === card) || same(e.term, t));
  if (had) return had[1].gone ? { index: put(i, had[0], { ...had[1], gone: false, at }), id: had[0] } : { index: i, id: had[0] };
  return { index: put(i, id, { term: t, ...(card ? { card } : {}), at }), id };
}
/** The heading changes; the word it was found by is kept as a spelling, so "cod" renamed "cod, salt" still finds "cod". */
export function rename(i: BookIndex, id: string, term: string, at: string): BookIndex {
  const e = i.entries[id], t = term.trim();
  if (!e || !t || t === e.term) return i;
  const also = [...(e.also ?? []), e.term].filter((x, n, all) => !same(x, t) && all.findIndex((y) => same(x, y)) === n);
  const { also: _was, ...rest } = e;
  return put(i, id, { ...rest, term: t, ...(also.length ? { also } : {}), at });
}
export function takeOut(i: BookIndex, id: string, at: string): BookIndex {
  const e = i.entries[id];
  return e ? put(i, id, { ...e, gone: true, at }) : i;
}
/** Under another entry, or under none. Never under itself or under one of its own. */
export function putUnder(i: BookIndex, id: string, parent: string | null, at: string): BookIndex {
  const e = i.entries[id];
  if (!e) return i;
  if ((e.under ?? null) === (parent || null)) return i;
  for (let p = parent, n = 0; p && n < 64; p = i.entries[p]?.under ?? null, n += 1) if (p === id) return i;
  const { under: _was, ...rest } = e;
  return put(i, id, parent ? { ...rest, under: parent, at } : { ...rest, at });
}
export function seeAlso(i: BookIndex, id: string, other: string, on: boolean, at: string): BookIndex {
  const e = i.entries[id];
  if (!e || id === other || !i.entries[other] || (e.see ?? []).includes(other) === on) return i;
  const see = (e.see ?? []).filter((x) => x !== other);
  return put(i, id, { ...e, see: on ? [...see, other] : see, at });
}
/** `from` joins `into`: its spellings are found under `into`, its dropped mentions stay dropped, and it is taken out. */
export function joinEntries(i: BookIndex, from: string, into: string, at: string): BookIndex {
  const f = i.entries[from], t = i.entries[into];
  if (!f || !t || from === into) return i;
  const also = [...(t.also ?? []), f.term, ...(f.also ?? [])].filter((x, n, all) => !same(x, t.term) && all.findIndex((y) => same(x, y)) === n);
  let next = put(i, into, { ...t, ...(t.card ? {} : f.card ? { card: f.card } : {}), also, dropped: { ...f.dropped, ...t.dropped }, at });
  next = put(next, from, { ...f, gone: true, at });
  // what stood under the one that left stands under the one it joined
  for (const [id, e] of Object.entries(next.entries)) if (e.under === from && id !== into) next = put(next, id, { ...e, under: into, at });
  return next;
}
export function dropMention(i: BookIndex, id: string, m: Mention, at: string): BookIndex {
  const e = i.entries[id];
  return e ? put(i, id, { ...e, dropped: { ...e.dropped, [m.key]: { in: m.section, b: m.b, a: m.a, at } }, at }) : i;
}
export function takeBackDrop(i: BookIndex, id: string, drop: string, at: string): BookIndex {
  const e = i.entries[id], d = e?.dropped?.[drop];
  return e && d ? put(i, id, { ...e, dropped: { ...e.dropped, [drop]: { ...d, back: true, at } }, at }) : i;
}

// ---- two devices ----

/** Entry by entry and drop by drop, the newer press wins: neither device loses one the other never saw. */
export function joinIndexes(x: BookIndex, y: BookIndex): BookIndex {
  const out: Record<string, IndexEntry> = { ...x.entries };
  for (const [id, b] of Object.entries(y.entries)) {
    const a = out[id];
    if (!a) { out[id] = b; continue; }
    const [older, newer] = (a.at ?? '') >= (b.at ?? '') ? [b, a] : [a, b];
    const dropped: Record<string, Dropped> = { ...older.dropped };
    for (const [k, d] of Object.entries(newer.dropped ?? {})) if (!dropped[k] || (d.at ?? '') >= (dropped[k].at ?? '')) dropped[k] = d;
    out[id] = { ...newer, ...(Object.keys(dropped).length ? { dropped } : {}) };
  }
  return { v: 1, entries: out };
}

// ---- how it reads ----

/** Page numbers as Chicago joins them: neighbours make a range, and the second number keeps only what it needs (112–13, 41–43, 101–8, 1496–500). */
export function pageRanges(pages: readonly number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const from = sorted[i];
    while (i + 1 < sorted.length && sorted[i + 1] === sorted[i] + 1) i += 1;
    const to = sorted[i];
    out.push(from === to ? String(from) : `${from}–${shortEnd(from, to)}`);
  }
  return out.join(', ');
}
function shortEnd(from: number, to: number): string {
  const a = String(from), b = String(to);
  if (from < 100 || from % 100 === 0 || a.length !== b.length) return b;
  let same_ = 0;
  while (same_ < b.length - 1 && a[same_] === b[same_]) same_ += 1;
  const changed = b.slice(same_);
  // 101–9 keeps only what changed; 110 and on keeps two figures at least
  return from % 100 < 10 ? changed : changed.length >= 2 ? changed : b.slice(-2);
}

export interface IndexLine { id: string; term: string; depth: 0 | 1 }
const byTerm = (x: [string, IndexEntry], y: [string, IndexEntry]): number => x[1].term.localeCompare(y[1].term, undefined, { sensitivity: 'base' });
/** A to Z, what stands under an entry after it, A to Z too. One under an entry that is gone stands on its own. */
export function indexLines(i: BookIndex): IndexLine[] {
  const all = live(i);
  const here = new Set(all.map(([id]) => id));
  const tops = all.filter(([, e]) => !e.under || !here.has(e.under)).sort(byTerm);
  return tops.flatMap(([id, e]) => [{ id, term: e.term, depth: 0 as const }, ...all.filter(([, c]) => c.under === id).sort(byTerm).map(([cid, c]) => ({ id: cid, term: c.term, depth: 1 as const }))]);
}

/** A line's words round a mention, its marks of dress taken off. A font's mark is blanked first, so no offset moves and none is left half cut. */
const plain = (s: string): string => s.replace(/\u0000/g, '').replace(/\[\^[^\]]*\]|\[@[^\]]*\]/g, '').replace(/\]\([^)]*\)/g, '').replace(/[*_#>`~\[\]]+/g, '').replace(/\s+/g, ' ');
export function snippet(text: string, m: Mention): { before: string; after: string; more: [boolean, boolean] } {
  const bare = text.replace(DRESS, (mark) => `]${'\u0000'.repeat(mark.length - 1)}`);
  const from = Math.max(0, m.start - 90), to = Math.min(text.length, m.end + 90);
  let before = bare.slice(from, m.start), after = bare.slice(m.end, to);
  const line = before.lastIndexOf('\n');
  before = before.slice(line + 1);
  const cutBefore = line < 0 && from > 0;
  if (cutBefore) before = before.slice(before.indexOf(' ') + 1);
  const stop = after.indexOf('\n'), cutAfter = stop < 0 && to < text.length;
  if (stop >= 0) after = after.slice(0, stop);
  else if (cutAfter) after = after.slice(0, after.lastIndexOf(' '));
  return { before: plain(before).replace(/^ /, ''), after: plain(after).replace(/ $/, ''), more: [cutBefore, cutAfter] };
}
