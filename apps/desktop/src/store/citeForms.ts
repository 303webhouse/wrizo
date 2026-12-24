import type { Author, LayoutStyle, Reference } from './references';

// THE IN-TEXT FORMS (TRUST, Cite step 3; Fable, Dec 22, 8:34 pm). Pure. What a cite reads as, from a source's details: APA and MLA in brackets or with the name in her sentence; a Chicago cite is a note,
// in full the first time and short after. Italics are written *like this*, as the reference lists write them. Held to published examples in scripts/harness/cite-forms-dec23-unit.mjs: change a form
// there first. Nothing is invented: what a source lacks is left out (APA writes n.d. for no date).

export type CiteForm = 'brackets' | 'sentence';
export interface CiteAsk { style: LayoutStyle; page?: string; form?: CiteForm; later?: boolean }

const named = (r: Reference): Author[] => (r.authors.length ? r.authors : r.editors);
const full = (a: Author): string => [a.given, a.family].filter(Boolean).join(' ');
const listed = (names: string[], and: string): string => (names.length > 2 ? `${names[0]} et al.` : names.join(` ${and} `));
const italic = (r: Reference): boolean => r.kind === 'book' || r.kind === 'other';
const main = (title: string): string => title.split(':')[0].trim();
// with no name, a title stands in for it: without its first article or its subtitle, at most four words
const brief = (title: string): string => main(title).replace(/^(a|an|the)\s+/i, '').split(/\s+/).slice(0, 4).join(' ');
// a title in quotation marks takes the comma or stop inside them
const titled = (r: Reference, t: string, mark: string): string => (italic(r) ? `*${t}*${mark}` : `"${t}${mark}"`);
const pageWord = (p: string): string => `${/[-–,]/.test(p) ? 'pp.' : 'p.'} ${p}`;
const address = (r: Reference): string => (r.doi ? `https://doi.org/${r.doi}` : r.url);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function apa(r: Reference, page: string, sentence: boolean): string {
  const names = named(r).map((a) => a.family), year = r.year || 'n.d.', at = [year, page ? pageWord(page) : ''].filter(Boolean).join(', ');
  if (sentence) return `${names.length ? listed(names, 'and') : titled(r, brief(r.title), '')} (${at})`;
  return names.length ? `(${listed(names, '&')}, ${at})` : `(${titled(r, brief(r.title), ',')} ${at})`;
}
function mla(r: Reference, page: string, sentence: boolean): string {
  const names = named(r).map((a) => a.family), who = names.length ? listed(names, 'and') : titled(r, brief(r.title), '');
  if (sentence) return page ? `${who} (${page})` : who;
  return `(${[who, page].filter(Boolean).join(' ')})`;
}
function chicago(r: Reference, page: string, later: boolean): string {
  const end = (s: string): string => (/[.?!]["*]?$/.test(s) ? s : `${s}.`);
  if (later) {
    const names = listed(named(r).map((a) => a.family), 'and'), t = main(r.title);
    const title = italic(r) ? `*${t}*${page ? ',' : '.'}` : `"${t}${page ? ',' : '.'}"`;
    return end([names ? `${names},` : '', title, page].filter(Boolean).join(' '));
  }
  const names = listed(named(r).map(full), 'and'), lead = names ? `${names}, ` : '';
  const press = [r.publisher, r.year].filter(Boolean).join(', '), imprint = press ? ` (${press})` : '';
  if (r.kind === 'article') {
    const number = [r.volume, r.issue ? `${r.volume ? 'no.' : ', no.'} ${r.issue}` : ''].filter(Boolean).join(r.volume ? ', ' : '');
    // with no journal named, nothing stands for it and the title takes no comma
    const where = `${r.container ? `*${r.container}*` : ''}${number ? (r.volume && r.container ? ` ${number}` : number) : ''}${r.year ? `${r.container || number ? ' ' : ''}(${r.year})` : ''}`, pages = page || r.pages;
    return end(`${lead}${titled(r, r.title, r.container ? ',' : '')} ${[`${where}${pages ? `: ${pages}` : ''}`, address(r)].filter(Boolean).join(', ')}`);
  }
  if (r.kind === 'chapter') {
    const eds = r.editors.length && r.authors.length ? `, ed. ${listed(r.editors.map(full), 'and')}` : '';
    return end(`${lead}${titled(r, r.title, r.container ? ',' : '')}${r.container ? ` in *${r.container}*` : ''}${eds}${imprint}${page ? `, ${page}` : ''}`);
  }
  if (r.kind === 'web') {   // no published example was to hand for a web page: it follows the article's order
    const month = MONTHS[Number(r.month) - 1], when = month ? `${month}${r.day ? ` ${r.day}` : ''}, ${r.year}` : r.year;
    return end(`${lead}${titled(r, r.title, ',')} ${[r.container, when, page, address(r)].filter(Boolean).join(', ')}`);
  }
  return end(`${lead}*${r.title}*${imprint}${page ? `, ${page}` : ''}`);
}

/** The name as it stands in her own sentence (family names; with none, the title cut short). */
export const citeName = (r: Reference): string => { const names = named(r).map((a) => a.family); return names.length ? listed(names, 'and') : brief(r.title); };

/** What the cite reads as. `later`: a Chicago note for a source already cited (the short form). */
export function citeOf(r: Reference, ask: CiteAsk): string {
  const page = (ask.page ?? '').trim(), sentence = ask.form === 'sentence';
  if (ask.style === 'chicago') return chicago(r, page, !!ask.later);
  return ask.style === 'apa' ? apa(r, page, sentence) : mla(r, page, sentence);
}
