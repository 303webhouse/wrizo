// THE EXPORT WINDOW (Fable, Dec 23; the Wrizors' export-01 to 10 and the rulings of Dec 21): a window over the app with her ways out, what goes out and how, the file's own first page, and one button.
// Nothing under it moves or unmounts: it closes to the same page, mode, caret and scroll. Its settings are the Text tab's own Page Settings (components/cascade/PagePanel.tsx PageSetupZone, the same writes), so the
// page and the file cannot disagree. The files are written by the writers the Publish sheet already uses (reorg/publishing.ts); the ticks of what goes out are that sheet's (publishPick.ts). Machina first.
// Its parts: ExportSettings.tsx (the middle column), ExportBefore.tsx, ExportMakes.tsx (It Makes), exportArt.tsx (the pictures), exportDoor.ts (the ways in).
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe, flushNow, getJournalEntry, getProject, saveProject } from '../store/persistence';
import { getPageBreaks, subscribePageBreaks } from '../store/pageBreaks';
import { getWriteQuiet } from '../flux3/jackIn';
import { fillPictures } from '../store/figureArt';
import { jpegUrl } from '../store/figureOut';
import { publicationText } from './publishingText';
import { readPublication, publicationSignature, publicationPlan, publicationAttach, publicationPages, publicationFacts, unattachedPlanRows, planAgainstParts, downloadWord, downloadProsePdf, downloadPublication, copyPublication } from './publishing';
import { attachedOf, includePlanOf } from './docSettings';
import { attachedNow, closePick, includePlanNow, openPick, picking, pickOff, setPickOff, useAttached, useIncludePlan, usePickOff } from './publishPick';
import { exportMemoryOf, rememberExport, fileNameBase, type WayOut } from './exportMemory';
import { beforeExport } from './beforeExportRules';
import { partsOfDoc, renamePart } from './partsSeam';
import { ExportSettings, type Panel } from './ExportSettings';
import { ExportBefore } from './ExportBefore';
import { ExportMakes } from './ExportMakes';
import { BackIcon, CopyIcon, DownIcon, FileArt, type ArtKind } from './exportArt';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';

type Way = ArtKind;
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
const REST_MS = 350;     // It Makes waits this long for the pointer to rest
const MAKES_ID = 'wz-export-makes';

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
  const unattached = useSyncExternalStore(subscribe, () => unattachedPlanRows(entryId));
  const [way, setWay] = useState<Way>(() => { const last = exportMemoryOf(entryId).last; return isWay(last) ? last : 'docx'; });
  const [name, setName] = useState(() => exportMemoryOf(entryId).name ?? '');
  const [applyAll, setApplyAll] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());   // folds she shut: this window's alone
  const [panel, setPanel] = useState<Panel>(null);
  const [planList, setPlanList] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [copied, setCopied] = useState<'text' | 'formatted' | null>(null);
  const [rest, setRest] = useState<{ way: Way; top: number; left: number } | null>(null);
  const [pages, setPages] = useState<PdfPage[] | null>(null);
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const tick = useRef<HTMLButtonElement>(null);
  const restTimer = useRef<number | undefined>(undefined);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const mine = !picking(entryId);   // opened over the Publish sheet, her ticks there are these ticks
    if (mine) openPick(entryId, includePlanOf(entryId), attachedOf(entryId));
    const was = document.activeElement as HTMLElement | null;
    // her caret, when it stood in what had the focus (the Ctrl + Shift + E way in comes from the middle of a sentence): put back where it was
    const sel = window.getSelection();
    const caret = was && sel && sel.rangeCount && was.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    ref.current?.focus({ preventScroll: true });
    // what had the focus inside the window is sometimes taken from under her (the "?" card in the settings' place, Back out of it): the window takes it, so its keys still work
    const win = ref.current;
    const keep = new MutationObserver(() => { if (document.activeElement === document.body) win?.focus({ preventScroll: true }); });
    if (win) keep.observe(win, { childList: true, subtree: true });
    return () => {
      keep.disconnect();
      window.clearTimeout(restTimer.current);
      window.clearTimeout(copiedTimer.current);
      if (mine) closePick(entryId);
      if (!was || !was.isConnected) return;
      was.focus({ preventScroll: true });
      if (caret && caret.startContainer.isConnected && caret.endContainer.isConnected) { const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(caret); }
    };
  }, [entryId]);
  // the It Makes plate stays inside the window
  useLayoutEffect(() => {
    const p = plate.current, win = ref.current;
    if (!p || !win || !rest) return;
    const most = win.clientHeight - p.offsetHeight - 12;
    p.style.top = `${Math.max(12, Math.min(rest.top, most))}px`;
    p.style.left = `${Math.max(12, Math.min(rest.left, win.clientWidth - p.offsetWidth - 12))}px`;
  }, [rest]);

  const many = !!doc && doc.parts.length > 1;
  const chosen = doc ? doc.parts.filter((p) => !off.has(p.id)) : [];
  const none = many && chosen.length === 0;
  const ids = many ? chosen.map((p) => p.id) : null;
  const planNow = () => (includePlanNow(entryId) ? publicationPlan(entryId, t('reorgBackPlan'), t('reorgUntitled')) : null);
  const attachNow = () => publicationAttach(entryId, t('drawerLinks'), t('reorgUntitled'), attachedNow(entryId));
  // the PDF's own pages, laid again when what goes out or how changes (never on a key on her page: the window covers it)
  const offKey = [...off].join(' '), attachKey = [...attached].join(' ');
  useEffect(() => {
    let live = true;
    if (way !== 'pdf' || !doc || none) { setPages(null); return undefined; }
    const off2 = pickOff(entryId);
    void publicationPages(doc, doc.parts.length > 1 ? doc.parts.filter((p) => !off2.has(p.id)).map((p) => p.id) : null, planNow(), attachNow())
      .then((p) => { if (live) { setPages(Array.isArray(p) ? p : null); setAt(0); } });
    return () => { live = false; };
  }, [way, doc, offKey, plan, attachKey, none]);   // eslint-disable-line react-hooks/exhaustive-deps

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
  const before = beforeExport(facts, off, attached.size, unattached);
  const words = chosen.reduce((n, p) => n + p.words, 0);
  const own = doc.name.trim();
  const typed = name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  // the head's page count: the PDF's own pages; for Word the count at the page's foot, said only while everything goes out and nothing is added
  const count = way === 'pdf' ? pages?.length ?? 0 : way === 'docx' && breaks.version > 0 && breaks.id === entryId && chosen.length === doc.parts.length && !plan && !attached.size ? breaks.total : 0;

  const unrest = () => { window.clearTimeout(restTimer.current); setRest(null); };
  // resting on a way she has not chosen says what it makes; the plate stands beside the cards, at her card's height
  const restOn = (w: Way, card: HTMLElement, delay: number) => {
    window.clearTimeout(restTimer.current);
    if (w === way) { setRest(null); return; }
    restTimer.current = window.setTimeout(() => {
      const win = ref.current, grid = card.parentElement;
      if (!win || !grid || !card.isConnected) return;
      const a = card.getBoundingClientRect(), g = grid.getBoundingClientRect(), b = win.getBoundingClientRect();
      setRest({ way: w, top: Math.round(a.top - b.top), left: Math.round(g.right - b.left) + 12 });
    }, delay);
  };
  const choose = (w: Way) => {
    unrest();
    setWay(w);
    setSaid(null);
    if (panel && ((panel.kind === 'about' && w !== 'pdf') || (panel.kind === 'section' && w !== 'pdf' && w !== 'docx'))) setPanel(null);
  };
  const run = async (w: Way) => {
    if (before.blocked) return;
    const named = typed ? fileNameBase(typed, own, typed) : undefined;
    let done: boolean | { missing: string[] };
    if (w === 'docx') done = await downloadWord(doc, ids, planNow(), attachNow(), named);
    else if (w === 'pdf') { const r = await downloadProsePdf(doc, ids, planNow(), attachNow(), named); done = typeof r === 'string' ? r === 'ok' : r; }
    else done = await downloadPublication(doc, w, ids, planNow(), attachNow(), named);
    if (typeof done === 'object') { setSaid(t('publishPdfMissing').replace('{letters}', () => (done as { missing: string[] }).missing.slice(0, 12).join(' '))); return; }
    if (done) rememberExport(entryId, { last: w }, own);
    setSaid(t(done ? 'publishDownloadConfirm' : 'publishDownloadFailed'));
  };
  // nothing ticked: a press that would export goes to the fix instead
  const toFix = () => { requestAnimationFrame(() => tick.current?.focus()); };
  const quick = (w: Way) => { choose(w); if (before.blocked) { toFix(); return; } void run(w); };
  const copy = async (kind: 'text' | 'formatted') => {
    if (before.blocked) { toFix(); return; }
    const had = document.activeElement as HTMLElement | null;
    const ok = await copyPublication(doc, kind, ids, planNow(), attachNow());
    // the clipboard's old way takes the focus out to a box of its own: it comes back to what she pressed, so the window's keys still work
    if (had && had.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
    setSaid(t(ok ? 'exportCopied' : 'exportCopyFailed'));
    window.clearTimeout(copiedTimer.current);
    setCopied(ok ? kind : null);
    if (ok) copiedTimer.current = window.setTimeout(() => setCopied(null), 1600);
  };
  const keepName = () => { rememberExport(entryId, { name }, own); };
  // "Rename the Page to This": the one place the typed name becomes the Page's (a made Doc's set title; a lone Page's own name)
  const rename = () => {
    if (!typed) return;
    flushNow();
    const latest = getJournalEntry(entryId);
    if (!latest) return;
    const parts = partsOfDoc(latest);
    if (parts.doc.set) { const set = getProject(parts.doc.set.id); if (set) saveProject({ ...set, title: typed }); }
    else renamePart(entryId, typed);
    flushNow();
    rememberExport(entryId, { name: null }, typed);
    setName('');
    bump();
    ref.current?.focus({ preventScroll: true });
  };
  const toggleFold = (id: string) => setClosed((c) => { const next = new Set(c); if (!next.delete(id)) next.add(id); return next; });
  const openFold = (id: string) => setClosed((c) => { const next = new Set(c); next.delete(id); return next; });
  const focusSoon = (sel: string) => requestAnimationFrame(() => requestAnimationFrame(() => { const el = ref.current?.querySelector<HTMLElement>(sel); if (!el) return; el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }));
  // a line of Before You Export goes to the thing it counts
  const onPlan = () => {
    // Free Write and Sprint keep the drawer shut (components/Tutor.tsx): there the rows are named here instead
    if (getWriteQuiet()) { setPlanList((v) => !v); return; }
    onClose();
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('wz-show-plan')), 0);
  };
  const onPart = (id: string) => { setPanel(null); openFold('out'); focusSoon(`[data-export-part="${id}"] input`); };
  const onSources = () => { setPanel(null); openFold('out'); setChoosing(true); focusSoon('.reorg-attach input'); };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const typing = tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text' || tag === 'TEXTAREA';
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (panel) { setPanel(null); ref.current?.focus({ preventScroll: true }); } else onClose(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') {   // it goes round inside the window, as in the app's other windows, never to the page under it
      const stops = Array.from(ref.current?.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex="0"]') ?? []).filter((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0 && el.getClientRects().length > 0);
      const at = document.activeElement, from = stops[0], to = stops[stops.length - 1];
      if (from && to && (e.shiftKey ? at === from || at === ref.current : at === to)) { e.preventDefault(); (e.shiftKey ? to : from).focus(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); choose(WAYS[Number(e.key) - 1].id); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };
  const first = chosen[0] ?? doc.parts[0];

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        <header className="wz-export-head">
          <button type="button" className="wz-export-icon" data-export-back="" aria-label={t('reorgPubBack')} title={t('reorgPubBack')} onClick={onClose}><BackIcon /></button>
          <span className="wz-export-title">{t('exportTitle')}</span><span aria-hidden="true">·</span><b data-export-doc="">{own || t('reorgUntitled')}</b>
          <span className="wz-export-sum" data-export-sum="">{fill(t(count === 1 ? 'exportPageWords' : count ? 'exportPagesWords' : 'exportWords'), { p: count, w: words.toLocaleString('en-US') })}</span>
          <span className="wz-export-keys">{t('exportKeys')}</span>
          <button type="button" className="wz-export-icon wz-export-close" data-export-close="" aria-label={t('exportClose')} title={t('exportClose')} onClick={onClose}>×</button>
        </header>
        <div className="wz-export-cols">
          <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
            <h3>{t('exportWaysOut')}</h3>
            <div className="wz-export-cards">
              {WAYS.map((w, i) => (
                <div key={w.id} className={`wz-export-card${way === w.id ? ' is-on' : ''}`} data-export-way={w.id}
                  onMouseEnter={(e) => restOn(w.id, e.currentTarget, REST_MS)} onMouseLeave={unrest}>
                  <button type="button" className="wz-export-pick" aria-pressed={way === w.id} aria-describedby={rest?.way === w.id ? MAKES_ID : undefined} onClick={() => choose(w.id)}
                    onFocus={(e) => { const card = e.currentTarget.parentElement; if (card && e.currentTarget.matches(':focus-visible')) restOn(w.id, card, 0); }} onBlur={unrest}>
                    <FileArt kind={w.id} />
                    <span className="wz-export-name">{t(w.name)} <i>{w.ext}</i></span>
                    <span className="wz-export-for">{t(w.for)}</span>
                  </button>
                  <span className="wz-export-num" aria-hidden="true">{i + 1}</span>
                  <button type="button" className="wz-export-icon wz-export-quick" data-export-quick={w.id} aria-label={fill(t('exportNow'), { name: t(w.name) })} title={fill(t('exportNow'), { name: t(w.name) })} onClick={() => quick(w.id)}><DownIcon /></button>
                </div>
              ))}
              <div className="wz-export-copies">
                <button type="button" className="wz-export-btn" data-export-copy="text" onClick={() => { void copy('text'); }}><CopyIcon />{t(copied === 'text' ? 'exportCopied' : 'exportCopyText')}</button>
                <button type="button" className="wz-export-btn" data-export-copy="formatted" onClick={() => { void copy('formatted'); }}><CopyIcon />{t(copied === 'formatted' ? 'exportCopied' : 'exportCopyFormatted')}</button>
              </div>
            </div>
          </section>
          <section className="wz-export-how" data-drawn="">
            <ExportSettings entryId={entryId} doc={doc} way={way} off={off} plan={plan} attached={attached.size} choosing={choosing} setChoosing={setChoosing}
              applyAll={applyAll} setApplyAll={setApplyAll} closed={closed} toggleFold={toggleFold} panel={panel} setPanel={setPanel} onWrote={() => { setSaid(null); bump(); }} />
          </section>
          <section className="wz-export-see">
            <div className="wz-export-preview" data-export-preview="">
              {none ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{t('exportNothingPreview')}</p></div> : (
                <>
                  {way === 'pdf' && pages?.[at] && <PdfSheet page={pages[at]} />}
                  {(way === 'docx' || way === 'html') && first && (
                    <div className="wz-export-sheet wz-export-word" data-export-sheet={way} style={{ fontFamily: way === 'html' ? "Georgia, 'Times New Roman', serif" : first.face ? `'${first.face}', serif` : "'Times New Roman', Times, serif" }}
                      dangerouslySetInnerHTML={{ __html: opens }} />
                  )}
                  {(way === 'md' || way === 'txt') && <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{opens}</pre>}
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
            <ExportBefore r={before} many={many} rows={planList ? planAgainstParts(entryId).bare.map((r) => r.title || t('reorgUntitled')) : null} onPlan={onPlan} onPart={onPart} onSources={onSources} />
            {!before.blocked && (
              <label className="wz-export-file">
                <span>{t('exportName')}</span>
                <span className="wz-export-filename">
                  <input type="text" data-export-name="" value={name} placeholder={own || t('reorgUntitled')} size={Math.max(4, (name || own || t('reorgUntitled')).length)} onChange={(e) => setName(e.target.value)} onBlur={keepName} />
                  <i>{picked.ext}</i>
                </span>
              </label>
            )}
            {!before.blocked && typed && typed !== own && (
              <button type="button" className="wz-export-btn wz-export-rename" data-export-rename="" onClick={rename}>{t('exportRename')}</button>
            )}
            {before.blocked
              ? <button ref={tick} type="button" className="wz-export-go" data-export-tickall="" onClick={() => setPickOff(entryId, new Set())}>{t('exportTickAll')}</button>
              : <button type="button" className="wz-export-go" data-export-go="" onClick={() => { void run(way); }}><DownIcon />{t(picked.go)}</button>}
            <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
          </section>
        </div>
        {rest && rest.way !== way && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
      </div>
    </div>,
    document.body,
  );
}
