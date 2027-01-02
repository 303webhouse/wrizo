// WHAT SIZE A FILE IS SET IN (Fable, Jan 2, 2027). New Pages begin at 14 points in Arbor, 13 in Flux and 12 elsewhere, so that a line on the SCREEN holds what a line of Word's does (Nick, Jan 2, 12:02 am). In a file a line is
// Times New Roman's: while she has picked no size, her files and the count under her Page take Word's 12, and a Page from before keeps the size it has.
//   F1 a Page born in each theme: its own size on the screen, 12 in the Word file and in the count
//   F2 a size she picks goes out as she picked it, the one the Page began at too
//   F3 a Page from before prints as it did: 11 at 11, and 12 where it has no size
//   F4 a Section added to a Page goes out at the size of the Section before it
//   F5 "Set as my default": a size nobody picked stays one nobody picked; a size she picked is hers on every new Page
//   F6 a preset she saves from a Page keeps a size only where she picked one, and a Page made from it goes out at that size
//   M1 a mutant that hands the screen's size to the files fails F1
// Run: node scripts/harness/file-size-unit-jan2.mjs
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src'), EXPECTED = 7;

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
let THEME = 'plateau';

async function load(mutant = false) {
  const res = await build({
    stdin: { contents: ["export * from './store/persistence';", "export { readPublication } from './reorg/publishing';", "export { proseDocx } from './store/proseDocx';", "export { docRun } from './store/pageMeasure';", "export { bornPageSettings, setUserPageDefaults } from './store/pageDefaults';", "export { newPart } from './reorg/parts';", "export { shapeFromPage } from './reorg/backMenu/myPresets';", "export { makePageFromPreset } from './reorg/backMenu/myPresetMake';"].join('\n'), resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      if (mutant) b.onLoad({ filter: /store[\\/]pageDefaults\.ts$/ }, (a) => { const s = fs.readFileSync(a.path, 'utf8'), out = s.replace('s?.size !== undefined && s.size === s.born ? undefined : s?.size', 's?.size'); if (out === s) throw new Error('the mutant found nothing to change'); return { contents: out, loader: 'ts' }; });
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${JSON.stringify(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: t.length * 10 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: (k) => (k === 'data-theme' ? THEME : null), style: {} } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.DOMParser = class { parseFromString(x) { return { body: { src: x.replace(/^<!DOCTYPE html><body>/, ''), querySelectorAll: () => [] } }; } };
  globalThis.XMLSerializer = class { serializeToString(b) { return `<body>${b.src}</body>`; } };
  globalThis.fetch = async () => { throw new TypeError('offline'); };
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
}

const WORDS = 'The lamp was lit before the tide came in, and nobody on the wall had seen who lit it.';
async function run(S) {
  let n = 0;
  // a Page of a made Doc with these settings; its Sections' sizes in the Word file (half points) and in the count
  const page = (settings) => { const doc = S.createBinder(`Doc ${n += 1}`), p = S.createBinderPage(doc.id, 'manuscript'), e = S.getJournalEntry(p.id); S.saveJournalEntry({ ...e, text: WORDS, orderIndex: 0, pageSettings: settings }); return { doc: doc.id, id: p.id }; };
  const out = (id) => {
    const pub = S.readPublication(id), xml = Buffer.from(S.proseDocx(pub.title, pub.parts, null)).toString('utf8');
    const normal = /<w:docDefaults>(?:(?!<\/w:docDefaults>)[\s\S])*?<w:sz w:val="(\d+)"/.exec(xml)?.[1] ?? null;
    const runs = [...new Set([...(/<w:body>([\s\S]*)<\/w:body>/.exec(xml)?.[1] ?? '').matchAll(/<w:sz w:val="(\d+)"/g)].map((m) => Number(m[1]) / 2))];
    return { word: normal ? Number(normal) / 2 : null, runs, count: S.docRun(pub.parts[0].id).parts.map((p) => p.points) };
  };
  const at = (o, size) => o.count.every((c) => c === size) && (o.runs.length ? o.runs.every((r) => r === size) : o.word === size);
  return { page, out, at };
}

try {
  const S = await load(), { page, out, at } = await run(S);
  const screen = { plateau: 14, flux: 13, machina: 12, nomad: 12, volant: 12 }, f1 = {};
  for (const [theme, size] of Object.entries(screen)) { THEME = theme; const s = S.bornPageSettings(), o = out(page(s).id); f1[theme] = { shown: s.size, ...o, pass: s.size === size && at(o, 12) }; }
  ok('F1  a Page born in each theme: its own size on the screen, 12 in the Word file and in the count', Object.values(f1).every((x) => x.pass), f1);

  THEME = 'plateau';
  const born = S.bornPageSettings(), same = out(page({ ...born, size: 14, born: 0 }).id), larger = out(page({ ...born, size: 16, born: 0 }).id), smaller = out(page({ ...born, size: 11, born: 0 }).id);
  const wired = /onSize: \(size: number\) => \{[^}]*patchPageSettings\(\{ size, born: 0 \}\)/.test(fs.readFileSync(path.join(SRC, 'pages', 'PageEditor.tsx'), 'utf8'));
  ok('F2  a size she picks goes out as she picked it, the one the Page began at too', at(same, 14) && at(larger, 16) && at(smaller, 11) && wired, { same, larger, smaller, wired });

  const { size: _s, born: _b, ...bare } = born, old = out(page({ ...bare, size: 11 }).id), none = out(page(bare).id);
  void _s; void _b;
  ok('F3  a Page from before prints as it did: 11 at 11, and 12 where it has no size', at(old, 11) && at(none, 12), { old, none });

  const grow = (settings) => { const p = page(settings), id = S.newPart(p.doc, { afterId: p.id }); const e = S.getJournalEntry(id); S.saveJournalEntry({ ...e, text: WORDS }); return { shown: S.getJournalEntry(id).pageSettings?.size ?? null, ...out(p.id) }; };
  const g1 = grow(born), g2 = grow({ ...bare, size: 11 }), g3 = grow({ ...born, size: 16, born: 0 });
  ok('F4  a Section added to a Page goes out at the size of the Section before it', g1.shown === 14 && at(g1, 12) && g1.count.length === 2 && g2.shown === 11 && at(g2, 11) && g3.shown === 16 && at(g3, 16), { g1, g2, g3 });

  S.setUserPageDefaults({ ...born, lineSpacing: 2 }); THEME = 'flux';
  const d1 = S.bornPageSettings(), o1 = out(page(d1).id);
  S.setUserPageDefaults({ ...born, size: 14, born: 0 });
  const d2 = S.bornPageSettings(), o2 = out(page(d2).id);
  S.setUserPageDefaults(null);
  ok('F5  "Set as my default": a size nobody picked stays one nobody picked; a size she picked is hers on every new Page', d1.size === 14 && d1.lineSpacing === 2 && at(o1, 12) && d2.size === 14 && at(o2, 14), { d1: d1.size, o1, d2: d2.size, o2 });

  THEME = 'plateau';
  const kept = (settings) => S.shapeFromPage(page(settings).id, null), k1 = kept(born), k2 = kept({ ...born, size: 14, born: 0 });
  const madeOf = (shape) => { const id = S.makePageFromPreset({ ...shape, kind: 'page', id: 'p', name: 'Hers', made: '2027-01-02' }, {}), e = S.getJournalEntry(id); S.saveJournalEntry({ ...e, text: WORDS }); return { shown: S.getJournalEntry(id).pageSettings?.size ?? null, ...out(id) }; };
  const m1 = madeOf(k1), m2 = madeOf(k2);
  ok('F6  a preset she saves from a Page keeps a size only where she picked one, and a Page made from it goes out at that size', k1.setup?.size === undefined && k2.setup?.size === 14 && m1.shown === 14 && at(m1, 12) && m2.shown === 14 && at(m2, 14), { k1: k1.setup?.size ?? null, k2: k2.setup?.size ?? null, m1, m2 });

  THEME = 'plateau';
  const M = await load(true), m = await run(M), mo = m.out(m.page(M.bornPageSettings()).id);
  ok('M1  a mutant that hands the screen\'s size to the files fails F1', m.at(mo, 14) && !m.at(mo, 12), mo);
} catch (e) { ok('the run ended', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(fails || count !== EXPECTED ? `\nFILE-SIZE-UNIT-JAN2 VERIFY: FAIL - ${fails} failed of ${count} (${EXPECTED} expected)` : `\nFILE-SIZE-UNIT-JAN2 VERIFY: PASS ${count}/${EXPECTED}`);
process.exit(fails || count !== EXPECTED ? 1 : 0);
