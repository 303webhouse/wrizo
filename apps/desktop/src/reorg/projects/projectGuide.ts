import { BLANK, LIVE, STORY_SO_FAR, ans, question, resolvePlan, settle, type GuideAnswer, type GuideLive, type GuideNode, type GuideQuestion, type GuideTermId } from '../presetGuide';
import { projectType } from './projectTypes';

// THE PROJECTS GUIDE, ITS PURE HALF (Fable, Nov 30, 5:50 pm: "the Projects guide mirrors the Pages guide ... Words from project-presets.md section 2"). It is the Pages Guide's own machinery (presetGuide.ts: the same questions,
// pruning and walk) over a second fixed table: no AI, nothing saved, nothing sent. IT LANDS ONLY ON WHAT IS IN THE APP: an answer whose type is not in projectTypes.ts is left out, a question left with one answer is skipped,
// so the second wave's answers appear by themselves when their types are added.

interface Row { id: string; word: GuideTermId; type: string }
const row = (id: string, word: GuideTermId, type: string): Row => ({ id, word, type });
const has = (id: string): boolean => !!projectType(id);

/** A landing on a type: its alternative only if that is another type in the app; Novel's carries the Plan question 3 picked, TV Series' the pilot's preset ("Half-Hour or Hour?", `pick.preset`). */
const land = (type: string, alt: string | null, structure: string | null = null, pilot: string | null = null): GuideNode => ({
  kind: 'landing',
  landing: { pick: { ...BLANK, structure, preset: pilot }, alt: null, blank: false, project: type, altProject: alt && alt !== type && has(alt) ? alt : null },
});
const answers = (rows: readonly Row[], alt: string | null): GuideAnswer[] => rows.flatMap((row) => (has(row.type) ? [ans(row.id, row.word, land(row.type, alt))] : []));
/** Serial's answers: TV Series is the second place question 3 is asked (project-presets.md section 2): "Half-Hour or Hour?" picks the pilot's Page. */
const serialAnswers = (): GuideAnswer[] => SERIAL.flatMap((row) => {
  if (!has(row.type)) return [];
  if (row.type !== 'tv-series') return [ans(row.id, row.word, land(row.type, 'serial'))];
  const tv = settle(question('project-tv', 'guideProjQHalfHour', [ans('half', 'guideProjAnsHalfHour', land('tv-series', 'serial', null, 'tv-half-hour')), ans('hour', 'guideProjAnsHour', land('tv-series', 'serial', null, 'tv-hour'))]));
  return tv ? [ans(row.id, row.word, tv)] : [];
});

// "Paper" is a term paper; the one with Methods and Results stands beside it under its own name (Fable, Dec 26)
const RESEARCH: readonly Row[] = [row('paper', 'guideProjAnsPaper', 'term-paper'), row('study', 'guideProjResearchPaper', 'research-paper'), row('thesis', 'guideProjThesis', 'thesis'), row('reporting', 'guideProjAnsReporting', 'investigation'), row('gathering', 'guideProjAnsGathering', 'research')];
const COLUMN_BLOG: readonly Row[] = [row('blog', 'guideProjBlog', 'blog'), row('column', 'guideProjAnsColumn', 'column'), row('newsletter', 'guideProjNewsletter', 'newsletter')];
const CLASS: readonly Row[] = [row('taking', 'guideProjAnsTaking', 'class-assignments'), row('teaching', 'guideProjAnsTeaching', 'course-i-teach')];
const SERIAL: readonly Row[] = [row('web', 'guideProjAnsWebSerial', 'serial'), row('books', 'guideProjBookSeries', 'book-series'), row('tv', 'guideProjAnsTvSeries', 'tv-series'), row('show', 'guideProjAnsShow', 'show')];
const COLLECTION: readonly Row[] = [row('art', 'guideProjAnsArt', 'art-collection'), row('poems', 'guideProjAnsPoems', 'poetry-collection'), row('stories', 'guideProjAnsStories', 'story-collection'), row('essays', 'guideProjAnsEssays', 'essay-collection')];
const BOOK_AFTER_NOVEL: readonly Row[] = [row('memoir', 'guideProjMemoir', 'memoir'), row('nonfiction', 'guideProjAnsNonfiction', 'nonfiction-book'), row('picture', 'guideProjAnsPictureBook', 'picture-book')];
const GRANT: readonly Row[] = [row('grant', 'guideProjGrant', 'grant'), row('proposal', 'guideProjAnsBusinessProposal', 'business-proposal'), row('bookproposal', 'guideProjAnsBookProposal', 'book-proposal'), row('job', 'guideProjAnsJobSearch', 'job-search')];
const WORK: readonly Row[] = [row('run', 'guideProjAnsProjectRun', 'work-project'), row('launch', 'guideProjAnsProductLaunch', 'product-launch')];
const GAME: readonly Row[] = [row('video', 'guideProjAnsVideoGame', 'game'), row('tabletop', 'guideProjAnsTabletop', 'tabletop-campaign')];

/** The whole Projects guide, pruned. The first question always shows (its "Not sure yet" and "Close" are the panel's own). */
export function projectTree(live: GuideLive = LIVE): GuideQuestion {
  const ask = (id: string, word: GuideTermId, list: readonly GuideAnswer[]): GuideNode | null => settle(question(id, word, list));
  const first = (id: string, word: GuideTermId, node: GuideNode | null): GuideAnswer[] => (node ? [ans(id, word, node)] : []);
  // Novel asks the Pages Guide's own question 3, "What Do You Have So Far?": it picks the Plan cards
  const soFar = ask('project-so-far', 'guideQSoFar', STORY_SO_FAR.flatMap((s) => {
    const plan = resolvePlan(s.plan, s.alt, live);
    return plan.ok && has('novel') ? [ans(s.id, s.word, land('novel', 'book-proposal', plan.structure))] : [];
  }));
  const book = ask('project-book', 'guideProjQKind', [...first('novel', 'guideProjNovel', soFar), ...answers(BOOK_AFTER_NOVEL, 'book-proposal')]);
  return question('project-what', 'guideProjQWhat',
    [
      ...first('worldbuilding', 'guideProjWorldbuilding', has('worldbuilding') ? land('worldbuilding', 'novel') : null),
      ...first('research', 'guideProjResearch', ask('project-research', 'guideProjQForWhat', answers(RESEARCH, 'research'))),
      ...first('column-blog', 'guideProjAnsColumnBlog', ask('project-column', 'guideProjQWhich', answers(COLUMN_BLOG, 'blog'))),
      ...first('class', 'guideProjClass', ask('project-class', 'guideProjQTaking', answers(CLASS, 'term-paper'))),
      ...first('serial', 'guideProjSerial', ask('project-serial', 'guideProjQKind', serialAnswers())),
      ...first('collection', 'guideProjAnsCollection', ask('project-collection', 'guideProjQOfWhat', answers(COLLECTION, null))),
    ],
    [
      ...first('book', 'guideProjAnsBook', book),
      ...first('screenplay', 'guideProjScreenplay', has('screenplay') ? land('screenplay', 'tv-series') : null),
      ...first('grant', 'guideProjAnsGrantPitch', ask('project-grant', 'guideProjQWhich', answers(GRANT, null))),
      ...first('work', 'guideProjAnsWorkProject', ask('project-work', 'guideProjQWhich', answers(WORK, null))),
      ...first('game', 'guideProjAnsGame', ask('project-game', 'guideProjQWhich', answers(GAME, 'worldbuilding'))),
    ]);
}

/** The six tiles' hints (project-presets.md section 2; the Wrizors dress them per theme later). */
export const TILE_HINT: Readonly<Record<string, GuideTermId>> = {
  worldbuilding: 'guideProjHintWorldbuilding', research: 'guideProjHintResearch', 'column-blog': 'guideProjHintColumnBlog', class: 'guideProjHintClass', serial: 'guideProjHintSerial', collection: 'guideProjHintCollection',
};

/** THE ONE QUESTION TWO TYPES ASK, for the gallery (reorg/newWindow/ProjectNew.tsx): a Novel's "What Do You Have So Far?", which picks the Plan cards, and a TV Series' "Half-Hour or Hour?", which picks the pilot's Page. The same table the Guide walks. `first`: the
 *  answer that stands until she picks another. */
export interface PlanAsk { word: GuideTermId; first: string; answers: { id: string; word: GuideTermId; structure: string | null; pilot: string | null }[] }
export function planAnswers(typeId: string, live: GuideLive = LIVE): PlanAsk | null {
  if (typeId === 'novel') return { word: 'guideQSoFar', first: 'nothing', answers: STORY_SO_FAR.flatMap((s) => { const plan = s.plan === null ? { ok: true, structure: null } : resolvePlan(s.plan, s.alt, live); return plan.ok ? [{ id: s.id, word: s.word, structure: plan.structure, pilot: null }] : []; }) };
  if (typeId === 'tv-series') return { word: 'guideProjQHalfHour', first: 'half', answers: [{ id: 'half', word: 'guideProjAnsHalfHour', structure: null, pilot: 'tv-half-hour' }, { id: 'hour', word: 'guideProjAnsHour', structure: null, pilot: 'tv-hour' }] };
  return null;
}
