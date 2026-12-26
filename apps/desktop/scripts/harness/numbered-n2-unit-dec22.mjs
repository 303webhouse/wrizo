// NUMBERED LISTS, N-2: WHAT A FILE SAYS (docs/plans/numbered-lists-dec22.md row 7; Fable's 9:10 pm: "N-1 and N-2 go up in one release. A text export of a three-item list came out with no numbers at all"). PURE and BROWSERLESS.
// The number is never saved; the page counts it. A file has nowhere to count, so every road that writes one WRITES the count the page shows, and a page with no list is written exactly as it always was.
//   F1  the count is written: "1. Salt" in the .txt and the .md, nested levels indented (two spaces in the .txt, four in the .md), the six kinds, Start At and Carry On, the outline's 1.2.3. ; a typed "1. words" is words and is left alone
//   F2  the three more bullets are the glyph she sees in the .md ("– ", "→ ", "✓ ") and are taken out of the .txt as every bullet was
//   F3  a page with no list is written byte for byte as it was (the .md, the .txt, the AI's words, Word's numbering part)
//   W1  the web page: one ordered list for a run, each item hung at its level and wearing the number the page counts (in a span), the bullets' own list as ever, a list after a heading begins again
//   D1  Word: the counted label, a tab and the words, hung at the line's level; the three more bullets are in Word's numbering part only when a line uses one; the file reads back well-formed
//   D2  the document model (which the PDF draws from too) carries the label and the level, and the PDF draws the label right-aligned in its gutter
//   E1  the AI is sent the counted number ("1. words") and never a "#", counted from the WHOLE Page when only a stretch goes; a Page with no list goes as it did
//   I1  the ink letter keeps a line's lead with the marker in it
//   R   the roads that WRITE a file call the writers (static: the .md and .txt of a page, Copy My Words, Publish's three kinds, the AI's door)
// Run: node scripts/harness/numbered-n2-unit-dec22.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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
const ENTRY = "export * from './store/listFile'; export { markdownToHtml } from './reorg/publishingHtml'; export { proseDoc } from './store/proseDoc'; export { proseDocx } from './store/proseDocx'; export { forEgress } from './store/forEgress'; export { plainWords } from './store/inkLetter'; export { stripMarkdownConventions } from './store/draftFormat'; export { listNumbers } from './store/markRuns';";
const bundle = async (mutate) => {
  const res = await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.woff': 'empty', '.woff2': 'empty', '.css': 'empty', '.png': 'empty', '.svg': 'empty' },
    plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /(store[\\/](listFile|proseDoc|proseDocx|forEgress|inkLetter)|reorg[\\/]publishingHtml)\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t, path.basename(a.path)) : t, loader: 'ts', resolveDir: path.dirname(a.path) }; }); } }],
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
const paras = (doc) => [...doc.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, p]) => ({
  text: [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)].map((m) => (m[0] === '<w:tab/>' ? '\t' : m[0] === '<w:br/>' ? '\n' : unesc(m[1]))).join(''),
  ind: (/<w:ind [^>]*>/.exec(p) || [])[0] ?? '', numId: (/<w:numId w:val="(\d+)"/.exec(p) || [])[1] ?? null,
}));
const part = (md, more = {}) => ({ id: 'p1', name: '', level: 0, md, txt: md, html: '', page: undefined, ...more });
const TODAY = undefined;
void TODAY;

function checks(T) {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('the code loads', false, T.error); return out; }
  const plain = (t) => T.stripMarkdownConventions(T.listsForPlain(t));

  // F1
  ok('F1: Fable\'s three-item list is written with its numbers in the .txt: "1. Salt, 2. Bread, 3. Rope" (it came out with none)', plain('#. Salt\n#. Bread\n#. Rope') === '1. Salt\n2. Bread\n3. Rope', plain('#. Salt\n#. Bread\n#. Rope'));
  ok('F1: the .md writes the same count, and a nested level indents (four spaces in the .md, two in the .txt) and counts in its own style', T.listsForMarkdown('#. a\n\t#. b\n\t#. c\n#. d') === '1. a\n    a. b\n    b. c\n2. d' && plain('#. a\n\t#. b\n\t#. c\n#. d') === '1. a\n  a. b\n  b. c\n2. d', [T.listsForMarkdown('#. a\n\t#. b\n\t#. c\n#. d'), plain('#. a\n\t#. b\n\t#. c\n#. d')]);
  ok('F1: each kind is written as the page draws it (1) a. A. i. I., the start she gave, Carry On, and the outline\'s 1.2.3.', plain('#) a\n#) b') === '1) a\n2) b' && plain('#a. a\n#a. b') === 'a. a\nb. b' && plain('#I. a\n#I. b\n#I. c') === 'I. a\nII. b\nIII. c' && plain('#.=5 a\n#. b') === '5. a\n6. b' && plain('#. a\n\nsay\n#.+ b') === '1. a\n\nsay\n2. b' && plain('#.. a\n\t#.. b\n#.. c') === '1 a\n  1.1 b\n2 c', [plain('#.=5 a\n#. b'), plain('#. a\n\nsay\n#.+ b'), plain('#.. a\n\t#.. b\n#.. c')]);
  ok('F1: the page\'s own count and the file\'s are one count (every numbered line of every fixture)', ['#. a\n#. b\nx\n#. c', '#a. a\n\t#a. b\n#a.+ c', '#.. a\n\t#.. b\n\t\t#.. c'].every((t) => { const ls = t.split('\n'), nums = T.listNumbers(ls), out = T.writeNumbers(t, '').split('\n'); return ls.every((l, i) => !nums[i] || out[i].startsWith(nums[i].label + ' ')); }));
  ok('F1: a typed "1. words" is words (it was never a marker) and a quote before a marker stays', plain('1. typed\n2. typed') === '1. typed\n2. typed' && T.listsForMarkdown('> #. a\n> #. b') === '> 1. a\n> 2. b', [T.listsForMarkdown('> #. a\n> #. b')]);
  // F2
  ok('F2: the .md writes the three more bullets as the glyph she sees, keeping what leads them; the .txt takes them out like every bullet', T.listsForMarkdown('-_ a\n-} b\n-% c\n\t-_ d') === '– a\n→ b\n✓ c\n\t– d' && plain('-_ a\n-} b\n-% c') === 'a\nb\nc', [T.listsForMarkdown('-_ a\n-} b\n-% c'), plain('-_ a\n-} b\n-% c')]);
  // F3
  const NONE = 'plain words\n- a bullet\n> a quote\n# A heading\n1. typed numbers stay words\n\n**bold** and *it*';
  ok('F3: a page with no list is written as it was: the .md and .txt writers give the very same string back, and so does the AI\'s door', T.listsForMarkdown(NONE) === NONE && T.listsForPlain(NONE) === NONE && T.forEgress(NONE) === NONE && T.writeNumbers(NONE, '  ') === NONE, '');

  // W1
  const html = T.markdownToHtml('#. Salt\n#. Bread\n\t#. Rope\nafter');
  ok('W1: the web page makes one ordered list of a run, each item wearing the number the page counts, hung at its level', /^<ol style="list-style:none;padding-left:0">(<li style="margin-left:0em"><span class="num">1\.<\/span> Salt<\/li><li style="margin-left:0em"><span class="num">2\.<\/span> Bread<\/li><li style="margin-left:2em"><span class="num">a\.<\/span> Rope<\/li>)<\/ol>\n<p>after<\/p>$/.test(html), html);
  const two = T.markdownToHtml('#. a\n#. b\n# Head\n#. c');
  ok('W1: a list after a heading begins again at its own 1., and the bullets still make their own list', /<span class="num">1\.<\/span> c/.test(two) && /<h1>Head<\/h1>/.test(two) && T.markdownToHtml('- a\n- b') === '<ul><li>a</li><li>b</li></ul>', [two, T.markdownToHtml('- a\n- b')]);
  ok('W1: the three more bullets are a list whose marker is the glyph', /<ul style="list-style-type:&quot;|<ul style="list-style-type:"– ">/.test(T.markdownToHtml('-_ a\n-_ b')) || /list-style-type:"– "/.test(T.markdownToHtml('-_ a\n-_ b')), T.markdownToHtml('-_ a\n-_ b'));
  ok('W1: a page with no list reads as it did (no ol, no span)', !/<ol|class="num"/.test(T.markdownToHtml(NONE)));

  // D1 / D2
  let blocks = null, files = null, docx = null;
  try {
    const md = '#. Salt\n#. Bread\n\t#. Rope\n\nplain\n-_ dash';
    blocks = T.proseDoc(null, [part(md)], null);
    docx = T.proseDocx(null, [part(md)], null);
    files = docx ? unzip(docx) : null;
  } catch (e) { ok('D1: Word builds', false, String(e && e.message)); return out; }
  const doc = files ? files['word/document.xml'] : '';
  const ps = doc ? paras(doc) : [];
  ok('D1: Word writes each numbered line as an item of Word\'s own list (the words only; Word writes the number), hung at its level, half an inch a level (word-lists-unit-dec23 reads the count)', ps.length >= 3 && ps[0].text === 'Salt' && ps[1].text === 'Bread' && ps[2].text === 'Rope' && /w:left="720" w:hanging="540"/.test(ps[0].ind) && /w:left="1440" w:hanging="540"/.test(ps[2].ind) && ps[0].numId === '7' && ps[1].numId === '7' && ps[2].numId === '7', ps.slice(0, 3));
  ok('D1: the line under it is a plain paragraph again, and a more-bullet is a list item of Word\'s own', ps.length >= 5 && ps[3].text === 'plain' && ps[3].numId === null && ps[4].numId === '4', ps.slice(3));
  const numberingOf = (d) => (d ? unzip(d)['word/numbering.xml'] : '');
  ok('D1: the three more bullets are in Word\'s numbering part only when a line uses one; a file with no new bullet is written exactly as it was (three)', (numberingOf(docx).match(/<w:abstractNum /g) || []).length === 7 && (numberingOf(T.proseDocx(null, [part('- a\n- b')], null)).match(/<w:abstractNum /g) || []).length === 3 && (numberingOf(T.proseDocx(null, [part('#. a\n#. b')], null)).match(/<w:abstractNum /g) || []).length === 4);
  ok('D2: the document model carries the label and the level (the PDF draws from it), and a more-bullet is its own kind', blocks && J(blocks.slice(0, 3).map((b) => b.num)) === J([{ label: '1.', level: 0, kind: 'decimal-dot', n: 1, run: 1 }, { label: '2.', level: 0, kind: 'decimal-dot', n: 2, run: 1 }, { label: 'a.', level: 1, kind: 'decimal-dot', n: 1, run: 1 }]) && blocks.some((b) => b.bullet === 4), J(blocks && blocks.map((b) => [b.num ?? null, b.bullet ?? null])));
  const pdf = readSrc('store/prosePdf.ts');
  ok('D2: the PDF draws the label right-aligned in the gutter of the line\'s level (and a ">" and a "+" for the arrow and tick its face has no glyph for)', /b\.num \? \{ mark: \{ text: b\.num\.label, x: left - 7\.2 - b\.num\.label\.length \* CHAR_PT \} \}/.test(pdf) && /\(b\.num \? 36 \* \(b\.num\.level \+ 1\) : 0\)/.test(pdf) && /const BULLETS = \['•', 'o', '-', '\\u2013', '>', '\+'\]/.test(pdf));

  // E1
  ok('E1: the AI is sent "1. Salt" and never a "#" (counted from the whole Page)', T.forEgress('#. Salt\n#. Bread\n#. Rope') === '1. Salt\n2. Bread\n3. Rope' && T.forEgress('\t#. Salt\n\t#. Bread') === '\ta. Salt\n\tb. Bread', [T.forEgress('#. Salt\n#. Bread\n#. Rope')]);
  const whole = 'intro\n#. Salt\n#. Bread\n#. Rope\nend';
  const at = (s) => whole.indexOf(s);
  ok('E1: a stretch that goes is counted from the Page: the second and third items alone are "2." and "3.", and a stretch that starts inside a marker takes its number', T.forEgress(whole, { start: at('#. Bread'), end: at('\nend') }) === '2. Bread\n3. Rope' && T.forEgress(whole, { start: at('#. Bread') + 1, end: at('\nend') }) === '2. Bread\n3. Rope' && T.forEgress(whole, { start: at('Bread'), end: at('\n#. Rope') }) === 'Bread', [T.forEgress(whole, { start: at('#. Bread'), end: at('\nend') }), T.forEgress(whole, { start: at('Bread'), end: at('\n#. Rope') })]);
  // I1
  ok('I1: the ink letter keeps a line\'s lead, marker and all, and loses only the marks in the words', T.plainWords('#. **a** b\n- *c*') === '#. a b\n- c', T.plainWords('#. **a** b\n- *c*'));
  return out;
}

function roadChecks() {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const pe = readSrc('store/pageExport.ts'), pub = readSrc('reorg/publishing.ts'), page = readSrc('pages/PageEditor.tsx'), eg = readSrc('store/forEgress.ts');
  // SUPERSEDED (Fable, Dec 25, 9:44 pm: nothing of ours in her file, so the four roads are the bodies themselves; withInkNote is gone), verbatim:
  //> ok('R: the .md and the .txt of a page are written through the list writers, and the page\'s own dialect is kept for the roads that read markers', /listsForMarkdown\(dialect\)/.test(pe) && /stripMarkdownConventions\(listsForPlain\(entry\.text \?\? ''\)\)/.test(pe) && /src: withInkNote\(pageBodyDialect\(entry\), entry\)/.test(pe) && /bare: withInkNote\(pageBodyBare\(entry\), entry\)/.test(pe));
  ok('R [successor]: the .md and the .txt of a page are written through the list writers, and the page\'s own dialect is kept for the roads that read markers', /listsForMarkdown\(dialect\)/.test(pe) && /stripMarkdownConventions\(listsForPlain\(entry\.text \?\? ''\)\)/.test(pe) && /src: pageBodyDialect\(entry\),/.test(pe) && /bare: pageBodyBare\(entry\),/.test(pe) && /md: pageBodyFormatted\(entry\),/.test(pe) && /txt: pageBodyPlain\(entry\),/.test(pe));
  // SUPERSEDED (EXPORT, Dec 26: the web page's writer is now told to mark her breaks between scenes, so the two calls carry an option). The line as it stood:
  //> ok('R: Publish makes the web page, Word and the PDF from the dialect (src) and counts words from the bare words, never from the file\'s written numbers', (pub.match(/markdownToHtml\(files\.src\)/g) || []).length === 2 && /src: files\.src/.test(pub) && /wordCount\(files\.bare\)/.test(pub) && !/markdownToHtml\(files\.md\)/.test(pub));
  ok('R: Publish makes the web page, Word and the PDF from the dialect (src) and counts words from the bare words, never from the file\'s written numbers', (pub.match(/markdownToHtml\(files\.src, \{ scenes:/g) || []).length === 2 && /src: files\.src/.test(pub) && /wordCount\(files\.bare\)/.test(pub) && !/markdownToHtml\(files\.md\)/.test(pub));
  const ink = readSrc('store/inkLetter.ts');
  ok('R: the ink letter asks for the marker in its lead and its strip (the same words either way today, so this is the road\'s census, not a behaviour)', /readLead\(line, \{ lists: true \}\)\.length\) \+ stripLine\(line, \{ lists: true \}\)/.test(ink));
  ok('R: Copy My Words writes the numbers and the AI\'s door counts them', /stripMarkdownConventions\(listsForPlain\(textRef\.current\)\)/.test(page) && /writeNumbersMapped\(whole/.test(eg));
  return out;
}

const T0 = await load(null);
const real = [...checks(T0), ...roadChecks()];

const swap = (file, from, to) => (t, base) => { if (base !== file) return t; if (!t.includes(from)) throw new Error('mutant did not land: ' + from.slice(0, 60)); return t.replace(from, to); };
const MUTANTS = [
  ['the count is not written (a marker is dropped, as it was)', swap('listFile.ts', "indent.repeat(n.level) + n.label + ' '", "''"), /^F1/],
  ['a nested level is not indented', swap('listFile.ts', "indent.repeat(n.level)", "''"), /^F1/],
  ['a quote before the marker is lost', swap('listFile.ts', ": t.text)).join('');\n    return head", ": '')).join('');\n    return head"), /^F1/],
  ['a page with no list is changed by the writer', swap('listFile.ts', "export const listsForPlain = (text: string): string => writeNumbers(text, '  ');", "export const listsForPlain = (text: string): string => writeNumbers(text, '  ') + '\\n';"), /^F3/],
  ['the more bullets are left as tokens in the .md', swap('listFile.ts', "if (!/-[_}%] /.test(text)) return text;", "return text;"), /^F2/],
  ['the web page builds no ordered list', swap('publishingHtml.ts', "else if (t.kind === 'number' && mine && kind !== 'h') { kind = 'ol'; }", ""), /^W1/],
  ['the web page counts without the page\'s count (a browser\'s own number)', swap('publishingHtml.ts', "label: mine.label, depth: mine.level", "label: '1.', depth: mine.level"), /^W1/],
  ['Word writes the counted label as well as its own list', swap('proseDocx.ts', "const label = b.num && real === null ? run(", "const label = b.num ? run("), /^D1/],
  ['Word writes the new bullets always (a file with none changes)', swap('proseDocx.ts', ".slice(0, more ? 6 : 3).map((c, i) =>", ".slice(0, 6).map((c, i) =>"), /^D1/],
  ['the document model forgets the level', swap('proseDoc.ts', "num: { label: mine.label, level: mine.level, kind:", "num: { label: mine.label, level: 0, kind:"), /^D2|^D1/],
  ['the document model drops the number of a line', swap('proseDoc.ts', "...(mine && !level ? { num:", "...(false && !level ? { num:"), /^D/],
  ['the AI is sent the marker', swap('forEgress.ts', "const w = writeNumbersMapped(whole, '\\t');", "const w = { text: whole, at: (p: number) => p };"), /^E1/],
  ['the AI\'s stretch is counted from its own first line', swap('listFile.ts', "if (oldLead[i] && within < oldLead[i]) return newStart[i] + (end ? newLead[i] : 0);", "if (oldLead[i] && within < oldLead[i]) return newStart[i] + newLead[i];"), /^E1/],
];
const results = real.map(([name, pass, detail]) => ({ name, pass, detail }));
for (const [what, mutate, want] of MUTANTS) {
  let T, landed = true;
  try { T = await load(mutate); } catch { landed = false; }
  if (!landed || (T && T.error && /did not land/.test(T.error))) { results.push({ name: `MUTANT did not land: ${what}`, pass: false, detail: T && T.error }); continue; }
  const red = [...checks(T), ...roadChecks()].filter(([, pass]) => !pass).map(([name]) => name);
  const hit = red.some((name) => want.test(name));
  results.push({ name: `MUTANT turns ${want.source.slice(1)} red: ${what}`, pass: hit, detail: hit ? '' : `red=${red.length}: ${red.slice(0, 3).join(' | ').slice(0, 200)}` });
}
// the static roads have their own mutants: the writers named by the check are the ones the code calls
const STATIC = [
  ['the .md is no longer written through the list writer', 'store/pageExport.ts', 'listsForMarkdown(dialect)', 'dialect'],
  ['Publish counts words from the written numbers', 'reorg/publishing.ts', 'wordCount(files.bare)', 'wordCount(files.txt)'],
];
for (const [what, file, from, to] of STATIC) {
  const real0 = fs.readFileSync(path.join(SRC, file), 'utf8');
  const lfSrc = lf(real0);
  const hit = lfSrc.includes(from);
  // the road check reads the real file: prove the pattern it asks for is the text that is there, then that its absence would be seen
  const seen = lfSrc.replace(from, to);
  const asks = file === 'store/pageExport.ts' ? /listsForMarkdown\(dialect\)/ : /wordCount\(files\.bare\)/;
  results.push({ name: `MUTANT turns R red: ${what}`, pass: hit && asks.test(lfSrc) && !asks.test(seen), detail: hit ? '' : 'did not land' });
}
for (const r of results) console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  ' + String(J(r.detail)).slice(0, 500)}`);
const pass = results.every((r) => r.pass);
console.log(pass ? `\nNUMBERED-N2-UNIT-DEC22 VERIFY: PASS (${results.length} checks)` : `\nNUMBERED-N2-UNIT-DEC22 VERIFY: FAIL - ${results.filter((r) => !r.pass).length}/${results.length}`);
process.exit(pass ? 0 : 1);
