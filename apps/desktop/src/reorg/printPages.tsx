// Print (Fable, Dec 24, wave four): "The same pages as the PDF go to the computer's own print window. Nothing is saved to do it."
// The way's own PDF pages are built as the download builds them and drawn into a frame of their own, which is all the printer is given. Her app is never laid
// out for paper: at paper width the desk changes its layout, and the page and this window with it. The frame goes when the print window is done with it.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useDeskLexicon } from '../store/deskLexicon';
import type { PdfPage } from '../store/prosePdf';
import { COURIER_FILES, TINOS_FILES } from '../store/prosePdfFonts';
import { PrintIcon } from './exportArt';
import { PdfSheet } from './exportShell';

// Each face under the name the sheets ask for, from the PDF's own files, so a page prints in the very letters the file holds. Latin Extended first and plain Latin second: the later one is asked first.
const faceRules = (family: string, files: readonly string[]): string => files.map((_, i) => {
  const face = i >> 1;
  return `@font-face{ font-family:'${family}'; font-weight:${face % 2 ? 700 : 400}; font-style:${face > 1 ? 'italic' : 'normal'}; src:url("${files[i ^ 1]}") format("woff") }`;
}).join('\n');
/** The sheet the printer is told of: its name, and the width and height each page is drawn at, a hair short so no page spills onto a blank one. */
function sheetOfPrint(box?: { w: number; h: number }): [string, string, string] {
  if (!box) return ['letter', '8.5in', '10.99in'];
  if (Math.round(box.w) === 595) return ['A4', '210mm', '296.9mm'];
  return [`${box.w / 72}in ${box.h / 72}in`, `${box.w / 72}in`, `${(box.h / 72 - 0.01).toFixed(2)}in`];   // a printed book's size
}
/** All the frame knows: the paper (US Letter, A4 or a printed book's size: L123), black on white, and the faces. */
export const printRules = (box?: { w: number; h: number }): string => { const [size, width, height] = sheetOfPrint(box); return `@page{ size:${size}; margin:0 }
html, body{ margin:0; padding:0; background:#fff }
svg{ display:block; width:${width}; height:${height}; break-after:page }
svg:last-child{ break-after:auto }
text{ font-family:'wz-print-courier', monospace; fill:#000; font-variant-ligatures:none }
line{ stroke:#000; stroke-width:.7 }
${faceRules('wz-print-courier', COURIER_FILES)}
${faceRules('Tinos', TINOS_FILES)}`; };

/** An empty frame off the screen, a sheet of paper wide. */
function blankFrame(box?: { w: number; h: number }): HTMLIFrameElement {
  const frame = document.createElement('iframe');
  frame.setAttribute('data-print-frame', '');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:-12000px;top:0;width:816px;height:1056px;border:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(`<!doctype html><html><head><style>${printRules(box)}</style></head><body></body></html>`);
  doc.close();
  return frame;
}

/** The pages' faces and pictures, had before the print window reads them (a frame off the screen asks for some only late). */
async function had(doc: Document, pages: readonly PdfPage[]): Promise<void> {
  const letters = new Map<string, string>();
  for (const p of pages) for (const r of p.runs) {
    const face = Math.floor(((r.fonts?.[0] ?? 0) % 8) / 2);
    const spec = `${face > 1 ? 'italic' : 'normal'} ${face % 2 ? 700 : 400} 12px ${r.family ?? p.family ?? "'wz-print-courier'"}`;
    letters.set(spec, (letters.get(spec) ?? '') + r.text);
  }
  await Promise.all([...letters].map(([spec, text]) => doc.fonts.load(spec, text).catch(() => [])));
  await Promise.all([...doc.querySelectorAll('image')].map((pic) => { const img = new Image(); img.src = pic.getAttribute('href') ?? ''; return img.decode().catch(() => undefined); }));
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
}

/** The same frame for a press with no window of ours open (Ctrl + P, reorg/printPage.ts): the pages are drawn into it and handed to the print window, and it goes when the print window is done with it. */
let lastPrint: (() => void) | null = null;
export async function printSheets(pages: readonly PdfPage[]): Promise<void> {
  lastPrint?.();   // a frame the computer never said it had done with
  const frame = blankFrame(pages[0]?.box);
  const root = createRoot(frame.contentDocument!.body);
  flushSync(() => root.render(<>{pages.map((p, i) => <PdfSheet key={i} page={p} print />)}</>));
  const win = frame.contentWindow!;
  const end = () => { if (lastPrint !== end) return; lastPrint = null; root.unmount(); frame.remove(); };
  lastPrint = end;
  win.addEventListener('afterprint', end, { once: true });
  await had(win.document, pages);
  if (lastPrint === end) win.print();
}

/**
 * The Export button, with the printer beside it on a PDF way (`pages` null on the others, where the button stands alone as it did).
 * `pages` builds the PDF's pages; null from it means none could be made, and it has said why.
 */
export function PrintWith({ pages, disabled, children }: { pages: (() => Promise<readonly PdfPage[] | null>) | null; disabled?: boolean; children: ReactNode }) {
  const { t } = useDeskLexicon();
  const [job, setJob] = useState<{ pages: readonly PdfPage[]; frame: HTMLIFrameElement } | null>(null);
  const busy = useRef(false);
  const shut = useRef(false);
  useEffect(() => { shut.current = false; return () => { shut.current = true; }; }, []);
  useEffect(() => {
    if (!job) return undefined;
    let live = true;
    const win = job.frame.contentWindow!;
    const done = () => setJob(null);
    win.addEventListener('afterprint', done);
    void had(win.document, job.pages).then(() => {
      if (!live) return;
      win.print();
      busy.current = false;   // the printer can be pressed again even where the computer never says its print window closed
    });
    return () => { live = false; busy.current = false; win.removeEventListener('afterprint', done); job.frame.remove(); };
  }, [job]);
  const go = () => {
    if (!pages || busy.current) return;
    busy.current = true;
    void pages().then((p) => { if (p?.length && !shut.current) setJob({ pages: p, frame: blankFrame(p[0]?.box) }); else busy.current = false; }, () => { busy.current = false; });
  };
  return (
    <div className={pages ? 'wz-export-gorow' : 'wz-export-goone'}>
      {children}
      {pages && <button type="button" className="wz-export-icon wz-export-print" data-export-print="" aria-label={t('exportPrint')} title={t('exportPrint')} disabled={disabled} onClick={go}><PrintIcon /></button>}
      {job && createPortal(job.pages.map((p, i) => <PdfSheet key={i} page={p} print />), job.frame.contentWindow!.document.body)}
    </div>
  );
}
