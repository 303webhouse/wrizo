// A PLACE ON THE LAND IS A SIGN AND A NAME (PRESETS-B; terrain-build-brief-dec23.md, part F: "This is what makes it a map"). Pure and light: which Cards stand as signs, what each sign is, and its shapes in Machina
// (the Wrizors' signs.py, seen from straight above; the other looks bring their own). Nothing is moved and nothing new is saved: the sign's middle is the Card's own x, y. The land itself is read only by the drawing
// (components/board/placeLabel.ts), so nothing of its arithmetic is loaded here.
import { kindsOn } from './cardKinds';
import { landRecord } from './boardLand';
import { liveBoxes } from './boxTombstones';
import { plainLines } from './entryText';
import { tagsIn } from './cardTags';
import type { Box } from '../types';

/** the sheet is 1.6 wide for 1 high: in a Board's units (of its width) it ends here */
export const SHEET_FOOT = 0.625;
export type SignKind = 'hamlet' | 'village' | 'town' | 'city' | 'tower' | 'bridge' | 'ruin' | 'plain';
export interface PlaceSignOf { kind: SignKind | 'words'; name: string; size?: string }

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();
const KINDS: Record<string, SignKind> = { hamlet: 'hamlet', 'few buildings': 'hamlet', village: 'village', town: 'town', city: 'city', 'great city': 'city', tower: 'tower', bridge: 'bridge', ruin: 'ruin' };
/** what her Size line says; a plain square for a word it does not know, or none */
export const signKind = (word: string | undefined | null): SignKind => KINDS[plain(word ?? '')] ?? 'plain';

/** the land a Map Board keeps under its Cards, or '' */
export const heldLand = (boxes: readonly Box[]): string => landRecord(liveBoxes(boxes as Box[]).find((b) => b.kind === 'board-meta')?.land)?.held ?? '';

const nameOf = (text: string): string => (plainLines(text).find((l) => l.trim()) ?? '').replace(/(\s*#[^\s#]+)+\s*$/, '').trim();

/** How `card` stands on its Board's land: a Place Card as a sign and its name, her #scale Card as words; null for every Card that stays a Card */
export function placeSign(boxes: readonly Box[], card: Box): PlaceSignOf | null {
  if (card.kind !== 'text' || !heldLand(boxes) || card.x < 0 || card.x > 1 || card.y < 0 || card.y > SHEET_FOOT) return null;
  const text = card.text ?? '';
  if (tagsIn(text).some((t) => t.key === 'scale')) return { kind: 'words', name: plainLines(text).join(' ').replace(/#scale\b/i, '').replace(/\s+/g, ' ').trim() };
  const kind = kindsOn(boxes as Box[]).find((k) => k.id === card.cardKind);
  if (card.cardKind !== 'studio-place' && plain(kind?.name ?? '') !== 'place') return null;
  const field = kind?.fields.find((f) => f.id === 'size') ?? kind?.fields.find((f) => !f.hidden && plain(f.name) === 'size');
  const size = field ? card.fields?.[field.id] : undefined;
  const word = typeof size === 'string' ? size.trim() : '';
  return { kind: signKind(word), name: nameOf(text), ...(word ? { size: word } : {}) };
}

/** how large a sign and its words are drawn on this screen: 1 on a 2560, 0.75 on a 1366, even between */
export const signScale = (): number => 0.75 + 0.25 * Math.max(0, Math.min(1, ((typeof window === 'undefined' ? 2560 : window.innerWidth) - 1366) / 1194));
/** the sign as the Card's own box: centred on its x, y, whatever the zoom. `px`: the sheet's width in the canvas's pixels */
export function signBox(sign: PlaceSignOf, card: Box, px: number, zoom: number): { left: number; top: number; width: number; height: number } {
  const half = (sign.kind === 'words' ? 6 : signHalf(sign.kind)) * signScale() / (zoom || 1);
  return { left: card.x * px - half, top: card.y * px - half, width: half * 2, height: half * 2 };
}

/** a sign's shapes, about its own middle, in pixels on a 2560 screen */
export interface SignShape { what: 'square' | 'frame' | 'path'; x?: number; y?: number; w?: number; h?: number; d?: string; line?: number; dash?: string }
const square = (x: number, y: number, w = 7): SignShape => ({ what: 'square', x: x - w / 2, y: y - w / 2, w, h: w });
const frame = (half: number, line: number, dash?: string): SignShape => ({ what: 'frame', x: -half, y: -half, w: half * 2, h: half * 2, line, ...(dash ? { dash } : {}) });
const grid = (cols: number, rows: number): SignShape[] => Array.from({ length: cols * rows }, (_, i) => square(((i % cols) - (cols - 1) / 2) * 10, (Math.floor(i / cols) - (rows - 1) / 2) * 10));
export function signShapes(kind: SignKind): SignShape[] {
  if (kind === 'hamlet') return grid(2, 1);
  if (kind === 'village') return grid(2, 2);
  if (kind === 'town') return grid(3, 2);
  if (kind === 'city') return [...grid(3, 3), frame(18.5, 1.8)];
  if (kind === 'tower') return [square(0, 0, 8), frame(9, 1.8)];
  if (kind === 'bridge') return [{ what: 'path', d: 'M-15 -4H15M-15 4H15', line: 2.2 }];
  if (kind === 'ruin') return [frame(8, 2, '4 4')];
  return [square(0, 0, 8)];
}
/** half the sign's own width on a 2560 screen: what its press covers and its name stands clear of */
export const signHalf = (kind: SignKind): number => (kind === 'city' ? 19.5 : kind === 'town' || kind === 'bridge' ? 15.5 : kind === 'tower' || kind === 'ruin' ? 10 : kind === 'village' || kind === 'hamlet' ? 9 : 6);
