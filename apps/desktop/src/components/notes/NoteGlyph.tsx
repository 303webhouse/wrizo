/** Notes' own mark: a square note with its corner folded and two lines on it. */
export function NoteGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg className="wz-note-glyph" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d="M4 4h16v10l-6 6H4z" /><path d="M14 20v-6h6" /><path d="M8 9h8M8 13h3" />
    </svg>
  );
}
