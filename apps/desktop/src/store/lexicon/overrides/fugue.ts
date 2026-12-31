import type { DeskTermId } from '../terms';

// FUGUE'S OWN WORDS: the two doors of Nick's splash (Dec 16: WRITE and RESUME; the sheet sets them in capitals), and no line under it while the app wakes: the splash is its own three lines. Everything else is the one set of words (oneWords.ts).
export const FUGUE_WORDS: Partial<Record<DeskTermId, string>> = {
  authDoorStart: 'Write',
  authDoorResume: 'Resume',
  modeNoticeOn: 'The Light is on',
  modeNoticeOff: 'The Light is off',
  modeNoticeWhere: 'Themes › Customize Fugue',
  splashLoading1: '',
  splashLoading2: '',
  splashLoading3: '',
  splashLoading4: '',
};
