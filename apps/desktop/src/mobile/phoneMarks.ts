// HER HIGHLIGHTS AND COMMENTS ON THE PHONE, READ ONLY (MOBILE-B; Fable, Dec 24, 11:59 am: "Highlights in their color and Comments over her words, read only: a press on one opens her Comment at the foot").
// The phone's page is made from her words by Publish's readers, so a mark's place in her words is not its place on this page. Each mark is found again BY ITS WORDS, as they show (her emphasis marks and line marks
// out, cites and note numbers cutting them), with what stands before them on their line choosing between two the same. Only spans are put round her words; not a character of them changes. Nothing is written.
import { getJournalEntry } from '../store/persistence';
import { locate, type Mark } from '../store/marks';
import { marksOfSettings } from '../store/partMarks';
import { closeMark, readEscapes, readLead, readMarks } from '../store/markRuns';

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

/** The comment a press is on: the innermost mark under it that has one. */
export function commentAt(target: Element, marks: readonly PhoneMark[]): PhoneMark | null {
  for (let at = target.closest('[data-mk]'); at; at = at.parentElement?.closest('[data-mk]') ?? null) {
    const m = marks.find((x) => x.id === (at as HTMLElement).dataset.mk);
    if (m?.note) return m;
  }
  return null;
}
