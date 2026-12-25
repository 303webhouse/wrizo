// A BOARD PLAYS ON THE PHONE (MOBILE-B; Fable, Dec 24, 7:36 pm): the desk's own player (PRESETS-B, components/animatic), fetched at the press, full screen, the phone turned either way. No saving as a video here, and
// a phone that is handed over has no door to it (the reader's page draws no Board). Nothing is written.
import { lazy, Suspense, useState, type ReactNode } from 'react';
import type { Box } from '../types';
import type { DeskTermId } from '../store/deskLexicon';
import { liveBoxes } from '../store/boxTombstones';
import { sheetOf } from '../store/inkSheet';

const Player = lazy(() => import('../components/animatic/AnimaticPlayer'));

/** One mark on a Board that holds two or more Sheets. */
export function PhonePlay({ t, cards, name }: { t: (term: DeskTermId) => string; cards: Box[]; name: string }): ReactNode {
  const [on, setOn] = useState(false);
  if (!on && liveBoxes(cards).filter((b) => sheetOf(b)).length < 2) return null;
  return (
    <>
      <button type="button" className="mc-ib" data-mc-play="" aria-label={t('animPlayBoard')} onClick={() => setOn(true)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M7 4v16l13-8z" /></svg>
      </button>
      {on && <Suspense fallback={null}><Player phone cards={cards} from={null} name={name} onClose={() => setOn(false)} /></Suspense>}
    </>
  );
}
