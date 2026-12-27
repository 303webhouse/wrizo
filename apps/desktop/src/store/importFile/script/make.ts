// A script file, made (EXPORT; Fable's next-wave-5-brief-dec24.md): a screenplay Doc with its Title Page and a script Section for each act, or more Sections for the screenplay she chose. Nothing new is
// saved: these are the Pages a script has when she writes one. The file is not kept. store/importFile/make.ts undoFile takes it back.
import type { JournalEntry, Project, ScriptDoc } from '../../../types';
import { createProject, flushNow, generateId, getBinderPages, getProject, isAutoSet, saveJournalEntry, saveProject } from '../../persistence';
import { bornPageSettings } from '../../pageDefaults';
import { createSet } from '../../place';
import { roomForBytes } from '../../importRoom';
import { groupIntoScenes } from '../../scriptDoc';
import { scriptFormOf } from '../../scriptMetrics';
import { serializeScriptDoc } from '../../scriptText';
import { serializeTitlePage } from '../../titlePage';
import { specialName } from '../../../reorg/docKinds';
import type { Made } from '../make';
import type { ScriptPlan } from './plan';

/** Whether it fits on this device: each line is stored twice (the script and its words) with its own name. */
export const roomForScript = (plan: ScriptPlan): Promise<boolean> =>
  roomForBytes(plan.sections.reduce((n, s) => n + s.elements.reduce((m, el) => m + el.text.length * 4 + 160, 0), 0));

/** The screenplay she chose takes the Sections; any other choice gets a new screenplay beside it. */
export const scriptInto = (projectId: string): Project | null => {
  const p = getProject(projectId);
  return p && p.kind === 'screenplay' && !isAutoSet(p) ? p : null;
};

/** `tick` is told how many Sections are made, and awaited so the screen can draw it. */
export async function makeScript(plan: ScriptPlan, projectId: string | null, tick: (made: number) => Promise<void>): Promise<Made> {
  const into = projectId ? scriptInto(projectId) : null;
  const target = projectId ? getProject(projectId) as Project : null;
  const home = into ?? (target?.drawerId ? createSet(target.drawerId, plan.name) : createProject(plan.name, 'creative'));
  if (!into) saveProject({ ...(getProject(home.id) as Project), kind: 'screenplay' });
  const made: Made = { projectId: home.id, newProject: !into, entryIds: [], refs: [], lostPictures: 0 };
  const there = getBinderPages(home.id);
  // into a stage play, each new Section is a play's page too, as the app's own new Sections are
  const play = !!into && there.some((e) => scriptFormOf(e) === 'stage');
  const numbered = there.every((e) => e.orderIndex !== undefined);
  let next = numbered ? there.reduce((m, e) => Math.max(m, e.orderIndex! + 1), 0) : 0;
  const start = Date.now();
  let k = 0;
  const put = (page: Pick<JournalEntry, 'pageType' | 'text'> & Partial<JournalEntry>): string => {
    const at = new Date(start + k).toISOString();
    k += 1;
    const entry: JournalEntry = { id: generateId(), projectId: home.id, source: 'page', origin: 'project', ...(numbered ? { orderIndex: next } : {}), importedAt: at, createdAt: at, updatedAt: at, ...page };
    next += 1;
    saveJournalEntry(entry);
    return entry.id;
  };
  // a new script's Title Page leads it; the screenplay she chose keeps its own
  const title = !into && plan.title ? put({ pageType: 'manuscript', text: serializeTitlePage(plan.title), pageSettings: { ...bornPageSettings(), name: specialName('title', 'none')!, template: 'title' } }) : null;
  for (const [i, s] of plan.sections.entries()) {
    const script: ScriptDoc = { v: 1, scenes: groupIntoScenes(s.elements) };
    // an act's name is the Section's; an unnamed script Page has no settings of its own, as a new script has none
    const own = s.name || play ? { pageSettings: { ...bornPageSettings(), ...(s.name ? { name: s.name } : {}), ...(play ? { scriptForm: 'stage' as const } : {}) } } : {};
    made.entryIds.push(put({ pageType: 'script', script, text: serializeScriptDoc(script), ...own }));
    await tick(i + 1);
  }
  if (title) made.entryIds.push(title);   // last, so Open goes to the script and not to its Title Page
  flushNow();
  return made;
}
