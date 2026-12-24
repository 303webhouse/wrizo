// The manuscript PDF's Times (As a Submission): Tinos, the app's own open face with Times New Roman's widths, its Latin and Latin Extended files, embedded in the PDF.
// Loaded the first time she asks for it and kept for the session.
import r from '@fontsource/tinos/files/tinos-latin-400-normal.woff?url';
import rx from '@fontsource/tinos/files/tinos-latin-ext-400-normal.woff?url';
import b from '@fontsource/tinos/files/tinos-latin-700-normal.woff?url';
import bx from '@fontsource/tinos/files/tinos-latin-ext-700-normal.woff?url';
import i from '@fontsource/tinos/files/tinos-latin-400-italic.woff?url';
import ix from '@fontsource/tinos/files/tinos-latin-ext-400-italic.woff?url';
import bi from '@fontsource/tinos/files/tinos-latin-700-italic.woff?url';
import bix from '@fontsource/tinos/files/tinos-latin-ext-700-italic.woff?url';
import { readWoff, type PdfFont } from './pdfWriter';

let fonts: Promise<PdfFont[]> | null = null;
export function tinosPdfFonts(): Promise<PdfFont[]> {
  fonts ??= Promise.all([r, rx, b, bx, i, ix, bi, bix].map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font ${res.status}`);
    return readWoff(new Uint8Array(await res.arrayBuffer()), 'Tinos');
  })).catch((e) => { fonts = null; throw e; });
  return fonts;
}
