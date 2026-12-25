// What a script file will make (EXPORT; Fable's next-wave-5-brief-dec24.md): a Section for each act (else one), its Title Page, and what the window counts: scenes, pages at 55 lines, who speaks most.
// Nothing is made or stored here: the window shows this and make.ts beside it makes it.
import type { ScriptEl } from '../../../types';
import { newElement } from '../../scriptDoc';
import { lineLedger } from '../../scriptLedger';
import { paginate } from '../../scriptPaginate';
import { characterKey } from '../../scriptNames';
import type { TitleSheetFields } from '../../titlePage';
import { QUICK_MAX } from '../../../reorg/docKinds';
import type { ScriptBehind, ScriptRead, ScriptSection } from './types';

/** Fable's brief: pages at 55 lines. */
export const PAGE_AT = 55;
/** The most Sections an import makes at once (as Quick Preset makes); acts past it stand in the last. */
export const MOST_SECTIONS = QUICK_MAX;

export interface PlanScriptSection { name: string | null; elements: ScriptEl[]; scenes: number }
export interface ScriptPlan {
  fileName: string; name: string; title: TitleSheetFields | null; sections: PlanScriptSection[];
  lines: number; scenes: number; pages: number; speakers: { name: string; speeches: number }[];
  behind: ScriptBehind; dual: number; merged: number;
}

export function planScript(read: ScriptRead, fileName: string): ScriptPlan {
  const base = fileName.replace(/\.[^.]+$/, '').trim() || fileName;
  const titled = read.title?.title ?? '';
  // a title page typed all in capitals that says the file's own name (our own .fdx): the file's name keeps her capitals
  const name = titled && !(titled === titled.toUpperCase() && titled.toLowerCase() === base.toLowerCase()) ? titled : base;
  let parts: ScriptSection[] = read.sections;
  const merged = Math.max(0, parts.length - MOST_SECTIONS);
  if (merged) parts = [...parts.slice(0, MOST_SECTIONS - 1), { name: parts[MOST_SECTIONS - 1].name, lines: parts.slice(MOST_SECTIONS - 1).flatMap((s) => s.lines) }];
  const sections = parts.map((s) => ({ name: s.name, elements: s.lines.map((l) => newElement(l.t, l.text)), scenes: s.lines.filter((l) => l.t === 'scene').length }));
  const spoken = new Map<string, number>();
  for (const s of sections) {
    for (const [k, el] of s.elements.entries()) {
      const next = s.elements[k + 1];
      if (el.t !== 'character' || !next || (next.t !== 'dialogue' && next.t !== 'paren')) continue;
      const who = characterKey(el.text);
      if (who) spoken.set(who, (spoken.get(who) ?? 0) + 1);
    }
  }
  return {
    fileName, name, title: read.title, sections, behind: read.behind, dual: read.dual, merged,
    lines: sections.reduce((n, s) => n + s.elements.length, 0),
    scenes: sections.reduce((n, s) => n + s.scenes, 0),
    // each Section starts a page of its own, as the script's page count does
    pages: sections.reduce((n, s) => n + (s.elements.length ? Math.max(1, paginate(lineLedger(s.elements), PAGE_AT).length) : 0), 0),
    speakers: [...spoken].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([who, speeches]) => ({ name: who, speeches })),
  };
}
