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
import { useAim } from './aim';
import '../../styles/69-new-window.css';
import '../../styles/80-preset-gallery.css';
import { nameRead } from '../../store/plainQuotes';
import { visualMap } from '../../components/CardMap';
import type { CardMapShape } from '../../decks/cardMap';
import { PresetPicture, SmallMap, usePictured, type Pictured } from '../../components/PresetPicture';
import { NEEDS, NEED_FIRST } from './needs';

const DOORS: readonly { id: BoardDoor; word: DeskTermId }[] = [{ id: 'story', word: 'doorStory' }, { id: 'script', word: 'doorScript' }, { id: 'paper', word: 'doorPaper' }, { id: 'work', word: 'doorWork' }, { id: 'visual', word: 'visualHeading' }];
type Item = { pic?: Pictured | null; map?: CardMapShape; id: string; name: string; hook: 'data-deck-id' | 'data-visual-id' | 'data-kinds-preset'; door: BoardDoor; lead?: boolean; tip?: string; said: string; words: readonly string[]; note?: PresetNote };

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
  // while it is open the keyboard is in it: a dialog it came back from gives the focus back to what stood behind them both, and her next letters went there (FIX, Jan 1)
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const keep = (e: FocusEvent) => { const el = root.current, to = e.target as HTMLElement | null; if (!el || !to?.closest) return; if (el.contains(to)) last.current = to; else if (!to.closest('[role="dialog"], [data-preset-note]')) (last.current?.isConnected ? last.current : el.querySelector<HTMLElement>('[data-new-search]'))?.focus(); };
    document.addEventListener('focusin', keep); return () => document.removeEventListener('focusin', keep);
  }, []);

  const pictures = usePictured(board.decks);
  const items: Item[] = [
    ...DOORS.flatMap(({ id: door }) => (door === 'visual' ? [] : DOOR_ROOMS[door].flatMap((room) => (FORMS_GROUPS.find((g) => g.room === room)?.decks ?? [])
      .flatMap((deckId) => board.decks.filter((d) => d.id === deckId))
      .map((d): Item => {
        const makes = itMakes(d);
        return { pic: pictures.get(d.id), id: d.id, name: t(d.nameTerm), hook: 'data-deck-id', door, lead: room === board.leadRoom, tip: makes.length ? `${t('doorItMakes')}: ${makes.join(' · ')}` : t('boardPresetsMakesPages'),
          said: t(coverTermKey(d.id) as DeskTermId), words: searchWordsOf('deck', d.id), note: DECK_NOTE[d.id] };
      })))),
    ...board.kinds.map((r): Item => ({ map: r.map, id: r.id, name: t(r.nameTerm), hook: 'data-kinds-preset', door: 'story', tip: t(r.makesTerm), said: t(r.lineTerm), words: WORLD_SEARCH[r.id] ?? (r.id === 'places' ? PLACES_SEARCH : PEOPLE_SEARCH) })),
    ...(board.visual ?? []).map((v): Item => ({ map: visualMap(v, t), id: v.id, name: t(v.nameTerm), hook: 'data-visual-id', door: 'visual', tip: t(v.makesTerm), said: t(v.note.line), words: [...(VISUAL_SEARCH[v.id] ?? []), t(v.makesTerm).toLowerCase()], note: v.note })),
  ];
  const q = nameRead(query).trim();
  const byName = (a: Item, b: Item) => Number(!!b.lead) - Number(!!a.lead) || a.name.localeCompare(b.name);
  const found = q ? items.filter((x) => nameRead(x.name).includes(q) || nameRead(x.said).includes(q) || x.words.some((w) => nameRead(w).includes(q))).sort(byName) : [];
  // the gallery's parts, each named for where she stands (needs.ts); what none of them names stands last, so no preset can be lost
  const parts = [...NEEDS.map((n) => ({ n, rows: n.of.flatMap((x) => items.filter((y) => y.id === x)) })), { n: { id: 'else', word: 'needElse' as DeskTermId, line: 'needElseLine' as DeskTermId, of: [] as readonly string[] }, rows: items.filter((x) => !NEEDS.some((n) => n.of.includes(x.id))) }].filter((x) => x.rows.length);
  const lead = NEED_FIRST[board.firstDoor ?? ''] ?? parts[0]?.n.id;
  const recent = q ? [] : recentUsed().flatMap((u) => (u.kind === 'deck' ? items.filter((x) => x.id === u.id) : []));
  // THE ONE SHE POINTS AT, or comes to with the keys, stands large at the right; until then the first of the part the window opens at
  const [seen, setSeen] = useState<string | null>(null), [part, setPart] = useState(lead), aim = useAim<string>(setSeen);
  const shown = (q ? found.find((x) => x.id === seen) ?? found[0] : items.find((x) => x.id === seen)) ?? parts.find((p) => p.n.id === lead)?.rows[0] ?? items[0];
  const list = useRef<HTMLDivElement>(null);
  const goTo = (need: string) => { setPart(need); const el = list.current?.querySelector<HTMLElement>(`[data-need="${need}"]`); if (el && list.current) list.current.scrollTop = el.offsetTop - 22; const first = parts.find((p) => p.n.id === need)?.rows[0]; if (first) setSeen(first.id); };
  useEffect(() => { if (lead && lead !== parts[0]?.n.id) goTo(lead); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => { const box = list.current; if (!box) return; const top = box.scrollTop + 60; let now = parts[0]?.n.id; box.querySelectorAll<HTMLElement>('[data-need]').forEach((el) => { if (el.offsetTop <= top) now = el.dataset.need!; }); if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) now = parts[parts.length - 1]?.n.id; setPart(now); };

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
  const start = (x: Item) => made(() => { rememberUsed({ kind: 'deck', id: x.id }); board.onPick(x.id); });
  const picture = (x: Item, full?: boolean) => (x.pic ? <PresetPicture of={x.pic} full={full} /> : x.map ? <SmallMap of={x.map} /> : null);
  const tile = (x: Item, key: string) => (
    <li key={key} className="wz-pg-cell">
      <button type="button" className="wz-pg-tile" data-shown={shown?.id === x.id ? '' : undefined} {...{ [x.hook]: x.id }} title={x.tip} onPointerEnter={(e) => aim.enter(e, x.id)} onPointerLeave={aim.leave} onFocus={() => setSeen(x.id)} onClick={() => start(x)}>
        {picture(x)}<b>{x.name}</b><span>{x.said}</span>
      </button>
    </li>
  );
  const asks = shown?.pic?.asks.filter(Boolean) ?? [];

  return createPortal(
    <div className="wz-new-over" onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) closeNew(); }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div ref={root} className="wz-new" role="dialog" aria-modal="true" aria-label={t('nwEvery')} data-new-window="" data-view="board" onKeyDown={onKey}>
        <div className="wz-new-head">
          <h2>{t('nwEvery')}</h2>
          {board.onGuide && <button type="button" className="wz-new-every-btn" data-preset="help-me-choose" onClick={() => made(board.onGuide!)}>{t('nwNotSure')}</button>}
          <button type="button" className="wz-new-x" aria-label={t('nwClose')} title={t('nwClose')} data-new-close="" onClick={closeNew}>×</button>
        </div>
        <div className="wz-pg" data-board-presets="" onPointerMove={aim.onMove}>
          <nav className="wz-pg-needs" aria-label={t('needsHead')}>
            <input type="search" className="wz-new-search" data-new-search="" data-bp-search="" value={query} placeholder={t('nwSearch')} aria-label={t('nwSearch')} onChange={(e) => { setQuery(e.target.value); setSeen(null); if (list.current) list.current.scrollTop = 0; }} />
            {!q && parts.map(({ n }) => (
              <button key={n.id} type="button" className="wz-pg-need" data-need-door={n.id} aria-current={part === n.id ? 'true' : undefined} onClick={() => goTo(n.id)}><b>{t(n.word)}</b><span>{t(n.line)}</span></button>
            ))}
            {!q && (board.mine || board.onSave) && (
              <div className="wz-pg-mine">
                {board.mine && <button type="button" className="wz-new-link" data-bp-mine="" onClick={() => made(board.mine!.open)}>{t('myPresets')}{board.mine.count > 0 && <span data-mine-count=""> {board.mine.count}</span>}</button>}
                {board.onSave && <button type="button" className="wz-new-link" data-bp-save="" onClick={() => made(board.onSave!)}>{t('myPresetSave')}</button>}
              </div>
            )}
          </nav>
          <div ref={list} className="wz-pg-list" data-new-found="" onScroll={q ? undefined : onScroll}>
            {q ? (
              <section><ul className="wz-pg-tiles">{found.map((x) => tile(x, x.id))}</ul>{!found.length && <p className="wz-new-none">{t('nwNothing')}</p>}</section>
            ) : (<>
              {recent.length > 0 && <section data-new-recent=""><h3>{t('doorRecent')}</h3><ul className="wz-pg-tiles">{recent.map((x) => tile(x, `recent-${x.id}`))}</ul></section>}
              {parts.map(({ n, rows }) => <section key={n.id} data-need={n.id} data-new-group={n.id}><h3>{t(n.word)}</h3><ul className="wz-pg-tiles">{rows.map((x) => tile(x, x.id))}</ul></section>)}
            </>)}
          </div>
          {shown && (
            <aside className="wz-pg-look" data-preset-look={shown.id} aria-live="polite">
              <div className="wz-pg-big">{picture(shown, true)}</div>
              <h3>{shown.name}</h3>
              <p>{shown.said}</p>
              {asks.length > 0 ? (
                <div className="wz-pg-asks">
                  <h4>{t(asks.length === 1 ? 'needAsksOne' : 'needAsks').replace('{n}', String(asks.length))}</h4>
                  <ol>{[...new Set(asks)].slice(0, 3).map((a) => <li key={a}>{a}</li>)}</ol>
                </div>
              ) : shown.tip ? <div className="wz-pg-asks"><h4>{shown.tip}</h4></div> : null}
              <div className="wz-pg-go">
                <button type="button" className="wz-pg-start" data-preset-start="" onClick={() => start(shown)}>{t('needGo')}</button>
                {shown.note && <PresetNoteButton id={shown.id} name={shown.name} note={shown.note} />}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
