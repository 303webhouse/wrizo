// WHERE EVERYBODY SITS (Fable, Dec 30): she is at the foot of the table, the others round it, in the order they were sent. Eight have a place; a larger circle's other pieces are listed under the table.
export interface Place { x: number; y: number; w: number; h: number; tilt: number }
export const AT_TABLE = 8;
/** the ring of stones in Nomad: the words of the round stand below it */
export const ringOf = (w: number, h: number): number => Math.max(38, Math.min(w, h) * 0.092);
type Slot = 'B' | 'BL' | 'L' | 'TL' | 'T' | 'TR' | 'R' | 'BR';
const ROUND: Record<number, Slot[]> = {
  1: ['B'], 2: ['B', 'T'], 3: ['B', 'TL', 'TR'], 4: ['B', 'L', 'T', 'R'], 5: ['B', 'L', 'TL', 'TR', 'R'], 6: ['B', 'L', 'TL', 'T', 'TR', 'R'], 7: ['B', 'BL', 'L', 'TL', 'TR', 'R', 'BR'], 8: ['B', 'BL', 'L', 'TL', 'T', 'TR', 'R', 'BR'],
};
/** A place for each of `n` people (hers first) on a table `w` by `h`. */
export function seatsAt(n: number, w: number, h: number): Place[] {
  const third = w / 3, row = h / 3, wide = Math.min(third - 26, 262), tall = Math.min(row - 24, wide * 0.9);
  return ROUND[Math.max(1, Math.min(AT_TABLE, n))]!.map((s, i) => {
    const col = s.includes('L') ? 0 : s.includes('R') ? 2 : 1, line = s.startsWith('T') ? 0 : s.startsWith('B') ? 2 : 1;
    // round, as far as three rows allow: the middle one at the top stands highest, and the two at her sides come down where nobody sits in the corners by her
    const down = col === 1 ? 0 : line === 0 ? 0.06 : line === 2 ? -0.06 : n > 6 || n === 4 ? 0 : 0.2;
    return { x: third * (col + 0.5), y: row * (line + 0.5 + down) + (col === 1 && !line ? -4 : 0), w: wide, h: tall, tilt: [0.5, -1.3, -0.7, 0.6, 1.2, 1.5, -0.9, 0.8][i % 8]! };
  });
}
