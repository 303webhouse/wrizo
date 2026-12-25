import { useMemo, useState, useSyncExternalStore } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { beforeExport } from '../beforeExportRules';
import { publicationFacts, publicationSignature, unattachedPlanRows } from '../publishing';
import { shownPlanId, subscribePlans } from '../../store/planShowing';
import { lensRoster, type LensStage } from './feedbackLenses';

// WORKSHOP'S COUNTS (Fable, Dec 5, 6:10 pm): under Before Sending, with no AI at all, what Before You Export counts about what is not ready: Plan rows on no Section, Sections with no words
// (beforeExportRules.ts; the same words). It reads and writes nothing. The open Section's words are taken from the page itself ("blank"), so the line follows her typing; the others are read when the
// Sections change. `head` names the block where no lens stands above it (No AI on).
export function WorkshopCounts({ t, entryId, blank, head }: { t: (k: DeskTermId) => string; entryId: string; blank: boolean; head: boolean }) {
  const signature = useSyncExternalStore(subscribe, () => publicationSignature(entryId));
  const parts = useMemo(() => publicationFacts(entryId), [entryId, signature, blank]);   // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useSyncExternalStore(subscribePlans, () => unattachedPlanRows(entryId, shownPlanId(entryId)));
  const drawn = (getJournalEntry(entryId)?.strokes?.length ?? 0) > 0;
  const { notes } = beforeExport(parts.map((p) => (p.id === entryId ? { ...p, empty: blank && !drawn } : p)), new Set(), 0, rows);
  const say = (one: DeskTermId, many: DeskTermId, n: number) => t(n === 1 ? one : many).replace('{n}', String(n));
  return (
    <div className="reorg-bx" data-ws-counts="">
      {head && <div className="wz-tutor-h">{t('reorgLensSending')}</div>}
      {notes.map((note) => (
        <p key={note.kind} className="reorg-bx-attached" data-ws-count={note.kind}>
          {note.kind === 'planRows' ? say('reorgBxPlanOne', 'reorgBxPlanMany', note.count) : say('reorgBxEmptyOne', 'reorgBxEmptyMany', note.count)}
        </p>
      ))}
      {notes.length === 0 && <p className="reorg-bx-clear" data-ws-clear="">{t('reorgBxClear')}</p>}
    </div>
  );
}

// THE FEEDBACK LENSES (feedbackLenses.ts has the rules): each lens is a disclosure, closed by default, that opens to its prompts. A press on a prompt STAGES it in the Consultant's composer as ordinary
// editable text and sends nothing (the same arrival as a roster chip's press: the law that a counsel's button names what its press sends). Which lenses are open is a look, never stored.
export function FeedbackLenses({ t, stage, onPress }: { t: (k: DeskTermId) => string; stage: LensStage; onPress: (text: string, lens: string) => void }) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const roster = lensRoster(stage);
  if (roster.length === 0) return null;
  const toggle = (id: string): void => setOpen((was) => { const n = new Set(was); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <div className="wz-lenses" role="group" aria-label={t('reorgLensLabel')} data-lenses={stage}>
      {roster.map((l) => {
        const isOpen = open.has(l.id);
        return (
          <section key={l.id} className="wz-lens" data-lens={l.id}>
            <button type="button" className="wz-lens-head" id={`wz-lens-head-${l.id}`} aria-expanded={isOpen} aria-controls={`wz-lens-body-${l.id}`} onClick={() => toggle(l.id)}>
              <span>{t(l.name)}</span><span className="wz-lens-chev" data-open={isOpen ? 'true' : undefined} aria-hidden="true">›</span>
            </button>
            {isOpen && (
              <ul className="wz-lens-prompts" id={`wz-lens-body-${l.id}`} aria-labelledby={`wz-lens-head-${l.id}`}>
                {l.prompts.map((p) => (
                  <li key={p}><button type="button" className="wz-lens-prompt" data-lens-prompt={p} onClick={() => onPress(t(p), l.id)}>{t(p)}</button></li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
