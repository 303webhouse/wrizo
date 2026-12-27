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

export function PhoneSettings({ t, name, account }: { t: (k: DeskTermId) => string; /** who is signed in, as she is known */ name: string; account: string | null }): ReactNode {
  const [says, setSays] = useState('');
  const [busy, setBusy] = useState(false);
  const logOut = async () => {
    if (busy || !account) return;
    setBusy(true); setSays('');
    try {
      saveHerWords();
      await sendWaiting(account).catch(() => {});
      const attempt = await attemptSignOut(() => syncForSignOut(), countDirtyRecords);
      const held = (attempt.kind === 'blocked' ? attempt.count : 0) + (await waitingFilesAfterSending()) + waitingNotes(account).length;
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
  return (
    <div className="ph-place" data-phone-settings>
      <h1 className="ph-h">{t('stripSettings')}</h1>
      <div className="ph-set" data-ph-row="account"><span>{t('mobileAccount')}</span><i>{name}</i></div>
      <div className="ph-set" data-ph-row="photos"><span>{t('mobilePhotos')}</span><i>{t('mobilePhotosSmaller')}</i></div>
      <button type="button" className="ph-set ph-set-press" data-ph-row="logout" disabled={busy || !account} onClick={() => void logOut()}><span>{t('myPresetsLogOut')}</span></button>
      {says && <p className="ph-says" role="alert" data-ph-says>{says}</p>}
    </div>
  );
}
