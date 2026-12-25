// STAND HERE, ITS ONE MARK (MAPS; Fable, next-wave-5-brief-dec24.md §3): beside the sign of the place in hand (pressed, or reached by the keyboard), a figure on a rise. It stands after the sign in the
// page's order, so the keyboard comes to it next; it lies over the land and moves nothing. A press on it is its own: the canvas under it never takes it for a press on empty ground.
import { useCallback, useRef } from 'react';
import { InkTip } from '../../../components/ink/InkTip';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { signScale } from '../../../store/placeSigns';
import { has3d } from './has3d';
import './stand.css';

export interface MarkSign { left: number; top: number; width: number; height: number }

export default function StandMark({ sign, nameAbove, zoom, zTop, onStand, onLeave }: {
  /** the sign's own box on the canvas */
  sign: MarkSign; nameAbove: boolean; zoom: number; zTop: number; onStand: () => void; onLeave: (to: EventTarget | null) => void;
}) {
  const { t } = useDeskLexicon();
  const wrap = useRef<HTMLSpanElement>(null);
  // the canvas listens for presses itself, before React hears of them: the mark's press stops here
  const own = useCallback((el: HTMLButtonElement | null) => { el?.addEventListener('pointerdown', (e) => e.stopPropagation()); }, []);
  if (!has3d()) return null;
  const z = zoom || 1, size = (36 * signScale()) / z, gap = 5 / z;
  const above = !nameAbove && sign.top - size - gap > 0;
  return (
    <span ref={wrap} className="wz-stand-markwrap">
      <button ref={own} type="button" className="wz-stand-mark" data-stand-here="" aria-label={t('standHere')} data-tip={t('standHere')}
        style={{ left: sign.left + sign.width / 2 - size / 2, top: above ? sign.top - size - gap : sign.top + sign.height + gap, width: size, height: size, zIndex: zTop }}
        onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onBlur={(e) => onLeave(e.relatedTarget)} onClick={(e) => { e.stopPropagation(); onStand(); }}>
        <svg viewBox="0 0 24 24" width="72%" height="72%" fill="currentColor" aria-hidden="true">
          <path d="M2 21.5c2.6-4.6 5.9-6.9 10-6.9s7.4 2.3 10 6.9Z" />
          <circle cx="12" cy="4.2" r="2.5" />
          <path d="M9.9 7.4h4.2a1 1 0 0 1 1 .8l.8 4-1.6.4-.6-2.6v4.7h-1.2v-3.2h-1v3.2h-1.2V10l-.6 2.6-1.6-.4.8-4a1 1 0 0 1 1-.8Z" />
        </svg>
      </button>
      <InkTip root={wrap} />
    </span>
  );
}
