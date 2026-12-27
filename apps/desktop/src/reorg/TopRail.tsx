import { openNewNote } from '../store/newNote';
import { NoteGlyph } from '../components/notes/NoteGlyph';
import { memo, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveForWorld, useWorldTrip } from './world/worldTrip';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { routeForEntry } from '../store/routeForEntry';
import { pressTripBack, useBoardTrip } from './split/fullTrip';
import { addPageLink, flushNow, getDrawer, getJournalEntries, getJournalEntry, getPageLinksOf, getPageLinksTo, getPairedPageId, getProject, getSystemKind, isAutoSet, isPairedPlanBoard, isUnborn, peekJournalEntries, renameDrawer, saveProject, subscribe } from '../store/persistence';
import { firstLine } from '../store/entryText';
import { NOTEBOOK, isJournalPage } from './railData';
import { useProjectName, useWhereSheIs } from './ReorgRail';
import { partsOfDoc, renamePart } from './partsSeam';
import { PartsList } from './PartsList';
import { customVars, useSchemeOnPage } from './colourScheme';
import { useTheme } from '../store/theme';
import { reorgFor, themeHas } from './themeGate';
import { REORG } from './flag';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import { openExportWindow } from './exportDoor';
import { useRailNames } from './railNames';
import { holdsSheets } from '../store/inkSheet';
import { useReorgPiece } from './themeGate';
import { openFind } from './find/findDoor';
import { NARROW_W } from '../store/pageScale';
import { docCalled } from '../store/docName';
import { sinceALetter } from '../store/lastKey';

// THE REORG'S TOP RAIL (plan step 2.1, behind ?reorg=1 in Machina; Fable's GO Nov 19, 4:20 pm; built to Cursor's prototype's top bar,
// docs/mockups/reorg/app.js renderBar and boardBar). It replaces the header row's CONTENT only, in the same row (.sprint-nav), so the page below
// it never moves. Left: where she is, as names, each editable in place where today's data carries a name (Project = the Drawer's name through
// renameDrawer; a Doc she made = its set's title; a Part, or a one-Part Doc, = that page's pageSettings.name). The Notebook and Unfiled are
// places, not names. Right: the host's own stage buttons (ModeStrip, unchanged), or on a Board its views; on a Board, Connect Doc after the
// place. The search door at the end. Switch off, or any other theme: the host renders exactly what it rendered before.

export { useReorgTop } from './useReorg';

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

/** Re-render when the store writes (a rename, here or on another device after a pull). */
function useStoreTick(): void {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => subscribe(bump), []);
}

/** One name in the top rail: text, or (where today's data carries it) a button that becomes a field in the same box. Enter or blur keeps it,
 *  Escape leaves it (today's Board rename, Fable's ruling D). */
function Name({ id, text, editable, onCommit, why }: { id: string; text: string; editable: boolean; onCommit?: (v: string) => void; why?: string }) {
  const { t } = useDeskLexicon();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const left = useRef(false);
  if (!editable || !onCommit) {
    return <span className="reorg-top-name" data-top-name={id} data-editable="false" title={why}>{text}</span>;
  }
  const keep = () => {
    if (left.current) return;
    left.current = true;
    setEditing(false);
    if (draft.trim() !== text.trim()) onCommit(draft);
  };
  return (
    <span className="reorg-top-name" data-top-name={id} data-editable="true">
      {editing ? (
        <input data-curls="page"
          className="reorg-top-rename"
          data-top-rename={id}
          value={draft}
          autoFocus
          aria-label={fill(t('reorgTopRename'), { name: text })}
          onChange={(ev) => setDraft(ev.target.value)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter') { ev.preventDefault(); keep(); }
            else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); left.current = true; setEditing(false); }
          }}
          onBlur={keep}
        />
      ) : (
        <button type="button" className="reorg-top-name-btn" title={fill(t('reorgTopRename'), { name: text })}
          onClick={() => { left.current = false; setDraft(text); setEditing(true); }}>{text}</button>
      )}
    </span>
  );
}

// FLUX's crumb read DRIVE ▸ DOC // TRACK (flux-reorg-spec.md section 3). THE ONE SET OF WORDS (Nick, Nov 30): every theme's crumb reads Project / Page / Section n of N;
// with the switch off Flux takes its own shape again (ownCrumb).
const ownCrumb = (theme: string): boolean => theme === 'flux' && !oneWordsFor(theme);
/** THE CRUMBS WHEN THE ROW IS TIGHT (POLISH, Dec 5; Fable, 7:11 pm). A crumb is shown whole or not at all: first the last one goes (a Page's Section title, a Board's place), then the
 *  Project's name; the Doc's (or Board's) own name is what stays, and the stylesheet keeps it to four letters at least. `nav` reads data-fit 0 (all), 1 (no Section title) or 2 (and no Project);
 *  the first level at which nothing is cut by the room wins. It is tried and read in one go before paint, again whenever the row changes size, and never while she is renaming. */
function crumbsCut(nav: HTMLElement): boolean {
  if (nav.scrollWidth > nav.clientWidth + 1) return true;
  for (const e of nav.querySelectorAll<HTMLElement>('.reorg-top-name, .reorg-top-name-btn, .reorg-top-place, .reorg-top-part')) {
    if (!e.getClientRects().length) continue;
    const box = e.classList.contains('reorg-top-name-btn') && e.parentElement ? e.parentElement : e;
    const cap = parseFloat(getComputedStyle(box).maxWidth);
    if (Number.isFinite(cap) && box.clientWidth >= cap - 1) continue; // cut by its own cap, not by the room
    if (e.scrollWidth > e.clientWidth + 1) return true;
  }
  return false;
}
const NAME_KEEPS = 120;
function useCrumbFit(): [RefObject<HTMLElement>, number] {
  const ref = useRef<HTMLElement>(null);
  const [fit, setFit] = useState(0);
  const run = useRef<(boxChanged?: boolean) => void>(() => {});
  const fitted = useRef('');
  const later = useRef(0);   // a fit asked while she writes: done once her letter is drawn
  run.current = (boxChanged) => {
    const nav = ref.current;
    if (!nav || (nav.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement)) return;
    // SHE RENDERS FAR MORE OFTEN THAN HER CRUMBS CHANGE, and a fit is three layouts: it is done when something a fit reads has changed (the words and
    // names in the bar, the window, the look), or when the bar's own box did (the observer below)
    const at = document.documentElement;
    const reads = [nav.textContent, nav.getElementsByTagName('*').length, window.innerWidth, ...['data-theme', 'data-page', 'data-arbor2-room', 'data-machina2-room', 'data-nomad-room'].map((k) => at.getAttribute(k) ?? ''), at.style.getPropertyValue('--wz-t')].join('\u0001');
    if (!boxChanged && reads === fitted.current) return;
    // NEVER ON A KEY (Fable, Dec 27): at her first key the Page is born and its name appears here; the reading (up to three layouts) waits until her letter is on the screen
    if (!boxChanged && sinceALetter() < 600) { cancelAnimationFrame(later.current); later.current = requestAnimationFrame(() => window.setTimeout(() => run.current(true), 0)); return; }
    fitted.current = reads;
    const crumbs = (): number => {
      let pick = 2;
      for (let l = 0; l <= 2; l += 1) {
        nav.setAttribute('data-fit', String(l));
        if (!crumbsCut(nav)) { pick = l; break; }
      }
      nav.setAttribute('data-fit', String(pick));
      return pick;
    };
    // A NAME KEEPS AT LEAST 120 px (Fable, Dec 26, 2:42 am): under NARROW_W, before her Page's name is cut shorter the mark steps aside (1), then BOARDS keeps only its arrow (2). Read and set from nothing each time.
    const short = (): boolean => {
      const own = nav.querySelector<HTMLElement>('[data-top-name="doc"], [data-top-name="board"]');
      const e = own?.querySelector<HTMLElement>('.reorg-top-name-btn') ?? own;
      return !!e && e.getClientRects().length > 0 && e.clientWidth < NAME_KEEPS && e.scrollWidth > e.clientWidth + 1;
    };
    const root = document.documentElement;
    root.removeAttribute('data-top-tight');
    let pick = crumbs();
    if (window.innerWidth < NARROW_W) for (const level of ['1', '2']) { if (!short()) break; root.setAttribute('data-top-tight', level); pick = crumbs(); }
    setFit(pick);
  };
  useLayoutEffect(() => { run.current(); });
  useEffect(() => { const again = () => run.current(true); document.fonts?.addEventListener?.('loadingdone', again); return () => document.fonts?.removeEventListener?.('loadingdone', again); }, []);   // a face that arrives changes every width
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return undefined;
    let raf = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => run.current(true)); });
    ro.observe(nav.parentElement ?? nav);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.documentElement.removeAttribute('data-top-tight'); };
  }, []);
  return [ref, fit];
}
const Sep = ({ glyph = '/' }: { glyph?: string }) => <span className="reorg-top-sep" aria-hidden="true">{glyph}</span>;

/** The Project's name: a live Drawer's is editable; the Notebook and Unfiled are places. */
function ProjectName({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const here = useWhereSheIs(entry);
  const drawer = here && here !== NOTEBOOK ? getDrawer(here) : null;
  return (
    <Name id="project" text={nameOf(here)} editable={!!drawer} why={drawer ? undefined : t('reorgTopPlace')}
      onCommit={drawer ? (v) => { if (v.trim()) renameDrawer(drawer.id, v); } : undefined} />
  );
}

/** The Docs a Board serves, read-time: the page it is paired with; the set she made that it sits in with pages; and every Doc a PageLink joins
 *  to the Board itself, a card at neither end, whichever end owns the record (Connect Doc's write is owned by the Board; a page's Graft to the
 *  Board is owned by the page). One row per Doc. */
function boardDocs(board: JournalEntry): { id: string; name: string }[] {
  const out = new Map<string, string>();
  const add = (e: JournalEntry | null | undefined) => {
    if (!e || e.deletedAt || e.purgedAt || e.pageType === 'board' || getSystemKind(e)) return;
    const d = partsOfDoc(e).doc;
    if (!out.has(d.id)) out.set(d.id, d.name);
  };
  const paired = getPairedPageId(board.id);
  if (paired) add(getJournalEntry(paired));
  const set = board.projectId ? getProject(board.projectId) : null;
  if (set && !isAutoSet(set) && !out.has(set.id) && peekJournalEntries().some((e) => e.projectId === set.id && !e.deletedAt && !e.purgedAt && e.pageType !== 'board')) out.set(set.id, set.title);
  for (const l of getPageLinksOf(board.id)) if (!l.aBoxId && !l.bBoxId) add(getJournalEntry(l.bEntryId));
  for (const l of getPageLinksTo(board.id)) if (!l.aBoxId && !l.bBoxId) add(getJournalEntry(l.aEntryId));
  return [...out].map(([id, name]) => ({ id, name }));
}

/** Connect Doc's list (Nick, Nov 14, 5:47 pm): her recent Docs first, on a scroll, then "A new doc". A pick WRITES (Fable, Nov 19, 6:05 pm, ask
 *  d; Nick: saved with the account): one PageLink owned by the Board, to the Doc's first Part in her order (a Doc is its Parts; a set has no
 *  entry of its own), a card at neither end, through the store's own addPageLink (idempotent, either direction). The list closes and she stays
 *  on the Board. A Doc it already serves reads "connected" and a pick on it writes nothing. "A new doc" stays held: a page is born when it has
 *  a word (PB1), so an empty Doc cannot be stored for it. A Board not yet kept (no card: the unborn slot) is not born by a side door. */
function ConnectList({ board, served, onClose }: { board: JournalEntry; served: ReadonlySet<string>; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [said, setSaid] = useState<string | null>(null);
  const seen = new Set<string>();
  const docs: { id: string; name: string; anchor: string }[] = [];
  for (const e of getJournalEntries()
    .filter((x) => !x.deletedAt && !x.purgedAt && !getSystemKind(x) && !isPairedPlanBoard(x.id) && x.pageType !== 'board')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))) {
    const p = partsOfDoc(e);
    if (seen.has(p.doc.id)) continue;
    seen.add(p.doc.id);
    docs.push({ id: p.doc.id, name: p.doc.name || t('reorgUntitled'), anchor: p.parts[0]?.id ?? e.id });
  }
  const pick = (d: { id: string; anchor: string }) => {
    if (served.has(d.id)) return;
    if (isUnborn(board.id)) { setSaid(t('reorgTopConnectUnborn')); return; }
    addPageLink(board.id, { bEntryId: d.anchor });
    onClose();
  };
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (ev: MouseEvent) => { if (ref.current && !ref.current.contains(ev.target as Node) && !(ev.target as Element).closest?.('[data-top-connect]')) onClose(); };
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [onClose]);
  return (
    <div ref={ref} className="reorg-top-drop" data-top-connect-list role="dialog" aria-label={t('reorgTopConnect')}>
      <div className="reorg-top-drop-head">{t('reorgTopConnectRecent')}</div>
      <div className="reorg-top-drop-scroll">
        {docs.map((d) => {
          const on = served.has(d.id);
          return (
            <button key={d.id} type="button" className={`reorg-top-drop-row${on ? ' is-on' : ''}`} data-connect-row="doc" data-connect-doc={d.id}
              aria-disabled={on || undefined} onClick={() => pick(d)}>
              <span className="reorg-top-drop-name">{d.name}</span>
              {on && <span className="reorg-top-drop-meta">{t('reorgTopConnectOn')}</span>}
            </button>
          );
        })}
      </div>
      <button type="button" className="reorg-top-drop-row reorg-top-drop-new" data-connect-row="new"
        onClick={() => setSaid(t('reorgTopConnectNewHeld'))}><span aria-hidden="true">+</span> {t('reorgTopConnectNew')}</button>
      {said && <div className="reorg-top-drop-said" data-top-connect-said role="status">{said}</div>}
    </div>
  );
}

// New Note, on every top bar: an icon alone, named on hover and to a screen reader.
// RAIL NAMES (Fable, Dec 25, 1:43 am): on, New Note, Export and Search each wear their word beside the icon; off, icons alone
function NoteDoor() {
  const { t } = useDeskLexicon();
  const named = useRailNames();
  return (
    // the press leaves the focus on her page: the box keeps her place, opens by it in Nomad, and gives it back after Keep in every theme (Fable, Dec 22, 10:34 pm)
    <button type="button" className="reorg-top-notes" data-top-notes data-named={named ? '' : undefined} aria-label={t('notesNew')} title={t('notesNew')} onMouseDown={(e) => e.preventDefault()} onClick={openNewNote}>
      <NoteGlyph size={15} />{named && <span className="reorg-top-word">{t('topNoteWord')}</span>}
    </button>
  );
}

// THE WAY OUT (Fable, Dec 25): Export beside Search, on a Page and a screenplay. It asks the editor that holds the window (reorg/exportDoor.ts); the press leaves the caret where it is
function ExportDoorButton({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const on = useReorgPiece('uplink');
  const named = useRailNames();
  const saved = getJournalEntry(entry.id);
  // a Page with no word of hers yet is not stored, and there is nothing of it to send; a Board goes out by its Sheets (reorg/ExportBoard.tsx)
  if (!on || !saved || (saved.pageType === 'board' && !holdsSheets(saved))) return null;
  const tip = t(entry.pageType === 'script' ? 'exportTopTipScript' : 'exportTopTip');
  return (
    <button type="button" className="reorg-top-notes reorg-top-export" data-top-export data-named={named ? '' : undefined} aria-label={named ? `${t('exportTitle')}. ${tip}` : tip} title={tip} onMouseDown={(e) => e.preventDefault()} onClick={() => openExportWindow(entry.id)}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
      {named && <span className="reorg-top-word">{t('exportTitle')}</span>}
    </button>
  );
}

// the search door: it opens the reorg's search (reorg/search/, starting on This Doc): in the Back menu on a page, in a Board's own menu, and in a panel of its own on the Notes home, the World,
// a person's room and a tag's view (reorg/search/RoomSearch.tsx). Only a look without the Back menu still says it comes later (Fable, Dec 25).
function SearchDoor({ live = false }: { live?: boolean }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const here = live || (reorgFor(theme) && themeHas('back', theme));
  const [soon, setSoon] = useState(false);
  const named = useRailNames();
  useEffect(() => { if (!soon) return; const h = setTimeout(() => setSoon(false), 2200); return () => clearTimeout(h); }, [soon]);
  return (
    <span className="reorg-top-search-wrap">
      <button type="button" className="reorg-top-search" data-top-search data-named={named ? '' : undefined} aria-label={t('reorgTopSearch')} title={t('reorgTopSearch')} onClick={() => (here ? openFind() : setSoon(true))}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        {named && <span className="reorg-top-word">{t('reorgTopSearch')}</span>}
      </button>
      {soon && <span className="reorg-top-soon" role="status">{t('reorgTopSearchSoon')}</span>}
    </span>
  );
}

export interface TopRailProps {
  kind: 'page' | 'script' | 'board' | 'view' | 'notes';
  entry: JournalEntry;
  /** a Page or a screenplay: the host's own ModeStrip, unchanged, without its PLAN door */
  stages?: ReactNode;
  /** a Board: its views, in the stages' place (the host's own mode bar, unchanged) */
  views?: ReactNode;
  /** a Board: its own rename control (BoardEditor's, unchanged) */
  boardName?: ReactNode;
  /** a Board: what its old crumb carried after the name (a Deck's gaps line), unchanged */
  boardAfter?: ReactNode;
  /** the Board's kind chip, beside its name (step 4 S1, behind ?plans=1) */
  boardChip?: ReactNode;
  /** the host saves the open page's typing before a rename writes that page, so the text written back is the newest */
  beforeWrite?: () => void;
  /** false while the page is unborn: there is no record to name yet */
  canRename?: boolean;
  /** a screenplay with scenes: the one her caret is in, and how many the script has. It takes the Section count's place. */
  scene?: { n: number; of: number };
}

// THE SPEED RULE (the left rail's, reorg-rails-speed.mjs): the names never render on a keystroke. The host re-renders as she types; the names
// are memoized on the entry's id, and re-render only when what they draw changes in the store (a rename here, a pull from another device), never
// on a save that changes no name. Counted through a window seam that exists only under the switch (reorg-top-rail.mjs K1).
let namesRenders = 0;
if (REORG && typeof window !== 'undefined') {
  (window as unknown as { wrizoTopNamesRenders?: () => number }).wrizoTopNamesRenders = () => namesRenders;
}

/** What the names draw, read from the store (only on a store change, never per keystroke). */
function namesSig(id: string): string {
  const e = getJournalEntry(id);
  return e ? sigOf(e) : '';
}
function sigOf(e: JournalEntry): string {
  const set = e.projectId ? getProject(e.projectId) : null;
  const drawer = set?.drawerId ? getDrawer(set.drawerId) : null;
  const siblings = set
    ? peekJournalEntries().filter((x) => x.projectId === set.id).map((x) => `${x.id}:${x.orderIndex ?? ''}:${x.pageType ?? ''}:${x.deletedAt ? 1 : 0}`).join(',')
    : '';
  // the Section's own colour too (Arbor's tag before its name, spec §3: a colour chosen in the Front menu redraws the tag; Actions 44974589071)
  const colour = String((e.pageSettings as { color?: unknown } | undefined)?.color ?? '');
  return [e.id, e.projectId ?? '', e.origin ?? '', set ? docCalled(set) : '', set?.drawerId ?? '', drawer?.name ?? '', e.pageSettings?.name ?? '', firstLine(e.text ?? ''), siblings, colour].join('\u0001');
}

interface NamesProps { entry: JournalEntry; canRename: boolean; beforeWrite: () => void; sceneN: number; sceneOf: number }

/** The Part line's drop: the Front menu's Parts list under the top rail, over the page (it moves nothing). A row saves her typing, then opens
 *  that Part. A press outside, or Escape, closes it. */
function PartsDrop({ entry, beforeLeave, onClose }: { entry: JournalEntry; beforeLeave: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (ev: MouseEvent) => { if (ref.current && !ref.current.contains(ev.target as Node) && !(ev.target as Element).closest?.('[data-top-part-count]')) onClose(); };
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [onClose]);
  return (
    <div ref={ref} className="reorg-top-drop reorg-top-parts-drop" data-top-parts-drop>
      <PartsList entry={entry} beforeLeave={beforeLeave} foot />
    </div>
  );
}

function PageNamesImpl({ entry, canRename, beforeWrite, sceneN, sceneOf }: NamesProps) {
  useSyncExternalStore(subscribe, () => namesSig(entry.id));
  // colour B: the Doc on screen draws its slots in its own scheme (reorg/colourScheme.ts; it re-renders only when the scheme changes)
  useSchemeOnPage(entry.id);
  namesRenders += 1;
  const { t } = useDeskLexicon();
  const latest = getJournalEntry(entry.id) ?? entry;
  const parts = partsOfDoc(latest);
  const made = !!parts.doc.set;
  const part = parts.parts[parts.here - 1];
  const docName = parts.doc.name || t('reorgUntitled');
  const write = (fn: () => void) => { beforeWrite(); fn(); };
  // the Part line drops every Part of the Doc (the prototype's parts drop, frame P2-12C, ruled B): the Front menu's own Parts list
  const [dropped, setDropped] = useState(false);
  // ARBOR (spec §3): the Section's tag (§6, Arbor's numbered cloth: INK's tokens in 25-reorg-arbor-tags.css) stands before its name; Machina draws none
  const theme = useTheme();
  const arbor = theme === 'plateau';
  // FLUX (spec sections 3 and 6): the Track's name, then its readout TRK n/m; its tag is a bracketed code and a 3 px bar in its signal, or her own colour's bar with [##]
  const flux = theme === 'flux';
  const own = ownCrumb(theme);
  const [navRef, fit] = useCrumbFit();
  // A SCREENPLAY WITH SCENES SAYS WHICH ONE SHE IS IN (Fable, Dec 23): "Act One · Scene 4 of 25", the Section's name and then the scene; the press still drops the Sections and their scenes
  const scened = sceneOf > 0 && !isJournalPage(latest);
  const countWords = scened ? fill(t('reorgTopSceneOf'), { n: sceneN, m: sceneOf }) : fill(t('reorgTopPartOf'), { n: parts.here, m: parts.parts.length });
  // in the Journal there are no Sections to open (Nick, Nov 30; section 8): the count reads, and opens nothing
  const trackCount = isJournalPage(latest) ? <span className="reorg-top-part-count" data-top-part-count>{fill(t('reorgTopPartOf'), { n: parts.here, m: parts.parts.length })}</span> : (
    <button type="button" className={`reorg-top-part-count${dropped ? ' is-open' : ''}`} data-top-part-count aria-expanded={dropped}
      title={t('reorgTopPartsDrop')} onClick={() => setDropped((v) => !v)}>{countWords}</button>
  );
  return (
    <nav ref={navRef} data-fit={fit} className="reorg-top-names" aria-label={t('reorgTopWhere')}>
      <ProjectName entry={latest} />
      <Sep glyph={own ? '▸' : undefined} />
      <Name id="doc" text={docName} editable={canRename}
        onCommit={(v) => write(() => {
          // a Doc she made is renamed through its set's title (an existing field); a one-Part Doc's name is its page's own (pageSettings.name)
          if (made) { const set = getProject(parts.doc.set!.id); if (set && v.trim() && v.trim() !== docName) saveProject({ ...set, title: v.trim() }); }   // the name shown, left as it is, writes nothing
          else renamePart(latest.id, v);
        })} />
      <Sep glyph={own ? '//' : undefined} />
      <span className="reorg-top-part" data-top-part>
        {!own && !scened && trackCount}
        {dropped && <PartsDrop entry={latest} beforeLeave={beforeWrite} onClose={() => setDropped(false)} />}
        {made && part && (
          <>
            {!own && !scened && <span className="reorg-top-dot" aria-hidden="true">·</span>}
            {arbor && part.color && <span className="reorg-top-tag" data-top-tag={part.color} aria-hidden="true" />}
            {flux && (part.color || part.hex) && <span className="reorg-top-tag" data-top-tag={part.hex ? 'hex' : part.color ?? undefined} data-quiet={part.hex && customVars(part.hex)['--part-hex-edge-dark'] !== part.hex ? 'true' : undefined} aria-hidden="true" style={part.hex ? customVars(part.hex) as CSSProperties : undefined} />}
            <Name id="part" text={part.name || t('reorgUntitled')} editable={canRename} onCommit={(v) => write(() => renamePart(latest.id, v))} />
          </>
        )}
        {!own && scened && <>{made && part && <span className="reorg-top-dot" aria-hidden="true">·</span>}{trackCount}</>}
        {own && trackCount}
      </span>
    </nav>
  );
}
const PageNames = memo(PageNamesImpl, (a, b) => a.entry.id === b.entry.id && a.canRename === b.canRename && a.sceneN === b.sceneN && a.sceneOf === b.sceneOf);

export function TopRail({ kind, entry, stages, views, boardName, boardAfter, boardChip, beforeWrite, canRename = true, scene }: TopRailProps) {
  // the host's latest save-the-typing act, behind a stable function, so the memoized names never need the host's new closure
  const latestWrite = useRef(beforeWrite);
  latestWrite.current = beforeWrite;
  const stableWrite = useCallback(() => latestWrite.current?.(), []);
  // the Page she left for her World reads World → in the same place (reorg/world/; the brief, section 2)
  const world = useWorldTrip();
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  if (kind === 'board') return <BoardTop entry={entry} views={views} boardName={boardName} boardAfter={boardAfter} boardChip={boardChip} />;
  if (kind === 'view') return <ViewTop entry={entry} views={views} boardName={boardName} boardAfter={boardAfter} />;
  if (kind === 'notes') return <NotesTop entry={entry} views={views} boardName={boardName} />;
  return (
    <div className="reorg-top" data-reorg-top={kind}>
      <PageNames entry={entry} canRename={canRename} beforeWrite={stableWrite} sceneN={scene?.n ?? 0} sceneOf={scene?.of ?? 0} />
      <span className="reorg-top-spring" />
      <div className="reorg-top-right">
        {world?.pageId === entry.id && <button type="button" className="reorg-top-back reorg-top-world" data-top-world="" onClick={() => { stableWrite(); leaveForWorld(entry.id, world.drawerId); navigate(`/world/${world.drawerId}`); }}>{t('worldToWorld')}</button>}
        {stages}
      </div>
      <NoteDoor /><ExportDoorButton entry={entry} /><SearchDoor live />
    </div>
  );
}

/** The page a Board (or the Notes home) was opened from beside, and the press that returns to it (split/fullTrip.ts). Nothing when it was reached any other way. */
function useTripBack(boardId: string) {
  const trip = useBoardTrip(boardId);
  const navigate = useNavigate();
  const tripPage = trip ? getJournalEntry(trip.pageId) : undefined;
  const goBack = () => {
    if (!tripPage) return;
    pressTripBack();
    flushNow();
    navigate(routeForEntry(tripPage));
  };
  return { tripPage, goBack };
}

/** The top rail of the Notes home: the name alone. Her notes are in no Project, so nothing stands before it. */
function NotesTop({ entry, views, boardName }: Pick<TopRailProps, 'entry' | 'views' | 'boardName'>) {
  const { t } = useDeskLexicon();
  const { tripPage, goBack } = useTripBack(entry.id);   // opened from a page's Notes tab: Back returns her to that page, as a Board's does
  return (
    <div className="reorg-top" data-reorg-top="notes">
      {tripPage && <button type="button" className="reorg-top-back" data-top-back="" onClick={goBack}>{t('reorgFullBack')}</button>}
      <nav className="reorg-top-names" aria-label={t('reorgTopWhere')}>
        <span className="reorg-top-name reorg-top-board" data-top-name="view">{boardName}</span>
      </nav>
      <span className="reorg-top-spring" />
      <div className="reorg-top-right">{views}</div>
      <NoteDoor /><SearchDoor />
    </div>
  );
}

/** The top rail of a view that is no Board of hers (T4, one tag's Cards; Fable, Dec 10, 1:51 am): a Board's, with the view's name where the Board's name stands and its count beside it.
 *  Nothing to rename, no Connect: `entry` only says which Project she is in. */
function ViewTop({ entry, views, boardName, boardAfter }: Pick<TopRailProps, 'entry' | 'views' | 'boardName' | 'boardAfter'>) {
  useStoreTick();
  const { t } = useDeskLexicon();
  const own = ownCrumb(useTheme());
  const [navRef, fit] = useCrumbFit();
  return (
    <div className="reorg-top" data-reorg-top="view">
      <nav ref={navRef} data-fit={fit} className="reorg-top-names" aria-label={t('reorgTopWhere')}>
        <ProjectName entry={getJournalEntry(entry.id) ?? entry} />
        <Sep glyph={own ? '▸' : undefined} />
        <span className="reorg-top-name reorg-top-board" data-top-name="view">{boardName}</span>
        {boardAfter != null && <Sep glyph={own ? '//' : undefined} />}
        {boardAfter != null && <span className="reorg-top-place" data-top-place>{boardAfter}</span>}
      </nav>
      <span className="reorg-top-spring" />
      <div className="reorg-top-right">{views}</div>
      <NoteDoor /><SearchDoor />
    </div>
  );
}

/** A Board's top rail (frames P3-NB-C and D; the prototype's boardBar): Project / its name (its own rename control) / which Docs it serves;
 *  Connect Doc after the place; its views where a page's stages stand. A Board takes no typing, so it simply follows the store. */
function BoardTop({ entry, views, boardName, boardAfter, boardChip }: Pick<TopRailProps, 'entry' | 'views' | 'boardName' | 'boardAfter' | 'boardChip'>) {
  useStoreTick();
  const { t } = useDeskLexicon();
  const [connecting, setConnecting] = useState(false);
  const own = ownCrumb(useTheme());
  const [navRef, fit] = useCrumbFit();
  const latest = getJournalEntry(entry.id) ?? entry;
  const docs = boardDocs(latest);
  const ownPlace = !!getSystemKind(latest);   // Notes, the Trash and the Shelf serve no Doc and are in no Project: each says its own name alone, with no "no page yet" and nothing to connect (Fable, Dec 26)
  const place = !docs.length ? t('reorgTopPlaceNoDoc') : docs.length === 1 ? fill(t('reorgTopPlaceOne'), { name: docs[0].name || t('reorgUntitled') }) : fill(t('reorgTopPlaceMany'), { n: docs.length });
  // BACK (§3b item 3, split/fullTrip.ts): this Board opened from Full Screen beside a page; Back returns to that page, which puts its split, scroll and
  // caret back. Reached any other way, the Board shows no Back.
  const { tripPage, goBack } = useTripBack(entry.id);
  return (
    <div className="reorg-top" data-reorg-top="board">
      {tripPage && <button type="button" className="reorg-top-back" data-top-back="" onClick={goBack}>{t('reorgFullBack')}</button>}
      <nav ref={navRef} data-fit={fit} className="reorg-top-names" aria-label={t('reorgTopWhere')}>
        {!ownPlace && <ProjectName entry={latest} />}
        {!ownPlace && <Sep glyph={own ? '▸' : undefined} />}
        <span className="reorg-top-name reorg-top-board" data-top-name="board" data-editable="true">{boardName}</span>
        {boardChip}
        {!ownPlace && <Sep glyph={own ? '//' : undefined} />}
        {!ownPlace && <span className="reorg-top-place" data-top-place>{place}</span>}
        {boardAfter}
      </nav>
      {!ownPlace && <span className="reorg-top-connect-wrap">
        <button type="button" className={`reorg-top-connect${docs.length ? ' is-icon' : ''}`} data-top-connect aria-expanded={connecting}
          aria-label={docs.length ? t('reorgTopConnect') : undefined} title={docs.length ? t('reorgTopConnectAnother') : undefined}
          onClick={() => setConnecting((v) => !v)}>
          {docs.length ? '+' : t('reorgTopConnect')}
        </button>
        {connecting && <ConnectList board={latest} served={new Set(docs.map((d) => d.id))} onClose={() => setConnecting(false)} />}
      </span>}
      <span className="reorg-top-spring" />
      <div className="reorg-top-right">{views}</div>
      <NoteDoor /><ExportDoorButton entry={latest} /><SearchDoor />
    </div>
  );
}
