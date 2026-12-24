// Print (Fable, Dec 24, wave four): "The same pages as the PDF go to the computer's own print window. Nothing is saved to do it."
// The way's own PDF pages are built as the download builds them, drawn into a layer beside the app that only the printer sees, and printed. The app under
// it is hidden from the printer alone, never from her screen, and the layer goes when the print window is done with it.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import type { PdfPage } from '../store/prosePdf';
import { COURIER_FILES } from '../store/prosePdfFonts';
import { PrintIcon } from './exportArt';
import { PdfSheet } from './exportShell';

// The PDF's own Courier Prime under a name of its own, so a page prints in the very faces the file holds (the screen's faces have no italic). Once a session.
let named: Promise<unknown> | null = null;
function printCourier(): Promise<unknown> {
  named ??= Promise.all(COURIER_FILES.map((_, i) => {
    const face = i >> 1;   // each face's Latin Extended is added first and its plain Latin second: the later one is asked first
    const f = new FontFace('wz-print-courier', `url("${COURIER_FILES[i ^ 1]}")`, { weight: face % 2 ? '700' : '400', style: face > 1 ? 'italic' : 'normal' });
    document.fonts.add(f);
    return f.load();
  })).catch(() => { named = null; });
  return named;
}

/** The pages' faces and pictures, had before the print window reads them (a layer off the screen asks for none by itself). */
async function had(layer: HTMLElement, pages: readonly PdfPage[]): Promise<void> {
  await printCourier();
  const letters = new Map<string, string>();
  for (const p of pages) for (const r of p.runs) {
    const face = Math.floor((r.fonts?.[0] ?? 0) / 2);
    const spec = `${face > 1 ? 'italic' : 'normal'} ${face % 2 ? 700 : 400} 12px ${p.family ?? "'wz-print-courier'"}`;
    letters.set(spec, (letters.get(spec) ?? '') + r.text);
  }
  await Promise.all([...letters].map(([spec, text]) => document.fonts.load(spec, text).catch(() => [])));
  await Promise.all([...layer.querySelectorAll('image')].map((pic) => { const img = new Image(); img.src = pic.getAttribute('href') ?? ''; return img.decode().catch(() => undefined); }));
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
}

/**
 * The Export button, with the printer beside it on a PDF way (`pages` null on the others, where the button stands alone as it did).
 * `pages` builds the PDF's pages; null from it means none could be made, and it has said why.
 */
export function PrintWith({ pages, disabled, children }: { pages: (() => Promise<readonly PdfPage[] | null>) | null; disabled?: boolean; children: ReactNode }) {
  const { t } = useDeskLexicon();
  const [job, setJob] = useState<readonly PdfPage[] | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const shut = useRef(false);
  useEffect(() => { shut.current = false; return () => { shut.current = true; }; }, []);
  useEffect(() => {
    if (!job) return undefined;
    let live = true;
    const paper = document.createElement('style');
    paper.textContent = '@page{ size:letter; margin:0 }';   // said only while this is printing: any other print keeps the computer's own margins
    const done = () => setJob(null);
    window.addEventListener('afterprint', done);
    void had(layer.current!, job).then(() => {
      if (!live) return;
      document.head.appendChild(paper);
      document.body.classList.add('wz-printing');
      window.print();
      busy.current = false;   // the printer can be pressed again even where the computer never says its print window closed
    });
    return () => { live = false; busy.current = false; window.removeEventListener('afterprint', done); paper.remove(); document.body.classList.remove('wz-printing'); };
  }, [job]);
  const go = () => {
    if (!pages || busy.current) return;
    busy.current = true;
    void pages().then((p) => { if (p?.length && !shut.current) setJob(p); else busy.current = false; }, () => { busy.current = false; });
  };
  return (
    <div className={pages ? 'wz-export-gorow' : 'wz-export-goone'}>
      {children}
      {pages && <button type="button" className="wz-export-icon wz-export-print" data-export-print="" aria-label={t('exportPrint')} title={t('exportPrint')} disabled={disabled} onClick={go}><PrintIcon /></button>}
      {job && createPortal(<div ref={layer} className="wz-print-pages" data-print-pages="">{job.map((p, i) => <PdfSheet key={i} page={p} print />)}</div>, document.body)}
    </div>
  );
}
