// EXPORT: IMPORT A DRAFT OPENS A SCRIVENER PROJECT, WHAT IT WOULD MAKE (Fable's scrivener-import-brief-dec24.md). The real store/importFile reader and planner on projects made by a script
// (helpers/scriv-sample.mjs): no browser, the XML read by scripts/mini-xml.mjs in the DOMParser's place.
//   S1  version 3, the folder: the Draft's Sections in the binder's order and levels, each named (an untitled one by its synopsis)
//   S2  not a word lost: every word of every document in the Draft stands in its Section, in order
//   S3  none of Scrivener's own marks anywhere in what would be made
//   S4  footnotes, linked and typed, stand where they stood
//   S5  comments and annotations on the words they were tied to, their words kept
//   S6  a styled heading is a heading; a picture in a document comes; a research picture goes to the Research Board
//   S7  synopses are the Plan's rows, one a Section; document notes are Cards under their names
//   S8  Characters and Places are the World's; her choice makes them Pages, or leaves them out
//   S9  what stays behind is counted: the Trash, snapshots, labels and statuses, keywords, targets, and how many she left out of Compile
//   S10 version 2 as a Mac writes it (.links): the same Sections, comment and footnote
//   S11 version 3 in a zip, the project's folder inside a folder: the same
//   S12 broken ones are refused with a line each, making nothing
//   S13 one comment over two paragraphs; a note typed in pieces is one; a note never closed gives its words back; a link with no comment keeps its words
//   S14 the folder dropped on the screen, its names handed over a few at a time: the same
// Run: node scripts/harness/import-scriv-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';
import { NAME, NOTES, sample, SYNOPSES, uuid, WORDS, zipOf } from './helpers/scriv-sample.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.resolve(HERE, '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'];
const checks = new Map();
const ok = (name, pass, detail) => { checks.set(name, !!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const check = async (name, run) => { try { await run(); } catch (e) { ok(name, false, String((e && e.stack) || e).slice(0, 600)); } };

const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)) ?? at);
  }, m, m.exports);
  return m.exports;
}
const src = (rel) => load(path.join(SRC, rel));

let S, D, M, F;
try {
  S = src('store/importFile/scriv.ts'); D = src('store/importFile/scrivRtf.ts'); M = src('store/markRuns.ts'); F = src('store/figures.ts');
} catch (e) {
  for (const n of NAMES) ok(n, false, `there is no Scrivener reader in ${SRC}: ${e.message}`);
  console.log(`IMPORT-SCRIV-UNIT VERIFY: FAIL - 0 of ${NAMES.length} checks ran`);   // the suite reads this form of verdict (Fable, Dec 25); it said `VERDICT FAIL 0/${NAMES.length}`
  process.exit(1);
}

/** The files as the folder chooser gives them. */
const chosen = (files) => [...files].map(([p, bytes]) => Object.defineProperty(new File([bytes], p.slice(p.lastIndexOf('/') + 1)), 'webkitRelativePath', { value: p }));
const read = (given) => S.readProject(given, { parse: parseXml });
const open = async (files) => read({ kind: 'files', files: chosen(files) });
const why = async (given) => { try { await read(given); return 'read'; } catch (e) { return e.why ?? String(e.message); } };
const guesses = (project) => new Map(project.folders.map((f) => [f.key, f.guess]));
const planned = (project, change = {}) => S.planScriv(project, new Map([...guesses(project)].map(([k, v]) => [k, change[project.folders.find((f) => f.key === k).name] ?? v])), true);

// ---- a Page's text as her eyes see it
const seen = (s) => M.removeMarkers(s, M.readMarks(s), M.readEscapes(s));
const clean = (text) => D.takeTags(text).text.replace(/\u0001(\d+)\u0001/g, '');
function rows(text) {
  let t = clean(text);
  for (const f of [...F.readFigures(t)].reverse()) t = t.slice(0, f.start) + t.slice(f.end);
  return t.split('\n');
}
const lineOf = (row) => { const lead = M.readLead(row, { lists: true }); return { heading: lead.tokens.some((k) => k.kind === 'heading'), text: seen(row.slice(lead.length)).replace(/\[\^[\w-]+\]/g, '') }; };
const wordsOf = (text) => rows(text).filter((r) => !/^\[\^[\w-]+\]: /.test(r)).map((r) => lineOf(r).text).join(' ').split(/\s+/).filter(Boolean);
const footnotes = (text) => rows(text).flatMap((r) => { const m = /^\[\^([\w-]+)\]: (.*)$/.exec(r); return m ? [seen(m[2])] : []; });
/** Each comment as (its words on the Page, what she said). */
const comments = (page) => { const t = D.takeTags(page.text.replace(/\u0001(\d+)\u0001/g, '')); return t.ranges.map((r) => [seen(t.text.slice(r.start, r.end)), page.comments[r.n]]); };
const sectionsOf = (plan) => plan.sections.map((s) => [s.name, s.level]);
const WANT = [['Chapter One', 0], ['The Letter', 1], [SYNOPSES.untitled, 1], ['Unwritten', 0], ['Typed Notes', 0]];
const DRAFT_WORDS = [WORDS.chapter, WORDS.letter.join(' '), WORDS.untitled, '', `${WORDS.heading} ${WORDS.typed}`].map((s) => s.split(/\s+/).filter(Boolean));
/** Everything a plan would write, as text. */
const written = (plan) => [
  ...[...plan.sections, ...plan.pages].flatMap((p) => [p.name, clean(p.text), ...p.comments]),
  ...plan.rows.flatMap((r) => [r.name, r.synopsis]), ...plan.notes.flatMap((n) => [n.name, n.text]),
  ...plan.boards.flatMap((b) => [b.name, ...b.cards.flatMap((c) => [c.name, c.text])]), ...plan.research.map((r) => r.name),
].join('\n');
const LETTER_COMMENT = ['blue wax', NOTES.comment], TYPED_COMMENT = ['waited', NOTES.typedComment];

let v3, p3;
await check('S1', async () => {
  v3 = await open(sample(3));
  p3 = planned(v3);
  ok('S1', v3.name === NAME && J(sectionsOf(p3)) === J(WANT), { name: v3.name, got: sectionsOf(p3) });
});
await check('S2', async () => {
  const got = p3.sections.map((s) => wordsOf(s.text));
  ok('S2', J(got) === J(DRAFT_WORDS), { got, want: DRAFT_WORDS });
});
await check('S3', async () => {
  const all = written(p3) + J(p3.sections.map((s) => s.pictures.map((p) => [p.alt, p.caption])));
  const bad = all.match(/Scr_|Scrv_|SCR|scrivcmt|<!?\$|[﷐-﷯]|wzfn|wzco|wzcc/g);
  ok('S3', p3.sections.length === 5 && !bad, bad);
});
await check('S4', async () => {
  const letter = p3.sections[1].text, typed = p3.sections[4].text;
  const at = (t) => clean(t).replace(/[*_]/g, '');
  ok('S4', J(footnotes(letter)) === J([NOTES.footnote]) && /Tuesday\[\^1\]/.test(at(letter)) && J(footnotes(typed)) === J([NOTES.typedFoot]) && /tied\.\[\^1\] Ada/.test(at(typed)) && p3.footnotes === 2,
    { letter: rows(letter), typed: rows(typed), count: p3.footnotes });
});
await check('S5', async () => {
  const letter = comments(p3.sections[1]), typed = comments(p3.sections[4]);
  ok('S5', J(letter) === J([LETTER_COMMENT]) && J(typed) === J([TYPED_COMMENT]) && p3.commentCount === 2, { letter, typed, count: p3.commentCount });
});
await check('S6', async () => {
  const heading = rows(p3.sections[4].text).map(lineOf).find((l) => l.text === WORDS.heading);
  ok('S6', !!heading?.heading && p3.sections[2].pictures.length === 1 && J(p3.research.map((r) => r.name)) === J(['Harbor Photo']) && /content\.png$/.test(p3.research[0]?.path ?? ''),
    { heading, pictures: p3.sections.map((s) => s.pictures.length), research: p3.research });
});
await check('S7', async () => {
  const got = p3.rows.map((r) => [r.name, r.synopsis]);
  // PARKED (EXPORT, Dec 24: a row whose name only came from its synopsis carries the synopsis once). The line as it stood, verbatim:
  //> const want = [['Chapter One', SYNOPSES.chapter], ['The Letter', SYNOPSES.letter], [SYNOPSES.untitled, SYNOPSES.untitled], ['Unwritten', ''], ['Typed Notes', '']];
  const want = [['Chapter One', SYNOPSES.chapter], ['The Letter', SYNOPSES.letter], ['', SYNOPSES.untitled], ['Unwritten', ''], ['Typed Notes', '']];
  ok('S7', J(got) === J(want) && J(p3.notes.map((n) => [n.name, n.text])) === J([['The Letter', NOTES.letterNote], ['Tide Tables', SYNOPSES.tide]]), { got, notes: p3.notes });
});
await check('S8', async () => {
  const world = p3.boards.map((b) => [b.name, b.kind, b.cards.map((c) => c.name)]);
  const ada = p3.boards[0]?.cards[0]?.text;
  const as = planned(v3, { Characters: 'pages' }), out = planned(v3, { Characters: 'leave', Places: 'leave', Research: 'leave' });
  ok('S8', J(world) === J([['Characters', 'person', ['Ada Marsh']], ['Places', 'place', ['The Lighthouse']]]) && ada === `${SYNOPSES.ada}\n\nShe keeps the lighthouse.`
    && J(p3.pages.map((p) => [p.name, p.research])) === J([['Tide Tables', true]]) && J(as.pages.map((p) => p.name)) === J(['Ada Marsh', 'Tide Tables']) && as.boards.length === 1
    && out.boards.length === 0 && out.pages.length === 0 && out.research.length === 0 && !written(out).includes('lighthouse'),
  { world, ada, pages: p3.pages.map((p) => p.name), as: as.pages.map((p) => p.name), out: [out.boards.length, out.pages.length, out.research.length] });
});
await check('S9', async () => {
  const b = v3.behind;
  ok('S9', b.trash === 1 && b.snapshots === 1 && b.labels === 2 && b.keywords === 1 && b.targets === true && v3.outOfCompile === 1 && v3.documents === 8 && v3.folderCount === 3
    && J(v3.folders.map((f) => [f.name, f.guess])) === J([['Characters', 'people'], ['Places', 'places'], ['Research', 'pages']]) && b.unreadable === 0,
  { behind: b, out: v3.outOfCompile, documents: v3.documents, folders: v3.folderCount, list: v3.folders.map((f) => [f.name, f.guess]) });
});
await check('S10', async () => {
  const v2 = await open(sample(2)), p = planned(v2);
  const letter = comments(p.sections[1]), at = clean(p.sections[1].text);
  ok('S10', J(sectionsOf(p)) === J(WANT) && J(p.sections.map((s) => wordsOf(s.text))) === J(DRAFT_WORDS) && J(letter) === J([LETTER_COMMENT]) && J(footnotes(p.sections[1].text)) === J([NOTES.footnote])
    && /Tuesday\[\^1\]/.test(at) && v2.behind.snapshots === 1 && p.research.length === 1 && !/Scr|scriv/i.test(written(p).replace(/Scrivener/g, '')),
  { got: sectionsOf(p), letter, at: rows(p.sections[1].text) });
});
await check('S11', async () => {
  const zip = zipOf(sample(3, `Backups/${NAME}.scriv/`));
  const z = await read({ kind: 'zip', file: new Blob([zip]), name: 'Harbor.zip' }), p = planned(z);
  ok('S11', z.name === NAME && J(sectionsOf(p)) === J(WANT) && J(p.sections.map((s) => wordsOf(s.text))) === J(DRAFT_WORDS) && J(comments(p.sections[1])) === J([LETTER_COMMENT])
    && J(p.research.map((r) => r.name)) === J(['Harbor Photo']) && (await z.folder.read(p.research[0].path, 1e6))?.length > 0, { name: z.name, got: sectionsOf(p) });
});
await check('S12', async () => {
  const good = sample(3);
  const but = (change) => { const m = new Map(good); change(m); return chosen(m); };
  const binder = `${NAME}.scriv/${NAME}.scrivx`;
  const got = [
    await why({ kind: 'files', files: but((m) => m.delete(binder)) }),
    await why({ kind: 'files', files: but((m) => m.set(binder, new TextEncoder().encode('a list of my chapters'))) }),
    await why({ kind: 'files', files: but((m) => m.set(binder, new TextEncoder().encode('<!DOCTYPE x [<!ENTITY a "b">]><ScrivenerProject><Binder/></ScrivenerProject>'))) }),
    await why({ kind: 'zip', file: new Blob([zipOf(good, { locked: true })]), name: 'locked.zip' }),
    await why({ kind: 'files', files: chosen(new Map([['Photos/a.jpg', new Uint8Array([1])], ['Photos/notes.txt', new Uint8Array([2])]])) }),
    await why({ kind: 'alone', name: `${NAME}.scrivx` }),
    await why({ kind: 'files', files: chosen(new Map([['Old.scriv/binder.scrivproj', new Uint8Array([1])]])) }),
    await why({ kind: 'zip', file: new Blob([new Uint8Array([80, 75, 1, 2, 3])]), name: 'cut.zip' }),
  ];
  const want = ['importScrivNot', 'importScrivBroken', 'importScrivBroken', 'importLocked', 'importScrivNot', 'importScrivAlone', 'importScrivOld', 'importNotWhole'];
  ok('S12', J(got) === J(want), got);
});
/** A dropped folder as the browser hands it over: a folder's names a few at a time (here two), and an empty list for the end. */
const entry = (files) => {
  const root = new Map();
  for (const [p, bytes] of files) {
    const parts = p.split('/'), name = parts.pop();
    let at = root;
    for (const part of parts) { if (!at.has(part)) at.set(part, new Map()); at = at.get(part); }
    at.set(name, bytes);
  }
  const of = (name, what) => (what instanceof Map
    ? { name, isFile: false, isDirectory: true, createReader: () => { const list = [...what].map(([n, w]) => of(n, w)); let i = 0; return { readEntries: (good) => { const some = list.slice(i, i + 2); i += 2; good(some); } }; } }
    : { name, isFile: true, isDirectory: false, file: (good) => good(new File([what], name)) });
  const [name, what] = [...root][0];
  return of(name, what);
};
await check('S14', async () => {
  const f = await read({ kind: 'dir', entry: entry(sample(3)) }), p = planned(f);
  ok('S14', f.name === NAME && J(sectionsOf(p)) === J(WANT) && J(p.sections.map((s) => wordsOf(s.text))) === J(DRAFT_WORDS) && J(comments(p.sections[1])) === J([LETTER_COMMENT])
    && J(p.research.map((r) => r.name)) === J(['Harbor Photo']) && (await f.folder.read(p.research[0].path, 1e6))?.length > 0 && f.behind.snapshots === 1, { name: f.name, got: sectionsOf(p) });
});
await check('S13', async () => {
  const side = (linked) => ({ linked: new Map(linked), ranged: [], styles: [] });
  const doc = (body) => new TextEncoder().encode(`{\\rtf1\\ansi\\ansicpg1252 ${body}}`);
  const link = (id, words) => `{\\field{\\*\\fldinst{HYPERLINK "scrivcmt://${id}"}}{\\fldrslt ${words}}}`;
  const two = await D.readDoc(doc(`The first ${link('AA', 'line ends here')}\\par ${link('AA', 'and goes on')} below.\\par ${link('ZZ', 'No comment')} here.`), side([['AA', { footnote: false, body: 'All of this.' }]]));
  const pieces = await D.readDoc(doc(`Words\\{\\\\Scrv_fn=split \\\\end_Scrv_fn\\}\\par \\{\\\\Scrv_fn=in two\\\\end_Scrv_fn\\} after.\\par Left \\{\\\\Scrv_annot \\\\text=open and never shut.`), side([]));
  const text = (r) => r.read.blocks.map((b) => b.runs.map((x) => (x.note !== undefined ? `[${r.read.notes.get(x.note).runs.map((n) => n.t).join('')}]` : x.t)).join(''));
  const twoText = text(two).map((l) => D.takeTags(l).text), span = D.takeTags(text(two).join('\n'));
  const got = { twoText, span: span.ranges.map((r) => [span.text.slice(r.start, r.end), two.comments[r.n]]), pieces: text(pieces) };
  ok('S13', J(got.twoText) === J(['The first line ends here', 'and goes on below.', 'No comment here.']) && J(got.span) === J([['line ends here\nand goes on', 'All of this.']])
    && J(got.pieces) === J(['Words[split in two]', ' after.', 'Left ', 'open and never shut.']), got);
});

const passed = NAMES.filter((n) => checks.get(n)).length;
console.log(passed === NAMES.length ? `IMPORT-SCRIV-UNIT VERIFY: PASS (${passed} checks)` : `IMPORT-SCRIV-UNIT VERIFY: FAIL - ${NAMES.length - passed} of ${NAMES.length} failed`);   // it said `VERDICT PASS 14/14`
process.exit(passed === NAMES.length ? 0 : 1);
