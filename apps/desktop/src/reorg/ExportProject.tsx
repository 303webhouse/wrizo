// THIS PROJECT IN THE EXPORT WINDOW (Fable, Dec 25, the way out): every Page of her Project as one file, in the six ways a Page goes out. Her Pages are ticked here and nothing is kept;
// each Page's own Page Settings go with its Sections (the writers read them per Section). The Plan, Sources, Comments, changes and the manuscript layout stay a Page's own, under This Page.
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { fillPictures } from '../store/figureArt';
import { chosenParts, paperGuide, publicationText, sheetful } from './publishingText';
import { copyPublication, downloadEpub, downloadProsePdf, downloadPublication, downloadWord, publicationPages, publicationPrint } from './publishing';
import { readProject, readScripts } from './publishProject';
import ExportProjectScripts from './ExportProjectScripts';
import { fileNameBase } from './exportMemory';
import { ExportMakes } from './ExportMakes';
import { CopyIcon, DownIcon, type ProseKind } from './exportArt';
import { BookPages, CoverSheet, ExportCard, ExportFold, ExportHead, MAKES_ID, PdfSheet, WordSpread, bookViews, pagesSaid, stays, wearPicked, useRestPlate, heldUpright } from './exportShell';
import { isBook } from '../store/proseDoc';
import { paperOf } from '../store/pageGeometry';
import { authorOf, type BookPicks, type Cover } from './bookCover';
import { jpegUrl } from '../store/figureOut';
import { PrintWith } from './printPages';
import { ExportBefore, useLeftOut } from './ExportBefore';
import { heldOf } from './leftOut';
import { WAYS } from './ExportWindow';
import type { PdfPage } from '../store/prosePdf';
import { ExportDrawingNote } from './ExportDrawingNote';
import { ExportFormat } from './ExportFormat';
import { dresses, formatted, formattedRun, headName, headsOf, sheetAs, sheetHtml, sheetStyle, withByline, withFormat, withHeads, type DocFormat } from './docFormat';

const SHEETFUL = 6000;   // characters: more than one drawn sheet ever shows
// This Project has no checks of its own before an export: its Before You Export says only what a file was held back for
const CLEAR = { blocked: false, blocks: [], notes: [], attached: 0 }, NOWHERE = (): void => {};
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

interface Props {
  drawerId: string; way0: ProseKind;
  keysRef: MutableRefObject<((key: string, tag: string) => boolean) | null>; winRef: RefObject<HTMLDivElement>; scope?: ReactNode; onClose: () => void;
  /** her book's cover and author, held by the window for both scopes (a screenplay's window holds none: they are held here) */
  book?: BookPicks;
}

// a Project of screenplays alone goes out one file each, in one .zip (Fable, Dec 25); any other as one file
export default function ExportProject(props: Props) {
  const scripts = useMemo(() => readScripts(props.drawerId), [props.drawerId]);
  return scripts ? <ExportProjectScripts {...props} title={scripts.title} list={scripts.list} /> : <ProjectAsOne {...props} />;
}

function ProjectAsOne({ drawerId, way0, keysRef, winRef, scope, onClose, book: held }: Props) {
  const { t } = useDeskLexicon();
  const read = useMemo(() => readProject(drawerId), [drawerId]);
  // the Pages she unticked: this window's alone; a Page with nothing in it starts so (Fable, Dec 26)
  const [off, setOff] = useState<ReadonlySet<string>>(() => new Set((read?.pages ?? []).filter((p) => p.empty).map((p) => p.key)));
  const [way, setWay] = useState<ProseKind>(way0);
  const [name, setName] = useState('');
  const [shut, setShut] = useState(false);
  const [wholeShut, setWholeShut] = useState(heldUpright);
  const [said, setSaid] = useState<string | null>(null);
  const gate = useLeftOut();
  const [copied, setCopied] = useState<'text' | 'formatted' | null>(null);
  const [pages, setPages] = useState<PdfPage[] | null>(null);
  const [book, setBook] = useState('');
  const [at, setAt] = useState(0);
  const copiedTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
  const { rest, plate, restOn, unrest } = useRestPlate(winRef, way);
  const offKey = [...off].join(' '), shownOnce = useRef(false);
  const [local, setLocal] = useState<{ cover: Cover | null; said: string | null }>({ cover: null, said: null });
  const bookPicks: BookPicks = held ?? { cover: local.cover, pickCover: (cover) => setLocal((v) => ({ ...v, cover })), said: local.said, say: (said) => setLocal((v) => ({ ...v, said })), submitted: '' };
  const coverUrl = useMemo(() => (bookPicks.cover ? jpegUrl(bookPicks.cover.jpeg) : ''), [bookPicks.cover]);
  const coverNow = async () => (bookPicks.now ? bookPicks.now() : bookPicks.cover);

  // the whole document as she sets it for this file, for Word and the PDF (reorg/docFormat.ts): this window's alone
  const [format, setFormat] = useState<DocFormat>({});
  const asCover = (c: Cover | null): Cover | null => c && { ...c, first: format.coverFirst };   // her tick "Cover First", as in This Page
  const going = (read?.pages ?? []).filter((p) => p.ids.length && !off.has(p.key));
  const ids = going.flatMap((p) => p.ids);
  const none = ids.length === 0;
  // who wrote it (an e-book says so, and a printed book's left-hand pages): hers typed, else what is going out names
  const author = bookPicks.said ?? authorOf((read?.doc.parts ?? []).filter((p) => ids.includes(p.id)), bookPicks.submitted), bookName = read ? headName(read.doc) : '';
  // what she picked, as the writers take it: a printed book's running heads laid in (reorg/docFormat.ts)
  const picks = useMemo(() => withByline(withHeads(format, author, bookName), author), [format, author, bookName]);
  const setFor = (w: ProseKind) => (read && dresses(w) ? formatted(read.doc, picks) : read?.doc ?? null);
  const doc = useMemo(() => setFor(way), [read, way, picks]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true;
    if (way !== 'pdf' || !doc || none) { setPages(null); return undefined; }
    // (a word typed in the Header, or a slider drawn along, lays the pages once she pauses)
    const later = window.setTimeout(() => { void publicationPages(doc, ids, null, null, asCover(bookPicks.cover)).then((p) => { if (live) { shownOnce.current = true; const next = Array.isArray(p) ? p : null; setPages(next); setAt((n) => stays(n, next, isBook(format.setup?.stock))); } }); }, shownOnce.current ? 200 : 0);
    return () => { live = false; window.clearTimeout(later); };
  }, [way, doc, offKey, bookPicks.cover, format.coverFirst]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let live = true;
    if (way !== 'epub' || !doc || none) { setBook(''); return undefined; }
    void import('./publishEpub').then((m) => m.epubOpening(doc, ids, null)).then((html) => { if (live) setBook(html); }, () => { if (live) setBook(''); });
    return () => { live = false; };
  }, [way, doc, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the other four ways show the file's own beginning, by the writer the file is made by: its title, then her ticked Sections from the first until the sheet is full (publishingText.ts sheetful)
  const opens = useMemo(() => {
    if (!doc || none || way === 'pdf' || way === 'epub') return '';
    const web = way === 'docx' || way === 'html';
    const all = chosenParts(doc.parts, ids);
    const few = sheetful(all, way === 'txt' ? 'txt' : way === 'md' ? 'md' : 'html', SHEETFUL);
    const text = publicationText(doc.title, few, web ? 'html' : way, null).content;
    const end = web ? text.indexOf('</p>', SHEETFUL) : -1;
    return web ? (end < 0 ? text : text.slice(0, end + 4)) : text.slice(0, SHEETFUL);
  }, [way, doc, offKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { fillPictures(winRef.current); wearPicked(opens); }, [opens]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { wearPicked(book); }, [book]);

  if (!read || !doc) return null;
  const own = read.doc.name.trim() || t('reorgUntitled');
  const typed = name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  const total = read.pages.filter((p) => p.ids.length).length;
  const words = going.reduce((n, p) => n + p.words, 0);
  const choose = (w: ProseKind) => { unrest(); setWay(w); setSaid(null); setAt(0); };
  const coverShows = way === 'epub' && !!bookPicks.cover && !none;
  // a printed book's size (Fable, Dec 26): its pages are shown as the book opens, two side by side
  const asBook = (way === 'pdf' || way === 'docx') && isBook(format.setup?.stock);
  const views = asBook && way === 'pdf' && pages?.length ? bookViews(pages) : null, view = views?.[Math.min(at, views.length - 1)], steps = views?.length ?? pages?.length ?? 0;
  const firstWords = doc.parts.find((p) => p.words > 0) ?? {};
  // NO FILE WITHOUT HER WORDS (reorg/leftOut.ts): each ticked Page's Sections with words are held against what a way out is about to write
  const heldNow = () => { const of = new Map(going.flatMap((g) => g.ids.map((id) => [id, g.name] as const))); return heldOf(read.doc.parts.filter((p) => of.has(p.id)).map((p) => ({ ...p, heading: p.heading || of.get(p.id)! })), t('reorgUntitled')); };
  const writing = (w: ProseKind) => [w, offKey, JSON.stringify(format)].join('|');
  const left = gate.told(writing(way));
  const toSection = (id: string) => { const key = going.find((g) => g.ids.includes(id))?.key; setShut(false); requestAnimationFrame(() => requestAnimationFrame(() => winRef.current?.querySelector<HTMLElement>(`[data-export-page="${key}"] input`)?.focus())); };
  const run = async (w: ProseKind) => {
    if (none) return;
    const named = fileNameBase(typed, own, own), out = setFor(w)!, g = gate.gate(writing(w), w, heldNow);
    let done: boolean | { missing: string[] };
    if (w === 'docx') done = await downloadWord(out, ids, null, null, named, null, (parts) => formattedRun(parts, picks, read?.doc.book ?? 0), g.leaves);
    else if (w === 'pdf') { const r = await downloadProsePdf(out, ids, null, null, named, asCover(await coverNow()), g.leaves); done = typeof r === 'string' ? r === 'ok' : r; }
    else if (w === 'epub') done = await downloadEpub(out, ids, null, null, named, typed || own, { cover: await coverNow(), author }, g.leaves);
    else done = await downloadPublication(out, w, ids, null, null, named, g.leaves);
    if (g.stopped) { setSaid(null); return; }
    if (typeof done === 'object') { const m = done.missing; setSaid(t('publishPdfMissing').replace('{letters}', () => m.slice(0, 12).join(' '))); return; }
    setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
  };
  const printed = async (): Promise<PdfPage[] | null> => {
    setSaid(null);
    const r = await publicationPrint(doc, ids, null, null, asCover(await coverNow()));
    if (r && 'pages' in r) return gate.gate(writing(way), 'print', heldNow).leaves({ sheets: r.pages }) ? r.pages : null;
    const missing = r && 'missing' in r ? r.missing : null;
    setSaid(missing ? t('publishPdfMissing').replace('{letters}', () => missing.slice(0, 12).join(' ')) : t('exportPrintFailed'));
    return null;
  };
  const copy = async (kind: 'text' | 'formatted') => {
    if (none) return;
    const had = document.activeElement as HTMLElement | null;
    const g = gate.gate(writing(way), `copy-${kind}`, heldNow), ok = await copyPublication(doc, kind, ids, null, null, g.leaves);
    if (had && had.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
    if (g.stopped) { setSaid(null); setCopied(null); return; }
    setSaid(t(ok ? 'exportCopied' : 'exportCopyFailed'));
    window.clearTimeout(copiedTimer.current);
    setCopied(ok ? kind : null);
    if (ok) copiedTimer.current = window.setTimeout(() => setCopied(null), 1600);
  };
  keysRef.current = (key, tag) => {
    if (/^[1-9]$/.test(key) && Number(key) <= WAYS.length) { choose(WAYS[Number(key) - 1].id); return true; }
    if (key === 'Enter' && tag !== 'BUTTON') { void run(way); return true; }
    return false;
  };
  const toggle = (key: string) => { setSaid(null); setOff((o) => { const next = new Set(o); if (!next.delete(key)) next.add(key); return next; }); };

  return (
    <>
      <ExportHead name={own} sum={fill(t(going.length === 1 ? 'exportProjectHeadOne' : 'exportProjectHead'), { p: going.length, w: words.toLocaleString('en-US') })} keys={fill(t('exportKeysN'), { n: WAYS.length })} onClose={onClose} scope={scope} />
      <div className="wz-export-cols" data-export-project="">
        <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
          <h3>{t('exportWaysOut')}</h3>
          <div className="wz-export-cards wz-export-cards--page">
            {WAYS.map((w, i) => (
              <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={rest?.way === w.id} name={<>{t(w.name)} <i>{w.ext}</i></>} line={t(w.for)}
                quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => { choose(w.id); void run(w.id); }} restOn={(card, delay) => restOn(w.id, card, delay)} unrest={unrest} />
            ))}
            <div className="wz-export-copies">
              <button type="button" className="wz-export-btn" data-export-copy="text" onClick={() => { void copy('text'); }}><CopyIcon />{t(copied === 'text' ? 'exportCopied' : 'exportCopyText')}</button>
              <button type="button" className="wz-export-btn" data-export-copy="formatted" onClick={() => { void copy('formatted'); }}><CopyIcon />{t(copied === 'formatted' ? 'exportCopied' : 'exportCopyFormatted')}</button>
            </div>
          </div>
        </section>
        <section className="wz-export-how" data-drawn="">
          <ExportFold id="out" title={t('exportWhat')} note={fill(t('exportProjectOf'), { n: going.length, m: total })} shut={shut} onToggle={() => setShut((v) => !v)} />
          {!shut && (
            <ul className="wz-export-parts wz-export-world">
              {read.pages.map((p) => (
                <li key={p.key} data-export-page={p.key}>
                  <label data-export-home={p.empty ? '' : undefined}><input type="checkbox" checked={p.ids.length > 0 && !off.has(p.key)} disabled={!p.ids.length} onChange={() => toggle(p.key)} /><span className="wz-export-rowname">{p.name || t('reorgUntitled')}</span></label>
                  {p.script ? <span className="wz-export-left">{t('exportProjectScript')}</span> : p.empty ? <span className="wz-export-left" data-export-nothing="">{t('exportNoWords')}</span> : p.sections > 1 ? <span className="wz-export-board-count">{fill(t('exportProjectSections'), { n: p.sections })}</span> : null}
                </li>
              ))}
            </ul>
          )}
          {dresses(way) ? (
            <>
              <ExportFold id="whole" title={t('formatTitle')} shut={wholeShut} onToggle={() => setWholeShut((v) => !v)} />
              {!wholeShut && <ExportFormat doc={read.doc} ids={ids} value={format} onChange={(next) => { setFormat(next); setSaid(null); if (next.coverFirst !== format.coverFirst) setAt(0); }} way={way} project
                heads={{ ...headsOf(format, author, bookName), set: (side, v) => { setFormat((f) => withFormat(f, { heads: { ...f.heads, [side]: v } })); setSaid(null); } }}
                {...(way === 'epub' || way === 'pdf' ? { cover: { value: bookPicks.cover, pick: (c) => { bookPicks.pickCover(c); setAt(0); setSaid(null); } } } : {})}
                {...(way === 'epub' ? { author: { value: author, set: (v) => { bookPicks.say(v); setSaid(null); } } } : {})}
                title={{ onNamed: () => {}, ...(way === 'epub' ? {} : { author: { value: author, set: (v) => { bookPicks.say(v); setSaid(null); } } }) }} />}
            </>
          ) : <p className="wz-export-note" data-export-note="project">{t('exportProjectSettings')}</p>}
        </section>
        <section className="wz-export-see">
          <div className="wz-export-preview" data-export-preview="" onClickCapture={(e) => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); }}>
            {none ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{t('exportNothingPreview')}</p></div> : (
              <>
                {view ? <BookPages sides={view} /> : way === 'pdf' && pages?.[at] && <PdfSheet page={pages[at]} />}
                {asBook && way === 'docx' && <WordSpread box={paperOf({ stock: format.setup?.stock })} {...sheetAs(format)} style={{ ...sheetStyle(firstWords, Math.ceil(words / 250)), fontFamily: format.face ? `'${format.face}', serif` : "'Times New Roman', Tinos, serif" }} html={sheetHtml(opens, 1)} />}
                {!asBook && (way === 'docx' || way === 'html') && <div className="wz-export-sheet wz-export-word" data-export-sheet={way} data-paper={way === 'docx' && paperGuide(doc.parts) ? '' : undefined} {...(way === 'docx' ? sheetAs(format) : {})} style={{ ...(way === 'docx' ? sheetStyle(firstWords) : {}), fontFamily: way === 'html' ? "Georgia, 'Times New Roman', serif" : format.face ? `'${format.face}', serif` : "'Times New Roman', Tinos, serif" }} dangerouslySetInnerHTML={{ __html: sheetHtml(opens) }} />}
                {coverShows && at === 0 && <CoverSheet url={coverUrl} />}
                {way === 'epub' && !(coverShows && at === 0) && <div className="wz-export-sheet wz-export-word wz-export-book" data-export-sheet="epub" dangerouslySetInnerHTML={{ __html: sheetHtml(book) }} />}
                {(way === 'md' || way === 'txt') && <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{opens}</pre>}
              </>
            )}
          </div>
          {coverShows && (
            <div className="wz-export-pager" data-export-pager="">
              <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt(0)}>‹</button>
              <span>{at === 0 ? t('exportCover') : fill(t('exportComicPage'), { n: 1 })}</span>
              <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt(1)}>›</button>
            </div>
          )}
          {/* Word's picture is its first page, and said so (Fable, Dec 26) */}
          {way === 'docx' && !none && (going.length > 1 || words > 300) && <div className="wz-export-pager" data-export-first-page=""><span>{fill(t('exportComicPage'), { n: 1 })}</span></div>}
          {way === 'pdf' && pages && !none && (
            <div className="wz-export-pager" data-export-pager="">
              <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
              <span>{view ? pagesSaid(t, view, pages) : pages[at]?.cover ? t('exportCover') : fill(t('exportPageOf'), { n: at + 1 - (pages[0]?.cover ? 1 : 0), m: pages.length - (pages[0]?.cover ? 1 : 0) })}</span>
              <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(steps - 1, n + 1))}>›</button>
            </div>
          )}
          {!none && (way === 'md' || way === 'txt') && <ExportDrawingNote ids={ids} />}
          {left && !none && <ExportBefore r={CLEAR} many={false} rows={null} world={null} left={left} onLeft={toSection} onPlan={NOWHERE} onPart={NOWHERE} onSources={NOWHERE} onWorld={NOWHERE} />}
          <label className="wz-export-file">
            <span>{t('exportName')}</span>
            <span className="wz-export-filename">
              <input type="text" data-export-name="" value={name} placeholder={own} size={Math.max(4, (name || own).length)} onChange={(e) => setName(e.target.value)} />
              <i>{picked.ext}</i>
            </span>
          </label>
          {none
            ? <button type="button" className="wz-export-go" data-export-tickall="" onClick={() => setOff(new Set())}>{t('exportTickAllPages')}</button>
            : <PrintWith pages={way === 'pdf' ? printed : null}><button type="button" className="wz-export-go" data-export-go="" onClick={() => { void run(way); }}><DownIcon />{t(left && !left.written && left.kind === way ? 'exportAnyway' : picked.go)}</button></PrintWith>}
          <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
        </section>
      </div>
      {rest && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
    </>
  );
}
