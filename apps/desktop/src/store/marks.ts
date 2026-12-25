// THE ENGINE UNDER MARKS, THE PURE PART (Fable, Dec 22, 1:35 pm: "the engine under M-1. store/marks.ts, pure, red first"; plan: docs/plans/marks-and-figures-dec22.md, section 1). Nothing here imports anything and nothing reaches a page:
// a function of its arguments, so a browserless check can transpile it (scripts/harness/marks-engine-dec22.mjs) and so nothing of it can run inside a key by itself. NOTHING READS IT YET and nothing writes a mark: its screens come first.
//   A MARK    `{ id, q, pre, post, c, note?, at, gone?, h? }`, kept BESIDE the words (the plan: pageSettings.marks). q = the marked words; pre/post = up to 24 characters either side; c = one of three colours; `at` stamps HER acts (making,
//             recolouring, noting, deleting), never a re-anchoring; `gone` is a delete stamp (a swatch's rule, so a merge can tell "deleted here" from "never seen here"); `h` = the last place, a hint.
//   PLACED    where each live mark is NOW: `{ start, end }`, or null = "its words changed" (it stays in the list and says so; never dropped, never guessed).
//   CARRY     afterEdit: the place goes through the edit itself (the edit is told, or found as the one changed stretch); an edit inside a mark keeps it; typing right after or right before it does not grow it; a cut takes a BARE highlight
//             (a delete stamp, handed back in `cut` for Undo) and LEAVES A REMARK (a mark with words on it) in the list, placed nowhere. Only what the edit touched is read again.
//   FIND      locate: for changes this tab did not see: by the words and their two sides, the last place as a hint (so a line that stands twice finds the nearer one).
//   JOIN      mergeMarks: by id, the newer stamp wins, a tie goes to the delete.
//   SPLIT     splitMarks / joinMarks: the marks whose words went go with them; a mark across the cut becomes two (ids made, never drawn). Moving a stretch is a split twice and a join.
//   UNDO      revive: what a cut took comes back with the words.
//   MENDED (Fable's six, Dec 22, 1:52 pm): a place counts only when it FITS (8 characters of its two sides, or both sides short and whole, or its own words 24 or longer); an equal-stamp join takes the words that stand in the joined words;
//   a SWAP (a spelling fix, Rename Everywhere, Replace: told as one) moves the mark onto the new word; a long highlight keeps its two ends and its length; a delete keeps its id and its time only and goes after 180 days;
//   a field this copy does not know is carried; and the HINT never causes a save by itself (needsSave, withHints).
export interface Mark {
  id: string;
  /** the marked words; for a long highlight (over 400 characters) only the first 200 */
  q: string;
  /** a long highlight: its last 200 characters, and its whole length */
  qe?: string;
  n?: number;
  pre: string;
  post: string;
  c: 1 | 2 | 3;
  note?: string;
  at: string;
  gone?: boolean;
  h?: number;
  /** a field from a newer copy of the app: carried, never read */
  [unknown: string]: unknown;
}
/** What a delete keeps: its id and its time, nothing else. It goes after 180 days. */
export interface Stamp { id: string; at: string; gone: true }
export type Stored = Mark | Stamp;
export interface Span { start: number; end: number }
export type Placed = Record<string, Span | null>;
/** The change, as the editor tells it. `swap` = a spelling fix, Rename Everywhere or Replace: the whole marked word swapped for another; typing or pasting over it is not one. */
export interface Edit { start: number; removed: number; added: string; swap?: boolean }

/** Two hundred a Page; at the cap it says so and makes none more (the plan, Fable's 12:45 pm). */
export const MARK_CAP = 200;
/** A note on a mark: 500 characters. */
export const NOTE_CAP = 500;
/** Read back whole: two wordings kept one under the other (mergeMarks) can be longer than one typed. */
const NOTE_READ = 4 * NOTE_CAP;
/** How much of the words either side a mark remembers. */
export const SIDE = 24;
/** A highlight longer than this keeps its first 200 characters, its last 200 and its length. */
const LONG = /*LONG*/ 400;
const KEEP = 200;
/** A delete is dropped from the list after this many days. */
export const STAMP_DAYS = 180;

const colour = (c: unknown): 1 | 2 | 3 => (c === 2 || c === 3 ? c : 1);
const isLive = (m: Stored): m is Mark => !m.gone;

/** A stored list read safely: junk dropped, a repeated id dropped, a colour outside the three made the first, a note cut at 500, a delete read as its stamp (id and time). A live mark with no words is junk. A field this copy does not know is carried. A value that is not a list is an empty list. */
export function readPageMarks(v: unknown): Stored[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Stored[] = [];
  for (const x of v) {
    const r = x as Record<string, unknown> | null;
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || r.id.length === 0 || typeof r.at !== 'string' || seen.has(r.id)) continue;
    if (r.gone === true) { seen.add(r.id); out.push({ id: r.id, at: r.at, gone: true }); continue; }
    if (typeof r.q !== 'string' || r.q.length === 0) continue;
    seen.add(r.id);
    const m = { /*UNKNOWN*/ ...r, id: r.id, q: r.q, pre: typeof r.pre === 'string' ? r.pre.slice(-SIDE) : '', post: typeof r.post === 'string' ? r.post.slice(0, SIDE) : '', c: colour(r.c), at: r.at } as Mark;
    if (typeof r.note === 'string' && r.note.length > 0) m.note = r.note.slice(0, NOTE_READ); else delete m.note;
    if (typeof r.qe === 'string' && r.qe.length > 0 && typeof r.n === 'number' && r.n > LONG) { m.qe = r.qe.slice(-KEEP); m.n = r.n; } else { delete m.qe; delete m.n; }
    if (typeof r.h === 'number' && Number.isFinite(r.h)) m.h = r.h; else delete m.h;
    delete m.gone;
    out.push(m);
  }
  return out;
}

export const liveCount = (list: readonly Stored[]): number => list.filter((m) => !m.gone).length;
export const atMarkCap = (list: readonly Stored[]): boolean => liveCount(list) >= MARK_CAP;

/** What a delete leaves in the list: its id and its time (the words are kept by whoever may need them back, `cut`). */
export function clearMark(m: Stored, at: string): Stamp {
  /*STAMP*/
  return { id: m.id, at, gone: true };
}

/** The words of a stretch as a mark keeps them: all of them up to 400 characters, else the first 200, the last 200 and the length. */
function shape(text: string, a: number, b: number): { q: string; qe?: string; n?: number } {
  if (b - a <= LONG) return { q: text.slice(a, b) };
  return { q: text.slice(a, a + KEEP), qe: text.slice(b - KEEP, b), n: b - a };
}

/** One mark of the words [start, end): null when there is nothing to mark (an empty or all-space stretch). The sides and the place are read from the words. */
export function makeMark(text: string, start: number, end: number, c: number, id: string, at: string, note?: string): Mark | null {
  const a = Math.max(0, Math.min(start, end)), b = Math.min(text.length, Math.max(start, end));
  if (b <= a) return null;
  const sh = shape(text, a, b);
  if (sh.q.trim() === '') return null;
  const m: Mark = { id, ...sh, pre: text.slice(Math.max(0, a - SIDE), a), post: text.slice(b, b + SIDE), c: colour(c), at, h: a };
  if (note && note.length > 0) m.note = note.slice(0, NOTE_CAP);
  return m;
}

/** One more mark. The same list back (the same array) when there is nothing to add or the list is full. */
export function addMark(list: readonly Stored[], m: Mark | null): Stored[] {
  if (!m || /*CAP*/ liveCount(list) >= MARK_CAP) return list as Stored[];
  return [...list, m];
}

/** Delete stamps older than 180 days (as of `now`) are dropped; a live mark never goes by its age. */
export function pruneMarks(list: readonly Stored[], now: string): Stored[] {
  /*PRUNE*/
  const t = Date.parse(now);
  if (!Number.isFinite(t)) return list as Stored[];
  const cutoff = new Date(t - STAMP_DAYS * 86400000).toISOString();
  return list.filter((m) => !(m.gone && m.at < cutoff));
}

/** Does a list need saving? Everything but the hint counts: a list that differs only in where each mark last stood is the same list. */
export function needsSave(a: readonly Stored[], b: readonly Stored[]): boolean {
  if (a === b) return false;
  if (a.length !== b.length) return true;
  const key = (m: Stored) => JSON.stringify({ ...m, h: undefined });
  const had = new Map(a.map((m) => [m.id, key(m)]));
  return b.some((m) => had.get(m.id) !== key(m));
}

/** The places written as hints, at a moment she is saving anyway. The same list back when they are right already. */
export function withHints(list: readonly Stored[], placed: Placed): Stored[] {
  let changed = false;
  const out = list.map((m) => {
    const sp = m.gone ? null : placed[m.id];
    if (!sp || (m as Mark).h === sp.start) return m;
    changed = true;
    return { ...m, h: sp.start } as Mark;
  });
  return changed ? out : (list as Stored[]);
}

const tailMatch = (text: string, pos: number, pre: string): number => {
  let k = 0;
  while (k < pre.length && k < pos && text[pos - 1 - k] === pre[pre.length - 1 - k]) k += 1;
  return k;
};
const headMatch = (text: string, pos: number, post: string): number => {
  let k = 0;
  while (k < post.length && pos + k < text.length && text[pos + k] === post[k]) k += 1;
  return k;
};

/** Where one mark's words are now: its hint if the words and both sides are still there; else the place its two sides fit best (the nearer to the hint on a tie), and that place counts ONLY when it fits: 8 or more characters of its two sides, or both sides short and fitting whole, or its own words 24 or longer. Else nowhere. */
function find(text: string, m: Mark): Span | null {
  const q = m.q, n = m.n ?? q.length, qe = m.qe;
  if (!q) return null;
  const hint = typeof m.h === 'number' ? m.h : -1;
  const whole = (at: number) => at + n <= text.length && text.startsWith(q, at) && (!qe || text.startsWith(qe, at + n - qe.length));
  const tail = (at: number) => tailMatch(text, at, m.pre), head = (at: number) => headMatch(text, at + n, m.post);
  const sidesWhole = (at: number) => tail(at) >= Math.min(m.pre.length, at) && head(at) >= Math.min(m.post.length, text.length - at - n);
  const fits = (at: number) => /*SIDES*/ tail(at) + head(at) >= 8 || (m.pre.length < 8 && m.post.length < 8 && sidesWhole(at)) || n >= 24;
  const span = (at: number): Span => ({ start: at, end: at + n });
  if (hint >= 0 && whole(hint) && sidesWhole(hint)) return span(hint);
  let best = -1, bestScore = -1, bestDist = Infinity;
  for (let i = text.indexOf(q), seen = 0; i >= 0 && seen < 20000; i = text.indexOf(q, i + 1), seen += 1) {
    if (!whole(i)) continue;
    const score = tail(i) + head(i);
    const dist = /*HINT*/ hint >= 0 ? Math.abs(i - hint) : 0;
    if (score > bestScore || (score === bestScore && dist < bestDist)) { best = i; bestScore = score; bestDist = dist; }
  }
  if (best < 0) return null;
  /*AMBIG*/
  return fits(best) ? span(best) : null;
}

/** Where every live mark is: by the words and their two sides. null = its words are not there (it stays in the list and says so). A delete stamp has no place. */
export function locate(text: string, marks: readonly Stored[]): Placed {
  const out: Placed = {};
  for (const m of marks) if (isLive(m)) out[m.id] = find(text, m);
  return out;
}

/** The one changed stretch between two versions of the words, found from both ends: what an edit nobody told us about came to. */
export function diffEdit(oldText: string, newText: string): Edit {
  const max = Math.min(oldText.length, newText.length);
  let p = 0;
  while (p < max && oldText.charCodeAt(p) === newText.charCodeAt(p)) p += 1;
  let s = 0;
  while (s < max - p && oldText.charCodeAt(oldText.length - 1 - s) === newText.charCodeAt(newText.length - 1 - s)) s += 1;
  return { start: p, removed: oldText.length - p - s, added: newText.slice(p, newText.length - s) };
}

/** One span through one edit: the same, moved, stretched, trimmed, or null (its words are gone). */
function carrySpan(sp: Span, p: number, oldEnd: number, addedLen: number, swap: boolean): Span | null {
  const a = sp.start, b = sp.end, delta = addedLen - (oldEnd - p);
  if (b <= p) return sp;
  if (a >= oldEnd) return { start: a + delta, end: b + delta };
  if (p <= a && oldEnd >= b) return /*SWAP*/ swap && p === a && oldEnd === b && addedLen > 0 ? { start: p, end: p + addedLen } : null;
  if (a <= p && oldEnd <= b) { /*INSIDE*/ return { start: a, end: b + delta }; }
  const r = p < a ? { start: p + addedLen, end: b + delta } : { start: a, end: p };
  return r.end > r.start ? r : null;
}

const anchored = (text: string, m: Mark, sp: Span): Mark => {
  const out: Mark = { ...m, ...shape(text, sp.start, sp.end), pre: text.slice(Math.max(0, sp.start - SIDE), sp.start), post: text.slice(sp.end, sp.end + SIDE), h: sp.start };
  if (sp.end - sp.start <= LONG) { delete out.qe; delete out.n; }
  return out;
};

/**
 * The marks after the words changed from `oldText` to `newText`. `placed` is where they were; `edit` is the change (told by the editor; found as the one changed stretch when it is not). Returns the new list (a delete stamp for
 * a bare highlight whose words were cut), where each is now, and `cut` = the bare highlights that went, whole, for Undo. A remark whose words went stays in the list placed nowhere. Only the marks the change touched read the words again.
 */
export function afterEdit(oldText: string, newText: string, marks: readonly Stored[], placed: Placed, at: string, edit?: Edit): { marks: Stored[]; placed: Placed; cut: Mark[] } {
  if (oldText === newText) return { marks: marks as Stored[], placed, cut: [] };
  const e = edit ?? diffEdit(oldText, newText);
  const p = e.start, oldEnd = e.start + e.removed;
  const next: Placed = {}, cut: Mark[] = [];
  const out: Stored[] = [];
  for (const m of marks) {
    if (!isLive(m)) { out.push(m); continue; }
    const sp = placed[m.id] ?? null;
    if (!sp) { next[m.id] = null; out.push(m); continue; }
    const moved = carrySpan(sp, p, oldEnd, e.added.length, e.swap === true);
    if (!moved) {
      next[m.id] = null;
      /*BARE*/ if (!m.note) { cut.push(m); out.push(clearMark(m, at)); } else out.push(m);
      continue;
    }
    next[m.id] = moved;
    const touched = moved.start - SIDE <= p + e.added.length && moved.end + SIDE >= p;
    out.push(touched ? anchored(newText, m, moved) : /*STILL*/ m);
  }
  return { marks: out, placed: next, cut };
}

/** Is this wording of a Comment other than it was when the two copies last met? undefined: nothing was kept to say. */
export type Since = (id: string, note: string) => boolean | undefined;
/** Both wordings, the older first; a wording that already holds the other stands as it is (so a second join adds nothing). */
function bothWords(x: Mark, y: Mark): string {
  const a = x.note ?? '', b = y.note ?? '';
  const holds = (big: string, small: string): boolean => !small || `\n${big}\n`.includes(`\n${small}\n`);
  if (holds(a, b)) return a;
  if (holds(b, a)) return b;
  return x.at < y.at || (x.at === y.at && a < b) ? `${a}\n${b}` : `${b}\n${a}`;
}

/** Two lists of one Page, made apart: every mark from either side, and for one id the newer stamp wins (a tie goes to the delete). On an EQUAL stamp between two live marks, given the joined words: the one whose words stand in them. Order: the first list's, then the second's new ones. */
export function mergeMarks(a: readonly Stored[], b: readonly Stored[], text?: string, since?: Since): Stored[] {
  const out = new Map<string, Stored>();
  for (const s of [...a, ...b]) {
    const had = out.get(s.id);
    if (!had || /*NEWER*/ s.at > had.at || (s.at === had.at && s.gone && !had.gone)) { out.set(s.id, s); continue; }
    if (s.at === had.at && !s.gone && !had.gone && text !== undefined) {
      /*TIE*/
      const sStands = find(text, s as Mark) !== null, hadStands = find(text, had as Mark) !== null;
      if ((sStands && !hadStands) || (sStands === hadStands && JSON.stringify(s) < JSON.stringify(had))) out.set(s.id, s);
    }
  }
  // HER WORDS ON A COMMENT ARE NEVER DROPPED (Fable, Dec 24, 8:21 pm): changed on both sides since the two last met, both wordings stay, one under the other; changed on one side, that wording stands alone, whatever
  // else (a colour) was newer on the other. `since` says whether a wording is other than it was when they met; where it can't say, the newer mark's wording stands, as before. The mark made is stamped after both.
  if (since) {
    const second = new Map(b.map((m) => [m.id, m]));
    for (const x of a) {
      const y = second.get(x.id), w = out.get(x.id)!;
      if (!y || x.gone || y.gone || w.gone) continue;
      const xs = x as Mark, ys = y as Mark, xc = since(x.id, xs.note ?? ''), yc = since(x.id, ys.note ?? '');
      if (xc === undefined || yc === undefined) continue;
      const note = xc && yc ? bothWords(xs, ys) : xc ? xs.note ?? '' : yc ? ys.note ?? '' : (w as Mark).note ?? '';
      if (note === ((w as Mark).note ?? '')) continue;
      const m = { ...(w as Mark), at: new Date(Math.max(Date.parse(x.at), Date.parse(y.at)) + 1).toISOString() };
      if (note) m.note = note; else delete m.note;
      out.set(x.id, m);
    }
  }
  return [...out.values()];
}

/** Split the words at `cut`: the marks whose words went go with them (each side reads its own words from its own start). A mark across the cut becomes two: the first keeps the id and the second's id is made from it. Delete stamps stay on the left. */
export function splitMarks(text: string, marks: readonly Stored[], placed: Placed, cut: number): { left: Stored[]; right: Stored[] } {
  const left: Stored[] = [], right: Stored[] = [];
  const lt = text.slice(0, cut), rt = text.slice(cut);
  for (const m of marks) {
    if (!isLive(m)) { left.push(m); continue; }
    const sp = placed[m.id] ?? null;
    if (!sp) { left.push(m); continue; }
    if (sp.end <= cut) { left.push(anchored(lt, m, sp)); continue; }
    if (sp.start >= cut) { right.push(anchored(rt, m, { start: sp.start - cut, end: sp.end - cut })); continue; }
    /*ACROSS*/
    const a = anchored(lt, m, { start: sp.start, end: cut }), b = { ...anchored(rt, m, { start: 0, end: sp.end - cut }), id: m.id + '~2' };
    if (a.q.trim() !== '') left.push(a);
    if (b.q.trim() !== '') right.push(b);
  }
  return { left, right };
}

/** Join two Sections' marks: the left's, then the right's with their hints moved over the left's words and the joiner. A right mark whose id the left already has (a copied Section) is given a made one. */
export function joinMarks(leftText: string, leftMarks: readonly Stored[], rightMarks: readonly Stored[], joiner: string): Stored[] {
  const out: Stored[] = [...leftMarks];
  const ids = new Set(out.map((m) => m.id));
  const shift = leftText.length + joiner.length;
  for (const m of rightMarks) {
    let id = m.id;
    if (ids.has(id)) { /*CLASH*/ while (ids.has(id)) id += '~j'; }
    ids.add(id);
    out.push({ ...m, id, ...(!m.gone && typeof (m as Mark).h === 'number' ? { h: ((m as Mark).h as number) + shift } : {}) } as Stored);
  }
  return out;
}

/** Undo: the bare highlights a cut took, back with the words. One that is live already is not added again; one whose words did not come back is not brought back on other words. Returns the list and where each is. */
export function revive(text: string, marks: readonly Stored[], cut: readonly Mark[], at?: string): { marks: Stored[]; placed: Placed } {
  const out: Stored[] = [...marks];
  const have = new Set(out.filter((m) => !m.gone).map((m) => m.id));
  for (const c of cut) {
    /*ONCE*/ if (have.has(c.id)) continue;
    if (!find(text, c)) continue;
    const live: Mark = { ...c, at: at ?? c.at };
    delete live.gone;
    const stamp = out.findIndex((m) => m.id === c.id && m.gone);
    if (stamp >= 0) out[stamp] = live; else out.push(live);
    have.add(c.id);
  }
  return { marks: out, placed: locate(text, out) };
}
