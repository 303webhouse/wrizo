// EXPORT: IMPORT A DRAFT OPENS A FILE, WHAT IT WOULD MAKE (Fable's import-file-brief-dec24.md). The real store/importFile reader and planner, on the sample files Fable made
// (fixtures/import/, with expected.json beside them). No browser: the app reads a Word file with the browser's DOMParser, and here scripts/mini-xml.mjs stands in for it.
//   D1  story.docx: every Section by name, every line letter for letter (the title page kept as words)
//   D2  story.docx: its footnotes and endnotes in order; the tracked changes taken ("at last" in, "slowly" out)
//   D3  story.docx: the table, the picture, both lists (a count that starts at 3), the looks; only what this file has stays behind
//   D4  google-docs.docx: the same story from a file with w:b val="0" everywhere, notes numbered from 0, page breaks in runs
//   D5  scrivener.docx: chapters with no styles at all are Sections; typed list marks are lists
//   D6  word-habits.docx: words cut into runs, moved text once, kept and soft hyphens; the contents list and hidden words stay behind
//   D7  linked-picture.docx: the picture at an address is counted, and the words come
//   D8  a Word file Wrizo wrote comes back the same: title, Sections and their levels, every line of the Page's own text, notes, lists, a table
//   D9  a 150,000-word novel: 40 Sections and every word
//   D10 a file that is not a whole, readable Word file is refused with its own reason
//   D11 a 600 MB trap is refused quickly, whether the zip says the size or lies about it
//   D12 story.md: the same story from Markdown; with its picture opened beside it the Figure comes, alone the words come and the picture is counted
//   D13 story.txt: plain text with no blank lines, list marks typed: the chapters by their lines
//   D14 story.html (LibreOffice's web page): the same story, its notes, table, picture, lists and looks; header, footer, text box and comments stay behind
//   D15 the habits of Google Docs' and Word's web pages (classes, sibling lists, page breaks, notes, typed marks, tracked words), and a page that asks for things: nothing is asked, the words come
//   D16 story.rtf (LibreOffice's Rich Text): the same story, its tracked change taken, notes, table, picture, lists and looks; what stays behind
//   D17 Rich Text's own habits (code pages, Japanese, \uc, a list with no table, hidden and deleted words, a contents field, a linked picture), and a file cut short
//   D20 story.odt (OpenDocument): the same story, its tracked change taken, notes, table, picture, lists and looks; what stays behind
//   D21 OpenDocument's own habits (a captioned picture in a box, runs of spaces, tabs, line breaks, a contents list, a list that goes on, hidden words, a linked picture, a locked file, a spreadsheet)
//   D19 several files at once: the first draft is opened, its pictures go with it, and the rest are counted, never dropped without a word
//   D18 traps: a contents list whose headings link back is not notes; a footnote list's rule is no scene break; a floating picture in Rich Text comes; a nest without end is refused; 20,000 notes read at once
// Run: node scripts/harness/import-file-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';
import { parseHtml } from '../mini-html.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.resolve(HERE, '..', '..', 'src');
const FIX = path.join(HERE, 'fixtures', 'import');
const J = (v) => JSON.stringify(v);
const NAMES = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20', 'D21', 'D22', 'D23'];
const checks = new Map();
const ok = (name, pass, detail) => { checks.set(name, !!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const check = async (name, run) => { try { await run(); } catch (e) { ok(name, false, String((e && e.message) || e)); } };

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

let R, O_, P, M, F, N;
try {
  R = src('store/importFile/docx.ts'); O_ = src('store/importFile/open.ts'); P = src('store/importFile/plan.ts'); M = src('store/markRuns.ts'); F = src('store/figures.ts'); N = src('reorg/footnotes.ts');
} catch (e) {
  for (const n of NAMES) ok(n, false, `there is no file reader in ${SRC}: ${e.message}`);
  console.log(`VERDICT FAIL 0/${NAMES.length}`);
  process.exit(1);
}

const expected = JSON.parse(fs.readFileSync(path.join(FIX, 'expected.json'), 'utf8'));
// SUCCESSOR (Fable, Dec 27, 12:16 am: what stands centred before her first chapter is her Title Page). In these files that front, expected above as a first Section with no name, is one:
for (const f of ['story.docx', 'story.odt', 'story.rtf', 'story.html', 'google-docs.docx', 'scrivener.docx']) expected[f].sections[0] = { ...expected[f].sections[0], name: 'Title Page', titlePage: true };
const bytesOf = (name) => new Uint8Array(fs.readFileSync(path.join(FIX, name)));
const open = async (name, bytes) => { const read = await R.readDocx(bytes ?? bytesOf(name), { parse: parseXml }); return { read, plan: P.planImport(read, name) }; };

// ---- a Section's text as her eyes see it: the Page's own reading of its marks
const NOTE_REF = /(?<!\\)\[\^[\w-]+\]/g;
const seen = (s) => { const t = s.replace(NOTE_REF, ''); return M.removeMarkers(t, M.readMarks(t), M.readEscapes(t)); };
function looksIn(content, into) {
  const t = content.replace(NOTE_REF, '');
  const runs = M.readMarks(t);
  const cut = new Set(M.readEscapes(t));
  for (const r of runs) for (let k = 0; k < r.mark.length; k += 1) { cut.add(r.open + k); cut.add(r.close + k); }
  const kindsAt = (i) => runs.filter((r) => r.open + r.mark.length <= i && i < r.close).map((r) => r.kind);
  for (const [look, test] of [['bold', (k) => k.includes('bold') && !k.includes('italic')], ['italic', (k) => k.includes('italic') && !k.includes('bold')], ['boldItalic', (k) => k.includes('bold') && k.includes('italic')], ['underline', (k) => k.includes('underline')]]) {
    let run = '';
    for (let i = 0; i <= t.length; i += 1) {
      if (i < t.length && cut.has(i)) continue;
      if (i < t.length && test(kindsAt(i))) run += t[i]; else if (run) { into[look].push(run.trim()); run = ''; }
    }
  }
}
function view(section) {
  let text = section.text.replace(/\u0001(\d+)\u0001/g, (_, n) => `[PICTURE] ${seen(section.pictures[Number(n)].caption)}`);
  for (const f of [...F.readFigures(text)].reverse()) text = text.slice(0, f.start) + `[${f.kind === 'table' ? 'TABLE' : 'PICTURE'}] ${seen(f.caption)}` + text.slice(f.end);
  const out = { lines: [], notes: [], looks: { bold: [], italic: [], boldItalic: [], underline: [] }, bullets: 0, numbered: [] };
  for (const block of text.split(/\n{2,}/)) {
    let para = [];
    const flush = () => { if (para.length) out.lines.push(para.join('\n')); para = []; };
    const rows = block.split('\n');
    const counts = M.listNumbers(rows);
    rows.forEach((row, i) => {
      const note = /^\[\^([\w-]+)\]: (.*)$/.exec(row);
      if (note) { out.notes.push({ label: note[1], text: seen(note[2]) }); return; }
      const lead = M.readLead(row, { lists: true });
      const bullet = lead.tokens.some((t) => t.kind.startsWith('bullet')), number = lead.tokens.some((t) => t.kind === 'number');
      if (bullet) out.bullets += 1;
      if (number) out.numbered.push(counts[i]?.n ?? null);
      const content = row.slice(lead.length);
      looksIn(content, out.looks);
      if (bullet || number || lead.tokens.some((t) => t.kind === 'heading')) { flush(); out.lines.push(seen(content)); } else if (content.trim()) para.push(seen(content));
    });
    flush();
  }
  return out;
}
/** A plan's Sections against expected.json's, and everything its lines hold. */
function against(plan, want) {
  const got = plan.sections.map((s) => ({ name: s.name, ...view(s) }));
  const wantSections = want.sections.filter((w) => !(w.name === null && w.lines.length === 0));
  const wrong = [];
  if (got.length !== wantSections.length) wrong.push({ sections: got.map((g) => g.name), want: wantSections.map((w) => w.name) });
  wantSections.forEach((w, k) => {
    const g = got[k];
    if (!g) return;
    // SUCCESSOR (Fable, Dec 27): a Title Page is one only where one is expected, and its lines stand line on line
    if (!!plan.sections[k]?.titlePage !== !!w.titlePage) wrong.push({ section: g.name, titlePage: !!plan.sections[k]?.titlePage, want: !!w.titlePage });
    if (w.titlePage) g.lines = g.lines.flatMap((l) => l.split('\n')).filter(Boolean);
    const full = w.orName && g.name === w.orName, short = w.orName && g.name === w.name;
    if (!(w.orName ? full || short : g.name === w.name)) wrong.push({ name: g.name, want: w.orName ?? w.name });
    const lines = short ? [w.orName.slice(w.name.length + 2), ...w.lines] : w.lines;
    const at = lines.findIndex((l, i) => g.lines[i] !== l);
    if (at >= 0 || g.lines.length !== lines.length) wrong.push({ section: g.name, at: at < 0 ? lines.length : at, got: g.lines[at < 0 ? lines.length : at], want: lines[at < 0 ? lines.length : at], counts: [g.lines.length, lines.length] });
  });
  const all = (f) => got.flatMap(f);
  return { wrong, got, notes: all((g) => g.notes), looks: ['bold', 'italic', 'boldItalic', 'underline'].reduce((o, k) => ({ ...o, [k]: all((g) => g.looks[k]) }), {}), bullets: got.reduce((n, g) => n + g.bullets, 0), numbered: all((g) => g.numbered) };
}
const notesOf = (v) => ({ footnotes: v.notes.filter((n) => !n.label.startsWith('e')).map((n) => n.text), endnotes: v.notes.filter((n) => n.label.startsWith('e')).map((n) => n.text) });
const behindOf = (plan) => Object.fromEntries(Object.entries(plan.behind).filter(([k, v]) => v && k !== 'fonts'));
const BEHIND_KEY = { comments: 'comments', textBoxes: 'textBoxes', header: 'headers', footer: 'footers', hiddenText: 'hiddenText', contents: 'contents', linkedPictures: 'linkedPictures', pictures: 'pictures' };
const wantBehind = (want) => Object.fromEntries(Object.entries(want.behind ?? {}).map(([k, v]) => [BEHIND_KEY[k] ?? k, v]));
const sorted = (o) => J(Object.fromEntries(Object.entries(o).sort()));

await check('D1', async () => {
  const { plan } = await open('story.docx'), v = against(plan, expected['story.docx']);
  ok('D1', v.wrong.length === 0, v.wrong);
});
await check('D2', async () => {
  const { plan } = await open('story.docx'), want = expected['story.docx'], v = against(plan, want), n = notesOf(v), words = v.got.flatMap((g) => g.lines).join(' ');
  ok('D2', J(n.footnotes) === J(want.footnotes) && J(n.endnotes) === J(want.endnotes) && plan.tracked && words.includes('at last') && !words.includes('slowly'), { n, tracked: plan.tracked });
});
await check('D3', async () => {
  const { plan } = await open('story.docx'), want = expected['story.docx'], v = against(plan, want);
  const looks = Object.entries(want.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s)));
  const lists = v.bullets === want.lists.bullets && v.numbered.length === want.lists.numbered && v.numbered[0] === want.lists.numberedStartsAt;
  // signed out she cannot keep a picture: it is counted as staying behind, and its caption still comes as words
  const out = P.planImport((await open('story.docx')).read, 'story.docx', { keepPictures: false });
  const said = out.sections.flatMap((s) => view(s).lines).join('\n'), had = plan.sections.flatMap((s) => s.pictures).flatMap((p) => p.caption ? [p.caption] : []);
  const unkept = out.pictures === 0 && out.behind.pictures === plan.behind.pictures + plan.pictures && had.length > 0 && had.every((c) => said.includes(seen(c))) && !out.sections.some((s) => /\u0001/.test(s.text));
  ok('D3', unkept && plan.tables === want.tables && plan.pictures === want.pictures && lists && looks && sorted(behindOf(plan)) === sorted(wantBehind(want)),
    { tables: plan.tables, pictures: plan.pictures, bullets: v.bullets, numbered: v.numbered, looks: v.looks, behind: plan.behind, out: [out.pictures, out.behind.pictures, had] });
});
for (const [id, name] of [['D4', 'google-docs.docx'], ['D5', 'scrivener.docx']]) {
  await check(id, async () => {
    const { plan } = await open(name), want = expected[name], v = against(plan, want), n = notesOf(v);
    const rest = J([...n.footnotes, ...n.endnotes].sort()) === J([...(want.footnotes ?? []), ...(want.endnotes ?? [])].sort())
      && (!want.lists || (v.bullets === want.lists.bullets && v.numbered.length === want.lists.numbered && v.numbered[0] === want.lists.numberedStartsAt))
      && (!want.styles || Object.entries(want.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s))))
      && plan.tables === (want.tables ?? 1) && plan.pictures === (want.pictures ?? 1);
    ok(id, v.wrong.length === 0 && rest, { wrong: v.wrong, notes: n, bullets: v.bullets, numbered: v.numbered, looks: v.looks, tables: plan.tables, pictures: plan.pictures });
  });
}
for (const [id, name] of [['D6', 'word-habits.docx'], ['D7', 'linked-picture.docx']]) {
  await check(id, async () => {
    const { plan } = await open(name), want = expected[name], v = against(plan, want);
    ok(id, v.wrong.length === 0 && sorted(behindOf(plan)) === sorted(wantBehind(want)), { wrong: v.wrong, behind: plan.behind });
  });
}

await check('D8', async () => {
  const W = src('store/proseDocx.ts'), T = src('reorg/publishingText.ts'), O = src('store/figureOut.ts');
  const n = (k, o) => M.numberToken(k, o);
  const table = F.makeTable(['Tide', 'Hour'], [['High', '6'], ['Low', '**12**']], 'The tides', [['note', 'Read from the wall.']]);
  const one = ['The **bold** word, the *italic* one, the __under__ one, the ~~struck~~ one, 2^nd^ and H~2~O; \\*not\\* marks, a \\[square\\].',
    '## A heading of hers', '>< Centred words.', '>> Set to the right.', '> A quoted line\n> and its second line.', '>| A block of its own.', 'A line\nand a soft break.',
    '- one\n- two\n\t- two, inside\n- three', `${n('decimal-dot', { start: 3 })}third\n${n('decimal-dot')}fourth\n\t${n('decimal-dot')}inside\n${n('decimal-dot')}fifth`, '# A great heading inside',
    'A claim.[^1] And another.[^e1]', table, 'After the table.', '[^1]: The footnote.\n[^e1]: The endnote, *leaning*.'].join('\n\n');
  const parts = [['a', 'Chapter One: The Quay', 0, one], ['b', 'Low Water', 1, 'The second Section, with "quotes" and an — a dash.'], ['c', '', 0, 'A Section with no name.\n\nIts second line: \\* \\* \\* and 潮汐表 🌊.']];   // as the Page stores what she types: a * is escaped
  const counters = { figure: 0, table: 0 };
  const made = parts.map(([id, name, level, text]) => {
    const nb = N.readNotes(text);
    const body = N.writeMarkers(nb.body, nb.notes.map((x) => x.label), T.noteMarker);
    const lifted = O.liftFigures(body, 'APA', counters, { picture: 'Picture', missing: 'This picture isn’t on this device.' });
    return { id, name, level, md: lifted.text, txt: lifted.text, src: lifted.text, html: '', notes: nb.notes.map((x) => ({ label: x.label, endnote: x.endnote, md: x.text, txt: x.text, html: x.text })), ...(lifted.figures.length ? { figures: lifted.figures } : {}) };
  });
  const { plan } = await open('wrizo.docx', new Uint8Array(W.proseDocx('The Tide Table', made, null)));
  const got = plan.sections.map((s) => [s.name, s.level, s.text]), want = parts.map(([, name, level, text]) => [name || null, level, text]);
  const at = want.findIndex((w, k) => J(got[k]) !== J(w));
  const where = at >= 0 && got[at] ? [...want[at][2]].findIndex((c, i) => got[at][2][i] !== c) : -1;
  ok('D8', plan.title === 'The Tide Table' && got.length === want.length && at < 0,
    { title: plan.title, sections: got.map((g) => [g[0], g[1]]), at, got: got[at]?.[2]?.slice(Math.max(0, where - 60), where + 60), want: want[at]?.[2]?.slice(Math.max(0, where - 60), where + 60) });
});

// D22 lists of different marks nested in each other come back through the app's own Word writer as one run of lines, no blank line put between them (the writer makes one Word list of each mark)
await check('D22', async () => {
  const W = src('store/proseDocx.ts');
  const n = (k, o) => M.numberToken(k, o);
  const texts = ['- top\n\t#. a number under a bullet\n- after', `${n('decimal-dot')}first\n\t${n('decimal-dot')}inner\n${n('decimal-dot')}second`, '- one\n- two\n\t-+ two, inside\n\t-+ two, again\n- three', '- a lamp\n\t-= its glass\n\t\t-_ its crack\n- her coat', `${n('decimal-dot')}first\n\t- under the first\n${n('decimal-dot', { start: 2 })}second`, 'Words.\n\n- alone\n\n-+ another list after a gap'];
  const made = texts.map((text, k) => ({ id: `n${k}`, name: `Part ${k + 1}`, level: 0, md: text, txt: text, src: text, html: '', notes: [] }));
  const { plan } = await open('wrizo.docx', new Uint8Array(W.proseDocx('Lists', made, null)));
  const got = plan.sections.map((s) => s.text);
  ok('D22', J(got) === J(texts), { got, want: texts });
});

// D23 a picture's caption and note come back as she wrote them from the app's own Word file, whatever stop the guide set after them
await check('D23', async () => {
  const W = src('store/proseDocx.ts'), O = src('store/figureOut.ts');
  const wrong = [];
  const jpeg = bytesOf('harbor.png');
  const pictures = [['The harbor from the hill', ''], ['The lamp is lit.', ''], ['Who comes?', 'Seen from the wall'], ['The quay', 'Low water'], ['', 'Only a note']];
  for (const guide of ['None', 'Chicago', 'MLA', 'APA', 'AP']) {
    const text = pictures.map(([c, n]) => F.makePicture('a'.repeat(32), 300, 200, c, n ? [['note', n]] : [])).join('\n\nAnd then.\n\n');
    const lifted = O.liftFigures(text, guide, { figure: 0, table: 0 }, { picture: 'Picture', missing: 'This picture isn’t on this device.' });
    const figures = lifted.figures.map((f) => ({ ...f, art: { jpeg, pw: 300, ph: 200, part: 1, alt: f.alt } }));
    const { plan } = await open('wrizo.docx', new Uint8Array(W.proseDocx('Pictures', [{ id: 'a', name: 'Part', level: 0, md: lifted.text, txt: lifted.text, src: lifted.text, html: '', notes: [], figures }], null)));
    const got = plan.sections.flatMap((s) => s.pictures.map((p) => [p.caption, p.note]));
    // a picture with no caption of hers has only the guide's own words to give back, and none of hers is made of them
    for (const [k, [caption, note]] of pictures.entries()) {
      if (!caption) continue;
      // AP sets no stop between a caption and its note: where hers has none of its own either, the two cannot be told apart, and every word stays in the caption
      const want = guide === 'AP' && note && !/[.?!]$/.test(caption) ? [`${caption} ${note}`, ''] : [caption, note];
      if (J(got[k]) !== J(want)) wrong.push([guide, want, got[k]]);
    }
  }
  ok('D23', wrong.length === 0, { wrong });
});

await check('D9', async () => {
  const want = expected['novel-150000-words.docx'];
  const t0 = performance.now(), { plan } = await open('novel-150000-words.docx'), ms = performance.now() - t0;
  console.log(`     the novel: ${Math.round(ms)} ms, ${plan.sections.length} Sections, ${plan.words} words`);
  ok('D9', plan.sections.length === want.sections && plan.words === want.words, { sections: plan.sections.length, words: plan.words, names: plan.sections.slice(0, 3).map((s) => s.name) });
});

const whyOf = async (name, bytes) => { try { await open(name, bytes); return 'made'; } catch (e) { return e && e.why ? e.why : `threw ${String((e && e.message) || e)}`; } };
await check('D10', async () => {
  const KEY = { 'There are no words in this file.': 'importNoWords', 'This file is not whole.': 'importNotWhole', 'This is not a Word file.': 'importNotWord', 'This file is locked with a password.': 'importLocked', 'This is an old kind of Word file. Open it in Word and save it as .docx.': 'importOldWord' };
  const got = {}, wrong = [];
  for (const [name, line] of Object.entries(expected.refused)) {
    if (!fs.existsSync(path.join(FIX, name))) continue;   // the 600 MB trap is made in D11, never kept
    got[name] = await whyOf(name);
    if (KEY[line] ? got[name] !== KEY[line] : !String(got[name]).startsWith('import')) wrong.push([name, got[name], line]);
  }
  ok('D10', wrong.length === 0 && Object.keys(got).length === 6, { got, wrong });
});

// a zip made here, in pieces, so the 600 MB never stands in memory or on the PC
async function trap(sizeSaid) {
  const deflate = zlib.createDeflateRaw({ level: 9 }), out = [];
  deflate.on('data', (d) => out.push(d));
  const done = new Promise((r) => deflate.on('end', r));
  const head = Buffer.from('<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t xml:space="preserve">'), piece = Buffer.alloc(1 << 20, 32);
  let size = head.length;
  deflate.write(head);
  for (let i = 0; i < 600; i += 1) { if (!deflate.write(piece)) await new Promise((r) => deflate.once('drain', r)); size += piece.length; }
  const tail = Buffer.from('</w:t></w:r></w:p></w:body></w:document>');
  size += tail.length; deflate.end(tail); await done;
  const data = Buffer.concat(out), name = Buffer.from('word/document.xml'), said = sizeSaid ?? size;
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(said, 22); local.writeUInt16LE(name.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(said, 24); cen.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  return new Uint8Array(Buffer.concat([local, name, data, cen, name, end]));
}
await check('D11', async () => {
  const got = [];
  for (const said of [undefined, 1000]) {
    const bytes = await trap(said);
    const t0 = performance.now(), why = await whyOf('trap.docx', bytes), ms = Math.round(performance.now() - t0);
    got.push({ says: said ?? 'the truth', size: bytes.length, why, ms });
  }
  console.log('     the trap: ' + J(got));
  ok('D11', got.every((g) => String(g.why).startsWith('import') && g.ms < 8000), got);
});

const openAny = async (name, beside) => { const read = await O_.readDraft(name, bytesOf(name), { parse: parseXml, beside }); return P.planImport(read, name); };
await check('D12', async () => {
  const want = expected['story.md'], both = await openAny('story.md', new Map([['harbor.png', bytesOf('harbor.png')]])), v = against(both, want), n = notesOf(v);
  const rest = J([...n.footnotes, ...n.endnotes].sort()) === J([...want.footnotes, ...want.endnotes].sort()) && v.bullets === want.lists.bullets && v.numbered.length === want.lists.numbered && v.numbered[0] === want.lists.numberedStartsAt
    && Object.entries(want.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s))) && both.tables === want.tables && both.pictures === want.pictures && J(behindOf(both)) === '{}';
  const alone = await openAny('story.md'), words = alone.sections.flatMap((s) => view(s).lines);
  const only = alone.pictures === 0 && alone.behind.pictures === 1 && words.includes('Figure 1. The harbor from the hill');
  ok('D12', v.wrong.length === 0 && rest && only, { wrong: v.wrong, notes: n, bullets: v.bullets, numbered: v.numbered, looks: v.looks, behind: both.behind, alone: [alone.pictures, alone.behind.pictures] });
});
await check('D13', async () => {
  const plan = await openAny('story.txt'), names = plan.sections.map((s) => s.name), words = plan.sections.flatMap((s) => view(s).lines).join('\n');
  ok('D13', J(names) === J(expected['story.txt'].sections) && words.includes('slowly') && words.includes('Monday'), { names, start: words.slice(0, 300) });
});

const webPage = async (name, bytes) => P.planImport(await O_.readDraft(name, bytes ?? bytesOf(name), { parse: parseXml, parseHtml }), name);
await check('D14', async () => {
  // LibreOffice's web page keeps a deleted word with no mark at all, so no reader can take "slowly" out: the line stands as the file has it
  const want = J(expected['story.html']).replace('at last she wrote it down.', 'at last slowly she wrote it down.'), plan = await webPage('story.html'), v = against(plan, JSON.parse(want)), n = notesOf(v);
  const w = expected['story.html'];
  const notes = J(n.footnotes) === J(w.footnotes) && J(n.endnotes) === J(w.endnotes);
  const lists = v.bullets === w.lists.bullets && v.numbered.length === w.lists.numbered && v.numbered[0] === w.lists.numberedStartsAt;
  const looks = Object.entries(w.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s))) && !v.looks.bold.includes('What She Kept');
  const pics = plan.sections.flatMap((s) => s.pictures), pic = pics[0];
  const picture = pics.length === 1 && pic.type === 'image/png' && pic.w === 302 && pic.h === 189 && pic.data.length > 1000 && pic.alt === '';
  const behind = sorted(behindOf(plan)) === sorted({ comments: 2, footers: 1, headers: 1, textBoxes: 1 });
  ok('D14', v.wrong.length === 0 && notes && lists && looks && plan.tables === w.tables && picture && behind, { wrong: v.wrong, notes: n, bullets: v.bullets, numbered: v.numbered, looks: v.looks, pics: pics.map((p) => [p.type, p.w, p.h, p.alt]), tables: plan.tables, behind: plan.behind });
});
await check('D15', async () => {
  const google = `<html><head><meta charset="utf-8"><style type="text/css">.c1{font-weight:700}.c2{font-style:italic}.c3{text-align:center}.c0{color:#000000}</style></head><body class="c0">
<p class="c3 title"><span class="c1">The Tide Table</span></p><hr style="page-break-before:always;display:none;"><h1 id="h.a"><span>Chapter One</span></h1>
<p><span>The boats came </span><span class="c2">one by one</span><span>.</span><sup><a href="#ftnt1" id="ftnt_ref1">[1]</a></sup><sup><a href="#cmnt1" id="cmnt_ref1">[a]</a></sup></p>
<ul class="lst-kix_a-0 start"><li><span>a lamp</span></li></ul><ul class="lst-kix_a-1 start"><li><span>its key</span></li></ul><ol class="lst-kix_b-0 start" start="3"><li><span>Bring the lamp.</span></li></ol>
<hr style="page-break-before:always;display:none;"><p><span>Epilogue</span></p><p><span>The end.</span></p>
<div><p><a href="#ftnt_ref1" id="ftnt1">[1]</a><span>&nbsp;He says so himself.</span></p></div><div><p><a href="#cmnt_ref1" id="cmnt1">[a]</a><span>Is it?</span></p></div></body></html>`;
  const word = `<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta http-equiv=Content-Type content="text/html; charset=windows-1252"><meta name=Generator content="Microsoft Word 15">
<style><!-- p.MsoNormal {margin:0in} --></style></head><body lang=EN-US><div class=WordSection1>
<h1>Chapter One</h1><p class=MsoNormal>Caf\u00e9 by the water.<a style='mso-footnote-id:ftn1' href="#_ftn1" name="_ftnref1" title=""><span class=MsoFootnoteReference><![if !supportFootnotes]>[1]<![endif]></span></a><o:p></o:p></p>
<p class=MsoListParagraphCxSpFirst style='text-indent:-18.0pt;mso-list:l0 level1 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>&middot;<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp; </span></span><![endif]>a lamp<o:p></o:p></p>
<p class=MsoListParagraphCxSpLast style='margin-left:1.0in;text-indent:-18.0pt;mso-list:l0 level2 lfo1'><![if !supportLists]><span style='mso-list:Ignore'>o<span>&nbsp;&nbsp;</span></span><![endif]>its key<o:p></o:p></p>
<p class=MsoNormal><o:p>&nbsp;</o:p></p><span style='font-size:11pt'><br clear=all style='mso-special-character:line-break;page-break-before:always'></span>
<p class=MsoNormal>Chapter Two</p><p class=MsoNormal>They <span class=msoDel><del cite="mailto:x" datetime="2026-12-01T10:00">never </del></span><span class=msoIns><ins cite="mailto:x" datetime="2026-12-01T10:00">always </ins></span>came.</p></div>
<div style='mso-element:footnote-list'><![if !supportFootnotes]><br clear=all><hr align=left size=1 width="33%"><![endif]><div style='mso-element:footnote' id=ftn1><p class=MsoFootnoteText><a href="#_ftnref1" name="_ftn1" title=""><span class=MsoFootnoteReference>[1]</span></a> It is.<o:p></o:p></p></div></div></body></html>`;
  const asks = `<html><head><script>var gone = 'not words';</script><link rel="stylesheet" href="https://example.com/a.css"></head><body onload="x()"><p onclick="y()">Words <img src="https://example.com/p.png" alt=""> stay.</p><iframe src="https://example.com/"></iframe><p style="display:none">unseen</p></body></html>`;
  // SUPERSEDED (Fable, Dec 27: the centred title at the head of the Google page is her Title Page). As it stood:
  //> const g = await webPage('g.html', new TextEncoder().encode(google)), gv = against(g, { sections: [{ name: null, lines: ['The Tide Table'] }, { name: 'Chapter One', lines: ['The boats came one by one.', 'a lamp', 'its key', 'Bring the lamp.'] }, { name: 'Epilogue', lines: ['The end.'] }] });
  const g = await webPage('g.html', new TextEncoder().encode(google)), gv = against(g, { sections: [{ name: 'Title Page', titlePage: true, lines: ['The Tide Table'] }, { name: 'Chapter One', lines: ['The boats came one by one.', 'a lamp', 'its key', 'Bring the lamp.'] }, { name: 'Epilogue', lines: ['The end.'] }] });
  const gText = g.sections.map((s) => s.text).join('\n');
  // SUPERSEDED (Fable, Dec 27: her Title Page comes in as she typed it, centred lines, not a heading). As it stood:
  //> const gOk = gv.wrong.length === 0 && J(notesOf(gv)) === J({ footnotes: ['He says so himself.'], endnotes: [] }) && gv.looks.italic.includes('one by one') && gv.looks.bold.includes('The Tide Table')
  //>   && gv.bullets === 2 && gv.numbered[0] === 3 && /\n\t-\+? its key/.test(gText) && /^(># |>< # |# >< )/.test(g.sections[0].text) && sorted(behindOf(g)) === sorted({ comments: 1 });
  const gOk = gv.wrong.length === 0 && J(notesOf(gv)) === J({ footnotes: ['He says so himself.'], endnotes: [] }) && gv.looks.italic.includes('one by one') && gv.looks.bold.includes('The Tide Table')
    && gv.bullets === 2 && gv.numbered[0] === 3 && /\n\t-\+? its key/.test(gText) && /^>< /.test(g.sections[0].text) && !/(^|\n)(>< )?# /.test(g.sections[0].text) && sorted(behindOf(g)) === sorted({ comments: 1 });
  const w = await webPage('w.html', new Uint8Array(Buffer.from(word, 'latin1'))), wv = against(w, { sections: [{ name: 'Chapter One', lines: ['Café by the water.', 'a lamp', 'its key'] }, { name: 'Chapter Two', lines: ['They always came.'] }] });
  const wOk = wv.wrong.length === 0 && J(notesOf(wv)) === J({ footnotes: ['It is.'], endnotes: [] }) && wv.bullets === 2 && w.tracked === true && J(behindOf(w)) === '{}';
  const a = await webPage('a.html', new TextEncoder().encode(asks)), av = against(a, { sections: [{ name: null, lines: ['Words stay.'] }] });
  const aOk = av.wrong.length === 0 && sorted(behindOf(a)) === sorted({ hiddenText: 1, linkedPictures: 1, objects: 1 }) && !a.sections[0].text.includes('not words');
  ok('D15', gOk && wOk && aOk, { google: [gOk, gv.wrong, g.sections.map((s) => s.text), notesOf(gv), g.behind], word: [wOk, wv.wrong, w.sections.map((s) => s.text), notesOf(wv), w.behind], asks: [aOk, av.wrong, a.behind] });
});

await check('D16', async () => {
  const w = expected['story.rtf'], plan = await webPage('story.rtf'), v = against(plan, w), n = notesOf(v), words = v.got.flatMap((g) => g.lines).join(' ');
  const notes = J(n.footnotes) === J(w.footnotes) && J(n.endnotes) === J(w.endnotes);
  const lists = v.bullets === w.lists.bullets && v.numbered.length === w.lists.numbered && v.numbered[0] === w.lists.numberedStartsAt;
  const looks = Object.entries(w.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s))) && !v.looks.bold.includes('What She Kept');
  const pics = plan.sections.flatMap((s) => s.pictures), pic = pics[0];
  const picture = pics.length === 1 && pic.type === 'image/png' && pic.w > 280 && pic.w < 320 && pic.h > 170 && pic.h < 200 && pic.data.length > 1000;
  ok('D16', v.wrong.length === 0 && notes && lists && looks && plan.tables === w.tables && picture && plan.tracked === true && !words.includes('slowly') && sorted(behindOf(plan)) === sorted(wantBehind(w)),
    { wrong: v.wrong, notes: n, bullets: v.bullets, numbered: v.numbered, looks: v.looks, pics: pics.map((p) => [p.type, p.w, p.h]), tables: plan.tables, tracked: plan.tracked, behind: plan.behind });
});
await check('D17', async () => {
  const bytes = (s) => new Uint8Array(Buffer.from(s, 'latin1'));
  const file = `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fcharset0 Times New Roman;}{\\f1\\fcharset128 MS Mincho;}}
{\\stylesheet{\\s0 Normal;}{\\s1\\b\\fs32 heading 1;}{\\*\\cs10 Default Paragraph Font;}}
\\pard\\plain\\s1{Chapter One}\\par
\\pard\\plain\\f0 Caf\\'e9 and {\\f1 \\'82\\'a0\\'82\\'a2} and {\\uc2\\u8212 --}done {\\v unseen }{\\deleted gone }\\{braces\\}\\line again.\\par
\\pard{\\pntext\\'b7\\tab}{\\*\\pn\\pnlvlblt{\\pntxtb\\'b7}}\\fi-360\\li720 a lamp\\par
\\pard{\\pntext 2.\\tab}\\fi-360\\li720 the second thing\\par
\\pard{\\field{\\*\\fldinst TOC \\\\o "1-3"}{\\fldrslt Chapter One\\tab 1\\par}}\\par
\\pard{\\field{\\*\\fldinst INCLUDEPICTURE "http://example.com/p.png" \\\\d}{\\fldrslt{\\pict\\pngblip 00}}}After the picture.\\par
\\pard\\page Chapter Two\\par
\\pard\\qc {\\field{\\*\\fldinst HYPERLINK "http://example.com/"}{\\fldrslt a link}}.\\par
}`;
  const plan = await webPage('w.rtf', bytes(file)), v = against(plan, { sections: [{ name: 'Chapter One', lines: ['Café and あい and —done {braces}\nagain.', 'a lamp', 'the second thing', 'After the picture.'] }, { name: 'Chapter Two', lines: ['a link.'] }] });
  const habits = v.wrong.length === 0 && v.bullets === 1 && v.numbered[0] === 2 && plan.tracked === true && sorted(behindOf(plan)) === sorted({ contents: 1, hiddenText: 1, linkedPictures: 1 });
  let cut = null;
  try { await webPage('cut.rtf', bytes(file.slice(0, 300))); } catch (e) { cut = e.why ?? e.message; }
  const doc = await webPage('old.doc', bytes(file));   // Word names some Rich Text .doc
  ok('D17', habits && cut === 'importNotWhole' && doc.sections.length === plan.sections.length, { wrong: v.wrong, bullets: v.bullets, numbered: v.numbered, tracked: plan.tracked, behind: plan.behind, cut, doc: doc.sections.length, text: plan.sections.map((s) => s.text) });
});

await check('D18', async () => {
  const toc = `<html><body><p><a id="toc1" href="#s1">Chapter One</a></p><p><a id="toc2" href="#s2">Chapter Two</a></p><div id="s1"><h1><a href="#toc1">Chapter One</a></h1><p>The first words.</p></div><div id="s2"><h1><a href="#toc2">Chapter Two</a></h1><p>The second words.</p></div></body></html>`;
  const md = `<html><body><p>A claim.<sup><a href="#fn1" id="fnref1">1</a></sup></p><section class="footnotes" role="doc-endnotes"><hr><ol><li id="fn1"><p>Its note.&#160;<a href="#fnref1" class="footnote-back">&#8617;</a></p></li></ol></section></body></html>`;
  const t = await webPage('t.html', new TextEncoder().encode(toc)), tv = against(t, { sections: [{ name: null, lines: ['Chapter One', 'Chapter Two'] }, { name: 'Chapter One', lines: ['The first words.'] }, { name: 'Chapter Two', lines: ['The second words.'] }] });
  const m = await webPage('m.html', new TextEncoder().encode(md)), mv = against(m, { sections: [{ name: null, lines: ['A claim.'] }] });
  const enc = (s) => new Uint8Array(Buffer.from(s, 'latin1'));
  let deep = null;
  try { await webPage('deep.rtf', enc(`{\\rtf1 ${'{'.repeat(2000000)}`)); } catch (e) { deep = e.why ?? e.message; }
  // Word keeps a floating picture inside a shape's properties, with a drawing of it beside for older programs
  const hex = Buffer.from(bytesOf('harbor.png')).toString('hex');
  const float = `{\\rtf1\\ansi{\\shp{\\*\\shpinst\\shpleft0{\\sp{\\sn shapeType}{\\sv 75}}{\\sp{\\sn pib}{\\sv {\\pict\\pngblip\\picwgoal4500\\pichgoal3000 ${hex}}}}}{\\shprslt{\\pict\\wmetafile8 0100}}}Words beside it.\\par}`;
  const f = await webPage('float.rtf', enc(float));
  const floating = f.pictures === 1 && f.behind.pictures === 0 && f.behind.textBoxes === 0 && f.sections.flatMap((s) => view(s).lines).join('|').includes('Words beside it.');
  const many = `{\\rtf1\\ansi ${'word{\\footnote\\chftn A note.}\\par\n'.repeat(20000)}}`;
  const t0 = performance.now(), n = await webPage('many.rtf', enc(many)), ms = performance.now() - t0;
  ok('D18', floating && tv.wrong.length === 0 && notesOf(tv).footnotes.length === 0 && mv.wrong.length === 0 && J(notesOf(mv)) === J({ footnotes: ['Its note.'], endnotes: [] }) && deep === 'importUnread' && n.notes === 20000 && ms < 8000,
    { float: [f.pictures, f.behind.pictures, f.behind.textBoxes], toc: [tv.wrong, notesOf(tv)], md: [mv.wrong, notesOf(mv), m.sections.map((s) => s.text)], deep, notes: n.notes, ms: Math.round(ms) });
});

await check('D19', async () => {
  const of = (...names) => { const s = O_.sortFiles(names.map((name) => ({ name }))); return [s.draft?.name ?? null, s.pictures.map((p) => p.name), s.more]; };
  const many = of('harbor.png', 'one.md', 'two.docx', 'three.txt', 'notes.pdf'), one = of('one.md', 'harbor.png'), none = of('harbor.png');
  ok('D19', J(many) === J(['one.md', ['harbor.png'], 3]) && J(one) === J(['one.md', ['harbor.png'], 0]) && J(none) === J([null, ['harbor.png'], 0]), { many, one, none });
});

const odtWhy = async (name, bytes) => { try { await webPage(name, bytes); return 'made'; } catch (e) { return e && e.why ? e.why : 'threw ' + String((e && e.message) || e); } };
await check('D20', async () => {
  const w = expected['story.odt'], plan = await webPage('story.odt'), v = against(plan, w), n = notesOf(v), words = v.got.flatMap((g) => g.lines).join(' ');
  const notes = J(n.footnotes) === J(w.footnotes) && J(n.endnotes) === J(w.endnotes);
  const lists = v.bullets === w.lists.bullets && v.numbered.length === w.lists.numbered && v.numbered[0] === w.lists.numberedStartsAt;
  const looks = Object.entries(w.styles).every(([k, list]) => list.every((s) => v.looks[k].includes(s))) && !v.looks.bold.includes('What She Kept') && !v.looks.italic.includes('The hours of the harbor');
  const pics = plan.sections.flatMap((s) => s.pictures), pic = pics[0];
  const picture = pics.length === 1 && pic.type === 'image/png' && pic.w > 280 && pic.w < 320 && pic.h > 170 && pic.h < 200 && pic.data.length > 1000;
  ok('D20', v.wrong.length === 0 && notes && lists && looks && plan.tables === w.tables && picture && plan.tracked === true && !words.includes('slowly') && sorted(behindOf(plan)) === sorted(wantBehind(w)),
    { wrong: v.wrong, notes: n, bullets: v.bullets, numbered: v.numbered, looks: v.looks, pics: pics.map((p) => [p.type, p.w, p.h]), tables: plan.tables, tracked: plan.tracked, behind: plan.behind });
});
/** A zip of stored parts, made here (the reader checks no sum). */
function zipOf(files) {
  const locals = [], cens = [];
  let at = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = Buffer.from(content), n = Buffer.from(name);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(n.length, 28); cen.writeUInt32LE(at, 42);
    locals.push(local, n, data); cens.push(cen, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(cens), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...locals, dir, end]));
}
const ODF = ['office', 'style', 'text', 'table', 'draw'].map((n) => `xmlns:${n}="urn:oasis:names:tc:opendocument:xmlns:${n === 'draw' ? 'drawing' : n}:1.0"`).join(' ')
  + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink"';
const odtOf = (body, auto = '', named = '', extra = {}) => zipOf({
  mimetype: 'application/vnd.oasis.opendocument.text',
  'content.xml': `<?xml version="1.0"?><office:document-content ${ODF}><office:automatic-styles>${auto}</office:automatic-styles><office:body><office:text>${body}</office:text></office:body></office:document-content>`,
  'styles.xml': `<?xml version="1.0"?><office:document-styles ${ODF}><office:styles><style:style style:name="Standard" style:family="paragraph"/>${named}</office:styles></office:document-styles>`,
  ...extra,
});
await check('D21', async () => {
  const auto = '<style:style style:name="P1" style:family="paragraph" style:parent-style-name="Heading_20_1"><style:paragraph-properties fo:break-before="page"/></style:style>'
    + '<style:style style:name="T1" style:family="text"><style:text-properties text:display="none"/></style:style>'
    + '<style:style style:name="T2" style:family="text"><style:text-properties style:text-position="super 58%"/></style:style>'
    + '<text:list-style style:name="L1"><text:list-level-style-number text:level="1" style:num-format="1" style:num-suffix=")"/><text:list-level-style-number text:level="2" style:num-format="a" style:num-suffix="."/></text:list-style>';
  const named = '<style:style style:name="Heading_20_1" style:display-name="Heading 1" style:family="paragraph"><style:text-properties fo:font-weight="bold"/></style:style>'
    + '<style:style style:name="Caption" style:family="paragraph"><style:text-properties fo:font-style="italic"/></style:style><style:style style:name="Illustration" style:family="paragraph" style:parent-style-name="Caption"/>'
    + '<style:style style:name="Quotations" style:family="paragraph"><style:text-properties fo:font-style="italic"/></style:style>';
  const item = (t) => `<text:list-item><text:p>${t}</text:p></text:list-item>`;
  const body = '<text:table-of-content><text:index-body><text:p>Chapter One ...... 1</text:p></text:index-body></text:table-of-content>'
    + '<text:h text:style-name="P1" text:outline-level="1">Chapter One</text:h>'
    + '<text:p>Spaces<text:s text:c="3"/>and<text:tab/>a tab,<text:line-break/>a new\n      line.<text:span text:style-name="T1"> secret words</text:span> Done 2<text:span text:style-name="T2">nd</text:span>.</text:p>'
    + '<text:p text:style-name="Quotations">A quoted line.</text:p>'
    + `<text:list text:style-name="L1" xml:id="list1">${item('first')}<text:list-item><text:p>second</text:p><text:list>${item('inner')}</text:list></text:list-item></text:list>`
    + '<text:p>Between.</text:p>'
    + `<text:list text:style-name="L1" text:continue-list="list1">${item('third')}</text:list>`
    + '<text:p><draw:frame svg:width="2in" svg:height="1in"><draw:text-box><text:p text:style-name="Illustration"><draw:frame svg:width="5.08cm" svg:height="2.54cm"><draw:image xlink:href="Pictures/p.png"/><svg:title>A lamp</svg:title></draw:frame>Illustration <text:sequence>1</text:sequence>: The lamp</text:p></draw:text-box></draw:frame></text:p>'
    + '<text:p>Linked:<draw:frame><draw:image xlink:href="https://example.com/x.png"/></draw:frame><draw:frame><draw:object xlink:href="./Object 1"/></draw:frame><office:annotation><text:p>a comment</text:p></office:annotation></text:p>';
  const png = bytesOf('harbor.png');
  const made = await webPage('habits.odt', odtOf(body, auto, named, { 'Pictures/p.png': png }));
  const v = against(made, { sections: [{ name: 'Chapter One', lines: ['Spaces   and\ta tab,\na new line. Done 2nd.', 'A quoted line.', 'first', 'second', 'inner', 'Between.', 'third', '[PICTURE] The lamp', 'Linked:'] }] });
  const text = made.sections[0]?.text ?? '';
  const habits = v.wrong.length === 0 && J(v.numbered) === J([1, 2, 1, 3]) && /\^nd\^/.test(text) && /> \*A quoted line\.\*/.test(text) && made.pictures === 1
    && sorted(behindOf(made)) === sorted({ contents: 1, hiddenText: 1, linkedPictures: 1, objects: 1, comments: 1 }) && made.sections[0].pictures[0]?.w === 192 && made.sections[0].pictures[0]?.alt === 'A lamp';
  const locked = await odtWhy('locked.odt', odtOf('<text:p>x</text:p>', '', '', { 'META-INF/manifest.xml': '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="content.xml"><manifest:encryption-data/></manifest:file-entry></manifest:manifest>' }));
  const sheet = await odtWhy('sheet.odt', zipOf({ mimetype: 'application/vnd.oasis.opendocument.spreadsheet', 'content.xml': '<a/>' }));
  const bare = await odtWhy('bare.odt', odtOf('<text:p> </text:p>'));
  ok('D21', habits && locked === 'importLocked' && sheet === 'importUnread' && bare === 'importNoWords', { wrong: v.wrong, numbered: v.numbered, text, behind: made.behind, pics: made.sections.flatMap((s) => s.pictures).map((p) => [p.w, p.h, p.alt, p.caption]), locked, sheet, bare });
});

const passed = NAMES.filter((n) => checks.get(n)).length;
// (Fable, Dec 25: the shape the suite reads, scripts/verdict-shapes.mjs)
console.log(`IMPORT-FILE-UNIT VERIFY: ${passed === NAMES.length ? `PASS (${passed} checks)` : `FAIL - ${NAMES.length - passed}/${NAMES.length} failed`}`);
process.exit(passed === NAMES.length ? 0 : 1);
