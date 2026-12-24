import { useEffect } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { leftOpen } from '../store/leftOpen';
import { askLeftOpen, putAway, useAsking } from '../store/leftOpenAsking';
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
        <span aria-hidden="true">?</span><span>{nothing ? t('leftNothing') : t('leftOpen')}</span>
        {asking && <span className="wz-said-chev wz-left-built">{t('worldBuiltIn')}</span>}
      </button>
    </div>
  );
}
