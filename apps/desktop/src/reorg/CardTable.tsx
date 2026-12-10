import { useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { boardName } from '../store/entryText';
import { startView, tableOf, type TableCell, type TableView } from '../store/cardTable';
import { linkTarget } from './CardFields';
import type { Box } from '../types';

// THE TABLE VIEW OF A BOARD (PRESETS-B; mockup G22b; behind ?plans=1, Machina). It reads the Board's Cards (store/cardTable.ts) and writes nothing: sort and filters live in this screen and
// are gone when she leaves it. A row opens the Card's own box; a link opens what it names.

export function CardTable({ boxes, boardId, hidden, onOpen, onTravel }: { boxes: Box[]; boardId: string; hidden?: Set<string>; onOpen: (cardId: string) => void; onTravel: (entryId: string) => void }) {
  const { t } = useDeskLexicon();
  const [view, setView] = useState<TableView>(() => startView(boxes));
  const table = tableOf(boxes, view, { nameOf: (c) => boardName(c.text, '—'), link: (v) => linkTarget(boxes, v, boardId), kindWord: t('cardKind'), hidden });
  const columnName = (id: string): string => (id === 'name' ? t('cardTableName') : id === 'kind' ? t('cardKind') : table.columns.find((c) => c.id === id)?.name || t('cardFieldPlain'));
  const chipText = (field: string, value: string): string => t('cardTableChip').replace('{field}', () => field).replace('{value}', () => value);
  const chips = [
    ...(table.kind ? [{ col: 'kind', text: chipText(t('cardKind'), table.kind.name) }] : []),
    ...table.filters.map((f) => ({ col: f.col, text: chipText(f.field || t('cardFieldPlain'), f.value) })),
  ];
  const drop = (col: string) => setView(col === 'kind'
    ? { kind: null, sort: table.sort.col === 'name' || table.sort.col === 'kind' ? table.sort : { col: 'name', down: false }, filters: [] }
    : { ...view, filters: view.filters.filter((f) => f.col !== col) });
  const add = (raw: string) => {
    if (!raw) return;
    const [col, key] = JSON.parse(raw) as [string, string];
    setView(col === 'kind' ? { ...view, kind: key, filters: [] } : { ...view, filters: [...view.filters, { col, key }] });
  };
  const sortBy = (col: string) => setView({ ...view, sort: { col, down: table.sort.col === col && !table.sort.down } });

  const shown = (cell: TableCell | null) => {
    if (!cell) return <span className="wz-ct-empty">—</span>;
    if (!cell.link || cell.gone) return <span data-gone={cell.gone ? '' : undefined}>{cell.text}</span>;
    const to = cell.link;
    return (
      <button type="button" className="wz-ct-link" data-table-link="" onClick={(e) => { e.stopPropagation(); if (to.b && to.e === boardId) onOpen(to.b); else onTravel(to.e); }}>{cell.text}</button>
    );
  };

  return (
    <div className="board-projection board-table" data-board-projection="table" data-card-table="">
      <div className="wz-ct-bar">
        {chips.map((c) => (
          <button key={c.col} type="button" className="wz-ct-chip" data-table-chip={c.col} onClick={() => drop(c.col)}
            aria-label={t('cardFieldRemove').replace('{name}', () => c.text)} title={t('cardFieldRemove').replace('{name}', () => c.text)}><span>{c.text}</span><i aria-hidden="true">×</i></button>
        ))}
        {table.choices.length > 0 && (
          <select className="wz-ct-add" data-table-add="" aria-label={t('cardTableAdd')} value="" onChange={(e) => add(e.target.value)}>
            <option value="">{t('cardTableAdd')}</option>
            {table.choices.map((c) => (
              <optgroup key={c.col} label={columnName(c.col)}>
                {c.values.map((v) => <option key={v.key} value={JSON.stringify([c.col, v.key])}>{v.label}</option>)}
              </optgroup>
            ))}
          </select>
        )}
        <span className="wz-ct-count" data-table-count="" aria-live="polite">
          {(table.total === 1 ? t('cardTableCountOne') : t('cardTableCount')).replace('{n}', String(table.rows.length)).replace('{m}', String(table.total))}
          {' · '}{t('cardTableSorted').replace('{field}', () => columnName(table.sort.col))}
        </span>
      </div>
      <div className="wz-ct-scroll">
        <table className="wz-ct">
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c.id} scope="col" aria-sort={table.sort.col === c.id ? (table.sort.down ? 'descending' : 'ascending') : undefined}>
                  <button type="button" data-table-sort={c.id} onClick={() => sortBy(c.id)}><span>{columnName(c.id)}</span><i aria-hidden="true">{table.sort.col === c.id ? (table.sort.down ? '▼' : '▲') : ''}</i></button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.id} data-table-row={r.id} onClick={() => onOpen(r.id)}>
                {r.cells.map((cell, i) => (
                  <td key={table.columns[i].id}>
                    {i === 0 ? <button type="button" className="wz-ct-name" data-table-open="" onClick={(e) => { e.stopPropagation(); onOpen(r.id); }}>{cell?.text}</button> : shown(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {table.rows.length === 0 && <p className="board-projection-empty" data-table-none="">{t('cardTableNone')}</p>}
      </div>
    </div>
  );
}
