import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getBinderPages, getDrawer, getJournalEntries, getJournalEntry, getProject, getProjects, getSystemKind, importDraft, isAutoSet } from '../store/persistence';
import { compareSections, isDefaultRoot } from '../store/place';
import { firstLine } from '../store/entryText';
import { useLexicon } from '../store/themeLexicon';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { DeskFrame, useDeskFrameViewport } from '../components/DeskFrame';
import { useCascade } from '../components/Cascade';
import { routeForEntry } from '../store/routeForEntry';
import { askReturn, getWayBack } from '../store/wayBack';
import type { JournalEntry, Project } from '../types';
import type { DroppedEntry, ScrivGiven } from '../store/importFile/scrivFolder';

// VW — the Import door. A plain paste surface (a real <textarea> — intentionally
// non-generative: no forward-only, no modes, normal paste) for the writer's own
// work flowing IN. Lands as one binder page (manuscript or a support page) with
// provenance stamped, then behaves as a normal page. One page per import, any length (v1).
//
// TRUST, Dec 19 (Nick approved the door, 12:54 pm): the door is a row in the Projects pop-out (reorg/panels/ProjectsPanel.tsx), so the screen
// stands under TODAY'S rail (a DeskFrame, as a tag's view does) and no longer under the old DeskRail; its words come from the lexicon, moved out of
// this file whole; and Back returns her to the Page she left (its scroll and caret, as the Pages' way back keeps them), not to /drawers.
// Before: the door lived on the /drawers page ("↓ Import a draft"), a route nothing in today's app leads to. PARKED, not deleted (the lines this file stood on):
//   <Link to="/drawers" className="btn-quiet import-back">&larr; {lexMany('drawer')}</Link>   (step one's way back, to the old Drawers page)
//   <Link to={id ? `/project/${id}` : '/drawers'} className="btn-quiet import-back">&larr; Back</Link>   (the paste step's way back)
//   the screen's words were written here: "Import a draft", "Which {binder}?", "Paste your draft", the three kinds and "Import as a page" (now the lexicon's, same words)

// IMPORT A DRAFT OPENS A FILE (EXPORT; Fable's import-file-brief-dec24.md): the same door takes a file, chosen or dropped anywhere on the screen. The paste box stays as it was, below. The readers and the
// plan screen (pages/ImportFile.tsx) load only when she opens a file, so the list of endings the chooser asks for is written here too (store/importFile/open.ts holds the readers' own).
const ImportFile = lazy(() => import('./ImportFile'));
const ACCEPT = '.docx,.docm,.dotx,.doc,.odt,.ott,.md,.markdown,.mdown,.mkd,.txt,.text,.html,.htm,.xhtml,.rtf,.epub,.fdx,.fountain,.spmd,.highland,.fadein,image/png,image/jpeg,image/webp,image/gif,.zip,.scrivx';
// A SCRIVENER PROJECT (Fable's scrivener-import-brief-dec24.md) is a folder: she chooses it with its own button, drops it, or gives a zip of it. Its reader and its plan screen load only then.
const ImportScriv = lazy(() => import('./ImportScriv'));
/** Files that are a Scrivener project and not a draft: a zip of one, or its .scrivx alone (which is not enough, and is told so). */
const scrivOf = (files: File[]): ScrivGiven | null => {
  if (files.some((f) => /\.scrivx$/i.test(f.name))) return { kind: 'alone', name: files[0].name };
  return files.length === 1 && /\.zip$/i.test(files[0].name) ? { kind: 'zip', file: files[0], name: files[0].name } : null;
};
/** The name of what she gave, for the line that says it waits for her to choose where it goes. */
const givenName = (g: ScrivGiven): string => (g.kind === 'dir' ? g.entry.name : g.kind === 'files' ? (g.files[0] as File & { webkitRelativePath?: string })?.webkitRelativePath?.split('/')[0] ?? '' : g.name);

type ImportKind = Extract<NonNullable<JournalEntry['pageType']>, 'manuscript' | 'research' | 'note'>;
export const KIND_CHOICES: { key: ImportKind; label: DeskTermId; hint: DeskTermId }[] = [
  { key: 'manuscript', label: 'importKindManuscript', hint: 'importKindManuscriptHint' },
  { key: 'research', label: 'importKindResearch', hint: 'importKindResearchHint' },
  { key: 'note', label: 'importKindNote', hint: 'importKindNoteHint' },
];
const fill = (s: string, vals: Record<string, string>): string => Object.entries(vals).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(v), s);
const cutAtWord = (s: string): string => (s.length <= 60 ? s : `${s.slice(0, 60).replace(/\s+\S*$/, '')}…`);

/** The Page the rail stands on while this screen is open: the one she pressed the row on, else the one she last left, else her latest Page. Null when she has none (the screen then keeps the old, unframed look). */
export function standIn(fromId: string | undefined): JournalEntry | null {
  const named = fromId ? getJournalEntry(fromId) : null;
  if (named && !named.deletedAt) return named;
  const left = getWayBack()?.entryId;
  const gone = left ? getJournalEntry(left) : null;
  if (gone && !gone.deletedAt) return gone;
  const live = getJournalEntries().filter((e) => !e.deletedAt && !e.purgedAt && e.pageType !== 'board' && getSystemKind(e) === undefined);
  live.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
  return live[0] ?? null;
}

const nothing = (): void => {};

/** A Project's name as her lists show it. The set the app made (Top Drawer's, or an empty Drawer's) is never shown by its own title: it wears its Drawer's name,
 *  and the first Drawer wears the theme's word for it while it keeps its born-with name. */
export function shownName(p: Project | null | undefined, t: (k: DeskTermId) => string): string {
  const d = p && isAutoSet(p) && p.drawerId ? getDrawer(p.drawerId) : null;
  return d ? (isDefaultRoot(d) ? t('placeRootName') : d.name) : p?.title ?? '';
}

/** Today's rail and its pop-outs round the screen (a tag's view does the same): a DeskFrame mounts, so the old DeskRail does not. */
export function Framed({ entry, children }: { entry: JournalEntry; children: ReactNode }) {
  const navigate = useNavigate();
  const project = entry.projectId ? getProject(entry.projectId) ?? null : null;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: '', memberships: [], onOpenPortToBoard: nothing, onOpenPin: nothing }, project, navigate });
  return (
    <div className="desk-frame-host wz-import-host" data-import-frame>
      <DeskFrame pageKind="prose" strip={cascade.strip} cascadeLayers={cascade.layers}>
        <div className="import-draft is-framed">{children}</div>
      </DeskFrame>
    </div>
  );
}

export function ImportDraft() {
  const navigate = useNavigate();
  const { t: lex, tMany: lexMany } = useLexicon();
  const { t } = useDeskLexicon();
  const { id } = useParams<{ id: string }>();
  const from = (useLocation().state as { importFrom?: string } | null)?.importFrom;
  const framed = useDeskFrameViewport();
  const stand = useMemo(() => (framed ? standIn(from) : null), [framed, from]);
  // Binder-scoped (/project/:id/import) knows its target; the unscoped door picks one first. With one Project there is no question (Fable, Dec 25, on the walk).
  const [binderId, setBinderId] = useState<string | null>(() => { const mine = id ? [] : getProjects(); return id ?? (mine.length === 1 ? mine[0].id : null); });
  const [text, setText] = useState('');
  const [kind, setKind] = useState<ImportKind>('manuscript');
  const [files, setFiles] = useState<File[] | null>(null);
  const [scriv, setScriv] = useState<ScrivGiven | null>(null);
  const [over, setOver] = useState(false);
  const chooser = useRef<HTMLInputElement | null>(null);
  const folders = useRef<HTMLInputElement | null>(null);
  const open = useRef(false);
  open.current = !!files || !!scriv;
  // a single zip is a Scrivener Project unless it holds a web page or is an e-book: its list of parts says which (the reader for that loads only for a zip)
  const take = (got: File[]) => {
    const g = scrivOf(got);
    if (g?.kind !== 'zip') { if (g) setScriv(g); else setFiles(got); return; }
    void import('../store/importFile/zipKind').then(({ holdsDraft }) => holdsDraft(g.file)).catch(() => false).then((draft) => { if (draft) setFiles(got); else setScriv(g); });
  };
  // a file dragged anywhere on this screen is opened here: without this the browser would leave the app to show it
  useEffect(() => {
    let depth = 0;
    const ofFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
    const end = () => { depth = 0; setOver(false); };
    const enter = (e: DragEvent) => { if (!ofFiles(e)) return; e.preventDefault(); depth += 1; if (!open.current) setOver(true); };
    const out = (e: DragEvent) => { if (!ofFiles(e)) return; depth -= 1; if (depth <= 0) end(); };
    const hold = (e: DragEvent) => { if (!ofFiles(e)) return; e.preventDefault(); e.dataTransfer!.dropEffect = open.current ? 'none' : 'copy'; };
    const drop = (e: DragEvent) => {
      if (!ofFiles(e)) return;
      e.preventDefault(); end();
      if (open.current) return;
      // a folder is read through its entry, which the browser hands over only now
      const folder = Array.from(e.dataTransfer?.items ?? []).map((i) => i.webkitGetAsEntry?.()).find((x) => x?.isDirectory);
      if (folder) { setScriv({ kind: 'dir', entry: folder as unknown as DroppedEntry }); return; }
      const got = Array.from(e.dataTransfer?.files ?? []);
      if (got.length) take(got);
    };
    const on: Array<[string, (e: DragEvent) => void]> = [['dragenter', enter], ['dragleave', out], ['dragover', hold], ['drop', drop]];
    for (const [k, f] of on) window.addEventListener(k, f as EventListener);
    return () => { for (const [k, f] of on) window.removeEventListener(k, f as EventListener); };
  }, []);

  const scopedBinder = id ? getProject(id) : null;
  if (id && !scopedBinder) return <Navigate to="/" replace />;

  const doImport = () => {
    if (!binderId || !text.trim()) return;
    const page = importDraft(binderId, kind, text);
    navigate(`/page/${page.id}`);
  };
  // Back: to the Page she left, whole (askReturn makes that arrival a return, so its scroll and caret come back); the scoped door goes to its Project; a typed address with no Page behind it goes Home
  const leave = () => {
    const came = from ? getJournalEntry(from) : null;
    if (came && !came.deletedAt) { askReturn(came.id); navigate(routeForEntry(came)); return; }
    navigate(id ? `/project/${id}` : '/');
  };
  const noun = lex('binder').toLowerCase();
  const back = <button type="button" className="btn-quiet import-back" data-import-back onClick={leave}>&larr; {t('importBack')}</button>;
  // the chooser and the drop's mark stand on both steps: a file dropped before she has chosen where it goes waits for the choice
  const extras = (
    <>
      <input ref={chooser} type="file" multiple hidden accept={ACCEPT} data-import-file-input onChange={(e) => { const got = Array.from(e.target.files ?? []); e.target.value = ''; if (got.length) take(got); }} />
      <input ref={folders} type="file" multiple hidden data-import-scriv-input {...{ webkitdirectory: '' }} onChange={(e) => { const got = Array.from(e.target.files ?? []); e.target.value = ''; if (got.length) setScriv({ kind: 'files', files: got }); }} />
      {over && <div className="wz-import-drop" data-import-drop><span>{t('importFileDropNow')}</span></div>}
    </>
  );
  const wrap = (body: ReactNode) => (stand ? <Framed entry={stand}>{body}{extras}</Framed> : <div className="import-draft">{body}{extras}</div>);

  // Step 0 (the unscoped door only): pick the binder to import into.
  if (!binderId) {
    const projects = getProjects();
    // two choices under one name are told apart by her own first words (a document made on its own with Sections is "Untitled": the walk, Dec 25, offered it five times)
    const toldBy = (p: (typeof projects)[number]): string => (projects.some((o) => o.id !== p.id && shownName(o, t) === shownName(p, t))
      ? cutAtWord(firstLine(getBinderPages(p.id).sort(compareSections).find((e) => e.pageType !== 'board' && e.text.trim())?.text ?? '')) : '');
    return wrap(
      <>
        {back}
        <div className="eyebrow import-eyebrow">{t('importEyebrow')}</div>
        <h1 className="import-title">{fill(t('importPickTitle'), { noun })}</h1>
        <p className="import-sub">{t('importPickSub')}</p>
        {(files || scriv) && <p className="import-sub" data-import-held>{fill(t('importFileHeld'), { name: files ? files[0].name : givenName(scriv!) })}</p>}
        <div className="import-binders">
          {projects.map(p => (
            <button key={p.id} type="button" className="import-binder" onClick={() => setBinderId(p.id)}>{shownName(p, t)}{toldBy(p) ? <span className="import-binder-words">{toldBy(p)}</span> : null}</button>
          ))}
          {projects.length === 0 && <span className="import-empty">{fill(t('importPickNone'), { nouns: lexMany('binder').toLowerCase(), noun })}</span>}
        </div>
      </>,
    );
  }

  const targetTitle = shownName(getProject(binderId), t) || 'this binder';

  return wrap(
    <>
      {back}
      <div className="eyebrow import-eyebrow">{fill(t('importEyebrowTo'), { to: targetTitle })}</div>
      <div className="wz-import-file">
        <button type="button" className="btn-brass wz-import-open" data-import-open onClick={() => chooser.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></svg>
          {t('importFileOpen')}
        </button>
        <p className="wz-import-types" data-import-types>{t('importFileTypes')}</p>
        <p className="wz-import-types">
          {t('importFileDrop')}
          <button type="button" className="wz-import-scriv" data-import-scriv-open onClick={() => folders.current?.click()}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h6l2 2h10v11H3z" /></svg>
            {t('importScrivOpen')}
          </button>
        </p>
      </div>
      {files && <Suspense fallback={null}><ImportFile files={files} projectId={binderId} firstKind={kind} onClose={() => setFiles(null)} onAnother={() => { setFiles(null); chooser.current?.click(); }} /></Suspense>}
      {scriv && <Suspense fallback={null}><ImportScriv given={scriv} projectId={binderId} onClose={() => setScriv(null)} onAnother={() => { setScriv(null); folders.current?.click(); }} /></Suspense>}
      <h1 className="import-title">{t('importPasteTitle')}</h1>
      {/* the noun is cut rather than reworded around [ImportDraft §1] */}
      <p className="import-sub">{t('importPasteSub')}</p>

      <textarea
        className="import-textarea"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={t('importPastePlaceholder')}
        aria-label={t('importPasteAria')}
        autoFocus
      />

      <div className="import-kinds" role="radiogroup" aria-label={t('importKindsAria')}>
        {KIND_CHOICES.map(c => (
          <button
            key={c.key}
            type="button"
            role="radio"
            aria-checked={kind === c.key}
            data-kind={c.key}
            className={`import-kind${kind === c.key ? ' sel' : ''}`}
            onClick={() => setKind(c.key)}
          >
            <span className="import-kind-label">{t(c.label)}</span>
            <span className="import-kind-hint">{t(c.hint)}</span>
          </button>
        ))}
      </div>

      <div className="import-actions">
        <button type="button" className="btn-brass import-go" disabled={!text.trim()} onClick={doImport}>{t('importGo')}</button>
      </div>
    </>,
  );
}
