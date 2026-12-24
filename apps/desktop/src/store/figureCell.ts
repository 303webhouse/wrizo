// WHICH CELL OF WHICH TABLE SHE IS AT (INK, Dec 23; Figures tip 3). One small store, read by two screens that must agree: the cell typed in on the page (components/FigureCells.tsx) and the table's tools in the Figures tab (reorg/FiguresTab.tsx:
// "Row 3", "Column 4"). A table is named by its place among the tables of the page, a cell by its row (-1 is the head) and column; it is held while she types and kept when the cell shuts, until she leaves the table.
import { useSyncExternalStore } from 'react';

export interface CellAt { nth: number; r: number; c: number; editing: boolean }
let cur: CellAt | null = null;
const subs = new Set<() => void>();
export const getCell = (): CellAt | null => cur;
export function setCell(next: CellAt | null): void {
  if (cur === next || (cur && next && cur.nth === next.nth && cur.r === next.r && cur.c === next.c && cur.editing === next.editing)) return;
  cur = next;
  subs.forEach((f) => f());
}
export const subscribeCell = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useCell = (): CellAt | null => useSyncExternalStore(subscribeCell, getCell, getCell);
