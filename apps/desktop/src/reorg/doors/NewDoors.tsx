import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { effectiveAmbianceDial, useAmbianceDial } from '../../store/ambianceDial';
import { useDistractionFree } from '../../store/flourish';
import { DECKS } from '../../decks/library';
import { PRESETS } from '../docKinds';
import { PRESET_NOTES } from '../presetNotes';
import { NoteBody } from '../PresetNote';
import type { SearchKind } from '../searchWords';
import {
  DOORS, DOOR_FAMILY, DOOR_LISTS, TICK_IDS, familyOrder, isListed, libraryItems, partCount, presetBrings, searchLibrary, ticksHaveAJob,
  type DoorId, type FamilyId, type LibraryItem, type ListedDoor, type Ticks,
} from './doorData';
import { recentUsed, rememberUsed, toggleTick, useTicks } from './doorMemory';
import { DoorArt } from './doorArt';

// THE DOOR CARDS (PRESETS-B, build item 8; Fable's brief presets-doors-brief-nov28.md, only what it marks APPROVED; Nick, Nov 28, 10:45 am: "Start building the approved door cards now"). NEW DOC, in the DOCS tab:
// Blank · Story · Script · Paper · Work · Guide as six cards, then More, the three ticks (once they have a job), a hairline, New Board. The same six doors, order and act in every theme; only the dress differs (styles/26-new-doors.css).
// A DOOR'S LIST drops down in the same tab, under its row (one open at a time; the door or Esc closes it): five presets, each with its size and, where it has one, its "?" note opened in place with Back; then "More ...", which opens More at that family.
// MORE is the library in the same tab: one search over presets, structures and decks (never her writing), Recent once she has used one, and the eight families, one open at a time, seven rows then "All n".
// THE TICKS ask for a preset's Questions, Plan and Board. No preset carries any of the three yet (items 11 and 12), so the row is not drawn (Fable, Nov 28, 12:11); the code and her saved choice stay for item 11. The tab remembers nothing about which door was open.
// NOT HERE (the brief's section 6, with Nick): the "It makes" plate, the shape marks (each row keeps their empty slot), the redesigned "?" card, the motion after a press, the Guide's new dress.
// Nothing here writes: every act is the host's (reorg/panels/DocsPanel.tsx), and the one thing saved is the ticks' choice (./doorMemory.ts).

const SHOWN_IN_FAMILY = 7;
const WORD: Record<DoorId, DeskTermId> = { blank: 'doorBlank', story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', guide: 'guideRow' };
const HINT: Record<DoorId, DeskTermId> = { blank: 'doorHintBlank', story: 'doorHintStory', script: 'doorHintScript', paper: 'doorHintPaper', work: 'doorHintWork', guide: 'doorHintGuide' };
const MORE_WORD: Record<ListedDoor, DeskTermId> = { story: 'doorMoreStory', script: 'doorMoreScript', paper: 'doorMorePaper', work: 'doorMoreWork' };
const FAMILY_WORD: Record<FamilyId, DeskTermId> = {
  fiction: 'doorFamFiction', script: 'doorFamScript', poetry: 'doorFamPoetry', nonfiction: 'doorFamNonfiction', academic: 'doorFamAcademic', business: 'doorFamBusiness', journalism: 'doorFamJournalism', game: 'doorFamGame',
};
const TICK_WORD: Record<keyof Ticks, DeskTermId> = { questions: 'doorTickQuestions', plan: 'doorTickPlan', board: 'doorTickBoard' };
const two = (n: number) => String(n).padStart(2, '0');
const nameOf = (presetId: string) => PRESETS.find((p) => p.id === presetId)?.label ?? presetId;
type Open = ListedDoor | 'more' | null;

export interface NewDoorsProps {
  onBlank: () => void;
  onGuide: () => void;
  onBoard: () => void;
  /** a preset, a structure or a deck she picked */
  onMake: (kind: SearchKind, id: string) => void;
}

export function NewDoors({ onBlank, onGuide, onBoard, onMake }: NewDoorsProps) {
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

  const shut = () => { setNote(null); setPointed(null); };
  const openDoor = (d: ListedDoor) => { shut(); setOpen(d); };
  const toggleDoor = (d: ListedDoor) => { shut(); setOpen((o) => (o === d ? null : d)); };
  const openMore = (at: FamilyId | null) => { shut(); setQuery(''); setFamily(at); setAll(false); setOpen('more'); wanted.current = '[data-more-search]'; };
  const make = (kind: SearchKind, id: string) => { rememberUsed({ kind, id }); setPointed(null); onMake(kind, id); };
  const press = (d: DoorId) => {
    if (d === 'blank') onBlank();
    else if (d === 'guide') onGuide();
    else if (isListed(d)) toggleDoor(d);
  };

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
    if (e.key === 'ArrowRight' && d && isListed(d)) { e.preventDefault(); e.stopPropagation(); openDoor(d); }
    else if (e.key === 'ArrowLeft' && open && open !== 'more') { e.preventDefault(); e.stopPropagation(); wanted.current = `[data-door="${open}"]`; setOpen(null); shut(); }
  };

  const size = (presetId: string) => {
    const n = partCount(presetId);
    return t(n === 1 ? 'doorPartOne' : 'doorPartMany').replace('{n}', flux ? two(n) : String(n));
  };
  const pointing = (id: string) => ({ onPointerEnter: () => setPointed(id), onPointerLeave: () => setPointed(null), onFocus: () => setPointed(id), onBlur: () => setPointed(null) });

  const doorList = (d: ListedDoor) => (
    <div className="wz-doors-list" data-door-list={d} role="group" aria-label={t('doorCount').replace('{door}', t(WORD[d])).replace('{n}', String(DOOR_LISTS[d].length))}>
      {note ? (
        <div className="wz-doors-noteview" data-door-noteview="">
          <button type="button" className="wz-doors-back" data-door-back="" data-door-nav="" onClick={() => { wanted.current = `[data-door-note="${note}"]`; setNote(null); }}>‹ {t('doorBack')}</button>
          <div className="wz-doors-note-name">{nameOf(note)}</div>
          <p className="wz-doors-note"><NoteBody note={PRESET_NOTES[note]} /></p>
        </div>
      ) : (
        <>
          {DOOR_LISTS[d].map((id) => (
            <div className="wz-door-row" key={id}>
              <button type="button" className="wz-door-pick" data-door-preset={id} data-door-nav="" onClick={() => make('preset', id)} {...pointing(id)}>
                <span className="wz-door-pick-name">{nameOf(id)}</span>
                <span className="wz-door-pick-size">{size(id)}</span>
              </button>
              {PRESET_NOTES[id] && <button type="button" className="wz-door-why" data-door-note={id} aria-label={t('reorgPreNoteLabel').replace('{name}', nameOf(id))} onClick={() => { setNote(id); setPointed(null); wanted.current = '[data-door-back]'; }}>?</button>}
              <span className="wz-door-mark" data-door-mark="" aria-hidden="true" />
            </div>
          ))}
          <button type="button" className="wz-door-more" data-door-more={d} data-door-nav="" onClick={() => openMore(DOOR_FAMILY[d])}>{t(MORE_WORD[d])}</button>
        </>
      )}
    </div>
  );

  const kindWord = (k: SearchKind) => (k === 'structure' ? t('doorTickPlan') : k === 'deck' ? t('doorTickBoard') : '');
  const row = (x: LibraryItem, found: boolean) => {
    const extra = [kindWord(x.kind), found && x.family ? t(FAMILY_WORD[x.family]) : '', !found && x.kind === 'preset' ? size(x.id) : ''].filter(Boolean).join(' · ');
    const key = `${x.kind}:${x.id}`;
    return (
      <button key={key} type="button" className="wz-door-pick wz-more-row" data-door-nav="" {...(found ? { 'data-more-result': key } : { 'data-more-item': key })} onClick={() => make(x.kind, x.id)} {...(x.kind === 'preset' ? pointing(x.id) : {})}>
        <span className="wz-door-pick-name">{x.name}</span>
        {extra && <span className="wz-door-pick-size">{extra}</span>}
      </button>
    );
  };
  const more = () => {
    const found = searchLibrary(items, query);
    const recent = recentUsed().flatMap((u) => items.filter((x) => x.kind === u.kind && x.id === u.id));
    return (
      <div className="wz-more" data-more="">
        <input type="search" className="wz-more-search" data-more-search="" data-door-nav="" value={query} placeholder={t('doorSearch')} aria-label={t('doorSearch')} onChange={(e) => setQuery(e.target.value)} />
        <div className="wz-more-count" role="status">{query.trim() ? t(found.length === 1 ? 'doorFoundOne' : 'doorFoundMany').replace('{n}', String(found.length)) : ''}</div>
        {query.trim() ? <div className="wz-more-group">{found.map((x) => row(x, true))}</div> : (
          <>
            {recent.length > 0 && (
              <div className="wz-more-group" data-more-recent="" role="group" aria-label={t('doorRecent')}>
                <div className="wz-more-head">{t('doorRecent')}</div>
                {recent.map((x) => row(x, false))}
              </div>
            )}
            {familyOrder(theme).map((f) => {
              const here = items.filter((x) => x.family === f);
              if (!here.length) return null;
              const isOpen = family === f;
              return (
                <div key={f} className="wz-more-family">
                  <button type="button" className="wz-more-fam" data-family={f} data-door-nav="" aria-expanded={isOpen ? 'true' : 'false'} onClick={() => { setFamily(isOpen ? null : f); setAll(false); }}>
                    <span>{t(FAMILY_WORD[f])}</span><span className="wz-more-fold" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                  </button>
                  {isOpen && (
                    <div className="wz-more-group" role="group" aria-label={t(FAMILY_WORD[f])}>
                      {(all ? here : here.slice(0, SHOWN_IN_FAMILY)).map((x) => row(x, false))}
                      {!all && here.length > SHOWN_IN_FAMILY && <button type="button" className="wz-door-more" data-family-all="" data-door-nav="" onClick={() => { const next = here[SHOWN_IN_FAMILY]; wanted.current = `.wz-more-family [data-more-item="${next.kind}:${next.id}"]`; setAll(true); }}>{t('doorAll').replace('{n}', String(here.length))}</button>}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
    );
  };

  return (
    <>
      <section ref={root} className="wz-doors" data-reorg-group="new" data-new-doors="" data-still={still ? '' : undefined} aria-label={t('reorgNewDocHeading')} onKeyDown={onKeyDown}>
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
      </section>
      <div className="wz-doors-foot" data-doors-foot="">
        {ticksHaveAJob() && (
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
        )}
        <button type="button" className="wz-doors-board" data-new-kind="board" onClick={onBoard}><span aria-hidden="true">+</span> {t('reorgNewBoard')}</button>
      </div>
    </>
  );
}
