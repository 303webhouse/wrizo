// The prose PDF's manuscript face (D7): Courier Prime in its four styles, the app's own files, embedded in the PDF. Loaded the first time she asks for a PDF and kept for the session.
import r from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url';
import rx from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff?url';
import b from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff?url';
import bx from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-normal.woff?url';
import i from '@fontsource/courier-prime/files/courier-prime-latin-400-italic.woff?url';
import ix from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-italic.woff?url';
import bi from '@fontsource/courier-prime/files/courier-prime-latin-700-italic.woff?url';
import bix from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-italic.woff?url';
import { readWoff, type PdfFont } from './pdfWriter';

let fonts: Promise<PdfFont[]> | null = null;
export function prosePdfFonts(): Promise<PdfFont[]> {
  fonts ??= Promise.all([r, rx, b, bx, i, ix, bi, bix].map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font ${res.status}`);
    return readWoff(new Uint8Array(await res.arrayBuffer()));
  })).catch((e) => { fonts = null; throw e; });
  return fonts;
}
