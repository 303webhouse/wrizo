import type { ReactNode } from 'react';
import type { PinIcon } from './railSaved';

// A PIN'S ICONS (the Wrizors' round 5): quill, map, page, book, board, leaf, flag, bulb - and the pin itself, for the pin button on a list's row. One stroke weight; decorative (the button names itself).

const svg = (children: ReactNode, size: number, filled = false, ink = 'currentColor') => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? ink : 'none'} stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const SHAPES: Record<PinIcon, ReactNode> = {
  // the quill is its nib, so it is not taken for the leaf
  quill: <><path d="M12 3l6 9-3 6H9l-3-6z" /><path d="M12 3v8" /><circle cx="12" cy="12.5" r="1.5" /><path d="M9 21h6" /></>,
  map: <><path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z" /><path d="M9 4v14M15 6v14" /></>,
  page: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></>,
  book: <><path d="M6 4h12v16H6z" /><path d="M9 4v16M12 8h3" /></>,
  board: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM9 14h6v6H9z" /><path d="M10 7h4M7 10l3 4M17 10l-3 4" /></>,
  leaf: <><path d="M5 19C5 9 11 5 19 5c0 8-4 14-14 14z" /><path d="M5 19l8-8" /></>,
  flag: <><path d="M6 21V4" /><path d="M6 5h12l-3 4 3 4H6" /></>,
  bulb: <><path d="M9 15a5.5 5.5 0 1 1 6 0v2H9z" /><path d="M10 20h4" /></>,
};

/** `ink`: the glyph's own stroke, for a box that knows its ink (WORDS row 7: Arbor's night dim letters every dimmed hook's `color` in --text-hi, which turned a cream leaf on a pale pin). */
export function PinGlyph({ icon, size = 18, ink }: { icon: PinIcon; size?: number; ink?: string }) {
  return <span className="wz-pin-glyph" data-pin-icon={icon}>{svg(SHAPES[icon], size, false, ink)}</span>;
}

export function PinMark({ filled }: { filled: boolean }) {
  return svg(<><path d="M8 3h8l-1 6 3 3H6l3-3z" /><path d="M12 12v8" fill="none" /></>, 14, filled);
}
