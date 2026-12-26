import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { effectiveAmbianceDial, useAmbianceDial } from '../../store/ambianceDial';
import { useDistractionFree } from '../../store/flourish';
import { noteDoor } from '../../store/alphaRecord';
import { DECKS } from '../../decks/library';
import { askNew } from '../newWindow/newAsk';
import { PRESETS, presetParts } from '../docKinds';
import { PRESET_NOTES } from '../presetNotes';
import { emph } from '../PresetNote';
import type { SearchKind } from '../searchWords';
import {
  DOORS, DOOR_FAMILY, DOOR_LISTS, TICK_IDS, familyOrder, isListed, libraryItems, partCount, presetBrings, searchLibrary, ticksHaveAJob,
  type DoorId, type FamilyId, type LibraryItem, type ListedDoor, type Ticks,
} from './doorData';
import { recentUsed, rememberUsed, toggleTick, useTicks } from './doorMemory';
import { DoorArt } from './doorArt';
import { ShapeMark, presetMark, structureMark } from './shapeMarks';

// THE DOOR CARDS (PRESETS-B, build item 8; Fable's brief presets-doors-brief-nov28.md, only what it marks APPROVED; Nick, Nov 28, 10:45 am: "Start building the approved door cards now"). NEW DOC, in the DOCS tab:
// Blank · Story · Script · Paper · Work · Guide as six cards, then More, the three ticks (once they have a job), a hairline, New Board. The same six doors, order and act in every theme; only the dress differs (styles/26-new-doors.css).
// A DOOR'S LIST drops down in the same tab, under its row (one open at a time; the door or Esc closes it): five presets, each with its size and, where it has one, its "?"; then "More ...", which opens More at that family.
// THE "?" CARD (part 2, section B3) takes the tab in place of the doors: Back, the mark, the name, its line, then the note's own words under their headings, each only where the note has it (no preset note carries a script, glossed parts
// or sources, so those are left out). Back or Esc returns her to the same "?", where she was in the tab.
// MORE is the library in the same tab: one search over presets, structures and decks (never her writing), Recent once she has used one, and the eight families, one open at a time, seven rows then "All n".
// THE TICKS ask for a preset's Questions, Plan and Board. No preset carries any of the three yet (items 11 and 12), so the row is not drawn (Fable, Nov 28, 12:11); the code and her saved choice stay for item 11. The tab remembers nothing about which door was open.
// "IT MAKES" (part 2, section B2): RESTING on a preset, by pointer or keyboard, opens that one row in place into a plate of the Doc's Parts. One at a time. It opens only after the pointer rests, and closes the moment the pointer or focus leaves,
// and it closes when the pointer leaves the LIST (not the row: closing then made the next preset jump away). When another plate closes above the row she rests on, that row may move up, but only as far as the pointer stays on it (the rest is held
// open above), so a still pointer is never left on another preset and a press always lands on the one she sees. No preset carries a Plan yet (item 11), so the plate says nothing about one.
// MORE'S PRESET ROWS open into the same plate by the same rules (Fable, Nov 28, 6:58 pm): still one plate in the whole tab, never by touch, and the search box keeps its focus.
// THE SHAPE MARKS (section B5) stand left of a row's name in the theme's small frame; a row with none shows none and leaves no hole.
// NOT HERE (part 2's last step): the motion after a press.
// Nothing here writes: every act is the host's (reorg/panels/DocsPanel.tsx), and the one thing saved is the ticks' choice (./doorMemory.ts).

const SHOWN_IN_FAMILY = 7;
const REST_MS = 220;   // how long the pointer rests on a preset before its plate opens
const WORD: Record<DoorId, DeskTermId> = { blank: 'doorBlank', story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', guide: 'guideRow' };
const HINT: Record<DoorId, DeskTermId> = { blank: 'doorHintBlank', story: 'doorHintStory', script: 'doorHintScript', paper: 'doorHintPaper', work: 'doorHintWork', guide: 'doorHintGuide' };
const MORE_WORD: Record<ListedDoor, DeskTermId> = { story: 'doorMoreStory', script: 'doorMoreScript', paper: 'doorMorePaper', work: 'doorMoreWork' };
const FAMILY_WORD: Record<FamilyId, DeskTermId> = {
  everyday: 'doorFamEveryday', fiction: 'doorFamFiction', script: 'doorFamScript', poetry: 'doorFamPoetry', nonfiction: 'doorFamNonfiction', academic: 'doorFamAcademic', business: 'doorFamBusiness', journalism: 'doorFamJournalism', game: 'doorFamGame',
};
const TICK_WORD: Record<keyof Ticks, DeskTermId> = { questions: 'doorTickQuestions', plan: 'doorTickPlan', board: 'doorTickBoard' };
const two = (n: number) => String(n).padStart(2, '0');
const nameOf = (presetId: string) => PRESETS.find((p) => p.id === presetId)?.label ?? presetId;
type Open = ListedDoor | 'more' | null;

export interface NewDoorsProps {
  onBlank: () => void;
  onGuide: () => void;
  /** a preset, a structure or a deck she picked */
  onMake: (kind: SearchKind, id: string) => void;
  /** MY PRESETS (step 2 P2), under the built-in doors with how many she has; the host passes it under ?plans=1 in Machina only */
  mine?: { count: number; open: () => void };
  /** a door chosen in the My Presets box */
  ask?: DoorId | null;
}

export function NewDoors({ onBlank, onGuide, onMake, mine, ask }: NewDoorsProps) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const arbor = theme === 'plateau';
  const flux = theme === 'flux';
  const ticks = useTicks();
  const [open, setOpen] = useState<Open>(null);
  const [note, setNote] = useState<string | null>(null);   // the preset whose "?" is open in place of the list
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<FamilyId | null>(null);
  const [all, setAll] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);   // the preset she points at: what the ticks cannot give it is greyed
  const [play, setPlay] = useState<DoorId | null>(null);   // the card whose hover motion plays (once an entry)
  const [plate, setPlate] = useState<string | null>(null);   // the one preset whose row is open into "It makes"
  const resting = useRef<number | undefined>(undefined);
  const held = useRef<{ id: string; y: number } | null>(null);   // the preset she rests on and where her pointer is, which must stay on it
  useAmbianceDial();
  const distraction = useDistractionFree();
  const still = distraction || effectiveAmbianceDial() === 0;
  const root = useRef<HTMLElement>(null);
  const items = libraryItems(t, DECKS);
  const find = <E extends HTMLElement = HTMLElement>(sel: string) => root.current?.querySelector<E>(sel) ?? null;
  // what takes the focus once the next draw is in
  const wanted = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!wanted.current) return;
    find(wanted.current)?.focus({ preventScroll: true });
    wanted.current = null;
  });
  // keep what just opened in view by scrolling the TAB only (never the room: the page is not moved)
  useEffect(() => {
    const el = open === 'more' ? find('[data-new-kind="more"]') : open ? find(`[data-door="${open}"]`) : null;
    const panel = el?.closest<HTMLElement>('.wz-cascade-panel');
    if (!el || !panel) return;
    const e = el.getBoundingClientRect(), p = panel.getBoundingClientRect();
    if (open === 'more') { panel.scrollTop += e.top - p.top - 8; return; }
    const list = find('[data-door-list]');
    const foot = panel.querySelector<HTMLElement>('.wz-doors-foot');
    if (!list) return;
    const room = p.bottom - (foot?.getBoundingClientRect().height ?? 0);
    const over = list.getBoundingClientRect().bottom - room;
    if (over > 0) panel.scrollTop += Math.min(over, e.top - p.top - 8);
  }, [open]);

  const still0 = () => { window.clearTimeout(resting.current); resting.current = undefined; };
  /** the pointer has stopped on a preset: after a rest, its row opens */
  const rowOf = (key: string) => find(`[data-plate-row="${key}"]`);
  const letGo = () => { held.current = null; root.current?.querySelectorAll<HTMLElement>('[data-door-list], [data-plate-list]').forEach((list) => { list.style.paddingTop = ''; }); };
  const rest = (id: string, y: number) => {
    still0();
    if (plate === id) return;
    resting.current = window.setTimeout(() => { held.current = { id, y }; setPlate(id); }, REST_MS);
  };
  /** the pointer left the list: the plate closes, unless the keyboard is in it */
  const unplate = (list: HTMLElement) => { still0(); if (list.querySelector(':focus-visible')) return; letGo(); setPlate(null); };
  // keep the pointer on the preset she rested on: if closing the plate above carried the row up past it, the tab scrolls back by the difference, and what it cannot scroll is held open above the rows
  useLayoutEffect(() => {
    const h = held.current;
    held.current = null;
    if (!h || h.id !== plate) return;
    const row = rowOf(h.id);
    const list = row?.closest<HTMLElement>('[data-door-list], [data-plate-list]');
    const panel = row?.closest<HTMLElement>('.wz-cascade-panel');
    if (!row || !list || !panel) return;
    const short = () => h.y + 6 - row.getBoundingClientRect().bottom;   // how far the row's foot stops above the pointer
    if (short() > 0) panel.scrollTop -= short();
    if (short() > 0.5) list.style.paddingTop = `${(parseFloat(getComputedStyle(list).paddingTop) || 0) + short()}px`;
  }, [plate]);
  useEffect(() => () => window.clearTimeout(resting.current), []);
  // a plate the keyboard opened is kept in view by scrolling the TAB only
  useEffect(() => {
    if (!plate) return;
    const row = rowOf(plate);
    const panel = row?.closest<HTMLElement>('.wz-cascade-panel');
    if (!row || !panel || !row.contains(document.activeElement)) return;
    const foot = panel.querySelector<HTMLElement>('.wz-doors-foot');
    const r = row.getBoundingClientRect(), p = panel.getBoundingClientRect();
    const over = r.bottom - (p.bottom - (foot?.getBoundingClientRect().height ?? 0));
    if (over > 0) panel.scrollTop += Math.min(over, r.top - p.top - 8);
  }, [plate]);

  // the card takes the tab from its top; leaving it puts her back where she was
  const keptScroll = useRef<number | null>(null);
  useLayoutEffect(() => {
    const panel = root.current?.closest<HTMLElement>('.wz-cascade-panel');
    if (!panel) return;
    if (note) panel.scrollTop = 0;
    else if (keptScroll.current !== null) { panel.scrollTop = keptScroll.current; keptScroll.current = null; }
  }, [note]);

  const shut = () => { setNote(null); setPointed(null); setPlate(null); still0(); letGo(); };
  const openDoor = (d: ListedDoor) => { shut(); setOpen(d); };
  const toggleDoor = (d: ListedDoor) => { shut(); setOpen((o) => (o === d ? null : d)); };
  const openMore = (at: FamilyId | null) => { shut(); setQuery(''); setFamily(at); setAll(false); setOpen('more'); wanted.current = '[data-more-search]'; };
  const make = (kind: SearchKind, id: string) => { rememberUsed({ kind, id }); setPointed(null); onMake(kind, id); };
  const press = (d: DoorId) => {
    if (!isListed(d) || open !== d) noteDoor(`new:${d}`);   // TRUST Q5: counted for a writer who said yes; closing a list is not opening a door
    if (d === 'blank') onBlank();
    else if (d === 'guide') onGuide();
    else if (isListed(d)) toggleDoor(d);
  };
  // a door chosen in the My Presets box is that door pressed here; a list door only ever opens (the host clears `ask` once it is taken)
  useEffect(() => {
    if (!ask) return;
    if (!isListed(ask)) press(ask);
    else { noteDoor(`new:${ask}`); shut(); setOpen(ask); wanted.current = `[data-door="${ask}"]`; }
  }, [ask]);   // eslint-disable-line react-hooks/exhaustive-deps

  /** Up and Down walk the doors, then an open list under its door, then More and what it shows. */
  const order = (): HTMLElement[] => {
    const nodes = [...(root.current?.querySelectorAll<HTMLElement>('[data-door-nav]') ?? [])];
    const list = find('[data-door-list]');
    const door = open && open !== 'more' ? find(`[data-door="${open}"]`) : null;
    if (!list || !door) return nodes;
    const inList = nodes.filter((n) => list.contains(n));
    const rest = nodes.filter((n) => !list.contains(n));
    rest.splice(rest.indexOf(door) + 1, 0, ...inList);
    return rest;
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (e.key === 'Escape') {
      if (note) { wanted.current = `[data-door-note="${note}"]`; setNote(null); }
      else if (open === 'more' && query) setQuery('');
      else if (open) { wanted.current = open === 'more' ? '[data-new-kind="more"]' : `[data-door="${open}"]`; setOpen(null); setPointed(null); }
      else return;   // nothing of ours is open: the drawer's own Escape
      e.preventDefault(); e.stopPropagation();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const nodes = order();
      const at = nodes.indexOf(el);
      const next = el.hasAttribute('data-more-search') ? (e.key === 'ArrowDown' ? nodes[nodes.indexOf(el) + 1] : nodes[nodes.indexOf(el) - 1]) : nodes[at + (e.key === 'ArrowDown' ? 1 : -1)];
      e.preventDefault();
      next?.focus();
      return;
    }
    if (el instanceof HTMLInputElement) return;   // Left and Right are the search box's own
    const d = el.getAttribute('data-door') as DoorId | null;
    // stopPropagation as well: the list closes before the key reaches the drawer's own listener, which would then find a key from a node no longer inside it and shut the whole tab
    if (e.key === 'ArrowRight' && d && isListed(d)) { e.preventDefault(); e.stopPropagation(); if (open !== d) noteDoor(`new:${d}`); openDoor(d); }
    else if (e.key === 'ArrowLeft' && open && open !== 'more') { e.preventDefault(); e.stopPropagation(); wanted.current = `[data-door="${open}"]`; setOpen(null); shut(); }
  };

  const size = (presetId: string) => {
    const n = partCount(presetId);
    return t(n === 1 ? 'doorPartOne' : 'doorPartMany').replace('{n}', flux ? two(n) : String(n));
  };
  const pointing = (id: string) => ({ onPointerEnter: () => setPointed(id), onPointerLeave: () => setPointed(null), onFocus: () => setPointed(id), onBlur: () => setPointed(null) });

  // what a rested-on row shows: the mark where one is drawn, the name and size, "It makes" and the Doc's Parts as a small stack. Spans only: it all sits inside the row's own button, so pressing anywhere on it makes the Doc.
  const plateOf = (id: string) => {
    const mark = presetMark(id);
    const preset = PRESETS.find((p) => p.id === id);
    return (
      <>
        <span className="wz-plate-head">
          {mark && <span className="wz-plate-mark" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={26} /></span>}
          <span className="wz-plate-title"><span className="wz-door-pick-name">{nameOf(id)}</span><span className="wz-door-pick-size">{size(id)}</span></span>
        </span>
        <span className="wz-plate" id={`wz-plate-${id}`} data-door-plate={id}>
          <span className="wz-plate-label">{t('doorItMakes')}</span>
          {(preset ? presetParts(preset, 'none') : []).map((name, i) => (
            <span className="wz-plate-part" key={`${i}-${name}`} data-chip={i % 4}>
              {flux && <span className="wz-plate-code" aria-hidden="true">{`[${two(i + 1)}]`}</span>}
              <span className="wz-plate-chip" aria-hidden="true" />
              <span className="wz-plate-part-name">{name}</span>
            </span>
          ))}
        </span>
      </>
    );
  };

  // a row's mark, in its frame; none drawn, nothing at all
  const rowMark = (mark: ReturnType<typeof presetMark>) => <>{mark && <span className="wz-row-mark" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={16} /></span>}</>;

  const doorList = (d: ListedDoor) => (
    <div className="wz-doors-list" data-door-list={d} onPointerLeave={(e) => unplate(e.currentTarget)} role="group" aria-label={t('doorCount').replace('{door}', t(WORD[d])).replace('{n}', String(DOOR_LISTS[d].length))}>
        <>
          {DOOR_LISTS[d].map((id) => (
            <div className="wz-door-row" key={id} data-plate-row={id} data-plated={plate === id ? '' : undefined}>
              <button type="button" className={presetMark(id) ? 'wz-door-pick wz-door-pick--marked' : 'wz-door-pick'} data-door-preset={id} data-door-nav="" onClick={() => make('preset', id)}
                aria-label={plate === id ? `${nameOf(id)}, ${size(id)}` : undefined} aria-describedby={plate === id ? `wz-plate-${id}` : undefined}
                onPointerMove={(e) => { if (e.pointerType !== 'touch') rest(id, e.clientY); }} onPointerEnter={() => setPointed(id)} onPointerLeave={() => setPointed(null)}
                onFocus={(e) => { setPointed(id); if (e.currentTarget.matches(':focus-visible')) { still0(); letGo(); setPlate(id); } }}
                onBlur={(e) => { setPointed(null); if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) setPlate((p) => (p === id ? null : p)); }}>
                {plate === id ? plateOf(id) : (
                  <>
                    {rowMark(presetMark(id))}
                    <span className="wz-door-pick-text">
                      <span className="wz-door-pick-name">{nameOf(id)}</span>
                      <span className="wz-door-pick-size">{size(id)}</span>
                    </span>
                  </>
                )}
              </button>
              {PRESET_NOTES[id] && <button type="button" className="wz-door-why" data-door-note={id} aria-label={t('reorgPreNoteLabel').replace('{name}', nameOf(id))} onClick={(e) => { keptScroll.current = e.currentTarget.closest<HTMLElement>('.wz-cascade-panel')?.scrollTop ?? null; setNote(id); setPointed(null); setPlate(null); still0(); letGo(); wanted.current = '[data-door-back]'; }}>?</button>}
            </div>
          ))}
          <button type="button" className="wz-door-more" data-door-more={d} data-door-nav="" onClick={() => openMore(DOOR_FAMILY[d])}>{t(MORE_WORD[d])}</button>
        </>
    </div>
  );

  const noteCard = (id: string) => {
    const n = PRESET_NOTES[id];
    const mark = presetMark(id);
    return (
      <div className="wz-note-card" data-door-noteview="" data-note-card={id}>
        <button type="button" className="wz-doors-back" data-door-back="" data-door-nav="" onClick={() => { wanted.current = `[data-door-note="${id}"]`; setNote(null); }}>‹ {t('doorBack')}</button>
        <article className="wz-note-body">
          {mark && <span className="wz-note-mark" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={64} /></span>}
          <h3 className="wz-note-name">{nameOf(id)}</h3>
          <p className="wz-note-gloss" data-note-part="line">{emph(t(n.line))}</p>
          <h4 className="wz-note-head">{t('doorNoteDoes')}</h4>
          <p data-note-part="does">{emph(t(n.does))}</p>
          {n.eg && <><h4 className="wz-note-head">{t('doorNoteEg')}</h4><blockquote className="wz-note-eg" data-note-part="eg">{emph(t(n.eg))}</blockquote></>}
          {n.names && <><h4 className="wz-note-head">{t('reorgPreNoteNames')}</h4><p data-note-part="names">{emph(t(n.names))}</p></>}
          {n.must && <p data-note-part="must">{emph(t(n.must))}</p>}
          {n.credit && <><h4 className="wz-note-head">{t('doorNoteFrom')}</h4><p data-note-part="credit">{emph(t(n.credit))}</p></>}
        </article>
      </div>
    );
  };
  const card = note && open && open !== 'more' ? note : null;

  const kindWord = (k: SearchKind) => (k === 'structure' ? t('doorTickPlan') : k === 'deck' ? t('doorTickBoard') : '');
  // a More preset row, which opens into the plate by the door rows' rules
  const plateRow = (key: string, id: string, cls: string, base: ButtonHTMLAttributes<HTMLButtonElement>, shown: ReactNode) => {
    const open2 = plate === key;
    const props: ButtonHTMLAttributes<HTMLButtonElement> = {
      onPointerMove: (e: ReactPointerEvent) => { if (e.pointerType !== 'touch') rest(key, e.clientY); },
      onPointerEnter: () => setPointed(id), onPointerLeave: () => setPointed(null),
      onFocus: (e) => { setPointed(id); if (e.currentTarget.matches(':focus-visible')) { still0(); letGo(); setPlate(key); } },
      onBlur: () => { setPointed(null); setPlate((p) => (p === key ? null : p)); },
    };
    return (
      <div className="wz-door-row wz-door-row--more" data-plate-row={key} data-plated={open2 ? '' : undefined}>
        <button {...base} {...props} className={cls} aria-label={open2 ? `${nameOf(id)}, ${size(id)}` : undefined} aria-describedby={open2 ? `wz-plate-${id}` : undefined}>
          {open2 ? plateOf(id) : shown}
        </button>
      </div>
    );
  };

  const row = (x: LibraryItem, found: boolean, at = '') => {
    const extra = [kindWord(x.kind), found && x.family ? t(FAMILY_WORD[x.family]) : '', !found && x.kind === 'preset' ? size(x.id) : ''].filter(Boolean).join(' · ');
    const key = `${x.kind}:${x.id}`;
    const mark = x.kind === 'preset' ? presetMark(x.id) : x.kind === 'structure' ? structureMark(x.id) : null;
    const shown = (
      <>
        {rowMark(mark)}
        <span className="wz-door-pick-text">
          <span className="wz-door-pick-name">{x.name}</span>
          {extra && <span className="wz-door-pick-size">{extra}</span>}
        </span>
      </>
    );
    const base = { type: 'button' as const, 'data-door-nav': '', ...(found ? { 'data-more-result': key } : { 'data-more-item': key }), onClick: () => make(x.kind, x.id) };
    const cls = mark ? 'wz-door-pick wz-more-row wz-door-pick--marked' : 'wz-door-pick wz-more-row';
    if (x.kind !== 'preset') return <button key={key} className={cls} {...base}>{shown}</button>;
    return <Fragment key={key}>{plateRow(`m-${at}-${x.id}`, x.id, cls, base, shown)}</Fragment>;
  };
  const more = () => {
    const found = searchLibrary(items, query);
    const recent = recentUsed().flatMap((u) => items.filter((x) => x.kind === u.kind && x.id === u.id));
    return (
      <div className="wz-more" data-more="">
        <input type="search" className="wz-more-search" data-more-search="" data-door-nav="" value={query} placeholder={t('doorSearch')} aria-label={t('doorSearch')} onChange={(e) => { setQuery(e.target.value); setPlate(null); still0(); letGo(); }} />
        <div className="wz-more-count" role="status">{query.trim() ? t(found.length === 1 ? 'doorFoundOne' : 'doorFoundMany').replace('{n}', String(found.length)) : ''}</div>
        <div className="wz-more-lists" data-plate-list="" onPointerLeave={(e) => unplate(e.currentTarget)}>
        {query.trim() ? <div className="wz-more-group">{found.map((x) => row(x, true, 'found'))}</div> : (
          <>
            {recent.length > 0 && (
              <div className="wz-more-group" data-more-recent="" role="group" aria-label={t('doorRecent')}>
                <div className="wz-more-head">{t('doorRecent')}</div>
                {recent.map((x) => row(x, false, 'recent'))}
              </div>
            )}
            {familyOrder(theme).map((f) => {
              const here = items.filter((x) => x.family === f);
              if (!here.length) return null;
              const isOpen = family === f;
              return (
                <div key={f} className="wz-more-family">
                  <button type="button" className="wz-more-fam" data-family={f} data-door-nav="" aria-expanded={isOpen ? 'true' : 'false'} onClick={() => { setFamily(isOpen ? null : f); setAll(false); setPlate(null); still0(); letGo(); }}>
                    <span>{t(FAMILY_WORD[f])}</span><span className="wz-more-fold" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                  </button>
                  {isOpen && (
                    <div className="wz-more-group" role="group" aria-label={t(FAMILY_WORD[f])}>
                      {(all ? here : here.slice(0, SHOWN_IN_FAMILY)).map((x) => row(x, false, f))}
                      {!all && here.length > SHOWN_IN_FAMILY && <button type="button" className="wz-door-more" data-family-all="" data-door-nav="" onClick={() => { const next = here[SHOWN_IN_FAMILY]; wanted.current = `.wz-more-family [data-more-item="${next.kind}:${next.id}"]`; setAll(true); }}>{t('doorAll').replace('{n}', String(here.length))}</button>}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* + New: the one window behind every + New (the menu review, piece F; reorg/newWindow). The door cards below give way to it */}
      <button type="button" className="wz-reorg-new" data-new="window" onClick={() => askNew()}><span aria-hidden="true">+</span> {t('nwNew')}</button>
      <section ref={root} className="wz-doors" data-reorg-group="new" data-new-doors="" data-still={still ? '' : undefined} aria-label={t('reorgNewDocHeading')} onKeyDown={onKeyDown}>
        {card ? noteCard(card) : (
        <>
        {arbor ? (
          <div className="wz-doors-head">
            <span className="wz-doors-kicker">{t('doorKicker')}</span>
            {/* NICK'S OWN LETTERING (arbor-lettering-brief.md section 3): the drawing is a mask filled with the heading's colour; the words stay for screen readers */}
            <h3 className="wz-doors-which"><span className="wz-doors-sr">{t('doorWhich')}</span><span className="wz-doors-hand" aria-hidden="true" /></h3>
          </div>
        ) : <div className="wz-reorg-group-head">{t('reorgNewDocHeading')}</div>}
        <div className="wz-doors-grid">
          {DOORS.map((d, i) => {
            const rowDoor = i % 2 === 1 ? ([DOORS[i - 1], d].find((x) => x === open) as ListedDoor | undefined) : undefined;
            const word = <span className="wz-door-word" data-door-word="">{t(WORD[d])}</span>;
            return (
              <Fragment key={d}>
                <button type="button" className="wz-door" data-door={d} data-new-kind={d} data-door-nav="" data-play={play === d ? '' : undefined}
                  aria-expanded={isListed(d) ? (open === d ? 'true' : 'false') : undefined} onClick={() => press(d)}
                  onPointerMove={(e) => { if (e.pointerType !== 'touch' && play !== d) setPlay(d); }} onPointerLeave={() => setPlay((p) => (p === d ? null : p))}
                  onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setPlay(d); }} onBlur={() => setPlay((p) => (p === d ? null : p))}>
                  {flux && <span className="wz-door-bar"><span className="wz-door-tag" aria-hidden="true">{t(WORD[d])}</span><span className="wz-door-channel" aria-hidden="true">{t('doorChannel').replace('{n}', two(i + 1))}</span></span>}
                  <DoorArt door={d} theme={theme} />
                  {word}
                  <span className="wz-door-hint" data-door-hint="">{t(HINT[d])}</span>
                </button>
                {rowDoor && doorList(rowDoor)}
              </Fragment>
            );
          })}
        </div>
        <button type="button" className="wz-doors-more" data-new-kind="more" data-door-nav="" aria-expanded={open === 'more' ? 'true' : 'false'}
          onClick={() => { if (open === 'more') { setOpen(null); shut(); } else openMore(null); }}>
          <span>{t('doorMore')}</span><span aria-hidden="true">{open === 'more' ? '▾' : '›'}</span>
        </button>
        {open === 'more' && more()}
        {mine && (
          <button type="button" className="wz-doors-more wz-doors-mine" data-new-kind="mine" data-door-nav="" onClick={mine.open}>
            <span>{t('myPresets')}</span><span data-mine-count="">{mine.count}</span>
          </button>
        )}
        </>
        )}
      </section>
      {!card && ticksHaveAJob() && <div className="wz-doors-foot" data-doors-foot="">
        <div className="wz-doors-ticks" role="group" aria-label={t('doorTicksLabel')} data-new-ticks="">
          {TICK_IDS.map((k) => {
            const grey = !!pointed && !presetBrings(pointed)[k];
            return (
              <button key={k} type="button" role="checkbox" className="wz-doors-tick" data-tick={k} aria-checked={ticks[k] ? 'true' : 'false'} aria-disabled={grey ? 'true' : undefined}
                onClick={() => { if (!grey) toggleTick(k); }}>
                <span className="wz-doors-box" aria-hidden="true">{ticks[k] ? '✓' : ''}</span>{t(TICK_WORD[k])}
              </button>
            );
          })}
        </div>
      </div>}
    </>
  );
}
