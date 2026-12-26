import type { Box, JournalEntry, ScriptDoc, ScriptEl } from '../types';
import { flattenScenes, groupIntoScenes } from './scriptDoc';
import { upperFor, scriptFormOf, type ScriptForm } from './scriptMetrics';
import { scriptSections } from './scriptWhole';
import { sceneRows } from './scriptScenes';
import { boardName } from './entryText';
import { namedKindOf } from './boardKind';
import { liveBoxes, tombstone } from './boxTombstones';
import { newSheet } from './inkSheet';
import { bottomOf, AFTER_HERS } from './visualPresets';
import {
  addPageLink, createBoardPage, createJournalPage, generateId, getJournalEntries, getJournalEntry, getProject, isAutoSet, saveBoardBoxes, softDeleteEntry,
} from './persistence';
import { unnamedDoc } from './docName';

// BOARD THIS SCENE (PRESETS-B; Fable, Dec 24, next-wave brief 3; Nick's plan of Dec 22). No AI. A scene's lines are read from the stored script; she ticks those that deserve a panel; each tick becomes a frame on a
// Storyboard Board beside the script: the scene's heading over it, an empty frame, her line under it letter for letter. The heading card carries the way back to the script (`sourceEntryId`: a press on it goes
// there). Nothing new is saved: a Sheet (the Visual storyboard's frame), text cards, the groups that hold them together, and the Board's join to the script. The script is never written.

export interface PanelLine { id: string; text: string; ticked: boolean }
export interface SceneReading { heading: string; lines: PanelLine[] }

/** her line as the screen draws it: capitals where the script draws capitals */
const said = (el: ScriptEl, form?: ScriptForm): string => {
  const text = el.text.replace(/\r\n?/g, '\n').trim();
  return upperFor(el.t, form) ? text.toUpperCase() : text;
};
const bracketed = (s: string): string => `${s.startsWith('(') ? '' : '('}${s}${s.endsWith(')') ? '' : ')'}`;

/** The scene's heading and its lines, or null where there is no such scene. Action and shot lines stand ticked; a speech is one line, her cue before it, and is not ticked; the rest is not ticked. */
export function readScene(doc: ScriptDoc | undefined, sceneId: string, form?: ScriptForm): SceneReading | null {
  if (!doc) return null;
  const scene = groupIntoScenes(flattenScenes(doc.scenes), doc.scenes).find((s) => s.heading.id === sceneId && s.heading.t === 'scene');
  if (!scene) return null;
  const lines: PanelLine[] = [];
  let cue: { id: string; name: string; said: string[] } | null = null;
  const endSpeech = () => { if (cue && cue.said.length) lines.push({ id: cue.id, text: `${cue.name}: ${cue.said.join(' ')}`, ticked: false }); cue = null; };
  for (const el of scene.body) {
    const text = el.struck ? '' : said(el, form);
    if (el.t === 'character') { endSpeech(); if (text) cue = { id: el.id, name: text, said: [] }; continue; }
    if (cue && (el.t === 'paren' || el.t === 'dialogue')) { if (text) cue.said.push(el.t === 'paren' ? bracketed(text) : text); continue; }
    endSpeech();
    if (text) lines.push({ id: el.id, text, ticked: el.t === 'action' || el.t === 'shot' });
  }
  endSpeech();
  return { heading: said(scene.heading, form).replace(/\s+/g, ' '), lines };
}

// ---------------------------------------------------------------------------- the frames

const LEFT = 0.02, ACROSS = 4, BETWEEN = 0.012, HEAD_H = 0.07, LINE_H = 0.09, GAP = 0.008, ROW_GAP = 0.035, FIRST_TOP = 0.05;

/** The new pieces alone, four frames across, under everything on the Board: heading card, empty frame, line card, each three one group. */
export function sceneFrames(heading: string, lines: readonly string[], from: string, boxes: Box[], strokes: Parameters<typeof bottomOf>[1], now: string, newId: () => string): Box[] {
  const hers = bottomOf(boxes, strokes);
  const top = hers === null ? FIRST_TOP : hers + AFTER_HERS;
  let z = boxes.reduce((m, b) => Math.max(m, b.z), 0);
  const cell = (1 - 2 * LEFT) / ACROSS, w = cell - BETWEEN;
  const sample = newSheet('frame', '', 0, 0);
  const h = (w * sample.h) / sample.w;
  const tall = HEAD_H + GAP + h + GAP + LINE_H + ROW_GAP;
  return lines.flatMap((line, i) => {
    const x = LEFT + (i % ACROSS) * cell + BETWEEN / 2, y = top + Math.floor(i / ACROSS) * tall, groupId = newId();
    return [
      { id: newId(), kind: 'text', x, y, w, h: HEAD_H, z: ++z, groupId, text: heading, sourceEntryId: from, portedAt: now } as Box,
      { ...newSheet('frame', newId(), y + HEAD_H + GAP, ++z), x, w, h, groupId },
      { id: newId(), kind: 'text', x, y: y + HEAD_H + GAP + h + GAP, w, h: LINE_H, z: ++z, groupId, text: line } as Box,
    ];
  });
}

// ---------------------------------------------------------------------------- the Board beside the script

const joined = (a: JournalEntry, bId: string): boolean => (a.pageLinks ?? []).some((l) => !l.deletedAt && !l.aBoxId && !l.bBoxId && l.bEntryId === bId);

/** The Sections that are one script with this one: its Project's screenplay Sections, or itself alone. */
function scriptOf(sectionId: string): string[] {
  const row = getJournalEntry(sectionId);
  const project = row?.projectId ? getProject(row.projectId) : undefined;
  return project && !isAutoSet(project) ? scriptSections(project.id).map((e) => e.id) : [sectionId];
}

/** The Storyboard Board joined to this script (the first made), or null. */
export function storyboardBeside(sectionId: string): JournalEntry | null {
  const script = new Set(scriptOf(sectionId));
  const found = getJournalEntries().filter((e) => !e.deletedAt && e.pageType === 'board' && namedKindOf(e) === 'storyboard'
    && [...script].some((id) => { const page = getJournalEntry(id); return joined(e, id) || (!!page && joined(page, e.id)); }));
  return found.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))[0] ?? null;
}

export interface SceneBoarded { boardId: string; made: boolean; added: string[]; frames: number }

const drawerOf = (projectId: string | null | undefined): string | undefined => (projectId ? getProject(projectId)?.drawerId : undefined);
const hasStoryboard = (projectId: string): boolean => getJournalEntries().some((e) => !e.deletedAt && e.pageType === 'board' && namedKindOf(e) === 'storyboard' && (e.projectId === projectId || (!!drawerOf(projectId) && drawerOf(e.projectId) === drawerOf(projectId))));
const scriptName = (page: JournalEntry): string => {
  const project = page.projectId ? getProject(page.projectId) : undefined;
  return (project && !isAutoSet(project) && !unnamedDoc(project.title) && project.title.trim()) || boardName(page.text, 'Script').slice(0, 60);
};

/** The scene a heading Card leads to, found by her own words: its heading, then the line under it where two scenes share a heading, then their order on the Board. Null: not a scene's Card. */
export function sceneOfCard(card: Box, boxes: Box[]): { sectionId: string; sceneId: string } | null {
  const sectionId = card.sourceEntryId;
  const script = sectionId ? getJournalEntry(sectionId)?.script : undefined;
  if (!sectionId || !script) return null;
  const first = (b: Box): string => (b.text ?? '').split('\n')[0].trim();
  const heading = first(card);
  const rows = sceneRows(script).filter((r) => r.title === heading);
  if (!rows.length) return null;
  if (rows.length === 1) return { sectionId, sceneId: rows[0].id };
  const live = liveBoxes(boxes);
  const line = live.find((b) => b.kind === 'text' && !!card.groupId && b.groupId === card.groupId && !b.sourceEntryId)?.text;
  const form = scriptFormOf(getJournalEntry(sectionId));
  const byLine = line ? rows.find((r) => readScene(script, r.id, form)?.lines.some((l) => l.text === line)) : undefined;
  if (byLine) return { sectionId, sceneId: byLine.id };
  const same = live.filter((b) => b.kind === 'text' && b.sourceEntryId === sectionId && first(b) === heading).sort((a, c) => a.y - c.y || a.x - c.x);
  return { sectionId, sceneId: (rows[same.findIndex((b) => b.id === card.id)] ?? rows[0]).id };
}

/** Make the frames: onto the Storyboard the script has, or onto a new one joined to it. `name` names a new Board. Null: nothing ticked, or no such scene. */
export function boardScene(sectionId: string, sceneId: string, ticked: ReadonlySet<string>, name: string): SceneBoarded | null {
  const page = getJournalEntry(sectionId);
  const scene = readScene(page?.script, sceneId, scriptFormOf(page));
  const lines = scene?.lines.filter((l) => ticked.has(l.id)).map((l) => l.text) ?? [];
  if (!page || !scene || !lines.length) return null;
  const now = new Date().toISOString();
  const beside = storyboardBeside(sectionId);
  const had = liveBoxes(beside?.boxes);
  const pieces = sceneFrames(scene.heading, lines, sectionId, had, beside?.strokes ?? [], now, generateId);
  const added = pieces.map((b) => b.id);
  if (beside) {
    saveBoardBoxes(beside.id, [...had, ...pieces]);
    return { boardId: beside.id, made: false, added, frames: lines.length };
  }
  const meta: Box = { id: generateId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard', homeView: 'open', updatedAt: now };
  // where her Project has a Storyboard already, a new one says whose it is (Fable, Dec 24, next wave two 1d)
  const called = page.projectId && hasStoryboard(page.projectId) ? `${name} · ${scriptName(page)}` : name;
  const made = page.projectId
    ? createBoardPage(page.projectId, called)
    : createJournalPage({ pageType: 'board', text: called, origin: 'loose', source: 'page', boxes: [] });
  saveBoardBoxes(made.id, [meta, ...pieces]);
  addPageLink(made.id, { bEntryId: sectionId });
  return { boardId: made.id, made: true, added, frames: lines.length };
}

/** Take back exactly what a press brought: a new Board goes to the Trash; on an old one the added pieces are marked removed. Nothing else is touched. */
export function unboardScene(done: SceneBoarded): boolean {
  if (done.made) { softDeleteEntry(done.boardId); return true; }
  const board = getJournalEntry(done.boardId);
  if (!board) return false;
  const now = new Date().toISOString(), mine = new Set(done.added);
  saveBoardBoxes(done.boardId, liveBoxes(board.boxes).map((b) => (mine.has(b.id) ? tombstone(b, now) : b)));
  return true;
}
