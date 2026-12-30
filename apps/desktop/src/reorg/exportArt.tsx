// THE SMALL PICTURES AND ICONS OF THE EXPORT WINDOW (the Wrizors' Dec 20 drawings: plain drawings of a file, made for those frames; not glyphs from Nick's set).
// They take the card's ink (currentColor); the label's box takes the window's ground, as drawn, so it sits over the sheet's own lines.
import type { ReactNode } from 'react';

export type ProseKind = 'docx' | 'pdf' | 'html' | 'epub' | 'md' | 'txt';
export type ScriptKind = 'pdf-page' | 'pdf-script' | 'fountain' | 'fdx';
export type ComicKind = 'cbz' | 'strip';   // a Board's comic pages (PRESETS-B)
export type CastKind = 'cast';   // a Board's people in one picture (INK)
export type ArtKind = ProseKind | ScriptKind | ComicKind | CastKind;
const LABEL: Record<ArtKind, string> = { docx: 'DOCX', pdf: 'PDF', html: 'HTML', epub: 'EPUB', md: 'MD', txt: 'TXT', 'pdf-page': 'PDF', 'pdf-script': 'PDF', fountain: 'FOUNTAIN', fdx: 'FDX', cbz: 'CBZ', strip: 'STRIP', cast: 'PNG' };

export function FileArt({ kind }: { kind: ArtKind }) {
  const word = LABEL[kind];
  const line = (y: number, a = 14, b = 52) => <path d={`M${a} ${y}H${b}`} />;
  const sheet = <><path d="M6 4h40l14 14v58H6z" /><path d="M46 4v14h14" /></>;
  let body: ReactNode;
  if (kind === 'html') {
    body = <><rect x="3" y="10" width="60" height="58" /><path d="M3 22H63" /><circle cx="10" cy="16" r="1.6" fill="currentColor" /><circle cx="16" cy="16" r="1.6" fill="currentColor" />{line(32, 12, 54)}{line(39, 12, 54)}{line(46, 12, 40)}</>;
  } else if (kind === 'epub') {   // a reader held in the hand
    body = <><rect x="12" y="3" width="44" height="70" rx="5" /><path d="M17 10h34v50H17z" />{line(20, 23, 45)}{line(27, 23, 45)}{line(34, 23, 45)}{line(41, 23, 37)}<circle cx="34" cy="66.5" r="2" /></>;
  } else if (kind === 'md') {
    body = <>{sheet}<text x="13" y="33" fontFamily="monospace" fontSize="15" fontWeight="700" fill="currentColor" stroke="none">#</text>{line(28, 26, 50)}{line(40)}{line(46, 14, 42)}</>;
  } else if (kind === 'txt') {
    body = <>{sheet}{line(26)}{line(32)}{line(38)}{line(44, 14, 40)}</>;
  } else if (kind === 'cbz') {   // a comic book: its pages' panels
    body = <><path d="M12 0h40l14 14v54h-6" />{sheet}<path d="M12 24h19v17H12zM35 24h19v17H35zM12 45h42v17H12z" /></>;
  } else if (kind === 'cast') {   // three of them in a row on one floor
    body = <><path d="M3 8h62v64H3z" /><circle cx="17" cy="23" r="4.5" /><path d="M11 45v-9a6 6 0 0112 0v9" /><circle cx="34" cy="18" r="5" /><path d="M27 45V32a7 7 0 0114 0v13" /><circle cx="51" cy="27" r="4" /><path d="M46 45v-6a5 5 0 0110 0v6" /><path d="M7 45h54" /></>;
  } else if (kind === 'strip') {   // one tall column, panel under panel
    body = <><path d="M17 2h32v74H17z" /><path d="M22 8h22v13H22zM22 26h22v20H22zM22 51h22v20H22z" /></>;
  } else if (kind === 'pdf-script') {
    body = <><path d="M12 0h40l14 14v54h-6" />{sheet}{line(26)}{line(33, 24, 46)}{line(40, 24, 44)}</>;
  } else if (kind === 'fountain') {
    body = <>{sheet}<text x="13" y="30" fontSize="10" fontWeight="700" fill="currentColor" stroke="none">INT.</text>{line(37, 24, 46)}{line(43, 20, 50)}</>;
  } else {
    body = <>{sheet}{line(26)}{line(33)}{line(40, 14, 44)}</>;
  }
  return (
    <svg className="wz-export-art" data-export-art={kind} viewBox="-2 -2 84 82" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      {body}
      <rect className="wz-export-band" x="0" y="52" width={word.length * 8.2 + 13} height="17" />
      <text className="wz-export-tag" x="5" y="65" fontSize="12" fontWeight="600" letterSpacing=".5" fill="currentColor" stroke="none">{word}</text>
    </svg>
  );
}

const glyph = (d: ReactNode) => (
  <svg className="wz-export-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
/** An arrow down onto a line: Export, on a card's corner, the one button, Publish's foot and the Pages menu. */
export const DownIcon = () => glyph(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
export const CopyIcon = () => glyph(<><path d="M8 8h11v12H8z" /><path d="M5 16V4h11" /></>);
export const TickIcon = () => glyph(<path d="M5 12.5l4.5 4.5L19 7" />);
/** A sheet with its running head at the top right and a title in the middle: the manuscript form. */
export const ManuscriptIcon = () => glyph(<><path d="M5 3h14v18H5z" /><path d="M12.5 6.5h4M8.5 11.5h7M10.5 14.5h3" /></>);
/** Somebody standing at a lectern: To Read Aloud (NOMAD's sign, Fable Dec 27, 4:15). */
export const LecternIcon = () => glyph(<><circle cx="12" cy="4.6" r="2.1" /><path d="M7.4 11.6c.5-2.4 2.2-3.7 4.6-3.7s4.1 1.3 4.6 3.7" /><path d="M4.5 11.6h15l-2 3.2h-11z" /><path d="M12 14.8v6M8.5 20.8h7" /></>);
export const PictureIcon = () => glyph(<><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 3-3 4 4" /><circle cx="15.5" cy="9" r="1.4" /></>);
/** A sheet in its paper's own shape and size against the others, filled, beside its name (Fable, Dec 26): a printed book's three are smaller than Letter and A4. */
export const PaperIcon = ({ w, h }: { w: number; h: number }) => <svg className="wz-export-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x={12 - (w * 11) / 842} y={12 - (h * 11) / 842} width={(w * 22) / 842} height={(h * 22) / 842} rx="1" /></svg>;
/** A printer, its sheet coming out: Print, beside the PDF's Export. */
export const PrintIcon = () => glyph(<><path d="M7 8V3h10v5" /><path d="M7 17H4V8h16v9h-3" /><path d="M7 13h10v8H7z" /></>);
/** Three frames, a line under each: the storyboard set into a script's file. */
export const FramesIcon = () => glyph(<><path d="M2.5 7h5v5h-5zM9.5 7h5v5h-5zM16.5 7h5v5h-5z" /><path d="M3 16h4M10 16h4M17 16h4" /></>);
export const BackIcon = () => glyph(<><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 010 12h-3" /></>);
export const GripIcon = () => glyph(<><circle cx="9" cy="6" r=".8" /><circle cx="15" cy="6" r=".8" /><circle cx="9" cy="12" r=".8" /><circle cx="15" cy="12" r=".8" /><circle cx="9" cy="18" r=".8" /><circle cx="15" cy="18" r=".8" /></>);
