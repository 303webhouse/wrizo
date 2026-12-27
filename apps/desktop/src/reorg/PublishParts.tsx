import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe } from '../store/persistence';
import { movePart, orderShape, restoreOrder, runOf } from './parts';
import { useRowDrag } from './useRowDrag';
import { publicationFacts, publicationList, publicationSignature } from './publishing';
import { stayHome } from './beforeExportRules';
import { togglePick, usePickOff } from './publishPick';

// THE FRONT MENU IN FINALIZE (Fable, Nov 20, 1:27 pm: "In FINALIZE, the TEXT/INK tabs are greyed with a note, and PARTS only re-orders and ticks"; the prototype's FINALIZE offers "Tick Parts in or out"
// and "Order what goes out"). Only while the publishing view is open. The tick is session state shared with the view (publishPick.ts: saved nowhere); the order is the Doc's own order, written by
// the same movePart every move uses (orderIndex and level only, never a word), so what the view shows is what goes out, and the same order is there when she goes back to writing.
// #150 (Nick, Nov 28: no move arrows): a row is dragged by its grip or its name, or moved from the keyboard with Alt+Up and Alt+Down; each move is said and undone from that line.

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

export function PublishParts({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const sig = useSyncExternalStore(subscribe, () => publicationSignature(entry.id));
  const list = useMemo(() => publicationList(entry.id), [entry.id, sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  const off = usePickOff(entry.id);
  const home = useMemo(() => new Set(stayHome(publicationFacts(entry.id))), [entry.id, sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  const { docId, rows } = list;
  const levels = rows.map((r) => r.level);
  const [said, setSaid] = useState<{ text: string; undo?: () => void } | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const keepFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!keepFocus.current) return;
    listRef.current?.querySelector<HTMLElement>(keepFocus.current)?.focus();
    keepFocus.current = null;
  });
  const move = (id: string, toIndex: number): void => {
    if (!docId) return;
    const shape = orderShape(docId);
    if (!movePart(docId, id, toIndex)) return;
    const at = orderShape(docId).findIndex((p) => p.id === id);
    setSaid({
      text: fill(t('reorgRowMoved'), { n: at + 1, total: shape.length }),
      undo: () => setSaid({ text: t(restoreOrder(docId, shape) ? 'reorgPartsUndone' : 'reorgPartsUndoNo') }),
    });
  };
  // the index movePart takes: where the run lands among the OTHER Parts
  const onto = (from: string, to: string, after: boolean): void => {
    const i = rows.findIndex((r) => r.id === from);
    if (i < 0) return;
    const [s, e] = runOf(levels, i);
    const rest = rows.filter((_, k) => k < s || k >= e);
    const ti = rest.findIndex((r) => r.id === to);
    if (ti < 0) return;
    move(from, after ? runOf(rest.map((r) => r.level), ti)[1] : ti);
  };
  const drag = useRowDrag(listRef, 'data-pubparts-row', (d) => { if (d.to !== d.from) onto(d.from, d.to, d.after); });
  const rowKey = (id: string, i: number) => (e: ReactKeyboardEvent<HTMLLIElement>): void => {
    if (!e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    e.stopPropagation();
    const [s, end] = runOf(levels, i);
    if (e.key === 'ArrowUp' ? s === 0 : end >= rows.length) return;
    keepFocus.current = `[data-pubparts-row="${CSS.escape(id)}"] ${(e.target as HTMLElement).hasAttribute('data-pubparts-tick') ? '[data-pubparts-tick]' : '[data-row-grip]'}`;
    move(id, e.key === 'ArrowUp' ? s - 1 : s + 1);
  };
  return (
    <section className="reorg-parts reorg-pubparts" data-reorg-pubparts aria-label={t('reorgPubPartsLabel')}>
      <p className="reorg-pubparts-note" data-pubparts-note>{t('reorgPubFrozen')}</p>
      {rows.length < 2 || !docId ? (
        <p className="reorg-pubparts-one">{t('reorgPubOnePart')}</p>
      ) : (
        <>
          <div className="reorg-parts-head">{t('reorgPubPartsHint')}</div>
          <ol className="reorg-parts-list" ref={listRef}>
            {rows.map((r, i) => {
              const on = !off.has(r.id);
              return (
                <li key={r.id} className="reorg-pubparts-row wz-grip-row" data-pubparts-row={r.id} data-in={on ? 'true' : 'false'} style={{ paddingLeft: r.level * 14 + 18, ['--grip-at' as string]: `${r.level * 14}px` } as CSSProperties} {...drag.marks(r.id)} onKeyDown={rowKey(r.id, i)}>
                  <button type="button" className="wz-row-grip" data-row-grip="" aria-label={`${t('reorgRowGrip')}: ${r.n}`} title={t('reorgRowGrip')} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" onPointerDown={drag.start(r.id)} />
                  <input type="checkbox" checked={on} onChange={() => togglePick(entry.id, r.id)} aria-label={fill(t('reorgPubTick'), { n: r.n })} data-pubparts-tick />
                  <span className="reorg-pubparts-name" onPointerDown={drag.start(r.id)}><span className="reorg-pubparts-n">{r.n}.</span> {r.heading || t('reorgUntitled')}</span>
                  {home.has(r.id) && <span className="reorg-pubparts-nothing" data-pubparts-nothing="">{t('exportNoWords')}</span>}
                </li>
              );
            })}
          </ol>
          <div className="wz-row-said" role="status">
            {said && (
              <>
                <span data-row-said="">{said.text}</span>
                {said.undo && <button type="button" data-row-undo="" onClick={said.undo}>{t('reorgPartsUndo')}</button>}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}
