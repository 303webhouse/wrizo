import { useState } from 'react';
import type { Ref } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { FORMS_GROUPS, cardRange, coverTermKey } from '../decks/formCounts';
import type { DeckDefinition, DeckRoom } from '../decks/types';
import type { VisualRow } from '../decks/visual';
import { PresetNoteButton } from '../reorg/PresetNote';
import { DoorArt } from '../reorg/doors/doorArt';
import { ShapeMark, type MarkName } from '../reorg/doors/shapeMarks';
import { searchWordsOf, VISUAL_SEARCH } from '../reorg/searchWords';

// A BOARD'S PRESETS (PRESETS-B; Fable, Dec 4, 5:05 pm, on Nick's "less overwhelming and 'listy'"): a search field, a few doors (the New list's own cards, art and order, as far as they fit a Board), and the open door's presets as cards.
// One door open at a time and the others stay in view; the Guide is a door. The same structure in every theme; only the dress differs (styles/26-new-doors.css for the doors, styles/38-board-presets.css for the rest).
// Nothing here writes or deals: a press goes to the host (components/DeckWizard.tsx).

export type BoardDoor = 'story' | 'script' | 'paper' | 'work' | 'visual';
type Door = BoardDoor | 'guide';

// which of the deck groups (decks/formCounts.ts) stand behind each door, and the small heading where a door holds two
const DOOR_ROOMS: Readonly<Record<Exclude<BoardDoor, 'visual'>, readonly DeckRoom[]>> = {
  story: ['fiction', 'speculative', 'every'], script: ['screen'], paper: ['academy'], work: ['business', 'newsroom'],
};
const ROOM_HEAD: Partial<Record<DeckRoom, DeskTermId>> = { business: 'deckRoomBusiness', newsroom: 'deckRoomNewsroom' };
const WORD: Record<Door, DeskTermId> = { story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', visual: 'visualHeading', guide: 'guideRow' };
const HINT: Record<Door, DeskTermId> = { story: 'doorHintStory', script: 'doorHintScript', paper: 'doorHintPaper', work: 'doorHintWork', visual: 'boardPresetsVisualHint', guide: 'doorHintGuide' };
// a deck with a drawn shape mark; the rest show none, and no hole
const DECK_MARK: Readonly<Record<string, MarkName>> = { 'three-act': 'threeAct', 'hero-journey': 'hero', 'story-circle': 'storyCircle' };
const plain = (s: string) => s.toLowerCase().trim();
const two = (n: number) => String(n).padStart(2, '0');

export interface BoardPresetsProps {
  decks: readonly DeckDefinition[];
  visual?: readonly VisualRow[];
  /** absent = this door has no Guide (the new-project door) */
  onGuide?: () => void;
  guideRef?: Ref<HTMLButtonElement>;
  onPick: (deck: DeckDefinition) => void;
}

export function BoardPresets({ decks, visual, onGuide, guideRef, onPick }: BoardPresetsProps) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const flux = theme === 'flux';
  const [open, setOpen] = useState<BoardDoor | null>(null);
  const [query, setQuery] = useState('');

  const inRooms = (rooms: readonly DeckRoom[]) => rooms.flatMap((room) => (FORMS_GROUPS.find((g) => g.room === room)?.decks ?? []).map((id) => decks.find((d) => d.id === id)).filter((d): d is DeckDefinition => !!d));
  const behind = (door: BoardDoor) => (door === 'visual' ? (visual ?? []) : inRooms(DOOR_ROOMS[door]));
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
    const mark = DECK_MARK[deck.id];
    return (
      <div className="wz-bp-item" key={deck.id}>
        <button type="button" className="wz-bp-card" data-deck-id={deck.id} onClick={() => onPick(deck)}>
          <span className="wz-bp-head">
            {mark && <span className="wz-row-mark" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={16} /></span>}
            <span className="wz-bp-name">{t(deck.nameTerm)}</span>
          </span>
          <span className="wz-bp-line">{t(coverTermKey(deck.id) as DeskTermId)}</span>
          <span className="wz-bp-makes">{makes(deck)}</span>
        </button>
      </div>
    );
  };
  const visualCard = (v: VisualRow) => (
    <div className="wz-bp-item wz-visual-row" key={v.id}>
      <button type="button" className="wz-bp-card" data-visual-id={v.id} onClick={() => onPick(v)}>
        <span className="wz-bp-head"><span className="wz-bp-name wz-visual-name">{t(v.nameTerm)}</span></span>
        <span className="wz-bp-line">{t(v.note.line)}</span>
        <span className="wz-bp-makes wz-visual-makes">{t(v.makesTerm)}</span>
      </button>
      <PresetNoteButton id={v.id} name={t(v.nameTerm)} note={v.note} />
    </div>
  );

  const q = plain(query);
  const found = () => {
    const hit = (name: string, line: string, words: readonly string[]) => plain(name).includes(q) || plain(line).includes(q) || words.some((w) => w.includes(q));
    const d = inRooms(['fiction', 'speculative', 'screen', 'academy', 'business', 'newsroom', 'every']).filter((x) => hit(t(x.nameTerm), t(coverTermKey(x.id) as DeskTermId), searchWordsOf('deck', x.id)));
    const v = (visual ?? []).filter((x) => hit(t(x.nameTerm), t(x.note.line), VISUAL_SEARCH[x.id] ?? []));
    return { d, v };
  };
  const hits = q ? found() : null;

  const doorCards = (door: BoardDoor) => {
    if (door === 'visual') return <div className="wz-bp-grid">{(visual ?? []).map(visualCard)}</div>;
    const rooms = DOOR_ROOMS[door];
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
              <div className="wz-bp-grid">{list.map(deckCard)}</div>
            </div>
          );
        })}
      </>
    );
  };

  return (
    <div className="wz-doors wz-bp" data-board-presets="">
      <input type="search" className="wz-more-search wz-bp-search" data-bp-search="" value={query} placeholder={t('boardPresetsSearch')} aria-label={t('boardPresetsSearch')} onChange={(e) => setQuery(e.target.value)} />
      <div className="wz-doors-grid wz-bp-doors">
        {doors.map((d, i) => (
          <button key={d} type="button" ref={d === 'guide' ? guideRef : undefined} className={d === 'guide' ? 'wz-door wz-bp-guide' : 'wz-door'} data-door={d} data-preset={d === 'guide' ? 'help-me-choose' : undefined}
            aria-expanded={d === 'guide' ? undefined : open === d && !q ? 'true' : 'false'}
            onClick={() => { if (d === 'guide') { onGuide?.(); return; } setQuery(''); setOpen((o) => (o === d && !q ? null : d)); }}>
            {flux && <span className="wz-door-bar"><span className="wz-door-tag" aria-hidden="true">{t(WORD[d])}</span><span className="wz-door-channel" aria-hidden="true">{t('doorChannel').replace('{n}', two(i + 1))}</span></span>}
            {d === 'visual'
              ? <svg className={theme === 'plateau' ? 'wz-door-art wz-door-art--arbor' : 'wz-door-art wz-door-art--icon'} data-door-art="visual" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 4.5 H20.5 V19.5 H3.5 Z" vectorEffect="non-scaling-stroke" /></svg>
              : <DoorArt door={d} theme={theme} />}
            <span className="wz-door-word">{t(WORD[d])}</span>
            <span className="wz-door-hint">{flux && d !== 'guide' ? t('boardPresetsCount').replace('{n}', two(behind(d).length)) : t(HINT[d])}</span>
          </button>
        ))}
      </div>
      <div className="wz-bp-cards" data-bp-cards={q ? 'found' : open ?? ''}>
        {hits ? (
          <>
            <div className="wz-more-count" role="status">{t(hits.d.length + hits.v.length === 1 ? 'doorFoundOne' : 'doorFoundMany').replace('{n}', String(hits.d.length + hits.v.length))}</div>
            <div className="wz-bp-grid">{hits.d.map(deckCard)}{hits.v.map(visualCard)}</div>
          </>
        ) : open ? doorCards(open) : null}
      </div>
    </div>
  );
}
