import { useState, type ReactNode } from 'react';
import type { EditorMode } from './ForwardOnlyEditor';
import { useDeskLexicon } from '../store/deskLexicon';

// the framed mode strip: Free Write, Draft and Revise are live; Workshop stands where the host gives it a door (the reorg); Publish opens the stub dialog; freeWriteEnabled and reviseEnabled let the screenplay surface keep Draft as its only posture [ModeStrip §1]
export interface ModeStripProps {
  mode: EditorMode;
  onSwitch: (m: EditorMode) => void;
  onPublish: () => void;
  freeWriteEnabled?: boolean;
  reviseEnabled?: boolean;
  // Renders at the end of the same tight cluster (the page's Plan door).
  end?: ReactNode;
  // THE REORG: the whole-Doc publishing view is open over the paper, so the Publish tab is the one selected. Absent everywhere else.
  publishActive?: boolean;
  // WORKSHOP (Nick, Nov 30): the host's door to it, and whether she is in it. No door, no tab. The door may answer with a line to show (why its side did not open).
  onWorkshop?: () => string | null | void;
  workshopActive?: boolean;
}

export function ModeStrip({ mode, onSwitch, onPublish, freeWriteEnabled = true, reviseEnabled = true, end, publishActive, onWorkshop, workshopActive }: ModeStripProps) {
  const { t } = useDeskLexicon();
  const [soon, setSoon] = useState<string | null>(null);
  const flashSoon = (label: string) => { setSoon(label); setTimeout(() => setSoon(null), 1800); };

  const away = !!publishActive || !!workshopActive;   // a view over the page holds the selection, so no stage tab does
  const items: { key: string; label: string; live: boolean; active: boolean; onClick: () => void }[] = [
    {
      key: 'freewrite', label: t('modeFreeWrite'), live: freeWriteEnabled, active: !away && mode === 'journal',
      onClick: () => (freeWriteEnabled ? onSwitch('journal') : flashSoon(t('modeFreeWrite'))),
    },
    {
      key: 'draft', label: t('modeDraft'), live: true, active: !away && mode === 'drafting',
      onClick: () => onSwitch('drafting'),
    },
    // Revise stands only where it works: on a script it did nothing but say "coming soon", so it is not there until it does (Fable, Dec 25, from the menu review)
    ...(reviseEnabled ? [{ key: 'revise', label: t('modeRevise'), live: true, active: !away && mode === 'revise', onClick: () => onSwitch('revise') }] : []),
    // Workshop, after Revise and before Publish (the order of Nick's Nov 30 review); it stood absent until built [ModeStrip §2]
    // It always shows where the host has a door to it (Nick, Dec 5: "Workshop should always be showing"); until Read's screens arrive its side says so
    ...(onWorkshop ? [{
      key: 'workshop', label: t('modeWorkshop'), live: true, active: !!workshopActive && !publishActive,
      onClick: () => { const why = onWorkshop(); if (why) flashSoon(why); },
    }] : []),
    { key: 'publish', label: t('modePublish'), live: true, active: !!publishActive, onClick: onPublish },
  ];

  return (
    <div className="desk-mode-strip" role="tablist" aria-label="Writing mode">
      {items.map(it => (
        <button
          key={it.key}
          type="button"
          role="tab"
          // data-mode-key is a behaviour-free contract marker: the labels are themeable, so an instrument binds to the key, not the word [ModeStrip §3]
          data-mode-key={it.key} data-mode-word={typeof it.label === 'string' ? it.label : undefined}
          aria-selected={it.active}
          aria-disabled={!it.live}
          className={`desk-mode-tab${it.active ? ' active' : ''}${it.live ? '' : ' deferred'}`}
          onClick={it.onClick}
        >
          {it.label}
        </button>
      ))}
      {soon && <span className="desk-mode-soon" role="status">{soon.endsWith('.') ? soon : `${soon} — coming soon`}</span>}
      {end}
    </div>
  );
}
