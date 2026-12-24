// THE SECTIONS AS THE EXPORT WINDOWS LIST THEM. What a row says is the window's own (a prose Page's tick; what a screenplay's writers do with it);
// the grip moves a Section as the Sections list does (parts.ts movePart): the Doc's own order, which every reader of the Doc shares. A Section carries its subsections with it.
import { useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow } from '../store/persistence';
import { GripIcon } from './exportArt';
import { movePart, runOf } from './parts';
import type { PubDoc } from './publishing';

const ROW_DRAG = 'application/x-wz-export-section';
type Row = PubDoc['parts'][number];

export function ExportSectionList({ doc, rows, canMove, focusRows, onWrote, children }: {
  doc: PubDoc; /** the rows as shown, when not in the Doc's order */ rows?: readonly Row[]; canMove: (id: string) => boolean; /** a line elsewhere can send her to a row */ focusRows?: boolean; onWrote: () => void; children: (p: Row) => ReactNode;
}) {
  const { t } = useDeskLexicon();
  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null);
  const moveTo = (id: string, to: number) => { flushNow(); if (doc.docId && movePart(doc.docId, id, to)) { flushNow(); onWrote(); } };
  const runAt = (id: string): [number, number] => runOf(doc.parts.map((p) => p.level), doc.parts.findIndex((p) => p.id === id));
  const step = (id: string, by: -1 | 1) => {
    const [s, end] = runAt(id);
    if (by < 0 ? s === 0 : end >= doc.parts.length) return;
    moveTo(id, s + by);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-export-grip="${id}"]`)?.focus({ preventScroll: true }));
  };
  const onGripKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    e.stopPropagation();
    step(id, e.key === 'ArrowUp' ? -1 : 1);
  };
  const dropOn = (from: string, target: string, after: boolean) => {
    if (from === target) return;
    const [s, end] = runAt(from);
    const rest = doc.parts.filter((_, k) => k < s || k >= end);
    const at = rest.findIndex((p) => p.id === target);
    if (at >= 0) moveTo(from, at + (after ? 1 : 0));   // onto its own subsection: nothing moves
  };
  const half = (e: DragEvent) => { const r = e.currentTarget.getBoundingClientRect(); return e.clientY > r.top + r.height / 2; };
  const onDragOver = (id: string) => (e: DragEvent) => {
    if (!e.dataTransfer.types.includes(ROW_DRAG)) return;
    e.preventDefault();
    const after = half(e);
    if (!over || over.id !== id || over.after !== after) setOver({ id, after });
  };
  const onDrop = (id: string) => (e: DragEvent) => {
    const from = e.dataTransfer.getData(ROW_DRAG);
    setOver(null);
    if (!from) return;
    e.preventDefault();
    dropOn(from, id, half(e));
  };
  // where some rows move, a row that does not keeps the grip's place, so the ticks and names stay in one column
  const anyMoves = (rows ?? doc.parts).some((p) => canMove(p.id));
  return (
    <ul className="wz-export-parts" onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}>
      {(rows ?? doc.parts).map((p) => {
        const moves = canMove(p.id);
        const label = t('exportMoveSection').replace('{name}', () => p.heading || t('reorgUntitled'));
        return (
          <li key={p.id} data-export-row={p.id} tabIndex={focusRows ? -1 : undefined} data-drop={over?.id === p.id ? (over.after ? 'after' : 'before') : undefined}
            onDragOver={moves ? onDragOver(p.id) : undefined} onDrop={moves ? onDrop(p.id) : undefined}>
            {moves && (
              <button type="button" className="wz-export-grip" data-export-grip={p.id} draggable aria-label={label} title={label}
                onDragStart={(e) => { e.dataTransfer.setData(ROW_DRAG, p.id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setOver(null)} onKeyDown={onGripKey(p.id)}>
                <GripIcon />
              </button>
            )}
            {!moves && anyMoves && <span className="wz-export-grip is-still" aria-hidden="true" />}
            {children(p)}
          </li>
        );
      })}
    </ul>
  );
}
