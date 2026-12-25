// THIS BOARD, IN THE EXPORT WINDOW (EXPORT; Fable, next-wave-2-brief-dec24.md, section 2; VISUAL 4.2): on a Board that holds Sheets, a side beside Your World. Each Sheet with the words of its own Cards
// under it, in the Board's order, numbered from that order; PDF, Word or a Web Page; no option but the way out. Cards that belong to no Sheet stay out, and the line over the button says how many.
// The drawing and the files are reorg/boardSheetsFiles.ts. Nothing is saved: the file's name is this window's alone.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { getJournalEntry, flushNow } from '../store/persistence';
import { flushAll } from '../store/flushRegistry';
import { useDeskLexicon } from '../store/deskLexicon';
import { boardName } from '../store/entryText';
import { sheetsOfBoard, sheetPages, bareWords } from '../store/boardSheets';
import { liveBoxes } from '../store/boxTombstones';
import { triggerDownload } from '../store/download';
import { fileNameBase } from './exportMemory';
import { drawSheets, pdfPagesOf, sheetsDocx, sheetsHtml, sheetsPdf, sheetsPrint, SHEETS_DOCX_MIME, type Drawings } from './boardSheetsFiles';
import { ExportCard, ExportHead, PdfSheet, ScopeSwitch, hasWorldFor, tabRound, useHeldFocus, MAKES_ID } from './exportShell';
import { PrintWith } from './printPages';
import { DownIcon } from './exportArt';
import type { DeskTermId } from '../store/lexicon/terms';

const ExportWorldPack = lazy(() => import('./ExportWorldPack'));

type Way = 'docx' | 'pdf' | 'html';
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'pdf', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'docx', ext: '.docx', name: 'exportWord', for: 'exportWordFor', go: 'exportGoDocx' },
  { id: 'html', ext: '.html', name: 'exportWeb', for: 'exportWebFor', go: 'exportGoHtml' },
];
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const stop = (e: SyntheticEvent) => e.stopPropagation();

export function ExportBoardWindow({ entryId, onClose }: { entryId: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  // what stands on the Board now, a drawing still waiting to be saved with it (read once: the window covers the Board)
  const entry = useMemo(() => { flushAll(); flushNow(); return getJournalEntry(entryId); }, [entryId]);
  const { sheets, left } = useMemo(() => sheetsOfBoard(liveBoxes(entry?.boxes ?? [])), [entry]);
  const title = boardName(entry?.text, t('reorgUntitled'));
  const ref = useRef<HTMLDivElement>(null);
  const [way, setWay] = useState<Way>('pdf');
  const [name, setName] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<Drawings | null>(null);
  const [at, setAt] = useState(0);
  const [inWorld, setInWorld] = useState(false);
  const worldProject = useMemo(() => hasWorldFor(entryId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') }), [entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const worldKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  useHeldFocus(ref, entryId);

  // her Sheets are drawn once, when the window opens; a press that comes meanwhile waits for this very drawing
  const making = useRef<Promise<Drawings> | null>(null);
  const busy = useRef(false), shut = useRef(false);
  useEffect(() => {
    let live = true;
    shut.current = false;
    making.current = drawSheets(sheets);
    void making.current.then((d) => { if (live) setDrawn(d); });
    return () => { live = false; shut.current = true; };
  }, [sheets]);

  const pages = useMemo(() => (drawn ? pdfPagesOf(sheetPages(title, sheets), drawn) : null), [title, sheets, drawn]);
  const own = fileNameBase('', title, t('reorgUntitled'));
  const picked = WAYS.find((w) => w.id === way)!;
  const choose = (w: Way) => { setWay(w); setSaid(null); };
  const run = async (w: Way) => {
    if (!sheets.length || busy.current) return;
    busy.current = true;
    try {
      let d = drawn;
      if (!d) {
        setSaid(t('exportDrawingSheets'));
        d = await (making.current ?? drawSheets(sheets));
        if (shut.current) return;
      }
      const named = name.trim() ? fileNameBase(name.trim(), own, name.trim()) : own;
      let done = false;
      if (w === 'pdf') {
        const made = await sheetsPdf(title, sheets, d);
        if ('missing' in made) { setSaid(t('publishPdfMissing').replace('{letters}', () => made.missing.slice(0, 12).join(' '))); return; }
        done = triggerDownload(`${named}.pdf`, made, 'application/pdf');
      } else if (w === 'docx') done = triggerDownload(`${named}.docx`, new Uint8Array(sheetsDocx(title, sheets, d)), SHEETS_DOCX_MIME);
      else done = triggerDownload(`${named}.html`, sheetsHtml(title, sheets, d), 'text/html;charset=utf-8');
      setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
    } catch { setSaid(t('publishDownloadFailed')); } finally { busy.current = false; }
  };

  // Print: the same sheets the PDF holds, their drawings had first
  const printed = async () => {
    if (!sheets.length) return null;
    setSaid(null);
    try {
      let d = drawn;
      if (!d) {
        setSaid(t('exportDrawingSheets'));
        d = await (making.current ?? drawSheets(sheets));
        if (shut.current) return null;
        setSaid(null);
      }
      const r = await sheetsPrint(title, sheets, d);
      if ('missing' in r) { setSaid(t('publishPdfMissing').replace('{letters}', () => r.missing.slice(0, 12).join(' '))); return null; }
      return r.pages;
    } catch { setSaid(t('exportPrintFailed')); return null; }
  };

  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const typing = tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text';
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') { tabRound(e, ref.current); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (inWorld) { if (worldKeys.current?.(e.key, tag)) e.preventDefault(); return; }
    if (/^[1-3]$/.test(e.key)) { e.preventDefault(); choose(WAYS[Number(e.key) - 1].id); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };
  const scope = worldProject ? <ScopeSwitch board world={inWorld} onPick={setInWorld} /> : undefined;

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-scope={inWorld ? 'world' : 'board'} data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        {inWorld && worldProject ? <Suspense fallback={null}><ExportWorldPack drawerId={worldProject} keysRef={worldKeys} winRef={ref} scope={scope} onClose={onClose} /></Suspense> : (
          <>
            <ExportHead name={title} sum={fill(t(sheets.length === 1 ? 'exportSheetOne' : 'exportSheets'), { n: sheets.length })} keys={fill(t('exportKeysN'), { n: WAYS.length })} onClose={onClose} scope={scope} />
            <div className="wz-export-cols" data-export-board-side="">
              <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
                <h3>{t('exportWaysOut')}</h3>
                <div className="wz-export-cards wz-export-cards--board">
                  {WAYS.map((w, i) => (
                    <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={false} name={<>{t(w.name)} <i>{w.ext}</i></>} line={t(w.for)}
                      quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => { choose(w.id); void run(w.id); }} restOn={() => {}} unrest={() => {}} />
                  ))}
                </div>
              </section>
              <section className="wz-export-how" data-drawn="">
                <h3>{t('exportPackIn')}</h3>
                <ol className="wz-export-parts wz-export-sheets">
                  {sheets.map((s) => (
                    <li key={s.box.id} data-export-sheet-row={s.box.id}>
                      <b>{s.n}</b><span>{bareWords(s.words).join(' ').replace(/\s+/g, ' ').slice(0, 90)}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <section className="wz-export-see">
                <div className="wz-export-preview" data-export-preview="">
                  {pages?.[at] ? <PdfSheet page={pages[at]!} /> : <div className="wz-export-sheet wz-export-none" data-export-drawing=""><p>{t('exportDrawingSheets')}</p></div>}
                </div>
                {pages && pages.length > 1 && (
                  <div className="wz-export-pager" data-export-pager="">
                    <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                    <span>{fill(t('exportPageOf'), { n: at + 1, m: pages.length })}</span>
                    <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(pages.length - 1, n + 1))}>›</button>
                  </div>
                )}
                {left > 0 && <p className="wz-export-secrets" data-export-left="">{fill(t(left === 1 ? 'exportStaysOutOne' : 'exportStaysOut'), { n: left })}</p>}
                <label className="wz-export-file">
                  <span>{t('exportName')}</span>
                  <span className="wz-export-filename">
                    <input type="text" data-export-name="" value={name} placeholder={own} size={Math.max(4, (name || own).length)} onChange={(e) => setName(e.target.value)} />
                    <i>{picked.ext}</i>
                  </span>
                </label>
                <PrintWith pages={way === 'pdf' ? printed : null} disabled={!sheets.length}><button type="button" className="wz-export-go" data-export-go="" disabled={!sheets.length} onClick={() => { void run(way); }}><DownIcon />{t(picked.go)}</button></PrintWith>
                <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
              </section>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
