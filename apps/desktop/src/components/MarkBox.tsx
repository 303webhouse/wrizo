// HER COMMENT'S BOX (INK, Dec 23; Marks tip 2, Fable's brief section 2 item 2: "the box opens under the words (above them where there is no room below). It has the three colours, a bin and a close. It keeps her words as she types. There is no Save.").
// Opened by a press on a number in the margin, by the Comment button, or by the same colour pressed on a Comment. A portal with position:fixed: the page's rect, rows and words do not move (PAGE IS PRIMARY). The words go to the Page's marks as she types (store/markState.ts markNote), the
// colours and the bin ask the editor like the list does (store/markEvents.ts), and the box's close is ONE Undo step for what she did in it (components/markControl.ts). Esc or a press outside closes it.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { askMarks } from '../store/markEvents';
import { markNote, markSubscribe, markView, type MarkCause } from '../store/markState';
import { rowsRectAt } from '../store/lineRows';
import { sheetOf } from './MarkNumbers';
import { NOTE_CAP } from '../store/markOps';

const listen = (id: string) => (fn: () => void) => markSubscribe(id, (cause: MarkCause) => { if (cause !== 'text' && cause !== 'sel') fn(); });
const GAP = 6;

export function MarkBox({ entryId, rectAt }: { entryId: string; /** where a mark's words stand, where the Page is not the prose editor (a screenplay) */ rectAt?: (start: number) => { box: DOMRect; sheet: DOMRect } | null }) {
  const { t } = useDeskLexicon();
  const snap = useSyncExternalStore(listen(entryId), () => markView(entryId));
  const row = snap.box ? snap.rows.find((r) => r.id === snap.box) ?? null : null;
  const ref = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const [tick, setTick] = useState(0);
  const open = !!row;
  useEffect(() => {
    if (!snap.box) return;
    if (!row) askMarks(entryId, { op: 'unbox' });   // the mark went (a bin, an Undo): the box goes with it
  }, [snap.box, row, entryId]);
  useEffect(() => {
    if (!open) return;
    let f = 0;
    const again = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => setTick((x) => x + 1)); };
    window.addEventListener('resize', again);
    document.addEventListener('scroll', again, true);
    const down = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el && (el.closest('[data-mark-box]') || el.closest('[data-mark-number]') || el.closest('[data-marks]'))) return;
      askMarks(entryId, { op: 'unbox' });
    };
    document.addEventListener('mousedown', down, true);
    return () => { cancelAnimationFrame(f); window.removeEventListener('resize', again); document.removeEventListener('scroll', again, true); document.removeEventListener('mousedown', down, true); };
  }, [open, entryId]);
  useLayoutEffect(() => {
    if (!row || row.start === null) { setAt(null); return; }
    const ed = rectAt ? null : document.querySelector<HTMLElement>('.forward-only-editor');
    const held = rectAt?.(row.start) ?? null;
    const box = held ? held.box : ed ? rowsRectAt(ed, row.start, row.start + 1) : null;
    const me = ref.current;
    if (!box || !me) { setAt(null); return; }
    const w = me.offsetWidth, h = me.offsetHeight;
    const below = box.bottom + GAP, above = box.top - GAP - h;
    const top = below + h <= window.innerHeight - 8 || above < 8 ? below : above;
    const right = Math.min(window.innerWidth - 8, held ? held.sheet.right - 8 : ed ? sheetOf(ed).right - 8 : window.innerWidth);   // never over a menu: the box stays on the sheet
    setAt({ left: Math.round(Math.max(8, Math.min(right - w, box.left))), top: Math.round(top) });
  }, [row?.id, row?.start, row?.note, snap, tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef<string | null>(null);
  useEffect(() => {
    if (row && at && first.current !== row.id) { first.current = row.id; area.current?.focus({ preventScroll: true }); }
    if (!row) first.current = null;
  }, [row, at]);
  if (!row || typeof document === 'undefined') return null;
  return createPortal(
    <div ref={ref} className="wz-markbox wz-tutor-zone" data-drawn="" data-mark-box={row.id} role="dialog" aria-label={t('marksComment')} style={at ? { left: at.left, top: at.top } : { left: -9999, top: 0 }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); askMarks(entryId, { op: 'unbox' }); } }}>
      <div className="wz-markbox-bar">
        {([[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']] as const).map(([c, term]) => (
          <button key={c} type="button" className={`wz-marks-${c}`} data-mark-colour={c} data-on={row.c === c ? 'true' : undefined} aria-pressed={row.c === c} aria-label={t(term)} title={t(term)}
            onMouseDown={(e) => e.preventDefault()} onClick={() => askMarks(entryId, { op: 'recolour', mark: row.id, c })}><span className="wz-marks-swatch" aria-hidden="true" /></button>
        ))}
        <span className="wz-markbox-gap" />
        <button type="button" data-mark-bin={row.id} aria-label={t('marksBin')} title={t('marksBin')} onClick={() => askMarks(entryId, { op: 'bin', mark: row.id })}>
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 9h6.6l.7-9M6.7 7v4M9.3 7v4" /></svg>
        </button>
        <button type="button" data-mark-box-close="" aria-label={t('marksClose')} title={t('marksClose')} onClick={() => askMarks(entryId, { op: 'unbox' })}>{'×'}</button>
      </div>
      <textarea data-curls="" ref={area} className="wz-markbox-words" data-mark-words="" rows={3} maxLength={Math.max(NOTE_CAP, row.note?.length ?? 0)} value={row.note ?? ''} aria-label={t('marksBoxLabel')}
        onChange={(e) => markNote(entryId, row.id, e.target.value)} />
    </div>,
    document.body,
  );
}
