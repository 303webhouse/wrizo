import { useEffect } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { leftOpen } from '../store/leftOpen';
import { askLeftOpen, putAway, useAsking } from '../store/leftOpenAsking';
import { askSilhouettes } from '../studio/people/askTray';
import { askFaces } from '../studio/faces/askFaces';
import { cardSaid } from '../studio/faces/cardSaid';
import { FACES_DOORS, SIL_DOORS } from '../store/facesGate';
import { STUDIO_GATE } from '../store/studioGate';
import type { Box } from '../types';

// WHAT DID YOU LEAVE OPEN? (PRESETS-B; silhouettes-build-brief-dec23.md, section 4; the Wrizors' 6): a row at the foot of a Person's, a House's, a Place's or an Event's opened Card, of the same make as Where Did I
// Say That? (MOBILE-B's). A press puts one grey question in each empty line, with one Built In tag on the row; a press again takes them all. With every line filled it says so and is quiet. Nothing is filled
// in, sent or saved.
export function LeftOpenRow({ boxes, card }: { boxes: Box[]; card: Box }) {
  const { t } = useDeskLexicon();
  const asking = useAsking(card.id);
  useEffect(() => () => putAway(card.id), [card.id]);   // the Card closed: its questions go with it
  const open = leftOpen(boxes, card, t);
  if (!open) return null;
  const nothing = !open.portrait && !open.lines.length;
  return (
    <div className="wz-said wz-said-oncard" data-left-open="">
      <button type="button" className="wz-said-door" data-left-open-row="" aria-pressed={asking} disabled={nothing && !asking} onClick={() => (asking ? putAway(card.id) : askLeftOpen(card.id, open))}>
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M2 2.500h12v11H2z" /><path d="M6.200 6.300a1.800 1.800 0 1 1 2.500 1.650c-.5.250-.700.600-.700 1.150" /><path d="M8 11.200v.100" /></svg><span>{nothing ? t('leftNothing') : t('leftOpen')}</span>
        {asking && <span className="wz-said-chev wz-left-built">{t('worldBuiltIn')}</span>}
      </button>
      {/* the second row (section 4): the tray's fifth tool, with this Card still open; only a Person is dressed */}
      {open.kind === 'person' && STUDIO_GATE && (
        // their two sets side by side in one line, so the opened Card is no taller for having both (it must not reach the tray under it)
        <span className="wz-said-two">
          {SIL_DOORS && (
          <button type="button" className="wz-said-door" data-silhouettes-row="" onClick={askSilhouettes}>
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM5 7h6l1 5h-2v3H6v-3H4z" fill="currentColor" /></svg><span>{t('diceSil')}</span>
          </button>
          )}
          {/* Faces' own (INK; Fable, Dec 26), with this Card still open (store/facesGate.ts says which of the two stand) */}
          {FACES_DOORS && (
          <button type="button" className="wz-said-door" data-faces-row="" onClick={() => askFaces({ card: cardSaid(boxes, card) })}>
            <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.3" /><path d="M5.7 6.7h.1M10.2 6.7h.1M5.500 10c.7.9 1.500 1.300 2.500 1.300s1.800-.4 2.500-1.300" /></svg><span>{t('facesDoor')}</span>
          </button>
          )}
        </span>
      )}
    </div>
  );
}
