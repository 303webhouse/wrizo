// HER FACE IN THE PDF (Fable, Dec 25, 10:16 pm: "the roster's twelve"). Times New Roman is Tinos and Arial is Arimo (the same widths), Courier Prime is the PDF's own; the rest are the app's open faces in their
// own files. A face from her own computer cannot go into a PDF: Tinos stands in, and the window says so (pdfCanSet). Each face is read the first time a PDF asks for it and kept for the session.
import { readWoff, type PdfFont } from './pdfWriter';
import { COURIER_FILES, TINOS_FILES } from './prosePdfFonts';
import { fontSlug } from './fontRoster';

/** The name each face is embedded under in the file. */
const EMBEDDED: Readonly<Record<string, string>> = {
  'Crimson Pro': 'CrimsonPro', 'Lora': 'Lora', 'EB Garamond': 'EBGaramond', 'Source Serif 4': 'SourceSerif4', 'Times New Roman': 'Tinos', 'Figtree': 'Figtree', 'Source Sans 3': 'SourceSans3',
  'Titillium Web': 'TitilliumWeb', 'Atkinson Hyperlegible': 'AtkinsonHyperlegible', 'Arial': 'Arimo', 'Courier Prime': 'CourierPrime', 'Chakra Petch': 'ChakraPetch',
};
/** A face a PDF can hold. Any other (one from her own computer) is set in Tinos there. */
export const pdfCanSet = (name: string): boolean => Object.prototype.hasOwnProperty.call(EMBEDDED, name);

export interface PdfFace {
  /** the face it is drawn from (her own, or Times New Roman's stand-in) */
  name: string;
  /** its eight fonts, in the PDF's order (bold, italic; Latin, Latin Extended) */
  fonts: PdfFont[];
  /** the name the window's picture and the print frame give it, and the rules that declare it there, from the same files */
  family: string;
  css: string;
}

/** A face's eight woff files. */
export const filesOf = async (name: string): Promise<readonly string[]> => (name === 'Times New Roman' ? TINOS_FILES : name === 'Courier Prime' ? COURIER_FILES : (await import('./pdfFaceFiles')).default[name]!);
// (Latin Extended first and plain Latin second: the later rule is asked first, as reorg/printPages.tsx has it)
const rules = (family: string, files: readonly string[]): string => files.map((_, i) => { const face = i >> 1; return `@font-face{font-family:'${family}';font-weight:${face % 2 ? 700 : 400};font-style:${face > 1 ? 'italic' : 'normal'};src:url("${files[i ^ 1]}") format("woff")}`; }).join('\n');

const bytesOf = async (url: string): Promise<Uint8Array> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`font ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
};
/** A face whose letters travel inside a Web Page or an e-book: the open faces. Times New Roman and Arial are on a reader's computer, and a face from her own computer cannot be sent. */
export const travels = (name: string): boolean => pdfCanSet(name) && name !== 'Times New Roman' && name !== 'Arial';
/** Its eight files and their rules, for a file that carries its letters: `src` names each file's place in that file. */
export async function faceFiles(name: string, src: (i: number, bytes: Uint8Array) => string): Promise<{ css: string; files: Uint8Array[] }> {
  const files = await Promise.all((await filesOf(name)).map(bytesOf));
  // (Latin Extended first and plain Latin second: the later rule is asked first)
  const css = files.map((_, i) => { const k = i ^ 1, face = k >> 1; return `@font-face{font-family:'${name}';font-weight:${face % 2 ? 700 : 400};font-style:${face > 1 ? 'italic' : 'normal'};src:url(${src(k, files[k]!)}) format("woff")}`; }).join('\n');
  return { css, files };
}

const held = new Map<string, Promise<PdfFace>>();
/** The face for `name`, or Tinos for a face a PDF cannot hold. */
export function pdfFace(name: string): Promise<PdfFace> {
  const at = pdfCanSet(name) ? name : 'Times New Roman';
  let face = held.get(at);
  if (!face) {
    face = (async (): Promise<PdfFace> => {
      const files = await filesOf(at), family = `wz-pdf-${fontSlug(at)}`;
      const fonts = await Promise.all(files.map(async (url) => readWoff(await bytesOf(url), EMBEDDED[at])));
      return { name: at, fonts, family, css: rules(family, files) };
    })();
    held.set(at, face);
    face.catch(() => held.delete(at));
  }
  return face;
}
