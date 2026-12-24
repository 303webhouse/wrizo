// IMPORT A FOLDER OF NOTES (EXPORT; Fable's links-web-index-brief-dec24.md, section E; Nick's G23, Dec 6). Beside "Import a Draft" in the Projects pop-out. She chooses a folder; it is read here, in her
// browser; before anything is made she is told what it will make; one press makes it (store/notesImport.ts), and one press takes it back. Nothing in her folder is changed, and nothing is kept of what is read
// but what she imports. The words are the lexicon's; the screen stands as the draft door's does (ImportDraft.tsx).
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskFrameViewport } from '../components/DeskFrame';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { planNotes, type NoteFile, type NotesPlan } from '../store/notesFolder';
import { makeNotes, roomFor, undoNotes, type Made } from '../store/notesImport';
import { getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { askReturn } from '../store/wayBack';
import { Framed, standIn } from './ImportDraft';

type Step =
  | { at: 'choose'; said?: DeskTermId }
  | { at: 'reading'; done: number; of: number }
  | { at: 'plan'; plan: NotesPlan; fits: boolean }
  | { at: 'making'; done: number; of: number }
  | { at: 'done'; made: Made; name: string }
  | { at: 'undone' };

const NOTE = /\.(md|markdown|mdown|txt)$/i;
const draw = () => new Promise<void>((r) => { setTimeout(r, 0); });
const num = (n: number) => n.toLocaleString('en-US');

export function ImportNotes() {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const from = (useLocation().state as { importFrom?: string } | null)?.importFrom;
  const framed = useDeskFrameViewport();
  const stand = useMemo(() => (framed ? standIn(from) : null), [framed, from]);
  const [step, setStep] = useState<Step>({ at: 'choose' });
  const input = useRef<HTMLInputElement | null>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const set = (s: Step) => { if (live.current) setStep(s); };

  const read = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (input.current) input.current.value = '';   // the same folder chosen again is read again
    if (!files.length) return;
    const whole = (f: File) => (f.webkitRelativePath || f.name).replace(/\\/g, '/');
    const top = whole(files[0]).includes('/') ? whole(files[0]).split('/')[0] : t('folderName');
    const within = (f: File) => { const p = whole(f); return p.startsWith(`${top}/`) ? p.slice(top.length + 1) : p; };
    const out: NoteFile[] = [];
    set({ at: 'reading', done: 0, of: files.length });
    for (let i = 0; i < files.length; i += 50) {
      out.push(...await Promise.all(files.slice(i, i + 50).map(async (f) => ({ path: within(f), text: NOTE.test(f.name) ? await f.text() : '' }))));
      set({ at: 'reading', done: Math.min(i + 50, files.length), of: files.length });
      await draw();
    }
    const plan = planNotes(top, out);
    set(plan.notes.length ? { at: 'plan', plan, fits: roomFor(plan) } : { at: 'choose', said: 'folderNone' });
  };

  const make = async (plan: NotesPlan) => {
    set({ at: 'making', done: 0, of: plan.notes.length });
    await draw();
    const made = await makeNotes(plan, async (done) => { set({ at: 'making', done, of: plan.notes.length }); await draw(); });
    set({ at: 'done', made, name: plan.title });
  };

  const leave = () => {
    const came = from ? getJournalEntry(from) : null;
    if (came && !came.deletedAt) { askReturn(came.id); navigate(routeForEntry(came)); return; }
    navigate('/');
  };
  const open = (made: Made) => { const e = made.entryIds.map((id) => getJournalEntry(id)).find((x) => x && !x.deletedAt); if (e) navigate(routeForEntry(e)); };
  const count = (n: number, one: DeskTermId, many: DeskTermId) => t(n === 1 ? one : many).replace('{n}', () => num(n));
  const of = (k: DeskTermId, done: number, all: number) => t(k).replace('{n}', () => num(done)).replace('{m}', () => num(all));
  const choose = (words: DeskTermId, cls: string) => (
    <button type="button" className={cls} data-notes-choose onClick={() => input.current?.click()}><span aria-hidden="true">🗀</span> {t(words)}</button>
  );

  const body = (() => {
    switch (step.at) {
      case 'choose': return (
        <>
          <p className="import-sub">{t('folderSub')}</p>
          {step.said && <p className="wz-notes-said" role="status" data-notes-said>{t(step.said)}</p>}
          {choose('folderChoose', 'wz-notes-btn is-main')}
        </>
      );
      case 'reading': return <p className="wz-notes-said" role="status" data-notes-reading>{of('folderReading', step.done, step.of)}</p>;
      case 'plan': {
        const p = step.plan, cards = p.notes.length - p.pages.length;
        return (
          <>
            <h2 className="wz-notes-head">{t('folderWillMake')}</h2>
            <ul className="wz-notes-makes" data-notes-makes>
              <li data-notes-line="project">{t('folderProject').replace('{name}', () => p.title)}</li>
              {p.boards.length > 0 && <li data-notes-line="boards"><b>{count(p.boards.length, 'folderBoardOne', 'folderBoardMany')}</b><span className="wz-notes-names">{p.boards.map((b) => b.name).join(' · ')}</span></li>}
              {cards > 0 && <li data-notes-line="cards"><b>{count(cards, 'folderCardOne', 'folderCardMany')}</b></li>}
              {p.pages.length > 0 && <li data-notes-line="pages"><b>{count(p.pages.length, 'folderPageOne', 'folderPageMany')}</b></li>}
              {p.links.length > 0 && <li data-notes-line="links"><b>{count(p.links.length, 'folderLinkOne', 'folderLinkMany')}</b></li>}
              {p.dangling.length > 0 && <li data-notes-line="lost"><b>{count(p.dangling.length, 'folderLostOne', 'folderLostMany')}</b><ul className="wz-notes-list">{p.dangling.map((d, i) => <li key={i}>[[{d.to}]] · {p.notes[d.from].name}</li>)}</ul></li>}
              {p.left.length > 0 && <li data-notes-line="left"><b>{count(p.left.length, 'folderLeftOne', 'folderLeftMany')}</b><ul className="wz-notes-list">{p.left.map((f) => <li key={f}>{f}</li>)}</ul></li>}
            </ul>
            {!step.fits && <p className="wz-notes-said" role="status" data-notes-said>{t('folderTooBig')}</p>}
            <div className="wz-notes-acts">
              <button type="button" className="wz-notes-btn is-main" data-notes-go disabled={!step.fits} onClick={() => { void make(p); }}><span aria-hidden="true">↓</span> {t('folderGo')}</button>
              {choose('folderOther', 'wz-notes-btn')}
            </div>
          </>
        );
      }
      case 'making': return <p className="wz-notes-said" role="status" data-notes-making>{of('folderMaking', step.done, step.of)}</p>;
      case 'done': return (
        <>
          <p className="wz-notes-said" role="status" data-notes-done>{t('folderDone').replace('{name}', () => step.name)}</p>
          <div className="wz-notes-acts">
            <button type="button" className="wz-notes-btn is-main" data-notes-open onClick={() => open(step.made)}><span aria-hidden="true">→</span> {t('folderOpen')}</button>
            <button type="button" className="wz-notes-btn" data-notes-undo onClick={() => { undoNotes(step.made); set({ at: 'undone' }); }}><span aria-hidden="true">↶</span> {t('folderUndo')}</button>
          </div>
        </>
      );
      default: return (
        <>
          <p className="wz-notes-said" role="status" data-notes-undone>{t('folderUndone')}</p>
          {choose('folderChoose', 'wz-notes-btn is-main')}
        </>
      );
    }
  })();

  const page: ReactNode = (
    <>
      <button type="button" className="btn-quiet import-back" data-import-back onClick={leave}>&larr; {t('importBack')}</button>
      <h1 className="import-title">{t('reorgImportNotes')}</h1>
      {body}
      <input ref={input} type="file" multiple hidden data-notes-input onChange={(e) => { void read(e.target.files); }} {...{ webkitdirectory: '' }} />
    </>
  );
  return stand ? <Framed entry={stand}>{page}</Framed> : <div className="import-draft">{page}</div>;
}
