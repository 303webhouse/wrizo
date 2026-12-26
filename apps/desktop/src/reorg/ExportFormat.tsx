// THE WHOLE DOCUMENT, SET AS SHE WANTS IT (Nick, Dec 25, 10:12 pm). One group in the Export window, in this Page's and in This Project's: the font and its size, both edges or one, first lines, the Sections' names, a new page for each. It
// is laid over the whole file (reorg/docFormat.ts) and nothing of it is written to a Page or kept. A row shows what the document has until she picks; one press puts all of it back. The paper (Letter or A4) is one of them, in Word and the PDF.
// An e-book's cover and its author (Fable, Dec 26; reorg/bookCover.ts) stand first in the group: the book's own, not its setting, so the press that puts the setting back leaves them.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { ROSTER, deviceFace, ensureFaceLoaded, faceStack, storedFaceFor } from '../store/fontRoster';
import { useInstalledFonts } from '../store/installedFonts';
import { WORD_FACE, WORD_POINTS } from '../store/pageGeometry';
import { pdfCanSet } from '../store/pdfFaces';
import type { PageSetup } from '../store/proseDoc';
import { readCover, type Cover } from './bookCover';
import { PictureIcon } from './exportArt';
import { AppSwitch } from '../components/settings/Seg';
import { formatNow, isFormatted, withFormat, type DocFormat, type Way } from './docFormat';
import type { PubDoc } from './publishing';

const LEAST = 6, MOST = 72;
const stackOf = (name: string): string | undefined => { const f = ROSTER.find((x) => x.name === name); return faceStack(f ? storedFaceFor(f) : deviceFace(name)); };

export function ExportFormat({ doc, ids, value, onChange, way, project = false, cover, author }: {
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
}) {
  const { t } = useDeskLexicon();
  const [faces, setFaces] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);   // the last picture she chose could not be read
  const chooser = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null), door = useRef<HTMLButtonElement>(null);
  const installed = useInstalledFonts();
  const web = way === 'html' || way === 'epub', pdf = way === 'pdf';
  const now = formatNow(doc, ids, way), lacks = value.face ? ((pdf || web) && !pdfCanSet(value.face) ? value.face : undefined) : now.lacks;
  const pick = (patch: Partial<DocFormat>) => onChange(withFormat(value, patch));
  const face = value.face ? (lacks && pdf ? WORD_FACE : value.face) : now.face, points = value.points ?? now.points;
  const names = [...ROSTER.map((f) => f.name), ...(pdf || web ? [] : installed)];
  // each name is drawn in its own letters once the list is asked for, and hers stands in view
  useEffect(() => {
    if (!faces) return;
    ROSTER.forEach((f) => { void ensureFaceLoaded(f.name); });
    const at = list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLElement>('button');
    at?.scrollIntoView({ block: 'nearest' }); at?.focus({ preventScroll: true });
  }, [faces]);
  const shut = () => { setFaces(false); door.current?.focus({ preventScroll: true }); };
  const onList = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); e.stopPropagation();
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('button') ?? [])], at = rows.indexOf(document.activeElement as HTMLElement);
    rows[Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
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
  const align = value.align ?? (way === 'epub' ? null : 'left'), indent = value.paras ? value.paras === 'indent' : now.indent, at = value.names ?? 'left', fresh = value.fresh ?? now.fresh;
  const paper: PageSetup = { ...now.setup, ...value.setup };
  const lay = (patch: Partial<PageSetup>) => pick({ setup: { ...value.setup, ...patch } });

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
            <input ref={chooser} type="file" accept="image/jpeg,image/png" hidden data-export-cover-file=""
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void readCover(f).then((c) => { setUnread(!c); if (c) cover.pick(c); }); }} />
          </div>
        )}
        {cover && unread && <p className="wz-export-note" data-format-unread="">{t('inkPictureFailed')}</p>}
        {author && (
          <div className="wz-page-setup-row" data-format-row="author">
            <label className="wz-page-setup-label" htmlFor="wz-export-author">{t('exportAuthor')}</label>
            <input id="wz-export-author" type="text" autoComplete="off" spellCheck={false} className="wz-page-setup-text wz-export-author" data-export-author="" value={author.value} onChange={(e) => author.set(e.target.value)} />
          </div>
        )}
        <div className="wz-page-setup-row" data-format-row="face">
          <span className="wz-page-setup-label">{t('exportSubFont')}</span>
          <button ref={door} type="button" className="wz-export-btn wz-export-face" data-format-face="" aria-haspopup="listbox" aria-expanded={faces} style={face ? { fontFamily: stackOf(face) } : undefined} onClick={() => setFaces((v) => !v)}>
            <span>{face ?? t(way === 'epub' ? 'formatReaders' : 'formatMixed')}</span><i aria-hidden="true">▾</i>
          </button>
        </div>
        {faces && (
          <div ref={list} className="wz-export-faces" role="listbox" aria-label={t('exportSubFont')} data-format-faces="" onKeyDown={onList}>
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
        {seg('formatAlign', 'align', [['left', 'formatLeft', align === 'left', () => pick({ align: 'left' })], ['justify', 'formatJustified', align === 'justify', () => pick({ align: 'justify' })]])}
        {seg('formatParas', 'paras', [['space', 'formatSpace', !indent, () => pick({ paras: 'space' })], ['indent', 'formatIndent', indent, () => pick({ paras: 'indent' })]])}
        {seg(project ? 'formatNamesProject' : 'formatNames', 'names', [['left', 'formatLeft', at === 'left', () => pick({ names: 'left' })], ['center', 'formatCenter', at === 'center', () => pick({ names: 'center' })], ['none', 'formatNone', at === 'none', () => pick({ names: 'none' })]])}
        {!web && (
          <div className="wz-page-setup-row" data-format-row="fresh">
            <AppSwitch name="formatFresh" label={t(project ? 'formatFreshProject' : 'formatFresh')} labelClass="wz-page-setup-label" on={fresh} onPick={(on) => pick({ fresh: on })} />
          </div>
        )}
        {!web && seg('formatPaper', 'paper', [['letter', 'formatLetter', paper.stock !== 'a4', () => lay({ stock: 'letter' })], ['a4', 'formatA4', paper.stock === 'a4', () => lay({ stock: 'a4' })]])}
        {project && !web && (
          <>
            {seg('pageSetupMargins', 'margins', (['normal', 'narrow', 'wide'] as const).map((m) => [m, m === 'normal' ? 'pageSetupMarginsNormal' : m === 'narrow' ? 'pageSetupMarginsNarrow' : 'pageSetupMarginsWide', paper.margins === m, () => lay({ margins: m })] as const))}
            <div className="wz-page-setup-row" data-format-row="lines">
              <label className="wz-page-setup-label" htmlFor="wz-export-lines">{t('pageSetupLineSpacing')}</label>
              <input id="wz-export-lines" className="wz-page-setup-range" type="range" min="1" max="2.2" step="0.1" value={paper.lineSpacing} onChange={(e) => lay({ lineSpacing: Number(e.target.value) })} />
              <span className="wz-page-setup-value">{paper.lineSpacing.toFixed(1)}</span>
            </div>
            <div className="wz-page-setup-row" data-format-row="numbers">
              <AppSwitch name="formatNumbers" label={t('pageSetupNumbers')} labelClass="wz-page-setup-label" on={paper.pageNumbers.on} onPick={(on) => lay({ pageNumbers: { ...paper.pageNumbers, on } })} />
            </div>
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
                {paper[k].on && <input className="wz-page-setup-text" type="text" value={paper[k].text} aria-label={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')} placeholder={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')} onChange={(e) => lay({ [k]: { on: true, text: e.target.value } })} />}
              </div>
            ))}
          </>
        )}
      </div>
      <div className="wz-export-row wz-export-format-foot">
        <span className="wz-export-note" data-format-note="">{t('formatNote')}</span>
        {isFormatted(value) && <button type="button" className="wz-export-btn" data-format-back="" onClick={() => onChange({})}>{t('formatBack')}</button>}
      </div>
    </div>
  );
}
