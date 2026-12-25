// FOUNTAIN IN (fountain.io/syntax), and the text inside a Highland file (EXPORT; Fable's next-wave-5-brief-dec24.md). Her script's lines, each as its own kind. It reads as Fountain says, and forgives the usual
// ways a file breaks it (a lower-case int., no blank line under a heading). Our own writer's file (store/scriptExport.ts) reads back line for line. Pure: no DOM, no store.
import type { ScriptElType } from '../../../types';
import type { TitleSheetFields } from '../../titlePage';
import { Refusal } from '../types';
import { SAYS_BY, sectionsOf, titleOrNull } from './common';
import { nothingLeft, type ScriptBehind, type ScriptItem, type ScriptRead } from './types';

// Characters Unicode gives to nobody stand in while a file is read: a mark she escaped is her character and never a mark; a note or a cut part that stood here; our writer's word for a kind Fountain cannot say
const HIDE = 0x10f000;
const GONE = '\u{10f100}';
const KINDS: readonly ScriptElType[] = ['shot', 'general', 'paren', 'dialogue'];   // as \u{10f101}…\u{10f104}
const KIND_MARK = /[\u{10f101}-\u{10f104}]/gu;
const protect = (s: string): string => s.replace(/[\u{10f000}-\u{10f1ff}]/gu, '').replace(/\\([!-/:-@[-`{-~])/g, (_, c: string) => String.fromCodePoint(HIDE + c.charCodeAt(0)));
const reveal = (s: string): string => s.replace(/[\u{10f000}-\u{10f07f}]/gu, (c) => String.fromCharCode(c.codePointAt(0)! - HIDE));

/** Her words with Fountain's emphasis taken off (a script line holds no looks), each stretch counted. */
function plain(text: string, behind: ScriptBehind): string {
  return text.split('\n').map((line) => {
    let s = line;
    const take = (re: RegExp, keep: (m: string[]) => string) => { s = s.replace(re, (...m) => { behind.emphasis += 1; return keep(m as unknown as string[]); }); };
    take(/\*\*\*(?=[^\s*])([^*]*?[^\s*])\*\*\*/g, (m) => m[1]);
    take(/\*\*(?=[^\s*])([^*]*?[^\s*])\*\*/g, (m) => m[1]);
    take(/\*(?=[^\s*])([^*]*?[^\s*])\*/g, (m) => m[1]);
    take(/(^|[^\p{L}\p{N}])_(?=[^\s_])([^_]*?[^\s_])_(?![\p{L}\p{N}])/gu, (m) => m[1] + m[2]);
    return reveal(s);
  }).join('\n');
}

const isHeading = (s: string): boolean => /^(?:INT\.?\s?\/\s?EXT|EXT\.?\s?\/\s?INT|I\s?\/\s?E|INT|EXT)[. ]/i.test(s) || /^EST[. ]/.test(s);
const capitals = (s: string): boolean => /\p{L}/u.test(s) && s === s.toUpperCase();
const isTransition = (s: string): boolean => capitals(s) && (/TO:$/.test(s) || /^(?:FADE IN|FADE OUT|FADE TO BLACK|FADE TO WHITE|CUT TO BLACK)[.:]?$/.test(s));
/** A cue is all capitals; what stands in its brackets need not be. "SUPER:" and the like are not names. */
const isCue = (s: string): boolean => { const name = s.replace(/\([^)]*\)/g, ' ').replace(/\s*\^\s*$/, '').trim(); return capitals(name) && !name.endsWith(':'); };

const TITLE_KEY = /^(title|credit|authors?|writers?|source|draft date|date|contact|contact info|copyright|notes|revision|format|episode|series|version)\s*:(.*)$/i;

/** The title page, only at the very start: "Key: value", further lines indented, up to the first blank line. */
function titlePage(rows: readonly string[], behind: ScriptBehind): { title: TitleSheetFields | null; used: number } {
  if (!TITLE_KEY.test(rows[0] ?? '')) return { title: null, used: 0 };
  const keys: [string, string[]][] = [];
  let i = 0;
  for (; i < rows.length && rows[i].trim(); i += 1) {
    const m = TITLE_KEY.exec(rows[i]);
    if (m) keys.push([m[1].toLowerCase(), m[2].trim() ? [m[2].trim()] : []]);
    else if (/^\s/.test(rows[i]) && keys.length) keys[keys.length - 1][1].push(rows[i].trim());
    else break;
  }
  const all = (k: RegExp): string[] => keys.filter(([n]) => k.test(n)).flatMap(([, v]) => v).map((v) => plain(v, behind));
  const credit = all(/^credit$/).join(' ').trim();
  const rest = keys.filter(([n]) => !/^(?:title|credit|authors?|writers?|contact|contact info)$/.test(n)).flatMap(([, v]) => v).map((v) => plain(v, behind));
  return {
    title: titleOrNull({ title: all(/^title$/).join(' '), author: all(/^(?:authors?|writers?)$/).join(', '), words: '', contact: [...all(/^contact(?: info)?$/), ...(credit && !SAYS_BY.test(credit) ? [credit] : []), ...rest] }),
    used: i,
  };
}

export function readFountain(source: string): ScriptRead {
  if (source.includes('\u0000')) throw new Refusal('importUnread');
  const behind = nothingLeft();
  const rows = protect(source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/[\u0001-\u0008\u000b\u000e-\u001f]/g, '').replace(/\t/g, '    ')).split('\n');
  const head = titlePage(rows, behind);
  const body = rows.slice(head.used).join('\n')
    .replace(/[ \t]*\/\*[ \t]*(shot|general|paren|dialogue)[ \t]*\*\/[ \t]*$/gim, (_, k: string) => String.fromCodePoint(HIDE + 0x101 + KINDS.indexOf(k.toLowerCase() as ScriptElType)))
    .replace(/\/\*[\s\S]*?\*\//g, () => { behind.setAside += 1; return GONE; })                    // the boneyard: what she set aside
    .replace(/\[\[(?:(?!\n\n)[\s\S])*?\]\]/g, () => { behind.notes += 1; return GONE; });         // notes, never across an empty line
  // a line that held only a note or a cut part is gone with it, so it parts nothing
  const lines = body.split('\n').flatMap((l) => { if (!l.includes(GONE)) return [l]; const left = l.split(GONE).join(''); return left.trim() ? [left] : []; });

  const items: ScriptItem[] = [];
  let dual = 0;
  const blank = (k: number): boolean => k >= lines.length || !lines[k].trim();
  // (a line our writer marked is the kind its mark says, wherever it stood)
  const push = (t: ScriptElType, text: string) => {
    const mark = text.match(KIND_MARK)?.[0];
    const said = plain(text.replace(KIND_MARK, ''), behind);
    if (said.trim()) items.push({ t: mark ? KINDS[mark.codePointAt(0)! - HIDE - 0x101] : t, text: said });
  };
  const heading = (line: string) => {
    let text = line.trim();
    const number = /\s*#[^#]*#\s*$/.exec(text);
    if (number) { behind.sceneNumbers += 1; text = text.slice(0, number.index); }
    push('scene', text);
  };
  // Action: her lines of one paragraph, their breaks kept; a line forced to be something else ends it
  const action = (from: number): number => {
    const out: string[] = [];
    let j = from;
    for (; j < lines.length && lines[j].trim(); j += 1) {
      const s = lines[j].trim();
      if (j > from && /^(?:>|#|=|@|\.(?!\.))/.test(s)) break;
      let line = lines[j].replace(/\s+$/, '');
      if (s.startsWith('!')) line = line.replace('!', '');
      else if (s.startsWith('~')) { behind.lyrics += 1; line = line.replace('~', ''); }
      out.push(line);
    }
    push('action', out.join('\n'));
    return j;
  };
  // a cue and what is said under it, up to a blank line (two spaces keep the speech going)
  const speech = (from: number, cueLine: string): number => {
    let cue = cueLine.trim();
    if (/\^\s*$/.test(cue)) { dual += 1; cue = cue.replace(/\s*\^\s*$/, ''); }
    push('character', cue);
    let words: string[] | null = null;
    const flush = () => { if (!words) return; while (words.length && !words[words.length - 1].trim()) words.pop(); push('dialogue', words.join('\n')); words = null; };
    let j = from + 1;
    for (; j < lines.length; j += 1) {
      const s = lines[j].trim();
      if (!s) {
        let k = j;
        while (k < lines.length && !lines[k].trim() && lines[k].length >= 2) k += 1;
        if (lines[j].length >= 2 && !blank(k)) { (words ??= []).push(''); continue; }
        break;
      }
      // a parenthetical: whole on its line, or closed by a later line of the same speech
      if (s.startsWith('(') && (s.endsWith(')') || !s.includes(')'))) {
        let end = j;
        while (!blank(end) && !lines[end].trim().endsWith(')')) end += 1;
        if (!blank(end)) {
          flush();
          push('paren', lines.slice(j, end + 1).map((l) => l.trim()).join(' '));
          j = end;
          continue;
        }
      }
      if (s.startsWith('~')) { behind.lyrics += 1; (words ??= []).push(s.slice(1).trim()); continue; }
      (words ??= []).push(s);
    }
    flush();
    return j;
  };

  let before = true;   // the line above is blank, or a heading, an act or a transition stands there
  for (let i = 0; i < lines.length;) {
    const s = lines[i].trim();
    if (!s) { before = true; i += 1; continue; }
    const act = /^(#+)\s*(.*)$/.exec(s);
    if (act) { items.push({ depth: act[1].length, name: plain(act[2], behind) }); before = true; i += 1; continue; }
    if (/^={3,}$/.test(s)) { behind.pageBreaks += 1; before = true; i += 1; continue; }
    if (s.startsWith('=')) { behind.synopses += 1; i += 1; continue; }
    if (s.startsWith('!')) { i = action(i); before = false; continue; }
    if (s.startsWith('@')) { i = speech(i, s.slice(1)); before = false; continue; }
    if (s.length > 1 && s.startsWith('>') && s.endsWith('<')) { behind.centred += 1; push('action', s.slice(1, -1).trim()); before = false; i += 1; continue; }
    if (s.startsWith('>')) { push('transition', s.slice(1).trim()); before = true; i += 1; continue; }
    if (/^\.(?!\.)./.test(s)) { heading(s.slice(1)); before = true; i += 1; continue; }
    if (before && isHeading(s)) { heading(s); i += 1; continue; }
    if (before && blank(i + 1) && isTransition(s)) { push('transition', s); i += 1; continue; }
    if (before && !blank(i + 1) && isCue(s)) { i = speech(i, s); before = false; continue; }
    i = action(i);
    before = false;
  }
  return { sections: sectionsOf(items, behind), title: head.title, behind, dual };
}

/** A .txt that is plainly a screenplay: two headings written INT. or EXT. after a blank line, or one and two speeches under their cues. */
export function looksLikeScript(source: string): boolean {
  const lines = protect(source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')).split('\n');
  const blank = (k: number): boolean => k < 0 || k >= lines.length || !lines[k].trim();
  let headings = 0, cues = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const s = lines[i].trim();
    if (!s || !blank(i - 1)) continue;
    if (/^(?:INT\.?\s?\/\s?EXT|EXT\.?\s?\/\s?INT|I\/E|INT|EXT)\./i.test(s)) headings += 1;
    else if (s.length <= 40 && !blank(i + 1) && isCue(s) && !isHeading(s)) cues += 1;
  }
  return headings >= 2 || (headings >= 1 && cues >= 2);
}
