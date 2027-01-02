// FOLLOW A PERSON ACROSS HER MAP (MAPS; Fable, Dec 24, follow-a-person-brief-dec24.md). In the World room, with a person chosen, one mark on the Map's head: their road draws itself over the Map, stop by
// stop, in the Timeline's order. What counts as a stop is store/followRoad.ts's, which reads her Cards and writes nothing; so does this. Her Cards are read only once she has chosen a person, and again only
// when a Board of hers changes. While a road stands, another person's name pressed adds theirs; where one event speaks of two of them at one place, a double ring. Escape or the mark takes it all away.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { InkTip } from '../../../components/ink/InkTip';
import { landRecord } from '../../../store/boardLand';
import { liveBoxes } from '../../../store/boxTombstones';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { canFollow, followingOf, roadOf, type Following } from '../../../store/followRoad';
import { getJournalEntry } from '../../../store/persistence';
import { useTheme } from '../../../store/theme';
import type { WorldBoard } from '../../../store/worldRoom';
import { lookInForce } from '../looks/names';
import { FollowDoor } from './FollowDoor';
import { useLift } from './lift';
import { useLegDays } from './useLegDays';
import { sayDays } from '../howlong/way';
import { RoadLegs, RoadStops, stepsOf, type Drawing } from './RoadDrawing';
import { roadOnLand } from './roadOnLand';
import { useAtlasHere } from '../../atlas/here';
import { stand } from './standing';
import { stepAside, stepBack } from './stepAside';
import './follow.css';

const STEP_MS = 1100, STILL_MS = 1500;
const still = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** an element of the room's that may come and go (the Map's canvas, a list): watched, never made */
function useFound(root: HTMLElement | null, selector: string): HTMLElement | null {
  const [found, setFound] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!root) return undefined;
    const look = () => setFound(root.querySelector<HTMLElement>(selector));
    look();
    const watch = new MutationObserver(look);
    watch.observe(root, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [root, selector]);
  return found;
}

/** the canvas's size in its own points, her zoom, and whether its land is drawn by night. The zoom is read from what was set on it, never from where it has got to on the screen */
function useCanvas(canvas: HTMLElement | null): { w: number; h: number; s: number; night: boolean } {
  const [size, setSize] = useState({ w: 0, h: 0, s: 1, night: false });
  useEffect(() => {
    if (!canvas) return undefined;
    const read = () => {
      const w = canvas.offsetWidth, h = canvas.offsetHeight, s = Number(/scale\(\s*([\d.]+)/.exec(canvas.style.transform)?.[1] ?? 1) || 1;
      const night = !!canvas.querySelector('[data-map-land="night"]');
      setSize((was) => (was.w === w && was.h === h && was.s === s && was.night === night ? was : { w, h, s, night }));
    };
    read();
    const moved = new MutationObserver(read), sized = new ResizeObserver(read);
    moved.observe(canvas, { attributes: true, attributeFilter: ['style', 'data-map-land'], subtree: true });
    sized.observe(canvas);
    return () => { moved.disconnect(); sized.disconnect(); };
  }, [canvas]);
  return size;
}

interface Props {
  room: HTMLElement | null; boards: readonly WorldBoard[]; people: string | null; map: string | null; timeline: string | null;
  /** the person she last opened in the room, by their Card */ chosen: string | null;
  /** she came from a person's own screen asking for their road */ asked?: { board: string; card: string };
  /** a road begins: an open Card is put away, so that the Timeline shows */ onStart: () => void;
  /** Play begins: where one list stands at a time, the Timeline's comes forward, for its events are lit as the line goes (Fable, Jan 1) */ onPlay?: () => void;
}
export default function WorldFollow({ room, boards, people, map, timeline, chosen, asked, onStart, onPlay }: Props) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const [following, setFollowing] = useState<string[]>([]);
  const [play, setPlay] = useState<{ step: number; running: boolean } | null>(null);
  const [offShown, setOffShown] = useState(false);
  const wanted = chosen !== null || following.length > 0;
  const sig = wanted ? boards.map((b) => `${b.id}:${getJournalEntry(b.id)?.updatedAt ?? ''}`).join() : '';
  const f: Following | null = useMemo(() => (wanted && map && timeline ? followingOf({ boards, timeline, map, words: { event: t('eventKind'), when: t('eventFieldWhen') } }) : null), [sig, wanted, map, timeline]);   // eslint-disable-line react-hooks/exhaustive-deps
  const now = useRef({ f, running: false });
  now.current = { f, running: !!play?.running };
  const steps = useMemo(() => (f ? stepsOf(f, following) : []), [f, following]);

  const nameOf = (key: string): string => f?.names.get(key) ?? '';
  const chosenKey = f && chosen ? f.cards.get(`${people} ${chosen}`) ?? (asked?.card === chosen ? f.cards.get(`${asked.board} ${asked.card}`) : undefined) : undefined;
  const standing = following.length > 0;
  const offered = standing || (!!f && !!chosenKey && canFollow(roadOf(f, chosenKey)));
  const begin = (key: string) => { onStart(); setPlay(null); setFollowing([key]); };
  const end = () => { setFollowing([]); setPlay(null); setOffShown(false); };

  // she came from a person's own screen with their road asked for: it is drawn once the Cards are read
  const asking = useRef(!!asked);
  useEffect(() => {
    if (!asking.current || !f || !chosenKey) return;
    asking.current = false;
    if (canFollow(roadOf(f, chosenKey))) begin(chosenKey);
  }, [f, chosenKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  // while a road stands, another person's name pressed adds theirs or takes it away (their figure still opens their own screen)
  useEffect(() => {
    if (!room || !people || !standing) return undefined;
    const press = (e: Event) => {
      const target = e.target as Element, row = target.closest<HTMLElement>('[data-world-rows="people"] [data-world-card]');
      const held = now.current.f, key = row && held?.cards.get(`${people} ${row.dataset.worldCard}`);
      if (!held || !key || target.closest('.wz-world-portrait') || !canFollow(roadOf(held, key))) return;
      e.preventDefault();
      e.stopPropagation();
      setPlay(null);
      setFollowing((was) => (was.includes(key) ? was.filter((k) => k !== key) : [...was, key]));
    };
    room.addEventListener('click', press, true);
    return () => room.removeEventListener('click', press, true);
  }, [room, people, standing]);

  const toggle = () => { if (!play?.running) onPlay?.(); setPlay((was) => (was?.running ? { ...was, running: false } : { step: was && was.step < steps.length - 1 ? was.step : 0, running: true })); };
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  useEffect(() => {
    if (!play?.running) return undefined;
    const next = setTimeout(() => setPlay((was) => (!was ? was : was.step >= steps.length - 1 ? { ...was, running: false } : { step: was.step + 1, running: true })), still() ? STILL_MS : STEP_MS);
    return () => clearTimeout(next);
  }, [play, steps.length]);
  // Escape takes the road away; Space stops Play and starts it (never while she types, never over a window)
  useEffect(() => {
    if (!standing) return undefined;
    let took = false;
    const onKey = (e: KeyboardEvent) => {
      const at = e.target as Element | null;
      if (at?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      // something that Escape shuts first is open: a window, a menu, the top row's drop
      if (document.querySelector('[role="dialog"], [data-world-menu], [data-top-parts-drop], [data-reorg-rail] .wz-strip-item.active:not([data-world-door])')) return;
      if (e.key === 'Escape') { e.preventDefault(); end(); return; }
      if (e.key !== ' ' || at?.closest?.('[data-follow-play]') || (!now.current.running && at?.closest?.('button, [role="button"], a'))) return;
      e.preventDefault(); took = true;
      toggleRef.current();
    };
    const onUp = (e: KeyboardEvent) => { if (e.key === ' ' && took) { took = false; e.preventDefault(); } };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onUp, true);
    return () => { document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onUp, true); };
  }, [standing]);   // eslint-disable-line react-hooks/exhaustive-deps

  const head = useFound(room, '[data-world-panel="map"] > .wz-world-head');
  const canvas = useFound(room, '[data-world-panel="map"] .wz-split-board-canvas');
  const under = useFound(room, '[data-world-panel="map"] .wz-world-canvas');
  const list = useFound(room, '[data-world-rows="timeline"]');
  const peopleList = useFound(room, '[data-world-rows="people"]');
  const size = useCanvas(canvas);
  const land = map ? landRecord(liveBoxes(getJournalEntry(map)?.boxes).find((b) => b.kind === 'board-meta')?.land) : null;
  const look = lookInForce(land?.look, theme);
  const lift = useLift(standing ? land?.held ?? '' : '', look, land?.view);
  const square = theme === 'nomad';

  // a person whose Card has gone from the Boards is followed no longer
  useEffect(() => {
    if (f && following.some((k) => !f.names.has(k))) setFollowing((was) => was.filter((k) => f.names.has(k)));
  }, [f, following]);

  // the event Play stands on, in the Timeline: brought into view and lit
  const here = play ? steps[play.step] ?? null : null;
  useEffect(() => {
    const row = here && list ? list.querySelector<HTMLElement>(`[data-world-card="${here.events[0]}"]`)?.closest<HTMLElement>('.wz-world-row') : null;
    if (!row) return undefined;
    row.dataset.followLit = '';
    row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return () => { delete row.dataset.followLit; };
  }, [here, list]);

  // the followed people's rows wear their road's colour
  useEffect(() => {
    if (!peopleList || !f || !standing) return undefined;
    const road = canvas?.querySelector('[data-follow-road]'), colours = road ? getComputedStyle(road) : null, marked: HTMLElement[] = [];
    for (const card of peopleList.querySelectorAll<HTMLElement>('[data-world-card]')) {
      const key = people ? f.cards.get(`${people} ${card.dataset.worldCard}`) : undefined, n = key ? following.indexOf(key) : -1;
      const row = card.closest<HTMLElement>('.wz-world-row');
      if (n < 0 || !row) continue;
      row.dataset.followed = String((n % 4) + 1);
      row.style.setProperty('--wz-follow-row', colours?.getPropertyValue(`--f${(n % 4) + 1}`).trim() || 'var(--choice)');
      marked.push(row);
    }
    return () => marked.forEach((row) => { delete row.dataset.followed; row.style.removeProperty('--wz-follow-row'); });
  });

  // each leg's days, small beside it (How Long Does It Take?)
  const atlas = useAtlasHere(map);
  const legDays = useLegDays(standing ? map : null, f, following, sig, size.w ? Math.ceil((size.h / size.w) * 1600) : 1000, !!atlas);
  const daysSaidOf = (key: string): string | undefined => { const n = legDays.get(key)?.days; return n === undefined ? undefined : sayDays(n, t); };
  const events = useMemo(() => new Map((f?.events ?? []).map((e) => [e.card, e] as const)), [f]);
  const said = (card: string): string => { const e = events.get(card); return e ? [e.when, e.name || t('reorgUntitled')].filter(Boolean).join(' · ') : ''; };
  const tipOf = (cards: readonly string[]): string => cards.map(said).join('; ');
  const drawn = (w: number, h: number, s: number, night: boolean): Drawing => ({
    f: f!, following, steps, upTo: play && !still() ? play.step : steps.length, drawing: play?.running && !still() ? play.step : null,
    lit: here ? here.events : null, w, h, s, look, night, square, lift, days: daysSaidOf,
  });

  // only a picture she saves while the road stands carries it (looks/savePicture.tsx)
  useEffect(() => {
    if (!f || !standing || !land?.held) return undefined;
    stand({ held: land.held, draw: (wide) => { const on = drawn(wide, wide / 1.6, 1, size.night); return { under: <RoadLegs {...on} drawing={null} />, over: <RoadStops {...on} /> }; } });
    return () => stand(null);
  });

  // THE NEW MAP DRAWS IT ITSELF, on the land (studio/atlas/road.ts; Fable, Jan 1, 2027): handed over whole, and again whenever what it says changes
  const over = useMemo(() => (atlas ? { current: atlas.overlay as unknown as HTMLElement } : null), [atlas]), stepOn = play?.running && !still() ? play.step : null;
  const [lay, laid] = useMemo(() => {
    if (!atlas || !f || !standing) return [null, ''] as const;
    const road = roadOnLand({ f, following, steps, upTo: play && !still() ? play.step : steps.length, drawing: stepOn, lit: here ? here.events : null, look: atlas.shown.look, night: atlas.shown.night, square, tipOf, days: daysSaidOf, known: legDays });
    return [road, JSON.stringify(road)] as const;
  }, [atlas, f, following, steps, play, here, atlas?.shown.look, atlas?.shown.night, square, legDays]);   // eslint-disable-line react-hooks/exhaustive-deps
  const began = useRef({ step: null as number | null, at: 0 });   // a way that draws itself goes on from where it is when something else of the road changes
  useEffect(() => { if (stepOn !== began.current.step) began.current = { step: stepOn, at: performance.now() }; atlas?.setRoad(lay ? { ...lay, since: began.current.at } : null); }, [atlas, laid, stepOn]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (atlas ? () => atlas.setRoad(null) : undefined), [atlas]);

  const offRows = useMemo(() => (f ? [...new Set(following.flatMap((p) => roadOf(f, p).off))] : []), [f, following]);
  const marks = useRef<HTMLDivElement>(null);
  const { w, h, s, night } = size;
  const shown = !!(f && standing && canvas && w && !atlas);

  // where a ring stands, the place's name steps aside; again whenever the Board lays its places afresh, and back when the road is put away
  useLayoutEffect(() => {
    if (!shown || !canvas) return undefined;
    stepAside(canvas);
    let frame = 0;
    const laid = new MutationObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => stepAside(canvas)); });
    laid.observe(canvas, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'data-anchor'] });
    return () => { laid.disconnect(); cancelAnimationFrame(frame); stepBack(canvas); };
  });

  const door = offered && head ? createPortal(
    <FollowDoor name={t('followName').replace('{name}', () => nameOf(following[0] ?? chosenKey!))} on={standing} onPress={() => (standing ? end() : chosenKey && begin(chosenKey))}
      play={standing ? { running: !!play?.running, name: t(play?.running ? 'followPause' : 'followPlay'), onPress: toggle } : undefined} />, head) : null;
  if (!f || !standing) return door;

  const off = offRows.length ? (
    <div className="wz-follow-off" data-follow-off="">
      <button type="button" data-follow-off-press="" aria-expanded={offShown} onClick={() => setOffShown((v) => !v)}>{t('followOffMap').replace('{n}', () => String(offRows.length))}</button>
      {offShown ? <ul>{offRows.map((card) => <li key={card}>{said(card)}</li>)}</ul> : null}
    </div>
  ) : null;
  // the event Play stands on, in her own words, under the Map; the count stands here too where the Timeline is not shown
  const line = here ? `${following.length > 1 ? `${nameOf(here.person)} ` : ''}${here.stop + 1} · ${here.events.map(said).join('; ')}` : '';

  return (<>
    {door}
    {shown ? createPortal(<div ref={marks} data-follow-marks=""><RoadLegs {...drawn(w, h, s, night)} /><RoadStops {...drawn(w, h, s, night)} tipOf={tipOf} /></div>, canvas!) : null}
    {shown ? <InkTip root={marks as RefObject<HTMLElement>} /> : over ? <InkTip root={over} /> : null}
    {under ? createPortal(
      <div className="wz-follow-line" data-follow-line="" hidden={!line && (!!list || !off)}>
        <span data-follow-said="" role="status" aria-live="polite">{line}</span>
        {list ? null : off}
      </div>, under) : null}
    {list && off ? createPortal(off, list) : null}
  </>);
}
