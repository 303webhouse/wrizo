// STUDIO'S DICE: THE DOOR (TUTOR-B; Fable, Dec 22, 12:05 pm, on Nick's yes of 11:18 am). One small dice mark at the foot of a Board, laid over the canvas as the zoom bar is: it takes no room and nothing moves.
// It opens the tray (studioDice.tsx), whose file is fetched on the first press and not before. Shut at every visit; nothing is remembered. No AI is called, so "No AI" leaves it alone.
import { lazy, Suspense, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { useSilhouettesAsked } from '../people/askTray';
import type { DiceHost } from './host';
import { DieMark } from './dieMarks';

// a tray that cannot be fetched is a mark that does nothing, never a Board that falls over
const Tray = lazy(() => import('./studioDice').catch(() => ({ default: (): null => null })));

// presses on the mark and the tray are theirs alone: no Card is made under them, none is dropped, and the Board's selection stands
const keep = (e: SyntheticEvent) => e.stopPropagation();
// a builder can still have the die on a Board: localStorage 'wrizo-die' = '1' (the checks of what is in the tray press it there)
const builders = (): boolean => { try { return localStorage.getItem('wrizo-die') === '1'; } catch { return false; } };

export function DiceDoor({ host, zTop, onOpen, cardOpen = null, mark = true, ask = 0 }: { host: DiceHost; zTop: number; onOpen?: (open: boolean) => void; /** the Card open beside the tray, if any */ cardOpen?: string | null;
  /** NO DIE AT THE FOOT OF A BOARD (Nick, Dec 31: "it's unclear to me why that would be the case"). It is for making up a world, so its mark stands in the World alone; on a Board the tray comes only when a person's Card asks for it. */ mark?: boolean; /** presses of a mark that stands elsewhere (the World's lists): each opens the tray or shuts it */ ask?: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { onOpen?.(open); return () => onOpen?.(false); }, [open, onOpen]);   // the Board opens a Card at the side while the tray is up
  // a Person Card's Silhouettes row asks: the tray comes up on its fifth tool (studio/people/askTray.ts)
  const asked = useSilhouettesAsked(), seen = useRef(asked);
  const [silhouettes, setSilhouettes] = useState(0);
  // A TRAY A CARD ASKED FOR GOES WITH THAT CARD; one she opened with the die stays till she shuts it (Fable, Dec 24, 9:38 am)
  const byCard = useRef<string | null>(null);
  useEffect(() => { if (asked === seen.current) return; seen.current = asked; if (!open) byCard.current = cardOpen; setOpened(true); setOpen(true); setSilhouettes((n) => n + 1); }, [asked]);
  useEffect(() => { if (byCard.current !== null && cardOpen !== byCard.current) { byCard.current = null; setOpen(false); } }, [cardOpen]);
  const [opened, setOpened] = useState(false);   // once fetched the tray stays with this Board, so a shut tray loses nothing she rolled
  const pressed = useRef(ask);
  useEffect(() => { if (ask === pressed.current) return; pressed.current = ask; byCard.current = null; setOpened(true); setOpen((v) => !v); }, [ask]);
  return (
    <div className="wz-dice" onPointerDown={keep} onMouseDown={keep} onClick={keep} onDoubleClick={keep} onContextMenu={keep}>
      {(mark || builders()) && <button type="button" className="wz-dice-mark" data-dice-mark="" style={{ zIndex: zTop }} aria-expanded={open} aria-label={host.t('diceDice')} title={host.t('diceDice')}
        onClick={() => { byCard.current = null; setOpened(true); setOpen(!open); }}>
        <DieMark />
      </button>}
      {opened && (
        <Suspense fallback={null}>
          <Tray host={host} open={open} zTop={zTop} onShut={() => { byCard.current = null; setOpen(false); }} silhouettes={silhouettes} />
        </Suspense>
      )}
    </div>
  );
}
