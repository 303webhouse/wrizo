import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { NAMED_KINDS, type NamedKind } from '../../store/boardKind';
import { KIND_LINE, KIND_WORD, KindMark } from './kindParts';

// THE KIND CHIP beside a Board's name, and its menu (mockup B10b). A choice goes to the Board that drew it; the menu itself writes nothing.
export function KindChip({ kind, onPick, offerSeries = false, firstPlan = false }: { kind: NamedKind; onPick: (k: NamedKind) => void; offerSeries?: boolean; firstPlan?: boolean }) {
  // a Plan Board in a book of a Project can be that Project's series Plan (step 4 S5)
  // a Page's first Plan is a Plan with no kind saved, so it has no Blank to go back to
  const items: readonly NamedKind[] = (offerSeries || kind === 'series-plan' ? [...NAMED_KINDS, 'series-plan' as const] : NAMED_KINDS).filter((k) => !(firstPlan && k === 'blank'));
  const { t } = useDeskLexicon();
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const chip = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLDivElement | null>(null);
  const open = !!at;
  const close = (focus = true): void => { setAt(null); if (focus) chip.current?.focus(); };
  const toggle = (): void => {
    if (open) { close(); return; }
    const r = chip.current?.getBoundingClientRect();
    if (r) setAt({ left: Math.min(r.left, window.innerWidth - 232), top: r.bottom + 6 });
  };
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const down = (e: PointerEvent): void => {
      const n = e.target as Node;
      if (!menu.current?.contains(n) && !chip.current?.contains(n)) close(false);
    };
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') { close(); return; }
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (!step || !menu.current) return;
      e.preventDefault();
      e.stopPropagation();
      const items = [...menu.current.querySelectorAll<HTMLElement>('[data-kind-item]')];
      items[(items.indexOf(document.activeElement as HTMLElement) + step + items.length) % items.length]?.focus();
    };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('keydown', key, true); };
  }, [open]);

  return (
    <>
      <button ref={chip} type="button" className="wz-kind-chip" data-board-kind-chip="" data-kind={kind} aria-haspopup="menu" aria-expanded={open}
        aria-label={t('boardKindChip').replace('{kind}', t(KIND_WORD[kind]))} title={t(KIND_LINE[kind])} onClick={toggle}>
        <KindMark kind={kind} size={13} />
        <span className="wz-kind-chip-word">{t(KIND_WORD[kind])}</span>
        <span className="wz-kind-chip-arrow" aria-hidden="true">▾</span>
      </button>
      {at && createPortal(
        <div ref={menu} className="wz-kind-menu" role="menu" data-board-kind-menu="" style={{ left: at.left, top: at.top }}>
          {items.map((k) => (
            <button key={k} type="button" role="menuitemradio" className="wz-kind-item" data-kind-item={k} aria-checked={k === kind} onClick={() => { close(); onPick(k); }}>
              <KindMark kind={k} size={15} />
              <span>{t(KIND_WORD[k])}</span>
            </button>
          ))}
          <p className="wz-kind-foot" data-board-kind-foot="">{t('boardKindFoot')}</p>
        </div>,
        document.body,
      )}
    </>
  );
}
