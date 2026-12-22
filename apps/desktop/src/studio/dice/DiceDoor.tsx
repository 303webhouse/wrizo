// STUDIO'S DICE: THE DOOR (TUTOR-B; Fable, Dec 22, 12:05 pm, on Nick's yes of 11:18 am). One small dice mark at the foot of a Board, laid over the canvas as the zoom bar is: it takes no room and nothing moves.
// It opens the tray (studioDice.tsx), whose file is fetched on the first press and not before. Shut at every visit; nothing is remembered. No AI is called, so "No AI" leaves it alone.
import { lazy, Suspense, useState, type SyntheticEvent } from 'react';
import type { DiceHost } from './host';

// a tray that cannot be fetched is a mark that does nothing, never a Board that falls over
const Tray = lazy(() => import('./studioDice').catch(() => ({ default: (): null => null })));

// presses on the mark and the tray are theirs alone: no Card is made under them, none is dropped, and the Board's selection stands
const keep = (e: SyntheticEvent) => e.stopPropagation();

export function DiceDoor({ host, zTop }: { host: DiceHost; zTop: number }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);   // once fetched the tray stays with this Board, so a shut tray loses nothing she rolled
  return (
    <div className="wz-dice" onPointerDown={keep} onMouseDown={keep} onClick={keep} onDoubleClick={keep} onContextMenu={keep}>
      <button type="button" className="wz-dice-mark" data-dice-mark="" style={{ zIndex: zTop }} aria-expanded={open} aria-label={host.t('diceDice')} title={host.t('diceDice')}
        onClick={() => { setOpened(true); setOpen(!open); }}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <rect x="1.5" y="1.5" width="13" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="5" cy="5" r="1.2" fill="currentColor" /><circle cx="8" cy="8" r="1.2" fill="currentColor" /><circle cx="11" cy="11" r="1.2" fill="currentColor" />
        </svg>
      </button>
      {opened && (
        <Suspense fallback={null}>
          <Tray host={host} open={open} zTop={zTop} onShut={() => setOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
