import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';

// THE TEXT TAB'S FOLDS (the Team B restyle, slice 5; Fable, Nov 20, 1:27 pm: "the TEXT tab's Paragraph ▸ and Insert Symbol ▸ folding"; the stage
// menus, draft 3: "Style: Bold · Italic · Underline · Strike (always shown). Paragraph ▸ (folded) ... More ▸ (folded): ... Insert Symbol ▸").
// Behind ?reorg=1 in Machina only (the Front menu's TEXT tab): with `on` false a fold draws its children as they stand today. Folded by default and
// not remembered. A press never takes the focus from the page (the rail's own rule), so her caret and selection stay where they were.

export function TextFold({ k, on, label, children, onToggle, aside, after }: { k: string; on: boolean; label: string; /** whose settings these are, after the word, in her own casing ("Section Settings Results") */ after?: string; children: ReactNode; /** told when the fold is pressed open or shut */ onToggle?: (open: boolean) => void; /** something that stands on the heading's own line (the "?" note), left of the arrow; never inside the heading's button */ aside?: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!on) return <>{children}</>;
  const button = (
    <button type="button" className="reorg-text-fold-btn" data-text-fold={k} aria-expanded={open ? 'true' : 'false'}
      onMouseDown={(e) => e.preventDefault()} onClick={() => { onToggle?.(!open); setOpen((o) => !o); }}>
      <span className="wz-sliver-h reorg-text-fold-word">{label}</span>{after ? <span className="reorg-text-fold-after">{after}</span> : null}<span className="reorg-text-fold-mark" aria-hidden="true">{open ? '▾' : '▸'}</span>
    </button>
  );
  return (
    <div className="reorg-text-fold" data-text-fold-wrap={k}>
      {/* A heading with a note (the Page Setup fold's "?") is a row: the button, then the note beside it; the note stands wholly outside the button's box, so no control crosses another (arbor-129-overlaps, Dec 20) */}
      {aside ? <div className="reorg-text-fold-head">{button}<span className="reorg-text-fold-aside">{aside}</span></div> : button}
      <div className="reorg-text-fold-body" data-text-fold-body={k} hidden={!open}>{children}</div>
    </div>
  );
}

/** A ROW AT THE FOOT OF THE TEXT MENU (EXPORT; Fable, Dec 25, 1:58 am; visual-rules: "› opens, and turns down when open"; "folds in the foot open upward"). Its word at the left, what it holds quiet at
 *  the right; its inside opens ABOVE the row, so the rows under it keep their places. The menu's own body scrolls to show it, and nothing else moves. */
export function FootFold({ k, label, quiet, children, onToggle, down }: { k: string; label: string; quiet?: string; children: ReactNode; onToggle?: (open: boolean) => void; /** a drop-down: what it holds stands under it, a step in (the Text menu's Settings; Nick, Dec 30: "all under a Settings drop down") */ down?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null), row = useRef<HTMLButtonElement>(null), stood = useRef<number | null>(null);
  // where the menu is taller than its room (a laptop) the row went down by all that opened above it: the menu scrolls by as much, so the row stays under her pointer, and never so far that what opened leaves at the top (Fable, Dec 26)
  useLayoutEffect(() => {
    const el = wrap.current, body = el?.closest<HTMLElement>('.wz-drawer-body'), was = stood.current;
    stood.current = null;
    if (!el || !body || !row.current || was === null) return;
    const went = row.current.getBoundingClientRect().top - was;
    body.scrollTop += went > 0 ? Math.min(went, Math.max(0, el.getBoundingClientRect().top - body.getBoundingClientRect().top)) : went;
  }, [open]);
  return (
    <div className="reorg-text-fold reorg-foot-fold" data-text-fold-wrap={k} ref={wrap}>
      {!down && <div className="reorg-text-fold-body reorg-foot-inside" data-text-fold-body={k} hidden={!open}>{children}</div>}
      <button ref={row} type="button" className="reorg-text-fold-btn reorg-foot-row" data-text-fold={k} aria-expanded={open ? 'true' : 'false'}
        onMouseDown={(e) => e.preventDefault()} onClick={() => { stood.current = row.current?.getBoundingClientRect().top ?? null; onToggle?.(!open); setOpen((o) => !o); }}>
        <span className="reorg-text-fold-word reorg-foot-word">{label}</span>{quiet ? <span className="reorg-foot-quiet">{quiet}</span> : null}<span className="reorg-text-fold-mark reorg-foot-mark" aria-hidden="true">›</span>
      </button>
      {down && <div className="reorg-text-fold-body reorg-foot-inside reorg-foot-under" data-text-fold-body={k} hidden={!open}>{children}</div>}
    </div>
  );
}

/** The stage menus' list, in its order. */
export const SYMBOLS = ['™', '©', '®', '—', '–', '§', '¶', '†', '‡', '•', '…', '°', '±', '×', '÷', '←', '→'] as const;

/** A symbol goes in at her caret the way a typed one does (the editor's own input path); with no caret in the page, nothing happens. */
function insertAtCaret(s: string): void {
  const ed = document.querySelector('.forward-only-editor');
  const sel = document.getSelection();
  if (!ed || !sel || !sel.anchorNode || !ed.contains(sel.anchorNode)) return;
  document.execCommand('insertText', false, s);
}

export function SymbolPicker() {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-sliver-format reorg-text-symbols" onMouseDown={(e) => e.preventDefault()}>
      {SYMBOLS.map((s) => (
        <button key={s} type="button" className="mode-tbtn" data-symbol={s} aria-label={t('reorgTextSymbolAria').replace('{symbol}', s)} title={t('reorgTextSymbolAria').replace('{symbol}', s)}
          onClick={() => insertAtCaret(s)}>{s}</button>
      ))}
    </div>
  );
}
