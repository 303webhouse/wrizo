// UP AND DOWN BY THE LINES ON HER SCREEN, IN A CARD (Fable, Dec 26). The words of a list, a quote or a centered line stand in a box of their own (store/draftDecoration.ts, `.md-line`). Coming out of such a box the browser's
// own Up and Down found no line beside it and threw her caret to the top, or the end, of all her words. The Page's rows have their own answer (store/rowsVertical.ts); this one is for an editor without rows: a Card, a note
// in a Walk. Where the line she is on holds such a box the step is worked out here: the next line on the screen, at the column she set out from. On every other line the browser's keys stay. Read only.
const BOXED = '.md-line, .md-mark-bare, .md-mark-pair, .md-mark-ahead';
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
interface Letter { at: number; end: number; before: number; after: number; top: number; bottom: number }
type Line = Letter[];

/** The letters she can see between two places in her words, in order. */
function lettersIn(root: Node, from: number, to: number): Letter[] {
  const out: Letter[] = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange();
  let at = 0;
  for (let n = walker.nextNode() as Text | null; n && at < to; n = walker.nextNode() as Text | null) {
    const len = n.data.length;
    if (at + len > from && !n.parentElement?.closest('.md-mark')) {   // (a mark is no letter, drawn or not)
      for (let k = Math.max(0, from - at); k < len && at + k < to;) {
        const size = (n.data.codePointAt(k) ?? 0) > 0xffff ? 2 : 1;
        if (n.data[k] !== '\n') {
          range.setStart(n, k); range.setEnd(n, Math.min(len, k + size));
          const r = range.getClientRects()[0], back = RTL.test(n.data[k]);
          if (r && r.height > 0) out.push({ at: at + k, end: at + k + size, before: back ? r.right : r.left, after: back ? r.left : r.right, top: r.top, bottom: r.bottom });
        }
        k += size;
      }
    }
    at += len;
  }
  return out;
}

/** Those letters by the lines they stand on: a letter whose middle is under the line so far begins the next. */
function linesOf(letters: Letter[]): Line[] {
  const out: Line[] = [];
  let under = -Infinity;
  for (const g of letters) {
    if (!out.length || (g.top + g.bottom) / 2 > under) { out.push([g]); under = g.bottom; } else { out[out.length - 1].push(g); under = Math.max(under, g.bottom); }
  }
  return out;
}

/** Whether her caret stands in a box the browser's Up and Down cannot come out of. */
export function boxedHere(el: HTMLElement): boolean {
  const node = window.getSelection()?.focusNode;
  return !!node && el.contains(node) && !!(node.nodeType === 1 ? (node as HTMLElement) : node.parentElement)?.closest(BOXED);
}

/** The column her caret is painted in, if it can be read. */
export function caretX(el: HTMLElement): number | null {
  const s = window.getSelection();
  if (!s?.focusNode || !el.contains(s.focusNode)) return null;
  const r = document.createRange();
  r.setStart(s.focusNode, s.focusOffset); r.collapse(true);
  const box = r.getClientRects()[0];
  return box && box.height > 0 ? box.left : null;
}

/** Where one step up or down from `at` lands, at the column `x` (null: the column she is in). */
export function stepLine(el: HTMLElement, text: string, at: number, up: boolean, x: number | null): number {
  const starts = [0];
  for (let k = text.indexOf('\n'); k >= 0; k = text.indexOf('\n', k + 1)) starts.push(k + 1);
  let i = 0;
  while (i + 1 < starts.length && starts[i + 1] <= at) i += 1;
  const endOf = (j: number): number => (j + 1 < starts.length ? starts[j + 1] - 1 : text.length);
  const linesAt = (j: number): Line[] => linesOf(lettersIn(el, starts[j], endOf(j)));
  const mine = linesAt(i);
  let on = 0, own: number | null = null;
  mine.forEach((line, k) => { for (const g of line) if (g.at <= at) { on = k; own = g.at === at ? g.before : g.after; } });
  if (own === null && mine.length) own = mine[0][0].before;
  const goal = x ?? own ?? caretX(el) ?? el.getBoundingClientRect().left;
  const nearest = (line: Line, turns: boolean): number => {
    let best = line[0].at, far = Infinity;
    const say = (p: number, edge: number): void => { const d = Math.abs(edge - goal); if (d < far) { far = d; best = p; } };
    line.forEach((g, k) => { say(g.at, g.before); if (k + 1 < line.length || !turns) say(g.end, g.after); });   // (behind the last letter of a line that turns over is the start of the next)
    return best;
  };
  const beside = mine.length ? mine[on + (up ? -1 : 1)] : undefined;
  if (beside) return nearest(beside, mine.indexOf(beside) + 1 < mine.length);
  const j = i + (up ? -1 : 1);
  if (j < 0) return 0;
  if (j >= starts.length) return text.length;
  const next = linesAt(j);
  if (!next.length) return endOf(j);   // a line with no words: behind its marks
  return up ? nearest(next[next.length - 1], false) : nearest(next[0], next.length > 1);
}
