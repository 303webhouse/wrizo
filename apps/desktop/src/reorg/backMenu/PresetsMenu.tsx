import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { PLAN_PRESETS, type PlanPreset } from './planPresets';
import { STRUCTURE_NOTES } from '../presetNotes';
import { PresetNoteButton } from '../PresetNote';
import { CompareStructures } from './CompareStructures';
import { PresetsHeldNote } from '../PresetsHeldNote';
import { familyOf, type FamilyId } from '../doors/doorData';

// Her Page's own kind of structure stands first, the rest after it, each in the order it had: a novelist's list opened on Stasis Theory (Fable, Dec 25)
const LEAD: Readonly<Record<string, readonly FamilyId[]>> = { script: ['script', 'fiction'], paper: ['academic'], work: ['business', 'journalism'], article: ['journalism', 'business'] };
export const presetsFor = (kind = ''): PlanPreset[] => {
  const lead: readonly (FamilyId | null)[] = LEAD[kind] ?? ['fiction', 'script'], place = (p: PlanPreset) => { const i = lead.indexOf(familyOf('structure', p.id)); return i < 0 ? lead.length : i; };
  return [...PLAN_PRESETS].sort((x, y) => place(x) - place(y));
};

// THE PRESETS CONTROL (planPresets.ts), one for both places a starting shape can be loaded: the Back menu's PLAN tab (BackPlan.tsx) and a Board's Plan (Outline) view (BoardProjection.tsx). A button that opens the
// three presets by name; a press loads one and closes the list. Whatever loads is the caller's (it writes the rows: planPresetOps.ts presetBoxes).
// MY PRESETS (PRESETS-B, step 2; BackPlan.tsx under ?plans=1): `onSave` adds "Save as Preset" at the very foot (SaveAsPreset.tsx). It stays a WORD in a list of names: no simple icon says it.
// `onMine` adds "My Presets" under the built-in structures (PresetPicker.tsx).
// THE PLAN'S BASICS (?plans=1, BackPlan.tsx): `openNonce` opens the list when the empty Plan's "From a Preset" is pressed, and `onSections` adds "From My Sections" (A Plan From My Sections) at the foot of the list. Neither is passed with the switch off; nor is `beside`, a control on the button's line (the Plan tab's Walk).
export function PresetsMenu({ t, disabled, onPick, openNonce, onSections, sectionsDisabled, onSave, onMine, beside, sets, play, mark, kind }: { /** her Page's kind: its own structures come first */ kind?: string; /** drawn as the small mark in the menu's head, beside the × */ mark?: boolean; t: (k: DeskTermId) => string; disabled?: boolean; onPick: (preset: PlanPreset) => void; openNonce?: number; onSave?: () => void; onMine?: () => void; onSections?: () => void; sectionsDisabled?: boolean; beside?: ReactNode; sets?: readonly PlanPreset[]; play?: PlanPreset[]}) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (openNonce) { setOpen(true); setComparing(false); } }, [openNonce]);
  const [comparing, setComparing] = useState(false);   // Compare Structures (item 18): a view of two structures in place of the list; it writes nothing
  const compareBtn = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null);
  // IT SHUTS BY ITSELF (Fable, Dec 31): on Esc before the menu it stands in, and at a press anywhere else. Esc shut the whole menu, and the list stood open over her Plan when she came back. A "?" open in it has its own Esc first
  useEffect(() => {
    if (!open || comparing) return undefined;
    const key = (e: KeyboardEvent) => { if (e.key !== 'Escape' || e.defaultPrevented || box.current?.querySelector('[data-preset-note] [aria-expanded="true"]')) return; e.preventDefault(); e.stopPropagation(); setOpen(false); box.current?.querySelector<HTMLButtonElement>('[data-plan-presets]')?.focus({ preventScroll: true }); };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', key, true); document.addEventListener('pointerdown', away, true);
    return () => { window.removeEventListener('keydown', key, true); document.removeEventListener('pointerdown', away, true); };
  }, [open, comparing]);
  return (
    <div ref={box} className="wz-back-plan-presets" data-plan-presets-menu="">
      <button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-presets="" aria-expanded={open} aria-haspopup="true" disabled={disabled} aria-label={mark ? t('planEmptyPreset') : t('reorgPlanPresetsLabel')} title={mark ? t('planEmptyPreset') : undefined} data-mark={mark ? '' : undefined} onClick={() => setOpen((o) => !o)}>{mark ? <span aria-hidden="true">▾</span> : t('reorgPlanPresets')}</button>
      {beside}
      {open && comparing && (
        <CompareStructures t={t} onPick={(p) => { setComparing(false); setOpen(false); onPick(p); }} onClose={() => { setComparing(false); window.setTimeout(() => compareBtn.current?.focus(), 0); }} />
      )}
      {open && !comparing && (
        <ul className="wz-back-plan-preset-list" data-plan-preset-list="">
          {/* A PLAY'S OWN, first (SCRIPT, Dec 24): passed by a stage play's Structure tab alone */}
          {play && <li className="wz-plan-set-head" data-plan-play-head="">{t('reorgPresetGroupStage')}</li>}
          {play?.map((p) => <li key={p.id}><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-preset={p.id} onClick={() => { setOpen(false); onPick(p); }}>{t(p.name)}</button></li>)}
          {presetsFor(kind).map((p) => {
            const note = STRUCTURE_NOTES[p.id];   // the new structures carry a "?" (presetNotes.ts); the live three stay as they were
            return <li key={p.id}><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-preset={p.id} onClick={() => { setOpen(false); onPick(p); }}>{t(p.name)}</button>{note && <PresetNoteButton id={p.id} name={t(p.name)} note={note} />}</li>;
          })}
          {/* THE GENRE SETS (step 4 S4), under the structures; passed by the Plan tab alone, under the switch */}
          {sets && <li className="wz-plan-set-head" data-plan-set-head="">{t('planSetHead')}</li>}
          {sets?.map((p) => <li key={p.id}><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-preset={p.id} onClick={() => { setOpen(false); onPick(p); }}>{t(p.name)}</button></li>)}
          {/* COMPARE STRUCTURES (PRESETS-B item 18; the words are PROPOSED): the foot of the list. */}
          <li><button type="button" ref={compareBtn} className="wz-back-plan-btn wz-back-plan-part" data-plan-compare="" onClick={() => setComparing(true)}>{t('reorgCompare')}</button></li>
          {onMine && (
            <li><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-my-presets="" onClick={() => { setOpen(false); onMine(); }}>{t('myPresets')}</button></li>
          )}
          {onSections && (
            <li><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-from-sections="presets" disabled={sectionsDisabled} title={sectionsDisabled ? t('planSecNone') : undefined} onClick={() => { setOpen(false); onSections(); }}>{t('planEmptySections')}</button></li>
          )}
          {onSave && (
            <li><button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-save-preset="" onClick={() => { setOpen(false); onSave(); }}>{t('myPresetSave')}</button></li>
          )}
          {onSave && <PresetsHeldNote item />}
        </ul>
      )}
    </div>
  );
}
