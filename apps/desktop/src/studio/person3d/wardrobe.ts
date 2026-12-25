// PEOPLE IN 3D, THE WARDROBE (INK, Dec 24; Fable's wardrobe-3d-brief-dec24.md). PURE: what a person wears, row by row. A set says every row; a row she has chosen for herself says its own. Nothing here draws.
import { CLOTHS, type PersonState } from './numbers';

export const ROWS = ['top', 'legs', 'over', 'feet', 'back', 'head', 'hands'] as const;
export type Row = (typeof ROWS)[number];
/** a piece and its color: her first, second or third color of cloth ('c1' 'c2' 'c3'), or one of the set's own */
type Spec = readonly [string, string];
const NONE: Spec = ['none', ''];
export const SETS: Record<string, Record<Row, Spec>> = {
  traveller: { top: ['shirt', '#d8ccb2'], legs: ['leggings', 'c2'], over: ['jerkin', 'c1'], feet: ['tallboots', '#3d2819'], back: ['cloak', 'c3'], head: NONE, hands: ['belt', '#4a2f1d'] },
  robe: { top: NONE, legs: NONE, over: ['robe', 'c1'], feet: ['ankleboots', '#33241a'], back: NONE, head: NONE, hands: ['sash', 'c3'] },
  gown: { top: ['bodice', 'c1'], legs: ['longskirt', 'c1'], over: NONE, feet: ['shoes', '#33241a'], back: NONE, head: NONE, hands: ['sash', '#d9b765'] },
  plate: { top: ['breastplate', '#a9adb3'], legs: ['leggings', '#2f2c2a'], over: NONE, feet: ['tallboots', '#8d9197'], back: ['cloak', 'c3'], head: NONE, hands: ['pauldrons', '#a9adb3'] },
  worker: { top: ['tunic', 'c1'], legs: ['trousers', 'c2'], over: NONE, feet: ['ankleboots', '#2f2118'], back: NONE, head: NONE, hands: ['belt', '#3a2417'] },
};
/** the rows whose color is one of her three cloths, and which; the others keep a color of their own */
export const OWN: Partial<Record<Row, 'cloth1' | 'cloth2' | 'cloth3'>> = { legs: 'cloth2', over: 'cloth1', back: 'cloth3' };
const PLAIN: Record<Row, string> = { top: '#d8ccb2', legs: '', over: '', feet: '#3d2819', back: '', head: '#3c352c', hands: '#4a2f1d' };

/** what a thing for the head is made of before her own color is on it; a hood is of her third cloth, as a cloak is */
const HEADGEAR: Record<string, string> = { widehat: '#4a2f1d', cap: '#3c352c', helm: '#a9adb3', crown: '#d9b765', headband: '#4a2f1d' };

export interface Worn { piece: string; color: string; /** as the outfit has it: nothing of this row is her own choice */ fromSet: boolean }
export function worn(s: PersonState): Record<Row, Worn> {
  const set = SETS[s.outfit] ?? SETS.traveller;
  const cloth = (c: string) => (c === 'c1' ? s.cloth1 : c === 'c2' ? s.cloth2 : c === 'c3' ? s.cloth3 : c);
  const tint: Partial<Record<Row, number>> = { top: s.topColour, feet: s.feetColour, head: s.headColour, hands: s.handsColour };
  return Object.fromEntries(ROWS.map((row) => {
    const chosen = s[row], fromSet = chosen === 'set', piece = fromSet ? set[row][0] : chosen;
    const own = OWN[row], mine = tint[row] ? CLOTHS[tint[row]! - 1] : '';
    const color = mine || (fromSet ? cloth(set[row][1]) : own ? s[own] : cloth(set[row][1]) || PLAIN[row]) || PLAIN[row] || s.cloth1;
    return [row, { piece, color: row === 'head' && !mine ? (piece === 'hoodup' ? s.cloth3 : HEADGEAR[piece] ?? color) : color, fromSet }];
  })) as Record<Row, Worn>;
}
/** how high above the ground a boot, a shoe or a sandal stands, in the body's own tenths of a meter; a bare foot: the ankle */
export function bootTop(feet: Worn, outfit: string): number {
  if (feet.piece === 'tallboots') return feet.fromSet && outfit === 'plate' ? 3.6 : 3.4;
  if (feet.piece === 'ankleboots') return feet.fromSet && outfit === 'robe' ? 1.6 : 2.0;
  return feet.piece === 'shoes' ? 1.0 : 0.55;
}
