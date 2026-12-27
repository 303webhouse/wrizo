// IMPORT A DRAFT OPENS A SCRIVENER PROJECT (EXPORT; Fable's scrivener-import-brief-dec24.md). Her project's folder (or a zip of it) is read here, in her browser; before anything is made the window shows
// on the left what the project holds, her choice for each folder outside the Draft and what stays behind, and on the right the new Page with its Sections, then the Plan, the World and the Pages, each
// shut to one line until pressed. One press makes it all (store/importFile/scrivMake.ts) and one takes it back. The same window as Import a File (ImportFile.tsx). Lazy: none of this loads until she
// opens a project.
import { useEffect, useMemo, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { BackIcon, DownIcon, TickIcon } from '../reorg/exportArt';
import { getCurrentUser } from '../store/currentUser';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { CHOICES, planScriv, readProject, type Choice, type ScrivPlan, type ScrivProject } from '../store/importFile/scriv';
import type { ScrivGiven } from '../store/importFile/scrivFolder';
import { destination, makeScriv, roomForScriv, undoScriv, type ScrivMade } from '../store/importFile/scrivMake';
import { Refusal } from '../store/importFile/types';
import { getDrawer, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { backTo } from '../reorg/newWindow/make';

type Step =
  | { at: 'reading'; done: number; of: number }
  | { at: 'refused'; said: DeskTermId }
  | { at: 'plan'; project: ScrivProject }
  | { at: 'making'; done: number; of: number }
  | { at: 'done'; made: ScrivMade }
  | { at: 'undone' };

const CHOICE_WORDS: Record<Choice, DeskTermId> = { pages: 'importScrivPages', people: 'importScrivPeople', places: 'importScrivPlaces', leave: 'importScrivLeave' };

const draw = () => new Promise<void>((r) => { setTimeout(r, 0); });
const stop = (e: SyntheticEvent) => e.stopPropagation();
const num = (n: number) => n.toLocaleString('en-US');
const glyph = (d: ReactNode) => (
  <svg className="wz-export-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const FileIcon = () => glyph(<><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>);
const DocIcon = () => glyph(<path d="M3 6h6l2 2h10v11H3z" />);
const NoteIcon = () => glyph(<path d="M5 5h14M5 9h14M5 13h9M5 19h4" />);
const FlagIcon = () => glyph(<path d="M6 21V4h11l-2.5 4L17 12H6" />);
const ArrowIcon = () => glyph(<path d="M4 12h15M13 6l6 6-6 6" />);
const RowsIcon = () => glyph(<path d="M4 6h16M8 12h12M8 18h12" />);
const WorldIcon = () => glyph(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.5-4 4-6 7-6s5.5 2 7 6" /></>);
const PictureIcon = () => glyph(<><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 2-2 5 5" /><circle cx="15.5" cy="9" r="1.3" /></>);

export default function ImportScriv({ given, projectId, onClose, onAnother, onOpened }: { given: ScrivGiven; projectId: string; onClose: () => void; onAnother: () => void; onOpened: () => void }) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const [step, setStep] = useState<Step>({ at: 'reading', done: 0, of: 1 });
  const [choices, setChoices] = useState<ReadonlyMap<string, Choice>>(new Map());
  const [fits, setFits] = useState(true);
  const box = useRef<HTMLDivElement | null>(null);
  const live = useRef(true);
  const set = (s: Step) => { if (live.current) setStep(s); };
  const say = (k: DeskTermId, vals: Record<string, string>) => t(k).replace(/\{(\w+)\}/g, (m, v: string) => vals[v] ?? m);
  const count = (n: number, one: DeskTermId, many: DeskTermId) => say(n === 1 ? one : many, { n: num(n) });
  const signedIn = !!getCurrentUser();

  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  // the keys stay the window's: a button she pressed goes when the window changes under it (Make It, Undo), and they would be left on nothing
  useEffect(() => { const b = box.current; if (b && !b.contains(document.activeElement)) b.focus(); }, [step.at]);
  useEffect(() => {
    let stale = false;
    const now = (s: Step) => { if (!stale) set(s); };
    void (async () => {
      now({ at: 'reading', done: 0, of: 1 });
      try {
        const project = await readProject(given, { tick: async (done, of) => { now({ at: 'reading', done, of }); await draw(); } });
        setChoices(new Map(project.folders.map((f) => [f.key, f.guess])));
        now({ at: 'plan', project });
      } catch (e) {
        // a folder that could not be read at all: one plain line, and nothing is made
        now({ at: 'refused', said: e instanceof Refusal ? e.why : 'importUnread' });
      }
    })();
    return () => { stale = true; };
  }, [given]);

  const project = step.at === 'plan' ? step.project : null;
  const plan: ScrivPlan | null = useMemo(() => (project ? planScriv(project, choices, signedIn) : null), [project, choices, signedIn]);
  useEffect(() => {
    let stale = false;
    if (project && plan) void roomForScriv(project, plan).then((ok) => { if (!stale) setFits(ok); });
    return () => { stale = true; };
  }, [project, plan]);

  const make = async (p: ScrivProject, what: ScrivPlan) => {
    set({ at: 'making', done: 0, of: 1 });
    await draw();
    const made = await makeScriv(p, what, projectId, { notes: t('importScrivNotes'), research: t('importScrivResearch') }, async (done, of) => { set({ at: 'making', done, of }); await draw(); });
    set({ at: 'done', made });
  };
  const open = (made: ScrivMade) => { const e = made.openId ? getJournalEntry(made.openId) : null; if (e && !e.deletedAt) { const back = backTo(); onOpened(); navigate(routeForEntry(e), back); } };
  const busy = step.at === 'making';

  // what stays behind, each counted from this project, and nothing it does not have
  const behind = (p: ScrivProject): string[] => {
    const b = p.behind, out: string[] = [];
    const n = (v: number, one: DeskTermId, many: DeskTermId) => { if (v) out.push(count(v, one, many)); };
    n(b.trash, 'importScrivTrashOne', 'importScrivTrash');
    n(b.snapshots, 'importScrivSnapshotOne', 'importScrivSnapshots');
    n(b.labels, 'importScrivLabelOne', 'importScrivLabels');
    n(b.keywords, 'importScrivKeywordOne', 'importScrivKeywords');
    n(b.collections, 'importScrivCollectionOne', 'importScrivCollections');
    if (b.targets) out.push(t('importScrivTargets'));
    n(b.pdfs, 'importScrivPdfOne', 'importScrivPdfs');
    n(b.templates, 'importScrivTemplateOne', 'importScrivTemplates');
    n(b.other, 'importScrivOtherOne', 'importScrivOther');
    if (b.fonts) out.push(t('importFileFonts'));
    n(b.linkedPictures, 'importFileLinkedOne', 'importFileLinked');
    n(b.pictures, 'importFilePictureOne', 'importFilePictures');
    n(b.unreadable, 'importScrivUnreadableOne', 'importScrivUnreadable');
    return out;
  };
  /** A line of the right side, shut to its name and count; a press opens what is in it. */
  const line = (key: string, icon: ReactNode, name: string, how: string, rows: Array<{ text: string; level?: number }>) => (
    <details className="wz-scriv-line" data-scriv-line={key}>
      <summary>{icon}<span>{name}</span><i>{how}</i></summary>
      <ul>{rows.map((r, i) => <li key={i} data-level={r.level ?? 0}>{r.text}</li>)}</ul>
    </details>
  );

  let body: ReactNode, foot: ReactNode = null;
  if (step.at === 'plan' && project && plan) {
    const p = project, stays = behind(p);
    const dest = destination(projectId, p.name);
    const cards = plan.boards.flatMap((b) => b.cards.map((c) => ({ kind: b.kind, name: c.name })));
    const people = cards.filter((c) => c.kind === 'person').length, places = cards.length - people;
    const nothing = !plan.sections.length && !plan.pages.length && !cards.length && !plan.notes.length && !plan.research.length;
    // signed out, the pictures that would come stay behind: said once (the line the file import has)
    const pictured = (p.draft.some((d) => d.image || d.read?.blocks.some((b) => b.kind === 'picture')) || p.folders.some((f) => f.docs.some((d) => d.image)));
    body = (
      <div className="wz-folder-cols">
        <section>
          <h3>{t('importScrivYours')}</h3>
          <ul className="wz-folder-tree" data-scriv-yours>
            <li className="is-root"><FileIcon /><span>{p.name}</span><i>{count(p.words, 'importFileWordsOne', 'importFileWords')}</i></li>
            <li><NoteIcon /><span>{count(p.documents, 'importScrivDocOne', 'importScrivDocs')}</span></li>
            <li><DocIcon /><span>{count(p.folderCount, 'importScrivFolderOne', 'importScrivFolders')}</span></li>
          </ul>
          {p.folders.length > 0 && <ul className="wz-scriv-folders" data-scriv-folders>
            {p.folders.map((f) => (
              <li key={f.key} data-scriv-folder={f.name}>
                <span><DocIcon />{f.name}</span>
                <div role="radiogroup" aria-label={f.name}>
                  {CHOICES.map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={(choices.get(f.key) ?? f.guess) === c} data-choice={c} className="wz-export-btn"
                      onClick={() => setChoices(new Map(choices).set(f.key, c))}>{t(CHOICE_WORDS[c])}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>}
          {stays.length > 0 && <>
            <h3 className="wz-file-next">{t('importFileStays')}</h3>
            <ul className="wz-file-behind" data-file-behind>{stays.map((s) => <li key={s}><FlagIcon /><span>{s}</span></li>)}</ul>
          </>}
          {p.outOfCompile > 0 && <p className="wz-folder-quiet" data-scriv-compile>{count(p.outOfCompile, 'importScrivCompileOne', 'importScrivCompile')}</p>}
          {!signedIn && pictured && <p className="wz-folder-quiet" data-file-signin>{t('importFileSignIn')}</p>}
        </section>
        <section>
          <h3>{t('importFileWillMake')}</h3>
          <p className="wz-file-where" data-scriv-where><DocIcon /><span>{say(dest.drawer ? 'importScrivIn' : 'importScrivNewProject', { name: dest.name })}</span></p>
          {plan.sections.length > 0 && <>
            <p className="wz-file-where" data-scriv-page><FileIcon /><span>{say('importFileNewDoc', { name: plan.name })}</span></p>
            <ol className="wz-file-sections" data-file-sections>
              {plan.sections.map((s, i) => (
                <li key={i} data-level={s.level}><span>{s.name}</span><i>{count(s.words, 'importFileWordsOne', 'importFileWords')}</i></li>
              ))}
            </ol>
          </>}
          {plan.rows.length > 0 && line('plan', <RowsIcon />, t('importScrivPlan'), count(plan.rows.length, 'importScrivRowOne', 'importScrivRows'), plan.rows.map((r) => ({ text: [r.name, r.synopsis.split('\n')[0]].filter(Boolean).join(' · '), level: r.level })))}
          {cards.length > 0 && line('world', <WorldIcon />, t('importScrivWorld'), [people ? count(people, 'importScrivPersonOne', 'importScrivPersons') : '', places ? count(places, 'importScrivPlaceOne', 'importScrivPlaceMany') : ''].filter(Boolean).join(', '), cards.map((c) => ({ text: c.name })))}
          {plan.notes.length > 0 && line('notes', <NoteIcon />, t('importScrivNotes'), count(plan.notes.length, 'importScrivCardOne', 'importScrivCards'), plan.notes.map((n) => ({ text: n.name })))}
          {plan.pages.length > 0 && line('pages', <FileIcon />, t('importScrivPages'), count(plan.pages.length, 'importScrivPageOne', 'importScrivPageMany'), plan.pages.map((x) => ({ text: x.name })))}
          {plan.research.length > 0 && line('research', <PictureIcon />, t('importScrivResearch'), count(plan.research.length, 'importFilePictureOne', 'importFilePictures'), plan.research.map((r) => ({ text: r.name })))}
          {plan.commentCount > 0 && <p className="wz-folder-quiet" data-scriv-comments>{count(plan.commentCount, 'importFileCommentOne', 'importFileComments')}{plan.footnotes > 0 ? `, ${count(plan.footnotes, 'importScrivFootnoteOne', 'importScrivFootnotes')}` : ''}</p>}
          {plan.commentCount === 0 && plan.footnotes > 0 && <p className="wz-folder-quiet" data-scriv-footnotes>{count(plan.footnotes, 'importScrivFootnoteOne', 'importScrivFootnotes')}</p>}
        </section>
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet" role={fits ? undefined : 'status'} data-file-says>{t(fits ? 'importFileUndoSays' : 'importFileNoRoom')}</span>
        <button type="button" className="wz-export-btn" data-file-cancel onClick={onClose}>{t('importFileCancel')}</button>
        <button type="button" className="wz-export-go" data-file-go disabled={!fits || nothing} onClick={() => { void make(p, plan); }}><DownIcon /> {t('importScrivGo')}</button>
      </>
    );
  } else if (step.at === 'done') {
    const { made } = step;
    body = (
      <div className="wz-folder-done">
        <p className="wz-folder-said" role="status" data-file-done><TickIcon /> {say('importFileDone', { name: getDrawer(made.drawerId)?.name ?? '' })}</p>
        {made.lostPictures > 0 && <p className="wz-folder-quiet" data-file-lost>{count(made.lostPictures, 'importFileLostOne', 'importFileLost')}</p>}
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet">{t('importFileUndoSays')}</span>
        <button type="button" className="wz-export-btn" data-file-undo onClick={() => { void undoScriv(made); set({ at: 'undone' }); }}><BackIcon /> {t('importFileUndo')}</button>
        <button type="button" className="wz-export-go" data-file-open-made disabled={!made.openId} onClick={() => open(made)}><ArrowIcon /> {t('importFileGo')}</button>
      </>
    );
  } else {
    body = (
      <div className="wz-folder-middle">
        {step.at === 'reading' && <>
          <p className="wz-folder-said" role="status" data-file-reading>{t('importScrivReading')}</p>
          <progress value={step.done} max={Math.max(1, step.of)} />
        </>}
        {step.at === 'making' && <>
          <p className="wz-folder-said" role="status">{say('importFileMaking', { n: num(step.done), m: num(step.of) })}</p>
          <progress value={step.done} max={Math.max(1, step.of)} />
        </>}
        {step.at === 'refused' && <p className="wz-folder-said" role="status" data-file-refused={step.said}><FlagIcon /> {t(step.said)}</p>}
        {step.at === 'undone' && <p className="wz-folder-said" role="status" data-file-undone>{t('importFileUndone')}</p>}
        {(step.at === 'refused' || step.at === 'undone') && <button type="button" className="wz-export-go" data-file-another onClick={onAnother}><DocIcon /> {t('importScrivOpen')}</button>}
      </div>
    );
  }

  // on the body, as the Export window stands: nothing of the screen or the rail under it moves or takes its presses
  return createPortal(
    <div className="wz-export-over wz-folder-over" data-import-scriv onClick={stop} onMouseDown={stop} onPointerDown={stop}>
      <div className="wz-export wz-folder" role="dialog" aria-modal="true" aria-label={t('importScrivOpen')} tabIndex={-1} ref={box}
        onKeyDown={(e) => { if (e.key === 'Escape' && !busy) { e.stopPropagation(); onClose(); } }}>
        <header className="wz-export-head">
          <DocIcon /><b>{t('importScrivOpen')}</b>
          <button type="button" className="wz-export-icon wz-export-close" data-file-close aria-label={t('importFileClose')} disabled={busy} onClick={onClose}>×</button>
        </header>
        <div className="wz-folder-body">{body}</div>
        {foot && <footer className="wz-folder-foot">{foot}</footer>}
      </div>
    </div>,
    document.body,
  );
}
