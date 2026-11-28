import type { DoorId } from './doorData';

// THE DOOR PICTURES (PRESETS-B, item 8; the brief's section 2, "draw them to these words as inline SVG": the Wrizors' frame source is not on this laptop). Decoration only: the door's word and hint are real text beside them.
// ARBOR: six doorways in one hand (64 grid, a thin cream line, 1.3). Each path is drawn once on hover (pathLength 1), then the door's own small motion plays on the part classed `wz-art-move`.
// FLUX and MACHINA: the same six icons on the 24 grid - a page, an open book, a clapperboard, a mortarboard, a briefcase, a compass. Their line, colour and ends are the theme's own (styles/26-new-doors.css).

const L = { pathLength: 1 } as const;
const ARCH = 'M18 58 V28 A14 14 0 0 1 46 28 V58';
const FLOOR = 'M10 58 H54';

function doorway(door: DoorId) {
  switch (door) {
    case 'blank': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <path className="wz-art-move wz-art-inner" d="M23 58 V30 A9 9 0 0 1 41 30 V58" strokeDasharray="2 3" />
    </>);
    case 'story': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <path className="wz-art-move wz-art-path" {...L} d="M27 58 C27 51 40 50 37 43 C35 39 29 39 31 34 C32 32 33 31 33 28" />
    </>);
    case 'script': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <path {...L} d="M19 26 Q25 32 32 26 Q39 32 45 26" />
      <path className="wz-art-move wz-art-curtain-l" {...L} d="M31 29 C27 38 27 46 21 56 M26 29 C24 38 23 46 21 56" />
      <path className="wz-art-move wz-art-curtain-r" {...L} d="M33 29 C37 38 37 46 43 56 M38 29 C40 38 41 46 43 56" />
    </>);
    case 'paper': return (<>
      <path {...L} d="M9 23 L32 9 L55 23 Z" /><path {...L} d="M11 27 H53" />
      <g className="wz-art-move wz-art-columns"><path {...L} d="M16 27 V54 M26 27 V54 M38 27 V54 M48 27 V54" /></g>
      <path {...L} d="M10 55 H54 M7 59 H57" />
    </>);
    case 'work': return (<>
      <path {...L} d="M18 58 V10 H46 V58" /><path {...L} d={FLOOR} />
      <g className="wz-art-move wz-art-leaf"><path {...L} d="M18 10 L37 16 V54 L18 58 Z" /><circle cx="33" cy="35" r="1.4" /></g>
    </>);
    case 'guide': return (<>
      <path {...L} d="M22 58 V36 A10 10 0 0 1 42 36 V58" /><path {...L} d={FLOOR} />
      <path className="wz-art-move wz-art-star" {...L} d="M32 5 L34.4 12 L41.5 12.4 L36 17 L38 24 L32 20 L26 24 L28 17 L22.5 12.4 L29.6 12 Z" />
      <path {...L} d="M13 58 V48 M13 49 C7 47 8 39 13 37 C18 39 19 47 13 49 M51 58 V48 M51 49 C45 47 46 39 51 37 C56 39 57 47 51 49" />
    </>);
  }
}

function icon(door: DoorId) {
  switch (door) {
    case 'blank': return <path d="M6 3 H14 L18 7 V21 H6 Z M14 3 V7 H18" />;
    case 'story': return <path d="M12 7 C10 5 6 5 3 6 V18 C6 17 10 17 12 19 C14 17 18 17 21 18 V6 C18 5 14 5 12 7 Z M12 7 V19" />;
    case 'script': return <path d="M4 10 H20 V20 H4 Z M4 10 L3.2 6.2 L18.8 3 L19.6 6.8 L4 10 M7.5 5.4 L10 8.8 M12.5 4.4 L15 7.8" />;
    case 'paper': return <path d="M2 9 L12 4 L22 9 L12 14 Z M6 11 V16 C9 19 15 19 18 16 V11 M22 9 V15" />;
    case 'work': return <path d="M3 8 H21 V19 H3 Z M9 8 V5 H15 V8 M3 13 H21 M11 12 V14.5 H13 V12" />;
    case 'guide': return <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5 L13.4 13.4 L8.5 15.5 L10.6 10.6 Z" /></>;
  }
}

export function DoorArt({ door, theme }: { door: DoorId; theme: string }) {
  if (theme === 'plateau') {
    return <svg className="wz-door-art wz-door-art--arbor" data-door-art={door} viewBox="0 0 64 64" aria-hidden="true" focusable="false">{doorway(door)}</svg>;
  }
  return <svg className="wz-door-art wz-door-art--icon" data-door-art={door} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{icon(door)}</svg>;
}

/** Arbor's hand-drawn scratch rule under "Which door?". */
export function ScratchRule() {
  return <svg className="wz-doors-scratch" viewBox="0 0 160 8" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 5 C30 2 52 6 82 4 C108 2 134 5 158 3 M18 7 C50 5 86 7 124 6" /></svg>;
}
