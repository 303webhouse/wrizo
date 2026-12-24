// READ ALOUD AND TABLE READ: THE MARK (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md). One small loudspeaker at the head of Feedback on a Page in Draft or Revise, and on a screenplay. Her own words read
// back by the voices of her own computer: the app reads, it never writes. NONE OF THE READING IS LOADED BEFORE HER PRESS (the row and what it says are reorg/readAloud/); only whether this computer has a
// voice of its own is asked here, for the mark to say so. Nothing is saved and nothing on her page changes.
import { lazy, Suspense, useEffect, useState, type MouseEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { onVoices, voicesNow } from './readVoices';
import './readAloud.css';

const ReadRow = lazy(() => import('./readAloud/ReadRow'));
/** a press on the mark, and on the row's buttons, leaves her caret and her selection where they are */
export const holdCaret = (e: MouseEvent) => e.preventDefault();

export function ReadAloudMark({ entryId, script }: { entryId: string; script: boolean }) {
  const { t } = useDeskLexicon();
  const [has, setHas] = useState(() => voicesNow().length > 0);
  useEffect(() => { const ask = () => setHas(voicesNow().length > 0); ask(); return onVoices(ask); }, []);
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); }, [entryId]);
  const tip = !has ? t('readNoVoices') : script ? t('tableRead') : t('readAloud');
  const mark = (
    <button type="button" className="wz-read-mark" data-read-mark="" aria-label={tip} title={tip} aria-disabled={has ? undefined : true} onMouseDown={holdCaret} onClick={() => { if (has) setOn(true); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 9a4 4 0 0 1 0 6" /><path d="M19 6.5a7.5 7.5 0 0 1 0 11" /></svg>
    </button>
  );
  return (
    <div className="wz-read" data-read="">
      {on ? <Suspense fallback={mark}><ReadRow key={entryId} entryId={entryId} script={script} onClose={() => setOn(false)} /></Suspense> : mark}
    </div>
  );
}
