import type { ClipboardEvent, DragEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { COLOUR_SLOTS, SLOT_WORD } from '../colourSlots';
import { colorSlot } from '../parts';
import { HINT_MAX, NAME_MAX, presetBar } from './myPresets';
import type { PresetDraftRow } from './presetRows';

// ONE ROW OF A PRESET AND ITS COLOUR SQUARE, DRAWN (out of PresetEditor.tsx, the same marks; the From My Notes window draws its rows with these). A preset's words are hers: the paste wall stands in each field.

export const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

export const Glyph = ({ d }: { d: string }) => <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1"><path d={d} /></svg>;
export const PLUS = 'M7 2.5v9M2.5 7h9';
export const TRASH = 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4';
export const ASK = 'M7 1.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM5.5 5.5c0-2 3-2 3 0c0 1.2-1.5 1.2-1.5 2.5M7 9.8v.4';

/** The square that shows a row's (or Section's) colour; open, the swatches the other menus draw. `mark` is the data attribute that names it. */
export function PresetColour({ mark, colour, label, open, onToggle, onPick }: { mark: 'data-pe-colour' | 'data-pe-section-colour'; colour: string | undefined; label: string; open: boolean; onToggle: () => void; onPick: (next: string | undefined) => void }) {
  const { t } = useDeskLexicon();
  const slot = colorSlot(colour);
  return (
    <span className="wz-pe-colour">
      <button type="button" className="wz-pe-square" {...{ [mark]: slot ?? colour ?? '' }} style={{ background: colour ? presetBar(colour) : 'transparent' }} aria-label={label} data-tip={label} aria-expanded={open} onClick={onToggle} />
      {open && (
        <span className="wz-pe-swatches" role="group" aria-label={label}>
          {([undefined, ...COLOUR_SLOTS] as const).map((s) => (
            <button key={s ?? 'none'} type="button" className="reorg-part-swatch" data-colour={s} data-part-colour={s ?? 'none'} data-pe-swatch={s ?? 'none'} aria-pressed={slot === (s ?? null) && (!!s || !colour)}
              aria-label={t(s ? SLOT_WORD[s] : 'reorgColourNone')} data-tip={t(s ? SLOT_WORD[s] : 'reorgColourNone')} onClick={() => onPick(s)} />
          ))}
        </span>
      )}
    </span>
  );
}

export function PresetRowItem({ row, at, current, called, marks, grip, colourSquare, onKey, onFocus, onPatch, onRemove }: {
  row: PresetDraftRow; at: number; current: boolean; called: string; marks: Record<string, unknown>; grip: (e: ReactPointerEvent<HTMLElement>) => void; colourSquare: ReactNode;
  onKey: (e: ReactKeyboardEvent<HTMLLIElement>) => void; onFocus: () => void; onPatch: (patch: Partial<PresetDraftRow>) => void; onRemove: () => void;
}) {
  const { t } = useDeskLexicon();
  const remove = t('myPresetRemove').replace('{name}', () => called);
  return (
    <li className="wz-pe-row" data-pe-row={row.id} data-current={current ? '' : undefined} data-pe-proposed={row.proposed ? '' : undefined} style={{ marginLeft: row.level * 22 }} {...marks} onKeyDown={onKey} onFocus={onFocus}>
      <span className="wz-pe-line">
        <button type="button" className="wz-pe-grip" data-pe-grip="" aria-label={`${t('reorgRowGrip')}: ${at + 1}`} title={t('reorgRowGripPlan')} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowRight Alt+ArrowLeft" onPointerDown={grip}>⠿</button>
        {colourSquare}
        <input className="wz-pe-text" data-pe-text="" type="text" maxLength={NAME_MAX} autoComplete="off" value={row.name} placeholder={t('myPresetRowName')} aria-label={t('myPresetRowName')}
          onChange={(e) => onPatch({ name: e.target.value })} onPaste={wall} onDrop={wall} />
        <span className="wz-pe-level" data-pe-level="">{t('myPresetLevel').replace('{n}', String(row.level + 1))}</span>
        <button type="button" className="wz-pe-icon" data-pe-remove="" aria-label={remove} data-tip={remove} onClick={onRemove}><Glyph d={TRASH} /></button>
      </span>
      {row.ask !== undefined && (
        <span className="wz-pe-asking">
          <Glyph d={ASK} />
          <input className="wz-pe-ask" data-pe-ask="" type="text" maxLength={HINT_MAX} autoComplete="off" value={row.ask} placeholder={t('myPresetAskName')} aria-label={t('myPresetAskName')}
            onChange={(e) => onPatch({ ask: e.target.value })} onPaste={wall} onDrop={wall} />
        </span>
      )}
    </li>
  );
}
