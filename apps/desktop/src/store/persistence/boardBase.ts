import type { JournalEntry } from '../../types';
import { getSyncBase, setSyncBase } from './syncBase';

// A BOARD'S MERGE BASE. A Board is one record with its Cards inside it, so merging two devices' copies needs what the Board was when this device last synced it: otherwise "a Card she took off here" and "a Card the other device just
// made" look the same. Kept beside the Page's text base (syncBase.ts: device-local, never sent, dropped when the Board is clean, cleared at sign-out) and as MARKS only, a short hash per Card and per field: none of her words.
export interface BoardBase { cards: Record<string, string>; fields: Record<string, string> }

/** Fields the merge handles by name; every other field of the record is merged whole, by who changed it. */
export const BOARD_OWN: ReadonlySet<string> = new Set(['id', 'updatedAt', 'boxes', 'text']);

// keys sorted and empty fields dropped: the server keeps Cards as jsonb, which hands keys back in its own order
export function canon(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return '{' + Object.keys(o).filter((k) => o[k] !== undefined && o[k] !== null).sort().map((k) => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}';
  }
  return JSON.stringify(v) ?? 'null';
}

/** '' for a field that is not there. */
export function markOf(v: unknown): string {
  if (v === undefined || v === null) return '';
  const s = canon(v);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + '.' + s.length.toString(36);
}

const keyOf = (id: string): string => id + '#board';

/** This copy is what the account holds, as this device now knows it. Nothing for a Page. */
export function setBoardBase(rec: JournalEntry | undefined): void {
  if (!rec || rec.pageType !== 'board') return;
  const cards: Record<string, string> = {}, fields: Record<string, string> = {};
  for (const b of rec.boxes ?? []) cards[b.id] = markOf(b);
  for (const [k, v] of Object.entries(rec)) if (!BOARD_OWN.has(k) && v !== undefined && v !== null) fields[k] = markOf(v);
  setSyncBase(keyOf(rec.id), JSON.stringify({ cards, fields }));
}

export function getBoardBase(id: string): BoardBase | null {
  const raw = getSyncBase(keyOf(id));
  if (raw === null) return null;
  try {
    const v = JSON.parse(raw) as BoardBase;
    return v && typeof v.cards === 'object' && v.cards && typeof v.fields === 'object' && v.fields ? v : null;
  } catch { return null; }
}
