// AN INSIDE, ON HER BOARD (Fable, Dec 31, 2026; Nick: "interior mapping options for things like dungeons, spaceships, etc."). The Board's notes drawn as the rooms of one place, its ties as the halls and doors between them (plan.ts says why).
//   AN EMPTY ONE   shows six kinds of place as pictures; a press lays its rooms, each with a question in it. Or she draws the first room herself
//   HER HANDS      drag a room, pull its corner, drag out a new one, press one room and then another to join them; a press on a door says whether it is open, locked or secret
//   A ROOM         opens as the note it is: what happens in it is written there. Its name furnishes it (furnish.ts)
//   2D AND 3D      two small marks in the corner; in 3D the near walls are cut low
// Loaded only when an Inside is opened. Nothing is kept here but what a Board keeps of any note: its words, its place, its size, and the ties.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Press } from 'react';
import type { Box } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import { noteParts } from '../../store/noteParts';
import { purgeMarker, tombstone } from '../../store/boxTombstones';
import { ACROSS, KINDS, planOf, type InsideKind, type Plan, type Pt, type Room } from './plan';
import { rollInside, roomNames } from './roll';
import { cornerSight, outline, paintModel, paintPlan, wholeSight, type Sight } from './paint';
import { lookOf } from './looks';
import './inside.css';

export const KIND_WORD: Record<InsideKind, DeskTermId> = { dungeon: 'insDungeon', castle: 'insCastle', house: 'insHouse', ship: 'insShip', starship: 'insStarship', cave: 'insCave' };
/** the one of each kind that stands in its picture, and is laid at her press */
const FIRST: Record<InsideKind, number> = { dungeon: 3, castle: 2, house: 11, ship: 3, starship: 1, cave: 2 };
type Tool = 'hand' | 'room' | 'round' | 'way';
const ICON: Record<string, string> = {
  hand: 'M8 12V5.500a1.500 1.500 0 013 0V11m0-6.500a1.500 1.500 0 013 0V11m0-4.500a1.500 1.500 0 013 0V14c0 4-2.500 6.500-6 6.500S6.500 18 4.700 14.800c-.8-1.500.9-2.500 2-1.300L8 15', room: 'M4 6h16v12H4zM12 6v3M12 18v-3', round: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 4v3',
  way: 'M3 5h6v6H3zM15 13h6v6h-6zM9 8h9v5', dice: 'M4 4h16v16H4zM7.800 8.600a.8.8 0 101.600 0a.8.8 0 10-1.600 0M11.200 12a.8.8 0 101.600 0a.8.8 0 10-1.600 0M14.600 15.400a.8.8 0 101.600 0a.8.8 0 10-1.600 0', less: 'M5 12h14', more: 'M12 5v14M5 12h14', whole: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', '2d': 'M4 5h16v14H4zM4 12h9M13 5v14', '3d': 'M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700zM4.500 7.700L12 12l7.500-4.300M12 12v8.500',
};
const Mark = ({ k }: { k: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[k]} /></svg>;
const half = (v: number): number => Math.round(v * 2) / 2, clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const stamp = (): string => new Date().toISOString();

/** a small picture of a place, painted once it is asked for */
export function InsidePicture({ plan, theme, night, model, w, h }: { plan: Plan; theme: string; night: boolean; model: boolean; w: number; h: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (!c) return; const k = Math.min(2, window.devicePixelRatio || 1) * 1.25, L = lookOf(theme, night); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d')!; g.fillStyle = L.ground; g.fillRect(0, 0, c.width, c.height); (model ? paintModel : paintPlan)(g, plan, L, wholeSight(plan, c.width, c.height, model, 1.4)); }, [plan, theme, night, model, w, h]);
  return <canvas ref={ref} aria-hidden="true" style={{ width: w, height: h, display: 'block' }} />;
}
/** the rooms of a roll as her notes, and its ways as ties */
function rolledBoxes(of: InsideKind, seed: number, newId: () => string, z: number): Box[] {
  const r = rollInside(of, seed), now = stamp(), ids = r.rooms.map(newId);
  return [...r.rooms.map((q, i): Box => ({ id: ids[i], kind: 'text', x: q.x / ACROSS, y: q.y / ACROSS, w: q.w / ACROSS, h: q.h / ACROSS, z: z + i, seq: i, text: q.name, head: 'on', prompt: q.ask, sizedByHand: true, updatedAt: now, ...(q.round ? { cardShape: 'circle' as const } : {}) })),
    ...r.ways.map(([a, b, word]): Box => ({ id: newId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, connA: ids[a], connB: ids[b], updatedAt: now, ...(word ? { word } : {}) }))];
}
const samplePlan = (of: InsideKind, seed: number): Plan => { let n = 0; return planOf(rolledBoxes(of, seed, () => `${of}${seed}-${(n += 1)}`, 0), of); };

export default function InsideView({ boxes, of, view, keep, see, open, menu, theme, night, busy, zTop, newId }: {
  boxes: Box[]; of: InsideKind | null; view: '2d' | '3d';
  /** her act, with its own way back (one Undo) */ keep: (next: Box[], back: (later: Box[]) => Box[]) => void; /** the kind of place, and how it is seen */ see: (s: { of?: InsideKind; view?: '2d' | '3d' }) => void;
  open: (id: string) => void; menu: (id: string, x: number, y: number) => void; theme: string; night: boolean; /** a note's window is open over it */ busy: boolean; zTop: number; newId: () => string;
}) {
  const { t } = useDeskLexicon();
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), name = useRef<HTMLInputElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null), [tool, setTool] = useState<Tool>('hand'), [sel, setSel] = useState<string | null>(null), [from, setFrom] = useState<string | null>(null), [over, setOver] = useState<Pt | null>(null);
  const [live, setLive] = useState<Record<string, { x: number; y: number; w: number; h: number }>>({}), [draft, setDraft] = useState<{ x: number; y: number; w: number; h: number } | null>(null), [naming, setNaming] = useState<string | null>(null), [wayAt, setWayAt] = useState<string | null>(null);
  const [cam, setCam] = useState<{ k: number; x: number; y: number }>({ k: 1, x: 0, y: 0 }), [dicing, setDicing] = useState(false), [seed, setSeed] = useState(0);
  const kind = of ?? 'house', model = view === '3d' && tool !== 'room' && tool !== 'round', L = lookOf(theme, night);
  useLayoutEffect(() => { const el = host.current; if (!el) return undefined; const look = () => setSize({ w: el.clientWidth, h: el.clientHeight }); look(); const o = new ResizeObserver(look); o.observe(el); return () => o.disconnect(); }, []);
  const shown = useMemo(() => (Object.keys(live).length ? boxes.map((b) => (live[b.id] ? { ...b, x: live[b.id].x / ACROSS, y: live[b.id].y / ACROSS, w: live[b.id].w / ACROSS, h: live[b.id].h / ACROSS } : b)) : boxes), [boxes, live]);
  const plan = useMemo(() => planOf(shown, kind), [shown, kind]), rooms = plan.rooms, empty = rooms.length === 0;
  // the whole of it in her window; what she has zoomed and moved is laid over that. While she drags a room the frame stays where it is
  const rest = useRef<Sight | null>(null), held = Object.keys(live).length > 0 || !!draft;
  const whole = useMemo(() => { if (!size) return null; if (held && rest.current) return rest.current; const s = empty ? { s: Math.min(size.w / 84, size.h / 54), x: 0, y: 0 } : wholeSight(plan, size.w - (size.w > 900 ? 90 : 0), size.h, model, 2.4); if (empty) { s.x = (size.w - ACROSS * s.s) / 2; s.y = (size.h - 50 * s.s) / 2; } else if (size.w > 900) s.x += 90; return s; }, [plan, size, model, empty, held]);
  if (!held) rest.current = whole;
  const v: Sight | null = whole && { s: whole.s * cam.k, x: whole.x * cam.k + cam.x, y: whole.y * cam.k + cam.y };
  const at = (x: number, y: number, z = 0): Pt => (model ? cornerSight(x, y, z, v!) : [v!.x + x * v!.s, v!.y + y * v!.s]), back = (px: number, py: number): Pt => { const a = (px - v!.x) / v!.s, b = (py - v!.y) / v!.s; return model ? [a / 1.732 + b, b - a / 1.732] : [a, b]; };
  // painted in one go; while something moves it is painted coarser, and as sharp as her screen once it rests
  const moving = useRef(0), frame = useRef(0);
  useEffect(() => {
    const c = canvas.current; if (!c || !size || !v || size.w < 4) return undefined;
    const paint = (fine: boolean) => { const k = fine ? Math.min(2, window.devicePixelRatio || 1) : 0.75, W = Math.round(size.w * k), H = Math.round(size.h * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (!empty) (model ? paintModel : paintPlan)(g, plan, L, { s: v.s * k, x: v.x * k, y: v.y * k }); c.dataset.painted = fine ? 'fine' : 'quick'; };
    cancelAnimationFrame(frame.current); window.clearTimeout(moving.current); frame.current = requestAnimationFrame(() => paint(!held)); if (held) moving.current = window.setTimeout(() => paint(true), 220);
    return () => cancelAnimationFrame(frame.current);
  }, [plan, size, v?.s, v?.x, v?.y, model, theme, night, held, empty]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(moving.current), []);
  // the wheel nears and draws back, about her pointer
  useEffect(() => { const el = host.current; if (!el) return undefined; const wheel = (e: WheelEvent) => { if ((e.target as Element).closest('[data-ins-ui]')) return; e.preventDefault(); const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; setCam((c) => { const k = clamp(c.k * Math.exp(-e.deltaY * 0.0012), 0.6, 5), q = k / c.k; return { k, x: x - (x - c.x) * q, y: y - (y - c.y) * q }; }); }; el.addEventListener('wheel', wheel, { passive: false }); return () => el.removeEventListener('wheel', wheel); }, []);
  const nearer = (by: number) => setCam((c) => { const k = clamp(c.k * by, 0.6, 5), q = k / c.k, x = (size?.w ?? 0) / 2, y = (size?.h ?? 0) / 2; return { k, x: x - (x - c.x) * q, y: y - (y - c.y) * q }; });

  // ---- her acts: each is one Undo ----
  const change = (all: readonly string[], f: (b: Box) => Box) => { const ids = all.filter((id) => !boxes.find((b) => b.id === id)?.locked); if (!ids.length) return; const was = new Map(boxes.filter((b) => ids.includes(b.id)).map((b) => [b.id, b])); keep(boxes.map((b) => (ids.includes(b.id) ? { ...f(b), updatedAt: stamp() } : b)), (later) => later.map((b) => { const w = was.get(b.id); return w ? { ...b, x: w.x, y: w.y, w: w.w, h: w.h, word: w.word, text: b.text === f(w).text ? w.text : b.text, head: w.head, cardShape: w.cardShape, updatedAt: stamp() } : b; })); };
  const add = (made: readonly Box[]) => { const ids = new Set(made.map((b) => b.id)); keep([...boxes, ...made], (later) => later.filter((b) => !ids.has(b.id) && !(b.kind === 'connection' && (ids.has(b.connA ?? '') || ids.has(b.connB ?? ''))))); };
  const top = boxes.reduce((m, b) => Math.max(m, b.z), 0) + 1;
  const newRoom = (r: { x: number; y: number; w: number; h: number }) => { const id = newId(), now = stamp(); add([{ id, kind: 'text', x: r.x / ACROSS, y: r.y / ACROSS, w: r.w / ACROSS, h: r.h / ACROSS, z: top, seq: rooms.length, text: '', sizedByHand: true, updatedAt: now, ...(tool === 'round' ? { cardShape: 'circle' as const } : {}) }]); setSel(id); setNaming(id); setTool('hand'); };
  const join = (a: string, b: string) => { const was = boxes.find((q) => q.kind === 'connection' && ((q.connA === a && q.connB === b) || (q.connA === b && q.connB === a))); if (!was) add([{ id: newId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: top, connA: a, connB: b, updatedAt: stamp() }]); };
  // a room she deletes goes to the Trash, as a note does anywhere; its doors are not kept by themselves and come back with it
  const drop = (all: readonly string[]) => {
    const ids = all.filter((id) => !boxes.find((b) => b.id === id)?.locked); if (!ids.length) return;
    const gone = boxes.filter((b) => ids.includes(b.id) || (b.kind === 'connection' && (ids.includes(b.connA ?? '') || ids.includes(b.connB ?? '')))), set = new Set(gone.map((b) => b.id)), now = stamp();
    keep([...boxes.filter((b) => !set.has(b.id)), ...gone.filter((b) => b.kind !== 'connection').map((b) => tombstone(b, now))], (later) => [...later.filter((b) => !set.has(b.id)), ...gone.map((b) => ({ ...b, updatedAt: stamp() }))]); setSel(null); setWayAt(null);
  };
  const nameIt = (id: string, words: string) => { const said = words.replace(/\s+/g, ' ').trim(); setNaming(null); if (said) change([id], (b) => { const p = noteParts(b.text, true, b.head); return { ...b, text: [said, ...(p.body ? [p.body] : []), ...(p.tags.length ? [p.tags.map((q, i) => (i ? `#${q}` : `\\#${q}`)).join(' ')] : [])].join('\n'), head: 'on' }; }); };
  // a place she picks is laid at once; what stands there with words of hers in it is never touched, so the pictures are offered only while there is none
  const hers = boxes.some((b) => b.kind === 'text' && (noteParts(b.text, true, b.head).body.trim() || b.strokes?.length || b.file));
  // the rooms that stood there, with nothing of hers in them, leave a marker each, so that no older copy of the Board puts them back; Undo brings them as new ones
  const lay = (k: InsideKind, n: number) => {
    const old = boxes.filter((b) => b.kind === 'text' || b.kind === 'connection'), made = rolledBoxes(k, n, newId, 1), ids = new Set(made.map((b) => b.id)), again = new Map(old.map((b) => [b.id, newId()])), now = stamp();
    keep([...boxes.filter((b) => !old.includes(b)), ...made, ...old.filter((b) => b.kind === 'text').map((b) => purgeMarker(b, now))], (later) => [...later.filter((b) => !ids.has(b.id)), ...old.map((b) => ({ ...b, id: again.get(b.id)!, updatedAt: stamp(), ...(b.connA ? { connA: again.get(b.connA) ?? b.connA } : {}), ...(b.connB ? { connB: again.get(b.connB) ?? b.connB } : {}) }))]);
    see({ of: k }); setSel(null); setCam({ k: 1, x: 0, y: 0 });
  };

  // ---- her pointer ----
  const drag = useRef<{ what: 'pan' | 'move' | 'size' | 'room'; id?: string; corner?: number; x: number; y: number; was: Room | null; cam: typeof cam; went: boolean } | null>(null), last = useRef<{ id: string; at: number } | null>(null);
  const here = (e: { clientX: number; clientY: number }): Pt => { const r = host.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /** a wall that comes near another's lies on it, so the two rooms share it */
  const settle = (r: { x: number; y: number; w: number; h: number }, id: string, sides: [number, number] | null) => { let { x, y } = r; const others = rooms.filter((q) => q.id !== id), near = (v0: number, L0: number[]) => L0.reduce<number | null>((m, q) => (Math.abs(q - v0) < 1.1 && (m === null || Math.abs(q - v0) < Math.abs(m - v0)) ? q : m), null), xs = others.flatMap((q) => [q.x, q.x + q.w]), ys = others.flatMap((q) => [q.y, q.y + q.h]);
    if (!sides) { const a = near(x, xs), b = near(x + r.w, xs); if (a !== null) x = a; else if (b !== null) x = b - r.w; const c = near(y, ys), d = near(y + r.h, ys); if (c !== null) y = c; else if (d !== null) y = d - r.h; return { x: half(x), y: half(y), w: r.w, h: r.h }; }
    let x1 = r.x + r.w, y1 = r.y + r.h; if (sides[0] < 0) x = near(x, xs) ?? x; else x1 = near(x1, xs) ?? x1; if (sides[1] < 0) y = near(y, ys) ?? y; else y1 = near(y1, ys) ?? y1; return { x: half(x), y: half(y), w: Math.max(3, half(x1) - half(x)), h: Math.max(3, half(y1) - half(y)) }; };
  const down = (e: Press<HTMLDivElement>) => {
    if (e.button !== 0 || !v || (e.target as Element).closest('[data-ins-ui]')) return;
    setWayAt(null); const el = e.target as Element, id = el.closest('[data-ins-room]')?.getAttribute('data-ins-room') ?? null, way = el.closest('[data-ins-way]')?.getAttribute('data-ins-way') ?? null, corner = el.closest('[data-ins-corner]')?.getAttribute('data-ins-corner'), [x, y] = here(e), room = rooms.find((r) => r.id === id) ?? null;
    if (way && tool === 'hand') { setWayAt(way); setSel(null); return; }
    if (tool === 'way') { if (!id) { setFrom(null); return; } if (!from) setFrom(id); else { if (from !== id) join(from, id); setFrom(null); setOver(null); } return; }
    if (naming) return;
    host.current?.setPointerCapture(e.pointerId);
    if (tool === 'room' || tool === 'round') { drag.current = { what: 'room', x, y, was: null, cam, went: false }; return; }
    const fast = !!room && !!boxes.find((b) => b.id === room.id)?.locked;   // a locked room is chosen, and stays as it is (store/noteLock.ts)
    if (corner !== undefined && corner !== null && sel && !boxes.find((b) => b.id === sel)?.locked) { drag.current = { what: 'size', id: sel, corner: Number(corner), x, y, was: rooms.find((r) => r.id === sel)!, cam, went: false }; return; }
    drag.current = { what: room && !model && !fast ? 'move' : 'pan', id: room?.id, x, y, was: room, cam, went: false }; setSel(room?.id ?? null);
  };
  const move = (e: Press<HTMLDivElement>) => {
    const d = drag.current, [x, y] = here(e); if (tool === 'way' && from) setOver([x, y]); if (!d || !v) return;
    if (!d.went && Math.hypot(x - d.x, y - d.y) < 4) return; d.went = true;
    if (d.what === 'pan') { setCam({ k: d.cam.k, x: d.cam.x + x - d.x, y: d.cam.y + y - d.y }); return; }
    const a = back(d.x, d.y), b = back(x, y);
    if (d.what === 'room') { const x0 = half(Math.min(a[0], b[0])), y0 = half(Math.min(a[1], b[1])); setDraft({ x: x0, y: y0, w: Math.max(1, half(Math.abs(b[0] - a[0]))), h: Math.max(1, half(Math.abs(b[1] - a[1]))) }); return; }
    const w = d.was!, dx = b[0] - a[0], dy = b[1] - a[1];
    if (d.what === 'move') setLive({ [w.id]: settle({ x: w.x + dx, y: w.y + dy, w: w.w, h: w.h }, w.id, null) });
    else { const [cx, cy] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][d.corner!], x0 = cx < 0 ? Math.min(w.x + dx, w.x + w.w - 3) : w.x, x1 = cx > 0 ? Math.max(w.x + w.w + dx, w.x + 3) : w.x + w.w, y0 = cy < 0 ? Math.min(w.y + dy, w.y + w.h - 3) : w.y, y1 = cy > 0 ? Math.max(w.y + w.h + dy, w.y + 3) : w.y + w.h; setLive({ [w.id]: settle({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, w.id, [cx, cy]) }); }
  };
  const up = () => {
    const d = drag.current; drag.current = null; if (!d) return;
    if (d.what === 'room') { const r = draft; setDraft(null); if (r && r.w >= 3 && r.h >= 3) newRoom(settle(r, '', [1, 1])); return; }
    const now = d.id ? live[d.id] : null; setLive({});
    if (d.went && now && d.id) { change([d.id], (b) => ({ ...b, x: now.x / ACROSS, y: now.y / ACROSS, w: now.w / ACROSS, h: now.h / ACROSS, sizedByHand: true })); return; }
    if (!d.went && d.id) { const t0 = performance.now(), L0 = last.current; last.current = { id: d.id, at: t0 }; if (L0 && L0.id === d.id && t0 - L0.at < 500) { last.current = null; open(d.id); } }
  };
  const keys = (e: React.KeyboardEvent) => {
    if ((e.target as Element).closest('input, textarea')) return; const r = rooms.find((q) => q.id === sel);
    if (e.key === 'Escape') { if (from || sel || tool !== 'hand' || wayAt || dicing) { e.stopPropagation(); setFrom(null); setSel(null); setTool('hand'); setWayAt(null); setDicing(false); } return; }
    if (!r) return; const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (by) { e.preventDefault(); change([r.id], (b) => ({ ...b, x: b.x + (by[0] * 0.5) / ACROSS, y: b.y + (by[1] * 0.5) / ACROSS })); } else if (e.key === 'Enter') { e.preventDefault(); open(r.id); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop([r.id]); } else if (e.key === 'F2') { e.preventDefault(); setNaming(r.id); }
  };
  useEffect(() => { if (naming) name.current?.focus(); }, [naming]);
  useEffect(() => { if (sel && !rooms.some((r) => r.id === sel)) setSel(null); }, [rooms, sel]);

  const shape = (r: Room, off = 0): string => (r.round ? outline(plan, r, off) : ([[r.x - off, r.y - off], [r.x + r.w + off, r.y - off], [r.x + r.w + off, r.y + r.h + off], [r.x - off, r.y + r.h + off]] as Pt[])).map(([x, y]) => at(x, y).map((q) => q.toFixed(1)).join(',')).join(' ');
  const spot = (r: Room): Pt => (model ? at(r.x + r.w * 0.6, r.y + r.h * 0.78) : at(r.x + r.w / 2, r.y + r.h - Math.min(1.5, r.h * 0.2)));
  const tiles = (() => { const three = Math.min(((size ? Math.min(size.w, 1500) : 0) - 180) / 3, ((size?.h ?? 0) - 318) / 1.16), six = Math.min(((size?.w ?? 0) - 120) / 6 - 16, ((size?.h ?? 0) - 258) / 0.58); return { across: six > three ? 6 : 3, w: clamp(Math.max(three, six), 130, 330) }; })();   // two rows, or one where the window is low
  const letter = v ? clamp(v.s * (model ? 1.3 : 1.06), 12.5, 19) : 14, picked = rooms.find((r) => r.id === sel) ?? null, named = rooms.find((r) => r.id === naming) ?? null, door = plan.ways.find((w) => w.id === wayAt) ?? null;
  const button = (k: string, word: string, f: () => void, on?: boolean) => <button key={k} type="button" data-ins-act={k} title={word} aria-label={word} aria-pressed={on} onClick={f}><Mark k={k} /><span>{word}</span></button>;
  const doorAt = (w: Plan['ways'][number]): Pt | null => (w.door ? at(w.door.x, w.door.y) : w.hall || w.under ? (([p, q]) => at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2))((w.hall ?? w.under)!) : null);
  const five = useMemo(() => (dicing ? [1, 2, 3, 4, 5].map((i) => { const n = seed * 7 + i; return { n, plan: samplePlan(kind, n) }; }) : []), [dicing, seed, kind]), samples = useMemo(() => (empty ? KINDS.map((k) => ({ k, n: FIRST[k], plan: samplePlan(k, FIRST[k]) })) : []), [empty]);
  const ghost = tool === 'way' && from && over && v ? (() => { const r = rooms.find((q) => q.id === from); if (!r) return null; const [a, b] = at(r.x + r.w / 2, r.y + r.h / 2); return <line className="wz-ins-ghost" x1={a} y1={b} x2={over[0]} y2={over[1]} />; })() : null;

  return (
    <div ref={host} className="wz-ins" data-inside={kind} data-ins-view={model ? '3d' : '2d'} data-ins-tool={tool} data-empty={empty ? '' : undefined} tabIndex={-1} style={{ zIndex: zTop, ['--ins-ground' as string]: L.ground, ['--ins-name' as string]: L.name, ['--ins-halo' as string]: L.floor.stone, ['--ins-brass' as string]: L.brass, ['--ins-quiet' as string]: L.quiet }}
      onPointerDown={(e) => { e.stopPropagation(); down(e); }} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setLive({}); setDraft(null); }} onKeyDown={keys} onDoubleClick={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => { const id = (e.target as Element).closest('[data-ins-room]')?.getAttribute('data-ins-room'); e.preventDefault(); e.stopPropagation(); if (id) { setSel(id); menu(id, e.clientX, e.clientY); } }}>
      <canvas ref={canvas} aria-hidden="true" />
      {v && <svg className="wz-ins-over" width={size!.w} height={size!.h} style={{ fontSize: letter }}>
        {rooms.map((r) => <g key={r.id} data-ins-room={r.id} role="button" tabIndex={0} aria-label={r.name || t('insUnnamed')} aria-pressed={r.id === sel} data-on={r.id === sel || r.id === from ? '' : undefined} onFocus={() => { if (!drag.current) setSel(r.id); }}><polygon points={shape(r)} />{r.id !== naming && <text x={spot(r)[0]} y={spot(r)[1]}>{r.name || t('insUnnamed')}</text>}</g>)}
        {tool === 'hand' && plan.ways.map((w) => { const q = doorAt(w); return q && <circle key={w.id} data-ins-way={w.id} data-on={w.id === wayAt ? '' : undefined} role="button" aria-label={t('insWay')} cx={q[0]} cy={q[1]} r={Math.max(9, v.s * 0.9)} />; })}
        {ghost}
        {draft && <polygon className="wz-ins-draft" points={(tool === 'round' ? Array.from({ length: 40 }, (_, i): Pt => [draft.x + draft.w / 2 + Math.cos((i / 20) * Math.PI) * draft.w / 2, draft.y + draft.h / 2 + Math.sin((i / 20) * Math.PI) * draft.h / 2]) : ([[draft.x, draft.y], [draft.x + draft.w, draft.y], [draft.x + draft.w, draft.y + draft.h], [draft.x, draft.y + draft.h]] as Pt[])).map(([x, y]) => at(x, y).join(',')).join(' ')} />}
        {picked && !model && tool === 'hand' && !boxes.find((b) => b.id === picked.id)?.locked && ([[0, 0], [1, 0], [1, 1], [0, 1]] as Pt[]).map(([a, b], i) => { const [x, y] = at(picked.x + picked.w * a, picked.y + picked.h * b); return <rect key={i} className="wz-ins-corner" data-ins-corner={i} x={x - 6} y={y - 6} width={12} height={12} />; })}
      </svg>}
      {named && v && <div className="wz-ins-naming" data-ins-ui="" style={{ left: clamp(spot(named)[0] - 130, 8, size!.w - 268), top: clamp(spot(named)[1] - 22, 8, size!.h - 150) }}>
        <input ref={name} data-ins-name="" defaultValue={named.name} maxLength={60} placeholder={t('insName')} aria-label={t('insName')} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') nameIt(named.id, e.currentTarget.value); else if (e.key === 'Escape') setNaming(null); }} onBlur={(e) => { if (!(e.relatedTarget as Element | null)?.closest('.wz-ins-naming')) nameIt(named.id, e.currentTarget.value); }} />
        <div>{roomNames(kind).filter((n) => !rooms.some((r) => r.name === n)).slice(0, 6).map((n) => <button key={n} type="button" onClick={() => nameIt(named.id, n)}>{n}</button>)}</div>
      </div>}
      {picked && v && !held && !busy && naming === null && tool === 'hand' && <div className="wz-ins-picked" data-ins-ui="" style={(() => { const P = [at(picked.x, picked.y), at(picked.x + picked.w, picked.y), at(picked.x + picked.w, picked.y + picked.h), at(picked.x, picked.y + picked.h)], y0 = Math.min(...P.map((q) => q[1])), x0 = (Math.min(...P.map((q) => q[0])) + Math.max(...P.map((q) => q[0]))) / 2; return { left: clamp(x0, 160, size!.w - 160), top: clamp(y0 - 52, 8, size!.h - 52) }; })()}>
        <button type="button" data-ins-do="open" onClick={() => open(picked.id)}>{t('rowActOpen')}</button><button type="button" data-ins-do="name" onClick={() => setNaming(picked.id)}>{t('atlasRename')}</button>
        {kind !== 'cave' && <button type="button" data-ins-do="round" onClick={() => change([picked.id], (b) => { const { cardShape: _s, ...rest } = b; void _s; return picked.round ? rest : { ...rest, cardShape: 'circle' }; })}>{t(picked.round ? 'insSquare' : 'insRound')}</button>}
        <button type="button" data-ins-do="drop" onClick={() => drop([picked.id])}>{t('atlasDelete')}</button>
      </div>}
      {door && v && (() => { const q = doorAt(door); return q && <div className="wz-ins-picked" data-ins-ui="" data-ins-door="" style={{ left: clamp(q[0], 150, size!.w - 150), top: clamp(q[1] - 60, 8, size!.h - 52) }}>
        {([['', 'insOpenWay'], ['locked', 'insLocked'], ['secret', 'insSecret']] as const).map(([w, say]) => <button key={say} type="button" aria-pressed={door.word === w} onClick={() => change([door.id], (b) => { const { word: _w, ...rest } = b; void _w; return w ? { ...rest, word: w } : rest; })}>{t(say)}</button>)}
        <button type="button" data-ins-do="unway" onClick={() => drop([door.id])}>{t('atlasDelete')}</button>
      </div>; })()}
      {empty && size && <div className="wz-ins-start" data-ins-ui="" hidden={tool !== 'hand'}>
        <h3>{t('insStart')}</h3><p>{t('insStartSay')}</p>
        <div style={{ gridTemplateColumns: `repeat(${tiles.across}, max-content)` }}>{samples.map(({ k, n, plan: q }) => { const w = tiles.w; return <button key={k} type="button" data-ins-start={k} onClick={() => lay(k, n)}><InsidePicture plan={q} theme={theme} night={night} model w={w} h={Math.round(w * 0.58)} /><b>{t(KIND_WORD[k])}</b></button>; })}</div>
        <button type="button" className="wz-ins-own" data-ins-start="own" onClick={() => setTool('room')}>{t('insDraw')}</button>
      </div>}
      {!(empty && tool === 'hand') && <div className="wz-ins-dock" data-ins-ui="" role="toolbar" aria-label={t('mapTools')}>
        {button('hand', t('atlasHand'), () => { setTool('hand'); setFrom(null); }, tool === 'hand')}{button('room', t('insRoom'), () => { setTool('room'); setSel(null); }, tool === 'room')}{button('round', t('insRound'), () => { setTool('round'); setSel(null); }, tool === 'round')}{button('way', t('insWay'), () => { setTool('way'); setSel(null); setFrom(null); }, tool === 'way')}
        {!hers && !empty && <><i aria-hidden="true" />{button('dice', t('atlasRandomize'), () => { setDicing((d) => !d); setSeed((s) => s || (Date.now() % 100000)); }, dicing)}</>}
      </div>}
      {!empty && <div className="wz-ins-view" data-ins-ui="">
        {button('2d', t('mapView2d'), () => see({ view: '2d' }), view !== '3d')}{button('3d', t('mapView3d'), () => { see({ view: '3d' }); setTool('hand'); }, view === '3d')}<i aria-hidden="true" />{button('less', t('reorgSplitZoomOut'), () => nearer(1 / 1.4))}{button('more', t('reorgSplitZoomIn'), () => nearer(1.4))}{button('whole', t('atlasWhole'), () => setCam({ k: 1, x: 0, y: 0 }))}
      </div>}
      {tool !== 'hand' && !dicing && <p className="wz-ins-hint" role="status">{t(tool === 'way' ? (from ? 'insWayThen' : 'insWaySay') : 'insRoomSay')}</p>}
      {dicing && !hers && <div className="wz-ins-tray" data-ins-ui="" data-ins-tray="">
        <div className="wz-ins-kinds">{KINDS.map((k) => <button key={k} type="button" data-ins-kind={k} aria-pressed={k === kind} onClick={() => { see({ of: k }); lay(k, seed * 7 + 1); }}>{t(KIND_WORD[k])}</button>)}<button type="button" className="go" data-ins-more="" onClick={() => setSeed((s) => s + 1)}><Mark k="dice" />{t('atlasRandomize')}</button></div>
        <div className="wz-ins-five">{five.map(({ n, plan: q }) => <button key={n} type="button" data-ins-roll={n} onClick={() => lay(kind, n)}><InsidePicture plan={q} theme={theme} night={night} model={view === '3d'} w={196} h={118} /></button>)}</div>
      </div>}
    </div>
  );
}
