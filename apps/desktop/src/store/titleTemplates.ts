// THE TITLE PAGE'S TEMPLATES, THEIR PURE HALF (PRESETS-B; Nick, Dec 2, 12:47 pm; Fable accepted the plan Dec 2, 11:14 pm: "Buttons on the Title Page and the sources Section only. An empty Title Page shows the buttons first.").
// No store, no React: which buttons a style guide offers, what fields each layout has, and the text each writes. Unit-checked in scripts/harness/reorg-title-templates-unit.mjs.
//
// A LAYOUT'S TEXT is the page's ordinary dialect (`>< ` centred, `**bold**`), written only from what she types: an untouched field writes nothing of its own, no sample or placeholder word ever reaches her page, and an
// all-empty sheet writes the empty text. NOTHING NEW IS SAVED (Fable, item 13: no new `template` values): these layouts are drawn as a sheet while she fills them and reopen as plain aligned text. So each layout's
// text is made so that store/titlePage.ts DECLINES it (it is never taken for the five-field Manuscript sheet).

import type { DocStyle } from '../reorg/docKinds';

export type TemplateId = 'manuscript' | 'book' | 'report' | 'custom' | 'apa-student' | 'apa-pro' | 'chicago' | 'mla' | 'dissertation';

/** The buttons a style guide offers on an empty Title Page; none where the guide has no title page of its own (AP). A PAPER with no guide chosen is offered the guides themselves, MLA first (her default; Nick,
 *  Dec 2), and a press sets the guide and gives that guide's first page (Fable, Dec 26, the term-paper walk). */
export function titleOffers(style: DocStyle, paper = false, thesis = false): readonly TemplateId[] {
  // A THESIS OR A DISSERTATION has a title page of its own, whatever its guide (Fable, Dec 26, 10:16 pm): offered first, where the guide has a title page at all
  if (thesis) { const offers = titleOffers(style, paper); return offers.length ? ['dissertation', ...offers] : offers; }
  if (paper && style === 'none') return ['mla', 'apa-student', 'chicago', 'custom'];
  if (style === 'apa') return ['apa-student', 'apa-pro'];
  if (style === 'chicago') return ['chicago'];
  if (style === 'mla') return ['mla'];
  if (style === 'ap') return [];
  return ['manuscript', 'book', 'report', 'custom'];
}

/** Whether a paper is a thesis or a dissertation, read from its Sections' names (nothing is saved to know it): an Abstract, and a Table of Contents or a chapter. */
export function isThesisLike(names: readonly string[]): boolean {
  const has = (re: RegExp) => names.some((n) => re.test(n.trim()));
  return has(/^abstract$/i) && (has(/^table of contents$/i) || has(/^chapter\b/i));
}

/** The layouts drawn as a sheet of their own. Manuscript is today's sheet and Custom is the plain page. */
export type LayoutId = Exclude<TemplateId, 'manuscript' | 'custom'>;
export const isLayout = (id: TemplateId): id is LayoutId => id !== 'manuscript' && id !== 'custom';

export type FieldId = 'title' | 'subtitle' | 'author' | 'name' | 'affiliation' | 'course' | 'instructor' | 'date' | 'organization' | 'note' | 'university' | 'degree' | 'advisor';

/** Each layout's fields, in the order she fills them (and tabs through them). */
export const LAYOUT_FIELDS: Record<LayoutId, readonly FieldId[]> = {
  book: ['title', 'author'],
  report: ['title', 'author', 'organization', 'date'],
  'apa-student': ['title', 'author', 'affiliation', 'course', 'instructor', 'date'],
  'apa-pro': ['title', 'author', 'affiliation', 'note'],
  chicago: ['title', 'subtitle', 'name', 'course', 'date'],
  mla: ['name', 'instructor', 'course', 'date', 'title'],
  dissertation: ['title', 'subtitle', 'university', 'degree', 'name', 'advisor', 'date'],
};

export type Fields = Partial<Record<FieldId, string>>;

const C = '>< ';
// a field is one line, and never a directive of its own
const clean = (v: string | undefined): string => (v ?? '').replace(/[\r\n]+/g, ' ').replace(/^\s*(?:>>|><)\s?/, '').trim();
const centred = (v: string): string => C + v;
const bold = (v: string): string => (v ? `**${v}**` : '');
const blank = (n: number): string[] => Array.from({ length: n }, () => '');

/** The text a layout writes from her fields; '' while every field is empty. */
export function layoutText(id: LayoutId, fields: Fields): string {
  const f = (k: FieldId) => clean(fields[k]);
  if (LAYOUT_FIELDS[id].every((k) => !f(k))) return '';
  if (id === 'book') return [...blank(6), centred(f('title')), centred(f('author'))].join('\n');
  if (id === 'report') return [...blank(6), centred(f('title')), centred(f('author')), centred(f('organization')), centred(f('date'))].join('\n');
  // APA 7: the title bold in the upper half, one line clear, then the byline and the rest
  if (id === 'apa-student') return [...blank(3), centred(bold(f('title'))), centred(''), centred(f('author')), centred(f('affiliation')), centred(f('course')), centred(f('instructor')), centred(f('date'))].join('\n');
  // APA 7 professional: the same top, and the author note below under its own heading, only when she writes one
  if (id === 'apa-pro') return [...blank(3), centred(bold(f('title'))), centred(''), centred(f('author')), centred(f('affiliation')), ...(f('note') ? [...blank(3), centred('**Author Note**'), f('note')] : [centred('')])].join('\n');
  // Chicago (Turabian): the title about a third down, the name and course near the foot
  if (id === 'chicago') return [...blank(7), centred(f('title')), centred(f('subtitle')), ...blank(7), centred(f('name')), centred(f('course')), centred(f('date'))].join('\n');
  // A dissertation, in the usual order; the one fixed phrase is written only with her university
  if (id === 'dissertation') return [...blank(3), centred(f('title')), centred(f('subtitle')), ...blank(3), centred(f('university') ? `A dissertation submitted to ${f('university')}` : ''), centred(f('degree')), ...blank(3), centred(f('name')), centred(f('advisor')), ...blank(3), centred(f('date'))].join('\n');
  // MLA 9: the heading block at the top left, then the title centred. The empty centred line keeps it from reading as the Manuscript sheet's contact block.
  return [f('name'), f('instructor'), f('course'), f('date'), centred(f('title')), centred('')].join('\n');
}
