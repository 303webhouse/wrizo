import { useSyncExternalStore } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { presetsHeldBack, subscribePrefs } from './prefsSaved';

// "Some presets are on this device only." (TRUST; Fable ruled the words, Dec 9, 4:53 pm): shown where her presets are listed and in Settings, while the account has no room for them
// (reorg/prefsSaved.ts). Never over her writing. Nothing is drawn otherwise.
export function PresetsHeldNote({ className, item }: { className?: string; item?: boolean }) {
  const { t } = useDeskLexicon();
  const held = useSyncExternalStore(subscribePrefs, presetsHeldBack);
  if (!held) return null;
  const line = <p className={className ?? 'wz-presets-held'} role="status" data-presets-held="">{t('myPresetsHeld')}</p>;
  return item ? <li>{line}</li> : line;   // in a list it brings its own row, so nothing is added while nothing is held
}
