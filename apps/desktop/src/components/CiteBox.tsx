import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DeskTermId } from '../store/deskLexicon';

// CITE ASKS FOR THE PAGE (TRUST, Cite step 6; Nick's S2; the Wrizors' menus-2-13): a small box under a cite takes her page number, and whether the name stands in brackets or in her sentence. It floats over the
// page and moves nothing. Enter keeps what she typed and hands her caret back; Escape keeps nothing; a press elsewhere, or a key on the page, keeps it and closes.

interface Props {
  /** The cite it stands under, found again on every draw: its row is rewritten when the cite changes. */
  anchor: () => Element | null;
  page: string;
  sentence: boolean;
  /** Asked at once (after Cite): the Page field takes her keys. A press on a cite does not. */
  ask: boolean;
  t: (term: DeskTermId) => string;
  onKeep: (page: string, sentence: boolean) => void;
  /** The page as she types it, to be drawn in the cite before anything is written. */
  onPreview: (page: string) => void;
  /** `back`: her caret goes back to the page, right after the cite. */
  onClose: (back: boolean) => void;
}

export function CiteBox({ anchor, page, sentence, ask, t, onKeep, onPreview, onClose }: Props) {
  const [value, setValue] = useState(page);
  // laid again as the page scrolls under it, and on a resize
  const [, setLay] = useState(0);
  useEffect(() => {
    const again = () => setLay((n) => n + 1);
    window.addEventListener('scroll', again, true); window.addEventListener('resize', again);
    return () => { window.removeEventListener('scroll', again, true); window.removeEventListener('resize', again); };
  }, []);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const live = useRef({ value, page, sentence });
  live.current = { value, page, sentence };
  useEffect(() => { setValue(page); }, [page]);
  const keep = (name = live.current.sentence) => { if (live.current.value.trim() !== live.current.page || name !== live.current.sentence) onKeep(live.current.value, name); };
  useLayoutEffect(() => {
    const cite = anchor(), r = cite?.getClientRects();
    const last = r?.[r.length - 1], box = boxRef.current;
    if (!last || !box) return;
    // the box leaves with its cite: off the Page's own window it is not drawn (it would lie over the top bar); what she typed is kept and it is back when she scrolls back
    const win = cite?.closest('.mode-scroll')?.getBoundingClientRect();
    if (win && (last.bottom <= win.top || last.top >= win.bottom)) { setAt((was) => (was ? null : was)); return; }
    const w = box.offsetWidth, h = box.offsetHeight;
    const left = Math.max(8, Math.min(last.right - w / 2, window.innerWidth - w - 8));
    const top = last.bottom + 6 + h > window.innerHeight - 8 ? Math.max(8, last.top - h - 6) : last.bottom + 6;
    setAt((was) => (was && was.left === left && was.top === top ? was : { left, top }));
  });
  useEffect(() => { if (ask && at) inputRef.current?.focus(); }, [ask, !!at]);
  useEffect(() => {
    const outside = (e: Event) => { const el = e.target as Element | null; if (boxRef.current?.contains(el) || el?.closest?.('.md-cite')) return; keep(); onClose(false); };
    const typing = (e: KeyboardEvent) => { if ((e.target as Element | null)?.closest?.('.forward-only-editor')) { keep(); onClose(false); } };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', typing, true);
    return () => { document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', typing, true); };
  });
  const name = (inSentence: boolean, word: DeskTermId) => (
    <button type="button" className="drawn-btn" data-cite-name={inSentence ? 'sentence' : 'brackets'} aria-pressed={sentence === inSentence ? 'true' : 'false'} onMouseDown={(e) => e.preventDefault()} onClick={() => keep(inSentence)}>{t(word)}</button>
  );
  return createPortal(
    <div ref={boxRef} className="wz-cite-box wz-tutor-zone" data-cite-box="" data-drawn="" role="dialog" aria-label={t('citeDo')} style={at ? { left: at.left, top: at.top } : { left: 0, top: 0, visibility: 'hidden' }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(true); }
        else if (e.key === 'Enter' && e.target === inputRef.current) { e.preventDefault(); keep(); onClose(true); }
      }}>
      <label className="wz-cite-box-row"><span>{t('citeBoxPage')}</span>
        <input ref={inputRef} type="text" className="drawn-box" data-cite-page="" value={value} onChange={(e) => { setValue(e.target.value); onPreview(e.target.value); }} />
      </label>
      <div className="wz-cite-box-row" role="group" aria-label={t('citeBoxName')}><span>{t('citeBoxName')}</span>{name(false, 'citeBoxBrackets')}{name(true, 'citeBoxSentence')}</div>
    </div>,
    document.body,
  );
}
