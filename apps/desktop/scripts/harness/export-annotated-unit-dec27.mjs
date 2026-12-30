// ANNOTATED BIBLIOGRAPHY (EXPORT, L131; Fable, Dec 27, 5:30: "the source hanging, its note set in under it"). Made by the preset itself, so it is her Page as she gets it.
//   AN1  Word: each citation hangs half an inch; her note stands set in under it, an inch from the margin (MLA, the guide it is born with), with no first line pushed in
//   AN2  Word: under APA the note stands level with the hanging lines, half an inch in
//   AN3  Word: a Page of another kind is left as it was
//   AN4  PDF: the citation's first line at the margin and its next half an inch in; the note's lines an inch in
//   AN5  the web page and the e-book: the same, and her own centred line stays centred
//   AN6  the window's sheet draws them at its own scale
//   AN7  the count of pages takes the room they take
// Run: node scripts/harness/export-annotated-unit-dec27.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 7 ? `\nEXPORT-ANNOTATED-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (7 expected)` : `\nEXPORT-ANNOTATED-UNIT-DEC27 VERIFY: PASS ${count}/7`); process.exit(fails || count !== 7 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { applyPreset } from './reorg/docKindActs';",
        "export { setDocSetting } from './reorg/docSettings';",
        "export { partsOfDoc } from './reorg/parts';",
        "export { sheetHtml } from './reorg/docFormat';",
        "export { docRun, dressFor } from './store/pageMeasure';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: t.length * 10 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null, style: {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports;

  // two sources: a long citation and its note, on one line each and parted by a blank line; then by a single Enter
  const CITE = ['Ortega, Lucia, and Benjamin Ashworth. "Towns That Came Back: A Decade of Rebuilding After the River Floods." Journal of Civic Recovery, vol. 12, no. 3, 2024, pp. 201-229.',
    'Nakamura, Hollis. The Long Mud: Notes From Four Valley Towns. Greyfield University Press, 2022, with an afterword on the insurance years.'];
  const NOTE = ['This study follows six towns for ten years and finds that the ones which rebuilt their main streets first kept their people, though it says little about the farms.',
    'A book of fieldwork, close and patient, strongest on what neighbors did before any agency arrived, and weakest where it guesses at money.'];
  const make = (preset = 'annotated-bibliography') => {
    const doc = S.createBinder('Floods');
    const page = S.createBinderPage(doc.id, 'manuscript');
    S.applyPreset(page.id, preset);
    const parts = S.partsOfDoc(S.getJournalEntry(page.id).projectId).filter((p) => !/heading block|title page/i.test(p.name));
    const texts = [`${CITE[0]}\n\n${NOTE[0]}`, `${CITE[1]}\n${NOTE[1]}`];
    texts.forEach((t, i) => { const e = S.getJournalEntry(parts[i].id); S.saveJournalEntry({ ...e, text: t }); });
    return { id: page.id, parts, pub: () => S.readPublication(page.id) };
  };
  const partsOf = (bytes) => {
    const b = Buffer.from(bytes), out = {};
    for (let at = 0; at + 30 < b.length && b.readUInt32LE(at) === 0x04034b50;) {
      const size = b.readUInt32LE(at + 18), name = b.readUInt16LE(at + 26), extra = b.readUInt16LE(at + 28), from = at + 30 + name + extra;
      out[b.toString('utf8', at + 30, at + 30 + name)] = b.toString('utf8', from, from + size);
      at = from + size;
    }
    return out;
  };
  const word = (pub) => {
    const xml = partsOf(S.proseDocx(pub.title, pub.parts, null))['word/document.xml'];
    return [...xml.matchAll(/(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, p]) => ({ text: p.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), ind: /<w:ind[^>]*\/>/.exec(p)?.[0] ?? '' }));
  };
  const of = (ps, t) => ps.find((p) => p.text === t);
  const HANG = '<w:ind w:left="720" w:hanging="720"/>';

  const bib = make(), mla = word(bib.pub());
  ok('AN1  Word: each citation hangs half an inch and her note stands an inch in under it (MLA, as born)',
    CITE.every((c) => of(mla, c)?.ind === HANG) && NOTE.every((n) => of(mla, n)?.ind === '<w:ind w:left="1440"/>'),
    { guide: bib.pub().parts.length, cite: CITE.map((c) => of(mla, c)?.ind ?? null), note: NOTE.map((n) => of(mla, n)?.ind ?? null) });

  const apaBib = make();
  S.setDocSetting(apaBib.id, { styleGuide: 'apa' });
  const apa = word(apaBib.pub());
  ok('AN2  Word: under APA the note stands level with the hanging lines, half an inch in',
    CITE.every((c) => of(apa, c)?.ind === HANG) && NOTE.every((n) => of(apa, n)?.ind === '<w:ind w:left="720"/>'),
    { cite: CITE.map((c) => of(apa, c)?.ind ?? null), note: NOTE.map((n) => of(apa, n)?.ind ?? null) });

  const lit = make('literature-review'), other = word(lit.pub());
  ok('AN3  Word: a Page of another kind is left as it was',
    !other.some((p) => /hanging|w:left="1440"/.test(p.ind)) && lit.pub().parts.every((p) => !p.annot),
    other.map((p) => [p.text.slice(0, 20), p.ind]).slice(0, 8));

  const pages = (await S.publicationPrint(bib.pub(), null, null, null)).pages;
  const lines = [];
  for (const p of pages) { const byY = new Map(); for (const r of p.runs) { const k = Math.round(r.y); byY.set(k, [...(byY.get(k) ?? []), r]); } for (const [y, runs] of [...byY].sort((a, b) => b[0] - a[0])) { runs.sort((a, b) => a.x - b.x); lines.push({ y, x: runs[0].x, text: runs.map((r) => r.text).join(' ') }); } }
  const at = (word1) => lines.findIndex((l) => l.text.includes(word1));
  const margin = Math.min(...lines.filter((l) => /Ortega|Nakamura/.test(l.text)).map((l) => l.x));
  const c0 = at('Ortega'), n0 = at('This study'), n1 = at('A book of fieldwork');
  const inBy = (i) => (i < 0 ? null : Math.round(lines[i].x - margin));
  ok('AN4  PDF: a citation\'s first line at the margin and its next half an inch in; the note an inch in',
    c0 >= 0 && n0 > c0 + 1 && inBy(c0) === 0 && inBy(c0 + 1) === 36 && inBy(n0) === 72 && inBy(n0 + 1) === 72 && inBy(n1) === 72 && inBy(at('Nakamura')) === 0,
    { margin, c: [inBy(c0), inBy(c0 + 1)], n: [inBy(n0), inBy(n0 + 1), inBy(n1)], lines: lines.map((l) => [Math.round(l.x), l.text.slice(0, 24)]).slice(0, 14) });

  const centred = make();
  S.saveJournalEntry({ ...S.getJournalEntry(centred.parts[0].id), text: `>< A Line of Her Own\n\n${CITE[0]}\n\n${NOTE[0]}` });
  const html = bib.pub().parts.map((p) => p.html).join('\n'), chtml = centred.pub().parts.map((p) => p.html).join('\n');
  const styleOf = (h, t) => new RegExp(`<p([^>]*)>(?:<[^>]*>)*${t}`).exec(h)?.[1] ?? null;
  ok('AN5  the web page and the e-book: the citation hangs and the note is set in; a centred line of hers stays',
    /text-indent:-\.5in/.test(styleOf(html, 'Ortega') ?? '') && /margin-left:\.5in/.test(styleOf(html, 'Ortega') ?? '') && /margin-left:1in/.test(styleOf(html, 'This study') ?? '') && /margin-left:1in/.test(styleOf(html, 'A book') ?? '')
      && /text-align:center/.test(styleOf(chtml, 'A Line') ?? '') && !/margin-left|text-indent:-/.test(styleOf(chtml, 'A Line') ?? '') && /text-indent:-\.5in/.test(styleOf(chtml, 'Ortega') ?? ''),
    { cite: styleOf(html, 'Ortega'), note: styleOf(html, 'This study'), note2: styleOf(html, 'A book'), own: styleOf(chtml, 'A Line'), after: styleOf(chtml, 'Ortega') });

  const sheet = S.sheetHtml('<p style="margin-left:.5in;text-indent:-.5in">c</p><p style="margin-left:1in;text-indent:0">n</p>');
  ok('AN6  the window\'s sheet draws them at its own scale', /margin-left:27px;text-indent:-27px/.test(sheet) && /margin-left:54px/.test(sheet), sheet);

  const run = S.docRun(bib.id), sources = run.parts.filter((p) => bib.parts.some((x) => x.id === p.id)), dress = sources.map((p) => S.dressFor(p));
  ok('AN7  the count of pages takes the room they take',
    sources.length >= 2 && sources.every((p) => p.annot === true) && dress.every((d) => Math.abs(d.notePx - d.widthPx / 6.5) < 0.5),   // (an inch of the letter the count measures on: 6.5 of them across)
    { annot: run.parts.map((p) => [p.name, p.annot ?? null]), dress: dress.map((d) => d.notePx ?? null) });
} catch (e) {
  console.log(`FAIL  ${e && e.stack ? e.stack : e}`);
  fails += 1;
}
done();
