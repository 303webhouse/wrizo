import { useSyncExternalStore } from 'react';
import type { JournalEntry } from '../../types';
import { flushNow, generateId } from '../../store/persistence';
import { birth, mintUnbornId, readDescriptor, unbornHref, type UnbornDescriptor } from '../../store/unbornPage';
import { PLANS_GATE } from '../../store/plansGate';
import { boardFromShape, type BoardShape } from '../../store/boardPreset';
import { prefsVersion, setPref, subscribePrefs } from '../prefsSaved';
import { cleanName } from '../parts';
import { BOARD_PRESETS_FACT, factSize, heldOf, NAME_MAX, othersSize, PRESETS_CAP, stampAfter } from './myPresets';

// HER BOARD PRESETS (PRESETS-B; Fable, Dec 10, 11:30 am): a Board's shape (store/boardPreset.ts) saved with her account in the fact `boardPresets`, one entry per preset under its own key with its own
// stamp, a removed one left as null so no other device brings it back (the rules of myPresets.ts, and its one 64 KB cap). A Board made from one keeps nothing of the preset.

export interface MyBoardPreset extends BoardShape { kind: 'board'; name: string; made: string }
export type BoardSaveResult = { ok: true; id: string } | { ok: false; why: 'name' | 'full' };

const held = () => heldOf<MyBoardPreset>(BOARD_PRESETS_FACT);

/** Her Board presets, newest first. */
export function myBoardPresets(): { id: string; preset: MyBoardPreset }[] {
  return Object.entries(held().entries)
    .flatMap(([id, preset]) => (preset && typeof preset === 'object' && Array.isArray(preset.cards) ? [{ id, preset }] : []))
    .sort((a, b) => String(b.preset.made).localeCompare(String(a.preset.made)));
}

// write one entry under its own stamp; refused only where it GROWS past the one cap
function put(id: string, preset: MyBoardPreset, at: string): BoardSaveResult {
  const { fieldAt, entries } = held();
  const next = { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: at } };
  const size = JSON.stringify({ ...next, at }).length;
  if (size + othersSize(BOARD_PRESETS_FACT) > PRESETS_CAP && size > factSize(BOARD_PRESETS_FACT)) return { ok: false, why: 'full' };
  setPref(BOARD_PRESETS_FACT, next);
  return { ok: true, id };
}

export function saveBoardPreset(name: string, shape: BoardShape): BoardSaveResult {
  const called = cleanName(name).slice(0, NAME_MAX);
  if (!called) return { ok: false, why: 'name' };
  const made = new Date().toISOString();
  const { kind: _k, name: _n, made: _m, ...bare } = shape as Partial<MyBoardPreset>;   // a Duplicate hands in a whole preset
  void _k; void _n; void _m;
  return put(`b${generateId()}`, { kind: 'board', name: called, made, ...(bare as BoardShape) }, made);
}

export function renameBoardPreset(id: string, name: string): BoardSaveResult {
  const called = cleanName(name).slice(0, NAME_MAX);
  const { fieldAt, entries } = held();
  const was = entries[id];
  if (!called || !was) return { ok: false, why: 'name' };
  if (called === was.name) return { ok: true, id };
  return put(id, { ...was, name: called }, stampAfter(fieldAt[id]));
}

export function removeBoardPreset(id: string): void {
  const { fieldAt, entries } = held();
  if (!entries[id]) return;
  setPref(BOARD_PRESETS_FACT, { ...entries, [id]: null, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

/** The Undo of a delete: the same preset under the same id, stamped after its mark. No cap: it is hers already. */
export function restoreBoardPreset(id: string, preset: MyBoardPreset): void {
  const { fieldAt, entries } = held();
  if (entries[id]) return;
  setPref(BOARD_PRESETS_FACT, { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

export function useMyBoardPresets(): { id: string; preset: MyBoardPreset }[] {
  useSyncExternalStore(subscribePrefs, prefsVersion);
  return myBoardPresets();
}

/** A NEW Board from her preset, born at the place the door names, under the preset's name. */
export function makeBoardFromPreset(preset: MyBoardPreset, target: Partial<UnbornDescriptor>): JournalEntry {
  const d = readDescriptor(unbornHref({ ...target, kind: 'board' }).split('?')[1] ?? '');
  const born = birth(mintUnbornId(), d, { pageType: 'board', text: preset.name, boxes: boardFromShape(preset, generateId, new Date().toISOString()) });
  flushNow();
  return born;
}

// the checks' seam, under the switch only
if (PLANS_GATE && typeof window !== 'undefined') {
  (window as unknown as { wrizoMyBoardPresets?: unknown }).wrizoMyBoardPresets = { list: myBoardPresets };
}
