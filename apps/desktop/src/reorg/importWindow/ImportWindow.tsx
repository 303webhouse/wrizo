// IMPORT, THE EXPORT WINDOW'S SISTER (EXPORT; Fable, Dec 27, 12:16 am: "one window, the same size, the same ground, letters and buttons as Export's in each look", in two states). Before a file: the kinds as the
// Export window draws its ways, a place to drop one, and a field to paste into. With one: what it will make (a chapter pressed shows its own first page), what she has and what stays behind, and that page
// drawn at the right with the one dark button. Her file is read here, in her browser; nothing is sent, no address inside it is opened, and the file is not kept. Lazy: none of this loads until she opens it.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { BackIcon, TickIcon } from '../exportArt';
import { tabRound, useHeldFocus } from '../exportShell';
import { markdownToHtml } from '../publishingHtml';
import { useProjects } from '../panels/onePages';
import { newTargetOf } from '../railData';
import { backTo, placeNow } from '../newWindow/make';
import { KindArt, type ImportKindArt } from './kindArt';
import { closeImport, type ImportAsk, type PanelStage } from './importAsk';
import { getCurrentUser } from '../../store/currentUser';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { readDraft, sortFiles } from '../../store/importFile/open';
import { makeFile, makePasted, makesDoc, roomFor, undoFile, type Into, type Made } from '../../store/importFile/make';
import { planImport, type ImportPlan, type PlanSection } from '../../store/importFile/plan';
import { readScript, scriptFormat } from '../../store/importFile/script/open';
import { MOST_SECTIONS, planScript, type ScriptPlan } from '../../store/importFile/script/plan';
import { makeScript, roomForScript, scriptInto } from '../../store/importFile/script/make';
import { Refusal } from '../../store/importFile/types';
import { flushNow, getDrawers, getJournalEntry, getProject, importDraft, isAutoSet } from '../../store/persistence';
import { setsOfDrawer } from '../../store/place';
import { routeForEntry } from '../../store/routeForEntry';
import type { DroppedEntry, ScrivGiven } from '../../store/importFile/scrivFolder';
import type { ScriptElType } from '../../types/script';
import '../../styles/75-import-window.css';

// A SCRIVENER PROJECT (Fable's scrivener-import-brief-dec24.md) is a folder: she chooses it with its own way, drops it, or gives a zip of it. Its reader and its plan load only then.
// It and the folder of notes stand in this window's frame (Fable, Dec 27): the head, size and ground stay; the rest is theirs.
const ImportScriv = lazy(() => import('../../pages/ImportScriv'));
const ImportNotes = lazy(() => import('../../pages/ImportNotes'));

const ACCEPT = '.docx,.docm,.dotx,.doc,.odt,.ott,.md,.markdown,.mdown,.mkd,.txt,.text,.html,.htm,.xhtml,.rtf,.epub,.fdx,.fountain,.spmd,.highland,.fadein,image/png,image/jpeg,image/webp,image/gif,.zip,.scrivx';
const PICTURES = 'image/png,image/jpeg,image/webp,image/gif';

interface Way { kind: ImportKindArt; name: DeskTermId; ends: string; code: string; accept?: string }
const WAYS: readonly Way[] = [
  { kind: 'docx', name: 'exportWord', ends: '.docx', code: 'DOCX', accept: '.docx,.docm,.dotx,.doc' },
  { kind: 'epub', name: 'exportEpub', ends: '.epub', code: 'EPUB', accept: '.epub' },
  { kind: 'html', name: 'exportWeb', ends: '.html', code: 'HTML', accept: `.html,.htm,.xhtml,${PICTURES}` },
  { kind: 'md', name: 'exportMd', ends: '.md', code: 'MD', accept: `.md,.markdown,.mdown,.mkd,${PICTURES}` },
  { kind: 'txt', name: 'exportTxt', ends: '.txt', code: 'TXT', accept: '.txt,.text' },
  { kind: 'rtf', name: 'importRtf', ends: '.rtf', code: 'RTF', accept: '.rtf' },
  { kind: 'odt', name: 'importOdt', ends: '.odt', code: 'ODT', accept: '.odt,.ott' },
  { kind: 'screenplay', name: 'importScreenplay', ends: '.fdx .fountain .highland .fadein', code: 'FDX', accept: '.fdx,.fountain,.spmd,.highland,.fadein' },
  { kind: 'scrivener', name: 'importScrivName', ends: 'Folder or .zip', code: 'SCRIV' },
  { kind: 'notes', name: 'importNotesName', ends: 'Markdown notes', code: 'DIR' },
];

type Place = { drawer: string } | { doc: string } | null;
type Step =
  | { at: 'choose' }
  | { at: 'reading'; done: number; of: number }
  | { at: 'refused'; said: DeskTermId }
  | { at: 'plan'; plan: ImportPlan; fits: boolean }
  | { at: 'script'; plan: ScriptPlan; fits: boolean }
  | { at: 'making'; done: number; of: number }
  | { at: 'done'; made: Made }
  | { at: 'undone' };

/** Where it goes as she opens the window: a Doc she chose, the Project she is in, her one Project, or on its own. */
function firstPlace(ask: ImportAsk): Place {
  if (ask.doc) {
    const set = getProject(ask.doc);
    if (set && !set.deletedAt) return isAutoSet(set) ? (set.drawerId ? { drawer: set.drawerId } : null) : { doc: set.id };
  }
  if (ask.place !== undefined) return ask.place ? { drawer: ask.place } : null;
  const here = placeNow();
  if (here) return { drawer: here };
  const mine = getDrawers().filter((d) => !d.deletedAt);
  return mine.length === 1 ? { drawer: mine[0].id } : null;
}

const SCRIPT_TYPE: Record<ScriptElType, string> = { scene: 'Scene Heading', action: 'Action', character: 'Character', paren: 'Parenthetical', dialogue: 'Dialogue', transition: 'Transition', shot: 'Shot', general: 'General' };
const escapeHtml = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** The first page of one Section as it will be made, drawn as the Export window draws a page. */
function ImportSheet({ section }: { section: PlanSection }) {
  const urls = useMemo(() => section.pictures.map((p) => URL.createObjectURL(new Blob([p.data as BlobPart], { type: p.type }))), [section]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  const html = useMemo(() => {
    const body = markdownToHtml(section.text.replace(/\u0001(\d+)\u0001/g, '\uE000$1\uE000'), { scenes: !section.titlePage })
      .replace(/<p[^>]*>\s*\uE000(\d+)\uE000\s*<\/p>/g, (_, n: string) => `<img class="wz-importwin-pic" src="${urls[Number(n)]}" alt="">`)
      .replace(/\uE000\d+\uE000/g, '');
    if (section.titlePage) return `<div data-title-page="">${body}</div>`;
    return (section.name ? `<h2>${escapeHtml(section.name)}</h2>` : '') + body;
  }, [section, urls]);
  return <div className="wz-export-sheet wz-export-word wz-importwin-sheet" data-export-sheet="import" style={{ fontFamily: "'Times New Roman', Tinos, Times, serif" }} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A screenplay's first lines, each as its own kind. */
function ScriptSheet({ plan }: { plan: ScriptPlan }) {
  const first = plan.sections[0]?.elements ?? [];
  return (
    <div className="wz-export-sheet wz-export-word wz-export-fdx wz-importwin-sheet" data-export-sheet="import">
      {first.slice(0, 60).map((l, i) => <p key={i} data-type={SCRIPT_TYPE[l.t]}>{l.text}</p>)}
    </div>
  );
}

const draw = () => new Promise<void>((r) => { setTimeout(r, 0); });
const stop = (e: SyntheticEvent) => e.stopPropagation();
const num = (n: number) => n.toLocaleString('en-US');
const glyph = (d: ReactNode, size?: number) => (
  <svg className="wz-export-glyph" style={size ? { width: size, height: size } : undefined} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
/** An arrow up out of a tray: Import, the sister of Export's arrow down. */
const InIcon = ({ size }: { size?: number }) => glyph(<path d="M12 15V4M7 9l5-5 5 5M4 15v5h16v-5" />, size);
const FileIcon = () => glyph(<><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>);
const DocIcon = () => glyph(<path d="M3 6h6l2 2h10v11H3z" />);
const NoteIcon = () => glyph(<path d="M5 5h14M5 9h14M5 13h9M5 19h4" />);
const TableIcon = () => glyph(<path d="M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14" />);
const PicIcon = () => glyph(<><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 2-2 5 5" /><circle cx="15.5" cy="9" r="1.3" /></>);
const FlagIcon = () => glyph(<path d="M6 21V4h11l-2.5 4L17 12H6" />);
const ArrowIcon = () => glyph(<path d="M4 12h15M13 6l6 6-6 6" />);
const SceneIcon = () => glyph(<path d="M4 10h16v9H4zM4 10l15-4M8 9l2.5-3M13 8l2.5-3" />);
const SheetsIcon = () => glyph(<path d="M7 7V4h11v13h-3M5 7h10v13H5z" />);
const TitleIcon = () => glyph(<path d="M6 3h12v18H6zM9 8h6M9 12h6" />);

export function ImportWindow({ ask }: { ask: ImportAsk }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const navigate = useNavigate();
  const projects = useProjects();
  const [place, setPlace] = useState<Place>(() => firstPlace(ask));
  const [listOpen, setListOpen] = useState(false);
  const [files, setFiles] = useState<File[] | null>(null);
  const [scriv, setScrivState] = useState<ScrivGiven | null>(null);
  const [notes, setNotes] = useState(ask.start === 'notes');
  const [stage, setStage] = useState<PanelStage>('open');
  const [step, setStep] = useState<Step>({ at: 'choose' });
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const [shown, setShown] = useState(0);
  const [names, setNames] = useState<Record<number, string>>({});
  const [naming, setNaming] = useState<number | null>(null);
  const [newName, setNewName] = useState<string | null>(null);   // the new Page's name where she typed one
  const box = useRef<HTMLDivElement | null>(null);
  const chooser = useRef<HTMLInputElement | null>(null);
  const folders = useRef<HTMLInputElement | null>(null);
  const live = useRef(true);
  const taking = useRef(false);
  const inPanel = !!scriv || notes;
  taking.current = step.at === 'choose' && !inPanel;
  const busy = step.at === 'making' || (inPanel && stage === 'busy');
  useHeldFocus(box, 'import');
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  // the keys stay the window's: a button she pressed goes when the window changes under it
  useEffect(() => { const b = box.current; if (b && !b.contains(document.activeElement)) b.focus(); }, [step.at, inPanel, stage]);

  const say = (k: DeskTermId, vals: Record<string, string>) => t(k).replace(/\{(\w+)\}/g, (m, v: string) => vals[v] ?? m);
  const count = (n: number, one: DeskTermId, many: DeskTermId) => say(n === 1 ? one : many, { n: num(n) });
  const nameOfProject = (id: string) => projects.find((p) => p.id === id)?.name ?? t('reorgUntitled');
  const placeName = !place ? t('nwOnItsOwn') : 'doc' in place ? getProject(place.doc)?.title || t('reorgUntitled') : nameOfProject(place.drawer);
  const toChoose = () => { setFiles(null); setStep({ at: 'choose' }); setShown(0); setNames({}); setNaming(null); setNewName(null); };
  // a name she typed (a chapter's, or the new Page's) stands in for the file's own; the words are never edited here
  const herName = newName?.replace(/\s+/g, ' ').trim() || null;
  const named = (p: ImportPlan): ImportPlan => {
    const out = Object.keys(names).length ? { ...p, sections: p.sections.map((s, i) => (names[i] === undefined ? s : { ...s, name: names[i] })) } : p;
    return herName ? { ...out, title: herName } : out;
  };
  const rename = (i: number, v: string) => { setNaming(null); const name = v.replace(/\s+/g, ' ').trim(); setNames((all) => { const next = { ...all }; if (name) next[i] = name; else delete next[i]; return next; }); };

  const openScriv = (given: ScrivGiven) => { setStage('open'); setScrivState(given); };
  const openNotes = () => { setStage('open'); setNotes(true); };
  const closePanel = () => { setScrivState(null); setNotes(false); setStage('open'); };
  // a single zip is a Scrivener Project unless it holds a web page or is an e-book: its list of parts says which (the reader for that loads only for a zip)
  const take = (got: File[]) => {
    const scrivx = got.some((f) => /\.scrivx$/i.test(f.name));
    if (scrivx) { openScriv({ kind: 'alone', name: got[0].name }); return; }
    if (got.length !== 1 || !/\.zip$/i.test(got[0].name)) { setFiles(got); return; }
    void import('../../store/importFile/zipKind').then(({ holdsDraft }) => holdsDraft(got[0])).catch(() => false).then((draft) => { if (draft) setFiles(got); else openScriv({ kind: 'zip', file: got[0], name: got[0].name }); });
  };
  const pick = (accept: string) => { const c = chooser.current; if (!c) return; c.accept = accept; c.click(); };
  const byWay = (w: Way) => {
    if (w.kind === 'scrivener') { folders.current?.click(); return; }
    if (w.kind === 'notes') { openNotes(); return; }
    pick(w.accept!);
  };

  // a file dragged anywhere over the app while the window is open is taken here: without this the browser would leave the app to show it
  useEffect(() => {
    let depth = 0;
    const ofFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
    const end = () => { depth = 0; setOver(false); };
    const enter = (e: DragEvent) => { if (!ofFiles(e)) return; e.preventDefault(); depth += 1; if (taking.current) setOver(true); };
    const out = (e: DragEvent) => { if (!ofFiles(e)) return; depth -= 1; if (depth <= 0) end(); };
    const hold = (e: DragEvent) => { if (!ofFiles(e)) return; e.preventDefault(); e.dataTransfer!.dropEffect = taking.current ? 'copy' : 'none'; };
    const drop = (e: DragEvent) => {
      if (!ofFiles(e)) return;
      e.preventDefault(); end();
      if (!taking.current) return;
      // a folder is read through its entry, which the browser hands over only now
      const folder = Array.from(e.dataTransfer?.items ?? []).map((i) => i.webkitGetAsEntry?.()).find((x) => x?.isDirectory);
      if (folder) { openScriv({ kind: 'dir', entry: folder as unknown as DroppedEntry }); return; }
      const got = Array.from(e.dataTransfer?.files ?? []);
      if (got.length) take(got);
    };
    const on: Array<[string, (e: DragEvent) => void]> = [['dragenter', enter], ['dragleave', out], ['dragover', hold], ['drop', drop]];
    for (const [k, f] of on) window.addEventListener(k, f as EventListener);
    return () => { for (const [k, f] of on) window.removeEventListener(k, f as EventListener); };
  }, []);

  useEffect(() => {
    if (!files) return;
    let stale = false;
    const now = (s: Step) => { if (!stale && live.current) setStep(s); };
    setNewName(null);
    void (async () => {
      const { draft, pictures } = sortFiles(files);
      now({ at: 'reading', done: 0, of: 1 });
      try {
        if (!draft) throw new Refusal('importUnknownKind');
        const bytes = new Uint8Array(await draft.arrayBuffer());
        // a screenplay file makes a script, each line as its own kind (store/importFile/script)
        const script = scriptFormat(draft.name, bytes);
        if (script) {
          await draw();
          const found = planScript(await readScript(script, bytes), draft.name);
          now({ at: 'script', plan: found, fits: await roomForScript(found) });
          return;
        }
        const beside = new Map<string, Uint8Array>();
        for (const p of pictures) beside.set(p.name.toLowerCase(), new Uint8Array(await p.arrayBuffer()));
        const read = await readDraft(draft.name, bytes, { beside, progress: async (done, of) => { now({ at: 'reading', done, of }); await draw(); } });
        await draw();
        const plan = planImport(read, draft.name, { keepPictures: !!getCurrentUser() });
        setShown(0); setNames({}); setNaming(null);
        now({ at: 'plan', plan, fits: await roomFor(plan) });
      } catch (e) {
        // a file that could not be read at all (taken away, locked by another program, not what it says): one plain line, and nothing is made
        now({ at: 'refused', said: e instanceof Refusal ? e.why : 'importUnread' });
      }
    })();
    return () => { stale = true; };
  }, [files]);

  /** The set her words go into: the Doc she chose, or her Project's own holder of single Pages (made if it has none). */
  const holderOf = (drawer: string): string => setsOfDrawer(drawer).find((s) => isAutoSet(s))?.id ?? (newTargetOf(drawer, t('reorgUntitled')) as { binderId: string }).binderId;
  const freshFor = (p: ImportPlan): boolean => (!place ? p.sections.length > 1 || !!p.sections[0]?.name : 'doc' in place ? makesDoc(p, place.doc) : p.sections.length > 1 || !!p.sections[0]?.name);

  const make = async (plan: ImportPlan) => {
    const of = plan.sections.length;
    const into: Into = !place ? null : 'doc' in place ? place.doc : freshFor(plan) ? { drawer: place.drawer } : holderOf(place.drawer);
    setStep({ at: 'making', done: 0, of });
    await draw();
    const made = await makeFile(named(plan), into, 'manuscript', async (done) => { setStep({ at: 'making', done, of }); await draw(); });
    setStep({ at: 'done', made });
  };
  const makeTheScript = async (plan: ScriptPlan) => {
    const of = plan.sections.length;
    const into = !place ? null : 'doc' in place ? place.doc : holderOf(place.drawer);
    setStep({ at: 'making', done: 0, of });
    await draw();
    const made = await makeScript(herName ? { ...plan, name: herName } : plan, into, async (done) => { setStep({ at: 'making', done, of }); await draw(); });
    setStep({ at: 'done', made });
  };
  const paste = () => {
    if (!text.trim()) return;
    let id: string;
    if (place) id = importDraft('doc' in place ? place.doc : holderOf(place.drawer), 'manuscript', text).id;
    else id = makePasted(text);
    flushNow();
    const back = backTo();
    closeImport();
    navigate(`/page/${id}`, back);
  };
  const open = (made: Made) => {
    const e = made.entryIds.map((id) => getJournalEntry(id)).find((x) => x && !x.deletedAt);
    if (!e) return;
    const back = backTo();
    closeImport();
    navigate(routeForEntry(e), back);
  };

  // what stays behind, each counted from this file, and nothing it does not have
  const behind = (p: ImportPlan): string[] => {
    const b = p.behind, out: string[] = [];
    const n = (v: number, one: DeskTermId, many: DeskTermId) => { if (v) out.push(count(v, one, many)); };
    n(b.comments, 'importFileCommentOne', 'importFileComments');
    n(b.textBoxes, 'importFileBoxOne', 'importFileBoxes');
    if (b.headers && b.footers) out.push(t('importFileHeaderFooter'));
    else if (b.headers) out.push(t('importFileHeader'));
    else if (b.footers) out.push(t('importFileFooter'));
    if (b.fonts) out.push(t('importFileFonts'));
    if (b.frontMatter) out.push(t('importFileFrontMatter'));
    if (b.contents) out.push(t('importFileContents'));
    n(b.hiddenText, 'importFileHiddenOne', 'importFileHidden');
    n(b.pictures, 'importFilePictureOne', 'importFilePictures');
    if (b.cover) out.push(t('importFileCover'));
    n(b.linkedPictures, 'importFileLinkedOne', 'importFileLinked');
    n(b.charts, 'importFileChartOne', 'importFileCharts');
    n(b.objects, 'importFileDrawingOne', 'importFileDrawings');
    n(b.equations, 'importFileEquationOne', 'importFileEquations');
    n(files ? sortFiles(files).more : 0, 'importFileMoreOne', 'importFileMore');   // she chose several drafts: one is opened at a time
    return out;
  };
  // and for a script, what a line here does not keep
  const left = (p: ScriptPlan): string[] => {
    const b = p.behind, out: string[] = [];
    const n = (v: number, one: DeskTermId, many: DeskTermId) => { if (v) out.push(count(v, one, many)); };
    n(b.notes, 'importScriptNoteOne', 'importScriptNotes');
    n(b.revisions, 'importScriptRevisionOne', 'importScriptRevisions');
    n(b.tags, 'importScriptTagOne', 'importScriptTags');
    if (b.lockedPages) out.push(t('importScriptLocked'));
    n(b.sceneNumbers, 'importScriptNumberOne', 'importScriptNumbers');
    n(b.pictures, 'importFilePictureOne', 'importFilePictures');
    n(b.emphasis, 'importScriptEmphasisOne', 'importScriptEmphasis');
    n(b.lyrics, 'importScriptLyricOne', 'importScriptLyrics');
    n(b.centred, 'importScriptCentredOne', 'importScriptCentred');
    n(b.pageBreaks, 'importScriptBreakOne', 'importScriptBreaks');
    n(b.synopses, 'importScriptSynopsisOne', 'importScriptSynopses');
    n(b.setAside, 'importScriptAsideOne', 'importScriptAside');
    n(b.headings, 'importScriptHeadingOne', 'importScriptHeadings');
    n(b.omitted, 'importScriptOmittedOne', 'importScriptOmitted');
    if (p.title && place && 'doc' in place && scriptInto(place.doc)) out.push(t('importScriptTitleStays'));
    const got = files ? sortFiles(files) : null;
    n(got ? got.more + got.pictures.length : 0, 'importFileMoreOne', 'importFileMore');
    return out;
  };

  const stays = (lines: string[]) => lines.length > 0 && <>
    <h3 className="wz-file-next">{t('importFileStays')}</h3>
    <ul className="wz-file-behind" data-file-behind>{lines.map((s) => <li key={s}><FlagIcon /><span>{s}</span></li>)}</ul>
  </>;

  /** the app's words with a name of hers among them, the name marked as hers (Nomad writes only the app's own in small letters: styles/nomad-letters.css) */
  const withHers = (k: DeskTermId, name: string) => { const [before, after = ''] = t(k).split('{name}'); return <>{before}<span className="wz-importwin-name">{name}</span>{after}</>; };
  const where = (fresh: boolean, docName: string) => {
    if (fresh) return withHers('importFileNewDoc', docName);
    return place ? withHers('importFileInto', placeName) : t('importPageOnItsOwn');
  };

  // "A new Page:" with its name in a field (Fable, Dec 27): it starts as the file says; Escape gives that back; emptied, it is the file's again
  const nameField = (asFile: string) => {
    const [lead, tail = ''] = say('importFileNewDoc', { name: '\u0001' }).split('\u0001');
    return <>
      <span>{lead}</span>
      <input type="text" className="wz-importwin-name" data-import-name="" aria-label={t('exportName')} spellCheck={false} autoComplete="off" value={newName ?? asFile}
        onChange={(e) => setNewName(e.target.value)} onBlur={(e) => { if (!e.target.value.trim()) setNewName(null); }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== 'Escape') return;
          e.preventDefault(); e.stopPropagation();   // (the window is not closed from a field)
          if (e.key === 'Escape') setNewName(null);
          box.current?.focus();
        }} />
      {tail && <span>{tail}</span>}
    </>;
  };

  const see = (page: ReactNode, fits: boolean, label: string, go: () => void) => (
    <section className="wz-export-see">
      <div className="wz-export-preview">{page}</div>
      <p className="wz-export-said" role={fits ? undefined : 'status'} data-file-says="">{t(fits ? 'importFileUndoSays' : 'importFileNoRoom')}</p>
      <button type="button" className="wz-export-go" data-file-go="" disabled={!fits} onClick={go}><InIcon /> {label}</button>
    </section>
  );

  let body: ReactNode, sum = '';
  if (scriv) {
    body = <Suspense fallback={null}><ImportScriv given={scriv} projectId={!place ? '' : 'doc' in place ? place.doc : place.drawer} onCancel={closePanel} onAnother={() => { closePanel(); folders.current?.click(); }} onOpened={closeImport} onStage={setStage} /></Suspense>;
  } else if (notes) {
    body = <Suspense fallback={null}><ImportNotes onCancel={closePanel} onOpened={closeImport} onStage={setStage} /></Suspense>;
  } else if (step.at === 'choose') {
    body = (
      <div className="wz-export-cols wz-importwin-choose">
        <section className="wz-export-ways wz-importwin-ways" aria-label={t('importWaysIn')}>
          <h3>{t('importWaysIn')}</h3>
          <div className="wz-export-cards" data-import-types="">
            {WAYS.map((w, i) => (
              <div key={w.kind} className="wz-export-card" data-import-way={w.kind}>
                {theme === 'flux' && <span className="wz-export-code" aria-hidden="true">{`[${String(i + 1).padStart(2, '0')}] ${w.code}`}</span>}
                <button type="button" className="wz-export-pick" {...(w.kind === 'scrivener' ? { 'data-import-scriv-open': '' } : {})} onClick={() => byWay(w)}>
                  {theme === 'nomad' ? <span className="wz-export-halo" data-export-halo=""><KindArt kind={w.kind} /></span> : <KindArt kind={w.kind} />}
                  <span className="wz-export-name">{t(w.name)}</span>
                  <span className="wz-export-for">{w.ends}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="wz-importwin-mid">
          <div className="wz-importwin-zone" data-import-zone="" data-over={over ? '' : undefined} data-quiet={text.trim() ? '' : undefined}>
            <InIcon size={88} />
            <p {...(over ? { 'data-import-drop': '' } : {})}>{t(over ? 'importFileDropNow' : 'importDropHere')}</p>
            <button type="button" className={text.trim() ? 'wz-export-btn' : 'wz-export-go'} data-import-open="" onClick={() => pick(ACCEPT)}><FileIcon /> {t('importFileOpen')}</button>
          </div>
        </section>
        <section className="wz-importwin-paste">
          <h3>{t('importPasteHead')}</h3>
          <textarea className="import-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('importPastePlaceholder')} aria-label={t('importPasteAria')} />
          {text.trim() !== '' && <button type="button" className="wz-export-go" data-import-paste-go="" onClick={paste}>{t('importFileMakeOne')}</button>}
        </section>
      </div>
    );
  } else if (step.at === 'plan') {
    const p = named(step.plan), one = p.sections.length === 1, fresh = freshFor(step.plan);
    const has = (n: number, icon: ReactNode, a: DeskTermId, b: DeskTermId) => (n > 0 ? <li>{icon}<span>{count(n, a, b)}</span></li> : null);
    const nameOf = (s: PlanSection) => s.name ?? (one ? t('importFileOnePage') : t('importFileFirst'));
    const at = Math.min(shown, p.sections.length - 1);
    // a chapter's name is hers to change: a press on the name of the row already pressed (one unnamed Page is no chapter)
    const renames = (s: PlanSection) => !(one && !s.name);
    sum = count(p.words, 'importFileWordsOne', 'importFileWords');
    body = (
      <div className="wz-export-cols wz-importwin-plan">
        <section className="wz-importwin-left">
          <h3>{t('importFileYours')}</h3>
          <ul className="wz-folder-tree" data-file-yours>
            <li className="is-root"><FileIcon /><span>{p.fileName}</span><i>{count(p.words, 'importFileWordsOne', 'importFileWords')}</i></li>
            {has(p.notes, <NoteIcon />, 'importFileNoteOne', 'importFileNotes')}
            {has(p.tables, <TableIcon />, 'importFileTableOne', 'importFileTables')}
            {has(p.pictures, <PicIcon />, 'importFilePictureOne', 'importFilePictures')}
          </ul>
          {stays(behind(p))}
          {p.tracked && <p className="wz-folder-quiet" data-file-tracked>{t('importFileTracked')}</p>}
          {/* (the sentence's three stars stay on one line) */}
          {p.spaced > 0 && <p className="wz-folder-quiet" data-file-spaced>{count(p.spaced, 'importFileSpacedOne', 'importFileSpaced').replace('* * *', '*\u00a0*\u00a0*')}</p>}
          {p.behind.pictures > 0 && !getCurrentUser() && <p className="wz-folder-quiet" data-file-signin>{t('importFileSignIn')}</p>}
          <h3 className="wz-file-next">{t('importFileWillMake')}</h3>
          <p className="wz-file-where" data-file-where><DocIcon />{fresh ? nameField(p.title ?? p.fileName) : <span>{where(fresh, p.title ?? p.fileName)}</span>}</p>
          <ol className="wz-importwin-secs" data-file-sections>
            {p.sections.map((s, i) => (
              <li key={i} data-level={s.level}>
                {naming === i ? (
                  <input className="wz-importwin-rename" data-import-rename="" autoFocus defaultValue={nameOf(s)} aria-label={nameOf(s)} onFocus={(e) => e.currentTarget.select()}
                    onBlur={(e) => rename(i, e.currentTarget.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); rename(i, e.currentTarget.value); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setNaming(null); } }} />
                ) : (
                  <button type="button" aria-pressed={i === at} onClick={(e) => { if (i === at && renames(s) && (e.detail === 0 || (e.target as HTMLElement).closest('[data-name]'))) setNaming(i); else setShown(i); }}>
                    <span data-name="">{nameOf(s)}</span><i>{count(s.words, 'importFileWordsOne', 'importFileWords')}</i>
                  </button>
                )}
              </li>
            ))}
          </ol>
        </section>
        {see(<ImportSheet key={`${at}:${names[at] ?? ''}`} section={p.sections[at]} />, step.fits, one ? t('importFileMakeOne') : say('importFileMake', { n: num(p.sections.length) }), () => { void make(step.plan); })}
      </div>
    );
  } else if (step.at === 'script') {
    const p = step.plan, into = place && 'doc' in place ? scriptInto(place.doc) : null;
    sum = count(p.pages, 'importScriptPageOne', 'importScriptPages');
    body = (
      <div className="wz-export-cols wz-importwin-plan">
        <section className="wz-importwin-left">
          <h3>{t('importFileYours')}</h3>
          <ul className="wz-folder-tree" data-file-yours>
            <li className="is-root"><FileIcon /><span>{p.fileName}</span><i>{count(p.lines, 'importScriptLineOne', 'importScriptLines')}</i></li>
            {p.title && !into && <li><TitleIcon /><span>{t('importScriptTitlePage')}</span></li>}
          </ul>
          {stays(left(p))}
          {p.dual > 0 && <p className="wz-folder-quiet" data-file-dual>{count(p.dual, 'importScriptDualOne', 'importScriptDual')}</p>}
          {p.merged > 0 && <p className="wz-folder-quiet" data-file-merged>{say('importScriptMerged', { n: num(MOST_SECTIONS) })}</p>}
          <h3 className="wz-file-next">{t('importFileWillMake')}</h3>
          <p className="wz-file-where" data-file-where><DocIcon />{into ? <span>{withHers('importFileInto', into.title)}</span> : nameField(p.name)}</p>
          <ul className="wz-folder-tree" data-script-counts>
            <li className="is-root"><SceneIcon /><span>{count(p.scenes, 'importScriptSceneOne', 'importScriptScenes')}</span></li>
            <li className="is-root"><SheetsIcon /><span>{count(p.pages, 'importScriptPageOne', 'importScriptPages')}</span></li>
          </ul>
          {p.sections.length > 1 && (
            <ol className="wz-file-sections wz-file-acts" data-file-sections>
              {p.sections.map((s, i) => <li key={i}><span>{s.name ?? t('importScriptOpening')}</span><i>{count(s.scenes, 'importScriptSceneOne', 'importScriptScenes')}</i></li>)}
            </ol>
          )}
          {p.speakers.length > 0 && <>
            <h3 className="wz-file-next">{t('importScriptSpeaks')}</h3>
            <ol className="wz-file-sections" data-script-speakers>
              {p.speakers.map((s) => <li key={s.name}><span>{s.name}</span><i>{num(s.speeches)}</i></li>)}
            </ol>
          </>}
        </section>
        {see(<ScriptSheet plan={p} />, step.fits, p.sections.length === 1 ? t('importScriptMake') : say('importFileMake', { n: num(p.sections.length) }), () => { void makeTheScript(p); })}
      </div>
    );
  } else {
    const name = files ? sortFiles(files).draft?.name ?? files[0]?.name ?? '' : '';
    body = (
      <div className="wz-folder-middle wz-importwin-middle">
        {step.at === 'reading' && <>
          <p className="wz-folder-said" role="status" data-file-reading>{say('importFileReading', { name })}</p>
          <progress value={step.done} max={Math.max(1, step.of)} />
        </>}
        {step.at === 'making' && <>
          <p className="wz-folder-said" role="status">{say('importFileMaking', { n: num(step.done), m: num(step.of) })}</p>
          <progress value={step.done} max={Math.max(1, step.of)} />
        </>}
        {step.at === 'refused' && <><p data-file-name>{name}</p><p className="wz-folder-said" role="status" data-file-refused={step.said}><FlagIcon /> {t(step.said)}</p></>}
        {step.at === 'undone' && <p className="wz-folder-said" role="status" data-file-undone>{t('importFileUndone')}</p>}
        {(step.at === 'refused' || step.at === 'undone') && <button type="button" className="wz-export-go" data-file-another onClick={() => { toChoose(); }}><FileIcon /> {t('importFileAnother')}</button>}
        {step.at === 'done' && <>
          <p className="wz-folder-said" role="status" data-file-done><TickIcon /> {step.made.projectId ? say('importFileDone', { name: getProject(step.made.projectId) && isAutoSet(getProject(step.made.projectId)) ? placeName : getProject(step.made.projectId)?.title ?? placeName }) : t('importDoneLoose')}</p>
          {step.made.lostPictures > 0 && <p className="wz-folder-quiet" data-file-lost>{count(step.made.lostPictures, 'importFileLostOne', 'importFileLost')}</p>}
          <div className="wz-importwin-doneacts">
            <button type="button" className="wz-export-btn" data-file-undo onClick={() => { void undoFile(step.made); setStep({ at: 'undone' }); }}><BackIcon /> {t('importFileUndo')}</button>
            <button type="button" className="wz-export-go" data-file-open-made onClick={() => open(step.made)}><ArrowIcon /> {t('importFileGo')}</button>
          </div>
          <p className="wz-folder-quiet">{t('importFileUndoSays')}</p>
        </>}
      </div>
    );
  }

  const atStart = !inPanel && (step.at === 'choose' || step.at === 'done');
  const back = () => { if (inPanel) closePanel(); else if (atStart) closeImport(); else toChoose(); };
  const places: { key: string; name: string; value: Place }[] = [
    ...projects.map((p) => ({ key: p.id, name: p.name || t('reorgUntitled'), value: { drawer: p.id } as Place })),
    { key: 'own', name: t('nwOnItsOwn'), value: null },
  ];
  const chosen = !place ? 'own' : 'drawer' in place ? place.drawer : '';

  // on the body, as the Export window stands: nothing of the screen or the rail under it moves or takes its presses
  return createPortal(
    <div className="wz-export-over wz-importwin-over" data-import-file={step.at === 'choose' ? undefined : ''} data-import-window="" data-at={scriv ? 'scrivener' : notes ? 'notes' : step.at} onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div className="wz-export wz-importwin" role="dialog" aria-modal="true" aria-label={t('importHead')} tabIndex={-1} ref={box}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') { e.preventDefault(); if (listOpen) setListOpen(false); else if (!busy) closeImport(); return; }
          if (e.key === 'Tab') tabRound(e, box.current);
        }}>
        <header className="wz-export-head">
          <button type="button" className="wz-export-icon" data-import-back="" {...(atStart || inPanel ? {} : { 'data-file-cancel': '' })} aria-label={t('reorgPubBack')} title={t('reorgPubBack')} disabled={busy} onClick={back}><BackIcon /></button>
          <InIcon />
          <span className="wz-importwin-where">
          <span className="wz-export-title">{t('importHead')}</span>
          {/* a folder of notes makes a Project of its own, so it asks for none */}
          {!notes && theme === 'machina' && <span aria-hidden="true">·</span>}
          {!notes && <span className="wz-importwin-place">
            <button type="button" data-import-place="" aria-haspopup="true" aria-expanded={listOpen} disabled={busy || step.at === 'done' || (inPanel && stage === 'done')} onClick={() => setListOpen((o) => !o)}>
              <b>{place ? withHers('importFileInto', placeName) : placeName}</b><span aria-hidden="true">▾</span>
            </button>
            {listOpen && (
              <ul className="wz-new-list wz-importwin-places" data-import-places="">
                {places.map((p) => <li key={p.key}><button type="button" aria-pressed={p.key === chosen} onClick={() => { setPlace(p.value); setListOpen(false); }}>{p.value ? <span className="wz-importwin-name">{p.name}</span> : p.name}</button></li>)}
              </ul>
            )}
          </span>}
          </span>
          <span className="wz-export-sum" data-export-sum="">{sum}</span>
          <button type="button" className="wz-export-icon wz-export-close" data-file-close="" {...(notes ? { 'data-folder-close': '' } : {})} aria-label={t('importFileClose')} title={t('importFileClose')} disabled={busy} onClick={closeImport}>×</button>
        </header>
        {body}
        <input ref={chooser} type="file" multiple hidden accept={ACCEPT} data-import-file-input onChange={(e) => { const got = Array.from(e.target.files ?? []); e.target.value = ''; if (got.length) take(got); }} />
        <input ref={folders} type="file" multiple hidden data-import-scriv-input {...{ webkitdirectory: '' }} onChange={(e) => { const got = Array.from(e.target.files ?? []); e.target.value = ''; if (got.length) openScriv({ kind: 'files', files: got }); }} />
      </div>
    </div>,
    document.body,
  );
}
