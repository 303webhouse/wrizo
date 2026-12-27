// FACES: THE WINDOW (INK; Fable's cast\brief.md, sections 3 and 4, and the grown kit's trial page). A window, not a tray: whole people walk in; she presses the one who comes closest and they stand large at the left;
// she presses what is wrong on them and the choices, at the right, are them with each nose. The words above the choices do the same for a hand that would rather press a word, and for the keyboard; a long list is
// sorted under a row of small words. Face and Whole are two looks at the same person. Age is the only slider.
// Everything it decides is walk.ts; the drawing is people/cast.js and figure.js, as given. Nothing is kept here but what she Keeps.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { tabRound, useHeldFocus } from '../../reorg/exportShell';
import { faceValue } from '../../store/keptPerson';
import { whisperLine } from '../../store/voiceWall';
import type { DiceUndo } from '../dice/host';
import { draw, INNER, places, words, WORLDS, type Hand, type Light, type Who } from '../../people/core';
import { bringAll, bringWorlds, hasWorld, hereWorlds } from './kitPieces';
import { canKeepHand, castHandOf, HANDS_OPEN, keepCastHand } from '../../store/castHand';
import { drawFigure, figurePlaces } from '../../people/figure';
import { holdUndo } from './keptUndo';
import { atEase, choicesFor, DECADES, decadeOf, foldKinds, worldOfHeading, lineOf, undresses, faceBox, fillFrame, frameOf, howMany, isChosen, nearFrame, partsFor, say, sortOrder, walkIn, walkNear, wholeAt, worlds, years, type Choice, type Cut, type FaceBox, type Frame, type Look, type Part, type PartDef, type World } from './walk';
import { topOf } from './topOf';
import { paintSoon } from './paintQueue';
import { hintsOf } from './cardHints';
import type { FacesAsk } from './askFaces';
import { closeFaces } from './askFaces';
import '../../styles/70-faces.css';

const PART_WORD: Record<Part, DeskTermId> = {
  people: 'facesPeople', horns: 'facesHorns', tusks: 'facesTusks', fins: 'facesFins', fur: 'facesFur', furInk: 'facesFurColor',
  hair: 'facesHair', hairInk: 'facesHairColor', head: 'facesHead', eyes: 'facesEyes', iris: 'facesEyeColor', brows: 'facesBrows', nose: 'facesNose', mouth: 'facesMouth', beard: 'facesBeard', skin: 'facesSkin', weight: 'facesWeight',
  mood: 'facesMood', ear: 'facesEars', hats: 'facesHats', glasses: 'facesGlasses', jewels: 'facesJewels', marks: 'facesMarks', more: 'facesMore', top: 'facesClothes', coat: 'facesCoats', bottom: 'facesBottoms', shoes: 'facesShoes',
  held: 'facesInHand', worn: 'facesWorn', pose: 'facesPose', posture: 'facesPosture', chair: 'facesChair',
};
const HAND_WORD: Record<Hand, DeskTermId> = { novel: 'facesNovel', lino: 'facesLino' };
/** a sort's word: "little or none" is the app's word; a world is called what the kit calls it; any other is the kit's own */
const SORT_WORD: Record<string, DeskTermId> = { None: 'facesLittle', work: 'facesAtWork', lands: 'facesFromEverywhere', day: 'facesOnTheDay', fifty: 'facesAllFifty' };
const DECADE_WORD: Record<number, DeskTermId> = { 1950: 'facesFifties', 1960: 'facesSixties', 1970: 'facesSeventies', 1980: 'facesEighties', 1990: 'facesNineties' };
const LIGHTS: ReadonlyArray<[Light, DeskTermId, string]> = [
  ['day', 'facesDay', '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>'],
  ['moon', 'facesMoon', '<path d="M19.5 14.3A8 8 0 1 1 9.7 4.5a6.4 6.4 0 0 0 9.8 9.8z"/>'],
  ['noir', 'facesNoir', '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor"/>'],
  ['candle', 'facesCandle', '<path d="M12 3.2c2.6 2.7 3.6 4.4 3.6 6.1a3.6 3.6 0 0 1-7.2 0c0-1.7 1-3.4 3.6-6.1z"/><path d="M9.3 14.5h5.4v6.3H9.3z"/>'],
];
const stop = (e: SyntheticEvent) => e.stopPropagation();   // a window over the app: no press of hers reaches the Board or the Page under it

interface Drawn { who: Who; light: Light; hand: Hand; zoom?: number | null; whole?: boolean; cut?: Cut | null; now?: boolean; /** cut to the face (a small part is being chosen) */ near?: FaceBox | null; /** how high they are stood by (the tallest hat, say); left out: by their own top */ top?: number }
/** one person on a canvas that keeps its box; drawn again when they, the light or the box changes. `now`: the large one is drawn at once; the many wait their turn (paintQueue.ts) */
function Face({ who, light, hand, zoom = null, whole = false, cut = null, now = false, near = null, top }: Drawn) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return undefined;
    const see = () => { const w = el.clientWidth, h = el.clientHeight; setBox((b) => (b[0] === w && b[1] === h ? b : [w, h])); };
    see();
    const ro = new ResizeObserver(see);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    const cv = ref.current, [bw, bh] = box;
    if (!cv || !bw || !bh) return undefined;
    const paint = () => {
      const d = Math.min(3, window.devicePixelRatio || 1), w = Math.max(1, Math.round(bw * d)), h = Math.max(1, Math.round(bh * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const c = cv.getContext('2d');
      if (!c) return;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      if (hand !== 'novel') {   // a hand with a paper of its own stands each person on it (the linocut; the pen and ink to come, on white: Fable, Dec 26, 9:35)
        const its = INNER.handOf(hand), paper = its.paper?.(who, { light });
        if (paper) its.paintGround?.(c, 0, 0, w, h, paper);
      }
      if (whole) { const stood = atEase(who); drawFigure(c, stood, { ...wholeAt(stood, w, h, cut, hand), light, hand }); cv.parentElement?.setAttribute('data-faces-stance', String(stood.pose)); return; }
      // a small picture of somebody of another people: LEAD's numbers, so that no ear, ruff or crest is cut by the tile's frame (Fable, Dec 27, 5:43 am)
      if (!now && !near && !zoom && who.people) { draw(c, who, { x: 0.59 * bw * d, y: 0.53 * bh * d, k: (bw / 480) * d, light, hand }); return; }
      // where they stand, in the box's own px (a press on the large one is read against it)
      // a hand that paints the whole person itself has its own page and its own near pictures (the pen and ink to come)
      const its = hand === 'novel' ? null : INNER.handOf(hand);
      const f: Frame = its?.closeUp && (near || zoom) ? its.closeUp(bw, bh, zoom ?? undefined) : near ? nearFrame(bw, bh, near) : zoom ? frameOf(bw, bh, zoom) : its?.person ? frameOf(bw, bh) : fillFrame(bw, bh, top ?? topOf(who));
      cv.parentElement?.setAttribute('data-faces-frame', JSON.stringify(f));
      draw(c, who, { x: f.x * d, y: f.y * d, k: f.k * d, light, hand });
    };
    if (now) { paint(); return undefined; }
    return paintSoon(cv, paint);
  }, [who, light, hand, zoom, whole, cut, box, now, near, top]);
  return <canvas ref={ref} aria-hidden="true" />;
}

/** arrows move among a grid's buttons (roving: one stop for Tab) */
function arrows(e: KeyboardEvent<HTMLDivElement>): void {
  const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, up = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!by && !up) return;
  const grid = e.currentTarget, all = [...grid.querySelectorAll<HTMLElement>(':scope > button')], at = all.indexOf(document.activeElement as HTMLElement);
  if (at < 0) return;
  e.preventDefault();
  const top = all[0]!.offsetTop, across = Math.max(1, all.filter((b) => b.offsetTop === top).length);
  const to = all[Math.max(0, Math.min(all.length - 1, at + by + up * across))]!;
  to.focus();
}

export function FacesWindow({ ask }: { ask: FacesAsk }) {
  const { t } = useDeskLexicon();
  const win = useRef<HTMLDivElement>(null);
  useHeldFocus(win, 'faces');
  // the hand of this cast (kept with the Project or the Board; a row of them stands only where one can be kept)
  const [picked, setPicked] = useState<Hand | null>(null);
  const hand: Hand = picked ?? castHandOf(ask.of);
  const [hands] = useState<readonly Hand[]>(() => (canKeepHand(ask.of) ? HANDS_OPEN : []));
  const drawAs = (h: Hand) => { setPicked(h); keepCastHand(ask.of!, h, ask.write); };
  const [seed, setSeed] = useState(() => (Math.random() * 1e6) | 0);
  const [chosen, setChosen] = useState<Who>({});   // what she picked by hand: it stays on the next throw
  const [from] = useState(() => ({ seed, said: ask.card ? hintsOf(ask.card.words) : {} }));   // what the Card says sets where the first throw begins, and only that one
  const [who, setWho] = useState<Who | null>(null);   // null: they walk in
  const [look, setLook] = useState<Look>('face');
  const [world, setWorld] = useState<World>('any');
  const [decade, setDecade] = useState<number | null>(null);   // Yesterday: the decade she named (null: any, and each throw is one)
  const [said, setSaid] = useState('');   // the line of words under the one being changed: year, place, clothes, thing. Never kept
  const [parts, setParts] = useState<Record<Look, Part>>({ face: 'nose', whole: 'top' });
  const [sorts, setSorts] = useState<Partial<Record<Part, string>>>({});
  const [light, setLight] = useState<Light>('day');
  const [hint, setHint] = useState(true);
  const [spot, setSpot] = useState<{ x: number; y: number; r: number; n: number } | null>(null);
  const [room, setRoom] = useState<[number, number]>([0, 0]);
  const walkBox = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const el = walkBox.current;
    if (!el) return undefined;
    const see = () => setRoom([el.clientWidth, el.clientHeight]);
    see();
    const ro = new ResizeObserver(see);
    ro.observe(el);
    return () => ro.disconnect();
  }, [who === null]);
  useEffect(() => {
    if (!spot) return undefined;
    const timer = window.setTimeout(() => setSpot(null), 900);
    return () => window.clearTimeout(timer);
  }, [spot]);
  // KEEP: into their Card (the window shuts, and one Ctrl + Z takes it back), or a new Person (the window stays, "Kept · Undo", and the next Roll begins fresh)
  const [kept, setKept] = useState<{ sig: string; undo: DiceUndo } | null>(null);
  const keep = ask.keep?.();
  const isHeld = !!kept && !!who && kept.sig === JSON.stringify(faceValue(who));
  const shut = () => { closeFaces(); const show = kept?.undo.show; if (show) window.setTimeout(show, 0); };   // the new Person's Card opens as the window goes
  const keepThem = () => {
    const k = ask.keep?.();
    if (!k || !who) return;
    const value = faceValue(who), undo = k.press(value);
    if (k.here) { closeFaces(); holdUndo(undo); whisperLine(t('facesKeptSaid')); return; }
    setKept({ sig: JSON.stringify(value), undo });
    setChosen({});
  };
  const takeBack = () => { kept?.undo(); setKept(null); big.current?.focus({ preventScroll: true }); };
  const grid = howMany(room[0], room[1], look);
  // nobody waits (Fable, Dec 27, 5:30 am): a throw deals from what is here when it is thrown, and the others come while she looks, so a world that arrives never changes who stands there. A world she asks for by
  // name is waited for (Today is its own two files)
  const [, setArrived] = useState(0);
  const arrived = () => setArrived((n) => n + 1);
  useEffect(() => { let on = true; void bringAll().then(() => { if (on) arrived(); }); return () => { on = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const needsOf = (w: World) => (w === 'today' ? ['everywhere'] : w === 'any' ? [] : [w]);
  const waiting = needsOf(world).some((w) => !hasWorld(w));
  const deck = useMemo(hereWorlds, [seed, world, waiting]);
  const walk = !room[0] || waiting ? [] : seed === from.seed ? walkNear(seed, from.said, chosen, grid.n, world, deck, decade) : walkIn(seed, chosen, grid.n, world, deck, decade);
  const list = who ? partsFor(look, who, world) : [];
  // what a part is called for them (a wolf's Fur Color), else the app's word
  const called = (p: Part): string => (who ? words(who)[p] : undefined) ?? t(PART_WORD[p]);
  const now: PartDef | undefined = list.find((p) => p.id === parts[look]) ?? list[0];
  const all: Choice[] = who && now ? choicesFor(who, now, chosen, world) : [];
  // a long list stands under its sorts (Short, Long, Tied ...; the worlds of the clothes): the one that holds what they wear is open
  const own = [...new Set(all.map((c) => c.sort ?? '').filter(Boolean))];
  const sorted = own.length > 1 && all.length > 14;
  const kinds = sortOrder(sorted && all.some((c) => !c.sort) ? [...own, ''] : own);
  const wornSort = all.find((c) => c.on)?.sort ?? (all.some((c) => c.on) ? '' : kinds[0]);
  const open = now && sorts[now.id] !== undefined && kinds.includes(sorts[now.id]!) ? sorts[now.id]! : wornSort;
  const choices = sorted ? all.filter((c) => (c.sort ?? '') === open || !!c.also?.includes(open!)) : all;
  // her own world's headings, the rest behind Other Worlds (which stands open while one of them is the chosen one)
  const folded = foldKinds(kinds, world !== 'any' ? world : worldOfHeading(wornSort ?? '') ?? 'today');
  const [others, setOthers] = useState<Partial<Record<Part, boolean>>>({});
  const spread = !!now && (!!others[now.id] || folded.others.includes(open!));
  const heading = (k: string) => <button key={k || 'anywhere'} type="button" className="wz-faces-chip" data-faces-sort={k} aria-pressed={open === k} onClick={() => setSorts((s) => ({ ...s, [now!.id]: k }))}>{k === '' ? t('facesAnywhere') : SORT_WORD[k] ? t(SORT_WORD[k]!) : WORLDS[k] ?? k}</button>;
  // a row of worlds, words or sorts that is longer than its box opens with the chosen one in sight (a phone, a narrow window): the row alone moves
  const worldRow = useRef<HTMLSpanElement>(null), sortRow = useRef<HTMLDivElement>(null), otherRow = useRef<HTMLDivElement>(null), partRow = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const row of [worldRow.current, partRow.current, sortRow.current, otherRow.current]) {
      const chip = row?.querySelector('[aria-pressed="true"]');
      if (!row || !chip || row.scrollWidth <= row.clientWidth) continue;
      const r = row.getBoundingClientRect(), c = chip.getBoundingClientRect();
      if (c.left < r.left || c.right > r.right) row.scrollLeft += c.left + c.width / 2 - (r.left + r.width / 2);
    }
  }, [who === null, now?.id, open, world, room[0]]);
  // the pictures: a small part of the face is cut to the face, all alike; while hats or hair change, the tallest of them decides where everybody stands, so the large one keeps one place (Fable, Dec 26, 11:36 pm)
  const near = look === 'face' && now?.near && who ? faceBox(who, hand) : null;
  const nearKey = near ? near.join(' ') : '';
  const nearBox = useMemo(() => near, [nearKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  const tall = look === 'face' && who && (now?.id === 'hats' || now?.id === 'hair') ? Math.min(topOf(who), ...all.map((c) => topOf(c.who))) : undefined;
  const on = Math.max(0, choices.findIndex((c) => c.on));
  const roll = () => { setSeed((s) => s + 1); setDecade(null); setWho(null); };
  const startOver = () => { setChosen({}); setSeed((s) => s + 1); };
  const take = (w: Who) => { setWho(w); setSaid(lineOf(w)); window.setTimeout(() => big.current?.focus({ preventScroll: true }), 0); };
  const choose = (p: Part) => { setParts((x) => ({ ...x, [look]: p })); setHint(false); };
  const placesOn = (w: Who, width: number, height: number, stands: string | null) => (look === 'whole' ? figurePlaces(atEase(w), { ...wholeAt(w, width, height, null, hand), hand }) : places(w, { ...(stands ? (JSON.parse(stands) as Frame) : frameOf(width, height)), hand }));
  const pressFace = (e: MouseEvent<HTMLButtonElement>) => {
    if (!who || e.detail === 0) return;   // a key's press: the words are her way
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, spots = placesOn(who, r.width, r.height, e.currentTarget.getAttribute('data-faces-frame')) as Record<string, number[] | undefined>;
    const at = (p: PartDef) => (p.spot ? spots[p.spot] ?? (p.spot === 'top' ? spots.coat : undefined) : undefined);
    let best: PartDef | null = null, near = 1e9;
    for (const p of list) { const s = at(p); if (!s) continue; const d = Math.hypot(x - s[0]!, y - s[1]!) / s[2]!; if (d < near) { near = d; best = p; } }
    if (!best) return;
    choose(best.id);
    const s = at(best)!;
    setSpot({ x: s[0]!, y: s[1]!, r: s[2]!, n: Date.now() });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); return; }
    e.stopPropagation();
    if (kept && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); takeBack(); return; }
    if (e.key === 'Tab') tabRound(e, win.current);
  };
  return createPortal(
    <div className="wz-faces-over" onClick={stop} onMouseDown={stop} onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
      <div ref={win} className="wz-faces" data-faces-window="" data-view={who ? 'one' : 'walk'} data-look={look} role="dialog" aria-label={t('facesDoor')} tabIndex={-1} onKeyDown={onKey}>
        <header className="wz-faces-head">
          <b>{t('facesDoor')}</b>
          <span className="wz-faces-seg" role="group" aria-label={t('facesLook')}>
            {(['face', 'whole'] as const).map((l) => <button key={l} type="button" data-faces-look={l} aria-pressed={look === l} onClick={() => setLook(l)}>{t(l === 'face' ? 'facesFace' : 'facesWhole')}</button>)}
          </span>
          <button type="button" className="wz-faces-x" data-faces-close="" aria-label={t('facesClose')} title={t('facesClose')} onClick={shut}>✕</button>
        </header>
        {!who ? (
          <div className="wz-faces-walk">
            <div className="wz-faces-ask">
              <p>{t('facesWho')}<small>{t(Object.keys(chosen).length ? 'facesHeld' : 'facesWhoSub')}</small></p>
              <span className="wz-faces-worlds" ref={worldRow} role="group" aria-label={t('facesWorld')}>
                {worlds().map((w) => <button key={w} type="button" className="wz-faces-chip" data-faces-world={w} aria-pressed={world === w} onClick={() => { setWorld(w); setDecade(null); setSeed((s) => s + 1); void bringWorlds(needsOf(w)).then(arrived); }}>{w === 'any' ? t('facesAnyone') : WORLDS[w]}</button>)}
                {Object.keys(chosen).length > 0 && <button type="button" className="wz-faces-chip" data-faces-over="" onClick={startOver}>{t('facesStartOver')}</button>}
              </span>
              {world === 'yesterday' && (
                <span className="wz-faces-worlds wz-faces-decades" role="group" aria-label={t('facesDecade')}>
                  {DECADES.map((d) => <button key={d} type="button" className="wz-faces-chip" data-faces-decade={d} aria-pressed={decadeOf(seed, decade) === d} onClick={() => { setDecade(d); setSeed((n) => n + 1); }}>{t(DECADE_WORD[d]!)}</button>)}
                </span>
              )}
            </div>
            <div className="wz-faces-walkbox" ref={walkBox} data-faces-deck={deck.join(' ')}>
              <div className="wz-faces-nine" data-faces-walk="" role="group" aria-label={t('facesWho')} style={{ gridTemplateColumns: `repeat(${grid.across}, 1fr)`, gridTemplateRows: `repeat(${grid.rows}, 1fr)` }} onKeyDown={arrows}>
                {walk.map((w, i) => <button key={`${seed}-${world}-${i}`} type="button" className="wz-faces-face" data-faces-person={i} tabIndex={i === 0 ? 0 : -1} aria-label={say(w)} title={lineOf(w) || undefined} onClick={() => take(w)}>{look === 'whole' && lineOf(w) ? <><span className="wz-faces-stand"><Face who={w} light={light} hand={hand} whole /></span><span className="wz-faces-line">{lineOf(w)}</span></> : <Face who={w} light={light} hand={hand} whole={look === 'whole'} />}</button>)}
              </div>
            </div>
          </div>
        ) : (
          <div className="wz-faces-one">
            <div className="wz-faces-left">
              <button ref={big} type="button" className="wz-faces-stage" data-faces-big="" data-look={look} aria-label={say(who)} onClick={pressFace}>
                <Face who={who} light={light} hand={hand} whole={look === 'whole'} top={tall} now />
                {hint && <span className="wz-faces-hint">{t('facesPress')}</span>}
                {said && look === 'whole' && <span className="wz-faces-line" data-faces-line="">{said}</span>}
                {spot && <i key={spot.n} className="wz-faces-spot" style={{ left: spot.x, top: spot.y, width: spot.r * 2, height: spot.r * 2 }} />}
              </button>
              {ask.card?.name && <p className="wz-faces-said" data-faces-said=""><b>{ask.card.name}</b>{ask.card.line && <span>{ask.card.line}</span>}</p>}
              {hands.length > 1 && (
                <div className="wz-faces-hands" role="group" aria-label={t('facesHand')}>
                  {hands.map((h) => <button key={h} type="button" className="wz-faces-hand" data-faces-hand={h} aria-pressed={hand === h} onClick={() => drawAs(h)}>
                    <span className="wz-faces-pic"><Face who={who} light={light} hand={h} zoom={1.2} /></span>
                    <span className="wz-faces-name">{t(HAND_WORD[h])}</span>
                  </button>)}
                </div>
              )}
            </div>
            <div className="wz-faces-side">
              <div className="wz-faces-parts" ref={partRow} role="group" aria-label={t('facesParts')}>
                {list.map((p, i) => <button key={p.id} type="button" className="wz-faces-chip" data-faces-part={p.id} data-gap={(i > 0 && (p.group ?? 'head') !== (list[i - 1]!.group ?? 'head')) || undefined} aria-pressed={now?.id === p.id} data-held={isChosen(p, chosen) || undefined} onClick={() => choose(p.id)}>{called(p.id)}</button>)}
              </div>
              {sorted && now && (
                <div className="wz-faces-sorts" ref={sortRow} role="group" aria-label={called(now.id)}>
                  {folded.row.map((k) => (k === 'other' ? <button key="other" type="button" className="wz-faces-chip" data-faces-sort="other" aria-expanded={spread} onClick={() => setOthers((o) => ({ ...o, [now.id]: !spread }))}>{t('facesOtherWorlds')}</button> : heading(k)))}
                </div>
              )}
              {sorted && now && spread && <div className="wz-faces-sorts wz-faces-others" ref={otherRow} role="group" aria-label={t('facesOtherWorlds')}>{folded.others.map(heading)}</div>}
              {now && (
                <div className="wz-faces-picks" data-faces-picks={now.id} data-look={look} role="group" aria-label={called(now.id)} onKeyDown={arrows}>
                  {choices.map((c, i) => {
                    const name = now.id === 'weight' ? t(c.name as DeskTermId) : c.name;
                    return <button key={`${now.id}-${c.key}`} type="button" className="wz-faces-face" data-faces-pick={c.key} tabIndex={i === on ? 0 : -1} aria-pressed={c.on} aria-label={c.note ? `${name}, ${c.note}` : name} title={c.note ?? name}
                      onClick={() => { setWho(c.who); if (undresses(c.set)) setSaid(''); setChosen((h) => { const n = { ...h, ...c.set }; if (c.rest) delete n.mood; return n; }); }}>
                      <span className="wz-faces-pic" data-faces-shows={c.shows.extras?.join(' ') || undefined}><Face who={c.shows} light={light} hand={hand} whole={look === 'whole'} cut={look === 'whole' ? now.cut ?? null : null} near={nearBox} zoom={look === 'face' ? now.close ?? null : null} top={tall} /></span>
                      <span className="wz-faces-name" aria-hidden="true">{name}</span>
                      {c.years && <span className="wz-faces-years" aria-hidden="true">{c.years}</span>}
                      {c.note && <span className="wz-faces-note" aria-hidden="true">{c.note}</span>}
                    </button>;
                  })}
                </div>
              )}
            </div>
          </div>
        )}
        <footer className="wz-faces-foot">
          {who && <label className="wz-faces-age"><span>{t('facesAge')}</span>
            <input type="range" min={0} max={1} step={0.01} data-faces-age="" value={who.age ?? 0.5} aria-valuetext={String(years(who.age ?? 0.5))} onChange={(e) => { const age = Number(e.target.value); setWho((w) => (w ? { ...w, age } : w)); setChosen((h) => ({ ...h, age })); }} />
            <output>{years(who.age ?? 0.5)}</output>
          </label>}
          <div className="wz-faces-lights" role="group" aria-label={t('facesLight')}>
            {LIGHTS.map(([id, word, sign]) => <button key={id} type="button" className="wz-faces-light" data-faces-light={id} aria-pressed={light === id} aria-label={t(word)} title={t(word)} onClick={() => setLight(id)}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sign }} /></button>)}
          </div>
          <span className="wz-faces-rest" />
          <button type="button" className="wz-faces-btn" data-faces-roll="" onClick={roll}>{t('facesRoll')}</button>
          {keep && who && (isHeld
            ? <span className="wz-faces-kept" data-faces-kept="">{t('diceSilKept')}<button type="button" className="wz-faces-btn" data-faces-undo="" onClick={takeBack}>{t('diceUndo')}</button></span>
            : <button type="button" className="wz-faces-btn wz-faces-keep" data-faces-keep={keep.here ? 'here' : 'new'} onClick={keepThem}>{t(keep.here ? 'diceSilKeep' : 'diceSilKeepNew')}</button>)}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
