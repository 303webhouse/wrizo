// IMPORT A FOLDER OF NOTES (EXPORT; Fable's links-web-index-brief-dec24.md, section E; Nick's G23, Dec 6: presets-dec6-G23-import-notes-folder.png). Beside "Import a Draft". She chooses a folder; it is read
// here, in her browser; before anything is made the window shows her folder and what it will make; one press makes it (store/notesImport.ts), and one press takes it back. Nothing in her folder is changed,
// and nothing is kept of what is read but what she imports. The words are the lexicon's. Lazy: none of this loads until she opens it.
// From the Import window (`over`) it opens over that window, in the same frame; at its old address it is a screen under today's rail.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskFrameViewport } from '../components/DeskFrame';
import { BackIcon, DownIcon, TickIcon } from '../reorg/exportArt';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { planNotes, type NoteFile, type NotesPlan } from '../store/notesFolder';
import { makeNotes, makeWorld, projectName, roomFor, undoNotes, type Made } from '../store/notesImport';
import { isMapWord, PICTURES, readSidecar, SIDECAR, type Sidecar } from '../store/worldFolder';
import { getDrawer, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { askReturn } from '../store/wayBack';
import { backTo } from '../reorg/newWindow/make';
import { Framed, standIn } from './ImportFrame';

type Step =
  | { at: 'choose'; said?: DeskTermId }
  | { at: 'reading'; done: number; of: number }
  | { at: 'plan'; plan: NotesPlan; fits: boolean; world?: World }
  | { at: 'making'; done: number; of: number }
  | { at: 'done'; made: Made; plan: NotesPlan }
  | { at: 'undone' };

/** A folder Wrizo made of her world (it holds _wrizo.json): it comes back as it went out. */
interface World { side: Sidecar; notes: NoteFile[]; pictures: Map<string, File> }

const NOTE = /\.(md|markdown|mdown|txt)$/i;
/** The Cards a world brings, counted as its Export window counted them (a Map's words are not among them), and the notes she added outside. */
const worldCards = (w: World): number => w.side.notes.filter((s) => { const boxes = w.side.boards.find((b) => b.id === s.board)?.boxes ?? [], box = boxes.find((x) => x.id === s.box); return !box || !isMapWord(boxes, box); }).length + w.notes.filter((n) => !w.side.notes.some((s) => s.path === n.path)).length;
const worldLinks = (w: World): number => w.side.boards.reduce((n, b) => n + b.boxes.filter((x) => x.kind === 'connection' && x.connA && x.connB).length, 0) + w.side.links.length;
const ROOT_FILES_SHOWN = 6;
const draw = () => new Promise<void>((r) => { setTimeout(r, 0); });
const num = (n: number) => n.toLocaleString('en-US');

const glyph = (d: ReactNode) => (
  <svg className="wz-export-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const FolderIcon = () => glyph(<path d="M3 6h6l2 2h10v11H3z" />);
const FileIcon = () => glyph(<><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4M9 12h7M9 16h7" /></>);
const BoardIcon = () => glyph(<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />);
const CardIcon = () => glyph(<><path d="M5 4h14v16H5z" /><path d="M8 9h8M8 13h8M8 17h5" /></>);
const LinkIcon = () => glyph(<><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7L11.5 6.8" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1.5-1.5" /></>);
const FlagIcon = () => glyph(<path d="M6 21V4h11l-2.5 4L17 12H6" />);
const ArrowIcon = () => glyph(<path d="M4 12h15M13 6l6 6-6 6" />);
const PictureIcon = () => glyph(<><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 2-2 5 5" /><circle cx="15.5" cy="9" r="1.3" /></>);

export default function ImportNotes({ over }: { over?: { onClose: () => void; onOpened: () => void } } = {}) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const from = (useLocation().state as { importFrom?: string } | null)?.importFrom;
  const framed = useDeskFrameViewport();
  const stand = useMemo(() => (!over && framed ? standIn(from) : null), [!over, framed, from]);
  const [step, setStep] = useState<Step>({ at: 'choose' });
  const input = useRef<HTMLInputElement | null>(null);
  const box = useRef<HTMLDivElement | null>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => { box.current?.focus(); }, []);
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
    let side: Sidecar | null = null, root = '';
    try {
      for (let i = 0; i < files.length; i += 50) {
        out.push(...await Promise.all(files.slice(i, i + 50).map(async (f) => ({ path: within(f), text: NOTE.test(f.name) ? await f.text() : '' }))));
        set({ at: 'reading', done: Math.min(i + 50, files.length), of: files.length });
        await draw();
      }
      // her world's own file, at the top or in the folder that holds everything she picked (hidden files aside): then the notes and pictures are read from there. A world inside a larger folder of notes
      // is read with the rest, as notes
      const seen = files.map(within).filter((p) => !/(^|\/)\./.test(p));
      const mark = seen.filter((p) => p === SIDECAR || p.endsWith(`/${SIDECAR}`)).find((p) => seen.every((q) => q.startsWith(p.slice(0, -SIDECAR.length))));
      if (mark) { side = readSidecar(await files.find((f) => within(f) === mark)!.text()); root = mark.slice(0, -SIDECAR.length); }
    } catch { set({ at: 'choose', said: 'folderUnread' }); return; }   // a file taken away or locked while it was read: nothing is made of half a folder
    if (side) {
      const notes = out.filter((n) => n.path.startsWith(root) && NOTE.test(n.path)).map((n) => ({ path: n.path.slice(root.length), text: n.text }));
      const pictures = new Map(files.map((f): [string, File] => [within(f), f]).filter(([p]) => p.startsWith(`${root}${PICTURES}/`)).map(([p, f]) => [p.slice(root.length), f]));
      const plan = { ...planNotes(side.title, notes), title: side.title, left: [], dangling: [] };
      set({ at: 'plan', plan, fits: await roomFor(plan), world: { side, notes, pictures } });
      return;
    }
    const plan = planNotes(top, out);
    set(plan.notes.length ? { at: 'plan', plan, fits: await roomFor(plan) } : { at: 'choose', said: 'folderNone' });
  };

  const make = async (plan: NotesPlan, world?: World) => {
    const of = world ? worldCards(world) : plan.notes.length;
    set({ at: 'making', done: 0, of });
    await draw();
    const tick = async (done: number) => { set({ at: 'making', done, of }); await draw(); };
    const made = world ? await makeWorld(world.side, world.notes, world.pictures, tick) : await makeNotes(plan, tick);
    set({ at: 'done', made, plan });
  };

  const leave = () => {
    if (over) { over.onClose(); return; }
    const came = from ? getJournalEntry(from) : null;
    if (came && !came.deletedAt) { askReturn(came.id); navigate(routeForEntry(came)); return; }
    navigate('/');
  };
  const open = (made: Made) => { const e = made.entryIds.map((id) => getJournalEntry(id)).find((x) => x && !x.deletedAt); if (!e) return; const back = over ? backTo() : undefined; over?.onOpened(); navigate(routeForEntry(e), back); };

  const say = (k: DeskTermId, vals: Record<string, string>) => t(k).replace(/\{(\w+)\}/g, (m, v: string) => vals[v] ?? m);
  const count = (n: number, one: DeskTermId, many: DeskTermId) => say(n === 1 ? one : many, { n: num(n) });
  const chooser = (words: DeskTermId, cls: string) => (
    <button type="button" className={cls} data-folder-choose onClick={() => input.current?.click()}><FolderIcon /> {t(words)}</button>
  );

  // her folder, as it was read: the folders under it with their notes, then the notes at the top with their words
  const tree = (p: NotesPlan) => {
    const folders = new Map<string, number>();
    for (const n of p.notes) if (n.folder) { const f = n.folder.split('/')[0]; folders.set(f, (folders.get(f) ?? 0) + 1); }
    const atTop = p.notes.filter((n) => !n.folder);
    return (
      <ul className="wz-folder-tree" data-folder-tree>
        <li className="is-root"><FolderIcon /><span>{p.title}/</span><i>{count(p.notes.length, 'folderNotesOne', 'folderNotesMany')}</i></li>
        {[...folders].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })).map(([f, n]) => <li key={f}><FolderIcon /><span>{f}/</span><i>{num(n)}</i></li>)}
        {atTop.slice(0, ROOT_FILES_SHOWN).map((n) => <li key={n.path}><FileIcon /><span>{n.path}</span><i>{say('folderWords', { n: num(n.words) })}</i></li>)}
        {atTop.length > ROOT_FILES_SHOWN && <li className="is-more"><span>{say('folderMore', { n: num(atTop.length - ROOT_FILES_SHOWN) })}</span></li>}
      </ul>
    );
  };

  // one row of what it will make: how many, the sign, the name, and what goes into it
  const row = (line: string, n: number, sign: ReactNode, words: string, why: string, under?: ReactNode) => (
    <li data-folder-line={line}><b>{num(n)}</b>{sign}<div className="wz-folder-what"><em>{words}</em><small>{why}</small>{under}</div></li>
  );
  const makes = (p: NotesPlan) => {
    const cards = p.notes.length - p.pages.length;
    return (
      <ul className="wz-folder-makes" data-folder-makes>
        {row('project', 1, <FolderIcon />, say('folderProjectRow', { name: projectName(p.title) }), t('folderProjectWhy'))}
        {p.boards.length > 0 && row('boards', p.boards.length, <BoardIcon />, t(p.boards.length === 1 ? 'folderBoardOne' : 'folderBoardMany'), t('folderBoardsWhy'))}
        {cards > 0 && row('cards', cards, <CardIcon />, t(cards === 1 ? 'folderCardOne' : 'folderCardMany'), t('folderCardsWhy'))}
        {p.pages.length > 0 && row('pages', p.pages.length, <FileIcon />, t(p.pages.length === 1 ? 'folderPageOne' : 'folderPageMany'), t('folderPagesWhy'))}
        {p.links.length > 0 && row('links', p.links.length, <LinkIcon />, t(p.links.length === 1 ? 'folderLinkOne' : 'folderLinkMany'), t('folderLinksWhy'))}
        {p.dangling.length > 0 && row('lost', p.dangling.length, <FlagIcon />, t(p.dangling.length === 1 ? 'folderLostOne' : 'folderLostMany'), t('folderLostWhy'), lost(p))}
        {p.left.length > 0 && row('left', p.left.length, <FileIcon />, t(p.left.length === 1 ? 'folderLeftOne' : 'folderLeftMany'), t('folderLeftWhy'))}
      </ul>
    );
  };

  // a world she is bringing back: what its own file says it holds
  const worldMakes = (w: World) => {
    // her own pictures, as the world's file names them: a kept Silhouette's picture stands beside them and comes back as the person, not as a picture
    const boards = w.side.boards.length, cards = worldCards(w), links = worldLinks(w), pictures = Object.values(w.side.pictures).filter((p) => w.pictures.has(p)).length;
    return (
      <ul className="wz-folder-makes" data-folder-makes data-folder-world>
        {row('project', 1, <FolderIcon />, say('folderProjectRow', { name: projectName(w.side.title) }), t('folderProjectWhy'))}
        {row('boards', boards, <BoardIcon />, t(boards === 1 ? 'folderBoardOne' : 'folderBoardMany'), t('folderWorldBoardsWhy'))}
        {row('cards', cards, <CardIcon />, t(cards === 1 ? 'folderCardOne' : 'folderCardMany'), t('folderWorldCardsWhy'))}
        {links > 0 && row('links', links, <LinkIcon />, t(links === 1 ? 'folderLinkOne' : 'folderLinkMany'), t('folderLinksWhy'))}
        {pictures > 0 && row('pictures', pictures, <PictureIcon />, t(pictures === 1 ? 'folderPictureOne' : 'folderPictureMany'), t('folderPicturesWhy'))}
      </ul>
    );
  };

  // the links that find no note, each with the note that holds it: before she presses, and again after
  const lost = (p: NotesPlan) => <ul className="wz-folder-list" data-folder-lost>{p.dangling.map((d, i) => <li key={i}><em>[[{d.to}]]</em> {p.notes[d.from].name}</li>)}</ul>;

  const busy = step.at === 'reading' || step.at === 'making';
  let body: ReactNode, foot: ReactNode = null;
  if (step.at === 'plan') {
    const p = step.plan;
    body = (
      <div className="wz-folder-cols">
        <section><h3>{t('folderYours')}</h3>{tree(p)}<p className="wz-folder-quiet">{t('folderSub')}</p></section>
        <section><h3>{t('folderWillMake')}</h3>{step.world ? worldMakes(step.world) : makes(p)}</section>
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet" role={step.fits ? undefined : 'status'} data-folder-says>{t(step.fits ? 'folderUndoSays' : 'folderTooBig')}</span>
        {!step.fits && chooser('folderOther', 'wz-export-btn')}
        <button type="button" className="wz-export-btn" data-folder-cancel onClick={leave}>{t('folderCancel')}</button>
        <button type="button" className="wz-export-go" data-folder-go disabled={!step.fits} onClick={() => { void make(p, step.world); }}><DownIcon /> {step.world ? t('folderGoWorld') : count(p.notes.length, 'folderGoOne', 'folderGo')}</button>
      </>
    );
  } else if (step.at === 'done') {
    const { plan: p, made } = step;
    body = (
      <div className="wz-folder-done">
        <p className="wz-folder-said" role="status" data-folder-done><TickIcon /> {say('folderDone', { name: getDrawer(made.drawerId)?.name ?? p.title })}</p>
        {p.dangling.length > 0 && <><h3>{count(p.dangling.length, 'folderLostCountOne', 'folderLostCount')}</h3>
          {lost(p)}</>}
        {p.left.length > 0 && <><h3>{count(p.left.length, 'folderLeftCountOne', 'folderLeftCount')}</h3>
          <ul className="wz-folder-list" data-folder-left>{p.left.map((f) => <li key={f}>{f}</li>)}</ul></>}
      </div>
    );
    foot = (
      <>
        <span className="wz-folder-quiet">{t('folderUndoSays')}</span>
        <button type="button" className="wz-export-btn" data-folder-undo onClick={() => { undoNotes(made); set({ at: 'undone' }); }}><BackIcon /> {t('folderUndo')}</button>
        <button type="button" className="wz-export-go" data-folder-open onClick={() => open(made)}><ArrowIcon /> {t('folderOpen')}</button>
      </>
    );
  } else {
    body = (
      <div className="wz-folder-middle">
        {step.at === 'choose' && <><p>{t('folderSub')}</p>{step.said && <p className="wz-folder-said" role="status" data-folder-says>{t(step.said)}</p>}{chooser('folderChoose', 'wz-export-go')}</>}
        {(step.at === 'reading' || step.at === 'making') && <>
          <p className="wz-folder-said" role="status" data-folder-counting>{say(step.at === 'reading' ? 'folderReading' : 'folderMaking', { n: num(step.done), m: num(step.of) })}</p>
          <progress value={step.done} max={Math.max(1, step.of)} />
        </>}
        {step.at === 'undone' && <><p className="wz-folder-said" role="status" data-folder-undone>{t('folderUndone')}</p>{chooser('folderChoose', 'wz-export-go')}</>}
      </div>
    );
  }

  const win = (
    <div className="wz-export-over wz-folder-over" data-folder-import>
      <div className="wz-export wz-folder" role="dialog" aria-modal="true" aria-label={t('reorgImportNotes')} tabIndex={-1} ref={box}
        onKeyDown={(e) => { if (e.key === 'Escape' && !busy) { e.stopPropagation(); leave(); } }}>
        <header className="wz-export-head">
          <FolderIcon /><b>{t('reorgImportNotes')}</b>
          <button type="button" className="wz-export-icon wz-export-close" data-folder-close aria-label={t('folderClose')} disabled={busy} onClick={leave}>×</button>
        </header>
        <div className="wz-folder-body">{body}</div>
        {foot && <footer className="wz-folder-foot">{foot}</footer>}
        <input ref={input} type="file" multiple hidden data-folder-input onChange={(e) => { void read(e.target.files); }} {...{ webkitdirectory: '' }} />
      </div>
    </div>
  );
  if (over) return createPortal(win, document.body);
  return stand ? <Framed entry={stand}>{win}</Framed> : win;
}
