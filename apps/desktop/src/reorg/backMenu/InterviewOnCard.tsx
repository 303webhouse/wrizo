import { useCallback, useEffect, useRef, useState } from 'react';
import type { Box } from '../../types';
import { fieldsOfKind, withCardValue } from '../../store/cardKinds';
import { getNewDoorsAgreed } from '../../store/tutorDisclosure';
import { deskTerm } from '../../store/deskLexicon';
import { useNoAi } from '../../store/noAi';
import { QUESTIONS_ON } from '../../store/questionsDoor';
import { STUDIO_GATE } from '../../store/studioGate';
import { isPersonCard, sentCard, type LinkName } from '../../store/questionsSend';
import { apiQuestions } from '../../store/studioApi';
import { TutorAgree } from '../../components/TutorAgree';

// INTERVIEW (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md): on an opened Person Card, under its fields. One question at her press, shown in grey with the Asked tag; her answer is typed under it and she puts it in a
// field or in the Card's words, or drops it. NOTHING IS KEPT: this sitting's questions and answers live while the Card is open and go with it.
//   WORDS: placeholders for the Wrizors, as StudioFeedback's COPY is.
const COPY = {
  ask: 'Interview',
  again: 'Ask Another',
  asked: 'Asked',
  answer: 'Your answer',
  into: 'Put It In',
  words: "The Card’s Words",
  add: 'Add',
  drop: 'Drop',
  travels: "This Note, with its fields, and your answers in this sitting go to DeepSeek, a company in China, when you press Interview. Nothing is kept.",
  none: 'No question this time.',
  busy: 'Reading...',
  tryLater: 'The AI could not answer. Nothing was changed. Try again in a moment.',
  limit: 'The Tutor has reached its limit for now. Try again later.',
  off: 'This is not turned on yet.',
};
const WORDS = '';   // the pick that means the Card's own words

export interface Sitting { id: string; said: Array<{ q: string; a: string }>; q: string | null; answer: string; into: string; busy: boolean; note: string; wrote: number }
const fresh = (id: string): Sitting => ({ id, said: [], q: null, answer: '', into: WORDS, busy: false, note: '', wrote: 0 });

/** one sitting for the Card that is open: another Card, or none, is another sitting. It stands outside the Card's own box, which is drawn again when an answer goes into its words */
export function useSitting(cardId: string | null): [Sitting, (change: (s: Sitting) => Sitting) => void] {
  const [held, setHeld] = useState<Sitting>(() => fresh(cardId ?? ''));
  useEffect(() => { setHeld((s) => (s.id === (cardId ?? '') ? s : fresh(cardId ?? ''))); }, [cardId]);
  const change = useCallback((f: (s: Sitting) => Sitting) => setHeld((s) => (s.id === (cardId ?? '') ? f(s) : f(fresh(cardId ?? '')))), [cardId]);
  return [held.id === (cardId ?? '') ? held : fresh(cardId ?? ''), change];
}

export function InterviewOnCard({ boxes, card, apply, addWords, linkName, sitting, change }: {
  boxes: Box[]; card: Box; apply: (f: (boxes: Box[]) => Box[]) => void; addWords: (text: string) => void; linkName: LinkName; sitting: Sitting; change: (f: (s: Sitting) => Sitting) => void;
}) {
  const noAi = useNoAi();
  const [agreeAsked, setAgreeAsked] = useState(false);
  const flight = useRef(0);
  useEffect(() => () => { flight.current += 1; }, []);
  useEffect(() => { if (noAi) { flight.current += 1; change((s) => ({ ...s, busy: false, q: null })); } }, [noAi, change]);
  if (!QUESTIONS_ON || !STUDIO_GATE || noAi || !isPersonCard(boxes, card, deskTerm)) return null;
  const sent = sentCard(boxes, card, linkName);
  if (!sent || !sent.title) return null;   // a Card with no name yet has nobody to ask about
  const fields = card.cardKind ? fieldsOfKind(boxes, card.cardKind).filter((f) => f.type === 'text') : [];

  const press = async () => {
    if (!getNewDoorsAgreed()) { setAgreeAsked(true); return; }   // nothing is sent before "I Agree"
    const mine = ++flight.current;
    change((s) => ({ ...s, busy: true, note: '', q: null }));
    const a = await apiQuestions('interview', { cards: [sent], said: sitting.said.slice(-20) });
    if (mine !== flight.current) return;
    change((s) => (a.kind !== 'ok' ? { ...s, busy: false, note: a.kind === 'busy' ? COPY.limit : a.kind === 'off' ? COPY.off : COPY.tryLater }
      : { ...s, busy: false, q: a.questions[0] ?? null, answer: '', into: WORDS, note: a.questions.length ? '' : COPY.none }));
  };
  /** the question is answered or let go: either way it has been asked */
  const done = (answer: string, wrote: boolean) => change((s) => (s.q === null ? s : { ...s, said: [...s.said, { q: s.q, a: answer }], q: null, answer: '', wrote: s.wrote + (wrote ? 1 : 0) }));
  const add = () => {
    const answer = sitting.answer.trim();
    if (!answer) return;
    if (sitting.into === WORDS) { addWords(answer); done(answer, true); return; }
    const now = card.fields?.[sitting.into];
    apply((prev) => withCardValue(prev, card.id, sitting.into, typeof now === 'string' && now.trim() ? `${now} ${answer}` : answer));
    done(answer, false);
  };

  // DRESSED FOR THE CARD (Fable, Dec 24): the third row under Where Did I Say That? and What Did You Leave Open?, of their make, in the Card's own ink; her answer on a quiet fill, no outlines
  return (
    <div className="wz-said wz-said-oncard wz-interview" data-interview="">
      {sitting.q !== null && (<>
        <div className="wz-interview-q" data-interview-question=""><span className="wz-studio-tag">{COPY.asked}</span><span className="wz-interview-words">{sitting.q}</span></div>
        <textarea data-curls="" className="wz-interview-answer" data-interview-answer="" aria-label={COPY.answer} placeholder={COPY.answer} rows={3} value={sitting.answer} onChange={(e) => { const v = e.target.value; change((s) => ({ ...s, answer: v })); }} />
        <div className="wz-interview-foot">
          <label className="wz-interview-into"><span>{COPY.into}</span><select data-interview-into="" value={sitting.into} onChange={(e) => { const v = e.target.value; change((s) => ({ ...s, into: v })); }}>
            <option value={WORDS}>{COPY.words}</option>
            {fields.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select></label>
          <button type="button" className="wz-interview-btn" data-interview-drop="" onClick={() => done('', false)}>{COPY.drop}</button>
          <button type="button" className="wz-interview-btn" data-interview-add="" disabled={!sitting.answer.trim()} onClick={add}>{COPY.add}</button>
        </div>
      </>)}
      {sitting.busy && <div className="wz-interview-line" role="status">{COPY.busy}</div>}
      {sitting.note && <div className="wz-interview-line" data-interview-note="" role="status">{sitting.note}</div>}
      {sitting.q === null && !sitting.busy && (<>
        <TutorAgree asked={agreeAsked} newDoor />
        <button type="button" className="wz-said-door" data-interview-ask="" onClick={() => void press()}>
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M2 2.500h12v8.500H8L5 13.700V11H2z" /><path d="M6.600 5.300a1.500 1.500 0 1 1 2.100 1.400c-.450.200-.700.450-.700.850" /><path d="M8 9.100v.100" /></svg><span>{sitting.said.length ? COPY.again : COPY.ask}</span>
        </button>
        <span className="wz-interview-line" data-studio-travels="">{COPY.travels}</span>
      </>)}
    </div>
  );
}
