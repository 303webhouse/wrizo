import { useAskBeforeDelete, setAskBeforeDelete } from '../../store/deleteGate';
import { useNoAi, setNoAi } from '../../store/noAi';
import { FreePromptsSwitch } from '../FreePromptsSwitch';
import { useThemePrefs, setThemePrefs } from '../../store/themePrefs';
import { setOfferNames, useOfferNames } from '../../store/nameOfferPref';
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useNoDictate } from '../DictateButton';
import { getCurrentUser } from '../../store/currentUser';
import { requestLogout } from '../../store/logoutRequest';
import { PresetsHeldNote } from '../../reorg/PresetsHeldNote';
import { useSigningOut } from '../../store/useSigningOut';
import { useTheme } from '../../store/theme';
import { useCast, setCast } from '../../store/themeCast';
import { useTurnSound, setTurnSound } from '../../store/pageTurnSound';
import { FullscreenToggle, SyncIndicator } from '../ChromeControls';
import { InkTip } from '../ink/InkTip';
import { castSwatch } from '../settings/ToneSeg';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { contactLine, fetchContact } from '../../store/contact';
import { alphaStore, useAlpha } from '../../store/alphaRecord';
import { totalsOutStore, useTotalsOut } from '../../store/totalsOut';
import { useStaffActions, staffWhatWord, staffDay } from '../../store/staffActions';
import { supportCopyStore, useSupportCopy } from '../../store/supportCopy';
import { openEntryFromAddress } from '../../store/supportCopyEntry';
import { downloadEverything } from '../../store/accountExport';
import { saveHerWords } from '../../store/saveHerWords';
import { deleteMyAccount, deleteWordMatches } from '../../store/accountDelete';
import { AppSwitch } from '../settings/Seg';
import { setForwardLock, useForwardLock } from '../../store/forwardLock';
import { ShortcutsFold } from '../settings/ShortcutsFold';
import { ProfileDoor } from '../../profile/ProfileDoor';
import { profileOpen } from '../../profile/gate';

// ---------------------------------------------------------------------------
// Settings (site-wide) — "what exists today ... invent nothing" (S3's own
// words): the SAME Sign out/Sync/Fullscreen controls GlobalHeader's corner
// cluster already carries, reused via components/ChromeControls.tsx, not
// rebuilt. Explicitly distinct from the sliver-foot gear (page/writing
// customization, FX3's own addition) — this category never touches it.
// ---------------------------------------------------------------------------
export function CascadeSettingsPanel({ navigate, more }: { navigate: NavigateFunction; /** the new rail's own rows (the rail's names; Page defaults and the Session), where a theme has it */ more?: { names: ReactNode; questions: ReactNode; /** her goal and the timer, first of all */ goal: ReactNode; folds: ReactNode } }) {
  const { t } = useDeskLexicon();
  const authed = !!getCurrentUser();
  const signingOut = useSigningOut();
  const askBeforeDelete = useAskBeforeDelete();
  const noDictate = useNoDictate();
  const noAi = useNoAi();
  const fadeMenus = useThemePrefs().fade === 'on';   // the old Fade pref, which the dissolve already reads (store/themePrefs.ts); On by default
  const offerNames = useOfferNames();
  const forwardLock = useForwardLock();
  const [account, setAccount] = useState(false);   // closed at each opening; nothing is kept
  const theme = useTheme();
  const cast = useCast();
  const casts = useRef<HTMLDivElement>(null);   // the Shade row's two swatches name themselves (InkTip)
  const turnSound = useTurnSound(theme);
  // TRUST T2: "Download everything" (store/accountExport.ts). It changes nothing; it says what it is doing and whether it worked.
  const [download, setDownload] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  const runDownload = () => {
    saveHerWords();   // the file is built from the saved copy, so words still waiting in an editor (a screenplay's last two seconds) are saved first
    setDownload('busy');
    void downloadEverything().then((r) => setDownload(r === 'ok' ? 'done' : 'failed'));
  };
  // TRUST T3: "Delete my account" (store/accountDelete.ts). Inline, inside this panel (chrome, never the page): what happens, a way to download first, the word to type, and a way out. A yes signs her out here at once.
  const [del, setDel] = useState<'closed' | 'open' | 'busy' | 'failed'>('closed');
  const [word, setWord] = useState('');
  // TRUST T4: who to write to inside the 14 days. The address is the owner's Railway setting, read from the server when the box opens (store/contact.ts); with no address the line is simply not shown.
  const [contact, setContact] = useState<string | null>(null);
  useEffect(() => {
    if (del === 'closed') return undefined;
    let live = true;
    void fetchContact().then((c) => { if (live) setContact(c); });
    return () => { live = false; };
  }, [del]);
  const writeTo = contactLine(t('settingsDeleteWriteTo'), contact);
  const alpha = useAlpha();
  const [shareFailed, setShareFailed] = useState(false);
  const totalsOut = useTotalsOut();
  const [outFailed, setOutFailed] = useState(false);
  const staffList = useStaffActions();
  const supportCopy = useSupportCopy();
  const [copyResult, setCopyResult] = useState<'sent' | 'limit' | 'too_big' | 'failed' | null>(null);
  const runDelete = () => {
    setDel('busy');
    void deleteMyAccount().then((r) => { if (r !== 'ok') setDel('failed'); });
  };
  const shadeRow = (
    <>
      {/* the Shade row (the store calls it the cast) exists only under Machina: the stored value is kept across themes but means nothing outside it [CascadePanels §17]. One choice, one set of words with Themes' Customize (Fable, Dec 4). */}
      {theme === 'machina' && (
        <div className="wz-cascade-row wz-cascade-cast" role="group" aria-label={t('themesShade')} ref={casts}>
          <span>{t('themesShade')}</span>
          {(['cool', 'neutral'] as const).map((c) => (
            <button key={c} type="button" className={`wz-cascade-action${cast === c ? ' active' : ''}`} aria-pressed={cast === c} data-cast-option={c} aria-label={t(c === 'cool' ? 'themesShadeCool' : 'themesShadeWarm')} data-tip={t(c === 'cool' ? 'themesShadeCool' : 'themesShadeWarm')} onClick={() => setCast(c)}>
              {castSwatch(c)}
            </button>
          ))}
          <InkTip root={casts} />
        </div>
      )}
    </>
  );
  const soundRow = (
    <>
      {/* #63: the page's turn is a sound, never an animation; this is its switch, remembered per theme on this device (store/pageTurnSound.ts) */}
      {more ? (
        <div className="wz-cascade-row wz-cascade-turnsound">
          <AppSwitch name="turnSound" label="Page-Turn Sound" on={turnSound === 'on'} onPick={(on) => setTurnSound(theme, on ? 'on' : 'off')} />
        </div>
      ) : (
        <div className="wz-cascade-row wz-cascade-turnsound" role="group" aria-label="Page-turn sound">
          <span>Page-turn sound</span>
          {(['on', 'off'] as const).map((v) => (
            <button key={v} type="button" className={`wz-cascade-action${turnSound === v ? ' active' : ''}`} aria-pressed={turnSound === v} data-turn-sound-option={v} onClick={() => setTurnSound(theme, v)}>
              {v === 'on' ? 'On' : 'Off'}
            </button>
          ))}
        </div>
      )}
    </>
  );
  const fullRow = (
    <>
      <div className="wz-cascade-row"><FullscreenToggle /></div>
    </>
  );
  const syncRow = (
    <>
      <div className="wz-cascade-row"><SyncIndicator /></div>
    </>
  );
  const downloadRow = (
    <>
      <div className="wz-cascade-row wz-cascade-download" role="group" aria-label={t('settingsDownloadAll')}>
        <button type="button" className="wz-cascade-action" data-download-everything title={t('settingsDownloadAllNote')} onClick={runDownload} disabled={download === 'busy'}>{t('settingsDownloadAll')}</button>
        <span role="status" aria-live="polite" className="wz-cascade-download-note">
          {download === 'busy' ? t('settingsDownloadBusy') : download === 'done' ? t('settingsDownloadDone') : download === 'failed' ? t('settingsDownloadFailed') : more ? null : t('settingsDownloadAllNote')}
        </span>
      </div>
    </>
  );
  const legalRow = (
    <>
      {/* TRUST T4: the privacy notice and the terms. Both open in a NEW tab, so the writing in front of her is never replaced (PAGE IS PRIMARY: a departure needs a stateful return, and a new tab leaves the page as it is). */}
      <div className="wz-cascade-row wz-cascade-legal">
        <a className="wz-cascade-action" href="#/privacy" target="_blank" rel="noopener">{t('settingsPrivacy')}</a>
        <a className="wz-cascade-action" href="#/terms" target="_blank" rel="noopener">{t('settingsTerms')}</a>
      </div>
    </>
  );
  const fadeRow = (
    <>
      {/* TRUST (Nick, Dec 18, 11:03 am: "we need an option in all the themes for a User to turn off the menu fade. Some may find that distracting/annoying"): the one switch, the same place in every theme. Off, the bars stay up while she types */}
      <button type="button" className="wz-cascade-switch" role="switch" data-fade-menus aria-checked={fadeMenus ? 'true' : 'false'} onClick={() => setThemePrefs({ fade: fadeMenus ? 'off' : 'on' })}>
        <span>{t('settingsFadeMenus')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
    </>
  );
  const offerRow = (
    <>
      {/* MOBILE-B (Fable, Dec 24): beside it, the offer under her caret when she types a Card's name (components/NameOffer.tsx) */}
      <button type="button" className="wz-cascade-switch" role="switch" data-offer-names aria-checked={offerNames ? 'true' : 'false'} onClick={() => setOfferNames(!offerNames)}>
        <span>{t('settingsOfferNames')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
    </>
  );
  const askRow = (
    <>
      {/* BOARD CONTEXT MENU: the one setting for every delete - ticking "Don't ask me again" in the dialog turns it off; this turns it back on (per device) */}
      <button type="button" className="wz-cascade-switch" role="switch" data-ask-delete aria-checked={askBeforeDelete ? 'true' : 'false'} onClick={() => setAskBeforeDelete(!askBeforeDelete)}>
        <span>{t('settingsAskBeforeDelete')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
    </>
  );
  const noAiRows = (
    <>
      <FreePromptsSwitch />
      {/* TUTOR-B D6 (PANEL; Nick, Dec 1, 2:10 pm): "No AI", saved with the account (store/noAi.ts). On, no word of hers goes to any AI and every AI door is gone, not greyed */}
      <button type="button" className="wz-cascade-switch" role="switch" data-no-ai aria-checked={noAi ? 'true' : 'false'} onClick={() => setNoAi(!noAi)}>
        <span>{t('settingsNoAi')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
      <div className="wz-cascade-row"><span className="wz-cascade-download-note">{t('settingsNoAiNote')}</span></div>
    </>
  );
  const shareRows = (
    <>
      {/* TRUST Q5: only for an invited Alpha writer: the doors she opens, on or off (store/alphaRecord.ts). Off deletes what is held, at once. Everyone else sees nothing here */}
      {alpha.invited && (
        <>
          <button type="button" className="wz-cascade-switch" role="switch" data-share-doors aria-checked={alpha.on ? 'true' : 'false'} title={t('settingsShareDoorsNote')} onClick={() => { setShareFailed(false); void alphaStore.answer(!alpha.on).then((r) => setShareFailed(r !== 'ok')); }}>
            <span>{t('settingsShareDoors')}</span>
            <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
          </button>
          <div className="wz-cascade-row"><span className="wz-cascade-download-note" role="status">{shareFailed ? t('alphaCardFailed') : more ? null : t('settingsShareDoorsNote')}</span></div>
        </>
      )}
    </>
  );
  const totalsRows = (
    <>
      {/* TRUST S7a Q12: shown only once the server says the switch is there (store/totalsOut.ts): a Settings row, it moves no page and covers none */}
      {totalsOut.available && (
        <>
          <button type="button" className="wz-cascade-switch" role="switch" data-totals-out aria-checked={totalsOut.out ? 'true' : 'false'} onClick={() => { setOutFailed(false); void totalsOutStore.answer(!totalsOut.out).then((r) => setOutFailed(r !== 'ok')); }}>
            <span>{t('settingsTotalsOut')}</span>
            <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
          </button>
          <div className="wz-cascade-row"><span className="wz-cascade-download-note" role="status">{outFailed ? t('alphaCardFailed') : t('settingsTotalsOutNote')}</span></div>
        </>
      )}
    </>
  );
  const supportRows = (
    <>
      {/* TRUST S7d Q15: "Send this to Wrizo", only once the server says it is there (store/supportCopy.ts): a Settings row with a button, it moves no page and covers none, and nothing is sent until she presses it */}
      {supportCopy.available && (
        <>
          <div className="wz-cascade-row" role="group" aria-label={t('settingsSendCopy')}>
            <button type="button" className="wz-cascade-action" data-support-copy disabled={supportCopy.left === 0} onClick={() => { const open = openEntryFromAddress(); if (!open) { setCopyResult('failed'); return; } void supportCopyStore.send(open.kind, open.record).then(setCopyResult); }}>{t('settingsSendCopy')}</button>
          </div>
          <div className="wz-cascade-row"><span className="wz-cascade-download-note" role="status">{copyResult === 'sent' ? t('supportCopySent') : copyResult === 'limit' ? t('supportCopyLimit') : copyResult === 'too_big' ? t('supportCopyTooBig') : copyResult === 'failed' ? t('supportCopyFailed') : t('settingsSendCopyNote')}</span></div>
        </>
      )}
    </>
  );
  const staffRow = (
    <>
      {/* TRUST S7c Q14: what staff did on her account, only once the server says the list is there (store/staffActions.ts): a Settings row, it moves no page and covers none */}
      {staffList.available && !(more && staffList.items.length === 0) && (
        <div className="wz-cascade-row" data-staff-actions role="group" aria-label={t('settingsStaffList')}>
          <span>{t('settingsStaffList')}</span>
          {staffList.items.length === 0
            ? <span className="wz-cascade-download-note">{t('settingsStaffNone')}</span>
            : <ul className="wz-cascade-download-note">{staffList.items.map((x, i) => <li key={i}>{staffDay(x.day)} · {staffWhatWord(x.what, t)} · {x.why}</li>)}</ul>}
        </div>
      )}
    </>
  );
  const presetsNote = (
    <>
      <PresetsHeldNote className="wz-cascade-download-note" />
    </>
  );
  const signOutRow = (
    <>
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
    </>
  );
  const deleteRow = (
    <>
      {authed && (
        <div className="wz-cascade-row wz-cascade-delete" data-delete-account>
          {del === 'closed' ? (
            <button type="button" className="wz-cascade-action" data-delete-open onClick={() => setDel('open')}>{t('settingsDeleteAccount')}</button>
          ) : (
            <div role="group" aria-label={t('settingsDeleteAccount')} className="wz-cascade-delete-box">
              <p>{t('settingsDeleteWhat')}</p>
              {writeTo !== null && <p>{writeTo}</p>}
              <button type="button" className="wz-cascade-action" disabled={download === 'busy'} onClick={runDownload}>{t('settingsDownloadAll')}</button>
              <label>
                <span>{t('destructiveTypeToGo').replace('{phrase}', () => 'delete')}</span>
                <input type="text" value={word} autoComplete="off" spellCheck={false} onChange={(e) => setWord(e.target.value)} />
              </label>
              <button type="button" className="wz-cascade-action" data-delete-go disabled={del === 'busy' || !deleteWordMatches(word)} onClick={runDelete}>{del === 'busy' ? t('settingsDeleteBusy') : t('settingsDeleteAccount')}</button>
              <button type="button" className="wz-cascade-action" disabled={del === 'busy'} onClick={() => { setDel('closed'); setWord(''); }}>{t('settingsDeleteKeep')}</button>
              {del === 'failed' && <span role="alert">{t('settingsDeleteFailed')}</span>}
            </div>
          )}
        </div>
      )}
    </>
  );
  // DICTATE (TUTOR-B; FIX's plan: no button where the browser cannot listen on the machine, and Settings says why in one line)
  // PIECE O (MOBILE-B; the build brief): two switches other pieces hand over, and the account behind one row
  const eraseRow = (
    <button type="button" className="wz-cascade-switch" role="switch" data-no-erasing aria-checked={forwardLock ? 'true' : 'false'} onClick={() => setForwardLock(!forwardLock)}>
      <span>{t('settingsNoErasing')}</span>
      <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
    </button>
  );
  const dictateRow = noDictate ? <div className="wz-cascade-row"><span className="wz-cascade-download-note" data-settings-dictate="">{t('dictateNone')}</span></div> : null;
  // THE RAIL'S SETTINGS (piece O; the build brief, Dec 25): Writing, AI, Pages, and under the panel's one line Your Account, which holds what concerns the
  // account and not the writing. An explaining line stands only under No AI, Leave me out of the totals and Send this to Wrizo; the others are tips.
  const accountShown = account || (typeof window !== 'undefined' && !!(window as unknown as { __wrizoAccountOpen?: boolean }).__wrizoAccountOpen);
  // she opens it at the panel's foot: the panel alone is scrolled until what it holds is seen (the walk, Dec 25: on a short window only the arrow turned). Never scrollIntoView: that may move the window's own layout.
  const accountRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const held = account ? accountRef.current : null;
    let box = held?.parentElement ?? null;
    while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (held && box) box.scrollTop += Math.max(0, held.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom);
  }, [account]);
  if (more) {
    return (
      <div className="wz-cascade-panel-body wz-set">
        {profileOpen() && <ProfileDoor navigate={navigate} />}
        <h4 className="wz-set-head">{t('settingsHeadWriting')}</h4>
        {more.goal}{fadeRow}{more.names}{soundRow}{offerRow}{more.questions}{eraseRow}{askRow}
        <h4 className="wz-set-head">{t('settingsHeadAi')}</h4>
        {noAiRows}{dictateRow}
        <h4 className="wz-set-head">{t('settingsHeadPages')}</h4>
        {more.folds}<ShortcutsFold />{fullRow}
        <div className="wz-set-foot">
          <button type="button" className="wz-set-door" data-account-fold aria-expanded={accountShown} onClick={() => setAccount((o) => !o)}>{t('settingsYourAccount')}</button>
          {accountShown && (
            <div className="wz-set-account" data-account="" ref={accountRef}>
              {downloadRow}{totalsRows}{supportRows}{staffRow}{shareRows}{presetsNote}{syncRow}{legalRow}{signOutRow}{deleteRow}
            </div>
          )}
        </div>
      </div>
    );
  }
  // the old look keeps its order
  return (
    <div className="wz-cascade-panel-body">
      {shadeRow}{soundRow}{fullRow}{syncRow}{downloadRow}{legalRow}{fadeRow}{offerRow}{askRow}{dictateRow}{noAiRows}{shareRows}{totalsRows}{supportRows}{staffRow}{presetsNote}{signOutRow}{deleteRow}
    </div>
  );
}

