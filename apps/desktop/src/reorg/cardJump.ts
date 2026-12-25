// A PRESS ON A FOUND CARD OPENS IT (Fable, Dec 23, 8:15 am): the Board is told which Card to open as it mounts. One Card, held a few seconds (the same shape as noteJump.ts).
const LIFE_MS = 4000;
let want: { board: string; box: string; at: number } | null = null;
const waiting = new Set<() => void>();
export function wantCard(board: string, box: string): void { want = { board, box, at: Date.now() }; waiting.forEach((l) => l()); }
/** The Board already standing hears of it too (a find pressed on the Board she is on). */
export function onCardWanted(l: () => void): () => void { waiting.add(l); return () => { waiting.delete(l); }; }
export function takeCard(board: string): string | null {
  if (!want || want.board !== board) return null;
  const box = Date.now() - want.at < LIFE_MS ? want.box : null;
  want = null;
  return box;
}
