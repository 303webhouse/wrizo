// SETTINGS ON THE PHONE (VISUAL-B; Fable, Dec 26, 11:21 pm; phone brief 5): only what exists. Account (who is signed in), Photos (the phone keeps them smaller: photo.ts), Log Out. Letter Size and Help are not
// drawn: the phone has neither. Log Out takes nothing away that has not reached her account: it waits, and says how many, until the last one has.
import { useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { apiLogout } from '../store/api';
import { countDirtyRecords, resetLocalData } from '../store/persistence';
import { clearLastSyncAt, stopSync, syncForSignOut } from '../store/sync';
import { dropWaitingFiles, waitingFilesAfterSending } from '../store/files';
import { attemptSignOut, endServerSession } from '../store/logoutGuard';
import { markSignedOutHere } from '../store/signedOutHere';
import { saveHerWords } from '../store/saveHerWords';
import { clearLastPlace } from '../store/lastPlace';
import { clearAllTalk } from '../store/tutorTalk';
import { sendWaiting, waitingNotes } from './sendNote';
import './phone-mine.css';
import { lettersNow, setLetters, SIZES, type Letters } from './letters';

export function PhoneSettings({ t, name, account }: { t: (k: DeskTermId) => string; /** who is signed in, as she is known */ name: string; account: string | null }): ReactNode {
  const [says, setSays] = useState('');
  const [busy, setBusy] = useState(false);
  const logOut = async () => {
    if (busy || !account) return;
    setBusy(true); setSays('');
    try {
      saveHerWords();
      await sendWaiting().catch(() => {});
      const attempt = await attemptSignOut(() => syncForSignOut(), countDirtyRecords);
      const held = (attempt.kind === 'blocked' ? attempt.count : 0) + (await waitingFilesAfterSending()) + waitingNotes().length;
      if (held > 0) { setSays(t(held === 1 ? 'mobileLogOutHeldOne' : 'mobileLogOutHeld').replace('{n}', String(held))); return; }
      await endServerSession(apiLogout);
      markSignedOutHere();
      clearLastPlace();
      stopSync();
      clearLastSyncAt();
      resetLocalData(account);
      await dropWaitingFiles(account).catch(() => {});
      clearAllTalk();
      window.location.replace(window.location.pathname);
    } finally { setBusy(false); }
  };
  const [letters, setSize] = useState<Letters>(() => lettersNow());
  return (
    <div className="ph-place" data-phone-settings>
      <h1 className="ph-h">{t('stripSettings')}</h1>
      <div className="ph-set" data-ph-row="account"><span>{t('mobileAccount')}</span><i>{name}</i></div>
      <div className="ph-set" data-ph-row="letters">
        <span>{t('mobileLetterSize')}</span>
        <span className="ph-letters" role="group" aria-label={t('mobileLetterSize')}>
          {SIZES.map((v) => <button key={v} type="button" data-letter-size={v} aria-pressed={letters === v} aria-label={t(v === 'small' ? 'typeSmaller' : v === 'large' ? 'typeLarger' : 'inkNibRegular')} onClick={() => { setLetters(v); setSize(v); }}><span aria-hidden="true">A</span></button>)}
        </span>
      </div>
      <div className="ph-set" data-ph-row="photos"><span>{t('mobilePhotos')}</span><i>{t('mobilePhotosSmaller')}</i></div>
      <button type="button" className="ph-set ph-set-press" data-ph-row="logout" disabled={busy || !account} onClick={() => void logOut()}><span>{t('myPresetsLogOut')}</span></button>
      {says && <p className="ph-says" role="alert" data-ph-says>{says}</p>}
    </div>
  );
}
