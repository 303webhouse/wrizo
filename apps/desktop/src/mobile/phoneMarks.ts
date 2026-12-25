// HER HIGHLIGHTS AND COMMENTS ON THE PHONE, READ ONLY (MOBILE-B; Fable, Dec 24, 11:59 am: "Highlights in their color and Comments over her words, read only: a press on one opens her Comment at the foot").
// The phone's page is made from her words by Publish's readers, so a mark's place in her words is not its place on this page. Each mark is found again BY ITS WORDS, as they show (her emphasis marks and line marks
// out, cites and note numbers cutting them), with what stands before them on their line choosing between two the same. Only spans are put round her words; not a character of them changes. Nothing is written.
import { getJournalEntry } from '../store/persistence';
import { locate, type Mark } from '../store/marks';
import { marksOfSettings } from '../store/partMarks';
import { closeMark, readEscapes, readLead, readMarks } from '../store/markRuns';
import { noteStart } from '../reorg/footnotes';

export interface PhoneMark {
  id: string; c: 1 | 2 | 3;
  /** her comment on it; '' on a bare highlight */
  note: string;
  /** the marked words as she wrote them, for the list and the comment's head */
  words: string;
  /** the marked words as they show, a piece a line (and a piece each side of a cite or a note number), each with what shows before it on its line */
  pieces: { words: string; pre: string }[];
}

/** What of a line shows from `a` to `b`: its emphasis marks, its line marks and its escapes are not words. */
export function shown(line: string, a: number, b: number): string {
  const hide = new Set<number>();
  const lead = readLead(line, { headings: true, numbers: true, lists: true }).length;
  for (let i = 0; i < lead; i += 1) hide.add(i);
  for (const r of readMarks(line)) {
    for (let k = 0; k < r.mark.length; k += 1) hide.add(r.open + k);
    for (let k = 0; k < closeMark(r).length; k += 1) hide.add(r.close + k);
  }
  for (const i of readEscapes(line)) hide.add(i);
  let out = '';
  for (let i = a; i < b; i += 1) if (!hide.has(i)) out += line[i];
  return out;
}

/** A cite or a note's number prints as something else, so words are looked for on each side of it. */
export const PRINTS_OTHERWISE = /\[@[^\]\n]*\]|\[\^[\w-]+\]/g;

/** Her live marks on a Section, oldest first (the newer is then drawn on top). A mark whose words are no longer there has no pieces. */
export function phoneMarks(id: string): PhoneMark[] {
  const e = getJournalEntry(id);
  if (!e) return [];
  const live = marksOfSettings(e.pageSettings).filter((m): m is Mark => !m.gone);
  if (!live.length) return [];
  const text = e.text ?? '', placed = locate(text, live);
  return [...live].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).map((m) => {
    const span = placed[m.id];
    const pieces: PhoneMark['pieces'] = [];
    let at = 0;
    if (span) {
      for (const line of text.split('\n')) {
        const a = Math.max(span.start - at, 0), b = Math.min(span.end - at, line.length);
        at += line.length + 1;
        if (b <= a) continue;
        let from = a;
        const cuts = [...line.matchAll(PRINTS_OTHERWISE)].map((x) => [x.index ?? 0, (x.index ?? 0) + x[0].length]);
        for (const [s, end] of [...cuts, [b, b]]) {
          const to = Math.min(s, b);
          if (to > from) { const words = shown(line, from, to); if (words.trim()) pieces.push({ words, pre: shown(line, 0, from) }); }
          from = Math.max(from, end);
          if (from >= b) break;
        }
      }
    }
    return { id: m.id, c: m.c, note: m.note ?? '', words: shown(m.q, 0, m.q.length) || m.q, pieces };
  });
}

const textNodes = (root: Node): Text[] => {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) out.push(n as Text);
  return out;
};

/** How many characters before `at` in `full` agree with the end of `pre`. */
function agree(full: string, at: number, pre: string): number {
  let n = 0;
  while (n < pre.length && n < at && full[at - 1 - n] === pre[pre.length - 1 - n]) n += 1;
  return n;
}

/** Put a span round these words where they stand on the page (what shows before them on their line choosing between two the same); not a character changes. Empty where they are not there. */
export function wrapWords(root: HTMLElement, words: string, pre: string, className: string): HTMLSpanElement[] {
  const nodes = textNodes(root), full = nodes.map((n) => n.data).join('');
  let best = -1, score = -1;
  for (let i = full.indexOf(words); i >= 0; i = full.indexOf(words, i + 1)) {
    const s = agree(full, i, pre);
    if (s > score) { best = i; score = s; }
  }
  if (best < 0) return [];
  const end = best + words.length, out: HTMLSpanElement[] = [];
  let off = 0;
  for (const node of nodes) {
    const from = off, to = off + node.data.length;
    off = to;
    if (to <= best || from >= end) continue;
    let part = node;
    if (best > from) part = node.splitText(best - from);
    const start = Math.max(best, from);
    if (end < to) part.splitText(end - start);
    const span = document.createElement('span');
    span.className = className;
    part.replaceWith(span);
    span.appendChild(part);
    out.push(span);
  }
  return out;
}

/** Put her marks on the page as it stands. Gives back those that found no place on it, to be listed at its foot: nothing of hers goes missing without a word. */
export function paintPhoneMarks(root: HTMLElement, marks: readonly PhoneMark[]): PhoneMark[] {
  const lost: PhoneMark[] = [];
  for (const m of marks) {
    let put = 0;
    for (const piece of m.pieces) {
      const spans = wrapWords(root, piece.words, piece.pre, `wz-mk wz-mk-${m.c}${m.note ? ' wz-mk-note' : ''}`);
      if (!spans.length) continue;
      for (const span of spans) span.dataset.mk = m.id;
      put += 1;
    }
    // one dot a comment, after its last stretch (her emphasis cuts a mark into several)
    if (m.note) { const hers = [...root.querySelectorAll<HTMLElement>('[data-mk]')].filter((el) => el.dataset.mk === m.id); hers.forEach((el, i) => el.classList.toggle('wz-mk-note', i === hers.length - 1)); }
    if (!put) lost.push(m);
  }
  return lost;
}

// ---- HER PICK, on the phone (./PhoneMarking.tsx): the words she selected on the page, found again in her words ------------------------------------

/** What she picked as it shows, and what shows before it: note numbers left out of both. */
export interface Picked { words: string; pre: string }

/** Her words as they show, a line after a line with nothing between, and where each character stands in them: no mark of hers, no cite, no note number, no figure's lines, no note text. */
function shownPlaces(text: string): { words: string; at: number[] } {
  const lines = text.split('\n'), end = noteStart(lines);
  let words = '', start = 0, fenced = false;
  const at: number[] = [];
  for (let l = 0; l < end; l += 1) {
    const line = lines[l]!, from = start;
    start += line.length + 1;
    if (line.startsWith('```')) { fenced = !fenced; continue; }
    if (fenced) continue;
    const hide = new Set<number>();
    for (let i = 0, lead = readLead(line, { headings: true, numbers: true, lists: true }).length; i < lead; i += 1) hide.add(i);
    for (const r of readMarks(line)) {
      for (let k = 0; k < r.mark.length; k += 1) hide.add(r.open + k);
      for (let k = 0; k < closeMark(r).length; k += 1) hide.add(r.close + k);
    }
    for (const i of readEscapes(line)) hide.add(i);
    for (const m of line.matchAll(PRINTS_OTHERWISE)) for (let i = m.index!; i < m.index! + m[0].length; i += 1) hide.add(i);
    for (let i = 0; i < line.length; i += 1) if (!hide.has(i)) { words += line[i]; at.push(from + i); }
  }
  return { words, at };
}

/** Where her pick stands in her words: by its first and last words, so a cite or a note number inside it is stepped over; what stands before it choosing between two the same. */
export function rawSpan(text: string, pick: Picked): { start: number; end: number } | null {
  const { words, at } = shownPlaces(text), said = pick.words.replace(/\n/g, ''), before = pick.pre.replace(/\n/g, '');
  const head = said.slice(0, 16), tail = said.slice(-16);
  if (!head) return null;
  let best = -1, score = -1;
  for (let i = words.indexOf(head); i >= 0; i = words.indexOf(head, i + 1)) {
    const n = agree(words, i, before.slice(-40));
    if (n > score) { best = i; score = n; }
  }
  if (best < 0) return null;
  const z = words.indexOf(tail, best + Math.max(0, head.length - tail.length));
  return z < 0 ? null : { start: at[best]!, end: at[z + tail.length - 1]! + 1 };
}

/** The words between two places of the page, note numbers left out. */
function between(root: Node, range: Range): string {
  let out = '';
  for (const node of textNodes(root)) {
    if (node.parentElement?.closest('sup') || !range.intersectsNode(node)) continue;
    out += node.data.slice(node === range.startContainer ? range.startOffset : 0, node === range.endContainer ? range.endOffset : node.data.length);
  }
  return out;
}

/** What she has selected inside her words on this page, or null. */
export function selectionIn(root: HTMLElement): Picked | null {
  const s = window.getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return null;
  const range = s.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  const head = document.createRange();
  head.setStart(root, 0);
  head.setEnd(range.startContainer, range.startOffset);
  const words = between(root, range).trim();
  return words ? { words, pre: between(root, head) } : null;
}
