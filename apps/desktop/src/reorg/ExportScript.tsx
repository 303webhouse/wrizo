// THE SCREENPLAY'S EXPORT WINDOW (the Wrizors' export-06; Fable, Dec 23): PDF of this Page, PDF of the whole script, Fountain and Final Draft. The files are SCRIPT's writers
// (store/scriptPdf.ts, store/scriptExport.ts) and this window only calls them. They take no ticks and read no Page Settings, so neither is offered ("a script is offered only what its
// file reads", Fable, Dec 22): the middle column says what goes out, and why a Section is left out. The preview is what the writer made, so it cannot differ from the file.
import { scriptFormOf } from '../store/scriptMetrics';
import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type KeyboardEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe, flushNow, getBinderPages, getJournalEntry, getProject, isAutoSet } from '../store/persistence';
import { compareSections } from '../store/place';
import { parseTitlePage } from '../store/titlePage';
import { hasScriptWords, scriptElements, scriptPageCount } from '../store/scriptWhole';
import { playFront, scriptPdf } from '../store/scriptPdf';
import { scriptFile } from '../store/scriptExport';
import { plainScriptWords, serializeScriptDoc } from '../store/scriptText';
import { copyText } from '../store/clipboard';
import { drawnFrames, framesByScene } from './scriptStoryboard';
import { AppSwitch } from '../components/settings/Seg';
import { triggerDownload } from '../store/download';
import { publicationSignature, readPublication } from './publishing';
import { PrintWith } from './printPages';
import { exportMemoryOf, keepExport, keptOf, rememberExport, fileNameBase, type WayOut } from './exportMemory';
import type { SceneSides } from '../store/sceneNumbers';
import { ExportBefore, useLeftOut } from './ExportBefore';
import type { Held } from './leftOut';
import { ExportMakes } from './ExportMakes';
import { ExportSectionList } from './ExportSectionList';
import { CopyIcon, DownIcon, FramesIcon, TickIcon, type ScriptKind } from './exportArt';
import { ExportCard, ExportFold, ExportHead, FdxSheet, MAKES_ID, PdfSheet, ScopeSwitch, hasWorldFor, renameToTyped, tabRound, useHeldFocus, useRestPlate, heldUpright } from './exportShell';
import { projectOfScripts } from './publishProject';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';
import type { BxResult } from './beforeExportRules';
import type { JournalEntry } from '../types';
import { ExportDrawingNote } from './ExportDrawingNote';
import { addSpecialPart } from './docKindActs';
import { wantPartFocus } from './partFocus';
import { routeForEntry } from '../store/routeForEntry';
const ExportWorldPack = lazy(() => import('./ExportWorldPack'));
const ExportProject = lazy(() => import('./ExportProject'));   // her Project's screenplays, one file each: loaded when she asks for it

type Way = ScriptKind;
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'pdf-page', ext: '.pdf', name: 'exportPdfPage', for: 'exportPdfPageFor', go: 'exportGoPdf' },
  { id: 'pdf-script', ext: '.pdf', name: 'exportPdfScript', for: 'exportPdfScriptFor', go: 'exportGoPdf' },
  { id: 'fountain', ext: '.fountain', name: 'exportFountain', for: 'exportFountainFor', go: 'exportGoFountain' },
  { id: 'fdx', ext: '.fdx', name: 'exportFdx', for: 'exportFdxFor', go: 'exportGoFdx' },
];
type Why = 'exportLeftEmpty' | 'exportLeftProse' | 'exportLeftTitle';
/** What the chosen way's writer made, for the preview and the name: laid PDF sheets, the file's text, or the letters that stop a PDF. */
type Built =
  | { way: Way; name: string; pages: PdfPage[]; lead: (string | null)[] }
  | { way: Way; name: string; content: string }
  | { way: Way; missing: string[] };

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const stop = (e: SyntheticEvent) => e.stopPropagation();
const SHEETFUL = 6000;   // characters: more than one drawn sheet ever shows
const isPdf = (w: Way): w is 'pdf-page' | 'pdf-script' => w === 'pdf-page' || w === 'pdf-script';
// SCENE NUMBERS (Fable, Dec 26): Off, at the left, or at both sides
const SIDES: readonly (readonly [SceneSides | undefined, DeskTermId])[] = [[undefined, 'exportNumbersOff'], ['left', 'exportNumbersLeft'], ['both', 'exportNumbersBoth']];

export function ExportScript({ entryId, onClose, fromPublish, thisProject, fromProse }: { entryId: string; onClose: () => void; fromPublish?: boolean; thisProject?: boolean; fromProse?: boolean }) {
  const { t } = useDeskLexicon();
  const sig = useSyncExternalStore(subscribe, () => publicationSignature(entryId));
  const [wrote, bump] = useReducer((n: number) => n + 1, 0);   // a move or the name changed here
  const doc = useMemo(() => readPublication(entryId), [entryId, sig, wrote]);   // eslint-disable-line react-hooks/exhaustive-deps
  // whether the Page is in a made Doc (only then is there a whole script besides it), and which Section its writers take as the Title Page
  const script = useMemo(() => {
    const e = getJournalEntry(entryId);
    const project = e?.projectId ? getProject(e.projectId) : null;
    const made = !!project && !isAutoSet(project);
    const titleId = made && project ? getBinderPages(project.id).slice().sort(compareSections).find((p) => p.pageType !== 'script' && p.pageSettings?.template === 'title')?.id : undefined;
    const front: ReadonlySet<string> = new Set(made && project ? playFront(project.id).map((p) => p.id) : []);
    const play = scriptFormOf(e) === 'stage' || front.size > 0 || (made && !!project && getBinderPages(project.id).some((p) => scriptFormOf(p) === 'stage'));
    return { made, titleId, front, play };
  }, [entryId, sig, wrote]);   // eslint-disable-line react-hooks/exhaustive-deps
  // (opened from a Section that is not a script, `entryId` is one that is: This Page would be a file of a Section she is not on, so it is not offered)
  const ways = script.made ? WAYS.filter((w) => !fromProse || w.id !== 'pdf-page') : WAYS.filter((w) => w.id !== 'pdf-script');
  const [way, setWay] = useState<Way>(() => {
    const last: WayOut | undefined = exportMemoryOf(entryId).last;
    return ways.find((w) => w.id === last)?.id ?? (script.made ? 'pdf-script' : 'pdf-page');
  });
  const [name, setName] = useState(() => exportMemoryOf(entryId).name ?? '');
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set(heldUpright() ? ['layout'] : []));
  const [said, setSaid] = useState<string | null>(null);
  const gate = useLeftOut();
  const navigate = useNavigate();
  const [built, setBuilt] = useState<Built | null>(null);
  const [at, setAt] = useState(0);
  const [copied, setCopied] = useState<'text' | 'formatted' | null>(null);
  const copiedTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
  const ref = useRef<HTMLDivElement>(null);
  // WITH ITS STORYBOARD (next wave three, 6, 1): off by itself and nothing kept; offered where the Storyboard beside this script holds a frame of a scene that goes out
  const [withBoard, setWithBoard] = useState(false);
  const frames = useMemo(() => framesByScene(entryId), [entryId, sig, wrote]);   // eslint-disable-line react-hooks/exhaustive-deps
  const boardOn = withBoard && isPdf(way);
  // HER SCENE NUMBERS, kept with her other picks (reorg/exportMemory.ts); a stage play has its own "SCENE n" and no row
  const [sides, setSides] = useState<SceneSides | undefined>(() => keptOf(entryId).picks.sceneNumbers);
  const numbers = script.play ? undefined : sides;
  // her world, where this screenplay's Project has one (next-wave brief, section 4), as a prose Page's window offers it
  const [inWorld, setInWorld] = useState(false);
  const worldProject = useMemo(() => hasWorldFor(entryId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') }), [entryId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const worldKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  // This Project, where her Project holds screenplays alone: one file each, together in one .zip (Fable, Dec 25)
  const scriptsProject = useMemo(() => projectOfScripts(entryId), [entryId]);
  const [inProject, setInProject] = useState(!!thisProject);
  const projectKeys = useRef<((key: string, tag: string) => boolean) | null>(null);
  useHeldFocus(ref, entryId);
  const { rest, plate, restOn, unrest } = useRestPlate(ref, way);

  // the chosen way's file, made by its writer whenever the way or the script changes (never on a key on her page: the window covers it)
  useEffect(() => {
    let live = true;
    setAt(0);
    if (isPdf(way)) {
      void (boardOn ? drawnFrames(frames) : Promise.resolve(undefined)).then((drawn) => scriptPdf(entryId, way === 'pdf-page' ? 'page' : 'script', drawn, numbers)).then((r) => {
        if (!live) return;
        setBuilt('missing' in r ? { way, missing: r.missing } : { way, name: r.filename, pages: r.pages.map((runs, i) => ({ runs, rules: r.rules[i] ?? [], images: r.images[i] })), lead: r.lead });
      }, () => { if (live) setBuilt(null); });
    } else {
      try { const f = scriptFile(entryId, way, numbers); setBuilt({ way, name: f.filename, content: f.content }); } catch { setBuilt(null); }
    }
    return () => { live = false; };
  }, [way, entryId, sig, wrote, boardOn, numbers]);

  // why a Section does not go by the way `w` (null: it goes). This Page goes as it is.
  const why = (id: string, w: Way): Why | null => {
    if (w === 'pdf-page' || !script.made) return null;
    const s = getJournalEntry(id);
    if (id === script.titleId) {
      const f = parseTitlePage(s?.text ?? '');
      return !f ? 'exportLeftTitle' : f.title || f.author || f.contact.some((l) => l.trim()) ? null : 'exportLeftEmpty';
    }
    // a play's Characters and Setting go with its whole PDF
    if (s?.pageType !== 'script') return !(w === 'pdf-script' && script.front.has(id)) ? 'exportLeftProse' : (s?.text ?? '').trim() ? null : 'exportLeftEmpty';
    return hasScriptWords(s) ? null : 'exportLeftEmpty';
  };
  // what the chosen way's writer does with each Section: read when the way or the script changes, never on a resting pointer
  const view = useMemo(() => {
    const entryOf = (id: string): JournalEntry | undefined => getJournalEntry(id);
    const parts = doc?.parts ?? [];
    // the files lead with the Title Page, so the list does
    const shown = way === 'pdf-page' ? parts.filter((p) => p.id === entryId)
      : [...parts.filter((p) => p.id === script.titleId), ...parts.filter((p) => p.id !== script.titleId)];
    const left = new Map(shown.map((p): [string, Why | null] => [p.id, why(p.id, way)]));
    const going = shown.filter((p) => !left.get(p.id));
    // the screenplay Sections with no words, which the whole script leaves out (Before You Export counts them)
    const empties = shown.filter((p) => { const s = entryOf(p.id); return s?.pageType === 'script' && !hasScriptWords(s); }).map((p) => p.id);
    // for the two text files, the script's pages as the screen numbers them (a PDF counts its own sheets)
    const scripts = (ids: readonly { id: string }[]) => ids.flatMap((p) => { const s = entryOf(p.id); return s?.pageType === 'script' ? [s] : []; });
    const screen = isPdf(way) ? 0 : scriptPageCount(scripts(going), scripts(parts));   // (a film's Sections run on, television says its acts: store/scriptWhole.ts)
    return { shown, left, going, empties, screen };
  }, [doc, script, way, entryId]);

  if (!doc) return null;
  const own = doc.name.trim();
  const typed = name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  const made = built && built.way === way ? built : null;
  const { shown, left, going, empties, screen } = view;
  const count = script.made && doc.parts.length > 1 ? fill(t('exportSectionsOf'), { n: going.length, m: doc.parts.length }) : undefined;
  const boardOffered = isPdf(way) && going.some((p) => [...frames.keys()].some((k) => k.startsWith(`${p.id}/`)));
  const canMove = (id: string) => script.made && way !== 'pdf-page' && doc.parts.length > 1 && id !== script.titleId;
  // the head's page count (the Title Page and a play's front matter are not among the script's pages)
  const pageCount = made && 'pages' in made ? made.pages.length - made.lead.length : made && 'content' in made ? screen : 0;
  const sum = pageCount ? fill(t(pageCount === 1 ? (script.play ? 'exportPlayPage' : 'exportScreenplayPage') : script.play ? 'exportPlayPages' : 'exportScreenplayPages'), { p: pageCount }) : t(script.play ? 'exportStagePlay' : 'exportScreenplay');
  const before: BxResult = { blocked: false, blocks: [], notes: empties.length ? [{ kind: 'emptyParts', count: empties.length, partIds: empties }] : [], attached: 0 };
  // NO TITLE PAGE (Fable, Dec 27, 5:30): said, with "Add One". This Page of a made Doc goes without one by its own rule, so nothing is said there
  const addTitle = () => {
    flushNow();
    const made = addSpecialPart(entryId, 'title'), target = made.ok ? getJournalEntry(made.id) : null;
    if (!target) return;
    flushNow(); onClose(); wantPartFocus(target.id); navigate(routeForEntry(target));
  };
  // what the file is called: her typed name, else the writer's own
  const base = made && 'name' in made ? made.name.slice(0, made.name.lastIndexOf('.')) : own || t('reorgUntitled');
  const lettersSaid = (letters: string[]) => t('publishPdfMissing').replace('{letters}', () => letters.slice(0, 12).join(' '));
  // NO FILE WITHOUT HER WORDS (reorg/leftOut.ts): the Sections that go by a way are held against what its writer made (a Copy is of her script lines alone)
  const heldNow = (w: Way, linesOnly = false): Held[] => (w === 'pdf-page' ? doc.parts.filter((p) => p.id === entryId) : doc.parts.filter((p) => !why(p.id, w))).flatMap((p) => {
    const s = getJournalEntry(p.id), lines = s?.pageType === 'script';
    const text = s && lines ? scriptElements(s).map((el) => el.text).join('\n') : linesOnly ? '' : s?.text ?? '';
    return text.trim() ? [{ id: p.id, name: p.heading || t('reorgUntitled'), text }] : [];
  });
  const writing = (w: Way) => [w, withBoard, numbers ?? ''].join('|');
  const held = gate.told(writing(way));

  const choose = (w: Way) => { unrest(); setWay(w); setSaid(null); };
  const finish = (w: Way, ok: boolean, titleUnread: boolean) => {
    if (ok) rememberExport(entryId, { last: w }, own);
    setSaid(t(ok ? (titleUnread ? 'publishPdfNoTitle' : 'publishDownloadConfirm') : 'publishDownloadFailed'));
  };
  const run = async (w: Way) => {
    const named = typed ? fileNameBase(typed, own, typed) : undefined;
    flushNow();
    const g = gate.gate(writing(w), w, () => heldNow(w));
    try {
      if (isPdf(w)) {
        const r = await scriptPdf(entryId, w === 'pdf-page' ? 'page' : 'script', withBoard ? await drawnFrames(framesByScene(entryId)) : undefined, numbers);
        if ('missing' in r) { setSaid(lettersSaid(r.missing)); return; }
        if (!g.leaves({ sheets: r.pages.map((runs) => ({ runs })) })) { setSaid(null); return; }
        finish(w, triggerDownload(named ? `${named}.pdf` : r.filename, r.bytes, 'application/pdf'), r.titleUnread);
      } else {
        const f = scriptFile(entryId, w, numbers);
        if (!g.leaves(w === 'fdx' ? { page: f.content } : { words: f.content })) { setSaid(null); return; }
        finish(w, triggerDownload(named ? named + f.filename.slice(f.filename.lastIndexOf('.')) : f.filename, f.content, f.mime), f.titleUnread);
      }
    } catch { setSaid(t('publishDownloadFailed')); }
  };
  // Print: the chosen PDF's own sheets, built as the download builds them
  const printed = async (): Promise<PdfPage[] | null> => {
    setSaid(null);
    flushNow();
    try {
      const r = await scriptPdf(entryId, way === 'pdf-page' ? 'page' : 'script', withBoard ? await drawnFrames(framesByScene(entryId)) : undefined, numbers);
      if ('missing' in r) { setSaid(lettersSaid(r.missing)); return null; }
      if (!gate.gate(writing(way), 'print', () => heldNow(way)).leaves({ sheets: r.pages.map((runs) => ({ runs })) })) return null;
      if (r.titleUnread) setSaid(t('exportPrintNoTitle'));
      return r.pages.map((runs, i) => ({ runs, rules: r.rules[i] ?? [], images: r.images[i] }));
    } catch { setSaid(t('exportPrintFailed')); return null; }
  };
  const quick = (w: Way) => { choose(w); void run(w); };
  // THE TWO COPIES (Fable, Dec 25, 12:44 am: they stand in the script's window before Publish's box goes): her lines of the Sections the window says go out, in the file's order,
  // by the screen's own two writers (store/scriptText.ts), as Publish's box made them for the one Section she stood in
  const copy = async (kind: 'text' | 'formatted') => {
    flushNow();
    const scenes = going.flatMap((p) => { const s = getJournalEntry(p.id); return s?.pageType === 'script' ? s.script?.scenes ?? [] : []; });
    const words = (kind === 'text' ? plainScriptWords : serializeScriptDoc)({ v: 1, scenes });
    if (!gate.gate(writing(way), `copy-${kind}`, () => heldNow(way, true)).leaves({ words })) { setSaid(null); setCopied(null); return; }
    const had = document.activeElement as HTMLElement | null;
    const ok = await copyText(words);
    // the clipboard's old way takes the focus out to a box of its own: it comes back to what she pressed, so the window's keys still work
    if (had && had.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
    setSaid(t(ok ? 'exportCopied' : 'exportCopyFailed'));
    window.clearTimeout(copiedTimer.current);
    setCopied(ok ? kind : null);
    if (ok) copiedTimer.current = window.setTimeout(() => setCopied(null), 1600);
  };
  const pickNumbers = (v: SceneSides | undefined) => { unrest(); setSaid(null); setSides(v); flushNow(); keepExport(entryId, { picks: { ...keptOf(entryId).picks, sceneNumbers: v } }); };
  const keepName = () => { rememberExport(entryId, { name }, own); };
  const rename = () => {
    if (!typed || !renameToTyped(entryId, typed)) return;
    rememberExport(entryId, { name: null }, typed);
    setName('');
    bump();
    ref.current?.focus({ preventScroll: true });
  };
  const toggleFold = (id: string) => setClosed((c) => { const next = new Set(c); if (!next.delete(id)) next.add(id); return next; });
  // the line for Sections with no words goes to the first of them
  const onPart = (id: string) => {
    setClosed((c) => { const next = new Set(c); next.delete('out'); return next; });
    requestAnimationFrame(() => requestAnimationFrame(() => { const el = ref.current?.querySelector<HTMLElement>(`[data-export-row="${id}"]`); el?.scrollIntoView({ block: 'nearest' }); el?.focus({ preventScroll: true }); }));
  };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const typing = tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text' || tag === 'TEXTAREA';
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    e.stopPropagation();
    if (e.key === 'Tab') { tabRound(e, ref.current); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (inWorld) { if (worldKeys.current?.(e.key, tag)) e.preventDefault(); return; }
    if (inProject) { if (projectKeys.current?.(e.key, tag)) e.preventDefault(); return; }
    const n = Number(e.key);
    if (/^[1-4]$/.test(e.key) && n <= ways.length) { e.preventDefault(); choose(ways[n - 1].id); }
    else if (e.key === 'Enter' && tag !== 'BUTTON') { e.preventDefault(); void run(way); }
  };

  const scope = worldProject || scriptsProject ? (
    <ScopeSwitch world={inWorld} noWorld={!worldProject} onPick={(w) => { setInWorld(w); setInProject(false); unrest(); }}
      project={scriptsProject ? { on: inProject, pick: () => { setInProject(true); setInWorld(false); unrest(); } } : undefined} />
  ) : undefined;
  if (inProject && scriptsProject) {
    return createPortal(
      <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
        <div ref={ref} className="wz-export" data-export-window="" data-scope="project" role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
          <Suspense fallback={null}><ExportProject drawerId={scriptsProject} way0="pdf" keysRef={projectKeys} winRef={ref} scope={scope} onClose={onClose} /></Suspense>
        </div>
      </div>,
      document.body,
    );
  }
  if (inWorld && worldProject) {
    return createPortal(
      <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
        <div ref={ref} className="wz-export" data-export-window="" data-scope="world" role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
          <Suspense fallback={null}><ExportWorldPack drawerId={worldProject} keysRef={worldKeys} winRef={ref} scope={scope} onClose={onClose} /></Suspense>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="wz-export-over" onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div ref={ref} className="wz-export" data-export-window="" data-way={way} role="dialog" aria-label={t('exportTitle')} tabIndex={-1} onKeyDown={onKey}>
        <ExportHead name={own || t('reorgUntitled')} sum={sum} keys={fill(t('exportKeysN'), { n: ways.length })} onClose={onClose} scope={scope} />
        {fromPublish && <p className="wz-export-first" data-export-first="">{t('publishNothingPosted')}</p>}
        <div className="wz-export-cols">
          <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
            <h3>{t('exportWaysOut')}</h3>
            <div className="wz-export-cards wz-export-cards--script">
              {ways.map((w, i) => (
                <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={rest?.way === w.id} name={t(w.name)} line={`${w.ext} · ${t(w.for)}`}
                  quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => quick(w.id)} restOn={(card, delay) => restOn(w.id, card, delay)} unrest={unrest} />
              ))}
              <div className="wz-export-copies">
                <button type="button" className="wz-export-btn" data-export-copy="text" onClick={() => { void copy('text'); }}><CopyIcon />{t(copied === 'text' ? 'exportCopied' : 'exportCopyText')}</button>
                <button type="button" className="wz-export-btn" data-export-copy="formatted" onClick={() => { void copy('formatted'); }}><CopyIcon />{t(copied === 'formatted' ? 'exportCopied' : 'exportCopyFormatted')}</button>
              </div>
            </div>
          </section>
          <section className="wz-export-how" data-drawn="">
            <ExportFold id="out" title={t('exportWhat')} note={count} shut={closed.has('out')} onToggle={() => toggleFold('out')} />
            {!closed.has('out') && (
              <ExportSectionList doc={doc} rows={shown} canMove={canMove} focusRows onWrote={() => { setSaid(null); bump(); }}>
                {(p) => {
                  const out = left.get(p.id);
                  return (
                    <>
                      <span className="wz-export-goes" data-export-goes={out ? undefined : ''}>{out ? null : <TickIcon />}</span>
                      <span className="wz-export-rowname">{p.heading || t('reorgUntitled')}</span>
                      {out && <span className="wz-export-left">{t(out)}</span>}
                    </>
                  );
                }}
              </ExportSectionList>
            )}
            {!closed.has('out') && boardOffered && (
              <div className="wz-export-setup" data-export-storyboard="">
                <div className="wz-page-setup"><div className="wz-page-setup-row">
                  <AppSwitch name="exportWithStoryboard" label={<><FramesIcon />{t('exportWithStoryboard')}</>} labelClass="wz-page-setup-label" on={withBoard} onPick={setWithBoard} />
                </div></div>
              </div>
            )}
            <ExportFold id="layout" title={t('exportScriptLayout')} shut={closed.has('layout')} onToggle={() => toggleFold('layout')} />
            {!closed.has('layout') && !script.play && (
              <div className="wz-export-setup" data-export-numbers="">
                <div className="wz-page-setup"><div className="wz-page-setup-row" data-format-row="scene-numbers">
                  <span className="wz-page-setup-label">{t('exportSceneNumbers')}</span>
                  <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('exportSceneNumbers')}>
                    {SIDES.map(([v, word]) => <button key={word} type="button" role="radio" aria-checked={sides === v} className="wz-page-setup-chip" data-format-pick={v ?? 'off'} onClick={() => pickNumbers(v)}>{t(word)}</button>)}
                  </div>
                </div></div>
              </div>
            )}
            {!closed.has('layout') && <p className="wz-export-note" data-export-note="layout">{t('exportScriptLayoutNote')}</p>}
          </section>
          <section className="wz-export-see">
            <div className="wz-export-preview" data-export-preview="">
              {made && ('pages' in made ? made.pages[at] && <PdfSheet page={made.pages[at]} />
                : 'missing' in made ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{lettersSaid(made.missing)}</p></div>
                  : way === 'fdx' ? <FdxSheet content={made.content} />
                    : <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{made.content.slice(0, SHEETFUL)}</pre>)}
            </div>
            {made && 'pages' in made && (
              <div className="wz-export-pager" data-export-pager="">
                <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                <span>{at < made.lead.length ? (made.lead[at] === null ? t('exportTitleSheet') : made.lead[at] || t('reorgUntitled')) : fill(t('exportPageOf'), { n: at + 1 - made.lead.length, m: made.pages.length - made.lead.length })}</span>
                <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(made.pages.length - 1, n + 1))}>›</button>
              </div>
            )}
            <ExportDrawingNote ids={going.map((p) => p.id)} />
            <ExportBefore r={before} many={shown.length > 1} rows={null} left={held} onLeft={shown.length > 1 ? onPart : undefined} onPlan={() => {}} onPart={onPart} onSources={() => {}} noTitlePage={!script.titleId && !(script.made && way === 'pdf-page') ? addTitle : undefined} />
            <label className="wz-export-file">
              <span>{t('exportName')}</span>
              <span className="wz-export-filename">
                <input type="text" data-export-name="" value={name} placeholder={base} size={Math.max(4, (name || base).length)} onChange={(e) => setName(e.target.value)} onBlur={keepName} />
                <i>{picked.ext}</i>
              </span>
            </label>
            {typed && typed !== own && <button type="button" className="wz-export-btn wz-export-rename" data-export-rename="" onClick={rename}>{t('exportRename')}</button>}
            <PrintWith pages={isPdf(way) ? printed : null}><button type="button" className="wz-export-go" data-export-go="" onClick={() => { void run(way); }}><DownIcon />{t(held && !held.written && held.kind === way ? 'exportAnyway' : picked.go)}</button></PrintWith>
            <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
          </section>
        </div>
        {rest && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
      </div>
    </div>,
    document.body,
  );
}
