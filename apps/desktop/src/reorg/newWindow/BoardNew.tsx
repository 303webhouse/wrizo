// A BOARD'S PRESETS IS NEW'S OWN EVERY PRESET (PRESETS-B; Fable, Dec 25, 7:49 am: "The star on a Board opens the old Presets window... It should be New's own Every Preset, showing what makes a Board,
// with Not Sure? for the Guide. One window for presets, everywhere"). Every door on a Board that offered a Preset asks for this (BoardEditor.tsx). Nothing here deals: a press goes back to the Board,
// which asks a preset's own questions (components/DeckWizard.tsx) and lays it down. The same keys as New's: Esc shuts it, Tab stays inside.
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { FORMS_GROUPS, coverTermKey } from '../../decks/formCounts';
import { DOOR_ROOMS } from '../../components/boardDoorRooms';
import { DECK_NOTE, itMakes, type BoardDoor } from '../../components/BoardPresets';
import { searchWordsOf, VISUAL_SEARCH, PEOPLE_SEARCH, PLACES_SEARCH, WORLD_SEARCH } from '../searchWords';
import { recentUsed, rememberUsed } from '../doors/doorMemory';
import { PresetNoteButton } from '../PresetNote';
import type { PresetNote } from '../presetNotes';
import { closeNew, type BoardAsk } from './newAsk';
import '../../styles/69-new-window.css';
import { nameRead } from '../../store/plainQuotes';

const DOORS: readonly { id: BoardDoor; word: DeskTermId }[] = [{ id: 'story', word: 'doorStory' }, { id: 'script', word: 'doorScript' }, { id: 'paper', word: 'doorPaper' }, { id: 'work', word: 'doorWork' }, { id: 'visual', word: 'visualHeading' }];
type Item = { id: string; name: string; hook: 'data-deck-id' | 'data-visual-id' | 'data-kinds-preset'; door: BoardDoor; lead?: boolean; tip?: string; said: string; words: readonly string[]; note?: PresetNote };

export function BoardNew({ board }: { board: BoardAsk }) {
  const { t } = useDeskLexicon();
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    // back from a Preset's first question or from the Guide, the keyboard is where she left it; opened afresh, in the search
    const left = board.back === 'help-me-choose' ? '[data-preset="help-me-choose"]' : board.back ? `[data-new-group] [data-deck-id="${board.back}"]` : null;
    ((left ? root.current?.querySelector<HTMLElement>(left) : null) ?? root.current?.querySelector<HTMLElement>('[data-new-search]'))?.focus();
    return () => { if (was?.isConnected) was.focus?.(); };
  }, []);

  const items: Item[] = [
    ...DOORS.flatMap(({ id: door }) => (door === 'visual' ? [] : DOOR_ROOMS[door].flatMap((room) => (FORMS_GROUPS.find((g) => g.room === room)?.decks ?? [])
      .flatMap((deckId) => board.decks.filter((d) => d.id === deckId))
      .map((d): Item => {
        const makes = itMakes(d);
        return { id: d.id, name: t(d.nameTerm), hook: 'data-deck-id', door, lead: room === board.leadRoom, tip: makes.length ? `${t('doorItMakes')}: ${makes.join(' · ')}` : t('boardPresetsMakesPages'),
          said: t(coverTermKey(d.id) as DeskTermId), words: searchWordsOf('deck', d.id), note: DECK_NOTE[d.id] };
      })))),
    ...board.kinds.map((r): Item => ({ id: r.id, name: t(r.nameTerm), hook: 'data-kinds-preset', door: 'story', tip: t(r.makesTerm), said: t(r.lineTerm), words: WORLD_SEARCH[r.id] ?? (r.id === 'places' ? PLACES_SEARCH : PEOPLE_SEARCH) })),
    ...(board.visual ?? []).map((v): Item => ({ id: v.id, name: t(v.nameTerm), hook: 'data-visual-id', door: 'visual', tip: t(v.makesTerm), said: t(v.note.line), words: [...(VISUAL_SEARCH[v.id] ?? []), t(v.makesTerm).toLowerCase()], note: v.note })),
  ];
  const q = nameRead(query).trim();
  const byName = (a: Item, b: Item) => Number(!!b.lead) - Number(!!a.lead) || a.name.localeCompare(b.name);
  const found = q ? items.filter((x) => nameRead(x.name).includes(q) || nameRead(x.said).includes(q) || x.words.some((w) => nameRead(w).includes(q))).sort(byName) : [];
  // what this Board's kind offers first stands first
  const groups = [...DOORS].sort((a, b) => Number(b.id === board.firstDoor) - Number(a.id === board.firstDoor)).map((g) => ({ g, rows: items.filter((x) => x.door === g.id).sort(byName) })).filter((x) => x.rows.length);
  const recent = q ? [] : recentUsed().flatMap((u) => (u.kind === 'deck' ? items.filter((x) => x.id === u.id) : []));

  // a press shuts the window first: it never stands over what it has made, nor over the question it leads to
  const made = (act: () => void) => { closeNew(); act(); };
  const onKey = (e: ReactKeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); closeNew(); return; }
    if (e.key !== 'Tab' || !root.current) return;
    const all = [...root.current.querySelectorAll<HTMLElement>('button, input, [tabindex="0"]')].filter((x) => !(x as HTMLButtonElement).disabled);
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0]?.focus(); }
  };
  const row = (x: Item, key: string) => (
    <li key={key}>
      <button type="button" {...{ [x.hook]: x.id }} title={x.tip} onClick={() => made(() => { rememberUsed({ kind: 'deck', id: x.id }); board.onPick(x.id); })}><span>{x.name}</span></button>
      {x.note && <PresetNoteButton id={x.id} name={x.name} note={x.note} />}
    </li>
  );

  return createPortal(
    <div className="wz-new-over" onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) closeNew(); }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div ref={root} className="wz-new" role="dialog" aria-modal="true" aria-label={t('nwEvery')} data-new-window="" data-view="board" onKeyDown={onKey}>
        <div className="wz-new-head">
          <h2>{t('nwEvery')}</h2>
          {board.onGuide && <button type="button" className="wz-new-every-btn" data-preset="help-me-choose" onClick={() => made(board.onGuide!)}>{t('nwNotSure')}</button>}
          <button type="button" className="wz-new-x" aria-label={t('nwClose')} title={t('nwClose')} data-new-close="" onClick={closeNew}>×</button>
        </div>
        <div className="wz-new-every" data-board-presets="">
          <input type="search" className="wz-new-search" data-new-search="" data-bp-search="" value={query} placeholder={t('nwSearch')} aria-label={t('nwSearch')} onChange={(e) => setQuery(e.target.value)} />
          {!q && (board.mine || board.onSave) && (
            <div className="wz-new-mine">
              {board.mine && <button type="button" className="wz-new-link" data-bp-mine="" onClick={() => made(board.mine!.open)}>{t('myPresets')}{board.mine.count > 0 && <span data-mine-count=""> {board.mine.count}</span>}</button>}
              {board.onSave && <button type="button" className="wz-new-link" data-bp-save="" onClick={() => made(board.onSave!)}>{t('myPresetSave')}</button>}
            </div>
          )}
          {recent.length > 0 && (
            <div className="wz-new-recent" data-new-recent="">
              <h3>{t('doorRecent')}</h3>
              <ul className="wz-new-found">{recent.map((x) => row(x, `recent-${x.id}`))}</ul>
            </div>
          )}
          {q ? (
            <ul className="wz-new-found" data-new-found="">
              {found.map((x) => row(x, x.id))}
              {!found.length && <li className="wz-new-none">{t('nwNothing')}</li>}
            </ul>
          ) : (
            <div className="wz-new-groups" data-new-found="">
              {groups.map(({ g, rows }) => (
                <section key={g.id} data-new-group={g.id}>
                  <h3>{t(g.word)}</h3>
                  <ul className="wz-new-found">{rows.map((x) => row(x, x.id))}</ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
