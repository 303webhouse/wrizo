// REAL WORD LISTS (Fable, Dec 23, 1:45 am: "real Word lists, half an inch a level"). PURE and BROWSERLESS. A numbered line is an item of Word's own list, so Word writes the number; the page's count is the truth, so this unit reads the .docx the way Word will (a reader apart from the writer:
// the numbering part's levels and starts, then every paragraph's list and level, counted level by level, restarted under a higher level) and sets what Word writes beside what the page counts (listNumbers).
//   W1  a list with an inner level: Word's count is the page's, label for label (1. 2. a. b. 3.)
//   W2  Start At and Carry On From Above: a list that starts at 5, and a second list that carries on from it, count as the page does; a second list that does NOT carry restarts at 1 and does not run on from the first
//   W3  every kind: 1) a. A. i. I., and the outline's 1.1.1, count as the page does at three levels (the levels' own formats: 1 a i, I A 1, 1 1.1 1.1.1)
//   W4  half an inch a level: the numbering part's level l is hung at (l+1) x 720, and so is the paragraph
//   W5  a list Word would count differently stays its counted labels (a letter list past z, Word repeats the letter; numerals past 3999; a list that starts below its first level), so the file and the page never disagree
//   W6  the numbering part's order is Word's (abstract lists, then lists), a page with only bullets is written as it was, and a paragraph's properties come in the schema's order (the list before the spacing and the indent)
// Run: node scripts/harness/word-lists-unit-dec23.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
let n = 0;
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
const ENTRY = "export { proseDocx } from './store/proseDocx'; export { listNumbers } from './store/markRuns';";
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /store[\\/](proseDoc|proseDocx)\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t, path.basename(a.path)) : t, loader: 'ts', resolveDir: path.dirname(a.path) }; }); } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
};
const load = async (mutate) => { try { return await bundle(mutate); } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; } };
const readSrc = (f) => lf(fs.readFileSync(path.join(SRC, f), 'utf8'));

// the reader of the Word file, apart from the writer (the docx unit's own, shortened): a stored zip, then the parts
const unzip = (bytes) => {
  const b = Buffer.from(bytes);
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) return null;
  const count = b.readUInt16LE(eocd + 10);
  let at = b.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i += 1) {
    const size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    files[name] = b.slice(start, start + size).toString('utf8');
    at += 46 + nl + el + cl;
  }
  return files;
};
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

const part = (md) => ({ id: 'p1', name: '', level: 0, md, txt: md, html: '', page: undefined });

// WORD'S COUNT, from the file alone
const readNumbering = (xml) => {
  const abs = new Map();
  for (const m of xml.matchAll(/<w:abstractNum w:abstractNumId="(\d+)">([\s\S]*?)<\/w:abstractNum>/g)) {
    const lvls = [...m[2].matchAll(/<w:lvl w:ilvl="(\d+)">([\s\S]*?)<\/w:lvl>/g)].map((l) => ({ ilvl: +l[1], fmt: (/<w:numFmt w:val="([^"]+)"/.exec(l[2]) || [])[1], text: (/<w:lvlText w:val="([^"]*)"/.exec(l[2]) || [])[1], left: +((/w:left="(\d+)"/.exec(l[2]) || [])[1] ?? -1), hanging: +((/w:hanging="(\d+)"/.exec(l[2]) || [])[1] ?? -1) }));
    abs.set(m[1], lvls);
  }
  const nums = new Map();
  for (const m of xml.matchAll(/<w:num w:numId="(\d+)">([\s\S]*?)<\/w:num>/g)) {
    const starts = {};
    for (const o of m[2].matchAll(/<w:lvlOverride w:ilvl="(\d+)"><w:startOverride w:val="(\d+)"\/>/g)) starts[+o[1]] = +o[2];
    nums.set(m[1], { abs: (/<w:abstractNumId w:val="(\d+)"/.exec(m[2]) || [])[1], starts });
  }
  return { abs, nums };
};
const fmtNo = (fmt, n) => {
  if (fmt === 'lowerLetter' || fmt === 'upperLetter') { const c = String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.floor((n - 1) / 26) + 1); return fmt === 'upperLetter' ? c.toUpperCase() : c; }
  if (fmt === 'lowerRoman' || fmt === 'upperRoman') { let r = n, out = ''; for (const [v, t] of [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]) while (r >= v) { out += t; r -= v; } return fmt === 'upperRoman' ? out.toUpperCase() : out; }
  return String(n);
};
/** every paragraph of the file: its words, and the label Word writes for it (its own list, counted as Word counts) or the literal label it begins with */
const wordCount = (files) => {
  const { abs, nums } = readNumbering(files['word/numbering.xml'] || '');
  const doc = files['word/document.xml'];
  const state = new Map();   // numId -> counters by level
  const out = [];
  for (const m of doc.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)) {
    const p = m[1];
    const text = [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>/g)].map((x) => (x[0] === '<w:tab/>' ? '\t' : unesc(x[1]))).join('');
    const np = /<w:numPr><w:ilvl w:val="(\d+)"\/><w:numId w:val="(\d+)"\/><\/w:numPr>/.exec(p);
    const num = np ? nums.get(np[2]) : null;
    if (!np || !num || +np[2] < 7) { out.push({ text, label: null, ind: (/<w:ind [^>]*>/.exec(p) || [])[0] ?? '', numId: np ? np[2] : null, ilvl: np ? +np[1] : null, order: p }); continue; }
    const lv = +np[1], lvls = abs.get(num.abs), c = state.get(np[2]) ?? [];
    c.length = Math.min(c.length, lv + 1);
    c[lv] = c[lv] === undefined ? (num.starts[lv] ?? 1) : c[lv] + 1;
    state.set(np[2], c);
    const label = lvls[lv].text.replace(/%(\d)/g, (_, d) => fmtNo(lvls[+d - 1].fmt, c[+d - 1] ?? 1));
    out.push({ text, label, ind: (/<w:ind [^>]*>/.exec(p) || [])[0] ?? '', numId: np[2], ilvl: lv, order: p });
  }
  return out;
};
const pageCount = (T, md) => T.listNumbers(md.split('\n')).filter(Boolean).map((x) => x.label);
const wordLabels = (files) => wordCount(files).filter((p) => p.label !== null || /^(\d+\.|[a-zA-Z]+[.)]|\d+(\.\d+)+)\t/.test(p.text)).map((p) => p.label ?? p.text.split('\t')[0]);

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const docx = (md) => { try { const d = T.proseDocx(null, [part(md)], null); return d ? unzip(d) : null; } catch (e) { return { error: String(e && e.message) }; } };
  const same = (md) => { const f = docx(md); if (!f || f.error) return { pass: false, detail: f && f.error }; const w = wordLabels(f), p = pageCount(T, md); return { pass: J(w) === J(p) && p.length > 0, detail: { word: w, page: p } }; };

  let r = same('#. a\n#. b\n\t#. c\n\t#. d\n#. e');
  ok('W1: a list with an inner level counts as the page counts, label for label (1. 2. a. b. 3.)', r.pass, r.detail);
  const f1 = docx('#. a\n#. b\n\t#. c');
  const wc1 = f1 && !f1.error ? wordCount(f1) : [];
  ok('W1: each line is an item of Word\'s own list (a list number and level), and the words carry no label of their own', wc1.length >= 3 && wc1.slice(0, 3).every((p) => p.numId === '7') && J(wc1.slice(0, 3).map((p) => [p.text, p.ilvl])) === J([['a', 0], ['b', 0], ['c', 1]]), wc1.slice(0, 3).map((p) => [p.text, p.numId, p.ilvl]));

  r = same('#.=5 a\n#. b\n#. c\n\nbreak\n\n#.+ d\n#. e');
  ok('W2: a list that starts at 5, and a list that carries on from it, count as the page does (5. 6. 7. then 8. 9.)', r.pass && J(r.detail.page) === J(['5.', '6.', '7.', '8.', '9.']), r.detail);
  r = same('#. a\n#. b\n\nbreak\n\n#. c\n#. d');
  ok('W2: a second list that does not carry on starts at 1 again and does not run on from the first (1. 2. then 1. 2.)', r.pass && J(r.detail.page) === J(['1.', '2.', '1.', '2.']), r.detail);
  r = same('#a.=3 a\n\tb\n#a. c');
  ok('W2: a start in the middle of the alphabet is the page\'s too', r.pass, r.detail);

  r = same('#) a\n#) b\n\t#) c\n\t\t#) d');
  ok('W3: the paren kind counts as the page does at three levels (1) 2) a) i))', r.pass && J(r.detail.page) === J(['1)', '2)', 'a)', 'i)']), r.detail);
  r = same('#I. a\n\t#I. b\n\t\t#I. c\n#I. d\n\t#I. e');
  ok('W3: the upper-roman set counts as the page does (I. A. 1. II. A.)', r.pass && J(r.detail.page) === J(['I.', 'A.', '1.', 'II.', 'A.']), r.detail);
  r = same('#.. a\n#.. b\n\t#.. c\n\t#.. d\n\t\t#.. e\n#.. f\n\t#.. g');
  ok('W3: the outline counts as the page does (1 2 2.1 2.2 2.2.1 3 3.1) and a deeper level restarts under a new one', r.pass && J(r.detail.page) === J(['1', '2', '2.1', '2.2', '2.2.1', '3', '3.1']), r.detail);
  r = same('#a. a\n#a. b\n\t#a. c\n#A. d');
  ok('W3: lower alpha, and a line of another kind inside a list is the first line\'s (the page reads the first line)', r.pass, r.detail);
  r = same('#i. a\n#i. b\n#i. c\n#i. d\n#i. e');
  ok('W3: lower roman counts as the page does (i. ii. iii. iv. v.)', r.pass && J(r.detail.page) === J(['i.', 'ii.', 'iii.', 'iv.', 'v.']), r.detail);

  // W4
  const f4 = docx('#. a\n\t#. b\n\t\t#. c');
  const nx = f4 && !f4.error ? readNumbering(f4['word/numbering.xml']) : null;
  const lv = nx ? [...nx.abs.values()].find((l) => l.length === 6) : null;
  ok('W4: the numbering part hangs level l at (l+1) x 720 twips (half an inch a level), six levels, and the paragraphs are hung alike', !!lv && lv.every((x, l) => x.left === (l + 1) * 720 && x.hanging === 540) && wordCount(f4).slice(0, 3).every((p, l) => p.ind.includes(`w:left="${(l + 1) * 720}"`)), lv && lv.map((x) => x.left));

  // W5
  const long = Array.from({ length: 30 }, (_, k) => `#a. w${k}`).join('\n');
  const f5 = docx(long);
  const w5 = f5 && !f5.error ? wordCount(f5) : [];
  const p5 = pageCount(T, long);
  ok('W5: a letter list past z is written as its counted labels (Word would repeat the letter: aa, bb), never as Word\'s list, and the labels are the page\'s', w5.length === 30 && w5.every((p) => p.numId === null && p.label === null) && J(w5.map((p) => p.text.split('\t')[0])) === J(p5), J(w5.slice(25, 30).map((p) => [p.text, p.numId])));
  const f5b = docx('\t#. first\n\t#. second');
  ok('W5: a list that starts below its first level is its counted labels too (Word has no first level to count it from)', !!f5b && !f5b.error && wordCount(f5b).every((p) => p.numId === null), f5b && wordCount(f5b).map((p) => [p.text, p.numId]));
  const f5c = docx('#. a\n#. b\n\n#a. c\n#a. d');
  ok('W5: a list that CAN be Word\'s stays so beside one that cannot (the neighbour does not turn it back into labels)', !!f5c && !f5c.error && wordCount(f5c).every((p) => p.numId !== null), f5c && wordCount(f5c).map((p) => p.numId));

  // W6
  const f6 = docx('#. a\n#. b\n\nbreak\n\n#a. c');
  const nxml = f6 && !f6.error ? f6['word/numbering.xml'] : '';
  const lastAbs = nxml.lastIndexOf('</w:abstractNum>'), firstNum = nxml.indexOf('<w:num ');
  ok('W6: the numbering part writes every abstract list before the first list (Word refuses the file otherwise), one abstract list for each kind used, and a start for each list', lastAbs > 0 && firstNum > lastAbs && (nxml.match(/<w:abstractNum /g) || []).length === 3 + 2 && (nxml.match(/<w:startOverride /g) || []).length === 2, { abs: (nxml.match(/<w:abstractNum /g) || []).length, over: (nxml.match(/<w:startOverride /g) || []).length });
  const ordered = wordCount(f6).slice(0, 2).every((p) => { const a = p.order.indexOf('<w:numPr>'), b = p.order.indexOf('<w:ind '); return a >= 0 && b > a; });
  ok('W6: a list item\'s properties come in the schema\'s order (the list before the indent)', ordered, wordCount(f6)[0] && wordCount(f6)[0].order.slice(0, 300));
  const bullets = docx('- a\n- b');
  ok('W6: a page with bullets only is written as it was: the three bullets and no more in the numbering part, none of the lists\'', !!bullets && (bullets['word/numbering.xml'].match(/<w:abstractNum /g) || []).length === 3 && !/<w:startOverride/.test(bullets['word/numbering.xml']), bullets && (bullets['word/numbering.xml'].match(/<w:abstractNum /g) || []).length);
  return out;
}

const T0 = await load(null);
const real = checks(T0);
const swap = (file, from, to) => (t, base) => { if (base !== file) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the file is as it was before: every numbered line its counted label, no list of Word\'s own', swap('proseDocx.ts', "b.num ? lists.get(b.num.run)?.numId ?? null : null", "null"), /^W1|^W2|^W4/],
  ['the planner trusts every list (a letter list past z is written as Word\'s)', swap('proseDocx.ts', "if (wordLabel(n.kind, n.level, counters) !== n.label) ok = false;", "void 0;"), /^W5/],
  ['a list never starts where the page does', swap('proseDocx.ts', "start: first.n }", "start: 1 }"), /^W2/],
  ['every list shares one number (a second list runs on from the first)', swap('proseDocx.ts', "numId: FIRST_LIST_ID + out.size,", "numId: FIRST_LIST_ID,"), /^W2/],
  ['a level is hung at the same place as its parent', swap('proseDocx.ts', "w:left=\"${(l + 1) * 720}\" w:hanging=\"540\"/></w:pPr></w:lvl>`; }).join('');", "w:left=\"720\" w:hanging=\"540\"/></w:pPr></w:lvl>`; }).join('');"), /^W4/],
  ['the levels all count in figures', swap('proseDocx.ts', "w:numFmt w:val=\"${WORD_FMT[styles[l % styles.length]]}\"", "w:numFmt w:val=\"decimal\""), /^W3/],
  ['the outline writes only its own number (2 instead of 2.1)', swap('proseDocx.ts', "Array.from({ length: l + 1 }, (_, k) => `%${k + 1}`).join('.')", "`%${l + 1}`"), /^W3/],
  ['the paren kind writes a dot', swap('proseDocx.ts', "kind === 'decimal-paren' ? ')' : '.'}`);", "'.'}`);"), /^W3/],
  ['a list item\'s level is always the first', swap('proseDocx.ts', "<w:ilvl w:val=\"${b.num.level}\"/><w:numId", "<w:ilvl w:val=\"0\"/><w:numId"), /^W1/],
  ['the lists are written before the abstract lists', swap('proseDocx.ts', "=> `${HEAD}<w:numbering ${W}>${", "=> `${HEAD}<w:numbering ${W}>${lists.map((l) => `<w:num w:numId=\"${l.numId}\"><w:abstractNumId w:val=\"${KIND_BASE + WORD_KINDS.indexOf(l.kind)}\"/></w:num>`).join('')}${"), /^W6/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T;
  try { T = await load(mutate); } catch (e) { T = { error: String(e.message) }; }
  if (T && T.error && /did not land/.test(T.error)) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T.error }); continue; }
  const red = checks(T).filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}: ${red.join(' | ').slice(0, 160)}` });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + String(J(r.detail)).slice(0, 500)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nWORD-LISTS-UNIT-DEC23 VERIFY: PASS (${results.length} checks)` : `\nWORD-LISTS-UNIT-DEC23 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
