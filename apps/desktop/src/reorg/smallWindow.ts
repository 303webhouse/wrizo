import type { KeyboardEvent as ReactKeyboardEvent } from 'react';

/** The arrows walk a small window's list, as they walk a menu (Fable, Dec 27: the small windows, one family). */
export function walkRows(e: ReactKeyboardEvent<HTMLElement>): void {
  const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!by) return;
  const rows = [...e.currentTarget.querySelectorAll<HTMLElement>('.wz-win-row')];
  if (rows.length === 0) return;
  e.preventDefault();
  const at = rows.indexOf(document.activeElement as HTMLElement);
  rows[at < 0 ? 0 : (at + by + rows.length) % rows.length].focus();
}
