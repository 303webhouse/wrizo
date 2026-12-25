// The prose PDF's manuscript face (D7): Courier Prime in its four styles, the app's own files, embedded in the PDF. Loaded the first time she asks for a PDF and kept for the session.
// As a Submission may ask for Times instead: Tinos, the app's own open face with Times New Roman's widths, loaded the same way the first time she asks for it.
import r from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url';
import rx from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff?url';
import b from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff?url';
import bx from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-normal.woff?url';
import i from '@fontsource/courier-prime/files/courier-prime-latin-400-italic.woff?url';
import ix from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-italic.woff?url';
import bi from '@fontsource/courier-prime/files/courier-prime-latin-700-italic.woff?url';
import bix from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-italic.woff?url';
import tr from '@fontsource/tinos/files/tinos-latin-400-normal.woff?url';
import trx from '@fontsource/tinos/files/tinos-latin-ext-400-normal.woff?url';
import tb from '@fontsource/tinos/files/tinos-latin-700-normal.woff?url';
import tbx from '@fontsource/tinos/files/tinos-latin-ext-700-normal.woff?url';
import ti from '@fontsource/tinos/files/tinos-latin-400-italic.woff?url';
import tix from '@fontsource/tinos/files/tinos-latin-ext-400-italic.woff?url';
import tbi from '@fontsource/tinos/files/tinos-latin-700-italic.woff?url';
import tbix from '@fontsource/tinos/files/tinos-latin-ext-700-italic.woff?url';
import { readWoff, type PdfFont } from './pdfWriter';

/** A family's eight files (regular, bold, italic, both; each Latin then Latin Extended) from the app itself, read once. `face` names a family whose letters differ in width. */
function faces(urls: readonly string[], face?: string): () => Promise<PdfFont[]> {
  let fonts: Promise<PdfFont[]> | null = null;
  return () => {
    fonts ??= Promise.all(urls.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`font ${res.status}`);
      return readWoff(new Uint8Array(await res.arrayBuffer()), face);
    })).catch((e) => { fonts = null; throw e; });
    return fonts;
  };
}

/** Each family's eight files, as the PDF holds them (Print draws its pages in the same ones: reorg/printPages.tsx). */
export const COURIER_FILES: readonly string[] = [r, rx, b, bx, i, ix, bi, bix];
export const prosePdfFonts = faces(COURIER_FILES);
export const TINOS_FILES: readonly string[] = [tr, trx, tb, tbx, ti, tix, tbi, tbix];
export const tinosPdfFonts = faces(TINOS_FILES, 'Tinos');
