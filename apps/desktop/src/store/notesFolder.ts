// IMPORT A FOLDER OF NOTES, WHAT IT WOULD MAKE (EXPORT; Fable's links-web-index-brief-dec24.md, section E; Nick's G23, Dec 6). Pure: no store, no page, nothing written here. Given the folder's name and its files,
// the Project the import would make: a Board for each folder of short notes, a Card for each note under 1,000 words, a Page for a longer one or any in a folder called Drafts, a connection for each
// [[link]] that finds its note, and every link that finds nothing, listed (her words keep it). Nothing of a note is dropped: front matter that is not aliases or tags is kept as lines.

import { wordCount } from './wordCount';

export interface NoteFile { path: string; text: string }   // the path inside the chosen folder, '/' between folders
export type NoteKind = 'person' | 'place' | 'house' | null;
export interface PlannedNote { id: number; path: string; folder: string; name: string; as: 'card' | 'page'; cardKind: NoteKind; draft: boolean; also: string[]; text: string; words: number }
export interface PlannedBoard { folder: string; name: string; notes: number[] }
export interface NotesPlan {
  title: string; notes: PlannedNote[]; boards: PlannedBoard[]; pages: number[];
  links: [number, number][]; dangling: { from: number; to: string }[];
  left: string[];   // files that are not notes (pictures, anything else): named, never taken
}

export const PAGE_FROM_WORDS = 1000;
const NOTE_FILE = /\.(md|markdown|mdown|txt)$/i;
const KINDS: [RegExp, NoteKind][] = [[/^(people|characters)$/i, 'person'], [/^(places|locations)$/i, 'place'], [/^houses$/i, 'house']];

/** A note's front matter: the lines between a first `---` and the next, read as simply as they are usually written. */
function frontMatter(src: string): { fields: [string, string[]][]; loose: string[]; body: string } {
  const lines = src.split('\n');
  const none = { fields: [], loose: [], body: src };
  if (lines[0]?.trim() !== '---') return none;
  const end = lines.findIndex((l, i) => i > 0 && /^(---|\.\.\.)\s*$/.test(l));
  if (end < 0) return none;
  // a quoted word as YAML writes one: in double quotes with backslashes, in single quotes with the quote doubled
  const unquote = (v: string) => {
    const t = v.trim();
    if (/^".*"$/s.test(t)) { try { return String(JSON.parse(t)); } catch { return t.slice(1, -1); } }
    return t.replace(/^'(.*)'$/s, (_, inner: string) => inner.replace(/''/g, "'"));
  };
  const fields: [string, string[]][] = [], loose: string[] = [];
  let at: [string, string[]] | null = null;
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue;
    const item = /^\s+-\s+(.*)$|^-\s+(.*)$/.exec(line);
    if (item && at) { at[1].push(unquote(item[1] ?? item[2] ?? '')); continue; }
    const pair = /^([^\s:#][^:]*):(?:\s+(.*))?$/.exec(line.trimEnd());
    if (pair) {
      const raw = (pair[2] ?? '').trim();
      const list = /^\[(.*)\]$/s.exec(raw);
      at = [unquote(pair[1]), list ? list[1].split(',').map(unquote).filter(Boolean) : raw && raw !== '|' && raw !== '>' ? [unquote(raw)] : []];
      fields.push(at);
      continue;
    }
    if (at && /^\s/.test(line)) at[1].push(line.trim()); else loose.push(line.trim());
  }
  return { fields, loose, body: lines.slice(end + 1).join('\n') };
}

const stem = (p: string): string => p.slice(p.lastIndexOf('/') + 1).replace(NOTE_FILE, '');
const folderOf = (p: string): string => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');
const sameName = (a: string, b: string): boolean => a.replace(/\s+/g, ' ').trim().toLowerCase() === b.replace(/\s+/g, ' ').trim().toLowerCase();

/** Code, links and addresses, which an underscore in belongs to. */
const KEPT = /(```[\s\S]*?```|`[^`\n]*`|!?\[\[[^\]\n]*\]\]|\]\([^)\n]*\)|<[a-z][^<>\n]*>|\b[a-z][a-z0-9+.-]*:\/\/[^\s)]+)/gi;
/** Markdown's underscores as the Page writes its marks: `_hers_` is italic and `__hers__` bold (on the Page two underscores underline). Asterisks already read the same. */
export const asPageMarks = (text: string): string => text.split(KEPT).map((part, i) => (i % 2 ? part : part
  .replace(/(?<![\p{L}\p{N}_\\])__(?=[^\s_])([^\n]*?[^\s_\\])__(?![\p{L}\p{N}_])/gu, '**$1**')
  .replace(/(?<![\p{L}\p{N}_\\])_(?=[^\s_])([^_\n]*?[^\s_\\])_(?![\p{L}\p{N}_])/gu, '*$1*'))).join('');

/** `==x==` in a note that becomes a Page is a highlight (Fable, Dec 27, 12:34 am: "we have highlights, so it comes in as one"): the signs are taken out of her words and the places kept. Code, links and addresses
 *  are left as written; `%%x%%` too. At most `most` (a Page holds 200): any past that keep their signs, so nothing is lost. A Card holds no highlights, so a Card keeps them as written. */
export function takeHighlights(text: string, most = 200): { text: string; spans: [number, number][] } {
  const spans: [number, number][] = [];
  let out = '';
  text.split(KEPT).forEach((part, i) => {
    if (i % 2) { out += part; return; }
    let last = 0;
    for (const m of part.matchAll(/==(?=[^\s=])([^\n]*?[^\s=])==/g)) {
      if (spans.length >= most) break;
      out += part.slice(last, m.index);
      spans.push([out.length, out.length + m[1].length]);
      out += m[1];
      last = m.index! + m[0].length;
    }
    out += part.slice(last);
  });
  return { text: out, spans };
}

export function planNotes(title: string, files: readonly NoteFile[]): NotesPlan {
  const hidden = (p: string) => p.split('/').some((s) => s.startsWith('.'));
  const seen = files.filter((f) => !hidden(f.path)).sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }));
  const taken = seen.filter((f) => NOTE_FILE.test(f.path)), left = seen.filter((f) => !NOTE_FILE.test(f.path)).map((f) => f.path);

  const notes: PlannedNote[] = [], heads: string[][] = [], tagLines: string[] = [], bodies: string[] = [];
  taken.forEach((f, id) => {
    const src = (f.text ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    const fm = frontMatter(src);
    const name = stem(f.path).replace(/\s+/g, ' ').trim().slice(0, 200) || 'Untitled';
    const folder = folderOf(f.path), parts = folder ? folder.split('/') : [];
    const values = (keys: RegExp) => fm.fields.filter(([k]) => keys.test(k)).flatMap(([, v]) => v);
    const also = [...new Set(values(/^alias(es)?$/i).flatMap((v) => v.split(',')).map((v) => v.trim()).filter((v) => v && !sameName(v, name)))];
    const tags = [...new Set(values(/^tags?$/i).flatMap((v) => v.split(/[,\s]+/)).map((v) => v.replace(/^#+/, '')).filter(Boolean))];
    const head = [...fm.fields.filter(([k]) => !/^(alias(es)?|tags?)$/i.test(k)).map(([k, v]) => `${k}: ${v.join(', ')}`), ...fm.loose];
    let body = fm.body.replace(/^\n+|\s+$/g, '');
    const first = /^#\s+(.*)(\n|$)/.exec(body);
    if (first && sameName(first[1], name)) body = body.slice(first[0].length).replace(/^\n+/, '');
    if (!/\.txt$/i.test(f.path)) body = asPageMarks(body);
    const has = (t: string) => new RegExp(`(^|\\s)#${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_/-])`, 'iu').test(body);
    const words = wordCount(body);
    const draft = parts.some((s) => /^drafts$/i.test(s));
    const kind = [...parts].reverse().map((s) => KINDS.find(([re]) => re.test(s))?.[1]).find(Boolean) ?? null;
    notes.push({ id, path: f.path, folder, name, as: draft || words >= PAGE_FROM_WORDS ? 'page' : 'card', cardKind: kind, draft, also, text: '', words });
    heads.push(head);
    tagLines.push(tags.filter((t) => !has(t)).map((t) => `#${t}`).join(' '));
    bodies.push(body);
  });

  // where a [[link]] goes: a path (or the end of one), else a name; two of a name: the one beside her, else the shallowest, else the first
  const byName = new Map<string, number[]>();
  const key = (p: string) => p.toLowerCase().replace(NOTE_FILE, '');
  for (const n of notes) { const k = stem(n.path).toLowerCase(); const at = byName.get(k); if (at) at.push(n.id); else byName.set(k, [n.id]); }
  const find = (target: string, from: PlannedNote): number | null => {
    const t = target.replace(/\\/g, '/').replace(/^\/+/, '').trim().toLowerCase().replace(NOTE_FILE, '');
    const last = t.slice(t.lastIndexOf('/') + 1);
    let hits = byName.get(last) ?? [];
    if (t.includes('/')) hits = hits.filter((i) => key(notes[i].path) === t || key(notes[i].path).endsWith(`/${t}`));
    if (hits.length < 2) return hits[0] ?? null;
    const beside = hits.find((i) => notes[i].folder === from.folder);
    if (beside !== undefined) return beside;
    return [...hits].sort((a, b) => notes[a].path.split('/').length - notes[b].path.split('/').length || a - b)[0];
  };

  const links: [number, number][] = [], dangling: NotesPlan['dangling'] = [], tied = new Set<string>(), lost = new Set<string>();
  for (const n of notes) {
    const body = bodies[n.id].replace(/(!?)\[\[([^\][\n]+)\]\]/g, (whole, bang: string, inner: string) => {
      const bar = inner.indexOf('|');
      const target = (bar < 0 ? inner : inner.slice(0, bar)).split('#')[0].trim(), label = (bar < 0 ? inner : inner.slice(bar + 1)).trim();
      if (!target) return whole;
      const to = find(target, n);
      if (to === null) {
        // a picture or another file set in the note is not a note that is missing
        if (!(bang && /\.[a-z0-9]{2,5}$/i.test(target) && !NOTE_FILE.test(target))) {
          const k = `${n.id}\u0000${target.toLowerCase()}`;
          if (!lost.has(k)) { lost.add(k); dangling.push({ from: n.id, to: target }); }
        }
        return whole;
      }
      if (to !== n.id) {
        const pair = to < n.id ? [to, n.id] : [n.id, to], k = pair.join(':');
        if (!tied.has(k)) { tied.add(k); links.push(pair as [number, number]); }
      }
      return bang ? whole : label || whole;
    });
    const parts = [heads[n.id].join('\n'), body, tagLines[n.id]].filter((s) => s.trim());
    n.text = parts.join('\n\n');
  }

  const boards = new Map<string, number[]>();
  for (const n of notes) if (n.as === 'card') { const at = boards.get(n.folder); if (at) at.push(n.id); else boards.set(n.folder, [n.id]); }
  const lastOf = (f: string) => (f ? f.slice(f.lastIndexOf('/') + 1) : title);
  const twice = new Set([...boards.keys()].map(lastOf).filter((v, i, all) => all.indexOf(v) !== i));
  return {
    title, notes,
    boards: [...boards].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })).map(([folder, list]) => ({ folder, name: folder && twice.has(lastOf(folder)) ? folder.split('/').join(' / ') : lastOf(folder), notes: list })),
    pages: notes.filter((n) => n.as === 'page').map((n) => n.id),
    links, dangling, left,
  };
}

/** About how much of this device's room the plan would take, in bytes as her work is kept (two bytes a letter, and what a Card or a Page carries round its words). */
export function planBytes(plan: NotesPlan): number {
  return plan.notes.reduce((sum, n) => sum + 2 * (n.text.length + n.name.length + (n.as === 'card' ? 220 : 420)), 0) + plan.links.length * 2 * 200 + plan.boards.length * 2 * 420;
}
