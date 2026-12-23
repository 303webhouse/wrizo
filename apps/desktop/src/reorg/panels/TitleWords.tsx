import { useLayoutEffect, useRef } from 'react';

// A ROW'S TITLE, AS MANY WHOLE WORDS AS ITS TWO LINES HOLD (Fable, Dec 23, 1:39 pm: it stopped at sixty letters, in the middle of a word, and said nothing). The parent
// is the box that is two lines tall (58-drawn-look.css); where the whole line does not fit it, the words are cut at a word and end with an ellipsis. The search is a
// halving one over the words, so it ends; a row whose box is not laid out yet keeps the whole line. The row's width may change under it (the window, a docked pop-out),
// so it fits again when the row's width does.
export function TitleWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement, row = box?.parentElement;
    if (!el || !box || !row) return undefined;
    const fit = () => {
      el.textContent = text;
      const fits = () => box.scrollHeight <= box.clientHeight + 1;
      if (box.clientHeight === 0 || fits()) return;
      const words = text.split(/\s+/);
      let low = 1, high = words.length - 1;
      while (low < high) {
        const mid = (low + high + 1) >> 1;
        el.textContent = `${words.slice(0, mid).join(' ')}…`;
        if (fits()) low = mid; else high = mid - 1;
      }
      el.textContent = `${words.slice(0, low).join(' ')}…`;
    };
    fit();
    let width = row.clientWidth;
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (row.clientWidth !== width) { width = row.clientWidth; fit(); } });
    watch?.observe(row);
    return () => watch?.disconnect();
  }, [text]);
  return <span ref={ref} data-title-words="" />;
}
