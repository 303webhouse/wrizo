// SCRIPT batch 3, item 12: THE SCREENPLAY AS FOUNTAIN (fountain.io) AND AS .FDX (Final Draft's XML). Built from the stored script: her elements and their types, never the screen
// or the prose shadow. The same Sections, the same Title Page and the same capitals as the PDF. Page breaks, (MORE) and (CONT'D) are left to the app that opens the file.
// Reads the store and writes none of it.
import type { ScriptEl, ScriptElType } from '../types';
import { upperFor, scriptFormOf, type ScriptForm } from './scriptMetrics';
import { parseTitlePage, type TitleSheetFields } from './titlePage';
import { actLines, hasScriptWords, saysActs, scriptElements, scriptSections, type ActLines } from './scriptWhole';
import { exportPageFiles, safeFilenameBase, dateStampFallback } from './pageExport';
import { compareSections } from './place';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from './persistence';
import { docCalled } from './docName';
import { numberScenes, type SceneSides } from './sceneNumbers';

// each Section's scene numbers by element id, where she asked for them (Fable, Dec 26): a stage play has none
type Numbers = readonly (ReadonlyMap<string, string> | undefined)[];

// her line as both formats take it: newlines one way, capitals where the screen draws capitals
const said = (el: ScriptEl, form?: ScriptForm): string => {
  const text = el.text.replace(/\r\n?/g, '\n');
  return upperFor(el.t, form) ? text.toUpperCase() : text;
};

// ---- Fountain

// the characters Fountain reads as marks inside a line, so her words stay words: emphasis, and so the boneyard with it; notes; the escape itself
const words = (s: string): string => s.replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/\[\[/g, '[\\[').replace(/\]\]/g, ']\\]');
const oneLine = (s: string): string => s.replace(/\s*\n\s*/g, ' ').trim();
const HEADING = /^(INT\.?\/EXT|INT\/EXT|I\/E|INT|EXT|EST)[. ]/i;
const capitals = (line: string): boolean => /\p{L}/u.test(line) && line === line.toUpperCase();

// a line of Action is forced with "!" only where it would otherwise read as something else
const action = (text: string): string => words(text).split('\n')
  .map((line) => (HEADING.test(line) || /^\s*[.!@>~#=]/.test(line) || capitals(line) ? `!${line}` : line)).join('\n');

function heading(text: string): string {
  let line = words(oneLine(text));
  if (/#[^#]*#$/.test(line)) line = line.replace(/#/g, '\\#');       // "#3#" at the end would be read as a scene number
  if (HEADING.test(line)) return line;
  return line.startsWith('.') ? `.\\${line}` : `.${line}`;
}

function cue(text: string, spoken: boolean): string {
  const line = words(oneLine(text)).replace(/\^$/, '\\^');           // a trailing "^" would make it dual dialogue
  // a name with nothing said under it is forced too, or it is read as Action
  return !spoken || !/\p{L}/u.test(line) || HEADING.test(line) || /^[.!>~#=]/.test(line) ? `@${line}` : line;
}

const bracketed = (line: string): string => {
  const open = line.startsWith('(') ? line : `(${line}`;
  return open.endsWith(')') ? open : `${open})`;
};
const paren = (text: string): string => bracketed(words(oneLine(text)));

/** Whether a speech stands under the cue: a name with nothing said is written forced. */
const spokenUnder = (elements: ScriptEl[], cued: ScriptEl): boolean => {
  const next = elements.slice(elements.indexOf(cued) + 1).find((el) => el.text.trim())?.t;
  return next === 'paren' || next === 'dialogue';
};

// an empty line inside a speech is two spaces, or the speech ends there
const speech = (text: string): string => words(text).split('\n').map((line) => (line.trim() ? line : '  ')).join('\n');

// Fountain has no word for a Shot or a General line, nor for a speech with no name over it: a comment (every Fountain app ignores it) says which, on each of its lines, and Wrizo's own import
// reads it back (store/importFile/script)
const marked = (block: string, kind: 'shot' | 'general' | 'paren' | 'dialogue'): string => block.split('\n').map((line) => (line.trim() ? `${line} /*${kind}*/` : line)).join('\n');

function transition(text: string): string {
  const line = words(oneLine(text)).replace(/<$/, '\\<');            // "> … <" is a centred line
  return /TO:$/.test(line) && !/^[.!@>~#=]/.test(line) ? line : `> ${line}`;
}

function fountainTitle(t: TitleSheetFields | null): string {
  if (!t) return '';
  const out: string[] = [];
  if (t.title) out.push(`Title: ${words(t.title)}`);
  if (t.author) out.push('Credit: by', `Author: ${words(t.author)}`);
  const contact = t.contact.filter((l) => l.trim());
  if (contact.length) out.push('Contact:', ...contact.map((l) => `    ${words(l.trim())}`));
  return out.join('\n');
}

export function fountainText(sections: ScriptEl[][], title: TitleSheetFields | null, forms: (ScriptForm | undefined)[] = [], names: (string | undefined)[] = [], numbers: Numbers = [], acts: (ActLines | null)[] = []): string {
  const blocks: string[] = [];
  // where a Section has a name, each goes under Fountain's own section line, which never prints (a bare "#" for one with none), so they come back apart and named
  const named = names.some((n) => n?.trim());
  for (const [at, elements] of sections.entries()) {
    if (named) blocks.push(`# ${words(oneLine(names[at] ?? ''))}`.trimEnd());
    const act = acts[at];   // a television act's name and its END OF, centered and underlined as Fountain writes it
    if (act?.head) blocks.push(`> _${words(act.head)}_ <`);
    let speaking = false;                                            // inside a cue's speech: no blank line before its parentheticals and dialogue
    for (const el of elements) {
      const text = said(el, forms[at]);
      if (!text.trim()) continue;
      if (speaking && (el.t === 'paren' || el.t === 'dialogue')) {
        blocks[blocks.length - 1] += `\n${el.t === 'paren' ? paren(text) : speech(text)}`;
        continue;
      }
      speaking = el.t === 'character';
      const number = numbers[at]?.get(el.id);
      blocks.push(el.t === 'scene' ? (number === undefined ? heading(text) : `${heading(text)} #${number}#`)
        : el.t === 'character' ? cue(text, spokenUnder(elements, el))
        : el.t === 'transition' ? transition(text)
        : el.t === 'action' ? action(text)
        : marked(action(el.t === 'paren' ? bracketed(oneLine(text)) : text), el.t));
    }
    if (act?.foot) blocks.push(`> _${words(act.foot)}_ <`);
  }
  const body = blocks.join('\n\n');
  const head = fountainTitle(title);
  if (head) return `${head}\n\n${body}${body ? '\n' : ''}`;
  if (!body) return '';
  // with no Title Page, a first line like "Note: …" would be read as one of its keys
  return `${/^[^:\n]+:/.test(body) ? '\n' : ''}${body}\n`;
}

// ---- .fdx

const FDX_TYPE: Record<ScriptElType, string> = {
  scene: 'Scene Heading', action: 'Action', character: 'Character', paren: 'Parenthetical', dialogue: 'Dialogue', transition: 'Transition', shot: 'Shot', general: 'General',
};

// her words as XML text: what XML cannot hold at all (control characters, half a surrogate pair) is left out
const xml = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]|\p{Surrogate}/gu, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const paragraph = (attr: string, text: string, style = ''): string => `    <Paragraph ${attr}>\n      <Text${style}>${xml(text)}</Text>\n    </Paragraph>`;

export function fdxText(sections: ScriptEl[][], title: TitleSheetFields | null, forms: (ScriptForm | undefined)[] = [], numbers: Numbers = [], acts: (ActLines | null)[] = []): string {
  // one paragraph per line: a line break inside an element starts another of the same type
  // a play's At Rise sits where a screenplay's Shot does: it goes out as the direction it is
  const kind = (el: ScriptEl, form?: ScriptForm): string => (form && el.t === 'shot' ? 'Action' : FDX_TYPE[el.t] ?? 'General');
  const actLine = (type: string, words: string | undefined): string[] => (words ? [paragraph(`Type="${type}" Alignment="Center"`, words, ' Style="Underline"')] : []);
  const body = sections.flatMap((elements, at) => [...actLine('New Act', acts[at]?.head), ...elements.flatMap((el) => {
    const number = numbers[at]?.get(el.id);
    return said(el, forms[at]).split('\n').filter((l) => l.trim()).map((l, i) => paragraph(`Type="${kind(el, forms[at])}"${number !== undefined && !i ? ` Number="${xml(number)}"` : ''}`, l));
  }), ...actLine('End of Act', acts[at]?.foot)]);
  const out = ['<?xml version="1.0" encoding="UTF-8" standalone="no" ?>', '<FinalDraft DocumentType="Script" Template="No" Version="1">', '  <Content>', ...body, '  </Content>'];
  if (title) {
    const centred = [title.title.toUpperCase(), title.author ? 'by' : '', title.author].filter(Boolean).map((l) => paragraph('Alignment="Center"', l));
    const contact = title.contact.filter((l) => l.trim()).map((l) => paragraph('Alignment="Left"', l.trim()));
    if (centred.length || contact.length) out.push('  <TitlePage>', '  <Content>', ...centred, ...contact, '  </Content>', '  </TitlePage>');
  }
  out.push('</FinalDraft>', '');
  return out.join('\n');
}

// ---- the file

export interface ScriptFile { filename: string; content: string; mime: string; titleUnread: boolean }

/**
 * The file for this screenplay page: the whole script (every screenplay Section in her order, an empty one adding nothing, the Title Page leading), or the page alone when it
 * belongs to no Project. The caller flushes the open page's typing first.
 */
export function scriptFile(entryId: string, format: 'fountain' | 'fdx', sides?: SceneSides): ScriptFile {
  const entry = getJournalEntry(entryId);
  if (!entry) throw new Error('no script');
  const project = entry.projectId ? getProject(entry.projectId) : null;
  let parts = [entry];
  let title: TitleSheetFields | null = null;
  let titleUnread = false;
  let name = '';
  if (project && !isAutoSet(project)) {
    parts = scriptSections(project.id).filter(hasScriptWords);
    const titlePart = getBinderPages(project.id).slice().sort(compareSections).find((e) => e.pageType !== 'script' && e.pageSettings?.template === 'title');
    if (titlePart) {
      title = parseTitlePage(titlePart.text ?? '');
      titleUnread = !title;                                          // hand-edited out of the Title Page's shape: left off, and said
    }
    name = safeFilenameBase(docCalled(project), dateStampFallback());
  } else {
    name = exportPageFiles(entry).base;
  }
  const forms = parts.map(scriptFormOf), numbers: (ReadonlyMap<string, string> | undefined)[] = [];
  let scenes = 0;
  const sections = parts.map(scriptElements).map((elements, at) => {
    if (!sides || forms[at]) return elements;
    const n = numberScenes(elements, scenes);
    scenes = n.count;
    numbers[at] = n.numbers;
    return n.elements;
  });
  const acted = !!project && !isAutoSet(project) && saysActs(scriptSections(project.id));
  const acts = acted ? parts.map((p, at) => actLines(p.pageSettings?.name, sections[at]!)) : [];
  return format === 'fountain'
    ? { filename: `${name}.fountain`, content: fountainText(sections, title, forms, parts.map((p) => p.pageSettings?.name), numbers, acts), mime: 'text/plain', titleUnread }
    : { filename: `${name}.fdx`, content: fdxText(sections, title, forms, numbers, acts), mime: 'application/xml', titleUnread };
}
