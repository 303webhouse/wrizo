// THIS BOARD, IN THE EXPORT WINDOW (EXPORT; Fable, next-wave-2-brief-dec24.md, section 2; VISUAL 4.2): on a Board that holds Sheets, a side beside Your World. Each Sheet with the words of its own Cards
// under it, in the Board's order, numbered from that order; PDF, Word or a Web Page. One option, for the PDF and print, to pin up: six, four or two to a sheet (L128). What lies on a Sheet is in its
// picture; Cards that belong to no Sheet stay out, and the line over the button says how many.
// The drawing and the files are reorg/boardSheetsFiles.ts. Nothing is saved: the file's name is this window's alone.
// A Board that keeps a Face has one way more (INK; Fable, Dec 27): The Cast, Together, everybody kept on it in one picture (studio/faces/castPicture.ts, asked for only when she picks it).
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { getJournalEntry, flushNow } from '../store/persistence';
import { flushAll } from '../store/flushRegistry';
import { useDeskLexicon } from '../store/deskLexicon';
import { boardName } from '../store/entryText';
import { sheetPages, bareWords, type PerSheet } from '../store/boardSheets';
import { liveBoxes } from '../store/boxTombstones';
import { triggerDownload } from '../store/download';
import { fileNameBase } from './exportMemory';
import { drawSheets, pdfPagesOf, sheetsDocx, sheetsHtml, sheetsPdf, sheetsPrint, sheetsToPrint, SHEETS_DOCX_MIME, type Drawings } from './boardSheetsFiles';
import { comicPages } from '../store/comicOut';
import { jpegUrl } from '../store/figureOut';
import { CBZ_MIME, comicPictures, comicZip, stripPictures, type ComicPicture } from './boardComic';
import { ExportCard, ExportHead, PdfSheet, ScopeSwitch, hasWorldFor, tabRound, useHeldFocus, MAKES_ID } from './exportShell';
import { PrintWith } from './printPages';
import { DownIcon } from './exportArt';
import type { DeskTermId } from '../store/lexicon/terms';
import { planName } from '../components/PlanFlag';
import { AppSwitch } from '../components/settings/Seg';
import { peopleRows } from '../store/worldRoom';
import { faceOf } from '../store/keptPerson';
import { castHandOf } from '../store/castHand';

const ExportWorldPack = lazy(() => import('./ExportWorldPack'));

type Way = 'docx' | 'pdf' | 'html' | 'cbz' | 'strip' | 'cast';
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'pdf', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'docx', ext: '.docx', name: 'exportWord', for: 'exportWordFor', go: 'exportGoDocx' },
  { id: 'html', ext: '.html', name: 'exportWeb', for: 'exportWebFor', go: 'exportGoHtml' },
];
// a Board with comic pages has two ways more (Fable, Dec 24)
const COMIC_WAYS: typeof WAYS = [
  { id: 'cbz', ext: '.cbz', name: 'exportCbz', for: 'exportCbzFor', go: 'exportGoCbz' },
  { id: 'strip', ext: '.zip', name: 'exportStrip', for: 'exportStripFor', go: 'exportGoStrip' },
];
const CAST_WAY: (typeof WAYS)[number] = { id: 'cast', ext: '.png', name: 'exportCast', for: 'exportCastFor', go: 'exportGoCast' };
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const stop = (e: SyntheticEvent) => e.stopPropagation();
// how many to a sheet, each with its own small grid
const PER: [PerSheet, number, number][] = [[6, 2, 3], [4, 2, 2], [2, 1, 2]];
function Grid({ across, down }: { across: number; down: number }) {
  const w = (12 - (across - 1) * 1.5) / across, h = (16 - (down - 1) * 1.5) / down;
  return (
    <svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true" fill="currentColor">
      {Array.from({ length: across * down }, (_, i) => <rect key={i} x={(i % across) * (w + 1.5)} y={Math.floor(i / across) * (h + 1.5)} width={w} height={h} rx="0.5" />)}
    </svg>
  );
}

export function ExportBoardWindow({ entryId, onClose }: { entryId: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  // what stands on the Board now, a drawing still waiting to be saved with it (read once: the window covers the Board)
  const entry = useMemo(() => { flushAll(); flushNow(); return getJournalEntry(entryId); }, [entryId]);
  const { sheets, left } = useMemo(() => sheetsToPrint(liveBoxes(entry?.boxes ?? [])), [entry]);
  const [per, setPer] = useState<PerSheet>(6);
  // a Page's own Board with no name of its own goes by its Page's, as the lists and the Board's crumb call it (the walk, Dec 25: her comic left as "Untitled")
  const title = (entry && planName(entry, t('cascadePlanOwnSuffix'))) || boardName(entry?.text, t('reorgUntitled'));
  const ref = useRef<HTMLDivElement>(null);
  // everybody kept on this Board with a Face, in the Board's own order; `others`: those on it with none
  const people = useMemo(() => (entry ? peopleRows({ id: entryId, name: title, boxes: liveBoxes(entry.boxes ?? []) }, []) : []), [entry, entryId, title]);
  const cast = useMemo(() => people.flatMap((r) => { const who = faceOf(r.kept); return who ? [{ who, name: r.name }] : []; }), [people]);
  const others = people.length - cast.length;
  const [way, setWay] = useState<Way>(() => (sheets.length ? 'pdf' : 'cast'));
  const [showNames, setShowNames] = useState(true);
  const [paper, setPaper] = useState(true);
  const [name, setName] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<Drawings | null>(null);
  const [at, setAt] = useState(0);
  const [inWorld, setInWorld] = useState(false);
  const worldProject = useMemo(() => hasWorldFor(entryId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') }), [entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const worldKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  useHeldFocus(ref, entryId);

  // her Sheets are drawn once, when the window opens; a press that comes meanwhile waits for this very drawing
  const widened = liveBoxes(entry?.boxes ?? []).find((b) => b.kind === 'board-meta')?.canvasW;   // a canvas she widened; else the Board is as wide as its area
  const making = useRef<Promise<Drawings> | null>(null);
  const busy = useRef(false), shut = useRef(false);
  useEffect(() => {
    let live = true;
    shut.current = false;
    making.current = drawSheets(sheets, widened);
    void making.current.then((d) => { if (live) setDrawn(d); });
    return () => { live = false; shut.current = true; };
  }, [sheets, widened]);

  // the preview shows what her way out will hold: her count to a sheet is the PDF's alone
  const toSheet: PerSheet = way === 'pdf' ? per : 6;
  const pages = useMemo(() => (drawn ? pdfPagesOf(sheetPages(title, sheets, toSheet), drawn) : null), [title, sheets, drawn, toSheet]);
  const own = fileNameBase('', title, t('reorgUntitled'));
  const comics = useMemo(() => comicPages(liveBoxes(entry?.boxes ?? [])), [entry]);
  const ways = [...(sheets.length ? WAYS : []), ...(comics.length ? COMIC_WAYS : []), ...(cast.length ? [CAST_WAY] : [])];
  const picked = ways.find((w) => w.id === way)!;
  const comic = way === 'cbz' || way === 'strip' ? way : null;
  // each comic way's pictures are drawn when she first picks it, and kept while the window stands
  const kept = useRef(new Map<'cbz' | 'strip', Promise<ComicPicture[]>>());
  const picturesOf = (w: 'cbz' | 'strip'): Promise<ComicPicture[]> => {
    let made = kept.current.get(w);
    if (!made) { made = w === 'cbz' ? comicPictures(comics, widened) : stripPictures(comics, widened); kept.current.set(w, made); }
    return made;
  };
  const [shown, setShown] = useState<{ way: 'cbz' | 'strip'; pictures: ComicPicture[] } | null>(null);
  useEffect(() => {
    if (!comic) return;
    let live = true;
    void picturesOf(comic).then((pictures) => { if (live) setShown({ way: comic, pictures }); }, () => { kept.current.delete(comic); });
    return () => { live = false; };
  }, [comic, comics]);   // eslint-disable-line react-hooks/exhaustive-deps
  const pictures = comic && shown?.way === comic ? shown.pictures : null;
  // the cast's picture: drawn when she picks it, and again when she changes what it shows; the drawing itself is had only then
  const together = way === 'cast';
  const stands = useRef<HTMLDivElement>(null);
  const [drawnCast, setDrawnCast] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!together) return undefined;
    let live = true;
    const font = ref.current ? getComputedStyle(ref.current).fontFamily : 'sans-serif';
    setDrawnCast(null);
    void import('../studio/faces/castPicture').then(async (m) => { await m.readyFor(cast.map((p) => p.who)); return m.castPicture(cast, { hand: castHandOf(entryId), names: showNames, paper, font }); })
      .then((c) => { if (live) setDrawnCast(c); }, () => { if (live) setSaid(t('publishDownloadFailed')); });
    return () => { live = false; };
  }, [together, cast, showNames, paper, entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!drawnCast || !stands.current) return;
    drawnCast.setAttribute('role', 'img');
    drawnCast.setAttribute('aria-label', t('exportCastAlt'));
    stands.current.replaceChildren(drawnCast);
  }, [drawnCast, together]);   // eslint-disable-line react-hooks/exhaustive-deps
  const count = together ? 0 : comic ? pictures?.length ?? 0 : pages?.length ?? 0;
  const choose = (w: Way) => { setWay(w); setSaid(null); setAt(0); };
  const run = async (w: Way) => {
    if ((w === 'cast' ? !cast.length : !sheets.length) || busy.current) return;
    busy.current = true;
    try {
      const named = name.trim() ? fileNameBase(name.trim(), own, name.trim()) : own;
      if (w === 'cast') {
        setSaid(t('exportDrawingCast'));
        const m = await import('../studio/faces/castPicture');
        await m.readyFor(cast.map((p) => p.who));
        // drawn anew for the file: its names in the one face the app carries
        const png = await m.pngOf(m.castPicture(cast, { hand: castHandOf(entryId), names: showNames, paper, font: await m.fileFace() }));
        if (shut.current) return;
        setSaid(t(triggerDownload(`${named}.png`, png, 'image/png') ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
        return;
      }
      if (w === 'cbz' || w === 'strip') {
        setSaid(t('exportDrawingSheets'));
        const zip = new Uint8Array(comicZip(await picturesOf(w)));
        if (shut.current) return;
        setSaid(t((w === 'cbz' ? triggerDownload(`${named}.cbz`, zip, CBZ_MIME) : triggerDownload(`${named}.zip`, zip, 'application/zip')) ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
        return;
      }
      let d = drawn;
      if (!d) {
        setSaid(t('exportDrawingSheets'));
        d = await (making.current ?? drawSheets(sheets, widened));
        if (shut.current) return;
      }
      let done = false;
      if (w === 'pdf') {
        const made = await sheetsPdf(title, sheets, d, per);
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
        d = await (making.current ?? drawSheets(sheets, widened));
        if (shut.current) return null;
        setSaid(null);
      }
      const r = await sheetsPrint(title, sheets, d, per);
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
    if (/^[1-9]$/.test(e.key) && ways[Number(e.key) - 1]) { e.preventDefault(); choose(ways[Number(e.key) - 1]!.id); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };
  const scope = worldProject ? <ScopeSwitch board world={inWorld} onPick={setInWorld} /> : undefined;

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-scope={inWorld ? 'world' : 'board'} data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        {inWorld && worldProject ? <Suspense fallback={null}><ExportWorldPack drawerId={worldProject} keysRef={worldKeys} winRef={ref} scope={scope} onClose={onClose} /></Suspense> : (
          <>
            <ExportHead name={title} sum={sheets.length ? fill(t(sheets.length === 1 ? 'exportSheetOne' : 'exportSheets'), { n: sheets.length }) : fill(t(cast.length === 1 ? 'exportPersonOne' : 'exportPeople'), { n: cast.length })} keys={ways.length === 1 ? t('exportKeysOne') : fill(t('exportKeysN'), { n: ways.length })} onClose={onClose} scope={scope} />
            <div className="wz-export-cols" data-export-board-side="" data-cast={together ? '' : undefined}>
              <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
                <h3>{t('exportWaysOut')}</h3>
                <div className="wz-export-cards wz-export-cards--board">
                  {ways.map((w, i) => (
                    <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={false} name={<>{t(w.name)} <i>{w.ext}</i></>} line={t(w.for)}
                      quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => { choose(w.id); void run(w.id); }} restOn={() => {}} unrest={() => {}} />
                  ))}
                </div>
              </section>
              <section className="wz-export-how" data-drawn="">
                <h3>{t('exportPackIn')}</h3>
                {together && (
                  <div className="wz-export-setup wz-export-per" data-export-cast="">
                    <div className="wz-page-setup">
                      <div className="wz-page-setup-row">
                        <AppSwitch name="exportCastNames" label={t('exportCastNames')} labelClass="wz-page-setup-label" on={showNames} onPick={(on) => { setShowNames(on); setSaid(null); }} />
                      </div>
                      <div className="wz-page-setup-row">
                        <span className="wz-page-setup-label">{t('exportCastGround')}</span>
                        <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('exportCastGround')}>
                          {([true, false] as const).map((p) => <button key={String(p)} type="button" role="radio" aria-checked={paper === p} className="wz-page-setup-chip" data-cast-ground={p ? 'paper' : 'clear'} onClick={() => { setPaper(p); setSaid(null); }}>{t(p ? 'exportCastPaper' : 'exportCastClear')}</button>)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {way === 'pdf' && (
                  <div className="wz-export-setup wz-export-per">
                    <div className="wz-page-setup">
                      <div className="wz-page-setup-row" data-export-per="">
                        <span className="wz-page-setup-label">{t('exportPerSheet')}</span>
                        <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('exportPerSheet')}>
                          {PER.map(([n, across, down]) => (
                            <button key={n} type="button" role="radio" aria-checked={per === n} className="wz-page-setup-chip" data-per-sheet={n} onClick={() => { setPer(n); setAt(0); setSaid(null); }}><Grid across={across} down={down} />{n}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <ol className="wz-export-parts wz-export-sheets">
                  {together ? cast.map((p, i) => (
                    <li key={i} data-export-cast-row=""><b>{i + 1}</b><span>{p.name}</span></li>
                  )) : comic ? comics.map((p, i) => (
                    <li key={p.sheet.id} data-export-comic-row={p.sheet.id}><b>{i + 1}</b><span>{fill(t('exportComicPage'), { n: i + 1 })}</span></li>
                  )) : sheets.map((s) => (
                    <li key={s.box.id} data-export-sheet-row={s.box.id}>
                      <b>{s.n}</b><span>{bareWords(s.words).join(' ').replace(/\s+/g, ' ').slice(0, 90)}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <section className="wz-export-see">
                <div className="wz-export-preview" data-export-preview="">
                  {together ? (drawnCast ? <div key="cast" ref={stands} className="wz-export-cast" data-export-cast-picture={paper ? 'paper' : 'clear'} /> : <div className="wz-export-sheet wz-export-none" data-export-drawing=""><p>{t('exportDrawingCast')}</p></div>)
                  : comic && pictures?.[at] ? <img className="wz-export-comic" data-export-comic={comic} src={jpegUrl(pictures[at]!.jpeg)} alt={fill(t(comic === 'strip' ? 'exportStripOf' : 'exportPageOf'), { n: at + 1, m: count })} />
                    : !comic && pages?.[at] ? <PdfSheet page={pages[at]!} /> : <div className="wz-export-sheet wz-export-none" data-export-drawing=""><p>{t('exportDrawingSheets')}</p></div>}
                </div>
                {count > 1 && (
                  <div className="wz-export-pager" data-export-pager="">
                    <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                    <span>{fill(t(comic === 'strip' ? 'exportStripOf' : 'exportPageOf'), { n: Math.min(at, count - 1) + 1, m: count })}</span>
                    <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(count - 1, n + 1))}>›</button>
                  </div>
                )}
                {together ? others > 0 && <p className="wz-export-secrets" data-export-left="">{fill(t(others === 1 ? 'exportCastOutOne' : 'exportCastOut'), { n: others })}</p> : comic ? <p className="wz-export-secrets" data-export-left="">{t('exportComicLeft')}</p> : left > 0 && <p className="wz-export-secrets" data-export-left="">{fill(t(left === 1 ? 'exportStaysOutOne' : 'exportStaysOut'), { n: left })}</p>}
                <label className="wz-export-file">
                  <span>{t('exportName')}</span>
                  <span className="wz-export-filename">
                    <input type="text" data-export-name="" value={name} placeholder={own} size={Math.max(4, (name || own).length)} onChange={(e) => setName(e.target.value)} />
                    <i>{picked.ext}</i>
                  </span>
                </label>
                <PrintWith pages={way === 'pdf' ? printed : null} disabled={!sheets.length}><button type="button" className="wz-export-go" data-export-go="" disabled={together ? !cast.length : !sheets.length} onClick={() => { void run(way); }}><DownIcon />{t(picked.go)}</button></PrintWith>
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
