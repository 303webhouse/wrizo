// SILHOUETTES: THE TRAY'S FIFTH TOOL (INK, Dec 23; silhouettes brief, section 3, and Fable's arrangement of 11:13 pm; the Wrizors may better it on top). Fetched by studio/dice/studioDice.tsx on the first press of the tool and not before: a Page loads none of it.
// A sheet of twelve on one ground line stands over the bar. Pointing at one (the pointer, or the arrows in the sheet) lets the open Card's Portrait try her on (tried.ts); pressing one (or Enter) makes her the one, with a brass bar under her feet.
// The bar: the worlds (one button, a list above it), seven small pictures of the person she has, each with its padlock, In Color with its swatches, the arrow back and Roll Again. A press on a picture or a swatch opens its choices on the sheet,
// where the twelve stood: the same person once for each shape or colour; a press takes it and the choices stay open (a shape she picked by hand locks itself); the picture again, Escape or Roll Again bring the twelve back with her first.
// Nothing is saved, sent or written to a Page here, no AI is called, and a shape's name is never drawn (it is for a screen reader only).
// THE WRIZORS' MOVES (Fable, Dec 24, 3:48 pm): nothing of hers is lost (a shut padlock stays on the bar; a world rolls at once; shut, the tray opens as she left it until she leaves the app), the one she pressed stands on the large sheet until she keeps them,
// presses another or shuts the tray; the choices of a head are cut close, in two rows; the twelve are spread across the strip.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { quiet, reduce, standing, trayStart, COLOUR_OPENS, type Open, type TrayAction, type TrayState } from './tray';
import { WORLDS, type Kind, type Person } from './throw';
import { blackOf } from './colours';
import { say } from './draw';
import { tryOn } from './tried';
import type { DiceKeep } from '../dice/host';
import { keepValue } from './kept';
import { cellAt, CLOSE, closeBox, EDGE, gridInner, gridOf, HIGH, hit, KIND_WORD, PARTS, sheetInner, sheetOf, spreadGap, thumbSvg, WORLD_WORD } from './view';

// THE TRAY OPENS AS SHE LEFT IT, until she leaves the app: her twelve, worlds, padlocks, colors and the one she pressed (and whether she has kept them). Memory only: nothing is saved
let left: { s: TrayState; kept: string | null; on: string | null } | null = null;   // on: whose Card it was. Opened on somebody else's, the twelve, the worlds and the padlocks are there and nobody is pressed: one person's shape never stands on another's sheet by itself (Fable, Dec 24). Shut and opened with no Card at all, it is as she left it, and still remembers whose it was

const holdFocus = (e: MouseEvent) => e.preventDefault();
const Lock = ({ shut }: { shut: boolean }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7.5" rx="1" fill={shut ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" />
    <path d={shut ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 5 0'} fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const Back = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 3.5 2.5 7.5l4 4M3 7.5h6.5a4 4 0 0 1 0 8H8" transform="translate(0 -1.5)" /></svg>
);
/** In Color's small round of three colours */
const Round = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" /><circle cx="8" cy="4.6" r="2" fill="#E0A030" /><circle cx="5.2" cy="9.6" r="2" fill="#3C8DAD" /><circle cx="10.8" cy="9.6" r="2" fill="#B3453B" /></svg>
);
/** a small picture drawn once per person and part: the svg is made by the engine from our own shapes, never from her words */
const Pic = ({ p, kind, id }: { p: Person; kind: Kind; id: string }) => <span className="wz-ppl-pic" dangerouslySetInnerHTML={{ __html: thumbSvg(p, kind, id) }} />;
const isKind = (o: Open): o is Kind => !COLOUR_OPENS.includes(o);

/** `from` is a state to begin in (the checks draw the tray as it stands once she has pressed one); the app gives none: the tray opens with a throw of twelve */
export default function PeopleTray({ t, active, onShut, from, listShown = false, keep, keptShown = false }: { t: (term: DeskTermId) => string; active: boolean; onShut: () => void; from?: TrayState; listShown?: boolean; keep?: DiceKeep; keptShown?: boolean }) {
  const [s, setS] = useState<TrayState>(() => from ?? (left ? { ...left.s, pointed: null, ...(keep?.card && left.on && left.on !== keep.card ? { chosen: null, opened: null } : {}) } : trayStart(Math.floor(Math.random() * 0x100000000))));
  const [keptKey, setKeptKey] = useState<string | null>(() => (from ? null : left?.kept ?? null));   // who she has kept: they no longer stand on the large sheet as somebody tried on
  useEffect(() => { if (!from) left = { s, kept: keptKey, on: keep?.card ?? (left && left.s.chosen === s.chosen ? left.on : null) }; }, [from, s, keptKey, keep?.card]);
  const act = (a: TrayAction) => setS((cur) => reduce(cur, a));
  const [worldsOpen, setWorldsOpen] = useState(listShown);
  // Keep pressed: the person kept, the Card she went to, and the one Undo of it (`keptShown` is for the checks). A new Person's Card is known once the press has opened it
  const [kept, setKept] = useState<{ key: string; at: string | null; undo: () => void } | null>(() => (keptShown ? { key: '*', at: null, undo: () => {} } : null));
  const onCard = keep?.card ?? null;
  useEffect(() => { if (kept && kept.at === null && onCard) setKept({ ...kept, at: onCard }); }, [kept, onCard]);
  const [listAt, setListAt] = useState<{ left: number; bottom: number; maxH: number } | null>(null);      // where the list stands on the screen: over the bar, rising as far as it needs      // (the list of worlds shut: `listShown` is for the checks)
  const st = useMemo(() => standing(s), [s]);
  const people = st.people;
  const sheet = useRef<HTMLDivElement>(null), worldBox = useRef<HTMLDivElement>(null), wide = useRef(false);
  const [room, setRoom] = useState<{ w: number; h: number; full: number }>({ w: 0, h: 0, full: 0 });   // the sheet's own size, for the spread of the twelve and the two rows; `full`: with the bar's own height, or a bar left over from the choices held itself up
  useEffect(() => {
    const el = sheet.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const seeing = new ResizeObserver(() => setRoom((was) => (el.clientWidth && (was.w !== el.clientWidth || was.h !== el.clientHeight || was.full !== el.offsetHeight) ? { w: el.clientWidth, h: el.clientHeight, full: el.offsetHeight } : was)));
    seeing.observe(el);
    return () => seeing.disconnect();
  }, []);
  const close = st.choices && s.opened !== null ? CLOSE[s.opened] ?? null : null;
  const grid = close ? gridOf(people.length, room.w, room.h) : null;
  const box = useMemo(() => (close ? closeBox(people, close) : ''), [people, close]);
  const gap = st.choices ? undefined : spreadGap(people, room.w, room.full);
  const at = useMemo(() => sheetOf(people, gap), [people, gap]);
  const inner = useMemo(() => (grid ? gridInner(people, box, grid, st.bar, s.pointed, st.split) : sheetInner(people, at, st.bar, s.pointed, st.split)), [people, at, box, grid?.cell, grid?.cols, st.bar, s.pointed, st.split]);   // eslint-disable-line react-hooks/exhaustive-deps
  const me: Person | null = s.chosen !== null && s.line[s.chosen] ? (s.colour ? s.line[s.chosen] : blackOf(s.line[s.chosen])) : null;
  wide.current = !!st.choices;
  const word = (o: Open): string => t(isKind(o) ? KIND_WORD[o] : o === 'set' ? 'diceSilClothes' : o === 'skin' ? 'diceSilSkin' : 'diceSilHair');

  // the open Card's Portrait tries on whoever is pointed at (in the twelve or in the choices), while the tool is the one in front and the tray is open
  const stands = me && JSON.stringify(me) !== keptKey ? me : null;   // the one she pressed stands on the large sheet until she keeps them, presses another or shuts the tray
  const tried = s.pointed !== null ? people[s.pointed] ?? null : stands;
  useEffect(() => { tryOn(active ? tried : null); }, [active, tried]);
  useEffect(() => () => tryOn(null), []);
  // the list of worlds shuts at a press anywhere else
  useEffect(() => {
    if (!worldsOpen) return;
    const away = (e: Event) => { if (!worldBox.current?.contains(e.target as Node)) setWorldsOpen(false); };
    const shut = () => setWorldsOpen(false);
    document.addEventListener('pointerdown', away, true); window.addEventListener('resize', shut);
    return () => { document.removeEventListener('pointerdown', away, true); window.removeEventListener('resize', shut); };
  }, [worldsOpen]);
  // the choices scroll sideways, with the wheel too; the one she has stands in the middle when they open, and the one pointed at is never out of sight
  useEffect(() => {
    const el = sheet.current; if (!el) return;
    const wheel = (e: WheelEvent) => { if (wide.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); el.scrollLeft += e.deltaY; } };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const seen = st.choices ? (s.pointed ?? st.bar) : null;
  useEffect(() => {
    const el = sheet.current, svg = el?.querySelector('svg'); if (!el || !svg || !st.choices || seen === null || at.from[seen] === undefined) return;
    const across = grid ? grid.width : at.width + 2 * EDGE, k = svg.getBoundingClientRect().width / across; if (!k) return;
    const l = (grid ? cellAt(grid, seen)[0] : at.from[seen] + EDGE) * k, r = (grid ? cellAt(grid, seen)[0] + grid.cell : at.to[seen] + EDGE) * k;
    if (s.pointed === null) el.scrollLeft = Math.max(0, (l + r) / 2 - el.clientWidth / 2);
    else if (l < el.scrollLeft) el.scrollLeft = Math.max(0, l - 8);
    else if (r > el.scrollLeft + el.clientWidth) el.scrollLeft = r - el.clientWidth + 8;
  }, [s.opened, seen, at]);

  const whereOf = (e: { clientX: number; clientY?: number }): number | null => {
    const svg = sheet.current?.querySelector('svg'); if (!svg) return null;
    const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    if (!r.width) return null;
    const scale = Math.min(r.width / vb.width, r.height / vb.height), used = vb.width * scale, left = r.left + (r.width - used) / 2;      // the twelve are fitted: one scale, centred; the choices are as wide as they are, and scroll
    if (grid) {      // two rows of squares: no dead ground between them either
      const step = grid.cell + grid.gap, col = Math.floor(((e.clientX - r.left) / scale + grid.gap / 2) / step), row = Math.floor((((e as { clientY?: number }).clientY ?? r.top) - r.top) / scale / step);
      const i = Math.max(0, Math.min(grid.rows - 1, row)) * grid.cols + Math.max(0, Math.min(grid.cols - 1, col));
      return i < people.length ? i : null;
    }
    return hit(at.from, at.to, (e.clientX - left) / scale + vb.x);
  };
  // Escape takes the choices off the sheet (the twelve come back) before it shuts the tray, and the list of worlds before either
  const escape = (e: KeyboardEvent): boolean => {
    if (e.key !== 'Escape') return false;
    if (worldsOpen) { e.stopPropagation(); setWorldsOpen(false); return true; }
    if (s.opened !== null) { e.stopPropagation(); act({ t: 'shut' }); return true; }
    return false;
  };
  const onKeys = (e: KeyboardEvent) => {
    if (escape(e)) return;
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : grid && e.key === 'ArrowDown' ? grid.cols : grid && e.key === 'ArrowUp' ? -grid.cols : 0;
    if (by) { e.preventDefault(); e.stopPropagation(); act({ t: 'arrow', by }); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); e.stopPropagation(); act({ t: 'point', i: e.key === 'Home' ? 0 : people.length - 1 }); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); act({ t: 'enter' }); }
  };

  const worldsWord = !s.worlds ? t('diceSilAny') : s.worlds.length === 1 ? t(WORLD_WORD[s.worlds]) : t('diceSilMany').replace('{n}', String(s.worlds.length));
  const sheetLabel = s.opened !== null ? word(s.opened) : t('diceSilSheet');

  return (<>
    <div className="wz-ppl-sheetwrap" data-ppl-sheetwrap="" hidden={!active} onKeyDown={(e) => { if (e.target === e.currentTarget) escape(e); }}>
      <div ref={sheet} className="wz-ppl-sheet" data-ppl-sheet="" data-ppl-choices={s.opened ?? undefined} role="listbox" aria-label={sheetLabel} tabIndex={0} aria-activedescendant={s.pointed !== null ? `wz-ppl-p${s.pointed}` : undefined}
        onKeyDown={onKeys} onBlur={() => act({ t: 'point', i: null })}
        onPointerMove={(e) => act({ t: 'point', i: whereOf(e) })} onPointerLeave={() => act({ t: 'point', i: null })}
        onClick={(e) => { const i = whereOf(e); if (i !== null) { setKeptKey(null); act({ t: 'press', i }); } }}>
        <svg key={`${s.count}-${s.opened ?? ''}`} className={`wz-ppl-line${st.choices ? ' wz-ppl-wide' : ''}${grid ? ' wz-ppl-grid' : ''}`} viewBox={grid ? `0 0 ${grid.width} ${grid.height}` : at.box} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"
          style={grid ? { width: grid.width, height: grid.height } : st.choices ? { width: `calc(var(--ppl-h) * ${(at.width + 2 * EDGE) / HIGH})` } : undefined} dangerouslySetInnerHTML={{ __html: inner }} />
        {people.map((p, i) => <span key={i} id={`wz-ppl-p${i}`} role="option" aria-selected={st.bar === i} className="wz-ppl-sr">{say(p)}</span>)}
      </div>
      {!st.choices && <span className="wz-dice-tag wz-ppl-tag" data-ppl-rolled="">{t('diceRolled')}</span>}   {/* over what was rolled, never over her choices */}
      <button type="button" className="wz-dice-shut wz-ppl-shut" aria-label={t('diceClose')} title={t('diceClose')} onClick={onShut}>{'×'}</button>
    </div>

    <div className="wz-dice-body wz-ppl" data-dice-view="people" hidden={!active} onKeyDown={(e) => { escape(e); }}>
      <div className="wz-ppl-worldbox" ref={worldBox}>
        <button type="button" className="wz-ppl-worldbtn" data-ppl-worldbtn="" aria-haspopup="listbox" aria-expanded={worldsOpen} aria-label={`${t('diceSilWorlds')}: ${worldsWord}`} onMouseDown={holdFocus} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setListAt({ left: Math.round(r.left), bottom: Math.round(window.innerHeight - r.top + 8), maxH: Math.max(120, Math.round(r.top - 20)) }); setWorldsOpen((o) => !o); }}>
          {worldsWord}<span aria-hidden="true"> {'▾'}</span>
        </button>
        {worldsOpen && (
          <div className="wz-ppl-worldlist" role="listbox" aria-multiselectable="true" aria-label={t('diceSilWorlds')} style={listAt ? { left: listAt.left, bottom: listAt.bottom, maxHeight: listAt.maxH } : undefined}>
            <button type="button" role="option" className="wz-ppl-world" data-ppl-any="" aria-selected={!s.worlds} onMouseDown={holdFocus} onClick={() => act({ t: 'anyworld' })}>{t('diceSilAny')}</button>
            {[...WORLDS].map((w) => (
              <button key={w} type="button" role="option" className="wz-ppl-world" data-ppl-world={w} aria-selected={s.worlds.includes(w)} onMouseDown={holdFocus} onClick={() => act({ t: 'world', letter: w })}>{t(WORLD_WORD[w])}</button>
            ))}
          </div>
        )}
      </div>
      <button type="button" className="wz-ppl-ink" data-ppl-ink="" aria-pressed={s.colour} aria-label={t('diceSilColor')} title={t('diceSilColor')} onMouseDown={holdFocus} onClick={() => act({ t: 'ink' })}><Round /></button>
      <div className="wz-ppl-colours" data-ppl-waiting={me ? undefined : ''}>
        {s.colour && (
          <span className="wz-ppl-swatches" data-ppl-paints="">
            {COLOUR_OPENS.map((o) => {
              const c = me?.colours;
              return (
                <button key={o} type="button" className="wz-ppl-sw" data-ppl-swatch={o} disabled={!me} aria-pressed={s.opened === o} aria-label={word(o)} title={word(o)} onMouseDown={holdFocus} onClick={() => act({ t: 'open', kind: o })}>
                  <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
                    {o === 'set'
                      ? <><rect x="1" y="2" width="5.3" height="14" fill={c?.main ?? '#8a8f94'} /><rect x="6.35" y="2" width="5.3" height="14" fill={c?.second ?? '#8a8f94'} /><rect x="11.7" y="2" width="5.3" height="14" fill={c?.trim ?? '#8a8f94'} /></>
                      : <circle cx="9" cy="9" r="7.5" fill={(o === 'skin' ? c?.skin : c?.hair) ?? '#8a8f94'} />}
                  </svg>
                </button>
              );
            })}
          </span>
        )}
      </div>
      {s.released.length > 0 && <span className="wz-dice-note wz-ppl-letgo" data-ppl-letgo="">{t('diceSilLetGo').replace('{parts}', s.released.map((k) => word(k)).join(', '))}</span>}

      {/* until a figure stands there is nothing to say about one: the seven and their locks keep their room and are not drawn (Fable, Dec 24). A SHUT padlock and its picture stay, whoever is or isn't pressed */}
      <div className="wz-ppl-parts" role="group" aria-label={t('diceSil')}>
        {PARTS.map((k) => {
          const locked = s.locks[k], shut = locked !== undefined;
          const shownP: Person | null = shut ? { ...(me ?? people[0]), [k]: locked } as Person : me, none = !!shownP && shownP[k] === 'none';
          return (
            <span key={k} className="wz-ppl-part" data-ppl-part={k} data-ppl-waiting={me || shut ? undefined : ''}>
              <button type="button" className="wz-ppl-partpic" data-ppl-pic={k} disabled={!me} aria-pressed={s.opened === k} aria-label={word(k)} title={word(k)} onMouseDown={holdFocus} onClick={() => act({ t: 'open', kind: k })}>
                <span className="wz-ppl-thumb">{!shownP || none ? <span className="wz-ppl-dash" /> : <Pic p={shownP} kind={k} id={`k-${k}`} />}</span>
                <span className="wz-ppl-word" aria-hidden="true">{word(k)}</span>
              </button>
              <button type="button" className="wz-dice-lock wz-ppl-lock" data-ppl-lock={k} disabled={!me && !shut} aria-pressed={shut} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${word(k)}`} title={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${word(k)}`} onMouseDown={holdFocus} onClick={() => act({ t: 'lock', kind: k })}><Lock shut={shut} /></button>
            </span>
          );
        })}
      </div>

    </div>

    <div className="wz-dice-end wz-ppl-end" hidden={!active} onKeyDown={(e) => { escape(e); }}>
      <button type="button" className="wz-ppl-back" data-ppl-back="" disabled={!s.before.length} aria-label={t('diceSilBefore')} title={t('diceSilBefore')} onMouseDown={holdFocus} onClick={() => act({ t: 'back' })}><Back /></button>
      {keep && (kept && (kept.key === '*' || (kept.key === JSON.stringify(me) && (!kept.at || !onCard || kept.at === onCard))) ? (   /* with another Person's Card open, the same person can be kept there too */
        <span className="wz-dice-done wz-ppl-kept" data-ppl-kept="">{t('diceSilKept')}<span aria-hidden="true"> · </span>
          <button type="button" data-ppl-undo="" onMouseDown={holdFocus} onClick={() => { kept.undo(); setKept(null); setKeptKey(null); }}>{t('diceUndo')}</button>
        </span>
      ) : (
        <button type="button" className="wz-ppl-keep" data-ppl-keep="" disabled={!me} onMouseDown={holdFocus} onClick={() => { if (me) { setKept({ key: JSON.stringify(me), at: onCard, undo: keep.press(keepValue(me)) }); setKeptKey(JSON.stringify(me)); } }}>{keep.here ? t('diceSilKeep') : t('diceSilKeepNew')}</button>
      ))}
      <button type="button" className="wz-dice-go" data-ppl-roll="" disabled={quiet(s)} onMouseDown={holdFocus} onClick={() => act({ t: 'roll' })}><span>{t('diceAgain')}</span></button>
    </div>
  </>);
}
