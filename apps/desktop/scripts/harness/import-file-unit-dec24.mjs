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
// Run: node scripts/harness/import-file-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.resolve(HERE, '..', '..', 'src');
const FIX = path.join(HERE, 'fixtures', 'import');
const J = (v) => JSON.stringify(v);
const NAMES = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'];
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
  ok('D3', plan.tables === want.tables && plan.pictures === want.pictures && lists && looks && sorted(behindOf(plan)) === sorted(wantBehind(want)),
    { tables: plan.tables, pictures: plan.pictures, bullets: v.bullets, numbered: v.numbered, looks: v.looks, behind: plan.behind });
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

const passed = NAMES.filter((n) => checks.get(n)).length;
console.log(`VERDICT ${passed === NAMES.length ? 'PASS' : 'FAIL'} ${passed}/${NAMES.length}`);
process.exit(passed === NAMES.length ? 0 : 1);
