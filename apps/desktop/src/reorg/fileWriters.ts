// THE WRITERS OF HER WORD AND PDF FILES, in one file of their own (reorg/writers.ts reads it): nobody needs them before she opens the Export window, or an Index that counts its pages.
import { markPages } from '../store/prosePdf';
import { countPagesWith } from './indexActs';

export { proseDocx, DOCX_MIME } from '../store/proseDocx';
export { trackedDoc } from '../store/trackedDoc';
export { countWith, pdfFaceNames, prosePdf } from '../store/prosePdf';
export { faceFiles, pdfFace, travels } from '../store/pdfFaces';
export { prosePdfFonts, tinosPdfFonts } from '../store/prosePdfFonts';

countPagesWith(markPages);   // from here on her Index knows its pages (reorg/indexActs.ts pagesOfMentions)
