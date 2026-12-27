// EXPORT: AS A SUBMISSION (Fable, Dec 24, wave four): her prose as the manuscript a fiction editor asks for, in Word and PDF. No browser; the real writers, the real faces.
//   U1  who is offered it: a prose Page or Project of them; never a poem, a paper, a screenplay or a Board; a book or a story by what she made
//   U2  the running head's surname and title words, and "About N words"
//   U3  a story arranged: every line its own paragraph, each kind of break line one centred # (two together are one), Sections run on as scenes, END last, her italics kept, her Page's look left behind
//   U4  a book arranged: the Title Page alone, each chapter on a page of its own with its name, her own same heading not said twice
//   U5  the PDF in Times: the first page's corners, title and story; double spaced, half-inch first lines, inside one-inch margins; the head from page 2
//   U6  the PDF in Courier Prime
//   U7  a book's PDF: no number on the Title Page, chapter one a third of the way down and numbered 1
//   U8  the Word file: its page, its spacing, its head, its two parts for a book
//   U9  the Word file in Courier Prime, with the face a computer without it uses
//   U10 a book's Front Matter, Back Matter, Dedication and Epigraph print their words on a page of their own, never their Section's name
//   C1  the ordinary Word file's parts are byte for byte what they were
//   C2  the ordinary PDF is byte for byte what it was
// Run: node scripts/harness/export-win-submission-unit-dec24.mjs (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const checks = [];
const NAMES = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8', 'U9', 'U10', 'C1', 'C2'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nEXPORT-WIN-SUBMISSION-UNIT-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-SUBMISSION-UNIT-DEC24 VERIFY: FAIL - ${NAMES.length - passed} of ${NAMES.length} not passed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const bundle = async (contents) => {
  const res = await build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)persistence(\/entries)?$/ }, () => ({ path: 'store', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'module.exports = {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
};
globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
const sum = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

// a stored (not compressed) zip, as store/zipStore.ts writes it: name to text
function unzip(bytes) {
  const b = Buffer.from(bytes), out = {};
  for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28);
    const from = at + 30 + name + extra;
    out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
    at = from + size;
  }
  return out;
}

const NOTE = { label: '1', endnote: false, md: 'The note itself.', txt: 'The note itself.', html: '' };
const part = (id, name, md, more = {}) => ({ id, name, level: 0, md, txt: md, html: '', words: md.split(/\s+/).filter(Boolean).length, ...more });
const CONTROL = [
  part('a', 'One', '## A Head\n\nFirst *it* paragraph.\u00011\u0002\nSecond line of it.\n\n- a bullet\n\n> a quote\n\n>< centred\n\n* * *\n\nLast **bold** words.', { notes: [NOTE] }),
  part('b', '', 'Plain words after.\n\nAnd more of them, with enough length that the line has to wrap onto a second line of the page before it ends here.'),
];
const STORY = [
  part('p1', 'Opening', 'The tide was *out*.\nShe walked on the flats and counted the boats that had not come home since the storm of the winter before.\n\n* * *\n\nMara said nothing.\u00011\u0002\n\n\t\tShe typed two tabs.\n\n***', { notes: [NOTE], face: 'Lora', size: 14, page: { lineSpacing: 1 } }),
  part('p2', 'Turn', '---\n\nThen the gulls.\n~\n>< * * *\n\n>< A line she centred\n\n## Her own head\n\nAfter it.'),
];
const words = (n) => Array.from({ length: n }, (_, i) => `word${i % 9}`).join(' ');
const BOOK = [part('c1', 'Chapter 1', `## Chapter 1\n\n${words(420)}`), part('c2', 'Chapter 2', words(60))];
const SHEET = { contact: ['Ada Marsh', '14 Quay Street', 'ada@example.org'], words: '', title: 'The Late Ferry', author: 'Ada Marsh' };

// a zip carries the time it was made, so a file is summed by its parts: each name and what is in it
const partSum = (bytes) => { const z = unzip(bytes); return sum(Object.keys(z).sort().map((k) => `${k}\n${z[k]}`).join('\n')); };

const run = async () => {
  const OLD = await bundle("export { proseDocx } from './store/proseDocx'; export { prosePdf } from './store/prosePdf'; export { prosePdfFonts } from './store/prosePdfFonts';");
  const courier = await OLD.prosePdfFonts();
  const docxNow = partSum(OLD.proseDocx('Control', CONTROL, null));
  const pdfNow = sum(OLD.prosePdf('Control', CONTROL, null, courier).bytes);
  // SUPERSEDED (EXPORT, Dec 24: a Word file now marks her Sections with hidden bookmarks, so it comes back as the same ones; nothing of them shows in Word). The line as it stood:
  //> ok('C1', docxNow === 'aff7389f2e1c803c3a5c1bebdc258c222ce092ba1bf959e13d26665e9e24e69e', { docxNow });
  // successor: the same file, summed with those bookmarks taken out
  const marked = unzip(OLD.proseDocx('Control', CONTROL, null));
  const unmarked = sum(Object.keys(marked).sort().map((k) => `${k}\n${marked[k].replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n'));
  // SUPERSEDED (EXPORT, Dec 26; Fable, 12:14 am: a break between scenes is centred whatever she wrote). The control has a * * * line, now centred: the one difference in its Word parts (a jc center). The line as it stood:
  //> ok('C1', unmarked === 'aff7389f2e1c803c3a5c1bebdc258c222ce092ba1bf959e13d26665e9e24e69e', { unmarked });
  // SUPERSEDED (EXPORT, Dec 26; Fable, 4:08 am: the last line of a list leaves the room any paragraph leaves). The style sheet's list line is Word's own contextualSpacing now: the one difference in the Word parts,
  // put back here before the sum. The line as it stood:
  //> ok('C1', unmarked === 'cc9991d36cdd271ca51dc9335355d40a5f3138f3317944040013248c50e1a291', { unmarked });
  const LIST = '<w:pPr><w:contextualSpacing/></w:pPr></w:style>', styled = marked['word/styles.xml'] ?? '';
  const asWas = sum(Object.keys(marked).sort().map((k) => `${k}\n${(k === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : marked[k]).replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n'));
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: a Section's name and her headings take a head's own room). The one difference in the Word parts is the two heads' spacing, put back here before the sum. The line as it stood:
  //> ok('C1', asWas === 'cc9991d36cdd271ca51dc9335355d40a5f3138f3317944040013248c50e1a291' && styled.split(LIST).length === 2, { unmarked, asWas });
  const HEAD = /<w:spacing w:before="(?:420|0)" w:after="140" w:line="240" w:lineRule="auto"\/>/g, AS_STOOD = '<w:spacing w:line="384" w:lineRule="auto"/>', bodyXml = marked['word/document.xml'] ?? '';
  const beforeHeads = sum(Object.keys(marked).sort().map((k) => `${k}\n${(k === 'word/styles.xml' ? styled.replace(LIST, '<w:pPr><w:spacing w:after="0"/></w:pPr></w:style>') : k === 'word/document.xml' ? bodyXml.replace(HEAD, AS_STOOD) : marked[k]).replace(/<w:bookmarkStart w:id="9\d+" w:name="_Wz\w+"\/><w:bookmarkEnd w:id="9\d+"\/>/g, '')}`).join('\n'));
  ok('C1', beforeHeads === 'cc9991d36cdd271ca51dc9335355d40a5f3138f3317944040013248c50e1a291' && (bodyXml.match(HEAD) ?? []).length === 2 && styled.split(LIST).length === 2, { unmarked, asWas, beforeHeads });
  // SUPERSEDED (EXPORT, Dec 26, the same): in its PDF the * * * moves from the left margin to the centre, nothing else. The line as it stood:
  //> ok('C2', pdfNow === 'd3063979c11580878bcbad3aeb00f037d8c1f19a3cf0cad8becc2f42fea9d6de', { pdfNow });
  // SUPERSEDED (EXPORT, Dec 27, the same): in its PDF the lines under the two heads move, nothing else (compared run for run: the same words, places across, sizes and faces). The line as it stood:
  //> ok('C2', pdfNow === '906ff4e833d300eaa05700b122892fe114d06120819d45ff24d19354385f3e96', { pdfNow });
  ok('C2', pdfNow === '724b9c6430e71ff1714c99b840eddd48363f967a67eca84f472742c54744f11c', { pdfNow });

  let N;
  try { N = await bundle("export * from './store/submission'; export * from './store/submissionFacts'; export { submissionDocx, submissionPdf } from './store/submissionFiles'; export { tinosPdfFonts } from './store/prosePdfFonts';"); }
  catch (e) { for (const n of NAMES.filter((x) => !x.startsWith('C'))) ok(n, false, String(e?.message ?? e).slice(0, 200)); return; }

  // U1
  const page = { pageType: undefined, menuType: null, style: null, set: null, parts: [{ id: 'x', name: 'Salt', words: 500 }], ids: null };
  const facts = (more) => N.factsOf({ ...page, ...more });
  const offered = {
    story: facts({}).offered, untyped: facts({ menuType: 'story' }).offered, article: facts({ menuType: 'article', style: 'ap' }).offered,
    poem: facts({ menuType: 'poem' }).offered, paper: facts({ menuType: 'paper' }).offered, mla: facts({ style: 'mla' }).offered,
    script: facts({ pageType: 'script' }).offered, board: facts({ pageType: 'board' }).offered, titleOnly: facts({ parts: [{ id: 't', name: 'Title Page', words: 6, titlePage: true }] }).offered,
  };
  const set = { kind: 'other', title: 'Salt Road' };
  const two = [{ id: 'a', name: 'Part 1', words: 900 }, { id: 'b', name: 'Part 2', words: 400 }];
  const titled = [{ id: 't', name: 'Title Page', words: 9, titlePage: true, sheet: SHEET }, ...two];
  const shape = {
    parts: facts({ set, parts: two }).book, chapters: facts({ set, parts: [{ id: 'a', name: 'Chapter 1', words: 9 }] }).book,
    bookKind: facts({ set: { ...set, kind: 'book' }, parts: two }).book, titledTwo: facts({ set, parts: titled }).book, lone: facts({ parts: [{ id: 'a', name: 'Chapter 1', words: 9 }] }).book,
  };
  const f = facts({ set, parts: titled }), bare = facts({});
  ok('U1', offered.story && offered.untyped && offered.article && !offered.poem && !offered.paper && !offered.mla && !offered.script && !offered.board && !offered.titleOnly
    && !shape.parts && shape.chapters && shape.bookKind && shape.titledTwo && !shape.lone && f.title === 'The Late Ferry' && f.words === 1300 && bare.title === 'Salt', { offered, shape, f, bare });

  // U2
  const names = ['Ada Marsh', 'Ursula K. Le Guin', 'Ludwig van der Berg Jr.', 'Al Smith', 'Plato', ''].map(N.surname);
  const heads = ['The Late Ferry', 'The Adventures of Tom Sawyer', 'Salt', 'A Room, With Light', 'The'].map(N.headTitle);
  const counts = [1, 60, 4287, 19960, 61600].map(N.aboutWords);
  const asked = N.frontOf(bare, { face: 'times', name: ' Ada Marsh ', contact: 'ada@example.org', typed: 'My Story' });
  const own = N.frontOf(f, { face: 'courier', name: 'Someone Else', contact: 'elsewhere', typed: 'My Story' });
  ok('U2', JSON.stringify(names) === JSON.stringify(['Marsh', 'Le Guin', 'van der Berg', 'Smith', 'Plato', ''])
    && JSON.stringify(heads) === JSON.stringify(['Late Ferry', 'Adventures', 'Salt', 'Room', 'The'])
    && JSON.stringify(counts) === JSON.stringify(['1 word', '60 words', 'About 4,300 words', 'About 20,000 words', 'About 62,000 words'])
    && asked.author === 'Ada Marsh' && JSON.stringify(asked.contact) === JSON.stringify(['Ada Marsh', 'ada@example.org']) && asked.title === 'Salt'
    && own.author === 'Ada Marsh' && own.contact.length === 3 && own.words === 'About 1,300 words', { names, heads, counts, asked, own });

  // U3
  const front = { face: 'times', author: 'Ada Marsh', contact: ['Ada Marsh', '14 Quay Street'], words: 'About 100 words', title: 'The Late Ferry', book: false };
  const m = N.manuscript(STORY, null, front);
  const text = (b) => b.lines.map((l) => l.map((s) => s.text).join('')).join(' / ');
  const flat = m.doc.blocks.map((b) => `${b.align === 'center' ? '^' : ''}${b.tabs ? `>${b.tabs}:` : ''}${text(b)}`);
  // p1 ends "***", p2 begins "---": with the Section's own edge that is one break; "~" and "* * *" together are one
  const want = ['Ada Marsh / 14 Quay Street', '^The Late Ferry / by / Ada Marsh', '>1:The tide was out.', '>1:She walked on the flats and counted the boats that had not come home since the storm of the winter before.', '^#', '>1:Mara said nothing.',
    '>2:She typed two tabs.', '^#', '>1:Then the gulls.', '^#', '^A line she centred', '^Her own head', '>1:After it.', '^END'];
  const dressed = m.doc.blocks.flatMap((b) => b.lines.flat()).filter((s) => s.font || s.points != null || s.cm);
  ok('U3', JSON.stringify(flat) === JSON.stringify(want) && dressed.length === 0 && m.doc.blocks.some((b) => b.lines.flat().some((s) => s.italic && s.text === 'out'))
    && m.doc.footnotes.length === 1 && m.head === 'Marsh / Late Ferry / ' && m.doc.tail === m.doc.blocks.length - 1, { flat, head: m.head, dressed, notes: m.doc.footnotes.length });

  // U4
  const bm = N.manuscript(BOOK, null, { ...front, book: true });
  const bflat = bm.doc.blocks.map((b) => `${b.sec}${b.fresh ? '*' : ''}${b.place ? `(${b.place})` : ''}${text(b).slice(0, 14)}`);
  ok('U4', bm.doc.blocks[0].sec === 0 && bm.doc.blocks[1].sec === 0 && bm.doc.blocks.slice(2).every((b) => b.sec === 1)
    && bm.doc.blocks.filter((b) => b.fresh).map(text).join('|') === 'Chapter 1|Chapter 2' && bm.doc.blocks.filter((b) => text(b) === 'Chapter 1').length === 1, { bflat });

  // U10
  const fm = N.manuscript([part('f', 'Front Matter', '>< For my mother.'), part('d', 'Dedication', 'To the harbour.'), ...BOOK, part('z', 'Back Matter', 'She still walks the flats.')], null, { ...front, book: true });
  const named = fm.doc.blocks.map(text), fresh = fm.doc.blocks.filter((b) => b.fresh).map(text);
  ok('U10', !named.some((s) => /^(front matter|back matter|dedication|epigraph)$/i.test(s)) && JSON.stringify(fresh) === JSON.stringify(['For my mother.', 'To the harbour.', 'Chapter 1', 'Chapter 2', 'She still walks the flats.'])
    && fm.doc.blocks.filter((b) => b.fresh).every((b) => b.place === 'chapter'), { fresh, named: named.slice(0, 8) });

  // U5, U6
  const tinos = await N.tinosPdfFonts();
  const rows = (p) => { const by = new Map(); for (const r of p.runs) { const y = Math.round(r.y * 10) / 10; by.set(y, [...(by.get(y) ?? []), r]); } return [...by].sort((a, b) => b[0] - a[0]).map(([y, rs]) => ({ y, x: Math.min(...rs.map((r) => r.x)), t: rs.sort((a, b) => a.x - b.x).map((r) => r.text).join('') })); };
  const widthOf = (fonts, t, size = 12) => [...t].reduce((n, c) => { const f0 = [fonts[0], fonts[1]].find((f) => f.glyphs.has(c.codePointAt(0))); return n + ((f0?.advance?.get(f0.glyphs.get(c.codePointAt(0))) ?? 600) * size) / 1000; }, 0);
  const long = N.manuscript([...STORY, part('p3', '', words(700))], null, front);
  const pdf = N.submissionPdf(long, tinos);
  const one = rows(pdf.pages[0]), two_ = rows(pdf.pages[1]);
  const latin = Buffer.from(pdf.bytes).toString('latin1');
  const at = (list, t) => list.find((r) => r.t.startsWith(t));
  const wordsRun = pdf.pages[0].runs.find((r) => r.text === 'About 100 words');
  const headRun = pdf.pages[1].runs.find((r) => r.text === 'Marsh / Late Ferry / 2');
  const body = one.filter((r) => r.y < at(one, 'Ada Marsh').y && r.y < (at(one, 'by')?.y ?? 0) - 1);
  const gaps = two_.slice(2).map((r, i) => Math.round((two_[i + 1].y - r.y) * 10) / 10);
  const inside = pdf.pages.every((p) => p.runs.every((r) => r.x >= 71.9 && r.x + widthOf(tinos, r.text, r.size ?? 12) <= 540.6 && r.y >= 36));
  ok('U5', latin.includes('+Tinos') && !latin.includes('CourierPrime') && at(one, 'Ada Marsh')?.x === 72 && at(one, 'Ada Marsh').y === 711 && wordsRun && Math.abs(wordsRun.x + widthOf(tinos, wordsRun.text) - 540) < 0.6 && wordsRun.y === 711
    && at(one, 'The Late Ferry').y > 396 && at(one, 'The Late Ferry').y < 460 && at(one, 'The tide').x === 108 && !at(one, 'Marsh /') && headRun && headRun.y > 740 && Math.abs(headRun.x + widthOf(tinos, headRun.text) - 540) < 0.6
    && gaps.length > 8 && gaps.every((g) => g === 27.6) && inside && pdf.pages[0].family?.includes('Tinos') && rows(pdf.pages.at(-1)).at(-1).t === 'END', { one: one.slice(0, 8), gaps: [...new Set(gaps)], headRun, wordsRun, pages: pdf.pages.length, body: body.length });
  const cm = N.manuscript([...STORY, part('p3', '', words(700))], null, { ...front, face: 'courier' });
  const cpdf = N.submissionPdf(cm, courier);
  const c1 = rows(cpdf.pages[0]), c2 = rows(cpdf.pages[1]);
  const cgaps = c2.slice(2).map((r, i) => Math.round((c2[i + 1].y - r.y) * 10) / 10);
  ok('U6', Buffer.from(cpdf.bytes).toString('latin1').includes('+CourierPrime') && at(c1, 'The tide').x === 108 && cgaps.every((g) => g === 24) && !cpdf.pages[0].family
    && cpdf.pages.every((p) => p.runs.every((r) => r.x + [...r.text].length * 7.2 <= 540.1)) && cpdf.pages[1].runs.some((r) => r.text === 'Marsh / Late Ferry / 2' && Math.abs(r.x + r.text.length * 7.2 - 540) < 0.1), { cgaps: [...new Set(cgaps)], c1: c1.slice(0, 6) });

  // U7
  const bpdf = N.submissionPdf(bm, tinos);
  const b1 = rows(bpdf.pages[0]), b2 = rows(bpdf.pages[1]);
  const chapterTwo = bpdf.pages.map(rows).find((r) => r.some((x) => x.t === 'Chapter 2'));
  ok('U7', !b1.some((r) => r.t.startsWith('Marsh /') || r.t.startsWith('Chapter')) && at(b1, 'The Late Ferry') && b2.some((r) => r.t === 'Marsh / Late Ferry / 1') && at(b2, 'Chapter 1').y === 528
    && chapterTwo && at(chapterTwo, 'Chapter 2').y === 528 && bpdf.pages.length >= 4, { pages: bpdf.pages.length, b1, b2: b2.slice(0, 4) });

  // U8, U9
  const word = unzip(N.submissionDocx(long));
  const d = word['word/document.xml'], st = word['word/styles.xml'], h = Object.entries(word).filter(([k]) => /header\d\.xml$/.test(k)).map(([, v]) => v);
  const bword = unzip(N.submissionDocx(bm)), bd = bword['word/document.xml'];
  const u8 = {
    face: st.includes('w:ascii="Times New Roman"') && !st.includes('Courier'), spacing: st.includes('w:after="0" w:line="480" w:lineRule="auto"') && st.includes('<w:widowControl w:val="0"/>'),
    indent: d.includes('w:firstLine="720"'), head: h.some((x) => x.includes('Marsh / Late Ferry / ') && x.includes('PAGE')), titlePg: d.includes('<w:titlePg/>'),
    marks: (d.match(/>#<\/w:t>/g) ?? []).length === 4 && d.includes('>END</w:t>'), words: d.includes('About 100 words') && d.includes('<w:tab w:val="right" w:pos="9360"/>'), italic: /<w:i\/>[^]*?>out<\/w:t>/.test(d),
    clean: !d.includes('Lora') && !d.includes('w:highlight') && !d.includes('commentRangeStart') && !d.includes('Opening') && !d.includes('<w:sz w:val="28"/>'), note: !!word['word/footnotes.xml']?.includes('The note itself.'),
    book: (bd.match(/<w:sectPr>/g) ?? []).length === 2 && bd.includes('<w:pgNumType w:start="1"/>') && (bd.match(/<w:pageBreakBefore\/>/g) ?? []).length === 1,
  };
  ok('U8', Object.values(u8).every(Boolean), u8);
  const cword = unzip(N.submissionDocx(cm));
  ok('U9', cword['word/styles.xml'].includes('w:ascii="Courier Prime"') && cword['word/styles.xml'].includes('w:line="480" w:lineRule="exact"') && !!cword['word/fontTable.xml']?.includes('<w:altName w:val="Courier New"/>')
    && cword['[Content_Types].xml'].includes('fontTable+xml') && cword['word/_rels/document.xml.rels'].includes('fontTable.xml') && !word['word/fontTable.xml'], Object.keys(cword));
};
try { await run(); } catch (e) { for (const n of NAMES.filter((x) => !checks.some((c) => c.name === x))) ok(n, false, String(e?.stack ?? e).slice(0, 700)); }
done();
