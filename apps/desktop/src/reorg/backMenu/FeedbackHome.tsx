import { useEffect, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { AiMark } from '../../components/AiMark';

// FEEDBACK ON A PAGE, ITS PARTS (menus piece D; fable-orders/menu-review, "4 Feedback"; Nick's yes, Dec 25). The head with Read Aloud beside the x; Ask's three ready questions, each marked AI; and at the foot two rows that
// open in place: Checks, and What the AI Keeps. What stands inside them is the panel's own, handed in: nothing is moved out of reach and nothing new is kept.

export function FeedbackHead({ t, read, onClose }: { t: (k: DeskTermId) => string; read: ReactNode; onClose: () => void }) {
  return (
    <div className="wz-fb-head" data-fb-head="">
      <h2 className="wz-fb-title">{t('fbTitle')}</h2>
      <span className="wz-fb-read">{read}</span>
      <button type="button" className="wz-fb-x" data-fb-close="" aria-label={t('tutorClose')} title={t('tutorClose')} onMouseDown={(e) => e.preventDefault()} onClick={onClose}>×</button>
    </div>
  );
}

export const READY_QUESTIONS: readonly DeskTermId[] = ['fbReadyReader', 'fbReadyFacts', 'fbReadySlow'];

export function ReadyAsks({ t, busy, onAsk, questions = true }: { t: (k: DeskTermId) => string; busy: boolean; onAsk: (text: string) => void; /** a Page's three; a Board asks by its own two (StudioFeedback.tsx) */ questions?: boolean }) {
  return (
    <div className="wz-fb-askhead">
      <div className="wz-fb-h"><strong>{t('fbAsk')}</strong> <span>{t('fbAskNote')}</span></div>
      {questions && READY_QUESTIONS.map((q) => (
        <button key={q} type="button" className="wz-fb-ready" data-fb-ready={q} aria-disabled={busy} onClick={() => { if (!busy) onAsk(t(q)); }}>
          <span>{t(q)}</span><AiMark />
        </button>
      ))}
    </div>
  );
}

// a door in a row hands the whole menu to its own screen (Where Did I Say That?, the Continuity Check): her way back finds the row open, as she left it
let again = '';
export const openFootAgain = (id: string): void => { again = id; };

export function FootRow({ id, name, sub, children }: { id: string; name: string; sub: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => again === id);
  useEffect(() => { if (again === id) again = ''; }, [id]);
  return (
    <div className="wz-fb-foot-row" data-fb-foot={id}>
      <button type="button" className="wz-fb-foot-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{name}</span><span className="wz-fb-foot-sub">{sub}</span><span className="wz-fb-chev" data-open={open ? 'true' : undefined} aria-hidden="true">›</span>
      </button>
      {open && <div className="wz-fb-foot-body">{children}</div>}
    </div>
  );
}
