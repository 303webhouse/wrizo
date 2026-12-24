import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Ref } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { FORMS_GROUPS, cardRange, coverTermKey } from '../decks/formCounts';
import type { DeckDefinition, DeckRoom } from '../decks/types';
import type { VisualRow } from '../decks/visual';
import { PresetNoteButton } from '../reorg/PresetNote';
import { STRUCTURE_NOTES, type PresetNote } from '../reorg/presetNotes';
import { CardMap, deckMap, visualMap } from './CardMap';
import { DoorArt } from '../reorg/doors/doorArt';
import { searchWordsOf, VISUAL_SEARCH, PEOPLE_SEARCH, PLACES_SEARCH, WORLD_SEARCH } from '../reorg/searchWords';
import type { KindsRow } from '../decks/people';

// A BOARD'S PRESETS (PRESETS-B; Fable, Dec 4, 5:05 pm, on Nick's "less overwhelming and 'listy'"): a search field, a few doors (the New list's own cards, art and order, as far as they fit a Board), and the open door's presets as cards.
// One door open at a time and the others stay in view; the Guide is a door. The same structure in every theme; only the dress differs (styles/26-new-doors.css for the doors, styles/38-board-presets.css for the rest).
// Nothing here writes or deals: a press goes to the host (components/DeckWizard.tsx).
// "IT MAKES": resting on a deck's card (or reaching it by keyboard) shows the Cards it deals, in a plate laid BESIDE the card over the panel, so nothing in the grid moves. It names the same deal the card's map draws.
// THE KEYS: arrows walk the doors and then the cards, Enter presses, Esc shuts the search, then the open door, then the panel.
// IN THE BOARDS TAB (`embedded`; Fable, Dec 4, 8:32 pm) the same panel stands in the pop-out, doors three across. Beside her Board it hears the keys only while focus is inside it.

export type BoardDoor = 'story' | 'script' | 'paper' | 'work' | 'visual';
type Door = BoardDoor | 'guide';

// which of the deck groups (decks/formCounts.ts) stand behind each door, and the small heading where a door holds two
export const DOOR_ROOMS: Readonly<Record<Exclude<BoardDoor, 'visual'>, readonly DeckRoom[]>> = {
  story: ['fiction', 'speculative', 'every'], script: ['screen'], paper: ['academy'], work: ['business', 'newsroom'],
};
const ROOM_HEAD: Partial<Record<DeckRoom, DeskTermId>> = { business: 'deckRoomBusiness', newsroom: 'deckRoomNewsroom' };
const WORD: Record<Door, DeskTermId> = { story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', visual: 'visualHeading', guide: 'guideRow' };
const HINT: Record<Door, DeskTermId> = { story: 'doorHintStory', script: 'doorHintScript', paper: 'doorHintPaper', work: 'doorHintWork', visual: 'boardPresetsVisualHint', guide: 'doorHintGuide' };
// the decks that have a note of their own: the Plan's, for the same structure (Fable, Dec 4, 6:26 pm). Hero's Journey has none, and none is invented for it
const DECK_NOTE: Readonly<Record<string, PresetNote | undefined>> = { 'story-circle': STRUCTURE_NOTES.circle };
const plain = (s: string) => s.toLowerCase().trim();
const two = (n: number) => String(n).padStart(2, '0');
const REST_MS = 220;   // how long the pointer rests on a card before its plate shows (the New list's own rest)

/** the titles of the Cards a deck deals with its default answers (the deal the card's map draws); none where it deals a Card per page she picks */
function itMakes(deck: DeckDefinition): string[] {
  if (deck.questions.some((q) => q.kind === 'pages')) return [];
  return deck.deal({}).map((c) => c.title).filter(Boolean);
}

function MakesPlate({ deck, anchor, theme }: { deck: DeckDefinition; anchor: DOMRect; theme: string }) {
  const { t } = useDeskLexicon();
  const box = useRef<HTMLDivElement>(null);
  // beside the card (right where it fits, else left), never taller than the window
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = `${anchor.right + 8 + w <= innerWidth - 8 ? anchor.right + 8 : Math.max(8, anchor.left - 8 - w)}px`;
    el.style.top = `${Math.max(8, Math.min(anchor.top, innerHeight - h - 8))}px`;
  }, [anchor, deck]);
  return createPortal(
    <div ref={box} className="wz-bp-plate" id="wz-bp-plate" data-it-makes={deck.id}>
      <span className="wz-plate">
        <span className="wz-plate-label">{t('doorItMakes')}</span>
        {itMakes(deck).map((name, i) => (
          <span className="wz-plate-part" key={`${i}-${name}`} data-chip={i % 4}>
            {theme === 'flux' && <span className="wz-plate-code" aria-hidden="true">{`[${two(i + 1)}]`}</span>}
            <span className="wz-plate-chip" aria-hidden="true" />
            <span className="wz-plate-part-name">{name}</span>
          </span>
        ))}
      </span>
    </div>,
    document.body,
  );
}

export interface BoardPresetsProps {
  /** step 4 S1: the group that stands first in its door (a World Board's World decks) */
  leadRoom?: DeckRoom;
  /** the open door: the host holds it, so Back from a Preset's question returns to it */
  door: BoardDoor | null;
  onDoor: (door: BoardDoor | null) => void;
  decks: readonly DeckDefinition[];
  visual?: readonly VisualRow[];
  /** People and Houses (decks/people.ts): the last card of the Story door; only a Board that can take it passes it */
  people?: KindsRow;
  /** Places, beside it */
  places?: KindsRow;
  /** Rules, Canon, Factions (decks/worldKinds.ts), after them */
  world?: readonly KindsRow[];
  /** absent = this door has no Guide (the new-project door) */
  onGuide?: () => void;
  guideRef?: Ref<HTMLButtonElement>;
  onPick: (deck: DeckDefinition) => void;
  onClose: () => void;
  /** inside a pop-out rather than a dialog of its own */
  embedded?: boolean;
  /** her saved Board presets (MY PRESETS): the host opens them */
  mine?: { count: number; open: () => void };
  /** save THIS Board as a preset of hers; the Board's own menu has it too, but only a right-click finds that one (Fable, Dec 10, 4:30 pm) */
  onSave?: () => void;
  /** NOMAD, picture 05 (Fable, Dec 17, 10:32 pm, item 3e): the foot - "‹ Board Menu" back one step, and how many Presets the open kind holds; only a host that passes it draws it */
  onBack?: () => void;
}

export function BoardPresets({ door: open, onDoor, decks, visual, people, places, world, onGuide, guideRef, onPick, onClose, embedded, leadRoom, mine, onSave, onBack }: BoardPresetsProps) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const flux = theme === 'flux';
  const [query, setQuery] = useState('');
  const [plate, setPlate] = useState<{ deck: DeckDefinition; anchor: DOMRect } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const resting = useRef<number | undefined>(undefined);
  const letGo = () => { window.clearTimeout(resting.current); resting.current = undefined; setPlate(null); };
  useEffect(() => () => window.clearTimeout(resting.current), []);
  const show = (deck: DeckDefinition, el: HTMLElement) => { if (itMakes(deck).length) setPlate({ deck, anchor: el.getBoundingClientRect() }); };
  const rest = (deck: DeckDefinition, el: HTMLElement) => {
    if (plate?.deck.id === deck.id) return;
    window.clearTimeout(resting.current);
    resting.current = window.setTimeout(() => show(deck, el), REST_MS);
  };

  // the pop-out is short: an opened door scrolls it just far enough to show its first card, and never past the doors. Only the pop-out's own list scrolls; nothing outside it is moved
  useEffect(() => {
    const el = root.current;
    if (!embedded || !el || !open) return;
    let list = el.parentElement;
    while (list && !/(auto|scroll)/.test(getComputedStyle(list).overflowY)) list = list.parentElement;
    const first = el.querySelector('.wz-bp-card');
    if (!list || !first) return;
    const room = list.getBoundingClientRect();
    const under = first.getBoundingClientRect().bottom - room.bottom;
    if (under > 0) list.scrollTop += Math.min(under, el.getBoundingClientRect().top - room.top);
  }, [embedded, open]);

  // the keys are heard on the document (the panel may be open with nothing in it focused); the Guide and an open "?" note keep their own
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    const el = root.current;
    if (!el || document.querySelector('.help-panel')) return;
    const at = document.activeElement as HTMLElement | null;
    if (embedded && !el.contains(at)) return;   // beside her Board, her keys are hers
    const take = () => { e.preventDefault(); e.stopPropagation(); };
    const doorEls = [...el.querySelectorAll<HTMLElement>('[data-door]')];
    const cardEls = [...el.querySelectorAll<HTMLElement>('.wz-bp-card')];
    const search = el.querySelector<HTMLElement>('[data-bp-search]');
    if (e.key === 'Escape') {
      if (el.querySelector('.wz-drawer-note-btn[aria-expanded="true"]')) return;
      if (embedded && !query && !open) return;   // nothing of this panel's to shut: the pop-out's own Esc
      take();
      letGo();
      if (query) setQuery('');
      // with the foot drawn (Nomad's tabs, picture 05) a kind is always open, so Esc closes the panel, as its foot says
      else if (open && !onBack) { doorEls.find((d) => d.getAttribute('data-door') === open)?.focus(); onDoor(null); }
      else onClose();
      return;
    }
    if (!e.key.startsWith('Arrow') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (at === search && e.key !== 'ArrowDown') return;   // the search field's own
    const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    let next: HTMLElement | null | undefined;
    const atDoor = doorEls.indexOf(at as HTMLElement);
    const item = at && el.contains(at) ? at.closest('.wz-bp-item') : null;
    const onCard = item ? cardEls.findIndex((c) => item.contains(c)) : -1;
    if (atDoor >= 0) {
      if (e.key === 'ArrowDown') next = cardEls[0];
      else if (e.key === 'ArrowUp') next = search;
      else next = doorEls[atDoor + (back ? -1 : 1)];
    } else if (onCard >= 0) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') next = cardEls[onCard + (back ? -1 : 1)];
      else {
        // the nearest card in the next row that way, by place
        const from = cardEls[onCard].getBoundingClientRect();
        const rows = cardEls.map((c) => ({ c, r: c.getBoundingClientRect() })).filter(({ r }) => (back ? r.top < from.top - 4 : r.top > from.top + 4));
        const near = Math.min(...rows.map(({ r }) => Math.abs(r.top - from.top)));
        next = rows.filter(({ r }) => Math.abs(r.top - from.top) <= near + 4).sort((a, b) => Math.abs(a.r.left - from.left) - Math.abs(b.r.left - from.left))[0]?.c;
        if (!next && back) next = doorEls.find((d) => d.getAttribute('data-door') === open) ?? search;
      }
    } else next = doorEls[0];
    take();
    next?.focus();
    next?.scrollIntoView({ block: 'nearest' });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keys.current(e);
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);

  const inRooms = (rooms: readonly DeckRoom[]) => rooms.flatMap((room) => (FORMS_GROUPS.find((g) => g.room === room)?.decks ?? []).map((id) => decks.find((d) => d.id === id)).filter((d): d is DeckDefinition => !!d));
  // a Board's kind may put one of the Story door's groups first (step 4 S1)
  const roomsOf = (door: Exclude<BoardDoor, 'visual'>) => (leadRoom && DOOR_ROOMS[door].includes(leadRoom) ? [leadRoom, ...DOOR_ROOMS[door].filter((r) => r !== leadRoom)] : DOOR_ROOMS[door]);
  const behind = (door: BoardDoor) => (door === 'visual' ? (visual ?? []) : inRooms(roomsOf(door)));
  const doors: Door[] = [
    ...(['story', 'script', 'paper', 'work'] as const).filter((d) => behind(d).length > 0),
    ...(visual ? ['visual' as const] : []),
    ...(onGuide ? ['guide' as const] : []),
  ];

  const makes = (deck: DeckDefinition) => {
    const range = cardRange(deck);
    if (!range) return t('boardPresetsMakesPages');
    const [a, b] = range;
    return a === b ? t('boardPresetsMakes').replace('{n}', String(a)) : t('boardPresetsMakesRange').replace('{a}', String(a)).replace('{b}', String(b));
  };

  const deckCard = (deck: DeckDefinition) => {
    const note = DECK_NOTE[deck.id];
    return (
      <div className={note ? 'wz-bp-item wz-bp-item--noted' : 'wz-bp-item'} key={deck.id}>
        <button type="button" className="wz-bp-card" data-deck-id={deck.id} onClick={() => { letGo(); onPick(deck); }} aria-describedby={plate?.deck.id === deck.id ? 'wz-bp-plate' : undefined}
          onPointerMove={(e) => { if (e.pointerType !== 'touch') rest(deck, e.currentTarget); }} onPointerLeave={letGo}
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { window.clearTimeout(resting.current); show(deck, e.currentTarget); } }} onBlur={letGo}>
          <span className="wz-bp-head">
            <CardMap shape={deckMap(deck)} />
            <span className="wz-bp-name">{t(deck.nameTerm)}</span>
          </span>
          <span className="wz-bp-line">{t(coverTermKey(deck.id) as DeskTermId)}</span>
          <span className="wz-bp-makes">{makes(deck)}</span>
        </button>
        {note && <PresetNoteButton id={deck.id} name={t(deck.nameTerm)} note={note} />}
      </div>
    );
  };
  const visualCard = (v: VisualRow) => (
    <div className="wz-bp-item wz-bp-item--noted wz-visual-row" key={v.id}>
      <button type="button" className="wz-bp-card" data-visual-id={v.id} onClick={() => onPick(v)}>
        <span className="wz-bp-head"><CardMap shape={visualMap(v, t)} /><span className="wz-bp-name wz-visual-name">{t(v.nameTerm)}</span></span>
        <span className="wz-bp-line">{t(v.note.line)}</span>
        <span className="wz-bp-makes wz-visual-makes">{t(v.makesTerm)}</span>
      </button>
      <PresetNoteButton id={v.id} name={t(v.nameTerm)} note={v.note} />
    </div>
  );

  const peopleCard = (p: KindsRow) => (
    <div className="wz-bp-item" key={p.id}>
      <button type="button" className="wz-bp-card" data-kinds-preset={p.id} onClick={() => { letGo(); onPick(p); }}>
        <span className="wz-bp-head"><CardMap shape={p.map} /><span className="wz-bp-name">{t(p.nameTerm)}</span></span>
        <span className="wz-bp-line">{t(p.lineTerm)}</span>
        <span className="wz-bp-makes">{t(p.makesTerm)}</span>
      </button>
    </div>
  );

  const q = plain(query);
  const found = () => {
    const hit = (name: string, line: string, words: readonly string[]) => plain(name).includes(q) || plain(line).includes(q) || words.some((w) => w.includes(q));
    const d = inRooms(['fiction', 'speculative', 'screen', 'academy', 'business', 'newsroom', 'every']).filter((x) => hit(t(x.nameTerm), t(coverTermKey(x.id) as DeskTermId), searchWordsOf('deck', x.id)));
    const v = (visual ?? []).filter((x) => hit(t(x.nameTerm), t(x.note.line), VISUAL_SEARCH[x.id] ?? []));
    const k = [people, places, ...(world ?? [])].filter((r): r is KindsRow => !!r && hit(t(r.nameTerm), t(r.lineTerm), WORLD_SEARCH[r.id] ?? (r.id === 'places' ? PLACES_SEARCH : PEOPLE_SEARCH)));
    return { d, v, k };
  };
  const hits = q ? found() : null;
  const hitCount = hits ? hits.d.length + hits.v.length + hits.k.length : 0;
  // how many cards stand behind a door: the Story door holds People and Houses too, where it is offered
  const countOf = (door: BoardDoor) => behind(door).length + (door === 'story' ? (people ? 1 : 0) + (places ? 1 : 0) + (world?.length ?? 0) : 0);

  const doorCards = (door: BoardDoor) => {
    if (door === 'visual') return <div className="wz-bp-grid">{(visual ?? []).map(visualCard)}</div>;
    const rooms = roomsOf(door);
    return (
      <>
        {rooms.map((room) => {
          const list = inRooms(door === 'story' ? rooms : [room]);
          if (door === 'story' && room !== rooms[0]) return null;   // Story reads as one set
          if (!list.length) return null;
          const head = ROOM_HEAD[room];
          return (
            <div className="wz-bp-set" key={room}>
              {head && <div className="wz-bp-kicker">{t(head)}</div>}
              <div className="wz-bp-grid">{list.map(deckCard)}{door === 'story' && people ? peopleCard(people) : null}{door === 'story' && places ? peopleCard(places) : null}{door === 'story' ? world?.map(peopleCard) : null}</div>
            </div>
          );
        })}
      </>
    );
  };

  return (
    <div ref={root} className={embedded ? 'wz-doors wz-bp wz-bp--tab' : 'wz-doors wz-bp'} data-board-presets="">
      <input type="search" className="wz-more-search wz-bp-search" data-bp-search="" value={query} placeholder={t('boardPresetsSearch')} aria-label={t('boardPresetsSearch')} onChange={(e) => { letGo(); setQuery(e.target.value); }} />
      <div className="wz-doors-grid wz-bp-doors">
        {doors.map((d, i) => (
          <button key={d} type="button" ref={d === 'guide' ? guideRef : undefined} className={d === 'guide' ? 'wz-door wz-bp-guide' : 'wz-door'} data-door={d} data-preset={d === 'guide' ? 'help-me-choose' : undefined}
            aria-expanded={d === 'guide' ? undefined : open === d && !q ? 'true' : 'false'}
            onClick={() => { letGo(); if (d === 'guide') { onGuide?.(); return; } setQuery(''); onDoor(open === d && !q && !onBack ? null : d); }}>
            {flux && <span className="wz-door-bar"><span className="wz-door-tag" aria-hidden="true">{t(WORD[d])}</span><span className="wz-door-channel" aria-hidden="true">{t('doorChannel').replace('{n}', two(i + 1))}</span></span>}
            {d === 'visual'
              ? <svg className={theme === 'plateau' ? 'wz-door-art wz-door-art--arbor' : 'wz-door-art wz-door-art--icon'} data-door-art="visual" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 4.5 H20.5 V19.5 H3.5 Z" vectorEffect="non-scaling-stroke" /></svg>
              : <DoorArt door={d} theme={theme} />}
            <span className="wz-door-word">{t(WORD[d])}</span>
            <span className="wz-door-hint">{flux && d !== 'guide' ? t('boardPresetsCount').replace('{n}', two(countOf(d))) : t(d === 'guide' && !flux ? 'boardPresetsGuideHint' : HINT[d])}</span>
          </button>
        ))}
      </div>
      {(mine || onSave) && (
        <div className="wz-bp-own">
          {mine && (
            <button type="button" className="wz-doors-more wz-doors-mine wz-bp-mine" data-bp-mine="" onClick={() => { letGo(); mine.open(); }}>
              <span>{t('myPresets')}</span><span data-mine-count="">{mine.count}</span>
            </button>
          )}
          {onSave && (
            <button type="button" className="wz-doors-more wz-bp-mine" data-bp-save="" onClick={() => { letGo(); onSave(); }}>
              <span>{t('myPresetSave')}</span>
            </button>
          )}
        </div>
      )}
      <div className="wz-bp-cards" data-bp-cards={q ? 'found' : open ?? ''} onScroll={letGo}>
        {hits ? (
          <>
            <div className="wz-more-count" role="status">{t(hitCount === 1 ? 'doorFoundOne' : 'doorFoundMany').replace('{n}', String(hitCount))}</div>
            <div className="wz-bp-grid">{hits.d.map(deckCard)}{hits.v.map(visualCard)}{hits.k.map(peopleCard)}</div>
          </>
        ) : open ? doorCards(open) : null}
      </div>
      {onBack && (() => {
        const n = hits ? hitCount : open ? countOf(open) : 0;
        return (
          <div className="wz-bp-foot" data-bp-foot="">
            <button type="button" className="wz-bp-back" data-bp-back="" onClick={() => { letGo(); onBack(); }}><span aria-hidden="true">‹ </span>{t('boardPresetsBack')}</button>
            <span className="wz-bp-foot-count">{t(n === 1 ? 'boardPresetsFootOne' : 'boardPresetsFoot').replace('{n}', String(n))}</span>
          </div>
        );
      })()}
      {plate && <MakesPlate deck={plate.deck} anchor={plate.anchor} theme={theme} />}
    </div>
  );
}
