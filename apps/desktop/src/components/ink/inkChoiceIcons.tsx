import type { LetterKind, SheetShape, StrokeNib, StrokeShapeKind } from '../../types';
import type { ArrangeAct } from '../../store/inkArrange';
import type { Gutter, ScreenShape } from '../../store/inkFrame';
import type { SelectShape } from './inkTool';

// THE INK TAB'S CHOICES AS PICTURES (Nick, Dec 4: "menu items should only be text when there's a good reason that a word will communicate the item better than a simple icon would"). Drawn like the tips
// (inkIcons.tsx): 16x16, currentColor, strokes. A file of their own so that only the Ink tab, loaded on demand, carries them. Each button names itself (aria-label, and the pop-up in InkTip.tsx).

const mark = (children: React.ReactNode, width = 16) => (
  <svg viewBox={`0 0 ${width} 16`} width={width} height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
);
const DASH = '2.2 2';

export const SHAPE_ICONS: Record<StrokeShapeKind, React.ReactNode> = {
  line: mark(<path d="M3 13 13 3" />),
  arrow: mark(<path d="M3 13 13 3M7 3h6v6" />),
  box: mark(<path d="M2.5 3.5h11v9h-11z" />),
  circle: mark(<circle cx="8" cy="8" r="5.5" />),
  // a frame being laid on a sheet: its four corners
  frame: mark(<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />),
};

export const CUT_ICON: React.ReactNode = mark(<><circle cx="4" cy="4.2" r="1.8" /><circle cx="4" cy="11.8" r="1.8" /><path d="M5.5 5.3 13.5 11.5M5.5 10.7 13.5 4.5" /></>);

// each screen shape at its own proportions, wide enough that 4:3, 16:9 and 2.39:1 read apart
export const SCREEN_ICONS: Record<ScreenShape, React.ReactNode> = {
  free: mark(<path d="M3 3.5h16v9H3z" strokeDasharray={DASH} />, 22),
  '4:3': mark(<path d="M4.3 3h13.4v10H4.3z" />, 22),
  '16:9': mark(<path d="M2.1 3h17.8v10H2.1z" />, 22),
  '2.39:1': mark(<path d="M1 4.2h20v7.6H1z" />, 22),
  '9:16': mark(<path d="M7.8 2h6.4v12H7.8z" />, 22),
};

// two panels and the room between them
export const GUTTER_ICONS: Record<Gutter, React.ReactNode> = {
  narrow: mark(<path d="M2 3h5.5v10H2zM8.5 3H14v10H8.5z" />),
  medium: mark(<path d="M2 3h4.5v10H2zM9.5 3H14v10H9.5z" />),
  wide: mark(<path d="M2 3h3v10H2zM11 3h3v10h-3z" />),
};

export const LETTER_ICONS: Record<LetterKind, React.ReactNode> = {
  text: mark(<path d="M3.5 5V3h9v2M8 3v10M6 13h4" />),
  speech: mark(<path d="M8 2.5c3.4 0 6 1.9 6 4.4s-2.6 4.4-6 4.4c-.6 0-1.1 0-1.600-.2L3.2 13.8l1-3.2C2.8 9.8 2 8.4 2 6.9c0-2.500 2.600-4.400 6-4.400z" />),
  thought: mark(<><path d="M5 10.500a2.600 2.600 0 0 1-.6-5.100A3 3 0 0 1 9 3.200a2.700 2.700 0 0 1 4.200 2.500 2.500 2.500 0 0 1-1 4.700 2.800 2.800 0 0 1-3.800.6 2.600 2.600 0 0 1-3.400-.5z" /><circle cx="3.6" cy="12.6" r="1" /><circle cx="1.8" cy="14.6" r=".5" /></>),
  caption: mark(<path d="M2 4h12v8H2zM4.500 7h7M4.500 9.500h4.500" />),
  sound: mark(<path d="M8 1.5 9.6 5l3.9-1.6-1.6 3.4L15 8.6l-3.5 1.2 1.3 3.9-3.6-2L7.4 15 6.2 11.3 2.5 12.8l1.7-3.4L1 7.6l3.8-1L3.6 3l3.4 1.9z" />),
  label: mark(<><path d="M2.500 2.500H8l5.500 5.500L8 13.500 2.500 8z" /><circle cx="5.2" cy="5.2" r=".9" /></>),
};

// lettering that stands in a column: the writer's own mark for vertical text, a T beside a downward arrow
/** a name along a line: the line, and three letters' stems standing on it (MAPS) */
export const ALONG_ICON: React.ReactNode = mark(<path d="M1.5 12.5c3.5-4 9.5-4 13 0M3.6 8.6 2.4 5.2M8 7.4V3.6M12.4 8.6l1.2-3.4" />);
export const UPRIGHT_ICON: React.ReactNode = mark(<path d="M2 3.500h7M5.500 3.500v9.500M12.500 3v10M10.500 11l2 2.500 2-2.500" />);

// VISUAL 5.3: what Select does with what it caught. A filled square is the one that moved; the long stroke of a Line Up icon is the edge they are brought to
const solid = { fill: 'currentColor' } as const;
export const ARRANGE_ICONS: Record<ArrangeAct | 'line', React.ReactNode> = {
  turn: mark(<><path d="M12.800 8a4.800 4.800 0 1 1-1.500-3.500" /><path d="M11.800 1.600v3.100H8.700" /></>),
  flip: mark(<><path d="M8 1.800v12.400" strokeDasharray={DASH} /><path d="M6 4.200 2.200 11.500H6z" /><path d="M10 4.200l3.800 7.300H10z" {...solid} /></>),
  back: mark(<><path d="M6 6V2.500h7.500V10H10V6z" {...solid} /><path d="M2.500 6H10v7.500H2.500z" /></>),
  forward: mark(<><path d="M6 6H2.500v7.500H10V10" /><path d="M6 2.500h7.500V10H6z" {...solid} /></>),
  line: mark(<><path d="M2.200 1.800v12.400" /><path d="M4.500 3.500h9v3h-9zM4.500 9.500h5.500v3H4.500z" /></>),
  // Group: two things inside one dashed frame; Take Apart: the two, drawn away from each other
  group: mark(<><path d="M1.800 1.800h12.400v12.400H1.800z" strokeDasharray={DASH} /><path d="M4.500 4.500h4.500v4.500H4.500z" /><path d="M7 7h4.500v4.500H7z" {...solid} /></>),
  ungroup: mark(<><path d="M2 2h5v5H2z" /><path d="M9 9h5v5H9z" {...solid} /><path d="M10 6l3-3M13 6V3h-3M6 10l-3 3M3 10v3h3" /></>),
  left: mark(<><path d="M2.200 1.800v12.400" /><path d="M4.500 3.500h9v3h-9zM4.500 9.500h5.500v3H4.500z" /></>),
  center: mark(<><path d="M8 1.800v1.700M8 6.500v3M8 12.500v1.700" /><path d="M3.500 3.500h9v3h-9zM5.200 9.500h5.600v3H5.200z" /></>),
  right: mark(<><path d="M13.800 1.800v12.400" /><path d="M2.500 3.500h9v3h-9zM6 9.500h5.500v3H6z" /></>),
  top: mark(<><path d="M1.800 2.200h12.400" /><path d="M3.500 4.500h3v9h-3zM9.500 4.500h3V10h-3z" /></>),
  middle: mark(<><path d="M1.800 8h1.700M6.500 8h3M12.500 8h1.700" /><path d="M3.500 3.500h3v9h-3zM9.500 5.200h3v5.600h-3z" /></>),
  bottom: mark(<><path d="M1.800 13.800h12.400" /><path d="M3.500 2.500h3v9h-3zM9.500 6h3v5.500h-3z" /></>),
};

export const CATCH_ICONS: Record<SelectShape, React.ReactNode> = {
  box: mark(<path d="M2.500 3h11v10h-11z" strokeDasharray={DASH} />),
  loop: mark(<><ellipse cx="8.500" cy="6.500" rx="5.500" ry="4" strokeDasharray={DASH} /><path d="M4.800 9.500c-1.600 1.200-.4 2.2.2 2.800s.4 1.700-1 2.200" /></>),
};

const dot = (r: number) => mark(<circle cx="8" cy="8" r={r} fill="currentColor" stroke="none" />);
export const NIB_ICONS: Record<StrokeNib, React.ReactNode> = { fine: dot(1.4), regular: dot(2.8), broad: dot(4.6) };

export const SHEET_ICONS: Record<SheetShape, React.ReactNode> = {
  page: mark(<path d="M4 1.500h8v13H4z" />),
  frame: mark(<path d="M1.500 4h13v8h-13z" />),
  spread: mark(<path d="M1.500 3H8v10H1.500zM8 3h6.500v10H8z" />),
};
