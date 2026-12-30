// A PIN IN NOMAD IS AN OPEN CIRCLE, AND A PINNED PROJECT'S OPENS (Nick, Dec 30, 7:14 am: "make the pinned project/page icons an open circle with a glyph corresponding to the first letter of the title (skipping "The" or "A", e.g.) or whatever
// graphic/color the User has customized, and when the User rolls their mouse over it, in addition to a brass hover effect, a new group of circles should pop and populate out"; Fable, 7:21 am, m to q). Nomad alone for now.
//   In the ring: the picture, the icon, the letters or the color she gave it, or else the first letter of its title (Fable draws Nomad's own letters; until Nick says yes it is the plain one in Figtree 500).
//   The pointer on a pinned Project: brass, and after a fifth of a second up to three circles at its right: the last Page she was on there, the last Board, and an answer she has not seen. What there is none of is not shown.
//   The pointer on the Page's or the Board's: a column runs down from it, the Project's Pages or Boards as Projects has them, newest first, five in sight, the wheel for the rest. The title of what she is on stands beside it at once: it is hers.
//   They stay while the pointer is on its way and go four tenths of a second after it has left them all. By keys: Right brings them out, Down goes along, Enter opens, Esc shuts. A press on the pin itself opens the Project as it always did.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as Keys } from 'react';
import { createPortal } from 'react-dom';
import { getJournalEntry } from '../store/persistence';
import { openMenuAt } from '../store/menusDrawers';
import { PinGlyph } from '../reorg/pinIcons';
import { listOf, plansOfPages, projectOfEntry } from '../reorg/railData';
import { useOneWords } from '../reorg/panels/onePages';
import { chosenColour, letterInk } from '../reorg/RailBox';
import { useBoxes } from '../reorg/railMemory';
import type { Pin } from '../reorg/pins';
import type { JournalEntry } from '../types';
import { drawnFor, OwnLetter } from './ownLetters';
import { lastOn, useAnswersWaiting } from './pinPlaces';
import '../styles/nomad-pins.css';

const COME = 200, GO = 400, IN_SIGHT = 5;
/** Its first letter: The, An and A do not count, unless they are all there is. */
export const firstLetter = (title: string): string => { const t = title.replace(/^[^\p{L}\p{N}]+/u, ''), rest = t.replace(/^(the|an|a)\s+(?=.*[\p{L}\p{N}])/iu, ''); return ((rest.match(/[\p{L}\p{N}]/u) ?? t.match(/[\p{L}\p{N}]/u))?.[0] ?? '·').toUpperCase(); };
/** What stands in a circle for a title. */
const Letter = ({ of }: { of: string }) => { const l = firstLetter(of); return drawnFor(l) ? <OwnLetter letter={l} /> : <>{l}</>; };
const newest = (a: JournalEntry, b: JournalEntry): number => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);
/** A mark as Nomad's sheets draw it somewhere on the screen, asked of the thing itself. */
const maskOf = (q: string): string => { const e = document.querySelector(q), m = e ? getComputedStyle(e, '::before').webkitMaskImage : ''; return m && m !== 'none' ? m : ''; };
interface Place { id: string; entry: JournalEntry; title: string }
type Kind = 'page' | 'board' | 'feedback';

let shutOther: (() => void) | null = null;   // one Project's circles at a time

export default function PinRing({ pin, name, travel }: { pin: Pin; name: string; travel: (e: JournalEntry) => void }) {
  const w = useOneWords(), look = useBoxes()[pin.id] ?? {}, waiting = useAnswersWaiting();
  const ring = useRef<HTMLSpanElement>(null), host = useRef<HTMLDivElement>(null), come = useRef(0), go = useRef(0), byKey = useRef(false);
  const [at, setAt] = useState<{ x: number; y: number; rail: number; size: number } | null>(null);
  const [on, setOn] = useState<Kind | null>(null);   // whose column runs down
  const [title, setTitle] = useState<{ text: string; x: number; y: number } | null>(null);
  const project = pin.kind === 'project', button = (): HTMLElement | null => ring.current?.closest('button') ?? null;

  const shut = (back = false): void => { window.clearTimeout(come.current); window.clearTimeout(go.current); setAt(null); setOn(null); setTitle(null); if (back) button()?.focus({ preventScroll: true }); };
  const stay = (): void => window.clearTimeout(go.current);
  const leave = (): void => { window.clearTimeout(come.current); stay(); go.current = window.setTimeout(() => shut(), GO); };
  const out = (): void => {
    const b = ring.current?.getBoundingClientRect(); if (!b) return;
    if (shutOther && shutOther !== mine.current) shutOther(); shutOther = mine.current;
    const size = 36, rail = document.querySelector('.desk-frame-strip')?.getBoundingClientRect().right ?? b.right;
    setAt({ x: Math.round(Math.max(rail, b.right) + 10 + size / 2), y: Math.round(b.top + b.height / 2), rail: Math.round(b.right), size });
  };
  const mine = useRef<() => void>(() => undefined); useEffect(() => { mine.current = () => shut(); });
  const act = useRef({ out, leave, stay, shut }); act.current = { out, leave, stay, shut };
  useEffect(() => {
    const el = button(); if (!el) return undefined;
    const enter = (e: PointerEvent): void => { if (e.pointerType === 'touch') return; byKey.current = false; act.current.stay(); window.clearTimeout(come.current); come.current = window.setTimeout(() => act.current.out(), COME); };
    const key = (e: KeyboardEvent): void => { if (e.key === 'ArrowRight' && project) { e.preventDefault(); byKey.current = true; act.current.out(); } else if (e.key === 'Escape') act.current.shut(); };
    const down = (): void => act.current.shut(), away = (): void => act.current.leave();
    el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', away); el.addEventListener('keydown', key); el.addEventListener('pointerdown', down); window.addEventListener('hashchange', down);
    return () => { el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', away); el.removeEventListener('keydown', key); el.removeEventListener('pointerdown', down); window.removeEventListener('hashchange', down); window.clearTimeout(come.current); window.clearTimeout(go.current); };
  }, [project]);   // eslint-disable-line react-hooks/exhaustive-deps

  // read when they come out, not before: a rail of pins asks nothing of her Projects while it only stands there
  const open = !!at, held = useMemo(() => {
    if (!open || !project) return null;
    const list = listOf(pin.id), had = lastOn(pin.id);
    const pages: (Place & { all: string[] })[] = list.docs.map((d) => { const lead = [...d.parts].sort(newest)[0]; return { id: lead.id, entry: lead, title: w.docName(d), all: d.parts.map((p) => p.id) }; }).sort((a, b) => newest(a.entry, b.entry));
    const boards: Place[] = [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board), ...(plansOfPages().get(pin.id) ?? [])].filter((e, i, all) => all.findIndex((x) => x.id === e.id) === i).sort(newest).map((e) => ({ id: e.id, entry: e, title: w.titleOf(e) }));
    const page = pages.find((p) => had.page && p.all.includes(had.page)), then = page && had.page ? getJournalEntry(had.page) : null, answered = waiting.map((id) => getJournalEntry(id)).find((e) => e && !e.deletedAt && projectOfEntry(e) === pin.id);
    return { page: page && then ? { ...page, id: then.id, entry: then } : pages[0], board: boards.find((b) => b.id === had.board) ?? boards[0], feedback: answered ? { id: answered.id, entry: answered, title: w.titleOf(answered) } : undefined, pages, boards };
  }, [open, project, pin.id, waiting]);   // eslint-disable-line react-hooks/exhaustive-deps
  const row = held ? (['page', 'board', 'feedback'] as const).flatMap((kind) => (held[kind] ? [{ kind, place: held[kind] as Place }] : [])) : [];
  useLayoutEffect(() => { if (open && byKey.current) host.current?.querySelector<HTMLElement>('[data-pin-circle]')?.focus({ preventScroll: true }); }, [open]);

  // (the browser's own events: React says "entered" as soon as the pointer is out of the pin, before the pin hears that it has left, and the last word would be "left")
  useEffect(() => { const el = host.current; if (!open || !el) return undefined; const inn = (): void => act.current.stay(), off = (): void => act.current.leave(); el.addEventListener('pointerenter', inn); el.addEventListener('pointerleave', off); return () => { el.removeEventListener('pointerenter', inn); el.removeEventListener('pointerleave', off); }; }, [open]);

  const visit = (p: Place, kind: Kind): void => {
    shut(); if (kind !== 'feedback') { travel(p.entry); return; }
    // the answer is in Feedback, on that Page: it opens once she stands there
    if (!window.location.hash.includes(p.id)) travel(p.entry); let n = 0;
    const ask = window.setInterval(() => { n += 1; if ((window.location.hash.includes(p.id) && openMenuAt('feedback')) || n > 30) window.clearInterval(ask); }, 120);
  };
  // (8 apart from the first to the last; where there are more than are in sight the next one's upper third fades out under them, and says so: Fable, 8:25 am)
  const S = at?.size ?? 34, STEP = S + 8, colX = at ? at.x + row.findIndex((r) => r.kind === on) * (S + 10) : 0, column = on === 'page' ? held?.pages : on === 'board' ? held?.boards : undefined;
  const fits = at ? Math.floor((window.innerHeight - 10 - (at.y + S / 2 + 4)) / STEP) : IN_SIGHT, up = fits < 2, more = (column?.length ?? 0) > IN_SIGHT || (!up && (column?.length ?? 0) > fits), sight = Math.min(IN_SIGHT, column?.length ?? 0, up ? Math.floor(((at?.y ?? 0) - S / 2 - 14) / STEP) : fits);
  const say = (el: HTMLElement, text: string, beside: boolean): void => { const r = el.getBoundingClientRect(), last = host.current?.querySelector('[data-pin-circle]:last-of-type')?.getBoundingClientRect() ?? r; setTitle({ text, x: Math.round((beside ? r.right : last.right) + 8), y: Math.round(r.top + r.height / 2) }); };
  const walk = (e: Keys<HTMLDivElement>): void => {
    const el = e.target as HTMLElement, tops = [...(host.current?.querySelectorAll<HTMLElement>('[data-pin-circle]') ?? [])], cols = [...(host.current?.querySelectorAll<HTMLElement>('[data-pin-place]') ?? [])], i = tops.indexOf(el), j = cols.indexOf(el);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(true); return; }
    const to = i >= 0 ? (e.key === 'ArrowRight' ? tops[i + 1] : e.key === 'ArrowLeft' ? tops[i - 1] ?? 'pin' : e.key === 'ArrowDown' ? cols[0] : null) : j >= 0 ? (e.key === 'ArrowDown' ? cols[j + 1] : e.key === 'ArrowUp' ? cols[j - 1] ?? tops.find((t) => t.dataset.pinCircle === on) : null) : null;
    if (/^Arrow/.test(e.key)) { e.preventDefault(); e.stopPropagation(); } if (to === 'pin') shut(true); else to?.focus();
  };

  // what is in the ring: her own choice, or else the letter
  const colour = chosenColour(look.colour), own = look.show === 'icon' && look.icon ? 'icon' : look.show === 'letters' && look.letters ? 'letters' : null;
  const face = look.picture && (look.show === 'picture' || !look.show) ? <i className="nomad-pin-picture" style={{ backgroundImage: `url("${look.picture}")` }} />
    : <i className={colour ? 'nomad-pin-color' : undefined} style={colour ? { background: colour, color: letterInk(colour) } : undefined}>{own === 'icon' ? <PinGlyph icon={look.icon!} size={20} /> : own === 'letters' ? look.letters : colour ? '' : <Letter of={name} />}</i>;
  const mark = (k: Kind): string => maskOf(k === 'page' ? '.wz-reorg-rail [data-category="reorg-docs"] > .wz-strip-glyph' : k === 'board' ? '.wz-reorg-rail [data-category="plan"] > .wz-strip-glyph' : '#wz-tutor-tab-tutor, [data-board-edge="feedback"]');
  return (
    <span ref={ring} className="nomad-pin" aria-hidden="true" data-pin-ring={pin.id} data-out={open ? '' : undefined}>{face}
      {at && createPortal(
        <div ref={host} className="nomad-pins" data-nomad-pins={pin.id} role="group" aria-label={name} onKeyDown={walk} onBlur={(e) => { if (byKey.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) leave(); }} onFocus={stay} style={{ '--pin-size': `${S}px` } as CSSProperties}>
          {row.length > 0 && <span className="nomad-pins-way" style={{ left: at.rail - 4, top: at.y - S / 2 - 4, width: at.x - at.rail + (row.length - 1) * (S + 10) + S / 2 + 8, height: S + 8 }} />}
          {row.map(({ kind, place }, i) => { const mask = mark(kind); return (
            <button key={kind} type="button" className="nomad-pin-circle" data-pin-circle={kind} aria-label={place.title} style={{ left: at.x + i * (S + 10), top: at.y, '--pin-mark': mask || undefined, animationDelay: `${i * 40}ms` } as CSSProperties} data-unseen={kind === 'feedback' ? '' : undefined}
              onPointerEnter={(e) => { setOn(kind === 'feedback' ? null : kind); say(e.currentTarget, place.title, false); }} onFocus={(e) => { setOn(kind === 'feedback' ? null : kind); say(e.currentTarget, place.title, false); }} onMouseDown={(e) => e.preventDefault()} onClick={() => visit(place, kind)}>{mask ? <i className="nomad-pin-mark" /> : <i><Letter of={place.title} /></i>}</button>); })}
          {column && sight > 0 && <div key={on} className="nomad-pins-column" data-pin-column={on} data-more={more ? '' : undefined} style={{ left: colX - S / 2 - 4, width: S + 8, height: sight * STEP + (more ? 8 + S / 3 : 4), ...(up ? { bottom: window.innerHeight - (at.y - S / 2) } : { top: at.y + S / 2 }) }} onScroll={() => setTitle(null)}>
            {column.map((p) => <button key={p.id} type="button" className="nomad-pin-circle" data-pin-place={p.id} aria-label={p.title} onPointerEnter={(e) => say(e.currentTarget, p.title, true)} onFocus={(e) => say(e.currentTarget, p.title, true)} onMouseDown={(e) => e.preventDefault()} onClick={() => visit(p, on!)}><i><Letter of={p.title} /></i></button>)}
          </div>}
          <span className="nomad-word nomad-pins-title" aria-hidden="true" style={title ? { left: title.x, top: title.y } : { left: row.length ? at.x + (row.length - 1) * (S + 10) + S / 2 + 8 : at.x - S / 2, top: at.y }}>{title?.text ?? name}</span>
        </div>, document.body)}
    </span>
  );
}
