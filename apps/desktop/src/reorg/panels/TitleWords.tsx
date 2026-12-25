import { useLayoutEffect, useRef } from 'react';

// A ROW'S TITLE, AS MANY WHOLE WORDS AS ITS TWO LINES HOLD (Fable, Dec 23, 1:39 pm: it stopped at sixty letters, in the middle of a word, and said nothing). The parent
// is the box that is two lines tall (58-drawn-look.css); where the whole line does not fit it, the words are cut at a word and end with an ellipsis. The search is a
// halving one over the words, so it ends; a row whose box is not laid out yet keeps the whole line. The row may change under it (the window, a docked pop-out, the size of
// the words), so it fits again when the row's width or height does.
// ALL THE ROWS OF A LIST ARE MEASURED TOGETHER (Fable, Dec 25): every one is written, then every one is read, so a step of the search costs one layout and not one for each row. One at a time, a Shelf of 400
// took seven seconds to open.
interface Row { el: HTMLElement; box: HTMLElement; row: HTMLElement; text: string; size: string }
const sizeOf = (r: Row): string => `${r.row.clientWidth}x${r.row.clientHeight}`;
const full = (r: Row): boolean => r.box.scrollHeight > r.box.clientHeight + 1;
function fitAll(rows: Row[]): void {
  for (const r of rows) if (r.el.textContent !== r.text) r.el.textContent = r.text;
  const cut = rows.filter((r) => r.box.clientHeight > 0 && full(r)).map((r) => { const words = r.text.split(/\s+/); return { r, words, low: 1, high: words.length - 1, mid: 1 }; });
  const say = (c: (typeof cut)[number], n: number): void => { c.r.el.textContent = `${c.words.slice(0, n).join(' ')}…`; };
  for (let open = cut.filter((c) => c.low < c.high); open.length; open = open.filter((c) => c.low < c.high)) {
    for (const c of open) { c.mid = (c.low + c.high + 1) >> 1; say(c, c.mid); }
    for (const c of open) if (full(c.r)) c.high = c.mid - 1; else c.low = c.mid;
  }
  for (const c of cut) say(c, c.low);
  for (const r of rows) r.size = sizeOf(r);
}

const asked = new Set<Row>();   // the rows of one commit, fitted before it is painted
function ask(r: Row): void {
  if (!asked.size) queueMicrotask(() => { const all = [...asked]; asked.clear(); fitAll(all); });
  asked.add(r);
}
const byRow = new Map<Element, Row>();
let watch: ResizeObserver | null = null;
const watcher = (): ResizeObserver | null => {
  if (!watch && typeof ResizeObserver !== 'undefined') watch = new ResizeObserver((all) => { const moved = all.map((e) => byRow.get(e.target)).filter((r): r is Row => !!r && sizeOf(r) !== r.size); if (moved.length) fitAll(moved); });
  return watch;
};

export function TitleWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement, row = box?.parentElement;
    if (!el || !box || !row) return undefined;
    const r: Row = { el, box, row, text, size: '' };
    el.textContent = text;
    ask(r); byRow.set(row, r); watcher()?.observe(row);
    return () => { asked.delete(r); byRow.delete(row); watch?.unobserve(row); };
  }, [text]);
  return <span ref={ref} data-title-words="" />;
}
