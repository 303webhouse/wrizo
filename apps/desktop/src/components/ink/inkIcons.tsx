import { BrushSample } from './BrushSample';
import type { StrokeTip } from '../../types';

// ITEM 121 I4 — THE TIPS, as inline SVG (R8: the desk's glyphs are drawn, not
// typed — an emoji or a font glyph would wear whatever the OS decided today).
// 16x16, currentColor, stroke-only so they inherit the zone's own rest/chosen
// colours exactly like every other control here. Moved here from Sliver.tsx (VISUAL 1a.1): the drawer's grip mark and the INK tab (loaded on
// demand) both draw them.
export const TIP_ICONS: Record<StrokeTip, React.ReactNode> = {
  // A nib pen: barrel to a point, with the nib's slit.
  pen: (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M11.5 2.2 4.3 9.4 3 13l3.6-1.3 7.2-7.2z" strokeLinejoin="round" />
      <path d="M4.3 9.4 6.6 11.7" />
    </svg>
  ),
  // A pencil: the same barrel, but with the sharpened collar a pencil has.
  pencil: (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M11.2 2.5 3.9 9.8 2.7 13.3l3.5-1.2 7.3-7.3z" strokeLinejoin="round" />
      <path d="M9.6 4.1 11.9 6.4" />
      <path d="M2.7 13.3 5 11" />
    </svg>
  ),
  // A marker: a fat barrel with a chisel wedge — the shape the square cap makes.
  marker: (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M12.6 2.6 7.4 7.8l-2.6 1 -1 2.6 2.6-1 1-2.6 5.2-5.2z" strokeLinejoin="round" />
      <path d="M2.6 13.4 4.8 11.2" strokeLinecap="round" />
    </svg>
  ),
  // the library's eleven: a short stroke made with the brush itself (BrushSample.tsx)
  fineliner: <BrushSample tip="fineliner" w={18} h={16} />,
  brushpen: <BrushSample tip="brushpen" w={18} h={16} />,
  flat: <BrushSample tip="flat" w={18} h={16} />,
  wash: <BrushSample tip="wash" w={18} h={16} />,
  airbrush: <BrushSample tip="airbrush" w={18} h={16} />,
  charcoal: <BrushSample tip="charcoal" w={18} h={16} />,
  crayon: <BrushSample tip="crayon" w={18} h={16} />,
  dottone: <BrushSample tip="dottone" w={18} h={16} />,
  hatching: <BrushSample tip="hatching" w={18} h={16} />,
  broadnib: <BrushSample tip="broadnib" w={18} h={16} />,
  signpen: <BrushSample tip="signpen" w={18} h={16} />,
};

// Select: a dashed catch with a corner held.
export const SELECT_ICON: React.ReactNode = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M2.5 2.5h11v11h-11z" strokeDasharray="3 2" />
    <path d="M11.5 11.5h4v4h-4z" fill="currentColor" stroke="none" />
  </svg>
);

// The eraser, drawn like the tips (Fable, Nov 25: it was a typed character, U+2393, which some machines show as an empty box): a slanted block, its band, and the line it has rubbed.
export const ERASER_ICON: React.ReactNode = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M9.6 2.8 13.9 7.1 8.4 12.6H5.3L2.7 10z" strokeLinejoin="round" />
    <path d="M5.9 6.5 10.2 10.8" />
    <path d="M8.4 12.6h5.1" strokeLinecap="round" />
  </svg>
);
