// SAVE AS 3D FILE (MAPS; Fable's next-wave-3-brief-dec24.md §2): her land as one surface with its heights, the map's look on it as one picture, the sea flat, each place an empty point with her name.
// Nothing here is loaded until she presses it. Nothing is written and nothing is sent: the file is made on this computer and lands in her downloads.
import { liveBoxes } from '../../../store/boxTombstones';
import { triggerDownload } from '../../../store/download';
import { placeSign } from '../../../store/placeSigns';
import { sceneKind } from '../../../store/sceneKind';
import type { Box } from '../../../types';
import { read } from '../../land/land';
import { scaleOf } from '../ruler';
import { landGlb, WIDE as SHEET_WIDE, type Place } from './glbLand';
import { landGrid } from './landGrid';
import { pictureName } from './pictureFile';
import { landPicture, type Wanted } from './savePicture';

const WIDE = 2048, HIGH = 1280;

const jpeg = (c: HTMLCanvasElement): Promise<Uint8Array> => new Promise((done, no) => c.toBlob((b) => (b ? b.arrayBuffer().then((a) => done(new Uint8Array(a)), no) : no(new Error('no picture'))), 'image/jpeg', 0.9));

/** the Map as a .glb in her downloads; false where it could not be made */
export async function save3d(w: Wanted): Promise<boolean> {
  const land = read(w.held);
  if (!land || sceneKind(w.held)) return false;
  await new Promise((r) => setTimeout(r, 40));   // the button says it is busy before the ground is worked out
  const { nx, ny, height, sea, out } = landGrid(land);
  const picture = await landPicture({ ...w, view: undefined }, WIDE, HIGH);
  if (!picture) return false;
  const boxes = liveBoxes(w.boxes as Box[]);
  const places: Place[] = boxes.flatMap((b) => {
    const sign = b.sourceEntryId ? null : placeSign(boxes, b);
    return sign && sign.kind !== 'words' && sign.name ? [{ name: sign.name, x: b.x * SHEET_WIDE, y: b.y * SHEET_WIDE }] : [];
  });
  const scale = scaleOf(boxes, w.strokes);
  const bytes = landGlb({ name: w.name, nx, ny, height, sea, out, picture: await jpeg(picture), places, ruler: scale ? { words: scale.unit, length: scale.length } : null });
  return triggerDownload(pictureName(w.name, new Date()).replace(/\.png$/, '.glb'), bytes, 'model/gltf-binary');
}
