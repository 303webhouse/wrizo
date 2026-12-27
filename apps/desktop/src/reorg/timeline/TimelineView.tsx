// THE TIMELINE, ONE MORE VIEW OF A BOARD THAT HOLDS EVENTS (Fable, Dec 26: "Timeline" on a Board showed her events as loose Cards, and no When). The World room's own Timeline laid on its side: a line, a mark for each When,
// her events over it and under it in turn. THE LAW IS THE EVENT CARD'S (store/eventKind.ts; Nick, Dec 23, 11:02 am): the app never sorts events and never corrects a When. They stand in the Board's one order, neighbours with
// one When at one mark; the distance between two marks says nothing; an event dragged along the line keeps its When, and one with none has a hollow mark.
// NOTHING NEW IS SAVED: the view is worked out from her Cards each time (store/worldRoom.ts reads them, as in the World room). It writes only what a Board already holds: an event's place in the order, its When, a new event.
import { faceKind } from '../CardFields';
import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent as Press } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { byWhen, timelineRows, type EventRow } from '../../store/worldRoom';
import { eventKindIds } from '../../store/eventKind';
import { stripCites } from '../../store/citeMarks';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { useFileUrl } from '../../store/useFileUrl';
import { KeptFigure } from '../KeptFigure';
import { readWho, type InEvents, type Someone } from './whoIn';
import type { Box } from '../../types';

export interface TimelineActs {
  open: (card: string) => void;
  menu: (card: string, x: number, y: number) => void;
  /** a new event after this one (null: first) */ add: (after: string | null) => void;
  /** this event to stand after that one (null: first); its words and its When stay */ move: (card: string, after: string | null) => void;
  /** her words for a When, on every event at that mark */ when: (cards: readonly string[], words: string) => void;
}

const NOBODY: InEvents = new Map();
const FACES = 5;     // faces on one event; past them, how many more
const FAR = 6;       // px the pointer goes before a press is a drag
const STEP = 18;     // px: the line's pattern in every look (styles/69-timeline.css)
const EDGE = 70;     // px from the side where the line rolls under a drag
const plain = (s: string): string => stripCites(s).replace(/(\s*#[^\s#]+)+\s*$/, '').trim();   // the tags at her line's end stand under it
// words from outside stay outside, as in a Card's own When (store/voiceWall.ts)
const wall = (e: ClipboardEvent<HTMLInputElement> | DragEvent<HTMLInputElement>): void => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };
const last = <T,>(a: readonly T[]): T => a[a.length - 1]!;

/** Someone who is in it: her picture, the person kept from the tray, or her initial. */
function Face({ who, of }: { who: Someone; of: string }) {
  const url = useFileUrl(who.picture);
  const own = url ? <img className="wz-tl-face" src={url} alt="" draggable={false} /> : <span className="wz-tl-face wz-tl-initial">{(who.name.trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase()}</span>;
  return <KeptFigure value={who.kept} of={of} head className="wz-tl-face" fallback={own} />;
}

/** A When at its mark: her words, or that there are none. A press writes it, for every event at the mark. */
function When({ words, label, none, onSave }: { words: string | null; label: string; none: string; onSave: (v: string) => void }) {
  const [on, setOn] = useState(false);
  const done = (v: string | null) => { setOn(false); if (v !== null && v.trim() !== (words ?? '')) onSave(v.trim()); };
  if (on) return (
    <input className="wz-tl-when-words" data-timeline-when-in="" autoFocus aria-label={label} defaultValue={words ?? ''} maxLength={80} onPaste={wall} onDrop={wall} onFocus={(e) => e.currentTarget.select()} onBlur={(e) => done(e.currentTarget.value)}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } else if (e.key === 'Escape') { e.preventDefault(); done(null); } }} />
  );
  return <button type="button" className="wz-tl-when-words" data-timeline-when-words="" title={words ? `${label}: ${words}` : label} onClick={() => setOn(true)}><span>{words ?? none}</span></button>;
}

export function TimelineView({ boxes, boardId, whole, lit, dimmed, acts }: { boxes: Box[]; boardId: string; /** a Board of events: every Card of it stands on the line. On a Board of other things its events stand alone */ whole: boolean; /** the event whose Card is open */ lit: string | null; /** what a filter leaves out */ dimmed?: ReadonlySet<string>; acts: TimelineActs }) {
  const { t } = useDeskLexicon();
  const kinds = eventKindIds(boxes, t('eventKind')), events = new Set(boxes.filter((b) => !!b.cardKind && kinds.has(b.cardKind)).map((b) => b.id));
  const rows = timelineRows({ id: boardId, name: '', boxes }, [], { event: t('eventKind'), when: t('eventFieldWhen') }).filter((r) => whole || events.has(r.card));
  const lines = byWhen(rows), n = lines.length;

  // the room it has: sizes go by the width (0 at a 1366 screen's, 1 at a 2560's, as the World room), the height is what is left of the window
  const root = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const read = () => { const r = el.getBoundingClientRect(); setRoom((was) => { const next = { w: Math.round(r.width), h: Math.max(320, Math.round(window.innerHeight - r.top - 22)) }; return was.w === next.w && was.h === next.h ? was : next; }); };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    window.addEventListener('resize', read);
    return () => { watch.disconnect(); window.removeEventListener('resize', read); };
  }, []);
  const wt = Math.min(1, Math.max(0, (room.w - 1180) / 1170));
  const card = 252 + 78 * wt, pad = card / 2 + 6, base = card / 2 + 14 + 6 * wt;
  // few events: the marks stand wider apart, up to a point; the line goes on to the window's edge
  const col = Math.min(base * 1.9, Math.max(base, (room.w - 2 * pad) / Math.max(1, n - 0.3)));
  const x = (i: number): number => Math.round((pad + i * col - 9) / STEP) * STEP + 9;   // on the line's own step, so a mark never falls between two of its pegs or ticks
  const width = Math.max(room.w, x(n - 1) + Math.max(pad, col * 0.5 + 44));

  // who is in each event, told after the line stands (./whoIn.ts)
  const [who, setWho] = useState<InEvents>(NOBODY);
  const said = rows.map((r) => `${r.card} ${r.name} ${r.words}`).join('\n');
  useEffect(() => readWho(boardId, boxes, { event: t('eventKind'), when: t('eventFieldWhen'), timeline: t('guideProjBoardTimeline') }, who === NOBODY ? 30 : 500, setWho), [boardId, said]);   // eslint-disable-line react-hooks/exhaustive-deps -- `said` is what is read of the Cards; while she types in one it waits for her

  // her place among the events: one stop for the keyboard, the arrows move along it
  const [at, setAt] = useState<string | null>(null);
  const here = rows.some((r) => r.card === at) ? at : rows[0]?.card ?? null;
  const refocus = useRef<string | null>(null);
  const seek = (id: string | undefined) => { if (!id) return; setAt(id); const e = root.current?.querySelector<HTMLElement>(`[data-timeline-event="${CSS.escape(id)}"]`); e?.focus({ preventScroll: true }); e?.closest('.wz-tl-mark')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  useLayoutEffect(() => { if (refocus.current) { const id = refocus.current; refocus.current = null; seek(id); } });
  // its Card shut again, the keyboard is back on the event it was
  const was = useRef(lit);
  useEffect(() => {
    const id = was.current;
    was.current = lit;
    if (!id || lit) return undefined;
    const frame = requestAnimationFrame(() => { const a = document.activeElement; if (!a || a === document.body) seek(id); });
    return () => cancelAnimationFrame(frame);
  }, [lit]);   // eslint-disable-line react-hooks/exhaustive-deps -- told once, as the Card goes

  // where an event stands after a move: `gap` g is the place before mark g (n: after the last)
  const place = (g: number): string | null => (g <= 0 ? null : last(lines[Math.min(g, n) - 1]!.rows).card);
  const markOf = (id: string): number => lines.findIndex((l) => l.rows.some((r) => r.card === id));
  const moveTo = (id: string, g: number) => {
    const k = markOf(id), alone = lines[k]?.rows.length === 1;
    if (k < 0 || (alone && (g === k || g === k + 1))) return;
    const after = place(g);
    if (after === id) return;
    refocus.current = id;
    acts.move(id, after);
  };

  // a drag along the line; a press that goes nowhere opens the Card
  const press = useRef<{ id: string; x0: number; pointer: number; on: boolean } | null>(null);
  const [held, setHeld] = useState<{ id: string; dx: number; gap: number } | null>(null);
  const stop = () => { press.current = null; setHeld(null); };
  const down = (e: Press<HTMLButtonElement>, id: string) => { if (e.button === 0 && e.pointerType !== 'touch') press.current = { id, x0: e.clientX, pointer: e.pointerId, on: false }; };
  const over = (e: Press<HTMLButtonElement>) => {
    const p = press.current, s = scroller.current;
    if (!p || !s) return;
    if (!p.on && Math.abs(e.clientX - p.x0) < FAR) return;
    if (!p.on) { p.on = true; e.currentTarget.setPointerCapture(p.pointer); }
    const r = s.getBoundingClientRect();
    if (e.clientX > r.right - EDGE) { s.scrollLeft += 14; p.x0 -= 14; } else if (e.clientX < r.left + EDGE && s.scrollLeft > 0) { s.scrollLeft -= 14; p.x0 += 14; }
    const along = e.clientX - r.left + s.scrollLeft;
    setHeld({ id: p.id, dx: e.clientX - p.x0, gap: Math.max(0, Math.min(n, Math.round((along - pad) / col + 0.5))) });
  };
  const up = () => { const h = held; const moved = press.current?.on; stop(); if (moved && h) { justDragged.current = true; moveTo(h.id, h.gap); } };
  const justDragged = useRef(false);
  useEffect(() => {
    if (!held) return undefined;
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); justDragged.current = true; stop(); } };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [held]);

  const keys = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const i = rows.findIndex((r) => r.card === id), k = markOf(id), to = e.key;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.altKey) { if (to === 'ArrowRight' || to === 'ArrowLeft') { e.preventDefault(); moveTo(id, to === 'ArrowRight' ? k + 2 : lines[k]!.rows.length > 1 ? k : k - 1); } return; }
    const go = to === 'ArrowRight' ? rows[i + 1] : to === 'ArrowLeft' ? rows[i - 1] : to === 'Home' ? rows[0] : to === 'End' ? last(rows) : to === 'ArrowDown' && markOf(rows[i + 1]?.card ?? '') === k ? rows[i + 1] : to === 'ArrowUp' && markOf(rows[i - 1]?.card ?? '') === k ? rows[i - 1] : undefined;
    if (!go) return;
    e.preventDefault();
    seek(go.card);
  };
  // the wheel rolls the line along: it has nowhere else to go
  useEffect(() => {
    const s = scroller.current;
    if (!s) return undefined;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || s.scrollWidth <= s.clientWidth) return;
      const col2 = (e.target as Element | null)?.closest?.('.wz-tl-events');
      if (col2 && col2.scrollHeight > col2.clientHeight + 1) return;   // a mark with many events rolls by itself
      e.preventDefault(); s.scrollLeft += e.deltaY;
    };
    s.addEventListener('wheel', wheel, { passive: false });
    return () => s.removeEventListener('wheel', wheel);
  }, []);

  const event = (r: EventRow) => { const cast = who.get(r.card) ?? []; return (
    <button key={r.card} type="button" className="wz-tl-event" data-timeline-event={r.card} data-lit={lit === r.card ? '' : undefined} data-off={dimmed?.has(r.card) ? '' : undefined} data-held={held?.id === r.card ? '' : undefined}
      tabIndex={r.card === here ? 0 : -1} aria-pressed={lit === r.card} style={held?.id === r.card ? ({ translate: `${held.dx}px 0` } as CSSProperties) : undefined}
      onFocus={() => setAt(r.card)} onKeyDown={(e) => keys(e, r.card)} onPointerDown={(e) => down(e, r.card)} onPointerMove={over} onPointerUp={up} onPointerCancel={stop}
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); acts.menu(r.card, e.clientX, e.clientY); }}
      onClick={() => { if (justDragged.current) { justDragged.current = false; return; } acts.open(r.card); }}>
      {plain(r.name) && <span className="wz-tl-name" data-head={plain(r.words) || boxes.some((b) => b.id === r.card && !!b.cardKind && !!faceKind(boxes, b)) ? '' : undefined}>{plain(r.name)}</span>}
      {r.asks ? <span className="wz-tl-asks">{r.asks}</span> : r.words ? <span className="wz-tl-words">{plain(r.words)}</span> : !plain(r.name) && <span className="wz-tl-asks">{t('worldWhatHappened')}</span>}
      {(cast.length > 0 || r.tags.length > 0) && (
        <span className="wz-tl-foot">
          {cast.length > 0 && <span className="wz-tl-cast" role="img" aria-label={cast.map((w) => w.name).join(', ')} title={cast.map((w) => w.name).join(', ')} data-timeline-cast={cast.map((w) => w.card).join(' ')}>{cast.slice(0, FACES).map((w) => <Face key={w.card} who={w} of={boardId} />)}{cast.length > FACES && <b>+{cast.length - FACES}</b>}</span>}
          {r.tags.length > 0 && <span className="wz-tl-tags">{r.tags.slice(0, 3).map((g) => <i key={g}>#{g}</i>)}</span>}
        </span>
      )}
    </button>
  ); };

  return (
    <div className="wz-tl" ref={root} data-timeline="" data-holding={held ? '' : undefined} style={{ '--wt': wt, '--tl-card': `${Math.round(card)}px`, '--tl-col': `${Math.round(col)}px`, height: room.h || undefined } as CSSProperties}>
      <div className="wz-tl-scroll" ref={scroller}>
        <div className="wz-tl-run" role="list" aria-label={t('boardViewTimeline')} style={{ width }}>
          <span className="wz-tl-line" aria-hidden="true" />
          {lines.map((line, i) => (
            <div key={line.rows[0]!.card} role="listitem" className="wz-tl-mark" data-timeline-when={line.when ?? ''} data-side={i % 2 ? 'under' : 'over'} style={{ left: x(i) }}>
              <i className="wz-tl-pin" aria-hidden="true" />
              <When words={line.when} label={t('eventFieldWhen')} none={t('worldNoWhen')} onSave={(v) => acts.when(line.rows.map((r) => r.card), v)} />
              <div className="wz-tl-events" data-many={line.rows.length > 2 ? '' : undefined}>{line.rows.map(event)}</div>
            </div>
          ))}
          {/* a + between two marks and before the first comes under the pointer; the one after the last always stands: what happens next */}
          {Array.from({ length: n + 1 }, (_, g) => (
            <button key={`+${g}`} type="button" className="wz-tl-add" data-timeline-add={g} data-end={g === n ? '' : undefined} aria-label={t('worldAddEvent')} title={t('worldAddEvent')} style={{ left: g === n ? (n ? x(n - 1) + Math.round(Math.max(col * 0.5, 44)) : x(0)) : g === 0 ? Math.round(x(0) - Math.min(col * 0.5, pad - 16)) : x(g) - Math.round(col / 2) }} onClick={() => acts.add(place(g))}>+</button>
          ))}
          {held && <i className="wz-tl-drop" aria-hidden="true" style={{ left: held.gap === 0 ? Math.round(x(0) - Math.min(col * 0.5, pad - 16)) : held.gap === n ? x(n - 1) + Math.round(col / 2) : x(held.gap) - Math.round(col / 2) }} />}
          {!n && <button type="button" className="wz-tl-first" data-timeline-first="" style={{ left: x(0) }} onClick={() => acts.add(null)}>{t('worldWhatHappened')}</button>}
        </div>
      </div>
    </div>
  );
}
