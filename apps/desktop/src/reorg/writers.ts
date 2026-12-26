import { laterCode } from '../store/laterCode';

/** The writers of her Word and PDF files (reorg/fileWriters.ts), in their own file: read with the first export, or by themselves once the app is quiet (store/laterCode.ts). */
export const writers = laterCode(4, () => import('./fileWriters'));
/** And last of all that waits, the letters her PDF is set in: with them here a PDF comes out with no connection too, on her first day. */
export const plainFace = laterCode(20, async () => (await writers()).tinosPdfFonts());
