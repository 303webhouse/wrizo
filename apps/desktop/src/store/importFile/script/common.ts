// What the three script readers share: parting the lines into Sections at the acts, and taking a title page's fields. Pure.
import type { TitleSheetFields } from '../../titlePage';
import { Refusal } from '../types';
import type { ScriptBehind, ScriptItem, ScriptLine, ScriptSection } from './types';

const isLine = (x: ScriptItem): x is ScriptLine => 't' in x;

/**
 * One Section, unless the file has acts: then one for each. The acts are the shallowest headings the file has; a deeper one (a sequence, a scene card) is not a printed line and is counted as left behind.
 * What stands before the first act keeps its own Section when it holds a scene (a teaser), and joins the first act when it does not (FADE IN:).
 */
export function sectionsOf(items: readonly ScriptItem[], behind: ScriptBehind): ScriptSection[] {
  const depths = items.filter((x): x is Exclude<ScriptItem, ScriptLine> => !isLine(x)).map((x) => x.depth);
  const act = depths.length ? Math.min(...depths) : 0;
  const out: ScriptSection[] = [{ name: null, lines: [] }];
  for (const x of items) {
    if (isLine(x)) { if (x.text.trim()) out[out.length - 1].lines.push(x); }
    else if (x.depth === act) out.push({ name: x.name.replace(/\s+/g, ' ').trim() || null, lines: [] });
    else behind.headings += 1;
  }
  if (out.length > 1 && !out[0].lines.some((l) => l.t === 'scene')) { out[1].lines.unshift(...out[0].lines); out.shift(); }
  if (!out.some((s) => s.lines.length)) throw new Refusal('importNoWords');
  return out;
}

/** A title page's fields, or null when every one of them is empty. A contact line never begins like one of the page's own right or centre marks (store/titlePage.ts). */
export function titleOrNull(f: TitleSheetFields): TitleSheetFields | null {
  const one = (s: string) => s.replace(/\s+/g, ' ').trim();
  const out = { contact: f.contact.map((l) => l.trim()).filter(Boolean), words: one(f.words), title: one(f.title), author: one(f.author) };
  return out.contact.length || out.words || out.title || out.author ? out : null;
}

/** "by", "written by", "screenplay by": the Title Page says "by" itself. */
export const SAYS_BY = /^(?:(?:written|screenplay|teleplay)\s+)?by:?$/i;

/** A title page given as lines (Final Draft, Fade In): the centred ones are the title, "by" and the author; every other line is contact. */
export function titleFrom(paras: readonly { text: string; centred: boolean }[]): TitleSheetFields | null {
  const lines = paras.map((p) => ({ text: p.text.replace(/\s+/g, ' ').trim(), centred: p.centred })).filter((p) => p.text);
  const mid = lines.filter((p) => p.centred).map((p) => p.text);
  const title = mid[0] ?? '';
  const by = mid.findIndex((l, k) => k > 0 && SAYS_BY.test(l));
  const own = mid.findIndex((l, k) => k > 0 && /^(?:(?:written|screenplay|teleplay)\s+)?by\s+\S/i.test(l));
  const at = by > 0 ? by + 1 : own;
  const author = at > 0 ? (mid[at] ?? '').replace(/^(?:(?:written|screenplay|teleplay)\s+)?by\s+/i, '') : '';
  const rest = [...mid.filter((_, k) => k > 0 && k !== by && k !== at), ...lines.filter((p) => !p.centred).map((p) => p.text)];
  return titleOrNull({ title, author, words: '', contact: rest });
}
