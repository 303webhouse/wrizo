import type { DoorId } from './doorData';
import { ShapeMark, type MarkName } from './shapeMarks';

// THE DOOR PICTURES (PRESETS-B, item 8; matched to the Wrizors' full sheets, presets-full-{arbor,flux,machina}-v2.png, Nov 28: "where your door art differs from theirs, theirs wins"). Decoration only: the door's word and hint are real text beside them.
// ARBOR: six small doorways in one hand (64 grid, a thin cream line). Each path is drawn once on hover (pathLength 1), then the door's own small motion plays on the part classed `wz-art-move`.
// FLUX and MACHINA: the same six icons on the 24 grid - a page, an open book, a clapperboard, a mortarboard, a briefcase, a compass. Their line, colour and ends are the theme's own (styles/26-new-doors.css).

const L = { pathLength: 1 } as const;
const ARCH = 'M19 52 V26 A13 13 0 0 1 45 26 V52';
const FLOOR = 'M12 52 H52';

function doorway(door: DoorId) {
  switch (door) {
    case 'blank': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <path className="wz-art-move wz-art-inner" d="M25 52 V28 A7 7 0 0 1 39 28 V52" strokeDasharray="2.5 2.5" />
    </>);
    case 'story': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <circle className="wz-art-dot" cx="32" cy="23" r="2.4" />
      <path className="wz-art-move wz-art-path" {...L} d="M32 25 C32 30 29 32 31 36 C33 40 34 42 32 46 C31 48 31 50 32 52" />
    </>);
    case 'script': return (<>
      <path {...L} d={ARCH} /><path {...L} d={FLOOR} />
      <path {...L} d="M20 23 C25 30 39 30 44 23" />
      <path className="wz-art-move wz-art-curtain-l" {...L} d="M23 27 C28 34 28 44 24 52" />
      <path className="wz-art-move wz-art-curtain-r" {...L} d="M41 27 C36 34 36 44 40 52" />
    </>);
    case 'paper': return (<>
      <path {...L} d="M13 23 L32 13 L51 23 Z" /><path {...L} d="M14 27 H50" />
      <g className="wz-art-move wz-art-columns"><path {...L} d="M18 27 V52 M27 27 V52 M37 27 V52 M46 27 V52" /></g>
      <path {...L} d={FLOOR} />
    </>);
    case 'work': return (<>
      <path {...L} d="M17 15 H47" /><path {...L} d="M21 52 V15 M43 15 V52" /><path {...L} d={FLOOR} />
      <g className="wz-art-move wz-art-leaf"><path {...L} d="M21 17 L34 21 V52" /><circle cx="30" cy="35" r="1.6" /></g>
    </>);
    case 'guide': return (<>
      <path {...L} d="M20 52 V31 A12 12 0 0 1 44 31 V52" /><path {...L} d={FLOOR} />
      <path className="wz-art-move wz-art-star" {...L} d="M32 8 L34.4 13 L32 18 L29.6 13 Z M27 13 L32 15.4 L37 13 L32 10.6 Z" />
      <path {...L} d="M13 52 V41 M13 46 L9 40 M13 44 L16.5 39 M51 52 V41 M51 46 L55 40 M51 44 L47.5 39" />
    </>);
  }
}

function icon(door: DoorId) {
  switch (door) {
    case 'blank': return <path d="M5 2.5 H14.5 L19 7 V21.5 H5 Z M14.5 2.5 V7 H19" />;
    case 'story': return <path d="M12 6 C9.5 3.8 6 3.6 3 5 V19 C6 17.6 9.5 17.8 12 20 C14.5 17.8 18 17.6 21 19 V5 C18 3.6 14.5 3.8 12 6 Z M12 6 V20" />;
    case 'script': return <path d="M3.5 11 H20.5 V21 H3.5 Z M3.5 11 L4.8 6.8 L20 4.6 L20.5 11 M8.6 6.3 L7 11 M12.4 5.7 L10.8 11 M16.2 5.2 L14.6 11" />;
    case 'paper': return <path d="M2 9.5 L12 4.5 L22 9.5 L12 14.5 Z M6.5 12 V17.5 C9 20 15 20 17.5 17.5 V12 M21.5 10 V17" />;
    case 'work': return <path d="M3 8 H21 V20 H3 Z M9 8 V5 H15 V8 M3 13.5 H21 M11 12.4 H13 V14.6 H11 Z" />;
    case 'guide': return <><circle cx="12" cy="12" r="10" /><path d="M12 2 V4 M12 20 V22 M2 12 H4 M20 12 H22 M16 8 L13.4 13.4 L8 16 L10.6 10.6 Z" /></>;
  }
}

// THE GUIDE'S PICTURES (part 2, section B1): each first-question answer wears a picture. Story, Script, Paper and Work are their door's; Poem and Essay or Memoir have their own, in each theme's hand; the four under "Something else" borrow
// the door their presets live behind. Machina's Guide draws shape marks instead.
export type AnswerPicture = DoorId | 'poem' | 'essay';
const ANSWER_PICTURE: Readonly<Record<string, AnswerPicture>> = { story: 'story', script: 'script', poem: 'poem', essay: 'essay', paper: 'paper', work: 'work', research: 'paper', grant: 'work', article: 'work', game: 'story',
  worldbuilding: 'story', 'column-blog': 'work', class: 'paper', serial: 'story', collection: 'poem', book: 'essay', screenplay: 'script' };   // the last line: the Projects guide's tiles
const ANSWER_MARK: Readonly<Record<AnswerPicture, MarkName>> = { story: 'threeAct', script: 'sequence', poem: 'poem', essay: 'situation', paper: 'chapbook', work: 'mine', blank: 'blank', guide: 'guide' };
export const pictureOfAnswer = (answer: string): AnswerPicture => ANSWER_PICTURE[answer] ?? 'blank';

// Arbor (64 grid): an arch-window with a stanza and a crescent; an arch with a lamp hung in it
function arborOwn(id: 'poem' | 'essay') {
  switch (id) {
    case 'poem': return (<>
      <path d={ARCH} /><path d={FLOOR} />
      <path d="M24 35 H40 M24 40 H35 M24 45 H39" />
      <path d="M35 18 A6 6 0 1 0 35 29 A7.5 7.5 0 0 1 35 18 Z" />
    </>);
    case 'essay': return (<>
      <path d={ARCH} /><path d={FLOOR} />
      <path d="M32 13 V24" /><path d="M25 33 C26 26 29 24 32 24 C35 24 38 26 39 33 Z" />
      <circle className="wz-art-dot" cx="32" cy="37" r="2.4" />
    </>);
  }
}
// Flux (24 grid): a quill over three short lines; a notebook with its ribbon
function fluxOwn(id: 'poem' | 'essay') {
  switch (id) {
    case 'poem': return <path d="M20 2.5 C13.5 3 9 7 8 13.5 L10 13.5 C15 12 19 8 20 2.5 Z M8 13.5 L5.5 17 M9 17 H17 M7 19.5 H15 M9 22 H14" />;
    case 'essay': return <path d="M5 3 H19 V21 H5 Z M8.2 3 V21 M12.5 3 V11 L14.5 9.2 L16.5 11 V3" />;
  }
}

export function AnswerArt({ id, theme }: { id: AnswerPicture; theme: string }) {
  if (theme !== 'plateau' && theme !== 'flux') return <ShapeMark name={ANSWER_MARK[id]} theme={theme} size={24} />;
  if (id !== 'poem' && id !== 'essay') return <DoorArt door={id} theme={theme} />;
  if (theme === 'plateau') return <svg className="wz-door-art wz-door-art--arbor" data-door-art={id} viewBox="0 0 64 64" aria-hidden="true" focusable="false">{arborOwn(id)}</svg>;
  return <svg className="wz-door-art wz-door-art--icon" data-door-art={id} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{fluxOwn(id)}</svg>;
}

export function DoorArt({ door, theme }: { door: DoorId; theme: string }) {
  if (theme === 'plateau') {
    return <svg className="wz-door-art wz-door-art--arbor" data-door-art={door} viewBox="0 0 64 64" aria-hidden="true" focusable="false">{doorway(door)}</svg>;
  }
  return <svg className="wz-door-art wz-door-art--icon" data-door-art={door} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{icon(door)}</svg>;
}
