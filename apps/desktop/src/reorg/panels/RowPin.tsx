import { useDeskLexicon } from '../../store/deskLexicon';
import { usePinnedHere } from '../pins';
import { togglePinSaved, type PinKind } from '../railSaved';
import { PinMark } from '../pinIcons';

/** THE PIN ON A PAGE'S OR A BOARD'S ROW (Nick, Nov 30: "Boards are pinnable too"): the same button All projects' rows carry. */
export function RowPin({ id, kind, name }: { id: string; kind: PinKind; name: string }) {
  const { t } = useDeskLexicon();
  const pinned = usePinnedHere(id);
  const word = t(pinned ? 'reorgUnpin' : 'reorgPin').replace('{name}', name);
  return (
    <button type="button" className="wz-reorg-row-pin" data-reorg-pin-toggle={id} data-pin-toggle-kind={kind} aria-pressed={pinned} aria-label={word} title={word} onClick={() => togglePinSaved(id, kind)}>
      <PinMark filled={pinned} />
    </button>
  );
}
