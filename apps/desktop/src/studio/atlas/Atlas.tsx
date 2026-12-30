// THE NEW MAP, OVER A MAP BOARD (MAPS; Fable, Dec 30, 2026; map/README.md, part 2). The map itself is stage.ts; this is what holds it on the Board: the tools down its left edge, the tray at its foot, the typing
// and the pad for her hand. It keeps nothing: the land, the places and the words are her Board's (board.ts), each act of hers goes to the Board, and the Undo is the Board's. map-page's app.js is its pattern.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AtlasStage, curve, type AtlasThing, type Holding, type Take } from './stage';
import { actOn, readAtlas, type BoardAct, type Done, type Edit, type MapData } from './board';
import type { AtlasLook } from './gate';
import { blank, dice, rivers, roll, type AtlasLine, type Pt, type RollShape } from './roll';
import { FLAT, SITE, SITES } from './signs';
import { A } from './measure';
import { isBuilt, STYLED } from './sites';
import { BUILT } from './towns';
import { landRecord } from '../../store/boardLand';
import { liveBoxes } from '../../store/boxTombstones';
import { useDeskLexicon } from '../../store/deskLexicon';
import { generateId } from '../../store/persistence';
import './atlas.css';

export interface AtlasProps extends MapData {
  look: AtlasLook;
  view: '2d' | '3d';
  night: boolean;
  /** the Board as it is at this moment, for an act that follows another before it is drawn again */
  now: () => MapData;
  /** her act, done: the Board keeps it, and it is one Undo of the Board's */
  keep: (done: Done) => void;
  /** a place or a Card of hers is opened: the Board's own Card pop-up */
  open: (id: string) => void;
  undo: () => void;
  /** the look is her theme's own: the map stands on her desk, with no ground of its own */
  own: boolean;
  canUndo: boolean;
  /** a Card pop-up stands over the map: its keys are its own */
  busy: boolean;
  newCard: () => void;
  addPage: () => void;
  pinName: (entryId: string) => string;
  zTop: number;
  /** the map's name is the Board's own */
  title: string;
  rename: (name: string) => void;
  /** her ruler is in hand: the map lies flat and whole, and `onSheet` is told of a sheet lying exactly over its land, on which today's ruler and How Long work as they are */
  flat: boolean;
  onSheet: (sheet: AtlasSheet | null) => void;
  /** told how to make her map as a picture, for Save as Picture */
  onPicture: (make: ((bare?: boolean) => Promise<HTMLCanvasElement | null>) | null) => void;
}
export interface AtlasSheet { el: HTMLElement; width: number; height: number }

type Tool = 'hand' | 'land' | 'water' | 'peak' | 'woods' | 'river' | 'road' | 'site' | 'words' | 'rub';
const TOOLS: readonly Tool[] = ['hand', 'land', 'water', 'peak', 'woods', 'river', 'road', 'site', 'words', 'rub'];
const ICON: Record<string, string> = {
  hand: 'M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-1V5a1.5 1.5 0 0 1 3 0v6m0-4.500a1.5 1.5 0 0 1 3 0V12m0-2.500a1.5 1.5 0 0 1 3 0V15c0 3.500-2.500 6-6 6-3 0-4.500-1-6-3.500L4.500 14c-.7-1.200.8-2.400 1.900-1.500L8 14z',
  land: 'M3 17c2-5 4-4 6-7s4-3 6-1 5 2 6 8M3 20.5h18', water: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  peak: 'M2.5 19L9 7l4 7 2.5-4 6 9zM7.3 10l1.7 1.5L10.7 10', woods: 'M8 13.5H4L8 5l4 8.500zM8 13.500V19M16.500 11L13 17.500h7zM16.500 17.500V20.500',
  river: 'M5 3c6 2 2 6 7 8s2 6 8 10', road: 'M7 21L10 3M17 21L14 3M12 5v2.5M12 10.5V13M12 16v3', site: 'M4 20V9h3V6.5h2.5V9h5V6.5H17V9h3v11zM10 20v-4.5q2-2 4 0V20',
  words: 'M5 19L11 5h2l6 14M7.5 14h9', rub: 'M8 20l-4.5-4.5 10-11L20 11l-8.5 9zM8 9.5l6.5 6.5M8 20h12', dice: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
  key: 'M4 5h4v4H4zM4 15h4v4H4zM11 7h9M11 17h9', turn: 'M19 12a7 7 0 1 1-2.2-5.1M19 3.5v4h-4', less: 'M6 12h12', more: 'M6 12h12M12 6v12', bin: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6',
  undo: 'M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9', blank: 'M5 4h14v16H5zM9 12h6', whole: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  card: 'M4 5h16v14H4zM8 10h8M8 14h5', page: 'M6 3h8l5 5v13H6zM14 3v5h5',
};
const Icon = ({ k }: { k: string }) => <svg className="wz-atlas-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg>;
const cap = (w: string): string => w[0].toUpperCase() + w.slice(1);
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

interface Typing { box: boolean; at: Pt; x: number; y: number; sea: boolean; value: string; old?: AtlasThing }
interface Pad { at: Pt; x: number; y: number }

export default function Atlas(p: AtlasProps) {
  const { t } = useDeskLexicon();
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), over = useRef<SVGSVGElement>(null), stage = useRef<AtlasStage | null>(null);
  const props = useRef(p); props.current = p;
  const [tool, setTool] = useState<Tool>('hand');
  const [sizes, setSizes] = useState<Record<string, number>>({ land: .17, water: .12, peak: .11, woods: .12, rub: .10 });
  const [mode, setMode] = useState({ wet: false, flat: false, border: false, around: false, boxed: false, hand: false });
  const [take, setTake] = useState<Take>('woods');
  const [group, setGroup] = useState(0);
  const [site, setSite] = useState('village');
  const [built, setBuilt] = useState<string>('medieval');
  const [type, setType] = useState({ big: 1, bend: 0 });
  const [sun, setSun] = useState(.3);
  const [shape, setShape] = useState<RollShape | ''>('');
  const [dicing, setDicing] = useState(false);
  const [typing, setTyping] = useState<Typing | null>(null);
  const [pad, setPad] = useState<Pad | null>(null);
  const [wide, setWide] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [styling, setStyling] = useState(false);
  const [legend, setLegend] = useState<boolean | null>(null);   // null: as the window has room for it
  const [name, setName] = useState<string | null>(null);        // the map's name while she types it
  const bar = useRef<HTMLDivElement>(null), rect = useRef<DOMRect | null>(null);
  const showKey = legend ?? wide;

  // her Board as the map wants it; the land is worked out again only when the land she keeps is another one
  const record = landRecord(liveBoxes(p.boxes).find((b) => b.kind === 'board-meta')?.land);
  const read = useMemo(() => readAtlas({ boxes: p.boxes, strokes: p.strokes }, (id) => props.current.pinName(id)), [p.boxes, p.strokes]);
  const landKey = `${record?.held ?? ''}|${record?.fine?.d ?? ''}|${record?.cover ?? ''}`, linesKey = JSON.stringify(read?.lines ?? []);
  const given = useRef({ land: '', lines: '' });
  const things = read?.things ?? [];
  const thingsRef = useRef<AtlasThing[]>(things); thingsRef.current = things;
  const landRef = useRef<{ d: Float32Array; lines: AtlasLine[] }>({ d: blank().d, lines: [] }); landRef.current = { d: read?.land ?? blank().d, lines: read?.lines ?? [] };
  const empty = !read?.land;
  const seed = useRef(21);
  const made = useRef<Set<string> | null>(null);

  const holding = (): Holding => ({
    tool: tool === 'peak' ? (mode.flat ? 'flatten' : 'raise') : tool === 'woods' ? (mode.wet ? 'marsh' : 'woods') : tool === 'road' ? (mode.border ? 'border' : 'road') : tool === 'site' ? 'place' : tool === 'words' ? (mode.boxed ? 'box' : mode.hand ? 'pen' : 'name') : tool,
    size: sizes[tool] ?? .1, around: mode.around, take, sign: site, built,
  });
  const room = () => { const h = host.current!, key = h.querySelector<HTMLElement>('.wz-atlas-key'), side = h.querySelector<HTMLElement>('.wz-atlas-dock'), top = h.querySelector<HTMLElement>('.wz-atlas-top'), foot = h.querySelector<HTMLElement>('.wz-atlas-tray'); const narrow = h.clientWidth < 700; return { l: narrow || !side ? 0 : side.offsetLeft + side.offsetWidth + 8, r: narrow ? 0 : key ? h.clientWidth - key.offsetLeft + 8 : 16, t: (top?.offsetHeight ?? 44) + 16, b: (foot?.offsetHeight ?? 0) + (narrow ? (side?.offsetHeight ?? 0) + 16 : 62) }; };

  const follow = () => {
    const b = bar.current, h = host.current, r = rect.current; if (!b || !h || !r) return;
    const box = h.getBoundingClientRect(), w = b.offsetWidth, top = r.top - box.top - b.offsetHeight - 8;
    b.style.transform = `translate(${clamp(r.left - box.left + r.width / 2 - w / 2, 8, box.width - w - 8)}px,${top < 62 ? Math.min(box.height - 130, r.bottom - box.top + 8) : top}px)`;
  };
  const word = (kind: 'name' | 'box', at: Pt, screen: { x: number; y: number }, sea: boolean) => {
    const r = host.current!.getBoundingClientRect(), x = screen.x - r.left, y = screen.y - r.top;
    if (kind === 'box' && mode.hand) setPad({ at, x, y }); else setTyping({ box: kind === 'box', at, x, y, sea, value: '' });
  };
  const wordRef = useRef(word); wordRef.current = word;
  const doing = (what: BoardAct) => { const done = actOn(p.now(), what, { now: new Date().toISOString(), newId: generateId, say: t, ...(p.view === '3d' ? { view: '3d' as const } : {}) }); if (done) p.keep(done); };
  const act = useRef(doing); act.current = doing;
  const openThing = (id: string) => {
    const thing = thingsRef.current.find((v) => v.id === id);
    if (!thing) return;
    if (thing.is === 'place' || thing.is === 'card' || (thing.is === 'box' && !thing.ink)) props.current.open(id);
  };
  const openRef = useRef(openThing); openRef.current = openThing;
  const pickedRef = useRef(picked); pickedRef.current = picked;
  const chosen = things.find((v) => v.id === picked);
  useLayoutEffect(follow);
  useEffect(() => { setStyling(false); }, [picked]);

  useEffect(() => {
    let s: AtlasStage;
    s = new AtlasStage(host.current!, canvas.current!, over.current!, {
      act: (a) => { if (a.add?.[0]?.is === 'place') made.current = new Set(thingsRef.current.map((v) => v.id)); act.current(a); },
      word: (...args) => wordRef.current(...args),
      open: (id) => openRef.current(id),
      choose: (id, r) => { rect.current = r; setPicked(id); follow(); },
      camera: () => cast.current(),
    }, { look: props.current.look, night: props.current.night && props.current.look !== 'nomad', view: props.current.view, land: { ...landRef.current }, things: thingsRef.current, seed: seed.current, pad: room(), hand: holding(), may: true }, (window as unknown as { wrizoAtlasSize?: { tw?: number; jw?: number; ratio?: number } }).wrizoAtlasSize);   // a check on a machine with no graphics chip asks for a smaller picture
    stage.current = s;
    given.current = { land: '', lines: '' };
    s.arrive(1400);
    const door = window as unknown as { wrizoAtlas?: unknown };
    door.wrizoAtlas = { stage: s, things: () => thingsRef.current, land: () => landRef.current };
    void document.fonts?.ready.then(() => { if (stage.current === s) s.set({ things: thingsRef.current }); });
    return () => { stage.current = null; delete door.wrizoAtlas; s.end(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = stage.current; if (!s) return;
    const fresh = given.current.land !== landKey || given.current.lines !== linesKey;
    given.current = { land: landKey, lines: linesKey };
    s.set(fresh ? { land: { ...landRef.current }, things: thingsRef.current } : { things: thingsRef.current });
    // a place she has just set down stands picked
    if (made.current) { const had = made.current, got = thingsRef.current.find((v) => !had.has(v.id)); if (got) { made.current = null; s.pick(got.id); } }
  }, [read]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { stage.current?.set({ look: p.look, night: p.night && p.look !== 'nomad' }); }, [p.look, p.night]);
  const view = p.flat ? '2d' : p.view;
  const [laid, setLaid] = useState(() => document.documentElement.getAttribute('data-nomad-laid'));
  useEffect(() => {
    const watch = new MutationObserver(() => setLaid(document.documentElement.getAttribute('data-nomad-laid')));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nomad-laid'] });
    return () => watch.disconnect();
  }, []);
  const shadow = useRef<SVGSVGElement>(null);
  /** its shadow on her desk: the tray's foot (in 2D the sheet), thrown away from the sun, drawn behind the canvas and blurred */
  const cast = useRef(() => {});
  cast.current = () => {
    const s = stage.current, poly = shadow.current?.firstElementChild;
    if (!s || !poly) return;
    const [sx, sy] = s.view.sun, far = s.view.cam.tilt > .05 ? .06 : .025, foot = s.view.cam.tilt > .05 ? -.085 : 0;
    poly.setAttribute('points', [[0, 0], [A, 0], [A, 1], [0, 1]].map(([x, y]) => s.screen(x - sx * far, y - sy * far, foot).join(',')).join(' '));
  };
  // the top row and the legend keep clear of the Back menu's tabs, and of the open Back menu; what stands beside the map (Ruler, 2D, 3D, Look) is drawn in the map's own colours; and in Flux the white sheet goes
  const roomRef = useRef(room); roomRef.current = room;
  useEffect(() => {
    const h = host.current!, around = h.parentElement!, cleared = new Set<Element>();
    let was = '';
    const light = (el: Element) => { const c = getComputedStyle(el).backgroundColor, [r = 0, g = 0, b = 0, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number); return a > .5 && (.2126 * r + .7152 * g + .0722 * b) * (c.startsWith('color(') ? 255 : 1) > 180; };
    const look = () => {
      const r = h.getBoundingClientRect(), css = getComputedStyle(h);
      let edge = r.right;
      // Nomad has no tabs at the Page's side
      if (document.documentElement.getAttribute('data-theme') !== 'nomad') for (const el of document.querySelectorAll<HTMLElement>('.wz-drawer-slide--right .wz-drawer-tab, [data-open="true"] > .wz-drawer-slide--right, [data-board-edge]')) {
        const b = el.getBoundingClientRect();
        if (b.width > 0 && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && b.left > r.left + r.width / 2 && b.left < edge && b.right > r.right - r.width / 2 && b.top < r.top + r.height / 2 && b.bottom > r.top) edge = b.left;
      }
      const clear = `${Math.max(10, Math.ceil(r.right - edge) + 8)}px`;
      if (clear !== was) { was = clear; h.style.setProperty('--clear', clear); stage.current?.set({ pad: roomRef.current() }); }
      around.dataset.atlasOver = props.current.look;
      for (const k of ['--bar', '--text', '--on', '--onink']) around.style.setProperty(`--atlas${k.slice(1)}`, css.getPropertyValue(k));
      if (props.current.look !== 'flux' || !props.current.own) return;
      const under = new Set<Element>(document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      for (let el: Element | null = around; el && el !== document.body; el = el.parentElement) under.add(el);
      // a layer that takes no pointer is passed by there: the Board's own large layers are looked at too
      for (const el of (h.closest('.board-canvas-blur-wrap') ?? around).querySelectorAll<HTMLElement>('div')) if (el.offsetWidth > r.width / 2 && el.offsetHeight > r.height / 2) under.add(el);
      for (const el of under) if (!h.contains(el) && el !== document.body && el !== document.documentElement && light(el)) { el.setAttribute('data-atlas-clear', ''); cleared.add(el); }
    };
    look();
    const every = window.setInterval(look, 400);
    return () => { window.clearInterval(every); cleared.forEach((el) => el.removeAttribute('data-atlas-clear')); delete around.dataset.atlasOver; for (const k of ['-bar', '-text', '-on', '-onink']) around.style.removeProperty(`--atlas${k}`); };
  }, []);
  const stood = useRef(view);
  useEffect(() => { if (stood.current !== view) { stood.current = view; stage.current?.stand(view); } }, [view]);
  const sheet = useRef<HTMLDivElement>(null);
  const [lies, setLies] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  useEffect(() => {
    const s = stage.current, h = host.current!;
    if (!p.flat || !s) { setLies(null); return; }
    const lay = () => { s.whole(0); const [x0, y0] = s.screen(0, 1, 0), [x1, y1] = s.screen(A, 0, 0); setLies({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }); };
    s.pick(null); lay();
    const watch = new ResizeObserver(lay); watch.observe(h);
    return () => watch.disconnect();
  }, [p.flat, wide, showKey]);
  useLayoutEffect(() => { p.onSheet(lies && sheet.current ? { el: sheet.current, width: lies.width, height: lies.height } : null); }, [lies]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => props.current.onSheet(null), []);
  useEffect(() => {
    props.current.onPicture(async (bare) => {
      const { atlasPicture } = await import('./picture');
      return atlasPicture({ look: props.current.look, night: props.current.night && props.current.look !== 'nomad', view: props.current.view, land: { ...landRef.current }, things: thingsRef.current, seed: seed.current }, bare);
    });
    return () => props.current.onPicture(null);
  }, []);
  useEffect(() => { stage.current?.set({ hand: holding() }); }, [tool, sizes, mode, take, site, built]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stage.current?.sun(sun); }, [sun]);
  useLayoutEffect(() => {
    const h = host.current!, stand = () => { setWide(h.clientWidth >= 700); stage.current?.set({ pad: room() }); };
    stand();
    const watch = new ResizeObserver(stand);
    watch.observe(h);
    const foot = h.querySelector('.wz-atlas-tray'); if (foot) watch.observe(foot);
    return () => watch.disconnect();
  }, [tool, wide, dicing, showKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  const pickTool = (k: Tool) => { setPad(null); setTyping(null); setDicing(false); setTool(k); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (props.current.busy || e.ctrlKey || e.metaKey || e.altKey || at.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName) && (at as HTMLInputElement).type !== 'range')) return;
      const id = pickedRef.current;
      if ((e.key === 'Delete' || e.key === 'Backspace') && id) { e.preventDefault(); e.stopPropagation(); stage.current?.pick(null); act.current({ remove: [id] }); }
      else if (e.key === 'Escape') { stage.current?.pick(null); pickTool('hand'); }
      else if ((e.key === '[' || e.key === ']') && sizes[tool]) setSizes((v) => ({ ...v, [tool]: clamp(v[tool] * (e.key === '[' ? .85 : 1.18), .03, .4) }));
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [tool, sizes]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- the dice, the rain, the empty sheet ----------
  const random = (want: RollShape | '' = shape) => {
    const n = Math.random; seed.current = 1 + ((n() * 1e6) | 0);
    const land = roll(seed.current, { shape: want || (['coast', 'island', 'islands', 'inland', 'coast'] as const)[(n() * 5) | 0], mountains: .35 + n() * .6, water: .3 + n() * .4, woods: .3 + n() * .5 });
    stage.current?.set({ seed: seed.current });
    // her places, names, roads and borders stay; a river of the land that was goes with it
    act.current({ land: land.d, lines: landRef.current.lines.filter((l) => l.kind !== 'river').concat(land.lines) });
    stage.current?.arrive(1500);
  };
  const rain = () => act.current({ lines: landRef.current.lines.filter((l) => l.kind !== 'river').concat(rivers(landRef.current.d, dice((Math.random() * 1e6) | 0), 6)) });
  const wipe = () => { act.current({ land: blank().d, lines: [] }); pickTool('land'); };

  // ---------- what is picked ----------
  const edit = (what: Omit<Edit, 'id'>) => { if (chosen) act.current({ edit: { id: chosen.id, ...what } }); };
  const drop = () => { if (!chosen) return; stage.current?.pick(null); act.current({ remove: [chosen.id] }); };
  const retype = () => {
    if (!chosen) return;
    const g = [...over.current!.querySelectorAll<SVGGElement>('g[data-id]')].find((q) => q.dataset.id === chosen.id)?.getBoundingClientRect(), r = host.current!.getBoundingClientRect();
    const value = chosen.is === 'place' ? chosen.name : chosen.is === 'name' ? chosen.text : chosen.is === 'box' ? chosen.text ?? '' : '';
    stage.current?.pick(null);
    setTyping({ box: chosen.is === 'box', at: [chosen.x, chosen.y], x: g ? g.left - r.left + g.width / 2 : r.width / 2, y: g ? g.bottom - r.top : r.height / 2, sea: false, value, old: chosen });
  };
  const rowButton = (k: string, label: string, f: () => void, on?: boolean) => <button type="button" data-atlas-pick={k} title={label} aria-label={label} aria-pressed={on} onClick={f}>{ICON[k] ? <Icon k={k} /> : <span>{label}</span>}</button>;

  // ---------- the legend: it reads the map and writes itself ----------
  const rows = useMemo(() => {
    const out: [string, string][] = [];
    for (const k of new Set(things.flatMap((v) => (v.is === 'place' && !FLAT.has(v.sign) ? [v.sign] : [])))) out.push([(SITE[k] ?? SITE.village).art, (SITE[k] ?? SITE.village).name]);
    const d = landRef.current.d; let w = 0, m = 0, peak = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 1] > .4) w += 1; if (d[i + 2] > .4) m += 1; if (d[i] > .42) peak += 1; }
    const has = (k: AtlasLine['kind']) => landRef.current.lines.some((l) => l.kind === k);
    if (peak > 20) out.push(['<path class="mt" d="M4 38L18 12l8 14 5-8 13 20z"/>', t('atlasMountains')]);
    if (w > 40) out.push(['<g class="wd"><circle cx="15" cy="29" r="8"/><circle cx="31" cy="31" r="8"/><circle cx="24" cy="19" r="8"/></g>', t('drawWoods')]);
    if (m > 40) out.push(['<path class="ms" d="M6 18h14M26 18h16M12 27h20M38 27h5M6 36h12M24 36h16"/>', t('drawMarsh')]);
    if (has('river')) out.push(['<path class="rv" d="M6 14c12 2 8 18 20 18s8 8 16 8"/>', t('drawRiver')]);
    if (has('road')) out.push(['<path class="rd" d="M6 36C16 16 30 34 43 12"/>', t('drawRoad')]);
    if (has('border')) out.push(['<path class="bd" d="M5 34C16 14 30 36 44 14"/>', t('drawBorder')]);
    return out;
  }, [read, t]);
  const named = () => { if (name !== null) p.rename(name); setName(null); };

  // ---------- typing, and her hand on the pad ----------
  const settle = (keep: boolean) => {
    const w = typing; if (!w) return;
    setTyping(null);
    const value = w.value.trim();
    if (!keep) return;
    if (w.old) { if (w.old.is === 'place') act.current({ edit: { id: w.old.id, name: value } }); else if (value) act.current({ edit: { id: w.old.id, text: value } }); else act.current({ remove: [w.old.id] }); return; }
    if (!value) return;
    act.current({ add: [w.box ? { is: 'box', text: value, x: w.at[0], y: w.at[1], big: type.big } : { is: 'name', text: value, x: w.at[0], y: w.at[1], sea: w.sea, bend: type.bend, big: type.big }] });
  };

  const names: Record<Tool, string> = { hand: t('atlasHand'), land: t('drawLand'), water: t('drawWater'), peak: t('atlasMountains'), woods: t('drawWoods'), river: t('drawRiver'), road: t('drawRoad'), site: t('drawPlace'), words: t('atlasWords'), rub: t('atlasEraser') };
  const chips = (L: readonly (readonly [string, boolean | null, () => void, string?])[]) => (
    <div className="wz-atlas-chips">{L.map(([text, on, f, cls]) => <button key={text} type="button" className={`wz-atlas-chip${cls ? ` ${cls}` : ''}`} aria-pressed={on ?? undefined} onClick={f}>{text}</button>)}</div>
  );
  const slider = (name: string, key: string, v: number, lo: number, hi: number, set: (n: number) => void) => (
    <label className="wz-atlas-sl"><span>{name}</span><input type="range" data-atlas-slider={key} min={lo} max={hi} step={(hi - lo) / 200} value={v} onChange={(e) => set(Number(e.target.value))} /></label>
  );
  const size = () => slider(t('drawSize'), 'size', sizes[tool], .03, .4, (v) => setSizes((s) => ({ ...s, [tool]: v })));
  const ways = (brush: string) => chips([[brush, !mode.around, () => setMode((m) => ({ ...m, around: false }))], [t('atlasDrawAround'), mode.around, () => setMode((m) => ({ ...m, around: true }))]]);

  let tray: React.ReactNode = null;
  if (dicing) tray = chips([[t('atlasRandomize'), null, () => random(), 'go'], ...([[t('atlasAny'), ''], [t('terrainCoast'), 'coast'], [t('terrainIsland'), 'island'], [t('terrainIslands'), 'islands'], [t('terrainInlandSea'), 'inland']] as const).map(([n, k]) => [n, shape === k, () => { setShape(k); random(k); }] as const)]);
  else if (tool === 'hand') tray = <>{slider(t('atlasSun'), 'sun', sun, 0, 1, setSun)}{p.view === '3d' ? slider(t('atlasTilt'), 'tilt', stage.current?.view.cam.tilt ?? .86, .2, 1.24, (v) => stage.current?.tilt(v)) : null}</>;
  else if (tool === 'land' || tool === 'water') tray = <>{ways(t('atlasBrush'))}{mode.around ? null : size()}</>;
  else if (tool === 'peak') tray = <>{chips([[t('drawRaise'), !mode.flat, () => setMode((m) => ({ ...m, flat: false }))], [t('atlasFlatten'), mode.flat, () => setMode((m) => ({ ...m, flat: true }))]])}{size()}</>;
  else if (tool === 'woods') tray = <>{chips([[t('drawWoods'), !mode.wet, () => setMode((m) => ({ ...m, wet: false }))], [t('drawMarsh'), mode.wet, () => setMode((m) => ({ ...m, wet: true }))]])}{ways(t('atlasBrush'))}{mode.around ? null : size()}</>;
  else if (tool === 'river') tray = <><p>{t('atlasRiverSay')}</p>{chips([[t('atlasRain'), null, rain]])}</>;
  else if (tool === 'road') tray = <>{chips([[t('drawRoad'), !mode.border, () => setMode((m) => ({ ...m, border: false }))], [t('drawBorder'), mode.border, () => setMode((m) => ({ ...m, border: true }))]])}<p>{t(mode.border ? 'atlasBorderSay' : 'atlasRoadSay')}</p></>;
  else if (tool === 'site') tray = <>
    {chips(SITES.map(([head], i) => [head, group === i, () => { setGroup(i); setSite(SITES[i][1][0][0]); }] as const))}
    <div className="wz-atlas-shelf">{SITES[group][1].map(([id, name, art]) => (
      <button key={id} type="button" className="wz-atlas-sign" data-atlas-sign={id} aria-pressed={site === id} onClick={() => setSite(id)}>
        <svg viewBox="-1 -4 50 50" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} /><span>{name}</span>
      </button>))}
    </div>
    {STYLED.has(site) ? chips(BUILT.map((b) => [cap(b), built === b, () => setBuilt(b)] as const)) : null}
  </>;
  else if (tool === 'words') tray = <>
    {chips([[t('drawName'), !mode.boxed, () => setMode((m) => ({ ...m, boxed: false }))], [t('atlasTextBox'), mode.boxed, () => setMode((m) => ({ ...m, boxed: true }))]])}
    {chips([[t('atlasTyped'), !mode.hand, () => setMode((m) => ({ ...m, hand: false }))], [t('atlasHandwritten'), mode.hand, () => setMode((m) => ({ ...m, hand: true }))]])}
    {mode.hand ? <p>{t(mode.boxed ? 'atlasBoxSay' : 'atlasWriteSay')}</p> : slider(t('drawSize'), 'big', type.big, .6, 2.6, (v) => setType((s) => ({ ...s, big: v })))}
    {!mode.hand && !mode.boxed ? slider(t('atlasBend'), 'bend', type.bend, -.7, .7, (v) => setType((s) => ({ ...s, bend: Math.abs(v) < .06 ? 0 : v }))) : null}
  </>;
  else if (tool === 'rub') tray = <>
    {chips(([['woods', t('drawWoods')], ['lines', t('atlasRivers')], ['places', t('atlasPlaces')], ['words', t('atlasWords')], ['peaks', t('atlasMountains')], ['all', t('atlasEverything')]] as const).map(([k, n]) => [n, take === k, () => setTake(k)] as const))}
    {ways(t('atlasRub'))}{mode.around ? null : size()}
  </>;

  const at = (x: number, y: number, w: number, h: number) => ({ width: w, left: clamp(x - w / 2, 8, (host.current?.clientWidth ?? 800) - w - 8), top: clamp(y, 8, (host.current?.clientHeight ?? 600) - h - 8) });
  const top = (k: string, name: string, f: () => void, on?: boolean, off?: boolean) => <button type="button" data-atlas-act={k} title={name} aria-label={name} aria-pressed={on} disabled={off} onClick={f}><Icon k={k} /><span>{name}</span></button>;

  return (
    <div ref={host} className="wz-atlas" data-atlas="" data-own={p.own || undefined} data-look={p.look} data-night={p.look === 'nomad' ? !!p.own && laid === 'night' : p.night} data-wide={wide} style={{ zIndex: p.zTop }}
      onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
      <svg width="0" height="0" className="wz-atlas-defs" aria-hidden="true"><defs>
        <linearGradient id="gf"><stop offset=".25" stopColor="var(--paper)" /><stop offset="1" stopColor="var(--shade)" /></linearGradient>
        <linearGradient id="gr"><stop offset=".2" stopColor="var(--roof)" /><stop offset="1" stopColor="var(--roof2)" /></linearGradient>
      </defs></svg>
      <svg ref={shadow} className="wz-atlas-shadow" aria-hidden="true"><polygon /></svg>
      <canvas ref={canvas} />
      <svg ref={over} className="wz-atlas-over" />
      {lies ? <div ref={sheet} className="wz-atlas-sheet" data-atlas-ui="" style={lies} /> : null}
      <div className="wz-atlas-top" data-atlas-ui="">
        {top('dice', t('terrainDoor'), () => { if (!dicing) setDicing(true); random(); }, dicing)}
        {top('blank', t('atlasEmpty'), wipe)}
        {top('whole', t('atlasWhole'), () => stage.current?.whole())}
        {top('key', t('atlasLegend'), () => setLegend(!showKey), showKey)}
      </div>
      <div className="wz-atlas-dock" data-atlas-ui="" role="toolbar" aria-label={t('mapTools')}>
        {TOOLS.map((k) => <button key={k} type="button" data-atlas-tool={k} aria-pressed={!dicing && tool === k} title={names[k]} onClick={() => pickTool(k)}><Icon k={k} /><span>{names[k]}</span></button>)}
        <button type="button" data-atlas-tool="card" title={t('beginNewCard')} onClick={p.newCard}><Icon k="card" /><span>{t('beginNewCard')}</span></button>
        <button type="button" data-atlas-tool="page" title={t('mapAPage')} onClick={p.addPage}><Icon k="page" /><span>{t('mapAPage')}</span></button>
      </div>
      {showKey ? (
        <div className="wz-atlas-key" data-atlas-ui="">
          <input maxLength={40} placeholder={t('atlasNameMap')} aria-label={t('atlasNameMap')} value={name ?? p.title} onChange={(ev) => setName(ev.target.value)} onBlur={named} onKeyDown={(ev) => { ev.stopPropagation(); if (ev.key === 'Enter') ev.currentTarget.blur(); else if (ev.key === 'Escape') setName(null); }} />
          {rows.map(([art, label]) => <div key={label} className="wz-atlas-row"><svg viewBox="-1 -1 50 50" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} /><span>{label}</span></div>)}
        </div>
      ) : null}
      {chosen ? (
        <div ref={bar} className="wz-atlas-picked" data-atlas-ui="">
          <div>
            {chosen.is !== 'ink' && !(chosen.is === 'box' && chosen.ink) && chosen.is !== 'card' ? rowButton('name', chosen.is === 'place' ? t(chosen.name ? 'atlasRename' : 'drawName') : t('atlasEdit'), retype) : null}
            {chosen.is === 'place' && STYLED.has(chosen.sign) ? rowButton('style', cap(chosen.built ?? 'medieval'), () => setStyling((v) => !v), styling) : null}
            {chosen.is === 'place' && isBuilt(chosen.sign) ? rowButton('turn', t('atlasTurn'), () => edit({ turn: ((chosen.turn ?? 0) + 30) % 360 })) : null}
            {chosen.is === 'place' && ['village', 'town', 'city', 'metropolis', 'port'].includes(chosen.sign) ? rowButton('dice', t('atlasLayout'), () => edit({ roll: (chosen.roll ?? 0) + 1 })) : null}
            {chosen.is === 'place' || chosen.is === 'name' || chosen.is === 'box' ? <>
              {rowButton('less', t('atlasSmaller'), () => edit({ big: clamp((chosen.big ?? 1) * .84, .4, 4) }))}
              {rowButton('more', t('atlasLarger'), () => edit({ big: clamp((chosen.big ?? 1) * 1.19, .4, 4) }))}
            </> : null}
            {chosen.is === 'card' ? null : rowButton('bin', t('atlasDelete'), drop)}
          </div>
          {styling && chosen.is === 'place' ? <div className="wz-atlas-styles">{BUILT.map((b) => <button key={b} type="button" className="wz-atlas-chip" aria-pressed={(chosen.built ?? 'medieval') === b} onClick={() => edit({ built: b })}>{cap(b)}</button>)}</div> : null}
        </div>
      ) : null}
      <div className="wz-atlas-tray" hidden={p.flat} data-atlas-ui="" data-tray={dicing ? 'dice' : tool}>{tray}</div>
      {empty && !dicing && tool === 'land' ? <div className="wz-atlas-hint">{t('atlasPaint')}</div> : null}
      {empty && !dicing && tool === 'hand' && !p.flat ? <div className="wz-atlas-start" data-atlas-ui="">
        <button type="button" data-atlas-start="land" onClick={() => pickTool('land')}>{t('atlasPaintLand')}</button>
        <button type="button" data-atlas-start="dice" onClick={() => host.current!.querySelector<HTMLButtonElement>('[data-atlas-act=dice]')?.click()}>{t('terrainDoor')}</button>
      </div> : null}
      {typing ? (typing.box
        ? <textarea className="wz-atlas-typing" data-atlas-ui="" autoFocus maxLength={400} aria-label={t('atlasTextBox')} placeholder={t('atlasWriteHere')} style={at(typing.x, typing.y - 20, 250, 150)} value={typing.value} onChange={(e) => setTyping({ ...typing, value: e.target.value })} onBlur={() => settle(true)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); settle(true); } else if (e.key === 'Escape') settle(false); }} />
        : <input className="wz-atlas-typing" data-atlas-ui="" autoFocus maxLength={60} autoComplete="off" aria-label={t('drawName')} placeholder={t('drawName')} style={at(typing.x, typing.y - 20, 280, 60)} value={typing.value} onChange={(e) => setTyping({ ...typing, value: e.target.value })} onBlur={() => settle(true)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); settle(true); } else if (e.key === 'Escape') settle(false); }} />
      ) : null}
      {pad ? <HandPad style={at(pad.x, pad.y - 170, 290, 196)} done={t('atlasDone')} onDone={(ink, w, h) => { setPad(null); if (ink) act.current({ add: [{ is: 'box', x: pad.at[0], y: pad.at[1], w, h, ink }] }); }} /> : null}
    </div>
  );
}

function HandPad({ style, done, onDone }: { style: React.CSSProperties; done: string; onDone: (ink: string, w: number, h: number) => void }) {
  const strokes = useRef<Pt[][]>([]), path = useRef<SVGPathElement>(null), since = useRef(performance.now());
  const point = (e: { clientX: number; clientY: number }, el: Element): Pt => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const draw = () => path.current?.setAttribute('d', strokes.current.map(curve).join(''));
  const keep = () => {
    if (performance.now() - since.current < 400) return;
    const L = strokes.current, all = L.flat();
    if (!all.length) return onDone('', 0, 0);
    const x0 = Math.min(...all.map((q) => q[0])) - 14, x1 = Math.max(...all.map((q) => q[0])) + 14, y0 = Math.min(...all.map((q) => q[1])) - 12, y1 = Math.max(...all.map((q) => q[1])) + 12, f = .72;
    onDone(L.map((q) => curve(q.map(([a, b]) => [(a - x0) * f, (b - y0) * f] as Pt))).join(''), (x1 - x0) * f, (y1 - y0) * f);
  };
  return (
    <div className="wz-atlas-pad" data-atlas-ui="" style={style}>
      <svg onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); strokes.current.push([point(e, e.currentTarget)]); draw(); }}
        onPointerMove={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const all = e.nativeEvent.getCoalescedEvents?.() ?? []; for (const q of all.length ? all : [e.nativeEvent]) strokes.current[strokes.current.length - 1].push(point(q, e.currentTarget)); draw(); }}>
        <path ref={path} />
      </svg>
      <button type="button" onClick={keep}>{done}</button>
    </div>
  );
}
