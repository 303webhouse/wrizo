// WHAT THE NEW WINDOW MAKES (PRESETS-B; the menu review, piece F). Every act is one the app already had: the unborn Page and Board, the Guide's own Start for a preset or a structure, a deck on a new Board,
// her own preset, a named Board. "A tile makes the thing at once": a Story, a Poem, a Paper or a Work is born with its type; Blank stays unsaved until her first word, as ever.
import { birth, mintUnbornId, readDescriptor, unbornHref, type UnbornDescriptor } from '../../store/unbornPage';
import { flushNow, generateId, getJournalEntry } from '../../store/persistence';
import { flushAll } from '../../store/flushRegistry';
import { routeForEntry } from '../../store/routeForEntry';
import { withNamedKind, type NamedKind } from '../../store/boardKind';
import { requestBoardInk } from '../../components/ink/boardInkIntent';
import { firstLine } from '../../store/entryText';
import { PRESETS, presetParts } from '../docKinds';
import { newGuideDoc } from '../presetGuideActs';
import type { GuidePick } from '../presetGuide';
import { presetMark, structureMark } from '../doors/shapeMarks';
import { playPresetArrival } from '../PresetArrival';
import { openWalk } from '../walk/walkDoor';
import { setDocSetting } from '../docSettings';
import { openInText } from '../pageStage';
import { newTargetOf, projectOfEntry, NOTEBOOK } from '../railData';
import type { SearchKind } from '../searchWords';
import type { DeskTermId } from '../../store/lexicon/terms';

export type Go = (to: string, opts?: { state?: unknown }) => void;
export type Typed = 'story' | 'poem' | 'paper' | 'work';

/** The page she is on, from the address: the window asks it once, as it opens. */
export const pageInAddress = (): string | null => /#\/page\/([^?/]+)/.exec(window.location.hash)?.[1] ?? null;
/** The Project she is in now, or null (on its own). */
export function placeNow(): string | null {
  const id = pageInAddress(), e = id ? getJournalEntry(id) : undefined;
  const at = e ? projectOfEntry(e) : null;
  return at === NOTEBOOK ? null : at;
}

export interface Making { place: string | null; navigate: Go; t: (k: DeskTermId) => string }

export const where = (m: Making): Partial<UnbornDescriptor> | null => (m.place === null ? { origin: 'loose' } : newTargetOf(m.place, m.t('reorgUntitled')));
// a departure she can walk back from in one tap, when what she left is a page that exists (PAGE IS PRIMARY)
function backTo(): { state?: unknown } {
  const id = pageInAddress(), e = id ? getJournalEntry(id) : undefined;
  return e?.text.trim() ? { state: { fromBoardId: e.id, fromBoardTitle: firstLine(e.text).slice(0, 60), backHere: true } } : {};
}

export function makeBlank(m: Making): void {
  const at = where(m);
  if (!at) return;
  flushAll();
  m.navigate(unbornHref({ ...at, openText: true } as Partial<UnbornDescriptor>));
}
export function makeScript(m: Making): void {
  const at = where(m);
  if (!at) return;
  flushAll();
  m.navigate(unbornHref({ ...at, structure: 'screenplay' }));
}
/** A Story, a Poem, a Paper or a Work: born now, with its type, and she lands writing in it. */
export function makeTyped(m: Making, type: Typed): void {
  const at = where(m);
  if (!at) return;
  flushAll(); flushNow();
  const back = backTo();
  const born = birth(mintUnbornId(), readDescriptor(unbornHref(at).split('?')[1] ?? ''), { text: '' });
  setDocSetting(born.id, { menuType: type });
  flushNow();
  openInText(born.id);
  m.navigate(routeForEntry(born), back);
}
/** A Board of a kind: Cards is today's unborn Board; a named kind is born with its name; Timeline and Family are their presets dealt on a new Board. */
export function makeBoard(m: Making, kind: 'cards' | 'timeline' | 'family' | NamedKind, answers?: string): void {
  const at = where(m);
  if (!at) return;
  flushAll(); flushNow();
  const back = backTo();
  if (kind === 'cards') { m.navigate(unbornHref({ ...at, kind: 'board' }), back); return; }
  if (kind === 'timeline' || kind === 'family') { m.navigate(unbornHref({ ...at, kind: 'board', ...(answers ? { deckAnswers: answers } : {}), deck: kind === 'timeline' ? 'timeline' : 'people-and-houses' } as Partial<UnbornDescriptor>), back); return; }
  const born = birth(mintUnbornId(), readDescriptor(unbornHref({ ...at, kind: 'board' }).split('?')[1] ?? ''), { text: '', boxes: withNamedKind([], kind, generateId) });
  flushNow();
  if (kind === 'map') requestBoardInk(born.id);
  m.navigate(routeForEntry(born), back);
}
/** A preset, a structure or a deck: the Guide's own Start with that one pick; a deck on a new Board. */
export function makePreset(m: Making, kind: SearchKind, id: string): void {
  const at = where(m);
  if (!at) return;
  if (kind === 'deck') { flushAll(); m.navigate(unbornHref({ ...at, kind: 'board', deck: id } as Partial<UnbornDescriptor>), backTo()); return; }
  startPick(m, { preset: kind === 'preset' ? id : null, structure: kind === 'structure' ? id : null, style: null }, false);
}
export function startPick(m: Making, pick: GuidePick, guided: boolean): void {
  const at = where(m);
  if (!at) return;
  flushAll();
  if (!pick.preset && !pick.structure) { m.navigate(unbornHref(at)); return; }
  const back = backTo();
  const made = getJournalEntry(newGuideDoc(pick, at, m.t));
  if (!made) return;
  if (made.pageType !== 'script') openInText(made.id);
  m.navigate(routeForEntry(made), back);
  const mark = structureMark(pick.structure) ?? presetMark(pick.preset);
  const preset = PRESETS.find((x) => x.id === pick.preset);
  if (!guided && mark) playPresetArrival({ pageId: made.id, mark, parts: preset ? presetParts(preset, pick.style ?? 'none') : [] });
  if (guided) openWalk(made.id);
}
