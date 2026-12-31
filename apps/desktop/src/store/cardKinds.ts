import type { Box, CardFieldDef, CardKindDef, CardValue } from '../types';
import { liveBoxes } from './boxTombstones';

// KINDS AND FIELDS ON A CARD (PRESETS-B; Fable, Dec 9: storage plan accepted at 7:10 pm, shape A at 7:53 pm on three proofs, in by 9:36 pm; mockup G22a). Pure functions on a Board's `boxes`.
// A Card carries `cardKind` and `fields`. A kind's definition is its OWN entry in the same list: a `connection` with NO ends, carrying `cardKindDef`. Every copy running today draws nothing for it, keeps it through a save, keeps it
// when it arrives on an open Board, and never reads it as the Board's settings (a second `board-meta` entry fails the third: card-fields-older-copy.mjs).
// Two rules: a definition carries its own updatedAt, and NOTHING HERE STAMPS A CARD'S updatedAt, so filling a field cannot beat words typed later on another device.

export const MAX_FIELDS = 12;
export const MAX_VALUE = 500;
const MAX_NAME = 60;

const clean = (name: string): string => name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
const entryId = (kindId: string): string => `kind-${kindId}`;
const isDef = (b: Box): boolean => b.kind === 'connection' && !!b.cardKindDef && !b.connA && !b.connB;
const defEntry = (boxes: Box[], kindId: string): Box | undefined => liveBoxes(boxes).find((b) => isDef(b) && b.cardKindDef.id === kindId);

/** a kind's name that means a person: hers may say Character, the word most writers will type (Fable, Dec 27, 3:28 am) */
export const namesAPerson = (name: string, word = 'Person'): boolean => [word.trim().toLowerCase(), 'person', 'character', 'characters'].includes(name.trim().toLowerCase());

/** The kinds this Board knows, in the order they were made. */
export function kindsOn(boxes: Box[]): CardKindDef[] {
  const seen = new Set<string>();
  const out: CardKindDef[] = [];
  for (const b of liveBoxes(boxes)) {
    if (!isDef(b) || seen.has(b.cardKindDef.id)) continue;
    seen.add(b.cardKindDef.id);
    out.push(b.cardKindDef);
  }
  return out;
}

/** A kind's fields that are shown (a removed one is kept, hidden). */
export function fieldsOfKind(boxes: Box[], kindId: string): CardFieldDef[] {
  return (defEntry(boxes, kindId)?.cardKindDef.fields ?? []).filter((f) => !f.hidden);
}

function addDef(boxes: Box[], def: CardKindDef, now: string): Box[] {
  return boxes.concat({ id: entryId(def.id), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: now, cardKindDef: def });
}
function changeDef(boxes: Box[], kindId: string, change: (def: CardKindDef) => CardKindDef | null, now: string): Box[] {
  const entry = defEntry(boxes, kindId);
  if (!entry) return boxes;
  const next = change(entry.cardKindDef);
  return next ? boxes.map((b) => (b === entry ? { ...b, cardKindDef: next, updatedAt: now } : b)) : boxes;
}

/** A whole definition brought to a Board that has none by its id (a preset's deal, or a Card copied here). One already there stands as it is. */
export function withKindDef(boxes: Box[], def: CardKindDef, now: string): Box[] {
  return defEntry(boxes, def.id) ? boxes : addDef(boxes, { ...def, fields: def.fields.map((f) => ({ ...f })) }, now);
}

export function withKind(boxes: Box[], kind: { id: string; name: string }, now: string): Box[] {
  const name = clean(kind.name);
  if (!name || defEntry(boxes, kind.id)) return boxes;
  return addDef(boxes, { id: kind.id, name, fields: [] }, now);
}

export function renameKind(boxes: Box[], kindId: string, raw: string, now: string): Box[] {
  const name = clean(raw);
  if (!name) return boxes;
  if (!defEntry(boxes, kindId)) return addDef(boxes, { id: kindId, name, fields: [] }, now);   // a Card still names a kind whose definition is gone: naming it makes it again
  return changeDef(boxes, kindId, (d) => (d.name === name ? null : { ...d, name }), now);
}

export function withField(boxes: Box[], kindId: string, field: CardFieldDef, now: string): Box[] {
  const name = clean(field.name);
  if (!name) return boxes;
  return changeDef(boxes, kindId, (d) => {
    if (d.fields.some((f) => f.id === field.id) || d.fields.filter((f) => !f.hidden).length >= MAX_FIELDS) return null;
    return { ...d, fields: [...d.fields, { ...field, name }] };
  }, now);
}

/** Rename a field. Where the definition (or the field) is missing but a Card still holds its value, naming it makes it again under the same ids. */
export function renameField(boxes: Box[], kindId: string, fieldId: string, raw: string, now: string): Box[] {
  const name = clean(raw);
  if (!name) return boxes;
  const made: CardFieldDef = { id: fieldId, name, type: 'text' };
  if (!defEntry(boxes, kindId)) return addDef(boxes, { id: kindId, name: '', fields: [made] }, now);   // the kind's own name is unknown: the screen says "Kind" until she names it
  return changeDef(boxes, kindId, (d) => {
    const at = d.fields.find((f) => f.id === fieldId);
    if (!at) return { ...d, fields: [...d.fields, made] };
    return at.name === name ? null : { ...d, fields: d.fields.map((f) => (f === at ? { ...f, name } : f)) };
  }, now);
}

/** A removed field shown again (INK: a kept person needs their Portrait back). */
export function withFieldShown(boxes: Box[], kindId: string, fieldId: string, now: string): Box[] {
  return changeDef(boxes, kindId, (d) => (d.fields.some((f) => f.id === fieldId && f.hidden) ? { ...d, fields: d.fields.map((f) => (f.id === fieldId ? { ...f, hidden: undefined } : f)) } : null), now);
}

export function withoutField(boxes: Box[], kindId: string, fieldId: string, now: string): Box[] {
  return changeDef(boxes, kindId, (d) => (d.fields.some((f) => f.id === fieldId && !f.hidden) ? { ...d, fields: d.fields.map((f) => (f.id === fieldId ? { ...f, hidden: true as const } : f)) } : null), now);
}

/** Move a shown field to this place among the shown ones. */
export function moveField(boxes: Box[], kindId: string, fieldId: string, to: number, now: string): Box[] {
  return changeDef(boxes, kindId, (d) => {
    const shown = d.fields.filter((f) => !f.hidden);
    const from = shown.findIndex((f) => f.id === fieldId);
    const at = Math.max(0, Math.min(to, shown.length - 1));
    if (from < 0 || from === at) return null;
    const order = [...shown];
    order.splice(at, 0, ...order.splice(from, 1));
    return { ...d, fields: [...order, ...d.fields.filter((f) => f.hidden)] };
  }, now);
}

export function withCardKind(boxes: Box[], cardId: string, kindId: string | null): Box[] {
  const card = boxes.find((b) => b.id === cardId && b.kind === 'text');
  if (!card || (card.cardKind ?? null) === kindId) return boxes;
  const next: Box = { ...card };
  if (kindId) next.cardKind = kindId; else delete next.cardKind;   // its values stay
  return boxes.map((b) => (b === card ? next : b));
}

const same = (a: CardValue | undefined, b: CardValue | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);

export function withCardValue(boxes: Box[], cardId: string, fieldId: string, value: CardValue | null): Box[] {
  const card = boxes.find((b) => b.id === cardId && b.kind === 'text');
  if (!card) return boxes;
  const v: CardValue | undefined = typeof value === 'string' ? (value.trim() ? value.slice(0, MAX_VALUE) : undefined) : value ?? undefined;
  if (same(card.fields?.[fieldId], v)) return boxes;
  const fields: Record<string, CardValue> = { ...(card.fields ?? {}) };
  if (v === undefined) delete fields[fieldId]; else fields[fieldId] = v;
  const next: Box = { ...card };
  if (Object.keys(fields).length) next.fields = fields; else delete next.fields;
  return boxes.map((b) => (b === card ? next : b));
}

export interface CardFieldRow { id: string; name: string | null; type: 'text' | 'link'; to: string | null; value: CardValue | null }

/** What an opened Card shows: its kind's fields in order, then any value whose definition is missing (name null: the screen says "Field"). A removed field's value is not shown. */
export function rowsOfCard(boxes: Box[], card: Box): CardFieldRow[] {
  const def = card.cardKind ? defEntry(boxes, card.cardKind)?.cardKindDef : undefined;
  const known = new Set((def?.fields ?? []).map((f) => f.id));
  const rows: CardFieldRow[] = (def?.fields ?? []).filter((f) => !f.hidden).map((f) => ({ id: f.id, name: f.name, type: f.type, to: f.to ?? null, value: card.fields?.[f.id] ?? null }));
  for (const [id, value] of Object.entries(card.fields ?? {})) {
    if (!known.has(id) && card.cardKind) rows.push({ id, name: null, type: typeof value === 'string' ? 'text' : 'link', to: null, value });
  }
  return rows;
}
