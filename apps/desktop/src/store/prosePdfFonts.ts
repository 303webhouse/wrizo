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

export const prosePdfFonts = faces([r, rx, b, bx, i, ix, bi, bix]);

/** For Print (reorg/printPages.tsx): the PDF's own Courier Prime under a name of its own, so a page prints in the very faces the file holds (the screen's faces have no italic). Once a session. */
let printed: Promise<unknown> | null = null;
export function printCourier(): Promise<unknown> {
  printed ??= Promise.all([[rx, r], [bx, b], [ix, i], [bix, bi]].flatMap((urls, face) => urls.map((url) => {   // a later face is asked first: plain Latin, then Latin Extended
    const f = new FontFace('wz-print-courier', `url("${url}")`, { weight: face % 2 ? '700' : '400', style: face > 1 ? 'italic' : 'normal' });
    document.fonts.add(f);
    return f.load();
  }))).catch(() => { printed = null; });
  return printed;
}
export const tinosPdfFonts = faces([tr, trx, tb, tbx, ti, tix, tbi, tbix], 'Tinos');
