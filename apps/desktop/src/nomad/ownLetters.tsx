// NOMAD'S OWN LETTERS (Fable, Dec 30, 2026; look\nomad-letters.js), for the circles of what she has pinned: the same hand as the fifteen signs, a box of 24, lines of 2 with square ends, a filled dot where a letter gives up a stroke. A to Z and 0 to 9.
// OWN_LETTERS IS FALSE UNTIL NICK SAYS YES: he has seen them and has not answered (Fable, 8:09 am). While it is false the plain letter stands there, in Figtree 500. ?letters=1 in the address shows them, for a look.
export const OWN_LETTERS: boolean = false || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('letters') === '1');
interface Stroke { d: string } interface Dot { x: number; y: number; r: number }
const L = (d: string): Stroke => ({ d }), dot = (x: number, y: number, r = 2.25): Dot => ({ x, y, r });
const LETTERS: Record<string, readonly (Stroke | Dot)[]> = {
  A: [L('M5.200 19.500L12 4.500L18.800 19.500'), dot(12, 15.500)],
  B: [L('M7 4.500V18.500H12.700a3.700 3.700 0 0 0 0-7.400H7'), dot(12, 6.900, 2.3)],
  C: [L('M18.200 7.400A7.600 7.600 0 1 0 18.200 16.600'), dot(12.600, 12)],
  D: [L('M7 5.500H10a6.500 6.500 0 0 1 0 13H7z'), dot(11, 12)],
  E: [L('M17.500 5.500H7V18.500H17.500'), dot(12.800, 12)],
  F: [L('M17.500 5.500H7V19.500'), dot(12.800, 12)],
  G: [L('M18 7.200A7.600 7.600 0 1 0 19.600 12.400V13'), dot(14.200, 13)],
  H: [L('M6 4.500V19.500M18 4.500V19.500'), dot(12, 12)],
  I: [L('M12 9.500V19.500'), dot(12, 5.500, 2.4)],
  J: [L('M15 9.500V14.800a4 4 0 0 1-8 0'), dot(15, 5.500, 2.4)],
  K: [L('M7 4.500V19.500'), L('M18.200 5L12.800 11.200M12.800 12.800L18.200 19'), dot(11.700, 12)],
  L: [L('M7 4.500V18.500H13'), dot(17, 18, 2.4)],
  M: [L('M5 19.500V6L12 13L19 6V19.500'), dot(12, 17.800)],
  N: [L('M6 19.500V6L18 18V9.500'), dot(18, 5.700, 2.4)],
  O: [L('M15.200 5.700A7.200 7.200 0 1 1 8.800 5.700'), dot(12, 5, 2.3)],
  P: [L('M7 19.500V5.500H12.600a4.200 4.200 0 0 1 0 8.400H7'), dot(11.900, 9.700, 1.9)],
  Q: [L('M12 4.700a6.600 6.600 0 1 0 0 13.200a6.600 6.600 0 1 0 0-13.200z'), dot(18.200, 18.600, 2.4)],
  R: [L('M7 19.500V5.500H12.600a4.200 4.200 0 0 1 0 8.400H7'), dot(16.200, 18, 2.5)],
  S: [L('M17.500 5.500H10.400a3.250 3.250 0 0 0 0 6.500H13.600a3.250 3.250 0 0 1 0 6.500H11.400'), dot(7.300, 18.500, 2.3)],
  T: [L('M5 5.500H19'), L('M12 5.500V14'), dot(12, 18.200, 2.4)],
  U: [L('M6 4.500V12.500a6 6 0 0 0 12 0V4.500'), dot(12, 9.500)],
  V: [L('M5.200 4.500L12 19L18.800 4.500'), dot(12, 8)],
  W: [L('M4 4.500L8 18L12 9.500L16 18L20 4.500'), dot(12, 5, 2)],
  X: [L('M5.800 5L9.900 9.700M18.200 5L14.100 9.700M5.800 19L9.900 14.300M18.200 19L14.100 14.300'), dot(12, 12)],
  Y: [L('M5.500 4.500L12 12L18.500 4.500'), L('M12 11.500V14.500'), dot(12, 18.300, 2.4)],
  Z: [L('M6 5.500H17.500L7 18.500H12.800'), dot(17, 18.300, 2.3)],
  0: [L('M12 4.700c3.600 0 5.400 3.200 5.400 7.300s-1.800 7.300-5.400 7.300s-5.400-3.200-5.400-7.300s1.800-7.300 5.400-7.300z'), dot(12, 12, 1.9)],
  1: [L('M12.500 4.500V19.500'), dot(8, 7.200, 2.1)],
  2: [L('M7.200 8.600a4.700 4.700 0 1 1 8.300 3L8 18.500H12.600'), dot(16.800, 18.300, 2.3)],
  3: [L('M7 5.500H16.500L11.600 11a4.150 4.150 0 1 1-1.200 7.900'), dot(7.300, 16.900, 2.1)],
  4: [L('M15 19.500V5.700L6.200 15.200H11'), dot(19, 15.200, 2)],
  5: [L('M16.800 5.500H8.500V11.300H12.300a4.100 4.100 0 0 1 0 8.200H11'), dot(7.400, 18.300, 2.1)],
  6: [L('M14.800 5C10.500 7 7.600 10.500 7.600 14.900a4.500 4.500 0 1 0 9 0a4.500 4.500 0 0 0-8.400-2.200'), dot(12.100, 14.900, 1.7)],
  7: [L('M6.500 5.500H17.500L12.600 14.600'), dot(10.700, 18.200, 2.3)],
  8: [L('M12 11.700a3.500 3.500 0 1 1 0-7a3.500 3.500 0 0 1 0 7a3.900 3.900 0 1 1 0 7.800a3.900 3.900 0 0 1 0-7.800z'), dot(12, 15.600, 1.6)],
  9: [L('M9.200 19C13.500 17 16.400 13.500 16.400 9.100a4.500 4.500 0 1 0-9 0a4.500 4.500 0 0 0 8.400 2.200'), dot(11.900, 9.100, 1.7)],
};
/** Her letter in his hand, an accent laid aside (É is his E); null for one he has not drawn. */
export function OwnLetter({ letter }: { letter: string }) {
  const parts = LETTERS[letter.normalize('NFD').replace(/\p{M}/gu, '')]; if (!parts) return null;
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true">{parts.map((p, i) => ('d' in p ? <path key={i} d={p.d} /> : <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="currentColor" stroke="none" />))}</svg>;
}
export const drawnFor = (letter: string): boolean => OWN_LETTERS && !!LETTERS[letter.normalize('NFD').replace(/\p{M}/gu, '')];
