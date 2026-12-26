import type { CSSProperties } from 'react';
import { SplashMark } from './SplashMark';
import { useDeskLexicon } from '../store/deskLexicon';

// MACHINA'S FRONT DOOR (Fable, Dec 26). Each look's splash ends on its own front door; Machina's faded into the first arrival screen of all, warm brown, with a tagline Nick retired on Nov 2.
// Now the splash's finished frame stays where it ended, in the same box, and the tagline and the two doors come under it as a cut. From Nick's own rulings: the doors stand on the splash (Oct 24); always two, in every
// theme (Nov 9, 8:35 pm); side by side, together as wide as the tagline, hairline boxes, a brass line in the one she points at (Nov 9, 6:44 pm, the approved frames); their words, New and Continue (Dec 16).
const UNITS = 1350;   // the drawing's own width (SplashMark's viewBox): the foot grows with the picture

type Props = { box: { width: number; height: number }; anon: boolean; live: boolean; landing: boolean; onWrite: () => void; onSecond: () => void };

export function MachinaFront({ box, anon, live, landing, onWrite, onSecond }: Props) {
  const { t } = useDeskLexicon();
  return (
    <section className="machina-front" aria-label="Wrizo" style={{ '--mk': box.width / UNITS } as CSSProperties}>
      <div style={{ width: `${box.width}px`, height: `${box.height}px` }}>
        <SplashMark theme="machina" reduced width={box.width} height={box.height} onFloorReached={() => {}} />
      </div>
      <div className="machina-front-foot">
        <p className="machina-front-tagline">{t('authTagline')}</p>
        <div className="wz-arrival-doors machina-front-doors">
          <button type="button" className="wz-arrival-write machina-door" disabled={!live} onClick={onWrite}>{t('authDoorStart')}</button>
          {/* signed out this is also the Sign in door: the same pop-up opens */}
          <button type="button" className={anon ? 'wz-arrival-open wz-arrival-signin machina-door' : 'wz-arrival-open machina-door'} disabled={!live} onClick={onSecond}>{t('authDoorResume')}</button>
        </div>
        {landing && <div className="wz-sub wz-arrival-loading" role="status">Loading your pages…</div>}
      </div>
    </section>
  );
}
