// THE GUIDE AT A PRESET'S FOOT (Nick, Dec 31: "hand-holding through what should feel like tools that guide you ... knowing how to start, how to organize, where to go next, or what's missing"). One step at a time: its name, its one question, a place to answer it, and the
// next. Along its top edge stands every step of the shape, filled where she has written and open where she has not, so what is missing is seen and never counted. What she types goes into that step's own note, in the note's own editor; nothing here is saved, and no AI
// has a part in it: the questions and the examples are the presets' own (decks/content.ts). She can shut it, and her notes stay as they are.
import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { stepExample, stepQuestion } from '../../decks/content';
import { noteParts } from '../../store/noteParts';
import type { Box } from '../../types';
import { BoardCardPopup } from './BoardCardPopup';
import '../../styles/81-preset-board.css';

export function PresetGuide({ steps, done, now, onNow, onAnswer, onOpen, onShut, focusFirst }: {
  steps: readonly Box[];
  done: ReadonlySet<string>;
  now: string;
  onNow: (id: string) => void;
  /** her words for that step, under its name */
  onAnswer: (id: string, body: string) => void;
  onOpen: (id: string) => void;
  onShut: () => void;
  /** the keyboard goes to the first question as the preset is laid down */
  focusFirst: boolean;
}) {
  const { t } = useDeskLexicon();
  const at = Math.max(0, steps.findIndex((b) => b.id === now)), step = steps[at], parts = noteParts(step.text, true, step.head);
  const [example, setExample] = useState(false), moved = useRef(false), root = useRef<HTMLDivElement>(null);
  useEffect(() => { setExample(false); }, [now]);
  const ask = step.prompt ?? (step.deckStep ? stepQuestion(step.deckStep.deck, step.deckStep.step) : ''), eg = step.deckStep ? stepExample(step.deckStep.deck, step.deckStep.step) : '';
  // the next one with nothing in it, going round; when every step has something, simply the next
  const next = (): string => { for (let i = 1; i <= steps.length; i += 1) { const s = steps[(at + i) % steps.length]; if (!done.has(s.id)) return s.id; } return steps[(at + 1) % steps.length].id; };
  const go = (id: string) => { moved.current = true; onNow(id); };
  return (
    <div ref={root} className="wz-guide" role="group" aria-label={t('stepGuideHead')} data-preset-guide={step.id}>
      <div className="wz-guide-way">
        {steps.map((s, i) => { const name = noteParts(s.text, true, s.head).name || String(i + 1); return <button key={s.id} type="button" data-done={done.has(s.id) ? '' : undefined} aria-current={s.id === step.id ? 'step' : undefined} aria-label={name} title={name} onClick={() => go(s.id)} />; })}
      </div>
      <button type="button" className="wz-guide-x" aria-label={t('stepGuideShut')} title={t('stepGuideShut')} onClick={onShut}>×</button>
      <div className="wz-guide-in">
        <div className="wz-guide-ask">
          <h4>{parts.name}</h4>
          <p>{ask}{eg && !example && <button type="button" className="wz-guide-eg" onClick={() => setExample(true)}>{t('stepGuideExample')}</button>}</p>
          {example && <p className="wz-guide-said">{eg}</p>}
        </div>
        <div className="wz-guide-answer" onKeyDownCapture={(e) => { if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return; e.preventDefault(); e.stopPropagation(); go(next()); }}>
          <BoardCardPopup key={step.id} inline autoFocus={moved.current || focusFirst} whole initialText={parts.body} prompt={t('stepGuideAnswer')} onCommit={(words) => onAnswer(step.id, words)} onClose={() => undefined} fontFace={step.fontFace} fontSize={step.fontSize} onType={() => undefined} />
        </div>
        <div className="wz-guide-go">
          <button type="button" className="wz-guide-open" onClick={() => onOpen(step.id)}>{t('stepGuideOpen')}</button>
          <button type="button" className="wz-guide-next" data-guide-next="" onClick={() => go(next())}>{t('stepGuideNext')}</button>
        </div>
      </div>
    </div>
  );
}
