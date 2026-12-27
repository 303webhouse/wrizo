// HER PLACE IS IN SIGHT IN A LONG LIST (a novel's hundredth day, Dec 26: with forty chapters both lists opened at Chapter 1, and the chapter she was writing was nowhere to be seen). The list alone is moved, never
// her page, and a row already in sight stays where it is.
export function bringInSight(row: Element | null | undefined): void {
  for (let e = row?.parentElement; row && e; e = e.parentElement) {
    if (e.scrollHeight <= e.clientHeight + 4 || !/auto|scroll/.test(getComputedStyle(e).overflowY)) continue;
    const r = row.getBoundingClientRect(), box = e.getBoundingClientRect();
    if (r.top < box.top || r.bottom > box.top + e.clientHeight) e.scrollTop += r.top - box.top - (e.clientHeight - r.height) / 2;
    break;
  }
}
/** Once the list has been laid out. */
export const bringInSightSoon = (find: () => Element | null | undefined): void => { window.requestAnimationFrame(() => window.requestAnimationFrame(() => bringInSight(find()))); };
