import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { planName } from '../../components/PlanFlag';
import { createPortal } from 'react-dom';
import type { CascadeContext } from '../../components/cascade/shared';
import { openTrashBoard } from '../../components/cascade/shared';
import { AddToSheet } from '../../components/AddToSheet';
import type { JournalEntry } from '../../types';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { requestDelete } from '../../store/deleteGate';
import { firstLine } from '../../store/entryText';
import { softDeleteEntry } from '../../store/persistence';
import { wordCount } from '../../store/wordCount';
import { unfiledMembers } from '../railData';
import { RowPin } from './RowPin';
import { RowMenu, RowTag } from './RowMenu';
import { TitleWords } from './TitleWords';

// UNFILED (step 6, frame R6): writing with no Project, and only that (Fable, Nov 14: the hidden Journal is the Notebook, a place of its own,
// listed last in All projects; never here, so a whole Journal never sits one press from the Trash). Each row: its title, its words and its
// date, and two acts that are today's own: File (the Add to… sheet, which files it into a Project) and Trash (today's delete, behind today's
// "ask before deleting" gate). The Trash itself is the row at the very foot (Nick, Nov 11, 2:31 pm), opening today's Trash; it carries no
// count, by today's law for the Trash ("a place, not a nag": TrashPanel, A18) - the frame's "3 items" is put to Fable.

const fill = (s: string, k: string, v: string | number): string => s.replace(`{${k}}`, String(v));

function titleOf(e: JournalEntry, t: (k: DeskTermId) => string): string {
  const called = planName(e, t('cascadePlanOwnSuffix'));   // a Board with no name of its own: its Page's, or what it is
  if (called) return called;
  if (!e.text.trim()) return e.pageType !== 'board' && (e.strokes?.length ?? 0) > 0 ? t('reorgSketch') : e.pageType === 'board' ? t('reorgUntitledBoard') : t('reorgUntitled');
  return firstLine(e.text).slice(0, 60);
}

/** The pop-out head's count: how many entries Unfiled holds. */
export function UnfiledCount() {
  return <span className="wz-reorg-head-count" data-reorg-count="">{unfiledMembers().length}</span>;
}

export function UnfiledPanel({ subject, navigate, travelFromCascade }: CascadeContext) {
  const { t } = useDeskLexicon();
  const [filing, setFiling] = useState<string | null>(null);
  // Icons in every theme (Nick, Dec 4: icons before words), each saying its name in the rail's small pop-up on a pointer or the keyboard's focus
  // (Fable, Dec 5: the browser's own title does not show on keyboard focus; and the first icon here once read as "add", the Wrizors' rail pass 1, NIT 5)
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const hideTip = () => setTip(null);
  const showTip = (button: HTMLElement, text: string) => { const r = button.getBoundingClientRect(); setTip({ text, left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 6) }); };
  const named = (label: string, short: string) => ({
    'aria-label': label,
    onPointerEnter: (e: PointerEvent<HTMLButtonElement>) => { if (e.pointerType !== 'touch') showTip(e.currentTarget, short); }, onPointerLeave: hideTip, onPointerDown: hideTip,
    onFocus: (e: FocusEvent<HTMLButtonElement>) => { if (e.currentTarget.matches(':focus-visible')) showTip(e.currentTarget, short); }, onBlur: hideTip,
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => { if (e.key === 'Escape') hideTip(); },
  });
  const rows = unfiledMembers().slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  return (
    <div className="wz-cascade-panel-body wz-reorg-unfiled">
      <section className="wz-reorg-group" data-reorg-group="unfiled" aria-label={t('reorgNoProjectHeading')}>
        <div className="wz-reorg-group-head">{t('reorgNoProjectHeading')} · {rows.length}</div>
        {rows.length ? (
          <ul className="wz-reorg-rows">
            {rows.map((e) => {
              const title = titleOf(e, t);
              const words = wordCount(e.text);
              return (
                <li key={e.id} className="wz-reorg-list-row wz-reorg-unfiled-row" data-entry-id={e.id} aria-current={e.id === subject.entry.id ? 'page' : undefined}>
                  <button type="button" className="wz-reorg-list-open wz-reorg-two-line" onClick={() => travelFromCascade(e)}>
                    <span className="wz-reorg-list-title"><RowTag entry={e} /><TitleWords text={e.text.trim() ? firstLine(e.text).slice(0, 240) : title} /></span>
                    <span className="wz-reorg-row-meta">{fill(t(words === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), 'n', words.toLocaleString('en-US'))} · {new Date(e.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </button>
                  <RowPin id={e.id} kind={e.pageType === 'board' ? 'board' : 'page'} name={title} />
                  <RowMenu entry={e} name={title} open={() => travelFromCascade(e)} file={() => setFiling(e.id)} />
                  <button type="button" className="wz-reorg-icon-btn" data-unfiled-file={e.id} {...named(fill(t('reorgFile'), 'name', title), t('reorgFileShort'))} onClick={() => { hideTip(); setFiling(e.id); }}><FileIcon /></button>
                  <button type="button" className="wz-reorg-icon-btn" data-unfiled-trash={e.id} {...named(fill(t('reorgTrashOne'), 'name', title), t('reorgTrash'))}
                    onClick={() => { hideTip(); requestDelete(() => { softDeleteEntry(e.id); }); }}><TrashIcon /></button>
                </li>
              );
            })}
          </ul>
        ) : <p className="wz-reorg-empty">{t('reorgUnfiledEmpty')}</p>}
      </section>
      <button type="button" className="wz-reorg-trash" data-reorg-trash="" onClick={() => openTrashBoard(navigate)}>
        <TrashIcon /> <span>{t('reorgTrash')}</span> <span aria-hidden="true" className="wz-reorg-trash-go">›</span>
      </button>
      {filing && <AddToSheet sourceIds={[filing]} onClose={() => setFiling(null)} onDone={() => setFiling(null)} />}
      {tip ? createPortal(<span className="wz-rail-tip" data-below="" data-shelf-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null}
    </div>
  );
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{children}</svg>
);
function FileIcon() { return svg(<><path d="M5 5h14v14H5z" /><path d="M12 9v6M9 12h6" /></>); }
function TrashIcon() { return svg(<><path d="M4.5 7h15" /><path d="M10 7V4.5h4V7" /><path d="M6.5 7l1 14h9l1-14" /></>); }
