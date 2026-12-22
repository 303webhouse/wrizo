// INK I3: A SWATCH FROM A PICTURE (Nick, Dec 21, "a nice feature"; Fable's order, 3:48 pm: both doors, "the picture stays on her device; only the colour is kept"). The picture is read in the browser: drawn small on a canvas, its pixels
// handed to these two pure functions, and only a colour (a #RRGGBB, the same kind of swatch as any other) comes out. Nothing here touches a canvas, a file or the network; the picture itself is never stored or sent (components/ink/PictureSwatch.tsx).
//   colourAt         the colour where she clicked: the average of the little square around the click, clear pixels ignored
//   dominantColours  up to five colours the picture is mostly made of, the most first; two shades of one colour are one suggestion
// The pixels are RGBA, four numbers a pixel, row after row (what `getImageData` gives).

/** A pixel less solid than this is not a colour of the picture. */
export const ALPHA_MIN = 128;
/** Two colours nearer than this (straight-line distance in RGB, out of about 441) are one suggestion, not two. */
const APART = 60;

/** #RRGGBB, upper case; each value rounded and held to 0..255. */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** The colour at a click: the average of the (2 x radius + 1) square around pixel (x, y), kept inside the picture, clear pixels left out. Null when the click is outside, or there is nothing solid in the square. */
export function colourAt(data: ArrayLike<number>, width: number, height: number, x: number, y: number, radius = 1): string | null {
  if (x < 0 || y < 0 || x >= width || y >= height) return null;
  let r = 0, g = 0, b = 0, n = 0;
  for (let yy = y - radius; yy <= y + radius; yy++) {
    if (yy < 0 || yy >= height) continue;
    for (let xx = x - radius; xx <= x + radius; xx++) {
      if (xx < 0 || xx >= width) continue;
      const i = (yy * width + xx) * 4;
      if (data[i + 3] < ALPHA_MIN) continue; // the click
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n += 1;
    }
  }
  return n === 0 ? null : rgbToHex(r / n, g / n, b / n);
}

const distance = (a: [number, number, number], b: [number, number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Up to `count` colours the picture is mostly made of, the most of the picture first. The pixels fall into 4096 bins (four bits a channel); each bin's colour is the average of its own pixels; a bin whose colour is near one already chosen is
 *  left out (the same colour in another shade). Fewer colours than asked gives fewer; no solid pixel gives none. The same pixels always give the same list (a tie goes to the lower bin). */
export function dominantColours(data: ArrayLike<number>, count = 5): string[] {
  const bins = new Map<number, { bin: number; count: number; r: number; g: number; b: number }>();
  for (let i = 0; i + 3 < data.length; i += 4) {
    if (data[i + 3] < ALPHA_MIN) continue; // the picture
    const bin = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const at = bins.get(bin);
    if (at) { at.count += 1; at.r += data[i]; at.g += data[i + 1]; at.b += data[i + 2]; } else bins.set(bin, { bin, count: 1, r: data[i], g: data[i + 1], b: data[i + 2] });
  }
  const picked: Array<[number, number, number]> = [];
  for (const bin of [...bins.values()].sort((a, b) => b.count - a.count || a.bin - b.bin)) {
    const c: [number, number, number] = [bin.r / bin.count, bin.g / bin.count, bin.b / bin.count];
    if (picked.some((p) => distance(p, c) < APART)) continue;
    picked.push(c);
    if (picked.length >= count) break;
  }
  return picked.map((c) => rgbToHex(c[0], c[1], c[2]));
}
