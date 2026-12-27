// THE WHOLE DOCUMENT, SET AS SHE WANTS IT (Nick, Dec 25, 10:12 pm). One group in the Export window, in this Page's and in This Project's: the font and its size, both edges or one, first lines, the Sections' names, a new page for each. It
// is laid over the whole file (reorg/docFormat.ts) and nothing of it is written on a Page; This Page's picks are kept with it (reorg/exportMemory.ts), This Project's go with the window. A row shows what the document has until she picks; one press puts all of it back. The paper is one of them, in Word and the PDF:
// a list, Letter, A4 and a printed book's three sizes (Fable, Dec 26). Under one shut line, More, what most files never need: her Sections' names (their size, capitals, a third down their page) and how the breaks between her scenes are printed, where she has any; the line says what is picked there.
// An e-book's cover and its author (Fable, Dec 26; reorg/bookCover.ts) stand first in the group: the book's own, not its setting, so the press that puts the setting back leaves them.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { ROSTER, deviceFace, ensureFaceLoaded, faceStack, storedFaceFor } from '../store/fontRoster';
import { useInstalledFonts } from '../store/installedFonts';
import { WORD_FACE, WORD_POINTS, paperOf } from '../store/pageGeometry';
import { pdfCanSet } from '../store/pdfFaces';
import { isBook, type PageSetup, type Stock } from '../store/proseDoc';
import { readCover, type Cover } from './bookCover';
import { PaperIcon, PictureIcon } from './exportArt';
import { AppSwitch } from '../components/settings/Seg';
import { formatNow, hasNames, hasScenes, isFormatted, oneWorkingName, verseAlone, withFormat, type DocFormat, type Way } from './docFormat';
import type { SceneAs } from '../store/markRuns';
import type { PubDoc } from './publishing';
import { chosenParts } from './publishingText';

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

export function ExportFormat({ doc, ids, value, onChange, way, project = false, cover, author, heads }: {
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
  const moreRows = useRef<HTMLDivElement>(null);
  const installed = useInstalledFonts();
  const web = way === 'html' || way === 'epub', pdf = way === 'pdf';
  const now = formatNow(doc, ids, way), lacks = value.face ? ((pdf || web) && !pdfCanSet(value.face) ? value.face : undefined) : now.lacks;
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
    scenes && value.breaks ? markWord(BREAKS.find(([as]) => as === value.breaks)![1]) : ''].filter(Boolean).join(', ');   // what More says while shut

  return (
    <div className="wz-export-setup" data-export-format="">
      <div className="wz-page-setup">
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
        {placed && seg(project ? 'formatNamesProject' : 'formatNames', 'names', [['left', 'formatLeft', at === 'left', () => pick({ names: 'left' })], ['center', 'formatCenter', at === 'center', () => pick({ names: 'center' })], ['none', 'formatNone', at === 'none', () => pick({ names: 'none' })]])}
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
        {(scenes || named) && (
          <button type="button" className="wz-export-btn wz-export-face wz-export-more" data-format-more="" aria-expanded={more} onClick={() => setMore((v) => !v)}>
            <span>{t('formatMore')}</span>{picked && <em data-format-more-said="">{picked}</em>}<i aria-hidden="true">{more ? '▴' : '▾'}</i>
          </button>
        )}
        {(scenes || named) && more && (
          <div ref={moreRows} data-format-more-rows="">
            {named && (
              <>
                <div className="wz-page-setup-row" data-format-row="names-head"><span className="wz-page-setup-label">{t(project ? 'formatNamesProject' : 'formatNames')}</span></div>
                <div className="wz-page-setup-row" data-format-row="name-size">
                  <label className="wz-page-setup-label" htmlFor="wz-export-name-size">{t('formatSize')}</label>
                  <button type="button" className="wz-export-icon" data-format-name-size="down" aria-label={t('formatSmaller')} title={t('formatSmaller')} disabled={nameFrom <= words} onClick={() => nameSize(nameFrom - 1)}>−</button>
                  <input id="wz-export-name-size" type="text" inputMode="numeric" autoComplete="off" className="wz-export-size" value={typedName ?? (nameShown === null ? '' : String(nameShown))} placeholder={nameShown === null ? '–' : undefined}
                    onChange={(e) => setTypedName(e.target.value)} onBlur={keepName} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); keepName(); } }} />
                  <button type="button" className="wz-export-icon" data-format-name-size="up" aria-label={t('formatLarger')} title={t('formatLarger')} disabled={nameFrom >= most} onClick={() => nameSize(nameFrom + 1)}>+</button>
                </div>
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
        {isFormatted(value) && <button type="button" className="wz-export-btn" data-format-back="" onClick={() => onChange({ ...(value.sceneNumbers ? { sceneNumbers: value.sceneNumbers } : {}), ...(value.coverFirst === undefined ? {} : { coverFirst: value.coverFirst }) })}>{t('formatBack')}</button>}
      </div>
    </div>
  );
}
