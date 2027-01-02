// A PICTURE OR A DRAWING SHE PUT RIGHT ON A PERSON (Nick, Jan 1, 2027, 5:40 pm: "Users need to be able to upload images for their character profiles in addition to our character creation system. They should also be able to just draw a character using the Ink tools if they choose").
// PURE. The picture's slot of a Person, a House, a Place or a Faction (store/peoplePickers.ts isPictureField) holds one thing: a link to a picture Note on a Board; a person kept from the Silhouettes or from Faces (store/keptPerson.ts); and from today one of these two, her own:
//   { e: '', file: 'file:<id>' }           a picture from her computer: one of her stored files, which the server keeps while a row of hers names it (apps/server/src/files.ts)
//   { e: '', drawn: { v: 1, strokes } }    a drawing of hers, as strokes on a page 600 by 900 (store/inkSheet.ts; `sheet: 'frame'` on one drawn wide, 800 by 450: a Place's), so that it can be opened again and gone on with. Where it shows it is painted from them (store/drawnPicture.ts); nothing else of it is kept
// `e` is an empty string, as a kept person's is: an older copy of the app finds a link to nowhere, shows the initial and keeps the value. What passes a kept person by (no word, no link, no count, never the AI) passes these by too: keptPerson.ts isKept says yes to them.
import { SHEET_PX } from './inkSheet';
import type { Box, CardValue, Stroke } from '../types';

export const DRAWN_VERSION = 1;
/** the page she draws on: tall for somebody, or a House's sign; wide for a Place */
export type DrawnSheet = 'page' | 'frame';
const FILE = /^file:[\w-]{8,64}$/;
const obj = (v: unknown): Record<string, unknown> | null => (!!v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);

/** her stored file's name in this slot, or undefined */
export function ownFile(v: unknown): string | undefined { const f = obj(v)?.file; return typeof f === 'string' && FILE.test(f) ? f : undefined; }
/** her drawing's strokes in this slot, or undefined (none, or of a version this copy does not know: it then shows the initial, and the value is left alone) */
export function ownDrawing(v: unknown): Stroke[] | undefined { const d = obj(obj(v)?.drawn); return d && d.v === DRAWN_VERSION && Array.isArray(d.strokes) ? (d.strokes as Stroke[]) : undefined; }
/** the page this drawing was drawn on */
export const sheetOfDrawing = (v: unknown): DrawnSheet => (obj(obj(v)?.drawn)?.sheet === 'frame' ? 'frame' : 'page');
export const isOwnPicture = (v: unknown): boolean => !!ownFile(v) || !!obj(obj(v)?.drawn);

export const fileValue = (ref: string): CardValue => ({ e: '', file: ref });
export const drawnValue = (strokes: Stroke[], sheet: DrawnSheet = 'page'): CardValue => ({ e: '', drawn: { v: DRAWN_VERSION, strokes, ...(sheet === 'frame' ? { sheet } : {}) } });

// A DRAWING'S NAME for whatever shows pictures by name (store/files.ts fileUrl): held in memory for the sitting, made from what is in it, so the same drawing read twice has one name
const byStrokes = new WeakMap<Stroke[], string>(), known = new Map<string, { strokes: Stroke[]; w: number }>();
/** its strokes, and how wide its page is in the units they were drawn in */
export const drawingNamed = (ref: string): { strokes: Stroke[]; w: number } | undefined => known.get(ref.split(':').slice(0, 2).join(':'));
export const isDrawn = (ref: string | null | undefined): boolean => !!ref && ref.startsWith('drawn:');
/** drawn in the app's own inks alone: then it can be shown in light ink where the floor is dark. A color she chose herself is never changed */
export const plainInk = (ref: string): boolean => !drawingNamed(ref)?.strokes.some((s) => !s.eraser && typeof s.hex === 'string');
function drawnRef(strokes: Stroke[], sheet: DrawnSheet): string {
  const had = byStrokes.get(strokes); if (had) return had;
  const s = JSON.stringify(strokes); let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; }
  const ref = `drawn:${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}${s.length.toString(36)}${sheet === 'frame' ? 'w' : ''}`; byStrokes.set(strokes, ref); known.set(ref, { strokes, w: SHEET_PX[sheet].w }); return ref;
}

/** the name fileUrl shows a figure's picture from: a stored file by its id, or a drawing by the name it has already (a person's portrait in a file of hers) */
export const nameOfFigure = (id: string): string => (isDrawn(id) ? id : `file:${id}`);

/** The picture a slot holds, by the name fileUrl shows it from: her own file, her drawing, or the file of the picture Note it links to (`noteAt` finds a Note on a Board). Undefined: none, or a kept person. */
export function pictureOfSlot(v: unknown, noteAt: (board: string, box: string) => Box | undefined): string | undefined {
  const own = ownFile(v); if (own) return own;
  const strokes = ownDrawing(v); if (strokes) return strokes.some((s) => !s.eraser) ? drawnRef(strokes, sheetOfDrawing(v)) : undefined;
  const link = obj(v) as { e?: string; b?: string } | null; return link?.e && link.b ? noteAt(link.e, link.b)?.file : undefined;
}
