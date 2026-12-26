import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { HelpMeChoose } from './HelpMeChoose';
import type { HelpLanding } from '../decks/helpMeChoose';
import { useTheme } from '../store/theme';
import { BoardPresets, type BoardDoor } from './BoardPresets';
import type { DeckDefinition, DeckAnswers, DeckRoom } from '../decks/types';
import type { VisualRow } from '../decks/visual';
import type { KindsRow } from '../decks/people';
import { useMyBoardPresets } from '../reorg/backMenu/myBoardPresets';
import { openDrawerNow } from '../store/menusDrawers';

// B3 S1 — the deck engine's own UI: ONE generic wizard runtime any deck
// definition rides (never seven bespoke wizards). Binds the R6 rulings
// verbatim (boards-ratification-record.md, catalog Law 3):
//   - opt-in only — this component NEVER mounts itself; both doors
//     (CreateProject.tsx, BoardEditor.tsx) mount it ONLY behind an explicit
//     click on "Start from a deck…"/"From a deck…", never ambiently.
//   - step-by-step pop-out over the faded board — the host applies its own
//     blur/dim to whatever sits behind this dialog (BoardEditor.tsx reuses
//     its existing `.board-canvas-blurred` treatment verbatim, the SAME
//     mechanism the card popup already uses; CreateProject.tsx applies the
//     analogous `.deck-wizard-blurred` pair below) — this component itself
//     never reflows or resizes anything outside its own fixed overlay.
//   - clickable-first — every question renders as a row of concrete
//     clickable options; DeckQuestionOption's own `noteTerm` is the ONE
//     text-adjacent affordance (an inline routing note, Feature
//     Screenplay's own "pilot" answer), and it never blocks advancing.
//   - ends on the dealt board — the WIZARD's own last act (clicking the
//     final question's option, or a no-question deck's own row) calls
//     `onDeal` then `onClose` itself; callers never need to close it.
//
// Deck-agnostic by construction: this file names no deck id, no card, no
// room-specific behavior anywhere — it renders exactly what `decks` (the
// library, passed in by the host) declares.
export interface DeckWizardProps {
  decks: DeckDefinition[];
  onDeal: (deck: DeckDefinition, answers: DeckAnswers) => void;
  onClose: () => void;
  // TOOLS #9 - "Begin" on a librarian pick carries Q3's landing (open / the Walk / the Walk with "?" open). Told to the host BEFORE the deal (the deal may come after more questions); the host applies it when it deals. Absent = a host with no views to land in.
  onLanding?: (landing: HelpLanding) => void;
  // BIG PROJECTS step 2 - open straight on this deck's first question (a preset on the Boards tab); a deck with no questions deals at once. An unknown id opens the library.
  startDeckId?: string;
  // W4 - the deck's own deal answers already settled (the librarian's pick, riding the address); the wizard opens on the first question NOT answered, and deals at once when every question is.
  startAnswers?: DeckAnswers;
  // W3 - the pages a `kind: 'pages'` question (From my pages) may pick from, in the order to list them. ABSENT = this door has no pages to offer (the new-project door), and a deck that asks
  // for pages is left out of the library there - absent, not greyed. An empty list hides it the same way.
  pagesFor?: () => { id: string; title: string }[];
  // PRESETS-B - a Board's four Visual presets, offered under their own heading after the decks. ABSENT = this door is not a Board's (the new-project door) or the Ink Studio is off.
  visual?: readonly VisualRow[];
  // PEOPLE AND HOUSES (decks/people.ts). ABSENT = this door is not a Board that can take it
  people?: KindsRow;
  places?: KindsRow;
  world?: readonly KindsRow[];
  // MY PRESETS - her saved Board presets, offered in the library. ABSENT = no such door here (the new-project door, and without ?plans=1).
  onMine?: () => void;
  // MY PRESETS - save this Board as a preset. ABSENT = no Board to save here, or no such door.
  onSaveAs?: () => void;
  // step 4 S1 - what this Board's KIND offers first: the door that stands open, and the group first within it. Absent = every door shut, as before.
  firstDoor?: BoardDoor | null;
  leadRoom?: DeckRoom;
  // A BOARD'S PRESETS STAND IN NEW'S WINDOW NOW (reorg/newWindow/BoardNew.tsx; Fable, Dec 25, 7:49 am). Given, this wizard never shows its own list: Back from a preset's first question, and the Guide's
  // close, go there. `startHelp` opens straight on the Guide (New's "Not Sure?").
  onLibrary?: () => void;
  startHelp?: boolean;
}

type Step =
  | { kind: 'library' }
  | { kind: 'question'; deck: DeckDefinition; index: number; answers: DeckAnswers; note: string | null };

export function DeckWizard({ decks, onDeal, onClose, onLanding, startDeckId, startAnswers, pagesFor, visual, people, places, world, firstDoor, leadRoom, onMine, onSaveAs, onLibrary, startHelp }: DeckWizardProps) {
  const mineCount = useMyBoardPresets().length;
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const machina = theme === 'machina';
  // NOMAD, picture 05 (Fable, Dec 17, 10:32 pm, item 3e): one layer at a time, as Machina - the Guide replaces the Presets inside this dialog and Esc closes a question; Story opens first; the foot goes back to the Board's menu
  const nomad = theme === 'nomad';
  const oneLayer = machina || nomad;
  // W3 - the pages picked so far, in the order picked (the page step of From my pages)
  const [picked, setPicked] = useState<string[]>([]);
  const startDeck = startDeckId ? [...decks, ...(visual ?? []), ...(people ? [people] : []), ...(places ? [places] : []), ...(world ?? [])].find(d => d.id === startDeckId) ?? null : null;
  // W4 - the first question the librarian has not already answered (-1 = every question is settled, or the deck asks none)
  const firstOpen = (deck: DeckDefinition, answers: DeckAnswers) => deck.questions.findIndex((q) => answers[q.id] == null);
  const seeded = startDeck ? Object.fromEntries(Object.entries(startAnswers ?? {}).filter(([qid, oid]) => startDeck.questions.some((q) => q.id === qid && q.options.some((o) => o.id === oid)))) : {};
  const [step, setStep] = useState<Step>(() => (startDeck && startDeck.questions.length > 0 && firstOpen(startDeck, seeded) >= 0
    ? { kind: 'question', deck: startDeck, index: firstOpen(startDeck, seeded), answers: seeded, note: null }
    : { kind: 'library' }));
  const [helpOpen, setHelpOpen] = useState(!!startHelp);
  const leaveHelp = () => (onLibrary ? onLibrary() : setHelpOpen(false));
  const [door, setDoor] = useState<BoardDoor | null>(firstDoor ?? (nomad ? 'story' : null));   // the Presets view's open door, kept across a question and the Guide
  const helpDoorRef = useRef<HTMLButtonElement>(null);
  // MACHINA: Intake replaces the Forms list while open, so the Intake row is unmounted; when Intake closes, focus goes back to its row on the Forms list that returns.
  const helpWas = useRef(false);
  useEffect(() => {
    if (helpWas.current && !helpOpen) helpDoorRef.current?.focus();
    helpWas.current = helpOpen;
  }, [helpOpen]);
  const dealtAtOnce = useRef(false);
  useEffect(() => {
    if (startDeck && (startDeck.questions.length === 0 || firstOpen(startDeck, seeded) < 0) && !dealtAtOnce.current) { dealtAtOnce.current = true; onDeal(startDeck, startDeck.questions.length === 0 ? {} : seeded); onClose(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseDeck = (deck: DeckDefinition) => {
    if (deck.questions.length === 0) {
      onDeal(deck, {});
      onClose();
      return;
    }
    setStep({ kind: 'question', deck, index: 0, answers: {}, note: null });
  };

  // W4 - "Begin" on a librarian pick: the deck, with the deal answers the table settled; the wizard asks only the rest
  const beginChoice = (choice: { deck: string; answers: DeckAnswers }, landing: HelpLanding) => {
    const deck = decks.find((d) => d.id === choice.deck);
    setHelpOpen(false);
    onLanding?.(landing);
    if (!deck) return;
    const open = firstOpen(deck, choice.answers);
    if (deck.questions.length === 0 || open < 0) { onDeal(deck, deck.questions.length === 0 ? {} : choice.answers); onClose(); return; }
    setStep({ kind: 'question', deck, index: open, answers: choice.answers, note: null });
  };

  const pickOption = (deck: DeckDefinition, index: number, answers: DeckAnswers, questionId: string, optionId: string, noteTerm?: DeskTermId) => {
    const nextAnswers = { ...answers, [questionId]: optionId };
    if (noteTerm) {
      // A copy-only routing note (R6: "text entry permitted... never
      // required to advance") — surfaced once, dismissed by the SAME
      // click-to-continue the writer already used to answer.
      setStep({ kind: 'question', deck, index, answers: nextAnswers, note: t(noteTerm) });
      return;
    }
    advance(deck, index, nextAnswers);
  };

  const advance = (deck: DeckDefinition, index: number, answers: DeckAnswers) => {
    const next = deck.questions.findIndex((q, i) => i > index && (!q.onlyIf || q.onlyIf.options.includes(answers[q.onlyIf.question])));
    if (next > 0) {
      setStep({ kind: 'question', deck, index: next, answers, note: null });
      return;
    }
    onDeal(deck, answers);
    onClose();
  };

  // Esc closes the panel on a question too, in every look (PRESETS-B, Dec 24: the walk without a mouse; it was Machina's and Nomad's alone). The Presets view hears its own keys (components/BoardPresets.tsx)
  const asking = step.kind === 'question';
  useEffect(() => {
    if (!asking) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [asking, onClose]);
  // the focus goes where her next press is: a question's answer (the one she chose, coming back), a note's Continue, or on Back from the first question the preset she came from (PRESETS-B, Dec 24)
  const dialogRef = useRef<HTMLDivElement>(null);
  const askedAt = step.kind === 'question' ? `${step.deck.id} ${step.index} ${step.note ? 'note' : ''}` : '';
  const cameFrom = useRef('');
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const first = (...sels: string[]) => sels.map((sel) => d.querySelector<HTMLElement>(sel)).find(Boolean);
    if (step.kind === 'question') {
      cameFrom.current = step.deck.id;
      first('.deck-wizard-note .deck-wizard-continue', '.deck-wizard-option-btn[aria-pressed="true"]', '.deck-wizard-option-btn, .deck-wizard-page-btn')?.focus({ preventScroll: true });
    } else if (cameFrom.current) {
      first(`.wz-bp-card[data-deck-id="${CSS.escape(cameFrom.current)}"]`)?.focus();
      cameFrom.current = '';
    }
  }, [askedAt]);   // eslint-disable-line react-hooks/exhaustive-deps -- once a question or a note comes up
  const asksForPages = (d: DeckDefinition) => d.questions.some(q => q.kind === 'pages');
  const visibleDecks = decks.filter(d => !asksForPages(d) || (pagesFor ? pagesFor().length > 0 : false));

  // sent from New's window the wizard has no list of its own, only a question or the Guide: where neither goes in the box (the Guide is a layer of its own in Arbor and Flux) no box stands
  const boxed = !(step.kind === 'library' && onLibrary && !(oneLayer && helpOpen));

  // the backdrop is portalled to <body>: inside .desk-frame-stage (isolation:isolate) its z-index ranked only within the stage, and the rail painted over it [DeckWizard §1]
  return createPortal(
    <div className={step.kind === 'library' ? 'deck-wizard-backdrop deck-wizard-backdrop--presets' : 'deck-wizard-backdrop'} role="presentation" onClick={onClose}>
      {boxed && <div
        ref={dialogRef}
        className={step.kind === 'library' ? 'deck-wizard-dialog deck-wizard-dialog--presets' : 'deck-wizard-dialog'}
        role="dialog"
        aria-modal="true"
        aria-label={t('deckWizardChooseTitle')}
        onClick={e => e.stopPropagation()}
      >
        {step.kind === 'library' && oneLayer && helpOpen && (
          // MACHINA: the Guide REPLACES the Presets inside this same dialog (no second layer); Back / Esc / All Presets return
          <HelpMeChoose embedded onBegin={(choice, landing) => beginChoice(choice, landing)} onBrowse={leaveHelp} onClose={leaveHelp} />
        )}

        {step.kind === 'library' && !(oneLayer && helpOpen) && !onLibrary && (
          <>
            <div className="deck-wizard-strip">
              <span className="eyebrow deck-wizard-eyebrow">{t('deckWizardChooseTitle')}</span>
              <button type="button" className="btn-quiet deck-wizard-close" aria-label={t('deckWizardClose')} onClick={onClose}>×</button>
            </div>
            <div className="deck-wizard-body wz-bp-body">
              <BoardPresets door={door} onDoor={setDoor} decks={visibleDecks} {...(people ? { people } : {})} {...(places ? { places } : {})} {...(world ? { world } : {})} {...(onMine ? { mine: { count: mineCount, open: onMine } } : {})} onSave={onSaveAs} leadRoom={leadRoom} visual={visual} onPick={chooseDeck} onGuide={pagesFor ? () => setHelpOpen(true) : undefined} guideRef={helpDoorRef} onClose={onClose} {...(nomad ? { onBack: () => { onClose(); openDrawerNow('tools'); } } : {})} />
            </div>
          </>
        )}

        {step.kind === 'question' && (() => {
          const { deck, index, answers, note } = step;
          const question = deck.questions[index];
          return (
            <>
              <div className="deck-wizard-strip">
                <span className="eyebrow deck-wizard-eyebrow">{t(deck.nameTerm)}</span>
                <button type="button" className="btn-quiet deck-wizard-close" aria-label={t('deckWizardClose')} onClick={onClose}>×</button>
              </div>
              <div className="deck-wizard-body">
                <div className="deck-wizard-question">{question.prompt ?? t(question.promptTerm)}</div>
                <div className="deck-wizard-options" role="group" aria-label={question.prompt ?? t(question.promptTerm)}>
                  {question.options.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      className="deck-wizard-option-btn"
                      data-option-id={option.id}
                      aria-pressed={answers[question.id] === option.id}
                      onClick={() => pickOption(deck, index, answers, question.id, option.id, option.noteTerm)}
                    >
                      {option.label ?? t(option.labelTerm)}
                    </button>
                  ))}
                </div>
                {question.kind === 'pages' && (() => {
                  const pages = pagesFor ? pagesFor() : [];
                  const toggle = (id: string) => setPicked(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
                  return (
                    <>
                      {pages.length === 0 && <div className="deck-wizard-note"><p>{t('deckFromMyPagesNone')}</p></div>}
                      <div className="deck-wizard-pages" role="group" aria-label={t(question.promptTerm)}>
                        {pages.map(p => {
                          const at = picked.indexOf(p.id);
                          return (
                            <button key={p.id} type="button" className="deck-wizard-page-btn" data-page-id={p.id} aria-pressed={at >= 0} onClick={() => toggle(p.id)}>
                              <span className="deck-wizard-page-n" aria-hidden="true">{at >= 0 ? at + 1 : ''}</span>
                              <span className="deck-wizard-page-t">{p.title}</span>
                            </button>
                          );
                        })}
                      </div>
                      <button type="button" className="btn-brass deck-wizard-continue deck-wizard-deal" disabled={picked.length === 0} onClick={() => advance(deck, index, { ...answers, [question.id]: picked.join(',') })}>
                        {t('deckFromMyPagesDeal')}
                      </button>
                    </>
                  );
                })()}
                {note && (
                  <div className="deck-wizard-note">
                    <p>{note}</p>
                    <button
                      type="button"
                      className="btn-brass deck-wizard-continue"
                      onClick={() => advance(deck, index, answers)}
                    >
                      {t('deckWizardContinue')}
                    </button>
                  </div>
                )}
              </div>
              <div className="deck-wizard-foot">
                <button
                  type="button"
                  className="btn-quiet deck-wizard-back"
                  onClick={() => (index === 0
                    ? (onLibrary ? onLibrary() : setStep({ kind: 'library' }))
                    : setStep({ kind: 'question', deck, index: index - 1, answers, note: null }))}
                >
                  {t('deckWizardBack')}
                </button>
                <button type="button" className="btn-quiet deck-wizard-cancel" onClick={onClose}>{t('deckWizardCancel')}</button>
              </div>
            </>
          );
        })()}
      </div>}
      {helpOpen && !oneLayer && <HelpMeChoose onBegin={(choice, landing) => beginChoice(choice, landing)} onBrowse={leaveHelp} onClose={leaveHelp} returnFocusTo={helpDoorRef.current} />}
    </div>,
    document.body,
  );
}
