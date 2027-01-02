import { isStoryKind } from '../../store/storyDocs';
import type { Box, JournalEntry, PageSettings } from '../../types';
import { PAGE_SETTINGS_FALLBACK } from '../../types';
import { addPageLink, flushNow, generateId, getJournalEntry, saveBoardBoxes, saveJournalEntry } from '../../store/persistence';
import { getOrCreatePlanBoard } from '../../store/persistence/planPairing';
import { getUserPageDefaults } from '../../store/pageDefaults';
import { createEmptyScriptDoc } from '../../store/scriptDoc';
import { serializeScriptDoc } from '../../store/scriptText';
import { birth, mintUnbornId, readDescriptor, unbornHref, type UnbornDescriptor } from '../../store/unbornPage';
import { liveBoxes } from '../../store/boxTombstones';
import { lowestEdge } from '../../store/cardShape';
import { boardStructure, isCardBox } from '../../store/boardStructure';
import { planToFill } from '../../store/planShowing';
import { PLANS_GATE } from '../../store/plansGate';
import { ensureDoc, newPart, renamePart, setPartColor, setPartTemplate, type PartColor, type PartHex } from '../parts';
import { setDocSetting } from '../docSettings';
import type { PlanMade } from './planSections';
import { myPresets, type MyPreset, type PresetSetup, type PresetShapeRow } from './myPresets';

// MAKING FROM A PRESET OF HERS (PRESETS-B, My Presets P2; the accepted storage plan, point 3): what is made keeps NOTHING of the preset. A Page: ordinary empty Sections with their names, levels, colours and kind, her page
// setup and style guide, and its own Plan, a question landing in a row's grey hint and a row that had a Section joined to it, so its tick shows once the Section has words. A Plan: the rows alone, after what is there.

/** The preset's rows as ordinary Plan cards below what the board holds, shaped as presetBoxes shapes a structure's (planPresetOps.ts). */
function rowBoxes(boxes: Box[], rows: readonly PresetShapeRow[]): { next: Box[]; ids: string[] } {
  const cards = liveBoxes(boxes).filter(isCardBox);
  const maxZ = boxes.reduce((m, b) => Math.max(m, b.z), 0);
  const seqs = cards.map((c) => c.seq).filter((n): n is number => typeof n === 'number');
  const top = boardStructure(liveBoxes(boxes)).lanes[0]?.items ?? [];
  let seq = Math.max(seqs.length ? Math.max(...seqs) : -1, top.length - 1) + 1;
  let y = cards.reduce((m, c) => Math.max(m, lowestEdge(c)), 0.05) + 0.02;
  const now = new Date().toISOString();
  const above: string[] = [];
  const made: Box[] = rows.map((row, i) => {
    const id = generateId();
    const level = Math.max(0, Math.min(row.level, above.length));
    const parentId = level ? above[level - 1] : undefined;
    above.length = level;
    above.push(id);
    const card: Box = {
      id, kind: 'text', x: level ? 0.4 : 0.05, y, w: 0.3, h: 0.12, z: maxZ + 1 + i, text: row.name, seq, updatedAt: now,
      ...(parentId ? { parentId } : {}), ...(row.ask ? { planHint: row.ask } : {}), ...(row.colour ? { color: row.colour as Box['color'] } : {}),
    };
    seq += 1;
    y += 0.14;
    return card;
  });
  return { next: boxes.concat(made), ids: made.map((b) => b.id) };
}

/** Her page setup on a Section. A header or footer comes on or off with no text: the preset holds none. */
function setUp(id: string, setup: PresetSetup): void {
  const e = getJournalEntry(id);
  if (!e || e.pageType === 'script') return;
  const base: PageSettings = { ...(e.pageSettings ?? getUserPageDefaults() ?? PAGE_SETTINGS_FALLBACK) };
  const { headers, footers, ...rest } = setup;
  const next = { ...base, ...JSON.parse(JSON.stringify(rest)), ...(setup.size !== undefined ? { born: 0 } : {}) } as PageSettings;   // (the preset's size is a pick of hers)
  if (headers) next.headers = { on: headers.on, text: '' };
  if (footers) next.footers = { on: footers.on, text: '' };
  saveJournalEntry({ ...e, pageSettings: next });
}

/** A NEW Page from her preset, born at the place the door names (the Docs panel's own descriptor). Returns the Section to open on: its first. */
export function makePageFromPreset(preset: MyPreset, target: Partial<UnbornDescriptor>): string | null {
  const first = preset.sections[0];
  const scriptSeed = () => { const script = createEmptyScriptDoc(); return { script, text: serializeScriptDoc(script) }; };
  const born: JournalEntry = birth(mintUnbornId(), readDescriptor(unbornHref(target).split('?')[1] ?? ''), first?.form === 'script' ? { pageType: 'script', ...scriptSeed() } : {});
  const doc = ensureDoc(born.id);
  if (!doc.ok) { flushNow(); return born.id; }
  const templateOf = (form: string | undefined) => (form === 'outline' || form === 'title' || form === 'bibliography' || isStoryKind(form) ? form : null);
  const ids: string[] = [born.id];
  if (first) {
    if (first.name) renamePart(born.id, first.name);
    if (templateOf(first.form)) setPartTemplate(born.id, templateOf(first.form));
  }
  for (const s of preset.sections.slice(1)) {
    const id = newPart(doc.docId, { afterId: ids[ids.length - 1], name: s.name, template: templateOf(s.form), level: s.level, seed: s.form === 'script' ? scriptSeed() : undefined });
    if (!id) break;
    ids.push(id);
  }
  ids.forEach((id, i) => { const c = preset.sections[i]?.colour; if (c) setPartColor(id, c as PartColor | PartHex); });
  if (preset.style) setDocSetting(born.id, { styleGuide: preset.style });
  if (preset.type) setDocSetting(born.id, { menuType: preset.type });
  if (preset.setup) ids.forEach((id) => setUp(id, preset.setup as PresetSetup));
  if (preset.rows.length) {
    const board = getOrCreatePlanBoard(born.id);
    if (board) {
      const { next, ids: cardIds } = rowBoxes(liveBoxes(board.boxes), preset.rows);
      saveBoardBoxes(board.id, next);
      preset.rows.forEach((r, i) => { const to = r.section === undefined ? undefined : ids[r.section]; if (to) addPageLink(board.id, { aBoxId: cardIds[i], bEntryId: to }); });
    }
  }
  flushNow();
  return born.id;
}

/** Her preset's rows on the Plan showing, after what is there; no Section is made or joined. Returns what undoPlanFromSections takes back. */
export function fillPlanFromPreset(pageId: string, preset: MyPreset): PlanMade | null {
  if (!preset.rows.length) return null;
  const board = planToFill(pageId);
  if (!board) return null;
  const { next, ids } = rowBoxes(liveBoxes(board.boxes), preset.rows);
  saveBoardBoxes(board.id, next);
  const stored = new Map(liveBoxes(getJournalEntry(board.id)?.boxes).map((b) => [b.id, JSON.stringify(b)]));
  const asMade: Record<string, string> = {};
  for (const id of ids) asMade[id] = stored.get(id) ?? '';
  return { boardId: board.id, cardIds: ids, linkIds: [], asMade };
}

// the checks' seam, under the switch only
if (PLANS_GATE && typeof window !== 'undefined') {
  (window as unknown as { wrizoMyPresetMake?: unknown }).wrizoMyPresetMake = {
    page: (presetId: string, target: Partial<UnbornDescriptor> = { origin: 'loose' }) => { const p = myPresets().find((x) => x.id === presetId); return p ? makePageFromPreset(p.preset, target) : null; },
  };
}
