// THE SMALL MAP ON A PRESET'S CARD (PRESETS-B; Fable, Dec 4, 6:26 pm: "a small map of the Cards the Preset lays out... true by construction"). ONE PURE FUNCTION: what a Preset puts on a Board (Cards as boxes where they land, their
// threads, and for a Visual Preset its drawn lines), scaled evenly into one small box and centred. Nothing is read, nothing is written; the same input gives the same map. components/CardMap.tsx draws it.
export interface MapItem { key?: string; x: number; y: number; w: number; h: number; threadTo?: readonly string[] }
export interface MapPoint { x: number; y: number }

export const MAP_W = 64;
export const MAP_H = 44;
const PAD = 2;

export interface CardMapShape {
  boxes: [number, number, number, number][];     // x, y, w, h
  threads: [number, number, number, number][];   // x1, y1, x2, y2, centre to centre
  lines: [number, number][][];                   // a drawn line as its points
}

const WHOLE = [PAD, PAD, MAP_W - 2 * PAD, MAP_H - 2 * PAD] as const;

// `into` is the part of the card's box to fit them to (x, y, w, h); the whole of it unless a caller says otherwise
export function cardMap(items: readonly MapItem[], lines: readonly (readonly MapPoint[])[] = [], into: readonly [number, number, number, number] = WHOLE): CardMapShape {
  const xs = [...items.flatMap((i) => [i.x, i.x + i.w]), ...lines.flatMap((l) => l.map((p) => p.x))];
  const ys = [...items.flatMap((i) => [i.y, i.y + i.h]), ...lines.flatMap((l) => l.map((p) => p.y))];
  if (!xs.length) return { boxes: [], threads: [], lines: [] };
  const left = Math.min(...xs), top = Math.min(...ys), wide = Math.max(...xs) - left, tall = Math.max(...ys) - top;
  // one scale both ways: a tall layout stays tall and a wide one wide
  const [x0, y0, w0, h0] = into;
  const fit = Math.min(wide ? w0 / wide : Infinity, tall ? h0 / tall : Infinity);   // a level line fits by its width alone
  const s = Number.isFinite(fit) ? fit : 1;
  const round = (n: number) => Math.round(n * 100) / 100;
  const px = (x: number) => round(x0 + (w0 - wide * s) / 2 + (x - left) * s);
  const py = (y: number) => round(y0 + (h0 - tall * s) / 2 + (y - top) * s);
  const centre = (i: MapItem): [number, number] => [px(i.x + i.w / 2), py(i.y + i.h / 2)];
  const byKey = new Map(items.filter((i) => i.key).map((i) => [i.key as string, i]));
  return {
    boxes: items.map((i) => [px(i.x), py(i.y), round(i.w * s), round(i.h * s)]),
    threads: items.flatMap((i) => (i.threadTo ?? []).flatMap((k) => { const to = byKey.get(k); return to ? [[...centre(i), ...centre(to)] as [number, number, number, number]] : []; })),
    lines: lines.map((l) => l.map((p): [number, number] => [px(p.x), py(p.y)])),
  };
}
