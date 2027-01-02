// TO READ ALOUD (EXPORT, L131; Fable, Dec 27, 4:05: "On: 16 point, double-spaced, space between paragraphs, no paragraph broken over two sheets where it fits on one, the sheet's number large at the top
// right, and a line of her stage words (what she put in parentheses on a line of its own) in small italics. Her own Size and spacing still win where she sets them. In Word, PDF and Print.")
//   AL1  Word: 16 point, double-spaced, room between paragraphs, each paragraph kept on one sheet
//   AL2  Word: the sheet's number at the top right, at 24 points, and none at the foot
//   AL3  Word: a line all in parentheses is small and italic; one with parentheses inside a sentence is not
//   AL4  her own size wins (her pick in the window; her Page's own); a new Page's 11 is not hers
//   AL5  her own spacing wins, and her own Paragraphs
//   AL6  PDF: 16 point words, the number at 24 points at the top right of every sheet
//   AL7  PDF: no paragraph that fits a sheet is split across two (without it, at least one would be)
//   AL8  PDF: a paragraph taller than a sheet runs on, and no sheet is left blank for it
//   AL9  a screenplay Section is left as it is
//   AL10 the count of pages takes it: the size, the spacing, and each paragraph whole
//   AL11 it is kept with the Page as her other picks are
//   AL12 Ctrl + P on the Page prints it so
// Run: node scripts/harness/export-read-aloud-unit-dec27.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 12 ? `\nEXPORT-READ-ALOUD-UNIT-DEC27 VERIFY: FAIL - ${fails} failed of ${count} (12 expected)` : `\nEXPORT-READ-ALOUD-UNIT-DEC27 VERIFY: PASS ${count}/12`); process.exit(fails || count !== 12 ? 1 : 0); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export { readPublication, publicationPrint } from './reorg/publishing';",
        "export { proseDocx } from './store/proseDocx';",
        "export { formatted, formattedRun } from './reorg/docFormat';",
        "export { rememberExport, keptOf } from './reorg/exportMemory';",
        "export { docRun } from './store/pageMeasure';",
        "export { framesOf, framed } from './components/usePageBreaks';",
        "export { printPage } from './reorg/printPage';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      // (Ctrl + P's printer is the computer's print window: the pages handed to it are caught here)
      b.onResolve({ filter: /^\.\/printPages$/ }, () => ({ path: 'printPages', namespace: 'caught' }));
      b.onLoad({ filter: /.*/, namespace: 'caught' }, () => ({ contents: 'export async function printSheets(pages) { globalThis.__printed = pages; }', loader: 'js' }));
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

  // her toast: one Section of a made Doc, a stage line on its own, and parentheses inside a sentence
  const TOAST = ['Friends, I have known her for thirty years, and in that time she has never once been early.', '(Raise your glass.)', 'She once told me (and she meant it) that the bride is never late.', 'So here is to the two of you.'];
  const make = (text, settings = {}) => {
    const doc = S.createBinder('Toast');
    const page = S.createBinderPage(doc.id, 'manuscript');
    const e = S.getJournalEntry(page.id);
    S.saveJournalEntry({ ...e, text, orderIndex: 0, pageSettings: { ...e.pageSettings, ...settings } });
    return { id: page.id, pub: () => S.readPublication(page.id) };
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
    const files = partsOf(S.proseDocx(pub.title, pub.parts, null)), xml = files['word/document.xml'];
    const paras = [...xml.matchAll(/(<w:p>.*?<\/w:p>|<w:p\/>)/gs)].map(([, p]) => ({
      text: p.replace(/<[^>]+>/g, ''), sizes: [...new Set([...p.matchAll(/<w:r><w:rPr>(?:(?!<\/w:rPr>).)*?<w:sz w:val="(\d+)"/g)].map((x) => Number(x[1])))], italic: /<w:i\/>/.test(p),
      kept: /<w:keepLines\/>/.test(p), line: Number(/<w:spacing [^>]*w:line="(\d+)"/.exec(p)?.[1] ?? 0), first: /w:firstLine="[1-9]/.test(p),
    }));
    const headers = Object.keys(files).filter((n) => /word\/header\d*\.xml/.test(n)).map((n) => files[n]), footers = Object.keys(files).filter((n) => /word\/footer\d*\.xml/.test(n)).map((n) => files[n]);
    return { paras, styles: files['word/styles.xml'] ?? '', headers, footers };
  };
  const hers = (w) => w.paras.filter((p) => TOAST.includes(p.text));
  // a paragraph's line spacing: its own, else the document's
  const lineOf = (w, p) => p.line || Number(/<w:spacing [^>]*w:line="(\d+)"/.exec(w.styles)?.[1] ?? 0);
  const afterOf = (w) => Number(/<w:spacing [^>]*w:after="(\d+)"/.exec(w.styles)?.[1] ?? 0);

  const toast = make(TOAST.join('\n\n'), { size: 11 });
  const plain = word(S.formatted(toast.pub(), {})), aloud = word(S.formatted(toast.pub(), { aloud: true }));
  ok('AL1  Word: 16 point, double-spaced, room between paragraphs, each paragraph kept on one sheet',
    hers(aloud).length === 4 && hers(aloud).filter((p) => p.text !== TOAST[1]).every((p) => p.sizes.join() === '32' && lineOf(aloud, p) === 480 && p.kept && !p.first) && afterOf(aloud) > 0 && !hers(plain).some((p) => p.kept),
    { aloud: hers(aloud), plain: hers(plain).map((p) => [p.sizes, p.kept]), after: afterOf(aloud) });
  ok('AL2  Word: the number at the top right at 24 points, none at the foot',
    aloud.headers.some((h) => / PAGE /.test(h) && /<w:jc w:val="right"\/>/.test(h) && /<w:sz w:val="48"\/>/.test(h)) && !aloud.footers.some((f) => / PAGE /.test(f)) && !plain.headers.some((h) => / PAGE /.test(h)),
    { h: aloud.headers, f: aloud.footers, plain: plain.headers });
  const stage = hers(aloud).find((p) => p.text === TOAST[1]), inside = hers(aloud).find((p) => p.text === TOAST[2]);
  ok('AL3  Word: a line all in parentheses is small and italic; parentheses inside a sentence are not',
    !!stage && stage.italic && stage.sizes.join() === '24' && !!inside && !inside.italic && inside.sizes.join() === '32' && !hers(plain).find((p) => p.text === TOAST[1])?.italic,
    { stage, inside });

  const sizesOf = (w) => [...new Set(hers(w).filter((p) => p.text !== TOAST[1]).flatMap((p) => p.sizes))];
  // SUCCESSOR (FIX, Jan 2: L139B, a Page is now born at 14, 13 or 12 by its look, so those sizes are no pick of hers; a size no look is born at still is). The old lines:
//>   const own14 = make(TOAST.join('\n\n'), { size: 14 }), none = make(TOAST.join('\n\n'));
//>   ok('AL4  her own size wins (her pick, her Page\'s own); a new Page\'s 11 is not hers',
//>     sizesOf(word(S.formatted(toast.pub(), { aloud: true, points: 13 }))).join() === '26' && sizesOf(word(S.formatted(own14.pub(), { aloud: true }))).join() === '28' && sizesOf(word(S.formatted(none.pub(), { aloud: true }))).join() === '32',
//>     { pick: sizesOf(word(S.formatted(toast.pub(), { aloud: true, points: 13 }))), page: sizesOf(word(S.formatted(own14.pub(), { aloud: true }))), none: sizesOf(word(S.formatted(none.pub(), { aloud: true }))) });
  // SUCCESSOR of it (Fable, Jan 2, later that night: a Page says what size it began at, `born`, so a 14 or a 12 she picked is hers again, and one the app began it at is not). The old lines:
//>   const own18 = make(TOAST.join('\n\n'), { size: 18 }), born14 = make(TOAST.join('\n\n'), { size: 14 }), none = make(TOAST.join('\n\n'));
//>   ok('AL4  her own size wins (her pick, her Page\'s own); a size a Page is born at (11, 14) is not hers',
//>     sizesOf(word(S.formatted(toast.pub(), { aloud: true, points: 13 }))).join() === '26' && sizesOf(word(S.formatted(own18.pub(), { aloud: true }))).join() === '36' && sizesOf(word(S.formatted(born14.pub(), { aloud: true }))).join() === '32' && sizesOf(word(S.formatted(none.pub(), { aloud: true }))).join() === '32',
//>     { pick: sizesOf(word(S.formatted(toast.pub(), { aloud: true, points: 13 }))), page: sizesOf(word(S.formatted(own18.pub(), { aloud: true }))), born: sizesOf(word(S.formatted(born14.pub(), { aloud: true }))), none: sizesOf(word(S.formatted(none.pub(), { aloud: true }))) });
  const own14 = make(TOAST.join('\n\n'), { size: 14 }), own12 = make(TOAST.join('\n\n'), { size: 12, born: 14 }), born14 = make(TOAST.join('\n\n'), { size: 14, born: 14 }), old11 = make(TOAST.join('\n\n'), { size: 11 }), none = make(TOAST.join('\n\n'));
  const loudOf = (d) => sizesOf(word(S.formatted(d.pub(), { aloud: true }))).join();
  ok('AL4  her own size wins (her pick, her Page\'s own, a 12 or a 14 too); a size the app began it at (11 once, 14 now) is not hers',
    sizesOf(word(S.formatted(toast.pub(), { aloud: true, points: 13 }))).join() === '26' && loudOf(own14) === '28' && loudOf(own12) === '24' && loudOf(born14) === '32' && loudOf(old11) === '32' && loudOf(none) === '32',
    { own14: loudOf(own14), own12: loudOf(own12), born14: loudOf(born14), old11: loudOf(old11), none: loudOf(none) });
  const own15 = make(TOAST.join('\n\n'), { size: 11, lineSpacing: 1.5 });
  const w15 = word(S.formatted(own15.pub(), { aloud: true })), wPick = word(S.formatted(toast.pub(), { aloud: true, setup: { lineSpacing: 1.15 } })), wIn = word(S.formatted(toast.pub(), { aloud: true, paras: 'indent' }));
  ok('AL5  her own spacing wins, and her own Paragraphs',
    hers(w15).every((p) => lineOf(w15, p) === 360) && hers(wPick).every((p) => lineOf(wPick, p) === 276) && hers(wIn).some((p) => p.first),
    { own: hers(w15).map((p) => lineOf(w15, p)), pick: hers(wPick).map((p) => lineOf(wPick, p)), indent: hers(wIn).map((p) => p.first) });

  // twelve paragraphs of about six lines each, each marked at its first and last word
  const para = (n) => `Alpha${n} ${'the river road winds past the old stone mill and the long grass, '.repeat(6)}Omega${n}.`;
  const long = make(Array.from({ length: 12 }, (_, i) => para(i)).join('\n\n'), { size: 11 });
  const printed = async (doc) => (await S.publicationPrint(doc, null, null, null)).pages;
  const sheetOfWord = (pages, w) => pages.findIndex((p) => p.runs.some((r) => r.text.includes(w)));
  const split = (pages) => Array.from({ length: 12 }, (_, i) => i).filter((i) => sheetOfWord(pages, `Alpha${i}`) !== sheetOfWord(pages, `Omega${i}`));
  const loud = await printed(S.formatted(long.pub(), { aloud: true })), quiet = await printed(S.formatted(long.pub(), { points: 16, setup: { lineSpacing: 2 } }));
  const numberOn = (p, i) => p.runs.find((r) => r.text === String(i + 1) && r.size === 24);
  ok('AL6  PDF: 16 point words, the number at 24 points at the top right of every sheet',
    loud.length > 2 && loud.every((p, i) => { const n = numberOn(p, i); return !!n && n.y > 700 && n.x > 500; }) && loud.every((p) => p.runs.filter((r) => /river|road|mill/.test(r.text)).every((r) => r.size === 16)),
    { sheets: loud.length, numbers: loud.map((p, i) => numberOn(p, i) ?? null), sizes: [...new Set(loud.flatMap((p) => p.runs.map((r) => r.size)))] });
  ok('AL7  PDF: no paragraph that fits a sheet is split across two', split(loud).length === 0 && split(quiet).length > 0, { aloud: split(loud), without: split(quiet) });
  const tall = make(`Start here.\n\nAlphaX ${'and on it goes without any stop, down the page and over the next one too, '.repeat(60)}OmegaX.`, { size: 11 });
  const tallPages = await printed(S.formatted(tall.pub(), { aloud: true }));
  const first = sheetOfWord(tallPages, 'AlphaX'), last = sheetOfWord(tallPages, 'OmegaX');
  ok('AL8  PDF: a paragraph taller than a sheet runs on, and no sheet is left blank for it',
    first === 0 && last > 0 && tallPages.every((p) => p.runs.some((r) => /[a-z]/.test(r.text))), { first, last, sheets: tallPages.length });

  const doc = S.createBinder('Mixed');
  const prose = S.createBinderPage(doc.id, 'manuscript'), script = S.createBinderPage(doc.id, 'manuscript');
  S.saveJournalEntry({ ...S.getJournalEntry(prose.id), text: 'Words to say.', orderIndex: 0 });
  S.saveJournalEntry({ ...S.getJournalEntry(script.id), text: 'INT. HALL - NIGHT', orderIndex: 1, pageType: 'script' });
  const mixed = S.formatted(S.readPublication(prose.id), { aloud: true });
  const sc = mixed.parts.find((p) => p.id === script.id), pr = mixed.parts.find((p) => p.id === prose.id);
  const asRead = S.readPublication(prose.id).parts.find((p) => p.id === script.id);   // (a new Page is born at 11 points: left as read, not without a size)
  ok('AL9  a screenplay Section is left as it is', !!sc && !sc.aloud && sc.size === asRead.size && !sc.page?.loud && !!pr && pr.aloud === true && pr.size === 16, { sc: sc && [sc.aloud, sc.size, sc.page], pr: pr && [pr.aloud, pr.size] });

  const run = S.docRun(toast.id), list = S.formattedRun(run.parts, { aloud: true }, 0, true), frames = S.framesOf(run.title, list, list.map((p) => p.text));
  const lines = ['One paragraph of hers.', '', 'Another.'], units = lines.map((l, i) => ({ h: 30, n: 1, starts: [0], base: i * 30 }));
  const laid = S.framed({ lines, units }, frames[0]);
  ok('AL10 the count of pages takes it: the size, the spacing, and each paragraph whole',
    list[0].points === 16 && list[0].setup.lineSpacing === 2 && frames[0].spacing === 2 && laid.length === 2 && laid.every((u) => u.keep === true),
    { points: list[0].points, spacing: list[0].setup.lineSpacing, frame: frames[0], laid });

  S.rememberExport(toast.id, { picks: { aloud: true } });
  ok('AL11 it is kept with the Page as her other picks are', S.keptOf(toast.id).picks.aloud === true, S.keptOf(toast.id).picks);
  await S.printPage(toast.id);
  const runs = (globalThis.__printed ?? []).flatMap((p) => p.runs);
  ok('AL12 Ctrl + P on the Page prints it so', runs.some((r) => r.text.includes('Friends') && r.size === 16) && runs.some((r) => r.text === '1' && r.size === 24), runs.map((r) => [r.text.slice(0, 20), r.size]).slice(0, 12));
} catch (e) {
  console.log(`FAIL  ${e && e.stack ? e.stack : e}`);
  fails += 1;
}
done();
