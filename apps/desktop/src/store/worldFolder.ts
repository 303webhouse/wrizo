// HER WORLD AS A FOLDER OF NOTES (EXPORT; Fable's next-wave-brief-dec24.md, section 4: "a .zip of Markdown, one note to a Card, her lines as its front matter, connections as [[links]]: what your import
// reads, given back. A world that goes out and comes in again must be the same world"). A folder for each Board, a note for each Card, her pictures beside them; and one file, _wrizo.json, with what
// Markdown cannot carry (each Card's place and kind, the Map's land and drawing, the order), so that the import makes the same world again. Where she changed a note outside, the note's words win.
// A Silhouette she kept goes out in that person's note, among its properties, and comes back from there (Nick, Dec 24, 1:54 pm); _wrizo.json holds nothing of it.
// Pure: no store, no page. What may not go out (the Plan, the Tutor's words, her #tags, the Trash) is store/worldPack.ts's to say.

import type { Box, CardValue, Stroke, TextMark } from '../types';
import { liveBoxes } from './boxTombstones';
import { rowsOfCard } from './cardKinds';
import { tagsIn } from './cardTags';
import { closeMark, readEscapes, readMarks } from './markRuns';
import { FACE_PARTS, faceOf, faceValue, isKept, keptOf, keptValue, MAY_BE_NONE } from './keptPerson';
import { isPictureField } from './peoplePickers';
import { placeSign } from './placeSigns';
import { walkOrder } from './walk';
import { safeFileName, uniqueNames } from './zipStore';
import { cardKey as key, packBoards, type PackCard, type PackInput } from './worldPack';
import type { WorldBoard } from './worldRoom';
import { isOwnPicture } from './ownPicture';

export const SIDECAR = '_wrizo.json';
export const PICTURES = 'Pictures';
export interface SideBoard { id: string; name: string; boxes: Box[]; strokes?: Stroke[] }
export interface SideNote { path: string; board: string; box: string; hash: string }
export interface Sidecar { wrizo: 'world'; v: 1; title: string; connected: string; boards: SideBoard[]; notes: SideNote[]; pictures: Record<string, string>; links: [string, string][] }

export interface FolderInput extends PackInput {
  title: string;
  boards: readonly (WorldBoard & { strokes?: Stroke[] })[];
  /** the People kind's "Also Called", which the notes write as aliases */
  alsoWord: string;
}
/** The world as it may go out: the Boards with what they keep, in her order, and the Cards that get a note. */
export interface KeptWorld { boards: SideBoard[]; noted: (PackCard & { board: string })[]; links: [string, string][] }

/** Her words and marks with her #tags taken out (but the ones `keep` says), line by line as they are cut from the files (store/worldPack.ts cardLines). */
export function untag(text: string, marks: readonly TextMark[] | undefined, keep: (tag: string) => boolean = () => false): { text: string; textMarks?: TextMark[] } {
  const gone = new Uint8Array(text.length);
  for (const t of tagsIn(text)) if (!keep(t.key)) for (const [from, to] of t.parts) gone.fill(1, from, to);
  if (!gone.includes(1)) return { text, ...(marks?.length ? { textMarks: [...marks] } : {}) };
  const out: number[] = [];   // the places in `text` that stay; -1 a new line
  let start = 0, first = true;
  const blank = (at: number) => text[at] === ' ' || text[at] === '\t';
  for (const line of text.split('\n')) {
    let at: number[] = [];
    for (let i = 0; i < line.length; i++) if (!gone[start + i]) at.push(start + i);
    const tagged = at.length < line.length;
    if (tagged) {
      at = at.filter((x, k) => !(blank(x) && k > 0 && blank(at[k - 1])));
      while (at.length && blank(at[at.length - 1])) at.pop();
    }
    if (!(tagged && !at.some((x) => !blank(x)))) { if (!first) out.push(-1); out.push(...at); first = false; }
    start += line.length + 1;
  }
  const where = new Map(out.map((x, i) => [x, i] as const).filter(([x]) => x >= 0));
  const moved: TextMark[] = [];
  for (const m of marks ?? []) {
    const kept = [...where].filter(([x]) => x >= m.start && x < m.end).map(([, i]) => i).sort((a, b) => a - b);
    for (let i = 0; i < kept.length;) {
      let j = i + 1;
      while (j < kept.length && kept[j] === kept[j - 1] + 1) j++;
      moved.push({ ...m, start: kept[i], end: kept[j - 1] + 1 });
      i = j;
    }
  }
  return { text: out.map((x) => (x < 0 ? '\n' : text[x])).join(''), ...(moved.length ? { textMarks: moved } : {}) };
}

/** Her words drawn on a Map: kept as notes, drawn on the Map in the files, and not counted among her Cards. */
export const isMapWord = (boxes: readonly Box[], box: Box): boolean => placeSign(boxes, box)?.kind === 'words';

/** What goes out, whole: every Board that may go, its Cards and lines and drawn joins, the pictures its Cards hold, its drawing; nothing that stays. */
export function keptWorld(input: FolderInput): KeptWorld {
  const packed = packBoards(input);
  const sorts = new Map(packed.map((b) => [b.id, b]));
  const boxesOf = new Map(input.boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  const noted: KeptWorld['noted'] = [];
  const shown = new Set<string>();
  for (const b of packed) {
    const boxes = boxesOf.get(b.id)!;
    // a Map's words (#scale) are notes too, as they are Cards of hers; the files draw them on the Map
    const labels = b.sort === 'map' ? walkOrder(boxes).filter((c) => !c.talk && isMapWord(boxes, c)) : [];
    for (const c of [...b.cards, ...labels.map((c): PackCard => ({ id: c.id, name: untag(c.text ?? '', undefined).text.split('\n')[0].trim(), words: '', lines: [], pictures: [], person: false }))]) {
      noted.push({ ...c, board: b.id });
      shown.add(key(b.id, c.id));
    }
  }
  // a photo Card that is a portrait or a crest goes with its person
  const photos = new Set<string>();
  for (const [id, boxes] of boxesOf) for (const c of boxes) {
    if (c.kind !== 'text' || !shown.has(key(id, c.id))) continue;
    for (const row of rowsOfCard(boxes, c)) {
      if (!isPictureField(row.id) || !row.value || typeof row.value === 'string' || !row.value.b) continue;
      const far = boxesOf.get(row.value.e)?.find((x) => x.id === (row.value as { b: string }).b);
      if (far?.file && !far.talk) photos.add(key(row.value.e, row.value.b));
    }
  }
  const boards = input.boards.filter((b) => sorts.has(b.id)).map((b): SideBoard => {
    const boxes = boxesOf.get(b.id)!;
    const map = sorts.get(b.id)!.sort === 'map';
    const has = (id?: string) => !!id && (shown.has(key(b.id, id)) || photos.has(key(b.id, id)));
    const keep = (x: Box) => !x.talk && (x.kind === 'board-meta' || x.kind === 'ink' || (x.kind === 'connection' && (x.cardKindDef ? true : has(x.connA) && has(x.connB))) || (x.kind === 'text' && has(x.id)));
    const clean = (x: Box): Box => {
      if (x.kind !== 'text') return x;
      const { textMarks, fields, text, ...rest } = x;
      const said = untag(text ?? '', textMarks, (t) => map && t === 'scale');
      // a link to a Card that stays behind goes; a link to a Page stays (the Page is not part of her world); a person kept from the Silhouettes tray is left out here too: it goes out in her note (below)
      const links = fields && Object.fromEntries(Object.entries(fields).filter(([, v]) => typeof v === 'string' || isOwnPicture(v) || (!isKept(v) && (!v.b || shown.has(key(v.e, v.b)) || photos.has(key(v.e, v.b))))));
      return { ...rest, ...(text === undefined ? {} : said), ...(links && Object.keys(links).length ? { fields: links } : {}) };
    };
    return { id: b.id, name: b.name, boxes: boxes.filter(keep).map(clean), ...(b.strokes?.length ? { strokes: b.strokes } : {}) };
  });
  const links = (input.links ?? []).filter(([a, b]) => shown.has(a) && shown.has(b)).map(([a, b]): [string, string] => [a, b]);
  return { boards, noted, links };
}

/** The picture files the notes and the Boards name, `file:<id>`, each with a name for its file. */
export function picturesNeeded(world: KeptWorld): { ref: string; stem: string }[] {
  const named = new Map<string, string>();
  for (const c of world.noted) for (const ref of [...(c.portrait ? [c.portrait] : []), ...c.pictures]) if (!named.has(ref)) named.set(ref, stemOf(c.name || 'Picture'));
  for (const b of world.boards) for (const x of b.boxes) if (x.file && !named.has(x.file)) named.set(x.file, stemOf(x.text?.split('\n')[0] || 'Picture'));
  const stems = uniqueNames([...named.values()]);
  return [...named.keys()].map((ref, i) => ({ ref, stem: stems[i] }));
}

/** A name fit for a file and for a [[link]] to it. */
const stemOf = (name: string): string => safeFileName(name.replace(/[#^[\]]/g, '-').replace(/\s+/g, ' ').trim() || 'Card').slice(0, 80).replace(/[. ]+$/, '');
const quoted = (s: string): string => JSON.stringify(s);
const labelOf = (s: string): string => s.replace(/[:#]/g, ' ').replace(/\s+/g, ' ').trim() || 'Line';
/** A property's name as the block says it: quoted where it begins with a mark the block would read as its own. */
const keyOf = (s: string): string => (/^[-?,[\]{}&*!|>'"%@`]/.test(s) ? quoted(s) : s);

// A KEPT SILHOUETTE IN A NOTE: a list under the property "Silhouette", one line to a part, the colors' names and whether it is mirrored.
const PARTS = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'] as const;

/** Her kept people among the Cards going out: each Card, its name for a file, and the value its Portrait keeps (one this copy does not know is left alone). */
export function keptFaces(input: FolderInput, world: KeptWorld): { card: string; board: string; name: string; value: CardValue }[] {
  const boxesOf = new Map(input.boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  return world.noted.flatMap((c) => {
    const boxes = boxesOf.get(c.board)!, box = boxes.find((x) => x.id === c.id);
    const value = box && rowsOfCard(boxes, box).find((r) => r.id === 'portrait')?.value;
    return value && (keptOf(value) || faceOf(value)) ? [{ card: key(c.board, c.id), board: c.board, name: stemOf(c.name), value }] : [];
  });
}

/** The property's lines. Her own line named Silhouette keeps the name, and this one says it was kept. */
function silhouetteLines(value: CardValue, front: readonly string[]): string[] {
  const k = keptOf(value)!, { colours } = k;
  const said = [...PARTS.map((p) => `${p}: ${k[p]}`), ...(colours ? [`colors: ${colours.set}`, `skin: ${colours.skin}`, `hair color: ${colours.hair}`] : []), `mirrored: ${k.flip ? 'yes' : 'no'}`];
  const name = front.some((l) => l.toLowerCase().startsWith('silhouette:')) ? 'Silhouette (kept)' : 'Silhouette';
  return [`${name}:`, ...said.map((s) => `  - ${quoted(s)}`)];
}

// A KEPT FACE IN A NOTE (INK, Dec 26): the same make, under the property "Face": each part's name, the colors' names, the extras, the age and the build as numbers, the mood; a part worn as none says "none".
export function faceLines(value: CardValue, front: readonly string[]): string[] {
  const f = faceOf(value)!;
  const said = [...FACE_PARTS.flatMap((p) => (typeof f[p] === 'string' ? [`${p}: ${f[p]}`] : f[p] === null ? [`${p}: none`] : [])), ...(f.extras.length ? [`extras: ${f.extras.join(', ')}`] : []), `age: ${f.age}`, `build: ${f.weight}`];
  const name = front.some((l) => l.toLowerCase().startsWith('face:')) ? 'Face (kept)' : 'Face';
  return [`${name}:`, ...said.map((s) => `  - ${quoted(s)}`)];
}

/** A list's line as another app may have rewritten it. */
const unquoted = (s: string): string => {
  if (s.startsWith('"')) { try { return String(JSON.parse(s)); } catch { return s.slice(1, -1); } }
  return s.startsWith("'") && s.endsWith("'") ? s.slice(1, -1).replace(/''/g, "'") : s;
};

/** The Silhouette a note's properties name, as a Card keeps it. Null: the note names none, or not all seven parts. */
export function silhouetteOf(md: string): CardValue | null {
  const front = /^---\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/.exec(md.replace(/^﻿/, '').replace(/\r\n?/g, '\n'));
  const lines = front ? front[1].split('\n') : [];
  // her own lines may be named Silhouette too: the one that says all seven parts is the kept one
  for (const [at, line] of lines.entries()) {
    if (!/^silhouette(?: \(kept\))?:[ \t]*$/i.test(line)) continue;
    const said = new Map<string, string>();
    for (let i = at + 1; i < lines.length && /^[ \t]*-[ \t]/.test(lines[i]); i++) {
      const item = unquoted(lines[i].replace(/^[ \t]*-[ \t]+/, '').trim()), cut = item.indexOf(':');
      if (cut > 0) said.set(item.slice(0, cut).trim().toLowerCase(), item.slice(cut + 1).trim());
    }
    if (!PARTS.every((p) => said.get(p))) continue;
    const set = said.get('colors'), skin = said.get('skin'), hair = said.get('hair color');
    const person = Object.fromEntries(PARTS.map((p) => [p, said.get(p)!])) as Record<(typeof PARTS)[number], string>;
    return keptValue({ ...person, ...(said.get('mirrored') === 'yes' ? { flip: true } : {}) }, set && skin && hair ? { set, skin, hair } : null);
  }
  return null;
}

/** The Face a note's properties name, as a Card keeps it. Null: the note names none, or not a head with an age and a build. */
export function faceOfNote(md: string): CardValue | null {
  const front = /^---\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/.exec(md.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'));
  const lines = front ? front[1].split('\n') : [];
  for (const [at, line] of lines.entries()) {
    if (!/^face(?: \(kept\))?:[ \t]*$/i.test(line)) continue;
    const said = new Map<string, string>();
    for (let i = at + 1; i < lines.length && /^[ \t]*-[ \t]/.test(lines[i]); i++) {
      const item = unquoted(lines[i].replace(/^[ \t]*-[ \t]+/, '').trim()), cut = item.indexOf(':');
      if (cut > 0) said.set(item.slice(0, cut).trim().toLowerCase(), item.slice(cut + 1).trim());
    }
    const age = Number(said.get('age')), weight = Number(said.get('build'));
    if (!said.get('head') || !Number.isFinite(age) || !Number.isFinite(weight)) continue;   // her own list called Face stays hers
    const who = Object.fromEntries(FACE_PARTS.flatMap((p): [string, string | null][] => { const v = said.get(p.toLowerCase()); return v ? [[p, v === 'none' && MAY_BE_NONE.has(p) ? null : v]] : []; }));
    return faceValue({ ...who, extras: (said.get('extras') ?? '').split(',').map((x) => x.trim()).filter(Boolean), age, weight });
  }
  return null;
}

/** A file's own mark of what it holds, to tell later whether she changed it. */
export function hashOf(text: string): string {
  let h = 0x811c9dc5;
  const s = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** The notes and the _wrizo.json that go in the folder. `paths`: each picture's file, once its kind is known; `figures`: the picture of each kept Silhouette, by its Card. */
export function worldNotes(input: FolderInput, world: KeptWorld, paths: ReadonlyMap<string, string>, figures: ReadonlyMap<string, string> = new Map()): { notes: { path: string; text: string }[]; sidecar: Sidecar } {
  const faces = new Map(keptFaces(input, world).map((f) => [f.card, f.value]));
  const folders = uniqueNames(world.boards.map((b) => stemOf(b.name)));
  const folderOf = new Map(world.boards.map((b, i) => [b.id, folders[i]]));
  const stems = new Map<string, string>();
  for (const b of world.boards) {
    const here = world.noted.filter((c) => c.board === b.id);
    uniqueNames(here.map((c) => `${stemOf(c.name)}.md`)).forEach((n, i) => stems.set(key(b.id, here[i].id), n.slice(0, -3)));
  }
  const seen = new Map<string, number>();
  for (const s of stems.values()) seen.set(s.toLowerCase(), (seen.get(s.toLowerCase()) ?? 0) + 1);
  // a name two notes share is written with its folder, so the link finds the right one
  const link = (to: string): string => { const stem = stems.get(to); if (!stem) return ''; return `[[${seen.get(stem.toLowerCase())! > 1 ? `${folderOf.get(to.slice(0, to.indexOf('/')))}/${stem}` : stem}]]`; };

  const notes: { path: string; text: string }[] = [], side: SideNote[] = [];
  for (const c of world.noted) {
    // every line drawn from this Card to another is a [[link]] in the note, whether one of her lines says it too
    const self = key(c.board, c.id);
    const joins = [
      ...world.boards.find((b) => b.id === c.board)!.boxes.filter((x) => x.kind === 'connection' && !x.cardKindDef && (x.connA === c.id || x.connB === c.id)).map((j) => key(c.board, (j.connA === c.id ? j.connB : j.connA)!)),
      ...world.links.flatMap(([a, b]) => (a === self ? [b] : b === self ? [a] : [])),
    ];
    const tied = [...new Set(joins.map(link).filter(Boolean))];
    const tail = tied.length ? [`${labelOf(input.words.connected)}: ${tied.join(', ')}`] : [];
    // one property to a name (a notes app reads none of a block that names one twice): two lines of one name stand as a list
    const props: { name: string; values: string[]; list: boolean }[] = [];
    const put = (name: string, values: string[], list: boolean) => {
      const at = props.find((p) => p.name.toLowerCase() === name.toLowerCase());
      if (at) { at.values.push(...values); at.list = true; } else props.push({ name, values, list });
    };
    for (const [label, value, to] of c.lines) {
      const named = to?.map(link).filter(Boolean) ?? [];
      if (label === input.words.connected) continue;
      if (label === input.alsoWord) put('aliases', value.split(',').map((v) => v.trim()).filter(Boolean), true);
      else put(labelOf(label), [named.length ? named.join(', ') : value], false);
    }
    const front = props.flatMap((p) => (p.list ? [`${keyOf(p.name)}:`, ...p.values.map((v) => `  - ${quoted(v)}`)] : [`${keyOf(p.name)}: ${quoted(p.values[0])}`]));
    const face = faces.get(self);
    if (face) front.push(...(faceOf(face) ? faceLines(face, front) : silhouetteLines(face, front)));
    // her Silhouette's picture stands where a portrait would, for an app that draws no list
    const pictured = [figures.get(self), ...[...(c.portrait ? [c.portrait] : []), ...c.pictures].map((ref) => paths.get(ref))].filter((p): p is string => !!p);
    const body = [...pictured.map((p) => `![[${p}]]`), c.words, ...tail].filter((s) => s.trim()).join('\n\n');
    const text = `${front.length ? `---\n${front.join('\n')}\n---\n\n` : ''}${body}${body ? '\n' : ''}`;
    const path = `${folderOf.get(c.board)}/${stems.get(key(c.board, c.id))}.md`;
    notes.push({ path, text });
    side.push({ path, board: c.board, box: c.id, hash: hashOf(text) });
  }
  return {
    notes,
    sidecar: { wrizo: 'world', v: 1, title: input.title, connected: labelOf(input.words.connected), boards: world.boards, notes: side, pictures: Object.fromEntries(paths), links: world.links },
  };
}

/** The sidecar, or null where it is not one of Wrizo's. */
export function readSidecar(text: string): Sidecar | null {
  try {
    const s = JSON.parse(text.replace(/^﻿/, '')) as Sidecar;
    return s && s.wrizo === 'world' && s.v === 1 && typeof s.title === 'string' && Array.isArray(s.boards) && Array.isArray(s.notes) && s.boards.every((b) => typeof b.id === 'string' && Array.isArray(b.boxes)) && Array.isArray(s.links) && !!s.pictures && typeof s.pictures === 'object' ? s : null;
  } catch { return null; }
}

/** A changed note's words (its front matter, pictures and joins left aside) as a Card keeps them: plain text, and her bold and italic as marks. */
export function noteWords(md: string, connected: string): { text: string; textMarks: TextMark[] } {
  let body = md.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const front = /^---\n[\s\S]*?\n(---|\.\.\.)[ \t]*(\n|$)/.exec(body);
  if (front) body = body.slice(front[0].length);
  const lines = body.split('\n').filter((l) => !/^!\[\[[^\]]+\]\]\s*$/.test(l) && !l.startsWith(`${connected}: [[`));
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  let text = '';
  const marks: TextMark[] = [];
  lines.forEach((line, k) => {
    if (k) text += '\n';
    const skip = new Uint8Array(line.length);
    const runs = readMarks(line).filter((r) => r.kind !== 'font');
    for (const r of runs) { skip.fill(1, r.open, r.open + r.mark.length); skip.fill(1, r.close, r.close + closeMark(r).length); }
    for (const at of readEscapes(line)) skip[at] = 1;
    const to = new Int32Array(line.length + 1);
    for (let i = 0; i < line.length; i++) { to[i] = text.length; if (!skip[i]) text += line[i]; }
    to[line.length] = text.length;
    for (const r of runs) {
      const bit = r.kind === 'bold' ? 'b' : r.kind === 'italic' ? 'i' : r.kind === 'underline' ? 'u' : r.kind === 'strike' ? 's' : null;
      const start = to[r.open + r.mark.length], end = to[r.close];
      if (bit && end > start) { const m: TextMark = { start, end }; m[bit] = true; marks.push(m); }
    }
  });
  return { text, textMarks: marks.sort((a, b) => a.start - b.start) };
}
