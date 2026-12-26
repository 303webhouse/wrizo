import { useEffect, type MutableRefObject, type Dispatch, type SetStateAction } from 'react';
import { setFirstRunComplete } from '../../store/firstRun';
import { setFirstRunGateActive } from '../../store/firstRunGateActive';
import { useMonotonicWordCount } from '../../components/FirstRunGate';

// HB1 F1 — the gate's fixed instrument: 100 whitespace-delimited words.
export const FIRST_RUN_WORD_TARGET = 100;

export function useFirstRunGate({ framed, firstRunGateRequested, gateUnlocked, text, setGateUnlocked, onReached }: {
  framed: boolean;
  firstRunGateRequested: MutableRefObject<boolean>;
  gateUnlocked: boolean;
  text: string;
  setGateUnlocked: Dispatch<SetStateAction<boolean>>;
  /** the hundredth word has just come: the host's own act (the Page goes over into Draft) */
  onReached?: () => void;
}) {
  const gateActive = framed && firstRunGateRequested.current && !gateUnlocked;
  const gateWords = useMonotonicWordCount(text, gateActive);
  const gateReached = gateActive && gateWords >= FIRST_RUN_WORD_TARGET;

  useEffect(() => {
    setFirstRunGateActive(gateActive);
    return () => setFirstRunGateActive(false);
  }, [gateActive]);

  // flourish-v3 §4: she chose her theme before she wrote (ThemeChooser), so the 100th word opens the desk itself - no second choice
  useEffect(() => {
    if (!gateReached) return;
    setFirstRunComplete(true);
    setGateUnlocked(true);
    onReached?.();
  }, [gateReached, setGateUnlocked]);   // eslint-disable-line react-hooks/exhaustive-deps

  return { gateActive, gateWords, gateReached };
}
