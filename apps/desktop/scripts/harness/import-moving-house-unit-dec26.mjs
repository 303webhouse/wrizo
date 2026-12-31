// EXPORT: MOVING HOUSE (Fable, Dec 26, 10:16 pm: "Take ten files as writers really have them ... For each: are the chapters her chapters, are italics, scene breaks,
// footnotes, pictures and poems there, how long does it take, what does the app say. What breaks you mend, red first"). The files are made by helpers/moving-house.mjs; the real
// readers and planners read them. No browser. It prints what each file would make, then asks:
//   H1  Word with heading styles: her chapters, italics, both kinds of scene break, footnotes, the picture, the poem's lines and stanzas
//   H2  Word without them: chapters centered or in capitals are her chapters (and her title page is not one); the same otherwise
//   H3  an editor's copy: every change taken, the comments counted, two halves joined
//   H4  saved from Google Docs: her chapters, italics, breaks, the footnote, the poem
//   H5  Google Docs' zipped web page: read as a web page, not refused
//   H6  a Scrivener project: its Sections, italics, the typed scene mark, footnotes, the picture
//   H7  Final Draft and H8 Fountain: the scenes, the two speeches at once, the title page
//   H9  an old Rich Text file: her chapters, italics, breaks, the footnote, the picture kept and the Windows drawing counted, the poem
//   H10 plain text cut at 68 columns, blank lines between: paragraphs whole again, chapters, the poem's lines still lines
//   H11 the same, indents and no blank lines
//   H12 a folder of notes: Markdown's underscores are her italics and bold, links tied, the footnote with its note
//   H13 an e-book of hers from another program, and H14 this app's own: chapters, italics, breaks, footnote, picture, poem
//   H16 the e-book's cover stays behind and is said as "the cover", not as a picture (Fable, Dec 27, 12:34 am)
//   H15 what stands before her first chapter, centered and under forty words, is her Title Page (Fable, Dec 27, 12:16 am); a line at the left or forty words are not
// Run: node scripts/harness/import-moving-house-unit-dec26.mjs   (from apps/desktop; browserless). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';
import { parseHtml } from '../mini-html.mjs';
import * as H from './helpers/moving-house.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.resolve(HERE, '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16', 'H17', 'H18', 'H19'];
const checks = new Map();
const ok = (name, wrong) => { const pass = !wrong.length; checks.set(name, pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ` | ${wrong.join(' · ')}`)); };
const check = async (name, run) => { try { ok(name, (await run()).filter(Boolean)); } catch (e) { ok(name, [String((e && e.why) || (e && e.stack) || e).slice(0, 600)]); } };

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
const O = src('store/importFile/open.ts'), P = src('store/importFile/plan.ts'), SO = src('store/importFile/script/open.ts'), SP = src('store/importFile/script/plan.ts');
const SC = src('store/importFile/scriv.ts'), NF = src('store/notesFolder.ts'), EF = src('store/epubFile.ts'), M = src('store/markRuns.ts');

// ---- reading what would be made -----------------------------------------------------------------------------------------------------------------------------------------
const show = (s, n = 900) => J(s.length > n ? `${s.slice(0, n)}…` : s);
/** A file read as the app's window reads it: a script by its kind, anything else as a draft. */
async function read(label, name, bytes) {
  const t0 = performance.now();
  const fmt = SO.scriptFormat(name, bytes);
  if (fmt) {
    const plan = SP.planScript(await SO.readScript(fmt, bytes, { parse: parseXml }), name);
    console.log(`\n## ${label}: script ${fmt} ${Math.round(performance.now() - t0)}ms name=${J(plan.name)} title=${J(plan.title)} scenes=${plan.scenes} pages=${plan.pages} dual=${plan.dual} behind=${J(Object.fromEntries(Object.entries(plan.behind).filter(([, v]) => v)))}`);
    for (const s of plan.sections) console.log(`   [${s.name}] ${s.elements.map((e) => `${e.t}:${e.text}`).join(' | ').slice(0, 900)}`);
    return plan;
  }
  const got = await O.readDraft(name, bytes, { parse: parseXml, parseHtml });
  const plan = P.planImport(got, name, {});
  console.log(`\n## ${label}: draft ${Math.round(performance.now() - t0)}ms title=${J(plan.title)} words=${plan.words} notes=${plan.notes} pictures=${plan.pictures} tracked=${plan.tracked} behind=${J(Object.fromEntries(Object.entries(plan.behind).filter(([, v]) => v)))}`);
  for (const s of plan.sections) console.log(`   [${s.level}:${s.name}] ${s.words}w pics=${s.pictures.length} ${show(s.text)}`);
  return plan;
}
const all = (plan) => plan.sections.map((s) => s.text).join('\n\n');
//> const names = (plan) => plan.sections.map((s) => s.name).filter((n) => n !== null);
// SUCCESSOR (Fable, Dec 27, 12:16 am: what stands before her first chapter is a Section named Title Page now; it is no chapter, and H15 reads it):
const names = (plan) => plan.sections.filter((s) => !s.titlePage).map((s) => s.name).filter((n) => n !== null);
const bare = (line) => line.replace(/^(?:>\| ?|>< ?|>> ?|> )+/, '').replace(/^\t+/, '');
const chapters = (plan, want) => (J(names(plan)) === J(want) ? null : `chapters ${J(names(plan))}`);
const has = (text, ...parts) => { const lost = parts.filter((p) => !text.includes(p)); return lost.length ? `missing ${J(lost)}` : null; };
const italics = (text) => has(text, '*Marigold*', '*person*');
/** A scene break of hers stands between these two. */
const breaks = (text, a, b, what) => {
  const lines = text.split('\n'), i = lines.findIndex((l) => l.includes(a)), k = lines.findIndex((l) => l.includes(b));
  return i >= 0 && k > i && lines.slice(i + 1, k).some((l) => M.isBreakLine(bare(l))) ? null : `no scene break ${what}`;
};
/** Her poem: each line a line, one stanza after the next with room between. */
const poem = (text) => {
  const want = [...H.WORDS.poem[0], '', ...H.WORDS.poem[1]];
  const lines = text.split('\n').map((l) => bare(l).trim());
  const at = lines.indexOf(want[0]);
  return at >= 0 && want.every((l, i) => lines[at + i] === l) ? null : `poem lines ${J(lines.slice(Math.max(0, at), Math.max(0, at) + 9))}`;
};
const W = H.WORDS;
const story = (plan) => [italics(all(plan)), breaks(all(plan), W.italic[0], W.afterBreak, 'typed'), breaks(all(plan), W.afterBreak, W.afterRoom, 'left as a blank line')];
const counts = (plan, notes, pictures) => [plan.notes === notes ? null : `${plan.notes} footnotes`, plan.pictures === pictures ? null : `${plan.pictures} pictures`];

await check('H1', async () => { const p = await read('word', 'The Salt Road.docx', H.word()); return [chapters(p, H.CHAPTERS), ...story(p), ...counts(p, 2, 1), has(all(p), W.note1, W.note2), poem(all(p))]; });
await check('H2', async () => { const p = await read('plain', 'salt road final.docx', H.plain()); return [chapters(p, ['CHAPTER ONE', 'CHAPTER TWO', 'THE LIGHTHOUSE', '4']), italics(all(p)), breaks(all(p), W.italic[0], W.afterBreak, 'typed'), breaks(all(p), W.afterBreak, W.afterRoom, 'left as a blank line'), has(all(p), H.TITLE.toUpperCase()), poem(all(p))]; });
await check('H3', async () => {
  const p = await read('edited', 'salt road - edited.docx', H.edited()), text = all(p);
  return [has(text, `${H.EDIT.kept}${H.EDIT.added}${H.EDIT.end}`, 'A line the editor added.', 'Two halves of one paragraph.'), /quickly|took out/.test(text) ? 'struck words came in' : null, p.behind.comments === 2 ? null : `${p.behind.comments} comments counted`, p.tracked ? null : 'not said to be tracked'];
});
await check('H4', async () => { const p = await read('gdocs', 'The Salt Road.docx', H.gdocs()); return [chapters(p, H.CHAPTERS.slice(0, 2)), ...story(p), p.notes === 1 ? null : `${p.notes} footnotes`, poem(all(p))]; });
await check('H5', async () => { const p = await read('gdocsWeb', 'TheSaltRoad.zip', H.gdocsWeb()); return [chapters(p, H.CHAPTERS.slice(0, 2)), has(all(p), '*Marigold*', W.two), p.pictures === 1 ? null : `${p.pictures} pictures`]; });
await check('H6', async () => {
  const t0 = performance.now();
  const pr = await SC.readProject({ kind: 'zip', file: new Blob([H.scriv()]), name: 'Harbor Lights.zip' }, { parse: parseXml });
  const p = SC.planScriv(pr, new Map(), true);
  console.log(`\n## scriv: ${Math.round(performance.now() - t0)}ms footnotes=${p.footnotes} comments=${p.commentCount}`);
  for (const s of p.sections) console.log(`   [${s.level}:${s.name}] pics=${s.pictures.length} ${show(s.text, 300)}`);
  const text = p.sections.map((s) => s.text).join('\n\n');
  return [J(p.sections.map((s) => s.name)) === J(['Chapter One', 'The Letter', 'Nobody answers.', 'Unwritten', 'Typed Notes']) ? null : `Sections ${J(p.sections.map((s) => s.name))}`,
    has(text, '*never*'), text.split('\n').some((l) => M.isBreakLine(bare(l))) ? null : 'no scene mark', p.footnotes === 2 ? null : `${p.footnotes} footnotes`, p.sections.some((s) => s.pictures.length) ? null : 'no picture'];
});
const script = (p, acts) => [p.scenes === 2 ? null : `${p.scenes} scenes`, p.dual === 1 ? null : `dual ${p.dual}`, p.title ? null : 'no title page', acts ? (J(p.sections.map((s) => s.name)) === J(acts) ? null : `acts ${J(p.sections.map((s) => s.name))}`) : null,
  has(p.sections.flatMap((s) => s.elements.map((e) => `${e.t}:${e.text}`)).join('\n'), 'scene:INT. HARBOR OFFICE - NIGHT', 'character:INÉS', 'paren:(not looking up)', 'dialogue:Go home.', 'transition:CUT TO:', 'Marigold')];
await check('H7', async () => script(await read('fdx', 'The Salt Road.fdx', H.fdx()), null));
await check('H8', async () => script(await read('fountain', 'The Salt Road.fountain', H.fountain()), ['Act One', 'Act Two']));
await check('H9', async () => {
  const p = await read('rtf', 'saltroad.rtf', H.rtf());
  return [chapters(p, ['Chapter One', 'Chapter Two']), ...story(p), ...counts(p, 1, 1), p.behind.pictures === 1 ? null : `drawing counted ${p.behind.pictures}`, poem(all(p))];
});
const txt = (p, mark) => {
  const text = all(p);
  return [chapters(p, ['CHAPTER 1', 'CHAPTER 2']), has(text, H.LONG.a, H.LONG.b, H.LONG.c, ...W.dialogue), text.split('\n').some((l) => bare(l) === mark) ? null : 'no scene mark', poem(text)];
};
await check('H10', async () => txt(await read('txtBlank', 'saltroad.txt', H.txtBlank()), '* * *'));
await check('H11', async () => txt(await read('txtIndent', 'saltroad2.txt', H.txtIndent()), '#'));
await check('H12', async () => {
  const p = NF.planNotes('Salt Road Notes', H.notes());
  console.log(`\n## notes: boards=${J(p.boards.map((b) => `${b.name}:${b.notes.length}`))} links=${p.links.length} left=${J(p.left)}`);
  for (const n of p.notes) console.log(`   [${n.as} ${n.cardKind ?? ''}] ${n.folder}/${n.name} ${show(n.text, 300)}`);
  const of = (name) => p.notes.find((n) => n.name === name)?.text ?? '';
  return [p.links.length >= 1 ? null : 'no links', has(of('Inés'), '*Marigold*', 'age: 34'), has(of('Tom Reed'), '**bad knee**', '*long*'), has(of('The Salt Road'), 'causeway[^1]', 'Under water'), has(of('The Tide Gate'), '* * *')];
});
const book = (p, notes) => [chapters(p, H.CHAPTERS.slice(0, notes ? 4 : 2)), italics(all(p)), breaks(all(p), W.italic[0], W.afterBreak, 'typed')];
await check('H13', async () => { const p = await read('epub', 'The Salt Road.epub', H.epub()); return [...book(p, true), p.title === H.TITLE ? null : `title ${J(p.title)}`, p.notes === 1 ? null : `${p.notes} footnotes`, p.pictures === 1 ? null : `${p.pictures} pictures`, poem(all(p)), has(all(p), 'Copyright © 2026', H.AUTHOR), /Contents/.test(all(p)) ? 'the contents page came in' : null]; });
await check('H14', async () => { const p = await read('epubOwn', 'The Salt Road (Wrizo).epub', H.epubOwn(EF.epubFile)); return [...book(p, false), p.title === H.TITLE ? null : `title ${J(p.title)}`, has(all(p), W.two, W.note2), p.notes === 1 ? null : `${p.notes} footnotes`, /↩/.test(all(p)) ? 'the way back came in as words' : null]; });
await check('H15', async () => {
  const T = 'The Salt Road', by = `by ${H.AUTHOR}`;
  const p = await read('title page', 'a.docx', H.front([['', {}], ['', {}], [T, { center: true }], ['', {}], [by, { center: true }], [null]]));
  const first = p.sections[0], lines = first.text.split('\n');
  const styled = await read('title styles', 'b.docx', H.front([[T, { style: 'Title' }], [by, { style: 'Subtitle' }], [null]]));
  const left = await read('a line at the left', 'c.docx', H.front([[T, { center: true }], ['Second draft', {}], [null]]));
  const long = await read('forty words', 'd.docx', H.front([[Array(40).fill('word').join(' '), { center: true }], [null]]));
  return [
    first.name === 'Title Page' && first.titlePage ? null : `first ${J(first.name)} ${J(first.titlePage ?? false)}`,
    // SUPERSEDED (Fable, Dec 31, importing a draft as a new writer would: a title with "by" and her name under it is the app's own sheet, its places hers to type in). As it stood, verbatim:
    //> lines.at(-1) === `>< ${by}` && lines.indexOf(`>< ${T}`) === 2 && lines.length === 5 ? null : `lines ${J(lines)}`,
    J(lines) === J(['>> ', '', `>< ${T}`, '>< by', `>< ${H.AUTHOR}`]) ? null : `lines ${J(lines)}`,
    p.words === p.sections.reduce((n, s) => n + s.words, 0) + 4 ? null : `words ${p.words}`,   // (CHAPTER ONE and CHAPTER TWO are names she typed; "Title Page" is the app's)
    styled.sections[0].name === 'Title Page' && !styled.sections[0].text.includes('#') && styled.sections[0].text === first.text ? null : `styled ${J(styled.sections[0].name)} ${J(styled.sections[0].text)}`,
    left.sections[0].name === null && !left.sections[0].titlePage ? null : `left ${J(left.sections[0].name)}`,   // (two words: a short line, no prose to make the title a chapter)
    long.sections[0].name === null ? null : `forty ${J(long.sections[0].name)}`,
  ];
});
await check('H16', async () => { const p = await read('epubCover', 'The Salt Road.epub', H.epub()); return [p.behind.cover === true ? null : 'the cover is not said to stay behind', p.behind.pictures === 0 ? null : `${p.behind.pictures} pictures said to stay behind`]; });
await check('H17', async () => {
  // (Fable, Dec 27: the new Page's name starts as the title on her Title Page, else as the file's name; capitals that only say the file's name keep the file's letters)
  const T = 'The Salt Road', by = `by ${H.AUTHOR}`, mid = { center: true };
  const page = (rows) => H.front([...rows, [null]]);
  const called = async (file, rows) => (await read('name ' + file, file, page(rows))).title;
  const got = [
    await called('Draft 3 FINAL (2).docx', [[T, mid], [by, mid]]),
    await called('Draft.docx', [[by, mid], [T, mid]]),
    await called('Draft.docx', [['Harbor Books', mid], [T, { style: 'Title' }], [by, mid]]),
    await called('The Salt Road.docx', [[T.toUpperCase(), mid], [by, mid]]),
    await called('Draft.docx', [[T.toUpperCase(), mid], [by, mid]]),
    await called('Draft 3 FINAL (2).docx', [[T, mid], ['Second draft', {}]]),
  ];
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:10 am: a title typed all in capitals is offered as a title has its capitals). As it stood:
  //> const want = [T, T, T, T, T.toUpperCase(), 'Draft 3 FINAL (2)'];
  const want = [T, T, T, T, T, 'Draft 3 FINAL (2)'];
  return [J(got) === J(want) ? null : `names ${J(got)}`];
});
await check('H18', async () => {
  // (Fable, Dec 27, 3:10: "THE LOW WATER WALL" is offered as "The Low Water Wall"; one word and the letters of a name stay as typed)
  const mid = { center: true };
  const rows = [
    ['THE LOW WATER WALL', 'The Low Water Wall'], ['EXODUS', 'EXODUS'], ['NATO', 'NATO'], ['THE UFO FILES', 'The UFO Files'], ['TALES OF THE CITY', 'Tales of the City'],
    ['HENRY VIII', 'Henry VIII'], ['MR. AND MRS. SMITH', 'Mr. and Mrs. Smith'], ['DUNE: THE SEQUEL', 'Dune: The Sequel'], ["THE KING'S SPEECH", "The King's Speech"],
    ['THE 39TH STEP', 'The 39th Step'], ["O'BRIEN AT THE WELL-KNOWN WALL", "O'Brien at the Well-Known Wall"],
  ];
  const got = [];
  for (const [T] of rows) got.push((await read('capitals ' + T, 'Draft.docx', H.front([[T, mid], [`by ${H.AUTHOR}`, mid], [null]]))).title);
  const script = await read('capitals script', 'draft.fountain', new TextEncoder().encode('Title: THE LOW WATER WALL\nAuthor: R. Alder\n\nINT. HALL - DAY\n\nShe waits.\n'));
  return [
    J(got) === J(rows.map((r) => r[1])) ? null : `names ${J(got)}`,
    script.name === 'The Low Water Wall' && script.title?.title === 'THE LOW WATER WALL' ? null : `script ${J(script.name)} ${J(script.title?.title)}`,   // (her Title Page keeps her capitals)
  ];
});

await check('H19', async () => {
  // (Fable, Dec 31: a draft brought in as a new writer would. A break between scenes stood at the left, as three stars of text: it stands in the middle, as she typed it; Word's own Title, which stands at the left, was read as her address at the top of the sheet)
  const enc = (t) => new TextEncoder().encode(t), body = (mark) => `Chapter One\n\nThe ferry came in late, as it always did when the wind was wrong.\n\n${mark}\n\nNobody argued with her about a hull.\n\nChapter Two\n\nShe had her mother's hands, and the lamp was still lit.\n`;
  const out = []; for (const mark of ['* * *', '***', '---', '#']) { const p = await read(`a break ${mark}`, 'a.txt', enc(body(mark))), rows = p.sections[0].text.split('\n'); if (!rows.includes(`>< ${mark}`)) out.push(`${mark} gave ${J(rows)}`); }
  const alone = await read('a title alone', 'e.docx', H.front([['The Salt Road', { style: 'Title' }], [null]]));
  if (alone.sections[0].text !== '>< The Salt Road' || !alone.sections[0].titlePage) out.push(`title ${J(alone.sections[0].text)}`);
  return out.length ? out : [null];
});

const passed = NAMES.filter((n) => checks.get(n)).length;
// (Fable, Dec 25: the shape the suite reads, scripts/verdict-shapes.mjs)
console.log(`IMPORT-MOVING-HOUSE-UNIT VERIFY: ${passed === NAMES.length ? `PASS (${passed} checks)` : `FAIL - ${NAMES.length - passed}/${NAMES.length} failed`}`);
process.exit(passed === NAMES.length ? 0 : 1);
