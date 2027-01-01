// SAVE AS 3D FILE (MAPS; Fable's next-wave-3-brief-dec24.md §2): her land as one surface with its heights, the map's look on it as one picture, the sea flat, each place an empty point with her name.
// Nothing here is loaded until she presses it. Nothing is written and nothing is sent: the file is made on this computer and lands in her downloads.
import { liveBoxes } from '../../../store/boxTombstones';
import { triggerDownload } from '../../../store/download';
import { placeSign } from '../../../store/placeSigns';
import { sceneKind } from '../../../store/sceneKind';
import type { Box, Stroke } from '../../../types';
import { read, SEA } from '../../land/land';
import { sampleAt } from '../field';
import { groundOf, unitsOf, windowOf, type Field } from '../ground';
import { scaleOf } from '../ruler';
import { landGlb, HIGH as SHEET_HIGH, WIDE as SHEET_WIDE, type LandFile, type Place } from './glbLand';
import { pictureName } from './pictureFile';
import { landPicture, type Wanted } from './savePicture';

const NX = 321, NY = 201;   // a point every 5 map units: 64,521 of them, which 16 bits can count
const WIDE = 2048, HIGH = 1280;

const jpeg = (c: HTMLCanvasElement): Promise<Uint8Array> => new Promise((done, no) => c.toBlob((b) => (b ? b.arrayBuffer().then((a) => done(new Uint8Array(a)), no) : no(new Error('no picture'))), 'image/jpeg', 0.9));

/** A MAP WITH LAND ADDED AT ITS SIDES (Fable, Jan 1, 2027): all its plots in the one file, each as large as the first is by itself, from the finer land the new map draws; null: a map of one plot, or none that this can read */
async function wholeOf(w: Wanted): Promise<LandFile | null> {
  if (!w.atlas) return null;
  const { readAtlas, sheetOn } = await import('../../atlas/board');
  const boxes = liveBoxes(w.boxes as Box[]), sheet = sheetOn(boxes); if (sheet.cols * sheet.rows < 2) return null;
  const map = readAtlas({ boxes, strokes: w.strokes as Stroke[] }), picture = await w.atlas(true);
  if (!map?.land || !picture) return null;
  const s = map.sheet, d = map.land, wide = s.cols * SHEET_WIDE, high = s.rows * SHEET_HIGH, nx = Math.floor(Math.sqrt(64521 * (wide / high))), ny = Math.floor(64521 / nx), n = nx * ny;
  const height = new Float32Array(n), sea = new Uint8Array(n), out = new Float32Array(n);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {   // the file's rows run south, the land's north
    const x = Math.min(s.gw - 1.001, Math.max(0, (i / (nx - 1)) * s.gw - 0.5)), y = Math.min(s.gh - 1.001, Math.max(0, (1 - j / (ny - 1)) * s.gh - 0.5)), a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, at = (p: number, q: number) => d[(q * s.gw + p) * 4];
    const h = (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v, p = j * nx + i;
    if (h > 0) height[p] = unitsOf(SEA + h * 163); else { sea[p] = 1; out[p] = Math.min(60, -h * 300); }
  }
  const skin = document.createElement('canvas'), most = Math.min(4096, WIDE * Math.max(s.cols, s.rows / 1.6)); skin.width = Math.round(wide >= high ? most : (most * wide) / high); skin.height = Math.round((skin.width * high) / wide);
  skin.getContext('2d')!.drawImage(picture, 0, 0, skin.width, skin.height);
  const places: Place[] = map.things.flatMap((t) => (t.is === 'place' && t.name && t.x >= s.x0 && t.x <= s.x0 + s.w && t.y >= s.y0 && t.y <= s.y0 + s.h ? [{ name: t.name, x: (t.x - s.x0) * 1000, y: (s.y0 + s.h - t.y) * 1000 }] : []));
  const scale = scaleOf(liveBoxes(w.boxes as Box[]), w.strokes);
  return { name: w.name, wide, high, nx, ny, height, sea, out, picture: await jpeg(skin), places, ruler: scale ? { words: scale.unit, length: scale.length } : null };
}

/** the Map as a .glb in her downloads; false where it could not be made */
export async function save3d(w: Wanted): Promise<boolean> {
  const all = await wholeOf(w);
  if (all) return triggerDownload(pictureName(w.name, new Date()).replace(/\.png$/, '.glb'), landGlb(all), 'model/gltf-binary');
  const land = read(w.held);
  if (!land || sceneKind(w.held)) return false;
  await new Promise((r) => setTimeout(r, 40));   // the button says it is busy before the ground is worked out
  const win = windowOf(400, 250), g = groundOf(land, win), n = NX * NY;
  const at = (f: Field, x: number, y: number): number => sampleAt(f, win.w, win.h, (x - win.x0) * win.k - 0.5, (y - win.y0) * win.k - 0.5);
  const height = new Float32Array(n), sea = new Uint8Array(n), out = new Float32Array(n);
  for (let j = 0; j < NY; j += 1) for (let i = 0; i < NX; i += 1) {
    const p = j * NX + i, x = (i * SHEET_WIDE) / (NX - 1), y = (j * SHEET_HIGH) / (NY - 1), far = at(g.sea, x, y);
    if (far > 0) { sea[p] = 1; out[p] = far / win.k; } else height[p] = Math.max(0, at(g.height, x, y));
  }
  const picture = await landPicture({ ...w, view: undefined }, WIDE, HIGH);
  if (!picture) return false;
  const boxes = liveBoxes(w.boxes as Box[]);
  const places: Place[] = boxes.flatMap((b) => {
    const sign = b.sourceEntryId ? null : placeSign(boxes, b);
    return sign && sign.kind !== 'words' && sign.name ? [{ name: sign.name, x: b.x * SHEET_WIDE, y: b.y * SHEET_WIDE }] : [];
  });
  const scale = scaleOf(boxes, w.strokes);
  const bytes = landGlb({ name: w.name, nx: NX, ny: NY, height, sea, out, picture: await jpeg(picture), places, ruler: scale ? { words: scale.unit, length: scale.length } : null });
  return triggerDownload(pictureName(w.name, new Date()).replace(/\.png$/, '.glb'), bytes, 'model/gltf-binary');
}
