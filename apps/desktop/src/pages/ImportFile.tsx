// IMPORT A DRAFT OPENS A FILE (EXPORT; Fable's import-file-brief-dec24.md). Her file is read here, in her browser; before anything is made the window shows the file on the left, what stays behind, and on the
// right the Sections it will make, each with its name and word count; one press makes them (store/importFile/make.ts), and one press takes them back. The same window as Import a Folder of Notes
// (ImportNotes.tsx). Nothing is sent, no address in a file is opened, and the file is not kept. Lazy: none of this loads until she opens a file.
import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { BackIcon, DownIcon, TickIcon } from '../reorg/exportArt';
import { getCurrentUser } from '../store/currentUser';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { readDraft, sortFiles } from '../store/importFile/open';
import { makeFile, makesDoc, roomFor, undoFile, type ImportKind, type Made } from '../store/importFile/make';
import { planImport, type ImportPlan } from '../store/importFile/plan';
import { readScript, scriptFormat } from '../store/importFile/script/open';
import { MOST_SECTIONS, planScript, type ScriptPlan } from '../store/importFile/script/plan';
import { makeScript, roomForScript, scriptInto } from '../store/importFile/script/make';
import { Refusal } from '../store/importFile/types';
import { getJournalEntry, getProject } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { KIND_CHOICES, shownName } from './ImportDraft';

type Step =
  | { at: 'reading'; done: number; of: number }
  | { at: 'refused'; said: DeskTermId }
  | { at: 'plan'; plan: ImportPlan; fits: boolean }
  | { at: 'script'; plan: ScriptPlan; fits: boolean }
  | { at: 'making'; done: number; of: number }
  | { at: 'done'; made: Made }
  | { at: 'undone' };

const draw = () => new Promise<void>((r) => { setTimeout(r, 0); });
const stop = (e: SyntheticEvent) => e.stopPropagation();
const num = (n: number) => n.toLocaleString('en-US');
const glyph = (d: ReactNode) => (
  <svg className="wz-export-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const FileIcon = () => glyph(<><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>);
const DocIcon = () => glyph(<path d="M3 6h6l2 2h10v11H3z" />);
const NoteIcon = () => glyph(<path d="M5 5h14M5 9h14M5 13h9M5 19h4" />);
const TableIcon = () => glyph(<path d="M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14" />);
const PictureIcon = () => glyph(<><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 2-2 5 5" /><circle cx="15.5" cy="9" r="1.3" /></>);
const FlagIcon = () => glyph(<path d="M6 21V4h11l-2.5 4L17 12H6" />);
const ArrowIcon = () => glyph(<path d="M4 12h15M13 6l6 6-6 6" />);
const SceneIcon = () => glyph(<path d="M4 10h16v9H4zM4 10l15-4M8 9l2.5-3M13 8l2.5-3" />);
const SheetsIcon = () => glyph(<path d="M7 7V4h11v13h-3M5 7h10v13H5z" />);
const TitleIcon = () => glyph(<path d="M6 3h12v18H6zM9 8h6M9 12h6" />);

export default function ImportFile({ files, projectId, firstKind, onClose, onAnother }: { files: File[]; projectId: string; firstKind: ImportKind; onClose: () => void; onAnother: () => void }) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const [step, setStep] = useState<Step>({ at: 'reading', done: 0, of: 1 });
  const [kind, setKind] = useState<ImportKind>(firstKind);
  const box = useRef<HTMLDivElement | null>(null);
  const live = useRef(true);
  const set = (s: Step) => { if (live.current) setStep(s); };
  const { draft: chosen, pictures: besidePictures, more } = sortFiles(files);
  const name = chosen?.name ?? files[0]?.name ?? '';
  const say = (k: DeskTermId, vals: Record<string, string>) => t(k).replace(/\{(\w+)\}/g, (m, v: string) => vals[v] ?? m);
  const count = (n: number, one: DeskTermId, many: DeskTermId) => say(n === 1 ? one : many, { n: num(n) });

  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  // the keys stay the window's: a button she pressed goes when the window changes under it (Make It, Undo), and they would be left on nothing
  useEffect(() => { const b = box.current; if (b && !b.contains(document.activeElement)) b.focus(); }, [step.at]);
  useEffect(() => {
    let stale = false;
    const now = (s: Step) => { if (!stale) set(s); };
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
        now({ at: 'plan', plan, fits: await roomFor(plan) });
      } catch (e) {
        // a file that could not be read at all (taken away, locked by another program, not what it says): one plain line, and nothing is made
        now({ at: 'refused', said: e instanceof Refusal ? e.why : 'importUnread' });
      }
    })();
    return () => { stale = true; };
  }, [files]);

  const make = async (plan: ImportPlan) => {
    const of = plan.sections.length;
    set({ at: 'making', done: 0, of });
    await draw();
    const made = await makeFile(plan, projectId, kind, async (done) => { set({ at: 'making', done, of }); await draw(); });
    set({ at: 'done', made });
  };
  const makeTheScript = async (plan: ScriptPlan) => {
    const of = plan.sections.length;
    set({ at: 'making', done: 0, of });
    await draw();
    const made = await makeScript(plan, projectId, async (done) => { set({ at: 'making', done, of }); await draw(); });
    set({ at: 'done', made });
  };
  const open = (made: Made) => { const e = made.entryIds.map((id) => getJournalEntry(id)).find((x) => x && !x.deletedAt); if (e) navigate(routeForEntry(e)); };
  const busy = step.at === 'making';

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
    n(b.linkedPictures, 'importFileLinkedOne', 'importFileLinked');
    n(b.charts, 'importFileChartOne', 'importFileCharts');
    n(b.objects, 'importFileDrawingOne', 'importFileDrawings');
    n(b.equations, 'importFileEquationOne', 'importFileEquations');
    n(more, 'importFileMoreOne', 'importFileMore');   // she chose several drafts: one is opened at a time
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
    if (p.title && scriptInto(projectId)) out.push(t('importScriptTitleStays'));
    n(more + besidePictures.length, 'importFileMoreOne', 'importFileMore');
    return out;
  };

  let body: ReactNode, foot: ReactNode = null;
  if (step.at === 'plan') {
    const p = step.plan, stays = behind(p);
    const target = getProject(projectId);
    const fresh = makesDoc(p, projectId);
    const one = p.sections.length === 1;
    const has = (n: number, icon: ReactNode, a: DeskTermId, b: DeskTermId) => (n > 0 ? <li>{icon}<span>{count(n, a, b)}</span></li> : null);
    body = (
      <div className="wz-folder-cols">
        <section>
          <h3>{t('importFileYours')}</h3>
          <ul className="wz-folder-tree" data-file-yours>
            <li className="is-root"><FileIcon /><span>{p.fileName}</span><i>{count(p.words, 'importFileWordsOne', 'importFileWords')}</i></li>
            {has(p.notes, <NoteIcon />, 'importFileNoteOne', 'importFileNotes')}
            {has(p.tables, <TableIcon />, 'importFileTableOne', 'importFileTables')}
            {has(p.pictures, <PictureIcon />, 'importFilePictureOne', 'importFilePictures')}
          </ul>
          {stays.length > 0 && <>
            <h3 className="wz-file-next">{t('importFileStays')}</h3>
            <ul className="wz-file-behind" data-file-behind>{stays.map((s) => <li key={s}><FlagIcon /><span>{s}</span></li>)}</ul>
          </>}
          {p.tracked && <p className="wz-folder-quiet" data-file-tracked>{t('importFileTracked')}</p>}
          {/* (the sentence's three stars stay on one line) */}
          {p.spaced > 0 && <p className="wz-folder-quiet" data-file-spaced>{count(p.spaced, 'importFileSpacedOne', 'importFileSpaced').replace('* * *', '* * *')}</p>}
          {p.behind.pictures > 0 && !getCurrentUser() && <p className="wz-folder-quiet" data-file-signin>{t('importFileSignIn')}</p>}
        </section>
        <section>
          <h3>{t('importFileWillMake')}</h3>
          <p className="wz-file-where" data-file-where><DocIcon /><span>{fresh ? say('importFileNewDoc', { name: p.title ?? p.fileName }) : say('importFileInto', { name: shownName(target, t) })}</span></p>
          <ol className="wz-file-sections" data-file-sections>
            {p.sections.map((s, i) => (
              <li key={i} data-level={s.level}><span>{s.name ?? (one ? t('importFileOnePage') : t('importFileFirst'))}</span><i>{count(s.words, 'importFileWordsOne', 'importFileWords')}</i></li>
            ))}
          </ol>
          <div className="wz-file-kinds" role="radiogroup" aria-label={t('importKindsAria')}>
            {KIND_CHOICES.map((c) => (
              <button key={c.key} type="button" role="radio" aria-checked={kind === c.key} data-kind={c.key} className={`wz-export-btn${kind === c.key ? ' is-on' : ''}`} onClick={() => setKind(c.key)}>{t(c.label)}</button>
            ))}
          </div>
        </section>
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet" role={step.fits ? undefined : 'status'} data-file-says>{t(step.fits ? 'importFileUndoSays' : 'importFileNoRoom')}</span>
        <button type="button" className="wz-export-btn" data-file-cancel onClick={onClose}>{t('importFileCancel')}</button>
        <button type="button" className="wz-export-go" data-file-go disabled={!step.fits} onClick={() => { void make(p); }}><DownIcon /> {one ? t('importFileMakeOne') : say('importFileMake', { n: num(p.sections.length) })}</button>
      </>
    );
  } else if (step.at === 'script') {
    const p = step.plan, stays = left(p), into = scriptInto(projectId);
    body = (
      <div className="wz-folder-cols">
        <section>
          <h3>{t('importFileYours')}</h3>
          <ul className="wz-folder-tree" data-file-yours>
            <li className="is-root"><FileIcon /><span>{p.fileName}</span><i>{count(p.lines, 'importScriptLineOne', 'importScriptLines')}</i></li>
            {p.title && !into && <li><TitleIcon /><span>{t('importScriptTitlePage')}</span></li>}
          </ul>
          {stays.length > 0 && <>
            <h3 className="wz-file-next">{t('importFileStays')}</h3>
            <ul className="wz-file-behind" data-file-behind>{stays.map((s) => <li key={s}><FlagIcon /><span>{s}</span></li>)}</ul>
          </>}
          {p.dual > 0 && <p className="wz-folder-quiet" data-file-dual>{count(p.dual, 'importScriptDualOne', 'importScriptDual')}</p>}
          {p.merged > 0 && <p className="wz-folder-quiet" data-file-merged>{say('importScriptMerged', { n: num(MOST_SECTIONS) })}</p>}
        </section>
        <section>
          <h3>{t('importFileWillMake')}</h3>
          <p className="wz-file-where" data-file-where><DocIcon /><span>{into ? say('importFileInto', { name: into.title }) : say('importFileNewDoc', { name: p.name })}</span></p>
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
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet" role={step.fits ? undefined : 'status'} data-file-says>{t(step.fits ? 'importFileUndoSays' : 'importFileNoRoom')}</span>
        <button type="button" className="wz-export-btn" data-file-cancel onClick={onClose}>{t('importFileCancel')}</button>
        <button type="button" className="wz-export-go" data-file-go disabled={!step.fits} onClick={() => { void makeTheScript(p); }}><DownIcon /> {p.sections.length === 1 ? t('importScriptMake') : say('importFileMake', { n: num(p.sections.length) })}</button>
      </>
    );
  } else if (step.at === 'done') {
    const { made } = step;
    body = (
      <div className="wz-folder-done">
        <p className="wz-folder-said" role="status" data-file-done><TickIcon /> {say('importFileDone', { name: shownName(getProject(made.projectId), t) })}</p>
        {made.lostPictures > 0 && <p className="wz-folder-quiet" data-file-lost>{count(made.lostPictures, 'importFileLostOne', 'importFileLost')}</p>}
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet">{t('importFileUndoSays')}</span>
        <button type="button" className="wz-export-btn" data-file-undo onClick={() => { void undoFile(made); set({ at: 'undone' }); }}><BackIcon /> {t('importFileUndo')}</button>
        <button type="button" className="wz-export-go" data-file-open-made onClick={() => open(made)}><ArrowIcon /> {t('importFileGo')}</button>
      </>
    );
  } else {
    body = (
      <div className="wz-folder-middle">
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
        {(step.at === 'refused' || step.at === 'undone') && <button type="button" className="wz-export-go" data-file-another onClick={onAnother}><FileIcon /> {t('importFileAnother')}</button>}
      </div>
    );
  }

  // on the body, as the Export window stands: nothing of the screen or the rail under it moves or takes its presses
  return createPortal(
    <div className="wz-export-over wz-folder-over" data-import-file onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div className="wz-export wz-folder" role="dialog" aria-modal="true" aria-label={t('importFileOpen')} tabIndex={-1} ref={box}
        onKeyDown={(e) => { if (e.key === 'Escape' && !busy) { e.stopPropagation(); onClose(); } }}>
        <header className="wz-export-head">
          <FileIcon /><b>{t('importFileOpen')}</b>
          <button type="button" className="wz-export-icon wz-export-close" data-file-close aria-label={t('importFileClose')} disabled={busy} onClick={onClose}>×</button>
        </header>
        <div className="wz-folder-body">{body}</div>
        {foot && <footer className="wz-folder-foot">{foot}</footer>}
      </div>
    </div>,
    document.body,
  );
}
