import { useSyncExternalStore } from 'react';
import { addPageLink, createDrawer, createJournalPage, flushNow, generateId, getDrawers, saveProject } from '../../store/persistence';
import { pairBoardWithPage } from '../../store/persistence/planPairing';
import { createSet, ensureSet } from '../../store/place';
import { birth, mintUnbornId, readDescriptor, unbornHref } from '../../store/unbornPage';
import { PLANS_GATE } from '../../store/plansGate';
import { deskTerm } from '../../store/deskLexicon';
import { boardFromShape } from '../../store/boardPreset';
import { getPref, prefsVersion, setPref, subscribePrefs } from '../prefsSaved';
import { cleanName, partsOfDoc } from '../parts';
import { getBoxes, setBoxLook } from '../railMemory';
import { freeName, startProject } from '../projects/projectGuideActs';
import { PROJECT_TYPES } from '../projects/projectTypes';
import { factSize, heldOf, NAME_MAX, othersSize, PRESETS_CAP, PRESETS_FACT, BOARD_PRESETS_FACT, PROJECT_PRESETS_FACT, stampAfter } from './myPresets';
import { makePageFromPreset } from './myPresetMake';
import { readProject, shapeFromProject, tickKey, type ProjectShape } from './projectShape';

// HER PROJECT PRESETS (PRESETS-B; Fable, Dec 10, 6:25 pm): a Project's shape (projectShape.ts) saved with her account in the fact `projectPresets`, one entry per preset under its own key with its own stamp, a removed one
// left as null so no other device brings it back (the rules of myPresets.ts, and the one 64 KB cap for all three facts). A Project made from one is new throughout and keeps nothing of the preset.

export interface MyProjectPreset extends ProjectShape { kind: 'project'; name: string; made: string }
export type ProjectSaveResult = { ok: true; id: string } | { ok: false; why: 'name' | 'full' };

const held = () => heldOf<MyProjectPreset>(PROJECT_PRESETS_FACT);

/** Her Project presets, newest first. */
export function myProjectPresets(): { id: string; preset: MyProjectPreset }[] {
  return Object.entries(held().entries)
    .flatMap(([id, preset]) => (preset && typeof preset === 'object' && Array.isArray(preset.pages) && Array.isArray(preset.boards) ? [{ id, preset }] : []))
    .sort((a, b) => String(b.preset.made).localeCompare(String(a.preset.made)));
}

// write one entry under its own stamp; refused only where it GROWS past the one cap
function put(id: string, preset: MyProjectPreset, at: string): ProjectSaveResult {
  const { fieldAt, entries } = held();
  const next = { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: at } };
  const size = JSON.stringify({ ...next, at }).length;
  if (size + othersSize(PROJECT_PRESETS_FACT) > PRESETS_CAP && size > factSize(PROJECT_PRESETS_FACT)) return { ok: false, why: 'full' };
  setPref(PROJECT_PRESETS_FACT, next);
  return { ok: true, id };
}

export function saveProjectPreset(name: string, shape: ProjectShape): ProjectSaveResult {
  const called = cleanName(name).slice(0, NAME_MAX);
  if (!called) return { ok: false, why: 'name' };
  const made = new Date().toISOString();
  const { kind: _k, name: _n, made: _m, ...bare } = shape as Partial<MyProjectPreset>;   // a Duplicate hands in a whole preset
  void _k; void _n; void _m;
  return put(`j${generateId()}`, { kind: 'project', name: called, made, ...(bare as ProjectShape) }, made);
}

export function renameProjectPreset(id: string, name: string): ProjectSaveResult {
  const called = cleanName(name).slice(0, NAME_MAX);
  const { fieldAt, entries } = held();
  const was = entries[id];
  if (!called || !was) return { ok: false, why: 'name' };
  if (called === was.name) return { ok: true, id };
  return put(id, { ...was, name: called }, stampAfter(fieldAt[id]));
}

export function removeProjectPreset(id: string): void {
  const { fieldAt, entries } = held();
  if (!entries[id]) return;
  setPref(PROJECT_PRESETS_FACT, { ...entries, [id]: null, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

/** The Undo of a delete: the same preset under the same id, stamped after its mark. No cap: it is hers already. */
export function restoreProjectPreset(id: string, preset: MyProjectPreset): void {
  const { fieldAt, entries } = held();
  if (entries[id]) return;
  setPref(PROJECT_PRESETS_FACT, { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

export function useMyProjectPresets(): { id: string; preset: MyProjectPreset }[] {
  useSyncExternalStore(subscribePrefs, prefsVersion);
  return myProjectPresets();
}

const blankPage = (binderId: string): string => birth(mintUnbornId(), readDescriptor(unbornHref({ binderId }).split('?')[1] ?? ''), { text: '' }).id;

/** A NEW Project from her preset, named for it. Returns the new box and what to open: its first Page. */
export function makeProjectFromPreset(preset: MyProjectPreset, untitled: string): { drawerId: string; openId: string } {
  const drawer = createDrawer(freeName(preset.name, getDrawers().map((d) => d.name)));
  if (preset.box) setBoxLook(drawer.id, preset.box);
  // Boards with no Doc go to the app's own set, made first so that it IS that set
  const loose = preset.boards.some((b) => b.at === undefined) ? ensureSet(drawer.id) : null;
  const made = preset.pages.map(({ name, ...shape }) => {
    const set = createSet(drawer.id, name ?? untitled);
    if (shape.sections[0]?.form === 'script') saveProject({ ...set, kind: 'screenplay' });
    return { setId: set.id, first: makePageFromPreset({ kind: 'page', name: name ?? '', made: '', ...shape }, { binderId: set.id }) };
  });
  const now = new Date().toISOString();
  const boardIds = preset.boards.map((b) => {
    const boxes = boardFromShape(b, generateId, now);
    const home = (b.at !== undefined ? made[b.at]?.setId : undefined) ?? loose?.id ?? made[0]?.setId ?? ensureSet(drawer.id)?.id;
    const id = createJournalPage({ pageType: 'board', projectId: home, origin: 'project', text: b.name ?? '', boxes }).id;
    for (const i of b.links ?? []) { const page = made[i]?.first; if (page) addPageLink(page, { bEntryId: id }); }
    const planned = b.planOf !== undefined ? made[b.planOf] : undefined;
    if (planned?.first && pairBoardWithPage(id, planned.first)) {
      const cards = boxes.filter((x) => x.kind === 'text');
      const sections = partsOfDoc(planned.setId);
      for (const [card, section] of b.joins ?? []) if (cards[card] && sections[section]) addPageLink(id, { aBoxId: cards[card].id, bEntryId: sections[section].id });
    }
    return id;
  });
  const openId = made[0]?.first ?? boardIds[0] ?? blankPage(createSet(drawer.id, untitled).id);
  flushNow();
  return { drawerId: drawer.id, openId };
}

// the checks' seam, under the switch only
if (PLANS_GATE && typeof window !== 'undefined') {
  const untitled = (): string => deskTerm('reorgUntitled', 'machina');
  const save = (drawerId: string, name: string, all = false) => {
    const read = readProject(drawerId, untitled());
    return saveProjectPreset(name, shapeFromProject(read, new Set(all ? read.boards.flatMap((b) => b.lines.map((l) => tickKey(b.key, l.id))) : [])));
  };
  const sizeOf = (shape: object): number => JSON.stringify({ kind: 'project', name: 'A name of twenty chars', made: new Date().toISOString(), ...shape }).length + 60;   // 60: the entry's key and stamp
  (window as unknown as { wrizoProjectPresets?: unknown }).wrizoProjectPresets = {
    save,
    drawers: () => getDrawers().map((d) => ({ id: d.id, name: d.name })),
    look: (id: string) => getBoxes()[id] ?? null,
    bytes: () => [PRESETS_FACT, BOARD_PRESETS_FACT, PROJECT_PRESETS_FACT].reduce((n, f) => n + (getPref(f) ? factSize(f) : 0), 0),
    // each shipped Project type, started and read back as a preset (Fable's answer 2: the numbers)
    typeSizes: () => {
      const reads = PROJECT_TYPES.flatMap((type) => {
        const made = startProject(type.id, null, true, (k) => deskTerm(k, 'machina'));
        return made ? [{ type: type.id, read: readProject(made.drawerId, untitled()) }] : [];
      });
      const pages = reads.flatMap((r) => r.read.pages.map((p) => sizeOf(p))).sort((a, b) => b - a);
      const tenPages = pages.slice(0, 10).reduce((n, x) => n + x, 0);   // the ten largest Pages those types make
      return reads.map(({ type, read }) => {
        const bytes = sizeOf(shapeFromProject(read, new Set()));
        const ticked = sizeOf(shapeFromProject(read, new Set(read.boards.flatMap((b) => b.lines.map((l) => tickKey(b.key, l.id))))));
        return { type, bytes, ticked, pages: read.pages.length, boards: read.boards.length, tenPages, fit: Math.floor((PRESETS_CAP - tenPages) / bytes), fitTicked: Math.floor((PRESETS_CAP - tenPages) / ticked) };
      });
    },
  };
}
