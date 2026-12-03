// "SEE IT WHOLE BEFORE IT GOES" (TUTOR-B; Fable, Dec 2, 2:15 am): the how-this-was-written note exactly as it would travel, with the one line she may add. Not mounted anywhere yet and not styled: the export
// that opens it, attaches the note and gives it its place comes with D7. Nothing leaves from here.
import { useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { noteText, type HowWrittenFacts } from '../store/howWritten';

export function HowWrittenPreview({ facts, onClose }: { facts: HowWrittenFacts; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [ownLine, setOwnLine] = useState(facts.ownLine ?? '');
  return (
    <div className="wz-howwritten" role="group" aria-label={t('howWrittenTitle')}>
      <label>
        {t('howWrittenOwnAsk')}
        <input type="text" value={ownLine} onChange={(e) => setOwnLine(e.target.value)} />
      </label>
      <pre>{noteText({ ...facts, ownLine }, t)}</pre>
      <button type="button" onClick={onClose}>{t('howWrittenClose')}</button>
    </div>
  );
}
