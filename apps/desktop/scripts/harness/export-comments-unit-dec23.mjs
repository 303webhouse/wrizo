// EXPORT: HER COMMENTS IN THE WORD FILE (Fable, Dec 23, 11:19 pm: "In Word they are Word's own comments, each at her words"). The real store/commentAnchors.ts, proseDoc.ts and proseDocx.ts are transpiled
// and run, with the steps her words take between them (citations printed, notes taken out), and the file is read back by this check's own zip and XML readers.
//   C1  a Comment is Word's own: a range round exactly her words, a reference after it, her words in word/comments.xml, the part declared and related, two styles
//   C2  the words of the file are the same with her Comments and without; without, the file has no trace of a Comment
//   C3  no end splits a line's front (heading, bullet, number, quote, tabs) or a hidden mark; a Comment runs across paragraphs; two Comments may cross
//   C4  a citation keeps its gap and its stop (in the text and as a Chicago note); a note's mark stays whole; a Comment on a note's words stands at its mark, on a note cited nowhere at its paragraph
//   C5  a figure's lines are left whole
//   C6  only the Parts that go out bring their Comments, and each has its own number
//   C7  a template Page (its characters written as they are) carries its Comments too
//   C8  a highlight with no words of hers, a deleted one, and one whose words are gone make no Comment
// Run: node scripts/harness/export-comments-unit-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 1400)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nEXPORT-COMMENTS-UNIT VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-COMMENTS-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let A, D, F, C;
try {
  const marks = run(read('../../src/store/marks.ts'), {});
  const acts = run(read('../../src/store/markActs.ts'), { './marks': marks });
  const ops = run(read('../../src/store/markOps.ts'), { './marks': marks, './markActs': acts });
  const runs = run(read('../../src/store/markRuns.ts'), {});
  const figures = run(read('../../src/store/figures.ts'), {});
  F = run(read('../../src/reorg/footnotes.ts'), {});
  C = run(read('../../src/store/citeMarks.ts'), { '../reorg/footnotes': F });
  const T = run(read('../../src/reorg/publishingText.ts'), {});
  const model = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': runs, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  D = run(read('../../src/store/proseDocx.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './zipStore': run(read('../../src/store/zipStore.ts'), {}), './pageGeometry': run(read('../../src/store/pageGeometry.ts'), {}), './proseDoc': model, './markRuns': runs });
  A = run(read('../../src/store/commentAnchors.ts'), { './marks': marks, './markOps': ops, './markRuns': runs, './figures': figures, './citeMarks': C, '../reorg/footnotes': F, './proseDoc': model });
} catch (e) {
  for (const n of NAMES) ok(`${n}: the modules load`, false, String((e && e.stack) || e));
  done();
}

// ---- this check's own readers: a stored zip, and XML whose tags nest
const unzip = (bytes) => {
  const b = Buffer.from(bytes);
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const n = b.readUInt16LE(eocd + 10);
  let at = b.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < n; i += 1) {
    const size = b.readUInt32LE(at + 20), nl = b.readUInt16LE(at + 28), el = b.readUInt16LE(at + 30), cl = b.readUInt16LE(at + 32), off = b.readUInt32LE(at + 42);
    const name = b.slice(at + 46, at + 46 + nl).toString('utf8');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    files[name] = new TextDecoder('utf-8', { fatal: true }).decode(b.slice(start, start + size));
    at += 46 + nl + el + cl;
  }
  return files;
};
const nests = (xml) => {
  const stack = [];
  for (const m of xml.replace(/<\?[^>]*\?>/g, '').matchAll(/<(\/?)([\w:.-]+)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>/g)) {
    if (m[4]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0;
};
/** The file's words in the order they stand: each text, tab and break of the body and the notes. */
const words = (f) => ['word/document.xml', 'word/footnotes.xml', 'word/endnotes.xml'].map((p) => Array.from((f[p] ?? '').matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>|<\/w:p>/g), (m) => m[1] ?? (m[0] === '</w:p>' ? '¶' : '·')).join('')).join('~');
/** The words inside comment `k`'s range in the body. */
const inside = (xml, k) => { const a = xml.indexOf(`<w:commentRangeStart w:id="${k}"/>`), b = xml.indexOf(`<w:commentRangeEnd w:id="${k}"/>`); return a < 0 || b < 0 ? null : Array.from(xml.slice(a, b).matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<\/w:p>|<w:footnoteReference w:id="(\d+)"\/>/g), (m) => m[1] ?? (m[2] ? `^${m[2]}` : '¶')).join(''); };
const commentsOf = (f) => Array.from((f['word/comments.xml'] ?? '').matchAll(/<w:comment w:id="(\d+)"[^>]*>([\s\S]*?)<\/w:comment>/g), (m) => ({ id: Number(m[1]), said: Array.from(m[2].matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (p) => Array.from(p[1].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1]).join('')).join('\n') }));

const at = '2026-12-23T12:00:00.000Z';
/** A Comment on the `nth` place `words` stands in `text` (as her mark keeps it). */
const on = (text, q, note, id, nth = 0) => {
  let i = -1;
  for (let k = 0; k <= nth; k += 1) i = text.indexOf(q, i + 1);
  if (i < 0) throw new Error(`no ${q}`);
  return { id, q, pre: text.slice(Math.max(0, i - 24), i), post: text.slice(i + q.length, i + q.length + 24), c: 1, ...(note === null ? {} : { note }), at };
};
/** The chain her words take to the file (publishing.ts's own steps): her Comments' ends first, then citations, then notes. */
const part = (id, text, marks, said, how = {}) => {
  let t = said ? A.anchorComments({ text, pageSettings: { marks } }, (n) => said.push(n) - 1) : text;
  if (how.chicago) t = C.citesAsNotes(t, (c) => `Words of ${c.id}`);
  else t = C.citesAsWords(t, (c) => `(${c.id})`);
  const nb = F.readNotes(t);
  const notes = nb.notes.map((n) => ({ label: n.label, endnote: n.endnote, md: n.text, txt: n.text, html: n.text }));
  const src = nb.notes.length ? F.writeMarkers(nb.body, nb.notes.map((n) => n.label), (l) => `\u0001${l}\u0002`) : t;
  return { id, name: how.name ?? '', level: 0, md: src, txt: src, src, html: '', ...(notes.length ? { notes } : {}), ...(how.plain ? { plain: true } : {}) };
};
const file = (parts, said, ids = null) => unzip(D.proseDocx('The Ferry', parts, ids, null, null, said ?? []));
/** The same Page both ways: with her Comments and without. */
const both = (text, marks, how) => { const said = []; return { with: file([part('a', text, marks, said, how)], said), without: file([part('a', text, marks, null, how)], null), said }; };

// C1, C2
{
  const text = 'The tide went out further than anyone remembered.\n\nOdren stood at the top of the slip.';
  const r = both(text, [on(text, 'further than anyone', 'Is this true?\nAsk Fen.', 'm1')]);
  const doc = r.with['word/document.xml'];
  const list = commentsOf(r.with);
  ok("C1 a Comment is Word's own, at exactly her words", inside(doc, list[0]?.id) === 'further than anyone' && doc.includes(`<w:commentRangeEnd w:id="${list[0]?.id}"/><w:r><w:rPr><w:rStyle w:val="CommentReference"/></w:rPr><w:commentReference w:id="${list[0]?.id}"/></w:r>`)
    && list.length === 1 && list[0].said === 'Is this true?\nAsk Fen.' && r.with['[Content_Types].xml'].includes('PartName="/word/comments.xml"') && r.with['word/_rels/document.xml.rels'].includes('relationships/comments" Target="comments.xml"')
    && r.with['word/styles.xml'].includes('w:styleId="CommentText"') && r.with['word/styles.xml'].includes('w:styleId="CommentReference"') && r.with['word/comments.xml'].includes('w:author=""') && ['word/document.xml', 'word/comments.xml', 'word/styles.xml'].every((p) => nests(r.with[p])),
    { in: inside(doc, list[0]?.id), list });
  const trace = JSON.stringify(r.without).match(/comment/gi);
  ok('C2 the words are the same with and without, and without there is no trace of a Comment', words(r.with) === words(r.without) && !trace && !r.without['word/comments.xml'], { a: words(r.with), b: words(r.without), trace });
}

// C3
{
  const text = ['## The Stone Road', '> A quoted *stone* line', '- first **bold words** here', '#. numbered line', '\tindented start of a paragraph', 'last line of it', '', 'A second paragraph about the road and the sea.'].join('\n');
  const marks = [
    on(text, '## The Stone', 'whole heading', 'h'),             // starts at the line's very start
    on(text, 'stone* line', 'ends a mark', 'q'),                // starts inside an italic run
    on(text, 'bold words**', 'bold', 'b'),                      // ends inside the closing stars' line
    on(text, '#. numbered', 'numbered', 'n'),
    on(text, 'indented start of a paragraph\nlast line of it\n\nA second paragraph', 'across', 'x'),
    on(text, 'paragraph about the road', 'crossing one', 'y'),
    on(text, 'the road and the sea', 'crossing two', 'z'),
  ];
  const r = both(text, marks);
  const doc = r.with['word/document.xml'];
  const got = Object.fromEntries(commentsOf(r.with).map((c) => [c.said, inside(doc, c.id)]));
  const styleOf = (f) => Array.from(f['word/document.xml'].matchAll(/<w:p>(?:<w:pPr>(.*?)<\/w:pPr>)?/g), (m) => m[1] ?? '').join('|');
  ok('C3 no end splits a line\'s front or a hidden mark; a Comment runs across paragraphs; two may cross',
    words(r.with) === words(r.without) && styleOf(r.with) === styleOf(r.without) && (doc.match(/<w:b\/>/g) ?? []).length === (r.without['word/document.xml'].match(/<w:b\/>/g) ?? []).length && nests(doc)
    && got['whole heading'] === 'The Stone' && got['ends a mark'] === 'stone line' && got.bold === 'bold words' && got.numbered === 'numbered'
    && got.across?.startsWith('indented start of a paragraph') && got.across.endsWith('A second paragraph') && got.across.includes('¶')
    && got['crossing one'] === 'paragraph about the road' && got['crossing two'] === 'the road and the sea', got);
}

// C4
{
  const text = ['She said the sea lends [@card1]. Then nothing [@card2], and more.', 'A claim.[^1] Another[^2] here.', '', '[^1]: The first note, with its words.', '[^2]: The second note.', '[^9]: A note nobody cites.'].join('\n');
  const marks = [
    on(text, 'the sea lends [@card1]', 'cite and stop', 'c'),
    on(text, 'claim.[^1]', 'note mark', 'd'),
    on(text, 'first note, with', 'on a note', 'e'),
    on(text, 'nobody cites', 'loose', 'f'),
    on(text, 'Then nothing', 'plain', 'g'),
  ];
  for (const chicago of [false, true]) {
    const r = both(text, marks, { chicago });
    const doc = r.with['word/document.xml'];
    const got = Object.fromEntries(commentsOf(r.with).map((c) => [c.said, inside(doc, c.id)]));
    const sameWords = words(r.with) === words(r.without);
    const notesSame = (doc.match(/<w:footnoteReference /g) ?? []).length === (r.without['word/document.xml'].match(/<w:footnoteReference /g) ?? []).length;
    ok(`C4${chicago ? '' : ''} citations and notes: ${chicago ? 'Chicago' : 'in the text'}`, sameWords && notesSame && Object.keys(got).length === 5 && got.plain === 'Then nothing' && got.loose?.endsWith('nobody cites')
      && !!got['on a note']?.includes('^') && !!got['note mark']?.startsWith('claim.') && !!got['cite and stop']?.startsWith('the sea lends') && nests(doc) && !doc.includes('[@') && !doc.includes('[^'), { got, sameWords, notesSame, a: words(r.with), b: words(r.without) });
  }
  // one line for both ways
  const two = checks.splice(-2);
  ok('C4 a citation keeps its gap and its stop, a note\'s mark stays whole, and a Comment on a note\'s words stands at its mark', two.every((c) => c.pass), two.map((c) => c.detail));
}

// C5
{
  const fig = '```figure:table Tides\n| Day | Height |\n| --- | --- |\n| One | 4 |\n```';
  const text = `Before the table comes this line.\n\n${fig}\n\nAfter the table comes this one.`;
  const marks = [on(text, 'this line.\n\n```figure:table Tides', 'into it', 'm'), on(text, 'Height', 'inside it', 'n'), on(text, '```\n\nAfter the table', 'out of it', 'o')];
  const said = [];
  const made = A.anchorComments({ text, pageSettings: { marks } }, (n) => said.push(n) - 1);
  const block = made.slice(made.indexOf('```figure'), made.indexOf('```', made.indexOf('```figure') + 3) + 3);
  ok("C5 a figure's lines are left whole", block === fig && said.length === 3 && /this line\.\u0010/.test(made), { block, said, made });
}

// C6
{
  const one = 'The first Part has its words.', two = 'The second Part has other words.';
  const said = [];
  const parts = [part('a', one, [on(one, 'first Part', 'on one', 'm')], said, { name: 'One' }), part('b', two, [on(two, 'other words', 'on two', 'n')], said, { name: 'Two' })];
  const all = file(parts, said), only = file(parts, said, ['b']);
  const ids = commentsOf(all).map((c) => c.id);
  ok('C6 only the Parts that go out bring their Comments, each with its own number', commentsOf(all).length === 2 && new Set(ids).size === 2 && commentsOf(only).length === 1 && commentsOf(only)[0].said === 'on two' && inside(only['word/document.xml'], commentsOf(only)[0].id) === 'other words' && !only['word/comments.xml'].includes('on one'),
    { all: commentsOf(all), only: commentsOf(only) });
}

// C7
{
  const text = 'Austen, Jane. *Emma*. 1815.\nBrontë, Anne. *Agnes Grey*. 1847.';
  const said = [];
  const p = part('a', text, [on(text, 'Jane', 'check the dates', 'm')], said, { plain: true });
  p.txt = p.txt.replace(/\*/g, '').split('\n').join('\n\n');
  const f = file([p], said);
  ok('C7 a template Page carries its Comments too', inside(f['word/document.xml'], 0) === 'Jane' && commentsOf(f)[0]?.said === 'check the dates' && !/[\u000E\u0010-]/.test(f['word/document.xml']), { in: inside(f['word/document.xml'], 0), list: commentsOf(f) });
}

// C8
{
  const text = 'Words that stay, and words that were cut.';
  const marks = [on(text, 'Words that stay', null, 'plain'), { id: 'gone', gone: true, at }, { id: 'lost', q: 'something else entirely', pre: 'never ', post: ' there', c: 2, note: 'lost', at }];
  const said = [];
  const made = A.anchorComments({ text, pageSettings: { marks } }, (n) => said.push(n) - 1);
  ok('C8 a plain highlight, a deleted one and one whose words are gone make no Comment', made === text && said.length === 0, { made, said });
}
done();
