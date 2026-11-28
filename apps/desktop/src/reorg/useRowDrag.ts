// #150 (Nick, Nov 28: no move arrows; a row is dragged, by its grip or itself). A pointer drag of one row of a list, for mouse, pen and touch alike (the browser's own drag and drop does not run on
// touch everywhere). Nothing is written until the release; Esc, or a cancelled pointer, drops nothing. The list says what a release means.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

export interface RowDrop {
  from: string;
  /** The row under the pointer at the release, which may be the dragged row itself. */
  to: string;
  /** The release was in the lower half of that row. */
  after: boolean;
  /** How far sideways the pointer ended from where it was pressed. */
  dx: number;
}

const START_PX = 4;

export function useRowDrag(list: RefObject<HTMLElement>, attr: string, onDrop: (d: RowDrop) => void) {
  const [over, setOver] = useState<{ from: string; to: string; after: boolean } | null>(null);
  const dropRef = useRef(onDrop);
  dropRef.current = onDrop;
  const stopRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopRef.current?.(), []);

  const start = (from: string) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    // no text selection under the drag; the grip still takes the focus, so Alt+arrows work after a click on it
    e.preventDefault();
    if (e.currentTarget.tagName === 'BUTTON') e.currentTarget.focus();
    stopRef.current?.();
    const x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
    let moved = false;
    let last: RowDrop | null = null;
    const at = (ev: PointerEvent): RowDrop | null => {
      const rows = Array.from(list.current?.querySelectorAll<HTMLElement>(`:scope > [${attr}]`) ?? []);
      if (!rows.length) return null;
      const hit = rows.find((r) => ev.clientY < r.getBoundingClientRect().bottom) ?? rows[rows.length - 1];
      const box = hit.getBoundingClientRect();
      return { from, to: hit.getAttribute(attr) as string, after: ev.clientY > box.top + box.height / 2, dx: ev.clientX - x0 };
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < START_PX) return;
      moved = true;
      last = at(ev);
      if (last) setOver({ from, to: last.to, after: last.after });
    };
    const stop = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', stop, true);
      window.removeEventListener('keydown', key, true);
      stopRef.current = null;
      setOver(null);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      const done = moved ? at(ev) : null;
      stop();
      if (done) dropRef.current(done);
    };
    // Esc ends the drag only: it does not also close the menu the list is in
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); stop(); } };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', stop, true);
    window.addEventListener('keydown', key, true);
    stopRef.current = stop;
  };

  /** The attributes a row wears while a drag is on: which row is carried, and where it would land. */
  const marks = (id: string) => ({
    'data-row-dragging': over?.from === id ? '' : undefined,
    'data-row-over': over && over.to === id && over.from !== id ? (over.after ? 'after' : 'before') : undefined,
  });

  return { start, marks };
}
