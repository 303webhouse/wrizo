// SCRIPT batch 3, item 14: the scenes of a screenplay Section, and moving one (the review's finding 18). A scene is its slugline and every line under it up to the next;
// lines above the first slugline are no scene and stay on top. A move carries the whole stored scene, with whatever it holds beyond its lines.
import type { JournalEntry, Scene, ScriptDoc } from '../types';
import { createEmptyScriptDoc, flattenScenes, groupIntoScenes } from './scriptDoc';
import { flushNow, getJournalEntry, saveScriptDoc } from './persistence';
import { storedRowToken } from './persistence/entries';
import { adoptOpenScript, flushOpenScript } from '../reorg/search/openScript';

export interface SceneRow { id: string; title: string }
const regroup = (doc: ScriptDoc): Scene[] => groupIntoScenes(flattenScenes(doc.scenes), doc.scenes);
const isScene = (s: Scene): boolean => s.heading.t === 'scene' && (!!s.heading.text.trim() || s.body.some((e) => !!e.text.trim()));

/** The scenes of a script, in order, each named by its slugline in capitals ('' when the slugline is blank). */
export function sceneRows(doc: ScriptDoc | undefined): SceneRow[] {
  return doc ? regroup(doc).filter(isScene).map((s) => ({ id: s.heading.id, title: s.heading.text.replace(/\s+/g, ' ').trim().toUpperCase() })) : [];
}

// a Section's scenes, read once per save: the Sections list asks again while she types (the stored row is read in place and never changed here)
const kept = new Map<string, { row: unknown; at: string | null; rows: SceneRow[] }>();
export function sectionScenes(id: string): SceneRow[] {
  const now = storedRowToken(id);
  const was = kept.get(id);
  if (was && was.row === now.row && was.at === now.at) return was.rows;
  const rows = sceneRows((now.row as JournalEntry | null)?.script);
  kept.set(id, { row: now.row, at: now.at, rows });
  return rows;
}

const docOf = (scenes: Scene[]): ScriptDoc => ({ v: 1, scenes: scenes.length ? scenes : groupIntoScenes([]) });

/**
 * PURE: the scripts with the scene moved before the scene `beforeId` of the destination (null: at its end). `to` is null for a move within one script,
 * and the result's `to` is then null too. Null: no such scene or place, or nothing would change.
 */
export function movedScene(from: ScriptDoc, to: ScriptDoc | null, sceneId: string, beforeId: string | null): { from: ScriptDoc; to: ScriptDoc | null } | null {
  const source = regroup(from);
  const scene = source.find((s) => s.heading.id === sceneId && s.heading.t === 'scene');
  if (!scene || beforeId === sceneId) return null;
  const rest = source.filter((s) => s !== scene);
  let target = to ? regroup(to) : rest;
  // a script that holds only the blank heading a new one starts with takes the scene in its place
  if (to && target.length === 1 && !target[0].heading.text.trim() && !target[0].body.length) target = [];
  // its end is after its last words: Enter on a blackout leaves the next scene's blank heading there, and a scene moved behind it left an empty scene in the middle of the act (NOMAD, Dec 26)
  let end = target.length;
  while (end > 0 && ![target[end - 1]!.heading, ...target[end - 1]!.body].some((e) => e.text.trim())) end -= 1;
  const at = beforeId === null ? end : target.findIndex((s) => s.heading.id === beforeId);
  if (at < 0) return null;
  const placed = [...target.slice(0, at), scene, ...target.slice(at)];
  if (to) return { from: docOf(rest), to: docOf(placed) };
  return placed.every((s, i) => s === source[i]) ? null : { from: docOf(placed), to: null };
}

// what a script's lines say, for "has it changed since?"
const key = (doc: ScriptDoc | undefined): string => JSON.stringify(doc ? flattenScenes(doc.scenes).map((e) => [e.id, e.t, e.text]) : []);

export interface SceneMove { fromId: string; toId: string; before: { from: ScriptDoc; to: ScriptDoc }; after: { from: string; to: string } }

const read = (id: string): ScriptDoc | null => {
  const e = getJournalEntry(id);
  return e && e.pageType === 'script' ? e.script ?? createEmptyScriptDoc() : null;
};
// the open page saves her typing before a move reads it, and takes the new lines after
const flushBoth = (a: string, b: string) => { flushOpenScript(a); if (b !== a) flushOpenScript(b); };
const adoptBoth = (a: string, b: string) => { flushNow(); adoptOpenScript(a); if (b !== a) adoptOpenScript(b); };

/**
 * Move a scene of one screenplay Section before `beforeId` in another or the same (null: at its end). ACROSS SECTIONS THE DESTINATION IS WRITTEN FIRST, the source
 * second: a sync that stops between the two has the scene twice, never nowhere. `between` is the harness's seam, as in reorg/parts.ts.
 */
export function moveScene(fromId: string, sceneId: string, toId: string, beforeId: string | null, between?: () => void): SceneMove | null {
  flushBoth(fromId, toId);
  const same = fromId === toId;
  const from = read(fromId), to = read(toId);
  if (!from || !to) return null;
  const next = movedScene(from, same ? null : to, sceneId, beforeId);
  if (!next) return null;
  if (next.to) { saveScriptDoc(toId, next.to); between?.(); }
  saveScriptDoc(fromId, next.from);
  adoptBoth(fromId, toId);
  return { fromId, toId, before: { from, to }, after: { from: key(read(fromId) ?? undefined), to: key(read(toId) ?? undefined) } };
}

/** Put a move back, only while neither script changed since (else refused, nothing written). The Section that gave the scene gets it back first. */
export function undoSceneMove(m: SceneMove): boolean {
  flushBoth(m.fromId, m.toId);
  if (key(read(m.fromId) ?? undefined) !== m.after.from || key(read(m.toId) ?? undefined) !== m.after.to) return false;
  saveScriptDoc(m.fromId, m.before.from);
  if (m.toId !== m.fromId) saveScriptDoc(m.toId, m.before.to);
  adoptBoth(m.fromId, m.toId);
  return true;
}

// the harness's door: runs a move and hands back the headings STORAGE held between the two writes
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoScenes?: unknown }).wrizoScenes = {
    moveMidpoint: (fromId: string, sceneId: string, toId: string, beforeId: string | null) => {
      let mid: { from: string[]; to: string[] } | null = null;
      const heads = (id: string) => (read(id)?.scenes ?? []).map((s) => s.heading.id);
      moveScene(fromId, sceneId, toId, beforeId, () => { flushNow(); mid = { from: heads(fromId), to: heads(toId) }; });
      return mid;
    },
  };
}
