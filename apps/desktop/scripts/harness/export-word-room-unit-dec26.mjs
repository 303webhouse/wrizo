// THE ROOM AFTER A LIST AND A TABLE, IN WORD (EXPORT; Fable, Dec 26, 4:08 am: "The last line of a list, and a table, should leave the room any paragraph leaves (12 points). Word's own way for a list is
// contextualSpacing with the ordinary space after"). No browser: the real store/proseDoc.ts and store/proseDocx.ts, the Word file's words read back.
//   WR1  Word's list style keeps the ordinary room after a list, and none between its own lines (contextualSpacing)
//   WR2  a heading and a line after a table keep the room above them
//   WR3  so does a line after a note under a table
//   WR4  under a paper guide, where paragraphs stand close, nothing is added
// (Fable, Dec 26, 7:54 am: "a block that is tight (a list's, or close) and is followed by one that is not keeps the paragraph's room under it"; not under a paper guide, not before a name a third down)
//   WR5  a list's last line keeps the room before a paragraph, before a heading and at the end of the document
//   WR6  where she picks Indented, the indented paragraph before a heading or a quotation keeps the room under it; the others stand close, one before a list too (a list is tight, as the PDF has it);
//        before a name a third down, none
//   WR7  her lines typed one under another stay close where she picks Justified, in Word and in the PDF
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
//> const done = () => { console.log(fails || count !== 4 ? `\nEXPORT-WORD-ROOM-UNIT-DEC26 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WORD-ROOM-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 4 ? 1 : 0); };
// SUPERSEDED (three rows more, Fable's 7:54): the count is seven
const done = () => { console.log(fails || count !== 7 ? `\nEXPORT-WORD-ROOM-UNIT-DEC26 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-WORD-ROOM-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 7 ? 1 : 0); };

const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { applyStyleGuide } from './reorg/docKindActs';",
        "export { publicationPrint } from './reorg/publishing';",
        "export { formatted } from './reorg/docFormat';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\/countDoc$/ }, () => ({ path: 'count', namespace: 'count' })); b.onLoad({ filter: /.*/, namespace: 'count' }, () => ({ loader: 'js', contents: 'export const countDoc = async () => null; export const startPages = () => new Map();' }));
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });

  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
  };
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;

  const TABLE = '```figure:table Boats\n| Month | Boats |\n| --- | --- |\n| May | 12 |\n```';
  const NOTED = '```figure:table Nets\n{note=Counted%20by%20hand.}\n| Net | Mended |\n| --- | --- |\n| Drift | yes |\n```\nAfter the nets came the sails.';
  const BODY = `The boats came in.\n- ropes\n- nets\n## Timeline\n#. Mend the net\n#. Sail\n${TABLE}\n## Team\nTwo of them.\n${TABLE}\nA line after it.`;
  const make = (guide, text) => {
    const doc = S.createBinder('The Quay');
    const page = S.createBinderPage(doc.id, 'manuscript');
    const e = S.getJournalEntry(page.id);
    S.saveJournalEntry({ ...e, text, pageSettings: { ...e.pageSettings, name: 'One' } });
    if (guide) S.applyStyleGuide(page.id, guide);
    return page.id;
  };
  const partOf = (bytes, want) => {
    const buf = Buffer.from(bytes);
    let i = 0;
    while (i + 4 <= buf.length && buf.readUInt32LE(i) === 0x04034b50) {
      const size = buf.readUInt32LE(i + 18), nl = buf.readUInt16LE(i + 26), el = buf.readUInt16LE(i + 28);
      const name = buf.subarray(i + 30, i + 30 + nl).toString('utf8'), start = i + 30 + nl + el;
      if (name === want) return buf.subarray(start, start + size).toString('utf8');
      i = start + size;
    }
    return '';
  };
  const paras = (xml) => [...xml.matchAll(/<w:p>.*?<\/w:p>|<w:p\/>/g)].map((x) => x[0]);
  const wordsOf = (p) => [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((x) => x[1]).join('');
  const pPr = (xml, words) => { const p = paras(xml).find((q) => wordsOf(q) === words); return p === undefined ? undefined : /<w:pPr>(.*?)<\/w:pPr>/.exec(p)?.[1] ?? ''; };

  const pub = S.readPublication(make(null, BODY));
  const bytes = S.proseDocx(pub.title, pub.parts, null);
  const xml = partOf(bytes, 'word/document.xml'), styles = partOf(bytes, 'word/styles.xml');
  const list = /<w:style w:type="paragraph" w:styleId="ListParagraph">.*?<\/w:style>/.exec(styles)?.[0] ?? '';
  const own = paras(xml).filter((p) => p.includes('<w:pStyle w:val="ListParagraph"/>'));
  ok('WR1 Word\'s list style keeps the ordinary room after a list, and none between its own lines', /<w:contextualSpacing\/>/.test(list) && !/w:after="0"/.test(list) && own.length === 4 && own.every((p) => !/w:after="0"/.test(p)), { list, own: own.length });
  const before = (words) => /<w:spacing [^>]*w:before="240"/.test(pPr(xml, words) ?? '');
  // SUPERSEDED (EXPORT, Dec 27; Fable, 3:45 am: above a Section's name one and a half times what is under it: a 14 pt heading takes 21 pt over it, more than the 12 the table rule gave). The line as it stood:
  //> ok('WR2 a heading and a line after a table keep the room above them', before('Team') && before('A line after it.') && !before('Timeline') && !before('Two of them.'), ['Team', 'A line after it.', 'Timeline', 'Two of them.'].map((w) => [w, pPr(xml, w)]));
  const headBefore = (words) => /<w:spacing [^>]*w:before="420"/.test(pPr(xml, words) ?? '');
  ok('WR2 a heading and a line after a table keep the room above them', headBefore('Team') && before('A line after it.') && !before('Timeline') && !before('Two of them.'), ['Team', 'A line after it.', 'Timeline', 'Two of them.'].map((w) => [w, pPr(xml, w)]));
  const nb = S.readPublication(make(null, NOTED));
  const nbx = partOf(S.proseDocx(nb.title, nb.parts, null), 'word/document.xml');
  ok('WR3 so does a line after a note under a table', /Counted by hand/.test(nbx) && /<w:spacing [^>]*w:before="240"/.test(pPr(nbx, 'After the nets came the sails.') ?? ''), pPr(nbx, 'After the nets came the sails.'));
  const mla = S.readPublication(make('mla', BODY));
  const mx = partOf(S.proseDocx(mla.title, mla.parts, null), 'word/document.xml');
  ok('WR4 under a paper guide, where paragraphs stand close, nothing is added', !/w:before="240"/.test(mx) && /w:val="ListParagraph"/.test(mx), [pPr(mx, 'Team'), pPr(mx, 'A line after it.')]);

  // the list's room, three places
  const lists = S.readPublication(make(null, 'Before it.\n\n- one\n- two\n\nA paragraph.\n\n- three\n- four\n\n## After\n\nMore.\n\n- five\n- six'));
  const lx = partOf(S.proseDocx(lists.title, lists.parts, null), 'word/document.xml');
  const closeAfter = (xml, words) => /<w:spacing [^>]*w:after="0"/.test(pPr(xml, words) ?? 'missing');
  ok('WR5 a list\'s last line keeps the room before a paragraph, before a heading and at the end', ['two', 'four', 'six'].every((w) => pPr(lx, w) !== undefined && !closeAfter(lx, w)) && /<w:contextualSpacing\/>/.test(partOf(S.proseDocx(lists.title, lists.parts, null), 'word/styles.xml')), ['two', 'four', 'six'].map((w) => [w, pPr(lx, w)]));

  // Indented: paragraphs stand close; the one before a heading or a list keeps its room, and so does nothing before a name a third down
  const dented = S.formatted(S.readPublication(make(null, 'First of them.\n\nSecond before the head.\n\n## The quay\n\nThird of them.\n\nFourth before the list.\n\n- ropes\n\nFifth.\n\nBefore the quotation.\n\n> A line of theirs.\n\nSixth and last.')), { paras: 'indent' });
  const dx = partOf(S.proseDocx(dented.title, dented.parts, null), 'word/document.xml');
  const third = S.readPublication(make(null, 'Alone.'));
  const two = S.formatted({ ...third, parts: [dented.parts[0], { ...third.parts[0], id: 'second', name: 'Second Part', ownPage: true }] }, { paras: 'indent', third: true });
  const tx = partOf(S.proseDocx(two.title, two.parts, null), 'word/document.xml');
  ok('WR6 Indented: the paragraph before a heading or a quotation keeps its room, the others and one before a list stand close, and none before a name a third down',
    !closeAfter(dx, 'Second before the head.') && !closeAfter(dx, 'Before the quotation.') && closeAfter(dx, 'Fourth before the list.') && closeAfter(dx, 'First of them.') && closeAfter(dx, 'Third of them.') && closeAfter(tx, 'Sixth and last.') && /w:val="Quote"/.test(pPr(dx, 'A line of theirs.') ?? ''),
    { d: ['First of them.', 'Second before the head.', 'Third of them.', 'Fourth before the list.', 'Before the quotation.', 'A line of theirs.'].map((w) => [w, pPr(dx, w)]), last: pPr(tx, 'Sixth and last.') });

  // Justified: her lines one under another are one paragraph of hers: no room opens between them
  const lined = S.formatted(S.readPublication(make(null, 'Tides turn at noon.\nBoats wait by the wall.\nCarts go home.\n\nThe end of it.')), { align: 'justify' });
  const jx = partOf(S.proseDocx(lined.title, lined.parts, null), 'word/document.xml');
  const sheets = (await S.publicationPrint(lined, null)).pages;
  const rowOf = (words) => sheets.flatMap((pg) => pg.runs).find((r) => r.text.trim().startsWith(words))?.y;
  const gaps = [rowOf('Tides') - rowOf('Boats'), rowOf('Boats') - rowOf('Carts'), rowOf('Carts') - rowOf('The end')];
  ok('WR7 her typed lines stay close where she picks Justified, in Word and the PDF', closeAfter(jx, 'Tides turn at noon.') && closeAfter(jx, 'Boats wait by the wall.') && !closeAfter(jx, 'Carts go home.') && Math.abs(gaps[0] - gaps[1]) < 0.5 && gaps[2] > gaps[0] + 8, { gaps, p: ['Tides turn at noon.', 'Boats wait by the wall.', 'Carts go home.'].map((w) => [w, pPr(jx, w)]) });
} catch (e) {
  ok('the run ended', false, String(e?.stack ?? e).slice(0, 600));
}
done();
