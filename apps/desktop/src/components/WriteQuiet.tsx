// #149 - FREE WRITE, SPRINT AND WIRE IN SHOW HER PAGE AND NOTHING ELSE (Nick, Nov 28). Mounted by ModeStage on a page; `on` while she is in the free-writing mode.
//   - It marks <html data-wz-write> (styles/26-write-quiet.css draws nothing but the page) and sets the shared switch the menus read (flux3/jackIn.ts).
//   - Outside Flux it brings Wire In's own parts: the leave keys, the X with the prompt button, and the B I U bar. In Flux, Wire In already draws them (FluxJackedIn), so nothing is drawn twice.
import { useLayoutEffect } from 'react';
import { useTheme } from '../store/theme';
import { setWriteQuiet, WRITE_ATTR } from '../flux3/jackIn';
import { useLeaveKeys } from '../flux3/useLeaveKeys';
import { LeaveX } from '../flux3/FluxJackedHints';
import { FluxSelectionBar } from '../flux3/FluxSelectionBar';

export function WriteQuiet({ on }: { on: boolean }) {
  const flux = useTheme() === 'flux';
  useLayoutEffect(() => {
    if (!on) return undefined;
    setWriteQuiet(true);
    document.documentElement.setAttribute(WRITE_ATTR, '');
    return () => { setWriteQuiet(false); document.documentElement.removeAttribute(WRITE_ATTR); };
  }, [on]);
  useLeaveKeys(on && !flux);
  return on && !flux ? <><LeaveX /><FluxSelectionBar /></> : null;
}
