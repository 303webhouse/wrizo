// THE NEW MAP, OVER A MAP BOARD (MAPS; Fable, Dec 30, 2026; map/README.md, part 2). The map itself is stage.ts; this is what holds it on the Board: the tools down its left edge, the tray at its foot, the typing
// and the pad for her hand. It keeps nothing: the land, the places and the words are her Board's (board.ts), each act of hers goes to the Board, and the Undo is the Board's. map-page's app.js is its pattern.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { standsHere } from './here';
import { AtlasStage, curve, type AtlasThing, type Holding, type Take } from './stage';
import { actOn, freeOnLand, offLand, readAtlas, type BoardAct, type Done, type Edit, type MapData } from './board';
import { onPaper, type AtlasLook } from './gate';
import { blank, dice, reshape, rivers, type AtlasLand, type AtlasLine, type Pt, type RollShape } from './roll';
import { endRolling, keepIn, keepRivers, rollAside, stays } from './lands';
import { DEFS } from './defs';
import { FLAT, SITE, SITES } from './signs';
import { ONE, toBoard, type Sheet } from './measure';
import { cut } from './brushes';
import { grownSheet, howNext, mayGrow, mayShrink, SIDES, stripOf, stripRivers, withoutStrip, withStrip, type Side } from './more';
import { isBuilt, STYLED } from './sites';
import { BUILT } from './towns';
import { landRecord } from '../../store/boardLand';
import { liveBoxes } from '../../store/boxTombstones';
import { askPast, isAway } from '../../flux3/boardZoom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { generateId } from '../../store/persistence';
import './atlas.css';

export interface AtlasProps extends MapData {
  /** the Board it is the map of: what is laid over a map finds it by that (here.ts) */
  board?: string;
  look: AtlasLook;
  view: '2d' | '3d';
  night: boolean;
  /** the Board as it is at this moment, for an act that follows another before it is drawn again */
  now: () => MapData;
  /** her act, done: the Board keeps it, and it is one Undo of the Board's */
  keep: (done: Done) => void;
  /** a place or a Card of hers is opened: the Board's own Card pop-up */
  open: (id: string) => void;
  /** a right-click: the Board's own list for the Card (a place is one), or for the land at this place of its sheet */
  menu?: (boxId: string | null, at: { x: number; y: number }, screen: { x: number; y: number }) => void;
  undo: () => void;
  /** the look is her theme's own: the map stands on her desk, with no ground of its own */
  own: boolean;
  canUndo: boolean;
  /** a Card pop-up stands over the map: its keys are its own */
  busy: boolean;
  newCard: () => void;
  /** filled in while the map stands: a free place on the land, by what she has in view, for a new thing this wide and high (the Board asks it for New Card, A Page and a rolled name) */
  spot?: { current: ((w: number, h: number) => { x: number; y: number }) | null };
  /** a star chart or a town in place of a land: the Board's own rollers of those. Absent beside a Page and in the World room, with `addPage`: no press that does nothing */
  scene?: (kind: 'stars' | 'town') => void;
  addPage?: () => void;
  /** the map stands beside other things of hers: it hears keys only while they are its own */
  scoped?: boolean;
  /** places and Cards that stand back (the World room's tag) */
  quiet?: ReadonlySet<string>;
  pinName: (entryId: string) => string;
  zTop: number;
  /** the map's name is the Board's own */
  title: string;
  rename: (name: string) => void;
  /** her ruler is in hand: the map lies flat and whole, and `onSheet` is told of a sheet lying exactly over its land, on which today's ruler and How Long work as they are */
  flat: boolean;
  /** it stands in her World, whose Places list says what its signs are: the legend waits to be asked for */
  room?: boolean;
  onSheet: (sheet: AtlasSheet | null) => void;
  /** told how to make her map as a picture, for Save as Picture */
  onPicture: (make: ((bare?: boolean) => Promise<HTMLCanvasElement | null>) | null) => void;
}
export interface AtlasSheet { /** lies over her first plot: the Board's places are shares of its width */ el: HTMLElement; width: number; height: number; /** how far the map goes beyond it, in those shares; null: it does not */ over: { x: number; y: number; w: number; h: number } | null; /** the place under a point of the screen: How Long takes a press on one (today's map asks its own boxes, which lie elsewhere) */ at: (x: number, y: number) => string | null }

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
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800', back: 'M14 6l-6 6 6 6', card: 'M4 5h16v14H4zM8 10h8M8 14h5', page: 'M6 3h8l5 5v13H6zM14 3v5h5',
};
const Icon = ({ k }: { k: string }) => <svg className="wz-atlas-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg>;
const cap = (w: string): string => w[0].toUpperCase() + w.slice(1);
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

interface Typing { box: boolean; at: Pt; x: number; y: number; sea: boolean; value: string; old?: AtlasThing }
interface Pad { at: Pt; x: number; y: number }
const SHADES = { __html: DEFS };
/** one of the five she chooses from; its picture belongs to the look it was made in */
interface Rolling { seed: number; shape: RollShape; land: AtlasLand | null; small: string; of: string }
const PLAIN = { sea: 0, hills: 0, woods: 0 };
const SHAPE_WORD = { coast: 'terrainCoast', island: 'terrainIsland', islands: 'terrainIslands', inland: 'terrainInlandSea' } as const;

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
  // Randomize Terrain: five lands stand in the tray, and a press puts one on the map. The first goes there by itself when the map is empty or one of the five was on it; a land of her own stays until she presses
  const [five, setFive] = useState<Rolling[] | null>(null);
  const [on, setOn] = useState(-1);
  const past = useRef<{ five: Rolling[]; on: number }[]>([]), asked = useRef(0), ours = useRef(false);   // `ours`: the next change of the land is one of the five put down; any other makes the land hers
  const [mix, setMix] = useState(PLAIN), stirring = useRef<Float32Array | null>(null);
  // the part of her land that stays when the rest is rolled again
  const [keptPart, setKeptPart] = useState<Pt[] | null>(null), [marking, setMarking] = useState(false);
  const partRef = useRef<Pt[] | null>(null); partRef.current = keptPart;
  const [typing, setTyping] = useState<Typing | null>(null);
  const [pad, setPad] = useState<Pad | null>(null);
  const [wide, setWide] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [styling, setStyling] = useState(false);
  const [legend, setLegend] = useState<boolean | null>(null);   // null: as the window has room for it
  const [name, setName] = useState<string | null>(null);        // the map's name while she types it
  const bar = useRef<HTMLDivElement>(null), rect = useRef<DOMRect | null>(null);
  /** what lies over the map: the room it leaves clear, and where the list and the row stand */
  const clear = useRef({ l: 16, r: 16, t: 60, b: 62 }), laying = useRef<[HTMLElement, number, number, number, number, string][]>([]);
  const off = useMemo(() => offLand(p.boxes, (id) => props.current.pinName(id)), [p.boxes]);
  const showKey = legend ?? (p.room ? false : (wide && !p.scoped) || off.length > 0);   // in her World the Places list is the legend (reorg/world/WorldRoom.tsx); beside a Page the map has the room, and its legend waits to be asked for
  const [light, setLight] = useState(false);   // the sun and the tilt, opened from the map's corner

  // her Board as the map wants it; the land is worked out again only when the land she keeps is another one
  const record = landRecord(liveBoxes(p.boxes).find((b) => b.kind === 'board-meta')?.land);
  const read = useMemo(() => readAtlas({ boxes: p.boxes, strokes: p.strokes }, (id) => props.current.pinName(id)), [p.boxes, p.strokes]);
  const landKey = `${record?.held ?? ''}|${record?.fine?.d ?? ''}|${record?.cover ?? ''}|${(record?.more ?? []).map((m) => `${m.at.join(',')}:${m.d}`).join('|')}`, linesKey = JSON.stringify(read?.lines ?? []);
  const given = useRef({ land: '', lines: '', things: '' });
  const things = read?.things ?? [];
  const thingsRef = useRef<AtlasThing[]>(things); thingsRef.current = things;
  const landRef = useRef<{ d: Float32Array; lines: AtlasLine[]; sheet: Sheet }>({ d: blank().d, lines: [], sheet: ONE }); landRef.current = { d: read?.land ?? blank().d, lines: read?.lines ?? [], sheet: read?.land ? read.sheet : ONE };
  const empty = !read?.land;
  const seed = useRef(21);
  const made = useRef<Set<string> | null>(null);

  const holding = (): Holding => (dicing && marking ? { tool: 'land', size: .1, around: true, take, sign: site, lock: true } : {
    tool: tool === 'peak' ? (mode.flat ? 'flatten' : 'raise') : tool === 'woods' ? (mode.wet ? 'marsh' : 'woods') : tool === 'road' ? (mode.border ? 'border' : 'road') : tool === 'site' ? 'place' : tool === 'words' ? (mode.boxed ? 'box' : mode.hand ? 'pen' : 'name') : tool,
    size: sizes[tool] ?? .1, around: mode.around, take, sign: site, built,
  });
  // THE MAP HAS THE ROOM (Nick, Dec 31: "the maps seem kind of small ... a lot of cramped or overlapping menus"). In a wide window the tools are one strip of marks at its left and a few more in its corner, and both the options of a tool and the legend lie over the map: nothing else takes from it.
  // While the five lands are chosen from, their tray stands under it, since it is the map she is looking at. In a narrow one the tools are along the foot, as they were.
  const room = () => { const h = host.current!, side = h.querySelector<HTMLElement>('.wz-atlas-dock'), top = h.querySelector<HTMLElement>('.wz-atlas-top'), foot = h.querySelector<HTMLElement>('.wz-atlas-tray');
    if (h.clientWidth < 700) return { l: 0, r: 0, t: (top?.offsetHeight ?? 44) + 16, b: (foot?.offsetHeight ?? 0) + (side?.offsetHeight ?? 0) + 16 };
    return { l: side ? side.offsetLeft + side.offsetWidth + 12 : 0, r: 16, t: 16, b: dicing ? (foot?.offsetHeight ?? 0) + (p.scoped || p.room ? 34 : 84) : 16 }; };

  const follow = () => {
    const b = bar.current, h = host.current, r = rect.current; if (!b || !h || !r) return;
    // beside what is picked, clear of the list, the row, the tray and the legend; and it goes while what is picked is out of the window
    const box = h.getBoundingClientRect(), w = b.offsetWidth, tall = b.offsetHeight, { l, r: right, t: high, b: foot } = clear.current, x0 = Math.max(8, l), x1 = box.width - Math.max(8, right) - w, y1 = box.height - foot - tall, x = r.left - box.left + r.width / 2, y = r.top - box.top + r.height / 2;
    b.style.visibility = x < 0 || y < 0 || x > box.width || y > box.height ? 'hidden' : '';
    const over = r.top - box.top - tall - 8, under = r.bottom - box.top + 8;
    b.style.transform = `translate(${x1 > x0 ? clamp(x - w / 2, x0, x1) : clamp(x - w / 2, 8, box.width - w - 8)}px,${clamp(over >= high ? over : under, high, Math.max(high, y1))}px)`;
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
  /** one step nearer or farther. Farther than the whole map she goes out to her Project, as from any Board (components/BoardZoomOut.tsx); the "−" had answered nothing there, and today's map had it (Fable, Dec 31) */
  const nearFar = useRef((_by: number): void => {}); nearFar.current = (by) => { const s = stage.current; if (!s || isAway() || (by < 1 && s.fits && askPast())) return; s.step(by); };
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
      camera: () => { cast.current(); edges.current(); },
      past: () => { if (!isAway()) askPast(); },
      menu: (id, at, on) => {
        const thing = thingsRef.current.find((v) => v.id === id);
        if (thing && (thing.is === 'name' || thing.is === 'ink')) { s.pick(id); return; }   // lettering and drawing are strokes: what can be done with them stands in their own bar
        const S = landRef.current.sheet, [x, y] = toBoard(clamp(at[0], S.x0, S.x0 + S.w), clamp(at[1], S.y0, S.y0 + S.h)); s.pick(thing ? id : null); props.current.menu?.(thing ? id : null, { x, y }, on);
      },
      outline: (poly) => { setKeptPart(poly); setMarking(false); },
    }, { look: props.current.look, night: props.current.night && !onPaper(props.current.look), view: props.current.view, land: { ...landRef.current }, things: thingsRef.current, seed: seed.current, pad: room(), hand: holding(), may: true }, (window as unknown as { wrizoAtlasSize?: { tw?: number; jw?: number; ratio?: number } }).wrizoAtlasSize);   // a check on a machine with no graphics chip asks for a smaller picture
    stage.current = s; const leave = props.current.board ? standsHere(props.current.board, s) : null;
    given.current = { land: '', lines: '', things: '' };
    s.arrive(1400);
    const door = window as unknown as { wrizoAtlas?: unknown };
    door.wrizoAtlas = { stage: s, things: () => thingsRef.current, land: () => landRef.current };
    const spot = props.current.spot;
    if (spot) spot.current = (w, h) => { const [x, y] = toBoard(...s.middle()); return freeOnLand(props.current.now().boxes, w, h, { x, y }); };
    void document.fonts?.ready.then(() => { if (stage.current === s) s.set({ things: thingsRef.current }); });
    return () => { leave?.(); stage.current = null; if (spot) spot.current = null; delete door.wrizoAtlas; s.end(); endRolling(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = stage.current; if (!s) return;
    const fresh = given.current.land !== landKey || given.current.lines !== linesKey, said = JSON.stringify(thingsRef.current);
    // a Board is read anew whenever anything is saved beside it (a person's first letter in the World room): the same things are not drawn again
    if (!fresh && !made.current && said === given.current.things) return;
    given.current = { land: landKey, lines: linesKey, things: said };
    if (fresh) { if (ours.current) ours.current = false; else { setOn(-1); setAdded(null); base.current = null; } }
    s.set(fresh ? { land: { ...landRef.current }, things: thingsRef.current } : { things: thingsRef.current });
    // a place she has just set down stands picked
    if (made.current) { const had = made.current, got = thingsRef.current.find((v) => !had.has(v.id)); if (got) { made.current = null; s.pick(got.id); } }
  }, [read]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { stage.current?.set({ look: p.look, night: p.night && !onPaper(p.look) }); }, [p.look, p.night]);
  const view = p.flat ? '2d' : p.view;
  const [laid, setLaid] = useState(() => document.documentElement.getAttribute('data-nomad-laid'));
  useEffect(() => {
    const read = () => setLaid(document.documentElement.getAttribute('data-nomad-laid')), watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nomad-laid'] });
    read();   // the land may have been laid between the first drawing and the watch
    return () => watch.disconnect();
  }, []);
  // Nomad's map is light sand at every hour, but its tools stand on her desk and take the desk's night. The stage writes its own land's night on the same element (a picture made off the screen needs it there), so this is said after it
  const dusk = p.look === 'nomad' ? !!p.own && laid === 'night' : !onPaper(p.look) && p.night;
  useEffect(() => { host.current!.dataset.night = String(dusk); });
  const shadow = useRef<SVGSVGElement>(null);
  /** its shadow on her desk: the tray's foot (in 2D the sheet), thrown away from the sun, drawn behind the canvas and blurred */
  const cast = useRef(() => {});
  cast.current = () => {
    const s = stage.current, poly = shadow.current?.firstElementChild;
    if (!s || !poly) return;
    const S = s.extent, [sx, sy] = s.view.sun, far = s.view.cam.tilt > .05 ? .06 : .025, foot = s.view.cam.tilt > .05 ? -.085 : 0;
    // the land under the list and the row gives them a ground (Nomad has them bare over the open desk), and a land that runs out of its window shows where the window ends
    const h = host.current!, W = h.clientWidth, H = h.clientHeight, on = (x: number, y: number) => s.lies(x, y);
    for (const [, l, t, r, b, name] of laying.current) h.toggleAttribute(name, [l, (l + r) / 2, r].some((x) => [t, (3 * t + b) / 4, (t + b) / 2, (t + 3 * b) / 4, b].some((y) => on(x, y))));
    const ends = [[1, 1], [W - 1, 1], [1, H - 1], [W - 1, H - 1], [1, H / 2], [W - 1, H / 2], [W / 2, 1], [W / 2, H - 1]].map(([x, y]) => on(x, y));
    h.toggleAttribute('data-fills', ends.some(Boolean));
    poly.setAttribute('points', ends.slice(0, 4).every(Boolean) ? '' : [[S.x0, S.y0], [S.x0 + S.w, S.y0], [S.x0 + S.w, S.y0 + S.h], [S.x0, S.y0 + S.h]].map(([x, y]) => s.screen(x - sx * far, y - sy * far, foot).join(',')).join(' '));
  };
  // the top row and the legend keep clear of the Back menu's tabs, and of the open Back menu; what stands beside the map (Ruler, 2D, 3D, Look) is drawn in the map's own colours; and in Flux the white sheet goes
  const standRef = useRef(() => {});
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
      const free = `${Math.max(10, Math.ceil(r.right - edge) + 8)}px`;
      if (free !== was) { was = free; h.style.setProperty('--clear', free); standRef.current(); }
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
    const lay = () => { s.whole(0); const [x0, y0] = s.screen(0, 1, 0), [x1, y1] = s.screen(ONE.w, 0, 0); /* her first plot: the Board's own places are shares of its width */ setLies({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }); };
    s.pick(null); lay();
    const watch = new ResizeObserver(lay); watch.observe(h);
    return () => watch.disconnect();
  }, [p.flat, wide, showKey]);
  useLayoutEffect(() => { p.onSheet(lies && sheet.current ? { el: sheet.current, width: lies.width, height: lies.height, over: landRef.current.sheet === ONE ? null : { x: landRef.current.sheet.i0, y: (1 - landRef.current.sheet.y0 - landRef.current.sheet.h) / ONE.w, w: landRef.current.sheet.cols, h: landRef.current.sheet.h / ONE.w }, at: (x, y) => stage.current?.placeAt(x, y) ?? null } : null); }, [lies]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => props.current.onSheet(null), []);
  useEffect(() => {
    props.current.onPicture(async (bare) => {
      const { atlasPicture } = await import('./picture');
      return atlasPicture({ look: props.current.look, night: props.current.night && !onPaper(props.current.look), view: props.current.view, land: { ...landRef.current }, things: thingsRef.current, seed: seed.current, road: stage.current?.road ?? null }, bare);
    });
    return () => props.current.onPicture(null);
  }, []);
  useEffect(() => { stage.current?.set({ hand: holding() }); }, [tool, sizes, mode, take, site, built, dicing, marking]);
  useEffect(() => { stage.current?.set({ kept: dicing ? keptPart : null }); }, [dicing, keptPart]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stage.current?.sun(sun); }, [sun]);
  useLayoutEffect(() => {
    const h = host.current!, stand = () => { setWide(h.clientWidth >= 700); clear.current = room(); laying.current = ([['.wz-atlas-dock', 'data-dock-on'], ['.wz-atlas-top', 'data-top-on']] as const).flatMap(([q, name]) => { const e = h.querySelector<HTMLElement>(q); return e ? [[e, e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight, name] as [HTMLElement, number, number, number, number, string]] : []; }); stage.current?.set({ pad: clear.current }); cast.current(); follow(); };
    standRef.current = stand;
    stand();
    const watch = new ResizeObserver(stand);
    watch.observe(h);
    const foot = h.querySelector('.wz-atlas-tray'); if (foot) watch.observe(foot);
    return () => watch.disconnect();
  }, [tool, wide, dicing, showKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  const pickTool = (k: Tool) => { setAdded(null); setPad(null); setTyping(null); setDicing(false); setMarking(false); setTool(k); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      // Ctrl and + , - and 0 are this map's while it stands: the Board's own camera moved today's sheet under it, out of sight
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !props.current.busy && !isAway() && ['+', '=', '-', '_', '0'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === '0') stage.current?.whole(); else nearFar.current(e.key === '-' || e.key === '_' ? 1 / 1.6 : 1.6); return; }
      if (props.current.busy || e.ctrlKey || e.metaKey || e.altKey || at.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName) && (at as HTMLInputElement).type !== 'range')) return;
      const id = stage.current?.picked ?? null;   // what the map holds now: its picture tells the bar a frame later, and a key pressed in between went to the Board's own chosen Card
      if ((e.key === 'Delete' || e.key === 'Backspace') && id) { e.preventDefault(); e.stopPropagation(); stage.current?.pick(null); act.current({ remove: [id] }); }
      else if (props.current.scoped && (e.key === '+' || e.key === '=' || e.key === '-')) { e.preventDefault(); stage.current?.step(e.key === '-' ? 1 / 1.25 : 1.25); }   // the split's own keys for near and far
      else if (props.current.scoped && e.key === '0') { e.preventDefault(); stage.current?.whole(); }
      else if (e.key === 'Escape') { if (markRef.current) { setMarking(false); return; } stage.current?.pick(null); pickTool('hand'); }
      else if ((e.key === '[' || e.key === ']') && sizes[tool]) setSizes((v) => ({ ...v, [tool]: clamp(v[tool] * (e.key === '[' ? .85 : 1.18), .03, .4) }));
    };
    const ears: HTMLElement | Window = props.current.scoped ? host.current! : window;
    ears.addEventListener('keydown', key as EventListener, true);
    return () => ears.removeEventListener('keydown', key as EventListener, true);
  }, [tool, sizes]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- the dice, the rain, the empty sheet ----------
  const markRef = useRef(marking); markRef.current = marking;
  const others = () => landRef.current.lines.filter((l) => l.kind !== 'river');   // her places, names, roads and borders stay; a river of the land that was goes with it
  /** one of the five, on the map: one act of hers */
  const put = (v: Rolling) => { if (!v.land) return; seed.current = v.seed; stage.current?.set({ seed: v.seed }); setMix(PLAIN); ours.current = true; act.current({ land: v.land.d, lines: others().concat(v.land.lines) }); stage.current?.arrive(1500); };
  /** five more: rolled beside the window one after another, each with the part she keeps already in it */
  const random = (want: RollShape | '' = shape) => {
    const n = Math.random, me = (asked.current += 1), at0 = (n() * 5) | 0, first = !landRef.current.d.some((h, i) => i % 4 === 0 && h > 0) || on >= 0, had = { d: landRef.current.d, lines: landRef.current.lines }, S = landRef.current.sheet, part = partRef.current, stay = part ? stays(part, 0.05, S) : null;
    const all = (['coast', 'island', 'islands', 'inland', 'coast'] as const), list: Rolling[] = all.map((_, i) => ({ seed: 1 + ((n() * 1e6) | 0), shape: want || all[(i + at0) % 5], land: null, small: '', of: '' }));
    if (five?.some((v) => v.land)) past.current.push({ five, on });
    setFive(list); setOn(first ? 0 : -1); setMix(PLAIN);
    list.forEach((v, i) => void rollAside(v.seed, { shape: v.shape, mountains: .35 + n() * .6, water: .3 + n() * .4, woods: .3 + n() * .5 }, S).then((land) => {
      if (asked.current !== me || !stage.current) return;
      if (stay && part) { keepIn(land.d, had.d, stay); land.lines = keepRivers(rivers(land.d, dice(v.seed), 5 * S.cols * S.rows, S), had.lines, part); }
      v.land = land; setFive([...list]); if (i === 0 && first) put(v);
    }));
  };
  const before = () => { const was = past.current.pop(); if (!was) return; asked.current += 1; setFive(was.five); setOn(-1); setMix(PLAIN); };
  // Sea, Hills and Woods, on the land of the five that is on the map: it follows the slider, and it is one act when she lets go
  const stir = (key: keyof typeof PLAIN, v: number) => {
    const land = five?.[on]?.land, next = { ...mix, [key]: v }; if (!land?.from) return; setMix(next);
    const d = land.d.slice(), S = landRef.current.sheet; if (d.length !== landRef.current.d.length) return; reshape(d, land.from, next); if (keptPart) keepIn(d, landRef.current.d, stays(keptPart, 0.05, S)); stirring.current = d; stage.current?.set({ land: { d, lines: landRef.current.lines, sheet: S } });
  };
  const stirred = () => { const d = stirring.current; if (!d) return; stirring.current = null; const S = landRef.current.sheet, fresh = rivers(d, dice(seed.current), 5 * S.cols * S.rows, S); ours.current = true; act.current({ land: d, lines: others().concat(keptPart ? keepRivers(fresh, landRef.current.lines, keptPart) : fresh) }); };
  // their small pictures, in the look she is in: one at a time, between two frames, and again when she changes the look
  const lookNow = `${p.look} ${p.night}`;
  useEffect(() => {
    if (!dicing || !five) return;
    const make = window.setInterval(() => {
      const v = five.find((q) => q.land && q.of !== lookNow), s = stage.current; if (!s) return;
      if (!v) { if (five.every((q) => q.land)) window.clearInterval(make); return; }
      const small = s.small(v.land!, v.seed, 300); if (small) { v.small = small; v.of = lookNow; setFive((q) => (q === five ? [...five] : q)); }
    }, 60);
    return () => window.clearInterval(make);
  }, [dicing, five, lookNow]);
  const rain = () => { const S = landRef.current.sheet; act.current({ lines: landRef.current.lines.filter((l) => l.kind !== 'river').concat(rivers(landRef.current.d, dice((Math.random() * 1e6) | 0), 6 * S.cols * S.rows, S)) }); };
  const wipe = () => { act.current({ land: blank().d, sheet: ONE, lines: [] }); pickTool('land'); };

  // ---------- more land at a side (Fable, Jan 1; Nick, Dec 31: "add on additional plots of land as they expand their world") ----------
  // at the middle of each side of the map stands a small +. A press lays a strip of land along that side, rolled so that it goes on from hers, and the view draws back to show it; a row at the foot then offers another one in its place, or open sea
  const [added, setAdded] = useState<{ side: Side; busy: boolean } | null>(null), base = useRef<{ d: Float32Array; sheet: Sheet; lines: AtlasLine[] } | null>(null), sides = useRef<HTMLDivElement>(null);
  const grow = (side: Side, what: 'land' | 'sea' = 'land', again = false) => {
    const was = again ? base.current : { ...landRef.current }; if (!was || !mayGrow(was.sheet, side)) return;
    base.current = was; stage.current?.pick(null); setAdded({ side, busy: what === 'land' });
    const T = stripOf(was.sheet, side), number = 1 + ((Math.random() * 1e6) | 0), me = (asked.current += 1);
    const put = (next: AtlasLand | null) => {
      if (asked.current !== me || !stage.current) return;
      const got = withStrip(was, was.sheet, side, next, number), old = landRef.current.lines.filter((l) => l.kind !== 'river' || !again || l.pts.some(([x, y]) => x < T.x0 || y < T.y0 || x > T.x0 + T.w || y > T.y0 + T.h));
      ours.current = true; setAdded({ side, busy: false });
      act.current({ land: got.land.d, sheet: got.sheet, ...(next || old.length !== landRef.current.lines.length ? { lines: next ? old.concat(stripRivers(got.land.d, got.sheet, T, number)) : old } : {}) });
    };
    if (what === 'sea') put(null); else void rollAside(number, howNext(was.d, was.sheet, side, number), T).then(put);
  };
  /** the strip at a side taken away again: what stands on it goes off the land, where the legend names it and brings it back onto the map (board.ts offLand); one Undo puts all of it back */
  const shrink = (side: Side) => {
    const was = landRef.current; if (!mayShrink(was.sheet, side)) return;
    const { d, sheet: S } = withoutStrip(was.d, was.sheet, side), off = (x: number, y: number) => x < S.x0 || y < S.y0 || x > S.x0 + S.w || y > S.y0 + S.h;
    asked.current += 1; stage.current?.pick(null); setAdded(null); base.current = null;
    act.current({ land: d, sheet: S, lines: cut(was.lines, off) });
  };
  const edges = useRef(() => {}); edges.current = () => {
    const s = stage.current, h = host.current, el = sides.current; if (!s || !h || !el) return;
    const S = s.extent, { l, r, t: high, b } = clear.current, W = h.clientWidth, H = h.clientHeight, [mx, my] = s.view.mid, on = ([x, y]: Pt) => x > l + 4 && y > Math.max(4, high - 12) && x < W - Math.max(4, r - 12) && y < H - Math.max(4, b - 12);
    SIDES.forEach((side, i) => {
      const k = el.children[i] as HTMLElement, along = Array.from({ length: 25 }, (_, q): Pt => { const u = (q + 0.5) / 25; return side === 'east' ? [S.x0 + S.w, S.y0 + S.h * u] : side === 'west' ? [S.x0, S.y0 + S.h * u] : side === 'north' ? [S.x0 + S.w * u, S.y0 + S.h] : [S.x0 + S.w * u, S.y0]; }).map(([x, y]) => s.screen(x, y, 0)).filter(on), got = along.length > 2 && (mayGrow(S, side) || mayShrink(S, side));
      k.hidden = !got; if (!got) return; (k.children[0] as HTMLElement).hidden = !mayGrow(S, side); (k.children[1] as HTMLElement).hidden = !mayShrink(S, side); const [x, y] = along[along.length >> 1], [cx, cy] = s.screen(mx, my, 0), far = Math.hypot(x - cx, y - cy) || 1, out = 3; k.style.transform = `translate(${x + ((x - cx) / far) * out}px,${y + ((y - cy) / far) * out}px) translate(-50%,-50%)`;
    });
  };
  useLayoutEffect(() => { edges.current(); });   // (they are laid by the camera; where they stand anew, after the ruler or another tool, they are laid at once)

  // ---------- by the keyboard (Fable, Dec 31): today's map let her reach a place with Tab, as every Card of a Board, and here nothing took the focus ----------
  // each place, Card and word is a stop, from left to right: it says its name and what it is, and is picked as a press picks it. Enter opens it (a word: to write in it), F2 names it, the arrows move it (Shift: farther), Delete takes it, the menu key opens its list
  const stopsEl = useRef<HTMLDivElement>(null), order = useRef<string[]>([]), lastStop = useRef<{ id: string; i: number } | null>(null), away = useRef(false);   // away: she went from it to its own Card or its name, and comes back to it
  const live = things.filter((v) => v.is !== 'ink');
  if (!stopsEl.current?.contains(document.activeElement) || order.current.length !== live.length || live.some((v) => !order.current.includes(v.id))) order.current = [...live].sort((a, b) => a.x - b.x || b.y - a.y).map((v) => v.id);   // kept as it is while she stands on one, or a place she moves would leave her hand
  const stops = order.current.map((id) => live.find((v) => v.id === id)).filter((v): v is (typeof live)[number] => !!v);
  const said = (v: AtlasThing): string => (v.is === 'place' ? [v.name, SITE[v.sign]?.name].filter(Boolean).join(', ') : v.is === 'card' ? [v.name || t('boardThreadUntitled'), v.kind].filter(Boolean).join(', ') : v.is === 'name' ? v.text : v.is === 'box' ? v.text || t('atlasHandwritten') : '');
  const onStop = (e: ReactKeyboardEvent, v: AtlasThing): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key], far = e.shiftKey ? 0.05 : 0.01;
    if (by) act.current({ move: { id: v.id, x: clamp(v.x + by[0] * far, landRef.current.sheet.x0, landRef.current.sheet.x0 + landRef.current.sheet.w), y: clamp(v.y + by[1] * far, landRef.current.sheet.y0, landRef.current.sheet.y0 + landRef.current.sheet.h) } });
    else if (e.key === 'F2') { away.current = true; retype(); }
    else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) { const r = canvas.current!.getBoundingClientRect(), [x, y] = stage.current?.screen(v.x, v.y) ?? [r.width / 2, r.height / 2], [bx, by_] = toBoard(v.x, v.y); if (v.is === 'place' || v.is === 'card') p.menu?.(v.id, { x: bx, y: by_ }, { x: r.left + x, y: r.top + y }); }
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  useEffect(() => {
    const was = lastStop.current;
    if (!was || document.activeElement !== document.body || typing || p.busy) return;   // the one she stood on is gone, or she has written in it: she stands on it again, or on its neighbor
    const at = Math.max(stops.findIndex((v) => v.id === was.id), -1), n = at >= 0 ? at : Math.min(was.i, stops.length - 1);
    if (n >= 0) (stopsEl.current?.children[n] as HTMLElement | undefined)?.focus();
  }, [stops.length, typing, p.busy]);   // eslint-disable-line react-hooks/exhaustive-deps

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
  const chips = (L: readonly (readonly [string, boolean | null, () => void, string?, string?])[]) => (
    <div className="wz-atlas-chips">{L.map(([text, on, f, cls, kind]) => <button key={text} type="button" data-terrain-kind={kind} className={`wz-atlas-chip${cls ? ` ${cls}` : ''}`} aria-pressed={on ?? undefined} onClick={f}>{text}</button>)}</div>
  );
  const slider = (name: string, key: string, v: number, lo: number, hi: number, set: (n: number) => void) => (
    <label className="wz-atlas-sl"><span>{name}</span><input type="range" data-atlas-slider={key} min={lo} max={hi} step={(hi - lo) / 200} value={v} onChange={(e) => set(Number(e.target.value))} /></label>
  );
  const size = () => slider(t('drawSize'), 'size', sizes[tool], .03, .4, (v) => setSizes((s) => ({ ...s, [tool]: v })));
  const ways = (brush: string) => chips([[brush, !mode.around, () => setMode((m) => ({ ...m, around: false }))], [t('atlasDrawAround'), mode.around, () => setMode((m) => ({ ...m, around: true }))]]);

  const suns = () => <>{slider(t('atlasSun'), 'sun', sun, 0, 1, setSun)}{p.view === '3d' ? slider(t('atlasTilt'), 'tilt', stage.current?.view.cam.tilt ?? .86, .2, 1.24, (v) => stage.current?.tilt(v)) : null}</>;

  let tray: React.ReactNode = null;
  if (dicing) tray = <>
    <div className="wz-atlas-five">
      <div className="wz-atlas-chips">
        <button type="button" className="wz-atlas-chip go" data-atlas-more="" onClick={() => random()}><Icon k="dice" />{t('atlasRandomize')}</button>
        {past.current.length ? <button type="button" className="wz-atlas-chip" data-atlas-before="" title={t('terrainBack')} aria-label={t('terrainBack')} onClick={before}><Icon k="back" /></button> : null}
      </div>
      <div className="wz-atlas-shelf">{(five ?? []).map((v, i) => (
        <button key={i} type="button" className="wz-atlas-small" data-atlas-land={i} aria-pressed={on === i} disabled={!v.land} onClick={() => { setOn(i); put(v); }}>
          {v.small ? <img src={v.small} alt="" draggable={false} /> : <i />}<span>{t(SHAPE_WORD[v.shape])}</span>
        </button>))}
      </div>
    </div>
    <div className="wz-atlas-line">
      {chips(([[t('atlasAny'), ''], [t('terrainCoast'), 'coast'], [t('terrainIsland'), 'island'], [t('terrainIslands'), 'islands'], [t('terrainInlandSea'), 'inland']] as const).map(([n, k]) => [n, shape === k, () => { setShape(k); random(k); }] as const))}
      {p.scene ? chips([[t('terrainKindStars'), null, () => p.scene?.('stars'), undefined, 'stars'], [t('terrainKindTown'), null, () => p.scene?.('town'), undefined, 'town']]) : null}
    </div>
    <div className="wz-atlas-line" data-stir={on >= 0 && !!five?.[on]?.land}>
      {([['sea', t('atlasSea')], ['hills', t('atlasHills')], ['woods', t('drawWoods')]] as const).map(([k, n]) => (
        <label key={k} className="wz-atlas-sl"><span>{n}</span><input type="range" data-atlas-slider={k} min={-1} max={1} step={.02} value={mix[k]} disabled={on < 0 || !five?.[on]?.land} onChange={(e) => stir(k, Number(e.target.value))} onPointerUp={stirred} onKeyUp={stirred} onBlur={stirred} /></label>))}
      {empty ? null : chips([[t('atlasLockPart'), marking || !!keptPart, () => { if (keptPart || marking) { setKeptPart(null); setMarking(false); } else setMarking(true); }]])}
      {marking ? <p>{t('atlasLockSay')}</p> : null}
    </div>
  </>;
  else if (added) tray = <>
    <div className="wz-atlas-chips" data-atlas-added={added.side}>
      <button type="button" className="wz-atlas-chip go" data-atlas-again="" disabled={added.busy} onClick={() => grow(added.side, 'land', true)}><Icon k="dice" />{t('atlasRandomize')}</button>
      <button type="button" className="wz-atlas-chip" data-atlas-sea="" onClick={() => grow(added.side, 'sea', true)}>{t('atlasOpenSea')}</button>
      <button type="button" className="wz-atlas-chip" data-atlas-added-less="" onClick={() => shrink(added.side)}>{t('atlasRemoveLand')}</button>
      <button type="button" className="wz-atlas-chip" data-atlas-added-done="" onClick={() => { setAdded(null); base.current = null; }}>{t('atlasDone')}</button>
    </div>
  </>;
  else if (tool === 'hand') tray = wide ? null : suns();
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
    <div ref={host} className="wz-atlas" data-atlas="" data-board-foot={p.scoped || p.room ? undefined : ''} data-own={p.own || undefined} data-look={p.look} data-night={dusk} data-wide={wide} style={{ zIndex: p.zTop }}
      tabIndex={p.scoped ? -1 : undefined} onPointerDown={(e) => { e.stopPropagation(); if (p.scoped && !(e.target as Element).closest('input,textarea,button')) e.currentTarget.focus({ preventScroll: true }); }} onDoubleClick={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
      <svg width="0" height="0" className="wz-atlas-defs" aria-hidden="true"><defs dangerouslySetInnerHTML={SHADES} /></svg>
      <svg ref={shadow} className="wz-atlas-shadow" aria-hidden="true"><polygon /></svg>
      <canvas ref={canvas} />
      <svg ref={over} className="wz-atlas-over" />
      {p.flat ? null : <div ref={stopsEl} className="wz-atlas-stops" role="group" aria-label={t('atlasStops')} onBlur={(e) => { const to = e.relatedTarget as Node | null; if (to && !e.currentTarget.contains(to) && !away.current) lastStop.current = null; }}>
        {stops.map((v, i) => <button key={v.id} type="button" data-atlas-stop={v.id} aria-label={said(v)} aria-pressed={v.id === picked} onFocus={() => { away.current = false; lastStop.current = { id: v.id, i }; stage.current?.reach(v.id); }} onKeyDown={(e) => onStop(e, v)} onClick={() => { away.current = true; if (v.is === 'place' || v.is === 'card') p.open(v.id); else retype(); }} />)}
      </div>}
      {p.flat || dicing || tool !== 'hand' || empty ? null : <div ref={sides} className="wz-atlas-sides" data-atlas-ui="">{SIDES.map((side) => <div key={side} hidden data-atlas-side={side}><button type="button" data-atlas-grow={side} aria-label={t('atlasAddLand')} onClick={() => grow(side)}><Icon k="more" /><span>{t('atlasAddLand')}</span></button><button type="button" data-atlas-less={side} aria-label={t('atlasRemoveLand')} onClick={() => shrink(side)}><Icon k="less" /><span>{t('atlasRemoveLand')}</span></button></div>)}</div>}
      {p.quiet?.size ? <style>{[...p.quiet].map((q) => `.wz-split-atlas g[data-id="${CSS.escape(q)}"]`).join(',') + '{opacity:.3}'}</style> : null}
      {lies ? <div ref={sheet} className="wz-atlas-sheet" data-atlas-ui="" style={lies} /> : null}
      {wide ? null : <div className="wz-atlas-top" data-atlas-ui="">
        {top('dice', t('terrainDoor'), () => { if (dicing) { setDicing(false); return; } stage.current?.pick(null); setPad(null); setTyping(null); setDicing(true); if (!five || on < 0) random(); }, dicing)}
        {top('blank', t('atlasEmpty'), wipe)}
        {([['less', t('reorgSplitZoomOut'), 1 / 1.6], ['more', t('reorgSplitZoomIn'), 1.6]] as const).map(([k, n, by]) => <button key={k} type="button" className="is-bare" data-atlas-act={k} title={n} aria-label={n} onClick={() => nearFar.current(by)}><Icon k={k} /></button>)}
        {top('whole', t('atlasWhole'), () => stage.current?.whole())}
        {top('key', t('atlasLegend'), () => setLegend(!showKey), showKey)}
      </div>}
      <div className="wz-atlas-dock" data-atlas-ui="" role="toolbar" aria-label={t('mapTools')}>
        {TOOLS.map((k) => <button key={k} type="button" data-atlas-tool={k} aria-pressed={!dicing && tool === k} title={names[k]} onClick={() => pickTool(k)}><Icon k={k} /><span>{names[k]}</span></button>)}
        <button type="button" data-atlas-tool="card" title={t('beginNewCard')} onClick={p.newCard}><Icon k="card" /><span>{t('beginNewCard')}</span></button>
        {p.addPage ? <button type="button" data-atlas-tool="page" title={t('mapAPage')} onClick={p.addPage}><Icon k="page" /><span>{t('mapAPage')}</span></button> : null}
        {wide && !p.flat ? <><i className="wz-atlas-rule" aria-hidden="true" />{top('dice', t('terrainDoor'), () => { if (dicing) { setDicing(false); return; } stage.current?.pick(null); setPad(null); setTyping(null); setDicing(true); if (!five || on < 0) random(); }, dicing)}{top('blank', t('atlasEmpty'), wipe)}</> : null}
      </div>
      {wide ? (   /* (under the ruler too: there the older row stood at the top again, with the legend on it) */
        <div className="wz-atlas-corner" data-atlas-ui="">
          {p.flat ? null : top('sun', t('atlasSun'), () => setLight((v) => !v), light)}
          {([['less', t('reorgSplitZoomOut'), 1 / 1.6], ['more', t('reorgSplitZoomIn'), 1.6]] as const).map(([k, n, by]) => <button key={k} type="button" className="is-bare" data-atlas-act={k} title={n} aria-label={n} onClick={() => nearFar.current(by)}><Icon k={k} /></button>)}
          {top('whole', t('atlasWhole'), () => stage.current?.whole())}
          {top('key', t('atlasLegend'), () => setLegend(!showKey), showKey)}
        </div>
      ) : null}
      {wide && !p.flat && light ? <div className="wz-atlas-sunbox" data-atlas-ui="">{suns()}</div> : null}
      {showKey ? (
        <div className="wz-atlas-key" data-atlas-ui="">
          <input maxLength={40} placeholder={t('atlasNameMap')} aria-label={t('atlasNameMap')} value={name ?? p.title} onChange={(ev) => setName(ev.target.value)} onBlur={named} onKeyDown={(ev) => { ev.stopPropagation(); if (ev.key === 'Enter') ev.currentTarget.blur(); else if (ev.key === 'Escape') setName(null); }} />
          {rows.map(([art, label]) => <div key={label} className="wz-atlas-row"><svg viewBox="-1 -1 50 50" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} /><span>{label}</span></div>)}
          {off.length ? <div className="wz-atlas-off" data-atlas-off={off.length}><b>{t('atlasOff')}</b>{off.map((c) => <button key={c.id} type="button" data-atlas-off-card={c.id} onClick={() => p.open(c.id)}>{c.name || t('boardThreadUntitled')}</button>)}<button type="button" className="wz-atlas-chip" data-atlas-bring="" onClick={() => act.current({ bring: true })}>{t('atlasOffPut')}</button></div> : null}
        </div>
      ) : null}
      {chosen ? (
        <div ref={bar} className="wz-atlas-picked" data-atlas-ui="">
          <div>
            {chosen.is === 'place' || chosen.is === 'card' ? rowButton('open', t('rowActOpen'), () => p.open(chosen.id)) : null}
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
      <div className="wz-atlas-tray" hidden={p.flat} data-atlas-ui="" data-tray={dicing ? 'dice' : added && tool === 'hand' ? 'added' : tool}>{tray}</div>
      {empty && !dicing && tool === 'land' ? <div className="wz-atlas-hint">{t('atlasPaint')}</div> : null}
      {empty && !dicing && tool === 'hand' && !p.flat ? <div className="wz-atlas-start" data-atlas-ui="" data-foot={things.length ? '' : undefined}>
        <button type="button" data-atlas-start="land" onClick={() => pickTool('land')}>{t('atlasPaintLand')}</button>
        <button type="button" data-atlas-start="dice" onClick={() => host.current!.querySelector<HTMLButtonElement>('[data-atlas-act=dice]')?.click()}>{t('terrainDoor')}</button>
      </div> : null}
      {typing ? (typing.box
        ? <textarea data-curls="" className="wz-atlas-typing" data-atlas-ui="" autoFocus maxLength={400} aria-label={t('atlasTextBox')} placeholder={t('atlasWriteHere')} style={at(typing.x, typing.y - 20, 250, 150)} value={typing.value} onChange={(e) => setTyping({ ...typing, value: e.target.value })} onBlur={() => settle(true)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); settle(true); } else if (e.key === 'Escape') settle(false); }} />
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
