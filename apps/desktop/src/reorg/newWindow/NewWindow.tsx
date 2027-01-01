// THE ONE WINDOW BEHIND EVERY + NEW (PRESETS-B; the menu review, piece F, "3 New"; Nick's yes, Dec 25, 12:41 am). Eight tiles: a press makes the thing at once; its small ▾ opens its presets (a Board's
// its kinds); Every Preset searches them all; My Presets stands once she has one; Not Sure? is the Guide's three questions. Rule 5: New makes a thing. Mounted once, beside the routes (NewWindowHost.tsx).
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { VISUAL_PRESETS } from '../../decks/visual';
import { bornParts, PRESETS } from '../docKinds';
import { DOOR_LISTS, familyOf, type FamilyId } from '../doors/doorData';
import { newSearch, newList, newNames, newTag } from './newList';
import { useMyPresets } from '../backMenu/myPresets';
import { makePageFromPreset } from '../backMenu/myPresetMake';
import { writingPart } from '../presetGuideActs';
import { makeBoardFromPreset, useMyBoardPresets } from '../backMenu/myBoardPresets';
import { PresetPicker } from '../backMenu/PresetPicker';
import { recentUsed, rememberUsed } from '../doors/doorMemory';
import { PresetNoteButton } from '../PresetNote';
import { PRESET_NOTES } from '../presetNotes';
import { GuidePanel } from '../GuidePanel';
import { useProjects } from '../panels/onePages';
import { openInText } from '../pageStage';
import { routeForEntry } from '../../store/routeForEntry';
import { getJournalEntry } from '../../store/persistence';
import { closeNew, type NewAsk } from './newAsk';
import { EveryPreset } from './EveryPreset';
import { askImport } from '../importWindow/importAsk';
import { backTo, makeBlank, makeBoard, makePreset, makeScript, makeTyped, placeNow, startPick, where, type Making } from './make';
import { plansOn } from '../../store/plansGate';
import { useTheme } from '../../store/theme';
import { noteDoor } from '../../store/alphaRecord';

type Tile = 'blank' | 'story' | 'script' | 'poem' | 'paper' | 'work' | 'board' | 'unsure';
const TILES: readonly { id: Tile; word: DeskTermId; line: DeskTermId; art: string; more?: true }[] = [
  { id: 'blank', word: 'doorBlank', line: 'nwBlankLine', art: 'M7 3h10l4 4v18H7zM17 3v4h4', more: true },
  { id: 'story', word: 'doorStory', line: 'nwStoryLine', art: 'M3 6c4-2 8-2 11 0 3-2 7-2 11 0v17c-4-2-8-2-11 0-3-2-7-2-11 0zM14 6v17', more: true },
  { id: 'script', word: 'doorScript', line: 'nwScriptLine', art: 'M4 11h20v13H4zM4 11l19-5 1 3-19 5zM9 8l3 4M15 7l3 4', more: true },
  { id: 'poem', word: 'nwPoem', line: 'nwPoemLine', art: 'M5 6h12M5 11h17M5 16h10M5 21h14', more: true },
  { id: 'paper', word: 'doorPaper', line: 'nwPaperLine', art: 'M2 10l12-6 12 6-12 6zM7 13v6c4 4 10 4 14 0v-6M26 10v7', more: true },
  { id: 'work', word: 'doorWork', line: 'nwWorkLine', art: 'M4 9h20v15H4zM10 9V5h8v4M4 15h20', more: true },
  { id: 'board', word: 'nwBoard', line: 'nwBoardLine', art: 'M3 4h9v8H3zM16 4h9v8h-9zM9.500 17h9v8h-9zM7.500 12v2.500h13V12M14 14.500V17', more: true },
  { id: 'unsure', word: 'nwNotSure', line: 'nwNotSureLine', art: 'M14 3a11 11 0 1 0 .01 0zM18.500 9.500l-3 6-6 3 3-6z' },
];
const BOARD_KINDS: readonly { id: 'cards' | 'map' | 'inside' | 'timeline' | 'family' | 'storyboard' | 'world'; word: DeskTermId }[] = [
  { id: 'cards', word: 'nwCards' }, { id: 'map', word: 'boardKindMap' }, { id: 'inside', word: 'insKind' }, { id: 'timeline', word: 'nwTimeline' }, { id: 'family', word: 'nwFamily' }, { id: 'storyboard', word: 'boardKindStoryboard' }, { id: 'world', word: 'boardKindWorld' },
];
const POEMS: readonly string[] = ['poem', 'poetry-collection', 'song'];
// Blank's ▾ is Everyday: the kinds that have no tile of their own, by name (Fable, Dec 27, 12:00 am). The tile itself makes a blank Page, as before
const everyday = (): readonly string[] => PRESETS.filter((p) => familyOf('preset', p.id) === 'everyday').sort((x, y) => x.label.localeCompare(y.label)).map((p) => p.id);
// Poem has its own door, so it leaves Story's list (Fable, Dec 25, 5:01 am)
const listOf = (tile: Tile): readonly string[] => (tile === 'blank' ? everyday() : tile === 'poem' ? POEMS : tile === 'story' || tile === 'script' || tile === 'paper' || tile === 'work' ? DOOR_LISTS[tile].filter((id) => tile !== 'story' || id !== 'poem') : []);
// EVERY PRESET BY FAMILY, under the doors' own names (Fable, Dec 25, 1:42 am: "Story, Script, Poem, Paper, Work, Board, by name inside each; typing in the box gives one flat list"). Each door takes these of the library's families; every Board stands under Board
type Group = 'story' | 'script' | 'poem' | 'paper' | 'work' | 'everyday' | 'board';
const GROUPS: readonly { id: Group; word: DeskTermId; line: DeskTermId; families: readonly FamilyId[] }[] = [
  { id: 'story', word: 'doorStory', line: 'nwStoryLine', families: ['fiction', 'nonfiction', 'game'] }, { id: 'script', word: 'doorScript', line: 'nwScriptLine', families: ['script'] }, { id: 'poem', word: 'nwPoem', line: 'nwPoemLine', families: ['poetry'] },
  { id: 'paper', word: 'doorPaper', line: 'nwPaperLine', families: ['academic'] }, { id: 'work', word: 'doorWork', line: 'nwWorkLine', families: ['business', 'journalism'] }, { id: 'everyday', word: 'nwEveryday', line: 'nwEverydayLine', families: ['everyday'] },   // (no tile of its own: the eight are as Nick approved them)
  { id: 'board', word: 'nwBoard', line: 'nwBoardLine', families: [] },
];
const groupOf = (x: { kind: string; family: FamilyId | null }): Group => (x.kind === 'deck' ? 'board' : GROUPS.find((g) => x.family !== null && g.families.includes(x.family))?.id ?? 'story');
// what a tile's own short list offers stands first in its family, in that order (a novel before a collage essay); the rest by name
const standsAt = (g: Group, x: { kind: string; id: string }): number => { const at = x.kind === 'preset' && g !== 'board' && g !== 'everyday' ? listOf(g).indexOf(x.id) : -1; return at < 0 ? 99 : at; };
const fill = (s: string, vals: Record<string, string>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => vals[k] ?? m);
const Art = ({ d, size = 30 }: { d: string; size?: number }) => <svg viewBox="0 0 28 28" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>;

// a tile's list opens upward where there is no room under it, and never runs past the window (VISUAL-B's walk, Dec 25: the Board's kinds were cut at the window's foot)
function fitList(el: HTMLUListElement | null): void {
  const win = el?.closest('.wz-new'), cell = el?.parentElement;
  if (!el || !win || !cell) return;
  el.removeAttribute('data-up'); el.style.maxHeight = '';
  const w = win.getBoundingClientRect(), r = el.getBoundingClientRect(), under = w.bottom - r.top - 8, over = cell.getBoundingClientRect().top + 10 - w.top - 8;
  const up = r.bottom > w.bottom - 8 && over > under;
  el.toggleAttribute('data-up', up);
  if (r.height > (up ? over : under)) el.style.maxHeight = `${Math.floor(up ? over : under)}px`;
}

export function NewWindow({ ask }: { ask: NewAsk }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<string | null>(() => (ask.place === undefined ? placeNow() : ask.place));
  const [view, setView] = useState<'tiles' | 'every' | 'guide' | 'mine'>('tiles');
  const [open, setOpen] = useState<Tile | 'place' | null>(null);
  const [query, setQuery] = useState('');
  const [bring, setBring] = useState(false);   // "Bring One In" opens her presets with the file chooser asking
  const [only, setOnly] = useState<Group | null>(null);   // a tile's "More…" opens the gallery at its own family
  const mine = useMyPresets(), myBoards = useMyBoardPresets();
  const mineCount = mine.length + myBoards.length;
  // My Presets goes with the Plans switch (a device that asked for ?plans=0 has neither, as at the old doors)
  const mineOn = plansOn(useTheme());
  const projects = useProjects();   // by the names her lists show: "Goes in" offered "Top Drawer" for what every list calls My Project (the walk, Dec 25)
  const placeName = place === null ? t('nwOnItsOwn') : projects.find((p) => p.id === place)?.name ?? t('reorgUntitled');
  // the Board column holds the Visual presets too, as the old Boards list did (Fable, Dec 25, 5:01 am): a press makes the Board from it; what each makes is searched with its name, so "comic" finds Thumbnail Sheet, Manga Five and Scroll Strip as well
  const items = useMemo(() => newList(t), [t]);   // reorg/newWindow/newList.ts: Find or Do offers these too
  // nothing typed: by family, by name inside each. Typed: one flat list, nearest first
  const found = useMemo(() => (query.trim() ? newSearch(items, query) : []), [items, query]);
  const groups = useMemo(() => (query.trim() ? [] : GROUPS
    .map((g) => ({ g, rows: items.filter((x) => groupOf(x) === g.id).sort((a, b) => standsAt(g.id, a) - standsAt(g.id, b) || a.name.localeCompare(b.name)) })).filter((x) => x.rows.length)), [items, query]);
  // two of a name are not the same thing: the Board one says Board and the Plan one Plan, and then the Page one says Page (Fable, Dec 25, 1:15 am); of two presets for a Page, the screen's says Script
  const names = useMemo(() => newNames(items), [items]);
  const tagOf = (x: (typeof items)[number]): string => newTag(t, names, x);
  const making: Making = { place, navigate, t };
  // a preset, a Plan or a Board from the lists: it stands first under Recent next time (the door list's own memory), and a preset keeps its "?" beside it
  const pick = (kind: (typeof items)[number]['kind'], id: string) => made(() => { rememberUsed({ kind, id }); makePreset(making, kind, id); });
  // the Sections a preset makes, as a tip on the pointer (the old door list showed them on a plate)
  const makesOf = (id: string): string | undefined => { const p = PRESETS.find((x) => x.id === id); return p ? `${t('doorItMakes')}: ${bornParts(p).join(' · ')}` : undefined; };
  const noteOf = (id: string, name: string) => { const note = PRESET_NOTES[id]; return note ? <PresetNoteButton id={id} name={name} note={note} /> : null; };
  // a press makes and shuts: the window never stands over what it has made
  const made = (act: () => void) => { closeNew(); act(); };

  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    root.current?.querySelector<HTMLElement>('[data-new-tile="blank"]')?.focus();
    return () => { if (was?.isConnected) was.focus?.(); };
  }, []);
  // the button she pressed goes with its view, and the focus fell to the page behind: Esc then shut what lay under this window, and never the window (Fable, Dec 25). Each view takes it: the search in Every Preset, the first tile on the way back
  useEffect(() => { const el = root.current; if (el && !el.contains(document.activeElement)) el.querySelector<HTMLElement>(view === 'every' ? '[data-new-search]' : '[data-new-tile="blank"]')?.focus(); }, [view]);
  const onKey = (e: ReactKeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (open) setOpen(null); else if (view !== 'tiles') setView('tiles'); else closeNew();
      return;
    }
    if (e.key !== 'Tab' || !root.current) return;
    const all = [...root.current.querySelectorAll<HTMLElement>('button, input, [tabindex="0"]')].filter((x) => !(x as HTMLButtonElement).disabled);
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0]?.focus(); }
  };
  // THE TOTALS (TRUST Q5; alpha-card-live A8): the window counts what the old New doors counted, under the same names, for a writer who said yes, and nothing new. Poem and Board were never doors
  const count = (id: Tile) => { if (id === 'unsure') noteDoor('new:guide'); else if (id === 'blank' || id === 'story' || id === 'script' || id === 'paper' || id === 'work') noteDoor(`new:${id}`); };
  const pressTile = (id: Tile) => {
    count(id);
    if (id === 'unsure') { setView('guide'); return; }
    made(() => (id === 'blank' ? makeBlank(making) : id === 'script' ? makeScript(making) : id === 'board' ? makeBoard(making, 'cards') : makeTyped(making, id)));
  };
  const toEvery = (g: Group | null) => { setOpen(null); setOnly(g); setQuery(''); setView('every'); window.setTimeout(() => root.current?.querySelector<HTMLElement>('[data-new-search]')?.focus(), 0); };
  const nameOf = (id: string) => PRESETS.find((p) => p.id === id)?.label ?? id;

  let body: ReactNode;
  if (view === 'every') {
    // what she used lately stands first (rule 1), while she has typed nothing. My Presets stands here always, with its own door for bringing in a preset file, even when she has none (Fable, Dec 25, 5:30 am)
    const recent = query.trim() ? [] : recentUsed().flatMap((u) => items.filter((x) => x.kind === u.kind && x.id === u.id));
    body = <EveryPreset groups={groups.map(({ g, rows }) => ({ id: g.id, word: g.word, line: g.line, rows }))} found={found} query={query} onQuery={setQuery} recent={recent} tagOf={tagOf} first={only}
      onPick={(x) => pick(x.kind, x.id)} noteOf={(x) => (x.kind === 'preset' ? noteOf(x.id, x.name) : VISUAL_PRESETS.filter((v) => v.id === x.id).map((v) => <PresetNoteButton key={v.id} id={v.id} name={x.name} note={v.note} />))}
      mine={mineOn ? { count: mineCount, open: () => setView('mine'), bring: () => { setBring(true); setView('mine'); } } : null} />;
  } else {
    body = (
      <>
        <div className="wz-new-tiles">
          {TILES.map((tile) => (
            <div key={tile.id} className="wz-new-cell">
              <button type="button" className="wz-new-tile" data-new-tile={tile.id} onClick={() => pressTile(tile.id)}>
                <Art d={tile.art} />
                <b>{t(tile.word)}</b>
                <span>{t(tile.line)}</span>
              </button>
              {tile.more && (
                <button type="button" className="wz-new-more" data-new-more={tile.id} aria-expanded={open === tile.id} aria-haspopup="true" aria-label={fill(t('nwPresetsOf'), { name: t(tile.id === 'blank' ? 'nwEveryday' : tile.word) })} title={fill(t('nwPresetsOf'), { name: t(tile.id === 'blank' ? 'nwEveryday' : tile.word) })}
                  onClick={() => { if (open !== tile.id && tile.id !== 'blank') count(tile.id); setOpen((o) => (o === tile.id ? null : tile.id)); }}>▾</button>
              )}
              {open === tile.id && (
                <ul className="wz-new-list" data-new-list={tile.id} ref={fitList}>
                  {tile.id === 'board'
                    ? BOARD_KINDS.map((k) => <li key={k.id}><button type="button" data-new-kind={k.id} onClick={() => made(() => makeBoard(making, k.id === 'cards' ? 'cards' : k.id))}>{t(k.word)}</button></li>)
                    : listOf(tile.id).map((id) => <li key={id}><button type="button" data-new-preset={id} title={makesOf(id)} onClick={() => pick('preset', id)}>{nameOf(id)}</button>{noteOf(id, nameOf(id))}</li>)}
                  {tile.id !== 'blank' && <li><button type="button" className="wz-new-further" data-new-further={tile.id} onClick={() => toEvery(GROUPS.find((g) => g.id === tile.id)?.id ?? null)}>{t('nwMore')}</button></li>}
                </ul>
              )}
            </div>
          ))}
        </div>
        <div className="wz-new-foot">
          {/* one Import (Fable, Dec 27): the window takes every file, a folder of notes among its ways */}
          <button type="button" className="wz-new-link" data-new-import="" onClick={() => { closeNew(); askImport({ place }); }}>
            <Art d="M14 20V7M9 12l5-5 5 5M6 5V3h16v2M6 23v2h16v-2" size={16} />{t('reorgImportDraft')}
          </button>
          {mineOn && mineCount > 0 && <button type="button" className="wz-new-link" data-new-mine="" onClick={() => setView('mine')}>{t('myPresets')} <span>{mineCount}</span></button>}
        </div>
      </>
    );
  }

  // NOT SURE?: the Guide is a window of its own, over the room (GuidePanel.tsx hangs itself on the page): it stands alone, and its Close comes back to the tiles. Inside this one it lay under it, and could not be pressed (Fable, Dec 25)
  if (view === 'guide') return <GuidePanel onStart={(p) => made(() => startPick(making, p, false))} onStartGuided={(p) => made(() => startPick(making, p, true))} onClose={() => setView('tiles')} />;

  // My Presets' own column of doors: its Guide opens the Guide and its Blank makes one, as those doors do here (the lists show their presets there and then)
  if (view === 'mine') {
    return (
      <PresetPicker title="myPresetNewPage" action="myPresetMakePage" boards="beside" bring={bring} onClose={() => { setBring(false); setView('tiles'); }}
        onMakeBoard={(preset) => made(() => { const at = where(making), back = backTo(); if (at) navigate(routeForEntry(makeBoardFromPreset(preset, at)), back); })}
        onUse={(preset) => made(() => { const at = where(making), back = backTo(), id = at ? makePageFromPreset(preset, at) : null, page = id ? getJournalEntry(writingPart(id, null)) : undefined; if (!page) return; if (page.pageType !== 'script') openInText(page.id); navigate(routeForEntry(page), back); })}
        onDoor={(door) => { if (door === 'guide') setView('guide'); else if (door === 'blank') made(() => makeBlank(making)); else setView('tiles'); }} onMakeBuiltIn={(id) => made(() => makePreset(making, 'preset', id))} />
    );
  }
  return createPortal(
    <div className="wz-new-over" onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) closeNew(); }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div ref={root} className="wz-new" role="dialog" aria-modal="true" aria-label={t('nwTitle')} data-new-window="" data-view={view} onKeyDown={onKey}>
        <div className="wz-new-head">
          {view !== 'tiles' && <button type="button" className="wz-new-link" data-new-back="" onClick={() => setView('tiles')}>‹ {t('nwBack')}</button>}
          <h2>{t(view === 'every' ? 'nwEvery' : 'nwTitle')}</h2>
          <div className="wz-new-place">
            <button type="button" data-new-place="" aria-expanded={open === 'place'} aria-haspopup="true" onClick={() => setOpen((o) => (o === 'place' ? null : 'place'))}>{place === null ? placeName : fill(t('nwGoesIn'), { name: placeName })} <span aria-hidden="true">▾</span></button>
            {open === 'place' && (
              <ul className="wz-new-list" data-new-places="">
                {projects.map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === place} onClick={() => { setPlace(p.id); setOpen(null); }}>{p.name || t('reorgUntitled')}</button></li>)}
                <li><button type="button" aria-pressed={place === null} onClick={() => { setPlace(null); setOpen(null); }}>{t('nwOnItsOwn')}</button></li>
              </ul>
            )}
          </div>
          {view === 'tiles' && <button type="button" className="wz-new-every-btn" data-new-every="" onClick={() => toEvery(null)}><Art d="M12 4a8 8 0 1 0 .01 0zM18 18l6 6" size={16} />{t('nwEvery')}</button>}
          <button type="button" className="wz-new-x" aria-label={t('nwClose')} title={t('nwClose')} data-new-close="" onClick={closeNew}>×</button>
        </div>
        {body}
      </div>
    </div>,
    document.body,
  );
}
