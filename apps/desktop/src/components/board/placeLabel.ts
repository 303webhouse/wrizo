// WHERE A PLACE'S NAME STANDS (PRESETS-B; part F: "the name keeps clear of the coast where it can: right, then left, then under, then over"). Pure. It reads the kept land, so it is loaded only with the signs
// themselves (components/board/PlaceSign.tsx). In a Board's units: the sheet is 0..1 across and 0..0.625 down.
import { read, H, SEA, W } from '../../studio/land/land';
import { SHEET_FOOT } from '../../store/placeSigns';

export type LabelSide = 'right' | 'left' | 'under' | 'over';

let last: { held: string; z: Uint8Array | null } = { held: '', z: null };
const heights = (held: string): Uint8Array | null => (held === last.held ? last.z : (last = { held, z: read(held)?.z ?? null }).z);

/** the side of (x, y) where a name `w` by `h` does not lie across the coast: every sampled point of it on the same side, land or water, as the place itself. `reach`: how far from the middle the name begins */
export function labelSide(held: string, x: number, y: number, w: number, h: number, reach: number): LabelSide {
  const z = heights(held);
  if (!z) return 'right';
  const clamp = (v: number, hi: number) => Math.max(0, Math.min(hi, v));
  const water = (px: number, py: number): boolean => z[clamp(Math.floor((py / SHEET_FOOT) * H), H - 1) * W + clamp(Math.floor(px * W), W - 1)] < SEA;
  const here = water(x, y);
  const clear = (left: number, top: number): boolean => [0, 0.25, 0.5, 0.75, 1].every((i) => [0, 0.5, 1].every((j) => water(left + w * i, top + h * j) === here));
  const places: Array<[LabelSide, number, number]> = [['right', x + reach, y - h / 2], ['left', x - reach - w, y - h / 2], ['under', x - w / 2, y + reach], ['over', x - w / 2, y - reach - h]];
  return places.find(([, left, top]) => clear(left, top))?.[0] ?? 'right';
}
