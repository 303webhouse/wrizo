// FACES: THE WINDOW (INK; Fable's cast\brief.md, sections 3 and 4). A window, not a tray: whole people walk in; she presses the one who comes closest and he stands large at the left; she presses what is wrong
// on him and the choices, at the right, are him with each nose. The words above the choices do the same for a hand that would rather press a word, and for the keyboard. Age is the only slider.
// Everything it decides is walk.ts; the drawing is cast.js, as given. Nothing is kept here but what she Keeps.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { tabRound, useHeldFocus } from '../../reorg/exportShell';
import { faceValue } from '../../store/keptPerson';
import { whisperLine } from '../../store/voiceWall';
import type { DiceUndo } from '../dice/host';
import { draw, places, type Light, type Who } from './cast';
import { holdUndo } from './keptUndo';
import { choicesFor, frameOf, howMany, PARTS, say, walkIn, walkNear, years, type Part } from './walk';
import { hintsOf } from './cardHints';
import type { FacesAsk } from './askFaces';
import { closeFaces } from './askFaces';
import '../../styles/70-faces.css';

const PART_WORD: Record<Part, DeskTermId> = { hair: 'facesHair', hairInk: 'facesHairColor', head: 'facesHead', nose: 'facesNose', eyes: 'facesEyes', brows: 'facesBrows', mouth: 'facesMouth', beard: 'facesBeard', skin: 'facesSkin', weight: 'facesWeight', mood: 'facesMood', ear: 'facesEars', coat: 'facesClothes', extras: 'facesExtras' };
const LIGHTS: ReadonlyArray<[Light, DeskTermId, string]> = [
  ['day', 'facesDay', '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>'],
  ['moon', 'facesMoon', '<path d="M19.5 14.3A8 8 0 1 1 9.7 4.5a6.4 6.4 0 0 0 9.8 9.8z"/>'],
  ['noir', 'facesNoir', '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor"/>'],
  ['candle', 'facesCandle', '<path d="M12 3.2c2.6 2.7 3.6 4.4 3.6 6.1a3.6 3.6 0 0 1-7.2 0c0-1.7 1-3.4 3.6-6.1z"/><path d="M9.3 14.5h5.4v6.3H9.3z"/>'],
];
const stop = (e: SyntheticEvent) => e.stopPropagation();   // a window over the app: no press of hers reaches the Board or the Page under it

/** one person on a canvas that keeps its box; drawn again when she, the light or the box changes */
function Face({ who, light, zoom = null }: { who: Who; light: Light; zoom?: number | null }) {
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
    if (!cv || !bw || !bh) return;
    const d = Math.min(3, window.devicePixelRatio || 1), w = Math.max(1, Math.round(bw * d)), h = Math.max(1, Math.round(bh * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    draw(c, who, { ...frameOf(w, h, zoom), light });
  }, [who, light, zoom, box]);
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
  const [seed, setSeed] = useState(() => (Math.random() * 1e6) | 0);
  const [held, setHeld] = useState<Who>({});
  const [from] = useState(() => ({ seed, said: ask.card ? hintsOf(ask.card.words) : {} }));   // what the Card says sets where the first throw begins, and only that one
  const [who, setWho] = useState<Who | null>(null);   // null: they walk in
  const [part, setPart] = useState<Part>('nose');
  const [light, setLight] = useState<Light>('day');
  const [hint, setHint] = useState(true);
  const [spot, setSpot] = useState<{ x: number; y: number; r: number; n: number } | null>(null);
  const [room, setRoom] = useState<[number, number]>([0, 0]);
  const walkBox = useRef<HTMLDivElement>(null);
  const picks = useRef<HTMLDivElement>(null);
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
    setHeld({});
  };
  const takeBack = () => { kept?.undo(); setKept(null); big.current?.focus({ preventScroll: true }); };
  const grid = howMany(room[0], room[1]);
  const walk = !room[0] ? [] : seed === from.seed ? walkNear(seed, from.said, held, grid.n) : walkIn(seed, held, grid.n);
  const choices = who ? choicesFor(who, part) : [];
  const now = Math.max(0, choices.findIndex((c) => c.on));
  const roll = () => { setSeed((s) => s + 1); setWho(null); };
  const startOver = () => { setHeld({}); setSeed((s) => s + 1); };
  const take = (w: Who) => { setWho(w); window.setTimeout(() => big.current?.focus({ preventScroll: true }), 0); };
  const choose = (p: Part) => { setPart(p); setHint(false); };
  const pressFace = (e: MouseEvent<HTMLButtonElement>) => {
    if (!who || e.detail === 0) return;   // a key's press: the words are her way
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, all = places(who, frameOf(r.width, r.height));
    let best: Part | null = null, near = 1e9;
    for (const p of PARTS) { const at = p.spot && all[p.spot]; if (!at) continue; const d = Math.hypot(x - at[0], y - at[1]) / at[2]; if (d < near) { near = d; best = p.id; } }
    if (!best) return;
    choose(best);
    const at = all[PARTS.find((p) => p.id === best)!.spot!];
    setSpot({ x: at[0], y: at[1], r: at[2], n: Date.now() });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); return; }
    e.stopPropagation();
    if (kept && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); takeBack(); return; }
    if (e.key === 'Tab') tabRound(e, win.current);
  };
  const close = PARTS.find((p) => p.id === part)!.close;
  return createPortal(
    <div className="wz-faces-over" onClick={stop} onMouseDown={stop} onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
      <div ref={win} className="wz-faces" data-faces-window="" data-view={who ? 'one' : 'walk'} role="dialog" aria-label={t('facesDoor')} tabIndex={-1} onKeyDown={onKey}>
        <header className="wz-faces-head">
          <b>{t('facesDoor')}</b>
          <button type="button" className="wz-faces-x" data-faces-close="" aria-label={t('facesClose')} title={t('facesClose')} onClick={shut}>✕</button>
        </header>
        {!who ? (
          <div className="wz-faces-walk">
            <div className="wz-faces-ask">
              <p>{t('facesWho')}<small>{t(Object.keys(held).length ? 'facesHeld' : 'facesWhoSub')}</small></p>
              {Object.keys(held).length > 0 && <button type="button" className="wz-faces-btn" data-faces-over="" onClick={startOver}>{t('facesStartOver')}</button>}
            </div>
            <div className="wz-faces-walkbox" ref={walkBox}>
              <div className="wz-faces-nine" data-faces-walk="" role="group" aria-label={t('facesWho')} style={{ gridTemplateColumns: `repeat(${grid.across}, 1fr)`, gridTemplateRows: `repeat(${grid.rows}, 1fr)` }} onKeyDown={arrows}>
                {walk.map((w, i) => <button key={`${seed}-${i}`} type="button" className="wz-faces-face" data-faces-person={i} tabIndex={i === 0 ? 0 : -1} aria-label={say(w)} onClick={() => take(w)}><Face who={w} light={light} /></button>)}
              </div>
            </div>
          </div>
        ) : (
          <div className="wz-faces-one">
            <div className="wz-faces-left">
              <button ref={big} type="button" className="wz-faces-stage" data-faces-big="" aria-label={say(who)} onClick={pressFace}>
                <Face who={who} light={light} />
                {hint && <span className="wz-faces-hint">{t('facesPress')}</span>}
                {spot && <i key={spot.n} className="wz-faces-spot" style={{ left: spot.x, top: spot.y, width: spot.r * 2, height: spot.r * 2 }} />}
              </button>
              {ask.card?.name && <p className="wz-faces-said" data-faces-said=""><b>{ask.card.name}</b>{ask.card.line && <span>{ask.card.line}</span>}</p>}
            </div>
            <div className="wz-faces-side">
              <div className="wz-faces-parts" role="group" aria-label={t('facesParts')}>
                {PARTS.map((p) => <button key={p.id} type="button" className="wz-faces-chip" data-faces-part={p.id} aria-pressed={part === p.id} data-held={p.id in held || undefined} onClick={() => choose(p.id)}>{t(PART_WORD[p.id])}</button>)}
              </div>
              <div className="wz-faces-picks" data-faces-picks={part} ref={picks} role="group" aria-label={t(PART_WORD[part])} onKeyDown={arrows}>
                {choices.map((c, i) => {
                  const name = part === 'weight' ? t(c.name as DeskTermId) : c.name;
                  return <button key={`${part}-${c.key}`} type="button" className="wz-faces-face" data-faces-pick={c.key} tabIndex={i === now ? 0 : -1} aria-pressed={c.on} aria-label={name} title={name}
                    onClick={() => { setWho(c.who); setHeld((h) => ({ ...h, ...c.set })); }}><Face who={c.who} light={light} zoom={close} /></button>;
                })}
              </div>
            </div>
          </div>
        )}
        <footer className="wz-faces-foot">
          {who && <label className="wz-faces-age"><span>{t('facesAge')}</span>
            <input type="range" min={0} max={1} step={0.01} data-faces-age="" value={who.age ?? 0.5} aria-valuetext={String(years(who.age ?? 0.5))} onChange={(e) => { const age = Number(e.target.value); setWho((w) => (w ? { ...w, age } : w)); setHeld((h) => ({ ...h, age })); }} />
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
