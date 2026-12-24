// THE EXPORT WINDOW, its first slice (Fable, Dec 23; the Wrizors' export-01 and the rulings of Dec 21): a window over the app with her ways out, what goes out and how, the file's own first page, and one button.
// Nothing under it moves or unmounts: it closes to the same page, mode, caret and scroll. Its settings are the Text tab's own Page Settings (components/cascade/PagePanel.tsx PageSetupZone, the same writes), so the
// page and the file cannot disagree. The files are written by the writers the Publish sheet already uses (reorg/publishing.ts); the ticks of what goes out are that sheet's (publishPick.ts). Machina first.
import { useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe, getJournalEntry } from '../store/persistence';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { AppSwitch } from '../components/settings/Seg';
import { getPageBreaks, subscribePageBreaks } from '../store/pageBreaks';
import { ExportAttach } from './ExportAttach';
import { fillPictures } from '../store/figureArt';
import { jpegUrl } from '../store/figureOut';
import { publicationText } from './publishingText';
import { readPublication, publicationSignature, publicationPlan, publicationAttach, publicationPages, publicationFacts, downloadWord, downloadProsePdf, downloadPublication } from './publishing';
import { attachedOf, includePlanOf, setDocSetting } from './docSettings';
import { attachedNow, closePick, includePlanNow, openPick, picking, pickOff, setIncludePlan, setPickOff, togglePick, useAttached, useIncludePlan, usePickOff } from './publishPick';
import { exportMemoryOf, rememberExport, fileNameBase, type WayOut } from './exportMemory';
import { beforeExport } from './beforeExportRules';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';

type Way = 'docx' | 'pdf' | 'html' | 'md' | 'txt';
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'docx', ext: '.docx', name: 'exportWord', for: 'exportWordFor', go: 'exportGoDocx' },
  { id: 'pdf', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'html', ext: '.html', name: 'exportWeb', for: 'exportWebFor', go: 'exportGoHtml' },
  { id: 'md', ext: '.md', name: 'exportMd', for: 'exportMdFor', go: 'exportGoMd' },
  { id: 'txt', ext: '.txt', name: 'exportTxt', for: 'exportTxtFor', go: 'exportGoTxt' },
];
const isWay = (v: WayOut | undefined): v is Way => WAYS.some((w) => w.id === v);
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const stop = (e: SyntheticEvent) => e.stopPropagation();
const SHEETFUL = 6000;   // characters: more than one drawn sheet ever shows

/** One laid page as the PDF holds it: each run at its own place on a 612 x 792 sheet. */
function PdfSheet({ page }: { page: PdfPage }) {
  return (
    <svg className="wz-export-sheet" data-export-sheet="pdf" viewBox="0 0 612 792" role="img" aria-hidden="true">
      <rect width="612" height="792" fill="#fbfbf8" />
      {/* a run's first font says its face, two to a face (store/prosePdf.ts): plain, bold, italic, both */}
      {page.runs.map((r, i) => { const face = Math.floor((r.fonts?.[0] ?? 0) / 2); return <text key={i} x={r.x} y={792 - r.y} fontSize={r.size ?? 12} fontWeight={face % 2 ? 700 : 400} fontStyle={face > 1 ? 'italic' : 'normal'} xmlSpace="preserve">{r.text}</text>; })}
      {page.images?.map((im, i) => <image key={`i${i}`} x={im.x} y={792 - im.y - im.h} width={im.w} height={im.h} href={jpegUrl(im.jpeg)} />)}
      {page.rules.map((r, i) => <line key={`r${i}`} x1={r.x1} x2={r.x2} y1={792 - r.y} y2={792 - r.y} />)}
    </svg>
  );
}

export function ExportWindow({ entryId, onClose }: { entryId: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const sig = useSyncExternalStore(subscribe, () => publicationSignature(entryId));
  const [wrote, bump] = useReducer((n: number) => n + 1, 0);   // a setting or the name changed here
  const doc = useMemo(() => readPublication(entryId), [entryId, sig, wrote]);   // eslint-disable-line react-hooks/exhaustive-deps
  const off = usePickOff(entryId);
  const plan = useIncludePlan(entryId);
  const breaks = useSyncExternalStore(subscribePageBreaks, getPageBreaks);   // the count at the page's foot, which is the Word file's
  const attached = useAttached(entryId);
  const [way, setWay] = useState<Way>(() => { const last = exportMemoryOf(entryId).last; return isWay(last) ? last : 'docx'; });
  const [name, setName] = useState(() => exportMemoryOf(entryId).name ?? '');
  const [applyAll, setApplyAll] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [pages, setPages] = useState<PdfPage[] | null>(null);
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mine = !picking(entryId);   // opened over the Publish sheet, her ticks there are these ticks
    if (mine) openPick(entryId, includePlanOf(entryId), attachedOf(entryId));
    const was = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => { if (mine) closePick(entryId); if (was && was.isConnected) was.focus({ preventScroll: true }); };
  }, [entryId]);

  const many = !!doc && doc.parts.length > 1;
  const chosen = doc ? doc.parts.filter((p) => !off.has(p.id)) : [];
  const ids = many ? chosen.map((p) => p.id) : null;
  const planNow = () => (includePlanNow(entryId) ? publicationPlan(entryId, t('reorgBackPlan'), t('reorgUntitled')) : null);
  const attachNow = () => publicationAttach(entryId, t('drawerLinks'), t('reorgUntitled'), attachedNow(entryId));
  // the PDF's own pages, laid again when what goes out or how changes (never on a key on her page: the window covers it)
  const offKey = [...off].join(' '), attachKey = [...attached].join(' ');
  useEffect(() => {
    let live = true;
    if (way !== 'pdf' || !doc) { setPages(null); return undefined; }
    const off2 = pickOff(entryId);
    void publicationPages(doc, doc.parts.length > 1 ? doc.parts.filter((p) => !off2.has(p.id)).map((p) => p.id) : null, planNow(), attachNow())
      .then((p) => { if (live) { setPages(Array.isArray(p) ? p : null); setAt(0); } });
    return () => { live = false; };
  }, [way, doc, offKey, plan, attachKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  // the other four ways show the file's own beginning, by the writer the file is made by (Word takes the web page's words, laid the same): its title, the Plan if it goes, the first Section under its name. Cut after a sheetful, so a long Section draws no more than that.
  const opens = useMemo(() => {
    if (!doc || way === 'pdf') return '';
    const off2 = pickOff(entryId), one = doc.parts.filter((p) => !off2.has(p.id)).slice(0, 1);
    const web = way === 'docx' || way === 'html';
    const text = publicationText(doc.title, one, web ? 'html' : way, null, planNow()).content;
    const end = web ? text.indexOf('</p>', SHEETFUL) : -1;
    return web ? (end < 0 ? text : text.slice(0, end + 4)) : text.slice(0, SHEETFUL);
  }, [way, doc, offKey, plan]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fillPictures(ref.current); }, [opens]);   // the pictures in the beginning shown

  if (!doc) return null;
  const facts = publicationFacts(entryId);
  const before = beforeExport(facts, off, attached.size);
  const flags = before.notes.length;
  const words = chosen.reduce((n, p) => n + p.words, 0);
  const own = doc.name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  // the head's page count: the PDF's own pages; for Word the count at the page's foot, said only while everything goes out and nothing is added
  const count = way === 'pdf' ? pages?.length ?? 0 : way === 'docx' && breaks.version > 0 && breaks.id === entryId && chosen.length === doc.parts.length && !plan && !attached.size ? breaks.total : 0;

  const run = async (w: Way) => {
    if (before.blocked) return;
    const typed = name.trim();
    const named = typed ? fileNameBase(typed, own, typed) : undefined;
    let done: boolean | { missing: string[] };
    if (w === 'docx') done = await downloadWord(doc, ids, planNow(), attachNow(), named);
    else if (w === 'pdf') { const r = await downloadProsePdf(doc, ids, planNow(), attachNow(), named); done = typeof r === 'string' ? r === 'ok' : r; }
    else done = await downloadPublication(doc, w, ids, planNow(), attachNow(), named);
    if (typeof done === 'object') { setSaid(t('publishPdfMissing').replace('{letters}', () => (done as { missing: string[] }).missing.slice(0, 12).join(' '))); return; }
    if (done) rememberExport(entryId, { last: w }, own);
    setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
  };
  const keepName = () => { rememberExport(entryId, { name }, own); };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const typing = tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text' || tag === 'TEXTAREA';
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') {   // it goes round inside the window, as in the app's other windows, never to the page under it
      const stops = Array.from(ref.current?.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex="0"]') ?? []).filter((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0 && el.getClientRects().length > 0);
      const at = document.activeElement, from = stops[0], to = stops[stops.length - 1];
      if (from && to && (e.shiftKey ? at === from || at === ref.current : at === to)) { e.preventDefault(); (e.shiftKey ? to : from).focus(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); setWay(WAYS[Number(e.key) - 1].id); setSaid(null); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };
  const entry = getJournalEntry(entryId)!;
  const first = chosen[0] ?? doc.parts[0];

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        <header className="wz-export-head">
          <button type="button" className="wz-export-icon" data-export-back="" aria-label={t('reorgPubBack')} title={t('reorgPubBack')} onClick={onClose}>
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6.5 3.5L3 7l3.5 3.5M3 7h6.5a3.5 3.5 0 0 1 0 7" /></svg>
          </button>
          <span className="wz-export-title">{t('exportTitle')}</span><span aria-hidden="true">·</span><b data-export-doc="">{own || t('reorgUntitled')}</b>
          <span className="wz-export-sum" data-export-sum="">{fill(t(count ? 'exportPagesWords' : 'exportWords'), { p: count, w: words.toLocaleString('en-US') })}</span>
          <span className="wz-export-keys">{t('exportKeys')}</span>
          <button type="button" className="wz-export-icon" data-export-close="" aria-label={t('exportClose')} title={t('exportClose')} onClick={onClose}>×</button>
        </header>
        <div className="wz-export-cols">
          <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
            <h3>{t('exportWaysOut')}</h3>
            <div className="wz-export-cards">
              {WAYS.map((w, i) => (
                <div key={w.id} className={`wz-export-card${way === w.id ? ' is-on' : ''}`} data-export-way={w.id}>
                  <button type="button" className="wz-export-pick" aria-pressed={way === w.id} onClick={() => { setWay(w.id); setSaid(null); }}>
                    <span className="wz-export-doc" aria-hidden="true">{w.ext.slice(1).toUpperCase()}</span>
                    <span className="wz-export-name">{t(w.name)} <i>{w.ext}</i></span>
                    <span className="wz-export-for">{t(w.for)}</span>
                  </button>
                  <span className="wz-export-num" aria-hidden="true">{i + 1}</span>
                  {!before.blocked && <button type="button" className="wz-export-icon wz-export-quick" data-export-quick={w.id} aria-label={t(w.go)} title={t(w.go)} onClick={() => { setWay(w.id); void run(w.id); }}>↓</button>}
                </div>
              ))}
            </div>
          </section>
          <section className="wz-export-how" data-drawn="">
            {many && (
              <>
                <h3>{t('exportWhat')} <span data-export-count="">{fill(t('exportSectionsOf'), { n: chosen.length, m: doc.parts.length })}</span></h3>
                <ul className="wz-export-parts">
                  {doc.parts.map((p) => (
                    <li key={p.id}><label data-export-part={p.id}><input type="checkbox" checked={!off.has(p.id)} onChange={() => { togglePick(entryId, p.id); setSaid(null); }} /><span>{p.heading || t('reorgUntitled')}</span></label></li>
                  ))}
                </ul>
              </>
            )}
            {/* the same switch, in the same row, as Page Numbers below (Fable, Dec 23) */}
            <div className="wz-export-setup" data-export-plan="">
              <div className="wz-page-setup"><div className="wz-page-setup-row">
                <AppSwitch name="includePlan" label={t('exportPlan')} labelClass="wz-page-setup-label" on={plan} onPick={(on) => { setIncludePlan(entryId, on); setDocSetting(entryId, { export: { includePlan: on } }); }} />
              </div></div>
            </div>
            <div className="wz-export-row">
              <span>{t('exportSources')}</span>
              <span className="wz-export-attached">{fill(t('exportAttached'), { n: attached.size })}</span>
              <button type="button" className="wz-export-btn" data-export-choose="" aria-expanded={choosing} onClick={() => setChoosing((v) => !v)}>{t('exportChoose')}</button>
            </div>
            {choosing && <ExportAttach pageId={entryId} />}
            <h3>{t('reorgDocPageSetup')}</h3>
            <div className="wz-export-setup" data-export-setup="">
              <PageSetupZone entry={entry} switches scope="page" onWrote={bump} applyAll={applyAll} onApplyAll={setApplyAll} noteUp />
            </div>
          </section>
          <section className="wz-export-see">
            <div className="wz-export-preview" data-export-preview="">
              {way === 'pdf' && pages?.[at] && <PdfSheet page={pages[at]} />}
              {(way === 'docx' || way === 'html') && first && (
                <div className="wz-export-sheet wz-export-word" data-export-sheet={way} style={{ fontFamily: way === 'html' ? "Georgia, 'Times New Roman', serif" : first.face ? `'${first.face}', serif` : "'Times New Roman', Times, serif" }}
                  dangerouslySetInnerHTML={{ __html: opens }} />
              )}
              {(way === 'md' || way === 'txt') && <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{opens}</pre>}
            </div>
            {way === 'pdf' && pages && (
              <div className="wz-export-pager" data-export-pager="">
                <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                <span>{fill(t('exportPageOf'), { n: at + 1, m: pages.length })}</span>
                <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(pages.length - 1, n + 1))}>›</button>
              </div>
            )}
            <p className="wz-export-before" data-export-before="">{before.blocked ? t('exportStop') : flags ? fill(t('exportFlags'), { n: flags }) : t('exportNothingFlag')}</p>
            <label className="wz-export-file">
              <span>{t('exportName')}</span>
              <input type="text" data-export-name="" value={name} placeholder={own || t('reorgUntitled')} onChange={(e) => setName(e.target.value)} onBlur={keepName} />
              <i>{picked.ext}</i>
            </label>
            {before.blocked
              ? <button type="button" className="wz-export-go" data-export-tickall="" onClick={() => setPickOff(entryId, new Set())}>{t('exportTickAll')}</button>
              : <button type="button" className="wz-export-go" data-export-go="" onClick={() => { void run(way); }}>{t(picked.go)}</button>}
            <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  );
}
