import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SplashMark } from './SplashMark';
import { splashSizeFor } from './Splash';

// THE INTAKE'S MACHINA SPLASH (FIX, piece E; Nick, Dec 5, ruling 7, and Fable, Dec 6, 8:37 pm: build A). She picks Machina on the tiles: Machina's own splash run plays once, over the account step, in the splash's own box,
// and the box rises when it ends. A click, Esc or any key skips to the finished frame at once. It is a layer in the document body (the splash's own classes), pointer-events none, with nothing under it to move:
// the intake's Page is not on screen at the account step. Once per visit to the step: `played` is set when the run ends and cleared by the next pick (Intake.tsx), so the box coming back after a resize never replays it.
export const intakeSplash = { played: false };

export function IntakeSplash({ onDone }: { onDone: () => void }) {
  const [skipped, setSkipped] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [box, setBox] = useState(() => splashSizeFor(window.innerWidth, window.innerHeight));
  const gone = useRef(false);
  const finish = useCallback(() => {
    if (gone.current) return;
    gone.current = true;
    setLeaving(true);
    window.setTimeout(onDone, 490);   // the splash's own fade is 0.45 s
  }, [onDone]);
  useEffect(() => {
    const resize = () => setBox(splashSizeFor(window.innerWidth, window.innerHeight));
    const skip = (e: Event) => {
      if (gone.current) return;
      if (e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey || e.altKey || /^(Control|Meta|Alt|F\d{1,2})$/.test(e.key))) return;   // a chord, a bare modifier and F1 to F12 pass through untouched: they neither skip nor are blocked (she can still reload)
      e.stopImmediatePropagation();
      if (e.type === 'keydown') e.preventDefault();
      setSkipped(true);   // the drawing is mounted again as its finished frame, which reports its floor at once
    };
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('pointerdown', skip, true); window.removeEventListener('keydown', skip, true); window.removeEventListener('resize', resize); };
  }, []);
  return createPortal(
    <div className="wz-splash wz-intake-splash" data-leaving={leaving ? 'true' : 'false'} data-splash-theme="machina" aria-hidden="true">
      <div className="wz-splash-veil" />
      <div className="wz-splash-mark" style={{ width: `${box.width}px`, height: `${box.height}px` }}>
        <SplashMark key={skipped ? 'still' : 'run'} theme="machina" reduced={skipped} width={box.width} height={box.height} onFloorReached={finish} />
      </div>
    </div>,
    document.body,
  );
}
