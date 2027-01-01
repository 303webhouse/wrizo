// A PLACE ON THE LAND IS A SIGN AND A NAME (PRESETS-B; terrain-build-brief-dec23.md, part F: "This is what makes it a map"). Pure and light: which Cards stand as signs, what each sign is, and its shapes in Machina
// (the Wrizors' signs.py, seen from straight above; the other looks bring their own). Nothing is moved and nothing new is saved: the sign's middle is the Card's own x, y. The land itself is read only by the drawing
// (the bytes of its heights, for the coast), so nothing of its arithmetic is loaded here. Which names stand and on which side is MOBILE-B's plan (studio/map/zoomPlan.ts).
import { kindsOn } from './cardKinds';
import { landReach, landRecord } from './boardLand';
import { liveBoxes } from './boxTombstones';
import { plainLines } from './entryText';
import { tagsIn } from './cardTags';
import { zoomPlan, STEPS, type ZoomName } from '../studio/map/zoomPlan';
import type { Box } from '../types';

/** the sheet is 1.6 wide for 1 high: in a Board's units (of its width) it ends here */
const SHEET_FOOT = 0.625;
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
  if (card.kind !== 'text') return null;
  const land = landRecord(liveBoxes(boxes as Box[]).find((b) => b.kind === 'board-meta')?.land), on = landReach(land);
  if (!land?.held || card.x < on.x0 || card.x > on.x1 || card.y < on.y0 || card.y > on.y1) return null;   // (all of her land: the plots she added at its sides too)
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

// ---- where the names stand ----
// the kept land's heights, read as bytes only (studio/land/land.ts's own grid: 96 by 60, water under 100; place-signs-unit holds them to it)
const GRID_W = 96, GRID_H = 60, GRID_SEA = 100;
let lastLand: { held: string; z: Uint8Array | null } = { held: '', z: null };
function heights(held: string): Uint8Array | null {
  if (held === lastLand.held) return lastLand.z;
  let z: Uint8Array | null = null;
  try {
    const bytes = atob((JSON.parse(held) as { z: string }).z);
    if (bytes.length === GRID_W * GRID_H) z = Uint8Array.from(bytes, (c) => c.charCodeAt(0));
  } catch { z = null; }
  lastLand = { held, z };
  return z;
}
const SCALES: Record<number, number> = { 100: 1, 80: 0.8, 64: 0.64, 51: 0.512, 41: 0.4096 };

/** One place as it is drawn: a dot where the zoom leaves no room for its sign, and its name's own place from the Card's x, y in the canvas's pixels (none where it would touch another) */
export interface PlaceOnLand { sign: PlaceSignOf; dot: boolean; name?: { dx: number; dy: number; anchor: ZoomName['anchor'] } }

/** every place on the Board's land at once: two names never touch, and a name keeps off the coast where it can. `px`: the sheet's width in the canvas's pixels */
export function planPlaces(boxes: readonly Box[], px: number, zoom: number, hand?: string): Map<string, PlaceOnLand> {
  const out = new Map<string, PlaceOnLand>(), held = heldLand(boxes), z = held ? heights(held) : null, k = zoom || 1;
  if (!held || px <= 0) return out;
  const places: Array<{ box: Box; sign: PlaceSignOf; made: number }> = [];
  boxes.forEach((box, made) => {
    const sign = box.sourceEntryId ? null : placeSign(boxes, box);
    if (!sign) return;
    out.set(box.id, { sign, dot: false });
    if (sign.kind !== 'words') places.push({ box, sign, made });
  });
  if (!places.length) return out;
  // a look with its own hand has its own letters and its own signs' widths, so two names never touch in it either (VISUAL-B: Arbor, Flux)
  const look = hand === 'arbor' || hand === 'flux' ? hand : 'machina';
  const own = hand === 'ink' || hand === 'chart' || hand === 'hex' ? hand : look;   // and MAPS's three: Ink and Wash, the Sea Chart, Hex
  const pct = k * 100, step = STEPS.find((s) => s <= pct + 0.001) ?? 41, font = { machina: 16, arbor: 22, flux: 19, ink: 23, chart: 21, hex: 20 }[own] * signScale();
  const w = (px * k) / (SCALES[step] ?? 1), at = (id: string) => places.find((p) => p.box.id === id)!.box;
  const water = (ux: number, uy: number): boolean => !!z && z[Math.max(0, Math.min(GRID_H - 1, Math.floor((uy / 1000) * GRID_H))) * GRID_W + Math.max(0, Math.min(GRID_W - 1, Math.floor((ux / 1600) * GRID_W)))] < GRID_SEA;
  const plan = zoomPlan(places.map(({ box, sign, made }) => ({ id: box.id, x: box.x * 1600, y: box.y * 1600, width: sign.name.length * font * 0.6, size: sign.kind === 'plain' ? null : sign.kind, made })), step, {
    frame: { w, h: w / 1.6 }, font, look: own, ...(own === 'machina' ? {} : { scale: signScale() }),
    across: (b, p) => { const here = water(p.x, p.y); return [0, 0.25, 0.5, 0.75, 1].some((i) => [0, 0.5, 1].some((j) => water(b[0] + (b[2] - b[0]) * i, b[1] + (b[3] - b[1]) * j) !== here)); },
  });
  for (const id of plan.dots) { const e = out.get(id); if (e) e.dot = true; }
  for (const [id, n] of Object.entries(plan.names)) {
    const e = out.get(id), box = at(id);
    if (e && e.sign.name) e.name = { dx: n.x / k - box.x * px, dy: n.y / k - box.y * px, anchor: n.anchor };
  }
  return out;
}
