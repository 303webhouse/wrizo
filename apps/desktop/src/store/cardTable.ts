import type { Box, CardValue } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn, fieldsOfKind } from './cardKinds';
import { isKept } from './keptPerson';

// THE TABLE OF A BOARD'S CARDS (PRESETS-B; Fable, Dec 10, 7:31 am; mockup G22b). Pure, and it only reads: one row for each text Card, the columns Name, Kind and the chosen kind's fields.
// What she sorts and filters by is held by the screen and saved nowhere.

export interface TableView { kind: string | null; sort: { col: string; down: boolean }; filters: { col: string; key: string }[] }
export interface TableCell { text: string; key: string; link?: { e: string; b?: string }; gone?: boolean }
export interface TableColumn { id: string; name: string | null }   // 'name', 'kind' (name null: the screen has the word), or a field's id
export interface Table {
  kind: { id: string; name: string } | null;
  sort: TableView['sort'];
  filters: { col: string; key: string; field: string | null; value: string }[];
  columns: TableColumn[];
  rows: { id: string; cells: (TableCell | null)[] }[];
  total: number;
  choices: { col: string; name: string | null; values: { key: string; label: string }[] }[];
}
export interface TableReading {
  nameOf: (card: Box) => string;
  link: (value: { e: string; b?: string }) => { name: string; gone: boolean };
  kindWord: string;            // what a kind with no name is called
  hidden?: Set<string>;        // Cards the Board's own filter holds back
}

export const hasKinds = (boxes: Box[]): boolean => kindsOn(boxes).length > 0;

export function startView(boxes: Box[]): TableView {
  const kinds = kindsOn(boxes);
  return { kind: kinds.length === 1 ? kinds[0].id : null, sort: { col: 'name', down: false }, filters: [] };
}

const compare = (a: string, b: string): number => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

export function tableOf(boxes: Box[], view: TableView, read: TableReading): Table {
  const kinds = kindsOn(boxes);
  const nameOfKind = new Map(kinds.map((k) => [k.id, k.name || read.kindWord]));
  const kind = view.kind && nameOfKind.has(view.kind) ? { id: view.kind, name: nameOfKind.get(view.kind) as string } : null;
  const fields = kind ? fieldsOfKind(boxes, kind.id) : [];
  const columns: TableColumn[] = [{ id: 'name', name: null }, { id: 'kind', name: null }, ...fields.map((f) => ({ id: f.id, name: f.name }))];
  const at = (col: string): number => columns.findIndex((c) => c.id === col);

  const cell = (value: CardValue | undefined): TableCell | null => {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string') return { text: value, key: value };
    if (isKept(value)) return null;   // a kept person is a picture of her, not words and not a link: no cell, no key, nothing to sort or filter by (store/keptPerson.ts)
    const target = read.link(value);
    return { text: target.name, key: `${value.e}/${value.b ?? ''}`, link: value, ...(target.gone ? { gone: true } : null) };
  };

  const cards = liveBoxes(boxes).filter((b) => b.kind === 'text');
  let rows = cards
    .filter((c) => !read.hidden?.has(c.id) && (!kind || c.cardKind === kind.id))
    .map((c) => {
      const named = read.nameOf(c);
      const kindCell = c.cardKind && nameOfKind.has(c.cardKind) ? { text: nameOfKind.get(c.cardKind) as string, key: c.cardKind } : null;
      return { id: c.id, cells: [{ text: named, key: named }, kindCell, ...fields.map((f) => cell(c.fields?.[f.id]))] as (TableCell | null)[] };
    });

  // a filter on a column that is not shown is not applied
  const filters: Table['filters'] = [];
  for (const f of view.filters) {
    const i = at(f.col);
    if (i < 2) continue;
    const found = cards.map((c) => cell(c.fields?.[f.col])).find((x) => x?.key === f.key);
    filters.push({ col: f.col, key: f.key, field: columns[i].name, value: found?.text ?? f.key });
    rows = rows.filter((r) => r.cells[i]?.key === f.key);
  }

  const sort = at(view.sort.col) >= 0 ? view.sort : { col: 'name', down: false };
  const by = at(sort.col);
  rows.sort((a, b) => {
    const x = a.cells[by], y = b.cells[by];
    if (!x !== !y) return x ? -1 : 1;   // an empty cell is last, whichever way round
    const d = x && y ? compare(x.text, y.text) * (sort.down ? -1 : 1) : 0;
    return d || compare(a.cells[0]?.text ?? '', b.cells[0]?.text ?? '');
  });

  // what "+ Filter" offers: with no kind, the kinds; with one, the values found in the rows shown, of each field not already filtered
  const offer = (col: string, name: string | null, found: (TableCell | null)[]): Table['choices'][number] | null => {
    const values = new Map<string, string>();
    for (const x of found) if (x) values.set(x.key, x.text);
    if (!values.size) return null;
    return { col, name, values: [...values].map(([key, label]) => ({ key, label })).sort((a, b) => compare(a.label, b.label)) };
  };
  const choices = (kind
    ? fields.filter((f) => !filters.some((x) => x.col === f.id)).map((f) => offer(f.id, f.name, rows.map((r) => r.cells[at(f.id)])))
    : [offer('kind', null, rows.map((r) => r.cells[1]))]
  ).filter((c): c is Table['choices'][number] => !!c);

  return { kind, sort, filters, columns, rows, total: cards.length, choices };
}
