// FIND OR DO (TRUST; build brief, piece J, Dec 25; menu-review/7 Find or Do): one box in the middle, from the top row or Ctrl + K, everywhere but Free Write. In Your Work, then Things to Do: every tool
// with where it lives (findTools.ts); picking one opens its home and lights it once. Her Projects, Pages, Sections, Boards and people are found by their names first (findNames.ts), then her words. Nothing is saved.
import { Fragment, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useWriteQuiet } from '../../flux3/jackIn';
import { getJournalEntry } from '../../store/persistence';
import { askMarks } from '../../store/markEvents';
import { askNew } from '../newWindow/newAsk';
import { makeBoard, makePreset, makeScript, placeNow, startPick } from '../newWindow/make';
import { encodeDeckAnswers } from '../../store/unbornPage';
import { routeForEntry } from '../../store/routeForEntry';
import { openShortcuts } from '../../store/shortcuts';
import { openExportWindow } from '../exportDoor';
import { getSearch, openSearch, setSearchQ, setSearchReach, setTagQ, showTags, toggleReplace } from '../search/searchStore';
import { useSearchMarks } from '../search/searchMarks';
import { scriptPlaceOf } from '../search/scriptFind';
import { askBeside, holdForField } from '../search/searchBack';
import { closeSplit, getSplit } from '../split/splitStore';
import { openScriptPlace, restOpenScript } from '../search/openScript';
import { setCaretOffset } from '../../store/caretOffset';
import { tagList } from '../../store/tagOps';
import { notesIn } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { wantCard } from '../cardJump';
import { FIND_TOOLS, nearTool, type FindIcon, type FindTool } from './findTools';
import { presetFinds } from './findPresets';
import { guideAsked, PAPER_IN, paperAsked, type PaperStyle } from './findPapers';
import { typeOfPage } from '../styleHold';
import { menuTypeOf, setDocSetting, styleGuideOf } from '../docSettings';
import { middleOf, pageHasInk } from '../middleTab';
import { middleTabToKeep, type PageType } from '../pageTypes';
import { flushAll } from '../../store/flushRegistry';
import { GUIDE_WORD } from '../HeldRows';
import { newList, newNames, newTag } from '../newWindow/newList';
import { rememberUsed } from '../doors/doorMemory';
import { drawerOfEntry, worldHas, worldOn } from '../world/worldData';
import type { LibraryItem } from '../doors/doorData';
import { findInWork, type Found } from './findWork';
import { dayWord } from '../../store/dayWord';
import { findNamed, lately, namesOf, type Named, type NamedKind } from './findNames';
import { ICON, useOneWords } from '../panels/onePages';
import { projectOfEntry } from '../railData';
import { openRoom, useRoomOn } from '../room/roomDoor';
import { opensHere } from './findHere';
import { pageHere } from '../../store/pageHere';
import { noAiOn } from '../../store/noAi';
import { NEW_LAND } from '../../nomad/newLand';
import { alphaStore } from '../../store/alphaRecord';
import { totalsOutStore } from '../../store/totalsOut';
import { curlQuotes } from '../search/replace';
import { docOfPage } from '../pageActs';
import { whisperLine } from '../../store/voiceWall';
import './findOrDo.css';
import { askCopies } from '../copies/SavedCopies';

let shown = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((l) => l());
// where she was as the box opened: shutting it without picking anything puts her back there, her caret where it stood (the Page is primary)
let held: { el: HTMLElement | null; ranges: Range[] } | null = null;
// `word`: letters already typed somewhere else (the one list's "Look in Your Words"); the box opens with them in it.
let asked = '';
export function openFind(word = ''): void {
  if (shown) return;
  asked = word;
  const sel = window.getSelection();
  held = { el: document.activeElement as HTMLElement | null, ranges: sel ? Array.from({ length: sel.rangeCount }, (_, i) => sel.getRangeAt(i).cloneRange()) : [] };
  shown = true; tell();
}
export function closeFind(leaving = false): void {
  if (!shown) return;
  shown = false; tell();
  const was = held; held = null;
  if (leaving || !was?.el?.isConnected) return;
  window.setTimeout(() => {
    was.el!.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (sel && was.ranges.length && was.ranges.every((r) => r.startContainer.isConnected)) { sel.removeAllRanges(); was.ranges.forEach((r) => sel.addRange(r)); }
  }, 0);
}
const useShown = (): boolean => useSyncExternalStore((l) => { subs.add(l); return () => { subs.delete(l); }; }, () => shown);

/** The tools offered before she types (the field seat: "suggests some"). */
const FIRST = ['export', 'footnote', 'names', 'themes', 'tags', 'trash', 'shortcuts'];

/** A FIND GOES THERE AND IS LIT (Fable, Dec 25, 5:13 am): on the Page it is on (hers now, or the one just opened), the word is marked as the Search panel marks it (one code: useSearchMarks) and her caret
 *  stands after it; the light goes at her next key or press. */
function FindLight({ entryId, word, pos, done }: { entryId: string; word: string; pos: number; done: () => void }) {
  const line = useMemo(() => scriptPlaceOf(entryId, pos), [entryId, pos]);   // a screenplay's find is a line and a place in it
  useSearchMarks(word, pos, !!line, line);
  useEffect(() => {
    let caret = 0, tries = 0;
    const stand = () => {
      if (line) {
        if (!openScriptPlace(entryId)) { if (tries++ < 60) caret = window.setTimeout(stand, 50); return; }
        restOpenScript(entryId, { line: line.id, offset: line.at + word.length, scroll: document.querySelector('.desk-frame-scroll-cap')?.scrollTop ?? 0 });
        return;
      }
      const page = document.querySelector<HTMLElement>('.forward-only-editor');
      if (!page) { if (tries++ < 60) caret = window.setTimeout(stand, 50); return; }
      page.focus({ preventScroll: true });
      setCaretOffset(page, pos + word.length);
    };
    caret = window.setTimeout(stand, 80);
    const off = (e: Event) => { if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes((e as KeyboardEvent).key)) return; done(); };
    const listen = window.setTimeout(() => { document.addEventListener('keydown', off, true); document.addEventListener('pointerdown', off, true); }, 120);
    return () => { window.clearTimeout(caret); window.clearTimeout(listen); document.removeEventListener('keydown', off, true); document.removeEventListener('pointerdown', off, true); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const PATHS: Record<FindIcon | 'book', ReactNode> = {
  export: <><path d="M12 4v11" /><path d="M7 11l5 4 5-4" /><path d="M5 20h14" /></>,
  lines: <><path d="M4 6h16" /><path d="M4 10h10" /><path d="M4 14h16" /><path d="M4 18h10" /></>,
  note: <path d="M5 5h14v10l-4 4H5z M15 19v-4h4" />,
  replace: <><path d="M5 8h11l-3-3" /><path d="M19 16H8l3 3" /></>,
  look: <><circle cx="12" cy="12" r="8" /><path d="M12 4v16" /></>,
  gear: <><path d="M4 8h16" /><path d="M4 16h16" /><circle cx="9" cy="8" r="2" /><circle cx="15" cy="16" r="2" /></>,
  people: <><circle cx="9" cy="9" r="3" /><path d="M3 19c1-4 11-4 12 0" /><circle cx="17" cy="10" r="2.4" /><path d="M16 15c3 0 4.5 1.5 5 4" /></>,
  stack: <><path d="M5 5h14v4H5z" /><path d="M5 11h14v4H5z" /><path d="M5 17h14v2H5z" /></>,
  pen: <path d="M5 19l4-1 10-10-3-3L6 15z" />,
  check: <><path d="M4 7l2 2 3-3" /><path d="M4 16l2 2 3-3" /><path d="M12 8h8" /><path d="M12 17h8" /></>,
  trash: <><path d="M5 7h14" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></>,
  shelf: <><path d="M4 13h5l1 2h4l1-2h5" /><path d="M4 13l3-8h10l3 8v6H4z" /></>,
  keys: <><path d="M3 7h18v10H3z" /><path d="M7 11h1M11 11h1M15 11h1M8 14h8" /></>,
  find: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  voice: <><path d="M5 10v4h3l4 4V6L8 10z" /><path d="M16 9c1.5 1.5 1.5 4.5 0 6" /></>,
  board: <><path d="M4 5h6v6H4z" /><path d="M14 5h6v6h-6z" /><path d="M9 14h6v5H9z" /></>,
  page: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></>,
  card: <><path d="M4 6h16v12H4z" /><path d="M8 10h8M8 14h5" /></>,   // a Card's own mark (components/board/BoardEdge.tsx); three of them are a Board
  line: <><path d="M6 18L18 6" /><circle cx="5" cy="19" r="1.5" /><circle cx="19" cy="5" r="1.5" /></>,
  graph: <><path d="M4 20h16" /><path d="M7 17v-5" /><path d="M12 17V7" /><path d="M17 17v-8" /></>,
  picture: <><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 3-3 4 4" /></>,
  book: <><path d="M12 6c-2-1.5-5-1.5-8 0v13c3-1.500 6-1.500 8 0" /><path d="M12 6c2-1.500 5-1.500 8 0v13c-3-1.500-6-1.500-8 0z" /></>,
};
const Icon = ({ of }: { of: FindIcon | 'book' }) => (
  <svg className="wz-find-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[of]}</svg>
);

const NAMED: Record<NamedKind, string> = { project: ICON.projects, page: ICON.pages, section: ICON.section, board: ICON.board, person: ICON.person };
/** The mark her one list gives a thing of its kind. */
const Kind = ({ of }: { of: NamedKind }) => (
  <svg className="wz-find-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={NAMED[of]} /></svg>
);

/** A word with what she typed set strong in it. */
const Marked = ({ text, at, len }: { text: string; at: number; len: number }) => (at < 0 ? <>{text}</> : <>{text.slice(0, at)}<b>{text.slice(at, at + len)}</b>{text.slice(at + len)}</>);

/** Press the way to a tool's home, then light it once. */
const TAKES_KEYS = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea, [tabindex]';
function openHome(tool: FindTool): void {
  const way = tool.elsewhere && tool.press && !document.querySelector(tool.press[0]) ? tool.elsewhere : tool;
  const steps = [...(way.press ?? [])];
  const light = way.light ?? steps[steps.length - 1];
  let tries = 0;
  const next = (): void => {
    const sel = steps[0];
    if (sel) {
      // a tab of a shut menu: its handle opens it first
      const side = sel.startsWith('#wz-sliver-tab-') ? '.wz-sliver-grip' : sel.startsWith('#wz-tutor-tab-') ? '.wz-tutor-grip' : null;
      const handle = side ? document.querySelector<HTMLElement>(`${side}[aria-expanded="false"]`) : null;
      if (handle) { handle.click(); window.setTimeout(next, 220); return; }
      const el = document.querySelector<HTMLElement>(sel);
      if (el) { if (!(el.hasAttribute('aria-haspopup') ? ['aria-expanded'] : ['aria-pressed', 'aria-selected', 'aria-expanded']).some((a) => el.getAttribute(a) === 'true')) el.click(); steps.shift(); }
      else if ((tries += 1) > 20) return;
      window.setTimeout(next, 120);
      return;
    }
    // not on this Page's menu as it stands (a story keeps five of its tools behind the eye at the foot): the eye is lit, and she opens it herself
    // (nor there at all, on this Page: its home is lit, never nothing)
    const lit = light ? document.querySelector<HTMLElement>(light) ?? (tries > 8 ? document.querySelector<HTMLElement>('.wz-sliver-panel [data-eye][aria-pressed="false"]') : null) ?? (tries > 12 ? [...(way.press ?? [])].reverse().map((s) => document.querySelector<HTMLElement>(s)).find(Boolean) ?? null : null) : null;
    if (!lit) { if ((tries += 1) <= 30) window.setTimeout(next, 120); return; }
    const shut = lit.closest<HTMLElement>('[data-text-fold-body][hidden]');   // inside a shut fold: the fold opens first
    if (shut) { steps.push(`[data-text-fold="${shut.dataset.textFoldBody}"]`); next(); return; }
    lit.classList.add('wz-lit-once');
    // THE KEYBOARD GOES WHERE THE LIGHT GOES (NOMAD's forty pages, Dec 26): it was nowhere, so what the box had opened could be used by the mouse alone, and Esc did not bring her back. Her caret was put back in her words first (goTool), so Esc finds it there
    window.setTimeout(() => { if (lit.isConnected) lit.scrollIntoView({ block: 'nearest' }); }, 320);   // (once the menu has come in: a row at its foot was lit where she could not see it)
    (lit.matches(TAKES_KEYS) ? lit : lit.querySelector<HTMLElement>(TAKES_KEYS))?.focus({ preventScroll: true });
    // (a long script's scenes are drawn a moment after the menu: her own is waited for, unless she has gone on)
    const stood = document.activeElement, hers = (left: number): void => { const own = document.querySelector<HTMLElement>(tool.keys!); if (document.activeElement !== stood) return; if (own) own.focus(); else if (left > 0) window.setTimeout(() => hers(left - 1), 120); };
    if (tool.keys) hers(20);
    window.setTimeout(() => lit.classList.remove('wz-lit-once'), 1800);
  };
  window.setTimeout(next, 60);
}

/** "Chart", one press (Fable, Dec 26): Figures takes the middle of her menu (her pick, as Page Settings makes it), Draft where she was in Free Write, and an empty chart opens where her caret was with the keyboard in its first box. */
function newChart(page: string): void {
  flushAll();   // her words are written before her setting is
  if (middleOf(page) !== 'figures') setDocSetting(page, { middleTab: middleTabToKeep(menuTypeOf(page) as PageType | null, 'figures', pageHasInk(page)) });
  let tries = 0;
  const next = (): void => {
    const make = document.querySelector<HTMLElement>('[data-figure-make="chart"]');
    if (make) { make.click(); return; }
    const shut = document.querySelector<HTMLElement>('.wz-sliver-grip[aria-expanded="false"]'), tab = document.querySelector<HTMLElement>('#wz-sliver-tab-figures');
    if (shut) shut.click();
    else if (tab) { if (!['aria-pressed', 'aria-selected', 'aria-expanded'].some((a) => tab.getAttribute(a) === 'true')) tab.click(); }
    else if (tries === 3) document.querySelector<HTMLElement>('[data-mode-key="draft"]')?.click();   // Free Write has no Figures
    if ((tries += 1) < 30) window.setTimeout(next, shut ? 220 : 120);
  };
  window.setTimeout(next, 60);
}

/** Search, on this Page (also where the panel stood open on All), with Replace open or as it was. */
const searchHere = (page: string, replace: boolean): void => { askBeside(page); openSearch('bar'); setSearchReach('doc'); if (replace && !getSearch().replaceOpen) toggleReplace(); };
/** Every place that holds it, in Search: what this box shows is the first few. */
const seeAll = (word: string): void => { closeFind(); window.setTimeout(() => { openSearch('bar'); setSearchReach('all'); setSearchQ(word); }, 0); };
/** From this box: her caret is put back in her words first, so Search knows where she was when it shuts (reorg/search/searchBack.ts). */
const thenSearch = (page: string, replace: boolean): void => { closeFind(); window.setTimeout(() => searchHere(page, replace), 0); };
/** Workshop's own side stands where her menus would (reorg/split/WorkshopSide.tsx). */
const workshopStands = (page: string): boolean => !getSplit(page) && document.querySelector<HTMLElement>('.desk-frame-stage')?.dataset.split === 'true';
/** Her two menus are hidden while something stands beside her Page: a tool that lives in one of them was pressed, and nothing showed. What stands beside goes (from Workshop she goes to Draft), and the tool is there. */
const makeRoom = (page: string): void => { if (getSplit(page)) closeSplit(); else if (workshopStands(page)) document.querySelector<HTMLElement>('[data-mode-key="draft"]')?.click(); };
const inMenus = (x: FindTool): boolean => x.go === 'tags' || x.go === 'comment' || x.go === 'chart' || (x.press ?? []).some((s) => /wz-(sliver|tutor)/.test(s));
const FIND = FIND_TOOLS.find((x) => x.id === 'find')!;

export function FindOrDo() {
  const open = useShown();
  const quiet = useWriteQuiet();
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const here = pageHere(pathname);   // a Page made in this visit too (store/pageHere.ts)
  const oneWords = useOneWords(), roomOn = useRoomOn();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const theme = useTheme();
  const [found, setFound] = useState<{ entryId: string; word: string; pos: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      // CTRL + F AND CTRL + H (Fable, Dec 25): Search was said to be on Ctrl + F and no key was there, so the browser's own bar came, which reads one Section and replaces nothing. A Mac keeps Command + H for itself: there it is with Shift
      const ask = key === 'k' && !e.shiftKey ? 'box' : key === 'f' && !e.shiftKey ? 'find' : key === 'h' && e.shiftKey === (e.metaKey && !e.ctrlKey) ? 'replace' : null;
      if (!ask) return;
      if (quiet) return;   // never in Free Write, Wire In or Sprint
      if (document.querySelector('.wz-splash')) return;   // the first run's drawing: a chord reaches the page untouched (Fable, Dec 7)
      if (ask === 'box') { e.preventDefault(); openFind(); return; }
      const here = pageHere(pathname);   // asked at the key: the Page may have been born since this was drawn
      if (e.defaultPrevented || !here || !opensHere(FIND, getJournalEntry(here) ?? null) || workshopStands(here) || document.querySelector('.wz-delete-dialog, [aria-modal="true"]')) return;   // no Page here, Workshop's side in its place, or a window over it: the browser's own
      e.preventDefault();
      holdForField();
      if (shown) thenSearch(here, ask === 'replace'); else searchHere(here, ask === 'replace');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quiet, pathname]);
  useEffect(() => { if (open) { setQ(asked); setAt(0); asked = ''; } }, [open]);

  const word = q.trim().toLowerCase();
  const at_ = here ? getJournalEntry(here) ?? null : null;
  // what has a name is read once, as the box opens; the words are read as she types
  const names_ = useMemo(() => (open ? namesOf(oneWords, here) : []), [open]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [named, work] = useMemo((): [(Named & { at?: number; near?: number })[], Found[]] => {
    if (!open) return [[], []];
    if (q.trim().length < 2) return [lately(names_, here), []];
    const byName = findNamed(roomOn ? names_ : names_.filter((n) => n.kind !== 'project'), findInWork(q), q, at_ ? projectOfEntry(at_) : null);
    return [byName, findInWork(q, new Set(byName.flatMap((n) => (n.headed && n.entryId ? [n.entryId] : [])))).filter((f) => f.kind !== 'person')];
  }, [open, q, names_, here, roomOn]);   // eslint-disable-line react-hooks/exhaustive-deps
  const world = open ? drawerOfEntry(at_) : null;
  const hasWorld = !!world && worldOn(theme) && worldHas(world, t);
  // every preset by its name or her everyday word for it, from New's own list (findPresets.ts)
  const library = useMemo(() => newList(t), [t]);
  const presets = open ? presetFinds(library, word) : [];
  const names = presets.length ? newNames(library) : {};
  const paper = open ? paperAsked(word) : null;   // "mla": a paper already in that style (findPapers.ts)
  const pageType = at_ ? typeOfPage(at_.id) : null;
  // a tool whose own name begins with what she typed stands before one that only knows the word ("rename": Rename Everywhere, then Tags)
  const near = (x: FindTool): number | null => nearTool(t(x.word), x.everyday, word);
  // no press that does nothing: a row of another look, or a switch she is not shown, is not offered
  const stands = (x: FindTool): boolean => (!x.looks || x.looks.includes(theme)) && !(x.land === 'old' && NEW_LAND) && (x.when !== 'alpha' || alphaStore.get().invited) && (x.when !== 'totals' || totalsOutStore.get().available)
    && (!x.says || document.querySelector(x.says)?.textContent?.trim() === t(x.word)) && (x.needs !== 'board' || !!x.press || !x.light || !!document.querySelector(x.light));   // (a Map's edge and a Storyboard's hold fewer squares than a Board of Cards)
  const tools = !open ? [] : (word.length < 2 ? FIRST.map((id) => FIND_TOOLS.find((x) => x.id === id)!)
    : FIND_TOOLS.flatMap((x) => { const n = near(x); return n === null ? [] : [{ x, n }]; }).sort((a, b) => a.n - b.n).filter(({ n }, _i, all) => n < 4 || all[0].n >= 4).map(({ x }) => x)).filter((x) => opensHere(x, at_, hasWorld, pageType) && !(x.ai && noAiOn()) && stands(x)).slice(0, 6);
  // a tag's own name finds the tag (the panel's Tags holds Rename and merge)
  const tagWord = word.replace(/^#/, '');
  const tags = open && tagWord.length >= 2 && notesIn(theme) && opensHere(FIND_TOOLS.find((x) => x.id === 'tags')!, at_) ? tagList().filter((x) => x.key.includes(tagWord)).slice(0, 3) : [];
  const light = found && here === found.entryId ? <FindLight key={`${found.entryId}-${found.pos}`} entryId={found.entryId} word={found.word} pos={found.pos} done={() => setFound(null)} /> : null;
  if (!open || quiet) return light;

  const goWork = (f: Found): void => {
    closeFind(true);
    const e = getJournalEntry(f.entryId);
    if (!e) return;
    if (f.boxId) wantCard(f.entryId, f.boxId);
    else if (f.pos != null) setFound({ entryId: f.entryId, word: q.trim(), pos: f.pos });
    if (f.entryId !== here) navigate(routeForEntry(e));
  };
  const goNamed = (n: Named): void => {
    closeFind(true);
    if (n.kind === 'project') { if (n.project) openRoom(n.project, pathname); return; }
    const e = n.entryId ? getJournalEntry(n.entryId) : null;
    if (!e) return;
    if (n.boxId) wantCard(e.id, n.boxId);
    if (e.id !== here) navigate(routeForEntry(e));
  };
  const goTool = (x: FindTool): void => {
    if (x.go === 'replace' || x.go === 'find') { if (!here) return; if (workshopStands(here)) makeRoom(here); thenSearch(here, x.go === 'replace'); return; }
    if (here && inMenus(x)) makeRoom(here);
    closeFind(x.go && x.go !== 'chart' ? x.go !== 'export' && x.go !== 'shortcuts' : !here);   // (a tool of a menu: her caret is back in her words before the menu has the keyboard)
    if (x.go === 'export') { if (here) openExportWindow(here); return; }
    if (x.go === 'chart') { if (here) newChart(here); return; }
    if (x.go === 'tags') { openSearch('bar'); showTags(); return; }
    if (x.go === 'copies') { if (here) askCopies(); return; }
    if (x.go === 'notes') { navigate('/journal'); return; }
    if (x.go === 'trash') { navigate('/trash'); return; }
    if (x.go === 'shelf') { navigate('/shelf-board'); return; }
    if (x.go === 'shortcuts') { openShortcuts(); return; }
    // CURL THIS PAGE'S QUOTES (Fable, Dec 26): every Section of the Page, one Ctrl + Z, and it says how many
    if (x.go === 'curl') { if (here) { const n = curlQuotes(docOfPage(here)?.parts.map((p) => p.id) ?? [here]); whisperLine(n === 0 ? t('curledNone') : n === 1 ? t('curledOne') : t('curledMany').replace('{n}', String(n))); } return; }
    if (x.go === 'new') { askNew(); return; }
    if (x.go === 'script') { makeScript({ place: placeNow(), navigate, t }); return; }
    if (x.go === 'family' || x.go === 'timeline' || x.go === 'map') { makeBoard({ place: placeNow(), navigate, t }, x.go, x.go === 'timeline' ? encodeDeckAnswers({ count: 'five' }) ?? undefined : undefined); return; }
    if (x.go === 'import') { navigate('/import'); return; }
    if (x.go === 'privacy') { navigate('/privacy'); return; }
    if (x.go === 'full') { void document.documentElement.requestFullscreen?.(); return; }
    if (x.go === 'comment') {
      const sel = window.getSelection();
      if (here && sel && !sel.isCollapsed) window.setTimeout(() => askMarks(here, { op: 'comment' }), 30);
      else openHome({ ...x, press: ['#wz-tutor-tab-tutor'] });
      return;
    }
    if (x.go === 'say') return;   // where it is, said on its own line
    openHome(aimed(x));
  };
  // the Style Guide lights the style she named, else the Page's own; Align lights the side she named
  const aimed = (x: FindTool): FindTool => {
    if (x.id === 'styleguide') return { ...x, light: `[data-style-guide="${guideAsked(word) ?? (here ? styleGuideOf(here) : null) ?? 'none'}"]` };
    const side = x.id === 'center' ? /\b(left|right)\b/.exec(word)?.[1] : undefined;
    return side ? { ...x, light: `[data-format-glyph="align-${side}"]` } : x;
  };
  // New's own road makes the preset, then the Style Guide's own road sets the style (reorg/presetGuideActs.ts startGuide)
  const goPaper = (style: PaperStyle): void => { closeFind(true); rememberUsed({ kind: 'preset', id: PAPER_IN[style] }); startPick({ place: placeNow(), navigate, t }, { preset: PAPER_IN[style], structure: null, style }, false); };
  const goTag = (tag: string): void => { closeFind(true); openSearch('bar'); showTags(); setTagQ(tag); };
  // as New's own press: it stands first under Recent next time
  const goPreset = (x: LibraryItem): void => { closeFind(true); rememberUsed({ kind: x.kind, id: x.id }); makePreset({ place: placeNow(), navigate, t }, x.kind, x.id); };
  const toolAt = (x: FindTool): number => (word.length < 2 ? -1 : t(x.word).toLowerCase().indexOf(word));
  interface Line { key: string; icon: ReactNode; label: ReactNode; where: string; go: () => void }
  const kindOfPreset = (x: LibraryItem): FindIcon => (x.kind === 'deck' ? 'board' : x.kind === 'structure' ? 'check' : 'page');
  const hers = { head: t(word.length < 2 ? 'reorgRecent' : 'findInWork'), lists: [[
    ...named.map((n): Line => ({ key: n.key, icon: <Kind of={n.kind} />, label: <Marked text={n.name} at={n.at ?? -1} len={word.length} />, where: word.length < 2 ? `${n.where}, ${oneWords.when(n.changed)}` : n.where, go: () => goNamed(n) })),
    ...work.map((f): Line => ({ key: f.key, icon: <Icon of={f.kind === 'page' ? 'book' : 'card'} />, label: <Marked text={f.text} at={f.at} len={f.len} />, where: f.begun ? `${t('olShelf')}, ${dayWord(f.begun, t)}` : f.where, go: () => goWork(f) })),
    // more than these hold it: Search has them all, in every Project and on the Shelf (Fable, Dec 26)
    ...(work.some((f) => f.more) ? [{ key: 'see-all', icon: <Icon of="find" />, label: t('findSeeAll').replace('{word}', () => q.trim()), where: '', go: () => seeAll(q.trim()) } as Line] : []),
  ]] };
  const paperName = paper ? t('findPaperIn').replace('{preset}', library.find((x) => x.kind === 'preset' && x.id === PAPER_IN[paper])?.name ?? '').replace('{guide}', t(GUIDE_WORD[paper])) : '';
  const todo = { head: t('findToDo'), lists: [
    tools.map((x): Line => ({ key: x.id, icon: <Icon of={x.icon} />, label: <Marked text={t(x.word)} at={toolAt(x)} len={word.length} />, where: x.home.map((h) => t(h)).join(', '), go: () => goTool(x) })),
    (paper ? [paper] : []).map((g): Line => ({ key: `paper-${g}`, icon: <Icon of="page" />, label: <Marked text={paperName} at={paperName.toLowerCase().indexOf(g)} len={g.length} />, where: t('nwNew'), go: () => goPaper(g) })),
    presets.map((x): Line => { const tag = newTag(t, names, x); return { key: `preset-${x.kind}-${x.id}`, icon: <Icon of={kindOfPreset(x)} />, label: <Marked text={x.name} at={x.name.toLowerCase().indexOf(word)} len={word.length} />, where: tag ? `${t('nwNew')}, ${tag}` : t('nwNew'), go: () => goPreset(x) }; }),
    tags.map((x): Line => ({ key: `tag-${x.key}`, icon: <Icon of="check" />, label: `#${x.tag.replace(/^#/, '')}`, where: t('reorgSearchTags'), go: () => goTag(x.tag) })),
  ] };
  // the first row is what Enter opens. Hers stand first, but where a tool goes by what she typed and nothing of hers has a word that begins so ("ink", in "think"), the tool does (Fable, Dec 26)
  const begins = named.some((n) => (n.near ?? 0) < 3) || work.some((f) => f.at === 0 || !/[\p{L}\p{N}]/u.test(f.text[f.at - 1]!));
  const groups = (!begins && word.length >= 2 && tools[0] && near(tools[0]) === 0 ? [todo, hers] : [hers, todo]).map((g) => ({ ...g, lists: g.lists.filter((l) => l.length) })).filter((g) => g.lists.length);
  const lines = groups.flatMap((g) => g.lists.flat()), rows = lines.length;
  const row = (l: Line): ReactNode => { const i = lines.indexOf(l); return (
    <li key={l.key} role="option" aria-selected={i === at} id={`wz-find-${i}`} className="wz-find-row" data-find-row={l.key} onMouseMove={() => setAt(i)} onClick={() => l.go()}>
      {l.icon}<span className="wz-find-label">{l.label}</span><span className="wz-find-where">{l.where}</span>{i === at && <span className="wz-find-enter">{t('findEnter')}</span>}
    </li>
  ); };
  /** The arrows walk every row, and the one she is on stays in sight (the first with its heading). */
  const step = (by: 1 | -1): void => {
    if (!rows) return;
    const to = (at + by + rows) % rows;
    setAt(to);
    const el = document.getElementById(`wz-find-${to}`);
    if (to === 0) el?.closest('.wz-find-body')?.scrollTo(0, 0); else el?.scrollIntoView({ block: 'nearest' });
  };

  return createPortal(
    <div className="wz-find-scrim" data-find-scrim="" onMouseDown={(e) => { if (e.target === e.currentTarget) closeFind(); }}>
      <div className="wz-find" role="dialog" aria-modal="true" aria-label={t('findHint')} data-find-or-do="">
        <label className="wz-find-field">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input autoFocus type="text" data-find-q="" value={q} autoComplete="off" aria-label={t('findHint')} role="combobox" aria-expanded="true" aria-controls="wz-find-list" aria-activedescendant={rows ? `wz-find-${at}` : undefined}
            onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFind(); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
              else if (e.key === 'Enter') { e.preventDefault(); lines[at]?.go(); }
              else if (e.key === 'Tab') e.preventDefault();
            }} />
          <span className="wz-find-hint">{t('findHint')}</span>
        </label>
        <div className="wz-find-body">
          {groups.map((g, n) => (
            <Fragment key={g.head}>
              <h3 className="wz-find-head">{g.head}</h3>
              {g.lists.map((l, k) => <ul key={k} role="listbox" id={n + k ? undefined : 'wz-find-list'}>{l.map(row)}</ul>)}
            </Fragment>
          ))}
          {!rows && word.length >= 2 && <p className="wz-find-none">{t('findNone').replace('{q}', () => q.trim())}</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
