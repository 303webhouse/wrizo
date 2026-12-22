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
export interface Mark { id: string; q: string; pre: string; post: string; c: 1 | 2 | 3; note?: string; at: string; gone?: boolean; h?: number }
export interface Span { start: number; end: number }
export type Placed = Record<string, Span | null>;
export interface Edit { start: number; removed: number; added: string }

/** Two hundred a Page; at the cap it says so and makes none more (the plan, Fable's 12:45 pm). */
export const MARK_CAP = 200;
/** A note on a mark: 500 characters. */
export const NOTE_CAP = 500;
/** How much of the words either side a mark remembers. */
export const SIDE = 24;

const isMark = (v: unknown): v is Mark => {
  const m = v as Mark | null;
  return !!m && typeof m === 'object' && typeof m.id === 'string' && m.id.length > 0 && typeof m.q === 'string' && m.q.length > 0 && typeof m.at === 'string';
};
const colour = (c: unknown): 1 | 2 | 3 => (c === 2 || c === 3 ? c : 1);

/** A stored list read safely: junk dropped, an empty q dropped, a repeated id dropped, a colour outside the three made the first, a note cut at 500, a delete kept. A value that is not a list is an empty list. */
export function readPageMarks(v: unknown): Mark[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Mark[] = [];
  for (const x of v) {
    if (!isMark(x) || seen.has(x.id)) continue;
    seen.add(x.id);
    const m: Mark = { id: x.id, q: x.q, pre: typeof x.pre === 'string' ? x.pre.slice(-SIDE) : '', post: typeof x.post === 'string' ? x.post.slice(0, SIDE) : '', c: colour(x.c), at: x.at };
    if (typeof x.note === 'string' && x.note.length > 0) m.note = x.note.slice(0, NOTE_CAP);
    if (x.gone === true) m.gone = true;
    if (typeof x.h === 'number' && Number.isFinite(x.h)) m.h = x.h;
    out.push(m);
  }
  return out;
}

export const liveCount = (list: readonly Mark[]): number => list.filter((m) => !m.gone).length;
export const atMarkCap = (list: readonly Mark[]): boolean => liveCount(list) >= MARK_CAP;

/** One mark of the words [start, end): null when there is nothing to mark (an empty or all-space stretch). The sides and the place are read from the words. */
export function makeMark(text: string, start: number, end: number, c: number, id: string, at: string, note?: string): Mark | null {
  const a = Math.max(0, Math.min(start, end)), b = Math.min(text.length, Math.max(start, end));
  if (b <= a) return null;
  const q = text.slice(a, b);
  if (q.trim() === '') return null;
  const m: Mark = { id, q, pre: text.slice(Math.max(0, a - SIDE), a), post: text.slice(b, b + SIDE), c: colour(c), at, h: a };
  if (note && note.length > 0) m.note = note.slice(0, NOTE_CAP);
  return m;
}

/** One more mark. The same list back (the same array) when there is nothing to add or the list is full. */
export function addMark(list: readonly Mark[], m: Mark | null): Mark[] {
  if (!m || /*CAP*/ liveCount(list) >= MARK_CAP) return list as Mark[];
  return [...list, m];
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

/** Where one mark's words are now: its hint if the words and both sides are still there; else the place its two sides fit best (the nearer to the hint on a tie); else the one place its words stand in; else nowhere. */
function find(text: string, m: Mark): Span | null {
  const q = m.q;
  if (!q) return null;
  const hint = typeof m.h === 'number' ? m.h : -1;
  const sides = (at: number) => tailMatch(text, at, m.pre) + headMatch(text, at + q.length, m.post);
  const full = (at: number) => text.startsWith(q, at) && tailMatch(text, at, m.pre) >= Math.min(m.pre.length, at) && headMatch(text, at + q.length, m.post) >= Math.min(m.post.length, text.length - at - q.length);
  if (hint >= 0 && full(hint)) return { start: hint, end: hint + q.length };
  const cands: number[] = [];
  for (let i = text.indexOf(q); i >= 0 && cands.length < 20000; i = text.indexOf(q, i + 1)) cands.push(i);
  if (cands.length === 0) return null;
  if (cands.length === 1) return { start: cands[0], end: cands[0] + q.length };
  let best = -1, bestScore = -1, bestDist = Infinity;
  for (const c of cands) {
    const score = sides(c);
    const dist = /*HINT*/ hint >= 0 ? Math.abs(c - hint) : 0;
    if (score > bestScore || (score === bestScore && dist < bestDist)) { best = c; bestScore = score; bestDist = dist; }
  }
  if (bestScore > 0) return { start: best, end: best + q.length };
  /*AMBIG*/
  if (hint >= 0 && cands.includes(hint)) return { start: hint, end: hint + q.length };
  return null;
}

/** Where every live mark is: by the words and their two sides. null = its words are not there (it stays in the list and says so). A delete stamp has no place. */
export function locate(text: string, marks: readonly Mark[]): Placed {
  const out: Placed = {};
  for (const m of marks) if (!m.gone) out[m.id] = find(text, m);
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
function carrySpan(sp: Span, p: number, oldEnd: number, addedLen: number): Span | null {
  const a = sp.start, b = sp.end, delta = addedLen - (oldEnd - p);
  if (b <= p) return sp;
  if (a >= oldEnd) return { start: a + delta, end: b + delta };
  if (p <= a && oldEnd >= b) return null;
  if (a <= p && oldEnd <= b) { /*INSIDE*/ return { start: a, end: b + delta }; }
  const r = p < a ? { start: p + addedLen, end: b + delta } : { start: a, end: p };
  return r.end > r.start ? r : null;
}

const anchored = (text: string, m: Mark, sp: Span): Mark => ({ ...m, q: text.slice(sp.start, sp.end), pre: text.slice(Math.max(0, sp.start - SIDE), sp.start), post: text.slice(sp.end, sp.end + SIDE), h: sp.start });

/**
 * The marks after the words changed from `oldText` to `newText`. `placed` is where they were; `edit` is the change (told by the editor; found as the one changed stretch when it is not). Returns the new list (a delete stamp for
 * a bare highlight whose words were cut), where each is now, and `cut` = the bare highlights that went, whole, for Undo. A remark whose words went stays in the list placed nowhere. Only the marks the change touched read the words again.
 */
export function afterEdit(oldText: string, newText: string, marks: readonly Mark[], placed: Placed, at: string, edit?: Edit): { marks: Mark[]; placed: Placed; cut: Mark[] } {
  if (oldText === newText) return { marks: marks as Mark[], placed, cut: [] };
  const e = edit ?? diffEdit(oldText, newText);
  const p = e.start, oldEnd = e.start + e.removed;
  const next: Placed = {}, cut: Mark[] = [];
  const out: Mark[] = [];
  for (const m of marks) {
    if (m.gone) { out.push(m); continue; }
    const sp = placed[m.id] ?? null;
    if (!sp) { next[m.id] = null; out.push(m); continue; }
    const moved = carrySpan(sp, p, oldEnd, e.added.length);
    if (!moved) {
      next[m.id] = null;
      /*BARE*/ if (!m.note) { cut.push(m); out.push({ ...m, gone: true, at }); } else out.push(m);
      continue;
    }
    next[m.id] = moved;
    const touched = moved.start - SIDE <= p + e.added.length && moved.end + SIDE >= p;
    out.push(touched ? anchored(newText, m, moved) : m.h === moved.start ? m : { ...m, h: moved.start });
  }
  return { marks: out, placed: next, cut };
}

/** Two lists of one Page, made apart: every mark from either side, and for one id the newer stamp wins (a tie goes to the delete). Order: the first list's, then the second's new ones. */
export function mergeMarks(a: readonly Mark[], b: readonly Mark[]): Mark[] {
  const out = new Map<string, Mark>();
  for (const s of [...a, ...b]) {
    const had = out.get(s.id);
    if (!had || /*NEWER*/ s.at > had.at || (s.at === had.at && s.gone && !had.gone)) out.set(s.id, s);
  }
  return [...out.values()];
}

/** Split the words at `cut`: the marks whose words went go with them (each side reads its own words from its own start). A mark across the cut becomes two: the first keeps the id and the second's id is made from it. Delete stamps stay on the left. */
export function splitMarks(text: string, marks: readonly Mark[], placed: Placed, cut: number): { left: Mark[]; right: Mark[] } {
  const left: Mark[] = [], right: Mark[] = [];
  const lt = text.slice(0, cut), rt = text.slice(cut);
  for (const m of marks) {
    if (m.gone) { left.push(m); continue; }
    const sp = placed[m.id] ?? null;
    if (!sp) { left.push(m); continue; }
    if (sp.end <= cut) { left.push(anchored(lt, m, sp)); continue; }
    if (sp.start >= cut) { right.push(anchored(rt, m, { start: sp.start - cut, end: sp.end - cut })); continue; }
    /*ACROSS*/
    const a = makeMark(lt, sp.start, cut, m.c, m.id, m.at, m.note), b = makeMark(rt, 0, sp.end - cut, m.c, m.id + '~2', m.at, m.note);
    if (a) left.push(a);
    if (b) right.push(b);
  }
  return { left, right };
}

/** Join two Sections' marks: the left's, then the right's with their hints moved over the left's words and the joiner. A right mark whose id the left already has (a copied Section) is given a made one. */
export function joinMarks(leftText: string, leftMarks: readonly Mark[], rightMarks: readonly Mark[], joiner: string): Mark[] {
  const out = [...leftMarks];
  const ids = new Set(out.map((m) => m.id));
  const shift = leftText.length + joiner.length;
  for (const m of rightMarks) {
    let id = m.id;
    if (ids.has(id)) { /*CLASH*/ while (ids.has(id)) id += '~j'; }
    ids.add(id);
    out.push({ ...m, id, ...(typeof m.h === 'number' ? { h: m.h + shift } : {}) });
  }
  return out;
}

/** Undo: the bare highlights a cut took, back with the words. One that is live already is not added again; one whose words did not come back is not brought back on other words. Returns the list and where each is. */
export function revive(text: string, marks: readonly Mark[], cut: readonly Mark[], at?: string): { marks: Mark[]; placed: Placed } {
  const out = [...marks];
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
