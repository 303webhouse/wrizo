// THEMES ON THE PHONE (VISUAL-B; Fable, Dec 26, 11:21 pm; phone brief 2 and 5): the desktop's four tiles, drawn here in each theme's own letters, and Minimal View. Her pick is kept on this phone and wins here over
// the desk's until she picks another; picking one plays its opening on a blank Note (PhoneOpening.tsx). Page by day or night is not drawn: the phone's light room follows the phone's own setting (mobile.css).
import { useEffect, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import type { ThemeId } from '../store/theme';
import { chooseDress, dressNow, loadFace, minimalNow, setPhoneMinimal } from './dress';
import './phone-mine.css';

const TILES: ReadonlyArray<{ id: ThemeId; name: string; art: ReactNode }> = [
  { id: 'plateau', name: 'Arbor', art: <><svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M80 112C70 92 50 96 36 80M80 112C84 88 66 74 70 52M80 112C98 96 100 74 122 66M36 80C30 70 20 70 12 62M70 52C62 42 64 30 56 22M122 66C134 64 138 52 150 48M70 52C82 44 84 34 96 30" /></svg><b>Arbor</b></> },
  { id: 'machina', name: 'Machina', art: <><b>MACHINA<i /></b><span className="ph-ticks"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></span></> },
  { id: 'flux', name: 'Flux', art: <><span className="ph-brackets" /><b>FLUX</b></> },
  { id: 'nomad', name: 'Nomad', art: <><svg viewBox="0 0 160 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150C40 128 70 150 104 138S146 128 160 134V200H0Z" /><path d="M0 172C36 154 80 176 116 162S150 158 160 160V200H0Z" /></svg><b>nomad</b></> },
  { id: 'volant', name: 'Fugue', art: <><span className="ph-slashes"><i /><i /></span><b>Fugue</b></> },
];

/** A switch row, as the Settings rows stand. */
export function PhoneSwitch({ name, on, onPress, data }: { name: string; on: boolean; onPress: () => void; data: string }): ReactNode {
  return (
    <button type="button" role="switch" aria-checked={on} className="ph-set ph-set-press" data-ph-row={data} onClick={onPress}>
      <span>{name}</span><i className="ph-switch" aria-hidden="true" />
    </button>
  );
}

export function PhoneThemes({ t, onPicked }: { t: (k: DeskTermId) => string; onPicked: () => void }): ReactNode {
  const [now, setNow] = useState<ThemeId>(() => dressNow());
  const [minimal, setMinimal] = useState(() => minimalNow());
  useEffect(() => { loadFace('plateau'); loadFace('flux'); loadFace('nomad'); loadFace('volant'); }, []);   // each tile wears its own letters
  return (
    <div className="ph-place" data-phone-themes>
      <h1 className="ph-h">{t('stripChangeTheme')}</h1>
      <div className="ph-tiles">
        {TILES.map((tile) => (
          <button key={tile.id} type="button" className={`ph-tile ph-tile-${tile.id}`} data-ph-tile={tile.id} aria-label={tile.name} aria-pressed={now === tile.id}
            onClick={() => { chooseDress(tile.id); setNow(tile.id); onPicked(); }}>{tile.art}</button>
        ))}
      </div>
      <PhoneSwitch name={t('mobileMinimalView')} on={minimal} data="minimal" onPress={() => { setPhoneMinimal(!minimal); setMinimal(!minimal); }} />
    </div>
  );
}
