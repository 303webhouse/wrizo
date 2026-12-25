import { useDeskLexicon } from '../store/deskLexicon';
import { setTutorDisclosureSeen, useNewDoorsAgreed, useTutorDisclosureSeen } from '../store/tutorDisclosure';

// SHE AGREES ONCE, AND SHE IS TOLD (TUTOR-B with TRUST; Fable, Dec 4, 12:53 am; DeepSeek's terms 3.3 and 8.1). `asked`: she has tried to send something and has not yet agreed. Each place that sends (the Tutor's Ask,
// a prompt request, the walk's ask, Wire In's prompt) checks getTutorDisclosureSeen() first and sends nothing until it is true. The yes is the disclosure version already saved (store/tutorDisclosure.ts): no new field.
// "I Agree" sends nothing itself; she presses again. The mouse-down keeps her caret where it is.
export function TutorAgree({ asked, onAgree, newDoor }: { asked: boolean; onAgree?: () => void; /** From My Notes, File It: she is asked again if she agreed before those words */ newDoor?: boolean }) {
  const { t } = useDeskLexicon();
  const older = useTutorDisclosureSeen(), fresh = useNewDoorsAgreed();
  const agreed = newDoor ? fresh : older;
  if (!asked || agreed) return null;
  return (
    <div className="wz-tutor-agree" data-tutor-agree="" role="alert">
      <div data-tutor-agree-line="">{t('tutorAgreeLine')}</div>
      <div className="wz-tutor-agree-links">
        <a href="#/privacy" target="_blank" rel="noopener">{t('authConsentPrivacy')}</a>
        <a href="#/terms" target="_blank" rel="noopener">{t('authConsentTerms')}</a>
      </div>
      <button type="button" data-tutor-agree-yes="" onMouseDown={(e) => e.preventDefault()} onClick={() => { setTutorDisclosureSeen(true); onAgree?.(); }}>{t('tutorAgreeYes')}</button>
    </div>
  );
}

/** Under every Ask, in view: the replies are made by AI. */
export function MadeByAi() {
  const { t } = useDeskLexicon();
  return <div className="wz-tutor-made-by-ai" data-made-by-ai="">{t('tutorMadeByAi')}</div>;
}
