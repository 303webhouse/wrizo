// THE WHOLE DOCUMENT, SET AS SHE WANTS IT (Nick, Dec 25, 10:12 pm). One group in the Export window, in this Page's and in This Project's: the font and its size, both edges or one, first lines, the Sections' names, a new page for each. It
// is laid over the whole file (reorg/docFormat.ts) and nothing of it is written on a Page; This Page's picks are kept with it (reorg/exportMemory.ts), This Project's go with the window. A row shows what the document has until she picks; one press puts all of it back. The paper is one of them, in Word and the PDF:
// a list, Letter, A4 and a printed book's three sizes (Fable, Dec 26). Under one shut line, More, what most files never need: her Sections' names (their size, capitals, a third down their page) and how the breaks between her scenes are printed, where she has any; the line says what is picked there.
// Her Title row stands first (Fable, Dec 27, 4:05; reorg/titleFacts.ts): at the left, centred or none, or the Page's name where it has none; its size and a by-line under More.
// An e-book's cover and its author (Fable, Dec 26; reorg/bookCover.ts) stand next: the book's own, not its setting, so the press that puts the setting back leaves them.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { ROSTER, deviceFace, ensureFaceLoaded, faceStack, storedFaceFor } from '../store/fontRoster';
import { useInstalledFonts } from '../store/installedFonts';
import { WORD_FACE, WORD_POINTS, headingPoints, paperOf } from '../store/pageGeometry';
import { pdfCanSet } from '../store/pdfFaces';
import { isBook, type PageSetup, type Stock } from '../store/proseDoc';
import { readCover, type Cover } from './bookCover';
import { PaperIcon, PictureIcon } from './exportArt';
import { AppSwitch } from '../components/settings/Seg';
import { formatNow, formatted, hasNames, hasScenes, isFormatted, isLone, oneWorkingName, verseAlone, withFormat, type DocFormat, type Way } from './docFormat';
import type { SceneAs } from '../store/markRuns';
import type { PubDoc } from './publishing';
import { chosenParts, paperGuide } from './publishingText';
import { titleKind } from './titleFacts';
import { nameOf, renameToTyped } from './exportShell';

const LEAST = 6, MOST = 72, NAME_MOST = 36;
const PAPERS: readonly (readonly [Stock, DeskTermId])[] = [['letter', 'formatLetter'], ['a4', 'formatA4'], ['5x8', 'formatPaper5x8'], ['55x85', 'formatPaper55x85'], ['6x9', 'formatPaper6x9']];
/** A break as typed (no pick), or as three stars, a # or one line's room: the two marks are their own words. */
const OPENINGS: readonly (readonly ['drop' | 'small' | undefined, DeskTermId])[] = [[undefined, 'formatPlain'], ['drop', 'formatDropCap'], ['small', 'formatSmallCaps']];
const BREAKS: readonly (readonly [SceneAs | undefined, DeskTermId | '* * *' | '#'])[] = [[undefined, 'formatAsWritten'], ['stars', '* * *'], ['hash', '#'], ['space', 'formatBreakSpace']];
const stackOf = (name: string): string | undefined => { const f = ROSTER.find((x) => x.name === name); return faceStack(f ? storedFaceFor(f) : deviceFace(name)); };

export interface Heads { left: string; right: string; set: (side: 'left' | 'right', v: string) => void }
/** A PRINTED BOOK'S TWO RUNNING HEADS (Fable, Dec 26): her Author and the document's name until she types over them. Each is taken when she pauses, leaves it or presses Enter, for the preview lays the whole book again each time. */
export function BookHeads({ left, right, set }: Heads) {
  return <>{(['left', 'right'] as const).map((side) => <HeadField key={side} side={side} value={side === 'left' ? left : right} set={(v) => set(side, v)} />)}</>;
}
function HeadField({ side, value, set }: { side: 'left' | 'right'; value: string; set: (v: string) => void }) {
  const { t } = useDeskLexicon();
  const [typed, setTyped] = useState<string | null>(null);
  const waiting = useRef<string | null>(null), timer = useRef<number | undefined>(undefined), latest = useRef(set);
  latest.current = set;
  const take = () => { window.clearTimeout(timer.current); const v = waiting.current; if (v === null) return; waiting.current = null; setTyped(null); latest.current(v); };
  useEffect(() => take, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="wz-page-setup-row" data-format-row={`head-${side}`}>
      <label className="wz-page-setup-label" htmlFor={`wz-export-head-${side}`}>{t(side === 'left' ? 'exportHeadLeft' : 'exportHeadRight')}</label>
      <input data-curls="" id={`wz-export-head-${side}`} type="text" autoComplete="off" spellCheck={false} className="wz-page-setup-text wz-export-author" data-export-head={side} value={typed ?? value}
        onChange={(e) => { waiting.current = e.target.value; setTyped(e.target.value); window.clearTimeout(timer.current); timer.current = window.setTimeout(take, 500); }}
        onBlur={take} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); take(); } }} />
    </div>
  );
}

/** "Name This Page": what she types there names the Page, as naming it anywhere does, and the title stands in the preview as she types. Emptied, the name it had comes back. */
export function NameField({ entryId, onNamed, onNaming }: { entryId: string; onNamed: () => void; onNaming: (on: boolean) => void }) {
  const { t } = useDeskLexicon();
  const [typed, setTyped] = useState('');
  const timer = useRef<number | undefined>(undefined), before = useRef<string | null>(null), waiting = useRef<string | null>(null), latest = useRef(() => {});
  latest.current = () => {
    window.clearTimeout(timer.current);
    const v = waiting.current;
    if (v === null) return;
    waiting.current = null;
    if (renameToTyped(entryId, v.trim() || (before.current ?? ''))) onNamed();
  };
  useEffect(() => () => latest.current(), []);
  return (
    <div className="wz-page-setup-row" data-format-row="title">
      <label className="wz-page-setup-label" htmlFor="wz-export-title-name">{t('formatTitleRow')}</label>
      <input data-curls="" id="wz-export-title-name" type="text" autoComplete="off" className="wz-page-setup-text wz-export-author" data-export-title-name="" placeholder={t('formatNamePage')} value={typed}
        onFocus={() => { before.current ??= nameOf(entryId); onNaming(true); }}
        onChange={(e) => { setTyped(e.target.value); waiting.current = e.target.value; window.clearTimeout(timer.current); timer.current = window.setTimeout(() => latest.current(), 300); }}
        onBlur={() => { latest.current(); onNaming(false); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); e.currentTarget.blur(); } }} />
    </div>
  );
}

export interface TitleUi {
  /** the Page a name typed in the row names; absent: This Project's, which has its name */
  entryId?: string;
  /** who wrote it, for the by-line, where this way has no Author field of its own above */
  author?: { value: string; set: (v: string) => void };
  /** a name was written: the window reads the Page again */
  onNamed: () => void;
}

export function ExportFormat({ doc, ids, value, onChange, way, project = false, cover, author, heads, title }: {
  /** as read, before her picks; the parts going out (null: all) */
  doc: PubDoc; ids: readonly string[] | null; value: DocFormat; onChange: (next: DocFormat) => void;
  /** a PDF, a web page and an e-book have a plain face of their own, and only the faces that can travel in them are listed; a web page and an e-book have no pages to begin */
  way: Way;
  /** This Project: each Page on fresh paper, and the paper's own rows, which a Page has under Page Settings */
  project?: boolean;
  /** the file's cover, where this way takes one */
  cover?: { value: Cover | null; pick: (c: Cover | null) => void };
  /** who wrote it, where this way says so: filled for her, and hers to type over */
  author?: { value: string; set: (v: string) => void };
  /** a printed book's two running heads, which stand where the one Header field did (This Project's rows; a Page's are under its Page Settings) */
  heads?: Heads;
  /** her Title row */
  title?: TitleUi;
}) {
  const { t } = useDeskLexicon();
  const [faces, setFaces] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);   // the last picture she chose could not be read
  const chooser = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null), door = useRef<HTMLButtonElement>(null);
  const [papers, setPapers] = useState(false);
  const paperList = useRef<HTMLDivElement>(null), paperDoor = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);
  const [typedName, setTypedName] = useState<string | null>(null);
  const [typedTitle, setTypedTitle] = useState<string | null>(null);
  const [naming, setNaming] = useState(false);   // the Title field stays while she is in it, though the Page has its name by then
  const moreRows = useRef<HTMLDivElement>(null);
  const installed = useInstalledFonts();
  const web = way === 'html' || way === 'epub', pdf = way === 'pdf';
  // (with To Read Aloud on, the rows say what goes out: reorg/docFormat.ts)
  const now = formatNow(value.aloud && (way === 'docx' || way === 'pdf') ? formatted(doc, { aloud: true }) : doc, ids, way), lacks = value.face ? ((pdf || web) && !pdfCanSet(value.face) ? value.face : undefined) : now.lacks;
  const pick = (patch: Partial<DocFormat>) => onChange(withFormat(value, patch));
  const face = value.face ? (lacks && pdf ? WORD_FACE : value.face) : now.face, points = value.points ?? (pdf && value.face === 'Courier Prime' ? WORD_POINTS : now.points);   // (Courier picked keeps its 12 in the PDF)
  const names = [...ROSTER.map((f) => f.name), ...(pdf || web ? [] : installed)];
  // each name is drawn in its own letters once the list is asked for, and hers stands in view
  useEffect(() => {
    if (!faces) return;
    ROSTER.forEach((f) => { void ensureFaceLoaded(f.name); });
    const at = list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLElement>('button');
    at?.scrollIntoView({ block: 'nearest' }); at?.focus({ preventScroll: true });
  }, [faces]);
  // the paper's list comes into view in its own column alone (nothing round the window moves), hers in focus
  useEffect(() => {
    if (!papers) return;
    const el = paperList.current, col = el?.closest<HTMLElement>('.wz-export-how');
    el?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    if (el && col) col.scrollTop += Math.max(0, el.getBoundingClientRect().bottom - col.getBoundingClientRect().bottom);
  }, [papers]);
  // (More opens into view in the same way)
  useEffect(() => {
    if (!more) return;
    const el = moreRows.current, col = el?.closest<HTMLElement>('.wz-export-how');
    if (el && col) col.scrollTop += Math.max(0, el.getBoundingClientRect().bottom - col.getBoundingClientRect().bottom);
  }, [more]);
  const shut = () => { setFaces(false); door.current?.focus({ preventScroll: true }); };
  const shutPapers = () => { setPapers(false); paperDoor.current?.focus({ preventScroll: true }); };
  /** A list's own keys: Escape shuts it alone; the arrows walk it, Home and End go to its ends, and a letter to the next name that begins with it (with her computer's own fonts there are hundreds). */
  const inList = (close: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    const letter = e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End' && !letter) return;
    e.preventDefault(); e.stopPropagation();
    const rows = [...e.currentTarget.querySelectorAll<HTMLElement>('button')], at = rows.indexOf(document.activeElement as HTMLElement);
    if (letter) { [...rows.slice(at + 1), ...rows.slice(0, at + 1)].find((r) => (r.textContent ?? '').toLowerCase().startsWith(e.key.toLowerCase()))?.focus(); return; }
    rows[e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  };
  // HER TITLE ROW (reorg/titleFacts.ts): what heads the file. A Title Page or a heading of her own says it, and the row stands aside; nothing does, and it holds the Page's name instead
  const kind = title ? titleKind(doc, ids) : null, lone = isLone(doc), guide = !!paperGuide(chosenParts(doc.parts, ids));
  // (an e-book's pages have no file title over them: its row stands where a heading of the file's is the title)
  const titled = !!kind && kind !== 'covered' && kind !== 'headed' && (kind !== 'unnamed' || !!title?.entryId) && (way !== 'epub' || kind !== 'doc');
  const titleAt = value.titleAt ?? (lone && value.names ? value.names : value.names === 'center' || (guide && !lone) ? 'center' : 'left');
  const titlePts = value.titleSize ?? (guide ? 12 : headingPoints(1));
  const titleSize = (n: number) => pick({ titleSize: Math.max(LEAST, Math.min(MOST, Math.round(n))) });
  const keepTitle = () => { const n = Number((typedTitle ?? '').trim()); if (typedTitle !== null && typedTitle.trim() && Number.isFinite(n) && n >= LEAST && n <= MOST) titleSize(n); setTypedTitle(null); };
  const size = (n: number) => pick({ points: Math.max(LEAST, Math.min(MOST, Math.round(n * 2) / 2)) });
  const keepTyped = () => { const n = Number((typed ?? '').trim().replace(',', '.')); if (typed !== null && typed.trim() && Number.isFinite(n) && n >= LEAST && n <= MOST) size(n); setTyped(null); };
  const seg = (label: DeskTermId, name: string, rows: readonly (readonly [string, DeskTermId, boolean, () => void])[]) => (
    <div className="wz-page-setup-row" data-format-row={name}>
      <span className="wz-page-setup-label">{t(label)}</span>
      <div className="wz-page-setup-seg" role="radiogroup" aria-label={t(label)}>
        {rows.map(([id, word, on, go]) => <button key={id} type="button" role="radio" aria-checked={on} className="wz-page-setup-chip" data-format-pick={id} onClick={go}>{t(word)}</button>)}
      </div>
    </div>
  );
  const align = value.align ?? (way === 'epub' ? null : 'left'), indent = value.paras ? value.paras === 'indent' : now.indent, at = value.names ?? now.names, fresh = value.fresh ?? now.fresh;
  const paper: PageSetup = { ...now.setup, ...value.setup };
  const lay = (patch: Partial<PageSetup>) => pick({ setup: { ...value.setup, ...patch } });
  const stock: Stock = paper.stock ?? 'letter', printed = isBook(stock);
  const sheet = (s: Stock) => <PaperIcon {...paperOf({ stock: s })} />;
  const paperName = (s: Stock) => t(PAPERS.find(([id]) => id === s)![1]);
  const scenes = hasScenes(doc, ids), markWord = (w: DeskTermId | '* * *' | '#') => (w === '* * *' || w === '#' ? w : t(w));
  // her Section names, where any is printed: what the file has until she picks, never under her words' size, 36 at most; a third down only where each begins a new page
  const named = at !== 'none' && hasNames(doc, ids), drops = !web && fresh;
  const lined = !verseAlone(doc, ids), placed = !oneWorkingName(doc);   // (a row that would do nothing does not stand)
  const words = points ?? WORD_POINTS, most = Math.max(NAME_MOST, words);
  const nameShown = value.nameSize ?? (now.name === null ? null : Math.max(now.name, value.points ?? 0));
  const nameFrom = nameShown ?? Math.round(words * (way === 'epub' || doc.title === null ? 2 : 1.5));
  const nameSize = (n: number) => pick({ nameSize: Math.max(words, Math.min(most, Math.round(n))) });
  const keepName = () => { const n = Number((typedName ?? '').trim()); if (typedName !== null && typedName.trim() && Number.isFinite(n) && n >= words && n <= most) nameSize(n); setTypedName(null); };
  const picked = [named && value.nameSize ? String(value.nameSize) : '', named && value.caps ? t('formatCaps') : '', named && drops && value.third ? t('formatThird') : '',
    named && value.opening ? t(value.opening === 'drop' ? 'formatDropCap' : 'formatSmallCaps') : '',
    scenes && value.breaks ? markWord(BREAKS.find(([as]) => as === value.breaks)![1]) : '',
    titled && value.titleSize ? String(value.titleSize) : '', titled && value.byline ? t('formatUnderTitle') : ''].filter(Boolean).join(', ');   // what More says while shut

  return (
    <div className="wz-export-setup" data-export-format="">
      <div className="wz-page-setup">
        {(titled || naming) && (title?.entryId && (kind === 'unnamed' || naming) ? (
          <NameField entryId={title.entryId} onNamed={title.onNamed} onNaming={setNaming} />
        ) : seg('formatTitleRow', 'title', ([['title-left', 'formatLeft', titleAt === 'left', () => pick({ titleAt: 'left' })], ['title-center', 'formatCenter', titleAt === 'center', () => pick({ titleAt: 'center' })], ['title-none', 'formatNone', titleAt === 'none', () => pick({ titleAt: 'none' })]] as const).filter(([id]) => kind !== 'headline' || id !== 'title-none')))}
        {cover && (
          <div className="wz-page-setup-row" data-format-row="cover">
            <span className="wz-page-setup-label">{t('exportCover')}</span>
            <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('exportCover')}>
              <button type="button" role="radio" aria-checked={!cover.value} className="wz-page-setup-chip" data-format-pick="cover-none" onClick={() => { setUnread(false); cover.pick(null); }}>{t('formatNone')}</button>
              <button type="button" role="radio" aria-checked={!!cover.value} className="wz-page-setup-chip wz-export-choosepic" data-format-pick="cover-choose" onClick={() => chooser.current?.click()}><PictureIcon />{t('exportCoverChoose')}</button>
            </div>
            {way === 'pdf' && cover.value && <label className="wz-export-coverfirst" data-format-coverfirst=""><input type="checkbox" checked={value.coverFirst ?? !printed} onChange={(e) => pick({ coverFirst: e.target.checked })} /><span>{t('exportCoverFirst')}</span></label>}
            <input ref={chooser} type="file" accept="image/jpeg,image/png" hidden data-export-cover-file=""
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void readCover(f).then((c) => { setUnread(!c); if (c) cover.pick(c); }); }} />
          </div>
        )}
        {cover && unread && <p className="wz-export-note" data-format-unread="">{t('inkPictureFailed')}</p>}
        {author && (
          <div className="wz-page-setup-row" data-format-row="author">
            <label className="wz-page-setup-label" htmlFor="wz-export-author">{t('exportAuthor')}</label>
            <input data-curls="" id="wz-export-author" type="text" autoComplete="off" spellCheck={false} className="wz-page-setup-text wz-export-author" data-export-author="" value={author.value} onChange={(e) => author.set(e.target.value)} />
          </div>
        )}
        <div className="wz-page-setup-row" data-format-row="face">
          <span className="wz-page-setup-label">{t('exportSubFont')}</span>
          <button ref={door} type="button" className="wz-export-btn wz-export-face" data-format-face="" aria-haspopup="listbox" aria-expanded={faces} style={face ? { fontFamily: stackOf(face) } : undefined} onClick={() => setFaces((v) => !v)}>
            <span>{face ?? t(way === 'epub' ? 'formatReaders' : 'formatMixed')}</span><i aria-hidden="true">▾</i>
          </button>
        </div>
        {faces && (
          <div ref={list} className="wz-export-faces" role="listbox" aria-label={t('exportSubFont')} data-format-faces="" onKeyDown={inList(shut)}>
            {names.map((n) => (
              <button key={n} type="button" role="option" aria-selected={face === n} data-format-pick={n} style={{ fontFamily: stackOf(n) }} onClick={() => { void ensureFaceLoaded(n); pick({ face: n }); shut(); }}>{n}</button>
            ))}
          </div>
        )}
        {lacks && <p className="wz-export-note" data-format-lacks="">{t(pdf ? 'formatStandIn' : 'formatOnlyHere').replace('{face}', lacks)}</p>}
        <div className="wz-page-setup-row" data-format-row="size">
          <label className="wz-page-setup-label" htmlFor="wz-export-size">{t('formatSize')}</label>
          <button type="button" className="wz-export-icon" data-format-size="down" aria-label={t('formatSmaller')} title={t('formatSmaller')} disabled={(points ?? WORD_POINTS) <= LEAST} onClick={() => size((points ?? WORD_POINTS) - 1)}>−</button>
          <input id="wz-export-size" type="text" inputMode="decimal" autoComplete="off" className="wz-export-size" value={typed ?? (points === null ? '' : String(points))} placeholder={points === null ? '–' : undefined}
            onChange={(e) => setTyped(e.target.value)} onBlur={keepTyped} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); keepTyped(); } }} />
          <button type="button" className="wz-export-icon" data-format-size="up" aria-label={t('formatLarger')} title={t('formatLarger')} disabled={(points ?? WORD_POINTS) >= MOST} onClick={() => size((points ?? WORD_POINTS) + 1)}>+</button>
        </div>
        {lined && seg('formatAlign', 'align', [['left', 'formatLeft', align === 'left', () => pick({ align: 'left' })], ['justify', 'formatJustified', align === 'justify', () => pick({ align: 'justify' })]])}
        {lined && seg('formatParas', 'paras', [['space', 'formatSpace', !indent, () => pick({ paras: 'space' })], ['indent', 'formatIndent', indent, () => pick({ paras: 'indent' })]])}
        {placed && !(lone && titled) && seg(project ? 'formatNamesProject' : 'formatNames', 'names', [['left', 'formatLeft', at === 'left', () => pick({ names: 'left' })], ['center', 'formatCenter', at === 'center', () => pick({ names: 'center' })], ['none', 'formatNone', at === 'none', () => pick({ names: 'none' })]])}
        {!web && (
          <div className="wz-page-setup-row" data-format-row="fresh">
            <AppSwitch name="formatFresh" label={t(project ? 'formatFreshProject' : 'formatFresh')} labelClass="wz-page-setup-label" on={fresh} onPick={(on) => pick({ fresh: on })} />
          </div>
        )}
        {!web && (
          <div className="wz-page-setup-row" data-format-row="paper">
            <span className="wz-page-setup-label">{t('formatPaper')}</span>
            <button ref={paperDoor} type="button" className="wz-export-btn wz-export-face wz-export-paper" data-format-paper="" data-stock={stock} aria-haspopup="listbox" aria-expanded={papers} onClick={() => setPapers((v) => !v)}>
              {sheet(stock)}<span>{paperName(stock)}</span><i aria-hidden="true">▾</i>
            </button>
            {printed && <span className="wz-export-note" data-format-printed="">{t('exportForPrint')}</span>}
          </div>
        )}
        {!web && papers && (
          <div ref={paperList} className="wz-export-faces wz-export-papers" role="listbox" aria-label={t('formatPaper')} data-format-papers="" onKeyDown={inList(shutPapers)}>
            {PAPERS.map(([s]) => (
              <button key={s} type="button" role="option" aria-selected={stock === s} data-format-pick={s} onClick={() => { lay({ stock: s }); shutPapers(); }}>{sheet(s)}{paperName(s)}</button>
            ))}
          </div>
        )}
        {project && !web && (
          <>
            {/* (a printed book has margins of its own until she picks: none of the three is lit) */}
            {seg('pageSetupMargins', 'margins', (['normal', 'narrow', 'wide'] as const).map((m) => [m, m === 'normal' ? 'pageSetupMarginsNormal' : m === 'narrow' ? 'pageSetupMarginsNarrow' : 'pageSetupMarginsWide', paper.margins === m && (!printed || !!value.setup?.margins || m !== 'normal'), () => lay({ margins: m })] as const))}
            <div className="wz-page-setup-row" data-format-row="lines">
              <label className="wz-page-setup-label" htmlFor="wz-export-lines">{t('pageSetupLineSpacing')}</label>
              <input id="wz-export-lines" className="wz-page-setup-range" type="range" min="1" max="2.2" step="0.1" value={paper.lineSpacing} onChange={(e) => lay({ lineSpacing: Number(e.target.value) })} />
              <span className="wz-page-setup-value">{paper.lineSpacing.toFixed(1)}</span>
            </div>
            <div className="wz-page-setup-row" data-format-row="numbers">
              <AppSwitch name="formatNumbers" label={t('pageSetupNumbers')} labelClass="wz-page-setup-label" on={paper.pageNumbers.on} onPick={(on) => lay({ pageNumbers: { ...paper.pageNumbers, on } })} />
            </div>
            {!paper.pageNumbers.on && chosenParts(doc.parts, ids).some((p) => p.toc) && <span className="wz-export-note" data-format-contents="">{t('exportContentsNumbers')}</span>}
            {paper.pageNumbers.on && (
              <div className="wz-page-setup-seg wz-page-setup-seg--wrap" role="radiogroup" aria-label={t('pageSetupNumbers')}>
                {(['bottom-center', 'bottom-right', 'top-right'] as const).map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={paper.pageNumbers.placement === p} className="wz-page-setup-chip" data-format-pick={p} onClick={() => lay({ pageNumbers: { on: true, placement: p } })}>
                    {t(p === 'bottom-center' ? 'pageSetupNumbersPlacementBottomCenter' : p === 'bottom-right' ? 'pageSetupNumbersPlacementBottomRight' : 'pageSetupNumbersPlacementTopRight')}
                  </button>
                ))}
              </div>
            )}
            {(['headers', 'footers'] as const).map((k) => (
              <div key={k} data-format-row={k}>
                <div className="wz-page-setup-row"><AppSwitch name={`format-${k}`} label={t(k === 'headers' ? 'pageSetupHeaders' : 'pageSetupFooters')} labelClass="wz-page-setup-label" on={paper[k].on} onPick={(on) => lay({ [k]: { ...paper[k], on } })} /></div>
                {paper[k].on && (k === 'headers' && printed && heads ? <BookHeads {...heads} /> : <input className="wz-page-setup-text" type="text" value={paper[k].text} aria-label={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')} placeholder={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')} onChange={(e) => lay({ [k]: { on: true, text: e.target.value } })} />)}
              </div>
            ))}
          </>
        )}
        {(scenes || named || titled) && (
          <button type="button" className="wz-export-btn wz-export-face wz-export-more" data-format-more="" aria-expanded={more} onClick={() => setMore((v) => !v)}>
            <span>{t('formatMore')}</span>{picked && <em data-format-more-said="">{picked}</em>}<i aria-hidden="true">{more ? '▴' : '▾'}</i>
          </button>
        )}
        {(scenes || named || titled) && more && (
          <div ref={moreRows} data-format-more-rows="">
            {titled && (
              <>
                <div className="wz-page-setup-row wz-export-more-head" data-format-row="title-head"><span className="wz-export-lab">{t('formatTitleRow')}</span></div>
                <div className="wz-page-setup-row" data-format-row="title-size">
                  <label className="wz-page-setup-label" htmlFor="wz-export-title-size">{t('formatSize')}</label>
                  <button type="button" className="wz-export-icon" data-format-title-size="down" aria-label={t('formatSmaller')} title={t('formatSmaller')} disabled={titlePts <= LEAST} onClick={() => titleSize(titlePts - 1)}>−</button>
                  <input id="wz-export-title-size" type="text" inputMode="numeric" autoComplete="off" className="wz-export-size" value={typedTitle ?? String(titlePts)}
                    onChange={(e) => setTypedTitle(e.target.value)} onBlur={keepTitle} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); keepTitle(); } }} />
                  <button type="button" className="wz-export-icon" data-format-title-size="up" aria-label={t('formatLarger')} title={t('formatLarger')} disabled={titlePts >= MOST} onClick={() => titleSize(titlePts + 1)}>+</button>
                </div>
                {title?.author && (
                  <div className="wz-page-setup-row" data-format-row="author">
                    <label className="wz-page-setup-label" htmlFor="wz-export-author">{t('exportAuthor')}</label>
                    <input data-curls="" id="wz-export-author" type="text" autoComplete="off" spellCheck={false} className="wz-page-setup-text wz-export-author" data-export-author="" value={title.author.value} onChange={(e) => title.author!.set(e.target.value)} />
                  </div>
                )}
                <div className="wz-page-setup-row" data-format-row="byline">
                  <AppSwitch name="formatUnderTitle" label={t('formatUnderTitle')} labelClass="wz-page-setup-label" on={!!value.byline} onPick={(on) => pick({ byline: on || undefined })} />
                </div>
              </>
            )}
            {named && (
              <>
                {!(lone && titled) && <div className="wz-page-setup-row wz-export-more-head" data-format-row="names-head"><span className="wz-export-lab">{t(project ? 'formatNamesProject' : 'formatNames')}</span></div>}
                {!(lone && titled) && <div className="wz-page-setup-row" data-format-row="name-size">
                  <label className="wz-page-setup-label" htmlFor="wz-export-name-size">{t('formatSize')}</label>
                  <button type="button" className="wz-export-icon" data-format-name-size="down" aria-label={t('formatSmaller')} title={t('formatSmaller')} disabled={nameFrom <= words} onClick={() => nameSize(nameFrom - 1)}>−</button>
                  <input id="wz-export-name-size" type="text" inputMode="numeric" autoComplete="off" className="wz-export-size" value={typedName ?? (nameShown === null ? '' : String(nameShown))} placeholder={nameShown === null ? '–' : undefined}
                    onChange={(e) => setTypedName(e.target.value)} onBlur={keepName} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); keepName(); } }} />
                  <button type="button" className="wz-export-icon" data-format-name-size="up" aria-label={t('formatLarger')} title={t('formatLarger')} disabled={nameFrom >= most} onClick={() => nameSize(nameFrom + 1)}>+</button>
                </div>}
                <div className="wz-page-setup-row" data-format-row="caps">
                  <AppSwitch name="formatCaps" label={t('formatCaps')} labelClass="wz-page-setup-label" on={!!value.caps} onPick={(on) => pick({ caps: on || undefined })} />
                </div>
                {drops && (
                  <div className="wz-page-setup-row" data-format-row="third">
                    <AppSwitch name="formatThird" label={t('formatThird')} labelClass="wz-page-setup-label" on={!!value.third} onPick={(on) => pick({ third: on || undefined })} />
                  </div>
                )}
                <div className="wz-page-setup-row" data-format-row="openings">
                  <span className="wz-page-setup-label">{t('formatOpenings')}</span>
                  <div className="wz-page-setup-seg wz-page-setup-seg--wrap" role="radiogroup" aria-label={t('formatOpenings')}>
                    {OPENINGS.map(([as, word]) => <button key={word} type="button" role="radio" aria-checked={value.opening === as} className="wz-page-setup-chip" data-format-pick={as ?? 'plain'} onClick={() => pick({ opening: as })}>{t(word)}</button>)}
                  </div>
                </div>
              </>
            )}
            {scenes && (
              <div className="wz-page-setup-row" data-format-row="breaks">
                <span className="wz-page-setup-label">{t('formatBreaks')}</span>
                <div className="wz-page-setup-seg wz-page-setup-seg--wrap" role="radiogroup" aria-label={t('formatBreaks')}>
                  {BREAKS.map(([as, word]) => <button key={as ?? 'written'} type="button" role="radio" aria-checked={value.breaks === as} className="wz-page-setup-chip" data-format-pick={as ?? 'written'} onClick={() => pick({ breaks: as })}>{markWord(word)}</button>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="wz-export-row wz-export-format-foot">
        <span className="wz-export-note" data-format-note="">{t(project ? 'formatNote' : 'formatKept')}</span>
        {isFormatted(value) && <button type="button" className="wz-export-btn" data-format-back="" onClick={() => onChange({ ...(value.sceneNumbers ? { sceneNumbers: value.sceneNumbers } : {}), ...(value.coverFirst === undefined ? {} : { coverFirst: value.coverFirst }), ...(value.aloud ? { aloud: value.aloud } : {}) })}>{t('formatBack')}</button>}
      </div>
    </div>
  );
}
