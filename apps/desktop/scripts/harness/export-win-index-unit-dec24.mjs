// EXPORT: HER INDEX IN THE WORD FILE (Fable, Dec 24, 1:26 pm: "an Index in Word with page numbers that Word fills in itself"). SCRIPT's real store/bookIndex.ts and reorg/indexActs.ts, the real
// store/wordIndex.ts, reorg/indexWord.ts, proseDoc.ts and proseDocx.ts are transpiled and run over a stand-in store, and the file is read back by this check's own zip and XML readers.
//   W1  Word's own mark stands right after every mention her Index counts, and nowhere else: not at a dropped mention, not in a Section left out
//   W2  the Index's words stand inside one INDEX field of Word's (two columns, a letter over each run); the file asks Word to fill it as it opens; Word's three index styles are declared
//   W3  what stands under an entry is main:sub; "See" and "See also" are written where the number would be, the word italic; an entry with no place is listed; a parent with only sub-entries takes no mark
//   W4  her quote and colon are escaped, a semicolon goes as a comma, brackets are left out
//   W5  her Comments and the marks together: each Comment stands at her words, each mark after its word, and the words are unchanged
//   W6  no mark is ever written inside her hidden formatting, a highlight's or a size span's
//   W7  with no Index going out, or nothing counted, the file holds no field, no mark, no settings part and no index style
//   W8  a mark in a footnote goes with the note into Word's footnotes part
// Run: node scripts/harness/export-win-index-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (rel, mods = {}) => {
  const out = ts.transpileModule(read(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error(`unstubbed import ${p} in ${rel}`); }, module.exports, module);
  return module.exports;
};
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1500)}]`}`);
  const failed = NAMES.length - checks.filter((c) => c.pass).length;
  console.log(!failed && checks.length === NAMES.length ? `\nEXPORT-WIN-INDEX-UNIT VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-INDEX-UNIT VERIFY: FAIL - ${failed}/${NAMES.length} failed`);
  process.exit(!failed && checks.length === NAMES.length ? 0 : 1);
};

// ---- the stand-in store
const DOC = { id: 'doc', title: 'Bread and Brine', docSettings: {} };
const pages = new Map();
const order = [];
const page = (id, name, text, more = {}) => { pages.set(id, { id, projectId: 'doc', text, pageSettings: { name }, ...more }); order.push(id); };

let B, W, IA, IW, M, D, CA, FN, PT;
try {
  const marks = run('../../src/store/marks.ts');
  const acts = run('../../src/store/markActs.ts', { './marks': marks });
  const ops = run('../../src/store/markOps.ts', { './marks': marks, './markActs': acts });
  const runs = run('../../src/store/markRuns.ts');
  const figures = run('../../src/store/figures.ts');
  const notes = run('../../src/reorg/footnotes.ts');
  FN = notes;
  const cites = run('../../src/store/citeMarks.ts', { '../reorg/footnotes': notes });
  const text = run('../../src/reorg/publishingText.ts');
  PT = text;
  B = run('../../src/store/bookIndex.ts');
  M = run('../../src/store/proseDoc.ts', { './inkMarks': run('../../src/store/inkMarks.ts'), './markRuns': runs, '../reorg/publishingText': text, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  CA = run('../../src/store/commentAnchors.ts', { './marks': marks, './markOps': ops, './markRuns': runs, './figures': figures, './citeMarks': cites, '../reorg/footnotes': notes, './proseDoc': M });
  W = run('../../src/store/wordIndex.ts', { './markRuns': runs, './proseDoc': M });
  const lexicon = { deskTerm: (k) => ({ idxPrintSee: 'See', idxPrintSeeAlso: 'See also' })[k] ?? k };
  IA = run('../../src/reorg/indexActs.ts', {
    '../store/docName': { docCalled: (d) => d.title }, '../store/bookIndex': B, '../store/builtSources': { buildsItself: () => false }, '../store/cardKinds': { kindsOn: () => [] }, '../store/cardNames': { nameKey: (s) => s.toLowerCase(), namedCards: () => [] },
    '../store/boxTombstones': { liveBoxes: (x) => x ?? [] }, '../store/prosePdf': { markPages: () => new Map() }, '../store/worldRoomStore': { worldBoardsOf: () => [] }, '../store/deskLexicon': lexicon,
    '../store/wordCount': { wordCount: (s) => (s.match(/\S+/g) ?? []).length }, './publishing': { readPublication: () => null }, './parts': { partsOfDoc: () => order.map((id) => ({ id, name: pages.get(id).pageSettings.name, level: 0 })) },
    '../store/persistence': { generateId: () => 'x', getJournalEntries: () => [...pages.values()], getJournalEntry: (id) => pages.get(id), getProject: (id) => (id === 'doc' ? DOC : undefined), isAutoSet: () => false, saveProject: () => {} },
  });
  IW = run('../../src/reorg/indexWord.ts', { '../store/bookIndex': B, '../store/deskLexicon': lexicon, '../store/wordIndex': W, './indexActs': IA });
  D = run('../../src/store/proseDocx.ts', { './inkMarks': run('../../src/store/inkMarks.ts'), './zipStore': run('../../src/store/zipStore.ts'), './pageGeometry': run('../../src/store/pageGeometry.ts'), './proseDoc': M, './markRuns': runs, './wordIndex': W });
} catch (e) {
  for (const n of NAMES) ok(`${n}: the modules load`, false, String((e && e.stack) || e));
  done();
}

// ---- this check's own readers: a stored zip, and a document's words with each of Word's fields in its place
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
const plainXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
/** The document as one line: her words; «…» for an XE mark's words ({…} round italic ones); ⟦ and ⟧ where the INDEX field opens its result and closes; ¶ at each paragraph's end; ‹c› and ‹/c› round a Comment. */
const flat = (xml) => {
  let out = '', field = [];
  for (const m of xml.matchAll(/<w:fldChar w:fldCharType="(\w+)"\/>|<w:instrText xml:space="preserve">([^<]*)<\/w:instrText>|<w:t xml:space="preserve">([^<]*)<\/w:t>|<\/w:p>|<w:commentRange(Start|End)[^>]*\/>|<w:rPr>(<w:i\/>)<\/w:rPr>(?=<w:instrText)/g)) {
    const [all, type, instr, words, range, italic] = m;
    if (italic) { if (field.length) field[field.length - 1].it = true; continue; }
    if (type === 'begin') field.push({ said: '', open: false });
    else if (type === 'separate') { const f = field[field.length - 1]; f.open = true; out += `⟦${f.said.trim()}|`; }
    else if (type === 'end') { const f = field.pop(); out += f.open ? '⟧' : `«${f.said.trim()}»`; }
    else if (instr !== undefined) { const f = field[field.length - 1]; f.said += f.it ? `{${plainXml(instr)}}` : plainXml(instr); f.it = false; }
    else if (words !== undefined) out += plainXml(words);
    else if (range) out += range === 'Start' ? '‹c›' : '‹/c›';
    else if (all === '</w:p>') out += '¶';
  }
  return out;
};
const bare = (s) => s.replace(/«[^»]*»/g, '');

// ---- the Doc every check reads
page('c1', 'The Quay', 'Maren salted the cod on the quay. The brine was strong. Brine is only salt.\n\nThe brinery was shut.');
page('c2', 'The Lids', 'At the quay the herring went into brine. Maren counted them.');
page('c3', 'Left Out', 'No brine goes out from here.');
page('ix', 'Index', '');
const at = '2026-12-24T00:00:00.000Z';
let index = B.emptyIndex();
const add = (term, id) => { index = B.addEntry(index, term, at, id).index; };
add('brine', 'brine'); add('Maren', 'maren'); add('cod', 'cod'); add('salted', 'salted'); add('herring', 'herring'); add('Nobody', 'nobody'); add('fish', 'fish');
index = B.putUnder(index, 'salted', 'cod', at);
index = B.putUnder(index, 'herring', 'fish', at);
index = B.seeAlso(index, 'brine', 'maren', true, at);
index = B.seeAlso(index, 'nobody', 'brine', true, at);
// the second "brine" of the first Section is dropped
const first = B.mentionsOf(['brine'], [{ id: 'c1', text: pages.get('c1').text }], true);
index = B.dropMention(index, 'brine', first[1], at);
add('Ottoline', 'never');
DOC.docSettings = { index };

/** The Word file for the Sections chosen, as reorg/publishing.ts makes it: each Section's words with her marks (and her Comments, when asked), her Index's words as SCRIPT prints them without pages. */
const make = (ids, { comments = false, plan = 'made' } = {}) => {
  const made = plan === 'none' ? null : IW.wordIndexFor('doc', ids);
  const said = [];
  const parts = order.map((id) => {
    const e = pages.get(id);
    let text = id === 'ix' ? IA.indexWords(IA.indexPrint('ix', 'doc', { ids, numbers: false })) : e.text;
    if (comments && id !== 'ix') text = CA.anchorComments({ ...e, text }, (note) => said.push(note) - 1);
    if (made) text = made.mark(id, text);
    const nb = FN.readNotes(text);   // her note lines leave the words, as reorg/publishing.ts has it
    const body = nb.notes.length ? FN.writeMarkers(nb.body, nb.notes.map((n) => n.label), PT.noteMarker) : text;
    const noted = nb.notes.map((n) => ({ label: n.label, endnote: n.endnote, md: n.text, txt: n.text, html: n.text }));
    return { id, name: e.pageSettings.name, level: 0, md: body, txt: body, src: body, ...(noted.length ? { notes: noted } : {}), ...(made && id === 'ix' ? { wordIndex: true } : {}) };
  });
  const bytes = D.proseDocx(DOC.title, parts, ids, null, null, said, undefined, made?.plan ?? null);
  const files = unzip(bytes);
  return { files, flat: flat(files['word/document.xml']), made };
};

try {
  const all = make(['c1', 'c2', 'ix']);
  const count = (s) => all.flat.split(s).length - 1;
  ok('W1 Word’s own mark stands right after every mention her Index counts, and nowhere else',
    all.flat.includes('The brine«XE "brine"» was strong. Brine is only salt') && all.flat.includes('into brine«XE "brine"». Maren«XE "Maren"» counted')
    && count('«XE "brine"»') === 2 && count('«XE "Maren"»') === 2 && !all.flat.includes('brinery«') && !make(['c1', 'c3', 'ix']).flat.includes('into brine«'),
    { flat: all.flat });

  const open = all.flat.indexOf('⟦INDEX \\h "A" \\c "2"|'), close = all.flat.indexOf('⟧');
  const inside = all.flat.slice(open, close);
  ok('W2 the Index’s words stand inside one INDEX field, the file asks Word to fill it, and Word’s index styles are declared',
    open > 0 && close > open && all.flat.indexOf('⟦', open + 1) === -1 && bare(inside).includes('brine') && bare(inside).includes('salted') && !bare(all.flat.slice(0, open)).includes('See')
    && /<w:updateFields w:val="true"\/>/.test(all.files['word/settings.xml'] ?? '') && all.files['[Content_Types].xml'].includes('/word/settings.xml') && all.files['word/_rels/document.xml.rels'].includes('Target="settings.xml"')
    && ['index heading', 'index 1', 'index 2'].every((n) => all.files['word/styles.xml'].includes(`<w:name w:val="${n}"/>`)),
    { flat: all.flat, names: Object.keys(all.files) });

  // they stand at the end of the paragraph above the field (her Index's heading), so that Word's own break leaves no blank line under it
  const loose = (all.flat.match(/(?<=¶Index)(?:«[^»]*»)+(?=¶⟦INDEX)/)?.[0] ?? '').split(/(?<=»)/);
  ok('W3 sub-entries are main:sub; "See" and "See also" stand where the number would, the word italic; an entry with no place is listed; these stand in the paragraph above the field; a parent with only sub-entries takes no mark',
    count('«XE "cod:salted"»') === 1 && all.flat.includes('Maren«XE "Maren"» salted«XE "cod:salted"»') && all.flat.includes('cod«XE "cod"»') && all.flat.includes('herring«XE "fish:herring"»') && !all.flat.includes('«XE "fish"')
    && J(loose) === J(['«XE "brine" \\t "{See also} Maren"»', '«XE "Nobody" \\t "{See} brine"»', '«XE "Ottoline" \\t ""»']),
    { loose, flat: all.flat });

  index = B.addEntry(B.emptyIndex(), 'salt', at, 'q').index;
  index = B.rename(index, 'q', 'salt: the "grey" kind; [bay]', at);
  DOC.docSettings = { index };
  const odd = make(['c1', 'ix']);
  ok('W4 her quote and colon are escaped, a semicolon goes as a comma, brackets are left out',
    odd.flat.includes('salt«XE "salt\\: the \\"grey\\" kind, bay"»'), { flat: odd.flat });

  index = B.addEntry(B.emptyIndex(), 'brine', at, 'brine').index;
  index = B.addEntry(index, 'quay', at, 'quay').index;
  DOC.docSettings = { index };
  const c1 = pages.get('c1');
  const quote = 'on the quay. The brine';
  const from = c1.text.indexOf(quote);
  c1.pageSettings.marks = [{ id: 'm1', q: quote, pre: c1.text.slice(Math.max(0, from - 24), from), post: c1.text.slice(from + quote.length, from + quote.length + 24), c: 1, note: 'Which quay?', at }];
  const withComments = make(['c1', 'ix'], { comments: true }), without = make(['c1', 'ix']);
  const words = (f) => bare(f.flat).replace(/‹\/?c›/g, '');
  ok('W5 her Comments and the marks together: the Comment stands round her words, each mark after its word, and the words are unchanged',
    withComments.flat.includes('‹c›on the quay«XE "quay"». The brine«XE "brine"»‹/c›') && words(withComments) === words(without) && /w:comment w:id="0"/.test(withComments.files['word/comments.xml'] ?? ''),
    { flat: withComments.flat });
  delete c1.pageSettings.marks;

  const was = c1.text;
  c1.text = 'He took [a size]{.size-14} and a ==size== of rope.';
  index = B.addEntry(B.emptyIndex(), 'size', at, 'size').index;
  DOC.docSettings = { index };
  const sized = make(['c1', 'ix']), untouched = make(['c1', 'ix'], { plan: 'none' });
  c1.text = '#a. a first thing';
  index = B.addEntry(B.emptyIndex(), 'a', at, 'a').index;
  DOC.docSettings = { index };
  const listed = make(['c1', 'ix']), plain = make(['c1', 'ix'], { plan: 'none' });
  ok('W6 no mark is written inside her hidden formatting or a list’s marker: her words as she wrote them, a mark after each said word',
    (sized.flat.match(/size«XE "size"»/g) ?? []).length === 2 && !sized.flat.includes('.size') && bare(sized.flat).split('¶').slice(0, 3).join('¶') === bare(untouched.flat).split('¶').slice(0, 3).join('¶')
    && (listed.flat.match(/«XE "a"»/g) ?? []).length === 1 && listed.flat.includes('a«XE "a"» first thing') && bare(listed.flat).split('¶').slice(0, 3).join('¶') === bare(plain.flat).split('¶').slice(0, 3).join('¶'),
    { sized: sized.flat, untouched: untouched.flat, listed: listed.flat, plain: plain.flat });
  c1.text = 'The herring came in.[^a] Then the brine.\n\n[^a]: Brine was dear that year.';
  index = B.addEntry(B.emptyIndex(), 'brine', at, 'brine').index;
  DOC.docSettings = { index };
  const noted = make(['c1', 'ix']), foot = flat(noted.files['word/footnotes.xml'] ?? '');
  ok('W8 a mark in her footnote goes with the note into Word’s footnotes, and one in her words stays in the words', noted.flat.includes('Then the brine«XE "brine"».') && foot.includes('Brine«XE "brine"» was dear that year.') && !noted.flat.includes('dear that year'), { words: noted.flat, foot });
  c1.text = was;

  index = B.addEntry(B.emptyIndex(), 'kraken', at, 'k').index;
  DOC.docSettings = { index };
  const nothing = make(['c1', 'ix']), off = make(['c1', 'c2'], { plan: 'none' });
  const clean = (f) => !/fldChar|instrText| XE /.test(f.files['word/document.xml']) && !f.files['word/settings.xml'] && !/index heading|index 1/.test(f.files['word/styles.xml']) && !f.files['word/_rels/document.xml.rels'].includes('settings');
  ok('W7 with no Index going out, or nothing counted, the file holds no field, no mark, no settings part and no index style',
    nothing.made === null && clean(nothing) && clean(off), { made: nothing.made, names: Object.keys(nothing.files) });
} catch (e) {
  ok('W0 the checks ran', false, String((e && e.stack) || e));
}
done();
