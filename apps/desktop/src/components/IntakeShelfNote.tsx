import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { dropShelfNote, useShelfNote } from '../store/intakeShelfNote';

// THE SHELF LINE (FIX, piece E): an overlay beside the routes, as the kept-words question is: it moves and unmounts nothing (PAGE IS PRIMARY). One line and "Open Shelf"; it goes by itself after a while, and the X puts it away.
const STAYS_MS = 20000;

export function IntakeShelfNote() {
  const on = useShelfNote();
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  useEffect(() => {
    if (!on) return undefined;
    const id = window.setTimeout(dropShelfNote, STAYS_MS);
    return () => window.clearTimeout(id);
  }, [on]);
  if (!on) return null;
  return (
    <div className="wz-intake-shelfnote" role="status">
      <span className="wz-intake-shelfnote-line">{t('intakeShelfLine')}</span>
      <button type="button" className="wz-intake-shelfnote-open" onClick={() => { dropShelfNote(); navigate('/shelf'); }}>{t('intakeOpenShelf')}</button>
      <button type="button" className="wz-intake-shelfnote-x" aria-label={t('partClose')} title={t('partClose')} onClick={dropShelfNote}>×</button>
    </div>
  );
}
