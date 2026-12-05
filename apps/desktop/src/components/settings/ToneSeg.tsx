import { useRef, type ReactNode } from 'react';
import { InkTip } from '../ink/InkTip';

// THE TONES AS PICTURES (Nick, Dec 4: icons before words): the Themes panel's Light, Dark and the clock are a sun, a moon and a clock face; Machina's two casts are two swatches of their own colours.
// Each button names itself (aria-label, and the pop-up that InkTip draws on hover and keyboard focus). The words that were on the buttons are now their names.

const mark = (children: ReactNode) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>
);
export const SUN_ICON = mark(<><circle cx="8" cy="8" r="3" /><path d="M8 1.200v1.800M8 13v1.800M1.200 8H3M13 8h1.800M3.200 3.200l1.300 1.300M11.500 11.500l1.300 1.300M12.800 3.200l-1.300 1.300M4.500 11.500l-1.300 1.300" /></>);
export const MOON_ICON = mark(<path d="M13.500 9.800A5.800 5.800 0 0 1 6.200 2.500 5.800 5.800 0 1 0 13.500 9.800z" />);
export const CLOCK_ICON = mark(<><circle cx="8" cy="8" r="6" /><path d="M8 4.500V8l2.500 1.600" /></>);

/** A cast's swatch: its own ground beside its own mid tone (the colours the Themes tile wears, styles/29-themes-panel.css). */
export const castSwatch = (cast: 'cool' | 'neutral') => <span className="wz-cast-swatch" data-swatch-cast={cast} aria-hidden="true"><i /></span>;

export function ToneSeg({ value, opts, onPick, disabled }: { value: string; opts: [string, string, ReactNode][]; onPick: (v: string) => void; disabled?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="mode-seg wz-tone-seg" ref={root}>
        {opts.map(([v, name, icon]) => (
          <button key={v} type="button" className={value === v ? 'on' : ''} aria-pressed={value === v} aria-label={name} data-tip={name} disabled={disabled} onClick={() => onPick(v)}>{icon}</button>
        ))}
      </div>
      <InkTip root={root} />
    </>
  );
}
