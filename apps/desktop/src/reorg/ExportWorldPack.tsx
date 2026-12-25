// YOUR WORLD, IN THE EXPORT WINDOW (EXPORT; Fable's next-wave-brief-dec24.md, section 4): her whole world in one file, to keep or to hand to someone. Offered where the Page's Project has a World: its Boards,
// each with its count, all ticked; Word, PDF, Web Page or a Folder of Notes; one line over the button, always: everything on these Boards goes in, secrets too. The files are made by reorg/worldPackFiles.ts and the
// Publish writers; the folder reads back into Wrizo through Import a Folder of Notes (store/worldFolder.ts).
// Her ticks are this window's alone: nothing is saved.
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { fillPictures } from '../store/figureArt';
import { publicationText } from './publishingText';
import { downloadProsePdf, downloadPublication, downloadWord, publicationPages, publicationPrint } from './publishing';
import { PrintWith } from './printPages';
import { fileNameBase } from './exportMemory';
import { downloadFolder, drawingsFor, folderInput, folderTree, packDoc, readPack, type Drawings } from './worldPackFiles';
import { ExportCard, ExportHead, PdfSheet, useRestPlate, MAKES_ID } from './exportShell';
import { ExportMakes } from './ExportMakes';
import { DownIcon, type ProseKind } from './exportArt';
import type { PackSort } from '../store/worldPack';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';
import { getJournalEntry } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { landRecord } from '../store/boardLand';
import { useTheme } from '../store/theme';

type Way = Extract<ProseKind, 'docx' | 'pdf' | 'html' | 'md'>;
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'docx', ext: '.docx', name: 'exportWord', for: 'exportWordFor', go: 'exportGoDocx' },
  { id: 'pdf', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'html', ext: '.html', name: 'exportWeb', for: 'exportWebFor', go: 'exportGoHtml' },
  { id: 'md', ext: '.zip', name: 'exportNotesFolder', for: 'exportNotesFolderFor', go: 'exportGoNotes' },
];
const FOLDER = <path d="M3 6h6l2 2h10v11H3z" />;
const PICTURE = <><rect x="3" y="5" width="18" height="14" rx="1.5" /><circle cx="9" cy="10" r="1.6" /><path d="M4 17l5-4 3 2.5 4-4.5 4 4" /></>;
// the land a Map Board keeps, as the Board has it now
const landOf = (id: string) => landRecord(liveBoxes(getJournalEntry(id)?.boxes).find((x) => x.kind === 'board-meta' && x.land)?.land);
const NOTE_PAGE = <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>;
const NOTES_SHOWN = 4;
const SHEETFUL = 6000;
// where the sheet may stop: after the paragraph that passes that many characters SHE reads (a Map's drawing is thousands of its own)
const sheetEnd = (html: string): number => {
  let seen = 0;
  for (const m of html.matchAll(/<[^>]*>|[^<]+/g)) {
    if (m[0][0] !== '<') seen += m[0].length;
    else if (m[0] === '</p>' && seen >= SHEETFUL) return m.index! + 4;
  }
  return html.length;
};

const icon = (d: ReactNode) => <svg className="wz-export-sorticon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const SORT_ICON: Record<PackSort, () => ReactNode> = {
  map: () => icon(<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2v14m6-12v14" />),
  people: () => icon(<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" /><circle cx="16.5" cy="9" r="2.6" /><path d="M16 13.6c2.4 0 4.1 1.5 4.6 4.4" /></>),
  places: () => icon(<><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></>),
  timeline: () => icon(<><path d="M3 12h18" /><circle cx="7" cy="12" r="2" fill="currentColor" /><circle cx="17" cy="12" r="2" fill="currentColor" /><path d="M7 10V6M17 14v4" /></>),
  other: () => icon(<><rect x="4" y="5" width="16" height="14" rx="1.5" /><path d="M8 10h8M8 14h5" /></>),
};

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

export default function ExportWorldPack({ drawerId, keysRef, winRef, scope, onClose }: {
  drawerId: string; keysRef: MutableRefObject<((key: string, tag: string) => boolean) | null>; winRef: MutableRefObject<HTMLDivElement | null>; scope: ReactNode; onClose: () => void;
}) {
  const { t } = useDeskLexicon();
  const read = useMemo(() => readPack(drawerId), [drawerId]);
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const [way, setWay] = useState<Way>('docx');
  const [name, setName] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const [drawings, setDrawings] = useState<Drawings>({});
  const [pages, setPages] = useState<PdfPage[] | null>(null);
  const [at, setAt] = useState(0);
  const see = useRef<HTMLDivElement>(null);
  const { rest, plate, restOn, unrest } = useRestPlate(winRef, way);
  // her Map as a picture (MAPS' Save as Picture, the same function): a row for each Map that keeps a land; nothing is written
  const maps = useMemo(() => read.boards.filter((b) => b.sort === 'map' && landOf(b.id)?.held), [read]);
  const theme = useTheme();
  const [picture, setPicture] = useState<Record<string, 'now' | 'failed' | ''>>({});
  const savePic = async (id: string, board: string) => {
    const land = landOf(id), entry = getJournalEntry(id);
    if (!land?.held || !entry || picture[id] === 'now') return;
    setPicture((p) => ({ ...p, [id]: 'now' }));
    let done = false;
    try {
      const { savePicture } = await import('../studio/map/looks/savePicture');   // nothing of it is loaded until she asks
      done = await savePicture({ held: land.held, cover: land.cover, view: land.view, look: land.look, theme, name: board, boxes: liveBoxes(entry.boxes), strokes: entry.strokes ?? [] });
    } catch { /* it could not be loaded: said below */ }
    setPicture((p) => ({ ...p, [id]: done ? '' : 'failed' }));
  };

  const chosen = useMemo(() => read.boards.filter((b) => !off.has(b.id) && (b.cards.length || b.sort === 'map')), [read, off]);
  const cards = chosen.reduce((n, b) => n + b.cards.length, 0);
  // the folder keeps every ticked Board whole, one with no Card too (her drawing on it)
  const ticked = useMemo(() => new Set(read.boards.filter((b) => !off.has(b.id)).map((b) => b.id)), [read, off]);
  const count = (n: number): string => fill(t(n === 1 ? 'exportPackCard' : 'exportPackCards'), { n });
  // the Map's picture and the family chart are drawn once, the first time their Board is ticked
  const waiting = chosen.some((b) => !(b.id in drawings));
  // drawing her Map takes a moment: the preview says so, and a press that comes meanwhile waits for this very drawing
  const drawingMap = chosen.some((b) => b.sort === 'map' && !(b.id in drawings));
  const making = useRef<{ of: typeof chosen; done: Promise<Drawings> } | null>(null);
  const busy = useRef(false), shut = useRef(false);
  useEffect(() => { shut.current = false; return () => { shut.current = true; }; }, []);
  useEffect(() => {
    if (!waiting) return undefined;
    let live = true;
    const done = drawingsFor(chosen, drawerId, drawings);
    making.current = { of: chosen, done };
    void done.then((d) => { if (live) setDrawings(d); });
    return () => { live = false; };
  }, [chosen, waiting]);   // eslint-disable-line react-hooks/exhaustive-deps
  const doc = useMemo(() => (waiting ? null : packDoc(read.title, chosen, drawings)), [read, chosen, drawings, waiting]);
  const none = !!doc && doc.parts.length === 0;

  useEffect(() => {
    let live = true;
    setPages(null);
    if (way === 'pdf' && doc && !none) void publicationPages(doc, null).then((p) => { if (live) { setPages(p); setAt(0); } });
    return () => { live = false; };
  }, [way, doc, none]);
  // Word and the web page show the file's own beginning: its name over the first Board
  const opens = useMemo(() => {
    if (!doc || way === 'pdf' || way === 'md' || none) return '';
    const text = publicationText(doc.title, doc.parts.slice(0, 1), 'html', null).content;
    return text.slice(0, sheetEnd(text));
  }, [way, doc, none]);
  useEffect(() => { fillPictures(see.current); }, [opens]);
  // the folder shows itself: a folder for each Board, the notes' names inside
  const tree = useMemo(() => (way === 'md' ? folderTree(folderInput(drawerId, ticked)) : []), [way, ticked, drawerId]);

  const own = fileNameBase(doc?.name ?? fill(t('exportWorldName'), { name: read.title }), '', read.title);
  const picked = WAYS.find((w) => w.id === way)!;
  const choose = (w: Way) => { unrest(); setWay(w); setSaid(null); };
  const make = async (w: Way, d: typeof doc) => {
    const named = name.trim() ? fileNameBase(name.trim(), own, name.trim()) : own;
    if (w === 'md') {
      const r = await downloadFolder(folderInput(drawerId, ticked), named);
      setSaid(t(r === 'ok' ? 'publishDownloadConfirm' : r === 'pictures' ? 'exportNotesPicture' : 'publishDownloadFailed'));
      return;
    }
    if (!d) return;
    let done: boolean | { missing: string[] };
    if (w === 'docx') done = await downloadWord(d, null, null, null, named);
    else if (w === 'pdf') { const r = await downloadProsePdf(d, null, null, null, named); done = typeof r === 'string' ? r === 'ok' : r; }
    else done = await downloadPublication(d, 'html', null, null, null, named);
    if (typeof done === 'object') { setSaid(t('publishPdfMissing').replace('{letters}', () => (done as { missing: string[] }).missing.slice(0, 12).join(' '))); return; }
    setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
  };
  // one press is enough: while her Map is still being drawn, the press waits for it (a window she closed makes no file)
  const drawnDoc = async () => {
    if (doc) return doc;
    setSaid(t('worldDrawing'));
    const drawn = await (making.current?.of === chosen ? making.current.done : drawingsFor(chosen, drawerId, drawings));
    if (shut.current) return null;
    const d = packDoc(read.title, chosen, drawn);
    if (!d.parts.length) { setSaid(null); return null; }
    return d;
  };
  const run = async (w: Way) => {
    if (none || busy.current) return;
    busy.current = true;
    try {
      let d = doc;
      if (!d && w !== 'md') { d = await drawnDoc(); if (!d) return; }
      await make(w, d);
    } finally { busy.current = false; }
  };
  // Print: the PDF's own pages
  const printed = async () => {
    if (none) return null;
    const d = await drawnDoc();
    if (!d) return null;
    setSaid(null);
    const r = await publicationPrint(d, null);
    if (r && 'pages' in r) return r.pages;
    const missing = r && 'missing' in r ? r.missing : null;
    setSaid(missing ? t('publishPdfMissing').replace('{letters}', () => missing.slice(0, 12).join(' ')) : t('exportPrintFailed'));
    return null;
  };
  // the window's keys: 1 to 4 choose a way, Enter exports (a button under her hand keeps its own press)
  keysRef.current = (key, tag) => {
    if (/^[1-4]$/.test(key)) { choose(WAYS[Number(key) - 1].id); return true; }
    if (key === 'Enter' && tag !== 'BUTTON') { void run(way); return true; }
    return false;
  };
  const toggle = (id: string) => { setSaid(null); setOff((o) => { const next = new Set(o); if (!next.delete(id)) next.add(id); return next; }); };

  return (
    <>
      <ExportHead name={read.title} sum={count(cards)} keys={fill(t('exportKeysN'), { n: WAYS.length })} onClose={onClose} scope={scope} />
      <div className="wz-export-cols" data-export-world="">
        <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
          <h3>{t('exportWaysOut')}</h3>
          <div className="wz-export-cards wz-export-cards--world">
            {WAYS.map((w, i) => (
              <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={rest?.way === w.id} name={<>{t(w.name)} <i>{w.ext}</i></>} line={t(w.for)}
                quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => { choose(w.id); void run(w.id); }} restOn={(card, delay) => restOn(w.id, card, delay)} unrest={unrest} />
            ))}
          </div>
        </section>
        <section className="wz-export-how" data-drawn="">
          <h3>{t('exportPackIn')}</h3>
          <ul className="wz-export-parts wz-export-world">
            {read.boards.map((b) => (
              <li key={b.id} data-export-board={b.id} data-sort={b.sort}>
                <label><input type="checkbox" checked={!off.has(b.id)} onChange={() => toggle(b.id)} />{SORT_ICON[b.sort]()}<span>{b.name}</span></label>
                <span className="wz-export-board-count" data-export-count="">{count(b.cards.length)}</span>
              </li>
            ))}
          </ul>
          {maps.length > 0 && (
            <ul className="wz-export-parts wz-export-pictures">
              {maps.map((m) => (
                <li key={m.id}>
                  {/* aria-disabled, never disabled: the press keeps the focus, so Escape still reaches the window */}
                  <button type="button" className="wz-export-btn" data-export-picture={m.id} aria-disabled={picture[m.id] === 'now' || undefined} onClick={() => void savePic(m.id, m.name)}>
                    {icon(PICTURE)}<span>{t(picture[m.id] === 'now' ? 'mapSaving' : 'mapSavePicture')}</span>
                  </button>
                  <span className="wz-export-board-count">{m.name} · .png</span>
                  {picture[m.id] === 'failed' && <span className="wz-export-failed" role="status">{t('mapSaveFailed')}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="wz-export-see">
          <div className="wz-export-preview" data-export-preview="" ref={see}>
            {none ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{t('exportPackNone')}</p></div> : (
              <>
                {drawingMap && way !== 'md' && <div className="wz-export-sheet wz-export-none" data-export-drawing=""><p>{t('worldDrawing')}</p></div>}
                {way === 'pdf' && pages?.[at] && <PdfSheet page={pages[at]} />}
                {(way === 'docx' || way === 'html') && doc && <div className="wz-export-sheet wz-export-word" data-export-sheet={way} style={{ fontFamily: way === 'html' ? "Georgia, 'Times New Roman', serif" : "'Times New Roman', Times, serif" }} dangerouslySetInnerHTML={{ __html: opens }} />}
                {way === 'md' && (
                  <ul className="wz-export-sheet wz-export-tree" data-export-sheet="md">
                    {tree.map((f) => (
                      <li key={f.folder} data-export-folder={f.folder}>
                        <span>{icon(FOLDER)}{f.folder}/</span>
                        <ul>
                          {f.notes.slice(0, NOTES_SHOWN).map((n) => <li key={n}><span>{icon(NOTE_PAGE)}{n}</span></li>)}
                          {f.notes.length > NOTES_SHOWN && <li className="is-more"><span>{fill(t('folderMore'), { n: f.notes.length - NOTES_SHOWN })}</span></li>}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
          {way === 'pdf' && pages && !none && (
            <div className="wz-export-pager" data-export-pager="">
              <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
              <span>{fill(t('exportPageOf'), { n: at + 1, m: pages.length })}</span>
              <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(pages.length - 1, n + 1))}>›</button>
            </div>
          )}
          <p className="wz-export-secrets" data-export-secrets="">{t('exportPackSecrets')}</p>
          <label className="wz-export-file">
            <span>{t('exportName')}</span>
            <span className="wz-export-filename">
              <input type="text" data-export-name="" value={name} placeholder={own} size={Math.max(4, (name || own).length)} onChange={(e) => setName(e.target.value)} />
              <i>{picked.ext}</i>
            </span>
          </label>
          <PrintWith pages={way === 'pdf' ? printed : null} disabled={none}><button type="button" className="wz-export-go" data-export-go="" disabled={none} onClick={() => { void run(way); }}><DownIcon />{t(picked.go)}</button></PrintWith>
          <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
        </section>
      </div>
      {rest && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
    </>
  );
}
