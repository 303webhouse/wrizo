import { memo, useEffect, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { openFind } from './find/findDoor';
import type { JournalEntry } from '../types';
import type { CategoryId } from '../components/cascade/shared';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useLexicon } from '../store/themeLexicon';
import { getDrawer, getDrawers, getJournalEntry, getSystemKind } from '../store/persistence';
import { planName } from '../components/PlanFlag';
import { entryName, pinFirstPageOnce, pinStands, usePins, type Pin } from './pins';
import { PinMenu } from './PinMenu';
import { allPinsOf, getSavedRail, movePinSaved } from './railSaved';
import { railHint, railReadout } from '../store/fluxReadouts';
import { isDefaultRoot, UNSORTED } from '../store/place';
import { usePlace } from '../store/usePlace';
import { NOTEBOOK, projectOfEntry, railCounts } from './railData';
import { NoteGlyph } from '../components/notes/NoteGlyph';
import { setOpenList, setPinView, useOpenList, useRailMemory } from './railMemory';
import { RailBox } from './RailBox';
import { useRailNames } from './railNames';
import { useStandingHands } from '../store/menusDrawers';
import { RailTip } from './RailTip';
import { railAsBefore, showEveryPlace, useRailHas } from './railGrows';
import { setRailMoreSlot, setRailMoreZig } from '../store/deskFrameActive';
import { REORG } from './flag';
import { noteDoor } from '../store/alphaRecord';   // TRUST Q5: counts a place she opens, only for a writer who said yes
import { useChromeScale } from './chromeScale';
import { useTheme } from '../store/theme';
import { useCustomOn } from '../store/themeCustom';
import { useLocation, useNavigate } from 'react-router-dom';
import { worldHas, worldOn } from './world/worldData';
import { leaveForWorld } from './world/worldTrip';
import { ThemeIcon as SetIcon } from '../components/ThemeIcon';
import { PageIcon as ArborPageIcon, PlanIcon as ArborPlanIcon, SettingsIcon as ArborSettingsIcon, SkinIcon as ArborSkinIcon, TrashIcon as ArborTrashIcon } from '../components/Cascade';
import './parts';   // a side-effect import on purpose: the Parts layer installs its harness door (window.wrizoParts) when the bundle loads; nothing here draws it yet (the Parts list is POLISH's)

// THE REORG'S RAIL (phase 2, behind ?reorg=1 in Machina; frames rail-1d R1 to R3). It replaces the strip's CONTENT only: it renders in the same
// DeskFrame track (84 px), under the same `.wz-strip` root (so the Cascade's keystroke dissolve still knows its own DOM), and every door opens a
// pop-out through the Cascade's own state machine (Cascade.tsx: one pop-out at a time, Escape, the two-drawer law, the exit slide). Four groups,
// clearly set apart (Nick, Nov 11): where she is · her pins · the places · THEME, SETTINGS. Nothing here writes.
// THE ORDER (Nick, Dec 4, and his foot of Dec 15), the same in every theme: Projects, Pages, Boards, a break, Journal, Shelf; at the foot the Trash alone, a space, then Themes, Settings and the three dots.
// The break is its own element, .wz-rail-break, so each theme draws it its own way (30-rail-pins.css has the plain line).

// ARBOR (spec §2, the rail-tab rule, Nick Nov 8): each door stands in its own CLOTH - olive, cold blue or madder - drawn by 25-reorg-arbor-rail.css; Machina
// draws no cloth (data-cloth is only set in Arbor).
type Cloth = 'olive' | 'blue' | 'madder';
interface Door { id: CategoryId; label: string; icon: ReactNode; lit: boolean; cloth?: Cloth; read?: RailRead }
/** FLUX's command-box readings (the redesign's L2): a true count and the hover hint that says what it counts. Absent in every other theme. */
export interface RailRead { count: string; hint: string }
/** The foot's two readings (the settings they open, from Cascade.tsx). Their presence is also what says the command boxes are drawn. */
export type RailReads = Record<'settings' | 'theme', RailRead>;

/** A Project's name as the rail shows it: the Drawer's own name (Top Drawer, while it keeps its born-with name, by the theme's word), the Notebook, or Unfiled. */
export function useProjectName(): (id: string | null) => string {
  const { t } = useDeskLexicon();
  const lex = useLexicon();
  return (id) => {
    if (id === NOTEBOOK) return lex.t('journal');
    if (id == null) return t('reorgUnfiled');
    const d = getDrawer(id);
    if (!d) return t('reorgUnfiled');
    return (isDefaultRoot(d) ? t('placeRootName') : d.name) || lex.t('drawer');
  };
}

/** Where she is: the Project of the open entry. A system board (the Journal's or the Trash's) has no Project of its own, so the place stands in. */
export function useWhereSheIs(entry: JournalEntry): string | null {
  const place = usePlace();
  if (!getSystemKind(entry)) return projectOfEntry(entry);
  // a loose place was called the Journal; since Notes replaced it, that is the Shelf
  return place.kind === 'journal' || place.id === UNSORTED ? null : place.id;
}

const fill = (s: string, name: string): string => s.replace('{name}', name);

// THE SPEED CHECK'S COUNTER (reorg-rails-speed.mjs): how many times the rail has rendered, read through a window seam that exists only under the
// switch (the wrizoRailMemory pattern). The check holds it still while she types: the rail must not re-render on a keystroke.
let railRenders = 0;
if (REORG && typeof window !== 'undefined') {
  (window as unknown as { wrizoRailRenders?: () => number }).wrizoRailRenders = () => railRenders;
}

// THE RAIL DOES NOT RE-RENDER ON A KEYSTROKE (the speed check, R1: before this it rendered ~2 times per key, 89 over 44 keys on Actions run
// 43649080320, because the editor's own re-render built a new rail element each time). The wrapper below runs with its parent, cheaply: it
// keeps the latest `toggle` for the body and reads a SIGNATURE of what the rail draws from the stored data (the open entry's Project, and
// every Project's id and name). The body is memoized on the open pop-out and that signature, so typing (which changes neither) never renders
// it; its own subscriptions (the place, the rail's memory, the lexicon's theme) still render it when they change.
let latestToggle: (id: CategoryId) => void = () => {};
const stableToggle = (id: CategoryId): void => latestToggle(id);
// a Page or a Board pin travels there, with the return chip (Cascade's travelFromCascade)
let latestTravel: (entry: JournalEntry) => void = () => {};
const stableTravel = (entry: JournalEntry): void => latestTravel(entry);
function railSignature(entry: JournalEntry): string {
  // a pinned Page's or Board's name and whether it stands; never the OPEN entry's, whose first line is what she is typing
  const pinnedSig = allPinsOf(getSavedRail()).filter((p) => p.kind !== 'project' && p.id !== entry.id).map((p) => { const e = getJournalEntry(p.id); return !e || e.deletedAt ? '' : `${p.id}\u0001${entryName(e, '')}`; });
  return [entry.id, getSystemKind(entry) ?? '', projectOfEntry(entry) ?? '', ...getDrawers().map((d) => `${d.id}\u0001${d.name}`), ...pinnedSig].join('\u0002');
}

export function ReorgRail({ entry, open, toggle, travel, reads = null }: { entry: JournalEntry; open: CategoryId | null; toggle: (id: CategoryId) => void; travel: (entry: JournalEntry) => void; reads?: RailReads | null }) {
  // §3b item 4: while the reorg's rail stands in Machina, the chrome grows with the window (./chromeScale.ts)
  useChromeScale();
  latestToggle = toggle;
  latestTravel = travel;
  // Flux's readings join the memo by VALUE (the foot's object is new each render; its words are not)
  const readSig = reads ? Object.values(reads).map((r) => `${r.count}\u0001${r.hint}`).join('\u0002') : '';
  return <RailBody entry={entry} open={open} toggle={stableToggle} sig={railSignature(entry)} reads={reads} readSig={readSig} />;
}

const RailBody = memo(RailBodyImpl, (a, b) => a.open === b.open && a.sig === b.sig && a.readSig === b.readSig);

function RailBodyImpl({ entry, open, toggle, reads }: { entry: JournalEntry; open: CategoryId | null; toggle: (id: CategoryId) => void; sig: string; reads: RailReads | null; readSig: string }) {
  const theme = useTheme();
  railRenders += 1;
  const { t } = useDeskLexicon();
  const lex = useLexicon();
  const nameOf = useProjectName();
  const here = useWhereSheIs(entry);
  const memory = useRailMemory();
  const has = useRailHas();   // THE RAIL THAT GROWS (./railGrows.ts): a place with nothing in it waits
  // D8: Rail names off leaves icons only; a name comes out beside the rail (RailTip.tsx)
  const named = useRailNames();
  // Arbor's diamonds carry their names beside them, over the room: a name steps aside while something she is using stands there (a pop-out, the Front menu),
  // and then comes out under the pointer like any hidden name
  const hands = useStandingHands();
  const railRef = useRef<HTMLDivElement>(null);
  // her pins, as she pinned them (Projects, Pages and Boards); what is gone drops out, and the Project she is in shows once, at the top
  const pins = usePins().filter((p) => pinStands(p.id, p.kind) && !(p.kind === 'project' && p.id === here));
  useEffect(() => { pinFirstPageOnce(); });   // her first Page, once; it asks nothing once that has happened
  // a pin's own menu (PinMenu.tsx): right-click, or its "..." button
  const [menu, setMenu] = useState<{ id: string; left: number; top: number } | null>(null);
  const openMenu = (id: string, from: Element) => {
    const r = from.getBoundingClientRect(), rail = from.closest('.wz-reorg-rail')?.getBoundingClientRect();
    setMenu({ id, left: Math.round((rail?.right ?? r.right) + 8), top: Math.round(r.top) });
  };
  const closeMenu = () => {
    const id = menu?.id;
    setMenu(null);
    if (id) requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) document.querySelector<HTMLElement>(`[data-reorg-pin="${id}"]`)?.focus(); });
  };
  const nameOfPin = (p: Pin): string => {
    if (p.kind === 'project') return nameOf(p.id);
    const e = getJournalEntry(p.id);
    return (e && planName(e, t('cascadePlanOwnSuffix'))) || entryName(e, t(p.kind === 'board' ? 'reorgUntitledBoard' : 'reorgUntitled'));
  };
  // MOVE BY DRAGGING: a pin dropped on another stands before it (its upper half) or after it
  const PIN_DRAG = 'application/x-wz-pin';
  const dragOver = (e: DragEvent) => { if (e.dataTransfer.types.includes(PIN_DRAG)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } };
  const drop = (e: DragEvent<HTMLElement>, onto: string) => {
    const id = e.dataTransfer.getData(PIN_DRAG);
    if (!id) return;
    e.preventDefault();
    e.stopPropagation();
    if (id === onto) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ids = pins.map((p) => p.id).filter((x) => x !== id);
    const at = ids.indexOf(onto) + (e.clientY > r.top + r.height / 2 ? 1 : 0);
    movePinSaved(id, ids[at] ?? null);
  };
  // ALT+UP AND ALT+DOWN move the focused pin one place (Fable, Dec 1: as the Sections list has); it keeps the focus
  const nudge = (e: KeyboardEvent, id: string) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    e.stopPropagation();
    const ids = pins.map((p) => p.id);
    const from = ids.indexOf(id), to = from + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= ids.length) return;
    ids.splice(from, 1);
    movePinSaved(id, ids[to] ?? null);
    const el = e.target as HTMLElement;
    requestAnimationFrame(() => { if (el.isConnected && document.activeElement !== el) el.focus(); });
  };
  const openPin = (p: Pin) => {
    if (p.kind === 'project') { openListOf(p.id); return; }
    const e = getJournalEntry(p.id);
    if (e && e.id !== entry.id) stableTravel(e);
  };
  const menuPin = menu ? pins.find((p) => p.id === menu.id) : undefined;
  // her first Page's own pin waits with Projects: with one Page there is nowhere to travel to
  const pinsShown = pins.length > 0 && (has.projects || pins.some((p) => p.kind !== 'page'));
  const hereName = nameOf(here);
  // step 3: a Project's box opens that Project's own list (the where-she-is box and every pin); pressing the box whose list is open closes it
  const listOpen = useOpenList();
  const listShown = (id: string | null) => open === 'reorg-list' && id != null && listOpen === id;
  const openListOf = (id: string) => {
    if (listShown(id)) { toggle('reorg-list'); return; }
    setOpenList(id);
    if (open !== 'reorg-list') toggle('reorg-list');
  };
  const arbor = theme === 'plateau';
  // THE WORLD (Fable, Dec 23): under Boards while she is in a Project that has one, else the rail is as it was; a press from a Page remembers it, so the room can take her back
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const worldHere = worldOn(theme) && here != null && here !== NOTEBOOK && worldHas(here, t) ? here : null;
  // "Show All" says every place: the World's room can open empty, so its door stands under the eye too, wherever she is in a Project (a world belongs to one)
  const worldDoor = worldHere ?? (has.all && worldOn(theme) && here != null && here !== NOTEBOOK ? here : null);
  // the room's own file is fetched once the door stands, so her press opens it without waiting for it
  useEffect(() => { if (worldDoor) void import('./world/WorldRoom'); }, [worldDoor]);
  const inWorld = pathname.startsWith('/world/');
  // ARBOR'S WOOD (Nick, Nov 30; nov30-frames.md section 2): with "Pergola" on (themeCustom, on by default) the rail is a crosscut of diamonds
  // (styles/36-arbor-diamonds.css): the places before her pins, the Trash at the foot, neighbours standing to either side in turn (data-zig). Off, the plain rail.
  const pergola = useCustomOn('pergola');
  const wood = arbor && pergola;
  const away = wood && (open !== null || hands.tools);
  const zig = (i: number): 'l' | 'r' | undefined => (wood ? (i % 2 ? 'r' : 'l') : undefined);
  // the three dots at the foot are App.tsx's button: it is told its side of the zigzag, and told again when her Pergola switch turns
  const moreSide = zig(3) ?? null;
  useLayoutEffect(() => { setRailMoreZig(moreSide); }, [moreSide]);
  const flux = theme === 'flux';
  // THE LOG ONCE (Fable, Nov 23, 6:14 pm; the L2 plan's "duplicate-Log fix"): in Flux, on a Log page, her place IS the LOG door, so it wears the place mark and the separate place box (which would read LOG again) is not drawn
  const logIsHere = flux && here === NOTEBOOK;
  // FLUX: every door counts what the reorg's OWN lists show (a set of Tracks is one Doc; the Log is the Notebook, its loose pages are Orphans), read when the rail
  // renders (a new place, page or open door), never per key; L2's sentence frames. The live rail's page counts would contradict DRIVES' rows (the frames on 5fa0119c).
  const hintWords = { doc: t('drawerPage'), circuit: t('stripPlan'), rack: t('drawerPlaceDrawers'), log: t('drawerPlaceNotes') };
  const place = usePlace();
  const counts = flux && reads ? railCounts(place, here, memory.pins) : null;
  const placeRead: RailRead | null = counts && counts.held.docs + counts.held.boards ? { count: railReadout(counts.held.docs + counts.held.boards), hint: railHint('place', counts.held.docs + counts.held.boards, here != null && here !== NOTEBOOK ? 'drawer' : 'journal', hintWords) } : null;
  const drivesHint = counts ? `${railHint('drives', counts.drives, 'journal', hintWords)}${counts.logPinned ? ` and the ${hintWords.log}` : ''}` : '';
  const doors: Door[] = flux
    // FLUX'S PLACES (flux-reorg-spec.md section 2): the redesign's command boxes (flux3/flux-v3.css L2), each with its true count and hover hint
    ? [
      { id: 'reorg-projects', label: lex.tMany('drawer'), icon: <ProjectsIcon />, lit: true, read: counts && counts.drives + (counts.logPinned ? 1 : 0) ? { count: railReadout(counts.drives + (counts.logPinned ? 1 : 0)), hint: drivesHint } : undefined },
      { id: 'reorg-docs', label: lex.tMany('page'), icon: <SetIcon id="docs" fallback={<DocsIcon />} />, lit: true, read: counts?.docs ? { count: railReadout(counts.docs), hint: railHint('recent', counts.docs, 'journal', hintWords, counts.docsAll) } : undefined },
      { id: 'plan', label: t('stripPlan'), icon: <SetIcon id="circuits" fallback={<ArborPlanIcon />} />, lit: true, read: counts?.circuits ? { count: railReadout(counts.circuits), hint: railHint('circuits', counts.circuits, place.kind === 'drawer' ? 'drawer' : 'journal', hintWords) } : undefined },
      { id: 'journal', label: t('drawerPlaceNotes'), icon: <NoteGlyph />, lit: true, read: counts?.log ? { count: railReadout(counts.log), hint: railHint('notes', counts.log, 'journal', hintWords) } : undefined },
      { id: 'reorg-unfiled', label: t('reorgUnfiled'), icon: <UnfiledIcon />, lit: true, read: counts?.orphans ? { count: railReadout(counts.orphans), hint: railHint('place', counts.orphans, 'journal', hintWords) } : undefined },
      // the Trash carries no count: a place, not a nag (TrashPanel's own law)
      { id: 'trash', label: t('drawerPlaceTrash'), icon: <SetIcon id="trash" fallback={<ArborTrashIcon />} />, lit: true },
    ]
    : arbor
    // ARBOR'S PLACES (spec §2): PAGES cold blue (the session is its last item, §7), PROJECTS olive, BOARDS madder and JOURNAL olive (both live, where they
    // stand today: their own pop-outs), SHELF cold blue (Nick, Nov 20 4:13 pm), TRASH cold blue, in Arbor's live icons
    ? [
      { id: 'reorg-projects', label: lex.tMany('drawer'), icon: <ProjectsIcon />, lit: true, cloth: 'olive' },
      { id: 'reorg-docs', label: lex.tMany('page'), icon: <ArborPageIcon />, lit: true, cloth: 'blue' },
      { id: 'plan', label: t('stripPlan'), icon: <ArborPlanIcon />, lit: true, cloth: 'madder' },
      { id: 'journal', label: t('drawerPlaceNotes'), icon: <NoteGlyph />, lit: true, cloth: 'olive' },
      { id: 'reorg-unfiled', label: t('reorgUnfiled'), icon: <UnfiledIcon />, lit: true, cloth: 'blue' },
      { id: 'trash', label: t('drawerPlaceTrash'), icon: <ArborTrashIcon />, lit: true, cloth: 'blue' },
    ]
    : [
      { id: 'reorg-projects', label: lex.tMany('drawer'), icon: <ProjectsIcon />, lit: true },
      { id: 'reorg-docs', label: lex.tMany('page'), icon: <DocsIcon />, lit: true },
      { id: 'plan', label: t('stripPlan'), icon: <BoardsIcon />, lit: true },
      { id: 'journal', label: t('drawerPlaceNotes'), icon: <NoteGlyph />, lit: true },
      { id: 'reorg-unfiled', label: t('reorgUnfiled'), icon: <UnfiledIcon />, lit: true },
      { id: 'trash', label: t('drawerPlaceTrash'), icon: <BinIcon />, lit: true },
    ];
  const foot: { id: CategoryId; term: DeskTermId; icon: ReactNode; read?: RailRead }[] = [
    { id: 'theme', term: 'stripChangeTheme', icon: flux ? <SetIcon id="skin" fallback={<ThemeIcon />} /> : arbor ? <ArborSkinIcon /> : <ThemeIcon />, read: reads?.theme },
    { id: 'settings', term: 'stripSettings', icon: flux ? <SetIcon id="config" fallback={<SettingsIcon />} /> : arbor ? <ArborSettingsIcon /> : <SettingsIcon />, read: reads?.settings },
  ];
  const waits: Partial<Record<CategoryId, boolean>> = { 'reorg-projects': !has.projects, plan: !has.boards, journal: !has.notes, 'reorg-unfiled': !has.shelf, trash: !has.trash };
  const shown = doors.filter((d) => !waits[d.id] || open === d.id);
  // A PLACE IS SAID ONCE (Fable, Dec 25, 4:13 pm, the Nov 7 rule of the Journal): where the place she is in is one of the doors below, the door says it and the slot above draws only its icon
  const saidBy = shown.find((d) => d.id === (here == null ? 'reorg-unfiled' : here === NOTEBOOK ? 'journal' : null) && d.label === hereName)?.id;
  // the break stands before Notes and the Shelf, whichever of them comes first
  const afterBreak = shown.find((d) => d.id === 'journal' || d.id === 'reorg-unfiled')?.id;
  return (
    <div className="wz-strip wz-reorg-rail" data-reorg-rail="" data-pergola={wood ? '' : undefined} data-names-away={away ? '' : undefined} data-rail-names={named ? undefined : 'off'} ref={railRef}>
      {/* on the diamonds a pin has no name beside it: it comes out under the pointer whether Rail names is on or off */}
      {(!named || wood) && <RailTip rail={railRef} doors={!named || away} pins={wood} wood={wood} />}
      {/* 1. where she is: her Project's box and name; it opens her Project's own list. Where that is the Shelf it opens the Shelf's (Fable, Dec 26: it stood there like the others and a press did nothing, for every writer whose Page is in no Project yet) */}
      {!logIsHere && has.projects && <div className="wz-strip-section wz-reorg-where">
        <button type="button" className="wz-strip-item wz-reorg-where-item" data-reorg-where={here ?? 'unfiled'} data-rail-word={hereName}
          aria-pressed={here == null ? open === 'reorg-unfiled' : listShown(here)} onClick={here == null ? () => { if (open !== 'reorg-unfiled') noteDoor('rail:reorg-unfiled'); toggle('reorg-unfiled'); } : () => openListOf(here)}
          aria-label={fill(t('reorgWhereLabel'), hereName)} aria-current="location" title={placeRead?.hint}>
          <RailBox id={here} name={hereName} size="rail" />
          <span className="wz-strip-label wz-reorg-where-name" style={saidBy ? { display: 'none' } : undefined}>{hereName}</span>
          {placeRead ? <span className="wz-strip-readout" aria-hidden="true">{placeRead.count}</span> : null}
        </button>
      </div>}
      {/* Search, right under the way home (Nick, Dec 30; it left the top row). On the diamonds it leads the places, to take its turn in their zigzag */}
      {!wood && <div className="wz-strip-section wz-rail-find">{searchButton(undefined)}</div>}
      {/* the plain rail: her pins, then the places. The diamonds: the places first, the pins carrying the same zigzag on */}
      {wood ? <>{placesSection()}{pinsSection()}</> : <>{pinsSection()}{placesSection()}</>}
      {menu && menuPin ? <PinMenu pin={menuPin} name={nameOfPin(menuPin)} at={menu} onClose={closeMenu} /> : null}
      {/* 4. THE FOOT (Nick, Dec 15), every theme: the Trash alone, a space, then Themes, Settings and the three dots. The dots are App.tsx's own corner button, put into this group (store/deskFrameActive.ts). */}
      <div className="wz-strip-foot">
        {/* the eye: every place, for this sitting */}
        {has.some && <div className="wz-strip-section wz-rail-foot-eye">
          <button type="button" className="wz-strip-item" data-rail-eye="" data-rail-word={t('railShowAll')} aria-pressed={has.all} onClick={() => showEveryPlace(!has.all)}>
            <span className="wz-strip-glyph" aria-hidden="true"><EyeIcon /></span>
            <span className="wz-strip-label">{t('railShowAll')}</span>
          </button>
        </div>}
        <div className="wz-strip-sep" role="separator" aria-orientation="horizontal" />
        <div className="wz-strip-section wz-rail-foot-trash">
          {shown.filter((d) => d.id === 'trash').map((d) => placeButton(d, zig(0)))}
          {/* THE EYE STANDS AT ONE PLACE (Fable, Dec 25, 2:41 am: her second press opened the Trash): while the Trash waits, its place is held, unseen */}
          {has.some && !shown.some((d) => d.id === 'trash') && <button type="button" className="wz-strip-item" data-rail-hold="" data-zig={zig(0)} disabled tabIndex={-1} aria-hidden="true" style={{ visibility: 'hidden' }}>
            {doors.filter((d) => d.id === 'trash').map((d) => [<span key="g" className="wz-strip-glyph">{d.icon}</span>, <span key="l" className="wz-strip-label">{d.label}</span>])}
          </button>}
        </div>
        <div className="wz-strip-section wz-rail-foot-group" ref={setRailMoreSlot}>
          {foot.map((f, i) => (
            <button key={f.id} type="button" data-category={f.id} data-rail-word={t(f.term)} data-zig={zig(i + 1)} className={`wz-strip-item${open === f.id ? ' active' : ''}`} aria-pressed={open === f.id} onClick={() => { if (open !== f.id) noteDoor(`rail:${f.id}`); toggle(f.id); }} title={f.read?.hint}>
              <span className="wz-strip-glyph" aria-hidden="true">{f.icon}</span>
              <span className="wz-strip-label">{t(f.term)}</span>
              {f.read ? <span className="wz-strip-readout" aria-hidden="true">{f.read.count}</span> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // the search door (reorg/find): the same door Ctrl + K opens
  function searchButton(side: 'l' | 'r' | undefined) {
    return (
      <button type="button" key="find" data-rail-search="" data-top-search="" data-rail-word={t('reorgTopSearch')} aria-label={t('reorgTopSearch')} data-zig={side} className="wz-strip-item" onClick={() => openFind()}>
        <span className="wz-strip-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></span>
        <span className="wz-strip-label">{t('reorgTopSearch')}</span>
      </button>
    );
  }

  // a place's own button (the Trash is one of them, wherever it stands)
  function placeButton(d: Door, side: 'l' | 'r' | undefined) {
    return (
      <button key={d.id} type="button" data-category={d.id} data-rail-word={d.label} data-cloth={wood ? undefined : d.cloth} data-zig={side} className={`wz-strip-item${open === d.id ? ' active' : ''}`} aria-pressed={open === d.id} aria-current={(logIsHere && d.id === 'journal') || d.id === saidBy ? 'location' : undefined}
        aria-disabled={d.lit ? undefined : 'true'} onClick={d.lit ? () => { if (open !== d.id) noteDoor(`rail:${d.id}`); toggle(d.id); } : undefined} title={d.read?.hint}>
        <span className="wz-strip-glyph" aria-hidden="true">{d.icon}</span>
        <span className="wz-strip-label">{d.label}</span>
        {d.read ? <span className="wz-strip-readout" aria-hidden="true">{d.read.count}</span> : null}
      </button>
    );
  }

  function worldButton(side: 'l' | 'r' | undefined) {
    return (
      <button key="world" type="button" data-world-door="" data-rail-word={t('worldRoom')} aria-label={t('worldRoom')} data-zig={side} className={`wz-strip-item${inWorld ? ' active' : ''}`} aria-current={inWorld ? 'page' : undefined}
        onClick={() => { if (inWorld || !worldDoor) return; noteDoor('rail:world'); if (entry.pageType !== 'board') leaveForWorld(entry.id, worldDoor); navigate(`/world/${worldDoor}`); }}>
        <span className="wz-strip-glyph" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg></span>
        <span className="wz-strip-label">{t('worldRoom')}</span>
      </button>
    );
  }

  /* 3. the places, each a pop-out (the Trash is a place too, and stands alone at the foot; it also keeps its row at the foot of the Shelf's) */
  function placesSection() {
    let n = 0;   // the diamonds stand to either side in turn: the World's door counts like any other
    return (
      <div key="places" className="wz-strip-section wz-reorg-doors">
        {wood && searchButton(zig(n++))}
        {shown.filter((d) => d.id !== 'trash').flatMap((d) => [
          ...(d.id === afterBreak ? [<div key="break" className="wz-rail-break" role="separator" aria-orientation="horizontal" />] : []),
          placeButton(d, zig(n++)),
          ...(d.id === 'plan' && worldDoor ? [worldButton(zig(n++))] : []),
        ])}
      </div>
    );
  }

  /* 2. her pins (none on day one, frame R3), as boxes or as a list, with the small switch under them */
  function pinsSection() {
    const before = shown.filter((d) => d.id !== 'trash').length + (worldDoor ? 1 : 0) + (wood ? 1 : 0);   // the places above the pins on the diamonds: the zigzag carries on from them
    if (!pinsShown) return null;
    // ONE OR TWO PINS STAND CENTERED AS BOXES, with no marks to arrange them: those come with the third (Fable, Dec 25, 4:39 am)
    const few = pins.length < 3 && !wood && !railAsBefore();
    const view = few ? 'boxes' : memory.pinView;
    return (
        <div key="pins" className="wz-strip-section wz-reorg-pins" data-pin-view={view} data-pin-few={few ? '' : undefined} role="group" aria-label={t('reorgPinsLabel')}>
          <div className="wz-reorg-pin-grid">
            {pins.map((p, i) => {
              const name = nameOfPin(p);
              return (
                <div key={p.id} className="wz-reorg-pin-cell" data-pin-kind={p.kind} data-zig={zig(before + i)} draggable
                  onDragStart={(e) => { setMenu(null); e.dataTransfer.setData(PIN_DRAG, p.id); e.dataTransfer.effectAllowed = 'move'; }} onDragOver={dragOver} onDrop={(e) => drop(e, p.id)}
                  onContextMenu={(e) => { e.preventDefault(); openMenu(p.id, e.currentTarget); }} onKeyDown={(e) => nudge(e, p.id)}>
                  <button type="button" className="wz-reorg-pin" data-reorg-pin={p.id} aria-pressed={p.kind === 'project' ? listShown(p.id) : undefined} aria-current={p.kind !== 'project' && p.id === entry.id ? 'page' : undefined}
                    aria-label={fill(t('reorgBoxOpen'), name)} title={wood ? undefined : name} data-rail-word={wood ? name : undefined} onClick={() => openPin(p)}>
                    <RailBox id={p.id} name={name} size="pin" pin={p} />
                    {view === 'list' && !wood ? <span className="wz-strip-label wz-reorg-pin-name">{name}</span> : null}
                  </button>
                  <button type="button" className="wz-reorg-pin-more" data-pin-more={p.id} aria-haspopup="dialog" aria-expanded={menu?.id === p.id} aria-label={fill(t('pinOptions'), name)} title={fill(t('pinOptions'), name)}
                    onClick={(e) => { if (menu?.id === p.id) { setMenu(null); return; } openMenu(p.id, e.currentTarget); }}>&#8943;</button>
                </div>
              );
            })}
          </div>
          {!few && <div className="wz-reorg-pin-view">
            <button type="button" className="wz-reorg-pin-view-btn" data-pin-view-btn="list" aria-pressed={memory.pinView === 'list'} aria-label={t('reorgPinsAsList')} title={t('reorgPinsAsList')} onClick={() => setPinView('list')}><ListIcon /></button>
            <button type="button" className="wz-reorg-pin-view-btn" data-pin-view-btn="boxes" aria-pressed={memory.pinView === 'boxes'} aria-label={t('reorgPinsAsBoxes')} title={t('reorgPinsAsBoxes')} onClick={() => setPinView('boxes')}><BoxesIcon /></button>
          </div>}
        </div>
    );
  }
}

// Machina's stroke (1.25, square caps, mitred), drawn from the frames: a doc, two stacked boxes, a tray, a half-filled circle, two sliders; then three linked
// squares (Boards) and a bin (Trash). Notes' mark is its own file (components/notes/NoteGlyph.tsx).
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{children}</svg>
);
function DocsIcon() { return svg(<><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></>); }
function ProjectsIcon() { return svg(<><path d="M5 5h10v10H5z" /><path d="M9 9h10v10H9z" /></>); }
function UnfiledIcon() { return svg(<><path d="M4 13l2.5-7h11l2.5 7v6H4z" /><path d="M4 13h5l1 2h4l1-2h5" /></>); }
function ThemeIcon() { return svg(<><circle cx="12" cy="12" r="7.5" /><path d="M12 4.5v15" /></>); }
function SettingsIcon() { return svg(<><path d="M4 8h16M4 16h16" /><circle cx="9" cy="8" r="1.8" fill="var(--wz-reorg-rail-bg, transparent)" /><circle cx="15" cy="16" r="1.8" fill="var(--wz-reorg-rail-bg, transparent)" /></>); }
function BoardsIcon() { return svg(<><path d="M4 4h6v6H4zM14 4h6v6h-6zM9 14h6v6H9z" /><path d="M10 7h4M7 10l3 4M17 10l-3 4" /></>); }
function EyeIcon() { return svg(<><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" /><circle cx="12" cy="12" r="2.5" /></>); }
function BinIcon() { return svg(<><path d="M5 7h14M10 7V4h4v3M7 7v13h10V7" /></>); }
function ListIcon() { return svg(<path d="M6 8h12M6 12h12M6 16h12" />); }
function BoxesIcon() { return svg(<><path d="M6 6h5v5H6zM13 6h5v5h-5zM6 13h5v5H6zM13 13h5v5h-5z" /></>); }
