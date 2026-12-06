import { useEffect, useRef } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';

// THE INTAKE'S THEME TILES (FIX places them, piece E; Fable, Dec 6, 2:52 am: "place them between 'Pick Your Theme ›' and the account box ... a press on Arbor or Machina keeps the pick on the intake's record and goes on
// to the account box; a greyed tile does nothing. Build the step now against a plain stand-in tile; VISUAL-B's component drops in"). `IntakeTile` below is that stand-in: VISUAL-B's tile replaces it and keeps its props.
// Only Arbor and Machina are open. Flux, Nomad and Fugue are greyed and tell their word count on the pointer (always, on touch); Fugue's name is a secret until the pointer.
export type TileId = 'plateau' | 'machina' | 'flux' | 'nomad' | 'volant';
export interface TileProps { id: TileId; name: string; open: boolean; fresh?: boolean; label: string; onPick?: () => void }

export function IntakeTile({ id, name, open, fresh, label, onPick }: TileProps) {
  const { t } = useDeskLexicon();
  const shown = id === 'volant' ? '//' : name;
  return (
    <button type="button" className="wz-intake-tile" data-intake-tile={id} data-open={open ? 'true' : 'false'} aria-disabled={open ? undefined : 'true'} onClick={open ? onPick : undefined}>
      <span className="wz-intake-tile-name" aria-hidden={id === 'volant' ? 'true' : undefined}>{shown}</span>
      {fresh && <span className="wz-intake-tile-fresh">{t('intakeTileFresh')}</span>}
      <span className="wz-intake-tile-label">{label}</span>
    </button>
  );
}

export function IntakeTiles({ onPick }: { onPick: (theme: 'plateau' | 'machina') => void }) {
  const { t } = useDeskLexicon();
  const first = useRef<HTMLDivElement>(null);
  // the Page behind has stopped taking keys; the first open tile takes the keyboard a moment after the row appears, so a key still held cannot press it
  useEffect(() => {
    const id = window.setTimeout(() => first.current?.querySelector<HTMLButtonElement>('[data-open="true"]')?.focus(), 700);
    return () => window.clearTimeout(id);
  }, []);
  const start = (name: string) => t('intakeTileStart').replace('{name}', name);
  return (
    <div className="wz-intake-tiles" ref={first} role="group" aria-label={t('intakePick')}>
      <IntakeTile id="plateau" name="Arbor" open label={start('Arbor')} onPick={() => onPick('plateau')} />
      <IntakeTile id="machina" name="Machina" open fresh label={start('Machina')} onPick={() => onPick('machina')} />
      <IntakeTile id="flux" name="Flux" open={false} label={`Flux · ${t('chooserFluxAt')}`} />
      <IntakeTile id="nomad" name="Nomad" open={false} label={`Nomad · ${t('intakeTileNomadAt')}`} />
      <IntakeTile id="volant" name="Fugue" open={false} label={`Fugue · ${t('intakeTileFugueAt')}`} />
    </div>
  );
}
