import { CELLS, type GridKind } from '../../store/inkGuides';
import { setGuides, turnPoints, turnRuler, useGuides } from './guideTool';
import { GUIDE_ICONS } from './inkGuideIcons';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { BRUSH_GROUPS, INKS, NIBS, SIZE_MAX, SIZE_MIN, TIPS, darkSheetInk, loadBrushes, nibWidth } from '../../store/ink';
import { BrushSample } from './BrushSample';
import { isHexColour } from '../../reorg/parts';
import { customVars, inkOn } from '../../reorg/colourScheme';
import type { LetterKind, SheetShape, StrokeInk, StrokeNib, StrokeShapeKind, StrokeTip } from '../../types';
import { SHEET_SHAPES } from '../../store/inkSheet';
import { LETTER_KINDS } from '../../store/inkLetter';
import { GUTTERS, SCREEN_SHAPES, type Gutter, type ScreenShape } from '../../store/inkFrame';
import type { ArrangeAct } from '../../store/inkArrange';
import { SHAPE_KINDS } from '../../store/inkShape';
import type { InkPen } from '../InkStratum';
import { ERASER_ICON, SELECT_ICON, TIP_ICONS } from './inkIcons';
import { ALONG_ICON, ARRANGE_ICONS, CATCH_ICONS, CUT_ICON, GUTTER_ICONS, LETTER_ICONS, NIB_ICONS, SCREEN_ICONS, SHAPE_ICONS, SHEET_ICONS, UPRIGHT_ICON } from './inkChoiceIcons';
import { InkTip } from './InkTip';
import { inkDrawing, setInkTool, useInkTool, type SelectShape } from './inkTool';
import type { ExportKind, ExportPaper } from '../../store/inkExport';
import { GREYS, PALETTE, addSwatch, atCap, bringIn, live, removeSwatch } from '../../store/inkSwatches';
import { rollColors } from '../../store/inkColorRoll';
import { homeSwatches, otherHomesWithSwatches, setHomeSwatches, swatchHomeOf } from '../../store/inkSwatchHome';
import { generateId } from '../../store/persistence';
import { pictureKind } from '../../store/filesCore';
import { PictureSwatch, type PictureSource } from './PictureSwatch';

// VISUAL 1a.1 - THE INK TAB (VISUAL's ink-tab-plan §1, Nick's ruling of Nov 23). Loaded on the first INK open (InkTabSlot.tsx), never in the first download.
//   the face    two lines: the brush in her hand (with her last brushes) and the size; the inks and the eraser. It never scrolls away. Move and Undo stay on the page until slice 1b.2.
//   Studio      one door under the face, opening DOWN. Its arrow points the way things open: down closed, up open.
//   the rows    only the built ones (DRAW: Brushes, Colour, Shapes). When one opens the others fold away; pressing its name brings the list back; pressing Studio folds everything.
// Icons before words (Nick, Dec 4): her tools, shapes and switches are pictures, each naming itself (aria-label, and InkTip's pop-up on hover and focus). Words stay for the Studio and its rows (ruled),
// the inks' names in Colour, Custom, Export with its papers and file types, and the door to the Board.
// Studio starts OPEN at every sitting (Nick, Dec 21: "we have plenty of real estate there") and stays as she leaves it while she is here: module memory only, nothing saved (remembering it would be new saved data, Nick's call).

export interface InkOpts {
  pen: InkPen;
  onPick: (next: Partial<InkPen>) => void;
  eraserArmed: boolean;
  onToggleEraser: () => void;
  /** VISUAL 1a.3 - a Page in BUILD and EDIT only: the quiet door at Studio's foot, to this Doc's Board. Absent everywhere else. */
  onDrawOnBoard?: () => void;
  /** VISUAL 2.1 - a Board only: make a Sheet of this shape and open it. Absent on a Page and on an open Sheet. */
  onNewSheet?: (shape: SheetShape) => void;
  /** an open Sheet only: the Frames row (VISUAL 2.2). */
  onSheet?: boolean;
  onNote?: boolean;   // a note's own window: the pen, its colours and its brushes, and no more (Nick, Dec 31: "fewer options to match the needs of Cards")
  /** the Lettering row (VISUAL 2.3): an open Sheet, and a Board's own drawing. */
  lettering?: boolean;
  /** a Map Board's drawing: a name may stand along a line she draws (MAPS) */
  names?: boolean;
  /** the sheet she is drawing on, so a chip shows the colour the stroke will have there (a dark sheet's default ink) */
  sheet?: () => Element | null;
  /** I2a: whose colours these are: the Page or Board she is drawing on (and the Card, on a Sheet that belongs to one). Absent = no Mine row. */
  swatchEntry?: { entryId: string; boxId?: string };
}

type Row = 'brushes' | 'colour' | 'shapes' | 'sheets' | 'frames' | 'lettering' | 'guides';
/** What a brush was last set to, this sitting. */
type BrushSet = Pick<InkPen, 'nib' | 'size' | 'alpha'>;
interface Sitting { studio: boolean; row: Row | null; recent: StrokeTip[]; byTip: Partial<Record<StrokeTip, BrushSet>>; lastHex: string | null }

let sitting: Sitting = { studio: true, row: null, recent: [], byTip: {}, lastHex: null };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => sitting;
const set = (next: Partial<Sitting>) => { sitting = { ...sitting, ...next }; listeners.forEach((fn) => fn()); };

const TIP_TERM: Record<StrokeTip, DeskTermId> = { pen: 'inkTipPen', pencil: 'inkTipPencil', marker: 'inkTipMarker', fineliner: 'inkTipFineLiner', brushpen: 'inkTipBrushPen', flat: 'inkTipFlat', wash: 'inkTipWash', airbrush: 'inkTipAirbrush', charcoal: 'inkTipCharcoal', crayon: 'inkTipCrayon', dottone: 'inkTipDotTone', hatching: 'inkTipHatching', broadnib: 'inkTipBroadNib', signpen: 'inkTipSignPen' };
// the Brushes row's five groups, named for a screen reader; on the screen each brush is a stroke it made
const GROUP_TERM: readonly DeskTermId[] = ['inkBrushLine', 'inkBrushPaint', 'inkBrushDry', 'inkBrushTone', 'inkBrushLetter'];
const NIB_TERM: Record<StrokeNib, DeskTermId> = { fine: 'inkNibFine', regular: 'inkNibRegular', broad: 'inkNibBroad' };
const INK_TERM: Record<StrokeInk, DeskTermId> = { walnut: 'inkWalnut', iron: 'inkIron', oxblood: 'inkOxblood', sea: 'inkSea' };

// any size: minus and plus step this ladder (it holds the nib widths); the Brushes row slides to any value between
const SIZE_STEPS = [0.5, 0.8, 1, 1.4, 2, 2.4, 3, 4, 5.4, 7, 8.6, 10, 12, 16, 20, 24, 32, 40];
const tenth = (n: number) => Math.round(n * 10) / 10;
const shown = (n: number) => Math.round(n * 100 + 0.001) / 100;   // the pencil's own 1.15 reads as 1.15

// a code as she types or pastes it: the field opens holding '#', so her own '#' (or none) is forgiven
const asCode = (v: string) => '#' + v.trim().replace(/#/g, '').slice(0, 6);
// VISUAL 2.7 - the three papers and the two kinds of file; which paper, and whether Export is open, last the sitting and are never saved
const PAPERS: readonly { id: ExportPaper; term: DeskTermId }[] = [{ id: 'shown', term: 'inkExportShown' }, { id: 'white', term: 'inkExportWhite' }, { id: 'clear', term: 'inkExportClear' }];
const KINDS: readonly { id: ExportKind; term: DeskTermId }[] = [{ id: 'png', term: 'inkExportPng' }, { id: 'pdf', term: 'inkExportPdf' }, { id: 'svg', term: 'inkExportSvg' }];
const send = (paper: ExportPaper, kind: ExportKind) => {
  const drawing = inkDrawing();
  if (drawing) void import('./inkExportRun').then((m) => m.exportDrawing(drawing, paper, kind)).catch(() => {});
};
let exportSitting: { open: boolean; paper: ExportPaper } = { open: false, paper: 'shown' };

// VISUAL 2.4 - the shapes: one in her hand makes a drag draw it with the brush and ink she has; pressing it again puts it down
const FORM_TERM: Record<StrokeShapeKind, DeskTermId> = { line: 'inkShapeLine', arrow: 'inkShapeArrow', box: 'inkShapeBox', circle: 'inkShapeCircle', frame: 'inkFrameDraw' };
const LETTER_TERM: Record<LetterKind, DeskTermId> = { text: 'inkLetterText', speech: 'inkLetterSpeech', thought: 'inkLetterThought', caption: 'inkLetterCaption', sound: 'inkLetterSound', label: 'inkLetterLabel' };
const GUTTER_TERM: Record<Gutter, DeskTermId> = { narrow: 'inkGutterNarrow', medium: 'inkGutterMedium', wide: 'inkGutterWide' };

// GUIDES: the four grids and the three perspectives, by their names
const GRIDS: readonly { id: GridKind; term: DeskTermId }[] = [{ id: 'square', term: 'inkGuideSquare' }, { id: 'dots', term: 'inkGuideDots' }, { id: 'slanted', term: 'inkGuideSlanted' }, { id: 'hex', term: 'inkGuideHex' }];
const POINTS: readonly { n: 1 | 2 | 3; term: DeskTermId }[] = [{ n: 1, term: 'inkGuideOne' }, { n: 2, term: 'inkGuideTwo' }, { n: 3, term: 'inkGuideThree' }];

const SHEET_WORD: Record<SheetShape, DeskTermId> = { page: 'inkSheetPage', frame: 'inkSheetFrame', spread: 'inkSheetSpread' };

const SHAPES: readonly { id: SelectShape; term: DeskTermId }[] = [{ id: 'box', term: 'inkSelectBox' }, { id: 'loop', term: 'inkSelectLoop' }];

// VISUAL 5.3 - the rest of Select, in Select's own row: each is quiet until it has something to do with what she has taken
const ACTS: readonly { id: ArrangeAct | 'line'; term: DeskTermId }[] = [{ id: 'turn', term: 'inkTurn' }, { id: 'flip', term: 'inkFlip' }, { id: 'back', term: 'inkBack' }, { id: 'forward', term: 'inkForward' }, { id: 'line', term: 'inkLineUp' }, { id: 'group', term: 'inkGroupMake' }];
const EDGES: readonly { id: ArrangeAct; term: DeskTermId }[] = [{ id: 'left', term: 'inkLineLeft' }, { id: 'center', term: 'inkLineCenter' }, { id: 'right', term: 'inkLineRight' }, { id: 'top', term: 'inkLineTop' }, { id: 'middle', term: 'inkLineMiddle' }, { id: 'bottom', term: 'inkLineBottom' }];
const DIE_ICON = <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinejoin="round" aria-hidden="true"><rect x="2.500" y="2.500" width="11" height="11" rx="2" /><circle cx="5.500" cy="5.500" r=".9" fill="currentColor" /><circle cx="8" cy="8" r=".9" fill="currentColor" /><circle cx="10.500" cy="10.500" r=".9" fill="currentColor" /></svg>;

/** Her brushes, newest first: the one in her hand, then the ones she used before it this sitting, then the rest. */
function brushList(inHand: StrokeTip, recent: readonly StrokeTip[]): StrokeTip[] {
  return [...new Set<StrokeTip>([inHand, ...recent, ...TIPS])];
}

const ROWS: readonly { id: Row; term: DeskTermId; icon: React.ReactNode }[] = [
  {
    id: 'brushes', term: 'inkRowBrushes',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M13.6 2.4 7.2 8.8" />
        <path d="M7.2 8.8c-2-.6-3.4.7-3.6 2.4-.1 1-.6 1.7-1.4 2.1 2.4 1 5.6.4 5.9-2.4z" />
      </svg>
    ),
  },
  {
    id: 'colour', term: 'inkRowColour',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 2.2c2.4 3 4.2 5.3 4.2 7.4a4.2 4.2 0 0 1-8.4 0c0-2.1 1.8-4.4 4.2-7.4z" />
      </svg>
    ),
  },
  {
    id: 'shapes', term: 'inkRowShapes',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 2.5h6.4v6.4H2.5z" />
        <circle cx="10.4" cy="10.4" r="3.4" />
      </svg>
    ),
  },
  {
    id: 'frames', term: 'inkRowFrames',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 2.5h12v4.5H2z" />
        <path d="M2 9h5v4.5H2zM9 9h5v4.5H9z" />
      </svg>
    ),
  },
  {
    id: 'lettering', term: 'inkRowLettering',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 3h11v8H8l-3.5 3v-3h-2z" />
        <path d="M5 6h6M5 8.5h4" />
      </svg>
    ),
  },
  {
    id: 'sheets', term: 'inkRowSheets',
    icon: (
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 2.5h8.5v11H4z" />
        <path d="M2 4.5v10h7.5" />
      </svg>
    ),
  },
  {
    id: 'guides', term: 'inkRowGuides',
    icon: GUIDE_ICONS.guides,
  },
];

// one mark for everything that opens, turned down while it is open (the menus' rules, Dec 25)
// (the mark is drawn by the sheet, so a button's words stay its words)
const Arrow = ({ open }: { open: boolean }) => <span className="wz-ink-arrow" data-open={open ? '' : undefined} aria-hidden="true" />;
/** the rows she draws with stand under her brush and colors; the deeper ones stay in the Studio (Fable, Dec 25, the menus' piece N) */
const DAILY: readonly Row[] = ['shapes', 'frames', 'lettering', 'guides'];
const TURN_ICONS = {
  undo: <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 2.8 2.800 5.5l2.700 2.700" /><path d="M2.800 5.500h6.400a3.800 3.800 0 0 1 0 7.600H7" /></svg>,
  redo: <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10.5 2.8 13.200 5.5l-2.700 2.700" /><path d="M13.200 5.500H6.800a3.800 3.800 0 0 0 0 7.600H9" /></svg>,
};

export function InkTab({ opts }: { opts: InkOpts }) {
  const { t } = useDeskLexicon();
  const { studio, row: openRow, recent, byTip, lastHex } = useSyncExternalStore(subscribe, read, read);
  // the open row is one setting for every ink tab: one this tab does not offer counts as none, or its Studio would list nothing
  const rows = ROWS.filter((r) => (!opts.onNote || !['frames', 'guides', 'sheets', 'lettering'].includes(r.id)) && (r.id !== 'sheets' || opts.onNewSheet) && ((r.id !== 'frames' || opts.onSheet) && (r.id !== 'lettering' || opts.lettering)) && (r.id !== 'guides' || opts.onSheet));
  const guides = useGuides();   // for as long as she is on this Sheet (ink/guideTool.ts)
  const row = rows.some((r) => r.id === openRow) ? openRow : null;
  const [brushes, setBrushes] = useState(false);
  const [custom, setCustom] = useState(false);
  const [hex, setHex] = useState(lastHex ?? '#');
  // I2a: her own colours (Mine) and bringing in another home's; read only while the Colour row is open, never on a keystroke
  const [, setTick] = useState(0);
  const [bring, setBring] = useState<{ from: number | null; picked: string[] } | null>(null);
  // I3: a picture she chose, held only while its window is open (the file is read here and goes nowhere); and the one line a refusal says
  const [picture, setPicture] = useState<PictureSource | null>(null);
  const [pictureLine, setPictureLine] = useState('');
  const pictureInput = useRef<HTMLInputElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const brushRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { pen } = opts;
  const named = (name: string) => ({ 'aria-label': name, 'data-tip': name });
  useEffect(() => { void loadBrushes(); }, []);   // the brush library comes when the tab first opens
  useEffect(() => { if (opts.onSheet) return undefined; setInkTool({ tab: true }); return () => setInkTool({ tab: false }); }, [opts.onSheet]);
  const tool = useInkTool();
  const [lining, setLining] = useState(false);   // VISUAL 5.3: Line Up's six edges stand open until she presses it again
  const can = (act: string) => ` ${tool.picked} `.includes(` ${act} `);
  const [three, setThree] = useState<string[][] | null>(null);   // the five sets on offer, until she shuts them; never saved
  const [out, setOut] = useState(exportSitting);
  const setExport = (next: Partial<typeof exportSitting>) => { exportSitting = { ...exportSitting, ...next }; setOut(exportSitting); };
  // CHOOSING A COLOR OR A BRUSH PUTS THE ERASER DOWN (walk 6, the first minute): she pressed a color after rubbing out, and her next line rubbed out instead
  const draw = () => { if (opts.eraserArmed) opts.onToggleEraser(); };
  // VISUAL 1b.3: choosing anything to draw with puts Select down; taking Select up puts the eraser down
  const pick = (next: Partial<InkPen>) => { setInkTool({ select: false }); opts.onPick(next); };
  // VISUAL 2.4: another ink or size keeps the shape in hand; taking up a brush, the eraser or Select puts it down, and a shape puts the eraser and Select down
  const takeForm = (form: StrokeShapeKind) => {
    if (tool.form === form) { setInkTool({ form: null }); return; }
    if (opts.eraserArmed) opts.onToggleEraser();
    setInkTool({ form, select: false });
  };
  const forms = SHAPE_KINDS.map((kind) => (
    <button key={kind} type="button" className="mode-tbtn wz-ink-form wz-ink-glyph" data-form={kind} aria-pressed={tool.form === kind} data-on={tool.form === kind ? 'true' : 'false'} {...named(t(FORM_TERM[kind]))} onClick={() => takeForm(kind)}>
      {SHAPE_ICONS[kind]}
    </button>
  ));
  // VISUAL 2.2 - FRAMES: a screen shape in hand draws frames of it, Cut parts them; pressing the one in hand puts it down
  const hold = (form: 'frame' | 'cut', screen: ScreenShape = tool.screen) => {
    if (tool.form === form && (form === 'cut' || tool.screen === screen)) { setInkTool({ form: null }); return; }
    if (opts.eraserArmed) opts.onToggleEraser();
    setInkTool({ form, screen, select: false });
  };
  const framing = tool.form === 'frame' || tool.form === 'cut';
  const held = (key: string, on: boolean, name: string, icon: React.ReactNode, press: () => void, data: Record<string, string>) => (
    <button key={key} type="button" className="mode-tbtn wz-ink-form wz-ink-glyph" {...data} aria-pressed={on} data-on={on ? 'true' : 'false'} {...named(name)} onClick={press}>{icon}</button>
  );
  const cutButton = held('cut', tool.form === 'cut', t('inkFrameCut'), CUT_ICON, () => hold('cut'), { 'data-form': 'cut' });
  // VISUAL 2.3 - LETTERING: a kind in hand, a drag places one and its words open; pressing the one in hand puts it down. Upright stays as she left it.
  const takeLetter = (kind: LetterKind) => {
    if (tool.form === 'letter' && !(tool.along && opts.names) && tool.letter === kind) { setInkTool({ form: null }); return; }
    if (opts.eraserArmed) opts.onToggleEraser();
    setInkTool({ form: 'letter', letter: kind, along: false, select: false });
  };
  const takeAlong = () => {
    if (tool.form === 'letter' && tool.along) { setInkTool({ form: null }); return; }
    if (opts.eraserArmed) opts.onToggleEraser();
    setInkTool({ form: 'letter', letter: 'text', along: true, select: false });
  };
  const naming = !!opts.names && tool.along;   // a name along a line is armed only on a map's drawing; elsewhere the same choice is plain Text
  const letters = LETTER_KINDS.map((kind) => held(kind, tool.form === 'letter' && !naming && tool.letter === kind, t(LETTER_TERM[kind]), LETTER_ICONS[kind], () => takeLetter(kind), { 'data-letter': kind }));
  const alongChip = opts.names ? held('along', tool.form === 'letter' && naming, t('inkLetterAlong'), ALONG_ICON, takeAlong, { 'data-letter': 'along' }) : null;
  const dark = darkSheetInk(opts.sheet?.() ?? null);
  const chip = (ink: StrokeInk) => (dark && ink === INKS[0] ? dark : `var(--ink-${ink})`);   // the chip and the stroke never disagree
  const list = brushList(pen.tip, recent);

  // each brush keeps its own size and see-through while she is here: the one in her hand is remembered as she leaves it, and the one she picks comes back as she left it
  const pickTip = (tip: StrokeTip) => {
    draw();
    setInkTool({ form: null });
    if (tip === pen.tip) { setInkTool({ select: false }); set({ recent: brushList(tip, list) }); return; }
    const mine: BrushSet = { nib: pen.nib, size: pen.size, alpha: pen.alpha };
    const theirs: BrushSet = byTip[tip] ?? { nib: pen.nib, size: undefined, alpha: undefined };
    set({ recent: brushList(tip, list), byTip: { ...byTip, [pen.tip]: mine } });
    pick({ tip, nib: theirs.nib, size: theirs.size, alpha: theirs.alpha });
  };
  const width = pen.size ?? nibWidth(pen.tip, pen.nib);
  const smaller = [...SIZE_STEPS].reverse().find((v) => v < width - 0.001);
  const larger = SIZE_STEPS.find((v) => v > width + 0.001);
  const setSize = (v: number) => pick({ size: tenth(v) });
  const clear = Math.round((1 - (pen.alpha ?? 1)) * 100);   // how see-through, in percent
  const pickInk = (ink: StrokeInk) => { draw(); pick({ ink, hex: undefined }); };
  const pickHex = (value: string) => {
    if (!isHexColour(value)) return;
    const own = value.toUpperCase();
    set({ lastHex: own });
    draw();
    pick({ hex: own });
  };
  // MINE (Nick, Dec 21): kept with the Project, or the Shelf for a Page without one (store/inkSwatchHome.ts); the built-in rows are the same everywhere and kept nowhere
  const entry = opts.swatchEntry;
  const home = entry ? swatchHomeOf(entry.entryId, entry.boxId) : null;
  const mineAll = row === 'colour' && home ? homeSwatches(home) : [];
  const mine = live(mineAll);
  const full = atCap(mineAll);
  const keep = (value: string) => {
    if (!home || !isHexColour(value)) return;
    const next = addSwatch(mineAll, value, generateId(), new Date().toISOString());
    if (next !== mineAll && setHomeSwatches(home, next)) setTick((n) => n + 1);
  };
  const hexChip = (value: string, key: string, label: string) => (
    <button key={key} type="button" role="radio" className={`mode-swatch wz-ink-chip${pen.hex === value ? ' active' : ''}`} style={{ background: value }} aria-checked={pen.hex === value} data-chip={value} {...named(label)} onClick={() => pickHex(value)} />
  );
  // THREE COLORS (STUDIO's Color Roll): her list with a set of the roll put in it; the same list when there is no room or she has all three
  const withThree = (set: string[]) => set.reduce((list, c) => addSwatch(list, c, generateId(), new Date().toISOString()), mineAll);
  const addThree = (set: string[]) => { const next = withThree(set); if (home && next !== mineAll && setHomeSwatches(home, next)) setTick((n) => n + 1); };
  const heldMine = mine.find((s) => !!pen.hex && pen.hex === s.hex);
  const others = home && bring ? otherHomesWithSwatches(home) : [];
  const picked = bring && bring.from !== null ? others[bring.from] : null;
  const bringThese = (ids: string[] | null) => {
    if (!home || !picked) return;
    const made = bringIn(mineAll, picked.list, ids, generateId, new Date().toISOString());
    if (made.added > 0 && setHomeSwatches(home, made.list)) setTick((n) => n + 1);
    setBring(null);
  };

  // the short list closes on a press anywhere else
  useEffect(() => {
    if (!brushes) return;
    const away = (e: PointerEvent) => { if (!lineRef.current?.contains(e.target as Node)) setBrushes(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [brushes]);
  // Esc closes the list first and stops there: the drawer only closes on an Esc nothing inside handled (Sliver.tsx)
  const onEsc = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || (!brushes && !custom && !bring && !three)) return;
    e.preventDefault();
    if (brushes) { setBrushes(false); brushRef.current?.focus(); } else if (bring) setBring(null); else if (three) setThree(null); else setCustom(false);
  };

  // a row of her face's four open: the Studio folds away with the others
  const studioOpen = studio && !(row && DAILY.includes(row));
  const rowButton = (r: (typeof ROWS)[number]) => (
    // FRAMES OPENS WITH THE PLAIN RECTANGLE IN HAND, so a drag makes a panel (the walk; Fable, Dec 25, 3:29); the pen takes over the moment she picks it
    <button key={r.id} type="button" className="wz-ink-row" data-ink-row={r.id} aria-expanded={row === r.id} onClick={() => { set({ row: row === r.id ? null : r.id }); if (r.id === 'frames' && row !== r.id && !framing) hold('frame', 'free'); }}>
      {r.icon}
      <span className="wz-ink-row-word">{t(r.term)}</span>
      <Arrow open={row === r.id} />
    </button>
  );

  return (
    <div className="wz-ink-tab" ref={rootRef} onKeyDown={onEsc}>
      <InkTip root={rootRef} />
      <div className="wz-ink-face">
        <div className="wz-ink-face-line wz-ink-face-line--brush" ref={lineRef}>
          <button
            ref={brushRef}
            type="button"
            className="mode-tbtn wz-ink-brush"
            aria-expanded={brushes}
            {...named(`${t('inkBrush')}: ${t(TIP_TERM[pen.tip])}`)}
            data-brush={pen.tip}
            onClick={() => setBrushes((v) => !v)}
          >
            {TIP_ICONS[pen.tip]}
            <Arrow open={brushes} />
          </button>
          <span className="wz-ink-size" role="group" aria-label={t('inkNib')}>
            <button type="button" className="mode-tbtn wz-ink-size-down" {...named(t('inkSizeSmaller'))} disabled={smaller === undefined} onClick={() => setSize(smaller!)}>&minus;</button>
            <span className="wz-ink-size-value" data-size={shown(width)} aria-live="polite">{shown(width)} pt</span>
            <button type="button" className="mode-tbtn wz-ink-size-up" {...named(t('inkSizeLarger'))} disabled={larger === undefined} onClick={() => setSize(larger!)}>+</button>
          </span>
          {/* Undo and Redo stand with what she draws with (piece N): the drawing's own steps, the same as the arrows on the page, and here only once there is a step to take or put back */}
          {(tool.canUndo || tool.canRedo) && (
            <span className="wz-ink-turns">
              {(['undo', 'redo'] as const).map((way) => (
                <button key={way} type="button" className="mode-tbtn wz-ink-turn wz-ink-glyph" data-turn={way} disabled={way === 'undo' ? !tool.canUndo : !tool.canRedo} {...named(t(way === 'undo' ? 'inkUndoStroke' : 'inkRedoStroke'))} onClick={() => inkDrawing()?.turn(way)}>
                  {TURN_ICONS[way]}
                </button>
              ))}
            </span>
          )}
          {brushes && (
            <div className="wz-ink-recent" role="radiogroup" aria-label={t('inkBrush')}>
              {list.map((tip) => (
                <button key={tip} type="button" role="radio" className="wz-ink-recent-item" aria-checked={pen.tip === tip} data-recent-tip={tip} {...named(t(TIP_TERM[tip]))}
                  onClick={() => { pickTip(tip); setBrushes(false); brushRef.current?.focus(); }}>
                  {TIP_ICONS[tip]}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="wz-ink-face-line wz-ink-face-line--ink">
          <div className="wz-sliver-inks" role="radiogroup" aria-label={t('railInk')}>
            {INKS.map((ink) => (
              <button
                key={ink}
                type="button"
                role="radio"
                /* The swatch paints from the THEME TOKEN, never a literal — the same var() the renderer resolves, so the chip and the stroke can never disagree about what "oxblood" means. */
                className={`mode-swatch wz-ink-swatch${!pen.hex && pen.ink === ink ? ' active' : ''}`}
                style={{ background: chip(ink) }}
                aria-checked={!pen.hex && pen.ink === ink}
                {...named(t(INK_TERM[ink]))}
                onClick={() => pickInk(ink)}
              />
            ))}
            {/* her last colour; before she has one it opens the picker in Studio */}
            <button
              type="button"
              role="radio"
              className={`mode-swatch wz-ink-last${pen.hex && pen.hex === lastHex ? ' active' : ''}`}
              style={lastHex ? { background: lastHex } : undefined}
              data-last={lastHex ?? ''}
              aria-checked={!!pen.hex && pen.hex === lastHex}
              {...named(lastHex ? `${t('inkLastColour')} ${lastHex}` : t('inkLastColour'))}
              onClick={() => { if (lastHex) { draw(); pick({ hex: lastHex }); } else { set({ studio: true, row: 'colour' }); setCustom(true); } }}
            />
            {/* the eraser is a real two-state toggle and tip-agnostic: it erases whatever tip laid the ink [Sliver §15] */}
            <button
              type="button"
              className="mode-tbtn wz-ink-eraser"
              aria-pressed={opts.eraserArmed}
              data-on={opts.eraserArmed ? 'true' : 'false'}
              {...named(t('inkEraser'))}
              onClick={() => { setInkTool({ select: false, form: null }); opts.onToggleEraser(); }}
            >
              {ERASER_ICON}
            </button>
            <button
              type="button"
              className="mode-tbtn wz-ink-select"
              aria-pressed={tool.select}
              data-on={tool.select ? 'true' : 'false'}
              {...named(t('inkSelect'))}
              onClick={() => { if (!tool.select && opts.eraserArmed) opts.onToggleEraser(); setInkTool({ select: !tool.select, form: null }); }}
            >
              {SELECT_ICON}
            </button>
          </div>
        </div>
        {tool.select && (
          <div className="wz-ink-face-line wz-ink-shapes">
            <div className="wz-ink-catch" role="radiogroup" aria-label={t('inkSelect')}>
              {SHAPES.map((s) => (
                <button key={s.id} type="button" role="radio" className="mode-tbtn wz-ink-shape wz-ink-glyph" data-shape={s.id} aria-checked={tool.shape === s.id} data-on={tool.shape === s.id ? 'true' : 'false'} {...named(t(s.term))} onClick={() => setInkTool({ shape: s.id })}>
                  {CATCH_ICONS[s.id]}
                </button>
              ))}
            </div>
            <span className="wz-ink-sep" aria-hidden="true" />
            {ACTS.map((a) => {
              // Group reads Take Apart while what she holds is one group
              const id = a.id === 'group' && can('ungroup') ? 'ungroup' as const : a.id;
              return (
                <button key={a.id} type="button" className="mode-tbtn wz-ink-act wz-ink-glyph" data-act={id} disabled={!can(id)} aria-expanded={id === 'line' ? lining && can('line') : undefined} {...named(t(id === 'ungroup' ? 'inkUngroup' : a.term))}
                  onClick={() => { if (id === 'line') setLining((v) => !v); else inkDrawing()?.arrange(id); }}>
                  {ARRANGE_ICONS[id]}
                </button>
              );
            })}
          </div>
        )}
        {tool.select && lining && can('line') && (
          <div className="wz-ink-face-line wz-ink-lineup" role="group" aria-label={t('inkLineUp')}>
            {EDGES.map((e) => (
              <button key={e.id} type="button" className="mode-tbtn wz-ink-act wz-ink-glyph" data-act={e.id} {...named(t(e.term))} onClick={() => inkDrawing()?.arrange(e.id)}>
                {ARRANGE_ICONS[e.id]}
              </button>
            ))}
          </div>
        )}
        {tool.form && !framing && tool.form !== 'letter' && (
          <div className="wz-ink-face-line wz-ink-forms" role="group" aria-label={t('inkRowShapes')}>{forms}</div>
        )}
        {tool.form === 'letter' && opts.lettering && (
          <div className="wz-ink-face-line wz-ink-forms" role="group" aria-label={t('inkRowLettering')}>{letters}{alongChip}</div>
        )}
        {framing && opts.onSheet && (
          <div className="wz-ink-face-line wz-ink-forms" role="group" aria-label={t('inkRowFrames')}>
            {held('frame', tool.form === 'frame', t('inkFrameDraw'), SHAPE_ICONS.frame, () => hold('frame'), { 'data-form': 'frame' })}
            {cutButton}
          </div>
        )}
      </div>

      {/* the rows she draws with (piece N): they open without the Studio, and while one is open the others fold away */}
      <div className="wz-ink-daily">
        {DAILY.flatMap((id) => rows.filter((r) => r.id === id && (row === null || r.id === row))).map(rowButton)}

        {row === 'shapes' && (
          <div className="wz-ink-row-body" data-ink-row-body="shapes">
            <div className="wz-ink-forms" role="group" aria-label={t('inkRowShapes')}>{forms}</div>
          </div>
        )}

        {row === 'frames' && opts.onSheet && (
          <div className="wz-ink-row-body" data-ink-row-body="frames">
            <div className="wz-ink-forms wz-frame-screens" role="group" aria-label={t('inkRowFrames')}>
              {SCREEN_SHAPES.map((s) => held(s.id, tool.form === 'frame' && tool.screen === s.id, s.ratio ? s.id : t('inkFrameFree'), SCREEN_ICONS[s.id], () => { if (!(tool.form === 'frame' && tool.screen === s.id)) hold('frame', s.id); }, { 'data-screen': s.id }))}
            </div>
            <div className="wz-ink-forms">{cutButton}</div>
            <div className="wz-ink-group">{t('inkFrameGutter')}</div>
            <div className="wz-ink-forms" role="radiogroup" aria-label={t('inkFrameGutter')}>
              {GUTTERS.map((g) => (
                <button key={g} type="button" role="radio" className="mode-tbtn wz-frame-gutter wz-ink-glyph" data-gutter={g} aria-checked={tool.gutter === g} data-on={tool.gutter === g ? 'true' : 'false'} {...named(t(GUTTER_TERM[g]))} onClick={() => setInkTool({ gutter: g })}>
                  {GUTTER_ICONS[g]}
                </button>
              ))}
            </div>
          </div>
        )}

        {row === 'lettering' && opts.lettering && (
          <div className="wz-ink-row-body" data-ink-row-body="lettering">
            <div className="wz-ink-forms" role="group" aria-label={t('inkRowLettering')}>{letters}</div>
            <div className="wz-ink-forms">
              {alongChip}
              {held('upright', tool.upright, t('inkLetterUpright'), UPRIGHT_ICON, () => setInkTool({ upright: !tool.upright }), { 'data-upright': '' })}
            </div>
          </div>
        )}

        {row === 'guides' && opts.onSheet && (
          <div className="wz-ink-row-body" data-ink-row-body="guides">
            <div className="wz-ink-forms" role="group" aria-label={t('inkRowGuides')}>
              {held('ruler', !!guides.set.ruler, t('inkGuideRuler'), GUIDE_ICONS.ruler, turnRuler, { 'data-guide-act': 'ruler' })}
              {held('mirror', guides.set.mirror, t('inkGuideMirror'), GUIDE_ICONS.mirror, () => setGuides({ mirror: !guides.set.mirror }), { 'data-guide-act': 'mirror' })}
              <button type="button" className="mode-tbtn wz-ink-form wz-ink-glyph" data-guide-act="ghost" aria-pressed={guides.set.ghost} data-on={guides.set.ghost ? 'true' : 'false'} disabled={!guides.before} {...named(t('inkGuideGhost'))} onClick={() => setGuides({ ghost: !guides.set.ghost })}>{GUIDE_ICONS.ghost}</button>
            </div>
            <div className="wz-ink-forms" role="group" aria-label={t('inkGuideGrid')}>
              {GRIDS.map((g) => held(g.id, guides.set.grid === g.id, t(g.term), GUIDE_ICONS[g.id], () => setGuides({ grid: guides.set.grid === g.id ? null : g.id }), { 'data-guide-act': g.id }))}
            </div>
            {guides.set.grid && (
              <div className="wz-ink-forms" role="group" aria-label={t('inkGuideGrid')}>
                <button type="button" className="mode-tbtn wz-ink-form" data-guide-act="smaller" {...named(t('inkGuideSmaller'))} disabled={CELLS.indexOf(guides.set.cell) <= 0} onClick={() => setGuides({ cell: CELLS[CELLS.indexOf(guides.set.cell) - 1] })}>&minus;</button>
                <button type="button" className="mode-tbtn wz-ink-form" data-guide-act="larger" {...named(t('inkGuideLarger'))} disabled={CELLS.indexOf(guides.set.cell) >= CELLS.length - 1} onClick={() => setGuides({ cell: CELLS[CELLS.indexOf(guides.set.cell) + 1] })}>+</button>
                {held('snap', guides.set.snap, t('inkGuideSnap'), GUIDE_ICONS.snap, () => setGuides({ snap: !guides.set.snap }), { 'data-guide-act': 'snap' })}
              </div>
            )}
            <div className="wz-ink-forms" role="group" aria-label={t('inkGuidePerspective')}>
              {POINTS.map((p) => held(`p${p.n}`, guides.set.points.length === p.n, t(p.term), GUIDE_ICONS[`p${p.n}` as 'p1'], () => turnPoints(p.n), { 'data-guide-act': `p${p.n}` }))}
            </div>
          </div>
        )}
      </div>

      <button type="button" className="wz-ink-studio" aria-expanded={studioOpen} onClick={() => set({ studio: !studioOpen, row: null })}>
        <span className="wz-ink-studio-word">{t('inkStudio')}</span>
        <Arrow open={studioOpen} />
      </button>

      {studioOpen && (
        <div className="wz-ink-studio-body">
          {rows.filter((r) => !DAILY.includes(r.id) && (row === null || r.id === row)).map(rowButton)}

          {row === 'brushes' && (
            <div className="wz-ink-row-body" data-ink-row-body="brushes">
              <div className="wz-ink-tips" role="radiogroup" aria-label={t('inkTip')}>
                {BRUSH_GROUPS.map((group, i) => (
                  <div key={i} className="wz-ink-tip-group" role="group" aria-label={t(GROUP_TERM[i])}>
                    {group.map((tip) => (
                      <button key={tip} type="button" role="radio" className="mode-tbtn wz-ink-tip" data-tip-kind={tip} aria-checked={pen.tip === tip} data-on={pen.tip === tip ? 'true' : 'false'}
                        {...named(t(TIP_TERM[tip]))} onClick={() => pickTip(tip)}>
                        <BrushSample tip={tip} />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <label className="wz-ink-slide">
                <span className="wz-ink-slide-head"><span>{t('inkSize')}</span><span>{shown(width)} pt</span></span>
                <input type="range" className="wz-ink-size-slide" min={SIZE_MIN} max={SIZE_MAX} step={0.1} value={width} onChange={(e) => setSize(Number(e.target.value))} />
              </label>
              <div className="wz-ink-nibs" role="radiogroup" aria-label={t('inkNib')}>
                {NIBS.map((nib) => {
                  const on = pen.size === undefined && pen.nib === nib;
                  return (
                    <button key={nib} type="button" role="radio" className="mode-tbtn wz-ink-nib wz-ink-glyph" aria-checked={on} data-on={on ? 'true' : 'false'} {...named(t(NIB_TERM[nib]))} onClick={() => pick({ nib, size: undefined })}>
                      {NIB_ICONS[nib]}
                    </button>
                  );
                })}
              </div>
              <label className="wz-ink-slide">
                <span className="wz-ink-slide-head"><span>{t('inkSeeThrough')}</span><span>{clear}%</span></span>
                <input type="range" className="wz-ink-clear-slide" min={0} max={90} step={5} value={clear} onChange={(e) => { const c = Number(e.target.value); pick({ alpha: c ? (100 - c) / 100 : undefined }); }} />
              </label>
            </div>
          )}

          {row === 'sheets' && opts.onNewSheet && (
            <div className="wz-ink-row-body" data-ink-row-body="sheets">
              <div className="wz-ink-forms" role="group" aria-label={t('inkRowSheets')}>
                {SHEET_SHAPES.map((s) => (
                  <button key={s} type="button" className="mode-tbtn wz-sheet-new wz-ink-glyph" data-sheet={s} {...named(t(SHEET_WORD[s]))} onClick={() => opts.onNewSheet?.(s)}>{SHEET_ICONS[s]}</button>
                ))}
              </div>
            </div>
          )}

          {row === 'colour' && (
            <div className="wz-ink-row-body" data-ink-row-body="colour">
              <div className="wz-ink-colours" role="radiogroup" aria-label={t('inkRowColour')}>
                {INKS.map((ink) => (
                  <button key={ink} type="button" role="radio" className="wz-ink-colour" aria-checked={!pen.hex && pen.ink === ink} aria-label={t(INK_TERM[ink])} onClick={() => pickInk(ink)}>
                    <span className="wz-ink-colour-dot" style={{ background: chip(ink) }} aria-hidden="true" />
                    <span>{t(INK_TERM[ink])}</span>
                  </button>
                ))}
              </div>
              <div className="wz-ink-group">{t('inkPalette')}</div>
              <div className="wz-ink-chips" role="radiogroup" aria-label={t('inkPalette')} data-ink-chips="palette">{PALETTE.map((c) => hexChip(c, c, c))}</div>
              <div className="wz-ink-group">{t('inkGreys')}</div>
              <div className="wz-ink-chips" role="radiogroup" aria-label={t('inkGreys')} data-ink-chips="greys">{GREYS.map((c) => hexChip(c, c, c))}</div>
              {home && (
                <>
                  <div className="wz-ink-group">{t('inkMine')}</div>
                  <div className="wz-ink-chips" role="radiogroup" aria-label={t('inkMine')} data-ink-chips="mine">
                    {mine.map((sw) => hexChip(sw.hex, sw.id, sw.name ? `${sw.name} ${sw.hex}` : sw.hex))}
                  </div>
                  {/* two worded doors under Mine, in the button style "+ Custom..." wore (Fable, Dec 21, 5:49 pm): at 24 the first is off and its words stand beside it */}
                  <div className="wz-ink-doors" data-mine-doors="">
                    <button type="button" className="reorg-colour-customize" data-mine-add="" disabled={full} onClick={() => { setHex(pen.hex ?? lastHex ?? '#'); setBring(null); setCustom(true); }}>{t('inkMineAdd')}</button>
                    <button type="button" className="reorg-colour-customize" data-mine-bring="" aria-expanded={bring !== null} onClick={() => { if (bring === null) setCustom(false); setBring(bring === null ? { from: null, picked: [] } : null); }}>{t('inkMineBring')}</button>
                    <button type="button" className="mode-tbtn wz-ink-glyph wz-ink-die" data-mine-three="" aria-expanded={three !== null} {...named(t('inkThree'))} onClick={() => { setBring(null); setCustom(false); setThree(rollColors()); }}>{DIE_ICON}</button>
                    <input ref={pictureInput} type="file" accept="image/png,image/jpeg,image/webp" hidden data-mine-picture-file="" onChange={async (e) => {
                      const file = e.target.files?.[0] ?? null;
                      e.target.value = '';
                      if (!file) return;
                      if (await pictureKind(file)) { setPictureLine(''); setPicture({ file }); } else setPictureLine(t('inkPictureOnly'));
                    }} />
                    {full && <span className="wz-ink-note" role="status" data-mine-full="">{t('inkMineFull')}</span>}
                  </div>
                  {three && (
                    <div className="wz-ink-three" role="group" aria-label={t('inkThree')} data-mine-three-panel="">
                      {three.map((set, i) => (
                        <button key={i} type="button" className="wz-ink-three-set" data-three-set={set.join(' ')} disabled={withThree(set) === mineAll} {...named(`${t('inkThreeAdd')} ${set.join(', ')}`)} onClick={() => addThree(set)}>
                          {set.map((c) => <span key={c} style={{ background: c }} aria-hidden="true" />)}
                        </button>
                      ))}
                      <button type="button" className="mode-tbtn wz-ink-three-shut" data-three-shut="" {...named(t('boardPopupClose'))} onClick={() => setThree(null)}>&times;</button>
                    </div>
                  )}
                  {heldMine && (
                    <button type="button" className="mode-tbtn wz-ink-mine-remove" data-mine-remove="" onClick={() => { if (setHomeSwatches(home, removeSwatch(mineAll, heldMine.id, new Date().toISOString()))) setTick((n) => n + 1); }}>{t('inkMineRemove')}</button>
                  )}
                  {picture && <PictureSwatch home={home} source={picture} onClose={() => setPicture(null)} onKept={() => setTick((k) => k + 1)} />}
                </>
              )}
              {/* any colour: the custom row of the reorg picker (reorg/ColourPicker.tsx) - the same field, preview, words and rule: any colour, no warning, no refusal. With a home, "New Swatch" under Mine opens it */}
              {!custom
                ? (home ? null : <button type="button" className="reorg-colour-customize wz-ink-custom-open" data-colour-custom="" onClick={() => { setHex(pen.hex ?? lastHex ?? '#'); setCustom(true); }}>{t('reorgColourCustom')}</button>)
                : (
                  <div className="reorg-colour-custom wz-ink-custom" data-colour-custom-row="">
                    <input className="reorg-colour-hex" data-colour-hex="" aria-label={t('reorgColourHex')} value={hex} maxLength={8} autoFocus onFocus={(e) => e.target.select()}
                      onChange={(e) => setHex(asCode(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); pickHex(hex); } }} />
                    <span className="reorg-colour-preview" data-colour-preview="" aria-hidden="true"
                      style={isHexColour(hex) ? ({ ...customVars(hex.toUpperCase()), background: hex, color: inkOn(hex.toUpperCase()) } as React.CSSProperties) : undefined}>Aa</span>
                    <button type="button" className="reorg-colour-use" data-colour-use="" disabled={!isHexColour(hex)} onClick={() => pickHex(hex)}>{t('reorgColourUse')}</button>
                    {home && <button type="button" className="reorg-colour-use" data-colour-keep="" disabled={!isHexColour(hex) || full} onClick={() => { keep(hex.toUpperCase()); pickHex(hex); }}>{t('inkMineKeep')}</button>}
                    {home && <button type="button" className="reorg-colour-use" data-mine-picture="" onClick={() => pictureInput.current?.click()}>{t('inkPictureFrom')}</button>}
                    {home && pictureLine && <span className="wz-ink-note" role="status" data-mine-picture-line="">{pictureLine}</span>}
                  </div>
                )}
              {home && bring !== null && (
                  <div className="wz-ink-bring" data-mine-bring-panel="">
                    {others.length === 0 && <div className="wz-ink-note" role="status">{t('inkMineNone')}</div>}
                    {others.length > 0 && !picked && others.map((o, i) => (
                      <button key={o.home.kind === 'project' ? o.home.id : 'shelf'} type="button" className="wz-ink-colour" data-bring-home={o.home.kind} onClick={() => setBring({ from: i, picked: [] })}>
                        <span>{o.title ?? t('drawerPlaceShelf')}</span><span>{o.list.length}</span>
                      </button>
                    ))}
                    {picked && bring && (
                      <>
                        <div className="wz-ink-chips" role="group" aria-label={picked.title ?? t('drawerPlaceShelf')} data-ink-chips="bring">
                          {picked.list.map((sw) => {
                            const on = bring.picked.includes(sw.id);
                            return <button key={sw.id} type="button" className={`mode-swatch wz-ink-chip${on ? ' active' : ''}`} style={{ background: sw.hex }} aria-pressed={on} data-bring-chip={sw.hex} {...named(sw.name ? `${sw.name} ${sw.hex}` : sw.hex)} onClick={() => setBring({ from: bring.from, picked: on ? bring.picked.filter((x) => x !== sw.id) : [...bring.picked, sw.id] })} />;
                          })}
                        </div>
                        <div className="wz-ink-custom">
                          <button type="button" className="reorg-colour-use" data-bring-all="" onClick={() => bringThese(null)}>{t('inkMineBringAll')}</button>
                          <button type="button" className="reorg-colour-use" data-bring-these="" disabled={bring.picked.length === 0} onClick={() => bringThese(bring.picked)}>{t('inkMineBringThese')}</button>
                        </div>
                      </>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* one quiet door at the foot (Nick, "as drawn"): the Board is the drawing room. It folds away with the rows */}
          {row === null && opts.onDrawOnBoard && (
            <button type="button" className="wz-ink-door" onClick={opts.onDrawOnBoard}>
              <span>{t('inkDrawOnBoard')}</span><span aria-hidden="true">&rarr;</span>
            </button>
          )}
        </div>
      )}

      {/* VISUAL 2.7: Export at the tab's foot (ink-tab-plan): this drawing, or what Select holds. Nothing drawn, nothing offered: the tab shows no resting control */}
      {tool.drawn && <div className="wz-ink-foot">
        <button type="button" className="wz-ink-export" aria-expanded={out.open} onClick={() => setExport({ open: !out.open })}>
          <span className="wz-ink-row-word">{t('inkExport')}</span>
          <Arrow open={out.open} />
        </button>
        {out.open && (
          <div className="wz-ink-export-body">
            <div className="wz-ink-papers" role="radiogroup" aria-label={t('inkExport')}>
              {PAPERS.map((p) => (
                <button key={p.id} type="button" role="radio" className="mode-tbtn wz-ink-paper-choice" data-paper={p.id} aria-checked={out.paper === p.id} data-on={out.paper === p.id ? 'true' : 'false'} onClick={() => setExport({ paper: p.id })}>
                  {t(p.term)}
                </button>
              ))}
            </div>
            {tool.textured && <p className="wz-ink-note" data-svg-pictures="">{t('inkSvgPictures')}</p>}
            <div className="wz-ink-export-kinds">
              {KINDS.map((k) => (
                <button key={k.id} type="button" className="mode-tbtn wz-ink-export-kind" data-kind={k.id} onClick={() => send(out.paper, k.id)}>{t(k.term)}</button>
              ))}
            </div>
          </div>
        )}
      </div>}
    </div>
  );
}
