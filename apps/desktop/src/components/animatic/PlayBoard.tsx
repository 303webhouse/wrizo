// A BOARD PLAYS: THE DOOR (PRESETS-B; Fable, Dec 24, animatic-brief-dec24.md, section 1). One mark beside the Board's own, on a Board that holds two or more Sheets; with a Sheet selected it begins there.
// Nothing of the player loads until the press.
import { lazy, Suspense, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { liveBoxes } from '../../store/boxTombstones';
import { sheetOf } from '../../store/inkSheet';
import { useIconTip } from '../iconTip';
import type { Box } from '../../types';

const AnimaticPlayer = lazy(() => import('./AnimaticPlayer'));

export function PlayBoard({ cards, selectedId, name }: { cards: Box[]; selectedId: string | null; /** the Board's own name, read at the press */ name: () => string }) {
  const { t } = useDeskLexicon();
  const tip = useIconTip();
  const [playing, setPlaying] = useState<{ cards: Box[]; from: string | null; name: string } | null>(null);
  if (!playing && liveBoxes(cards).filter((b) => sheetOf(b)).length < 2) return null;
  return (
    <div className="show-as">
      <button type="button" className="show-as-btn" data-board-play="" {...tip.names(t('animPlayBoard'))} onClick={() => { tip.hide(); setPlaying({ cards, from: selectedId, name: name() }); }}>
        <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 3.5v11l9-5.5z" /></svg>
      </button>
      {tip.node}
      {playing ? <Suspense fallback={null}><AnimaticPlayer cards={playing.cards} from={playing.from} name={playing.name} onClose={() => { setPlaying(null); window.setTimeout(() => document.querySelector<HTMLElement>('[data-board-play]')?.focus(), 0); }} /></Suspense> : null}
    </div>
  );
}
