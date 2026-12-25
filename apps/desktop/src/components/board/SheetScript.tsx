import { useMemo, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { getJournalEntries, getProject, isAutoSet } from '../../store/persistence';
import { spokenWords } from '../../store/inkBalloon';
import { UPPERCASE_TYPES } from '../../store/scriptMetrics';
import { hasScriptWords, scriptElements, scriptSections } from '../../store/scriptWhole';
import type { JournalEntry, ScriptElType } from '../../types';
import { itemTitle } from '../cascade/shared';
import { recordCopy } from '../../store/voiceWall';
import { plainLines } from '../../store/entryText';
import { stripCites } from '../../store/citeMarks';
import { elementStyleStatic } from '../script/styles';

// VISUAL 2.6 - A SCRIPT BESIDE A SHEET, to read while she draws (Fable, Dec 3, 4:19 pm: "Read only. The choice is not saved."). It reads the store and writes nothing.
// One entry in the list is one Script: a Project's screenplay Sections together (as its pages and PDF count them), or a loose one by itself.
export interface BesideScript { id: string; name: string; at: string; parts: JournalEntry[] }

const latest = (parts: JournalEntry[]) => parts.reduce((at, e) => (e.updatedAt > at ? e.updatedAt : at), '');
// a loose one is named by its title page, else by its first line as the script sets it (a scene heading reads in capitals)
const looseName = (e: JournalEntry) => {
  const title = e.script?.title?.title?.trim();
  if (title) return title;
  const first = scriptElements(e).find((el) => el.text.trim());
  if (!first) return itemTitle(e);
  const line = first.text.trim().slice(0, 60);
  return UPPERCASE_TYPES.has(first.t) ? line.toUpperCase() : line;
};

/** Her Scripts with words in them, the one changed last first. */
export function besideScripts(): BesideScript[] {
  const found = new Map<string, BesideScript>();
  for (const e of getJournalEntries()) {
    if (e.deletedAt || e.pageType !== 'script' || !hasScriptWords(e)) continue;
    const project = e.projectId ? getProject(e.projectId) : null;
    const whole = project && !isAutoSet(project) ? project : null;
    const id = whole ? whole.id : e.id;
    if (found.has(id)) continue;
    const parts = whole ? scriptSections(whole.id).filter(hasScriptWords) : [e];
    found.set(id, { id, name: whole ? whole.title : looseName(e), at: latest(parts), parts });
  }
  return [...found.values()].sort((a, b) => b.at.localeCompare(a.at));
}

// VISUAL 4.4: the words she has taken in the column, line by line as she sees them (capitals where the script sets capitals); inkBalloon.ts says which of them a balloon holds
function taken(column: HTMLElement): string {
  const chosen = window.getSelection();
  if (!chosen || chosen.isCollapsed || !chosen.rangeCount) return '';
  const range = chosen.getRangeAt(0);
  return spokenWords([...column.querySelectorAll('.script-el')].filter((el) => range.intersectsNode(el)).map((el) => {
    const part = document.createRange();
    part.selectNodeContents(el);
    if (range.compareBoundaryPoints(Range.START_TO_START, part) > 0) part.setStart(range.startContainer, range.startOffset);
    if (range.compareBoundaryPoints(Range.END_TO_END, part) < 0) part.setEnd(range.endContainer, range.endOffset);
    const type = el.getAttribute('data-type') ?? '', text = part.toString();
    return { type, text: UPPERCASE_TYPES.has(type as ScriptElType) ? text.toUpperCase() : text };
  }));
}

/** `onCarry`: the words of a drag that began here, and '' when it ends; the Sheet takes a drop only while it holds some. */
export function SheetScript({ scripts, onCarry }: { scripts: BesideScript[]; onCarry: (words: string) => void }) {
  const { t } = useDeskLexicon();
  const [picked, setPicked] = useState<string | null>(null);
  const shown = scripts.find((s) => s.id === picked) ?? scripts[0];
  const lines = useMemo(() => (shown ? shown.parts.flatMap(scriptElements) : []), [shown]);
  return (
    <aside className="wz-sheet-script" aria-label={t('doorScript')}>
      {scripts.length > 1 && (
        <div className="wz-sheet-script-list">
          {scripts.map((s) => (
            <button key={s.id} type="button" className="mode-tbtn" aria-pressed={s.id === shown?.id} data-on={s.id === shown?.id ? 'true' : undefined} onClick={() => setPicked(s.id)}>{s.name}</button>
          ))}
        </div>
      )}
      <p className="wz-sheet-script-hint">{t('inkScriptDrag')}</p>
      {/* her words as the screenplay sets them, and nothing to type in; focusable so the arrow keys can scroll it */}
      <div className="wz-sheet-script-text" tabIndex={0} key={shown?.id}
        onDragStart={(e) => { const words = taken(e.currentTarget); onCarry(words); if (words) { e.dataTransfer.setData('text/plain', words); e.dataTransfer.effectAllowed = 'copy'; } }}
        onDragEnd={() => onCarry('')}>
        {lines.map((el, i) => <div key={i} className="script-el" data-type={el.t} style={{ ...elementStyleStatic(el.t), cursor: 'auto' }}>{el.text}</div>)}
      </div>
    </aside>
  );
}

/** THE SECTION A SHEET STANDS FOR, beside it (VISUAL 4.3, opened from the Sheet's dot): a screenplay as it sets its lines, prose as its paragraphs, read only. Her own words copied from here pass the paste wall. */
export function SheetSection({ part }: { part: JournalEntry }) {
  const { t } = useDeskLexicon();
  const script = part.pageType === 'script';
  const name = part.pageSettings?.name?.trim() || (script ? looseName(part) : itemTitle(part));
  return (
    <aside className="wz-sheet-script" aria-label={name} onCopy={() => { const sel = String(document.getSelection() || ''); if (sel) recordCopy(sel); }}>
      <span className="eyebrow">{name}</span>
      <div className={`wz-sheet-script-text${script ? '' : ' prose'}`} tabIndex={0} key={part.id}>
        {script ? scriptElements(part).map((el, i) => <div key={i} className="script-el" data-type={el.t} style={{ ...elementStyleStatic(el.t), cursor: 'auto' }}>{el.text}</div>)
          : plainLines(stripCites(part.text)).map((l, i) => <p key={i}>{l}</p>)}
      </div>
    </aside>
  );
}
