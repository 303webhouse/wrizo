import { useAskBeforeDelete, setAskBeforeDelete } from '../../store/deleteGate';
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { getCurrentUser } from '../../store/currentUser';
import { requestLogout } from '../../store/logoutRequest';
import { useSigningOut } from '../../store/useSigningOut';
import { useTheme } from '../../store/theme';
import { useCast, setCast } from '../../store/themeCast';
import { useTurnSound, setTurnSound } from '../../store/pageTurnSound';
import { FullscreenToggle, SyncIndicator } from '../ChromeControls';
import { useState } from 'react';
import { downloadEverything } from '../../store/accountExport';
// ---------------------------------------------------------------------------
// Settings (site-wide) — "what exists today ... invent nothing" (S3's own
// words): the SAME Sign out/Sync/Fullscreen controls GlobalHeader's corner
// cluster already carries, reused via components/ChromeControls.tsx, not
// rebuilt. Explicitly distinct from the sliver-foot gear (page/writing
// customization, FX3's own addition) — this category never touches it.
// ---------------------------------------------------------------------------
export function CascadeSettingsPanel({ navigate }: { navigate: NavigateFunction }) {
  const { t } = useDeskLexicon();
  const authed = !!getCurrentUser();
  const signingOut = useSigningOut();
  const askBeforeDelete = useAskBeforeDelete();
  const theme = useTheme();
  const cast = useCast();
  const turnSound = useTurnSound(theme);
  // TRUST T2: "Download everything" (store/accountExport.ts). It changes nothing; it says what it is doing and whether it worked.
  const [download, setDownload] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  const runDownload = () => {
    setDownload('busy');
    void downloadEverything().then((r) => setDownload(r === 'ok' ? 'done' : 'failed'));
  };
  return (
    <div className="wz-cascade-panel-body">
      {/* the Cast row exists only under Machina: the stored value is kept across themes but means nothing outside it [CascadePanels §17] */}
      {theme === 'machina' && (
        <div className="wz-cascade-row wz-cascade-cast" role="group" aria-label="Cast">
          <span>Cast</span>
          {(['cool', 'neutral'] as const).map((c) => (
            <button key={c} type="button" className={`wz-cascade-action${cast === c ? ' active' : ''}`} aria-pressed={cast === c} data-cast-option={c} onClick={() => setCast(c)}>
              {c === 'cool' ? 'Cool' : 'Neutral'}
            </button>
          ))}
        </div>
      )}
      {/* #63: the page's turn is a sound, never an animation; this is its switch, remembered per theme on this device (store/pageTurnSound.ts) */}
      <div className="wz-cascade-row wz-cascade-turnsound" role="group" aria-label="Page-turn sound">
        <span>Page-turn sound</span>
        {(['on', 'off'] as const).map((v) => (
          <button key={v} type="button" className={`wz-cascade-action${turnSound === v ? ' active' : ''}`} aria-pressed={turnSound === v} data-turn-sound-option={v} onClick={() => setTurnSound(theme, v)}>
            {v === 'on' ? 'On' : 'Off'}
          </button>
        ))}
      </div>
      <div className="wz-cascade-row"><FullscreenToggle /></div>
      <div className="wz-cascade-row"><SyncIndicator /></div>
      <div className="wz-cascade-row wz-cascade-download" role="group" aria-label={t('settingsDownloadAll')}>
        <button type="button" className="wz-cascade-action" data-download-everything onClick={runDownload} disabled={download === 'busy'}>{t('settingsDownloadAll')}</button>
        <span role="status" aria-live="polite" className="wz-cascade-download-note">
          {download === 'busy' ? t('settingsDownloadBusy') : download === 'done' ? t('settingsDownloadDone') : download === 'failed' ? t('settingsDownloadFailed') : t('settingsDownloadAllNote')}
        </span>
      </div>
      {/* BOARD CONTEXT MENU: the one setting for every delete - ticking "Don't ask me again" in the dialog turns it off; this turns it back on (per device) */}
      <button type="button" className="wz-cascade-switch" role="switch" aria-checked={askBeforeDelete ? 'true' : 'false'} onClick={() => setAskBeforeDelete(!askBeforeDelete)}>
        <span>{t('settingsAskBeforeDelete')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
      {authed && (
        <button
          type="button"
          className="wz-cascade-action"
          onClick={() => { requestLogout(); }}
          disabled={signingOut}
        >
          {signingOut ? t('logoutSigningOut') : t('cascadeSettingsSignOut')}
        </button>
      )}
    </div>
  );
}

