// PEOPLE IN 3D, THE WINDOW (INK; Fable's brief people-3d-brief-dec24.md §1). On the Character screen: the person stands where the figure stands, and the sliders come in at the right, over the lines and the
// Timeline, in six tabs. Drawn only when something changed; nothing loops behind her writing; the graphics memory is given back when she leaves. Nothing is written until she presses Use as Portrait.
import { OWN, ROWS, worn, type Row } from './wardrobe';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { DeskTermId } from '../../store/deskLexicon';
import type { CardValue } from '../../types';
import { BEARDS, CLOTHS, DETAILS, EYES, HAIRS, HORNS, LOOKS, OUTFITS, P3_VERSION, SKINS, STANCES, STYLES, anyone, toNumbers, type Look, type PersonState } from './numbers';
import './person3d.css';
import { openView, type PersonView } from './open';
import { DETAIL_TERM, TERMS } from './words';

type Tab = 'people' | 'body' | 'face' | 'hair' | 'clothes' | 'mood';
type TintKey = 'topColour' | 'feetColour' | 'headColour' | 'handsColour';
const TOP_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['tunic', 'p3wTunic'], ['shirt', 'p3wShirt'], ['tshirt', 'p3wTShirt'], ['bodice', 'p3wBodice'], ['wrap', 'p3wWrap'], ['sweater', 'p3wSweater'], ['breastplate', 'p3wBreastplate']];
const OVER_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['jerkin', 'p3wJerkin'], ['jacket', 'p3wJacket'], ['longcoat', 'p3wLongCoat'], ['robe', 'p3wRobe'], ['suitjacket', 'p3wSuitJacket']];
const HEAD_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['widehat', 'p3wWideHat'], ['cap', 'p3wCap'], ['hoodup', 'p3wHoodUp'], ['helm', 'p3wHelm'], ['crown', 'p3wCrown'], ['headband', 'p3wHeadband']];
const BACK_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['cloak', 'p3wCloak'], ['hoodcloak', 'p3wHoodCloak'], ['scarf', 'p3wScarf'], ['pack', 'p3wPack']];
const HANDS_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['gloves', 'p3wGloves'], ['belt', 'p3wBelt'], ['sash', 'p3wSash'], ['pauldrons', 'p3wPauldrons']];
const LEG_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['leggings', 'p3wLeggings'], ['trousers', 'p3wTrousers'], ['shorts', 'p3wShorts'], ['shortskirt', 'p3wShortSkirt'], ['longskirt', 'p3wLongSkirt']];
const FEET_WORDS: readonly (readonly [string, DeskTermId])[] = [['none', 'p3wNone'], ['tallboots', 'p3wTallBoots'], ['ankleboots', 'p3wAnkleBoots'], ['shoes', 'p3wShoes'], ['sandals', 'p3wSandals']];
const Padlock = ({ shut }: { shut: boolean }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7.5" rx="1" fill={shut ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" />
    <path d={shut ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 5 0'} fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
// far to near, so the picture comes in once (the Wrizors; Fable, Dec 24, 3:48 pm)
const TABS: readonly Tab[] = ['people', 'body', 'clothes', 'face', 'hair', 'mood'];
// THE PICTURE COMES AS NEAR AS THE TAB NEEDS; once she has picked a view herself it stays
const NEAR: Record<Tab, 'head' | 'half' | 'whole'> = { people: 'half', body: 'whole', clothes: 'whole', face: 'head', hair: 'head', mood: 'head' };
// THE ONE SHE WAS MAKING WAITS FOR HER until she leaves the app: in memory only, by Card. `moved`: the sliders her own hand has moved, with where each stood before
interface Waiting { s: PersonState; moved: Record<string, number> }
const waiting = new Map<string, Waiting>();
const copy = (s: PersonState): PersonState => ({ ...s, eth: [...s.eth] as [number, number, number], d: { ...s.d } });
// the sliders that count up from nothing rest at their foot; every other rests in its middle
const FROM_NOTHING: readonly string[] = ['p3Freckles', 'p3Tusks', 'p3Curl', 'p3Tuck', 'p3Gray'];
type Seen = 'head' | 'half' | 'whole';
type Part = 'all' | 'skin' | 'body';

const svg = (children: ReactNode) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>;
const SEEN_MARK: Record<Seen, ReactNode> = {
  head: svg(<><circle cx="12" cy="10" r="6.500" /><path d="M8.500 20c.6-2 1.800-3 3.500-3s2.900 1 3.500 3" /></>),
  half: svg(<><circle cx="12" cy="7" r="4" /><path d="M5 21c0-5 3-8 7-8s7 3 7 8" /></>),
  whole: svg(<><circle cx="12" cy="4.500" r="2.500" /><path d="M8 9h8l1 6h-2l-.5 7h-3l-.5-5-.5 5h-3l-.5-7H7z" /></>),
};
const LOOK_MARK: Record<Look, ReactNode> = {
  ink: svg(<><path d="M14 4l6 6-9 9H5v-6z" /><path d="M5 19l6-6" /></>),
  painted: svg(<><path d="M20 4c-5 1.500-9 5-11 9l2 2c4-2 7.500-6 9-11z" /><path d="M9 13c-3 .5-3.500 3-5 5 3 1 7 .5 7-3" /></>),
  stone: svg(<><path d="M7 21h10M8 18h8M9 18v-3c-2-1-3-3-3-6a6 6 0 0112 0c0 3-1 5-3 6v3" /></>),
};

const Die = () => svg(<><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="9" cy="9" r="1" fill="currentColor" /><circle cx="15" cy="15" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>);

export default function PersonWindow({ t, who, open, value, name, panel, closer = 1, onUse }: {
  t: (k: DeskTermId) => string;
  /** whose Card: the person she is shaping waits under it */
  who: string;
  /** false: the person kept on the Card stands still, and there are no sliders */
  open: boolean;
  /** who stands first: the Card's kept person, or a fresh one */
  value: PersonState;
  name: string;
  /** where the sliders stand: the screen's right column, while the window is open */
  panel: HTMLElement | null;
  /** how much nearer the camera stands (Nomad's moon asks for a larger person) */
  closer?: number;
  /** keep them on the Card; answers with the one Undo of it */
  onUse: (v: CardValue) => () => void;
}) {
  const state = useRef<PersonState>(open && waiting.has(who) ? copy(waiting.get(who)!.s) : copy(value));
  const moved = useRef<Record<string, number>>({ ...(waiting.get(who)?.moved ?? {}) });
  const hers = useRef(false);   // she has picked a view herself
  const keepWaiting = () => { if (open) waiting.set(who, { s: copy(state.current), moved: { ...moved.current } }); };
  const [, setTold] = useState(0);                        // the sliders are drawn from `state`
  const [tab, setTab] = useState<Tab>('people');
  const [seen, setSeen] = useState<Seen>(open ? 'half' : 'whole');
  const [ready, setReady] = useState<'coming' | 'here' | 'no'>('coming');
  const [kept, setKept] = useState<{ key: string; undo: () => void } | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<PersonView | null>(null);
  const seenRef = useRef(seen);
  seenRef.current = seen;
  const asked = useRef<Part | null>(null);
  const frame = useRef(0), rest = useRef(0), still = useRef(0);
  const closerRef = useRef(closer);
  closerRef.current = closer;
  // RANDOM PERSON LAYS OUT SIX (Fable, Dec 24, 2:53 pm), drawn one after another on a small canvas of their own; three where six would take more than a second and a half
  const [laid, setLaid] = useState<{ s: PersonState; url: string; moved?: Record<string, number> }[]>([]);
  const small = useRef<{ view: PersonView; canvas: HTMLCanvasElement } | null>(null);
  const round = useRef(0);

  // one picture at the next frame: whatever was asked for last, then drawn once; when nothing has moved for a moment, once more, twice as fine
  const draw = useCallback(() => {
    window.clearTimeout(still.current);
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const v = view.current;
      if (!v) return;
      const part = asked.current;
      asked.current = null;
      v.fine(false);
      if (part) { v.make(state.current, part); v.dress(state.current.picture); if (part !== 'skin') v.look(seenRef.current, { keep: true, closer: closerRef.current }); }
      v.draw();
      window.clearTimeout(still.current);
      still.current = window.setTimeout(() => { if (view.current !== v) return; v.fine(true); v.draw(); }, 300);
    });
  }, []);
  const stand = useCallback((which: Seen) => { view.current?.look(which, { angle: 0.36, closer: closerRef.current }); draw(); }, [draw]);
  // while a slider moves only what it changes is worked out, and the rest when it comes to rest
  const change = (part: Part, patch: (s: PersonState) => void) => {
    patch(state.current);
    keepWaiting();
    setTold((n) => n + 1);
    asked.current = asked.current === 'all' ? 'all' : part;
    window.clearTimeout(rest.current);
    if (part !== 'all') rest.current = window.setTimeout(() => { asked.current = 'all'; draw(); }, 240);
    draw();
  };

  useEffect(() => {
    const at = host.current;
    if (!at) return undefined;
    const canvas = document.createElement('canvas');
    canvas.className = 'wz-p3-canvas';
    canvas.setAttribute('data-p3-canvas', '');
    at.appendChild(canvas);
    let gone = false, watch: ResizeObserver | null = null;
    const fit = () => { const v = view.current; if (!v) return; v.size(at.clientWidth, at.clientHeight); v.look(seenRef.current, { angle: 0.36, closer: closerRef.current }); draw(); };
    openView(canvas, state.current).then((v) => {
      if (gone) { v.dispose(); return; }
      view.current = v;
      v.size(at.clientWidth, at.clientHeight);
      v.make(state.current, 'all');
      v.dress(state.current.picture);
      v.look(seenRef.current, { angle: 0.36, closer: closerRef.current });
      v.orbit.addEventListener('change', draw);
      watch = new ResizeObserver(fit);
      watch.observe(at);
      v.draw();
      setReady('here');
    }).catch((e) => { console.warn('[person3d]', e); if (!gone) setReady('no'); });
    return () => {
      gone = true;
      watch?.disconnect();
      window.clearTimeout(rest.current);
      window.clearTimeout(still.current);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      view.current?.dispose();
      view.current = null;
      round.current += 1;
      small.current?.view.dispose();
      small.current = null;
      canvas.remove();
    };
  }, [draw]);

  // the Card's person changed by another road (Undo, another device) while nothing is being tried: they stand
  useEffect(() => { if (!open) { state.current = value; setTold((n) => n + 1); asked.current = 'all'; draw(); } }, [open, JSON.stringify(toNumbers(value))]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const s: Seen = open ? (hers.current ? seenRef.current : NEAR[tab]) : 'whole';
    // opened again on the Card: the one she was making stands, not the one kept
    if (open && waiting.has(who)) { state.current = copy(waiting.get(who)!.s); moved.current = { ...waiting.get(who)!.moved }; asked.current = 'all'; setTold((n) => n + 1); }
    setSeen(s);
    stand(s);
  }, [open, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  // a new tab brings the picture as near as it needs, unless she has picked a view herself
  const turnTo = (k: Tab) => { setTab(k); if (!hers.current) { const s = NEAR[k]; setSeen(s); stand(s); } };

  const lay = async () => {
    const turn = ++round.current;
    setLaid([]);
    if (!small.current) {
      const canvas = document.createElement('canvas');
      const made = await openView(canvas, state.current).catch(() => null);
      if (!made) return;
      made.size(180, 240);
      small.current = { view: made, canvas };
    }
    const began = performance.now();
    for (let i = 0, many = 6; i < many; i++) {
      await new Promise((r) => window.setTimeout(r, 0));   // each is seen as it is ready
      const own = small.current;
      if (turn !== round.current || !own) return;
      // THE FIRST IS ALWAYS HER OWN, so a press on another never loses the one she was shaping (as the tray keeps hers first)
      const one = i === 0 ? copy(state.current) : locked(anyone(Math.random, state.current.picture));
      const mine = i === 0 ? { ...moved.current } : undefined;
      own.view.make(one, 'all'); own.view.dress(one.picture); own.view.fine(true); own.view.look('half', { angle: 0.36 }); own.view.draw();
      const url = own.canvas.toDataURL('image/png');
      setLaid((was) => [...was, { s: one, url, moved: mine }]);
      if (i === 2 && performance.now() - began > 750) many = 3;
    }
  };

  const s = state.current;
  const key = JSON.stringify(toNumbers(s));
  // A SLIDER IS GRAY UNTIL SHE MOVES IT, and then fills in her orange from where it rests; a double press on its word puts it back
  const slider = (term: DeskTermId, get: number, set: (p: PersonState, v: number) => void, lo = 0, hi = 1, part: Part = 'skin') => {
    const rest = FROM_NOTHING.includes(term) ? lo : (lo + hi) / 2, at = (v: number) => `${Math.round(((v - lo) / (hi - lo)) * 1000) / 10}%`;
    const mine = term in moved.current;
    const [a, b] = mine ? [Math.min(rest, get), Math.max(rest, get)] : [rest, rest];
    const back = () => { if (!(term in moved.current)) return; const was = moved.current[term]; delete moved.current[term]; change(part, (p) => set(p, was)); };
    return (
      <label key={term} className="wz-p3-row"><span onDoubleClick={back}>{t(term)}</span>
        <input type="range" min={lo} max={hi} step={0.01} value={get} data-p3-slider={term} data-moved={mine ? '' : undefined} aria-label={t(term)} style={{ '--a': at(a), '--b': at(b) } as React.CSSProperties}
          onKeyDown={(e) => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); back(); } }}
          onChange={(e) => { if (!(term in moved.current)) moved.current[term] = get; change(part, (p) => set(p, Number(e.target.value))); }} />
      </label>
    );
  };
  const swatches = (term: DeskTermId, list: readonly string[], get: string, set: (p: PersonState, v: string) => void) => (
    <div key={term} className="wz-p3-group" role="group" aria-label={t(term)}><h3>{t(term)}</h3><div className="wz-p3-swatches">
      {list.map((c, i) => <button key={c} type="button" className="wz-p3-swatch" style={{ background: c }} aria-label={`${t(term)} ${i + 1}`} title={`${t(term)} ${i + 1}`} aria-pressed={get === c} onClick={() => change('all', (p) => set(p, c))} />)}
    </div></div>
  );
  const chips = (term: DeskTermId, list: readonly string[], words: readonly DeskTermId[], get: string, set: (p: PersonState, v: string) => void) => (
    <div key={term} className="wz-p3-group" role="group" aria-label={t(term)}><h3>{t(term)}</h3><div className="wz-p3-chips">
      {list.map((k, i) => <button key={k} type="button" className="wz-p3-chip" data-p3-chip={k} aria-pressed={get === k} onClick={() => change('all', (p) => set(p, k))}>{t(words[i])}</button>)}
    </div></div>
  );
  const details = (group: string, part: Part) => DETAILS.map(([n, g, both], i) => (g === group ? slider(DETAIL_TERM[n], s.d[i] || 0, (p, v) => { p.d[i] = v; }, both ? -1 : 0, 1, part) : null));
  // somebody else altogether, in the look she is seeing them in
  const whole = (next: PersonState, mine: Record<string, number> = {}) => { moved.current = { ...mine }; change('all', (p) => { Object.assign(p, copy(next), { picture: p.picture }); if (next.grey === undefined) delete p.grey; }); };

  // THE WARDROBE, row by row (Fable's wardrobe-3d-brief-dec24.md): None first, the row's color at its end, and a padlock as in the tray, so Random Person changes the rest
  const [locks, setLocks] = useState<ReadonlySet<Row>>(new Set());
  const [tinting, setTinting] = useState<Row | null>(null);
  const colorRow = (row: Row, c: string) => change('all', (p) => { const now = worn(p)[row]; p[row] = now.piece; const own = OWN[row]; if (own) p[own] = c; else p[`${row}Colour` as TintKey] = (CLOTHS as readonly string[]).indexOf(c) + 1; });
  const wear = (row: Row, term: DeskTermId, list: readonly (readonly [string, DeskTermId])[]) => {
    const now = worn(s)[row], shut = locks.has(row);
    return (
      <div key={row} className="wz-p3-group wz-p3-wear" role="group" aria-label={t(term)} data-p3-row={row}>
        <h3>{t(term)}<button type="button" className="wz-p3-lock" data-p3-lock={row} aria-pressed={shut} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${t(term)}`} title={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${t(term)}`} onClick={() => setLocks((was) => { const next = new Set(was); if (!next.delete(row)) next.add(row); return next; })}><Padlock shut={shut} /></button></h3>
        <div className="wz-p3-chips">
          {list.map(([piece, word]) => <button key={piece} type="button" className="wz-p3-chip" data-p3-piece={`${row}:${piece}`} aria-pressed={now.piece === piece} onClick={() => change('all', (p) => { p[row] = piece; })}>{t(word)}</button>)}
          {now.piece !== 'none' && <button type="button" className="wz-p3-swatch wz-p3-tint" data-p3-tint={row} style={{ background: now.color }} aria-expanded={tinting === row} aria-label={`${t('p3wColor')}: ${t(term)}`} title={`${t('p3wColor')}: ${t(term)}`} onClick={() => setTinting((v) => (v === row ? null : row))} />}
        </div>
        {tinting === row && <div className="wz-p3-swatches wz-p3-tints">{CLOTHS.map((c, i) => <button key={c} type="button" className="wz-p3-swatch" data-p3-color={c} style={{ background: c }} aria-label={`${t('p3wColor')} ${i + 1}`} title={`${t('p3wColor')} ${i + 1}`} aria-pressed={now.color === c} onClick={() => colorRow(row, c)} />)}</div>}
      </div>
    );
  };
  /** somebody new keeps what she has locked: the same piece in the same color */
  const locked = (next: PersonState): PersonState => {
    const mine = worn(state.current);
    for (const row of locks) { next[row] = mine[row].piece; const own = OWN[row], c = mine[row].color; if (own) next[own] = c; else next[`${row}Colour` as TintKey] = (CLOTHS as readonly string[]).indexOf(c) + 1; }
    return next;
  };

  const tabs: Record<Tab, () => ReactNode> = {
    people: () => <>
      <button type="button" className="wz-p3-big" data-p3-anyone="" onClick={() => { void lay(); }}><Die /><span>{t('p3Anyone')}</span></button>
      <div className="wz-p3-laid" data-p3-laid="">
        {laid.map((one, i) => <button key={one.url.slice(-24) + i} type="button" data-p3-one={i} aria-label={`${t('p3Anyone')} ${i + 1}`} aria-pressed={JSON.stringify(toNumbers({ ...one.s, picture: s.picture })) === key} onClick={() => whole(one.s, one.moved)}><img src={one.url} alt="" width={180} height={240} draggable={false} /></button>)}
      </div>
    </>,
    body: () => <>
      {slider('p3Sex', s.sex, (p, v) => { p.sex = v; }, 0, 1, 'body')}{slider('p3Age', s.age, (p, v) => { p.age = v; }, 0, 1, 'body')}{slider('p3Height', s.height, (p, v) => { p.height = v; }, 0, 1, 'body')}
      {slider('p3Weight', s.weight, (p, v) => { p.weight = v; }, 0, 1, 'body')}{slider('p3Muscle', s.muscle, (p, v) => { p.muscle = v; }, 0, 1, 'body')}{details('Body', 'body')}
    </>,
    face: () => <>
      {swatches('p3Skin', SKINS, s.skin, (p, c) => { p.skin = c; })}{slider('p3Freckles', s.freckles, (p, v) => { p.freckles = v; })}{slider('p3Flush', s.flush, (p, v) => { p.flush = v; })}
      {(['Face', 'Brow', 'Eyes', 'Nose', 'Mouth', 'Jaw', 'Ears'] as const).map((g) => <div key={g} className="wz-p3-group"><h3>{t(TERMS.group[g])}</h3>{details(g, 'skin')}</div>)}
      {swatches('p3EyeColor', EYES, s.eye, (p, c) => { p.eye = c; })}
      <div className="wz-p3-group"><h3>{t('p3Start')}</h3>{(['p3One', 'p3Two', 'p3Three'] as const).map((k, i) => slider(k, s.eth[i], (p, v) => { const e = [...p.eth] as [number, number, number]; e[i] = v; p.eth = e; }, 0.01, 1))}</div>
      {chips('p3Horns', HORNS, TERMS.horns, s.horns, (p, k) => { p.horns = k; })}{slider('p3Tusks', s.tusks, (p, v) => { p.tusks = v; }, 0, 1, 'all')}
    </>,
    hair: () => <>
      {chips('p3Style', STYLES, TERMS.hair, s.hair, (p, k) => { p.hair = k; })}
      {slider('p3Length', s.hairLength, (p, v) => { p.hairLength = v; }, 0.4, 1.6, 'all')}{slider('p3Volume', s.volume, (p, v) => { p.volume = v; }, 0, 1, 'all')}{slider('p3Curl', s.curl, (p, v) => { p.curl = v; }, 0, 1, 'all')}
      {slider('p3Part', s.part, (p, v) => { p.part = v; }, -0.45, 0.45, 'all')}{slider('p3Tuck', s.tuck, (p, v) => { p.tuck = v > 0.5 ? 1 : 0; }, 0, 1, 'all')}{slider('p3Gray', s.grey ?? 0, (p, v) => { p.grey = v; }, 0, 1, 'all')}
      {swatches('p3HairColor', HAIRS, s.hairColour, (p, c) => { p.hairColour = c; })}{slider('p3Brows', s.brows, (p, v) => { p.brows = v; }, 0, 1.6, 'all')}
      {chips('p3Beard', BEARDS, TERMS.beard, s.beard, (p, k) => { p.beard = k; })}{slider('p3BeardLength', s.beardLength, (p, v) => { p.beardLength = v; }, 0, 1, 'all')}
    </>,
    clothes: () => <>
      {chips('p3Outfit', OUTFITS, TERMS.outfit, s.outfit, (p, k) => { p.outfit = k; for (const row of ROWS) p[row] = 'set'; p.topColour = 0; p.feetColour = 0; p.headColour = 0; p.handsColour = 0; })}
      {wear('top', 'p3wTop', TOP_WORDS)}{wear('legs', 'p3wLegs', LEG_WORDS)}{wear('over', 'p3wOver', OVER_WORDS)}{wear('feet', 'p3wFeet', FEET_WORDS)}{wear('back', 'p3wBackRow', BACK_WORDS)}{wear('head', 'p3wHead', HEAD_WORDS)}{wear('hands', 'p3wHands', HANDS_WORDS)}
      {swatches('p3Main', CLOTHS, s.cloth1, (p, c) => { p.cloth1 = c; })}{swatches('p3Second', CLOTHS, s.cloth2, (p, c) => { p.cloth2 = c; })}{swatches('p3Trim', CLOTHS, s.cloth3, (p, c) => { p.cloth3 = c; })}
    </>,
    mood: () => <>
      {chips('p3Stance', STANCES, TERMS.stance, s.stance, (p, k) => { p.stance = k as PersonState['stance']; })}{details('Mood', 'skin')}
      {slider('p3Turned', s.yaw, (p, v) => { p.yaw = v; }, -0.6, 0.6, 'all')}{slider('p3Tilted', s.tilt, (p, v) => { p.tilt = v; }, -0.3, 0.3, 'all')}{slider('p3Nod', s.nod, (p, v) => { p.nod = v; }, -0.35, 0.35, 'all')}
    </>,
  };

  const save = () => {
    const v = view.current, canvas = host.current?.querySelector('canvas');
    if (!v || !canvas) return;
    v.fine(true);
    v.draw();
    const a = document.createElement('a');
    a.download = `${(name.trim() || 'person').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60)}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  // HER AS A 3D FILE, for Blender or Unity (Nick's studio plan): made on this computer at her press; nothing is kept and nothing is sent
  const [making, setMaking] = useState(false);
  const saveFile = () => {
    const v = view.current;
    if (!v || making) return;
    setMaking(true);
    window.setTimeout(() => {   // the button says it is busy before the making begins
      try {
        const a = document.createElement('a'), at = URL.createObjectURL(new Blob([v.file(name) as BlobPart], { type: 'model/gltf-binary' }));
        a.download = `${(name.trim() || 'person').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60)}.glb`;
        a.href = at;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(at), 20000);
      } finally { setMaking(false); }
    }, 40);
  };

  return (
    <>
      <div className={`wz-p3-stage${open ? '' : ' still'}`} data-p3-stage={ready} data-p3-look={s.picture} data-p3-seen-view={seen}>
        <div ref={host} className="wz-p3-host" role="img" aria-label={name} />
        {ready !== 'here' && <p className="wz-p3-say" role="status">{t(ready === 'no' ? 'p3No' : 'p3Wait')}</p>}
        {open && ready === 'here' && (
          <>
            <span className="wz-p3-seen">{(['head', 'half', 'whole'] as const).map((k) => <button key={k} type="button" className="wz-who-tool" data-p3-seen={k} aria-label={t(TERMS.seen[k])} title={t(TERMS.seen[k])} aria-pressed={seen === k} onClick={() => { hers.current = true; setSeen(k); stand(k); }}>{SEEN_MARK[k]}</button>)}</span>
            <span className="wz-p3-looks">{LOOKS.map((k) => <button key={k} type="button" className="wz-who-tool" data-p3-looks={k} aria-label={t(TERMS.look[k])} title={t(TERMS.look[k])} aria-pressed={s.picture === k} onClick={() => change('all', (p) => { p.picture = k; })}>{LOOK_MARK[k]}</button>)}</span>
          </>
        )}
      </div>
      {open && panel && createPortal(
        <div className="wz-p3-panel" data-p3-panel="">
          <div className="wz-p3-tabs" role="tablist" aria-label={t('p3Open')}>
            {TABS.map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} data-p3-tab={k} onClick={() => turnTo(k)}>{t(TERMS.tab[k])}</button>)}
          </div>
          <div className="wz-p3-body" role="tabpanel" aria-label={t(TERMS.tab[tab])}>{tabs[tab]()}</div>
          <div className="wz-p3-acts">
            {kept && kept.key === key
              ? <span className="wz-p3-kept" data-p3-kept="">{t('diceSilKept')} · <button type="button" data-p3-undo="" onClick={() => { kept.undo(); setKept(null); }}>{t('diceUndo')}</button></span>
              : <button type="button" className="wz-p3-use" data-p3-use="" disabled={ready !== 'here'} onClick={() => setKept({ key, undo: onUse({ e: '', p3: { v: P3_VERSION, n: toNumbers(state.current) } }) })}>{t('p3Use')}</button>}
            <button type="button" className="wz-p3-save" data-p3-save="" disabled={ready !== 'here'} onClick={save}>{t('p3Save')}</button>
            <button type="button" className="wz-p3-save" data-p3-file="" disabled={ready !== 'here' || making} aria-busy={making} onClick={saveFile}>{t('p3File')}</button>
          </div>
          <p className="wz-p3-note" data-p3-file-note="">{t('p3FileNote')}</p>
        </div>, panel,
      )}
    </>
  );
}
