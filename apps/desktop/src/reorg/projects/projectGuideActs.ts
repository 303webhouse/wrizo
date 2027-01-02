import type { DeskTermId } from '../../store/lexicon/terms';
import { addPageLink, createDrawer, createJournalPage, flushNow, generateId, getDrawers, getJournalEntry, pairBoardWithPage, saveProject } from '../../store/persistence';
import { createSet } from '../../store/place';
import { createEmptyScriptDoc } from '../../store/scriptDoc';
import { serializeScriptDoc } from '../../store/scriptText';
import { birth, mintUnbornId, readDescriptor, unbornHref } from '../../store/unbornPage';
import { DECKS } from '../../decks/library';
import { materializeDeck } from '../../decks/engine';
import type { DeckDefinition } from '../../decks/types';
import { shapesHere } from '../../decks/shapeSeam';
import { applyPreset, applyQuickPreset, addSpecialPart } from '../docKindActs';
import { PRESETS } from '../docKinds';
import { ensureDoc, partsOfDoc } from '../parts';
import { PLAN_PRESETS } from '../backMenu/planPresets';
import { loadPlanPreset } from '../backMenu/planPresetLoad';
import type { Box } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { setDocSetting } from '../docSettings';
import { walkSteps } from '../walk/stepModel';
import { projectCards } from './projectCards';
import { withPeopleKinds, withPlaces } from '../../store/peopleKinds';
import { projectType, type ProjectBoard, type ProjectPage } from './projectTypes';
import './projectTypesGate';

// A PROJECT ARRIVES (Fable, Nov 30, 3:00 pm and 5:50 pm; project-presets.md section 1). The one act behind the Projects guide's Start. Everything it makes is ordinary and made through the app's own write paths: a Project
// box (createDrawer), a set per Page born as any new Page is (store/unbornPage.ts `birth`), its Sections by the Pages preset's own act, Boards dealt by the decks' own engine, each linked to the first Page, and the Plan
// cards on that Page's own Plan Board. NOTHING about the type is saved (Nick: "a Project does not remember its type"). Her Board tick is ignored; her Plan tick is honoured (rule 8). No AI, nothing sent.

export interface ProjectStart { drawerId: string; openId: string; pageIds: string[]; boardIds: string[]; planPageId: string | null }

/** Rule 6: named for its type, ready to change; a second one is "Worldbuilding 2". */
export function freeName(base: string, taken: readonly string[]): string {
  const has = new Set(taken.map((n) => n.trim().toLowerCase()));
  if (!has.has(base.toLowerCase())) return base;
  for (let i = 2; ; i += 1) if (!has.has(`${base} ${i}`.toLowerCase())) return `${base} ${i}`;
}

const pageName = (p: ProjectPage, t: (k: DeskTermId) => string): string => (p.name ? t(p.name) : PRESETS.find((x) => x.id === p.preset)?.label ?? t('reorgUntitled'));

// a deck's wizard is answered for her with its first answer (Three cards, say); a genre question takes "other", so nothing is presumed about her world. Its notes stand in the preset's own shape, as its picture shows them (Fable, Jan 1)
function dealt(deck: DeckDefinition): Box[] {
  const answers = Object.fromEntries(deck.questions.map((q) => [q.id, (q.options.find((o) => o.id === 'other') ?? q.options[0])?.id ?? '']));
  return liveBoxes(materializeDeck(deck, answers, [], [], shapesHere()).boxes);
}
/** what a Board of a type is born with: read by the act below, and by its picture (components/ProjectPieces.tsx), so the two cannot differ */
export function boxesFor(b: ProjectBoard, t: (k: DeskTermId) => string): Box[] {
  if (b.cards) return projectCards(b.cards, t, generateId);
  if (b.kinds === 'people') return withPeopleKinds([], t, new Date().toISOString());
  if (b.kinds === 'places') return withPlaces([], t, new Date().toISOString());
  const deck = b.deck ? DECKS.find((d) => d.id === b.deck) : undefined;
  return deck ? grayed(dealt(deck), b.one ? t(b.one) : undefined) : [];
}

// GRAY, NOT WRITTEN (Fable, Dec 24, 9:38 am: "a world she has just made says nothing in her voice"): a Board a Project is born with writes no numbered words on a Card. "Event (1)" goes and its question
// stays, gray. `one`: one Card of the deal alone, with that gray question.
const NUMBERED = /^[^\n]+ \(\d+\)\n*$/;
function grayed(boxes: Box[], one?: string): Box[] {
  let kept = false;
  return boxes.flatMap((x) => {
    if (x.kind !== 'text' || !NUMBERED.test(x.text ?? '')) return [x];
    if (one === undefined) return [{ ...x, text: '' }];
    if (kept) return [];
    kept = true;
    return [{ ...x, text: '', prompt: one }];
  });
}

/** Makes the whole Project. `structure`: the Plan question 3 picked (Novel); `pilot`: the preset question 3 picked for the Page the type names as its pilot (TV Series); `name`: what she called it, if she did. Returns null for a type that is not in the app. */
export function startProject(typeId: string, structure: string | null, planTick: boolean, t: (k: DeskTermId) => string, pilot: string | null = null, name = ''): ProjectStart | null {
  const type = projectType(typeId);
  if (!type) return null;
  const drawer = createDrawer(freeName(name.trim() || t(type.word), getDrawers().map((d) => d.name)));

  const sets: string[] = [];
  const pageIds = type.pages.map((p, i) => {
    const set = createSet(drawer.id, pageName(p, t));
    const presetId = type.pilot && i === type.pilot.page && pilot && type.pilot.options.includes(pilot) ? pilot : p.preset;
    const preset = PRESETS.find((x) => x.id === presetId);
    const screenplay = preset?.kind === 'screenplay';
    if (screenplay) saveProject({ ...set, kind: 'screenplay' });
    sets.push(set.id);
    const script = screenplay ? createEmptyScriptDoc() : null;
    const born = birth(mintUnbornId(), readDescriptor(unbornHref({ binderId: set.id }).split('?')[1] ?? ''), script ? { pageType: 'script', script, text: serializeScriptDoc(script) } : { text: '' });
    // the Page's own Sections: the Pages preset's act, or the same act with the appendix's names; a blank Page keeps its one empty Section
    // (a term paper opens on its Title Page, where she picks the style: it is not born with the Class Essay's guide)
    if (preset) applyPreset(born.id, preset.id, p.titlePage ? 'none' : undefined);
    else if (p.sections) applyQuickPreset(born.id, p.sections.join('\n'));
    if (p.titlePage) addSpecialPart(born.id, 'title');
    const doc = ensureDoc(born.id);
    return (doc.ok ? partsOfDoc(doc.docId)[0]?.id : undefined) ?? born.id;
  });

  // the Boards live in the first Page's set; each is linked to the first Page as a Board links today, except the one that IS a Page's Plan Board
  const planBoard = type.plan?.board;
  const boardIds = type.boards.map((b) => createJournalPage({ pageType: 'board', projectId: sets[0], origin: 'project', text: t(b.name), boxes: boxesFor(b, t) }).id);
  boardIds.forEach((id, i) => { if (i !== planBoard) addPageLink(pageIds[0], { bEntryId: id }); });

  const planPageId = type.plan ? pageIds[type.plan.page] : null;
  if (planPageId && planBoard !== undefined) pairBoardWithPage(boardIds[planBoard], planPageId);
  const plan = PLAN_PRESETS.find((x) => x.id === (type.plan?.structure ?? structure));
  if (planPageId && plan && planTick) loadPlanPreset(planPageId, plan, t);

  // "Continue your Guide" (Fable, 5:50 pm): Plan cards that arrived are offered for the walk the way a Page from a structure is, by its saved place on the first step; the walk is never opened for her
  const boardId = planPageId ? getJournalEntry(planPageId)?.planBoardId : null;
  const firstStep = boardId ? walkSteps(liveBoxes(getJournalEntry(boardId)?.boxes), new Set(), () => false)[0] : undefined;
  if (planPageId && firstStep) setDocSetting(planPageId, { walk: { stepId: firstStep.id } });

  flushNow();
  const openId = type.opens === 'board' ? boardIds[0] : pageIds[0];
  return getJournalEntry(openId) ? { drawerId: drawer.id, openId, pageIds, boardIds, planPageId } : null;
}

/** "Just Start Empty" (and "Not Sure Yet"): one Project with one blank Page. */
export function startEmptyProject(t: (k: DeskTermId) => string, name = ''): ProjectStart {
  const drawer = createDrawer(freeName(name.trim() || t('guideProjEmpty'), getDrawers().map((d) => d.name)));
  const set = createSet(drawer.id, t('reorgUntitled'));
  const born = birth(mintUnbornId(), readDescriptor(unbornHref({ binderId: set.id }).split('?')[1] ?? ''), { text: '' });
  flushNow();
  return { drawerId: drawer.id, openId: born.id, pageIds: [born.id], boardIds: [], planPageId: null };
}
