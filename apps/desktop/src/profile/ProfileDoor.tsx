// THE DOOR TO HER PROFILE: the first row of Settings (Nick, Dec 2; Fable, Dec 30): her mark, her name, Your Profile. It never opens by itself and says nothing new is there.
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { getCurrentUser } from '../store/currentUser';
import { flushNow } from '../store/persistence';
import { initials, useProfileLook } from './look';

export function ProfileDoor({ navigate }: { navigate: NavigateFunction }) {
  const { t } = useDeskLexicon(), look = useProfileLook(), name = getCurrentUser()?.name?.trim() ?? '';
  return (
    <button type="button" className="wz-you-door" data-you-door="" onClick={() => { flushNow(); navigate('/profile'); }}>
      <i aria-hidden="true" style={look.color ? { background: look.color } : undefined}>{look.letters || initials(name) || 'W'}</i>
      <span><b>{name || t('youTitle')}</b>{name && <span>{t('youTitle')}</span>}</span>
    </button>
  );
}
