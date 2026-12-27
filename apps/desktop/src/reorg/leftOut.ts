// NO FILE WITHOUT HER WORDS (EXPORT, L130; Fable, Dec 27, 4:49 am): before a file leaves, by any way out, what it says is held against What Goes Out. Read with the Export window alone.
import type { PdfRun } from '../store/pdfWriter';

/** What one way out is about to write, as its writer made it: a Word file's or an e-book's bytes, a web page, plain words, or laid sheets. */
export type Leaving = { word: Uint8Array } | { book: Uint8Array } | { page: string } | { words: string } | { sheets: readonly { runs: readonly PdfRun[] }[] };
/** May it leave? (No: nothing is written, and whoever asked says why.) */
export type Leaves = (file: Leaving) => boolean;
