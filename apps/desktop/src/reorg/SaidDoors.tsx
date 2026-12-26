// THE TWO DOORS AT THE FOOT OF FEEDBACK, AND WHAT STANDS IN FEEDBACK'S PLACE ONCE ONE IS PRESSED (MOBILE-B; Fable, Dec 23): Where Did I Say That? (reorg/WhereSaid.tsx) and the Continuity Check
// (reorg/ContinuityCheck.tsx). The doors are here with the menu; the two screens come in their own files (components/later.tsx; Fable, Dec 26: the first file everyone loads had passed its 1000 KB).
import type { MouseEvent, ReactNode } from 'react';
import { later } from '../components/later';
import { continuityRoad } from '../store/continuityRoad';
import { useDeskLexicon } from '../store/deskLexicon';
import { useNoAi } from '../store/noAi';
import { getJournalEntry } from '../store/persistence';
import { openFootAgain } from './backMenu/FeedbackHome';
import { setCc, useCcOpen } from './continuityState';
import { docIdOf } from './whereSaidRead';
import { setSaid, useSaidOpen } from './whereSaidState';

const WhereSaid = later(7, () => import('./WhereSaid').then((m) => m.WhereSaid));
const CheckView = later(8, () => import('./ContinuityCheck').then((m) => m.CheckView));

const holdFocus = (e: MouseEvent) => e.preventDefault();
export const Said = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16v11h-8l-5 4v-4H4z" /><path d="M8 9h8M8 12.5h5" /></svg>);
export const Pairs = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h7v14H4zM13 5h7v14h-7z" /><path d="M6 9.5h3M6 13h3M15 9.5h3M15 13h3" /></svg>);

/** The door at the foot of Feedback's lenses. */
export function WhereSaidDoor({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-said-doors" data-said-doors="">
      <div className="wz-tutor-h">{t('whereSaidProject')}</div>
      <ContinuityDoor entryId={entryId} />
      <button type="button" className="wz-said-door" data-said-door="" onMouseDown={holdFocus} onClick={() => { openFootAgain('checks'); setSaid({ open: true, card: null, cur: null, light: null, q: '', more: false, shut: [] }); }}>
        <Said /><span>{t('whereSaid')}</span><span className="wz-said-chev" aria-hidden="true">›</span>
      </button>
    </div>
  );
}

/** Feedback's own body, or the list in its place. It alone watches for the list opening, so a press draws this and not the whole menu. */
export function SaidSwitch({ entryId, on, children }: { entryId: string; on: boolean; children: ReactNode }) {
  const open = useSaidOpen();
  return <>{on && open ? <WhereSaid entryId={entryId} /> : children}</>;
}

/** The door in Feedback, above Where Did I Say That?: drawn only where there is a road and AI is on. */
export function ContinuityDoor({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const noAi = useNoAi();
  if (noAi || !continuityRoad()) return null;
  return (
    <button type="button" className="wz-said-door" data-cc-door="" onMouseDown={holdFocus} onClick={() => { const e = getJournalEntry(entryId); if (e) { openFootAgain('checks'); setCc({ open: true, docId: docIdOf(e), why: null, keptOpen: false }); } }}>
      <Pairs /><span>{t('ccName')}</span><span className="wz-said-chev" aria-hidden="true">›</span>
    </button>
  );
}

/** Feedback's own body, or the check in its place (it alone watches for the check opening). */
export function CcSwitch({ entryId, on, children }: { entryId: string; on: boolean; children: ReactNode }) {
  const open = useCcOpen();
  const noAi = useNoAi();
  return <>{on && open && !noAi && continuityRoad() ? <CheckView entryId={entryId} /> : children}</>;
}
